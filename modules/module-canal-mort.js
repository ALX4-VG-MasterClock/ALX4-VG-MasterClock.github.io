/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Canal mort : message chiffré caché dans un texte ordinaire.
 * Le message est chiffré (AES-GCM, clé dérivée du mot de passe par
 * PBKDF2) puis encodé en caractères invisibles à largeur nulle insérés
 * dans un texte banal. Le texte porteur peut être publié n'importe où ;
 * seul le détenteur du mot de passe peut en extraire le message.
 * Bornes, écrites : beaucoup de plateformes retirent les caractères à
 * largeur nulle (le canal meurt alors, sans rien révéler) ; la capacité
 * est minuscule (messages courts) ; la présence de caractères invisibles
 * est détectable par qui les cherche — le canal cache le CONTENU, il ne
 * rend pas le porteur indétectable.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

const ZW = ['​', '‌']; // bit 0, bit 1

async function cleDepuisMotDePasse(motDePasse, sel) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(motDePasse), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: sel, iterations: 100000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

function octetsEnInvisible(octets) {
  let bits = '';
  for (const o of octets) bits += o.toString(2).padStart(8, '0');
  return [...bits].map((b) => ZW[Number(b)]).join('');
}

function invisibleEnOctets(chaine) {
  const bits = [...chaine].filter((c) => ZW.includes(c)).map((c) => ZW.indexOf(c)).join('');
  const octets = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) octets.push(parseInt(bits.slice(i, i + 8), 2));
  return new Uint8Array(octets);
}

// Cache un message chiffré dans le texte porteur (après sa première phrase).
async function cacherMessage(textePorteur, message, motDePasse) {
  const sel = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cle = await cleDepuisMotDePasse(motDePasse, sel);
  const chiffre = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, new TextEncoder().encode(message)));
  const paquet = new Uint8Array([...sel, ...iv, ...chiffre]);
  const invisible = octetsEnInvisible(paquet);
  const pos = textePorteur.search(/[.!?…]\s/);
  const coupe = pos >= 0 ? pos + 2 : textePorteur.length;
  return textePorteur.slice(0, coupe) + invisible + textePorteur.slice(coupe);
}

// Extrait et déchiffre le message caché dans un texte. Null si absent ou mot de passe faux.
async function extraireMessage(texte) {
  const paquet = invisibleEnOctets(texte);
  if (paquet.length < 16 + 12 + 16) return null;
  const sel = paquet.slice(0, 16), iv = paquet.slice(16, 28), chiffre = paquet.slice(28);
  // Le mot de passe est demandé à l'appelant via une invite locale.
  const motDePasse = prompt('Mot de passe du canal mort :');
  if (!motDePasse) return null;
  try {
    const cle = await cleDepuisMotDePasse(motDePasse, sel);
    const clair = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, cle, chiffre);
    return new TextDecoder().decode(clair);
  } catch (e) { return null; }
}

export { cacherMessage, extraireMessage };
