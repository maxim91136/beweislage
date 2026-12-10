# Protokoll S10: Geht S7 billiger?

Festlegung: `REGELN.md`, Version 2.9, Abschnitt „Experiment S10“, committet am 09.12.2026 vor der ersten Messung (9a74a9a). Gerechnet auf dem Arbeitsrechner des Labors (2 Kerne), ohne AWS. Programm: `s10.py`. Rohdaten: `messungen.jsonl` (jede Einzelmessung), Stichprobe: `stichprobe.json`, Auswertung: `ergebnis.json`.

**Stand: Teil A fertig, Teil B vorläufig (11 von 20 Teilfragen).** Teil B rechnet weiter; dieses Protokoll wird nachgetragen, sobald er fertig ist.

## Teil A: Löser (fertig, 30 von 30)

Summe der Rechenzeit über alle 30 Teilfragen, auf demselben Rechner:

| Löser | Sekunden | Anteil am Bezug | Antworten |
|---|---|---|---|
| CaDiCaL 1.5.3 (Bezug, wie S7) | 4 307,8 | 1,000 | alle „geht nicht“ |
| CaDiCaL 1.9.5 | 4 358,9 | 1,012 | alle „geht nicht“ |
| Kissat 4.0.4 | 4 429,1 | 1,028 | alle „geht nicht“ |

Nach Bändern der S7-Zeit (Sekunden):

| Band | CaDiCaL 1.5.3 | CaDiCaL 1.9.5 | Kissat 4.0.4 |
|---|---|---|---|
| 10 bis 60 s | 263,4 | 284,5 | 438,4 |
| 60 bis 200 s | 792,8 | 825,0 | 1 088,9 |
| 200 bis 600 s | 3 251,6 | 3 249,4 | 2 901,8 |

**Ergebnis nach der Festlegung: kein Fund.** Kein Löser braucht mindestens 20 % weniger Zeit als CaDiCaL 1.5.3. Alle Antworten stimmen überein.

**Beobachtung, kein Fund.** Bei den schweren Teilfragen (200 bis 600 s) war Kissat 11 % schneller, bei den leichten deutlich langsamer. Die Kosten von S7 stecken vor allem in schweren Teilfragen. Ob Kissat dort wirklich spart, sagen 10 Teilfragen nicht sicher; das wäre ein eigenes, vorher festgelegtes Experiment.

## Teil B: Zeitgrenze (vorläufig, 11 von 20)

Verhältnis r = (Summe aller Kinder und der Restfrage) / (Zeit der Teilfrage selbst), alles mit CaDiCaL 1.5.3 auf demselben Rechner. Fertig sind 10 Teilfragen aus dem Band 60 bis 200 s und 1 aus dem Band 200 bis 600 s.

- r gesamt: 3,21; kleinstes 2,07, größtes 5,26. In keinem Fall war Zerlegen billiger als Durchrechnen.
- Nachrechnung auf den fertigen Teilen des S7-Baums (85 552 Teilbäume, 7 930 Kern-Stunden bei 600 s), Kosten im Verhältnis zur Grenze 600 s:

| Grenze | mit r gesamt | mit kleinstem r | mit größtem r |
|---|---|---|---|
| 60 s | 3,23 | 2,19 | 5,12 |
| 120 s | 2,99 | 2,10 | 4,60 |
| 300 s | 2,59 | 1,95 | 3,74 |
| 600 s | 1,00 | 1,00 | 1,00 |

**Vorläufiges Ergebnis: Eine kürzere Grenze spart nicht, sie kostet etwa das Doppelte bis Fünffache.** Das ist eine Schätzung aus 11 Teilfragen, kein Zählstand; das endgültige Urteil folgt mit allen 20.

**Was daraus folgt, nicht gemessen.** Die 44,6 % der S7-Zeit in abgebrochenen Teilfragen sind zwar verloren, aber früheres Zerlegen wäre teurer. Wenn sich etwas sparen lässt, dann eher mit einer längeren Grenze. Das ist eine Vermutung und wäre ein eigenes Experiment.

## Abweichungen vom Ablauf

- Die Nachrechnung nimmt die größten fertigen Teilbäume in jeder Tiefe, weil kein ganzer Wurzel-Teilbaum von S7 fertig ist (S7 ist bei etwa 42 %).
- Nach der Hälfte wurde die Reihenfolge geändert: erst alle Aufträge von Teil A, dann Teil B. Umfang und Auswertung blieben gleich.
