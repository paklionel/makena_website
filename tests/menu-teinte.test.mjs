// Menu latéral : fond clair légèrement plus foncé que la page (pas de côté sombre), textes lisibles.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, serveur, horsLigne } from './aide.mjs';
let srv, b;
before(async () => { srv = await serveur(); b = await chromium.launch(); });
after(async () => { await b.close(); srv.close(); });

const lum = c => {
  const [r, g, bl] = c.match(/[\d.]+/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
};
const fondu = (t, f) => { const a = t.match(/[\d.]+/g).map(Number), z = f.match(/[\d.]+/g).map(Number), al = a[3] ?? 1; return `rgb(${[0, 1, 2].map(i => a[i] * al + z[i] * (1 - al)).join(',')})`; };
const contraste = (a, c) => { const [x, y] = [lum(a), lum(c)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

for (const vw of [375, 1280]) test(`à ${vw} px : menu clair, distinct de la page, textes contrastés`, async () => {
  const ctx = await b.newContext({ viewport: { width: vw, height: 812 } }); await horsLigne(ctx);
  const p = await ctx.newPage(); p.setDefaultTimeout(5000);
  await p.goto(srv.url + '/afro-plus-dc');
  await p.click('#mk-mb'); await p.waitForTimeout(900);
  const s = await p.evaluate(() => {
    const cs = el => getComputedStyle(el);
    const m = document.getElementById('mk-menu');
    return {
      menu: cs(m).backgroundColor, html: cs(document.documentElement).backgroundColor,
      page: cs(document.querySelector('.mk-page')).backgroundColor,
      textes: [...m.querySelectorAll('.mk-menu-l, .mk-menu-t, .mk-menu-c, .mk-menu-i, .mk-menu-ft a, .mk-menu-n')].filter(e => e.offsetParent).map(e => cs(e).color),
    };
  });
  assert.ok(lum(s.menu) > 0.4, `menu clair (${s.menu})`);
  assert.notEqual(s.menu, s.page, 'menu différent de la page');
  assert.ok(contraste(s.menu, s.page) > 1.12, `différence nette (${contraste(s.menu, s.page).toFixed(2)})`);
  assert.ok(lum(s.html) > 0.4, `fond derrière la carte clair (${s.html})`);
  for (const c of s.textes) assert.ok(contraste(fondu(c, s.menu), s.menu) >= 4.5, `texte ${c} sur ${s.menu} : ${contraste(fondu(c, s.menu), s.menu).toFixed(2)}`);
  await ctx.close();
});
