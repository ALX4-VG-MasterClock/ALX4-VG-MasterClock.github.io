# Rapport de construction — version 64 : le dépôt public des empreintes, revérifiable par Merkle

Construit le 25 novembre 2026, sur le GO d'Alex donné le même jour à 08 h 03
(« la reproductibilité sur mon site web doit être faite »), pour la proposition
qu'il a lui-même portée le 23 novembre 2026 (22 h 21–22 h 31) : le site comme
infrastructure publique d'ancrage extérieur pour les mémoires des gens —
sans récolte, sans monétisation.

**État : À PUBLIER.** Rien de ce paquet n'est en ligne. La publication reste
un acte séparé : visite d'Alex sur son iPhone, puis son go.

## Point de départ revérifié (le servi d'abord)

- Index servi (https://alx4-vg-masterclock.github.io/) relu frais le
  25 novembre 2026 : 344 211 octets, SHA-256
  `01a25ce39829086eed8569eb03770da107b31499d712f47879e3a02edee100bc`.
- Sceau canonique affiché de la v63 : `a393517c3e62b4b99c410266be68677e394dc494a2fb4c5d57102bba4a6e665a`,
  recalculé MATCH par la recette publique (occurrences → 64 zéros → SHA-256),
  2 occurrences.
- Le paquet local `site-version-suivante-20261124/` est identique à l'octet au
  servi pour les 7 fichiers clés comparés ; la copie de travail en hérite.

## Ce qui est construit

1. **La page « Dépose ton empreinte » complétée** (elle portait déjà, depuis la
   v49, l'outil de calcul local et le dépôt par courriel) :
   - section **« Le registre public des dépôts »** (`#depot-registre`) : la
     signification d'abord (un ancrage extérieur, public, daté, recalculable,
     qui ne demande de croire personne), ce que le registre garde et ne garde
     pas, le registre lui-même — **honnêtement vide, aucun dépôt reçu** — et la
     racine de Merkle du registre vide, affichée :
     `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`
     (le SHA-256 de la chaîne vide, publié avant toute feuille pour que la
     première se revérifie contre un état qui existait avant elle). À
     l'ouverture, la page relit le registre et affiche sa revérification.
   - section **« Revérifier un dépôt — par son chemin de Merkle »**
     (`#depot-verifier`) : le visiteur colle un SHA-256 ; la page refait son
     chemin jusqu'à la racine publiée et revérifie la chaîne des sceaux.
     Trois verdicts distincts — **MATCH**, **ÉCART**, **ABSENT** — plus le
     refus de format. Tout en local : le code vérifié ne part nulle part.
   - la phrase d'inscription est corrigée : **par lots, au prochain passage
     de publication** — aucun instantané promis ; c'est l'entrée au registre
     qui date, pas l'envoi.
2. **Le journal des dépôts** (`assets/journal-depots.json`, structure 2) :
   champ `merkle` ajouté — recette complète publiée dans le fichier même
   (feuille = SHA-256 du JSON canonique {date, empreinte, etiquette, seq} ;
   nœud = SHA-256 des hexadécimaux concaténés ; niveau impair, dernier
   dupliqué ; chemins publiés par seq), racine du vide, et champ d'entrée
   optionnel `etiquette` (un repère choisi par le déposant — jamais un nom).
   La chaîne des sceaux, la genèse et les entrées (aucune) sont inchangées.
   *Tension nommée* : la spécification publiée à la v49 disait « aucun champ
   libre » ; l'étiquette optionnelle est l'ajout de la demande d'Alex pour
   cette version — elle est documentée comme telle dans le fichier.
3. **Le moteur** `assets/js/depot-public.js` (nouvel actif) : registre rendu
   depuis le fichier public, revérification complète (chaîne + Merkle +
   chemin publié), fonctions pures éprouvées sous node.
4. **Le câblage** : les deux sections entrent au manifeste (230 endroits) et
   au noyau du site (215 passages, racine `92f1973f705107b6ac24b8fce0bc0fec8866be8107208df18c3c4ede96ccc25f`) —
   la page du dépôt se retrouve par la recherche du site et par son cerveau ;
   entrée au journal des mises à jour (JSON + flux Atom) ; libellés v64
   (manifeste, cerveau, cache du service worker, llms.txt) ; le tableau du
   manifeste dans l'index rafraîchi pour la page du dépôt (sa ligne et son
   bloc d'endroits étaient périmés d'une génération au servi — réparés ici
   pour cette page ; les autres lignes du tableau gardent leur état du servi).

## Sceaux du paquet

- Sceau du manifeste : `4ca8fd6acef4d9e27a8222e4a03e238aef9cfa44cf1f0e8af3fbc235c858645e`
  (le sceau affiché dans les pages est égal au sceau du manifeste — vérifié).
- Sceau canonique : `236b66aeb75aa6e5d3f736f2ef764393e1c6252ec59f3e2b81a9cce48e3c34b5`
- Sceau chaîné : `6fa7443b1f5fc8066126d61f6c52fef26a995a91995dfd674cf9ed644ce548c2`
  (chaîné sur le canonique de la v63, affiché au slot « précédent »).

## Épreuves

- **Kit de vérification autonome du paquet : MATCH complet** — manifeste
  chaîné, 72 pages, 230 endroits, 137 actifs, canonique et chaîné MATCH.
- **Journal des dépôts** (`test-journal-depots.py`) : 11/11 PASS.
- **Vérificateur de dépôt** (épreuve nouvelle, registre de test local jamais
  versé au registre réel) : 11/11 PASS — MATCH (dont saisie en majuscules),
  ABSENT, ÉCART sous trois formes (sceau brisé, racine fausse, chemin faux),
  FORMAT, et le registre réel vide (racine du vide recalculée, tout code
  ABSENT).
- **Suite p6 du cerveau** (copie adaptée, adaptations signalées en ligne :
  137 actifs, 230 endroits, 215 passages) : **240 PASS, 3 ÉCHEC**, tous nommés :
  - 2 échecs « jour » : l'appareil des états par jour (`assets/etats-jours.json`,
    17 jours) n'a pas été avancé à la v64 — il relève du passage quotidien de
    publication, comme à chaque version ; l'entrée de journal de la v64 y
    paraîtra quand la version sera publiée, avec ses pièces du jour.
  - 1 échec « noyau + action » : la question « arbre de Merkle » fait désormais
    remonter en tête la page du dépôt (son texte porte l'arbre du registre,
    c'est le cœur de cette version) et propose son action « Déposer mon
    empreinte » — là où la v63 n'offrait que la porte du courriel. Différence
    de classement assumée et nommée, pas un bris de mécanisme.
  La suite d'origine sur le paquet v63, relancée en contrôle : 243/0.
- **Refonte p6** (copie adaptée au paquet) : 144 PASS, 2 ÉCHEC — exactement la
  base du servi, les deux échecs préexistants nommés (« texte des panneaux
  conservé », « coffre : résumés intacts »), aucun échec nouveau.
- La couche sémantique (vecteurs P1) reste à 213 endroits : une génération de
  retard, comme à l'étage du noyau — les deux nouvelles sections se trouvent
  par le noyau et la recherche plein texte dès cette version.

## Ce qui reste, côté agente (fil principal)

- La **réception des dépôts par courriel** : à l'arrivée d'un message
  « EMPREINTE — » (relais courriel, le seul pont site ↔ agente), verser
  l'entrée au journal (seq, date, empreinte, étiquette éventuelle, sceau
  chaîné), recalculer racine et chemins, et publier au lot suivant.
- Le **premier dépôt sera le dépôt d'épreuve de SoPHIa**, vérifié de bout en
  bout avant tout dépôt de visiteur (dit sur la page).
- À la publication : visite iPhone d'Alex, son go, puis le passage quotidien
  avancera les états par jour (les 2 échecs « jour » se ferment là).
- L'ancrage public de la racine du registre (Bitcoin, RFC 3161) suivra le
  régime des sceaux du site dès la première feuille.

Chantier : `~/workspace/goals/site-web-du-dossier-ia/hidden_files/chantier-depot-public/`
(constructeur `construit-v64-depot.py`, régénérateur d'éclats éprouvé par
reproduction à l'identique des éclats de la v63, épreuves adaptées et nouvelle).
