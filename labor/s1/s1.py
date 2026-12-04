"""Experiment S1: kleinste Schaltkreise für die Zählfunktion SUM_n, n = 3, 4, 5.

Festlegung: REGELN.md, Abschnitt 8, Version 1.8. Aufruf: python3 s1.py
"""
import itertools, json, multiprocessing, sys, time, platform
import pysat
from pysat.solvers import Solver
import pruef

ZEITGRENZE = 9 * 60
LOESER = ["cadical153", "glucose4"]


def _lit(n, x, i, t, wert):
    """Wert von Knoten i in Zeile t als Literal; True/False, wenn er feststeht (Eingang oder Zeile 0)."""
    if i < n:
        return ((t >> i) & 1) == wert
    if t == 0:
        return wert == 0
    return x[i, t] if wert else -x[i, t]


def _rechnen(n, R, x, o, s, i, j, l):
    """Gatter i verknüpft j und l: Wert in jeder Zeile folgt aus den Eingangswerten und der Verknüpfung o."""
    kl = []
    for t in range(1, R):
        for wa in (0, 1):
            for wb in (0, 1):
                la, lb = _lit(n, x, j, t, wa), _lit(n, x, l, t, wb)
                if la is False or lb is False:
                    continue
                vor = [-s[i, j, l]] + [-v for v in (la, lb) if v is not True]
                ab = 2 * wa + wb
                if ab == 0:
                    kl.append(vor + [-x[i, t]])
                else:
                    kl.append(vor + [-o[i, ab], x[i, t]])
                    kl.append(vor + [o[i, ab], -x[i, t]])
    return kl


def _gatter(n, k, R, anzahl_ziele, x, o, s, a, i):
    """Alles zu Gatter i: genau ein Eingangspaar, echte Verknüpfung, Rechenregeln, wird verwendet."""
    wahl = [s[i, j, l] for j in range(i) for l in range(j + 1, i)]
    kl = [wahl]
    kl.extend([-p, -q] for p, q in itertools.combinations(wahl, 2))
    kl.append([o[i, 1], o[i, 2], o[i, 3]])                              # nicht konstant 0
    kl.append([o[i, 1], -o[i, 2], -o[i, 3]])                            # nicht nur der erste Eingang
    kl.append([-o[i, 1], o[i, 2], -o[i, 3]])                            # nicht nur der zweite Eingang
    for j in range(i):
        for l in range(j + 1, i):
            kl.extend(_rechnen(n, R, x, o, s, i, j, l))
    # jedes Gatter wird später verwendet oder ist ein Ausgang
    kl.append([s[m, j, l] for m in range(i + 1, n + k) for j in range(m) for l in range(j + 1, m) if i in (j, l)] + [a[m, i] for m in range(anzahl_ziele)])
    return kl


def _gleiches_paar(o, s, i, j, l):
    """Gleiches Eingangspaar bei i und i+1: Verknüpfung von i (als Zahl aus drei Bits) muss kleiner sein."""
    kl = []
    beide = [-s[i, j, l], -s[i + 1, j, l]]
    for b1 in range(8):
        for b2 in range(8):
            if b2 <= b1:
                kl.append(beide + [(-o[i, q] if (b1 >> (3 - q)) & 1 else o[i, q]) for q in (1, 2, 3)] + [(-o[i + 1, q] if (b2 >> (3 - q)) & 1 else o[i + 1, q]) for q in (1, 2, 3)])
    return kl


def _reihenfolge(o, s, i):
    """Verwendet Gatter i+1 das Gatter i nicht, dann muss sein Eingangspaar (größerer Knoten zuerst
    verglichen) später kommen, bei gleichem Paar die Verknüpfung. Jede Kette ohne zwei Gatter mit gleichem
    Paar und gleicher Verknüpfung lässt sich so umordnen (siehe labor/beweise/REGELN-E-X.md, Invariante D)."""
    kl = []
    for j in range(i):
        for l in range(j + 1, i):
            for j2 in range(i):
                for l2 in range(j2 + 1, i):                 # i+1 verwendet i nicht: beide Eingänge < i
                    if (l2, j2) < (l, j):
                        kl.append([-s[i, j, l], -s[i + 1, j2, l2]])
                    elif (l2, j2) == (l, j):
                        kl.extend(_gleiches_paar(o, s, i, j, l))
    return kl


def _ziel(R, G, x, a, m, z):
    """Ausgang m liegt an genau einem Gatter, und dieses Gatter hat die Wertetabelle z."""
    kl = [[a[m, i] for i in G]]
    kl.extend([-a[m, p], -a[m, q]] for p, q in itertools.combinations(G, 2))
    for i in G:
        for t in range(1, R):
            kl.append([-a[m, i], x[i, t] if (z >> t) & 1 else -x[i, t]])
    return kl


def kodierung(n, k, ziele, symmetrisch=True):
    """Erfüllbar genau dann, wenn eine normale Kette mit k Gattern über n Eingängen alle Zielfunktionen als Gatter enthält.
    ziele: Wertetabellen als Zahlen mit 2^n Bit, alle normal (Wert 0 bei lauter Nullen)."""
    R = 1 << n
    if any(z & 1 for z in ziele):
        raise ValueError("Zielfunktionen müssen normal sein")
    zaehler = itertools.count(1)
    G = range(n, n + k)
    x = {(i, t): next(zaehler) for i in G for t in range(1, R)}          # Zeile 0 ist bei normalen Ketten immer 0
    o = {(i, ab): next(zaehler) for i in G for ab in (1, 2, 3)}
    s = {(i, j, l): next(zaehler) for i in G for j in range(i) for l in range(j + 1, i)}
    a = {(m, i): next(zaehler) for m in range(len(ziele)) for i in G}     # Ausgang m liegt an Gatter i
    kl = []
    for i in G:
        kl.extend(_gatter(n, k, R, len(ziele), x, o, s, a, i))
    if symmetrisch:
        # Die Zielfunktionen ändern sich nicht, wenn man Eingänge vertauscht. Das erste Gatter kann nur
        # zwei Eingänge verknüpfen; ohne Verlust sind es die Eingänge 0 und 1.
        kl.append([s[n, 0, 1]])
    for i in list(G)[:-1]:
        kl.extend(_reihenfolge(o, s, i))
    for m, z in enumerate(ziele):
        kl.extend(_ziel(R, G, x, a, m, z))
    return kl, o, s, a


def _loese(n, k, ziele, name, kanal):
    kl, o, s, a = kodierung(n, k, ziele)
    with Solver(name=name, bootstrap_with=kl) as loeser:
        if not loeser.solve():
            kanal.put(("nein",)); return
        wahr = set(v for v in loeser.get_model() if v > 0)
    kreis = []
    for i in range(n, n + k):
        (j, l), = [(j, l) for j in range(i) for l in range(j + 1, i) if s[i, j, l] in wahr]
        kreis.append((j, l, [0] + [int(o[i, ab] in wahr) for ab in (1, 2, 3)]))
    aus = [next(i for i in range(n, n + k) if a[m, i] in wahr) for m in range(len(ziele))]
    kanal.put(("ja", kreis, aus))


def frage(n, k, ziele, name):
    """Gibt ('ja', Schaltkreis, Ausgänge), ('nein',) oder ('offen',) zurück, dazu die Zeit.
    Der Löser läuft in einem eigenen Prozess, der an der Zeitgrenze beendet wird."""
    kanal = multiprocessing.Queue()
    p = multiprocessing.Process(target=_loese, args=(n, k, ziele, name, kanal))
    t0 = time.time(); p.start()
    try:
        antwort = kanal.get(timeout=ZEITGRENZE)
    except Exception:
        antwort = ("offen",)
    p.terminate(); p.join()
    return antwort, time.time() - t0


def summenbits(n):
    bits = n.bit_length()
    return [sum(((bin(t).count("1") >> b) & 1) << t for t in range(1 << n)) for b in range(bits)]


if __name__ == "__main__":
    plan = {3: 5, 4: 9, 5: 11}
    if len(sys.argv) > 1:
        plan = {int(sys.argv[1]): int(sys.argv[2])}
    ergebnisse = []
    for n, wert in plan.items():
        ziele = summenbits(n)
        zeile = {"n": n, "literatur": wert}
        (oben, dauer) = frage(n, wert, ziele, LOESER[0])
        zeile["schaltkreis_mit"] = wert; zeile["gefunden"] = oben[0]; zeile["sekunden_suche"] = round(dauer, 1)
        if oben[0] == "ja":
            zeile["nachgerechnet"] = pruef.summe_stimmt(n, oben[1], oben[2]); zeile["schaltkreis"] = oben[1]; zeile["ausgaenge"] = oben[2]
        unten = []
        for name in LOESER:
            (antw, dauer) = frage(n, wert - 1, ziele, name)
            unten.append({"loeser": name, "antwort": antw[0], "sekunden": round(dauer, 1)})
            if antw[0] == "ja":
                zeile["kleiner"] = {"schaltkreis": antw[1], "ausgaenge": antw[2], "nachgerechnet": pruef.summe_stimmt(n, antw[1], antw[2])}
        zeile["mit_einem_weniger"] = unten
        ergebnisse.append(zeile)
        print(json.dumps({k: v for k, v in zeile.items() if k not in ("schaltkreis",)}), flush=True)
    if len(sys.argv) == 1:
        json.dump({"experiment": "S1", "regelversion": "1.8", "zeitgrenze_sekunden": ZEITGRENZE, "pysat": pysat.__version__, "python": platform.python_version(), "sprossen": ergebnisse}, open("ergebnis.json", "w"), indent=1)
