# Protokoll Experiment P1

**Festlegung:** `REGELN.md`, Abschnitt 8, Regelversion 1.2, Commit `4b8f51c` vom 29.11.2026. Die Festlegung lag im Repo, bevor gerechnet wurde.

**Lauf:** 29.11.2026, `python3 p1.py 2`, Laufzeit 130,5 Sekunden auf zwei Prozessorkernen.

**Programme:** `p1.py` (Suche), `pruef.py` (getrenntes Prüfprogramm), `nachpruefen.py` (liest das Ergebnis und prüft erneut). Python 3.13, python-sat 1.9.dev25, numpy. Löser: CaDiCaL 1.5.3 (`cadical153`) sucht, Glucose 4 (`glucose4`) bestätigt jedes „nein“. Beide Löser arbeiten ohne Zufall; ein Zufallswert wird nicht gebraucht.

## Ergebnis

| Gatter | Klassen | Funktionen | Knuth | Seidler |
|---|---|---|---|---|
| 0 | 2 | 10 | 10 | 10 |
| 1 | 2 | 60 | 60 | 60 |
| 2 | 5 | 456 | 456 | 456 |
| 3 | 20 | 2 474 | 2 474 | 2 474 |
| 4 | 34 | 10 624 | 10 624 | 10 624 |
| 5 | 75 | 24 184 | 24 184 | 24 184 |
| 6 | 72 | 25 008 | 25 008 | 24 784 |
| 7 | 12 | 2 720 | 2 720 | 2 944 |
| Summe | 222 | 65 536 | 65 536 | 65 536 |

**Kein Fund.** Die Rechnung stimmt in jeder Zeile mit der Knuth-Tabelle überein, in Klassen und in Funktionen. Sie stützt die Knuth-Tabelle und nicht die von Seidler: 224 Funktionen, die dort 7 Gatter brauchen, kommen mit 6 aus. Das passt zu Seidlers eigenem Hinweis, dass seine Suche Schaltkreise mit mehrfach verwendeten Gattern übersehen kann.

## Was wie abgesichert ist

- **Obere Schranken:** Alle 220 gefundenen Schaltkreise (die zwei Klassen mit Kosten 0 brauchen keinen) hat `pruef.py` auf allen 16 Eingaben nachgerechnet. `tests/` rechnet sie zusätzlich mit einem dritten, in JavaScript geschriebenen Programm nach. Diese Schranken hängen nicht am SAT-Löser.
- **Untere Schranken:** 879 Antworten „nein“, jede von beiden Lösern übereinstimmend. Das ist Übereinstimmung zweier Programme, kein maschinell geprüfter Beweis; Beweisprotokolle der Löser wurden nicht erzeugt.
- **Klassen:** Die Einteilung in 222 Klassen stammt aus eigenem Code und trifft die Zahl der Literatur.

## Was beim Lauf passiert ist

Der erste Start brach sofort ab: Der kleinste Vertreter mancher Klassen hat bei lauter Nullen den Wert 1, die Kodierung verlangt aber den Wert 0. Behoben, indem solche Vertreter vor der Suche verneint werden (gleiche Klasse, gleiche Kosten nach der Zählweise der Festlegung). Die Festlegung wurde nicht geändert. Ein Ergebnis gab es vor der Korrektur nicht.

## Grenze der Aussage

Das Ergebnis gilt für vier Eingänge und ist ein Rechenergebnis, kein Beweis im Sinn der vier Stufen. Es sagt nichts über P gegen NP.

## Nachrechnen

```
pip install python-sat numpy
python3 p1.py 2          # erzeugt ergebnis.json, etwa zwei Minuten
python3 nachpruefen.py   # prüft alle Schaltkreise erneut
```
