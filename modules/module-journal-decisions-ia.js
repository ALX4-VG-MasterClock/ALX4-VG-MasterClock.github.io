/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Journal de bord des décisions IA (boîte noire d'audit).
 * Avant de valider une décision assistée par IA, le professionnel scelle
 * séparément : ce que la machine a produit, et ce que l'humain a vérifié
 * et décidé. La chaîne garde la frontière exacte entre les deux.
 * C'est la discipline des classes [T]/[R]/[V] du dossier d'Alex, offerte
 * comme outil : [R] réponse de modèle, [V] vérification humaine, décision.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// entree : { classe: 'R' | 'V' | 'DECISION', contenu, modeleOuOutil, contexte }
async function scellerEntree(entree, prevSceau) {
  const horodatageISO = new Date().toISOString();
  const corps = [prevSceau, entree.classe, entree.modeleOuOutil || '', entree.contexte || '', entree.contenu, horodatageISO].join('|');
  return { ...entree, horodatageISO, prevSceau, sceau: await sha256Hex(corps) };
}

async function verifierJournal(entrees) {
  let prev = 'GENÈSE';
  for (const e of entrees) {
    if (e.prevSceau !== prev) return { valide: false, a: e.sceau, raison: 'liaison rompue' };
    const corps = [e.prevSceau, e.classe, e.modeleOuOutil || '', e.contexte || '', e.contenu, e.horodatageISO].join('|');
    if ((await sha256Hex(corps)) !== e.sceau) return { valide: false, a: e.sceau, raison: 'sceau divergent' };
    prev = e.sceau;
  }
  return { valide: true, entrees: entrees.length };
}

export { scellerEntree, verifierJournal };
