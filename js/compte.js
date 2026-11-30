import { t } from './langue.js';

// Inscription (intersession) : vérifier que les deux mots de passe sont identiques, sans rien envoyer.
export function initialiserCompte() {
  const mdp = document.querySelector('#nouveau-mdp');
  const confirmation = document.querySelector('#confirmation');
  const message = document.querySelector('#message-compte');
  const formulaire = mdp && mdp.closest('form');
  if (!mdp || !confirmation || !message || !formulaire) return;

  formulaire.addEventListener('submit', (event) => {
    event.preventDefault(); // pas encore de serveur : rien ne part

    if (mdp.value !== confirmation.value) {
      message.textContent = t('erreur-confirmation');
      confirmation.focus();
      return;
    }
    message.textContent = t('inscription-ok');
  });
}
