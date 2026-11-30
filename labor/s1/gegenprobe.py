"""Gegenprobe der Reihenfolge-Regel aus s1.py: Mit ihr müssen für alle 222 Klassen mit vier Eingängen dieselben
Kosten herauskommen wie in P1 (dort ohne diese Regel gerechnet). Aufruf: python3 gegenprobe.py"""
import json, os, sys
from pysat.solvers import Solver
import s1

p1 = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "p1", "ergebnis.json")))
ab = 0
for a in p1["akten"]:
    f, k = int(a["vertreter"], 16), a["gatter"]
    if k == 0:
        continue
    for kk, soll in ((k, True), (k - 1, False)):
        if kk == 0:
            continue
        kl = s1.kodierung(4, kk, [f], symmetrisch=False)[0]
        with Solver(name="cadical153", bootstrap_with=kl) as loeser:
            if loeser.solve() != soll:
                ab += 1; print("weicht ab:", a["vertreter"], kk)
print("Klassen geprüft:", sum(1 for a in p1["akten"] if a["gatter"] > 0), "Abweichungen:", ab)
