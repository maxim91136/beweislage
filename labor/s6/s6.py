"""S6: Von oben – gibt es einen Schaltkreis für SUM_6 mit weniger als 16 Gattern? Festlegung: REGELN.md, Experiment S6.

Ausgangspunkt ist der veröffentlichte Schaltkreis mit 16 Gattern aus dem Repository von Kulikov und anderen
(github.com/alexanderskulikov/circuit_improvement, GPL-3.0, fester Stand QUELLE_STAND). Das Programm lädt das Repository
beim Start herunter; nichts davon wird in dieses Repository kopiert. Es verkleinert den Schaltkreis mit dem dortigen
Werkzeug (lokale Verbesserung: kleine Ausschnitte durch kleinere ersetzen, per SAT-Löser) und prüft jeden Schaltkreis
mit unserem eigenen, getrennt geschriebenen Prüfprogramm labor/s3/pruef.py an allen 64 Eingaben.

Viele Suchen gleichzeitig, je eine pro Kern (das Werkzeug nutzt nur einen Kern). Jede Suche startet von einer anderen,
gleichwertigen Schreibweise desselben Schaltkreises: Eingänge umbenannt (SUM_6 ist symmetrisch, die Funktion bleibt gleich)
und Gatter in anderer Reihenfolge aufgeführt. Variante 0 ist der Schaltkreis unverändert. Fester Zufallswert 2026.

Aufruf:  python3 s6.py [--varianten 128] [--sekunden 10800] [--stufe hard] [--kerne N]
Ergebnis: ergebnis.json (bester Schaltkreis, Prüfergebnis, alle Varianten), varianten/*.json, fortschritt.txt.
"""
import argparse, json, multiprocessing, os, random, subprocess, sys, tempfile, time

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


def variante(text, i, zufall=2026):
    """Gleichwertige Schreibweise Nummer i: Eingänge umbenannt, Gatter umsortiert. i = 0 lässt alles unverändert."""
    if i == 0:
        return text
    r = random.Random(zufall * 100003 + i)
    z = [l.split() for l in text.strip().splitlines() if l.strip()]
    n, g, _ = map(int, z[0])
    eing, gatter, ausg = z[1], z[2:2 + g], z[2 + g]
    perm = eing[:]; r.shuffle(perm)
    neu = dict(zip(eing, perm, strict=False))
    gatter = [[x[0], neu.get(x[1], x[1]), neu.get(x[2], x[2]), x[3]] for x in gatter]
    r.shuffle(gatter)
    return "\n".join([" ".join(z[0]), " ".join(eing)] + [" ".join(x) for x in gatter] + [" ".join(ausg)]) + "\n"


def suche(arg):
    """Eine Suche auf einem Kern. Rückgabe: Gatterzahl und Prüfergebnis des besten gefundenen Schaltkreises."""
    ziel, i, text, sekunden, stufe, ordner = arg
    sys.path.insert(0, ziel)
    import contextlib, io
    from core.circuit import Circuit
    from core.circuit_improvement import improve_circuit_iteratively
    pfad = os.path.join(ordner, f"v{i}.ckt")
    open(pfad, "w").write(text)
    c = Circuit(); c.load_from_file(pfad)
    t0 = time.time()
    with contextlib.redirect_stdout(io.StringIO()):
        besser = improve_circuit_iteratively(circuit=c, basis="xaig", file_name=pfad, save_circuits=False,
                                             speed=stufe, global_time_limit=sekunden)
    aus = os.path.join(ordner, f"v{i}-besser.ckt")
    besser.save_to_file(aus)
    erg = pruefen(open(aus).read())
    return {"variante": i, "gatter": erg["gatter"], "stimmt": erg["stimmt"], "sekunden": round(time.time() - t0),
            "schaltkreis": erg["schaltkreis"], "ausgaenge": erg["ausgaenge"]}


def main():
    abhaengigkeiten()
    p = argparse.ArgumentParser()
    p.add_argument("--varianten", type=int, default=128)
    p.add_argument("--sekunden", type=int, default=10800, help="Zeitgrenze je Suche")
    p.add_argument("--stufe", default="hard", choices=["easy", "medium", "hard"])
    p.add_argument("--kerne", type=int, default=os.cpu_count() or 1)
    a = p.parse_args()
    fort = os.path.join(HIER, "fortschritt.txt")
    vordner = os.path.join(HIER, "varianten"); os.makedirs(vordner, exist_ok=True)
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
        texte = [variante(text, i) for i in range(a.varianten)]
        for i, t in enumerate(texte):
            if not pruefen(t)["stimmt"]:
                raise SystemExit(f"Variante {i} besteht die Prüfung nicht; Abbruch.")
        melden(f"S6: {a.varianten} Varianten geprüft, starte {min(a.kerne, a.varianten)} Suchen gleichzeitig, Stufe {a.stufe}, je höchstens {a.sekunden} s")
        t0, ergebnisse = time.time(), []
        with multiprocessing.get_context("fork").Pool(min(a.kerne, a.varianten)) as pool:
            for e in pool.imap_unordered(suche, [(ziel, i, t, a.sekunden, a.stufe, tmp) for i, t in enumerate(texte)]):
                ergebnisse.append(e)
                json.dump(e, open(os.path.join(vordner, f"variante-{e['variante']:03d}.json"), "w"))
                gut = [x for x in ergebnisse if x["stimmt"]]
                best = min((x["gatter"] for x in gut), default=None)
                melden(f"S6: {len(ergebnisse)} von {a.varianten} Suchen fertig, bester geprüfter Schaltkreis {best} Gatter, {round((time.time() - t0) / 60)} min")

    gut = sorted((x for x in ergebnisse if x["stimmt"]), key=lambda x: (x["gatter"], x["variante"]))
    best = gut[0] if gut else None
    erg = {"experiment": "S6", "quelle": QUELLE, "quelle_stand": QUELLE_STAND, "datei": DATEI, "stufe": a.stufe,
           "varianten": a.varianten, "zeitgrenze_je_suche_s": a.sekunden, "zufall": 2026, "sekunden": round(time.time() - t0),
           "gatter_vorher": start["gatter"], "gatter_nachher": best["gatter"] if best else None,
           "verteilung": {str(g): sum(1 for x in gut if x["gatter"] == g) for g in sorted({x["gatter"] for x in gut})},
           "fehlerhafte_ergebnisse": sum(1 for x in ergebnisse if not x["stimmt"]),
           "bester": best}
    if best and best["gatter"] < 16:
        erg["urteil"] = f"KLEINERER SCHALTKREIS: {best['gatter']} Gatter, Prüfung an 64 Eingaben bestanden"
    elif not best:
        erg["urteil"] = "FEHLER: kein Ergebnis besteht die Prüfung"
    else:
        erg["urteil"] = "KEINE VERBESSERUNG"
    json.dump(erg, open(os.path.join(HIER, "ergebnis.json"), "w"), indent=1, ensure_ascii=False)
    melden(f"S6: fertig. {erg['urteil']}")


if __name__ == "__main__":
    main()
