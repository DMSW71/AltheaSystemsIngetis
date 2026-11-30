# Vérifications et corrections

| Page | Test | Problème constaté | Correction | Re-testé |
|---|---|---|---|---|
| Accueil | Menu sur grand écran | Les catégories du menu étaient masquées | Le menu reste visible à partir de 48 rem | oui (30/11) : à 1 280 px menu visible, bouton Menu caché |
| Toutes | Menu sur téléphone | CGU et Mentions légales seulement dans le pied, qui est caché sur téléphone | Liens ajoutés dans le menu | oui : à 360 px, le menu s’ouvre au clic et contient CGU ; Échap le ferme et le focus revient sur « Menu » |
| Toutes | Page en cours | `aria-current="page"` manquait sur Accueil, Se connecter, S’inscrire | Ajouté | oui |
| Toutes | Choix de la langue | `aria-label` sur une `ul` (refusé par le validateur) ; liens vers `en/` et `ar/` inexistants (404) | Liste dans une `nav` nommée ; liens sur la page en cours (`?lang=en`, `?lang=ar`) en attendant le vrai sélecteur | oui : 0 erreur au validateur |
| Fiche produit | Tableau des tailles | La colonne « Fourni » manquait | Colonne ajoutée avec la taille standard indiquée comme fournie | oui |
| Fiche produit | Tableau des tailles à 320 px | La page débordait sur la droite | `position: relative` sur `.defile-tableau` | oui : 0 px de débordement |
| Fiche produit | Images | `srcset` donnait le même fichier en 400w et 800w | Retiré : les images sont des SVG | oui |
| Fiche produit | Adresse inconnue | `?produit=inconnu` affichait le tensiomètre | Message « Produit introuvable » | oui |
| Fiche produit | Éléments demandés au Jour 1 | Produits similaires absents | Six cartes ajoutées sous les avis | oui |
| Fiche produit | Validateur | Sections sans titre | Blocs de mise en page en `div`, zone du tableau en `role="region"` nommée par sa légende | oui : 0 erreur, 0 avertissement (hors CSP du validateur) |
| Fiche produit | Produit inconnu | Les avis restaient sur « Chargement des avis… » | « Pas encore d’avis sur ce produit. » (section Avis cachée) | oui, en fr, en et ar |
| Toutes | Langues | Contenu des pages resté en français (titres, accueil, carrousel, panier, tableau des tailles, formulaires, titres d’onglet) | `data-i18n` sur ces textes, 90 clés ajoutées aux 3 dictionnaires | oui : en anglais, plus aucun texte d’interface en français |
| Fiche produit | Validateur | `div role="region"` autour du tableau des tailles | `section` natif, avec un titre `h3` | oui |

## Tests manuels de l’équipe

À noter ici après les avoir faits : clavier et zoom à 200 %, lecteur d’écran (Narrateur ou VoiceOver), score Lighthouse Accessibilité de chaque page (au moins 90 attendu).
