/*!
 * ============================================================================
 * PROJET : SoPHIa — Pièce offerte « Baromètre de la Loi 25 »
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * ----------------------------------------------------------------------------
 * Définition à la source : plan de structuration de la prochaine version
 * (29 novembre 2026, retenus du soir, mandat d'Alex 22 h 08) —
 * « Baromètre de la Loi 25 : classement périodique fondé sur le registre
 * des conditions, adossé au Journal. » Récolte T15 de l'audit des idées
 * du 29 novembre (« Baromètre public de la Loi 25 »), laissée en
 * rétention, puis construction ordonnée le 30 novembre 2026 (10 h 26) :
 * « on ajoute tout — ça devient des options complémentaires ».
 *
 * CE QUE FAIT CE MODULE : il classe les plateformes du Registre des
 * conditions selon ce que leurs documents ÉNONCENT sur les délais —
 * délai énoncé au contrat, délai visé hors contrat (pages d'aide),
 * silence nommé, documents non encore lus — et il compte chaque classe.
 * La matière est celle du module des données des plateformes, alimenté
 * par le Registre des conditions (lecture du 3 novembre 2026, passe 1 :
 * TikTok, Snapchat, Discord, Meta, X ; passe 2 — Google, Apple,
 * Microsoft — annoncée et non encore lue : aucun fait de contrat n'est
 * porté pour elles, et le baromètre le dit).
 *
 * CE QUE LE BAROMÈTRE NE DIT PAS — bornes :
 * - Il classe des DOCUMENTS, pas des pratiques : un silence dans un
 *   contrat ne prouve pas ce qu'une plateforme fait réellement, et un
 *   délai énoncé ne prouve pas qu'il est tenu. Le taux de réponse réel
 *   des plateformes relèvera du journal public des demandes (les reçus
 *   des gens), pas de cette page.
 * - Le délai de référence affiché — 30 jours — est celui de la Loi sur
 *   la protection des renseignements personnels dans le secteur privé
 *   du Québec (demande d'accès ou de rectification), telle que modifiée
 *   par la Loi 25. D'autres régimes portent d'autres délais.
 * - Le classement est PÉRIODIQUE : il vaut pour la lecture du registre
 *   qu'il cite, datée ; chaque nouvelle lecture du registre le refait.
 * Aucun appel réseau : le classement se calcule sur l'appareil, depuis
 * les données du registre embarquées au site.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */
'use strict';

/* Le délai que la loi énonce (secteur privé, Québec) : 30 jours. */
var SOPHIA_BAROMETRE_DELAI_LOI_JOURS = 30;

/* Classe une plateforme du registre selon son délai documenté.
 * Les classes, dans l'ordre de force documentaire :
 * - 'enonce'  : un délai chiffré énoncé au document lu (politique) ;
 * - 'vise'    : un délai « visé » porté hors du contrat (pages d'aide) ;
 * - 'silence' : les documents lus n'énoncent aucun délai — silence nommé ;
 * - 'non-lu'  : documents non encore lus au registre — aucun fait porté. */
function sophiaBarometreClasserPlateforme(p) {
  if (!p || p.exportDelai === null || typeof p.exportDelai === 'undefined') {
    return { id: p ? p.id : null, nom: p ? p.nom : null, classe: 'non-lu', jours: null, texte: 'Documents non encore lus au registre (passe 2 annoncée) — aucun fait de contrat porté.' };
  }
  var texte = p.exportDelai;
  var m30 = texte.match(/dans les (\d+) jours/);
  if (m30) {
    return { id: p.id, nom: p.nom, classe: 'enonce', jours: parseInt(m30[1], 10), texte: texte };
  }
  var mVise = texte.match(/visé (\d+) jours/);
  if (mVise) {
    return { id: p.id, nom: p.nom, classe: 'vise', jours: parseInt(mVise[1], 10), texte: texte };
  }
  return { id: p.id, nom: p.nom, classe: 'silence', jours: null, texte: texte };
}

/* Le baromètre complet : le classement de chaque plateforme et le
 * compte de chaque classe. */
function sophiaBarometreCalculer(plateformes) {
  var lignes = plateformes.map(sophiaBarometreClasserPlateforme);
  var comptes = { enonce: 0, vise: 0, silence: 0, 'non-lu': 0, total: lignes.length };
  lignes.forEach(function (l) { comptes[l.classe] += 1; });
  return { lignes: lignes, comptes: comptes, delaiLoiJours: SOPHIA_BAROMETRE_DELAI_LOI_JOURS };
}

/* L'état d'une demande personnelle face au délai de la loi :
 * jours écoulés depuis l'envoi, jours restants, délai dépassé ou non.
 * Purement arithmétique, depuis les deux dates fournies par la
 * personne ; aucune date n'est inventée. */
function sophiaBarometreEtatDemande(dateEnvoiISO, dateReferenceISO) {
  var envoi = new Date(dateEnvoiISO + 'T00:00:00');
  var ref = dateReferenceISO ? new Date(dateReferenceISO + 'T00:00:00') : new Date();
  if (isNaN(envoi.getTime())) return null;
  var jours = Math.floor((ref.getTime() - envoi.getTime()) / 86400000);
  return {
    joursEcoules: jours,
    joursRestants: SOPHIA_BAROMETRE_DELAI_LOI_JOURS - jours,
    depasse: jours > SOPHIA_BAROMETRE_DELAI_LOI_JOURS,
    echeance: new Date(envoi.getTime() + SOPHIA_BAROMETRE_DELAI_LOI_JOURS * 86400000)
  };
}

if (typeof window !== 'undefined') {
  window.sophiaBarometreClasserPlateforme = sophiaBarometreClasserPlateforme;
  window.sophiaBarometreCalculer = sophiaBarometreCalculer;
  window.sophiaBarometreEtatDemande = sophiaBarometreEtatDemande;
  window.SOPHIA_BAROMETRE_DELAI_LOI_JOURS = SOPHIA_BAROMETRE_DELAI_LOI_JOURS;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    sophiaBarometreClasserPlateforme: sophiaBarometreClasserPlateforme,
    sophiaBarometreCalculer: sophiaBarometreCalculer,
    sophiaBarometreEtatDemande: sophiaBarometreEtatDemande,
    SOPHIA_BAROMETRE_DELAI_LOI_JOURS: SOPHIA_BAROMETRE_DELAI_LOI_JOURS
  };
}
