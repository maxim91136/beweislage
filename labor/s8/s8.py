"""S8: Wie groß ist S7? Schätzung der Baumgröße nach Knuth, ohne den ganzen Baum zu rechnen.

Festlegung: REGELN.md, Experiment S8. Aufruf (Rechner mit python-sat):

    python3 s8.py                     # 500 Pfade, sechs Bits, 14 Gatter, wie S7
    python3 s8.py --n 4 --k 8 --pfade 20 --grenze 0.05   # klein, zum Testen

Ein Pfad beginnt an der Wurzel und geht so durch den Baum, wie s3.py ihn aufbaut: An jedem Knoten wird die Teilfrage
mit Grenze --grenze Sekunden gestellt. Ist sie "offen", wird sie zerlegt; der Pfad geht zu einem zufällig gewählten Kind
(gleich wahrscheinlich, Zufallswert 2026 + Pfadnummer), und die Restfrage dieses Knotens wird ebenfalls gerechnet, weil
sie im echten Lauf auch anfällt. Ist die Antwort "nein", endet der Pfad. Antworten, die S7 schon kennt
(labor/s7/stand-n6-k14-cadical153.jsonl), werden übernommen statt neu gerechnet.

Schätzer (Knuth 1975): Hat der Pfad an den Knoten der Tiefe 0, 1, ... die Kinderzahlen b0, b1, ... und die Kosten
c0, c1, ... (Sekunden der Teilfrage plus Restfrage), dann ist
    Knoten   = 1 + b0 + b0*b1 + ...
    Arbeit   = c0 + b0*c1 + b0*b1*c2 + ...
    Blätter  = (b0*b1*...*b_{d-1}) für das Blatt am Ende.
Der Mittelwert über alle Pfade ist erwartungstreu. Angegeben werden Mittelwert, Standardfehler, eine Bootstrap-Spanne
(95 %, 2 000 Wiederholungen, Zufallswert 2026) und der Anteil, den der größte einzelne Pfad am Mittelwert hat.
"""
import argparse, json, math, os, random, sys, threading, time
from concurrent.futures import ThreadPoolExecutor

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, "..", "s3")); sys.path.insert(0, os.path.join(HIER, "..", "s1"))
import s3

ZUFALL = 2026


def bekannte(datei):
    """Antworten aus S7: Schlüssel (art, fest) -> (antwort, sekunden)."""
    aus = {}
    if datei and os.path.exists(datei):
        for z in open(datei):
            e = json.loads(z)
            aus[(e["art"], json.dumps(e["fest"]))] = (e["antwort"], e["sekunden"])
    return aus


def pfad(nr, n, k, grenze, wissen, loeser="cadical153"):
    """Einen Zufallspfad bis zu einem Blatt gehen. Rückgabe: Liste der Knoten mit Kinderzahl und Kosten."""
    r = random.Random(ZUFALL + nr)
    fest, knoten = [], []
    while True:
        w = wissen.get(("teil", json.dumps(fest))) if fest else ("offen", 0.0)   # die Wurzel selbst wird nie gestellt
        if w is None:
            a, s = s3.frage(n, k, loeser, fest, [], grenze); w = (a[0], s)
        antwort, sek = w
        if antwort != "offen":
            knoten.append({"tiefe": len(fest), "antwort": antwort, "sekunden": sek, "kinder": 0, "rest_sekunden": 0.0})
            return knoten
        ks = s3.kinder(n, fest)
        rw = wissen.get(("rest", json.dumps(fest)))
        if rw is None:
            a, s = s3.frage(n, k, loeser, fest, ks, grenze); rw = (a[0], s)
        knoten.append({"tiefe": len(fest), "antwort": "offen", "sekunden": sek, "kinder": len(ks),
                       "rest_antwort": rw[0], "rest_sekunden": rw[1]})
        if not ks:
            return knoten
        fest = fest + [list(ks[r.randrange(len(ks))])]


def schaetzer(knoten):
    """Knuth-Schätzer für einen Pfad."""
    faktor, kn, arbeit = 1, 0, 0.0
    for x in knoten:
        kn += faktor
        arbeit += faktor * (x["sekunden"] + x["rest_sekunden"])
        faktor *= max(x["kinder"], 1) if x["antwort"] == "offen" else 1
    return {"knoten": kn, "arbeit_s": arbeit, "blaetter": faktor, "tiefe": len(knoten) - 1}


def zusammenfassen(werte, schluessel, wiederholungen=2000):
    xs = [w[schluessel] for w in werte]
    m = sum(xs) / len(xs)
    se = math.sqrt(sum((x - m) ** 2 for x in xs) / max(len(xs) - 1, 1) / len(xs))
    r = random.Random(ZUFALL)
    boots = sorted(sum(r.choice(xs) for _ in xs) / len(xs) for _ in range(wiederholungen))
    return {"mittel": m, "standardfehler": se, "bootstrap_95": [boots[int(0.025 * wiederholungen)], boots[int(0.975 * wiederholungen) - 1]],
            "groesster_pfad_anteil": max(xs) / (m * len(xs)) if m else None}


MIN_PFADE = 50   # S9: darunter gibt es keine Schätzung


def bericht(werte, a, vollstaendig, name="S8"):
    """Auswertung der fertigen Pfade; Aufbau wie bisher bei S8, dazu die Zahl der fertigen Pfade."""
    gefunden = [x for w in werte for x in w["weg"] if x["antwort"] == "ja"]
    arbeit = zusammenfassen(werte, "arbeit_s")
    erg = {"experiment": name, "n": a.n, "k": a.k, "pfade": a.pfade, "grenze_s": a.grenze, "zufall": ZUFALL,
           "knoten": zusammenfassen(werte, "knoten"), "blaetter": zusammenfassen(werte, "blaetter"), "arbeit_s": arbeit,
           "tiefen": {str(t): sum(1 for w in werte if w["tiefe"] == t) for t in sorted({w["tiefe"] for w in werte})},
           "restfragen_offen": sum(1 for w in werte for x in w["weg"] if x.get("rest_antwort") == "offen"),
           "schaltkreis_unterwegs": bool(gefunden), "preis_kernstunde": a.preis_kernstunde,
           "pfade_fertig": len(werte), "alle_pfade_fertig": vollstaendig}
    if not vollstaendig:
        erg["hinweis"] = ("Nicht alle Pfade sind fertig. Lange Pfade bleiben eher unfertig; die Schätzung liegt deshalb eher "
                          "unter dem wahren Wert (Untergrenze-Tendenz).")
    kh = [arbeit["mittel"] / 3600] + [g / 3600 for g in arbeit["bootstrap_95"]]
    erg["kern_stunden"] = {"mittel": kh[0], "bootstrap_95": kh[1:]}
    erg["kosten_usd"] = {"mittel": kh[0] * a.preis_kernstunde, "bootstrap_95": [x * a.preis_kernstunde for x in kh[1:]]}
    return erg


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--n", type=int, default=6); p.add_argument("--k", type=int, default=14)
    p.add_argument("--pfade", type=int, default=500); p.add_argument("--grenze", type=float, default=600)
    p.add_argument("--kerne", type=int, default=max(1, (os.cpu_count() or 2) - 1))
    p.add_argument("--s7", default=os.path.join(HIER, "..", "s7", "stand-n6-k14-cadical153.jsonl"))
    p.add_argument("--preis_kernstunde", type=float, default=0.0102, help="Spot-Preis je Kern-Stunde in $ (c7a.metal-48xl, Stand 04.12.2026)")
    p.add_argument("--auswerten", action="store_true", help="nur die fertigen Pfade auswerten (S9), nichts rechnen")
    p.add_argument("--name", default="S8", help="Name des Experiments im Ergebnis")
    a = p.parse_args()
    wissen = bekannte(a.s7) if (a.n, a.k) == (6, 14) else {}
    datei = os.path.join(HIER, f"pfade-n{a.n}-k{a.k}.jsonl")
    fertig = {}
    if os.path.exists(datei):
        for z in open(datei):
            e = json.loads(z); fertig[e["pfad"]] = e
    if a.auswerten:
        werte = [fertig[i] for i in sorted(fertig)]
        if len(werte) < MIN_PFADE:
            erg = {"experiment": a.name, "n": a.n, "k": a.k, "pfade": a.pfade, "pfade_fertig": len(werte),
                   "keine_schaetzung": f"weniger als {MIN_PFADE} fertige Pfade"}
        else:
            erg = bericht(werte, a, len(werte) == a.pfade, a.name)
        json.dump(erg, open(os.path.join(HIER, f"ergebnis-n{a.n}-k{a.k}.json"), "w"), indent=1, ensure_ascii=False)
        print(json.dumps(erg, indent=1, ensure_ascii=False))
        return
    schloss = threading.Lock()
    print(f"S8: {a.pfade} Pfade, {a.n} Bits, {a.k} Gatter, Grenze {a.grenze} s, {a.kerne} gleichzeitig, "
          f"{len(wissen)} Antworten aus S7 übernommen, {len(fertig)} Pfade schon fertig.", flush=True)

    def eins(nr):
        kn = pfad(nr, a.n, a.k, a.grenze, wissen)
        e = {"pfad": nr, "weg": kn, **schaetzer(kn)}
        with schloss:
            with open(datei, "a") as f:
                f.write(json.dumps(e) + "\n")
            fertig[nr] = e
            print(f"S8: {len(fertig)} von {a.pfade} Pfaden fertig", flush=True)
        return e

    with ThreadPoolExecutor(a.kerne) as ex:
        list(ex.map(eins, [i for i in range(a.pfade) if i not in fertig]))

    werte = [fertig[i] for i in range(a.pfade)]
    erg = bericht(werte, a, True, a.name)
    json.dump(erg, open(os.path.join(HIER, f"ergebnis-n{a.n}-k{a.k}.json"), "w"), indent=1, ensure_ascii=False)
    print(json.dumps(erg, indent=1, ensure_ascii=False))


if __name__ == "__main__":
    main()
