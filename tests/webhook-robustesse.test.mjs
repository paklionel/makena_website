// Webhook Stripe : jamais « 200 » pour un paiement que la base n'a pas enregistré (Stripe ne réessaierait plus) ;
// paiement du solde compté une seule fois même si Stripe renvoie l'événement ; billets envoyés une seule fois.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fausseBase, utiliserBase, fauxModule } from './aide-fonctions.mjs';

const require = createRequire(import.meta.url);
const SESSIONS = {};
fauxModule('stripe', function Stripe() {
  return {
    webhooks: { constructEvent: raw => JSON.parse(raw) },
    checkout: { sessions: { retrieve: async id => SESSIONS[id] } },
  };
});
fauxModule('qrcode', { toBuffer: async () => Buffer.from('qr') });

const env = (o = {}) => Object.assign(process.env, { STRIPE_SECRET_KEY: 'sk', STRIPE_WEBHOOK_SECRET: 'wh', SUPABASE_URL: 'https://base.test', SUPABASE_SERVICE_ROLE_KEY: 'cle', ...o });
const nettoyer = () => { for (const k of ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'RESEND_API_KEY', 'TICKET_FROM_EMAIL']) delete process.env[k]; };
const evenement = session => { SESSIONS[session.id] = { line_items: { data: [] }, payment_status: 'paid', ...session }; return { httpMethod: 'POST', headers: { 'stripe-signature': 's' }, body: JSON.stringify({ type: 'checkout.session.completed', data: { object: { id: session.id, payment_status: 'paid' } } }) }; };
const webhook = async ev => require('../netlify/functions/stripe-webhook.js').handler(ev);
const muet = async f => { const e = console.error, l = console.log; const notes = []; console.error = (...a) => notes.push(a.join(' ')); console.log = () => {}; try { return [await f(), notes]; } finally { console.error = e; console.log = l; } };

const RESA = () => ({ id: 'b1', price_per_person: 50000, guest_count: 2, deposit_total: 20000, balance_paid_total: 10000, balance_payment_status: 'pending' });
const SOLDE = { id: 'cs_solde', amount_total: 30000, payment_intent: 'pi_s1', metadata: { booking_type: 'trip_balance', booking_id: 'b1', booking_ref: 'MK-1' } };

test('solde de séjour : compté une fois, même si Stripe renvoie l’événement', async () => {
  env(); const base = fausseBase({ trip_bookings: [RESA()] }); utiliserBase(base);
  try {
    const [r1] = await muet(() => webhook(evenement(SOLDE)));
    const [r2] = await muet(() => webhook(evenement(SOLDE)));
    assert.equal(r1.statusCode, 200); assert.equal(r2.statusCode, 200);
    assert.equal(base.tables.trip_bookings[0].balance_paid_total, 40000);
    assert.equal(base.tables.trip_bookings[0].balance_stripe_payment_intent_id, 'pi_s1');
  } finally { nettoyer(); }
});

test('solde de séjour : lecture ou écriture en échec → 500 (Stripe réessaie), rien d’écrasé', async () => {
  for (const op of ['select', 'update']) {
    env(); const base = fausseBase({ trip_bookings: [RESA()] }, { erreurs: { [`trip_bookings:${op}`]: { message: 'panne' } } }); utiliserBase(base);
    try {
      const [r] = await muet(() => webhook(evenement(SOLDE)));
      assert.equal(r.statusCode, 500, op);
      assert.equal(base.tables.trip_bookings[0].balance_paid_total, 10000, op);
    } finally { nettoyer(); }
  }
});

test('base non configurée : 500 pour un solde, un séjour et une commande de billets', async () => {
  for (const s of [SOLDE, { id: 'cs_t', amount_total: 20000, metadata: { booking_type: 'trip', booking_id: 'b1' } }, { id: 'cs_billets', amount_total: 5000, metadata: {} }]) {
    env({ SUPABASE_URL: '' });
    try { const [r] = await muet(() => webhook(evenement(s))); assert.equal(r.statusCode, 500, s.id); } finally { nettoyer(); }
  }
});

test('acompte de séjour : écriture en échec → 500 ; réservation introuvable → 200 et alerte « PAID BUT UNMATCHED »', async () => {
  const s = { id: 'cs_trip', amount_total: 20000, payment_intent: 'pi_t', metadata: { booking_type: 'trip', booking_id: 'b1', booking_ref: 'MK-1', payment_type: 'deposit' } };
  env(); utiliserBase(fausseBase({ trip_bookings: [RESA()] }, { erreurs: { 'trip_bookings:update': { message: 'panne' } } }));
  try { const [r] = await muet(() => webhook(evenement(s))); assert.equal(r.statusCode, 500); } finally { nettoyer(); }
  env(); utiliserBase(fausseBase({ trip_bookings: [] }));
  try {
    const [r, notes] = await muet(() => webhook(evenement(s)));
    assert.equal(r.statusCode, 200);
    assert.ok(notes.some(n => /PAID BUT UNMATCHED/.test(n) && /cs_trip/.test(n)), notes.join('\n'));
  } finally { nettoyer(); }
});

test('billets : deux envois simultanés (webhook + page de succès) → un seul e-mail par billet ; échec → réessayable', async () => {
  env({ RESEND_API_KEY: 're', TICKET_FROM_EMAIL: 'tickets@makenaevents.com' });
  const commande = { id: 'o1', customer_email: 'a@x.com', ticket_email_sent_at: null };
  const base = fausseBase({ event_orders: [{ ...commande }] }); utiliserBase(base);
  const vrai = globalThis.fetch; let envois = 0, echec = false;
  globalThis.fetch = async u => { if (String(u).includes('resend')) { envois++; return echec ? new Response('{"message":"down"}', { status: 500 }) : new Response('{"id":"e"}', { status: 200 }); } return new Response('[]', { status: 200 }); };
  const { sendTicketsAutomatically } = require('../netlify/functions/lib/process-checkout-session.js');
  const billet = { ticket_code: 'MKN-1', event_name: 'Welcome Party', holder_name: 'Ada' };
  try {
    await Promise.all([sendTicketsAutomatically({ headers: {} }, { ...commande }, [billet]), sendTicketsAutomatically({ headers: {} }, { ...commande }, [billet])]);
    assert.equal(envois, 1, 'un seul envoi');
    assert.ok(base.tables.event_orders[0].ticket_email_sent_at);
    base.tables.event_orders[0].ticket_email_sent_at = null; echec = true; envois = 0;
    await assert.rejects(sendTicketsAutomatically({ headers: {} }, { ...commande }, [billet]));
    assert.equal(base.tables.event_orders[0].ticket_email_sent_at, null, 'échec : la réservation de l’envoi est libérée, un nouvel essai pourra envoyer');
  } finally { globalThis.fetch = vrai; nettoyer(); }
});

test('vente ambassadeur : écriture en échec → erreur journalisée (plus de perte silencieuse)', async () => {
  env();
  const { recordAmbassadorSale } = require('../netlify/functions/lib/process-checkout-session.js');
  utiliserBase(fausseBase({ ambassador_applications: [{ id: 'a1', status: 'approved', discount_code: 'KOFI10' }], ambassador_sales: [] }, { erreurs: { 'ambassador_sales:upsert': { message: 'panne' } } }));
  const session = { id: 'cs_amb', amount_total: 1000, created: 1700000000, metadata: { referral_code: 'kofi10' }, customer_details: { email: 'a@x.com' } };
  try {
    await assert.rejects(recordAmbassadorSale({}, session, { tickets: [{ event_name: 'X' }] }), /ambassador sale/i);
    for (const code of ['', 'kofi10']) {
      const s2 = { ...session, metadata: {}, total_details: { breakdown: { discounts: [{ amount: 200, discount: { promotion_code: { code: code || 'KOFI10' } } }] } } };
      await assert.rejects(recordAmbassadorSale({}, s2, { tickets: [] }), /ambassador sale/i);
    }
  } finally { nettoyer(); }
});

test('billets : places réservées non passées à « payé » → 500 (Stripe réessaie)', async () => {
  env();
  utiliserBase(fausseBase({ event_orders: [], event_tickets: [], event_ticket_reservations: [{ stripe_session_id: 'cs_places', status: 'pending' }] }, { erreurs: { 'event_ticket_reservations:update': { message: 'panne' } } }));
  const ev = evenement({ id: 'cs_places', created: 1700000000, amount_total: 5000, metadata: {}, customer_details: { email: 'a@x.com', name: 'Ada' }, line_items: { data: [{ quantity: 1, description: 'Welcome Party', amount_total: 5000, price: { product: { metadata: {} } } }] } });
  try {
    const [r, notes] = await muet(() => webhook(ev));
    assert.equal(r.statusCode, 500);
    assert.ok(notes.some(n => /saveTicketsToSupabase/.test(n)), notes.join('\n'));
  } finally { nettoyer(); }
});
