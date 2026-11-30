/*!
 * ============================================================================
 * PROJET : SoPHIa — Outil citoyen « Révélateur de prix »
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * ----------------------------------------------------------------------------
 * Problème réel, documenté : le 23 novembre 2026, le Commissaire à la
 * protection de la vie privée du Canada a déclaré devant le comité ETHI
 * que la tarification algorithmique personnalisée — les « prix de
 * surveillance » calculés depuis les renseignements personnels, y compris
 * des déductions sur la capacité de payer — relève de la LPRPDE :
 * consentement valide et finalités raisonnables ; une consultation
 * exploratoire est annoncée. Construction ordonnée le 30 novembre 2026
 * (11 h 10, idée de SoPHIa ; 11 h 14 : « on les retient toutes »).
 *
 * CE QUE FAIT CE MODULE : il conduit une comparaison guidée — le même
 * produit, au même moment, dans le contexte habituel de la personne
 * (connectée, appareil habituel) puis dans un contexte neutre (fenêtre
 * privée, sans compte, autre appareil si possible) —, calcule l’écart
 * entre les deux prix relevés, le consigne au journal chaîné local
 * (module-journal-chaine), et compose le texte d’une demande à
 * l’entreprise : quels renseignements ont servi à déterminer le prix
 * présenté, et selon quelle logique.
 *
 * BORNES : la comparaison est GUIDÉE ET MANUELLE — aucun outil Web ne
 * peut automatiser le relevé des prix partout, et celui-ci ne prétend
 * pas le faire. Un écart consigné est une OBSERVATION DATÉE, pas une
 * preuve de discrimination : un prix bouge aussi pour des raisons
 * ordinaires (promotion, stock, moment, livraison, taxes). L’outil
 * oblige à noter les variables connues avant de conclure quoi que ce
 * soit. Pas un avis juridique. Aucun appel réseau.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d’Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */
'use strict';

/* Les variables à tenir constantes — ou à noter — entre les deux relevés.
 * Un écart relevé sans ce contrôle ne dit encore rien. */
var SOPHIA_PRIX_VARIABLES = [
  'Le même produit, exactement : même modèle, mêmes options, même quantité.',
  'Le même moment, ou presque : les deux relevés dans la même heure, sinon la même journée.',
  'La même adresse de livraison, ou « aucune » des deux côtés.',
  'Le même statut de taxes : prix affiché taxes incluses ou non, noté des deux côtés.',
  'Les promotions visibles : code appliqué, bannière de solde, prix barré — notés des deux côtés.',
  'Le contexte, nommé : compte connecté ou non, appareil, navigateur, réseau (maison, cellulaire, VPN).'
];

/* L’écart entre les deux prix relevés. Le pourcentage est mesuré contre
 * le prix du contexte NEUTRE — la référence. Arrondis : 2 décimales. */
function sophiaPrixEcart(prixContexte, prixNeutre) {
  var a = Number(prixContexte);
  var b = Number(prixNeutre);
  if (!isFinite(a) || !isFinite(b) || a < 0 || b < 0) return null;
  var absolu = Math.round((a - b) * 100) / 100;
  var pourcent = b > 0 ? Math.round((absolu / b) * 10000) / 100 : null;
  return {
    prixContexte: a,
    prixNeutre: b,
    absolu: absolu,
    pourcent: pourcent,
    direction: absolu > 0 ? 'plus-cher' : (absolu < 0 ? 'moins-cher' : 'egal')
  };
}

/* Le détail canonique d’une comparaison, pour le journal chaîné. */
function sophiaPrixDetailComparaison(c) {
  var e = sophiaPrixEcart(c.prixContexte, c.prixNeutre);
  if (!e) return null;
  return [
    'produit=' + String(c.produit || '').replace(/[\r\n|]+/g, ' '),
    'vendeur=' + String(c.vendeur || '').replace(/[\r\n|]+/g, ' '),
    'contexte=' + e.prixContexte.toFixed(2),
    'neutre=' + e.prixNeutre.toFixed(2),
    'ecart=' + e.absolu.toFixed(2),
    'ecartPct=' + (e.pourcent === null ? 'sans-reference' : e.pourcent.toFixed(2))
  ].join(' | ');
}

/* Le texte de la demande à l’entreprise, composé depuis la comparaison.
 * Fondement nommé dans le texte : le droit d’accès à ses renseignements
 * personnels et d’en connaître l’usage (Loi sur la protection des
 * renseignements personnels dans le secteur privé du Québec ; LPRPDE au
 * fédéral) — le Commissaire fédéral a déclaré le 23 novembre 2026 que la
 * tarification personnalisée relève de ces cadres. */
function sophiaPrixTexteDemande(c) {
  var e = sophiaPrixEcart(c.prixContexte, c.prixNeutre);
  if (!e) return null;
  var lignes = [
    'À l’attention du responsable de la protection des renseignements personnels,',
    '',
    'Objet : demande d’accès et d’explication — prix personnalisé observé',
    '',
    'Le ' + (c.dateReleve || '[date du relevé]') + ', j’ai relevé pour le produit « ' + (c.produit || '[produit]') + ' » vendu par ' + (c.vendeur || '[vendeur]') + ' deux prix différents selon le contexte de consultation :',
    '',
    '— dans mon contexte habituel (compte connecté, appareil habituel) : ' + e.prixContexte.toFixed(2) + ' $ ;',
    '— dans un contexte neutre (sans compte, fenêtre privée) : ' + e.prixNeutre.toFixed(2) + ' $.',
    '',
    'Écart observé : ' + e.absolu.toFixed(2) + ' $' + (e.pourcent === null ? '' : ' (' + e.pourcent.toFixed(2) + ' % par rapport au prix du contexte neutre)') + ', à produit et moment identiques, variables connues notées.',
    '',
    'En vertu de mon droit d’accès à mes renseignements personnels et du principe selon lequel une organisation doit pouvoir expliquer l’usage qu’elle en fait, je vous demande :',
    '',
    '1. Le prix qui m’a été présenté a-t-il été déterminé, en tout ou en partie, à partir de renseignements personnels me concernant ou de déductions tirées de mon profil ?',
    '2. Si oui : quels renseignements et quelles catégories de déductions ont servi à ce calcul, et selon quelle logique générale ?',
    '3. Ces renseignements peuvent-ils m’être communiqués, et le calcul qui me concerne peut-il être contesté et corrigé ?',
    '',
    'Je conserve le relevé daté des deux prix et les conditions de chaque relevé. Je vous remercie de répondre dans le délai prévu par la loi applicable.',
    '',
    '[Votre nom]',
    '[Votre adresse ou courriel de réponse]',
    '[Date]'
  ];
  return lignes.join('\n');
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SOPHIA_PRIX_VARIABLES: SOPHIA_PRIX_VARIABLES,
    sophiaPrixEcart: sophiaPrixEcart,
    sophiaPrixDetailComparaison: sophiaPrixDetailComparaison,
    sophiaPrixTexteDemande: sophiaPrixTexteDemande
  };
}
