/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le contrôle d'export (rétention R2 d'Alex, ronde d'idées du
 * soir nº 1, 29 novembre 2026, retenue à 20 h 04 — « on ajoute tout » ;
 * construite le 30 novembre 2026). Recoupée par le passeport de
 * portabilité de la série (texte 12) : même objet, même construction.
 *
 * Un droit d'accès qui livre une boîte fermée ne sert à rien. Ce module
 * rend la boîte lisible : le visiteur choisit sa plateforme, puis les
 * fichiers de son export — ou le dossier décompressé au complet.
 * L'inventaire se fait dans son navigateur : seuls les NOMS et les
 * TAILLES des fichiers sont lus, jamais leur contenu, et rien n'est
 * envoyé au site. Le résultat dit quelles catégories promises sont
 * présentes, lesquelles manquent, et produit un reçu de l'écart :
 * un texte daté, scellé par l'empreinte SHA-256 de l'inventaire, que
 * le visiteur garde chez lui et peut joindre à une relance.
 *
 * Aucun appel réseau dans ce module.
 *
 * Bornes, écrites : les catégories attendues et leurs motifs de noms
 * viennent du module de données des plateformes, alimenté par le
 * Registre des conditions — ils décrivent la structure des paquets au
 * 30 novembre 2026. Une plateforme peut renommer ses dossiers sans
 * prévenir : une catégorie « absente » signifie « aucun fichier du
 * paquet ne porte les motifs attendus », pas « la plateforme n'a rien
 * livré de cette catégorie ». Le reçu prouve l'inventaire fait ce
 * jour-là, chez le visiteur ; il ne prouve pas, à lui seul, ce que la
 * plateforme détient.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

function controlerExport(fichiers, plateforme) {
  // fichiers : [{chemin, taille}] — chemins relatifs, tels que livrés.
  const liste = (fichiers || []).map((f) => ({
    chemin: String(f.chemin || ''),
    cheminMin: String(f.chemin || '').toLowerCase(),
    taille: Number(f.taille || 0)
  }));
  const resultats = plateforme.categories.map((cat) => {
    const trouves = liste.filter((f) => cat.motifs.some((m) => f.cheminMin.includes(m)));
    return {
      categorie: cat.nom,
      presente: trouves.length > 0,
      nombre: trouves.length,
      exemples: trouves.slice(0, 3).map((f) => f.chemin)
    };
  });
  const tailleTotale = liste.reduce((s, f) => s + f.taille, 0);
  return {
    plateforme: plateforme.nom,
    nombreFichiers: liste.length,
    tailleTotale,
    resultats,
    presentes: resultats.filter((r) => r.presente).length,
    absentes: resultats.filter((r) => !r.presente).map((r) => r.categorie)
  };
}

function inventaireCanonique(fichiers) {
  return (fichiers || [])
    .map((f) => String(f.chemin || '') + '|' + Number(f.taille || 0))
    .sort()
    .join('\n');
}

async function empreinteInventaire(fichiers) {
  const texte = inventaireCanonique(fichiers);
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function construireRecuEcart(controle, empreinte, dateISO) {
  const lignes = [];
  lignes.push('REÇU DE L’ÉCART — CONTRÔLE D’EXPORT (SoPHIa)');
  lignes.push('Date du contrôle : ' + dateISO);
  lignes.push('Plateforme : ' + controle.plateforme);
  lignes.push('Fichiers inventoriés : ' + controle.nombreFichiers + ' (noms et tailles seulement ; aucun contenu lu)');
  lignes.push('Taille totale : ' + controle.tailleTotale + ' octets');
  lignes.push('');
  lignes.push('Catégories présentes (' + controle.presentes + ') :');
  controle.resultats.filter((r) => r.presente).forEach((r) => {
    lignes.push('  ✓ ' + r.categorie + ' — ' + r.nombre + ' fichier(s)');
  });
  lignes.push('Catégories absentes (' + controle.absentes.length + ') :');
  if (controle.absentes.length === 0) lignes.push('  (aucune)');
  controle.absentes.forEach((nom) => { lignes.push('  ✗ ' + nom); });
  lignes.push('');
  lignes.push('Empreinte SHA-256 de l’inventaire : ' + empreinte);
  lignes.push('');
  lignes.push('Borne : une catégorie absente signifie qu’aucun fichier du paquet ne porte');
  lignes.push('les motifs de noms attendus au 30 novembre 2026 — pas que la plateforme');
  lignes.push('ne détient rien de cette catégorie. Ce reçu atteste l’inventaire fait');
  lignes.push('localement, dans le navigateur du visiteur ; rien n’a été transmis au site.');
  lignes.push('© 2026 Alexandre Vautour Gagnon — SoPHIa, Mémoire Cumulative Chaînée Souveraine.');
  return lignes.join('\n');
}

/* ------------------------------------------------------------------ */
/* Branchement à la page (aucun effet hors navigateur)                 */
/* ------------------------------------------------------------------ */
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const sel = document.getElementById('ce-plateforme');
    if (!sel) return;
    if (typeof SOPHIA_PLATEFORMES !== 'undefined') {
      SOPHIA_PLATEFORMES.forEach((p) => {
        const o = document.createElement('option');
        o.value = p.id; o.textContent = p.nom;
        sel.appendChild(o);
      });
    }
    const zoneChemin = document.getElementById('ce-chemin');
    function majChemin() {
      const p = typeof sophiaPlateformeParId !== 'undefined' ? sophiaPlateformeParId(sel.value) : null;
      if (!p || !zoneChemin) return;
      zoneChemin.innerHTML = '';
      const lignes = [
        ['Le geste : ', p.exportChemin],
        ['Niveau de la promesse : ', p.exportNiveau]
      ];
      if (p.exportDelai) lignes.push(['Délai énoncé : ', p.exportDelai]);
      lignes.forEach(([gras, texte]) => {
        const par = document.createElement('p');
        const b = document.createElement('strong');
        b.textContent = gras;
        par.appendChild(b);
        par.appendChild(document.createTextNode(texte));
        zoneChemin.appendChild(par);
      });
    }
    sel.addEventListener('change', majChemin);
    majChemin();

    let fichiersChoisis = [];
    function ramasser(input) {
      return Array.from(input.files || []).map((f) => ({
        chemin: f.webkitRelativePath || f.name,
        taille: f.size
      }));
    }
    async function lancer() {
      const p = typeof sophiaPlateformeParId !== 'undefined' ? sophiaPlateformeParId(sel.value) : null;
      const zone = document.getElementById('ce-resultats');
      if (!p || fichiersChoisis.length === 0) {
        zone.textContent = 'Choisissez une plateforme et les fichiers de votre export (ou son dossier décompressé).';
        return;
      }
      const controle = controlerExport(fichiersChoisis, p);
      const empreinte = await empreinteInventaire(fichiersChoisis);
      zone.innerHTML = '';
      const h = document.createElement('h3');
      h.textContent = 'Le contenu de la boîte — ' + p.nom;
      zone.appendChild(h);
      const resume = document.createElement('p');
      resume.textContent = controle.nombreFichiers + ' fichier(s) inventoriés — ' +
        controle.presentes + ' catégorie(s) présente(s), ' + controle.absentes.length + ' absente(s).';
      zone.appendChild(resume);
      const table = document.createElement('table');
      const thead = document.createElement('tr');
      ['Catégorie promise', 'État', 'Fichiers', 'Exemples'].forEach((t) => {
        const th = document.createElement('th'); th.textContent = t; thead.appendChild(th);
      });
      table.appendChild(thead);
      controle.resultats.forEach((r) => {
        const tr = document.createElement('tr');
        [r.categorie, r.presente ? 'Présente' : 'Absente', String(r.nombre), r.exemples.join(' · ')].forEach((t) => {
          const td = document.createElement('td'); td.textContent = t; tr.appendChild(td);
        });
        table.appendChild(tr);
      });
      zone.appendChild(table);
      const recu = construireRecuEcart(controle, empreinte, new Date().toISOString().slice(0, 10));
      document.getElementById('ce-recu').textContent = recu;
      document.getElementById('ce-telecharger').disabled = false;
      document.getElementById('ce-copier').disabled = false;
    }
    const inpF = document.getElementById('ce-fichiers');
    const inpD = document.getElementById('ce-dossier');
    if (inpF) inpF.addEventListener('change', () => { fichiersChoisis = ramasser(inpF); lancer(); });
    if (inpD) inpD.addEventListener('change', () => { fichiersChoisis = ramasser(inpD); lancer(); });
    const dl = document.getElementById('ce-telecharger');
    if (dl) dl.addEventListener('click', () => {
      const t = document.getElementById('ce-recu').textContent;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([t], { type: 'text/plain;charset=utf-8' }));
      a.download = 'recu-ecart-export.txt';
      a.click();
      URL.revokeObjectURL(a.href);
    });
    const cp = document.getElementById('ce-copier');
    if (cp) cp.addEventListener('click', () => {
      const t = document.getElementById('ce-recu').textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(t);
    });
  });
}

if (typeof window !== 'undefined') {
  window.SOPHIA_CONTROLE_EXPORT = { controlerExport, construireRecuEcart, inventaireCanonique, empreinteInventaire };
}
