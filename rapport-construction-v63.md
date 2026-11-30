# Rapport de construction — version 63 du site (23 novembre 2026)

**Statut : CONSTRUITE, NON PUBLIÉE.** Ordre d'Alex du 23 novembre 2026, 15 h 05 : « fais la soixante deux là puis construis la soixante-trois. Qu'on va finir durant la journée. » La v62 a été publiée le même jour et vérifiée MATCH au servi (index 2 270 041 octets, SHA-256 `0bce2f8df3d7adc5b25f67943b1885bd98b2c7037937cd56df38f04927d39527` ; commits `a17dee4` racine et `99a20ce` assets ; dépôt à 185 commits). La publication de cette v63 reste un acte séparé, sur l'ordre d'Alex — rien n'a été publié, envoyé ni déposé par cette construction.

Chantier tenu : les priorités zéro de la fiche `fiche-construction-v63-p0-20261123.md` (goal site-web-du-dossier-ia), tirée du rapport de recherche du 23 novembre 2026 au matin. Construction par `construit-v63.py` (dans ce paquet), sur copie du paquet v62 ; chaque remplacement est compté et asserté.

## Gel de montage (lu sur la chaîne au moment du build)

- Chaîne : **4 631 maillons**, sommet **nº 4630**
- Sceau de tête : `d34dea7e82fe8f7ffc642d7f6033e156c8ed11abeccf8b2c5affdaa4cfeba064`
- Digest cumulé : `146aa51e7d47eaa49b23586343b820d41b5255b06d7ff40b732343cbd4d28f84`
- Horodatage du gel : `2026-11-23T15:59:13-05:00` (America/Toronto)
- Répertoire des maillons régénéré au gel : 4 631 lignes, exception du nº 3410 marquée `3410-erratum-3420` ; kit autonome : **MATCH — 4 631 maillons revérifiés**.

## Sceaux de la version

- **Sceau canonique v63 : `60e435c8610b2ec3bbd37bbabaf66e207459e50f04dd6a09865b1ec3eebfc8a7`** (point fixe revérifié : SHA-256 de la page, slot canonique à zéros, redonne le sceau)
- Sceau chaîné v63 : `22795f6e1bf3173ddf1b3253eb525d9851425103666566f4503f15c6598efc33` = SHA-256(canonique v62 + empreinte du contenu)
- Empreinte du contenu (deux slots à zéros) : `5bdf31958511acac7a0613376d873229c0b53daa68d46ad78632f402bcfb38f4`
- Précédent chaîné : canonique v62 `6c34e623493e073ca3b57961d598e9a3b5d83eb69ae9c89143eea5023ae982e1`
- Racine du cerveau : `2c4a927a0285b1294bb92539aa6ce4a8232b1d566464c346ebc4e6a67865ec0e` (affichée ×6 ; chambre Archives inchangée — 23 captures, digest `23ed04ec…` recalculé identique)
- Index : 2 281 587 octets. Cache du service worker : `sophia-site-v63`.

## Contenu P0 livré

1. **Écran d'accueil plat** (`id="accueil-plat"`, inséré avant `<main id="voyage">`) : premier H1 de la page — « Tes données, la Loi 25, et une preuve d'antériorité que tu peux recalculer » — deux paragraphes en langage simple (le droit de la Loi 25 et le moyen manquant ; la chaîne du site elle-même, « aucune base de données : rien à fuiter »), traductions `data-en` sur les textes statiques. Le H1 du Voyage (« Déjà à toi ») est rétrogradé en H2. Le `<title>` et `og:title` portent la même formulation descriptive.
2. **Mini-vérificateur « casse-la toi-même »** dans ce premier écran : mini-chaîne de 4 enregistrements, sceaux `SHA-256(sceau précédent + texte)` calculés dans le navigateur via `crypto.subtle`, boutons « Modifier l'enregistrement nº 2 », « Supprimer l'enregistrement nº 3 », « Réinitialiser ». JavaScript pur, aucune librairie externe, aucun appel réseau, rien d'enregistré. Logique éprouvée hors navigateur (même algorithme, Node) : MATCH à l'état initial, brisure localisée au nº 2 après modification, brisure après suppression, MATCH après réinitialisation ; syntaxe du script vérifiée (`node --check`).
3. **Jetons RFC 3161 publiés** : 7 fichiers `.tsr` réels du dossier, copiés octet-identiques dans `assets/jetons/` et liés depuis le panneau Ancrage avec nature et date — ancrages hebdomadaires des 18 et 25 octobre, 1er, 8, 15 et 22 novembre 2026 ; ancrage en direct du 16 novembre 2026. Empreintes des copies (SHA-256) :
   - `ancrage-hebdo-jeton-2026-10-18.tsr` — `ed18ac63b0ea5a7b80d9ad1f585e3213d907c0c2d504d5add38f48096d96b8af`
   - `ancrage-hebdo-jeton-2026-10-25.tsr` — `7d0c86c9946ca832be02adc3e634983ca8ea3b7b6ef6282091a2c5cbd2f76dd0`
   - `ancrage-hebdo-jeton-2026-11-01.tsr` — `859458855a9ec4489db2b73c4712404f8e4512132227a0a2d85cb39e21c1ba1b`
   - `ancrage-hebdo-jeton-2026-11-08.tsr` — `914dbe9a7f66ba4ebbecf324ac7820d226686423cb2ce5925245c43de6074b35`
   - `ancrage-hebdo-jeton-2026-11-15.tsr` — `324d26b7ec555ce6714f297964b75a8ff4d16783b84cee2dab101c52d9409909`
   - `ancrage-live-jeton-2026-11-16.tsr` — `40786670312bbbd310ef470d8bee54937dd8818bedb2588cca200d03903cf44e`
   - `ancrage-hebdo-jeton-2026-11-22.tsr` — `1558f80c02d937035a34b3a53645341c9accefb73b79aee27f975f3b978f41c2`
4. **Textes « 19 captures » corrigés** : les 3 occurrences disent désormais **23 captures** (liste canonique de la chambre Archives, v7 à v61, instantané `20261119203415`) ; l'énumération du panneau Ancrage est complétée (v55, v58, v60, v61, heures de Toronto) ; la cellule « Capture / état » nomme la v61 comme plus récente (19 novembre 2026, 20 h 34 min 15 s UTC, sceau canonique v61) ; les **deux** listes statiques des captures (panneau Évolution et repli statique de la couche des sceaux) sont complétées des mêmes 4 entrées.
5. **Bibliothèque des lois — C-8 devenu loi** : note datée du 23 novembre 2026 en tête de l'introduction de la bibliothèque : sanction royale le 15 juin 2026, **L.C. 2026, ch. 9** ; partie 1 (télécommunications) en vigueur depuis la sanction ; partie 2 édictée, pas encore en vigueur. La note dit sa borne : le texte officiel de la loi n'est pas encore déposé dans `assets/lois/` — aucune ligne de bibliothèque ni empreinte n'a été fabriquée.
6. **Frise des versions** : item v62 ajouté — publiée le 23 novembre 2026 ; capture Wayback **demandée le 23 novembre 2026, non confirmée** (réponse 000 à la demande) — aucune capture v62 n'est affirmée nulle part dans la version, et la chambre Archives reste à 23 captures.
7. Replis et proses de la chaîne au nouveau gel (13 replis maillons, 4 replis sommet, digest, date de mise à jour, 4 proses, notes FR/EN), grille des chambres et jonction recalculées, journal porté à 57 entrées (tête « Version 63 »), flux Atom régénéré, entrée `llms.txt` ajoutée en tête des versions.

## Contrôles

- `verifie-v63.py` (dans ce paquet, indépendant du build) : **68 PASS, 0 ÉCHEC** — gel, journal, racine Merkle recalculée, point fixe du sceau, chaînage sur le canonique v62, replis, nouveautés v62 conservées, sections (192 avec id, 213 au total), ancres internes 0 morte (324 liens), 112 assets référencés tous présents, XML valides, cache SW, llms, répertoire et son exception 3410, et les contrôles P0 dédiés (accueil plat avant le Voyage, premier H1 descriptif, mini-vérificateur complet, 7 jetons présents/liés/identiques, « 19 captures » absent, C-8 loi, chambre simulation absente).
- Kit autonome sur le répertoire régénéré : **MATCH** (4 631 maillons).
- Loi des trois fois appliquée avant de déclarer fini : passe 1 — ajout des traductions `data-en` du nouvel écran et de l'`og:title` descriptif (reconstruit, recontrôlé) ; passe 2 — aucune mention « version 62 » au présent ne subsiste, « ADN numérique » inchangé (×24, contenu ancien seulement) ; passe 3 — la seconde liste statique des captures repérée et complétée (reconstruit, recontrôlé 68/68).

## Écarts et restes nommés

- **Wayback v62 non confirmée** : capture demandée le 23 novembre 2026, réponse 000 ; les textes de la v63 sont écrits pour rester vrais sans elle. À redemander/revérifier avant ou après la publication de la v63.
- **Chambre « La simulation a un prix » NON intégrée** : textes prêts (`chambre-simulation-textes-v63.md`, `angle-section-simulation-v63.md`, goal site-web-du-dossier-ia) mais jugement encore chez Alex — 0 occurrence dans la v63, vérifié.
- **Chambre « L'ADN numérique » NON intégrée** : brouillon non jugé (`chambre-adn-numerique-textes-v63-brouillon.md`) ; la locution préexistante dans le contenu ancien reste inchangée (×24).
- **Monde du QG NON intégré** : Alex indécis (23 novembre 2026, 15 h 07) — il veut le pousser plus loin d'abord.
- **Texte officiel de la loi C-8 (L.C. 2026, ch. 9) non déposé** dans `assets/lois/` : la v63 corrige la citation par une note datée, sans fabriquer de pièce.
- **Mini-vérificateur** : logique éprouvée hors navigateur et syntaxe vérifiée, mais non exécuté dans un navigateur réel à la construction — à confirmer au premier passage de rendu après publication.
- **Publication** : non faite, par consigne. Le paquet est prêt à publier tel quel sur l'ordre d'Alex.
