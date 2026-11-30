/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le Contre-espion : l'outil qui FONCTIONNE, au niveau page Web.
 * Directive d'Alex du 30 novembre 2026, 10 h 55 : « créer réellement le
 * logiciel espion qui donne réellement le choix à l'utilisateur de ce
 * qu'il veut en faire avec ses données — genre comme bruit […] même
 * brouiller sa publicité, c'est pas pour rien. Que disons même
 * DuckDuckGo existe, ou des affaires comme ça, ou Tor. » DuckDuckGo et
 * Tor sont ses preuves d'existence : de vrais outils de protection
 * existent ; celui-ci doit être réel dans ce qu'il exécute.
 *
 * C'est L'ESPION INVERSE (précision d'Alex, 30 novembre 2026,
 * 11 h 07) : il regarde dans l'autre sens — ce qui part de vous, où,
 * pourquoi, et ce que vous pouvez faire. Il exécute, dans le
 * navigateur du visiteur et nulle part ailleurs, six fonctions
 * réelles :
 *   1. l'audit de surface — l'empreinte que ce navigateur expose,
 *      mesurée en direct (canvas, WebGL, polices, signaux) ;
 *   2. la DESTINATION — la fonction centrale : pour une plateforme
 *      choisie, ce qui est récolté, vers qui ça part, dans quel but
 *      déclaré, et votre geste — poste par poste, sourcé depuis le
 *      Registre des conditions (module-destinations-registre) ;
 *   3. le générateur de bruit de profil — de VRAIES requêtes de
 *      recherche leurres, émises vers DuckDuckGo, au choix de la
 *      personne (catégories, cadence), journal visible, arrêt immédiat ;
 *   4. le test de blocage — de vraies requêtes bornées vers des domaines
 *      de traçage publics et documentés, rapportées domaine par domaine ;
 *   5. l'inventaire des permissions que ce navigateur expose réellement
 *      (Permissions API + énumération des appareils) ;
 *   6. le journal chaîné local — chaque action de l'outil y est versée
 *      et scellée (SHA-256, prev + entrée) ; exportable, revérifiable
 *      (MATCH / ÉCART). C'est le reçu de l'espion protecteur : il prouve
 *      ce que l'outil a fait, et seulement ça.
 *
 * LIGNE ROUGE, tenue dans le code comme sur la page : le bruit vise le
 * PROFIL — les signaux d'intérêt —, jamais les clics publicitaires.
 * Cliquer des annonces serait de la fraude publicitaire. Ce module
 * n'émet AUCUNE requête vers un régisseur, une régie ou un domaine de
 * traçage, ne simule AUCUN clic, et le test de blocage ne fait que
 * tenter des chargements minuscules et bornés, sans rien y déposer.
 * Le bruit est désactivé par défaut : la personne le démarre, le voit,
 * l'arrête. Il dilue un profil ; il ne l'efface pas, et son efficacité
 * varie selon les plateformes — jamais de promesse d'invisibilité.
 *
 * Aucune donnée de l'audit, des permissions ou du journal n'est envoyée
 * nulle part : tout est calculé et conservé sur l'appareil (le journal,
 * dans le stockage local du navigateur, si la personne le garde). Les
 * seules requêtes qui sortent sont celles que la personne déclenche
 * elle-même en connaissance de cause : les requêtes leurres du bruit
 * (vers DuckDuckGo) et les sondes du test de blocage (vers les domaines
 * testés, qui voient alors une requête — c'est le principe du test, dit
 * sur la page avant le bouton).
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* VERSION 2 (30 novembre 2026, 11 h 50 — tape d'Alex : « Pousse le   */
  /* contre-espion plus loin ») : quatre extensions, toujours 100 %     */
  /* locales — (1) le PROFIL DE CHOIX configure ce poste : importé,     */
  /* son empreinte est revérifiée (MATCH / ÉCART) avant tout usage, et  */
  /* ses options du domaine « l'espion » marquent les fonctions de      */
  /* cette page actives ou offertes ; (2) le REÇU-PIÈCE de l'audit :    */
  /* les résultats par fonction et les empreintes du journal composent  */
  /* une pièce exportable, revérifiable hors ligne (MATCH / ÉCART) ;    */
  /* (3) le TEST DE BLOCAGE consigné domaine par domaine au journal     */
  /* chaîné, relu à la visite suivante ; (4) la couverture des          */
  /* destinations revérifiée contre le Registre des conditions.         */
  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* Utilitaires                                                         */
  /* ------------------------------------------------------------------ */

  async function sha256Hex(texte) {
    var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texte));
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return ("0" + b.toString(16)).slice(-2);
    }).join("");
  }

  function propre(texte) {
    return String(texte == null ? "" : texte).replace(/[|\r\n]+/g, " ").trim();
  }

  function horodatage(d) {
    return (d || new Date()).toISOString();
  }

  var CONFIG = {
    // Point d'émission du bruit. Par défaut : le point de recherche de
    // DuckDuckGo. Configurable pour les épreuves (point de test LOCAL) —
    // jamais pour viser une régie : la page n'expose pas ce réglage.
    pointBruit: "https://html.duckduckgo.com/html/?q=",
    surEmission: null,        // rappel (requete, categorie) pour le journal visible
    surChangementPermission: null // rappel (nom, avant, apres)
  };

  function configurer(options) {
    if (!options) return;
    if (typeof options.pointBruit === "string") CONFIG.pointBruit = options.pointBruit;
    if (typeof options.surEmission === "function") CONFIG.surEmission = options.surEmission;
    if (typeof options.surChangementPermission === "function") CONFIG.surChangementPermission = options.surChangementPermission;
  }

  /* ------------------------------------------------------------------ */
  /* Fonction 6 — Le journal chaîné local (la touche MCC)                */
  /* Chaque action de l'outil y est versée et scellée :                  */
  /* sceau = SHA-256(prev + texte canonique de l'entrée),                */
  /* digest = SHA-256(digest précédent + sceau). Même convention que     */
  /* le Registre d'antériorité et la Surveillance de permissions.        */
  /* ------------------------------------------------------------------ */

  var CLE_STOCKAGE = "sophia-contre-espion-journal-v1";
  var journal = { entrees: [], digest: "GENÈSE" };
  var fileScellement = Promise.resolve();

  function texteCanonique(e) {
    return e.seq + "|" + e.horodatage + "|" + e.type + "|" + e.detail;
  }

  function chargerJournal() {
    try {
      var brut = localStorage.getItem(CLE_STOCKAGE);
      if (!brut) return;
      var lu = JSON.parse(brut);
      if (lu && Array.isArray(lu.entrees) && typeof lu.digest === "string") {
        journal = lu;
      }
    } catch (e) { /* stockage indisponible : le journal vit en mémoire */ }
  }

  function sauverJournal() {
    try { localStorage.setItem(CLE_STOCKAGE, JSON.stringify(journal)); }
    catch (e) { /* idem */ }
  }

  function verserAuJournal(type, detail) {
    var tache = fileScellement.then(async function () {
      var seq = journal.entrees.length;
      var prev = seq === 0 ? "GENÈSE" : journal.entrees[seq - 1].sceau;
      var entree = {
        seq: seq,
        horodatage: horodatage(new Date()),
        type: propre(type),
        detail: propre(detail),
        prev: prev,
        sceau: ""
      };
      entree.sceau = await sha256Hex(prev + texteCanonique(entree));
      journal.digest = await sha256Hex(journal.digest + entree.sceau);
      journal.entrees.push(entree);
      sauverJournal();
      return entree;
    });
    fileScellement = tache.then(function () {}, function () {});
    return tache;
  }

  async function verifierChaine(entrees, digestAnnonce) {
    var prev = "GENÈSE";
    var digest = "GENÈSE";
    for (var i = 0; i < entrees.length; i++) {
      var e = entrees[i];
      if (e.seq !== i || e.prev !== prev) return { ok: false, seqEcart: i, raison: "liaison rompue" };
      var sceau = await sha256Hex(prev + texteCanonique(e));
      if (sceau !== e.sceau) return { ok: false, seqEcart: i, raison: "sceau recalculé différent du sceau consigné" };
      digest = await sha256Hex(digest + sceau);
      prev = sceau;
    }
    if (typeof digestAnnonce === "string" && digestAnnonce !== digest) {
      return { ok: false, seqEcart: entrees.length, raison: "digest final différent du digest consigné" };
    }
    return { ok: true, digest: digest, nombre: entrees.length };
  }

  function exporterJournal() {
    return {
      outil: "SoPHIa — Contre-espion (niveau page Web)",
      version: 1,
      exporteLe: horodatage(new Date()),
      formule: "sceau = SHA-256(prev + seq|horodatage|type|détail) ; digest = SHA-256(digest précédent + sceau) ; prev du premier maillon = GENÈSE",
      digest: journal.digest,
      entrees: journal.entrees
    };
  }

  function effacerJournal() {
    journal = { entrees: [], digest: "GENÈSE" };
    try { localStorage.removeItem(CLE_STOCKAGE); } catch (e) {}
  }

  chargerJournal();

  /* ------------------------------------------------------------------ */
  /* Les derniers résultats par fonction — persistés sur l'appareil.    */
  /* Le reçu-pièce (plus bas) se compose depuis cet état et le journal : */
  /* il peut donc être émis à n'importe quelle visite, pas seulement    */
  /* dans la session où les fonctions ont tourné. Chaque fonction, en   */
  /* terminant, y dépose son résumé — jamais les données brutes.        */
  /* ------------------------------------------------------------------ */

  var CLE_RESULTATS = "sophia-contre-espion-resultats-v1";
  var derniersResultats = { audit: null, blocage: null, permissions: null };

  function chargerResultats() {
    try {
      var brut = localStorage.getItem(CLE_RESULTATS);
      if (!brut) return;
      var lu = JSON.parse(brut);
      if (lu && typeof lu === "object") {
        if (lu.audit) derniersResultats.audit = lu.audit;
        if (lu.blocage) derniersResultats.blocage = lu.blocage;
        if (lu.permissions) derniersResultats.permissions = lu.permissions;
      }
    } catch (e) { /* stockage indisponible : les résultats vivent en session */ }
  }

  function enregistrerResultat(fonction, resume) {
    derniersResultats[fonction] = resume;
    try { localStorage.setItem(CLE_RESULTATS, JSON.stringify(derniersResultats)); }
    catch (e) { /* idem */ }
  }

  chargerResultats();

  /* ------------------------------------------------------------------ */
  /* Fonction 1 — Audit de surface : ce que les espions voient de vous   */
  /* Tout est mesuré en direct dans CE navigateur. Rien n'est inventé,   */
  /* rien ne part : l'audit regarde, il ne rapporte pas.                 */
  /* ------------------------------------------------------------------ */

  function empreinteCanvas() {
    try {
      var c = document.createElement("canvas");
      c.width = 280; c.height = 60;
      var x = c.getContext("2d");
      x.fillStyle = "#f5f0e6"; x.fillRect(0, 0, 280, 60);
      x.fillStyle = "#c23b22";
      x.beginPath(); x.arc(30, 30, 18, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#17130c";
      x.font = "16px Arial"; x.textBaseline = "top";
      x.fillText("Contre-espion — SoPHIa", 56, 8);
      x.font = "13px 'Times New Roman', serif";
      x.fillText("Mémoire cumulative chaînée", 56, 30);
      x.globalCompositeOperation = "multiply";
      x.fillStyle = "rgba(35,90,160,0.6)";
      x.beginPath(); x.arc(46, 30, 14, 0, Math.PI * 2); x.fill();
      return c.toDataURL();
    } catch (e) { return null; }
  }

  function signatureWebGL() {
    try {
      var c = document.createElement("canvas");
      var gl = c.getContext("webgl") || c.getContext("experimental-webgl");
      if (!gl) return null;
      var ext = gl.getExtension("WEBGL_debug_renderer_info");
      var vendeur = ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR);
      var moteur = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      return { vendeur: String(vendeur), moteur: String(moteur), version: String(gl.getParameter(gl.VERSION)) };
    } catch (e) { return null; }
  }

  // Détection de polices par mesure : le texte témoin est rendu dans la
  // police candidate adossée à une police de repli ; si la largeur ou la
  // hauteur diffère du repli seul, la police candidate est installée.
  var POLICES_CANDIDATES = [
    "Arial", "Arial Black", "Avenir", "Book Antiqua", "Brush Script MT",
    "Calibri", "Cambria", "Candara", "Century Gothic", "Comic Sans MS",
    "Consolas", "Copperplate", "Courier New", "DejaVu Sans", "Futura",
    "Georgia", "Gill Sans", "Helvetica", "Helvetica Neue", "Impact",
    "Liberation Sans", "Lucida Console", "Lucida Sans Unicode", "Menlo",
    "Microsoft Sans Serif", "Monaco", "Optima", "Palatino Linotype",
    "Papyrus", "Roboto", "Segoe UI", "Tahoma", "Times New Roman",
    "Trebuchet MS", "Ubuntu", "Verdana"
  ];

  function policesDetectables() {
    var trouvailles = [];
    try {
      var base = ["monospace", "sans-serif", "serif"];
      var texte = "mmmmmmmmmmlliWWWW0123456789";
      var span = document.createElement("span");
      span.style.cssText = "position:absolute;left:-9999px;top:-9999px;font-size:72px;visibility:hidden;";
      span.textContent = texte;
      document.body.appendChild(span);
      var defauts = {};
      base.forEach(function (b) {
        span.style.fontFamily = b;
        defauts[b] = { w: span.offsetWidth, h: span.offsetHeight };
      });
      POLICES_CANDIDATES.forEach(function (police) {
        for (var i = 0; i < base.length; i++) {
          span.style.fontFamily = "'" + police + "'," + base[i];
          if (span.offsetWidth !== defauts[base[i]].w || span.offsetHeight !== defauts[base[i]].h) {
            trouvailles.push(police);
            break;
          }
        }
      });
      document.body.removeChild(span);
    } catch (e) { /* mesure impossible : la liste reste vide, dit comme tel */ }
    return trouvailles;
  }

  // Test WebRTC : les candidats ICE « host » révèlent l'adresse locale ;
  // avec un serveur STUN (au choix de la personne), les candidats « srflx »
  // révèlent l'adresse publique telle que le Web la voit. Aucun des deux
  // n'est forcé : le test de base ne parle à aucun serveur.
  function testWebRTC(avecStun, delaiMs) {
    return new Promise(function (resolve) {
      var trouvailles = { candidats: [], adressesLocales: [], adressesPubliques: [], masquees: false };
      var pc = null;
      try {
        pc = new RTCPeerConnection(avecStun ? { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] } : { iceServers: [] });
      } catch (e) { resolve(trouvailles); return; }
      var fini = false;
      function terminer() {
        if (fini) return; fini = true;
        try { pc.close(); } catch (e) {}
        resolve(trouvailles);
      }
      pc.onicecandidate = function (ev) {
        if (!ev.candidate) { terminer(); return; }
        var cand = ev.candidate.candidate || "";
        trouvailles.candidats.push(cand);
        var m = cand.match(/ ([0-9a-fA-F:.]+) \d+ typ (host|srflx)/);
        if (m) {
          if (m[2] === "host") trouvailles.adressesLocales.push(m[1]);
          else trouvailles.adressesPubliques.push(m[1]);
        }
        if (/\.local/.test(cand)) trouvailles.masquees = true;
      };
      try {
        pc.createDataChannel("contre-espion");
        pc.createOffer().then(function (offre) { return pc.setLocalDescription(offre); }).catch(terminer);
      } catch (e) { terminer(); return; }
      setTimeout(terminer, delaiMs || 3000);
    });
  }

  function testCookiePremierePartie() {
    try {
      document.cookie = "sophia_ce_test=1; path=/; SameSite=Lax";
      var lu = /(?:^|;\s*)sophia_ce_test=1(?:;|$)/.test(document.cookie);
      document.cookie = "sophia_ce_test=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      return lu;
    } catch (e) { return false; }
  }

  async function auditerSurface(options) {
    options = options || {};
    var postes = [];
    // « note » : le poste compte dans la note de surface (10 postes notés).
    // Les postes d'information (détail d'empreinte, Client Hints, DNT,
    // cookies tiers, matériel) s'affichent mais ne gonflent pas la note.
    function poste(nom, valeur, lecture, signal, note) {
      postes.push({ nom: nom, valeur: valeur, lecture: lecture, signal: !!signal, note: !!note });
    }

    var dataCanvas = empreinteCanvas();
    var hashCanvas = dataCanvas ? await sha256Hex(dataCanvas) : null;
    poste("Empreinte canvas",
      hashCanvas ? hashCanvas.slice(0, 16) + "…" : "non lisible",
      "Votre navigateur dessine ce motif d'une façon qui lui est propre (polices, lissage, carte graphique). Hachée ici en direct, cette empreinte suffit souvent à vous reconnaître d'un site à l'autre, sans aucun cookie.",
      !!hashCanvas, true);
    if (hashCanvas) poste("Empreinte canvas — empreinte complète (SHA-256)", hashCanvas, "Recalculez-la : redessinez le même motif dans un autre outil et hachez — ou relancez l'audit, elle ne bouge pas tant que votre configuration ne change pas.", false);

    var gl = signatureWebGL();
    poste("WebGL — moteur de rendu",
      gl ? gl.moteur : "non lisible",
      gl ? "Votre carte graphique se nomme elle-même (" + gl.vendeur + "). Ce nom, combiné à l'empreinte canvas, resserre l'identification à un petit nombre de machines." : "Le navigateur ne laisse pas lire le moteur WebGL : un signal de moins.",
      !!gl, true);

    var polices = policesDetectables();
    poste("Polices détectables",
      polices.length + " sur " + POLICES_CANDIDATES.length + " sondées" + (polices.length ? " — " + polices.join(", ") : ""),
      "La liste des polices installées se devine en mesurant du texte. Elle trahit souvent le système, la langue et parfois les logiciels installés.",
      polices.length >= 5, true);

    poste("User-Agent",
      navigator.userAgent || "non exposé",
      "La carte d'identité que votre navigateur présente à chaque site : navigateur, version, système. Plus elle est précise, plus elle distingue.",
      !!navigator.userAgent, true);

    var uaData = null;
    if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
      try {
        uaData = await navigator.userAgentData.getHighEntropyValues(["platform", "platformVersion", "architecture", "model", "uaFullVersion"]);
      } catch (e) { uaData = null; }
    }
    if (uaData) {
      poste("Client Hints (haute entropie)",
        [uaData.platform, uaData.platformVersion, uaData.architecture, uaData.model, uaData.uaFullVersion].filter(Boolean).join(" · "),
        "Les navigateurs récents livrent ces détails « à la demande » — mais la demande est libre, et chaque site peut la faire.",
        true);
    }

    poste("Écran et fenêtre",
      screen.width + "×" + screen.height + " (fenêtre " + window.innerWidth + "×" + window.innerHeight + ", ratio " + (window.devicePixelRatio || 1) + ", couleurs " + screen.colorDepth + " bits)",
      "La taille exacte de votre écran et de votre fenêtre fait partie des signaux les plus discriminants : peu de machines partagent exactement la même combinaison.",
      true, true);

    var tz = "inconnu";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "inconnu"; } catch (e) {}
    poste("Fuseau horaire", tz,
      "Votre fuseau se lit sans permission. Il vous situe dans le monde — et, croisé avec la langue, il désigne souvent votre province.",
      tz !== "inconnu", true);

    var langues = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]).filter(Boolean);
    poste("Langues déclarées", langues.join(", ") || "non exposées",
      "La liste ordonnée de vos langues. Un profil fr-CA + en-CA n'a pas la même rareté qu'un profil en-US : la rareté, c'est l'identification.",
      langues.length > 0, true);

    var gpc = navigator.globalPrivacyControl === true;
    poste("Global Privacy Control (GPC)", gpc ? "ACTIF — votre navigateur demande de ne pas vendre ni partager vos données" : "absent ou inactif",
      "Le GPC est un signal légal reconnu dans plusieurs juridictions : quand il est actif, il parle pour vous à chaque site. Son absence ne veut pas dire que vous consentez — seulement que rien ne le dit pour vous.",
      !gpc, true);

    var dnt = navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.msDoNotTrack === "1";
    poste("Do Not Track (DNT)", dnt ? "demandé" : "non demandé",
      "L'ancien signal « ne me suivez pas ». La plupart des régies l'ignorent ; il est rapporté ici pour mémoire, pas comme une protection.",
      false);

    var rtc = await testWebRTC(!!options.avecStun, 3000);
    var valeurRtc, lectureRtc, signalRtc;
    if (rtc.adressesPubliques.length) {
      valeurRtc = "adresse publique visible : " + rtc.adressesPubliques.join(", ");
      lectureRtc = "Par le WebRTC, un site peut apprendre l'adresse publique de votre connexion — y compris, dans plusieurs configurations, celle qui se cache derrière un VPN mal réglé.";
      signalRtc = true;
    } else if (rtc.adressesLocales.length) {
      valeurRtc = "adresse locale visible : " + rtc.adressesLocales.join(", ");
      lectureRtc = "Votre adresse sur le réseau local fuit par le WebRTC : un site la lit sans permission. Elle vous situe dans votre réseau de maison ou d'entreprise.";
      signalRtc = true;
    } else if (rtc.masquees) {
      valeurRtc = "masquée par le navigateur (candidats .local)";
      lectureRtc = "Votre navigateur masque l'adresse locale derrière un nom éphémère : c'est la protection intégrée moderne, et elle tient ici.";
      signalRtc = false;
    } else {
      valeurRtc = "aucun candidat lisible dans le délai";
      lectureRtc = "Aucune adresse n'a été révélée pendant le test : soit le WebRTC est bloqué, soit il n'a rien produit dans le délai. Dans les deux cas, rien n'a fui ici.";
      signalRtc = false;
    }
    poste("WebRTC — adresses réseau", valeurRtc, lectureRtc, signalRtc, true);

    var cookieOk = testCookiePremierePartie();
    poste("Cookies de première partie",
      cookieOk ? "acceptés (test posé, relu, effacé)" : "refusés ou bloqués",
      "Le test a posé un cookie témoin à ce site, l'a relu, puis l'a effacé. Les cookies de première partie servent la session ; ce sont ceux des TIERS qui relient les sites entre eux.",
      cookieOk, true);
    poste("Cookies tiers — persistance",
      "non mesurable depuis une page statique",
      "Lire si un cookie posé par un autre domaine revient exige la coopération de ce domaine : le navigateur interdit la lecture inter-origines, et ce site ne s'entendra avec aucun pisteur pour vous tester. Ce qui se mesure, c'est le test de blocage ci-dessous : si les domaines de traçage ne se chargent même pas, leurs cookies ne se posent pas.",
      false);

    poste("Matériel déclaré",
      "cœurs logiques : " + (navigator.hardwareConcurrency || "non exposé") +
      " · mémoire déclarée : " + (navigator.deviceMemory ? navigator.deviceMemory + " Go (plafonnée)" : "non exposée") +
      " · points de contact : " + (navigator.maxTouchPoints != null ? navigator.maxTouchPoints : "non exposé"),
      "Le nombre de cœurs et la mémoire déclarée resserrent encore la combinaison. Pris un à un, ces signaux sont banals ; ensemble, ils composent une empreinte.",
      !!navigator.hardwareConcurrency);

    var signaux = postes.filter(function (p) { return p.note && p.signal; }).length;
    var total = postes.filter(function (p) { return p.note; }).length;
    await verserAuJournal("audit", "Audit de surface lancé — " + signaux + " signaux forts sur " + total + " ; canvas " + (hashCanvas ? hashCanvas.slice(0, 12) + "…" : "non lisible") + " ; WebGL " + (gl ? "lisible" : "non lisible") + " ; polices " + polices.length + "/" + POLICES_CANDIDATES.length + " ; WebRTC " + (rtc.adressesPubliques.length || rtc.adressesLocales.length ? "adresse visible" : rtc.masquees ? "masquée" : "rien de lisible"));
    enregistrerResultat("audit", {
      date: horodatage(new Date()),
      signaux: signaux,
      total: total,
      empreinteCanvas: hashCanvas,
      webgl: gl ? "lisible" : "non lisible",
      policesDetectees: polices.length,
      policesSondees: POLICES_CANDIDATES.length
    });
    return { postes: postes, signaux: signaux, total: total, empreinteCanvas: hashCanvas };
  }


  /* ------------------------------------------------------------------ */
  /* Fonction 2 — DESTINATION : l'espion inverse                         */
  /* Ce qu'on ne sait pas, ce qu'on ne voit pas : quand on va sur un     */
  /* site, qu'est-ce qui est récolté, qu'est-ce qui s'en va à certains   */
  /* endroits, dans quel but, pourquoi. Cette fonction répond depuis     */
  /* le Registre des conditions — les documents officiels des            */
  /* plateformes, lus en entier par le registre — et rien d'autre :      */
  /* les données vivent dans module-destinations-registre.js, avec       */
  /* leurs dates. Ici, on ne fait que servir et consigner.               */
  /* ------------------------------------------------------------------ */

  function destinations() {
    var D = window.SOPHIA_DESTINATIONS || [];
    return D.map(function (p) { return { id: p.id, nom: p.nom }; });
  }

  async function destination(id) {
    var D = window.SOPHIA_DESTINATIONS || [];
    var trouvee = null;
    for (var i = 0; i < D.length; i++) if (D[i].id === id) { trouvee = D[i]; break; }
    if (!trouvee) return null;
    await verserAuJournal("destination", "Destination consultée — " + trouvee.nom + " : " + trouvee.postes.length + " postes documentés depuis le Registre des conditions (lecture du " + trouvee.lecture + ").");
    return trouvee;
  }

  /* ------------------------------------------------------------------ */
  /* Fonction 3 — Générateur de bruit de profil (brouiller sa publicité) */
  /* De vraies requêtes de recherche leurres, générées depuis des        */
  /* banques de mots LOCALES, émises vers DuckDuckGo — un moteur qui     */
  /* déclare ne pas profiler. Le bruit vise le PROFIL : il ajoute des     */
  /* signaux d'intérêt leurres à ceux que les plateformes récoltent.     */
  /* JAMAIS de clic publicitaire, JAMAIS de requête vers un régisseur :  */
  /* ce serait de la fraude publicitaire, et ce n'est pas le camp de     */
  /* cet outil. Le bruit dilue ; il n'efface pas.                        */
  /* ------------------------------------------------------------------ */

  var BANQUES_BRUIT = {
    "Jardinage": ["tomates en zone froide", "compost maison", "semis intérieurs", "taille des pommiers", "vivaces rustiques", "paillis de cèdre", "potager en bacs", "lutter contre les pucerons", "calendrier de semis québec", "fines herbes en pot"],
    "Cuisine": ["recettes de mijoteuse", "pain maison sans pétrissage", "confitures de fraises", "tourtière traditionnelle", "substituts au beurre", "batch cooking dimanche", "recettes sans gluten", "sirop d'érable cuisine", "conservation des légumes", "gâteau aux carottes"],
    "Voyages": ["randonnée charlevoix", "chalet à louer laurentides", "quoi visiter à québec", "road trip gaspésie", "auberges îles de la madeleine", "camping parc national", "vols pas chers montréal", "itinéraire côte nord", "pourvoirie pêche", "vélo route verte"],
    "Bricolage": ["réparer un robinet qui fuit", "peinture extérieure maison", "isoler un grenier", "patio en bois traité", "étagères sur mesure", "calfeutrage fenêtres", "réparation de vélo", "affûter une scie", "plancher flottant pose", "détecteur de montants"],
    "Sports et plein air": ["pêche sur glace", "raquette sentiers québec", "ski de fond débutant", "kayak rivière", "entraînement 5 km", "vélo de montagne", "escalade intérieure", "patinage extérieur", "course en sentier", "canot camping"],
    "Musique": ["apprendre le piano adulte", "guitare acoustique débutant", "chanson québécoise années 70", "vinyles occasions", "ukulele accords", "harmonica diatonique", "concerts classiques montréal", "batterie électronique silencieuse", "solfège pour débutants", "banjo cinq cordes"],
    "Lecture et culture": ["romans historiques québec", "histoire du québec", "astronomie amateur", "photographie argentique", "échecs pour débutants", "club de lecture", "poésie québécoise", "bandes dessinées franco belges", "documentaires nature", "balados histoire"],
    "Maison et famille": ["entretien de pelouse", "déneigement toit", "chiens de petite taille", "chats hypoallergéniques", "observation des oiseaux", "tricot et laine", "jeux de société famille", "cours de natation enfants", "rénovation salle de bain", "économies chauffage hiver"],
    "Technologie douce": ["véhicules électriques hiver", "panneaux solaires maison", "domotique simple", "imprimante 3d débutant", "linux pour débutants", "sauvegarde photos famille", "antenne tv numérique", "radio amateur", "station météo maison", "batteries domestiques"]
  };

  var FORMES_BRUIT = [
    function (s) { return s; },
    function (s) { return "meilleur " + s; },
    function (s) { return s + " pour débutants"; },
    function (s) { return "comment choisir " + s; },
    function (s) { return s + " avis"; },
    function (s) { return s + " pas cher"; },
    function (s) { return "guide " + s; },
    function (s) { return s + " près de chez moi"; }
  ];

  function genererRequete(categories) {
    var cats = (categories && categories.length ? categories : Object.keys(BANQUES_BRUIT))
      .filter(function (c) { return BANQUES_BRUIT[c]; });
    if (!cats.length) cats = Object.keys(BANQUES_BRUIT);
    var cat = cats[Math.floor(Math.random() * cats.length)];
    var banque = BANQUES_BRUIT[cat];
    var sujet = banque[Math.floor(Math.random() * banque.length)];
    var forme = FORMES_BRUIT[Math.floor(Math.random() * FORMES_BRUIT.length)];
    return { requete: forme(sujet), categorie: cat };
  }

  var bruit = { actif: false, minuteur: null, compteur: 0, categories: [], cadenceMs: 45000 };

  function emettreUnBruit() {
    if (!bruit.actif) return;
    var q = genererRequete(bruit.categories);
    var url = CONFIG.pointBruit + encodeURIComponent(q.requete);
    // Requête réelle, en mode no-cors : la réponse est opaque — on sait
    // qu'elle est partie, on ne lit rien en retour, et c'est très bien :
    // cet outil émet un signal, il ne récolte rien.
    fetch(url, { mode: "no-cors", cache: "no-store", credentials: "omit" }).then(function () {}, function () {});
    bruit.compteur++;
    if (CONFIG.surEmission) {
      try { CONFIG.surEmission({ heure: new Date(), requete: q.requete, categorie: q.categorie, numero: bruit.compteur }); } catch (e) {}
    }
    verserAuJournal("bruit-requete", "Requête leurre nº " + bruit.compteur + " [" + q.categorie + "] : " + q.requete);
    var jitter = 0.75 + Math.random() * 0.5;
    bruit.minuteur = setTimeout(emettreUnBruit, Math.round(bruit.cadenceMs * jitter));
  }

  function demarrerBruit(categories, cadenceMs) {
    if (bruit.actif) return { deja: true, compteur: bruit.compteur };
    bruit.actif = true;
    bruit.compteur = 0;
    bruit.categories = (categories || []).slice();
    bruit.cadenceMs = Math.max(5000, cadenceMs || 45000);
    verserAuJournal("bruit-demarre", "Bruit de profil démarré par la personne — catégories : " + (bruit.categories.length ? bruit.categories.join(", ") : "toutes") + " ; cadence ≈ " + Math.round(bruit.cadenceMs / 1000) + " s ; cible : signaux d'intérêt seulement, aucun clic publicitaire.");
    emettreUnBruit();
    return { deja: false };
  }

  function arreterBruit() {
    if (!bruit.actif) return { etaitActif: false, compteur: bruit.compteur };
    bruit.actif = false;
    if (bruit.minuteur) { clearTimeout(bruit.minuteur); bruit.minuteur = null; }
    var n = bruit.compteur;
    verserAuJournal("bruit-arrete", "Bruit de profil arrêté par la personne — " + n + " requêtes leurres émises pendant la session.");
    return { etaitActif: true, compteur: n };
  }

  /* ------------------------------------------------------------------ */
  /* Fonction 4 — Test de blocage : vos défenses actuelles, éprouvées    */
  /* On tente de charger une ressource minuscule depuis des domaines de  */
  /* traçage publics et documentés, avec un délai borné. Si la requête   */
  /* aboutit, le domaine vous atteint depuis ce navigateur ; si elle est */
  /* rejetée ou expire, quelque chose la bloque (bloqueur, DNS filtrant, */
  /* navigateur durci) — ou le réseau est coupé, ce que le résultat dit. */
  /* ------------------------------------------------------------------ */

  var DOMAINES_TRACAGE = [
    { domaine: "www.google-analytics.com", proprietaire: "Google — mesure d'audience Analytics" },
    { domaine: "www.googletagmanager.com", proprietaire: "Google — gestionnaire de balises" },
    { domaine: "pagead2.googlesyndication.com", proprietaire: "Google — publicité AdSense" },
    { domaine: "ad.doubleclick.net", proprietaire: "Google — publicité DoubleClick" },
    { domaine: "connect.facebook.net", proprietaire: "Meta — pixel Facebook" },
    { domaine: "bat.bing.com", proprietaire: "Microsoft — publicité Bing / UET" },
    { domaine: "analytics.twitter.com", proprietaire: "X — mesure publicitaire" },
    { domaine: "px.ads.linkedin.com", proprietaire: "LinkedIn (Microsoft) — Insight Tag" },
    { domaine: "ct.pinterest.com", proprietaire: "Pinterest — balise de conversion" },
    { domaine: "tr.snapchat.com", proprietaire: "Snap — pixel publicitaire" },
    { domaine: "analytics.tiktok.com", proprietaire: "TikTok — mesure publicitaire" },
    { domaine: "static.criteo.net", proprietaire: "Criteo — reciblage publicitaire" }
  ];

  function sonderDomaine(entree, delaiMs) {
    return new Promise(function (resolve) {
      var url = "https://" + entree.domaine + "/favicon.ico?ce=" + Date.now() + "-" + Math.floor(Math.random() * 1e9);
      var manette = ("AbortController" in window) ? new AbortController() : null;
      var signal = manette ? manette.signal : undefined;
      var expire = setTimeout(function () { if (manette) manette.abort(); }, delaiMs);
      var debut = Date.now();
      fetch(url, { mode: "no-cors", cache: "no-store", credentials: "omit", signal: signal }).then(function () {
        clearTimeout(expire);
        resolve({ domaine: entree.domaine, proprietaire: entree.proprietaire, etat: "passé", ms: Date.now() - debut });
      }).catch(function () {
        clearTimeout(expire);
        resolve({ domaine: entree.domaine, proprietaire: entree.proprietaire, etat: "bloqué ou injoignable", ms: Date.now() - debut });
      });
    });
  }

  async function testerBlocage(delaiMs) {
    var delai = delaiMs || 5000;
    var resultats = await Promise.all(DOMAINES_TRACAGE.map(function (d) { return sonderDomaine(d, delai); }));
    var bloques = resultats.filter(function (r) { return r.etat !== "passé"; }).length;
    // V2 — le test est consigné DOMAINE PAR DOMAINE : chaque résultat
    // devient une entrée datée du journal chaîné, relisible à la visite
    // suivante (dernierTestBlocage, plus bas, les reconstruit). Le bilan
    // suit, comme avant. La mémoire du contre-espion persiste donc entre
    // les visites, bornée à l'appareil : rien ne sort d'ici.
    for (var i = 0; i < resultats.length; i++) {
      var r = resultats[i];
      await verserAuJournal("blocage-domaine", r.domaine + " — " + r.etat + " — " + r.ms + " ms — " + r.proprietaire);
    }
    await verserAuJournal("test-blocage", "Test de blocage exécuté — " + bloques + "/" + resultats.length + " domaines de traçage bloqués ou injoignables ; " + (resultats.length - bloques) + " passés.");
    enregistrerResultat("blocage", {
      date: horodatage(new Date()),
      bloques: bloques,
      total: resultats.length,
      domaines: resultats.map(function (x) { return { domaine: x.domaine, proprietaire: x.proprietaire, etat: x.etat, ms: x.ms }; })
    });
    return { resultats: resultats, bloques: bloques, total: resultats.length };
  }

  /* Relire le dernier test de blocage DEPUIS LE JOURNAL — pas depuis   */
  /* une mémoire de session. C'est la preuve que la consignation tient  */
  /* d'une visite à l'autre : on retrouve le bilan, puis on remonte les */
  /* entrées « blocage-domaine » contiguës qui le précèdent.            */
  function dernierTestBlocage() {
    var idx = -1;
    for (var i = journal.entrees.length - 1; i >= 0; i--) {
      if (journal.entrees[i].type === "test-blocage") { idx = i; break; }
    }
    if (idx === -1) return null;
    var bilan = journal.entrees[idx];
    var m = /(\d+)\/(\d+) domaines/.exec(bilan.detail);
    var resultats = [];
    for (var j = idx - 1; j >= 0; j--) {
      var e = journal.entrees[j];
      if (e.type !== "blocage-domaine") break;
      var parts = e.detail.split(" — ");
      if (parts.length >= 3) {
        resultats.unshift({
          domaine: parts[0],
          etat: parts[1],
          ms: parseInt(parts[2], 10),
          proprietaire: parts.slice(3).join(" — "),
          horodatage: e.horodatage
        });
      }
    }
    return {
      date: bilan.horodatage,
      bloques: m ? parseInt(m[1], 10) : null,
      total: m ? parseInt(m[2], 10) : null,
      resultats: resultats
    };
  }

  /* ------------------------------------------------------------------ */
  /* Fonction 5 — Inventaire des permissions réelles de ce navigateur    */
  /* Lecture seule : l'outil LIT les états que le navigateur expose      */
  /* (Permissions API) et énumère les appareils. Il ne DEMANDE rien :    */
  /* aucune permission n'est sollicitée par l'outil, aucune fenêtre      */
  /* d'autorisation n'est déclenchée par lui. Les changements d'état     */
  /* pendant la session sont versés au journal chaîné.                  */
  /* ------------------------------------------------------------------ */

  var PERMISSIONS_SONDEES = [
    { nom: "geolocation", etiquette: "Géolocalisation" },
    { nom: "notifications", etiquette: "Notifications" },
    { nom: "camera", etiquette: "Caméra" },
    { nom: "microphone", etiquette: "Microphone" },
    { nom: "clipboard-read", etiquette: "Lecture du presse-papiers" },
    { nom: "clipboard-write", etiquette: "Écriture du presse-papiers" },
    { nom: "persistent-storage", etiquette: "Stockage persistant" },
    { nom: "midi", etiquette: "Appareils MIDI" },
    { nom: "accelerometer", etiquette: "Accéléromètre" },
    { nom: "gyroscope", etiquette: "Gyroscope" },
    { nom: "magnetometer", etiquette: "Magnétomètre" },
    { nom: "background-sync", etiquette: "Synchronisation en arrière-plan" }
  ];

  var etatsConnus = {};
  var ecouteInstallee = false;

  function traduireEtat(state) {
    if (state === "granted") return "accordée";
    if (state === "denied") return "refusée";
    if (state === "prompt") return "à demander (pas encore tranché)";
    return String(state);
  }

  async function inventairePermissions() {
    var lignes = [];
    if (navigator.permissions && navigator.permissions.query) {
      for (var i = 0; i < PERMISSIONS_SONDEES.length; i++) {
        var p = PERMISSIONS_SONDEES[i];
        try {
          var statut = await navigator.permissions.query({ name: p.nom });
          lignes.push({ nom: p.nom, etiquette: p.etiquette, etat: traduireEtat(statut.state), expose: true });
          etatsConnus[p.nom] = statut.state;
          if (!ecouteInstallee) {
            (function (nom, etiquette, st) {
              try {
                st.addEventListener("change", function () {
                  var avant = etatsConnus[nom];
                  etatsConnus[nom] = st.state;
                  verserAuJournal("permission-changee", "Permission « " + etiquette + " » (" + nom + ") : " + traduireEtat(avant) + " → " + traduireEtat(st.state) + ", pendant la session.");
                  if (CONFIG.surChangementPermission) {
                    try { CONFIG.surChangementPermission(nom, traduireEtat(avant), traduireEtat(st.state)); } catch (e) {}
                  }
                });
              } catch (e) { /* écoute non supportée pour cette permission */ }
            })(p.nom, p.etiquette, statut);
          }
        } catch (e) {
          lignes.push({ nom: p.nom, etiquette: p.etiquette, etat: "non exposée par ce navigateur", expose: false });
        }
      }
      ecouteInstallee = true;
    } else {
      PERMISSIONS_SONDEES.forEach(function (p) {
        lignes.push({ nom: p.nom, etiquette: p.etiquette, etat: "Permissions API absente de ce navigateur", expose: false });
      });
    }

    var appareils = { audioIn: 0, videoIn: 0, audioOut: 0, etiquettesVisibles: false, erreur: null };
    if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
      try {
        var devs = await navigator.mediaDevices.enumerateDevices();
        devs.forEach(function (d) {
          if (d.kind === "audioinput") appareils.audioIn++;
          else if (d.kind === "videoinput") appareils.videoIn++;
          else if (d.kind === "audiooutput") appareils.audioOut++;
          if (d.label) appareils.etiquettesVisibles = true;
        });
      } catch (e) { appareils.erreur = "énumération refusée"; }
    } else {
      appareils.erreur = "énumération non supportée par ce navigateur";
    }

    var accordees = lignes.filter(function (l) { return l.etat === "accordée"; }).length;
    await verserAuJournal("permissions", "Inventaire des permissions lu — " + accordees + " accordée(s) sur " + lignes.length + " sondées ; appareils : " + appareils.videoIn + " caméra(s), " + appareils.audioIn + " micro(s), " + appareils.audioOut + " sortie(s) audio dénombrées (noms " + (appareils.etiquettesVisibles ? "visibles" : "masqués sans permission") + ").");
    enregistrerResultat("permissions", {
      date: horodatage(new Date()),
      accordees: accordees,
      total: lignes.length,
      appareils: { cameras: appareils.videoIn, micros: appareils.audioIn, sortiesAudio: appareils.audioOut }
    });
    return { lignes: lignes, appareils: appareils };
  }

  /* ------------------------------------------------------------------ */
  /* V2 — Le REÇU-PIÈCE de l'audit                                       */
  /* Le même geste que le reçu de visite de l'extension, côté page :    */
  /* une pièce structurée que la personne GARDE — date, résultats par   */
  /* fonction, empreintes du journal et tête du journal — signée de sa  */
  /* propre empreinte. Sa revérification est interne et hors ligne :    */
  /* (a) l'empreinte du contenu canonique recalcule ; (b) le digest du  */
  /* journal se recalcule depuis la seule liste des sceaux (digest =    */
  /* SHA-256(digest précédent + sceau), depuis GENÈSE) ; (c) la tête    */
  /* annoncée est le dernier sceau de la liste. MATCH si tout tient,    */
  /* ÉCART nommé sinon. Le reçu couvre le journal jusqu'à l'entrée qui  */
  /* précède son émission ; l'émission elle-même est consignée ensuite, */
  /* comme toute action de l'outil. Borne : le reçu prouve ce que       */
  /* l'outil a fait et consigné sur cet appareil — rien de plus.        */
  /* ------------------------------------------------------------------ */

  var TYPE_RECU = "recu-contre-espion-sophia";

  function resultatsPourRecu() {
    var blocage = derniersResultats.blocage;
    if (!blocage) {
      var relu = dernierTestBlocage();
      if (relu) {
        blocage = {
          date: relu.date,
          bloques: relu.bloques,
          total: relu.total,
          domaines: relu.resultats.map(function (x) { return { domaine: x.domaine, proprietaire: x.proprietaire, etat: x.etat, ms: x.ms }; }),
          source: "relu du journal chaîné"
        };
      }
    }
    var consultations = 0, requetesBruit = 0;
    journal.entrees.forEach(function (e) {
      if (e.type === "destination") consultations++;
      if (e.type === "bruit-requete") requetesBruit++;
    });
    return {
      audit: derniersResultats.audit,
      destination: { consultationsConsignees: consultations },
      bruit: { requetesLeurresConsignees: requetesBruit },
      blocage: blocage,
      permissions: derniersResultats.permissions
    };
  }

  function objetCanoniqueRecu(r) {
    return {
      type: TYPE_RECU,
      version: 1,
      emis_le: r.emis_le,
      outil: "SoPHIa — Contre-espion (niveau page Web)",
      resultats: r.resultats,
      journal: {
        nombre: r.journal.nombre,
        digest: r.journal.digest,
        tete: r.journal.tete,
        couvre_seq: r.journal.couvre_seq,
        empreintes: r.journal.empreintes
      }
    };
  }

  async function emettreRecu() {
    var entrees = journal.entrees;
    var recu = objetCanoniqueRecu({
      emis_le: horodatage(new Date()),
      resultats: resultatsPourRecu(),
      journal: {
        nombre: entrees.length,
        digest: journal.digest,
        tete: entrees.length ? entrees[entrees.length - 1].sceau : "GENÈSE",
        couvre_seq: entrees.length ? entrees[entrees.length - 1].seq : -1,
        empreintes: entrees.map(function (e) { return e.sceau; })
      }
    });
    recu.empreinte_sha256 = await sha256Hex(JSON.stringify(recu));
    await verserAuJournal("recu-emis", "Reçu-pièce émis — il couvre le journal jusqu'à l'entrée nº " + recu.journal.couvre_seq + " (" + recu.journal.nombre + " entrées, digest " + recu.journal.digest.slice(0, 12) + "…) ; empreinte du reçu " + recu.empreinte_sha256.slice(0, 12) + "…");
    return recu;
  }

  async function verifierRecu(recu) {
    if (!recu || typeof recu !== "object") return { match: false, raison: "Ce contenu n'est pas un reçu lisible." };
    if (recu.type !== TYPE_RECU) return { match: false, raison: "Ce fichier n'est pas un reçu-pièce du Contre-espion." };
    if (!recu.journal || !Array.isArray(recu.journal.empreintes) || typeof recu.empreinte_sha256 !== "string") {
      return { match: false, raison: "Reçu incomplet : il manque les empreintes du journal ou l'empreinte du reçu." };
    }
    var canonique = objetCanoniqueRecu(recu);
    var recalculee = await sha256Hex(JSON.stringify(canonique));
    if (recalculee !== recu.empreinte_sha256) {
      return { match: false, raison: "l'empreinte du contenu ne recalcule pas — le reçu a été modifié depuis son émission", empreinteRecalculee: recalculee, empreinteStockee: recu.empreinte_sha256 };
    }
    var digest = "GENÈSE";
    for (var i = 0; i < recu.journal.empreintes.length; i++) {
      digest = await sha256Hex(digest + recu.journal.empreintes[i]);
    }
    if (digest !== recu.journal.digest) {
      return { match: false, raison: "le digest du journal ne se recalcule pas depuis ses empreintes", empreinteRecalculee: recalculee, empreinteStockee: recu.empreinte_sha256 };
    }
    var tete = recu.journal.empreintes.length ? recu.journal.empreintes[recu.journal.empreintes.length - 1] : "GENÈSE";
    if (tete !== recu.journal.tete) {
      return { match: false, raison: "la tête annoncée n'est pas le dernier sceau de la liste des empreintes", empreinteRecalculee: recalculee, empreinteStockee: recu.empreinte_sha256 };
    }
    if (recu.journal.nombre !== recu.journal.empreintes.length) {
      return { match: false, raison: "le nombre d'entrées annoncé ne correspond pas à la liste des empreintes", empreinteRecalculee: recalculee, empreinteStockee: recu.empreinte_sha256 };
    }
    return { match: true, empreinteRecalculee: recalculee, empreinteStockee: recu.empreinte_sha256, emisLe: recu.emis_le, nombre: recu.journal.nombre };
  }

  function texteRecu(recu) {
    var L = [];
    L.push("REÇU-PIÈCE — LE CONTRE-ESPION (SoPHIa)");
    L.push("Émis le : " + recu.emis_le);
    L.push("");
    var r = recu.resultats || {};
    L.push("Résultats par fonction, tels que consignés sur cet appareil :");
    if (r.audit) L.push("- Audit de surface (" + r.audit.date + ") : " + r.audit.signaux + " signaux forts sur " + r.audit.total + " ; empreinte canvas " + (r.audit.empreinteCanvas ? r.audit.empreinteCanvas.slice(0, 16) + "…" : "non lisible") + ".");
    else L.push("- Audit de surface : pas encore exécuté sur cet appareil.");
    if (r.destination) L.push("- Destination (l'espion inverse) : " + r.destination.consultationsConsignees + " consultation(s) consignée(s) au journal.");
    if (r.bruit) L.push("- Bruit de profil : " + r.bruit.requetesLeurresConsignees + " requête(s) leurre(s) consignée(s) au journal.");
    if (r.blocage) L.push("- Test de blocage (" + r.blocage.date + ") : " + r.blocage.bloques + "/" + r.blocage.total + " domaines bloqués ou injoignables" + (r.blocage.domaines ? " — " + r.blocage.domaines.map(function (d) { return d.domaine + " : " + d.etat; }).join(" ; ") : "") + ".");
    else L.push("- Test de blocage : pas encore exécuté sur cet appareil.");
    if (r.permissions) L.push("- Permissions du navigateur (" + r.permissions.date + ") : " + r.permissions.accordees + " accordée(s) sur " + r.permissions.total + " sondées.");
    else L.push("- Permissions du navigateur : pas encore lues sur cet appareil.");
    L.push("");
    L.push("Journal chaîné : " + recu.journal.nombre + " entrée(s), jusqu'à l'entrée nº " + recu.journal.couvre_seq + ".");
    L.push("Tête du journal : " + recu.journal.tete);
    L.push("Digest du journal : " + recu.journal.digest);
    L.push("Empreinte SHA-256 de ce reçu : " + recu.empreinte_sha256);
    L.push("");
    L.push("Ce reçu prouve ce que l'outil a fait et consigné sur l'appareil de");
    L.push("la personne, et que rien n'y a été retouché depuis l'émission.");
    L.push("Il ne prouve rien au-delà — ni ce qu'une plateforme détient, ni la");
    L.push("vérité du monde. Sa revérification se fait hors ligne, sur la page");
    L.push("du Contre-espion ou par recalcul des formules ci-dessus.");
    return L.join("\n");
  }

  /* ------------------------------------------------------------------ */
  /* V2 — Le PROFIL DE CHOIX configure ce poste                          */
  /* La page des choix (mes-choix.html) annonçait le déverrouillage :   */
  /* le jour venu, la mémoire du téléphone lira le profil, vérifiera    */
  /* son empreinte, et configurera l'espion pour effectuer EXACTEMENT   */
  /* les options cochées. Ici, côté page, le même geste est livré : le  */
  /* profil est importé, revérifié par la fonction même du module des   */
  /* choix (window.MesChoix — même format canonique, même empreinte),   */
  /* et seulement alors appliqué : les options cochées du domaine       */
  /* « l'espion » marquent les fonctions de cette page ACTIVES ; les    */
  /* autres fonctions de la page restent OFFERTES. Un profil en ÉCART   */
  /* est refusé et dit — rien n'est appliqué. Borne dite : sur cette    */
  /* page, le profil règle la configuration présentée ; il ne ferme     */
  /* pas l'outil (les fonctions offertes restent essayables) et il ne   */
  /* remplace pas l'activation du produit, qui appliquera le profil     */
  /* sur le téléphone.                                                  */
  /* ------------------------------------------------------------------ */

  var CLE_PROFIL = "sophia-contre-espion-profil-v1";

  // Quelle option de l'espion gouverne quelle fonction de cette page.
  var PROFIL_FONCTIONS = {
    "observer-inverse": ["audit", "destination"],
    "journal-chaine": ["journal", "recu"],
    "bruit-profil": ["bruit"],
    "blocage-categories": ["blocage"]
  };

  var FONCTIONS_PAGE = [
    { id: "audit", nom: "Audit de surface" },
    { id: "destination", nom: "Destination — l'espion inverse" },
    { id: "bruit", nom: "Bruit de profil" },
    { id: "blocage", nom: "Test de blocage" },
    { id: "permissions", nom: "Permissions du navigateur" },
    { id: "journal", nom: "Journal chaîné" },
    { id: "recu", nom: "Reçu-pièce de l'audit" }
  ];

  var profilApplique = null; // { profil, verification, etats }

  function calculerEtats(verification) {
    var MC = window.MesChoix;
    var domaineEspion = null;
    MC.CATALOGUE.forEach(function (d) { if (d.id === "espion") domaineEspion = d; });
    var idsEspion = domaineEspion ? domaineEspion.options.map(function (o) { return o.id; }) : [];
    var cochesValides = verification.options.map(function (o) { return o.id; });
    var cocheesEspion = cochesValides.filter(function (id) { return idsEspion.indexOf(id) !== -1; });
    var parFonction = {};
    FONCTIONS_PAGE.forEach(function (f) { parFonction[f.id] = { etat: "offerte", option: null }; });
    cocheesEspion.forEach(function (id) {
      (PROFIL_FONCTIONS[id] || []).forEach(function (fid) {
        if (parFonction[fid]) { parFonction[fid].etat = "active"; parFonction[fid].option = id; }
      });
    });
    var sansPage = cocheesEspion.filter(function (id) { return !PROFIL_FONCTIONS[id]; })
      .map(function (id) { return MC.optionParId(id); });
    return {
      parFonction: parFonction,
      cocheesEspion: cocheesEspion.map(function (id) { return MC.optionParId(id); }),
      sansPage: sansPage,
      autresDomaines: cochesValides.filter(function (id) { return idsEspion.indexOf(id) === -1; }).length,
      inconnues: verification.inconnues || []
    };
  }

  async function importerProfil(profil, options) {
    options = options || {};
    var MC = window.MesChoix;
    if (!MC || typeof MC.verifierProfil !== "function") {
      return { ok: false, raison: "Le module des choix n'est pas chargé sur cette page : le profil ne peut pas être revérifié, donc il n'est pas appliqué." };
    }
    var v = await MC.verifierProfil(profil);
    if (!v.valide) {
      profilApplique = null;
      if (!options.sansConsigner) await verserAuJournal("profil-refuse", "Profil de choix refusé — " + v.raison);
      return { ok: false, raison: v.raison };
    }
    if (!v.match) {
      profilApplique = null;
      if (!options.sansConsigner) await verserAuJournal("profil-refuse", "Profil de choix refusé — ÉCART : l'empreinte ne recalcule pas (recalculée " + v.empreinteRecalculee.slice(0, 12) + "…, consignée " + v.empreinteStockee.slice(0, 12) + "…).");
      return { ok: false, match: false, raison: "ÉCART — l'empreinte de ce profil ne recalcule pas : il a été modifié depuis sa création. Rien n'est appliqué.", empreinteRecalculee: v.empreinteRecalculee, empreinteStockee: v.empreinteStockee };
    }
    var etats = calculerEtats(v);
    profilApplique = { profil: profil, verification: v, etats: etats };
    if (!options.depuisStockage) {
      try { localStorage.setItem(CLE_PROFIL, JSON.stringify(profil)); } catch (e) {}
    }
    if (!options.sansConsigner) {
      await verserAuJournal("profil-applique", "Profil de choix importé et revérifié MATCH (créé le " + v.creeLe + ", catalogue " + v.versionCatalogue + ") — domaine de l'espion : " + etats.cocheesEspion.length + " option(s) cochée(s) ; fonctions actives : " + FONCTIONS_PAGE.filter(function (f) { return etats.parFonction[f.id].etat === "active"; }).map(function (f) { return f.nom; }).join(", ") + ".");
    }
    return { ok: true, match: true, verification: v, etats: etats };
  }

  async function chargerProfilStocke() {
    var brut = null;
    try { brut = localStorage.getItem(CLE_PROFIL); } catch (e) {}
    if (!brut) return { ok: false, raison: "Aucun profil gardé sur cet appareil." };
    var profil;
    try { profil = JSON.parse(brut); } catch (e) {
      try { localStorage.removeItem(CLE_PROFIL); } catch (e2) {}
      return { ok: false, raison: "Le profil gardé sur cet appareil n'est plus lisible : il a été retiré." };
    }
    var r = await importerProfil(profil, { depuisStockage: true, sansConsigner: true });
    if (!r.ok) { try { localStorage.removeItem(CLE_PROFIL); } catch (e) {} }
    return r;
  }

  function oublierProfil() {
    profilApplique = null;
    try { localStorage.removeItem(CLE_PROFIL); } catch (e) {}
  }

  /* ------------------------------------------------------------------ */
  /* API publique                                                        */
  /* ------------------------------------------------------------------ */

  window.sophiaContreEspion = {
    configurer: configurer,
    auditerSurface: auditerSurface,
    destinations: destinations,
    destination: destination,
    demarrerBruit: demarrerBruit,
    arreterBruit: arreterBruit,
    bruitActif: function () { return bruit.actif; },
    categoriesBruit: function () { return Object.keys(BANQUES_BRUIT); },
    testerBlocage: testerBlocage,
    domainesTracage: function () { return DOMAINES_TRACAGE.slice(); },
    inventairePermissions: inventairePermissions,
    journal: {
      verser: verserAuJournal,
      entrees: function () { return journal.entrees.slice(); },
      digest: function () { return journal.digest; },
      exporter: exporterJournal,
      verifier: verifierChaine,
      effacer: effacerJournal,
      dernierTestBlocage: dernierTestBlocage
    },
    resultats: function () { return JSON.parse(JSON.stringify(derniersResultats)); },
    recu: {
      emettre: emettreRecu,
      verifier: verifierRecu,
      texte: texteRecu,
      type: TYPE_RECU
    },
    profil: {
      importer: importerProfil,
      chargerStocke: chargerProfilStocke,
      oublier: oublierProfil,
      actuel: function () { return profilApplique; },
      fonctionsPage: function () { return FONCTIONS_PAGE.slice(); }
    }
  };
})();
