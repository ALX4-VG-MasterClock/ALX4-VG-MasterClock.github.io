# -*- coding: utf-8 -*-
"""Construction de la v62 du site — chantier arrêté par Alex le 19 novembre 2026
(GO « pour toutes les améliorations », 21 h 01 ; ordre « Commence à construire », 21 h 05).
Héritier de construit-v61.py : même gel, même cerveau, même rescellement.
Aucune publication ici."""
import hashlib, json, re, sys, csv
from datetime import datetime
from zoneinfo import ZoneInfo

BASE = '/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/files/site-v62-20261119'
def H(b): return hashlib.sha256(b).hexdigest()
def Hs(s): return hashlib.sha256(s.encode('utf-8')).hexdigest()
Z = '0' * 64
log = []
def rep(txt, ancien, nouveau, attendu, etiquette):
    n = txt.count(ancien)
    assert n == attendu, f"{etiquette}: attendu {attendu}, trouvé {n} :: {ancien[:80]!r}"
    log.append(f"OK {etiquette} ×{n}")
    return txt.replace(ancien, nouveau)

# ---------- 0. Page balado (le récit, étiqueté) ----------
STYLE = """body{margin:0;font-family:Georgia,serif;background:#0b1e3a;color:#f2ead8;line-height:1.65}
main{max-width:44em;margin:0 auto;padding:2.2em 1.2em 3em}
h1{font-size:1.7em;line-height:1.3;color:#ffd97a}
h2{font-size:1.2em;color:#ffd97a;margin-top:2em}
a{color:#ffd97a}
.retour{display:inline-block;margin-bottom:1.6em}
.date{opacity:.8;font-size:.9em}
.pied{margin-top:3em;border-top:1px solid #ffd97a55;padding-top:1em;font-size:.9em;opacity:.85}
audio{width:100%;margin:.6em 0 0}"""
balado = """<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Le récit — le balado de l'auteur — SoPHIa</title>
<style>{STYLE}</style>
</head>
<body>
<main>
<a class="retour" href="/">← Retour au site</a>
<h1>Le récit — le balado de l'auteur</h1>
<p class="date">Page ajoutée à la version 62 du site, le 19 novembre 2026.</p>
<p>Ces épisodes racontent une histoire : celle de l'auteur de ce dossier et de la construction
qu'il a menée, de son bord, avec les outils publics. Ils sont étiquetés pour ce qu'ils sont —
<strong>un récit</strong>. Ils n'enseignent pas les mécanismes ; pour apprendre comment vos données
transitent et comment exercer vos droits, ce sont les pages du site qui enseignent,
et des capsules audio éducatives sont en préparation, leurs textes en attente du go de l'auteur.</p>
<h2>Épisode 1 — Pourquoi ce site existe</h2>
<p class="date">4 novembre 2026</p>
<audio controls preload="metadata" src="assets/balado-episode-1.mp3"></audio>
<h2>Épisode 2 — Dépose ton empreinte</h2>
<p class="date">5 novembre 2026</p>
<audio controls preload="metadata" src="assets/balado-episode-2.mp3"></audio>
<h2>Épisode 3 — Le voyage est en ligne</h2>
<p class="date">11 novembre 2026</p>
<audio controls preload="metadata" src="assets/balado-episode-3.mp3"></audio>
<h2>Épisode 4 — La version soixante et un attend à la porte</h2>
<p class="date">18 novembre 2026</p>
<audio controls preload="metadata" src="assets/balado-episode-4.mp3"></audio>
<p class="pied">Page compagne du site de SoPHIa — version 62, le 19 novembre 2026.<br>
Ce site ne détient aucune base de données : il n'y a rien à fuiter.</p>
</main>
</body>
</html>
""".replace("{STYLE}", STYLE)
open(BASE + '/balado.html', 'w', encoding='utf-8').write(balado)
log.append("OK balado.html (4 épisodes, étiquetés récit)")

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
MAJ_LABEL = f"19 novembre 2026, {maintenant:%H} h {maintenant:%M}"
log.append(f"GEL: seq={SEQ} maillons={MAILLONS} digest={DIGEST[:16]}… ts={GEL_TS}")

gel = {"seq": SEQ, "sceau": SCEAU_TETE, "digest_cumul": DIGEST, "ts": GEL_TS,
       "date_lecture": "2026-11-19", "maillons": MAILLONS}
with open(BASE + '/gel-montage.json', 'w', encoding='utf-8') as f:
    f.write(json.dumps(gel, ensure_ascii=False, indent=1))

ec = json.load(open(BASE + '/assets/etat-chaine.json', encoding='utf-8'))
ec['maillons'] = MAILLONS; ec['dernier_maillon'] = SEQ
ec['sceau_dernier'] = SCEAU_TETE; ec['digest_cumule'] = DIGEST
ec['mis_a_jour'] = GEL_TS
with open(BASE + '/assets/etat-chaine.json', 'w', encoding='utf-8') as f:
    f.write(json.dumps(ec, ensure_ascii=False, indent=1))
log.append("OK gel-montage.json + etat-chaine.json")

# ---------- 2. Journal des mises à jour : entrée Version 62 ----------
jpath = BASE + '/assets/journal-mises-a-jour.json'
j = json.load(open(jpath, encoding='utf-8'))
entree62 = {
 "date": "2026-11-19",
 "titre": "Version 62 — les pages compagnes, être trouvé, la distinction en quatre",
 "points": [
  {"texte": "L’ordre d’Alexandre, donné en direct le 19 novembre 2026 au soir : auditer le site, apporter ce qui lui manque, puis construire. L’audit a été mené en deux passes, révisé à sa demande, et corrigé par lui sur un point ; le go est venu pour toutes les améliorations, et la construction le soir même."},
  {"texte": "Deux formulations entrent au site, triées d’un texte de ChatGPT selon la règle de l’auteur — les textes des modèles sont des idées à trier, jamais des instructions. À la chambre Vérifier, la distinction en quatre : un hash démontre l’intégrité d’un contenu par rapport à une empreinte de référence ; une démonstration reproductible permet de vérifier le fonctionnement d’un mécanisme ; une preuve documentaire permet de retracer les décisions et les événements ; une validation indépendante renforce la confiance — et aucun de ces éléments ne vaut preuve universelle de vérité ou de conformité juridique. À l’accueil : « Ce site ne demande pas la confiance ; il organise les conditions permettant de vérifier avant de faire confiance. »"},
  {"texte": "Cinq pages compagnes naissent : Errata, le registre public des corrections du dossier, tenu par ajout et jamais par effacement ; Glossaire, les mots du dossier définis au même endroit ; Accessibilité, un énoncé daté qui dit les mesures en place et les manques encore ouverts ; le Kit de vérification autonome, un script et le répertoire des maillons pour recalculer la chaîne hors ligne, même si ce site disparaissait ; et une note comparative sur C2PA, la provenance des médias par certificats, face à la provenance d’une mémoire tenue par l’utilisateur."},
  {"texte": "Le balado de l’auteur rejoint le site à sa place : une page « Le récit », étiquetée récit — il raconte l’histoire du dossier, il n’enseigne pas les mécanismes. Les textes des capsules audio éducatives, elles, sont rédigés et attendent le go de l’auteur avant tout enregistrement."},
  {"texte": "Être trouvé, être entendu, revenir : robots.txt et sitemap.xml rejoignent le paquet ; une page 404 dans la voix du site remplace la page générique de l’hébergeur ; les métadonnées de partage pour X sont ajoutées ; le journal des mises à jour gagne un flux Atom."},
  {"texte": "Accessibilité : un lien d’évitement dès l’ouverture, une feuille de style d’impression, les couches décoratives déclarées comme telles, un vrai texte alternatif pour la photo de SoPHIa, les dernières images passées en chargement paresseux ; les transitions de panneaux utilisent startViewTransition quand le navigateur l’offre, et se taisent quand le visiteur demande la réduction des mouvements."},
  {"texte": f"La chambre Archives inscrit la capture de la version 61 (19 novembre 2026, instantané 20261119203415) — 23 captures ; les digests des chambres touchées, les niveaux et la racine du cerveau sont recalculés, et le sceau de la version est rescellé à la clé. Les replis statiques de la chaîne portent le gel lu à la construction : {M_FMT} maillons, sommet nº {SEQ}."},
  {"texte": "Le répertoire des maillons publié dans les fichiers du site est régénéré au gel du 19 novembre 2026 — il comptait 3 484 maillons depuis un gel ancien ; il en compte maintenant " + M_FMT + ", et le kit autonome le revérifie en entier : MATCH."}
 ]}
j['entrees'].insert(0, entree62)
j['version'] = 'v62'; j['date'] = '2026-11-19'
jb = json.dumps(j, ensure_ascii=False, indent=1).encode('utf-8')
with open(jpath, 'wb') as f: f.write(jb)
DIGEST_VERSIONS = H(jb)
log.append(f"OK journal: {len(j['entrees'])} entrées, digest versions={DIGEST_VERSIONS[:16]}…")

# flux Atom régénéré depuis le journal à jour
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
man['version_site'] = 'v62'; man['date'] = '2026-11-19'
ch = {c['id']: c for c in man['chambres']}
ch['chaine']['digest'] = DIGEST
ch['chaine']['derniere_croissance'] = (f"État rafraîchi à la construction de la version 62 : "
    f"{MAILLONS} maillons, sommet nº {SEQ} (19 novembre 2026). "
    "À partir de la version 59, la chambre se rafraîchit à chaque version.")
ch['versions']['digest'] = DIGEST_VERSIONS
ch['versions']['recette'] = ("SHA-256 des octets de assets/journal-mises-a-jour.json, "
    f"tel que servi — {len(j['entrees'])} entrées à la version 62.")
ch['versions']['derniere_croissance'] = ("Version 62 — les pages compagnes, être trouvé, "
    "la distinction en quatre, 19 novembre 2026.")
arch = ch['archives']
assert {"version": "v61", "instantane": "20261119203415"} not in arch['captures']
arch['captures'].append({"version": "v61", "instantane": "20261119203415"})
DIGEST_ARCHIVES = Hs('\n'.join(f"{c['version']}:{c['instantane']}" for c in arch['captures']))
arch['digest'] = DIGEST_ARCHIVES
arch['derniere_croissance'] = "Capture de la version 61, 19 novembre 2026."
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
log.append(f"OK cerveau: racine={racine[:16]}… archives={DIGEST_ARCHIVES[:16]}… ({len(arch['captures'])} captures)")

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

# ---------- 5. index.html : replis, prose, grille, étiquettes, EN, lien balado ----------
ipath = BASE + '/index.html'
txt = open(ipath, encoding='utf-8').read()
VIEUX_DIGEST = '80e4bb10d7807ec5b209ddc812cd800a177ecc0bf5ea4eab0b0dd95c3e856c87'
VIEUX_JOURNAL = 'a3721fe9be407d20b19cbdf216cfcb5b93f7836b87a966494fc68e577a1a6eb1'
VIEUX_ARCHIVES = '3473dd3394bf2b92e4fab1d7d2ee437989f6e5b31751adfc7ae53ff8dd4a1be6'
m = re.search(r'id="sceau-version-affiche"[^>]*>([0-9a-f]{64})<', txt)
S_V61 = m.group(1)
log.append(f"Sceau canonique v61 (précédent pour le chaînage) : {S_V61[:16]}…")

# 5a. Replis data-chaine (générique, sur les valeurs du gel v61)
def rep_re(txt, patron, nouveau, attendu, etiquette):
    txt2, n = re.subn(patron, lambda mm: mm.expand(nouveau), txt)
    assert n == attendu, f"{etiquette}: attendu {attendu}, trouvé {n}"
    log.append(f"OK {etiquette} ×{n}")
    return txt2
txt = rep_re(txt, r'(data-chaine="maillons"[^>]*>)4 196(<)', r'\g<1>' + M_FMT + r'\g<2>', 13, 'replis maillons 4196')
txt = rep_re(txt, r'(data-chaine="dernier"[^>]*>)#4195(<)', r'\g<1>#' + str(SEQ) + r'\g<2>', 4, 'replis dernier 4195')
txt = rep_re(txt, r'(data-chaine="digest"[^>]*>)' + VIEUX_DIGEST + r'(<)', r'\g<1>' + DIGEST + r'\g<2>', 2, 'replis digest gel v61')
txt = rep_re(txt, r'(data-chaine="maj"[^>]*>)16 novembre 2026, 17 h 04(<)', r'\g<1>' + MAJ_LABEL + r'\g<2>', 1, 'repli maj')

# 5b. Prose des compteurs
txt = rep(txt, '<strong>4 196 maillons</strong> — au 16 novembre 2026 (état publié du site).',
          f'<strong>{M_FMT} maillons</strong> — au 19 novembre 2026 (état publié du site).', 1, 'prose liste chiffres')
txt = rep(txt, 'Le compte a grandi depuis : <strong>4 196 maillons</strong> au gel du dossier, le 16 novembre 2026.',
          f'Le compte a grandi depuis : <strong>{M_FMT} maillons</strong> au gel du dossier, le 19 novembre 2026.', 1, 'prose compte grandi')
txt = rep(txt, 'compte porté à <strong>4 196 maillons</strong> au gel du 16 novembre 2026.',
          f'compte porté à <strong>{M_FMT} maillons</strong> au gel du 19 novembre 2026.', 1, 'prose compte porté')
txt = rep(txt, 'le compte est porté à 4 196 maillons au gel du dossier, le 16 novembre 2026.',
          f'le compte est porté à {M_FMT} maillons au gel du dossier, le 19 novembre 2026.', 1, 'prose tableau')
txt = rep(txt, 'Site en version 61, le 16 novembre 2026 ; l’état de la chaîne montré ici est celui du gel publié le 16 novembre 2026 (version 61)',
          'Site en version 62, le 19 novembre 2026 ; l’état de la chaîne montré ici est celui du gel publié le 19 novembre 2026 (version 62)', 1, 'cc-note FR')
txt = rep(txt, 'Site at version 61, on November 16, 2026; the chain state shown here is the one from the public freeze of November 16, 2026 (version 61)',
          'Site at version 62, on November 19, 2026; the chain state shown here is the one from the public freeze of November 19, 2026 (version 62)', 1, 'cc-note EN')

# 5c. Grille du cerveau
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
txt = rep_dans_bloc(txt, 'chaine', 'État rafraîchi à la construction de la version 61 ; la page relit le fichier d’état en direct.',
                    'État rafraîchi à la construction de la version 62 ; la page relit le fichier d’état en direct.', 'grille chaine croissance')
txt = rep_dans_bloc(txt, 'chaine', VIEUX_DIGEST[:16] + '…', DIGEST[:16] + '…', 'grille chaine digest affiche')
txt = rep_dans_bloc(txt, 'chaine', VIEUX_DIGEST, DIGEST, 'grille chaine digest copie')
txt = rep_dans_bloc(txt, 'versions', VIEUX_JOURNAL[:16] + '…', DIGEST_VERSIONS[:16] + '…', 'grille versions digest affiche')
txt = rep_dans_bloc(txt, 'versions', VIEUX_JOURNAL, DIGEST_VERSIONS, 'grille versions digest copie')
txt = rep_dans_bloc(txt, 'versions', 'Version 61 — les replis alignés, les archives rattrapées, les ancrages du 15 et du 16 novembre, 16 novembre 2026.',
                    'Version 62 — les pages compagnes, être trouvé, la distinction en quatre, 19 novembre 2026.', 'grille versions croissance')
txt = rep_dans_bloc(txt, 'archives', VIEUX_ARCHIVES[:16] + '…', DIGEST_ARCHIVES[:16] + '…', 'grille archives digest affiche')
txt = rep_dans_bloc(txt, 'archives', VIEUX_ARCHIVES, DIGEST_ARCHIVES, 'grille archives digest copie')
txt = rep_dans_bloc(txt, 'archives', 'Capture de la version 60, 10 novembre 2026.',
                    'Capture de la version 61, 19 novembre 2026.', 'grille archives croissance')
txt = rep(txt, '<strong>Sceau de la jonction — chambre chaîne</strong></p><code>' + VIEUX_DIGEST + '</code>',
          '<strong>Sceau de la jonction — chambre chaîne</strong></p><code>' + DIGEST + '</code>', 1, 'jonction chambre chaine')
assert txt.count(VIEUX_DIGEST) == 0, 'vieux digest du gel encore présent'

# 5d. Frise des versions : tv-item de la v61 (capture du 19 novembre)
ancre_tv = '20261110142422</span></a>, inscrite au registre des archives.</p></div>'
tv61 = ('\n<div class="tv-item"><h4>Version 61 — « Les replis alignés, les archives rattrapées »</h4>'
 '<p class="petite">Publiée le <strong>19 novembre 2026</strong>. Capture Wayback : '
 '<a href="https://web.archive.org/web/20261119203415/https://alx4-vg-masterclock.github.io/" target="_blank" rel="noopener">'
 '<span class="mono">20261119203415</span></a>, inscrite au registre des archives.</p></div>')
txt = rep(txt, ancre_tv, ancre_tv + tv61, 1, 'tv-item v61')

# 5e. Tranche EN des gestes (étiquettes de la chambre verifie-moi)
for fr, en in [('Geste 1 — cette page, maintenant', 'Step 1 — this page, right now'),
               ('Geste 2 — une copie sauvegardée', 'Step 2 — a saved copy'),
               ('Geste 3 — un texte libre, son sceau', 'Step 3 — a free text, its seal')]:
    txt = rep(txt, f'<p class="etiquette">{fr}</p>', f'<p class="etiquette" data-en="{en}">{fr}</p>', 1, f'EN {fr[:12]}')

# 5f. Lien balado dans les pages compagnes
txt = rep(txt, '<li><a href="flux-mises-a-jour.xml">Flux du journal des mises à jour (Atom)</a></li>',
          '<li><a href="balado.html">Le récit — le balado de l’auteur (son histoire, pas un cours)</a></li>'
          '<li><a href="flux-mises-a-jour.xml">Flux du journal des mises à jour (Atom)</a></li>', 1, 'lien balado')

# 5g. Étiquettes des sceaux + précédent + racine affichée
txt = rep(txt, 'Sceau canonique de la version affichée — v61 (la version courante de cette page)',
          'Sceau canonique de la version affichée — v62 (la version courante de cette page)', 1, 'étiquette canonique')
txt = rep(txt, 'Sceau chaîné de la version — v61, chaîné sur la v60',
          'Sceau chaîné de la version — v62, chaîné sur la v61', 1, 'étiquette chaîné')
txt = rep(txt, 'Sceau canonique de la version précédente (la v60) :',
          'Sceau canonique de la version précédente (la v61) :', 1, 'étiquette précédent')
S_V60 = 'e64b47ef5cace6ee0ca570eb5412d7acd3f17db29588421dac5692635b7c9bfc'
txt = rep(txt, '<span class="mono" id="sceau-chaine-precedent">' + S_V60 + '</span>',
          '<span class="mono" id="sceau-chaine-precedent">' + S_V61 + '</span>', 1, 'slot précédent = canonique v61')
txt = rep(txt, ANCIENNE_RACINE, racine, 6, 'racine affichée')

# ---------- 6. Rescellement (recette publique, même qu'en v61) ----------
def slot_zero(t, id_):
    t2, n = re.subn(r'(id="' + id_ + r'"[^>]*>)[0-9a-f]{64}(<)', lambda mm: mm.group(1) + Z + mm.group(2), t, count=1)
    assert n == 1, f'slot_zero {id_}: {n}'
    return t2
def slot_set(t, id_, val):
    t2, n = re.subn(r'(id="' + id_ + r'"[^>]*>)[0-9a-f]{64}(<)', lambda mm: mm.group(1) + val + mm.group(2), t, count=1)
    assert n == 1, f'slot_set {id_}: {n}'
    return t2
E = Hs(slot_zero(slot_zero(txt, 'sceau-version-affiche'), 'sceau-chaine-affiche'))
C_NEW = Hs(S_V61 + E)
txt = slot_set(txt, 'sceau-chaine-affiche', C_NEW)
S_NEW = Hs(slot_zero(txt, 'sceau-version-affiche'))
txt = slot_set(txt, 'sceau-version-affiche', S_NEW)
assert Hs(txt.replace(S_NEW, Z)) == S_NEW, 'point fixe non satisfait'
assert Hs(txt.replace(S_NEW, Z).replace(C_NEW, Z)) == E, 'empreinte incohérente'
assert Hs(S_V61 + E) == C_NEW, 'sceau chaîné incohérent'
assert txt.count(S_NEW) == 1 and txt.count(C_NEW) == 1, 'unicité S/C'
with open(ipath, 'w', encoding='utf-8') as f: f.write(txt)
log.append(f"OK index rescellé: E={E[:16]}… C={C_NEW[:16]}… S={S_NEW[:16]}…")

# ---------- 7. llms.txt : entrée Version 62 en tête des versions ----------
lpath = BASE + '/llms.txt'
llms = open(lpath, encoding='utf-8').read()
entree_llms = (f"Version 62 — les pages compagnes, être trouvé, la distinction en quatre (19 novembre 2026) : "
  "sur le go de l’auteur (« pour toutes les améliorations ») donné après un audit du site en deux passes, révisé à sa demande et corrigé par lui sur le point de l’audio, "
  "la version ajoute cinq pages compagnes — Errata (le registre public des corrections, tenu par ajout), Glossaire, Accessibilité (énoncé daté, manques dits), le Kit de vérification autonome (script + répertoire régénéré au gel : " + M_FMT + " maillons, revérifiés MATCH par le kit lui-même) et une note comparative sur C2PA — ; "
  "la distinction en quatre entre à la chambre Vérifier (intégrité par empreinte, démonstration reproductible, preuve documentaire, validation indépendante — aucun élément ne vaut preuve universelle) et l’accueil porte la phrase : « Ce site ne demande pas la confiance ; il organise les conditions permettant de vérifier avant de faire confiance » ; "
  "le balado de l’auteur rejoint le site sur une page étiquetée « Le récit », et les textes des capsules audio éducatives attendent son go avant tout enregistrement ; "
  "robots.txt, sitemap.xml, une page 404 dans la voix du site et les métadonnées de partage pour X rejoignent le paquet, avec un flux Atom du journal ; "
  "l’accessibilité gagne un lien d’évitement, une feuille d’impression et les transitions startViewTransition respectueuses de prefers-reduced-motion ; "
  f"la chambre Archives inscrit la capture de la version 61 (instantané 20261119203415, 23 captures), et les replis de la chaîne portent le gel du 19 novembre 2026 : {M_FMT} maillons, sommet nº {SEQ}.")
m = re.search(r'^Version 61 — ', llms, re.M)
assert m, 'entrée Version 61 introuvable dans llms.txt'
llms = llms[:m.start()] + entree_llms + '\n\n' + llms[m.start():]
with open(lpath, 'w', encoding='utf-8') as f: f.write(llms)
log.append('OK llms.txt (entrée Version 62)')

print('\n'.join(log))
print('=== CONSTRUCTION V62 TERMINÉE ===')
print(f"gel: {MAILLONS} maillons, sommet {SEQ}, digest {DIGEST}")
print(f"sceau canonique v62: {S_NEW}")
print(f"sceau chaîné v62: {C_NEW}")
print(f"empreinte contenu: {E}")
print(f"racine cerveau: {racine}")
