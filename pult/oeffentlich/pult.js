// Steuerpult: liest /api/uebersicht, zeigt Stand, Freigaben und Kosten, schickt Knopfdrücke an /api/*.
"use strict";

const $ = (id) => document.getElementById(id);
let daten = null;

function el(tag, text, klasse) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (klasse) e.className = klasse;
  return e;
}

const zeit = (iso) => iso ? new Date(iso).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "–";
const uhr = (iso) => iso ? new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) : "–";
const dauer = (min) => min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
const usd = (x) => x === undefined || x === null ? "?" : `${Number(x).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;
const satz = (x) => `${Number(x).toLocaleString("de-DE", { maximumFractionDigits: 3 })} $/h`;
const zahl = (x) => Number(x).toLocaleString("de-DE");
const KERNE = { "c7a.large": 2, "c7a.xlarge": 4, "c7a.2xlarge": 8, "c7a.4xlarge": 16, "c7a.8xlarge": 32, "c7a.12xlarge": 48, "c7a.16xlarge": 64, "c7a.24xlarge": 96, "c7a.32xlarge": 128, "c7a.48xlarge": 192, "c7a.metal-48xl": 192 };

function melden(text, fehler) {
  const m = $("meldung");
  m.textContent = text;
  m.className = fehler ? "fehler" : "ok";
  m.hidden = false;
  clearTimeout(melden.t);
  melden.t = setTimeout(() => { m.hidden = true; }, 8000);
}

async function senden(pfad, inhalt) {
  try {
    const r = await fetch(pfad, { method: "POST", headers: { "x-pult": "1", "content-type": "application/json" }, body: JSON.stringify(inhalt || {}) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.fehler || `Fehler ${r.status}`);
    melden(d.text || "Erledigt.");
    setTimeout(laden, 4000);
  } catch (e) {
    melden(e.message, true);
  }
}

// Kein window.confirm (blockiert die Seite): zweiter Tipp innerhalb von 5 Sekunden bestätigt.
const bestaetigt = new Map();
function nochmal(frage) {
  const jetzt = Date.now();
  if (bestaetigt.get(frage) > jetzt - 5000) { bestaetigt.delete(frage); return true; }
  bestaetigt.set(frage, jetzt);
  melden(`${frage} Zum Bestätigen noch einmal tippen.`);
  return false;
}

const EREIGNIS = {
  spot_abbruch: "Spot-Abbruch durch AWS. Stand gesichert, neu starten setzt fort.",
  obergrenze: "Obergrenze erreicht. Stand gesichert, neu starten setzt fort.",
  von_aussen_beendet: "Gestoppt. Stand gesichert.",
  abbruch: "Abgebrochen ohne Änderung (siehe Protokoll).",
};

function laufKarte(x, beendet) {
  const k = el("article", undefined, beendet ? "karte aus" : "karte lauf");
  const kopf = el("div", undefined, "zeile");
  kopf.append(el("span", `${x.experiment} · ${NAME[x.typ] ?? x.typ} · ${x.markt === "spot" ? "Spot" : "normal"}`, "titel"),
    el("span", beendet ? "beendet" : `seit ${uhr(x.seit)}`, "leise klein"));
  k.append(kopf);
  const f = x.fortschritt;
  if (f) {
    const z = el("div", undefined, "zahlen");
    [[f.geht_nicht, "geht nicht"], [f.weiter_zerlegt, "zerlegt"], [f.wartend, "wartend"]].forEach(([w, t]) => {
      const d = el("div", undefined, "zahl"); d.append(el("b", zahl(w)), el("span", t)); z.append(d);
    });
    k.append(z);
  } else if (!beendet) {
    k.append(el("p", "Richtet sich ein, Fortschritt folgt in wenigen Minuten.", "leise klein"));
  }
  if (!beendet && x.obergrenze_h) {
    // Messinstrument: Laufzeit gegen Obergrenze (Ring am Desktop, Leiste am Handy)
    const anteil = Math.min(1, (x.laufzeit_min || 0) / (x.obergrenze_h * 60));
    const m = el("div", undefined, "messung");
    m.style.setProperty("--anteil", anteil.toFixed(4));
    const innen = el("div", undefined, "messung-innen");
    innen.append(el("b", `${Math.round(anteil * 100)} %`), el("span", "der Obergrenze"));
    m.append(innen);
    k.append(m);
  }
  const unten = el("div", undefined, "zeile");
  unten.append(el("span", `${usd(x.kosten_usd_bisher)} bisher`, "kosten"),
    el("span", beendet ? `lief ${dauer(x.laufzeit_min)}` : `${dauer(x.laufzeit_min)} von ${x.obergrenze_h ?? "?"} h`, "leise klein"));
  k.append(unten);
  if (x.ereignis) k.append(el("p", EREIGNIS[x.ereignis] || x.ereignis, "hinweis"));
  if (!beendet) {
    const b = el("button", "Stoppen", "gefahr breit oben"); b.type = "button";
    b.addEventListener("click", () => { if (nochmal(`${x.experiment} stoppen?`)) senden("/api/stopp", { experiment: x.experiment }); });
    k.append(b);
  }
  return k;
}

const NAME = { "c7a.large": "2 Kerne", "c7a.xlarge": "4 Kerne", "c7a.2xlarge": "8 Kerne", "c7a.4xlarge": "16 Kerne", "c7a.8xlarge": "32 Kerne", "c7a.12xlarge": "48 Kerne", "c7a.16xlarge": "64 Kerne", "c7a.24xlarge": "96 Kerne", "c7a.32xlarge": "128 Kerne", "c7a.48xlarge": "192 Kerne", "c7a.metal-48xl": "192 Kerne (metal)" };
const kernsatz = (p, typ) => p / KERNE[typ];
const kurz = (x) => `${Number(x).toLocaleString("de-DE", { maximumFractionDigits: 4 })} $`;

function hoechstens() {
  const typ = $("f-typ").value, markt = $("f-markt").value;
  const p = daten?.status?.preise_usd_h?.[typ]?.[markt];
  const h = Number($("f-stunden").value);
  $("kosten").textContent = p === undefined ? "Preis noch unbekannt"
    : `höchstens etwa ${usd(p * h)} · ${satz(p)} · ${kurz(kernsatz(p, typ))} pro Kern-h`;
  const grenze = daten?.status?.kontingent_kerne?.[markt];
  const g = $("grenze");
  g.hidden = !(grenze !== undefined && KERNE[typ] > grenze);
  if (!g.hidden) g.textContent = `AWS erlaubt für ${markt === "spot" ? "Spot" : "normal"} derzeit nur ${grenze} Kerne. Dieser Start würde scheitern, bis das Kontingent erhöht ist.`;
}

function vergleich() {
  const preise = daten?.status?.preise_usd_h || {};
  const zeilen = Object.keys(KERNE).filter((t) => preise[t]?.spot !== undefined)
    .map((t) => ({ t, p: preise[t].spot, k: kernsatz(preise[t].spot, t) })).sort((a, b) => a.k - b.k);
  const tb = $("preistabelle");
  tb.replaceChildren();
  zeilen.forEach((z, i) => {
    const tr = el("tr", undefined, i === 0 ? "bester" : "");
    tr.append(el("td", NAME[z.t]), el("td", kurz(z.p)), el("td", kurz(z.k)));
    tb.append(tr);
  });
  $("bester").textContent = zeilen.length ? `${NAME[zeilen[0].t]}, Spot` : "";
  const n = Object.keys(KERNE).map((t) => preise[t]?.normal !== undefined ? kernsatz(preise[t].normal, t) : null).filter((x) => x !== null);
  $("normalsatz").textContent = n.length ? kurz(Math.min(...n)) : "?";
  const k = daten?.status?.kontingent_kerne;
  $("kontingent").textContent = k ? `Kontingent bei AWS: Spot ${k.spot ?? "?"} Kerne, normal ${k.normal ?? "?"} Kerne gleichzeitig. Mehr nur nach Antrag bei AWS.` : "";
}

function zeichnen() {
  const s = daten.status;
  const laeuft = s?.zustand === "laeuft";
  $("stand").textContent = s ? `Stand ${zeit(s.stand)}` : "Noch kein Status";
  $("zustand").textContent = laeuft ? `läuft (${s.laeufe.length})` : "kein Server";
  $("zustand").className = laeuft ? "chip an" : "chip";
  const g = s?.guthaben;
  $("guthaben").textContent = g?.usd != null ? `Guthaben ${usd(g.usd)}` : g?.ausgestellt_usd != null ? `Guthaben ≤ ${usd(g.ausgestellt_usd)}` : "Guthaben ?";
  $("guthaben").title = g ? `${usd(g.ausgestellt_usd)} ausgestellt, ${g.verbraucht_usd != null ? usd(g.verbraucht_usd) : "?"} verbraucht. ${g.quelle || ""}` : "";

  const l = $("laeufe");
  l.replaceChildren();
  if (s?.laeufe?.length) s.laeufe.forEach((x) => l.append(laufKarte(x, false)));
  else l.append(el("p", "Kein Labor-Server läuft.", "leise"));
  (s?.letzte || []).slice(0, 1).forEach((x) => l.append(laufKarte(x, true)));

  const wartend = daten.laeufe.filter((r) => r.zustand === "waiting");
  $("freigabe").hidden = !wartend.length;
  const w = $("wartend");
  w.replaceChildren();
  wartend.forEach((r) => {
    const k = el("article", undefined, "karte wartet");
    const m = /aws-start (\S+) · (\S+) · (\d+) h · (\S+)/.exec(r.titel || "");
    k.append(el("p", m ? `${m[1]} · ${NAME[m[2]] ?? m[2]} · ${m[4] === "spot" ? "Spot" : "normal"} · bis ${m[3]} h` : r.titel, "titel"));
    const p = m && s?.preise_usd_h?.[m[2]]?.[m[4]];
    k.append(el("p", p !== undefined && m ? `höchstens etwa ${usd(p * Number(m[3]))} · ${satz(p)}` : "Kosten: siehe Schätzung im Lauf", "kosten"));
    const knoepfe = el("div", undefined, "knoepfe");
    const ja = el("button", "Freigeben", "haupt"); ja.type = "button";
    ja.addEventListener("click", () => senden("/api/freigeben", { run: r.id }));
    const nein = el("button", "Ablehnen"); nein.type = "button";
    nein.addEventListener("click", () => senden("/api/ablehnen", { run: r.id }));
    knoepfe.append(ja, nein);
    k.append(knoepfe, el("p", `angefragt ${zeit(r.erstellt)}`, "leise klein"));
    w.append(k);
  });

  const z = $("zuletzt");
  z.replaceChildren();
  daten.laeufe.filter((r) => r.zustand !== "waiting").slice(0, 5).forEach((r) => {
    const li = el("li");
    const a = el("a", (r.titel || "").replace(/^aws-start /, "")); a.href = r.link; a.rel = "noopener";
    li.append(a, el("span", ` · ${zeit(r.erstellt)} · ${{ success: "ok", cancelled: "abgebrochen", failure: "Fehler", skipped: "übersprungen" }[r.ergebnis] || r.ergebnis || r.zustand}`, "leise"));
    z.append(li);
  });
  hoechstens();
  vergleich();
}

async function laden() {
  try {
    const r = await fetch("/api/uebersicht", { headers: { "x-pult": "1" } });
    const d = await r.json();
    if (!r.ok) throw new Error(d.fehler || `Fehler ${r.status}`);
    daten = d;
    zeichnen();
  } catch (e) {
    $("stand").textContent = "Keine Verbindung";
    $("laeufe").replaceChildren(el("p", e.message, "hinweis"));
  }
}

// Runterziehen zum Aktualisieren: am Seitenanfang nach unten ziehen und loslassen lädt die Seite neu
// (neuer Stand und, falls es eine gibt, die neue Fassung des Pults).
function ziehen() {
  const SCHWELLE = 90;
  const z = $("zug");
  let y0 = null, weg = 0;
  const aus = () => { y0 = null; weg = 0; z.hidden = true; z.className = ""; };
  document.addEventListener("touchstart", (ev) => {
    y0 = window.scrollY <= 0 && ev.touches.length === 1 ? ev.touches[0].clientY : null;
    weg = 0;
  }, { passive: true });
  document.addEventListener("touchmove", (ev) => {
    if (y0 === null) return;
    weg = ev.touches[0].clientY - y0;
    if (weg < 12 || window.scrollY > 0) { z.hidden = true; return; }
    z.hidden = false;
    z.style.setProperty("--zug", Math.min(weg, SCHWELLE + 30).toFixed(0));
    const bereit = weg >= SCHWELLE;
    z.className = bereit ? "bereit" : "";
    z.textContent = bereit ? "Loslassen zum Aktualisieren" : "Zum Aktualisieren ziehen";
  }, { passive: true });
  document.addEventListener("touchend", () => {
    if (y0 !== null && weg >= SCHWELLE && window.scrollY <= 0) { z.textContent = "Lade neu …"; location.reload(); return; }
    aus();
  }, { passive: true });
  document.addEventListener("touchcancel", aus, { passive: true });
}

document.addEventListener("DOMContentLoaded", () => {
  ["f-typ", "f-stunden", "f-markt"].forEach((id) => $(id).addEventListener("change", hoechstens));
  $("startform").addEventListener("submit", (ev) => {
    ev.preventDefault();
    senden("/api/start", Object.fromEntries(new FormData(ev.target).entries()));
  });
  $("aktualisieren").addEventListener("click", () => senden("/api/aktualisieren"));
  $("stoppalle").addEventListener("click", () => { if (nochmal("Alle Labor-Server stoppen?")) senden("/api/stopp", {}); });
  ziehen();
  laden();
  setInterval(laden, 60000);
});
