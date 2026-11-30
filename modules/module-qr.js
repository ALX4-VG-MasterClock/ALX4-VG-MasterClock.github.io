/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Code QR 100 % natif : encodeur QR (mode octets, correction
 * niveau L, versions 1 à 10, masque 0) écrit en JavaScript pur —
 * Reed-Solomon sur GF(256), aucune bibliothèque, aucun appel réseau.
 * Il rend l'état du coquillage (nombre de chambres, dernier sceau,
 * racine de Merkle du corpus) transportable en image scannable.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

// ---- GF(256), polynôme primitif 0x11d ----
const GF_EXP = new Array(512).fill(0);
const GF_LOG = new Array(256).fill(0);
(function initGF() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x; GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();
function gfMul(a, b) { return (a && b) ? GF_EXP[GF_LOG[a] + GF_LOG[b]] : 0; }

function rsGenerateur(nsym) {
  // Retourne les coefficients en ordre décroissant (le premier vaut 1).
  let g = [1];
  for (let i = 0; i < nsym; i++) {
    const ng = new Array(g.length + 1).fill(0);
    for (let j = 0; j < g.length; j++) {
      ng[j] ^= gfMul(g[j], GF_EXP[i]);
      ng[j + 1] ^= g[j];
    }
    g = ng;
  }
  return g.reverse();
}
function rsECC(data, nsym) {
  const gen = rsGenerateur(nsym);
  const res = new Array(nsym).fill(0);
  for (const d of data) {
    const facteur = d ^ res.shift();
    res.push(0);
    for (let j = 0; j < nsym; j++) res[j] ^= gfMul(gen[j + 1], facteur);
  }
  return res;
}

// ---- Spécifications, niveau L, versions 1 à 10 ----
// blocs : groupes [nombre, données par bloc, ecc par bloc]
const SPECS = [
  null,
  { taille: 21, blocs: [[1, 19, 7]], align: [] },
  { taille: 25, blocs: [[1, 34, 10]], align: [6, 18] },
  { taille: 29, blocs: [[1, 55, 15]], align: [6, 22] },
  { taille: 33, blocs: [[1, 80, 20]], align: [6, 26] },
  { taille: 37, blocs: [[1, 108, 26]], align: [6, 30] },
  { taille: 41, blocs: [[2, 68, 18]], align: [6, 34] },
  { taille: 45, blocs: [[2, 78, 20]], align: [6, 22, 38] },
  { taille: 49, blocs: [[2, 97, 24]], align: [6, 24, 42] },
  { taille: 53, blocs: [[2, 116, 30]], align: [6, 26, 46] },
  { taille: 57, blocs: [[2, 68, 18], [2, 69, 18]], align: [6, 28, 50] }
];
// Niveau H (30 % de redondance — il tolère un emblème central).
const SPECS_H = [
  null,
  { taille: 21, blocs: [[1, 9, 17]], align: [] },
  { taille: 25, blocs: [[1, 16, 28]], align: [6, 18] },
  { taille: 29, blocs: [[2, 13, 22]], align: [6, 22] },
  { taille: 33, blocs: [[4, 9, 16]], align: [6, 26] },
  { taille: 37, blocs: [[2, 11, 22], [2, 12, 22]], align: [6, 30] },
  { taille: 41, blocs: [[4, 15, 28]], align: [6, 34] },
  { taille: 45, blocs: [[4, 13, 26], [1, 14, 26]], align: [6, 22, 38] },
  { taille: 49, blocs: [[4, 14, 26], [2, 15, 26]], align: [6, 24, 42] },
  { taille: 53, blocs: [[4, 12, 24], [4, 13, 24]], align: [6, 26, 46] },
  { taille: 57, blocs: [[6, 15, 28], [2, 16, 28]], align: [6, 28, 50] }
];
const INFOS_VERSION = {
  7: 0b000111110010010100, 8: 0b001000010110111100,
  9: 0b001001101010011001, 10: 0b001010010011010011
};

// Bits de format (15 bits, code BCH) pour le masque 0 — calculés, pas copiés.
function bitsDeFormat(niveau) {
  const niveauBits = niveau === 'H' ? 0b10 : 0b01;
  const donnees = (niveauBits << 3) | 0;
  const G15 = 0b10100110111, MASQUE = 0b101010000010010;
  let d = donnees << 10;
  const degre = (x) => { let n = 0; while (x) { n++; x >>= 1; } return n; };
  while (degre(d) - degre(G15) >= 0) d ^= G15 << (degre(d) - degre(G15));
  return ((donnees << 10) | d) ^ MASQUE;
}

function totalDonnees(spec) {
  return spec.blocs.reduce((s, [n, d]) => s + n * d, 0);
}

function encoderQR(texte, niveau = 'L') {
  const TABLE = niveau === 'H' ? SPECS_H : SPECS;
  const octets = Array.from(new TextEncoder().encode(texte));
  let spec = null, version = 0;
  for (let v = 1; v <= 10; v++) {
    const enTete = v <= 9 ? 2 : 3;
    if (octets.length + enTete <= totalDonnees(TABLE[v])) { spec = TABLE[v]; version = v; break; }
  }
  if (!spec) throw new Error('Données trop longues pour un QR version 10 niveau ' + niveau + '.');

  // Flux de données
  const bits = [];
  const pousser = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  pousser(0b0100, 4);
  pousser(octets.length, version <= 9 ? 8 : 16);
  for (const b of octets) pousser(b, 8);
  const maxBits = totalDonnees(spec) * 8;
  pousser(0, Math.min(4, maxBits - bits.length));
  while (bits.length % 8) bits.push(0);
  const mots = [];
  for (let i = 0; i < bits.length; i += 8) {
    let o = 0;
    for (let j = 0; j < 8; j++) o = (o << 1) | bits[i + j];
    mots.push(o);
  }
  const remplissage = [0xec, 0x11];
  let ri = 0;
  while (mots.length < totalDonnees(spec)) mots.push(remplissage[ri++ % 2]);

  // Blocs + Reed-Solomon
  const blocsData = [], blocsEcc = [];
  let pos = 0;
  for (const [n, dLen, eLen] of spec.blocs) {
    for (let b = 0; b < n; b++) {
      const tranche = mots.slice(pos, pos + dLen);
      pos += dLen;
      blocsData.push(tranche);
      blocsEcc.push(rsECC(tranche, eLen));
    }
  }
  const flux = [];
  const maxD = Math.max(...blocsData.map((b) => b.length));
  for (let i = 0; i < maxD; i++) for (const b of blocsData) if (i < b.length) flux.push(b[i]);
  const maxE = Math.max(...blocsEcc.map((b) => b.length));
  for (let i = 0; i < maxE; i++) for (const b of blocsEcc) if (i < b.length) flux.push(b[i]);
  const bitsFlux = [];
  for (const m of flux) for (let i = 7; i >= 0; i--) bitsFlux.push((m >> i) & 1);

  // Matrice
  const N = spec.taille;
  const M = Array.from({ length: N }, () => new Array(N).fill(null));
  const F = Array.from({ length: N }, () => new Array(N).fill(false));
  const poser = (r, c, v) => { if (r >= 0 && r < N && c >= 0 && c < N) { M[r][c] = v; F[r][c] = true; } };
  const chercheur = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++) {
      const dedans = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const noir = dedans && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
      poser(r0 + dr, c0 + dc, noir ? 1 : 0);
    }
  };
  chercheur(0, 0); chercheur(0, N - 7); chercheur(N - 7, 0);
  for (let i = 8; i < N - 8; i++) {
    if (!F[6][i]) poser(6, i, i % 2 === 0 ? 1 : 0);
    if (!F[i][6]) poser(i, 6, i % 2 === 0 ? 1 : 0);
  }
  for (const r of spec.align) for (const c of spec.align) {
    // On ne saute que les motifs qui chevauchent un chercheur (les coins) ;
    // un centre sur une ligne de synchronisation se dessine quand même.
    const chevaucheChercheur = (r <= 8 && c <= 8) || (r <= 8 && c >= N - 9) || (r >= N - 9 && c <= 8);
    if (chevaucheChercheur) continue;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      poser(r + dr, c + dc, (Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0)) ? 1 : 0);
    }
  }
  poser(N - 8, 8, 1); // module sombre
  // Réserver les zones de format
  for (let i = 0; i < 9; i++) { if (i !== 6) { F[8][i] = true; F[i][8] = true; } }
  for (let i = 0; i < 8; i++) { F[8][N - 1 - i] = true; F[N - 1 - i][8] = true; }
  // Infos de version (V7+)
  if (version >= 7) {
    const info = INFOS_VERSION[version];
    for (let i = 0; i < 18; i++) {
      const bit = (info >> i) & 1;
      const r = Math.floor(i / 3), c = N - 11 + (i % 3);
      M[r][c] = bit; F[r][c] = true;
      M[c][r] = bit; F[c][r] = true;
    }
  }
  // Données en zigzag, masque 0 : inverser si (ligne + colonne) pair
  let bi = 0, monte = true;
  for (let col = N - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let pas = 0; pas < N; pas++) {
      const r = monte ? N - 1 - pas : pas;
      for (let dx = 0; dx < 2; dx++) {
        const c = col - dx;
        if (!F[r][c]) {
          let bit = bi < bitsFlux.length ? bitsFlux[bi++] : 0;
          if ((r + c) % 2 === 0) bit ^= 1;
          M[r][c] = bit;
        }
      }
    }
    monte = !monte;
  }
  // Bits de format (masque 0, niveau demandé)
  const fmt = bitsDeFormat(niveau);
  const bitF = (i) => (fmt >> i) & 1;
  // Copie 1 : autour du chercheur haut-gauche, du bit de poids fort au faible
  const copie1 = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
  copie1.forEach(([r, c], idx) => { M[r][c] = bitF(14 - idx); });
  // Copie 2 : le long des bords bas et droit
  for (let i = 0; i < 7; i++) M[N - 1 - i][8] = bitF(14 - i);
  for (let i = 0; i < 8; i++) M[8][N - 8 + i] = bitF(7 - i);
  return { matrice: M, version, taille: N };
}

function dessinerQR(canvas, texte, echelle = 6, niveau = 'L') {
  const { matrice, version, taille } = encoderQR(texte, niveau);
  const quiet = 4 * echelle;
  canvas.width = taille * echelle + quiet * 2;
  canvas.height = taille * echelle + quiet * 2;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000000';
  for (let r = 0; r < taille; r++) for (let c = 0; c < taille; c++) {
    if (matrice[r][c] === 1) ctx.fillRect(quiet + c * echelle, quiet + r * echelle, echelle, echelle);
  }
  return version;
}

// Rendu « coquillage » : modules aux coins arrondis (rayon 30 % —
// éprouvé décodable ; les perles rondes, elles, font échouer les
// lecteurs), chercheurs pleins, et la spirale d'or au centre, dans la
// zone que la redondance du niveau H absorbe (rayon ≤ 6 modules,
// éprouvé). Polarité claire : modules sombres sur fond clair, la seule
// forme que toutes les caméras lisent à coup sûr. L'emblème ne déborde
// jamais de son cercle.
function dessinerQRCoquillage(canvas, texte, echelle = 8) {
  const { matrice, version, taille } = encoderQR(texte, 'H');
  const quiet = 4 * echelle;
  canvas.width = taille * echelle + quiet * 2;
  canvas.height = taille * echelle + quiet * 2;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fdfbf7';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const centre = taille / 2;
  const rayonEmbleme = Math.min(6, Math.max(4, Math.round(taille * 0.12)));
  const estChercheur = (r, c) => (r < 8 && c < 8) || (r < 8 && c >= taille - 8) || (r >= taille - 8 && c < 8);
  for (let r = 0; r < taille; r++) for (let c = 0; c < taille; c++) {
    if (matrice[r][c] !== 1) continue;
    const dist = Math.hypot(r + 0.5 - centre, c + 0.5 - centre);
    if (dist < rayonEmbleme && !estChercheur(r, c)) continue; // zone de l'emblème
    const x = quiet + c * echelle, y = quiet + r * echelle;
    ctx.fillStyle = '#1c1a17';
    if (estChercheur(r, c)) {
      ctx.fillRect(x, y, echelle, echelle);
    } else {
      ctx.beginPath();
      ctx.roundRect(x + 0.4, y + 0.4, echelle - 0.8, echelle - 0.8, echelle * 0.3);
      ctx.fill();
    }
  }
  // L'emblème : cercle clair, spirale logarithmique dorée (croissance φ)
  const cx = canvas.width / 2, cy = canvas.height / 2;
  const rayonPx = rayonEmbleme * echelle - 2;
  ctx.fillStyle = '#fdfbf7';
  ctx.beginPath(); ctx.arc(cx, cy, rayonPx, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = Math.max(2, echelle * 0.28);
  ctx.beginPath();
  const b = Math.log(1.6180339887) / (Math.PI / 2);
  for (let t = 0; t <= Math.PI * 5; t += 0.05) {
    const rr = (rayonPx - 4) * Math.pow(1.6180339887, (t - Math.PI * 5) / (Math.PI / 2));
    const sx = cx + Math.cos(t) * rr, sy = cy + Math.sin(t) * rr;
    if (t === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  }
  ctx.stroke();
  return version;
}

export { encoderQR, dessinerQR, dessinerQRCoquillage };
