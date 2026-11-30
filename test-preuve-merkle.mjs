// Harnais local d'épreuve — module-preuve-merkle.js (Node, aucun réseau).
// Jeu d'essai réel : les 97 sceaux du Registre des promesses de Sainte-Martine
// (assets/registre-engagements-sainte-martine.jsonl, fichier du chantier).
// Usage : node test-preuve-merkle.mjs — code de sortie 0 si tout passe.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));

// Charge un module du site (ES module à export final) dans le harnais :
// on retire la ligne d'export et on récupère les fonctions nommées.
function chargerModule(chemin, noms) {
  let code = readFileSync(chemin, 'utf8');
  code = code.replace(/export\s*\{[^}]*\};?\s*$/, '');
  return new Function(code + '\nreturn { ' + noms.join(', ') + ' };')();
}

const M = chargerModule(join(ICI, 'modules', 'module-preuve-merkle.js'),
  ['construireArbre', 'racineDepuisFeuilles', 'genererPreuve', 'verifierPreuve', 'empreinteFeuille']);

// --- Le jeu d'essai : les sceaux du registre, dans l'ordre du fichier ---
const lignes = readFileSync(join(ICI, 'assets', 'registre-engagements-sainte-martine.jsonl'), 'utf8')
  .split('\n').map(s => s.trim()).filter(Boolean);
const registres = lignes.map(s => JSON.parse(s));
const feuilles = registres.map(r => r.sceau);

let passes = 0, echecs = 0;
function verdict(nom, ok, detail = '') {
  if (ok) { passes++; console.log('PASS  ' + nom + (detail ? ' — ' + detail : '')); }
  else { echecs++; console.log('ÉCHEC ' + nom + (detail ? ' — ' + detail : '')); }
}

console.log('Jeu d’essai : ' + feuilles.length + ' feuilles (sceaux du Registre des promesses).');

const arbre = await M.construireArbre(feuilles);
console.log('Racine de Merkle calculée : ' + arbre.racine);
console.log('Niveaux de l’arbre : ' + arbre.niveaux.map(n => n.length).join(' → '));
verdict('Construction de l’arbre', typeof arbre.racine === 'string' && arbre.racine.length === 64,
  'racine ' + arbre.racine.slice(0, 16) + '…');

const racine2 = await M.racineDepuisFeuilles(feuilles);
verdict('Racine reproductible (deuxième calcul indépendant)', racine2 === arbre.racine);

// Preuves ciblées : premier, milieu, dernier (la tête de chaîne du registre).
for (const indice of [0, 41, feuilles.length - 1]) {
  const preuve = await M.genererPreuve(feuilles, indice);
  const ok = await M.verifierPreuve(preuve);
  verdict('Preuve d’inclusion, indice ' + indice + ' (' + registres[indice].id + ', résolution ' +
    registres[indice].resolution + ')', ok === true,
    'chemin de ' + preuve.chemin.length + ' étape(s) → MATCH');
}

// Toutes les feuilles, une à une.
let toutes = 0;
for (let i = 0; i < feuilles.length; i++) {
  const p = await M.genererPreuve(feuilles, i);
  if (await M.verifierPreuve(p)) toutes++;
}
verdict('Les 97 preuves d’inclusion', toutes === feuilles.length, toutes + '/' + feuilles.length + ' MATCH');

// Une feuille altérée doit donner ÉCART.
{
  const preuve = await M.genererPreuve(feuilles, 0);
  const alteree = { ...preuve, feuille: (preuve.feuille[0] === '0' ? '1' : '0') + preuve.feuille.slice(1) };
  const ok = await M.verifierPreuve(alteree);
  verdict('Feuille altérée (un caractère)', ok === false, '→ ÉCART, comme il se doit');
}

// Une racine altérée doit donner ÉCART.
{
  const preuve = await M.genererPreuve(feuilles, 10);
  const alteree = { ...preuve, racine: (preuve.racine[0] === '0' ? '1' : '0') + preuve.racine.slice(1) };
  const ok = await M.verifierPreuve(alteree);
  verdict('Racine altérée (un caractère)', ok === false, '→ ÉCART, comme il se doit');
}

// Un chemin tronqué doit donner ÉCART.
{
  const preuve = await M.genererPreuve(feuilles, 5);
  const tronquee = { ...preuve, chemin: preuve.chemin.slice(0, -1) };
  const ok = await M.verifierPreuve(tronquee);
  verdict('Chemin tronqué (une étape retirée)', ok === false, '→ ÉCART, comme il se doit');
}

// La preuve d'une feuille présentée à la place d'une autre doit donner ÉCART.
{
  const preuve = await M.genererPreuve(feuilles, 3);
  const echangee = { ...preuve, feuille: feuilles[4] };
  const ok = await M.verifierPreuve(echangee);
  verdict('Feuille échangée (indice 4 contre preuve de l’indice 3)', ok === false, '→ ÉCART, comme il se doit');
}

// La preuve survit à un aller-retour JSON (c’est ainsi qu’elle voyagera).
{
  const preuve = await M.genererPreuve(feuilles, 96);
  const copie = JSON.parse(JSON.stringify(preuve));
  const ok = await M.verifierPreuve(copie);
  verdict('Preuve sérialisée puis relue (JSON)', ok === true, '→ MATCH après transport');
}

console.log('\nRésumé : ' + passes + ' épreuve(s) réussie(s), ' + echecs + ' échec(s).');
process.exit(echecs === 0 ? 0 : 1);
