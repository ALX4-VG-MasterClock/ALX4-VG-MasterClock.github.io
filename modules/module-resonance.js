/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Résonance : retrouver ses chambres par famille de mots.
 * Chaque texte est projeté en vecteur de 64 dimensions par hachage de
 * trigrammes de caractères (FNV-1a) ; deux textes qui partagent des
 * familles de mots (louer / location / loyer) ont un cosinus élevé.
 * 100 % local, aucun téléchargement, aucun serveur.
 * Borne, écrite : c'est une résonance LEXICALE, pas sémantique — deux
 * synonymes sans lettres communes (bail / loyer) ne résonnent pas.
 * Elle complète la recherche par mot-clé, elle ne la remplace pas.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

function vecteurTrigrammes(texte, dims = 64) {
  const vec = new Float32Array(dims);
  const propre = texte.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ');
  for (const mot of propre.split(/\s+/).filter((w) => w.length > 2)) {
    const cadre = '#' + mot + '#';
    for (let i = 0; i + 2 < cadre.length + 1 && i < cadre.length - 2; i++) {
      const tri = cadre.slice(i, i + 3);
      let h = 2166136261;
      for (let j = 0; j < tri.length; j++) { h ^= tri.charCodeAt(j); h = Math.imul(h, 16777619); }
      vec[Math.abs(h) % dims] += 1;
    }
  }
  let norme = 0;
  for (let i = 0; i < dims; i++) norme += vec[i] * vec[i];
  norme = Math.sqrt(norme) || 1;
  for (let i = 0; i < dims; i++) vec[i] /= norme;
  return vec;
}

function cosinus(a, b) {
  let p = 0;
  for (let i = 0; i < a.length; i++) p += a[i] * b[i];
  return Math.max(0, Math.min(1, p));
}

// chambres : [{ index, texte, ... }] — retourne [{ chambre, score }] triés, seuil inclus.
function resonner(question, chambres, seuil = 0.22) {
  const q = vecteurTrigrammes(question);
  return chambres
    .map((chambre) => ({ chambre, score: cosinus(q, vecteurTrigrammes(chambre.texte || '')) }))
    .filter((r) => r.score >= seuil)
    .sort((a, b) => b.score - a.score);
}

export { vecteurTrigrammes, cosinus, resonner };
