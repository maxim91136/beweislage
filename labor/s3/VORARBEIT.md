# S3: Vorarbeit am Verfahren (noch kein Experiment)

Stand 30.11.2026. Hier wird das Verfahren für sechs Bits vorbereitet und auf bekanntem Gelände getestet. Nichts davon ist ein Ergebnis über sechs Bits. Ein Experiment S3 wird erst festgelegt, wenn klar ist, was rechenbar ist.

## Zwei neue Regeln in der Formel (`formel.py`)

- **Regel E:** Die Eingänge werden der Reihe nach zum ersten Mal verwendet.
- **Regel X:** Speist ein Eingang genau ein Gatter, ist dieses ein Entweder-oder.

Die Begründungen stehen im Kopf von `formel.py`. Sie sind von der KI-Sitzung hergeleitet und von niemandem gegengelesen.

## Messungen (`probe_verfahren.py`, `probe_loeser.py`, `probe_sechs.py`)

Richtigkeit auf bekannten Fällen, je mit Regel E, Regel X und beiden: drei Bits (5 ja, 4 nein), vier Bits (9 ja, 8 nein), fünf Bits (11 ja). Alle Antworten stimmen.

Tempo, fünf Bits mit 10 Gattern als ein Block, Löser CaDiCaL 1.5.3, Grenze 300 Sekunden:

| Regeln | Antwort | Sekunden |
|---|---|---|
| keine neuen | keine | über 300 |
| nur E | geht nicht | 291 |
| nur X | keine | über 300 |
| E und X | geht nicht | 284 |

Andere Löser, E und X: CaDiCaL 1.9.5 in 292 Sekunden, CaDiCaL 3.0.0 in 317. Kein Gewinn.

Sechs Bits mit 12 Gattern, E und X: Die Frage zerfällt in 77 Teilfragen (zweites und drittes Gatter festgelegt). Stichprobe von 8, Grenze 120 Sekunden: 3 beantwortet („geht nicht“, 36 bis 56 Sekunden), 5 ohne Antwort.

## Was daraus folgt

Regel E ist der größte Gewinn. Für sechs Bits mit 12 Gattern reicht die Zerlegung in 77 Teile nicht; die schweren Teile müssen weiter zerlegt werden oder länger laufen.

## Testläufe des Programms `s3.py` (30.11.2026)

- Vier Bits mit 8 Gattern: „geht nicht“ bei beiden Lösern, wie bekannt.
- Fünf Bits mit 11 Gattern: Schaltkreis gefunden und nachgerechnet, wie bekannt.
- Fünf Bits mit 10 Gattern, Zeitgrenze absichtlich auf 8 Sekunden gesetzt, damit das Programm weiter zerlegen muss; nach 100 Sekunden abgebrochen und neu gestartet. Ergebnis: Fortsetzen funktioniert; 465 Teilfragen „geht nicht“, 28 weiter zerlegt, 29 Restfragen „geht nicht“, Urteil „geht nicht“, wie bekannt.
