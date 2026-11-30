# Espion inverse — le contre-espion

Une extension de navigateur (Manifest V3) qui fait le chemin inverse des pisteurs : sur les sites que **vous** visitez, elle observe ce qui part, vers qui, quand et pourquoi — et elle vous donne le geste possible. Elle se souvient des visites, elle alerte quand un site change ses destinataires en silence, elle applique les règles que **vous** avez posées, et elle tient un journal chaîné qui peut témoigner.

Aucune donnée ne quitte votre appareil. Il n'y a ni compte, ni serveur, ni télémétrie. Tout est local : l'observation, la mémoire, le journal, les blocages.

## Installation (mode développeur)

C'est la forme de distribution à ce stade : une installation manuelle, en mode développeur. Aucune boutique d'extensions n'est impliquée.

### Chrome, Edge, Brave, Chromium

1. Téléchargez ou copiez le dossier `extension-contre-espion` sur votre appareil.
2. Ouvrez `chrome://extensions` (ou `edge://extensions`, `brave://extensions`).
3. Activez le **Mode développeur** (interrupteur en haut à droite).
4. Cliquez **Charger l'extension non empaquetée** et choisissez le dossier `extension-contre-espion`.
5. Épinglez l'icône (l'œil doré) dans la barre d'outils : c'est elle qui ouvre le rapport de la page courante.

### Firefox

Il faut une version récente de Firefox (128 ou plus, qui prend en charge les extensions Manifest V3 à service worker).

1. Ouvrez `about:debugging#/runtime/this-firefox`.
2. Cliquez **Charger un module complémentaire temporaire…** et choisissez le fichier `manifest.json` du dossier.
3. L'extension reste active jusqu'à la fermeture de Firefox (limite du chargement temporaire) ; rechargez-la au besoin.

## Ce qu'elle fait

### 1. Observer — le rapport inverse

Sur chaque page, l'extension écoute les requêtes réseau **en lecture seule** et repère celles qui partent vers un autre domaine que celui du site visité. En cliquant l'icône, vous obtenez le rapport de l'onglet courant :

> « Ce qui est parti de cette page : N requêtes vers M destinataires (X identifiés, Y non identifiés). »

Pour chaque destinataire : le domaine, l'entreprise, la catégorie, le but déclaré, le nombre de requêtes et leurs heures — et **le geste possible** (la page de désactivation de l'entreprise quand elle est publique, sinon le réglage à faire).

L'identification repose sur une base locale livrée avec l'extension (`trackers.json`) : des pisteurs documentés publiquement (documentation des entreprises, listes Disconnect et WhoTracksMe). Un domaine absent de la base est rapporté comme **« tiers non identifié »** — montré quand même, jamais nommé au hasard.

### 2. Se souvenir — et alerter au changement silencieux

L'extension garde, par site, l'ensemble des destinataires observés (sur votre appareil seulement). À chaque nouvelle visite, elle compare :

- première visite : elle pose la base, sans alarme — tout est nouveau la première fois ;
- visite suivante : un destinataire **jamais vu sur ce site** est signalé dans le rapport (bandeau « Changement silencieux ») et versé au journal comme événement « changement ».

Les sites et les pisteurs changent leurs pratiques sans prévenir. L'espion, lui, le voit le jour même. La mémoire se consulte et s'efface dans la page **Mes règles debout** (section Mémoire des visites).

### 3. Agir — seulement selon vos règles debout

Dans la page **Mes règles debout** (bouton dans le rapport, ou clic droit sur l'icône → Options), vous réglez quatre familles — Publicité ; Mesure d'audience et de produit ; Médias sociaux ; Relecture de session — à l'un de trois modes :

- **Observer** (défaut partout) : voir et rapporter, ne rien bloquer ;
- **Bloquer par défaut** : les pisteurs connus de la famille sont bloqués sur tous les sites, dès leur observation ;
- **Me demander** : rien n'est bloqué d'office ; le rapport signale ces pisteurs pour que vous décidiez, page par page.

Vous pouvez aussi, pour **chaque pisteur identifié**, actionner son interrupteur dans le rapport : il ajoute une règle de blocage pour ses domaines, réversible en tout temps. **Aucun blocage n'existe par défaut.**

Chaque action prise par une règle debout est versée au journal : qui a été bloqué, au nom de quelle règle, quand.

**Signal GPC** : dans la même page, vous pouvez activer l'envoi du signal **Global Privacy Control** — concrètement, l'en-tête `Sec-GPC: 1` ajouté à vos requêtes, la manière normalisée de dire à chaque site « ne vendez ni ne partagez mes renseignements ». Borne honnête : l'extension envoie l'en-tête, que les sites peuvent lire ; elle ne force pas la propriété JavaScript `navigator.globalPrivacyControl`, parce que cela demanderait d'injecter du code dans chaque page — et cette extension ne s'injecte dans aucune page.

### 4. Témoigner — le journal chaîné et la pièce

Au geste de l'utilisateur (bouton « Verser cette page au journal »), la visite est inscrite dans un journal local **chaîné SHA-256** : chaque entrée (date, site, destinataires) est scellée avec le sceau de la précédente — même formule que la chaîne de SoPHIa, `SHA-256(prev + entrée)`. Les événements « changement » et « regle » s'y versent aussi. Le journal se vérifie en un clic (MATCH / ÉCART) et s'exporte en JSON.

Bouton **« Exporter la pièce »** : en plus du JSON, un relevé lisible en texte simple — dates, sites, destinataires, changements détectés, actions des règles, et les **écarts relevés** entre ce qui a été observé et ce que vos règles permettaient. Il est formaté pour accompagner une demande d'accès ou une plainte (responsable de la protection des renseignements personnels, Commission d'accès à l'information) : des faits datés, vérifiables, **aucune qualification juridique**.

## Ce que l'extension voit — et ne voit pas

**Elle voit** : les adresses des requêtes que votre navigateur envoie (le domaine destinataire, l'heure, le site qui les a déclenchées). C'est tout.

**Elle ne voit pas** :

- **le contenu des pages** : aucun script n'est injecté dans les pages, aucun texte lu, aucun formulaire observé ;
- **le corps des requêtes** : en HTTPS — presque partout — les domaines sont visibles, pas les données transmises ;
- **votre historique** : elle observe la navigation en cours, onglet par onglet ; elle ne lit pas l'historique du navigateur (la permission n'est même pas demandée).

**Autres bornes, dites plainement** :

- L'observation porte sur les requêtes parties depuis l'installation et pendant que le navigateur est ouvert ; une page déjà chargée avant l'installation doit être rechargée pour être observée au complet.
- Le caractère « tiers » est calculé sur le domaine enregistrable (par exemple `cdn.exemple.ca` et `exemple.ca` sont le même domaine) ; les suffixes publics en deux parties les plus courants sont reconnus, les autres sont approchés — un cas limite peut donc être classé imparfaitement.
- Bloquer un domaine peut changer le fonctionnement d'un site (vidéo, paiement, connexion) si ce domaine y sert aussi à quelque chose d'utile. Chaque blocage est réversible, et le rapport dit toujours ce qui est bloqué.
- La base de pisteurs est un instantané local et prudent : elle ne connaît pas tous les pisteurs du monde, et elle le dit en montrant les inconnus au lieu de les deviner.

## Permissions demandées — et pourquoi, une à une

| Permission | Pourquoi |
|---|---|
| `webRequest` | Écouter les requêtes réseau **en observation seulement** (le listener n'est pas bloquant : par cette voie, l'extension ne peut ni modifier ni retarder une requête). C'est l'œil de l'espion inverse. |
| `host_permissions: <all_urls>` | L'observation doit couvrir les sites que vous visitez réellement, quels qu'ils soient — sinon le rapport serait aveugle là où ça compte. Elle ne donne accès ni au contenu des pages ni aux corps des requêtes. |
| `webNavigation` | Savoir quand une visite commence, pour clore la précédente et comparer ses destinataires à la mémoire du site (alarme de changement). |
| `tabs` | Connaître l'adresse de l'onglet courant pour attribuer chaque requête à la page qui l'a déclenchée. |
| `storage` | Garder sur l'appareil : le journal chaîné, la mémoire des visites, vos règles debout et vos choix de blocage. Aucune synchronisation infonuagique n'est utilisée. |
| `declarativeNetRequest` | Le seul mécanisme de blocage : des règles dynamiques ajoutées **uniquement** par vos interrupteurs et vos règles debout, et retirées dès que vous les éteignez. Aucune règle de blocage n'est livrée active. |

## Vie privée de l'outil lui-même

- Aucune télémétrie, aucun appel réseau fait par l'extension pour son propre compte.
- Aucune donnée ne quitte l'appareil ; les exports (JSON, pièce) sont des fichiers que **vous** téléchargez et gardez.
- Désinstaller l'extension efface tout ce qu'elle gardait.

## Fichiers

| Fichier | Rôle |
|---|---|
| `manifest.json` | Déclaration Manifest V3 |
| `background.js` | Service worker : observation, mémoire et alarme, règles debout, journal |
| `lib/logique.js` | Logique partagée : tiers, appariement, familles, journal chaîné, pièce |
| `trackers.json` | Base locale des pisteurs documentés (entreprise, catégorie, but, geste) |
| `popup/` | Le rapport inverse de l'onglet courant |
| `options/` | Vos règles debout, le signal GPC, la mémoire des visites |
| `tests/` | Épreuves : logique en node (`test-logique.js`), chargement réel en Chromium (`test-chrome.js`), page de test locale |
