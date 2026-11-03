# Relevé responsive — Jour 2

Ce document indique ce que le code prévoit. Les tailles n’ont pas encore été confirmées par des captures dans un navigateur.

| Largeur | Comportement prévu |
|---:|---|
| 320–767 px | En-tête sur plusieurs lignes, menu replié, cartes sur une colonne, carrousel carré sur téléphone. |
| 768–1 023 px | Recherche remontée dans la ligne d’en-tête, navigation sur la ligne suivante, grilles adaptatives. |
| À partir de 1 024 px | En-tête sur une ligne, navigation visible, page centrée, fiche produit en deux colonnes. |

## Carrousel : CSS et JavaScript

| Fonction | CSS (Jour 2) | JavaScript |
|---|---|---|
| Défilement et arrêt sur chaque diapositive | `scroll-snap`, utilisable au doigt, à la souris et au clavier | Pas nécessaire |
| Choix avec les pastilles | Liens vers les trois diapositives | Pas nécessaire |
| Flèches et lecture automatique | Non prévues à cette étape | Travail du Jour 3 |

## À tester dans un navigateur

Vérifier 320, 360, 768 et 1 280 px, le zoom à 200 %, le clavier et les captures demandées. Aucun résultat visuel n’est déclaré avant ces tests.