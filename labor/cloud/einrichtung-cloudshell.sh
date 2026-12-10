#!/bin/bash
# Einmalige Einrichtung für die Workflows aws-start, aws-stopp und aws-status.
# Ausführen in der AWS CloudShell (Konsole oben rechts, Symbol „>_“), Region Europa (Stockholm).
# Das Skript legt an: die Anmeldung von GitHub per OIDC, eine Sicherheitsgruppe ohne Zugang von außen
# und zwei eng begrenzte Rollen. Es legt keine Schlüssel an. Mehrfaches Ausführen schadet nicht.
set -euo pipefail

# Region festlegen: alles entsteht in Stockholm.
export AWS_DEFAULT_REGION=eu-north-1
# Kontonummer lesen; sie wird in die Rechte-Vorlagen eingesetzt.
KONTO=$(aws sts get-caller-identity --query Account --output text)
# Den Labor-Speicher suchen (der Bucket, dessen Name mit beweislage-labor- beginnt).
BUCKET=$(aws s3api list-buckets --query "Buckets[?starts_with(Name,'beweislage-labor-')].Name | [0]" --output text)
# Ohne Speicher geht es nicht weiter.
[ "$BUCKET" != "None" ] || { echo "Kein Speicher beweislage-labor-… gefunden."; exit 1; }
# Die Rechte-Vorlagen aus dem öffentlichen Repo holen (dieselben Dateien wie in labor/cloud/).
QUELLE=${QUELLE:-https://raw.githubusercontent.com/maxim91136/beweislage/main/labor/cloud}
mkdir -p ~/beweislage-einrichtung && cd ~/beweislage-einrichtung
for f in rolle-start.json rolle-steuer.json vertrauen-github.json; do curl -fsS "$QUELLE/$f" -o "$f"; done

# GitHub als Anmeldestelle eintragen, falls noch nicht vorhanden (OIDC: kurzlebige Anmeldung statt Schlüssel).
OIDC="arn:aws:iam::$KONTO:oidc-provider/token.actions.githubusercontent.com"
aws iam get-open-id-connect-provider --open-id-connect-provider-arn "$OIDC" > /dev/null 2>&1 \
  || aws iam create-open-id-connect-provider --url https://token.actions.githubusercontent.com --client-id-list sts.amazonaws.com > /dev/null

# Die Dienstrolle für Spot einmalig anlegen; die Start-Rolle darf das bewusst nicht selbst.
aws iam get-role --role-name AWSServiceRoleForEC2Spot > /dev/null 2>&1 \
  || aws iam create-service-linked-role --aws-service-name spot.amazonaws.com > /dev/null

# Das Standard-Netz des Kontos finden; dort laufen die Rechenserver.
VPC=$(aws ec2 describe-vpcs --filters Name=is-default,Values=true --query "Vpcs[0].VpcId" --output text)
# Eine Sicherheitsgruppe ohne eingehende Regeln: Niemand kommt von außen auf den Server.
SG=$(aws ec2 describe-security-groups --filters Name=group-name,Values=beweislage-labor-zu Name=vpc-id,Values="$VPC" --query "SecurityGroups[0].GroupId" --output text)
[ "$SG" != "None" ] || SG=$(aws ec2 create-security-group --group-name beweislage-labor-zu --description "Labor: kein Zugang von aussen" --vpc-id "$VPC" --query GroupId --output text)

# Platzhalter in den Vorlagen durch die echten Werte ersetzen.
sed -i "s/KONTO/$KONTO/g; s/SICHERHEITSGRUPPE/$SG/g; s/BUCKET/$BUCKET/g" rolle-start.json rolle-steuer.json
sed "s/KONTO/$KONTO/g; s/UMGEBUNG/aws-labor/" vertrauen-github.json > vertrauen-start.json
sed "s/KONTO/$KONTO/g; s/UMGEBUNG/aws-steuer/" vertrauen-github.json > vertrauen-steuer.json

# Rolle zum Starten: nur GitHub-Umgebung aws-labor (dort gibst du jeden Start frei).
aws iam get-role --role-name beweislage-labor-start > /dev/null 2>&1 \
  || aws iam create-role --role-name beweislage-labor-start --assume-role-policy-document file://vertrauen-start.json --max-session-duration 3600 > /dev/null
# Vertrauen und Rechte immer neu setzen, damit sie genau den Vorlagen entsprechen.
aws iam update-assume-role-policy --role-name beweislage-labor-start --policy-document file://vertrauen-start.json
aws iam put-role-policy --role-name beweislage-labor-start --policy-name nur-labor-starten --policy-document file://rolle-start.json

# Rolle für Stopp und Status: nur GitHub-Umgebung aws-steuer; darf nur Labor-Server beenden und lesen.
aws iam get-role --role-name beweislage-labor-steuer > /dev/null 2>&1 \
  || aws iam create-role --role-name beweislage-labor-steuer --assume-role-policy-document file://vertrauen-steuer.json --max-session-duration 3600 > /dev/null
aws iam update-assume-role-policy --role-name beweislage-labor-steuer --policy-document file://vertrauen-steuer.json
aws iam put-role-policy --role-name beweislage-labor-steuer --policy-name nur-labor-steuern --policy-document file://rolle-steuer.json

# Die drei Werte ausgeben, die GitHub als Secrets braucht (keine Zugangsdaten, aber nicht öffentlich).
echo
echo "Fertig. Diese drei Werte als Repository-Secrets eintragen (siehe README):"
echo "AWS_KONTO=$KONTO"
echo "LABOR_BUCKET=$BUCKET"
echo "LABOR_SG=$SG"
