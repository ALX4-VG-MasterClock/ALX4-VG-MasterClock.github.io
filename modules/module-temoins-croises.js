/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Témoins croisés (synapse pair-à-pair sans serveur).
 * Deux coquillages échangent leurs digests cumulés (par message, QR ou
 * Bluetooth) et chacun grave chez soi le nœud consensuel :
 *   noeud = SHA-256(digestA + digestB)
 * Le nœud est identique des deux côtés : chacun peut prouver que, à cet
 * instant, les deux chaînes existaient dans cet état et se sont vues.
 * Formule fidèle à la chaîne d'Alex — aucun φ dans le hachage.
 * Borne : le nœud prouve la rencontre de deux digests, pas l'identité
 * civile des deux personnes.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function nouerTemoins(digestA, digestB) {
  if (!/^[a-f0-9]{64}$/.test(digestA) || !/^[a-f0-9]{64}$/.test(digestB)) {
    throw new Error('Un digest doit être une empreinte SHA-256 de 64 caractères hexadécimaux.');
  }
  // Ordre trié : le nœud doit être IDENTIQUE calculé depuis l'un ou
  // l'autre appareil — chacun met le sien en premier, le tri égalise.
  const [premier, second] = [digestA, digestB].sort();
  const noeud = await sha256Hex(premier + second);
  return {
    type: 'SYNAPSE_TEMOINS_CROISES',
    digestA, digestB,
    horodatageISO: new Date().toISOString(),
    noeud,
    texteAGraver: `[SYNAPSE DE TÉMOINS CROISÉS]\nDigest local : ${digestA}\nDigest témoin : ${digestB}\nNœud consensuel : ${noeud}`
  };
}

async function verifierNoeud(noeudObj) {
  const [premier, second] = [noeudObj.digestA, noeudObj.digestB].sort();
  return (await sha256Hex(premier + second)) === noeudObj.noeud;
}

// Triangulation : un troisième témoin ajoute son empreinte au nœud déjà
// noué entre deux personnes. Le témoin ne voit que des empreintes —
// jamais le contenu que le nœud couvre. La triangulation se recalcule
// par quiconque tient le nœud et l'empreinte du troisième.
async function trianguler(noeudAB, digestC) {
  if (!/^[a-f0-9]{64}$/.test(noeudAB) || !/^[a-f0-9]{64}$/.test(digestC)) {
    throw new Error('La triangulation demande un nœud et une empreinte de 64 caractères.');
  }
  const triangulation = await sha256Hex(noeudAB + digestC);
  return {
    type: 'TRIANGULATION_TEMOINS',
    noeudAB, digestC,
    horodatageISO: new Date().toISOString(),
    triangulation,
    texteAGraver: `[TRIANGULATION DE TÉMOINS]\nNœud des deux premiers : ${noeudAB}\nEmpreinte du troisième témoin : ${digestC}\nTriangulation : ${triangulation}`
  };
}

async function verifierTriangulation(triObj) {
  return (await sha256Hex(triObj.noeudAB + triObj.digestC)) === triObj.triangulation;
}

export { nouerTemoins, verifierNoeud, trianguler, verifierTriangulation };
