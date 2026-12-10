# Protokoll S8: Wie groß ist S7?

**Festgelegt:** `REGELN.md`, Experiment S8, Regeln 2.7 (04.12.2026), vor der Rechnung.
**Ausgang:** *Schätzung* (nach der Regel belastbar). Kein mathematisches Ergebnis, sondern Planungsgrundlage.

## Läufe

| Lauf | Server | Zeit (UTC) | Pfade | Ausgang |
|---|---|---|---|---|
| 1 | c7a.metal-48xl, 192 Kerne, Spot | 04.12.2026, 14:46 bis 15:35 | 490 | Abbruch: `OSError 24` (zu viele offene Dateigriffe) |
| 2 | c7a.4xlarge, 16 Kerne, Spot | 04.12.2026, 16:23 bis 16:49 | 10 (215–217, 219, 220, 223–227) | fertig, Rückgabewert 0 |

**Abbruch in Lauf 1:** `labor/s3/s3.py` (`frage`) ließ je Teilfrage die Rohre der Warteschlange offen. Mit 191 gleichzeitigen Pfaden über fast eine Stunde gingen die Dateigriffe aus. Behoben in Commit `f0ca95d` (Rohre und Prozess ausdrücklich schließen; `ulimit -n 65536` auf dem Server); Test: 300 Fragen hintereinander, danach dieselbe Zahl offener Griffe wie vorher. Lauf 2 lief mit dieser Korrektur und hat den gespeicherten Stand übernommen, wie es die Regel erlaubt. Die Pfade hängen nur von Pfadnummer und festem Zufallswert ab, nicht vom Server.

Kosten beider Läufe zusammen: etwa 2 $ (Spot).

## Ergebnis (500 Pfade)

Quelle: `ergebnis-n6-k14.json` (vom Server ausgegeben, aus dem Protokoll `protokolle/lauf-2.log` übernommen, weil das Startskript die Datei damals nicht hochlud) und `pfade-n6-k14.jsonl`. Das Labor hat alle Kennzahlen aus den 500 Pfaden mit `s8.zusammenfassen` nachgerechnet: identisch.

| Größe | Mittel | Bootstrap 95 % | Anteil größter Pfad |
|---|---|---|---|
| Rechenzeit | 32 859 Kern-Stunden | 20 705 bis 50 396 | 19,7 % |
| Kosten bei 0,0102 $ je Kern-Stunde | 335 $ | 211 bis 514 $ | |
| Knoten (Teilfragen) | 1,07 Millionen | 0,47 bis 2,05 Millionen | 37,4 % |
| Blätter | 1,02 Millionen | 0,45 bis 1,98 Millionen | 37,9 % |

- **Tiefen der Pfade:** 3: 123, 4: 200, 5: 160, 6: 17.
- **Restfragen offen:** 0. **Schaltkreis unterwegs:** nein.
- **Regel „unbrauchbar“ (über 50 %):** nicht erfüllt, größter Anteil 19,7 % (Rechenzeit) bzw. 37,9 % (Blätter). Die Spanne gilt nach der Regel als belastbar.
- **Die zehn nachgerechneten Pfade** brauchten je 203 bis 37 480 Kern-Stunden; sie haben das Mittel kaum bewegt (vorläufig mit 490 Pfaden: 33 337).

## Einordnung

- Die frühere grobe Schätzung aus dem Messlauf von S7 (50 000 bis 1 000 000 Kern-Stunden, 500 bis 10 000 $) war zu hoch; S8 liegt darunter.
- Die Verteilung ist sehr schief: Der Median eines Pfades liegt bei 766 Kern-Stunden, der größte bei 3,2 Millionen. Der Schätzer ist im Mittel richtig, kann aber sehr seltene, sehr teure Zweige übersehen. Die wahre Größe kann deshalb über der Spanne liegen; darunter ist weniger wahrscheinlich.
- Umgerechnet auf einen Server mit 192 Kernen: etwa 170 Stunden, also rund eine Woche Dauerbetrieb, wenn die Verteilung der Arbeit gut gelingt.
- Die Zeiten gelten für c7a-Server; der Preis ist der Spot-Preis vom 04.12.2026 und schwankt.

## Unterlagen

- `pfade-n6-k14.jsonl`: alle 500 Pfade mit jedem Knoten (Antwort, Sekunden, Kinder, Restfrage).
- `ergebnis-n6-k14.json`: Zusammenfassung.
- `protokolle/lauf-1.log`, `protokolle/lauf-2.log`: Serverprotokolle.
