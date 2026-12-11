// E-mail groupé d'une soirée : « Envoyer un essai » n'écrit qu'à l'adresse donnée, sujet marqué [TEST],
// sans toucher aux acheteurs ; adresse invalide refusée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fausseBase, utiliserBase } from './aide-fonctions.mjs';

const require = createRequire(import.meta.url);
process.env.ADMIN_SESSION_SECRET = 'secret-de-test';
const { createAdminToken } = require('../netlify/functions/lib/admin-auth.js');
const { listTicketDefinitions } = require('../netlify/functions/lib/ticket-catalog.js');

function reseau() {
  const envois = []; const vrai = globalThis.fetch;
  globalThis.fetch = async (u, o) => {
    if (String(u).includes('api.resend.com')) { envois.push(JSON.parse(o.body)); return new Response('{"id":"e1"}', { status: 200 }); }
    return new Response('[]', { status: 200 });
  };
  process.env.SUPABASE_URL = 'https://base.test'; process.env.SUPABASE_SERVICE_ROLE_KEY = 'cle';
  process.env.RESEND_API_KEY = 're'; process.env.TICKET_FROM_EMAIL = 'tickets@makenaevents.com';
  return { envois, fin: () => { globalThis.fetch = vrai; for (const k of ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'RESEND_API_KEY', 'TICKET_FROM_EMAIL']) delete process.env[k]; } };
}

const def = listTicketDefinitions()[0];
const appel = corps => require('../netlify/functions/admin-event-blast.js').handler({
  httpMethod: 'POST', headers: { authorization: 'Bearer ' + createAdminToken('lea') }, queryStringParameters: { eventId: def.id }, body: JSON.stringify({ eventId: def.id, ...corps }),
});

test('essai : un seul e-mail, à l’adresse donnée, sujet [TEST], {name} remplacé', async () => {
  const n = reseau();
  utiliserBase(fausseBase({ event_tickets: [{ holder_name: 'Ada L', holder_email: 'ada@example.com', ticket_code: 'A1', event_name: def.name, status: 'valid' }], eventbrite_imports: [] }));
  let r;
  try { r = await appel({ subject: 'New venue', body: 'Hi {name}', test: 'moi@makenaevents.com' }); } finally { n.fin(); }
  assert.equal(r.statusCode, 200, r.body);
  assert.deepEqual(n.envois.map(e => e.to), ['moi@makenaevents.com']);
  assert.equal(n.envois[0].subject, '[TEST] New venue');
  assert.match(n.envois[0].html, /Hi Ada/);
  assert.equal(JSON.parse(r.body).test, true);
});

test('essai : adresse invalide refusée, rien n’est envoyé', async () => {
  const n = reseau();
  utiliserBase(fausseBase({ event_tickets: [], eventbrite_imports: [] }));
  let r;
  try { r = await appel({ subject: 'S', body: 'B', test: 'pas-une-adresse' }); } finally { n.fin(); }
  assert.equal(r.statusCode, 400);
  assert.equal(n.envois.length, 0);
});
