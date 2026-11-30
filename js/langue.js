// Les langues du site (liste blanche) et leur sens d'écriture.
const LANGUES = { fr: 'ltr', en: 'ltr', ar: 'rtl' };
const LOCALES = { fr: 'fr-FR', en: 'en-GB', ar: 'ar' };
export const CLE_LANGUE = 'althea-langue';

let langue = 'fr';
let dico = {};

const lireStockage = () => {
  try { return localStorage.getItem(CLE_LANGUE); } catch { return null; }
};

// L'adresse d'abord, puis le choix gardé, puis la langue du navigateur, sinon le français.
export function choisirLangue() {
  const demandee = new URLSearchParams(location.search).get('lang');
  if (Object.hasOwn(LANGUES, demandee)) return demandee;
  const gardee = lireStockage();
  if (Object.hasOwn(LANGUES, gardee)) return gardee;
  const navigateur = (navigator.languages ?? [])
    .map((code) => code.slice(0, 2))
    .find((code) => Object.hasOwn(LANGUES, code));
  return navigateur ?? 'fr';
}

export const langueActuelle = () => langue;
export const locale = () => LOCALES[langue];

// t('supprimer-nom', { nom: 'Oxymètre' }) → « Supprimer Oxymètre ». Clé inconnue : la clé elle-même.
export const t = (cle, valeurs = {}) =>
  (dico[cle] ?? cle).replace(/\{(\w+)\}/g, (morceau, nom) => (nom in valeurs ? valeurs[nom] : morceau));

// tn('produits', 2) → « 2 produits » : la bonne forme du pluriel selon la langue (l'arabe en a 6).
export const tn = (cle, n, valeurs = {}) => {
  const forme = new Intl.PluralRules(locale()).select(n);
  const cleForme = Object.hasOwn(dico, `${cle}.${forme}`) ? `${cle}.${forme}` : `${cle}.other`;
  return t(cleForme, { n: new Intl.NumberFormat(locale()).format(n), ...valeurs });
};

async function chargerDico(code) {
  const reponse = await fetch(`i18n/${code}.json`);
  if (!reponse.ok) throw new Error('dictionnaire absent : ' + code);
  return reponse.json();
}

// Les liens de langue gardent la page et ses paramètres (?produit=…), seule la langue change.
function preparerLiensLangue() {
  document.querySelectorAll('.langues a[hreflang]').forEach((lien) => {
    const params = new URLSearchParams(location.search);
    params.set('lang', lien.hreflang);
    lien.href = '?' + params.toString();
    if (lien.hreflang === langue) lien.setAttribute('aria-current', 'true');
    else lien.removeAttribute('aria-current');
  });
}

export async function initialiserLangue() {
  langue = choisirLangue();
  try {
    dico = await chargerDico(langue);
  } catch (erreur) {
    console.error(erreur);
    langue = 'fr';
    dico = await chargerDico('fr').catch(() => ({})); // sans dictionnaire, les textes du HTML restent
  }
  try { localStorage.setItem(CLE_LANGUE, langue); } catch { /* stockage indisponible : la langue vaut pour cette page */ }

  document.documentElement.lang = langue;
  document.documentElement.dir = LANGUES[langue];
  // Les traductions aussi avec textContent.
  // data-i18n-n : un nombre à insérer (« Diapositive {n} »).
  document.querySelectorAll('[data-i18n]').forEach((element) => {
    if (Object.hasOwn(dico, element.dataset.i18n)) element.textContent = t(element.dataset.i18n, { n: element.dataset.i18nN });
  });
  // Les noms lus par le lecteur d'écran : aria-label et alt.
  document.querySelectorAll('[data-i18n-label]').forEach((element) => {
    if (Object.hasOwn(dico, element.dataset.i18nLabel)) element.setAttribute('aria-label', t(element.dataset.i18nLabel));
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((element) => {
    if (Object.hasOwn(dico, element.dataset.i18nAlt)) element.alt = t(element.dataset.i18nAlt);
  });
  preparerLiensLangue();
}
