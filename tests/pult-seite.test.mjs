// Oberfläche des Steuerpults (pult/oeffentlich/pult.js) in einem Browser-Ersatz, mit festen Antworten statt Netz.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { umgebung, html, warten, Ereignis } from "./helfer/mini-dom.mjs";

const DATEI = fileURLToPath(new URL("../pult/oeffentlich/pult.js", import.meta.url));
const SEITE = readFileSync(new URL("../pult/oeffentlich/index.html", import.meta.url), "utf8");
const uhren = [];
const echtInterval = globalThis.setInterval;
globalThis.setInterval = (...a) => { const t = echtInterval(...a); t.unref(); uhren.push(t); return t; };
after(() => { uhren.forEach(clearInterval); globalThis.setInterval = echtInterval; });

const STATUS = {
  stand: "2026-12-04T10:00:00Z", zustand: "laeuft", kontingent_kerne: { spot: 64, normal: 32 },
  guthaben: { usd: 87.5, ausgestellt_usd: 100, verbraucht_usd: 12.5, quelle: "Abrechnung" },
  preise_usd_h: { "c7a.large": { spot: 0.05, normal: 0.12 }, "c7a.32xlarge": { spot: 1.28, normal: 7.3 } },
  laeufe: [{ experiment: "s4", typ: "c7a.32xlarge", markt: "spot", seit: "2026-12-04T08:00:00Z", laufzeit_min: 120, obergrenze_h: 8, kosten_usd_bisher: 2.56, ereignis: "obergrenze", fortschritt: { geht_nicht: 1200, weiter_zerlegt: 3, wartend: 4 } }],
  letzte: [{ experiment: "s3", typ: "c7a.large", markt: "normal", laufzeit_min: 30, kosten_usd_bisher: 0.06 }],
};
const LAEUFE = [
  { id: 5, titel: "aws-start s5 · c7a.large · 4 h · spot", zustand: "waiting", erstellt: "2026-12-04T09:00:00Z" },
  { id: 4, titel: "aws-start s4 · c7a.32xlarge · 8 h · spot", zustand: "completed", ergebnis: "success", link: "https://example.org/4", erstellt: "2026-12-04T08:00:00Z" },
];

async function pult(antwort) {
  const rufe = [];
  const u = umgebung({ url: "https://localhost/", lang: "de", fetch: async (pfad, o = {}) => { rufe.push([pfad, o.body && JSON.parse(o.body)]); return antwort(pfad, o); } });
  html(u.doc, SEITE.slice(SEITE.indexOf("<body"), SEITE.indexOf("</body>")).replace(/<body[^>]*>/, "").replace(/<!--[^]*?-->/g, ""), u.doc.body);
  const createElement = u.doc.createElement.bind(u.doc);
  u.doc.createElement = (t) => { const e = createElement(t); e.style.setProperty = (k, v) => { e.style[k] = v; }; return e; };
  const $ = (id) => u.doc.getElementById(id);
  $("zug").style.setProperty = () => {};
  $("f-typ").value = "c7a.32xlarge"; $("f-markt").value = "spot"; $("f-stunden").value = "8";
  globalThis.FormData = class { entries() { return [["experiment", "s4"], ["stunden", "8"]]; } };
  vm.runInThisContext(`(() => {${readFileSync(DATEI, "utf8")}\n})()`, { filename: DATEI });
  u.doc.dispatchEvent(new Ereignis("DOMContentLoaded"));
  await warten(5);
  return { ...u, $, rufe };
}
const gut = (pfad) => Response.json(pfad === "/api/uebersicht" ? { status: STATUS, laeufe: LAEUFE } : { text: "Angenommen." });
const knopf = (wurzel, text) => wurzel.querySelectorAll("button").find((b) => b.textContent === text);

test("Pult: zeigt Lauf, Guthaben, Kosten und wartende Freigabe", async () => {
  const { $ } = await pult(gut);
  assert.equal($("zustand").textContent, "läuft (1)");
  assert.match($("guthaben").textContent, /87,50 \$/);
  assert.match($("laeufe").textContent, /s4 · 128 Kerne · Spot/);
  assert.match($("laeufe").textContent, /1\.200geht nicht/);
  assert.match($("laeufe").textContent, /25 %/);                                       // 2 von 8 Stunden
  assert.match($("laeufe").textContent, /Obergrenze erreicht/);
  assert.match($("laeufe").textContent, /s3 · 2 Kerne · normal/);
  assert.equal($("freigabe").hidden, false);
  assert.match($("wartend").textContent, /höchstens etwa 0,20 \$/);                     // 4 h mal 0,05 $
  assert.match($("kosten").textContent, /höchstens etwa 10,24 \$/);                     // 8 h mal 1,28 $
  assert.equal($("grenze").hidden, false);                                             // 128 Kerne, erlaubt sind 64
  assert.match($("bester").textContent, /128 Kerne/);                                  // 0,01 $ je Kern statt 0,025 $
  assert.match($("zuletzt").textContent, /ok/);
});

test("Pult: Stoppen braucht zwei Tipps, Freigeben und Starten schicken genau das Gewählte", async () => {
  const { $, rufe } = await pult(gut);
  const stopp = knopf($("laeufe"), "Stoppen");
  stopp.click();
  assert.ok(!rufe.some(([p]) => p === "/api/stopp"), "ein Tipp stoppt nichts");
  assert.match($("meldung").textContent, /noch einmal tippen/);
  stopp.click();
  knopf($("wartend"), "Freigeben").click();
  const ab = new Ereignis("submit"); $("startform").dispatchEvent(ab);
  await warten(5);
  assert.deepEqual(rufe.filter(([p]) => p !== "/api/uebersicht"), [["/api/stopp", { experiment: "s4" }], ["/api/freigeben", { run: 5 }], ["/api/start", { experiment: "s4", stunden: "8" }]]);
  assert.equal(ab.defaultPrevented, true);
  assert.equal($("meldung").textContent, "Angenommen.");
});

test("Pult: ohne Verbindung und ohne Server steht das da", async () => {
  const weg = await pult(() => Response.json({ fehler: "Zugang abgelaufen" }, { status: 403 }));
  assert.equal(weg.$("stand").textContent, "Keine Verbindung");
  assert.match(weg.$("laeufe").textContent, /Zugang abgelaufen/);
  const leer = await pult(() => Response.json({ status: null, laeufe: [] }));
  assert.equal(leer.$("zustand").textContent, "kein Server");
  assert.equal(leer.$("freigabe").hidden, true);
  assert.equal(leer.$("guthaben").textContent, "Guthaben ?");
  assert.equal(leer.$("kosten").textContent, "Preis noch unbekannt");
});

test("Pult: Herunterziehen lädt erst ab der Schwelle neu", async () => {
  const { doc, ort } = await pult(gut);
  const zug = (y) => { for (const [n, wo] of [["touchstart", 0], ["touchmove", y], ["touchend", y]]) doc.dispatchEvent(new Ereignis(n, { touches: [{ clientY: wo }] })); };
  zug(60); assert.ok(!ort.neu);
  zug(120); assert.equal(ort.neu, true);
});
