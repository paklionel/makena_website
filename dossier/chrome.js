/* Shared top bar, chapter rail and footer. */
(() => {
  const page = document.body.dataset.page || '';
  const top = document.getElementById('site-top');
  const rail = document.getElementById('site-rail');
  const foot = document.getElementById('site-foot');
  const chapters = [
    ['cover', 'index.html', 'Brief & verdict', '00'],
    ['audit', 'audit.html', 'Audit 360°', '01'],
    ['benchmark', 'benchmark.html', 'Benchmark', '02'],
    ['vision', 'vision.html', 'Vision produit', '03'],
    ['design', 'design.html', 'Direction artistique', '04'],
    ['experience', 'experience.html', 'Expérience & conversion', '05'],
    ['platform', 'platform.html', 'Plateforme & back-office', '06'],
    ['mockups', 'mockups.html', 'Maquettes & prototype', '07'],
    ['delivery', 'delivery.html', 'Livraison & KPI', '08'],
  ];
  if (top) top.outerHTML = `
  <header class="topbar">
    <a class="topbar__brand" href="index.html">
      <img src="assets/logo-transparent.png" alt="MAKENA">
      <span>MAKENA <b>ATLAS</b></span>
    </a>
    <div class="topbar__meta">
      <span><span class="dot"></span>Global digital experience</span>
      <span>Dossier · Dec 2026</span>
      <a class="topbar__cta" href="audit.html">Start · 01 Audit</a>
    </div>
    <button class="topbar__menu" type="button" aria-label="Open chapter index">Index</button>
  </header>`;
  if (rail) {
    rail.innerHTML = `
      <div class="rail__label">The Atlas / chapters</div>
      <nav aria-label="Chapters">
        ${chapters.map(([id, href, label, n]) => `<a href="${href}" data-page="${id}" class="${id === page ? 'on' : ''}"><i>${n}</i><span>${label}</span></a>`).join('')}
      </nav>
      <div class="rail__foot">
        <b>MAKENA · 2027</b>
        Strategy, design & platform<br>for a global experience house.
      </div>`;
  }
  if (foot) foot.outerHTML = `
  <footer class="footer">
    <div class="footer__in">
      <div>
        <img src="assets/logo-transparent.png" alt="">
        <div class="display">One life. Good vibe.<br>One destination.</div>
        <p class="small" style="margin-top:12px;max-width:32ch">MAKENA ATLAS — audit, vision, design system and platform blueprint for the next three to five years.</p>
      </div>
      <div class="footer__col">
        <div class="footer__label">The dossier</div>
        <a href="audit.html">01 · Audit 360°</a><br>
        <a href="benchmark.html">02 · Benchmark</a><br>
        <a href="vision.html">03 · Vision produit</a><br>
        <a href="design.html">04 · Direction artistique</a><br>
        <a href="experience.html">05 · Expérience</a><br>
        <a href="platform.html">06 · Plateforme</a><br>
        <a href="mockups.html">07 · Maquettes</a><br>
        <a href="delivery.html">08 · Livraison</a>
      </div>
      <div class="footer__col">
        <div class="footer__label">Method</div>
        Audit of the public site and its 41 HTML pages, CSS and Netlify functions.<br>
        Desktop 1440 / mobile 390.<br>
        Benchmark sources linked in chapter 02.<br>
        Commercial impacts are estimates, not guarantees.
      </div>
    </div>
    <div class="footer__base">
      <span>© 2026 MAKENA ATLAS · Confidential working document</span>
      <span>makenaevents.com</span>
    </div>
  </footer>`;
})();
