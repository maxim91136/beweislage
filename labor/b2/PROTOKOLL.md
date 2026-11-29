# Protokoll Experiment B2

**Festlegung:** `REGELN.md`, Abschnitt 8, Regelversion 1.4, Commit `62a9af7` vom 29.11.2026, vor der Rechnung.

**Lauf:** 29.11.2026, `python3 b2.py`, Laufzeit 26,7 Sekunden auf einem Prozessorkern.

**Programme:** `b2.py` (eigene Rechnung, Python mit numpy, lädt PARI nicht), `vergleichswerte.py` (holt Führer und L-Wert aus PARI und schreibt `vergleich.json`).

## Ergebnis

7 759 Kurven: alle Kurven aus B1 mit Rang 0, einschließlich der Kontrollkurve.

**Kein Fund.** Für jede Kurve stimmt der selbst gerechnete Wert L(E, 1) mit dem von PARI überein. Die größte relative Abweichung beträgt 1,9 · 10⁻¹⁴; festgelegt war 10⁻⁹. Keine Kurve brauchte die Wiederholung mit verdoppelter Schranke.

## Was das für B1 bedeutet

Der L-Wert in B1 hängt für Rang 0 nicht mehr an PARI allein. Weiter nur aus PARI stammen der Führer und der Faktor c (Perioden, Tamagawa-Zahlen, Torsion). Rang 1 ist nicht unabhängig nachgerechnet.

## Nachrechnen

```
pip install numpy cypari2
python3 vergleichswerte.py   # schreibt vergleich.json
python3 b2.py                # etwa eine halbe Minute
```
