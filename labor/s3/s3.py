"""Experiment S3: Gibt es einen Schaltkreis mit k Gattern, der n Bits zählt? Läuft selbstständig durch.

Festlegung: REGELN.md, Abschnitt 8 (Experiment S3). Aufruf:

    python3 s3.py                      # sechs Bits, 12 Gatter, alle Kerne bis auf einen
    python3 s3.py --kerne 6            # Zahl der gleichzeitig laufenden Teilfragen
    python3 s3.py --n 5 --k 10         # andere Frage (zum Testen)

Das Programm zerlegt die Frage in Teilfragen. Bekommt eine Teilfrage in der Zeitgrenze keine Antwort, wird sie in
kleinere zerlegt. Jede Antwort wird sofort gespeichert; nach einem Abbruch (Ctrl+C, Rechner aus) macht derselbe Aufruf
dort weiter, wo er war. Es rechnet zweimal nacheinander, mit zwei verschiedenen Lösern.

Läuft mit Python ab 3.8 und dem Paket python-sat (pip3 install python-sat).
"""
import argparse, json, multiprocessing, os, queue, sys, threading, time

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
sys.path.insert(0, os.path.join(HIER, "..", "s1"))
LOESER = ["cadical153", "glucose4"]


def _loese(n, k, name, fest, verboten, kanal):
    """Ein eigener Prozess je Frage. fest: Liste (Gatter, j, l), die gelten müssen. verboten: Liste (Gatter, j, l), die nicht gelten dürfen."""
    from pysat.solvers import Solver
    import formel, s1
    ziele = s1.summenbits(n)
    kl, o, s, a = formel.kodierung(n, k, ziele)
    kl = kl + [[s[tuple(w)]] for w in fest] + [[-s[tuple(w)]] for w in verboten]
    with Solver(name=name, bootstrap_with=kl) as L:
        if not L.solve():
            kanal.put(("nein",)); return
        wahr = set(v for v in L.get_model() if v > 0)
    kreis = []
    for i in range(n, n + k):
        paar = [(j, l) for j in range(i) for l in range(j + 1, i) if s[i, j, l] in wahr][0]
        kreis.append([paar[0], paar[1], [0] + [int(o[i, ab] in wahr) for ab in (1, 2, 3)]])
    kanal.put(("ja", kreis, [[i for i in range(n, n + k) if a[m, i] in wahr][0] for m in range(len(ziele))]))


def frage(n, k, name, fest, verboten, grenze):
    kanal = multiprocessing.Queue()
    p = multiprocessing.Process(target=_loese, args=(n, k, name, fest, verboten, kanal))
    t0 = time.time(); p.start()
    try:
        antwort = kanal.get(timeout=grenze)
    except queue.Empty:
        antwort = ("offen",)
    p.terminate(); p.join()
    # Rohre und Prozess ausdrücklich schließen: Bei vielen gleichzeitigen Fragen über Stunden (S8)
    # gingen sonst die Dateigriffe aus (OSError 24 nach 490 Pfaden).
    # Das Aufräumen darf die Antwort nie verderben: In S7 (Lauf 5, 06.12.2026) meldete p.close() einmal
    # „still running“, obwohl join() schon zurück war; das hielt den ganzen Lauf an. Dann hart beenden und
    # den Prozess notfalls dem System überlassen.
    try:
        kanal.close(); kanal.join_thread()
    except Exception:
        pass
    try:
        p.close()
    except ValueError:
        try:
            p.kill(); p.join(5); p.close()
        except Exception:
            pass
    return antwort, round(time.time() - t0, 1)


def kinder(n, fest):
    """Alle Wahlen der Eingangsknoten für das nächste Gatter, die die Formel nicht schon ausschließt.
    fest enthält die Gatter n+1 ... lückenlos; Gatter n verknüpft immer die Eingänge 0 und 1."""
    kette = [(n, 0, 1)] + [tuple(w) for w in fest]
    i = n + len(kette)
    vor = kette[-1]
    benutzt = set()
    for _, a, b in kette:
        benutzt.update((a, b))
    aus = []
    for j in range(i):
        for l in range(j + 1, i):
            if j != i - 1 and l != i - 1 and (l, j) < (vor[2], vor[1]):
                continue                                   # Reihenfolge-Regel
            neu = benutzt | {j, l}
            if any(e < n and e > 0 and (e - 1) not in neu for e in (j, l)):
                continue                                   # Regel E: Eingänge der Reihe nach
            aus.append((i, j, l))
    return aus


def lauf(n, k, name, kerne, grenze, datei):
    """Ein vollständiger Durchgang mit einem Löser. Gibt eine Zusammenfassung zurück."""
    erledigt = {}
    if os.path.exists(datei):
        for zeile in open(datei):
            z = json.loads(zeile)
            erledigt[(z["art"], json.dumps(z["fest"]))] = z
    schloss = threading.Lock()
    start = time.time()
    stand = {"nein": 0, "geteilt": 0, "rest": 0, "ja": None, "fehler": None, "neu": 0}
    aufgaben = queue.Queue()
    offen = [0]

    def merke(z):
        with schloss:
            with open(datei, "a") as d:
                d.write(json.dumps(z) + "\n")
            erledigt[(z["art"], json.dumps(z["fest"]))] = z

    def einreihen(art, fest):
        with schloss:
            offen[0] += 1
        aufgaben.put((art, fest))

    def bearbeite(art, fest):
        schluessel = (art, json.dumps(fest))
        z = erledigt.get(schluessel)
        if z is None:
            if art == "teil":
                antwort, dauer = frage(n, k, name, fest, [], grenze)
            else:                                           # Restfrage: nichts übersehen
                antwort, dauer = frage(n, k, name, fest, kinder(n, fest), grenze)
            z = {"art": art, "fest": fest, "antwort": antwort[0], "sekunden": dauer}
            if antwort[0] == "ja":
                z["schaltkreis"], z["ausgaenge"] = antwort[1], antwort[2]
            merke(z)
            with schloss:
                stand["neu"] += 1
        with schloss:
            if z["antwort"] == "ja":
                if art == "rest":
                    stand["fehler"] = "Restfrage erfüllbar: Zerlegung unvollständig bei " + json.dumps(fest)
                else:
                    stand["ja"] = z
            elif z["antwort"] == "nein":
                stand["rest" if art == "rest" else "nein"] += 1
            elif art == "rest":
                stand["fehler"] = "Restfrage ohne Antwort bei " + json.dumps(fest)
            else:
                stand["geteilt"] += 1
        if art == "teil" and z["antwort"] == "offen":       # weiter zerlegen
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
            except Exception as fehler:                     # nichts verschlucken
                with schloss:
                    stand["fehler"] = "Programmfehler: " + repr(fehler)
            with schloss:
                offen[0] -= 1
                fertig = stand["nein"] + stand["rest"] + stand["geteilt"]
                if fertig % 5 == 0 or offen[0] == 0:
                    print("  [%s] %d Teilfragen 'geht nicht', %d weiter zerlegt, %d in Arbeit oder wartend, %d min" % (
                        name, stand["nein"], stand["geteilt"], offen[0], (time.time() - start) / 60), flush=True)

    einreihen("rest", [])                                   # die erste Zerlegung deckt alles ab?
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
    aus = {"loeser": name, "teilfragen_nein": stand["nein"], "weiter_zerlegt": stand["geteilt"], "restfragen_nein": stand["rest"],
           "fehler": stand["fehler"], "sekunden_dieser_aufruf": round(time.time() - start),
           "rechenzeit_sekunden": round(sum(z["sekunden"] for z in erledigt.values()))}
    if stand["ja"]:
        import pruef
        z = stand["ja"]
        aus["schaltkreis"] = z["schaltkreis"]; aus["ausgaenge"] = z["ausgaenge"]
        aus["nachgerechnet"] = pruef.summe_stimmt(n, [tuple(g) for g in z["schaltkreis"]], z["ausgaenge"])
    aus["urteil"] = "FEHLER" if stand["fehler"] else ("SCHALTKREIS GEFUNDEN" if stand["ja"] else "GEHT NICHT")
    return aus


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--n", type=int, default=6); p.add_argument("--k", type=int, default=12)
    p.add_argument("--kerne", type=int, default=max(1, (os.cpu_count() or 2) - 1))
    p.add_argument("--grenze", type=int, default=600, help="Sekunden je Teilfrage, bevor sie weiter zerlegt wird")
    p.add_argument("--loeser", default=",".join(LOESER))
    a = p.parse_args()
    print("S3: %d Bits zählen mit %d Gattern? %d Teilfragen gleichzeitig, Grenze %d s je Teilfrage." % (a.n, a.k, a.kerne, a.grenze))
    print("Abbrechen mit Ctrl+C ist jederzeit möglich; derselbe Aufruf setzt später fort.\n", flush=True)
    gesamt = {"experiment": "S3", "n": a.n, "k": a.k, "grenze": a.grenze, "durchgaenge": []}
    for name in a.loeser.split(","):
        print("Durchgang mit Löser %s" % name, flush=True)
        erg = lauf(a.n, a.k, name, a.kerne, a.grenze, os.path.join(HIER, "stand-n%d-k%d-%s.jsonl" % (a.n, a.k, name)))
        gesamt["durchgaenge"].append(erg)
        print("  Urteil: %s\n" % erg["urteil"], flush=True)
        if erg["urteil"] != "GEHT NICHT":
            break
    urteile = [d["urteil"] for d in gesamt["durchgaenge"]]
    gesamt["urteil"] = urteile[-1] if urteile[-1] != "GEHT NICHT" else ("GEHT NICHT (beide Löser)" if len(urteile) >= 2 else "GEHT NICHT (nur ein Löser gerechnet)")
    json.dump(gesamt, open(os.path.join(HIER, "zusammenfassung-n%d-k%d.json" % (a.n, a.k)), "w"), indent=1, ensure_ascii=False)
    print("=" * 60)
    for d in gesamt["durchgaenge"]:
        kurz = dict(d)
        if "schaltkreis" in kurz:
            kurz["schaltkreis"] = json.dumps(kurz["schaltkreis"])
        print(json.dumps(kurz, indent=1, ensure_ascii=False))
    print("Gesamturteil:", gesamt["urteil"])
    print("=" * 60)
    print("Bitte diese Zusammenfassung an das Labor schicken (Foto reicht).")
