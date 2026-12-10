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

test('en-tête se cache en descendant et revient en remontant', async () => {
  const p = await page();
  await p.goto(srv.url + DEMO);
  const cls = () => p.evaluate(() => document.getElementById('mk-top').className);
  await p.evaluate(() => scrollTo(0, 60)); await p.waitForTimeout(120);
  assert.match(await cls(), /\bsc\b/);
  await p.evaluate(() => scrollTo(0, 700)); await p.waitForTimeout(120);
  assert.match(await cls(), /\bhid\b/);
  await p.evaluate(() => scrollTo(0, 400)); await p.waitForTimeout(120);
  assert.doesNotMatch(await cls(), /\bhid\b/);
  assert.deepEqual(p.errs, []);
});

test('menu s\'ouvre, se ferme avec Échap, focus rendu au bouton', async () => {
  const p = await page();
  await p.goto(srv.url + DEMO);
  await p.click('#mk-mb');
  assert.equal(await p.getAttribute('#mk-mb', 'aria-expanded'), 'true');
  assert.equal((await p.textContent('#mk-mb')).trim(), 'Close');
  assert.ok(await p.evaluate(() => document.getElementById('mk-menu').classList.contains('on')));
  await p.keyboard.press('Escape');
  assert.equal(await p.getAttribute('#mk-mb', 'aria-expanded'), 'false');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'mk-mb');
  assert.deepEqual(p.errs, []);
});

test('menu accessible sans JavaScript', async () => {
  const p = await page({ javaScriptEnabled: false });
  await p.goto(srv.url + DEMO);
  await p.click('#mk-mb');
  await p.waitForTimeout(800);
  assert.ok(await p.isVisible('#mk-menu nav a[href="/trips.html"]'));
});

test('boutons lisibles : texte d\'une autre couleur que le fond, rembourrage conservé sur <button>', async () => {
  const p = await page();
  await p.goto(srv.url + DEMO);
  const r = await p.evaluate(() => [...document.querySelectorAll('.mk-btn,.mk-pill')].map(e => { const c = getComputedStyle(e); return { t: e.textContent.trim(), fg: c.color, bg: c.backgroundColor, pad: parseFloat(c.paddingLeft) }; }));
  for (const x of r) { assert.notEqual(x.fg, x.bg, `${x.t} : texte = fond`); assert.ok(x.pad >= 14, `${x.t} : rembourrage ${x.pad}`); }
});
