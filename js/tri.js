const rang = ({ stock, prioritaire }) => {
  if (stock === 0) return 2;
  if (prioritaire) return 0;
  return 1;
};

export const trierCatalogue = (liste) =>
  [...liste].sort((a, b) => rang(a) - rang(b));

const garderEpuisesALaFin = (a, b) => Number(a.stock === 0) - Number(b.stock === 0);

export const TRIS = {
  recommande: trierCatalogue,
  'prix-croissant': (liste) =>
    [...liste].sort((a, b) => garderEpuisesALaFin(a, b) || a.prix - b.prix),
  'prix-decroissant': (liste) =>
    [...liste].sort((a, b) => garderEpuisesALaFin(a, b) || b.prix - a.prix)
};

// Liste blanche : un tri inconnu (venu de l'adresse) devient le tri recommandé.
export const lireTri = (valeur) =>
  Object.hasOwn(TRIS, valeur) ? valeur : 'recommande';

export const trierPar = (liste, choix) =>
  TRIS[lireTri(choix)](liste);
