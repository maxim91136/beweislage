"""Verfahrensprobe: Welcher Löser ist bei "SUM_5 mit 10 Gattern" (Regeln E und X, ein Block) am schnellsten?
Keine Auswertung als Ergebnis. Aufruf: python3 probe_loeser.py"""
import multiprocessing, time
from multiprocessing.pool import ThreadPool
from pysat.solvers import Solver
import formel, s1

def lauf(name, kanal):
    kl = formel.kodierung(5, 10, s1.summenbits(5))[0]
    with Solver(name=name, bootstrap_with=kl) as L:
        kanal.put(L.solve())

def frage(name, grenze=420):
    kanal = multiprocessing.Queue(); p = multiprocessing.Process(target=lauf, args=(name, kanal))
    t = time.time(); p.start()
    try: r = kanal.get(timeout=grenze)
    except Exception: r = None
    p.terminate(); p.join(); return name, r, round(time.time() - t, 1)

if __name__ == "__main__":
    with ThreadPool(2) as pool:
        for z in pool.imap(frage, ["cadical195", "cadical300", "glucose42", "maplechrono"]):
            print(z, flush=True)
