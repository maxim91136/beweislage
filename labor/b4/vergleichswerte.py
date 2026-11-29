"""Erzeugt vergleich.json für B4: Kurve, Führer und c nach PARI sowie die ganze Zahl n aus B1.
Getrennt von b4.py, damit das eigene Programm PARI nicht lädt. Aufruf: python3 vergleichswerte.py"""
import json, os
import cypari2

pari = cypari2.Pari()
hier = os.path.dirname(os.path.abspath(__file__))
b1 = json.load(open(os.path.join(hier, "..", "b1", "ergebnis.json")))
aus = []
for z in b1["zeilen"]:
    if z.get("rang") == 0 and "n" in z:
        E = pari.ellinit(z["kurve"])
        aus.append({"kurve": z["kurve"], "fuehrer_pari": int(pari.ellglobalred(E)[0]), "c_pari": float(pari.ellbsd(E)), "n_b1": z["n"]})
json.dump(aus, open(os.path.join(hier, "vergleich.json"), "w"))
print(len(aus), "Kurven")
