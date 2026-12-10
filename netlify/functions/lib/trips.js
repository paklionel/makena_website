// Prix des séjours réservables en ligne (acompte ou paiement complet), lus par trip-booking-checkout pour facturer
// et par la page de réservation pour afficher exactement les mêmes montants. Montants en centimes USD.
const TRIP_CONFIGS = {
    PC2026: {
        refPrefix: 'PC2026',
        depositPerPerson: 25000,
        returnPage: 'trips.html',
        productName: 'Punta Cana 2026',
        rooms: {
            triple: { label: 'Triple Share Room (3 guests)', guestCount: 3, pricePerPerson: 65000 },
            double: { label: 'Double Share Room (2 guests)', guestCount: 2, pricePerPerson: 79900 },
            single: { label: 'Single Private Room', guestCount: 1, pricePerPerson: 139900 }
        }
    },
    AS2027: {
        refPrefix: 'AS2027',
        depositPerPerson: 20000,
        returnPage: 'afriskii-snow-escape.html',
        productName: 'Makena Snow Escape 2027',
        rooms: {
            shared:  { label: 'Stay Slay — Shared King Room',        guestCount: null, pricePerPerson: 85000 },
            private: { label: 'Makena Snow Escape — Private Room', guestCount: 1,    pricePerPerson: 120000 }
        }
    }
};

module.exports = { TRIP_CONFIGS };
