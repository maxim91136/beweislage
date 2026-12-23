# Beweislage

Behauptungen auf dem Prüfstand. Start: die sieben Millennium-Probleme der Mathematik. Für jede Akte vier getrennte Fragen: behauptet, formal geprüft, von Menschen verstanden, von Clay anerkannt. Jede Antwort mit Quelle und Datum.

Ein Labor von Dreier Labs (Generation 3: Regeln zuerst, dann rechnen). Unabhängig, kein Angebot des Clay Mathematics Institute.

## Aufbau

- `REGELN.md`: was die Seite tut und was nicht. Gilt für Seite und Labor.
- `daten/akten.mjs`: die sieben Akten und alle Quellen. Einzige Quelle für die Seite.
- `bau/bau.mjs`: erzeugt die statische Seite nach `site/` (Deutsch und Englisch). `bau/chronik.mjs` zeichnet daraus die Zeitleiste „Der rote Faden“. `bau/statisch/` enthält Stil, Schriften, Kopfzeilen.
- `site/`: die fertige Seite, so wie sie ausgeliefert wird.
- `tests/`: prüft Daten und gebaute Seite.
- `labor/`: Rechenexperimente, getrennt von der Seite. Jedes mit Programm, Ergebnis und Protokoll. Die Rechenläufe in der Cloud laufen heute über die Workflows in `labor/cloud`; künftig sollen sie über [Burstdeck](https://burstdeck.dev) laufen.
- `labor/KOSTENBUCH.md`: öffentliches Kassenbuch der Rechenkosten.
- `pult/`: kleine, nicht öffentlich zugängliche Steuerseite für die Rechenläufe; nicht Teil der Seite.
- `entwurf/`: Recherche, Entscheidungen, Gestaltungsentwürfe, Experimentvorschläge.

## Arbeiten

```
npm run bau    # Seite neu erzeugen
npm test       # bauen und prüfen, vor jedem Push
```

Die Seite braucht nur Node, keine weiteren Abhängigkeiten. Das Labor nutzt zusätzlich Python und Cloud-Rechenläufe, siehe `labor/`. Schriften: Bodoni Moda und Courier Prime, beide SIL Open Font License 1.1.

Spielregeln für die Mitarbeit stehen in `CLAUDE.md`.

## Lizenz

**Zwei Lizenzen:** Die Programme stehen unter MIT ([`LICENSE`](LICENSE); das zeigt GitHub an). Die Texte und eigenen Daten, auch alle Labor-Ergebnisse, stehen unter CC BY 4.0 ([`LICENSE-TEXT.md`](LICENSE-TEXT.md)). Bilder, Filme und Töne sind nicht frei. Einzelheiten und Ausnahmen in [`LIZENZ.md`](LIZENZ.md).
