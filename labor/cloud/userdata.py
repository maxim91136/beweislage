#!/usr/bin/env python3
"""Baut das Startskript für einen Server aus aws-lauf.sh und experimente.json.

Ersetzt werden nur die Zeilen im Abschnitt „anpassen“ (BUCKET, PREFIX, ORDNER, BEFEHL, STAND, MAX_STUNDEN).
Jeder Wert wird geprüft, damit nichts Fremdes in das Skript gelangt.
Aufruf: python3 userdata.py --experiment s4 --stunden 4 --bucket NAME > userdata.sh
"""
import argparse, json, os, re, sys

HIER = os.path.dirname(os.path.abspath(__file__))
SICHER = re.compile(r"^[A-Za-z0-9 ._/=,-]+$")


def bauen(experiment, stunden, bucket):
    with open(os.path.join(HIER, "experimente.json"), encoding="utf-8") as f:
        alle = json.load(f)
    if experiment.startswith("_") or experiment not in alle:
        raise SystemExit(f"Unbekanntes Experiment: {experiment}")
    e = alle[experiment]
    if not (1 <= int(stunden) <= 24):
        raise SystemExit("Obergrenze muss zwischen 1 und 24 Stunden liegen")
    if not re.fullmatch(r"[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]", bucket):
        raise SystemExit("Ungültiger Speichername")
    werte = {"BUCKET": bucket, "PREFIX": e["prefix"], "ORDNER": e["ordner"], "BEFEHL": e["befehl"],
             "STAND": e["stand"], "MAX_STUNDEN": str(int(stunden))}
    for k, v in werte.items():
        if not SICHER.match(v):
            raise SystemExit(f"Unerlaubte Zeichen in {k}")
    with open(os.path.join(HIER, "aws-lauf.sh"), encoding="utf-8") as f:
        text = f.read()
    for k, v in werte.items():
        neu = f"{k}={v}" if k == "MAX_STUNDEN" else f'{k}="{v}"'
        text, n = re.subn(rf"^{k}=.*$", lambda _m, neu=neu: neu, text, count=1, flags=re.M)
        if n != 1:
            raise SystemExit(f"Zeile {k}= fehlt in aws-lauf.sh")
    return text


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--experiment", required=True)
    p.add_argument("--stunden", required=True)
    p.add_argument("--bucket", required=True)
    a = p.parse_args()
    sys.stdout.write(bauen(a.experiment, a.stunden, a.bucket))
