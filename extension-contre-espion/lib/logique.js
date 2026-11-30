/* Espion inverse — logique partagée.
 * Utilisée par le service worker (importScripts), la fenêtre surgissante,
 * la page de règles et les épreuves en node. Aucune dépendance, aucun
 * accès réseau.
 * Principe : on identifie seulement ce que la base locale connaît ;
 * tout le reste est rapporté comme « tiers non identifié ». */
(function (global) {
  'use strict';

  var PREV_GENESE = 'GENESE-ESPION-INVERSE-v1';

  /* Suffixes publics en deux parties les plus courants, pour approcher le
   * domaine enregistrable sans embarquer toute la liste des suffixes publics.
   * C'est une approximation, déclarée comme telle dans le README. */
  var SUFFIXES_DOUBLES = [
    'co.uk', 'org.uk', 'ac.uk', 'gov.uk',
    'com.au', 'net.au', 'org.au',
    'co.nz', 'org.nz',
    'com.br', 'com.mx', 'com.ar', 'com.co',
    'co.jp', 'co.kr', 'com.tw', 'com.hk',
    'gc.ca', 'gov.on.ca', 'gouv.qc.ca'
  ];

  function hoteDe(url) {
    try {
      return new URL(url).hostname.toLowerCase();
    } catch (e) {
      return '';
    }
  }

  function domaineRegistrable(hote) {
    if (!hote) return '';
    var parties = hote.split('.').filter(Boolean);
    if (parties.length <= 2) return hote;
    var deux = parties.slice(-2).join('.');
    if (SUFFIXES_DOUBLES.indexOf(deux) !== -1) {
      return parties.slice(-3).join('.');
    }
    return deux;
  }

  /* Une requête est tierce si son domaine enregistrable diffère de celui
   * de la page visitée. Les sous-domaines du même domaine ne sont pas tiers. */
  function estTiers(urlPage, urlRequete) {
    var hoteReq = hoteDe(urlRequete);
    if (!hoteReq) return false;
    var hotePage = hoteDe(urlPage);
    if (!hotePage) return false;
    return domaineRegistrable(hoteReq) !== domaineRegistrable(hotePage);
  }

  /* Appariement par suffixe de domaine : l'hôte est égal au domaine de la
   * base ou en est un sous-domaine. Retourne l'entrée de la base ou null. */
  function apparierPisteur(hote, pisteurs) {
    if (!hote || !pisteurs) return null;
    for (var i = 0; i < pisteurs.length; i++) {
      var domaines = pisteurs[i].domaines || [];
      for (var j = 0; j < domaines.length; j++) {
        var d = domaines[j].toLowerCase();
        if (hote === d || hote.slice(-(d.length + 1)) === '.' + d) {
          return pisteurs[i];
        }
      }
    }
    return null;
  }

  /* ---------- Familles de règles debout ----------
   * Les catégories fines de la base sont rattachées à quatre familles
   * que l'utilisateur règle d'un seul geste. L'ordre des tests tranche
   * les catégories mixtes : médias sociaux d'abord, relecture ensuite,
   * publicité ensuite, mesure pour le reste. */
  var FAMILLES = {
    publicite: 'Publicité',
    mesure: "Mesure d'audience et de produit",
    sociaux: 'Médias sociaux',
    relecture: 'Relecture de session'
  };

  function familleDe(categorie) {
    if (!categorie) return 'mesure';
    if (categorie.indexOf('médias sociaux') !== -1) return 'sociaux';
    if (categorie.indexOf('Relecture') !== -1) return 'relecture';
    if (categorie.indexOf('Publicité') !== -1 ||
        categorie.indexOf('reciblage') !== -1 ||
        categorie.indexOf('programmatique') !== -1 ||
        categorie.indexOf('Recommandation') !== -1) return 'publicite';
    return 'mesure';
  }

  var REGLES_DEFAUT = {
    publicite: 'observer',
    mesure: 'observer',
    sociaux: 'observer',
    relecture: 'observer',
    gpc: false
  };

  /* Décision des règles debout pour un pisteur identifié :
   * 'bloquer' | 'demander' | 'observer'. Aucune règle, aucun geste :
   * l'espion n'agit jamais au-delà de ce que l'utilisateur a posé. */
  function decisionPour(pisteur, regles) {
    if (!pisteur) return 'observer';
    var r = regles || REGLES_DEFAUT;
    var mode = r[familleDe(pisteur.categorie)];
    return (mode === 'bloquer' || mode === 'demander') ? mode : 'observer';
  }

  async function sha256Hex(texte) {
    var tampon = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
    return Array.from(new Uint8Array(tampon)).map(function (b) {
      return b.toString(16).padStart(2, '0');
    }).join('');
  }

  /* Forme canonique d'une entrée de journal : seuls ces champs, dans cet
   * ordre, entrent dans le sceau. Les destinataires sont triés par hôte
   * pour que le recalcul soit déterministe.
   * Types d'entrées : 'visite' (reçu versé par l'utilisateur),
   * 'changement' (nouveau destinataire détecté sur un site connu),
   * 'regle' (action prise par une règle debout). */
  function canoniqueDestinataires(destinataires) {
    return (destinataires || []).map(function (d) {
      return {
        hote: d.hote,
        nom: d.nom || null,
        entreprise: d.entreprise || null,
        categorie: d.categorie || null,
        requetes: d.requetes || 0
      };
    }).sort(function (a, b) { return a.hote < b.hote ? -1 : (a.hote > b.hote ? 1 : 0); });
  }

  function canoniqueEntree(e) {
    return JSON.stringify({
      seq: e.seq,
      type: e.type || 'visite',
      horodatage: e.horodatage,
      site: e.site,
      detail: e.detail || null,
      destinataires: canoniqueDestinataires(e.destinataires)
    });
  }

  /* Sceau : SHA-256(prev + forme canonique). Même formule que la chaîne
   * d'Alex : le sceau d'une entrée engage tout le journal qui précède. */
  async function scellerEntree(entreeSansSceau, prev) {
    var sceau = await sha256Hex(prev + canoniqueEntree(entreeSansSceau));
    var entree = {};
    Object.keys(entreeSansSceau).forEach(function (k) { entree[k] = entreeSansSceau[k]; });
    entree.type = entreeSansSceau.type || 'visite';
    entree.detail = entreeSansSceau.detail || null;
    entree.destinataires = canoniqueDestinataires(entreeSansSceau.destinataires);
    entree.prev = prev;
    entree.sceau = sceau;
    return entree;
  }

  async function verifierJournal(entrees) {
    var prev = PREV_GENESE;
    for (var i = 0; i < entrees.length; i++) {
      var e = entrees[i];
      if (e.prev !== prev) {
        return { resultat: 'ÉCART', index: i, raison: 'prev inattendu' };
      }
      var attendu = await sha256Hex(prev + canoniqueEntree(e));
      if (attendu !== e.sceau) {
        return { resultat: 'ÉCART', index: i, raison: 'sceau recalculé différent du sceau stocké' };
      }
      prev = e.sceau;
    }
    return { resultat: 'MATCH', entrees: entrees.length };
  }

  /* Construit le rapport inverse à partir des observations brutes d'un
   * onglet : observations = [{url, horodatage}], urlPage = page visitée. */
  function construireRapport(urlPage, observations, pisteurs, blocages) {
    var parHote = new Map();
    var total = 0;
    (observations || []).forEach(function (obs) {
      if (!estTiers(urlPage, obs.url)) return;
      var hote = hoteDe(obs.url);
      total++;
      if (!parHote.has(hote)) {
        parHote.set(hote, {
          hote: hote,
          requetes: 0,
          premierVu: obs.horodatage,
          dernierVu: obs.horodatage,
          pisteur: apparierPisteur(hote, pisteurs)
        });
      }
      var d = parHote.get(hote);
      d.requetes++;
      if (obs.horodatage < d.premierVu) d.premierVu = obs.horodatage;
      if (obs.horodatage > d.dernierVu) d.dernierVu = obs.horodatage;
    });
    var destinataires = Array.from(parHote.values()).map(function (d) {
      return {
        hote: d.hote,
        requetes: d.requetes,
        premierVu: d.premierVu,
        dernierVu: d.dernierVu,
        pisteur: d.pisteur ? {
          id: d.pisteur.id,
          nom: d.pisteur.nom,
          entreprise: d.pisteur.entreprise,
          categorie: d.pisteur.categorie,
          but: d.pisteur.but,
          geste: d.pisteur.geste,
          famille: familleDe(d.pisteur.categorie)
        } : null,
        bloque: d.pisteur ? !!(blocages && blocages[d.pisteur.id]) : false
      };
    }).sort(function (a, b) { return b.requetes - a.requetes; });
    return {
      page: urlPage,
      pageHote: hoteDe(urlPage),
      totalRequetes: total,
      destinataires: destinataires,
      identifies: destinataires.filter(function (d) { return d.pisteur; }).length,
      nonIdentifies: destinataires.filter(function (d) { return !d.pisteur; }).length
    };
  }

  /* ---------- Mémoire des visites et alarme de changement silencieux ----
   * memoire = { [site]: { visites: n, destinataires: { [hote]: {nom,
   * entreprise, categorie, premierVu, dernierVu} } } }
   * analyserVisite compare les destinataires d'une visite à la mémoire :
   * - site inconnu : la visite pose la base (aucune alarme — tout est
   *   « nouveau » la première fois, ce n'est pas un changement) ;
   * - site connu : les hôtes jamais vus sur ce site sont les NOUVEAUX
   *   destinataires, ceux que l'alarme signale.
   * Fonction pure : elle retourne la mémoire mise à jour, sans l'écrire. */
  function analyserVisite(site, destinataires, memoire, horodatage) {
    var mem = JSON.parse(JSON.stringify(memoire || {}));
    var existant = mem[site] || null;
    var nouveaux = [];
    var destMap = {};
    (destinataires || []).forEach(function (d) { destMap[d.hote] = d; });
    if (existant) {
      Object.keys(destMap).forEach(function (hote) {
        if (!existant.destinataires[hote]) {
          nouveaux.push(destMap[hote]);
        }
      });
    }
    var entree = existant || { visites: 0, destinataires: {} };
    entree.visites += 1;
    entree.derniereVisite = horodatage;
    Object.keys(destMap).forEach(function (hote) {
      var d = destMap[hote];
      var avant = entree.destinataires[hote];
      entree.destinataires[hote] = {
        nom: d.nom || null,
        entreprise: d.entreprise || null,
        categorie: d.categorie || null,
        premierVu: avant ? avant.premierVu : (d.premierVu || horodatage),
        dernierVu: d.dernierVu || horodatage
      };
    });
    mem[site] = entree;
    return {
      siteConnu: !!existant,
      nouveaux: nouveaux,
      memoire: mem
    };
  }

  /* ---------- Le reçu qui témoigne : la pièce lisible ----------
   * Texte factuel généré depuis le journal et les règles debout.
   * Aucune qualification juridique : des faits datés, et c'est tout.
   * Les écarts relevés : des destinataires observés (entrées 'visite')
   * dont la famille est réglée à « bloquer » — l'observation a pu
   * précéder l'application de la règle, ou le blocage ne pas couvrir
   * ce domaine ; la pièce le dit sans trancher la cause. */
  function genererPiece(journal, regles, verification, dateGeneration) {
    var r = regles || REGLES_DEFAUT;
    var lignes = [];
    lignes.push('ESPION INVERSE — RELEVÉ DE VISITES');
    lignes.push('Document généré le ' + dateGeneration + ' par l\'extension Espion inverse, depuis son journal local.');
    lignes.push('Ce relevé est factuel : il consigne ce que l\'extension a observé sur l\'appareil de la personne. Il ne constitue ni un avis ni une qualification juridique.');
    lignes.push('');
    lignes.push('Vérification d\'intégrité du journal : ' + (verification ? verification.resultat : 'non effectuée') +
      (verification && verification.resultat === 'MATCH' ? ' (' + verification.entrees + ' entrées recalculées, sceaux chaînés SHA-256 concordants).' : '.'));
    lignes.push('');
    lignes.push('Règles debout de la personne au moment de la génération :');
    Object.keys(FAMILLES).forEach(function (f) {
      lignes.push('- ' + FAMILLES[f] + ' : ' + (r[f] || 'observer'));
    });
    lignes.push('- Signal Global Privacy Control (Sec-GPC) : ' + (r.gpc ? 'activé' : 'non activé'));
    lignes.push('');

    var ecarts = [];
    (journal || []).forEach(function (e) {
      var titre = e.type === 'changement' ? 'CHANGEMENT DÉTECTÉ' :
                  e.type === 'regle' ? 'ACTION D\'UNE RÈGLE DEBOUT' : 'VISITE';
      lignes.push('— ' + titre + ' — ' + e.horodatage);
      lignes.push('Site : ' + e.site);
      if (e.detail) lignes.push('Détail : ' + e.detail);
      if (e.destinataires && e.destinataires.length) {
        lignes.push('Destinataires :');
        e.destinataires.forEach(function (d) {
          var nomme = d.nom ? d.nom + ' (' + (d.entreprise || 'entreprise non nommée') + ', ' + (d.categorie || 'catégorie non nommée') + ')' : 'tiers non identifié';
          lignes.push('  · ' + d.hote + ' — ' + nomme + (d.requetes ? ' — ' + d.requetes + ' requête(s)' : ''));
          if (e.type === 'visite' && d.categorie && r[familleDe(d.categorie)] === 'bloquer') {
            ecarts.push({ horodatage: e.horodatage, site: e.site, hote: d.hote, nom: d.nom, famille: FAMILLES[familleDe(d.categorie)] });
          }
        });
      } else {
        lignes.push('Destinataires : aucun tiers observé.');
      }
      lignes.push('');
    });

    lignes.push('ÉCARTS RELEVÉS ENTRE LES OBSERVATIONS ET LES RÈGLES DEBOUT');
    if (ecarts.length) {
      lignes.push('Les destinataires suivants ont été observés alors que la règle debout de leur famille est « bloquer ». L\'observation a pu précéder l\'application de la règle, ou le blocage ne pas couvrir ce domaine ; ce relevé constate l\'écart sans en trancher la cause.');
      ecarts.forEach(function (x) {
        lignes.push('- ' + x.horodatage + ' — ' + x.site + ' → ' + x.hote + (x.nom ? ' (' + x.nom + ')' : '') + ' — famille « ' + x.famille + ' » réglée à bloquer.');
      });
    } else {
      lignes.push('Aucun écart relevé : aucun destinataire observé dans une famille réglée à « bloquer ».');
    }
    lignes.push('');
    lignes.push('Bornes de ce relevé : l\'extension observe les adresses des requêtes réseau (domaines destinataires, horodatages), jamais le contenu des pages ni le corps des requêtes. En HTTPS, les domaines sont visibles, pas les données transmises. L\'identification des destinataires repose sur une base locale de pisteurs documentés publiquement ; un domaine absent de la base est rapporté comme « tiers non identifié ».');
    return lignes.join('\n');
  }

  var CE = {
    PREV_GENESE: PREV_GENESE,
    FAMILLES: FAMILLES,
    REGLES_DEFAUT: REGLES_DEFAUT,
    hoteDe: hoteDe,
    domaineRegistrable: domaineRegistrable,
    estTiers: estTiers,
    apparierPisteur: apparierPisteur,
    familleDe: familleDe,
    decisionPour: decisionPour,
    sha256Hex: sha256Hex,
    canoniqueDestinataires: canoniqueDestinataires,
    canoniqueEntree: canoniqueEntree,
    scellerEntree: scellerEntree,
    verifierJournal: verifierJournal,
    construireRapport: construireRapport,
    analyserVisite: analyserVisite,
    genererPiece: genererPiece
  };

  global.CE = CE;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CE;
  }
})(typeof self !== 'undefined' ? self : globalThis);
