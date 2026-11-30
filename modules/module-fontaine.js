/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Fontaine optique : transfère un texte entier d'un écran à une
 * caméra, sans réseau, par codes QR en cascade. Le texte est découpé en
 * fragments numérotés portant l'empreinte complète du tout ; le côté qui
 * reçoit rassemble les fragments (dans n'importe quel ordre, doublons
 * tolérés), puis vérifie que l'assemblage recalcule l'empreinte maître.
 * Borne, écrite : le rythme utile est d'environ deux codes par seconde —
 * au-delà, les caméras perdent des fragments ; la fontaine repasse en
 * boucle jusqu'à complétude.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function fragmenter(texte, tailleMorceau = 110) {
  const empreinte = await sha256Hex(texte);
  const id = empreinte.slice(0, 12);
  const morceaux = [];
  for (let i = 0; i < texte.length; i += tailleMorceau) morceaux.push(texte.slice(i, i + tailleMorceau));
  if (!morceaux.length) morceaux.push('');
  return morceaux.map((donnees, i) => JSON.stringify({ v: 'VG1-F', id, h: empreinte, i, n: morceaux.length, d: donnees }));
}

// Rassemblage : reçoit les fragments un à un, dit ce qui manque, et rend
// le texte vérifié quand il est complet. Un fragment d'un autre envoi
// (identifiant différent) est ignoré.
function createCollecteur() {
  const fragments = new Map();
  let attendu = null;
  return {
    recevoir(brut) {
      let f;
      try { f = JSON.parse(brut); } catch (e) { return { recu: false }; }
      if (!f || f.v !== 'VG1-F' || typeof f.i !== 'number') return { recu: false };
      if (attendu && f.id !== attendu.id) return { recu: false };
      attendu = attendu || f;
      fragments.set(f.i, f.d);
      const manquants = [];
      for (let i = 0; i < attendu.n; i++) if (!fragments.has(i)) manquants.push(i);
      return { recu: true, total: attendu.n, presents: fragments.size, manquants };
    },
    async assembler() {
      if (!attendu) return null;
      for (let i = 0; i < attendu.n; i++) if (!fragments.has(i)) return null;
      let texte = '';
      for (let i = 0; i < attendu.n; i++) texte += fragments.get(i);
      const empreinte = await sha256Hex(texte);
      return { texte, empreinte, conforme: empreinte === attendu.h };
    }
  };
}

export { fragmenter, createCollecteur, sha256Hex };
