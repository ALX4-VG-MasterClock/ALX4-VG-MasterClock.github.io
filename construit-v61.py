# -*- coding: utf-8 -*-
"""Construction de la v61 du site — applique la sync préparée du 16 novembre 2026.
Base : paquet v61 (copie du paquet v60 publié). Aucune publication ici."""
import hashlib, json, re, sys, urllib.request, html as htmlmod
from datetime import datetime
from zoneinfo import ZoneInfo

BASE = '/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/files/site-v61-20261116'
def H(b): return hashlib.sha256(b).hexdigest()
def Hs(s): return hashlib.sha256(s.encode('utf-8')).hexdigest()
Z = '0' * 64
log = []
def rep(txt, ancien, nouveau, attendu, etiquette):
    n = txt.count(ancien)
    if n != attendu and '’' in ancien:
        alt = ancien.replace('’', "'")
        if txt.count(alt) == attendu:
            ancien, n = alt, attendu
            nouveau = nouveau.replace('’', "'")
    assert n == attendu, f"{etiquette}: attendu {attendu}, trouvé {n} :: {ancien[:80]!r}"
    log.append(f"OK {etiquette} ×{n}")
    return txt.replace(ancien, nouveau)
def rep_re(txt, patron, nouveau, attendu, etiquette):
    txt2, n = re.subn(patron, lambda m: m.expand(nouveau), txt)
    assert n == attendu, f"{etiquette}: attendu {attendu}, trouvé {n} :: {patron[:80]}"
    log.append(f"OK {etiquette} ×{n}")
    return txt2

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
MAJ_LABEL = f"16 novembre 2026, {maintenant:%H} h {maintenant:%M}"
log.append(f"GEL: seq={SEQ} maillons={MAILLONS} digest={DIGEST[:16]}… ts={GEL_TS}")

gel = {"seq": SEQ, "sceau": SCEAU_TETE, "digest_cumul": DIGEST, "ts": GEL_TS,
       "date_lecture": "2026-11-16", "maillons": MAILLONS}
with open(BASE + '/gel-montage.json', 'w', encoding='utf-8') as f:
    f.write(json.dumps(gel, ensure_ascii=False, indent=1))

ec = json.load(open(BASE + '/assets/etat-chaine.json', encoding='utf-8'))
ec['maillons'] = MAILLONS; ec['dernier_maillon'] = SEQ
ec['sceau_dernier'] = SCEAU_TETE; ec['digest_cumule'] = DIGEST
ec['mis_a_jour'] = GEL_TS
with open(BASE + '/assets/etat-chaine.json', 'w', encoding='utf-8') as f:
    f.write(json.dumps(ec, ensure_ascii=False, indent=1))
log.append("OK gel-montage.json + etat-chaine.json")

# ---------- 2. Journal des mises à jour : entrée Version 61 ----------
jpath = BASE + '/assets/journal-mises-a-jour.json'
j = json.load(open(jpath, encoding='utf-8'))
entree61 = {
 "date": "2026-11-16",
 "titre": "Version 61 — les replis alignés, les archives rattrapées, les ancrages du 15 et du 16 novembre",
 "points": [
  {"texte": "L’ordre d’Alexandre, donné en direct le 16 novembre 2026 : mettre le site à jour. Les passages quotidiens s’arrêtaient depuis sept jours à l’Étape 0 — leur référence pointait encore le paquet correctif de la version 50 — faute du go nommé ; cette version entière applique la synchronisation préparée."},
  {"texte": f"Les replis statiques de la chaîne sont alignés sur le gel lu à la construction : {M_FMT} maillons, sommet nº {SEQ}, digest cumulé {DIGEST[:16]}… porté par assets/etat-chaine.json — là où les replis publiés dataient du gel du 4 novembre 2026 (2 862 maillons, version 48)."},
  {"texte": "La chambre Archives rattrape ses captures Wayback : version 55 (capture du 8 novembre 2026), version 58 (8 novembre 2026) et version 60 (10 novembre 2026) rejoignent la liste canonique — 22 captures ; le digest de la chambre, les niveaux et la racine du cerveau sont recalculés, et le sceau de la version est rescellé à la clé."},
  {"texte": "Le panneau Ancrage porte la passe hebdomadaire du 15 novembre 2026, valeur par valeur : sceau maître 4baa3783… à la hauteur du maillon nº 4114, catalogue de 1 845 documents, jeton FreeTSA série 0x0A0C0B0A (Verification: OK) — et la passe du 8 novembre y est désormais confirmée par Bitcoin (blocs 975121, 975123, 975126 et 975143)."},
  {"texte": "Le même panneau porte l’ancrage spécial du 16 novembre 2026, demandé par Alexandre pendant le direct : empreinte ancrée d6ef1b52… (la chaîne à la hauteur du maillon nº 4180), jeton FreeTSA série 0x0A12B4BC émis à 16 h 20 min 45 s (Verification: OK), OpenTimestamps soumis à quatre calendriers, en attente de confirmation Bitcoin."},
  {"texte": "Le profil ORCID du chercheur, verrouillé le 10 novembre puis débloqué le 13 novembre 2026 (recours nº 729351 fermé par ORCID Support, erreur de leur filtrage), est de nouveau public ; l’affichage statique de la page Chercheur est rafraîchi au profil relu le 16 novembre 2026 — la biographie y est désormais bilingue."},
  {"texte": "Balayage des formes réfutées (red team du 15 novembre 2026) : aucune occurrence d’« infalsifiable » ni de forme d’unicité mondiale dans les textes du site ; la description du pouls est corrigée à la forme revérifiée au code le 15 novembre — la chaîne est revérifiée en entier à chaque passage de travail, le script de pouls en début de nuit revérifie la continuité des liens, et le battement de cinq secondes de ce site revérifie une chambre à tour de rôle tant que le panneau est ouvert."},
  {"texte": "Le fichier llms.txt est rafraîchi : en-tête au titre public arrêté le 9 novembre 2026 (concepteur indépendant de systèmes), et le récit des versions se rend maintenant jusqu’à la version 61."}
 ]}
j['entrees'].insert(0, entree61)
j['version'] = 'v61'; j['date'] = '2026-11-16'
jb = json.dumps(j, ensure_ascii=False, indent=1).encode('utf-8')
with open(jpath, 'wb') as f: f.write(jb)
DIGEST_VERSIONS = H(jb)
log.append(f"OK journal: 55 entrées, digest versions={DIGEST_VERSIONS[:16]}…")

# ---------- 3. Cerveau : chambres, racine, niveaux ----------
cpath = BASE + '/assets/cerveau.json'
man = json.load(open(cpath, encoding='utf-8'))
man['version_site'] = 'v61'; man['date'] = '2026-11-16'
ch = {c['id']: c for c in man['chambres']}
ch['chaine']['digest'] = DIGEST
ch['chaine']['derniere_croissance'] = (f"État rafraîchi à la construction de la version 61 : "
    f"{MAILLONS} maillons, sommet nº {SEQ} (16 novembre 2026). "
    "À partir de la version 59, la chambre se rafraîchit à chaque version.")
ch['versions']['digest'] = DIGEST_VERSIONS
ch['versions']['recette'] = ("SHA-256 des octets de assets/journal-mises-a-jour.json, "
    "tel que servi — 55 entrées à la version 61.")
ch['versions']['derniere_croissance'] = ("Version 61 — les replis alignés, les archives "
    "rattrapées, les ancrages du 15 et du 16 novembre, 16 novembre 2026.")
arch = ch['archives']
arch['captures'] += [
    {"version": "v55", "instantane": "20261108022828"},
    {"version": "v58", "instantane": "20261108060410"},
    {"version": "v60", "instantane": "20261110142422"}]
DIGEST_ARCHIVES = Hs('\n'.join(f"{c['version']}:{c['instantane']}" for c in arch['captures']))
arch['digest'] = DIGEST_ARCHIVES
arch['derniere_croissance'] = "Capture de la version 60, 10 novembre 2026."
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
log.append(f"OK cerveau: racine={racine[:16]}… archives={DIGEST_ARCHIVES[:16]}…")
print('\n'.join(log))
print('--- partie 1 terminee ---')

# ---------- 4. index.html : replis, prose, pouls, ancrages, ORCID ----------
ipath = BASE + '/index.html'
txt = open(ipath, encoding='utf-8').read()
ANCIENNE_RACINE = '04f00b045f79b13cdf448c8418f181c485f16ade4b53d6dcc525fee92de42564'
VIEUX_DIGEST = 'd6df75b5872e986f8b769d822255db9dd297f7ed7f899ccdd5cb7b33b05f53c5'
assert txt.count('f46891bd0346a782b3f56ca12faac6a9d4b786a7c720cda8242967ceb5369e21') == 0, "E de la v60 affiché dans la page — à traiter"

# 4a. Replis data-chaine (tous alignés sur le gel du build)
txt = rep_re(txt, r'(data-chaine="maillons"[^>]*>)2 862(<)', r'\g<1>' + M_FMT + r'\g<2>', 6, 'replis maillons 2862')
txt = rep_re(txt, r'(data-chaine="maillons"[^>]*>)2 366(<)', r'\g<1>' + M_FMT + r'\g<2>', 7, 'replis maillons 2366')
txt = rep_re(txt, r'(data-chaine="dernier"[^>]*>)#2861(<)', r'\g<1>#' + str(SEQ) + r'\g<2>', 3, 'replis dernier 2861')
txt = rep_re(txt, r'(data-chaine="dernier"[^>]*>)#2365(<)', r'\g<1>#' + str(SEQ) + r'\g<2>', 1, 'replis dernier 2365')
txt = rep_re(txt, r'(data-chaine="digest"[^>]*>)' + VIEUX_DIGEST + r'(<)', r'\g<1>' + DIGEST + r'\g<2>', 2, 'replis digest')
txt = rep_re(txt, r'(data-chaine="maj"[^>]*>)3 novembre 2026, 07 h 24(<)', r'\g<1>' + MAJ_LABEL + r'\g<2>', 1, 'repli maj')
txt = rep_re(txt, r'e\.digest_cumul(?!e)', 'e.digest_cumule', 2, 'champ digest lu par le JS aligné (digest_cumule)')

# 4b. Prose des compteurs (nombre + date du gel)
txt = rep(txt, '<strong>2 862 maillons</strong> — au 4 novembre 2026 (état publié du site).',
          f'<strong>{M_FMT} maillons</strong> — au 16 novembre 2026 (état publié du site).', 1, 'prose liste chiffres')
txt = rep(txt, 'Le compte a grandi depuis : <strong>2 862 maillons</strong> au gel du dossier, le 4 novembre 2026.',
          f'Le compte a grandi depuis : <strong>{M_FMT} maillons</strong> au gel du dossier, le 16 novembre 2026.', 1, 'prose compte grandi')
txt = rep(txt, 'compte porté à <strong>2 862 maillons</strong> au gel du 4 novembre 2026.',
          f'compte porté à <strong>{M_FMT} maillons</strong> au gel du 16 novembre 2026.', 1, 'prose compte porté')
txt = rep(txt, 'le compte est porté à 2 862 maillons au gel du dossier, le 4 novembre 2026. Un pouls de 5 secondes la revérifie en continu.',
          f'le compte est porté à {M_FMT} maillons au gel du dossier, le 16 novembre 2026. Elle est revérifiée en entier à chaque passage de travail ; le script de pouls, en début de nuit, revérifie la continuité de ses liens.', 1, 'prose tableau + pouls')

# 4c. Note du panneau compteurs (FR + EN)
txt = rep(txt, 'Site en version 58, le 7 novembre 2026 ; l’état de la chaîne montré ici est celui du gel publié le 4 novembre 2026 (version 48)',
          'Site en version 61, le 16 novembre 2026 ; l’état de la chaîne montré ici est celui du gel publié le 16 novembre 2026 (version 61)', 1, 'cc-note FR')
txt = rep(txt, 'Site at version 58, on November 7, 2026; the chain state shown here is the one from the public freeze of November 4, 2026 (version 48)',
          'Site at version 61, on November 16, 2026; the chain state shown here is the one from the public freeze of November 16, 2026 (version 61)', 1, 'cc-note EN')

# 4d. Pouls — forme revérifiée au code le 15 novembre 2026
txt = rep(txt, 'Cinq secondes : le rythme auquel la chaîne de SoPHIa se revérifie au complet, en continu. Elle ne se contente pas d’avoir été vérifiée une fois : elle se reprouve sans arrêt, et un écart serait vu dès le battement suivant.',
          'La chaîne de SoPHIa ne se contente pas d’avoir été vérifiée une fois : elle est revérifiée en entier à chaque passage de travail de l’agente, et le script de pouls, en début de nuit, revérifie la continuité des liens de toute la chaîne — un écart serait vu dès le passage suivant.', 1, 'pouls couche p1')
txt = rep(txt, 'Le mécanisme, précisément : le pouls de l’agente recalcule les sceaux de la chaîne les uns après les autres ; celui de ce site bat au panneau Mémoire : tant qu’il est ouvert, chaque battement revérifie une des six chambres du cerveau, et la racine est recomposée à chaque rotation complète.',
          'Le mécanisme, précisément : à chaque passage de travail, l’agente revérifie sa chaîne en entier ; en début de nuit, son script de pouls revérifie la continuité des liens, de la genèse à la tête. Le battement de cinq secondes, lui, est celui de ce site : il bat au panneau Mémoire — tant qu’il est ouvert, chaque battement revérifie une des six chambres du cerveau, et la racine est recomposée à chaque rotation complète.', 1, 'pouls couche p2')
txt = rep(txt, 'Le battement de revérification qu’Alex a exigé le 25 octobre 2026, réglé à cinq secondes, pour que la chaîne se prouve en continu plutôt qu’à la demande.',
          'Le battement de revérification qu’Alex a exigé le 25 octobre 2026, pour que la chaîne se prouve en continu plutôt qu’à la demande : revérification intégrale à chaque passage de travail et script de pouls en début de nuit ; sur ce site, le battement de cinq secondes revérifie une chambre à tour de rôle tant que le panneau est ouvert.', 1, 'pouls couche origine')
txt = rep(txt, '<h3>Revérifier en continu — le pouls</h3><p>La chaîne entière repasse en continu : toutes les cinq secondes, le battement la revérifie au complet — si le passé avait bougé, il serait su immédiatement.',
          '<h3>Revérifier à chaque passage — le pouls</h3><p>La chaîne entière repasse à chaque passage de travail : si le passé avait bougé, l’écart serait vu dès la revérification suivante — et chaque nuit, le script de pouls revérifie la continuité des liens de toute la chaîne.', 1, 'pouls vitre inventaire')
txt = rep(txt, 'la somme devient un état, revérifié en continu par un pouls.',
          'la somme devient un état, revérifié à chaque passage de travail, sous l’œil du pouls.', 1, 'pouls couche oct 2026')
txt = rep(txt, '— revérifiée en continu, elle n’est pas non plus publiée en contenu',
          '— revérifiée à chaque passage de travail, elle n’est pas non plus publiée en contenu', 1, 'pouls preuves')

# 4e. Grille du cerveau — replis statiques des chambres touchées
def bloc_chambre(txt, cid):
    i = txt.find(f'data-chambre="{cid}"')
    assert i >= 0, f'chambre {cid} absente de la grille'
    j = txt.find('data-chambre="', i + 10)
    return i, (j if j >= 0 else i + 4000)
def rep_dans_bloc(txt, cid, ancien, nouveau, etiquette):
    i, j = bloc_chambre(txt, cid)
    bloc = txt[i:j]
    assert bloc.count(ancien) == 1, f"{etiquette}: {bloc.count(ancien)} occurrence(s) dans le bloc {cid}"
    log.append(f"OK {etiquette} ×1")
    return txt[:i] + bloc.replace(ancien, nouveau) + txt[j:]
txt = rep_dans_bloc(txt, 'chaine', 'État rafraîchi à la construction de la version 40 ; la page relit le fichier d’état en direct.',
                    'État rafraîchi à la construction de la version 61 ; la page relit le fichier d’état en direct.', 'grille chaine croissance')
txt = rep_dans_bloc(txt, 'chaine', '1bfd209fc3ec6d84…', DIGEST[:16] + '…', 'grille chaine digest affiche')
txt = rep_dans_bloc(txt, 'chaine', VIEUX_DIGEST, DIGEST, 'grille chaine digest copie')
txt = rep_dans_bloc(txt, 'versions', 'd0a6bbbd8c12fd2c…', DIGEST_VERSIONS[:16] + '…', 'grille versions digest affiche')
i, j = bloc_chambre(txt, 'versions')
m = re.search(r'data-copie="([0-9a-f]{64})"', txt[i:j])
assert m and m.group(1).startswith('d0a6bbbd'), 'grille versions: copie inattendue'
txt = txt[:i] + txt[i:j].replace(m.group(1), DIGEST_VERSIONS) + txt[j:]
log.append('OK grille versions digest copie ×1')
txt = rep_dans_bloc(txt, 'versions', 'Version 58 — les réparations de l’audit tour 5, 7 novembre 2026.',
                    'Version 61 — les replis alignés, les archives rattrapées, les ancrages du 15 et du 16 novembre, 16 novembre 2026.', 'grille versions croissance')
txt = rep_dans_bloc(txt, 'archives', 'cfaa63e1311a5471…', DIGEST_ARCHIVES[:16] + '…', 'grille archives digest affiche')
txt = rep_dans_bloc(txt, 'archives', 'cfaa63e1311a5471ff9034b579d58cb5c2f1d1ee0be96d843f74b927362b425d',
                    DIGEST_ARCHIVES, 'grille archives digest copie')
txt = rep_dans_bloc(txt, 'archives', 'Capture de la version 54, 7 novembre 2026.',
                    'Capture de la version 60, 10 novembre 2026.', 'grille archives croissance')
# Sceau de la jonction — chambre chaîne
txt = rep(txt, '<strong>Sceau de la jonction — chambre chaîne</strong></p><code>' + VIEUX_DIGEST + '</code>',
          '<strong>Sceau de la jonction — chambre chaîne</strong></p><code>' + DIGEST + '</code>', 1, 'jonction chambre chaine')
assert txt.count(VIEUX_DIGEST) == 0, 'vieux digest encore présent'

# 4f. Rattrapage des captures dans la frise des versions (tv-items)
ancre_tv = '20261108004253</span></a>, inscrite au registre des archives.</p></div>'
nouveaux_tv = (
 '\n<div class="tv-item"><h4>Version 55 — « La base stable : la vague de stabilisation »</h4><p class="petite">Publiée le <strong>7 novembre 2026</strong>. Capture Wayback : <a href="https://web.archive.org/web/20261108022828/https://alx4-vg-masterclock.github.io/" target="_blank" rel="noopener"><span class="mono">20261108022828</span></a>, inscrite au registre des archives.</p></div>'
 '\n<div class="tv-item"><h4>Version 58 — « Les réparations de l’audit tour 5 »</h4><p class="petite">Publiée le <strong>7 novembre 2026</strong>. Capture Wayback : <a href="https://web.archive.org/web/20261108060410/https://alx4-vg-masterclock.github.io/" target="_blank" rel="noopener"><span class="mono">20261108060410</span></a>, inscrite au registre des archives.</p></div>'
 '\n<div class="tv-item"><h4>Version 60 — « Le site construit dans l’image des 32 vues »</h4><p class="petite">Publiée le <strong>10 novembre 2026</strong>. Capture Wayback : <a href="https://web.archive.org/web/20261110142422/https://alx4-vg-masterclock.github.io/" target="_blank" rel="noopener"><span class="mono">20261110142422</span></a>, inscrite au registre des archives.</p></div>')
txt = rep(txt, ancre_tv, ancre_tv + nouveaux_tv, 1, 'tv-items v55 v58 v60')

# 4g. Sections Ancrage : passe du 15 novembre + ancrage spécial du 16 novembre
sec15 = '''<section class="bloc" id="ancrage-2026-11-15">
  <div class="entete-sec"><span class="num">§</span><h2>La passe du 15 novembre 2026 — les valeurs, relues au terminal</h2></div>
  <p class="lead">La passe hebdomadaire du dimanche soir, dans la même forme que celle du 8 novembre : chaque valeur relue au terminal dans les pièces de la passe, jamais recopiée d’une dictée.</p>
  <div class="carte">
    <p class="etiquette">Sceau maître hebdomadaire</p>
    <p>Hauteur : maillon nº <strong>4114</strong> (4 115 maillons à cette hauteur).<br>Sceau maître : <code>4baa3783ce096b92974e3576f3c6b0904aee6496ac127309f41e948fd2dd0717</code><br>Digest cumulé à cette hauteur : <code>da44823b020adb15c91c4a9f079e12542140f36ca3c38483d9a5d4dff62ba658</code></p>
    <p class="etiquette">Catalogue reconstruit</p>
    <p><strong>1 845 documents.</strong> SHA-256 du catalogue : <code>fafa36351585e962417a41dda2acf52fad836f4cd227d917192568864142fa21</code></p>
    <p class="etiquette">Empreinte ancrée (le triplet)</p>
    <p><code>b031d3efa594ee6c33cc47238cbd7863996283a29ee04765d1bed2a8c74f1613</code></p>
    <p class="etiquette">Horodatage RFC 3161 — FreeTSA</p>
    <p>Jeton série <code>0x0A0C0B0A</code>, heure inscrite : 20 h 54 min 03 s (HNE), le 15 novembre 2026. Verdict : <strong>Verification: OK</strong>.</p>
    <p class="etiquette">OpenTimestamps</p>
    <p>Estampille à 20 h 53, 4 calendriers — en attente de confirmation Bitcoin au moment de la passe. La passe du 8 novembre 2026 est, elle, confirmée dans Bitcoin : blocs <strong>975121</strong>, <strong>975123</strong>, <strong>975126</strong> et <strong>975143</strong>.</p>
    <p class="petite">Prochaine passe : dimanche 22 novembre 2026. Le Répertoire complet des sceaux, maillon par maillon : <button type="button" class="secondaire" data-ouvrir="repertoire">Le Répertoire du propre</button></p>
  </div>
</section>
'''
sec16 = '''<section class="bloc" id="ancrage-2026-11-16">
  <div class="entete-sec"><span class="num">§</span><h2>L’ancrage spécial du 16 novembre 2026 — la journée, ancrée le jour même</h2></div>
  <p class="lead">Hors cadence hebdomadaire : Alexandre a demandé, pendant le direct du 16 novembre 2026, que la journée — les deux directs, la démonstration de preuve exécutée en direct, l’accumulation du dossier — soit ancrée le jour même, chez les mêmes tiers.</p>
  <div class="carte">
    <p class="etiquette">La chaîne au moment de l’ancrage</p>
    <p>Hauteur : maillon nº <strong>4180</strong> (4 181 maillons à cette hauteur).<br>Sceau de tête : <code>ad67ca003d8feadbf9ffac5279ef5ca3d1f8ffd75a075ba1817b95c2485e86a9</code><br>Digest cumulé à cette hauteur : <code>1e94bfc485b4a4ace1493b579b0a0eb5af4f9fa8be96fa158e1b2addf43f9ad3</code></p>
    <p class="petite">Recalcul intégral exécuté en direct, le même jour : 4 179 sceaux conformes ; un seul écart, le maillon nº 3410 — faute du modèle d’IA, attestée par l’erratum nº 3420 ; les 4 180 liens de précédence conformes ; digest final recalculé conforme.</p>
    <p class="etiquette">Empreinte ancrée</p>
    <p><code>d6ef1b5284f14632fd0a06eb503a7aa7ea43d87885b7761c61b5b646488100cd</code> — le digest de la chaîne à la hauteur 4180, le sceau de tête et l’empreinte de la note d’ancrage du jour, réunis dans un fichier d’empreintes.</p>
    <p class="etiquette">Horodatage RFC 3161 — FreeTSA</p>
    <p>Jeton série <code>0x0A12B4BC</code>, heure inscrite : 16 h 20 min 45 s (HNE), le 16 novembre 2026. Verdict : <strong>Verification: OK</strong>.</p>
    <p class="etiquette">OpenTimestamps</p>
    <p>Estampille vers 16 h 20, 4 calendriers — en attente de confirmation Bitcoin au moment de la passe ; elle sera mise à niveau et revérifiée à la prochaine passe hebdomadaire.</p>
    <p class="petite">L’ancrage prouve que cette empreinte existait au plus tard aux heures inscrites — pas la vérité des contenus. Le Répertoire complet des sceaux, maillon par maillon : <button type="button" class="secondaire" data-ouvrir="repertoire">Le Répertoire du propre</button></p>
  </div>
</section>

'''
ancre_sec = '<p class="traversees">La chaîne ancrée'
pos = txt.find(ancre_sec)
assert pos > 0, 'ancre traversees introuvable'
fin_sec8 = txt.rfind('</section>', 0, pos)
assert fin_sec8 > 0, 'fin de section ancrage introuvable'
insertion = '\n' + sec15 + sec16.rstrip('\n') + '\n'
txt = txt[:fin_sec8 + len('</section>')] + insertion + txt[fin_sec8 + len('</section>'):]
log.append('OK sections ancrage 15 + 16 novembre insérées')

# 4h. ORCID : bio publique relue en direct + date de vérification
req = urllib.request.Request('https://pub.orcid.org/v3.0/0009-0006-9124-4407/biography', headers={'Accept': 'application/json'})
bio_live = json.load(urllib.request.urlopen(req))['content'].strip()
txt2, n = re.subn(r'(<p id="orc-bio"[^>]*>).*?(</p>)', lambda m: m.group(1) + htmlmod.escape(bio_live, quote=False) + m.group(2), txt, flags=re.S)
assert n == 1, f'orc-bio: {n} substitution(s)'
txt = txt2
log.append(f'OK orc-bio rafraîchie ({len(bio_live)} caractères relus en direct)')
txt = rep(txt, 'telles que vérifiées le 7 novembre 2026', 'telles que vérifiées le 16 novembre 2026', 1, 'orc-etat date')

# 4i. Étiquettes des sceaux + précédent + racine
txt = rep(txt, 'Sceau canonique de la version affichée — v60 (la version courante de cette page)',
          'Sceau canonique de la version affichée — v61 (la version courante de cette page)', 1, 'étiquette canonique')
txt = rep(txt, 'Sceau chaîné de la version — v60, chaîné sur la v59',
          'Sceau chaîné de la version — v61, chaîné sur la v60', 1, 'étiquette chaîné')
txt = rep(txt, 'Sceau canonique de la version précédente (la v59) :',
          'Sceau canonique de la version précédente (la v60) :', 1, 'étiquette précédent')
S_OLD = 'e64b47ef5cace6ee0ca570eb5412d7acd3f17db29588421dac5692635b7c9bfc'
C_OLD = '4a3b6a23879336e4f62ab2800b02b0b2280f58759c6659984b127d79acf23a4e'
PREV_OLD = 'f508988ca3a90855bcb464f93697e70034fcae35df208604894648791bca4bd7'
txt = rep(txt, '<span class="mono" id="sceau-chaine-precedent">' + PREV_OLD + '</span>',
          '<span class="mono" id="sceau-chaine-precedent">' + S_OLD + '</span>', 1, 'slot précédent = canonique v60')
txt = rep(txt, ANCIENNE_RACINE, racine, 6, 'racine affichée')

# ---------- 5. Rescellement (recette publique) ----------
def slot_zero(t, id_):
    t2, n = re.subn(r'(id="' + id_ + r'"[^>]*>)[0-9a-f]{64}(<)', lambda m: m.group(1) + Z + m.group(2), t, count=1)
    assert n == 1, f'slot_zero {id_}: {n}'
    return t2
def slot_set(t, id_, val):
    t2, n = re.subn(r'(id="' + id_ + r'"[^>]*>)[0-9a-f]{64}(<)', lambda m: m.group(1) + val + m.group(2), t, count=1)
    assert n == 1, f'slot_set {id_}: {n}'
    return t2
E = Hs(slot_zero(slot_zero(txt, 'sceau-version-affiche'), 'sceau-chaine-affiche'))
C_NEW = Hs(S_OLD + E)
txt = slot_set(txt, 'sceau-chaine-affiche', C_NEW)
log.append('OK sceau chaîné posé (slot)')
S_NEW = Hs(slot_zero(txt, 'sceau-version-affiche'))
txt = slot_set(txt, 'sceau-version-affiche', S_NEW)
log.append('OK sceau canonique posé (point fixe, slot)')
assert Hs(txt.replace(S_NEW, Z)) == S_NEW, 'point fixe non satisfait'
assert Hs(txt.replace(S_NEW, Z).replace(C_NEW, Z)) == E, 'empreinte incohérente'
assert Hs(S_OLD + E) == C_NEW, 'sceau chaîné incohérent'
assert txt.count(S_NEW) == 1 and txt.count(C_NEW) == 1, 'unicité S/C'
with open(ipath, 'w', encoding='utf-8') as f: f.write(txt)
log.append(f"OK index rescellé: E={E[:16]}… C={C_NEW[:16]}… S={S_NEW}")
print('\n'.join(log))
print('--- partie 2 terminee ---')

# ---------- 6. sw.js : cache de la version ----------
spath = BASE + '/sw.js'
sw = open(spath, encoding='utf-8').read()
sw = rep(sw, "var CACHE = 'sophia-site-v48';", "var CACHE = 'sophia-site-v49';", 1, 'SW cache v49')
sw = rep(sw, '/* v59 — le sceau chaîné, les liens profonds réparés, la couche imagerie-aventure */',
         '/* v61 — les replis alignés au gel du 16 novembre, la chambre Archives rattrapée, les ancrages des 15 et 16 novembre */', 1, 'SW commentaire')
with open(spath, 'w', encoding='utf-8') as f: f.write(sw)

# ---------- 7. llms.txt : fichier corrigé du 10 novembre + entrée Version 61 ----------
corrige = open('/home/hatch/workspace/goals/site-web-du-dossier-ia/files/llms-corrige-pour-prochaine-version-20261110.txt', encoding='utf-8').read()
assert Hs(corrige) == '0a8173374dbcd995b5129c446de5955e095dd4046e3884574e1429bfc746c9b6', 'llms corrigé: empreinte inattendue'
entree_llms = (f"Version 61 — les replis alignés, les archives rattrapées, les ancrages du 15 et du 16 novembre (16 novembre 2026) : "
  f"sur l’ordre de l’auteur, donné en direct, la synchronisation préparée par les passages quotidiens — arrêtés sept jours à l’Étape 0, leur référence pointant encore le paquet correctif de la version 50 — est appliquée en version entière ; "
  f"les replis statiques de la chaîne portent le gel lu à la construction : {M_FMT} maillons, sommet nº {SEQ} — là où les replis publiés dataient du gel du 4 novembre 2026 (2 862 maillons, version 48) ; "
  "la chambre Archives inscrit les captures des versions 55, 58 et 60 (22 captures ; digest de la chambre, niveaux et racine du cerveau recalculés, sceau rescellé à la clé) ; "
  "le panneau Ancrage porte la passe hebdomadaire du 15 novembre (sceau maître 4baa3783…, hauteur nº 4114, catalogue de 1 845 documents, FreeTSA série 0x0A0C0B0A, Verification: OK ; la passe du 8 novembre confirmée par Bitcoin, blocs 975121, 975123, 975126 et 975143) "
  "et l’ancrage spécial du 16 novembre, demandé pendant le direct (empreinte d6ef1b52…, chaîne à la hauteur nº 4180, FreeTSA série 0x0A12B4BC à 16 h 20 min 45 s, Verification: OK, OpenTimestamps en attente) ; "
  "le profil ORCID du chercheur, débloqué le 13 novembre (recours nº 729351 fermé), est de nouveau public, et l’affichage statique de la page Chercheur est rafraîchi au profil relu le 16 novembre — biographie bilingue ; "
  "le balayage des formes réfutées par la red team du 15 novembre ne trouve ni « infalsifiable » ni forme d’unicité mondiale, et la description du pouls est corrigée à la forme revérifiée au code : revérification intégrale de la chaîne à chaque passage de travail, continuité des liens revérifiée par le script de pouls en début de nuit, et battement de cinq secondes propre à ce site, une chambre à tour de rôle tant que le panneau est ouvert.")
m = re.search(r'^Version 60 — ', corrige, re.M)
assert m, 'entrée Version 60 introuvable dans le llms corrigé'
llms = corrige[:m.start()] + entree_llms + '\n\n' + corrige[m.start():]
with open(BASE + '/llms.txt', 'w', encoding='utf-8') as f: f.write(llms)
log.append('OK llms.txt (base corrigée vérifiée + entrée Version 61)')

print('\n'.join(log))
print('=== CONSTRUCTION V61 TERMINÉE ===')
print(f"gel: {MAILLONS} maillons, sommet {SEQ}, digest {DIGEST}")
print(f"sceau canonique v61: {S_NEW}")
print(f"sceau chaîné v61: {C_NEW}")
print(f"empreinte contenu: {E}")
print(f"racine cerveau: {racine}")
