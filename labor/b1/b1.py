"""Experiment B1: Ist der von Birch und Swinnerton-Dyer vorhergesagte Wert S eine ganze Quadratzahl?

Festlegung: REGELN.md, Abschnitt 8, Version 1.3 (vor der Rechnung committet).
Aufruf: python3 b1.py [Anzahl Prozesse]
"""
import itertools, json, math, sys, time, platform
from multiprocessing import Pool
import cypari2

KONTROLLE = [0, -1, 1, -929, -10595]
MAX_FUEHRER = 100000
TOLERANZ = 1e-8
STELLEN = (38, 77)
pari = None


def start():
    global pari
    pari = cypari2.Pari()
    pari.allocatemem(1 << 30, silent=True)


def familie():
    p = cypari2.Pari()
    kurven = []
    for a1, a3 in itertools.product((0, 1), repeat=2):
        for a2 in (-1, 0, 1):
            for a4 in range(-20, 21):
                for a6 in range(-100, 101):
                    v = [a1, a2, a3, a4, a6]
                    E = p.ellinit(v)
                    if len(E) == 0:
                        continue                      # keine elliptische Kurve
                    if [int(c) for c in p.ellminimalmodel(E)[:5]] != v:
                        continue                      # nicht das reduzierte Minimalmodell
                    N = int(p.ellglobalred(E)[0])
                    if N <= MAX_FUEHRER:
                        kurven.append((v, N))
    return kurven


def messen(arg):
    v, N, stellen = arg
    pari.default("realprecision", stellen)
    E = pari.ellinit(v)
    try:
        r, L = pari.ellanalyticrank(E)
        r = int(r)
        if r >= 2:
            return v, N, r, None, "Rang ab 2"
        c = pari.ellbsd(E)
        if r == 0:
            S = L / c
        else:
            rk = pari.ellrank(E)
            if int(rk[0]) != 1 or int(rk[1]) != 1 or len(rk[3]) != 1:
                return v, N, r, None, "ellrank liefert nicht Rang 1 mit einem Punkt"
            P = pari.ellsaturation(E, rk[3], 100)
            S = L / (c * pari.ellheight(E, P[0]))
        return v, N, r, float(S), None
    except Exception as fehler:                       # wird protokolliert, nicht verschluckt
        return v, N, None, None, "Fehler: " + str(fehler)[:120]


def urteil(S):
    n = round(S)
    if n < 1 or abs(S - n) >= TOLERANZ:
        return None, "nicht ganzzahlig"
    if math.isqrt(n) ** 2 != n:
        return n, "keine Quadratzahl"
    return n, "besteht"


if __name__ == "__main__":
    prozesse = int(sys.argv[1]) if len(sys.argv) > 1 else 2
    t0 = time.time()
    kurven = familie() + [(KONTROLLE, None)]
    laeufe = []
    with Pool(prozesse, initializer=start) as pool:
        for stellen in STELLEN:
            laeufe.append(pool.map(messen, [(v, N, stellen) for v, N in kurven], chunksize=200))
    zeilen, funde, ungeprueft, werte = [], [], {}, {}
    for a, b in zip(*laeufe, strict=False):
        v, N, r, S1, grund = a
        S2 = b[3]
        if grund or b[4]:
            g = grund or b[4]
            ungeprueft[g] = ungeprueft.get(g, 0) + 1
            zeilen.append({"kurve": v, "fuehrer": N, "rang": r, "ungeprueft": g})
            continue
        (n1, u1), (n2, u2) = urteil(S1), urteil(S2)
        zeile = {"kurve": v, "fuehrer": N, "rang": r, "S38": S1, "S77": S2, "n": n1, "urteil": u1 if u1 == u2 and n1 == n2 else "Läufe uneins"}
        zeilen.append(zeile)
        if zeile["urteil"] != "besteht":
            funde.append(zeile)
        else:
            schl = f"Rang {r}, S = {n1}"
            werte[schl] = werte.get(schl, 0) + 1
    kontrolle = zeilen[-1]
    aus = {
        "experiment": "B1", "regelversion": "1.3", "kurven_in_familie": len(kurven) - 1,
        "geprueft": sum(werte.values()), "werte": dict(sorted(werte.items())), "ungeprueft": ungeprueft,
        "moegliche_funde": funde, "kontrolle": kontrolle,
        "pari": str(cypari2.Pari().version()), "python": platform.python_version(), "laufzeit_sekunden": round(time.time() - t0, 1),
        "zeilen": zeilen,
    }
    with open("ergebnis.json", "w") as d:
        json.dump(aus, d)
    print(json.dumps({k: aus[k] for k in aus if k != "zeilen"}, indent=1)[:6000])
