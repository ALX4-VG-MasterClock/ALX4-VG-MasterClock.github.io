/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Le départ propre (rétention R4 d'Alex, ronde d'idées du
 * soir nº 1, 29 novembre 2026, retenue à 20 h 04 — « on ajoute tout » ;
 * construite le 30 novembre 2026). Recoupée par le droit de révocation
 * de la série (texte 21) : même geste, vu du départ.
 *
 * Fermer un compte au hasard, c'est perdre ses données ou laisser
 * derrière soi ce qu'on voulait effacer. Ce module orchestre la
 * séquence dans le bon ordre :
 *   1. exporter d'abord (le geste du contrôle d'export) ;
 *   2. vérifier l'export — la boîte reçue contre les catégories
 *      promises (la page controle-export.html) ;
 *   3. demander l'effacement ensuite (la lettre est générée ici) ;
 *   4. noter le délai promis — l'échéance est calculée et datée ;
 *   5. repartir avec un reçu de sortie, scellé par SHA-256, gardé
 *      chez soi.
 * La séquence se consigne dans le navigateur du visiteur (stockage
 * local de cet appareil seulement) : rien n'est envoyé au site.
 * Aucun appel réseau dans ce module.
 *
 * Bornes, écrites : l'effacement demandé n'est pas l'effacement
 * obtenu — certaines conservations sont prévues par les lois ou les
 * contrats, et la plateforme peut opposer des motifs. Le reçu de
 * sortie atteste la séquence faite par le visiteur, avec ses dates ;
 * il ne certifie pas ce que la plateforme a fait de son bord. Ce
 * module accompagne ; il n'est pas un avis juridique.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

const CLE_STOCKAGE_DEPART = 'sophia-depart-propre-v1';

const ETAPES_DEPART = [
  { cle: 'export', titre: '1 · Exporter d’abord', texte: 'Téléchargez l’export complet de vos données AVANT toute fermeture : après la suppression du compte, l’outil d’export disparaît avec lui. Le chemin par plateforme est au contrôle d’export.' },
  { cle: 'verification', titre: '2 · Vérifier l’export', texte: 'Passez le paquet reçu au contrôle d’export : les catégories promises contre les fichiers livrés, et gardez le reçu de l’écart. Un départ propre commence par une boîte vérifiée.' },
  { cle: 'effacement', titre: '3 · Demander l’effacement', texte: 'La demande d’effacement se fait par écrit, datée, au responsable des renseignements personnels — la lettre ci-dessous. Elle vise les renseignements que la plateforme n’a plus de raison de conserver.' },
  { cle: 'delai', titre: '4 · Noter le délai promis', texte: 'Ce que la plateforme promet — ou tait — comme délai se note avec sa date : c’est l’échéance à laquelle la relance se mesurera. Silence noté vaut silence prouvé.' },
  { cle: 'recu', titre: '5 · Repartir avec le reçu de sortie', texte: 'Le reçu de sortie rassemble la séquence, ses dates et son empreinte. Il se garde chez vous, hors de la plateforme quittée : c’est la preuve du départ, tenue par la personne qui part.' }
];

function echeanceDepuis(dateISO, jours) {
  const d = new Date(dateISO + 'T00:00:00');
  if (isNaN(d)) return null;
  d.setDate(d.getDate() + Number(jours || 0));
  return d.toISOString().slice(0, 10);
}

function construireDemandeEffacement(contexte) {
  return (
    'Objet : Demande d’effacement de mes renseignements personnels\n\n' +
    'Bonjour,\n\n' +
    'Je mets fin à mon utilisation de ' + (contexte.plateforme || 'votre plateforme') +
    (contexte.compte ? ' (compte : ' + contexte.compte + ')' : '') +
    '. Avant la fermeture, j’ai exporté mes données et vérifié le paquet reçu.\n\n' +
    'Je demande l’effacement des renseignements personnels me concernant que vous conservez, ' +
    'à l’exception de ceux qu’une loi vous oblige à conserver — auquel cas, merci de m’indiquer ' +
    'par écrit lesquels, au titre de quelle obligation, et pour quelle durée.\n\n' +
    'Merci de confirmer l’effacement par écrit lorsqu’il sera fait, et de me donner le délai ' +
    'dans lequel il le sera si ce n’est pas immédiat.\n\n' +
    (contexte.nom ? contexte.nom + '\n' : '') + 'Date : ' + contexte.aujourdHui
  );
}

async function construireRecuSortie(etapes, contexte) {
  const lignes = [];
  lignes.push('REÇU DE SORTIE — DÉPART PROPRE (SoPHIa)');
  lignes.push('Plateforme quittée : ' + (contexte.plateforme || '(non nommée)'));
  if (contexte.compte) lignes.push('Compte : ' + contexte.compte);
  lignes.push('Séquence consignée le : ' + contexte.aujourdHui);
  lignes.push('');
  ETAPES_DEPART.forEach((e) => {
    const fait = etapes[e.cle];
    lignes.push((fait ? '✓ ' : '— ') + e.titre + (fait && fait.date ? ' — fait le ' + fait.date : ''));
  });
  if (contexte.echeance) {
    lignes.push('');
    lignes.push('Échéance notée pour la confirmation d’effacement : ' + contexte.echeance);
  }
  const canonique = lignes.join('\n');
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonique));
  const empreinte = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  lignes.push('');
  lignes.push('Empreinte SHA-256 du présent reçu : ' + empreinte);
  lignes.push('');
  lignes.push('Borne : ce reçu atteste la séquence faite par la personne qui part, avec');
  lignes.push('ses dates. Il ne certifie pas ce que la plateforme a fait de son bord :');
  lignes.push('la confirmation écrite de l’effacement, quand elle vient, s’y ajoute.');
  lignes.push('© 2026 Alexandre Vautour Gagnon — SoPHIa, Mémoire Cumulative Chaînée Souveraine.');
  return lignes.join('\n');
}

/* ------------------------------------------------------------------ */
/* Branchement à la page (aucun effet hors navigateur)                 */
/* ------------------------------------------------------------------ */
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const sel = document.getElementById('dp-plateforme');
    if (!sel) return;
    if (typeof SOPHIA_PLATEFORMES !== 'undefined') {
      SOPHIA_PLATEFORMES.forEach((p) => {
        const o = document.createElement('option');
        o.value = p.id; o.textContent = p.nom;
        sel.appendChild(o);
      });
    }
    const note = document.getElementById('dp-delai-note');
    function majDelai() {
      const p = typeof sophiaPlateformeParId !== 'undefined' ? sophiaPlateformeParId(sel.value) : null;
      if (!note) return;
      note.textContent = p && p.exportDelai
        ? 'Ce que ses documents énoncent : ' + p.exportDelai
        : 'Aucun délai porté au registre pour cette plateforme : notez celui que la plateforme vous annoncera — ou son silence.';
    }
    sel.addEventListener('change', majDelai);
    majDelai();

    function lireEtapes() {
      const etapes = {};
      ETAPES_DEPART.forEach((e) => {
        const caseACocher = document.getElementById('dp-fait-' + e.cle);
        const date = document.getElementById('dp-date-' + e.cle);
        etapes[e.cle] = { fait: !!(caseACocher && caseACocher.checked), date: date ? date.value : '' };
      });
      return etapes;
    }
    function sauver() {
      try {
        localStorage.setItem(CLE_STOCKAGE_DEPART, JSON.stringify({
          plateforme: sel.value,
          compte: document.getElementById('dp-compte').value,
          nom: document.getElementById('dp-nom').value,
          delaiJours: document.getElementById('dp-delai-jours').value,
          etapes: lireEtapes()
        }));
      } catch (e) { /* stockage indisponible : la séquence reste à l’écran */ }
    }
    function restaurer() {
      try {
        const brut = localStorage.getItem(CLE_STOCKAGE_DEPART);
        if (!brut) return;
        const d = JSON.parse(brut);
        if (d.plateforme) sel.value = d.plateforme;
        if (d.compte) document.getElementById('dp-compte').value = d.compte;
        if (d.nom) document.getElementById('dp-nom').value = d.nom;
        if (d.delaiJours) document.getElementById('dp-delai-jours').value = d.delaiJours;
        if (d.etapes) ETAPES_DEPART.forEach((e) => {
          const s = d.etapes[e.cle];
          if (!s) return;
          const caseACocher = document.getElementById('dp-fait-' + e.cle);
          const date = document.getElementById('dp-date-' + e.cle);
          if (caseACocher) caseACocher.checked = !!s.fait;
          if (date && s.date) date.value = s.date;
        });
        majDelai();
      } catch (e) { /* un stockage illisible ne casse pas la page */ }
    }
    restaurer();
    document.querySelectorAll('input, select').forEach((el) => el.addEventListener('change', sauver));

    const bl = document.getElementById('dp-generer-lettre');
    if (bl) bl.addEventListener('click', () => {
      const p = typeof sophiaPlateformeParId !== 'undefined' ? sophiaPlateformeParId(sel.value) : null;
      document.getElementById('dp-lettre').textContent = construireDemandeEffacement({
        plateforme: p ? p.nom : '',
        compte: document.getElementById('dp-compte').value.trim(),
        nom: document.getElementById('dp-nom').value.trim(),
        aujourdHui: new Date().toISOString().slice(0, 10)
      });
      document.getElementById('dp-copier-lettre').disabled = false;
      document.getElementById('dp-telecharger-lettre').disabled = false;
      sauver();
    });
    const br = document.getElementById('dp-generer-recu');
    if (br) br.addEventListener('click', async () => {
      const etapesBrutes = lireEtapes();
      const etapes = {};
      Object.keys(etapesBrutes).forEach((k) => { etapes[k] = etapesBrutes[k].fait ? { date: etapesBrutes[k].date } : null; });
      const dateEffacement = etapesBrutes.effacement.date;
      const jours = Number(document.getElementById('dp-delai-jours').value || 0);
      const p = typeof sophiaPlateformeParId !== 'undefined' ? sophiaPlateformeParId(sel.value) : null;
      const recu = await construireRecuSortie(etapes, {
        plateforme: p ? p.nom : '',
        compte: document.getElementById('dp-compte').value.trim(),
        aujourdHui: new Date().toISOString().slice(0, 10),
        echeance: dateEffacement && jours ? echeanceDepuis(dateEffacement, jours) : ''
      });
      document.getElementById('dp-recu').textContent = recu;
      document.getElementById('dp-telecharger-recu').disabled = false;
      document.getElementById('dp-copier-recu').disabled = false;
      sauver();
    });
    function brancherCopie(boutonId, zoneId) {
      const b = document.getElementById(boutonId);
      if (b) b.addEventListener('click', () => {
        const t = document.getElementById(zoneId).textContent;
        if (navigator.clipboard) navigator.clipboard.writeText(t);
      });
    }
    function brancherTelechargement(boutonId, zoneId, nomFichier) {
      const b = document.getElementById(boutonId);
      if (b) b.addEventListener('click', () => {
        const t = document.getElementById(zoneId).textContent;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([t], { type: 'text/plain;charset=utf-8' }));
        a.download = nomFichier;
        a.click();
        URL.revokeObjectURL(a.href);
      });
    }
    brancherCopie('dp-copier-lettre', 'dp-lettre');
    brancherTelechargement('dp-telecharger-lettre', 'dp-lettre', 'demande-effacement.txt');
    brancherCopie('dp-copier-recu', 'dp-recu');
    brancherTelechargement('dp-telecharger-recu', 'dp-recu', 'recu-de-sortie.txt');
  });
}

if (typeof window !== 'undefined') {
  window.SOPHIA_DEPART_PROPRE = { ETAPES_DEPART, echeanceDepuis, construireDemandeEffacement, construireRecuSortie };
}
