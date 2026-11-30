"""Verfahrensprobe auf bekanntem Gelände: Wie viel bringen die Regeln E und X? Keine Auswertung als Ergebnis.
Aufruf: python3 probe_verfahren.py"""
import multiprocessing, sys, time
from pysat.solvers import Solver
import formel, s1

def lauf(n, k, e, x, fest, kanal):
    kl, o, s, a = formel.kodierung(n, k, s1.summenbits(n), e, x)
    with Solver(name="cadical153", bootstrap_with=kl + [[s[w]] for w in fest]) as L:
        kanal.put(L.solve())

def frage(n, k, e, x, fest=(), grenze=300):
    kanal = multiprocessing.Queue(); p = multiprocessing.Process(target=lauf, args=(n, k, e, x, fest, kanal))
    t = time.time(); p.start()
    try: r = kanal.get(timeout=grenze)
    except Exception: r = None
    p.terminate(); p.join(); return r, round(time.time() - t, 1)

if __name__ == "__main__":
    print("Richtigkeit: SUM_3 (5 ja, 4 nein), SUM_4 (9 ja, 8 nein), SUM_5 (11 ja)")
    for n, k, soll in ((3, 5, True), (3, 4, False), (4, 9, True), (4, 8, False), (5, 11, True)):
        for e, x in ((True, False), (False, True), (True, True)):
            r, d = frage(n, k, e, x)
            print(f"  n={n} k={k} E={e} X={x}: {r} in {d}s {'ok' if r == soll else 'FALSCH' if r is not None else 'offen'}", flush=True)
    print("Tempo: SUM_5 mit 10 Gattern als ein Block, je 300 s")
    for e, x in ((False, False), (True, False), (False, True), (True, True)):
        print(f"  E={e} X={x}:", frage(5, 10, e, x), flush=True)
