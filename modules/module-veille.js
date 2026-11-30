/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Veille par flux : lit un flux RSS/Atom (même origine, comme le
 * feed.xml du site, ou collé par le visiteur) et passe chaque item au
 * détecteur de mise à jour contre le corpus du site.
 * Borne, écrite : un navigateur ne peut pas aspirer les flux d'autres
 * domaines à volonté (CORS) — la veille du Web ouvert se fait dans les
 * rondes de l'agente, aux sources officielles, pas depuis la page.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

import { pagesARevisiter } from './module-detecteur-maj.js';

function texteDe(noeud, nom) {
  const el = noeud.querySelector(nom);
  return el ? el.textContent.trim() : '';
}

// Analyse un flux RSS 2.0 ou Atom et retourne ses items normalisés.
function analyserFlux(xml) {
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  const items = [];
  doc.querySelectorAll('item').forEach((it) => {
    items.push({
      titre: texteDe(it, 'title'),
      lien: texteDe(it, 'link'),
      date: texteDe(it, 'pubDate'),
      resume: texteDe(it, 'description').replace(/<[^>]+>/g, '').slice(0, 600)
    });
  });
  doc.querySelectorAll('entry').forEach((en) => {
    const lienEl = en.querySelector('link');
    items.push({
      titre: texteDe(en, 'title'),
      lien: lienEl ? (lienEl.getAttribute('href') || '') : '',
      date: texteDe(en, 'updated') || texteDe(en, 'published'),
      resume: (texteDe(en, 'summary') || texteDe(en, 'content')).replace(/<[^>]+>/g, '').slice(0, 600)
    });
  });
  return items;
}

// Pour chaque item du flux, les pages du corpus qu'il ferait revisiter.
function veiller(xml, corpus, seuil = 0.22) {
  return analyserFlux(xml).map((item) => ({
    item,
    pages: pagesARevisiter(item.titre + ' ' + item.resume, corpus, seuil)
  }));
}

export { analyserFlux, veiller };
