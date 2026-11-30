import { t } from './langue.js';

const zone = () => document.querySelector('#contenu');

// Pendant l'attente : un message role="status" et aria-busy sur le contenu. Renvoie de quoi tout enlever.
export function montrerChargement() {
  const contenu = zone();
  if (!contenu) return () => {};

  const etat = document.createElement('p');
  etat.className = 'etat-chargement';
  etat.setAttribute('role', 'status');
  etat.textContent = t('chargement');
  contenu.setAttribute('aria-busy', 'true');
  contenu.prepend(etat);

  return () => {
    etat.remove();
    contenu.removeAttribute('aria-busy');
  };
}

// En cas d'échec : un message clair pour le client (le détail technique reste dans la console) et « Réessayer ».
export function montrerErreurDonnees(erreur) {
  const contenu = zone();
  if (!contenu) return;

  const alerte = document.createElement('div');
  alerte.className = 'alerte-site';
  alerte.setAttribute('role', 'alert');

  const texte = document.createElement('p');
  // Type inconnu (erreur imprévue) : on retombe sur le message « serveur ».
  const types = ['absent', 'reseau', 'format', 'serveur'];
  texte.textContent = t('donnees-' + (types.includes(erreur.type) ? erreur.type : 'serveur'));

  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'btn';
  bouton.textContent = t('reessayer');
  bouton.addEventListener('click', () => location.reload());

  alerte.append(texte, bouton);
  contenu.prepend(alerte);
}
