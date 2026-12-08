# Protokoll S9: Wie groß wäre die Frage für 15 Gatter?

**Festgelegt:** `REGELN.md`, Experiment S9, Regeln 2.8 (08.12.2026, Commit `8b894f2`), vor der Rechnung.
**Ausgang:** *Schätzung* mit Verzerrung nach unten (Untergrenze-Tendenz, nicht alle Pfade fertig). Kein mathematisches Ergebnis, sondern Planungsgrundlage.

## Lauf

| Server | Zeit (UTC) | Pfade fertig | Ausgang |
|---|---|---|---|
| c7a.metal-48xl, 192 Kerne, Spot, 1,7618 $/h | 08.12.2026, 10:28 bis 11:23 | 159 von 500 | Obergrenze (1 h), sauber beendet, Stand gesichert |

Kosten etwa 1,57 $ (0,9 Stunden mal Stundenpreis, laut Statusprotokoll; der Server lief einige Minuten länger, bis zum Herunterfahren). Es gab keinen Programmfehler und keinen Spot-Abbruch. Das Startskript hat 5 Minuten vor der Obergrenze beendet und die fertigen Pfade gesichert.

## Ergebnis (159 fertige Pfade)

Quelle: `pfade-n6-k15.jsonl` (SHA-256 `241454bd…ff4699`, wie im Ergebnis-Zweig) und `ergebnis-n6-k15.json`, ausgewertet mit `s8.py --k 15 --pfade 500 --name S9 --auswerten --preis_kernstunde 0.009176` (Preis des Laufs je Kern-Stunde: 1,7618 $ durch 192).

| Größe | Mittel | Bootstrap 95 % | Anteil größter Pfad |
|---|---|---|---|
| Rechenzeit | 208 747 Kern-Stunden | 119 553 bis 314 921 | 15,0 % |
| Kosten bei 0,009176 $ je Kern-Stunde | 1 915 $ | 1 097 bis 2 890 $ | |
| Knoten (Teilfragen) | 4,70 Millionen | 2,89 bis 6,90 Millionen | 12,6 % |
| Blätter | 4,49 Millionen | 2,74 bis 6,61 Millionen | 12,8 % |

- **Tiefen der fertigen Pfade:** 4: 45, 5: 69, 6: 45.
- **Restfragen offen:** 0. **Schaltkreis unterwegs:** nein.
- **Regel „unbrauchbar“ (über 50 %):** nicht erfüllt, größter Anteil 15,0 %.
- **Vergleich mit S8:** S7 (14 Gatter) wurde mit 32 859 Kern-Stunden geschätzt. Die Frage für 15 Gatter ist nach S9 etwa sechsmal so groß.

## Einordnung

- **Verzerrung nach unten.** 341 von 500 Pfaden waren nach der Stunde nicht fertig. Lange Pfade bleiben eher unfertig, die Schätzung aus den fertigen liegt deshalb eher unter dem wahren Wert. Sie gilt als Untergrenze-Tendenz, nicht als Mittel über alle Pfade.
- Die Verteilung ist sehr schief: Der Median eines fertigen Pfades liegt bei etwa 7 300 Kern-Stunden (Knuth-Schätzung), der größte bei etwa 4,97 Millionen. Seltene, sehr teure Zweige kann die Stichprobe übersehen.
- Die Preise gelten für den Spot-Preis dieses Laufs und schwanken.
- Es steht nichts darüber fest, ob 15 Gatter reichen. S9 misst nur, wie schwer die Frage wäre, und rechnet sie nicht.

## Unterlagen

- `pfade-n6-k15.jsonl`: alle 159 fertigen Pfade mit jedem Knoten.
- `ergebnis-n6-k15.json`: Auswertung.
- `protokolle/lauf-i-0353487088ec0a47f.log`: Serverprotokoll.
