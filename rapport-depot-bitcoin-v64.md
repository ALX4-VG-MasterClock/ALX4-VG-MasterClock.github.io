# Rapport — v64, extension dépôt Bitcoin et recadrage des deux voies (25 novembre 2026)

Paquet : `files/site-version-depot-public-20261125/` — **À PUBLIER, rien n'est en ligne.** Le servi v63 est inchangé.
Directives d'Alex : 25 novembre 2026, 08 h 39 (« Il faut qu'on se serve de mon site web aussi pour déposer les empreintes autant sur Bitcoin que sur mon site web ») et 08 h 54 (l'architecture du site d'abord, complète et autonome ; OpenTimestamps direct en voie additionnelle). Les deux sont consignées au journal des propositions du goal, section Décisions d'Alex.

## 1. Inventaire — ce qu'un visiteur pouvait déjà faire (avant cette extension)

- **ancrage.html** : les preuves du site lui-même (blocs Bitcoin 971491–971630), leur vérification complète dans le navigateur (en-têtes embarqués), le retour visiteur avec son fichier .ots (« Reviens avec ta preuve »), et une section qui envoie le visiteur estampiller chez le tiers opentimestamps.org. Aucun estampillage accompli sur place.
- **depose-empreinte.html** (construit le matin même) : calcul local de l'empreinte, dépôt au registre public par le relais courriel, registre affiché, vérificateur de chemin de Merkle dans le navigateur. Elle mentionnait l'ancrage (OpenTimestamps, RFC 3161) mais ne contenait **aucun outil .ots** : le visiteur ne pouvait ni estampiller, ni télécharger une preuve, ni la mettre à niveau depuis la page.
- **Famille t12** : registre local (localStorage) du cerveau du visiteur — aucun rapport avec Bitcoin.

Pièce manquante identifiée : l'estampillage lui-même, accompli depuis la page. C'est elle qui a été construite — rien de ce qui existait n'a été refait.

## 2. Construit

**Le moteur `assets/js/depot-bitcoin.js`** (nouvel actif du manifeste) : client OpenTimestamps écrit à la main dans les conventions du site — la bibliothèque javascript-opentimestamps 0.4.5 a été rejetée (dépendances anciennes, `request` déprécié, ~33 Mo) au profit d'un module unique auto-hébergé, sans aucun CDN, comme le reste du site. Il analyse, fusionne, sérialise et met à niveau les arbres de preuve OpenTimestamps ; il soumet l'empreinte aux quatre calendriers publics (a.pool et b.pool.opentimestamps.org, a.pool.eternitywall.com, ots.btc.catallaxy.com — CORS ouvert confirmé sur les quatre) ; chaque échec est nommé, jamais silencieux. Fonctions pures éprouvables hors navigateur, câblage de page gardé séparément.

**La section `#depot-bitcoin` de la page du dépôt** : champ d'empreinte (avec reprise de l'empreinte calculée par l'outil du site), bouton d'estampillage, relevé calendrier par calendrier, téléchargement de la preuve .ots, état honnête de la preuve (en attente → complétée), outil de mise à niveau du fichier .ots sur place, et les voies de revérification nommées (le panneau Ancrage du site, « Reviens avec ta preuve », et le « Verify » d'opentimestamps.org). Rien ne transite par un serveur du site ; seule l'empreinte (32 octets) part chez les calendriers publics.

**Le recadrage de 08 h 54, appliqué dans la page** :
- La section §V porte maintenant le paragraphe qui nomme l'ordre : ce site est lui-même un service public d'horodatage vérifiable — l'équivalent complet d'un service d'estampillage, bâti sur la mémoire cumulative chaînée de l'auteur, sa propriété. Un dépôt au registre reçoit un sceau chaîné daté (recette publiée au fichier du journal), son chemin de Merkle jusqu'à la racine, et l'ancrage de cette racine dans Bitcoin à chaque version ; la vérification se refait de bout en bout à partir du site seul, sans OpenTimestamps ni aucun tiers au moment de vérifier. La borne est écrite : l'ancrage de la racine n'est pas instantané — il suit la première entrée, puis le rythme des versions.
- La section Bitcoin s'intitule désormais « Voie additionnelle — déposer la même empreinte directement dans Bitcoin » ; son texte d'ouverture pose le dépôt du site comme le système complet d'abord, et cette voie comme l'option de qui veut en plus sa preuve autonome et immédiate. La mécanique précise que le protocole est celui que le site emploie pour ancrer la racine de son registre — employé ici directement, pour l'empreinte du visiteur. Aucune phrase ne laisse entendre que le dépôt du site « passe par » OpenTimestamps.
- Câblages amendés au même pas : index de recherche (217 entrées, 216 passages), journal des mises à jour (entrée v64), llms.txt (entrée v64), phrase de version de l'accueil. La chambre Versions du cerveau nomme les deux dépôts.

## 3. Sceaux du paquet (finaux, après rescellement)

- Manifeste (72 pages, 231 endroits, 138 actifs) : `7b62c130e14f8d9b6cf26e96e5262afb09d707691090a84d4aaec617bfac1690`
- Sceau canonique du noyau : `2aeb0bcc7f9468d76e7321512cb2c4a4bd56219b0363d3c3f7a395c0474063e1`
- Sceau chaîné de la version : `4f6c115a20be2ee2c98d4d973c0652122aa5dfa3a4ac500cf24dd0d19c72847d`
- Racine du cerveau : `e767047bbd1d2fc7ad17408ff8488e737f7e273993d7184caa9ad2e2143b2371` (recalculée indépendamment : égale à la racine stockée)
- Racine de Merkle des passages du noyau : `934b466a0e5b3f2829f904357058cf33e07091f703db2f2b6283b907a6eb9130` (216 passages, 8 559 mots indexés)

## 4. Épreuves — ce qui a été réellement éprouvé, bornes à l'appui

- **Kit autonome du paquet** : MATCH complet — manifeste, 72 pages, 231 endroits, 138 actifs, sceaux canonique et chaîné.
- **Voie site** (registre + Merkle) : journal des dépôts 11/11 ; vérificateur de dépôt 11/11 — inchangés par l'extension, confirmés après le recadrage.
- **Voie OpenTimestamps directe, épreuve déterministe** (`tests/test-depot-bitcoin.cjs` au chantier, 17/17) : aller-retours à l'octet sur quatre réponses réelles de calendriers ; fusion des quatre calendriers identique à l'octet à l'implémentation de référence (python-opentimestamps) ; preuve complète réelle du site resérialisée à l'octet ; mise à niveau simulée identique à la référence (hauteur Bitcoin 975001 relue) ; calendriers muets → aucun succès, quatre échecs nommés. Correctif né de l'épreuve : le varuint OpenTimestamps est le LEB128 non signé — un premier échec (« hauteur 153 au lieu de 975001 ») l'a révélé, corrigé avant installation.
- **Voie directe, épreuve réelle** (réseau, empreinte de test seule — jamais versée au registre) : estampillage par le module installé dans le paquet rescellé — 4/4 calendriers ont répondu, preuve .ots de 786 octets produite, relue par python-opentimestamps (4 attestations en attente) ; mise à niveau immédiate rejouée : que des « en attente », état honnête — l'ancrage Bitcoin d'une estampille fraîche prend des heures, la complétion réelle n'est donc pas encore observable ; elle est prouvée par la voie simulée contre la référence, sur des octets réels de calendriers.
- **Suite du cerveau (p6, copie adaptée aux comptes 216/231/138)** : 240 PASS / 3 ÉCHEC — les trois échecs de ce matin, identiques au détail (deux contrôles « jour » liés à la passe de publication ; le contrôle « arbre de Merkle → action », dont le détail est inchangé par le recadrage).
- **Suite refonte p6** : sur sa cible d'origine (paquet précédent) : 144 PASS / 2 ÉCHEC préexistants nommés (panneaux memoire/evolution, coffre). Pointée sur le paquet v64 : 143 PASS / 5 ÉCHEC, tous nommés et bornés — les deux préexistants, plus trois contrôles calibrés sur la génération précédente (le journal y est attendu à 57 entrées v63 ; la racine du cerveau y est comparée au résultat de construction de la refonte A, alors que la chambre Versions a légitimement changé en v64 — la racine v64, elle, se recalcule égale à sa valeur stockée, vérifié séparément). La vérification qui fait foi pour ce paquet reste le kit autonome : MATCH complet.

## 5. Signalements

- **llms.txt** : l'entrée de la version 64 y figure en trois occurrences (triplication préexistante, constatée ce matin) ; l'amendement Bitcoin a été appliqué aux trois. À dédupliquer lors d'une passe ultérieure.
- **Compteurs de l'accueil** : l'étape héritée du script de construction qui cherche la phrase « N pages, N endroits et N actifs » dans index.html ne la trouve pas (cette phrase n'existe pas sous cette forme dans l'accueil ; les comptes vivent au manifeste et au noyau) — no-op déjà en l'état ce matin, rien de périmé à l'affichage.
- **Registre réel** : toujours vide (0 entrée) ; aucune empreinte de test n'y a été versée. Le premier ancrage de la racine du registre suivra la première entrée, comme le journal des dépôts l'énonce.

**En attente** : la visite d'Alex sur iPhone, puis son go de publication. Rien n'a été publié, rien n'a été envoyé.
