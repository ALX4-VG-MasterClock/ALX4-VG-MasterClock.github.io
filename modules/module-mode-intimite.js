/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Mode intimité (la forme honnête du « Caméléon »).
 * Sur un geste de la personne, les chambres réelles sont chiffrées
 * (AES-GCM, clé dérivée d'une phrase secrète CHOISIE — donc régénérable)
 * et l'écran n'affiche plus qu'une coquille neutre et VIDE.
 * Ce que ce module ne fait jamais : fabriquer de fausses chambres ou de
 * faux sceaux. Cacher est un droit ; présenter une fausse preuve serait
 * exactement ce que la méthode d'Alex dénonce. L'écran neutre ne dit
 * rien — il ne ment pas.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function cleDepuisPhrase(phrase, sel) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(phrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: sel, iterations: 100000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

// Chiffre l'ensemble des chambres. Retourne le coffre (à substituer à l'affichage).
async function verrouiller(chambres, phrase) {
  const sel = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cle = await cleDepuisPhrase(phrase, sel);
  const chiffre = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, new TextEncoder().encode(JSON.stringify(chambres)));
  const vers64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  return { sel: vers64(sel), iv: vers64(iv), chiffre: vers64(chiffre) };
}

// Déchiffre le coffre avec la phrase secrète. Lève une erreur si elle est fausse.
async function deverrouiller(coffre, phrase) {
  const depuis64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const cle = await cleDepuisPhrase(phrase, depuis64(coffre.sel));
  const clair = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: depuis64(coffre.iv) }, cle, depuis64(coffre.chiffre));
  return JSON.parse(new TextDecoder().decode(clair));
}

// L'écran du mode intimité : une coquille neutre, aucune chambre, aucun sceau.
const ECRAN_NEUTRE = '<p class="intimite">Aucune chambre affichée.</p>';

export { verrouiller, deverrouiller, ECRAN_NEUTRE };
