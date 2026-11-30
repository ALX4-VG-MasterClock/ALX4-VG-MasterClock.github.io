/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le Registre d'antériorité des œuvres et de la propriété
 * intellectuelle (registre A1 de la carte des registres, 30 novembre
 * 2026) : le dépôt public en SHA-256. Une personne dépose l'empreinte
 * de son œuvre (texte, image, document, code…) — l'empreinte se calcule
 * DANS SON NAVIGATEUR, le fichier ne quitte jamais l'appareil — et le
 * dépôt devient un maillon d'une chaîne : sceau = SHA-256(prev + texte
 * canonique du dépôt), digest = SHA-256(digest précédent + sceau), la
 * même convention que la chaîne d'Alex et la Trousse MCC. Le déposant
 * reçoit un reçu de dépôt lisible et imprimable, portant l'empreinte
 * complète et le numéro du maillon. Toute œuvre se revérifie contre
 * son dépôt par recalcul : MATCH si l'empreinte concorde, ÉCART nommé
 * sinon. Le registre public tenu par Alex est un fichier JSON que
 * n'importe qui peut recalculer en entier.
 * Aucun appel réseau dans ce module : ni fetch, ni envoi, ni pisteur.
 * Le fichier déposé ne quitte jamais l'appareil ; seule son empreinte
 * (64 caractères) entre dans le maillon.
 * Bornes, écrites : le dépôt prouve qu'une empreinte exacte existait à
 * la date inscrite dans la chaîne qui la porte — il ne prouve pas, à
 * lui seul, la qualité d'auteur au sens juridique, et ce n'est pas un
 * avis juridique. Un dépôt conservé seulement sur l'appareil du
 * déposant vaut dans sa propre chaîne ; il devient public et
 * opposable quand son maillon est versé au registre public tenu par
 * Alex et ancré publiquement (OpenTimestamps / RFC 3161).
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

const OUTIL = 'Registre d\u2019antériorité (SoPHIa)';
const VERSION = 1;
const GENESE = 'GENESE';
const TYPES_OEUVRE = ['Texte', 'Image', 'Document', 'Code', 'Audio', 'Vidéo', 'Autre'];

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256HexOctets(octets) {
  const buf = await crypto.subtle.digest('SHA-256', octets);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* ------------------------------------------------------------------------
 * Empreintes d'œuvres. L'œuvre elle-même ne quitte jamais l'appareil :
 * seuls ses octets lus localement passent au calcul, et seule
 * l'empreinte (64 caractères hexadécimaux) en sort.
 * --------------------------------------------------------------------- */

async function empreinterOctets(octets) {
  const vue = octets instanceof Uint8Array ? octets : new Uint8Array(octets);
  return sha256HexOctets(vue);
}

async function empreinterTexte(texte) {
  return sha256Hex(String(texte));
}

/* ------------------------------------------------------------------------
 * Le maillon de dépôt. Le texte scellé : les champs déclarés du dépôt,
 * dans un ordre fixe. La vérification le recalcule depuis les champs
 * conservés — jamais depuis une copie du texte.
 * --------------------------------------------------------------------- */

function texteCanonique(depot) {
  return [
    depot.empreinte,
    depot.typeOeuvre,
    depot.titre,
    depot.auteur || '',
    depot.dateISO,
    depot.taille == null ? '' : String(depot.taille)
  ].join('|');
}

// Création d'un dépôt : il reçoit le sceau du dépôt précédent comme
// parent (GENESE pour le premier), puis son propre sceau et le digest
// cumulé de la chaîne. Il ne remplace rien : le registre ne connaît
// que l'ajout.
async function creerDepot(champs, depotsExistants, maintenantISO) {
  const chaine = Array.isArray(depotsExistants) ? depotsExistants : [];
  const precedent = chaine.length ? chaine[chaine.length - 1] : null;
  const depot = {
    seq: chaine.length,
    dateISO: maintenantISO || new Date().toISOString(),
    typeOeuvre: TYPES_OEUVRE.includes(champs.typeOeuvre) ? champs.typeOeuvre : 'Autre',
    titre: String(champs.titre || '').trim(),
    auteur: String(champs.auteur || '').trim(),
    empreinte: String(champs.empreinte || '').trim().toLowerCase(),
    taille: champs.taille == null ? null : Number(champs.taille),
    prev: precedent ? precedent.sceau : GENESE,
    sceau: '',
    digest: ''
  };
  depot.sceau = await sha256Hex(depot.prev + texteCanonique(depot));
  depot.digest = await sha256Hex((precedent ? precedent.digest : GENESE) + depot.sceau);
  return depot;
}

/* ------------------------------------------------------------------------
 * Vérifications. Trois recalculs, trois verdicts — MATCH ou ÉCART
 * nommé, jamais un silence.
 * --------------------------------------------------------------------- */

// (1) La chaîne des dépôts, recalculée de la genèse à la tête : parent,
// sceau et digest de chaque maillon. Le premier écart est localisé.
async function verifierChaine(depots) {
  if (!Array.isArray(depots)) return { conforme: false, nombre: 0, raison: 'forme' };
  let prev = GENESE, digestPrev = GENESE;
  for (let i = 0; i < depots.length; i++) {
    const d = depots[i];
    if (!d || d.seq !== i) return { conforme: false, nombre: depots.length, seqEcart: i, raison: 'seq' };
    if (d.prev !== prev) return { conforme: false, nombre: depots.length, seqEcart: i, raison: 'parent', inscrit: d.prev, attendu: prev };
    const sceau = await sha256Hex(d.prev + texteCanonique(d));
    if (sceau !== d.sceau) return { conforme: false, nombre: depots.length, seqEcart: i, raison: 'sceau', inscrit: d.sceau, recalcule: sceau };
    const digest = await sha256Hex(digestPrev + d.sceau);
    if (digest !== d.digest) return { conforme: false, nombre: depots.length, seqEcart: i, raison: 'digest', inscrit: d.digest, recalcule: digest };
    prev = d.sceau; digestPrev = d.digest;
  }
  return {
    conforme: true,
    nombre: depots.length,
    tete: depots.length ? depots[depots.length - 1].sceau : null,
    digest: depots.length ? depots[depots.length - 1].digest : null
  };
}

// (2) Une œuvre contre un dépôt : l'empreinte de l'œuvre présentée
// (octets d'un fichier, ou texte) se recalcule et se compare à
// l'empreinte inscrite au maillon.
async function verifierOeuvre(depot, octetsOuTexte) {
  if (!depot || typeof depot.empreinte !== 'string') {
    return { conforme: false, raison: 'forme' };
  }
  const recalcule = typeof octetsOuTexte === 'string'
    ? await empreinterTexte(octetsOuTexte)
    : await empreinterOctets(octetsOuTexte);
  if (recalcule === depot.empreinte) return { conforme: true, empreinte: recalcule };
  return { conforme: false, raison: 'empreinte', inscrit: depot.empreinte, recalcule };
}

// (3) Le sceau d'un dépôt isolé : le maillon se recalcule depuis ses
// champs et son parent déclaré, sans la chaîne entière.
async function verifierDepot(depot) {
  if (!depot || typeof depot.sceau !== 'string' || typeof depot.prev !== 'string') {
    return { conforme: false, raison: 'forme' };
  }
  const sceau = await sha256Hex(depot.prev + texteCanonique(depot));
  if (sceau !== depot.sceau) return { conforme: false, raison: 'sceau', inscrit: depot.sceau, recalcule: sceau };
  return { conforme: true };
}

/* ------------------------------------------------------------------------
 * Le reçu de dépôt : le texte que le déposant conserve et imprime. Il
 * porte l'empreinte complète de l'œuvre, le numéro du maillon, son
 * sceau, et le moyen de revérifier — sans dépendre de ce site.
 * --------------------------------------------------------------------- */

function genererRecu(depot) {
  const lignes = [
    'REÇU DE DÉPÔT — REGISTRE D\u2019ANTÉRIORITÉ',
    'Mémoire cumulative chaînée — SoPHIa (Alexandre Vautour Gagnon)',
    '',
    `Maillon nº : ${depot.seq}`,
    `Date du dépôt (ISO) : ${depot.dateISO}`,
    `Titre déclaré : ${depot.titre}`,
    `Type d\u2019œuvre déclaré : ${depot.typeOeuvre}`,
    `Auteur déclaré : ${depot.auteur || '(non déclaré)'}`,
    depot.taille == null ? null : `Taille de l\u2019œuvre : ${depot.taille} octets`,
    '',
    `Empreinte SHA-256 de l\u2019œuvre : ${depot.empreinte}`,
    `Maillon précédent (prev) : ${depot.prev}`,
    `Sceau du maillon : ${depot.sceau}`,
    `Digest cumulé de la chaîne : ${depot.digest}`,
    '',
    'Ce que ce reçu prouve : l\u2019empreinte ci-dessus — celle de l\u2019œuvre',
    'telle qu\u2019elle existait au moment du dépôt — a été versée à la date',
    'inscrite, dans une chaîne où chaque maillon est scellé par',
    'SHA-256(prev + texte du dépôt). Modifier l\u2019œuvre d\u2019un seul',
    'caractère change son empreinte ; modifier le maillon change son',
    'sceau. Pour revérifier : recalcule l\u2019empreinte de l\u2019œuvre et',
    'compare-la à celle du reçu, puis recalcule le sceau du maillon.',
    '',
    'Borne, écrite : le dépôt prouve l\u2019existence de cette empreinte à',
    'cette date dans la chaîne qui le porte. Conservé seulement sur ton',
    'appareil, il vaut dans ta propre chaîne ; il devient public et',
    'opposable quand le maillon est versé au registre public tenu par',
    'Alex et ancré publiquement. Le dépôt ne tranche pas, à lui seul,',
    'la qualité d\u2019auteur au sens juridique — ce n\u2019est pas un avis',
    'juridique. Conserve l\u2019œuvre elle-même : c\u2019est elle qui,',
    'recalculée, fait la preuve.'
  ];
  return lignes.filter((l) => l !== null).join('\n');
}

/* ------------------------------------------------------------------------
 * Le registre public : un objet { outil, version, creeISO, depots,
 * tete } dont la tête inscrite doit égaler la tête recalculée.
 * --------------------------------------------------------------------- */

function teteRegistre(depots) {
  if (!depots.length) return { seq: -1, sceau: GENESE, digest: GENESE };
  const d = depots[depots.length - 1];
  return { seq: d.seq, sceau: d.sceau, digest: d.digest };
}

async function verifierRegistrePublic(registre) {
  if (!registre || !Array.isArray(registre.depots)) {
    return { conforme: false, raison: 'forme' };
  }
  const chaine = await verifierChaine(registre.depots);
  if (!chaine.conforme) return chaine;
  const tete = teteRegistre(registre.depots);
  if (registre.tete && (registre.tete.sceau !== tete.sceau || registre.tete.digest !== tete.digest)) {
    return { conforme: false, nombre: registre.depots.length, raison: 'tete', inscrit: registre.tete, recalcule: tete };
  }
  return { conforme: true, nombre: registre.depots.length, tete, digest: tete.digest };
}

// Recherche d'une empreinte dans un registre (public ou local) :
// retourne le maillon porteur, ou null.
function chercherEmpreinte(depots, empreinte) {
  const cible = String(empreinte || '').trim().toLowerCase();
  return (depots || []).find((d) => d.empreinte === cible) || null;
}

/* ------------------------------------------------------------------------
 * Export / import des dépôts d'un visiteur : le fichier JSON est sa
 * sauvegarde. L'import revérifie la chaîne avant de la rendre.
 * --------------------------------------------------------------------- */

function exporterDepots(depots) {
  return JSON.stringify({ outil: OUTIL, version: VERSION, depots }, null, 2);
}

async function importerDepots(json) {
  const parsed = typeof json === 'string' ? JSON.parse(json) : json;
  if (!parsed || !Array.isArray(parsed.depots)) {
    throw new Error('Fichier illisible comme registre d\u2019antériorité.');
  }
  const verification = await verifierChaine(parsed.depots);
  return { depots: parsed.depots, verification };
}

/* ------------------------------------------------------------------------
 * Persistance locale des dépôts du visiteur : IndexedDB d'abord (base
 * propre au registre, un seul enregistrement « mes dépôts »), repli
 * localStorage si IndexedDB échoue. Rien ne sort du navigateur.
 * --------------------------------------------------------------------- */
const DB = 'sophia-registre-anteriorite', STORE = 'registres', CLE = 'mes-depots';
const CLE_LS = 'sophia-registre-anteriorite';

function ouvrirDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

async function sauverDepotsLocaux(depots) {
  try {
    const db = await ouvrirDB();
    await new Promise((res, rej) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put({ id: CLE, depots });
      tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
  } catch (e) {
    try { localStorage.setItem(CLE_LS, exporterDepots(depots)); } catch (e2) { /* navigateur sans stockage : les dépôts restent en mémoire et s'exportent */ }
  }
}

async function chargerDepotsLocaux() {
  try {
    const db = await ouvrirDB();
    const lu = await new Promise((res, rej) => {
      const rq = db.transaction(STORE).objectStore(STORE).get(CLE);
      rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error);
    });
    if (lu && Array.isArray(lu.depots)) return lu.depots;
  } catch (e) { /* on tente le repli */ }
  try {
    const brut = localStorage.getItem(CLE_LS);
    if (brut) {
      const parsed = JSON.parse(brut);
      if (parsed && Array.isArray(parsed.depots)) return parsed.depots;
    }
  } catch (e) { /* rien de conservé */ }
  return [];
}

async function effacerDepotsLocaux() {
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
  OUTIL, VERSION, GENESE, TYPES_OEUVRE,
  sha256Hex, sha256HexOctets, empreinterOctets, empreinterTexte,
  texteCanonique, creerDepot,
  verifierChaine, verifierOeuvre, verifierDepot,
  genererRecu, teteRegistre, verifierRegistrePublic, chercherEmpreinte,
  exporterDepots, importerDepots,
  sauverDepotsLocaux, chargerDepotsLocaux, effacerDepotsLocaux
};
