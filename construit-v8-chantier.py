# -*- coding: utf-8 -*-
"""Construction de la prochaine version du site — chantier du 29 novembre 2026.
Ordre d'Alex (22 h 30) : tout préparer, tout construire, prêt à publier.
Patron : construit-v63.py (remplacements comptés, journal des gestes).
Gestes : (1) canonical par page ; (2) JSON-LD : @id auteur fragment -> URL ORCID ;
(3) liens manifest PWA + flux RSS + thème visuel dans chaque <head> ;
(4) sitemap régénéré avec les nouvelles pages ; (5) manifeste chaîné de la
version (SHA-256 par fichier + racine de Merkle) ; (6) meta manifeste-sceau
de chaque page = SHA-256 du manifeste (convention écrite au manifeste :
les empreintes des pages sont calculées AVANT la pose de cette meta).
Aucune publication ici."""
import hashlib, json, os, re, sys

BASE = os.path.expanduser('~/workspace/goals/site-web-du-dossier-ia/files/site-version-8-chantier-20261129')
SITE = 'https://alx4-vg-masterclock.github.io/'
ORCID = 'https://orcid.org/0009-0006-9124-4407'
log = []
def H(b): return hashlib.sha256(b).hexdigest()

pages = sorted(f for f in os.listdir(BASE) if f.endswith('.html'))
stats = {'canonical': 0, 'orcid': 0, 'liens': 0}
for nom in pages:
    p = os.path.join(BASE, nom)
    s = open(p, encoding='utf-8').read()
    orig = s
    if 'rel="canonical"' not in s:
        href = SITE if nom == 'index.html' else SITE + nom
        s = s.replace('</head>', f'<link rel="canonical" href="{href}">\n</head>', 1)
        stats['canonical'] += 1
    if '"@id": "#alexandre-vautour-gagnon"' in s:
        s = s.replace('"@id": "#alexandre-vautour-gagnon"', f'"@id": "{ORCID}"')
        stats['orcid'] += 1
    ajouts = []
    if 'rel="manifest"' not in s: ajouts.append('<link rel="manifest" href="manifest.json">')
    if 'feed.xml' not in s: ajouts.append('<link rel="alternate" type="application/rss+xml" title="SoPHIa — entrées publiques" href="feed.xml">')
    if 'theme-sophia-v8.css' not in s: ajouts.append('<link rel="stylesheet" href="theme-sophia-v8.css">')
    if ajouts:
        s = s.replace('</head>', '\n'.join(ajouts) + '\n</head>', 1)
        stats['liens'] += 1
    if s != orig:
        open(p, 'w', encoding='utf-8').write(s)
log.append(f"pages traitées : {len(pages)} ; canonical ajoutés : {stats['canonical']} ; ORCID corrigés : {stats['orcid']} ; liens ajoutés sur : {stats['liens']}")

# Sitemap régénéré
lignes = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for nom in pages:
    loc = SITE if nom == 'index.html' else SITE + nom
    lignes.append(f'<url><loc>{loc}</loc><lastmod>2026-11-29</lastmod></url>')
lignes.append('</urlset>')
open(os.path.join(BASE, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(lignes) + '\n')
log.append(f"sitemap régénéré : {len(pages)} pages")

# Manifeste chaîné de la version (avant la pose des metas de sceau)
fichiers = {}
for racine, dirs, noms in os.walk(BASE):
    dirs[:] = [d for d in dirs if d not in ('.git',)]
    for n in sorted(noms):
        rel = os.path.relpath(os.path.join(racine, n), BASE)
        if rel in ('manifeste-v8.json', 'construit-v8-chantier.py'):
            continue
        fichiers[rel] = H(open(os.path.join(racine, n), 'rb').read())
def merkle(h):
    if not h: return '0' * 64
    niveau = h[:]
    while len(niveau) > 1:
        if len(niveau) % 2: niveau.append(niveau[-1])
        niveau = [H(bytes.fromhex(niveau[i]) + bytes.fromhex(niveau[i + 1])) for i in range(0, len(niveau), 2)]
    return niveau[0]
racine = merkle([fichiers[k] for k in sorted(fichiers)])
manifeste = {
    'version': 'chantier prochaine version — 29 novembre 2026',
    'auteur': 'Alexandre Vautour Gagnon',
    'orcid': ORCID,
    'convention': 'Empreintes calculées sur les fichiers AVANT la pose de la meta manifeste-sceau dans les pages HTML. La racine de Merkle couvre les empreintes triées par chemin.',
    'racineMerkle': racine,
    'fichiers': fichiers,
}
mpath = os.path.join(BASE, 'manifeste-v8.json')
open(mpath, 'w', encoding='utf-8').write(json.dumps(manifeste, ensure_ascii=False, indent=1, sort_keys=True))
sceau_manifeste = H(open(mpath, 'rb').read())
log.append(f"manifeste-v8.json : {len(fichiers)} fichiers ; racine de Merkle {racine} ; sceau du manifeste {sceau_manifeste}")

# Pose de la meta manifeste-sceau sur chaque page HTML
posees = 0
for nom in pages:
    p = os.path.join(BASE, nom)
    s = open(p, encoding='utf-8').read()
    if 'name="manifeste-sceau"' in s:
        s2 = re.sub(r'(<meta name="manifeste-sceau" content=")[0-9a-f]{64}(")', r'\g<1>' + sceau_manifeste + r'\g<2>', s)
    else:
        s2 = s.replace('</head>', f'<meta name="manifeste-sceau" content="{sceau_manifeste}">\n</head>', 1)
    if s2 != s:
        open(p, 'w', encoding='utf-8').write(s2)
        posees += 1
log.append(f"meta manifeste-sceau posée/mise à jour sur {posees} pages")
print('\n'.join(log))
