# S4: Reichen 13 Gatter für sechs Bits? – Protokoll

**Festlegung:** `REGELN.md`, Experiment S4 (02.12.2026), vor der Rechnung committet.
**Programm:** `labor/s3/s3.py` unverändert, `python3 s3.py --k 13 --loeser cadical153` (Formel mit Regel E und Regel X, Grenze 600 Sekunden je Teilfrage, Zerlegung nach Bedarf, Restfragen). Nur CaDiCaL 1.5.3, ohne Beweisprotokolle.

## Ergebnis

**Geht nicht (vorläufig).** Kein Schaltkreis mit 13 Gattern; jede Teilfrage und jede Restfrage hat die Antwort „nein“. Nach der Festlegung heißt das: **SUM_6 braucht vorläufig mindestens 14 Gatter.** Ein Fund wird das erst nach den Kontrollen wie in S3K und S5 (ohne die selbst hergeleiteten Regeln, jede Antwort mit von drat-trim geprüftem Beweis), die als eigenes Experiment festgelegt werden.

| | |
|---|---|
| Teilfragen „nein“ (Blätter) | 26 321 |
| Restfragen „nein“ | 1 161 |
| Weiter zerlegt | 1 160 |
| Blätter nach Tiefe | 2: 18 · 3: 504 · 4: 9 866 · 5: 15 933 |
| Längste Antwort | 600,1 s |
| Rechenzeit (Summe aller Teilfragen) | etwa 1 020 Kern-Stunden |

**Unabhängige Auswertung** (`labor/s3/auswertung.py`, angewandt auf `stand-n6-k13-cadical153.jsonl`, Ergebnis in `auswertung.json`): Der Baum der Teilfragen ist lückenlos, 0 Lücken, 0 überzählige Einträge.

## Läufe

Begonnen auf Steves Rechner (444 Teilfragen), dann auf AWS in Stockholm über `labor/cloud/`; jeder Start von Steve freigegeben. Der Lauf wurde mehrmals unterbrochen und fortgesetzt; das ändert keine Antwort, weil das Programm keinen Zufall benutzt.

| Start (UTC) | Server | Stand beim Start | Ende |
|---|---|---|---|
| bis 02.12. | Steves Rechner | 0 | angehalten |
| 03.12. 09:50 | c7a.8xlarge, 32 Kerne, normal (Probelauf) | 444 | von Hand beendet |
| 03.12. 13:03 | c7a.8xlarge, 32 Kerne, Spot | 1 070 | angehalten (Platz für S5) |
| 03.12. 14:44 | c7a.8xlarge, 32 Kerne, Spot | 2 118 | angehalten (Umzug) |
| 03.12. 16:50 | c7a.metal-48xl, 192 Kerne, Spot | 3 423 | Spot-Abbruch durch AWS |
| 03.12. 18:44 | c7a.metal-48xl, 192 Kerne, Spot | 7 850 | angehalten (Platz für S5) |
| 04.12. 00:09 | c7a.32xlarge, 128 Kerne, Spot | 8 921 | fertig 04.12. 03:50, Rückgabewert 0 |

Serverkosten auf AWS zusammen etwa 14 $ (Schätzung aus Preis × Laufzeit; die Abrechnung folgt bei AWS).

## Grenzen

- Die Formel enthält die selbst hergeleiteten Regeln E und X. Sie sind an 128 kleinen Fällen ohne Abweichung geprüft (`labor/s3k/PROTOKOLL.md`), aber nicht für sechs Eingänge bewiesen. Für k = 12 hat S5 gezeigt, dass das Ergebnis auch ohne sie hält; für k = 13 steht das aus.
- Nur ein Löser, keine Beweisprotokolle.
- Wie bei allen Rechnungen: Ob die Formel die Frage richtig stellt, ist nur an bekannten Werten getestet.

## Dateien

- `stand-n6-k13-cadical153.jsonl`: jede Teilfrage mit Antwort und Zeit
- `zusammenfassung-n6-k13.json`: Zusammenfassung des Programms (Feld `experiment` steht dort fest auf „S3“, weil es das Programm aus S3 ist)
- `auswertung.json`: unabhängige Auswertung
- `protokolle/lauf-*.log`: Protokolle der AWS-Server
