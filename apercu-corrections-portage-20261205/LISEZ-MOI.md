# LISEZ-MOI — Chantier des corrections du portage, étape 1

**Statut : PROPOSITIONS. Rien de publié, rien d'envoyé, le site servi n'a pas été touché.**
Préparé le 5 décembre 2026, sur le mandat d'Alex (« Fais tout ce qu'il faut », 17 h 04 EST),
à la suite de l'audit `portage-etape1-audit-site-v16-20261205.md`.

## Base

Copie intégrale du **site servi**, retéléchargée le 5 décembre 2026 (17 h 06–17 h 07 EST)
depuis https://alx4-vg-masterclock.github.io/ — 15 fichiers. Au retéléchargement :
11 des 12 pages HTML recalculent MATCH, octet pour octet, contre la copie de publication
`v16-publication-20261204` ; `app.js`, `style.css` et `chaine-photo.webp` aussi.
Seul `journal.html` diffère au servi : c'est la version à jour (éditions nº 1 à 9),
et c'est elle qui sert de base aux corrections du Journal.

## Ce que contient ce dossier

- Les 15 fichiers du site, avec les corrections de cadrage de l'audit appliquées
  (preuve → mécanisme → géométrie ; aucun absolu non borné sans sa borne ;
  **aucun texte de dépôt scellé réécrit** — registre et éditions intacts dans leur substance).
- `manifeste-chantier-corrige.json` : empreintes SHA-256 et tailles des 15 fichiers corrigés.

## Pièce conservée ici (retirée du corps visible de conditions-utilisateur.html — correction P1)

Le paragraphe de production interne qui figurait en ligne sur la page des conditions
de l'utilisateur est conservé ici, verbatim, comme métadonnée de chantier — sa place :

> « Page préparée pour le site d'Alexandre Vautour Gagnon — version 8, 29 novembre 2026.
> Version renforcée avant première publication : elle intègre les pièces documentées
> du 29 novembre 2026 (le résumé de la mémoire, la publicité et son panneau, la
> publication d'ingénierie de la plateforme), le rapport conjoint des autorités
> canadiennes du 6 mai 2026 lu au complet, le miroir des deux mémoires, le tableau
> de réciprocité, un sixième modèle de demande et le bloc « Vérifiez cette page ».
> Pièce préparée, non publiée : publication seulement après sa visite sur iPhone
> et son go. Les versions 1 à 6 sont conservées dans le même dossier. »

## Avant toute publication

1. Alex visite l'aperçu du chantier sur son iPhone (son verdict ne se donne pas sur captures).
2. Son go sur les textes exacts.
3. Seulement ensuite : bascule vers le dépôt servi, manifeste nouveau, vérification au servi.
