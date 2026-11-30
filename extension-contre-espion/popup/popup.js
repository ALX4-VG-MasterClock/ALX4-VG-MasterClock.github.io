/* Espion inverse — fenêtre surgissante : le rapport inverse de l'onglet courant.
 * Où (destinataire), quand (horodatage), pourquoi (but déclaré), quoi faire (geste).
 * L'onglet visé peut être précisé par ?tabId= dans l'adresse (utile aux épreuves). */
'use strict';

var tabIdCourant = null;

function envoyer(message) {
  return new Promise(function (resolve) {
    chrome.runtime.sendMessage(message, function (reponse) {
      resolve(reponse || { ok: false, raison: 'sans réponse' });
    });
  });
}

function formaterHeure(iso) {
  try {
    return new Date(iso).toLocaleString('fr-CA', { hour12: false });
  } catch (e) {
    return iso;
  }
}

function el(tag, classe, texte) {
  var n = document.createElement(tag);
  if (classe) n.className = classe;
  if (texte != null) n.textContent = texte;
  return n;
}

function rendreRapport(rapport) {
  var resume = document.getElementById('resume-texte');
  var page = document.getElementById('resume-page');
  var liste = document.getElementById('liste-destinataires');
  var aucun = document.getElementById('aucun');
  liste.textContent = '';

  if (!rapport || !rapport.page) {
    resume.textContent = 'Page inconnue : rechargez la page, puis rouvrez cette fenêtre.';
    page.textContent = '';
    aucun.hidden = false;
    return;
  }

  resume.textContent = 'Ce qui est parti de cette page : ' + rapport.totalRequetes +
    ' requêtes vers ' + rapport.destinataires.length + ' destinataires' +
    ' (' + rapport.identifies + ' identifiés, ' + rapport.nonIdentifies + ' non identifiés).';
  page.textContent = rapport.page;
  aucun.hidden = rapport.destinataires.length > 0;

  /* Alarme de changement silencieux : nouveaux destinataires sur un site connu. */
  var zoneNouveaux = document.getElementById('zone-nouveaux');
  var listeNouveaux = document.getElementById('liste-nouveaux');
  listeNouveaux.textContent = '';
  var nouveaux = rapport.nouveaux || [];
  zoneNouveaux.hidden = nouveaux.length === 0;
  nouveaux.forEach(function (d) {
    var ligne = el('p', 'nouveau', '• ' + d.hote + (d.pisteur ? ' — ' + d.pisteur.nom + ' (' + d.pisteur.entreprise + ')' : ' — tiers non identifié'));
    listeNouveaux.appendChild(ligne);
  });

  rapport.destinataires.forEach(function (d) {
    var bloc = el('article', 'destinataire' + (d.pisteur ? '' : ' inconnu'));
    var entete = el('div', 'entete');
    var nom = d.pisteur ? d.pisteur.nom : 'Tiers non identifié';
    entete.appendChild(el('strong', null, nom));
    entete.appendChild(el('span', 'hote', d.hote));
    bloc.appendChild(entete);

    if (d.pisteur) {
      bloc.appendChild(el('p', 'meta', d.pisteur.entreprise + ' — ' + d.pisteur.categorie));
      bloc.appendChild(el('p', 'but', d.pisteur.but));
    } else {
      bloc.appendChild(el('p', 'but', 'Ce domaine n\'est pas dans la base locale des pisteurs connus. Il est montré quand même : un tiers que l\'on ne sait pas nommer reste un tiers. Aucune identification n\'est inventée.'));
    }

    bloc.appendChild(el('p', 'quand', d.requetes + ' requête' + (d.requetes > 1 ? 's' : '') +
      ' — première à ' + formaterHeure(d.premierVu) + ', dernière à ' + formaterHeure(d.dernierVu) + '.'));

    if (d.pisteur && d.decision === 'demander') {
      bloc.appendChild(el('p', 'regle-demande', 'Votre règle debout pour cette famille : « me demander ». Rien n\'est bloqué d\'office — l\'interrupteur ci-dessous est votre décision pour ce pisteur.'));
    } else if (d.pisteur && d.decision === 'bloquer') {
      bloc.appendChild(el('p', 'regle-demande', 'Votre règle debout pour cette famille : « bloquer par défaut » — le blocage s\'applique automatiquement dès l\'observation.'));
    }

    if (d.pisteur) {
      var geste = el('p', 'geste');
      geste.appendChild(el('span', 'geste-titre', 'Le geste possible : '));
      if (d.pisteur.geste && d.pisteur.geste.type === 'lien' && d.pisteur.geste.url) {
        var lien = el('a', null, d.pisteur.geste.texte);
        lien.href = d.pisteur.geste.url;
        lien.target = '_blank';
        lien.rel = 'noopener noreferrer';
        geste.appendChild(lien);
      } else {
        geste.appendChild(el('span', null, d.pisteur.geste ? d.pisteur.geste.texte : 'Réglage dans le navigateur ou blocage ci-dessous.'));
      }
      bloc.appendChild(geste);

      var zoneBlocage = el('label', 'blocage');
      var interrupteur = document.createElement('input');
      interrupteur.type = 'checkbox';
      interrupteur.checked = !!d.bloque;
      interrupteur.addEventListener('change', async function () {
        interrupteur.disabled = true;
        var res = await envoyer({ type: 'basculerBlocage', pisteurId: d.pisteur.id, actif: interrupteur.checked });
        if (!res || !res.ok) {
          interrupteur.checked = !interrupteur.checked;
          alert('Le blocage n\'a pas pu être ' + (interrupteur.checked ? 'activé' : 'retiré') + (res && res.raison ? ' : ' + res.raison : '.'));
        }
        interrupteur.disabled = false;
      });
      zoneBlocage.appendChild(interrupteur);
      zoneBlocage.appendChild(el('span', null, ' Bloquer ce pisteur (tous ses domaines, sur tous les sites) — réversible, éteint par défaut.'));
      bloc.appendChild(zoneBlocage);
    }

    liste.appendChild(bloc);
  });
}

async function charger() {
  var params = new URLSearchParams(location.search);
  var tabIdParam = params.get('tabId');
  if (tabIdParam) {
    tabIdCourant = parseInt(tabIdParam, 10);
  } else {
    var tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    tabIdCourant = tabs && tabs[0] ? tabs[0].id : null;
  }
  if (tabIdCourant == null) {
    document.getElementById('resume-texte').textContent = 'Aucun onglet actif trouvé.';
    return;
  }
  var rapport = await envoyer({ type: 'getRapport', tabId: tabIdCourant });
  rendreRapport(rapport);
  await majJournalEtat();
}

async function majJournalEtat(texte) {
  var etat = document.getElementById('journal-etat');
  var res = await envoyer({ type: 'getJournal' });
  var n = res && res.journal ? res.journal.length : 0;
  etat.textContent = (texte ? texte + ' ' : '') + 'Journal : ' + n + ' entrée' + (n > 1 ? 's' : '') + ' sur cet appareil.';
}

document.getElementById('btn-verser').addEventListener('click', async function () {
  if (tabIdCourant == null) return;
  var res = await envoyer({ type: 'verserJournal', tabId: tabIdCourant });
  if (res && res.ok) {
    await majJournalEtat('Versé : entrée nº ' + res.seq + ', sceau ' + String(res.sceau).slice(0, 12) + '…');
  } else {
    await majJournalEtat('Le versement a échoué' + (res && res.raison ? ' : ' + res.raison : '.'));
  }
});

document.getElementById('btn-verifier').addEventListener('click', async function () {
  var res = await envoyer({ type: 'verifierJournal' });
  if (res && res.resultat === 'MATCH') {
    await majJournalEtat('Vérification du journal : MATCH — ' + res.entrees + ' entrée(s) recalculées, la chaîne tient.');
  } else if (res) {
    await majJournalEtat('Vérification du journal : ÉCART à l\'entrée nº ' + res.index + ' (' + res.raison + '). Le journal a été modifié hors de l\'extension.');
  }
});

document.getElementById('btn-exporter').addEventListener('click', async function () {
  var res = await envoyer({ type: 'getJournal' });
  var journal = res && res.journal ? res.journal : [];
  telecharger('espion-inverse-journal.json',
    JSON.stringify({ exporte: new Date().toISOString(), entrees: journal }, null, 2),
    'application/json');
});

function telecharger(nomFichier, contenu, type) {
  var blob = new Blob([contenu], { type: type });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = nomFichier;
  a.click();
  setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
}

document.getElementById('btn-piece').addEventListener('click', async function () {
  var res = await envoyer({ type: 'genererPiece' });
  if (res && res.ok) {
    telecharger('espion-inverse-piece.txt', res.piece, 'text/plain;charset=utf-8');
    await majJournalEtat('Pièce générée (vérification du journal : ' + res.verification + ').');
  } else {
    await majJournalEtat('La pièce n\'a pas pu être générée' + (res && res.raison ? ' : ' + res.raison : '.'));
  }
});

document.getElementById('btn-regles').addEventListener('click', function () {
  chrome.runtime.openOptionsPage();
});

document.addEventListener('DOMContentLoaded', charger);
