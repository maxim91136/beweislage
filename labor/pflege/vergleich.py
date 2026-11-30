"""Vorher-Nachher-Vergleich zur Pflege vom 30.11.2026: s1.kodierung und eigen.tate wurden in Teilfunktionen zerlegt.
Die alte Fassung (Commit 82a4953) wird aus dem Verlauf des Repos geholt; beide Fassungen müssen dasselbe liefern.
Aufruf im Wurzelordner des Repos: python3 labor/pflege/vergleich.py .
"""
import sys, json, importlib.util, collections, subprocess, tempfile, os
ALT = "82a4953"
def alt_datei(pfad):
    text = subprocess.run(["git", "-C", sys.argv[1], "show", f"{ALT}:{pfad}"], check=True, capture_output=True).stdout
    f = tempfile.NamedTemporaryFile(suffix=".py", delete=False); f.write(text); f.close(); return f.name
def lade(name, pfad):
    sp = importlib.util.spec_from_file_location(name, pfad); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
R = os.path.abspath(sys.argv[1])
sys.path.insert(0, R + "/labor/s1"); sys.path.insert(0, R + "/labor/b4")
alt = lade("s1_alt", alt_datei("labor/s1/s1.py")); neu = lade("s1_neu", R + "/labor/s1/s1.py")
n_formeln = n_klauseln = 0
faelle = [(n, k, neu.summenbits(n), sym) for n in (3, 4, 5, 6) for k in range(2, 13) for sym in (True, False) if not (n == 6 and k > 12)]
faelle += [(4, k, [f], False) for k in range(1, 8) for f in (0x6996, 0x8000, 0x7ffe, 0x1668, 0x0116)]
for n, k, z, sym in faelle:
    A = alt.kodierung(n, k, z, sym); B = neu.kodierung(n, k, z, sym)
    assert A == B, (n, k, sym)
    n_formeln += 1; n_klauseln += len(A[0])
print("S1: Formeln verglichen:", n_formeln, "Klauseln:", n_klauseln, "alle gleich (Reihenfolge eingeschlossen)")
ea = lade("eigen_alt", alt_datei("labor/b4/eigen.py")); en = lade("eigen_neu", R + "/labor/b4/eigen.py")
from sympy import factorint
kurven = [z["kurve"] for z in json.load(open(R + "/labor/b4/vergleich.json"))]
typen = collections.Counter(); m = 0
for k in kurven:
    d = ea.invarianten(k)[6]
    for p in factorint(abs(d)):
        x, y = ea.tate(k, p), en.tate(k, p); assert x == y, (k, p, x, y); typen[x[0].rstrip("0123456789") if not x[0].endswith("*") else ("Im*" if x[0] not in ("I0*","IV*","III*","II*") else x[0])] += 1; m += 1
    assert ea.fuehrer_und_tamagawa(k) == en.fuehrer_und_tamagawa(k)
print("B4: Kurven:", len(kurven), "Aufrufe von tate:", m, "alle gleich; Typen:", dict(typen))
