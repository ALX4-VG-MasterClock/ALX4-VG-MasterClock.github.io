/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Testeur de loyauté algorithmique.
 * Deux citoyens consultent la même page au même moment ; chacun scelle
 * l'empreinte du contenu AFFICHÉ chez lui. La comparaison des deux
 * empreintes (échangées par code QR ou lien court) établit si le site
 * a servi le même contenu aux deux — ou un contenu personnalisé.
 * En cas d'ÉCART, le module produit la demande d'explication prévue
 * à l'article 12.1 de la Loi 25.
 * Borne : un écart peut aussi venir d'une mise à jour de la page entre
 * les deux consultations — les horodatages des deux sceaux font partie
 * de la preuve et bornent la conclusion.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function scellerAffichage({ url, contenuAffiche, identiteLocale }) {
  const horodatageISO = new Date().toISOString();
  const normalise = contenuAffiche.replace(/\s+/g, ' ').trim();
  const sceau = await sha256Hex([url, horodatageISO, identiteLocale, normalise].join('|'));
  return { url, horodatageISO, identiteLocale, sceauContenu: await sha256Hex(normalise), sceau };
}

function comparerAffichages(a, b) {
  if (a.url !== b.url) return { verdict: 'URL DIFFÉRENTES — comparaison sans objet' };
  if (a.sceauContenu === b.sceauContenu) return { verdict: 'MATCH — le même contenu a été servi aux deux citoyens' };
  return {
    verdict: 'ÉCART — le contenu servi diffère entre les deux consultations',
    demande121: `En vertu de l'article 12.1 de la Loi 25, je demande l'explication des paramètres et des caractéristiques du traitement automatisé ayant produit l'affichage qui m'a été servi pour la page ${a.url}, dont l'empreinte (SHA-256) est ${a.sceauContenu}, différente de celle servie à un autre citoyen au même moment (${b.sceauContenu}).`
  };
}

export { scellerAffichage, comparerAffichages };
