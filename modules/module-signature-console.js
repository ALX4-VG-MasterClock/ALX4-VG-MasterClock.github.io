/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — La signature de console du site (récolte T14 de la série du
 * 29 novembre 2026, retenue et jamais appliquée jusqu'ici) : au
 * chargement d'une page qui porte ce module, la console du navigateur
 * affiche la signature de l'œuvre — l'auteur, le titre, la mention de
 * propriété et le chemin de la page qui la détaille. C'est l'empreinte
 * d'auteur dans le code, rendue lisible là où les développeurs et les
 * curieux regardent déjà.
 *
 * Module partagé : une seule déclaration, idempotente — si plusieurs
 * modules le chargent sur la même page, la signature ne s'affiche
 * qu'une fois. Aucun appel réseau, aucune donnée lue ni écrite : la
 * signature s'affiche, elle ne piste personne.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof console === 'undefined') return;
  if (window.__sophiaSignatureConsole) return;
  window.__sophiaSignatureConsole = true;
  try {
    console.log(
      '%cSoPHIa — Audit Unisson%c\n' +
      '© 2026 Alexandre Vautour Gagnon — tous droits réservés.\n' +
      'Mémoire cumulative chaînée souveraine — Sainte-Martine, Québec.\n' +
      'ORCID : https://orcid.org/0009-0006-9124-4407\n' +
      'Propriété intellectuelle de ce site : propriete-intellectuelle.html\n' +
      'Ce code est une œuvre protégée. La consultation du site et la\n' +
      'revérification publique des sceaux restent libres ; elles ne\n' +
      'transfèrent aucun droit.',
      'font-weight:bold;font-size:14px;',
      'font-weight:normal;'
    );
  } catch (e) { /* une console fermée ne casse jamais la page */ }
})();
