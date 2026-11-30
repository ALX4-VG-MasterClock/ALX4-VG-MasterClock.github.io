/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Lecture du sens (plongements neuronaux locaux, Transformers.js).
 * Un mini-modèle multilingue (paraphrase-multilingual-MiniLM-L12-v2,
 * 384 dimensions) transforme chaque phrase en vecteur de sens, dans le
 * navigateur : « bail » et « loyer » deviennent voisins sans partager
 * une lettre. Premier téléchargement du modèle (~une centaine de Mo),
 * ensuite en cache, fonctionnel hors ligne. Aucune phrase ne sort.
 * BORNES, écrites :
 * - Le vecteur n'entre JAMAIS dans le sceau : la formule d'Alex reste
 *   SHA-256(prev + texte). Le vecteur est une métadonnée recalculable
 *   depuis le texte scellé — il n'a pas besoin d'être scellé, et un
 *   changement de modèle ne doit jamais briser une chaîne.
 * - La proximité est une mesure du modèle, pas un fait : les scores
 *   s'affichent comme tels, jamais comme des certitudes.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

const URL_TRANSFORMERS = 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js';
const MODELE = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';

let extracteur = null;

async function chargerModele(surProgres) {
  if (extracteur) return extracteur;
  const lib = await import(URL_TRANSFORMERS);
  extracteur = await lib.pipeline('feature-extraction', MODELE, {
    quantized: true,
    progress_callback: surProgres || undefined
  });
  return extracteur;
}

async function vecteurSens(texte) {
  const ext = await chargerModele();
  const sortie = await ext(texte, { pooling: 'mean', normalize: true });
  return Array.from(sortie.data);
}

function cosinus(a, b) {
  let p = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { p += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return p / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}

// Cache local des vecteurs (localStorage) : clé par index de chambre.
const CLE_CACHE = 'sophia-vecteurs-sens';
function lireCache() { try { return JSON.parse(localStorage.getItem(CLE_CACHE) || '{}'); } catch (e) { return {}; } }
function ecrireCache(cache) { try { localStorage.setItem(CLE_CACHE, JSON.stringify(cache)); } catch (e) { /* cache plein : la recherche recalcule */ } }

async function resonnerParLeSens(question, chambres, seuil = 0.45) {
  const cache = lireCache();
  const qv = await vecteurSens(question);
  const resultats = [];
  for (const ch of chambres) {
    let v = cache[ch.index];
    if (!v) { v = await vecteurSens(ch.texte || ''); cache[ch.index] = v; }
    resultats.push({ chambre: ch, score: cosinus(qv, v) });
  }
  ecrireCache(cache);
  return resultats.filter((r) => r.score >= seuil).sort((a, b) => b.score - a.score);
}

export { chargerModele, vecteurSens, cosinus, resonnerParLeSens, MODELE };
