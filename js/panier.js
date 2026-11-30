import { trouverProduit } from './produits.js';

export const CLE = 'althea-panier';
const QUANTITE_MAX = 99;

const quantiteValide = (quantite) =>
  Number.isInteger(quantite) && quantite >= 1 && quantite <= QUANTITE_MAX;

// Fonction pure : garde les lignes valides et fusionne les doublons (même id = une seule ligne).
export function nettoyerLignes(lignes, trouver = trouverProduit) {
  if (!Array.isArray(lignes)) return [];

  const propres = [];
  lignes.forEach((ligne) => {
    if (!ligne || typeof ligne.id !== 'string' || !trouver(ligne.id)) return;
    if (!quantiteValide(ligne.quantite)) return;

    const existante = propres.find((element) => element.id === ligne.id);
    if (existante) {
      existante.quantite = Math.min(existante.quantite + ligne.quantite, QUANTITE_MAX);
    } else {
      propres.push({ id: ligne.id, quantite: ligne.quantite });
    }
  });
  return propres;
}

function charger() {
  try {
    if (typeof localStorage === 'undefined') return [];
    return nettoyerLignes(JSON.parse(localStorage.getItem(CLE) || '[]'));
  } catch {
    return [];
  }
}

// Le panier n'est plus relu à l'import : il vérifie que chaque produit existe, il doit attendre les produits.
export const panier = [];

export function sauvegarder() {
  try {
    if (typeof localStorage === 'undefined') return;
    const lignes = panier.map(({ id, quantite }) => ({ id, quantite }));
    localStorage.setItem(CLE, JSON.stringify(lignes));
  } catch {
    // Le site reste utilisable si le stockage est indisponible.
  }
}

export function ajouter(id) {
  const produit = trouverProduit(id);
  if (!produit || produit.stock === 0) return;

  const ligne = panier.find((article) => article.id === id);
  if (ligne) {
    if (ligne.quantite < QUANTITE_MAX) ligne.quantite += 1;
  } else {
    panier.push({ id, quantite: 1 });
  }
  sauvegarder();
}

// Renvoie false si la quantité est refusée : la suppression passe seulement par supprimer().
export function changerQuantite(id, quantite) {
  if (!quantiteValide(quantite)) return false;

  const ligne = panier.find((article) => article.id === id);
  if (!ligne) return false;
  ligne.quantite = quantite;
  sauvegarder();
  return true;
}

export function supprimer(id) {
  const index = panier.findIndex((article) => article.id === id);
  if (index < 0) return;
  panier.splice(index, 1);
  sauvegarder();
}

export const compterArticles = () =>
  panier.reduce((total, ligne) => total + ligne.quantite, 0);

// trouver : remplaçable par un catalogue d'essai dans les tests.
export const calculerTotal = (lignes = panier, trouver = trouverProduit) =>
  lignes.reduce((total, ligne) => {
    const produit = trouver(ligne.id);
    return produit ? total + produit.prix * ligne.quantite : total;
  }, 0);

export function recharger() {
  panier.splice(0, panier.length, ...charger());
}

// Appelée par main.js une fois les produits chargés.
export function initialiserPanier() {
  recharger();
}
