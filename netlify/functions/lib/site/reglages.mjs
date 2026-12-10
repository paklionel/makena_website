// Réglages du site modifiables dans l'admin : un document app_settings « site:… » par réglage, son schéma
// (même format que les pages, d'où le formulaire généré) et ses valeurs par défaut (celles du code).
import trips from '../trips.js';

const L = (fr, en) => ({ fr, en });
const T = (cle, fr, en, o = {}) => ({ cle, type: 'texte', libelle: L(fr, en), ...o });
const TL = (cle, fr, en, o = {}) => ({ cle, type: 'texte_long', libelle: L(fr, en), ...o });
const N = (cle, fr, en, o = {}) => ({ cle, type: 'nombre', libelle: L(fr, en), ...o });
const B = (cle, fr, en, o = {}) => ({ cle, type: 'booleen', libelle: L(fr, en), ...o });
const PAGE = '^/?[a-z0-9][a-z0-9/._-]{0,119}$';
const FIGE = L('Ne plus le changer après la première réservation.', 'Never change it after the first booking.');

const SCHEMA_SEJOURS = [{
  cle: 'sejours', type: 'liste', unique: 'code', libelle: L('Séjours réservables en ligne', 'Trips booked online'),
  aide: L('Prix, acompte, chambres et textes des e-mails de chaque séjour. La page de réservation et le paiement lisent ces valeurs.', 'Prices, deposit, rooms and email texts of each trip. The booking page and checkout read these values.'),
  champs: [
    T('code', 'Code du séjour', 'Trip code', { requis: true, max: 12, motif: '^[A-Z0-9]{2,12}$', aide: L('Majuscules et chiffres, ex. PC2026. Début des références de réservation. ' + FIGE.fr, 'Capitals and digits, e.g. PC2026. Start of booking references. ' + FIGE.en) }),
    T('nom', 'Nom du séjour (e-mails)', 'Trip name (emails)', { requis: true, max: 120 }),
    T('produit', 'Nom du produit chez Stripe', 'Product name in Stripe', { requis: true, max: 120 }),
    T('destination', 'Destination', 'Destination', { max: 120 }),
    T('hebergement', 'Hébergement', 'Accommodation', { max: 120 }),
    T('dates', 'Dates affichées', 'Dates shown', { max: 80 }),
    N('acompte', 'Acompte par personne ($)', 'Deposit per person ($)', { requis: true, aide: L('Non remboursable. Les frais de carte s’ajoutent au paiement.', 'Non-refundable. Card fees are added at checkout.') }),
    T('page_retour', 'Page de réservation (adresse sans le domaine)', 'Booking page (address without the domain)', { max: 120, motif: PAGE, aide: L('Ex. afriskii-snow-escape. Le client y revient après le paiement.', 'E.g. afriskii-snow-escape. The customer comes back here after paying.') }),
    B('colocation', 'Colocation proposée (une personne seule dans une chambre partagée)', 'Roommate matching offered (one person in a shared room)'),
    B('nombre_choisi', 'Le client choisit le nombre de personnes', 'Customer picks the number of people'),
    N('personnes_max', 'Personnes maximum par réservation', 'Maximum people per booking', { defaut: 4 }),
    { cle: 'chambres', type: 'liste', requis: true, unique: 'id', libelle: L('Chambres', 'Rooms'), champs: [
      T('id', 'Code de la chambre', 'Room code', { requis: true, max: 30, motif: '^[a-z0-9_]{1,30}$', aide: L('Minuscules, ex. double. Repris dans la page de réservation. ' + FIGE.fr, 'Lowercase, e.g. double. Used on the booking page. ' + FIGE.en) }),
      T('libelle', 'Nom au paiement', 'Name at checkout', { requis: true, max: 120 }),
      T('libelle_email', 'Nom dans les e-mails (vide : le même)', 'Name in emails (empty: the same)', { max: 120 }),
      T('libelle_colocation', 'Nom en colocation (e-mails)', 'Name when roommate matching (emails)', { max: 120 }),
      N('personnes', 'Personnes par chambre (vide : au choix)', 'People per room (empty: customer picks)'),
      N('prix', 'Prix par personne ($)', 'Price per person ($)', { requis: true }),
    ] },
    T('solde_produit', 'Nom du produit du solde chez Stripe', 'Balance product name in Stripe', { max: 160, aide: L('{room} est remplacé par le nom de la chambre.', '{room} is replaced by the room name.') }),
    T('solde_page', 'Page après paiement du solde', 'Page after the balance is paid', { max: 120, motif: PAGE }),
    { cle: 'whatsapp', type: 'lien', libelle: L('Lien du groupe WhatsApp (vide : aucun)', 'WhatsApp group link (empty: none)') },
    TL('whatsapp_confirmation', 'E-mail d’acompte : texte du groupe', 'Deposit email: group text', { max: 1000 }),
    TL('whatsapp_colocation', 'E-mail de colocation : texte du groupe', 'Roommate email: group text', { max: 1000 }),
    TL('whatsapp_solde', 'E-mail de solde : texte du groupe', 'Balance email: group text', { max: 1000 }),
    T('fin_texte', 'Phrase de fin des e-mails', 'Closing line of the emails', { max: 120 }),
    T('fin_emoji', 'Emoji de fin', 'Closing emoji', { max: 8 }),
  ],
}];

/** Refus métier d'un séjour (prix sous l'acompte, nombre de personnes…), en plus du schéma. */
function erreursSejours(c) {
  return (c.sejours || []).flatMap((s, i) => (trips.convertir(s) ? [] : [{ champ: `sejours[${i}].chambres`, code: 'sejour',
    message: L('prix par personne supérieur à l’acompte, personnes de 1 à 10', 'price per person above the deposit, 1 to 10 people') }]));
}

export const REGLAGES = {
  sejours: { cle: trips.CLE, schema: SCHEMA_SEJOURS, defauts: () => ({ sejours: structuredClone(trips.DEFAUTS_SEJOURS) }), erreurs: erreursSejours, purge: ['site'] },
};
