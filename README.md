# Althéa Systems — TP Jour 1, 2 et 3

Althéa Systems est une maquette de catalogue de matériel médical pour les professionnels de santé : on parcourt les catégories, on cherche un produit, on consulte sa fiche et on remplit un panier.

## Ouvrir le site

Ouvrir le dossier dans Visual Studio Code puis lancer `index.html` avec Live Server. Les modules JavaScript et le chargement des avis (`fetch`) ne marchent pas en ouvrant le fichier par un double clic.

## Arborescence

```
├── index.html          accueil : carrousel, catégories, Top Produits
├── catalogue.html      tous les produits, triés
├── categorie.html      catégorie Diagnostic : filtre, tri, pagination
├── produit.html        fiche produit, tableau des tailles, avis
├── recherche.html      recherche et filtres
├── panier.html         panier
├── connexion.html      formulaire de connexion
├── inscription.html    formulaire d’inscription
├── css/
│   ├── variables.css   la charte : couleurs (clair et sombre), tailles, espaces
│   └── style.css       les styles des pages, mobile d’abord
├── js/                 le JavaScript (voir plus bas)
├── data/avis.json      les avis clients (dont un avis piégé, pour le test XSS)
├── img/                logo, photos, illustrations SVG
└── docs/               analyse, audit, responsive, sécurité, tests, captures
```

## Pages

- `index.html` : accueil et carrousel.
- `catalogue.html` : catalogue complet.
- `categorie.html` : produits de diagnostic et filtres.
- `recherche.html` : recherche par nom, description, caractéristique, prix, catégorie et disponibilité.
- `produit.html` : fiche, caractéristiques et avis (`produit.html?produit=oxymetre` pour un autre produit).
- `panier.html` : panier sauvegardé dans le navigateur.
- `connexion.html` et `inscription.html` : formulaires de maquette (pas encore de serveur).

## Deux choix techniques

1. **Mobile d’abord.** Le CSS sans condition est celui du téléphone ; on ajoute des règles avec `@media (min-width: 48rem)` puis `64rem`. Le téléphone reçoit le moins de CSS, et les points de rupture en `rem` suivent la taille de texte choisie par la personne.
2. **Toutes les valeurs dans `css/variables.css`.** Couleurs, tailles et espaces sont des variables. Le mode sombre ne fait que changer leurs valeurs dans `@media (prefers-color-scheme: dark)` : aucune règle de `style.css` ne bouge. Les contrastes (au moins 4,5:1) sont notés en commentaire.

## Responsive (Jour 2)

Le site s’adapte au téléphone, à la tablette et à l’ordinateur. La fiche produit contient un tableau qui défile sur petit écran, une galerie d’images et une version imprimable.

Mesuré le 30/11/2026 sur les 8 pages : aucun débordement horizontal à 320, 360, 768 et 1 280 px. Ce qui cassait (la page Produit à 320 px) et la correction sont dans `docs/responsive.md`. Validateurs : 0 erreur HTML sur les 8 pages, 0 erreur CSS.

Captures : `docs/captures/`.

Scores Lighthouse (Accessibilité) : à relever par l’équipe.

## JavaScript (Jour 3)

| Fichier | Rôle |
|---|---|
| `js/main.js` | le point d’entrée : branche tout le reste sur chaque page |
| `js/produits.js` | les données : un objet par produit (prix TTC, stock, prioritaire…) |
| `js/tri.js` | le tri du catalogue et les tris au choix, avec une liste blanche |
| `js/outils.js` | `formaterPrix` (seul format de prix du site) et `pluriel` |
| `js/catalogue.js` | crée les cartes produits, avec `textContent` seulement |
| `js/recherche.js` | lit l’adresse, filtre et affiche les résultats |
| `js/panier.js` | l’état du panier : ajout, quantité, suppression, sauvegarde |
| `js/vue-panier.js` | affiche le panier et réagit aux quantités et suppressions |
| `js/icone-panier.js` | le point rouge et le texte caché du panier |
| `js/fiche.js` | la fiche produit, l’achat vérifié, « Produit introuvable » |
| `js/avis.js` | charge les avis avec `fetch` et les affiche sans faille |
| `js/menu.js` | le menu burger, avec Échap |
| `js/carrousel.js` | les boutons du carrousel et la pastille de la slide visible |
| `js/compte.js` | l’inscription : les deux mots de passe doivent être identiques |
| `js/tests.js` | les tests, lancés avec `categorie.html?tests` |

**Règle du tri** (cahier des charges § V) : les produits prioritaires en tête, puis les autres, puis les épuisés à la fin, même s’ils sont prioritaires. Les tris par prix gardent aussi les épuisés à la fin.

**Règle `textContent`** : une donnée (nom de produit, avis, mot cherché) s’écrit toujours avec `textContent`, jamais `innerHTML`. Voir `docs/securite.md`.

**Prix** : tous les prix sont TTC, rangés une seule fois (propriété `prix`) et affichés avec `formaterPrix`.

**Tests** : `categorie.html?tests`, console ouverte : « Tests : 17 / 17 réussis ». Ils utilisent des tableaux d’essai et ne touchent jamais au vrai panier. Détail dans `docs/tests-js.md`.
