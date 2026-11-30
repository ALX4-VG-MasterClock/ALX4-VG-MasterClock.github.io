# -*- coding: utf-8 -*-
"""Harnais v45 — « Faites un don » (adapté du harnais de tranche 1 v44).
Vérifie le paquet de construction de la tranche 1 (compteurs en surface
première) par-dessus la clôture v43 héritée : sceau canonique, racine
du cerveau, cohérence de l'état de chaîne, parité EN des surfaces nouvelles
(règle 14, par ré-extraction), fonctions pures éprouvées sous node DEPUIS le
fichier, double relais courriel, site-fichier, discipline de version."""
import json, re, subprocess, sys, hashlib
from html.parser import HTMLParser

PKG = '/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/files/site-v45-don-20261104/'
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
test('journal : entrée Version 45 présente, en tête', 'Version 45' in journal['entrees'][0].get('titre', ''))
test('journal : 31 entrées (30 + Version 45)', len(journal['entrees']) == 31, str(len(journal['entrees'])))
ch_versions = [ch for ch in cerveau['chambres'] if ch['id'] == 'versions'][0]
blob_journal = open(PKG + 'assets/journal-mises-a-jour.json', 'rb').read()
test('chambre versions = SHA-256 du journal tel qu’écrit', ch_versions['digest'] == hashlib.sha256(blob_journal).hexdigest())
test('sw.js : cache sophia-site-v31', 'sophia-site-v31' in open(PKG + 'sw.js', encoding='utf-8').read())
test('llms.txt : Version 45', 'Version 45' in open(PKG + 'llms.txt', encoding='utf-8').read())
test('assets/coffre-prive.json ABSENT du paquet (servi seulement)', not __import__('os').path.exists(PKG + 'assets/coffre-prive.json'))

# --- Panneaux ---
panels = re.findall(r'<div class="panneau" id="(p-[a-z-]+)"', h)
test('43 panneaux (42 hérités + p-don)', len(panels) == 43, str(len(panels)))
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
NOUVEAUX = ['p-bris', 'p-fenetres', 'p-conditions', 'p-transits', 'p-exposition', 'p-don']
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
m = [u for u in unites_manquantes(find(p.root, 'conv-carte')) if not est_neutre(u)]
test('règle 14 — carte conversation (double relais) : 0 unité traduisible sans data-en', len(m) == 0, str(m[:3]))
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

# --- Mesure rapportée, non bloquante : les mots de la surface (méthode v41-b) ---
_seg = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', h[i_acc2:h.index('id="p-temps"', i_acc2)], flags=re.S)
mots_surface = len([m for m in re.sub(r'<[^>]+>', ' ', _seg).split() if m.strip()])
test('surface : mots de l’accueil <= plafond 490 (écart v44 nº 1 fermé le 4 nov. — plafond relevé sur délégation d’Alex)', mots_surface <= 490, str(mots_surface))
print('MESURE — mots affichés à l’accueil (méthode v41-b, tags retirés) : %d (plafond : 490, relevé le 4 nov. 2026 — écart v44 nº 1 fermé)' % mots_surface)


print()
print('RÉSULTAT : %d/%d PASS' % (sum(resultats), len(resultats)))
sys.exit(0 if all(resultats) else 1)
