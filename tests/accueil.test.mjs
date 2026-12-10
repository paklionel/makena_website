import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, serveur } from './aide.mjs';

let srv, b;
before(async () => { srv = await serveur(); b = await chromium.launch(); });
after(async () => { await b.close(); srv.close(); });
const page = async (o = {}) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, ...o }); const p = await ctx.newPage(); p.setDefaultTimeout(5000); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); return p; };
const ouvrir = (p, h = '/') => p.goto(srv.url + h, { waitUntil: 'domcontentloaded' });
const dansVue = (p, s) => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }, s);

test('accueil : socle posé, aucune erreur JS', async () => {
  const p = await page();
  await ouvrir(p); await p.waitForTimeout(500);
  assert.equal(await p.locator('#mk-top').count(), 1);
  assert.equal(await p.locator('#mk-menu').count(), 1);
  assert.equal(await p.locator('footer.vy.vy-nogl').count(), 1);
  assert.equal(await p.locator('#vyglform').count(), 0, 'pas de liste dans le pied');
  assert.deepEqual(p.errs, []);
});

test('accueil : /#events et /#faq visibles', async () => {
  const p = await page();
  for (const h of ['events', 'faq']) {
    await ouvrir(p, '/#' + h); await p.waitForTimeout(900);
    assert.ok(await dansVue(p, '#' + h), h + ' dans la vue');
  }
});

test('accueil : liens réels, Reserve vers /afriskii, aucune donnée d\'exemple', async () => {
  const p = await page();
  await ouvrir(p);
  assert.equal(await p.locator('a[href="#"]').count(), 0);
  const res = await p.$$eval('[data-ac-reserve]', l => l.map(a => a.getAttribute('href')));
  assert.ok(res.length >= 2, 'au moins deux boutons Reserve');
  assert.ok(res.every(h => h === '/afriskii'), res.join(','));
  assert.ok(!/SAMPLE/.test(await p.textContent('main')));
});

test('accueil : pas de débordement à 320, 375 et 1280', async () => {
  for (const width of [320, 375, 1280]) {
    const p = await page({ viewport: { width, height: 800 } });
    await ouvrir(p); await p.waitForTimeout(400);
    const [sw, cw] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    assert.ok(sw <= cw, width + ' px : ' + sw + ' > ' + cw);
  }
});

test('accueil : sans JavaScript, tout le texte est visible', async () => {
  const p = await page({ javaScriptEnabled: false });
  await ouvrir(p);
  const caches = await p.$$eval('main .rv', l => l.filter(e => getComputedStyle(e).opacity !== '1').length);
  assert.equal(caches, 0);
  assert.ok(await p.isVisible('#events h2'));
  assert.ok(await p.isVisible('#ac-board .rowb'));
  assert.ok(await p.isVisible('#ac-faq details summary'));
});

test('accueil : head conservé', async () => {
  const p = await page();
  await ouvrir(p);
  assert.match(await p.title(), /Makena Entertainment/);
  assert.equal(await p.getAttribute('link[rel="canonical"]', 'href'), 'https://makenaevents.com/');
  assert.equal(await p.locator('script[type="application/ld+json"]').count(), 1);
  assert.equal(await p.locator('script[src*="plausible.io"]').count(), 1);
  assert.equal(await p.locator('link[href*="styles.css"]').count(), 0, 'ancien CSS retiré');
});
