# S6: Von oben – geht es mit weniger als 16 Gattern? – Protokoll

**Festlegung:** `REGELN.md`, Experiment S6 (Regeln 2.4, vor dem Start geändert in 2.5), vor der Rechnung committet.

## Ergebnis

**Keine Verbesserung. Kein Fund.** Von den 128 Suchen wurden 95 fertig, und alle endeten bei 16 Gattern. Die übrigen 33 liefen länger als ihre Zeitgrenze von 3 Stunden und wurden an der Obergrenze des Servers (4 Stunden) abgebrochen, ohne vorher einen kleineren Schaltkreis zu melden.

| | |
|---|---|
| Ausgangsschaltkreis (Kulikov und andere, Stand `451e420`) | 16 Gatter, Prüfung an 64 Eingaben bestanden |
| Varianten, vor dem Start geprüft | 128 von 128 gleichwertig |
| Suchen fertig | 95, alle nach etwa 35 bis 36 Minuten |
| Bestes Ergebnis | 16 Gatter |
| Suchen abgebrochen | 33 (Server-Obergrenze nach 3 h 48 min Rechnung) |
| Kosten | etwa 5,70 $ (c7a.32xlarge, Spot) |

**Was das heißt:** Die lokale Verbesserung findet aus 95 verschiedenen Schreibweisen keinen kleineren Schaltkreis. Das sagt nichts darüber, ob es einen mit 14 oder 15 Gattern gibt (siehe Festlegung): Ein solcher Schaltkreis müsste dann im Ganzen anders gebaut sein. Die Frage geht von unten weiter (S7).

## Was nicht wie geplant lief

- **Zeitgrenze des Werkzeugs:** 33 Suchen hielten ihre Grenze von 3 Stunden nicht ein. Das Werkzeug prüft seine Gesamtzeit offenbar nur zwischen zwei Ausschnitten; ein einzelner großer Ausschnitt kann länger dauern. Die harte Obergrenze des Servers hat gegriffen.
- **Einzelergebnisse nur im Protokoll:** Weil der Lauf an der Obergrenze endete, schrieb `s6.py` keine `ergebnis.json`, und die Dateien je Variante blieben auf dem Server. Die Zahlen oben stammen aus dem Serverprotokoll (`protokolle/`). Für einen nächsten Lauf sollte das Programm jedes Zwischenergebnis sofort sichern.
