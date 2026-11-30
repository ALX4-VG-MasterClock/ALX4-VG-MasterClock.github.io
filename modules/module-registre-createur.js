/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Registre Créateur (pacte de non-exploitation IA).
 * Le créateur scelle la GESTATION de son œuvre : chaque brouillon devient
 * un maillon chaîné au précédent. Le paquet d'export porte la directive
 * d'opposition à la fouille de textes et de données (TDM) à joindre aux
 * métadonnées de l'œuvre publiée.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function scellerBrouillon({ titre, contenu, prevSceau }) {
  const horodatageISO = new Date().toISOString();
  const sceau = await sha256Hex([prevSceau, titre, horodatageISO, contenu].join('|'));
  return { titre, horodatageISO, prevSceau, sceauContenu: await sha256Hex(contenu), sceau };
}

function directiveTDM(auteur, orcid) {
  return {
    reservation: 'TOUS DROITS RÉSERVÉS — opposition expresse à la fouille de textes et de données (TDM) aux fins d\u2019entraînement de modèles d\u2019intelligence artificielle, sauf autorisation écrite préalable.',
    auteur, orcid,
    baliseHTML: '<meta name="tdm-reservation" content="1">',
    enteteHTTP: 'X-Robots-Tag: noai, noimageai'
  };
}

export { scellerBrouillon, directiveTDM };
