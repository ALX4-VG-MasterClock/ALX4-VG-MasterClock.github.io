/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Appareil photo de preuve (capture certifiée à la source).
 * La prise de vue se fait DANS la page (getUserMedia) : l'image brute du
 * capteur est hachée avant tout enregistrement en galerie, puis livrée en
 * paquet indivisible : preuve.png + certificat.json (sceau, sceau précédent
 * de la chaîne du visiteur, date, instructions de recalcul).
 * Couche optionnelle, avec sa borne : l'incrustation du sceau dans les
 * pixels (stéganographie LSB) ne survit pas à une recompression (JPEG,
 * réseaux sociaux) — le certificat.json, lui, reste la preuve portable.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256HexBytes(buffer) {
  const buf = await crypto.subtle.digest('SHA-256', buffer);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Prend un flux vidéo déjà autorisé par l'utilisateur et produit le paquet.
async function capturerPreuve(video, { prevSceau }) {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  const octets = await blob.arrayBuffer();
  const sceau = await sha256HexBytes(octets);
  const certificat = {
    version: 1,
    auteur: 'Capture certifiée — atelier SoPHIa',
    dateCaptureISO: new Date().toISOString(),
    prevSceau,
    sceauImage: sceau,
    verification: 'Recalculer le SHA-256 de preuve.png : il doit égaler sceauImage, chaîné à prevSceau.'
  };
  return { imageBlob: blob, certificat };
}

export { capturerPreuve };
