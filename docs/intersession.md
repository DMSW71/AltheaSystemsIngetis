# Revue des pages d’intersession

Revue du 30/11/2026 (TP 4, étape 1). Point de départ : `main` à jour, `categorie.html?tests` → « Tests : 17 / 17 réussis ».

| Vérification | connexion.html | inscription.html |
|---|---|---|
| Un label relié à chaque champ (`for` = `id`) | ✔ 2 champs sur 2 | ✔ 6 champs sur 6 |
| `type` adapté | ✔ `email`, `password` | ✔ `text`, `email`, `password`, `checkbox` |
| `autocomplete` adapté | ✔ `email`, `current-password` | ✔ `given-name`, `family-name`, `email`, `new-password` (×2) |
| `method="post"` | ✔ | ✔ |
| « (obligatoire) » écrit dans le label | ✔ | ✔ y compris la case des CGU |
| Champs de 44 px de haut | ✔ mesuré : 44 px | ✔ mesuré : 44 px |
| Case à cocher facile à toucher | — | ✗ case de 13 px de large → corrigé |
| Rien ne dépasse à 320 et 360 px | ✔ 0 px | ✔ 0 px |
| 0 erreur au validateur HTML | ✔ 0 erreur, 0 avertissement | ✔ 0 erreur, 0 avertissement |

## Correction faite

- **Case « J’accepte les CGU »** : elle faisait 13 px de large, trop petit pour un doigt. La case et son label sont maintenant sur une ligne de 44 px (case de 24 × 24 px) : toute la ligne se touche, et un clic sur le texte coche la case. Re-testé à 320, 360 et 1 280 px.

## Pour la partie 4 (Formulaires)

- Le mot de passe demande encore 12 caractères (règle du jour 2) ; le § X demande 8 caractères avec majuscule, minuscule, chiffre et caractère spécial.
- Les messages `.erreur` ne sont pas encore reliés aux champs par `aria-describedby`, et il n’y a pas de résumé des erreurs.

## Relecture par un camarade

| Page relue | Relu par | Remarques |
|---|---|---|
|  |  |  |
