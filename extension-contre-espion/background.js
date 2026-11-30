/* Espion inverse — service worker (arrière-plan).
 *
 * Trois fonctions :
 * 1. OBSERVER — écoute en lecture seule des requêtes réseau (webRequest,
 *    listener non bloquant) ; repère les requêtes tierces par onglet.
 * 2. SE SOUVENIR ET ALERTER — mémoire locale des destinataires par site ;
 *    à la fin de chaque visite, un destinataire jamais vu sur ce site est
 *    versé au journal chaîné comme événement « changement » (l'alarme de
 *    changement silencieux).
 * 3. AGIR SELON LES RÈGLES DEBOUT — jamais au-delà : pour les familles
 *    réglées à « bloquer », les pisteurs identifiés sont bloqués par règles
 *    declarativeNetRequest dynamiques ; le signal GPC (en-tête Sec-GPC)
 *    est ajouté si l'utilisateur l'a activé. Chaque action d'une règle
 *    est versée au journal.
 *
 * Aucune donnée ne quitte l'appareil : pas de télémétrie, aucun appel
 * réseau propre à l'extension. L'état vit en mémoire de session et dans
 * chrome.storage.local (journal, mémoire des sites, règles, blocages). */
importScripts('lib/logique.js');

var PISTEURS = [];
var promessePisteurs = (async function () {
  try {
    var reponse = await fetch(chrome.runtime.getURL('trackers.json'));
    var donnees = await reponse.json();
    PISTEURS = donnees.pisteurs || [];
  } catch (e) {
    PISTEURS = [];
  }
  return PISTEURS;
})();

/* ---------- État en mémoire ---------- */
var onglets = new Map(); /* tabId -> { pageUrl, observations:[{url,horodatage}], reglesAppliquees:Set } */
var REGLES = null;       /* cache des règles debout */
var BLOCAGES = null;     /* cache : { pisteursBloques, reglesParPisteur, origineBlocage } */

function etatOnglet(tabId) {
  if (!onglets.has(tabId)) {
    onglets.set(tabId, { pageUrl: '', observations: [], reglesAppliquees: new Set() });
  }
  return onglets.get(tabId);
}

async function lireRegles() {
  if (REGLES) return REGLES;
  var res = await chrome.storage.local.get(['regles']);
  REGLES = Object.assign({}, CE.REGLES_DEFAUT, res.regles || {});
  return REGLES;
}

async function lireBlocages() {
  if (BLOCAGES) return BLOCAGES;
  var res = await chrome.storage.local.get(['pisteursBloques', 'reglesParPisteur', 'origineBlocage']);
  BLOCAGES = {
    pisteursBloques: res.pisteursBloques || {},
    reglesParPisteur: res.reglesParPisteur || {},
    origineBlocage: res.origineBlocage || {}
  };
  return BLOCAGES;
}

async function sauverBlocages() {
  await chrome.storage.local.set({
    pisteursBloques: BLOCAGES.pisteursBloques,
    reglesParPisteur: BLOCAGES.reglesParPisteur,
    origineBlocage: BLOCAGES.origineBlocage
  });
}

chrome.storage.onChanged.addListener(function (changements, zone) {
  if (zone === 'local' && changements.regles) {
    REGLES = Object.assign({}, CE.REGLES_DEFAUT, changements.regles.newValue || {});
  }
});

/* ---------- Journal chaîné local ---------- */

async function lireJournal() {
  var res = await chrome.storage.local.get(['journal']);
  return res.journal || [];
}

async function ajouterAuJournal(type, site, destinataires, detail) {
  var journal = await lireJournal();
  var prev = journal.length ? journal[journal.length - 1].sceau : CE.PREV_GENESE;
  var entree = await CE.scellerEntree({
    seq: journal.length,
    type: type,
    horodatage: new Date().toISOString(),
    site: site,
    detail: detail || null,
    destinataires: destinataires || []
  }, prev);
  journal.push(entree);
  await chrome.storage.local.set({ journal: journal });
  return entree;
}

/* ---------- Blocage (declarativeNetRequest dynamique) ---------- */

function idRegle(pisteurId, indice) {
  var h = 0;
  for (var i = 0; i < pisteurId.length; i++) {
    h = (h * 31 + pisteurId.charCodeAt(i)) >>> 0;
  }
  return (h % 90000) * 1000 + 100 + indice;
}

var ID_REGLE_GPC = 999999001;

async function poserReglesBlocage(pisteur, origine) {
  var etat = await lireBlocages();
  var anciensIds = etat.reglesParPisteur[pisteur.id] || [];
  if (anciensIds.length) {
    await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: anciensIds });
  }
  var types = ['main_frame', 'sub_frame', 'script', 'image', 'stylesheet', 'font', 'media', 'xmlhttprequest', 'ping', 'websocket', 'other'];
  var regles = pisteur.domaines.map(function (domaine, i) {
    return {
      id: idRegle(pisteur.id, i),
      priority: 1,
      action: { type: 'block' },
      condition: { urlFilter: '||' + domaine + '^', resourceTypes: types }
    };
  });
  await chrome.declarativeNetRequest.updateDynamicRules({ addRules: regles });
  etat.reglesParPisteur[pisteur.id] = regles.map(function (r) { return r.id; });
  etat.pisteursBloques[pisteur.id] = true;
  etat.origineBlocage[pisteur.id] = origine;
  await sauverBlocages();
}

async function retirerReglesBlocage(pisteurId) {
  var etat = await lireBlocages();
  var anciensIds = etat.reglesParPisteur[pisteurId] || [];
  if (anciensIds.length) {
    await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: anciensIds });
  }
  delete etat.reglesParPisteur[pisteurId];
  delete etat.pisteursBloques[pisteurId];
  delete etat.origineBlocage[pisteurId];
  await sauverBlocages();
}

async function basculerBlocage(pisteurId, actif) {
  await promessePisteurs;
  var pisteur = PISTEURS.find(function (p) { return p.id === pisteurId; });
  if (!pisteur) return { ok: false, raison: 'pisteur inconnu de la base locale' };
  if (actif) {
    await poserReglesBlocage(pisteur, 'manuel');
  } else {
    await retirerReglesBlocage(pisteurId);
  }
  return { ok: true, bloque: actif };
}

/* ---------- Règles debout : application ---------- */

/* Applique ou retire les blocages d'une famille entière selon son mode.
 * Au passage à « bloquer » : tous les pisteurs connus de la famille sont
 * bloqués (origine « regle ») et l'action est versée au journal.
 * En quittant « bloquer » : seuls les blocages d'origine « regle » de
 * cette famille sont retirés ; les blocages manuels restent. */
async function appliquerRegleFamille(famille, mode) {
  await promessePisteurs;
  var etat = await lireBlocages();
  if (mode === 'bloquer') {
    var concernes = PISTEURS.filter(function (p) { return CE.familleDe(p.categorie) === famille; });
    for (var i = 0; i < concernes.length; i++) {
      if (!etat.pisteursBloques[concernes[i].id]) {
        await poserReglesBlocage(concernes[i], 'regle');
      }
    }
    if (concernes.length) {
      await ajouterAuJournal('regle', '(règles debout)',
        concernes.map(function (p) {
          return { hote: p.domaines[0], nom: p.nom, entreprise: p.entreprise, categorie: p.categorie, requetes: 0 };
        }),
        'Règle debout « ' + CE.FAMILLES[famille] + ' : bloquer » activée — ' + concernes.length + ' pisteur(s) connu(s) de cette famille bloqué(s).');
    }
  } else {
    var aRetirer = Object.keys(etat.origineBlocage).filter(function (id) {
      if (etat.origineBlocage[id] !== 'regle') return false;
      var p = PISTEURS.find(function (x) { return x.id === id; });
      return p && CE.familleDe(p.categorie) === famille;
    });
    for (var j = 0; j < aRetirer.length; j++) {
      await retirerReglesBlocage(aRetirer[j]);
    }
    if (aRetirer.length) {
      await ajouterAuJournal('regle', '(règles debout)', [],
        'Règle debout « ' + CE.FAMILLES[famille] + ' » passée à « ' + mode + ' » — ' + aRetirer.length + ' blocage(s) posé(s) par la règle retiré(s). Les blocages manuels sont inchangés.');
    }
  }
}

async function poserGpc(actif) {
  if (actif) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [ID_REGLE_GPC],
      addRules: [{
        id: ID_REGLE_GPC,
        priority: 1,
        action: {
          type: 'modifyHeaders',
          requestHeaders: [{ header: 'Sec-GPC', operation: 'set', value: '1' }]
        },
        condition: {
          regexFilter: '^https?://',
          resourceTypes: ['main_frame', 'sub_frame', 'script', 'image', 'stylesheet', 'font', 'media', 'xmlhttprequest', 'ping', 'websocket', 'other']
        }
      }]
    });
  } else {
    await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: [ID_REGLE_GPC] });
  }
  await ajouterAuJournal('regle', '(règles debout)', [],
    'Signal Global Privacy Control (en-tête Sec-GPC) ' + (actif ? 'activé' : 'désactivé') + ' par la règle debout de l\'utilisateur.');
}

async function definirRegles(nouvelles) {
  var regles = Object.assign({}, await lireRegles(), nouvelles || {});
  REGLES = regles;
  await chrome.storage.local.set({ regles: regles });
  return regles;
}

/* Application en continu : quand un pisteur est observé et que la règle
 * de sa famille dit « bloquer », le blocage est posé (une fois par
 * pisteur et par session d'onglet pour le journal ; le blocage lui-même
 * est global et permanent jusqu'à retrait). */
async function appliquerRegleSiRequise(pisteur, pageUrl, etat) {
  var regles = await lireRegles();
  if (CE.decisionPour(pisteur, regles) !== 'bloquer') return;
  var blocages = await lireBlocages();
  if (blocages.pisteursBloques[pisteur.id]) return;
  await poserReglesBlocage(pisteur, 'regle');
  if (!etat.reglesAppliquees.has(pisteur.id)) {
    etat.reglesAppliquees.add(pisteur.id);
    await ajouterAuJournal('regle', pageUrl,
      [{ hote: pisteur.domaines[0], nom: pisteur.nom, entreprise: pisteur.entreprise, categorie: pisteur.categorie, requetes: 0 }],
      'Règle debout « ' + CE.FAMILLES[CE.familleDe(pisteur.categorie)] + ' : bloquer » appliquée à ' + pisteur.nom + ', observé sur cette page.');
  }
}

/* ---------- Mémoire des visites : clôture d'une visite ---------- */

/* À la fin d'une visite (navigation suivante ou fermeture d'onglet) :
 * compare ses destinataires à la mémoire du site. Site connu + hôte
 * jamais vu = changement silencieux, versé au journal. */
async function cloreVisite(tabId) {
  var etat = onglets.get(tabId);
  if (!etat || !etat.pageUrl || !etat.observations.length) return;
  await promessePisteurs;
  var site = CE.domaineRegistrable(CE.hoteDe(etat.pageUrl));
  if (!site) return;
  var blocages = (await lireBlocages()).pisteursBloques;
  var rapport = CE.construireRapport(etat.pageUrl, etat.observations, PISTEURS, blocages);
  var res = await chrome.storage.local.get(['memoireSites']);
  var analyse = CE.analyserVisite(site, rapport.destinataires.map(function (d) {
    return {
      hote: d.hote,
      nom: d.pisteur ? d.pisteur.nom : null,
      entreprise: d.pisteur ? d.pisteur.entreprise : null,
      categorie: d.pisteur ? d.pisteur.categorie : null,
      premierVu: d.premierVu,
      dernierVu: d.dernierVu
    };
  }), res.memoireSites || {}, new Date().toISOString());
  await chrome.storage.local.set({ memoireSites: analyse.memoire });
  if (analyse.siteConnu && analyse.nouveaux.length) {
    await ajouterAuJournal('changement', etat.pageUrl,
      analyse.nouveaux.map(function (d) {
        return { hote: d.hote, nom: d.nom || null, entreprise: d.entreprise || null, categorie: d.categorie || null, requetes: 0 };
      }),
      'Nouveau(x) destinataire(s) sur un site déjà visité : ' + analyse.nouveaux.map(function (d) { return d.hote; }).join(', ') + '. Ni le site ni le destinataire n\'ont prévenu.');
  }
}

/* ---------- Événements navigateur ---------- */

chrome.tabs.onUpdated.addListener(function (tabId, info) {
  if (info.url) {
    etatOnglet(tabId).pageUrl = info.url;
  }
});

chrome.webNavigation.onCommitted.addListener(function (details) {
  if (details.frameId !== 0) return;
  var tabId = details.tabId;
  cloreVisite(tabId).catch(function () {}).finally(function () {
    var etat = etatOnglet(tabId);
    etat.pageUrl = details.url;
    etat.observations = [];
    etat.reglesAppliquees = new Set();
  });
});

chrome.tabs.onRemoved.addListener(function (tabId) {
  cloreVisite(tabId).catch(function () {});
  onglets.delete(tabId);
});

/* Observation : écoute en lecture seule, listener NON bloquant —
 * l'extension ne peut ni modifier ni retarder les requêtes par cette voie. */
chrome.webRequest.onBeforeRequest.addListener(function (details) {
  if (details.tabId < 0) return;
  var etat = etatOnglet(details.tabId);
  if (!etat.pageUrl && details.documentUrl) {
    etat.pageUrl = details.documentUrl;
  }
  if (!etat.pageUrl && details.initiator) {
    etat.pageUrl = details.initiator;
  }
  if (!etat.pageUrl) return;
  if (!CE.estTiers(etat.pageUrl, details.url)) return;
  etat.observations.push({ url: details.url, horodatage: new Date(details.timeStamp).toISOString() });
  if (etat.observations.length > 5000) {
    etat.observations.splice(0, etat.observations.length - 5000);
  }
  var hote = CE.hoteDe(details.url);
  var pisteur = CE.apparierPisteur(hote, PISTEURS);
  if (pisteur) {
    appliquerRegleSiRequise(pisteur, etat.pageUrl, etat).catch(function () {});
  }
}, { urls: ['<all_urls>'] });

/* ---------- Rapport inverse ---------- */

async function rapportOnglet(tabId) {
  await promessePisteurs;
  var etat = etatOnglet(tabId);
  var pageUrl = etat.pageUrl;
  if (!pageUrl) {
    try {
      var tab = await chrome.tabs.get(tabId);
      pageUrl = tab.url || '';
    } catch (e) { /* onglet fermé entre-temps */ }
  }
  var blocages = (await lireBlocages()).pisteursBloques;
  var rapport = CE.construireRapport(pageUrl, etat.observations, PISTEURS, blocages);
  var regles = await lireRegles();
  rapport.regles = regles;
  rapport.destinataires.forEach(function (d) {
    if (d.pisteur) {
      d.decision = CE.decisionPour(d.pisteur, regles);
    }
  });
  /* Nouveaux de la visite en cours, calculés en direct contre la mémoire
   * (sans rien écrire : la clôture de visite fera le versement). */
  rapport.nouveaux = [];
  if (pageUrl) {
    var site = CE.domaineRegistrable(CE.hoteDe(pageUrl));
    var res = await chrome.storage.local.get(['memoireSites']);
    var memSite = (res.memoireSites || {})[site];
    if (memSite) {
      rapport.nouveaux = rapport.destinataires.filter(function (d) {
        return !memSite.destinataires[d.hote];
      });
    }
  }
  return rapport;
}

async function verserAuJournal(tabId) {
  var rapport = await rapportOnglet(tabId);
  return ajouterAuJournal('visite', rapport.page, rapport.destinataires.map(function (d) {
    return {
      hote: d.hote,
      nom: d.pisteur ? d.pisteur.nom : null,
      entreprise: d.pisteur ? d.pisteur.entreprise : null,
      categorie: d.pisteur ? d.pisteur.categorie : null,
      requetes: d.requetes
    };
  }), null);
}

/* ---------- Messages (fenêtre surgissante et page de règles) ---------- */

chrome.runtime.onMessage.addListener(function (message, sender, repondre) {
  (async function () {
    try {
      if (message.type === 'getRapport') {
        repondre(await rapportOnglet(message.tabId));
      } else if (message.type === 'basculerBlocage') {
        repondre(await basculerBlocage(message.pisteurId, message.actif));
      } else if (message.type === 'verserJournal') {
        var entree = await verserAuJournal(message.tabId);
        repondre({ ok: true, seq: entree.seq, sceau: entree.sceau });
      } else if (message.type === 'getJournal') {
        repondre({ journal: await lireJournal() });
      } else if (message.type === 'verifierJournal') {
        repondre(await CE.verifierJournal(await lireJournal()));
      } else if (message.type === 'genererPiece') {
        var journal = await lireJournal();
        var verif = await CE.verifierJournal(journal);
        var piece = CE.genererPiece(journal, await lireRegles(), verif,
          new Date().toLocaleString('fr-CA', { hour12: false }));
        repondre({ ok: true, piece: piece, verification: verif.resultat });
      } else if (message.type === 'getRegles') {
        repondre({ regles: await lireRegles(), familles: CE.FAMILLES });
      } else if (message.type === 'setRegle') {
        var maj = {};
        maj[message.famille] = message.mode;
        var regles = await definirRegles(maj);
        await appliquerRegleFamille(message.famille, message.mode);
        repondre({ ok: true, regles: regles });
      } else if (message.type === 'setGpc') {
        var r2 = await definirRegles({ gpc: !!message.actif });
        await poserGpc(!!message.actif);
        repondre({ ok: true, regles: r2 });
      } else if (message.type === 'getMemoire') {
        var res = await chrome.storage.local.get(['memoireSites']);
        repondre({ memoire: res.memoireSites || {} });
      } else if (message.type === 'effacerMemoire') {
        await chrome.storage.local.set({ memoireSites: {} });
        repondre({ ok: true });
      } else if (message.type === 'getBase') {
        await promessePisteurs;
        repondre({ compte: PISTEURS.length });
      } else {
        repondre({ ok: false, raison: 'message inconnu' });
      }
    } catch (e) {
      repondre({ ok: false, raison: String(e && e.message ? e.message : e) });
    }
  })();
  return true; /* réponse asynchrone */
});
