// Le catalogue vient de data/produits.json : le tableau est vide au départ, chargerProduits() le remplit.
// Même nom exporté qu'avant : les autres fichiers n'ont rien à changer.
export const produits = [];

const ID_VALIDE = /^[a-z0-9-]+$/;
const nombrePositif = (valeur) => typeof valeur === 'number' && Number.isFinite(valeur) && valeur >= 0;

// Une donnée reçue n'est jamais sûre : un produit invalide est écarté, il ne casse pas la page.
export const produitValide = (p) =>
  Boolean(p)
  && typeof p.id === 'string' && ID_VALIDE.test(p.id)
  && typeof p.nom === 'string' && p.nom.trim() !== ''
  && nombrePositif(p.prix)
  && nombrePositif(p.stock) && Number.isInteger(p.stock);

// Une erreur avec un type (reseau, absent, serveur, format) pour afficher le bon message.
export const echec = (type, message) => Object.assign(new Error(message), { type });

// Les champs facultatifs reçoivent une valeur par défaut : le reste du code s'y fie sans revérifier.
const completer = (p) => ({
  id: p.id,
  nom: p.nom,
  prix: p.prix,
  stock: p.stock,
  prioritaire: p.prioritaire === true,
  categorie: typeof p.categorie === 'string' ? p.categorie : '',
  dateAjout: typeof p.dateAjout === 'string' ? p.dateAjout : '',
  description: typeof p.description === 'string' ? p.description : '',
  caracteristiques: Array.isArray(p.caracteristiques)
    ? p.caracteristiques.filter((texte) => typeof texte === 'string')
    : [],
  images: Array.isArray(p.images) ? p.images.filter((nom) => typeof nom === 'string') : []
});

// Fonction pure : garde les produits valides, complétés. Sert au chargement et aux tests.
export const lireProduits = (donnees) => donnees.filter(produitValide).map(completer);

export async function chargerProduits(adresse = 'data/produits.json') {
  let reponse;
  try {
    reponse = await fetch(adresse);
  } catch {
    throw echec('reseau', 'pas de réseau');
  }
  if (reponse.status === 404) throw echec('absent', 'fichier absent');
  if (!reponse.ok) throw echec('serveur', 'erreur du serveur : ' + reponse.status);

  let donnees;
  try {
    donnees = await reponse.json();
  } catch {
    throw echec('format', 'le fichier n’est pas du JSON');
  }
  if (!Array.isArray(donnees)) throw echec('format', 'le fichier ne contient pas un tableau');

  // splice : on remplace le contenu, pas le tableau, que d'autres fichiers ont importé.
  produits.splice(0, produits.length, ...lireProduits(donnees));
}

export function trouverProduit(id) {
  return produits.find((produit) => produit.id === id);
}
