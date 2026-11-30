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
  noteAccessible.textContent = element.note + ' sur 5';
  texte.textContent = String(element.texte ?? '');

  ligne.append(auteur, ' ', etoiles, noteAccessible, texte);
  return ligne;
}

export async function chargerAvis() {
  const fiche = document.querySelector('.fiche');
  const etat = document.querySelector('#etat-avis');
  const liste = document.querySelector('#liste-avis');
  if (!fiche || !etat || !liste || !fiche.dataset.id) return;

  try {
    const reponse = await fetch('data/avis.json');
    if (!reponse.ok) throw new Error(reponse.status);

    const donnees = await reponse.json();
    if (!Array.isArray(donnees)) throw new Error('Le fichier des avis est invalide.');

    const avis = filtrerAvis(donnees, fiche.dataset.id);
    liste.replaceChildren(...avis.map(creerAvis));

    if (avis.length === 0) {
      etat.textContent = 'Aucun avis pour le moment.';
      return;
    }

    const total = avis.reduce((somme, element) => somme + element.note, 0);
    const moyenne = (total / avis.length).toFixed(1).replace('.', ',');
    etat.textContent = avis.length + ' avis · note moyenne : ' + moyenne + ' sur 5.';
  } catch (erreur) {
    console.error(erreur);
    liste.replaceChildren();
    etat.textContent = 'Les avis ne sont pas disponibles pour le moment.';
  }
}
