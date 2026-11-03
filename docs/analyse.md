# Plan des interfaces — Althéa Systems

## 1. Éléments communs

| Ordre | Bloc | Contenu | Balises principales |
|---:|---|---|---|
| 1 | En-tête | Logo, panier et compteur, bouton Menu, recherche accessible | `header`, `a`, `img`, `button`, `form`, `label`, `input` |
| 2 | Navigation | Accueil, Diagnostic, Contact, À propos, connexion, inscription et langues | `nav`, `ul`, `li`, `a` |
| 3 | Contenu | Zone propre à la page | `main` |
| 4 | Pied de page | Informations légales, contact et Instagram | `footer`, `nav`, `ul`, `a` |

Un lien d’évitement donne accès au contenu. Le bouton Menu indique son état avec `aria-expanded` et commande la navigation avec `aria-controls`.

## 2. Accueil (`index.html`)

| Ordre | Bloc | Contenu | Balises principales |
|---:|---|---|---|
| 1 | Titre | « Le matériel qui prend soin de votre pratique. » | `h1` |
| 2 | Carrousel | 3 images, phrases courtes et liens | `section`, `ul`, `li`, `picture`, `img`, `p`, `a` |
| 3 | Présentation | Deux phrases sur la boutique et ses produits | `section`, `h2`, `p` |
| 4 | Catégories | 4 catégories illustrées et liées | `section`, `ul`, `li`, `a`, `img` |
| 5 | Top produits | 4 cartes avec nom, prix et stock, dont un produit épuisé | `section`, `article`, `h3`, `p` |

## 3. Page Diagnostic (`categorie.html`)

Bandeau avec le titre de la catégorie, six cartes produit, puis une pagination avec les pages 1 à 3 et le lien Suivant. Le menu indique la page courante.

## 4. Fiche produit (`produit.html`)

Le fil d’Ariane précède le nom du produit. La page présente trois vues, le prix, l’état du stock, la quantité, quatre caractéristiques et six produits similaires. La quantité et le bouton sont désactivés si le produit est épuisé.

## 5. Recherche (`recherche.html`)

Le formulaire propose trois champs texte, un prix minimum et maximum, quatre catégories, un filtre de disponibilité et un tri. Les six résultats sont suivis d’une pagination. Le formulaire sert de maquette : les filtres ne sont pas traités par un serveur.

## 6. Connexion et inscription

Les deux pages ont un formulaire simple. Les champs ont un libellé ; l’inscription demande une confirmation de mot de passe et l’acceptation des conditions. Aucune donnée n’est envoyée à un serveur.

## 7. Morceaux réutilisés

| Élément | Pages | Classe partagée |
|---|---|---|
| En-tête et logo | Toutes les pages | `.entete`, `.logo` |
| Panier et menu | Toutes les pages | `.panier`, `.menu-bouton`, `.menu` |
| Recherche et langues | Toutes les pages | `.recherche`, `.langues` |
| Carte produit et prix | Accueil, catégorie, recherche, fiche | `.produit`, `.prix`, `.stock` |
| Carrousel | Accueil | `.carrousel`, `.slide`, `.pastilles` |
| Fil d’Ariane et galerie | Fiche produit | `.fil-ariane`, `.galerie` |
| Pagination | Catégorie et recherche | `.pagination` |
| Formulaire | Recherche, connexion, inscription | `.filtres`, `.formulaire` |
| Pied de page | Toutes les pages | `.pied` |

Les classes restent en minuscules avec des tirets. Les titres suivent l’ordre `h1`, `h2`, puis `h3`.