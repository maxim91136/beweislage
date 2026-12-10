// Finanzierung der Rechenläufe: steht auf der Labor-Seite, beide Sprachen, ohne Konto-ID, Namen oder Adressen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { T, FINANZ, neu } from "../bau/bau.mjs";

const site = join(dirname(fileURLToPath(import.meta.url)), "..", "site");

test("Labor-Seite nennt den AWS-Antrag mit Betrag, Zeitraum, Datum und offenem Stand, nichts Privates", () => {
  for (const t of [T.de, T.en]) {
    const s = readFileSync(join(site, t.pfad.pre, t.pfad.labor), "utf8");
    const block = /<section class="finanz"[^]*?<\/section>/.exec(s)[0].replace(/ | /g, " ");
    assert.ok(block.includes(t.lang === "de" ? "10 000 $ für 12 Monate" : "USD 10,000 for 12 months"));
    assert.ok(block.includes(t.lang === "de" ? "09.12.2026" : "9 Dec 2026"));
    assert.match(block, t.lang === "de" ? /Entscheidung offen/ : /decision pending/);
    assert.match(block, t.lang === "de" ? /Ablehnung/ : /rejection/);
    assert.match(block, /Burstdeck/);
    assert.doesNotMatch(block, /\b\d{10,}\b|@|amazon\.com/i, "Konto-ID, Mailadresse oder Namen von AWS-Leuten gehören nicht auf die Seite");
  }
  assert.ok(neu.some((e) => e.id === "aws-antrag"));
  assert.match(FINANZ.stand, /^\d{4}-\d{2}-\d{2}$/);
});
