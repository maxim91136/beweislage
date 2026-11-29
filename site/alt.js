// Zeigt den Hinweis "kann veraltet sein", wenn die letzte Prüfung länger als 14 Tage her ist (REGELN, Abschnitt 5).
(function () {
  var TAGE = 14;
  document.querySelectorAll("[data-geprueft]").forEach(function (el) {
    var alt = (Date.now() - new Date(el.getAttribute("data-geprueft") + "T00:00:00Z").getTime()) / 864e5;
    var h = el.querySelector(".veraltet");
    if (h && alt > TAGE) h.hidden = false;
  });
})();
