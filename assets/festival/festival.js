/* Page festival : compte à rebours, onglets par jour, apparitions. Sans ce script, tout reste lisible. */
(() => {
 const d = document, root = d.documentElement; root.classList.add('fs-js');
 const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const maintenant = () => window.__fsNow || Date.now(); /* __fsNow : date fixée par les tests */

 /* compte à rebours jours / heures / minutes ; disparaît une fois la date passée */
 const cd = d.querySelector('.fs-cd');
 if (cd) {
  const cible = new Date(cd.dataset.cible).getTime(), u = k => cd.querySelector('[data-u="' + k + '"]');
  const tic = () => {
   const reste = cible - maintenant();
   if (!(reste > 0)) { cd.hidden = true; return false; }
   const min = Math.floor(reste / 60000);
   u('d').textContent = Math.floor(min / 1440);
   u('h').textContent = String(Math.floor(min / 60) % 24).padStart(2, '0');
   u('m').textContent = String(min % 60).padStart(2, '0');
   cd.hidden = false; return true;
  };
  if (tic()) setInterval(tic, 30000);
 }

 /* onglets par jour (un jeu par section) : la bulle glisse sous le bouton choisi, les autres jours se masquent */
 d.querySelectorAll('.fs-seg').forEach(seg => {
  const zone = seg.closest('section') || d;
  const bulle = seg.querySelector('.fs-bb'), boutons = [...seg.querySelectorAll('button')], jours = [...zone.querySelectorAll('.fs-jour')];
  const actif = () => seg.querySelector('[aria-pressed="true"]');
  seg.hidden = false;
  const placer = b => { if (!bulle || !b || !b.offsetWidth) return; bulle.style.width = b.offsetWidth + 'px'; bulle.style.transform = 'translateX(' + b.offsetLeft + 'px)'; };
  const choisir = b => {
   boutons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
   jours.forEach(j => { j.hidden = !!b.dataset.j && j.dataset.j !== b.dataset.j; });
   placer(b);
  };
  seg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) choisir(b); });
  addEventListener('resize', () => placer(actif()));
  const repli = seg.closest('details'); if (repli) repli.addEventListener('toggle', () => placer(actif()));
  requestAnimationFrame(() => placer(actif()));
  if (d.fonts) d.fonts.ready.then(() => placer(actif()));
 });

 /* apparitions au défilement (aucune avec reduced-motion) */
 const blocs = [...d.querySelectorAll('.fs-rv')];
 if (RM || !('IntersectionObserver' in window)) blocs.forEach(b => b.classList.add('in'));
 else {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1 });
  blocs.forEach(b => io.observe(b));
 }
})();
