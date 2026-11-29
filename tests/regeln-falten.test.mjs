import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { falte, md } from "../bau/bau.mjs";

test("Regelseite: jedes Kapitel und jeder Unterpunkt ist einklappbar, kein Text geht verloren", () => {
  const roh = md(readFileSync(new URL("../REGELN.md", import.meta.url), "utf8"));
  const { kopf, kapitel } = falte(roh);
  const n2 = (roh.match(/<h2>/g) || []).length, n3 = (roh.match(/<h3>/g) || []).length;
  assert.equal((kapitel.match(/<details class="kap">/g) || []).length, n2);
  assert.equal((kapitel.match(/<details class="sub">/g) || []).length, n3);
  const text = (h) => h.replace(/<span class="kurz">[\s\S]*?<\/span>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, "");
  assert.equal(text(kopf + kapitel), text(roh));
});

test("Regelseite: Kurzfassung steht oben, Kapitel sind zu", () => {
  const h = readFileSync(new URL("../site/regeln.html", import.meta.url), "utf8");
  assert.ok(h.indexOf('class="kern"') < h.indexOf('class="puppe"'));
  assert.ok(!/<details[^>]* open/.test(h));
});
