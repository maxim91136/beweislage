# Protokoll Experiment S2

**Festlegung:** `REGELN.md`, Abschnitt 8, Regelversion 1.9, Commit `9c76a49` vom 30.11.2026, 11:34 Uhr, vor der Rechnung. Die Machbarkeitsprobe davor ist dort offengelegt.

**Lauf:** 30.11.2026, `python3 s2.py 2`, Laufzeit 3 036 Sekunden (rund 51 Minuten) auf zwei Prozessorkernen.

**Programme:** `s2.py` (Zerlegung und Suche), `pruef.py` (getrenntes Prüfprogramm), Formel aus `../s1/s1.py`. Python 3.13, python-sat, Löser CaDiCaL 1.5.3 und Glucose 4.

## Ergebnis

| Schritt | Ergebnis |
|---|---|
| 11 Gatter reichen | Schaltkreis gefunden (32. Teilfrage, 3 Sekunden), auf allen 32 Eingaben nachgerechnet |
| 10 Gatter reichen nicht, CaDiCaL | 210 von 210 Teilfragen „geht nicht“, längste 32 Sekunden, zusammen 1 681 Sekunden |
| 10 Gatter reichen nicht, Glucose | 210 von 210 Teilfragen „geht nicht“, längste 41 Sekunden, zusammen 2 303 Sekunden |
| Restfrage (nichts übersehen) | „geht nicht“ bei beiden Lösern |
| 9 oder weniger Gatter | ausgeschlossen durch den Schluss aus der Festlegung, gestützt auf S1 (vier Bits brauchen 9) |

**Kein Fund.** Die Zählfunktion für fünf Bits braucht genau 11 Gatter, wie die Literatur sagt.

## Der gefundene Schaltkreis

Knoten 0 bis 4 sind die Eingänge. Jede Zeile: Knoten, die beiden verknüpften Knoten, Verknüpfung.

| Knoten | Eingänge | Verknüpfung |
|---|---|---|
| 5 | 0, 1 | entweder-oder |
| 6 | 0, 2 | entweder-oder |
| 7 | 1, 6 | entweder-oder |
| 8 | 5, 6 | oder |
| 9 | 3, 7 | entweder-oder |
| 10 | 4, 7 | entweder-oder |
| 11 | 3, 10 | entweder-oder |
| 12 | 9, 10 | und |
| 13 | 7, 12 | entweder-oder |
| 14 | 8, 12 | entweder-oder |
| 15 | 13, 14 | 13 und nicht 14 |

Ausgänge: Knoten 11 (Einer), 14 (Zweier), 15 (Vierer).

## Was die Zerlegung gebracht hat

In S1 blieb dieselbe Frage als ein Block nach 9 Minuten je Löser ohne Antwort. Zerlegt in 210 Teilfragen war keine länger als 41 Sekunden. Die Teilfragen sind voneinander unabhängig und lassen sich auf beliebig viele Rechner verteilen.

## Grenzen

- Die unteren Schranken stützen sich auf zwei übereinstimmende Löser, nicht auf geprüfte Beweisprotokolle.
- Der Schluss für 9 oder weniger Gatter ist ein Argument auf Papier und nicht maschinell geprüft.
- S2 bestätigt einen bekannten Wert. Neu ist daran nichts außer dem Nachweis, dass unser Verfahren ihn erreicht.

## Nachrechnen

```
pip install python-sat
python3 s2.py 2      # rund 50 Minuten auf zwei Kernen
```
