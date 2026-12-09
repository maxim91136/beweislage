"""Experiment S10: Geht S7 billiger? Festlegung: REGELN.md 2.9, Abschnitt „Experiment S10“.

    python3 s10.py --stand PFAD/stand-n6-k14-cadical153.jsonl          # Teil A und B rechnen (setzt fort)
    python3 s10.py --stand PFAD/... --auswerten                         # nur auswerten

Rechnet nur lokal. Jede Antwort wird sofort in messungen.jsonl gespeichert; derselbe Aufruf setzt fort.
"""
import argparse, json, os, random, sys, threading, queue
from concurrent.futures import ThreadPoolExecutor

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, "..", "s3"))
import s3  # noqa: E402

N, K, ZUFALL, OBERGRENZE = 6, 14, 2026, 1800
BAENDER = [(10, 60), (60, 200), (200, 600)]
LOESER = ["cadical153", "cadical195", "kissat404"]
GRENZEN = [60, 120, 300, 600]


def stichprobe(stand):
    nein = [z for z in map(json.loads, open(stand)) if z["art"] == "teil" and z["antwort"] == "nein"]
    zg = random.Random(ZUFALL)
    aus = []
    for u, o in BAENDER:
        band = sorted((z for z in nein if u <= z["sekunden"] < o), key=lambda z: json.dumps(z["fest"]))
        for z in zg.sample(band, 10):
            aus.append({"fest": z["fest"], "s7_sekunden": z["sekunden"], "band": [u, o]})
    return aus


def auftraege(probe):
    """Teil A: jede Teilfrage mit jedem Löser. Teil B: Kinder und Restfrage der Bänder 2 und 3."""
    a = []
    for i, p in enumerate(probe):
        for name in LOESER:
            a.append({"teil": "A", "nr": i, "loeser": name, "fest": p["fest"], "verboten": []})
        if p["band"][0] >= 60:
            ks = s3.kinder(N, p["fest"])
            a.append({"teil": "B", "nr": i, "loeser": "cadical153", "fest": p["fest"], "verboten": [list(x) for x in ks], "art": "rest"})
            for kind in ks:
                a.append({"teil": "B", "nr": i, "loeser": "cadical153", "fest": p["fest"] + [list(kind)], "verboten": [], "art": "kind"})
    return a


def schluessel(x):
    return json.dumps([x["teil"], x["loeser"], x["fest"], x["verboten"]])


def rechnen(stand, datei, kerne):
    probe = stichprobe(stand)
    json.dump(probe, open(os.path.join(HIER, "stichprobe.json"), "w"), indent=1)
    fertig = set()
    if os.path.exists(datei):
        fertig = {schluessel(z) for z in map(json.loads, open(datei))}
    offen = [x for x in auftraege(probe) if schluessel(x) not in fertig]
    offen.sort(key=lambda x: x["teil"])                    # Teil A zuerst; nur die Reihenfolge, nicht der Umfang
    print("S10: %d Aufträge, %d schon fertig, %d offen" % (len(offen) + len(fertig), len(fertig), len(offen)), flush=True)
    schloss = threading.Lock()

    def eins(x):
        antwort, dauer = s3.frage(N, K, x["loeser"], x["fest"], x["verboten"], OBERGRENZE)
        z = dict(x, antwort=antwort[0], sekunden=dauer)
        if antwort[0] == "ja":
            z["schaltkreis"], z["ausgaenge"] = antwort[1], antwort[2]
        with schloss:
            with open(datei, "a") as d:
                d.write(json.dumps(z) + "\n")
            print("  %s %s nr %d %s %.1f s" % (x["teil"], x["loeser"], x["nr"], antwort[0], dauer), flush=True)

    with ThreadPoolExecutor(kerne) as ex:
        list(ex.map(eins, offen))


def kosten(baum, wurzel, grenze, r):
    """Kosten eines fertigen Teilbaums bei anderer Grenze. None, wenn der Teilbaum nicht fertig ist."""
    z = baum.get(wurzel)
    if z is None:
        return None
    if z["antwort"] == "nein":
        return z["sekunden"] if z["sekunden"] <= grenze else grenze + r * z["sekunden"]
    if z["antwort"] != "offen":
        return None
    summe = grenze
    fest = json.loads(wurzel)
    teile = [json.dumps(fest + [list(k)]) for k in s3.kinder(N, fest)]
    for t in teile:
        c = kosten(baum, t, grenze, r)
        if c is None:
            return None
        summe += c
    return summe


def fertige_teilbaeume(baum):
    """Die größten fertigen Teilbäume: von der Wurzel abwärts; ist ein Teilbaum nicht fertig, wird in seine Kinder abgestiegen."""
    aus, stapel = [], [json.dumps([list(k)]) for k in s3.kinder(N, [])]
    while stapel:
        w = stapel.pop()
        z = baum.get(w)
        if z is None:
            continue
        if kosten(baum, w, 600, 1.0) is not None:
            aus.append(w)
        elif z["antwort"] == "offen":
            stapel.extend(json.dumps(json.loads(w) + [list(k)]) for k in s3.kinder(N, json.loads(w)))
    return aus


def auswerten(stand, datei):
    m = [json.loads(l) for l in open(datei)]
    probe = json.load(open(os.path.join(HIER, "stichprobe.json")))
    erg = {"experiment": "S10", "regelversion": "2.9"}
    # Teil A
    A = {}
    for z in m:
        if z["teil"] == "A":
            A.setdefault(z["nr"], {})[z["loeser"]] = z
    voll = [nr for nr in A if all(l in A[nr] for l in LOESER)]
    erg["teil_a"] = {"teilfragen_fertig": len(voll)}
    for l in LOESER:
        erg["teil_a"][l] = {"sekunden": round(sum(A[nr][l]["sekunden"] for nr in voll), 1),
                            "antworten": sorted({A[nr][l]["antwort"] for nr in voll})}
    bezug = erg["teil_a"]["cadical153"]["sekunden"]
    for l in LOESER:
        erg["teil_a"][l]["anteil_am_bezug"] = round(erg["teil_a"][l]["sekunden"] / bezug, 3) if bezug else None
        erg["teil_a"][l]["lohnt_sich"] = (erg["teil_a"][l]["sekunden"] <= 0.8 * bezug
                                         and erg["teil_a"][l]["antworten"] == ["nein"])
    erg["teil_a"]["je_band"] = {}
    for u, o in BAENDER:
        nrs = [nr for nr in voll if probe[nr]["band"][0] == u]
        erg["teil_a"]["je_band"]["%d-%d" % (u, o)] = {l: round(sum(A[nr][l]["sekunden"] for nr in nrs), 1) for l in LOESER}
    # Teil B
    rs = []
    for nr, p in enumerate(probe):
        if p["band"][0] < 60:
            continue
        b = [z for z in m if z["teil"] == "B" and z["nr"] == nr]
        soll = 1 + len(s3.kinder(N, p["fest"]))
        eigen = A.get(nr, {}).get("cadical153")
        if len(b) == soll and eigen and all(z["antwort"] == "nein" for z in b):
            rs.append({"nr": nr, "eigen": eigen["sekunden"], "kinder_und_rest": round(sum(z["sekunden"] for z in b), 1),
                       "r": round(sum(z["sekunden"] for z in b) / eigen["sekunden"], 3)})
    erg["teil_b"] = {"teilfragen_fertig": len(rs), "einzeln": rs}
    if rs:
        werte = sorted(x["r"] for x in rs)
        r_mitte = sum(x["kinder_und_rest"] for x in rs) / sum(x["eigen"] for x in rs)
        erg["teil_b"]["r_gesamt"] = round(r_mitte, 3)
        erg["teil_b"]["r_kleinster_groesster"] = [werte[0], werte[-1]]
        baum = {}
        for z in map(json.loads, open(stand)):
            if z["art"] == "teil":
                baum[json.dumps(z["fest"])] = z
        fertige = fertige_teilbaeume(baum)
        sim = {"fertige_teilbaeume": len(fertige),
               "kern_stunden_darin_bei_600": round(sum(kosten(baum, w, 600, 1.0) for w in fertige) / 3600)}
        for r_name, r in [("r_gesamt", r_mitte), ("r_kleinster", werte[0]), ("r_groesster", werte[-1])]:
            zeile = {}
            for g in GRENZEN:
                zeile[g] = sum(kosten(baum, w, g, r) for w in fertige)
            zeile = {str(g): round(zeile[g] / zeile[600], 3) for g in GRENZEN}
            sim[r_name] = zeile
        erg["teil_b"]["kosten_relativ_zu_600"] = sim
    json.dump(erg, open(os.path.join(HIER, "ergebnis.json"), "w"), indent=1, ensure_ascii=False)
    print(json.dumps(erg, indent=1, ensure_ascii=False))


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--stand", required=True)
    p.add_argument("--kerne", type=int, default=2)
    p.add_argument("--auswerten", action="store_true")
    a = p.parse_args()
    datei = os.path.join(HIER, "messungen.jsonl")
    if a.auswerten:
        auswerten(a.stand, datei)
    else:
        rechnen(a.stand, datei, a.kerne)
