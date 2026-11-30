#!/usr/bin/env python3
"""Génère corpus-site.json : l'index du corpus du site, à chaque construction.
Pour chaque page HTML du chantier : titre, extrait de texte (balises retirées),
SHA-256 du texte extrait ; racine de Merkle sur l'ensemble. Le corpus est une
pièce datée et hachée — il sert la recherche du site et, demain, la nourriture
du moteur génératif propre (classes A et B de l'étude du 29 novembre 2026).
"""
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path

BASE = Path(__file__).parent
EXCLURE = {'404.html', 'index-phi.html', 'chercheur.html', 'google58efc969cb5f96e1.html'}  # assemblage v9 : aperçu φ et page-relais exclus du corpus


def texte_de_page(html: str) -> tuple[str, str]:
    titre_m = re.search(r'<title>(.*?)</title>', html, re.S | re.I)
    titre = re.sub(r'\s+', ' ', titre_m.group(1)).strip() if titre_m else ''
    corps = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', html, flags=re.S | re.I)
    corps = re.sub(r'<[^>]+>', ' ', corps)
    corps = re.sub(r'&[a-z]+;', ' ', corps)
    corps = re.sub(r'\s+', ' ', corps).strip()
    return titre, corps[:3000]


def merkle(hashes: list[str]) -> str:
    niveau = hashes[:]
    if not niveau:
        return ''
    while len(niveau) > 1:
        suivant = []
        for i in range(0, len(niveau), 2):
            g = niveau[i]
            d = niveau[i + 1] if i + 1 < len(niveau) else g
            suivant.append(hashlib.sha256((g + d).encode()).hexdigest())
        niveau = suivant
    return niveau[0]


def main() -> None:
    entrees = []
    for page in sorted(BASE.glob('*.html')):
        if page.name in EXCLURE:
            continue
        titre, extrait = texte_de_page(page.read_text(encoding='utf-8', errors='replace'))
        entrees.append({
            'page': page.name,
            'titre': titre,
            'extrait': extrait,
            'sha256': hashlib.sha256(extrait.encode()).hexdigest(),
        })
    racine = merkle([e['sha256'] for e in entrees])
    sortie = {
        'genereISO': datetime.now(timezone.utc).isoformat(),
        'auteur': 'Alexandre Vautour Gagnon',
        'racineMerkle': racine,
        'entrees': entrees,
    }
    (BASE / 'corpus-site.json').write_text(json.dumps(sortie, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'corpus-site.json : {len(entrees)} pages ; racine {racine}')


if __name__ == '__main__':
    main()
