# Responsive

## Débordement horizontal, mesuré le 30/11/2026

Mesure : chaque page est chargée à la largeur donnée, puis on compare la largeur du contenu (`scrollWidth`) à celle de l’écran (`clientWidth`). 0 px = pas de barre de défilement horizontale.

| Page | 320 px | 360 px | 768 px | 1 280 px |
|---|---|---|---|---|
| Accueil | 0 px | 0 px | 0 px | 0 px |
| Catalogue | 0 px | 0 px | 0 px | 0 px |
| Catégorie | 0 px | 0 px | 0 px | 0 px |
| Produit | 0 px | 0 px | 0 px | 0 px |
| Produit introuvable | 0 px | 0 px | 0 px | 0 px |
| Recherche | 0 px | 0 px | 0 px | 0 px |
| Panier | 0 px | 0 px | 0 px | 0 px |
| Connexion | 0 px | 0 px | 0 px | 0 px |
| Inscription | 0 px | 0 px | 0 px | 0 px |

## Ce qui cassait et comment c’est réparé

| Problème | Cause | Correction | Re-testé |
|---|---|---|---|
| Page Produit : débordement à 320 px | le texte caché `.visuellement-cache` du tableau des tailles est en `position: absolute` et sortait de la zone qui défile | `position: relative` sur `.defile-tableau` | oui : 0 px avec, 182 px sans |
| Propriétés `left` et `right` | elles ne s’inversent pas en arabe (de droite à gauche) | `inset-inline-start` et `inset-inline-end` | oui |
| `srcset` de la galerie | il donnait le même fichier en 400w et 800w : inutile. Les images sont des SVG (vectorielles) : une seule taille suffit | `srcset` et `sizes` retirés | oui |

## Carrousel sans JavaScript

| Ce qui marche en CSS seul | Ce que le JavaScript ajoute (jour 3) |
|---|---|
| glisser au doigt et à la souris | les boutons Précédent et Suivant |
| s’arrêter net sur chaque slide (scroll snap) | la pastille de la slide visible (`IntersectionObserver`) |
| aller à une slide avec les pastilles (liens `#une-1`) | un défilement doux seulement si « moins d’animations » n’est pas demandé |

## En arabe, de droite à gauche (jour 4, étape 13)

Chaque page ouverte avec `?lang=ar` à 360 et 1 280 px, le 30/11/2026.

| Vérification | Résultat |
|---|---|
| Débordement horizontal, 8 pages × 2 largeurs | 0 px partout |
| En-tête en miroir | logo à droite, bouton « القائمة » (Menu) à gauche, recherche alignée à droite |
| Carrousel | 1re pastille à droite ; « التالي » (Suivant) avance (défilement de −343 px en arabe, +343 px en français) |
| Catalogue à 1 280 px | grille en miroir : le premier produit est en haut à droite |
| Formulaires et panier | labels et champs alignés à droite |
| Propriétés physiques dans le CSS (`left`, `right`, `margin-left`, `text-align: left`) | aucune |

**Ce qui était du mauvais côté :** les textes restés en français (titres et paragraphes des pages, noms des produits) se lisaient de droite à gauche, et le point final passait en tête de ligne (« .de votre pratique »).
**Correction :** en arabe, chaque bloc de texte prend le sens de sa première lettre (`unicode-bidi: plaintext`). Le français se lit normalement, l’interface traduite reste de droite à gauche. Re-testé : oui.

## Validateurs (30/11/2026)

- HTML (validator.w3.org) : 0 erreur sur les 8 pages. Les messages « Content Security Policy » du validateur viennent de l’envoi du fichier seul, sans adresse de site : dans le navigateur, la console n’affiche aucune erreur CSP.
- CSS (jigsaw.w3.org) : 0 erreur pour `css/variables.css` et `css/style.css`.

## Captures

Dans `docs/captures/`.

## Tests manuels de l’équipe

À noter ici après les avoir faits : clavier et zoom à 200 %, lecteur d’écran (Narrateur ou VoiceOver), Lighthouse Accessibilité sur chaque page.
