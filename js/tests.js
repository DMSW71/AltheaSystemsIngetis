// Tests lancés seulement avec ?tests. Ils travaillent sur des tableaux d'essai :
// ni le vrai catalogue, ni le vrai panier, ni le localStorage ne sont touchés.
import { trierCatalogue, trierPar, lireTri } from './tri.js';
import { formaterPrix } from './outils.js';
import { t, tn } from './langue.js';
import { normaliser, lireCriteres, chercher, distance, correspondance } from './recherche.js';
import { nettoyerLignes, calculerTotal, changerQuantite } from './panier.js';
import { filtrerAvis, creerAvis } from './avis.js';
import { creerCarte } from './catalogue.js';
import { produitValide, lireProduits } from './produits.js';
import { verifierNom, verifierEmail, verifierMotDePasse, reglesManquantes, verifierInscription } from './validation.js';

const NOM_PIEGE = 'Gants nitrile <img src="x" onerror="alert(1)">';

export function lancerTests() {
  // Un épuisé prioritaire ET un épuisé non prioritaire : les deux cas du tri sont couverts.
  const echantillon = [
    { id: 'epuise-prioritaire', nom: 'A', prix: 2, stock: 0, prioritaire: true },
    { id: 'epuise', nom: 'B', prix: 1, stock: 0, prioritaire: false },
    { id: 'normal', nom: 'Stéthoscope', prix: 30, stock: 4, prioritaire: false },
    { id: 'prioritaire', nom: 'Oxymètre', prix: 60, stock: 2, prioritaire: true }
  ];
  const copieAvant = echantillon.map((produit) => produit.id).join(',');
  const recommandes = trierCatalogue(echantillon).map((produit) => produit.id);
  const rangDe = (id) => recommandes.indexOf(id);
  const parPrix = trierPar(echantillon, 'prix-croissant');

  // Catalogue d'essai pour le panier : les prix ne dépendent pas des vraies données.
  const catalogueEssai = { a: { prix: 10 }, b: { prix: 2.5 } };
  const trouverEssai = (id) => catalogueEssai[id];
  const lignesNettoyees = nettoyerLignes([
    { id: 'a', quantite: 1 },
    { id: 'a', quantite: 2 },
    { id: 'inconnu', quantite: 1 },
    { id: 'b', quantite: 'abc' },
    { id: 'b', quantite: 120 }
  ], trouverEssai);

  const avisEssai = [
    { produit: 'p1', auteur: 'Camille', note: 5, texte: 'Bien' },
    { produit: 'p1', auteur: 'Trop haut', note: 50, texte: 'Ignoré' },
    { produit: 'p2', auteur: 'Autre produit', note: 4, texte: 'Ignoré' }
  ];
  const avisPiege = creerAvis({ auteur: '<img src=x onerror=alert(1)>', note: 3, texte: '<script>alert(1)</script>' });
  const cartePiege = creerCarte({ id: 'piege', nom: NOM_PIEGE, prix: 14.9, stock: 0, images: ['gants-nitrile'] });

  // Catalogue d'essai pour la recherche (complété comme les vrais produits).
  const essaiRecherche = lireProduits([
    { id: 'lampe', nom: 'Lampe', prix: 20, stock: 3, dateAjout: '2026-01-10', categorie: 'soins' },
    { id: 'superlampe', nom: 'Superlampe', prix: 80, stock: 0, dateAjout: '2026-05-01', categorie: 'mobilier' },
    { id: 'lampeur', nom: 'Lampeur', prix: 45, stock: 5, dateAjout: '2026-03-01', categorie: 'soins' },
    { id: 'lampes', nom: 'Lampes', prix: 60, stock: 2, dateAjout: '2026-02-01', categorie: 'mobilier' }
  ]);
  const criteres = (adresse, autres = {}) => ({ ...lireCriteres(new URLSearchParams(adresse)), ...autres });
  const ids = (liste) => liste.map((produit) => produit.id).join(',');

  const tests = [
    // La langue est donnée : le test donne le même résultat sur tous les ordinateurs (\s : l'espace insécable d'Intl).
    ['prix 89,9 en français', formaterPrix(89.9, 'fr-FR').replace(/\s/g, ' ') === '89,90 €'],
    ['prix 24 en français', formaterPrix(24, 'fr-FR').replace(/\s/g, ' ') === '24,00 €'],
    ['prix 89,9 en anglais', formaterPrix(89.9, 'en-GB') === '€89.90'],
    ['pluriel : une forme pour 1, une autre pour 2', tn('produits', 1) !== tn('produits', 2) && tn('produits', 2).includes('2')],
    ['traduction : valeur insérée, clé inconnue rendue telle quelle', t('supprimer-nom', { nom: 'X' }).includes('X') && t('cle-inconnue') === 'cle-inconnue'],
    ['épuisé non prioritaire après les disponibles', rangDe('epuise') > rangDe('normal')],
    ['prioritaire disponible en tête', recommandes[0] === 'prioritaire'],
    ['prioritaire épuisé quand même après les disponibles', rangDe('epuise-prioritaire') > rangDe('normal')],
    ['le tableau original ne change pas', echantillon.map((produit) => produit.id).join(',') === copieAvant],
    ['tri par prix : épuisés à la fin, puis du moins cher au plus cher', parPrix[0].id === 'normal' && parPrix[2].stock === 0 && parPrix[3].stock === 0],
    ['tri inconnu devient recommandé', lireTri('<script>') === 'recommande'],
    ['recherche sans accent', normaliser(' StéThoscope ') === 'stethoscope'],
    ['prix maximum 50 et disponibles (tableau d’essai)', ids(chercher(essaiRecherche, criteres('prixMax=50&disponible=oui'))) === 'lampe,lampeur'],
    ['adresse : catégorie inventée ignorée', criteres('categorie[]=pirate&categorie[]=soins').categories.join(',') === 'soins'],
    ['adresse : prix « abc » ignoré', criteres('prixMax=abc').prixMax === Infinity],
    ['adresse : ordre et tri inventés', criteres('ordre=zzz&tri=<script>').ordre === 'asc' && criteres('tri=<script>').tri === 'pertinence'],
    ['distance stetoscope / stethoscope = 1', distance('stetoscope', 'stethoscope') === 1],
    ['rang 1 : exact', correspondance('Otoscope à LED', 'otoscope') === 1],
    ['rang 2 : un caractère de différence', correspondance('Stéthoscope double pavillon', 'stetoscope') === 2],
    ['rang 3 : commence par', correspondance('Oxymètre de pouls', 'oxy') === 3],
    ['rang 4 : contient', correspondance('Tensiomètre de bras', 'iomet') === 4],
    ['rang 0 : pas de correspondance, recherche vide = 4', correspondance('Gants', 'lampe') === 0 && correspondance('Gants', '') === 4],
    ['ordre complet de correspondance', ids(chercher(essaiRecherche, criteres('q=lampe'))) === 'lampe,lampes,lampeur,superlampe'],
    ['tri prix décroissant', ids(chercher(essaiRecherche, criteres('tri=prix&ordre=desc'))) === 'superlampe,lampes,lampeur,lampe'],
    ['tri nouveauté décroissante', ids(chercher(essaiRecherche, criteres('tri=nouveaute&ordre=desc'))) === 'superlampe,lampeur,lampes,lampe'],
    ['tri disponibilité : en stock d’abord', chercher(essaiRecherche, criteres('tri=disponibilite')).at(-1).id === 'superlampe'],
    ['panier : doublons fusionnés, lignes invalides ignorées', lignesNettoyees.length === 1 && lignesNettoyees[0].quantite === 3],
    ['panier : total sur un catalogue d’essai', calculerTotal([{ id: 'a', quantite: 2 }, { id: 'b', quantite: 2 }], trouverEssai) === 25],
    ['panier : une quantité vide ou 0 est refusée, pas supprimée', changerQuantite('a', Number('')) === false && changerQuantite('a', 0) === false],
    ['avis : seuls ceux du produit, note de 1 à 5', filtrerAvis(avisEssai, 'p1').length === 1],
    ['avis piégé affiché en texte', avisPiege.querySelector('img, script') === null && avisPiege.textContent.includes('<script>')],
    ['nom de produit piégé affiché en texte', cartePiege.querySelector('h3 img') === null && cartePiege.querySelector('h3').textContent === NOM_PIEGE],
    ['produit valide accepté, id et prix invalides refusés', produitValide({ id: 'oxymetre', nom: 'Oxymètre', prix: 34.5, stock: 3 })
      && !produitValide({ id: 'Oxy Mètre', nom: 'Oxymètre', prix: 34.5, stock: 3 })
      && !produitValide({ id: 'oxymetre', nom: 'Oxymètre', prix: 'abc', stock: 3 })],
    ['produits reçus : les invalides sont écartés', lireProduits([{ id: 'a', nom: 'A', prix: 1, stock: 0 }, { id: 'b', nom: '', prix: 1, stock: 0 }, null]).length === 1],
    ['produits reçus : valeurs par défaut', (() => {
      const [p] = lireProduits([{ id: 'a', nom: 'A', prix: 1, stock: 2 }]);
      return p.description === '' && p.caracteristiques.length === 0 && p.prioritaire === false;
    })()],
    ['formulaire : e-mail sans @ refusé', verifierEmail('nom.exemple.fr') === 'erreur-email' && verifierEmail('nom@exemple.fr') === null],
    ['formulaire : mot de passe de 7 caractères refusé', reglesManquantes('Abcde1!').includes('regle-longueur')],
    ['formulaire : « abcdefg1 » refusé (majuscule et caractère spécial manquants)', verifierMotDePasse('abcdefg1') === 'erreur-mdp' && reglesManquantes('abcdefg1').join(',') === 'regle-majuscule,regle-special'],
    ['formulaire : « Abcdef1! » accepté', verifierMotDePasse('Abcdef1!') === null],
    ['formulaire : « N’Diaye » accepté, « 12345 » refusé', verifierNom('N’Diaye') === null && verifierNom("N'Diaye") === null && verifierNom('12345') === 'erreur-nom'],
    ['formulaire : confirmation différente et CGU non cochées', JSON.stringify(verifierInscription({ prenom: 'Ana', nom: 'Diaz', courriel: 'a@b.fr', motdepasse: 'Abcdef1!', confirmation: 'x', cgu: false })) === JSON.stringify({ confirmation: 'erreur-confirmation', cgu: 'erreur-cgu' })],
    // Si une donnée sensible arrive un jour dans le stockage, ce test passe au rouge.
    ['stockage : seulement le panier et la langue', (() => {
      try {
        const cles = Object.keys(localStorage);
        return cles.filter((cle) => cle.startsWith('althea')).every((cle) => ['althea-panier', 'althea-langue'].includes(cle))
          && !cles.some((cle) => /mdp|pass|carte|card|email|courriel/i.test(cle));
      } catch {
        return true; // stockage indisponible : rien n'y est gardé
      }
    })()]
  ];

  let reussis = 0;
  tests.forEach(([nom, ok]) => {
    console.assert(ok, 'Échec : ' + nom);
    if (ok) reussis += 1;
  });
  console.log('Tests : ' + reussis + ' / ' + tests.length + ' réussis');
  return reussis === tests.length;
}
