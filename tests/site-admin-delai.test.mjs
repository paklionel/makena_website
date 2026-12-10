// Écran « Billets et prix » : réglage « délai avant complet » (clé sold_out_delay_hours via admin-settings, inchangé).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { serveur, chromium } from './aide.mjs';
import { ouvrirAdmin } from './aide-admin.mjs';

let srv, b;
before(async () => { srv = await serveur(); b = await chromium.launch(); });
after(async () => { await b.close(); srv.close(); });
const json = (status, corps) => ({ status, contentType: 'application/json', body: JSON.stringify(corps) });

test('délai après la soirée : valeur lue, nombre entier ≥ 0 exigé, enregistrement par admin-settings', async () => {
  const posts = [];
  const p = await ouvrirAdmin(b, srv, { routes: {
    '**/.netlify/functions/admin-ticket-config': r => r.fulfill(json(200, { tickets: [] })),
    '**/.netlify/functions/admin-settings': r => {
      if (r.request().method() === 'GET') return r.fulfill(json(200, { settings: [{ key: 'sold_out_delay_hours', value: '12' }, { key: 'autre', value: 'x' }] }));
      posts.push(JSON.parse(r.request().postData())); return r.fulfill(json(200, { ok: true }));
    },
  } });
  await p.goto(srv.url + '/admin#/billets');
  await p.waitForSelector('#bi-delai');
  assert.equal(await p.inputValue('#bi-delai'), '12');
  await p.fill('#bi-delai', '-3');
  await p.click('[data-bi-delai]');
  assert.match(await p.textContent('#bi-delai-err'), /0/);
  assert.equal(posts.length, 0);
  await p.fill('#bi-delai', '48');
  await p.click('[data-bi-delai]');
  await p.waitForFunction(() => /48/.test(document.querySelector('.ad-etat')?.textContent || ''));
  assert.deepEqual(posts, [{ key: 'sold_out_delay_hours', value: '48' }]);
  assert.deepEqual(p.errs, []);
  await p.context().close();
});

test('un éditeur ne voit pas l’écran Billets (réglage réservé au propriétaire)', async () => {
  const { createAdminToken } = await import('./aide-admin.mjs');
  const p = await ouvrirAdmin(b, srv, { jeton: createAdminToken('ed', { role: 'editeur' }) });
  await p.waitForSelector('[data-ad-ligne="accueil"]');
  await p.goto(srv.url + '/admin#/billets');
  await p.waitForSelector('[data-ad-refus]');
  assert.equal(await p.locator('#bi-delai').count(), 0);
  await p.context().close();
});
