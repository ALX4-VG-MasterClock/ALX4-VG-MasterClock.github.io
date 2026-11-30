/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le Bruit actif (option de l'utilisateur, jamais imposée).
 * Origine : texte 22 de la série du 29 novembre 2026 — « livraison de
 * données synthétiques "bruit" pour empoisonner le profilage ».
 * Refusé d'abord par posture le soir même ; la décision d'Alex du
 * 29 novembre 2026, 23 h 05, tranche : tout se construit — le brouillard
 * et ses formes deviennent des OPTIONS demandées aux gens, désactivées
 * par défaut. Ce module est la forme ACTIVE : la personne lance
 * sciemment, chez elle, la génération d'un journal de bruit.
 * Ce que fait le module : depuis une graine que la personne choisit,
 * il génère localement des requêtes et des signaux d'intérêt
 * synthétiques, variés et datés, et les consigne dans un journal que
 * la personne garde, exporte ou efface.
 * Bornes, écrites : le module n'envoie RIEN, à personne — aucun fetch,
 * aucun clic publicitaire, aucune requête vers un tiers. Depuis une
 * page web, le bruit généré reste local ; la forme qui diffuse
 * réellement vers les plateformes exigerait une extension de
 * navigateur (terrain occupé depuis AdNauseam, 2014) et n'est pas
 * celle-ci. Le bruit ne porte jamais le nom d'autrui, ne fabrique
 * aucun sceau et ne se présente jamais comme une activité réelle :
 * le journal dit « synthétique » dans son en-tête. Efficacité
 * anti-profilage NON garantie et non mesurée : c'est un geste de
 * brouillage de ce que la personne expose elle-même, pas une promesse.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

import { graineDepuis, mulberry32 } from './module-brouillard.js';

// Sujets banals et variés : le bruit doit ressembler à une vie, pas à un signal.
const SUJETS = [
  'recettes de mijoteuse', 'météo du week-end', 'jardinage en zone froide',
  'résultats de hockey', 'horaires de train', 'idées de bricolage',
  'chiens de petite taille', 'photographie argentique', 'astronomie amateur',
  'réparation de vélo', 'apprentissage du piano', 'randonnée en montagne',
  'histoire du Québec', 'pêche sur glace', 'confitures maison',
  'cours de natation', 'réservation de chalet', 'entretien de pelouse',
  'films des années 1970', 'échecs pour débutants', 'tricot et laine',
  'véhicules électriques', 'recettes sans gluten', 'observation des oiseaux'
];

const FORMES_REQUETE = [
  (s) => s,
  (s) => 'meilleur ' + s,
  (s) => s + ' pour débutants',
  (s) => s + ' près de chez moi',
  (s) => 'comment choisir ' + s,
  (s) => s + ' — avis et comparatifs',
  (s) => s + ' pas cher',
  (s) => 'guide ' + s
];

const TYPES = ['recherche', 'visite', 'interet'];

// Génère un journal de bruit : nombre d'entrées synthétiques, datées à la
// génération, dérivées déterministement de la graine choisie par la personne.
async function genererJournal(graineTexte, nombre = 25) {
  const graine = await graineDepuis('BRUIT-ACTIF|' + (graineTexte || 'defaut'));
  const rng = mulberry32(graine);
  const entrees = [];
  const maintenant = Date.now();
  for (let i = 0; i < nombre; i++) {
    const sujet = SUJETS[Math.floor(rng() * SUJETS.length)];
    const forme = FORMES_REQUETE[Math.floor(rng() * FORMES_REQUETE.length)];
    entrees.push({
      seq: i + 1,
      type: TYPES[Math.floor(rng() * TYPES.length)],
      contenu: forme(sujet),
      // Horodatages étalés sur les dernières 24 h : le journal est daté,
      // et chaque entrée dit qu'elle est synthétique — jamais déguisée.
      horodatage: new Date(maintenant - Math.floor(rng() * 86400000)).toISOString(),
      synthetique: true
    });
  }
  return entrees;
}

// Exporte le journal en texte JSON, avec son étiquette dans l'en-tête même.
function exporterJournal(entrees, graineTexte) {
  return JSON.stringify({
    etiquette: 'Journal de bruit SYNTHÉTIQUE — généré localement par la personne, à sa demande. Aucune de ces entrées n\u2019est une activité réelle ; rien n\u2019a été envoyé à un tiers.',
    graine: graineTexte || 'defaut',
    genere_le: new Date().toISOString(),
    nombre: entrees.length,
    entrees
  }, null, 2);
}

// L'option elle-même : état explicite, désactivée par défaut.
const OPTION_BRUIT_PROFILAGE = {
  id: 'bruit-profilage',
  titre: 'Le Bruit actif — générer, chez moi, des signaux synthétiques',
  explication: 'Si tu l\u2019actives, tu peux lancer la génération d\u2019un journal de requêtes et d\u2019intérêts synthétiques, calculé sur ton appareil depuis une graine que tu choisis. Le journal reste chez toi : ce module n\u2019envoie rien à personne et ne clique aucune publicité. Son efficacité contre le profilage n\u2019est pas garantie — c\u2019est un geste que tu poses en connaissance de cause, pas une promesse.',
  actifParDefaut: false
};

export { genererJournal, exporterJournal, OPTION_BRUIT_PROFILAGE };
