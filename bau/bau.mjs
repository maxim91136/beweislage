// Baut die statische Seite nach site/. Aufruf: node bau/bau.mjs
import { mkdirSync, writeFileSync, readFileSync, cpSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { akten, quellen, geprueft } from "../daten/akten.mjs";

const wurzel = join(dirname(fileURLToPath(import.meta.url)), "..");
const ziel = join(wurzel, "site");
export const BASIS = "https://beweislage.com";
// Cloudflare Pages liefert Seiten ohne .html aus; die festen Adressen folgen dem.
export const fest = (pfad) => BASIS + "/" + pfad.replace(/index\.html$/, "").replace(/\.html$/, "");
export const adressen = [];

export const T = {
  de: {
    lang: "de", fragen: ["Behauptet", "Formal geprüft", "Von Menschen verstanden", "Von Clay anerkannt"], fragenKurz: ["Behauptet", "Formal geprüft", "Verstanden", "Von Clay anerkannt"],
    wert: { ja: "ja", teil: "Teilfall", autoren: "laut Autoren", arbeit: "in Arbeit", nein: "nein", unbelegt: "nicht belegt" },
    stempel: { offen: "Offen", behauptet: "Behauptet", anerkannt: "Anerkannt" },
    art: { primaer: "Erste Hand", fach: "Fachquelle", sekundaer: "Presse oder Nachschlagewerk" },
    nav: ["Akten", "Regeln", "Labor"], andere: "English", sprung: "Zum Inhalt",
    titel: "Beweislage – Was ist bewiesen, was nur behauptet?", frage: "Was ist bewiesen, was nur <i>behauptet?</i>",
    unter: "Sieben berühmte Probleme der Mathematik, an jedes dieselben vier Fragen. Jede Antwort mit Quelle und Datum.",
    register: "Register der Akten", registerHinweis: (d) => `Geprüft am ${d}. Die vier Fragen sind einzeln zu lesen: Eine Maschine kann einen Beweis nachrechnen, den noch kein Mensch versteht.`,
    akte: "Akte", rollen: [["Der Ermittler", "stellt die vier Fragen und hält fest, was offen bleibt."], ["Die Archivarin", "belegt jede Angabe mit Quelle und Datum. Ohne Beleg kein Eintrag."], ["Der Lehrling", "erklärt jede Akte so, dass man sie in zwei Minuten versteht."]],
    fuss: "Beweislage ist unabhängig und kein Angebot des Clay Mathematics Institute. Die Seite entscheidet nicht, ob ein Beweis stimmt; sie berichtet, wer was geprüft hat. Keine Cookies, kein Tracking, kein Konto.",
    zurueck: "Zurück zum Register", kopf: (i, d) => `Akte ${i} von 7, geprüft am ${d}`,
    hLehrling: "Der Lehrling erklärt", hAnspruch: "Was genau behauptet wird", hErmittler: "Der Ermittler fragt", hArchiv: "Die Archivarin belegt", hOffen: "Noch ungeklärt", hVerlauf: "Verlauf", hNeben: "Nebenakten",
    nebenHinweis: "Verwandte Meldungen. Sie betreffen nicht das Problem selbst und ändern den Stempel nicht.",
    am: "am", seit: "seit", quelle: "Quelle", aussage: "Entspricht der geprüfte Satz dem Problem?", zettel: "Ein geprüfter Code beweist nur den Satz, der im Code steht. Ob das der richtige Satz ist, müssen Menschen prüfen.",
    alt: "Diese Akte wurde seit mehr als 14 Tagen nicht geprüft. Der Stand kann veraltet sein.",
    regelnTitel: "Regeln", laborTitel: "Labor",
    labor: ["Im Labor laufen kleine Rechenexperimente zu zwei Akten. Für jedes steht vorher fest, was gemessen wird und was als Fund gilt. Ein Fund ist ein Indiz, kein Beweis.",
      [["P gegen NP: der kleinste Schaltkreis", "Wie viele Gatter braucht man mindestens für jede Rechenregel mit vier Eingängen? Das lässt sich vollständig ausrechnen und mit der Fachliteratur vergleichen. Stand: geplant, noch nicht festgelegt, nichts gerechnet."],
       ["Birch und Swinnerton-Dyer: eine Quadratzahl", "Die Vermutung sagt für jede Kurve eine Zahl voraus, die eine ganze Quadratzahl sein muss. Das Labor rechnet das für viele kleine Kurven nach. Stand: geplant, noch nicht festgelegt, nichts gerechnet."]]],
    nf: ["Diese Seite gibt es nicht", "Die Adresse führt zu keiner Akte.", "Zum Register"],
    pfad: { start: "index.html", akte: (s) => `akte/${s}.html`, regeln: "regeln.html", labor: "labor.html", pre: "" },
  },
  en: {
    lang: "en", fragen: ["Claimed", "Formally checked", "Understood by humans", "Recognised by Clay"], fragenKurz: ["Claimed", "Formally checked", "Understood", "Recognised by Clay"],
    wert: { ja: "yes", teil: "partial case", autoren: "per the authors", arbeit: "in progress", nein: "no", unbelegt: "not documented" },
    stempel: { offen: "Open", behauptet: "Claimed", anerkannt: "Recognised" },
    art: { primaer: "First hand", fach: "Specialist source", sekundaer: "Press or reference work" },
    nav: ["Files", "Rules", "Lab"], andere: "Deutsch", sprung: "Skip to content",
    titel: "Beweislage – What is proved, and what is only claimed?", frage: "What is proved, and what is only <i>claimed?</i>",
    unter: "Seven famous problems in mathematics, the same four questions put to each. Every answer with a source and a date.",
    register: "Register of files", registerHinweis: (d) => `Checked on ${d}. Read the four questions separately: a machine can replay a proof that no human understands yet.`,
    akte: "File", rollen: [["The investigator", "asks the four questions and records what stays open."], ["The archivist", "backs every entry with a source and a date. No source, no entry."], ["The apprentice", "explains each file so that it takes two minutes to understand."]],
    fuss: "Beweislage (German for “state of the evidence”) is independent and not a service of the Clay Mathematics Institute. The site does not decide whether a proof is right; it reports who has checked what. No cookies, no tracking, no account.",
    zurueck: "Back to the register", kopf: (i, d) => `File ${i} of 7, checked on ${d}`,
    hLehrling: "The apprentice explains", hAnspruch: "What exactly is claimed", hErmittler: "The investigator asks", hArchiv: "The archivist's sources", hOffen: "Still unresolved", hVerlauf: "Timeline", hNeben: "Side files",
    nebenHinweis: "Related news. It does not concern the problem itself and does not change the stamp.",
    am: "on", seit: "since", quelle: "Source", aussage: "Does the checked statement match the problem?", zettel: "Checked code proves only the statement written in the code. Whether that is the right statement is for humans to check.",
    alt: "This file has not been checked for more than 14 days. The status may be out of date.",
    regelnTitel: "Rules", laborTitel: "Lab",
    labor: ["The lab runs small computing experiments on two of the files. For each one it is fixed beforehand what is measured and what counts as a finding. A finding is a piece of evidence, not a proof.",
      [["P versus NP: the smallest circuit", "How many gates does it take, at minimum, for every rule with four inputs? This can be computed in full and compared with the literature. Status: planned, not yet fixed, nothing computed."],
       ["Birch and Swinnerton-Dyer: a square number", "For every curve the conjecture predicts a number that must be a perfect square. The lab recomputes this for many small curves. Status: planned, not yet fixed, nothing computed."]]],
    nf: ["This page does not exist", "The address leads to no file.", "To the register"],
    pfad: { start: "index.html", akte: (s) => `file/${s}.html`, regeln: "rules.html", labor: "lab.html", pre: "en/" },
  },
};

export function stempel(a) {
  if (a.stufen[3].wert === "ja") return "anerkannt";
  if (a.stufen[0].wert === "ja") return "behauptet";
  return "offen";
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function datum(iso, lang) {
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(iso);
  if (!m) throw new Error("Datum unlesbar: " + iso);
  const [, j, mo, t] = m;
  if (t) return lang === "de" ? `${t}.${mo}.${j}` : `${Number(t)} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][mo - 1]} ${j}`;
  if (mo) return lang === "de" ? `${mo}/${j}` : `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][mo - 1]} ${j}`;
  return j;
}
const MON = { Januar: "January", Februar: "February", März: "March", Mai: "May", Juni: "June", Juli: "July", Oktober: "October", Dezember: "December" };
export function qdatum(d, lang) {
  if (lang === "de") return d;
  return d.replace("abgerufen", "retrieved").replace("geändert", "edited").replace("ergänzt", "updated").replace("Stand", "as of")
    .replace(/(\d{2})\.\/(\d{2})\.(\d{2})\.(\d{4})/, (_, a, b, m, j) => `${Number(a)}/${datum(`${j}-${m}-${b}`, "en")}`)
    .replace(/(\d{2})\.(\d{2})\.(\d{4})/g, (_, t, m, j) => datum(`${j}-${m}-${t}`, "en"))
    .replace(/Januar|Februar|März|Mai|Juni|Juli|Oktober|Dezember/g, (m) => MON[m]);
}
const wklasse = { ja: "ja", teil: "teil", autoren: "offen", arbeit: "offen", unbelegt: "offen", nein: "nein" };

function seite(t, { titel, tiefe, aktiv, gegen, inhalt, beschreibung, pfad }) {
  const up = "../".repeat(tiefe);            // zur Wurzel der Sprache
  const root = up + (t.lang === "en" ? "../" : ""); // zur Wurzel der Seite
  const p = t.pfad;
  const nav = [[p.start, t.nav[0], "akten"], [p.regeln, t.nav[1], "regeln"], [p.labor, t.nav[2], "labor"]]
    .map(([h, n, k]) => `<a href="${up}${h}"${k === aktiv ? ' aria-current="page"' : ""}>${n}</a>`).join("");
  const o = t.lang === "de" ? T.en : T.de;
  let kopf = "";
  if (pfad) {
    const hier = fest(p.pre + pfad), dort = fest(o.pfad.pre + gegen);
    const de = t.lang === "de" ? hier : dort, en = t.lang === "en" ? hier : dort;
    kopf = `<link rel="canonical" href="${hier}">\n<link rel="alternate" hreflang="de" href="${de}">\n<link rel="alternate" hreflang="en" href="${en}">\n<link rel="alternate" hreflang="x-default" href="${de}">\n`;
    adressen.push({ hier, de, en });
  }
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titel)}</title>
<meta name="description" content="${esc(beschreibung)}">
${kopf}<link rel="stylesheet" href="${root}stil.css">
<script src="${root}alt.js" defer></script>
</head>
<body>
<a class="sprung" href="#inhalt">${t.sprung}</a>
<div class="rahmen">
<header class="kopf"><a class="marke" href="${up}${p.start}">Beweislage</a><nav class="wege" aria-label="${t.lang === "de" ? "Hauptwege" : "Main"}">${nav}<a href="${root}${o.pfad.pre}${gegen}" lang="${o.lang}" hreflang="${o.lang}">${t.andere}</a></nav></header>
<main id="inhalt">
${inhalt}
</main>
<p class="fuss">${t.fuss}</p>
</div>
</body>
</html>
`;
}

function start(t) {
  const d = datum(geprueft, t.lang);
  const zeilen = akten.map((a) => {
    const st = stempel(a);
    const zellen = a.stufen.map((s, i) => `<td data-f="${t.fragenKurz[i]}"><span class="w ${wklasse[s.wert]}">${t.wert[s.wert]}</span>${s.datum ? `<span class="dat">${datum(s.datum, t.lang)}</span>` : ""}</td>`).join("");
    return `<tr><th scope="row" class="akte"><a href="${t.pfad.akte(a.slug)}">${a.titel[t.lang]}</a><span class="stempel ${st} mobil-st">${t.stempel[st]}</span></th>${zellen}<td class="st"><span class="stempel ${st}" aria-hidden="true">${t.stempel[st]}</span></td></tr>`;
  }).join("\n");
  const inhalt = `<h1 class="frage">${t.frage}</h1>
<p class="unter">${t.unter}</p>
<section class="blatt" aria-labelledby="reg" data-geprueft="${geprueft}"><h2 id="reg">${t.register}</h2>
<p class="hinweis">${t.registerHinweis(d)}</p>
<p class="veraltet" hidden>${t.alt}</p>
<table class="register"><thead><tr><th scope="col">${t.akte}</th>${t.fragenKurz.map((f) => `<th scope="col">${f}</th>`).join("")}<th scope="col"><span class="vh">${t.lang === "de" ? "Stempel" : "Stamp"}</span></th></tr></thead><tbody>
${zeilen}
</tbody></table></section>
<section class="buero" aria-label="${t.lang === "de" ? "Das Büro" : "The office"}">${t.rollen.map(([n, x]) => `<div><h2>${n}</h2><p>${x}</p></div>`).join("")}</section>`;
  return seite(t, { titel: t.titel, tiefe: 0, aktiv: "akten", gegen: (t.lang === "de" ? T.en : T.de).pfad.start, inhalt, beschreibung: t.unter, pfad: t.pfad.start });
}

function qlink(id, t) { const q = quellen[id]; return `<a href="${esc(q.url)}" rel="noopener noreferrer">${esc((t.lang === "en" && q.name_en) || q.name)}</a>`; }

function akte(a, i, t) {
  const o = t.lang === "de" ? T.en : T.de;
  const st = stempel(a);
  const stufen = a.stufen.map((s, k) => {
    const wann = s.datum ? ` ${/^\d{4}$/.test(s.datum) ? t.seit : t.am} ${datum(s.datum, t.lang)}` : "";
    const aus = s.aussage ? `<p class="aussage">${t.aussage} <span class="w ${wklasse[s.aussage]}">${t.wert[s.aussage]}</span></p>` : "";
    return `<div class="stufe"><h3>${t.fragen[k]}</h3><span class="w ${wklasse[s.wert]}">${t.wert[s.wert]}${wann}</span><p>${s[t.lang]} <span class="quelle">${t.quelle}: ${s.q.map((id) => qlink(id, t)).join("; ")}.</span></p>${aus}</div>`;
  }).join("\n");
  const ids = [...new Set([...a.stufen.flatMap((s) => s.q), ...(a.neben || []).flatMap((n) => n.q)])];
  const rang = { primaer: 0, fach: 1, sekundaer: 2 };
  ids.sort((x, y) => rang[quellen[x].art] - rang[quellen[y].art]);
  const zeugen = ids.map((id) => { const q = quellen[id]; return `<li><b>${qlink(id, t)}</b><span><span class="art${q.art === "primaer" ? " erste" : ""}">${t.art[q.art]}.</span> ${esc(qdatum(q.datum, t.lang))}</span></li>`; }).join("\n");
  const neben = a.neben ? `<h2>${t.hNeben}</h2><p class="klein">${t.nebenHinweis}</p><ul class="neben">${a.neben.map((n) => `<li>${n[t.lang]} <span class="quelle">${t.quelle}: ${n.q.map((id) => qlink(id, t)).join("; ")}.</span></li>`).join("")}</ul>` : "";
  const zettel = a.stufen[1].wert === "ja" || a.stufen[1].wert === "autoren" ? `<p class="zettel">${t.zettel}</p>` : "";
  const inhalt = `<a class="zurueck" href="../${t.pfad.start}">${t.zurueck}</a>
<article class="blatt akte-blatt" data-geprueft="${geprueft}"><header class="akte-kopf"><div><p>${t.kopf(i + 1, datum(geprueft, t.lang))}</p><h1>${a.titel[t.lang]}</h1><p>${a.herkunft[t.lang]}</p></div><span class="stempel gross ${st}">${t.stempel[st]}</span></header>
<p class="veraltet" hidden>${t.alt}</p>
<div class="spalten"><div>
<h2>${t.hLehrling}</h2><p class="einfach">${a.lehrling[t.lang]}</p>
<h2>${t.hAnspruch}</h2><p class="anspruch">${a.anspruch[t.lang]}</p>
<h2>${t.hErmittler}</h2>
${stufen}
${neben}
</div><aside>
<h2>${t.hArchiv}</h2><ul class="zeugen">
${zeugen}
</ul>
<h2>${t.hOffen}</h2><ul class="unklar">${a.offen[t.lang].map((x) => `<li>${x}</li>`).join("")}</ul>
<h2>${t.hVerlauf}</h2><ul class="verlauf">${a.verlauf.map(([d, de, en]) => `<li><time datetime="${d}">${datum(d, t.lang)}</time><span>${t.lang === "de" ? de : en}</span></li>`).join("")}</ul>
${zettel}
</aside></div></article>`;
  return seite(t, { titel: `${a.titel[t.lang]} – Beweislage`, tiefe: 1, aktiv: "", gegen: o.pfad.akte(a.slug), inhalt, beschreibung: a.lehrling[t.lang], pfad: t.pfad.akte(a.slug) });
}

// Kleiner Umsetzer für REGELN.md: Überschriften, Absätze, Listen, Tabellen, fett, Code.
export function md(text) {
  const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>");
  const out = []; const z = text.split("\n"); let i = 0;
  while (i < z.length) {
    const l = z[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = /^(#{1,3}) (.*)$/.exec(l))) { out.push(`<h${m[1].length + 0}>${inl(m[2])}</h${m[1].length}>`); i++; continue; }
    if (l.startsWith("|")) {
      const rows = []; while (i < z.length && z[i].startsWith("|")) { rows.push(z[i].slice(1, -1).split("|").map((c) => c.trim())); i++; }
      const [h, , ...b] = rows;
      out.push(`<div class="tabelle"><table><thead><tr>${h.map((c) => `<th scope="col">${inl(c)}</th>`).join("")}</tr></thead><tbody>${b.map((r) => `<tr>${r.map((c) => `<td>${inl(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); continue;
    }
    if (/^(- |\d+\. )/.test(l)) {
      const ord = /^\d/.test(l); const items = [];
      while (i < z.length && /^(- |\d+\. |  )/.test(z[i]) && z[i].trim()) { if (/^(- |\d+\. )/.test(z[i])) items.push(z[i].replace(/^(- |\d+\. )/, "")); else items[items.length - 1] += " " + z[i].trim(); i++; }
      out.push(`<${ord ? "ol" : "ul"}>${items.map((x) => `<li>${inl(x)}</li>`).join("")}</${ord ? "ol" : "ul"}>`); continue;
    }
    const p = []; while (i < z.length && z[i].trim() && !/^(#|\||- |\d+\. )/.test(z[i])) { p.push(z[i]); i++; }
    out.push(`<p>${inl(p.join(" "))}</p>`);
  }
  return out.join("\n");
}

function regeln(t) {
  const roh = md(readFileSync(join(wurzel, "REGELN.md"), "utf8"));
  const vor = t.lang === "en" ? `<p class="hinweis">The rules are kept in German, the working language of the project. In short: four separate questions per file, never added up; every entry needs a source and a date; “formally checked” only counts once someone independent of the authors has replayed the proof; a computed result is evidence, never a proof; the site is independent of the Clay Mathematics Institute.</p><div lang="de">` : "<div>";
  const inhalt = `<article class="blatt text">${vor}${roh}</div></article>`;
  return seite(t, { titel: `${t.regelnTitel} – Beweislage`, tiefe: 0, aktiv: "regeln", gegen: (t.lang === "de" ? T.en : T.de).pfad.regeln, inhalt, beschreibung: t.regelnTitel, pfad: t.pfad.regeln });
}
function labor(t) {
  const inhalt = `<article class="blatt text"><h1>${t.laborTitel}</h1><p>${t.labor[0]}</p>${t.labor[1].map(([h, x]) => `<h2>${h}</h2><p>${x}</p>`).join("")}</article>`;
  return seite(t, { titel: `${t.laborTitel} – Beweislage`, tiefe: 0, aktiv: "labor", gegen: (t.lang === "de" ? T.en : T.de).pfad.labor, inhalt, beschreibung: t.labor[0], pfad: t.pfad.labor });
}

export function bauen() {
  if (existsSync(ziel)) rmSync(ziel, { recursive: true });
  adressen.length = 0;
  const schreib = (pfad, text) => { const f = join(ziel, pfad); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text); };
  for (const t of [T.de, T.en]) {
    const pre = t.pfad.pre;
    schreib(pre + t.pfad.start, start(t));
    akten.forEach((a, i) => schreib(pre + t.pfad.akte(a.slug), akte(a, i, t)));
    schreib(pre + t.pfad.regeln, regeln(t));
    schreib(pre + t.pfad.labor, labor(t));
  }
  schreib("404.html", seite(T.de, { titel: "Nicht gefunden – Beweislage", tiefe: 0, aktiv: "", gegen: "index.html", beschreibung: T.de.nf[0],
    inhalt: `<article class="blatt text"><h1>${T.de.nf[0]}</h1><p>${T.de.nf[1]} <a href="/">${T.de.nf[2]}</a></p><p lang="en">${T.en.nf[0]}. <a href="/en/">${T.en.nf[2]}</a></p></article>` }).replaceAll('href="stil.css"', 'href="/stil.css"').replaceAll('src="alt.js"', 'src="/alt.js"').replaceAll('href="index.html"', 'href="/"').replaceAll('href="regeln.html"', 'href="/regeln.html"').replaceAll('href="labor.html"', 'href="/labor.html"').replaceAll('href="en/index.html"', 'href="/en/"'));
  cpSync(join(wurzel, "bau/statisch"), ziel, { recursive: true });
  schreib("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${adressen.map((a) => `<url><loc>${a.hier}</loc><lastmod>${geprueft}</lastmod><xhtml:link rel="alternate" hreflang="de" href="${a.de}"/><xhtml:link rel="alternate" hreflang="en" href="${a.en}"/></url>`).join("\n")}\n</urlset>\n`);
  schreib("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${BASIS}/sitemap.xml\n`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { bauen(); console.log("site/ gebaut:", akten.length, "Akten, 2 Sprachen"); }
