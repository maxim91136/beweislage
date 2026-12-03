# Rechnen auf AWS (Spot)

Für Läufe, die auf einem einzelnen Rechner Tage oder Wochen bräuchten. Das Programm bleibt dasselbe, es bekommt nur mehr Kerne. Jeder Lauf auf AWS wird im Protokoll des Experiments vermerkt (Instanz, Kerne, Commit, Zeitraum); `aws-lauf.sh` schreibt das selbst ins Protokoll.

Konto, Bezahlung und jeder Start: nur Steve, nach Freigabe mit Kostenschätzung. In diesem Ordner liegen keine Schlüssel.

## Wie ein Lauf abläuft (`aws-lauf.sh`)

- **Harte Obergrenze:** Gleich beim Start wird das Herunterfahren nach `MAX_STUNDEN` geplant. Mit „Shutdown behavior: Terminate“ wird der Server dabei gelöscht.
- **Zwischenstände:** Stand und Protokoll gehen alle 5 Minuten in einen privaten S3-Speicher, sofort bei angekündigtem Spot-Abbruch und 5 Minuten vor der Obergrenze.
- **Fortsetzen:** Ein neuer Server mit derselben Vorlage holt den Stand aus S3 und rechnet dort weiter.
- **Schutz:** Ist der Speicher nicht erreichbar, bricht der Server ab, ohne etwas zu überschreiben. Ein kürzerer Stand als beim Start wird nie hochgeladen.
- **Ende:** letzte Sicherung, Zusammenfassung nach S3, Server löscht sich.
- **Zugang:** keine Schlüssel, kein SSH. Der Server hat nur eine Rolle mit Lese- und Schreibrecht für diesen einen Speicher (`rolle-s3.json`). Fortschritt: Datei `lauf-<instanz>.log` im Speicher.

Region: **Europa (Stockholm) eu-north-1** (Brief #78).

## Einmalig einrichten

1. **Kontingent:** Service Quotas → Amazon EC2 → „All Standard (A, C, D, H, I, M, R, T, Z) Spot Instance Requests“ (L-34B43A08): mindestens 192.
2. **S3-Speicher:** S3 → Bucket erstellen, Region Stockholm, Name z. B. `beweislage-labor-<Zahl>`, öffentlicher Zugriff gesperrt (Standard), **Versionierung an** (alte Stände bleiben abrufbar).
3. **Rolle:** IAM → Rollen → Rolle erstellen → „AWS-Service“, Anwendungsfall **EC2** → keine fertige Berechtigung wählen → Name `beweislage-labor` → danach „Berechtigungen hinzufügen → Inline-Richtlinie erstellen → JSON“ und den Inhalt von `rolle-s3.json` einfügen, `NAME-DES-S3-SPEICHERS` ersetzen.

## Einen Lauf starten

Optional zuerst den Stand vom Mac in den Speicher laden: Ordner `s4/` anlegen, `labor/s3/stand-n6-k13-cadical153.jsonl` hochladen.

EC2 → Instance starten:

- **Name:** z. B. `beweislage-s4`
- **Image:** Ubuntu Server 24.04 LTS (x86)
- **Typ:** `c7a.metal-48xl` (192 Kerne); ist er als Spot nicht zu haben: `c7a.48xlarge`
- **Schlüsselpaar:** „Ohne Schlüsselpaar fortfahren“
- **Netzwerk:** Sicherheitsgruppe ohne eingehende Regeln (kein SSH nötig)
- **Speicher:** 20 GB gp3
- **Erweiterte Details:**
  - Kaufoption: **Spot-Instances** (einmalig, Unterbrechung: beenden)
  - IAM-Instance-Profil: `beweislage-labor`
  - Verhalten beim Herunterfahren: **Beenden** (Terminate)
  - Benutzerdaten: Inhalt von `aws-lauf.sh`, vorher `BUCKET`, `MAX_STUNDEN` (und bei einem anderen Experiment `PREFIX`, `BEFEHL`, `STAND`) anpassen

Holt AWS den Spot-Server zurück: denselben Start noch einmal (am besten als Startvorlage speichern). Er rechnet ab dem letzten Stand weiter.

## Nachher

Stand, Protokoll und Zusammenfassung liegen im Speicher unter `s4/`. Herunterladen und ins Repo legen (DL 17). Kontrolle: EC2 → Instances ist leer, EC2 → Spot-Anfragen ohne offene Anfrage.

## Kosten (Stand 03.12.2026, schwankt stündlich)

`c7a.metal-48xl` in Stockholm als Spot zuletzt etwa 1,86 $ pro Stunde, `c7a.48xlarge` etwa 2,37 $. Aktuell: EC2 → Spot-Anfragen → Preisverlauf.
