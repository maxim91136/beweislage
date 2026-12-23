// Chronik: alle datierten Ereignisse der sieben Akten auf einer Seite, als roter Faden (SVG) und als Liste.
// Quelle ist allein der Verlauf in daten/akten.mjs; hier entsteht keine neue Tatsache.
import { akten } from "../daten/akten.mjs";

const AB = "2026-09-01", TAG = 864e5;
const tage = (d) => (Date.parse(d) - Date.parse(AB)) / TAG;
const MONATE = { de: ["September", "Oktober", "November", "Dezember"], en: ["September", "October", "November", "December"] };

// Einträge des Büros selbst (eine Antwort ändert sich) sehen anders aus als Ereignisse von außen.
export const eigene = (text) => /^(Stufe|Question) \d/.test(text);

export function ereignisse() {
  return akten.flatMap((a, i) => a.verlauf.map(([datum, de, en]) => ({ akte: i, slug: a.slug, datum, de, en, eigen: eigene(de) })))
    .sort((x, y) => y.datum.localeCompare(x.datum) || x.akte - y.akte);
}

// Nadeln: je Akte und Tag eine, mit der Zahl der Einträge; eigen heißt, dass eine Änderung des Büros dabei ist. Nur Tage mit genauem Datum ab September 2026.
export function nadeln() {
  const m = new Map();
  for (const e of ereignisse()) {
    if (e.datum.length < 10 || e.datum < AB) continue;
    const k = `${e.akte} ${e.datum}`, n = m.get(k) || { akte: e.akte, von: e.datum, datum: e.datum, zahl: 0, eigen: false };
    n.zahl++; n.eigen ||= e.eigen; m.set(k, n);
  }
  return [...m.values()].sort((x, y) => x.datum.localeCompare(y.datum));
}

// Nadeln einer Akte, die im Bild näher als ein Finger beieinander stünden, werden eine. Ziel ist der jüngste Tag.
export const ABSTAND = 24;
export function gebuendelt(jeTag) {
  const reihe = nadeln().map((n) => ({ ...n, ort: tage(n.datum) * jeTag }));
  return akten.flatMap((_, i) => {
    const r = reihe.filter((n) => n.akte === i);
    for (;;) {
      const luecken = r.slice(1).map((n, k) => n.ort - r[k].ort), k = luecken.indexOf(Math.min(...luecken));
      if (k < 0 || luecken[k] >= ABSTAND) return r;
      const [a, b] = r.splice(k, 2), zahl = a.zahl + b.zahl;
      r.splice(k, 0, { akte: i, von: a.von, datum: b.datum, zahl, eigen: a.eigen || b.eigen, ort: (a.ort * a.zahl + b.ort * b.zahl) / zahl });
    }
  });
}

const z = (x) => Number(x.toFixed(1));

// Der Faden einer Akte: von Nadel zu Nadel, dazwischen hängt er leicht durch.
function faden(punkte, quer) {
  return punkte.map(([x, y], i) => {
    if (!i) return `M${z(x)} ${z(y)}`;
    const [px, py] = punkte[i - 1], hang = Math.min(9, Math.hypot(x - px, y - py) / 9);
    return `Q${z((x + px) / 2 + (quer ? 0 : hang))} ${z((y + py) / 2 + (quer ? hang : 0))} ${z(x)} ${z(y)}`;
  }).join("");
}

// quer: Zeit von links nach rechts (Desktop). Sonst von oben (neu) nach unten (alt), eine Spalte je Akte (Handy).
export function bild(t, quer, bis, tag) {
  const spanne = tage(bis) + 4;
  const B = quer ? 1040 : 322, H = quer ? 440 : 640, links = quer ? 214 : 40, oben = quer ? 40 : 34, rand = quer ? 16 : 14;
  const lang = quer ? B - links - rand : H - oben - rand, breit = quer ? H - oben - 10 : B - links - 6;
  const zeit = (d) => tage(d) / spanne * lang, spur = (i) => (i + .5) * breit / akten.length;
  const ort = (n) => quer ? [links + n.ort, oben + spur(n.akte)] : [links + spur(n.akte), oben + lang - n.ort];
  const alle = gebuendelt(lang / spanne);
  const monate = MONATE[t.lang].map((name, k) => {
    const d = `2026-${String(9 + k).padStart(2, "0")}-01`; if (d > bis) return "";
    const p = quer ? links + zeit(d) : oben + lang - zeit(d);
    return quer ? `<path class="gitter" d="M${z(p)} ${oben - 8}V${H - 6}"/><text class="monat" x="${z(p + 6)}" y="${oben - 16}">${name}</text>`
      : `<path class="gitter" d="M${links - 6} ${z(p)}H${B - 4}"/><text class="monat" x="0" y="${z(p - 6)}">${name.slice(0, 3)}</text>`;
  }).join("");
  const spuren = akten.map((a, i) => {
    const p = alle.filter((n) => n.akte === i).map(ort), m = spur(i);
    const name = quer ? `<text class="name" x="0" y="${z(oben + m + 5)}"><tspan class="nummer">${i + 1}</tspan> ${t.kurzname[a.slug]}</text>`
      : `<text class="nummer" x="${z(links + m)}" y="16" text-anchor="middle">${i + 1}</text>`;
    return `${name}${p.length ? `<path class="faden" d="${faden(p, quer)}"/>` : ""}`;
  }).join("");
  const koepfe = alle.map((n) => {
    const [x, y] = ort(n), r = n.zahl > 1 ? 9 : 6.5;
    const text = `${t.kurzname[akten[n.akte].slug]}, ${n.von === n.datum ? "" : `${tag(n.von)} – `}${tag(n.datum)}: ${n.zahl} ${t.chronik.eintrag[n.zahl > 1 ? 1 : 0]}`;
    const kopf = n.eigen ? `<rect class="eigen" x="${z(x - r)}" y="${z(y - r)}" width="${2 * r}" height="${2 * r}"/>` : `<circle class="nadel" cx="${z(x)}" cy="${z(y)}" r="${r}"/>`;
    return `<a href="#t-${n.datum}"><title>${text}</title><circle class="ziel" cx="${z(x)}" cy="${z(y)}" r="12"/>${kopf}${n.zahl > 1 ? `<text class="zahl${n.eigen ? " hell" : ""}" aria-hidden="true" x="${z(x)}" y="${z(y + 4)}" text-anchor="middle">${n.zahl}</text>` : ""}</a>`;
  }).join("");
  return `<svg class="rotfaden ${quer ? "quer" : "hoch"}" viewBox="0 0 ${B} ${H}" role="group" aria-label="${t.chronik.bild}">${monate}${spuren}${koepfe}</svg>`;
}
