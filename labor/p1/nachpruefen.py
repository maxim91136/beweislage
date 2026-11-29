"""Liest ergebnis.json und rechnet jeden Schaltkreis mit dem Prüfprogramm nach. Aufruf: python3 nachpruefen.py"""
import json
import pruef

d = json.load(open("ergebnis.json"))
summe = 0
for a in d["akten"]:
    f = int(a["vertreter"], 16)
    if a["gatter"] == 0:
        assert f in (0, 0xAAAA, 0xCCCC, 0xF0F0, 0xFF00), a
    else:
        assert len(a["schaltkreis"]) == a["gatter"] and pruef.stimmt(a["schaltkreis"], f), a
    summe += a["groesse"]
assert summe == 65536
print("alle", len(d["akten"]), "Schaltkreise stimmen; Funktionen:", summe)
