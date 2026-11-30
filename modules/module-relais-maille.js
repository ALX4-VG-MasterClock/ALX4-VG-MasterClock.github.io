/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Relais maillé, couche d'appairage (première forme) : deux
 * appareils de confiance se relient directement par WebRTC, sans aucun
 * serveur — ni serveur de signalisation, ni relais de trafic. L'offre et
 * la réponse d'appairage voyagent dans un JETON DE SESSION qui se montre
 * en codes QR (découpé en trames numérotées, chaque trame tient dans un
 * vrai code QR du module QR du site) ou se colle en texte : c'est le même
 * jeton, deux transports. Aucun appel réseau hors la connexion
 * pair-à-pair elle-même ; aucun serveur STUN/TURN n'est configuré —
 * première forme pensée pour des appareils sur le même réseau local.
 * Le noyau de paquets chaînés du réseau maillé vit dans maille-noyau.js ;
 * ce module-ci est la couche d'appairage qui lui manquait. Les deux ne
 * sont pas encore branchés l'un à l'autre (borne écrite à la page).
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

// ---------- Jeton de session : JSON -> base64url, préfixe RMJ1. ----------

function octetsEnBase64url(octets) {
  let binaire = '';
  const PAS = 8192;
  for (let i = 0; i < octets.length; i += PAS) {
    binaire += String.fromCharCode.apply(null, octets.subarray(i, i + PAS));
  }
  return btoa(binaire).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64urlEnOctets(texte) {
  let b64 = String(texte).replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  const binaire = atob(b64);
  const octets = new Uint8Array(binaire.length);
  for (let i = 0; i < binaire.length; i++) octets[i] = binaire.charCodeAt(i);
  return octets;
}

// Encode un objet d'appairage { v:1, t:'offre'|'reponse', sdp:{type, sdp} }
// en jeton transportable (QR ou texte collé — le même jeton).
function encoderJeton(objet) {
  if (!objet || objet.v !== 1 || (objet.t !== 'offre' && objet.t !== 'reponse') ||
      !objet.sdp || typeof objet.sdp.sdp !== 'string' || typeof objet.sdp.type !== 'string') {
    throw new Error('Objet d’appairage incomplet : il faut v=1, un type (offre ou reponse) et une description SDP.');
  }
  const corps = { v: 1, t: objet.t, sdp: { type: objet.sdp.type, sdp: objet.sdp.sdp } };
  return 'RMJ1.' + octetsEnBase64url(new TextEncoder().encode(JSON.stringify(corps)));
}

function decoderJeton(texte) {
  if (typeof texte !== 'string') throw new Error('Le jeton doit être un texte.');
  const propre = texte.trim();
  if (!propre.startsWith('RMJ1.')) {
    throw new Error('Ce texte n’est pas un jeton du relais maillé (préfixe RMJ1. absent).');
  }
  let objet;
  try {
    objet = JSON.parse(new TextDecoder().decode(base64urlEnOctets(propre.slice(5))));
  } catch (e) {
    throw new Error('Jeton illisible : l’encodage est abîmé (copie incomplète ?).');
  }
  if (!objet || objet.v !== 1 || (objet.t !== 'offre' && objet.t !== 'reponse') ||
      !objet.sdp || typeof objet.sdp.sdp !== 'string') {
    throw new Error('Jeton incomplet : il manque la version, le type ou la description SDP.');
  }
  return objet;
}

// ---------- Trames QR : le jeton, découpé pour tenir dans de vrais QR ----------
// Un code QR du module QR du site (versions 1 à 10, niveau L) porte au plus
// 271 octets utiles. Une description SDP complète dépasse largement cette
// taille : le jeton voyage donc en trames numérotées « RM1.<session>.<i>.<n>.<morceau> »,
// affichées en boucle à l'écran et relues une à une à l'autre appareil.
// La session (6 caractères) regroupe les trames d'un même jeton ; elle se
// déduit du jeton lui-même (FNV-1a) — ce n'est pas un secret, juste une étiquette.

const TAILLE_MORCEAU_DEFAUT = 200; // caractères de données par trame (en-tête ≈ 17) -> trame ≤ ~220 octets

function identifiantSession(jeton) {
  let h = 0x811c9dc5;
  for (let i = 0; i < jeton.length; i++) {
    h ^= jeton.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return ('000000' + h.toString(16)).slice(-6);
}

function decouperEnTrames(jeton, tailleMorceau = TAILLE_MORCEAU_DEFAUT) {
  if (typeof jeton !== 'string' || !jeton.length) throw new Error('Aucun jeton à découper.');
  if (!(tailleMorceau >= 32)) throw new Error('La taille de morceau est trop petite.');
  const sid = identifiantSession(jeton);
  const n = Math.ceil(jeton.length / tailleMorceau);
  const trames = [];
  for (let i = 0; i < n; i++) {
    trames.push('RM1.' + sid + '.' + (i + 1) + '.' + n + '.' + jeton.slice(i * tailleMorceau, (i + 1) * tailleMorceau));
  }
  return trames;
}

function nouvelAccumulateurTrames() {
  return { session: null, total: 0, morceaux: new Map() };
}

// Ajoute une trame lue (QR ou texte collé). Retourne l'état d'avancement.
// Une trame d'une autre session est refusée ; un doublon est ignoré sans casse.
function ajouterTrame(acc, trame) {
  if (typeof trame !== 'string') throw new Error('La trame doit être un texte.');
  const morceaux = trame.trim().split('.');
  if (morceaux.length < 5 || morceaux[0] !== 'RM1') {
    throw new Error('Ce texte n’est pas une trame du relais maillé (forme RM1.<session>.<i>.<n>.<morceau>).');
  }
  const session = morceaux[1];
  const indice = parseInt(morceaux[2], 10);
  const total = parseInt(morceaux[3], 10);
  const donnee = morceaux.slice(4).join('.');
  if (!/^[0-9a-f]{6}$/.test(session) || !(indice >= 1) || !(total >= 1) || indice > total || !donnee) {
    throw new Error('Trame mal formée : session, indice ou total illisible.');
  }
  if (acc.session === null) {
    acc.session = session; acc.total = total;
  } else {
    if (session !== acc.session) throw new Error('Cette trame appartient à une autre session d’appairage.');
    if (total !== acc.total) throw new Error('Cette trame annonce un autre nombre total de trames.');
  }
  const doublon = acc.morceaux.has(indice);
  if (!doublon) acc.morceaux.set(indice, donnee);
  return { acceptee: !doublon, doublon, recues: acc.morceaux.size, total: acc.total, complet: acc.morceaux.size === acc.total };
}

function jetonDepuisAccumulateur(acc) {
  if (!acc || acc.session === null || acc.morceaux.size !== acc.total) {
    const recues = acc ? acc.morceaux.size : 0;
    const total = acc ? acc.total : 0;
    throw new Error('Trames incomplètes : ' + recues + ' reçue(s) sur ' + total + ' — il en manque pour reformer le jeton.');
  }
  let jeton = '';
  for (let i = 1; i <= acc.total; i++) jeton += acc.morceaux.get(i);
  return jeton;
}

function reassemblerTrames(trames) {
  const acc = nouvelAccumulateurTrames();
  for (const t of trames) ajouterTrame(acc, t);
  return jetonDepuisAccumulateur(acc);
}

// ---------- WebRTC : la connexion pair-à-pair (navigateur) ----------
// Aucun serveur : pas de STUN, pas de TURN. Les candidats ICE sont les
// adresses locales des deux appareils — même réseau local, première forme.

function configurationRelais() {
  return { iceServers: [] };
}

// Attend que la collecte ICE soit terminée (ou le délai écoulé) pour que la
// description locale portée par le jeton soit complète et autonome :
// la signalisation se fait en un seul voyage, sans ruissellement (non-trickle).
function attendreDescriptionLocale(pc, delaiMs = 4000) {
  return new Promise((resolve) => {
    if (pc.iceGatheringState === 'complete') { resolve(pc.localDescription); return; }
    let fini = false;
    const terminer = () => { if (!fini) { fini = true; resolve(pc.localDescription); } };
    pc.addEventListener('icegatheringstatechange', () => {
      if (pc.iceGatheringState === 'complete') terminer();
    });
    setTimeout(terminer, delaiMs);
  });
}

// Appareil A : crée le canal de données « relais-maille » et l'offre.
// Retourne { jeton, canal } — le canal s'ouvre quand B aura répondu et que
// terminerAppairage aura été appelé avec le jeton de réponse.
async function creerOffre(pc) {
  const canal = pc.createDataChannel('relais-maille');
  const offre = await pc.createOffer();
  await pc.setLocalDescription(offre);
  const locale = await attendreDescriptionLocale(pc);
  const jeton = encoderJeton({ v: 1, t: 'offre', sdp: { type: locale.type, sdp: locale.sdp } });
  return { jeton, canal };
}

// Appareil B : reçoit le jeton d'offre, produit le jeton de réponse.
// Le canal arrive chez B par l'événement « datachannel » de sa connexion.
async function accepterOffre(pc, jetonOffre) {
  const objet = decoderJeton(jetonOffre);
  if (objet.t !== 'offre') throw new Error('Ce jeton n’est pas une offre d’appairage.');
  await pc.setRemoteDescription({ type: objet.sdp.type, sdp: objet.sdp.sdp });
  const reponse = await pc.createAnswer();
  await pc.setLocalDescription(reponse);
  const locale = await attendreDescriptionLocale(pc);
  return { jetonReponse: encoderJeton({ v: 1, t: 'reponse', sdp: { type: locale.type, sdp: locale.sdp } }) };
}

// Appareil A : reçoit le jeton de réponse et termine l'appairage.
async function terminerAppairage(pc, jetonReponse) {
  const objet = decoderJeton(jetonReponse);
  if (objet.t !== 'reponse') throw new Error('Ce jeton n’est pas une réponse d’appairage.');
  await pc.setRemoteDescription({ type: objet.sdp.type, sdp: objet.sdp.sdp });
}

export {
  encoderJeton, decoderJeton,
  identifiantSession, decouperEnTrames,
  nouvelAccumulateurTrames, ajouterTrame, jetonDepuisAccumulateur, reassemblerTrames,
  configurationRelais, attendreDescriptionLocale,
  creerOffre, accepterOffre, terminerAppairage
};
