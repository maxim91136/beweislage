"""Unabhaengiger Nachvollzug des Beweisentwurfs REGELN-E-X.md gegen den Code (s1.py, formel.py).
Aufruf: python3 -I nachvollzug.py <pfad-zum-repo>
"""
import sys, itertools, random, time
REPO = sys.argv[1]
sys.path.insert(0, REPO + "/labor/s1")
sys.path.insert(0, REPO + "/labor/s3")
import s1, formel
from pysat.solvers import Solver

NAMEN = {(0, 0, 1): "UND", (0, 1, 0): "j&~l", (1, 0, 0): "~j&l", (1, 1, 1): "ODER", (1, 1, 0): "XOR"}
random.seed(4122026)


# ---------- eigene Auswertung (unabhaengig von pruef.py) ----------
def werte(n, kette):
    """Wertetabellen aller Knoten als Zahlen mit 2^n Bit."""
    R = 1 << n
    tab = [sum(((t >> i) & 1) << t for t in range(R)) for i in range(n)]
    for j, l, o in kette:
        f = (0,) + tuple(o)
        tab.append(sum(f[2 * ((tab[j] >> t) & 1) + ((tab[l] >> t) & 1)] << t for t in range(R)))
    return tab


def eigenschaften(n, kette):
    """(N), (V), (Z), kein konstanter Knoten, keine doppelten Schluessel - direkt nachgerechnet."""
    tab = werte(n, kette)
    ziele = s1.summenbits(n)
    k = len(kette)
    N = all(tuple(o) in NAMEN and j < l < n + i for i, (j, l, o) in enumerate(kette))
    aus = [tab.index(z) if z in tab else None for z in ziele]
    Z = all(a is not None and a >= n for a in aus)
    benutzt = set(a for j, l, _ in kette for a in (j, l))
    zielknoten = set(i for i in range(n, n + k) if tab[i] in ziele)
    V = all(i in benutzt or i in zielknoten for i in range(n, n + k))
    konst = any(t == 0 or t == (1 << (1 << n)) - 1 for t in tab)
    doppelt = len(set((j, l, tuple(o)) for j, l, o in kette)) < k
    return dict(N=N, V=V, Z=Z, konstant=konst, doppelt=doppelt)


# ---------- Regeln des Textes, direkt auf der Kette ----------
def zahl(o):
    return 4 * o[0] + 2 * o[1] + o[2]          # Bitreihenfolge wie in _gleiches_paar (wird in Teil A geprueft)


def regel_R(n, kette):
    for i in range(len(kette) - 1):
        (j, l, o), (j2, l2, o2) = kette[i], kette[i + 1]
        if l2 == n + i:
            continue
        if (l2, j2) < (l, j) or ((l2, j2) == (l, j) and not zahl(o2) > zahl(o)):
            return False
    return True


def regel_S(n, kette):
    return kette[0][:2] == (0, 1)


def regel_E(n, kette):
    erst = {}
    for i, (j, l, _) in enumerate(kette):
        for a in (j, l):
            if a < n:
                erst.setdefault(a, i)
    return all(e in erst and erst[e] <= erst[e + 1] for e in range(n - 1) if e + 1 in erst)


def regel_X(n, kette):
    for e in range(n):
        nutzer = [g for g in kette if e in g[:2]]
        if len(nutzer) == 1 and tuple(nutzer[0][2]) != (1, 1, 0):
            return False
    return True


# ---------- Formel des Codes: erfuellt eine feste Kette alle Klauseln? ----------
def code_sagt_ja(n, kette, **kw):
    kl, o, s, a = formel.kodierung(n, len(kette), s1.summenbits(n), **kw)
    fest = []
    for i, (j, l, f) in enumerate(kette):
        fest.append(s[n + i, j, l])
        fest += [o[n + i, q] if f[q - 1] else -o[n + i, q] for q in (1, 2, 3)]
    with Solver(name="cadical153", bootstrap_with=kl) as L:
        return L.solve(assumptions=fest)


def grundformel(n, k):
    """Nur (N), (V), (Z) samt Rechenregeln: s1-Bausteine ohne _reihenfolge und ohne erstes Gatter."""
    ziele = s1.summenbits(n)
    R = 1 << n
    z = itertools.count(1)
    G = range(n, n + k)
    x = {(i, t): next(z) for i in G for t in range(1, R)}
    o = {(i, ab): next(z) for i in G for ab in (1, 2, 3)}
    s = {(i, j, l): next(z) for i in G for j in range(i) for l in range(j + 1, i)}
    a = {(m, i): next(z) for m in range(len(ziele)) for i in G}
    kl = []
    for i in G:
        kl.extend(s1._gatter(n, k, R, len(ziele), x, o, s, a, i))
    for m, zz in enumerate(ziele):
        kl.extend(s1._ziel(R, G, x, a, m, zz))
    return kl, o, s, a


def loesungen(n, k, hoechstens):
    """Ketten der Grundformel (verschieden in Paaren/Verknuepfungen)."""
    kl, o, s, a = grundformel(n, k)
    aus = []
    with Solver(name="cadical153", bootstrap_with=kl) as L:
        while len(aus) < hoechstens and L.solve():
            wahr = set(v for v in L.get_model() if v > 0)
            kette, sperre = [], []
            for i in range(n, n + k):
                (j, l), = [(j, l) for j in range(i) for l in range(j + 1, i) if s[i, j, l] in wahr]
                f = tuple(int(o[i, q] in wahr) for q in (1, 2, 3))
                kette.append((j, l, f))
                sperre.append(-s[i, j, l])
                sperre += [-o[i, q] if f[q - 1] else o[i, q] for q in (1, 2, 3)]
            aus.append(kette)
            L.add_clause(sperre)
    return aus


# ---------- Schritt 1: Auffuellen nach Lemma 1 ----------
def auffuellen(n, kette, wahl=None):
    kand = [i for i, g in enumerate(kette) if tuple(g[2]) != (1, 1, 0)]
    assert kand, "kein Nicht-XOR-Gatter"
    p = wahl if wahl is not None else random.choice(kand)
    j, l, f = kette[p]
    f = tuple(f)
    P = n + p
    if f in ((0, 0, 1), (0, 1, 0)):
        neu = (j, P, (0, 0, 1))                 # UND(p, a)
    elif f == (1, 0, 0):
        neu = (l, P, (0, 0, 1))                 # UND(p, b)
    else:
        neu = (j, P, (1, 1, 1))                 # ODER(p, a)
    um = lambda v: v + 1 if v >= P else v       # p -> p' = P+1, alles Spaetere rueckt eins weiter
    spaeter = [(um(a), um(b), g) for a, b, g in kette[p + 1:]]
    return kette[:p + 1] + [neu] + spaeter


# ---------- Schritt 3: kleinster Vertreter ----------
def kleinster(n, kette):
    k = len(kette)
    best = None
    for perm in itertools.permutations(range(n)):
        stapel = [(dict(enumerate(perm)), [], frozenset())]
        while stapel:
            name, folge, gesetzt = stapel.pop()
            if len(folge) == k:
                if best is None or folge < best:
                    best = folge
                continue
            bereit = []
            for i, (j, l, f) in enumerate(kette):
                if i in gesetzt or j not in name or l not in name:
                    continue
                a, b = name[j], name[l]
                g = tuple(f) if a < b else (f[1], f[0], f[2])       # vertauschte Argumente: Tabelle spiegeln
                bereit.append(((max(a, b), min(a, b), zahl(g)), i, g))
            m = min(b[0] for b in bereit)
            if best is not None and folge + [m] > best[:len(folge) + 1]:
                continue
            for key, i, _g in bereit:
                if key == m:                                        # bei Gleichstand alle Moeglichkeiten
                    nn = dict(name); nn[n + i] = n + len(folge)
                    stapel.append((nn, folge + [key], gesetzt | {i}))
    return [(j, l, ((z >> 2) & 1, (z >> 1) & 1, z & 1)) for l, j, z in best]


def teil_A():
    print("A. Abgleich der Klauseln")
    n, k = 3, 3
    kl, o, s, a = s1.kodierung(n, k, [])            # ohne Ziele: nur Gatterregeln
    erlaubt = set()
    with Solver(name="cadical153", bootstrap_with=[c for c in kl if c]) as L:
        for f in itertools.product((0, 1), repeat=3):
            if L.solve(assumptions=[o[n, q] if f[q - 1] else -o[n, q] for q in (1, 2, 3)]):
                erlaubt.add(f)
    print("  erlaubte Verknuepfungen (o1,o2,o3):", sorted(NAMEN.get(f, str(f)) for f in erlaubt), "| genau die fuenf:", erlaubt == set(NAMEN))
    # gleiches Paar bei Gatter 3 und 4 (beide (0,1)): welche Paare von Verknuepfungen sind erlaubt?
    kl = []
    oo = {(i, q): 10 * i + q for i in (3, 4) for q in (1, 2, 3)}
    ss = {(3, 0, 1): 100, (4, 0, 1): 101}
    kl = s1._gleiches_paar(oo, ss, 3, 0, 1)
    ok = True
    with Solver(name="cadical153", bootstrap_with=kl) as L:
        for f in NAMEN:
            for g in NAMEN:
                frei = L.solve(assumptions=[100, 101] + [oo[3, q] if f[q - 1] else -oo[3, q] for q in (1, 2, 3)] + [oo[4, q] if g[q - 1] else -oo[4, q] for q in (1, 2, 3)])
                ok &= frei == (zahl(g) > zahl(f))
    print("  _gleiches_paar erlaubt genau zahl(g_{i+1}) > zahl(g_i) mit zahl = 4*o1+2*o2+o3:", ok)
    print("  Reihenfolge der fuenf nach dieser Zahl:", [NAMEN[f] for f in sorted(NAMEN, key=zahl)], [zahl(f) for f in sorted(NAMEN, key=zahl)])


def teil_B():
    print("B. Satz empirisch: Formel mit allen Regeln, kleinstes k und darueber")
    for n, kmin in ((2, 2), (3, 5), (4, 9)):
        zeile = []
        for k in range(kmin - 1, kmin + 4):
            kl, o, s, a = formel.kodierung(n, k, s1.summenbits(n))
            with Solver(name="cadical153", bootstrap_with=kl) as L:
                zeile.append("k=%d:%s" % (k, "ja" if L.solve() else "nein"))
        print("  n=%d  " % n + "  ".join(zeile))


def teil_C():
    print("C. Konstruktion des Beweises nachgebaut: kleinste Kette -> auffuellen -> kleinster Vertreter -> Code-Formel")
    for n, kmin, anzahl, plus in ((2, 2, 10**6, 4), (3, 5, 10**6, 3), (4, 9, 60, 2)):
        ketten = loesungen(n, kmin, anzahl)
        st = dict(ketten=len(ketten), geprueft=0, voraus_ok=0, direkt_ok=0, code_ok=0, ohne_auffuellen_code_ok=0)
        t0 = time.time()
        for C in ketten:
            e = eigenschaften(n, C)
            assert e["N"] and e["V"] and e["Z"] and not e["konstant"] and not e["doppelt"], (C, e)
            K0 = kleinster(n, C)
            st["ohne_auffuellen_code_ok"] += code_sagt_ja(n, K0)
            D = C
            for _schritt in range(plus):
                D = auffuellen(n, D)
                e = eigenschaften(n, D)
                st["geprueft"] += 1
                st["voraus_ok"] += e["N"] and e["V"] and e["Z"] and not e["konstant"] and not e["doppelt"]
                K = kleinster(n, D)
                eK = eigenschaften(n, K)
                direkt = eK["N"] and eK["V"] and eK["Z"] and regel_R(n, K) and regel_S(n, K) and regel_E(n, K) and regel_X(n, K)
                st["direkt_ok"] += direkt
                st["code_ok"] += code_sagt_ja(n, K)
        print("  n=%d, k=%d..%d: %s  (%.0f s)" % (n, kmin, kmin + plus, st, time.time() - t0))


def teil_D():
    print("D. Gegenprobe: Schritt 3 allein aus den genannten Eigenschaften von D?")
    n = 3
    X, U, O = (1, 1, 0), (0, 0, 1), (1, 1, 1)
    # Volladdierer, aber x0^x1 zweimal gebaut (Knoten 3 und 4), beide verwendet
    kette = [(0, 1, X), (0, 1, X), (2, 3, X), (0, 1, U), (2, 4, U), (6, 7, O)]
    e = eigenschaften(n, kette)
    print("  Kette mit doppeltem Gatter:", e)
    K = kleinster(n, kette)
    print("  kleinster Vertreter:", [(j, l, NAMEN[f]) for j, l, f in K])
    print("  (R) nach Text:", regel_R(n, K), "| (S):", regel_S(n, K), "| (E):", regel_E(n, K), "| (X):", regel_X(n, K), "| Code-Formel erfuellt:", code_sagt_ja(n, K))
    # irgendein Vertreter der Klasse, der die Formel erfuellt?
    gut = False
    for perm in itertools.permutations(range(n)):
        for ordn in itertools.permutations(range(len(kette))):
            name = dict(enumerate(perm)); neu = []; geht = True
            for pos, i in enumerate(ordn):
                j, l, f = kette[i]
                if j not in name or l not in name:
                    geht = False; break
                a, b = name[j], name[l]
                neu.append((min(a, b), max(a, b), f if a < b else (f[1], f[0], f[2])))
                name[n + i] = n + pos
            if geht and regel_R(n, neu):
                gut = True
    print("  irgendein Vertreter dieser Klasse mit (R):", gut)


if __name__ == "__main__":
    teil_A(); teil_B(); teil_D(); teil_C()
