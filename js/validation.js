// Les règles du § X. Chaque règle est une fonction pure : une valeur → un code d'erreur (clé de i18n) ou null.

// Lettres (accents compris), espaces, tirets, apostrophes ; 50 au plus. « N’Diaye » passe, « 12345 » non.
export function verifierNom(valeur) {
  const nom = String(valeur ?? '').trim();
  if (!nom) return 'erreur-requis';
  return /^\p{L}[\p{L}\s'’-]*$/u.test(nom) && nom.length <= 50 ? null : 'erreur-nom';
}

export function verifierEmail(valeur) {
  const email = String(valeur ?? '').trim();
  if (!email) return 'erreur-requis';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254 ? null : 'erreur-email';
}

// Les 5 règles du mot de passe ; les clés servent aussi à la liste affichée sous le champ.
export const REGLES_MDP = [
  { cle: 'regle-longueur', test: (mdp) => mdp.length >= 8 },
  { cle: 'regle-majuscule', test: (mdp) => /\p{Lu}/u.test(mdp) },
  { cle: 'regle-minuscule', test: (mdp) => /\p{Ll}/u.test(mdp) },
  { cle: 'regle-chiffre', test: (mdp) => /[0-9]/.test(mdp) },
  { cle: 'regle-special', test: (mdp) => /[^\p{L}\p{N}\s]/u.test(mdp) }
];

export const reglesManquantes = (mdp) =>
  REGLES_MDP.filter((regle) => !regle.test(mdp)).map((regle) => regle.cle);

export function verifierMotDePasse(valeur) {
  const mdp = String(valeur ?? '');
  if (!mdp) return 'erreur-requis';
  return reglesManquantes(mdp).length ? 'erreur-mdp' : null;
}

// Garde seulement les champs en erreur : un objet vide = tout est bon.
const seulementErreurs = (resultats) =>
  Object.fromEntries(Object.entries(resultats).filter(([, code]) => code));

export const verifierInscription = (d) => seulementErreurs({
  prenom: verifierNom(d.prenom),
  nom: verifierNom(d.nom),
  courriel: verifierEmail(d.courriel),
  motdepasse: verifierMotDePasse(d.motdepasse),
  confirmation: !d.confirmation ? 'erreur-requis'
    : d.confirmation !== d.motdepasse ? 'erreur-confirmation' : null,
  cgu: d.cgu ? null : 'erreur-cgu'
});

export const verifierConnexion = (d) => seulementErreurs({
  email: verifierEmail(d.email),
  mdp: d.mdp ? null : 'erreur-requis'
});
