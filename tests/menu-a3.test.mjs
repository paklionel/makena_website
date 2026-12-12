// Menu A3 : icônes au lieu des numéros, sans « Write us a message » ni adresse Instagram, thèmes tout en bas,
// en-tête toujours visible à la fermeture du menu (plus de saut quand la page reprend sa place).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, serveur, horsLigne } from './aide.mjs';
let srv, b;
before(async () => { srv = await serveur(); b = await chromium.launch(); });
after(async () => { await b.close(); srv.close(); });
const page = async (w = 375, chemin = '/afronation') => { const ctx = await b.newContext({ viewport: { width: w, height: 800 } }); await horsLigne(ctx); const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(srv.url + chemin, { waitUntil: 'load' }); return p; };
const ouvrir = async p => { await p.evaluate(() => document.getElementById('mk-mb').click()); await p.waitForTimeout(900); };

test('titres du menu : une icône chacun, plus de numéros', async () => {
  const p = await page(); await ouvrir(p);
  const r = await p.$$eval('#mk-menu nav > a, #mk-menu nav > details > summary', l => l.map(x => ({ t: x.textContent.trim(), svg: !!x.querySelector('svg.mk-menu-ic') })));
  assert.ok(r.length >= 4);
  for (const x of r) { assert.ok(x.svg, `icône pour ${x.t}`); assert.doesNotMatch(x.t, /^0\d/); }
  assert.equal(await p.locator('#mk-menu .mk-menu-n').count(), 0);
});

test('menu : ni « Write us a message » ni adresse Instagram ; thèmes tout en bas du panneau', async () => {
  for (const w of [375, 1280]) {
    const p = await page(w); await ouvrir(p);
    const r = await p.evaluate(() => { const m = document.getElementById('mk-menu'), th = m.querySelector('.mk-theme'), vis = [...m.children].filter(x => x.offsetParent && !x.classList.contains('mk-menu-disc'));
      return { txt: m.textContent, ft: m.querySelectorAll('.mk-menu-ft').length, dernier: vis[vis.length - 1] === th, bas: m.getBoundingClientRect().bottom - th.getBoundingClientRect().bottom }; });
    assert.doesNotMatch(r.txt, /write us|@makena/i); assert.equal(r.ft, 0);
    assert.ok(r.dernier, 'thèmes en dernier'); assert.ok(r.bas <= 48, `${w} : à ${r.bas}px du bas`);
  }
});

for (const [w, y] of [[375, 1200], [1280, 1200], [375, 0]]) test(`${w} px, défilé à ${y} : l'en-tête reste à l'écran pendant et après la fermeture du menu`, async () => {
  const p = await page(w); await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(400); await ouvrir(p);
  const suivi = p.evaluate(() => new Promise(res => { const out = [], t0 = performance.now(); const f = () => { out.push(Math.round(document.getElementById('mk-top').getBoundingClientRect().top)); if (performance.now() - t0 < 1500) requestAnimationFrame(f); else res(out); }; requestAnimationFrame(f); }));
  await p.evaluate(() => document.querySelector('.mk-menu-x').click());
  const tops = await suivi;
  assert.ok(Math.min(...tops) > -80, `en-tête parti à ${Math.min(...tops)} px`);
  assert.ok(Math.abs(tops[tops.length - 1]) <= 1, 'revenu en haut');
  assert.equal(await p.evaluate(() => Math.round(scrollY)), y, 'position de lecture gardée');
});

test('panier du menu : sans encadré, gros chiffre de quantité à gauche, lignes séparées par des pointillés', async () => {
  for (const w of [375, 1280]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 812 } }); await horsLigne(ctx);
    await ctx.addInitScript(() => localStorage.setItem('makena_cart', JSON.stringify([{ ticketId: 'pt27_welcome_party', quantity: 2, name: 'Welcome Party', price: 1500, currency: 'eur' }, { ticketId: 'pt27_closing_night', quantity: 1, name: 'Makena Closing Night', price: 1500, currency: 'eur' }])));
    const p = await ctx.newPage(); await p.goto(srv.url + '/afronation', { waitUntil: 'load' }); await ouvrir(p);
    await p.locator('#mk-mcart:not([hidden]) li').first().waitFor();
    const r = await p.evaluate(() => { const s = document.getElementById('mk-mcart'), cs = getComputedStyle(s);
      return { bg: cs.backgroundColor, sh: cs.boxShadow, l: [...s.querySelectorAll('li')].map(li => { const q = li.querySelector('.mk-mcart-mt small'), n = li.querySelector('.mk-mcart-nm');
        return { fs: parseFloat(getComputedStyle(q).fontSize), avant: q.getBoundingClientRect().right <= n.getBoundingClientRect().left + 1, sep: getComputedStyle(li).borderBottomStyle }; }) }; });
    assert.equal(r.bg, 'rgba(0, 0, 0, 0)'); assert.equal(r.sh, 'none');
    for (const x of r.l) { assert.ok(x.fs >= 22, `chiffre ${x.fs}`); assert.ok(x.avant, 'chiffre à gauche du nom'); }
    assert.match(r.l[0].sep, /dashed|dotted/);
    await ctx.close();
  }
});
