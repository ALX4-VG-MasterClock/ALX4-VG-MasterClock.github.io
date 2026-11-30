/* Espion inverse — page des règles debout et de la mémoire des visites. */
'use strict';

function envoyer(message) {
  return new Promise(function (resolve) {
    chrome.runtime.sendMessage(message, function (reponse) {
      resolve(reponse || { ok: false, raison: 'sans réponse' });
    });
  });
}

function el(tag, classe, texte) {
  var n = document.createElement(tag);
  if (classe) n.className = classe;
  if (texte != null) n.textContent = texte;
  return n;
}

var MODES = [
  ['observer', 'Observer — voir et rapporter, ne rien bloquer'],
  ['bloquer', 'Bloquer par défaut — bloquer les pisteurs connus de cette famille'],
  ['demander', 'Me demander — signaler dans le rapport, je décide page par page']
];

async function chargerRegles() {
  var res = await envoyer({ type: 'getRegles' });
  var zone = document.getElementById('familles');
  zone.textContent = '';
  if (!res || !res.regles) return;
  Object.keys(res.familles).forEach(function (famille) {
    var bloc = el('div', 'famille');
    bloc.appendChild(el('h3', null, res.familles[famille]));
    var select = document.createElement('select');
    select.setAttribute('aria-label', 'Règle pour ' + res.familles[famille]);
    MODES.forEach(function (m) {
      var opt = document.createElement('option');
      opt.value = m[0];
      opt.textContent = m[1];
      select.appendChild(opt);
    });
    select.value = res.regles[famille] || 'observer';
    select.addEventListener('change', async function () {
      select.disabled = true;
      var r = await envoyer({ type: 'setRegle', famille: famille, mode: select.value });
      document.getElementById('etat').textContent = r && r.ok
        ? 'Règle « ' + res.familles[famille] + ' » réglée à « ' + select.value + ' » et appliquée.'
        : 'La règle n\'a pas pu être appliquée' + (r && r.raison ? ' : ' + r.raison : '.');
      select.disabled = false;
    });
    bloc.appendChild(select);
    zone.appendChild(bloc);
  });
  document.getElementById('gpc').checked = !!res.regles.gpc;
}

async function chargerMemoire() {
  var res = await envoyer({ type: 'getMemoire' });
  var zone = document.getElementById('memoire');
  zone.textContent = '';
  var memoire = (res && res.memoire) || {};
  var sites = Object.keys(memoire).sort();
  if (!sites.length) {
    zone.appendChild(el('p', 'discret', 'Aucun site en mémoire pour l\'instant. La mémoire se construit à mesure que vous naviguez.'));
    return;
  }
  sites.forEach(function (site) {
    var m = memoire[site];
    var bloc = el('div', 'site');
    bloc.appendChild(el('strong', null, site));
    bloc.appendChild(el('span', 'discret', ' — ' + m.visites + ' visite(s), dernière : ' + (m.derniereVisite || 'inconnue')));
    var ul = document.createElement('ul');
    Object.keys(m.destinataires).sort().forEach(function (hote) {
      var d = m.destinataires[hote];
      ul.appendChild(el('li', null, hote + (d.nom ? ' — ' + d.nom + ' (' + (d.entreprise || '') + ')' : ' — tiers non identifié')));
    });
    bloc.appendChild(ul);
    zone.appendChild(bloc);
  });
}

document.getElementById('gpc').addEventListener('change', async function (ev) {
  var actif = ev.target.checked;
  var r = await envoyer({ type: 'setGpc', actif: actif });
  document.getElementById('etat').textContent = r && r.ok
    ? 'Signal GPC ' + (actif ? 'activé : l\'en-tête Sec-GPC accompagne désormais vos requêtes.' : 'désactivé.')
    : 'Le réglage GPC n\'a pas pu être appliqué' + (r && r.raison ? ' : ' + r.raison : '.');
});

document.getElementById('btn-effacer-memoire').addEventListener('click', async function () {
  await envoyer({ type: 'effacerMemoire' });
  document.getElementById('etat').textContent = 'Mémoire des visites effacée. Le journal chaîné, lui, n\'est pas touché.';
  await chargerMemoire();
});

document.addEventListener('DOMContentLoaded', async function () {
  await chargerRegles();
  await chargerMemoire();
});
