# Protokoll Experiment P4

**Festlegung:** `REGELN.md`, Abschnitt 8, Regelversion 1.5, Commit `ae2f6fe` vom 29.11.2026, vor der Rechnung.

**Lauf:** 29.11.2026, `./p4 6`, Laufzeit 81,3 Sekunden auf einem Prozessorkern. Davor zwei kurze Läufe mit höchstens 4 und 5 Gattern, um das Programm zu prüfen; sie stimmten mit P1 überein.

**Programm:** `p4.c`, übersetzt mit `gcc -O2`. Kein SAT-Löser, keine fremde Bibliothek. Durchsucht: 5 075 681 296 Ketten.

## Ergebnis

| Gatter | Funktionen P4 | Funktionen P1 |
|---|---|---|
| 0 | 10 | 10 |
| 1 | 60 | 60 |
| 2 | 456 | 456 |
| 3 | 2 474 | 2 474 |
| 4 | 10 624 | 10 624 |
| 5 | 24 184 | 24 184 |
| 6 | 25 008 | 25 008 |
| mit 6 nicht erreichbar | 2 720 | 2 720 (brauchen 7) |

**Kein Fund.** Alle acht Zahlen stimmen überein.

## Was das für P1 bedeutet

Die unteren Schranken aus P1 standen bisher nur auf zwei SAT-Lösern. Jetzt sind sie auf einem zweiten, davon unabhängigen Weg bestätigt: Eine vollständige Suche findet für genau 2 720 Funktionen keinen Schaltkreis mit höchstens 6 Gattern, und für diese hat P1 nachgerechnete Schaltkreise mit 7 Gattern.

P4 zählt Funktionen, nicht Klassen. Die Klassenzahlen aus P1 sind damit nicht gesondert bestätigt.

Es bleibt ein eigenes Programm. Ein maschinell geprüfter Beweis wäre P3, das weiter offen ist.

## Nachrechnen

```
gcc -O2 -o p4 p4.c
./p4 6        # etwa anderthalb Minuten
```
