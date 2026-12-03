# S5: Der Fund ohne eigene Regeln – Protokoll

**Festlegung:** `REGELN.md`, Experiment S5 (Regelversion 2.3, 03.12.2026), vor der Rechnung committet.
**Frage:** Gibt es einen Schaltkreis mit genau 12 Gattern, der sechs Bits zählt? Diesmal ohne Regel E und ohne Regel X, also mit genau der Formel aus S1.

## Ergebnis

**Geht nicht. Jede Antwort hat einen von drat-trim bestätigten Beweis, und der Baum der Teilfragen ist lückenlos.**

| | |
|---|---|
| Teilfragen „geht nicht“ (Blätter) | 5 617 |
| Restfragen „geht nicht“ | 292 |
| Bestätigte Beweise | 5 909 von 5 909 |
| Nicht bestätigt | 0 |
| Weiter zerlegt | 291 |
| Kinder der Wurzel | 21 (mit Regel E wären es 7) |
| Längste Lösung / längste Prüfung | 600,8 s / 903,3 s |
| Beweisprotokolle insgesamt | 753,9 GB (auf dem Server geprüft und gelöscht) |
| Rechenzeit Lösen / Prüfen | 234 / 238 Kern-Stunden |

**Unabhängige Auswertung** (`auswertung.py`, Ergebnis in `auswertung.json`): Sie baut den Baum aus der Stand-Datei neu auf, mit der Prüflogik aus S3K und der Zerlegung ohne Regel E. Zur Wurzel und zu jeder zerlegten Teilfrage gehören alle Kinder und eine Restfrage; jedes Blatt und jede Restfrage hat „nein“ und einen bestätigten Beweis. Ergebnis: 0 Lücken, 0 überzählige Einträge.

**Lief wirklich ohne Regel E:** 14 der 21 Kinder der Wurzel sind Fälle, die Regel E ausschließen würde (zum Beispiel `[7, 3, 6]`). Mit Regel E wäre eine solche Teilfrage sofort „geht nicht“; hier brauchte sie mehr als 600 Sekunden und wurde weiter zerlegt. Die Formel von `s5.py` stimmt außerdem Klausel für Klausel mit der aus S1 überein (Test in `tests/test_labor.py`).

## Beschriftungsfehler in der Zusammenfassung

`zusammenfassung-n6-k12.json` trägt die Felder `"experiment": "S3K"` und `"regeln": "S1 + Regel E, ohne Regel X"`. Das ist falsch beschriftet: `s5.py` ruft die Lauf-Funktion aus `s3k.py` auf, und diese Felder stehen dort fest im Code. Gerechnet wurde mit der Formel ohne Regel E (siehe oben und die Protokolle, Zeile „S5: … ohne Regel E und ohne Regel X“). Die Datei bleibt, wie sie vom Server kam; `s5.py` schreibt die Felder ab jetzt richtig.

## Läufe

Alle auf AWS in Stockholm über `labor/cloud/`, Spot, Programmstand Commit `64c03d5`, jeder Start von Steve freigegeben.

1. 03.12.2026, 20:26–21:08 Uhr, c7a.metal-48xl (192 Kerne): nach 42 Minuten von AWS zurückgeholt (Spot-Abbruch), Stand nach der Vorwarnung gesichert. 506 Teilfragen erledigt. Etwa 1,36 $.
2. 03.12.2026, 21:19 Uhr bis 04.12.2026, 0:33 Uhr, c7a.32xlarge (128 Kerne): ab dem gesicherten Stand bis zum Ende, Rückgabewert 0. Etwa 4,70 $.

Zusammen etwa 6,10 $ Serverkosten (Schätzung aus Spot-Preis × Laufzeit; die Abrechnung folgt bei AWS). Was beim Abbruch halb gerechnet war, wurde im zweiten Lauf neu gerechnet; das ändert keine Antwort, weil kein Zufall im Spiel ist.

## Dateien

- `stand-n6-k12.jsonl`: jede Teilfrage mit Antwort, Zeiten und Prüfergebnis
- `zusammenfassung-n6-k12.json`: Zusammenfassung des Programms (siehe Beschriftungsfehler)
- `auswertung.json`: unabhängige Auswertung
- `protokolle/lauf-*.log`: Protokolle beider Server

## Was das heißt

Der Fund aus S3 und S3K (SUM_6 braucht mindestens 13 Gatter) hängt an keiner selbst hergeleiteten Regel mehr, nur noch an der Formel aus S1. Die Stufe bleibt „behauptet“: Außer uns hat es niemand geprüft, und dass die Formel die Frage richtig stellt, ist nur an bekannten Werten getestet (P1, SUM_3 = 5, SUM_4 = 9, SUM_5 = 11). Ein Rechenergebnis mit geprüften Beweisen ist ein starkes Indiz, aber keine von Menschen begutachtete Veröffentlichung.
