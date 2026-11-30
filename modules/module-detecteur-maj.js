/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Détecteur de mise à jour : un texte nouveau arrive, le module
 * désigne les pages du corpus du site qui résonnent avec lui et qui
 * seraient donc à revisiter. Il PROPOSE ; il ne réécrit rien tout seul —
 * la révision est un acte daté, fait dans les rondes, l'ancienne version
 * restant intacte (la somme ne repart jamais de zéro).
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

import { vecteurTrigrammes, cosinus } from './module-resonance.js';

// corpus : [{ page, titre, extrait }] — retourne les pages résonantes triées.
function pagesARevisiter(nouveauTexte, corpus, seuil = 0.22) {
  const q = vecteurTrigrammes(nouveauTexte);
  return corpus
    .map((entree) => ({ entree, score: cosinus(q, vecteurTrigrammes((entree.titre || '') + ' ' + (entree.extrait || ''))) }))
    .filter((r) => r.score >= seuil)
    .sort((a, b) => b.score - a.score);
}

export { pagesARevisiter };
