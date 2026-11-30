# -*- coding: utf-8 -*-
"""Vérification au code de la v60 — miroir de verifie-v59.py, adapté.
Recette publique du site : point fixe canonique, sceau chaîné sur le
sceau CANONIQUE de la version précédente (comme la v59 sur la v58)."""
import hashlib, json, re, sys

def H(b): return hashlib.sha256(b).hexdigest()
def Hs(s): return hashlib.sha256(s.encode('utf-8')).hexdigest()
Z = '0' * 64
ok = True
def verdict(nom, cond, detail=''):
    global ok
    print(('  OK  ' if cond else 'ÉCART'), nom, ('| ' + str(detail)) if detail else '')
    ok = ok and bool(cond)

txt = open('index.html', encoding='utf-8').read()
def slot(id_):
    m = re.search(r'id="' + id_ + r'"[^>]*>([0-9a-f]{64})<', txt)
    return m.group(1) if m else None

S = slot('sceau-version-affiche')
C = slot('sceau-chaine-affiche')
PREV = slot('sceau-chaine-precedent')
print('sceau canonique v60  :', S)
print('sceau chaîné v60     :', C)
print('précédent (v59)      :', PREV)

canon = txt.replace(S, Z)
verdict('sceau canonique (point fixe)', Hs(canon) == S, Hs(canon))
e_txt = txt.replace(S, Z).replace(C, Z)
E = Hs(e_txt)
print('empreinte du contenu :', E)
verdict('sceau chaîné', Hs(PREV + E) == C, Hs(PREV + E))
verdict('précédent = sceau canonique v59', PREV == 'f508988ca3a90855bcb464f93697e70034fcae35df208604894648791bca4bd7')
verdict('S et C uniques dans le document', txt.count(S) == 1 and txt.count(C) == 1)

man = json.load(open('assets/cerveau.json', encoding='utf-8'))
def merkle(digests):
    cur = [Hs(d) for d in digests]
    niveaux = [cur]
    while len(cur) > 1:
        if len(cur) % 2 == 1:
            cur = cur + [cur[-1]]
            niveaux[-1] = cur
        cur = [Hs(cur[i] + cur[i + 1]) for i in range(0, len(cur), 2)]
        niveaux.append(cur)
    return cur[0], niveaux
racine, niveaux = merkle([c['digest'] for c in man['chambres']])
verdict('racine du cerveau recalculée', racine == man['racine_cerveau'], racine)
verdict('niveaux du manifeste', niveaux == man['niveaux'])
verdict('racine affichée dans la page', man['racine_cerveau'] in txt)
verdict('cerveau version_site = v60', man['version_site'] == 'v60')

jb = open('assets/journal-mises-a-jour.json', 'rb').read()
j = json.loads(jb)
ch = {c['id']: c for c in man['chambres']}
verdict('chambre Versions (octets du journal)', H(jb) == ch['versions']['digest'], H(jb))
verdict('journal à 54 entrées', len(j['entrees']) == 54, str(len(j['entrees'])))
verdict('entrée de tête = Version 60', j['entrees'][0]['titre'].startswith('Version 60'))

gel = json.load(open('gel-montage.json', encoding='utf-8'))
ec = json.load(open('assets/etat-chaine.json', encoding='utf-8'))
verdict('chambre Chaîne = digest du gel', ch['chaine']['digest'] == gel['digest_cumul'], gel['digest_cumul'])
verdict('etat-chaine cohérent avec le gel', ec['digest_cumule'] == gel['digest_cumul'] and ec['dernier_maillon'] == gel['seq'] and ec['maillons'] == gel['maillons'])
print('état chaîne porté :', gel['maillons'], 'maillons, sommet #' + str(gel['seq']))

sw = open('sw.js', encoding='utf-8').read()
verdict('SW = sophia-site-v48', "sophia-site-v48" in sw)

# Garde-fous de contenu (hérités)
verdict('aucune mention de co-développement', 'co-dévelop' not in txt.lower().replace('co-développement avec un agent ia', ''))
verdict('nom complet de l’auteur présent', 'Alexandre Vautour Gagnon' in txt)
verdict('distinction sceau/vérité écrite', 'ne prouve pas qu’un dit est vrai' in txt or 'ne prouve pas, seul, que ce qui est dit est vrai' in txt)

# Garde-fous v60
verdict('panneau FAQ présent', 'id="p-faq"' in txt and txt.count('class="faq-item"') == 6)
verdict('panneau Répertoire présent', 'id="p-repertoire"' in txt)
verdict('panneau Vision présent (32 images)', 'id="p-vision"' in txt and txt.count('assets/spec-v60/') >= 32)
verdict('fil d’actualités présent', 'class="fil-actu"' in txt and txt.count('class="actu-item"') == 10)
verdict('ancrage 8 nov : sceau maître @3535', '07bc0bc50a72ef316a9c6180590df971d457808cc3792e3117de98ec7f37fbcd' in txt)
verdict('ancrage 8 nov : RFC 3161 série + OK', '0x09DCD790' in txt and 'Verification: OK' in txt)
verdict('ancrage 8 nov : catalogue 1 373 + triplet', '5b6ca148913c220fb2071cf5af86da045d3a7b4e1a11fda67f527b3d20dfc089' in txt and '602ff36d765d068c2c29d13e6ee2511466f69f9533d02cea66ff6e5860ea88c7' in txt)
verdict('démo décisions présente', 'id="demo-decisions"' in txt and 'id="demo-oui"' in txt and 'La dernière décision commande' in txt)
verdict('infolettre présente', 'id="infolettre"' in txt and 'Infolettre' in txt)
verdict('parcours : 4 jalons ajoutés (15 cartes)', txt.count('hist-carte') >= 15 and '31 janv. 2026' in txt and '16 mars 2026' in txt and 'Mars 2024' in txt)
don = txt[txt.find('id="p-don"'):txt.find('id="p-conditions-site"')]
verdict('don : exactement les 7 usages', all(u in don for u in ['1 · BREVET', '2 · AVOCATS', '3 · DOMAINE', '4 · SITE', '5 · RECHERCHE', '6 · CONFORMITÉ', '7 · BESOIN']) and 'Interac' in don and '8 ·' not in don)
verdict('aucun « reçu fiscal » promis', 'reçu fiscal' not in txt)
verdict('aucune entité « LLC » de l’auteur', 'Propriété Intellectuelle LLC' not in txt and 'Intellectuelle LLC' not in txt)
verdict('CSV du Répertoire : empreinte conforme', H(open('assets/repertoire-maillons-propre.csv', 'rb').read()) == '3acee06288d9fc115c2fdeae7d97ce2085f9c177c7f233c49899116ac7f16bfb')
verdict('aucun script externe', not re.findall(r'<script[^>]+src=', txt))
verdict('aucun traqueur connu', all(x not in txt for x in ['gtag(', 'googletagmanager', 'matomo', 'plausible']))

print()
print('VERDICT GLOBAL :', 'MATCH — tout tient' if ok else 'ÉCART — voir ci-dessus')
sys.exit(0 if ok else 1)
