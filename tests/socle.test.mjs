import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, serveur, DEMO } from './aide.mjs';
let srv, b;
before(async () => { srv = await serveur(); b = await chromium.launch(); });
after(async () => { await b.close(); srv.close(); });
const page = async (o = {}) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, ...o }); const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); return p; };

test('socle.css applique les tokens, reste clair en mode sombre, sans débordement', async () => {
  const p = await page();
  const rep = await p.goto(srv.url + DEMO);
  assert.equal(rep.status(), 200, 'page de démo présente');
  const r = await p.evaluate(() => ({ bg: getComputedStyle(document.body).backgroundColor, btn: document.querySelector('.mk-btn').getBoundingClientRect().height, ov: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
  assert.equal(r.bg, 'rgb(244, 237, 226)');
  assert.ok(r.btn >= 44, 'bouton ≥ 44 px');
  assert.equal(r.ov, 0);
  await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  assert.equal(await p.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(244, 237, 226)');
  assert.deepEqual(p.errs, []);
});
