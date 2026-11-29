# Entscheidungen

Getroffen von DL 17 am 29.11.2026, nachdem Steve die Entscheidungen übertragen hat.

1. **Gestaltung:** Der finale Entwurf liegt in `entwurf/final/`. Er nimmt die Welt aus Variante A (Schreibtisch im Lampenlicht, Akte als Papier) und das Register aus Variante C (alle sieben Akten und alle vier Fragen auf einen Blick). Die Pinnwand aus Variante B bleibt als Idee für spätere Ansichten. Die drei Vorstudien liegen in `entwurf/gestaltung/`.
2. **Worte statt Punkte:** Die Werte der Stufen stehen als Wort da (ja, Teilfall, laut Autoren, nicht belegt, nein). Das braucht keine Legende und funktioniert ohne Farbe.
3. **Schriften:** Bodoni Moda für Überschriften, Courier Prime für Aktentext. Beide OFL 1.1, lokal eingebunden, keine fremden Server.
4. **Figuren:** der Ermittler, die Archivarin, der Lehrling. Eigene Figuren, bewusst ohne Namen und ohne Bild, bis es eine eigene Bildsprache gibt.
5. **Unabhängige Prüfung:** Ein von den Autoren berufenes Gremium zählt nicht (REGELN 1.1). Yang–Mills steht bei „Formal geprüft“ deshalb auf „laut Autoren“.
6. **Daten für Spur 3:** Keine LMFDB-Daten übernehmen, solange die Bedingungen nicht belegt sind. Das Labor erzeugt die Kurven selbst.
8. **Domain:** Steve kauft die .com-Adresse. Eine Domain reicht.
9. **Bau:** Die Seite wird aus `daten/akten.mjs` erzeugt (`npm run bau`) und liegt fertig in `site/`. Ein Skript gibt es nur für den Hinweis „kann veraltet sein“. Die Kopfzeilen mit CSP stehen in `site/_headers`; einen Worker gibt es noch nicht, den richtet Steve mit Cloudflare ein.
7. **Repo:** Regeln und Entwürfe liegen auf `main`. Seit dem 29.11.2026 liegt auch die Seite in `site/`.

Nicht entschieden, weil es Steves Ja braucht: Cloudflare, Domain, Konten, Geld.
