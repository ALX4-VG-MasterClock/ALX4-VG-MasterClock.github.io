/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Détecteur de collecte excessive.
 *
 * Spécification d'Alexandre Vautour Gagnon (30 novembre 2026, mot pour mot) :
 * « analyser les formulaires et paramètres d'un site pour repérer les champs
 * ou suivis qui semblent recueillir plus d'information que nécessaire ».
 *
 * Fonctionnement : 100 % local, dans le navigateur. Aucun appel réseau.
 * L'outil ne peut pas aller lire l'adresse d'un site (le navigateur
 * l'interdit — règles CORS) : la voie d'entrée est le COLLAGE du code
 * source d'une page ou d'un formulaire, ou le PARCOURS GUIDÉ.
 * Chaque champ repéré est jugé contre la FINALITÉ déclarée du formulaire,
 * selon la règle de proportionnalité : un formulaire ne devrait recueillir
 * que ce que sa finalité exige. Verdicts : nécessaire / discutable /
 * excessif, chacun avec son pourquoi en une phrase.
 * Ce module ne donne pas un avis juridique : il repère, il ne tranche pas.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

var DetecteurCollecte = (function () {
  "use strict";

  // ------------------------------------------------------------------------
  // FINALITÉS DÉCLARÉES
  // ------------------------------------------------------------------------
  var FINALITES = {
    contact:    "un formulaire de contact",
    infolettre: "une inscription à une infolettre",
    compte:     "une création de compte",
    commande:   "une commande (achat)",
    emploi:     "une candidature d'emploi",
    sante:      "un service de santé",
    autre:      "une finalité autre ou non déclarée"
  };

  // ------------------------------------------------------------------------
  // CATÉGORIES DE CHAMPS — sensibilité et reconnaissance
  // ------------------------------------------------------------------------
  // sensibilite : "faible" | "moyenne" | "elevee"
  var CATEGORIES = {
    courriel:    { libelle: "Adresse courriel", sensibilite: "faible" },
    nom:         { libelle: "Nom / prénom", sensibilite: "faible" },
    identifiant: { libelle: "Identifiant / pseudonyme", sensibilite: "faible" },
    message:     { libelle: "Message libre", sensibilite: "faible" },
    motdepasse:  { libelle: "Mot de passe", sensibilite: "moyenne" },
    telephone:   { libelle: "Numéro de téléphone", sensibilite: "moyenne" },
    adresse:     { libelle: "Adresse postale", sensibilite: "moyenne" },
    fichier:     { libelle: "Envoi de fichier", sensibilite: "moyenne" },
    date:        { libelle: "Date (autre que naissance)", sensibilite: "moyenne" },
    naissance:   { libelle: "Date de naissance", sensibilite: "elevee" },
    carte:       { libelle: "Numéro de carte de paiement", sensibilite: "elevee" },
    nas:         { libelle: "Numéro d'assurance sociale (NAS)", sensibilite: "elevee" },
    ramq:        { libelle: "Numéro d'assurance maladie (RAMQ)", sensibilite: "elevee" },
    sante:       { libelle: "Données de santé", sensibilite: "elevee" },
    localisation:{ libelle: "Géolocalisation", sensibilite: "elevee" },
    contacts:    { libelle: "Carnet de contacts", sensibilite: "elevee" },
    autre:       { libelle: "Champ non reconnu", sensibilite: "moyenne" }
  };

  // ------------------------------------------------------------------------
  // MATRICE DE PROPORTIONNALITÉ — verdict de base par finalité et catégorie
  // N = nécessaire · D = discutable · E = excessif
  // ------------------------------------------------------------------------
  var MATRICE = {
    //            contact infolettre compte commande emploi sante autre
    courriel:    { contact: "N", infolettre: "N", compte: "N", commande: "N", emploi: "N", sante: "N", autre: "N" },
    nom:         { contact: "N", infolettre: "D", compte: "D", commande: "N", emploi: "N", sante: "N", autre: "D" },
    identifiant: { contact: "D", infolettre: "E", compte: "N", commande: "D", emploi: "D", sante: "D", autre: "D" },
    message:     { contact: "N", infolettre: "E", compte: "D", commande: "D", emploi: "N", sante: "N", autre: "D" },
    motdepasse:  { contact: "E", infolettre: "E", compte: "N", commande: "D", emploi: "E", sante: "D", autre: "D" },
    telephone:   { contact: "D", infolettre: "E", compte: "D", commande: "D", emploi: "N", sante: "N", autre: "D" },
    adresse:     { contact: "E", infolettre: "E", compte: "E", commande: "N", emploi: "D", sante: "D", autre: "E" },
    fichier:     { contact: "D", infolettre: "E", compte: "E", commande: "E", emploi: "N", sante: "D", autre: "D" },
    date:        { contact: "D", infolettre: "E", compte: "D", commande: "D", emploi: "D", sante: "D", autre: "D" },
    naissance:   { contact: "E", infolettre: "E", compte: "D", commande: "E", emploi: "E", sante: "D", autre: "E" },
    carte:       { contact: "E", infolettre: "E", compte: "E", commande: "N", emploi: "E", sante: "E", autre: "E" },
    nas:         { contact: "E", infolettre: "E", compte: "E", commande: "E", emploi: "E", sante: "E", autre: "E" },
    ramq:        { contact: "E", infolettre: "E", compte: "E", commande: "E", emploi: "E", sante: "D", autre: "E" },
    sante:       { contact: "E", infolettre: "E", compte: "E", commande: "E", emploi: "E", sante: "N", autre: "E" },
    localisation:{ contact: "E", infolettre: "E", compte: "E", commande: "E", emploi: "E", sante: "E", autre: "D" },
    contacts:    { contact: "E", infolettre: "E", compte: "E", commande: "E", emploi: "E", sante: "E", autre: "E" },
    autre:       { contact: "D", infolettre: "D", compte: "D", commande: "D", emploi: "D", sante: "D", autre: "D" }
  };

  // Pourquoi, en une phrase, quand le verdict est EXCESSIF (par catégorie).
  var RAISONS_EXCESSIF = {
    naissance:   "Une date de naissance ne sert ni à répondre ni à livrer ce service : elle sert surtout à identifier et à profiler.",
    nas:         "Le numéro d'assurance sociale est un identifiant d'État : il n'a à être demandé qu'au moment précis où une loi l'exige (paie, impôt), jamais à cette étape.",
    ramq:        "Le numéro d'assurance maladie n'a de sens que dans un service de santé qui l'utilise réellement.",
    carte:       "Un numéro de carte n'a sa place que dans un paiement ; partout ailleurs, c'est un risque sans fonction.",
    adresse:     "Une adresse postale complète dépasse ce que cette finalité exige : on ne livre rien à cette adresse.",
    telephone:   "Un numéro de téléphone n'est pas nécessaire ici : le courriel suffit à joindre la personne pour cette finalité.",
    sante:       "Des données de santé sont parmi les plus sensibles qui soient : elles n'ont rien à faire dans ce formulaire.",
    localisation:"Une géolocalisation précise ne sert pas cette finalité : elle révèle les déplacements de la personne.",
    contacts:    "Le carnet de contacts contient les données d'autres personnes, qui n'ont rien accordé du tout.",
    motdepasse:  "Un mot de passe ne se demande que pour un compte ; ici, il ne protège rien et habitue à le donner.",
    message:     "Un champ de message libre invite à déposer des renseignements qu'on ne sait pas où ils iront.",
    identifiant: "Un identifiant de compte n'a pas de fonction dans cette finalité.",
    fichier:     "Un envoi de fichier peut contenir bien plus que prévu (métadonnées, documents entiers) : rien ne le justifie ici."
  };

  function raisonPour(categorie, verdict, finaliteCle, requis) {
    var fin = FINALITES[finaliteCle] || FINALITES.autre;
    if (verdict === "necessaire") {
      return "Ce champ sert directement " + fin + ".";
    }
    if (verdict === "excessif") {
      var r = RAISONS_EXCESSIF[categorie];
      if (r) return r;
      return "Ce champ recueille plus que ce que " + fin + " exige.";
    }
    // discutable
    if (!requis) {
      return "Ce champ est optionnel : la personne peut le refuser, mais sa présence devrait être expliquée pour " + fin + ".";
    }
    return "Ce champ peut se justifier dans certains cas, mais il est exigé alors qu'il devrait rester optionnel pour " + fin + ".";
  }

  // ------------------------------------------------------------------------
  // RECONNAISSANCE DES CATÉGORIES — motifs sur nom/id/placeholder/libellé
  // ------------------------------------------------------------------------
  function plier(s) {
    return String(s || "").toLowerCase()
      .replace(/[àâä]/g, "a").replace(/[éèêë]/g, "e").replace(/[îï]/g, "i")
      .replace(/[ôö]/g, "o").replace(/[ùûü]/g, "u").replace(/ç/g, "c")
      .replace(/[^a-z0-9]+/g, "-");
  }

  var MOTIFS = [
    ["nas",         /\bnas\b|assurance-sociale|social-insurance|\bsin\b|numero-d-assurance-sociale/],
    ["ramq",        /ramq|assurance-maladie|carte-soleil|health-card|numero-d-assurance-maladie/],
    ["carte",       /cc-number|cc-num|numero-de-carte|card-number|credit-card|carte-de-credit|carte-paiement|\bcvv\b|\bcvc\b|cardnumber/],
    ["naissance",   /naissance|birth|dob|ddn|date-of-birth|birthday|anniversaire-de-naissance/],
    ["sante",       /sante|medical|allerg|diagnostic|medicament|symptom|health-info|etat-de-sante/],
    ["localisation",/geoloc|latitude|longitude|localisation|geolocation|position-gps|\bgps\b/],
    ["contacts",    /carnet-de-contacts|contact-list|address-book|repertoire-de-contacts/],
    ["courriel",    /courriel|e-mail|email|mail/],
    ["telephone",   /telephone|phone|mobile|cellulaire|\btel\b/],
    ["adresse",     /adresse|address|street|\brue\b|code-postal|postal|zip|\bville\b|\bcity\b|province|appartement/],
    ["identifiant", /identifiant|username|user-name|pseudo|login|nom-d-utilisateur/],
    ["nom",         /\bnom\b|name|prenom|first-name|last-name|nom-complet|full-name/],
    ["message",     /message|commentaire|comment|demande|question|details|sujet|subject|objet/]
  ];

  function categoriser(descripteur) {
    var type = (descripteur.type || "").toLowerCase();
    var auto = plier(descripteur.autocomplete || "");
    var texte = plier([descripteur.name, descripteur.id, descripteur.placeholder, descripteur.libelle].join(" "));

    if (type === "password") return "motdepasse";
    if (type === "email") return "courriel";
    if (type === "tel") return "telephone";
    if (type === "file") return "fichier";
    if (auto === "cc-number" || auto === "cc-csc" || auto === "cc-exp") return "carte";
    if (auto === "bday" || auto === "bday-day" || auto === "bday-month" || auto === "bday-year") return "naissance";
    if (auto === "street-address" || auto === "postal-code" || auto === "address-line1" || auto === "address-line2") return "adresse";
    if (auto === "email") return "courriel";
    if (auto === "tel" || auto === "tel-national") return "telephone";
    if (auto === "name" || auto === "given-name" || auto === "family-name") return "nom";
    if (auto === "username") return "identifiant";
    if (auto === "current-password" || auto === "new-password") return "motdepasse";

    for (var i = 0; i < MOTIFS.length; i++) {
      if (MOTIFS[i][1].test(texte)) return MOTIFS[i][0];
    }
    if (type === "date" || type === "datetime-local" || type === "month") return "date";
    if (descripteur.balise === "textarea") return "message";
    if (descripteur.balise === "select") return "autre";
    return "autre";
  }

  // ------------------------------------------------------------------------
  // EXTRACTION DES CHAMPS DEPUIS LE CODE COLLÉ (regex — même code en
  // navigateur et en harnais d'épreuve ; aucun DOM requis)
  // ------------------------------------------------------------------------
  function attributs(tag) {
    var atts = {};
    var re = /([a-zA-Z-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
    var m;
    while ((m = re.exec(tag)) !== null) {
      var cle = m[1].toLowerCase();
      if (cle === "input" || cle === "textarea" || cle === "select") continue;
      atts[cle] = (m[2] !== undefined ? m[2] : (m[3] !== undefined ? m[3] : (m[4] !== undefined ? m[4] : true)));
    }
    return atts;
  }

  function libellesAssocies(html) {
    var map = {};
    var re = /<label[^>]*\bfor\s*=\s*"([^"]+)"[^>]*>([\s\S]*?)<\/label>/gi;
    var m;
    while ((m = re.exec(html)) !== null) {
      map[m[1]] = m[2].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    }
    return map;
  }

  function extraireChamps(html) {
    var champs = [];
    var libelles = libellesAssocies(html);
    var re = /<(input|textarea|select)\b[^>]*>/gi;
    var m;
    while ((m = re.exec(html)) !== null) {
      var balise = m[1].toLowerCase();
      var atts = attributs(m[0]);
      var type = (balise === "input") ? String(atts.type || "text").toLowerCase() : balise;
      if (type === "submit" || type === "button" || type === "reset") continue;
      var d = {
        balise: balise,
        type: type,
        name: atts.name || "",
        id: atts.id || "",
        placeholder: atts.placeholder || "",
        autocomplete: atts.autocomplete || "",
        libelle: (atts.id && libelles[atts.id]) || atts["aria-label"] || "",
        requis: atts.required !== undefined,
        cache: type === "hidden"
      };
      d.categorie = categoriser(d);
      d.nomAffiche = d.libelle || d.name || d.id || d.placeholder || ("champ " + type);
      champs.push(d);
    }
    return champs;
  }

  // ------------------------------------------------------------------------
  // SUIVIS DÉTECTÉS — dictionnaire de marqueurs connus
  // ------------------------------------------------------------------------
  var SUIVIS_CONNUS = [
    { motif: /googletagmanager\.com|gtag\s*\(|G-[A-Z0-9]{8,}|UA-\d{4,}-\d+/, nom: "Google Analytics / Google Tag Manager", type: "Analytique", note: "Mesure d'audience de Google ; les visites sont transmises à Google." },
    { motif: /google-analytics\.com/, nom: "Google Analytics (bibliothèque)", type: "Analytique", note: "Bibliothèque de mesure d'audience de Google chargée par la page." },
    { motif: /connect\.facebook\.net|facebook\.com\/tr|fbq\s*\(/, nom: "Pixel Meta (Facebook)", type: "Publicitaire", note: "Signale la visite à Meta pour le ciblage publicitaire et la mesure des conversions." },
    { motif: /analytics\.tiktok\.com|ttq\./, nom: "Pixel TikTok", type: "Publicitaire", note: "Signale la visite à TikTok pour le ciblage publicitaire." },
    { motif: /static\.hotjar\.com|hj\s*\(|hotjar/, nom: "Hotjar", type: "Analytique comportementale", note: "Enregistre les parcours, clics et défilements des visiteurs." },
    { motif: /clarity\.ms|clarity\s*\(/, nom: "Microsoft Clarity", type: "Analytique comportementale", note: "Enregistre les sessions de navigation pour analyse." },
    { motif: /snap\.licdn\.com|licdn\.com|linkedin.*insight/i, nom: "LinkedIn Insight Tag", type: "Publicitaire", note: "Signale la visite à LinkedIn pour le ciblage professionnel." },
    { motif: /static\.ads-twitter\.com|twq\s*\(/, nom: "Pixel X (Twitter)", type: "Publicitaire", note: "Signale la visite à X pour le ciblage publicitaire." },
    { motif: /ct\.pinterest\.com|pintrk/, nom: "Pinterest Tag", type: "Publicitaire", note: "Signale la visite à Pinterest pour le ciblage publicitaire." },
    { motif: /tr\.snapchat\.com|snaptr/, nom: "Snap Pixel", type: "Publicitaire", note: "Signale la visite à Snapchat pour le ciblage publicitaire." },
    { motif: /cdn\.segment\.com|analytics\.js.*segment/i, nom: "Segment", type: "Routage de données", note: "Achemine les événements des visiteurs vers d'autres services, choisis par le site." },
    { motif: /doubleclick\.net|googlesyndication\.com|adsbygoogle/, nom: "Google Ads / DoubleClick", type: "Publicitaire", note: "Réseau publicitaire de Google : suivi entre sites pour le ciblage." },
    { motif: /criteo\.com|criteo\.net/, nom: "Criteo", type: "Publicitaire", note: "Reciblage publicitaire entre sites." },
    { motif: /scorecardresearch\.com/, nom: "comScore / ScorecardResearch", type: "Mesure d'audience", note: "Mesure d'audience transmise à un tiers." },
    { motif: /mxpnl\.com|mixpanel/, nom: "Mixpanel", type: "Analytique", note: "Analytique de parcours transmise à Mixpanel." },
    { motif: /amplitude\.com/, nom: "Amplitude", type: "Analytique", note: "Analytique de parcours transmise à Amplitude." }
  ];

  function detecterSuivis(html) {
    var trouves = [];
    var vus = {};
    for (var i = 0; i < SUIVIS_CONNUS.length; i++) {
      var s = SUIVIS_CONNUS[i];
      if (s.motif.test(html) && !vus[s.nom]) {
        vus[s.nom] = true;
        trouves.push({ nom: s.nom, type: s.type, note: s.note });
      }
    }
    // Pixel invisible générique : image 1×1 ou dont la source dit « pixel »
    if (/<img[^>]+(?:width\s*=\s*"1"[^>]*height\s*=\s*"1"|height\s*=\s*"1"[^>]*width\s*=\s*"1")/i.test(html) ||
        /<img[^>]+src\s*=\s*"[^"]*pixel[^"]*"/i.test(html)) {
      trouves.push({ nom: "Pixel invisible (image 1×1)", type: "Suivi", note: "Une image invisible signale l'ouverture de la page à un serveur, souvent sans que rien ne l'annonce." });
    }
    return trouves;
  }

  function domainesTiers(html) {
    var domaines = {};
    var re = /<script[^>]+src\s*=\s*"https?:\/\/([^\/"]+)/gi;
    var m;
    while ((m = re.exec(html)) !== null) { domaines[m[1]] = true; }
    var liste = [];
    for (var d in domaines) { if (domaines.hasOwnProperty(d)) liste.push(d); }
    return liste.sort();
  }

  // ------------------------------------------------------------------------
  // JUGEMENT — appliquer la matrice de proportionnalité
  // ------------------------------------------------------------------------
  function juger(descripteurs, finaliteCle) {
    var fin = MATRICE.courriel[finaliteCle] !== undefined ? finaliteCle : "autre";
    var champs = [], caches = [];
    for (var i = 0; i < descripteurs.length; i++) {
      var d = descripteurs[i];
      if (d.cache) {
        var suspect = /fbp|fbc|gclid|utm|finger|track|pixel|session-id/i.test(d.name + " " + d.id);
        caches.push({
          nomAffiche: d.nomAffiche, categorie: "cache",
          verdict: suspect ? "discutable" : "info",
          raison: suspect
            ? "Champ caché dont le nom évoque un suivi : il voyage avec le formulaire sans se montrer."
            : "Champ caché : il sert souvent au fonctionnement (jeton anti-pourriel, référence) ; s'il ne sert pas le formulaire, il doit se questionner."
        });
        continue;
      }
      var cat = d.categorie;
      var base = (MATRICE[cat] && MATRICE[cat][fin]) || "D";
      var verdict = base === "N" ? "necessaire" : (base === "E" ? "excessif" : "discutable");
      // Nuance de proportionnalité : un champ excessif mais OPTIONNEL
      // redescend à discutable — la personne peut le refuser.
      if (verdict === "excessif" && !d.requis) {
        verdict = "discutable";
        champs.push({
          nomAffiche: d.nomAffiche, categorie: cat,
          libelleCategorie: CATEGORIES[cat].libelle, sensibilite: CATEGORIES[cat].sensibilite,
          requis: d.requis, verdict: verdict,
          raison: raisonPour(cat, "excessif", fin, d.requis) + " Il est optionnel : la personne peut le refuser — mais sa présence doit quand même se justifier."
        });
        continue;
      }
      champs.push({
        nomAffiche: d.nomAffiche, categorie: cat,
        libelleCategorie: CATEGORIES[cat].libelle, sensibilite: CATEGORIES[cat].sensibilite,
        requis: d.requis, verdict: verdict,
        raison: raisonPour(cat, verdict, fin, d.requis)
      });
    }
    return { champs: champs, caches: caches };
  }

  function assembler(finaliteCle, descripteurs, suivis, domaines) {
    var j = juger(descripteurs, finaliteCle);
    var comptes = { necessaire: 0, discutable: 0, excessif: 0 };
    for (var i = 0; i < j.champs.length; i++) { comptes[j.champs[i].verdict]++; }
    var conclusion;
    if (j.champs.length === 0 && j.caches.length === 0) {
      conclusion = "Aucun champ n'a été repéré : vérifiez que le code collé contient bien un formulaire complet.";
    } else if (comptes.excessif === 0 && comptes.discutable === 0) {
      conclusion = "Rien d'excessif repéré : chaque champ sert la finalité déclarée. Le formulaire est proportionné.";
    } else if (comptes.excessif === 0) {
      conclusion = "Aucun champ excessif, mais " + comptes.discutable + " champ(s) discutable(s) : ils devraient être optionnels et expliqués.";
    } else {
      conclusion = comptes.excessif + " champ(s) excessif(s) au regard de la finalité déclarée : ils recueillent plus que le nécessaire et devraient être retirés ou justifiés par écrit.";
    }
    if (suivis.length > 0) {
      conclusion += " " + suivis.length + " suivi(s) détecté(s) dans le code : ils transmettent la visite à des tiers, indépendamment du formulaire.";
    }
    return {
      finalite: finaliteCle,
      finaliteLibelle: FINALITES[finaliteCle] || FINALITES.autre,
      champs: j.champs, caches: j.caches,
      suivis: suivis, domainesTiers: domaines || [],
      comptes: comptes, conclusion: conclusion
    };
  }

  // ------------------------------------------------------------------------
  // ENTRÉES PUBLIQUES
  // ------------------------------------------------------------------------
  function analyserCode(html, finaliteCle) {
    html = String(html || "");
    var descripteurs = extraireChamps(html);
    return assembler(finaliteCle, descripteurs, detecterSuivis(html), domainesTiers(html));
  }

  // Catalogue du parcours guidé : clé → catégorie
  var CATALOGUE_GUIDE = {
    courriel: "courriel", nom: "nom", telephone: "telephone",
    naissance: "naissance", adresse: "adresse", carte: "carte",
    nas: "nas", ramq: "ramq", sante: "sante",
    localisation: "localisation", motdepasse: "motdepasse",
    message: "message", fichier: "fichier"
  };
  var SUIVIS_GUIDE = {
    ga:   { nom: "Google Analytics (déclaré)", type: "Analytique", note: "Déclaré au parcours guidé : mesure d'audience transmise à Google." },
    meta: { nom: "Pixel Meta (déclaré)", type: "Publicitaire", note: "Déclaré au parcours guidé : la visite est signalée à Meta pour le ciblage." },
    autre:{ nom: "Autre outil d'analyse ou de suivi (déclaré, non identifié)", type: "Suivi", note: "Déclaré au parcours guidé sans identification : demandez au site ce qu'il transmet et à qui." }
  };

  function analyserParcours(finaliteCle, clesChamps, clesSuivis, champsRequis) {
    var descripteurs = [];
    (clesChamps || []).forEach(function (cle) {
      var cat = CATALOGUE_GUIDE[cle];
      if (!cat) return;
      descripteurs.push({
        balise: "parcours", type: "", name: cle, id: "", placeholder: "",
        autocomplete: "", libelle: "", categorie: cat,
        nomAffiche: CATEGORIES[cat].libelle,
        requis: champsRequis ? !!champsRequis[cle] : true, cache: false
      });
    });
    var suivis = [];
    (clesSuivis || []).forEach(function (cle) {
      if (SUIVIS_GUIDE[cle]) suivis.push(SUIVIS_GUIDE[cle]);
    });
    return assembler(finaliteCle, descripteurs, suivis, []);
  }

  function rapportTexte(r) {
    var lignes = [];
    lignes.push("DÉTECTEUR DE COLLECTE EXCESSIVE — rapport local");
    lignes.push("Finalité déclarée : " + r.finaliteLibelle);
    lignes.push("Comptes : " + r.comptes.necessaire + " nécessaire(s), " +
      r.comptes.discutable + " discutable(s), " + r.comptes.excessif + " excessif(s).");
    lignes.push("");
    r.champs.forEach(function (c) {
      lignes.push("- [" + c.verdict.toUpperCase() + "] " + c.nomAffiche +
        " (" + c.libelleCategorie + ", sensibilité " + c.sensibilite + (c.requis ? ", exigé" : ", optionnel") + ")");
      lignes.push("  " + c.raison);
    });
    r.caches.forEach(function (c) {
      lignes.push("- [CHAMP CACHÉ] " + c.nomAffiche + " — " + c.raison);
    });
    if (r.suivis.length) {
      lignes.push("");
      lignes.push("Suivis détectés :");
      r.suivis.forEach(function (s) { lignes.push("- " + s.nom + " (" + s.type + ") — " + s.note); });
    }
    if (r.domainesTiers.length) {
      lignes.push("");
      lignes.push("Domaines tiers chargés par la page : " + r.domainesTiers.join(", "));
    }
    lignes.push("");
    lignes.push("Conclusion : " + r.conclusion);
    lignes.push("Borne : ce rapport repère et explique ; il n'est pas un avis juridique.");
    return lignes.join("\n");
  }

  return {
    FINALITES: FINALITES,
    CATEGORIES: CATEGORIES,
    analyserCode: analyserCode,
    analyserParcours: analyserParcours,
    rapportTexte: rapportTexte,
    _extraireChamps: extraireChamps,
    _detecterSuivis: detecterSuivis
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = DetecteurCollecte;
}
