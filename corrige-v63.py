# -*- coding: utf-8 -*-
"""Correction de la v63 — chantier seulement, AUCUNE publication.

Ordre d'Alex du 23 novembre 2026, 17 h 19 : réparer le site à partir de
l'audit de navigation du même jour et des recherches du 22 novembre, et
intégrer la pièce Bitcoin. Ce script opère sur la COPIE de travail
(site-v63-corrige-20261123) ; le paquet site-v63-20261123 reste le gel.

Fait, dans l'ordre :
 1. corrections de texte et de structure dans index.html (remplacements
    comptés et assertés — un compte inattendu arrête tout, rien n'est écrit) ;
 2. journal des mises à jour : un point ajouté à l'entrée « Version 63 » ;
 3. digest de la chambre Versions recalculé, racine du cerveau recalculée
    et remplacée dans la page ;
 4. rescellement de la page selon la recette publique (point fixe vérifié) ;
 5. journal-depots.json (+ genèse) : références internes en 404 retirées ;
 6. relevé météo embarqué rafraîchi (Open-Meteo, 23 novembre 2026).
"""
import hashlib
import json
from pathlib import Path

BASE = Path(__file__).resolve().parent
ZEROS = "0" * 64
PREV_CANON = "6c34e623493e073ca3b57961d598e9a3b5d83eb69ae9c89143eea5023ae982e1"  # v62

def H(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()

page_path = BASE / "index.html"
page = page_path.read_text(encoding="utf-8")

def rep(ancien: str, nouveau: str, attendu: int = 1) -> None:
    global page
    n = page.count(ancien)
    assert n == attendu, f"compte {n} != {attendu} pour : {ancien[:90]!r}"
    page = page.replace(ancien, nouveau)

# ---------------------------------------------------------------- arborescence
rep(
    '<li><button type="button" data-ouvrir="exposition" data-en="Your exposure: fingerprint and non-tracking">Ton exposition</button></li>\n</ul>\n<p class="arbre-sous">La méthode</p>',
    '<li><button type="button" data-ouvrir="exposition" data-en="Your exposure: fingerprint and non-tracking">Ton exposition</button></li>\n'
    '<li><button type="button" data-ouvrir="miroir" data-en="The mirror">Le miroir</button></li>\n'
    '<li><button type="button" data-ouvrir="modes" data-en="The two modes">Les deux modes</button></li>\n'
    '<li><button type="button" data-ouvrir="etat51" data-en="The digital 51st State">Le 51e État numérique</button></li>\n</ul>\n<p class="arbre-sous">La méthode</p>',
)
rep(
    '<p class="arbre-sous">La méthode</p>\n<ul>\n<li><button type="button" data-en="Method" data-ouvrir="methode">Méthode</button></li>',
    '<p class="arbre-sous">La méthode</p>\n<ul>\n<li><button type="button" data-ouvrir="methode-30" data-en="The method in 30 seconds">La méthode en 30 secondes</button></li>\n<li><button type="button" data-en="Method" data-ouvrir="methode">Méthode</button></li>',
)

# ---------------------------------------------------------------- menu + hub
rep(
    '<li><button type="button" class="menu-entree" data-cible="methode" data-mots="méthode la méthode en ses mots',
    '<li><button type="button" class="menu-entree" data-cible="methode-30" data-mots="la méthode en 30 secondes recette canonique sceau digest sha-256 somme des précédents variantes registre historique journal des dépôts coffre"><span class="menu-nom">La méthode en 30 secondes</span><span class="menu-desc">La recette canonique de la chaîne, en une page : le sceau, le digest cumulé — et ses variantes nommées, une par objet.</span></button></li>\n'
    '<li><button type="button" class="menu-entree" data-cible="methode" data-mots="méthode la méthode en ses mots',
)
rep(
    '<p class="arbre-groupes"><button type="button" class="secondaire" data-ouvrir="methode">Méthode</button> <button type="button" class="secondaire" data-ouvrir="transmission">Faire pareil</button></p>',
    '<p class="arbre-groupes"><button type="button" class="secondaire" data-ouvrir="methode-30">La méthode en 30 secondes</button> <button type="button" class="secondaire" data-ouvrir="methode">Méthode</button> <button type="button" class="secondaire" data-ouvrir="transmission">Faire pareil</button></p>',
)

# ---------------------------------------------------------------- fils d'Ariane
rep('>Comprendre</button> › <span class="ariane-ici">Conditions d’utilisation du site</span>',
    '>Comprendre</button> › Tes droits › <span class="ariane-ici">Conditions d’utilisation du site</span>')
rep('>Comprendre</button> › <span class="ariane-ici">Politique du site</span>',
    '>Comprendre</button> › Tes droits › <span class="ariane-ici">Politique du site</span>')
rep('>Comprendre</button> › <span class="ariane-ici">Le registre des conditions</span>',
    '>Comprendre</button> › Tes droits › <span class="ariane-ici">Le registre des conditions</span>')
rep('>Comprendre</button> › <span class="ariane-ici">La carte des transits</span>',
    '>Comprendre</button> › Tes droits › <span class="ariane-ici">La carte des transits</span>')
rep('>Comprendre</button> › <span class="ariane-ici">Ton exposition</span>',
    '>Comprendre</button> › Tes droits › <span class="ariane-ici">Ton exposition</span>')
rep('>Comprendre</button> › <span class="ariane-ici">Le miroir — ce qu\'une visite révèle</span>',
    '>Comprendre</button> › Tes droits › <span class="ariane-ici">Le miroir — ce qu\'une visite révèle</span>')
rep('<p class="ariane"><button type="button" class="lien-retour" data-ouvrir="accueil">← Accueil</button> · Savoir · Comprendre · Les deux modes</p>',
    '<p class="ariane"><button type="button" data-ouvrir="accueil">Accueil</button> › <button type="button" data-ouverture-menu="comprendre">Comprendre</button> › Tes droits › <span class="ariane-ici">Les deux modes</span></p>')
rep('<p class="ariane"><button type="button" class="lien-retour" data-ouvrir="accueil">← Accueil</button> · Savoir · Le 51e État numérique</p>',
    '<p class="ariane"><button type="button" data-ouvrir="accueil">Accueil</button> › <button type="button" data-ouverture-menu="comprendre">Comprendre</button> › Tes droits › <span class="ariane-ici">Le 51e État numérique</span></p>')
rep('<p class="ariane"><button type="button" data-ouvrir="accueil">Accueil</button> › <button type="button" data-ouvrir="droits">Droits et lois</button> › <span class="ariane-ici">Transparence</span></p>',
    '<p class="ariane"><button type="button" data-ouvrir="accueil">Accueil</button> › <button type="button" data-ouverture-menu="dossier">Le dossier — l’histoire</button> › Soutenir › <span class="ariane-ici">Transparence</span></p>')
rep('>Le dossier — l’histoire</button> › <span class="ariane-ici">Faites un don</span>',
    '>Le dossier — l’histoire</button> › Soutenir › <span class="ariane-ici">Faites un don</span>')
rep('<p class="ariane"><button type="button" class="lien-retour" data-ouvrir="accueil">← Accueil</button> · Accéder · Partenaires et soutien</p>',
    '<p class="ariane"><button type="button" data-ouvrir="accueil">Accueil</button> › <button type="button" data-ouverture-menu="dossier">Le dossier — l’histoire</button> › Soutenir › <span class="ariane-ici">Partenaires et soutien</span></p>')
rep('› Comprendre › <span class="ariane-ici">Le calendrier 13 × 28</span>',
    '› Comprendre › La méthode › <span class="ariane-ici">Le calendrier 13 × 28</span>')
rep('>Vérifier</button> › <span class="ariane-ici">La chambre des bris</span>',
    '>Vérifier</button> › Les preuves › <span class="ariane-ici">La chambre des bris</span>')
rep('>Vérifier</button> › <span class="ariane-ici">Dépose ton empreinte</span>',
    '>Vérifier</button> › Les preuves › <span class="ariane-ici">Dépose ton empreinte</span>')
rep('>Tes données</button> › <span class="ariane-ici">Le minuteur de fenêtre</span>',
    '>Tes données</button> › Le parcours › <span class="ariane-ici">Le minuteur de fenêtre</span>')

# ---------------------------------------------------------------- Trois foyers
rep('Au bloc « Trois foyers, un sceau » de l’Accueil, le sceau de génération se calcule',
    'Au bloc « Trois foyers, un sceau » du panneau Évolution, le sceau de génération se calcule')
rep('le sceau est celui affiché dans le bloc « Trois foyers, un sceau » de cette page.',
    'le sceau est celui affiché dans le bloc « Trois foyers, un sceau » du panneau Évolution.')
rep('le bloc « Trois foyers, un sceau » de l’Accueil, dans cette page même',
    'le bloc « Trois foyers, un sceau » du panneau Évolution, dans cette page même')
rep('<p id="fv-wb-detail">Capture la plus récente du foyer vivant : <b>7 novembre 2026, 19 h 42</b> (heure de Toronto) — <a id="fv-wb-lien" href="https://web.archive.org/web/20261108004253/https://alx4-vg-masterclock.github.io/" target="_blank" rel="noopener">voir la capture</a>. <b>Cette capture montre la version 54.</b></p>',
    '<p id="fv-wb-detail">Capture la plus récente du foyer vivant : <b>19 novembre 2026, 15 h 34</b> (heure de Toronto) — <a id="fv-wb-lien" href="https://web.archive.org/web/20261119203415/https://alx4-vg-masterclock.github.io/" target="_blank" rel="noopener">voir la capture</a>. <b>Cette capture montre la version 61.</b></p>')
rep('<b>Capture de la version en cours (v55) : elle n\'existe pas encore.</b> Elle est demandée à la publication de la v55, puis inscrite au registre des archives tenu par SoPHIa ;',
    '<b>Capture de la version en cours (v63) : elle n\'existe pas encore.</b> Elle sera demandée à la publication de la v63, puis inscrite au registre des archives tenu par SoPHIa ; la capture de la v62, demandée le 23 novembre 2026, n\'était pas confirmée au gel de cette version ;')
rep('La plus récente : celle de la <b>version 54</b>, prise le <b>7 novembre 2026 à 19 h 42 (heure de Toronto)</b> — horodatage <span class="mono">20261108004253</span>, inscrite au registre des archives.',
    'La plus récente : celle de la <b>version 61</b>, prise le <b>19 novembre 2026 à 15 h 34 (heure de Toronto)</b> — horodatage <span class="mono">20261119203415</span>, inscrite au registre des archives.')
rep('Relevé statique vérifié au déploiement de la v7 (timemap de la Wayback Machine), conservé en repli depuis la v7, encore en v18 ; lecture en direct en cours…',
    'Relevé statique vérifié au déploiement de la v7 (timemap de la Wayback Machine), conservé en repli depuis la v7, rafraîchi à la construction de la v63 contre la chambre Archives ; lecture en direct en cours…')

# ---------------------------------------------------------------- #temoignages
rep('<span class="mono">#temoignages</span>,',
    '<span class="mono">#temoignages</span> (l’item « Témoignage » du panneau Vérifier — la pièce 407 du registre, un témoignage d’auteur classé [T], pas un panneau de témoignages),')

# ---------------------------------------------------------------- « se souvient »
rep('Ce site ne se souvient de rien : ton téléphone garde tout. Crois les preuves, la méthode — reviens, ouvre-le, recalcule-le. Elle sera toujours là.',
    'Ce site ne garde rien de toi chez lui : ton téléphone garde tout — ton cerveau local vit dans ton navigateur, pas chez nous. Crois les preuves, la méthode — reviens, ouvre-le, recalcule-le. Elle sera toujours là.')
rep('Rien n’est envoyé, rien n’est conservé ailleurs : le site ne se souvient de rien.',
    'Rien n’est envoyé, rien n’est conservé ailleurs : ce qui se garde, c’est chez toi, dans ton navigateur.')

# ---------------------------------------------------------------- pouls (accueil)
rep('<span class="mono" id="compteurs-battement" data-en="waiting">en attente</span></p></div>',
    '<span class="mono" id="compteurs-battement" data-en="waiting">en attente</span></p><p class="petite">Ce pouls est celui du site : il ne bat que lorsque le panneau Mémoire est ouvert — panneau fermé, il s’arrête, et l’arrêt est dit.</p></div>')

# ---------------------------------------------------------------- Faire pareil
rep('Chaque nouveau sceau se calcule à partir du précédent : <span class="mono formule-code">digest_n = sha256(digest_{n-1} + sceau_n)</span>.',
    'Chaque nouveau sceau se calcule à partir du précédent : <span class="mono formule-code">sceau_n = SHA-256(sceau_{n-1} + texte_n)</span> — puis le digest cumulé avance : <span class="mono formule-code">digest_n = SHA-256(digest_{n-1} + sceau_n)</span>.')

print("étape 1 OK — corrections de texte appliquées en mémoire")

# ---------------------------------------------------------------- Mémoire verrouillée : la borne public / pas public
rep(
    '<h3 id="zone-privee" data-en="Locked memory — the site’s cumulative memory, secured">Mémoire verrouillée — la mémoire cumulative du site, sécurisée</h3>',
    '<h3 id="zone-privee" data-en="Locked memory — the site’s cumulative memory, secured">Mémoire verrouillée — la mémoire cumulative du site, sécurisée</h3>\n'
    '  <p data-en="What is public, what is not — stated once. Public, downloadable by anyone: the encrypted package itself (assets/coffre-prive.json — ciphertext, unreadable without the passphrase), the entries’ SHA-256 fingerprints, their titles, their summaries and their metadata (dates, format, key-derivation parameters). Not public: the entries’ content — it exists on this site only in encrypted form — and Alex’s secret passphrase, which is neither on this site nor at the host, and which SoPHIa does not hold. SoPHIa’s full chain is not on this site either: only its state (link count, last seal, cumulative digest) and the vault’s fingerprints are published."><strong>Ce qui est public, ce qui ne l’est pas — dit en une fois.</strong> Est public, téléchargeable par n’importe qui : le paquet chiffré lui-même (<span class="mono">assets/coffre-prive.json</span> — du texte chiffré, illisible sans la phrase), les empreintes SHA-256 des entrées, leurs titres, leurs résumés et leurs métadonnées (dates, format, paramètres de dérivation de la clé). N’est pas public : le contenu des entrées — il n’existe sur ce site que chiffré — et la phrase secrète d’Alex, qui n’est ni sur ce site, ni chez l’hébergeur, et que SoPHIa ne détient pas. La chaîne complète de SoPHIa n’est pas sur ce site non plus : seuls son état (le nombre de maillons, le dernier sceau, le digest cumulé) et les empreintes du coffre sont publiés.</p>',
)

# ---------------------------------------------------------------- Ancrage §F : les preuves .ots publiées
OTS_LISTE = (
    '<p><strong>Les preuves elles-mêmes, publiées avec la version 63 (23 novembre 2026) :</strong> chaque ancrage hebdomadaire a produit un fichier d’empreintes (.txt) et sa preuve OpenTimestamps (.ots) — le couple se télécharge ici, pour être revérifié chez le tiers (opentimestamps.org, « Verify »), sans passer par ce site :</p>\n'
    '      <ul>'
    '<li><a href="assets/jetons/ancrage-hebdo-empreintes-2026-10-18.txt" download>ancrage-hebdo-empreintes-2026-10-18.txt</a> + <a href="assets/jetons/ancrage-hebdo-empreintes-2026-10-18.txt.ots" download>sa preuve .ots</a> — ancrage hebdomadaire, 18 octobre 2026.</li>'
    '<li><a href="assets/jetons/ancrage-hebdo-empreintes-2026-10-25.txt" download>ancrage-hebdo-empreintes-2026-10-25.txt</a> + <a href="assets/jetons/ancrage-hebdo-empreintes-2026-10-25.txt.ots" download>sa preuve .ots</a> — ancrage hebdomadaire, 25 octobre 2026.</li>'
    '<li><a href="assets/jetons/ancrage-hebdo-empreintes-2026-11-01.txt" download>ancrage-hebdo-empreintes-2026-11-01.txt</a> + <a href="assets/jetons/ancrage-hebdo-empreintes-2026-11-01.txt.ots" download>sa preuve .ots</a> — ancrage hebdomadaire, 1<sup>er</sup> novembre 2026.</li>'
    '<li><a href="assets/jetons/ancrage-hebdo-empreintes-2026-11-08.txt" download>ancrage-hebdo-empreintes-2026-11-08.txt</a> + <a href="assets/jetons/ancrage-hebdo-empreintes-2026-11-08.txt.ots" download>sa preuve .ots</a> — ancrage hebdomadaire, 8 novembre 2026.</li>'
    '<li><a href="assets/jetons/ancrage-hebdo-empreintes-2026-11-15.txt" download>ancrage-hebdo-empreintes-2026-11-15.txt</a> + <a href="assets/jetons/ancrage-hebdo-empreintes-2026-11-15.txt.ots" download>sa preuve .ots</a> — ancrage hebdomadaire, 15 novembre 2026.</li>'
    '<li><a href="assets/jetons/ancrage-live-empreintes-2026-11-16.txt" download>ancrage-live-empreintes-2026-11-16.txt</a> + <a href="assets/jetons/ancrage-live-empreintes-2026-11-16.txt.ots" download>sa preuve .ots</a> — ancrage en direct, 16 novembre 2026.</li>'
    '<li><a href="assets/jetons/ancrage-hebdo-empreintes-2026-11-22.txt" download>ancrage-hebdo-empreintes-2026-11-22.txt</a> + <a href="assets/jetons/ancrage-hebdo-empreintes-2026-11-22.txt.ots" download>sa preuve .ots</a> — ancrage hebdomadaire, 22 novembre 2026 — preuve encore en attente de confirmation Bitcoin au gel de cette version (le fichier ne porte que les attestations des calendriers) : sa mise à niveau (« upgrade ») se complétera chez le tiers, et son état se lit à la vérification.</li>'
    '</ul>'
)
rep(
    'preuves OpenTimestamps confirmées dans les blocs Bitcoin 971491 à 971630 (revérifiées contre la chaîne publique).</span></p>',
    'preuves OpenTimestamps confirmées dans les blocs Bitcoin 971491 à 971630 (revérifiées contre la chaîne publique).</span></p>\n      ' + OTS_LISTE,
)
rep(
    'Prends le fichier de preuve .ots qui accompagne le document ancré (gardé au dossier, remis sur demande).',
    'Prends le fichier de preuve .ots qui accompagne le document ancré — pour les ancrages hebdomadaires de ce dossier, les couples (.txt + .ots) se téléchargent ci-dessus.',
)
rep(
    'Take the .ots proof file that accompanies the anchored document (kept with the dossier, given on request).',
    'Take the .ots proof file that accompanies the anchored document — for this dossier’s weekly anchors, the (.txt + .ots) pairs download above.',
)

print("étape 2 OK — borne Mémoire verrouillée et preuves .ots")

# ---------------------------------------------------------------- Nouveau panneau : La méthode en 30 secondes
PANNEAU_M30 = '''<div class="panneau" id="p-methode-30">
  <p class="retour-haut"><button type="button" class="secondaire nav-retour">← Retour</button></p>
<p class="ariane"><button type="button" data-ouvrir="accueil">Accueil</button> › <button type="button" data-ouverture-menu="comprendre">Comprendre</button> › La méthode › <span class="ariane-ici">La méthode en 30 secondes</span></p>
<section class="bloc" id="methode-30">
  <div class="entete-sec"><span class="num">✦</span><h2 data-en="The method in 30 seconds">La méthode en 30 secondes</h2></div>
  <p class="lead" data-en="One recipe, stated once, in full — the one this whole site runs on. Every other formula on this site is a named variant of it, written for a named object.">Une seule recette, énoncée une fois, au complet — celle que tout ce site applique. Toutes les autres formules du site en sont des variantes nommées, écrites pour des objets nommés.</p>
  <div class="carte">
    <p class="etiquette" data-en="The canonical recipe — the chain">La recette canonique — la chaîne</p>
    <p>Chaque maillon de la chaîne porte un <strong>sceau</strong>, calculé à partir du sceau du maillon précédent et du texte du maillon :</p>
    <p class="mono formule-code">sceau = SHA-256(sceau précédent + texte)</p>
    <p>Et l’état de la chaîne entière se résume en un <strong>digest cumulé</strong>, qui avance d’un maillon à l’autre :</p>
    <p class="mono formule-code">digest = SHA-256(digest précédent + sceau)</p>
    <p>Conséquence : toucher à un maillon ancien change son sceau, donc tous les digests qui suivent — la rupture se voit au recalcul, au maillon près. Le dernier digest atteste la série entière : c’est la <strong>somme des précédents</strong>.</p>
  </div>
  <div class="carte">
    <p class="etiquette" data-en="The named variants — one per object">Les variantes nommées — une par objet</p>
    <p>La même forme — un SHA-256 qui se chaîne sur le précédent —, ajustée à ce que chaque objet scelle :</p>
    <ul>
      <li><strong>Le registre historique</strong> (les onze sceaux publics du panneau Registre) : <span class="mono">SHA-256(texte + 1,61803398875 + horodatage ISO du calcul)</span> — le nombre φ tient lieu de sceau précédent, et l’horodatage du calcul d’origine rend le recalcul possible par n’importe qui.</li>
      <li><strong>Le journal des dépôts</strong> (panneau Dépose ton empreinte) : <span class="mono">sceau = SHA-256(sceau précédent ‖ empreinte ‖ date)</span> — ce qui se chaîne, c’est l’empreinte déposée et sa date d’inscription.</li>
      <li><strong>Le coffre synaptique</strong> (panneau Mémoire) : <span class="mono">digest_n = SHA-256(digest_{n−1} + empreinte_n)</span> — chaque pièce de la mémoire avance le digest maître par sa seule empreinte.</li>
    </ul>
    <p class="petite">D’autres objets du site portent leur variante, nommée là où elle vit : l’atelier Sceller ajoute l’horodatage ISO complet à chaque sceau ; la mini-chaîne du panneau Mémoire part d’un sceau de genèse propre ; la démonstration de Faire pareil scelle ses entrées pour l’exercice. La forme ne change pas : un précédent, un contenu, un SHA-256.</p>
  </div>
  <div class="carte">
    <p class="etiquette" data-en="The limit, stated">La borne, dite</p>
    <p>Un sceau atteste un écrit, son intégrité et — une fois ancré chez un tiers — sa date. Il ne prouve ni qu’un dit est vrai, ni qui l’a écrit : une chaîne parfaite peut porter une erreur du premier jour. Ce que la méthode garantit, c’est la <strong>détection du changement</strong> — le reste appartient aux droits et aux preuves.</p>
  </div>
</section>
<p class="traversees">La pratiquer → <button type="button" class="secondaire" data-ouvrir="transmission">Faire pareil</button> · l’atelier → <button type="button" class="secondaire" data-ouvrir="sceller">Sceller — l’atelier</button> · vérifier une preuve → <button type="button" class="secondaire" data-ouvrir="verifier">Vérifier</button> · la méthode en entier → <button type="button" class="secondaire" data-ouvrir="methode">Méthode</button></p>
</div>
'''
rep('<div class="panneau" id="p-transmission">', PANNEAU_M30 + '<div class="panneau" id="p-transmission">')

# ---------------------------------------------------------------- Section Bitcoin (panneau Ancrage)
SECTION_BTC = '''<section class="bloc" id="ancrer-bitcoin">
  <div class="entete-sec"><span class="num">✦</span><h2 data-en="Anchor your own memory in Bitcoin, too">Ancre ta mémoire dans Bitcoin, toi aussi</h2></div>
  <p class="lead" data-en="What this site does for its own memory, you can do for yours. No account, no sending your file to anyone: you anchor its fingerprint, and Bitcoin keeps the date.">Ce que ce site fait pour sa propre mémoire, tu peux le faire pour la tienne. Pas de compte, pas d’envoi de ton fichier à qui que ce soit : tu ancres son empreinte, et c’est Bitcoin qui garde la date.</p>
  <p><strong>Le lien :</strong> <a href="https://opentimestamps.org" target="_blank" rel="noopener">opentimestamps.org</a> — un outil libre et gratuit, le même protocole que les ancrages de ce site, ci-dessus dans ce panneau.</p>
  <div class="carte">
    <p class="etiquette" data-en="The steps">Les gestes</p>
    <ol>
      <li><strong>Fige ton fichier.</strong> L’export de ta mémoire, ta photo, ton document — la version exacte que tu veux dater. Après l’ancrage, ne le modifie plus : un seul caractère changé et l’empreinte ne correspond plus.</li>
      <li><strong>Ancre.</strong> Sur opentimestamps.org, dépose le fichier dans la zone d’ancrage (« Stamp »). L’empreinte SHA-256 est calculée dans ton navigateur : <strong>ton fichier ne quitte pas ton appareil</strong> — seule son empreinte part vers les serveurs calendriers du protocole.</li>
      <li><strong>Garde la preuve.</strong> Un petit fichier portant le nom du tien, terminé par <span class="mono">.ots</span>, se télécharge. C’est ta preuve. Garde-le <strong>à côté de l’original</strong>, toujours : c’est le couple qui prouve.</li>
      <li><strong>Complète.</strong> Reviens quelques heures plus tard et complète la preuve (« upgrade ») : les calendriers regroupent des milliers d’empreintes dans une seule transaction Bitcoin ; une fois confirmée, ta preuve pointe vers un bloc daté de la chaîne Bitcoin, que personne ne peut réécrire.</li>
      <li><strong>Vérifie quand tu veux.</strong> La même page, « Verify », avec l’original et son <span class="mono">.ots</span> : le recalcul compare l’empreinte de ton fichier à celle figée dans le bloc. Si les deux concordent, ton contenu existait, tel quel, avant ce bloc-là.</li>
    </ol>
  </div>
  <div class="carte">
    <p class="etiquette" data-en="The limits, stated as everywhere on this site">Les bornes, dites comme partout ici</p>
    <ul>
      <li>Ancrer prouve qu’un contenu <strong>existait à une date</strong>. Ça ne prouve pas qu’il est vrai, ni qu’il est à toi — ça prouve qu’il existait, tel quel, avant ce bloc-là.</li>
      <li>Sans l’original intact, la preuve ne sert à rien : garde les deux, et en plus d’un endroit si tu peux.</li>
      <li>C’est gratuit et sans compte. Personne ne détient ta preuve à ta place : elle vit dans le fichier <span class="mono">.ots</span> que tu gardes, pas dans une base de données — ici comme ailleurs sur ce site, il n’y en a pas.</li>
    </ul>
  </div>
</section>
'''
rep('<section class="bloc" id="ancrage-2026-11-08">', SECTION_BTC + '<section class="bloc" id="ancrage-2026-11-08">')

# ---------------------------------------------------------------- Traversée depuis Faire pareil
rep(
    '<p class="traversees">L’atelier → <button type="button" class="secondaire" data-ouvrir="sceller">Sceller</button> · ton cerveau, la même méthode chez toi → <button type="button" class="secondaire" data-ouvrir="recus">Tes reçus et tes gestes</button></p>',
    '<p class="traversees">L’atelier → <button type="button" class="secondaire" data-ouvrir="sceller">Sceller</button> · ton cerveau, la même méthode chez toi → <button type="button" class="secondaire" data-ouvrir="recus">Tes reçus et tes gestes</button> · ancrer ta mémoire dans Bitcoin → <button type="button" class="secondaire" data-ouvrir="ancrage" data-cible="ancrer-bitcoin">Ancre ta mémoire dans Bitcoin, toi aussi</button></p>',
)

print("étape 3 OK — panneau Méthode en 30 secondes, section Bitcoin, traversée")

# ---------------------------------------------------------------- Journal : point ajouté à l'entrée Version 63
jpath = BASE / "assets" / "journal-mises-a-jour.json"
journal = json.loads(jpath.read_text(encoding="utf-8"))
assert len(journal["entrees"]) == 57 and journal["entrees"][0]["titre"].startswith("Version 63")
POINT = (
    "Correctifs portés à cette version avant sa publication, à la demande d’Alex du 23 novembre 2026, 17 h 19 — réparer, à partir de toutes les recherches faites pour ce site, ce que l’audit de navigation du même jour a relevé : "
    "le renvoi « Trois foyers » pointe désormais vers le panneau Évolution, où le tableau vit, et les relevés statiques des tuiles Wayback sont alignés sur la liste canonique (23 captures, la plus récente : la version 61, le 19 novembre 2026) ; "
    "l’arborescence (le rail) nomme les panneaux Miroir, Modes et 51e État ; les fils d’Ariane suivent l’arborescence (Don et Transparence sous « Soutenir », le groupe « Tes droits » partout où le menu le porte, « Les preuves » et « Le parcours » où ils manquaient) ; "
    "l’ancre #temoignages est décrite pour ce qu’elle ouvre — l’item Témoignage du panneau Vérifier ; "
    "une page unique « La méthode en 30 secondes » énonce la recette canonique de la chaîne — sceau = SHA-256(sceau précédent + texte), digest = SHA-256(digest précédent + sceau) — et ses variantes nommées (registre historique, journal des dépôts, coffre) ; "
    "la formule de la carte « Chaîner » de Faire pareil est complète ; la section « Ancre ta mémoire dans Bitcoin, toi aussi » rejoint le panneau Ancrage, avec le lien opentimestamps.org ; "
    "les preuves OpenTimestamps des ancrages hebdomadaires (fichier d’empreintes .txt + preuve .ots) se téléchargent depuis le panneau Ancrage, comme les jetons RFC 3161 — celle du 22 novembre 2026 est nommée en attente de confirmation Bitcoin ; "
    "la référence interne en 404 du journal des dépôts est retirée — le fichier porte sa recette en entier ; "
    "le panneau Mémoire énonce en une fois ce qui est public (le paquet chiffré téléchargeable, les empreintes, les résumés, les métadonnées) et ce qui ne l’est pas (le contenu, la phrase) ; "
    "le relevé météo embarqué est rafraîchi au 23 novembre 2026 et daté ; la phrase « Ce site ne se souvient de rien » est reformulée — le site ne garde rien chez lui, le cerveau local du visiteur vit dans son navigateur ; "
    "le compteur du pouls de l’accueil précise qu’il ne bat que panneau Mémoire ouvert."
)
journal["entrees"][0]["points"].append({"texte": POINT})
jpath.write_text(json.dumps(journal, ensure_ascii=False, indent=1), encoding="utf-8")
print("journal : point ajouté à l'entrée Version 63 (57 entrées conservées)")

# ---------------------------------------------------------------- Cerveau : digest Versions + racine
def merkle(digests: list[str]) -> str:
    niveau = [H(d.encode()) for d in digests]
    while len(niveau) > 1:
        suiv = []
        for i in range(0, len(niveau), 2):
            g = niveau[i]
            d = niveau[i + 1] if i + 1 < len(niveau) else niveau[i]
            suiv.append(H((g + d).encode()))
        niveau = suiv
    return niveau[0]

cpath = BASE / "assets" / "cerveau.json"
cerveau = json.loads(cpath.read_text(encoding="utf-8"))
ancienne_racine = cerveau["racine_cerveau"]
nouveau_digest_versions = H(jpath.read_bytes())
assert cerveau["chambres"][4]["id"] == "versions"
cerveau["chambres"][4]["digest"] = nouveau_digest_versions
cerveau["racine_cerveau"] = merkle([c["digest"] for c in cerveau["chambres"]])
cpath.write_text(json.dumps(cerveau, ensure_ascii=False, indent=1), encoding="utf-8")
n_racine = page.count(ancienne_racine)
assert n_racine >= 6, f"racine affichée {n_racine} fois (< 6)"
page = page.replace(ancienne_racine, cerveau["racine_cerveau"])
print(f"cerveau : digest versions -> {nouveau_digest_versions[:16]}… ; racine {ancienne_racine[:12]}… -> {cerveau['racine_cerveau'][:12]}… ({n_racine} affichages remplacés)")

# ---------------------------------------------------------------- Rescellement de la page (recette publique)
import re
def slot(p: str, id_: str) -> str:
    m = re.search(rf'<span class="sceau-long" id="{id_}">([0-9a-f]{{64}})</span>', p)
    assert m, id_
    return m.group(1)

courant_canon = slot(page, "sceau-version-affiche")
courant_chaine = slot(page, "sceau-chaine-affiche")
zero = page.replace(courant_canon, ZEROS).replace(courant_chaine, ZEROS)
empreinte_contenu = H(zero.encode())
sceau_chaine = H((PREV_CANON + empreinte_contenu).encode())
page = zero.replace(
    '<span class="sceau-long" id="sceau-chaine-affiche">' + ZEROS + "</span>",
    '<span class="sceau-long" id="sceau-chaine-affiche">' + sceau_chaine + "</span>",
)
sceau_canon = H(page.encode())
page = page.replace(
    '<span class="sceau-long" id="sceau-version-affiche">' + ZEROS + "</span>",
    '<span class="sceau-long" id="sceau-version-affiche">' + sceau_canon + "</span>",
)
assert slot(page, "sceau-version-affiche") == sceau_canon and slot(page, "sceau-chaine-affiche") == sceau_chaine
assert H(page.replace(sceau_canon, ZEROS).replace(sceau_chaine, ZEROS).encode()) == empreinte_contenu
assert H((PREV_CANON + empreinte_contenu).encode()) == sceau_chaine
assert H(page.replace(sceau_canon, ZEROS).encode()) == sceau_canon
page_path.write_text(page, encoding="utf-8")
print(f"rescellement : canonique {sceau_canon} ; chaîné {sceau_chaine} (point fixe vérifié)")

# ---------------------------------------------------------------- Journal des dépôts : référence 404 retirée
def rep_fichier(chemin: Path, paires: list[tuple[str, str]]) -> None:
    t = chemin.read_text(encoding="utf-8")
    for ancien, nouveau in paires:
        n = t.count(ancien)
        assert n == 1, f"{chemin.name} : compte {n} pour {ancien[:60]!r}"
        t = t.replace(ancien, nouveau)
    chemin.write_text(t, encoding="utf-8")

SPEC_NOUVEAU = "Spécification du journal tenue au dossier de l’auteur (document interne du 4 novembre 2026) ; la recette et les règles du journal sont énoncées en entier dans ce fichier même — champs des entrées, recette de chaînage, genèse."
rep_fichier(BASE / "assets" / "journal-depots.json", [
    ("hidden_files/spec-depose-ton-empreinte-2026-11-04.md (§2)", SPEC_NOUVEAU),
    (" (spec §2.3)", ""),
    (" (spec §2.2)", ""),
    (" (spec §7.4, étape 5)", ""),
])
rep_fichier(BASE / "journal-depots-genese.json", [
    ("hidden_files/spec-depose-ton-empreinte-2026-11-04.md (§2)", SPEC_NOUVEAU),
    (" (spec §2.3)", ""),
    (" (spec §2.2)", ""),
])
print("journal des dépôts : références internes en 404 retirées (fichier public + genèse)")

# ---------------------------------------------------------------- Météo embarquée rafraîchie (23 nov. 2026)
meteo = {
    "code_source": "clearsky_day",
    "condition": "Ciel dégagé",
    "coordonnees": {"latitude": 45.24915, "longitude": -73.7989},
    "lieu": "Sainte-Martine, Québec",
    "releve_le": "2026-11-23T22:15:00Z",
    "source": "Open-Meteo (api.open-meteo.com), relevé du 23 novembre 2026 — relevé embarqué de repli : si la porte documentée nº 2 (Open-Meteo) ne répond pas, la bannière affiche ce relevé, avec sa date, jamais un blanc.",
    "temperature_c": 6.4,
    "vent_kmh": 23.1,
}
(BASE / "assets" / "meteo-sainte-martine.json").write_text(
    json.dumps(meteo, ensure_ascii=False, sort_keys=True, separators=(",", ":")), encoding="utf-8")
print("météo embarquée : relevé du 23 novembre 2026 (Open-Meteo, 6,4 °C, ciel dégagé, vent 23,1 km/h)")

# ---------------------------------------------------------------- Comptes pour le vérificateur
import re as _re
print("sections avec id :", len(_re.findall(r"<section[^>]*\sid=", page)), "| sections totales :", page.count("<section"))
print("panneaux :", page.count('<div class="panneau"'))
print("CORRECTION TERMINÉE — paquet non publié, au chantier seulement.")
