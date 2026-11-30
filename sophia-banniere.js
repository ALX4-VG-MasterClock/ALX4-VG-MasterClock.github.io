/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Produit — Bannière de consentement Loi 25 avec reçu cryptographique.
 * Le site qui l'installe affiche la bannière ; chaque choix produit un
 * reçu SHA-256 chaîné aux précédents, remis au visiteur. Le reçu ne
 * contient aucun renseignement personnel : le choix, la date, l'empreinte.
 * L'entreprise archive les reçus comme elle choisit (le crochet onRecu
 * lui remet chaque reçu) — SoPHIa ne reçoit rien, il n'y a pas de serveur.
 * ============================================================================
 */
(function () {
  'use strict';
  var CLE_CHAINE = 'sophia-banniere-chaine-v1';

  async function sha256Hex(texte) {
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
    return [...new Uint8Array(buf)].map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  function lireChaine() {
    try { return JSON.parse(localStorage.getItem(CLE_CHAINE) || '[]'); } catch (e) { return []; }
  }

  async function enregistrerChoix(choix) {
    var chaine = lireChaine();
    var prev = chaine.length ? chaine[chaine.length - 1].sceau : 'GENÈSE';
    var corps = JSON.stringify({ choix: choix, date: new Date().toISOString(), page: location.pathname, prev: prev });
    var sceau = await sha256Hex(prev + corps);
    var recu = { corps: JSON.parse(corps), sceau: sceau };
    chaine.push(recu);
    try { localStorage.setItem(CLE_CHAINE, JSON.stringify(chaine)); } catch (e) { /* stockage plein ou bloqué */ }
    if (typeof window.SophiaBanniereOnRecu === 'function') window.SophiaBanniereOnRecu(recu);
    return recu;
  }

  function afficherBanniere() {
    if (document.getElementById('sophia-banniere')) return;
    var bandeau = document.createElement('div');
    bandeau.id = 'sophia-banniere';
    bandeau.setAttribute('style', 'position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#1c1a17;color:#faf6ed;padding:14px 18px;font-family:system-ui,sans-serif;font-size:15px;display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between;');
    var texte = document.createElement('span');
    texte.textContent = 'Ce site utilise des témoins (cookies). Votre choix produit un reçu cryptographique que vous pouvez conserver — aucun renseignement personnel n\'est recueilli par ce bandeau.';
    var boutons = document.createElement('span');
    var accepter = document.createElement('button');
    accepter.textContent = 'Accepter';
    var refuser = document.createElement('button');
    refuser.textContent = 'Refuser';
    [accepter, refuser].forEach(function (b) {
      b.setAttribute('style', 'margin-left:8px;padding:8px 16px;border-radius:6px;border:1px solid #b8860b;background:#b8860b;color:#1c1a17;font-weight:600;cursor:pointer;');
    });
    refuser.style.background = 'transparent';
    refuser.style.color = '#faf6ed';
    boutons.appendChild(accepter);
    boutons.appendChild(refuser);
    bandeau.appendChild(texte);
    bandeau.appendChild(boutons);
    document.body.appendChild(bandeau);
    async function conclure(choix) {
      var recu = await enregistrerChoix(choix);
      bandeau.innerHTML = '';
      var p = document.createElement('span');
      p.textContent = 'Votre choix (' + choix + ') est enregistré. Reçu : ' + recu.sceau;
      var fermer = document.createElement('button');
      fermer.textContent = 'Fermer';
      fermer.setAttribute('style', 'margin-left:10px;padding:6px 14px;border-radius:6px;cursor:pointer;');
      fermer.addEventListener('click', function () { bandeau.remove(); });
      bandeau.appendChild(p);
      bandeau.appendChild(fermer);
    }
    accepter.addEventListener('click', function () { conclure('accepte'); });
    refuser.addEventListener('click', function () { conclure('refuse'); });
  }

  window.SophiaBanniere = { afficher: afficherBanniere, enregistrerChoix: enregistrerChoix, lireChaine: lireChaine };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', afficherBanniere);
  else afficherBanniere();
})();
