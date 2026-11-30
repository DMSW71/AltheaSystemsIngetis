import { t, tn } from './langue.js';
import { REGLES_MDP, reglesManquantes, verifierInscription, verifierConnexion } from './validation.js';

const champsDe = (form) => [...form.elements].filter((champ) => champ.name && champ.id);

// Les valeurs du formulaire, rangées par name (case à cocher : vrai ou faux).
const lire = (form) => Object.fromEntries(champsDe(form).map((champ) =>
  [champ.name, champ.type === 'checkbox' ? champ.checked : champ.value]));

// Le message dit quoi corriger ; pour le mot de passe : ce qui manque encore.
function texteErreur(champ, code) {
  if (code === 'erreur-mdp') {
    return t('erreur-mdp', { manque: reglesManquantes(champ.value).map((cle) => t(cle)).join(', ') });
  }
  return t(code);
}

// aria-invalid dit « ce champ est faux » ; le message, relié par aria-describedby, est lu avec lui.
function marquer(form, erreurs) {
  champsDe(form).forEach((champ) => {
    const message = form.querySelector('#erreur-' + champ.id);
    const code = erreurs[champ.name];
    if (code) champ.setAttribute('aria-invalid', 'true');
    else champ.removeAttribute('aria-invalid');
    if (message) message.textContent = code ? texteErreur(champ, code) : '';
  });
}

// Le résumé en haut : un lien par erreur vers son champ ; il reçoit le focus.
function resumer(form, erreurs) {
  const resume = form.querySelector('.resume-erreurs');
  if (!resume) return;
  const enErreur = champsDe(form).filter((champ) => erreurs[champ.name]);
  resume.replaceChildren();
  resume.hidden = enErreur.length === 0;
  if (resume.hidden) return;

  const titre = document.createElement('p');
  titre.textContent = tn('resume', enErreur.length);
  const liste = document.createElement('ul');
  enErreur.forEach((champ) => {
    const ligne = document.createElement('li');
    const lien = document.createElement('a');
    lien.href = '#' + champ.id;
    // Le nom du champ (son label sans « (obligatoire) »), puis quoi corriger : « Prénom : Ce champ est obligatoire. »
    const nom = (form.querySelector(`label[for="${champ.id}"]`)?.textContent ?? '').replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+/g, ' ').trim();
    lien.textContent = (nom ? nom + ' : ' : '') + texteErreur(champ, erreurs[champ.name]);
    ligne.append(lien);
    liste.append(ligne);
  });
  resume.append(titre, liste);
  resume.focus();
}

// Les 5 règles cochées pendant la frappe : couleur + symbole (CSS) + texte caché « fait » / « manquant ».
function suivreRegles(champ) {
  const lignes = document.querySelectorAll('#regles-mdp li[data-regle]');
  const mettreAJour = () => lignes.forEach((ligne) => {
    const regle = REGLES_MDP.find((element) => element.cle === ligne.dataset.regle);
    const respectee = Boolean(regle && regle.test(champ.value));
    ligne.classList.toggle('ok', respectee);
    ligne.querySelector('.etat-regle').textContent = t(respectee ? 'regle-ok' : 'regle-manque');
  });
  champ.addEventListener('input', mettreAJour);
  mettreAJour();
}

export function initialiserInscription() {
  const mdp = document.querySelector('#nouveau-mdp');
  const form = mdp && mdp.closest('form');
  if (!form) return;

  form.noValidate = true; // nos messages, pas les bulles du navigateur (sans JavaScript, required reste actif)
  suivreRegles(mdp);
  form.addEventListener('submit', (event) => {
    event.preventDefault(); // pas encore de serveur : rien ne part
    const erreurs = verifierInscription(lire(form));
    marquer(form, erreurs);
    resumer(form, erreurs);
    const message = document.querySelector('#message-compte');
    if (message) message.textContent = Object.keys(erreurs).length ? '' : t('inscription-ok');
  });
}

// Imite le serveur : 600 ms d'attente, puis un refus (il n'y a pas encore de comptes).
const simulerServeur = () => new Promise((resoudre) => {
  setTimeout(() => resoudre({ ok: false }), 600);
});

export function initialiserConnexion() {
  const mdp = document.querySelector('#mdp');
  const form = mdp && mdp.closest('form');
  if (!form) return;

  form.noValidate = true;
  const bouton = form.querySelector('button[type="submit"]');
  const message = form.querySelector('#message-connexion');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const erreurs = verifierConnexion(lire(form));
    marquer(form, erreurs);
    resumer(form, erreurs);
    if (Object.keys(erreurs).length) return;

    bouton.disabled = true; // pas de double envoi
    bouton.textContent = t('connexion-en-cours');
    const reponse = await simulerServeur();
    bouton.disabled = false;
    bouton.textContent = t('connexion-bouton');
    if (reponse.ok) return;

    // Message vague : on ne dit jamais si l'e-mail existe.
    const lien = document.createElement('a');
    lien.href = 'index.html#contact';
    lien.textContent = t('mdp-oublie');
    message.replaceChildren(t('connexion-echec') + ' ', lien);
    mdp.value = '';
    mdp.focus();
  });
}
