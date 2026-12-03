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
const dauer = (min) => min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
const satz = (x) => `${Number(x).toLocaleString("de-DE", { maximumFractionDigits: 4 })} $ pro Stunde`;
const usd = (x) => x === undefined || x === null ? "?" : `${Number(x).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;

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

function laufKarte(x, beendet) {
  const k = el("article", undefined, "karte");
  const kopf = el("p", `${x.experiment} · ${x.typ} · ${x.markt === "spot" ? "Spot" : "normal"}`, "titel");
  k.append(kopf);
  const z = el("p");
  z.textContent = beendet
    ? `Beendet. Lief ${dauer(x.laufzeit_min)} ab ${zeit(x.seit)}.`
    : `Läuft seit ${zeit(x.seit)} (${dauer(x.laufzeit_min)}), Obergrenze ${x.obergrenze_h ?? "?"} h.`;
  k.append(z);
  const f = x.fortschritt;
  if (f) {
    const p = el("p");
    p.textContent = `Teilfragen: ${f.geht_nicht} „geht nicht“ · ${f.weiter_zerlegt} weiter zerlegt · ${f.wartend} wartend (nach ${f.minuten} min)`;
    if (x.erledigt_beim_start !== undefined) p.textContent += ` · Start bei ${x.erledigt_beim_start} erledigten`;
    k.append(p);
  } else {
    k.append(el("p", "Noch kein Fortschritt im Protokoll (der Server richtet sich ein).", "leise"));
  }
  if (x.ende) k.append(el("p", x.ende, "leise"));
  if (x.ereignis) k.append(el("p", { spot_abbruch: "Spot-Abbruch durch AWS: Stand gesichert, neu starten setzt fort.", obergrenze: "Obergrenze erreicht: Stand gesichert, neu starten setzt fort.", von_aussen_beendet: "Gestoppt: Stand gesichert.", abbruch: "Abgebrochen ohne Änderung (siehe Protokoll)." }[x.ereignis] || x.ereignis, "hinweis"));
  k.append(el("p", `Kosten bisher etwa ${usd(x.kosten_usd_bisher)} (${x.preis_usd_h === undefined ? "Preis unbekannt" : satz(x.preis_usd_h)})`, "kosten"));
  if (!beendet) {
    const b = el("button", `${x.experiment} stoppen`, "gefahr");
    b.type = "button";
    b.addEventListener("click", () => { if (confirmText(`${x.experiment} stoppen? Der Stand wird gesichert.`)) senden("/api/stopp", { experiment: x.experiment }); });
    k.append(b);
  }
  return k;
}

// Kein window.confirm (blockiert die Seite): zweiter Tipp innerhalb von 5 Sekunden bestätigt.
const bestaetigt = new Map();
function confirmText(frage) {
  const jetzt = Date.now();
  if (bestaetigt.get(frage) > jetzt - 5000) { bestaetigt.delete(frage); return true; }
  bestaetigt.set(frage, jetzt);
  melden(`${frage} Zum Bestätigen noch einmal tippen.`);
  return false;
}

function hoechstens() {
  const p = daten?.status?.preise_usd_h?.[$("f-typ").value]?.[$("f-markt").value];
  const h = Number($("f-stunden").value);
  $("kosten").textContent = p === undefined
    ? "Preis noch unbekannt (Status neu lesen)."
    : `${satz(p)} · höchstens etwa ${usd(p * h)} bei ${h} h`;
}

function zeichnen() {
  const s = daten.status;
  $("stand").textContent = s ? `Stand ${zeit(s.stand)} · ${s.zustand === "laeuft" ? "es läuft etwas" : "kein Server läuft"}` : "Noch kein Status vorhanden.";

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
    k.append(el("p", r.titel, "titel"));
    const m = /aws-start (\S+) · (\S+) · (\d+) h · (\S+)/.exec(r.titel || "");
    const p = m && s?.preise_usd_h?.[m[2]]?.[m[4]];
    k.append(el("p", p !== undefined && m ? `${satz(p)} · höchstens etwa ${usd(p * Number(m[3]))}` : "Kosten: siehe Schätzung im Lauf", "kosten"));
    k.append(el("p", `Angefragt ${zeit(r.erstellt)}`, "leise"));
    const ja = el("button", "Freigeben", "haupt"); ja.type = "button";
    ja.addEventListener("click", () => senden("/api/freigeben", { run: r.id }));
    const nein = el("button", "Ablehnen"); nein.type = "button";
    nein.addEventListener("click", () => senden("/api/ablehnen", { run: r.id }));
    k.append(ja, nein);
    w.append(k);
  });

  const g = s?.guthaben;
  $("guthaben").textContent = g ? `Guthaben laut AWS: ${usd(g.usd)}` : "Guthaben: keine Angabe von AWS.";

  const z = $("zuletzt");
  z.replaceChildren();
  daten.laeufe.filter((r) => r.zustand !== "waiting").slice(0, 5).forEach((r) => {
    const li = el("li");
    const a = el("a", r.titel); a.href = r.link; a.rel = "noopener";
    li.append(a, el("span", ` · ${zeit(r.erstellt)} · ${r.ergebnis || r.zustand}`, "leise"));
    z.append(li);
  });

  const ex = $("f-experiment");
  if (!ex.options.length) (s?.experimente || ["s4", "test"]).forEach((e) => ex.append(new Option(e, e, e === "s4", e === "s4")));
  hoechstens();
}

async function laden() {
  try {
    const r = await fetch("/api/uebersicht", { headers: { "x-pult": "1" } });
    const d = await r.json();
    if (!r.ok) throw new Error(d.fehler || `Fehler ${r.status}`);
    daten = d;
    zeichnen();
  } catch (e) {
    $("stand").textContent = `Keine Verbindung: ${e.message}`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  ["f-typ", "f-stunden", "f-markt"].forEach((id) => $(id).addEventListener("change", hoechstens));
  $("startform").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    senden("/api/start", Object.fromEntries(f.entries()));
  });
  $("aktualisieren").addEventListener("click", () => senden("/api/aktualisieren"));
  $("stoppalle").addEventListener("click", () => { if (confirmText("Alle Labor-Server stoppen?")) senden("/api/stopp", {}); });
  laden();
  setInterval(laden, 60000);
});
