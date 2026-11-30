/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le Prisme SoPHIa, moteur 3 (sens mathématique -> humain) :
 * le greffier. Une chaîne de sceaux (JSON) devient un récit chronologique
 * lisible par un juge, un journaliste ou un citoyen — chaque ligne du
 * récit porte le sceau qui la prouve, et le récit dit MATCH ou ÉCART
 * pour chaque maillon recalculé. Aucun fait n'est ajouté : le greffier
 * ne raconte que ce que la chaîne contient.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// maillons : [{ horodatageISO, description, contenu, prevSceau, sceau }]
// convention de la chaîne lue : sceau = SHA-256(prevSceau + contenu)
async function raconterChaine(maillons, titreAffaire) {
  const lignes = [`RÉCIT VÉRIFIÉ — ${titreAffaire}`, `Produit par le greffier SoPHIa : chaque fait ci-dessous porte son sceau ; le recalcul suit le récit.`, ''];
  let toutConc = true;
  for (const m of maillons) {
    const recalcule = await sha256Hex(m.prevSceau + m.contenu);
    const ok = recalcule === m.sceau;
    if (!ok) toutConc = false;
    lignes.push(`${m.horodatageISO} — ${m.description}`);
    lignes.push(`  Contenu : ${m.contenu}`);
    lignes.push(`  Sceau : ${m.sceau} — recalcul : ${ok ? 'MATCH' : 'ÉCART'}`);
  }
  lignes.push('');
  lignes.push(toutConc ? 'Conclusion du recalcul : la chaîne entière concorde.' : 'Conclusion du recalcul : au moins un maillon diverge — voir les ÉCART ci-dessus.');
  return lignes.join('\n');
}

export { raconterChaine };
