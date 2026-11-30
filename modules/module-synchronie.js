/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Synchronie aveugle (même idée, sans se la dire).
 * Chacun normalise sa pensée (minuscules, accents retirés, espaces
 * resserrés) et n'échange que son empreinte. Égales : synchronie.
 * Différentes : rien n'est révélé.
 * Borne, écrite : une pensée DEVINABLE (un mot, un petit nombre) peut
 * être retrouvée par essais depuis son empreinte seule. Le sel de
 * session — un mot convenu entre les deux personnes avant l'échange —
 * ferme cette porte : sans lui, ne comparer que des pensées riches.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function normaliser(texte) {
  return texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
}

async function empreintePensee(texte, selSession) {
  return sha256Hex('SYNCHRONIE|' + (selSession || '') + '|' + normaliser(texte));
}

function comparer(empreinteA, empreinteB) {
  return empreinteA === empreinteB;
}

export { normaliser, empreintePensee, comparer };
