/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Dérive entre deux versions d'un texte : mesure l'angle
 * lexical entre la version 1 et la version 2 et, surtout, le mouvement
 * des familles de clauses (Prisme) — celles qui apparaissent et celles
 * qui disparaissent. Une reformulation qui change les engagements sans
 * changer les mots-clés se voit dans les familles.
 * Borne, écrite : la mesure désigne où regarder ; elle ne juge pas
 * seule qu'un recul a eu lieu — la lecture des passages reste humaine.
 * L'angle sémantique (plongements) peut s'y brancher via module-sens.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

import { vecteurTrigrammes, cosinus } from './module-resonance.js';
import { extraireAtomes } from './module-prisme-atomes.js';

function analyserDerive(texteV1, texteV2) {
  const angle = cosinus(vecteurTrigrammes(texteV1), vecteurTrigrammes(texteV2));
  const familles1 = new Map(extraireAtomes(texteV1).map((a) => [a.id, a.occurrences]));
  const familles2 = new Map(extraireAtomes(texteV2).map((a) => [a.id, a.occurrences]));
  const apparues = [...familles2.keys()].filter((id) => !familles1.has(id));
  const disparues = [...familles1.keys()].filter((id) => !familles2.has(id));
  const bougees = [...familles1.keys()]
    .filter((id) => familles2.has(id) && familles2.get(id) !== familles1.get(id))
    .map((id) => ({ id, avant: familles1.get(id), apres: familles2.get(id) }));
  return { angle, apparues, disparues, bougees };
}

export { analyserDerive };
