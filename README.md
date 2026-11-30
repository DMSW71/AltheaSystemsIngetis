# Althéa Systems — front-end (TP jours 1 à 4)

Althéa Systems est une maquette de catalogue de matériel médical pour les professionnels de santé : on parcourt les catégories, on cherche un produit, on consulte sa fiche, on remplit un panier, on crée un compte. Le site existe en français, en anglais et en arabe (de droite à gauche).

## Guide d’installation

### Prérequis

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) **20.19 ou plus** (vérifier avec `node -v`) ; npm est installé avec Node.

### Installer et lancer

```bash
git clone https://github.com/DMSW71/AltheaSystemsIngetis.git
cd AltheaSystemsIngetis
npm install          # installe Vite (noté dans package.json)
npm run dev          # serveur de développement : ouvrir l’adresse affichée
```

La page se recharge seule à chaque enregistrement. Le site ne s’ouvre plus par un double clic ni avec Live Server : les images, les données et les traductions sont dans `public/`, que seul Vite sert à la racine.

### Construire la version à mettre en ligne

```bash
npm run build        # crée dist/ : les 8 pages, un CSS et un JS compressés
npm run preview      # teste dist/ avant de le mettre en ligne
```

Tout `dist/` est public : aucun secret dans le front. `node_modules/` et `dist/` se refont avec une commande, ils ne sont pas sur le dépôt.

### Lancer les tests

Avec `npm run dev`, ouvrir `categorie.html?tests`, console ouverte : « Tests : 42 / 42 réussis ». Les tests n’existent qu’en développement : dans le site construit, `?tests` ne lance rien.

## Arborescence

```
├── index.html          accueil : carrousel, catégories, Top Produits
├── catalogue.html      tous les produits, triés
├── categorie.html      catégorie Diagnostic : filtre, tri, pagination
├── produit.html        fiche produit, tableau des tailles, avis
├── recherche.html      recherche avancée : facettes, pertinence, tris
├── panier.html         panier
├── connexion.html      formulaire de connexion
├── inscription.html    formulaire d’inscription
├── css/
│   ├── variables.css   la charte : couleurs (clair et sombre), tailles, espaces
│   └── style.css       les styles des pages, mobile d’abord
├── js/                 le JavaScript (voir plus bas)
├── public/
│   ├── data/           produits.json (le catalogue), avis.json (dont un avis piégé)
│   ├── i18n/           fr.json, en.json, ar.json : les textes de l’interface
│   └── img/            logo, photos, illustrations SVG
├── package.json        le projet npm et ses commandes
├── vite.config.js      les 8 pages à construire
└── docs/               analyse, audit, responsive, sécurité, tests, intersession, démonstration, captures
```

## Deux choix techniques

1. **Mobile d’abord.** Le CSS sans condition est celui du téléphone ; on ajoute des règles avec `@media (min-width: 48rem)` puis `64rem`. Le téléphone reçoit le moins de CSS, et les points de rupture en `rem` suivent la taille de texte choisie par la personne.
2. **Toutes les valeurs dans `css/variables.css`.** Couleurs, tailles et espaces sont des variables. Le mode sombre ne fait que changer leurs valeurs dans `@media (prefers-color-scheme: dark)` : aucune règle de `style.css` ne bouge. Les contrastes (au moins 4,5:1) sont notés en commentaire.

## Responsive (jour 2)

Le site s’adapte au téléphone, à la tablette et à l’ordinateur. La fiche produit contient un tableau qui défile sur petit écran, une galerie d’images et une version imprimable.

Mesuré le 30/11/2026 sur les 8 pages : aucun débordement horizontal à 320, 360, 768 et 1 280 px, en français comme en arabe. Ce qui cassait et la correction sont dans `docs/responsive.md`. Validateurs : 0 erreur HTML sur les 8 pages, 0 erreur CSS.

Captures : `docs/captures/`.

Scores Lighthouse (Accessibilité) : à relever par l’équipe.

## JavaScript (jours 3 et 4)

| Fichier | Rôle |
|---|---|
| `js/main.js` | le point d’entrée : la langue, puis les données, puis tout le reste |
| `js/langue.js` | choisit la langue, charge le dictionnaire, `t()` et `tn()` (pluriels), `lang` et `dir` de la page |
| `js/produits.js` | lit et vérifie `data/produits.json` ; 4 types d’erreur (réseau, absent, serveur, format) |
| `js/chargement.js` | « Chargement… » pendant l’attente, message clair et « Réessayer » en cas d’erreur |
| `js/tri.js` | le tri du catalogue et les tris au choix, avec une liste blanche |
| `js/outils.js` | `formaterPrix` (avec `Intl.NumberFormat`, selon la langue) et `attendre` (pause pendant la frappe) |
| `js/catalogue.js` | crée les cartes produits, avec `textContent` seulement |
| `js/recherche.js` | lit les critères de l’adresse, ordre de correspondance (Levenshtein), tris dans les deux sens |
| `js/panier.js` | l’état du panier : ajout, quantité, suppression, sauvegarde |
| `js/vue-panier.js` | affiche le panier et réagit aux quantités et suppressions |
| `js/icone-panier.js` | le point rouge et le texte caché du panier |
| `js/fiche.js` | la fiche produit, l’achat vérifié, « Produit introuvable » |
| `js/avis.js` | charge les avis avec `fetch` et les affiche sans faille |
| `js/menu.js` | le menu burger, avec Échap |
| `js/carrousel.js` | les boutons du carrousel (inversés en arabe) et la pastille de la slide visible |
| `js/validation.js` | les règles du § X : nom, e-mail, mot de passe (5 règles), inscription, connexion |
| `js/formulaires.js` | messages à côté des champs, résumé des erreurs, règles cochées pendant la frappe, connexion simulée |
| `js/tests.js` | les tests, lancés avec `categorie.html?tests` (en développement seulement) |

**Règle du tri** (cahier des charges § V) : les produits prioritaires en tête, puis les autres, puis les épuisés à la fin, même s’ils sont prioritaires. Les tris par prix de la page Catégorie gardent aussi les épuisés à la fin.

**Recherche** (§ VII) : le titre et la description sont classés par correspondance (exact, une lettre de différence, commence par, contient) ; tri par pertinence, prix, nouveauté ou disponibilité, dans les deux sens ; moins de 100 ms.

**Règle `textContent`** : une donnée (nom de produit, avis, mot cherché, traduction) s’écrit toujours avec `textContent`, jamais `innerHTML`. Voir `docs/securite.md`.

**Prix** : tous les prix sont TTC, rangés une seule fois (propriété `prix`) et affichés avec `formaterPrix`.

**Langues** : `?lang=fr`, `?lang=en` ou `?lang=ar` ; le choix est gardé d’une page à l’autre. Les textes communs (menu, pied, boutons, messages) sont traduits ; le contenu propre à chaque page reste en français.

**Tests** : 42 tests sur des tableaux d’essai ; ils ne touchent jamais au vrai panier. Détail dans `docs/tests-js.md`.
