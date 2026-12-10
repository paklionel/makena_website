// Schéma des billets ajoutés dans l'admin (clé app_settings « site:billets ») : sert au formulaire et à la validation.
const L = (fr, en) => ({ fr, en });
export const SCHEMA_BILLETS = [{
  cle: 'billets', type: 'liste', unique: 'id', libelle: L('Billets ajoutés dans l’admin', 'Tickets added in the admin'),
  aide: L('Ils s’ajoutent aux billets existants sans les changer. Mettez l’identifiant dans le champ « Billet » des tarifs d’une page pour le vendre.', 'They add to the existing tickets without changing them. Put the id in the “Ticket” field of a page’s prices to sell it.'),
  champs: [
    { cle: 'id', type: 'texte', requis: true, max: 65, motif: '^site_[a-z0-9_]{1,60}$', libelle: L('Identifiant (site_…)', 'Id (site_…)'), aide: L('Ex. site_dc_sunset_brunch : minuscules, chiffres, « _ ». Ne plus le changer après la première vente.', 'E.g. site_dc_sunset_brunch: lowercase, digits, “_”. Never change it after the first sale.') },
    { cle: 'nom', type: 'texte', requis: true, max: 200, libelle: L('Nom sur le billet et chez Stripe', 'Name on the ticket and in Stripe') },
    { cle: 'description', type: 'texte_long', max: 1000, libelle: L('Description', 'Description') },
    { cle: 'date', type: 'date', requis: true, libelle: L('Date', 'Date') },
    { cle: 'heure', type: 'texte', max: 80, libelle: L('Horaires affichés', 'Times shown'), aide: L('Ex. 10:00 PM – 3:00 AM', 'E.g. 10:00 PM – 3:00 AM') },
    { cle: 'lieu', type: 'texte', max: 200, libelle: L('Lieu', 'Venue') },
    { cle: 'devise', type: 'choix', requis: true, valeurs: ['usd', 'eur'], defaut: 'usd', libelle: L('Devise', 'Currency') },
    { cle: 'actif', type: 'booleen', libelle: L('En vente', 'On sale'), aide: L('Décoché : le billet s’affiche « Sold out ».', 'Unchecked: the ticket shows “Sold out”.') },
    { cle: 'paliers', type: 'liste', requis: true, libelle: L('Paliers de prix (dans l’ordre de vente)', 'Price tiers (in selling order)'), champs: [
      { cle: 'nom', type: 'texte', requis: true, max: 80, libelle: L('Nom du palier', 'Tier name') },
      { cle: 'prix', type: 'nombre', requis: true, libelle: L('Prix (ex. 25 ou 35.50)', 'Price (e.g. 25 or 35.50)') },
      { cle: 'capacite', type: 'nombre', libelle: L('Places (vide : illimité)', 'Seats (empty: unlimited)') },
      { cle: 'seuil', type: 'nombre', defaut: 10, libelle: L('« Plus que X places » à partir de', '“Only X left” from') },
    ] },
  ],
}];
