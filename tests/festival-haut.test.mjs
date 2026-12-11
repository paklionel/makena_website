// Haut de la page destination : dates et lieu en carte d'embarquement, titre stylé depuis l'admin,
// preuve sociale mise en avant, compte à rebours avec secondes animées, pas de grand vide avant les pass.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, serveur, horsLigne, rendu } from './aide.mjs';

let srv, b;
before(async () => { srv = await serveur(); b = await chromium.launch(); });
after(async () => { await b.close(); srv.close(); });
const page = async (chemin = '/afronation', { w = 375, h = 812, ...o } = {}) => { const ctx = await b.newContext({ viewport: { width: w, height: h }, ...o }); await horsLigne(ctx); const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(srv.url + chemin, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); return p; };

test('carte d’embarquement : dates, lieu et année, sur toute la largeur et compacte', async () => {
  for (const w of [320, 375, 1280]) {
    const p = await page('/afronation', { w });
    const r = await p.evaluate(() => {
      const c = document.querySelector('#top .fs-bp'), q = c.getBoundingClientRect();
      return {
        w: q.width, h: q.height, col: (cs => c.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight))(getComputedStyle(c.parentElement)), texte: c.textContent.replace(/\s+/g, ' ').trim(), nom: c.getAttribute('aria-label'),
        dates: [...c.querySelectorAll('.fs-bp-d b')].map(x => x.textContent.trim()), mentions: [...c.querySelectorAll('.fs-bp-d small')].map(x => x.textContent.trim()),
        lieu: c.querySelector('.fs-bp-o span').textContent.trim(), an: c.querySelector('.fs-bp-a').textContent.trim(), avion: !!c.querySelector('.fs-bp-l svg'),
        petits: [...c.querySelectorAll('*')].filter(x => x.children.length === 0 && x.textContent.trim() && parseFloat(getComputedStyle(x).fontSize) < 12).length,
        deborde: [c, ...c.querySelectorAll('*')].filter(x => x.scrollWidth > x.clientWidth + 1 && !x.closest('svg')).map(x => x.className),
        ecran: q.left >= 0 && q.right <= innerWidth, page: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        quand: document.querySelectorAll('#top .fs-quand').length,
      };
    });
    assert.deepEqual(r.dates, ['Sat 5 Jun', 'Sun 13 Jun'], String(w));
    assert.deepEqual(r.mentions, ['First party', 'Last party']);
    assert.equal(r.lieu, 'Portimão, Portugal'); assert.equal(r.an, '2027'); assert.ok(r.avion);
    assert.match(r.nom, /Jun 5–13, 2027/);
    assert.ok(Math.abs(r.w - r.col) <= 1, `${w} : ${r.w}px pour une colonne de ${r.col}px`);
    assert.ok(r.h <= 100, `${w} : haute de ${r.h}px`);
    assert.equal(r.petits, 0, `${w} : texte sous 12px`);
    assert.deepEqual(r.deborde, [], String(w));
    assert.ok(r.ecran && r.page, `${w} : déborde de l’écran`);
    assert.equal(r.quand, 0, 'l’ancienne ligne de date a disparu');
    assert.deepEqual(p.errs, []);
  }
});

test('carte d’embarquement : sombre sur thème clair, crème sur thème sombre', async () => {
  const fond = async o => (await page('/afronation', o)).$eval('#top .fs-bp', el => getComputedStyle(el).backgroundColor);
  assert.equal(await fond({ colorScheme: 'light' }), 'rgb(26, 20, 16)');
  assert.equal(await fond({ colorScheme: 'dark' }), 'rgb(244, 237, 226)');
});

test('carte d’embarquement : l’avion glisse au chargement, pas en mouvement réduit', async () => {
  const anim = async o => (await page('/afronation', o)).$eval('#top .fs-bp-l svg', el => getComputedStyle(el).animationName);
  assert.notEqual(await anim({}), 'none');
  assert.equal(await anim({ reducedMotion: 'reduce' }), 'none');
});

test('carte d’embarquement : un seul jour quand début et fin sont identiques', async () => {
  const { haut } = await import('../netlify/functions/lib/site/modeles/festival.mjs').then(m => ({ haut: m.embarquement }));
  const h = haut({ debut: '2027-06-05', fin: '2027-06-05', ville: 'Paris', pays: 'France' });
  assert.equal((h.match(/class="fs-bp-d"/g) || []).length, 1);
  assert.match(h, /Sat 5 Jun/); assert.doesNotMatch(h, /fs-bp-l/);
});

test('titre : mots en petit et mots en couleur réglés dans l’admin', async () => {
  const p = await page();
  const r = await p.evaluate(() => {
    const h = document.querySelector('#top h1'), pt = h.querySelector('.fs-t-p'), co = h.querySelector('.fs-t-c'), fs = x => parseFloat(getComputedStyle(x).fontSize);
    return { texte: h.textContent.replace(/\s+/g, ' ').trim(), petit: pt && pt.textContent, coul: co && co.textContent, ratio: pt && fs(pt) / fs(h), c1: getComputedStyle(h).color, c2: co && getComputedStyle(co).color, mini: pt && fs(pt), une: h.scrollWidth <= h.clientWidth + 1, title: document.title };
  });
  assert.equal(r.texte, 'Makena returns to Portimão');
  assert.equal(r.petit, 'returns to'); assert.equal(r.coul, 'Portimão');
  assert.ok(r.ratio < 0.8 && r.mini >= 12, `petit : ${r.ratio} / ${r.mini}px`);
  assert.notEqual(r.c1, r.c2);
  assert.ok(r.une, 'le titre tient sur une ligne');
  assert.doesNotMatch(r.title, /</);
  const html = await rendu('/afro-plus-dc');
  assert.doesNotMatch(html.match(/<h1>[\s\S]*?<\/h1>/)[0], /fs-t-/);
});

test('titre : les réglages vides ou absents du titre ne cassent rien', async () => {
  const { titreStyle } = await import('../netlify/functions/lib/site/modeles/festival.mjs');
  assert.equal(titreStyle({ titre: 'A <b> C' }), 'A &lt;b&gt; C');
  assert.equal(titreStyle({ titre: 'Makena returns', titre_petit: 'nope', titre_couleur: '' }), 'Makena returns');
  assert.equal(titreStyle({ titre: 'Makena returns to X', titre_petit: 'returns to', titre_couleur: 'makena, X' }), '<span class="fs-t-c">Makena</span> <span class="fs-t-p">returns to</span> <span class="fs-t-c">X</span>');
});

test('preuve sociale : grand chiffre, texte court, sans débordement', async () => {
  for (const w of [320, 375, 1280]) {
    const p = await page('/afronation', { w });
    const r = await p.$eval('#top .fs-fomo', el => {
      const n = el.querySelector('b'), t = el.querySelector('.fs-fomo-t');
      return { n: n.textContent, fs: parseFloat(getComputedStyle(n).fontSize), lignes: t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight), tfs: parseFloat(getComputedStyle(t).fontSize), ok: el.scrollWidth <= el.clientWidth + 1, texte: t.textContent };
    });
    assert.equal(r.n, '10K+'); assert.ok(r.fs >= 30, `chiffre ${r.fs}px`);
    assert.ok(r.lignes <= 3.2, `${w} : ${r.lignes} lignes`); assert.ok(r.tfs >= 14); assert.ok(r.ok);
    assert.match(r.texte, /last year/);
  }
  assert.doesNotMatch(await rendu('/afro-plus-dc'), /class="fs-fomo"/);
});

test('compte à rebours : secondes qui défilent, chiffre animé, tient sur une ligne', async () => {
  for (const w of [320, 375]) {
    const p = await page('/afronation', { w });
    await p.waitForFunction(() => !document.querySelector('#top .fs-cd').hidden);
    const s = () => p.textContent('#top .fs-cd [data-u="s"]');
    const a = await s(); await p.waitForFunction(v => document.querySelector('#top .fs-cd [data-u="s"]').textContent !== v, a, { timeout: 3000 });
    const r = await p.$eval('#top .fs-cd', el => ({ anim: getComputedStyle(el.querySelector('[data-u="s"]')).animationName, tops: new Set([...el.querySelectorAll('.fs-u>span')].map(x => Math.round(x.getBoundingClientRect().top))).size, n: el.querySelectorAll('.fs-u>span').length, ok: el.scrollWidth <= el.clientWidth + 1, page: document.documentElement.scrollWidth <= document.documentElement.clientWidth }));
    assert.notEqual(r.anim, 'none'); assert.equal(r.n, 4); assert.equal(r.tops, 1, `${w} : cases sur une ligne`); assert.ok(r.ok && r.page, `${w} : déborde`);
  }
  const q = await page('/afronation', { reducedMotion: 'reduce' });
  await q.waitForFunction(() => !document.querySelector('#top .fs-cd').hidden);
  await q.waitForTimeout(1200);
  assert.equal(await q.$eval('#top .fs-cd [data-u="s"]', el => getComputedStyle(el).animationName), 'none');
});

test('pas de grand vide entre les boutons du haut et le titre des pass', async () => {
  for (const [w, max] of [[375, 60], [1280, 72]]) {
    const p = await page('/afronation', { w });
    const vide = await p.evaluate(() => document.querySelector('#passes h2').getBoundingClientRect().top - document.querySelector('#top .fs-bt').getBoundingClientRect().bottom);
    assert.ok(vide <= max && vide >= 24, `${w} : ${vide}px`);
  }
});

test('plus de surtitre « Makena presents » au-dessus du titre : destination, soirée, voyage', async () => {
  for (const chemin of ['/afronation', '/afro-plus-dc', '/events/portimao-2027-welcome-party', '/events/dc-welcome-party', '/afriskii', '/jamaica', '/punta-cana']) {
    const html = await rendu(chemin);
    assert.match(html, /<h1/, chemin);
    assert.doesNotMatch(html, /class="mk-mono fs-k"/, chemin);
    assert.doesNotMatch(html, /Makena presents/, chemin);
  }
  const p = await page();
  const vide = await p.evaluate(() => document.querySelector('#top h1').getBoundingClientRect().top - document.querySelector('#top .fs-ph').getBoundingClientRect().bottom);
  assert.ok(vide <= 28 && vide >= 12, `vide de ${vide}px entre la photo et le titre`);
});
