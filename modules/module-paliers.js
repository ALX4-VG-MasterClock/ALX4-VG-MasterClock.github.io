/*!
 * ============================================================================
 * PROJET : SoPHIa — Mécanique des paliers (financement / déblocage)
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * ----------------------------------------------------------------------------
 * CE QUE FAIT CE MODULE : la mécanique de verrouillage statique du site.
 * L'état des paliers vit dans UN seul fichier, assets/paliers-etat.json,
 * lu par les pages. Aucune base de données, aucun serveur : le site reste
 * statique, et l'état se change en éditant ce fichier-là, un seul endroit.
 *
 * (a) Il charge assets/paliers-etat.json (chemin relatif depuis la racine).
 * (b) Pour chaque élément [data-bandeau-palier="N"] dont le grade N est
 *     verrouillé, il écrit le bandeau du palier, avec lien vers paliers.html.
 *     Si le JSON est inaccessible (hors ligne, fichier local), le bandeau
 *     est écrit depuis les attributs data-palier-nom et data-palier-montant
 *     présents sur l'élément : les pages restent justes sans données.
 * (c) Pour chaque zone [data-zone-palier="N"] verrouillée, il désactive ses
 *     contrôles [data-verrouillable] (boutons, champs, liens d'action).
 *     La page et sa construction restent entièrement visibles et lisibles :
 *     seules les actions sont désactivées.
 * (d) Pour paliers.html, il monte le baromètre sur [data-barometre-paliers] :
 *     montant atteint, les 26 crans, le prochain grade et sa distance.
 *
 * LA RÈGLE QUI BORNE TOUT : un grade n'est marqué DÉBLOQUÉ que lorsque la
 * preuve est là, pas quand l'argent arrive — l'argent finance, la livraison
 * prouve (un maillon DÉBLOCAGE au registre, avec l'empreinte de ce qui a été
 * livré). L'état « debloque » ne s'écrit donc dans le JSON qu'après la
 * livraison versée au registre.
 *
 * CE QUI NE SE VERROUILLE JAMAIS : les services toujours gratuits de
 * l'inventaire — la vérification des sceaux, le Journal, les registres
 * publics en lecture, les modèles de demandes, le reçu citoyen, le calcul
 * local d'empreinte et la vérification d'un dépôt. Les bandeaux et les zones
 * ne portent que sur des services ou des formes non encore en service,
 * jamais sur la lecture ni sur la vérification.
 * ============================================================================
 */

export const CHEMIN_ETAT = 'assets/paliers-etat.json';

/* ---------- Logique pure (éprouvable hors navigateur) ---------- */

export function formaterMontant(n) {
  return Number(n).toLocaleString('fr-CA');
}

export function gradeParNumero(etat, n) {
  if (!etat || !Array.isArray(etat.grades)) return null;
  return etat.grades.find((g) => g.grade === Number(n)) || null;
}

export function estVerrouille(etat, n) {
  const g = gradeParNumero(etat, n);
  if (!g) return true; // grade inconnu : verrouillé par défaut, jamais l'inverse
  return g.etat !== 'debloque';
}

export function prochainGrade(etat) {
  if (!etat || !Array.isArray(etat.grades)) return null;
  const atteint = Number(etat.montant_atteint) || 0;
  const tries = [...etat.grades].sort((a, b) => a.grade - b.grade);
  return tries.find((g) => g.etat !== 'debloque' && Number(g.montant_cumulatif) > atteint)
    || tries.find((g) => g.etat !== 'debloque')
    || null;
}

export function distanceProchain(etat) {
  const p = prochainGrade(etat);
  if (!p) return null;
  const atteint = Number(etat && etat.montant_atteint) || 0;
  return Math.max(0, Number(p.montant_cumulatif) - atteint);
}

export function texteBandeau(n, nom, montantFormate) {
  return `Se débloque au palier ${n} — ${nom} (${montantFormate} $) — `;
}

export async function chargerEtat(fetchImpl) {
  const f = fetchImpl || (typeof fetch !== 'undefined' ? fetch : null);
  if (!f) throw new Error('aucun moyen de charger l’état des paliers');
  const reponse = await f(CHEMIN_ETAT);
  if (!reponse.ok) throw new Error('état des paliers introuvable (HTTP ' + reponse.status + ')');
  return reponse.json();
}

/* ---------- Style du bandeau, injecté par le module ---------- */
/* Les pages existantes n'ont pas à changer leur CSS : le module porte le sien.
   Bordure or, fond marine profond, texte clair — visible, mais digne. */

const CSS_PALIERS = `
.bandeau-palier {
  border: 2px solid #b8860b; border-radius: 6px;
  background: #14263f; color: #f4f1e6;
  padding: .7rem .9rem; margin: .8rem 0; font-size: .98rem; line-height: 1.5;
}
.bandeau-palier strong { color: #e9cd77; }
.bandeau-palier a { color: #a8d4f2; font-weight: 700; }
.bandeau-palier.debloque { background: #1a3a1a; border-color: #1a7a1a; }
[data-zone-palier].verrouille { opacity: .92; }
[data-verrouillable].verrouille { opacity: .55; cursor: not-allowed; }
.barometre-paliers .cran {
  display: inline-block; width: 1.35rem; height: 1.35rem; margin: 0 .28rem .28rem 0;
  border: 1.5px solid #b8860b; border-radius: 4px; background: #f4f1e6;
  text-align: center; font-size: .72rem; line-height: 1.3rem; font-weight: 700; color: #555;
  vertical-align: middle;
}
.barometre-paliers .cran.debloque { background: #1a7a1a; border-color: #1a7a1a; color: #fff; }
.barometre-paliers .cran.prochain { background: #14263f; border-color: #14263f; color: #e9cd77; }
.barometre-paliers .barre-atteint {
  height: 1.1rem; border: 1px solid #b8860b; border-radius: 4px; background: #f4f1e6;
  overflow: hidden; margin: .5rem 0;
}
.barometre-paliers .barre-atteint > div { height: 100%; background: #b8860b; }
`;

function injecterStyle(doc) {
  if (doc.querySelector('style[data-module-paliers]')) return;
  const style = doc.createElement('style');
  style.setAttribute('data-module-paliers', '');
  style.textContent = CSS_PALIERS;
  doc.head.appendChild(style);
}

/* ---------- Bandeaux et zones (DOM) ---------- */

function echapper(t) {
  return String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function appliquerBandeaux(doc, etat) {
  doc.querySelectorAll('[data-bandeau-palier]').forEach((el) => {
    const n = Number(el.getAttribute('data-bandeau-palier'));
    const grade = gradeParNumero(etat, n);
    const nom = grade ? grade.nom : (el.getAttribute('data-palier-nom') || '');
    const montant = grade ? formaterMontant(grade.montant_cumulatif) : (el.getAttribute('data-palier-montant') || '');
    el.classList.add('bandeau-palier');
    el.setAttribute('role', 'note');
    if (grade && grade.etat === 'debloque') {
      el.classList.add('debloque');
      el.innerHTML = `<strong>Palier ${n} débloqué</strong> — ${echapper(nom)} : ce service est en service, gratuit pour ${echapper(grade.gratuit_pour)}. La preuve du déblocage est au registre — <a href="paliers.html">voir le baromètre</a>.`;
    } else {
      el.innerHTML = `<strong>${echapper(texteBandeau(n, nom, montant))}</strong><a href="paliers.html">voir le baromètre</a>. La page et sa construction restent lisibles ; seul le service n'est pas encore en service.`;
    }
  });
}

export function appliquerZones(doc, etat) {
  doc.querySelectorAll('[data-zone-palier]').forEach((zone) => {
    const n = Number(zone.getAttribute('data-zone-palier'));
    // Sans état chargé, la zone reste verrouillée : ces services ne sont pas
    // en service, et une page hors ligne ne doit pas les ouvrir par accident.
    const verrouille = etat ? estVerrouille(etat, n) : true;
    if (!verrouille) return;
    zone.classList.add('verrouille');
    zone.setAttribute('aria-disabled', 'true');
    zone.querySelectorAll('[data-verrouillable]').forEach((ctrl) => {
      ctrl.classList.add('verrouille');
      if ('disabled' in ctrl) ctrl.disabled = true;
      ctrl.setAttribute('aria-disabled', 'true');
      if (ctrl.tagName === 'A') ctrl.setAttribute('tabindex', '-1');
    });
    if (!zone.dataset.paliersGarde) {
      zone.dataset.paliersGarde = '1';
      zone.addEventListener('click', (e) => {
        if (e.target.closest('[data-verrouillable]')) e.preventDefault();
      }, true);
      zone.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-verrouillable]')) e.preventDefault();
      }, true);
    }
  });
}

/* ---------- Le baromètre (paliers.html) ---------- */

export function rendreBarometre(doc, etat) {
  const zones = doc.querySelectorAll('[data-barometre-paliers]');
  if (!zones.length) return;
  const atteint = Number(etat.montant_atteint) || 0;
  const grades = [...etat.grades].sort((a, b) => a.grade - b.grade);
  const max = grades.length ? Number(grades[grades.length - 1].montant_cumulatif) : 0;
  const prochain = prochainGrade(etat);
  const distance = distanceProchain(etat);
  const pct = max > 0 ? Math.min(100, (atteint / max) * 100) : 0;

  let html = `<p><strong>Montant atteint : ${formaterMontant(atteint)} $</strong> sur ${formaterMontant(max)} $ — l'échelle complète des 26 grades (état au ${echapper(etat.mis_a_jour)}).</p>`;
  html += `<div class="barre-atteint" role="img" aria-label="Baromètre : ${formaterMontant(atteint)} dollars atteints sur ${formaterMontant(max)}"><div style="width:${pct.toFixed(2)}%"></div></div>`;
  html += '<p>';
  for (const g of grades) {
    const classe = g.etat === 'debloque' ? 'cran debloque' : (prochain && g.grade === prochain.grade ? 'cran prochain' : 'cran');
    html += `<span class="${classe}" title="Palier ${g.grade} — ${echapper(g.nom)} (${formaterMontant(g.montant_cumulatif)} $) — ${g.etat === 'debloque' ? 'débloqué' : 'verrouillé'}">${g.grade}</span>`;
  }
  html += '</p>';
  if (prochain) {
    html += `<p><strong>Prochain grade : ${prochain.grade} — ${echapper(prochain.nom)}</strong> (${formaterMontant(prochain.montant_cumulatif)} $) : plus que ${formaterMontant(distance)} $ pour le débloquer. Ce qu'il débloque : ${echapper(prochain.debloque)} — gratuit pour ${echapper(prochain.gratuit_pour)}.</p>`;
  } else {
    html += '<p><strong>Les 26 grades sont débloqués</strong> — la plateforme complète est en service.</p>';
  }
  if (etat.note) html += `<p>${echapper(etat.note)}</p>`;
  zones.forEach((z) => { z.innerHTML = html; z.classList.add('barometre-paliers'); });
}

/* ---------- Initialisation ---------- */

export async function initialiser(doc) {
  const d = doc || (typeof document !== 'undefined' ? document : null);
  if (!d) return null;
  injecterStyle(d);
  let etat = null;
  try {
    etat = await chargerEtat();
  } catch (e) {
    etat = null; // repli statique : bandeaux depuis les attributs, zones verrouillées
  }
  appliquerBandeaux(d, etat);
  appliquerZones(d, etat);
  if (etat) {
    try { rendreBarometre(d, etat); } catch (e) { /* la liste statique de la page demeure */ }
  }
  return etat;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { initialiser(document); });
  } else {
    initialiser(document);
  }
}
