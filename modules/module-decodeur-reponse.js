/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le décodeur de réponse reçue (rétention R1 d'Alex, ronde
 * d'idées du soir nº 1, 29 novembre 2026, retenue à 20 h 04 — « on
 * ajoute tout » ; construite le 30 novembre 2026).
 *
 * Le visiteur colle, dans son navigateur seulement, la réponse qu'une
 * plateforme lui a envoyée après sa demande de renseignements. Le
 * module la décompose en langage clair : le délai a-t-il été respecté,
 * le refus est-il motivé, qu'est-ce qui manque — puis il génère la
 * suite qui s'applique : une relance, une demande de révision, ou une
 * plainte à la Commission d'accès à l'information du Québec.
 *
 * Tout se passe sur l'appareil du visiteur : le texte collé n'est ni
 * envoyé, ni conservé, ni lu par quiconque d'autre. Aucun appel
 * réseau dans ce module.
 *
 * Bornes, écrites : l'analyse repère des signaux dans les mots de la
 * réponse (un refus annoncé, des frais réclamés, une prolongation
 * déclarée…). Elle ne lit pas les intentions et ne tranche aucune
 * question de droit : c'est un aide de lecture, pas un avis juridique.
 * Le délai de référence porté ici — 30 jours pour répondre à une
 * demande d'accès ou de rectification — est celui de la Loi sur la
 * protection des renseignements personnels dans le secteur privé du
 * Québec, telle que modifiée par la Loi 25 ; une prolongation unique
 * est possible dans les cas prévus, si elle est annoncée avant
 * l'échéance. Le régime applicable peut différer (organisme public,
 * entreprise fédérale) : la page le dit, le module le répète.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

const DELAI_LEGAL_JOURS = 30;

const SIGNAUX_REPONSE = [
  {
    cle: 'refus',
    motifs: [/\brefus/i, /ne pouvons pas (donner suite|accéder|communiquer)/i, /unable to (provide|comply)/i, /\bdenied\b/i, /\bdeny\b/i, /rejet(ons|ée|é)\b/i],
    lecture: 'La réponse contient un refus, total ou partiel.'
  },
  {
    cle: 'motif',
    motifs: [/en raison de/i, /parce que/i, /motif/i, /exception/i, /article\s*\d+/i, /because of/i, /pursuant to/i, /en vertu de/i],
    lecture: 'La réponse invoque une raison ou un texte pour justifier sa position.'
  },
  {
    cle: 'frais',
    motifs: [/\bfrais\b/i, /factur/i, /\bfee(s)?\b/i, /paiement/i, /coût de transcription/i],
    lecture: 'La réponse réclame des frais.'
  },
  {
    cle: 'prolongation',
    motifs: [/prolong/i, /délai supplémentaire/i, /additional (time|delay)/i, /extension of time/i, /plus de temps/i],
    lecture: 'La réponse annonce une prolongation du délai.'
  },
  {
    cle: 'identite',
    motifs: [/identité/i, /identity/i, /vérifier votre/i, /pièce d’identité/i, /preuve d’identité/i, /verify your/i],
    lecture: 'La réponse demande de vérifier votre identité.'
  },
  {
    cle: 'partiel',
    motifs: [/partiel/i, /une partie (de|des)/i, /partial/i, /certains (renseignements|documents)/i],
    lecture: 'La réponse semble ne couvrir qu’une partie de la demande.'
  },
  {
    cle: 'recours',
    motifs: [/commission d’accès/i, /\bCAI\b/, /recours/i, /révision/i, /plainte/i, /appeal/i, /review by/i, /complaint/i],
    lecture: 'La réponse mentionne un recours ou une révision possible.'
  },
  {
    cle: 'responsable',
    motifs: [/responsable de la protection/i, /responsable des renseignements/i, /privacy officer/i, /vie privée/i, /protection des renseignements/i],
    lecture: 'La réponse nomme un responsable des renseignements personnels ou un canal vie privée.'
  }
];

function joursEntre(dateA, dateB) {
  const a = new Date(dateA + 'T00:00:00');
  const b = new Date(dateB + 'T00:00:00');
  if (isNaN(a) || isNaN(b)) return null;
  return Math.round((b - a) / 86400000);
}

function analyserReponse(entree) {
  const texte = String(entree.texte || '');
  const signaux = SIGNAUX_REPONSE.map((s) => ({
    cle: s.cle,
    trouve: s.motifs.some((m) => m.test(texte)),
    lecture: s.lecture
  }));
  const par = {};
  signaux.forEach((s) => { par[s.cle] = s.trouve; });

  const delaiJours = (entree.dateDemande && entree.dateReponse)
    ? joursEntre(entree.dateDemande, entree.dateReponse) : null;

  let delaiVerdict = 'Dates non fournies : le délai ne peut pas être mesuré.';
  if (delaiJours !== null) {
    if (delaiJours < 0) {
      delaiVerdict = 'La date de réponse précède la date de demande : vérifiez les dates saisies.';
    } else if (delaiJours <= DELAI_LEGAL_JOURS) {
      delaiVerdict = 'Délai de ' + delaiJours + ' jour(s) : dans le délai de référence de ' + DELAI_LEGAL_JOURS + ' jours.';
    } else if (par.prolongation) {
      delaiVerdict = 'Délai de ' + delaiJours + ' jour(s) : au-delà des ' + DELAI_LEGAL_JOURS + ' jours de référence, mais la réponse annonce une prolongation — c’est elle qu’il faut dater et garder.';
    } else {
      delaiVerdict = 'Délai de ' + delaiJours + ' jour(s) : au-delà du délai de référence de ' + DELAI_LEGAL_JOURS + ' jours, sans prolongation annoncée dans la réponse.';
    }
  }

  const manques = [];
  if (par.refus && !par.motif) manques.push('Un refus sans motif énoncé : la réponse ne dit pas sur quoi il repose.');
  if (par.refus && !par.recours) manques.push('Aucun recours mentionné : la réponse ne dit pas comment la contester.');
  if (par.frais) manques.push('Des frais sont réclamés : au Québec, la reproduction et la transcription peuvent être facturées à un coût raisonnable, mais la consultation sur place est gratuite — la réponse devrait distinguer les deux.');
  if (par.partiel) manques.push('Une réponse partielle : le reste de la demande n’est pas traité, ou pas nommé.');
  if (!par.responsable) manques.push('Aucun responsable des renseignements personnels nommé : c’est pourtant le canal par lequel la suite transite.');

  let suite = 'relance';
  if (par.refus && !par.motif) suite = 'revision';
  else if (delaiJours !== null && delaiJours > DELAI_LEGAL_JOURS && !par.prolongation) suite = 'plainte';
  else if (par.refus) suite = 'revision';

  return { delaiJours, delaiVerdict, signaux, manques, suiteRecommandee: suite };
}

const GABARITS_SUITE = {
  relance: {
    titre: 'La relance — quand la réponse est incomplète ou le délai passé',
    corps: (c) =>
      'Objet : Relance — demande de renseignements personnels du ' + c.dateDemande + '\n\n' +
      'Bonjour,\n\n' +
      'Le ' + c.dateDemande + ', je vous ai adressé une demande de renseignements personnels' + (c.plateforme ? ' (service : ' + c.plateforme + ')' : '') + '. ' +
      (c.dateReponse ? 'Votre réponse du ' + c.dateReponse + ' ne traite pas l’ensemble de ma demande. ' : 'À ce jour, je n’ai pas reçu de réponse complète. ') +
      'Je vous demande de la compléter, ou de m’indiquer par écrit ce qui manque et le délai dans lequel le reste suivra.\n\n' +
      'Je conserve la présente relance et vos réponses dans mon dossier. Merci de traiter cette demande dans le délai prévu par la loi.\n\n' +
      (c.nom ? c.nom + '\n' : '') + 'Date : ' + c.aujourdHui
  },
  revision: {
    titre: 'La demande de révision — quand le refus n’est pas motivé',
    corps: (c) =>
      'Objet : Demande de révision — refus de communiquer des renseignements personnels\n\n' +
      'Bonjour,\n\n' +
      'Le ' + c.dateDemande + ', je vous ai adressé une demande de renseignements personnels' + (c.plateforme ? ' (service : ' + c.plateforme + ')' : '') + '. ' +
      (c.dateReponse ? 'Votre réponse du ' + c.dateReponse + ' refuse d’y donner suite ' : 'Votre réponse refuse d’y donner suite ') +
      'sans énoncer le motif sur lequel ce refus repose.\n\n' +
      'Je demande la révision de cette décision. Merci de m’indiquer par écrit le motif précis du refus et le texte sur lequel il s’appuie, ou de communiquer les renseignements demandés. À défaut, je pourrai porter le dossier devant la Commission d’accès à l’information du Québec, ce que je préférerais éviter si une réponse motivée peut être donnée ici.\n\n' +
      (c.nom ? c.nom + '\n' : '') + 'Date : ' + c.aujourdHui
  },
  plainte: {
    titre: 'La plainte à la CAI — quand le délai est dépassé sans prolongation annoncée',
    corps: (c) =>
      'Objet : Plainte — défaut de réponse dans le délai (demande du ' + c.dateDemande + ')\n\n' +
      'Commission d’accès à l’information du Québec,\n\n' +
      'Le ' + c.dateDemande + ', j’ai adressé une demande de renseignements personnels à ' + (c.plateforme || 'l’entreprise visée') + '. ' +
      (c.dateReponse ? 'La réponse reçue le ' + c.dateReponse + ' est arrivée après le délai de référence de 30 jours, sans qu’une prolongation m’ait été annoncée. ' : 'À ce jour, aucune réponse ne m’est parvenue, et aucune prolongation ne m’a été annoncée. ') +
      'Je joins à la présente ma demande et les réponses reçues, et je demande l’examen du dossier.\n\n' +
      'Ceci est un brouillon préparé localement : avant l’envoi, vérifiez la procédure et les formulaires en vigueur sur le site de la Commission (cai.gouv.qc.ca).\n\n' +
      (c.nom ? c.nom + '\n' : '') + 'Date : ' + c.aujourdHui
  }
};

function construireLettreSuite(type, contexte) {
  const g = GABARITS_SUITE[type];
  if (!g) return null;
  return { titre: g.titre, texte: g.corps(contexte) };
}

/* ------------------------------------------------------------------ */
/* Branchement à la page (aucun effet hors navigateur)                 */
/* ------------------------------------------------------------------ */
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const sel = document.getElementById('dec-plateforme');
    if (sel && typeof SOPHIA_PLATEFORMES !== 'undefined') {
      const opt = document.createElement('option');
      opt.value = ''; opt.textContent = '— Choisir (facultatif) —';
      sel.appendChild(opt);
      SOPHIA_PLATEFORMES.forEach((p) => {
        const o = document.createElement('option');
        o.value = p.id; o.textContent = p.nom;
        sel.appendChild(o);
      });
    }
    const bouton = document.getElementById('dec-analyser');
    if (!bouton) return;
    bouton.addEventListener('click', () => {
      const plateformeEl = document.getElementById('dec-plateforme');
      const plateforme = plateformeEl && plateformeEl.selectedOptions && plateformeEl.selectedOptions[0]
        ? plateformeEl.selectedOptions[0].textContent : '';
      const contexte = {
        texte: document.getElementById('dec-texte').value,
        dateDemande: document.getElementById('dec-date-demande').value,
        dateReponse: document.getElementById('dec-date-reponse').value,
        plateforme: plateforme,
        nom: document.getElementById('dec-nom').value.trim(),
        aujourdHui: new Date().toISOString().slice(0, 10)
      };
      const r = analyserReponse(contexte);
      const zone = document.getElementById('dec-resultats');
      zone.innerHTML = '';
      const h = document.createElement('h3');
      h.textContent = 'Ce que la réponse dit — et ce qu’elle ne dit pas';
      zone.appendChild(h);
      const pv = document.createElement('p');
      pv.innerHTML = '<strong>Délai :</strong> ';
      pv.appendChild(document.createTextNode(r.delaiVerdict));
      zone.appendChild(pv);
      const ul = document.createElement('ul');
      r.signaux.forEach((s) => {
        const li = document.createElement('li');
        li.textContent = (s.trouve ? 'Présent — ' : 'Absent — ') + s.lecture;
        ul.appendChild(li);
      });
      zone.appendChild(ul);
      if (r.manques.length) {
        const hm = document.createElement('h4');
        hm.textContent = 'Ce qui manque';
        zone.appendChild(hm);
        const um = document.createElement('ul');
        r.manques.forEach((m) => {
          const li = document.createElement('li');
          li.textContent = m;
          um.appendChild(li);
        });
        zone.appendChild(um);
      }
      const hs = document.createElement('h4');
      hs.textContent = 'La suite qui s’applique';
      zone.appendChild(hs);
      const ps = document.createElement('p');
      ps.textContent = 'D’après les signaux repérés, la suite préparée est : ' + GABARITS_SUITE[r.suiteRecommandee].titre + '. Les trois suites peuvent être générées et relues ci-dessous — rien ne part sans vous.';
      zone.appendChild(ps);
      ['relance', 'revision', 'plainte'].forEach((type) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = 'Générer : ' + type;
        if (type === r.suiteRecommandee) b.setAttribute('aria-current', 'true');
        b.addEventListener('click', () => {
          const lettre = construireLettreSuite(type, contexte);
          const pre = document.getElementById('dec-suite');
          pre.textContent = lettre.titre + '\n\n' + lettre.texte;
          document.getElementById('dec-copier').disabled = false;
          document.getElementById('dec-telecharger').disabled = false;
        });
        zone.appendChild(b);
        zone.appendChild(document.createTextNode(' '));
      });
      const copier = document.getElementById('dec-copier');
      const telecharger = document.getElementById('dec-telecharger');
      if (copier) copier.onclick = () => {
        const t = document.getElementById('dec-suite').textContent;
        if (navigator.clipboard) navigator.clipboard.writeText(t);
      };
      if (telecharger) telecharger.onclick = () => {
        const t = document.getElementById('dec-suite').textContent;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([t], { type: 'text/plain;charset=utf-8' }));
        a.download = 'suite-decodeur-reponse.txt';
        a.click();
        URL.revokeObjectURL(a.href);
      };
    });
  });
}

if (typeof window !== 'undefined') {
  window.SOPHIA_DECODEUR = { analyserReponse, construireLettreSuite, joursEntre, DELAI_LEGAL_JOURS };
}
