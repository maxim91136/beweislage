"""Tests für die Bausteine im Labor. Aufruf: python3 -m unittest discover -s tests

Geprüft werden nur Bausteine mit bekannter Antwort, in Sekunden; die Experimente selbst laufen hier nicht.
Fehlt eine Bibliothek (python-sat, sympy), wird der betreffende Test übersprungen und als übersprungen gemeldet.
"""
import importlib.util, json, os, sys, unittest

LABOR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "labor")
for ordner in ("s1", "s3", "b4", "b2"):
    sys.path.insert(0, os.path.join(LABOR, ordner))


def lade(name, *pfad):
    sp = importlib.util.spec_from_file_location(name, os.path.join(LABOR, *pfad))
    modul = importlib.util.module_from_spec(sp); sp.loader.exec_module(modul)
    return modul


HAT_SAT = importlib.util.find_spec("pysat") is not None
HAT_SYMPY = importlib.util.find_spec("sympy") is not None
XOR, AND, OR = [0, 1, 1, 0], [0, 0, 0, 1], [0, 1, 1, 1]
VOLLADDIERER = [(0, 1, XOR), (2, 3, XOR), (0, 1, AND), (2, 3, AND), (5, 6, OR)]   # 5 Gatter, Ausgänge 4 und 7


class Pruefprogramme(unittest.TestCase):
    def test_s1_pruef_erkennt_richtig_und_falsch(self):
        pruef = lade("pruef_s1", "s1", "pruef.py")
        self.assertTrue(pruef.summe_stimmt(3, VOLLADDIERER, [4, 7]))
        self.assertFalse(pruef.summe_stimmt(3, VOLLADDIERER, [7, 4]))
        self.assertFalse(pruef.summe_stimmt(3, VOLLADDIERER[:-1] + [(5, 6, AND)], [4, 7]))
        self.assertFalse(pruef.summe_stimmt(3, [(1, 0, XOR)], [3, 3]))               # ungültige Verdrahtung

    def test_p1_pruef_wertetabelle(self):
        pruef = lade("pruef_p1", "p1", "pruef.py")
        parity = [(0, 1, XOR), (2, 3, XOR), (4, 5, XOR)]
        self.assertEqual(pruef.wertetabelle(parity), 0x6996)
        self.assertTrue(pruef.stimmt(parity, 0x6996))
        self.assertFalse(pruef.stimmt(parity, 0x6997))
        self.assertFalse(pruef.stimmt([], 0))
        with self.assertRaises(ValueError):
            pruef.wertetabelle([(1, 0, XOR)])


@unittest.skipUnless(HAT_SAT, "python-sat fehlt")
class Formeln(unittest.TestCase):
    def loesbar(self, klauseln):
        from pysat.solvers import Solver
        with Solver(name="cadical153", bootstrap_with=klauseln) as loeser:
            return loeser.solve()

    def test_summenbits(self):
        import s1
        self.assertEqual(s1.summenbits(2), [0b0110, 0b1000])
        self.assertEqual(len(s1.summenbits(6)), 3)

    def test_s1_bekannte_groessen(self):
        import s1
        for n, k in ((2, 2), (3, 5)):                       # Halbaddierer 2 Gatter, Volladdierer 5 Gatter
            for sym in (True, False):
                self.assertTrue(self.loesbar(s1.kodierung(n, k, s1.summenbits(n), sym)[0]), (n, k))
                self.assertFalse(self.loesbar(s1.kodierung(n, k - 1, s1.summenbits(n), sym)[0]), (n, k - 1))

    def test_s1_lehnt_nicht_normale_ziele_ab(self):
        import s1
        with self.assertRaises(ValueError):
            s1.kodierung(2, 2, [0b0111])

    def test_s3_regeln_aendern_die_antwort_nicht(self):
        import s1, formel
        for e in (True, False):
            for x in (True, False):
                self.assertTrue(self.loesbar(formel.kodierung(3, 5, s1.summenbits(3), e, x)[0]))
                self.assertFalse(self.loesbar(formel.kodierung(3, 4, s1.summenbits(3), e, x)[0]))
        self.assertTrue(self.loesbar(formel.kodierung(4, 9, s1.summenbits(4))[0]))

    def test_s3_kinder(self):
        s3 = lade("s3", "s3", "s3.py")
        k = s3.kinder(5, [])
        self.assertTrue(all(i == 6 and j < l < 6 for i, j, l in k))
        self.assertIn((6, 2, 5), k)                          # Eingang 2 als nächster neuer Eingang
        self.assertNotIn((6, 3, 5), k)                       # Regel E: Eingang 3 vor Eingang 2
        self.assertNotIn((6, 3, 4), k)
        self.assertEqual(len(set(k)), len(k))


@unittest.skipUnless(HAT_SYMPY, "sympy fehlt")
class Kurven(unittest.TestCase):
    def test_bekannte_kurven(self):
        import eigen
        self.assertEqual(eigen.fuehrer_und_tamagawa([0, -1, 1, -10, -20]), (11, 5))     # 11a1
        self.assertEqual(eigen.torsion([0, -1, 1, -10, -20]), 5)
        self.assertEqual(eigen.fuehrer_und_tamagawa([0, 0, 1, -1, 0])[0], 37)          # 37a1
        self.assertEqual(eigen.tate([0, -1, 1, -10, -20], 7), ("I0", 0, 1))
        with self.assertRaises(ValueError):
            eigen.tate([0, 0, 0, 0, 2 ** 6], 2)                                         # nicht minimal bei 2

    def test_fuehrer_gegen_gespeicherte_vergleichswerte(self):
        import eigen
        with open(os.path.join(LABOR, "b4", "vergleich.json")) as datei:
            vergleich = json.load(datei)[::40]
        typen = set()
        for z in vergleich:
            N, tam, T, c = eigen.faktor_c(z["kurve"])
            self.assertEqual(N, z["fuehrer_pari"], z["kurve"])
            self.assertLess(abs(float(c) - z["c_pari"]) / z["c_pari"], 1e-9, z["kurve"])
            typen.update(eigen.tate(z["kurve"], p)[0] for p in eigen.factorint(abs(eigen.invarianten(z["kurve"])[6])))
        self.assertGreaterEqual(len(vergleich), 190)
        self.assertTrue({"II", "III", "IV", "I0*", "IV*"} <= typen, typen)

    def test_l_wert_ohne_pari(self):
        import b2
        self.assertEqual(b2.primzahlen(20), [2, 3, 5, 7, 11, 13, 17, 19])
        self.assertEqual(b2.a_p([0, -1, 1, -10, -20], 2), -2)                           # 11a1: a_2 = -2
        self.assertAlmostEqual(b2.l_wert([0, -1, 1, -10, -20], 11), 0.2538418608559107, places=9)


if __name__ == "__main__":
    unittest.main()


def test_guthaben_cost_explorer(monkeypatch):
    """Restguthaben = ausgestellt minus Gutschriften laut Cost Explorer; höchstens alle 6 h fragen; Fehler = Lücke."""
    import datetime as dt, importlib.util, pathlib
    spec = importlib.util.spec_from_file_location("status", pathlib.Path(__file__).parent.parent / "labor/cloud/status.py")
    st = importlib.util.module_from_spec(spec); spec.loader.exec_module(st)
    aufrufe = []
    def falsch_aws(*a, **k):
        aufrufe.append(a)
        return {"ResultsByTime": [{"Total": {"UnblendedCost": {"Amount": "-12.34"}}}]}
    monkeypatch.setattr(st, "aws", falsch_aws)
    monkeypatch.delenv("GUTHABEN_USD", raising=False)
    assert st.guthaben() is None
    monkeypatch.setenv("GUTHABEN_USD", "180")
    nun = dt.datetime(2026, 12, 3, 13, 0, tzinfo=dt.timezone.utc)
    g = st.guthaben(None, nun)
    assert g["usd"] == 167.66 and g["verbraucht_usd"] == 12.34 and g["ab"] == "2026-12-03"
    assert st.guthaben(g, nun + dt.timedelta(hours=5)) is g and len(aufrufe) == 1
    st.guthaben(g, nun + dt.timedelta(hours=7)); assert len(aufrufe) == 2
    def fehler(*a, **k): raise RuntimeError("DataUnavailable")
    monkeypatch.setattr(st, "aws", fehler)
    g = st.guthaben(None, nun)
    assert g["usd"] is None and g["ausgestellt_usd"] == 180 and g["abgefragt"]


def test_s5_formel_und_zerlegung():
    """S5: Formel = Formel aus S1; Zerlegung ohne Regel E enthält jede Wahl der Zerlegung mit Regel E."""
    import pathlib, sys
    w = pathlib.Path(__file__).parent.parent / "labor"
    for d in ("s3k", "s3", "s1", "s5"):
        sys.path.insert(0, str(w / d))
    import s5, s3, s1, formel
    for n, k in ((4, 8), (5, 9)):
        a = formel.kodierung(n, k, s1.summenbits(n), regel_e=False, regel_x=False)[0]
        b = s1.kodierung(n, k, s1.summenbits(n), symmetrisch=True)[0]
        assert sorted(map(sorted, a)) == sorted(map(sorted, b))
    for fest in ([], [[7, 1, 2]], [[7, 2, 3], [8, 4, 7]]):
        assert set(s3.kinder(6, fest)) <= set(s5.kinder(6, fest))
    assert len(s5.kinder(6, [])) == 21


def test_status_fortschritt_mit_beweis():
    import importlib.util, pathlib
    spec = importlib.util.spec_from_file_location("status", pathlib.Path(__file__).parent.parent / "labor/cloud/status.py")
    st = importlib.util.module_from_spec(spec); spec.loader.exec_module(st)
    f = st.lies_protokoll("  4 'geht nicht' (davon 0 nicht bestätigt), 1 weiter zerlegt, 18 in Arbeit oder wartend, 4 min")["fortschritt"]
    assert f["geht_nicht"] == 4 and f["nicht_bestaetigt"] == 0 and f["wartend"] == 18


def test_s6_umwandeln_und_pruefen():
    """S6: .ckt lesen, in das Format von pruef.py umwandeln (Reihenfolge, j < l, verneinte Ausgänge) und prüfen."""
    import importlib.util, pathlib, sys
    w = pathlib.Path(__file__).parent.parent / "labor"
    sys.path.insert(0, str(w / "s3"))
    spec = importlib.util.spec_from_file_location("s6", w / "s6" / "s6.py")
    s6 = importlib.util.module_from_spec(spec); spec.loader.exec_module(s6)
    # Volladdierer (SUM_3) mit 5 Gattern, eigene Schreibweise; Gatter absichtlich nicht in Reihenfolge, ein Gatter mit (spät, früh)
    ckt = """3 5 2
a b c
s c t 0110
t a b 0110
u a b 0001
v c t 0001
k u v 0111
s k
"""
    r = s6.pruefen(ckt, n=3)
    assert r["gatter"] == 5 and r["stimmt"]
    # verneinter Ausgang: Summe als XNOR berechnet und am Ausgang verneint
    r = s6.pruefen(ckt.replace("s c t 0110", "s c t 1001").replace("\ns k", "\n-s k"), n=3)
    assert r["stimmt"]
    # falscher Schaltkreis fällt durch
    assert not s6.pruefen(ckt.replace("k u v 0111", "k u v 0001"), n=3)["stimmt"]


def test_s6_varianten_gleichwertig():
    """S6: Jede Variante ist dieselbe Funktion (Eingänge umbenannt, Gatter umsortiert) und besteht die Prüfung."""
    import importlib.util, pathlib, sys
    w = pathlib.Path(__file__).parent.parent / "labor"
    sys.path.insert(0, str(w / "s3"))
    spec = importlib.util.spec_from_file_location("s6", w / "s6" / "s6.py")
    s6 = importlib.util.module_from_spec(spec); spec.loader.exec_module(s6)
    ckt = "3 5 2\na b c\ns c t 0110\nt a b 0110\nu a b 0001\nv c t 0001\nk u v 0111\ns k\n"
    assert s6.variante(ckt, 0) == ckt
    vs = [s6.variante(ckt, i) for i in range(1, 20)]
    assert len(set(vs)) > 5
    assert all(s6.pruefen(v, n=3)["stimmt"] for v in vs)
    assert s6.variante(ckt, 7) == s6.variante(ckt, 7)


def test_s8_schaetzer():
    """S8: Knuth-Schätzer auf einem Pfad mit bekannten Kinderzahlen und Kosten."""
    import importlib.util, pathlib, sys
    w = pathlib.Path(__file__).parent.parent / "labor"
    for d in ("s3", "s1"):
        sys.path.insert(0, str(w / d))
    spec = importlib.util.spec_from_file_location("s8", w / "s8" / "s8.py")
    s8 = importlib.util.module_from_spec(spec); spec.loader.exec_module(s8)
    weg = [{"antwort": "offen", "sekunden": 10, "rest_sekunden": 2, "kinder": 3},
           {"antwort": "offen", "sekunden": 5, "rest_sekunden": 1, "kinder": 4},
           {"antwort": "nein", "sekunden": 1, "rest_sekunden": 0, "kinder": 0}]
    e = s8.schaetzer(weg)
    assert e["knoten"] == 1 + 3 + 12 and e["blaetter"] == 12 and e["tiefe"] == 2
    assert e["arbeit_s"] == 12 + 3 * 6 + 12 * 1
    z = s8.zusammenfassen([{"x": 1}, {"x": 3}], "x", wiederholungen=200)
    assert z["mittel"] == 2 and z["bootstrap_95"][0] >= 1 and z["bootstrap_95"][1] <= 3


def test_s9_teilauswertung():
    """S9: Auswertung nur der fertigen Pfade; Hinweis bei Abbruch, keine Schätzung unter 50 Pfaden."""
    import importlib.util, json, pathlib, shutil, subprocess, sys, tempfile
    w = pathlib.Path(__file__).parent.parent / "labor"
    with tempfile.TemporaryDirectory() as t:
        shutil.copytree(w, pathlib.Path(t) / "labor", ignore=shutil.ignore_patterns("__pycache__", "*.jsonl", "s7", "s5", "s6", "cloud"))
        s8 = pathlib.Path(t) / "labor" / "s8" / "s8.py"
        for d in ("s3", "s1"):
            sys.path.insert(0, str(w / d))
        spec = importlib.util.spec_from_file_location("s8test", w / "s8" / "s8.py")
        m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        zeilen = []
        for i in range(60):
            weg = [{"antwort": "offen", "sekunden": 5 + i, "rest_sekunden": 1, "kinder": 2 + i % 3},
                   {"antwort": "nein", "sekunden": 1, "rest_sekunden": 0, "kinder": 0}]
            zeilen.append(json.dumps({"pfad": i, "weg": weg, **m.schaetzer(weg)}))
        d = s8.parent / "pfade-n4-k8.jsonl"
        gr = ["--n", "4", "--k", "8", "--pfade", "60", "--auswerten", "--name", "S9"]

        def lauf():
            return json.loads(subprocess.run([sys.executable, str(s8), *gr], check=True, capture_output=True, text=True).stdout)
        d.write_text("\n".join(zeilen) + "\n")
        ganz = lauf()
        assert ganz["experiment"] == "S9" and ganz["pfade_fertig"] == 60 and ganz["alle_pfade_fertig"] is True and "hinweis" not in ganz
        d.write_text("\n".join(zeilen[:55]) + "\n")
        teil = lauf()
        assert teil["pfade_fertig"] == 55 and teil["alle_pfade_fertig"] is False and "Untergrenze" in teil["hinweis"]
        d.write_text("\n".join(zeilen[:49]) + "\n")
        keine = lauf()
        assert keine["pfade_fertig"] == 49 and "keine_schaetzung" in keine


class Teilauswertung(unittest.TestCase):
    """Als bloße Funktion fand unittest den Test oben nie; hier läuft er mit."""

    @unittest.skipUnless(HAT_SAT, "python-sat fehlt")
    def test_s9(self):
        test_s9_teilauswertung()
