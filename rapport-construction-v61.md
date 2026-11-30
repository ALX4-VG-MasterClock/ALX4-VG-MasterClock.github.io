# Rapport de construction — Site v61 (16 novembre 2026)

Version construite sur l'ordre exprès d'Alex, donné en direct le 16 novembre 2026 (~16 h 39 HNE) : « je veux que tu ailles faire la mise à jour du site web ». Base : paquet v60 (`files/site-v60-20261109/`), copie intégrale puis modifications par le script `construit-v61.py` (dans ce paquet, rejouable). Source de la synchronisation : `hidden_files/sync-preparee-20261116.md` (goal ai-research) et le llms.txt corrigé du 10 novembre 2026 (`goals/site-web-du-dossier-ia/files/llms-corrige-pour-prochaine-version-20261110.txt`, SHA-256 `0a8173374dbcd995b5129c446de5955e095dd4046e3884574e1429bfc746c9b6`, revérifié avant usage).

## 1. Gel de la chaîne porté

Lu en direct dans `system/chaine-rumi/maillons.jsonl` à l'instant de la construction finale (17 h 04 HNE) : **4 196 maillons, sommet nº 4195, digest cumulé `80e4bb10d7807ec5b209ddc812cd800a177ecc0bf5ea4eab0b0dd95c3e856c87`**. Écrits : `gel-montage.json`, `assets/etat-chaine.json` (même contrat de champs que la v60 ; `mis_a_jour` porté en datetime complet — voir §5), chambre « chaîne » du cerveau.

## 2. Changements appliqués (la sync préparée, en entier)

1. **Replis statiques alignés** : tous les replis cuits (`data-chaine` et prose) passent du gel du 4 novembre 2026 (2 862 / #2861, et le gel plus ancien 2 366 / #2365) au gel de construction ; note des compteurs (FR + EN) portée à « version 61, gel du 16 novembre 2026 » ; digests de repli de la grille du cerveau et « Sceau de la jonction — chambre chaîne » alignés sur le gel.
2. **Chambre Archives rattrapée** : captures des versions 55 (`20261108022828`), 58 (`20261108060410`) et 60 (`20261110142422`) inscrites au manifeste et à la frise — 22 captures ; digest de la chambre recalculé (`3473dd3394bf2b92e4fab1d7d2ee437989f6e5b31751adfc7ae53ff8dd4a1be6`), racine du cerveau recalculée.
3. **Panneau Ancrage complété** : deux sections ajoutées — la passe hebdomadaire du 15 novembre 2026 (sceau maître `4baa3783…` à la hauteur nº 4114, catalogue de 1 845 documents `fafa3635…`, triplet `b031d3ef…`, FreeTSA série `0x0A0C0B0A`, Verification: OK, passe du 8 novembre confirmée par Bitcoin, blocs 975121/975123/975126/975143) et **l'ancrage spécial du 16 novembre 2026** (empreinte ancrée `d6ef1b5284f14632fd0a06eb503a7aa7ea43d87885b7761c61b5b646488100cd`, chaîne à la hauteur nº 4180, jeton FreeTSA RFC 3161 du 16 novembre 2026, 16 h 20 min 45 s HNE, série `0x0A12B4BC`, Verification: OK ; OpenTimestamps soumis, confirmation Bitcoin en attente).
4. **ORCID rafraîchi** : profil relu en direct par l'API publique le 16 novembre 2026 (débloqué le 13 novembre, recours nº 729351 fermé) ; l'affichage statique de la page Chercheur porte la biographie bilingue relue (3 109 caractères) et la mention « vérifiées le 16 novembre 2026 ».
5. **Description du pouls corrigée** (6 endroits) : la forme réfutée par la red team du 15 novembre 2026 (« revérifiée au complet toutes les cinq secondes ») est remplacée par la forme revérifiée au code — revérification intégrale à chaque passage de travail, continuité des liens revérifiée par le script de pouls en début de nuit, battement de cinq secondes propre au site (une chambre à tour de rôle, panneau ouvert).
6. **Balayage des formes réfutées** : « infalsifiable » = 0 occurrence ; formes d'unicité mondiale = 0.
7. **Journal des mises à jour** : entrée « Version 61 » en tête (55 entrées) ; chambre « versions » = SHA-256 des octets du nouveau journal.
8. **llms.txt** : base corrigée du 10 novembre + entrée « Version 61 » en tête du récit des versions.
9. **Service worker** : cache `sophia-site-v49`.
10. **Rescellement complet** à la recette publique : précédent = sceau canonique v60.

## 3. Empreintes de la version

- Index : 2 266 209 octets, SHA-256 brut `4a9307d3784d78db49f55274c2ea90c94388a78418f03cfbeef6e51938b8fa4c`
- **Sceau canonique v61 : `6453bee466e00a816a7222b556abe54d94a85a063fe47d8ce5a68204c151f43b`**
- Sceau chaîné v61 : `d69236cc227e5371933a21c910c942b9134a3c68b8982c8f96b33b175fb6197a` (chaîné sur le canonique v60 `e64b47ef5cace6ee0ca570eb5412d7acd3f17db29588421dac5692635b7c9bfc`)
- Empreinte du contenu (E) : `cacd3a064b013960bead5f162a913717c67cdbaa591c75a08dd31122730f054f`
- Racine du cerveau : `6e2a115d43fa9f5221972118502856d62f00575d5574041d5b889e075fd47a5c`

## 4. Vérification au code

`verifie-v61.py` (dans ce paquet) : **56 contrôles, verdict global MATCH** — point fixe canonique, sceau chaîné, racine et niveaux du cerveau recalculés, chambres chaîne/versions/archives conformes, garde-fous hérités de la v60 (FAQ, Répertoire, Vision 32 images, don à 7 usages, aucun script externe, aucun traqueur, CSV du Répertoire conforme) et garde-fous v61 (ancrages des 15 et 16 novembre, replis alignés, pouls corrigé, ORCID au 16 novembre, llms.txt). Syntaxe des 51 blocs de script : 0 erreur (node --check).

## 5. Porte du rendu — PASSÉE, et deux défauts attrapés puis corrigés

Captures Chrome (paquet servi en local) inspectées visuellement : accueil clair, page entière, panneau Vérifier, sections Ancrage des 15 et 16 novembre (captures par élément), page Chercheur/ORCID, panneau Don (clair et sombre), mobile 390 px. L'auto-épreuve de la page elle-même conclut MATCH avec les nouveaux sceaux ; le DOM affiche le sceau canonique v61 et le compteur à 4 196.

Deux défauts ont été attrapés par la porte avant tout déploiement :

1. **Artefacts `\g<1>` / `\g<2>` visibles** dans les blocs à replis (première construction) : la fonction de remplacement regex du script de construction doublait les barres obliques du gabarit, figeant les références de groupes dans le texte. Corrigé à la source (`m.expand`), contrôle anti-régression ajouté au vérifieur, reconstruction complète.
2. **Digest affiché vide et date de mise à jour décalée** (défauts préexistants, présents en v60 en ligne) : le JS du site lisait `e.digest_cumul` alors que le fichier d'état nomme le champ `digest_cumule` — les spans de digest se vidaient au chargement ; et `mis_a_jour` en date seule (`2026-11-16`) s'affichait « 15 novembre 2026 à 19 h 00 » par le minuit UTC. Corrigés minimalement : lecture alignée sur `digest_cumule` (2 endroits) et `mis_a_jour` porté en datetime complet du gel (`2026-11-16T17:04:14-05:00`). Après correction, le DOM affiche le digest en entier et « 16 novembre 2026 à 17 h 04 ».

Réserve connue (héritée de la v60, inchangée) : le sous-panneau Répertoire rend à hauteur 0 dans Chrome sans tête ; son contenu est conforme dans la page chargée. La capture par élément de la carte ORCID échoue dans l'outil de capture (visibilité) ; le bloc a été vérifié visuellement (capture du panneau Chercheur) et son contenu relu au DOM.

## 6. Déploiement — BLOQUÉ par la permission de l'application GitHub (écart nommé, sans maquillage)

Provenance établie avant poussée : tête du dépôt `53241c0561245008bf23173d55f8dd01e7e4ac2d` (« Publication du site — v60 (spec-v60) ») ; les 6 petits fichiers au head sont octet-identiques aux copies du paquet v60 (SHA d'objet Git, 6/6 MATCH) et l'index servi était déjà prouvé identique au paquet v60. Les 7 fichiers v61 sont des modifications de cette base, sans divergence.

Tentatives, le 16 novembre 2026 :
- `github push-files` (7 fichiers) : **403 « Resource not accessible by integration »** à la création de l'arbre Git.
- `github call-tool create_or_update_file` (gel-montage.json, test) : **403 « Resource not accessible by integration »** également.

L'installation de l'application GitHub de Muse n'a pas l'écriture sur ce dépôt (la lecture fonctionne) — même blocage que celui consigné à la v60 (§6 de son rapport), qui avait été publié par l'interface web GitHub avec Alex. **Aucun fichier n'a été poussé ; le dépôt est inchangé (tête toujours `53241c05…`) ; le site en ligne demeure la v60.**

Publication restante (procédure habituelle) : téléverser par l'interface web GitHub, dans le dépôt `ALX4-VG-MasterClock/ALX4-VG-MasterClock.github.io`, branche `main`, les 7 fichiers du paquet `files/site-v61-20261116/` :
`index.html` (4a9307d3…), `sw.js` (0c2ddbc1…), `gel-montage.json` (a0ea0ff1…), `llms.txt` (65940c4c…), `assets/cerveau.json` (63e88312…), `assets/etat-chaine.json` (ab59a72f…), `assets/journal-mises-a-jour.json` (a3721fe9…). Message de commit suggéré : « Publication du site — v61 (replis alignés, archives rattrapées, ancrages des 15 et 16 novembre 2026) ».

Après publication : vérifier le servi (HTTP 200 ; SHA-256 de l'index servi = `4a9307d3…` ; sceau canonique servi = `6453bee4…`), puis capture Wayback de la version et inscription au registre des archives web — **non faits, en attente de la publication**.

## 7. Cron quotidien — référence corrigée

Le job `amelioration-site-web-quotidienne` (Étape 0) pointe désormais le paquet `files/site-v61-20261116/` avec le sceau canonique v61 (vérifié par relecture du job). Le texte inscrit l'état exact : paquet construit et vérifié, publication en attente ; tant que le servi diffère, l'Étape 0 conclura à l'écart nommé « v61 construit, publication en attente » et stoppera, selon sa règle.

## 8. Aucune autre action externe

Aucun autre envoi, aucune autre publication. Aucune base de données ajoutée, aucun traqueur : les règles du site tiennent.
