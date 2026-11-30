// Harnais local d'épreuve — module-relais-maille.js (Node, aucun réseau).
// Éprouve la LOGIQUE d'appairage : jeton de session (encodage/décodage),
// découpage en trames, encodage réel de chaque trame par le module QR du
// site (module-qr.js, versions 1 à 10), réassemblage (ordre mélangé,
// doublon, trame étrangère, trame manquante).
// Ce que Node ne peut pas éprouver : RTCPeerConnection n'existe pas en
// Node — l'établissement réel du canal est éprouvé dans la page elle-même
// (épreuve « deux pairs, une seule page »), et l'appairage entre deux
// appareils distincts reste à faire. Le harnais ne maquille rien de tout ça.
// Usage : node test-relais-maille.mjs — code de sortie 0 si tout passe.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));

function chargerModule(chemin, noms) {
  let code = readFileSync(chemin, 'utf8');
  code = code.replace(/export\s*\{[^}]*\};?\s*$/, '');
  return new Function(code + '\nreturn { ' + noms.join(', ') + ' };')();
}

const R = chargerModule(join(ICI, 'modules', 'module-relais-maille.js'),
  ['encoderJeton', 'decoderJeton', 'identifiantSession', 'decouperEnTrames',
   'nouvelAccumulateurTrames', 'ajouterTrame', 'jetonDepuisAccumulateur', 'reassemblerTrames']);
const Q = chargerModule(join(ICI, 'modules', 'module-qr.js'), ['encoderQR']);

let passes = 0, echecs = 0;
function verdict(nom, ok, detail = '') {
  if (ok) { passes++; console.log('PASS  ' + nom + (detail ? ' — ' + detail : '')); }
  else { echecs++; console.log('ÉCHEC ' + nom + (detail ? ' — ' + detail : '')); }
}

// --- Fixture : une description SDP d'offre WebRTC réaliste (canal de données,
// candidats hôtes d'un réseau local). Elle ne sert que de charge utile :
// le harnais éprouve le transport du jeton, pas la négociation elle-même. ---
const SDP_EXEMPLE = [
  'v=0',
  'o=- 4611733050430602916 2 IN IP4 127.0.0.1',
  's=-',
  't=0 0',
  'a=group:BUNDLE 0',
  'a=extmap-allow-mixed',
  'a=msid-semantic: WMS',
  'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
  'c=IN IP4 0.0.0.0',
  'a=candidate:842163049 1 udp 1677729535 192.168.1.42 51234 typ host generation 0 network-cost 999',
  'a=candidate:2186093587 1 udp 1677729535 10.0.0.8 51235 typ host generation 0 network-cost 999',
  'a=ice-ufrag:AbCd',
  'a=ice-pwd:efGhIjKlMnOpQrStUvWxYz0123456789',
  'a=ice-options:trickle',
  'a=fingerprint:sha-256 12:34:56:78:9A:BC:DE:F0:12:34:56:78:9A:BC:DE:F0:12:34:56:78:9A:BC:DE:F0:12:34:56:78:9A:BC:DE:F0',
  'a=setup:actpass',
  'a=mid:0',
  'a=sctp-port:5000',
  'a=max-message-size:262144',
  ''
].join('\r\n');

const objetOffre = { v: 1, t: 'offre', sdp: { type: 'offer', sdp: SDP_EXEMPLE } };
const jeton = R.encoderJeton(objetOffre);
console.log('Jeton d’offre : ' + jeton.length + ' caractères (SDP de ' + SDP_EXEMPLE.length + ' caractères).');

// 1. Aller-retour du jeton.
{
  const relu = R.decoderJeton(jeton);
  verdict('Jeton : encodage puis décodage', relu.t === 'offre' && relu.sdp.type === 'offer' && relu.sdp.sdp === SDP_EXEMPLE,
    'SDP retrouvée à l’octet près');
}

// 2. Jetons invalides refusés.
{
  let refuses = 0;
  for (const mauvais of ['bonjour', 'RMJ1.!!!', 'RMJ1.' + Buffer.from('{"v":1}').toString('base64url'), '']) {
    try { R.decoderJeton(mauvais); } catch (e) { refuses++; }
  }
  verdict('Jeton : textes invalides refusés', refuses === 4, refuses + '/4 refusés avec un message');
}

// 3. Découpage en trames + chaque trame tient dans un VRAI code QR du site.
const trames = R.decouperEnTrames(jeton);
{
  const longueurMax = Math.max(...trames.map(t => t.length));
  verdict('Trames : découpage', trames.length >= 2 && longueurMax <= 240,
    trames.length + ' trames, la plus longue fait ' + longueurMax + ' caractères');
  let versions = [];
  let toutesEncodables = true;
  for (const trame of trames) {
    try { versions.push(Q.encoderQR(trame, 'L').version); }
    catch (e) { toutesEncodables = false; }
  }
  verdict('Trames : chacune encodable en vrai QR (module QR du site, niveau L)',
    toutesEncodables && versions.every(v => v >= 1 && v <= 10),
    'versions de QR utilisées : ' + versions.join(', '));
}

// 4. Réassemblage : ordre mélangé + un doublon.
{
  const melange = [...trames].reverse();
  melange.splice(2, 0, trames[0]); // doublon de la trame 1
  let ok = false;
  try { ok = R.reassemblerTrames(melange) === jeton; } catch (e) { ok = false; }
  verdict('Trames : réassemblage (ordre inversé + doublon)', ok, 'jeton reformé à l’identique');
}

// 5. Accumulateur : incomplet d’abord, trame étrangère refusée, puis complet.
{
  const acc = R.nouvelAccumulateurTrames();
  let etat = null;
  for (const t of trames.slice(0, -1)) etat = R.ajouterTrame(acc, t);
  let incompletOk = etat && etat.complet === false;
  let leveeIncomplet = false;
  try { R.jetonDepuisAccumulateur(acc); } catch (e) { leveeIncomplet = true; }
  verdict('Accumulateur : état incomplet signalé', incompletOk && leveeIncomplet,
    etat.recues + '/' + etat.total + ' trames — le jeton refuse de se reformer');

  const autreJeton = R.encoderJeton({ v: 1, t: 'reponse', sdp: { type: 'answer', sdp: SDP_EXEMPLE } });
  const trameEtrangere = R.decouperEnTrames(autreJeton)[0];
  let leveeEtrangere = false;
  try { R.ajouterTrame(acc, trameEtrangere); } catch (e) { leveeEtrangere = true; }
  verdict('Accumulateur : trame d’une autre session refusée', leveeEtrangere);

  etat = R.ajouterTrame(acc, trames[trames.length - 1]);
  let okFinal = false;
  try { okFinal = etat.complet === true && R.jetonDepuisAccumulateur(acc) === jeton; } catch (e) { okFinal = false; }
  verdict('Accumulateur : complété par la dernière trame', okFinal, 'jeton reformé à l’identique');
}

// 6. L'identifiant de session est stable et distingue deux jetons.
{
  const sid1 = R.identifiantSession(jeton);
  const sid2 = R.identifiantSession(jeton);
  const sidAutre = R.identifiantSession(R.encoderJeton({ v: 1, t: 'reponse', sdp: { type: 'answer', sdp: SDP_EXEMPLE } }));
  verdict('Session : identifiant stable et distinct', sid1 === sid2 && sid1 !== sidAutre,
    'session de l’offre : ' + sid1);
}

console.log('\nRésumé : ' + passes + ' épreuve(s) réussie(s), ' + echecs + ' échec(s).');
console.log('Non éprouvé ici (nommé, pas maquillé) : RTCPeerConnection est absent de Node —');
console.log('l’établissement du canal s’éprouve dans la page (deux pairs, une page) ;');
console.log('l’appairage entre deux appareils distincts reste à éprouver.');
process.exit(echecs === 0 ? 0 : 1);
