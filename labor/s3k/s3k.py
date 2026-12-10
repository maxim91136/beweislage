"""Kontrolle zu S3: dieselbe Frage ohne Regel X, und jedes "geht nicht" mit Beweisprotokoll, geprüft von drat-trim.

Festlegung: REGELN.md, Abschnitt 8 (Experiment S3K). Aufruf auf dem Rechner mit drat-trim:

    python3 s3k.py --probe            # Messung an drei Teilfragen (etwa 10 Minuten), noch kein Experiment
    python3 s3k.py                    # der ganze Lauf, sechs Bits mit 12 Gattern
    python3 s3k.py --n 5 --k 10       # andere Frage (zum Testen)

Wie s3.py zerlegt das Programm die Frage in Teilfragen; was in der Zeitgrenze keine Antwort bekommt, wird weiter
zerlegt. Anders als in s3.py:
- Die Formel enthält Regel E, aber nicht Regel X.
- Gerechnet wird nur mit CaDiCaL, dafür schreibt der Löser zu jedem "geht nicht" ein Beweisprotokoll (DRAT).
  Ein getrenntes Programm, drat-trim, prüft jedes Protokoll gegen die Formel. Danach wird es gelöscht.
- Eine Antwort zählt nur, wenn drat-trim "s VERIFIED" meldet.

Jede Antwort wird sofort gespeichert; nach einem Abbruch macht derselbe Aufruf dort weiter.
Läuft mit Python ab 3.8, python-sat und drat-trim (Pfad mit --drat, Standard ~/drat-trim/drat-trim).
"""
import argparse, json, multiprocessing, os, queue, resource, shutil, subprocess, sys, tempfile, threading, time

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, "..", "s3"))
sys.path.insert(0, os.path.join(HIER, "..", "s1"))
LOESER = "cadical153"
PROBE = [[[7, 1, 2], [8, 0, 3], [9, 2, 8]], [[7, 1, 2], [8, 0, 3], [9, 1, 3]], [[7, 2, 3], [8, 4, 7], [9, 6, 8]]]


def formel_mit(n, k, fest, verboten):
    import formel, s1
    kl, o, s, a = formel.kodierung(n, k, s1.summenbits(n), regel_e=True, regel_x=False)
    return kl + [[s[tuple(w)]] for w in fest] + [[-s[tuple(w)]] for w in verboten], o, s, a


def _loese(n, k, fest, verboten, ordner, kanal):
    """Eigener Prozess: löst, schreibt bei "geht nicht" Formel und Beweisprotokoll nach ordner."""
    from pysat.solvers import Solver
    from pysat.formula import CNF
    kl, o, s, a = formel_mit(n, k, fest, verboten)
    L = Solver(name=LOESER, bootstrap_with=kl, with_proof=True)
    if L.solve():
        wahr = set(v for v in L.get_model() if v > 0)
        L.delete()
        kreis = []
        for i in range(n, n + k):
            paar = [(j, l) for j in range(i) for l in range(j + 1, i) if s[i, j, l] in wahr][0]
            kreis.append([paar[0], paar[1], [0] + [int(o[i, ab] in wahr) for ab in (1, 2, 3)]])
        m = len(s1_ziele(n))
        kanal.put(("ja", kreis, [[i for i in range(n, n + k) if a[z, i] in wahr][0] for z in range(m)]))
        return
    # Der Löser puffert das Protokoll; erst flushpr schreibt den Rest (mit der leeren Klausel) in die Datei.
    import pysolvers
    pysolvers.flushpr(L.solver.prfp)
    with open(os.path.join(ordner, "f.drat"), "wb") as d:
        L.solver.prfile.seek(0)
        shutil.copyfileobj(L.solver.prfile, d, 1 << 22)
    L.delete()
    CNF(from_clauses=kl).to_file(os.path.join(ordner, "f.cnf"))
    kanal.put(("nein",))


def s1_ziele(n):
    import s1
    return s1.summenbits(n)


def pruefe(drat, ordner, grenze):
    """drat-trim auf Formel und Protokoll. Gibt (Urteil, Sekunden, Protokoll in MB) zurück."""
    beweis = os.path.join(ordner, "f.drat")
    mb = round(os.path.getsize(beweis) / 1e6, 1)
    t = time.time()
    try:
        aus = subprocess.run([drat, os.path.join(ordner, "f.cnf"), beweis, "-t", str(grenze)],
                             capture_output=True, text=True, timeout=grenze + 120).stdout
        urteil = "VERIFIED" if "s VERIFIED" in aus else ("Zeitgrenze" if "TIMEOUT" in aus.upper() else "abgelehnt")
    except subprocess.TimeoutExpired:
        urteil = "Zeitgrenze"
    return urteil, round(time.time() - t, 1), mb


def frage(n, k, fest, verboten, grenze, drat, pruefgrenze):
    ordner = tempfile.mkdtemp(prefix="s3k-")
    try:
        kanal = multiprocessing.Queue()
        p = multiprocessing.Process(target=_loese, args=(n, k, fest, verboten, ordner, kanal))
        t0 = time.time(); p.start()
        try:
            antwort = kanal.get(timeout=grenze)
        except queue.Empty:
            antwort = ("offen",)
        p.join(30 if antwort[0] != "offen" else 0)
        if p.is_alive():
            p.terminate(); p.join()
        z = {"antwort": antwort[0], "sekunden": round(time.time() - t0, 1)}
        if antwort[0] == "ja":
            z["schaltkreis"], z["ausgaenge"] = antwort[1], antwort[2]
        if antwort[0] == "nein":
            z["pruefung"], z["pruefsekunden"], z["beweis_mb"] = pruefe(drat, ordner, pruefgrenze)
        return z
    finally:
        shutil.rmtree(ordner, ignore_errors=True)


def lauf(n, k, kerne, grenze, drat, pruefgrenze, datei):
    from s3 import kinder
    erledigt = {}
    if os.path.exists(datei):
        for zeile in open(datei):
            z = json.loads(zeile)
            erledigt[(z["art"], json.dumps(z["fest"]))] = z
    schloss = threading.Lock()
    start = time.time()
    stand = {"nein": 0, "geteilt": 0, "rest": 0, "ungeprueft": [], "ja": None, "fehler": None}
    aufgaben = queue.Queue()
    offen = [0]

    def einreihen(art, fest):
        with schloss:
            offen[0] += 1
        aufgaben.put((art, fest))

    def bearbeite(art, fest):
        z = erledigt.get((art, json.dumps(fest)))
        if z is None:
            verboten = kinder(n, fest) if art == "rest" else []
            z = dict(art=art, fest=fest, **frage(n, k, fest, verboten, grenze, drat, pruefgrenze))
            with schloss:
                with open(datei, "a") as d:
                    d.write(json.dumps(z) + "\n")
                erledigt[(art, json.dumps(fest))] = z
        with schloss:
            if z["antwort"] == "ja":
                if art == "rest":
                    stand["fehler"] = "Restfrage erfüllbar: Zerlegung unvollständig bei " + json.dumps(fest)
                else:
                    stand["ja"] = z
            elif z["antwort"] == "nein":
                stand["rest" if art == "rest" else "nein"] += 1
                if z.get("pruefung") != "VERIFIED":
                    stand["ungeprueft"].append([art, fest, z.get("pruefung")])
            elif art == "rest":
                stand["fehler"] = "Restfrage ohne Antwort bei " + json.dumps(fest)
            else:
                stand["geteilt"] += 1
        if art == "teil" and z["antwort"] == "offen":
            ks = kinder(n, fest)
            if not ks:
                with schloss:
                    stand["fehler"] = "nicht weiter zerlegbar: " + json.dumps(fest)
            einreihen("rest", fest)
            for kind in ks:
                einreihen("teil", fest + [list(kind)])

    def arbeiter():
        while True:
            art, fest = aufgaben.get()
            if art is None:
                return
            try:
                if stand["ja"] is None and stand["fehler"] is None:
                    bearbeite(art, fest)
            except Exception as fehler:
                with schloss:
                    stand["fehler"] = "Programmfehler: " + repr(fehler)
            with schloss:
                offen[0] -= 1
                fertig = stand["nein"] + stand["rest"] + stand["geteilt"]
                if fertig % 5 == 0 or offen[0] == 0:
                    print("  %d 'geht nicht' (davon %d nicht bestätigt), %d weiter zerlegt, %d in Arbeit oder wartend, %d min" % (
                        stand["nein"] + stand["rest"], len(stand["ungeprueft"]), stand["geteilt"], offen[0], (time.time() - start) / 60), flush=True)

    einreihen("rest", [])
    for kind in kinder(n, []):
        einreihen("teil", [list(kind)])
    faeden = [threading.Thread(target=arbeiter, daemon=True) for _ in range(kerne)]
    for f in faeden:
        f.start()
    try:
        while offen[0] > 0:
            time.sleep(0.5)
    finally:
        for _ in faeden:
            aufgaben.put((None, None))
    werte = list(erledigt.values())
    aus = {"experiment": "S3K", "n": n, "k": k, "loeser": LOESER, "regeln": "S1 + Regel E, ohne Regel X", "grenze": grenze, "pruefgrenze": pruefgrenze,
           "teilfragen_nein": stand["nein"], "weiter_zerlegt": stand["geteilt"], "restfragen_nein": stand["rest"],
           "beweise_bestaetigt": sum(1 for z in werte if z.get("pruefung") == "VERIFIED"), "nicht_bestaetigt": stand["ungeprueft"],
           "fehler": stand["fehler"], "sekunden_dieser_aufruf": round(time.time() - start),
           "loesesekunden": round(sum(z["sekunden"] for z in werte)), "pruefsekunden": round(sum(z.get("pruefsekunden", 0) for z in werte)),
           "beweise_mb_gesamt": round(sum(z.get("beweis_mb", 0) for z in werte)), "groesster_beweis_mb": max([z.get("beweis_mb", 0) for z in werte] + [0])}
    if stand["ja"]:
        import pruef
        aus["schaltkreis"], aus["ausgaenge"] = stand["ja"]["schaltkreis"], stand["ja"]["ausgaenge"]
        aus["nachgerechnet"] = pruef.summe_stimmt(n, [tuple(g) for g in aus["schaltkreis"]], aus["ausgaenge"])
    if stand["fehler"]:
        aus["urteil"] = "FEHLER"
    elif stand["ja"]:
        aus["urteil"] = "SCHALTKREIS GEFUNDEN"
    elif stand["ungeprueft"]:
        aus["urteil"] = "GEHT NICHT, ABER %d ANTWORTEN OHNE BESTÄTIGTEN BEWEIS" % len(stand["ungeprueft"])
    else:
        aus["urteil"] = "GEHT NICHT (jede Antwort mit geprüftem Beweis)"
    return aus


def probe(drat, pruefgrenze):
    """Messung vor der Festlegung: drei Teilfragen aus S3 (25, 83 und 317 Sekunden dort), ohne Regel X, mit Prüfung."""
    print("Probe: drei Teilfragen nacheinander, mit Beweis und Prüfung.\n", flush=True)
    aus = []
    for fest in PROBE:
        z = frage(6, 12, fest, [], 3600, drat, pruefgrenze)
        z["fest"] = fest
        z["speicher_pruefung_mb"] = round(resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss / (1e6 if sys.platform == "darwin" else 1e3))
        print(json.dumps(z), flush=True)
        aus.append(z)
    json.dump(aus, open(os.path.join(HIER, "probe.json"), "w"), indent=1)
    print("\nBitte diese Zeilen an das Labor schicken (Foto reicht).")


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--n", type=int, default=6); p.add_argument("--k", type=int, default=12)
    p.add_argument("--kerne", type=int, default=max(1, (os.cpu_count() or 2) - 1), help="gleichzeitig laufende Teilfragen")
    p.add_argument("--grenze", type=int, default=600, help="Sekunden zum Lösen je Teilfrage, bevor sie weiter zerlegt wird")
    p.add_argument("--pruefgrenze", type=int, default=20000, help="Sekunden für drat-trim je Beweis")
    p.add_argument("--drat", default=os.path.expanduser("~/drat-trim/drat-trim"))
    p.add_argument("--probe", action="store_true")
    a = p.parse_args()
    if not os.path.isfile(a.drat):
        sys.exit("drat-trim nicht gefunden unter %s (Pfad mit --drat angeben)" % a.drat)
    if a.probe:
        probe(a.drat, a.pruefgrenze); sys.exit()
    print("S3K: %d Bits mit %d Gattern, ohne Regel X, jedes 'geht nicht' mit geprüftem Beweis. %d gleichzeitig." % (a.n, a.k, a.kerne))
    print("Abbrechen mit Ctrl+C ist jederzeit möglich; derselbe Aufruf setzt später fort.\n", flush=True)
    erg = lauf(a.n, a.k, a.kerne, a.grenze, a.drat, a.pruefgrenze, os.path.join(HIER, "stand-n%d-k%d.jsonl" % (a.n, a.k)))
    json.dump(erg, open(os.path.join(HIER, "zusammenfassung-n%d-k%d.json" % (a.n, a.k)), "w"), indent=1, ensure_ascii=False)
    print("=" * 60)
    print(json.dumps({x: v for x, v in erg.items() if x != "schaltkreis"}, indent=1, ensure_ascii=False))
    print("Urteil: " + erg["urteil"])
    print("=" * 60)
    print("Bitte diese Zusammenfassung an das Labor schicken (Foto reicht).")
