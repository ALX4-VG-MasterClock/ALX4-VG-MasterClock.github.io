/*!
 * ============================================================================
 * PROJET : SoPHIa — Module partagé « Journal chaîné local »
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * ----------------------------------------------------------------------------
 * Construction ordonnée le 30 novembre 2026 (11 h 14 : « on les retient
 * toutes ») : les quatre outils retenus — Détecteur d’interfaces truquées,
 * Révélateur de prix, Horloge de demande, Veilleur de changements — tiennent
 * chacun leur journal local chaîné par ce module partagé, selon la même
 * convention que le journal du Contre-espion :
 *
 *   texte canonique d’une entrée = seq|horodatage|type|détail
 *   sceau  = SHA-256(prev + texte canonique)   (prev du 1er maillon : GENÈSE)
 *   digest = SHA-256(digest précédent + sceau) (digest initial : GENÈSE)
 *
 * Le journal vit sur l’appareil de la personne (localStorage quand il est
 * disponible, mémoire sinon) ; il est exportable en JSON et revérifiable :
 * la revérification recalcule chaque sceau et le digest, et répond MATCH
 * ou ÉCART (avec l’indice du premier maillon qui ne recalcule pas).
 *
 * BORNE : la chaîne prouve l’intégrité des entrées depuis leur scellement
 * — qu’elles n’ont pas été retouchées —, jamais la vérité du monde
 * extérieur qu’elles décrivent. Aucun appel réseau.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d’Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */
'use strict';

/* SHA-256 hexadécimal — WebCrypto, présent au navigateur et à Node ≥ 19. */
async function sophiaSha256Hex(texte) {
  var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  var octets = new Uint8Array(buf);
  var hex = '';
  for (var i = 0; i < octets.length; i++) {
    hex += (octets[i] < 16 ? '0' : '') + octets[i].toString(16);
  }
  return hex;
}

/* Le texte canonique d’une entrée de journal — la forme exacte qui est
 * hachée. Tout changement de forme changerait les sceaux : elle est donc
 * figée ici, une seule fois, pour tous les outils. */
function sophiaJournalTexteCanonique(entree) {
  return entree.seq + '|' + entree.horodatage + '|' + entree.type + '|' + entree.detail;
}

/* Crée un journal chaîné adossé à une clé de stockage locale.
 * cleStockage : clé localStorage (une par outil) ; si le stockage est
 * indisponible (navigation privée, Node), le journal vit en mémoire. */
function sophiaJournalCreer(cleStockage) {
  var journal = { entrees: [], digest: 'GENÈSE' };

  function charger() {
    try {
      var brut = localStorage.getItem(cleStockage);
      if (brut) {
        var lu = JSON.parse(brut);
        if (lu && Array.isArray(lu.entrees) && typeof lu.digest === 'string') {
          journal = lu;
        }
      }
    } catch (e) { /* stockage indisponible : journal en mémoire */ }
  }
  function sauver() {
    try { localStorage.setItem(cleStockage, JSON.stringify(journal)); } catch (e) { /* en mémoire */ }
  }
  charger();

  return {
    cle: cleStockage,
    entrees: function () { return journal.entrees.slice(); },
    digest: function () { return journal.digest; },

    /* Verse une entrée et la scelle. horodatage optionnel (ISO) — les
     * épreuves le fournissent pour être déterministes. */
    ajouter: async function (type, detail, horodatage) {
      var seq = journal.entrees.length;
      var prev = seq === 0 ? 'GENÈSE' : journal.entrees[seq - 1].sceau;
      var entree = {
        seq: seq,
        horodatage: horodatage || new Date().toISOString(),
        type: type,
        detail: detail,
        sceau: null
      };
      entree.sceau = await sophiaSha256Hex(prev + sophiaJournalTexteCanonique(entree));
      journal.digest = await sophiaSha256Hex(journal.digest + entree.sceau);
      journal.entrees.push(entree);
      sauver();
      return entree;
    },

    /* Recalcule la chaîne entière : MATCH si chaque sceau et le digest
     * concordent, ÉCART sinon (indice = premier maillon fautif, ou -1 si
     * seul le digest final diffère). */
    verifier: async function () {
      var prev = 'GENÈSE';
      var digest = 'GENÈSE';
      for (var i = 0; i < journal.entrees.length; i++) {
        var e = journal.entrees[i];
        var sceau = await sophiaSha256Hex(prev + sophiaJournalTexteCanonique(e));
        if (sceau !== e.sceau) {
          return { statut: 'ÉCART', indice: i, total: journal.entrees.length, digest: journal.digest };
        }
        digest = await sophiaSha256Hex(digest + sceau);
        prev = sceau;
      }
      if (digest !== journal.digest) {
        return { statut: 'ÉCART', indice: -1, total: journal.entrees.length, digest: journal.digest };
      }
      return { statut: 'MATCH', indice: null, total: journal.entrees.length, digest: journal.digest };
    },

    /* La pièce exportable : la formule, le digest et les entrées. */
    exporter: function () {
      return {
        format: 'sophia-journal-chaine-v1',
        cle: cleStockage,
        formule: 'sceau = SHA-256(prev + seq|horodatage|type|détail) ; digest = SHA-256(digest précédent + sceau) ; prev et digest du premier maillon = GENÈSE',
        digest: journal.digest,
        entrees: journal.entrees
      };
    },

    reinitialiser: function () {
      journal = { entrees: [], digest: 'GENÈSE' };
      try { localStorage.removeItem(cleStockage); } catch (e) { /* en mémoire */ }
    },

    /* Réservé aux épreuves : remplace le contenu (par ex. une copie
     * altérée) sans passer par le stockage. */
    _chargerObjet: function (objet) {
      journal = { entrees: objet.entrees.slice(), digest: objet.digest };
    }
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    sophiaSha256Hex: sophiaSha256Hex,
    sophiaJournalTexteCanonique: sophiaJournalTexteCanonique,
    sophiaJournalCreer: sophiaJournalCreer
  };
}
