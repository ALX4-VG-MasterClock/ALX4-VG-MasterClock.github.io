/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le Prisme SoPHIa, moteur 1 : atomes sémantiques scellés.
 * Le texte d'un contrat ou d'une politique est découpé en atomes de sens
 * (les clauses qui comptent sous la Loi 25), chaque atome est scellé et
 * chaîné : deux versions d'un même document se comparent atome par atome,
 * et une reformulation qui change le sens sans changer l'air du texte
 * fait diverger l'atome correspondant.
 * Borne, écrite au rapport : l'extraction est faite par des RÈGLES LOCALES
 * (motifs de clauses), pas par un modèle de langage embarqué. Elle repère
 * les clauses connues ; elle ne comprend pas les tournures nouvelles.
 * La formule reste SHA-256 du précédent et du contenu — sans φ.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

const ATOMES = [
  { id: 'conservation', nom: 'Délai de conservation', motifs: [/conserv(ons|er|ation)/i, /gard(ons|er) (vos|les|ces) (données|renseignements)/i, /supprim(ons|er) (après|au bout)/i] },
  { id: 'transfert-hors-quebec', nom: 'Transfert hors Québec', motifs: [/transfér(ons|er).*?(à l\u2019extérieur|hors du Québec|autre pays)/i, /héberg(é|ement).*?(États-Unis|Europe|à l\u2019étranger)/i] },
  { id: 'profilage', nom: 'Profilage et pistage', motifs: [/profilage/i, /publicité (ciblée|personnalisée)/i, /suiv(i|re) votre (activité|navigation)/i] },
  { id: 'decision-automatisee', nom: 'Décision automatisée', motifs: [/décision (automatisée|fondée exclusivement sur un traitement automatisé)/i, /algorithme.*décid/i] },
  { id: 'renonciation', nom: 'Renonciation et arbitrage', motifs: [/renonce[rz]? (à|au)/i, /arbitrage (obligatoire|contraignant)/i, /renonciation aux recours/i] },
  { id: 'partage-tiers', nom: 'Partage à des tiers', motifs: [/partage(ons|ons avec| avec) (des|nos) partenaires/i, /vend(ons|re) vos (données|renseignements)/i, /tiers (publicitaires|commerciaux)/i] },
  { id: 'consentement-defaut', nom: 'Consentement par défaut', motifs: [/activé par défaut/i, /pré-?coch(é|ée)/i, /sauf si vous (désactivez|refusez)/i] },
  { id: 'mineurs', nom: 'Enfants et mineurs', motifs: [/moins de (14|16|18) ans/i, /enfants/i, /mineurs/i] },
  { id: 'securite-incident', nom: 'Incidents de sécurité', motifs: [/incident de (sécurité|confidentialité)/i, /violation de données/i, /accès non autorisé/i] },
  { id: 'droits-personne', nom: 'Droits de la personne concernée', motifs: [/droit d\u2019accès/i, /rectification/i, /retirer (votre|ton) consentement/i, /portabilité/i] }
];

function extraireAtomes(texte) {
  const trouves = [];
  for (const a of ATOMES) {
    const passages = [];
    for (const m of a.motifs) {
      for (const occ of texte.matchAll(new RegExp(m.source, 'gi'))) {
        const debut = Math.max(0, occ.index - 80);
        passages.push(texte.slice(debut, occ.index + 160).replace(/\s+/g, ' ').trim());
      }
    }
    if (passages.length) trouves.push({ id: a.id, nom: a.nom, occurrences: passages.length, passages });
  }
  return trouves;
}

async function chainerAtomes(atomes, prevSceau) {
  const chaines = [];
  let prev = prevSceau;
  for (const a of atomes) {
    const corps = [prev, a.id, a.nom, a.passages.join('¶')].join('|');
    const sceau = await sha256Hex(corps);
    chaines.push({ id: a.id, nom: a.nom, occurrences: a.occurrences, prevSceau: prev, sceau });
    prev = sceau;
  }
  return { chaines, tete: prev };
}

function comparerAtomes(rapportA, rapportB) {
  const parId = (r) => Object.fromEntries(r.chaines.map((c) => [c.id, c.sceau]));
  const A = parId(rapportA), B = parId(rapportB);
  const ids = new Set([...Object.keys(A), ...Object.keys(B)]);
  return [...ids].map((id) => ({
    id,
    verdict: !(id in A) ? 'NOUVEAU dans la version récente' : !(id in B) ? 'DISPARU de la version récente' : A[id] === B[id] ? 'INCHANGÉ' : 'MODIFIÉ'
  }));
}

export { extraireAtomes, chainerAtomes, comparerAtomes, ATOMES };
