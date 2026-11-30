/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Attestation d'éligibilité sans révélation (forme honnête).
 * Mécanisme : engagement cryptographique. La donnée sensible (ex. date de
 * naissance) n'est jamais transmise : on publie engagement = SHA-256(sel
 * + donnée). Plus tard, on révèle seulement le PRÉDICAT (« 18 ans et
 * plus : VRAI ») accompagné du sel et de la donnée au seul vérifieur qui
 * doit trancher — ou, mieux, la contre-signature d'un émetteur.
 * BORNE CENTRALE, écrite : un engagement prouve la COHÉRENCE (la donnée
 * révélée est bien celle qui avait été engagée), jamais la VÉRITÉ du
 * fait. Pour qu'une attestation vaille devant un tiers, il faut la
 * signature de l'ÉMETTEUR du document (gouvernement, institution) sur
 * l'engagement — le champ « sceauEmetteur » est réservé à cette fin.
 * Aucune preuve à divulgation nulle complète n'est simulée ici.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Crée un engagement sur une donnée sensible. Le sel reste chez la personne.
async function engager(donnee) {
  const selOctets = crypto.getRandomValues(new Uint8Array(16));
  const sel = [...selOctets].map(b => b.toString(16).padStart(2, '0')).join('');
  const engagement = await sha256Hex(sel + '|' + donnee);
  return { engagement, sel, donnee };
}

// Vérifie qu'une donnée révélée correspond à l'engagement publié.
async function verifierEngagement(engagementObj) {
  return (await sha256Hex(engagementObj.sel + '|' + engagementObj.donnee)) === engagementObj.engagement;
}

// Prédicats locaux — la réponse seule peut être communiquée, pas la donnée.
const PREDICATS = {
  majeur: (dateNaissanceISO) => {
    const naissance = new Date(dateNaissanceISO);
    const limite = new Date(); limite.setFullYear(limite.getFullYear() - 18);
    return naissance <= limite;
  },
  residentRegion: (codePostal, prefixes) => prefixes.some((p) => codePostal.toUpperCase().startsWith(p))
};

// Produit l'attestation à graver dans le coquillage : prédicat + engagement,
// jamais la donnée. sceauEmetteur : null tant qu'aucun émetteur n'a signé.
function attestation(predicatNom, reponse, engagement) {
  return {
    type: 'ATTESTATION_ELIGIBILITE',
    predicat: predicatNom,
    reponse: reponse ? 'VRAI' : 'FAUX',
    engagement,
    sceauEmetteur: null,
    horodatageISO: new Date().toISOString(),
    borne: 'Prouve la cohérence avec la donnée engagée ; la vérité du fait exige la signature de l\u2019émetteur du document.'
  };
}

export { engager, verifierEngagement, PREDICATS, attestation };
