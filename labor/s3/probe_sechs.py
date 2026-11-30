"""Machbarkeitsprobe für S3 (keine Auswertung als Ergebnis): Wie schwer sind Teilfragen von SUM_6 mit k Gattern,
wenn die Eingangsknoten des zweiten und dritten Gatters festgelegt sind? Aufruf: python3 probe_sechs.py k Grenze Anzahl"""
import multiprocessing, random, sys, time
from multiprocessing.pool import ThreadPool
from pysat.solvers import Solver
import formel, s1

N = 6
k, grenze, anzahl = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3])

def wahlen(tiefe=3):
    def rek(i, vor, folge):
        if i == N + tiefe:
            yield tuple(folge); return
        for j in range(i):
            for l in range(j + 1, i):
                if l != i - 1 and j != i - 1 and (l, j) < (vor[1], vor[0]):
                    continue
                benutzt = {0, 1} | {x for _, a, b in folge for x in (a, b)} | {j, l}
                if any(e in benutzt and e - 1 not in benutzt for e in range(1, N)):   # Regel E schließt das aus
                    continue
                yield from rek(i + 1, (j, l), folge + [(i, j, l)])
    return list(rek(N + 1, (0, 1), []))

def lauf(w, kanal):
    kl, o, s, a = formel.kodierung(N, k, s1.summenbits(N))
    with Solver(name="cadical153", bootstrap_with=kl + [[s[x]] for x in w]) as L:
        kanal.put(L.solve())

def frage(w):
    kanal = multiprocessing.Queue(); p = multiprocessing.Process(target=lauf, args=(w, kanal))
    t = time.time(); p.start()
    try: r = kanal.get(timeout=grenze)
    except Exception: r = None
    p.terminate(); p.join(); return w, r, round(time.time() - t, 1)

if __name__ == "__main__":
    W = wahlen(); random.seed(11); probe = random.sample(W, min(anzahl, len(W)))
    print("Teilfragen:", len(W), flush=True)
    with ThreadPool(2) as pool:
        erg = list(pool.imap(frage, probe))
    for e in erg: print(e, flush=True)
    print("beantwortet:", sum(1 for _, r, _ in erg if r is not None), "von", len(erg), "| davon ja:", sum(1 for _, r, _ in erg if r))
