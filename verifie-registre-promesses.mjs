// Vérificateur du Registre des promesses — engagements du conseil de Sainte-Martine.
// Node seulement, aucune dépendance, aucune connexion réseau.
//
// Usage : node verifie-registre-promesses.mjs [chemin-du-registre.jsonl]
// Sans argument, vérifie assets/registre-engagements-sainte-martine.jsonl.
//
// Méthode : pour chaque maillon, reconstruit le texte canonique
//   id | résolution | date de séance | titre | engagement | échéance | montant | source | verdict
// puis recalcule le sceau selon SHA-256(prev + texte), prev étant le sceau du
// maillon précédent (genèse déclarée : 64 zéros). Vérifie aussi que le champ
// « prev » de chaque maillon égale le sceau recalculé du maillon précédent.
//
// Verdict : MATCH — la chaîne est intacte (code de sortie 0) ;
//           ÉCART — le premier maillon divergent est nommé (code de sortie 1).
// Affiche en outre la répartition des verdicts (le baromètre des promesses),
// recalculée depuis le registre — jamais écrite à la main.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const GENESE = '0'.repeat(64);

function propre(v) {
  if (v === null || v === undefined || v === '') return '—';
  return String(v).replace(/\s*\|\s*/g, ' / ').replace(/\s+/g, ' ').trim();
}

function texteCanonique(m) {
  return [
    m.id, m.resolution, m.date_seance, m.titre, m.engagement,
    propre(m.echeance), propre(m.montant), m.source, m.verdict,
  ].join(' | ');
}

const chemin = process.argv[2] ||
  join(dirname(fileURLToPath(import.meta.url)), 'assets', 'registre-engagements-sainte-martine.jsonl');

const lignes = readFileSync(chemin, 'utf-8').split('\n').filter((l) => l.trim());
let prev = GENESE;
const repartition = {};
const parSeance = {};

for (let i = 0; i < lignes.length; i++) {
  let m;
  try {
    m = JSON.parse(lignes[i]);
  } catch {
    console.log(`ÉCART — ligne ${i + 1} : JSON illisible, le fichier a été altéré.`);
    process.exit(1);
  }
  if (m.seq !== i + 1) {
    console.log(`ÉCART — maillon ${i + 1} : le numéro de séquence inscrit est ${m.seq}, la position réelle est ${i + 1}.`);
    process.exit(1);
  }
  if (m.prev !== prev) {
    console.log(`ÉCART — maillon ${i + 1} (résolution ${m.resolution}) : le champ « prev » ne correspond pas au sceau recalculé du maillon précédent. La chaîne est rompue à cet endroit.`);
    process.exit(1);
  }
  const recalcule = createHash('sha256').update(prev + texteCanonique(m), 'utf-8').digest('hex');
  if (recalcule !== m.sceau) {
    console.log(`ÉCART — maillon ${i + 1} (résolution ${m.resolution}) : le sceau inscrit ne recalcule pas. Le contenu de ce maillon a été modifié après son scellement.`);
    console.log(`  sceau inscrit   : ${m.sceau}`);
    console.log(`  sceau recalculé : ${recalcule}`);
    process.exit(1);
  }
  prev = recalcule;
  repartition[m.verdict] = (repartition[m.verdict] || 0) + 1;
  parSeance[m.date_seance] = (parSeance[m.date_seance] || 0) + 1;
}

console.log(`MATCH — ${lignes.length} maillons vérifiés, la chaîne est intacte.`);
console.log(`Tête de chaîne (sceau du dernier maillon) : ${prev}`);
console.log('');
console.log('Baromètre des promesses (recalculé depuis le registre) :');
for (const [verdict, n] of Object.entries(repartition)) {
  console.log(`  ${verdict} : ${n} (${((n / lignes.length) * 100).toFixed(1).replace('.', ',')} %)`);
}
console.log('');
console.log('Engagements par séance :');
for (const [date, n] of Object.entries(parSeance).sort()) {
  console.log(`  ${date} : ${n}`);
}
