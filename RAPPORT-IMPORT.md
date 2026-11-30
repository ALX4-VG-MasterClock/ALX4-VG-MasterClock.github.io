# Rapport d'import — l'étage IA dans la version suivante du site

**Date :** 25 novembre 2026. **Décision d'Alex :** « on peut commencer par
le mettre direct dans la prochaine version du site web puis dans le fond
le nourrir à chaque jour par les versions et ce qu'on va y ajouter. »
**État :** paquet de chantier. Rien n'est publié, rien n'est déployé. La
porte reste la visite iPhone d'Alex + son go.

## 1. Ce que ce paquet est

`site-version-suivante-etage-ia-20261125/` = copie intégrale du paquet
v64 (`site-version-depot-public-20261125/`, 193 Mo) **plus** l'étage IA
intégré, **plus** la base du noyau complétée (§5). Taille : 238 Mo,
73 pages au manifeste, 254 actifs.

La v64 n'a pas été touchée. Empreintes de contrôle recalculées après les
travaux, identiques à avant : `assets/manifeste.json` `5f9cbd4d…`,
`index.html` `2405ba85…`, `assets/noyau/noyau-manifeste.json`
`06003abd…`. Différence entre les deux paquets, par `diff -rq` : la
nouvelle page, le dossier `assets/etage-ia/`, le noyau étendu, et les
trois fichiers de désignation (index.html, manifeste, sitemap) — rien
d'autre.

## 2. Cartographie retenue

Le paquet v64 est organisé en : pages HTML à la racine ; `assets/`
(style, js, noyau-index éclaté en `assets/noyau/chambre-*.json` +
`noyau-manifeste.json`, sémantique, lois, documents, données du cerveau
préparé) ; `assets/manifeste.json` (pages avec endroits et empreintes,
actifs, recette de neutralisation des sceaux affichés, sceaux) ;
`sitemap.xml`, `llms.txt`, `sw.js`.

L'étage s'insère comme le paquet insère déjà ses fonctions :

- **une page dédiée à la racine** : `chambre-du-cerveau.html`
  (64 545 octets), construite par le script conservé
  `chantier-etage-ia/construit-page-chambre-du-cerveau.py` à partir du
  harnais éprouvé du prototype (conversation ancrée, recherche hybride,
  chaîne locale chaînée par SHA-256, boucle de sauvegarde
  export/import) ;
- **un dossier d'actifs dédié** : `assets/etage-ia/` (99 fichiers,
  45,7 Mo) — les moteurs vendorés (wllama, Transformers.js/ONNX Runtime,
  crédits dans `CREDITS.md` qui suit), `recherche.js`, et le bundle
  `recherche-donnees.json` produit par la procédure d'alimentation (§7),
  accompagné de son `rapport-alimentation.json`.

Aucun reste propre à l'épreuve : ni l'adresse d'épreuve, ni aucune
mention « épreuve » ou « phase 1 » dans la page (vérifié : 0 occurrence).
L'interface parle au visiteur du site, en français, dans les termes du
site. Les identifiants internes de la conversation sont ceux de la
chambre (`chambre-du-cerveau/conversation-chainee`, base locale
`chambre-du-cerveau`).

## 3. La chambre du cerveau

Spécification d'Alex (25 nov. 2026, 13 h 18-13 h 19) : « une **chambre**
de plus » — la chambre du cerveau, parmi les chambres du site, la pièce
où la mémoire cumulative du site devient **le cerveau du site** : elle
cherche, répond et se souvient, et le reste du site s'y rattache.

Comment le paquet la présente (désignations inscrites par
`chantier-etage-ia/designations-chambre-du-cerveau.py`, aux formes du
paquet) :

- **liste descriptive de l'accueil** (index.html), après « Parle avec le
  site web SoPHIa » : « La chambre du cerveau — la pièce où la mémoire
  cumulative du site devient son cerveau : elle cherche dans tous les
  passages du site, répond à partir d'eux et montre ses sources —
  empreinte et chemin de Merkle à l'appui. » ;
- **liste-manifeste de l'accueil** : même entrée, avec l'empreinte de la
  page (`e2a106222e2a87ea4a42cdc3d85ab48a22ae587b29fe6b1dbbc5eef52fb327d6`)
  et ses 64 545 octets ;
- **bloc des endroits de l'accueil** : « La chambre du cerveau —
  5 endroits » (chambre-du-cerveau, cerveau-modele, cerveau-mesures,
  cerveau-conversation, cerveau-chaine), empreintes recalculées selon la
  recette du manifeste et revérifiées par le script avant inscription ;
- **manifeste** : entrée de page complète (panneau `chambre-du-cerveau`,
  5 endroits), étiquette de version « Version suivante (chantier, non
  publiée) — base Version 64 + la chambre du cerveau (étage IA) » ;
- **sitemap.xml** : entrée `chambre-du-cerveau.html`, lastmod 2026-11-25.

La page elle-même porte une section de présentation (« La pièce où la
mémoire du site devient son cerveau »), le champ annoncé (le site
entier), la borne et la porte : ce que le site ne tient pas, la chambre
le dit et montre la porte du relais courriel (lien vers ecrire.html).
Le prompt système d'ancrage du harnais est conservé tel qu'éprouvé —
répondre à partir des extraits retrouvés, le dire quand l'information
n'y est pas — et reformulé comme la voix de la chambre du cerveau.

**Alimentation par version :** la chambre est nourrie par la procédure
du §7 — à chaque version, son bundle est régénéré depuis le noyau du
paquet de cette version. Elle grandit avec le site, par les versions.

## 4. Concordance des passages (bundle ↔ noyau)

Vérifiée par script avant tout travail, sur la v64 : le bundle du
prototype et le noyau-index du paquet concordent **sans aucun écart** —
216/216 passages, identifiants identiques ; empreintes SHA-256, chemins
de Merkle, titre, page, ancre : zéro écart ; textes de l'extrait
identiques aux textes du noyau ; racine du bundle = racine du
noyau-manifeste =
`23ba423356aafdb6e5da35e8e71745a013eab0f19bcff4b137bbd05ac1e8533d` ;
l'index des segments couvre les 216 passages parents (1 040 segments).

Après complétion de la base (§5) et alimentation (§7), le bundle **de ce
paquet** porte la nouvelle racine `fe9a74f9…` et concorde avec le noyau
étendu de ce paquet (revérifié : racine du bundle = racine du
noyau-manifeste du paquet, 243 passages, 76 chambres représentées).

## 5. Couverture — la base, pratiquement aboutie

Critère d'Alex (25 nov. 2026, 13 h 24) : livrer « la base déjà première
et pratiquement aboutie » — tout le contenu du site indexé dans la
mémoire de la chambre ; ensuite, lui fait les améliorations au fil des
versions.

### 5.1 La recette du noyau, retrouvée et prouvée

La recette des passages (noyau-index-v0/construit-index.py) a été
revérifiée par reproduction exacte sur la v64 : 216/216 empreintes
(SHA-256 du JSON canonique {ancre, page, texte, titre}), 216/216 flux de
mots, vocabulaire de l'index inverse 8 560 = le nombre annoncé au
manifeste, racine de Merkle reproduite, et — porte la plus forte —
**les 59 fichiers chambres reproduits à l'octet** par
`chantier-etage-ia/complete-base.py --verifie-recette`.

### 5.2 Ce qui échappait, et le versement

Le noyau v64 couvrait 55 pages sur 72. Échappaient : 17 pages sans aucun
passage, plus 2 endroits de pages couvertes (index.html#foyers —
13 743 caractères sur les trois foyers ; evolution.html#jour —
1 327 caractères). Versés dans **ce paquet seulement**, par la même
recette (extraction des éléments d'endroits des pages, façon
get_text(separator=' ') — validée à l'égalité sur 198/217 textes
existants ; les 19 écarts sont expliqués : 10 stations du héros
d'index.html dont les identifiants ont été repris par les dégradés SVG,
l'endroit déclaré dynamique index.html#manifeste, et 8 grandes sections
dont la page a évolué après la construction de l'index) :

- **27 passages ajoutés** (ids 216-242) : agir-sur-mes-donnees.html
  (8 endroits — la page du parcours des droits, reconnectée),
  cerveau-coquillage.html (1), recherche.html (1),
  atelier-chiffrement.html (2), index.html#foyers (1),
  evolution.html#jour (1), et une passage par page entière (`<main>`)
  pour les 13 pages sans endroits au manifeste : ouverture, balado,
  accessibilite, errata, glossaire, kit-verification, note-c2pa, 404,
  edition-2026-11-04 à 07 (4), transparence-audit-unisson ;
- **17 chambres ajoutées** : 59 → **76 chambres**, 216 → **243 passages** ;
- les 216 passages anciens gardent identifiant et empreinte (vérifié
  par le constructeur, arrêt dur sinon) ; leurs chemins de Merkle sont
  recalculés dans l'arbre élargi ;
- **racine des passages : `23ba4233…` → `fe9a74f9950f458f822d7ed2f8b7281f2eff65ed02ce1bdad6a1a259011b1249`** ;
  vocabulaire de l'inverse : 8 560 → 9 448 ;
- l'index de recherche du site (`assets/recherche-index.json`) est
  étendu des mêmes 27 entrées (217 → 244) : la recherche du site et la
  chambre puisent à la même base ;
- les nouveaux passages portent `actions: []` — en fait le champ est
  omis, comme les éclats l'omettent quand il est vide ; le câblage des
  actions (libellés, mots déclencheurs) est éditorial : à faire à la
  publication (§8).

### 5.3 Couverture par chambre (noyau étendu de ce paquet)

| Chambre | Passages | Chambre | Passages |
|---|---:|---|---:|
| acces | 1 | accueil | 18 |
| aller | 12 | ancrage | 8 |
| application | 1 | articles | 1 |
| assurances | 7 | bris | 1 |
| calendrier | 10 | cameras | 5 |
| capsules | 2 | cerveau | 7 |
| chercheur | 4 | conditions | 3 |
| conditions-site | 10 | confidentialite | 1 |
| contact | 1 | decisions | 2 |
| depose-empreinte | 4 | don | 4 |
| donnees | 1 | droits | 2 |
| ecrire | 1 | edition | 1 |
| etat51 | 6 | evolution | 5 |
| explication | 3 | exposition | 7 |
| faq | 1 | fenetres | 1 |
| for | 4 | ingenierie | 1 |
| instance | 1 | memoire | 5 |
| meteo | 1 | methode | 3 |
| methode-30 | 1 | miroir | 3 |
| modes | 8 | parcours | 4 |
| partenaires | 6 | petitions | 1 |
| politique-site | 10 | preuves | 4 |
| recu | 1 | recus | 1 |
| registre | 1 | repertoire | 1 |
| sceller | 1 | suivi | 4 |
| suivi-familial | 6 | suspendu | 5 |
| temps | 1 | transits | 6 |
| transmission | 1 | transparence | 1 |
| verifier | 4 | vision | 1 |
| voir | 2 | recherche | 1 |
| ouverture | 1 | balado | 1 |
| accessibilite | 1 | errata | 1 |
| glossaire | 1 | kit-verification | 1 |
| note-c2pa | 1 | atelier-chiffrement | 2 |
| 404 | 1 | edition-2026-11-04 | 1 |
| edition-2026-11-05 | 1 | edition-2026-11-06 | 1 |
| edition-2026-11-07 | 1 | agir-sur-mes-donnees | 8 |
| cerveau-coquillage | 1 | transparence-audit-unisson | 1 |

**Total : 76 chambres, 243 passages.**

Toutes les chambres du paquet sont représentées dans le bundle de la
chambre du cerveau : 76/76. Son champ est le site entier, comme spécifié
par Alex (25 nov. 2026, 13 h 19).

### 5.4 Le registre des conditions — couvert en entier

Précision d'Alex (25 nov. 2026, 13 h 20) : la base comprend le contenu
des conditions d'utilisation lues chaque jour et versées au site.
Vérifié, pièces à l'appui — le registre publié dans le paquet est
**couvert en entier** par les passages indexés, endroits contre
endroits :

| Page du registre | Endroits au manifeste | Passages au noyau |
|---|---|---|
| conditions.html (le registre des conditions) | 3 | 3 (ids 152-154, ~13 241 caractères) |
| conditions-site.html (conditions du site) | 10 | 10 (ids 119-128) |
| politique-site.html (politique du site) | 10 | 10 (ids 129-138) |
| confidentialite.html | 1 | 1 (id 36) |
| **Total** | **24** | **24** |

La page du registre annonce « Onze documents lus en entier » : les onze
documents de plateformes sont rendus comme le texte publié du registre,
et c'est ce texte publié qui est indexé. Aucun fichier séparé des textes
complets des plateformes n'existe dans le paquet — il n'y a donc rien de
plus à verser pour le registre tel que publié. Si les textes complets
des conditions devaient un jour être versés comme fichiers au paquet,
leur indexation suivrait la même recette à l'alimentation suivante.

## 6. Angles morts restants — nommés et chiffrés

Ce qui suit est dans le paquet mais **n'est pas** dans la mémoire de la
chambre, parce que le verser exige une autre recette ou une décision —
laissé en items, selon le critère d'Alex, plutôt que versé en silence :

1. **La bibliothèque des lois** — `assets/lois/` : 19 PDF, 20,7 Mo. Le
   noyau tient un passage qui la présente (chambre donnees, id 39,
   38 732 caractères) mais pas le texte des lois elles-mêmes. Pour les
   verser : extraction de texte des PDF (autre recette), découpage en
   passages par loi/article, puis la chaîne habituelle. Décision et
   chantier séparés.
2. **Les feuilles du labyrinthe** — `assets/labyrinthe.json` :
   42 feuilles questions/réponses (81 241 octets) de la conversation
   préparée de cerveau.html. Elles sont couvertes par les vecteurs
   sémantiques du site (`assets/semantique/`), pas par le bundle de la
   chambre. Pour les verser : les traiter comme des passages (même
   recette, source JSON au lieu des pages) à une alimentation.
3. **Les modèles de documents** — `assets/documents/` : 29 fichiers
   Markdown, 235 366 caractères (modèles de lettres et de demandes). Ce
   sont des gabarits à remplir, pas des réponses ; les verser ou non est
   une décision (ils nourriraient les réponses « comment rédiger »).
   Techniquement : même recette, extraction directe du texte.
4. **Les médias** — 4 balados (mp3) et 5 vidéos : aucun texte indexé
   sans transcription. Les textes des capsules existent par ailleurs au
   dossier ; les verser = décision + rattachement aux pages.
5. **Les données vivantes** — `assets/journal-depots.json` (le registre
   des dépôts, vide à ce jour), `assets/etats-jours.json` (les états
   scellés des jours) : elles changent par nature ; l'endroit
   evolution.html#jour qui les présente est, lui, versé (§5.2). Les
   données elles-mêmes se verseraient par version, à l'alimentation, si
   décidé.
6. **Les données du cerveau préparé** — `assets/arbre-cerveau.json`,
   `assets/echos.json`, `assets/paliers.json`, `assets/cerveau.json`,
   `assets/coffre.json`, `assets/recherche-index.json` (l'index plein
   texte, dont le noyau dérive) : des structures de fonctionnement du
   site, pas des passages de réponse.

## 7. L'alimentation — le régime par version, livré et éprouvé

Procédure construite dans `chantier-etage-ia/alimentation/`
(README.md y donne la chaîne complète) :

```sh
python3 alimente-etage.py \
  --paquet <paquet-de-la-version> \
  --sortie-bundle <paquet>/assets/etage-ia/recherche-donnees.json \
  --rapport <paquet>/assets/etage-ia/rapport-alimentation.json
```

Extraction depuis le noyau du paquet → segmentation (≈180 mots,
chevauchement ≈40, garantie 500 jetons) → vectorisation MiniLM
multilingue avec **cache de vecteurs** (seuls les textes nouveaux sont
calculés) → bundle (segments dédupliqués, int8 base64, empreintes et
chemins de Merkle pris au noyau) → **rapport des racines**.

**Épreuve à sec sur la v64** (rien écrit dans la v64) : le bundle
reproduit celui du prototype éprouvé — passages et segments égaux champ
par champ, 1 040/1 040 segments réutilisés du cache, 0 calculé, racine
identique `23ba4233…` ; seuls `construit_le` et `source_passages`
diffèrent, par nature.

**Alimentation réelle de ce paquet** (le bundle de `assets/etage-ia/`
est son produit, pas une copie) : 243 passages, 1 164 segments bruts,
1 135 uniques, 1 055 réutilisés, 109 calculés, 1 934 784 octets ;
ancienne racine `23ba4233…` → nouvelle racine `fe9a74f9…` — le détail
est dans `assets/etage-ia/rapport-alimentation.json`.

**Incident consigné :** la première écriture de la complétion avait
produit un manifeste du noyau listant 84 chambres pour 76 fichiers (les
codes multi-endroits répétés dans la liste). Le contrôle dur de
l'extracteur d'alimentation (ids contigus, comptes) a arrêté la course
avant tout usage ; le constructeur a été corrigé et ré-exécuté —
idempotent, racine inchangée, 243/243 passages conservés. Aucune donnée
n'a été perdue ni mélangée ; la trace est gardée ici à dessein.

## 8. Ce qui reste à sceller et à faire à la publication

Ce paquet est un chantier : les sceaux de la v64 y ont été laissés tels
quels à dessein. À la publication (après la visite iPhone d'Alex et son
go), il faudra :

1. **re-sceller le manifeste** : sceau du manifeste, sceau canonique du
   noyau, sceau chaîné de version, racine du cerveau et racine des
   passages affichées, et les champs dérivés (le manifeste de ce paquet
   porte déjà les empreintes recalculées des actifs changés et ajoutés —
   116 ajouts, 60 recalculs, 254 actifs — mais son sceau reste celui de
   la v64) ;
2. **recalculer les empreintes touchées par les désignations** :
   index.html (page et endroits modifiés par les listes ajoutées) ;
3. **ancrer la nouvelle racine dans Bitcoin**, comme chaque version ;
4. **mettre à jour les metas `manifeste-sceau`** des pages (la nouvelle
   page porte encore, en chantier, le sceau du manifeste v64) ;
5. **brancher le chrome complet de la nouvelle page** : menus par page
   et onglets dynamiques du paquet (la page de chantier porte la forme
   statique ; la navigation par page du site est dynamique) ;
6. **câbler les actions des 27 nouveaux passages** (libellés et mots
   déclencheurs, travail éditorial aux formes des 21 passages porteurs
   actuels) ;
7. visite iPhone d'Alex du paquet complet, puis son go de publication.

## 9. Contraintes du site — tenues

- **Aucune base de données, rien gardé côté site** : la conversation de
  la chambre vit dans l'appareil du visiteur (chaîne locale, boucle de
  sauvegarde par fichier à lui), comme éprouvé.
- **Aucun secret côté client.**
- **Aucun CDN à l'exécution pour l'étage** : moteurs et bibliothèques
  sont vendorés dans `assets/etage-ia/`. Les **poids des modèles**
  (génération Qwen2.5-0.5B ~0,49 Go ; embeddings ~135 Mo) viennent de
  Hugging Face au premier chargement, comme éprouvé au prototype — dit
  tel quel dans la page (section des mesures) et ici.
- **Tailles** : aucun fichier de l'étage ne dépasse 25 Mo (le plus gros :
  `vendor/compat/wasm/wllama.wasm`, 17 641 894 octets). Les seuls
  fichiers du paquet au-dessus de 20 Mo sont les morceaux préexistants
  du modèle sémantique du site (24 000 000 octets chacun, sous la limite
  de 25 Mo), inchangés depuis la v64.

## 10. Le temps dans la base

Le pourquoi de la base, posé par Alex (25 nov. 2026, 13 h 25) : le
modèle qu'il crée doit **réparer les problèmes connus de l'IA** — le
vectoriel qui rapproche sans prouver, le contexte qui se perd. La base
ajoutée ne porte donc pas seulement les contextes : elle porte la
mémoire cumulative chaînée **et son temps** — chaque entrée datée,
l'auto-datage, les racines ancrées. État des lieux, pièces à l'appui.

### Ce qui porte le temps

1. **Chaque entrée de la conversation est datée et scellée avec sa
   date.** Dans la chambre importée (`chambre-du-cerveau.html`,
   fonction `ajouterEchange`), l'entrée naît ainsi : `{seq, ts,
   question, reponse, sources, prev, hash}` avec
   `ts = new Date().toISOString()` posé à la création, **avant** le
   calcul du hash — la date est dans le contenu scellé, et la
   revérification (`verifierChaine`) recalcule avec le ts stocké :
   toucher à la date casse le sceau. C'est l'auto-datage de la
   spécification, confirmé dans le harnais importé, pas seulement au
   prototype.
2. **Les manifestes sont datés et chaînés.** Le manifeste du site porte
   `date : 2026-11-25` et le sceau de la version précédente (champ
   `precedent`) : les versions forment elles-mêmes une chaîne datée.
   Le manifeste du noyau porte la même date.
3. **Les racines sont ancrées dans Bitcoin, et l'ancrage les date.**
   Les preuves OpenTimestamps publiées du site sont dans
   `assets/jetons/` (7 fichiers `.ots` : ancrages hebdomadaires des
   empreintes du 18 octobre au 22 novembre 2026, plus un ancrage live
   du 16 novembre) ; les en-têtes des blocs attestés sont tenus dans
   `assets/entetes-bitcoin.json` (récupérés le 23 novembre 2026, deux
   sources publiques comparées octet par octet, double-SHA-256
   revérifié au chantier). Une racine ancrée hérite du temps du bloc.
4. **Les états des jours sont des pièces datées.**
   `assets/etats-jours.json` tient l'état scellé de chaque jour,
   construit depuis les seules pièces datées du paquet — et l'endroit
   `evolution.html#jour`, versé à la base par la complétion (§5.2), est
   celui qui le présente : la chambre sait répondre du temps du site.
5. **Le temps de fabrication est inscrit.** Le bundle porte
   `construit_le` (2026-11-25T18:37:43.933Z) et le rapport
   d'alimentation sa propre date de génération : quand la mémoire de la
   chambre a été construite est une donnée, pas une rumeur.

### Écarts à la spécification — ce qui ne porte pas de date, chiffré

1. **Aucun passage ne porte sa propre date : 243/243.** Les champs d'un
   passage sont {id, page, ancre, titre, panneau, texte, mots,
   empreinte, merkle} — ni date d'écriture, ni date d'entrée au noyau.
   Les 27 passages de la complétion ne portent pas davantage de date
   d'ajout : seule la date du manifeste, au jour près, couvre
   l'ensemble. Conséquence nommée : la chambre ne peut ni trier par
   fraîcheur, ni répondre « qu'est-ce qui a changé depuis telle date »
   passage par passage. Fermer cet écart exigerait un champ de date
   dans la recette des empreintes (le JSON canonique {ancre, page,
   texte, titre}) — une décision et une racine de nouvelle génération :
   à trancher par Alex, pas fait ici.
2. **Aucun segment ne porte de date : 1 164/1 164** — ils héritent du
   passage, qui n'en a pas.
3. **La nouvelle racine des passages (`fe9a74f9…`) n'est pas encore
   ancrée** : son temps prouvé est celui du rapport d'alimentation ;
   l'ancrage Bitcoin se fait à la publication (§8), comme pour chaque
   version.
4. **Le ts de la conversation vient de l'horloge de l'appareil du
   visiteur.** Auto-datage scellé — toute modification après coup se
   détecte — mais pas un horodatage de confiance : une horloge déréglée
   ou reculée avant le scellement y entre telle quelle, et la chaîne du
   visiteur n'a pas d'ancrage externe par défaut. La voie existe dans
   le paquet : déposer l'empreinte de tête de sa chaîne au dépôt public
   (la page depose-empreinte.html de la v64, reprise ici).
5. **Granularité inégale** : les manifestes datent au jour ; l'heure
   n'existe que dans les constructions (bundle, rapport) et dans la
   chaîne de conversation.

## 11. Problème → apport : construire d'abord ce qui manque

Principe de construction posé par Alex (25 nov. 2026, 13 h 26) :
« apporter déjà en partant la construction faite pour être ce qui
manque » — la base se spécifie depuis l'inventaire des manques de l'IA
(le dossier d'Alex). Pour chaque manque : ce que la construction de ce
paquet apporte dès le départ, pièce à l'appui, et ce qui manque encore,
nommé. Aucune ligne ne prétend un apport que le paquet ne contient pas.

| Manque de l'IA | Apport dès la construction (pièce dans le paquet) | Ce qui manque encore |
|---|---|---|
| **Mémoire qui repart à zéro** | La conversation est une chaîne chaînée par SHA-256, persistée dans l'appareil du visiteur (IndexedDB, couche durcie : réessai sur connexion fraîche, resynchronisation sans trou) et **réinstallable** : export en fichier (structuré et texte), réinstallation après revérification en entier. Pièces : `chambre-du-cerveau.html` (`persisterChaine`, `analyserImport`, `installerImport`) ; épreuves du prototype, RAPPORT-INTEGRATION §9-§10. | L'éviction WebKit (stockage effacé après 7 jours sans interaction) borne la persistance ; la sauvegarde est manuelle, décidée par l'utilisateur — pas de copie automatique. |
| **Contexte qui se perd** | La reprise est construite : `construireMessages()` rétablit le contexte depuis la chaîne restaurée ou importée, avant la première nouvelle question. | L'historique renvoyé au modèle est borné (`MAX_HISTORIQUE_ENVOYE = 10`) : la chaîne entière est conservée et revérifiable, mais ne tient pas dans la fenêtre du modèle — reprise fidèle à la preuve, partielle pour la génération. |
| **Provenance perdue** | Chaque réponse affiche ses sources — titre, extrait, **empreinte SHA-256 complète, chemin de Merkle, racine** — et chaque échange est scellé **avec les identifiants de ses sources** (champ `sources` de l'entrée). Pièces : panneau des sources de la page ; empreinte et Merkle par passage dans le bundle. | La provenance est à l'échange, pas à la phrase : le modèle peut réciter un extrait sans le citer ligne à ligne. Les actions des 27 nouveaux passages ne sont pas câblées (§8). |
| **Travail invérifiable** | La chaîne se revérifie par recalcul intégral (`verifierChaine`) ; les racines des passages sont publiées et ancrées dans Bitcoin (preuves `.ots`, en-têtes revérifiés — §10). | La chaîne du visiteur est détectable-à-la-falsification, pas impossible à refaire de zéro : sans ancrage externe de sa tête, une chaîne entièrement réécrite ne se distingue pas. La nouvelle racine du paquet attend son ancrage (§8). |
| **Erreurs qui disparaissent avec les conversations** | La chaîne garde les entrées telles quelles — aucune réécriture ; une correction est une nouvelle entrée. L'import d'une chaîne falsifiée est refusé, motif nommé (éprouvé au prototype : un caractère falsifié → refus à l'entrée nº 1, « hachage recalculé différent »). | Le refus est global : pas de réparation partielle d'une chaîne abîmée. Une réponse fausse du modèle reste dans la chaîne — visible, datée, attribuée : c'est le principe, et sa limite. |
| **Temps qui ne prouve rien sans ancrage** | Auto-datage scellé de chaque entrée, manifestes datés et chaînés, racines ancrées dont le bloc donne le temps (§10). | Les écarts du §10 : passages sans dates individuelles (243/243), ts d'horloge locale, ancrage de la nouvelle racine à venir. |
| **Vectoriel qui rapproche sans prouver** | Recherche **hybride** : le vectoriel propose, le lexical (BM25) contrôle, la fusion classe — et la preuve ne vient jamais du vecteur : elle vient de la chaîne (empreinte + chemin de Merkle affichés et recalculables). Le mode de recherche est affiché ; si le moteur vectoriel tombe, le repli lexical est affiché, jamais simulé. Pièces : `assets/etage-ia/recherche.js`, bundle. | Les vecteurs restent des approximations (quantification int8 ; fidélité cosinus 0,99997 mesurée en phase 2 sur le corpus v64, **non remesurée** sur le corpus étendu). Le modèle d'embeddings vient de Hugging Face au premier chargement ; il n'est pas dans le paquet (§9). |
