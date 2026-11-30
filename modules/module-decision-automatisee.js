/*!
 * ============================================================================
 * PROJET : SoPHIa — Outil citoyen « Contester la machine »
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * ----------------------------------------------------------------------------
 * Problème réel : une entreprise rend une décision — refus de crédit, tri
 * de candidature, tarification — fondée exclusivement sur un traitement
 * automatisé, et aucune personne ne peut dire pourquoi. L'article 12.1 de
 * la Loi sur la protection des renseignements personnels dans le secteur
 * privé (LégisQuébec, P-39.1, en vigueur depuis le 22 septembre 2023)
 * donne à la personne le droit d'être informée, de connaître les
 * renseignements utilisés, les raisons ainsi que les principaux facteurs
 * et paramètres ayant mené à la décision, son droit de faire rectifier
 * ces renseignements, et l'occasion de présenter ses observations à un
 * membre du personnel en mesure de réviser la décision.
 *
 * CE QUE FAIT CE MODULE : logique 100 % locale, dans le navigateur.
 * Identifier la décision ; générer la lettre d'information (art. 12.1),
 * au choix la demande de rectification et la présentation d'observations ;
 * sceller la démarche en SHA-256 et remettre un reçu recalculable
 * (MATCH / ÉCART) ; suivre le délai de réponse de 30 jours et, à
 * l'échéance sans réponse satisfaisante, préparer le brouillon de plainte
 * à la Commission d'accès à l'information (CAI).
 *
 * BORNES : l'outil prépare la démarche, il n'est pas un avis juridique.
 * Le site n'envoie rien — la personne envoie elle-même. Aucune donnée
 * n'est transmise ni conservée par le site. L'entreprise doit informer
 * et donner l'occasion d'être entendu ; l'outil ne prétend pas qu'elle
 * doit renverser sa décision. Toujours gratuit : exercice d'un droit.
 * Aucun appel réseau.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 */
'use strict';

var SOPHIA_DECISION_DELAI_REPONSE_JOURS = 30;

var SOPHIA_DECISION_TYPES = ['Crédit', 'Embauche', 'Assurance', 'Prix', 'Autre'];

var SOPHIA_DECISION_MODES = ['Déclarée automatisée par l\u2019entreprise', 'Soupçonnée automatisée', 'Non précisé par l\u2019entreprise'];

/* --- Dates calendaires (AAAA-MM-JJ, minuit UTC) --- */
function sophiaDecisionDate(iso) {
  if (!iso || typeof iso !== 'string') return null;
  var m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  var d = new Date(Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10)));
  return isNaN(d.getTime()) ? null : d;
}
function sophiaDecisionISODate(d) { return d.toISOString().slice(0, 10); }

/* Échéance du délai de réponse : date d'envoi + 30 jours calendaires. */
function sophiaDecisionEcheance(dateEnvoiISO, delaiJours) {
  var d = sophiaDecisionDate(dateEnvoiISO);
  if (!d) return null;
  var delai = typeof delaiJours === 'number' && delaiJours > 0 ? Math.floor(delaiJours) : SOPHIA_DECISION_DELAI_REPONSE_JOURS;
  return sophiaDecisionISODate(new Date(d.getTime() + delai * 86400000));
}

function sophiaDecisionEtat(dossier, maintenantISO) {
  var envoi = sophiaDecisionDate(dossier && dossier.dateEnvoi);
  if (!envoi) return null;
  var delai = SOPHIA_DECISION_DELAI_REPONSE_JOURS;
  var maintenant = sophiaDecisionDate(maintenantISO) || sophiaDecisionDate(sophiaDecisionISODate(new Date()));
  var joursEcoules = Math.round((maintenant.getTime() - envoi.getTime()) / 86400000);
  var depasse = joursEcoules > delai;
  return {
    echeance: sophiaDecisionEcheance(dossier.dateEnvoi, delai),
    joursEcoules: joursEcoules,
    joursRestants: Math.max(0, delai - joursEcoules),
    depasse: depasse,
    joursDepassement: depasse ? joursEcoules - delai : 0,
    delaiJours: delai
  };
}

function sophiaDecisionValider(dossier) {
  var erreurs = [];
  if (!dossier || !String(dossier.entreprise || '').trim()) erreurs.push('entreprise manquante');
  if (!dossier || !sophiaDecisionDate(dossier.dateDecision)) erreurs.push('date de la décision illisible');
  if (!dossier || !String(dossier.type || '').trim()) erreurs.push('type de décision manquant');
  if (!dossier || !String(dossier.nom || '').trim()) erreurs.push('nom de la personne manquant (signature)');
  return erreurs;
}

function propreChamp(v) { return String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').trim(); }

function enteteLettre(dossier) {
  var lignes = [];
  if (dossier.nom) lignes.push(propreChamp(dossier.nom));
  if (dossier.coordonnees) lignes.push(propreChamp(dossier.coordonnees));
  lignes.push('');
  if (dossier.entreprise) lignes.push(propreChamp(dossier.entreprise));
  if (dossier.adresseEntreprise) lignes.push(propreChamp(dossier.adresseEntreprise));
  lignes.push('');
  lignes.push('Date : ' + (dossier.dateEnvoi || '[date d\u2019envoi]'));
  lignes.push('');
  return lignes;
}

/* La lettre d'information — article 12.1. Les trois demandes de la loi,
 * reprises une à une, dans ses termes. */
function sophiaDecisionTexteLettreInformation(dossier) {
  var lignes = enteteLettre(dossier).concat([
    'Objet : demande d\u2019information — décision fondée exclusivement sur un traitement automatisé (article 12.1)',
    '',
    'Madame, Monsieur,',
    '',
    'Le ' + (dossier.dateDecision || '[date de la décision]') + ', votre entreprise a rendu à mon sujet une décision de type « ' + (dossier.type || '[type]') + ' »' + (dossier.mode ? ' — décision ' + String(dossier.mode).toLowerCase() + '' : '') + '.',
    '',
    'Aux termes de l\u2019article 12.1 de la Loi sur la protection des renseignements personnels dans le secteur privé, lorsqu\u2019une décision est fondée exclusivement sur un traitement automatisé de renseignements personnels, l\u2019entreprise doit informer la personne concernée au plus tard au moment de cette décision.',
    '',
    'À ma demande, je vous prie de me communiquer :',
    '',
    '1. les renseignements personnels utilisés pour rendre cette décision ;',
    '',
    '2. les raisons ainsi que les principaux facteurs et paramètres ayant mené à la décision ;',
    '',
    '3. mon droit de faire rectifier ces renseignements.',
    '',
    'Je vous demande également de me donner l\u2019occasion de présenter mes observations à un membre du personnel de votre entreprise en mesure de réviser la décision, comme le prévoit le même article.',
    '',
    'Je vous remercie de donner suite à cette demande dans le délai de 30 jours. À défaut de réponse satisfaisante, je pourrai porter le dossier devant la Commission d\u2019accès à l\u2019information, muni des pièces de la présente démarche.',
    '',
    'Veuillez agréer, Madame, Monsieur, l\u2019expression de mes salutations distinguées.',
    '',
    propreChamp(dossier.nom || '[Votre nom]')
  ]);
  return lignes.join('\n');
}

/* La demande de rectification des renseignements inexacts (au choix). */
function sophiaDecisionTexteRectification(dossier) {
  var lignes = enteteLettre(dossier).concat([
    'Objet : demande de rectification — renseignements personnels utilisés pour une décision automatisée (article 12.1)',
    '',
    'Madame, Monsieur,',
    '',
    'À la suite de la décision du ' + (dossier.dateDecision || '[date de la décision]') + ' (type : ' + (dossier.type || '[type]') + '), et en lien avec le droit de faire rectifier les renseignements que me reconnaît l\u2019article 12.1 de la Loi sur la protection des renseignements personnels dans le secteur privé, je vous demande de rectifier les renseignements personnels inexacts, incomplets ou équivoques utilisés pour rendre cette décision.',
    '',
    'Renseignements à rectifier, tels que je les connais à ce jour :',
    (dossier.detailsRectification ? propreChamp(dossier.detailsRectification) : '[Décrivez ici, un par ligne, le renseignement inexact et la correction demandée.]'),
    '',
    'Je vous demande de procéder à la rectification, de m\u2019en confirmer la réalisation par écrit, et de réviser la décision à la lumière des renseignements rectifiés.',
    '',
    'Veuillez agréer, Madame, Monsieur, l\u2019expression de mes salutations distinguées.',
    '',
    propreChamp(dossier.nom || '[Votre nom]')
  ]);
  return lignes.join('\n');
}

/* La présentation d'observations — adressée à un membre du personnel
 * en mesure de réviser la décision. Gabarit en langage plain. */
function sophiaDecisionTexteObservations(dossier) {
  var lignes = enteteLettre(dossier).concat([
    'Objet : présentation d\u2019observations — à un membre du personnel en mesure de réviser la décision (article 12.1)',
    '',
    'À l\u2019attention d\u2019un membre du personnel en mesure de réviser la décision,',
    '',
    'Madame, Monsieur,',
    '',
    'Je présente mes observations au sujet de la décision du ' + (dossier.dateDecision || '[date de la décision]') + ' (type : ' + (dossier.type || '[type]') + '), rendue à mon sujet par votre entreprise.',
    '',
    'Ce qui est faux : ' + (dossier.obsFaux ? propreChamp(dossier.obsFaux) : '[ce que les renseignements utilisés disent de vous, et qui ne correspond pas aux faits]'),
    '',
    'Ce qui a changé : ' + (dossier.obsChange ? propreChamp(dossier.obsChange) : '[ce qui a changé dans votre situation depuis les renseignements utilisés]'),
    '',
    'Ce qui doit être regardé : ' + (dossier.obsRegarder ? propreChamp(dossier.obsRegarder) : '[les éléments, pièces ou faits que la révision devrait examiner]'),
    '',
    'Je vous demande qu\u2019un membre du personnel en mesure de réviser la décision examine ces observations et me communique le résultat de cette révision.',
    '',
    'Veuillez agréer, Madame, Monsieur, l\u2019expression de mes salutations distinguées.',
    '',
    propreChamp(dossier.nom || '[Votre nom]')
  ]);
  return lignes.join('\n');
}

/* Le texte canonique scellé : c'est cette chaîne exacte qui est hachée. */
function sophiaDecisionTexteCanoniqueDemarche(dossier, lettres) {
  return [
    'outil=decision-automatisee-art-12.1',
    'entreprise=' + propreChamp(dossier.entreprise),
    'type=' + propreChamp(dossier.type),
    'date-decision=' + (dossier.dateDecision || ''),
    'date-envoi=' + (dossier.dateEnvoi || ''),
    'lettres=' + (lettres || []).join('\n---LETTRE---\n')
  ].join('\n');
}

async function sophiaDecisionSha256Hex(texte) {
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
    return [...new Uint8Array(buf)].map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  /* Repli Node (épreuves hors navigateur) — jamais un appel réseau. */
  var nodeCrypto = require('crypto');
  return nodeCrypto.createHash('sha256').update(String(texte), 'utf8').digest('hex');
}

/* Émet le reçu : { texte, sceau } — le sceau est le SHA-256 du texte canonique. */
async function sophiaDecisionEmettreRecu(dossier, lettres, dateEmissionISO) {
  var canonique = sophiaDecisionTexteCanoniqueDemarche(dossier, lettres);
  var sceau = await sophiaDecisionSha256Hex(canonique);
  var etat = sophiaDecisionEtat(dossier);
  var lignes = [
    'REÇU DE DÉMARCHE — Contester la machine (article 12.1)',
    'Émis le : ' + (dateEmissionISO || sophiaDecisionISODate(new Date())),
    'Entreprise : ' + propreChamp(dossier.entreprise),
    'Type de décision : ' + propreChamp(dossier.type),
    'Date de la décision : ' + (dossier.dateDecision || ''),
    'Date d\u2019envoi de la demande : ' + (dossier.dateEnvoi || ''),
    'Échéance du délai de réponse (30 jours) : ' + (etat ? etat.echeance : ''),
    'Lettres générées : ' + (lettres ? lettres.length : 0),
    'Sceau SHA-256 de la démarche : ' + sceau,
    '',
    'Ce reçu atteste la démarche telle que préparée sur l\u2019appareil de la personne. Il se revérifie : recalculez le SHA-256 du texte canonique de la démarche — concordance = MATCH, tout écart = ÉCART. Ce reçu n\u2019est pas un avis juridique et ne prouve pas la réception par l\u2019entreprise : gardez votre preuve d\u2019envoi avec lui.'
  ];
  return { texte: lignes.join('\n'), sceau: sceau, canonique: canonique, echeance: etat ? etat.echeance : null };
}

/* Revérifie un reçu : recalcule le sceau depuis le texte canonique fourni. */
async function sophiaDecisionVerifierRecu(canonique, sceauAttendu) {
  var recalcule = await sophiaDecisionSha256Hex(canonique);
  return recalcule === String(sceauAttendu || '').trim().toLowerCase() ? 'MATCH' : 'ÉCART';
}

/* Le brouillon de plainte à la CAI — préparé à l'échéance, pièces listées. */
function sophiaDecisionTextePlainteCAI(dossier, etat, sceau) {
  var e = etat || sophiaDecisionEtat(dossier);
  var lignes = [
    'BROUILLON — Plainte à la Commission d\u2019accès à l\u2019information (CAI)',
    '(À relire, compléter et déposer par la personne elle-même — ce brouillon n\u2019est pas un avis juridique.)',
    '',
    'Plaignante ou plaignant : ' + propreChamp(dossier.nom || '[Votre nom]'),
    (dossier.coordonnees ? 'Coordonnées : ' + propreChamp(dossier.coordonnees) : ''),
    '',
    'Entreprise visée : ' + propreChamp(dossier.entreprise || '[entreprise]'),
    (dossier.adresseEntreprise ? 'Adresse de correspondance : ' + propreChamp(dossier.adresseEntreprise) : ''),
    '',
    'Faits :',
    '- Le ' + (dossier.dateDecision || '[date]') + ', l\u2019entreprise a rendu à mon sujet une décision de type « ' + (dossier.type || '[type]') + ' » que je crois fondée exclusivement sur un traitement automatisé de mes renseignements personnels.',
    '- Le ' + (dossier.dateEnvoi || '[date d\u2019envoi]') + ', je lui ai adressé la demande d\u2019information prévue à l\u2019article 12.1 de la Loi sur la protection des renseignements personnels dans le secteur privé : les renseignements personnels utilisés, les raisons ainsi que les principaux facteurs et paramètres ayant mené à la décision, et mon droit de faire rectifier ces renseignements, avec l\u2019occasion de présenter mes observations à un membre du personnel en mesure de réviser la décision.',
    '- Le délai de réponse de 30 jours a pris fin le ' + (e ? e.echeance : '[échéance]') + ', sans réponse satisfaisante à ce jour.',
    '',
    'Demande : je demande à la Commission d\u2019examiner la conduite de l\u2019entreprise au regard de l\u2019article 12.1 et de faire les recommandations qui s\u2019imposent.',
    '',
    'Pièces jointes :',
    '1. La lettre d\u2019information (article 12.1) envoyée à l\u2019entreprise ;',
    '2. Le cas échéant, la demande de rectification et la présentation d\u2019observations ;',
    '3. Le reçu scellé de la démarche' + (sceau ? ' (sceau SHA-256 : ' + sceau + ')' : '') + ' ;',
    '4. La preuve d\u2019envoi de la demande (accusé, reçu postal ou copie du courriel) ;',
    '5. Toute réponse reçue de l\u2019entreprise, ou la mention qu\u2019aucune réponse n\u2019a été reçue à l\u2019échéance.',
    '',
    'Signature : ' + propreChamp(dossier.nom || '[Votre nom]'),
    'Date : [date du dépôt]'
  ];
  return lignes.join('\n');
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SOPHIA_DECISION_DELAI_REPONSE_JOURS: SOPHIA_DECISION_DELAI_REPONSE_JOURS,
    SOPHIA_DECISION_TYPES: SOPHIA_DECISION_TYPES,
    SOPHIA_DECISION_MODES: SOPHIA_DECISION_MODES,
    sophiaDecisionDate: sophiaDecisionDate,
    sophiaDecisionEcheance: sophiaDecisionEcheance,
    sophiaDecisionEtat: sophiaDecisionEtat,
    sophiaDecisionValider: sophiaDecisionValider,
    sophiaDecisionTexteLettreInformation: sophiaDecisionTexteLettreInformation,
    sophiaDecisionTexteRectification: sophiaDecisionTexteRectification,
    sophiaDecisionTexteObservations: sophiaDecisionTexteObservations,
    sophiaDecisionTexteCanoniqueDemarche: sophiaDecisionTexteCanoniqueDemarche,
    sophiaDecisionSha256Hex: sophiaDecisionSha256Hex,
    sophiaDecisionEmettreRecu: sophiaDecisionEmettreRecu,
    sophiaDecisionVerifierRecu: sophiaDecisionVerifierRecu,
    sophiaDecisionTextePlainteCAI: sophiaDecisionTextePlainteCAI
  };
}
