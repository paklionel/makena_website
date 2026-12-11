// Accueil, retouches : « Coming up » (un clic ouvre la page, carte seule entière, fondu au défilement, deux couleurs au plus).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, serveur, horsLigne, rendu } from './aide.mjs';

let srv, b;
before(async () => { srv = await serveur(); b = await chromium.launch(); });
after(async () => { await b.close(); srv.close(); });
const page = async (o = {}) => { const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, ...o }); await horsLigne(ctx); const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(srv.url + '/', { waitUntil: 'load' }); return p; };

test('Coming up : chaque carte est un lien vers sa page, avec son bouton visible à la place du « + »', async () => {
  const h = await rendu('/');
  const cartes = [...h.matchAll(/<div id="ev-([a-z]+)" class="rowb[^>]*>([\s\S]*?)<\/div>(?=<div id="ev-|<\/div><\/div>)/g)];
  assert.ok(cartes.length >= 4, 'cartes trouvées');
  for (const [, id, c] of cartes) {
    assert.match(c, /^<a class="bk2" href="\/[a-z-]+"/, id + ' : la carte est un lien');
    assert.ok(!/aria-expanded|class="dtl"/.test(c), id + ' : plus de dépliage');
    assert.match(c, /<span class="go">[^<]+<\/span>/, id + ' : bouton visible');
  }
  assert.match(cartes.find(c => c[1] === 'portimao')[2], /href="\/afronation"[\s\S]*<span class="go">See the events/);
});

test('Coming up : un seul clic ouvre la page de la destination', async () => {
  const p = await page();
  await p.locator('#ev-portimao .bk2').scrollIntoViewIfNeeded();
  await p.click('#ev-portimao .bk2');
  await p.waitForURL(/\/afronation$/, { timeout: 5000 });
  assert.deepEqual(p.errs, []);
});

test('Coming up : une carte seule est entière, sans fondu ni défilement', async () => {
  const p = await page();
  await p.locator('#ac-cscr').scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const s = document.getElementById('ac-cscr'), rs = [...s.querySelectorAll('.rowb')].filter(x => !x.hidden), c = rs[0].getBoundingClientRect(), z = s.getBoundingClientRect(), cs = getComputedStyle(s);
    return { n: rs.length, marge: Math.round(z.bottom - c.bottom), defile: s.scrollHeight - s.clientHeight, bas: cs.getPropertyValue('--fb').trim(), haut: cs.getPropertyValue('--ft').trim() };
  });
  assert.equal(r.n, 1, 'une seule carte en vente dans le contenu par défaut');
  assert.ok(r.marge >= 12, `la carte et son halo ont la place sous eux (${r.marge}px)`);
  assert.ok(r.defile <= 1, `rien à faire défiler (${r.defile}px)`);
  assert.deepEqual([r.haut, r.bas], ['0px', '0px']);
});

test('Coming up : au défilement, les cartes s’estompent en haut et en bas au lieu d’être coupées', async () => {
  const p = await page();
  await p.click('#ac-cfl [data-f="all"]');
  const etat = () => p.evaluate(() => { const s = document.getElementById('ac-cscr'), cs = getComputedStyle(s); return { ft: parseFloat(cs.getPropertyValue('--ft')), fb: parseFloat(cs.getPropertyValue('--fb')), masque: cs.maskImage || cs.webkitMaskImage }; });
  const debut = await etat();
  assert.equal(debut.ft, 0); assert.ok(debut.fb >= 24, 'fondu en bas : ' + debut.fb);
  await p.evaluate(() => { const s = document.getElementById('ac-cscr'); s.scrollTop = (s.scrollHeight - s.clientHeight) / 2; }); await p.waitForTimeout(150);
  const milieu = await etat();
  assert.ok(milieu.ft >= 24 && milieu.fb >= 24, JSON.stringify(milieu));
  assert.match(milieu.masque, /linear-gradient/);
  await p.evaluate(() => { const s = document.getElementById('ac-cscr'); s.scrollTop = s.scrollHeight; }); await p.waitForTimeout(150);
  const fin = await etat();
  assert.ok(fin.ft >= 24); assert.equal(fin.fb, 0);
});

for (const theme of ['light', 'dark']) test(`Coming up (${theme}) : contour des cartes en deux couleurs au plus, halo discret`, async () => {
  const p = await page({ colorScheme: theme });
  await p.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
  const r = await p.evaluate(() => {
    const row = document.querySelector('.ac .rowb.ft'), bd = row.querySelector('.bd.pulse'), cs = getComputedStyle(bd, '::before');
    const coul = new Set((cs.backgroundImage.match(/(rgba?|color)\([^)]+\)/g) || []));
    const ombre = getComputedStyle(row).boxShadow;
    const tokens = getComputedStyle(document.documentElement);
    return { n: coul.size, ombre, c1: tokens.getPropertyValue('--c1').trim(), c2: tokens.getPropertyValue('--c2').trim(), org: tokens.getPropertyValue('--org').trim(), teal: tokens.getPropertyValue('--teal').trim(), pink: tokens.getPropertyValue('--pink').trim(), flou: getComputedStyle(bd, '::after').filter };
  });
  assert.equal(r.n, 2, 'deux couleurs dans le contour');
  assert.equal(r.c1, theme === 'light' ? r.org : r.teal); assert.equal(r.c2, r.pink);
  const flous = (r.ombre.match(/-?[\d.]+px/g) || []).map(parseFloat);
  assert.ok(Math.max(...flous) <= 8, 'halo : ' + r.ombre);
  assert.ok(parseFloat((r.flou.match(/blur\(([\d.]+)px\)/) || [])[1] || 0) <= 4, 'flou du contour : ' + r.flou);
});
