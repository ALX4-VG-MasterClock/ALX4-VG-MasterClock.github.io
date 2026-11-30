/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Contrat à consentement réversible (la signature vivante).
 * Un consentement est une chaîne, pas un clic : le maillon d'ACCORD porte
 * l'objet, la finalité et l'expiration ; le maillon de RÉVOCATION, chaîné
 * à l'accord, ferme l'autorisation à l'instant de son émission.
 * La chaîne prouve quand l'autorisation a commencé et quand elle a pris fin.
 * Prolonge le registre de consentement personnel d'Alex (spec du 27 nov. 2026).
 * Borne : ceci trace le consentement entre les parties ; sa force en cas de
 * litige appartient aux tribunaux — le module produit la preuve, pas le jugement.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// accord : { donneur, beneficiaire, objet, finalite, expirationISO }
async function scellerAccord(accord) {
  const horodatageISO = new Date().toISOString();
  const corps = ['ACCORD', accord.donneur, accord.beneficiaire, accord.objet, accord.finalite, accord.expirationISO, horodatageISO].join('|');
  return { type: 'ACCORD', ...accord, horodatageISO, sceau: await sha256Hex(corps) };
}

async function scellerRevocation(maillonAccord, { motif = '' } = {}) {
  const horodatageISO = new Date().toISOString();
  const corps = ['RÉVOCATION', maillonAccord.sceau, horodatageISO, motif].join('|');
  return { type: 'RÉVOCATION', sceauAccord: maillonAccord.sceau, horodatageISO, motif, sceau: await sha256Hex(corps) };
}

// État d'un consentement à un instant donné, d'après sa chaîne.
function etatConsentement(accord, revocation, instantISO) {
  if (!accord) return 'AUCUN ACCORD';
  if (instantISO < accord.horodatageISO) return 'PAS ENCORE EN VIGUEUR';
  if (revocation && instantISO >= revocation.horodatageISO) return 'RÉVOQUÉ';
  if (instantISO > accord.expirationISO) return 'EXPIRÉ';
  return 'EN VIGUEUR';
}

export { scellerAccord, scellerRevocation, etatConsentement };
