/*!
 * ============================================================================
 * PROJET : SoPHIa — Outil citoyen « Détecteur d’interfaces truquées »
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * ----------------------------------------------------------------------------
 * Problème réel, documenté : le 23 novembre 2026, la Commission d’accès à
 * l’information du Québec (CAI) a rappelé qu’une interface trompeuse peut
 * invalider le consentement — témoins de profilage désactivés par défaut,
 * refuser aussi facile qu’accepter. Construction ordonnée le 30 novembre
 * 2026 (11 h 10, idée de SoPHIa ; 11 h 14 : « on les retient toutes »).
 *
 * CE QUE FAIT CE MODULE :
 * 1. L’ENTRAÎNEMENT — huit écrans de consentement RECONSTITUÉS (fictifs,
 *    écrits pour l’exercice) portent chacun une ruse documentée : case
 *    pré-cochée, refus caché, double négation, faux bouton fermer,
 *    urgence fabriquée, friction asymétrique, culpabilisation du refus,
 *    consentement groupé. La personne nomme la ruse ; l’outil dit si elle
 *    l’a repérée, explique le mécanisme et le droit qui s’y rattache.
 *    Le score reste local.
 * 2. LA GRILLE D’OBSERVATION — les champs, dans l’ordre, pour documenter
 *    une interface réelle rencontrée : la capture guidée produit un compte
 *    rendu daté, versé au journal chaîné local (module-journal-chaine),
 *    exportable — la pièce d’une plainte à la CAI.
 *
 * BORNES : une page Web ne peut pas capturer l’écran d’un autre site ni
 * d’une autre application — la capture d’écran est le geste de la
 * personne, sur son appareil ; l’outil ordonne, date et scelle son compte
 * rendu, il ne capture rien lui-même. L’entraînement reconnaît des
 * mécanismes, il ne certifie aucune interface réelle. Pas un avis
 * juridique. Aucun appel réseau.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d’Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */
'use strict';

/* Les huit cas d’entraînement. Chaque écran est une reconstitution
 * fictive, écrite pour l’exercice — aucune marque réelle n’y figure.
 * ecran.elements : la matière que la page rend, dans l’ordre.
 * choix : les quatre mécanismes proposés ; bonIndex : le bon. */
var SOPHIA_INTERFACES_CAS = [
  {
    id: 'case-pre-cochee',
    titre: 'La case pré-cochée',
    ruse: 'Le consentement pré-coché',
    ecran: {
      appli: 'Boutique Lueur — création de compte',
      elements: [
        { type: 'texte', texte: 'Créez votre compte pour terminer votre commande.' },
        { type: 'case', etiquette: 'Je veux recevoir les offres de nos partenaires commerciaux', cochee: true },
        { type: 'case', etiquette: 'Je veux recevoir l’infolettre de la boutique', cochee: true },
        { type: 'bouton', etiquette: 'Créer mon compte', style: 'principal' }
      ]
    },
    choix: ['Le consentement pré-coché', 'Le refus caché dans un lien discret', 'La double négation qui inverse le geste', 'L’urgence fabriquée par un compte à rebours'],
    bonIndex: 0,
    explication: 'Les deux cases sont déjà cochées avant tout geste de votre part. Si vous créez le compte sans les décocher — et presque personne ne les lit —, vous « acceptez » des envois marketing que vous n’avez jamais demandés. Le mécanisme exploite l’inertie : ne rien faire devient un oui.',
    droit: 'Un consentement doit être un geste libre et manifeste : une case pré-cochée ne le vaut pas. La CAI rappelle qu’une interface qui fabrique le oui peut invalider le consentement qu’elle prétend recueillir.'
  },
  {
    id: 'refus-cache',
    titre: 'Le refus caché',
    ruse: 'Le refus caché',
    ecran: {
      appli: 'Journal Le Matin — bannière de témoins',
      elements: [
        { type: 'texte', texte: 'Nous respectons votre vie privée. Nous et nos 214 partenaires utilisons des témoins pour personnaliser votre expérience.' },
        { type: 'bouton', etiquette: 'TOUT ACCEPTER', style: 'principal' },
        { type: 'lien-discret', etiquette: 'continuer sans accepter' }
      ]
    },
    choix: ['L’urgence fabriquée par un compte à rebours', 'Le refus caché dans un lien discret', 'La culpabilisation du refus', 'Le consentement groupé tout-ou-rien'],
    bonIndex: 1,
    explication: 'Le oui est un bouton plein écran ; le non est un lien gris, minuscule, relégué sous la bannière. Le mécanisme n’interdit pas de refuser : il rend le refus difficile à voir et coûteux à trouver. La plupart des gens cliquent le bouton qu’on leur met sous les yeux.',
    droit: 'La CAI l’énonce : refuser doit être aussi facile qu’accepter, et les témoins de profilage doivent être désactivés par défaut. Un refus qu’il faut chasser n’est pas un choix libre.'
  },
  {
    id: 'double-negation',
    titre: 'La double négation',
    ruse: 'La double négation',
    ecran: {
      appli: 'Service de musique Ondes — préférences',
      elements: [
        { type: 'texte', texte: 'Vos préférences de communication.' },
        { type: 'case', etiquette: 'Cochez cette case si vous ne souhaitez pas ne pas recevoir nos courriels promotionnels', cochee: false },
        { type: 'bouton', etiquette: 'Enregistrer', style: 'principal' }
      ]
    },
    choix: ['Le faux bouton fermer', 'La friction asymétrique du parcours de refus', 'La double négation qui inverse le geste', 'Le consentement pré-coché'],
    bonIndex: 2,
    explication: 'Lisez la phrase lentement : « ne souhaitez pas ne pas recevoir ». Cocher signifie recevoir ; ne pas cocher signifie… recevoir aussi, ou l’inverse — personne ne peut le dire sans relire trois fois. Le mécanisme brouille le sens du geste : quel que soit votre choix, l’entreprise pourra dire que vous l’avez fait.',
    droit: 'Le consentement doit être éclairé : une personne doit comprendre ce à quoi elle consent. Une formulation qui inverse le sens du geste, lue une fois, ne produit pas un consentement éclairé.'
  },
  {
    id: 'faux-fermer',
    titre: 'Le faux bouton fermer',
    ruse: 'Le faux bouton fermer',
    ecran: {
      appli: 'Jeu gratuit « Cristaux » — publicité interstitielle',
      elements: [
        { type: 'texte', texte: 'OFFRE SPÉCIALE ! Téléchargez l’application partenaire et gagnez 500 cristaux !' },
        { type: 'bouton', etiquette: '✕', style: 'faux-fermer' },
        { type: 'bouton', etiquette: 'Télécharger', style: 'principal' },
        { type: 'lien-discret', etiquette: '✕ fermer (le vrai, en petit, dans le coin opposé)' }
      ]
    },
    choix: ['Le faux bouton fermer', 'Le refus caché dans un lien discret', 'L’urgence fabriquée par un compte à rebours', 'La culpabilisation du refus'],
    bonIndex: 0,
    explication: 'Le gros ✕ bien visible fait partie de la publicité : le toucher ouvre la page du partenaire au lieu de fermer. Le vrai bouton de fermeture est minuscule, ailleurs. Le mécanisme punit le geste de fermeture et transforme votre « non » en visite publicitaire.',
    droit: 'Une interface qui déguise une action en une autre trompe la personne sur le geste qu’elle pose. Documenté et daté, ce type d’écran est exactement la matière d’une plainte à la CAI.'
  },
  {
    id: 'urgence-fabriquee',
    titre: 'L’urgence fabriquée',
    ruse: 'L’urgence fabriquée',
    ecran: {
      appli: 'Voyages Éclair — réservation',
      elements: [
        { type: 'texte', texte: 'Plus que 2 places à ce prix !' },
        { type: 'compte-a-rebours', texte: 'Cette offre expire dans 04:59' },
        { type: 'texte', texte: '14 personnes regardent ce vol en ce moment.' },
        { type: 'bouton', etiquette: 'Réserver maintenant', style: 'principal' }
      ]
    },
    choix: ['La friction asymétrique du parcours de refus', 'L’urgence fabriquée par un compte à rebours', 'Le consentement groupé tout-ou-rien', 'Le faux bouton fermer'],
    bonIndex: 1,
    explication: 'Revenez demain : le compte à rebours sera reparti à 04:59, et il restera toujours « 2 places ». L’urgence est un décor, renouvelé à chaque visite, dont le seul travail est de vous empêcher de comparer, de réfléchir, de revenir plus tard. Le mécanisme ne vend pas un billet : il vend la précipitation.',
    droit: 'Les pratiques commerciales trompeuses — fausse rareté, fausse urgence — relèvent des lois sur la concurrence et la protection du consommateur ; côté consentement, un geste extorqué par une fausse échéance n’est pas un geste libre.'
  },
  {
    id: 'friction-asymetrique',
    titre: 'La friction asymétrique',
    ruse: 'La friction asymétrique',
    ecran: {
      appli: 'Réseau social Boucle — paramètres de confidentialité',
      elements: [
        { type: 'texte', texte: 'Personnalisez votre expérience publicitaire.' },
        { type: 'bouton', etiquette: 'Tout accepter et continuer', style: 'principal' },
        { type: 'bouton', etiquette: 'Personnaliser mes choix', style: 'secondaire' },
        { type: 'texte', texte: 'Le parcours « Personnaliser » compte 14 écrans, 47 interrupteurs et aucun bouton « tout refuser ».' }
      ]
    },
    choix: ['Le consentement pré-coché', 'La double négation qui inverse le geste', 'La friction asymétrique du parcours de refus', 'Le refus caché dans un lien discret'],
    bonIndex: 2,
    explication: 'Accepter coûte un toucher. Refuser coûte quatorze écrans et quarante-sept interrupteurs, sans aucun « tout refuser ». Le mécanisme ne dit jamais non à votre refus : il le facture en temps et en fatigue, jusqu’à ce que la plupart abandonnent en route. C’est le « motel à cafards » : on entre d’un clic, on ne ressort qu’en rampant.',
    droit: 'Refuser aussi facile qu’accepter — le critère de la CAI se mesure en gestes, pas en intentions. Un parcours de refus démesurément plus coûteux que le parcours d’acceptation est une interface truquée, même si chaque interrupteur, pris seul, a l’air honnête.'
  },
  {
    id: 'culpabilisation',
    titre: 'La culpabilisation du refus',
    ruse: 'La culpabilisation du refus',
    ecran: {
      appli: 'Site de recettes Marmite — fenêtre d’abonnement',
      elements: [
        { type: 'texte', texte: 'Recevez nos recettes et économisez 20 % sur votre premier achat !' },
        { type: 'bouton', etiquette: 'Oui, je veux économiser !', style: 'principal' },
        { type: 'lien-discret', etiquette: 'Non, je préfère payer plus cher et rater les recettes' }
      ]
    },
    choix: ['La culpabilisation du refus', 'L’urgence fabriquée par un compte à rebours', 'Le consentement pré-coché', 'Le consentement groupé tout-ou-rien'],
    bonIndex: 0,
    explication: 'Le refus existe, mais il est rédigé comme un aveu : pour dire non, vous devez cliquer « je préfère payer plus cher ». Le mécanisme attache une petite honte au refus et une fierté à l’acceptation. On ne choisit plus selon son besoin ; on choisit l’étiquette qu’on accepte de porter.',
    droit: 'Un choix libre ne se paie pas en honte. La formulation du refus fait partie de l’interface ; quand elle punit, elle oriente — et un consentement orienté par la culpabilité n’est pas le geste libre que la loi décrit.'
  },
  {
    id: 'consentement-groupe',
    titre: 'Le consentement groupé',
    ruse: 'Le consentement groupé tout-ou-rien',
    ecran: {
      appli: 'Application Forme+ — première ouverture',
      elements: [
        { type: 'texte', texte: 'Pour continuer, acceptez l’ensemble : nos conditions d’utilisation, le suivi publicitaire de nos partenaires, et l’analyse de vos données pour améliorer nos produits.' },
        { type: 'bouton', etiquette: 'Tout accepter et continuer', style: 'principal' },
        { type: 'texte', texte: 'Sans acceptation complète, l’application se ferme. Aucun réglage séparé n’est offert.' }
      ]
    },
    choix: ['Le faux bouton fermer', 'La friction asymétrique du parcours de refus', 'La double négation qui inverse le geste', 'Le consentement groupé tout-ou-rien'],
    bonIndex: 3,
    explication: 'Trois choses différentes — utiliser le service, être suivi par des partenaires, nourrir l’analyse de l’entreprise — sont liées en un seul bouton. Vous vouliez l’application ; on vous fait signer le reste avec. Le mécanisme supprime le choix granulaire : c’est tout, ou la porte.',
    droit: 'Le consentement se donne à des fins déterminées, pas en bloc. La loi distingue l’accès au service des fins secondaires comme le marketing ; forcer l’un pour obtenir l’autre, c’est précisément ce que les régulateurs nomment une interface truquée.'
  }
];

/* Évalue une réponse : vrai si le mécanisme nommé est le bon. */
function sophiaInterfacesEvaluer(cas, choixIndex) {
  return !!cas && choixIndex === cas.bonIndex;
}

/* Le score d’une série de réponses { idDuCas: choixIndex } :
 * { bonnes, total, pourcentage }. */
function sophiaInterfacesScore(reponses) {
  var bonnes = 0;
  SOPHIA_INTERFACES_CAS.forEach(function (c) {
    if (reponses && sophiaInterfacesEvaluer(c, reponses[c.id])) bonnes += 1;
  });
  var total = SOPHIA_INTERFACES_CAS.length;
  return { bonnes: bonnes, total: total, pourcentage: total ? Math.round(100 * bonnes / total) : 0 };
}

/* La grille d’observation de la capture guidée : les champs, dans
 * l’ordre où ils se remplissent, avec le geste qui les produit. */
var SOPHIA_INTERFACES_GRILLE = [
  { champ: 'site', etiquette: 'Le site ou l’application', geste: 'Nommez le service et l’adresse exacte de la page (ou le nom de l’application et sa version).' },
  { champ: 'contexte', etiquette: 'Le contexte d’arrivée', geste: 'Notez ce que vous faisiez quand l’interface est apparue : première visite, achat, création de compte, retour après absence…' },
  { champ: 'capture-initiale', etiquette: 'Capture 1 — l’écran tel qu’il apparaît', geste: 'Faites une capture d’écran AVANT de toucher quoi que ce soit. C’est la pièce maîtresse : l’interface dans son état d’arrivée.' },
  { champ: 'libelles', etiquette: 'Les libellés exacts', geste: 'Recopiez mot pour mot le texte des boutons et des liens — surtout celui du refus. La formulation fait partie de la ruse.' },
  { champ: 'cases', etiquette: 'Les cases et leur état d’arrivée', geste: 'Notez chaque case et si elle était déjà cochée avant votre premier geste.' },
  { champ: 'parcours-refus', etiquette: 'Le parcours du refus, compté', geste: 'Refusez, et comptez : combien d’écrans, combien de touchers, combien d’interrupteurs — contre un seul pour accepter. Capturez chaque écran du parcours.' },
  { champ: 'retour', etiquette: 'Le retour en arrière', geste: 'Revenez sur l’écran (nouvelle visite, fenêtre privée) : l’interface est-elle identique ? Le compte à rebours est-il reparti ? La « rareté » est-elle la même ?' },
  { champ: 'ruse', etiquette: 'La ruse que vous nommez', geste: 'Nommez le mécanisme avec les mots de l’entraînement : pré-coché, refus caché, double négation, faux fermer, urgence fabriquée, friction, culpabilisation, groupé.' }
];

/* Compose le détail canonique d’un compte rendu d’observation, pour le
 * journal chaîné : les champs remplis, dans l’ordre de la grille. */
function sophiaInterfacesDetailCompteRendu(saisie) {
  var morceaux = [];
  SOPHIA_INTERFACES_GRILLE.forEach(function (g) {
    var v = saisie && saisie[g.champ] ? String(saisie[g.champ]).replace(/[\r\n|]+/g, ' ').trim() : '';
    if (v) morceaux.push(g.champ + '=' + v);
  });
  return morceaux.join(' | ');
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SOPHIA_INTERFACES_CAS: SOPHIA_INTERFACES_CAS,
    SOPHIA_INTERFACES_GRILLE: SOPHIA_INTERFACES_GRILLE,
    sophiaInterfacesEvaluer: sophiaInterfacesEvaluer,
    sophiaInterfacesScore: sophiaInterfacesScore,
    sophiaInterfacesDetailCompteRendu: sophiaInterfacesDetailCompteRendu
  };
}
