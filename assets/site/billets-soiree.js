// Billets d'une soirée choisis sur la page : releases (épuisées, en cours, suivantes), % vendu dès 80 %,
// compteur − / +, total, ajout au panier ou paiement direct. Jamais de quantités restantes affichées.
(() => {
  const c = document.querySelector('.ev-tt');
  if (!c) return;
  let X = {};
  try { X = JSON.parse(document.getElementById('mk-textes').textContent); } catch (e) { /* textes par défaut */ }
  const T = (k, d, v) => String(X['evenement.' + k] || d).replace(/\{([a-z]+)\}/g, (m, x) => (v && Object.hasOwn(v, x) ? v[x] : m));
  const id = c.dataset.ticketId, cur = c.dataset.devise || 'eur', MAX = +c.dataset.max || 10, VU = 80;
  const fmt = a => new Intl.NumberFormat('en-US', { style: 'currency', currency: cur.toUpperCase(), maximumFractionDigits: a % 100 ? 2 : 0 }).format(a / 100);
  const sec = c.closest('section'), out = c.querySelector('output'), mi = c.querySelector('.ev-mi'), pl = c.querySelector('.ev-pl');
  const tot = sec.querySelector('.ev-tot b'), nb = sec.querySelector('.ev-tot small'), co = sec.querySelector('.ev-co'), aj = sec.querySelector('.ev-ajout');
  const lv = c.querySelector('.ev-lv'), lis = [...c.querySelectorAll('.ev-rl li')];
  const barre = document.querySelector('.mk-sb .ev-sbb');
  let prix = +c.dataset.prix, q = 0, complet = false;

  function maj() {
    out.textContent = q;
    mi.disabled = !q;
    pl.disabled = complet;
    pl.setAttribute('aria-disabled', String(q >= MAX));
    c.classList.toggle('on', q > 0);
    tot.textContent = fmt(q * prix);
    nb.textContent = q ? T(q > 1 ? 'billets_n' : 'billet_1', q > 1 ? '{n} tickets' : '1 ticket', { n: q }) : T('vide', 'Add a ticket to start');
    co.disabled = aj.disabled = !q || complet;
    if (barre) barre.textContent = q ? T('payer', 'Checkout') + ' · ' + fmt(q * prix) : barre.dataset.libelle;
  }
  if (barre) {
    barre.dataset.libelle = barre.textContent;
    barre.addEventListener('click', ev => { if (q) { ev.preventDefault(); co.click(); } });
  }

  let bulle = null;
  function dire(m) {
    if (!bulle) { bulle = document.createElement('p'); bulle.className = 'ev-msg'; bulle.setAttribute('role', 'status'); c.appendChild(bulle); }
    bulle.textContent = m;
  }
  const panier = () => (window.MK && window.MK.chargerPanier ? window.MK.chargerPanier() : Promise.resolve(window.MakenaCart));
  pl.addEventListener('click', () => {
    if (complet) return;
    panier().catch(() => {}); /* premier choix : le panier se charge pendant que la personne choisit, l'ajout sera immédiat */
    if (q >= MAX) { dire(T('max', '{max} max per order', { max: MAX })); return; }
    q++; maj();
  });
  mi.addEventListener('click', () => { if (q) { q--; maj(); } });

  aj.addEventListener('click', () => {
    if (!q) return;
    panier().then(cart => { cart.add({ id, name: c.dataset.nom, price: prix, currency: cur, quantity: q }); q = 0; maj(); }).catch(() => {});
  });
  co.addEventListener('click', () => {
    if (!q) return;
    panier().then(cart => cart.buy(id, q, { name: c.dataset.nom, price: prix, currency: cur })).catch(() => {});
  });

  /* releases : la dernière épuisée, l'en-cours, les deux suivantes */
  function releases(v) {
    const t = v.tiers || [];
    if (v.soldOut) {
      complet = true; c.classList.add('is-out');
      lis.forEach((li, k) => { li.className = 'done'; li.querySelector('small').textContent = T('r_fini', 'Sold out'); li.hidden = k < lis.length - 4; });
      return;
    }
    const i = t.findIndex(x => x.active);
    if (i < 0) return;
    const a = t[i];
    prix = a.amount;
    c.querySelector('.ev-tp').textContent = fmt(prix);
    const j = Math.max(0, lis.findIndex(li => li.dataset.t === a.id));
    const debut = Math.max(0, Math.min(j - 1, lis.length - 4));
    lis.forEach((li, k) => {
      const x = t.find(y => y.id === li.dataset.t);
      if (x) li.querySelector('b').textContent = fmt(x.amount);
      li.hidden = k < debut || k > debut + 3;
      li.className = k === j ? 'now' : (k < j || (x && x.soldOut)) ? 'done' : '';
      li.querySelector('small').textContent = k === j ? T('r_vente', 'On sale') : k < j ? T('r_fini', 'Sold out') : k === lis.length - 1 ? T('r_der', 'Last') : T('r_suite', 'Next');
    });
    /* % vendu de la release en cours, arrondi, seulement à partir de 80 % */
    const vendu = a.capacity > 0 && a.remaining != null ? Math.round((1 - a.remaining / a.capacity) * 100) : 0;
    const suivante = lis[j + 1] ? lis[j + 1].querySelector('span').textContent : '';
    if (vendu >= VU || a.lowInventory) {
      lv.querySelector('u').style.setProperty('--w', Math.min(vendu, 99) + '%');
      lv.querySelector('.ev-lt').innerHTML = '';
      const fort = document.createElement('b');
      fort.textContent = vendu >= VU ? T('vendu', '{pct}% sold', { pct: Math.min(vendu, 99) }) : T('peu', 'A few left at this price');
      lv.querySelector('.ev-lt').append(fort, suivante ? T('ensuite', ' · {name} next', { name: suivante }) : '');
      lv.hidden = false;
    }
  }
  maj();
  fetch('/.netlify/functions/ticket-availability').then(r => (r.ok ? r.json() : null)).then(j => {
    const v = j && (j.events || []).find(x => x.ticketId === id);
    if (v) { releases(v); maj(); }
  }).catch(() => { /* hors ligne : prix de départ affichés par la page */ });
  /* barre « % vendu » qui se remplit à l'arrivée */
  if ('IntersectionObserver' in window) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); sec.classList.add('go'); } }, { threshold: 0.2 }).observe(c);
  else sec.classList.add('go');
})();
