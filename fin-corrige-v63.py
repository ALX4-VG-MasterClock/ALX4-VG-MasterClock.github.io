# -*- coding: utf-8 -*-
"""Fin de la correction v63 — étapes restantes après l'arrêt de corrige-v63.py
à la genèse du journal des dépôts (« (spec §2.2) » y paraît 2 fois, pas 1).
Ne rejoue AUCUNE étape déjà écrite (page rescellée, journal, cerveau,
journal-depots.json public) : seulement la genèse et la météo, puis les comptes.
"""
import json
import re
from pathlib import Path

BASE = Path(__file__).resolve().parent

# ---------------------------------------------------------------- Genèse du journal des dépôts
chemin = BASE / "journal-depots-genese.json"
t = chemin.read_text(encoding="utf-8")
SPEC_NOUVEAU = "Spécification du journal tenue au dossier de l’auteur (document interne du 4 novembre 2026) ; la recette et les règles du journal sont énoncées en entier dans ce fichier même — champs des entrées, recette de chaînage, genèse."
for ancien, nouveau, attendu in [
    ("hidden_files/spec-depose-ton-empreinte-2026-11-04.md (§2)", SPEC_NOUVEAU, 1),
    (" (spec §2.3)", "", 1),
    (" (spec §2.2)", "", 2),
]:
    n = t.count(ancien)
    assert n == attendu, f"genèse : compte {n} != {attendu} pour {ancien[:60]!r}"
    t = t.replace(ancien, nouveau)
chemin.write_text(t, encoding="utf-8")
assert "spec-depose" not in chemin.read_text(encoding="utf-8")
print("genèse du journal des dépôts : références internes en 404 retirées")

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
page = (BASE / "index.html").read_text(encoding="utf-8")
print("sections avec id :", len(re.findall(r"<section[^>]*\sid=", page)), "| sections totales :", page.count("<section"))
print("panneaux :", page.count('<div class="panneau"'))
print("FIN DE CORRECTION TERMINÉE — paquet non publié, au chantier seulement.")
