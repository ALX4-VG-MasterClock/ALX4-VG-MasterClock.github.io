/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Preuve partielle par arbre de Merkle : prouver qu'UN élément
 * appartient à un ensemble scellé, sans livrer tout l'ensemble. À partir
 * de la seule racine publique de l'arbre, une feuille et son chemin
 * (les empreintes sœurs, niveau par niveau) suffisent : le vérificateur
 * refait le calcul et compare à la racine — MATCH ou ÉCART.
 * 100 % local : SHA-256 par WebCrypto, aucun appel réseau.
 *
 * Conventions, énoncées une fois pour toutes :
 *  - une « feuille » est une donnée texte (ici : le sceau hexadécimal d'un
 *    maillon de registre, tel qu'inscrit) ;
 *  - l'empreinte d'une feuille = SHA-256 des octets UTF-8 de la donnée ;
 *  - l'empreinte d'un nœud = SHA-256 de la concaténation BINAIRE des deux
 *    empreintes enfants (32 octets chacune, décodées de l'hexadécimal) ;
 *  - un niveau à nombre impair d'empreintes : la dernière est PROMUE telle
 *    quelle au niveau suivant (pas de duplication) ;
 *  - la racine = l'unique empreinte du dernier niveau.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

function hexEnOctets(hex) {
  if (typeof hex !== 'string' || hex.length % 2 !== 0 || /[^0-9a-f]/i.test(hex)) {
    throw new Error('Empreinte hexadécimale illisible.');
  }
  const octets = new Uint8Array(hex.length / 2);
  for (let i = 0; i < octets.length; i++) octets[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return octets;
}

function octetsEnHex(octets) {
  return [...octets].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function sha256HexOctets(octets) {
  const buf = await crypto.subtle.digest('SHA-256', octets);
  return octetsEnHex(new Uint8Array(buf));
}

async function empreinteFeuille(donnee) {
  if (typeof donnee !== 'string' || !donnee.length) throw new Error('Une feuille doit être un texte non vide.');
  return sha256HexOctets(new TextEncoder().encode(donnee));
}

async function empreinteNoeud(hexGauche, hexDroite) {
  const g = hexEnOctets(hexGauche), d = hexEnOctets(hexDroite);
  const joint = new Uint8Array(g.length + d.length);
  joint.set(g, 0); joint.set(d, g.length);
  return sha256HexOctets(joint);
}

// Construit tous les niveaux de l'arbre. Retourne { racine, niveaux, nombreFeuilles }.
async function construireArbre(feuilles) {
  if (!Array.isArray(feuilles) || feuilles.length === 0) throw new Error('Il faut au moins une feuille.');
  const niveaux = [];
  let niveau = [];
  for (const f of feuilles) niveau.push(await empreinteFeuille(f));
  niveaux.push(niveau);
  while (niveau.length > 1) {
    const suivant = [];
    for (let i = 0; i < niveau.length; i += 2) {
      if (i + 1 < niveau.length) suivant.push(await empreinteNoeud(niveau[i], niveau[i + 1]));
      else suivant.push(niveau[i]); // nombre impair : promotion telle quelle
    }
    niveaux.push(suivant);
    niveau = suivant;
  }
  return { racine: niveau[0], niveaux, nombreFeuilles: feuilles.length };
}

async function racineDepuisFeuilles(feuilles) {
  const arbre = await construireArbre(feuilles);
  return arbre.racine;
}

// La preuve d'inclusion de la feuille d'indice donné : sa donnée, son indice,
// la racine, et le chemin — à chaque niveau, l'empreinte sœur et son côté
// (« gauche » : la sœur est à gauche du nœud courant ; « droite » : à droite).
// Un niveau où le nœud est promu (impar) n'ajoute aucune étape au chemin.
async function genererPreuve(feuilles, indice) {
  if (!Array.isArray(feuilles) || feuilles.length === 0) throw new Error('Il faut au moins une feuille.');
  if (!(indice >= 0 && indice < feuilles.length)) throw new Error('Indice hors de l’ensemble.');
  const arbre = await construireArbre(feuilles);
  const chemin = [];
  let pos = indice;
  for (let n = 0; n < arbre.niveaux.length - 1; n++) {
    const niveau = arbre.niveaux[n];
    if (pos % 2 === 1) {
      chemin.push({ empreinte: niveau[pos - 1], cote: 'gauche' });
    } else if (pos + 1 < niveau.length) {
      chemin.push({ empreinte: niveau[pos + 1], cote: 'droite' });
    }
    // sinon : nœud promu, aucune étape à ce niveau
    pos = Math.floor(pos / 2);
  }
  return {
    feuille: feuilles[indice],
    indice,
    nombreFeuilles: feuilles.length,
    chemin,
    racine: arbre.racine
  };
}

// Revérifie une preuve : refait le calcul depuis la feuille et compare à la
// racine portée par la preuve. Retourne true (MATCH) ou false (ÉCART).
async function verifierPreuve(preuve) {
  if (!preuve || typeof preuve.feuille !== 'string' || !Array.isArray(preuve.chemin) ||
      typeof preuve.racine !== 'string') {
    throw new Error('Preuve mal formée : il faut une feuille, un chemin et une racine.');
  }
  let courant = await empreinteFeuille(preuve.feuille);
  for (const etape of preuve.chemin) {
    if (!etape || typeof etape.empreinte !== 'string' || (etape.cote !== 'gauche' && etape.cote !== 'droite')) {
      throw new Error('Étape de chemin mal formée : il faut une empreinte et un côté (gauche ou droite).');
    }
    courant = etape.cote === 'gauche'
      ? await empreinteNoeud(etape.empreinte, courant)
      : await empreinteNoeud(courant, etape.empreinte);
  }
  return courant === preuve.racine;
}

export {
  hexEnOctets, octetsEnHex,
  empreinteFeuille, empreinteNoeud,
  construireArbre, racineDepuisFeuilles,
  genererPreuve, verifierPreuve
};
