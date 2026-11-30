# -*- coding: utf-8 -*-
"""Vérification de la refonte de la navigation (30 novembre 2026).
Contrôles, sur les fichiers transformés :
  1. aucun résidu « li> » visible dans aucune page ;
  2. index.html : « Commencer en 5 secondes » hors de la barre collante,
     devenue la première section du panneau Accueil ;
  3. les 60 pages-coquilles : barre = 7 portes + Contact ; tiroir = portes
     (7 boutons + Services + Contact + Rechercher), 7 sections Explorer
     pliables, Espace d'Alex séparé (8 entrées), 60 entrées conservées ;
     rail sur la même organisation ;
  4. les 34 pages autonomes : barre de navigation uniforme présente ;
  5. toutes les pages : pied conforme (droits réservés + MCCS).
Produit en plus des rendus texte structurés (accueil, tiroir, page
intérieure) dans le dossier de preuves hors chantier.
"""
import os, re, sys

BASE = os.path.expanduser('~/workspace/goals/site-web-du-dossier-ia/files/site-version-8-chantier-20261129')
PREUVES = os.path.expanduser('~/workspace/goals/site-web-du-dossier-ia/hidden_files/refonte-navigation-20261130')
os.makedirs(PREUVES, exist_ok=True)
pages = sorted(f for f in os.listdir(BASE) if f.endswith('.html'))
ok, echecs = [], []
def verifie(cond, msg):
    (ok if cond else echecs).append(msg)

def bloc_equilibre(s, debut):
    i = s.find(debut)
    if i < 0: return ''
    prof, k = 0, i
    while True:
        a, b = s.find('<div', k), s.find('</div>', k)
        if a >= 0 and a < b: prof += 1; k = a + 4
        else:
            prof -= 1; k = b + 6
            if prof == 0: return s[i:k]

BTN = re.compile(r'<button type="button" class="menu-entree[^"]*"[^>]*>.*?</button>', re.S)
coquilles = autonomes = 0
for p in pages:
    s = open(os.path.join(BASE, p), encoding='utf-8').read()
    # 1. Résidu li>
    residus = [m.start() for m in re.finditer(r'li>', s)
               if not s[max(0, m.start()-1):m.start()] in ('<', '/')]
    verifie(not residus, f'{p} : résidu « li> »' if residus else f'{p} : aucun résidu « li> »')
    # 5. Pied conforme
    i = s.rfind('<footer')
    region = s[i:] if i >= 0 else s[-2000:]
    pied_ok = ('tous droits réservés' in region.lower() and 'cumulative chaînée souveraine' in region.lower())
    verifie(pied_ok, f'{p} : pied conforme' if pied_ok else f'{p} : PIED NON CONFORME')
    if '<div class="menu-panneau"' in s:
        coquilles += 1
        # 3a. Onglets
        nav = re.search(r'<nav class="onglets" id="onglets".*?</nav>', s, re.S).group(0)
        portes_nav = re.findall(r'data-panneau="([^"]+)"', nav)
        liens_nav = re.findall(r'class="porte-lien" href="([^"]+)"', nav)
        verifie(portes_nav == ['accueil', 'droits', 'agir', 'edition', 'verifier', 'chercheur'],
                f'{p} : onglets portes {portes_nav}')
        verifie(liens_nav == ['services.html', 'contact.html'], f'{p} : onglets liens {liens_nav}')
        # 3b. Tiroir
        t = bloc_equilibre(s, '<div class="menu-panneau"')
        n_boutons = len(BTN.findall(t))
        verifie(n_boutons == 60, f'{p} : tiroir {n_boutons} entrées-boutons (60 attendues)')
        verifie(t.count('<details class="menu-famille menu-explorer">') == 7, f'{p} : tiroir 7 sections Explorer')
        verifie(t.count('<details class="menu-famille menu-espace-alex">') == 1, f'{p} : tiroir Espace d’Alex présent')
        esp = t[t.find('menu-espace-alex'):]
        verifie(all(f'data-cible="{c}"' in esp for c in ['voir', 'cerveau-coquillage', 'memoire', 'evolution', 'temps', 'meteo', 'calendrier'])
                and 'data-ancre="zone-privee"' in esp, f'{p} : Espace d’Alex complet (cerveau, mémoire, verrouillée, évolution, temps, météo, calendrier)')
        verifie('menu-portes' in t and 'href="services.html"' in t and 'href="contact.html"' in t,
                f'{p} : tiroir portes + Services + Contact')
        # Aucune entrée d'opérateur ne traîne dans les portes ni Explorer
        avant_espace = t[:t.find('menu-espace-alex')]
        verifie('data-cible="voir"' not in avant_espace and 'data-cible="evolution"' not in avant_espace
                and 'data-cible="cerveau-coquillage"' not in avant_espace,
                f'{p} : entrées d’Alex absentes du parcours visiteur du tiroir')
        # 3c. Rail
        rail = re.search(r'<aside class="rail-arbre".*?</aside>', s, re.S).group(0)
        verifie(rail.count('<details class="arbre-details">') == 7 and 'arbre-espace-alex' in rail
                and 'href="services.html"' in rail and 'href="contact.html"' in rail,
                f'{p} : rail réorganisé (portes, 7 Explorer, Espace d’Alex)')
    else:
        autonomes += 1
        # 4. Barre uniforme
        verifie('class="nav-refonte"' in s and s.count('nav-portes') >= 1
                and all(f'href="{h}"' in s for h in ['droits.html', 'agir-sur-mes-donnees.html', 'services.html', 'edition.html', 'verifier.html', 'chercheur.html', 'contact.html']),
                f'{p} : barre uniforme des pages autonomes')

# 2. index.html : la section Commencer
s = open(os.path.join(BASE, 'index.html'), encoding='utf-8').read()
barre = bloc_equilibre(s, '<div class="barre">')
verifie('commencer-5-secondes' not in barre, 'index : « Commencer » HORS de la barre collante')
pos_section = s.find('<section id="commencer-5-secondes"')
pos_accueil = s.find('<div class="panneau actif" id="p-accueil">')
verifie(0 < pos_accueil < pos_section, 'index : « Commencer » dans le panneau Accueil, en tête')
verifie('position:fixed' not in s[s.find('<section id="commencer-5-secondes"'):pos_section+1600].split('>')[0],
        'index : aucun positionnement fixe sur la section Commencer')

print(f'pages : {len(pages)} (coquilles {coquilles}, autonomes {autonomes})')
print(f'contrôles réussis : {len(ok)} ; échecs : {len([e for e in echecs])}')
for e in echecs: print('ÉCHEC —', e)
if echecs: sys.exit(1)

# ---------- Rendus texte structurés ----------
def texte(html):
    t = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', html, flags=re.S)
    t = re.sub(r'<[^>]+>', '\n', t)
    lignes = [l.strip() for l in t.split('\n')]
    return [l for l in lignes if l]

r = []
r.append('RENDU STRUCTURÉ — index.html (début de page, ordre d’apparition)')
r.append('=' * 70)
r.append('BARRE COLLANTE — éléments : ☰ · marque · onglets suivants :')
nav = re.search(r'<nav class="onglets" id="onglets".*?</nav>', s, re.S).group(0)
r.append('  ' + ' · '.join(texte(nav)))
r.append('Puis : actions (Partager / EN · menus / Sombre), rail (bureau seulement), héros.')
r.append('')
r.append('PANNEAU ACCUEIL — première section :')
i = s.find('<section id="commencer-5-secondes"')
r.append('  ' + ' / '.join(texte(s[i:i+1400])[:6]))
r.append('')
r.append('TIROIR-MENU (ordre des blocs, entrées comptées) :')
t = bloc_equilibre(s, '<div class="menu-panneau"')
r.append('  [Recherche dans le site — champ en tête du tiroir]')
seg_portes = t[t.find('<div class="menu-portes">'):t.find('<details')]
n = len(BTN.findall(seg_portes)) + seg_portes.count('class="menu-entree" href')
r.append(f'  Les portes — par où commencer — {n} entrées (6 portes-boutons + Rechercher, Services, Contact)')
for m in re.finditer(r'<details class="menu-famille[^"]*">(.*?)</details>', t, re.S):
    seg = m.group(1)
    titre = re.search(r'<span class="etiquette">([^<]+)</span>', seg).group(1)
    n = len(BTN.findall(seg)) + seg.count('class="menu-entree" href')
    r.append(f'  {titre} — {n} entrées (section pliable, fermée à l’ouverture)')
open(os.path.join(PREUVES, 'rendu-index.txt'), 'w', encoding='utf-8').write('\n'.join(r) + '\n')

s2 = open(os.path.join(BASE, 'droits.html'), encoding='utf-8').read()
r2 = ['RENDU STRUCTURÉ — droits.html (page intérieure, coquille)', '=' * 70,
      'Barre : mêmes 7 portes + Contact que l’accueil.',
      'Premiers textes visibles de la page :']
r2 += ['  ' + l for l in texte(s2[s2.find('<main'):])[:8]]
open(os.path.join(PREUVES, 'rendu-droits.txt'), 'w', encoding='utf-8').write('\n'.join(r2) + '\n')

s3 = open(os.path.join(BASE, 'services.html'), encoding='utf-8').read()
r3 = ['RENDU STRUCTURÉ — services.html (page autonome)', '=' * 70,
      'Barre uniforme ajoutée en tête :']
nav3 = re.search(r'<nav class="nav-refonte".*?</nav>', s3, re.S).group(0)
r3.append('  ' + ' · '.join(texte(nav3)))
r3.append('Pied de page (dernières lignes) :')
r3 += ['  ' + l for l in texte(s3[s3.rfind('<footer'):])[-4:]]
open(os.path.join(PREUVES, 'rendu-services.txt'), 'w', encoding='utf-8').write('\n'.join(r3) + '\n')
print('rendus écrits :', ', '.join(sorted(os.listdir(PREUVES))))
