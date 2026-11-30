# -*- coding: utf-8 -*-
"""Vérification au code de la v61 — miroir de verifie-v60.py, adapté.
Recette publique du site : point fixe canonique, sceau chaîné sur le
sceau CANONIQUE de la version précédente (la v61 sur la v60)."""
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
print('sceau canonique v61  :', S)
print('sceau chaîné v61     :', C)
print('précédent (v60)      :', PREV)

canon = txt.replace(S, Z)
verdict('sceau canonique (point fixe)', Hs(canon) == S, Hs(canon))
e_txt = txt.replace(S, Z).replace(C, Z)
E = Hs(e_txt)
print('empreinte du contenu :', E)
verdict('sceau chaîné', Hs(PREV + E) == C, Hs(PREV + E))
verdict('précédent = sceau canonique v60', PREV == 'e64b47ef5cace6ee0ca570eb5412d7acd3f17db29588421dac5692635b7c9bfc')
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
verdict('cerveau version_site = v61', man['version_site'] == 'v61')

jb = open('assets/journal-mises-a-jour.json', 'rb').read()
j = json.loads(jb)
ch = {c['id']: c for c in man['chambres']}
verdict('chambre Versions (octets du journal)', H(jb) == ch['versions']['digest'], H(jb))
verdict('journal à 55 entrées', len(j['entrees']) == 55, str(len(j['entrees'])))
verdict('entrée de tête = Version 61', j['entrees'][0]['titre'].startswith('Version 61'))

gel = json.load(open('gel-montage.json', encoding='utf-8'))
ec = json.load(open('assets/etat-chaine.json', encoding='utf-8'))
verdict('chambre Chaîne = digest du gel', ch['chaine']['digest'] == gel['digest_cumul'], gel['digest_cumul'])
verdict('etat-chaine cohérent avec le gel', ec['digest_cumule'] == gel['digest_cumul'] and ec['dernier_maillon'] == gel['seq'] and ec['maillons'] == gel['maillons'])
print('état chaîne porté :', gel['maillons'], 'maillons, sommet #' + str(gel['seq']))

# Chambre Archives : digest recalculé depuis la liste canonique
arch = ch['archives']
dig_arch = Hs('\n'.join(f"{c['version']}:{c['instantane']}" for c in arch['captures']))
verdict('chambre Archives (digest recalculé, 22 captures)', dig_arch == arch['digest'] and len(arch['captures']) == 22, dig_arch)
verdict('captures rattrapées présentes (HTML)', all(x in txt for x in ['20261108022828', '20261108060410', '20261110142422']))

sw = open('sw.js', encoding='utf-8').read()
verdict('SW = sophia-site-v49', "sophia-site-v49" in sw)

# Garde-fous de contenu (hérités)
verdict('aucune mention de co-développement', 'co-dévelop' not in txt.lower().replace('co-développement avec un agent ia', ''))
verdict('nom complet de l’auteur présent', 'Alexandre Vautour Gagnon' in txt)
verdict('distinction sceau/vérité écrite', 'ne prouve pas qu’un dit est vrai' in txt or 'ne prouve pas, seul, que ce qui est dit est vrai' in txt)

# Garde-fous v60 (hérités, toujours en vigueur)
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

# Garde-fous v61
verdict('ancrage 15 nov : sceau maître @4114 + catalogue + triplet',
        all(x in txt for x in ['4baa3783ce096b92974e3576f3c6b0904aee6496ac127309f41e948fd2dd0717',
                               'fafa36351585e962417a41dda2acf52fad836f4cd227d917192568864142fa21',
                               'b031d3efa594ee6c33cc47238cbd7863996283a29ee04765d1bed2a8c74f1613']))
verdict('ancrage 15 nov : RFC 3161 série 0x0A0C0B0A', '0x0A0C0B0A' in txt)
verdict('ancrage 15 nov : passe du 8 nov confirmée Bitcoin', all(x in txt for x in ['975121', '975123', '975126', '975143']))
verdict('ancrage spécial 16 nov : empreinte + tête @4180',
        all(x in txt for x in ['d6ef1b5284f14632fd0a06eb503a7aa7ea43d87885b7761c61b5b646488100cd',
                               'ad67ca003d8feadbf9ffac5279ef5ca3d1f8ffd75a075ba1817b95c2485e86a9',
                               '1e94bfc485b4a4ace1493b579b0a0eb5af4f9fa8be96fa158e1b2addf43f9ad3']))
verdict('ancrage spécial 16 nov : RFC 3161 série 0x0A12B4BC', '0x0A12B4BC' in txt)
verdict('replis alignés : plus de 2 862 / #2861 / vieux digest',
        '2 862' not in txt and '#2861' not in txt and 'd6df75b5872e986f8b769d822255db9dd297f7ed7f899ccdd5cb7b33b05f53c5' not in txt)
verdict('replis alignés : plus de repli 2 366 / #2365',
        not re.search(r'data-chaine="(maillons|dernier)"[^>]*>(2 366|#2365)<', txt))
verdict('pouls : forme réfutée absente',
        'Un pouls de 5 secondes la revérifie en continu' not in txt and 'se revérifie au complet, en continu' not in txt
        and 'toutes les cinq secondes, le battement la revérifie au complet' not in txt)
verdict('pouls : forme corrigée présente', 'revérifiée en entier à chaque passage de travail' in txt and 'script de pouls, en début de nuit' in txt)
verdict('ORCID : affichage revérifié le 16 novembre 2026', 'telles que vérifiées le 16 novembre 2026' in txt)
verdict('ORCID : bio bilingue portée', 'Version française' in txt[txt.find('id="orc-bio"'):txt.find('id="orc-bio"') + 4200])
verdict('cc-note à la version 61', 'Site en version 61, le 16 novembre 2026' in txt)
llms = open('llms.txt', encoding='utf-8').read()
verdict('llms.txt : entrée Version 61 en tête du récit', llms.find('Version 61 —') >= 0 and llms.find('Version 61 —') < llms.find('Version 60 —'))
verdict('llms.txt : en-tête au titre arrêté', 'ingénieur' not in llms.split('Version 60 —')[0].replace('ingénieurs', ''))

verdict('aucun artefact \\g< dans la page', '\\g<' not in txt and '\\g' not in txt.replace('\\g<', ''))
verdict('blocs data-chaine bien formés', all(x in txt for x in ['data-chaine="maillons"']))
import re as _re
verdict('spans data-chaine fermés proprement', not _re.search(r'data-chaine="(maillons|dernier|digest|maj)"[^>]*>[^<]*\\', txt))

verdict('JS : lecture du champ digest_cumule alignée', not re.search(r'e\.digest_cumul(?!e)', txt) and txt.count('e.digest_cumule') >= 2)
verdict('etat-chaine : mis_a_jour en datetime complet', 'T' in ec['mis_a_jour'], ec['mis_a_jour'])

print()
print('VERDICT GLOBAL :', 'MATCH — tout tient' if ok else 'ÉCART — voir ci-dessus')
sys.exit(0 if ok else 1)
