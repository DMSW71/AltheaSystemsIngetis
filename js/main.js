import { produits, chargerProduits } from './produits.js';
import { lireTri, trierPar } from './tri.js';
import { afficherCatalogue } from './catalogue.js';
import { initialiserMenu } from './menu.js';
import { initialiserCarrousel } from './carrousel.js';
import { initialiserRecherche } from './recherche.js';
import { initialiserFiche } from './fiche.js';
import { chargerAvis } from './avis.js';
import { ajouter, CLE, recharger, initialiserPanier } from './panier.js';
import { mettreAJourIcone } from './icone-panier.js';
import { initialiserVuePanier, afficherPanier } from './vue-panier.js';
import { initialiserInscription, initialiserConnexion } from './formulaires.js';
import { t, tn, initialiserLangue } from './langue.js';
import { montrerChargement, montrerErreurDonnees } from './chargement.js';

// La langue en premier : le chargement et les erreurs ont besoin des textes.
await initialiserLangue();

// Le menu et le carrousel n'ont pas besoin des données : ils marchent pendant le chargement.
initialiserMenu();
initialiserCarrousel();

// Les données d'abord (await dans un module : la suite attend), puis tout ce qui en a besoin.
const fin = montrerChargement();
try {
  await chargerProduits();
} catch (erreur) {
  console.error(erreur); // le détail technique pour la console
  montrerErreurDonnees(erreur); // un message clair pour le client
} finally {
  fin();
}
initialiserPanier();

const listeCategorie = document.querySelector('#liste-produits');
const listeCatalogue = document.querySelector('#liste-catalogue');
if (listeCatalogue) {
  const choix = new URLSearchParams(location.search).get('tri');
  afficherCatalogue(listeCatalogue, trierPar(produits, lireTri(choix)));
}
if (listeCategorie) {
  const caseDispo = document.querySelector('#dispo-seulement');
  const nombreProduits = document.querySelector('#nb-produits');
  const choixTri = document.querySelector('#choix-tri');
  const params = new URLSearchParams(location.search);
  let triCourant = lireTri(params.get('tri'));
  if (choixTri) choixTri.value = triCourant;

  const diagnostic = produits.filter((produit) =>
    produit.categorie === 'diagnostic'
  );

  const rafraichir = () => {
    let visibles = diagnostic;
    if (caseDispo && caseDispo.checked) {
      visibles = diagnostic.filter((produit) => produit.stock > 0);
    }
    const tries = trierPar(visibles, triCourant);
    afficherCatalogue(listeCategorie, tries);
    if (nombreProduits) {
      nombreProduits.textContent = tn('produits', tries.length);
    }
  };

  if (caseDispo) caseDispo.addEventListener('change', rafraichir);
  if (choixTri) {
    choixTri.addEventListener('change', () => {
      triCourant = lireTri(choixTri.value);
      choixTri.value = triCourant;
      const nouvelleAdresse = new URLSearchParams(location.search);
      nouvelleAdresse.set('tri', triCourant);
      history.replaceState(null, '', '?' + nouvelleAdresse.toString());
      rafraichir();
    });
  }
  rafraichir();
}

initialiserRecherche();
initialiserFiche();
chargerAvis();

initialiserVuePanier();
initialiserInscription();
initialiserConnexion();

document.querySelectorAll('#liste-produits, #liste-catalogue, #resultats-produits')
  .forEach((liste) => {
    liste.addEventListener('click', (event) => {
      const bouton = event.target.closest('button[data-id]');
      if (!bouton || bouton.disabled) return;

      ajouter(bouton.dataset.id);
      mettreAJourIcone();
      const produit = produits.find((element) => element.id === bouton.dataset.id);
      const message = document.querySelector('#message-catalogue')
        || document.querySelector('#message-recherche');
      if (message && produit) message.textContent = t('achat-ok', { quantite: 1, nom: produit.nom });
    });
  });

mettreAJourIcone();

window.addEventListener('storage', (event) => {
  if (event.key !== CLE) return;
  recharger();
  mettreAJourIcone();
  if (document.querySelector('#lignes-panier')) afficherPanier();
});

// Les tests travaillent sur des tableaux d'essai : ils ne touchent jamais au vrai panier.
// Les tests seulement en développement : dans le site construit (npm run build), ce code et tests.js disparaissent.
if (import.meta.env?.DEV && new URLSearchParams(location.search).has('tests')) {
  const { lancerTests } = await import('./tests.js');
  lancerTests();
}
