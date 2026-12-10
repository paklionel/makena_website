// Détails de référencement relevés par l'audit du site public.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rendrePage } from '../netlify/functions/lib/site/rendu.mjs';
import { MODELES } from '../netlify/functions/lib/site/modeles/index.mjs';
import { DEFAUTS } from '../netlify/functions/lib/site/defauts.gen.mjs';
import { completer } from '../netlify/functions/lib/site/champs.mjs';

const commun = () => completer(MODELES.commun.schema, DEFAUTS.commun);
const ld = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
const soiree = over => rendrePage({ id: 'e', modele: 'evenement', chemin: '/events/e' }, completer(MODELES.evenement.schema, { ...DEFAUTS['dc-welcome-party'], ...over }), { commun: commun() });

test('soirée qui finit après minuit : endDate le lendemain', () => {
  const ev = ld(soiree({ date: '2026-09-03', debut: '23:00', fin: '03:30' })).find(o => o['@type'] === 'Event');
  assert.equal(ev.endDate, '2026-09-04T03:30');
});

test('soirée de jour : endDate le même jour ; sans heure de fin, pas de endDate', () => {
  assert.equal(ld(soiree({ date: '2026-09-03', debut: '14:00', fin: '20:00' })).find(o => o['@type'] === 'Event').endDate, '2026-09-03T20:00');
  assert.equal(ld(soiree({ fin: '' })).find(o => o['@type'] === 'Event').endDate, undefined);
});

test('page non indexée (404) : ni canonical ni og:url', () => {
  const html = rendrePage({ id: 'p', modele: 'simple', chemin: '/404' }, completer(MODELES.simple.schema, { titre: 'Lost', indexer: false }), { commun: commun() });
  assert.ok(html.includes('noindex'));
  assert.ok(!html.includes('rel="canonical"'));
  assert.ok(!html.includes('og:url'));
});

test('ville finissant par un point : pas de double point', () => {
  const d = completer(MODELES.festival.schema, { ...DEFAUTS.dc, ville: 'Washington D.C.' });
  const html = rendrePage({ id: 'dc', modele: 'festival', chemin: '/x' }, d, { commun: commun() });
  assert.ok(!/D\.C\.(<[^>]+>)*\./.test(html.replace(/\s+/g, ' ').match(/fs-h2[^<]*>[\s\S]*?<\/h2>/)[0]));
});
