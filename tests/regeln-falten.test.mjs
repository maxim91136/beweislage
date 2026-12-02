import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { falte, md } from "../bau/bau.mjs";

test("Regelseite: jedes Kapitel und jeder Unterpunkt ist einklappbar, kein Text geht verloren", () => {
  const roh = md(readFileSync(new URL("../REGELN.md", import.meta.url), "utf8"));
  const { kopf, kapitel } = falte(roh);
  const n2 = (roh.match(/<h2>/g) || []).length, n3 = (roh.match(/<h3>/g) || []).length;
  assert.equal((kapitel.match(/<details class="kap">/g) || []).length, n2);
  assert.equal((kapitel.match(/<details class="sub">/g) || []).length, n3);
  const text = (h) => h.replace(/<span class="kurz">[\s\S]*?<\/span>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, "");
  assert.equal(text(kopf + kapitel), text(roh));
});

test("Regelseite: Kurzfassung steht oben, Kapitel sind zu", () => {
  const h = readFileSync(new URL("../site/regeln.html", import.meta.url), "utf8");
  assert.ok(h.indexOf('class="kern"') < h.indexOf('class="puppe"'));
  assert.ok(!/<details[^>]* open/.test(h));
});

test("Startseite: Büro-Streifen mit drei Bildern, Alt-Texten und Zahl aus den Daten", () => {
  for (const [f, wort] of [["../site/index.html", "Eine ist geschlossen."], ["../site/en/index.html", "One is closed."]]) {
    const h = readFileSync(new URL(f, import.meta.url), "utf8");
    assert.equal((h.match(/<img src="[^"]*bilder\/(inspektor|folio|epsilon)\.svg"[^>]* alt="[^"]{20,}"/g) || []).length, 3);
    assert.ok(h.includes(wort));
    assert.ok(h.indexOf('class="streifen"') < h.indexOf('class="aktenwand"'));
  }
  for (const n of ["inspektor", "folio", "epsilon"]) {
    const s = readFileSync(new URL(`../site/bilder/${n}.svg`, import.meta.url), "utf8");
    assert.ok(!/<script|href=|url\(\.\./.test(s), n);
  }
});

test("Büro-Geschichte: als erfunden gekennzeichnet; Figuren stehen in jeder Akte", () => {
  assert.ok(readFileSync(new URL("../site/buero.html", import.meta.url), "utf8").includes("sind erfunden"));
  assert.ok(readFileSync(new URL("../site/en/office.html", import.meta.url), "utf8").includes("are invented"));
  for (const f of ["../site/akte/riemann.html", "../site/en/file/riemann.html"]) {
    const h = readFileSync(new URL(f, import.meta.url), "utf8");
    assert.equal((h.match(/bilder\/kopf-(inspektor|folio|epsilon)\.svg/g) || []).length, 3, f);
  }
});

test("Labor: Ergebnis hervorgehoben, Wortlaut vollständig", async () => {
  const { versuch } = await import("../bau/bau.mjs");
  const x = "Wie viele? Festgelegt und gerechnet am 29.11.2026. Ergebnis: kein Fund. Höchstens sieben. Mehr dazu.";
  const h = versuch(x);
  assert.match(h, /class="stempel offen">Ergebnis: kein Fund</);
  for (const w of ["Wie viele?", "Festgelegt und gerechnet am 29.11.2026.", "Höchstens sieben. Mehr dazu."]) assert.ok(h.includes(w), w);
  assert.equal(versuch("Ohne Muster."), "<p>Ohne Muster.</p>");
  const l = readFileSync(new URL("../site/labor.html", import.meta.url), "utf8");
  assert.ok((l.match(/class="ergebnis"/g) || []).length >= 2);
});

test("Seitenzeichen: auf jeder Seite verlinkt, Dateien vorhanden", () => {
  for (const f of ["favicon.svg", "favicon.ico", "apple-touch-icon.png"]) assert.ok(readFileSync(new URL("../site/" + f, import.meta.url)).length > 100, f);
  for (const f of ["index.html", "akte/riemann.html", "en/office.html", "404.html"]) assert.ok(readFileSync(new URL("../site/" + f, import.meta.url), "utf8").match(/rel="icon" href="(\.\.\/)*\/?favicon\.svg"/), f);
});

test("Vorschau beim Teilen: Bild 1200x630 vorhanden, auf Startseiten verlinkt (Akten haben eigene Bilder, siehe pruefen.test.mjs)", () => {
  const b = readFileSync(new URL("../site/og.png", import.meta.url));
  assert.equal(b.readUInt32BE(16), 1200); assert.equal(b.readUInt32BE(20), 630);
  for (const f of ["index.html", "en/index.html"]) {
    const h = readFileSync(new URL("../site/" + f, import.meta.url), "utf8");
    assert.ok(h.includes('property="og:image" content="https://beweislage.com/og.png"'), f);
    assert.ok(h.includes('name="twitter:card" content="summary_large_image"'), f);
  }
});

test("Vorschau beim Teilen: Labor-Seite hat das Fund-Bild (1200x630), Stempel stimmt mit der Akte", () => {
  for (const [f, l] of [["labor.html", "de"], ["en/lab.html", "en"]]) {
    const h = readFileSync(new URL("../site/" + f, import.meta.url), "utf8");
    assert.ok(h.includes(`property="og:image" content="https://beweislage.com/og/${l}/fund.jpg"`), f);
    const b = readFileSync(new URL(`../site/og/${l}/fund.jpg`, import.meta.url));
    assert.ok(b.length > 20000 && b.length < 400000, f);
    assert.ok(readFileSync(new URL("../site/bilder/labor.jpg", import.meta.url)).length < 300000);
  }
  const stand = JSON.parse(readFileSync(new URL("../bau/statisch/og/stand.json", import.meta.url), "utf8"));
  assert.equal(stand.fund, "behauptet");
});

test("Anhören: englische Akten spielen die englische Folge, deutsche die deutsche; Dateien vorhanden und klein", () => {
  for (const s of ["riemann", "navier-stokes", "yang-mills", "p-gegen-np", "birch-swinnerton-dyer", "hodge", "poincare"]) {
    const en = readFileSync(new URL(`../site/en/file/${s}.html`, import.meta.url), "utf8");
    const de = readFileSync(new URL(`../site/akte/${s}.html`, import.meta.url), "utf8");
    assert.ok(en.includes(`src="../../ton/en/${s}.m4a"`), s);
    assert.ok(!en.includes("two voices, in German"), s);
    assert.ok(!de.includes("ton/en/"), s);
    const b = readFileSync(new URL(`../site/ton/en/${s}.m4a`, import.meta.url));
    assert.ok(b.length > 1000000 && b.length < 3500000, s);
  }
});

test("Anhören: englische Akten haben einen englischen Lesetext ohne Aufnahme-Anweisungen", () => {
  for (const s of ["riemann", "navier-stokes", "yang-mills", "p-gegen-np", "birch-swinnerton-dyer", "hodge", "poincare"]) {
    const en = readFileSync(new URL(`../site/en/file/${s}.html`, import.meta.url), "utf8");
    const box = en.slice(en.indexOf('<section class="ton"'), en.indexOf("</section>", en.indexOf('<section class="ton"')));
    assert.ok(box.includes('<div lang="en">'), s);
    assert.ok(box.includes("background text for this episode"), s);
    assert.ok(!/Instructions|binding|imagine|starts word for word/i.test(box), s);
  }
  const de = readFileSync(new URL("../site/akte/hodge.html", import.meta.url), "utf8");
  assert.ok(de.includes('<div lang="de">') && !de.includes("background text"));
});

test("Labor: der Fund aus S3/S3K steht auf der Labor-Seite, mit Stempel behauptet; Einleitung nennt den Fund", () => {
  for (const [f, wort, kopf] of [["labor.html", "Ergebnis: Fund", "sechs Bits zählen"], ["en/lab.html", "Result: finding", "counting six bits"]]) {
    const h = readFileSync(new URL("../site/" + f, import.meta.url), "utf8");
    assert.ok(h.includes(kopf), f);
    assert.ok(h.includes(`class="stempel behauptet">${wort}`), f);
    assert.ok(!/kein Fund\.<\/p>|no finding\.<\/p>/.test(h.slice(0, h.indexOf('class="versuch"'))), f + ": Einleitung veraltet");
  }
});
