/* Experiment P4: kleinste Schaltkreise aller Funktionen mit vier Eingängen, erschöpfende Suche ohne SAT-Löser.
   Festlegung: REGELN.md, Abschnitt 8, Version 1.5.
   Übersetzen: gcc -O2 -o p4 p4.c     Aufruf: ./p4 [größte Gatterzahl, Vorgabe 6]            */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

static unsigned char kosten[65536];      /* kleinste bekannte Gatterzahl je Funktion, 255 = nicht erreicht */
static unsigned short knoten[16];        /* Wertetabellen: 4 Eingänge, dann die Gatter der aktuellen Kette */
static int links[16], rechts[16];        /* welche Knoten ein Gatter verknüpft */
static int tiefe_max;
static unsigned long long ketten;

static void suche(int n)                 /* n = Zahl der Knoten bisher; Gatter bisher = n - 4 */
{
    int g = n - 4;                       /* Nummer des neuen Gatters, ab 0 */
    for (int l = 1; l < n; l++) {
        for (int j = 0; j < l; j++) {
            unsigned short a = knoten[j], b = knoten[l];
            unsigned short w[5] = { a & b, a & (unsigned short)~b, (unsigned short)~a & b, a | b, a ^ b };
            for (int o = 0; o < 5; o++) {
                unsigned short v = w[o];
                if (v == 0) continue;
                int doppelt = 0;
                for (int i = 0; i < n; i++) if (knoten[i] == v) { doppelt = 1; break; }
                if (doppelt) continue;
                /* Reihenfolge: verwendet das neue Gatter das vorige nicht, muss sein Wert größer sein */
                if (g > 0 && j != n - 1 && l != n - 1 && v < knoten[n - 1]) continue;
                ketten++;
                if (kosten[v] > g + 1) kosten[v] = (unsigned char)(g + 1);
                if (g + 1 < tiefe_max) {
                    knoten[n] = v; links[n] = j; rechts[n] = l;
                    suche(n + 1);
                }
            }
        }
    }
}

int main(int argc, char **argv)
{
    tiefe_max = argc > 1 ? atoi(argv[1]) : 6;
    memset(kosten, 255, sizeof kosten);
    knoten[0] = 0xAAAA; knoten[1] = 0xCCCC; knoten[2] = 0xF0F0; knoten[3] = 0xFF00;
    kosten[0] = 0;
    for (int i = 0; i < 4; i++) kosten[knoten[i]] = 0;
    clock_t t = clock();
    suche(4);
    long zahl[9] = {0}, offen = 0;
    for (int f = 0; f < 65536; f += 2) {             /* normale Funktionen; die Verneinung kostet gleich viel */
        if (kosten[f] == 255) offen += 2; else zahl[kosten[f]] += 2;
    }
    printf("{\"experiment\": \"P4\", \"regelversion\": \"1.5\", \"groesste_gatterzahl\": %d, \"funktionen\": {", tiefe_max);
    for (int k = 0; k <= tiefe_max; k++) printf("\"%d\": %ld%s", k, zahl[k], k < tiefe_max ? ", " : "");
    printf("}, \"nicht_erreicht\": %ld, \"ketten\": %llu, \"laufzeit_sekunden\": %.1f}\n", offen, ketten, (double)(clock() - t) / CLOCKS_PER_SEC);
    return 0;
}
