# Protokoll Experiment S1

**Festlegung:** `REGELN.md`, Abschnitt 8, Regelversion 1.8, Commit `8baaf77` vom 30.11.2026, vor der Rechnung.

**Lauf:** 30.11.2026, `python3 s1.py`, danach `python3 kleiner.py`. Zwei Prozessorkerne, Zeitgrenze 9 Minuten je Frage.

**Programme:** `s1.py` (Suche), `pruef.py` (getrenntes Prüfprogramm), `gegenprobe.py` (Probe der Reihenfolge-Regel gegen P1), `kleiner.py` (alle kleineren Gatterzahlen). Python 3.13, python-sat, Löser CaDiCaL 1.5.3 und Glucose 4.

## Ergebnis

| Bits | Literatur | Schaltkreis gefunden | mit weniger Gattern |
|---|---|---|---|
| 3 | 5 | ja, mit 5, nachgerechnet | geht nicht (1 bis 4 Gatter, beide Löser) |
| 4 | 9 | ja, mit 9, nachgerechnet | geht nicht (1 bis 8 Gatter, beide Löser; 8 Gatter: 7 und 11 Sekunden) |
| 5 | 11 | **offen** nach 9 Minuten | **offen** bei 10 Gattern nach je 9 Minuten |

**Kein Fund.** Für drei und vier Bits stimmt die Rechnung mit der Literatur überein. Für fünf Bits gibt es kein Ergebnis in keiner Richtung: weder ein Schaltkreis mit 11 Gattern noch der Nachweis, dass 10 nicht reichen. Das widerspricht der Literatur nicht.

## Was die Laufzeiten sagen

Von vier auf fünf Bits springt der Aufwand von Sekunden auf mehr als die Zeitgrenze. In dieser Form reicht das Verfahren für fünf Bits nicht, und damit erst recht nicht für sechs, wo die Literatur keinen exakten Wert nennt.

## Abweichungen vom geplanten Ablauf

1. **Zusätzliche Regeln in der Formel.** Ohne sie lief schon die Frage „vier Bits mit 8 Gattern“ über sechs Minuten ohne Antwort. Hinzugekommen sind: das erste Gatter verknüpft die Eingänge 0 und 1 (zulässig, weil die Zählfunktion sich beim Vertauschen der Eingänge nicht ändert), und eine feste Reihenfolge unabhängiger Gatter. Die Reihenfolge-Regel wurde an allen 220 Klassen aus P1 gegengeprüft, ohne Abweichung (`gegenprobe.py`). Die Frage des Experiments ändert das nicht.
2. **Zeitgrenze.** Ein erster Lauf für fünf Bits lief eine halbe Stunde ohne Ergebnis, weil die Zeitgrenze bei einem der Löser nicht griff. Seither läuft jede Frage in einem eigenen Prozess, der an der Grenze beendet wird.
3. **Kleinere Gatterzahlen.** Die Festlegung verlangte nur „mit einem Gatter weniger geht es nicht“. Das genügt streng genommen nicht: Die Formel fragt nach genau k Gattern, und aus einem noch kleineren Schaltkreis folgt nicht ohne Weiteres einer mit genau k. `kleiner.py` hat deshalb jede kleinere Gatterzahl einzeln geprüft; alle Antworten sind „geht nicht“.

## Nachrechnen

```
pip install python-sat
python3 s1.py          # bis zu einer halben Stunde, wegen der Zeitgrenzen bei fünf Bits
python3 kleiner.py
python3 gegenprobe.py  # braucht ../p1/ergebnis.json
```
