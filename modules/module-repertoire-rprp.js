/*!
 * ============================================================================
 * PROJET : SoPHIa — Pièce offerte « Répertoire des RPRP »
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * ----------------------------------------------------------------------------
 * Définition à la source : plan de structuration de la prochaine version
 * (29 novembre 2026, retenus du soir, mandat d'Alex 22 h 08) —
 * « Répertoire vérifié des RPRP (responsables de la protection des
 * renseignements personnels) couplé au générateur de demandes. »
 * Récolte T15 de l'audit des idées du 29 novembre (« Répertoire vérifié
 * des RPRP »), laissée en rétention, puis construction ordonnée le
 * 30 novembre 2026 (10 h 26) : « on ajoute tout — ça devient des options
 * complémentaires ».
 *
 * LE GESTE CITOYEN QUE CE RÉPERTOIRE SERT : trouver le bon responsable
 * AVANT d'écrire. Une demande adressée à un service général se perd ;
 * adressée au responsable de la protection des renseignements
 * personnels — la personne que la Loi 25 oblige chaque entreprise à
 * désigner, et dont le titre et les coordonnées doivent être publiés
 * sur son site — elle entre dans le délai de la loi.
 *
 * DONNÉES — limitées à ce qui est public et vérifiable :
 * - Les AUTORITÉS : leurs adresses officielles, déjà citées par la page
 *   « Agir sur mes données » de ce site.
 * - Les PLATEFORMES du Registre des conditions : leur point d'entrée
 *   officiel pour les demandes de droits, tel que le registre l'a lu
 *   (lecture du 3 novembre 2026). Le registre n'a pas extrait le NOM
 *   d'un responsable pour ces plateformes : le répertoire le dit, et
 *   dit où ce nom se trouve (la politique, et le site de l'entreprise).
 * - RIEN d'autre n'est porté : aucun nom, aucun courriel n'est inventé.
 *
 * COUVERTURE PARTIELLE ASSUMÉE : ce répertoire n'est PAS le répertoire
 * des organisations du Québec — il couvre les autorités et les
 * plateformes du registre, et il apprend le geste pour toutes les
 * autres. Le répertoire personnel de la page (conservé sur l'appareil
 * de la personne, jamais transmis) est l'endroit où chacun inscrit les
 * responsables qu'il a lui-même trouvés et vérifiés.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */
'use strict';

/* Les autorités — adresses officielles publiques, telles que citées par
 * la page « Agir sur mes données » de ce site. Ce ne sont pas des RPRP
 * d'entreprise : ce sont les instances vers lesquelles on se tourne
 * quand la réponse du responsable ne vient pas ou ne tient pas. */
var SOPHIA_RPRP_AUTORITES = [
  {
    organisation: 'Commission d’accès à l’information du Québec (CAI)',
    role: 'Autorité québécoise — entreprises privées et organismes publics du Québec',
    pointEntree: 'https://www.cai.gouv.qc.ca/',
    source: 'Adresse officielle, citée par la page « Agir sur mes données » de ce site.',
    statut: 'Adresse officielle publique'
  },
  {
    organisation: 'Commissariat à la protection de la vie privée du Canada (CPVP)',
    role: 'Autorité fédérale — entreprises assujetties à la LPRPDE',
    pointEntree: 'https://www.priv.gc.ca/fr/',
    source: 'Adresse officielle, citée par la page « Agir sur mes données » de ce site.',
    statut: 'Adresse officielle publique'
  },
  {
    organisation: 'Commissaire à l’information et à la protection de la vie privée de l’Alberta (OIPC)',
    role: 'Autorité albertaine — entreprises privées de l’Alberta',
    pointEntree: 'https://oipc.ab.ca/',
    source: 'Adresse officielle, citée par la page « Agir sur mes données » de ce site.',
    statut: 'Adresse officielle publique'
  },
  {
    organisation: 'Commissaire à l’information et à la protection de la vie privée de la Colombie-Britannique (OIPC)',
    role: 'Autorité britanno-colombienne — entreprises privées de la Colombie-Britannique',
    pointEntree: 'https://www.oipc.bc.ca/',
    source: 'Adresse officielle, citée par la page « Agir sur mes données » de ce site.',
    statut: 'Adresse officielle publique'
  }
];

/* Construit les entrées « plateformes » depuis les données du Registre
 * des conditions (module des données des plateformes) : le point
 * d'entrée officiel des demandes de droits, lu au registre. Le nom du
 * responsable n'y est pas porté : le registre ne l'a pas extrait, et ce
 * répertoire ne l'invente pas. */
function sophiaRprpEntreesPlateformes(plateformes) {
  if (!plateformes) return [];
  return plateformes.map(function (p) {
    return {
      organisation: p.nom,
      role: 'Plateforme — point d’entrée officiel des demandes de droits',
      pointEntree: p.exportChemin,
      source: 'Registre des conditions de ce site — ' + p.exportNiveau,
      statut: 'Nom du responsable non extrait à la lecture du registre (3 novembre 2026) — il se trouve dans sa politique de confidentialité et sur le site de l’entreprise, où la Loi 25 exige qu’il soit publié.'
    };
  });
}

function sophiaRprpToutesEntrees(plateformes) {
  return SOPHIA_RPRP_AUTORITES.concat(sophiaRprpEntreesPlateformes(plateformes));
}

/* Recherche dans le répertoire : insensible à la casse et aux accents,
 * sur l'organisation, le rôle et le point d'entrée. */
function sophiaRprpNormaliser(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function sophiaRprpFiltrer(entrees, requete) {
  var q = sophiaRprpNormaliser(requete).trim();
  if (!q) return entrees.slice();
  return entrees.filter(function (e) {
    return sophiaRprpNormaliser(e.organisation + ' ' + e.role + ' ' + e.pointEntree).indexOf(q) !== -1;
  });
}

/* Le répertoire personnel : ce que la personne a trouvé et vérifié
 * elle-même. Validation minimale et honnête — une organisation et un
 * point d'entrée sont requis ; le reste est à sa main. */
function sophiaRprpValiderSaisie(saisie) {
  var erreurs = [];
  if (!saisie || !saisie.organisation || !saisie.organisation.trim()) erreurs.push('L’organisation est requise.');
  if (!saisie || !saisie.pointEntree || !saisie.pointEntree.trim()) erreurs.push('Le point d’entrée (adresse, courriel ou page) est requis.');
  return { valide: erreurs.length === 0, erreurs: erreurs };
}

var SOPHIA_RPRP_CLE_LS = 'sophia-rprp-perso-v1';
function sophiaRprpPersoLire() {
  try {
    var brut = localStorage.getItem(SOPHIA_RPRP_CLE_LS);
    var liste = brut ? JSON.parse(brut) : [];
    return Array.isArray(liste) ? liste : [];
  } catch (e) { return []; }
}
function sophiaRprpPersoEcrire(liste) {
  try { localStorage.setItem(SOPHIA_RPRP_CLE_LS, JSON.stringify(liste)); } catch (e) {}
}

if (typeof window !== 'undefined') {
  window.SOPHIA_RPRP_AUTORITES = SOPHIA_RPRP_AUTORITES;
  window.sophiaRprpEntreesPlateformes = sophiaRprpEntreesPlateformes;
  window.sophiaRprpToutesEntrees = sophiaRprpToutesEntrees;
  window.sophiaRprpFiltrer = sophiaRprpFiltrer;
  window.sophiaRprpValiderSaisie = sophiaRprpValiderSaisie;
  window.sophiaRprpPersoLire = sophiaRprpPersoLire;
  window.sophiaRprpPersoEcrire = sophiaRprpPersoEcrire;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SOPHIA_RPRP_AUTORITES: SOPHIA_RPRP_AUTORITES,
    sophiaRprpEntreesPlateformes: sophiaRprpEntreesPlateformes,
    sophiaRprpToutesEntrees: sophiaRprpToutesEntrees,
    sophiaRprpFiltrer: sophiaRprpFiltrer,
    sophiaRprpValiderSaisie: sophiaRprpValiderSaisie
  };
}
