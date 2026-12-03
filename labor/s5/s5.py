"""S5: die Frage aus S3K ganz ohne selbst hergeleitete Regeln. Weder Regel E noch Regel X; jedes "geht nicht"
mit Beweisprotokoll, geprüft von drat-trim.

Festlegung: REGELN.md, Experiment S5. Aufruf (Rechner mit drat-trim):

    python3 s5.py                     # der ganze Lauf, sechs Bits mit 12 Gattern
    python3 s5.py --n 4 --k 8         # kleine Frage zum Testen (SUM_4 braucht 9 Gatter, also "geht nicht")

Das Programm ist s3k.py mit zwei Änderungen, sonst unverändert (Zerlegung, Zeitgrenzen, Prüfung, Fortsetzen):
- Die Formel wird mit regel_e=False und regel_x=False gebaut, also genau die Formel aus S1.
- Die Zerlegung in Teilfragen lässt Regel E weg (s3.kinder ohne die Zeile für Regel E). Die Zerlegung bestimmt
  nur, wie die Arbeit aufgeteilt wird; vollständig ist sie wegen der Restfragen in jedem Fall.
Stand und Zusammenfassung liegen in labor/s5.
"""
import argparse, json, multiprocessing, os, sys

HIER = os.path.dirname(os.path.abspath(__file__))
for d in ("s3k", "s3", "s1"):
    sys.path.insert(0, os.path.join(HIER, "..", d))
import s3, s3k


def formel_mit(n, k, fest, verboten):
    import formel, s1
    kl, o, s, a = formel.kodierung(n, k, s1.summenbits(n), regel_e=False, regel_x=False)
    return kl + [[s[tuple(w)]] for w in fest] + [[-s[tuple(w)]] for w in verboten], o, s, a


def kinder(n, fest):
    """Wie s3.kinder, aber ohne Regel E: nur die Reihenfolge-Regel aus S1."""
    kette = [(n, 0, 1)] + [tuple(w) for w in fest]
    i = n + len(kette)
    vor = kette[-1]
    return [(i, j, l) for j in range(i) for l in range(j + 1, i)
            if not (j != i - 1 and l != i - 1 and (l, j) < (vor[2], vor[1]))]


def einsetzen():
    """Die beiden Änderungen in die Programme aus S3K und S3 einsetzen (vor dem Start der Arbeiter)."""
    s3k.formel_mit = formel_mit
    s3.kinder = kinder


if __name__ == "__main__":
    multiprocessing.set_start_method("fork")   # die Kindprozesse erben die eingesetzte Formel
    einsetzen()
    p = argparse.ArgumentParser()
    p.add_argument("--n", type=int, default=6); p.add_argument("--k", type=int, default=12)
    p.add_argument("--kerne", type=int, default=max(1, (os.cpu_count() or 2) - 1))
    p.add_argument("--grenze", type=int, default=600)
    p.add_argument("--pruefgrenze", type=int, default=20000)
    p.add_argument("--drat", default=os.path.expanduser("~/drat-trim/drat-trim"))
    a = p.parse_args()
    if not os.path.isfile(a.drat):
        sys.exit("drat-trim nicht gefunden unter %s (Pfad mit --drat angeben)" % a.drat)
    print("S5: %d Bits mit %d Gattern, ohne Regel E und ohne Regel X, jedes 'geht nicht' mit geprüftem Beweis. "
          "%d Teilfragen gleichzeitig." % (a.n, a.k, a.kerne))
    print("Abbrechen mit Ctrl+C ist jederzeit möglich; derselbe Aufruf setzt später fort.\n", flush=True)
    erg = s3k.lauf(a.n, a.k, a.kerne, a.grenze, a.drat, a.pruefgrenze, os.path.join(HIER, "stand-n%d-k%d.jsonl" % (a.n, a.k)))
    erg.update(experiment="S5", regeln="S1 (ohne Regel E und ohne Regel X)")   # lauf() aus s3k.py beschriftet fest mit S3K
    json.dump(erg, open(os.path.join(HIER, "zusammenfassung-n%d-k%d.json" % (a.n, a.k)), "w"), indent=1, ensure_ascii=False)
    print("=" * 60)
    print(json.dumps({x: v for x, v in erg.items() if x != "schaltkreis"}, indent=1, ensure_ascii=False))
    print("Urteil: " + erg["urteil"])
