# -*- coding: utf-8 -*-
"""Harnais v49 REMONTÉ — « Dépose ton empreinte » + correctifs B1/B2/R1/R2/R3/R4/R5, E2, entrée de journal du correctif, cache v35b (adapté du harnais v49, tous ses
contrôles conservés et re-pointés). Par-dessus la clôture v48 : le panneau
« Dépose ton empreinte » (bornes du §7.3 de la spec éprouvées contre la
source, bornes avant tout champ, aucun envoi du fichier de l’utilisateur,
fetch limité au GET du journal public servi), le journal public des dépôts
publié en genèse chaînée à la racine du paquet (harnais de la préparation
relancé sur les copies du paquet, 11/11), la mention du dépôt d’empreinte
jointe à la Politique (supplément d’EFVP, §5) éprouvée comme une unité de
plus du panneau contre sa source, gel frais du paquet, sceau et racine
recalculés."""
import json, re, subprocess, sys, hashlib
from html.parser import HTMLParser

PKG = '/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/files/site-v49-remonte-20261104/'
h = open(PKG + 'index.html', encoding='utf-8').read()
resultats = []
def test(nom, ok, detail=''):
    resultats.append(ok)
    print(('PASS' if ok else 'ÉCHEC'), '—', nom, ('| ' + detail if detail else ''))

def H(s): return hashlib.sha256(s.encode()).hexdigest()

# --- Sceau canonique ---
sceaux = set(re.findall(r'\b[0-9a-f]{64}\b', h))
canon = None
for s in sceaux:
    if h.count(s) >= 1 and H(h.replace(s, '0' * 64)) == s:
        canon = s
test('sceau canonique : occurrence unique et MATCH au recalcul', canon is not None and h.count(canon) == 1, canon or 'aucun')

# --- Remontage : assertion compagne R1 (pièce préparée, §3) ---
_etiq = [l for l in h.splitlines() if '<p class="etiquette">Sceau canonique de la version affichée' in l]
test('R1 — étiquette du sceau durable : aucun motif « version <numéro> »', len(_etiq) == 1 and not re.search(r'version \d+', _etiq[0]), _etiq[0].strip()[:80] if _etiq else 'absente')

# --- Cerveau : racine et cohérence ---
cerveau = json.load(open(PKG + 'assets/cerveau.json', encoding='utf-8'))
etat = json.load(open(PKG + 'assets/etat-chaine.json', encoding='utf-8'))
digests = [ch['digest'] for ch in cerveau['chambres']]
niveaux = [[H(d) for d in digests]]
cur = niveaux[0]
while len(cur) > 1:
    nxt = []
    for i in range(0, len(cur), 2):
        l = cur[i]; r = cur[i + 1] if i + 1 < len(cur) else cur[i]
        nxt.append(H(l + r))
    niveaux.append(nxt); cur = nxt
test('racine du cerveau recalculée MATCH (recette Merkle des chambres)', cur[0] == cerveau['racine_cerveau'], cur[0])
test('racine affichée dans index.html = racine du manifeste', h.count(cerveau['racine_cerveau']) >= 3, str(h.count(cerveau['racine_cerveau'])))
ch_chaine = [ch for ch in cerveau['chambres'] if ch['id'] == 'chaine'][0]
test('chambre chaine = digest de l’état de chaîne publié', ch_chaine['digest'] == etat['digest_cumule'])
test('état de chaîne affiché cohérent (maillons, sommet)',
     ('{:,}'.format(etat['maillons']).replace(',', ' ') in h) and ('#' + str(etat['dernier_maillon']) in h),
     '%d maillons, #%d' % (etat['maillons'], etat['dernier_maillon']))
journal = json.load(open(PKG + 'assets/journal-mises-a-jour.json', encoding='utf-8'))
test('journal : entrée Version 49 présente, en tête', 'Version 49' in journal['entrees'][0].get('titre', ''))
test('journal : 36 entrées (35 + entrée du correctif ciblé)', len(journal['entrees']) == 36, str(len(journal['entrees'])))
test('journal : entrée du correctif ciblé en 2e position (commit 53dc5e7 nommé)',
     'Correctif ciblé' in journal['entrees'][1].get('titre', '') and any('53dc5e7' in pt['texte'] for pt in journal['entrees'][1]['points']))
ch_versions = [ch for ch in cerveau['chambres'] if ch['id'] == 'versions'][0]
blob_journal = open(PKG + 'assets/journal-mises-a-jour.json', 'rb').read()
test('chambre versions = SHA-256 du journal tel qu’écrit', ch_versions['digest'] == hashlib.sha256(blob_journal).hexdigest())
test('sw.js : cache sophia-site-v35b (convention du correctif)', 'sophia-site-v35b' in open(PKG + 'sw.js', encoding='utf-8').read())
test('llms.txt : Version 49', 'Version 49' in open(PKG + 'llms.txt', encoding='utf-8').read())
test('assets/coffre-prive.json PRÉSENT au paquet (correctif DF1) : empreinte des octets servis',
     __import__('os').path.exists(PKG + 'assets/coffre-prive.json') and
     hashlib.sha256(open(PKG + 'assets/coffre-prive.json', 'rb').read()).hexdigest() == 'fbbd0335b99e9546f7e40fa35af0b3ad4abf96c66e17d134ec2fb067d7609323')

# --- Panneaux ---
panels = re.findall(r'<div class="panneau" id="(p-[a-z-]+)"', h)
test('49 panneaux (48 de la v48 + p-depose-empreinte)', len(panels) == 49, str(len(panels)))
for pid in ('p-bris', 'p-fenetres', 'p-conditions', 'p-transits', 'p-exposition'):
    test('panneau présent : ' + pid, pid in panels)
    for cible in (pid[2:],):
        test('navigation vers ' + pid + ' (rail + menu)', h.count('data-ouvrir="%s"' % cible) >= 1 and h.count('data-cible="%s"' % cible) >= 1)

# --- Parité EN par ré-extraction (règle du plus interne) ---
TAGS = {'h2','h3','h4','p','li','label','button','a','span','td','th','option','summary','dt','dd'}
SKIP = {'traversees','ariane','nav-retour'}
class Node:
    __slots__=('tag','attrs','children','parent')
    def __init__(s,tag,attrs,parent): s.tag=tag; s.attrs=dict(attrs); s.children=[]; s.parent=parent
class P(HTMLParser):
    VOID={'br','img','input','hr','meta','link','source'}
    def __init__(s):
        super().__init__(convert_charrefs=False)
        s.root=Node('root',{},None); s.cur=s.root
    def handle_starttag(s,tag,attrs):
        n=Node(tag,attrs,s.cur); s.cur.children.append(n)
        if tag not in s.VOID: s.cur=n
    def handle_startendtag(s,tag,attrs): s.cur.children.append(Node(tag,attrs,s.cur))
    def handle_endtag(s,tag):
        n=s.cur
        while n is not s.root and n.tag!=tag: n=n.parent
        if n is not s.root: s.cur=n.parent
    def handle_data(s,d): s.cur.children.append(d)
    def handle_entityref(s,name): s.cur.children.append('&%s;'%name)
    def handle_charref(s,name): s.cur.children.append('&#%s;'%name)
p = P(); p.feed(h)
def find(node, pid):
    if node.attrs.get('id') == pid: return node
    for c in node.children:
        if isinstance(c, Node):
            r = find(c, pid)
            if r: return r
    return None
def classes(n): return set((n.attrs.get('class') or '').split())
def has_letter(t): return bool(re.search(r'[A-Za-zÀ-ÿ]', t))
def unites_manquantes(node, anc_skip=False, couvert=False):
    if node is None: return ['introuvable']
    skip = anc_skip or bool(classes(node) & SKIP)
    if node.tag in ('script','style'): return []
    if couvert or 'data-en' in node.attrs: return []  # le permutateur remplace le textContent entier
    kids = [c for c in node.children if isinstance(c, Node)]
    out = []
    if node.tag in TAGS and not skip:
        if not kids:
            t = ''.join(c for c in node.children if isinstance(c, str))
            if t.strip() and has_letter(t): out.append(t[:50])
            return out
        for c in node.children:
            if isinstance(c, str) and c.strip() and has_letter(c): out.append(c[:50])
        for k in kids: out += unites_manquantes(k, skip, couvert)
        return out
    for k in kids: out += unites_manquantes(k, skip, couvert)
    return out


NEUTRES = None
def est_neutre(t):
    t = t.strip()
    if re.fullmatch(r'§[A-Z][0-9+]*', t) or re.fullmatch(r'§L[0-9]+', t): return True
    if re.fullmatch(r'[0-9a-f]{32,}', t): return True
    if re.fullmatch(r'\[[A-Z]\]', t): return True  # marqueur de classe [V]/[R]
    if re.fullmatch(r'i[A-Z][A-Za-z0-9 .&/()+-]*—', t): return True  # étiquette iPhone/iPad
    if t in ('Français', 'English', '1h'): return True
    if re.fullmatch(r'[A-Z][A-Za-z0-9 .&/()+-]*—', t): return True  # étiquette « Nom — »
    if re.fullmatch(r'[A-Z][A-Za-z0-9 .&/()+-]*', t) and not re.search(r'[àâéèêëîïôùûç]', t) and ' ' not in t.strip().rstrip('—') or t in (
        'Terms of Service', 'Terms of Service (ROW)', 'Terms of Service (Snap Group Limited)',
        'Privacy Policy', 'Privacy Policy (ROW)', 'AirTag (Apple)', 'Tile (Life360)',
        'Find My (Apple)', 'Find Hub (Google)', 'Meta (Facebook / Instagram)'): return True
    return False

CINQ = ['p-aller', 'p-cameras', 'p-explication', 'p-decisions', 'p-suspendu']
for pid in CINQ:
    m = [u for u in unites_manquantes(find(p.root, pid)) if not est_neutre(u)]
    test('règle 14 — %s : 0 unité traduisible sans data-en (neutres nommées exclues)' % pid, len(m) == 0, str(m[:3]))
NOUVEAUX = ['p-bris', 'p-fenetres', 'p-conditions', 'p-transits', 'p-exposition', 'p-don', 'p-conditions-site', 'p-politique-site']
for pid in NOUVEAUX:
    m = [u for u in unites_manquantes(find(p.root, pid)) if not est_neutre(u)]
    test('règle 14 — %s (nouveau) : 0 unité traduisible sans data-en' % pid, len(m) == 0, str(m[:3]))
SECTIONS = ['decisions-atome', 'suspendu-premiere-heure', 'aller-detecteur', 'aller-miroir',
            'suivi-silence', 'preuves-chemins', 'ancrage-anteriorite', 'cameras-effaceur',
            'voir-enveloppe', 'conditions-enfants', 'conditions-consentements',
            'transits-lieux', 'transits-voyage', 'transits-kit', 'telephone-soir', 'pisteur-visite']
for sid in SECTIONS:
    m = [u for u in unites_manquantes(find(p.root, sid)) if not est_neutre(u)]
    test('règle 14 — section %s : 0 unité traduisible sans data-en' % sid, len(m) == 0, str(m[:3]))
# v47 : le fragment bulle intégré à la carte conversation fonctionne en blocs
# appariés data-lang-bloc FR/EN (choix d’assemblage consigné à la note v47),
# non en data-en : il est détaché avant le contrôle data-en de la carte, et sa
# parité est éprouvée plus bas par sa charge utile (36 entrées, 7 groupes).
_noeud_frag47 = find(p.root, 'v47-pre-formulaire')
if _noeud_frag47 is not None and _noeud_frag47.parent is not None:
    _noeud_frag47.parent.children.remove(_noeud_frag47)
m = [u for u in unites_manquantes(find(p.root, 'conv-carte')) if not est_neutre(u)]
test('règle 14 — carte conversation (double relais, hors fragment v47) : 0 unité traduisible sans data-en', len(m) == 0, str(m[:3]))
lois = [t for t in re.findall(r'data-en="([^"]{20,})"', h) if 'Official English version not retrieved' in t]
test('règle 14 — citations de lois marquées en anglais (3 attendues)', len(lois) == 3, str(len(lois)))

# --- Contenus porteurs ---
def contient(txt, nom): test(nom, txt in h)
contient('id="dec-liste"', '§A : zone des décisions')
contient("data-protocole", 'étapes scellables (protocoles)')
contient('Le minuteur de fenêtre', '§L29 minuteur présent')
contient('registre des silences', '§M registre des silences présent')
contient('20 janvier 2027', 'diff des conditions : entrée Instagram 2027 en attente')
contient('environ toutes les 15 minutes', 'proximité : rotation AirTag ~15 min')
contient('position AGRÉGÉE', 'proximité : Find Hub agrégée')
contient('AUCUNE documentation technique publique', 'proximité : silence Tile consigné')
contient('une page web ne capte rien', 'proximité : borne écrite')
contient('Cadillac Fairview', 'registre des lieux-relais : fiche 1')
contient('DOUBLE RELAIS COURRIEL', 'conversation : script double relais')
contient('abcdefghjkmnpqrstuvwxyz23456789', 'conversation : alphabet du code de 12')
contient('Note ce code : c’est la clé de ta conversation', 'conversation : texte arrêté du code')
contient('Ici, tu parles à SoPHIa, l’agente', 'conversation : texte arrêté de l’onglet')
test('conversation : ancien flux POST/identifiant absent', 'conv-piege' not in h and 'conv-reprise-id' not in h)
contient('id="emp-calculer"', '36 : empreinte du visiteur')
contient('id="nt-liste"', '37 : panneau de bord du non-tracking')
contient('id="pres-sceller"', '42 : présence consentie bornée')
contient('id="mir-lire"', '44 : miroir des exports')
contient('id="sil-generer"', '45 : silence consigné')
contient('id="enf-sceller"', '47 : décision parentale')
contient('id="ant-calculer"', '48 : antériorité pour tous')
contient('id="eff-lire"', '49 : effaceur de métadonnées')
contient('id="pis-commencer"', '50 : visite côté pisteur')
contient('id="cons-consigner"', '51 : carte des consentements')
contient('id="env-sceller"', '52 : enveloppe chiffrée bornée')

# --- Fonctions pures éprouvées sous node, extraites du fichier ---
def bloc(debut, fin):
    a = h.find(debut); b = h.find(fin)
    return h[a:b + len(fin)]
js = (bloc('/* === DEC-FONCTIONS-PURES — début === */', '/* === DEC-FONCTIONS-PURES — fin === */') + '\n' +
      bloc('/* === FEN-FONCTIONS-PURES — début === */', '/* === FEN-FONCTIONS-PURES — fin === */') + '\n' +
      bloc('/* === DET-FONCTIONS-PURES — début === */', '/* === DET-FONCTIONS-PURES — fin === */') + '\n' +
      bloc('/* === MIR-FONCTIONS-PURES — début === */', '/* === MIR-FONCTIONS-PURES — fin === */') + '\n' +
      bloc('/* === SIL-FONCTIONS-PURES — début === */', '/* === SIL-FONCTIONS-PURES — fin === */') + '\n' +
      bloc('/* === EFF-FONCTIONS-PURES — début === */', '/* === EFF-FONCTIONS-PURES — fin === */'))
tests_js = """
const assert = require('assert');
assert.strictEqual(decVerdictCalcule({echeance:'2026-01-10'}, [], '2026-01-11'), 'sans-reponse');
assert.strictEqual(decVerdictCalcule({}, [{type_preuve:'conforme', date:'2026-01-01'}], '2026-01-02'), 'respectee');
assert.strictEqual(fenLimite('2026-11-03', 180), '2027-05-02');
assert.ok(fenICS('X', '2027-05-02', 'd', '2026-11-03T00:00:00Z').includes('20270502'));
const r = detAnalyser(JSON.stringify({messages: []}), [{nom: 'messages', mots: ['message']}, {nom: 'achats', mots: ['achat']}]);
assert.deepStrictEqual(r.presentes, ['messages']);
assert.strictEqual(mirAnalyser(JSON.stringify({a: 1})).format, 'json');
assert.strictEqual(silJoursEntre('2026-10-01', '2026-11-03'), 33);
assert.ok(effNettoyerPNG(new Uint8Array([0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A]).buffer) !== null);
console.log('PURES-TRANCHE-OK');
"""
r = subprocess.run(['node', '-e', js + tests_js], capture_output=True, text=True)
test('fonctions pures DEC/FEN/DET/MIR/SIL/EFF éprouvées sous node (depuis index.html)', r.returncode == 0 and 'PURES-TRANCHE-OK' in r.stdout, r.stderr[:160])

contient('Zéro cookie — vérifié', 'zéro cookie : bloc au panneau de bord (37)')
contient('ipwho.is', 'zéro cookie : appel d’estimation nommé (ipwho.is)')
test('zéro cookie : document.cookie paraît 2 fois — la même phrase en ses deux langues, aucun usage', h.count('document.cookie') == 2, str(h.count('document.cookie')))


# --- v45 : le panneau don ---
test('panneau présent : p-don', 'p-don' in panels)
test('navigation vers p-don (arbre + menu)', h.count('data-ouvrir="don"') >= 1 and h.count('data-cible="don"') >= 1,
     'data-ouvrir=%d, data-cible=%d' % (h.count('data-ouvrir="don"'), h.count('data-cible="don"')))
for txt, nom in [
    ('Par virement Interac avec Autodépôt', 'don : rail Interac Autodépôt nommé'),
    ('agent.ia.sophia@gmail.com', 'don : adresse de la boîte dédiée en texte simple'),
    ('aucun reçu d’impôt n’est émis', 'don : honnêteté — aucun reçu d’impôt'),
    ('discipline d’un organisme à but non lucratif', 'don : discipline OBNL sans statut légal (phrase d’Alex, 4 nov. 06:40)'),
    ('1 · BREVET', 'don : usage 1 BREVET'),
    ('2 · AVOCATS', 'don : usage 2 AVOCATS'),
    ('3 · DOMAINE', 'don : usage 3 DOMAINE'),
    ('4 · SITE', 'don : usage 4 SITE'),
    ('5 · RECHERCHE', 'don : usage 5 RECHERCHE'),
    ('6 · CONFORMITÉ', 'don : usage 6 CONFORMITÉ'),
    ('7 · BESOIN', 'don : usage 7 BESOIN'),
    ('ni une fiducie ni un contrat', 'don : borne honnête du code'),
    ('ne charge aucun script de paiement', 'don : aucun script de paiement'),
]:
    contient(txt, nom)

# --- Site-fichier ---
sf = open(PKG + 'site-fichier.html', encoding='utf-8').read()
test('site-fichier : avis PI complet (nom + ORCID + réserve)', 'Alexandre Vautour Gagnon' in sf and '0009-0006-9124-4407' in sf and 'Tous droits réservés' in sf)
test('site-fichier : autonome (aucun script, aucun chargement externe)', '<script' not in sf and 'src=' not in sf and '<link' not in sf)
test('site-fichier : téléchargement lié depuis le panneau Preuves', 'href="site-fichier.html"' in h)

# --- Tranche 1 v44 : les compteurs en surface première ---
i_acc2 = h.index('id="p-accueil"'); i_gestes = h.index('id="surface-gestes"'); i_comp = h.index('id="surface-compteurs"')
test('compteurs : section présente à l’accueil, après le héros et avant les gestes', i_acc2 < i_comp < i_gestes)
test('compteurs : quatre cartes', h.count('class="carte-compteur"') == 4, str(h.count('class="carte-compteur"')))
fmt44 = '{:,}'.format(etat['maillons']).replace(',', ' ')
test('compteurs : carte maillons = état gelé, branchée data-chaine (relecture en direct)',
     ('<span class="cc-nombre" data-chaine="maillons">' + fmt44 + '</span>') in h, fmt44)
test('compteurs : carte pièces = 508', '<span class="cc-nombre">508</span>' in h)
test('compteurs : carte pouls = 5', '<span class="cc-nombre">5</span>' in h)
test('compteurs : carte sceaux = 11', '<span class="cc-nombre">11</span>' in h)
contient('Maillons de la chaîne — revérifiés MATCH', 'compteurs : libellé maillons (vocabulaire des tuiles Mémoire)')
contient('Pièces au registre du dossier — intactes', 'compteurs : libellé pièces')
contient('Secondes — le pouls de vérification', 'compteurs : libellé pouls')
contient('Sceaux publics du registre — tous recalculés MATCH', 'compteurs : libellé sceaux')
contient('id="compteurs-battement"', 'pouls accueil : ligne de battement présente')
bloc44 = h[h.index('/* ===== v44 — Les compteurs en surface première : le pouls'):h.index('v34 — Nous joindre')]
test('pouls accueil : battement de 5000 ms sur l’état public, gardes panneau actif + onglet visible',
     'setInterval(battement,5000)' in bloc44 and "fetch('assets/etat-chaine.json',{cache:'no-store'})" in bloc44
     and "classList.contains('actif')" in bloc44 and 'document.hidden' in bloc44)
test('pouls accueil : aucun envoi, aucune lecture du visiteur (le bloc ne connaît que l’état du site)',
     'sendBeacon' not in bloc44 and 'localStorage' not in bloc44 and 'XMLHttpRequest' not in bloc44)
test('pouls accueil : animation du point sous no-preference seulement (mouvement réduit honoré)',
     '@media (prefers-reduced-motion: no-preference){.cc-point{animation:ccPouls 5s ease-in-out infinite}}' in h)
test('compteurs : peintures immédiates (les nombres sont dans le HTML, aucun départ à zéro)',
     'data-cible' not in h[i_comp:i_gestes] and 'class="cc-nombre"' in h[i_comp:i_gestes])
m44 = [u for u in unites_manquantes(find(p.root, 'surface-compteurs')) if not est_neutre(u)]
test('règle 14 — section surface-compteurs : 0 unité traduisible sans data-en', len(m44) == 0, str(m44[:3]))

# --- Sources du dossier : les valeurs gelées se recalculent hors du site ---
BUT44 = '/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/'
r_ch = subprocess.run(['python3', 'verifie-chaine.py'], cwd='/home/hatch/workspace/system/chaine-rumi', capture_output=True, text=True)
m_ch = re.search(r'MATCH \((\d+) maillons', r_ch.stdout)
test('source chaîne : verifie-chaine.py MATCH et compte = état gelé (ou état déjà avancé, jamais moindre)',
     m_ch is not None and int(m_ch.group(1)) >= etat['maillons'], r_ch.stdout.strip()[:60])
lignes_ch = open('/home/hatch/workspace/system/chaine-rumi/maillons.jsonl', encoding='utf-8').read().splitlines()
sommet = json.loads(lignes_ch[etat['dernier_maillon']])
test('source chaîne : le gel pointe le maillon exact (sceau et digest du sommet gelé)',
     sommet['sceau'] == etat['sceau_dernier'] and sommet['digest_cumul'] == etat['digest_cumule'])
r_rg = subprocess.run(['python3', 'verifier_registre.py'], cwd=BUT44 + 'hidden_files', capture_output=True, text=True)
test('source registre : verifier_registre.py — 508 pièces, CHAÎNE INTACTE',
     'Pièces dans le registre : 508 | OK : 508 | ROMPU : 0' in r_rg.stdout and 'CHAÎNE INTACTE' in r_rg.stdout)
import glob as _glob
copies = _glob.glob(BUT44 + 'files/site-*/assets/registre-historique.json')
empreintes = {H(open(c, 'rb').read().decode('utf-8')) for c in copies}
test('source sceaux : fichier des onze sceaux unique en contenu sur toutes ses copies', len(copies) >= 2 and len(empreintes) == 1, str(len(copies)) + ' copies')
onze = json.load(open(sorted(copies)[0], encoding='utf-8'))
recalc = sum(1 for e in onze if H(e['texte'] + '1.61803398875' + e['horodatage_calcul_retrouve']) == e['sceau'])
test('source sceaux : 11/11 recalculés MATCH (recette publique)', len(onze) == 11 and recalc == 11, '%d/11' % recalc)

# --- v48 : les textes propres du site (Conditions v5, Politique v4) ---
test('cerveau : version_site = v49', cerveau.get('version_site') == 'v49', str(cerveau.get('version_site')))
for pid46, cible46 in (('p-conditions-site', 'conditions-site'), ('p-politique-site', 'politique-site')):
    test('panneau présent : ' + pid46, pid46 in panels)
    test('navigation vers ' + pid46 + ' (arbre + menu)',
         h.count('data-ouvrir="%s"' % cible46) >= 1 and h.count('data-cible="%s"' % cible46) >= 1,
         'data-ouvrir=%d, data-cible=%d' % (h.count('data-ouvrir="%s"' % cible46), h.count('data-cible="%s"' % cible46)))

# Intégrité section par section contre les fichiers sources v3 :
# chaque unité (titre, paragraphe, puce, cellule) du panneau doit égaler,
# dans l’ordre, l’unité correspondante du Markdown — FR au corps, EN en data-en.
import html as _html
SRC46 = '/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/hidden_files/'
def plain46(md):
    return re.sub(r'\s+', ' ', md.replace('**', '')).strip()
def parse_sections46(texte):
    sections = []
    cur = None
    for ligne in texte.splitlines():
        m = re.match(r'^### (\d+)\. (.*)$', ligne)
        if m:
            cur = [int(m.group(1)), m.group(2).strip(), []]
            sections.append(cur)
            continue
        if cur is None:
            continue
        l = ligne.rstrip()
        if not l.strip() or l.strip() == '---':
            continue
        if l.startswith('|'):
            cells = [c.strip() for c in l.strip().strip('|').split('|')]
            if all(re.fullmatch(r':?-{3,}:?', c) for c in cells):
                continue
            if cur[2] and cur[2][-1][0] == 'table':
                cur[2][-1][1].append(cells)
            else:
                cur[2].append(('table', [cells]))
        elif l.startswith('- '):
            cur[2].append(('puce', l[2:].strip()))
        else:
            if cur[2] and cur[2][-1][0] == 'puce':
                k, v = cur[2][-1]
                cur[2][-1] = (k, v + ' ' + l.strip())
            else:
                cur[2].append(('para', l.strip()))
    return sections
def unites_md46(sections):
    out = []
    for n, titre, unites in sections:
        out.append(('titre', titre))
        for k, v in unites:
            if k == 'table':
                for ligne in v:
                    for c in ligne:
                        out.append(('cellule', c))
            else:
                out.append((k, v))
    return out
def texte_noeud46(node):
    morceaux = []
    for c in node.children:
        if isinstance(c, str):
            morceaux.append(c)
        elif isinstance(c, Node):
            morceaux.append(texte_noeud46(c))
    return _html.unescape(re.sub(r'\s+', ' ', ''.join(morceaux))).strip()
def unites_panneau46(pid):
    racine = find(p.root, pid)
    out = []
    def marche(node):
        if node.tag in ('h2', 'p', 'li', 'th', 'td') and 'data-en' in node.attrs:
            out.append((texte_noeud46(node), node.attrs['data-en']))
            return
        for c in node.children:
            if isinstance(c, Node):
                marche(c)
    marche(racine)
    return out

def verifie_texte46(nom, fichier, pid, preambule_fr, preambule_en, titre_preambule, extra_fin=()):
    md = open(SRC46 + fichier, encoding='utf-8').read()
    fr = md[md.index('## FR'):md.index('## EN')]
    en = md[md.index('## EN'):md.index('## NOTE DE CHANTIER')]
    # Titre du préambule, puis les paires du préambule (déjà en texte brut), puis les sections.
    attendues = [titre_preambule] + list(preambule_fr)
    u_fr = unites_md46(parse_sections46(fr))
    u_en = unites_md46(parse_sections46(en))
    assert len(u_fr) == len(u_en), nom + ' : unités FR/EN asymétriques dans la source'
    attendues += [(plain46(a[1]), plain46(b[1])) for a, b in zip(u_fr, u_en)]
    attendues += list(extra_fin)
    obtenues = unites_panneau46(pid)
    ok = len(obtenues) == len(attendues) and all(
        o[0] == a[0] and re.sub(r'\s+', ' ', o[1]).strip() == a[1] for o, a in zip(obtenues, attendues))
    detail = '%d unités comparées' % len(attendues)
    if not ok:
        for i, (o, a) in enumerate(zip(obtenues, attendues)):
            if o[0] != a[0] or re.sub(r'\s+', ' ', o[1]).strip() != a[1]:
                detail = 'unité %d : panneau=%r ≠ source=%r' % (i, o[0][:70], a[0][:70])
                break
        if len(obtenues) != len(attendues):
            detail = 'nb unités : panneau=%d, source=%d' % (len(obtenues), len(attendues))
    test('intégrité %s : panneau == source, section par section (FR corps / EN data-en)' % nom, ok, detail)
    seg = h[h.index('id="%s"' % pid):]
    seg = seg[:seg.index('<div class="panneau"')]
    test('aucun marqueur de chantier dans %s (Brouillon, validation, carte blanche)' % pid,
         'Brouillon' not in seg and 'NOTE DE CHANTIER' not in seg and 'carte blanche' not in seg)

# --- v49 : la mention du dépôt d'empreinte jointe à la Politique (supplément
# d'EFVP du 4 nov. 2026, §5) — une unité de plus, en fin de panneau, éprouvée
# contre sa source comme les autres (FR au corps, EN en data-en).
_supp49 = open('/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/hidden_files/supplement-efvp-depot-empreinte-2026-11-04.md', encoding='utf-8').read()
_lignes49 = [l[2:].strip().replace('**', '') for l in _supp49.splitlines() if l.startswith('> ')]
_lignes49 = [l for l in _lignes49 if l]
MENTION49 = (next(l for l in _lignes49 if l.startswith("Le dépôt d'empreinte.")),
             next(l for l in _lignes49 if l.startswith('The fingerprint deposit.')))

# Préambules : Politique — principe + conformité citée, tirés des chapeaux FR et EN de la source.
md_pol46 = open(SRC46 + 'politique-site-bilingue-2026-11-04-v4.md', encoding='utf-8').read()
def chapeau46(txt, etiquette):
    for ligne in txt.splitlines():
        if ligne.startswith('**' + etiquette):
            return plain46(ligne.strip())
    return ''
pre_pol_fr = [(chapeau46(md_pol46[:md_pol46.index('## FR')], 'Principe qui la gouverne'),
               chapeau46(md_pol46[md_pol46.index('## EN'):], 'Governing principle')),
              (chapeau46(md_pol46[:md_pol46.index('## FR')], 'Conformité citée'),
               chapeau46(md_pol46[md_pol46.index('## EN'):], 'Cited compliance'))]
verifie_texte46('Politique du site', 'politique-site-bilingue-2026-11-04-v4.md', 'p-politique-site',
                pre_pol_fr, None, ('Politique du site — confidentialité et données', 'Site Policy — Privacy and Data'),
                extra_fin=[MENTION49])
# Préambule Conditions — écart nommé : la phrase « Ce texte en une phrase » n’a pas de
# miroir EN dans la source ; sa traduction au panneau est celle du monteur, consignée
# à la note de construction v46. Le FR, lui, est comparé à la source.
md_cdt46 = open(SRC46 + 'conditions-utilisation-site-bilingue-2026-11-04-v5.md', encoding='utf-8').read()
phrase_fr46 = ''
for ligne in md_cdt46.splitlines():
    if ligne.startswith('**Ce texte en une phrase**'):
        phrase_fr46 = plain46(ligne.strip())
        break
phrase_en46 = ('This text in one sentence: this site is here so that you understand — how data travels, '
               'how to access what the platforms hold about you, and how to keep your own memory; it has '
               'no accounts, no trackers, no advertising, and its terms are set out in what follows.')
verifie_texte46('Conditions du site', 'conditions-utilisation-site-bilingue-2026-11-04-v5.md', 'p-conditions-site',
                [(phrase_fr46, phrase_en46)], None, ('Conditions d’utilisation du site', 'Terms of Use of this site'))
# Tables de conformité : nombre de lignes de corps (hors en-tête) égal à la source.
for nom46, fichier46, pid46 in (('Politique', 'politique-site-bilingue-2026-11-04-v4.md', 'p-politique-site'),
                                 ('Conditions', 'conditions-utilisation-site-bilingue-2026-11-04-v5.md', 'p-conditions-site')):
    md46 = open(SRC46 + fichier46, encoding='utf-8').read()
    fr46 = md46[md46.index('## FR'):md46.index('## EN')]
    sec9 = [s for s in parse_sections46(fr46) if s[0] == 9][0]
    lignes_src = len([u for u in sec9[2] if u[0] == 'table'][0][1]) - 1
    seg46 = h[h.index('id="%s"' % pid46):]
    seg46 = seg46[:seg46.index('<div class="panneau"')]
    test('table de conformité %s : %d lignes de corps, comme la source' % (nom46, lignes_src),
         seg46.count('<tr><td') == lignes_src, 'panneau=%d' % seg46.count('<tr><td'))


# --- v47 : navigation des trois panneaux nouveaux ---
for pid47, cible47 in (('p-assurances', 'assurances'), ('p-suivi-familial', 'suivi-familial'), ('p-edition', 'edition')):
    test('panneau présent : ' + pid47, pid47 in panels)
    test('navigation vers ' + pid47 + ' (arbre + menu)',
         h.count('data-ouvrir="%s"' % cible47) >= 1 and h.count('data-cible="%s"' % cible47) >= 1,
         'data-ouvrir=%d, data-cible=%d' % (h.count('data-ouvrir="%s"' % cible47), h.count('data-cible="%s"' % cible47)))

# --- v47 : chambre verrouillée — recette en vigueur (DF1) ---
ch_verr47 = [ch for ch in cerveau['chambres'] if ch['id'] == 'verrouillee'][0]
test('chambre verrouillée = SHA-256 de assets/coffre-prive.json du paquet (recette en vigueur)',
     ch_verr47['digest'] == hashlib.sha256(open(PKG + 'assets/coffre-prive.json', 'rb').read()).hexdigest(),
     ch_verr47['digest'])

# --- v48 : la puce « manque » des Conditions (v4, conservée à la v5), au panneau ---
seg_cdt47 = h[h.index('id="p-conditions-site"'):]
seg_cdt47 = seg_cdt47[:seg_cdt47.index('<div class="panneau"')]
test('Conditions v5 : puce « combler un manque » au panneau, FR au corps et miroir EN en data-en',
     'combler un manque' in seg_cdt47 and 'fill a gap' in seg_cdt47)

# --- v47 : intégrité des fiches — unités FR/EN, source contre panneau ---
def normalise_fiche(t):
    t = plain46(t)
    t = t.replace('*', '')  # italiques Markdown (*…*) rendus <em> au panneau
    t = re.sub(r'^\d+\.\s+', '', t)
    t = re.sub(r'(?<=\S)(https?://)', r' \1', t)  # au panneau, l’ancre suit le texte sans espace
    t = re.sub(r'(https?://[^\s(]+)\(', r'\1 (', t)  # segmentation aux frontières d’URL : l’espace après l’ancre
    t = re.sub(r'(?<=\S)—', ' —', t)  # même phénomène au tiret cadratin qui suit une ancre
    return t
def unites_fiche(texte):
    out = []  # (genre, texte) ; genres : titre, etape, puce, para
    precedent_vide = True
    for ligne in texte.splitlines():
        l = ligne.rstrip()
        if not l.strip() or l.strip() == '---':
            precedent_vide = True
            continue
        m = re.match(r'^#{1,3}\s+(.*)$', l)
        if m:
            out.append(('titre', m.group(1).strip())); precedent_vide = False; continue
        m = re.match(r'^\d+\.\s+(.*)$', l)
        if m:
            out.append(('etape', m.group(1).strip())); precedent_vide = False; continue
        if l.startswith('- '):
            out.append(('puce', l[2:].strip())); precedent_vide = False; continue
        m = re.match(r'^\s+- (.*)$', l)
        if m and out and out[-1][0] == 'etape':
            g, v = out[-1]; out[-1] = (g, v + ' - ' + m.group(1).strip()); precedent_vide = False; continue
        if l.startswith('> '):
            out.append(('para', l[2:].strip())); precedent_vide = False; continue
        if not precedent_vide and out and out[-1][0] in ('puce', 'etape', 'para'):
            g, v = out[-1]; out[-1] = (g, v + ' ' + l.strip())
        else:
            out.append(('para', l.strip()))
        precedent_vide = False
    return [normalise_fiche(v) for g, v in out]
def paires_fiche(fichier):
    md = open(SRC46 + fichier, encoding='utf-8').read()
    fr = md[md.index('## FR —'):]
    fr = fr[fr.index('\n') + 1:]  # la ligne du marqueur elle-même n’est pas une unité
    fr = fr[:fr.index('## EN —')]
    en = md[md.index('## EN —'):]
    en = en[en.index('\n') + 1:]
    if '*Notes de construction' in en:
        en = en[:en.index('*Notes de construction')]
    u_fr, u_en = unites_fiche(fr), unites_fiche(en)
    assert len(u_fr) == len(u_en), fichier + ' : unités FR/EN asymétriques (%d/%d)' % (len(u_fr), len(u_en))
    return list(zip(u_fr, u_en))
def a_descendant_data_en(node):
    for c in node.children:
        if isinstance(c, Node) and ('data-en' in c.attrs or a_descendant_data_en(c)):
            return True
    return False
def texte_brut47(node):
    # Texte FR d’une unité segmentée : concaténation des nœuds texte dans
    # l’ordre, SANS strip par nœud (texte_noeud46 rogne les bords de chaque
    # élément enfant — les espaces aux frontières de segments s’y perdent).
    morceaux = []
    def marche_t(n):
        if isinstance(n, str):
            morceaux.append(n); return
        for c in n.children:
            marche_t(c)
    marche_t(node)
    return _html.unescape(re.sub(r'\s+', ' ', ''.join(morceaux))).strip()
def texte_en_reconstruit(node):
    # Membre EN d’une unité segmentée : les data-en sont des segments
    # auto-suffisants (méthode du monteur) ; le texte nu — ancres comprises —
    # appartient au flux FR et n’y contribue pas.
    morceaux = []
    def marche_en(n):
        if isinstance(n, str):
            return
        if 'data-en' in n.attrs:
            morceaux.append(n.attrs['data-en']); return
        if n.tag == 'a':
            # Ancre nue (sans data-en) : son texte-URL ne rejoint le membre EN
            # que si le segment data-en précédent se termine par « : » — le
            # patron « libellé : » des puces-documents, où le lien est le
            # mobilier partagé des deux langues. Sinon (phrase complète où
            # l’ancre ne sert que le flux FR, p. ex. le recours CAI nommé
            # sans page EN), elle n’y contribue pas.
            t = texte_brut47(n)
            if t.startswith('http') and ''.join(morceaux).strip().endswith(':'):
                morceaux.append(t)
            return
        for c in n.children:
            marche_en(c)
    marche_en(node)
    return _html.unescape(re.sub(r'\s+', ' ', ''.join(morceaux))).strip()
def unites_panneau_fiche(pid, exclure_id=None):
    racine = find(p.root, pid)
    out = []
    def marche(node):
        if exclure_id and node.attrs.get('id') == exclure_id:
            return
        if node.tag in ('h2', 'h3', 'h4', 'p', 'li') and ('data-en' in node.attrs or a_descendant_data_en(node)):
            out.append((normalise_fiche(texte_brut47(node)), normalise_fiche(texte_en_reconstruit(node))))
            return
        for c in node.children:
            if isinstance(c, Node):
                marche(c)
    marche(racine)
    return out
def verifie_fiche(nom, fichier, pid, exclure_id=None):
    attendues = paires_fiche(fichier)
    obtenues = unites_panneau_fiche(pid, exclure_id)
    # Conventions d’assemblage consignées (étape 2, patron du site) : l’ancre
    # d’un geste sert l’URL de la source FR aux deux langues, et les segments
    # data-en sont auto-suffisants — les espaces aux frontières de segments
    # vivent dans le flux FR, pas dans les attributs. Le membre FR est donc
    # comparé strictement (texte rendu), et le membre EN est comparé sur son
    # libellé seul : URL retirées (mobilier partagé, éprouvé côté FR par
    # l’empreinte des liens ci-dessous) et espaces retirés (frontières de
    # segments). Le libellé — chaque mot, dans l’ordre — reste éprouvé en plein.
    def cle_en(t):
        return re.sub(r'\s+', '', re.sub(r'https?://\S+', '', t))
    att_c = [(a[0], cle_en(a[1])) for a in attendues]
    obt_c = [(o[0], cle_en(o[1])) for o in obtenues]
    ens_att = set(att_c); ens_obt = set(obt_c)
    manquantes = [a for a in att_c if a not in ens_obt]
    def est_marque_pi(paire):
        return 'Alexandre Vautour Gagnon' in paire[0] and '0009-0006-9124-4407' in paire[0]
    orphelines = [o for o in obt_c if o not in ens_att and not est_marque_pi(o)]
    test('intégrité %s : %d unités source (FR/EN) toutes au panneau' % (nom, len(attendues)),
         len(manquantes) == 0, ('manquante : %r' % (manquantes[0][0][:70],)) if manquantes else '%d unités panneau' % len(obtenues))
    test('intégrité %s : 0 unité panneau non retracée (marque PI règle 16 exclue)' % nom,
         len(orphelines) == 0, ('orpheline : %r' % (orphelines[0][0][:70],)) if orphelines else '')
    urls_src = sorted(u.rstrip('—–.,);') for a in attendues for u in re.findall(r'https?://\S+', a[0]))
    urls_pan = sorted(u.rstrip('—–.,);') for o in obtenues for u in re.findall(r'https?://\S+', o[0]))
    test('intégrité %s : empreinte des liens — les URL des unités FR source == celles du panneau' % nom,
         urls_src == urls_pan, '%d URL source, %d URL panneau' % (len(urls_src), len(urls_pan)))
verifie_fiche('fiche assurances v2', 'fiche-assurances-bilingue-2026-11-04-v2.md', 'p-assurances')
verifie_fiche('fiche suivi familial', 'fiche-suivi-familial-bilingue-2026-11-04.md', 'p-suivi-familial', exclure_id='suivi-familial-cadre')
cadre47 = find(p.root, 'suivi-familial-cadre')
test('suivi familial : le cadre d’Alex est au panneau, ses mots cités en français',
     cadre47 is not None and 'part du gâteau' in texte_noeud46(cadre47))

# --- v47 : fragment bulle intégré au panneau conversation ---
a_b47 = h.index('id="v47-pre-formulaire"'); b_b47 = h.index('id="conv-nouvelle"')
seg_b47 = h[a_b47:b_b47]
test('bulle : 0 fetch( dans le segment intégré', 'fetch(' not in seg_b47)
test('bulle : 0 XMLHttpRequest dans le segment intégré', 'XMLHttpRequest' not in seg_b47)
test('bulle : blocs de bornes complets FR et EN présents', 'id="v47-bornes-fr"' in seg_b47 and 'id="v47-bornes-en"' in seg_b47)
pos_pay47 = seg_b47.index('var PAYLOAD = ') + len('var PAYLOAD = ')
pay47, _fin47 = json.JSONDecoder().raw_decode(seg_b47[pos_pay47:])
test('bulle : 7 groupes (A–G)', sorted(pay47['groupes'].keys()) == list('ABCDEFG'), str(sorted(pay47['groupes'].keys())))
test('bulle : 18 questions FR', len(pay47['data']['fr']) == 18, str(len(pay47['data']['fr'])))
test('bulle : 18 questions EN', len(pay47['data']['en']) == 18, str(len(pay47['data']['en'])))
test('bulle : 36 entrées de charge utile complètes (label + réponse, groupes A–G)',
     all(e.get('label') and e.get('reponse_html') and e.get('groupe') in 'ABCDEFG'
         for lg47 in ('fr', 'en') for e in pay47['data'][lg47]))

# --- v47 : l’édition du jour nº 1 ---
blob_ed47 = open(PKG + 'edition-2026-11-04.html', 'rb').read()
test('édition : fichier octet-identique à la pièce du chantier (282ccb8f…)',
     hashlib.sha256(blob_ed47).hexdigest() == '282ccb8fb44284b00a9c702293e35ca6423f5fd87de50a408b1efe6b39f717bf')
seg_ed47 = h[h.index('id="p-edition"'):]
test('édition : empreinte inscrite au panneau p-edition (registre des actions, à la v47)', '282ccb8fb44284b00a9c702293e35ca6423f5fd87de50a408b1efe6b39f717bf' in seg_ed47)
test('édition : lien vers le fichier depuis le panneau', 'href="edition-2026-11-04.html"' in seg_ed47)

# --- v48 : empreintes des corps — source validée et corps monté ---
def segment_corps48(texte):
    lignes = texte.splitlines(keepends=True)
    for i, l in enumerate(lignes):
        if l.startswith('## FR'):
            return ''.join(lignes[i:])
    return ''
for nom48, fichier48, corps48, plein48 in (
    ('Politique v4', 'politique-site-bilingue-2026-11-04-v4.md',
     'e8187dfa003526d04b322d200cc693c8326469607aac4f18cdb36875aec2b440',
     'e49bc17f5776a047374c44b95b02f9033b8474352aeec51b29f85cc08c5d3c38'),
    ('Conditions v5', 'conditions-utilisation-site-bilingue-2026-11-04-v5.md',
     'f8c9cc2aebe0372d6c4d2fb8b719eb811c71f8dab1c554dc63d53da461b2cb94',
     '3d906cbeef8333bcb879590055194c5e9bc6c8aec9f50e587344debf327f7529')):
    src48 = open(SRC46 + fichier48, encoding='utf-8').read()
    test('v48 — %s : empreinte du fichier source == empreinte après statut validé' % nom48,
         H(src48) == plein48, H(src48))
    test('v48 — %s : empreinte du corps source == empreinte validée au go' % nom48,
         H(segment_corps48(src48)) == corps48, H(segment_corps48(src48)))

def empreinte_paires48(paires):
    return H('\n'.join(re.sub(r'\s+', ' ', a).strip() + '\x00' + re.sub(r'\s+', ' ', b).strip()
                        for a, b in paires))
for nom48, pid48, fichier48, titre48, pre48 in (
    ('Politique', 'p-politique-site', 'politique-site-bilingue-2026-11-04-v4.md',
     ('Politique du site — confidentialité et données', 'Site Policy — Privacy and Data'), pre_pol_fr),
    ('Conditions', 'p-conditions-site', 'conditions-utilisation-site-bilingue-2026-11-04-v5.md',
     ('Conditions d’utilisation du site', 'Terms of Use of this site'), [(phrase_fr46, phrase_en46)])):
    md48 = open(SRC46 + fichier48, encoding='utf-8').read()
    fr48 = md48[md48.index('## FR'):md48.index('## EN')]
    en48 = md48[md48.index('## EN'):md48.index('## NOTE')]
    att48 = [titre48] + list(pre48)
    u_fr48 = unites_md46(parse_sections46(fr48))
    u_en48 = unites_md46(parse_sections46(en48))
    att48 += [(plain46(a[1]), plain46(b[1])) for a, b in zip(u_fr48, u_en48)]
    if pid48 == 'p-politique-site':
        att48 += [MENTION49]
    obt48 = unites_panneau46(pid48)
    test('v48 — corps monté %s : empreinte des %d paires (FR, EN) panneau == source' % (nom48, len(att48)),
         empreinte_paires48(att48) == empreinte_paires48(obt48), empreinte_paires48(obt48))

def segment_section48(texte, n, langue):
    if langue == 'fr':
        part = texte[texte.index('## FR'):texte.index('## EN')]
    else:
        part = texte[texte.index('## EN'):texte.index('## NOTE')]
    a = part.index('### %d. ' % n)
    b = part.index('### %d. ' % (n + 1))
    return part[a:b]
src_c5_48 = open(SRC46 + 'conditions-utilisation-site-bilingue-2026-11-04-v5.md', encoding='utf-8').read()
src_c4_48 = open(SRC46 + 'conditions-utilisation-site-bilingue-2026-11-04-v4.md', encoding='utf-8').read()
test('v48 — Conditions §8 (loi applicable et for) : segment FR octet-identique à la v4',
     segment_section48(src_c5_48, 8, 'fr') == segment_section48(src_c4_48, 8, 'fr'))
test('v48 — Conditions §8 (loi applicable et for) : segment EN octet-identique à la v4',
     segment_section48(src_c5_48, 8, 'en') == segment_section48(src_c4_48, 8, 'en'))

gel48 = json.load(open(PKG + 'gel-montage.json', encoding='utf-8'))
test('v49 — gel consigné au paquet == état de chaîne embarqué',
     gel48['seq'] == etat['dernier_maillon'] and gel48['digest_cumul'] == etat['digest_cumule']
     and gel48['sceau'] == etat['sceau_dernier'],
     '#%d, %d maillons' % (etat['dernier_maillon'], etat['maillons']))
test('v49 — annonce : l’entrée de journal de la v49 nomme le journal public des dépôts',
     any('journal public des dépôts' in pt['texte'] for pt in journal['entrees'][0]['points']))
test('v48 — annonce conservée : l’entrée Version 48 (désormais 3e) porte le préavis de 30 jours',
     'Version 48' in journal['entrees'][2].get('titre', '') and any('30 jours' in pt['texte'] for pt in journal['entrees'][2]['points']))


# --- v49 : « Dépose ton empreinte » — panneau, journal, bornes ---
test('panneau présent : p-depose-empreinte', 'p-depose-empreinte' in panels)
test('navigation vers p-depose-empreinte (arbre + menu)',
     h.count('data-ouvrir="depose-empreinte"') >= 1 and h.count('data-cible="depose-empreinte"') >= 1,
     'data-ouvrir=%d, data-cible=%d' % (h.count('data-ouvrir="depose-empreinte"'), h.count('data-cible="depose-empreinte"')))
m49 = [u for u in unites_manquantes(find(p.root, 'p-depose-empreinte')) if not est_neutre(u)]
test('règle 14 — p-depose-empreinte : 0 unité traduisible sans data-en', len(m49) == 0, str(m49[:3]))

seg49 = h[h.index('id="p-depose-empreinte"'):h.index('id="p-fenetres"')]
test('dépôt : les bornes sont affichées avant le premier champ (ordre du §1.1 de la spec)',
     seg49.index('de-bornes') < seg49.index('id="de-fichier"'))
test('dépôt : aucun envoi du fichier de l’utilisateur (XMLHttpRequest, sendBeacon, FormData, POST absents du panneau)',
     all(x not in seg49 for x in ('XMLHttpRequest', 'sendBeacon', 'FormData', 'POST')))
test('dépôt : fetch( limité au GET du journal public servi (une seule occurrence, lecture seule)',
     seg49.count('fetch(') == 1 and 'fetch("assets/journal-depots.json"' in seg49)
test('dépôt : le reçu ne sort qu’en Blob local (URL.createObjectURL)', 'URL.createObjectURL' in seg49)
test('dépôt : marque de propriété intellectuelle au panneau (règle 16)',
     'Alexandre Vautour Gagnon' in seg49 and '0009-0006-9124-4407' in seg49)
test('dépôt : message prescrit « EMPREINTE » présent', 'id="de-message-prescrit"' in seg49 and 'EMPREINTE' in seg49)
test('dépôt : forme exacte de l’empreinte renforcée écrite au panneau',
     'SHA-256 des octets du fichier suivis des octets UTF-8 de la phrase' in seg49)
test('dépôt : racine de genèse affichée au panneau = racine du cerveau du paquet',
     ('id="de-racine-genese">' + cerveau['racine_cerveau']) in seg49)

# Parité des bornes contre la spec (§7.3) : titre, ouverture, et les trois
# paragraphes porteurs — FR au corps, EN en data-en. Fusion de rendu consignée :
# le titre gras du paragraphe « prouve » reçoit sa ponctuation finale au panneau
# (la spec le laisse sans point) ; la comparaison retire ce seul point.
spec49 = open('/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/hidden_files/spec-depose-ton-empreinte-2026-11-04.md', encoding='utf-8').read()
sec73 = spec49[spec49.index('### 7.3'):spec49.index('### 7.4')]
citees49 = []
for l in sec73.splitlines():
    if l.startswith('> '):
        citees49.append(l[2:].strip())
    elif l.strip() == '>':
        citees49.append('')
def nettoie73(t):
    return re.sub(r'\s+', ' ', t.replace('**', '').replace('*', '')).strip()
ifr49 = citees49.index('**FR — titre et ouverture**')
ien49 = citees49.index('**EN — miroir**')
fr73 = citees49[ifr49 + 1:ien49]
en73 = citees49[ien49 + 1:]
exp73 = {
    'titre': (nettoie73(fr73[0]), nettoie73(en73[0])),
    'intro': (nettoie73(fr73[1] + ' ' + fr73[2]), nettoie73(en73[1] + ' ' + en73[2])),
    'prouve': (nettoie73(fr73[4] + ' ' + fr73[5] + ' ' + fr73[6]), nettoie73(en73[4] + ' ' + en73[5] + ' ' + en73[6])),
    'permanent': (nettoie73(fr73[7]), nettoie73(en73[7])),
    'devinable': (nettoie73(fr73[8]), nettoie73(en73[8])),
}
sec49 = find(p.root, 'depose-empreinte')
def _cherche49(n, predicat, boite):
    if boite[0] is not None:
        return
    if isinstance(n, Node) and predicat(n):
        boite[0] = n
        return
    for c in n.children:
        if isinstance(c, Node):
            _cherche49(c, predicat, boite)
_b49 = [None]
_cherche49(sec49, lambda n: 'de-bornes' in (n.attrs.get('class') or '').split(), _b49)
bornes49 = _b49[0]
_h49 = [None]
_cherche49(sec49, lambda n: n.tag == 'h2', _h49)
h2_49 = _h49[0]
def paire49(pnode):
    fr = texte_noeud46(pnode)
    if 'data-en' in pnode.attrs:
        return (fr, pnode.attrs['data-en'])
    ens = [c.attrs['data-en'] for c in pnode.children if isinstance(c, Node) and 'data-en' in c.attrs]
    return (fr, ' '.join(ens))
ps49 = [c for c in bornes49.children if isinstance(c, Node) and c.tag == 'p']
obt73 = {'titre': (texte_noeud46(h2_49), h2_49.attrs.get('data-en', '')),
         'intro': paire49(ps49[0]), 'prouve': paire49(ps49[1]),
         'permanent': paire49(ps49[2]), 'devinable': paire49(ps49[3])}
for cle73 in ('titre', 'intro', 'permanent', 'devinable'):
    test('dépôt : borne « %s » == spec §7.3 (FR corps / EN data-en)' % cle73,
         obt73[cle73][0] == exp73[cle73][0] and re.sub(r'\s+', ' ', obt73[cle73][1]).strip() == exp73[cle73][1],
         obt73[cle73][0][:60])
test('dépôt : borne « prouve » == spec §7.3 (point de titre du rendu retiré)',
     obt73['prouve'][0].replace('ne prouve pas. Il prouve', 'ne prouve pas Il prouve') == exp73['prouve'][0]
     and re.sub(r'\s+', ' ', obt73['prouve'][1]).strip().replace('does not. It proves', 'does not It proves') == exp73['prouve'][1])

# Journal public des dépôts, tel que publié au paquet (genèse)
jd49 = json.load(open(PKG + 'assets/journal-depots.json', encoding='utf-8'))
test('journal des dépôts : publié au paquet, 0 entrée à l’ouverture', jd49['entrees'] == [] and jd49.get('compte') == 0)
test('journal des dépôts : genèse figée à la racine du cerveau du paquet, racine courante = genèse',
     jd49['genese']['racine_cerveau_au_lancement'] == cerveau['racine_cerveau'] and jd49['racine_courante'] == cerveau['racine_cerveau'],
     jd49['genese']['racine_cerveau_au_lancement'])
test('journal des dépôts : champs d’entrée = {seq, date, empreinte, sceau_prec, sceau} (aucun champ libre)',
     set(jd49['champs_entree']) == {'seq', 'date', 'empreinte', 'sceau_prec', 'sceau'}, str(jd49['champs_entree']))
test('journal des dépôts : recette de chaînage publiée (sceau = SHA-256(sceau_prec ‖ empreinte ‖ date))',
     'sceau_prec' in jd49['recette_chainage'] and 'SHA-256' in jd49['recette_chainage'])
r_jd49 = subprocess.run(['python3', 'test-journal-depots.py'], cwd=PKG, capture_output=True, text=True)
test('journal des dépôts : harnais de la préparation relancé sur les copies du paquet — 11/11 PASS',
     r_jd49.returncode == 0 and 'BILAN — 11/11 PASS' in r_jd49.stdout, (r_jd49.stdout.strip().splitlines() or [''])[-1][:80])
test('llms.txt : le journal des dépôts est nommé aux fichiers machine',
     'assets/journal-depots.json' in open(PKG + 'llms.txt', encoding='utf-8').read())


# --- Mesure rapportée, non bloquante : les mots de la surface (méthode v41-b) ---
_seg = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', h[i_acc2:h.index('id="p-temps"', i_acc2)], flags=re.S)
mots_surface = len([m for m in re.sub(r'<[^>]+>', ' ', _seg).split() if m.strip()])
test('surface : mots de l’accueil <= plafond 490 (écart v44 nº 1 fermé le 4 nov. — plafond relevé sur délégation d’Alex)', mots_surface <= 490, str(mots_surface))
print('MESURE — mots affichés à l’accueil (méthode v41-b, tags retirés) : %d (plafond : 490, relevé le 4 nov. 2026 — écart v44 nº 1 fermé)' % mots_surface)


print()
print('RÉSULTAT : %d/%d PASS' % (sum(resultats), len(resultats)))
sys.exit(0 if all(resultats) else 1)
