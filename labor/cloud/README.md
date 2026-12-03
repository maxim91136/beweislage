# Rechnen auf AWS (Spot)

Für Läufe, die auf einem einzelnen Rechner Tage oder Wochen bräuchten. Das Programm bleibt dasselbe; es bekommt nur mehr Kerne. Ein Lauf auf AWS wird im Protokoll des Experiments vermerkt (Rechner, Instanztyp, Zeitraum), auch wenn die Festlegung einen anderen Rechner nennt.

Konto, Bestellung und Bezahlung macht Steve. In diesem Ordner liegen keine Schlüssel.

## Einmalig

1. **Konto:** auf aws.amazon.com anlegen, für den Hauptzugang die Zwei-Faktor-Anmeldung einschalten.
2. **Kostenwarnung:** Billing → Budgets → monatliches Budget (z. B. 100 $) mit Mail-Warnung.
3. **Kontingent:** Region **Europe (Frankfurt) eu-central-1** wählen. Service Quotas → Amazon EC2 → „All Standard (A, C, D, H, I, M, R, T, Z) Spot Instance Requests“ (Code L-34B43A08) → Erhöhung auf **192** beantragen. Neue Konten haben dort nur 5 vCPUs. Die Freigabe kann Stunden bis Tage dauern.

## Einen Lauf starten

EC2 → Instances → Launch instance:

- **Name:** z. B. `beweislage-s4`
- **Image:** Ubuntu Server 24.04 LTS, 64-bit (x86)
- **Typ:** `c7a.metal-48xl` (192 Kerne). Ist er als Spot gerade nicht zu haben: `c7a.48xlarge` (ebenfalls 192), notfalls `c7a.24xlarge` (96).
- **Key pair:** neu anlegen, die `.pem`-Datei gut aufheben (nur damit kommt man auf den Server).
- **Netzwerk:** SSH nur von „My IP“ erlauben.
- **Speicher:** 30 GB gp3.
- **Advanced details:**
  - Purchasing option: **Spot instances**, Request type **Persistent**, Interruption behavior **Stop**
  - User data: den Inhalt von `aws-start.sh` hineinkopieren. Vorher dort `ORDNER` und `BEFEHL` prüfen.

Nach dem Start richtet sich der Server selbst ein (etwa 3 Minuten) und rechnet. Holt AWS ihn zurück, wird er angehalten und später wieder gestartet; der Lauf setzt an der Stand-Datei fort. Ist der Lauf fertig, fährt der Server von selbst herunter. Angehalten kostet er nur noch den Speicher (wenige Cent am Tag).

## Zuschauen

```
ssh -i ~/pfad/zum/schluessel.pem ubuntu@<öffentliche-IP> 'tail -n 5 /opt/beweislage/lauf.log'
```

## Einen angefangenen Lauf vom Mac übernehmen (optional)

Das Programm setzt an seiner Stand-Datei fort. So zieht ein Lauf vom Mac auf den Server um:

```
# auf dem Mac: Lauf mit Ctrl+C beenden, dann
scp -i ~/pfad/zum/schluessel.pem ~/Projects/beweislage/labor/s3/stand-n6-k13-cadical153.jsonl ubuntu@<IP>:/tmp/
# auf dem Server
ssh -i ~/pfad/zum/schluessel.pem ubuntu@<IP> 'sudo systemctl stop beweislage-lauf && cp /tmp/stand-n6-k13-cadical153.jsonl /opt/beweislage/labor/s3/ && sudo systemctl start beweislage-lauf'
```

## Ergebnis holen und aufräumen

```
scp -i ~/pfad/zum/schluessel.pem ubuntu@<IP>:/opt/beweislage/labor/s3/stand-n6-k13-cadical153.jsonl .
scp -i ~/pfad/zum/schluessel.pem ubuntu@<IP>:/opt/beweislage/lauf.log .
```

Den Server danach **löschen** (Instance state → Terminate) **und** die Spot-Anfrage schließen (EC2 → Spot Requests → Cancel). Eine offene „persistente“ Anfrage startet sonst einen neuen Server.

## Kosten (Stand 03.12.2026, schwankt stündlich)

`c7a.metal-48xl` in Frankfurt als Spot zuletzt etwa 1,78 $ pro Stunde (regulär 11,24 $), also rund 43 $ pro Tag. Aktuelle Preise: EC2 → Spot Requests → Pricing history.
