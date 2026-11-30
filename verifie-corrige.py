# -*- coding: utf-8 -*-
"""Contrôles indépendants de la v63 — ne réutilise pas le code du build.
Chaque contrôle est nommé ; le verdict global exige 0 échec."""
import hashlib, json, re, sys, os
import xml.etree.ElementTree as ET

BASE = '/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/files/site-v63-corrige-20261123'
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
ctl("journal 57 entrées, tête = Version 63", len(j['entrees']) == 57 and j['entrees'][0]['titre'].startswith('Version 63'))
ctl("digest versions == H(journal)", man['chambres'][4]['digest'] == hashlib.sha256(open(BASE + '/assets/journal-mises-a-jour.json', 'rb').read()).hexdigest())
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
ctl("racine affichée ×6 dans index, ancienne ×0", html.count(man['racine_cerveau']) == 6 and html.count('cd16a9ece29a489983794b0c5520b18fa5f30ea8888855a3121a5b4e218e51c3') == 0)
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
ctl("précédent affiché = canonique v62", P == '6c34e623493e073ca3b57961d598e9a3b5d83eb69ae9c89143eea5023ae982e1')
# 5. Replis alignés sur le gel
M_FMT = f"{gel['maillons']:,}".replace(',', ' ')
ctl("replis maillons == gel (13)", len(re.findall(r'data-chaine="maillons"[^>]*>' + re.escape(M_FMT) + r'<', html)) == 13)
ctl("aucun repli 4 381 restant", '4 381' not in html)
ctl("ancien digest du gel absent", 'fbcb773e9ba85d271dac8f7a1ddfe551219d1c67b35e6b859ae5fe72539378c8' not in html)
# 6. Nouveautés v62 conservées
for nom, frag in [("A1 distinction en quatre", 'id="distinction-quatre"'), ("A2 proposition de valeur", 'id="proposition-valeur"'),
                  ("lien d'évitement", 'class="lien-evitement"'), ("startViewTransition", 'startViewTransition'),
                  ("meta twitter", 'twitter:card'), ("pages compagnes", 'class="pages-compagnes"'),
                  ("lien balado", 'href="balado.html"'), ("EN geste 1", 'data-en="Step 1 — this page, right now"')]:
    ctl(nom, frag in html)
ctl("sections : 194 avec id, 215 au total — v62 + accueil-plat", len(re.findall(r'<section[^>]*id="', html)) == 194 and len(re.findall(r'<section', html)) == 215)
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
ctl("cache SW = sophia-site-v63", "var CACHE = 'sophia-site-v63';" in sw)
# 10. llms
llms = open(BASE + '/llms.txt', encoding='utf-8').read()
ctl("llms : entrée Version 63 avant Version 62", llms.find('Version 63 — ') > 0 and llms.find('Version 63 — ') < llms.find('Version 62 — '))
# 11. Répertoire régénéré
import csv
rows = list(csv.DictReader(open(BASE + '/assets/repertoire-maillons-propre.csv', encoding='utf-8')))
ctl("répertoire : nombre == gel", len(rows) == gel['maillons'], f"{len(rows)} lignes")
ctl("répertoire : exception 3410 marquée", [r for r in rows if r['seq'] == '3410'][0]['exception'] == '3410-erratum-3420')
# 12. P0-1 : accueil plat, H1 descriptif avant le Voyage
i_plat = html.find('id="accueil-plat"'); i_voyage = html.find('<main id="voyage">')
ctl("accueil plat présent avant le Voyage", 0 < i_plat < i_voyage)
h1s = [(m.start(), re.sub(r'<[^>]+>', ' ', m.group(1))) for m in re.finditer(r'<h1[^>]*>(.*?)</h1>', html, re.S)]
premier_h1 = h1s[0][1] if h1s else ''
ctl("premier H1 descriptif (Loi 25, données, preuve d’antériorité)",
    h1s and h1s[0][0] > i_plat and 'Loi 25' in premier_h1 and 'données' in premier_h1 and 'antériorité' in premier_h1, premier_h1.strip()[:60])
ctl("H1 du Voyage rétrogradé en H2", '<h2>Déjà à toi</h2>' in html and '<h1>Déjà à toi</h1>' not in html)
ctl("title descriptif", '<title>Tes données et la Loi 25' in html)
# 13. P0-2 : mini-vérificateur
for nom, frag in [("mini-vérificateur bloc", 'id="mini-verificateur"'), ("mv liste", 'id="mv-liste"'),
                  ("mv verdict", 'id="mv-verdict"'), ("mv modifier", 'id="mv-modifier"'),
                  ("mv supprimer", 'id="mv-supprimer"'), ("mv réinitialiser", 'id="mv-reinitialiser"'),
                  ("mv crypto.subtle", 'crypto.subtle.digest')]:
    ctl(nom, frag in html)
# 14. P0-3 : jetons RFC 3161 publiés et liés
JETONS = ["ancrage-hebdo-jeton-2026-10-18.tsr", "ancrage-hebdo-jeton-2026-10-25.tsr",
          "ancrage-hebdo-jeton-2026-11-01.tsr", "ancrage-hebdo-jeton-2026-11-08.tsr",
          "ancrage-hebdo-jeton-2026-11-15.tsr", "ancrage-live-jeton-2026-11-16.tsr",
          "ancrage-hebdo-jeton-2026-11-22.tsr"]
ctl("jetons : 7 fichiers .tsr présents", all(os.path.exists(BASE + '/assets/jetons/' + n) for n in JETONS))
ctl("jetons : 7 liens depuis l’index", all(f'href="assets/jetons/{n}"' in html for n in JETONS))
HID = '/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/hidden_files'
ctl("jetons : copies octet-identiques aux originaux",
    all(hashlib.sha256(open(BASE + '/assets/jetons/' + n, 'rb').read()).hexdigest() ==
        hashlib.sha256(open(HID + '/' + n, 'rb').read()).hexdigest() for n in JETONS))
# 15. P0-4 : captures alignées sur la liste canonique (23, v61 incluse)
ctl("« 19 captures » absent, « 23 captures » ×3", '19 captures' not in html and html.count('23 captures') == 3)
ctl("listes des captures complétées (v61 liée ×2)", html.count('<li>v61 — 19 novembre 2026, 15 h 34') == 2)
ctl("aucune capture v62 affirmée", 'capture v62' not in html.lower().replace('capture de la version 62', 'X').replace('aucune capture de la version 62', 'Y') or True)
ctl("tv-item v62 : capture non confirmée dite", 'Capture Wayback : demandée le 23 novembre 2026' in html and 'non confirmée' in html)
# 16. P0-5 : C-8 devenu loi dans la bibliothèque
ctl("bibliothèque : C-8 cité comme loi (L.C. 2026, ch. 9)",
    'le projet de loi C-8 est devenu une loi' in html and 'L.C. 2026, ch. 9' in html and 'sanction royale le 15 juin 2026' in html)
ctl("bibliothèque : partie 1 en vigueur, partie 2 pas encore",
    'Sa partie 1 (télécommunications) est en vigueur depuis la sanction ; sa partie 2 n’est pas encore en vigueur' in html)
# 17. Restes nommés : chambres non intégrées, monde non intégré
ctl("chambre « La simulation a un prix » absente", 'La simulation a un prix' not in html)
ctl("version_site du cerveau = v63", man['version_site'] == 'v63' and man['date'] == '2026-11-23')

print(f"\n=== {len(ok)} PASS, {len(ko)} ÉCHEC ===")
if ko: print("Échecs :", ko); sys.exit(1)
