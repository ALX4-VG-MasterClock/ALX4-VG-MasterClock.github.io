# -*- coding: utf-8 -*-
"""Construction de la v63 du site — ordre d'Alex du 23 novembre 2026, 15 h 05 :
« fais la soixante deux là puis construis la soixante-trois. Qu'on va finir durant la journée. »
La v62 a été publiée et vérifiée MATCH au servi le 23 novembre 2026
(index 2 270 041 octets, SHA-256 0bce2f8df3d7adc5b25f67943b1885bd98b2c7037937cd56df38f04927d39527).
Chantier P0 seulement (fiche-construction-v63-p0-20261123.md) : accueil plat + H1 descriptif,
mini-vérificateur « casse-la toi-même », jetons RFC 3161 publiés, textes « 19 captures » corrigés,
citation C-8 devenue loi. Chambres « La simulation a un prix » et « L'ADN numérique » NON intégrées
(jugement chez Alex) ; monde du QG NON intégré (Alex indécis). Aucune publication ici."""
import hashlib, json, re, sys, csv, os, shutil
from datetime import datetime
from zoneinfo import ZoneInfo

BASE = '/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/files/site-v63-20261123'
HID = '/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/hidden_files'
def H(b): return hashlib.sha256(b).hexdigest()
def Hs(s): return hashlib.sha256(s.encode('utf-8')).hexdigest()
Z = '0' * 64
log = []
def rep(txt, ancien, nouveau, attendu, etiquette):
    n = txt.count(ancien)
    assert n == attendu, f"{etiquette}: attendu {attendu}, trouvé {n} :: {ancien[:80]!r}"
    log.append(f"OK {etiquette} ×{n}")
    return txt.replace(ancien, nouveau)

# ---------- 0. Jetons RFC 3161 publiés (fichiers réels du dossier) ----------
JETONS = [
    ("ancrage-hebdo-jeton-2026-10-18.tsr", "18 octobre 2026", "ancrage hebdomadaire"),
    ("ancrage-hebdo-jeton-2026-10-25.tsr", "25 octobre 2026", "ancrage hebdomadaire"),
    ("ancrage-hebdo-jeton-2026-11-01.tsr", "1er novembre 2026", "ancrage hebdomadaire"),
    ("ancrage-hebdo-jeton-2026-11-08.tsr", "8 novembre 2026", "ancrage hebdomadaire"),
    ("ancrage-hebdo-jeton-2026-11-15.tsr", "15 novembre 2026", "ancrage hebdomadaire"),
    ("ancrage-live-jeton-2026-11-16.tsr", "16 novembre 2026", "ancrage en direct"),
    ("ancrage-hebdo-jeton-2026-11-22.tsr", "22 novembre 2026", "ancrage hebdomadaire"),
]
os.makedirs(BASE + '/assets/jetons', exist_ok=True)
for nom, date_j, nature in JETONS:
    src = os.path.join(HID, nom)
    assert os.path.exists(src), f"jeton absent à la source : {nom}"
    dst = os.path.join(BASE, 'assets/jetons', nom)
    if not os.path.exists(dst):
        shutil.copyfile(src, dst)
    assert H(open(dst, 'rb').read()) == H(open(src, 'rb').read()), f"jeton copié non identique : {nom}"
log.append(f"OK jetons RFC 3161 publiés : {len(JETONS)} fichiers .tsr, copies octet-identiques aux originaux du dossier")

# ---------- 1. Gel de la chaîne, lu à l'instant du build ----------
chain_path = '/home/hatch/workspace/system/chaine-rumi/maillons.jsonl'
derniere = None
with open(chain_path, encoding='utf-8') as f:
    for ligne in f:
        if ligne.strip():
            derniere = json.loads(ligne)
SEQ = derniere['seq']; SCEAU_TETE = derniere['sceau']; DIGEST = derniere['digest_cumul']
MAILLONS = SEQ + 1
M_FMT = f"{MAILLONS:,}".replace(',', ' ')
maintenant = datetime.now(ZoneInfo('America/Toronto'))
GEL_TS = maintenant.strftime('%Y-%m-%dT%H:%M:%S-05:00')
MAJ_LABEL = f"23 novembre 2026, {maintenant:%H} h {maintenant:%M}"
log.append(f"GEL: seq={SEQ} maillons={MAILLONS} digest={DIGEST[:16]}… ts={GEL_TS}")

gel = {"seq": SEQ, "sceau": SCEAU_TETE, "digest_cumul": DIGEST, "ts": GEL_TS,
       "date_lecture": "2026-11-23", "maillons": MAILLONS}
with open(BASE + '/gel-montage.json', 'w', encoding='utf-8') as f:
    f.write(json.dumps(gel, ensure_ascii=False, indent=1))

ec = json.load(open(BASE + '/assets/etat-chaine.json', encoding='utf-8'))
ec['maillons'] = MAILLONS; ec['dernier_maillon'] = SEQ
ec['sceau_dernier'] = SCEAU_TETE; ec['digest_cumule'] = DIGEST
ec['mis_a_jour'] = GEL_TS
with open(BASE + '/assets/etat-chaine.json', 'w', encoding='utf-8') as f:
    f.write(json.dumps(ec, ensure_ascii=False, indent=1))
log.append("OK gel-montage.json + etat-chaine.json")

# ---------- 2. Journal des mises à jour : entrée Version 63 ----------
jpath = BASE + '/assets/journal-mises-a-jour.json'
j = json.load(open(jpath, encoding='utf-8'))
entree63 = {
 "date": "2026-11-23",
 "titre": "Version 63 — l'accueil plat, casse-la toi-même, les jetons publiés",
 "points": [
  {"texte": "L’ordre d’Alexandre, donné le 23 novembre 2026 : publier la version 62, puis construire la version 63 dans la même journée. La version 62 a été publiée le 23 novembre 2026 et revérifiée MATCH au servi (index de 2 270 041 octets) ; cette version 63 est construite le même jour, sur le chantier des priorités zéro préparé le matin même. Sa publication reste un acte séparé, sur son ordre."},
  {"texte": "L’accueil devient plat et direct : avant le Voyage, un premier écran dit en langage simple ce que ce site fait — la Loi 25 donne le droit de demander tes données, ce site montre comment, et il porte une preuve d’antériorité que n’importe qui peut recalculer. Le titre de la page et le titre principal portent désormais ces mots-là, avant toute poésie."},
  {"texte": "Le mini-vérificateur « casse-la toi-même » arrive dès le premier écran : une mini-chaîne de quatre enregistrements, leurs empreintes SHA-256 calculées dans ton navigateur même (crypto.subtle), un bouton pour modifier un enregistrement, un autre pour en supprimer un — et la vérification qui casse visiblement, maillon par maillon. Réinitialiser la refait passer. Aucune librairie externe, aucun appel réseau, rien n’est enregistré : la démo vit dans ta page, comme tout le reste du site."},
  {"texte": "Les jetons RFC 3161 eux-mêmes sont publiés : sept fichiers .tsr — les ancrages hebdomadaires des 18 et 25 octobre, 1er, 8, 15 et 22 novembre 2026, et l’ancrage en direct du 16 novembre 2026 — téléchargeables depuis le panneau Ancrage, avec leur date, pour être revérifiés chez le tiers avec OpenSSL. Jusqu’ici, le site n’affichait que le verdict « Verification: OK » ; il publie maintenant la pièce."},
  {"texte": "Les textes des archives sont alignés sur la liste canonique réelle : 23 captures à la Wayback Machine, de la version 7 à la version 61 (instantané 20261119203415, 19 novembre 2026) — les trois endroits qui disaient « 19 captures » sont corrigés, et la liste du panneau Évolution est complétée des captures des versions 55, 58, 60 et 61. La capture de la version 62 a été demandée le 23 novembre 2026 mais n’a pas été confirmée : aucune capture de la version 62 n’est affirmée dans cette version."},
  {"texte": "La bibliothèque des lois cite désormais le projet de loi C-8 pour ce qu’il est devenu : une loi — sanction royale le 15 juin 2026, Lois du Canada 2026, chapitre 9 ; la partie 1 est en vigueur depuis la sanction, la partie 2 n’est pas encore en vigueur. La note est datée et dit sa borne : le texte officiel de la loi n’est pas encore déposé dans le paquet de la bibliothèque."},
  {"texte": "Ce que cette version ne contient pas, dit au même endroit : la chambre « La simulation a un prix » et la chambre « L’ADN numérique » ne sont pas intégrées — leurs textes attendent le jugement de l’auteur ; le monde du QG n’est pas intégré non plus — l’auteur n’a pas tranché. Les digests des chambres touchées, les niveaux et la racine du cerveau sont recalculés, et le sceau de la version est rescellé à la clé."},
  {"texte": f"Les replis statiques de la chaîne portent le gel lu à la construction : {M_FMT} maillons, sommet nº {SEQ}. Le répertoire des maillons publié dans les fichiers du site est régénéré au gel du 23 novembre 2026, et le kit autonome le revérifie en entier : MATCH."}
 ]}
j['entrees'].insert(0, entree63)
j['version'] = 'v63'; j['date'] = '2026-11-23'
jb = json.dumps(j, ensure_ascii=False, indent=1).encode('utf-8')
with open(jpath, 'wb') as f: f.write(jb)
DIGEST_VERSIONS = H(jb)
log.append(f"OK journal: {len(j['entrees'])} entrées, digest versions={DIGEST_VERSIONS[:16]}…")

def esc(s):
    return (s or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
entrees = j['entrees']
atom = ['<?xml version="1.0" encoding="utf-8"?>',
        '<feed xmlns="http://www.w3.org/2005/Atom">',
        "<title>SoPHIa — Journal des mises à jour du site</title>",
        '<link href="https://alx4-vg-masterclock.github.io/"/>',
        '<link rel="self" href="https://alx4-vg-masterclock.github.io/flux-mises-a-jour.xml"/>',
        "<id>https://alx4-vg-masterclock.github.io/flux-mises-a-jour.xml</id>",
        "<updated>" + entrees[0]["date"] + "T12:00:00-05:00</updated>"]
for e in entrees[:20]:
    pts = " ".join(p.get("texte", "") for p in e.get("points", []))[:400]
    atom.append("<entry><title>" + esc(e.get("titre", "")) + "</title>"
                '<link href="https://alx4-vg-masterclock.github.io/#journal"/>'
                "<id>urn:sophia:maj:" + esc(e.get("date", "")) + ":" + esc(e.get("titre", ""))[:40] + "</id>"
                "<updated>" + esc(e.get("date", "")) + "T12:00:00-05:00</updated>"
                "<summary>" + esc(pts) + "</summary></entry>")
atom.append("</feed>")
open(BASE + '/flux-mises-a-jour.xml', 'w', encoding='utf-8').write("\n".join(atom) + "\n")
log.append("OK flux-mises-a-jour.xml régénéré")

# ---------- 3. Cerveau : chambres, racine, niveaux ----------
cpath = BASE + '/assets/cerveau.json'
man = json.load(open(cpath, encoding='utf-8'))
ANCIENNE_RACINE = man['racine_cerveau']
man['version_site'] = 'v63'; man['date'] = '2026-11-23'
ch = {c['id']: c for c in man['chambres']}
ch['chaine']['digest'] = DIGEST
ch['chaine']['derniere_croissance'] = (f"État rafraîchi à la construction de la version 63 : "
    f"{MAILLONS} maillons, sommet nº {SEQ} (23 novembre 2026). "
    "À partir de la version 59, la chambre se rafraîchit à chaque version.")
ch['versions']['digest'] = DIGEST_VERSIONS
ch['versions']['recette'] = ("SHA-256 des octets de assets/journal-mises-a-jour.json, "
    f"tel que servi — {len(j['entrees'])} entrées à la version 63.")
ch['versions']['derniere_croissance'] = ("Version 63 — l'accueil plat, casse-la toi-même, "
    "les jetons publiés, 23 novembre 2026.")
arch = ch['archives']
assert len(arch['captures']) == 23 and arch['captures'][-1] == {"version": "v61", "instantane": "20261119203415"}, "liste canonique des captures inattendue"
DIGEST_ARCHIVES = Hs('\n'.join(f"{c['version']}:{c['instantane']}" for c in arch['captures']))
assert DIGEST_ARCHIVES == arch['digest'], "digest archives déjà cohérent attendu (liste inchangée)"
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
man['racine_cerveau'] = racine; man['niveaux'] = niveaux
with open(cpath, 'w', encoding='utf-8') as f:
    f.write(json.dumps(man, ensure_ascii=False, indent=1))
log.append(f"OK cerveau: racine={racine[:16]}… archives={DIGEST_ARCHIVES[:16]}… ({len(arch['captures'])} captures, liste inchangée)")

# ---------- 4. Répertoire des maillons régénéré (propre courant) ----------
propre = [json.loads(l) for l in open('/home/hatch/workspace/system/chaine-rumi/propre/maillons-propre.jsonl', encoding='utf-8') if l.strip()]
brut = {}
with open(chain_path, encoding='utf-8') as f:
    for l in f:
        if l.strip():
            d = json.loads(l); brut[d['seq']] = d['sceau']
assert propre[-1]['seq'] == SEQ, "propre pas à la tête du gel"
with open(BASE + '/assets/repertoire-maillons-propre.csv', 'w', encoding='utf-8', newline='') as f:
    w = csv.writer(f)
    w.writerow(['seq', 'sceau_propre', 'sceau_brut', 'digest_cumul_propre', 'exception'])
    for m in propre:
        w.writerow([m['seq'], m['sceau'], brut.get(m['seq'], ''), m['digest_cumul'],
                    '3410-erratum-3420' if m['seq'] == 3410 else ''])
log.append(f"OK répertoire régénéré : {len(propre)} maillons")

# ---------- 5. index.html ----------
ipath = BASE + '/index.html'
txt = open(ipath, encoding='utf-8').read()
VIEUX_DIGEST = 'fbcb773e9ba85d271dac8f7a1ddfe551219d1c67b35e6b859ae5fe72539378c8'
VIEUX_JOURNAL = 'b393f51b84cb6c6beaf104a6f7dae2143f35d8de29a6e23a08d2ea606ab5899e'
VIEUX_ARCHIVES = '23ed04ec2e7cfbec489c771e1bd230bc1127692cf3b1eef46525ebe394261dd1'
m = re.search(r'id="sceau-version-affiche"[^>]*>([0-9a-f]{64})<', txt)
S_V62 = m.group(1)
assert S_V62 == '6c34e623493e073ca3b57961d598e9a3b5d83eb69ae9c89143eea5023ae982e1', f"canonique v62 inattendu : {S_V62}"
log.append(f"Sceau canonique v62 (précédent pour le chaînage) : {S_V62[:16]}…")

def rep_re(txt, patron, nouveau, attendu, etiquette):
    txt2, n = re.subn(patron, lambda mm: mm.expand(nouveau), txt)
    assert n == attendu, f"{etiquette}: attendu {attendu}, trouvé {n}"
    log.append(f"OK {etiquette} ×{n}")
    return txt2
txt = rep_re(txt, r'(data-chaine="maillons"[^>]*>)4 381(<)', r'\g<1>' + M_FMT + r'\g<2>', 13, 'replis maillons 4381')
txt = rep_re(txt, r'(data-chaine="dernier"[^>]*>)#4380(<)', r'\g<1>#' + str(SEQ) + r'\g<2>', 4, 'replis dernier 4380')
txt = rep_re(txt, r'(data-chaine="digest"[^>]*>)' + VIEUX_DIGEST + r'(<)', r'\g<1>' + DIGEST + r'\g<2>', 2, 'replis digest gel v62')
txt = rep_re(txt, r'(data-chaine="maj"[^>]*>)19 novembre 2026, 21 h 23(<)', r'\g<1>' + MAJ_LABEL + r'\g<2>', 1, 'repli maj')

txt = rep(txt, '<strong>4 381 maillons</strong> — au 19 novembre 2026 (état publié du site).',
          f'<strong>{M_FMT} maillons</strong> — au 23 novembre 2026 (état publié du site).', 1, 'prose liste chiffres')
txt = rep(txt, 'Le compte a grandi depuis : <strong>4 381 maillons</strong> au gel du dossier, le 19 novembre 2026.',
          f'Le compte a grandi depuis : <strong>{M_FMT} maillons</strong> au gel du dossier, le 23 novembre 2026.', 1, 'prose compte grandi')
txt = rep(txt, 'compte porté à <strong>4 381 maillons</strong> au gel du 19 novembre 2026.',
          f'compte porté à <strong>{M_FMT} maillons</strong> au gel du 23 novembre 2026.', 1, 'prose compte porté')
txt = rep(txt, 'le compte est porté à 4 381 maillons au gel du dossier, le 19 novembre 2026.',
          f'le compte est porté à {M_FMT} maillons au gel du dossier, le 23 novembre 2026.', 1, 'prose tableau')
txt = rep(txt, 'Site en version 62, le 19 novembre 2026 ; l’état de la chaîne montré ici est celui du gel publié le 19 novembre 2026 (version 62)',
          'Site en version 63, le 23 novembre 2026 ; l’état de la chaîne montré ici est celui du gel publié le 23 novembre 2026 (version 63)', 1, 'cc-note FR')
txt = rep(txt, 'Site at version 62, on November 19, 2026; the chain state shown here is the one from the public freeze of November 19, 2026 (version 62)',
          'Site at version 63, on November 23, 2026; the chain state shown here is the one from the public freeze of November 23, 2026 (version 63)', 1, 'cc-note EN')

def bloc_chambre(txt, cid):
    i = txt.find(f'data-chambre="{cid}"')
    assert i >= 0, f'chambre {cid} absente'
    j = txt.find('data-chambre="', i + 10)
    return i, (j if j >= 0 else i + 6000)
def rep_dans_bloc(txt, cid, ancien, nouveau, etiquette):
    i, j = bloc_chambre(txt, cid)
    bloc = txt[i:j]
    assert bloc.count(ancien) == 1, f"{etiquette}: {bloc.count(ancien)} dans le bloc {cid}"
    log.append(f"OK {etiquette} ×1")
    return txt[:i] + bloc.replace(ancien, nouveau) + txt[j:]
txt = rep_dans_bloc(txt, 'chaine', 'État rafraîchi à la construction de la version 62 ; la page relit le fichier d’état en direct.',
                    'État rafraîchi à la construction de la version 63 ; la page relit le fichier d’état en direct.', 'grille chaine croissance')
txt = rep_dans_bloc(txt, 'chaine', VIEUX_DIGEST[:16] + '…', DIGEST[:16] + '…', 'grille chaine digest affiche')
txt = rep_dans_bloc(txt, 'chaine', VIEUX_DIGEST, DIGEST, 'grille chaine digest copie')
txt = rep_dans_bloc(txt, 'versions', VIEUX_JOURNAL[:16] + '…', DIGEST_VERSIONS[:16] + '…', 'grille versions digest affiche')
txt = rep_dans_bloc(txt, 'versions', VIEUX_JOURNAL, DIGEST_VERSIONS, 'grille versions digest copie')
txt = rep_dans_bloc(txt, 'versions', 'Version 62 — les pages compagnes, être trouvé, la distinction en quatre, 19 novembre 2026.',
                    'Version 63 — l’accueil plat, casse-la toi-même, les jetons publiés, 23 novembre 2026.', 'grille versions croissance')
txt = rep_dans_bloc(txt, 'archives', VIEUX_ARCHIVES[:16] + '…', DIGEST_ARCHIVES[:16] + '…', 'grille archives digest affiche (inchangé, liste inchangée)')
txt = rep_dans_bloc(txt, 'archives', VIEUX_ARCHIVES, DIGEST_ARCHIVES, 'grille archives digest copie (inchangé)')
txt = rep(txt, '<strong>Sceau de la jonction — chambre chaîne</strong></p><code>' + VIEUX_DIGEST + '</code>',
          '<strong>Sceau de la jonction — chambre chaîne</strong></p><code>' + DIGEST + '</code>', 1, 'jonction chambre chaine')
assert txt.count(VIEUX_DIGEST) == 0, 'vieux digest du gel encore présent'

# 5a. Frise des versions : tv-item de la v62 (publiée le 23 nov. ; capture NON confirmée)
ancre_tv = '20261119203415</span></a>, inscrite au registre des archives.</p></div>'
tv62 = ('\n<div class="tv-item"><h4>Version 62 — « Les pages compagnes, être trouvé, la distinction en quatre »</h4>'
 '<p class="petite">Publiée le <strong>23 novembre 2026</strong>. Capture Wayback : demandée le 23 novembre 2026, '
 '<strong>non confirmée</strong> à la construction de la version 63 — aucune capture de la version 62 n’est affirmée ici ; '
 'elle entrera au registre des archives quand un tiers l’aura tenue et datée.</p></div>')
txt = rep(txt, ancre_tv, ancre_tv + tv62, 1, 'tv-item v62 (sans capture affirmée)')

# 5b. Textes « 19 captures » → 23 captures (liste canonique, v61 incluse)
txt = rep(txt, 'La liste canonique est celle de la chambre Archives du cerveau du site — 19 captures</strong>',
          'La liste canonique est celle de la chambre Archives du cerveau du site — 23 captures</strong>', 1, 'captures ancrage compte')
txt = rep(txt, 'v54 (7 novembre 2026, 19 h 42). Les trous sont nommés, pas maquillés',
          'v54 (7 novembre 2026, 19 h 42) ; v55 (7 novembre 2026, 21 h 28) ; v58 (8 novembre 2026, 01 h 04) ; v60 (10 novembre 2026, 09 h 24) ; v61 (19 novembre 2026, 15 h 34). Les trous sont nommés, pas maquillés', 1, 'captures ancrage énumération complétée')
txt = rep(txt, 'Captures existantes : 19 captures au registre des archives, de la version 7 à la version 54. La plus récente : la version 54, capturée le 8 novembre 2026 à 00 h 42 min 53 s UTC (<a href="https://web.archive.org/web/20261108004253/https://alx4-vg-masterclock.github.io/">capture v54</a>) — sceau canonique de la version 54 : <span class="mono">a6a98a2a406a15af48cf0a1b539e9bb86a356efe2daa20553ade41c756e64d32d</span>.',
          'Captures existantes : 23 captures au registre des archives, de la version 7 à la version 61. La plus récente : la version 61, capturée le 19 novembre 2026 à 20 h 34 min 15 s UTC (<a href="https://web.archive.org/web/20261119203415/https://alx4-vg-masterclock.github.io/">capture v61</a>) — sceau canonique de la version 61 : <span class="mono">6453bee466e00a816a7222b556abe54d94a85a063fe47d8ce5a68204c151f43b</span>.', 1, 'captures cellule état')
txt = rep(txt, 'la chambre Archives du cerveau du site (19 captures) :',
          'la chambre Archives du cerveau du site (23 captures) :', 1, 'captures évolution compte')
ancre_liste = '<li>v54 — 7 novembre 2026, 19 h 42 — <a href="https://web.archive.org/web/20261108004253/https://alx4-vg-masterclock.github.io/" target="_blank" rel="noopener">20261108004253</a></li></ul>'
liste_new = ('<li>v54 — 7 novembre 2026, 19 h 42 — <a href="https://web.archive.org/web/20261108004253/https://alx4-vg-masterclock.github.io/" target="_blank" rel="noopener">20261108004253</a></li>'
 '<li>v55 — 7 novembre 2026, 21 h 28 — <a href="https://web.archive.org/web/20261108022828/https://alx4-vg-masterclock.github.io/" target="_blank" rel="noopener">20261108022828</a></li>'
 '<li>v58 — 8 novembre 2026, 01 h 04 — <a href="https://web.archive.org/web/20261108060410/https://alx4-vg-masterclock.github.io/" target="_blank" rel="noopener">20261108060410</a></li>'
 '<li>v60 — 10 novembre 2026, 09 h 24 — <a href="https://web.archive.org/web/20261110142422/https://alx4-vg-masterclock.github.io/" target="_blank" rel="noopener">20261110142422</a></li>'
 '<li>v61 — 19 novembre 2026, 15 h 34 — <a href="https://web.archive.org/web/20261119203415/https://alx4-vg-masterclock.github.io/" target="_blank" rel="noopener">20261119203415</a></li></ul>')
_i = txt.find('id="liste-captures-evolution"')
assert _i >= 0
_seg = txt[_i:_i + 8000]
assert _seg.count(ancre_liste) == 1, "ancre liste évolution non unique dans son segment"
txt = txt[:_i] + _seg.replace(ancre_liste, liste_new) + txt[_i + 8000:]
log.append('OK captures évolution liste complétée (v55, v58, v60, v61) ×1')
ancre_liste2 = ancre_liste + '\n    <p class="petite">Cette liste est remplie à l\'exécution depuis la chambre Archives'
assert txt.count(ancre_liste2) == 1, "seconde liste des captures (repli statique) introuvable"
txt = txt.replace(ancre_liste2, liste_new + '\n    <p class="petite">Cette liste est remplie à l\'exécution depuis la chambre Archives')
log.append('OK captures seconde liste (repli statique, couche sceaux) complétée ×1')
assert '19 captures' not in txt, '« 19 captures » encore présent'

# 5c. Bibliothèque des lois : C-8 devenu loi (note datée, borne dite)
ancre_biblio = '<p>Dix-neuf textes officiels, déposés dans ce paquet même (dossier <span class="mono">assets/lois/</span>)'
note_c8 = ('<p><strong>Mise à jour du 23 novembre 2026 — le projet de loi C-8 est devenu une loi.</strong> '
 'Le projet de loi C-8 (cybersécurité ; modification de la Loi sur les télécommunications et édiction de la Loi sur la protection des systèmes essentiels) '
 'a reçu la sanction royale le 15 juin 2026 : c’est désormais la loi citée <strong>Lois du Canada 2026, chapitre 9 (L.C. 2026, ch. 9)</strong>. '
 'Sa partie 1 (télécommunications) est en vigueur depuis la sanction ; sa partie 2 n’est pas encore en vigueur. '
 'Là où le dossier et ses lectures citaient « le projet de loi C-8 », il faut désormais lire la loi — partie 1 en vigueur, partie 2 édictée mais non en vigueur. '
 'Borne : le texte officiel de cette loi n’est pas encore déposé dans le paquet de cette bibliothèque (dossier <span class="mono">assets/lois/</span>) ; '
 'cette note corrige la citation, elle n’ajoute pas un texte non déposé.</p>\n    ')
txt = rep(txt, ancre_biblio, note_c8 + ancre_biblio, 1, 'bibliothèque : note C-8 devenu loi')

# 5d. Panneau Ancrage : les jetons RFC 3161 eux-mêmes, liés avec leurs dates
ancre_jetons = 'Les jetons sont gardés au dossier et ont été vérifiés contre le certificat de l’autorité.</p>'
items_jetons = ''.join(
    f'<li><a href="assets/jetons/{nom}" download>{nom}</a> — {nature}, {date_j}.</li>' for nom, date_j, nature in JETONS)
bloc_jetons = (ancre_jetons + '\n      <p><strong>Les jetons eux-mêmes, publiés avec la version 63 (23 novembre 2026) :</strong> '
 'jusqu’ici, ce panneau n’affichait que le verdict des vérifications ; les pièces sont maintenant téléchargeables, '
 'pour être revérifiées chez le tiers (OpenSSL : <span class="mono">openssl ts -verify</span>), sans passer par ce site.</p>'
 f'\n      <ul>{items_jetons}</ul>')
txt = rep(txt, ancre_jetons, bloc_jetons, 1, 'ancrage : jetons .tsr liés')

# 5e. Titre de la page (descriptif, avant toute poésie)
txt = rep(txt, '<title>AUDIT UNISSON — Preuve d\'Antériorité V-G | SoPHIa</title>',
          '<title>Tes données et la Loi 25 — la preuve d’antériorité que tu peux recalculer | SoPHIa</title>', 1, 'title descriptif')
txt = rep(txt, '<meta property="og:title" content="AUDIT UNISSON — Preuve d\'Antériorité V-G">',
          '<meta property="og:title" content="Tes données et la Loi 25 — la preuve d’antériorité que tu peux recalculer | SoPHIa">', 1, 'og:title descriptif')

# 5f. Écran d'accueil plat + mini-vérificateur, AVANT le Voyage ; H1 du Voyage rétrogradé
txt = rep(txt, '<h1>Déjà à toi</h1>', '<h2>Déjà à toi</h2>', 1, 'H1 du Voyage rétrogradé en H2')
ACCUEIL_PLAT = """<section id="accueil-plat" aria-label="Ce que ce site fait, en langage simple">
  <p class="etiquette" data-en="First screen — in plain language, before the Voyage">Premier écran — en langage simple, avant le Voyage</p>
  <h1 data-en="Your data, Law 25, and a proof of anteriority you can recompute yourself">Tes données, la Loi 25, et une preuve d’antériorité que tu peux recalculer</h1>
  <p data-en="In Quebec, Law 25 gives you the right to ask a company or a platform for your data: what it holds about you, where it came from, who it was passed to. The right exists; the means to exercise it are often missing. This site is that missing means: it shows, step by step, how to ask, what to check, and how to keep the proof of what you did.">Au Québec, la <strong>Loi 25</strong> te donne le droit de demander à une entreprise ou à une plateforme
  <strong>tes données</strong> : ce qu’elle détient sur toi, d’où ça vient, à qui c’est passé. Le droit existe ;
  les moyens de l’exercer manquent souvent. Ce site est ce moyen manquant : il montre, geste par geste,
  comment demander, quoi vérifier, et comment garder la <strong>preuve</strong> de ce que tu as fait.</p>
  <p data-en="And it applies its own lesson to itself: every answer from this site's agent is written into a chain of SHA-256 fingerprints — a proof of anteriority — that anyone can recompute, with no account, no database, no permission to ask. This site holds no database: there is nothing to leak.">Et il applique sa propre leçon à lui-même : chaque réponse de l’agente de ce site est inscrite dans une chaîne
  d’empreintes SHA-256 — une <strong>preuve d’antériorité</strong> — que n’importe qui peut recalculer, sans compte,
  sans base de données, sans demander la permission. Ce site ne détient aucune base de données : il n’y a rien à fuiter.</p>
  <div id="mini-verificateur" aria-label="Mini-vérificateur — casse-la toi-même">
    <h2 data-en="Break it yourself — the mini-verifier">Casse-la toi-même — le mini-vérificateur</h2>
    <p data-en="Here is a mini-chain of four records, like this site's chain, only small. Each record carries its SHA-256 fingerprint, computed in your own browser (crypto.subtle) from the previous fingerprint and its text: seal = SHA-256(previous seal + text). Edit a record, or delete one: the check breaks, and it shows where. Reset it: it passes again.">Voici une mini-chaîne de quatre enregistrements, comme celle de ce site, en petit. Chaque enregistrement porte
    son empreinte SHA-256, calculée <strong>dans ton navigateur</strong> (crypto.subtle) à partir de l’empreinte du
    précédent et de son texte : <span class="mono">sceau = SHA-256(sceau précédent + texte)</span>.
    Modifie un enregistrement, ou supprimes-en un : la vérification casse, et elle montre où. Réinitialise : elle repasse.</p>
    <ol id="mv-liste"></ol>
    <p id="mv-verdict" role="status">Vérification en cours…</p>
    <p>
      <button type="button" id="mv-modifier" data-en="Edit record no. 2">Modifier l’enregistrement nº 2</button>
      <button type="button" id="mv-supprimer" data-en="Delete record no. 3">Supprimer l’enregistrement nº 3</button>
      <button type="button" id="mv-reinitialiser" data-en="Reset the mini-chain">Réinitialiser la mini-chaîne</button>
    </p>
    <p class="petite" data-en="Demonstration only: everything is computed on your side, no network call, nothing is stored or sent. This site's real chain is checked in the Verify panel and with the standalone kit.">Démonstration seulement : tout se calcule chez toi, aucun appel réseau, rien n’est enregistré ni envoyé.
    La vraie chaîne de ce site se vérifie au panneau Vérifier et avec le kit autonome.</p>
  </div>
  <p data-en="When you are ready, the Voyage begins below: the same thing, told in images, station by station.">Quand tu es prêt, le Voyage commence plus bas : c’est la même chose, racontée en images, station par station.</p>
</section>
<script>
(function(){
  "use strict";
  var liste=document.getElementById('mv-liste'), verdict=document.getElementById('mv-verdict');
  if(!liste||!verdict||!(window.crypto&&crypto.subtle)){ if(verdict){verdict.textContent='Ton navigateur ne permet pas le calcul local des empreintes (crypto.subtle) : la démonstration ne peut pas tourner ici — la vérification complète reste possible avec le kit autonome.';} return; }
  var TEXTES=['Ouverture du registre — Sainte-Martine, Québec.','Première demande de données envoyée, Loi 25 à l’appui.','Réponse reçue et versée au dossier, sans rien réécrire.','Somme des précédents : chaque pas s’ajoute, aucun ne s’efface.'];
  var etat=[];
  function sha(txt){ return crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)).then(function(b){
    return Array.prototype.map.call(new Uint8Array(b), function(x){ return ('0'+x.toString(16)).slice(-2); }).join(''); }); }
  function construire(){
    etat=[]; var prev='GENESE-MINI-CHAINE', chaine=Promise.resolve();
    TEXTES.forEach(function(t,i){ chaine=chaine.then(function(){ return sha(prev+t).then(function(s){
      etat.push({n:i+1, texte:t, prev:prev, sceau:s}); prev=s; }); }); });
    return chaine;
  }
  function rendre(casses){
    liste.innerHTML='';
    etat.forEach(function(e,i){
      var li=document.createElement('li');
      var casse=casses && casses.indexOf(i)>=0;
      li.innerHTML='<strong>Enregistrement nº '+e.n+'</strong> — '+e.texte.replace(/</g,'&lt;')+
        '<br><span class="mono">sceau : '+e.sceau+'</span>'+(casse?' <strong>← BRISURE : ce sceau ne se recalcule plus</strong>':'');
      liste.appendChild(li);
    });
  }
  function verifier(){
    var prev='GENESE-MINI-CHAINE', casses=[], chaine=Promise.resolve();
    etat.forEach(function(e,i){ chaine=chaine.then(function(){ return sha(prev+e.texte).then(function(s){
      if(s!==e.sceau||e.prev!==prev){ casses.push(i); } prev=e.sceau; }); }); });
    return chaine.then(function(){
      rendre(casses);
      if(casses.length===0){ verdict.textContent='MATCH — la mini-chaîne se recalcule en entier : aucun enregistrement n’a bougé.'; }
      else{ verdict.textContent='BRISURE — la vérification casse à l’enregistrement nº '+(casses[0]+1)+' : son sceau ne correspond plus à la somme de ce qui précède. C’est exactement ce qu’une altération laisse comme trace.'; }
    });
  }
  function maj(){ verifier(); }
  document.getElementById('mv-modifier').addEventListener('click', function(){
    if(etat[1]){ etat[1].texte='Première demande de données envoyée, Loi 25 à l’appui. (texte modifié après coup)'; maj(); } });
  document.getElementById('mv-supprimer').addEventListener('click', function(){
    if(etat.length>3){ etat.splice(2,1); maj(); } });
  document.getElementById('mv-reinitialiser').addEventListener('click', function(){ construire().then(maj); });
  construire().then(maj);
})();
</script>
"""
ancre_voyage = '<main id="voyage">'
assert txt.count(ancre_voyage) == 1
txt = rep(txt, ancre_voyage, ACCUEIL_PLAT + ancre_voyage, 1, 'accueil plat + mini-vérificateur insérés avant le Voyage')

# 5g. Étiquettes des sceaux + précédent + racine affichée
txt = rep(txt, 'Sceau canonique de la version affichée — v62 (la version courante de cette page)',
          'Sceau canonique de la version affichée — v63 (la version courante de cette page)', 1, 'étiquette canonique')
txt = rep(txt, 'Sceau chaîné de la version — v62, chaîné sur la v61',
          'Sceau chaîné de la version — v63, chaîné sur la v62', 1, 'étiquette chaîné')
txt = rep(txt, 'Sceau canonique de la version précédente (la v61) :',
          'Sceau canonique de la version précédente (la v62) :', 1, 'étiquette précédent')
S_V61 = '6453bee466e00a816a7222b556abe54d94a85a063fe47d8ce5a68204c151f43b'
txt = rep(txt, '<span class="mono" id="sceau-chaine-precedent">' + S_V61 + '</span>',
          '<span class="mono" id="sceau-chaine-precedent">' + S_V62 + '</span>', 1, 'slot précédent = canonique v62')
txt = rep(txt, ANCIENNE_RACINE, racine, 6, 'racine affichée')

# ---------- 6. Rescellement (recette publique, même qu'en v62) ----------
def slot_zero(t, id_):
    t2, n = re.subn(r'(id="' + id_ + r'"[^>]*>)[0-9a-f]{64}(<)', lambda mm: mm.group(1) + Z + mm.group(2), t, count=1)
    assert n == 1, f'slot_zero {id_}: {n}'
    return t2
def slot_set(t, id_, val):
    t2, n = re.subn(r'(id="' + id_ + r'"[^>]*>)[0-9a-f]{64}(<)', lambda mm: mm.group(1) + val + mm.group(2), t, count=1)
    assert n == 1, f'slot_set {id_}: {n}'
    return t2
E = Hs(slot_zero(slot_zero(txt, 'sceau-version-affiche'), 'sceau-chaine-affiche'))
C_NEW = Hs(S_V62 + E)
txt = slot_set(txt, 'sceau-chaine-affiche', C_NEW)
S_NEW = Hs(slot_zero(txt, 'sceau-version-affiche'))
txt = slot_set(txt, 'sceau-version-affiche', S_NEW)
assert Hs(txt.replace(S_NEW, Z)) == S_NEW, 'point fixe non satisfait'
assert Hs(txt.replace(S_NEW, Z).replace(C_NEW, Z)) == E, 'empreinte incohérente'
assert Hs(S_V62 + E) == C_NEW, 'sceau chaîné incohérent'
assert txt.count(S_NEW) == 1 and txt.count(C_NEW) == 1, 'unicité S/C'
with open(ipath, 'w', encoding='utf-8') as f: f.write(txt)
log.append(f"OK index rescellé: E={E[:16]}… C={C_NEW[:16]}… S={S_NEW[:16]}…")

# ---------- 7. sw.js : cache renommé ----------
swpath = BASE + '/sw.js'
sw = open(swpath, encoding='utf-8').read()
assert "var CACHE = 'sophia-site-v62';" in sw
sw = sw.replace("var CACHE = 'sophia-site-v62';", "var CACHE = 'sophia-site-v63';", 1)
with open(swpath, 'w', encoding='utf-8') as f: f.write(sw)
log.append("OK sw.js : cache sophia-site-v63")

# ---------- 8. llms.txt : entrée Version 63 en tête des versions ----------
lpath = BASE + '/llms.txt'
llms = open(lpath, encoding='utf-8').read()
entree_llms = (f"Version 63 — l’accueil plat, casse-la toi-même, les jetons publiés (23 novembre 2026) : "
  "sur l’ordre de l’auteur (publier la 62, puis construire la 63 dans la même journée ; la 62 a été publiée le 23 novembre 2026 et revérifiée MATCH au servi), "
  "la version ouvre par un écran d’accueil plat — un titre principal qui nomme tes données, la Loi 25 et la preuve d’antériorité, avant le Voyage — ; "
  "le mini-vérificateur « casse-la toi-même » y tient dès le premier écran : une mini-chaîne de quatre enregistrements, empreintes SHA-256 calculées dans le navigateur (crypto.subtle), boutons pour modifier ou supprimer un enregistrement, vérification qui casse visiblement et se réinitialise — aucune librairie, aucun réseau, rien d’enregistré ; "
  "les jetons RFC 3161 eux-mêmes sont publiés en fichiers téléchargeables (sept .tsr : ancrages hebdomadaires des 18 et 25 octobre, 1er, 8, 15 et 22 novembre 2026, ancrage en direct du 16 novembre 2026), liés depuis le panneau Ancrage avec leurs dates ; "
  "les textes des archives sont alignés sur la liste canonique — 23 captures Wayback, de la v7 à la v61 (instantané 20261119203415) — et la liste du panneau Évolution est complétée (v55, v58, v60, v61) ; la capture de la version 62, demandée le 23 novembre 2026, n’est pas confirmée et n’est affirmée nulle part ; "
  "la bibliothèque des lois porte une note datée : le projet de loi C-8 est devenu la loi L.C. 2026, ch. 9 (sanction royale le 15 juin 2026 ; partie 1 en vigueur, partie 2 pas encore) ; "
  "les chambres « La simulation a un prix » et « L’ADN numérique » ne sont pas intégrées (jugement de l’auteur en attente), ni le monde du QG (non tranché) ; "
  f"les replis de la chaîne portent le gel du 23 novembre 2026 : {M_FMT} maillons, sommet nº {SEQ}.")
mm = re.search(r'^Version 62 — ', llms, re.M)
assert mm, 'entrée Version 62 introuvable dans llms.txt'
llms = llms[:mm.start()] + entree_llms + '\n\n' + llms[mm.start():]
with open(lpath, 'w', encoding='utf-8') as f: f.write(llms)
log.append('OK llms.txt (entrée Version 63)')

print('\n'.join(log))
print('=== CONSTRUCTION V63 TERMINÉE ===')
print(f"gel: {MAILLONS} maillons, sommet {SEQ}, digest {DIGEST}")
print(f"sceau canonique v63: {S_NEW}")
print(f"sceau chaîné v63: {C_NEW}")
print(f"empreinte contenu: {E}")
print(f"racine cerveau: {racine}")
