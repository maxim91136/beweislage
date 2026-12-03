#!/bin/bash
# Einrichtung eines Rechenservers für das Labor (AWS EC2, Ubuntu 24.04).
# Wird beim Start als "User data" übergeben und läuft dann von selbst:
#   1. Python, python-sat und git installieren
#   2. das öffentliche Repository holen (keine Zugangsdaten nötig)
#   3. den Lauf als Systemdienst starten; nach einem Neustart (z. B. wenn AWS
#      einen Spot-Server anhält und wieder startet) setzt er an der Stand-Datei fort
#   4. ist der Lauf fertig, fährt der Server herunter (Stopp, nicht Löschen):
#      Die Ergebnisse bleiben auf der Festplatte, es fallen keine Rechenkosten mehr an.
#
# Anpassen: nur die beiden Zeilen ORDNER und BEFEHL. --kerne wird auf die Kernzahl gesetzt.
# Dieses Skript enthält keine Schlüssel und nichts Privates (das Repository ist öffentlich).

ORDNER="labor/s3"
BEFEHL="python3 s3.py --k 13 --loeser cadical153"

set -eu
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -y -q python3-pip git
pip3 install --break-system-packages -q python-sat

if [ ! -d /opt/beweislage ]; then
  git clone -q https://github.com/maxim91136/beweislage.git /opt/beweislage
fi
chown -R ubuntu:ubuntu /opt/beweislage

KERNE=$(nproc)
cat > /etc/systemd/system/beweislage-lauf.service <<EOF
[Unit]
Description=Beweislage-Labor: Rechenlauf
After=network-online.target

[Service]
User=ubuntu
Environment=PYTHONUNBUFFERED=1
WorkingDirectory=/opt/beweislage/${ORDNER}
ExecStart=/bin/bash -c '${BEFEHL} --kerne ${KERNE} >> /opt/beweislage/lauf.log 2>&1'
# Nur nach regulärem Programmende (Exit 0) herunterfahren, nicht wenn der Dienst angehalten wird.
ExecStopPost=/bin/bash -c 'if [ "\$EXIT_CODE" = exited ] && [ "\$EXIT_STATUS" = 0 ]; then /usr/bin/sudo /sbin/shutdown -h +2 "Lauf fertig"; fi'
Restart=on-failure
RestartSec=30

[Install]
WantedBy=multi-user.target
EOF
echo "ubuntu ALL=(root) NOPASSWD: /sbin/shutdown" > /etc/sudoers.d/beweislage-shutdown
chmod 440 /etc/sudoers.d/beweislage-shutdown

systemctl daemon-reload
systemctl enable --now beweislage-lauf.service
