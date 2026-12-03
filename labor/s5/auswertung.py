"""Auswertung von S5 aus der Stand-Datei, unabhängig von der Buchführung in s5.py/s3k.py.

Wie labor/s3k/auswertung.py, aber mit der Zerlegung ohne Regel E (s5.kinder). Baut den Baum der Teilfragen neu
auf und prüft: Zur Wurzel und zu jeder zerlegten Teilfrage gehören alle Kinder und eine Restfrage; jedes Blatt und
jede Restfrage hat "nein" und einen von drat-trim bestätigten Beweis. Prüft zusätzlich, dass die Zerlegung wirklich
ohne Regel E lief (Kinder der Wurzel, die Regel E ausschließen würde, kommen vor).
Aufruf: python3 auswertung.py
"""
import json, os, sys
hier = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, hier); sys.path.insert(0, os.path.join(hier, "..", "s3k"))
sys.path.insert(0, os.path.join(hier, "..", "s3")); sys.path.insert(0, os.path.join(hier, "..", "s1"))
import importlib.util
import s3, s5
_spec = importlib.util.spec_from_file_location("s3k_auswertung", os.path.join(hier, "..", "s3k", "auswertung.py"))
s3k_auswertung = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(s3k_auswertung)   # Prüflogik aus S3K, unverändert

if __name__ == "__main__":
    datei = os.path.join(hier, "stand-n6-k12.jsonl")
    s3k_auswertung.kinder = s5.kinder          # Zerlegung ohne Regel E
    erg = s3k_auswertung.pruefe(datei)
    eintraege = [json.loads(z) for z in open(datei)]
    wurzel = {tuple(e["fest"][0][1:]) for e in eintraege if e["art"] == "teil" and len(e["fest"]) == 1}
    mit_e = {(j, l) for _, j, l in s3.kinder(6, [])}
    erg["kinder_der_wurzel"] = len(wurzel)
    erg["davon_von_regel_e_ausgeschlossen"] = len(wurzel - mit_e)
    print(json.dumps(erg, indent=1, ensure_ascii=False))
    with open(os.path.join(hier, "auswertung.json"), "w") as d:
        json.dump(erg, d, indent=1, ensure_ascii=False)
    print("lückenlos, alles bestätigt, ohne Regel E zerlegt:",
          erg["anzahl_luecken"] == 0 and erg["ueberzaehlig"] == 0 and erg["davon_von_regel_e_ausgeschlossen"] > 0)
