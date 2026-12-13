// Auffindbarkeit: llms.txt, JSON-LD, Feed „Was ist neu“, Kurzantwort je Akte (Regeln, Abschnitt 5).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { akten, geprueft } from "../daten/akten.mjs";
import { antworten } from "../daten/antworten.mjs";
import { stempel, T, X, neu, neuZiel, BASIS, fest, datum } from "../bau/bau.mjs";

const site = join(dirname(fileURLToPath(import.meta.url)), "..", "site");
const heute = new Date().toISOString().slice(0, 10);
const alle = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? alle(p) : [p]; });
const seiten = alle(site).filter((f) => f.endsWith(".html") && !f.endsWith("404.html"));
const lies = (p) => readFileSync(join(site, p), "utf8");
const dekodiere = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

test("llms.txt: Aufbau nach llmstxt.org, jede Akte in beiden Sprachen mit Stempel und Kurzantwort", () => {
  const s = lies("llms.txt");
  assert.match(s, /^# Beweislage\.com\n\n> /);
  assert.match(s, /Clay Mathematics Institute/);
  for (const a of akten) for (const t of [T.de, T.en]) {
    const url = fest(t.pfad.pre + t.pfad.akte(a.slug));
    assert.ok(s.includes(`](${url}) – ${X[t.lang].kurzStempel}: ${t.stempel[stempel(a)]}. ${antworten[a.slug].text[t.lang]}`), `${a.slug} ${t.lang}`);
  }
  assert.ok(s.includes(fest("feed.xml")) && s.includes(BASIS + "/sitemap.xml"));
  assert.doesNotMatch(s, /undefined|\[object Object\]/);
  assert.match(lies("_headers"), /\/llms\.txt\n\s+Content-Type: text\/plain; charset=utf-8/);
});

test("JSON-LD: jede Seite hat gültige Datenblöcke, die Adresse stimmt mit canonical überein", () => {
  for (const f of seiten) {
    const s = readFileSync(f, "utf8");
    const bloecke = [...s.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    assert.ok(bloecke.length >= 1, f);
    for (const b of bloecke) assert.equal(b["@context"], "https://schema.org", f);
    const canon = /<link rel="canonical" href="([^"]+)">/.exec(s)[1];
    const seite = bloecke.find((b) => b["@type"] === "WebPage");
    assert.equal(seite.url, canon, f);
    assert.ok(["de", "en"].includes(seite.inLanguage), f);
  }
  // Startseite: WebSite; Akten: Frage und Antwort stehen auch sichtbar auf der Seite
  const start = [...lies("index.html").matchAll(/ld\+json">([^]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  assert.ok(start.some((b) => b["@type"] === "WebSite" && b.url === BASIS + "/"));
  for (const a of akten) for (const t of [T.de, T.en]) {
    const s = lies(join(t.pfad.pre, t.pfad.akte(a.slug)));
    const faq = [...s.matchAll(/ld\+json">([^]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).find((b) => b["@type"] === "FAQPage");
    const q = faq.mainEntity[0];
    assert.equal(q.name, antworten[a.slug].frage[t.lang]);
    assert.equal(q.acceptedAnswer.text, antworten[a.slug].text[t.lang]);
    assert.ok(dekodiere(s).includes(q.name) && dekodiere(s).includes(q.acceptedAnswer.text), `${a.slug} ${t.lang}: Frage und Antwort nicht sichtbar`);
  }
});

test("Kurzantwort: jede Akte, beide Sprachen, Stempel und Datum aus den Daten", () => {
  assert.deepEqual(Object.keys(antworten).sort(), akten.map((a) => a.slug).sort());
  for (const a of akten) for (const t of [T.de, T.en]) {
    const k = antworten[a.slug];
    assert.ok(k.frage[t.lang].endsWith("?"), `${a.slug} ${t.lang}: Frage`);
    assert.ok(k.text[t.lang].length > 80 && k.text[t.lang].length < 700, `${a.slug} ${t.lang}: Länge`);
    assert.match(k.text[t.lang], /[.]$/);
    const s = dekodiere(lies(join(t.pfad.pre, t.pfad.akte(a.slug))));
    const block = /<section class="kurzantwort"[^]*?<\/section>/.exec(s)[0];
    assert.ok(block.includes(k.text[t.lang]), `${a.slug} ${t.lang}`);
    assert.ok(block.includes(`<b>${t.stempel[stempel(a)]}</b>`), `${a.slug} ${t.lang}: Stempel`);
    assert.ok(block.includes(t.aktenSeite.stand(datum(a.geprueft || geprueft, t.lang))), `${a.slug} ${t.lang}: Datum`);
    assert.ok(s.indexOf('class="kurzantwort"') < s.indexOf('class="spalten"'), "Kurzantwort steht oben");
  }
  // Ein klares Ja nur beim anerkannten Fall, sonst „Nein“ oder „Anerkannt ist das noch nicht“/„Not recognised yet“.
  for (const a of akten) {
    const d = antworten[a.slug].text.de, e = antworten[a.slug].text.en;
    if (stempel(a) === "anerkannt") assert.ok(/^Ja\./.test(d) && /^Yes\./.test(e), a.slug);
    else { assert.match(d, /^(Nein\.|Anerkannt ist das noch nicht\.)/, a.slug); assert.match(e, /^(No\.|Not recognised yet\.)/, a.slug); }
  }
});

test("Was ist neu: Datei geordnet, beide Sprachen, Ziele und Daten stimmen", () => {
  assert.ok(neu.length >= 5);
  const ids = new Set();
  for (const e of neu) {
    assert.match(e.id, /^[a-z0-9-]+$/); assert.ok(!ids.has(e.id), "Kennung doppelt: " + e.id); ids.add(e.id);
    assert.match(e.datum, /^\d{4}-\d{2}-\d{2}$/); assert.ok(e.datum <= heute, `${e.id}: Datum liegt in der Zukunft`);
    for (const t of [T.de, T.en]) {
      assert.ok(e.titel[t.lang] && e.satz[t.lang], `${e.id}: ${t.lang}`);
      const ziel = neuZiel(e.link, t);
      assert.ok(ziel && existsSync(join(site, t.pfad.pre, ziel)), `${e.id}: Ziel ${e.link} fehlt`);
    }
  }
  assert.deepEqual(neu.map((e) => e.datum), neu.map((e) => e.datum).sort().reverse());
});

test("Feed: Atom je Sprache, alle Einträge, Selbstlink, Ziele in der Sitemap, Einblendung auf allen Seiten", () => {
  const karte = lies("sitemap.xml");
  for (const t of [T.de, T.en]) {
    const f = lies(t.pfad.pre + "feed.xml");
    assert.match(f, /^<\?xml version="1.0" encoding="utf-8"\?>\n<feed xmlns="http:\/\/www\.w3\.org\/2005\/Atom" xml:lang="(de|en)">/);
    assert.ok(f.includes(`<link rel="self" type="application/atom+xml" href="${fest(t.pfad.pre + "feed.xml")}"/>`));
    assert.equal((f.match(/<entry>/g) || []).length, neu.length);
    assert.ok(f.includes(`<updated>${neu[0].datum}T00:00:00Z</updated>`));
    for (const e of neu) {
      const ziel = fest(t.pfad.pre + neuZiel(e.link, t));
      assert.ok(f.includes(`<id>tag:beweislage.com,${e.datum}:${e.id}</id>`) && f.includes(`href="${ziel}"/>`), e.id);
      assert.ok(karte.includes(`<loc>${ziel}</loc>`), `${e.id}: Ziel nicht in der Sitemap`);
    }
    assert.doesNotMatch(f, /undefined|\[object Object\]|<script/);
  }
  for (const f of seiten) {
    const s = readFileSync(f, "utf8");
    assert.match(s, /<link rel="alternate" type="application\/atom\+xml" href="(\.\.\/)*(en\/)?feed\.xml"/, f);
    assert.ok(existsSync(join(dirname(f), /type="application\/atom\+xml" href="([^"]+)"/.exec(s)[1])), f + ": Feed-Link führt ins Leere");
  }
  for (const t of [T.de, T.en]) {
    const s = lies(t.pfad.pre + t.pfad.start);
    const block = /<section class="neu"[^]*?<\/section>/.exec(s)[0];
    assert.equal((block.match(/<li>/g) || []).length, 5, "genau die letzten fünf");
    for (const e of neu.slice(0, 5)) assert.ok(dekodiere(block).includes(e.titel[t.lang]), e.id);
    assert.ok(!dekodiere(block).includes(neu[5]?.titel[t.lang] ?? "\u0000"));
    assert.match(block, /href="feed\.xml" type="application\/atom\+xml"/);
  }
  assert.match(lies("_headers"), /\/feed\.xml\n\s+Content-Type: application\/atom\+xml; charset=utf-8/);
});
