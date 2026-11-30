import { produits, trouverProduit } from './produits.js';
import { ajouter } from './panier.js';
import { mettreAJourIcone } from './icone-panier.js';
import { formaterPrix } from './outils.js';
import { t } from './langue.js';

// Adresse avec un id inconnu (produit.html?produit=inconnu) : on le dit, au lieu d'afficher un autre produit.
function afficherIntrouvable(fiche) {
  const titre = document.createElement('h1');
  titre.id = 'nom-produit';
  titre.textContent = t('introuvable');
  const texte = document.createElement('p');
  texte.textContent = t('introuvable-texte');
  const lien = document.createElement('a');
  lien.href = 'catalogue.html';
  lien.textContent = t('voir-catalogue');
  const ligneLien = document.createElement('p');
  ligneLien.append(lien);

  fiche.dataset.id = '';
  fiche.replaceChildren(titre, texte, ligneLien);
  document.title = t('introuvable') + ' - Althéa Systems';
  document.querySelector('#produit-fil').textContent = t('introuvable');
  document.querySelectorAll('.avis, .similaires').forEach((section) => {
    section.hidden = true;
  });
}

export function initialiserFiche() {
  const fiche = document.querySelector('.fiche');
  if (!fiche) return;

  const idUrl = new URLSearchParams(location.search).get('produit');
  const produit = trouverProduit(idUrl || fiche.dataset.id);
  if (!produit) {
    // Catalogue vide = échec du chargement, déjà annoncé : on s'arrête sans dire « introuvable ».
    if (produits.length > 0) afficherIntrouvable(fiche);
    return;
  }

  fiche.dataset.id = produit.id;
  document.title = produit.nom + ' - Althéa Systems';
  document.querySelector('#nom-produit').textContent = produit.nom;
  document.querySelector('#produit-fil').textContent = produit.nom;
  document.querySelector('#produit-fil').href = 'produit.html?produit=' + produit.id;
  document.querySelector('#categorie-fil').textContent = t('nav-' + produit.categorie);
  document.querySelector('#description-produit').textContent = produit.description;

  const prix = document.querySelector('#prix-produit');
  prix.textContent = formaterPrix(produit.prix);
  prix.value = String(produit.prix);

  const enStock = produit.stock > 0;
  const etatStock = document.querySelector('#etat-stock');
  etatStock.textContent = t(enStock ? 'dispo-stock' : 'dispo-rupture');
  etatStock.classList.toggle('stock-rupture', !enStock);

  const champ = document.querySelector('#quantite');
  const bouton = document.querySelector('.achat button');
  champ.disabled = !enStock;
  bouton.disabled = !enStock;
  bouton.textContent = t(enStock ? 'ajouter-panier' : 'rupture');

  document.querySelectorAll('#galerie-produit li').forEach((li, index) => {
    const image = li.querySelector('img');
    const nomImage = produit.images[index];
    if (!nomImage) {
      li.hidden = true;
      return;
    }

    li.hidden = false;
    image.src = 'img/' + nomImage + '.svg';
    image.alt = t('photo-vue', { nom: produit.nom, n: index + 1 });
  });

  const listeCaracteristiques = document.querySelector('#liste-caracteristiques');
  listeCaracteristiques.replaceChildren();
  produit.caracteristiques.forEach((texte) => {
    const ligne = document.createElement('li');
    ligne.textContent = texte;
    listeCaracteristiques.append(ligne);
  });

  const formulaire = document.querySelector('.achat');
  const message = document.querySelector('.message-achat');
  formulaire.addEventListener('submit', (event) => {
    event.preventDefault();

    const quantite = Number(champ.value);
    if (!Number.isInteger(quantite) || quantite < 1 || quantite > 10) {
      message.textContent = t('achat-quantite');
      champ.focus();
      return;
    }

    if (!enStock) {
      message.textContent = t('dispo-rupture');
      return;
    }

    for (let i = 0; i < quantite; i++) ajouter(produit.id);
    mettreAJourIcone();
    message.textContent = t('achat-ok', { quantite, nom: produit.nom });
  });

  mettreAJourIcone();
}
