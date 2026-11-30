/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — La Surveillance de permissions sur téléphone : l'inventaire
 * chaîné (fonctionnalité spécifiée par Alex le 30 novembre 2026 :
 * « résumer les permissions accordées et signaler les changements ou
 * accès inhabituels, dans les limites permises par iOS ou Android »).
 * C'est la mémoire cumulative chaînée d'Alex, dans le téléphone, qui
 * travaille comme un espion pour protéger les données de l'utilisateur
 * — le contre-espion : même poste d'observation que l'espion des
 * plateformes, camp opposé. Fonctionnalité que l'utilisateur CHOISIT
 * (option), destinée au package qu'il achète (Trousse MCC).
 *
 * LA BORNE, écrite dans le module comme dans l'outil : ni iOS ni
 * Android n'exposent les permissions des autres applications au Web —
 * aucune page ne peut les lire. La forme qui tient dans ces limites :
 * l'INVENTAIRE CHAÎNÉ. La personne saisit, guidée par les listes de
 * permissions sensibles déclinées iPhone et Android, les permissions
 * de ses applications ; l'outil scelle chaque inventaire dans une
 * mini-chaîne locale (SHA-256, WebCrypto, stockage local seulement —
 * rien ne quitte l'appareil) ; à chaque nouvel inventaire, il compare
 * à l'état précédent et SIGNALE : permission nouvelle, permission
 * sensible apparue sur une application qui ne la justifie pas,
 * permission disparue, application ajoutée ou retirée. Résumé lisible
 * de l'état courant + journal des changements, chacun daté et scellé.
 * Même convention de chaîne que le Registre d'antériorité et la
 * Trousse MCC : sceau = SHA-256(prev + texte canonique), digest =
 * SHA-256(digest précédent + sceau).
 * Aucun appel réseau dans ce module : ni fetch, ni envoi, ni pisteur.
 * Bornes, écrites : l'inventaire vaut ce que la personne y saisit —
 * l'outil compare des états DÉCLARÉS, il ne voit pas l'appareil ; les
 * règles d'« inhabituel » sont simples, publiques et imprimées dans
 * l'outil : ce sont des heuristiques de vigilance, pas des verdicts ;
 * ce module n'est pas un avis juridique.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

const OUTIL = 'Surveillance de permissions (SoPHIa)';
const VERSION = 1;
const GENESE = 'GENESE';
const CLE_LS = 'sophia-surveillance-permissions-v1';

/* ------------------------------------------------------------------------
 * Les permissions sensibles surveillées, déclinées par système : le nom
 * générique, le libellé que la personne lit dans ses réglages iPhone,
 * celui qu'elle lit dans ses réglages Android, et la capacité réelle
 * que la permission remet — une permission est une capacité.
 * --------------------------------------------------------------------- */

const PERMISSIONS = [
  { id: 'localisation', nom: 'Localisation', ios: 'Service de localisation', android: 'Localisation', capacite: 'savoir où vous êtes' },
  { id: 'micro', nom: 'Micro', ios: 'Micro', android: 'Microphone', capacite: 'écouter' },
  { id: 'camera', nom: 'Caméra', ios: 'Appareil photo', android: 'Appareil photo', capacite: 'voir et filmer' },
  { id: 'contacts', nom: 'Contacts', ios: 'Contacts', android: 'Contacts', capacite: 'copier votre carnet d’adresses' },
  { id: 'photos', nom: 'Photos', ios: 'Photos', android: 'Photos et vidéos', capacite: 'lire vos images' },
  { id: 'reseau-local', nom: 'Réseau local', ios: 'Réseau local', android: 'Appareils à proximité', capacite: 'atteindre les autres appareils autour de vous' },
  { id: 'suivi-publicitaire', nom: 'Suivi publicitaire', ios: 'Suivi (suivi entre applications)', android: 'Identifiant publicitaire', capacite: 'vous suivre d’une application à l’autre' }
];

/* ------------------------------------------------------------------------
 * Les catégories d'applications et les permissions sensibles qu'elles
 * justifient — la règle d'« inhabituel », simple et dite : une
 * permission sensible accordée à une application dont la catégorie ne
 * la justifie pas est signalée. Exemple de la spécification : une
 * lampe torche (utilitaire simple, aucune justification) qui reçoit
 * la localisation = inhabituel.
 * --------------------------------------------------------------------- */

const CATEGORIES = [
  { id: 'messagerie', nom: 'Messagerie / appels', justifiees: ['micro', 'camera', 'contacts', 'photos'] },
  { id: 'navigation', nom: 'Navigation / cartes', justifiees: ['localisation'] },
  { id: 'photo-video', nom: 'Photo / vidéo', justifiees: ['camera', 'photos', 'micro'] },
  { id: 'musique', nom: 'Musique / balados', justifiees: ['reseau-local'] },
  { id: 'meteo', nom: 'Météo', justifiees: ['localisation'] },
  { id: 'reseau-social', nom: 'Réseau social', justifiees: ['camera', 'micro', 'photos', 'contacts', 'localisation'] },
  { id: 'banque', nom: 'Banque / finance', justifiees: ['camera'] },
  { id: 'sante', nom: 'Santé / forme', justifiees: ['localisation'] },
  { id: 'navigateur', nom: 'Navigateur Web', justifiees: ['localisation'] },
  { id: 'jeu', nom: 'Jeu', justifiees: [] },
  { id: 'recettes', nom: 'Recettes / cuisine', justifiees: [] },
  { id: 'utilitaire', nom: 'Utilitaire simple (lampe, calculatrice, notes…)', justifiees: [] },
  { id: 'autre', nom: 'Autre / je ne sais pas', justifiees: [] }
];

function permissionParId(id) {
  return PERMISSIONS.find((p) => p.id === id) || null;
}

function categorieParId(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

function permissionJustifiee(categorieId, permissionId) {
  return categorieParId(categorieId).justifiees.includes(permissionId);
}

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* ------------------------------------------------------------------------
 * L'état d'inventaire, normalisé : les applications triées par nom,
 * leurs permissions filtrées au catalogue et triées — pour que deux
 * saisies du même état donnent la même empreinte, dans le même ordre.
 * --------------------------------------------------------------------- */

function normaliserInventaire(brut) {
  const source = brut && Array.isArray(brut.applications) ? brut.applications : [];
  const idsValides = new Set(PERMISSIONS.map((p) => p.id));
  const applications = [];
  for (const a of source) {
    const nom = String((a && a.nom) || '').trim();
    if (!nom) continue;
    const categorie = categorieParId(String((a && a.categorie) || 'autre')).id;
    const permissions = [...new Set((Array.isArray(a.permissions) ? a.permissions : []).filter((p) => idsValides.has(p)))].sort();
    applications.push({ nom, nomCle: nom.toLowerCase(), categorie, permissions });
  }
  applications.sort((x, y) => (x.nomCle < y.nomCle ? -1 : x.nomCle > y.nomCle ? 1 : 0));
  return {
    appareil: brut && brut.appareil === 'android' ? 'android' : 'iphone',
    applications: applications.map(({ nom, categorie, permissions }) => ({ nom, categorie, permissions }))
  };
}

function serialiserEtat(etat) {
  const lignes = etat.applications.map((a) => [a.nom, a.categorie, a.permissions.join(',')].join('|'));
  return [etat.appareil, ...lignes].join('\n');
}

async function empreinteEtat(etat) {
  return sha256Hex(serialiserEtat(etat));
}

function nombrePermissionsSensibles(etat) {
  return etat.applications.reduce((n, a) => n + a.permissions.length, 0);
}

/* ------------------------------------------------------------------------
 * La comparaison de deux états — le cœur du signalement. Règles,
 * simples et dites :
 *  1. Toute permission sensible nouvelle (absente à l'état précédent,
 *     présente à celui-ci) est signalée ; si la catégorie de
 *     l'application ne la justifie pas, elle est signalée inhabituelle.
 *  2. Toute permission disparue est signalée — un retrait est aussi
 *     un événement.
 *  3. Toute application ajoutée est signalée (avec, une à une, ses
 *     permissions sensibles, selon la règle 1) ; toute application
 *     retirée de l'inventaire est signalée.
 * --------------------------------------------------------------------- */

function comparerEtats(precedent, nouveau) {
  const changements = [];
  if (!precedent) return changements;
  const avant = new Map(precedent.applications.map((a) => [a.nom.toLowerCase(), a]));
  const apres = new Map(nouveau.applications.map((a) => [a.nom.toLowerCase(), a]));
  for (const app of nouveau.applications) {
    const cle = app.nom.toLowerCase();
    const ancienne = avant.get(cle);
    if (!ancienne) {
      changements.push({ type: 'application-ajoutee', application: app.nom, permission: '' });
      for (const p of app.permissions) {
        changements.push({ type: 'permission-ajoutee', application: app.nom, permission: p, inhabituelle: !permissionJustifiee(app.categorie, p), nouvelleApplication: true });
      }
      continue;
    }
    const anciennesPerms = new Set(ancienne.permissions);
    const nouvellesPerms = new Set(app.permissions);
    for (const p of app.permissions) {
      if (!anciennesPerms.has(p)) {
        changements.push({ type: 'permission-ajoutee', application: app.nom, permission: p, inhabituelle: !permissionJustifiee(app.categorie, p), nouvelleApplication: false });
      }
    }
    for (const p of ancienne.permissions) {
      if (!nouvellesPerms.has(p)) {
        changements.push({ type: 'permission-retiree', application: app.nom, permission: p, inhabituelle: false, nouvelleApplication: false });
      }
    }
  }
  for (const app of precedent.applications) {
    if (!apres.has(app.nom.toLowerCase())) {
      changements.push({ type: 'application-retiree', application: app.nom, permission: '' });
    }
  }
  return changements;
}

function decrireChangement(c) {
  const perm = c.permission ? permissionParId(c.permission) : null;
  const nomPerm = perm ? perm.nom : c.permission;
  if (c.type === 'application-ajoutee') {
    return `Nouvelle application inventoriée : ${c.application}.`;
  }
  if (c.type === 'application-retiree') {
    return `Application retirée de l’inventaire : ${c.application}.`;
  }
  if (c.type === 'permission-ajoutee') {
    let ligne = `Nouvelle permission sensible : ${c.application} peut maintenant — ${nomPerm.toLowerCase()} (${perm ? perm.capacite : ''}).`;
    if (c.inhabituelle) {
      ligne += ' INHABITUEL : la catégorie de cette application ne justifie pas cette permission.';
    }
    return ligne;
  }
  if (c.type === 'permission-retiree') {
    return `Permission retirée : ${c.application} n’a plus — ${nomPerm.toLowerCase()}.`;
  }
  return `${c.type} : ${c.application} ${c.permission}`;
}

function texteCanoniqueChangement(c) {
  return [c.type, c.application, c.permission || '', c.inhabituelle ? 'inhabituel' : ''].join('|');
}

/* ------------------------------------------------------------------------
 * Le maillon d'inventaire. Il conserve l'état normalisé entier — la
 * chaîne est autoportante : chaque état se recalcule, chaque journal
 * de changements se re-dérive de deux états voisins.
 * --------------------------------------------------------------------- */

function texteCanonique(maillon) {
  return [
    maillon.dateISO,
    maillon.appareil,
    maillon.empreinteEtat,
    String(maillon.nombreApplications),
    String(maillon.nombrePermissionsSensibles),
    maillon.changements.map(texteCanoniqueChangement).join(';')
  ].join('|');
}

async function creerInventaireScelle(inventaireBrut, chaineExistante, maintenantISO) {
  const chaine = Array.isArray(chaineExistante) ? chaineExistante : [];
  const precedent = chaine.length ? chaine[chaine.length - 1] : null;
  const etat = normaliserInventaire(inventaireBrut);
  const changements = precedent ? comparerEtats(precedent.etat, etat) : [];
  const maillon = {
    seq: chaine.length,
    dateISO: maintenantISO || new Date().toISOString(),
    appareil: etat.appareil,
    etat,
    empreinteEtat: await empreinteEtat(etat),
    nombreApplications: etat.applications.length,
    nombrePermissionsSensibles: nombrePermissionsSensibles(etat),
    changements,
    premier: !precedent,
    prev: precedent ? precedent.sceau : GENESE,
    sceau: '',
    digest: ''
  };
  maillon.sceau = await sha256Hex(maillon.prev + texteCanonique(maillon));
  maillon.digest = await sha256Hex((precedent ? precedent.digest : GENESE) + maillon.sceau);
  return maillon;
}

/* ------------------------------------------------------------------------
 * Vérification : la chaîne entière se recalcule, de la genèse à la
 * tête — parent, empreinte d'état, journal de changements re-dérivé,
 * sceau, digest. Le premier écart est localisé et nommé.
 * --------------------------------------------------------------------- */

async function verifierChaineInventaires(maillons) {
  if (!Array.isArray(maillons)) return { conforme: false, nombre: 0, raison: 'forme' };
  let prev = GENESE, digestPrev = GENESE, etatPrecedent = null;
  for (let i = 0; i < maillons.length; i++) {
    const m = maillons[i];
    if (!m || m.seq !== i) return { conforme: false, nombre: maillons.length, seqEcart: i, raison: 'seq' };
    if (m.prev !== prev) return { conforme: false, nombre: maillons.length, seqEcart: i, raison: 'parent', inscrit: m.prev, attendu: prev };
    const empreinte = await empreinteEtat(m.etat);
    if (empreinte !== m.empreinteEtat) return { conforme: false, nombre: maillons.length, seqEcart: i, raison: 'empreinte-etat', inscrit: m.empreinteEtat, recalcule: empreinte };
    const changementsAttendus = etatPrecedent ? comparerEtats(etatPrecedent, m.etat) : [];
    const canonInscrit = m.changements.map(texteCanoniqueChangement).join(';');
    const canonAttendu = changementsAttendus.map(texteCanoniqueChangement).join(';');
    if (canonInscrit !== canonAttendu) return { conforme: false, nombre: maillons.length, seqEcart: i, raison: 'changements', inscrit: canonInscrit, recalcule: canonAttendu };
    const sceau = await sha256Hex(m.prev + texteCanonique(m));
    if (sceau !== m.sceau) return { conforme: false, nombre: maillons.length, seqEcart: i, raison: 'sceau', inscrit: m.sceau, recalcule: sceau };
    const digest = await sha256Hex(digestPrev + m.sceau);
    if (digest !== m.digest) return { conforme: false, nombre: maillons.length, seqEcart: i, raison: 'digest', inscrit: m.digest, recalcule: digest };
    prev = m.sceau; digestPrev = m.digest; etatPrecedent = m.etat;
  }
  return {
    conforme: true,
    nombre: maillons.length,
    tete: maillons.length ? maillons[maillons.length - 1].sceau : null,
    digest: maillons.length ? maillons[maillons.length - 1].digest : null
  };
}

/* ------------------------------------------------------------------------
 * Le résumé lisible de l'état courant et les signalements d'un
 * maillon — ce que la personne lit, sans jargon inutile.
 * --------------------------------------------------------------------- */

function resumeInventaire(etat) {
  const lignes = [];
  lignes.push(`Appareil : ${etat.appareil === 'android' ? 'Android' : 'iPhone'} — ${etat.applications.length} application(s) inventoriée(s), ${nombrePermissionsSensibles(etat)} permission(s) sensible(s) accordée(s) au total.`);
  for (const app of etat.applications) {
    const cat = categorieParId(app.categorie);
    if (!app.permissions.length) {
      lignes.push(`${app.nom} (${cat.nom}) : aucune permission sensible déclarée.`);
      continue;
    }
    const noms = app.permissions.map((p) => {
      const perm = permissionParId(p);
      const base = perm ? perm.nom : p;
      return permissionJustifiee(app.categorie, p) ? base : `${base} — inhabituelle pour cette catégorie`;
    });
    lignes.push(`${app.nom} (${cat.nom}) : ${noms.join(' ; ')}.`);
  }
  return lignes;
}

function signalements(maillon) {
  if (maillon.premier) {
    return ['Premier inventaire : état de référence scellé. Les prochains inventaires seront comparés à celui-ci, et chaque changement sera signalé ici.'];
  }
  if (!maillon.changements.length) {
    return ['Aucun changement par rapport à l’inventaire précédent.'];
  }
  return maillon.changements.map(decrireChangement);
}

function genererRecuInventaire(maillon) {
  const lignes = [
    'REÇU D’INVENTAIRE — SURVEILLANCE DE PERMISSIONS',
    'Mémoire cumulative chaînée — SoPHIa (Alexandre Vautour Gagnon)',
    '',
    `Maillon nº : ${maillon.seq}`,
    `Date de l’inventaire (ISO) : ${maillon.dateISO}`,
    `Appareil : ${maillon.appareil === 'android' ? 'Android' : 'iPhone'}`,
    `Applications inventoriées : ${maillon.nombreApplications}`,
    `Permissions sensibles accordées : ${maillon.nombrePermissionsSensibles}`,
    '',
    'Résumé de l’état :',
    ...resumeInventaire(maillon.etat).map((l) => `  ${l}`),
    '',
    'Signalements :',
    ...signalements(maillon).map((l) => `  ${l}`),
    '',
    `Empreinte de l’état (SHA-256) : ${maillon.empreinteEtat}`,
    `Maillon précédent (prev) : ${maillon.prev}`,
    `Sceau du maillon : ${maillon.sceau}`,
    `Digest cumulé de la chaîne : ${maillon.digest}`,
    '',
    'Ce que ce reçu prouve : l’état d’inventaire ci-dessus a été scellé',
    'à la date inscrite, dans une chaîne où chaque maillon est scellé',
    'par SHA-256(prev + texte canonique). Modifier un état après coup',
    'change son empreinte et casse le sceau du maillon. Pour revérifier :',
    'recalcule la chaîne depuis la genèse, comme le fait l’outil.',
    '',
    'Borne, écrite : l’inventaire vaut ce que la personne y a saisi —',
    'ni iOS ni Android n’exposent les permissions des autres',
    'applications au Web, et cet outil ne lit rien tout seul. Il',
    'compare des états déclarés et signale leurs changements. Les',
    'signalements « inhabituels » suivent des règles simples et',
    'publiques : ce sont des heuristiques de vigilance, pas des',
    'verdicts. Ce n’est pas un avis juridique.'
  ];
  return lignes.join('\n');
}

/* ------------------------------------------------------------------------
 * Export / import de la chaîne — la personne garde sa chaîne, elle la
 * déplace, elle la revérifie ailleurs. Toujours en texte, toujours
 * recalculable.
 * --------------------------------------------------------------------- */

function exporterChaine(maillons) {
  return JSON.stringify({ outil: OUTIL, version: VERSION, exporteLe: new Date().toISOString(), maillons }, null, 2);
}

function importerChaine(texte) {
  const parsed = JSON.parse(texte);
  const maillons = Array.isArray(parsed) ? parsed : parsed && parsed.maillons;
  if (!Array.isArray(maillons)) throw new Error('forme inattendue : aucun maillon trouvé');
  return maillons;
}

/* ------------------------------------------------------------------------
 * Stockage local seulement : la chaîne vit dans le navigateur de la
 * personne (localStorage), sur son appareil. Rien ne quitte l'appareil.
 * --------------------------------------------------------------------- */

function sauverChaineLocale(maillons) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CLE_LS, JSON.stringify(maillons));
      return true;
    }
  } catch (e) { /* stockage indisponible : la chaîne reste exportable */ }
  return false;
}

function chargerChaineLocale() {
  try {
    if (typeof localStorage !== 'undefined') {
      const brut = localStorage.getItem(CLE_LS);
      if (brut) {
        const parsed = JSON.parse(brut);
        if (Array.isArray(parsed)) return parsed;
      }
    }
  } catch (e) { /* rien de conservé */ }
  return [];
}

function effacerChaineLocale() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(CLE_LS);
  } catch (e) { /* rien à effacer */ }
}

export {
  OUTIL, VERSION, GENESE, PERMISSIONS, CATEGORIES,
  permissionParId, categorieParId, permissionJustifiee,
  sha256Hex, normaliserInventaire, serialiserEtat, empreinteEtat,
  nombrePermissionsSensibles, comparerEtats, decrireChangement,
  texteCanonique, creerInventaireScelle, verifierChaineInventaires,
  resumeInventaire, signalements, genererRecuInventaire,
  exporterChaine, importerChaine,
  sauverChaineLocale, chargerChaineLocale, effacerChaineLocale
};
