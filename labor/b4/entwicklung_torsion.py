"""Entwicklungsprobe nur für die Torsion, gegen PARI, auf Kurven mit absichtlich viel Torsion.
Tate-Normalform y^2 + (1-c) xy - b y = x^3 - b x^2 und Kurven y^2 = x (x^2 + a x + b). Keine davon wird in B4 gewertet."""
import cypari2
import eigen

pari = cypari2.Pari()
n = 0; ab = 0; gesehen = {}
kurven = [[1 - c, -b, -b, 0, 0] for b in range(-12, 13) for c in range(-6, 7) if b] + [[0, a, 0, b, 0] for a in range(-15, 16) for b in range(-40, 41) if abs(b) > 20]
for k in kurven:
    E = pari.ellinit(k)
    if len(E) == 0: continue
    n += 1
    T = eigen.torsion(k); ref = int(pari.elltors(E)[0]); gesehen[ref] = gesehen.get(ref, 0) + 1
    if T != ref:
        ab += 1
        if ab <= 5: print("weicht ab:", k, T, ref)
print("Kurven:", n, "Abweichungen:", ab, "Ordnungen laut PARI:", dict(sorted(gesehen.items())))
