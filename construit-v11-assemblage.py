# -*- coding: utf-8 -*-
"""Assemblage de la version 11 du site — copie assemblage-v11-20261130, 30 novembre 2026.
Patron : construit-v10-assemblage.py (même convention, écrite au manifeste :
les empreintes des pages sont calculées AVANT la pose de la meta
manifeste-sceau ; l'état pré-pose de la v11 porte le sceau de la v10,
c8d2ffd0…, sur chaque page). Gestes : (1) manifeste chaîné de la version —
SHA-256 par fichier + racine de Merkle — vers manifeste-v11.json ;
(2) meta manifeste-sceau de chaque page HTML = SHA-256 du fichier manifeste.
Exclusions du manifeste (écrites à son champ « exclusions ») : le manifeste
lui-même, le présent script, et .well-known/sophia-sceau.json — généré APRÈS
le manifeste, depuis ses valeurs, comme aux versions précédentes.
Contenu propre à la version 11 (mandat d'Alex du 30 novembre 2026, 17 h 57 —
construction complète) : six pages nouvelles (decision-automatisee,
registre-vrais-problemes, paliers, demonstration-moteur, temoin-externe,
depot-public-repertoire), la mécanique des paliers (assets/paliers-etat.json,
modules/module-paliers.js, bandeaux sur depose-empreinte, registre-anteriorite,
capsules, preuve-merkle), le parcours « Contester la machine »
(modules/module-decision-automatisee.js), le registre chaîné des vrais
problèmes (assets/registre-vrais-problemes.jsonl), la récolte du jour
(assets/recolte-du-jour.json, sections dans journal.html et edition.html),
l'endroit « météo du jour — Montréal » en tête de l'accueil avec l'image du
matin (image-du-matin.webp, assets/image-du-matin.json) et les cycles du site
(Journal à minuit, image à 6 h), et l'état de chaîne rafraîchi (maillon 5148).
Aucune publication ici."""
import hashlib, json, os, re

BASE = os.path.expanduser('~/workspace/goals/site-web-du-dossier-ia/files/assemblage-v11-20261130')
ORCID = 'https://orcid.org/0009-0006-9124-4407'
EXCLURE = {'manifeste-v11.json', 'construit-v11-assemblage.py', '.well-known/sophia-sceau.json'}
log = []
def H(b): return hashlib.sha256(b).hexdigest()

fichiers = {}
for racine, dirs, noms in os.walk(BASE):
    dirs[:] = [d for d in dirs if d not in ('.git',)]
    for n in sorted(noms):
        rel = os.path.relpath(os.path.join(racine, n), BASE)
        if rel in EXCLURE:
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
    'version': 'version 11 — 30 novembre 2026',
    'auteur': 'Alexandre Vautour Gagnon',
    'orcid': ORCID,
    'convention': 'Empreintes calculées sur les fichiers AVANT la pose de la meta manifeste-sceau dans les pages HTML. La racine de Merkle couvre les empreintes triées par chemin.',
    'exclusions': sorted(EXCLURE),
    'racineMerkle': racine,
    'fichiers': fichiers,
}
mpath = os.path.join(BASE, 'manifeste-v11.json')
open(mpath, 'w', encoding='utf-8').write(json.dumps(manifeste, ensure_ascii=False, indent=1, sort_keys=True))
sceau_manifeste = H(open(mpath, 'rb').read())
log.append(f"manifeste-v11.json : {len(fichiers)} fichiers ; racine de Merkle {racine} ; sceau du manifeste {sceau_manifeste}")

pages = sorted(f for f in os.listdir(BASE) if f.endswith('.html'))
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
log.append(f"meta manifeste-sceau posée/mise à jour sur {posees} pages (sur {len(pages)} pages HTML)")
print('\n'.join(log))
