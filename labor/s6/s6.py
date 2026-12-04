"""S6: Von oben – gibt es einen Schaltkreis für SUM_6 mit weniger als 16 Gattern? Festlegung: REGELN.md, Experiment S6.

Ausgangspunkt ist der veröffentlichte Schaltkreis mit 16 Gattern aus dem Repository von Kulikov und anderen
(github.com/alexanderskulikov/circuit_improvement, GPL-3.0, fester Stand QUELLE_STAND). Das Programm lädt das Repository
beim Start herunter; nichts davon wird in dieses Repository kopiert. Es verkleinert den Schaltkreis mit dem dortigen
Werkzeug (lokale Verbesserung: kleine Ausschnitte durch kleinere ersetzen, per SAT-Löser) und prüft jeden Schaltkreis
mit unserem eigenen, getrennt geschriebenen Prüfprogramm labor/s3/pruef.py an allen 64 Eingaben.

Aufruf:  python3 s6.py [--sekunden 72000] [--stufe hard]
Ergebnis: ergebnis.json (Gatterzahl vorher/nachher, bester Schaltkreis, Prüfergebnis) und fortschritt.txt.
"""
import argparse, json, os, subprocess, sys, tempfile, time

HIER = os.path.dirname(os.path.abspath(__file__))
QUELLE = "https://github.com/alexanderskulikov/circuit_improvement"
QUELLE_STAND = "451e420f3985403d6d0a520f42f4d12cedbf1495"
DATEI = "circuits/sum/sum06_size16.ckt"
sys.path.insert(0, os.path.join(HIER, "..", "s3"))
import pruef


def lesen_ckt(text):
    """.ckt lesen: Kopfzeile 'n g a', Eingänge, Gatter 'name erstes zweites tabelle', Ausgänge (Bit 0 zuerst, '-' = verneint)."""
    z = [l.split() for l in text.strip().splitlines() if l.strip()]
    n, g, a = map(int, z[0])
    eingaenge, gatter, ausg = z[1], z[2:2 + g], z[2 + g]
    assert len(eingaenge) == n and len(gatter) == g and len(ausg) == a
    return eingaenge, [(x[0], x[1], x[2], x[3]) for x in gatter], ausg


def umwandeln(eingaenge, gatter, ausg):
    """In das Format von pruef.py: Knoten 0..n-1 = Eingänge, Gatter (j, l, [w00, w01, w10, w11]) mit j < l, in
    topologischer Reihenfolge. Verneinte Ausgänge: Tabelle des Gatters umkehren, wenn es sonst nirgends gebraucht wird."""
    nummer = {e: i for i, e in enumerate(eingaenge)}
    offen, aus = list(gatter), []
    while offen:
        weiter = []
        for name, a, b, t in offen:
            if a in nummer and b in nummer:
                j, l, tab = nummer[a], nummer[b], [int(c) for c in t]
                if j > l:
                    j, l, tab = l, j, [tab[0], tab[2], tab[1], tab[3]]
                if j == l:
                    raise ValueError("Gatter mit zweimal demselben Eingang")
                nummer[name] = len(eingaenge) + len(aus); aus.append([j, l, tab])
            else:
                weiter.append((name, a, b, t))
        if len(weiter) == len(offen):
            raise ValueError("Schaltkreis nicht kreisfrei")
        offen = weiter
    ziele = []
    for o in ausg:
        neg = o.startswith("-"); o = o.lstrip("-")
        k = nummer[o]
        if neg:
            if k < len(eingaenge) or any(k in (j, l) for j, l, _ in aus) or [x.lstrip("-") for x in ausg].count(o) > 1:
                raise ValueError("verneinter Ausgang, der nicht ohne zusätzliches Gatter umkehrbar ist")
            aus[k - len(eingaenge)][2] = [1 - w for w in aus[k - len(eingaenge)][2]]
        ziele.append(k)
    return aus, ziele


def pruefen(text, n=6):
    e, g, a = lesen_ckt(text)
    s, z = umwandeln(e, g, a)
    return {"gatter": len(s), "stimmt": pruef.summe_stimmt(n, [(j, l, t) for j, l, t in s], z), "schaltkreis": s, "ausgaenge": z}


def abhaengigkeiten():
    """Was das Werkzeug zusätzlich zu python-sat braucht, mit festen Versionen."""
    try:
        import networkx, pycosat  # noqa: F401
    except ImportError:
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--break-system-packages",
                        "networkx==3.4.2", "pycosat==0.6.6"], check=True)


def main():
    abhaengigkeiten()
    p = argparse.ArgumentParser()
    p.add_argument("--sekunden", type=int, default=72000)
    p.add_argument("--stufe", default="hard", choices=["easy", "medium", "hard"])
    a = p.parse_args()
    fort = os.path.join(HIER, "fortschritt.txt")
    def melden(text):
        print(text, flush=True)
        with open(fort, "w") as f:
            f.write(text + "\n")

    with tempfile.TemporaryDirectory() as tmp:
        ziel = os.path.join(tmp, "ci")
        subprocess.run(["git", "clone", "-q", QUELLE, ziel], check=True)
        subprocess.run(["git", "-C", ziel, "checkout", "-q", QUELLE_STAND], check=True)
        text = open(os.path.join(ziel, DATEI)).read()
        start = pruefen(text)
        melden(f"S6: Ausgangsschaltkreis {start['gatter']} Gatter, Prüfung an 64 Eingaben: {'bestanden' if start['stimmt'] else 'NICHT bestanden'}")
        if not start["stimmt"] or start["gatter"] != 16:
            raise SystemExit("Ausgangsschaltkreis besteht die Prüfung nicht; Abbruch wie festgelegt.")

        sys.path.insert(0, ziel)
        from core.circuit import Circuit
        from core.circuit_improvement import improve_circuit_iteratively
        c = Circuit(); c.load_from_file(os.path.join(ziel, DATEI))
        t0 = time.time()
        melden(f"S6: verbessere mit Stufe {a.stufe}, höchstens {a.sekunden} s")
        besser = improve_circuit_iteratively(circuit=c, basis="xaig", file_name=DATEI, save_circuits=False,
                                             speed=a.stufe, global_time_limit=a.sekunden)
        sekunden = round(time.time() - t0)
        pfad = os.path.join(tmp, "besser.ckt")
        besser.save_to_file(pfad)
        neu = pruefen(open(pfad).read())

    erg = {"experiment": "S6", "quelle": QUELLE, "quelle_stand": QUELLE_STAND, "datei": DATEI, "stufe": a.stufe,
           "zeitgrenze_s": a.sekunden, "sekunden": sekunden, "gatter_vorher": start["gatter"], "gatter_nachher": neu["gatter"],
           "pruefung_nachher": neu["stimmt"], "schaltkreis_nachher": neu["schaltkreis"], "ausgaenge_nachher": neu["ausgaenge"]}
    if neu["stimmt"] and neu["gatter"] < 16:
        erg["urteil"] = f"KLEINERER SCHALTKREIS: {neu['gatter']} Gatter, Prüfung bestanden"
    elif not neu["stimmt"]:
        erg["urteil"] = "FEHLER: Ergebnis besteht die Prüfung nicht"
    else:
        erg["urteil"] = "KEINE VERBESSERUNG"
    json.dump(erg, open(os.path.join(HIER, "ergebnis.json"), "w"), indent=1, ensure_ascii=False)
    melden(f"S6: fertig nach {sekunden} s. {erg['urteil']}")


if __name__ == "__main__":
    main()
