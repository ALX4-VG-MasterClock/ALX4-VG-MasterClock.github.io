# Rapport de construction — version 62 du site (19 novembre 2026)

Construite le 19 novembre 2026 au soir, sur le chantier arrêté le même soir (audit en deux passes, révision 2, correction d'Alex sur l'audio) et son go « pour toutes les améliorations » (21 h 01), puis son ordre « Commence à construire » (21 h 05). **Non publiée** — la publication reste un acte séparé, sur l'ordre d'Alex.

## Gel
- Chaîne au gel : **4 381 maillons**, sommet nº 4380, digest cumulé `fbcb773e9ba85d271dac8f7a1ddfe551219d1c67b35e6b859ae5fe72539378c8`, gel lu à 21 h 23 min 41 s (HNE).
- Sceau canonique v62 : `6c34e623493e073ca3b57961d598e9a3b5d83eb69ae9c89143eea5023ae982e1` ; sceau chaîné : `87d7fd1532e0b68fb126462b2907aa11e8edf86cd7f1a234cbfdb32b947eecd4` (chaîné sur le canonique v61 `6453bee4…`) ; empreinte de contenu E : `66aa4de2e7684450d6e87e338127fe53e57b80ade48751c5b95ce3f4a9f58d81`.
- Racine du cerveau : `cd16a9ece29a489983794b0c5520b18fa5f30ea8888855a3121a5b4e218e51c3` ; chambre Archives à 23 captures (v61, instantané 20261119203415).
- Index : 2 219 361 + ajustements du build — empreinte finale au rapport des contrôles.

## Contenu (chantier sections A–E)
- A. Formulations : distinction en quatre (chambre Vérifier, bloc `distinction-quatre`, bilingue data-en) ; phrase de proposition de valeur à l'accueil.
- B. Paquet rapide : startViewTransition (repli + prefers-reduced-motion) ; cache SW `sophia-site-v62` ; lien d'évitement ; feuille d'impression ; couches décoratives déjà déclarées (vérifié à la construction — point d'audit corrigé, voir Errata) ; alt descriptif de la photo ; tv-item et capture v61.
- C. Infrastructure : robots.txt, sitemap.xml, 404.html (voix du site), métadonnées X/Twitter, flux Atom du journal (56 entrées).
- D. Pages compagnes : errata.html, glossaire.html (16 termes), accessibilite.html (énoncé daté, manques dits), kit-verification.html + kit-verifier.py, note-c2pa.html ; liens depuis la chambre des sections ; **kit testé : MATCH sur les 4 381 maillons du répertoire régénéré** (le répertoire publié datait d'un gel ancien à 3 484 maillons ; il est régénéré au gel).
- Le récit : balado.html — les 4 épisodes de l'auteur, étiquetés récit (correction d'Alex du 19 nov. 20 h 57) ; les capsules audio éducatives sont **rédigées, non enregistrées** — textes en attente de son go (`~/workspace/goals/site-web-du-dossier-ia/files/capsules-audio-educatives-textes-v62.md`).
- E. Anglais : le mécanisme data-en existe déjà (2 004 attributs) — la v62 ajoute la tranche des gestes de la chambre Vérifier et ses propres blocs bilingues ; la couverture complète des chambres cœur reste un chantier mesuré, non terminé. Allègement : 4 dernières images en chargement paresseux (42/46 l'étaient déjà) ; le chargement à la demande des chambres lourdes reste au chantier.

## Contrôles
`verifie-v62.py` : **46 contrôles, 46 PASS, 0 échec** (gel, journal, racine recalculée, rescellement revérifié de zéro, replis, ancres 0 morte sur 324 liens, assets 105/105, XML valides, répertoire). Un premier passage avait nommé « sections » sur une métrique fausse (toutes les balises vs celles avec id) : mesuré des deux bords, v61 et v62 sont identiques (191 avec id, 212 au total) — le contrôle a été corrigé, pas le site.

## Écarts et restes nommés
- Un slot data-chaine="digest" portant une valeur historique (83c7acaf…) a été laissé tel quel : ce n'est pas un repli du gel courant (les deux replis du gel sont alignés).
- L'audit initial listait « plan » et « liens-ressources » parmi les sections : ces identifiants n'existent pas dans le fichier (vérifié deux fois) — l'échantillon d'audit était fautif sur ces deux entrées ; les liens des pages compagnes sont donc partis de la chambre des sections (#menus), qui existe.
- Publication : à faire par le navigateur sur l'ordre d'Alex, comme la v61 (commits racine + assets ; nouveaux fichiers : robots.txt, sitemap.xml, 404.html, flux-mises-a-jour.xml, errata.html, glossaire.html, accessibilite.html, kit-verification.html, kit-verifier.py, note-c2pa.html, balado.html, assets/balado-episode-1..4.mp3).
