# Protokoll Experiment B1

**Festlegung:** `REGELN.md`, Abschnitt 8, Regelversion 1.3, Commit `6299afc` vom 29.11.2026. Die Festlegung lag im Repo, bevor gerechnet wurde. Die Werkzeugproben davor sind dort offengelegt.

**Lauf:** 29.11.2026, `python3 b1.py 2`, Laufzeit 268,8 Sekunden auf zwei Prozessorkernen, beide Durchgänge (38 und 77 Dezimalstellen) zusammen.

**Programm:** `b1.py`. PARI/GP 2.19.1 über cypari2, Python 3.13.

## Ergebnis

Die Familie hat 22 902 Kurven. Davon geprüft: 19 394, dazu die Kontrollkurve. Nicht geprüft: 3 508 Kurven mit analytischem Rang ab 2, wie festgelegt.

| Rang | S = 1 | S = 4 | S = 9 |
|---|---|---|---|
| 0 | 7 604 | 131 | 23 |
| 1 | 11 634 | 2 | 0 |

**Kein Fund.** Jede geprüfte Kurve liefert eine ganze Quadratzahl. Beide Durchgänge liefern dieselben ganzen Zahlen. Die Abweichung von der ganzen Zahl liegt bei jeder Kurve unter 10⁻¹⁵, der Grenze der gespeicherten Ausgabe; festgelegt war 10⁻⁸. Die Kontrollkurve liefert 4, wie in der Literatur.

## Beobachtungen, nicht festgelegt

Diese Punkte waren nicht Teil der Festlegung und zählen deshalb nur als Beobachtung.

- Der kleinste Führer in der Familie mit S größer als 1 ist 960 (Kurve [0, 1, 0, −20, −42], S = 4). Das passt zur Literaturtabelle, die bis Führer 1000 nur bei 571, 681 und 960 Werte größer als 1 nennt; Kurven mit Führer 571 oder 681 und S > 1 liegen nicht in unserer Familie.
- Bei Rang 1 kommt S = 4 zweimal vor: [0, −1, 1, 11, 2] (Führer 92 419) und [1, 1, 0, 8, 9] (Führer 41 365).
- Kein Fall, in dem `ellrank` bei analytischem Rang 1 keinen Punkt fand.

## Was wie abgesichert ist

- Ein Werkzeug. Der zweite Durchgang nutzt dasselbe Programm mit höherer Genauigkeit; er fängt Rundungsfehler, keine Fehler in PARI oder in unserer Auswertung.
- Bei Rang 1 hängt S am Regulator. Die Punkte sind nur für Primzahlen bis 100 gesättigt. Ein übersehener Faktor hätte S um ein Quadrat verkleinert und wäre als nicht ganzzahlig oder als zu klein aufgefallen; ausgeschlossen ist er damit nicht in jedem Fall (aus S = 4 würde 1).
- Die Kurven stammen aus eigenem Code. Dass jede Kurve nur einmal zählt, beruht auf dem Vergleich mit dem reduzierten Minimalmodell von PARI.

## Grenze der Aussage

19 394 passende Kurven sind ein Indiz, kein Beweis. Das Ergebnis betrifft nur Kurven mit Rang 0 und 1 und kleinen Koeffizienten.

## Nachrechnen

```
pip install cypari2
python3 b1.py 2      # erzeugt ergebnis.json, etwa fünf Minuten
```
