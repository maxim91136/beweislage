# AWS EC2 Labor-Pult

Kleine Steuerseite für die Rechenläufe auf AWS (Brief #81). Eigener Cloudflare-Worker `beweislage-pult`, nicht Teil von Beweislage.com, nicht verlinkt.

- **Spricht nur mit GitHub, nie mit AWS:** liest `status.json` (Zweig `labor-status`) und die Läufe von `aws-start`, stößt `aws-start`, `aws-stopp`, `aws-status` an und bestätigt die wartende Freigabe in der Umgebung `aws-labor`.
- **Zugang:** nur über Cloudflare Access (nur Steve). Der Worker prüft das Access-Token selbst und bleibt zu, solange `ACCESS_TEAM` und `ACCESS_AUD` fehlen.
- **Geheimnis:** `GITHUB_TOKEN` als Secret im Worker: fein begrenztes Token nur für `maxim91136/beweislage` mit *Actions: Read and write*, *Deployments: Read and write*, *Contents: Read-only*. Liegt nie im Repo.
- **Seite:** strenge CSP, kein fremdes Skript, keine Cookies, nichts gespeichert.
- **Aktualisieren:** am Seitenanfang nach unten ziehen und loslassen lädt die Seite neu (Stand und neue Fassung des Pults). Die Seite wird nicht zwischengespeichert (`no-store`).

Tests: `tests/pult.test.mjs` (Zugang, Eingaben, Freigabe nur für `aws-labor`).
