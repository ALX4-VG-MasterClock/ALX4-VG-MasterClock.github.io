/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le Carnet vivant de la Loi 16 : le carnet d'entretien d'un
 * syndicat de copropriété, tenu comme un registre chaîné dans le navigateur
 * du syndicat lui-même. Chaque entrée (inspection, travaux, étude du fonds
 * de prévoyance, mise à jour annuelle…) est scellée par SHA-256 du sceau
 * précédent et du texte de l'entrée — la même convention que la chaîne
 * d'Alex : SHA-256(prev + texte). Le carnet se vérifie par recalcul
 * intégral : toute réécriture après coup se voit au premier écart.
 * Persistance : IndexedDB (base propre au carnet), avec repli localStorage
 * si IndexedDB est indisponible. Aucune donnée ne quitte le navigateur :
 * le site ne reçoit rien, ne conserve rien.
 * Borne, écrite : l'outil aide à TENIR le carnet ; il ne certifie pas la
 * conformité. Le contenu du carnet, l'étude du fonds de prévoyance et sa
 * révision par un professionnel demeurent la responsabilité du syndicat.
 * Ce n'est pas un avis juridique.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

const GENESE = 'GENÈSE';
const CATEGORIES = ['Inspection', 'Travaux', 'Étude du fonds de prévoyance', 'Mise à jour annuelle', 'Autre'];
const CATEGORIE_OUVERTURE = 'Ouverture du carnet';

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256HexOctets(octets) {
  const buf = await crypto.subtle.digest('SHA-256', octets);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function hexEnOctets(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

// Le texte scellé d'une entrée : ses champs, dans un ordre fixe. La
// vérification le recalcule depuis les champs conservés — jamais depuis
// une copie du texte.
function texteCanonique(entree) {
  return [entree.date, entree.categorie, entree.description, entree.scelleISO].join('|');
}

// Création : le carnet naît avec sa genèse — l'entrée 0, scellée sur
// GENESE, qui nomme le syndicat, l'immeuble et l'année de construction.
async function creerCarnet(meta, maintenantISO) {
  const creeISO = maintenantISO || new Date().toISOString();
  const carnet = {
    outil: 'Carnet vivant — Loi 16 (SoPHIa)',
    version: 1,
    creeISO,
    syndicat: {
      nom: (meta.nom || '').trim(),
      adresse: (meta.adresse || '').trim(),
      anneeConstruction: meta.anneeConstruction || ''
    },
    entrees: []
  };
  const description = `Carnet d'entretien ouvert pour ${carnet.syndicat.nom} — ${carnet.syndicat.adresse} — immeuble construit en ${carnet.syndicat.anneeConstruction}.`;
  await ajouterEntree(carnet, {
    date: creeISO.slice(0, 10),
    categorie: CATEGORIE_OUVERTURE,
    description
  }, creeISO);
  return carnet;
}

// Ajout : l'entrée reçoit le sceau précédent comme parent, puis son propre
// sceau = SHA-256(précédent + texte canonique). Elle ne remplace rien :
// le carnet ne connaît que l'ajout.
async function ajouterEntree(carnet, champs, maintenantISO) {
  const precedent = carnet.entrees.length ? carnet.entrees[carnet.entrees.length - 1].sceau : GENESE;
  const entree = {
    seq: carnet.entrees.length,
    date: champs.date,
    categorie: champs.categorie,
    description: (champs.description || '').trim(),
    scelleISO: maintenantISO || new Date().toISOString(),
    precedent,
    sceau: ''
  };
  entree.sceau = await sha256Hex(precedent + texteCanonique(entree));
  carnet.entrees.push(entree);
  return entree;
}

// Vérification intégrale : on repart de la genèse et on recalcule chaque
// sceau. Au premier écart, on s'arrête et on le localise — seq, sceau
// inscrit, sceau recalculé. Le carnet n'est jamais modifié par la lecture.
async function verifierCarnet(carnet) {
  let precedent = GENESE;
  for (const entree of carnet.entrees) {
    if (entree.precedent !== precedent) {
      return { conforme: false, seqEcart: entree.seq, raison: 'parent', inscrit: entree.precedent, attendu: precedent, nombre: carnet.entrees.length };
    }
    const recalcule = await sha256Hex(precedent + texteCanonique(entree));
    if (recalcule !== entree.sceau) {
      return { conforme: false, seqEcart: entree.seq, raison: 'sceau', inscrit: entree.sceau, recalcule, nombre: carnet.entrees.length };
    }
    precedent = entree.sceau;
  }
  return { conforme: true, nombre: carnet.entrees.length, tete: precedent };
}

// Racine simple du carnet : racine de Merkle des sceaux des entrées
// (même algorithme que le manifeste du site : paires d'octets, dernier
// élément dupliqué si le niveau est impair).
async function racineCarnet(carnet) {
  if (!carnet.entrees.length) return '0'.repeat(64);
  let niveau = carnet.entrees.map((e) => e.sceau);
  while (niveau.length > 1) {
    if (niveau.length % 2) niveau.push(niveau[niveau.length - 1]);
    const suivant = [];
    for (let i = 0; i < niveau.length; i += 2) {
      const a = hexEnOctets(niveau[i]), b = hexEnOctets(niveau[i + 1]);
      const pair = new Uint8Array(a.length + b.length);
      pair.set(a); pair.set(b, a.length);
      suivant.push(await sha256HexOctets(pair));
    }
    niveau = suivant;
  }
  return niveau[0];
}

// Attestation de l'état courant : ce qu'un acheteur, un gestionnaire ou le
// conseil reçoit — la date, le nombre d'entrées, le dernier sceau, la
// racine, et le verdict du recalcul au moment de l'émission. Générée
// localement, imprimable depuis la page.
async function genererAttestation(carnet, maintenantISO) {
  const verification = await verifierCarnet(carnet);
  const racine = await racineCarnet(carnet);
  const derniere = carnet.entrees[carnet.entrees.length - 1];
  const dateISO = maintenantISO || new Date().toISOString();
  const lignes = [
    'ATTESTATION D\u2019ÉTAT DU CARNET D\u2019ENTRETIEN',
    'Carnet vivant — Loi 16 (outil SoPHIa, tenu par le syndicat)',
    '',
    `Syndicat : ${carnet.syndicat.nom}`,
    `Immeuble : ${carnet.syndicat.adresse} — construit en ${carnet.syndicat.anneeConstruction}`,
    `Carnet ouvert le : ${carnet.creeISO}`,
    `Attestation générée le : ${dateISO}`,
    `Nombre d\u2019entrées scellées : ${carnet.entrees.length}`,
    `Dernière entrée : ${derniere ? `${derniere.date} — ${derniere.categorie}` : 'aucune'}`,
    `Dernier sceau (tête de chaîne) : ${verification.tete || '—'}`,
    `Racine du carnet : ${racine}`,
    `Vérification par recalcul intégral : ${verification.conforme ? 'MATCH — chaîne intègre de la genèse à la tête' : `ÉCART détecté à l\u2019entrée nº ${verification.seqEcart}`}`,
    '',
    'Cette attestation décrit l\u2019état du carnet au moment de son émission.',
    'Elle atteste l\u2019intégrité de la chaîne, pas la conformité du carnet :',
    'le contenu et l\u2019étude du fonds de prévoyance demeurent la responsabilité du syndicat.'
  ];
  return {
    dateISO,
    nom: carnet.syndicat.nom,
    adresse: carnet.syndicat.adresse,
    nombreEntrees: carnet.entrees.length,
    dernierSceau: verification.tete || null,
    racine,
    conforme: verification.conforme,
    texte: lignes.join('\n')
  };
}

// Export / import : le carnet entier, en JSON. L'import revérifie la
// chaîne avant de rendre le carnet — un fichier altéré se voit à l'entrée.
function exporterCarnet(carnet) {
  return JSON.stringify(carnet, null, 2);
}

async function importerCarnet(json) {
  const carnet = typeof json === 'string' ? JSON.parse(json) : json;
  if (!carnet || !carnet.syndicat || !Array.isArray(carnet.entrees)) {
    throw new Error('Fichier illisible comme carnet d\u2019entretien.');
  }
  const verification = await verifierCarnet(carnet);
  return { carnet, verification };
}

/* ------------------------------------------------------------------------
 * Persistance locale : IndexedDB d'abord (base propre au carnet, un seul
 * enregistrement « courant »), repli localStorage si IndexedDB échoue.
 * Rien ne sort du navigateur.
 * --------------------------------------------------------------------- */
const DB = 'sophia-carnet-entretien', STORE = 'carnets', CLE = 'courant';
const CLE_LS = 'sophia-carnet-entretien';

function ouvrirDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

async function sauverCarnet(carnet) {
  try {
    const db = await ouvrirDB();
    await new Promise((res, rej) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put({ id: CLE, carnet });
      tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
  } catch (e) {
    try { localStorage.setItem(CLE_LS, exporterCarnet(carnet)); } catch (e2) { /* navigateur sans stockage : le carnet reste en mémoire et s'exporte */ }
  }
}

async function chargerCarnet() {
  try {
    const db = await ouvrirDB();
    const lu = await new Promise((res, rej) => {
      const rq = db.transaction(STORE).objectStore(STORE).get(CLE);
      rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error);
    });
    if (lu && lu.carnet) return lu.carnet;
  } catch (e) { /* on tente le repli */ }
  try {
    const brut = localStorage.getItem(CLE_LS);
    if (brut) return JSON.parse(brut);
  } catch (e) { /* rien de conservé */ }
  return null;
}

async function effacerCarnet() {
  try {
    const db = await ouvrirDB();
    await new Promise((res, rej) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(CLE);
      tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
  } catch (e) { /* repli ci-dessous */ }
  try { localStorage.removeItem(CLE_LS); } catch (e) { /* rien à effacer */ }
}

export {
  GENESE, CATEGORIES, CATEGORIE_OUVERTURE,
  sha256Hex, texteCanonique,
  creerCarnet, ajouterEntree, verifierCarnet, racineCarnet,
  genererAttestation, exporterCarnet, importerCarnet,
  sauverCarnet, chargerCarnet, effacerCarnet
};
