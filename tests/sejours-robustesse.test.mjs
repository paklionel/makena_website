// Réservation de séjour et demande de solde : pas de réservation à moitié enregistrée, pas de montant au-delà du solde.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fausseBase, utiliserBase, fauxModule } from './aide-fonctions.mjs';

const require = createRequire(import.meta.url);
process.env.ADMIN_SESSION_SECRET = 'secret-de-test';
const { createAdminToken } = require('../netlify/functions/lib/admin-auth.js');
const trips = require('../netlify/functions/lib/trips.js');

const sessions = [];
fauxModule('stripe', function Stripe() {
  return { checkout: { sessions: { create: async s => { sessions.push(s); return { id: 'cs_1', client_secret: 'sec', url: 'https://pay.test/cs_1' }; } } } };
});
function env() { process.env.SUPABASE_URL = 'https://base.test'; process.env.SUPABASE_SERVICE_ROLE_KEY = 'cle'; process.env.STRIPE_SECRET_KEY = 'sk'; process.env.STRIPE_PUBLISHABLE_KEY = 'pk'; sessions.length = 0; }
function nettoyer() { for (const k of ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'STRIPE_SECRET_KEY', 'STRIPE_PUBLISHABLE_KEY']) delete process.env[k]; trips.oublierSejours(); }
async function sansReglage(f) { const vrai = globalThis.fetch; globalThis.fetch = async () => new Response('[]'); try { return await f(); } finally { globalThis.fetch = vrai; nettoyer(); } }
const invite = { firstName: 'Ada', email: 'ada@example.com', phone: '123456', country: 'US' };

test('réservation : invités non enregistrés → 500, aucun paiement ouvert, réservation retirée', async () => {
  env();
  const b = fausseBase({ trip_bookings: [], trip_booking_guests: [] }, { erreurs: { 'trip_booking_guests:insert': { message: 'panne' } } });
  utiliserBase(b);
  const r = await sansReglage(() => require('../netlify/functions/trip-booking-checkout.js').handler({ httpMethod: 'POST', headers: { host: 'makenaevents.com' }, body: JSON.stringify({ tripId: 'PC2026', roomType: 'single', guests: [invite], currency: 'USD' }) }));
  assert.equal(r.statusCode, 500, r.body);
  assert.equal(sessions.length, 0);
  assert.equal(b.tables.trip_bookings.length, 0);
});

const RESA = { id: 'b1', booking_ref: 'PC2026-AB', trip_id: 'PC2026', room_type: 'single', payment_status: 'paid', price_per_person: 150000, guest_count: 2, deposit_total: 60000, balance_paid_total: 100000, primary_email: 'ada@example.com', primary_first_name: 'Ada' };
const demander = (corps, b) => { env(); utiliserBase(b); return sansReglage(() => require('../netlify/functions/admin-trip-balance-request.js').handler({ httpMethod: 'POST', headers: { host: 'makenaevents.com', authorization: 'Bearer ' + createAdminToken('lea') }, body: JSON.stringify(corps) })); };

test('demande de solde : montant par défaut = reste à payer (déjà versé déduit)', async () => {
  const r = await demander({ bookingRef: 'PC2026-AB' }, fausseBase({ trip_bookings: [{ ...RESA }] }));
  assert.equal(r.statusCode, 200, r.body);
  assert.equal(JSON.parse(r.body).balanceTotal, 140000);
});

test('demande de solde : montant au-delà du reste à payer refusé (400), sans lien créé', async () => {
  const r = await demander({ bookingRef: 'PC2026-AB', customAmount: '1500' }, fausseBase({ trip_bookings: [{ ...RESA }] }));
  assert.equal(r.statusCode, 400, r.body);
  assert.equal(sessions.length, 0);
});

test('demande de solde : tout est déjà payé → 400', async () => {
  const r = await demander({ bookingRef: 'PC2026-AB' }, fausseBase({ trip_bookings: [{ ...RESA, balance_paid_total: 240000 }] }));
  assert.equal(r.statusCode, 400, r.body);
});
