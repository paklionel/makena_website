import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { serveur, chromium, horsLigne, rendu, RACINE } from './aide.mjs';

test('/afriskii : page voyage en vente, vrais billets Stripe, réservation des chambres', async () => {
  const h = await rendu('/afriskii');
  assert.ok(h, 'page rendue');
  assert.ok(!existsSync(join(RACINE, 'afriskii.html')), 'ancien fichier supprimé');
  assert.match(h, /data-ticket-id="afriskii_all_access_pass"/);
  assert.match(h, /data-ticket-id="afriskii_ski_pass"/);
  assert.match(h, /class="[^"]*stripe-ticket-button/);
  assert.match(h, /href="\/afriskii-snow-escape\?room=shared"/);
  assert.match(h, /href="\/afriskii-snow-escape\?room=private"/);
  assert.match(h, /21\+/);
  assert.match(h, /Feb 4–8, 2027/);
  assert.match(h, /<script src="\/assets\/site\/panier.js" defer><\/script>/);
  assert.doesNotMatch(h, /src="\/script\.js"/, 'plus l’ancien script de 68 Ko');
  assert.match(h, /<ul class="nav-links vo-cart"/);
});

test('un voyage sans billet en ligne ne charge pas le panier', async () => {
  const h = await rendu('/jamaica');
  assert.doesNotMatch(h, /src="\/script\.js"|panier\.js/);
});

let srv, b;
before(async () => { srv = await serveur(); b = await chromium.launch(); });
after(async () => { await b.close(); srv.close(); });

test('achat Afriskii : prix du palier en direct, vraie rareté, ouverture du paiement, aucune erreur', async () => {
  const ctx = await b.newContext({ viewport: { width: 375, height: 800 } }); await horsLigne(ctx);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/.netlify/functions/ticket-availability', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ events: [{ ticketId: 'afriskii_all_access_pass', soldOut: false, activeTier: { name: 'Tier 2', amount: 28500, currency: 'usd' }, tiers: [{ name: 'Tier 1', amount: 25500, currency: 'usd', soldOut: true, active: false, remaining: 0 }, { name: 'Tier 2', amount: 28500, currency: 'usd', soldOut: false, lowInventory: true, remaining: 7, active: true }] }] }) }));
  const corps = [];
  await p.route('**/.netlify/functions/create-checkout-session', r => { corps.push(r.request().postData()); r.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'Test: checkout stopped.' }) }); });
  await p.goto(srv.url + '/afriskii');
  const bouton = p.locator('[data-ticket-id="afriskii_all_access_pass"]');
  await p.waitForFunction(() => /285/.test(document.querySelector('[data-ticket-id="afriskii_all_access_pass"]').textContent));
  assert.match(await p.textContent('.ticket-tier-summary'), /7 left/);
  for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, 500); await p.waitForTimeout(60); }
  await bouton.scrollIntoViewIfNeeded();
  await bouton.click();
  await p.waitForSelector('.checkout-modal--open');
  await p.waitForFunction(() => /checkout stopped/.test(document.querySelector('#makena-checkout-container').textContent));
  assert.match(corps[0], /afriskii_all_access_pass/);
  assert.ok(await p.locator('.checkout-modal__dialog').isVisible());
  assert.deepEqual(errs, []);
  await ctx.close();
});

test('panier Afriskii : seul le bouton du panier apparaît (pas de sélecteur de devise ni de thème)', async () => {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); await horsLigne(ctx);
  const p = await ctx.newPage();
  await p.goto(srv.url + '/afriskii');
  await p.waitForSelector('.vo-cart .cart-nav-btn');
  const visibles = await p.$$eval('.vo-cart > li', l => l.filter(x => x.offsetParent !== null).map(x => x.className || x.querySelector('button')?.id));
  assert.deepEqual(visibles, ['makena-cart-nav-btn']);
  assert.equal(await p.locator('.vo-cart > li').count(), 1, 'ni devise ni thème injectés');
  await ctx.close();
});

test('/afriskii : aucune requête vers des services tiers inutiles (images Unsplash, géolocalisation, taux de change)', async () => {
  const ctx = await b.newContext({ viewport: { width: 375, height: 800 } }); await horsLigne(ctx);
  const p = await ctx.newPage(); const tiers = [];
  p.on('request', r => { if (/unsplash|ipapi|er-api/.test(r.url())) tiers.push(r.url()); });
  await p.goto(srv.url + '/afriskii', { waitUntil: 'load' }); await p.waitForTimeout(500);
  assert.deepEqual(tiers, []);
});

for (const w of [320, 375, 1280]) test(`/afriskii à ${w} px : pas de débordement`, async () => {
  const ctx = await b.newContext({ viewport: { width: w, height: 800 } }); await horsLigne(ctx);
  const p = await ctx.newPage();
  await p.goto(srv.url + '/afriskii');
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await ctx.close();
});
