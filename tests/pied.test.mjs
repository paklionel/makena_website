// Pied de page : plus compact, bloc « 10% OFF » (liste d'invités) activable et modifiable dans l'admin.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium, serveur, horsLigne } from './aide.mjs';
import { pied, schema } from '../netlify/functions/lib/site/modeles/commun.mjs';

const C = JSON.parse(readFileSync(new URL('../donnees/pages/commun.json', import.meta.url)));
let srv, b;
before(async () => { srv = await serveur(); b = await chromium.launch(); });
after(async () => { await b.close(); srv.close(); });

test('admin : case « Afficher le bloc 10% OFF » dans la liste d’invités', () => {
  const l = schema.find(c => c.cle === 'liste');
  const a = l.champs.find(c => c.cle === 'actif');
  assert.ok(a && a.type === 'booleen' && a.defaut === true);
});

test('bloc 10% OFF désactivé : il disparaît, le reste du pied de page reste', () => {
  const avec = pied(C), sans = pied({ ...C, liste: { ...C.liste, actif: false } });
  assert.match(avec, /id="vyglform"/);
  assert.doesNotMatch(sans, /id="vyglform"/);
  assert.match(sans, /class="vy vy-nogl"/);
  assert.match(sans, /id="vytrk"/);
});

test('bloc 10% OFF : présenté comme un bon de réduction', () => {
  assert.match(pied(C), /class="vy-gl3 vy-cp"/);
});

const ouvrir = async w => {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } }); await horsLigne(ctx);
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.goto(srv.url + '/contact', { waitUntil: 'load' }); await p.locator('#vyrc').scrollIntoViewIfNeeded(); return p;
};

test('mobile : pied de page compact (moins de 720 px, contre 794 avant), aucun débordement, cibles de 44 px', async () => {
  const p = await ouvrir(375);
  const r = await p.evaluate(() => ({ h: document.getElementById('vyrc').getBoundingClientRect().height, ov: document.documentElement.scrollWidth - innerWidth,
    petits: [...document.querySelectorAll('#vyrc a, #vyrc button')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 44).length }));
  assert.ok(r.h < 720, `hauteur ${r.h}`);
  assert.ok(r.ov <= 0); assert.equal(r.petits, 0);
  assert.deepEqual(p.errs, []);
});

test('PC : titre du 10% OFF en entier sur une ligne (réduit si besoin)', async () => {
  const p = await ouvrir(1280);
  const r = await p.evaluate(() => { const h = document.getElementById('vyglt'); return h.scrollWidth <= h.clientWidth + 1 && h.getClientRects().length === 1 && h.getBoundingClientRect().height < 40; });
  assert.ok(r);
});
