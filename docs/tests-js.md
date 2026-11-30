# Tests du site

## Tests automatiques

Lancer `npm run dev`, puis ouvrir `categorie.html?tests`, console ouverte (les tests ne tournent qu’en développement). Les tests travaillent sur des **tableaux d’essai** : ils ne lisent pas le vrai catalogue (ils ne casseront pas quand on ajoute un produit) et ne touchent ni au panier ni au `localStorage`.

Résultat observé le 30/11/2026 : **Tests : 42 / 42 réussis**, aucune ligne rouge (17 tests au jour 3, 25 ajoutés au jour 4, voir plus bas).

| Test | Ce qui est vérifié | OK |
|---|---|---|
| prix 89,9 / prix 24 | `formaterPrix` donne « 89,90 € » et « 24,00 € » | ✔ |
| pluriel | « 1 produit », « 2 produits » | ✔ |
| épuisé non prioritaire | il passe après les produits disponibles | ✔ |
| prioritaire en tête | le prioritaire disponible est le premier | ✔ |
| prioritaire épuisé | il passe quand même après les disponibles | ✔ |
| tableau original | le tri ne modifie pas la liste de départ | ✔ |
| tri par prix | moins cher d’abord, épuisés à la fin | ✔ |
| tri inconnu | `?tri=<script>` donne le tri recommandé | ✔ |
| recherche sans accent | `normaliser(' StéThoscope ')` = « stethoscope » | ✔ |
| prix maximum 50 et disponibles | sur le tableau d’essai, un seul produit gardé | ✔ |
| panier : doublons | deux lignes du même produit fusionnées, lignes invalides ignorées | ✔ |
| panier : total | 2 × 10 € + 2 × 2,50 € = 25 € (catalogue d’essai) | ✔ |
| panier : quantité vide ou 0 | refusée, la ligne n’est pas supprimée | ✔ |
| avis : filtre | seuls les avis du produit, note entière de 1 à 5 (la note de 50 est écartée) | ✔ |
| avis piégé | auteur `<img …>` et texte `<script>` restent du texte | ✔ |
| nom de produit piégé | « Gants nitrile <img …> » reste du texte dans la carte | ✔ |

**Les tests surveillent vraiment.** Essai fait : `rang` modifié pour renvoyer 0 pour un épuisé → 3 tests en rouge, « Tests : 14 / 17 réussis ». Puis réparé.

## Tests ajoutés au jour 4

| Partie | Tests |
|---|---|
| Données (`produits.js`) | produit valide accepté, id et prix « abc » refusés ; produits invalides écartés ; valeurs par défaut |
| Recherche (`recherche.js`) | catégorie inventée, prix « abc », ordre et tri inventés ignorés ; 50 € max + disponibles ; `distance('stetoscope', 'stethoscope') = 1` ; un test par rang (1 exact, 2, 3, 4, 0) ; ordre complet ; tris prix et nouveauté décroissants, disponibilité |
| Langues (`langue.js`, `outils.js`) | prix en français et en anglais (la langue est donnée) ; pluriel ; valeur insérée dans une traduction |
| Formulaires (`validation.js`) | e-mail sans @ ; 7 caractères ; « abcdefg1 » refusé ; « Abcdef1! » accepté ; « N’Diaye » accepté et « 12345 » refusé ; confirmation et CGU |
| Sécurité | le stockage ne contient que `althea-panier` et `althea-langue` |

## Tests dans le navigateur (observés le 30/11/2026)

| Test | Attendu | Observé |
|---|---|---|
| Panier avec un doublon dans le `localStorage` | une seule ligne | oxymètre ×1 + ×2 → une ligne, quantité 3 |
| Total à la main | 3 × 34,50 + 4 990 = 5 093,50 € | 5093,50 € |
| Quantité vidée | la ligne reste, un message s’affiche, le focus reste sur le champ | ✔ |
| Quantité 0 | la ligne reste | ✔ |
| Quantité 4 | total 5 128,00 € | 5128,00 € |
| Bouton Supprimer | la ligne part, le focus va sur le titre « Mon panier » | ✔ |
| `panier.html?tests` | le panier n’est pas rempli | 0 ligne, `localStorage` vide |
| `produit.html?produit=inconnu` | « Produit introuvable » | ✔, avis et similaires cachés |
| Recherche « oxy » | « 1 produit » | « Résultats pour « oxy » : 1 produit » |
| Recherche piégée dans l’adresse | texte, pas d’alerte | ✔ |
| Inscription, mots de passe différents | message, rien n’est envoyé | ✔ |
| Console des 8 pages | aucune erreur JS ni CSP | ✔ |

## Point d’arrêt

À faire par l’équipe (TP 3, étape 27) : poser un point d’arrêt dans `ajouter` (`js/panier.js`), ajouter deux fois le même produit, puis noter ici ce qu’on voit.
