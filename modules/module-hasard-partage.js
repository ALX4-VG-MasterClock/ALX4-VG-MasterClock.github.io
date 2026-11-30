/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Hasard partagé (tirage équitable sans arbitre, commit-reveal).
 * Chaque participant engage d'abord l'empreinte de son mot secret ; quand
 * toutes les empreintes sont publiques, chacun révèle son mot ; le
 * résultat = SHA-256 des mots révélés, dans l'ordre des participants.
 * Formule fidèle à la chaîne d'Alex — aucun φ dans le hachage.
 * Borne connue du commit-reveal, écrite : le dernier à révéler peut
 * REFUSER de révéler s'il devine que le résultat le défavorise ; le
 * protocole rend la triche impossible, pas l'abandon. Les empreintes
 * engagées restent la preuve publique de l'abandon.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function engagerMot(mot) {
  return sha256Hex('HASARD|' + mot);
}

async function verifierMot(mot, empreinte) {
  return (await engagerMot(mot)) === empreinte;
}

// mots : [{ participant, mot, empreinte }] dans l'ordre convenu.
// Retourne null si une empreinte ne correspond pas à son mot.
async function tirer(mots) {
  for (const m of mots) if (!(await verifierMot(m.mot, m.empreinte))) return null;
  const fusion = await sha256Hex(mots.map((m) => m.mot).join('|'));
  const indice = parseInt(fusion.slice(0, 8), 16) % mots.length;
  return { fusion, gagnant: mots[indice].participant, indice };
}

export { engagerMot, verifierMot, tirer };
