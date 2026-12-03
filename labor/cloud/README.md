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

## Steuern per Workflow (seit 03.12.2026, Brief #81)

Rechnungen werden über drei Workflows in GitHub gestartet, beendet und beobachtet, ohne Klicken in der AWS-Oberfläche und ohne Schlüssel:

- **aws-start:** Experiment (`experimente.json`), Servertyp, Obergrenze in Stunden, normal oder Spot wählen. Der erste Schritt zeigt den Preis von AWS und die höchstens anfallenden Kosten. Der Start selbst läuft in der GitHub-Umgebung `aws-labor` und wartet dort auf Steves Freigabe. Pro Experiment läuft höchstens ein Server.
- **aws-stopp:** beendet alle Labor-Server (oder die eines Experiments). Der Server sichert beim Herunterfahren noch seinen Stand.
- **aws-status:** alle 20 Minuten und nach jedem Start oder Stopp. Schreibt `status.json` auf den Zweig `labor-status`: was läuft, seit wann, Fortschritt aus dem Protokoll, geschätzte Kosten (Stundenpreis von AWS mal Laufzeit).

**Anmeldung:** GitHub meldet sich per OIDC an und bekommt eine kurzlebige Rolle. Es gibt keine Zugangsschlüssel. GitHub nennt sich dabei `repo:maxim91136@241662573/beweislage@1476979062:environment:<Umgebung>` (mit den festen IDs von Konto und Repo); genau das steht in `vertrauen-github.json`.

- `beweislage-labor-start` (nur Umgebung `aws-labor`): Server starten, nur Typen aus der Liste, nur Ubuntu von Canonical, nur in Stockholm, nur mit Etikett `Projekt=beweislage-labor`, nur mit der Labor-Rolle (`rolle-start.json`).
- `beweislage-labor-steuer` (nur Umgebung `aws-steuer`): Labor-Server beenden, lesen, Preise und Restguthaben abfragen, Protokolle im Speicher lesen (`rolle-steuer.json`).

**Einrichtung (einmalig, Steve):**
1. `einrichtung-cloudshell.sh` in der AWS CloudShell ausführen. Es legt die Anmeldung, die beiden Rollen und eine Sicherheitsgruppe ohne Zugang an und gibt drei Werte aus.
2. Die drei Werte als GitHub-Secrets `AWS_KONTO`, `LABOR_BUCKET`, `LABOR_SG` eintragen. Es sind keine Zugangsdaten, sie stehen aber nicht öffentlich im Repo.
3. GitHub-Umgebungen `aws-labor` (Prüfer: Steve, nur `main`) und `aws-steuer` (nur `main`).

**Nach den „Erweiterten Funktionen“ (03.12.2026):** Das AWS-Ausgabenlimit gibt es dann nicht mehr. Ersatz:
- `budget-bremse.sh` (CloudShell im Projektkonto, `MAIL=… bash budget-bremse.sh`): Monatsbudget über die Brutto-Kosten (Guthaben nicht abgezogen), Mails bei 50/75/90 %, und bei 100 % hängt AWS automatisch eine Sperre an die Start-Rolle. Danach startet kein Server mehr; laufende enden an ihrer eigenen Obergrenze. AWS aktualisiert Kosten nur einige Male am Tag, die Bremse kann also Stunden zu spät greifen. Die Obergrenze pro Server bleibt deshalb die eigentliche Sicherung.
- `spot-freigeben.sh` (CloudShell im Verwaltungskonto): entfernt aus den Sperrregeln der Organisation nur die beiden Spot-Sperren, mit Sicherung. Ohne Argument zeigt es nur an.

Ein neues Experiment kommt erst in `REGELN.md`, dann in `experimente.json`. `test` ist eine Mini-Rechnung von wenigen Sekunden, nur zur Probe der Kette.

## Einmalig einrichten (Handbetrieb, ohne Workflows)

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

## Experimente mit Beweisprüfung (S5)

Das Startskript baut auf jedem Server `drat-trim` (Stand `2e3b2dc`, wie in P3) nach `/opt/drat-trim/drat-trim`. Für Experimente mit vielen Beweisprotokollen setzt `platte_gb` in `experimente.json` eine größere Festplatte; die Kostenschätzung vor dem Start rechnet sie mit ein.
