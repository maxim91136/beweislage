# Kostenbuch des Labors

Jeder Lauf auf gemieteten Servern (AWS, Region Stockholm), eine Zeile je Server. Angelegt am 04.12.2026 auf Wunsch von Steve, rückwirkend für alle bisherigen Läufe. Neue Läufe werden nach ihrem Ende nachgetragen.

**Wie die Zahlen entstehen.** Die Spalte „Kosten“ ist eine **Schätzung**: Laufzeit mal Stundenpreis beim Start (bei Spot der höchste Preis über die Zonen), ohne Speicher, Datenverkehr und Steuer. Laufzeit und Preis stammen aus dem Statusprotokoll des Labors (Zweig `labor-status`, alle 10 Minuten) und den Serverprotokollen. Maßgeblich ist die Abrechnung bei AWS; sie kommt bis zu 24 Stunden verzögert und wird unten als eigene Zeile geführt, sobald sie vorliegt. Zeiten in UTC.

| Start | Experiment | Server (Kerne) | Markt | Stunden | $ je Stunde | Kosten (geschätzt, $) | Ende | Instanz | Protokoll |
|---|---|---|---|---|---|---|---|---|---|
| 03.12. 09:50 | S4 | c7a.8xlarge (32) | normal | 1,9 | 1,7582 | 3,4 | von Hand beendet (Probelauf) | i-0f808a587e71d7833 | [`labor/s4/PROTOKOLL.md`](../labor/s4/PROTOKOLL.md) |
| 03.12. 13:02 | S4 | c7a.8xlarge (32) | Spot | 1,3 | 0,4344 | 0,55 | gestoppt für größeren Server | i-0d4141116f62adba6 | [`labor/s4/PROTOKOLL.md`](../labor/s4/PROTOKOLL.md) |
| 03.12. 14:43 | S4 | c7a.8xlarge (32) | Spot | 2,0 | 0,4344 | 0,87 | gestoppt für größeren Server | i-0c25a9f09588dfd23 | [`labor/s4/PROTOKOLL.md`](../labor/s4/PROTOKOLL.md) |
| 03.12. 16:49 | S4 | c7a.metal-48xl (192) | Spot | 1,5 | 1,9567 | 2,99 | Spot-Abbruch | i-0e8a57eb082067d2d | [`labor/s4/PROTOKOLL.md`](../labor/s4/PROTOKOLL.md) |
| 03.12. 18:42 | S4 | c7a.metal-48xl (192) | Spot | 0,5 | 1,9567 | 1,04 | gestoppt (Pause für S5) | i-063ecd4486332b0f0 | [`labor/s4/PROTOKOLL.md`](../labor/s4/PROTOKOLL.md) |
| 03.12. 19:24 | S5 | c7a.metal-48xl (192) | Spot | 0,7 | 1,9567 | 1,36 | Spot-Abbruch | i-0370482b7b24d491e | [`labor/s5/PROTOKOLL.md`](../labor/s5/PROTOKOLL.md) |
| 03.12. 20:18 | S5 | c7a.32xlarge (128) | Spot | 3,2 | 1,4682 | 4,70 | fertig | i-0a9af74fdcff3dfe4 | [`labor/s5/PROTOKOLL.md`](../labor/s5/PROTOKOLL.md) |
| 04.12. 00:08 | S4 | c7a.32xlarge (128) | Spot | 3,5 | 1,5039 | 5,32 | fertig | i-053389f12295246d2 | [`labor/s4/PROTOKOLL.md`](../labor/s4/PROTOKOLL.md) |
| 04.12. 08:42 | S6 | c7a.32xlarge (128) | Spot | 3,8 | 1,4995 | 5,71 | Obergrenze | i-09c94e24fe3b0c08a | [`labor/s6/PROTOKOLL.md`](../labor/s6/PROTOKOLL.md) |
| 04.12. 12:59 | S7 | c7a.32xlarge (128) | Spot | 0,8 | 1,4995 | 1,28 | Obergrenze (Messlauf) | i-054443fc9bb0bc3d1 | [`labor/s7/PROTOKOLL.md`](../labor/s7/PROTOKOLL.md) |
| 04.12. 14:44 | S8 | c7a.metal-48xl (192) | Spot | 0,8 | 2,0021 | 1,53 | Abbruch durch Programmfehler | i-02dbb712dd4f48b86 | [`labor/s8/PROTOKOLL.md`](../labor/s8/PROTOKOLL.md) |
| 04.12. 16:22 | S8 | c7a.4xlarge (16) | Spot | 0,5 | 0,1795 | 0,08 | fertig | i-053d7525e8f5c2453 | [`labor/s8/PROTOKOLL.md`](../labor/s8/PROTOKOLL.md) |

**Summe der abgeschlossenen Läufe (geschätzt): etwa 29 $** (Stand 04.12.2026, 18:00 UTC).

Noch offen: S7, Start 04.12. 17:09, c7a.metal-48xl (192), Spot, etwa 2,00 $ je Stunde, Obergrenze 24 Stunden. Wird nach dem Ende eingetragen.

## Abgleich mit der Abrechnung von AWS

| Abgefragt | Verbraucht laut Cost Explorer ($) | Guthaben ausgestellt ($) | Rest ($) | Hinweis |
|---|---|---|---|---|
| 04.12.2026, 14:45 UTC | 16,33 | 180,00 | 163,67 | bis 24 h verzögert; enthält die Läufe vom 04.12. noch nicht vollständig |

Bezahlt wurde bisher alles aus Guthaben, das AWS dem Konto ausgestellt hat (180 $, gültig bis 03.12.2027); eigenes Geld ist nicht geflossen.

## Lücken

- Der erste Lauf (03.12., 09:50) stand noch nicht im Statusprotokoll; Laufzeit aus dem Serverprotokoll (116 Minuten), Preis ist der Listenpreis vom 04.12.2026.
- Vor dem 03.12. gab es kurze Funktionstests der Einrichtung (Experiment „test“, wenige Minuten auf kleinen Servern). Sie sind hier nicht einzeln belegt; ihr Betrag steckt in der Abrechnung von AWS.
- Speicher (Platten der Server, Ablage der Ergebnisse) ist nicht je Lauf aufgeteilt.
