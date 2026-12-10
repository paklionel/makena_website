/* MAKENA socle — en-tête, menu, pied de page, barre collante, toast. Autonome : ne dépend pas de script.js. */
(() => {
 const d = document, root = d.documentElement; root.classList.add('mk-js');
 const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const track = (name, props) => { try { if (typeof window.plausible === 'function') window.plausible(name, props ? { props } : undefined); } catch (e) { /* analytics never breaks the page */ } };
 d.addEventListener('click', e => { const a = e.target.closest('[data-mk-ev]'); if (a) track(a.dataset.mkEv, a.dataset.s ? { s: a.dataset.s } : undefined); });

 /* en-tête : fond après 30 px, caché en descendant après 300 px, revient en remontant */
 const top = d.getElementById('mk-top'), menu = d.getElementById('mk-menu'), mb = d.getElementById('mk-mb');
 if (top) {
  let ly = scrollY, tk = 0;
  const onScroll = () => { tk = 0; const y = scrollY; top.classList.toggle('sc', y > 30); top.classList.toggle('hid', y > ly && y > 300 && !(menu && menu.classList.contains('on'))); ly = y; };
  addEventListener('scroll', () => { if (!tk) { tk = 1; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
 }
 /* menu plein écran : bouton, Échap, focus rendu */
 if (menu && mb) {
  const set = open => { menu.classList.toggle('on', open); root.classList.toggle('mk-menu-on', open); mb.setAttribute('aria-expanded', open); mb.textContent = open ? 'Close' : 'Menu'; if (open) menu.querySelector('a').focus({ preventScroll: true }); };
  mb.addEventListener('click', e => { e.preventDefault(); set(!menu.classList.contains('on')); });
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('on')) { set(false); mb.focus(); } });
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  /* garde le focus entre le bouton et les liens du menu tant qu'il est ouvert */
  d.addEventListener('keydown', e => { if (e.key !== 'Tab' || !menu.classList.contains('on')) return;
   const f = [mb, ...menu.querySelectorAll('a')], i = f.indexOf(d.activeElement);
   if (i === -1 || (e.shiftKey && i === 0) || (!e.shiftKey && i === f.length - 1)) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); } });
 }
})();
