import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, serveur, horsLigne } from './aide.mjs';

let srv, b;
before(async () => { srv = await serveur(); b = await chromium.launch(); });
after(async () => { await b.close(); srv.close(); });
const page = async (o = {}) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, ...o }); await horsLigne(ctx); const p = await ctx.newPage(); p.setDefaultTimeout(5000); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); return p; };
const ouvrir = (p, h = '/afronation') => p.goto(srv.url + h, { waitUntil: 'domcontentloaded' });
const IDS = ['welcome-party', 'wet-dreams', 'french-connection', 'festival-kick-off', 'makena-boat-party', 'all-white-party', 'where-tall-people-meet', 'afro-beats-vs-amapiano', 'rnb-old-school', 'soca-reggaeton-kompa', 'sexiest-pre-game', 'red-flag-party', 'all-orange-day-party', 'closing-party'];

test('festival : titre, dates, 14 événements 2026 dans l\'ordre', async () => {
  const p = await page();
  await ouvrir(p);
  const r = await p.evaluate(() => ({
    h1: document.querySelector('main#main.fs h1').textContent.trim(), title: document.title,
    quand: document.querySelector('#top .fs-quand').textContent,
    ids: [...document.querySelectorAll('#recap .fs-ev')].map(e => e.dataset.id),
    jours: [...document.querySelectorAll('#recap .fs-jour')].map(j => [j.dataset.j, j.querySelectorAll('.fs-ev').length]),
    welcome: document.querySelector('.fs-ev[data-id="welcome-party"]').textContent.replace(/\s+/g, ' '),
    wet: document.querySelector('.fs-ev[data-id="wet-dreams"]').textContent.replace(/\s+/g, ' '),
    boat: document.querySelector('.fs-ev[data-id="makena-boat-party"]').dataset.type,
    liens: document.querySelectorAll('#recap a.fs-ev, #recap .fs-ev a').length,
    sections: ['top', 'recap', 'gal', 'know', 'faq', 'guides', 'more'].map(id => !!document.getElementById(id)),
  }));
  assert.equal(r.h1, 'Makena returns in Portimão');
  assert.match(r.title, /Makena returns in Portimão/);
  assert.match(r.quand, /Jun 5–13, 2027/);
  assert.deepEqual(r.ids, IDS);
  assert.deepEqual(r.jours, [['2026-06-30', 1], ['2026-07-01', 2], ['2026-07-02', 3], ['2026-07-03', 2], ['2026-07-04', 2], ['2026-07-05', 2], ['2026-07-06', 2]]);
  assert.match(r.welcome, /10 PM/); assert.match(r.welcome, /Carvoeiro/);
  assert.match(r.wet, /12 PM – 6 PM/);
  assert.equal(r.boat, 'bateau');
  assert.equal(r.liens, 0, 'aucune carte n\'est un lien');
  assert.deepEqual(r.sections, [true, true, true, true, true, true, true]);
});

test('festival : aucune vente, aucun lien mort, voyages absents', async () => {
  const p = await page();
  await ouvrir(p);
  /* le pied de page commun garde le lien vers le profil Eventbrite de Makena (réseau social) : on contrôle le contenu de la page */
  const html = await p.evaluate(() => document.querySelector('main').outerHTML + document.querySelector('.mk-sb').outerHTML);
  for (const m of ['€', '$', 'eventbrite', 'buy=1', 'All Access']) assert.ok(!html.toLowerCase().includes(m.toLowerCase()), 'contient ' + m);
  const hrefs = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')))].filter(h => h.startsWith('/') && !h.startsWith('//')));
  for (const h of hrefs) { const r = await fetch(srv.url + h.split('#')[0]); assert.equal(r.status, 200, h); }
  const more = await p.evaluate(() => document.getElementById('more').textContent);
  assert.ok(!/Afriskii|Jamaica/.test(more));
});

test('festival : Get notified vers /sign-up, suivi Plausible, données structurées', async () => {
  const p = await page();
  await ouvrir(p);
  const r = await p.evaluate(() => ({
    cta: [...document.querySelectorAll('a[data-mk-ev="fest_notify"]')].map(a => [a.getAttribute('href'), a.dataset.s, a.textContent.trim()]),
    ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => JSON.parse(s.textContent)),
    og: document.querySelector('meta[property="og:image"]').content, can: document.querySelector('link[rel=canonical]').href,
  }));
  assert.deepEqual(r.cta, [['/sign-up', 'portimao', 'Get notified'], ['/sign-up', 'portimao', 'Get notified']]);
  const ev = r.ld.find(x => x['@type'] === 'Event');
  assert.equal(ev.startDate, '2027-06-05'); assert.equal(ev.endDate, '2027-06-13');
  assert.equal(ev.location.address.addressLocality, 'Portimão');
  assert.match(r.og, /partage-portimao\.jpg$/);
  assert.equal(r.can, 'https://makenaevents.com/afronation');
});
