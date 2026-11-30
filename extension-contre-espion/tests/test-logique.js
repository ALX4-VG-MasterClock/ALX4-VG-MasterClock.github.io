/* Épreuves node de l'Espion inverse — logique d'appariement, tiers,
 * journal chaîné, mémoire des visites et alarme (A), règles debout (B),
 * pièce lisible (C). Aucun réseau. Usage : node tests/test-logique.js */
'use strict';
const fs = require('fs');
const path = require('path');
const CE = require(path.join(__dirname, '..', 'lib', 'logique.js'));
const base = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'trackers.json'), 'utf8'));
const PISTEURS = base.pisteurs;

let passes = 0, echecs = 0;
function verifie(nom, condition, detail) {
  if (condition) { passes++; console.log('PASS  ' + nom); }
  else { echecs++; console.log('FAIL  ' + nom + (detail ? ' — ' + detail : '')); }
}

(async function () {
  /* ---------- Base ---------- */
  verifie('base : au moins 20 pisteurs documentés', PISTEURS.length >= 20, String(PISTEURS.length));
  verifie('base : chaque entrée a entreprise, catégorie, but, geste',
    PISTEURS.every(p => p.entreprise && p.categorie && p.but && p.geste && p.geste.texte && p.domaines.length));

  /* ---------- Appariement et tiers : 7 requêtes simulées ---------- */
  const page = 'https://exemple-journal.ca/article/123';
  const t0 = '2026-11-30T16:00:00.000Z';
  const observations = [
    { url: 'https://www.google-analytics.com/g/collect?v=2', horodatage: t0 },
    { url: 'https://connect.facebook.net/en_US/fbevents.js', horodatage: t0 },
    { url: 'https://www.clarity.ms/tag/abc123', horodatage: t0 },
    { url: 'https://static.hotjar.com/c/hotjar-123.js', horodatage: t0 },
    { url: 'https://pisteur-inconnu.example.net/pixel.gif', horodatage: t0 },
    { url: 'https://exemple-journal.ca/style.css', horodatage: t0 },          // première partie
    { url: 'https://cdn.exemple-journal.ca/app.js', horodatage: t0 }           // sous-domaine, première partie
  ];
  const rapport = CE.construireRapport(page, observations, PISTEURS, {});
  const parHote = {};
  rapport.destinataires.forEach(d => { parHote[d.hote] = d; });

  verifie('tiers : la page elle-même et ses sous-domaines sont exclus',
    !parHote['exemple-journal.ca'] && !parHote['cdn.exemple-journal.ca']);
  verifie('tiers : 5 destinataires tiers retenus', rapport.destinataires.length === 5, String(rapport.destinataires.length));
  verifie('appariement : Google Analytics identifié',
    parHote['www.google-analytics.com'] && parHote['www.google-analytics.com'].pisteur.nom === 'Google Analytics');
  verifie('appariement : Meta Pixel identifié',
    parHote['connect.facebook.net'] && parHote['connect.facebook.net'].pisteur.entreprise.indexOf('Meta') === 0);
  verifie('appariement : Microsoft Clarity identifié',
    parHote['www.clarity.ms'] && parHote['www.clarity.ms'].pisteur.nom === 'Microsoft Clarity');
  verifie('appariement : Hotjar identifié (sous-domaine)',
    parHote['static.hotjar.com'] && parHote['static.hotjar.com'].pisteur.nom === 'Hotjar');
  verifie('inconnu : rapporté comme tiers non identifié, jamais nommé',
    parHote['pisteur-inconnu.example.net'] && parHote['pisteur-inconnu.example.net'].pisteur === null);
  verifie('rapport : 4 identifiés, 1 non identifié', rapport.identifies === 4 && rapport.nonIdentifies === 1);
  verifie('geste : Google Analytics porte le lien officiel de désactivation',
    parHote['www.google-analytics.com'].pisteur.geste.type === 'lien' &&
    parHote['www.google-analytics.com'].pisteur.geste.url.indexOf('google.com') !== -1);

  /* ---------- Journal chaîné ---------- */
  let journal = [];
  let prev = CE.PREV_GENESE;
  const e1 = await CE.scellerEntree({
    seq: 0, type: 'visite', horodatage: t0, site: page,
    destinataires: rapport.destinataires.map(d => ({
      hote: d.hote, nom: d.pisteur ? d.pisteur.nom : null,
      entreprise: d.pisteur ? d.pisteur.entreprise : null,
      categorie: d.pisteur ? d.pisteur.categorie : null, requetes: d.requetes
    }))
  }, prev);
  journal.push(e1); prev = e1.sceau;
  const e2 = await CE.scellerEntree({
    seq: 1, type: 'visite', horodatage: '2026-11-30T17:00:00.000Z',
    site: 'https://autre-site.ca/', destinataires: []
  }, prev);
  journal.push(e2); prev = e2.sceau;

  const v1 = await CE.verifierJournal(journal);
  verifie('journal : vérification MATCH sur 2 entrées', v1.resultat === 'MATCH' && v1.entrees === 2, JSON.stringify(v1));

  const journalAltere = JSON.parse(JSON.stringify(journal));
  journalAltere[0].destinataires[0].requetes = 999;
  const v2 = await CE.verifierJournal(journalAltere);
  verifie('journal : ÉCART après altération d\'une entrée', v2.resultat === 'ÉCART' && v2.index === 0, JSON.stringify(v2));

  /* ---------- A. Mémoire des visites et alarme de changement ---------- */
  const destV1 = [
    { hote: 'www.google-analytics.com', nom: 'Google Analytics', entreprise: 'Google (Alphabet)', categorie: "Mesure d'audience" },
    { hote: 'connect.facebook.net', nom: 'Meta Pixel', entreprise: 'Meta (Facebook, Instagram)', categorie: 'Publicité et médias sociaux' }
  ];
  const a1 = CE.analyserVisite('exemple-journal.ca', destV1, {}, '2026-11-29T10:00:00.000Z');
  verifie('A : première visite = base posée, aucune alarme', a1.siteConnu === false && a1.nouveaux.length === 0);
  verifie('A : mémoire contient le site et ses 2 destinataires',
    a1.memoire['exemple-journal.ca'] && Object.keys(a1.memoire['exemple-journal.ca'].destinataires).length === 2);

  const destV2 = destV1.concat([
    { hote: 'www.clarity.ms', nom: 'Microsoft Clarity', entreprise: 'Microsoft', categorie: 'Relecture de session' }
  ]);
  const a2 = CE.analyserVisite('exemple-journal.ca', destV2, a1.memoire, '2026-11-30T10:00:00.000Z');
  verifie('A : visite 2 — site connu', a2.siteConnu === true);
  verifie('A : visite 2 — le nouveau destinataire est détecté (Clarity)',
    a2.nouveaux.length === 1 && a2.nouveaux[0].hote === 'www.clarity.ms', JSON.stringify(a2.nouveaux));
  verifie('A : visite 2 — les anciens ne sont pas signalés comme nouveaux',
    !a2.nouveaux.some(d => d.hote === 'www.google-analytics.com'));
  verifie('A : mémoire mise à jour (3 destinataires, 2 visites)',
    Object.keys(a2.memoire['exemple-journal.ca'].destinataires).length === 3 &&
    a2.memoire['exemple-journal.ca'].visites === 2);

  const a3 = CE.analyserVisite('exemple-journal.ca', destV2, a2.memoire, '2026-11-30T12:00:00.000Z');
  verifie('A : visite 3 sans changement — aucun nouveau', a3.nouveaux.length === 0);

  // L'événement « changement » versé au journal, chaîne toujours valide.
  const e3 = await CE.scellerEntree({
    seq: 2, type: 'changement', horodatage: '2026-11-30T10:00:05.000Z', site: page,
    detail: 'Nouveau(x) destinataire(s) sur un site déjà visité : www.clarity.ms.',
    destinataires: a2.nouveaux.map(d => ({ hote: d.hote, nom: d.nom, entreprise: d.entreprise, categorie: d.categorie, requetes: 0 }))
  }, prev);
  journal.push(e3); prev = e3.sceau;
  const v3 = await CE.verifierJournal(journal);
  verifie('A : entrée « changement » scellée, journal toujours MATCH', v3.resultat === 'MATCH' && v3.entrees === 3);

  /* ---------- B. Règles debout ---------- */
  const ga = CE.apparierPisteur('www.google-analytics.com', PISTEURS);
  const dbl = CE.apparierPisteur('stats.g.doubleclick.net', PISTEURS);
  const meta = CE.apparierPisteur('connect.facebook.net', PISTEURS);
  const clarity = CE.apparierPisteur('www.clarity.ms', PISTEURS);
  verifie('B : familles — publicité / mesure / sociaux / relecture',
    CE.familleDe(dbl.categorie) === 'publicite' && CE.familleDe(ga.categorie) === 'mesure' &&
    CE.familleDe(meta.categorie) === 'sociaux' && CE.familleDe(clarity.categorie) === 'relecture');

  const regles = Object.assign({}, CE.REGLES_DEFAUT, { publicite: 'bloquer', sociaux: 'demander' });
  verifie('B : règle « publicité = bloquer » appliquée à un événement simulé (DoubleClick)',
    CE.decisionPour(dbl, regles) === 'bloquer');
  verifie('B : règle « sociaux = demander » — Meta signalé, non bloqué',
    CE.decisionPour(meta, regles) === 'demander');
  verifie('B : sans règle sur la famille, on observe (GA, Clarity)',
    CE.decisionPour(ga, regles) === 'observer' && CE.decisionPour(clarity, regles) === 'observer');
  verifie('B : par défaut, tout est « observer » — l\'espion n\'agit pas sans règle',
    CE.decisionPour(dbl, CE.REGLES_DEFAUT) === 'observer' && CE.decisionPour(meta, null) === 'observer');

  // L'action prise par la règle est versée au journal.
  const e4 = await CE.scellerEntree({
    seq: 3, type: 'regle', horodatage: '2026-11-30T10:01:00.000Z', site: page,
    detail: 'Règle debout « Publicité : bloquer » appliquée à Google Ads / DoubleClick, observé sur cette page.',
    destinataires: [{ hote: 'doubleclick.net', nom: dbl.nom, entreprise: dbl.entreprise, categorie: dbl.categorie, requetes: 0 }]
  }, prev);
  journal.push(e4); prev = e4.sceau;
  const v4 = await CE.verifierJournal(journal);
  verifie('B : entrée « regle » scellée, journal toujours MATCH', v4.resultat === 'MATCH' && v4.entrees === 4);

  /* ---------- C. Le reçu qui témoigne : la pièce ---------- */
  const verifFinale = await CE.verifierJournal(journal);
  const piece = CE.genererPiece(journal, regles, verifFinale, '2026-11-30 11 h 30');
  verifie('C : pièce générée, mentionne la vérification MATCH', piece.indexOf('MATCH') !== -1);
  verifie('C : pièce nomme le site et les destinataires datés',
    piece.indexOf('exemple-journal.ca') !== -1 && piece.indexOf('connect.facebook.net') !== -1);
  verifie('C : pièce fait ressortir le changement détecté',
    piece.indexOf('CHANGEMENT DÉTECTÉ') !== -1 && piece.indexOf('www.clarity.ms') !== -1);
  verifie('C : pièce fait ressortir l\'action de la règle',
    piece.indexOf('ACTION D\'UNE RÈGLE DEBOUT') !== -1);
  verifie('C : pièce — section des écarts présente ; aucun écart attendu ici (aucun destinataire de visite en famille « bloquer »)',
    piece.indexOf('ÉCARTS RELEVÉS') !== -1 && piece.indexOf('Aucun écart relevé') !== -1);
  verifie('C : pièce sans qualification juridique, bornes dites',
    piece.indexOf('ne constitue ni un avis ni une qualification juridique') !== -1 &&
    piece.indexOf('jamais le contenu des pages') !== -1);

  // Cas positif d'écart : une visite où DoubleClick a été observé, règle publicité = bloquer.
  const journalEcart = [await CE.scellerEntree({
    seq: 0, type: 'visite', horodatage: t0, site: page,
    destinataires: [{ hote: 'stats.g.doubleclick.net', nom: dbl.nom, entreprise: dbl.entreprise, categorie: dbl.categorie, requetes: 3 }]
  }, CE.PREV_GENESE)];
  const pieceEcart = CE.genererPiece(journalEcart, regles, await CE.verifierJournal(journalEcart), '2026-11-30 11 h 31');
  verifie('C : écart positif — DoubleClick observé malgré la règle « bloquer », relevé nommément',
    pieceEcart.indexOf('stats.g.doubleclick.net') !== -1 && pieceEcart.indexOf('réglée à bloquer') !== -1);

  console.log('\n' + passes + ' PASS, ' + echecs + ' FAIL');
  process.exit(echecs ? 1 : 0);
})().catch(e => { console.error('ERREUR', e); process.exit(2); });
