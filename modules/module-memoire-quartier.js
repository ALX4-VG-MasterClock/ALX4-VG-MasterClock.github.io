/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Mémoire de quartier décentralisée (archive vivante des citoyens).
 * Chaque chambre locale (un code de lieu) est un journal d'entrées scellées
 * que les citoyens gardent chez eux. La fusion de deux exports vérifie
 * chaque sceau, écarte ce qui ne recalcule pas, et dédoublonne :
 * l'archive commune naît des appareils, sans serveur central.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// entree : { codeLieu, type: 'temoignage'|'photo'|'constat', contenu, auteurLocal }
async function scellerEntreeLocale(entree, prevSceau) {
  const horodatageISO = new Date().toISOString();
  const corps = [prevSceau, entree.codeLieu, entree.type, entree.auteurLocal, horodatageISO, entree.contenu].join('|');
  return { ...entree, horodatageISO, prevSceau, sceau: await sha256Hex(corps) };
}

async function fusionnerExports(exportA, exportB) {
  const parSceau = new Map();
  const rejetees = [];
  for (const e of [...exportA, ...exportB]) {
    const corps = [e.prevSceau, e.codeLieu, e.type, e.auteurLocal, e.horodatageISO, e.contenu].join('|');
    if ((await sha256Hex(corps)) !== e.sceau) { rejetees.push(e.sceau); continue; }
    if (!parSceau.has(e.sceau)) parSceau.set(e.sceau, e);
  }
  return { entrees: [...parSceau.values()].sort((a, b) => a.horodatageISO.localeCompare(b.horodatageISO)), rejetees };
}

export { scellerEntreeLocale, fusionnerExports };
