"""Baut die Vorschaubilder der Akten (1200 x 630) für geteilte Links.

Motiv aus bau/vorschau/motive/<akte>.jpg (mit Google Gemini erzeugt), darüber Marke, Aktennummer, Titel und Stempel
in den Schriften der Seite. Ergebnis: bau/statisch/og/<sprache>/<akte>.jpg und bau/statisch/og/stand.json.
Der Bau der Seite kopiert sie nach site/og/. Ein Test prüft, dass der Stempel im Bild zum Stand der Akte passt;
ändert sich ein Stempel, dieses Programm neu laufen lassen: python3 bau/vorschau/vorschau.py
Braucht Node und Playwright mit Chromium.
"""
import asyncio, html, json, os, subprocess, tempfile, shutil
from playwright.async_api import async_playwright

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(os.path.dirname(HIER))
ZIEL = os.path.join(WURZEL, "bau", "statisch", "og")
SCHRIFTEN = os.path.join(WURZEL, "bau", "statisch", "fonts")
ZEILE = {"de": "Akte {n} von {m} · Millennium-Problem", "en": "Case file {n} of {m} · Millennium Prize Problem"}
ZEILE_FUND = {"de": "Aus dem Labor · eigener Fund", "en": "From the lab · own finding"}
FARBE = {"offen": "#b8302a", "behauptet": "#b8302a", "anerkannt": "#3f7a45"}

VORLAGE = '''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:B;src:url(fonts/bodoni-moda-latin-500-normal.woff2)}
@font-face{font-family:C;src:url(fonts/courier-prime-latin-400-normal.woff2)}
@font-face{font-family:CB;src:url(fonts/courier-prime-latin-700-normal.woff2)}
body{margin:0}.k{width:1200px;height:630px;position:relative;background:url(motiv.jpg) center/cover;overflow:hidden}
.k:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(14,10,7,.92) 0,rgba(14,10,7,.75) 34%,rgba(14,10,7,0) 58%)}
.m{position:absolute;top:52px;left:62px;font:400 31px C;letter-spacing:.04em;color:#c9b48a}.m b{font-family:CB}
.t{position:absolute;left:62px;top:0;bottom:0;width:480px;display:flex;flex-direction:column;justify-content:center;color:#efe3c8}
.a{font:400 17px C;color:#a8916a;margin-bottom:14px}h1{font:500 58px/1.05 B;margin:0}
.s{margin-top:34px;align-self:flex-start;font:700 26px CB;letter-spacing:.18em;text-transform:uppercase;color:FARBE;border:4px solid FARBE;padding:8px 18px 6px;transform:rotate(-6deg);border-radius:4px;opacity:.92}
</style></head><body><div class="k"><div class="m"><b>Beweislage</b>.com</div><div class="t"><div class="a">ZEILE</div><h1>TITEL</h1><div class="s">STEMPEL</div></div></div></body></html>'''


async def main():
    liste = json.loads(subprocess.run(["node", os.path.join(HIER, "liste.mjs")], check=True, capture_output=True, text=True).stdout)
    akten, fund = liste["akten"], liste["fund"]
    arbeit = tempfile.mkdtemp()
    shutil.copytree(SCHRIFTEN, os.path.join(arbeit, "fonts"))
    stand = {}
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        seite = await browser.new_page(viewport={"width": 1200, "height": 630})
        for a in akten:
            shutil.copy(os.path.join(HIER, "motive", a["slug"] + ".jpg"), os.path.join(arbeit, "motiv.jpg"))
            for sprache in ("de", "en"):
                text = (VORLAGE.replace("FARBE", FARBE[a["stempel"]]).replace("ZEILE", html.escape(ZEILE[sprache].format(n=a["nummer"], m=a["anzahl"])))
                        .replace("TITEL", html.escape(a[sprache]["titel"])).replace("STEMPEL", html.escape(a[sprache]["stempel"])))
                with open(os.path.join(arbeit, "k.html"), "w") as d:
                    d.write(text)
                await seite.goto("file://" + os.path.join(arbeit, "k.html"))
                await seite.evaluate("document.fonts.ready")
                os.makedirs(os.path.join(ZIEL, sprache), exist_ok=True)
                await seite.screenshot(path=os.path.join(ZIEL, sprache, a["slug"] + ".jpg"), type="jpeg", quality=84)
            stand[a["slug"]] = a["stempel"]
        # Vorschaubild für den Labor-Fund (Seite "Labor"): eigenes Motiv, Titel und Stempel aus den Daten der Akte
        shutil.copy(os.path.join(HIER, "motive", "fund.jpg"), os.path.join(arbeit, "motiv.jpg"))
        for sprache in ("de", "en"):
            text = (VORLAGE.replace("FARBE", FARBE[fund["stempel"]]).replace("ZEILE", html.escape(ZEILE_FUND[sprache]))
                    .replace("TITEL", html.escape(fund[sprache]["titel"])).replace("STEMPEL", html.escape(fund[sprache]["stempel"])))
            with open(os.path.join(arbeit, "k.html"), "w") as d:
                d.write(text)
            await seite.goto("file://" + os.path.join(arbeit, "k.html"))
            await seite.evaluate("document.fonts.ready")
            await seite.screenshot(path=os.path.join(ZIEL, sprache, "fund.jpg"), type="jpeg", quality=84)
        stand["fund"] = fund["stempel"]
        await browser.close()
    shutil.rmtree(arbeit)
    with open(os.path.join(ZIEL, "stand.json"), "w") as d:
        json.dump(stand, d, indent=1)
        d.write("\n")
    print("Vorschaubilder gebaut:", len(stand), "Akten, 2 Sprachen")


if __name__ == "__main__":
    asyncio.run(main())
