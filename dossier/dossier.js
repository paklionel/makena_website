/* MAKENA ATLAS — interactions. Small, dependency-free, motion-aware. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* reading progress */
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:0;top:0;height:2px;background:linear-gradient(90deg,#d90d67,#ef6a2a,#c2932f,#0b9aa6);z-index:200;width:0;transition:width .1s linear';
  document.body.appendChild(bar);
  addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = h > 0 ? `${(scrollY / h) * 100}%` : '0';
  }, { passive: true });

  /* mobile index */
  const menu = $('.topbar__menu');
  if (menu) menu.addEventListener('click', () => {
    $('.rail')?.classList.toggle('open');
    menu.textContent = $('.rail')?.classList.contains('open') ? 'Close' : 'Index';
  });
  $$('.rail nav a').forEach(a => a.addEventListener('click', () => $('.rail')?.classList.remove('open')));

  /* active chapter */
  const page = document.body.dataset.page;
  if (page) $$('.rail nav a').forEach(a => a.classList.toggle('on', a.dataset.page === page));

  /* reveal */
  const rv = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add('in'));

  /* tabs */
  $$('[data-tabs]').forEach(group => {
    const buttons = $$('[data-tab]', group);
    const panels = $$('[data-panel]', group);
    buttons.forEach(b => b.addEventListener('click', () => {
      buttons.forEach(x => x.classList.toggle('on', x === b));
      panels.forEach(p => p.classList.toggle('on', p.dataset.panel === b.dataset.tab));
    }));
  });

  /* mobile mockup stage */
  const stage = $('#screenStage');
  if (stage) {
    const screens = $$('.scr', stage);
    const btns = $$('[data-screen]');
    const set = id => {
      screens.forEach(s => s.classList.toggle('is-active', s.id === id));
      btns.forEach(b => b.classList.toggle('on', b.dataset.screen === id));
      const el = document.getElementById(id);
      if (el) { $('.mock-caption b').textContent = el.dataset.title || ''; $('.mock-caption span').textContent = el.dataset.desc || ''; }
      stage.scrollTop = 0;
    };
    btns.forEach(b => b.addEventListener('click', () => set(b.dataset.screen)));
    $$('[data-go]', stage).forEach(el => {
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.addEventListener('click', () => set(el.dataset.go));
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(el.dataset.go); } });
    });
    set(stage.querySelector('.scr.is-active')?.id || screens[0]?.id);
  }

  /* cover tilt */
  const cover = $('.cover-art');
  if (cover && !reduce && matchMedia('(pointer:fine)').matches) {
    cover.addEventListener('pointermove', e => {
      const r = cover.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      $$('.cover-art__tile', cover).forEach((t, i) => {
        const d = (i + 1) * 3;
        t.style.transform = `translate3d(${x * d}px, ${y * d}px, 0) rotate(${t.dataset.rot || 0}deg)`;
      });
    });
    cover.addEventListener('pointerleave', () => $$('.cover-art__tile', cover).forEach(t => t.style.transform = `rotate(${t.dataset.rot || 0}deg)`));
  }
})();
