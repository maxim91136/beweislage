// Tests für das Steuerpult (pult/worker.js): Zugang nur mit gültigem Access-Token, nur erlaubte Eingaben,
// Freigabe nur für die Umgebung aws-labor, kein Aufruf ohne Pult-Kennung.
import { test } from "node:test";
import assert from "node:assert/strict";
import { api, eingabenPruefen } from "../pult/worker.js";

const enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const { publicKey, privateKey } = await crypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const jwk = { ...(await crypto.subtle.exportKey("jwk", publicKey)), kid: "k1" };
const ENV = { ACCESS_TEAM: "dreierlabs", ACCESS_AUD: "aud123", GITHUB_TOKEN: "t" };

async function token(inhalt = {}) {
  const kopf = enc({ alg: "RS256", kid: "k1" });
  const rumpf = enc({ iss: "https://dreierlabs.cloudflareaccess.com", aud: ["aud123"], exp: Math.floor(Date.now() / 1000) + 600, ...inhalt });
  const sig = Buffer.from(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", privateKey, new TextEncoder().encode(`${kopf}.${rumpf}`))).toString("base64url");
  return `${kopf}.${rumpf}.${sig}`;
}

function attrappe(protokoll) {
  return async (url, opt = {}) => {
    protokoll.push({ url, methode: opt.method || "GET", body: opt.body });
    if (url.endsWith("/certs")) return Response.json({ keys: [jwk] });
    if (url.includes("/pending_deployments") && !opt.method)
      return Response.json([{ environment: { id: 7, name: "aws-labor" }, current_user_can_approve: true }, { environment: { id: 8, name: "anders" }, current_user_can_approve: true }]);
    if (url.includes("/contents/status.json")) return Response.json({ zustand: "aus", laeufe: [] });
    if (url.includes("/runs?per_page")) return Response.json({ workflow_runs: [{ id: 5, display_title: "aws-start s4 · c7a.8xlarge · 24 h · spot", status: "waiting", conclusion: null, created_at: "x", html_url: "u" }] });
    return new Response(null, { status: 204 });
  };
}

const anfrage = async (pfad, { methode = "GET", body, tok, kopf = {} } = {}) =>
  new Request(`https://pult.example${pfad}`, {
    method: methode,
    headers: { ...(tok ? { "cf-access-jwt-assertion": tok } : {}), ...(methode === "POST" ? { "x-pult": "1", origin: "https://pult.example" } : {}), ...kopf },
    body: body ? JSON.stringify(body) : undefined,
  });

test("ohne Access-Einstellung ist das Pult zu", async () => {
  const r = await api(await anfrage("/api/uebersicht", { tok: await token() }), { GITHUB_TOKEN: "t" }, attrappe([]));
  assert.equal(r.status, 403);
});

test("ohne, mit gefälschtem oder abgelaufenem Token kein Zugang", async () => {
  for (const tok of [undefined, (await token()).slice(0, -4) + "AAAA", await token({ exp: 1 }), await token({ aud: ["fremd"] }), await token({ iss: "https://boese.cloudflareaccess.com" })]) {
    const r = await api(await anfrage("/api/uebersicht", { tok }), ENV, attrappe([]));
    assert.equal(r.status, 403, String(tok).slice(-10));
  }
});

test("Übersicht mit gültigem Token", async () => {
  const r = await api(await anfrage("/api/uebersicht", { tok: await token() }), ENV, attrappe([]));
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(d.status.zustand, "aus");
  assert.equal(d.laeufe[0].zustand, "waiting");
});

test("Start nur mit erlaubten Werten, schickt workflow_dispatch auf main", async () => {
  assert.throws(() => eingabenPruefen({ experiment: "s4", typ: "p5.48xlarge", stunden: "24", markt: "spot" }));
  assert.throws(() => eingabenPruefen({ experiment: "s4", typ: "c7a.large", stunden: "999", markt: "spot" }));
  const p = [];
  const r = await api(await anfrage("/api/start", { methode: "POST", tok: await token(), body: { experiment: "s4", typ: "c7a.8xlarge", stunden: "24", markt: "spot" } }), ENV, attrappe(p));
  assert.equal(r.status, 200);
  const d = p.find((x) => x.url.endsWith("/aws-start.yml/dispatches"));
  assert.deepEqual(JSON.parse(d.body), { ref: "main", inputs: { experiment: "s4", typ: "c7a.8xlarge", stunden: "24", markt: "spot" } });
});

test("POST ohne Pult-Kennung oder von fremder Herkunft wird abgewiesen", async () => {
  const tok = await token();
  assert.equal((await api(await anfrage("/api/stopp", { methode: "POST", tok, kopf: { "x-pult": "" } }), ENV, attrappe([]))).status, 400);
  assert.equal((await api(await anfrage("/api/stopp", { methode: "POST", tok, kopf: { origin: "https://boese.example" } }), ENV, attrappe([]))).status, 400);
});

test("Freigabe bestätigt nur die Umgebung aws-labor", async () => {
  const p = [];
  const r = await api(await anfrage("/api/freigeben", { methode: "POST", tok: await token(), body: { run: 5 } }), ENV, attrappe(p));
  assert.equal(r.status, 200);
  const post = p.find((x) => x.url.includes("/pending_deployments") && x.methode === "POST");
  assert.deepEqual(JSON.parse(post.body).environment_ids, [7]);
  assert.equal(JSON.parse(post.body).state, "approved");
  const r2 = await api(await anfrage("/api/freigeben", { methode: "POST", tok: await token(), body: { run: "5; rm" } }), ENV, attrappe([]));
  assert.equal(r2.status, 400);
});

test("Zeitplan: stößt nur an, wenn ein Server läuft oder der Stand alt ist", async () => {
  const { zeitplan } = await import("../pult/worker.js");
  const lauf = (status) => {
    const aufrufe = [];
    const holen = async (url, opt = {}) => {
      aufrufe.push([url, opt.method || "GET"]);
      if (url.includes("status.json")) return new Response(JSON.stringify(status), { status: 200 });
      return new Response(null, { status: 204 });
    };
    return { holen, aufrufe };
  };
  const jetzt = Date.parse("2026-12-03T18:00:00Z");
  let t = lauf({ stand: "2026-12-03T17:55:00Z", zustand: "laeuft" });
  assert.equal(await zeitplan({ GITHUB_TOKEN: "x" }, t.holen, jetzt), "angestoßen");
  assert.ok(t.aufrufe.some(([u, m]) => m === "POST" && u.endsWith("/actions/workflows/aws-status.yml/dispatches")));
  t = lauf({ stand: "2026-12-03T17:00:00Z", zustand: "aus" });
  assert.equal(await zeitplan({ GITHUB_TOKEN: "x" }, t.holen, jetzt), "nichts zu tun");
  assert.ok(!t.aufrufe.some(([, m]) => m === "POST"));
  t = lauf({ stand: "2026-12-03T12:00:00Z", zustand: "aus" });
  assert.equal(await zeitplan({ GITHUB_TOKEN: "x" }, t.holen, jetzt), "angestoßen");
});
