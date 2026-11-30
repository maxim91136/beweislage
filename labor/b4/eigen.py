"""Eigene Bausteine für Experiment B4, ohne PARI: Tate-Algorithmus, reelle Periode, Torsion.

Kurve: [a1, a2, a3, a4, a6] für y^2 + a1 xy + a3 y = x^3 + a2 x^2 + a4 x + a6, ganze Zahlen.
"""
from fractions import Fraction
from math import isqrt
import mpmath
from sympy import factorint

mpmath.mp.dps = 30


def invarianten(k):
    a1, a2, a3, a4, a6 = k
    b2 = a1 * a1 + 4 * a2
    b4 = a1 * a3 + 2 * a4
    b6 = a3 * a3 + 4 * a6
    b8 = a1 * a1 * a6 - a1 * a3 * a4 + 4 * a2 * a6 + a2 * a3 * a3 - a4 * a4
    c4 = b2 * b2 - 24 * b4
    c6 = -b2 ** 3 + 36 * b2 * b4 - 216 * b6
    disk = -b2 * b2 * b8 - 8 * b4 ** 3 - 27 * b6 * b6 + 9 * b2 * b4 * b6
    return b2, b4, b6, b8, c4, c6, disk


def _wechsel(k, r, s, t):
    """Koordinatenwechsel x -> x + r, y -> y + s x + t."""
    a1, a2, a3, a4, a6 = k
    a6 += r * (a4 + r * (a2 + r)) - t * (a3 + r * a1 + t)
    a4 += -s * a3 + 2 * r * a2 - (t + r * s) * a1 + 3 * r * r - 2 * s * t
    a3 += r * a1 + 2 * t
    a2 += -s * a1 + 3 * r - s * s
    a1 += 2 * s
    return [a1, a2, a3, a4, a6]


def _hat_wurzel(koeff, p):
    """Hat das Polynom (Koeffizienten von der höchsten Potenz abwärts) eine Nullstelle modulo p?"""
    return _zahl_wurzeln(koeff, p) > 0


def _polmul(f, g, m, p):
    """Produkt zweier Polynome (niedrigste Potenz zuerst) modulo dem normierten Polynom m und modulo p."""
    r = [0] * (len(f) + len(g) - 1)
    for i, x in enumerate(f):
        for j, y in enumerate(g):
            r[i + j] = (r[i + j] + x * y) % p
    d = len(m) - 1
    for i in range(len(r) - 1, d - 1, -1):
        c = r[i]
        if c:
            for j in range(d + 1):
                r[i - d + j] = (r[i - d + j] - c * m[j]) % p
    return (r + [0] * d)[:d]


def _zahl_wurzeln(koeff, p):
    """Zahl der verschiedenen Nullstellen modulo p. Kleine p: durchzählen. Große p: ggT mit x^p - x."""
    koeff = [c % p for c in koeff]
    while koeff and koeff[0] == 0:
        koeff = koeff[1:]
    if len(koeff) <= 1:
        return 0 if koeff else p
    if p < 2000:
        n = 0
        for x in range(p):
            w = 0
            for c in koeff:
                w = (w * x + c) % p
            n += w == 0
        return n
    lead = pow(koeff[0], -1, p)
    m = [(c * lead) % p for c in reversed(koeff)]       # normiert, niedrigste Potenz zuerst
    d = len(m) - 1
    if d == 1:
        return 1
    basis = ([0, 1] + [0] * d)[:d]; erg = ([1] + [0] * d)[:d]; e = p
    while e:                                           # x^p modulo m
        if e & 1:
            erg = _polmul(erg, basis, m, p)
        basis = _polmul(basis, basis, m, p); e >>= 1
    g = erg[:]; g[1] = (g[1] - 1) % p                  # x^p - x
    f = m[:]
    while any(g):                                      # ggT(f, g)
        while g and g[-1] == 0: g.pop()
        while len(f) >= len(g):
            c = f[-1] * pow(g[-1], -1, p) % p; v = len(f) - len(g)
            for i, y in enumerate(g):
                f[i + v] = (f[i + v] - c * y) % p
            f.pop()
            while f and f[-1] == 0: f.pop()
            if not f: break
        f, g = g, (f if f else [0])
    return len(f) - 1


def _ord(n, p):
    e = 0
    while n % p == 0:
        n //= p; e += 1
    return e


def _inv(x, p):
    return pow(x % p, -1, p)


def _erster_wechsel(k, p, b2, b4, b6, c4, c6):
    """Verschiebung (r, t), die den singulären Punkt modulo p in den Ursprung legt."""
    if p == 2:
        if b2 % 2 == 0:
            r = k[3] % 2; t = (r * (1 + k[1] + k[3]) + k[4]) % 2
        else:
            r = k[2] % 2; t = (r + k[3]) % 2
    elif p == 3:
        r = (-b6) % 3 if b2 % 3 == 0 else (-b2 * b4) % 3
        t = (k[0] * r + k[2]) % 3
    else:
        r = (-_inv(12, p) * b2) % p if c4 % p == 0 else (-_inv(12 * c4, p) * (c6 + b2 * c4)) % p
        t = (-_inv(2, p) * (k[0] * r + k[2])) % p
    return r, t


def _typ_im_stern(k, p, n, b, c, d, x):
    """Doppelte Nullstelle des Hilfspolynoms: Typ Im*."""
    if p == 2:
        r = c
    elif p == 3:
        r = b * c
    else:
        r = (b * c - 9 * d) * _inv(2 * x, p)
    k = _wechsel(k, p * (r % p), 0, 0)
    m, mx, my, cp = 1, p * p, p * p, 0
    while cp == 0:
        a1, a2, a3, a4, a6 = k
        xa2 = a2 // p; xa3 = a3 // my; xa4 = a4 // (p * mx); xa6 = a6 // (mx * my)
        if (xa3 * xa3 + 4 * xa6) % p != 0:
            cp = 4 if _hat_wurzel([1, xa3, -xa6], p) else 2
        else:
            t = my * xa6 if p == 2 else my * ((-xa3 * _inv(2, p)) % p)
            k = _wechsel(k, 0, 0, t)
            my *= p; m += 1
            a1, a2, a3, a4, a6 = k
            xa2 = a2 // p; xa3 = a3 // my; xa4 = a4 // (p * mx); xa6 = a6 // (mx * my)
            if (xa4 * xa4 - 4 * xa2 * xa6) % p != 0:
                cp = 4 if _hat_wurzel([xa2, xa4, xa6], p) else 2
            else:
                r = mx * ((xa6 * xa2) % 2) if p == 2 else mx * ((-xa4 * _inv(2 * xa2, p)) % p)
                k = _wechsel(k, r, 0, 0)
                mx *= p; m += 1
    return f"I{m}*", n - m - 4, cp


def _dreifache_nullstelle(k, p, n, b, d):
    """Dreifache Nullstelle des Hilfspolynoms: Typen IV*, III*, II*."""
    if p == 2:
        rp = b
    elif p == 3:
        rp = -d
    else:
        rp = -b * _inv(3, p)
    k = _wechsel(k, p * (rp % p), 0, 0)
    a1, a2, a3, a4, a6 = k
    x3 = a3 // (p * p); x6 = a6 // p ** 4
    if (x3 * x3 + 4 * x6) % p != 0:
        return "IV*", n - 6, (3 if _hat_wurzel([1, x3, -x6], p) else 1)
    t = x6 if p == 2 else x3 * _inv(2, p)
    k = _wechsel(k, 0, 0, -p * p * (t % p))
    a1, a2, a3, a4, a6 = k
    if a4 % p ** 4 != 0:
        return "III*", n - 7, 2
    if a6 % p ** 6 != 0:
        return "II*", n - 8, 1
    raise ValueError("Kurve ist bei p nicht minimal")


def _ab_stern(k, p, n):
    """Ab Schritt 6 des Verfahrens: Typen I0*, Im*, IV*, III*, II*."""
    a1, a2, a3, a4, a6 = k
    if p == 2:
        s = a2 % 2; t = 2 * ((a6 // 4) % 2)
    else:
        s = -a1 * _inv(2, p); t = -a3 * _inv(2, p)   # bewusst nicht modulo p gekürzt: so wird a3 durch p^2 teilbar
    k = _wechsel(k, 0, s, t)
    a1, a2, a3, a4, a6 = k
    b = a2 // p; c = a4 // (p * p); d = a6 // p ** 3
    w = 27 * d * d - b * b * c * c + 4 * b ** 3 * d - 18 * b * c * d + 4 * c ** 3
    x = 3 * c - b * b
    if w % p != 0:
        return "I0*", n - 4, 1 + _zahl_wurzeln([1, b, c, d], p)
    if x % p != 0:
        return _typ_im_stern(k, p, n, b, c, d, x)
    return _dreifache_nullstelle(k, p, n, b, d)


def tate(kurve, p):
    """Gibt (Typ, Exponent des Führers, Tamagawa-Zahl) bei der Primzahl p zurück. Kurve muss bei p minimal sein."""
    k = list(kurve)
    b2, b4, b6, b8, c4, c6, disk = invarianten(k)
    n = _ord(disk, p)
    if n == 0:
        return "I0", 0, 1
    r, t = _erster_wechsel(k, p, b2, b4, b6, c4, c6)
    k = _wechsel(k, r, 0, t)
    a1, a2, a3, a4, a6 = k
    b2, b4, b6, b8, c4, c6, disk = invarianten(k)
    if c4 % p != 0:                                   # multiplikativ
        zerfallend = _hat_wurzel([1, a1, -a2], p)
        return f"I{n}", 1, (n if zerfallend else (2 if n % 2 == 0 else 1))
    if a6 % (p * p) != 0:
        return "II", n, 1
    if b8 % p ** 3 != 0:
        return "III", n - 1, 2
    if b6 % p ** 3 != 0:
        return "IV", n - 2, (3 if _hat_wurzel([1, a3 // p, -(a6 // (p * p))], p) else 1)
    return _ab_stern(k, p, n)


def fuehrer_und_tamagawa(kurve):
    disk = invarianten(kurve)[6]
    N, c = 1, 1
    for p in factorint(abs(disk)):
        _, f, cp = tate(kurve, p)
        N *= p ** f; c *= cp
    return N, c


def periode(kurve):
    """Reelle Periode mal Zahl der reellen Komponenten, über das arithmetisch-geometrische Mittel."""
    b2, b4, b6, _, _, _, disk = invarianten(kurve)
    wurzeln = mpmath.polyroots([4, b2, 2 * b4, b6], maxsteps=500, extraprec=200)
    if disk > 0:                                       # drei reelle Nullstellen e1 > e2 > e3, zwei Komponenten
        e3, e2, e1 = sorted(w.real for w in wurzeln)
        return 2 * mpmath.pi / mpmath.agm(mpmath.sqrt(e1 - e3), mpmath.sqrt(e1 - e2))
    e1 = min(wurzeln, key=lambda w: abs(w.imag)).real   # eine reelle Nullstelle, eine Komponente
    e2 = max(wurzeln, key=lambda w: w.imag)
    A = e1 - e2.real
    z = mpmath.sqrt(A * A + e2.imag ** 2)
    return mpmath.pi / mpmath.agm(mpmath.sqrt(z), mpmath.sqrt((z + A) / 2))


def periode_integral(kurve):
    """Dieselbe Größe durch numerische Integration. Nur zur Gegenprobe der Formel oben."""
    b2, b4, b6, _, _, _, disk = invarianten(kurve)
    wurzeln = mpmath.polyroots([4, b2, 2 * b4, b6], maxsteps=500, extraprec=200)
    e1 = max(w.real for w in wurzeln if abs(w.imag) < mpmath.mpf(10) ** -20)
    P = mpmath.mpf(b2) / 4 + e1
    Q = mpmath.mpf(b4) / 2 + e1 * P
    f = lambda u: 1 / mpmath.sqrt((e1 + u * u) ** 2 + P * (e1 + u * u) + Q)
    return 2 * mpmath.quad(f, mpmath.linspace(0, 4, 41) + [8, 16, 64, 256, mpmath.inf]) * (2 if disk > 0 else 1)


def _addiere(P, Qp, A):
    """Gruppengesetz auf y^2 = x^3 + A x + B mit Brüchen; None ist der Punkt im Unendlichen."""
    if P is None: return Qp
    if Qp is None: return P
    x1, y1 = P; x2, y2 = Qp
    if x1 == x2:
        if y1 + y2 == 0: return None
        l = (3 * x1 * x1 + A) / (2 * y1)
    else:
        l = (y2 - y1) / (x2 - x1)
    x3 = l * l - x1 - x2
    return x3, l * (x1 - x3) - y1


def torsion(kurve):
    """Ordnung der rationalen Torsionsgruppe nach Lutz und Nagell auf y^2 = x^3 - 27 c4 x - 54 c6."""
    _, _, _, _, c4, c6, _ = invarianten(kurve)
    A, B = -27 * c4, -54 * c6
    D = 4 * A ** 3 + 27 * B * B
    kandidaten = {0}
    teiler = [1]
    for p, e in factorint(abs(D)).items():
        teiler = [t * p ** i for t in teiler for i in range(e // 2 + 1)]
    kandidaten.update(teiler)
    punkte = 1
    for y in kandidaten:
        ziel = y * y - B                               # x^3 + A x = ziel
        xs = set()
        if ziel == 0:
            xs.add(0)
            if -A >= 0 and isqrt(-A) ** 2 == -A:
                xs.update({isqrt(-A), -isqrt(-A)})
        else:
            for w in mpmath.polyroots([1, 0, A, -ziel], maxsteps=200, extraprec=80):
                if abs(w.imag) < 1e-9:
                    for x in (int(mpmath.nint(w.real)) + d for d in (-1, 0, 1)):
                        if x ** 3 + A * x == ziel:
                            xs.add(x)
        for x in xs:
            for yy in ({y, -y}):
                P0 = (Fraction(x), Fraction(yy)); Pn = P0; endlich = False
                for _ in range(12):                    # Mazur: Ordnung höchstens 12
                    Pn = _addiere(Pn, P0, A)
                    if Pn is None:
                        endlich = True; break
                    if Pn[0].denominator != 1:
                        break
                punkte += endlich
    return punkte


def faktor_c(kurve):
    N, tam = fuehrer_und_tamagawa(kurve)
    T = torsion(kurve)
    return N, tam, T, periode(kurve) * tam / (T * T)
