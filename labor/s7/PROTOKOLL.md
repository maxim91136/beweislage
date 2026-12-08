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

## Lange Läufe (04.12. bis 08.12.2026)

Läufe 1 bis 4 und 6 auf c7a.metal-48xl, Lauf 5 auf c7a.48xlarge (je 192 Kerne, Spot), Obergrenze 24 Stunden. Programm bis Lauf 5 unverändert; nach Lauf 5 wurde das Aufräumen in `labor/s3/s3.py` berichtigt (siehe unten), Lauf 6 lief mit der berichtigten Fassung.

| Lauf | Start (UTC) | Dauer | Ende | Kosten (geschätzt) | Protokoll |
|---|---|---|---|---|---|
| 1 | 04.12. 17:09 | 16,2 h | Spot-Abbruch, Stand gesichert | 31,63 $ | `protokolle/lauf-i-02e22e264d6e5c38a.log` |
| 2 | 05.12. 10:54 | 23,9 h | Obergrenze, Stand gesichert | 46,56 $ | `protokolle/lauf-i-0d83e025c6100ad81.log` |
| 3 | 06.12. 11:22 | 5,0 h | Spot-Abbruch, Stand gesichert | 9,57 $ | `protokolle/lauf-i-0af9d64257327c958.log` |
| 4 | 06.12. 19:14 | 0,4 h | Spot-Abbruch, Stand gesichert | 0,83 $ | `protokolle/lauf-i-0816b142a9194b93d.log` |
| 5 | 06.12. 21:33 | 1,6 h | Programmfehler, Stand gesichert | 4,41 $ | `protokolle/lauf-i-00ec28a93c3ecfe4a.log` |
| 6 | 07.12. 08:52 | 24,0 h | Obergrenze, Stand gesichert | 42,24 $ | `protokolle/lauf-i-073dd01b56ddfd4bb.log` |

Stand der Fortsetzungsdatei nach Lauf 2: 107 404 Zeilen, nach Lauf 3: 121 071 (+13 667), nach Lauf 4: 122 162 (+1 091), nach Lauf 5: 125 689 (+3 527), nach Lauf 6: 183 775 (+58 086).

**Programmfehler in Lauf 5:** Nach 103 Minuten meldete Python beim Schließen eines Löser-Prozesses „Cannot close a process while it is still running“. Das Programm hält bei jedem unerwarteten Fehler an (Urteil FEHLER, `zusammenfassung-n6-k14.json` im Ergebnis-Zweig); das ist kein Ergebnis zur Frage. Die betroffene Teilfrage wurde nicht gespeichert. Berichtigung: Das Aufräumen in `frage()` fängt diesen Fall jetzt ab und beendet den Prozess hart. Fragen, Zerlegung und Zeitgrenze sind unverändert. Berichtigung vom 06.12., 19:00 Uhr: Hier standen zunächst 112 835 Zeilen und ein Verlust von etwa 3,2 Stunden; das beruhte auf einer veralteten Kopie der Ergebnisse und war falsch. Lauf 2 begann mit 30 861 erledigten Teilfragen und endete bei 81 014 „geht nicht“ (nur dieser Lauf gezählt), 21 841 weiter zerlegt, 470 092 offen.

**Lauf 6:** Er lief ohne Unterbrechung bis zur Obergrenze (Log: „Obergrenze gleich erreicht 2026-12-08T08:48:18Z“). Die Zähler im Log (129 145 „geht nicht“, 34 198 weiter zerlegt, 765 486 offen) beginnen bei jedem Lauf bei null und mischen erneut durchlaufene mit neuen Teilfragen; als Fortschritt zählt die Zeilenzahl der Fortsetzungsdatei. Die Datei `zusammenfassung-n6-k14.json` im Ergebnis-Zweig zeigt noch das Urteil FEHLER von Lauf 5; Lauf 6 hat sie nicht überschrieben. Ein Urteil zur Frage steht dort nicht.

**Fortschritt nach Kern-Stunden:** 16,2 h plus 23,9 h plus 5,0 h plus 0,4 h plus 1,6 h plus 24,0 h auf 192 Kernen sind etwa 13 650 Kern-Stunden. Gegen die S8-Schätzung (32 859, Spanne 20 705 bis 50 396) sind das etwa 42 % (27 bis 66 %). Das ist eine Schätzung, kein Zählstand: Die Warteschlange ist kein Maß, weil der Baum noch wächst. **Ergebnis: keins.** Die Frage ist offen.

**Entscheidung (08.12.2026):** S7 pausiert mit gesichertem Stand (183 775 Zeilen). Es startet kein weiterer Lauf, bis Guthaben da ist. Ein Antrag auf Open-Source-Guthaben bei AWS wird vorbereitet, noch nichts eingereicht.
