/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Introspection du coquillage : le noyau s'observe lui-même.
 * Trois fonctions, toutes locales : (1) la racine de Merkle des sceaux
 * des chambres — l'état global de la mémoire en une empreinte ;
 * (2) la vigilance des délais — les chambres qui parlent d'une demande
 * vieillissent vers l'échéance des 30 jours, le noyau les signale ;
 * (3) les liaisons de résonance — chaque chambre est reliée à celle
 * qui lui ressemble le plus (résonance des lettres), le passé se
 * reconnecte au présent sans serveur et sans modèle à télécharger.
 * Borne, écrite : c'est une introspection au sens technique — un
 * système qui recalcule et surveille son propre état. Rien de plus
 * n'est prétendu, et les alertes sont des lectures de dates et de
 * mots présents dans les chambres, pas des conseils.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

import { vecteurTrigrammes, cosinus } from './module-resonance.js';

async function sha256hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Racine de Merkle des sceaux, dans l'ordre des chambres (dernier impair dupliqué).
async function racineMerkle(sceaux) {
  if (!sceaux.length) return null;
  let niveau = [...sceaux];
  while (niveau.length > 1) {
    const suivant = [];
    for (let i = 0; i < niveau.length; i += 2) {
      const g = niveau[i];
      const d = i + 1 < niveau.length ? niveau[i + 1] : g;
      suivant.push(await sha256hex(g + d));
    }
    niveau = suivant;
  }
  return niveau[0];
}

const MOTIF_DEMANDE = /(demande d'acc[eè]s|mise en demeure|rprp|responsable de la protection|plainte|commission d'acc[eè]s)/i;

// Chambres dont le texte parle d'une demande, avec leur âge en jours.
function vigilanceDelais(chambres, seuilJours = 25, delaiJours = 30) {
  const maintenant = Date.now();
  return chambres
    .filter((ch) => MOTIF_DEMANDE.test(ch.texte || ''))
    .map((ch) => ({ chambre: ch, ageJours: Math.floor((maintenant - new Date(ch.horodatageISO).getTime()) / 86400000) }))
    .filter((v) => v.ageJours >= seuilJours)
    .map((v) => ({ ...v, restant: delaiJours - v.ageJours }));
}

// Pour chaque chambre, la chambre antérieure la plus résonante (lettres).
function liaisonsResonance(chambres, seuil = 0.3) {
  const vecteurs = chambres.map((ch) => vecteurTrigrammes(ch.texte || ''));
  const liens = [];
  for (let i = 1; i < chambres.length; i++) {
    let meilleur = null;
    for (let j = 0; j < i; j++) {
      const s = cosinus(vecteurs[i], vecteurs[j]);
      if (s >= seuil && (!meilleur || s > meilleur.score)) meilleur = { de: chambres[i].index, vers: chambres[j].index, score: s };
    }
    if (meilleur) liens.push(meilleur);
  }
  return liens;
}

async function introspecter(chambres) {
  const racine = await racineMerkle(chambres.map((ch) => ch.sceau));
  return {
    racine,
    nombre: chambres.length,
    tete: chambres.length ? chambres[chambres.length - 1].sceau : null,
    vigilances: vigilanceDelais(chambres),
    liaisons: liaisonsResonance(chambres)
  };
}

export { racineMerkle, vigilanceDelais, liaisonsResonance, introspecter };
