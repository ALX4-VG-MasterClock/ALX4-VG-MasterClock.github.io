# -*- coding: utf-8 -*-
"""Refonte de la navigation — chantier du 30 novembre 2026.
Mandat d'Alex (30 nov. 2026, 01 h 54) : site facilement navigable et
compréhensible, belle apparence, menu mieux organisé (on ne s'y perd plus),
et les affaires qui ne concernent qu'Alex cachées dans un menu à part —
l'« Espace d'Alex ».

Ce que fait ce script, uniformément :
  1. Barre supérieure des 60 pages-coquilles : les 9 onglets deviennent
     7 portes par intention (Accueil, Tes droits, T'accompagner, Services,
     Le Journal, Vérifier, Qui je suis) + Contact.
  2. Tiroir-menu (bloc identique sur les 60 pages) reconstruit :
     portes en tête, « Explorer » en 7 sections pliables (<details>),
     « Espace d'Alex » séparé et fermé à la fin. Les 60 entrées d'origine
     sont TOUTES conservées, redistribuées — aucune perdue (assertion).
     Le bug « li> » (entrée Météo, <li> amputé de son « < ») disparaît :
     les entrées sont ré-extraites par bouton et ré-emmaillotées en <li>.
  3. Rail-arbre (bureau, bloc identique sur les 60 pages) reconstruit
     sur la même organisation.
  4. index.html : la section « Commencer en 5 secondes » sort de la barre
     collante (elle y était coincée et recouvrait le contenu au défilement)
     et devient la première section du panneau Accueil.
  5. Pages autonomes (34) : une barre de navigation uniforme est ajoutée.
  6. Toutes les pages : ligne de signature conforme au pied si absente —
     « © 2026 Alexandre Vautour Gagnon — tous droits réservés ·
     Mémoire cumulative chaînée souveraine ».
Sauvegarde préalable de tout fichier touché, hors chantier.
Aucune publication ici.
"""
import hashlib, os, re, shutil, sys

BASE = os.path.expanduser('~/workspace/goals/site-web-du-dossier-ia/files/site-version-8-chantier-20261129')
SAUV = os.path.expanduser('~/workspace/goals/site-web-du-dossier-ia/hidden_files/sauvegarde-avant-refonte-20261130')
DRY = '--dry' in sys.argv
log = []
def H(b): return hashlib.sha256(b).hexdigest()

pages = sorted(f for f in os.listdir(BASE) if f.endswith('.html'))
contenu = {p: open(os.path.join(BASE, p), encoding='utf-8').read() for p in pages}
coquilles = [p for p in pages if '<div class="menu-panneau"' in contenu[p]]
autonomes = [p for p in pages if p not in coquilles]
log.append(f'pages : {len(pages)} ; coquilles (barre+tiroir+rail) : {len(coquilles)} ; autonomes : {len(autonomes)}')

# ---------- Extraction des entrées du tiroir (page de référence : acces.html) ----------
def bloc_equilibre(s, debut):
    i = s.find(debut)
    assert i >= 0, debut
    prof, k = 0, i
    while True:
        a, b = s.find('<div', k), s.find('</div>', k)
        if a >= 0 and a < b: prof += 1; k = a + 4
        else:
            prof -= 1; k = b + 6
            if prof == 0: return s[i:k]

ref = contenu['acces.html']
tiroir_ref = bloc_equilibre(ref, '<div class="menu-panneau"')
entete_tiroir = tiroir_ref[:tiroir_ref.find('<div class="menu-famille">')]
BTN = re.compile(r'<button type="button" class="menu-entree[^"]*"[^>]*>.*?</button>', re.S)
def attrs(b):
    c = re.search(r'data-cible="([^"]+)"', b).group(1)
    a = re.search(r'data-ancre="([^"]+)"', b)
    return c, (a.group(1) if a else '')
boutons = {}
for b in BTN.findall(tiroir_ref):
    boutons[attrs(b)] = b
assert len(boutons) == 60, f'tiroir : {len(boutons)} entrées extraites (60 attendues)'
log.append('tiroir de référence : 60 entrées extraites par bouton (dont Météo, réparée)')

# Vérification : tiroir, onglets et rail identiques sur les 60 pages-coquilles
NAV_RE = re.compile(r'<nav class="onglets" id="onglets" aria-label="Sections du site">.*?</nav>', re.S)
RAIL_RE = re.compile(r'<aside class="rail-arbre".*?</aside>', re.S)
h_tiroir, h_nav, h_rail = H(tiroir_ref.encode()), None, None
rail_ref = RAIL_RE.search(ref).group(0); h_rail = H(rail_ref.encode())
nav_ref = NAV_RE.search(ref).group(0); h_nav = H(nav_ref.encode())
for p in coquilles:
    s = contenu[p]
    assert H(bloc_equilibre(s, '<div class="menu-panneau"').encode()) == h_tiroir, f'tiroir différent : {p}'
    assert H(NAV_RE.search(s).group(0).encode()) == h_nav, f'onglets différents : {p}'
    assert H(RAIL_RE.search(s).group(0).encode()) == h_rail, f'rail différent : {p}'
log.append('tiroir, onglets et rail : blocs identiques vérifiés sur les 60 pages-coquilles')

def li(cle):
    return '<li>' + boutons[cle] + '</li>'
def renomme(b, nom, en=None):
    """Remplace le texte du span menu-nom (et son data-en si fourni)."""
    if en:
        b = re.sub(r'<span class="menu-nom"[^>]*>[^<]*</span>',
                   f'<span class="menu-nom" data-en="{en}">{nom}</span>', b, count=1)
    else:
        b = re.sub(r'(<span class="menu-nom"[^>]*>)[^<]*(</span>)', r'\g<1>' + nom + r'\g<2>', b, count=1)
    return b

# ---------- Nouveau tiroir ----------
portes = ['<div class="menu-portes"><p class="etiquette">Les portes — par où commencer</p><ul class="menu-liste">']
portes.append('<li>' + boutons[('accueil', '')] + '</li>')
portes.append('<li>' + renomme(boutons[('droits', '')], 'Tes droits', 'Your rights') + '</li>')
portes.append('<li>' + renomme(boutons[('agir', '')], 'T’accompagner', 'Support') + '</li>')
portes.append('<li><a class="menu-entree" href="services.html"><span class="menu-nom">Services</span><span class="menu-desc">Création de sites Web prouvables : les services qui se vendent ici, leurs prix proposés et leurs bornes.</span></a></li>')
portes.append('<li>' + renomme(boutons[('edition', '')], 'Le Journal', 'The Journal') + '</li>')
portes.append('<li>' + boutons[('verifier', '')] + '</li>')
portes.append('<li>' + renomme(boutons[('chercheur', '')], 'Qui je suis', 'Who I am') + '</li>')
portes.append('<li><a class="menu-entree" href="contact.html"><span class="menu-nom">Contact</span><span class="menu-desc">Écrire au site : le courriel, seul contact humain.</span></a></li>')
portes.append('<li>' + boutons[('recherche', '')] + '</li>')
portes.append('</ul></div>')
bloc_portes = '\n'.join(portes)

def groupe_explorer(titre, groupes):
    """groupes : liste de (sous-titre ou None, [clés])"""
    out = [f'<details class="menu-famille menu-explorer"><summary><span class="etiquette">Explorer — {titre}</span></summary>']
    for sous, cles in groupes:
        if sous: out.append(f'<p class="arbre-groupe-titre">{sous}</p>')
        out.append('<ul class="menu-liste">' + ''.join(li(c) for c in cles) + '</ul>')
    out.append('</details>')
    return '\n'.join(out)

K = lambda c, a='': (c, a)
explorer = '\n'.join([
    groupe_explorer('le parcours et les outils', [
        ('Le parcours', [K('donnees'), K('acces'), K('aller'), K('cameras'), K('explication'), K('decisions'), K('suspendu'), K('fenetres'), K('for'), K('assurances'), K('suivi-familial')]),
        ('Ton cerveau — ta mémoire, sur ton appareil', [K('recu'), K('recus'), K('suivi')]),
        ('Contester', [K('petitions')]),
    ]),
    groupe_explorer('la bibliothèque', [
        ('Les documents', [K('donnees', 'donnees-documents'), K('donnees', 'donnees-lois')]),
        ('Les conditions et les règles du jeu', [K('conditions'), K('conditions-site'), K('politique-site')]),
    ]),
    groupe_explorer('comprendre', [
        (None, [K('confidentialite'), K('transits'), K('exposition'), K('miroir'), K('modes'), K('etat51')]),
    ]),
    groupe_explorer('la méthode', [
        (None, [K('methode-30'), K('methode'), K('transmission')]),
    ]),
    groupe_explorer('les preuves', [
        (None, [K('sceller'), K('preuves'), K('registre'), K('ancrage'), K('bris'), K('transparence-audit'), K('depose-empreinte')]),
    ]),
    groupe_explorer('le dossier et l’histoire', [
        ('L’histoire et le travail', [K('parcours'), K('ingenierie')]),
        ('Les textes', [K('articles'), K('capsules')]),
        ('Soutenir', [K('don'), K('partenaires')]),
    ]),
    groupe_explorer('écrire et parler', [
        (None, [K('ecrire'), K('instance'), K('application')]),
    ]),
])

espace = '\n'.join([
    '<details class="menu-famille menu-espace-alex"><summary><span class="etiquette">Espace d’Alex — l’opérateur</span></summary>',
    '<p class="petite espace-alex-intro">Ce qui concerne Alex seul — son cerveau, sa mémoire, son état, ses ancres. À part du parcours des visiteurs.</p>',
    '<ul class="menu-liste">' + ''.join(li(c) for c in [K('voir'), K('cerveau-coquillage'), K('memoire'), K('memoire', 'zone-privee'), K('evolution'), K('temps'), K('meteo'), K('calendrier')]) + '</ul>',
    '</details>',
])

nouveau_tiroir = entete_tiroir + bloc_portes + '\n' + explorer + '\n' + espace + '</div>'
# Assertion : les 60 entrées d'origine sont toutes là, exactement une fois
cles_nouvelles = [attrs(b) for b in BTN.findall(nouveau_tiroir)]
assert sorted(cles_nouvelles) == sorted(boutons.keys()), (
    f'écart d’entrées — manquantes : {sorted(set(boutons) - set(cles_nouvelles))} ; '
    f'en trop : {sorted(set(cles_nouvelles) - set(boutons))}')
assert '\nli>' not in nouveau_tiroir and '>li>' not in nouveau_tiroir.replace('</li>', '')
log.append('nouveau tiroir : 60/60 entrées conservées (7 portes-boutons + 45 Explorer + 8 Espace d’Alex), « li> » absent')

# ---------- Nouveaux onglets (barre) ----------
nouveaux_onglets = ('<nav class="onglets" id="onglets" aria-label="Sections du site">'
    '<button type="button" data-panneau="accueil" data-en="Home">Accueil</button>'
    '<button type="button" data-panneau="droits" data-en="Your rights">Tes droits</button>'
    '<button type="button" data-panneau="agir" data-en="Support">T’accompagner</button>'
    '<a class="porte-lien" href="services.html">Services</a>'
    '<button type="button" data-panneau="edition" data-en="The Journal">Le Journal</button>'
    '<button type="button" data-panneau="verifier" data-en="Verify">Vérifier</button>'
    '<button type="button" data-panneau="chercheur" data-en="Who I am">Qui je suis</button>'
    '<a class="porte-lien" href="contact.html">Contact</a></nav>')

# ---------- Nouveau rail ----------
rail_boutons = {}
LI_RAIL = re.compile(r'<li><button type="button"[^>]*data-ouvrir="[^"]+"[^>]*>.*?</button></li>', re.S)
for frag in LI_RAIL.findall(rail_ref):
    c = re.search(r'data-ouvrir="([^"]+)"', frag).group(1)
    a = re.search(r'data-cible="([^"]+)"', frag)
    rail_boutons[(c, a.group(1) if a else '')] = frag
assert len(rail_boutons) == 57, f'rail : {len(rail_boutons)} entrées (57 attendues)'
def rli(cle): return rail_boutons[cle]
rail_portes = ('<div class="arbre-menu"><p class="arbre-menu-titre">Les portes</p><ul>'
    + rli(K('accueil'))
    + '<li><button type="button" data-ouvrir="droits">Tes droits</button></li>'
    + '<li><button type="button" data-ouvrir="agir">T’accompagner</button></li>'
    + '<li><a class="arbre-lien" href="services.html">Services</a></li>'
    + '<li><button type="button" data-ouvrir="edition">Le Journal</button></li>'
    + rli(K('verifier'))
    + '<li><button type="button" data-ouvrir="chercheur">Qui je suis</button></li>'
    + '<li><a class="arbre-lien" href="contact.html">Contact</a></li>'
    + rli(K('recherche'))
    + '</ul></div>')
def groupe_rail(titre, cles):
    return (f'<details class="arbre-details"><summary>{titre}</summary><ul>'
            + ''.join(rli(c) for c in cles) + '</ul></details>')
rail_explorer = '\n'.join([
    groupe_rail('Explorer — le parcours et les outils',
        [K('donnees'), K('acces'), K('aller'), K('cameras'), K('explication'), K('decisions'), K('suspendu'), K('fenetres'), K('for'), K('assurances'), K('suivi-familial'), K('recu'), K('recus'), K('suivi'), K('petitions')]),
    groupe_rail('Explorer — la bibliothèque', [K('donnees', 'donnees-documents'), K('donnees', 'donnees-lois'), K('conditions'), K('conditions-site'), K('politique-site')]),
    groupe_rail('Explorer — comprendre', [K('confidentialite'), K('transits'), K('exposition'), K('miroir'), K('modes'), K('etat51')]),
    groupe_rail('Explorer — la méthode', [K('methode-30'), K('methode'), K('transmission')]),
    groupe_rail('Explorer — les preuves', [K('sceller'), K('preuves'), K('registre'), K('ancrage'), K('bris'), K('transparence'), K('depose-empreinte')]),
    groupe_rail('Explorer — le dossier et l’histoire', [K('parcours'), K('ingenierie'), K('articles'), K('capsules'), K('don'), K('partenaires')]),
    groupe_rail('Explorer — écrire et parler', [K('ecrire'), K('instance'), K('application')]),
])
rail_espace = ('<details class="arbre-details arbre-espace-alex"><summary>Espace d’Alex — l’opérateur</summary><ul>'
    + ''.join(rli(c) for c in [K('voir'), K('memoire'), K('evolution'), K('temps'), K('meteo'), K('calendrier')])
    + '</ul></details>')
nouveau_rail = ('<aside class="rail-arbre" id="rail-arbre" aria-label="Arborescence du site">\n'
    '<p class="etiquette">Le site, en arbre</p>\n' + rail_portes + '\n' + rail_explorer + '\n' + rail_espace + '\n</aside>')
cles_rail_nouvelles = set()
for frag in LI_RAIL.findall(nouveau_rail):
    c = re.search(r'data-ouvrir="([^"]+)"', frag).group(1)
    a = re.search(r'data-cible="([^"]+)"', frag)
    cles_rail_nouvelles.add((c, a.group(1) if a else ''))
attendues_rail = set(rail_boutons) | {K('agir'), K('edition')}
assert cles_rail_nouvelles == attendues_rail, (
    f'rail — manquantes : {sorted(attendues_rail - cles_rail_nouvelles)} ; en trop : {sorted(cles_rail_nouvelles - attendues_rail)}')
log.append('nouveau rail : 57/57 entrées conservées + 2 portes ajoutées (agir, edition)')

# ---------- Barre de navigation des pages autonomes ----------
NAV_AUTONOME = ('<nav class="nav-refonte" aria-label="Navigation principale">'
    '<a class="nav-marque" href="index.html">SoPHIa — Audit Unisson</a>'
    '<span class="nav-portes">'
    '<a href="index.html">Accueil</a><a href="droits.html">Tes droits</a>'
    '<a href="agir-sur-mes-donnees.html">T’accompagner</a><a href="services.html">Services</a>'
    '<a href="edition.html">Le Journal</a><a href="verifier.html">Vérifier</a>'
    '<a href="chercheur.html">Qui je suis</a><a href="contact.html">Contact</a>'
    '</span></nav>\n')
SIGNATURE = ('<footer class="signature-refonte"><p>© 2026 Alexandre Vautour Gagnon — '
             'tous droits réservés · Mémoire cumulative chaînée souveraine</p></footer>\n')

# ---------- Application ----------
if not DRY:
    os.makedirs(SAUV, exist_ok=True)
    for p in pages:
        shutil.copy2(os.path.join(BASE, p), os.path.join(SAUV, p))
    log.append(f'sauvegarde préalable : {len(pages)} pages copiées hors chantier')

nb = {'tiroir': 0, 'onglets': 0, 'rail': 0, 'nav_autonome': 0, 'signature': 0, 'commencer': 0}
for p in pages:
    s = contenu[p]
    orig = s
    if p in coquilles:
        ancien = bloc_equilibre(s, '<div class="menu-panneau"')
        s = s.replace(ancien, nouveau_tiroir, 1); nb['tiroir'] += 1
        s = NAV_RE.sub(nouveaux_onglets, s, count=1); nb['onglets'] += 1
        s = RAIL_RE.sub(nouveau_rail.replace('\\', '\\\\'), s, count=1); nb['rail'] += 1
    else:
        s = re.sub(r'(<body[^>]*>\n?)', r'\g<1>' + NAV_AUTONOME, s, count=1)
        nb['nav_autonome'] += 1
    if p == 'index.html':
        m = re.search(r'<section id="commencer-5-secondes".*?</section>\n?', s, re.S)
        assert m, 'section commencer introuvable dans index.html'
        section = m.group(0)
        s = s.replace(section, '', 1)
        ancre = '<div class="panneau actif" id="p-accueil">'
        assert ancre in s
        s = s.replace(ancre, ancre + '\n' + section, 1)
        nb['commencer'] += 1
    # Signature conforme au pied
    i = s.rfind('<footer')
    region = s[i:] if i >= 0 else s[-2000:]
    if 'cumulative chaînée' not in region.lower():
        assert '</body>' in s, f'pas de </body> : {p}'
        s = s.replace('</body>', SIGNATURE + '</body>', 1)
        nb['signature'] += 1
    if s != orig and not DRY:
        open(os.path.join(BASE, p), 'w', encoding='utf-8').write(s)
log.append(f'application : {nb}')
print('\n'.join(log))
print('MODE', 'ESSAI (rien écrit)' if DRY else 'RÉEL')
