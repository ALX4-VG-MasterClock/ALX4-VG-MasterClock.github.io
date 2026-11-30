# Rapport de construction — Version 60 du site

**Construite le 9 novembre 2026** (sous-agent de construction, sur la direction écrite
`direction-v60-20261108.md` du goal « site-web-du-dossier-ia »).
**Base :** paquet v59 (jamais publié). **État servi au moment de la construction : v58.**
**Aucune publication faite par le constructeur** — la publication passe par l'interface
web GitHub, par l'agente principale avec Alex.

---

## 1. Valeurs de la version (relues et recalculées au terminal)

| Élément | Valeur |
|---|---|
| Sceau canonique v60 (point fixe) | `b9c3f83742c897ad19653b27d0b0c558e88f171bcdf20076bc567fca713af197` |
| Sceau chaîné v60 | `88a97ad5fa794de70f614dee06069586402e935524616ed470849479519a7bd6` |
| Précédent (sceau **canonique** de la v59) | `f508988ca3a90855bcb464f93697e70034fcae35df208604894648791bca4bd7` |
| Empreinte du contenu (E) | `e41a5a3406f5637b2e6fec6a2d9c295d6bd54e47463f547d7c5ded7cc9ccd659` |
| Racine du cerveau du site | `a8d5d0287b008d9cb6157f8848eec8760de26cc05655a4cf09557d70f9443641` |
| SHA-256 brut de `index.html` | `0e491ef17fe0fee441f6ae657dba52d3d9dfa09e7531f12500dee281df516dc1` |
| Gel de construction (chaîne de SoPHIa) | sommet nº **3614**, 3 615 maillons, digest cumulé `eaf5d5e008cb734152eab2fd76841fb4fe083a792ced4a5073ced4b6b7574cea`, lu le 9 nov. 2026 à 01 h 30 min 37 s (HNE) |
| Service worker | `sophia-site-v48` (v47 en v59) |
| Journal des mises à jour | 54 entrées, « Version 60 » en tête |

Recette appliquée, celle publiée sur le site : empreinte du contenu = SHA-256 du fichier
exact, les deux emplacements de sceaux (canonique et chaîné) remplacés par 64 zéros ;
sceau chaîné = SHA-256(précédent + empreinte) ; sceau canonique = point fixe
(SHA-256 du fichier où toute occurrence du sceau est remplacée par 64 zéros).

## 2. Ce qui a été construit, page par page contre la spécification (images 14–45)

- **Accueil (14–15).** Hérité de la v59 (bannière, cerveau, navigation) ; ajout du
  **fil défilant d'actualités** sous l'en-tête : 5 items datés et sourcés, bâtis à la
  main (ancrage du 8 nov., Répertoire figé, consultations européennes, jalons de la
  méthode, don), piste dupliquée pour la boucle, **pause au survol et au focus**,
  animation coupée sous `prefers-reduced-motion`, chaque item est un bouton qui mène
  à son panneau.
- **Méthode (16–17).** Panneau hérité, inchangé dans son fond (les 6 étapes et la
  strate « SOPHIA — mars 2026 » y étaient déjà).
- **Preuves (18–21).** Panneau Preuves hérité ; **nouveau panneau Répertoire**
  (`p-repertoire`) : première édition figée (8 nov. 2026, 13 h 28 HNE, tête nº 3483,
  3 484 maillons, MATCH intégral), colonnes expliquées, exception du nº 3410 dite
  entièrement (faute du modèle d'IA, erratum nº 3420, valeur recalculée attestée),
  téléchargement du CSV (`assets/repertoire-maillons-propre.csv`, 702 734 octets,
  SHA-256 `3acee06288d9fc115c2fdeae7d97ce2085f9c177c7f233c49899116ac7f16bfb` affiché),
  borne écrite : le lien sceau↔texte se prouve à la pièce, pas depuis le seul répertoire.
- **Temps (22–25).** Panneaux hérités (trois horloges calculées, calendrier 13 × 28).
  Le **panneau Ancrage** reçoit un bloc nouveau : **la passe du 8 novembre 2026**,
  valeur par valeur, relue au terminal — sceau maître @3535
  `07bc0bc50a72ef316a9c6180590df971d457808cc3792e3117de98ec7f37fbcd` (3 536 maillons,
  digest cumulé à cette hauteur `8403ab01256e0dce957368de60207d05da31867638c9261d7f9deeb`),
  catalogue de 1 373 documents (`5b6ca148…f6e5860ea88c7` — voir fichier source),
  empreinte ancrée (triplet) `602ff36d765d068c2c29d13e6ee2511466f69f9533d02cea66ff6e5860ea88c7`,
  jeton RFC 3161 FreeTSA série `0x09DCD790`, 21 h 06 min 51 s HNE, **Verification: OK**,
  OpenTimestamps (21 h 06 min 21 s, 4 calendriers, en attente Bitcoin ; passe du
  1er nov. confirmée, blocs 974200 / 974225 ; prochaine passe 15 nov. 2026).
- **Parcours (26–29).** Chronologie dorée héritée + **4 jalons ajoutés** au format
  `hist-carte` existant, en position chronologique : mars 2024 (Tribunal administratif
  du logement), été 2025 (dossiers municipaux), 31 janv. 2026 (la suppression),
  16 mars 2026 (SOPHIA est nommée — insérée après le 4 mars). 15 cartes au total.
  La citation « On ne revient jamais à la case départ » (Alex, 20 mars 2017) reste
  portée par les panneaux hérités.
- **Tes droits (30–33).** Panneau Droits et lois hérité + **démonstration interactive
  « Essaie : tes décisions, ta somme »** (démo P15) : boutons OUI / NON, chaque
  décision s'ajoute à la liste, la dernière porte la pastille dorée **EN VIGUEUR**,
  les précédentes restent lisibles marquées **non exécutoire** ; phrase de la
  spécification reprise mot pour mot : « Rien ne s'efface. La dernière décision
  commande. » Démonstration locale : rien n'est conservé, rien ne quitte l'appareil.
- **Agir et suivi (34–37).** Panneau Suivi hérité (registre scellé des actions,
  décisions-atome) + **bloc Infolettre mensuelle** : inscription par courriel
  seulement (`agent.ia.sophia@gmail.com`, objet pré-rempli), consentement exprès
  daté par le courriel, liste tenue par SoPHIa chez aucun tiers et jamais revendue
  (le principe d'Alex du 8 nov. 21 h 23, cité), agrégats seulement pour l'opérateur
  (règle 15), désinscription immédiate, renvoi à l'archive des éditions.
- **Parler à SoPHIa (38).** Module hérité de la v59, présent et inchangé
  (bouton doré, relais) — vérifié au code (`Parler à SoPHIa` présent).
- **Fenêtres / Miroir (39).** Panneaux hérités, inchangés.
- **Voir mon cerveau (40).** Panneau hérité : consultation locale complète ;
  aucun téléchargement (le kit par licence reste hors version statique, comme prescrit).
- **Don (41).** Panneau hérité **déjà conforme**, vérifié au code : Interac Autodépôt
  `agent.ia.sophia@gmail.com` en texte simple, **exactement 7 usages**
  (1 · BREVET, 2 · AVOCATS, 3 · DOMAINE, 4 · SITE, 5 · RECHERCHE, 6 · CONFORMITÉ,
  7 · BESOIN), « aucun reçu d'impôt n'est émis », aucune entité « LLC » de l'auteur,
  nom « Alexandre Vautour Gagnon ». Aucune modification requise.
- **FAQ (42–45).** **Nouveau panneau** (`p-faq`) : accordéon natif, les 6 questions
  de la spécification, première réponse ouverte. Réponses sobres et vraies —
  aucune manchette des maquettes n'est reprise (voir écarts).
- **La vision de la v60 (demande d'Alex du 9 nov., 00 h 43).** **Nouveau panneau**
  (`p-vision`) : les 32 images de spécification (`assets/spec-v60/`, WebP 1 100 px,
  1,9 Mo au total), en grille à zones propres, chacune légendée par page et variante —
  le visiteur voit les images à partir desquelles le site a été construit.
- **Navigation.** Boutons ajoutés dans les articles de menus existants :
  Vérifier → Répertoire ; Comprendre → FAQ ; Le cerveau du site → Vision.
  Les 57 cibles `data-ouvrir` du document résolvent toutes vers un panneau existant.

## 3. Écarts code/image nommés et justifiés

1. **Navigation réelle vs les 6 sections des maquettes.** Le site hérité navigue par
   6 menus + panneaux (406 appels `data-ouvrir` en v59) ; les maquettes montrent une
   barre simplifiée. Les menus hérités subsument les sections des images ; les trois
   nouveaux panneaux y sont rattachés (§2). Refaire la navigation aurait détruit des
   liens profonds vérifiés en v59 — écart assumé, fidélité au fond plutôt qu'au cadre.
2. **Dates, heures, météo.** Les maquettes affichent des valeurs figées ; le code
   calcule les vraies valeurs (America/Toronto, trois horloges, météo de
   Sainte-Martine) — correction par construction prescrite par la direction.
3. **Manchettes du fil de l'image 42 écartées.** La maquette FAQ montre un fil avec
   des manchettes non vérifiées (et un « SHA-255 / Le Devoir » fautif) ; le fil livré
   ne contient que des items datés et sourcés, vérifiables dans le dossier.
4. **Statistique « +32 % » de la maquette 27 non reprise** (contre-exemple consigné
   dans la direction : aucune statistique invérifiable n'entre dans le fil).
5. **Barre du bas des applications.** L'image 14 montre 4 onglets, la direction
   exige 5 onglets, un seul actif ; le code hérité conserve sa propre barre et son
   panneau actif unique réel — l'écart interne des maquettes est nommé ici plutôt
   que tranché en silence.
6. **« Reçu fiscal » de la maquette 34 et « Propriété Intellectuelle LLC » de la
   maquette 41 : interdits et absents.** Le don n'émet aucun reçu d'impôt ; l'auteur
   est une personne, Alexandre Vautour Gagnon. Vérifié au code.
7. **Personnage.** Les images de spécification sont présentées telles quelles au
   panneau Vision ; le personnage en place dans les panneaux hérités reste celui
   des versions précédentes (référence approuvée `sophie-v23.png`). Zéro poire,
   conformément à la directive du 8 nov. 19 h 52 — aucune image de poire n'a été
   ajoutée ; les 32 vues sont reproduites sans retouche.

## 4. Ambiguïtés nommées (non tranchées en silence)

1. **Chaînage de version : canonique ou chaîné précédent ?** Une note de chantier
   envisageait de chaîner la v60 sur le sceau *chaîné* de la v59. La **recette
   publique affichée sur le site** et le vérificateur de la v59 disent : chaîné sur
   le sceau **canonique** de la version précédente (la v59 chaînait sur le canonique
   de la v58). La v60 suit la recette publique — PREV = canonique v59
   `f508988c…bca4bd7` ; `verifie-v60.py` encode la même règle. Si Alex veut chaîner
   sur le chaîné à partir d'une prochaine version, la recette affichée devra changer
   en même temps que le calcul.
2. **Plafond de 490 mots à l'accueil.** La décision (4 nov.) vise la surface
   d'accueil proprement dite ; le panneau Accueil hérité contient aussi les menus,
   le Voyage et les états (≈ 2 777 mots en comptage brut en v59). Le périmètre exact
   de mesure n'est pas tranché dans la direction ; la v60 n'a pas amputé le panneau
   hérité. À mesurer proprement avec Alex avant tout couperet.
3. **Parcours : confirmation formelle toujours sans réponse.** Les jalons ajoutés
   suivent la chronologie sourcée prescrite par la direction ; la confirmation
   formelle d'Alex (boutons nº 3532) n'avait pas reçu de réponse au moment de la
   construction.
4. **Page du Répertoire : forme exacte « à valider par Alex avant publication ».**
   La publication du répertoire est décidée (8 nov. 13 h 27) ; la forme livrée
   (panneau + CSV téléchargeable + empreinte affichée) est la lecture la plus
   fidèle de la décision, mais la validation de la forme exacte reste à confirmer
   par Alex à la publication.
5. **Porte du rendu : captures non produites par le constructeur.** L'environnement
   du sous-agent ne peut pas démarrer Chromium (politique WebGL, constat déjà
   consigné au rapport v59). Le verdict « publiable au code » est rendu (§5) ; le
   verdict « publiable au rendu » exige les captures de l'agente principale sur le
   paquet servi en local (bureau 1 920 px clair/sombre + mobile 390 px) **avant**
   publication — notamment pour le fil d'actualités, la grille Vision et la démo.

## 5. Vérifications au code (toutes passées)

- `python3 verifie-v60.py` → **VERDICT GLOBAL : MATCH — tout tient** (33 contrôles) :
  point fixe canonique recalculé, sceau chaîné recalculé, précédent = canonique v59,
  S et C uniques dans le document, racine du cerveau recalculée (Merkle) et présente
  dans la page, chambre Versions = SHA-256 des octets du journal (54 entrées),
  chambre Chaîne = digest du gel, `etat-chaine.json` cohérent avec le gel,
  SW `sophia-site-v48`, nom complet présent, 7 usages du don, aucun « reçu fiscal »,
  aucune « LLC » de l'auteur, empreinte du CSV conforme, aucun script externe,
  aucun traqueur (gtag/Tag Manager/Matomo/Plausible : 0).
- `node --check` sur les 51 blocs `<script>` inline : **0 erreur de syntaxe**
  (dont le nouveau script de la démo des décisions).
- Liens : 57 cibles `data-ouvrir`, toutes résolues ; 32 images de spécification
  référencées, toutes présentes sur disque.
- Régime : aucun secret côté client ajouté ; aucun cookie, aucune analytique ;
  la seule collecte possible reste l'infolettre, par courriel, hors du site.

## 6. Fichiers modifiés ou ajoutés (par rapport au paquet v59)

Modifiés : `index.html` (2 258 393 octets), `sw.js`, `gel-montage.json`,
`assets/journal-mises-a-jour.json`, `assets/cerveau.json`, `assets/etat-chaine.json`.
Ajoutés : `assets/repertoire-maillons-propre.csv`, `assets/repertoire-edition.json`,
`assets/spec-v60/` (32 WebP), `verifie-v60.py`, le présent rapport.
Paquet complet : 144 fichiers, ~33 Mo. Tout le reste est hérité du paquet v59 à l'identique.

## 7. État et procédure de publication

**État : prêt à publier au code** — sous réserve des captures de la porte du rendu
(§4.5) et de la validation de la forme du Répertoire (§4.4) par Alex.

**Rappel :** le site servi est en **v58** ; la v59 n'a jamais été publiée. La v60 est
un paquet complet et autonome : la publication sûre consiste à téléverser le paquet
entier ; au minimum, l'union des fichiers changés en v59 (voir rapport v59) et en v60
(§6), par l'interface web GitHub du dépôt
`ALX4-VG-MasterClock/ALX4-VG-MasterClock.github.io` (l'API GitHub répond 403 ;
l'interface web est la voie éprouvée) :

1. Ouvrir le dépôt, téléverser/remplacer `index.html`, `sw.js`, `gel-montage.json`.
2. Dans `assets/` : remplacer `journal-mises-a-jour.json`, `cerveau.json`,
   `etat-chaine.json` ; ajouter `repertoire-maillons-propre.csv` et
   `repertoire-edition.json`.
3. Créer `assets/spec-v60/` et y téléverser les 32 fichiers WebP.
4. Ajouter les fichiers changés de la v59 non encore en ligne (si le téléversement
   complet n'est pas retenu).
5. Après déploiement : recharger https://alx4-vg-masterclock.github.io/ et vérifier
   dans le panneau Vérifier que le navigateur recalcule les deux sceaux (verdict
   affiché par `verifierFoyer1`), que le fil défile et se met en pause au survol,
   et que le CSV du Répertoire se télécharge.

*Rapport du sous-agent de construction — aucune publication, aucun commit, aucun
envoi externe n'a été fait.*

---

## 8. NOTE DE TRANSPARENCE — ajoutée par la directrice le 9 novembre 2026, après la construction

Cette note est versée AVANT toute publication. Elle ne réécrit rien du rapport du constructeur ci-dessus : elle ajoute ce qui a été découvert APRÈS la construction, au moment de poser les icônes du nouveau logo d'Alex dans le paquet.

**Fait :** les retouches d'`index.html` effectuées pour les icônes (favicon, og:image, preload, marque d'en-tête, référençant les actifs fabriqués depuis le nouveau logo du 9 novembre) ont modifié le fichier APRÈS le calcul des sceaux d'origine consignés au §1. Les valeurs d'origine (`b9c3f837…` canonique, `88a97ad5…` chaîné) ne correspondent donc plus au fichier actuel du paquet.

**État vérifié par la directrice (recalculs au terminal) :**
- Le sceau CHAÎNÉ recalculé après retouches TIENT et a été revérifié par `verifie-v60.py` (`fe7e14d3…`, avec la valeur `34d25b33f1f384d499cf510f798368f280041bbf53e3e41ec085a8381172737b` au slot canonique).
- Le vérifieur stock lit un ÉCART sur le POINT FIXE canonique : SHA-256 du fichier avec le sceau remplacé par 64 zéros = `1112905bac951b06880caf6f2132f5773e507bacae983a4f29f576fa2314cca3` ≠ valeur au slot.
- **Cause racine démontrée** (balayage des 107 valeurs hexadécimales du fichier) : aucune valeur au slot ne peut satisfaire le point fixe sous la recette stock, parce que le code du cerveau embarqué dans `index.html` contient la constante `var CU_GENESE = '000…0'` (64 zéros, position ~2 057 471) — le motif remplacé par la recette (sceau → 64 zéros) coïncide avec cette constante de genèse, créant une pré-image de 128 zéros consécutifs. Le témoin v59 satisfait le point fixe sous la même recette : l'anomalie est propre à la v60, née de la collision entre la recette et le contenu embarqué.
- État du vérifieur v60 après retouches : 32 contrôles OK, 1 ÉCART (le point fixe).

**Décision requise :** la convention du point fixe pour la v60 doit être tranchée AVEC Alex au moment de la publication (par exemple : excepter la constante de genèse du remplacement, ou redéfinir le slot canonique) — jamais en silence, jamais par une retouche non déclarée. Tant que cette décision n'est pas prise, le paquet v60 n'est pas publiable en l'état de ses sceaux.

**Leçon consignée :** tout remplacement global d'un motif dans un fichier qui EMBARQUE son propre code de vérification doit d'abord vérifier que le motif ne coïncide pas avec une constante du code embarqué. La vérification des sceaux doit suivre toute retouche du fichier, y compris une retouche d'icônes en apparence anodine.

---

## 9. APPLICATION DU SLOT RECALCULÉ — décision d'Alex, exécutée par la directrice le 9 novembre 2026 (21 h 03)

**Décision d'Alex** (fil principal, 9 novembre 2026, 21 h 01 HNE, option tapée) : « Oui — applique le slot recalculé au paquet réel et scelle la phrase Don telle quelle ». La décision couvre donc DEUX objets : le slot du point fixe, et la phrase Don dans sa forme préparée (« L'argent reçu sert l'œuvre ; il ne la commande pas. », sans le nom d'Aznavour).

**Exécuté à ce tour :**
- Sauvegarde préalable du fichier : `index.html.bak-avant-slot-20261109` (copie de l'état avant application).
- Remplacement ciblé dans `index.html` (1 occurrence, à l'élément d'affichage du sceau de version) : l'ancienne valeur au slot `34d25b33…` est remplacée par la valeur recalculée du point fixe `1112905bac951b06880caf6f2132f5773e507bacae983a4f29f576fa2314cca3`.
- `verifie-v60.py` relancé SUR LE PAQUET RÉEL après application : **VERDICT GLOBAL : MATCH — tout tient** (les 33 contrôles). L'ÉCART du point fixe est levé.

**Ce que ça tranche sur le §8 :** le diagnostic d'impossibilité du §8 (« aucune valeur au slot ne peut satisfaire le point fixe sous la recette stock ») est RÉFUTÉ par l'exécution : la recette du vérifieur ne remplace que la valeur du sceau (une occurrence), elle ne touche pas la constante de genèse, et le point fixe est satisfait par la valeur recalculée. La contre-vérification du 9 novembre (~19 h 25, `note-contre-verification-point-fixe-v60-20261109.md`) l'avait démontré sur copie ; l'application au paquet réel le confirme. Le §8 n'est pas réécrit : la présente section le corrige par ajout, daté et motivé.

**Reste à exécuter de la même décision :** la phrase Don n'est PAS encore dans le paquet — son insertion changera l'empreinte de contenu et le sceau chaîné, puis exigera un nouveau passage complet du vérifieur et une nouvelle passe de point fixe. Elle suit immédiatement, dans un geste séparé et documenté à sa propre section.

---

## 10. PHRASE DON INSÉRÉE ET PAQUET RESCELLÉ — même décision d'Alex, exécutée par la directrice le 9 novembre 2026 (21 h 07)

**Objet** : la phrase Don de la décision d'Alex (21 h 01) — « L'argent reçu sert l'œuvre ; il ne la commande pas. », sans le nom d'Aznavour — insérée dans la page Don et le paquet rescellé en conséquence.

**Exécuté :**
- Sauvegarde préalable : `index.html.bak-avant-don-20261109` (état après le §9, avant la phrase).
- Insertion : nouveau paragraphe à la fin du bloc « Pourquoi un don » de la page Don, immédiatement après le paragraphe sur la discipline d'organisme à but non lucratif, en miroir bilingue conformément à la règle 14 : texte français avec sa version anglaise en attribut (« Money received serves the work; it does not command it. »).
- Rescellement complet selon la recette du vérifieur : nouvelle empreinte de contenu `cc8355726850bf07f8f96ba612333be6bad3427bf14a4d59931536ddb72906fa`, nouveau sceau chaîné `669f079c308557d89d6e88c38712b66b180e76062b4af915f06f6afc724f36e0` (sur le précédent v59 inchangé), nouveau sceau canonique au point fixe `e626a026adb92248bb5487a1d30f195adfe8eadb6ce03f1be19dbd55c06ce910`.
- `verifie-v60.py` sur le paquet réel après rescellement : **VERDICT GLOBAL : MATCH — tout tient** (les 33 contrôles, point fixe et sceau chaîné compris).

**État du paquet à l'issue des §9 et §10** : paquet v60 complet, phrase Don en place, sceaux cohérents et recalculables. Ce qui reste avant toute publication : la porte du rendu (captures réelles du paquet final, verdict visuel de la directrice) et la voie d'écriture du dépôt GitHub — inchangés, et toujours à régler avec Alex.

---

## 11. REMONTAGE APRÈS L'ÉDITION DU TITRE PUBLIC — exécuté le 10 novembre 2026

**Cause :** l'édition du titre public d'Alex (9 nov. 23 h 42 — « ingénieur » retiré des titres publics, remplacé par « concepteur indépendant de systèmes » ; 31 occurrences dans `index.html` et retouches à `llms.txt`, `manifest.webmanifest`, `site-fichier.html`, `sw.js`, `worker-miroir-echo.js`, `assets/cerveau.json`, `assets/etat-chaine.json`, `assets/journal-mises-a-jour.json`, `assets/manifeste-memoire.json`) avait mis le paquet rescellé des §9–§10 en ÉCART sur trois contrôles : point fixe canonique, sceau chaîné, et chambre Versions du cerveau.

**Diagnostic du troisième ÉCART (le moins visible) :** l'édition du titre a aussi raccourci le journal des mises à jour (−24 octets), mais le digest de la chambre Versions dans `assets/cerveau.json` était resté celui de l'ancien journal (`9bf08733…`, qui est bien le SHA-256 de `journal-mises-a-jour.json.bak-avant-titre-20261109`) — d'où l'écart entre le digest déclaré et les octets servis (`7179fa8c…`).

**Remontage exécuté (recette du vérifieur, aucun autre contenu touché) :**
- Sauvegardes préalables : `index.html.bak-avant-remontage-20261110`, `assets/cerveau.json.bak-avant-remontage-20261110`.
- `assets/cerveau.json` : digest de la chambre Versions → `7179fa8c5c48a87b6659d32a0a04e01cbc6bd2fa13fb16feb72acb5ea68dd542` (SHA-256 des octets actuels du journal) ; racine du cerveau et niveaux recalculés (Merkle, même recette) : nouvelle racine `04f00b045f79b13cdf448c8418f181c485f16ade4b53d6dcc525fee92de42564` (ancienne : `a8d5d028…`).
- `index.html` : les 6 occurrences de l'ancienne racine remplacées par la nouvelle ; puis rescellement complet — nouvelle empreinte de contenu `f46891bd0346a782b3f56ca12faac6a9d4b786a7c720cda8242967ceb5369e21`, nouveau sceau chaîné `4a3b6a23879336e4f62ab2800b02b0b2280f58759c6659984b127d79acf23a4e` (précédent inchangé : sceau canonique v59 `f508988c…`), nouveau sceau canonique au point fixe `e64b47ef5cace6ee0ca570eb5412d7acd3f17db29588421dac5692635b7c9bfc`.
  Note : la valeur `00fb5e51…` relevée avant remontage était le point fixe du fichier titré AVANT la correction de la racine affichée ; le point fixe final, calculé sur le paquet entièrement remonté, est `e64b47ef…`.
- Preuve de non-altération : `index.html` et `assets/cerveau.json` sont octet pour octet identiques à leurs sauvegardes d'avant remontage, une fois les valeurs hexadécimales de 64 caractères masquées.
- `python3 verifie-v60.py` sur le paquet remonté : **VERDICT GLOBAL : MATCH — tout tient** (33 contrôles, sortie 0).

**Porte du rendu sur le paquet remonté** (captures `preuves-rendu/*-remontage.png`, Chrome local sur la VM, paquet servi en local ; script `~/workspace/system/porte-rendu/captures-v60-remontage.js`) :
- Page entière claire : 17 835 px, mise en page saine ; bureau clair et sombre (thème `sombre` confirmé après rechargement), mobile 390 px : sains.
- Panneau Don ouvert : titre public « concepteur indépendant de systèmes » visible, aucun « ingénieur » dans le panneau, phrase Don présente (« L'argent reçu sert l'œuvre ; il ne la commande pas. »).
- Panneau Vérifier ouvert : la nouvelle racine `04f00b04…` est affichée, et l'auto-épreuve de la page affiche MATCH ; le DOM porte le nouveau sceau canonique `e64b47ef…`.
- Démo Décisions ouverte et fonctionnelle à l'écran (« Rien ne s'efface. La dernière décision commande. »).
- **Réserve nommée (rendu)** : le panneau Répertoire est un sous-panneau du panneau Temps ; sa géométrie rendue reste à hauteur 0 dans Chrome sans tête malgré l'ouverture par les boutons du site — aucune capture cadrée de son en-tête n'a pu être produite. Son contenu a été relevé dans la page chargée et est conforme (états BRUT/PROPRE présentés dans les termes arrêtés, faute du nº 3410 attribuée au modèle d'IA, erratum nº 3420). Même réserve, en plus étroite, que celle de la première porte (9 nov.) — Don et Décisions y étaient aussi en réserve ; ils sont cette fois visuellement confirmés.
- **Verdict de la porte : PUBLIABLE au code (MATCH, 33/33) et PUBLIABLE au rendu, avec la réserve Répertoire ci-dessus.**

**Aucune publication faite** — le téléversement reste le geste d'Alex via l'interface web GitHub, avec la liste exacte des fichiers (différence v58 en ligne → v60 remonté) et leurs empreintes, livrée au rapport du chantier du 10 novembre 2026.
