/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Générateur de paquet juridique CAI (prêt à déposer).
 * Compile, dans le navigateur du citoyen, le dossier de demande d'examen
 * de mésentente à la Commission d'accès à l'information du Québec :
 * la demande initiale scellée (jour 0), la relance (jour 15), le constat
 * de défaut de réponse (jour 31+), et le bloc de vérification permettant
 * à l'enquêteur de recalculer chaque empreinte.
 * Borne : le module PRÉPARE le texte ; le dépôt au portail de la CAI
 * reste l'acte du citoyen, en son nom, à son geste. Aucun avis juridique.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// demande : { entreprise, responsable, dateEnvoiISO, sceauDemande,
//             dateRelanceISO|null, sceauRelance|null, dateConstatISO }
async function compilerPaquetCAI(demande) {
  const corps = [
    `DEMANDE D'EXAMEN DE MÉSENTENTE — Loi 25 (Québec)`,
    `Entreprise visée : ${demande.entreprise}`,
    `Responsable de la protection des renseignements personnels : ${demande.responsable}`,
    ``,
    `CHRONOLOGIE SCELLÉE`,
    `Jour 0 — ${demande.dateEnvoiISO} : demande d'accès/de rectification envoyée.`,
    `  Empreinte SHA-256 de la demande : ${demande.sceauDemande}`,
    demande.dateRelanceISO ? `Jour 15 — ${demande.dateRelanceISO} : relance envoyée (empreinte : ${demande.sceauRelance}).` : `Aucune relance consignée.`,
    `Jour 31+ — ${demande.dateConstatISO} : aucun réponse reçue dans le délai de 30 jours prévu par la loi.`,
    ``,
    `FONDEMENT`,
    `Le délai de réponse de 30 jours étant écoulé sans réponse, le silence vaut refus.`,
    `La présente demande d'examen est déposée auprès de la Commission d'accès à l'information du Québec.`,
    ``,
    `VÉRIFICATION (à l'usage de l'enquêteur)`,
    `Chaque empreinte ci-dessus est le SHA-256 du document correspondant, chaîné au précédent.`,
    `Le recalcul du document original doit redonner l'empreinte consignée : concordance = MATCH, divergence = ÉCART.`
  ].join('\n');
  const sceauPaquet = await sha256Hex(corps);
  return { texte: corps, sceauPaquet };
}

export { compilerPaquetCAI };
