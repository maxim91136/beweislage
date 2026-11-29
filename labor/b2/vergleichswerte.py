"""Erzeugt vergleich.json: Kurve, Führer und L(E,1) nach PARI für die Rang-0-Kurven aus B1.
Getrennt von b2.py, damit das eigene Programm PARI nicht lädt. Aufruf: python3 vergleichswerte.py"""
import json, os
import cypari2

pari = cypari2.Pari()
hier = os.path.dirname(os.path.abspath(__file__))
b1 = json.load(open(os.path.join(hier, "..", "b1", "ergebnis.json")))
aus = []
for z in b1["zeilen"]:
    if z.get("rang") == 0 and "n" in z:
        E = pari.ellinit(z["kurve"])
        aus.append({"kurve": z["kurve"], "fuehrer": int(pari.ellglobalred(E)[0]), "L_pari": float(pari.ellanalyticrank(E)[1])})
json.dump(aus, open(os.path.join(hier, "vergleich.json"), "w"))
print(len(aus), "Kurven")
