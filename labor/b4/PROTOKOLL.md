# Protokoll Experiment B4

**Festlegung:** `REGELN.md`, Abschnitt 8, Regelversion 1.6, Commit `3bdac0d` vom 29.11.2026, vor der Rechnung. Die Entwicklung des eigenen Programms an fremden Kurven ist dort offengelegt.

**Lauf:** 29.11.2026, `python3 b4.py 2`, Laufzeit 625,7 Sekunden auf zwei Prozessorkernen. Ein erster Start wurde nach knapp zehn Minuten von der Zeitgrenze der Arbeitsumgebung beendet, bevor er ein Ergebnis schrieb; der zweite lief durch.

**Programme:** `eigen.py` (Tate-Algorithmus, Periode, Torsion), `b4.py` (Auswertung, lädt PARI nicht), `../b2/b2.py` (L-Wert), `vergleichswerte.py` (holt Führer und c aus PARI). Python 3.13, mpmath, sympy, numpy.

## Ergebnis

7 759 Kurven, alle aus B1 mit Rang 0, einschließlich der Kontrollkurve.

| Prüfung | bestanden |
|---|---|
| eigener Führer gleich dem von PARI | 7 759 von 7 759 |
| eigenes c gleich `ellbsd`, relative Abweichung unter 10⁻⁹ | 7 759 von 7 759 |
| S aus eigenem L und eigenem c gleich der ganzen Zahl aus B1 | 7 759 von 7 759 |

**Kein Fund.** Größte Abweichung bei c: unter 10⁻¹⁵ (Grenze der gespeicherten Ausgabe). Größte Abweichung von S zur ganzen Zahl: 1,9 · 10⁻¹⁴. Die Werte verteilen sich wie in B1: 7 604-mal die 1, 132-mal die 4 (mit Kontrollkurve), 23-mal die 9.

## Was das für B1 bedeutet

Für Rang 0 ist B1 jetzt vollständig mit einem zweiten, eigenen Programm nachgerechnet: L-Wert, Führer, Tamagawa-Zahlen, Periode und Torsion. Beide Rechnungen kommen bei jeder Kurve auf dieselbe Quadratzahl.

## Grenzen

- Die Formel für den L-Wert setzt das Vorzeichen +1 der Funktionalgleichung voraus. Das wird nicht unabhängig bestimmt.
- Welche Kurven Rang 0 haben, stammt aus B1.
- Rang 1 (11 636 Kurven in B1) ist nicht unabhängig nachgerechnet.
- Das eigene Programm wurde gegen PARI entwickelt und dabei dreimal korrigiert. Es ist also unabhängig geschrieben, aber nicht unabhängig von PARI geprüft worden.

## Nachrechnen

```
pip install numpy mpmath sympy cypari2
python3 vergleichswerte.py   # schreibt vergleich.json
python3 b4.py 2              # etwa zehn Minuten
```
