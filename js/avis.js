import { t, tn, locale } from './langue.js';

// Fonction pure : les avis du produit, avec une note entière de 1 à 5 (une note de 50 est écartée).
export const filtrerAvis = (donnees, idProduit) =>
  (Array.isArray(donnees) ? donnees : []).filter((element) =>
    element
    && element.produit === idProduit
    && Number.isInteger(element.note)
    && element.note >= 1
    && element.note <= 5
  );

// Un avis est écrit par un client : tout passe par textContent, jamais innerHTML.
export function creerAvis(element) {
  const ligne = document.createElement('li');
  const auteur = document.createElement('strong');
  const etoiles = document.createElement('span');
  const noteAccessible = document.createElement('span');
  const texte = document.createElement('p');

  auteur.textContent = String(element.auteur ?? '');
  etoiles.setAttribute('aria-hidden', 'true');
  etoiles.textContent = '★'.repeat(element.note);
  noteAccessible.className = 'visuellement-cache';
  noteAccessible.textContent = t('sur-5', { n: element.note });
  texte.textContent = String(element.texte ?? '');

  ligne.append(auteur, ' ', etoiles, noteAccessible, texte);
  return ligne;
}

export async function chargerAvis() {
  const fiche = document.querySelector('.fiche');
  const etat = document.querySelector('#etat-avis');
  const liste = document.querySelector('#liste-avis');
  if (!fiche || !etat || !liste) return;
  // Produit introuvable : pas d'avis à charger, on ne laisse pas « Chargement des avis… ».
  if (!fiche.dataset.id) {
    etat.textContent = t('avis-aucun');
    return;
  }

  try {
    const reponse = await fetch('data/avis.json');
    if (!reponse.ok) throw new Error(reponse.status);

    const donnees = await reponse.json();
    if (!Array.isArray(donnees)) throw new Error('Le fichier des avis est invalide.');

    const avis = filtrerAvis(donnees, fiche.dataset.id);
    liste.replaceChildren(...avis.map(creerAvis));

    if (avis.length === 0) {
      etat.textContent = t('avis-aucun');
      return;
    }

    const total = avis.reduce((somme, element) => somme + element.note, 0);
    const moyenne = new Intl.NumberFormat(locale(), { maximumFractionDigits: 1 }).format(total / avis.length);
    etat.textContent = t('avis-resume', { nombre: tn('avis', avis.length), moyenne });
  } catch (erreur) {
    console.error(erreur);
    liste.replaceChildren();
    etat.textContent = t('avis-erreur');
  }
}
