#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
controle-integrite-v1.py — contrôles mécaniques d'intégrité d'un paquet de version du site.

Nés de l'audit A à Z du 4 novembre 2026 : trois classes de défauts (B1, B2, R2, R4)
traversaient les versions parce qu'aucun contrôle mécanique ne les couvrait.

Contrôles, pour chaque fichier .html / .js à la racine du paquet :
  1. IDENTIFIANTS UNIQUES — aucun id en double dans un même document HTML.
  2. ANCRES INTERNES RÉSOLUES — tout href="#cible" (cible non vide) nomme un id
     présent dans le même document. (href="#" nu = échec « ancre vide ».)
  3. FETCH SERVIS PAR LE PAQUET — tout fetch('chemin') littéral et relatif du code
     a son fichier dans le paquet (résolu contre la racine du paquet).
     Les URL absolues (http://, https://, //) sont ignorées ; les chemins dynamiques
     (contenant ${) sont signalés comme « non vérifiés », jamais comme des échecs.

Usage :
    python3 controle-integrite-v1.py [RACINE_DU_PAQUET]     (défaut : répertoire courant)

Sortie : rapport par contrôle ; code de retour 0 si tout passe, 1 sinon.
Aucun réseau, aucune écriture : lecture seule.
"""

import os
import re
import sys

RE_ID = re.compile(r"""(?<![\w-])id\s*=\s*"([^"]+)"|(?<![\w-])id\s*=\s*'([^']+)'""")
RE_HREF = re.compile(r"""\bhref\s*=\s*"#([^"]*)"|\bhref\s*=\s*'#([^']*)'""")
RE_FETCH = re.compile(r"""\bfetch\(\s*['"`]([^'"`]+)['"`]""")
RE_SCRIPT = re.compile(r"<script\b[^>]*>.*?</script\s*>", re.DOTALL | re.IGNORECASE)
RE_COMMENT = re.compile(r"<!--.*?-->", re.DOTALL)


def masque_non_dom(texte):
    """Masque scripts et commentaires HTML (en préservant les numéros de ligne) :
    les contrôles 1 et 2 portent sur le DOM statique servi, pas sur le code.
    Borne assumée : les id injectés par JS à l'exécution ne sont pas couverts."""
    def blanc(m):
        return "\n" * m.group(0).count("\n")
    texte = RE_SCRIPT.sub(blanc, texte)
    texte = RE_COMMENT.sub(blanc, texte)
    return texte


def lignes_de(texte, pos):
    """Numéro de ligne (1-based) d'une position dans le texte."""
    return texte.count("\n", 0, pos) + 1


def controle_paquet(racine):
    fichiers = sorted(
        f for f in os.listdir(racine)
        if f.endswith((".html", ".js")) and os.path.isfile(os.path.join(racine, f))
    )
    echecs = []
    notes = []

    for nom in fichiers:
        chemin = os.path.join(racine, nom)
        with open(chemin, encoding="utf-8", errors="replace") as fh:
            texte = fh.read()

        # --- 1 et 2 : seulement pour les documents HTML, sur le DOM statique ---
        if nom.endswith(".html"):
            dom = masque_non_dom(texte)
            ids = {}
            for m in RE_ID.finditer(dom):
                ident = m.group(1) if m.group(1) is not None else m.group(2)
                ids.setdefault(ident, []).append(lignes_de(dom, m.start()))
            for ident, lignes in sorted(ids.items()):
                if len(lignes) > 1:
                    echecs.append(
                        f"[ids] {nom} : id « {ident} » en double "
                        f"({len(lignes)} occurrences, lignes {', '.join(map(str, lignes))})"
                    )
            for m in RE_HREF.finditer(dom):
                cible = m.group(1) if m.group(1) is not None else m.group(2)
                ligne = lignes_de(dom, m.start())
                if cible == "":
                    echecs.append(f"[ancres] {nom} ligne {ligne} : ancre vide (href=\"#\")")
                elif cible not in ids:
                    echecs.append(
                        f"[ancres] {nom} ligne {ligne} : href=\"#{cible}\" sans id correspondant"
                    )

        # --- 3 : fetch littéraux, HTML et JS ---
        for m in RE_FETCH.finditer(texte):
            url = m.group(1).strip()
            ligne = lignes_de(texte, m.start())
            if url.startswith(("http://", "https://", "//")):
                continue  # service externe : hors périmètre du paquet
            if "${" in url:
                notes.append(
                    f"[fetch] {nom} ligne {ligne} : chemin dynamique non vérifié : {url}"
                )
                continue
            relatif = url.split("?")[0].split("#")[0].lstrip("/")
            if not relatif:
                continue
            if not os.path.isfile(os.path.join(racine, relatif)):
                echecs.append(
                    f"[fetch] {nom} ligne {ligne} : fetch('{url}') sans fichier au paquet "
                    f"(attendu : {relatif})"
                )

    return fichiers, echecs, notes


def main():
    racine = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else ".")
    if not os.path.isdir(racine):
        print(f"ERREUR : racine introuvable : {racine}")
        return 2
    fichiers, echecs, notes = controle_paquet(racine)
    print(f"Contrôle d'intégrité v1 — paquet : {racine}")
    print(f"Fichiers examinés : {', '.join(fichiers)}")
    for n in notes:
        print("  NOTE  " + n)
    if echecs:
        print(f"\nÉCHEC — {len(echecs)} problème(s) :")
        for e in echecs:
            print("  ✗ " + e)
        return 1
    print("\nPASS — identifiants uniques, ancres internes résolues, fetch servis par le paquet.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
