# Sécurité — maquette Jour 2

| Protection | Mise en place | Limite |
|---|---|---|
| CSP | Ressources locales, pas de scripts/styles inline, objets interdits, formulaires limités au site. | À envoyer aussi par le serveur en production. |
| Referer | `strict-origin-when-cross-origin`. | Réglage de démonstration. |
| Formulaires | POST, validations HTML et aides associées. | Aucun serveur ne reçoit ni ne vérifie les données. |
| Liens externes | HTTPS, `noopener noreferrer`, nouvel onglet annoncé. | Vérifier les domaines avant publication. |
| Dépôt | `.gitignore` exclut secrets et fichiers locaux. | Ne pas ajouter de secret au projet. |

## Test JavaScript (jour 3)

Les noms de produits et les avis sont affichés avec `textContent`. Un nom et un avis contenant une balise HTML servent de test : ils doivent rester du texte. Les avis dont la note n’est pas comprise entre 1 et 5 sont ignorés.

## XSS (jour 3)

**Le risque.** Une faille XSS, c’est un texte qui contient du code (`<img src=x onerror=alert(1)>`) et que la page exécute. Il peut venir d’un nom de produit, d’un avis client ou de l’adresse de la page (XSS « réfléchi »). Sur un vrai site, ce code pourrait voler la session d’un client.

**La règle.** Une donnée s’écrit toujours comme du texte : `textContent`, jamais `innerHTML`. Aucun `innerHTML`, `onclick` ni `style="` dans le projet (recherche VS Code faite le 30/11/2026 : 0 résultat).

| Où | Donnée | Protection |
|---|---|---|
| `js/catalogue.js` | nom du produit | `textContent` |
| `js/avis.js` | auteur et texte de l’avis, note | `textContent`, note gardée seulement si c’est un entier de 1 à 5 |
| `js/recherche.js` | mot cherché dans l’adresse | `textContent` ; tri et catégories filtrés par liste blanche ; prix lus avec `lireNombre` |
| `js/panier.js` | panier relu du `localStorage` | lignes vérifiées (produit connu, quantité entière de 1 à 99), doublons fusionnés ; seul l’id et la quantité sont stockés, jamais le prix |

**Les tests.** Le produit piégé ne fait plus partie du vrai catalogue (les clients le voyaient) : il est dans `js/tests.js`, avec un avis piégé. Les tests vérifient que les deux restent du texte. Observé le 30/11/2026 : `recherche.html?q=<img src=x onerror=alert(1)>` affiche le texte, aucune alerte ; `data/avis.json` contient un avis piégé, il s’affiche en texte sur la fiche.

## Formulaires et stockage (jour 4)

**Le navigateur aide, le serveur protège.** Le navigateur appartient au visiteur : il peut retirer `required` ou `novalidate` dans l’inspecteur, ou désactiver le JavaScript. La validation de `js/validation.js` (nom, e-mail, mot de passe de 8 caractères avec majuscule, minuscule, chiffre et caractère spécial) améliore le confort ; le serveur devra tout revérifier.

**Connexion.** Le bouton est bloqué pendant l’attente (pas de double envoi). En cas d’échec, le message reste vague : « E-mail ou mot de passe incorrect. » ne dit jamais si l’e-mail existe. Le champ du mot de passe est vidé.

**Ce qu’on ne garde jamais dans le navigateur** (`localStorage` se lit avec l’inspecteur) :

- mot de passe, même chiffré ;
- carte bancaire ou coordonnées de paiement ;
- donnée personnelle (nom, e-mail, adresse) ;
- prix : il vient toujours de `data/produits.json`, jamais du stockage.

On garde seulement `althea-panier` (identifiant et quantité de chaque produit) et `althea-langue`. Le test « stockage : seulement le panier et la langue » de `js/tests.js` passe au rouge si une autre clé apparaît.
