"""Experiment B2: L(E,1) für die Rang-0-Kurven aus B1, ohne PARI nachgerechnet.

Festlegung: REGELN.md, Abschnitt 8, Version 1.4. Aufruf: python3 b2.py
Dieses Programm verwendet PARI nicht. Aus B1 liest es nur Kurve, Führer und (für die Kontrollkurve) nichts weiter;
die Vergleichswerte L(E,1) von PARI stehen in vergleich.json, erzeugt von vergleichswerte.py.
"""
import json, math, os, time
import numpy as np

TOLERANZ = 1e-9


def primzahlen(grenze):
    sieb = np.ones(grenze + 1, dtype=bool); sieb[:2] = False
    for i in range(2, int(grenze ** 0.5) + 1):
        if sieb[i]:
            sieb[i * i::i] = False
    return [int(p) for p in np.nonzero(sieb)[0]]


_chi = {}
def chi(p):
    """Quadratischer Charakter modulo p als Tabelle: 1 Quadrat, -1 kein Quadrat, 0 für 0."""
    if p not in _chi:
        t = -np.ones(p, dtype=np.int64)
        t[(np.arange(1, p, dtype=np.int64) ** 2) % p] = 1
        t[0] = 0
        _chi[p] = t
    return _chi[p]


def a_p(kurve, p):
    """p + 1 minus Zahl der Punkte der Kurvengleichung modulo p (mit dem Punkt im Unendlichen)."""
    a1, a2, a3, a4, a6 = kurve
    if p == 2:
        n = sum((y * y + a1 * x * y + a3 * y - x ** 3 - a2 * x * x - a4 * x - a6) % 2 == 0 for x in (0, 1) for y in (0, 1))
        return 2 - n
    x = np.arange(p, dtype=np.int64)
    g = (4 * ((x * x % p * x + a2 * x * x + a4 * x + a6) % p) + (a1 * x + a3) ** 2) % p   # (2y + a1 x + a3)^2 = g(x)
    return -int(chi(p)[g].sum())


def l_wert(kurve, fuehrer, faktor=5):
    M = math.ceil(math.sqrt(fuehrer) * faktor)
    a = np.zeros(M + 1); a[1] = 1.0
    kpf = np.zeros(M + 1, dtype=np.int64)               # kleinster Primfaktor
    for p in primzahlen(M):
        if p * p <= M:
            v = kpf[p * p::p]; v[v == 0] = p
        kpf[p] = p
    kpf[kpf == 0] = np.arange(M + 1)[kpf == 0]
    ap = {}
    for n in range(2, M + 1):
        p = int(kpf[n])
        if p not in ap:
            ap[p] = a_p(kurve, p)
        m, e = n, 0
        while m % p == 0:
            m //= p; e += 1
        if m > 1:
            a[n] = a[p ** e] * a[m]                      # multiplikativ
        elif e == 1:
            a[n] = ap[p]
        elif fuehrer % p == 0:
            a[n] = ap[p] * a[n // p]                     # schlechte Primzahl
        else:
            a[n] = ap[p] * a[n // p] - p * a[n // (p * p)]
    n = np.arange(1, M + 1)
    return 2.0 * float(np.sum(a[1:] / n * np.exp(-2 * math.pi * n / math.sqrt(fuehrer))))


if __name__ == "__main__":
    hier = os.path.dirname(os.path.abspath(__file__))
    vergleich = json.load(open(os.path.join(hier, "vergleich.json")))
    t0 = time.time()
    zeilen, funde, groesste = [], [], 0.0
    for z in vergleich:
        eigen = l_wert(z["kurve"], z["fuehrer"])
        abw = abs(eigen - z["L_pari"]) / abs(z["L_pari"])
        if abw >= TOLERANZ:
            eigen = l_wert(z["kurve"], z["fuehrer"], faktor=10)
            abw = abs(eigen - z["L_pari"]) / abs(z["L_pari"])
            if abw >= TOLERANZ:
                funde.append({**z, "L_eigen": eigen, "abweichung": abw})
        groesste = max(groesste, abw)
        zeilen.append({"kurve": z["kurve"], "fuehrer": z["fuehrer"], "L_eigen": eigen, "L_pari": z["L_pari"], "abweichung": abw})
    aus = {"experiment": "B2", "regelversion": "1.4", "kurven": len(zeilen), "moegliche_funde": funde,
           "groesste_relative_abweichung": groesste, "numpy": np.__version__, "laufzeit_sekunden": round(time.time() - t0, 1), "zeilen": zeilen}
    json.dump(aus, open(os.path.join(hier, "ergebnis.json"), "w"))
    print(json.dumps({k: v for k, v in aus.items() if k != "zeilen"}, indent=1)[:3000])
