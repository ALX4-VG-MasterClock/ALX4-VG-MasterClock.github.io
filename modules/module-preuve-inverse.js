/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Détecteur de démarchage et d'usurpation (preuve inverse).
 * Un organisme publie le sceau SHA-256 de ses avis officiels dans un
 * registre statique. Le citoyen colle le message reçu : si son empreinte
 * ne concorde avec aucun sceau officiel, le message n'est pas certifié.
 * Borne écrite au verdict : l'absence du registre ne prouve pas la fraude —
 * elle prouve que le message ne peut pas être certifié par ce moyen.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function normaliser(texte) { return texte.replace(/\s+/g, ' ').trim(); }

// registre : [{ organisme, sceau, reference }] — fichier statique publié par les organismes.
async function verifierMessage(message, registre) {
  const sceau = await sha256Hex(normaliser(message));
  const trouve = registre.find((e) => e.sceau === sceau);
  if (trouve) return { certifie: true, organisme: trouve.organisme, reference: trouve.reference, sceau };
  return { certifie: false, sceau, verdict: 'MESSAGE NON CERTIFIÉ — aucun sceau officiel ne concorde. Prudence : ne cliquez aucun lien, ne rappelez aucun numéro du message ; joignez l\u2019organisme par son numéro officiel.' };
}

export { verifierMessage };
