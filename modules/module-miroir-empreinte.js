/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Miroir de mon empreinte (audit d'exposition silencieuse).
 * Montre au visiteur, en local et sans rien envoyer, ce que son navigateur
 * révèle à n'importe quel site : écran, fuseau, langue, plateforme,
 * signature WebGL, empreinte canvas, contexte audio. L'identifiant de
 * pistage affiché est le SHA-256 de l'ensemble — calculé et gardé ici.
 * Aucune donnée ne quitte l'appareil : le miroir regarde, il ne rapporte pas.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function signatureWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
    if (!gl) return 'indisponible';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const vendeur = ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR);
    const moteur = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    return `${vendeur} / ${moteur}`;
  } catch { return 'indisponible'; }
}

function empreinteCanvas() {
  try {
    const c = document.createElement('canvas');
    const x = c.getContext('2d');
    x.textBaseline = 'top';
    x.font = '14px Arial';
    x.fillText('SoPHIa — miroir', 2, 2);
    return c.toDataURL().slice(-64);
  } catch { return 'indisponible'; }
}

async function auditerExposition() {
  const signaux = {
    ecran: `${screen.width}x${screen.height}x${screen.colorDepth}`,
    fenetre: `${innerWidth}x${innerHeight}`,
    fuseau: Intl.DateTimeFormat().resolvedOptions().timeZone,
    langue: navigator.language,
    langues: (navigator.languages || []).join(','),
    plateforme: navigator.platform || 'inconnue',
    coeurs: navigator.hardwareConcurrency || 'inconnu',
    memoireAppareil: navigator.deviceMemory || 'inconnue',
    webgl: signatureWebGL(),
    canvas: empreinteCanvas(),
    tactile: navigator.maxTouchPoints
  };
  if (navigator.getBattery) {
    try { const b = await navigator.getBattery(); signaux.batterie = `${Math.round(b.level * 100)}%`; }
    catch { /* signal absent */ }
  }
  const identifiantPistage = await sha256Hex(JSON.stringify(signaux));
  return { signaux, identifiantPistage };
}

export { auditerExposition };
