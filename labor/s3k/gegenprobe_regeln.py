"""Gegenprobe der Regeln E und X an kleinen Fällen mit bekannter Antwort.

Ziele: die Parität und dazu ein oder zwei weitere symmetrische, normale Funktionen über n Eingängen
(eine symmetrische Funktion hängt nur von der Zahl der Einsen ab). Für jedes Ziel wird die kleinste Gatterzahl
zweimal bestimmt: mit der Formel aus S1 (ohne E und X) und mit der Formel aus S3 (mit E und X), dazu mit nur E und nur X.
Die Regeln sind nur dann richtig, wenn alle vier Zahlen übereinstimmen. Aufruf: python3 gegenprobe_regeln.py N [grenze_k]
"""
import itertools, json, os, sys, time
hier = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(hier, "..", "s1")); sys.path.insert(0, os.path.join(hier, "..", "s3"))
import s1, formel
from pysat.solvers import Solver


def symmetrisch(n, werte):
    """Wertetabelle der symmetrischen Funktion mit werte[c] = Wert bei c Einsen."""
    return sum(1 << t for t in range(1 << n) if werte[bin(t).count("1")])


def kleinste(n, ziele, art, k_max):
    for k in range(1, k_max + 1):
        if art == "s1":
            kl = s1.kodierung(n, k, ziele, symmetrisch=True)[0]
        else:
            kl = formel.kodierung(n, k, ziele, regel_e="e" in art, regel_x="x" in art)[0]
        with Solver(name="cadical153", bootstrap_with=kl) as L:
            if L.solve():
                return k
    return None


if __name__ == "__main__":
    n = int(sys.argv[1]); k_max = int(sys.argv[2]) if len(sys.argv) > 2 else 12; zahl = int(sys.argv[3]) if len(sys.argv) > 3 else 2
    paritaet = symmetrisch(n, [c % 2 for c in range(n + 1)])
    andere = [symmetrisch(n, (0,) + w) for w in itertools.product((0, 1), repeat=n)]
    andere = [f for f in andere if f not in (0, paritaet)]
    faelle = [[paritaet]] + [[paritaet, f] for f in andere]
    if zahl >= 3:
        faelle += [[paritaet, f, g] for f, g in itertools.combinations(andere, 2)]
    aus, abweichungen, t0 = [], 0, time.time()
    stand = os.path.join(hier, f"gegenprobe-n{n}.jsonl")                 # fortsetzbar: fertige Fälle stehen hier
    fertig = {}
    if os.path.exists(stand):
        for zeile in open(stand):
            e = json.loads(zeile); fertig[json.dumps(e["ziele"])] = e["kleinste"]
    for ziele in faelle:
        z = fertig.get(json.dumps(ziele))
        if z is None:
            z = {art: kleinste(n, ziele, art, k_max) for art in ("s1", "e", "x", "ex")}
            with open(stand, "a") as d:
                d.write(json.dumps({"ziele": ziele, "kleinste": z}) + "\n")
        if len(set(z.values())) != 1:
            abweichungen += 1
            print("ABWEICHUNG", ziele, z, flush=True)
        aus.append({"ziele": ziele, "kleinste": z})
        print(len(aus), ziele, z, flush=True)
    ergebnis = {"n": n, "faelle": len(faelle), "abweichungen": abweichungen, "ohne_antwort_bis_k": sum(1 for a in aus if a["kleinste"]["s1"] is None),
                "verteilung": {str(k): sum(1 for a in aus if a["kleinste"]["s1"] == k) for k in range(1, k_max + 1)}, "sekunden": round(time.time() - t0), "einzeln": aus}
    json.dump(ergebnis, open(os.path.join(hier, f"gegenprobe-n{n}.json"), "w"), indent=1)
    print({x: ergebnis[x] for x in ("n", "faelle", "abweichungen", "ohne_antwort_bis_k", "verteilung", "sekunden")})
