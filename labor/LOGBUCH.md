# Laborlogbuch

Jeder Eintrag: was gefragt war, was festgelegt wurde, was herauskam, was dabei schiefging. Neueste Einträge oben. Einzelheiten stehen im Protokoll des jeweiligen Experiments.

Die Uhrzeiten sind mitteleuropäische Zeit und stammen aus dem Verlauf des Repos: Sie zeigen, wann die Festlegung und wann das Ergebnis eingetragen wurden, nicht wann die Rechnung begann.

## 09.12.2026, 18:39 Uhr · S10 · Geht S7 billiger? Teil A: kein Löser lohnt sich, Teil B vorläufig (P gegen NP)

- **Festgelegt:** Regeln 2.9, Commit `9a74a9a`, vor der ersten Messung. Gerechnet nur auf dem Arbeitsrechner (2 Kerne), ohne AWS, kostenlos.
- **Gerechnet:** Teil A (Löser) fertig, 30 von 30 Teilfragen mit drei Lösern. Teil B (Zeitgrenze) vorläufig, 11 von 20 Teilfragen.
- **Ergebnis Teil A:** Kein Fund. Kein Löser braucht mindestens 20 % weniger Zeit als CaDiCaL 1.5.3 (CaDiCaL 1.9.5: 1,012-fache Zeit, Kissat 4.0.4: 1,028-fache). Alle Antworten „geht nicht“.
- **Vorläufig Teil B:** Eine kürzere Zeitgrenze spart nicht, sie kostet etwa das Doppelte bis Fünffache (r gesamt 3,21). Das ist eine Schätzung aus 11 Teilfragen, kein Zählstand; das endgültige Urteil folgt mit allen 20.
- **Grenze der Aussage:** Kleine Stichprobe, zwei Kerne statt 192, und es ist keine Messung von S7 selbst.
- **Unterlagen:** `labor/s10/PROTOKOLL.md`

## 08.12.2026, 12:45 Uhr · S9 · Wie groß wäre die Frage für 15 Gatter? Etwa sechsmal so groß wie S7 (P gegen NP)

- **Festgelegt:** Regeln 2.8, Commit `8b894f2`, vor der Rechnung. Zufallspfade wie bei S8, aber für 15 Gatter, mit harter Obergrenze von 1 Stunde (etwa 2 $).
- **Gerechnet:** 192 Kerne (c7a.metal-48xl, Spot) von 10:28 bis 11:23 UTC, Kosten etwa 1,57 $. Kein Fehler, kein Spot-Abbruch.
- **Ergebnis:** 159 von 500 Pfaden wurden fertig. Danach braucht „Reichen 15 Gatter?“ etwa 209 000 Kern-Stunden (Spanne 120 000 bis 315 000), das sind etwa 1 900 $ (1 100 bis 2 900 $).

  Das ist rund das Sechsfache von S7. Kein einzelner Pfad dominiert (größter Anteil 15 %).
- **Grenze der Aussage:** Die 341 unfertigen Pfade sind die längeren; die Schätzung liegt deshalb eher unter dem wahren Wert (Untergrenze-Tendenz). Es steht damit nichts darüber fest, ob 15 Gatter reichen.
- **Kosten bis hierher:** Labor insgesamt etwa 166 $ (Kassenbuch). Vom Guthaben bleiben nach eigener Schätzung etwa 14 $.
- **Unterlagen:** `labor/s8/PROTOKOLL-S9.md`, `labor/s8/protokolle/`

## 08.12.2026, 10:30 Uhr · S7 · Sechster Lauf bis zur 24-Stunden-Grenze durchgelaufen (P gegen NP)

- **Gerechnet:** sechster Lauf auf 192 Kernen (c7a.metal-48xl, Spot, etwa 1,76 $/h), gestartet 07.12. 08:52 UTC, nach 24 Stunden an der festgelegten Obergrenze beendet (Abschaltung ab 08.12. 08:48 UTC). Kosten etwa 42,24 $. Es gab keinen Spot-Abbruch und keinen Fehler.

  Es war der erste Lauf mit dem berichtigten Aufräumen in `labor/s3/s3.py`.
- **Gesichert:** Die Fortsetzungsdatei wuchs von 125 689 auf 183 775 Zeilen (+58 086). Das sind etwa 2 400 neue Zeilen je Stunde, in den früheren Läufen waren es etwa 3 200 (Lauf 2). Die Zeilenzahl ist nur ein grobes Maß, weil tiefere Teilfragen länger dauern.
- **Fortschritt:** etwa 13 650 von etwa 32 900 Kern-Stunden, also etwa 42 % (Spanne 27 bis 66 %). Das ist eine Schätzung aus der S8-Hochrechnung, kein Zählstand. Die Warteschlange (zuletzt 765 486) taugt nicht als Maß, weil der Baum noch breiter wird.
- **Ergebnis:** Keins. Die Frage „Reichen 14 Gatter?“ ist offen.
- **Kosten bis hierher:** S7 etwa 137 $, Labor insgesamt etwa 164 $ (Kassenbuch). Vom Guthaben bleiben nach eigener Schätzung etwa 16 $; laut AWS-Anzeige (bis 24 Stunden verzögert) 43,12 $.
- **Entscheidung (08.12.2026):** S7 pausiert mit gesichertem Stand. Es startet kein weiterer Lauf, bis Guthaben da ist; ein Antrag auf Open-Source-Guthaben bei AWS wird vorbereitet, noch nichts eingereicht. Eigenes Geld fließt für diese Rechnung vorerst nicht.
- **Unterlagen:** `labor/s7/PROTOKOLL.md`, `labor/s7/protokolle/`

## 07.12.2026, 01:00 Uhr · S7 · Fünfter Lauf nach 1,6 Stunden durch einen Programmfehler beendet (P gegen NP)

- **Gerechnet:** fünfter Lauf auf 192 Kernen (diesmal c7a.48xlarge statt der metal-Variante, Spot 2,73 $/h), gestartet 06.12. 21:33 UTC, Ende 23:18 UTC. Kosten etwa 4,41 $.
- **Was schiefging:** Beim Aufräumen nach einer Teilfrage meldete Python einmal „Cannot close a process while it is still running“. Das Programm wertet jeden unerwarteten Fehler als Grund, sofort anzuhalten, und beendete den Lauf mit dem Urteil FEHLER. Das ist kein Ergebnis zur Frage. Der Fehler trat in fünf Läufen und über 90 000 neuen Teilfragen einmal auf.
- **Gesichert:** Die Fortsetzungsdatei wuchs von 122 162 auf 125 689 Zeilen (+3 527). Die Teilfrage, bei der der Fehler auftrat, wurde nicht gespeichert und wird neu gerechnet.
- **Behoben:** `labor/s3/s3.py` räumt jetzt so auf, dass ein Fehler beim Schließen eines Prozesses die Antwort nicht mehr verdirbt (Prozess wird dann hart beendet). An den Fragen, der Zerlegung und der Zeitgrenze ändert das nichts.
- **Fortschritt:** etwa 9 050 von etwa 32 900 Kern-Stunden, also etwa 28 % (Spanne 18 bis 44 %).
- **Ergebnis:** Keins. Die Frage „Reichen 14 Gatter?“ ist offen.
- **Kosten bis hierher:** S7 etwa 94 $, Labor insgesamt etwa 122 $ (Kassenbuch).
- **Unterlagen:** `labor/s7/PROTOKOLL.md`, `labor/s7/protokolle/`

## 06.12.2026, 21:05 Uhr · S7 · Vierter Lauf nach 26 Minuten vom Spot-Markt beendet (P gegen NP)

- **Gerechnet:** vierter Lauf auf 192 Kernen, gestartet 06.12. 19:14 UTC, nach 26 Minuten durch einen Spot-Abbruch beendet. Kosten etwa 0,83 $.
- **Gesichert:** Die Fortsetzungsdatei wuchs von 121 071 auf 122 162 Zeilen (+1 091).
- **Fortschritt:** etwa 8 750 von etwa 32 900 Kern-Stunden, also etwa 27 % (Spanne 17 bis 42 %).
- **Ergebnis:** Keins. Die Frage „Reichen 14 Gatter?“ ist offen.
- **Kosten bis hierher:** S7 etwa 90 $, Labor insgesamt etwa 117 $ (Kassenbuch).
- **Unterlagen:** `labor/s7/PROTOKOLL.md`, `labor/s7/protokolle/`

## 06.12.2026, 19:00 Uhr · S7 · Dritter Lauf nach 5 Stunden vom Spot-Markt beendet, Stand gesichert (P gegen NP)

- **Gerechnet:** dritter Lauf auf 192 Kernen, gestartet 06.12. 11:22 UTC, nach 298 Minuten durch einen Spot-Abbruch beendet (angekündigt 16:21 UTC). Kosten etwa 9,57 $.
- **Gesichert:** Der Stand wurde bei der Ankündigung des Abbruchs gesichert. Die Fortsetzungsdatei wuchs von 107 404 auf 121 071 Zeilen (+13 667).
- **Berichtigung:** Ein erster Eintrag von 17:40 Uhr nannte hier 112 835 Zeilen und einen Verlust von etwa 3,2 Stunden Rechenarbeit. Das war falsch: Beim Nachsehen wurde eine veraltete Kopie der Ergebnisse gelesen (Stand 13:10 UTC). Es ist nichts verloren gegangen.
- **Fortschritt:** etwa 8 700 von etwa 32 900 Kern-Stunden, also etwa 26 % (Spanne 17 bis 42 %).
- **Ergebnis:** Keins. Die Frage „Reichen 14 Gatter?“ ist offen.
- **Kosten bis hierher:** S7 etwa 89 $, Labor insgesamt etwa 117 $ (Kassenbuch).
- **Unterlagen:** `labor/s7/PROTOKOLL.md`, `labor/s7/protokolle/`

## 06.12.2026, 11:50 Uhr · S7 · Zwischenstand: zweiter Lauf zu Ende, etwa ein Viertel geschafft (P gegen NP)

- **Gerechnet:** zweiter langer Lauf auf 192 Kernen, 23,9 Stunden bis zur festgelegten Obergrenze, Kosten etwa 47 $. Der erste Lauf (16 Stunden) lief davor. Zusammen etwa 7 600 von etwa 32 900 Kern-Stunden (S8-Schätzung), also etwa 23 % (Spanne 15 bis 37 %). Stand gesichert, eine Fortsetzung macht dort weiter.
- **Stand der Teilfragen (nur dieser Lauf):** 81 014 mal „geht nicht“, 21 841 weiter zerlegt, 470 092 offen. Die offene Zahl wächst, solange der Baum noch breiter wird; sie taugt nicht als Fortschrittsanzeige.
- **Ergebnis:** Keins. Die Frage „Reichen 14 Gatter?“ ist offen. Kein Schaltkreis gefunden, aber auch nichts bewiesen.
- **Kosten bis hierher:** S7 etwa 79 $, Labor insgesamt etwa 107 $ (Kassenbuch). Geschätzt bis zum Ende von S7: noch etwa 130 bis 435 $.
- **Unterlagen:** `labor/s7/PROTOKOLL.md`, `labor/s7/protokolle/`

## 04.12.2026, 18:00 Uhr · S8 · Ergebnis: S7 kostet etwa 210 bis 510 $ (P gegen NP)

- **Gerechnet:** die zehn fehlenden Pfade auf 16 Kernen (26 Minuten, unter 1 $), mit der Korrektur gegen den Abbruch. Alle 500 Pfade fertig.
- **Ergebnis:** S7 braucht im Mittel etwa 33 000 Kern-Stunden, Bootstrap-Spanne 21 000 bis 50 000, also etwa 210 bis 510 $ zum Spot-Preis vom 04.12.2026, rund eine Woche auf einem Server mit 192 Kernen. Größter Pfad 20 % (Grenze 50 %): nach der Regel belastbar. Kein Schaltkreis unterwegs.
- **Vorbehalt:** Sehr schiefe Verteilung; seltene, sehr teure Zweige kann die Stichprobe übersehen, die wahre Größe kann also darüber liegen. Eine Planungszahl, kein mathematisches Ergebnis.
- **Unterlagen:** `labor/s8/PROTOKOLL.md`

## 04.12.2026, 17:15 Uhr · S8 · Zwischenstand: 490 von 500 Pfaden (P gegen NP)

- **Gerechnet:** etwa 50 Minuten auf 192 Kernen (Spot, rund 1,70 $). Dann brach das Programm ab: Es gingen die Dateigriffe aus (`OSError 24`), weil `labor/s3/s3.py` je Teilfrage ein Rohr offen ließ. Behoben (Rohre ausdrücklich schließen, mehr Dateigriffe auf dem Server); am Ergebnis der früheren Läufe ändert das nichts.
- **Vorläufig (490 Pfade):** S7 braucht im Mittel etwa 33 000 Kern-Stunden, Bootstrap-Spanne 21 000 bis 50 000, also etwa 215 bis 510 $ zum Spot-Preis vom 04.12.2026. Der größte Pfad trägt 20 % zum Mittel bei (Grenze laut Regel: 50 %). Kein Schaltkreis unterwegs.
- **Vorbehalt:** Es fehlen genau die Pfade 215 bis 227 (zehn Stück), die beim Abbruch noch liefen. Das sind eher lange Pfade; ohne sie ist die Schätzung eher zu niedrig. Die Verteilung ist sehr schief (Median 718 Kern-Stunden, größter Pfad 3,2 Millionen). Laut Regel werden die 500 Pfade fertig gerechnet; der Lauf setzt beim gespeicherten Stand fort.
- **Unterlagen:** `labor/s8/pfade-n6-k14.jsonl`, `labor/s8/protokolle/lauf-1.log`

## 04.12.2026, 16:00 Uhr · S8 · festgelegt: Wie groß ist S7? (P gegen NP)

- **Frage:** Wie viel Rechenzeit braucht S7, mit welcher Unsicherheit?
- **Verfahren:** 500 Zufallspfade durch den Baum der Teilfragen, Schätzer nach Knuth; Antworten aus dem Messlauf von S7 werden übernommen. Festlegung in `REGELN.md` (Regeln 2.7).
- **Ergebnis:** siehe Eintrag von 18:00 Uhr.

## 04.12.2026, 15:15 Uhr · S7 · Messlauf: deutlich größer als S4 (P gegen NP)

- **Gemessen:** 1 Stunde auf 128 Kernen (etwa 1,30 $). 100 Teilfragen „geht nicht“, 442 weiter zerlegt, über 8 000 warten, die Warteschlange wächst.
- **Schätzung:** S7 braucht grob 500 bis 10 000 $ Rechenzeit. Pausiert mit gesichertem Stand, bis Credits da sind oder eine bessere Zerlegung festgelegt ist.
- **Unterlagen:** `labor/s7/PROTOKOLL.md`

## 04.12.2026, 13:38 Uhr · S6 · Ergebnis: von oben keine Verbesserung (P gegen NP)

- **Ergebnis:** Kein kleinerer Schaltkreis. 95 von 128 Suchen wurden fertig, alle bei 16 Gattern; 33 liefen über ihre Zeitgrenze und wurden an der Obergrenze des Servers abgebrochen. Kein Fund.
- **Kosten:** etwa 5,70 $ (128 Kerne, Spot, 3 h 48 min).
- **Unterlagen:** `labor/s6/PROTOKOLL.md`

## 04.12.2026, 13:15 Uhr · S7 · festgelegt: Reichen 14 Gatter? (P gegen NP)

- **Frage:** Gibt es einen Schaltkreis mit 14 Gattern, der sechs Bits zählt?
- **Verfahren:** wie S4, eine Stufe höher. Zuerst ein Messlauf von höchstens 1 Stunde, danach Kostenschätzung und Entscheidung. Festlegung in `REGELN.md` (Regeln 2.6).
- **Ergebnis:** steht noch aus.

## 04.12.2026, 9:30 Uhr · S6 · festgelegt: Von oben (P gegen NP)

- **Frage:** Lässt sich der veröffentlichte Schaltkreis für SUM_6 mit 16 Gattern verkleinern?
- **Verfahren:** lokale Verbesserung mit dem offenen Werkzeug von Kulikov und anderen, 128 Varianten gleichzeitig auf einem großen Server, jedes Ergebnis mit unserem eigenen Prüfprogramm an allen 64 Eingaben nachgerechnet. Festlegung in `REGELN.md` (Regeln 2.4, vor dem Start geändert in 2.5).
- **Ergebnis:** steht noch aus.

## 04.12.2026, 4:50 Uhr · S4 · Ergebnis: 13 Gatter reichen vorläufig nicht (P gegen NP)

- **Frage:** Gibt es einen Schaltkreis mit 13 Gattern, der sechs Bits zählt?
- **Ergebnis:** Geht nicht. 26 321 Teilfragen und 1 161 Restfragen, alle „nein“; die getrennte Auswertung fand den Baum lückenlos. **Vorläufig** braucht SUM_6 damit mindestens 14 Gatter.
- **Warum vorläufig:** gerechnet mit den selbst hergeleiteten Regeln E und X, mit einem Löser und ohne Beweisprotokolle. Ein Fund wird es erst nach der Kontrolle wie bei S3K und S5, die noch festgelegt wird.
- **Gerechnet:** etwa 1 020 Kern-Stunden; begonnen auf Steves Rechner, beendet auf AWS (zuletzt 128 Kerne, Spot). Serverkosten etwa 14 $.
- **Unterlagen:** `labor/s4/PROTOKOLL.md`

## 04.12.2026, 0:33 Uhr · S5 · Ergebnis: Der Fund hält auch ohne eigene Regeln (P gegen NP)

- **Frage:** Hält SUM_6 ≥ 13 auch ohne die selbst hergeleiteten Regeln E und X?
- **Ergebnis:** Ja. 12 Gatter gehen nicht. Alle 5 909 Antworten haben einen von drat-trim bestätigten Beweis, die getrennte Auswertung fand den Baum lückenlos. Der Fund beruht jetzt nur noch auf der Formel aus S1. Stufe bleibt „behauptet“.
- **Gerechnet:** zwei Spot-Läufe auf AWS (192 Kerne metal, nach 42 Minuten von AWS zurückgeholt; dann 128 Kerne, 3 h 12 min bis zum Ende), zusammen etwa 6,10 $.
- **Hinweis:** In der Zusammenfassung des Programms steht fälschlich „S3K, mit Regel E“; das ist ein Beschriftungsfehler, siehe Protokoll.
- **Unterlagen:** `labor/s5/PROTOKOLL.md`, `stand-n6-k12.jsonl`, `auswertung.json`

## 03.12.2026, 15:30 Uhr · S5 · festgelegt: Der Fund ohne eigene Regeln (P gegen NP)

- **Zeit:** festgelegt am 03.12. (Regeln 2.3), vor der Rechnung committet.
- **Frage:** Hält SUM_6 ≥ 13 auch ohne die selbst hergeleitete Regel E (und ohne Regel X), mit einem geprüften Beweis zu jeder Antwort?
- **Warum jetzt:** Der Fund aus S3K hängt noch an Regel E. Die Gegenprobe an 128 kleinen Fällen ist abgeschlossen und fand keine Abweichung, beweist die Regel aber nicht für sechs Eingänge.
- **Verfahren:** `labor/s5/s5.py`, das Programm aus S3K mit der reinen Formel aus S1. Gerechnet wird auf AWS; jeden Start gibt Steve mit Preis frei.
- **Ergebnis:** steht noch aus. Gestartet ist noch nichts.
- **Unterlagen:** `labor/s5/`, Festlegung in `REGELN.md`

## 03.12.2026, 00:30 Uhr · S4 · gestartet: Reichen 13 Gatter für sechs Bits? (P gegen NP)

- **Zeit:** festgelegt am 02.12. (Regeln 2.2). Auf Steves Rechner gestartet am 03.12. gegen 00:30 Uhr (Zeit laut Steves Nachricht).
- **Befehl:** `python3 s3.py --k 13 --loeser cadical153` in `labor/s3`, unverändertes Programm aus S3.
- **Erwartung laut Festlegung:** deutlich schwerer als S3, wahrscheinlich mehrere Tage. Der Lauf darf unterbrochen und fortgesetzt werden.
- **Ergebnis:** steht noch aus.
- **Umzug (Abweichung im Ablauf, nicht in der Rechnung):** Auf Steves Rechner am 03.12. nach rund 7 Stunden angehalten: 214 Teilfragen „geht nicht“, 230 weiter zerlegt, 444 erledigt, Baum wuchs weiter. Der Stand liegt in einem eigenen S3-Speicher bei AWS und wird dort fortgesetzt.

  Seit 03.12., 10:50 Uhr Probelauf auf AWS (Stockholm, c7a.8xlarge, 32 Kerne, normaler Server, Obergrenze 4 Stunden, löscht sich danach selbst), Startskript `labor/cloud/aws-lauf.sh`, Commit `b634251`.

  Programm und Formel unverändert; `s3.py` benutzt keinen Zufall, gleiche Teilfragen geben gleiche Antworten, egal auf welchem Rechner. Günstigere Spot-Server sind im Konto derzeit gesperrt; bei AWS angefragt.
- **Weiter auf Spot:** Probelauf am 03.12. um 12:46 Uhr von Hand beendet, Stand vorher gesichert.

  Seit 14:02 Uhr läuft S4 auf einem günstigeren Spot-Server (gleicher Typ c7a.8xlarge, 32 Kerne, Obergrenze 24 Stunden), gestartet über den eigenen Ablauf in `.github/workflows/aws-start.yml` (Commit `b1e9e78`); Steve hat den Start freigegeben. Das Protokoll meldet beim Start 1 070 erledigte Teilfragen aus dem gesicherten Stand. Zwei Startversuche davor scheiterten an fehlenden Rechten, bevor ein Server lief; behoben in `labor/cloud/`.

  Um 15:17 Uhr angehalten (Platz für S5 geschaffen; dann entschieden, S4 zuerst weiterzurechnen), um 15:45 Uhr auf einem neuen Spot-Server desselben Typs fortgesetzt: Stand beim Start 2 118 erledigte Teilfragen, rund 10 700 warten.

  Um 17:13 Uhr angehalten und auf den größten Server umgezogen, nachdem AWS 192 Spot-Kerne genehmigt hatte: c7a.metal-48xl (192 Kerne, Spot, etwa 1,96 $ je Stunde) ab 17:49 Uhr, Stand beim Start 3 423.

  Um 19:21 Uhr holte AWS den Spot-Server zurück (Spot-Abbruch); der Stand wurde nach der Vorwarnung gesichert. Neu gestartet um 19:42 Uhr auf demselben Typ, Stand beim Start 7 850.

  Die Warteschlange wächst noch (rund 11 000 Teilfragen), weil viele schwere Teilfragen weiter zerlegt werden; eine Schätzung der Restdauer ist darum noch nicht möglich.

## 02.12.2026, 08:40 Uhr · S3K · Kontrolle bestanden: SUM_6 braucht mindestens 13 Gatter (P gegen NP)

- **Zeit:** festgelegt am 01.12. um 12:06 Uhr (Commit `8f17171`). Gerechnet auf Steves Rechner von etwa 18:55 bis 02:53 Uhr. Eingetragen um 08:40 Uhr.
- **Frage:** Hält das Ergebnis von S3 ohne Regel X, und mit einem Beweis zu jeder Antwort, den ein getrenntes Programm prüft?
- **Ergebnis:** Ja. 447 von 447 Antworten „geht nicht“, jede von drat-trim bestätigt; 72 GB Beweise, geprüft und wieder gelöscht. Ein getrenntes Programm hat den Baum der Teilfragen nachgebaut: lückenlos.
- **Was das bedeutet:** Erster eigener Fund des Labors: **SUM_6 ≥ 13.** Stufe „behauptet“, Autoren wir. Nach unserer Literatursuche vom 02.12. neu. Der genaue Wert liegt zwischen 13 und 16.
- **Schwächen:** Regel E und die Formel aus S1 sind nicht unabhängig geprüft, nur an bekannten Fällen. Gegenprobe mit vier Eingängen am 03.12. abgeschlossen: 106 von 106, keine Abweichung (Nachtrag im Protokoll). Auf dem Rechner lief eine Programmfassung mit 4 statt 7 parallelen Teilfragen; sonst gleich. Niemand außer uns hat das Ergebnis gesehen.
- **Unterlagen:** `labor/s3k/`, `labor/s3/`

## 30.11.2026, 23:00 Uhr · S3 · Sechs Bits mit 12 Gattern (P gegen NP)

- **Zeit:** festgelegt um 13:45 Uhr (Commit `cd04d7f`). Gerechnet auf einem privaten Rechner: CaDiCaL fertig um 17:09 Uhr, Glucose um 22:25 Uhr. Ergebnis eingetragen um 23:00 Uhr.
- **Frage:** Kann ein Schaltkreis mit 12 Gattern sechs Bits zählen? Die Antwort steht nach unserer Suche nirgends.
- **Festgelegt:** Regeln 2.0, vor der Rechnung committet. Neue Formel mit den selbst hergeleiteten Regeln E und X, Zerlegung nach Bedarf, zwei Löser.
- **Ergebnis:** Beide Löser sagen „geht nicht“. CaDiCaL: 513 Teilfragen, 26 Zerlegungen, 27 Restfragen, 3 h 23 min. Glucose: 735 Teilfragen, 42 Zerlegungen, 43 Restfragen, 5 h 17 min. Ein getrenntes Programm hat den Baum der Teilfragen aus den Rohdaten nachgebaut: lückenlos.
- **Was das bedeutet:** Das erste Ergebnis des Labors, dessen Antwort wir nicht kannten. Hält es, braucht SUM_6 mindestens 13 Gatter. **Noch kein Fund:** Der Lauf ohne Regel X und die Beweisprotokolle fehlen. Beide Löser rechnen dieselbe Formel; ein Fehler in den Regeln E oder X würden sie nicht bemerken.
- **Schwächen:** Regeln E und X von niemandem gegengelesen. Keine Beweisprotokolle. Zwei Teilfragen brauchten laut Messung länger als die Grenze (Prozessstart unter Last, nicht untersucht).
- **Unterlagen:** `labor/s3/`

## 30.11.2026, 14:45 Uhr · Pflege · Zwei Programme zerlegt, Tests fürs Labor

- **Anlass:** Das Code-Audit meldete zwei zu verschachtelte Funktionen und zu wenig Tests. Kein Experiment, keine neue Rechnung.
- **Geändert:** `kodierung` in `labor/s1/s1.py` und `tate` in `labor/b4/eigen.py` sind in kleinere Funktionen aufgeteilt. Die Rechenschritte sind dieselben.
- **Vorher-Nachher:** 123 Formeln (3 bis 6 Bits, bis 12 Gatter, dazu Einzelfunktionen mit vier Eingängen) stimmen Klausel für Klausel überein, zusammen 4.607.320 Klauseln. `tate` liefert für alle 7.759 Kurven aus B4 bei 22.140 Aufrufen dasselbe; alle Typen kommen vor. Nachrechnen: `python3 labor/pflege/vergleich.py .`
- **Neu:** `tests/test_labor.py` prüft Bausteine mit bekannter Antwort (Halb- und Volladdierer, die Regeln E und X bei drei Bits, bekannte Kurven, eine Stichprobe von 194 Kurven gegen die gespeicherten Vergleichswerte). Die Experimente selbst laufen in den Tests nicht.
- **Schwächen:** Die Experimente wurden nicht neu gerechnet; gezeigt ist die Gleichheit der Bausteine, nicht ein zweiter Durchlauf. Der laufende Lauf S3 benutzt `s1.kodierung`; die Formel für sechs Bits und 12 Gatter ist im Vergleich enthalten.
- **Unterlagen:** `labor/pflege/`, `tests/test_labor.py`

## 30.11.2026, 12:30 Uhr · S2 · Fünf Bits, in Teilfragen zerlegt (P gegen NP)

- **Zeit:** festgelegt um 11:34 Uhr (Commit `9c76a49`), Ergebnis eingetragen um 12:30 Uhr.
- **Frage:** S1 ließ fünf Bits offen. Braucht das Zählen von fünf Bits genau 11 Gatter?
- **Festgelegt:** Regeln 1.9, vor der Rechnung committet. Die Frage „10 Gatter“ wird in 210 Teilfragen zerlegt.
- **Ergebnis:** Kein Fund. Alle 210 Teilfragen ergeben bei beiden Lösern „geht nicht“, die Restfrage auch. Ein Schaltkreis mit 11 Gattern ist gefunden und nachgerechnet. Der Literaturwert 11 stimmt.
- **Was das bedeutet:** Die Zerlegung trägt. Was als ein Block in 9 Minuten nicht zu lösen war, zerfiel in Teile von höchstens 41 Sekunden.
- **Schwächen:** Keine geprüften Beweisprotokolle. Der Fall „9 oder weniger Gatter“ ist ein Schluss auf Papier.
- **Unterlagen:** `labor/s2/`

## 30.11.2026, 11:27 Uhr · S1 · Die Zählleiter, erste Sprossen (P gegen NP)

- **Zeit:** festgelegt um 10:16 Uhr (Commit `8baaf77`), Ergebnis eingetragen um 11:27 Uhr.
- **Frage:** Wie viele Gatter braucht man, um 3, 4 und 5 Bits zu zählen, und wie schnell wächst der Rechenaufwand?
- **Festgelegt:** Regeln 1.8, vor der Rechnung committet. Vergleichswerte aus der Literatur: 5, 9 und 11 Gatter.
- **Ergebnis:** Kein Fund. Drei und vier Bits bestätigt. Fünf Bits offen: in je 9 Minuten weder ein Schaltkreis mit 11 Gattern noch der Nachweis, dass 10 nicht reichen.
- **Was das bedeutet:** Das Verfahren reicht in dieser Form nicht bis zu sechs Bits, wo die Literatur keinen exakten Wert nennt.
- **Schiefgegangen:** Eine Zeitgrenze griff nicht (ein Lauf ohne Ergebnis). Die Festlegung war an einer Stelle zu knapp: „ein Gatter weniger“ genügt nicht, alle kleineren Gatterzahlen wurden nachgeholt.
- **Unterlagen:** `labor/s1/`

## 29.11.2026, 23:22 Uhr · B4 · B1 für Rang 0 ganz ohne PARI (Birch und Swinnerton-Dyer)

- **Zeit:** festgelegt um 22:55 Uhr (Commit `3bdac0d`), Ergebnis eingetragen um 23:22 Uhr (Commit `beb50b6`).
- **Frage:** Kommt ein eigenes Programm ohne PARI bei jeder Kurve mit Rang 0 auf denselben Führer, denselben Faktor c und dieselbe Quadratzahl?
- **Festgelegt:** Regeln 1.6, vor der Rechnung committet.
- **Ergebnis:** Kein Fund. Alle 7 759 Kurven bestehen alle drei Prüfungen.
- **Absicherung:** Eigener Tate-Algorithmus, eigene Periode, eigene Torsion, eigener L-Wert.
- **Schiefgegangen:** Bei der Entwicklung an fremden Kurven fielen drei eigene Fehler auf und wurden behoben, bevor das Experiment festgelegt wurde. Ein erster Lauf lief in die Zeitgrenze, ohne Ergebnis.
- **Schwächen:** Vorzeichen der Funktionalgleichung vorausgesetzt. Rang 1 weiter nur mit PARI.
- **Unterlagen:** `labor/b4/`

## 29.11.2026, 22:16 Uhr · P3 · Beweise für „geht nicht“ (P gegen NP)

- **Zeit:** festgelegt um 21:49 Uhr (Commit `62a9af7`), Ergebnis eingetragen um 22:16 Uhr (Commit `d7a45e6`).
- **Frage:** Lassen sich die 879 Antworten „kein Schaltkreis mit k Gattern“ aus P1 durch Beweisprotokolle belegen, die ein unabhängiges Prüfprogramm annimmt?
- **Festgelegt:** Regeln 1.4, vor der Rechnung committet.
- **Ergebnis:** Kein Fund. Alle 879 Beweisprotokolle angenommen, zusammen rund 10 Millionen Zeilen, Laufzeit 107 Sekunden.
- **Wo gerechnet:** Auf einem privaten Mac, Ausgabe um 22:16 Uhr. In der KI-Arbeitsumgebung ließ sich das Prüfprogramm nicht ausführen.
- **Schiefgegangen:** Drei Fehlstarts ohne Ergebnis, zwei davon wegen Fehlern im eigenen Programm. Einzelheiten im Protokoll.
- **Schwächen:** Die Zahlen sind aus einem Bildschirmfoto abgeschrieben; die vollständige Ergebnisdatei liegt nicht im Repo.
- **Unterlagen:** `labor/p3/`

## 29.11.2026, 21:55 Uhr · P4 · Dieselbe Tabelle ohne SAT-Löser (P gegen NP)

- **Zeit:** festgelegt um 21:54 Uhr (Commit `ae2f6fe`), Ergebnis eingetragen um 21:55 Uhr (Commit `92eba6c`).
- **Frage:** Bestätigt eine vollständige Suche mit einem eigenen Programm die Tabelle aus P1, vor allem die unteren Schranken?
- **Festgelegt:** Regeln 1.5, vor der Rechnung committet. Anlass: P3 lief nicht.
- **Ergebnis:** Kein Fund. Rund 5 Milliarden Ketten durchsucht; alle acht Zahlen stimmen mit P1 überein, genau 2 720 Funktionen sind mit 6 Gattern nicht erreichbar.
- **Absicherung:** Kein SAT-Löser, keine Zeile Code mit P1 gemeinsam.
- **Schwächen:** Eigenes Programm, kein maschinell geprüfter Beweis. Zählt Funktionen, nicht Klassen.
- **Unterlagen:** `labor/p4/`

## 29.11.2026, 21:51 Uhr · B2 · Der L-Wert, selbst gerechnet (Birch und Swinnerton-Dyer)

- **Zeit:** festgelegt um 21:49 Uhr (Commit `62a9af7`), Ergebnis eingetragen um 21:51 Uhr (Commit `a470111`).
- **Frage:** B1 hat sich ganz auf ein Werkzeug verlassen. Liefert ein eigenes Programm denselben L-Wert?
- **Festgelegt:** Regeln 1.4, vor der Rechnung committet. Alle 7 759 Kurven aus B1 mit Rang 0.
- **Ergebnis:** Kein Fund. Eigener Wert und PARI-Wert stimmen bei jeder Kurve überein, größte relative Abweichung 1,9 · 10⁻¹⁴.
- **Schwächen:** Nur der L-Wert ist unabhängig. Führer und der übrige Faktor kommen weiter aus PARI. Rang 1 bleibt ungeprüft.
- **Unterlagen:** `labor/b2/`

## 29.11.2026, 21:39 Uhr · B1 · Eine Quadratzahl (Birch und Swinnerton-Dyer)

- **Zeit:** festgelegt um 21:34 Uhr (Commit `6299afc`), Ergebnis eingetragen um 21:39 Uhr (Commit `aed9a31`).
- **Frage:** Ist der von der Vermutung vorhergesagte Wert S für jede Kurve einer selbst erzeugten Familie eine ganze Quadratzahl?
- **Festgelegt:** Regeln 1.3, vor der Rechnung committet. 22 902 Kurven mit kleinen Koeffizienten, Führer bis 100 000, dazu eine Kontrollkurve aus der Literatur.
- **Ergebnis:** Kein Fund. 19 394 Kurven geprüft, alle liefern Quadratzahlen: 19 238-mal die 1, 133-mal die 4, 23-mal die 9. Die Kontrollkurve liefert 4 wie in der Literatur.
- **Nicht geprüft:** 3 508 Kurven mit Rang ab 2, wie festgelegt.
- **Schwächen:** Nur ein Werkzeug (PARI). Vor der Festlegung wurden Werkzeugproben gerechnet; sie sind in den Regeln offengelegt.
- **Unterlagen:** `labor/b1/`

## 29.11.2026, 21:22 Uhr · P1 · Der kleinste Schaltkreis (P gegen NP)

- **Zeit:** festgelegt um 21:17 Uhr (Commit `4b8f51c`), Ergebnis eingetragen um 21:22 Uhr (Commit `2cac08f`).
- **Frage:** Wie viele Gatter braucht jede der 65 536 Rechenregeln mit vier Eingängen mindestens?
- **Festgelegt:** Regeln 1.2, vor der Rechnung committet. Vergleichswert: die Tabelle von Knuth. Eine zweite veröffentlichte Tabelle weicht bei 6 und 7 Gattern ab.
- **Ergebnis:** Kein Fund. Höchstens 7 Gatter; die Verteilung stimmt in jeder Zeile mit Knuth überein und nicht mit der zweiten Tabelle.
- **Absicherung:** Jeder Schaltkreis von drei getrennten Programmen nachgerechnet. Jedes „geht nicht mit weniger“ von zwei SAT-Lösern bestätigt, aber ohne maschinell geprüften Beweis.
- **Schiefgegangen:** Der erste Start brach wegen eines Programmfehlers sofort ab, vor jedem Ergebnis. Behoben, Festlegung unverändert.
- **Unterlagen:** `labor/p1/`

## Ideen, noch nicht festgelegt

- **S3:** Sechs Bits. Veröffentlicht ist nur „höchstens 16“. Jede bewiesene untere Schranke ab 13 wäre nach unserem Stand neu; vorher die Literatur noch einmal prüfen.
- **A1:** Bei Yang–Mills und Poincaré prüfen, ob der Satz im veröffentlichten Code dem Clay-Problem entspricht.
- **B5:** Rang 1 aus B1 unabhängig nachrechnen (Ableitung des L-Werts und Regulator ohne PARI).
- **B3:** B1 auf Kurven mit Rang 2 ausdehnen. Dort ist der Regulator schwerer zu sichern.
- **P2:** P1 mit dreistelligen Gattern wiederholen. Dazu gibt es eine veröffentlichte Tabelle zum Vergleich.
