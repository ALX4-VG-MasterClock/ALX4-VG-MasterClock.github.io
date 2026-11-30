/* ————————————————————————————————————————————————
   Chaîne vivante — les gestes du système v10 « Chaîne et spirale ».
   Tout se calcule ici, dans le navigateur du visiteur ; rien ne transite.
   1. L’aperçu d’un mode par l’adresse (?mode=sombre|clair) — jamais persisté.
   2. Le compteur de la chaîne, qui compte jusqu’au compte du jour.
   3. Le sceau du jour, recalculé par WebCrypto, et son bouton.
   4. Les trois heures de l’ancrage, à la formule du site.
   5. Le tampon « Vérifié » du Registre, posé quand le recalcul rend MATCH.
   6. Les bascules des écrans-types (Journal, Oracle).
   ———————————————————————————————————————————————— */
(function () {
  "use strict";
  var racine = document.documentElement;
  var reduit = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1 — L’aperçu d’un mode par l’adresse (la porte du rendu, les captures) */
  try {
    var mode = new URLSearchParams(location.search).get("mode");
    if (mode === "sombre") racine.setAttribute("data-theme", "sombre");
    if (mode === "clair") racine.removeAttribute("data-theme");
  } catch (e) {}

  /* 2 — Le compteur de la chaîne */
  var compteur = document.querySelector("[data-phi-compteur]");
  if (compteur) {
    var cible = parseInt(compteur.getAttribute("data-cible") || "0", 10);
    var formater = function (n) { return n.toLocaleString("fr-CA"); };
    if (reduit || !cible) {
      compteur.textContent = formater(cible);
    } else {
      var debut = null, duree = 1600;
      var pas = function (t) {
        if (!debut) debut = t;
        var p = Math.min((t - debut) / duree, 1);
        var e = 1 - Math.pow(1 - p, 3);
        compteur.textContent = formater(Math.round(cible * e));
        if (p < 1) requestAnimationFrame(pas);
      };
      requestAnimationFrame(pas);
    }
  }

  /* 3 — Le sceau du jour */
  var zoneSceau = document.querySelector("[data-phi-sceau]");
  var texteSceau = document.querySelector("[data-phi-sceau-texte]");
  function sha256hex(texte) {
    if (!(window.crypto && crypto.subtle)) return Promise.reject(new Error("WebCrypto absent"));
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(texte)).then(function (buf) {
      return [].map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, "0"); }).join("");
    });
  }
  function calculerSceau() {
    if (!zoneSceau || !texteSceau) return;
    sha256hex(texteSceau.textContent.trim()).then(function (h) {
      zoneSceau.textContent = h;
      zoneSceau.classList.remove("phi-sceau-flash");
      void zoneSceau.offsetWidth;
      zoneSceau.classList.add("phi-sceau-flash");
    }).catch(function () {
      zoneSceau.textContent = "Le calcul du sceau demande un contexte sécurisé (le site servi) ; le texte ci-dessus est la pièce à hacher.";
    });
  }
  if (zoneSceau && texteSceau) {
    calculerSceau();
    var bouton = document.querySelector("[data-phi-recalculer]");
    if (bouton) bouton.addEventListener("click", calculerSceau);
  }

  /* 4 — Les trois heures de l’ancrage (la formule du site) */
  var heures = document.querySelectorAll("[data-phi-heure]");
  if (heures.length) {
    var LON = -73.7977;
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var fmt = function (d) { return pad(d.getUTCHours()) + " h " + pad(d.getUTCMinutes()) + " min " + pad(d.getUTCSeconds()) + " s"; };
    var siderale = function (date) {
      var JD = date.getTime() / 86400000 + 2440587.5;
      var T = (JD - 2451545.0) / 36525;
      var g = 280.46061837 + 360.98564736629 * (JD - 2451545.0) + 0.000387933 * T * T - (T * T * T) / 38710000;
      g = ((g % 360) + 360) % 360;
      var lst = (((g + LON) % 360) + 360) % 360;
      var h = lst / 15, hh = Math.floor(h), mm = Math.floor((h - hh) * 60), ss = Math.floor(((h - hh) * 60 - mm) * 60);
      return pad(hh) + " h " + pad(mm) + " min " + pad(ss) + " s";
    };
    var maj = function () {
      var now = new Date();
      var normale = new Date(now.getTime() - 5 * 3600000);
      var avancee = new Date(now.getTime() - 4 * 3600000);
      heures.forEach(function (el) {
        var k = el.getAttribute("data-phi-heure");
        el.textContent = k === "civile" ? fmt(normale) : (k === "avancee" ? fmt(avancee) : siderale(now));
      });
    };
    maj(); setInterval(maj, 1000);
  }

  /* 5 — Le tampon du Registre : posé quand le recalcul rend MATCH.
     Le geste du chantier, rapporté par la couche (la réécriture l’avait perdu). */
  var etat = document.getElementById("etat-chaine");
  if (etat && document.getElementById("barometre") && window.MutationObserver) {
    var obs = new MutationObserver(function () {
      if (etat.textContent.indexOf("MATCH") !== -1 && !etat.querySelector(".tampon-verifie")) {
        var t = document.createElement("span");
        t.className = "tampon-verifie"; t.textContent = "Vérifié";
        etat.insertBefore(t, etat.firstChild);
        etat.insertBefore(document.createTextNode(" "), t.nextSibling);
      }
    });
    obs.observe(etat, { childList: true, characterData: true, subtree: true });
  }

  /* 6 — Les bascules des écrans-types : le même geste que le site —
     l’attribut data-theme, le choix conservé sur l’appareil. */
  document.querySelectorAll(".phi-bascule").forEach(function (b) {
    var maj = function () {
      var sombre = racine.getAttribute("data-theme") === "sombre";
      b.textContent = sombre ? "☀ Clair" : "☾ Sombre";
      b.setAttribute("aria-pressed", sombre ? "true" : "false");
    };
    b.addEventListener("click", function () {
      var sombre = racine.getAttribute("data-theme") === "sombre";
      if (sombre) { racine.removeAttribute("data-theme"); try { localStorage.setItem("sophia-theme", "clair"); } catch (e) {} }
      else { racine.setAttribute("data-theme", "sombre"); try { localStorage.setItem("sophia-theme", "sombre"); } catch (e) {} }
      maj();
    });
    maj();
  });
})();
