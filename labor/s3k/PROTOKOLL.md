# Protokoll Experiment S3K

**Festlegung:** `REGELN.md`, Abschnitt 8, Regelversion 2.1, Commit `8f17171` vom 01.12.2026, 12:06 Uhr, vor der Rechnung. Probe und Gegenprobe davor sind dort offengelegt.

**Lauf:** auf Steves Rechner (MacBook, Apple M3), gestartet am 01.12.2026 gegen 18:55 Uhr, fertig am 02.12.2026 um 02:53 Uhr (28 665 s), ohne Unterbrechung. Löser CaDiCaL 1.5.3 über python-sat, Prüfung mit `drat-trim` (dieselbe Installation wie in P3).

**Abweichung von der Festlegung:** Auf dem Rechner lief `s3k.py` im Stand `8ca25e6`, nicht im Stand der Festlegung `8f17171`. Einziger Unterschied ist die Voreinstellung für die Zahl gleichzeitiger Teilfragen: 4 statt „alle Kerne bis auf einen“. Formel, Zerlegung, Zeitgrenzen und Prüfung sind gleich (Vergleich der Datei vom Rechner mit beiden Ständen). Das ändert nur die Dauer und, über die Last, welche Teilfragen an der Grenze von 600 s zerlegt werden; nicht, was geprüft wird.

**Unterlagen:** `zusammenfassung-n6-k12.json` und `stand-n6-k12.jsonl` vom Rechner, unverändert übernommen. Die Beweisprotokolle (zusammen 72,4 GB) wurden nach der Prüfung wie festgelegt gelöscht; jede Antwort lässt sich mit `s3k.py` neu erzeugen und prüfen.

## Ergebnis

| | |
|---|---|
| Teilfragen mit „geht nicht“ (Blätter) | 425 (Tiefe 1 / 2 / 3: 2 / 48 / 375) |
| weiter zerlegt | 21 |
| Restfragen mit „geht nicht“ | 22 |
| davon mit Beweis, von drat-trim bestätigt („s VERIFIED“) | **447 von 447** |
| abgelehnt oder Zeitgrenze bei der Prüfung | 0 |
| Schaltkreis gefunden | nein |
| Rechenzeit Lösen / Prüfen (Summe aller Teilfragen) | 60 741 s / 52 682 s |
| längste Lösung / längste Prüfung | 554 s / 666 s |
| Beweisprotokolle zusammen / größtes | 72,4 GB / 619 MB |

**Urteil: GEHT NICHT, jede Antwort mit geprüftem Beweis.**

**Unabhängige Nachprüfung:** `auswertung.py` baut den Baum der Teilfragen aus der Stand-Datei neu auf. Er ist lückenlos: Zur Wurzel und zu jeder zerlegten Teilfrage gehören alle Kinder und eine Restfrage, jedes Blatt und jede Restfrage hat „nein“ mit bestätigtem Beweis, kein Eintrag ist überzählig (`auswertung.json`).

## Folge nach den Regeln

Damit sind die Bedingungen aus S3 erfüllt. Das Ergebnis von S3 wird als Fund berichtet:

> **SUM_6, das Zählen von sechs Bits, braucht mindestens 13 Gatter** (Schaltkreise aus Gattern mit zwei Eingängen, jede der 16 Verknüpfungen erlaubt).

Stufe: **behauptet**, Autoren: wir (Beweislage-Labor). Nicht begutachtet, nicht veröffentlicht.

**Worauf es noch beruht:**

1. **Regel E** (selbst hergeleitet, Begründung in `labor/s3/formel.py`). Sie ist in S3K nicht abgeschaltet. Eine Gegenprobe an kleinen Fällen ergab keine Abweichung: drei Eingänge 22 von 22 Fällen; vier Eingänge 106 von 106 Fällen (nachgetragen am 03.12.2026, siehe unten).
2. **Die Formel aus S1**, also dass sie genau die Schaltkreise mit k Gattern beschreibt, dazu die Reihenfolge-Regel und das erste Gatter auf den Eingängen 0 und 1. Geprüft nur an bekannten Werten: P1 (222 Klassen, Knuths Tabelle), SUM_3 = 5, SUM_4 = 9, SUM_5 = 11.
3. **Nur 12 Gatter sind ausgeschlossen.** Dass es mit weniger als 12 nicht geht, folgt aus dem Argument in `labor/s2/` (SUM_6 ≥ 12), nicht aus dieser Rechnung.
4. Ein geprüfter Beweis zeigt nur, dass die Formel keine Lösung hat, nicht, dass sie die Frage richtig stellt.

**Literatur:** Neu nachgesehen am 02.12.2026. Gefunden wurde keine veröffentlichte untere Schranke für SUM_6 über das allgemeine Argument hinaus. Das Projekt `munimtechnologies/sum-circuit-search` hat einen Auftrag für SUM_6 mit 16, 15, 14 und 13 Gattern angekündigt und nennt den genauen Wert offen, die beste veröffentlichte obere Schranke ist 16; ein Ergebnis steht dort nicht. Unsere Suche kann Arbeiten übersehen haben.

**Was es heißt:** Der genaue Wert von SUM_6 liegt zwischen 13 und 16. Nach der Bedingung in jenem Projekt gibt es einen „profitablen Block“ auf sechs Leitungen genau dann, wenn SUM_6 höchstens 13 Gatter braucht; ob 13 reichen, ist damit die nächste Frage. Über P gegen NP sagt das nichts.

## Nachtrag 03.12.2026: Gegenprobe mit vier Eingängen abgeschlossen

`gegenprobe_regeln.py 4 12 3`, unverändertes Programm. Alle 106 Fälle (die Parität allein, mit einer und mit zwei weiteren symmetrischen Funktionen): **keine Abweichung.** In jedem Fall ergeben die Formel aus S1 (ohne E und X), nur E, nur X und E mit X dieselbe kleinste Gatterzahl. Verteilung: 3 Gatter 1-mal, 6 Gatter 6-mal, 7 Gatter 9-mal, 8 Gatter 35-mal, 9 Gatter 53-mal, 10 Gatter 2-mal.

Gerechnet: die ersten 41 Fälle auf Steves Rechner bis 02.12., die übrigen 65 am 03.12. auf dem Arbeitsrechner des Labors (zwei Kerne, die offenen Fälle mit einem kleinen Hilfsskript auf zwei Prozesse verteilt, das dieselbe Funktion `kleinste` aufruft). Die Rechnung benutzt keinen Zufall. `gegenprobe-n4.json` entstand am Ende durch einen Lauf, der nur die fertigen Fälle einlas; die Angabe `sekunden: 0` ist darum keine Rechenzeit.

**Was es heißt:** Die Regeln E und X schließen an keinem der 128 geprüften kleinen Fälle (22 mit drei, 106 mit vier Eingängen) eine Lösung aus, die es gibt. Das stützt sie, beweist sie aber nicht für sechs Eingänge.
