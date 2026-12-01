// Gibt für vorschau.py die Angaben je Akte aus: Kürzel, Titel und Stempel in beiden Sprachen.
import { akten } from "../../daten/akten.mjs";
import { stempel, T } from "../bau.mjs";
console.log(JSON.stringify(akten.map((a, i) => ({
  slug: a.slug, nummer: i + 1, anzahl: akten.length, stempel: stempel(a),
  de: { titel: a.titel.de, stempel: T.de.stempel[stempel(a)] }, en: { titel: a.titel.en, stempel: T.en.stempel[stempel(a)] },
}))));
