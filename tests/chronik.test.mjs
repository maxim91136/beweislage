// Chronik „Der rote Faden“ und „Stimmt die Schlagzeile?“: nur Angaben aus den Akten, jede Nadel führt zu ihrem Eintrag.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { akten } from "../daten/akten.mjs";
import { ereignisse, nadeln, gebuendelt, eigene, ABSTAND } from "../bau/chronik.mjs";
import { T, stempel } from "../bau/bau.mjs";

const lies = (t, pfad) => readFileSync(new URL(`../site/${t.pfad.pre}${pfad}`, import.meta.url), "utf8");

test("Chronik: jeder Eintrag aus jedem Verlauf steht genau einmal da, das Neueste zuerst", () => {
  const alle = ereignisse();
  assert.equal(alle.length, akten.reduce((n, a) => n + a.verlauf.length, 0));
  assert.deepEqual(alle.map((e) => e.datum), alle.map((e) => e.datum).sort().reverse());
  for (const t of [T.de, T.en]) {
    const liste = lies(t, t.pfad.chronik).split('<ol class="tage">').slice(1).join("");
    assert.equal((liste.match(/<li( class="eigen")?><a href=/g) || []).length, alle.length, t.lang);
  }
});

test("Chronik: jede Nadel hat ein Ziel auf der Seite und liegt im Bild", () => {
  for (const t of [T.de, T.en]) {
    const s = lies(t, t.pfad.chronik);
    assert.equal((s.match(/<svg class="rotfaden/g) || []).length, 2);
    const ziele = [...s.matchAll(/<a href="#(t-[^"]+)"/g)].map((m) => m[1]);
    assert.ok(ziele.length >= 2 * akten.length);
    for (const z of ziele) assert.ok(s.includes(`<li id="${z}">`), z);
    for (const [, b, h, innen] of s.matchAll(/viewBox="0 0 (\d+) (\d+)"[^>]*>(.*?)<\/svg>/g))
      for (const [, x, y] of innen.matchAll(/class="ziel" cx="([\d.]+)" cy="([\d.]+)"/g)) assert.ok(x >= 10 && x <= b - 10 && y >= 10 && y <= h - 10, `${x} ${y}`);
  }
});

test("Chronik: Nadeln stehen weit genug auseinander und kein Eintrag geht beim Bündeln verloren", () => {
  const summe = (l) => l.reduce((n, x) => n + x.zahl, 0);
  for (const jeTag of [3, 5, 7, 20]) {
    const b = gebuendelt(jeTag);
    assert.equal(summe(b), summe(nadeln()));
    for (let i = 1; i < b.length; i++) if (b[i].akte === b[i - 1].akte) assert.ok(b[i].ort - b[i - 1].ort >= ABSTAND);
  }
});

test("Chronik: Änderungen des Büros werden als solche erkannt", () => {
  assert.ok(eigene("Stufe 3 von „nein“ auf „in Arbeit“"));
  assert.ok(!eigene("Clay ändert die Problemseite"));
  for (const e of ereignisse()) assert.equal(eigene(e.de), eigene(e.en), e.de);
});

test("Schlagzeilen: fünf Sätze, Stempel aus den Daten, beide Sprachen gleich aufgebaut", () => {
  assert.deepEqual(T.de.schlagzeilen.liste.map((x) => x[0]), T.en.schlagzeilen.liste.map((x) => x[0]));
  for (const t of [T.de, T.en]) {
    const s = lies(t, t.pfad.start), teil = s.slice(s.indexOf('<section class="schlagzeilen"'), s.indexOf("</section>", s.indexOf('<section class="schlagzeilen"')));
    const stuecke = teil.split("<details>").slice(1);
    assert.equal(stuecke.length, 5);
    t.schlagzeilen.liste.forEach(([slug], i) => assert.ok(stuecke[i].includes(`class="stempel ${stempel(akten.find((a) => a.slug === slug))}"`), slug));
  }
});

// Die Sätze zu den Schlagzeilen sind von Hand geschrieben. Ändert sich eine Antwort in der Akte, erinnert dieser Test daran, sie neu zu lesen.
test("Schlagzeilen: Texte passen zum Stand, zu dem sie geschrieben wurden (22.12.2026)", () => {
  const stand = Object.fromEntries(T.de.schlagzeilen.liste.map(([slug]) => [slug, akten.find((a) => a.slug === slug).stufen.map((s) => s.wert).join(" ")]));
  assert.deepEqual(stand, {
    riemann: "ja ja arbeit nein", "birch-swinnerton-dyer": "ja ja nein nein", "p-gegen-np": "nein nein nein nein",
    "yang-mills": "teil autoren nein nein", poincare: "ja autoren ja ja",
  }, "Antwort geändert: Schlagzeilen in bau/bau.mjs (DE und EN) prüfen, dann diesen Stand anpassen");
});
