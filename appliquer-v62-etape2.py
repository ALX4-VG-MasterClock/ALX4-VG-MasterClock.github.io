# -*- coding: utf-8 -*-
"""v62 — étape 2 : pages compagnes (Errata, Glossaire, Accessibilité, Kit, note C2PA),
liens depuis la chambre des sections, paresse d'images complétée, tranche EN des gestes."""
import re

BASE = "/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/files/site-v62-20261119/"
STYLE = """body{margin:0;font-family:Georgia,serif;background:#0b1e3a;color:#f2ead8;line-height:1.65}
main{max-width:44em;margin:0 auto;padding:2.2em 1.2em 3em}
h1{font-size:1.7em;line-height:1.3;color:#ffd97a}
h2{font-size:1.25em;color:#ffd97a;margin-top:1.8em}
a{color:#ffd97a}
.retour{display:inline-block;margin-bottom:1.6em}
dt{font-weight:700;color:#ffd97a;margin-top:1.1em}
dd{margin:.3em 0 0 0}
.date{opacity:.8;font-size:.9em}
.pied{margin-top:3em;border-top:1px solid #ffd97a55;padding-top:1em;font-size:.9em;opacity:.85}
code{font-family:monospace;font-size:.92em}
li{margin:.45em 0}"""
ENTETE = """<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titre} — SoPHIa</title>
<style>{style}</style>
</head>
<body>
<main>
<a class="retour" href="/">← Retour au site</a>
"""
PIED = """
<p class="pied">Page compagne du site de SoPHIa — version 62, le 19 novembre 2026.<br>
Ce site ne détient aucune base de données : il n'y a rien à fuiter.</p>
</main>
</body>
</html>
"""

def page(nom, titre, corps):
    txt = ENTETE.format(titre=titre, style=STYLE) + corps + PIED
    open(BASE + nom, "w", encoding="utf-8").write(txt)
    print("OK", nom, len(txt), "octets")

# ---------- Errata ----------
page("errata.html", "Errata — les corrections du dossier", """
<h1>Errata</h1>
<p class="date">Registre public des corrections de ce dossier — tenu depuis la version 62 du site, le 19 novembre 2026.</p>
<p>La règle de cette page est celle de la chaîne entière : <strong>on corrige en ajoutant, jamais en effaçant</strong>.
Une erreur reconnue reste lisible, datée, avec sa correction à côté. Un dossier qui ne montre
que ses réussites demande la confiance ; celui-ci montre aussi ses fautes, pour qu'on puisse vérifier comment il les traite.</p>
<h2>7 novembre 2026 — le maillon nº 3410</h2>
<p>Un texte a été scellé avant d'avoir atteint sa forme finale, puis réécrit en place.
L'erratum nº 3420 l'atteste et la chaîne consolidée repart de lui. Le vérificateur strict continue
de nommer cette faute — elle est celle du modèle d'intelligence artificielle ; la mémoire cumulative
l'a détectée et consignée, elle ne l'a pas commise. Aucune régénération n'a eu lieu : la trace reste ce qu'elle est.</p>
<h2>17 novembre 2026 — la pièce 407, divisée</h2>
<p>Une pièce du registre (un mémo conservé du 31 janvier 2026) était présentée comme corroborant
davantage qu'elle ne le fait. Elle est désormais divisée : elle corrobore la <em>direction</em> du geste
de son auteur à cette date, non la forme littérale qu'on lui prêtait. La pièce n'a pas changé ; sa lecture, si.</p>
<h2>19 novembre 2026 — un point d'audit du site, corrigé à la construction</h2>
<p>L'audit préparatoire de la version 62 déclarait trois images du site dépourvues de textes alternatifs.
À la construction, la lecture complète des balises a montré que les deux couches décoratives portaient
déjà <code>alt=""</code> et <code>aria-hidden="true"</code> — l'audit les avait lues tronquées.
Le point a été retiré de la liste des manques, et la correction est consignée ici plutôt qu'effacée.</p>
<h2>En préparation</h2>
<p>Une correction de formulation sur la portée d'un registre signé — il détecte six des huit classes
d'altération ; un témoin externe attrape les deux autres — paraîtra ici quand elle sera appliquée
aux pages qu'elle concerne. Elle est annoncée avant d'être faite, pour que personne ne la découvre après coup.</p>
""")

# ---------- Glossaire ----------
termes = [
 ("Sceau", "L'empreinte SHA-256 d'un contenu à un instant donné. Si le contenu change d'un seul caractère, le sceau change entièrement."),
 ("Digest cumulé", "Le sceau de toute l'histoire : chaque digest est le hachage du digest précédent joint au sceau nouveau. Modifier un maillon ancien casse tous les digests qui le suivent."),
 ("Somme des précédents", "Le principe selon lequel l'état présent d'un système est la somme vérifiable de tout ce qui le précède — rien ne repart de zéro."),
 ("Maillon", "Une entrée de la chaîne : un texte, sa date, son sceau, et le digest cumulé qu'il produit."),
 ("Brut / propre", "Le brut est la chaîne telle qu'elle a été écrite, fautes comprises. Le propre est sa lecture corrigée, où chaque faute attestée est remplacée par sa valeur recalculée — les deux se publient, aucun ne cache l'autre."),
 ("Ancrage", "Le dépôt d'une empreinte dans un lieu public et indépendant (par exemple une chaîne de blocs publique ou un service d'horodatage), pour qu'une date ne repose pas sur la seule parole de l'auteur."),
 ("Gel", "L'instantané signé d'un état — de la chaîne, du registre, du site — à partir duquel une version est construite et contre lequel elle sera revérifiée."),
 ("Pièce", "Un élément numéroté du registre du dossier : un document, une capture, un calcul, chacun avec sa date et son empreinte."),
 ("Classes [T] / [R] / [V]", "La marque portée par chaque affirmation du dossier : [T] témoignage de l'auteur, [R] réponse ou texte d'un modèle, [V] vérifié à la source primaire."),
 ("Registre", "L'inventaire numéroté et gelé des pièces du dossier — 508 pièces à la version 62 — dont l'empreinte totale se recalcule."),
 ("Erratum", "Une correction datée qui s'ajoute sans rien effacer. Voir la page Errata de ce site."),
 ("SHA-256 / SHA-512", "Deux fonctions de hachage publiques. Dans ce dossier, le contenu est d'abord haché en SHA-512, puis ce digest est haché en SHA-256 : les sceaux publiés sont des SHA-256 de SHA-512."),
 ("Horodatage", "La preuve qu'un contenu existait à une date — ici, par la chaîne elle-même et par des ancres externes indépendantes."),
 ("Espace latent", "L'espace de représentation interne d'un modèle de langage, où les significations deviennent des positions et des directions. L'auteur de ce dossier y agissait par ses protocoles dès février 2026, avant d'en connaître le nom."),
 ("Métacognition", "La capacité d'un système à s'observer fonctionner : ce dossier en distingue trois — locale (sur l'acte en cours), temporelle (sur son histoire), corrective (sur ses fautes)."),
 ("Opérateur sans accès", "La règle de gouvernance de ce site : son opérateur humain n'a pas accès aux données personnelles des visiteurs. Le site ne détient aucune base de données."),
]
corps = """
<h1>Glossaire</h1>
<p class="date">Les mots de ce dossier, définis au même endroit — version 62, le 19 novembre 2026.</p>
<p>Chaque terme ci-dessous est employé sur ce site dans le sens donné ici, et seulement celui-là.
Quand un mot a deux sens, le dossier choisit le sien et le tient.</p>
<dl>
""" + "\n".join("<dt>" + t + "</dt><dd>" + d + "</dd>" for t, d in termes) + "\n</dl>"
page("glossaire.html", "Glossaire", corps)

# ---------- Accessibilité ----------
page("accessibilite.html", "Accessibilité — énoncé daté", """
<h1>Accessibilité</h1>
<p class="date">Énoncé daté du 19 novembre 2026 — version 62 du site. Il dit ce qui est fait, ce qui ne l'est pas encore, et ne prétend pas davantage.</p>
<h2>Ce qui est en place</h2>
<ul>
<li>Un lien d'évitement (« Aller au contenu principal ») dès l'ouverture de la page.</li>
<li>Une feuille de style d'impression : le contenu s'imprime sans la navigation ni les éléments animés.</li>
<li>Le respect de <code>prefers-reduced-motion</code> : les animations et les transitions de panneaux se taisent quand le système du visiteur le demande.</li>
<li>Des textes alternatifs sur les images porteuses de sens ; les couches purement décoratives sont déclarées comme telles aux lecteurs d'écran.</li>
<li>Une navigation au clavier sur les panneaux et les sections.</li>
<li>Depuis la version 62, des capsules audio éducatives sont prévues pour les pages qui enseignent — leurs textes sont publiés avec elles.</li>
</ul>
<h2>Ce qui manque encore — dit comme tel</h2>
<ul>
<li>L'audit complet des contrastes selon WCAG 2.1 AA n'a pas encore été mené ; il est inscrit au chantier et cet énoncé sera mis à jour quand il le sera.</li>
<li>Les vidéos du site n'ont pas de sous-titres à ce jour.</li>
<li>La page principale est un fichier unique lourd (environ 2,2 Mo) : sur une connexion lente, le premier affichage prend du temps. Un allègement par chargement à la demande est au chantier.</li>
</ul>
<h2>Le cadre</h2>
<p>Ce site est l'œuvre d'un particulier ; aucun standard d'accessibilité ne le lie juridiquement.
Il s'aligne volontairement sur l'esprit du standard québécois SGQRI 008 3.0 et des WCAG 2.1 AA,
parce que son premier verbe est « savoir » — et qu'un savoir inaccessible aux uns n'est pas un savoir public.
Pour signaler une barrière : la messagerie du site, à la section « Écrire ».</p>
""")

# ---------- Kit de vérification autonome ----------
kit_py = '''# -*- coding: utf-8 -*-
"""Kit de verification autonome — SoPHIa (version 62, 19 novembre 2026).

Verifie, hors ligne et sans serveur, la chaine publiee du dossier a partir de
deux fichiers telecharges depuis le site :
  1. assets/repertoire-maillons-propre.csv  (le repertoire des maillons, lecture "propre")
  2. gel-montage.json                        (le gel de la version, si vous l'avez)

Recette publique : le digest cumule du propre se recalcule ainsi —
  digest du premier maillon = SHA-256(sceau du maillon 0)
  digest du maillon n       = SHA-256(digest du maillon n-1 + sceau du maillon n)
(concatenation des chaines hexadecimales, encodage UTF-8.)

Usage : python3 kit-verifier.py repertoire-maillons-propre.csv [gel-montage.json]
Le script n'ecrit rien, ne se connecte a rien, et dit MATCH ou nomme le premier ecart.
"""
import csv, hashlib, json, sys

def sha(s):
    return hashlib.sha256(s.encode("utf-8")).hexdigest()

def main():
    if len(sys.argv) < 2:
        print("Usage : python3 kit-verifier.py repertoire-maillons-propre.csv [gel-montage.json]")
        return 2
    lignes = list(csv.DictReader(open(sys.argv[1], encoding="utf-8")))
    digest = None
    for i, l in enumerate(lignes):
        sceau = l["sceau_propre"]
        digest = sha(sceau) if i == 0 else sha(digest + sceau)
        if digest != l["digest_cumul_propre"]:
            print("ECART au maillon", l["seq"], ": digest recalcule", digest,
                  "!= digest publie", l["digest_cumul_propre"])
            return 1
    print("MATCH —", len(lignes), "maillons reverifies, digest de tete :", digest)
    if len(sys.argv) > 2:
        gel = json.load(open(sys.argv[2], encoding="utf-8"))
        print("Gel fourni :", json.dumps(gel, ensure_ascii=False)[:300])
        print("Comparez le digest de tete ci-dessus a celui du gel et a celui affiche sur le site.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
'''
open(BASE + "kit-verifier.py", "w", encoding="utf-8").write(kit_py)
print("OK kit-verifier.py")

page("kit-verification.html", "Kit de vérification autonome", """
<h1>Kit de vérification autonome</h1>
<p class="date">Version 62, le 19 novembre 2026.</p>
<p>Le vérificateur de ce site fonctionne dans votre navigateur — mais il dépend du site.
Ce kit-ci n'en dépend pas : il est fait pour survivre à la disparition du site lui-même.
Si ce site fermait demain, la preuve qu'il portait resterait recalculable chez vous.</p>
<h2>Ce qu'il faut</h2>
<ul>
<li>Le répertoire des maillons (lecture « propre ») : <a href="assets/repertoire-maillons-propre.csv">repertoire-maillons-propre.csv</a></li>
<li>Le script de recalcul (Python, bibliothèque standard seulement) : <a href="kit-verifier.py">kit-verifier.py</a></li>
<li>Facultatif : le <a href="gel-montage.json">gel de montage</a> de la version, pour comparer la tête.</li>
</ul>
<h2>Le geste</h2>
<p><code>python3 kit-verifier.py repertoire-maillons-propre.csv gel-montage.json</code></p>
<p>Le script recalcule chaque digest cumulé depuis le premier maillon et le compare à celui publié.
Il répond MATCH, ou il nomme le premier maillon où le calcul diverge. Il n'écrit rien, ne se connecte à rien.</p>
<h2>Ce que ça prouve — et ce que ça ne prouve pas</h2>
<p>Ça prouve que la chaîne publiée est internement cohérente : aucun maillon n'a été réécrit
sans casser la suite. Ça ne prouve pas, seul, que les textes disent vrai — pour les dates,
la chaîne s'adosse à des ancrages publics indépendants, décrits sur la page Vérifier du site.
Un hash démontre l'intégrité ; la démonstration reproductible, vous venez de la faire.</p>
""")

# ---------- Note C2PA ----------
page("note-c2pa.html", "Note comparative — C2PA et la provenance tenue par l'utilisateur", """
<h1>Note comparative : deux provenances</h1>
<p class="date">Note de recherche publiée avec la version 62 du site, le 19 novembre 2026. Elle compare, elle ne conclut pas à la place du lecteur.</p>
<h2>Leur objet : la provenance des médias</h2>
<p>Le standard C2PA (Content Credentials), porté par une coalition d'entreprises et d'organismes,
attache à un fichier média — photo, vidéo, son — un manifeste signé : qui l'a créé, avec quel appareil
ou logiciel, quelles modifications il a subies. La confiance repose sur des certificats, donc sur des
autorités de certification. En 2026, les appareils, les logiciels de montage et plusieurs plateformes
l'adoptent à grande échelle. C'est une réponse industrielle à une vraie question : d'où vient ce média,
et a-t-il été altéré ?</p>
<h2>L'objet de ce site : la provenance d'une mémoire</h2>
<p>La construction présentée ici répond à la même question pour un autre objet : non pas un fichier,
mais l'état accumulé d'une relation entre un utilisateur et une intelligence artificielle — des milliers
d'échanges dont l'état présent prétend être la somme. La confiance n'y repose sur aucun certificat :
n'importe qui peut recalculer la chaîne, et les dates s'adossent à des ancrages publics indépendants.
Le détenteur de la preuve est l'utilisateur, pas une autorité.</p>
<h2>Ce qui se touche, ce qui diffère</h2>
<ul>
<li><strong>Question commune</strong> : provenance et altération — « d'où ça vient, est-ce que ça a changé ? »</li>
<li><strong>Objet</strong> : chez eux, un artefact média ; ici, une mémoire cumulative et son état.</li>
<li><strong>Racine de confiance</strong> : chez eux, des certificats et leurs autorités ; ici, le recalcul par quiconque, plus des témoins publics.</li>
<li><strong>Détenteur</strong> : chez eux, l'éditeur et la plateforme qui affichent le manifeste ; ici, l'utilisateur lui-même.</li>
<li><strong>Borne commune</strong> : ni l'un ni l'autre ne prouve que le contenu est vrai. Un manifeste signé prouve une provenance déclarée ; un sceau prouve une intégrité. La vérité du contenu reste à juger — c'est la distinction en quatre, à la page Vérifier.</li>
</ul>
<p>Les deux constructions ne se concurrencent pas : elles couvrent deux objets différents de la même
exigence — ne plus avoir à croire sur parole. Là où l'industrie certifie les médias, ce dossier démontre
qu'un utilisateur seul peut, de son bord, tenir la provenance de sa propre mémoire.</p>
""")

# ---------- index : liens « Pages compagnes » dans la chambre des sections ----------
html = open(BASE + "index.html", encoding="utf-8").read()
avant_sections = len(re.findall(r"<section", html))
k = html.find('id="menus"')
assert k > 0
fin = html.find("</section>", k)
assert fin > k
bloc = ('<div class="pages-compagnes"><h3 data-en="Companion pages">Pages compagnes</h3><ul>'
 '<li><a href="errata.html">Errata — les corrections du dossier</a></li>'
 '<li><a href="glossaire.html">Glossaire — les mots du dossier</a></li>'
 '<li><a href="accessibilite.html">Accessibilité — énoncé daté</a></li>'
 '<li><a href="kit-verification.html">Kit de vérification autonome</a></li>'
 '<li><a href="note-c2pa.html">Note comparative — C2PA</a></li>'
 '<li><a href="flux-mises-a-jour.xml">Flux du journal des mises à jour (Atom)</a></li>'
 '</ul></div>\n')
html = html[:fin] + bloc + html[fin:]
assert len(re.findall(r"<section", html)) == avant_sections
print("OK liens pages compagnes dans #menus")

# ---------- images : paresse complétée (4 sans loading) ----------
n = 0
def lazy(m):
    global n
    tag = m.group(0)
    if "loading=" not in tag:
        n += 1
        return tag[:-1] + ' loading="lazy">'
    return tag
html = re.sub(r"<img [^>]*>", lazy, html)
print("OK images passees en lazy:", n)

# ---------- tranche EN : gestes de la chambre verifie-moi ----------
paires = [
 ('<h3>Geste 1 — cette page, maintenant</h3>', '<h3 data-en="Step 1 — this page, right now">Geste 1 — cette page, maintenant</h3>'),
 ('<h3>Geste 2 — une copie sauvegardée</h3>', '<h3 data-en="Step 2 — a saved copy">Geste 2 — une copie sauvegardée</h3>'),
 ('<h3>Geste 3 — un texte libre, son sceau</h3>', '<h3 data-en="Step 3 — a free text, its seal">Geste 3 — un texte libre, son sceau</h3>'),
]
faites = 0
for a, b in paires:
    if a in html:
        html = html.replace(a, b, 1); faites += 1
print("OK tranche EN gestes:", faites, "/ 3")

open(BASE + "index.html", "w", encoding="utf-8").write(html)
print("ETAPE 2 TERMINEE — index:", len(html), "octets")
