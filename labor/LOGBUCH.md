# Laborlogbuch

Jeder Eintrag: was gefragt war, was festgelegt wurde, was herauskam, was dabei schiefging. Neueste Einträge oben. Einzelheiten stehen im Protokoll des jeweiligen Experiments.

## 29.11.2026 · B4 · B1 für Rang 0 ganz ohne PARI (Birch und Swinnerton-Dyer)

- **Frage:** Kommt ein eigenes Programm ohne PARI bei jeder Kurve mit Rang 0 auf denselben Führer, denselben Faktor c und dieselbe Quadratzahl?
- **Festgelegt:** Regeln 1.6, vor der Rechnung committet.
- **Ergebnis:** Kein Fund. Alle 7 759 Kurven bestehen alle drei Prüfungen.
- **Absicherung:** Eigener Tate-Algorithmus, eigene Periode, eigene Torsion, eigener L-Wert.
- **Schiefgegangen:** Bei der Entwicklung an fremden Kurven fielen drei eigene Fehler auf und wurden behoben, bevor das Experiment festgelegt wurde. Ein erster Lauf lief in die Zeitgrenze, ohne Ergebnis.
- **Schwächen:** Vorzeichen der Funktionalgleichung vorausgesetzt. Rang 1 weiter nur mit PARI.
- **Unterlagen:** `labor/b4/`

## 29.11.2026 · P3 · Beweise für „geht nicht“ (P gegen NP)

- **Frage:** Lassen sich die 879 Antworten „kein Schaltkreis mit k Gattern“ aus P1 durch Beweisprotokolle belegen, die ein unabhängiges Prüfprogramm annimmt?
- **Festgelegt:** Regeln 1.4, vor der Rechnung committet.
- **Ergebnis:** Kein Fund. Alle 879 Beweisprotokolle angenommen, zusammen rund 10 Millionen Zeilen, Laufzeit 107 Sekunden.
- **Wo gerechnet:** Auf Steves Mac. In der Arbeitsumgebung von DL 17 ließ sich das Prüfprogramm nicht ausführen.
- **Schiefgegangen:** Drei Fehlstarts ohne Ergebnis, zwei davon wegen Fehlern im eigenen Programm. Einzelheiten im Protokoll.
- **Schwächen:** Die Zahlen sind aus einem Bildschirmfoto abgeschrieben; die vollständige Ergebnisdatei liegt nicht im Repo.
- **Unterlagen:** `labor/p3/`

## 29.11.2026 · P4 · Dieselbe Tabelle ohne SAT-Löser (P gegen NP)

- **Frage:** Bestätigt eine vollständige Suche mit einem eigenen Programm die Tabelle aus P1, vor allem die unteren Schranken?
- **Festgelegt:** Regeln 1.5, vor der Rechnung committet. Anlass: P3 lief nicht.
- **Ergebnis:** Kein Fund. Rund 5 Milliarden Ketten durchsucht; alle acht Zahlen stimmen mit P1 überein, genau 2 720 Funktionen sind mit 6 Gattern nicht erreichbar.
- **Absicherung:** Kein SAT-Löser, keine Zeile Code mit P1 gemeinsam.
- **Schwächen:** Eigenes Programm, kein maschinell geprüfter Beweis. Zählt Funktionen, nicht Klassen.
- **Unterlagen:** `labor/p4/`

## 29.11.2026 · B2 · Der L-Wert, selbst gerechnet (Birch und Swinnerton-Dyer)

- **Frage:** B1 hat sich ganz auf ein Werkzeug verlassen. Liefert ein eigenes Programm denselben L-Wert?
- **Festgelegt:** Regeln 1.4, vor der Rechnung committet. Alle 7 759 Kurven aus B1 mit Rang 0.
- **Ergebnis:** Kein Fund. Eigener Wert und PARI-Wert stimmen bei jeder Kurve überein, größte relative Abweichung 1,9 · 10⁻¹⁴.
- **Schwächen:** Nur der L-Wert ist unabhängig. Führer und der übrige Faktor kommen weiter aus PARI. Rang 1 bleibt ungeprüft.
- **Unterlagen:** `labor/b2/`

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
- **B5:** Rang 1 aus B1 unabhängig nachrechnen (Ableitung des L-Werts und Regulator ohne PARI).
- **B3:** B1 auf Kurven mit Rang 2 ausdehnen. Dort ist der Regulator schwerer zu sichern.
