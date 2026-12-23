"""Lassen sich die veröffentlichten Labor-Ergebnisse aus den gespeicherten Rohdaten nachrechnen?

Die Auswertungen laufen hier noch einmal über die Stand-Dateien im Repository und müssen genau die gespeicherten
Zahlen liefern. Gerechnet (gesucht) wird nichts, geschrieben nur in einen Temporärordner. Dazu Bausteine mit bekannter Antwort.
Aufruf: python3 -m unittest discover -s tests
"""
import argparse, contextlib, importlib.util, io, json, os, shutil, sys, tempfile, unittest
from unittest import mock

LABOR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "labor")
HAT_SAT = importlib.util.find_spec("pysat") is not None
for ordner in ("s1", "s3"):
    sys.path.insert(0, os.path.join(LABOR, ordner))


def lade(name, *pfad):
    sp = importlib.util.spec_from_file_location(name, os.path.join(LABOR, *pfad))
    modul = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(modul)
    return modul


def lies(*pfad):
    with open(os.path.join(LABOR, *pfad), encoding="utf-8") as d:
        return json.load(d)


def wie_gespeichert(x):
    return json.loads(json.dumps(x))


@unittest.skipUnless(HAT_SAT, "python-sat fehlt")
class Nachrechnen(unittest.TestCase):
    def test_s3_beide_baeume_lueckenlos(self):
        m = lade("s3_auswertung", "s3", "auswertung.py")
        gespeichert = {e["loeser"]: e for e in lies("s3", "auswertung.json")}
        for name in ("cadical153", "glucose4"):
            erg = wie_gespeichert(m.pruefe(6, 12, name))
            self.assertEqual(erg["anzahl_luecken"], 0)
            self.assertEqual(erg, gespeichert[name])

    def test_s5_baum_ohne_regel_e_lueckenlos_und_bestaetigt(self):
        m, gespeichert = lade("s5_auswertung", "s5", "auswertung.py"), lies("s5", "auswertung.json")
        m.s3k_auswertung.kinder = m.s5.kinder
        erg = wie_gespeichert(m.s3k_auswertung.pruefe(os.path.join(LABOR, "s5", "stand-n6-k12.jsonl")))
        self.assertEqual(erg, {k: v for k, v in gespeichert.items() if k in erg})
        self.assertEqual(erg["anzahl_luecken"], 0)

    def test_s3k_baum_lueckenlos_und_bestaetigt(self):
        m = lade("s3k_auswertung", "s3k", "auswertung.py")
        self.assertEqual(wie_gespeichert(m.pruefe(os.path.join(LABOR, "s3k", "stand-n6-k12.jsonl"))), lies("s3k", "auswertung.json"))

    def test_s3k_auswertung_bemerkt_eine_fehlende_antwort(self):
        m = lade("s3k_auswertung_luecke", "s3k", "auswertung.py")
        with open(os.path.join(LABOR, "s3k", "stand-n6-k12.jsonl")) as d:
            zeilen = d.readlines()
        weg = next(i for i, z in enumerate(zeilen) if json.loads(z)["art"] == "teil" and json.loads(z)["antwort"] == "nein")
        with tempfile.TemporaryDirectory() as t:
            datei = os.path.join(t, "stand.jsonl")
            with open(datei, "w") as d:
                d.writelines(zeilen[:weg] + zeilen[weg + 1:])
            self.assertEqual(m.pruefe(datei)["anzahl_luecken"], 1)

    def test_s10_auswertung_ergibt_die_gespeicherten_zahlen(self):
        """Teil A und die Verhältnisse r aus Teil B. Die Hochrechnung auf andere Grenzen braucht den vollen Stand von S7;
        im Repository liegt nur dessen erster Messlauf, deshalb bleibt sie hier ungeprüft."""
        m = lade("s10", "s10", "s10.py")
        stand = os.path.join(LABOR, "s7", "stand-n6-k14-cadical153.jsonl")
        with tempfile.TemporaryDirectory() as t:
            shutil.copy(os.path.join(LABOR, "s10", "stichprobe.json"), t)
            with mock.patch.object(m, "HIER", t), contextlib.redirect_stdout(io.StringIO()):
                m.auswerten(stand, os.path.join(LABOR, "s10", "messungen.jsonl"))
            with open(os.path.join(t, "ergebnis.json"), encoding="utf-8") as d:
                erg, soll = json.load(d), lies("s10", "ergebnis.json")
        self.assertEqual(erg["teil_a"], soll["teil_a"])
        for feld in ("teilfragen_fertig", "einzeln", "r_gesamt", "r_kleinster_groesster"):
            self.assertEqual(erg["teil_b"][feld], soll["teil_b"][feld], feld)

    def test_s10_kosten_eines_teilbaums(self):
        """Blatt mit 100 s: Grenze 600 kostet 100, Grenze 60 kostet 60 plus r mal 100."""
        m = lade("s10_kosten", "s10", "s10.py")
        baum = {"[[7, 0, 1]]": {"antwort": "nein", "sekunden": 100}}
        self.assertEqual(m.kosten(baum, "[[7, 0, 1]]", 600, 2), 100)
        self.assertEqual(m.kosten(baum, "[[7, 0, 1]]", 60, 2), 260)
        self.assertIsNone(m.kosten(baum, "[[7, 0, 2]]", 60, 2))

    def test_s10_jeder_auftrag_nur_einmal(self):
        m = lade("s10_auftraege", "s10", "s10.py")
        a = m.auftraege(lies("s10", "stichprobe.json"))
        self.assertEqual(len({m.schluessel(x) for x in a}), len(a))
        self.assertEqual(sum(x["teil"] == "A" for x in a), 30 * len(m.LOESER))

    def test_s8_und_s9_schaetzung_aus_den_pfaden(self):
        m = lade("s8", "s8", "s8.py")
        for k, name in ((14, "S8"), (15, "S9")):
            gespeichert = lies("s8", f"ergebnis-n6-k{k}.json")
            with open(os.path.join(LABOR, "s8", f"pfade-n6-k{k}.jsonl")) as d:
                werte = sorted((json.loads(z) for z in d), key=lambda w: w["pfad"])
            for w in werte:
                self.assertEqual({x: w[x] for x in ("knoten", "blaetter", "tiefe")}, {x: m.schaetzer(w["weg"])[x] for x in ("knoten", "blaetter", "tiefe")})
            a = argparse.Namespace(n=6, k=k, pfade=gespeichert["pfade"], grenze=gespeichert["grenze_s"], preis_kernstunde=gespeichert["preis_kernstunde"])
            erg = wie_gespeichert(m.bericht(werte, a, len(werte) == a.pfade, name))
            for feld in ("knoten", "blaetter", "arbeit_s", "kern_stunden", "tiefen"):
                self.assertEqual(erg[feld], gespeichert[feld], (name, feld))

    def test_s8_schaetzer_an_einem_bekannten_baum(self):
        """Wurzel mit 2 Kindern, jedes davon mit 3 Blättern: 9 Knoten, 6 Blätter."""
        m = lade("s8_baum", "s8", "s8.py")
        offen = lambda b: {"antwort": "offen", "sekunden": 1.0, "rest_sekunden": 0.0, "kinder": b}
        blatt = {"antwort": "nein", "sekunden": 1.0, "rest_sekunden": 0.0, "kinder": 0}
        self.assertEqual(m.schaetzer([offen(2), offen(3), blatt]), {"knoten": 9, "arbeit_s": 9.0, "blaetter": 6, "tiefe": 2})

    def test_s8_kleiner_lauf_endet_an_einem_blatt(self):
        m = lade("s8_lauf", "s8", "s8.py")
        weg = m.pfad(0, 3, 4, 20, {})                 # vier Gatter reichen für drei Bits nicht
        self.assertEqual(weg[-1]["antwort"], "nein")
        self.assertEqual([x["tiefe"] for x in weg], list(range(len(weg))))


class Schaltkreise(unittest.TestCase):
    """Gefundene Schaltkreise und Kurvenwerte, ohne Löser: Eingaben durchrechnen genügt."""

    def test_p1_jeder_schaltkreis_rechnet_seine_funktion(self):
        m, summe = lade("p1_pruef", "p1", "pruef.py"), 0
        for a in lies("p1", "ergebnis.json")["akten"]:
            f = int(a["vertreter"], 16)
            if a["gatter"]:
                self.assertEqual(len(a["schaltkreis"]), a["gatter"])
                self.assertTrue(m.stimmt(a["schaltkreis"], f), a["vertreter"])
            summe += a["groesse"]
        self.assertEqual(summe, 65536)          # alle Funktionen mit vier Eingängen sind erfasst

    def test_s2_schaltkreis_mit_elf_gattern_zaehlt_richtig(self):
        m, elf = lade("s2_pruef", "s2", "pruef.py"), lies("s2", "ergebnis.json")["elf"]
        self.assertEqual(len(elf["schaltkreis"]), 11)
        self.assertTrue(m.summe_stimmt(5, elf["schaltkreis"], elf["ausgaenge"]))
        self.assertFalse(m.summe_stimmt(5, elf["schaltkreis"], elf["ausgaenge"][::-1]))

    def test_b4_stichprobe_gegen_die_werte_von_pari(self):
        with mock.patch.object(sys, "path", [os.path.join(LABOR, "b4"), *sys.path]):
            m = lade("b4_lauf", "b4", "b4.py")
        vergleich = lies("b4", "vergleich.json")
        for v in vergleich[::len(vergleich) // 40]:
            e = m.messen(v)
            self.assertEqual(e.get("fuehrer"), v["fuehrer_pari"], v["kurve"])
            self.assertLess(abs(e["c"] - v["c_pari"]) / v["c_pari"], 1e-9)
            self.assertLess(abs(e["S"] - v["n_b1"]), 1e-8)


@unittest.skipUnless(HAT_SAT, "python-sat fehlt")
class BeweisNachvollzug(unittest.TestCase):
    """Der eigene Nachvollzug der Regeln E und X (labor/beweise) an kleinen, bekannten Schaltkreisen."""

    @classmethod
    def setUpClass(cls):
        with mock.patch.object(sys, "argv", ["nachvollzug.py", os.path.join(LABOR, "..")]):
            cls.m = lade("nachvollzug", "beweise", "nachvollzug.py")

    def test_werte_und_eigenschaften_des_halbaddierers(self):
        xor, und = (1, 1, 0), (0, 0, 1)
        self.assertEqual(self.m.werte(2, [(0, 1, xor), (0, 1, und)])[2:], [0b0110, 0b1000])
        e = self.m.eigenschaften(2, [(0, 1, xor), (0, 1, und)])
        self.assertTrue(e["N"] and e["V"] and e["Z"] and not e["konstant"] and not e["doppelt"])
        self.assertFalse(self.m.eigenschaften(2, [(0, 1, und), (0, 1, und)])["Z"])

    def test_auffuellen_behaelt_die_funktion_und_die_formel_nimmt_den_kleinsten_vertreter_an(self):
        ketten = self.m.loesungen(2, 2, 10)
        self.assertGreater(len(ketten), 0)
        for kette in ketten:
            mehr = self.m.auffuellen(2, kette)
            self.assertEqual(len(mehr), len(kette) + 1)
            k = self.m.kleinster(2, mehr)
            self.assertTrue(self.m.eigenschaften(2, k)["Z"])
            self.assertTrue(self.m.regel_R(2, k) and self.m.regel_S(2, k) and self.m.regel_E(2, k) and self.m.regel_X(2, k))
            self.assertTrue(self.m.code_sagt_ja(2, k))

    def test_regeln_lehnen_verstoesse_ab(self):
        xor, und = (1, 1, 0), (0, 0, 1)
        self.assertFalse(self.m.regel_S(3, [(1, 2, xor)]))
        self.assertFalse(self.m.regel_E(3, [(0, 2, xor), (1, 3, xor)]))                 # Eingang 2 vor Eingang 1
        self.assertFalse(self.m.regel_X(3, [(0, 1, und), (2, 3, xor)]))                 # Eingang 0 nur in einem UND
        self.assertFalse(self.m.regel_R(4, [(2, 3, xor), (0, 1, xor)]))                 # falsche Reihenfolge

    def test_ausgabe_der_schnellen_teile_stimmt_mit_der_gespeicherten(self):
        aus = io.StringIO()
        with contextlib.redirect_stdout(aus):
            self.m.teil_A()
            self.m.teil_D()
        with open(os.path.join(LABOR, "beweise", "nachvollzug-ausgabe.txt"), encoding="utf-8") as d:
            gespeichert = d.read()
        for zeile in aus.getvalue().splitlines():
            self.assertIn(zeile, gespeichert)


class Rechenstand(unittest.TestCase):
    """status.py liest den Stand der Rechenläufe. AWS wird durch feste Antworten ersetzt."""

    def setUp(self):
        self.m = lade("aws_status", "cloud", "status.py")

    def test_protokoll_lesen(self):
        aus = self.m.lies_protokoll("Stand beim Start: 12 Antworten\n[cadical153] 5 Teilfragen 'geht nicht', 2 weiter zerlegt, 7 in Arbeit oder wartend, 30 min\nSpot-Abbruch\nEnde 03:00")
        self.assertEqual(aus["fortschritt"], {"loeser": "cadical153", "geht_nicht": 5, "weiter_zerlegt": 2, "wartend": 7, "minuten": 30})
        self.assertEqual((aus["erledigt_beim_start"], aus["ereignis"], aus["ende"]), (12, "spot_abbruch", "Ende 03:00"))
        beweis = self.m.lies_protokoll("  4 'geht nicht' (davon 1 nicht bestätigt), 1 weiter zerlegt, 3 in Arbeit oder wartend, 9 min")
        self.assertEqual(beweis["fortschritt"]["nicht_bestaetigt"], 1)
        self.assertEqual(self.m.lies_protokoll(""), {})

    def test_ohne_server_ist_der_stand_aus_und_eine_neue_uhrzeit_keine_aenderung(self):
        def aws(*args, **_):
            if args[1] == "describe-instances":
                return {"Reservations": []}
            if args[1] == "describe-spot-price-history":
                return {"SpotPriceHistory": [{"SpotPrice": "0.10"}, {"SpotPrice": "0.25"}]}
            raise RuntimeError("nicht erlaubt")
        with mock.patch.object(self.m, "aws", aws):
            s = self.m.stand("eimer")
        self.assertEqual((s["zustand"], s["laeufe"], s["kontingent_kerne"]), ("aus", [], None))
        self.assertEqual(s["preise_usd_h"]["c7a.large"], {"spot": 0.25})                 # höchster Preis; ohne Preisliste eine Lücke
        self.assertTrue(self.m.gleich(s, dict(s, stand="später")))
        self.assertFalse(self.m.gleich(s, dict(s, zustand="laeuft")))
        self.assertNotIn("eimer", json.dumps(s))

    def test_laufender_server_mit_kosten(self):
        preis = json.dumps({"terms": {"OnDemand": {"a": {"priceDimensions": {"b": {"pricePerUnit": {"USD": "2.0"}}}}}}})
        start = (self.m.jetzt() - self.m.dt.timedelta(minutes=90)).isoformat()
        def aws(*args, **_):
            if args[1] == "describe-instances":
                return {"Reservations": [{"Instances": [{"InstanceId": "i-1", "InstanceType": "c7a.large", "LaunchTime": start, "State": {"Name": "running"},
                                                         "Tags": [{"Key": "Experiment", "Value": "s4"}, {"Key": "MaxStunden", "Value": "8"}, {"Key": "Lauf", "Value": "7"}]}]}]}
            if args[0] == "pricing":
                return {"PriceList": [preis]}
            if args[0] == "s3":
                return "Obergrenze gleich erreicht"
            if args[0] == "service-quotas":
                return {"Quota": {"Value": "64.0"}}
            return {}
        with mock.patch.object(self.m, "aws", aws):
            s = self.m.stand("eimer")
        lauf = s["laeufe"][0]
        self.assertEqual((s["zustand"], lauf["kosten_usd_bisher"], lauf["obergrenze_h"], lauf["ereignis"]), ("laeuft", 3.0, 8, "obergrenze"))
        self.assertEqual(s["kontingent_kerne"], {"spot": 64, "normal": 64})

    def test_guthaben_lieber_luecke_als_schaetzung(self):
        nun = self.m.dt.datetime(2026, 12, 10, 12, tzinfo=self.m.dt.timezone.utc)
        with mock.patch.dict(os.environ, {"GUTHABEN_USD": ""}):
            self.assertIsNone(self.m.guthaben(nun=nun))
        with mock.patch.dict(os.environ, {"GUTHABEN_USD": "100"}):
            with mock.patch.object(self.m, "aws", side_effect=RuntimeError("weg")):
                self.assertIsNone(self.m.guthaben(nun=nun)["usd"])
            antwort = {"ResultsByTime": [{"Total": {"UnblendedCost": {"Amount": "-12.5"}}}]}
            with mock.patch.object(self.m, "aws", return_value=antwort) as frage:
                g = self.m.guthaben(nun=nun)
                self.assertEqual((g["usd"], g["verbraucht_usd"]), (87.5, 12.5))
                self.assertIs(self.m.guthaben(g, nun + self.m.dt.timedelta(hours=1)), g)     # frühestens nach 6 Stunden neu fragen
                self.assertEqual(frage.call_count, 1)


if __name__ == "__main__":
    unittest.main()
