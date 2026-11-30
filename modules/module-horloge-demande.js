/*!
 * ============================================================================
 * PROJET : SoPHIa — Outil citoyen « Horloge de demande »
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * ----------------------------------------------------------------------------
 * Problème réel : la loi donne 30 jours pour répondre à une demande
 * d’accès ou de rectification (secteur privé, Québec, loi telle que
 * modifiée par la Loi 25) — et le dépassement se fait EN SILENCE : la
 * personne n’a ni compte à rebours, ni trace, ni pièce. Construction
 * ordonnée le 30 novembre 2026 (11 h 10, idée de SoPHIa ; 11 h 14 :
 * « on les retient toutes »).
 *
 * CE QUE FAIT CE MODULE : il tient le dossier d’une demande (organisation,
 * type, date d’envoi), calcule l’échéance légale (envoi + 30 jours) et
 * l’état réel (jours écoulés, jours restants, dépassement), compose la
 * relance écrite à envoyer à l’échéance, et — le délai dépassé — émet le
 * REÇU DE DÉPASSEMENT : une entrée du journal chaîné local
 * (module-journal-chaine), scellée SHA-256, revérifiable MATCH/ÉCART.
 * Le reçu est la pièce : il date l’envoi, l’échéance et le silence.
 *
 * PLACE DANS L’ENSEMBLE : le générateur de demandes compose la demande
 * (agir-sur-mes-donnees.html) ; le Baromètre de la Loi 25 affiche ce que
 * les documents des plateformes énoncent sur les délais ; l’Horloge suit
 * VOTRE demande, jour par jour, et produit la pièce quand le délai tombe.
 *
 * BORNES : le délai de référence est celui d’un régime — 30 jours,
 * secteur privé du Québec, accès ou rectification. Un organisme public
 * ou une entreprise de compétence fédérale peut relever d’un autre délai :
 * l’outil le dit et laisse le délai se régler. Les dossiers vivent sur
 * l’appareil, exportables ; rien n’est transmis. Pas un avis juridique.
 * Aucun appel réseau.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d’Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */
'use strict';

/* Le délai de la loi (secteur privé, Québec — accès et rectification). */
var SOPHIA_HORLOGE_DELAI_DEFAUT_JOURS = 30;

var SOPHIA_HORLOGE_TYPES = ['Accès à mes renseignements', 'Rectification', 'Suppression / désindexation', 'Portabilité / export', 'Autre demande de droits'];

/* Lit une date « AAAA-MM-JJ » en minuit UTC — le calcul est un calcul de
 * dates calendaires, jamais d’heures. Retourne null si illisible. */
function sophiaHorlogeDate(iso) {
  if (!iso || typeof iso !== 'string') return null;
  var m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  var d = new Date(Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10)));
  return isNaN(d.getTime()) ? null : d;
}

function sophiaHorlogeISODate(d) {
  return d.toISOString().slice(0, 10);
}

/* L’échéance : la date d’envoi + le délai, en jours calendaires. */
function sophiaHorlogeEcheance(dateEnvoiISO, delaiJours) {
  var d = sophiaHorlogeDate(dateEnvoiISO);
  if (!d) return null;
  var delai = typeof delaiJours === 'number' && delaiJours > 0 ? Math.floor(delaiJours) : SOPHIA_HORLOGE_DELAI_DEFAUT_JOURS;
  return sophiaHorlogeISODate(new Date(d.getTime() + delai * 86400000));
}

/* L’état d’un dossier à une date donnée (par défaut, aujourd’hui) :
 * { echeance, joursEcoules, joursRestants, depasse, joursDepassement }. */
function sophiaHorlogeEtat(dossier, maintenantISO) {
  var envoi = sophiaHorlogeDate(dossier && dossier.dateEnvoi);
  if (!envoi) return null;
  var echeance = sophiaHorlogeEcheance(dossier.dateEnvoi, dossier.delaiJours);
  var maintenant = sophiaHorlogeDate(maintenantISO) || sophiaHorlogeDate(sophiaHorlogeISODate(new Date()));
  var joursEcoules = Math.round((maintenant.getTime() - envoi.getTime()) / 86400000);
  var delai = typeof dossier.delaiJours === 'number' && dossier.delaiJours > 0 ? Math.floor(dossier.delaiJours) : SOPHIA_HORLOGE_DELAI_DEFAUT_JOURS;
  var depasse = joursEcoules > delai;
  return {
    echeance: echeance,
    joursEcoules: joursEcoules,
    joursRestants: Math.max(0, delai - joursEcoules),
    depasse: depasse,
    joursDepassement: depasse ? joursEcoules - delai : 0,
    delaiJours: delai
  };
}

/* Validation d’un dossier avant versement : la liste des manques. */
function sophiaHorlogeValider(dossier) {
  var erreurs = [];
  if (!dossier || !dossier.organisation || !String(dossier.organisation).trim()) erreurs.push('organisation manquante');
  if (!dossier || !dossier.type || !String(dossier.type).trim()) erreurs.push('type de demande manquant');
  if (!dossier || !sophiaHorlogeDate(dossier.dateEnvoi)) erreurs.push('date d’envoi illisible');
  return erreurs;
}

/* La relance écrite, composée au mot près depuis le dossier et son état —
 * à envoyer quand l’échéance tombe (ou dès le dépassement). */
function sophiaHorlogeTexteRelance(dossier, etat) {
  var e = etat || sophiaHorlogeEtat(dossier);
  if (!e) return null;
  var lignes = [
    'À l’attention du responsable de la protection des renseignements personnels,',
    '',
    'Objet : relance — demande du ' + dossier.dateEnvoi + ' restée sans réponse',
    '',
    'Le ' + dossier.dateEnvoi + ', je vous ai adressé une demande de type « ' + dossier.type + ' » concernant mes renseignements personnels.',
    '',
    'Le délai de réponse de ' + e.delaiJours + ' jours prévu par la loi applicable a pris fin le ' + e.echeance + '. À ce jour, je n’ai reçu ni la réponse, ni un avis de prolongation motivé.',
    '',
    'Je vous demande de donner suite à ma demande sans délai. À défaut de réponse, je porterai le dossier devant la Commission d’accès à l’information, muni du reçu daté de l’envoi et du dépassement, émis et scellé le jour de l’échéance.',
    '',
    'Je conserve l’ensemble des pièces : la demande, sa preuve d’envoi et le présent suivi.',
    '',
    '[Votre nom]',
    '[Votre adresse ou courriel de réponse]',
    '[Date]'
  ];
  return lignes.join('\n');
}

/* Le détail canonique du reçu de dépassement, pour le journal chaîné :
 * c’est cette chaîne exacte qui est scellée. */
function sophiaHorlogeDetailRecu(dossier, etat, dateEmissionISO) {
  return [
    'organisation=' + String(dossier.organisation || '').replace(/[\r\n|]+/g, ' '),
    'type=' + String(dossier.type || '').replace(/[\r\n|]+/g, ' '),
    'envoi=' + dossier.dateEnvoi,
    'echeance=' + etat.echeance,
    'jours-depassement=' + etat.joursDepassement,
    'emis=' + dateEmissionISO
  ].join(' | ');
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SOPHIA_HORLOGE_DELAI_DEFAUT_JOURS: SOPHIA_HORLOGE_DELAI_DEFAUT_JOURS,
    SOPHIA_HORLOGE_TYPES: SOPHIA_HORLOGE_TYPES,
    sophiaHorlogeDate: sophiaHorlogeDate,
    sophiaHorlogeEcheance: sophiaHorlogeEcheance,
    sophiaHorlogeEtat: sophiaHorlogeEtat,
    sophiaHorlogeValider: sophiaHorlogeValider,
    sophiaHorlogeTexteRelance: sophiaHorlogeTexteRelance,
    sophiaHorlogeDetailRecu: sophiaHorlogeDetailRecu
  };
}
