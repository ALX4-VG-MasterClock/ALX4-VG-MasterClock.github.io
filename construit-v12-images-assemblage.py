# -*- coding: utf-8 -*-
"""Assemblage v12 — version-images — 1er décembre 2026.
Version construite à partir des images de spécification approuvées par Alex (1er déc. 2026,
18 h 46-47 : l'ensemble des familles, variantes sombre et claire, 404 « chaîne brisée » incluse).
Nouvel accueil-écran (directive du 1er déc. 19 h 00) : un écran, sept onglets, aucun défilement.
Clé publique de licence (ECDSA P-256, empreinte da7083c1…) publiée dans modules/module-licence.js
(décision d'Alex, 1er déc. 10 h 02). Même mécanique que construit-v11-corrige-assemblage.py :
empreintes calculées AVANT la pose de la meta « manifeste-sceau » ; le sceau canonique va dans
le manifeste et dans .well-known/sophia-sceau.json."""
import hashlib, json, os, re, sys

BASE = os.path.dirname(os.path.abspath(__file__))
EXCLURE = {'manifeste-v12-images.json', 'construit-v12-images-assemblage.py', os.path.join('.well-known', 'sophia-sceau.json')}

def sha256(b): return hashlib.sha256(b).hexdigest()

empreintes = {}
for racine, dirs, fichiers in os.walk(BASE):
    dirs[:] = sorted(d for d in dirs if not d.startswith('.') or d == '.well-known')
    for f in sorted(fichiers):
        p = os.path.join(racine, f)
        rel = os.path.relpath(p, BASE)
        if rel in EXCLURE: continue
        empreintes[rel.replace(os.sep, '/')] = sha256(open(p, 'rb').read())

def merkle(hashes):
    if not hashes: return sha256(b'')
    niveau = [bytes.fromhex(h) for h in hashes]
    while len(niveau) > 1:
        suiv = []
        for i in range(0, len(niveau), 2):
            a = niveau[i]; b = niveau[i + 1] if i + 1 < len(niveau) else niveau[i]
            suiv.append(hashlib.sha256(a + b).digest())
        niveau = suiv
    return niveau[0].hex()

racine = merkle([empreintes[k] for k in sorted(empreintes)])
manifeste = {
    'version': 'version 12 — version-images — 1er décembre 2026',
    'auteur': 'Alexandre Vautour Gagnon',
    'orcid': '0009-0006-9124-4407',
    'convention': 'Empreintes calculées avant la pose de la meta « manifeste-sceau » dans les pages ; le sceau canonique est celui de ce fichier.',
    'precedent': {'fichier': 'manifeste-v11-corrige.json',
                  'racine': 'a60acc48f23574e9170d0c77d3c65ce6a00babbeb8ce8c7b9c6a27ae13e77468',
                  'sceau': 'cd163d08436cd18d08a359ef0978fd2da4a7ef0b238841117d246d2a44a47fd0'},
    'note': 'Version-images : chaque page reconstruite sur la composition de son image de spécification approuvée (source v11 corrigée intégrale + feuille de famille + surcharge de thème ?theme=). Nouvel accueil-écran sans défilement, sept onglets. Clé publique de licence publiée dans modules/module-licence.js. État de chaîne rafraîchi au maillon 5195 (1er déc. 2026, 19 h 00, heure de l’Est). Pensées en images et lot 13 exclus (aucun verdict de publication).',
    'exclusions': sorted(EXCLURE),
    'racineMerkle': racine,
    'fichiers': empreintes,
}
chemin_manifeste = os.path.join(BASE, 'manifeste-v12-images.json')
octets = json.dumps(manifeste, ensure_ascii=False, indent=1, sort_keys=True).encode('utf-8')
open(chemin_manifeste, 'wb').write(octets)
sceau_manifeste = sha256(octets)

nb = 0
for rel in sorted(empreintes):
    if not rel.endswith('.html') or '/' in rel: continue
    p = os.path.join(BASE, rel)
    s = open(p, encoding='utf-8').read()
    meta = f'<meta name="manifeste-sceau" content="{sceau_manifeste}">'
    s2, n = re.subn(r'<meta name="manifeste-sceau" content="[0-9a-f]{64}">', meta, s, count=1)
    if n == 0 and '</head>' in s:
        s2 = s.replace('</head>', meta + '\n</head>', 1); n = 1
    if n:
        open(p, 'w', encoding='utf-8').write(s2); nb += 1

print(json.dumps({'fichiers_couverts': len(empreintes), 'racine_merkle': racine,
                  'sceau_manifeste': sceau_manifeste, 'pages_timbrées': nb}, ensure_ascii=False, indent=1))
