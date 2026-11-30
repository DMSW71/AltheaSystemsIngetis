import { defineConfig } from 'vite';

// Un site à plusieurs pages : sans cette liste, seul l'accueil serait construit.
export default defineConfig({
  base: './', // chemins relatifs : le site construit marche dans n'importe quel dossier
  build: {
    rollupOptions: {
      input: {
        index: 'index.html',
        catalogue: 'catalogue.html',
        categorie: 'categorie.html',
        produit: 'produit.html',
        recherche: 'recherche.html',
        panier: 'panier.html',
        inscription: 'inscription.html',
        connexion: 'connexion.html'
      }
    }
  }
});
