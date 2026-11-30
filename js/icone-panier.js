import { compterArticles } from './panier.js';
import { tn } from './langue.js';

export function mettreAJourIcone() {
  const nombre = compterArticles();
  document.querySelectorAll('.panier').forEach((lien) => {
    lien.classList.toggle('a-des-articles', nombre > 0);
    const compteur = lien.querySelector('.visuellement-cache');
    if (compteur) {
      compteur.textContent = tn('articles', nombre);
    }
  });
}
