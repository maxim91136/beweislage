# Vorschläge für die ersten Experimente

**Stand 29.11.2026. Nur Vorschlag. Nichts davon ist festgelegt oder gerechnet.** Beide sind bewusst klein und so gebaut, dass das erwartete Ergebnis „kein Fund“ ist. Sie beweisen nichts; sie üben das Verfahren und prüfen bekannte Zahlen nach.

## Spur 2 – P gegen NP: „Der kleinste Schaltkreis“

- **Frage:** Wie viele Gatter braucht man mindestens, um jede Boolesche Funktion mit 4 Eingängen zu berechnen, und wie verteilen sich die Funktionen auf die Gatterzahlen?
- **Warum das zu P gegen NP gehört:** Untere Schranken für Schaltkreise sind ein bekannter Weg zu P ≠ NP. Für winzige Fälle kann man sie vollständig ausrechnen. Das zeigt anschaulich, warum es für große Fälle so schwer ist.
- **Daten:** keine fremden. Alle 65 536 Funktionen werden vollständig durchsucht, kein Zufall nötig.
- **Messung:** für jede Funktion die kleinste Gatterzahl über einer vorher festgelegten Basis (Vorschlag: alle zweistelligen Gatter). Ausgabe: Tabelle „Gatterzahl → Anzahl Funktionen“, dazu Prüfsumme und Laufzeit.
- **Vergleichswert:** die veröffentlichte Tabelle aus der Fachliteratur (Knuth, The Art of Computer Programming, Band 4A). Die Zahlen werden **vor** dem Rechnen aus der Quelle belegt und in REGELN eingetragen, nicht aus dem Gedächtnis.
- **Fund:** jede Abweichung von der Literaturtabelle, die ein zweites, unabhängig geschriebenes Programm bestätigt. Erwartung: kein Fund.
- **Kein Fund:** Übereinstimmung. Wird trotzdem veröffentlicht.
- **Aufwand:** klein, läuft auf einem Laptop.

## Spur 3 – Birch und Swinnerton-Dyer: „Ist Sha ein Quadrat?“

- **Frage:** Die Vermutung sagt für jede elliptische Kurve eine Zahl voraus (die Ordnung der Tate-Shafarevich-Gruppe), die eine ganze Quadratzahl sein muss. Stimmt das für alle Kurven kleinen Führers in den offenen Daten, wenn man unabhängig nachrechnet?
- **Daten:** keine fremden Daten übernehmen. Das Labor erzeugt die Kurven selbst (alle Kurven mit kleinen ganzzahligen Koeffizienten bis zu einer vorher festgelegten Schranke, Rang 0 und 1) und rechnet mit PARI/GP. Die LMFDB dient nur als Gegenprobe per Link, bis ihre Nutzungsbedingungen belegt sind; die Lizenzseite ließ sich am 29.11.2026 nicht abrufen.
- **Messung:** je Kurve den von der Vermutung vorhergesagten Wert mit einem zweiten Programm (PARI/GP) neu berechnen, mit festgelegter Rechengenauigkeit. Gemessen wird der Abstand zur nächsten ganzen Zahl und ob diese ein Quadrat ist; dazu, wo möglich, der Abgleich mit dem LMFDB-Eintrag.
- **Fund:** (a) ein Wert, der mit der festgelegten Genauigkeit nicht ganzzahlig ist, (b) eine ganze Zahl, die kein Quadrat ist, oder (c) ein Widerspruch zum LMFDB-Eintrag. Jeder Fund wird zuerst als möglicher eigener Fehler behandelt und mit höherer Genauigkeit wiederholt.
- **Kein Fund:** alles passt. Erwartung: kein Fund, denn diese Werte sind vielfach gerechnet.
- **Grenze der Aussage:** Auch tausende passende Kurven sind ein Indiz, kein Beweis.
- **Aufwand:** klein bis mittel, Stunden auf einem Laptop.
