// Tests für das Herunterziehen zum Aktualisieren (bau/statisch/frisch.js):
// nur in der Home-Bildschirm-App, Schwelle, eigene Gesten haben Vorrang.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

for (const ort of ["bau/statisch", "site"]) {                       // Quelle und ausgelieferte Fassung
const pfad = fileURLToPath(new URL(`../${ort}/frisch.js`, import.meta.url)), quelle = readFileSync(pfad, "utf8");

function welt({ standalone = false, anzeige = false, scrollY = 0, lang = "de" } = {}) {
  const h = {}, zaehler = { reload: 0 }, klassen = new Set();
  const kreis = {
    className: "", innerHTML: "", style: { setProperty() {} },
    setAttribute() {},
    classList: { add: (...c) => c.forEach((x) => klassen.add(x)), remove: (...c) => c.forEach((x) => klassen.delete(x)),
      toggle: (c, an) => (an ? klassen.add(c) : klassen.delete(c)) },
    querySelector: () => text,
  };
  const text = { textContent: "" };
  const doc = {
    documentElement: { lang }, hidden: false,
    addEventListener: (n, f) => { h[n] = f; },
    createElement: () => kreis,
    head: { appendChild() {} }, body: { appendChild() {} },
  };
  const win = {
    navigator: { standalone: standalone || undefined }, scrollY,
    matchMedia: () => ({ matches: anzeige }),
  };
  vm.runInNewContext(quelle, {
    window: win, document: doc, location: { pathname: "/", reload: () => zaehler.reload++ },
    fetch: () => Promise.resolve({ ok: false }), Date,
  }, { filename: pfad });
  const el = (eigen) => ({ closest: () => eigen });
  const t = (y, x = 0) => ({ touches: [{ clientY: y, clientX: x }], target: el(false) });
  return { h, zaehler, klassen, text, win, t, el };
}

test(`${ort}: im normalen Browser passiert nichts`, () => {
  const w = welt();
  assert.deepEqual(Object.keys(w.h), []);
});

test(`${ort}: Standalone wird per navigator.standalone und per display-mode erkannt`, () => {
  assert.ok(welt({ standalone: true }).h.touchstart);
  assert.ok(welt({ anzeige: true }).h.touchstart);
});

test(`${ort}: Ziehen unter der Schwelle lädt nicht neu, über der Schwelle schon`, () => {
  let w = welt({ standalone: true });
  w.h.touchstart(w.t(100)); w.h.touchmove(w.t(200)); w.h.touchend();   // 100 * 0,55 = 55 < 80
  assert.equal(w.zaehler.reload, 0);
  assert.ok(!w.klassen.has("sichtbar"));
  w = welt({ standalone: true });
  w.h.touchstart(w.t(100)); w.h.touchmove(w.t(260)); w.h.touchend();   // 160 * 0,55 = 88 >= 80
  assert.equal(w.zaehler.reload, 1);
  assert.equal(w.text.textContent, "Wird aktualisiert …");
});

test(`${ort}: englische Seite zeigt englische Texte`, () => {
  const w = welt({ standalone: true, lang: "en" });
  w.h.touchstart(w.t(100)); w.h.touchmove(w.t(150));
  assert.equal(w.text.textContent, "Pull to refresh");
  w.h.touchmove(w.t(260));
  assert.equal(w.text.textContent, "Release to refresh");
});

test(`${ort}: nicht ganz oben: keine Zuggeste`, () => {
  const w = welt({ standalone: true, scrollY: 40 });
  w.h.touchstart(w.t(100)); w.h.touchmove(w.t(400)); w.h.touchend();
  assert.equal(w.zaehler.reload, 0);
});

test(`${ort}: eigene Gesten haben Vorrang: Tonspur, Tafeln, Felder`, () => {
  const w = welt({ standalone: true });
  w.h.touchstart({ touches: [{ clientY: 100, clientX: 0 }], target: w.el(true) });
  w.h.touchmove(w.t(400)); w.h.touchend();
  assert.equal(w.zaehler.reload, 0);
  assert.match(quelle, /audio, video/); assert.match(quelle, /\.panels/); assert.match(quelle, /input, textarea/);
});

test(`${ort}: seitwärts, zwei Finger oder Abbruch lösen nichts aus`, () => {
  let w = welt({ standalone: true });
  w.h.touchstart(w.t(100, 0)); w.h.touchmove(w.t(180, 200)); w.h.touchmove(w.t(400, 200)); w.h.touchend();
  assert.equal(w.zaehler.reload, 0);
  w = welt({ standalone: true });
  w.h.touchstart({ touches: [{ clientY: 100, clientX: 0 }, { clientY: 100, clientX: 50 }], target: w.el(false) });
  w.h.touchmove(w.t(400)); w.h.touchend();
  assert.equal(w.zaehler.reload, 0);
  w = welt({ standalone: true });
  w.h.touchstart(w.t(100)); w.h.touchmove(w.t(400)); w.h.touchcancel(); w.h.touchend();
  assert.equal(w.zaehler.reload, 0);
});
}

test("Seiten binden frisch.js ein, CSP bleibt streng", async () => {
  const { readdirSync } = await import("node:fs");
  const site = new URL("../site/", import.meta.url);
  const seiten = ["index.html", "en/index.html", "404.html"];
  for (const s of seiten) assert.match(readFileSync(new URL(s, site), "utf8"), /<script src="\/?(\.\.\/)?frisch\.js" defer>/, s);
  const kopf = readFileSync(new URL("_headers", site), "utf8");
  assert.match(kopf, /script-src 'self'; style-src 'self'/);
  assert.doesNotMatch(kopf, /unsafe-inline/);
  assert.ok(readdirSync(site).includes("frisch.css"));
});
