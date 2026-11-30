# Harnais local du journal des dépôts — « Dépose ton empreinte » (spec §2.2, §7.4 étape 3)
# Éprouve, EN MÉMOIRE seulement (aucune écriture au journal réel) :
#   1. l'ajout d'entrées d'épreuve selon la recette sceau(seq) = SHA-256( sceau_prec ‖ empreinte ‖ date ) ;
#   2. le recalcul complet de la chaîne (chaque sceau revérifié, chaînage continu, genèse respectée) ;
#   3. la détection d'un bris simulé (une empreinte modifiée après coup doit faire échouer le recalcul,
#      à l'entrée falsifiée elle-même).
# Usage : python3 test-journal-depots.py   — verdict : lignes PASS/FAIL, code de sortie 0 si tous PASS.

import copy
import hashlib
import json
import sys
from pathlib import Path

RACINE_GENESE_EPREUVE = "a" * 64  # racine de genèse FACTICE, d'épreuve seulement — jamais au journal réel


def sha256_hex(texte: str) -> str:
    return hashlib.sha256(texte.encode("utf-8")).hexdigest()


def empreinte_de(texte: str) -> str:
    """Empreinte d'épreuve : SHA-256 d'un contenu fictif (le contenu ne quitte jamais l'appareil, ici non plus)."""
    return sha256_hex("contenu d'épreuve — " + texte)


class JournalDepots:
    """Journal chaîné en mémoire, forme exacte des entrées du §2.2 de la spec."""

    def __init__(self, racine_genese: str):
        self.racine_genese = racine_genese
        self.entrees = []

    def ajouter(self, empreinte: str, date: str) -> dict:
        seq = len(self.entrees) + 1
        sceau_prec = self.racine_genese if seq == 1 else self.entrees[-1]["sceau"]
        sceau = sha256_hex(sceau_prec + empreinte + date)
        entree = {
            "seq": seq,
            "date": date,
            "empreinte": empreinte,
            "sceau_prec": sceau_prec,
            "sceau": sceau,
        }
        self.entrees.append(entree)
        return entree

    def racine(self) -> str:
        return self.entrees[-1]["sceau"] if self.entrees else self.racine_genese

    def verifier(self):
        """Recalcul complet : retourne (True, None) si la chaîne tient,
        (False, seq) à la première entrée dont le sceau recalculé ne concorde pas."""
        sceau_prec_attendu = self.racine_genese
        for entree in self.entrees:
            if entree["sceau_prec"] != sceau_prec_attendu:
                return False, entree["seq"]
            if sha256_hex(entree["sceau_prec"] + entree["empreinte"] + entree["date"]) != entree["sceau"]:
                return False, entree["seq"]
            sceau_prec_attendu = entree["sceau"]
        return True, None


def main() -> int:
    resultats = []

    def controle(nom, ok, detail=""):
        resultats.append(ok)
        print(("PASS" if ok else "FAIL") + " — " + nom + ((" — " + detail) if detail else ""))

    # --- Structure de genèse lue depuis le fichier livré -------------------
    chemin_genese = Path(__file__).resolve().parent / "journal-depots-genese.json"
    with open(chemin_genese, encoding="utf-8") as f:
        genese = json.load(f)
    controle(
        "genèse : aucune entrée réelle, seq 0 de structure seulement",
        genese["entrees"] == [] and genese["genese"]["seq"] == 0,
    )
    controle(
        "genèse : la recette du §2.2 est portée par le fichier",
        "SHA-256( sceau_prec" in genese["recette_chainage"],
    )

    # --- Ajout d'entrées d'épreuve -----------------------------------------
    journal = JournalDepots(RACINE_GENESE_EPREUVE)
    e1 = journal.ajouter(empreinte_de("document un"), "2026-11-04T13:00:00-05:00")
    e2 = journal.ajouter(empreinte_de("document deux"), "2026-11-04T13:05:00-05:00")
    e3 = journal.ajouter(empreinte_de("document trois"), "2026-11-04T13:10:00-05:00")

    controle("ajout : seq 1, 2, 3 dans l'ordre", [e["seq"] for e in journal.entrees] == [1, 2, 3])
    controle(
        "genèse : sceau_prec de l'entrée 1 = racine de genèse (chaînage dans l'histoire du site)",
        e1["sceau_prec"] == RACINE_GENESE_EPREUVE,
    )
    controle(
        "chaînage : sceau_prec de chaque entrée = sceau de la précédente",
        e2["sceau_prec"] == e1["sceau"] and e3["sceau_prec"] == e2["sceau"],
    )
    controle(
        "recette : sceau recalculé à la main pour l'entrée 2",
        e2["sceau"] == sha256_hex(e2["sceau_prec"] + e2["empreinte"] + e2["date"]),
    )
    controle("racine du journal = sceau de la dernière entrée", journal.racine() == e3["sceau"])

    # --- Recalcul complet ---------------------------------------------------
    ok, _ = journal.verifier()
    controle("recalcul complet de la chaîne intacte : tient", ok)

    # --- Bris simulé : empreinte d'une entrée modifiée après coup -----------
    journal_falsifie = copy.deepcopy(journal)
    journal_falsifie.entrees[1]["empreinte"] = empreinte_de("document deux MODIFIÉ")
    ok, seq_bris = journal_falsifie.verifier()
    controle(
        "bris simulé (empreinte de l'entrée 2 modifiée) : détecté, à l'entrée 2",
        (not ok) and seq_bris == 2,
    )

    # --- Bris simulé : date d'une entrée modifiée ---------------------------
    journal_falsifie2 = copy.deepcopy(journal)
    journal_falsifie2.entrees[0]["date"] = "2026-11-03T09:00:00-05:00"
    ok2, seq_bris2 = journal_falsifie2.verifier()
    controle(
        "bris simulé (date de l'entrée 1 modifiée) : détecté, à l'entrée 1",
        (not ok2) and seq_bris2 == 1,
    )

    # --- Le journal intact, lui, n'a pas bougé ------------------------------
    ok3, _ = journal.verifier()
    controle("le journal d'épreuve intact tient toujours après les simulations", ok3)

    bilan = f"{sum(resultats)}/{len(resultats)} PASS"
    print("BILAN — " + bilan)
    return 0 if all(resultats) else 1


if __name__ == "__main__":
    sys.exit(main())
