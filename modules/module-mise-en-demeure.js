/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Générateur de demande depuis les atomes du Prisme.
 * Les atomes détectés dans les conditions d'une entreprise deviennent la
 * demande formelle correspondante, dans la forme juridique arrêtée par
 * Alex le 29 novembre 2026 : « À qui de droit — {entreprise}, à l'attention
 * du responsable de la protection des renseignements personnels »,
 * « en vertu des droits que me confère la Loi… », délai de 30 jours.
 * Le texte généré est un document de demande, pas un avis juridique.
 * L'envoi reste le geste du citoyen, en son nom.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

const DROITS_PAR_ATOME = {
  'conservation': 'la durée de conservation de mes renseignements et leur destruction au terme prévu',
  'transfert-hors-quebec': 'la communication de mes renseignements à l\u2019extérieur du Québec et l\u2019évaluation des facteurs relatifs à la vie privée qui l\u2019a précédée',
  'profilage': 'la cessation de toute fonction d\u2019identification, de localisation ou de profilage me concernant, et l\u2019explication de celles qui m\u2019ont été appliquées (article 8.1)',
  'decision-automatisee': 'l\u2019explication de toute décision fondée exclusivement sur un traitement automatisé me concernant, ses paramètres et les renseignements ayant servi à la fonder (article 12.1)',
  'partage-tiers': 'la liste des tiers à qui mes renseignements ont été communiqués et les fins de ces communications',
  'consentement-defaut': 'la rectification des paramètres appliqués par défaut, pour qu\u2019ils offrent le plus haut niveau de confidentialité (article 9.1)',
  'droits': 'l\u2019accès à l\u2019ensemble de mes renseignements personnels que vous détenez (article 27) et, le cas échéant, leur rectification (article 28)'
};

function genererDemande({ entreprise, atomesIds, digestChaine }) {
  const demandes = atomesIds.filter((id) => DROITS_PAR_ATOME[id]).map((id) => `- ${DROITS_PAR_ATOME[id]}`);
  if (!demandes.length) demandes.push('- l\u2019accès à l\u2019ensemble de mes renseignements personnels que vous détenez (article 27)');
  return [
    `À qui de droit — ${entreprise}, à l'attention du responsable de la protection des renseignements personnels`,
    ``,
    `En vertu des droits que me confère la Loi sur la protection des renseignements personnels dans le secteur privé (Loi 25), je vous demande :`,
    ...demandes,
    ``,
    `Cette demande fait suite à la lecture de vos conditions, dont les clauses pertinentes ont été relevées et scellées.`,
    `Merci d'y donner suite dans le délai de 30 jours prévu par la loi. À défaut de réponse dans ce délai, je pourrai déposer une demande d'examen de mésentente auprès de la Commission d'accès à l'information du Québec.`,
    ``,
    `Chaîne de référence (SHA-256) : ${digestChaine}`
  ].join('\n');
}

export { genererDemande, DROITS_PAR_ATOME };
