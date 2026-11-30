#!/usr/bin/env python3
# Vérification indépendante du paquet v59 — mime le recalcul fait dans le
# navigateur du visiteur (bloc « Trois foyers, un sceau ») et les recettes
# publiques écrites dans la page. Aucune valeur n'est reprise de la
# construction : tout est relu dans les fichiers finaux.
import re, json, hashlib, sys

Z = '0' * 64
def H(b): return hashlib.sha256(b).hexdigest()
def Hs(s): return hashlib.sha256(s.encode('utf-8')).hexdigest()

txt = open('index.html', encoding='utf-8').read()
ok = True
def verdict(nom, cond, detail=''):
    global ok
    print(('MATCH ' if cond else 'ÉCART ') + nom + ((' — ' + detail) if detail else ''))
    ok = ok and cond

def slot(id_):
    m = re.search(r'id="' + id_ + r'"[^>]*>([0-9a-f]{64})<', txt)
    return m.group(1) if m else None

S = slot('sceau-version-affiche')
C = slot('sceau-chaine-affiche')
PREV = slot('sceau-chaine-precedent')
print('sceau canonique v59  :', S)
print('sceau chaîné v59     :', C)
print('précédent (v58)      :', PREV)

# 1) Point fixe canonique — exactement la recette du navigateur :
#    txt.split(SCEAU).join(ZEROS), SHA-256 == SCEAU
canon = txt.replace(S, Z)
verdict('sceau canonique (point fixe)', Hs(canon) == S, Hs(canon))

# 2) Empreinte du contenu : les deux emplacements remplacés par des zéros
e_txt = txt.replace(S, Z).replace(C, Z)
E = Hs(e_txt)
print('empreinte du contenu :', E)

# 3) Sceau chaîné : SHA-256(précédent + empreinte) == chaîné affiché
verdict('sceau chaîné', Hs(PREV + E) == C, Hs(PREV + E))
verdict('précédent = sceau canonique v58', PREV == '6b5ddb3e1610fb3b6b469c34c582f92f8a72e924b658ee7898854cb718180ea1')

# 4) Cerveau : racine recalculée depuis les digests des chambres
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

# 5) Chambre Versions = SHA-256 des octets du journal ; 53 entrées
jb = open('assets/journal-mises-a-jour.json', 'rb').read()
j = json.loads(jb)
ch = {c['id']: c for c in man['chambres']}
verdict('chambre Versions (octets du journal)', H(jb) == ch['versions']['digest'], H(jb))
verdict('journal à 53 entrées', len(j['entrees']) == 53, str(len(j['entrees'])))
verdict('entrée de tête = Version 59', j['entrees'][0]['titre'].startswith('Version 59'))

# 6) Chambre Chaîne = état courant de la chaîne de SoPHIa (gel de construction)
gel = json.load(open('gel-montage.json', encoding='utf-8'))
ec = json.load(open('assets/etat-chaine.json', encoding='utf-8'))
verdict('chambre Chaîne = digest du gel', ch['chaine']['digest'] == gel['digest_cumul'], gel['digest_cumul'])
verdict('etat-chaine cohérent avec le gel', ec['digest_cumule'] == gel['digest_cumul'] and ec['dernier_maillon'] == gel['seq'] and ec['maillons'] == gel['maillons'])
print('état chaîne porté :', gel['maillons'], 'maillons, sommet #' + str(gel['seq']))

# 7) SW incrémenté
sw = open('sw.js', encoding='utf-8').read()
verdict('SW = sophia-site-v47', "sophia-site-v47" in sw)

# 8) Garde-fous de contenu
verdict('aucune mention de co-développement', 'co-dévelop' not in txt.lower().replace('co-développement avec un agent ia', ''))
verdict('nom complet de l’auteur présent', 'Alexandre Vautour Gagnon' in txt)
verdict('distinction sceau/vérité écrite', 'ne prouve pas qu’un dit est vrai' in txt or 'ne prouve pas, seul, que ce qui est dit est vrai' in txt)

print()
print('VERDICT GLOBAL :', 'MATCH — tout tient' if ok else 'ÉCART — voir ci-dessus')
sys.exit(0 if ok else 1)
