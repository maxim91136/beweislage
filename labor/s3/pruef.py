"""Prüfprogramm für S1, getrennt vom Suchprogramm. Rechnet einen Schaltkreis mit n Eingängen auf allen 2^n Eingaben nach.
Schaltkreis: Liste von Gattern (j, l, [w00, w01, w10, w11]); Knoten 0..n-1 sind Eingänge. ausgaenge: Knotennummern, Bit 0 zuerst."""

def summe_stimmt(n, schaltkreis, ausgaenge):
    for zeile in range(1 << n):
        w = [(zeile >> i) & 1 for i in range(n)]
        for j, l, t in schaltkreis:
            if not (0 <= j < l < len(w)):
                return False
            w.append(t[2 * w[j] + w[l]])
        if sum(w[a] << b for b, a in enumerate(ausgaenge)) != bin(zeile).count("1"):
            return False
    return True
