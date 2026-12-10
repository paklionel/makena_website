// Contrastes AA (4,5:1) du texte orange des pages et du pied de page, relevés par l'audit du site public.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, serveur, horsLigne } from './aide.mjs';

let srv, b;
before(async () => { srv = await serveur(); b = await chromium.launch(); });
after(async () => { await b.close(); srv.close(); });

const faibles = (p, sel) => p.evaluate(sel => {
  const rgb = c => (c.match(/[\d.]+/g) || []).map(Number);
  const lum = ([r, g, bl]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(bl); };
  const fond = el => { for (let n = el; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c.length === 3 || c[3] > .9) return c.slice(0, 3); } return [244, 237, 226]; };
  const ratio = el => { const a = lum(rgb(getComputedStyle(el).color)), f = lum(fond(el)); return (Math.max(a, f) + .05) / (Math.min(a, f) + .05); };
  return [...document.querySelectorAll(sel)].filter(el => el.getClientRects().length && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))
    .filter(el => ratio(el) < 4.5).map(el => (el.className || el.tagName) + ' ' + ratio(el).toFixed(2));
}, sel);

for (const [chemin, sel] of [
  ['/events/dc-welcome-party', '.ev-fini span'],
  ['/ambassador', '.fo-et .mk-mono'],
  ['/afriskii', '.vs-h1 em, .vs-go, .vo-ok li'],
  ['/', 'footer .vy-k, footer .vy-tn, footer .vy-tkr b, footer .vy-sb2 a'],
]) {
  test(`contrastes AA : ${chemin} (${sel})`, async () => {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); await horsLigne(ctx);
    const p = await ctx.newPage();
    await p.goto(srv.url + chemin, { waitUntil: 'domcontentloaded' });
    assert.deepEqual(await faibles(p, sel), []);
    await ctx.close();
  });
}
