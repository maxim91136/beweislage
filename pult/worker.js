// Steuerpult für die Rechenläufe des Labors (Brief #81). Eigener Worker, nicht Teil von Beweislage.com.
//
// Das Pult spricht nur mit GitHub, nie mit AWS: Es liest status.json (Zweig labor-status), listet die Läufe von
// aws-start und stößt die Workflows aws-start, aws-stopp und aws-status an. Den Start gibt Steve frei, hier mit
// einem Knopf, der die wartende Freigabe in der GitHub-Umgebung aws-labor bestätigt.
//
// Zugang: nur über Cloudflare Access. Der Worker prüft das Access-Token selbst (Signatur, Aussteller, Zielgruppe)
// und verweigert jede Anfrage an /api, solange ACCESS_TEAM und ACCESS_AUD fehlen (lieber zu als offen).
// Geheimnis: GITHUB_TOKEN (fein begrenzt, nur dieses Repo: Actions lesen/schreiben, Deployments lesen/schreiben,
// Inhalte lesen). Liegt als Secret im Worker, nie im Repo.

export const REPO = "maxim91136/beweislage";
export const ERLAUBT = {
  experiment: ["test", "s4", "s5", "s6", "s7", "s8"],
  typ: ["c7a.large", "c7a.xlarge", "c7a.2xlarge", "c7a.4xlarge", "c7a.8xlarge", "c7a.12xlarge", "c7a.16xlarge", "c7a.24xlarge", "c7a.32xlarge", "c7a.48xlarge", "c7a.metal-48xl"],
  stunden: ["1", "2", "4", "8", "12", "24"],
  markt: ["normal", "spot"],
};

const json = (daten, status = 200) =>
  new Response(JSON.stringify(daten), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

// ---------- Cloudflare Access prüfen ----------

const b64url = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
let schluesselCache = { zeit: 0, keys: null };

async function accessSchluessel(team, holen) {
  if (schluesselCache.keys && Date.now() - schluesselCache.zeit < 3600_000) return schluesselCache.keys;
  const r = await holen(`https://${team}.cloudflareaccess.com/cdn-cgi/access/certs`);
  if (!r.ok) throw new Error("Access-Schlüssel nicht abrufbar");
  schluesselCache = { zeit: Date.now(), keys: (await r.json()).keys };
  return schluesselCache.keys;
}

export async function accessPruefen(request, env, holen = fetch) {
  if (!env.ACCESS_TEAM || !env.ACCESS_AUD) return "Pult noch nicht geschützt (Cloudflare Access fehlt)";
  const token = request.headers.get("cf-access-jwt-assertion");
  if (!token) return "Kein Access-Token";
  const teile = token.split(".");
  if (teile.length !== 3) return "Access-Token kaputt";
  let kopf, inhalt;
  try {
    kopf = JSON.parse(new TextDecoder().decode(b64url(teile[0])));
    inhalt = JSON.parse(new TextDecoder().decode(b64url(teile[1])));
  } catch { return "Access-Token kaputt"; }
  if (kopf.alg !== "RS256") return "Access-Token: falsches Verfahren";
  const jwk = (await accessSchluessel(env.ACCESS_TEAM, holen)).find((k) => k.kid === kopf.kid);
  if (!jwk) return "Access-Token: unbekannter Schlüssel";
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const gueltig = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64url(teile[2]), new TextEncoder().encode(`${teile[0]}.${teile[1]}`));
  if (!gueltig) return "Access-Token: Signatur falsch";
  const jetzt = Math.floor(Date.now() / 1000);
  if (inhalt.iss !== `https://${env.ACCESS_TEAM}.cloudflareaccess.com`) return "Access-Token: falscher Aussteller";
  const aud = Array.isArray(inhalt.aud) ? inhalt.aud : [inhalt.aud];
  if (!aud.includes(env.ACCESS_AUD)) return "Access-Token: falsche Zielgruppe";
  if (!inhalt.exp || inhalt.exp < jetzt) return "Access-Token abgelaufen";
  return null;
}

// ---------- GitHub ----------

function github(env, holen) {
  return async (pfad, opt = {}) => {
    const r = await holen(`https://api.github.com/repos/${REPO}${pfad}`, {
      ...opt,
      headers: {
        authorization: `Bearer ${env.GITHUB_TOKEN}`,
        accept: opt.accept || "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
        "user-agent": "beweislage-pult",
        ...(opt.body ? { "content-type": "application/json" } : {}),
      },
    });
    if (!r.ok && r.status !== 204) throw new Error(`GitHub ${r.status} bei ${pfad.split("?")[0]}`);
    return r;
  };
}

export function eingabenPruefen(e) {
  const aus = {};
  for (const [k, liste] of Object.entries(ERLAUBT)) {
    const v = String(e?.[k] ?? "");
    if (!liste.includes(v)) throw new Error(`Ungültig: ${k}`);
    aus[k] = v;
  }
  return aus;
}

async function uebersicht(gh) {
  const [statusR, laeufeR] = await Promise.all([
    gh("/contents/status.json?ref=labor-status", { accept: "application/vnd.github.raw+json" }).catch(() => null),
    gh("/actions/workflows/aws-start.yml/runs?per_page=6"),
  ]);
  const status = statusR ? await statusR.json() : null;
  const laeufe = (await laeufeR.json()).workflow_runs.map((r) => ({
    id: r.id, titel: r.display_title, zustand: r.status, ergebnis: r.conclusion, erstellt: r.created_at, link: r.html_url,
  }));
  return { status, laeufe };
}

async function freigabe(gh, runId, zustand) {
  if (!/^\d+$/.test(String(runId))) throw new Error("Ungültige Lauf-Nummer");
  const offen = await (await gh(`/actions/runs/${runId}/pending_deployments`)).json();
  const ids = offen.filter((p) => p.environment?.name === "aws-labor" && p.current_user_can_approve).map((p) => p.environment.id);
  if (!ids.length) throw new Error("Für diesen Lauf wartet keine Freigabe");
  await gh(`/actions/runs/${runId}/pending_deployments`, {
    method: "POST",
    body: JSON.stringify({ environment_ids: ids, state: zustand, comment: zustand === "approved" ? "Freigegeben im Steuerpult" : "Abgelehnt im Steuerpult" }),
  });
}

const anstossen = (gh, datei, inputs = {}) =>
  gh(`/actions/workflows/${datei}/dispatches`, { method: "POST", body: JSON.stringify({ ref: "main", inputs }) });

// ---------- Anfragen ----------

export async function api(request, env, holen = fetch) {
  const url = new URL(request.url);
  const fehler = await accessPruefen(request, env, holen);
  if (fehler) return json({ fehler }, 403);
  if (!env.GITHUB_TOKEN) return json({ fehler: "GITHUB_TOKEN fehlt im Worker" }, 500);
  if (request.method === "POST") {
    // Schutz gegen fremde Seiten: eigener Kopf und gleiche Herkunft.
    if (request.headers.get("x-pult") !== "1") return json({ fehler: "Anfrage ohne Pult-Kennung" }, 400);
    const herkunft = request.headers.get("origin");
    if (herkunft && herkunft !== url.origin) return json({ fehler: "Fremde Herkunft" }, 400);
  }
  const gh = github(env, holen);
  try {
    if (request.method === "GET" && url.pathname === "/api/uebersicht") return json(await uebersicht(gh));
    if (request.method !== "POST") return json({ fehler: "Nicht gefunden" }, 404);
    const daten = await request.json().catch(() => ({}));
    switch (url.pathname) {
      case "/api/start": await anstossen(gh, "aws-start.yml", eingabenPruefen(daten)); return json({ ok: true, text: "Start angefragt. Er erscheint gleich unter „Wartet auf Freigabe“." });
      case "/api/stopp": await anstossen(gh, "aws-stopp.yml", { experiment: ERLAUBT.experiment.includes(daten.experiment) ? daten.experiment : "" }); return json({ ok: true, text: "Stopp angestoßen." });
      case "/api/aktualisieren": await anstossen(gh, "aws-status.yml"); return json({ ok: true, text: "Status wird gelesen, in etwa einer Minute neu." });
      case "/api/freigeben": await freigabe(gh, daten.run, "approved"); return json({ ok: true, text: "Freigegeben. Der Server startet." });
      case "/api/ablehnen": await freigabe(gh, daten.run, "rejected"); return json({ ok: true, text: "Abgelehnt." });
      default: return json({ fehler: "Nicht gefunden" }, 404);
    }
  } catch (e) {
    return json({ fehler: e.message }, 400);
  }
}

// ---------- Zeitplan ----------
// GitHub führt den Cron von aws-status nicht zuverlässig aus (bei uns gar nicht). Darum stößt der Worker
// selbst an: alle 10 Minuten, solange ein Server läuft; sonst nur, wenn der Stand älter als 3 Stunden ist.
export async function zeitplan(env, holen = fetch, jetzt = Date.now()) {
  if (!env.GITHUB_TOKEN) return "kein Token";
  const gh = github(env, holen);
  const r = await gh("/contents/status.json?ref=labor-status", { accept: "application/vnd.github.raw+json" }).catch(() => null);
  const s = r ? await r.json().catch(() => null) : null;
  const alter = s?.stand ? jetzt - Date.parse(s.stand) : Infinity;
  if (s?.zustand === "laeuft" || alter > 3 * 3600e3) {
    await anstossen(gh, "aws-status.yml");
    return "angestoßen";
  }
  return "nichts zu tun";
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(zeitplan(env));
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) return api(request, env);
    return env.ASSETS.fetch(request);
  },
};
