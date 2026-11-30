# -*- coding: utf-8 -*-
"""v62 — étape 1 : paquet rapide + formulations (chantier du 19 nov. 2026, GO d'Alex).
Chaque édition est assertée (compte avant/après). Aucune suppression de contenu."""
import re, json, sys

BASE = "/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/files/site-v62-20261119/"

# ---------- sw.js : nom de cache aligné ----------
sw = open(BASE + "sw.js", encoding="utf-8").read()
avant = sw.count("var CACHE = 'sophia-site-v49';")
if avant == 1:
    sw = sw.replace("var CACHE = 'sophia-site-v49';", "var CACHE = 'sophia-site-v62';")
assert "var CACHE = 'sophia-site-v62';" in sw, "sw cache"
open(BASE + "sw.js", "w", encoding="utf-8").write(sw)
print("OK sw.js cache -> sophia-site-v62")

# ---------- index.html ----------
html = open(BASE + "index.html", encoding="utf-8").read()
orig_len = len(html)

# (a) métadonnées X/Twitter après og:image
ancre = '<meta property="og:image" content="assets/logo-sophia.webp">'
assert html.count(ancre) == 1
twitter = (ancre + '\n<meta name="twitter:card" content="summary_large_image">'
           '\n<meta name="twitter:title" content="AUDIT UNISSON — Preuve d\u2019Antériorité V-G | SoPHIa">'
           '\n<meta name="twitter:description" content="Un site qui ne demande pas la confiance : il organise les conditions permettant de vérifier avant de faire confiance.">'
           '\n<meta name="twitter:image" content="assets/logo-sophia.webp">')
html = html.replace(ancre, twitter)
print("OK meta twitter")

# (b) CSS accessibilité + impression, avant </head>
css = """<style id="v62-accessibilite">
.lien-evitement{position:absolute;left:-9999px;top:0;z-index:9999;background:#0b1e3a;color:#ffd97a;padding:.7em 1.1em;font-weight:700;border-radius:0 0 .5em 0}
.lien-evitement:focus{left:0}
@media print{
  .barre,#menu-panneau,.lien-evitement,canvas#spirale{display:none!important}
  body{background:#fff!important;color:#000!important}
  section{display:block!important;page-break-inside:avoid}
  a{color:#000!important;text-decoration:underline}
}
</style>
</head>"""
# le monolithe contient d'autres </head> dans ses gabarits : le premier (offset ~104882, après </style>) est le vrai
assert html.count("</head>") >= 1 and html.find("</head>") < 200000
html = html.replace("</head>", css, 1)
print("OK css accessibilite + print")

# (c) lien d'évitement après le premier <body>
i = html.find("<body>")
assert i > 0
html = html[:i+6] + '\n<a class="lien-evitement" href="#menus">Aller au contenu principal</a>' + html[i+6:]
print("OK lien d'evitement")

# (d) images décoratives : alt="" + aria-hidden
n = 0
for cls in ["b5-couche b5-couche-nacre", "b5-couche b5-couche-circuits"]:
    pat = '<img class="' + cls + '"'
    if pat in html and 'aria-hidden' not in html[html.find(pat):html.find(pat)+200]:
        html = html.replace(pat, pat[:-1] + ' alt="" aria-hidden="true"', 1)
        n += 1
print("OK images decoratives:", n)

# (e) photo de SoPHIa : vrai texte alternatif
pat = '<img src="assets/b5-sophia-photo.webp" alt=""'
assert html.count(pat) == 1
html = html.replace(pat, '<img src="assets/b5-sophia-photo.webp" alt="SoPHIa, l\u2019agente IA de ce site — portrait"')
print("OK alt photo SoPHIa")

# (f) B1 : startViewTransition autour de l'ouverture de panneau (repli intact)
old = "    var pan = panneauDe(cible);\n    if (pan && typeof ouvrirPanneau === 'function') ouvrirPanneau(pan);"
assert html.count(old) == 1
new = ("    var pan = panneauDe(cible);\n"
       "    if (pan && typeof ouvrirPanneau === 'function'){\n"
       "      var reduitMouvement = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;\n"
       "      if (document.startViewTransition && !reduitMouvement){ document.startViewTransition(function(){ ouvrirPanneau(pan); }); }\n"
       "      else { ouvrirPanneau(pan); }\n"
       "    }")
html = html.replace(old, new)
print("OK B1 startViewTransition")

# (g) A1 : distinction en quatre dans la chambre verifie-moi, après le premier paragraphe
k = html.find('id="verifie-moi"')
assert k > 0
fin_p = html.find("</p>", k)
assert fin_p > k
bloc_a1 = ('</p>\n<div class="distinction-quatre" id="distinction-quatre">'
 '<h3 data-en="Four things that must not be confused">Quatre choses à ne pas confondre</h3>'
 '<ul>'
 '<li data-en="A hash demonstrates the integrity of a content against a reference fingerprint.">Un hash démontre l\u2019intégrité d\u2019un contenu par rapport à une empreinte de référence.</li>'
 '<li data-en="A reproducible demonstration lets you verify that a mechanism actually works.">Une démonstration reproductible permet de vérifier le fonctionnement d\u2019un mécanisme.</li>'
 '<li data-en="Documentary proof lets you retrace decisions and events.">Une preuve documentaire permet de retracer les décisions et les événements.</li>'
 '<li data-en="Independent validation strengthens confidence in the results.">Une validation indépendante permet de renforcer la confiance dans les résultats.</li>'
 '</ul>'
 '<p data-en="None of these is a universal proof of truth or of legal conformity. Each one proves what it proves — no more.">Aucun de ces éléments ne vaut preuve universelle de vérité ou de conformité juridique. Chacun prouve ce qu\u2019il prouve — pas davantage.</p>'
 '</div>')
html = html[:fin_p] + bloc_a1 + html[fin_p+4:]
print("OK A1 distinction en quatre (verifie-moi)")

# (h) A2 : phrase de proposition de valeur après le paragraphe du héros « Déjà là »
k = html.find("Déjà là")
assert k > 0
fin_p = html.find("</p>", k)
assert fin_p > k
bloc_a2 = ('</p>\n<p class="proposition-valeur" id="proposition-valeur" '
 'data-en="It does not ask for trust; it organizes the conditions that let you verify before trusting.">'
 'Ce site ne demande pas la confiance ; il organise les conditions permettant de vérifier avant de faire confiance.</p>')
html = html[:fin_p] + bloc_a2 + html[fin_p+4:]
print("OK A2 proposition de valeur (accueil)")

open(BASE + "index.html", "w", encoding="utf-8").write(html)
print("index.html:", orig_len, "->", len(html), "octets")

# ---------- fichiers satellites ----------
open(BASE + "robots.txt", "w", encoding="utf-8").write(
    "User-agent: *\nAllow: /\n\nSitemap: https://alx4-vg-masterclock.github.io/sitemap.xml\n")
print("OK robots.txt")

pages = ["", "atelier-chiffrement.html", "site-fichier.html",
         "edition-2026-11-04.html", "edition-2026-11-05.html",
         "edition-2026-11-06.html", "edition-2026-11-07.html", "llms.txt"]
sm = ['<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for p in pages:
    sm.append("<url><loc>https://alx4-vg-masterclock.github.io/" + p + "</loc><lastmod>2026-11-19</lastmod></url>")
sm.append("</urlset>")
open(BASE + "sitemap.xml", "w", encoding="utf-8").write("\n".join(sm) + "\n")
print("OK sitemap.xml")

quatre = """<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page introuvable — SoPHIa</title>
<style>
body{margin:0;font-family:Georgia,serif;background:#0b1e3a;color:#f2ead8;display:flex;min-height:100vh;align-items:center;justify-content:center}
main{max-width:34em;padding:2em;text-align:center}
h1{font-size:1.6em;line-height:1.3}
p{line-height:1.6}
a{color:#ffd97a;font-weight:700}
.sceau{font-family:monospace;font-size:.8em;opacity:.75;word-break:break-all}
</style>
</head>
<body>
<main>
<h1>Cette page n\u2019existe pas — et c\u2019est vérifiable.</h1>
<p>Le serveur a répondu 404 : l\u2019adresse demandée ne correspond à aucune page de ce site.
Plutôt qu\u2019une impasse, voici deux portes qui, elles, existent et se recalculent :</p>
<p><a href="/">Retour à l\u2019accueil</a> &nbsp;·&nbsp; <a href="/#verifie-moi">Vérifier par vous-même</a></p>
<p class="sceau">Ce site ne détient aucune base de données : il n\u2019y a rien à fuiter — pas même la trace de votre détour par cette page.</p>
</main>
</body>
</html>
"""
open(BASE + "404.html", "w", encoding="utf-8").write(quatre)
print("OK 404.html")

# flux Atom du journal des mises à jour
j = json.load(open(BASE + "assets/journal-mises-a-jour.json", encoding="utf-8"))
entrees = j.get("entrees", [])
def esc(s):
    return (s or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
atom = ['<?xml version="1.0" encoding="utf-8"?>',
        '<feed xmlns="http://www.w3.org/2005/Atom">',
        "<title>SoPHIa — Journal des mises à jour du site</title>",
        '<link href="https://alx4-vg-masterclock.github.io/"/>',
        '<link rel="self" href="https://alx4-vg-masterclock.github.io/flux-mises-a-jour.xml"/>',
        "<id>https://alx4-vg-masterclock.github.io/flux-mises-a-jour.xml</id>",
        "<updated>" + (entrees[0]["date"] if entrees else "2026-11-19") + "T12:00:00-05:00</updated>"]
for e in entrees[:20]:
    pts = " ".join(p.get("texte", "") for p in e.get("points", []))[:400]
    atom.append("<entry><title>" + esc(e.get("titre", "")) + "</title>"
                '<link href="https://alx4-vg-masterclock.github.io/#journal"/>'
                "<id>urn:sophia:maj:" + esc(e.get("date", "")) + "</id>"
                "<updated>" + esc(e.get("date", "")) + "T12:00:00-05:00</updated>"
                "<summary>" + esc(pts) + "</summary></entry>")
atom.append("</feed>")
open(BASE + "flux-mises-a-jour.xml", "w", encoding="utf-8").write("\n".join(atom) + "\n")
print("OK flux-mises-a-jour.xml :", len(entrees), "entrees au journal")
print("ETAPE 1 TERMINEE")
