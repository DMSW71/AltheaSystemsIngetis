import { locale } from './langue.js';

// Tous les prix du site sont TTC, écrits selon la langue : « 89,90 € », « €89.90 », « ٨٩٫٩٠ € ».
export const formaterPrix = (prix, langue = locale()) =>
  new Intl.NumberFormat(langue, { style: 'currency', currency: 'EUR' }).format(prix);

// Attend une pause de `delai` ms avant d'appeler la fonction : pas un calcul à chaque lettre tapée.
export const attendre = (fonction, delai) => {
  let minuteur;
  return (...valeurs) => {
    clearTimeout(minuteur);
    minuteur = setTimeout(() => fonction(...valeurs), delai);
  };
};
