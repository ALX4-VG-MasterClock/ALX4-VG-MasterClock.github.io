/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Coffre d'échange sans nuage : chiffre un fichier dans le
 * navigateur (AES-GCM 256, clé dérivée d'une phrase par PBKDF2) avant
 * qu'il parte par n'importe quel canal ordinaire. La capsule porte son
 * empreinte et sa date d'expiration ; le déchiffreur refuse une capsule
 * expirée ou altérée.
 * Borne, écrite : l'expiration est appliquée par ce déchiffreur — elle
 * lie les utilisateurs de bonne foi, elle ne détruit pas les copies
 * qu'un tiers aurait déjà déchiffrées.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

const ITERATIONS = 150000;

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function deriverCle(phrase, sel) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(phrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: sel, iterations: ITERATIONS, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
  );
}
const versB64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const depuisB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

// Chiffre les octets d'un fichier. Retourne la capsule (JSON texte).
async function chiffrerFichier(nom, octets, phrase, expirationISO) {
  const sel = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cle = await deriverCle(phrase, sel);
  const chiffre = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, octets);
  return JSON.stringify({
    v: 'VG1-COFFRE', nom, expiration: expirationISO,
    sel: versB64(sel), iv: versB64(iv),
    empreinteClair: await (async () => { const h = await crypto.subtle.digest('SHA-256', octets); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); })(),
    donnees: versB64(chiffre)
  });
}

// Déchiffre une capsule. Refuse : expirée, altérée, mauvaise phrase.
async function dechiffrerFichier(capsuleTexte, phrase) {
  const capsule = JSON.parse(capsuleTexte);
  if (capsule.v !== 'VG1-COFFRE') throw new Error('Ce n\'est pas une capsule du coffre.');
  if (capsule.expiration && new Date(capsule.expiration) < new Date()) {
    throw new Error('Capsule expirée le ' + capsule.expiration + ' — le déchiffreur refuse de l\'ouvrir.');
  }
  const cle = await deriverCle(phrase, depuisB64(capsule.sel));
  let clair;
  try {
    clair = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: depuisB64(capsule.iv) }, cle, depuisB64(capsule.donnees));
  } catch (e) {
    throw new Error('Déchiffrement refusé : mauvaise phrase ou capsule altérée.');
  }
  const octets = new Uint8Array(clair);
  const h = await crypto.subtle.digest('SHA-256', octets);
  const empreinte = [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (empreinte !== capsule.empreinteClair) throw new Error('Empreinte en ÉCART après déchiffrement.');
  return { nom: capsule.nom, octets, empreinte };
}

export { chiffrerFichier, dechiffrerFichier };
