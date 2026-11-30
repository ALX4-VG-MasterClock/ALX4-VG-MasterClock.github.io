/* Épreuve réelle : charge l'extension dans Chromium headless (--load-extension),
 * sert la page de test en local, visite la page (requêtes vers 2 domaines de
 * pisteurs réels + 1 domaine neutre, aucune donnée personnelle), puis lit le
 * rapport inverse rendu par la page du popup via le protocole CDP.
 * Usage : node tests/test-chrome.js [chemin-vers-chrome] */
'use strict';
const { spawn } = require('child_process');
const path = require('path');
const http = require('http');
const fs = require('fs');

const EXT = path.join(__dirname, '..');
const CHROME = process.argv[2] || '/opt/meta-chromium/chrome';
const PORT_HTTP = 8931;
const PORT_CDP = 9222;
const PROFIL = '/tmp/espion-inverse-profil-test';

function dormir(ms) { return new Promise(r => setTimeout(r, ms)); }

function servirLocal() {
  const types = { '.html': 'text/html; charset=utf-8' };
  const serveur = http.createServer((req, res) => {
    const nom = req.url.split('?')[0].replace(/^\/+/, '') || 'page-test.html';
    const fichier = path.join(__dirname, nom);
    fs.readFile(fichier, (err, data) => {
      if (err) { res.writeHead(404); res.end('introuvable'); return; }
      res.writeHead(200, { 'Content-Type': types[path.extname(fichier)] || 'application/octet-stream' });
      res.end(data);
    });
  });
  return new Promise(resolve => serveur.listen(PORT_HTTP, '127.0.0.1', () => resolve(serveur)));
}

async function jsonCdp(chemin, methode) {
  const r = await fetch('http://127.0.0.1:' + PORT_CDP + chemin, { method: methode || 'GET' });
  return r.json();
}

async function attendreCdp() {
  for (let i = 0; i < 40; i++) {
    try { return await jsonCdp('/json/version'); } catch (e) { await dormir(500); }
  }
  throw new Error('CDP injoignable');
}

/* Mini-client CDP sur WebSocket : envoie une commande, attend sa réponse. */
function sessionCdp(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let prochainId = 1;
    const enAttente = new Map();
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && enAttente.has(msg.id)) {
        enAttente.get(msg.id)(msg);
        enAttente.delete(msg.id);
      }
    };
    ws.onerror = reject;
    ws.onopen = () => resolve({
      appeler: (method, params) => new Promise(res => {
        const id = prochainId++;
        enAttente.set(id, res);
        ws.send(JSON.stringify({ id, method, params: params || {} }));
      }),
      fermer: () => ws.close()
    });
  });
}

async function evaluer(session, expression) {
  const rep = await session.appeler('Runtime.evaluate', {
    expression, returnByValue: true, awaitPromise: true
  });
  if (rep.result && rep.result.exceptionDetails) {
    throw new Error('Exception page : ' + JSON.stringify(rep.result.exceptionDetails).slice(0, 400));
  }
  return rep.result && rep.result.result ? rep.result.result.value : undefined;
}

(async function () {
  const serveur = await servirLocal();
  require('child_process').execSync('rm -rf ' + PROFIL);
  const args = [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage',
    '--user-data-dir=' + PROFIL,
    '--disable-extensions-except=' + EXT,
    '--load-extension=' + EXT,
    '--remote-debugging-port=' + PORT_CDP,
    'about:blank'
  ];
  const chrome = spawn(CHROME, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let erreurChrome = '';
  chrome.stderr.on('data', d => { erreurChrome += d.toString().slice(0, 2000); });
  try {
    await attendreCdp();
    console.log('Chromium headless démarré, CDP joignable.');

    /* Trouver l'identifiant de l'extension via ses cibles. */
    let extId = null;
    for (let i = 0; i < 20 && !extId; i++) {
      const cibles = await jsonCdp('/json/list');
      for (const c of cibles) {
        const m = (c.url || '').match(/chrome-extension:\/\/([a-z]+)\//);
        if (m) { extId = m[1]; break; }
      }
      if (!extId) await dormir(500);
    }
    if (!extId) throw new Error('Aucune cible chrome-extension:// visible — extension non chargée.');
    console.log('Extension chargée, identifiant : ' + extId);

    /* Ouvrir la page de test. */
    await jsonCdp('/json/new?' + encodeURIComponent('http://127.0.0.1:' + PORT_HTTP + '/page-test.html'), 'PUT');
    await dormir(7000); /* laisser les requêtes partir et être observées */

    /* Ouvrir la page du popup comme un onglet, trouver l'onglet de test,
     * puis recharger le popup avec ?tabId= et lire le rapport rendu. */
    const ciblePopup = await jsonCdp('/json/new?' + encodeURIComponent('chrome-extension://' + extId + '/popup/popup.html'), 'PUT');
    await dormir(1000);
    const session = await sessionCdp(ciblePopup.webSocketDebuggerUrl);
    await session.appeler('Runtime.enable');
    await evaluer(session,
      "chrome.tabs.query({}).then(function(ts){ var t = ts.find(function(x){ return x.url.indexOf('page-test.html') !== -1; });" +
      " if (t) { location.href = 'popup.html?tabId=' + t.id; } else { document.title = 'ONGLET-INTROUVABLE'; } });");
    await dormir(3000);
    const texte = await evaluer(session, 'document.body.innerText');
    session.fermer();

    console.log('----- Rapport rendu par le popup -----');
    console.log(texte);
    console.log('--------------------------------------');
    const attendus = ['google-analytics.com', 'connect.facebook.net', 'example.com', 'Google Analytics', 'Meta Pixel', 'non identifié'];
    let manquants = attendus.filter(a => texte.indexOf(a) === -1);
    if (manquants.length) {
      console.log('ÉCHEC : éléments absents du rapport : ' + manquants.join(', '));
      process.exitCode = 1;
    } else {
      console.log('SUCCÈS : les deux pisteurs réels et le domaine neutre sont rapportés, les identifiés sont nommés, le neutre est « non identifié ».');
    }
  } catch (e) {
    console.log('ÉCHEC de l\'épreuve Chromium : ' + e.message);
    if (erreurChrome) console.log('Sortie d\'erreur de Chromium (extrait) : ' + erreurChrome.slice(0, 800));
    process.exitCode = 1;
  } finally {
    chrome.kill('SIGKILL');
    serveur.close();
  }
})();
