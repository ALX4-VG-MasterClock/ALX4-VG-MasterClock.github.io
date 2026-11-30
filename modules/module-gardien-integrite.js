/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le Gardien d'intégrité : la surveillance d'intégrité des
 * fichiers (le FIM des grandes organisations) ramenée à la taille d'une
 * PME ou d'un organisme. Le visiteur choisit un ensemble de fichiers
 * DANS SON NAVIGATEUR ; l'outil calcule l'empreinte SHA-256 de chacun,
 * assemble le manifeste de l'ensemble (empreintes triées, racine de
 * Merkle, sceau du manifeste) et le lui remet en fichier téléchargeable.
 * Plus tard, le même ensemble se revérifie contre le manifeste : MATCH
 * si rien n'a changé, ÉCART nommé sur chaque fichier modifié, ajouté
 * ou manquant. Aucun fichier, aucun contenu ne quitte le navigateur :
 * seules les empreintes se calculent, localement.
 * Bornes, écrites : le manifeste prouve que les fichiers sont ceux de
 * l'état scellé — pas qu'ils sont sains. La garde du manifeste et de
 * son sceau appartient au client. Ce n'est pas un avis de sécurité
 * certifié.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

const OUTIL = 'Gardien d\u2019intégrité (SoPHIa)';
const VERSION = 1;

async function sha256HexOctets(octets) {
  const buf = await crypto.subtle.digest('SHA-256', octets);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function hexEnOctets(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

// Empreinte d'un ensemble : la liste [{chemin, octets}] devient la liste
// [{chemin, taille, sha256}], triée par chemin — l'ordre canonique du
// manifeste, le même quelle que soit la façon dont les fichiers ont été
// choisis.
async function empreinterEnsemble(liste) {
  const entrees = [];
  for (const f of liste) {
    const octets = f.octets instanceof Uint8Array ? f.octets : new Uint8Array(f.octets);
    entrees.push({ chemin: f.chemin, taille: octets.length, sha256: await sha256HexOctets(octets) });
  }
  entrees.sort((a, b) => (a.chemin < b.chemin ? -1 : a.chemin > b.chemin ? 1 : 0));
  return entrees;
}

// Racine de Merkle des empreintes (même algorithme que le manifeste du
// site et le Carnet vivant : paires d'octets, dernier élément dupliqué
// si le niveau est impair).
async function racineMerkle(empreintes) {
  if (!empreintes.length) return '0'.repeat(64);
  let niveau = empreintes.slice();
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

// Le texte scellé du manifeste : ses champs, dans un ordre fixe. Le
// sceau se recalcule depuis les champs conservés — jamais depuis une
// copie du texte.
function texteManifeste(m) {
  const lignes = [
    `GARDIEN-INTEGRITE v${m.version}`,
    `nom: ${m.nom}`,
    `creeISO: ${m.creeISO}`,
    `fichiers: ${m.fichiers.length}`
  ];
  for (const f of m.fichiers) lignes.push(`${f.chemin}|${f.taille}|${f.sha256}`);
  lignes.push(`racine: ${m.racine}`);
  return lignes.join('\n');
}

// Création du manifeste : l'ensemble empreinté devient un état scellé —
// racine de Merkle des empreintes, puis sceau = SHA-256 du texte
// canonique. Le manifeste se conserve chez le client (et son sceau peut
// se publier chez lui, par exemple à /.well-known/, pour que n'importe
// qui puisse dater l'état).
async function creerManifeste(entrees, meta, maintenantISO) {
  const fichiers = entrees.slice().sort((a, b) => (a.chemin < b.chemin ? -1 : a.chemin > b.chemin ? 1 : 0));
  const manifeste = {
    outil: OUTIL,
    version: VERSION,
    nom: (meta && meta.nom ? String(meta.nom) : '').trim() || 'Ensemble sans nom',
    creeISO: maintenantISO || new Date().toISOString(),
    fichiers,
    racine: await racineMerkle(fichiers.map((f) => f.sha256)),
    sceau: ''
  };
  manifeste.sceau = await sha256HexOctets(new TextEncoder().encode(texteManifeste(manifeste)));
  return manifeste;
}

// Cohérence interne du manifeste : la racine se recalcule depuis les
// empreintes inscrites, et le sceau depuis le texte canonique. Un
// manifeste retouché à la main se voit ici, avant même la revérification
// des fichiers.
async function verifierSceauManifeste(manifeste) {
  if (!manifeste || !Array.isArray(manifeste.fichiers) || typeof manifeste.racine !== 'string' || typeof manifeste.sceau !== 'string') {
    return { conforme: false, raison: 'forme' };
  }
  const racine = await racineMerkle(manifeste.fichiers.map((f) => f.sha256));
  if (racine !== manifeste.racine) return { conforme: false, raison: 'racine', inscrit: manifeste.racine, recalcule: racine };
  const sceau = await sha256HexOctets(new TextEncoder().encode(texteManifeste(manifeste)));
  if (sceau !== manifeste.sceau) return { conforme: false, raison: 'sceau', inscrit: manifeste.sceau, recalcule: sceau };
  return { conforme: true };
}

// Revérification : l'ensemble actuel, empreinté de la même façon, se
// compare au manifeste fichier par fichier. Le verdict nomme chaque
// écart — modifié (empreinte différente), ajouté (absent du manifeste),
// manquant (absent de l'ensemble actuel). La lecture ne modifie rien.
function verifierEnsemble(manifeste, entreesActuelles) {
  const attendus = new Map(manifeste.fichiers.map((f) => [f.chemin, f]));
  const actuels = new Map(entreesActuelles.map((f) => [f.chemin, f]));
  const modifies = [], ajoutes = [], manquants = [];
  for (const [chemin, actuel] of actuels) {
    const attendu = attendus.get(chemin);
    if (!attendu) ajoutes.push(chemin);
    else if (attendu.sha256 !== actuel.sha256) modifies.push({ chemin, attendu: attendu.sha256, actuel: actuel.sha256 });
  }
  for (const chemin of attendus.keys()) if (!actuels.has(chemin)) manquants.push(chemin);
  modifies.sort((a, b) => (a.chemin < b.chemin ? -1 : 1));
  ajoutes.sort(); manquants.sort();
  return {
    conforme: modifies.length === 0 && ajoutes.length === 0 && manquants.length === 0,
    nombreManifeste: manifeste.fichiers.length,
    nombreActuel: entreesActuelles.length,
    modifies, ajoutes, manquants
  };
}

// Export / import : le manifeste entier, en JSON. L'import revérifie la
// cohérence interne du manifeste avant de le rendre.
function exporterManifeste(manifeste) {
  return JSON.stringify(manifeste, null, 2);
}

async function importerManifeste(json) {
  const manifeste = typeof json === 'string' ? JSON.parse(json) : json;
  if (!manifeste || !Array.isArray(manifeste.fichiers)) {
    throw new Error('Fichier illisible comme manifeste d\u2019intégrité.');
  }
  const coherence = await verifierSceauManifeste(manifeste);
  return { manifeste, coherence };
}

export {
  OUTIL, VERSION,
  sha256HexOctets, empreinterEnsemble, racineMerkle,
  texteManifeste, creerManifeste, verifierSceauManifeste,
  verifierEnsemble, exporterManifeste, importerManifeste
};
