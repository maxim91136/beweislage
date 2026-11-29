# Protokoll Experiment P3

**Festlegung:** `REGELN.md`, Abschnitt 8, Regelversion 1.4, Commit `62a9af7` vom 29.11.2026.

**Stand: festgelegt, nicht gerechnet.**

Das Programm `p3.py` ist geschrieben. Der Lauf wurde am 29.11.2026 nicht gestartet: Er braucht das Prüfprogramm `drat-trim`, das aus dem Netz geholt und übersetzt werden muss. Die Arbeitsumgebung hat das Ausführen dieses fremden Programms nicht zugelassen. Es gibt deshalb kein Ergebnis, auch kein teilweises.

Offen ist damit weiter, was P1 als Schwäche nennt: Die unteren Schranken beruhen auf der Übereinstimmung zweier SAT-Löser, nicht auf geprüften Beweisprotokollen.

## Selbst rechnen

```
git clone https://github.com/marijnheule/drat-trim && cd drat-trim && git checkout 2e3b2dc && gcc -O2 -o drat-trim drat-trim.c
pip install python-sat numpy
python3 p3.py PFAD/drat-trim 2
```
