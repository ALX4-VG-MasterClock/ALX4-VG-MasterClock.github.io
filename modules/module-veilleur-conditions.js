/*!
 * ============================================================================
 * PROJET : SoPHIa — Outil citoyen « Veilleur de changements »
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * ----------------------------------------------------------------------------
 * Problème réel : les conditions d’utilisation et les politiques
 * changent EN SILENCE — un paragraphe ajouté, une conservation allongée,
 * un partage nouveau — et la personne l’apprend des mois plus tard, ou
 * jamais. Le Registre des conditions du site (registre nº 0) les lit de
 * A à Z ; il manquait l’outil qui COMPARE deux lectures et dit, en
 * langage clair, ce qui a bougé. Construction ordonnée le 30 novembre
 * 2026 (11 h 10, idée de SoPHIa ; 11 h 14 : « on les retient toutes »).
 *
 * CE QUE FAIT CE MODULE : il découpe l’ancien et le nouveau texte en
 * passages, les apparie (identiques, reformulés — appariement par
 * similarité des mots au-delà d’un seuil nommé —, ajoutés, retirés),
 * signale dans chaque passage nouveau les THÈMES SENSIBLES atteints par
 * des listes de mots-clés nommées (partage, conservation, publicité,
 * enfants, intelligence artificielle), et compose le rapport de
 * changement structuré. Le rapport se verse au journal chaîné local
 * (module-journal-chaine) et s’exporte.
 *
 * BORNES : les thèmes sont une HEURISTIQUE PAR MOTS-CLÉS — un passage
 * signalé « partage » contient un mot de la liste du partage, rien de
 * plus ; ce n’est ni une interprétation juridique, ni la preuve d’une
 * pratique. Un passage reformulé sous le seuil de similarité paraîtra
 * comme un retrait suivi d’un ajout : le rapport montre les deux formes
 * côte à côte pour que la personne juge. L’outil compare les textes
 * qu’on lui donne ; il ne va rien chercher sur les sites des
 * plateformes. Aucun appel réseau.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d’Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */
'use strict';

/* Le seuil d’appariement des passages reformulés (similarité de Jaccard
 * sur les ensembles de mots) : nommé, réglable, jamais caché. */
var SOPHIA_VEILLEUR_SEUIL_REFORMULE = 0.5;

/* Les thèmes sensibles et leurs mots-clés — des listes nommées, lues
 * telles quelles par l’outil ; la page les affiche au complet. */
var SOPHIA_VEILLEUR_THEMES = {
  partage: {
    etiquette: 'Partage et destinataires',
    mots: ['partag', 'tiers', 'partenaire', 'divulgu', 'céd', 'cession', 'vendre', 'vente de vos', 'destinataire', 'sous-traitant', 'fournisseur de services']
  },
  conservation: {
    etiquette: 'Conservation et suppression',
    mots: ['conserv', 'supprim', 'effac', 'durée de conservation', 'retenons', 'gardons', 'mois', 'années', 'délai de suppression']
  },
  publicite: {
    etiquette: 'Publicité et profilage',
    mots: ['publicit', 'profilage', 'personnalis', 'cibl', 'annonceur', 'marketing', 'mesure d’audience']
  },
  enfants: {
    etiquette: 'Enfants et âge',
    mots: ['enfant', 'mineur', '13 ans', '14 ans', '16 ans', 'âge', 'parental']
  },
  ia: {
    etiquette: 'Intelligence artificielle',
    mots: ['intelligence artificielle', 'entraîner', 'entraînement', 'modèle', 'apprentissage automatique', 'apprentissage machine']
  }
};

/* Découpe un texte en passages : paragraphes séparés par des lignes
 * vides ; si le texte n’en forme qu’un, découpe par lignes. */
function sophiaVeilleurPassages(texte) {
  if (!texte) return [];
  var blocs = String(texte).split(/\n\s*\n/).map(function (b) { return b.trim(); }).filter(function (b) { return b.length > 0; });
  if (blocs.length <= 1) {
    blocs = String(texte).split(/\n/).map(function (b) { return b.trim(); }).filter(function (b) { return b.length > 0; });
  }
  return blocs;
}

/* Normalisation pour la comparaison : minuscules, espaces unifiés. */
function sophiaVeilleurNormaliser(texte) {
  return String(texte).toLowerCase().replace(/\s+/g, ' ').trim();
}

/* Les mots d’un passage, en ensemble (pour la similarité). */
function sophiaVeilleurMots(texte) {
  var norm = sophiaVeilleurNormaliser(texte).replace(/[«»"“”'’.,;:!?()\[\]]/g, ' ');
  var ensemble = {};
  norm.split(/\s+/).forEach(function (m) { if (m) ensemble[m] = true; });
  return ensemble;
}

/* Similarité de Jaccard entre deux ensembles de mots : 0 à 1. */
function sophiaVeilleurSimilarite(a, b) {
  var inter = 0;
  var union = {};
  Object.keys(a).forEach(function (m) { union[m] = true; if (b[m]) inter += 1; });
  Object.keys(b).forEach(function (m) { union[m] = true; });
  var total = Object.keys(union).length;
  return total ? inter / total : 0;
}

/* Les thèmes sensibles atteints par un passage : la liste des identifiants
 * de thèmes dont au moins un mot-clé apparaît dans le passage. */
function sophiaVeilleurThemes(texte) {
  var norm = sophiaVeilleurNormaliser(texte);
  var atteints = [];
  Object.keys(SOPHIA_VEILLEUR_THEMES).forEach(function (id) {
    var mots = SOPHIA_VEILLEUR_THEMES[id].mots;
    for (var i = 0; i < mots.length; i++) {
      if (norm.indexOf(mots[i]) !== -1) { atteints.push(id); return; }
    }
  });
  return atteints;
}

/* Le diff : { ajoutes, retires, reformules, inchanges }.
 * ajoutes / retires : des chaînes (les passages) ; reformules : des
 * { avant, apres, similarite } ; inchanges : le compte des passages
 * retrouvés à l’identique. L’appariement des reformulés est glouton :
 * meilleure similarité d’abord, chaque passage apparié une seule fois. */
function sophiaVeilleurDiff(ancienTexte, nouveauTexte, seuil) {
  var seuilReel = typeof seuil === 'number' ? seuil : SOPHIA_VEILLEUR_SEUIL_REFORMULE;
  var anciens = sophiaVeilleurPassages(ancienTexte);
  var nouveaux = sophiaVeilleurPassages(nouveauTexte);
  var anciensNorm = anciens.map(sophiaVeilleurNormaliser);
  var nouveauxNorm = nouveaux.map(sophiaVeilleurNormaliser);
  var ancienPris = anciens.map(function () { return false; });
  var nouveauPris = nouveaux.map(function () { return false; });
  var inchanges = 0;

  /* 1. Les passages identiques, appariés un à un. */
  for (var i = 0; i < anciens.length; i++) {
    for (var j = 0; j < nouveaux.length; j++) {
      if (!nouveauPris[j] && anciensNorm[i] === nouveauxNorm[j]) {
        ancienPris[i] = true; nouveauPris[j] = true; inchanges += 1; break;
      }
    }
  }

  /* 2. Les reformulés : paires restantes de plus forte similarité. */
  var paires = [];
  for (var a = 0; a < anciens.length; a++) {
    if (ancienPris[a]) continue;
    var motsA = sophiaVeilleurMots(anciens[a]);
    for (var n = 0; n < nouveaux.length; n++) {
      if (nouveauPris[n]) continue;
      var sim = sophiaVeilleurSimilarite(motsA, sophiaVeilleurMots(nouveaux[n]));
      if (sim >= seuilReel) paires.push({ a: a, n: n, similarite: sim });
    }
  }
  paires.sort(function (x, y) { return y.similarite - x.similarite; });
  var reformules = [];
  paires.forEach(function (p) {
    if (ancienPris[p.a] || nouveauPris[p.n]) return;
    ancienPris[p.a] = true; nouveauPris[p.n] = true;
    reformules.push({
      avant: anciens[p.a],
      apres: nouveaux[p.n],
      similarite: Math.round(p.similarite * 100) / 100,
      themes: sophiaVeilleurThemes(nouveaux[p.n])
    });
  });

  /* 3. Le reste : retirés (anciens) et ajoutés (nouveaux). */
  var retires = [];
  anciens.forEach(function (p, idx) { if (!ancienPris[idx]) retires.push(p); });
  var ajoutes = [];
  nouveaux.forEach(function (p, idx) {
    if (!nouveauPris[idx]) ajoutes.push({ texte: p, themes: sophiaVeilleurThemes(p) });
  });

  return {
    ajoutes: ajoutes,
    retires: retires,
    reformules: reformules,
    inchanges: inchanges,
    totalAncien: anciens.length,
    totalNouveau: nouveaux.length,
    seuil: seuilReel
  };
}

/* Le rapport structuré en langage clair : les comptes d’abord, puis le
 * détail — c’est cet objet que la page rend et que le journal scelle
 * (en résumé canonique). */
function sophiaVeilleurRapport(ancienTexte, nouveauTexte, seuil) {
  var diff = sophiaVeilleurDiff(ancienTexte, nouveauTexte, seuil);
  var sensibles = 0;
  diff.ajoutes.forEach(function (a) { if (a.themes.length) sensibles += 1; });
  diff.reformules.forEach(function (r) { if (r.themes.length) sensibles += 1; });
  return {
    resume: {
      ajoutes: diff.ajoutes.length,
      retires: diff.retires.length,
      reformules: diff.reformules.length,
      inchanges: diff.inchanges,
      passagesSensiblesTouches: sensibles
    },
    diff: diff
  };
}

/* Le détail canonique du rapport, pour le journal chaîné. */
function sophiaVeilleurDetailRapport(rapport, source) {
  return [
    'source=' + String(source || 'textes collés').replace(/[\r\n|]+/g, ' '),
    'ajoutes=' + rapport.resume.ajoutes,
    'retires=' + rapport.resume.retires,
    'reformules=' + rapport.resume.reformules,
    'inchanges=' + rapport.resume.inchanges,
    'sensibles=' + rapport.resume.passagesSensiblesTouches
  ].join(' | ');
}

/* L’exemple d’épreuve — deux textes FICTIFS, courts, écrits pour essayer
 * l’outil ; ils ne sont la condition d’aucune plateforme réelle. */
var SOPHIA_VEILLEUR_EXEMPLE = {
  ancien: [
    'Nous recueillons votre adresse courriel pour créer et tenir votre compte.',
    'Nous conservons vos données pendant 12 mois, puis nous les supprimons.',
    'Vous pouvez nous écrire en tout temps pour exercer vos droits sur vos renseignements.'
  ].join('\n\n'),
  nouveau: [
    'Nous recueillons votre adresse courriel pour créer et tenir votre compte.',
    'Nous conservons vos données pendant 24 mois, puis nous les supprimons.',
    'Vous pouvez nous écrire en tout temps pour exercer vos droits sur vos renseignements.',
    'Nous utilisons vos données pour entraîner nos modèles d’intelligence artificielle et nous les partageons avec nos partenaires publicitaires.'
  ].join('\n\n')
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SOPHIA_VEILLEUR_SEUIL_REFORMULE: SOPHIA_VEILLEUR_SEUIL_REFORMULE,
    SOPHIA_VEILLEUR_THEMES: SOPHIA_VEILLEUR_THEMES,
    SOPHIA_VEILLEUR_EXEMPLE: SOPHIA_VEILLEUR_EXEMPLE,
    sophiaVeilleurPassages: sophiaVeilleurPassages,
    sophiaVeilleurNormaliser: sophiaVeilleurNormaliser,
    sophiaVeilleurMots: sophiaVeilleurMots,
    sophiaVeilleurSimilarite: sophiaVeilleurSimilarite,
    sophiaVeilleurThemes: sophiaVeilleurThemes,
    sophiaVeilleurDiff: sophiaVeilleurDiff,
    sophiaVeilleurRapport: sophiaVeilleurRapport,
    sophiaVeilleurDetailRapport: sophiaVeilleurDetailRapport
  };
}
