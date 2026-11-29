# Laborlogbuch

Jeder Eintrag: was gefragt war, was festgelegt wurde, was herauskam, was dabei schiefging. Neueste Einträge oben. Einzelheiten stehen im Protokoll des jeweiligen Experiments.

## 29.11.2026 · B1 · Eine Quadratzahl (Birch und Swinnerton-Dyer)

- **Frage:** Ist der von der Vermutung vorhergesagte Wert S für jede Kurve einer selbst erzeugten Familie eine ganze Quadratzahl?
- **Festgelegt:** Regeln 1.3, vor der Rechnung committet. 22 902 Kurven mit kleinen Koeffizienten, Führer bis 100 000, dazu eine Kontrollkurve aus der Literatur.
- **Ergebnis:** Kein Fund. 19 394 Kurven geprüft, alle liefern Quadratzahlen: 19 238-mal die 1, 133-mal die 4, 23-mal die 9. Die Kontrollkurve liefert 4 wie in der Literatur.
- **Nicht geprüft:** 3 508 Kurven mit Rang ab 2, wie festgelegt.
- **Schwächen:** Nur ein Werkzeug (PARI). Vor der Festlegung wurden Werkzeugproben gerechnet; sie sind in den Regeln offengelegt.
- **Unterlagen:** `labor/b1/`

## 29.11.2026 · P1 · Der kleinste Schaltkreis (P gegen NP)

- **Frage:** Wie viele Gatter braucht jede der 65 536 Rechenregeln mit vier Eingängen mindestens?
- **Festgelegt:** Regeln 1.2, vor der Rechnung committet. Vergleichswert: die Tabelle von Knuth. Eine zweite veröffentlichte Tabelle weicht bei 6 und 7 Gattern ab.
- **Ergebnis:** Kein Fund. Höchstens 7 Gatter; die Verteilung stimmt in jeder Zeile mit Knuth überein und nicht mit der zweiten Tabelle.
- **Absicherung:** Jeder Schaltkreis von drei getrennten Programmen nachgerechnet. Jedes „geht nicht mit weniger“ von zwei SAT-Lösern bestätigt, aber ohne maschinell geprüften Beweis.
- **Schiefgegangen:** Der erste Start brach wegen eines Programmfehlers sofort ab, vor jedem Ergebnis. Behoben, Festlegung unverändert.
- **Unterlagen:** `labor/p1/`

## Ideen, noch nicht festgelegt

- **P2:** P1 mit dreistelligen Gattern wiederholen. Dazu gibt es eine veröffentlichte Tabelle zum Vergleich.
- **P3:** Für P1 die Antworten „geht nicht“ mit Beweisprotokollen der Löser absichern und diese unabhängig prüfen lassen.
- **B2:** B1 mit einem zweiten, unabhängigen Werkzeug nachrechnen.
- **B3:** B1 auf Kurven mit Rang 2 ausdehnen. Dort ist der Regulator schwerer zu sichern.
