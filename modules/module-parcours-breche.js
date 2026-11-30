/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le parcours brèche, premières 24 heures (rétention R3
 * d'Alex, ronde d'idées du soir nº 1, 29 novembre 2026, retenue à
 * 20 h 04 — « on ajoute tout » ; construite le 30 novembre 2026).
 *
 * Quand une plateforme annonce un incident de confidentialité, c'est
 * au moment où les gens paniquent qu'un chemin daté et sourcé
 * accompagne le mieux. Ce module est le gabarit unique prévu par la
 * définition d'origine, alimenté par les données que le Registre des
 * conditions tient déjà : pour la plateforme choisie, il dit quelles
 * données elle détient selon sa politique, les gestes immédiats à
 * poser dans les premières 24 heures, et il génère la demande qui
 * s'applique — « mes données sont-elles touchées ? » — prête à être
 * envoyée par le visiteur lui-même.
 *
 * Tout se passe sur l'appareil du visiteur. Aucun appel réseau.
 *
 * Bornes, écrites : les données détenues portées ici viennent du
 * Registre des conditions (passe 1, lue le 3 novembre 2026 : TikTok,
 * Snapchat, Discord, Meta, X). Pour les autres plateformes du module
 * de données, les catégories sont celles de leurs outils et politiques
 * publics, sans fait de contrat. Le parcours est un accompagnement,
 * pas un avis juridique ni une procédure d'urgence : un compte
 * compromis en ce moment même se traite d'abord chez la plateforme et,
 * en cas de fraude, auprès de sa banque et des autorités.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

const PARCOURS_24H = [
  {
    fenetre: 'Heure 0 à 1 — Constater et dater',
    gestes: [
      'Gardez l’avis d’incident tel quel : capture d’écran ou courriel conservé, avec sa date. Ne le supprimez pas, ne le résumez pas de mémoire.',
      'Notez l’heure à laquelle vous l’avez reçu et par quel canal (courriel, notification, presse). C’est le point zéro de votre dossier.',
      'Vérifiez que l’avis est authentique : un vrai avis ne demande jamais votre mot de passe. En cas de doute, passez par le site officiel de la plateforme, jamais par le lien du message.'
    ]
  },
  {
    fenetre: 'Heures 1 à 4 — Demander et verrouiller',
    gestes: [
      'Envoyez la demande générée ci-dessous : « mes données sont-elles touchées ? » Une question écrite et datée vaut mieux qu’une attente silencieuse.',
      'Changez le mot de passe du compte touché — et de tout compte qui partage le même. Activez la double authentification si elle ne l’est pas.',
      'Si le même courriel sert à votre banque ou à vos services essentiels, vérifiez-les maintenant : sessions ouvertes, alertes, mouvements inconnus.'
    ]
  },
  {
    fenetre: 'Heures 4 à 24 — Consigner et suivre',
    gestes: [
      'Consignez chaque fait dans votre dossier : ce que la plateforme annonce, ce qu’elle répond, les dates. Un fait daté se prouve ; un souvenir se discute.',
      'Surveillez les comptes liés : courriel de récupération, comptes connectés par « se connecter avec », moyens de paiement enregistrés.',
      'Si la plateforme ne répond pas, ou répond sans dire si vos données sont touchées, la suite existe : la Commission d’accès à l’information du Québec reçoit les plaintes des personnes concernées.'
    ]
  }
];

function construireDemandeBreche(contexte) {
  return (
    'Objet : Incident de confidentialité annoncé — mes données sont-elles touchées ?\n\n' +
    'Bonjour,\n\n' +
    'Vous avez annoncé un incident de confidentialité' + (contexte.dateAvis ? ' (avis reçu le ' + contexte.dateAvis + ')' : '') +
    '. Je suis utilisateur' + (contexte.plateforme ? ' de ' + contexte.plateforme : ' de votre plateforme') +
    (contexte.compte ? ' (compte : ' + contexte.compte + ')' : '') + '.\n\n' +
    'Je vous demande de me confirmer par écrit :\n' +
    '1. si des renseignements personnels me concernant sont touchés par cet incident ;\n' +
    '2. le cas échéant, les catégories de renseignements concernées et la période visée ;\n' +
    '3. les mesures que vous avez prises et celles que vous me recommandez.\n\n' +
    'Merci de répondre dans un délai raisonnable et de conserver la présente demande à mon dossier.\n\n' +
    (contexte.nom ? contexte.nom + '\n' : '') + 'Date : ' + contexte.aujourdHui
  );
}

/* ------------------------------------------------------------------ */
/* Branchement à la page (aucun effet hors navigateur)                 */
/* ------------------------------------------------------------------ */
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const sel = document.getElementById('pb-plateforme');
    if (!sel) return;
    if (typeof SOPHIA_PLATEFORMES !== 'undefined') {
      SOPHIA_PLATEFORMES.forEach((p) => {
        const o = document.createElement('option');
        o.value = p.id; o.textContent = p.nom;
        sel.appendChild(o);
      });
    }
    const zoneDonnees = document.getElementById('pb-donnees');
    const zoneGestes = document.getElementById('pb-gestes');
    function rendre() {
      const p = typeof sophiaPlateformeParId !== 'undefined' ? sophiaPlateformeParId(sel.value) : null;
      if (!p) return;
      if (zoneDonnees) {
        zoneDonnees.innerHTML = '';
        const h = document.createElement('h3');
        h.textContent = 'Ce que ' + p.nom + ' détient, selon sa politique';
        zoneDonnees.appendChild(h);
        const ul = document.createElement('ul');
        p.donnees.forEach((d) => {
          const li = document.createElement('li');
          li.textContent = d;
          ul.appendChild(li);
        });
        zoneDonnees.appendChild(ul);
        if (p.exportDelai) {
          const note = document.createElement('p');
          note.textContent = 'Délai énoncé dans ses documents : ' + p.exportDelai;
          zoneDonnees.appendChild(note);
        }
      }
      if (zoneGestes) {
        zoneGestes.innerHTML = '';
        PARCOURS_24H.forEach((etape) => {
          const h = document.createElement('h3');
          h.textContent = etape.fenetre;
          zoneGestes.appendChild(h);
          const ul = document.createElement('ul');
          etape.gestes.forEach((g) => {
            const li = document.createElement('li');
            li.textContent = g;
            ul.appendChild(li);
          });
          zoneGestes.appendChild(ul);
        });
      }
    }
    sel.addEventListener('change', rendre);
    rendre();

    const bouton = document.getElementById('pb-generer');
    if (bouton) bouton.addEventListener('click', () => {
      const p = typeof sophiaPlateformeParId !== 'undefined' ? sophiaPlateformeParId(sel.value) : null;
      const lettre = construireDemandeBreche({
        plateforme: p ? p.nom : '',
        dateAvis: document.getElementById('pb-date-avis').value,
        compte: document.getElementById('pb-compte').value.trim(),
        nom: document.getElementById('pb-nom').value.trim(),
        aujourdHui: new Date().toISOString().slice(0, 10)
      });
      document.getElementById('pb-lettre').textContent = lettre;
      document.getElementById('pb-copier').disabled = false;
      document.getElementById('pb-telecharger').disabled = false;
    });
    const cp = document.getElementById('pb-copier');
    if (cp) cp.addEventListener('click', () => {
      const t = document.getElementById('pb-lettre').textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(t);
    });
    const dl = document.getElementById('pb-telecharger');
    if (dl) dl.addEventListener('click', () => {
      const t = document.getElementById('pb-lettre').textContent;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([t], { type: 'text/plain;charset=utf-8' }));
      a.download = 'demande-breche-mes-donnees.txt';
      a.click();
      URL.revokeObjectURL(a.href);
    });
  });
}

if (typeof window !== 'undefined') {
  window.SOPHIA_PARCOURS_BRECHE = { PARCOURS_24H, construireDemandeBreche };
}
