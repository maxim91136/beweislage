# Protokoll Experiment S3

**Festlegung:** `REGELN.md`, Abschnitt 8, Regelversion 2.0, Commit `cd04d7f` vom 30.11.2026, 13:45 Uhr, vor der Rechnung. Die Vorarbeit und die Stichprobe davor sind dort und in `VORARBEIT.md` offengelegt.

**Lauf:** 30.11.2026 auf einem privaten Rechner (MacBook, Apple M3), `python3 s3.py` mit den Voreinstellungen: 7 Teilfragen gleichzeitig, Grenze 600 Sekunden je Teilfrage. Ohne Unterbrechung.

| Durchgang | Ende (MEZ) | Dauer | Rechenzeit aller Kerne |
|---|---|---|---|
| CaDiCaL 1.5.3 | 17:09 Uhr | 12 196 s (3 h 23 min) | 83 756 s |
| Glucose 4 | 22:25 Uhr | 18 994 s (5 h 17 min) | 131 496 s |

**Programme:** `s3.py` und `formel.py` byte-gleich mit dem Stand im Repo bei der Festlegung (verglichen nach dem Lauf); `s1.py` im Stand `cd04d7f`. Die spätere Umgliederung von `s1.kodierung` (Commit `63eb8da`) war auf dem Rechner noch nicht eingespielt; sie ändert die Formel nicht (Vergleich in `labor/pflege/`).

**Unterlagen vom Rechner:** `zusammenfassung-n6-k12.json` und die beiden Stand-Dateien `stand-n6-k12-*.jsonl` (jede Antwort eine Zeile), unverändert übernommen.

## Ergebnis

| | CaDiCaL | Glucose |
|---|---|---|
| Teilfragen mit „geht nicht“ (Blätter) | 513 | 735 |
| davon nach Tiefe 1 / 2 / 3 / 4 | 2 / 44 / 448 / 19 | 2 / 35 / 577 / 121 |
| weiter zerlegt (nach 600 s ohne Antwort) | 26 | 42 |
| Restfragen, alle „geht nicht“ | 27 | 43 |
| Schaltkreis gefunden | nein | nein |
| längste Teilfrage mit Antwort | 692 s | 616 s |
| Urteil | GEHT NICHT | GEHT NICHT |

**Gesamturteil des Programms: GEHT NICHT (beide Löser).** Unter der Formel aus `formel.py` gibt es keinen Schaltkreis mit 12 Gattern, der sechs Bits zählt.

**Unabhängige Nachprüfung der Buchführung:** `auswertung.py` liest nur die Stand-Dateien und baut den Baum der Teilfragen neu auf. Bei beiden Lösern ist er lückenlos: Zur Wurzel und zu jeder zerlegten Teilfrage gehören alle Kinder und eine Restfrage, jedes Blatt hat „nein“, kein Eintrag ist überzählig. Ergebnis in `auswertung.json`.

## Stand nach den Regeln

**Nachtrag 02.12.2026:** Beide Kontrollen liegen vor (Experiment S3K, `labor/s3k/PROTOKOLL.md`): ohne Regel X dasselbe Urteil, und jede der 447 Antworten hat einen von drat-trim bestätigten Beweis. Das Ergebnis gilt damit als Fund, Stufe „behauptet“.

### Stand am 30.11.2026: noch kein Fund

Nach der Festlegung wird ein „geht nicht“ erst als Fund berichtet, wenn zusätzlich vorliegen oder ausdrücklich als fehlend genannt sind:

1. **Ein Lauf ohne Regel X.** Fehlt noch.
2. **Beweisprotokolle wie in P3** (DRAT, von `drat-trim` geprüft). Fehlen noch.

Bis dahin gilt: Zwei verschiedene Löser kommen mit verschiedener Zerlegung zum selben Urteil. Das spricht gegen einen Fehler in einem Löser oder in der Zerlegung. Es spricht nicht gegen einen Fehler in der Formel selbst, denn beide Löser rechnen dieselbe Formel. Genau dort liegen die beiden selbst hergeleiteten Regeln E und X.

## Was es bedeuten würde

Hält das Ergebnis den Kontrollen stand: SUM_6 braucht mindestens 13 Gatter. Nach unserer Literatursuche vom 30.11.2026 wäre das eine neue untere Schranke; veröffentlicht ist nur „höchstens 16“. Der exakte Wert bliebe offen (13 bis 16). Über P gegen NP sagt das nichts.

## Auffälligkeiten

- **Länger als die Grenze:** Je eine Teilfrage meldet 692 s (CaDiCaL) und 616 s (Glucose) mit Antwort „nein“. Die gemessene Zeit umfasst auch Start und Ende des Prozesses, die Grenze gilt nur für das Warten auf die Antwort. Unter voller Last kann der Start lange dauern. Die Antworten selbst kamen vom Löser; an der Gültigkeit ändert das nichts, wir haben es aber nicht weiter untersucht.
- **Glucose zerlegt mehr:** 42 statt 26 Zerlegungen, 121 statt 19 Blätter auf Tiefe 4. Glucose ist auf dieser Formel langsamer, wie in `VORARBEIT.md` gemessen.
