/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le Récif : alertes collectives anonymes et sceau collectif.
 * Quand le Prisme détecte la même clause abusive chez N citoyens, leurs
 * téléphones produisent des empreintes d'alerte SANS donnée personnelle
 * (entreprise + atome + sceau du constat). Le sceau collectif est la
 * racine de Merkle de l'ensemble des alertes : il prouve combien
 * d'alertes distinctes le composent et que chacune y est, sans les
 * exposer une à une.
 * Bornes : le transport (WebRTC, Bluetooth, QR) déplace ces empreintes —
 * il ne crée pas la confiance ; un même citoyen avec deux appareils
 * compte deux fois ici. La preuve que N personnes DISTINCTES ont constaté
 * (divulgation nulle de connaissance) reste un problème ouvert, nommé
 * comme tel : ce module prouve un ensemble d'alertes vérifiables,
 * pas l'unicité des personnes.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// alerte : aucune donnée personnelle — l'entreprise, l'atome, le sceau du constat local.
async function creerAlerte({ entreprise, atomeId, sceauConstat }) {
  const horodatageISO = new Date().toISOString();
  const sceau = await sha256Hex([entreprise, atomeId, sceauConstat, horodatageISO].join('|'));
  return { entreprise, atomeId, sceauConstat, horodatageISO, sceau };
}

async function verifierAlerte(a) {
  return (await sha256Hex([a.entreprise, a.atomeId, a.sceauConstat, a.horodatageISO].join('|'))) === a.sceau;
}

async function racineMerkle(sceaux) {
  if (!sceaux.length) return '0'.repeat(64);
  let niveau = [...sceaux].sort();
  while (niveau.length > 1) {
    if (niveau.length % 2) niveau.push(niveau[niveau.length - 1]);
    const suivant = [];
    for (let i = 0; i < niveau.length; i += 2) {
      suivant.push(await sha256Hex(niveau[i] + niveau[i + 1]));
    }
    niveau = suivant;
  }
  return niveau[0];
}

// Le sceau collectif d'un ensemble d'alertes vérifiées une à une.
async function sceauCollectif(alertes) {
  const valides = [];
  const rejetees = [];
  for (const a of alertes) (await verifierAlerte(a)) ? valides.push(a) : rejetees.push(a.sceau);
  return {
    nombreAlertes: valides.length,
    racine: await racineMerkle(valides.map((a) => a.sceau)),
    rejetees,
    portee: 'Ensemble d\u2019alertes vérifiables — l\u2019unicité des personnes n\u2019est pas démontrée par ce sceau.'
  };
}

export { creerAlerte, verifierAlerte, sceauCollectif };
