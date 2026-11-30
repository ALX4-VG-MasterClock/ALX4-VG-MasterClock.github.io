// Épreuves du MECANISME-RAFRAICHISSEMENT-SOMMES dans un bac à sable (node vm).
import vm from 'node:vm';
import fs from 'node:fs';
const html = fs.readFileSync(process.argv[2], 'utf8');
const i = html.indexOf('MECANISME-RAFRAICHISSEMENT-SOMMES');
const debut = html.lastIndexOf('<script>', i);
const fin = html.indexOf('</script>', i);
const code = html.slice(debut + '<script>'.length, fin);
const ANCIEN = 'a'.repeat(64), NOUVEAU = 'b'.repeat(64);
let echecs = 0;
const assert = (c, m) => { if (!c) { echecs++; console.log('FAIL', m); } else console.log('PASS', m); };

function fabrique({ affiche, frais, rejette = false, marqueur = null }) {
  const store = new Map();
  if (marqueur) store.set('sophia-rafraichissement-v1', JSON.stringify(marqueur));
  const etat = { reloads: 0, fetchs: 0, ligne: { textContent: '', hidden: true, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } } };
  const sandbox = {
    document: {
      readyState: 'complete',
      getElementById: (id) => id === 'sceau-version-affiche' ? { textContent: affiche }
        : id === 'ligne-rafraichissement' ? etat.ligne : null,
      addEventListener: () => {},
    },
    sessionStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, v),
      removeItem: (k) => store.delete(k),
    },
    location: { reload: () => { etat.reloads++; } },
    fetch: () => { etat.fetchs++; return rejette ? Promise.reject(new Error('réseau absent'))
      : Promise.resolve({ text: () => Promise.resolve(frais) }); },
    console,
  };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return { etat, store };
}
const fraisAvec = (s) => `<span id="sceau-version-affiche">${s}</span>`;
const tick = () => new Promise((r) => setTimeout(r, 30));

// A — cache périmé : affichage immédiat, puis UN rechargement vers le sceau frais
{
  const { etat, store } = fabrique({ affiche: ANCIEN, frais: fraisAvec(NOUVEAU) });
  await tick();
  assert(etat.reloads === 1, 'A1 périmé → un rechargement');
  const m = JSON.parse(store.get('sophia-rafraichissement-v1'));
  assert(m.vers === NOUVEAU && m.depuis === ANCIEN, 'A2 marqueur = ancien → nouveau sceau');
  // second chargement après rechargement : la page fraîche s'affiche, ligne de transparence, pas de boucle
  const store2 = new Map(store);
  const etat2 = { reloads: 0, fetchs: 0, ligne: { textContent: '', hidden: true, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } } };
  const sandbox2 = {
    document: { readyState: 'complete', getElementById: (id) => id === 'sceau-version-affiche' ? { textContent: NOUVEAU } : id === 'ligne-rafraichissement' ? etat2.ligne : null, addEventListener: () => {} },
    sessionStorage: { getItem: (k) => (store2.has(k) ? store2.get(k) : null), setItem: (k, v) => store2.set(k, v), removeItem: (k) => store2.delete(k) },
    location: { reload: () => { etat2.reloads++; } },
    fetch: () => { etat2.fetchs++; return Promise.resolve({ text: () => Promise.resolve(fraisAvec(NOUVEAU)) }); },
    console,
  };
  vm.createContext(sandbox2); vm.runInContext(code, sandbox2); await tick();
  assert(etat2.reloads === 0 && etat.reloads + etat2.reloads === 1, 'A3/E pas de boucle : total des rechargements = 1');
  assert(etat2.ligne.hidden === false && etat2.ligne.textContent.includes('Affiché depuis l’état précédent') && etat2.ligne.textContent.includes(ANCIEN.slice(0, 16)) && etat2.ligne.textContent.includes(NOUVEAU.slice(0, 16)), 'A4 ligne de transparence avec les deux sommes');
  assert(!store2.has('sophia-rafraichissement-v1'), 'A5 marqueur effacé après le passage');
}
// B — cache à jour : aucun rechargement, aucune ligne
{
  const { etat, store } = fabrique({ affiche: NOUVEAU, frais: fraisAvec(NOUVEAU) });
  await tick();
  assert(etat.reloads === 0 && etat.ligne.hidden === true && !store.has('sophia-rafraichissement-v1'), 'B à jour → rien ne bouge');
}
// C — réseau absent : l'état en cache reste, aucune erreur bloquante
{
  const { etat } = fabrique({ affiche: ANCIEN, frais: '', rejette: true });
  await tick();
  assert(etat.reloads === 0 && etat.ligne.hidden === true, 'C hors ligne → état en cache, rien ne bloque');
}
// D — cache têtu : après le rechargement, le sceau affiché n'est pas le visé → état honnête, arrêt
{
  const { etat, store } = fabrique({ affiche: ANCIEN, frais: fraisAvec(NOUVEAU), marqueur: { depuis: ANCIEN, vers: NOUVEAU } });
  await tick();
  assert(etat.reloads === 0, 'D1 cache têtu → aucun nouveau rechargement');
  assert(etat.ligne.hidden === false && etat.ligne.textContent.includes('refuse encore'), 'D2 état honnête affiché');
  assert(!store.has('sophia-rafraichissement-v1'), 'D3 marqueur effacé (arrêt)');
}
// Vie privée / périmètre du mécanisme
assert(!code.includes('localStorage'), 'P1 le mécanisme ne touche pas à la mémoire locale');
assert(code.split('fetch(').length - 1 === 1 && code.includes("fetch('index.html'"), 'P2 un seul fetch, vers index.html du site lui-même');
assert(code.includes("cache: 'no-store'"), 'P3 la comparaison se fait sur la version fraîche (no-store)');
console.log(echecs === 0 ? 'MECANISME : TOUT PASS' : `MECANISME : ${echecs} ÉCHEC(S)`);
process.exit(echecs === 0 ? 0 : 1);
