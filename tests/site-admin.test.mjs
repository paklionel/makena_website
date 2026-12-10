// Admin du site dans le navigateur : connexion, liste, édition, aperçu, publication, FR/EN, clavier, 375 et 1280.
// Les appels à admin-site passent par la vraie logique (traiter) avec une base en mémoire.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { serveur, chromium, horsLigne, RACINE } from './aide.mjs';
import { traiter } from '../netlify/functions/lib/site/admin.mjs';

const require = createRequire(import.meta.url);
process.env.ADMIN_SESSION_SECRET = 'secret-de-test';
const { createAdminToken } = require('../netlify/functions/lib/admin-auth.js');

function baseMemoire() {
  const m = new Map(); let n = 0;
  return {
    m, appels: [],
    async lire(k) { return m.has(k) ? { key: k, ...m.get(k) } : null; },
    async lister(pre) { return [...m].filter(([k]) => k.startsWith(pre)).map(([key, v]) => ({ key, ...v })); },
    async ecrire(k, value, { version, qui }) {
      if ((m.get(k)?.updated_at ?? null) !== (version ?? null)) return { conflit: { key: k, ...m.get(k) } };
      const l = { value, updated_at: `2026-12-10T10:0${++n}:00+00:00`, updated_by: qui }; m.set(k, l); return { version: l.updated_at };
    },
    async supprimer(k) { m.delete(k); },
  };
}

let srv, b;
before(async () => { srv = await serveur(); b = await chromium.launch(); });
after(async () => { await b.close(); srv.close(); });

/** Ouvre /admin ; `connecte` pose un jeton valide ; `api` remplace la réponse de admin-site si fournie. */
async function ouvrir({ largeur = 1280, connecte = true, base = baseMemoire(), api, langue } = {}) {
  const ctx = await b.newContext({ viewport: { width: largeur, height: 900 } }); await horsLigne(ctx);
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); if (process.env.DBG) { p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('CON', m.text())); }
  p.requetes = [];
  await p.route('**/.netlify/functions/admin-login', r => {
    const { username, password } = JSON.parse(r.request().postData());
    if (password !== 'bon') return r.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"Invalid credentials."}' });
    r.fulfill({ contentType: 'application/json', body: JSON.stringify({ token: createAdminToken(username) }) });
  });
  await p.route('**/.netlify/functions/admin-site*', async r => {
    const q = r.request();
    p.requetes.push({ url: q.url(), methode: q.method(), corps: q.postData() ? JSON.parse(q.postData()) : null });
    if (api) { const x = await api(q); if (x) return r.fulfill(x); }
    const rep = await traiter(new Request(q.url(), { method: q.method(), headers: q.headers(), body: q.postData() || undefined }), { base, purger: async () => true });
    r.fulfill({ status: rep.status, contentType: 'application/json', body: await rep.text() });
  });
  await p.addInitScript(([j, l]) => { if (j) localStorage.setItem('makena_admin_token', j); if (l) localStorage.setItem('mk-admin-langue', l); }, [connecte ? createAdminToken('lea') : '', langue || '']);
  await p.goto(srv.url + '/admin');
  return p;
}

test('/admin : nouveau fichier, l’ancien admin vit à /admin/outils', () => {
  assert.ok(existsSync(join(RACINE, 'admin/index.html')));
  assert.ok(!existsSync(join(RACINE, 'admin.html')));
  const outils = readFileSync(join(RACINE, 'admin/outils.html'), 'utf8');
  assert.match(outils, /adminLoginForm/);
  assert.doesNotMatch(outils, /(href|src)="(?!https?:|\/|#|mailto:)[^"]+"/, 'liens absolus : la page vit dans un sous-dossier');
  const redirs = readFileSync(join(RACINE, '_redirects'), 'utf8');
  assert.match(redirs, /^\/admin\.html \/admin\/outils 301$/m);
  assert.doesNotMatch(redirs, /^\/admin \/admin\.html 200$/m);
  assert.match(readFileSync(join(RACINE, 'admin/index.html'), 'utf8'), /<meta name="robots" content="noindex/);
});

test('connexion : mauvais mot de passe expliqué, bon mot de passe → liste des pages', async () => {
  const p = await ouvrir({ connecte: false });
  await p.fill('#ad-user', 'lea');
  await p.fill('#ad-pass', 'faux');
  await p.click('#ad-login button[type=submit]');
  await p.waitForSelector('#ad-login-err:not(:empty)');
  assert.match(await p.textContent('#ad-login-err'), /identifiant ou mot de passe/i);
  await p.fill('#ad-pass', 'bon');
  await p.click('#ad-login button[type=submit]');
  await p.waitForSelector('[data-ad-ligne="accueil"]');
  assert.equal(await p.evaluate(() => !!localStorage.getItem('makena_admin_token')), true);
  assert.deepEqual(p.errs, []);
});

test('liste : recherche, filtre par type, lien vers chaque page', async () => {
  const p = await ouvrir();
  await p.waitForSelector('[data-ad-ligne="accueil"]');
  assert.equal(await p.$$eval('[data-ad-ligne]', l => l.length), 25, 'une page de 25');
  assert.match(await p.textContent('.ad-pagination'), /1–25 sur \d+/);
  await p.click('.ad-pagination button:has-text("Suivant")');
  assert.ok(await p.$('[data-ad-ligne="commun"]') || await p.$('[data-ad-ligne="privacy"]'));
  await p.keyboard.press('/');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'ad-cherche');
  await p.keyboard.type('afriskii');
  assert.equal(await p.$$eval('[data-ad-ligne]', l => l.length), 1);
  await p.fill('#ad-cherche', '');
  await p.selectOption('#ad-type', 'voyage');
  const ids = await p.$$eval('[data-ad-ligne]', l => l.map(x => x.dataset.adLigne));
  assert.deepEqual(ids.sort(), ['afriskii', 'jamaica', 'punta-cana']);
  assert.match(await p.getAttribute('[data-ad-ligne="jamaica"] a', 'href'), /#\/page\/jamaica$/);
});

test('éditer puis publier : le titre modifié est envoyé, la page est annoncée en ligne', async () => {
  const base = baseMemoire();
  const p = await ouvrir({ base });
  await p.waitForSelector('[data-ad-ligne]');
  await p.fill('#ad-cherche', 'privacy');
  await p.click('[data-ad-ligne="privacy"] a');
  await p.waitForSelector('[data-chemin="titre"]');
  assert.equal(await p.inputValue('[data-chemin="titre"]'), 'Privacy Policy');
  await p.fill('[data-chemin="titre"]', 'Privacy Policy 2027');
  await p.click('[data-ad-action="publier"]');
  await p.waitForSelector('[data-ad-etat]:not(:empty)');
  assert.match(await p.textContent('[data-ad-etat]'), /publiée|published/i);
  const envoi = p.requetes.find(r => r.corps?.action === 'publier');
  assert.equal(envoi.corps.contenu.titre, 'Privacy Policy 2027');
  assert.equal(JSON.parse(base.m.get('site:page:en:privacy').value).titre, 'Privacy Policy 2027');
  assert.deepEqual(p.errs, []);
});

test('validation : champ obligatoire vidé → message au départ du champ, effacé à la saisie, rien envoyé', async () => {
  const p = await ouvrir();
  await p.goto(srv.url + '/admin#/page/privacy');
  await p.waitForSelector('[data-chemin="titre"]');
  await p.fill('[data-chemin="titre"]', '');
  await p.press('[data-chemin="titre"]', 'Tab');
  assert.match(await p.textContent('#err-titre'), /obligatoire/);
  assert.equal(await p.getAttribute('[data-chemin="titre"]', 'aria-invalid'), 'true');
  await p.click('[data-ad-action="publier"]');
  assert.equal(p.requetes.filter(r => r.corps?.action === 'publier').length, 0);
  await p.fill('[data-chemin="titre"]', 'X');
  assert.equal(await p.textContent('#err-titre'), '');
});

test('liste d’éléments : ajouter, puis supprimer après confirmation qui nomme l’élément', async () => {
  const p = await ouvrir();
  await p.goto(srv.url + '/admin#/page/privacy');
  await p.waitForSelector('[data-liste="sections"]');
  const avant = await p.$$eval('[data-liste="sections"] > [data-element]', l => l.length);
  await p.click('[data-liste-ajout="sections"]');
  assert.equal(await p.$$eval('[data-liste="sections"] > [data-element]', l => l.length), avant + 1);
  let message = '';
  p.once('dialog', d => { message = d.message(); d.accept(); });
  await p.click(`[data-liste="sections"] > [data-element]:nth-child(${avant + 1}) [data-element-suppr]`);
  assert.match(message, /Supprimer/);
  assert.equal(await p.$$eval('[data-liste="sections"] > [data-element]', l => l.length), avant);
});

test('aperçu : brouillon enregistré puis page rendue avec le jeton, dans un panneau', async () => {
  const p = await ouvrir();
  let jeton = null;
  await p.route('**/privacy?apercu=1', r => { jeton = r.request().headers().authorization; r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>x</title><h1>Aperçu Privacy</h1>' }); });
  await p.goto(srv.url + '/admin#/page/privacy');
  await p.waitForSelector('[data-chemin="titre"]');
  await p.fill('[data-chemin="titre"]', 'Brouillon');
  await p.click('[data-ad-action="apercu"]');
  await p.waitForSelector('#ad-apercu:not([hidden]) iframe');
  assert.match(jeton, /^Bearer /);
  assert.ok(p.requetes.some(r => r.corps?.action === 'brouillon' && r.corps.contenu.titre === 'Brouillon'));
  const f = p.frames().find(x => x !== p.mainFrame());
  await f.waitForSelector('h1');
  assert.equal(await f.textContent('h1'), 'Aperçu Privacy');
  await p.keyboard.press('Escape');
  assert.equal(await p.isHidden('#ad-apercu'), true);
});

test('conflit : message qui nomme l’auteur ; base en panne : « Base indisponible »', async () => {
  const p = await ouvrir({ api: q => (q.method() === 'POST' ? { status: 409, contentType: 'application/json', body: '{"erreur":"conflit","par":"sam","maj":"2026-12-10T09:30:00+00:00"}' } : null) });
  await p.goto(srv.url + '/admin#/page/terms');
  await p.waitForSelector('[data-chemin="titre"]');
  await p.click('[data-ad-action="publier"]');
  await p.waitForSelector('[data-ad-etat]:not(:empty)');
  assert.match(await p.textContent('[data-ad-etat]'), /sam/);
  assert.match(await p.textContent('[data-ad-etat]'), /recharg/i);
  const q = await ouvrir({ api: () => ({ status: 503, contentType: 'application/json', body: '{"erreur":"base"}' }) });
  await q.waitForSelector('[data-ad-etat]:not(:empty)');
  assert.match(await q.textContent('[data-ad-etat]'), /Base indisponible, réessayez/);
});

test('FR/EN : l’interface change de langue et s’en souvient', async () => {
  const p = await ouvrir();
  await p.waitForSelector('[data-ad-ligne="accueil"]');
  assert.match(await p.textContent('h1'), /^Pages$/);
  assert.equal(await p.getAttribute('html', 'lang'), 'fr');
  await p.click('[data-ad-langue="en"]');
  assert.equal(await p.getAttribute('html', 'lang'), 'en');
  assert.match(await p.textContent('label[for="ad-cherche"]'), /Search/);
  await p.reload();
  await p.waitForSelector('[data-ad-ligne="accueil"]');
  assert.match(await p.textContent('label[for="ad-cherche"]'), /Search/);
  await p.goto(srv.url + '/admin#/page/privacy');
  await p.waitForSelector('[data-chemin="titre"]');
  assert.match(await p.textContent('label[for="c-titre"]'), /Title/);
});

test('modification non enregistrée : quitter vers la liste demande confirmation', async () => {
  const p = await ouvrir();
  await p.goto(srv.url + '/admin#/page/terms');
  await p.waitForSelector('[data-chemin="titre"]');
  await p.fill('[data-chemin="titre"]', 'Changé');
  let vu = '';
  p.once('dialog', d => { vu = d.message(); d.dismiss(); });
  await p.click('[data-ad-retour]');
  assert.match(vu, /pas enregistr/);
  assert.match(p.url(), /#\/page\/terms$/);
});

for (const largeur of [375, 1280]) test(`aucun débordement à ${largeur}px (liste et éditeur)`, async () => {
  const p = await ouvrir({ largeur });
  await p.waitForSelector('[data-ad-ligne="accueil"]');
  const deborde = () => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  assert.equal(await deborde(), false, 'liste');
  await p.goto(srv.url + '/admin#/page/portimao');
  await p.waitForSelector('[data-chemin]');
  assert.equal(await deborde(), false, 'éditeur');
  const petits = await p.$$eval('button, a, input, select', l => l.filter(e => e.offsetParent && (e.getBoundingClientRect().height < 40)).map(e => e.outerHTML.slice(0, 60)));
  assert.deepEqual(petits.filter(x => !/type="checkbox"/.test(x)), []);
  assert.deepEqual(p.errs, []);
});
