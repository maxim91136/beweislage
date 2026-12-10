# Kassenbuch des Labors

**Ein Labor, das Behauptungen prüft, zeigt auch, wofür es Geld ausgibt.** Hier steht alles, was das Labor an Geld oder Guthaben bekommen hat, jeder gemietete Server mit seinen Kosten, die festen Kosten der Seite, die geteilten Werkzeuge und was übrig ist. Angelegt am 04.12.2026 auf Wunsch von Steve, rückwirkend für alle bisherigen Läufe. Neue Läufe werden nach ihrem Ende nachgetragen. Zeiten in UTC.

## Überblick (Stand 09.12.2026, 14:40 UTC)

Rechenzeit bei AWS:

| | $ | Quelle |
|---|---|---|
| Guthaben erhalten | 180,00 | AWS-Abrechnung (ausgestelltes Guthaben) |
| Ausgaben laut AWS | 165,26 | AWS-Abrechnung, Seite „Gutschriften“: geschätzter verbrauchter Betrag, abgefragt 09.12.2026, etwa 14:40 UTC (AWS aktualisiert diese Zahl etwa alle 24 Stunden) |
| Ausgaben nach eigener Schätzung | etwa 166 | Summe der abgeschlossenen Läufe unten |
| Rest laut AWS | 14,74 | AWS-Abrechnung, Seite „Gutschriften“: geschätzter verbleibender Betrag |
| Rest nach eigener Schätzung | etwa 14 | nach S9 (0,9 h, Obergrenze) |

Die beiden Ausgabenzahlen liegen jetzt nah beieinander, weil alle Läufe abgerechnet sind. Früher wichen sie ab, weil die Abrechnung von AWS nachläuft. Maßgeblich ist AWS.

Dazu kommen aus Steves eigener Tasche: 11,17 $ im Jahr für die Domain (nur Beweislage) und geteilte Werkzeuge für alle Projekte von Dreier Labs (9 $ im Monat für Auslieferung und Code-Ablage, knapp 300 € im Monat für KI-Werkzeuge). Einzelheiten unten.

## Einnahmen

| Datum | Herkunft | $ | Hinweis |
|---|---|---|---|
| 03.12.2026 | AWS-Starterguthaben für neue Konten | 180,00 | gültig bis 03.12.2027 |
| 09.12.2026 | AWS Open Source Credits | 0,00 | Antrag gemeinsam mit Burstdeck eingereicht am 09.12.2026 (10 000 $ für 12 Monate für Rechenläufe auf AWS); AWS hat den Eingang bestätigt und prüft innerhalb von 30 Tagen; Stand 10.12.2026: nichts bewilligt, Entscheidung offen. Eine Ablehnung wird hier ebenfalls eingetragen |
| Datum nicht belegt | Eigenes Geld (Steve): Domain beweislage.com | 11,17 | ein Jahr; Angabe von Steve vom 04.12.2026 |
| laufend | Eigenes Geld (Steve): geteilte Werkzeuge | siehe unten | nicht allein für Beweislage, deshalb hier nicht als Betrag |

Spenden, Sponsoren oder andere Geldgeber gibt es nicht.

## Ausgaben: jeder Lauf

Gemietete Server bei AWS (Region Stockholm), eine Zeile je Server. Die Spalte „Kosten“ ist eine **Schätzung**: Laufzeit mal Stundenpreis beim Start (bei Spot der höchste Preis über die Zonen), ohne Speicher, Datenverkehr und Steuer. Laufzeit und Preis stammen aus dem Statusprotokoll des Labors (alle 10 Minuten) und den Serverprotokollen. Im verlinkten Protokoll stehen Ergebnis und Unterlagen des Experiments.

| Start | Experiment | Server (Kerne) | Markt | Stunden | $ je Stunde | Kosten (geschätzt, $) | Ende | Protokoll und Ergebnis |
|---|---|---|---|---|---|---|---|---|
| 03.12. 09:50 | S4 | c7a.8xlarge (32) | normal | 1,9 | 1,7582 | 3,4 | von Hand beendet (Probelauf) | [`labor/s4/PROTOKOLL.md`](../labor/s4/PROTOKOLL.md) |
| 03.12. 13:02 | S4 | c7a.8xlarge (32) | Spot | 1,3 | 0,4344 | 0,55 | gestoppt für größeren Server | [`labor/s4/PROTOKOLL.md`](../labor/s4/PROTOKOLL.md) |
| 03.12. 14:43 | S4 | c7a.8xlarge (32) | Spot | 2,0 | 0,4344 | 0,87 | gestoppt für größeren Server | [`labor/s4/PROTOKOLL.md`](../labor/s4/PROTOKOLL.md) |
| 03.12. 16:49 | S4 | c7a.metal-48xl (192) | Spot | 1,5 | 1,9567 | 2,99 | Spot-Abbruch | [`labor/s4/PROTOKOLL.md`](../labor/s4/PROTOKOLL.md) |
| 03.12. 18:42 | S4 | c7a.metal-48xl (192) | Spot | 0,5 | 1,9567 | 1,04 | gestoppt (Pause für S5) | [`labor/s4/PROTOKOLL.md`](../labor/s4/PROTOKOLL.md) |
| 03.12. 19:24 | S5 | c7a.metal-48xl (192) | Spot | 0,7 | 1,9567 | 1,36 | Spot-Abbruch | [`labor/s5/PROTOKOLL.md`](../labor/s5/PROTOKOLL.md) |
| 03.12. 20:18 | S5 | c7a.32xlarge (128) | Spot | 3,2 | 1,4682 | 4,70 | fertig | [`labor/s5/PROTOKOLL.md`](../labor/s5/PROTOKOLL.md) |
| 04.12. 00:08 | S4 | c7a.32xlarge (128) | Spot | 3,5 | 1,5039 | 5,32 | fertig | [`labor/s4/PROTOKOLL.md`](../labor/s4/PROTOKOLL.md) |
| 04.12. 08:42 | S6 | c7a.32xlarge (128) | Spot | 3,8 | 1,4995 | 5,71 | Obergrenze | [`labor/s6/PROTOKOLL.md`](../labor/s6/PROTOKOLL.md) |
| 04.12. 12:59 | S7 | c7a.32xlarge (128) | Spot | 0,8 | 1,4995 | 1,28 | Obergrenze (Messlauf) | [`labor/s7/PROTOKOLL.md`](../labor/s7/PROTOKOLL.md) |
| 04.12. 14:44 | S8 | c7a.metal-48xl (192) | Spot | 0,8 | 2,0021 | 1,53 | Abbruch durch Programmfehler | [`labor/s8/PROTOKOLL.md`](../labor/s8/PROTOKOLL.md) |
| 04.12. 16:22 | S8 | c7a.4xlarge (16) | Spot | 0,5 | 0,1795 | 0,08 | fertig | [`labor/s8/PROTOKOLL.md`](../labor/s8/PROTOKOLL.md) |
| 04.12. 17:09 | S7 | c7a.metal-48xl (192) | Spot | 16,2 | 1,9531 | 31,63 | Spot-Abbruch (Stand gesichert) | [`labor/s7/PROTOKOLL.md`](../labor/s7/PROTOKOLL.md) |
| 05.12. 10:54 | S7 | c7a.metal-48xl (192) | Spot | 23,9 | 1,9452 | 46,56 | Obergrenze (24 h, Stand gesichert) | [`labor/s7/PROTOKOLL.md`](../labor/s7/PROTOKOLL.md) |
| 06.12. 11:22 | S7 | c7a.metal-48xl (192) | Spot | 5,0 | 1,9259 | 9,57 | Spot-Abbruch (Stand gesichert) | [`labor/s7/PROTOKOLL.md`](../labor/s7/PROTOKOLL.md) |
| 06.12. 19:14 | S7 | c7a.metal-48xl (192) | Spot | 0,4 | 1,8976 | 0,83 | Spot-Abbruch (Stand gesichert) | [`labor/s7/PROTOKOLL.md`](../labor/s7/PROTOKOLL.md) |
| 06.12. 21:33 | S7 | c7a.48xlarge (192) | Spot | 1,6 | 2,73 | 4,41 | Abbruch durch Programmfehler (Stand gesichert) | [`labor/s7/PROTOKOLL.md`](../labor/s7/PROTOKOLL.md) |
| 07.12. 08:52 | S7 | c7a.metal-48xl (192) | Spot | 24,0 | 1,7618 | 42,24 | Obergrenze (24 h, Stand gesichert) | [`labor/s7/PROTOKOLL.md`](../labor/s7/PROTOKOLL.md) |
| 08.12. 10:27 | S9 | c7a.metal-48xl (192) | Spot | 0,9 | 1,7618 | 1,57 | Obergrenze (1 h, Stand gesichert) | [`labor/s8/PROTOKOLL-S9.md`](../labor/s8/PROTOKOLL-S9.md) |

**Summe der abgeschlossenen Läufe (geschätzt): etwa 166 $.**

Wofür die Experimente stehen: S4 und S5 sichern die untere Schranke (mindestens 13, vorläufig 14 Gatter), S6 suchte von oben, S7 fragt nach 14 Gattern, S8 hat die Größe von S7 geschätzt, S9 die Größe der Frage für 15 Gatter. Festlegungen in [`REGELN.md`](../REGELN.md), Verlauf im [`LOGBUCH.md`](LOGBUCH.md).

## Ausgaben: feste Kosten nur für Beweislage

| Was | Betrag | Zeitraum | Bezahlt von | Beleg |
|---|---|---|---|---|
| Domain beweislage.com | 11,17 $ | je Jahr | Steve, eigenes Geld | Angabe von Steve vom 04.12.2026; Kaufdatum nicht belegt |

## Geteilte Werkzeuge (nicht allein für Beweislage)

Diese Kosten trägt Steve für alle Projekte von Dreier Labs. Beweislage ist eines davon. Ein Anteil für Beweislage wird nicht herausgerechnet, weil er nur geschätzt wäre; die Beträge stehen deshalb voll hier und zählen nicht in die Summe des Labors.

| Was | Betrag | Zeitraum | Wofür | Beleg |
|---|---|---|---|---|
| Cloudflare Workers (bezahlter Plan) und GitHub Pro | zusammen 9 $ | je Monat | Auslieferung der Seite, Code-Ablage und automatische Abläufe | Angabe von Steve vom 04.12.2026 |
| KI-Werkzeuge: Claude und Google Gemini (jeweils der größte Plan) | zusammen knapp 300 € | je Monat | Programmieren, Prüfen, Texte, Bilder und Ton der Seite | Angabe von Steve vom 04.12.2026 |

Das Projekt läuft seit dem 29.11.2026.

## Abgleich mit der Abrechnung von AWS

| Abgefragt | Verbraucht laut Cost Explorer ($) | Guthaben ausgestellt ($) | Rest ($) | Hinweis |
|---|---|---|---|---|
| 04.12.2026, 14:45 UTC | 16,33 | 180,00 | 163,67 | enthält die Läufe vom 04.12. noch nicht vollständig |
| 06.12.2026, 09:21 UTC | 76,01 | 180,00 | 103,99 | zweiter S7-Lauf (05.12. bis 06.12.) noch nicht vollständig enthalten |
| 08.12.2026, 06:01 UTC | 136,88 | 180,00 | 43,12 | sechster S7-Lauf (07.12. bis 08.12.) noch nicht vollständig enthalten |
| 09.12.2026, etwa 14:40 UTC | 165,26 | 180,00 | 14,74 | Zahl von der Seite „Gutschriften“ (geschätzt), nicht aus dem Cost Explorer; alle Läufe bis S9 enthalten |

Die Rechenzeit wurde bisher ganz aus dem Starterguthaben bezahlt; dafür ist kein eigenes Geld geflossen.

## Lücken

- Der erste Lauf (03.12., 09:50) stand noch nicht im Statusprotokoll; Laufzeit aus dem Serverprotokoll (116 Minuten), Preis ist der Listenpreis vom 04.12.2026.
- Vor dem 03.12. gab es kurze Funktionstests der Einrichtung (wenige Minuten auf kleinen Servern). Sie sind hier nicht einzeln belegt; ihr Betrag steckt in der Abrechnung von AWS.
- Speicher (Platten der Server, Ablage der Ergebnisse) ist nicht je Lauf aufgeteilt.
- Die festen Kosten und die geteilten Werkzeuge beruhen auf Steves Angaben; Rechnungen liegen hier nicht bei. Kaufdatum der Domain und Beginn der Pläne sind nicht belegt.
- Arbeitszeit ist nicht erfasst.
