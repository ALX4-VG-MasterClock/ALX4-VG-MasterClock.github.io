/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le Brouilleur sémantique (option de l'utilisateur, jamais imposée).
 * Origine : texte 36 de la série du 29 novembre 2026 — « empoisonnement
 * sémantique », brouilleur actif anti-profilage. Refusé d'abord par
 * posture le soir même ; la décision d'Alex du 29 novembre 2026,
 * 23 h 05, tranche : tout se construit, comme options désactivées par
 * défaut et étiquetées honnêtement.
 * Ce que fait le module : il prend un texte PUBLIC DE LA PERSONNE et
 * produit une variante qu'elle contrôle levier par levier —
 * substitutions de synonymes, caractères invisibles insérés dans les
 * mots, variations d'apostrophes — de quoi brouiller la lecture
 * automatique par mots-clés et par segmentation, pendant que le sens
 * reste lisible pour un lecteur humain.
 * Bornes, écrites : à n'utiliser que sur SES PROPRES textes. Les
 * substitutions sont des variations, pas des équivalences parfaites.
 * Les caractères invisibles peuvent être retirés par les plateformes
 * à la publication — le brouillage peut donc ne pas survivre au canal.
 * Efficacité anti-profilage NON garantie. Ce module ne sert ni à
 * tromper un lecteur humain, ni à usurper un texte, ni à signer quoi
 * que ce soit : il ne produit aucun sceau et ne touche à aucune preuve.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

import { graineDepuis, mulberry32 } from './module-brouillard.js';

const INVISIBLE = '\u200B'; // espace à largeur nulle (U+200B)

// Dictionnaire local et borné : des variations courantes, pas un thésaurus.
const SYNONYMES = {
  'important': 'notable', 'utiliser': 'employer', 'obtenir': 'recevoir',
  'commencer': 'entamer', 'terminer': 'achever', 'montrer': 'indiquer',
  'donner': 'fournir', 'permettre': 'autoriser', 'cependant': 'toutefois',
  'donc': 'alors', 'aussi': 'également', 'souvent': 'fréquemment',
  'rapidement': 'vite', 'vraiment': 'réellement', 'presque': 'quasiment',
  'acheter': 'acquérir', 'aider': 'soutenir', 'regarder': 'observer',
  'maison': 'domicile', 'notamment': 'en particulier', 'environ': 'à peu près',
  'créer': 'produire', 'garder': 'conserver', 'chercher': 'rechercher'
};

function garderCasse(mot, remplacement) {
  if (mot[0] === mot[0].toUpperCase()) {
    return remplacement[0].toUpperCase() + remplacement.slice(1);
  }
  return remplacement;
}

// Brouille un texte selon les leviers choisis par la personne.
// options : { graine, synonymes (bool), invisibles (0..1), apostrophes (bool) }
// Retourne { texte, substitutions, invisibles } — les comptes, pour la preuve.
async function brouiller(texte, options = {}) {
  const graine = await graineDepuis('SEMANTIQUE|' + (options.graine || 'defaut'));
  const rng = mulberry32(graine);
  let substitutions = 0;
  let invisibles = 0;
  let sortie = String(texte);

  if (options.synonymes) {
    sortie = sortie.replace(/[A-Za-zÀ-ÖØ-öø-ÿ]+/g, (mot) => {
      const cle = mot.toLowerCase();
      if (SYNONYMES[cle] && rng() < 0.8) {
        substitutions++;
        return garderCasse(mot, SYNONYMES[cle]);
      }
      return mot;
    });
  }

  if (options.apostrophes) {
    // Alterne les formes d'apostrophe : la lecture automatique par
    // jetons exacts y perd ses repères, l'œil humain n'y voit rien.
    sortie = sortie.replace(/['’]/g, (a) => (rng() < 0.5 ? (a === "'" ? '’' : "'") : a));
  }

  const taux = Math.max(0, Math.min(1, options.invisibles || 0));
  if (taux > 0) {
    sortie = sortie.replace(/[A-Za-zÀ-ÖØ-öø-ÿ]{4,}/g, (mot) => {
      let r = '';
      for (const ch of mot) {
        r += ch;
        if (rng() < taux * 0.5) { r += INVISIBLE; invisibles++; }
      }
      return r;
    });
  }

  return { texte: sortie, substitutions, invisibles };
}

// Retire tous les caractères invisibles insérés : la réversibilité se prouve.
function retirerInvisibles(texte) {
  return String(texte).replace(/\u200B/g, '');
}

// L'option elle-même : état explicite, désactivée par défaut.
const OPTION_BROUILLEUR_SEMANTIQUE = {
  id: 'brouilleur-semantique',
  titre: 'Le Brouilleur sémantique — varier mes propres textes publics',
  explication: 'Si tu l\u2019actives, tu peux produire une variante de TON texte : synonymes, caractères invisibles, apostrophes — les leviers que tu choisis, au taux que tu choisis. Le sens reste lisible pour un humain ; la lecture automatique par mots-clés y perd ses repères. Les plateformes peuvent retirer les caractères invisibles : l\u2019efficacité n\u2019est pas garantie, et elle n\u2019est pas promise.',
  actifParDefaut: false
};

export { brouiller, retirerInvisibles, OPTION_BROUILLEUR_SEMANTIQUE };
