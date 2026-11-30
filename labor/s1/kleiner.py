"""Ergänzung zu S1: "mit einem Gatter weniger geht es nicht" reicht nicht ganz. Die Formel fragt nach genau k Gattern,
und aus einem kleineren Schaltkreis folgt nicht ohne Weiteres einer mit genau k. Deshalb hier jede kleinere Gatterzahl einzeln.
Aufruf: python3 kleiner.py"""
import json
import s1

s1.ZEITGRENZE = 120
aus = []
for n, wert in ((3, 5), (4, 9)):
    for k in range(1, wert):
        zeile = {"n": n, "k": k}
        for name in s1.LOESER:
            antwort, dauer = s1.frage(n, k, s1.summenbits(n), name)
            zeile[name] = antwort[0]
        aus.append(zeile); print(zeile, flush=True)
json.dump(aus, open("kleiner.json", "w"), indent=1)
print("alle nein:", all(z[name] == "nein" for z in aus for name in s1.LOESER))
