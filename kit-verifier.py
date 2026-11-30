#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Kit de vérification autonome — refonte A (pages par chambre).

Deux modes :

  python3 kit-verifier.py
      Vérifie le site multi-pages contre son manifeste chaîné
      (assets/manifeste.json), dans l'ordre :
        1. le chaînage du manifeste — son sceau se recalcule, et sa genèse
           est le sceau chaîné du dernier fichier unique (6743b0df…) ;
        2. chaque page contre le manifeste — empreinte recalculée après
           neutralisation des sceaux affichés (sceau du manifeste, sceau
           canonique du noyau, sceau chaîné : remplacés par 64 zéros) ;
        3. chaque endroit (section) de chaque page, même recette ;
        4. chaque actif partagé (style, scripts) contre le manifeste ;
        5. le sceau canonique du noyau (index.html, recette historique :
           les octets de la page, le sceau neutralisé, donnent le sceau)
           et le sceau chaîné de la version, qui lie le fichier unique
           (canonique 7659a7bc…) à ce noyau.

  python3 kit-verifier.py repertoire-maillons-propre.csv [gel-montage.json]
      Mode hérité : revérifie le répertoire des maillons (la chaîne
      d'Alexandre), comme le kit du fichier unique.

Aucun réseau, aucune donnée collectée : des octets et des recalculs.
Propriété intellectuelle : © 2026 Alexandre Vautour Gagnon — tous droits réservés.
"""
import csv, hashlib, json, os, re, sys

Z = '0' * 64
GENESE_MANIFESTE = '6743b0df1a46b55d18ff1a1f520efac6d64d9d0dd316eff6f09ea91926c9db34'
CANONIQUE_FICHIER_UNIQUE = '7659a7bcb74e8a7ec8ae8718ac464d3291d0cfd1ab72cdb0fa85393c8915dd5d'
RACINE = os.path.dirname(os.path.abspath(__file__))


def sha(b):
    if isinstance(b, str): b = b.encode('utf-8')
    return hashlib.sha256(b).hexdigest()


def extent(html, start, tag):
    pat = re.compile(r'<(/?)' + tag + r'(?=[\s>])[^>]*?(/?)>', re.S)
    depth = 0
    for m in pat.finditer(html, start):
        if m.group(2) == '/':
            if depth == 0: return (start, m.end())
            continue
        if m.group(1) == '/':
            depth -= 1
            if depth == 0: return (start, m.end())
        else: depth += 1
    raise ValueError('extent ' + tag)


def neutralise(txt, valeurs):
    for v in valeurs:
        if v: txt = txt.replace(v, Z)
    return txt


def span_sceau(html, id_):
    m = re.search(r'id="' + id_ + r'"[^>]*>([0-9a-f]{64})<', html)
    return m.group(1) if m else None


def mode_manifeste():
    echecs = []
    man_path = os.path.join(RACINE, 'assets/manifeste.json')
    man = json.load(open(man_path, encoding='utf-8'))
    # 1. chaînage du manifeste
    sceau = man['sceau']
    corps = dict(man)
    for cle in ('sceau', 'sceau_canonique_noyau', 'sceau_chaine_version'):
        corps.pop(cle, None)
    canon = json.dumps(corps, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
    calc = sha(man['precedent'] + canon)
    print('1. Manifeste chaîné — sceau recalculé :', 'MATCH' if calc == sceau else 'ÉCART')
    if calc != sceau: echecs.append('sceau du manifeste')
    print('   genèse (précédent) :', 'MATCH' if man['precedent'] == GENESE_MANIFESTE else 'ÉCART')
    if man['precedent'] != GENESE_MANIFESTE: echecs.append('genèse du manifeste')
    # sceaux affichés (pour la neutralisation)
    index_html = open(os.path.join(RACINE, 'index.html'), encoding='utf-8').read()
    canon_noyau = span_sceau(index_html, 'sceau-version-affiche')
    evolution_html = open(os.path.join(RACINE, 'evolution.html'), encoding='utf-8').read()
    chaine = span_sceau(evolution_html, 'sceau-chaine-affiche')
    valeurs = [sceau, canon_noyau, chaine]
    # 2 + 3. pages et endroits
    n_pages = n_endroits = 0
    for page in man['pages']:
        chemin = os.path.join(RACINE, page['fichier'])
        if not os.path.exists(chemin):
            echecs.append('page absente : ' + page['fichier']); continue
        txt = open(chemin, encoding='utf-8').read()
        emp = sha(neutralise(txt, valeurs))
        n_pages += 1
        if emp != page['empreinte']:
            echecs.append('empreinte de page : ' + page['fichier']); continue
        vus = set()
        for endroit in page['endroits']:
            if endroit['id'] in vus: continue
            vus.add(endroit['id'])
            trouve = None
            for m in re.finditer(r'<section(?=[\s>])', txt):
                s, e = extent(txt, m.start(), 'section')
                seg = txt[s:e]
                mid = re.search(r'\bid="([^"]+)"', seg[:400])
                if mid and mid.group(1) == endroit['id']:
                    trouve = seg; break
            n_endroits += 1
            if trouve is None:
                echecs.append('endroit absent : %s#%s' % (page['fichier'], endroit['id'])); continue
            if sha(neutralise(trouve, valeurs)) != endroit['empreinte']:
                echecs.append('empreinte d’endroit : %s#%s' % (page['fichier'], endroit['id']))
    print('2. Pages contre le manifeste : %d pages revérifiées' % n_pages)
    print('3. Endroits contre le manifeste : %d endroits revérifiés' % n_endroits)
    # 4. actifs
    n_actifs = 0
    for actif in man['actifs']:
        chemin = os.path.join(RACINE, actif['fichier'])
        if not os.path.exists(chemin):
            echecs.append('actif absent : ' + actif['fichier']); continue
        n_actifs += 1
        if sha(open(chemin, 'rb').read()) != actif['empreinte']:
            echecs.append('empreinte d’actif : ' + actif['fichier'])
    print('4. Actifs partagés : %d actifs revérifiés' % n_actifs)
    # 5. sceau canonique du noyau + sceau chaîné
    if canon_noyau:
        calc_c = sha(index_html.replace(canon_noyau, Z))
        print('5. Sceau canonique du noyau :', 'MATCH' if calc_c == canon_noyau else 'ÉCART')
        if calc_c != canon_noyau: echecs.append('sceau canonique du noyau')
        if chaine:
            calc_h = sha(CANONIQUE_FICHIER_UNIQUE + canon_noyau)
            print('   Sceau chaîné de la version :', 'MATCH' if calc_h == chaine else 'ÉCART')
            if calc_h != chaine: echecs.append('sceau chaîné')
    if echecs:
        print('ÉCART —', len(echecs), 'point(s) :', '; '.join(echecs))
        return 1
    print('MATCH — le manifeste, les pages, les endroits et les actifs se revérifient au complet.')
    return 0


def mode_csv():
    """Mode hérité, recette inchangée du kit du fichier unique :
    digest du premier maillon = SHA-256(sceau du maillon 0) ;
    digest du maillon n = SHA-256(digest du maillon n-1 + sceau du maillon n)."""
    lignes = list(csv.DictReader(open(sys.argv[1], encoding='utf-8')))
    digest = None
    for i, l in enumerate(lignes):
        sceau = l['sceau_propre']
        digest = sha(sceau) if i == 0 else sha(digest + sceau)
        if digest != l['digest_cumul_propre']:
            print('ÉCART au maillon', l['seq'], ': digest recalculé', digest,
                  '!= digest publié', l['digest_cumul_propre'])
            return 1
    print('MATCH —', len(lignes), 'maillons revérifiés, digest de tête :', digest)
    if len(sys.argv) > 2:
        gel = json.load(open(sys.argv[2], encoding='utf-8'))
        print('Gel fourni :', json.dumps(gel, ensure_ascii=False)[:300])
        print('Comparez le digest de tête ci-dessus à celui du gel et à celui affiché sur le site.')
    return 0


if __name__ == '__main__':
    if len(sys.argv) > 1:
        sys.exit(mode_csv())
    sys.exit(mode_manifeste())
