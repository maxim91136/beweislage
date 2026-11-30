"""Experiment S2: SUM_5 braucht genau 11 Gatter? Zerlegung in Teilfragen.

Festlegung: REGELN.md, Abschnitt 8, Version 1.9. Aufruf: python3 s2.py [Prozesse]
"""
import json, multiprocessing, os, sys, time, platform
from multiprocessing.pool import ThreadPool
hier = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(hier, "..", "s1"))
import pysat
from pysat.solvers import Solver
import s1, pruef

N, ZEITGRENZE, LOESER = 5, 5 * 60, ["cadical153", "glucose4"]
ZIELE = s1.summenbits(N)


def wahlen():
    """Alle Wahlen der Eingangsknoten für das zweite und dritte Gatter (Knoten N+1 und N+2), die die Reihenfolge-Regel
    der Formel nicht schon ausschließt. Das erste Gatter (Knoten N) verknüpft die Eingänge 0 und 1."""
    def rek(i, vor, folge):
        if i == N + 3:
            yield tuple(folge); return
        for j in range(i):
            for l in range(j + 1, i):
                if l != i - 1 and j != i - 1 and (l, j) < (vor[1], vor[0]):
                    continue
                yield from rek(i + 1, (j, l), folge + [(i, j, l)])
    return list(rek(N + 1, (0, 1), []))


def _loese(k, zusatz, name, kanal):
    kl, o, s, a = s1.kodierung(N, k, ZIELE)
    kl = kl + ([[s[w]] for w in zusatz["fest"]] if "fest" in zusatz else [[-s[w] for w in wahl] for wahl in zusatz["verboten"]])
    with Solver(name=name, bootstrap_with=kl) as L:
        if not L.solve():
            kanal.put(("nein",)); return
        wahr = set(v for v in L.get_model() if v > 0)
    kreis = []
    for i in range(N, N + k):
        (j, l), = [(j, l) for j in range(i) for l in range(j + 1, i) if s[i, j, l] in wahr]
        kreis.append((j, l, [0] + [int(o[i, ab] in wahr) for ab in (1, 2, 3)]))
    kanal.put(("ja", kreis, [next(i for i in range(N, N + k) if a[m, i] in wahr) for m in range(len(ZIELE))]))


def frage(arg):
    k, zusatz, name, grenze = arg
    kanal = multiprocessing.Queue()
    p = multiprocessing.Process(target=_loese, args=(k, zusatz, name, kanal))
    t0 = time.time(); p.start()
    try:
        antwort = kanal.get(timeout=grenze)
    except Exception:
        antwort = ("offen",)
    p.terminate(); p.join()
    return antwort, round(time.time() - t0, 1)


if __name__ == "__main__":
    prozesse = int(sys.argv[1]) if len(sys.argv) > 1 else 2
    t0 = time.time(); W = wahlen()
    aus = {"experiment": "S2", "regelversion": "1.9", "teilfragen": len(W), "pysat": pysat.__version__, "python": platform.python_version()}
    with ThreadPool(prozesse) as pool:
        # Schritt 4 zuerst (kurz): ein Schaltkreis mit 11 Gattern
        aus["elf"] = {"gefunden": False, "versucht": 0}
        for i in range(0, len(W), prozesse):
            for (antw, dauer), w in zip(pool.map(frage, [(11, {"fest": w}, LOESER[0], 60) for w in W[i:i + prozesse]]), W[i:i + prozesse], strict=False):
                aus["elf"]["versucht"] += 1
                if antw[0] == "ja" and not aus["elf"]["gefunden"]:
                    aus["elf"].update(gefunden=True, wahl=w, schaltkreis=antw[1], ausgaenge=antw[2], nachgerechnet=pruef.summe_stimmt(N, antw[1], antw[2]), sekunden=dauer)
            if aus["elf"]["gefunden"]:
                break
        print("11 Gatter:", {k: v for k, v in aus["elf"].items() if k != "schaltkreis"}, flush=True)
        # Schritt 1: jede Teilfrage mit 10 Gattern, beide Löser
        zeilen = []
        for name in LOESER:
            erg = pool.map(frage, [(10, {"fest": w}, name, ZEITGRENZE) for w in W])
            zeilen.append(erg)
            print(name, {u: sum(1 for a, _ in erg if a[0] == u) for u in ("nein", "ja", "offen")}, "längste:", max(d for _, d in erg), "Summe:", round(sum(d for _, d in erg)), flush=True)
        aus["zehn"] = [{"wahl": w, **{name: {"antwort": zeilen[i][q][0][0], "sekunden": zeilen[i][q][1]} for i, name in enumerate(LOESER)}} for q, w in enumerate(W)]
        aus["zehn_gefunden"] = [{"wahl": w, "schaltkreis": zeilen[i][q][0][1], "ausgaenge": zeilen[i][q][0][2], "nachgerechnet": pruef.summe_stimmt(N, zeilen[i][q][0][1], zeilen[i][q][0][2])} for i in range(len(LOESER)) for q, w in enumerate(W) if zeilen[i][q][0][0] == "ja"]
        # Schritt 2: Restfrage
        aus["rest"] = {name: r[0][0] for name, r in zip(LOESER, pool.map(frage, [(10, {"verboten": W}, name, ZEITGRENZE) for name in LOESER]), strict=False)}
    aus["laufzeit_sekunden"] = round(time.time() - t0, 1)
    json.dump(aus, open(os.path.join(hier, "ergebnis.json"), "w"), indent=1)
    print(json.dumps({k: v for k, v in aus.items() if k not in ("zehn", "elf")}, indent=1)[:1500])
