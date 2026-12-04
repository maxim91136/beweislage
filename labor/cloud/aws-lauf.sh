#!/bin/bash
# Rechenlauf des Labors auf einer AWS-Spot-Instanz (Ubuntu 24.04, als "User data" übergeben).
#
# Was das Skript tut:
#   1. setzt sofort eine harte Obergrenze: nach MAX_STUNDEN fährt der Server herunter.
#      Mit "Shutdown behavior: Terminate" wird er dabei gelöscht.
#   2. installiert Python, python-sat, git und das AWS-Kommandozeilenwerkzeug,
#      holt das öffentliche Repository und vermerkt den Commit.
#   3. holt den letzten Stand aus dem S3-Speicher (falls vorhanden) und rechnet ab dort weiter.
#   4. sichert Stand und Protokoll alle 5 Minuten nach S3, sofort bei angekündigtem
#      Spot-Abbruch und kurz vor der Obergrenze.
#   5. ist der Lauf fertig: letzte Sicherung, dann herunterfahren (= löschen).
#
# Zugang: keine Schlüssel. Der Server braucht nur eine Rolle, die in BUCKET lesen und
# schreiben darf (siehe rolle-s3.json). Kein SSH nötig: Fortschritt steht in S3 (lauf-*.log).
# Das Programm s3.py benutzt keinen Zufall; gleiche Eingabe, gleiches Ergebnis.

# --- anpassen -----------------------------------------------------------------
BUCKET="NAME-DES-S3-SPEICHERS"
PREFIX="s4"
ORDNER="labor/s3"
BEFEHL="python3 s3.py --k 13 --loeser cadical153"
STAND="stand-n6-k13-cadical153.jsonl"
MAX_STUNDEN=4
# ------------------------------------------------------------------------------

shutdown -h +$((MAX_STUNDEN * 60)) "Obergrenze von ${MAX_STUNDEN} h erreicht"
START=$(date +%s)
FRIST=$((START + MAX_STUNDEN * 3600 - 300))   # 5 Minuten vor der Obergrenze sauber beenden

exec >> /var/log/beweislage-start.log 2>&1
set -u
export DEBIAN_FRONTEND=noninteractive

apt-get update -q
apt-get install -y -q python3-pip git curl build-essential
snap install aws-cli --classic
pip3 install --break-system-packages -q python-sat
# drat-trim (Beweisprüfer für S3K/S5), fester Stand wie in P3; Pfad /opt/drat-trim/drat-trim
git clone -q https://github.com/marijnheule/drat-trim.git /opt/drat-trim && git -C /opt/drat-trim checkout -q 2e3b2dc && make -s -C /opt/drat-trim
AWS=/snap/bin/aws

TOKEN=$(curl -s -X PUT http://169.254.169.254/latest/api/token -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
meta() { curl -s -H "X-aws-ec2-metadata-token: $TOKEN" "http://169.254.169.254/latest/meta-data/$1"; }
ID=$(meta instance-id)
TYP=$(meta instance-type)
ZIEL="s3://$BUCKET/$PREFIX"

git clone -q https://github.com/maxim91136/beweislage.git /opt/beweislage
cd "/opt/beweislage/$ORDNER" || { shutdown -h now; exit 1; }
COMMIT=$(git rev-parse HEAD)
# Mehr Dateigriffe erlauben: viele gleichzeitige Teilfragen brauchen viele Rohre (S8 brach mit OSError 24 ab).
ulimit -n 65536 || true
LOG="/opt/beweislage/lauf-$ID.log"

# Werkzeug prüfen: ohne funktionierendes aws nichts tun.
if ! $AWS --version > /dev/null 2>&1; then
  echo "AWS-Werkzeug fehlt. Abbruch ohne Änderung."; shutdown -h now; exit 1
fi

# Stand holen. Nur bei eindeutigem "nicht vorhanden" (404) neu beginnen; bei jedem anderen
# Fehler (z. B. fehlende Berechtigung) abbrechen, damit kein Stand in S3 überschrieben wird.
ANTWORT=$($AWS s3api head-object --bucket "$BUCKET" --key "$PREFIX/$STAND" 2>&1)
if [ $? -eq 0 ]; then
  if ! $AWS s3 cp "$ZIEL/$STAND" "$STAND" --only-show-errors; then
    echo "Stand vorhanden, aber nicht ladbar. Abbruch ohne Änderung." | tee -a "$LOG"
    $AWS s3 cp "$LOG" "$ZIEL/lauf-$ID.log" --only-show-errors
    shutdown -h now; exit 1
  fi
  # unvollständige letzte Zeile (Sicherung mitten im Schreiben) abschneiden
  python3 - "$STAND" <<'PY'
import sys
p = sys.argv[1]; d = open(p, "rb").read()
if d and not d.endswith(b"\n"):
    open(p, "wb").write(d[: d.rfind(b"\n") + 1])
PY
elif echo "$ANTWORT" | grep -q -E "404|Not Found"; then
  echo "Kein Stand in S3: Lauf beginnt neu." >> "$LOG"
else
  echo "Speicher nicht erreichbar ($ANTWORT). Abbruch ohne Änderung." >> /var/log/beweislage-start.log
  shutdown -h now; exit 1
fi
STARTZEILEN=$(wc -l < "$STAND" 2>/dev/null || echo 0)

{
  echo "Start $(date -u +%FT%TZ) | Instanz $ID ($TYP, $(nproc) Kerne) | Commit $COMMIT | Obergrenze ${MAX_STUNDEN} h"
  echo "Stand beim Start: $STARTZEILEN erledigte Teilfragen"
} >> "$LOG"

sichern() {
  # nie einen kürzeren Stand hochladen als den, mit dem dieser Lauf begonnen hat
  if [ -f "$STAND" ] && [ "$(wc -l < "$STAND")" -ge "$STARTZEILEN" ]; then
    $AWS s3 cp "$STAND" "$ZIEL/$STAND" --only-show-errors
  fi
  $AWS s3 cp "$LOG" "$ZIEL/lauf-$ID.log" --only-show-errors
}
abbruch_angekuendigt() {
  [ "$(curl -s -o /dev/null -w '%{http_code}' -H "X-aws-ec2-metadata-token: $TOKEN" \
      http://169.254.169.254/latest/meta-data/spot/instance-action)" = "200" ]
}

PYTHONUNBUFFERED=1 $BEFEHL --kerne "$(nproc)" >> "$LOG" 2>&1 &
PID=$!
# Wird der Server von außen beendet (Workflow „aws-stopp“), schickt das System beim Herunterfahren
# ein TERM: dann die Rechnung anhalten und den letzten Stand noch sichern.
trap 'echo "Beenden von außen $(date -u +%FT%TZ): sichere." >> "$LOG"; kill -INT "$PID" 2>/dev/null; sleep 15; sichern; exit 0' TERM
sichern

TAKT=0
while kill -0 "$PID" 2>/dev/null; do
  sleep 10; TAKT=$((TAKT + 10))
  if abbruch_angekuendigt; then
    echo "Spot-Abbruch angekündigt $(date -u +%FT%TZ): sichere sofort." >> "$LOG"; sichern; sleep 60; continue
  fi
  if [ "$(date +%s)" -ge "$FRIST" ]; then
    echo "Obergrenze gleich erreicht $(date -u +%FT%TZ): Lauf wird beendet, Stand bleibt für eine Fortsetzung." >> "$LOG"
    kill -INT "$PID"; sleep 20; kill "$PID" 2>/dev/null; sichern; shutdown -h now; exit 0
  fi
  [ $((TAKT % 300)) -eq 0 ] && sichern
done

wait "$PID"; RC=$?
echo "Ende $(date -u +%FT%TZ), Rückgabewert $RC" >> "$LOG"
ZF="zusammenfassung-$(echo "$STAND" | sed -E 's/^stand-(n[0-9]+-k[0-9]+)[-.].*/\1/').json"
[ -f "$ZF" ] && $AWS s3 cp "$ZF" "$ZIEL/$ZF" --only-show-errors
# Ergebnisdateien wie in S6 und S8 (ergebnis*.json) ebenfalls sichern.
for E in ergebnis*.json; do [ -f "$E" ] && $AWS s3 cp "$E" "$ZIEL/$E" --only-show-errors; done
sichern
shutdown -h now
