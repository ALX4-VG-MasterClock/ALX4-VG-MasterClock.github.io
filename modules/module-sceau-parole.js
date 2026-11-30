/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Sceau de Parole (engagement d'honneur vérifiable).
 * Deux personnes rédigent un engagement court ; chacune y appose sa
 * signature locale (WebAuthn du téléphone, à brancher à la création) ;
 * la preuve entière tient dans le lien : l'engagement et son sceau sont
 * encodés dans l'adresse même. Rien n'est stocké sur aucun serveur —
 * tant que le lien existe, l'engagement se relit et se recalcule.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// engagement : { partieA, partieB, texte, dateLimiteISO, signatures: {A: '', B: ''} }
async function creerEngagement(engagement) {
  const horodatageISO = new Date().toISOString();
  const corps = [engagement.partieA, engagement.partieB, engagement.texte, engagement.dateLimiteISO, horodatageISO].join('|');
  return { ...engagement, horodatageISO, sceau: await sha256Hex(corps) };
}

function encoderLien(engagementScelle, baseUrl) {
  const json = JSON.stringify(engagementScelle);
  const code = btoa(String.fromCharCode(...new TextEncoder().encode(json)));
  return `${baseUrl}#parole=${encodeURIComponent(code)}`;
}

function decoderLien(url) {
  const m = url.match(/#parole=([^&]+)/);
  if (!m) return null;
  const octets = Uint8Array.from(atob(decodeURIComponent(m[1])), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(octets));
}

async function verifierEngagement(e) {
  const corps = [e.partieA, e.partieB, e.texte, e.dateLimiteISO, e.horodatageISO].join('|');
  return (await sha256Hex(corps)) === e.sceau;
}

export { creerEngagement, encoderLien, decoderLien, verifierEngagement };
