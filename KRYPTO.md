# Krypto-Inventar

Stand: 2026-12-05. Bewertung nach NIST IR 8547: AES-256 und SHA-256 gelten als quantenfest genug; RSA, ECDSA, Ed25519 und ECDH nicht. Keine Schlüsselwerte und keine Konto-IDs in dieser Datei.

| Stelle (Datei oder Dienst) | Verfahren | Zweck | quantenfest? | Plan bis 2030 |
|---|---|---|---|---|
| `pult/worker.js` (WebCrypto) | RS256 (RSASSA-PKCS1-v1_5 mit SHA-256), Prüfung des Cloudflare-Access-Tokens | Zugang zur Steuerseite | nein (RSA) | hängt von Cloudflare ab: Das Token wird von Cloudflare signiert; Umstellung folgt dem Anbieter |
| Cloudflare Access / Pages / Workers | TLS (HTTPS) und Anbieter-Signaturen | Auslieferung und Zugang | hängt vom Anbieter ab | Anbieter-Fahrplan beobachten |
| GitHub OIDC zu AWS (`.github/workflows/aws-*.yml`, `labor/cloud/vertrauen-github.json`) | Kurzlebiges OIDC-Token (JWT, von GitHub signiert, RSA) | Anmeldung ohne gespeicherte Schlüssel | nein (RSA), hängt von GitHub und AWS ab | Anbieter-Fahrplan beobachten; kein eigener Schlüssel vorhanden |
| AWS (IAM, Rechenläufe) | TLS, SigV4 (HMAC-SHA-256) | Cloud-Rechenläufe | HMAC-SHA-256 ja; TLS hängt vom Anbieter ab | Anbieter-Fahrplan beobachten |
| GitHub Secret `GITHUB_TOKEN` des Pults (Zugriffstoken) | undurchsichtiges Token, kein Verfahren | Zugriff des Pults auf GitHub | nicht zutreffend (kein Signaturverfahren) | keiner nötig |
| `.github/workflows/aws-ergebnis.yml` | SHA-256 (`SHA256SUMS`) | Prüfsummen der Laborergebnisse | ja | keiner nötig |
| GitHub (Git, HTTPS, SSH) | Anbieter-Verfahren | Code-Verwaltung | hängt vom Anbieter ab | Anbieter-Fahrplan beobachten |

**Zusammenfassung:** 7 Stellen. Nicht quantenfest (RSA): 2, beide beim Anbieter signiert (Access-Token, GitHub-OIDC), kein eigener Schlüssel. Quantenfest: 1 (SHA-256). Hängt vom Anbieter ab oder nicht zutreffend: 4. MD5, SHA-1, DES und RC4 kommen nicht vor, nichts musste sofort behoben werden. Die Seite selbst ist statisch und nutzt keine eigene Kryptografie, nur HTTPS über Cloudflare.
