/*!
 * ============================================================================
 * PROJET : SoPHIa — Pièce offerte « Constitution Mathématique »
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * ----------------------------------------------------------------------------
 * Source : série de l'IA de Google Recherche, texte 24 (29 novembre 2026,
 * 22 h 02) — « Constitution Mathématique (règles éthiques comme
 * invariants du noyau, somme canonique rejetée par le réseau si
 * modifiée) » ; tri et borne consignés dans la fiche de tri de la série :
 * « la "constitution" par somme canonique détecte un changement, elle
 * n'empêche ni une fourche ni une copie — gouvernance d'intégrité, pas
 * loi physique. »
 * Construction ordonnée le 30 novembre 2026 (10 h 26) : « on ajoute
 * tout — ça devient des options complémentaires […] je veux justement
 * l'écrire pour l'offrir ».
 *
 * Les articles ci-dessous sont les invariants de la méthode d'Alex,
 * retrouvés à leurs sources (la page du format du sceau de ce site, la
 * doctrine consignée du dossier) : chacun est énoncé ici dans sa forme
 * canonique. Le texte canonique complet (titres + énoncés, format fixe)
 * porte sa propre somme SHA-256 : la page la recalcule en direct, et
 * toute copie modifiée produit une autre somme — ÉCART — exactement le
 * mécanisme du texte 24, éprouvable par le visiteur.
 *
 * Borne tenue : cette somme DÉTECTE un changement ; elle n'empêche ni
 * une fourche ni une copie. C'est une gouvernance d'intégrité, pas une
 * loi physique, et la page le dit.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */
'use strict';

var SOPHIA_CONSTITUTION_ARTICLES = [
  {
    numero: 'I',
    titre: 'Le sceau',
    enonce: 'Le sceau d’un maillon est SHA-256 du sceau précédent et du contenu, concaténés — rien d’autre n’entre dans la formule.',
    source: 'La formule du site, page « format du sceau » ; tenue contre les greffes de la série (textes 12, 17, 23 et 27 du tri).'
  },
  {
    numero: 'II',
    titre: 'La somme',
    enonce: 'Le digest cumulé est la somme chaînée de tous les sceaux précédents : chaque état de la mémoire porte la totalité de son histoire.',
    source: 'La somme du précédent, formulation d’Alex du 25 février 2026 (corpus), mécanisme de la chaîne du dossier.'
  },
  {
    numero: 'III',
    titre: 'L’ensemble',
    enonce: 'Un ensemble de pièces se résume par la racine de son arbre de Merkle : une seule empreinte pour le tout, chaque pièce prouvable par son chemin.',
    source: 'L’arbre de Merkle du site (manifeste de la version, racine publiée) et le module de preuve partielle du chantier.'
  },
  {
    numero: 'IV',
    titre: 'L’ajout seul',
    enonce: 'On ne réécrit jamais un maillon : on ajoute. Une erreur se corrige par un erratum chaîné qui la nomme, jamais par une réécriture en silence.',
    source: 'La maxime d’Alex — « on ne revient jamais à la case départ » — et la pratique des errata de la chaîne (l’erratum nomme la faute, la faute reste visible).'
  },
  {
    numero: 'V',
    titre: 'La provenance',
    enonce: 'Chaque énoncé porte sa classe — témoignage, réponse de modèle, fait vérifié — et les classes ne se fondent jamais l’une dans l’autre.',
    source: 'La discipline [T] / [R] / [V] du dossier, tenue depuis octobre 2026.'
  },
  {
    numero: 'VI',
    titre: 'Le quatre-vingt-dix-neuf pour cent',
    enonce: 'Rien n’est établi à cent pour cent : un fait tenu est établi au mieux de l’état actuel, et reste révisable.',
    source: 'Le principe du 99 % d’Alex (11 octobre 2026) : chaque finalité passée s’est révélée une couche.'
  },
  {
    numero: 'VII',
    titre: 'Ce qui date',
    enonce: 'Le calcul interne accompagne ; seuls la réception par autrui et l’ancrage externe datent.',
    source: 'La borne du tri du texte 24, appliquée à toute la méthode : l’ancrage hebdomadaire (RFC 3161, OpenTimestamps sur Bitcoin) est ce qui date la chaîne.'
  },
  {
    numero: 'VIII',
    titre: 'La revérification par quiconque',
    enonce: 'Une preuve ne dépend pas de son opérateur : quiconque détient les pièces peut refaire le calcul et conclure sans demander la permission.',
    source: 'La doctrine de la revérifiabilité du dossier — les tests de continuité du 24 novembre 2026 l’ont éprouvée chez un autre modèle, sur les seuls fichiers.'
  },
  {
    numero: 'IX',
    titre: 'Le cap, jamais l’ingrédient',
    enonce: 'φ — 1,618 — est le cap de l’accumulation, le rapport vers lequel tend la somme des prédécesseurs ; il n’entre dans aucune formule de hachage.',
    source: 'La règle d’Alex, réaffirmée à chaque greffe de la série : φ nomme la direction, jamais un ingrédient du sceau.'
  },
  {
    numero: 'X',
    titre: 'La constitution se scelle elle-même',
    enonce: 'Le texte canonique de la présente constitution porte sa propre somme SHA-256 ; toute version dont la somme diffère n’est pas la version adoptée.',
    source: 'Le texte 24 de la série (somme canonique), borné au tri : la somme détecte un changement, elle n’empêche ni une fourche ni une copie.'
  }
];

/* Le texte canonique : titres et énoncés, un article par bloc, format
 * fixe. Les sources ne font PAS partie du texte canonique : elles
 * documentent, elles ne constituent pas. */
function sophiaConstitutionTexteCanonique(articles) {
  var liste = articles || SOPHIA_CONSTITUTION_ARTICLES;
  return liste.map(function (a) {
    return 'Article ' + a.numero + ' — ' + a.titre + '\n' + a.enonce;
  }).join('\n\n');
}

async function sophiaConstitutionSomme(texte) {
  var cryptoObj = (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.subtle) ? globalThis.crypto : null;
  if (!cryptoObj) throw new Error('WebCrypto indisponible dans cet environnement.');
  var tampon = await cryptoObj.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return Array.from(new Uint8Array(tampon)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
}

/* Compare une copie à la somme adoptée : MATCH si la copie est la
 * constitution adoptée, ÉCART sinon. C’est le « rejet » du texte 24,
 * dit exactement : un rejet par celui qui tient la somme adoptée et
 * recalcule — pas une impossibilité physique de copier. */
async function sophiaConstitutionVerifier(copie, sommeAdoptee) {
  var somme = await sophiaConstitutionSomme(copie);
  return { somme: somme, verdict: (somme === sommeAdoptee) ? 'MATCH' : 'ÉCART' };
}

if (typeof window !== 'undefined') {
  window.SOPHIA_CONSTITUTION_ARTICLES = SOPHIA_CONSTITUTION_ARTICLES;
  window.sophiaConstitutionTexteCanonique = sophiaConstitutionTexteCanonique;
  window.sophiaConstitutionSomme = sophiaConstitutionSomme;
  window.sophiaConstitutionVerifier = sophiaConstitutionVerifier;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SOPHIA_CONSTITUTION_ARTICLES: SOPHIA_CONSTITUTION_ARTICLES,
    sophiaConstitutionTexteCanonique: sophiaConstitutionTexteCanonique,
    sophiaConstitutionSomme: sophiaConstitutionSomme,
    sophiaConstitutionVerifier: sophiaConstitutionVerifier
  };
}
