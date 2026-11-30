// Tous les prix du site sont TTC : une seule règle, une seule fonction d'affichage.
export const formaterPrix = (prix) => `${prix.toFixed(2).replace('.', ',')} €`;

// « 1 produit », « 2 produits » : le mot prend un s seulement au-delà de 1.
export const pluriel = (nombre, mot) => `${nombre} ${mot}${nombre > 1 ? 's' : ''}`;
