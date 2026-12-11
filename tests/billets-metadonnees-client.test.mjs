// Sécurité : les métadonnées d'une commande viennent du navigateur. Elles ne doivent jamais multiplier les billets
// ni donner accès à d'autres soirées que celles payées (avant : 1 billet payé → 500 billets pour n'importe quelle soirée).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fausseBase, utiliserBase, fauxModule } from './aide-fonctions.mjs';
fauxModule('stripe', function Stripe() { return {}; });
fauxModule('qrcode', { toBuffer: async () => Buffer.from('qr') });

const require = createRequire(import.meta.url);
const env = () => Object.assign(process.env, { SUPABASE_URL: 'https://base.test', SUPABASE_SERVICE_ROLE_KEY: 'cle' });
const ligne = (ticket_id, quantity = 1) => ({ description: 'Billet', quantity, amount_subtotal: 2500 * quantity, price: { product: { metadata: { ticket_id, tier_id: 'tier_1' } } } });
const session = metadata => ({ id: 'cs_test_ABCDEFGH12345678', created: 1760000000, amount_total: 2500, currency: 'usd', payment_status: 'paid', customer_details: { name: 'Ama', email: 'ama@example.com' }, metadata });

async function billets(metadata, lignes = [ligne('dc_welcome_party')]) {
  env(); const base = fausseBase({ event_orders: [], event_tickets: [] }); utiliserBase(base);
  const { saveTicketsToSupabase } = require('../netlify/functions/lib/process-checkout-session.js');
  const l = console.log; console.log = () => {};
  try { await saveTicketsToSupabase(session(metadata), lignes); } finally { console.log = l; }
  return base.tables.event_tickets;
}

test('« groupe » envoyé par le navigateur pour un billet simple : ignoré (1 billet payé = 1 billet)', async () => {
  const t = await billets({ group_mode_dc_welcome_party: 'true', group_event_dc_welcome_party: 'dc_all_white_closing_party', group_count_dc_welcome_party: '500' });
  assert.equal(t.length, 1);
  assert.equal(t[0].ticket_id, 'dc_welcome_party');
});

test('« soirées choisies » envoyées pour un billet simple : ignorées (pas de billets pour d’autres soirées)', async () => {
  const t = await billets({ pkg_events_dc_welcome_party: JSON.stringify(['dc_all_white_closing_party', 'dc_all_white_boat_party', 'dc_rnb_day_party']) });
  assert.deepEqual(t.map(x => x.ticket_id), ['dc_welcome_party']);
});

test('quantité 2 sans métadonnées : 2 billets', async () => {
  const t = await billets({}, [ligne('dc_welcome_party', 2)]);
  assert.equal(t.length, 2);
});

test('un code de parrainage « % » ou « _ » ne crédite aucun ambassadeur (jokers échappés)', async () => {
  env();
  const base = fausseBase({ ambassador_applications: [{ id: 7, status: 'approved', discount_code: 'AMA10' }], ambassador_sales: [] });
  utiliserBase(base);
  const { recordAmbassadorSale } = require('../netlify/functions/lib/process-checkout-session.js');
  for (const code of ['%', 'AMA__', 'ama%']) {
    await recordAmbassadorSale({}, session({ referral_code: code }), { tickets: [] });
  }
  assert.equal(base.tables.ambassador_sales.length, 0);
  await recordAmbassadorSale({}, session({ referral_code: 'ama10' }), { tickets: [] });
  assert.equal(base.tables.ambassador_sales.length, 1, 'le vrai code, sans tenir compte de la casse, reste reconnu');
});
