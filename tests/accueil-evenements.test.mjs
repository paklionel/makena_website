import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, serveur } from './aide.mjs';

let srv, b;
before(async () => { srv = await serveur(); b = await chromium.launch(); });
after(async () => { await b.close(); srv.close(); });
const page = async (o = {}) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, ...o }); const p = await ctx.newPage(); p.setDefaultTimeout(5000); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); return p; };
const ouvrir = (p, h = '/') => p.goto(srv.url + h, { waitUntil: 'domcontentloaded' });

test('événements : le tableau passe avant les voyages, Portimão dedans', async () => {
  const p = await page();
  await ouvrir(p);
  const r = await p.evaluate(() => {
    const ev = document.getElementById('events'), tr = document.getElementById('trips');
    const rows = [...ev.querySelectorAll('.rowb')];
    return {
      evCls: ev.className, trCls: tr.className, avant: !!(ev.compareDocumentPosition(tr) & Node.DOCUMENT_POSITION_FOLLOWING),
      ids: rows.map(r => r.id), villes: rows.map(r => r.querySelector('.tiles').getAttribute('aria-label')),
      ft: rows.filter(r => r.hasAttribute('data-ft')).map(r => r.id),
      port: (() => { const r = document.getElementById('ev-portimao'); const a = r.querySelector('.dtl a'); return [r.querySelector('.tp b').textContent, r.querySelector('.ev2').textContent.trim(), a.getAttribute('href'), a.textContent.trim()]; })(),
      nbPort: (ev.textContent + tr.textContent).split('Portimão').length - 1 + (ev.textContent + tr.textContent).split('PORTIMÃO').length - 1,
      cartes: [...tr.querySelectorAll('.pass h3')].map(h => h.textContent), titre: tr.querySelector('h2').textContent, points: tr.querySelectorAll('.dts i').length,
    };
  });
  assert.match(r.evCls, /\bcmg\b/); assert.match(r.trCls, /\bcal\b/); assert.ok(r.avant, 'événements avant voyages');
  assert.deepEqual(r.ids, ['ev-berlin', 'ev-portimao', 'ev-paris', 'ev-albania', 'ev-london', 'ev-dc']);
  assert.deepEqual(r.villes, ['Berlin', 'Portimão', 'Paris', 'Albania', 'London', 'Washington D.C.']);
  assert.deepEqual(r.ft, ['ev-portimao', 'ev-paris', 'ev-dc']);
  assert.deepEqual(r.port, ['Jun 5–13', 'Afronation week', '/afronation', 'See the events →']);
  assert.equal(r.nbPort, 1, 'Portimão une seule fois');
  assert.deepEqual(r.cartes, ['Afriskii ski trip', 'Jamaica group trip']);
  assert.match(r.titre, /Group trips/);
  assert.equal(r.points, 2);
});

test('haut de page : événements d\'abord, voyages en second, rien vers Afriskii', async () => {
  const p = await page();
  await p.addInitScript(() => { window.__acNow = new Date('2026-12-10T00:00:00').getTime(); });
  await ouvrir(p); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const h = document.querySelector('.hero'), bt = [...h.querySelectorAll('.bt a')].map(a => [a.className, a.getAttribute('href'), a.textContent.trim()]);
    const nx = h.querySelector('.nx');
    const k = document.querySelector('#abx a.btn'), cd2 = document.querySelector('#ac-cd2 .mono').textContent;
    return { bt, afr: h.querySelectorAll('a[href="/afriskii"]').length, nx: [nx.getAttribute('href'), nx.textContent.replace(/\s+/g, ' ')], jours: document.querySelector('#ac-cd [data-u="d"]').textContent, jours2: document.querySelector('#ac-cd2 [data-u="d"]').textContent, k: [k.getAttribute('href'), k.textContent.replace(/\s+/g, ' ').trim()], cd2 };
  });
  assert.deepEqual(r.bt, [['btn r', '#events', 'See upcoming events →'], ['btn o', '#trips', 'Group trips']]);
  assert.equal(r.afr, 0);
  assert.equal(r.nx[0], '#ev-portimao'); assert.match(r.nx[1], /Portimão/); assert.match(r.nx[1], /Jun 5–13/);
  assert.equal(r.jours, '177'); assert.equal(r.jours2, '177');
  assert.deepEqual(r.k, ['/afronation', 'Get your spot · Portimão →']);
  assert.match(r.cd2, /Jun 5–13 · starts in/);
});
