/*!
 * ============================================================================
 * PROJET : SoPHIa — Option complémentaire « Horloge Cosmique »
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * ----------------------------------------------------------------------------
 * OPTION COMPLÉMENTAIRE — désactivée par défaut.
 * Source : série de l'IA de Google Recherche, texte 24 (29 novembre 2026,
 * 22 h 02) — « Horloge Cosmique (paramètres astronomiques — pulsars,
 * éphémérides — fusionnés au SHA-256) » ; tri et bornes consignés dans la
 * fiche de tri de la série (goal dossier IA). Convergence nommée au tri :
 * l'heure sidérale d'Alex — la triangulation du temps qu'il pratique
 * (heure civile, heure avancée, temps sidéral local à Sainte-Martine),
 * inscrite dans sa méthode depuis octobre 2026, avant la série.
 * Construction ordonnée le 30 novembre 2026 (10 h 26) : « on ajoute tout —
 * ça devient des options complémentaires […] c'est la personne qui va
 * savoir c'est quoi son besoin ».
 *
 * CE QUE FAIT CE MODULE : il calcule, pour un instant donné, les
 * coordonnées temporelles et célestes de cet instant (jour julien, temps
 * sidéral local à l'ancrage, longitude écliptique approximative du
 * Soleil, âge et illumination approximatifs de la Lune), il les assemble
 * en un « bloc cosmique » canonique, et il peut ACCOMPAGNER un sceau de
 * ce bloc et de son empreinte propre.
 *
 * CE QU'IL NE FAIT PAS — bornes écrites au tri et tenues ici :
 * - Le sceau de base ne change pas : sceau = SHA-256(prev + texte),
 *   toujours, option activée ou non. L'option AJOUTE une couche
 *   d'affichage et d'ancrage ; elle ne modifie pas la formule.
 * - L'état du ciel se CALCULE pour toute date, passée ou future :
 *   le bloc cosmique accompagne le sceau, il ne le DATE pas. Seuls la
 *   réception par autrui et l'ancrage externe (RFC 3161, OpenTimestamps)
 *   datent. Aucune phrase de ce module ne doit laisser croire le
 *   contraire.
 * - Les positions sont APPROXIMATIVES (formules simplifiées : Soleil à
 *   une fraction de degré, âge lunaire au jour près environ). Ce ne sont
 *   pas des éphémérides d'observatoire.
 * - Les pulsars du texte 24 ne sont pas calculés ici : leur chronométrie
 *   appartient aux observatoires et à leurs catalogues ; ce module ne
 *   simule pas ce qu'il ne peut pas calculer honnêtement.
 * Aucun appel réseau : tout est calculé sur l'appareil.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */
'use strict';

/* Longitude de l'ancrage — Sainte-Martine, Québec (celle de la bande
 * d'ancrage de toutes les pages du site). */
var SOPHIA_COSMOS_LONGITUDE = -73.7977;
var SOPHIA_COSMOS_LATITUDE = 45.2532;

/* Période synodique moyenne de la Lune, en jours. */
var SOPHIA_LUNE_SYNODIQUE = 29.530588853;
/* Nouvelle lune de référence : 6 janvier 2000, 18 h 14 UTC (JD 2451550.09765). */
var SOPHIA_LUNE_REFERENCE_JD = 2451550.09765;

function sophiaCosmosJourJulien(date) {
  return date.getTime() / 86400000 + 2440587.5;
}

function sophiaCosmosNormaliser360(x) {
  return ((x % 360) + 360) % 360;
}

/* Temps sidéral — même formule que la bande d'ancrage du site
 * (GMST par le jour julien, puis temps sidéral local par la longitude). */
function sophiaCosmosSideral(date, longitude) {
  var JD = sophiaCosmosJourJulien(date);
  var T = (JD - 2451545.0) / 36525;
  var gmst = 280.46061837 + 360.98564736629 * (JD - 2451545.0) + 0.000387933 * T * T - (T * T * T) / 38710000;
  gmst = sophiaCosmosNormaliser360(gmst);
  var lst = sophiaCosmosNormaliser360(gmst + longitude);
  return { gmstDegres: gmst, lstDegres: lst };
}

function sophiaCosmosDegresEnHeures(degres) {
  var h = degres / 15;
  var hh = Math.floor(h);
  var mm = Math.floor((h - hh) * 60);
  var ss = Math.floor(((h - hh) * 60 - mm) * 60);
  function pad(n) { return String(n).padStart(2, '0'); }
  return pad(hh) + ' h ' + pad(mm) + ' min ' + pad(ss) + ' s';
}

/* Longitude écliptique approximative du Soleil (formule simplifiée :
 * longitude moyenne + anomalie ; précision de l'ordre de 0,1 degré). */
function sophiaCosmosSoleilLongitude(date) {
  var n = sophiaCosmosJourJulien(date) - 2451545.0;
  var L = sophiaCosmosNormaliser360(280.460 + 0.9856474 * n);
  var g = sophiaCosmosNormaliser360(357.528 + 0.9856003 * n) * Math.PI / 180;
  var lambda = L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g);
  return sophiaCosmosNormaliser360(lambda);
}

/* Âge de la Lune (jours depuis la nouvelle lune de référence, modulo la
 * période synodique) et fraction illuminée approximative. */
function sophiaCosmosLune(date) {
  var JD = sophiaCosmosJourJulien(date);
  var age = (JD - SOPHIA_LUNE_REFERENCE_JD) % SOPHIA_LUNE_SYNODIQUE;
  if (age < 0) age += SOPHIA_LUNE_SYNODIQUE;
  var phase = age / SOPHIA_LUNE_SYNODIQUE;
  var illumination = (1 - Math.cos(2 * Math.PI * phase)) / 2;
  return { ageJours: age, phase: phase, illumination: illumination };
}

/* Les coordonnées cosmiques d'un instant, à l'ancrage du site. */
function sophiaCosmosCoordonnees(date, longitude) {
  var lon = (typeof longitude === 'number') ? longitude : SOPHIA_COSMOS_LONGITUDE;
  var sid = sophiaCosmosSideral(date, lon);
  var lune = sophiaCosmosLune(date);
  return {
    instantISO: date.toISOString(),
    jourJulien: sophiaCosmosJourJulien(date),
    gmstDegres: sid.gmstDegres,
    lstDegres: sid.lstDegres,
    lstTexte: sophiaCosmosDegresEnHeures(sid.lstDegres),
    longitudeAncrage: lon,
    soleilLongitude: sophiaCosmosSoleilLongitude(date),
    luneAgeJours: lune.ageJours,
    luneIllumination: lune.illumination
  };
}

/* Le bloc cosmique canonique : une ligne par coordonnée, format fixe —
 * le même instant redonne le même bloc, caractère pour caractère. */
function sophiaCosmosBlocCanonique(coords) {
  function f6(x) { return x.toFixed(6); }
  function f4(x) { return x.toFixed(4); }
  return [
    'HORLOGE COSMIQUE — bloc d’accompagnement (ne date pas le sceau)',
    'instant (UTC) : ' + coords.instantISO,
    'jour julien : ' + f6(coords.jourJulien),
    'temps sidéral moyen de Greenwich : ' + f4(coords.gmstDegres) + '°',
    'temps sidéral local (ancrage ' + f4(coords.longitudeAncrage) + '°) : ' + coords.lstTexte + ' (' + f4(coords.lstDegres) + '°)',
    'longitude écliptique approximative du Soleil : ' + f4(coords.soleilLongitude) + '°',
    'âge approximatif de la Lune : ' + coords.luneAgeJours.toFixed(2) + ' jours',
    'illumination approximative de la Lune : ' + Math.round(coords.luneIllumination * 100) + ' %'
  ].join('\n');
}

async function sophiaCosmosEmpreinte(texte) {
  var cryptoObj = (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.subtle) ? globalThis.crypto : null;
  if (!cryptoObj) throw new Error('WebCrypto indisponible dans cet environnement.');
  var tampon = await cryptoObj.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return Array.from(new Uint8Array(tampon)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
}

/* Le scellement, avec ou sans l'option.
 * - Le sceau est TOUJOURS SHA-256(prev + texte) : la formule d'Alex,
 *   intacte, que l'option soit activée ou non.
 * - Si l'option est activée, le résultat porte EN PLUS le bloc cosmique
 *   de l'instant du scellement et l'empreinte de ce bloc : une couche
 *   d'affichage et d'ancrage, jamais un ingrédient du sceau. */
async function sophiaHorlogeSceller(prev, texte, optionActivee, date) {
  var instant = date || new Date();
  var sceau = await sophiaCosmosEmpreinte(prev + texte);
  var resultat = { sceau: sceau, blocCosmique: null, empreinteCosmos: null, coordonnees: null };
  if (optionActivee) {
    var coords = sophiaCosmosCoordonnees(instant);
    resultat.coordonnees = coords;
    resultat.blocCosmique = sophiaCosmosBlocCanonique(coords);
    resultat.empreinteCosmos = await sophiaCosmosEmpreinte(resultat.blocCosmique);
  }
  return resultat;
}

if (typeof window !== 'undefined') {
  window.sophiaCosmosCoordonnees = sophiaCosmosCoordonnees;
  window.sophiaCosmosBlocCanonique = sophiaCosmosBlocCanonique;
  window.sophiaHorlogeSceller = sophiaHorlogeSceller;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    sophiaCosmosJourJulien: sophiaCosmosJourJulien,
    sophiaCosmosSideral: sophiaCosmosSideral,
    sophiaCosmosSoleilLongitude: sophiaCosmosSoleilLongitude,
    sophiaCosmosLune: sophiaCosmosLune,
    sophiaCosmosCoordonnees: sophiaCosmosCoordonnees,
    sophiaCosmosBlocCanonique: sophiaCosmosBlocCanonique,
    sophiaCosmosEmpreinte: sophiaCosmosEmpreinte,
    sophiaHorlogeSceller: sophiaHorlogeSceller
  };
}
