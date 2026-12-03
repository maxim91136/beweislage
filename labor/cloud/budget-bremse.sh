#!/bin/bash
# Budget-Bremse für das Labor (Ersatz für das AWS-Ausgabenlimit, das mit den „Erweiterten Funktionen“ entfällt).
# Ausführen in der AWS CloudShell des Projektkontos (dort, wo die Labor-Server laufen), Region egal.
#
# Was es tut:
#  - Monatsbudget über die Brutto-Kosten (ohne Abzug von Guthaben, sonst würde es nie greifen).
#  - Mails bei 50, 75 und 90 % und bei einer Prognose über 100 %.
#  - Bei 100 % der tatsächlichen Kosten hängt AWS automatisch eine Sperre an die Rolle beweislage-labor-start:
#    Danach kann kein Workflow mehr einen Server starten. Laufende Server rechnen bis zu ihrer eigenen Obergrenze.
#  - Aufheben: im neuen Monat oder von Hand (Befehl steht am Ende).
# Hinweis: AWS aktualisiert Kosten nur einige Male am Tag. Die Bremse kann einige Stunden zu spät greifen.
set -euo pipefail

GRENZE_USD="${GRENZE_USD:-150}"      # Monatsgrenze in US-Dollar (Brutto, vor Guthaben)
MAIL="${MAIL:?MAIL=deine@adresse setzen}"
KONTO=$(aws sts get-caller-identity --query Account --output text)
cd "$(mktemp -d)"

# 1. Die Sperre als eigene Richtlinie: verbietet nur das Starten von Servern.
cat > sperre.json <<'EOF'
{ "Version": "2012-10-17",
  "Statement": [ { "Sid": "BudgetErreichtKeinStart", "Effect": "Deny", "Action": ["ec2:RunInstances", "ec2:RequestSpotInstances"], "Resource": "*" } ] }
EOF
SPERRE="arn:aws:iam::$KONTO:policy/beweislage-labor-budget-sperre"
aws iam get-policy --policy-arn "$SPERRE" > /dev/null 2>&1 \
  || aws iam create-policy --policy-name beweislage-labor-budget-sperre --policy-document file://sperre.json > /dev/null

# 2. Eine Rolle, mit der AWS Budgets genau diese Sperre an genau diese Rolle hängen darf, sonst nichts.
cat > vertrauen.json <<'EOF'
{ "Version": "2012-10-17",
  "Statement": [ { "Effect": "Allow", "Principal": { "Service": "budgets.amazonaws.com" }, "Action": "sts:AssumeRole" } ] }
EOF
cat > recht.json <<EOF
{ "Version": "2012-10-17",
  "Statement": [ { "Effect": "Allow", "Action": ["iam:AttachRolePolicy", "iam:DetachRolePolicy"],
    "Resource": "arn:aws:iam::$KONTO:role/beweislage-labor-start",
    "Condition": { "ArnEquals": { "iam:PolicyARN": "$SPERRE" } } } ] }
EOF
aws iam get-role --role-name beweislage-labor-budget > /dev/null 2>&1 \
  || aws iam create-role --role-name beweislage-labor-budget --assume-role-policy-document file://vertrauen.json > /dev/null
aws iam put-role-policy --role-name beweislage-labor-budget --policy-name nur-sperre-anhaengen --policy-document file://recht.json
sleep 10   # neue Rollen brauchen einen Moment, bis AWS Budgets sie annimmt

# 3. Das Budget: Brutto-Kosten pro Monat, Mails bei 50/75/90 % und Prognose > 100 %.
cat > budget.json <<EOF
{ "BudgetName": "beweislage-labor", "BudgetType": "COST", "TimeUnit": "MONTHLY",
  "BudgetLimit": { "Amount": "$GRENZE_USD", "Unit": "USD" },
  "CostTypes": { "IncludeCredit": false, "IncludeRefund": false, "IncludeTax": false, "IncludeSupport": false,
                 "IncludeDiscount": true, "IncludeOtherSubscription": true, "IncludeRecurring": true,
                 "IncludeSubscription": true, "IncludeUpfront": true, "UseBlended": false, "UseAmortized": false } }
EOF
benachrichtigung() { echo "{\"NotificationType\":\"$1\",\"ComparisonOperator\":\"GREATER_THAN\",\"Threshold\":$2,\"ThresholdType\":\"PERCENTAGE\"}"; }
EMPF="[{\"SubscriptionType\":\"EMAIL\",\"Address\":\"$MAIL\"}]"
if aws budgets describe-budget --account-id "$KONTO" --budget-name beweislage-labor > /dev/null 2>&1; then
  aws budgets update-budget --account-id "$KONTO" --new-budget file://budget.json
else
  aws budgets create-budget --account-id "$KONTO" --budget file://budget.json --notifications-with-subscribers \
    "[{\"Notification\":$(benachrichtigung ACTUAL 50),\"Subscribers\":$EMPF},
      {\"Notification\":$(benachrichtigung ACTUAL 75),\"Subscribers\":$EMPF},
      {\"Notification\":$(benachrichtigung ACTUAL 90),\"Subscribers\":$EMPF},
      {\"Notification\":$(benachrichtigung FORECASTED 100),\"Subscribers\":$EMPF}]"
fi

# 4. Die Aktion: bei 100 % tatsächlicher Kosten automatisch die Sperre an die Start-Rolle hängen.
if [ "$(aws budgets describe-budget-actions-for-budget --account-id "$KONTO" --budget-name beweislage-labor --query 'length(Actions)' --output text)" = "0" ]; then
  aws budgets create-budget-action --account-id "$KONTO" --budget-name beweislage-labor \
    --notification-type ACTUAL --action-type APPLY_IAM_POLICY \
    --action-threshold ActionThresholdValue=100,ActionThresholdType=PERCENTAGE \
    --definition "{\"IamActionDefinition\":{\"PolicyArn\":\"$SPERRE\",\"Roles\":[\"beweislage-labor-start\"]}}" \
    --execution-role-arn "arn:aws:iam::$KONTO:role/beweislage-labor-budget" \
    --approval-model AUTOMATIC --subscribers "$EMPF" > /dev/null
fi

echo
echo "Budget-Bremse steht: $GRENZE_USD \$ pro Monat (brutto). Mails an $MAIL."
echo "Sperre von Hand aufheben: aws iam detach-role-policy --role-name beweislage-labor-start --policy-arn $SPERRE"
