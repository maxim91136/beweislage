"""Entwicklungsprobe für eigen.py gegen PARI, nur auf Kurven AUSSERHALB der Familie von B1 (|a4| > 20 oder |a6| > 100).
Fester Zufallswert 20261129. Aufruf: python3 entwicklung.py [Anzahl]"""
import random, sys
import cypari2
import eigen

pari = cypari2.Pari()
random.seed(20261129)
anzahl = int(sys.argv[1]) if len(sys.argv) > 1 else 3000
fehler = {"tate": 0, "fuehrer": 0, "torsion": 0, "periode": 0}; typen = {}; n = 0; tors = {}
while n < anzahl:
    grob = random.random() < 0.5
    k = [random.choice((0, 1)), random.choice((-1, 0, 1)), random.choice((0, 1)),
         random.randint(-300, 300) * (random.choice((1, 2, 3, 4, 6, 9, 12)) if grob else 1), random.randint(-3000, 3000) * (random.choice((1, 2, 4, 8, 27)) if grob else 1)]
    if abs(k[3]) <= 20 and abs(k[4]) <= 100: continue
    E = pari.ellinit(k)
    if len(E) == 0 or [int(c) for c in pari.ellminimalmodel(E)[:5]] != k: continue
    n += 1
    if n % 500 == 0: print('...', n, fehler, flush=True)
    N, c = 1, 1
    for p in eigen.factorint(abs(eigen.invarianten(k)[6])):
        typ, f, cp = eigen.tate(k, p)
        lr = pari.elllocalred(E, p)
        typen[typ.rstrip("0123456789*") + ("*" if typ.endswith("*") else "") + (" bei 2" if p == 2 else " bei 3" if p == 3 else "")] = 1
        if (int(lr[0]), int(lr[3])) != (f, cp):
            fehler["tate"] += 1
            if fehler["tate"] <= 5: print("Tate weicht ab:", k, p, typ, f, cp, "PARI:", lr)
        N *= p ** f
    fehler["fuehrer"] += N != int(pari.ellglobalred(E)[0])
    if n <= 600:
        T = eigen.torsion(k); tors[T] = tors.get(T, 0) + 1
        if T != int(pari.elltors(E)[0]):
            fehler["torsion"] += 1; print("Torsion weicht ab:", k, T, pari.elltors(E))
        om = eigen.periode(k); ref = float(E.omega()[0]) * (2 if int(E.disc()) > 0 else 1)
        if abs(float(om) - ref) / ref > 1e-12:
            fehler["periode"] += 1; print("Periode weicht ab:", k, float(om), ref)
print("Kurven:", n, "Abweichungen:", fehler)
print("gesehene Typen:", sorted(typen)); print("Torsionsordnungen:", dict(sorted(tors.items())))
