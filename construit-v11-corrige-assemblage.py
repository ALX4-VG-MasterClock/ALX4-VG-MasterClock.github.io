# -*- coding: utf-8 -*-
"""Assemblage v11 CORRIGÉ — 30 novembre 2026, au soir.
Correction d'état de l'audit d'empreinte publique (go d'Alex, 30 nov. 2026, 21 h 35 : « règle toute ça ») :
comptes et versions resynchronisés sur le gel du maillon 5157 (30 nov. 2026, 21 h 33, heure de l'Est),
lignes de rattachement pointées sur le manifeste v11, manifeste précédent nommé dans l'accueil.
Même mécanique que construit-v11-assemblage.py : empreintes calculées AVANT la pose de la meta
« manifeste-sceau » ; le sceau canonique va dans le manifeste et dans .well-known/sophia-sceau.json."""
import hashlib, json, os, re, sys

BASE = os.path.dirname(os.path.abspath(__file__))
EXCLURE = {'manifeste-v11-corrige.json', 'construit-v11-corrige-assemblage.py', os.path.join('.well-known', 'sophia-sceau.json')}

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
    'version': 'version 11 corrigée — 30 novembre 2026',
    'auteur': 'Alexandre Vautour Gagnon',
    'orcid': '0009-0006-9124-4407',
    'convention': 'Empreintes calculées avant la pose de la meta « manifeste-sceau » dans les pages ; le sceau canonique est celui de ce fichier.',
    'precedent': {'fichier': 'manifeste-v11.json',
                  'racine': 'c1a46de570c1b65fa7f037fd508618b552e9aff81cf81851c2a4603307c9d3c7',
                  'sceau': '82c935be1cb2bff686fc56d3977ac1ce8652a804276211f2c74098e606a29f3b'},
    'correction': 'Resynchronisation d’état de l’audit d’empreinte publique du 30 novembre 2026 : compte de maillons et versions datés du gel du maillon 5157 (30 novembre 2026, 21 h 33, heure de l’Est) ; lignes de rattachement des pages pointées sur le manifeste version 11.',
    'exclusions': sorted(EXCLURE),
    'racineMerkle': racine,
    'fichiers': empreintes,
}
chemin_manifeste = os.path.join(BASE, 'manifeste-v11-corrige.json')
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
