"""Prüfprogramm für Experiment P1. Getrennt vom Suchprogramm geschrieben.

Rechnet einen Schaltkreis auf allen 16 Eingaben nach. Kennt weder den SAT-Löser noch die Kodierung.
Ein Schaltkreis ist eine Liste von Gattern (j, l, w): Gatter verknüpft die Knoten j und l,
w ist die Wertetabelle der Verknüpfung als Liste [w00, w01, w10, w11] (erstes Bit: Wert von j).
Knoten 0 bis 3 sind die Eingänge, danach folgen die Gatter in ihrer Reihenfolge.
"""

def wertetabelle(schaltkreis):
    """Gibt die Wertetabelle des letzten Gatters als Zahl mit 16 Bit zurück."""
    ergebnis = 0
    for zeile in range(16):
        werte = [(zeile >> i) & 1 for i in range(4)]
        for j, l, w in schaltkreis:
            if not (0 <= j < l < len(werte)):
                raise ValueError("Gatter greift auf einen ungültigen Knoten zu")
            werte.append(w[2 * werte[j] + werte[l]])
        ergebnis |= werte[-1] << zeile
    return ergebnis


def stimmt(schaltkreis, funktion):
    return len(schaltkreis) > 0 and wertetabelle(schaltkreis) == funktion
