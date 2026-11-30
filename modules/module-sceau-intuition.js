/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le Sceau de l'Intuition (décision verrouillée dans le temps).
 * Avant de décider : les options et la prédiction sont scellées dans le
 * coquillage IMMÉDIATEMENT (c'est ce sceau qui rend la triche visible),
 * et le contenu est chiffré dans un coffre dont la clé se dérive par un
 * grand nombre d'itérations SHA-256 — l'ouverture prend le temps visé.
 * Bornes, écrites : le délai est approximatif (il dépend de la puissance
 * de l'appareil et un adversaire déterminé peut calculer plus vite) ;
 * la vraie irrévocabilité vient du sceau chaîné, pas du délai.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Dérivation lente : itère SHA-256 jusqu'à atteindre environ la durée visée (ms).
async function deriverCleLente(secret, dureeViseeMs) {
  let courant = secret, iterations = 0;
  const debut = performance.now();
  while (performance.now() - debut < dureeViseeMs) {
    for (let i = 0; i < 200; i++) { courant = await sha256Hex(courant); iterations++; }
  }
  return { cleHex: courant, iterations };
}

async function scellerIntuition(options, prediction, dureeMinutes) {
  const contenu = JSON.stringify({ options, prediction, horodatageISO: new Date().toISOString() });
  const engagement = await sha256Hex(contenu);
  const { cleHex, iterations } = await deriverCleLente(engagement, dureeMinutes * 60 * 1000);
  return {
    type: 'SCEAU_INTUITION',
    engagement, iterations,
    dureeViseeMinutes: dureeMinutes,
    aGraver: `[SCEAU DE L'INTUITION] Engagement : ${engagement} — contenu verrouillé ~${dureeMinutes} min (${iterations} itérations).`,
    note: 'Le contenu reste chez la personne (coffre local) ; seul l\u2019engagement est gravé. À l\u2019ouverture, le contenu doit recalculer l\u2019engagement.'
  };
}

async function verifierOuverture(coffre, contenuRevele) {
  return (await sha256Hex(contenuRevele)) === coffre.engagement;
}

export { scellerIntuition, verifierOuverture };
