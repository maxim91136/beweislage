# CLAUDE.md – Beweislage

Dieses Repo ist öffentlich. Keine Schlüssel, nichts Privates, keine internen Inhalte hier ablegen.

## Zu Sitzungsbeginn

- `git fetch` und auf den neuesten Stand von `main` gehen. Nur `main` zählt; alte Branches nicht als aktuellen Stand lesen.
- Die internen Arbeitsregeln dieses Projekts stehen im privaten Repo `maxim91136/dreierlabs` unter `post/projekte/beweislage.md`. Vor jeder Änderung lesen; sie gelten zusätzlich.

## Das Projekt

**Beweislage** stellt Behauptungen auf den Prüfstand. Start: die sieben Millennium-Probleme der Mathematik. Später können weitere Themen dazukommen.

**Regeln zuerst, dann rechnen.** Es ist ein Labor und ein Experiment. Niemand erwartet, dass hier ein Millennium-Problem gelöst wird; versucht wird es trotzdem, sauber und ehrlich.

### Drei Spuren

1. **Prüfen und verständlich machen.** Je Problem der Stand, getrennt nach vier Stufen: *behauptet*, *formal geprüft* (maschinell, etwa Lean), *von Menschen verstanden* (begutachtet, veröffentlicht), *von Clay anerkannt*. Jede Angabe mit Quelle und Datum. Dazu Werkzeuge, die große Maschinenbeweise nachvollziehbar machen.
2. **P gegen NP.** Kleine, vorher festgelegte Rechenexperimente.
3. **Birch und Swinnerton-Dyer.** Kleine, vorher festgelegte Rechenexperimente auf offenen Daten (LMFDB).

Reihenfolge: zuerst Spur 1, sie ist die Grundlage. Dann je ein kleines Experiment für Spur 2 und 3.

### Grundsätze (fest)

- **Erst festlegen, dann rechnen.** Vor jedem Experiment steht in `REGELN.md`, was gemessen wird und was als Fund gilt. Änderungen nur mit neuer Regelversion, Datum und Begründung.
- **Lieber eine Lücke als eine Schätzung.** Jede Zahl und jede Tatsachenbehauptung braucht Quelle und Stand. Ungeprüftes steht als ungeprüft da.
- **Nichts als Beweis ausgeben, was keiner ist.** Ein Rechenergebnis ist ein Indiz, kein Beweis. Die vier Stufen werden nie vermischt.
- **Unabhängig.** Die Seite ist kein Angebot des Clay Mathematics Institute und sagt das auch.
- **Der Stand ändert sich schnell** (mehrere Lösungsansprüche allein 2026). Vor jeder Aussage zum Stand neu nachsehen, nicht aus dem Gedächtnis schreiben.
- Keine Daten über Besucher: kein Tracking, keine Cookies, kein Konto.
- Nichts Fremdes kopieren. Daten nur aus Quellen, deren Bedingungen es erlauben.

### Gestaltung

Noir-Ermittlerbüro: dunkel, Schreibtischlampe, Fallakten, Pinnwand. Jedes Problem ist eine Akte mit Indizien, Zeugen (Quellen) und einem Stempel für den Stand. Drei Rollen: Ermittler, Archivar, Lehrling.

Es ist eine **eigene Welt mit eigenen Figuren**. Keine Namen, Symbole, Kostüme oder Schauplätze aus fremden Comics, Filmen oder Serien.

### Technik

- Statische Seite in `site/`, ausgeliefert über Cloudflare Pages mit Worker. Vorerst ohne eigene Domain.
- Strenge CSP (`script-src 'self'`), keine Inline-Skripte, keine fremden Skripte.
- Deutsch zuerst, Englisch als zweite Sprache.
- Tests gehören dazu und laufen vor jedem Push. Handy (390 px) und Desktop prüfen.
- Rechenexperimente liegen getrennt von der Seite (`labor/`), mit festem Zufallswert und Protokoll, damit jedes Ergebnis nachrechenbar ist.
