"""Experiment P1: kleinste Schaltkreise aller Booleschen Funktionen mit vier Eingängen.

Festlegung: REGELN.md, Abschnitt 8, Version 1.2 (vor der Rechnung committet).
Aufruf: python3 p1.py [Anzahl Prozesse]
"""
import itertools, json, sys, time, platform
from multiprocessing import Pool
import numpy as np
import pysat
from pysat.solvers import Solver
import pruef

LOESER = ["cadical153", "glucose4"]   # erster sucht, beide müssen jedes "nein" bestätigen
EINGAENGE = [0xAAAA, 0xCCCC, 0xF0F0, 0xFF00]
MAXK = 8


def klassen():
    """Fasst alle 65536 Funktionen zu Klassen zusammen (Eingänge vertauschen/verneinen, Ergebnis verneinen)."""
    f = np.arange(65536, dtype=np.uint32)
    kleinstes = np.full(65536, 0xFFFFFFFF, dtype=np.uint32)
    for perm in itertools.permutations(range(4)):
        for neg in range(16):
            g = np.zeros(65536, dtype=np.uint32)
            for zeile in range(16):
                bits = [((zeile >> i) & 1) ^ ((neg >> i) & 1) for i in range(4)]
                quelle = sum(bits[perm[i]] << i for i in range(4))
                g |= ((f >> quelle) & 1) << zeile
            kleinstes = np.minimum(kleinstes, np.minimum(g, g ^ 0xFFFF))
    vertreter, groesse = np.unique(kleinstes, return_counts=True)
    return [int(v) for v in vertreter], [int(g) for g in groesse]


def kodierung(funktion, k):
    """Erfüllbar genau dann, wenn es eine normale Kette mit k Gattern für die Funktion gibt."""
    assert funktion & 1 == 0, "Vertreter muss normal sein (Wert 0 bei lauter Nullen)"
    zaehler = itertools.count(1)
    x = {(i, t): next(zaehler) for i in range(4, 4 + k) for t in range(16)}
    o = {(i, ab): next(zaehler) for i in range(4, 4 + k) for ab in (1, 2, 3)}   # w00 ist fest 0
    s = {(i, j, l): next(zaehler) for i in range(4, 4 + k) for j in range(i) for l in range(j + 1, i)}
    kl = []

    def lit(i, t, wert):
        """Literal für 'Knoten i hat in Zeile t den Wert wert', oder True/False bei Eingängen."""
        if i < 4:
            return ((t >> i) & 1) == wert
        return x[i, t] if wert else -x[i, t]

    for i in range(4, 4 + k):
        wahl = [s[i, j, l] for j in range(i) for l in range(j + 1, i)]
        kl.append(wahl)
        kl.extend([-a, -b] for a, b in itertools.combinations(wahl, 2))
        # keine nutzlosen Verknüpfungen: konstant 0, nur erster Eingang, nur zweiter Eingang
        kl.append([o[i, 1], o[i, 2], o[i, 3]])
        kl.append([o[i, 1], -o[i, 2], -o[i, 3]])
        kl.append([-o[i, 1], o[i, 2], -o[i, 3]])
        for j in range(i):
            for l in range(j + 1, i):
                for t in range(16):
                    for a in (0, 1):
                        for b in (0, 1):
                            la, lb = lit(j, t, a), lit(l, t, b)
                            if la is False or lb is False:
                                continue
                            vor = [-s[i, j, l]] + [-v for v in (la, lb) if v is not True]
                            ab = 2 * a + b
                            if ab == 0:
                                kl.append(vor + [-x[i, t]])
                            else:
                                kl.append(vor + [-o[i, ab], x[i, t]])
                                kl.append(vor + [o[i, ab], -x[i, t]])
        if i < 4 + k - 1:   # jedes Gatter außer dem letzten wird später verwendet
            kl.append([s[m, j, l] for m in range(i + 1, 4 + k) for j in range(m) for l in range(j + 1, m) if i in (j, l)])
    letzter = 4 + k - 1
    for t in range(16):
        kl.append([x[letzter, t] if (funktion >> t) & 1 else -x[letzter, t]])
    return kl, o, s


def frage(funktion, k, name):
    kl, o, s = kodierung(funktion, k)
    with Solver(name=name, bootstrap_with=kl) as loeser:
        if not loeser.solve():
            return None
        wahr = set(v for v in loeser.get_model() if v > 0)
    kreis = []
    for i in range(4, 4 + k):
        (j, l), = [(j, l) for j in range(i) for l in range(j + 1, i) if s[i, j, l] in wahr]
        kreis.append((j, l, [0] + [int(o[i, ab] in wahr) for ab in (1, 2, 3)]))
    return kreis


def kosten(funktion):
    if funktion & 1:              # Ergebnis verneinen: gleiche Klasse, gleiche Kosten, aber normal
        funktion ^= 0xFFFF
    if funktion == 0 or funktion in EINGAENGE:
        return funktion, 0, [], 0
    neins = 0
    for k in range(1, MAXK + 1):
        kreis = frage(funktion, k, LOESER[0])
        if kreis is None:
            for anderer in LOESER[1:]:
                if frage(funktion, k, anderer) is not None:
                    raise RuntimeError(f"Löser uneins bei {funktion:04x}, k={k}")
            neins += 1
            continue
        if not pruef.stimmt(kreis, funktion):
            raise RuntimeError(f"Prüfprogramm lehnt Schaltkreis ab: {funktion:04x}, k={k}")
        return funktion, k, kreis, neins
    raise RuntimeError(f"Kein Schaltkreis bis {MAXK} Gatter für {funktion:04x}")


if __name__ == "__main__":
    prozesse = int(sys.argv[1]) if len(sys.argv) > 1 else 4
    start = time.time()
    vertreter, groesse = klassen()
    assert sum(groesse) == 65536
    with Pool(prozesse) as pool:
        ergebnisse = pool.map(kosten, vertreter, chunksize=1)
    dauer = time.time() - start
    tabelle = {}
    for (_f, k, _kreis, _neins), g in zip(ergebnisse, groesse, strict=False):
        z = tabelle.setdefault(k, [0, 0]); z[0] += 1; z[1] += g
    aus = {
        "experiment": "P1", "regelversion": "1.2", "klassen": len(vertreter),
        "tabelle": {str(k): {"klassen": v[0], "funktionen": v[1]} for k, v in sorted(tabelle.items())},
        "neins_doppelt_bestaetigt": sum(e[3] for e in ergebnisse),
        "loeser": LOESER, "pysat": pysat.__version__, "python": platform.python_version(), "numpy": np.__version__,
        "laufzeit_sekunden": round(dauer, 1),
        "akten": [{"vertreter": f"{f:04x}", "groesse": g, "gatter": k, "schaltkreis": kreis} for (f, k, kreis, _), g in zip(ergebnisse, groesse, strict=False)],
    }
    with open("ergebnis.json", "w") as d:
        json.dump(aus, d, indent=1)
    print(json.dumps({k: aus[k] for k in ("klassen", "tabelle", "neins_doppelt_bestaetigt", "laufzeit_sekunden")}, indent=1))
