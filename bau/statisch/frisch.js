/* Frisch halten, nur in der Home-Bildschirm-App (ohne Browserleiste).
   1. Ganz oben nach unten ziehen lädt neu, wie in einer normalen App.
   2. Kehrt man nach mindestens 30 Sekunden zurück, prüft die Seite leise per HEAD (ETag/Last-Modified)
      auf eine neue Fassung und lädt dann neu.
   Im normalen Browser tut die Datei nichts. Eigene Gesten der Seite haben Vorrang. Kein Tracking,
   nur Anfragen an die eigene Seite. */
(function () {
  "use strict";
  var app = window.navigator.standalone === true ||
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  if (!app) return;

  var de = (document.documentElement.lang || "de").indexOf("de") === 0;
  var SCHWELLE = 80, y0 = null, x0 = 0, zug = 0, stand = null, weg = 0;

  /* Eigene Gesten behalten Vorrang: Felder, Tonspur, Film, seitwärts wischbare Tafeln, Tabellen */
  var EIGEN = "input, textarea, select, audio, video, button, .panels, .tabelle, [data-keinzug]";
  function eigen(el) { return !!(el && el.closest && el.closest(EIGEN)); }

  function kennung() {
    return fetch(location.pathname, { method: "HEAD", cache: "no-store" }).then(function (r) {
      return r.ok ? (r.headers.get("etag") || r.headers.get("last-modified") || "") : null;
    }).catch(function () { return null; });
  }
  kennung().then(function (k) { stand = k; });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { weg = Date.now(); return; }
    if (!weg || Date.now() - weg < 30000) return;
    kennung().then(function (k) {
      if (k && stand && k !== stand) location.reload();
      else if (k) stand = k;
    });
  });

  var kreis = document.createElement("div");
  kreis.className = "frisch";
  kreis.setAttribute("role", "status");
  kreis.setAttribute("aria-live", "polite");
  kreis.innerHTML = '<span class="frisch-ring" aria-hidden="true"></span><span class="frisch-text"></span>';
  var text = kreis.querySelector(".frisch-text");
  var css = document.createElement("link");
  css.rel = "stylesheet"; css.href = "/frisch.css";
  document.head.appendChild(css);
  document.body.appendChild(kreis);

  function zeigen(px) {
    var bereit = px >= SCHWELLE;
    kreis.style.setProperty("--zug", Math.min(px, SCHWELLE * 1.4) + "px");
    kreis.style.setProperty("--fuell", Math.min(px / SCHWELLE, 1));
    kreis.classList.toggle("bereit", bereit);
    text.textContent = bereit ? (de ? "Loslassen zum Aktualisieren" : "Release to refresh")
                              : (de ? "Zum Aktualisieren ziehen" : "Pull to refresh");
  }
  function ab() { kreis.classList.remove("sichtbar", "bereit"); zug = 0; }

  document.addEventListener("touchstart", function (e) {
    if (window.scrollY > 0 || e.touches.length !== 1 || eigen(e.target)) { y0 = null; return; }
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; zug = 0;
  }, { passive: true });

  document.addEventListener("touchmove", function (e) {
    if (y0 === null) return;
    var dy = e.touches[0].clientY - y0, dx = e.touches[0].clientX - x0;
    /* Seitwärts, aufwärts oder schon gescrollt: keine Zuggeste mehr */
    if (window.scrollY > 0 || dy <= 0 || Math.abs(dx) > dy) { y0 = null; ab(); return; }
    zug = dy * 0.55;
    if (zug <= 4) return;
    kreis.classList.add("sichtbar");
    zeigen(zug);
  }, { passive: true });

  document.addEventListener("touchend", function () {
    if (y0 === null) return;
    y0 = null;
    if (zug >= SCHWELLE) {
      kreis.classList.add("laedt");
      text.textContent = de ? "Wird aktualisiert …" : "Refreshing …";
      location.reload();
    } else ab();
  }, { passive: true });
  document.addEventListener("touchcancel", function () { y0 = null; ab(); }, { passive: true });
})();
