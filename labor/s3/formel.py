"""Verfeinerte Formel für Zählfunktionen (Vorarbeit zu S3). Baut auf labor/s1/s1.py auf und fügt zwei Regeln hinzu,
die nur für Ziele gelten, die sich beim Vertauschen der Eingänge nicht ändern und deren erstes Bit die Parität ist.

Regel E (Eingänge der Reihe nach): Eingang i+1 wird frühestens in dem Gatter zum ersten Mal verwendet, in dem auch
Eingang i schon verwendet wurde. Begründung: Unter allen Ketten, die aus einer gegebenen durch Umbenennen der Eingänge
und Umordnen unabhängiger Gatter entstehen, nehme man die mit der kleinsten Folge von Schlüsseln (größerer Knoten,
kleinerer Knoten, Verknüpfung). Sie erfüllt die Reihenfolge-Regel aus S1, sonst ließe sie sich durch Tauschen zweier
Nachbarn verkleinern. Sie erfüllt auch Regel E: Würde ein Eingang b vor einem kleineren Eingang a zum ersten Mal
verwendet, dann machte das Vertauschen der Namen a und b den Schlüssel an dieser Stelle kleiner und ließe alle
früheren unverändert.

Regel X (einzige Verwendung nur über entweder-oder): Speist ein Eingang genau ein Gatter, dann ist dieses Gatter ein
entweder-oder. Begründung: Sonst gäbe es eine Belegung der übrigen Eingänge, bei der das Gatter den Eingang verschluckt;
dann hinge kein Ausgang mehr von ihm ab, die Parität tut das aber immer. Gilt für Ketten ohne überflüssige Gatter.
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "s1"))
import s1


def kodierung(n, k, ziele, regel_e=True, regel_x=True):
    kl, o, s, a = s1.kodierung(n, k, ziele, symmetrisch=True)
    G = range(n, n + k)
    nutzt = lambda p, e: [s[p, j, l] for j in range(p) for l in range(j + 1, p) if e in (j, l)]
    if regel_e:
        for e in range(n - 1):
            for p in G:
                frueher = [v for q in range(n, p + 1) for v in nutzt(q, e)]
                for v in nutzt(p, e + 1):
                    kl.append([-v] + frueher)
    if regel_x:
        for e in range(n):
            for p in G:
                andere = [v for q in G if q != p for v in nutzt(q, e)]
                for v in nutzt(p, e):
                    kl.append([-v, o[p, 1]] + andere)
                    kl.append([-v, o[p, 2]] + andere)
                    kl.append([-v, -o[p, 3]] + andere)
    return kl, o, s, a
