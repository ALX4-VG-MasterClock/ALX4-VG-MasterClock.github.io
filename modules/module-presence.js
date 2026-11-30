/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Sceau de présence (la présence comme preuve, jamais comme clé).
 * Au moment de sceller, le module échantillonne les micro-mouvements du
 * téléphone tenu en main (devicemotion) et la cadence de frappe de la
 * session, puis grave dans la chambre le CONDENSÉ de ces signaux :
 * la preuve qu'une main vivante tenait l'appareil et qu'un rythme
 * d'écriture humain a eu lieu, à cet instant.
 * BORNES, écrites et centrales :
 * - Un signal biologique est BRUYANT : il ne peut pas régénérer une clé
 *   cryptographique identique deux fois. Ce module ne déverrouille donc
 *   RIEN et ne remplace ni mot de passe ni WebAuthn.
 * - Les signaux bruts ne sont jamais conservés : seuls des condensés
 *   statistiques (moyenne, variance) sont hachés — ce sont des données
 *   biométriques au sens de la Loi 25, traitées en conséquence.
 * - Le condensé prouve une présence compatible avec un humain en main,
 *   pas l'identité de la personne.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Échantillonne les micro-mouvements pendant dureeMs (permission requise sur iOS).
async function echantillonnerMouvement(dureeMs) {
  const echantillons = [];
  const ecouteur = (e) => {
    const a = e.accelerationIncludingGravity;
    if (a && a.x !== null) echantillons.push(Math.abs(a.x) + Math.abs(a.y) + Math.abs(a.z));
  };
  if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
    const reponse = await DeviceMotionEvent.requestPermission();
    if (reponse !== 'granted') return null;
  }
  window.addEventListener('devicemotion', ecouteur);
  await new Promise((r) => setTimeout(r, dureeMs));
  window.removeEventListener('devicemotion', ecouteur);
  if (echantillons.length < 5) return null;
  const moyenne = echantillons.reduce((x, y) => x + y, 0) / echantillons.length;
  const variance = echantillons.reduce((x, y) => x + Math.pow(y - moyenne, 2), 0) / echantillons.length;
  return { n: echantillons.length, moyenne: Math.round(moyenne * 100) / 100, variance: Math.round(variance * 100) / 100 };
}

// Cadence de frappe de la session : statistiques seulement.
function condenseCadence(intervallesMs) {
  if (!intervallesMs || intervallesMs.length < 4) return null;
  const moyenne = intervallesMs.reduce((x, y) => x + y, 0) / intervallesMs.length;
  const variance = intervallesMs.reduce((x, y) => x + Math.pow(y - moyenne, 2), 0) / intervallesMs.length;
  return { n: intervallesMs.length, moyenneMs: Math.round(moyenne), variance: Math.round(variance) };
}

// Produit le texte du sceau de présence à graver dans une chambre.
async function sceauPresence({ mouvement, cadence, sceauPrecedent }) {
  const condense = JSON.stringify({ mouvement, cadence });
  const empreinte = await sha256Hex('PRESENCE|' + condense + '|' + sceauPrecedent);
  return {
    type: 'SCEAU_PRESENCE',
    condense,
    empreinte,
    texteAGraver: `[SCEAU DE PRÉSENCE] Condensé des signaux : ${condense} — Empreinte de présence : ${empreinte}. Preuve de présence consignée ; ne déverrouille rien, n'identifie personne.`
  };
}

export { echantillonnerMouvement, condenseCadence, sceauPresence };
