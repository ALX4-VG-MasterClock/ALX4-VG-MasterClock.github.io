/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Vérification des codes d'activation d'achat (hors ligne).
 *
 * Parcours : le client paie par virement Interac, reçoit par courriel un
 * code d'activation signé (ECDSA P-256, WebCrypto natif), l'entre sur la
 * page activer-mon-achat.html, et ce module vérifie la signature avec la
 * clé PUBLIQUE seulement. Si le code est valide, l'accès au package du
 * produit acheté est débloqué immédiatement, dans le navigateur.
 * La clé privée et l'émetteur de codes ne sont JAMAIS dans le site.
 * Aucun serveur d'activation : la vérification se fait sur place.
 *
 * Format du code (lisible, en trois parties séparées par des points) :
 *   MCC1.<charge en base64url>.<signature en base64url>
 * La charge est un JSON : { "produit": "trousse-mcc", "ref": "…",
 * "emis": "2026-11-30" }. La signature couvre exactement la chaîne de la
 * charge (base64url), comme le vérificateur de licence existant.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

// ============================================================================
// CONFIGURATION — CLÉ PUBLIQUE D'ACTIVATION (JWK)
// À REMPLACER par la vraie clé publique d'Alexandre Vautour Gagnon,
// générée avec son outil privé de génération de licences, AVANT tout
// usage commercial. Tant que cette constante vaut null, aucun code ne
// peut être accepté : la page d'activation affiche « activation non
// configurée » plutôt que de débloquer quoi que ce soit.
// ============================================================================
const CLE_PUBLIQUE_ACTIVATION_JWK = null;

function activationB64urlVersOctets(s) {
  const b64 = String(s).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
function activationOctetsVersTexte(octets) {
  return new TextDecoder().decode(octets);
}

async function activationImporterClePublique(jwk) {
  return crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
}

// Vérifie un code d'activation. Retourne { valide, raison, charge }.
// En cas d'échec, aucune information interne n'est exposée dans `raison`
// au-delà d'un message générique destiné au visiteur.
async function verifierCodeActivation(code, jwk = CLE_PUBLIQUE_ACTIVATION_JWK) {
  if (!jwk) return { valide: false, raison: 'Activation non configurée.' };
  const parties = String(code || '').trim().split('.');
  if (parties.length !== 3 || parties[0] !== 'MCC1') {
    return { valide: false, raison: 'Ce code n\'est pas reconnu. Vérifiez la saisie.' };
  }
  let charge;
  try { charge = JSON.parse(activationOctetsVersTexte(activationB64urlVersOctets(parties[1]))); }
  catch (e) { return { valide: false, raison: 'Ce code n\'est pas reconnu. Vérifiez la saisie.' }; }
  if (!charge || typeof charge.produit !== 'string' || !charge.produit) {
    return { valide: false, raison: 'Ce code n\'est pas reconnu. Vérifiez la saisie.' };
  }
  let cle;
  try { cle = await activationImporterClePublique(jwk); }
  catch (e) { return { valide: false, raison: 'Activation non configurée.' }; }
  let ok = false;
  try {
    ok = await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' }, cle,
      activationB64urlVersOctets(parties[2]),
      new TextEncoder().encode(parties[1])
    );
  } catch (e) { ok = false; }
  if (!ok) return { valide: false, raison: 'Ce code n\'a pas été émis par nous, ou il a été modifié.' };
  return { valide: true, raison: 'Code valide.', charge };
}

// Débloque le package correspondant au code, à partir du manifeste des
// packages (packages-manifeste.json : { produits: [ { id, nom, fichiers:
// [ { fichier, nom, sha256 } ] } ] }). Un code valide ne débloque QUE le
// produit nommé dans sa charge signée — jamais un autre.
async function debloquerAchat(code, manifeste, jwk = CLE_PUBLIQUE_ACTIVATION_JWK) {
  const res = await verifierCodeActivation(code, jwk);
  if (!res.valide) return { valide: false, raison: res.raison };
  const produits = (manifeste && manifeste.produits) || [];
  const produit = produits.find((p) => p.id === res.charge.produit);
  if (!produit) {
    return { valide: false, raison: 'Ce code vise un produit qui n\'est plus offert ici. Écrivez-nous par la page Contact.' };
  }
  return { valide: true, raison: 'Code valide.', produit, charge: res.charge };
}

const ActivationMCCS = { verifierCodeActivation, debloquerAchat, CLE_PUBLIQUE_ACTIVATION_JWK };
if (typeof module !== 'undefined' && module.exports) { module.exports = ActivationMCCS; }
