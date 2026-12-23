/* Cookiebalk voor toestemming (Google Ads).
 * De Google-tag wordt pas geladen na « Aanvaarden » (zie de <head> van elke pagina).
 * De keuze wordt 6 maanden in de browser bewaard (localStorage). */
(function () {
  "use strict";
  var CLE = "cookie-toestemming";
  var DUREE = 182 * 864e5; // 6 maanden

  function lire() {
    try {
      var c = JSON.parse(localStorage.getItem(CLE) || "null");
      if (c && Date.now() - c.datum < DUREE) return c.keuze;
    } catch (e) {}
    return null;
  }

  function enregistrer(choix) {
    try { localStorage.setItem(CLE, JSON.stringify({ keuze: choix, datum: Date.now() })); } catch (e) {}
  }

  function supprimerCookiesGoogle() {
    document.cookie.split(";").forEach(function (c) {
      var nom = c.split("=")[0].trim();
      if (/^(_gcl|_gac|_ga|_gid)/.test(nom)) {
        var domaines = ["", location.hostname, "." + location.hostname.replace(/^www\./, "")];
        domaines.forEach(function (d) {
          document.cookie = nom + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : "");
        });
      }
    });
  }

  var bandeau = null;

  function fermer() {
    if (bandeau) { bandeau.remove(); bandeau = null; }
  }

  function afficher() {
    if (bandeau) return;
    bandeau = document.createElement("div");
    bandeau.className = "bandeau-cookies";
    bandeau.setAttribute("role", "dialog");
    bandeau.setAttribute("aria-live", "polite");
    bandeau.setAttribute("aria-label", "Toestemming voor cookies");
    bandeau.innerHTML =
      '<p><strong>Cookies</strong> — Met uw toestemming gebruiken wij een Google Ads-cookie om de doeltreffendheid ' +
      "van onze advertenties te meten. De inhoud van uw aanvraag wordt nooit aan Google doorgegeven. " +
      '<a href="privacy.html">Meer weten</a></p>' +
      '<div class="bandeau-boutons">' +
      '<button type="button" class="btn secondaire" data-choix="geweigerd">Weigeren</button>' +
      '<button type="button" class="btn secondaire" data-choix="aanvaard">Aanvaarden</button>' +
      "</div>";
    bandeau.addEventListener("click", function (e) {
      var choix = e.target.getAttribute && e.target.getAttribute("data-choix");
      if (!choix) return;
      var avant = lire();
      enregistrer(choix);
      fermer();
      if (choix === "aanvaard") {
        if (window.laadGoogleAds) window.laadGoogleAds();
      } else {
        if (window.gtag) window.gtag("consent", "update", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
        supprimerCookiesGoogle();
        // Intrekking van een eerder gegeven toestemming: herladen om de Google-tag te verwijderen
        if (avant === "aanvaard" || window.googleAdsGeladen) location.reload();
      }
    });
    document.body.appendChild(bandeau);
  }

  document.addEventListener("click", function (e) {
    var cible = e.target.closest && e.target.closest("[data-gerer-cookies]");
    if (cible) { e.preventDefault(); afficher(); }
  });

  if (!lire()) afficher();
})();
