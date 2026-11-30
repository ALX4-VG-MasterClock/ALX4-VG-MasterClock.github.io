/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Preuve de non-antidatage (borne inférieure) sans serveur.
 * Principe : fusionner au sceau une entropie publique du jour que personne
 * ne pouvait connaître la veille (hachage du dernier bloc Bitcoin, une de
 * journal datée, cours de clôture). Le maillon ainsi forgé n'a pas pu
 * exister avant la publication de cette entropie : c'est une borne
 * inférieure de date, démontrable par quiconque retrouve l'entropie.
 * Borne honnête : ceci prouve « pas avant », jamais « pas après » —
 * la borne supérieure vient de l'ancrage public (OpenTimestamps, RFC 3161)
 * et de la réception par des témoins.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// entropiePublique : { source: 'bitcoin-bloc' | 'une-journal' | 'bourse' | 'autre',
//                      reference: 'hauteur ou date ou titre', valeur: 'la donnée publique exacte' }
async function scellerAvecEntropie({ texte, prevSceau, entropiePublique }) {
  const ent = [entropiePublique.source, entropiePublique.reference, entropiePublique.valeur].join('|');
  const sceau = await sha256Hex([prevSceau, texte, ent].join('|'));
  return { texte, prevSceau, entropiePublique, sceau };
}

async function verifierAvecEntropie(maillon) {
  const e = maillon.entropiePublique;
  const ent = [e.source, e.reference, e.valeur].join('|');
  return (await sha256Hex([maillon.prevSceau, maillon.texte, ent].join('|'))) === maillon.sceau;
}

export { scellerAvecEntropie, verifierAvecEntropie };
