#!/bin/bash
# Spot-Server erlauben, nachdem die „Erweiterten Funktionen“ aktiviert sind.
# Ausführen in der AWS CloudShell des VERWALTUNGSKONTOS (Organisation), nicht im Projektkonto.
#
# AWS hat für Projekte Sperrregeln (SCPs) gesetzt, darunter „DenySpotMarketType“ und „DenyRequestSpotInstances“.
# Das Skript sucht alle SCPs der Organisation, entfernt nur diese beiden Abschnitte und lässt alles andere stehen.
# Vorher wird jede betroffene Regel als Sicherung in ~/scp-sicherung/ abgelegt.
# Ohne Argument zeigt es nur, was es ändern würde. Mit „ausfuehren“ ändert es.
set -euo pipefail
MODUS="${1:-zeigen}"
WEG='["DenySpotMarketType","DenyRequestSpotInstances"]'
mkdir -p ~/scp-sicherung

for P in $(aws organizations list-policies --filter SERVICE_CONTROL_POLICY --query "Policies[?AwsManaged==\`false\`].Id" --output text); do
  aws organizations describe-policy --policy-id "$P" --query Policy.Content --output text > "/tmp/$P.json"
  # Nur Regeln mit einem der beiden Abschnitte anfassen.
  if ! python3 - "/tmp/$P.json" "$WEG" <<'PY'
import json, sys
d = json.load(open(sys.argv[1])); weg = set(json.loads(sys.argv[2]))
st = d["Statement"] if isinstance(d["Statement"], list) else [d["Statement"]]
sys.exit(0 if any(s.get("Sid") in weg for s in st) else 1)
PY
  then continue; fi
  NAME=$(aws organizations describe-policy --policy-id "$P" --query Policy.PolicySummary.Name --output text)
  python3 - "/tmp/$P.json" "$WEG" > "/tmp/$P-neu.json" <<'PY'
import json, sys
d = json.load(open(sys.argv[1])); weg = set(json.loads(sys.argv[2]))
st = d["Statement"] if isinstance(d["Statement"], list) else [d["Statement"]]
d["Statement"] = [s for s in st if s.get("Sid") not in weg]
print(json.dumps(d, separators=(",", ":")))
PY
  echo "== $P ($NAME): entferne $(python3 -c "import json,sys; print([s['Sid'] for s in (lambda d: d['Statement'] if isinstance(d['Statement'],list) else [d['Statement']])(json.load(open('/tmp/$P.json'))) if s.get('Sid') in $WEG])")"
  if [ "$MODUS" = ausfuehren ]; then
    cp "/tmp/$P.json" ~/scp-sicherung/"$P-$(date +%F-%H%M).json"
    aws organizations update-policy --policy-id "$P" --content "file:///tmp/$P-neu.json" > /dev/null
    echo "   geändert (Sicherung in ~/scp-sicherung/)"
  fi
done
[ "$MODUS" = ausfuehren ] || echo "Nur angezeigt. Zum Ändern: bash spot-freigeben.sh ausfuehren"
