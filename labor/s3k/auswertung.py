"""Auswertung von S3K aus der Stand-Datei, unabhängig von der Buchführung in s3k.py.

Baut den Baum der Teilfragen neu auf und prüft: Zur Wurzel und zu jeder zerlegten Teilfrage gehören alle Kinder
und eine Restfrage; jedes Blatt und jede Restfrage hat "nein" und einen von drat-trim bestätigten Beweis.
Aufruf: python3 auswertung.py
"""
import collections, json, os, sys
hier = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(hier, "..", "s3")); sys.path.insert(0, os.path.join(hier, "..", "s1"))
from s3 import kinder


def pruefe(datei, n=6):
    eintraege = [json.loads(z) for z in open(datei)]
    teil = {json.dumps(e["fest"]): e for e in eintraege if e["art"] == "teil"}
    rest = {json.dumps(e["fest"]): e for e in eintraege if e["art"] == "rest"}
    luecken, tiefen, offene, besucht = [], collections.Counter(), [[]], 0
    gut = lambda e: e is not None and e["antwort"] == "nein" and e.get("pruefung") == "VERIFIED"
    while offene:
        fest = offene.pop()
        if not gut(rest.get(json.dumps(fest))):
            luecken.append(("Restfrage", fest))
        for _, j, l in kinder(n, fest):
            kind = fest + [[len(fest) + n + 1, j, l]]
            e = teil.get(json.dumps(kind)); besucht += 1
            if e is not None and e["antwort"] == "offen":
                offene.append(kind)
            elif gut(e):
                tiefen[len(kind)] += 1
            else:
                luecken.append(("Teilfrage", kind))
    nein = [e for e in eintraege if e["antwort"] == "nein"]
    return {"eintraege": len(eintraege), "teilfragen_im_baum": besucht, "blaetter": sum(tiefen.values()), "blaetter_nach_tiefe": dict(sorted(tiefen.items())),
            "restfragen": len(rest), "anzahl_luecken": len(luecken), "luecken": luecken[:5], "ueberzaehlig": len(teil) - besucht,
            "bestaetigt": sum(1 for e in nein if e.get("pruefung") == "VERIFIED"), "laengste_loesung_s": max(e["sekunden"] for e in nein),
            "laengste_pruefung_s": max(e["pruefsekunden"] for e in nein), "beweise_gb": round(sum(e["beweis_mb"] for e in nein) / 1000, 1)}


if __name__ == "__main__":
    erg = pruefe(os.path.join(hier, "stand-n6-k12.jsonl"))
    print(json.dumps(erg, indent=1, ensure_ascii=False))
    with open(os.path.join(hier, "auswertung.json"), "w") as d:
        json.dump(erg, d, indent=1, ensure_ascii=False)
    print("lückenlos und alles bestätigt:", erg["anzahl_luecken"] == 0 and erg["ueberzaehlig"] == 0)
