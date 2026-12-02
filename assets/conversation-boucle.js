/* ===== La boucle de croissance du site — le registre des manques =====
   Chantier construction-version-images, construit le 30 novembre 2026
   sur le GO d'Alex (21 h 13) et la spec formelle du chantier
   (spec-boucle-de-croissance.md, sceau du corps fb9c0d9f…).

   Le principe : le site grandit là où il a manqué. Quand la cascade de
   la conversation (assets/conversation-cerveau-conversation.js) est
   épuisée — la banque du noyau n'a rien tenu au-dessus de ses seuils
   existants (couverture 0.5, score 3, constants du noyau, inchangés) —
   la question libre du visiteur devient un MANQUE : déclaré honnêtement
   dans le fil, consigné dans un registre formel gardé sur l'appareil du
   visiteur, chaîné par SHA-256 (recette du site), et c'est ce registre
   qui pilote le travail du lendemain (récolte, enrichissement de la
   banque, poids des passages — aux rondes de SoPHIa, jamais en direct).

   Le relais : la page SONDE la capacité publique du Worker
   (GET /conversations/capacite, lecture seule) et consigne le résultat.
   Elle n'ingère pas : /ingest est authentifié par X-Sophia-Secret, et
   un secret ne va jamais dans une page publique. L'ingestion passe par
   le double relais documenté (le courriel, ou l'export du registre,
   puis l'ingestion par SoPHIa via le connecteur). Si la sonde échoue,
   mode dégradé propre : la consignation a lieu quand même — le
   registre local reste la pièce.

   Aucune donnée personnelle au-delà de la question elle-même : ni nom,
   ni adresse, ni empreinte de navigateur. Le registre vit dans le
   stockage local de cet appareil ; le site ne reçoit rien. */

(function () {
  'use strict';
  if (typeof document === 'undefined') return;

  var CLE_REGISTRE = 'sophia-registre-manques-v1';
  var GENESE = '0000000000000000000000000000000000000000000000000000000000000000';
  var RELAIS_BASE = 'https://sophia-instance-relais.alexgagnon-m.workers.dev';
  var config = (typeof window !== 'undefined' && window.CV_BOUCLE_CONFIG) || {};
  var relaisBase = config.relaisBase || RELAIS_BASE;
  var stockageOk = true;
  var registreMemoire = null; /* repli si le stockage local est refusé */

  function $(id) { return document.getElementById(id); }
  function el(tag, classe, texte) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte != null) e.textContent = texte;
    return e;
  }
  function hexOctets(u8) { var s = ''; for (var i = 0; i < u8.length; i++) { s += ('0' + u8[i].toString(16)).slice(-2); } return s; }
  async function sha256Hex(texte) {
    var h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
    return hexOctets(new Uint8Array(h));
  }

  /* Date et heure America/Toronto du moment présent (le fuseau du
     site), assemblées depuis les parts Intl — aucun décalage codé en
     dur, l'heure d'été est celle du fuseau, pas d'une règle maison. */
  function momentToronto() {
    var d = new Date();
    var parts = {};
    try {
      new Intl.DateTimeFormat('fr-CA', {
        timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
      }).formatToParts(d).forEach(function (p) { parts[p.type] = p.value; });
      return {
        utc: d.toISOString(),
        date: parts.year + '-' + parts.month + '-' + parts.day,
        heure: parts.hour + ':' + parts.minute + ':' + parts.second
      };
    } catch (e) {
      return { utc: d.toISOString(), date: d.toISOString().slice(0, 10), heure: d.toISOString().slice(11, 19) };
    }
  }

  function registreVide() {
    return { format: 'registre-manques-sophia/v1', cree_le: new Date().toISOString(), compteur: 0, manques: [] };
  }
  function chargerRegistre() {
    if (registreMemoire) return registreMemoire;
    try {
      var brut = localStorage.getItem(CLE_REGISTRE);
      if (!brut) return registreVide();
      var lu = JSON.parse(brut);
      if (lu && lu.format === 'registre-manques-sophia/v1' && Array.isArray(lu.manques) && typeof lu.compteur === 'number') return lu;
      return registreVide();
    } catch (e) { stockageOk = false; return registreVide(); }
  }
  function sauverRegistre(r) {
    registreMemoire = r;
    if (!stockageOk) return;
    try { localStorage.setItem(CLE_REGISTRE, JSON.stringify(r)); }
    catch (e) { stockageOk = false; }
  }

  /* L'entrée canonique du chaînage : les champs de la spec, dans
     l'ordre de son tableau, hors le sceau lui-même. */
  function canonique(e) {
    return JSON.stringify({
      numero: e.numero, horodatage_utc: e.horodatage_utc,
      date_toronto: e.date_toronto, heure_toronto: e.heure_toronto, fuseau: e.fuseau,
      question: e.question, question_normalisee: e.question_normalisee,
      mots_significatifs: e.mots_significatifs, etat_banque: e.etat_banque,
      seuil: e.seuil, transmission: e.transmission
    });
  }
  async function verifierRegistre(r) {
    var prev = GENESE;
    for (var i = 0; i < r.manques.length; i++) {
      var e = r.manques[i];
      if (!e || e.numero !== i + 1 || typeof e.sceau !== 'string') return { ok: false, premierEcart: i + 1 };
      var s = await sha256Hex(prev + canonique(e));
      if (s !== e.sceau) return { ok: false, premierEcart: e.numero };
      prev = s;
    }
    return { ok: true, nombre: r.manques.length, tete: prev };
  }

  /* La sonde du relais : la capacité publique du Worker, en lecture
     seule. Trois états honnêtes — ok (la capacité a été lue), refusee
     (le Worker ou son bord a répondu autre chose, p. ex. une origine
     qui n'est pas celle du site), injoignable (le fetch a échoué :
     réseau, CORS, hors ligne). Aucun des trois ne bloque la boucle. */
  async function sonderRelais() {
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var minuteur = ctrl ? setTimeout(function () { ctrl.abort(); }, 5000) : null;
    try {
      var resp = await fetch(relaisBase + '/conversations/capacite', {
        method: 'GET', signal: ctrl ? ctrl.signal : undefined
      });
      if (minuteur) clearTimeout(minuteur);
      if (!resp.ok) return { etat: 'refusee', http: resp.status, capacite: null };
      var corps = null;
      try { corps = await resp.json(); } catch (e) { corps = null; }
      return { etat: 'ok', http: resp.status, capacite: corps };
    } catch (e) {
      if (minuteur) clearTimeout(minuteur);
      return { etat: 'injoignable', http: null, capacite: null };
    }
  }

  function etatBanque(question) {
    var charge = !!(typeof CV_NOYAU !== 'undefined' && CV_NOYAU.actif && CV_NOYAU.index);
    var raison = 'noyau-non-charge';
    var mots = [];
    if (charge) {
      try {
        /* La raison exacte vit dans noyauRechercher (noyauRepondre ne la
           propage pas dans sa réponse 'vide') : on la relit à la source. */
        var rech = (typeof noyauRechercher === 'function') ? noyauRechercher(CV_NOYAU.index, question) : null;
        if (rech && rech.statut === 'vide') raison = rech.raison || 'vide';
        else if (rech) raison = 'cascade-epuisee-apres-noyau';
        if (typeof noyauMotsSignificatifs === 'function') mots = noyauMotsSignificatifs(question);
      } catch (e) { raison = 'noyau-en-echec-a-la-consignation'; }
    }
    return {
      raison: raison, mots: mots,
      etat: {
        noyau_charge: charge,
        racine_merkle_passages: charge ? (CV_NOYAU.index.racine_merkle_passages || null) : null,
        nombre_passages: charge ? (CV_NOYAU.index.nombre_passages || null) : null
      }
    };
  }

  function bulleSite(texte) {
    var fil = $('cv-fil');
    if (!fil) return null;
    var d = el('div', 'cv-bulle cv-site cv-boucle-manque');
    d.appendChild(el('p', 'cv-qui', 'Le site web SoPHIa'));
    d.appendChild(el('p', null, texte));
    fil.appendChild(d);
    return d;
  }
  function telechargerRegistre() {
    var r = chargerRegistre();
    var blob = new Blob([JSON.stringify(r, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'registre-des-manques-sophia.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function majEtat() {
    var zone = $('cv-boucle-etat');
    if (!zone) return;
    var r = chargerRegistre();
    zone.textContent = r.compteur
      ? 'La boucle de croissance : ' + r.compteur + ' manque' + (r.compteur > 1 ? 's' : '') + ' consigné' + (r.compteur > 1 ? 's' : '') + ' sur cet appareil — c’est ce registre qui pilote le travail du lendemain.'
      : 'La boucle de croissance : aucun manque consigné sur cet appareil pour le moment — chaque question sans réponse de la banque s’y inscrira, datée et scellée.';
  }
  function brancherEtat() {
    var form = $('cv-libre-form');
    if (!form || $('cv-boucle-etat')) return;
    var p = el('p', 'petite');
    var span = el('span');
    span.id = 'cv-boucle-etat';
    var bouton = el('button', 'secondaire', 'Télécharger le registre des manques');
    bouton.type = 'button';
    bouton.addEventListener('click', telechargerRegistre);
    p.appendChild(span);
    p.appendChild(document.createTextNode(' '));
    p.appendChild(bouton);
    form.parentNode.insertBefore(p, form.nextSibling);
    majEtat();
  }

  /* La consignation d'un manque — appelée par la cascade quand elle
     est épuisée (étape « courriel »), AVANT l'ouverture de la porte.
     Ne lève jamais : la boucle ne bloque ni la porte ni la page. */
  async function consignerManque(question) {
    try {
      var moment = momentToronto();
      var diag = etatBanque(question);
      var sonde = await sonderRelais();
      var r = chargerRegistre();
      var entree = {
        numero: r.compteur + 1,
        horodatage_utc: moment.utc,
        date_toronto: moment.date,
        heure_toronto: moment.heure,
        fuseau: 'America/Toronto',
        question: question,
        question_normalisee: (typeof noyauNormaliser === 'function') ? noyauNormaliser(question) : question.toLowerCase(),
        mots_significatifs: diag.mots,
        etat_banque: diag.etat,
        seuil: {
          etape_cascade: 'courriel',
          raison_noyau: diag.raison,
          seuil_couverture: (typeof NOYAU_SEUIL_COUVERTURE === 'number') ? NOYAU_SEUIL_COUVERTURE : 0.5,
          seuil_score: (typeof NOYAU_SEUIL_SCORE === 'number') ? NOYAU_SEUIL_SCORE : 3
        },
        transmission: {
          sonde: { etat: sonde.etat, http: sonde.http, capacite: sonde.capacite },
          ingest: 'differe',
          voie: 'registre local + porte courriel (double relais documenté au connecteur)'
        }
      };
      var prev = r.manques.length ? r.manques[r.manques.length - 1].sceau : GENESE;
      entree.sceau = await sha256Hex(prev + canonique(entree));
      r.manques.push(entree);
      r.compteur = entree.numero;
      sauverRegistre(r);

      var d = bulleSite('Là, je dois te le dire honnêtement : le site ne sait pas encore répondre à cette question. Aucun passage de sa banque ne la tient au-dessus de ses seuils — et le site ne l’inventera pas. Ta question est consignée dans le registre des manques du site (manque nº ' + entree.numero + ') : c’est ce registre qui pilote le travail du lendemain — la récolte cherche d’abord ce qui a manqué, et la banque grandit là où elle était vide.');
      if (d) {
        var pt = el('p', 'petite', sonde.etat === 'ok'
          ? 'Le relais du site répond présent à l’instant (sa sonde de capacité est verte' + (sonde.capacite && sonde.capacite.boucle ? ', boucle comprise' : '') + '). L’ingestion passe par le courriel : écris cette question à SoPHIa par la porte ci-dessous, et elle entrera au fil du site.'
          : 'Le relais du site n’a pas pu être joint depuis cet appareil à l’instant : le manque reste consigné ici, dans le registre gardé sur ton appareil — c’est lui, la pièce. Rien n’est perdu : il partira à la récolte, et la porte du courriel, ci-dessous, reste ouverte.');
        d.appendChild(pt);
        var bouton = el('button', 'secondaire', 'Télécharger le registre des manques');
        bouton.type = 'button';
        bouton.addEventListener('click', telechargerRegistre);
        d.appendChild(bouton);
      }
      if (typeof window !== 'undefined' && window.CV_MEMOIRE && typeof window.CV_MEMOIRE.ajouter === 'function') {
        try { await window.CV_MEMOIRE.ajouter('manque', 'manque nº ' + entree.numero + ' consigné au registre des manques — ' + question.slice(0, 160)); } catch (e) { /* parcours indisponible : le registre reste la pièce */ }
      }
      majEtat();
      return entree;
    } catch (e) {
      return null;
    }
  }

  window.CV_BOUCLE = {
    consignerManque: consignerManque,
    registre: chargerRegistre,
    verifierRegistre: verifierRegistre,
    telechargerRegistre: telechargerRegistre,
    version: 'boucle/v1'
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', brancherEtat);
  else brancherEtat();
})();
