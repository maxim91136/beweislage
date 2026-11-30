"""Experiment B4: Führer, Faktor c und S für die Rang-0-Kurven aus B1, ohne PARI.

Festlegung: REGELN.md, Abschnitt 8, Version 1.6. Aufruf: python3 b4.py [Prozesse]
Lädt PARI nicht. Vergleichswerte stehen in vergleich.json (erzeugt von vergleichswerte.py).
"""
import json, os, sys, time
from multiprocessing import Pool
hier = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(hier, "..", "b2"))
import eigen
import b2


def messen(z):
    k = z["kurve"]
    try:
        N, tam, T, c = eigen.faktor_c(k)
        L = b2.l_wert(k, N)
        return {"kurve": k, "fuehrer": N, "tamagawa": tam, "torsion": T, "c": float(c), "L": L, "S": L / float(c)}
    except Exception as fehler:
        return {"kurve": k, "fehler": str(fehler)[:160]}


if __name__ == "__main__":
    assert "cypari2" not in sys.modules
    prozesse = int(sys.argv[1]) if len(sys.argv) > 1 else 2
    vergleich = json.load(open(os.path.join(hier, "vergleich.json")))
    t0 = time.time()
    with Pool(prozesse) as pool:
        erg = pool.map(messen, vergleich, chunksize=50)
    funde, werte, gr_c, gr_s = [], {}, 0.0, 0.0
    for e, v in zip(erg, vergleich, strict=False):
        if "fehler" in e:
            funde.append({**e, "grund": "Programmfehler"}); continue
        ab_c = abs(e["c"] - v["c_pari"]) / v["c_pari"]; ab_s = abs(e["S"] - v["n_b1"])
        e.update(abw_c=ab_c, abw_S=ab_s)
        gruende = [g for g, ok in (("Führer", e["fuehrer"] == v["fuehrer_pari"]), ("c", ab_c < 1e-9), ("S", ab_s < 1e-8)) if not ok]
        if gruende:
            funde.append({**e, "grund": ", ".join(gruende), "pari": v})
        else:
            gr_c = max(gr_c, ab_c); gr_s = max(gr_s, ab_s)
            werte[f"S = {v['n_b1']}"] = werte.get(f"S = {v['n_b1']}", 0) + 1
    aus = {"experiment": "B4", "regelversion": "1.6", "kurven": len(erg), "bestanden": sum(werte.values()), "werte": dict(sorted(werte.items())),
           "moegliche_funde": funde, "groesste_abweichung_c": gr_c, "groesste_abweichung_S": gr_s,
           "laufzeit_sekunden": round(time.time() - t0, 1), "zeilen": erg}
    json.dump(aus, open(os.path.join(hier, "ergebnis.json"), "w"))
    print(json.dumps({k: v for k, v in aus.items() if k != "zeilen"}, indent=1)[:5000])
