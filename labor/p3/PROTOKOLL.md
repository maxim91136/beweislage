# Protokoll Experiment P3

**Festlegung:** `REGELN.md`, Abschnitt 8, Regelversion 1.4, Commit `62a9af7` vom 29.11.2026.

**Stand: festgelegt, nicht gerechnet.**

Das Programm `p3.py` ist geschrieben. Der Lauf wurde am 29.11.2026 nicht gestartet: Er braucht das Prüfprogramm `drat-trim`, das aus dem Netz geholt und übersetzt werden muss. Die Arbeitsumgebung hat das Ausführen dieses fremden Programms nicht zugelassen. Es gibt deshalb kein Ergebnis, auch kein teilweises.

Ein zweiter Versuch am selben Tag, nach Steves ausdrücklicher Freigabe, wurde von der Arbeitsumgebung ebenfalls abgelehnt.

Ein dritter Versuch lief am 29.11.2026 auf Steves Mac (Python 3.9). Zuerst scheiterte der Start an einem Fehler in `p3.py` (behoben in Commit `c85825e`). Danach brach der Lauf ab, bevor ein Fall entschieden war: Die Bibliothek python-sat konnte dort für CaDiCaL kein Beweisprotokoll anlegen („Cannot create proof file pointer“). Auch hier gibt es kein Ergebnis. Ursache nach einer Probe: Ein einzelnes Protokoll lässt sich dort anlegen; der Abbruch kam, weil die Bibliothek die Protokolldateien nicht wieder freigibt und macOS je Prozess nur wenige offene Dateien erlaubt. Behoben, indem die Arbeitsprozesse regelmäßig erneuert werden. Löser und Verfahren sind unverändert.

Die unteren Schranken aus P1 sind inzwischen durch P4 auf einem anderen Weg bestätigt (vollständige Suche ohne SAT-Löser). Geprüfte Beweisprotokolle gibt es weiterhin nicht.

## Selbst rechnen

```
git clone https://github.com/marijnheule/drat-trim && cd drat-trim && git checkout 2e3b2dc && gcc -O2 -o drat-trim drat-trim.c
pip install python-sat numpy
python3 p3.py PFAD/drat-trim 2
```
