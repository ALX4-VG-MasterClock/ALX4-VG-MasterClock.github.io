/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le Lecteur : le site lit les SHA-256 et raconte l'intervalle.
 * Directive d'Alex du 30 novembre 2026, 11 h 24 : « tout ce qui se passe
 * est mémorisé en SHA-256 ; je veux que tu équipes mon site Web pour être
 * capable de lire tous ces SHA-256 ; pour quelqu'un qui revient sur le
 * site Web, on lui dit qu'est-ce qui s'est passé, qu'est-ce qui a
 * changé — pousse mon idée plus loin. »
 *
 * CE QUE FAIT LE LECTEUR, réellement, dans le navigateur de la personne :
 *   1. il importe l'export de son identité-somme (page Identité et
 *      témoin) et le REVÉRIFIE au complet — la graine refait l'identité,
 *      chaque couche recalcule sa tête ; verdict MATCH, ou le premier
 *      seq en ÉCART, nommé ;
 *   2. il situe la DERNIÈRE VISITE RECONNUE — la tête déposée chez le
 *      témoin — et tout ce qui suit devient L'INTERVALLE ;
 *   3. il RACONTE l'intervalle en trois volets : chez toi (les couches
 *      nouvelles, en phrases, chacune dépliable jusqu'à son empreinte),
 *      tes choix changés (l'ancien et le nouveau profil de choix,
 *      comparés option par option, en langage clair), dans le monde (le
 *      journal du site, chaîné lui aussi et revérifié, intersecté avec
 *      les dates de l'intervalle).
 *
 * LES BORNES, tenues dans le code comme sur la page :
 *   - le site ne REÇOIT rien : la lecture se fait ici, sur l'appareil de
 *     la personne, depuis le fichier qu'elle présente ; rien n'est
 *     envoyé, rien n'est gardé ;
 *   - une empreinte ne se lit pas : sans le fichier profil, le Lecteur
 *     voit qu'un profil a été versé, jamais ce qu'il contient ;
 *   - sans la graine, la vérification est PARTIELLE : la cohérence des
 *     couches entre elles est prouvée, l'ancre (l'identité) est prise
 *     telle que déclarée dans l'export — et c'est dit comme partiel.
 *
 * FORMATS LUS (arrêtés, codés contre eux) :
 *   - identité : {type:"identite-somme-sophia", version:1, exporte_le,
 *     identite, couches:[{seq,type,contenu_sha256,date,tete,meta}],
 *     temoin:{identite,tete,date}|null} ;
 *     identité₀ = SHA-256(graine) ;
 *     têteₙ = SHA-256(têteₙ₋₁ + "|" + type + "|" + contenu_sha256 + "|" + date).
 *     Export chiffré : champ "chiffre" {kdf:"PBKDF2-SHA-256",
 *     iterations:150000, sel, iv, donnees} (base64 ; AES-GCM 256) dont le
 *     clair est le JSON de {graine, metas:[{seq, meta}]} — la graine et
 *     les métadonnées des couches sont le bloc sensible ; les couches
 *     elles-mêmes (seq, type, contenu, date, tête) restent lisibles.
 *   - profil de choix : {type:"profil-de-choix-sophia",
 *     version_catalogue, cree_le, options:[ids]} + empreinte_sha256,
 *     au format exact de modules/module-mes-choix.js (objet canonique
 *     {type, version_catalogue, cree_le, options triées parmi les ids
 *     connus} sérialisé JSON, empreinte = SHA-256 de cette chaîne).
 *   - journal du site : assets/journal-du-site.json, entrées
 *     {seq, date, fait, source, sceau}, sceau = SHA-256(prev +
 *     date|fait|source), prev du premier maillon = GENÈSE.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

(function () {
  "use strict";

  var TYPE_IDENTITE = "identite-somme-sophia";
  var TYPE_PROFIL = "profil-de-choix-sophia";
  var VERSION_CATALOGUE_CHOIX = "2026-11-30.1"; /* celle de module-mes-choix.js */

  /* ------------------------------------------------------------------ */
  /* Les libellés des options de la page des choix — table id → nom     */
  /* recopiée de modules/module-mes-choix.js (catalogue, version        */
  /* 2026-11-30.1). Source citée : c'est elle qui permet de nommer en   */
  /* langage clair les options ajoutées et retirées entre deux profils. */
  /* ------------------------------------------------------------------ */
  var LIBELLES_OPTIONS = {
    "observer-inverse": "Observer ce qui part — l’espion inverse",
    "journal-chaine": "Le journal chaîné et les reçus de visite",
    "bruit-profil": "Le bruit de profil",
    "blocage-categories": "Bloquer les pisteurs par catégorie",
    "regles-debout": "Tes règles debout + le signal GPC",
    "alarme-changement": "L’alarme de changement silencieux",
    "brouillage-pubs": "Le brouillage des publicités",
    "mode-intimite": "Le mode intimité",
    "horloge-cosmique": "L’Horloge Cosmique de ton registre",
    "constitution": "La Constitution Mathématique de ton registre",
    "detecteur-collecte": "Le Détecteur de collecte excessive",
    "surveillance-permissions": "La Surveillance de permissions",
    "controle-export": "Le Contrôle d’export",
    "depart-propre": "Le Départ propre",
    "decodeur-reponse": "Le Décodeur de réponse",
    "horloge-demande": "L’Horloge de demande",
    "veilleur-conditions": "Le Veilleur de changements de conditions",
    "interfaces-truquees": "Le Détecteur d’interfaces truquées",
    "revelateur-prix": "Le Révélateur de prix",
    "contester-machine": "Contester la machine",
    "barometre": "Le Baromètre de la Loi 25",
    "repertoire-rprp": "Le Répertoire des RPRP",
    "gardien-appareil": "Le Gardien de l’appareil",
    "preuve-sauvegarde": "La Sauvegarde et sa preuve",
    "parcours-breche": "Le Parcours brèche 24 h",
    "veille-comptes": "La Veille des comptes et des brèches",
    "gardien-reseau": "Le Gardien du réseau",
    "recherche-privee": "La Recherche privée par défaut",
    "gardien-famille": "Le Gardien de famille"
  };

  /* ------------------------------------------------------------------ */
  /* Hachage — WebCrypto, disponible dans le navigateur et dans Node.   */
  /* ------------------------------------------------------------------ */
  async function sha256Hex(texte) {
    var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texte));
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return ("0" + b.toString(16)).slice(-2);
    }).join("");
  }

  function empreinteCourte(h) {
    return (typeof h === "string" && h.length > 12) ? h.slice(0, 12) + "…" : h;
  }

  var MOIS_FR = ["janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  /* « 2026-11-30T… » → « 30 novembre 2026 » (sur la partie date, sans   */
  /* dépendre du fuseau du navigateur).                                 */
  function formaterDateFr(iso) {
    if (typeof iso !== "string") { return "(date inconnue)"; }
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
    if (!m) { return iso; }
    var j = parseInt(m[3], 10), mois = MOIS_FR[parseInt(m[2], 10) - 1];
    return j + " " + mois + " " + m[1];
  }

  function jourDe(iso) {
    return (typeof iso === "string" && iso.length >= 10) ? iso.slice(0, 10) : "";
  }

  /* ------------------------------------------------------------------ */
  /* Le profil de choix — revérification au format de la page des       */
  /* choix, et comparaison de deux profils.                             */
  /* ------------------------------------------------------------------ */
  function idsConnusTries(ids) {
    return (ids || []).filter(function (id) {
      return Object.prototype.hasOwnProperty.call(LIBELLES_OPTIONS, id);
    }).slice().sort();
  }

  function objetCanoniqueProfil(ids, creeLe) {
    return {
      type: TYPE_PROFIL,
      version_catalogue: VERSION_CATALOGUE_CHOIX,
      cree_le: creeLe,
      options: idsConnusTries(ids)
    };
  }

  async function verifierProfilChoix(profil) {
    if (!profil || typeof profil !== "object") {
      return { valide: false, raison: "Ce fichier n’est pas un profil lisible." };
    }
    if (profil.type !== TYPE_PROFIL) {
      return { valide: false, raison: "Ce fichier n’est pas un profil de choix SoPHIa." };
    }
    if (!Array.isArray(profil.options) || typeof profil.cree_le !== "string" ||
        typeof profil.empreinte_sha256 !== "string") {
      return { valide: false, raison: "Profil incomplet : il manque la date, les options ou l’empreinte." };
    }
    var recalculee = await sha256Hex(JSON.stringify(objetCanoniqueProfil(profil.options, profil.cree_le)));
    return {
      valide: true,
      match: recalculee === profil.empreinte_sha256,
      empreinteRecalculee: recalculee,
      empreinteStockee: profil.empreinte_sha256,
      creeLe: profil.cree_le,
      options: idsConnusTries(profil.options),
      inconnues: (profil.options || []).filter(function (id) {
        return !Object.prototype.hasOwnProperty.call(LIBELLES_OPTIONS, id);
      })
    };
  }

  /* Compare deux profils : options ajoutées, retirées, conservées —    */
  /* nommées par leurs libellés du catalogue.                           */
  function comparerProfils(ancien, nouveau) {
    var a = idsConnusTries(ancien && ancien.options);
    var n = idsConnusTries(nouveau && nouveau.options);
    function nom(id) { return { id: id, nom: LIBELLES_OPTIONS[id] }; }
    return {
      ajoutees: n.filter(function (id) { return a.indexOf(id) === -1; }).map(nom),
      retirees: a.filter(function (id) { return n.indexOf(id) === -1; }).map(nom),
      conservees: n.filter(function (id) { return a.indexOf(id) !== -1; }).map(nom),
      inconnues: ((ancien && ancien.options) || []).concat((nouveau && nouveau.options) || [])
        .filter(function (id) { return !Object.prototype.hasOwnProperty.call(LIBELLES_OPTIONS, id); })
    };
  }

  /* ------------------------------------------------------------------ */
  /* L'export chiffré — déchiffrement du bloc sensible {graine, metas}. */
  /* PBKDF2-SHA-256, 150 000 itérations, sel 16 octets → AES-GCM 256.   */
  /* ------------------------------------------------------------------ */
  function base64EnOctets(b64) {
    var bin = atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) { out[i] = bin.charCodeAt(i); }
    return out;
  }

  async function dechiffrerBlocSensible(chiffre, phrase) {
    if (!chiffre || typeof phrase !== "string" || phrase.length === 0) {
      return { ok: false, raison: "Il manque la phrase pour ouvrir le bloc chiffré." };
    }
    try {
      var matiere = await crypto.subtle.importKey("raw", new TextEncoder().encode(phrase), "PBKDF2", false, ["deriveKey"]);
      var cle = await crypto.subtle.deriveKey(
        { name: "PBKDF2", salt: base64EnOctets(chiffre.sel), iterations: chiffre.iterations || 150000, hash: "SHA-256" },
        matiere, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
      var clairBuf = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: base64EnOctets(chiffre.iv) }, cle, base64EnOctets(chiffre.donnees));
      var bloc = JSON.parse(new TextDecoder().decode(clairBuf));
      var metas = {};
      (bloc.metas || []).forEach(function (m) { if (m && typeof m.seq === "number") { metas[m.seq] = m.meta; } });
      return { ok: true, graine: bloc.graine || null, metas: metas };
    } catch (e) {
      return { ok: false, raison: "La phrase n’ouvre pas ce bloc — phrase inexacte ou export modifié." };
    }
  }

  /* ------------------------------------------------------------------ */
  /* L'identité-somme — revérification complète ou partielle.           */
  /* ------------------------------------------------------------------ */
  function couchesTriees(exp) {
    return (exp.couches || []).slice().sort(function (x, y) { return x.seq - y.seq; });
  }

  /* meta d'une couche : dans la couche elle-même (export clair), ou     */
  /* dans le bloc sensible déchiffré (export chiffré).                   */
  function metaDe(couche, metasBloc) {
    if (couche.meta && typeof couche.meta === "object") { return couche.meta; }
    if (metasBloc && metasBloc[couche.seq]) { return metasBloc[couche.seq]; }
    return null;
  }

  async function verifierIdentite(exp, graine, metasBloc) {
    if (!exp || typeof exp !== "object" || exp.type !== TYPE_IDENTITE) {
      return { valide: false, raison: "Ce fichier n’est pas un export d’identité-somme SoPHIa." };
    }
    if (typeof exp.identite !== "string" || !Array.isArray(exp.couches)) {
      return { valide: false, raison: "Export incomplet : il manque l’identité ou les couches." };
    }
    var res = {
      valide: true,
      identite: exp.identite,
      ancreVerifiee: false,
      complet: false,
      partiel: false,
      match: false,
      ecartSeq: null,
      raisonEcart: null,
      couchesVerifiees: 0,
      teteFinale: exp.identite,
      couches: couchesTriees(exp)
    };
    if (graine) {
      var idRecalculee = await sha256Hex(graine);
      res.ancreVerifiee = (idRecalculee === exp.identite);
      if (!res.ancreVerifiee) {
        res.raisonEcart = "La graine présentée ne refait pas l’identité déclarée.";
        return res;
      }
    }
    var prev = exp.identite;
    for (var i = 0; i < res.couches.length; i++) {
      var c = res.couches[i];
      if (c.seq !== i) {
        res.ecartSeq = i;
        res.raisonEcart = "Couche manquante ou déplacée : le seq attendu est " + i + ", trouvé " + c.seq + ".";
        return res;
      }
      var attendu = await sha256Hex(prev + "|" + c.type + "|" + c.contenu_sha256 + "|" + c.date);
      if (attendu !== c.tete) {
        res.ecartSeq = c.seq;
        res.raisonEcart = "La tête de la couche " + c.seq + " ne recalcule pas.";
        return res;
      }
      prev = c.tete;
      res.couchesVerifiees++;
      res.teteFinale = c.tete;
    }
    res.match = true;
    res.complet = res.ancreVerifiee;
    res.partiel = !res.ancreVerifiee;
    return res;
  }

  /* ------------------------------------------------------------------ */
  /* La dernière visite reconnue — la tête déposée chez le témoin.      */
  /* ------------------------------------------------------------------ */
  function situerDepot(verif, teteTemoin) {
    if (!teteTemoin || typeof teteTemoin !== "string") {
      return { trouve: false, raison: "Aucune tête de témoin à situer." };
    }
    if (teteTemoin === verif.identite) {
      return { trouve: true, seqDepot: -1, intervalle: verif.couches.slice() };
    }
    for (var i = 0; i < verif.couches.length; i++) {
      if (verif.couches[i].tete === teteTemoin) {
        return { trouve: true, seqDepot: verif.couches[i].seq, intervalle: verif.couches.slice(i + 1) };
      }
    }
    return { trouve: false, raison: "La tête déposée ne correspond à aucune couche de cette chaîne." };
  }

  /* ------------------------------------------------------------------ */
  /* Raconter une couche — la phrase, et le détail quand on agrandit.   */
  /* ------------------------------------------------------------------ */
  function raconterCouche(couche, metasBloc) {
    var meta = metaDe(couche, metasBloc);
    var quand = formaterDateFr(couche.date);
    var phrase, detail = {};
    if (couche.type === "profil") {
      phrase = "Le " + quand + ", tu as versé un profil de choix — tes coches, scellées dans ta chaîne.";
      detail.contenu = "Empreinte du profil versé : " + couche.contenu_sha256;
    } else if (couche.type === "recu") {
      phrase = "Le " + quand + ", tu as versé un reçu — sa preuve est entrée dans ta somme.";
      detail.contenu = "Empreinte du reçu : " + couche.contenu_sha256;
    } else if (couche.type === "visite") {
      if (meta && (meta.appareil || meta.lieu)) {
        phrase = "Le " + quand + ", une visite" +
          (meta.appareil ? " depuis " + meta.appareil : "") +
          (meta.lieu ? " — " + meta.lieu : "") + ".";
        detail.contenu = "Couche de contexte : l’appareil et le lieu que tu as choisi de verser.";
      } else {
        phrase = "Le " + quand + ", une visite a été versée — son détail (appareil, lieu) est gardé dans le bloc sensible, que ce Lecteur ne lit pas sans ta phrase.";
        detail.contenu = "Empreinte du contexte de visite : " + couche.contenu_sha256;
      }
    } else {
      phrase = "Le " + quand + ", une couche de type « " + couche.type + " » a été versée.";
      detail.contenu = "Empreinte de contenu : " + couche.contenu_sha256;
    }
    detail.seq = couche.seq;
    detail.date = couche.date;
    detail.tete = couche.tete;
    detail.empreinteCourte = empreinteCourte(couche.tete);
    return { seq: couche.seq, date: couche.date, type: couche.type, phrase: phrase, detail: detail };
  }

  /* ------------------------------------------------------------------ */
  /* Le journal du site — revérification et intersection d'intervalle.  */
  /* ------------------------------------------------------------------ */
  function texteCanoniqueJournal(entree) {
    return entree.date + "|" + entree.fait + "|" + entree.source;
  }

  async function verifierJournalDuSite(journal) {
    if (!journal || !Array.isArray(journal.entrees)) {
      return { valide: false, raison: "Journal du site illisible." };
    }
    var prev = "GENÈSE";
    for (var i = 0; i < journal.entrees.length; i++) {
      var e = journal.entrees[i];
      var attendu = await sha256Hex(prev + texteCanoniqueJournal(e));
      if (attendu !== e.sceau) {
        return { valide: true, match: false, ecartSeq: e.seq, entreesVerifiees: i };
      }
      prev = e.sceau;
    }
    return { valide: true, match: true, ecartSeq: null, entreesVerifiees: journal.entrees.length, tete: prev };
  }

  /* Les faits du site dont la date tombe dans [debut, fin] (jours ISO). */
  function faitsDansIntervalle(journal, debut, fin) {
    if (!journal || !Array.isArray(journal.entrees)) { return []; }
    return journal.entrees.filter(function (e) {
      return (!debut || e.date >= debut) && (!fin || e.date <= fin);
    });
  }

  /* La période de l'intervalle : du dépôt du témoin à la dernière      */
  /* couche (ou à l'export).                                            */
  function periodeIntervalle(exp, depot) {
    var debut = "";
    if (exp.temoin && exp.temoin.date) { debut = jourDe(exp.temoin.date); }
    if (!debut && depot && depot.seqDepot >= 0 && exp.couches) {
      var c = exp.couches.filter(function (x) { return x.seq === depot.seqDepot; })[0];
      if (c) { debut = jourDe(c.date); }
    }
    var fin = jourDe(exp.exporte_le || "");
    if (depot && depot.intervalle && depot.intervalle.length) {
      fin = jourDe(depot.intervalle[depot.intervalle.length - 1].date) || fin;
    }
    return { debut: debut, fin: fin };
  }

  var API = {
    TYPE_IDENTITE: TYPE_IDENTITE,
    TYPE_PROFIL: TYPE_PROFIL,
    LIBELLES_OPTIONS: LIBELLES_OPTIONS,
    sha256Hex: sha256Hex,
    empreinteCourte: empreinteCourte,
    formaterDateFr: formaterDateFr,
    verifierProfilChoix: verifierProfilChoix,
    comparerProfils: comparerProfils,
    dechiffrerBlocSensible: dechiffrerBlocSensible,
    verifierIdentite: verifierIdentite,
    situerDepot: situerDepot,
    raconterCouche: raconterCouche,
    metaDe: metaDe,
    verifierJournalDuSite: verifierJournalDuSite,
    faitsDansIntervalle: faitsDansIntervalle,
    periodeIntervalle: periodeIntervalle
  };

  if (typeof module !== "undefined" && module.exports) { module.exports = API; }
  if (typeof window !== "undefined") { window.LecteurSophia = API; }

  /* ================================================================== */
  /* Partie page — seulement dans le navigateur, si les éléments de     */
  /* le-lecteur.html sont présents.                                     */
  /* ================================================================== */
  if (typeof document === "undefined") { return; }
  var racine = document.getElementById("lecteur-app");
  if (!racine) { return; }

  function el(id) { return document.getElementById(id); }
  function texte(id, t) { var n = el(id); if (n) { n.textContent = t; } }
  function lireFichier(input) {
    return new Promise(function (resolve, reject) {
      var f = input && input.files && input.files[0];
      if (!f) { resolve(null); return; }
      var r = new FileReader();
      r.onload = function () { resolve(String(r.result)); };
      r.onerror = reject;
      r.readAsText(f);
    });
  }

  var journalDuSite = null;
  fetch("assets/journal-du-site.json").then(function (r) { return r.json(); })
    .then(function (j) { journalDuSite = j; })
    .catch(function () { journalDuSite = null; });

  var expCourant = null, verifCourante = null, metasCourantes = null, noteLecture = "";

  async function lancerLecture() {
    var zone = el("lecture-resultat");
    zone.textContent = "";
    var brut = "";
    var fichier = await lireFichier(el("identite-fichier"));
    if (fichier) { brut = fichier; }
    if (!brut && el("identite-texte")) { brut = el("identite-texte").value.trim(); }
    if (!brut) { zone.textContent = "Présente d’abord le fichier d’export de ton identité-somme (ou colle son contenu)."; return; }
    var exp;
    try { exp = JSON.parse(brut); } catch (e) { zone.textContent = "Ce contenu n’est pas un JSON lisible."; return; }
    expCourant = exp;
    metasCourantes = null;
    noteLecture = "";
    var graine = exp.graine || null;

    if (exp.chiffre) {
      el("bloc-phrase").hidden = false;
      var phrase = el("phrase").value;
      if (phrase) {
        var dec = await dechiffrerBlocSensible(exp.chiffre, phrase);
        if (dec.ok) { graine = dec.graine; metasCourantes = dec.metas; }
        else { noteLecture = dec.raison + " La lecture continue sans la graine : vérification partielle."; }
      } else {
        noteLecture = "Cet export est chiffré et aucune phrase n’a été donnée : vérification partielle, détails des visites fermés. Écris ta phrase ci-dessus et relance la lecture pour la vérification complète.";
      }
    }

    var verif = await verifierIdentite(exp, graine, metasCourantes);
    verifCourante = verif;
    afficherVerdict(verif, exp);
    if (!verif.valide) { return; }

    var teteTemoin = (exp.temoin && exp.temoin.tete) || el("tete-temoin").value.trim() || null;
    var depot = situerDepot(verif, teteTemoin);
    afficherIntervalle(verif, exp, depot);
  }

  function afficherVerdict(verif, exp) {
    var zone = el("lecture-resultat");
    var lignes = [];
    if (noteLecture) { lignes.push(noteLecture); noteLecture = ""; }
    if (!verif.valide) { lignes.push(verif.raison); zone.textContent = lignes.join("\n"); return; }
    lignes.push("Identité : " + verif.identite);
    if (verif.ecartSeq !== null || (!verif.match && verif.raisonEcart)) {
      lignes.push("ÉCART — " + (verif.raisonEcart || "la chaîne ne revérifie pas."));
      if (verif.ecartSeq !== null) { lignes.push("Premier écart à la couche seq " + verif.ecartSeq + "."); }
    } else if (verif.match && verif.complet) {
      lignes.push("MATCH — vérification complète : la graine refait ton identité, et ses " +
        verif.couchesVerifiees + " couche(s) recalculent une à une. Tête : " + verif.teteFinale);
    } else if (verif.match && verif.partiel) {
      lignes.push("MATCH partiel — les " + verif.couchesVerifiees +
        " couche(s) sont cohérentes entre elles, tête à tête, depuis l’identité déclarée. " +
        "L’ancre elle-même n’a pas été refaite : il manque la graine (export public ou bloc chiffré non ouvert).");
    }
    zone.textContent = lignes.join("\n");
  }

  function afficherIntervalle(verif, exp, depot) {
    var zone = el("volet-chez-toi");
    zone.innerHTML = "";
    var titre = el("intervalle-titre");
    if (!depot.trouve) {
      titre.textContent = "Depuis ta dernière visite";
      var p = document.createElement("p");
      p.textContent = depot.raison + " Sans tête déposée située, le Lecteur ne peut pas borner l’intervalle : dépose ta tête chez le témoin à la page Identité et témoin, ou colle-la ci-dessus.";
      zone.appendChild(p);
      afficherMonde(exp, null);
      return;
    }
    titre.textContent = depot.seqDepot === -1
      ? "Depuis ta première visite reconnue — avant toute couche"
      : "Depuis ta dernière visite reconnue — dépôt à la couche " + depot.seqDepot;
    if (!depot.intervalle.length) {
      var vide = document.createElement("p");
      vide.textContent = "Rien de neuf chez toi depuis ce dépôt : aucune couche n’a été ajoutée. Ta somme est exactement celle que le témoin a vue.";
      zone.appendChild(vide);
    }
    depot.intervalle.forEach(function (couche) {
      var recit = raconterCouche(couche, metasCourantes);
      var details = document.createElement("details");
      var sommaire = document.createElement("summary");
      sommaire.textContent = recit.phrase + " — empreinte " + recit.detail.empreinteCourte;
      var pre = document.createElement("pre");
      pre.textContent =
        "Couche seq " + recit.detail.seq + " · type : " + couche.type + "\n" +
        "Date : " + recit.detail.date + "\n" +
        recit.detail.contenu + "\n" +
        "Tête de la couche (SHA-256) : " + recit.detail.tete;
      details.appendChild(sommaire);
      details.appendChild(pre);
      zone.appendChild(details);
    });
    afficherMonde(exp, depot);
  }

  async function afficherMonde(exp, depot) {
    var zone = el("volet-monde");
    zone.innerHTML = "";
    if (!journalDuSite) {
      zone.textContent = "Le journal du site n’a pas pu être chargé depuis cette page — ce volet est fermé, et c’est dit.";
      return;
    }
    var verifJ = await verifierJournalDuSite(journalDuSite);
    var entete = document.createElement("p");
    entete.textContent = verifJ.match
      ? "Le journal du site est lui-même chaîné : revérifié ici, MATCH — " + verifJ.entreesVerifiees + " faits, tête " + empreinteCourte(verifJ.tete) + "."
      : "Le journal du site ne revérifie pas (ÉCART à l’entrée " + verifJ.ecartSeq + ") — ses faits ne sont pas racontés tant qu’il est en écart.";
    zone.appendChild(entete);
    if (!verifJ.match) { return; }
    var faits;
    if (depot && depot.trouve) {
      var per = periodeIntervalle(exp, depot);
      faits = faitsDansIntervalle(journalDuSite, per.debut, per.fin);
      var sous = document.createElement("p");
      sous.textContent = "Dans le monde, entre le " + (formaterDateFr(per.debut) || "…") +
        " et le " + (formaterDateFr(per.fin) || "…") + " :";
      zone.appendChild(sous);
    } else {
      faits = journalDuSite.entrees;
      var tout = document.createElement("p");
      tout.textContent = "Sans intervalle borné, voici tout le journal du site :";
      zone.appendChild(tout);
    }
    if (!faits.length) {
      var rien = document.createElement("p");
      rien.textContent = "Aucun fait du journal du site ne tombe dans ton intervalle.";
      zone.appendChild(rien);
    }
    var ul = document.createElement("ul");
    faits.forEach(function (e) {
      var li = document.createElement("li");
      li.textContent = "Le " + formaterDateFr(e.date) + " — " + e.fait + " (source : " + e.source + " ; sceau " + empreinteCourte(e.sceau) + ")";
      ul.appendChild(li);
    });
    zone.appendChild(ul);
  }

  async function lancerComparaison() {
    var zone = el("volet-choix-resultat");
    zone.textContent = "";
    var aBrut = await lireFichier(el("profil-ancien-fichier"));
    var nBrut = await lireFichier(el("profil-nouveau-fichier"));
    if (!aBrut && el("profil-ancien-texte")) { aBrut = el("profil-ancien-texte").value.trim(); }
    if (!nBrut && el("profil-nouveau-texte")) { nBrut = el("profil-nouveau-texte").value.trim(); }
    if (!aBrut || !nBrut) {
      zone.textContent = "Ce volet a besoin des deux fichiers profil — l’ancien et le nouveau. Une empreinte seule ne se lit pas : c’est le contenu des deux profils, comparé, qui dit ce qui a changé.";
      return;
    }
    var ancien, nouveau;
    try { ancien = JSON.parse(aBrut); nouveau = JSON.parse(nBrut); }
    catch (e) { zone.textContent = "Un des deux fichiers n’est pas un JSON lisible."; return; }
    var va = await verifierProfilChoix(ancien);
    var vn = await verifierProfilChoix(nouveau);
    if (!va.valide || !vn.valide) {
      zone.textContent = (!va.valide ? va.raison : vn.raison);
      return;
    }
    var lignes = [];
    lignes.push("Ancien profil (" + formaterDateFr(va.creeLe) + ") : empreinte " + (va.match ? "MATCH" : "ÉCART — ce fichier a été modifié depuis sa création"));
    lignes.push("Nouveau profil (" + formaterDateFr(vn.creeLe) + ") : empreinte " + (vn.match ? "MATCH" : "ÉCART — ce fichier a été modifié depuis sa création"));
    var cmp = comparerProfils(ancien, nouveau);
    if (!cmp.ajoutees.length && !cmp.retirees.length) {
      lignes.push("Aucun changement d’options entre les deux profils : mêmes coches, au complet.");
    }
    cmp.ajoutees.forEach(function (o) { lignes.push("AJOUTÉE — " + o.nom); });
    cmp.retirees.forEach(function (o) { lignes.push("RETIRÉE — " + o.nom); });
    if (cmp.conservees.length) {
      lignes.push("Conservées (" + cmp.conservees.length + ") : " + cmp.conservees.map(function (o) { return o.nom; }).join(" ; ") + ".");
    }
    if (cmp.inconnues.length) {
      lignes.push("Ids d’options inconnus du catalogue actuel, non nommés : " + cmp.inconnues.join(", ") + ".");
    }
    zone.textContent = lignes.join("\n");
  }

  var b1 = el("btn-lire");
  if (b1) { b1.addEventListener("click", function () { lancerLecture(); }); }
  var b2 = el("btn-comparer");
  if (b2) { b2.addEventListener("click", function () { lancerComparaison(); }); }
})();
