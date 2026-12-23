import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { akten, quellen, geprueft } from "../daten/akten.mjs";
import { stempel, T, md, qdatum, qkurz, BASIS, fest } from "../bau/bau.mjs";

const site = join(dirname(fileURLToPath(import.meta.url)), "..", "site");
const WERTE = ["ja", "teil", "autoren", "arbeit", "nein", "unbelegt"];
const heute = new Date().toISOString().slice(0, 10);
const alle = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? alle(p) : [p]; });
const html = alle(site).filter((f) => f.endsWith(".html"));

test("sieben Akten, je vier Stufen mit Wert, Text und Quelle", () => {
  assert.equal(akten.length, 7);
  for (const a of akten) {
    assert.equal(a.stufen.length, 4, a.slug);
    a.stufen.forEach((s, i) => {
      assert.ok(WERTE.includes(s.wert), `${a.slug} Stufe ${i + 1}: Wert`);
      assert.ok(s.de && s.en, `${a.slug} Stufe ${i + 1}: Text in beiden Sprachen`);
      assert.ok(s.q.length > 0, `${a.slug} Stufe ${i + 1}: keine Quelle`);
      s.q.forEach((id) => assert.ok(quellen[id], `${a.slug}: Quelle ${id} fehlt`));
    });
    for (const k of ["titel", "herkunft", "lehrling", "anspruch", "offen"]) assert.ok(a[k].de && a[k].en, `${a.slug}: ${k}`);
  }
});

test("Werte nur dort, wo die Regeln sie erlauben", () => {
  for (const a of akten) a.stufen.forEach((s, i) => {
    if (s.wert === "autoren") assert.equal(i, 1, `${a.slug}: „laut Autoren“ nur bei Stufe 2`);
    if (s.wert === "arbeit") assert.equal(i, 2, `${a.slug}: „in Arbeit“ nur bei Stufe 3`);
    if (s.aussage) assert.equal(i, 1, `${a.slug}: Merker „Aussage geprüft“ nur bei Stufe 2`);
  });
});

test("ja oder Teilfall nur mit erster Hand oder zwei unabhängigen Quellen", () => {
  for (const a of akten) a.stufen.forEach((s, i) => {
    if (s.wert !== "ja" && s.wert !== "teil") return;
    const erste = s.q.some((id) => quellen[id].art !== "sekundaer");
    assert.ok(erste || s.q.length >= 2, `${a.slug} Stufe ${i + 1}: braucht erste Hand oder zwei Quellen`);
  });
});

test("jede Quelle hat Name, Art, Datum und https-Adresse", () => {
  for (const [id, q] of Object.entries(quellen)) {
    assert.ok(q.name && q.datum, id);
    assert.ok(["primaer", "fach", "sekundaer"].includes(q.art), id);
    assert.match(q.url, /^https:\/\//, id);
  }
});

test("kein Datum liegt in der Zukunft", () => {
  assert.ok(geprueft <= heute);
  for (const a of akten) {
    if (a.geprueft) assert.ok(a.geprueft >= geprueft && a.geprueft <= heute, `${a.slug}: geprüft am`);
    for (const s of a.stufen) if (s.datum) assert.ok(s.datum <= heute, `${a.slug}: ${s.datum}`);
    for (const [d] of a.verlauf) assert.ok(d <= heute, `${a.slug}: ${d}`);
  }
});

test("Stempel folgt mechanisch aus den Stufen", () => {
  const soll = { riemann: "behauptet", "navier-stokes": "behauptet", "yang-mills": "offen", "p-gegen-np": "offen", "birch-swinnerton-dyer": "behauptet", hodge: "offen", poincare: "anerkannt" };
  for (const a of akten) assert.equal(stempel(a), soll[a.slug], a.slug);
  for (const a of akten) if (stempel(a) === "anerkannt") assert.equal(a.stufen[3].wert, "ja");
});

test("alle Seiten gebaut, in beiden Sprachen", () => {
  for (const a of akten) { assert.ok(existsSync(join(site, "akte", a.slug + ".html"))); assert.ok(existsSync(join(site, "en", "file", a.slug + ".html"))); }
  for (const f of ["index.html", "regeln.html", "labor.html", "buero.html", "en/office.html", "404.html", "impressum.html", "datenschutz.html", "en/index.html", "en/rules.html", "en/lab.html", "en/legal-notice.html", "en/privacy.html", "stil.css", "alt.js", "_headers"]) assert.ok(existsSync(join(site, f)), f);
});

test("jede Seite: Unabhängigkeitshinweis, Sprache, keine Inline-Skripte oder -Stile, nichts Fremdes geladen", () => {
  for (const f of html) {
    const s = readFileSync(f, "utf8");
    assert.match(s, /Clay Mathematics Institute/, f);
    assert.match(s, /kein Angebot|not a service/, f);
    assert.match(s, /<html lang="(de|en)">/, f);
    // JSON-LD ist ein Datenblock (wird nicht ausgeführt, die CSP berührt ihn nicht) und darf inline stehen; jedes andere Inline-Skript nicht.
    assert.doesNotMatch(s, /<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>/, f + ": Inline-Skript");
    assert.doesNotMatch(s, /<style|\sstyle=|\son[a-z]+=/, f + ": Inline-Stil oder Ereignis");
    assert.doesNotMatch(s, /(\ssrc|<link rel="stylesheet"[^>]*href)="https?:/, f + ": fremde Datei geladen");
    assert.doesNotMatch(s, /undefined|\[object Object\]/, f);
  }
});

test("interne Verweise führen zu vorhandenen Dateien", () => {
  for (const f of html) {
    if (f.endsWith("404.html")) continue;
    const s = readFileSync(f, "utf8");
    for (const m of s.matchAll(/(?:href|src)="([^"#]+)"/g)) {
      if (/^(https?|mailto):/.test(m[1])) continue; // feste Adressen und Quellen
      assert.ok(existsSync(resolve(dirname(f), m[1])), `${f} -> ${m[1]}`);
    }
  }
});

test("jede Aktenseite zeigt alle vier Fragen, das Prüfdatum und verweist auf ihre Übersetzung", () => {
  for (const a of akten) for (const t of [T.de, T.en]) {
    const s = readFileSync(join(site, t.pfad.pre, t.pfad.akte(a.slug)), "utf8");
    for (const f of t.fragen) assert.ok(s.includes(`<h3>${f}</h3>`), `${a.slug} ${t.lang}: ${f}`);
    assert.ok(s.includes(`data-geprueft="${a.geprueft || geprueft}"`));
    assert.match(s, /hreflang="(de|en)"/);
  }
});

test("Kopfzeilen: strenge CSP ohne unsafe-inline", () => {
  const h = readFileSync(join(site, "_headers"), "utf8");
  assert.match(h, /script-src 'self'/); assert.doesNotMatch(h, /unsafe/);
});

test("Regeln-Umsetzer: Tabelle, Liste, fett", () => {
  const h = md("# A\n\n| x | y |\n|---|---|\n| 1 | **2** |\n\n- eins\n- zwei\n");
  assert.match(h, /<h1>A<\/h1>/); assert.match(h, /<td><b>2<\/b><\/td>/); assert.match(h, /<li>zwei<\/li>/);
});

test("englische Seiten enthalten keine deutschen Datumswörter in den Quellen", () => {
  assert.equal(qdatum("geändert 24.11.2026", "en"), "edited 24 Nov 2026");
  assert.equal(qdatum("23./24.11.2026", "en"), "23/24 Nov 2026");
  for (const q of Object.values(quellen)) assert.doesNotMatch(qdatum(q.datum, "en"), /abgerufen|geändert|ergänzt|Stand|Oktober|\d\.\d{2}\.\d{4}/);
});

test("feste Adressen: canonical und beide Sprachfassungen auf jeder Seite, Sitemap vollständig", () => {
  assert.equal(fest("index.html"), BASIS + "/");
  assert.equal(fest("en/file/riemann.html"), BASIS + "/en/file/riemann");
  const karte = readFileSync(join(site, "sitemap.xml"), "utf8");
  assert.equal((karte.match(/<loc>/g) || []).length, 2 * (akten.length + 8));
  for (const f of html) {
    if (f.endsWith("404.html")) continue;
    const s = readFileSync(f, "utf8");
    const c = /<link rel="canonical" href="([^"]+)">/.exec(s);
    assert.ok(c && c[1].startsWith(BASIS + "/") && !c[1].endsWith(".html"), f);
    assert.ok(karte.includes(`<loc>${c[1]}</loc>`), f + ": fehlt in der Sitemap");
    assert.match(s, /hreflang="de" href="https:\/\/beweislage\.com\//); assert.match(s, /hreflang="en" href="https:\/\/beweislage\.com\/en\//);
  }
  assert.match(readFileSync(join(site, "robots.txt"), "utf8"), /Sitemap: https:\/\/beweislage\.com\/sitemap\.xml/);
});

test("robots.txt heißt KI-Crawler ausdrücklich willkommen", () => {
  const r = readFileSync(join(site, "robots.txt"), "utf8");
  for (const a of ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot"])
    assert.match(r, new RegExp(`User-agent: ${a}\\n`));
  assert.doesNotMatch(r, /Disallow:\s*\S/);
});

test("Kopfzeilen: HSTS ohne preload, Permissions-Policy vorhanden", () => {
  const h = readFileSync(join(site, "_headers"), "utf8");
  assert.match(h, /Strict-Transport-Security: max-age=31536000\n/);
  assert.doesNotMatch(h, /preload|includeSubDomains/);
  assert.match(h, /Permissions-Policy: /);
});

test("Impressum und Datenschutz: von jeder Seite verlinkt, mit Anschrift und Kontakt", () => {
  for (const f of html) { const s = readFileSync(f, "utf8"); assert.match(s, /href="[^"]*(impressum|legal-notice)(\.html)?"/, f); assert.match(s, /href="[^"]*(datenschutz|privacy)(\.html)?"/, f); }
  for (const f of ["impressum.html", "en/legal-notice.html"]) { const s = readFileSync(join(site, f), "utf8"); assert.match(s, /Steve Dreier/); assert.match(s, /87463 Dietmannsried/); assert.match(s, /mailto:kontakt@beweislage\.com/); assert.match(s, /§ 5 DDG|Section 5 DDG/); }
  assert.match(readFileSync(join(site, "datenschutz.html"), "utf8"), /keine Cookies/);
});

test("Labor P1: Ergebnis stimmt mit der festgelegten Vergleichstabelle, jeder Schaltkreis rechnet richtig", () => {
  const e = JSON.parse(readFileSync(join(site, "..", "labor", "p1", "ergebnis.json"), "utf8"));
  const knuth = { 0: [2, 10], 1: [2, 60], 2: [5, 456], 3: [20, 2474], 4: [34, 10624], 5: [75, 24184], 6: [72, 25008], 7: [12, 2720] };
  for (const [k, [kl, fu]] of Object.entries(knuth)) assert.deepEqual([e.tabelle[k].klassen, e.tabelle[k].funktionen], [kl, fu], "Gatter " + k);
  assert.equal(Object.keys(e.tabelle).length, 8);
  assert.equal(e.akten.length, 222);
  for (const a of e.akten) {
    if (a.gatter === 0) continue;
    assert.equal(a.schaltkreis.length, a.gatter);
    let f = 0;
    for (let z = 0; z < 16; z++) {
      const w = [0, 1, 2, 3].map((i) => (z >> i) & 1);
      for (const [j, l, t] of a.schaltkreis) { assert.ok(j < l && l < w.length); w.push(t[2 * w[j] + w[l]]); }
      f |= w[w.length - 1] << z;
    }
    assert.equal(f, parseInt(a.vertreter, 16), a.vertreter);
  }
});

test("Labor B1: kein möglicher Fund, Kontrollkurve liefert 4, Zahlen passen zum Protokoll", () => {
  const e = JSON.parse(readFileSync(join(site, "..", "labor", "b1", "ergebnis.json"), "utf8"));
  assert.equal(e.kurven_in_familie, 22902);
  assert.equal(e.moegliche_funde.length, 0);
  assert.equal(e.kontrolle.n, 4);
  assert.deepEqual(e.werte, { "Rang 0, S = 1": 7604, "Rang 0, S = 4": 132, "Rang 0, S = 9": 23, "Rang 1, S = 1": 11634, "Rang 1, S = 4": 2 });
  assert.deepEqual(e.ungeprueft, { "Rang ab 2": 3508 });
  for (const z of e.zeilen) if (z.n !== undefined) { assert.ok(Math.abs(z.S38 - z.n) < 1e-8 && Math.abs(z.S77 - z.n) < 1e-8); assert.equal(Math.sqrt(z.n) % 1, 0); }
});

test("Labor B2: kein möglicher Fund, alle Abweichungen unter der festgelegten Toleranz", () => {
  const e = JSON.parse(readFileSync(join(site, "..", "labor", "b2", "ergebnis.json"), "utf8"));
  assert.equal(e.kurven, 7759);
  assert.equal(e.moegliche_funde.length, 0);
  for (const z of e.zeilen) assert.ok(z.abweichung < 1e-9, JSON.stringify(z.kurve));
});

test("Labor P3: alle 879 Beweisprotokolle angenommen, Zahl passt zu P1", () => {
  const e = JSON.parse(readFileSync(join(site, "..", "labor", "p3", "zusammenfassung.json"), "utf8"));
  const p1 = JSON.parse(readFileSync(join(site, "..", "labor", "p1", "ergebnis.json"), "utf8"));
  assert.equal(e.faelle, p1.neins_doppelt_bestaetigt);
  assert.deepEqual(e.urteile, { angenommen: 879 });
});

test("Labor P4: vollständige Suche trifft die Tabelle aus P1", () => {
  const e = JSON.parse(readFileSync(join(site, "..", "labor", "p4", "ergebnis.json"), "utf8"));
  const p1 = JSON.parse(readFileSync(join(site, "..", "labor", "p1", "ergebnis.json"), "utf8"));
  for (let k = 0; k <= 6; k++) assert.equal(e.funktionen[k], p1.tabelle[k].funktionen, "Gatter " + k);
  assert.equal(e.nicht_erreicht, p1.tabelle[7].funktionen);
  assert.equal(e.nicht_erreicht, 2720);
});

test("Labor B4: alle Kurven bestehen, Führer und S passen zu B1", () => {
  const e = JSON.parse(readFileSync(join(site, "..", "labor", "b4", "ergebnis.json"), "utf8"));
  assert.equal(e.kurven, 7759); assert.equal(e.bestanden, 7759); assert.equal(e.moegliche_funde.length, 0);
  assert.deepEqual(e.werte, { "S = 1": 7604, "S = 4": 132, "S = 9": 23 });
  for (const z of e.zeilen) { assert.ok(z.abw_c < 1e-9 && z.abw_S < 1e-8, JSON.stringify(z.kurve)); assert.ok(Number.isInteger(z.fuehrer) && z.torsion >= 1 && z.tamagawa >= 1); }
});

test("Startseite erklärt jedes Problem in einem kurzen Absatz, in beiden Sprachen", () => {
  for (const t of [T.de, T.en]) {
    const s = readFileSync(join(site, t.pfad.pre, t.pfad.start), "utf8");
    for (const a of akten) {
      const k = a.kurz[t.lang];
      assert.ok(k && k.length >= 40 && k.length <= 170, `${a.slug} ${t.lang}: Länge ${k && k.length}`);
      assert.ok(s.includes(`<span class="kurz">${k}</span>`), `${a.slug} ${t.lang}`);
    }
  }
});

test("Labor S2: 210 Teilfragen bei beiden Lösern nein, Restfrage nein, Schaltkreis mit 11 Gattern zählt richtig", () => {
  const e = JSON.parse(readFileSync(join(site, "..", "labor", "s2", "ergebnis.json"), "utf8"));
  assert.equal(e.zehn.length, 210); assert.equal(e.zehn_gefunden.length, 0);
  for (const z of e.zehn) { assert.equal(z.cadical153.antwort, "nein"); assert.equal(z.glucose4.antwort, "nein"); }
  assert.deepEqual(e.rest, { cadical153: "nein", glucose4: "nein" });
  assert.equal(e.elf.schaltkreis.length, 11);
  for (let z = 0; z < 32; z++) {
    const w = [0, 1, 2, 3, 4].map((i) => (z >> i) & 1);
    for (const [j, l, t] of e.elf.schaltkreis) { assert.ok(j < l && l < w.length); w.push(t[2 * w[j] + w[l]]); }
    assert.equal(e.elf.ausgaenge.reduce((s, a, b) => s + (w[a] << b), 0), w.slice(0, 5).reduce((a, b) => a + b, 0));
  }
});

test("Bau ist wiederholbar: ein zweiter Bau in einen leeren Ordner ergibt genau die Dateien in site/", async () => {
  const { bauen } = await import("../bau/bau.mjs");
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const probe = mkdtempSync(join(tmpdir(), "beweislage-"));
  try {
    bauen(probe);
    const liste = (wurzel) => {
      const aus = [];
      const geh = (d) => { for (const n of readdirSync(d).sort()) { const f = join(d, n); if (statSync(f).isDirectory()) geh(f); else aus.push(f.slice(wurzel.length + 1)); } };
      geh(wurzel);
      return aus;
    };
    const a = liste(site), b = liste(probe);
    assert.deepEqual(b, a, "Dateiliste weicht ab");
    for (const f of a) assert.ok(readFileSync(join(site, f)).equals(readFileSync(join(probe, f))), `${f} weicht ab`);
  } finally { rmSync(probe, { recursive: true }); }
});

test("Labor S3: beide Durchgänge GEHT NICHT, Stand-Dateien passen zur Zusammenfassung", () => {
  const ordner = join(site, "..", "labor", "s3");
  const z = JSON.parse(readFileSync(join(ordner, "zusammenfassung-n6-k12.json"), "utf8"));
  assert.equal(z.urteil, "GEHT NICHT (beide Löser)");
  for (const d of z.durchgaenge) {
    assert.equal(d.urteil, "GEHT NICHT"); assert.equal(d.fehler, null);
    const zeilen = readFileSync(join(ordner, `stand-n6-k12-${d.loeser}.jsonl`), "utf8").trim().split("\n").map((x) => JSON.parse(x));
    const teil = zeilen.filter((e) => e.art === "teil"), rest = zeilen.filter((e) => e.art === "rest");
    assert.equal(teil.filter((e) => e.antwort === "nein").length, d.teilfragen_nein);
    assert.equal(teil.filter((e) => e.antwort === "offen").length, d.weiter_zerlegt);
    assert.equal(rest.length, d.restfragen_nein); assert.ok(rest.every((e) => e.antwort === "nein"));
    assert.ok(zeilen.every((e) => e.antwort !== "ja"));
  }
  const a = JSON.parse(readFileSync(join(ordner, "auswertung.json"), "utf8"));
  assert.ok(a.every((x) => x.anzahl_luecken === 0 && x.ueberzaehlig === 0));
});

test("Kontakt: Impressum nennt kontakt@beweislage.com, security.txt ist da und nicht abgelaufen", () => {
  for (const f of ["impressum.html", "en/legal-notice.html"]) assert.match(readFileSync(join(site, f), "utf8"), /kontakt@beweislage\.com/);
  const s = readFileSync(join(site, ".well-known", "security.txt"), "utf8");
  assert.match(s, /^Contact: mailto:kontakt@beweislage\.com$/m);
  const ab = new Date(s.match(/^Expires: (.+)$/m)[1]);
  assert.ok(ab > new Date() && ab - new Date() < 366 * 24 * 3600 * 1000 * 1.1, "Expires muss in der Zukunft und höchstens etwa ein Jahr entfernt liegen");
});

test("Vorschaubilder: jede Akte hat ihr eigenes Bild in beiden Sprachen, und der Stempel im Bild entspricht dem Stand", async () => {
  const { akten } = await import("../daten/akten.mjs");
  const { stempel } = await import("../bau/bau.mjs");
  const stand = JSON.parse(readFileSync(join(site, "og", "stand.json"), "utf8"));
  for (const a of akten) {
    assert.equal(stand[a.slug], stempel(a), `Vorschaubild von ${a.slug} zeigt einen alten Stempel: python3 bau/vorschau/vorschau.py`);
    for (const [lang, seite] of [["de", `akte/${a.slug}.html`], ["en", `en/file/${a.slug}.html`]]) {
      const bild = join(site, "og", lang, `${a.slug}.jpg`);
      assert.ok(statSync(bild).size > 30000 && statSync(bild).size < 400000, `${bild}: Größe`);
      const kopf = readFileSync(join(site, seite), "utf8");
      assert.ok(kopf.includes(`<meta property="og:image" content="https://beweislage.com/og/${lang}/${a.slug}.jpg">`), `${seite}: og:image`);
    }
  }
  assert.match(readFileSync(join(site, "impressum.html"), "utf8"), /mit Google Gemini erzeugt/);
});

test("Tatortfoto: jede Akte zeigt ihr Foto mit Zeile und KI-Hinweis, die Bilder sind klein genug", () => {
  for (const f of readdirSync(join(site, "akte"))) {
    const slug = f.replace(/\.html$/, "");
    const h = readFileSync(join(site, "akte", f), "utf8");
    const film = existsSync(join(site, "film", `${slug}.mp4`));
    if (film) {
      assert.ok(h.includes(`<figure class="tatort"><video class="lebend"`) && h.includes(`poster="../bilder/tatort/${slug}-standbild.jpg"`) && h.includes(`src="../film/${slug}.mp4"`), `${f}: Film`);
      assert.ok(!/<video[^>]*\sautoplay/.test(h), `${f}: kein autoplay, das Skript entscheidet (Bewegung reduzieren)`);
      assert.ok(statSync(join(site, "film", `${slug}.mp4`)).size < 600000, `${slug}.mp4 zu groß`);
    } else assert.ok(h.includes(`<figure class="tatort"><img src="../bilder/tatort/${slug}.jpg"`), f);
    assert.match(h, /Motiv mit KI erzeugt/);
    assert.match(readFileSync(join(site, "en", "file", f), "utf8"), /Scene generated with AI/);
    assert.ok(statSync(join(site, "bilder", "tatort", `${slug}.jpg`)).size < 200000, `${slug}.jpg zu groß`);
  }
});

test("Startseite zeigt die Fotowand: jede Akte als Karte, geschlossene getrennt, Menüpunkt Akten springt dorthin", async () => {
  const { akten } = await import("../daten/akten.mjs");
  const { stempel } = await import("../bau/bau.mjs");
  for (const [f, pre] of [["index.html", "akte/"], ["en/index.html", "file/"]]) {
    const h = readFileSync(join(site, f), "utf8");
    const w = h.slice(h.indexOf('<section class="aktenwand" id="akten"'), h.indexOf("</section>", h.indexOf('class="aktenwand"')));
    for (const a of akten) assert.ok(w.includes(`<a class="karte" href="${pre}${a.slug}.html">`), `${f}: ${a.slug}`);
    const zu = w.split("<h3>")[2] || "";
    for (const a of akten) assert.equal(zu.includes(`${pre}${a.slug}.html`), stempel(a) === "anerkannt", `${f}: ${a.slug} im falschen Abschnitt`);
    assert.match(h, /<a[^>]+href="index\.html#akten"[^>]*>(Akten|Files)<\/a>/);
    // Übersicht oben: sieben Zeilen, je vier Antworten aus den Daten und der Stempel
    const l = h.slice(h.indexOf('<section class="blatt lage"'), h.indexOf("</section>", h.indexOf('class="blatt lage"')));
    const reihen = l.split("<tbody>")[1].split("</tr>").slice(0, -1);
    assert.equal(reihen.length, akten.length);
    akten.forEach((a, i) => {
      const t = f.startsWith("en") ? T.en : T.de;
      assert.ok(reihen[i].includes(`href="${pre}${a.slug}.html"`), a.slug);
      assert.deepEqual([...reihen[i].matchAll(/<td data-f[^>]*><span class="w \w+">([^<]+)</g)].map((m) => m[1]), a.stufen.map((s) => t.wert[s.wert]), a.slug);
      assert.ok(reihen[i].includes(`class="stempel ${stempel(a)}"`), a.slug);
    });
  }
  assert.ok(!existsSync(join(site, "akten.html")) && !existsSync(join(site, "en", "files.html")));
  assert.match(readFileSync(join(site, "_redirects"), "utf8"), /^\/akten \/ 301$/m);
});

test("Labor S3K: jede Antwort geht nicht und ist von drat-trim bestätigt, Baum lückenlos", () => {
  const ordner = join(site, "..", "labor", "s3k");
  const z = JSON.parse(readFileSync(join(ordner, "zusammenfassung-n6-k12.json"), "utf8"));
  assert.equal(z.urteil, "GEHT NICHT (jede Antwort mit geprüftem Beweis)");
  assert.deepEqual(z.nicht_bestaetigt, []); assert.equal(z.fehler, null);
  const zeilen = readFileSync(join(ordner, "stand-n6-k12.jsonl"), "utf8").trim().split("\n").map((x) => JSON.parse(x));
  const nein = zeilen.filter((e) => e.antwort === "nein");
  assert.equal(nein.length, z.teilfragen_nein + z.restfragen_nein);
  assert.equal(z.beweise_bestaetigt, nein.length);
  assert.ok(nein.every((e) => e.pruefung === "VERIFIED"));
  assert.ok(zeilen.every((e) => e.antwort === "nein" || (e.antwort === "offen" && e.art === "teil")));
  const a = JSON.parse(readFileSync(join(ordner, "auswertung.json"), "utf8"));
  assert.equal(a.anzahl_luecken, 0); assert.equal(a.ueberzaehlig, 0); assert.equal(a.bestaetigt, nein.length);
});

test("Anhören ist in den Akten aufgegangen: keine eigene Seite mehr, alte Adressen leiten weiter, jede Akte hat ihre Folge", () => {
  assert.ok(!existsSync(join(site, "anhoeren.html")) && !existsSync(join(site, "en", "listen.html")));
  const r = readFileSync(join(site, "_redirects"), "utf8");
  for (const z of ["/anhoeren / 301", "/en/listen /en/ 301"]) assert.ok(r.includes(z), z);
  for (const f of html) assert.ok(!/href="[^"]*(anhoeren|listen)(\.html)?["#]/.test(readFileSync(f, "utf8")), `${f}: Verweis auf die alte Seite`);
  for (const f of readdirSync(join(site, "akte"))) assert.match(readFileSync(join(site, "akte", f), "utf8"), /<section class="ton" id="ton"/, f);
});

test("Laien-Einstieg auf der Startseite und Hinweis ohne JavaScript, beide Sprachen", () => {
  for (const [f, lang] of [["index.html", "de"], ["en/index.html", "en"]]) {
    const h = readFileSync(join(site, f), "utf8");
    for (const absatz of T[lang].laie.split("\n\n")) assert.ok(h.includes(`<p class="laie">${absatz}</p>`), `${f}: Laien-Einstieg fehlt`);
    assert.match(T[lang].laie, /Clay/, `${f}: Clay genannt`);
  }
  for (const f of html.filter((x) => !x.endsWith("404.html"))) {
    const h = readFileSync(f, "utf8");
    assert.match(h, /<noscript><p class="ohnejs">/, `${f}: <noscript>-Hinweis fehlt`);
    assert.ok(!/<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>/.test(h), `${f}: Inline-Skript`);
  }
});

test("Akten: vier Antworten oben, jede Quellennummer passt zu Madame Folios Liste, Verlauf mit dem Neuesten zuerst", () => {
  for (const a of akten) for (const t of [T.de, T.en]) {
    const s = readFileSync(join(site, t.pfad.pre, t.pfad.akte(a.slug)), "utf8");
    assert.equal((s.match(/<a href="#frage-[1-4]">/g) || []).length, 4, a.slug);
    for (const n of [1, 2, 3, 4]) assert.ok(s.includes(`<div class="stufe" id="frage-${n}">`), a.slug);
    const liste = [...s.matchAll(/<li><i>(\d+)<\/i><b><a href="([^"]+)"/g)].map((m) => [Number(m[1]), m[2]]);
    const adresse = Object.fromEntries(liste);
    const zeilen = [...s.matchAll(/<span class="quelle">(.*?)<\/span>/g)].flatMap((m) => [...m[1].matchAll(/href="([^"]+)"[^>]*>[^<]+<b>(\d+)<\/b>/g)]);
    assert.equal(zeilen.length, [...a.stufen, ...(a.neben || [])].reduce((n, x) => n + x.q.length, 0), a.slug);
    for (const [, url, n] of zeilen) assert.equal(adresse[n], url, `${a.slug}: Nummer ${n}`);
    const tage = [...s.slice(s.indexOf('<ul class="verlauf">')).matchAll(/<time datetime="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(tage.length, a.verlauf.length, a.slug);
    assert.deepEqual(tage, a.verlauf.map((v) => v[0]).reverse(), a.slug);
  }
});

test("Kurznamen der Quellen: Herausgeber oder erster Name, nie leer", () => {
  assert.equal(qkurz(quellen["lean"], "de"), "Lean FRO und Mathlib Initiative");
  assert.equal(qkurz(quellen["leiren-1"], "de"), "Z. Lei und X. Ren");
  assert.equal(qkurz(quellen["leiren-1"], "en"), "Z. Lei and X. Ren");
  assert.equal(qkurz(quellen["arxiv-poinc"], "en"), "Qin et al.");
  assert.equal(qkurz(quellen["lean-eval"], "de"), "lean-lang.org");
  for (const q of Object.values(quellen)) for (const l of ["de", "en"]) assert.ok(qkurz(q, l).length >= 3 && qkurz(q, l).length < 50, q.name);
});

test("Fotowand: jedes Foto gibt es klein und groß als WebP", () => {
  for (const f of ["index.html", "en/index.html"]) {
    const satz = [...readFileSync(join(site, f), "utf8").matchAll(/srcset="([^"]+)"/g)];
    assert.equal(satz.length, akten.length);
    for (const [, s] of satz) for (const teil of s.split(", ")) assert.ok(existsSync(resolve(dirname(join(site, f)), teil.split(" ")[0])), teil);
  }
});
