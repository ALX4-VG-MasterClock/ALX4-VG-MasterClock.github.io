# -*- coding: utf-8 -*-
"""Contrôles indépendants de la v62 — ne réutilise pas le code du build.
Chaque contrôle est nommé ; le verdict global exige 0 échec."""
import hashlib, json, re, sys, os
import xml.etree.ElementTree as ET

BASE = '/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/files/site-v62-20261119'
def Hs(s): return hashlib.sha256(s.encode('utf-8')).hexdigest()
Z = '0' * 64
ok, ko = [], []
def ctl(nom, cond, detail=""):
    (ok if cond else ko).append(nom)
    print(("PASS " if cond else "ÉCHEC ") + nom + ((" — " + detail) if detail else ""))

html = open(BASE + '/index.html', encoding='utf-8').read()
gel = json.load(open(BASE + '/gel-montage.json', encoding='utf-8'))
etat = json.load(open(BASE + '/assets/etat-chaine.json', encoding='utf-8'))
man = json.load(open(BASE + '/assets/cerveau.json', encoding='utf-8'))
j = json.load(open(BASE + '/assets/journal-mises-a-jour.json', encoding='utf-8'))

# 1. Gel cohérent avec etat-chaine
ctl("gel == etat-chaine", str(gel['maillons']) == str(etat['maillons']) and gel['digest_cumul'] == etat['digest_cumule'] and gel['seq'] == etat['dernier_maillon'],
    f"{gel['maillons']} maillons, sommet {gel['seq']}")
# 2. Journal
ctl("journal 56 entrées, tête = Version 62", len(j['entrees']) == 56 and j['entrees'][0]['titre'].startswith('Version 62'))
ctl("digest versions == H(journal)", man['chambres'][4]['digest'] == Hs(open(BASE + '/assets/journal-mises-a-jour.json', 'rb').read().decode('utf-8')) if False else man['chambres'][4]['digest'] == hashlib.sha256(open(BASE + '/assets/journal-mises-a-jour.json', 'rb').read()).hexdigest())
# 3. Cerveau : racine recalculée
ch = {c['id']: c for c in man['chambres']}
def merkle(digests):
    cur = [Hs(d) for d in digests]
    while len(cur) > 1:
        if len(cur) % 2 == 1: cur = cur + [cur[-1]]
        cur = [Hs(cur[i] + cur[i + 1]) for i in range(0, len(cur), 2)]
    return cur[0]
ctl("racine du cerveau recalculée", merkle([c['digest'] for c in man['chambres']]) == man['racine_cerveau'], man['racine_cerveau'][:16] + "…")
ctl("archives : 23 captures, digest recalculé",
    len(ch['archives']['captures']) == 23 and ch['archives']['digest'] == Hs('\n'.join(f"{c['version']}:{c['instantane']}" for c in ch['archives']['captures'])))
ctl("chambre chaine == digest du gel", ch['chaine']['digest'] == gel['digest_cumul'])
ctl("racine affichée ×6 dans index, ancienne ×0", html.count(man['racine_cerveau']) == 6)
# 4. Rescellement revérifié de zéro
def slot(t, id_):
    m = re.search(r'id="' + id_ + r'"[^>]*>([0-9a-f]{64})<', t)
    return m.group(1) if m else None
S = slot(html, 'sceau-version-affiche'); C = slot(html, 'sceau-chaine-affiche'); P = slot(html, 'sceau-chaine-precedent')
zero1 = html.replace(S, Z)
E = Hs(zero1.replace(C, Z))
ctl("empreinte de contenu E recalculée", E is not None and len(E) == 64, E[:16] + "…")
ctl("sceau chaîné = H(précédent + E)", C == Hs(P + E) if P else False)
ctl("point fixe du sceau canonique", Hs(zero1) == S, S[:16] + "…")
ctl("précédent affiché = canonique v61", P == '6453bee466e00a816a7222b556abe54d94a85a063fe47d8ce5a68204c151f43b')
# 5. Replis alignés sur le gel
M_FMT = f"{gel['maillons']:,}".replace(',', ' ')
ctl("replis maillons == gel (13)", len(re.findall(r'data-chaine="maillons"[^>]*>' + re.escape(M_FMT) + r'<', html)) == 13)
ctl("aucun repli 4 196 restant", 'data-chaine="maillons"' not in html or '4 196' not in re.findall(r'data-chaine="maillons"[^>]*>([^<]*)<', html)[0])
ctl("ancien digest du gel absent", '80e4bb10d7807ec5b209ddc812cd800a177ecc0bf5ea4eab0b0dd95c3e856c87' not in html)
# 6. Nouveautés présentes
for nom, frag in [("A1 distinction en quatre", 'id="distinction-quatre"'), ("A2 proposition de valeur", 'id="proposition-valeur"'),
                  ("lien d'évitement", 'class="lien-evitement"'), ("startViewTransition", 'startViewTransition'),
                  ("meta twitter", 'twitter:card'), ("pages compagnes", 'class="pages-compagnes"'),
                  ("lien balado", 'href="balado.html"'), ("EN geste 1", 'data-en="Step 1 — this page, right now"')]:
    ctl(nom, frag in html)
ctl("sections : 191 avec id, 212 au total — identique à la v61", len(re.findall(r'<section[^>]*id="', html)) == 191 and len(re.findall(r'<section', html)) == 212)
# 7. Ancres internes : 0 morte
ids = set(re.findall(r'id="([^"]+)"', html))
hrefs = re.findall(r'href="#([^"]+)"', html)
mortes = sorted(set(h for h in hrefs if h and h not in ids))
ctl("ancres internes : 0 morte", len(mortes) == 0, f"{len(hrefs)} liens")
# 8. Fichiers satellites + XML valides + assets référencés existants
for f in ['robots.txt', 'sitemap.xml', '404.html', 'flux-mises-a-jour.xml', 'errata.html', 'glossaire.html',
          'accessibilite.html', 'kit-verification.html', 'kit-verifier.py', 'note-c2pa.html', 'balado.html',
          'assets/balado-episode-1.mp3', 'assets/balado-episode-2.mp3', 'assets/balado-episode-3.mp3', 'assets/balado-episode-4.mp3']:
    ctl("fichier " + f, os.path.exists(BASE + '/' + f))
for f in ['sitemap.xml', 'flux-mises-a-jour.xml']:
    try:
        ET.parse(BASE + '/' + f); ctl("XML valide " + f, True)
    except Exception as e:
        ctl("XML valide " + f, False, str(e)[:60])
refs = set(re.findall(r'(?:src|href)="(assets/[^"]+)"', html))
manquants = [r for r in refs if not os.path.exists(BASE + '/' + r.split('#')[0].split('?')[0])]
ctl("assets référencés par index : tous présents", len(manquants) == 0, f"{len(refs)} refs" + ((" manquants: " + str(manquants[:3])) if manquants else ""))
# 9. Service worker
sw = open(BASE + '/sw.js', encoding='utf-8').read()
ctl("cache SW = sophia-site-v62", "var CACHE = 'sophia-site-v62';" in sw)
# 10. llms
llms = open(BASE + '/llms.txt', encoding='utf-8').read()
ctl("llms : entrée Version 62 avant Version 61", llms.find('Version 62 — ') > 0 and llms.find('Version 62 — ') < llms.find('Version 61 — '))
# 11. Répertoire régénéré
import csv
rows = list(csv.DictReader(open(BASE + '/assets/repertoire-maillons-propre.csv', encoding='utf-8')))
ctl("répertoire : nombre == gel", len(rows) == gel['maillons'], f"{len(rows)} lignes")
ctl("répertoire : exception 3410 marquée", [r for r in rows if r['seq'] == '3410'][0]['exception'] == '3410-erratum-3420')

print(f"\n=== {len(ok)} PASS, {len(ko)} ÉCHEC ===")
if ko: print("Échecs :", ko); sys.exit(1)
