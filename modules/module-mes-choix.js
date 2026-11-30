/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Mes choix : le configurateur du gardien.
 * Directive d'Alex du 30 novembre 2026, 11 h 16 : « je veux que mon site
 * Web, dans une page, puisse l'aider à choisir, à cocher, les choix que
 * lui il fait sur ses données […] ça va être dans les options […] une
 * fois qu'on a le produit, comment on déverrouille sa mémoire cumulative
 * chaînée de son téléphone : qu'est-ce qu'il veut que sa mémoire
 * cumulative chaînée SoPHIa espion effectue — on peut lui offrir le
 * brouillage des publicités, on peut faire plein de choses, c'est ça
 * qu'il faut affiner et créer de plus. »
 *
 * Ce module tient le catalogue des options RÉELLES du système — chacune
 * ancrée dans une pièce existante du chantier ou dans un mandat d'Alex,
 * chacune étiquetée sans gonflage : ce qu'elle fait, ce qu'elle ne fait
 * pas, son niveau (toujours gratuit / inclus au package / niveau
 * extension ou téléphone) et son état honnête (disponible sur le site /
 * en construction / au produit).
 *
 * LE PROFIL DE CHOIX : au geste de la personne, le module compose
 * localement l'objet profil (options cochées, date, version du
 * catalogue), en calcule l'empreinte SHA-256, et offre le fichier
 * (.json), le reçu lisible et la revérification (recharger un profil →
 * recalcul MATCH / ÉCART). RIEN n'est envoyé ni gardé par le site :
 * tout se calcule et se conserve sur l'appareil de la personne.
 *
 * LE DÉVERROUILLAGE, dit comme il est : ce profil ne déverrouille rien
 * aujourd'hui. Le jour de l'activation du produit sur le téléphone,
 * c'est ce fichier que la mémoire cumulative chaînée lira, dont elle
 * vérifiera l'empreinte, et elle configurera l'espion pour effectuer
 * EXACTEMENT les options cochées — rien de plus, rien d'autre.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

(function () {
  "use strict";

  var VERSION_CATALOGUE = "2026-11-30.1";
  var TYPE_PROFIL = "profil-de-choix-sophia";

  var NIVEAUX = {
    gratuit: "Toujours gratuit",
    package: "Inclus au package du produit",
    extension: "Niveau extension (puis téléphone)"
  };

  var ETATS = {
    site: "Disponible sur le site",
    construction: "En construction",
    produit: "Au produit — s’activera sur ton téléphone"
  };

  /* ------------------------------------------------------------------ */
  /* Le catalogue — chaque option est ancrée : une page du chantier,    */
  /* un module construit, ou un mandat daté d'Alex. Aucune option       */
  /* inventée ; aucun état gonflé.                                      */
  /* ------------------------------------------------------------------ */

  var CATALOGUE = [
    {
      id: "espion",
      nom: "L’espion — le gardien dans ton téléphone",
      intro: "Le poste d’observation, dans ton camp : il regarde ce qu’on te prend, agit selon tes règles, se souvient de tout et peut le prouver.",
      options: [
        {
          id: "observer-inverse", nom: "Observer ce qui part — l’espion inverse",
          fait: "Pour 19 plateformes, il te montre ce qui est récolté, vers qui ça part, dans quel but — depuis leurs propres documents lus en entier — et il mesure en direct ce que ton navigateur expose.",
          nefait: "Il ne voit ni les applications de ton téléphone, ni le contenu de tes messages.",
          niveau: "gratuit", etat: "site", page: "contre-espion.html"
        },
        {
          id: "journal-chaine", nom: "Le journal chaîné et les reçus de visite",
          fait: "Chaque action de l’espion et chaque visite observée est versée dans un journal local chaîné (SHA-256), exportable et revérifiable — MATCH ou ÉCART.",
          nefait: "Il ne prouve que ce que l’espion a vu et fait — jamais ce qu’une plateforme détient en secret.",
          niveau: "gratuit", etat: "site", page: "contre-espion.html"
        },
        {
          id: "bruit-profil", nom: "Le bruit de profil",
          fait: "Il émet de vraies requêtes de recherche leurres, aux catégories et à la cadence que tu choisis, pour diluer le profil qu’on compose sur toi.",
          nefait: "Il n’efface pas un profil et ne promet pas l’invisibilité : il dilue, et son effet varie selon les plateformes.",
          niveau: "gratuit", etat: "site", page: "contre-espion.html"
        },
        {
          id: "blocage-categories", nom: "Bloquer les pisteurs par catégorie",
          fait: "À l’extension, il bloque à la source les requêtes vers les pisteurs identifiés, catégorie par catégorie — publicité, mesure d’audience, médias sociaux, replay de session.",
          nefait: "Il ne bloque pas ce qui circule à l’intérieur des applications du téléphone.",
          niveau: "extension", etat: "construction", page: "contre-espion.html"
        },
        {
          id: "regles-debout", nom: "Tes règles debout + le signal GPC",
          fait: "Tu poses tes refus une fois, par catégorie, et l’espion les applique partout où il passe, avec le signal Global Privacy Control (GPC) envoyé aux sites.",
          nefait: "Le GPC est un signal : il ne peut pas forcer un site à l’honorer, et l’espion ne décide jamais à ta place.",
          niveau: "extension", etat: "construction", page: "contre-espion.html"
        },
        {
          id: "alarme-changement", nom: "L’alarme de changement silencieux",
          fait: "L’espion se souvient des destinataires de chaque site connu et te signale le jour même l’arrivée d’un nouveau venu — le changement ne passe plus en douce.",
          nefait: "Elle repère les destinataires nouveaux ; elle ne lit pas les politiques à ta place — c’est le Veilleur.",
          niveau: "extension", etat: "construction", page: "contre-espion.html"
        },
        {
          id: "brouillage-pubs", nom: "Le brouillage des publicités",
          fait: "Au téléphone, il nourrit en continu ton profil publicitaire de signaux d’intérêt leurres, pour que ce que les régies croient savoir de toi devienne du bruit.",
          nefait: "Il ne bloque pas l’affichage des publicités et ne clique jamais une annonce — cliquer serait de la fraude.",
          niveau: "package", etat: "produit", page: "options-brouillage.html"
        },
        {
          id: "mode-intimite", nom: "Le mode intimité",
          fait: "Tes chambres sensibles vivent chiffrées par une phrase que tu choisis, derrière un écran neutre et vide — rien de lisible au repos.",
          nefait: "Il ne produit aucun faux sceau et ne cache pas l’existence de l’application elle-même.",
          niveau: "package", etat: "site", page: "options-brouillage.html"
        },
        {
          id: "horloge-cosmique", nom: "L’Horloge Cosmique de ton registre",
          fait: "Chaque sceau de ton registre peut être accompagné de ses coordonnées cosmiques — jour julien, temps sidéral à ton ancrage, Soleil, Lune — recalculables par quiconque.",
          nefait: "Elle ne date pas : le ciel se calcule pour toute date ; seuls l’ancrage externe et la réception par autrui datent.",
          niveau: "package", etat: "site", page: "horloge-cosmique.html"
        },
        {
          id: "constitution", nom: "La Constitution Mathématique de ton registre",
          fait: "Les dix invariants de ta mémoire chaînée, énoncés en un document-cadre que tu adoptes ; son texte canonique porte sa propre somme SHA-256.",
          nefait: "Elle détecte un changement ; elle n’empêche ni une copie ni une fourche — et ce n’est pas un avis juridique.",
          niveau: "package", etat: "site", page: "constitution-mathematique.html"
        }
      ]
    },
    {
      id: "donnees",
      nom: "Tes données et tes droits",
      intro: "Les outils des droits : voir la collecte, exercer les recours, garder la preuve. Ce qui relève d’un droit reste toujours gratuit.",
      options: [
        {
          id: "detecteur-collecte", nom: "Le Détecteur de collecte excessive",
          fait: "Il analyse formulaires et paramètres et signale ce qui recueille plus que le nécessaire, poste par poste.",
          nefait: "Il ne bloque pas la collecte : il la rend visible ; le geste reste le tien.",
          niveau: "gratuit", etat: "site", page: "detecteur-collecte.html"
        },
        {
          id: "surveillance-permissions", nom: "La Surveillance de permissions",
          fait: "L’inventaire chaîné des permissions de tes applications ; au téléphone, chaque changement t’est signalé dès qu’il survient.",
          nefait: "Il ne peut ni accorder ni retirer une permission à ta place — iOS et Android réservent ce geste à l’utilisateur.",
          niveau: "package", etat: "site", page: "surveillance-permissions.html"
        },
        {
          id: "controle-export", nom: "Le Contrôle d’export",
          fait: "Il ouvre la boîte qu’une plateforme te remet, la compare à ce qu’elle devait contenir, et te remet le reçu d’écart, scellé.",
          nefait: "Il ne peut pas forcer une plateforme à remettre ce qu’elle retient.",
          niveau: "gratuit", etat: "site", page: "controle-export.html"
        },
        {
          id: "depart-propre", nom: "Le Départ propre",
          fait: "L’ordre des gestes pour quitter une plateforme sans rien perdre, et le reçu de sortie scellé qui prouve ton départ.",
          nefait: "Il ne supprime pas ton compte à ta place — le dernier geste reste le tien.",
          niveau: "gratuit", etat: "site", page: "depart-propre.html"
        },
        {
          id: "decodeur-reponse", nom: "Le Décodeur de réponse",
          fait: "Il traduit la réponse d’une plateforme en ce qu’elle dit vraiment, et nomme ce qui manque.",
          nefait: "Ce n’est pas un avis juridique.",
          niveau: "gratuit", etat: "site", page: "decodeur-reponse.html"
        },
        {
          id: "horloge-demande", nom: "L’Horloge de demande",
          fait: "Elle suit chacune de tes demandes (accès, correction, suppression) : le compte à rebours du délai de 30 jours de la loi, la relance prête à partir, et le reçu chaîné du dépassement.",
          nefait: "Elle n’envoie rien à ta place — chaque envoi reste ton geste.",
          niveau: "gratuit", etat: "construction", page: "horloge-de-demande.html"
        },
        {
          id: "veilleur-conditions", nom: "Le Veilleur de changements de conditions",
          fait: "Il compare deux lectures d’une même politique et traduit ce qui a changé en conséquences concrètes, pas en texte juridique.",
          nefait: "Il montre les changements ; il ne juge pas leur légalité.",
          niveau: "gratuit", etat: "construction", page: "veilleur-conditions.html"
        },
        {
          id: "interfaces-truquees", nom: "Le Détecteur d’interfaces truquées",
          fait: "Il t’entraîne à repérer les consentements piégés et guide la capture qui constitue la pièce d’une plainte à la CAI.",
          nefait: "Il ne capture pas automatiquement les écrans des autres applications.",
          niveau: "gratuit", etat: "construction", page: "interfaces-truquees.html"
        },
        {
          id: "revelateur-prix", nom: "Le Révélateur de prix",
          fait: "Un protocole guidé pour comparer le prix qu’on te montre à un prix en contexte neutre, et consigner l’écart, daté et chaîné.",
          nefait: "Un écart consigné est une observation datée — pas, à lui seul, une preuve de discrimination.",
          niveau: "gratuit", etat: "construction", page: "prix-de-surveillance.html"
        },
        {
          id: "contester-machine", nom: "Contester la machine",
          fait: "Face à une décision entièrement automatisée, il construit ta demande d’explication et de révision humaine (article 12.1 de la Loi 25), avec tes pièces.",
          nefait: "Il ne conteste pas à ta place et ne garantit pas l’issue.",
          niveau: "gratuit", etat: "construction", page: null
        },
        {
          id: "barometre", nom: "Le Baromètre de la Loi 25",
          fait: "Il classe les plateformes selon ce que leurs documents énoncent — ou taisent — sur les délais de réponse à tes demandes.",
          nefait: "Il classe des documents lus et datés ; il ne mesure pas les pratiques réelles.",
          niveau: "gratuit", etat: "site", page: "barometre-loi-25.html"
        },
        {
          id: "repertoire-rprp", nom: "Le Répertoire des RPRP",
          fait: "Il trouve le bon responsable de la protection des renseignements personnels avant que tu écrives, pour que ta demande entre dans le délai de la loi.",
          nefait: "Sa couverture est partielle et il le dit ; aucun nom n’y est inventé.",
          niveau: "gratuit", etat: "site", page: "repertoire-rprp.html"
        }
      ]
    },
    {
      id: "appareil",
      nom: "L’appareil",
      intro: "L’état du téléphone lui-même : ce qui l’expose, ce qui le protège, et la preuve que tes sauvegardes tiendront le jour où il le faudra.",
      options: [
        {
          id: "gardien-appareil", nom: "Le Gardien de l’appareil",
          fait: "Il surveille l’état qui t’expose — mises à jour en retard, verrouillage, chiffrement, applications installées — et te signale ce qui compte, quand ça change.",
          nefait: "Il ne peut ni mettre à jour, ni chiffrer, ni désinstaller à ta place : ces gestes appartiennent au système et à toi.",
          niveau: "package", etat: "produit", page: "securiser-ses-donnees.html"
        },
        {
          id: "preuve-sauvegarde", nom: "La Sauvegarde et sa preuve",
          fait: "Il vérifie que tes sauvegardes existent, qu’elles sont récentes et restaurables, et il en garde la preuve chaînée.",
          nefait: "Il ne stocke pas tes données : la sauvegarde reste chez toi, sous ton contrôle.",
          niveau: "package", etat: "produit", page: null
        }
      ]
    },
    {
      id: "comptes",
      nom: "Les comptes",
      intro: "Tes portes d’entrée : leurs protections, leur inventaire, et le parcours des premières heures quand une brèche est annoncée.",
      options: [
        {
          id: "parcours-breche", nom: "Le Parcours brèche 24 h",
          fait: "Une brèche annoncée : le parcours des premières 24 heures, geste par geste, pour reprendre tes comptes dans le bon ordre.",
          nefait: "Il ne peut ni déclarer la brèche, ni parler à l’entreprise à ta place.",
          niveau: "gratuit", etat: "site", page: "parcours-breche.html"
        },
        {
          id: "veille-comptes", nom: "La Veille des comptes et des brèches",
          fait: "L’inventaire de tes comptes et de leurs protections (mot de passe unique, passkey, double facteur), et l’alerte quand une brèche connue touche une de tes adresses.",
          nefait: "Il ne détient jamais tes mots de passe : il garde l’état de tes protections, pas tes secrets.",
          niveau: "package", etat: "produit", page: null
        }
      ]
    },
    {
      id: "reseau",
      nom: "Le réseau",
      intro: "Les chemins que prennent tes données : les réseaux où ton téléphone se branche, et la recherche qui ne te suit pas.",
      options: [
        {
          id: "gardien-reseau", nom: "Le Gardien du réseau",
          fait: "Il signale les Wi-Fi inconnus, l’état de ton VPN et de ton DNS, et garde l’historique chaîné des réseaux où ton téléphone s’est branché.",
          nefait: "Il ne chiffre pas ton trafic lui-même — c’est le travail du VPN que tu choisis.",
          niveau: "package", etat: "produit", page: null
        },
        {
          id: "recherche-privee", nom: "La Recherche privée par défaut",
          fait: "Le geste complet pour chercher sans être suivi : DuckDuckGo comme moteur par défaut de ton téléphone, et Duck.ai pour des IA anonymes.",
          nefait: "Elle ne te rend pas anonyme face à ton fournisseur d’accès — c’est le rôle du réseau (VPN).",
          niveau: "gratuit", etat: "site", page: "recherche.html"
        }
      ]
    },
    {
      id: "famille",
      nom: "La famille",
      intro: "Les mêmes protections pour les tiens — réglées par toi, avec l’accord de chacun. Le gardien protège ; il n’espionne personne de la famille.",
      options: [
        {
          id: "gardien-famille", nom: "Le Gardien de famille",
          fait: "Un profil de choix par personne : les mêmes protections, réglées pour tes enfants et tes aînés, administrées depuis ton appareil, avec l’accord de chacun.",
          nefait: "Il ne surveille pas les tiens : il protège chaque personne, il n’espionne personne de la famille.",
          niveau: "package", etat: "produit", page: null
        }
      ]
    }
  ];

  /* ------------------------------------------------------------------ */
  /* Les trois points de départ — des jeux pré-cochés, modifiables.     */
  /* ------------------------------------------------------------------ */

  var POINTS_DE_DEPART = {
    base: {
      nom: "La base",
      description: "Le minimum du gardien : voir ce qui part, garder le reçu, repérer l’excès, veiller les permissions, tenir les délais, réagir à une brèche.",
      options: ["observer-inverse", "journal-chaine", "detecteur-collecte", "surveillance-permissions", "veilleur-conditions", "parcours-breche"]
    },
    equilibre: {
      nom: "L’équilibré",
      description: "La base, plus le blocage, les règles debout, l’alarme de changement, le bruit, le suivi complet des demandes et les départs propres.",
      options: ["observer-inverse", "journal-chaine", "detecteur-collecte", "surveillance-permissions", "veilleur-conditions", "parcours-breche",
        "blocage-categories", "regles-debout", "alarme-changement", "bruit-profil", "horloge-demande", "controle-export",
        "depart-propre", "decodeur-reponse", "barometre", "repertoire-rprp", "recherche-privee", "mode-intimite"]
    },
    maximum: {
      nom: "Le maximum",
      description: "Tout le catalogue : chaque option offerte, cochée. Tu pourras toujours décocher — le profil ne vaut que par ton geste.",
      options: null /* toutes, résolu à l’exécution */
    }
  };

  /* ------------------------------------------------------------------ */
  /* Fonctions pures — le profil, son empreinte, sa revérification.     */
  /* ------------------------------------------------------------------ */

  function toutesLesOptions() {
    var out = [];
    CATALOGUE.forEach(function (d) { d.options.forEach(function (o) { out.push(o); }); });
    return out;
  }

  function optionParId(id) {
    var trouvee = null;
    toutesLesOptions().forEach(function (o) { if (o.id === id) { trouvee = o; } });
    return trouvee;
  }

  function idsValides(ids) {
    return (ids || []).filter(function (id) { return optionParId(id) !== null; });
  }

  function idsTries(ids) {
    return idsValides(ids).slice().sort();
  }

  /* L’objet canonique : l’ordre des clés et le tri des options font    */
  /* partie du format — c’est cette forme exacte qui est hachée.        */
  function objetCanonique(ids, creeLe) {
    return {
      type: TYPE_PROFIL,
      version_catalogue: VERSION_CATALOGUE,
      cree_le: creeLe,
      options: idsTries(ids)
    };
  }

  function chaineCanonique(ids, creeLe) {
    return JSON.stringify(objetCanonique(ids, creeLe));
  }

  async function sha256Hex(texte) {
    var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texte));
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return ("0" + b.toString(16)).slice(-2);
    }).join("");
  }

  async function empreinteProfil(ids, creeLe) {
    return sha256Hex(chaineCanonique(ids, creeLe));
  }

  async function construireProfil(ids, creeLe) {
    var obj = objetCanonique(ids, creeLe);
    obj.empreinte_sha256 = await sha256Hex(JSON.stringify(obj));
    return obj;
  }

  /* Revérification : on reconstruit l’objet canonique depuis le profil */
  /* chargé et on recalcule. Un seul caractère changé → ÉCART.          */
  async function verifierProfil(profil) {
    if (!profil || typeof profil !== "object") { return { valide: false, raison: "Ce fichier n’est pas un profil lisible." }; }
    if (profil.type !== TYPE_PROFIL) { return { valide: false, raison: "Ce fichier n’est pas un profil de choix SoPHIa." }; }
    if (!Array.isArray(profil.options) || typeof profil.cree_le !== "string" || typeof profil.empreinte_sha256 !== "string") {
      return { valide: false, raison: "Profil incomplet : il manque la date, les options ou l’empreinte." };
    }
    var recalculee = await empreinteProfil(profil.options, profil.cree_le);
    var match = (recalculee === profil.empreinte_sha256);
    return {
      valide: true,
      match: match,
      empreinteRecalculee: recalculee,
      empreinteStockee: profil.empreinte_sha256,
      creeLe: profil.cree_le,
      versionCatalogue: profil.version_catalogue || "(non déclarée)",
      options: idsTries(profil.options).map(function (id) { return optionParId(id); }),
      inconnues: (profil.options || []).filter(function (id) { return optionParId(id) === null; })
    };
  }

  /* Le résumé vivant : ce que le gardien fera, et ce qu’il ne fera pas. */
  function resumeChoix(ids) {
    var coches = idsTries(ids);
    var fera = [], pasActive = [];
    CATALOGUE.forEach(function (d) {
      var noms = [];
      d.options.forEach(function (o) { if (coches.indexOf(o.id) !== -1) { noms.push(o.nom); } });
      if (noms.length) { fera.push({ domaine: d.nom, noms: noms }); }
    });
    toutesLesOptions().forEach(function (o) { if (coches.indexOf(o.id) === -1) { pasActive.push(o.nom); } });
    return { fera: fera, pasActive: pasActive, nombre: coches.length, total: toutesLesOptions().length };
  }

  function texteRecu(profil) {
    var lignes = [];
    lignes.push("REÇU — MON PROFIL DE CHOIX");
    lignes.push("SoPHIa — Mémoire Cumulative Chaînée Souveraine");
    lignes.push("");
    lignes.push("Créé le : " + profil.cree_le);
    lignes.push("Version du catalogue : " + profil.version_catalogue);
    lignes.push("Options cochées : " + profil.options.length);
    lignes.push("");
    var parId = {};
    profil.options.forEach(function (id) { parId[id] = true; });
    CATALOGUE.forEach(function (d) {
      var noms = [];
      d.options.forEach(function (o) { if (parId[o.id]) { noms.push("  - " + o.nom); } });
      if (noms.length) { lignes.push(d.nom + " :"); lignes.push.apply(lignes, noms); lignes.push(""); }
    });
    lignes.push("Empreinte SHA-256 du profil :");
    lignes.push(profil.empreinte_sha256);
    lignes.push("");
    lignes.push("Ce reçu est le document de tes choix, signé de ton geste.");
    lignes.push("Le jour de l’activation du produit sur ton téléphone, c’est le");
    lignes.push("fichier profil (.json) que ta mémoire cumulative chaînée lira,");
    lignes.push("dont elle vérifiera l’empreinte — et elle configurera l’espion");
    lignes.push("pour effectuer exactement ces options. Rien de plus, rien d’autre.");
    lignes.push("Changer d’avis = refaire un profil ; l’ancien reste dans ton journal.");
    lignes.push("Ce fichier n’existe que chez toi : le site ne l’a ni reçu ni gardé.");
    return lignes.join("\n");
  }

  var API = {
    VERSION_CATALOGUE: VERSION_CATALOGUE,
    TYPE_PROFIL: TYPE_PROFIL,
    NIVEAUX: NIVEAUX, ETATS: ETATS,
    CATALOGUE: CATALOGUE, POINTS_DE_DEPART: POINTS_DE_DEPART,
    toutesLesOptions: toutesLesOptions, optionParId: optionParId,
    objetCanonique: objetCanonique, chaineCanonique: chaineCanonique,
    construireProfil: construireProfil, empreinteProfil: empreinteProfil,
    verifierProfil: verifierProfil, resumeChoix: resumeChoix, texteRecu: texteRecu
  };

  if (typeof module !== "undefined" && module.exports) { module.exports = API; }
  if (typeof window !== "undefined") { window.MesChoix = API; }

  /* ------------------------------------------------------------------ */
  /* Partie page — seulement dans un navigateur.                        */
  /* ------------------------------------------------------------------ */

  if (typeof document === "undefined") { return; }

  function el(tag, cls, texte) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (texte != null) { n.textContent = texte; }
    return n;
  }

  var coches = {};

  function idsCoches() {
    return Object.keys(coches).filter(function (id) { return coches[id]; });
  }

  function majResume() {
    var r = resumeChoix(idsCoches());
    var fera = document.getElementById("resume-fera");
    var pas = document.getElementById("resume-pas");
    var compte = document.getElementById("resume-compte");
    if (!fera) { return; }
    fera.textContent = "";
    if (!r.fera.length) {
      fera.appendChild(el("li", null, "Rien pour l’instant — coche au moins une option, ou pars d’un des trois points de départ."));
    }
    r.fera.forEach(function (g) {
      var li = el("li");
      li.appendChild(el("strong", null, g.domaine + " — "));
      li.appendChild(document.createTextNode(g.noms.join(" ; ") + "."));
      fera.appendChild(li);
    });
    pas.textContent = "";
    r.pasActive.forEach(function (nom) {
      pas.appendChild(el("li", null, "Pas activé : " + nom + "."));
    });
    var jamais = el("li");
    jamais.appendChild(el("strong", null, "Jamais, quel que soit le profil : "));
    jamais.appendChild(document.createTextNode("vendre ou transmettre tes données, décider à ta place, agir hors de ce profil, ni produire un faux sceau."));
    pas.appendChild(jamais);
    compte.textContent = r.nombre + " option" + (r.nombre > 1 ? "s" : "") + " cochée" + (r.nombre > 1 ? "s" : "") + " sur " + r.total + ".";
  }

  function appliquerCases() {
    var inputs = document.querySelectorAll("input[data-option]");
    for (var i = 0; i < inputs.length; i++) {
      inputs[i].checked = !!coches[inputs[i].getAttribute("data-option")];
    }
    majResume();
  }

  function rendreCatalogue() {
    var hote = document.getElementById("catalogue-choix");
    if (!hote) { return; }
    hote.textContent = "";
    CATALOGUE.forEach(function (d) {
      var sec = el("section", "domaine-choix");
      sec.appendChild(el("h3", null, d.nom));
      sec.appendChild(el("p", null, d.intro));
      d.options.forEach(function (o) {
        var bloc = el("div", "option-choix");
        var label = el("label", "option-entete");
        var input = document.createElement("input");
        input.type = "checkbox";
        input.setAttribute("data-option", o.id);
        input.addEventListener("change", function () {
          coches[o.id] = input.checked;
          cacherResultatProfil();
          majResume();
        });
        label.appendChild(input);
        label.appendChild(el("strong", null, " " + o.nom));
        bloc.appendChild(label);
        var ul = el("ul");
        var liF = el("li"); liF.appendChild(el("strong", null, "Ce qu’elle fait : ")); liF.appendChild(document.createTextNode(o.fait)); ul.appendChild(liF);
        var liN = el("li"); liN.appendChild(el("strong", null, "Ce qu’elle ne fait pas : ")); liN.appendChild(document.createTextNode(o.nefait)); ul.appendChild(liN);
        var liNiv = el("li"); liNiv.appendChild(el("strong", null, "Niveau : ")); liNiv.appendChild(document.createTextNode(NIVEAUX[o.niveau] + " · ")); liNiv.appendChild(el("strong", null, "État : ")); liNiv.appendChild(document.createTextNode(ETATS[o.etat] + ".")); ul.appendChild(liNiv);
        bloc.appendChild(ul);
        if (o.page) {
          var p = el("p");
          var a = el("a", null, "Sa page, pour l’éprouver →");
          a.href = o.page;
          p.appendChild(a);
          bloc.appendChild(p);
        }
        sec.appendChild(bloc);
      });
      hote.appendChild(sec);
    });
  }

  function cacherResultatProfil() {
    var zone = document.getElementById("resultat-profil");
    if (zone) { zone.hidden = true; }
  }

  var dernierProfil = null;

  async function creerProfil() {
    var ids = idsCoches();
    var zone = document.getElementById("resultat-profil");
    var msg = document.getElementById("profil-message");
    if (!ids.length) {
      if (msg) { msg.textContent = "Coche au moins une option avant de créer ton profil — un profil vide ne configurerait rien."; }
      return;
    }
    var creeLe = new Date().toISOString();
    dernierProfil = await construireProfil(ids, creeLe);
    if (msg) { msg.textContent = ""; }
    document.getElementById("profil-empreinte").textContent = dernierProfil.empreinte_sha256;
    document.getElementById("profil-meta").textContent =
      "Créé le " + dernierProfil.cree_le + " · " + dernierProfil.options.length + " options · catalogue " + dernierProfil.version_catalogue + ".";
    document.getElementById("recu-profil").textContent = texteRecu(dernierProfil);
    var secRecu = document.getElementById("section-recu");
    if (secRecu) { secRecu.hidden = false; }
    if (zone) { zone.hidden = false; }
  }

  function telechargerProfil() {
    if (!dernierProfil) { return; }
    var blob = new Blob([JSON.stringify(dernierProfil, null, 2) + "\n"], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "mon-profil-de-choix-sophia.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  async function verifierDepuisTexte(texte) {
    var sortie = document.getElementById("verification-resultat");
    var profil;
    try { profil = JSON.parse(texte); } catch (e) {
      sortie.textContent = "ÉCART — ce contenu n’est pas un profil JSON lisible.";
      return;
    }
    var r = await verifierProfil(profil);
    if (!r.valide) { sortie.textContent = "ÉCART — " + r.raison; return; }
    var lignes = [];
    lignes.push(r.match ? "MATCH — l’empreinte recalcule à l’identique : ce profil est intact, tel qu’il a été créé."
                        : "ÉCART — l’empreinte ne recalcule pas : ce profil a été modifié depuis sa création. Ne l’utilise pas pour configurer quoi que ce soit.");
    lignes.push("Créé le : " + r.creeLe + " · catalogue " + r.versionCatalogue + ".");
    lignes.push("Empreinte recalculée : " + r.empreinteRecalculee);
    if (r.options.length) {
      lignes.push("Choix qu’il porte :");
      r.options.forEach(function (o) { lignes.push("  - " + o.nom); });
    }
    if (r.inconnues.length) {
      lignes.push("Options inconnues de ce catalogue (ignorées au recalcul des noms, comptées dans l’empreinte) : " + r.inconnues.join(", ") + ".");
    }
    sortie.textContent = lignes.join("\n");
  }

  function brancher() {
    rendreCatalogue();
    appliquerCases();
    var boutons = document.querySelectorAll("[data-preset]");
    for (var i = 0; i < boutons.length; i++) {
      boutons[i].addEventListener("click", function () {
        var cle = this.getAttribute("data-preset");
        var jeu = POINTS_DE_DEPART[cle];
        if (!jeu) { return; }
        coches = {};
        var ids = (cle === "maximum") ? toutesLesOptions().map(function (o) { return o.id; }) : jeu.options;
        ids.forEach(function (id) { coches[id] = true; });
        cacherResultatProfil();
        appliquerCases();
      });
    }
    var bCreer = document.getElementById("btn-creer-profil");
    if (bCreer) { bCreer.addEventListener("click", function () { creerProfil(); }); }
    var bTel = document.getElementById("btn-telecharger");
    if (bTel) { bTel.addEventListener("click", telechargerProfil); }
    var bImp = document.getElementById("btn-imprimer");
    if (bImp) {
      bImp.addEventListener("click", function () {
        document.body.classList.add("impression-recu");
        window.print();
        setTimeout(function () { document.body.classList.remove("impression-recu"); }, 500);
      });
    }
    var bVer = document.getElementById("btn-verifier");
    if (bVer) {
      bVer.addEventListener("click", function () {
        var t = document.getElementById("verification-texte").value;
        if (t && t.trim()) { verifierDepuisTexte(t); }
      });
    }
    var fichier = document.getElementById("verification-fichier");
    if (fichier) {
      fichier.addEventListener("change", function () {
        var f = fichier.files && fichier.files[0];
        if (!f) { return; }
        var lecteur = new FileReader();
        lecteur.onload = function () {
          document.getElementById("verification-texte").value = String(lecteur.result || "");
          verifierDepuisTexte(String(lecteur.result || ""));
        };
        lecteur.readAsText(f);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", brancher);
  } else {
    brancher();
  }
})();
