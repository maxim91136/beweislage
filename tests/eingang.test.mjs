import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { PFADE } from "../rand/eingang.mjs";

const env = { ASSETS: { fetch: async () => new Response("start", { headers: { "Content-Security-Policy": "default-src 'self'" } }) } };
const browser = (sprache) => new Request("https://beweislage.com/", { headers: { "Sec-Fetch-Mode": "navigate", "Sec-Fetch-Dest": "document", "Sec-Fetch-Site": "none", "Accept-Language": sprache } });

test("Beweislage: Deutsch unter /, Englisch unter /en/", () => assert.deepEqual(PFADE, { de: "/", en: "/en/" }));
test("Beweislage: englischer Browser kommt nach /en/", async () => {
  const r = await worker.fetch(browser("en-US,en;q=0.9"), env);
  assert.equal(r.status, 302); assert.equal(r.headers.get("Location"), "/en/");
});
test("Beweislage: DE auf der englischen Startseite bleibt deutsch (Sprachschalter mit ?lang=de)", async () => {
  const { readFileSync } = await import("node:fs");
  const link = readFileSync(new URL("../site/en/index.html", import.meta.url), "utf8").match(/<a href="([^"]*)" lang="de" hreflang="de">/)[1];
  const ziel = new URL(link, "https://beweislage.com/en/");
  ziel.pathname = ziel.pathname.replace(/index\.html$/, "");
  const r = await worker.fetch(new Request(ziel, { headers: { "Sec-Fetch-Mode": "navigate", "Sec-Fetch-Site": "cross-site", "Accept-Language": "en-US" } }), env);
  assert.equal(r.status, 200);
});
test("Beweislage: deutscher Browser bleibt, Kopfzeilen bleiben", async () => {
  const r = await worker.fetch(browser("de-DE,de;q=0.9,en;q=0.8"), env);
  assert.equal(r.status, 200); assert.equal(r.headers.get("Content-Security-Policy"), "default-src 'self'");
});

test("Beweislage: Worker nur für die Startseite, Kopfzeilen kommen aus site/_headers", async () => {
  const { readFileSync } = await import("node:fs");
  const cfg = JSON.parse(readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8").replace(/^\s*\/\/.*$/gm, ""));
  assert.equal(cfg.main, "./rand/eingang.mjs");
  assert.deepEqual(cfg.assets.run_worker_first, ["/"]);
  assert.equal(cfg.assets.binding, "ASSETS");
  assert.equal(cfg.assets.not_found_handling, "404-page");
  for (const f of ["eingang.mjs", "sprachwahl.mjs"]) {
    const t = readFileSync(new URL("../rand/" + f, import.meta.url), "utf8");
    assert.doesNotMatch(t, /Set-Cookie|localStorage/);
  }
});
