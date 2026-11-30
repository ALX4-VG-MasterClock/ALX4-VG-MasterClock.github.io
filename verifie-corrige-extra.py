# -*- coding: utf-8 -*-
"""Contrôles supplémentaires propres à la correction du 23 novembre 2026 —
compagnon de verifie-corrige.py (qui rejoue la suite v63 adaptée)."""
import hashlib, json, sys
from pathlib import Path

BASE = Path('/home/hatch/workspace/goals/ai-research-dossier-and-authority-outreach/files/site-v63-corrige-20261123')
html = (BASE / 'index.html').read_text(encoding='utf-8')
ok, ko = [], []
def ctl(nom, cond, detail=""):
    (ok if cond else ko).append(nom)
    print(("PASS " if cond else "ÉCHEC ") + nom + ((" — " + detail) if detail else ""))

JET = BASE / "assets" / "jetons"
PAIRES = ["ancrage-hebdo-empreintes-2026-10-18", "ancrage-hebdo-empreintes-2026-10-25",
          "ancrage-hebdo-empreintes-2026-11-01", "ancrage-hebdo-empreintes-2026-11-08",
          "ancrage-hebdo-empreintes-2026-11-15", "ancrage-hebdo-empreintes-2026-11-22",
          "ancrage-live-empreintes-2026-11-16"]
ctl("7 couples .txt + .ots présents dans assets/jetons",
    all((JET / (n + ".txt")).exists() and (JET / (n + ".txt.ots")).exists() for n in PAIRES))
ctl("chaque .ots porte le digest SHA-256 de son .txt",
    all(hashlib.sha256((JET / (n + ".txt")).read_bytes()).digest() in (JET / (n + ".txt.ots")).read_bytes() for n in PAIRES))
ctl("les 14 fichiers .txt/.ots sont liés depuis la page",
    all(html.count("assets/jetons/" + n + ".txt") >= 1 and html.count("assets/jetons/" + n + ".txt.ots") >= 1 for n in PAIRES))
ctl(".ots du 22 nov. nommée en attente de confirmation Bitcoin",
    "preuve encore en attente de confirmation Bitcoin" in html)
ctl("panneau La méthode en 30 secondes présent", 'id="p-methode-30"' in html and 'id="methode-30"' in html)
ctl("recette canonique énoncée (sceau + digest)",
    "sceau = SHA-256(sceau précédent + texte)" in html and "digest = SHA-256(digest précédent + sceau)" in html)
ctl("variantes nommées (registre historique, journal des dépôts, coffre)",
    all(s in html for s in ["Le registre historique", "Le journal des dépôts", "Le coffre synaptique"]))
ctl("section Bitcoin présente avec le lien opentimestamps.org",
    'id="ancrer-bitcoin"' in html and "https://opentimestamps.org" in html)
rail = html[html.index('id="rail-arbre"'):html.index('id="menu-panneau"')]
ctl("rail : miroir, modes, etat51, methode-30 ajoutés",
    all(f'data-ouvrir="{c}"' in rail for c in ["miroir", "modes", "etat51", "methode-30"]))
ctl("menu : entrée methode-30 présente", 'data-cible="methode-30"' in html)
ctl("renvois Trois foyers corrigés (plus de « de l'Accueil »)", "Trois foyers, un sceau » de l’Accueil" not in html)
ctl("tuile Wayback des foyers alignée (v61, 19 nov. 2026)", "Cette capture montre la version 61" in html and "20261119203415" in html)
ctl("« ne se souvient de rien » reformulé (absent)", "ne se souvient de rien" not in html)
ctl("pouls : borne panneau Mémoire énoncée à l'accueil", "il ne bat que lorsque le panneau Mémoire est ouvert" in html)
ctl("Mémoire verrouillée : borne public / pas public présente", "Ce qui est public, ce qui ne l’est pas — dit en une fois" in html)
jd = (BASE / "assets" / "journal-depots.json").read_text(encoding="utf-8")
ctl("journal-depots.json : référence 404 retirée", "spec-depose" not in jd and "spec §" not in jd)
gen = (BASE / "journal-depots-genese.json").read_text(encoding="utf-8")
ctl("genèse du journal : référence 404 retirée", "spec-depose" not in gen and "spec §" not in gen)
meteo = json.loads((BASE / "assets" / "meteo-sainte-martine.json").read_text(encoding="utf-8"))
ctl("météo embarquée rafraîchie au 23 novembre 2026", meteo["releve_le"].startswith("2026-11-23") and meteo["temperature_c"] == 6.4)
ctl("formule Faire pareil complète (sceau_n + digest_n)", "sceau_n = SHA-256(sceau_{n-1} + texte_n)" in html)
ctl("fils d'Ariane : Soutenir (Don, Transparence, Partenaires)",
    "Soutenir › <span class=\"ariane-ici\">Faites un don</span>" in html
    and "Soutenir › <span class=\"ariane-ici\">Transparence</span>" in html
    and "Soutenir › <span class=\"ariane-ici\">Partenaires et soutien</span>" in html)
ctl("fils d'Ariane : plus aucune catégorie « Savoir » / « Accéder »",
    "· Savoir ·" not in html and "· Accéder ·" not in html)
ctl("#temoignages décrit pour ce qu'il ouvre", "l’item « Témoignage » du panneau Vérifier" in html)
j = json.loads((BASE / "assets" / "journal-mises-a-jour.json").read_text(encoding="utf-8"))
ctl("journal : point des correctifs ajouté à l'entrée Version 63",
    len(j["entrees"]) == 57 and any("Correctifs portés à cette version" in p["texte"] for p in j["entrees"][0]["points"]))
ctl("chambre ADN numérique toujours absente (décision d'Alex)", 'id="p-adn"' not in html and "chambre ADN" not in html)
ctl("aucun traceur ajouté (pas de google-analytics ni de pixel)", "google-analytics" not in html and "gtag" not in html)

print(f"\n=== {len(ok)} PASS, {len(ko)} ÉCHEC ===")
if ko: print("Échecs :", ko); sys.exit(1)
