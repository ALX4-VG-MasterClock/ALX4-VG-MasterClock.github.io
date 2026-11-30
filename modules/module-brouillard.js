/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le Brouillard (option de l'utilisateur, jamais imposée).
 * Décision d'Alex (29 novembre 2026, 23 h 05) : tout se construit ; le
 * brouillard devient une OPTION — on demande à la personne ce qu'elle
 * veut, et c'est elle qui l'active ou non.
 * Ce que fait le module, sur les surfaces du coquillage lui-même :
 * un bruit déterministe (dérivé d'une graine que la personne choisit)
 * appliqué aux lectures d'empreinte que les pages du site exposent
 * (canvas) et aux cadences d'interaction — le même principe que les
 * navigateurs qui brouillent leur propre empreinte pour protéger leurs
 * utilisateurs.
 * Bornes, écrites : le module ne clique aucune publicité, n'envoie
 * aucune requête fausse à un tiers au nom de la personne et n'agit sur
 * aucun autre site ; il agit uniquement sur ce que le coquillage émet
 * depuis l'appareil de la personne, quand elle l'a activé.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

// Générateur pseudo-aléatoire déterministe (mulberry32) depuis une graine texte.
async function graineDepuis(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('BROUILLARD|' + texte));
  return new DataView(buf).getUint32(0);
}

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Applique un bruit de ±amplitude à une lecture de pixels de canvas.
function bruiterPixels(imageData, rng, amplitude = 2) {
  const d = imageData.data;
  for (let i = 0; i < d.length; i += 4) {
    const bruit = Math.floor((rng() * 2 - 1) * amplitude);
    d[i] = Math.max(0, Math.min(255, d[i] + bruit));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + bruit));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + bruit));
  }
  return imageData;
}

// Gigue temporelle (ms) à appliquer aux cadences, dérivée du même rng.
function gigue(rng, maxMs = 90) {
  return Math.floor(rng() * maxMs);
}

// L'option elle-même : état explicite, désactivée par défaut.
const OPTION_BROUILLARD = {
  id: 'brouillard',
  titre: 'Le Brouillard — brouiller les signaux que ce site émet sur moi',
  explication: 'Si tu l\u2019actives, les lectures d\u2019empreinte et les cadences de ce coquillage sont brouillées par un bruit calculé chez toi. Rien n\u2019est envoyé à ta place, aucune publicité n\u2019est cliquée. Tu peux le couper en tout temps.',
  actifParDefaut: false
};

export { graineDepuis, mulberry32, bruiterPixels, gigue, OPTION_BROUILLARD };
