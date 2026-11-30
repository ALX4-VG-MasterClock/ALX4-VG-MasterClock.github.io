# Rapport — v64, passe accroche de la page du dépôt (25 novembre 2026)

Paquet : `files/site-version-depot-public-20261125/` — **À PUBLIER, rien n'est en ligne.** Le servi v63 est inchangé (index relu après la passe : SHA-256 `01a25ce39829086eed8569eb03770da107b31499d712f47879e3a02edee100bc`, identique à l'état d'avant la construction de la v64).
Directive d'Alex : 25 novembre 2026, 09 h 01 — accroche de la page du dépôt, ses mots : « Ne vous faites pas copier — sécurisez votre travail avec la blockchain. » Consignée au journal des propositions du goal, section Décisions d'Alex.

## Ce qui est fait

- **L'accroche est en tête de `depose-empreinte.html`** : un paragraphe en forme de titre (classe `de-accroche`, corps large et gras, style local à la page), placé immédiatement après l'en-tête de section et **juste au-dessus de l'encadré des bornes**. Ponctuation ajustée seule, comme permis : « Ne vous faites pas copier. Sécurisez votre travail avec la blockchain. » (attribut `data-en` : « Don't get copied. Secure your work with the blockchain. »).
- **Aucun conflit de rôles** : le titre technique de la page reste l'en-tête §V « Dépose ton empreinte » ; l'accroche est un élément distinct, en dessous de lui. Rien n'a été renommé ni déplacé.
- **La précision honnête n'est pas doublée** : l'encadré des bornes, déjà en tête de page, dit exactement ce qu'il fallait — seule l'empreinte (SHA-256) se dépose, jamais le travail lui-même ; le site ne garde rien d'autre ; le dépôt prouve l'existence au plus tard à la date inscrite et la détention, il ne prouve ni la création ni la propriété (« Déposer l'empreinte d'une œuvre ne la rend pas tienne »). L'accroche arrive donc avec sa borne visible immédiatement dessous, en pleine taille, pas en petits caractères.
- **Propagation, discipline du paquet** : miroir de l'accroche dans le passage du noyau (`assets/recherche-index.json`, entrée `depose-empreinte.html#depose-empreinte`) ; phrase ajoutée au résumé de l'entrée v64 du journal des mises à jour (58 entrées, les autres intactes) ; clause ajoutée aux 3 occurrences de l'entrée v64 de `llms.txt` (triplication préexistante, amendée uniformément). Reconstruction par le script de chantier `construit-v64-depot-accroche.py` (copie de la passe Bitcoin, mécanique inchangée) : éclats régénérés, cerveau recalculé, manifeste et empreintes recalculés, tableau de l'index rafraîchi, rescellement complet.

## Sceaux du paquet (finaux, après rescellement)

- Manifeste (72 pages, 231 endroits, 138 actifs) : `6c86ea9847b475cb49237822016879a0ccb932a878c1daed4d1dc1097803d3d4`
- Sceau canonique du noyau : `f8591ddbdadf0a34a34bf32ffbfd37d079d4426e0e77504f26cd47e1ffca8f8a`
- Sceau chaîné de la version : `01bbe4a2b7531c9a729ade64b77ce6802cfc8ea54444f308c43ae3a4d5b547bf`
- Racine du cerveau : `4e1a4b4f52e6bcb540c401829604602103104133834b771699fb8a9b73011950`
- Racine de Merkle des passages du noyau : `23ba423356aafdb6e5da35e8e71745a013eab0f19bcff4b137bbd05ac1e8533d` (216 passages, 8 560 mots indexés — un mot global de plus : l'accroche)
- Empreinte de la page du dépôt : `977c130ed425f4b8e07529466eed8d8c82ecb45befeab6f9fe164855bfefd178` (120 240 octets)

## Épreuves — relancées après la passe, comparées à la base relevée avant

- **Kit autonome du paquet** (`kit-verifier.py`) : **MATCH complet** — manifeste chaîné, 72 pages, 231 endroits, 138 actifs, canonique et chaîné MATCH. Identique à la base.
- **Journal des dépôts** (`test-journal-depots.py`) : **11/11 PASS**. Identique.
- **Vérificateur de dépôt** (`tests/test-depot-public.cjs`) : **11 PASS, 0 ÉCHEC**. Identique.
- **Suite du cerveau p6** (`test-cerveau-p6-v64-bitcoin.mjs`, PAQUET = ce paquet) : **240 PASS, 3 ÉCHEC** — les trois échecs nommés préexistants, lignes de résultats identiques à la base au détail près (deux « jour », liés à la passe de publication ; « noyau + action : arbre de Merkle », détail inchangé).
- **Suite refonte p6** (`verifie-refonte-p6-v64-depot-bitcoin.py`) : **143 PASS, 5 ÉCHEC** — les cinq échecs nommés préexistants, noms et détails identiques à la base. Seule ligne différente de toute la batterie : le contrôle budget (PASS) de la page du dépôt, 119 807 → 120 240 octets — la conséquence mécanique de l'ajout, toujours très sous le plafond de 400 000.

**En attente** : la visite d'Alex sur iPhone, puis son go de publication. Rien n'a été publié, rien n'a été envoyé, le servi n'a pas été touché.
