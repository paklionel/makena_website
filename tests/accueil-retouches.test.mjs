// Retouches de l'accueil demandées après la mise en ligne : pas de pastilles de villes, tailles plus sobres,
// talon des cartes voyage plus discret, chiffres clés lancés ensemble.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, serveur, horsLigne } from './aide.mjs';

let srv, b;
before(async () => { srv = await serveur(); b = await chromium.launch(); });
after(async () => { await b.close(); srv.close(); });
const page = async (w = 1280, h = 800, o = {}) => { const ctx = await b.newContext({ viewport: { width: w, height: h }, ...o }); await horsLigne(ctx); const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(srv.url + '/', { waitUntil: 'domcontentloaded' }); return p; };

test('haut de page : plus de pastilles de villes sous les boutons', async () => {
  const p = await page();
  assert.equal(await p.$$eval('.hero .cities', l => l.length), 0);
  assert.equal(await p.$$eval('.hero .hm nav', l => l.length), 0);
});

test('tailles sobres : titres de section, boutons et talon des cartes voyage', async () => {
  for (const [w, h] of [[375, 812], [1280, 800]]) {
    const p = await page(w, h);
    const m = await p.evaluate(() => {
      const px = (s, k = 'fontSize') => parseFloat(getComputedStyle(document.querySelector(s))[k]);
      return { h2: px('#events .h2'), btn: px('.hero .btn'), btnH: document.querySelector('.hero .btn').getBoundingClientRect().height, talon: px('.ps b'), fleche: document.querySelector('.ps .ar').getBoundingClientRect().width, corps: px('body') };
    });
    assert.ok(m.h2 <= (w < 768 ? 28 : 38), `${w} : titre de section ${m.h2}px`);
    assert.ok(m.btn <= 15, `${w} : texte des boutons ${m.btn}px`);
    assert.ok(m.btnH >= 44 && m.btnH <= 48, `${w} : boutons ${m.btnH}px de haut`);
    assert.ok(m.talon <= 18, `${w} : talon « Book now » ${m.talon}px`);
    assert.ok(m.fleche >= 44 && m.fleche <= 46, `${w} : flèche du talon ${m.fleche}px`);
    assert.ok(m.corps <= 16);
  }
});

test('chiffres clés : les quatre cartes partent ensemble, l\'avion repart du début avec elles', async () => {
  const p = await page(375, 812);
  await p.waitForTimeout(2500); /* l'avion aurait déjà volé si son animation partait du chargement */
  await p.evaluate(() => { const r = document.getElementById('rg').getBoundingClientRect(); scrollTo({ top: scrollY + r.top - innerHeight * .55, behavior: 'instant' }); });
  await p.waitForTimeout(250);
  const r = await p.evaluate(() => ({
    nums: [...document.querySelectorAll('#rg .num')].map(b => b.textContent !== b.dataset.n + b.dataset.s),
    avion: (() => { const a = document.querySelector('#rg .c4 animateMotion'); return a.ownerSVGElement.getCurrentTime() - a.getStartTime(); })(),
    depart: document.querySelector('#rg .c4 animateMotion').getAttribute('begin'),
  }));
  assert.equal(r.depart, 'indefinite', 'l\'avion est lancé par le script, pas par l\'horloge du navigateur (Safari)');
  assert.deepEqual(r.nums, [true, true, true, true], 'compteurs lancés ensemble');
  assert.ok(r.avion < 1, `avion à ${r.avion.toFixed(2)} s de son vol`);
  assert.deepEqual(p.errs, []);
});

test('chiffres clés : « calculer automatiquement » compte les pages publiées', async () => {
  const { chargerPage } = await import('../netlify/functions/lib/site/contenu.mjs');
  const { DEFAUTS, INDEX } = await import('../netlify/functions/lib/site/defauts.gen.mjs');
  const r = structuredClone(DEFAUTS.accueil.records);
  r.evenements.auto = true; r.destinations.auto = true; r.voyages.auto = true; r.voyages.lieux = [];
  const lire = async k => (k === 'site:page:en:accueil' ? JSON.stringify({ ...DEFAUTS.accueil, records: r }) : null);
  const { contenu } = await chargerPage({ chemin: '/', lireReglage: lire });
  const pub = m => INDEX.filter(p => p.modele === m && p.statut === 'publie').length;
  assert.equal(contenu.records.evenements.nombre, pub('evenement'));
  assert.deepEqual(contenu.records.destinations.lieux.map(l => l.texte), ['Berlin', 'Portimão', 'Paris', 'Albania', 'London', 'D.C.']);
  assert.equal(contenu.records.destinations.nombre, 6);
  assert.equal(contenu.records.voyages.nombre, pub('voyage'));
  assert.deepEqual(contenu.records.voyages.lieux.map(l => l.texte), ['United States', 'Jamaica', 'Dominican Republic'], 'liste vide : remplie depuis les pages voyage');
  /* sans la case, les chiffres saisis restent */
  const { contenu: c2 } = await chargerPage({ chemin: '/', lireReglage: async () => null });
  assert.equal(c2.records.evenements.nombre, DEFAUTS.accueil.records.evenements.nombre);
  const { MODELES } = await import('../netlify/functions/lib/site/modeles/index.mjs');
  const champs = MODELES.accueil.schema.find(c => c.cle === 'records').champs;
  for (const k of ['evenements', 'destinations', 'voyages']) assert.ok(champs.find(c => c.cle === k).champs.some(c => c.cle === 'auto' && c.type === 'booleen'), k);
});
