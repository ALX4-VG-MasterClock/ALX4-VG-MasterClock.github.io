/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Vérificateur de licence hors ligne. Une licence est un jeton
 * signé (ECDSA P-256, WebCrypto natif) : { entreprise, expiration,
 * modules } + signature. Ce module ne contient que la VÉRIFICATION, avec
 * la clé PUBLIQUE. La clé privée et le générateur de licences ne sont
 * JAMAIS dans le site : ils vivent dans l'outil privé de l'auteur.
 * Aucun serveur d'activation : la vérification se fait sur place.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

// Clé publique de l'auteur (JWK) — paire réelle générée le 1er décembre 2026
// à la demande d'Alex. Empreinte SHA-256 de cette clé publique :
// da7083c1a142e4c36418e13b344c279f7d137f3b1a842152470b464b8819c761
// La clé privée correspondante vit hors site, dans l'espace privé de
// l'agente (~/workspace/system/licences/, accès restreint) — jamais publiée.
const CLE_PUBLIQUE_JWK = {"key_ops":["verify"],"ext":true,"kty":"EC","x":"1g6GD3pp3H-SBcAOu2OtX7ANvvfJHXcyhMz_sa11n1E","y":"4ut2ivFsTAdW1W4V1m7LVzjGhLEGX_kKdlaI3a3nGrE","crv":"P-256"};

function b64urlVersOctets(s) {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
function octetsVersTexte(octets) {
  return new TextDecoder().decode(octets);
}

async function importerClePublique(jwk) {
  return crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
}

// Vérifie un jeton de licence. Retourne { valide, raison, licence }.
async function verifierLicence(jeton, jwk = CLE_PUBLIQUE_JWK) {
  if (!jwk) return { valide: false, raison: 'Aucune clé publique configurée.' };
  const parties = String(jeton || '').trim().split('.');
  if (parties.length !== 2) return { valide: false, raison: 'Format de jeton invalide.' };
  let charge;
  try { charge = JSON.parse(octetsVersTexte(b64urlVersOctets(parties[0]))); }
  catch (e) { return { valide: false, raison: 'Charge illisible.' }; }
  const cle = await importerClePublique(jwk);
  const ok = await crypto.subtle.verify(
    { name: 'ECDSA', hash: 'SHA-256' }, cle,
    b64urlVersOctets(parties[1]),
    new TextEncoder().encode(parties[0])
  );
  if (!ok) return { valide: false, raison: 'Signature invalide — ce jeton n\'a pas été émis par l\'auteur.' };
  if (charge.expiration && new Date(charge.expiration) < new Date()) {
    return { valide: false, raison: 'Licence expirée le ' + charge.expiration + '.', licence: charge };
  }
  return { valide: true, raison: 'Licence valide.', licence: charge };
}

export { verifierLicence, CLE_PUBLIQUE_JWK };
