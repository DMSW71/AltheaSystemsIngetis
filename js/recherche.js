import { produits } from './produits.js';
import { trierCatalogue } from './tri.js';
import { afficherCatalogue } from './catalogue.js';
import { attendre } from './outils.js';
import { t, tn } from './langue.js';

export const normaliser = (texte) =>
  String(texte).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

// Un vrai nombre positif venu de l'adresse, sinon la valeur par défaut (« abc » est ignoré).
export const lireNombre = (texte, parDefaut) => {
  if (!texte) return parDefaut;
  const nombre = Number(texte);
  return Number.isFinite(nombre) && nombre >= 0 ? nombre : parDefaut;
};

// Listes blanches : une valeur inventée dans l'adresse n'atteint jamais le filtre.
export const CATEGORIES = ['diagnostic', 'soins', 'mobilier', 'consommables'];
export const TRIS_RECHERCHE = ['pertinence', 'prix', 'nouveaute', 'disponibilite'];

export const lireCriteres = (params) => {
  const tri = params.get('tri');
  return {
    titre: params.get('q') ?? params.get('titre') ?? '',
    description: params.get('description') ?? '',
    caracteristique: params.get('caracteristique') ?? '',
    prixMin: lireNombre(params.get('prixMin'), 0),
    prixMax: lireNombre(params.get('prixMax'), Infinity),
    categories: params.getAll('categorie[]').filter((nom) => CATEGORIES.includes(nom)),
    dispo: params.get('disponible') === 'oui',
    tri: TRIS_RECHERCHE.includes(tri) ? tri : 'pertinence',
    ordre: params.get('ordre') === 'desc' ? 'desc' : 'asc'
  };
};

// Distance de Levenshtein : le nombre de lettres à changer, ajouter ou enlever.
export function distance(a, b) {
  let avant = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const ligne = [i];
    for (let j = 1; j <= b.length; j++) {
      const cout = a[i - 1] === b[j - 1] ? 0 : 1;
      ligne[j] = Math.min(avant[j] + 1, ligne[j - 1] + 1, avant[j - 1] + cout);
    }
    avant = ligne;
  }
  return avant[b.length];
}

const rangUnTexte = (texte, mot) => {
  if (texte === mot) return 1;
  if (mot.length >= 4 && distance(texte, mot) === 1) return 2;
  if (texte.startsWith(mot)) return 3;
  if (texte.includes(mot)) return 4;
  return 0;
};

// Rang : 1 exact, 2 un caractère de différence, 3 commence par, 4 contient, 0 pas de correspondance.
// On compare au texte entier et à chacun de ses mots ; une recherche vide donne 4.
export function correspondance(texte, recherche) {
  const mot = normaliser(recherche);
  if (!mot) return 4;
  const complet = normaliser(texte);
  const rangs = [complet, ...complet.split(/\s+/)]
    .map((morceau) => rangUnTexte(morceau, mot))
    .filter((rang) => rang > 0);
  return rangs.length ? Math.min(...rangs) : 0;
}

// Un tri = une comparaison écrite une fois en croissant ; × -1 pour décroissant.
export const COMPARER = {
  prix: (a, b) => a.prix - b.prix,
  nouveaute: (a, b) => a.dateAjout.localeCompare(b.dateAjout),
  disponibilite: (a, b) => Number(b.stock > 0) - Number(a.stock > 0)
};

const contientCaracteristique = (produit, texte) =>
  !texte || produit.caracteristiques.some((caracteristique) =>
    normaliser(caracteristique).includes(normaliser(texte)));

// Fonction pure : filtre par toutes les facettes, puis trie.
export function chercher(liste, criteres) {
  const gardes = trierCatalogue(liste) // à égalité, l'ordre du catalogue (sort est stable)
    .map((produit) => ({
      produit,
      rangNom: correspondance(produit.nom, criteres.titre),
      rangDescription: correspondance(produit.description, criteres.description)
    }))
    .filter(({ produit, rangNom, rangDescription }) =>
      rangNom > 0
      && rangDescription > 0
      && produit.prix >= criteres.prixMin
      && produit.prix <= criteres.prixMax
      && (criteres.categories.length === 0 || criteres.categories.includes(produit.categorie))
      && (!criteres.dispo || produit.stock > 0)
      && contientCaracteristique(produit, criteres.caracteristique));

  if (criteres.tri === 'pertinence') {
    gardes.sort((a, b) => a.rangNom - b.rangNom || a.rangDescription - b.rangDescription);
  } else {
    const sens = criteres.ordre === 'desc' ? -1 : 1;
    gardes.sort((a, b) => sens * COMPARER[criteres.tri](a.produit, b.produit));
  }
  return gardes.map(({ produit }) => produit);
}

export function afficherResultats(criteres) {
  const liste = document.querySelector('#resultats-produits');
  if (!liste) return;

  const debut = performance.now();
  const resultat = chercher(produits, criteres);

  const nombre = tn('produits', resultat.length);
  document.querySelector('#titre-resultats').textContent = criteres.titre
    ? t('resultats-pour', { mot: criteres.titre, nombre })
    : t('tous-produits', { nombre });
  afficherCatalogue(liste, resultat);
  document.querySelector('#aucun-resultat').hidden = resultat.length > 0;

  // Le § VII exige moins de 100 ms : on le vérifie au lieu de le supposer.
  const duree = performance.now() - debut;
  if (duree > 100) console.warn('Recherche lente : ' + Math.round(duree) + ' ms');
}

// Remet chaque choix dans le formulaire : le client voit quels filtres sont actifs.
function remplirFormulaire(criteres) {
  const valeurs = {
    '#q': criteres.titre,
    '#titre': criteres.titre,
    '#description': criteres.description,
    '#caracteristique': criteres.caracteristique,
    '#prixMin': criteres.prixMin > 0 ? String(criteres.prixMin) : '',
    '#prixMax': Number.isFinite(criteres.prixMax) ? String(criteres.prixMax) : '',
    '#tri': criteres.tri,
    '#ordre': criteres.ordre
  };
  Object.entries(valeurs).forEach(([selecteur, valeur]) => {
    const champ = document.querySelector(selecteur);
    if (champ) champ.value = valeur;
  });
  const caseDispo = document.querySelector('#disponible');
  if (caseDispo) caseDispo.checked = criteres.dispo;
  document.querySelectorAll('input[name="categorie[]"]').forEach((caseCategorie) => {
    caseCategorie.checked = criteres.categories.includes(caseCategorie.value);
  });
}

export function initialiserRecherche() {
  if (!document.querySelector('#resultats-produits')) return;

  const criteres = lireCriteres(new URLSearchParams(location.search));
  afficherResultats(criteres);
  remplirFormulaire(criteres);

  const pagination = document.querySelector('.resultats .pagination');
  if (pagination) pagination.hidden = true;

  // Recherche pendant la frappe : l'adresse suit, sans rechargement, le focus reste dans le champ.
  const champTitre = document.querySelector('#titre');
  if (!champTitre) return;
  champTitre.addEventListener('input', attendre(() => {
    const params = new URLSearchParams(location.search);
    params.delete('q');
    params.set('titre', champTitre.value);
    history.replaceState(null, '', '?' + params.toString());
    afficherResultats(lireCriteres(params));
  }, 200));
}
