// Die kleinen Skripte der Seite in einem Browser-Ersatz: Hinweis „kann veraltet sein“, Tatort-Filme, Siegel im Fuß.
// Geprüft werden Quelle (bau/statisch) und Auslieferung (site), beide müssen gleich sein.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { umgebung, html, warten } from "./helfer/mini-dom.mjs";

const ORTE = ["bau/statisch", "site"];
function starten(ort, datei) {
  const pfad = fileURLToPath(new URL(`../${ort}/${datei}`, import.meta.url));
  vm.runInThisContext(readFileSync(pfad, "utf8"), { filename: pfad });
}
const vorTagen = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

test("Skripte: ausgelieferte Fassung ist die aus dem Bau", () => {
  for (const f of ["alt.js", "frisch.js", "dl360.js"]) assert.equal(readFileSync(`bau/statisch/${f}`, "utf8"), readFileSync(`site/${f}`, "utf8"), f);
});

for (const ort of ORTE) {
  test(`${ort}/alt.js: Hinweis erst, wenn die Prüfung länger als 14 Tage her ist`, () => {
    for (const [tage, versteckt] of [[1, true], [13, true], [16, false], [60, false]]) {
      const { doc, w } = umgebung({ lang: "de" });
      w.matchMedia = () => ({ matches: true });
      html(doc, `<article data-geprueft="${vorTagen(tage)}"><p class="veraltet" hidden>alt</p></article><section data-geprueft="${vorTagen(60)}"></section>`, doc.body);
      starten(ort, "alt.js");
      assert.equal(doc.querySelector(".veraltet").hidden, versteckt, `${tage} Tage`);
    }
  });

  test(`${ort}/alt.js: Filme laufen nur ohne „Bewegung reduzieren“, ein abgelehntes Abspielen stört nicht`, async () => {
    for (const [ruhig, soll] of [[true, 0], [false, 1]]) {
      const { doc, w } = umgebung({ lang: "de" });
      w.matchMedia = (q) => ({ matches: q.includes("reduce") && ruhig });
      html(doc, '<video class="lebend"></video>', doc.body);
      let gespielt = 0;
      doc.querySelector("video").play = () => { gespielt++; return Promise.reject(new Error("nicht erlaubt")); };
      starten(ort, "alt.js");
      await warten();
      assert.equal(gespielt, soll);
    }
  });

  test(`${ort}/dl360.js: Siegel steht einmal im Fuß, Link und Text folgen der Sprache`, () => {
    for (const [lang, text, ziel] of [["de", "Dreier-360-Siegel ↗", "https://dreierlabs.com/audit/#dl360-beweislage.com"], ["en", "Dreier 360 Seal ↗", "https://dreierlabs.com/en/audit/#dl360-beweislage.com"]]) {
      const { doc, w } = umgebung({ lang });
      const beobachter = [];
      w.MutationObserver = class { constructor(f) { beobachter.push(f); } observe() {} };
      w.requestAnimationFrame = (f) => f();
      html(doc, '<footer class="fuss"><p>Fuß</p></footer>', doc.body);
      const s = doc.createElement("script");
      s.setAttribute("data-domain", "beweislage.com"); s.setAttribute("data-ziel", ".fuss");
      doc.currentScript = s;
      starten(ort, "dl360.js");
      beobachter[0]();                                   // eine Änderung der Seite hängt kein zweites Siegel an
      const a = doc.querySelectorAll("#dl360-marke");
      assert.equal(a.length, 1);
      assert.equal(a[0].textContent, text);
      assert.equal(a[0].href, ziel);
      assert.equal(doc.querySelector(".fuss img").src, "/dl360.svg");
    }
  });
}
