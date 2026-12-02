// Zeigt den Hinweis "kann veraltet sein", wenn die letzte Prüfung länger als 14 Tage her ist (REGELN, Abschnitt 5).
(function () {
  var TAGE = 14;
  document.querySelectorAll("[data-geprueft]").forEach(function (el) {
    var alt = (Date.now() - new Date(el.getAttribute("data-geprueft") + "T00:00:00Z").getTime()) / 864e5;
    var h = el.querySelector(".veraltet");
    if (h && alt > TAGE) h.hidden = false;
  });
})();

// Tatort-Filme in den Akten: nur abspielen, wenn niemand "Bewegung reduzieren" eingestellt hat. Sonst bleibt das Standbild.
(function () {
  var ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (ruhig) return;
  document.querySelectorAll("video.lebend").forEach(function (v) {
    v.preload = "auto";
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  });
})();
