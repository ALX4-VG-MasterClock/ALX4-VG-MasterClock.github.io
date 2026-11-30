/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Détecteur d'érosion des promesses (archive vivante du Web public).
 * Le citoyen scelle le texte d'une page publique (promesse, tarif, règlement) ;
 * à chaque nouvelle capture, le module compare au sceau précédent :
 * MATCH = la page n'a pas bougé ; ÉCART = elle a changé, et la version
 * antérieure scellée fait foi de ce qui était écrit.
 * Borne technique : la lecture directe d'une URL depuis le navigateur est
 * soumise aux règles CORS du site visé ; quand elle est bloquée, le citoyen
 * colle le texte de la page — le sceau porte alors sur le texte collé.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function normaliser(texte) {
  return texte.replace(/\s+/g, ' ').trim();
}

async function scellerPage({ url, textePage, prevSceau }) {
  const texte = normaliser(textePage);
  const horodatageISO = new Date().toISOString();
  const sceau = await sha256Hex([prevSceau, url, horodatageISO, texte].join('|'));
  return { url, horodatageISO, prevSceau, sceauTexte: await sha256Hex(texte), sceau };
}

async function comparer(capturePrecedente, texteActuel) {
  const actuel = await sha256Hex(normaliser(texteActuel));
  return { verdict: actuel === capturePrecedente.sceauTexte ? 'MATCH — la page n\u2019a pas bougé' : 'ÉCART — la page a changé depuis la capture scellée', sceauActuel: actuel };
}

export { scellerPage, comparer };
