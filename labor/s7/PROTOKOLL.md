# S7: Reichen 14 Gatter für sechs Bits? – Protokoll

**Festlegung:** `REGELN.md`, Experiment S7 (Regeln 2.6, 04.12.2026). Programm `labor/s3/s3.py --k 14 --loeser cadical153`, unverändert.

## Messlauf (04.12.2026, 14:00–14:55 Uhr)

c7a.32xlarge (128 Kerne, Spot), Obergrenze 1 Stunde, Kosten etwa 1,30 $. Stand gesichert (`stand-n6-k14-cadical153.jsonl` im Labor-Speicher), eine Fortsetzung macht dort weiter.

| nach | „geht nicht“ | weiter zerlegt | wartend |
|---|---|---|---|
| 10 min | 0 | 7 | 82 |
| 20 min | 0 | 84 | 1 203 |
| 30 min | 27 | 193 | 3 249 |
| 40 min | 64 | 271 | 4 828 |
| 50 min | 85 | 407 | 7 523 |
| 53 min | 100 | 442 | 8 160 |

**Vergleich mit S4 (13 Gatter):** S4 lieferte im Mittel etwa 26 Antworten „geht nicht“ je Kern-Stunde (26 321 in etwa 1 020 Kern-Stunden). S7 lieferte im Messlauf etwa 0,9 je Kern-Stunde. Auch S4 war am Anfang langsamer als im Mittel, weil die ersten Teilfragen die schwersten sind; der Abstand ist aber rund dreißigfach. Dazu ist der Baum größer: Fast jede Teilfrage läuft in die Grenze von 600 Sekunden und wird weiter zerlegt; die Warteschlange wuchs in der Stunde auf über 8 000.

**Schätzung (grob, Annahmen offen):** Hat der Baum von S7 das 10- bis 50-Fache der Blätter von S4 und werden die Teilfragen weiter unten 1 bis 5 je Kern-Stunde schnell, braucht S7 etwa 50 000 bis 1 000 000 Kern-Stunden, auf c7a.metal-48xl (Spot, etwa 0,010 $ je Kern-Stunde) also **etwa 500 bis 10 000 $**. Das liegt über dem Guthaben. **Nachtrag 04.12.2026:** S8 hat die Größe mit 500 Zufallspfaden geschätzt: etwa 33 000 Kern-Stunden (Bootstrap-Spanne 21 000 bis 50 000), also etwa 210 bis 510 $; Einzelheiten in `labor/s8/PROTOKOLL.md`.

**Entscheidung:** S7 pausiert mit gesichertem Stand, bis Credits da sind oder eine bessere Zerlegung festgelegt ist. Kein Ergebnis.
