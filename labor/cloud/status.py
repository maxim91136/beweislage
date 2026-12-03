#!/usr/bin/env python3
"""Stand der Rechenläufe auf AWS als kleine JSON-Datei (für das Steuerpult und den Workflow aws-status).

Liest nur: laufende Server mit dem Etikett Projekt=beweislage-labor, die Protokolle im S3-Speicher und den
Stundenpreis bei AWS. Schreibt nichts nach AWS. In die Ausgabe kommen weder Speichername noch Kontonummer.

Aufruf:  python3 status.py --bucket NAME [--alt status.json] > status.json
Die Kosten sind eine Schätzung: Stundenpreis mal Laufzeit, ohne Speicher und Datenverkehr (beides Cent-Beträge).
"""
import argparse, datetime as dt, json, os, re, subprocess, sys

PROJEKT = "beweislage-labor"
REGION = "eu-north-1"
ORT = "EU (Stockholm)"
AWS = os.environ.get("AWS_BIN", "aws")
HIER = os.path.dirname(os.path.abspath(__file__))
TYPEN = ["c7a.large", "c7a.xlarge", "c7a.2xlarge", "c7a.4xlarge", "c7a.8xlarge", "c7a.12xlarge", "c7a.16xlarge", "c7a.24xlarge", "c7a.32xlarge", "c7a.48xlarge", "c7a.metal-48xl"]   # wie in aws-start.yml

FORTSCHRITT = re.compile(r"\[(\S+)\] (\d+) Teilfragen 'geht nicht', (\d+) weiter zerlegt, (\d+) in Arbeit oder wartend, (\d+) min")
# Format von s3k.py und s5.py (mit geprüftem Beweis): „  4 'geht nicht' (davon 0 nicht bestätigt), 1 weiter zerlegt, …“
FORTSCHRITT_BEWEIS = re.compile(r"^\s+(\d+) 'geht nicht' \(davon (\d+) nicht bestätigt\), (\d+) weiter zerlegt, (\d+) in Arbeit oder wartend, (\d+) min")


def aws(*args, region=REGION, text=False):
    r = subprocess.run([AWS, *args, "--region", region, "--output", "text" if text else "json"],
                       capture_output=True, text=True, timeout=120)
    if r.returncode != 0:
        raise RuntimeError(r.stderr.strip()[:300])
    return r.stdout if text else json.loads(r.stdout or "null")


def jetzt():
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0)


def zeit(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def preis(typ, markt):
    """Stundenpreis in USD und woher er stammt. Bei einem Fehler: None, damit nichts geschätzt wird."""
    try:
        if markt == "spot":
            h = aws("ec2", "describe-spot-price-history", "--instance-types", typ,
                    "--product-descriptions", "Linux/UNIX", "--start-time", jetzt().isoformat())
            p = [float(x["SpotPrice"]) for x in h.get("SpotPriceHistory", [])]
            return (max(p), "aktueller Spotpreis, höchster über die Zonen") if p else (None, None)
        filt = [f"Type=TERM_MATCH,Field={k},Value={v}" for k, v in (
            ("instanceType", typ), ("location", ORT), ("operatingSystem", "Linux"), ("tenancy", "Shared"),
            ("preInstalledSw", "NA"), ("capacitystatus", "Used"))]
        r = aws("pricing", "get-products", "--service-code", "AmazonEC2", "--filters", *filt, region="us-east-1")
        for eintrag in r.get("PriceList", []):
            e = json.loads(eintrag)
            for t in e.get("terms", {}).get("OnDemand", {}).values():
                for d in t.get("priceDimensions", {}).values():
                    usd = float(d["pricePerUnit"]["USD"])
                    if usd > 0:
                        return usd, "AWS-Preisliste (On-Demand, Linux)"
    except Exception:
        pass
    return None, None


def protokoll(bucket, prefix, instanz):
    try:
        return aws("s3", "cp", f"s3://{bucket}/{prefix}/lauf-{instanz}.log", "-", text=True)
    except Exception:
        return ""


def lies_protokoll(text):
    """Was im Protokoll eines Laufs steht: Fortschritt, Ende, besondere Ereignisse."""
    aus = {}
    for z in text.splitlines():
        m = FORTSCHRITT.search(z)
        if m:
            aus["fortschritt"] = {"loeser": m[1], "geht_nicht": int(m[2]), "weiter_zerlegt": int(m[3]),
                                  "wartend": int(m[4]), "minuten": int(m[5])}
        m = FORTSCHRITT_BEWEIS.search(z)
        if m:
            aus["fortschritt"] = {"loeser": "cadical153 + drat-trim", "geht_nicht": int(m[1]), "nicht_bestaetigt": int(m[2]),
                                  "weiter_zerlegt": int(m[3]), "wartend": int(m[4]), "minuten": int(m[5])}
        if z.startswith("Stand beim Start:"):
            n = re.search(r"(\d+)", z)
            aus["erledigt_beim_start"] = int(n[1]) if n else None
        if z.startswith("Ende "):
            aus["ende"] = z
        for wort, art in (("Spot-Abbruch", "spot_abbruch"), ("Obergrenze gleich erreicht", "obergrenze"),
                          ("Beenden von außen", "von_aussen_beendet"), ("Abbruch ohne Änderung", "abbruch")):
            if wort in z:
                aus["ereignis"] = art
    return aus


def experimente():
    with open(os.path.join(HIER, "experimente.json"), encoding="utf-8") as f:
        return {k: v for k, v in json.load(f).items() if not k.startswith("_")}


def server():
    r = aws("ec2", "describe-instances", "--filters", f"Name=tag:Projekt,Values={PROJEKT}",
            "Name=instance-state-name,Values=pending,running,shutting-down,stopping,stopped")
    for res in r.get("Reservations", []):
        for i in res.get("Instances", []):
            tags = {t["Key"]: t["Value"] for t in i.get("Tags", [])}
            yield i, tags


def stand(bucket):
    t = jetzt()
    exp = experimente()
    laeufe = []
    for i, tags in server():
        e = tags.get("Experiment", "?")
        markt = "spot" if i.get("InstanceLifecycle") == "spot" else "normal"
        seit = zeit(i["LaunchTime"]) if isinstance(i["LaunchTime"], str) else i["LaunchTime"]
        stunden = max(0.0, (t - seit).total_seconds() / 3600)
        usd, quelle = preis(i["InstanceType"], markt)
        lauf = {"experiment": e, "typ": i["InstanceType"], "markt": markt, "zustand": i["State"]["Name"],
                "seit": seit.isoformat().replace("+00:00", "Z"), "laufzeit_min": round(stunden * 60),
                "obergrenze_h": int(tags["MaxStunden"]) if tags.get("MaxStunden", "").isdigit() else None,
                "lauf": tags.get("Lauf"), "instanz": i["InstanceId"]}
        if usd is not None:
            lauf["preis_usd_h"] = round(usd, 4)
            lauf["kosten_usd_bisher"] = round(usd * stunden, 2)
            lauf["preis_quelle"] = quelle
        if e in exp:
            lauf.update(lies_protokoll(protokoll(bucket, exp[e]["prefix"], i["InstanceId"])))
        laeufe.append(lauf)
    preise = {}
    for typ in TYPEN:   # für die Kostenanzeige des Steuerpults vor dem Start
        preise[typ] = {}
        for markt in ("normal", "spot"):
            usd, _ = preis(typ, markt)
            if usd is not None:
                preise[typ][markt] = round(usd, 4)
    aus = {"stand": t.isoformat().replace("+00:00", "Z"), "zustand": "laeuft" if laeufe else "aus",
           "laeufe": laeufe, "guthaben": None, "preise_usd_h": preise, "kontingent_kerne": kontingent(),
           "experimente": sorted(exp), "hinweis": "Kosten sind eine Schätzung (Stundenpreis mal Laufzeit, ohne Speicher). "
                                         "Maßgeblich ist die Abrechnung bei AWS."}
    return aus


def guthaben(alt=None, nun=None):
    """Restguthaben = ausgestellt (GUTHABEN_USD, laut Abrechnungsseite) minus verbrauchte Gutschriften laut
    Cost Explorer ab GUTHABEN_AB. Cost Explorer kostet 0,01 $ je Abfrage und AWS rechnet nur etwa einmal am Tag
    neu, darum höchstens alle 6 Stunden fragen. Fehlt etwas: Lücke statt Schätzung (usd = None)."""
    try:
        ausgestellt = float(os.environ.get("GUTHABEN_USD", ""))
    except ValueError:
        return None
    ab = os.environ.get("GUTHABEN_AB") or "2026-12-03"
    nun = nun or jetzt()
    if alt and alt.get("ausgestellt_usd") == ausgestellt and alt.get("abgefragt"):
        try:
            if nun - dt.datetime.fromisoformat(alt["abgefragt"].replace("Z", "+00:00")) < dt.timedelta(hours=6):
                return alt
        except ValueError:
            pass
    aus = {"usd": None, "ausgestellt_usd": ausgestellt, "verbraucht_usd": None, "ab": ab,
           "quelle": "Abrechnung (ausgestellt) und Cost Explorer (verbraucht), bis 24 h verzögert",
           "abgefragt": nun.isoformat().replace("+00:00", "Z")}   # auch bei Fehler: nicht öfter fragen
    try:
        bis = (nun + dt.timedelta(days=1)).strftime("%Y-%m-%d")
        r = aws("ce", "get-cost-and-usage", "--time-period", f"Start={ab},End={bis}", "--granularity", "MONTHLY",
                "--metrics", "UnblendedCost", "--filter", json.dumps({"Dimensions": {"Key": "RECORD_TYPE", "Values": ["Credit"]}}),
                region="us-east-1")
        verbraucht = -sum(float(x["Total"]["UnblendedCost"]["Amount"]) for x in r["ResultsByTime"])
        aus.update(verbraucht_usd=round(verbraucht, 2) + 0.0, usd=round(ausgestellt - verbraucht, 2))   # + 0.0: keine „-0.0“
    except Exception:
        pass
    return aus


def kontingent():
    """Wie viele Kerne AWS gleichzeitig erlaubt (Spot und normal). Bei einem Fehler: nichts angeben."""
    aus = {}
    for markt, code in (("spot", "L-34B43A08"), ("normal", "L-1216C47A")):
        try:
            r = aws("service-quotas", "get-service-quota", "--service-code", "ec2", "--quota-code", code)
            aus[markt] = int(float(r["Quota"]["Value"]))
        except Exception:
            pass
    return aus or None


def gleich(a, b):
    """Ohne laufenden Server zählt eine neue Uhrzeit nicht als Änderung (spart leere Commits)."""
    if not a or not b or a.get("zustand") == "laeuft" or b.get("zustand") == "laeuft":
        return False
    return {k: v for k, v in a.items() if k != "stand"} == {k: v for k, v in b.items() if k != "stand"}


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--bucket", required=True)
    p.add_argument("--alt", help="bisherige status.json; ist nichts Neues passiert, Rückgabewert 3")
    a = p.parse_args()
    neu = stand(a.bucket)
    alt = None
    if a.alt and os.path.exists(a.alt):
        try:
            alt = json.load(open(a.alt, encoding="utf-8"))
        except ValueError:
            alt = None
    neu["guthaben"] = guthaben((alt or {}).get("guthaben"))
    # Was zuletzt lief, bleibt sichtbar: verschwundene Läufe wandern nach „letzte“ (mit der letzten Schätzung).
    if alt:
        jetzt_laeufe = {x.get("lauf") for x in neu["laeufe"]}
        weg = [dict(x, zustand="beendet") for x in alt.get("laeufe", []) if x.get("lauf") not in jetzt_laeufe]
        exp = experimente()
        for x in weg:   # Schlussstand aus dem Protokoll nachlesen
            if x.get("experiment") in exp and x.get("instanz"):
                x.update(lies_protokoll(protokoll(a.bucket, exp[x["experiment"]]["prefix"], x["instanz"])))
        neu["letzte"] = (weg + [x for x in alt.get("letzte", []) if x.get("lauf") not in jetzt_laeufe])[:5]
    json.dump(neu, sys.stdout, ensure_ascii=False, indent=1)
    sys.stdout.write("\n")
    sys.exit(3 if gleich(alt, neu) else 0)
