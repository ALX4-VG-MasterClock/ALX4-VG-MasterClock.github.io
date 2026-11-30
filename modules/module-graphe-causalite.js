/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Graphe de causalité des idées (preuve de généalogie).
 * Chaque idée est un nœud scellé qui nomme ses idées-parents :
 *   sceauNoeud = SHA-256(parents joints + texte + sceauProcessus + horodatage)
 * La filiation se recalcule : un nœud dont le parent a été réécrit ne
 * concorde plus. Une « graine » (un nœud JSON) s'exporte et se greffe
 * dans le graphe d'une autre personne, qui fait grandir sa propre branche
 * en nommant la graine comme parent — la trace de qui a apporté quoi,
 * et quand, reste recalculable des deux côtés.
 * Formule fidèle à la chaîne d'Alex : SHA-256 du précédent et du contenu.
 * (φ est le cap de l'œuvre, pas un ingrédient du hachage.)
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// sceauProcessus : sceau de la chaîne de l'Atelier d'écriture certifiée (ou 'AUCUN' si le nœud n'en a pas)
async function creerNoeud({ texte, parents = [], sceauProcessus = 'AUCUN', auteur = 'local' }) {
  const horodatageISO = new Date().toISOString();
  const corps = [parents.join(','), texte, sceauProcessus, horodatageISO, auteur].join('|');
  const sceau = await sha256Hex(corps);
  return { version: 1, texte, parents, sceauProcessus, horodatageISO, auteur, sceau };
}

async function verifierNoeud(noeud) {
  const corps = [noeud.parents.join(','), noeud.texte, noeud.sceauProcessus, noeud.horodatageISO, noeud.auteur].join('|');
  return (await sha256Hex(corps)) === noeud.sceau;
}

// Vérifie une filiation complète : chaque nœud recalcule, et chaque parent
// nommé existe dans l'ensemble fourni, jusqu'aux racines (parents vides).
async function verifierBranche(noeudsParSceau, sceauTete) {
  const vu = new Set();
  async function descendre(sceau) {
    if (vu.has(sceau)) return true;
    const n = noeudsParSceau[sceau];
    if (!n) return false;
    if (!(await verifierNoeud(n))) return false;
    vu.add(sceau);
    for (const p of n.parents) if (!(await descendre(p))) return false;
    return true;
  }
  return descendre(sceauTete);
}

// Greffe : la graine reçue devient un parent du premier nœud local qui la prolonge.
async function greffer(graine, { texte, sceauProcessus = 'AUCUN', auteur = 'local' }) {
  if (!(await verifierNoeud(graine))) throw new Error('Graine non vérifiable : greffe refusée.');
  return creerNoeud({ texte, parents: [graine.sceau], sceauProcessus, auteur });
}

export { creerNoeud, verifierNoeud, verifierBranche, greffer };
