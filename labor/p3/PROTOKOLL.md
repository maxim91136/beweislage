# Protokoll Experiment P3

**Festlegung:** `REGELN.md`, Abschnitt 8, Regelversion 1.4, Commit `62a9af7` vom 29.11.2026, vor der Rechnung.

**Lauf:** 29.11.2026 auf Steves Mac, `python3 p3.py ~/drat-trim/drat-trim 2`, Laufzeit 107,1 Sekunden auf zwei Prozessorkernen. Python 3.9, python-sat, Löser CaDiCaL 1.5.3, Prüfprogramm `drat-trim` (Stand `2e3b2dc` laut Anleitung).

## Ergebnis

| | |
|---|---|
| Fälle | 879 |
| Beweisprotokoll angenommen | 879 |
| abgelehnt | 0 |
| an der Zeitgrenze gescheitert | 0 |
| Zeilen in allen Protokollen zusammen | 10 131 825 |
| längster Fall | 18,9 Sekunden |

**Kein Fund.** Für jeden der 879 Fälle „kein Schaltkreis mit k Gattern“ hat der Löser ein Beweisprotokoll geschrieben, und das unabhängige Prüfprogramm hat es angenommen.

## Was das für P1 bedeutet

Die unteren Schranken aus P1 sind damit auf drei Wegen gestützt: zwei übereinstimmende SAT-Löser (P1), eine vollständige Suche ohne Löser (P4) und jetzt geprüfte Beweisprotokolle (P3). Die oberen Schranken waren schon in P1 durch Nachrechnen jedes Schaltkreises gesichert.

## Grenzen

- Geprüft ist, dass jede Formel unerfüllbar ist. Dass die Formel die Frage richtig wiedergibt, bleibt eine Annahme über `p1.py`. Für sie sprechen die 220 richtig gelieferten Schaltkreise und die Übereinstimmung mit P4, das eine andere Zählung auf anderem Weg macht.
- Die Zahlen in `zusammenfassung.json` sind aus einem Bildschirmfoto der Ausgabe abgeschrieben. Die vollständige Ergebnisdatei mit allen 879 Zeilen liegt auf Steves Rechner und nicht im Repo.
- Welcher Stand von `drat-trim` tatsächlich übersetzt wurde, ist nicht protokolliert; die Anleitung nennt `2e3b2dc`.

## Was vor dem gültigen Lauf schiefging

1. In der Arbeitsumgebung von DL 17 ließ sich das fremde Prüfprogramm nicht ausführen, auch nicht nach Steves Freigabe. Kein Ergebnis.
2. Erster Start auf dem Mac: Fehler in `p3.py`, die Arbeitsprozesse fanden ihre Startfunktion nicht. Behoben in `c85825e`. Kein Ergebnis.
3. Zweiter Start auf dem Mac: Abbruch nach etwa zwei Minuten, weil die Löser-Bibliothek die Protokolldateien nicht freigibt und macOS je Prozess nur wenige offene Dateien erlaubt. Behoben in `eea269d` durch regelmäßiges Erneuern der Arbeitsprozesse. Kein Ergebnis.

Löser, Formeln und Prüfprogramm blieben in allen Versuchen wie festgelegt. Keiner der abgebrochenen Läufe hat ein Teilergebnis geliefert, das in die Auswertung einging.

## Nachrechnen

```
git clone https://github.com/marijnheule/drat-trim && cd drat-trim && git checkout 2e3b2dc && gcc -O2 -o drat-trim drat-trim.c
pip install python-sat numpy
ulimit -n 4096
python3 p3.py PFAD/drat-trim 2      # etwa zwei Minuten
```
