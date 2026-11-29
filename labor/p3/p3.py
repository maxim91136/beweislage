"""Experiment P3: Beweisprotokolle für jedes "kein Schaltkreis mit k Gattern" aus P1.

Festlegung: REGELN.md, Abschnitt 8, Version 1.4. Aufruf: python3 p3.py PFAD_ZU_DRAT_TRIM [Prozesse]
"""
import json, os, subprocess, sys, tempfile, time
from multiprocessing import Pool
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "p1"))
from pysat.solvers import Solver
from pysat.formula import CNF
import p1

ZEITGRENZE = 20 * 60
DRAT = None


def init(pfad):
    """Gibt jedem Arbeitsprozess den Pfad zum Prüfprogramm (auf dem Mac starten die Prozesse frisch)."""
    global DRAT
    DRAT = pfad


def fall(arg):
    funktion, k = arg
    kl, _, _ = p1.kodierung(funktion, k)
    t = time.time()
    with Solver(name="cadical153", bootstrap_with=kl, with_proof=True) as s:
        if s.solve():
            return funktion, k, "Löser findet einen Schaltkreis", 0, 0.0
        beweis = s.get_proof()
    with tempfile.TemporaryDirectory() as ordner:
        cnf, drat = os.path.join(ordner, "f.cnf"), os.path.join(ordner, "f.drat")
        CNF(from_clauses=kl).to_file(cnf)
        with open(drat, "w") as d:
            d.write("\n".join(beweis) + "\n")
        try:
            aus = subprocess.run([DRAT, cnf, drat, "-t", str(ZEITGRENZE)], capture_output=True, text=True, timeout=ZEITGRENZE + 60).stdout
        except subprocess.TimeoutExpired:
            return funktion, k, "Zeitgrenze", len(beweis), time.time() - t
    urteil = "angenommen" if "s VERIFIED" in aus else ("Zeitgrenze" if "TIMEOUT" in aus.upper() else "abgelehnt")
    return funktion, k, urteil, len(beweis), time.time() - t


if __name__ == "__main__":
    DRAT = os.path.abspath(sys.argv[1])
    prozesse = int(sys.argv[2]) if len(sys.argv) > 2 else 2
    p1erg = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "p1", "ergebnis.json")))
    faelle = [(int(a["vertreter"], 16), k) for a in p1erg["akten"] for k in range(1, a["gatter"])]
    faelle.sort(key=lambda x: x[1])
    t0 = time.time()
    # Arbeitsprozesse nach je 40 Fällen erneuern: Die Löser-Bibliothek gibt die Datei des Beweisprotokolls
    # nicht wieder frei, und macOS erlaubt nur wenige offene Dateien je Prozess.
    with Pool(prozesse, initializer=init, initargs=(DRAT,), maxtasksperchild=40) as pool:
        erg = pool.map(fall, faelle, chunksize=1)
    zaehl = {}
    for _, _, u, _, _ in erg:
        zaehl[u] = zaehl.get(u, 0) + 1
    aus = {"experiment": "P3", "regelversion": "1.4", "faelle": len(faelle), "urteile": zaehl,
           "beweiszeilen_gesamt": sum(e[3] for e in erg), "laengster_fall_sekunden": round(max(e[4] for e in erg), 1),
           "laufzeit_sekunden": round(time.time() - t0, 1),
           "zeilen": [{"vertreter": f"{f:04x}", "k": k, "urteil": u, "beweiszeilen": n} for f, k, u, n, _ in erg]}
    json.dump(aus, open("ergebnis.json", "w"))
    print(json.dumps({k: v for k, v in aus.items() if k != "zeilen"}, indent=1))
