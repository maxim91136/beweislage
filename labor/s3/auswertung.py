"""Auswertung von S3 aus den Stand-Dateien, unabhängig von der Buchführung in s3.py.

Prüft für jeden Löser, dass der Baum der Teilfragen lückenlos ist: Zur Wurzel und zu jeder Teilfrage ohne Antwort
("offen") gehören alle Kinder aus kinder() und eine Restfrage, und jedes Blatt hat die Antwort "nein".
Aufruf: python3 auswertung.py [n k]
"""
import json, os, sys, collections
hier = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, hier); sys.path.insert(0, os.path.join(hier, "..", "s1"))
from s3 import kinder


def pruefe(n, k, name):
    eintraege = [json.loads(z) for z in open(os.path.join(hier, f"stand-n{n}-k{k}-{name}.jsonl"))]
    teil = {tuple(map(tuple, e["fest"])): e for e in eintraege if e["art"] == "teil"}
    rest = {tuple(map(tuple, e["fest"])): e for e in eintraege if e["art"] == "rest"}
    fehlend, tiefen, offene = [], collections.Counter(), [()]
    besucht = 0
    while offene:
        fest = offene.pop()
        if rest.get(fest, {}).get("antwort") != "nein":
            fehlend.append(("Restfrage", fest))
        for _, j, l in kinder(n, [list(w) for w in fest]):
            kind = fest + ((len(fest) + n + 1, j, l),)
            e = teil.get(kind)
            besucht += 1
            if e is None:
                fehlend.append(("Teilfrage", kind))
            elif e["antwort"] == "offen":
                offene.append(kind)
            elif e["antwort"] == "nein":
                tiefen[len(kind)] += 1
            else:
                fehlend.append(("Antwort " + e["antwort"], kind))
    nein = [e["sekunden"] for e in eintraege if e["art"] == "teil" and e["antwort"] == "nein"]
    return {"loeser": name, "eintraege": len(eintraege), "teilfragen_im_baum": besucht, "blaetter_nein": sum(tiefen.values()),
            "blaetter_nach_tiefe": dict(sorted(tiefen.items())), "restfragen": len(rest), "luecken": fehlend[:5], "anzahl_luecken": len(fehlend),
            "laengste_nein_sekunden": max(nein), "summe_nein_sekunden": round(sum(nein)), "ueberzaehlig": len(teil) - besucht}


if __name__ == "__main__":
    n, k = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (6, 12)
    aus = [pruefe(n, k, name) for name in ("cadical153", "glucose4")]
    print(json.dumps(aus, indent=1, ensure_ascii=False))
    print("lückenlos bei beiden:", all(a["anzahl_luecken"] == 0 for a in aus))
