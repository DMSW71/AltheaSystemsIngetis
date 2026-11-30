import { produits } from './produits.js';
import { lireTri, trierPar } from './tri.js';
import { afficherCatalogue } from './catalogue.js';
import { pluriel } from './outils.js';

export const normaliser = (texte) =>
  String(texte).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export const lireNombre = (texte, parDefaut) => {
  if (!texte) return parDefaut;
  const nombre = Number(texte);
  return Number.isFinite(nombre) && nombre >= 0 ? nombre : parDefaut;
};

export const CATEGORIES = ['Diagnostic', 'Soins', 'Accessoires', 'Consommables'];

const contientCaracteristique = (produit, texte) =>
  !texte || (produit.caracteristiques ?? []).some(([nom, valeur]) =>
    normaliser(nom + ' ' + valeur).includes(normaliser(texte)));

export const filtrerProduits = (
  liste,
  {
    mot = '', description = '', caracteristique = '',
    prixMin = 0, prixMax = Infinity, dispo = false, categories = []
  } = {}
) => liste.filter((produit) =>
  normaliser(produit.nom).includes(normaliser(mot))
  && normaliser(produit.description ?? '').includes(normaliser(description))
  && contientCaracteristique(produit, caracteristique)
  && produit.prix >= prixMin
  && produit.prix <= prixMax
  && (!dispo || produit.stock > 0)
  && (categories.length === 0 || categories.includes(produit.categorie))
);

export function initialiserRecherche() {
  const liste = document.querySelector('#resultats-produits');
  if (!liste) return;

  const params = new URLSearchParams(location.search);
  const mot = params.get('q') ?? params.get('titre') ?? '';
  const prixMin = lireNombre(params.get('prixMin'), 0);
  const prixMax = lireNombre(params.get('prixMax'), Infinity);
  const description = params.get('description') ?? '';
  const caracteristique = params.get('caracteristique') ?? '';
  const dispo = params.get('disponible') === 'oui';
  // Liste blanche : seules les catégories connues sont gardées.
  const categories = params.getAll('categorie[]').filter((nom) => CATEGORIES.includes(nom));
  const tri = lireTri(params.get('tri'));
  const resultat = trierPar(
    filtrerProduits(produits, {
      mot, description, caracteristique, prixMin, prixMax, dispo, categories
    }),
    tri
  );

  const titre = document.querySelector('#titre-resultats');
  titre.textContent = mot
    ? 'Résultats pour « ' + mot + ' » : ' + pluriel(resultat.length, 'produit')
    : 'Résultats : ' + pluriel(resultat.length, 'produit');

  afficherCatalogue(liste, resultat);
  document.querySelector('#aucun-resultat').hidden = resultat.length > 0;

  const pagination = document.querySelector('.resultats .pagination');
  if (pagination) pagination.hidden = true;

  const champEntete = document.querySelector('#q');
  if (champEntete) champEntete.value = mot;

  const champTitre = document.querySelector('#titre');
  if (champTitre) champTitre.value = mot;

  const min = document.querySelector('#prixMin');
  if (min) min.value = params.has('prixMin') && prixMin !== 0 ? String(prixMin) : '';

  const max = document.querySelector('#prixMax');
  if (max) max.value = Number.isFinite(prixMax) ? String(prixMax) : '';

  const caseDispo = document.querySelector('#disponible');
  if (caseDispo) caseDispo.checked = dispo;

  const champDescription = document.querySelector('#description');
  if (champDescription) champDescription.value = description;

  const champCaracteristique = document.querySelector('#caracteristique');
  if (champCaracteristique) champCaracteristique.value = caracteristique;

  document.querySelectorAll('input[name="categorie[]"]').forEach((caseCategorie) => {
    caseCategorie.checked = categories.includes(caseCategorie.value);
  });

  // « nouveauté » et « disponibilité » n'ont pas encore de tri : on garde l'option choisie à l'écran.
  const choixTri = document.querySelector('#tri');
  const triDemande = params.get('tri');
  if (choixTri) {
    const optionExiste = [...choixTri.options].some((option) => option.value === triDemande);
    choixTri.value = optionExiste ? triDemande : tri;
  }
}
