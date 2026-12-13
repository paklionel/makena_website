/* Programme d'une destination (maquette W4 + date) : tiroir de billets toujours ouvert sous chaque soirée
   (releases, − quantité +, Add to cart) et barre de paiement pliable en bas de l'écran, qui arrive repliée au premier
   ajout. Le panier (panier.js, chargé à la demande) reste la seule source : la barre et les boutons le relisent.
   Jamais de quantité en stock affichée. Rien ne bouge en mouvement réduit. */
(() => {
  const d = document, tiroirs = [...d.querySelectorAll('.fs-dr')];
  if (!tiroirs.length) return;
  let X = {};
  try { X = JSON.parse(d.getElementById('mk-textes').textContent); } catch (e) { /* textes par défaut */ }
  const T = (k, def, v) => String(X[k] || def).replace(/\{([a-z]+)\}/g, (m, x) => (v && Object.hasOwn(v, x) ? v[x] : m));
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cur = (tiroirs[0].dataset.devise || 'eur').toUpperCase();
  const fmt = a => new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, maximumFractionDigits: a % 100 ? 2 : 0 }).format(a / 100);
  const parId = new Map(tiroirs.map(t => [t.dataset.ticketId, t]));
  const charger = () => (window.MK && window.MK.chargerPanier ? window.MK.chargerPanier() : Promise.resolve(window.MakenaCart));
  let panier = null;

  /* ── tiroirs : quantité 1 à 10, ajout discret (la barre remplace l'ouverture du panier) ── */
  tiroirs.forEach(t => {
    const MAX = +t.dataset.max || 10, out = t.querySelector('output'), mi = t.querySelector('.fs-qm'), pl = t.querySelector('.fs-qp'), aj = t.querySelector('.fs-add');
    let q = 1;
    const maj = () => { out.textContent = q; mi.disabled = q <= 1; pl.setAttribute('aria-disabled', String(q >= MAX)); };
    mi.addEventListener('click', () => { if (q > 1) { q--; maj(); } });
    pl.addEventListener('click', () => { if (q < MAX) { q++; maj(); } charger().catch(() => {}); });
    aj.addEventListener('click', () => {
      if (t.classList.contains('is-out')) return;
      aj.disabled = true;
      charger().then(c => {
        panier = c;
        c.add({ id: t.dataset.ticketId, name: t.dataset.nom, price: +t.dataset.prix, currency: t.dataset.devise, quantity: q, ouvrir: false });
        q = 1; maj(); suivre();
      }).catch(() => {}).finally(() => { aj.disabled = false; });
    });
    maj();
  });

  /* ── barre de paiement (créée au premier besoin) ── */
  let barre = null, ouvert = false;
  function creer() {
    barre = d.createElement('div');
    barre.className = 'fs-cb'; barre.hidden = true; barre.dataset.ouvert = 'false';
    barre.setAttribute('role', 'region'); barre.setAttribute('aria-label', T('festival.barre', 'Your tickets'));
    barre.innerHTML = '<div class="fs-cb-in"><button class="fs-cb-tg" type="button" aria-expanded="false" aria-controls="fs-cb-ls"></button>'
      + '<div class="fs-cb-lw"><ul class="fs-cb-ls" id="fs-cb-ls" hidden></ul></div>'
      + '<div class="fs-cb-r"><p class="fs-cb-t"><small></small><b></b></p><button class="mk-btn fs-cb-go" type="button" data-mk-ev="fest_checkout"></button></div></div>';
    barre.querySelector('.fs-cb-go').textContent = T('evenement.payer', 'Checkout');
    barre.querySelector('.fs-cb-tg').addEventListener('click', basculer);
    barre.querySelector('.fs-cb-go').addEventListener('click', () => charger().then(c => c.checkout()).catch(() => {}));
    d.body.append(barre);
    libelle();
  }
  const libelle = () => { const b = barre.querySelector('.fs-cb-tg'); b.textContent = ouvert ? T('festival.masquer', 'Hide details') + ' ▾' : T('festival.details', 'Details') + ' ▴'; b.setAttribute('aria-expanded', String(ouvert)); };
  function montrer() {
    if (!barre) creer();
    if (!barre.hidden) return;
    barre.hidden = false; d.body.classList.add('fs-cb-on');
    hauteur();
    if (!RM()) barre.animate([{ transform: 'translateY(110%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  function cacher() { if (!barre || barre.hidden) return; barre.hidden = true; d.body.classList.remove('fs-cb-on'); }
  const hauteur = () => d.body.style.setProperty('--fs-cb-h', barre.offsetHeight + 'px');
  /* déplier / replier : la liste grandit ou se referme en hauteur (rien en mouvement réduit) */
  function basculer() {
    const w = barre.querySelector('.fs-cb-lw'), ls = barre.querySelector('.fs-cb-ls');
    ouvert = !ouvert; barre.dataset.ouvert = String(ouvert); libelle();
    if (ouvert) {
      ls.hidden = false;
      if (!RM()) { const h = ls.offsetHeight; w.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
      hauteur();
    } else if (RM()) { ls.hidden = true; hauteur(); }
    else {
      const h = ls.offsetHeight;
      w.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 260, easing: 'ease-in' }).onfinish = () => { if (!ouvert) { ls.hidden = true; hauteur(); } };
    }
  }

  /* ── tout relire depuis le panier : boutons « ✓ In cart · n », lignes datées, totaux ── */
  function lignesDuPanier() {
    if (panier && panier.items) return panier.items();
    try { return JSON.parse(localStorage.getItem('makena_cart')) || []; } catch (e) { return []; }
  }
  function suivre() {
    const ls = lignesDuPanier().filter(i => i && parId.has(i.ticketId) && i.quantity > 0);
    const n = new Map(ls.map(i => [i.ticketId, i.quantity]));
    tiroirs.forEach(t => {
      const aj = t.querySelector('.fs-add'), k = n.get(t.dataset.ticketId) || 0;
      aj.textContent = k ? T('festival.au_panier', '✓ In cart · {n}', { n: k }) : T('evenement.ajouter', 'Add to cart');
      aj.classList.toggle('is-in', k > 0);
    });
    if (!ls.length) { cacher(); return; }
    if (!barre) creer();
    const ul = barre.querySelector('.fs-cb-ls'); ul.textContent = '';
    let billets = 0, total = 0;
    ls.forEach((i, k) => {
      const t = parId.get(i.ticketId), prix = (Number(i.price) || +t.dataset.prix) * i.quantity;
      billets += i.quantity; total += prix;
      const li = d.createElement('li'), q = d.createElement('span'), nm = d.createElement('span'), p = d.createElement('b');
      q.className = 'fs-cb-d' + (k % 2 ? ' fs-cb-d2' : ''); q.textContent = t.dataset.quand;
      nm.textContent = `${t.dataset.soiree} × ${i.quantity}`; p.textContent = fmt(prix);
      li.append(q, ' ', nm, ' ', p); ul.append(li);
    });
    barre.querySelector('.fs-cb-t small').textContent = (billets > 1 ? T('evenement.billets_n', '{n} tickets', { n: billets }) : T('evenement.billet_1', '1 ticket'))
      + ' · ' + (ls.length > 1 ? T('festival.soirees_n', '{n} parties', { n: ls.length }) : T('festival.soiree_1', '1 party'));
    barre.querySelector('.fs-cb-t b').textContent = fmt(total);
    montrer(); hauteur();
  }
  d.addEventListener('makena:cart', suivre);
  addEventListener('resize', () => { if (barre && !barre.hidden) hauteur(); });
  suivre();
  /* panier déjà rempli sur une autre visite : le charger pour que la barre suive ses changements */
  if (lignesDuPanier().some(i => i && parId.has(i.ticketId))) charger().then(c => { panier = c; suivre(); }).catch(() => {});

  /* ── releases en direct : prix de la release en cours, épuisées, soirée complète ── */
  fetch('/.netlify/functions/ticket-availability').then(r => (r.ok ? r.json() : null)).then(j => {
    (j && j.events || []).forEach(v => {
      const t = parId.get(v.ticketId); if (!t) return;
      const lis = [...t.querySelectorAll('.fs-rl li')], tiers = v.tiers || [];
      if (v.soldOut) {
        t.classList.add('is-out');
        const aj = t.querySelector('.fs-add'); aj.disabled = true; aj.textContent = T('evenement.r_fini', 'Sold out');
        lis.forEach(li => { li.className = 'done'; li.querySelector('small').textContent = T('evenement.r_fini', 'Sold out'); });
        return;
      }
      const i = tiers.findIndex(x => x.active); if (i < 0) return;
      t.dataset.prix = tiers[i].amount;
      const j0 = Math.max(0, lis.findIndex(li => li.dataset.t === tiers[i].id)), debut = Math.max(0, Math.min(j0, lis.length - 4));
      lis.forEach((li, k) => {
        const x = tiers.find(y => y.id === li.dataset.t);
        if (x) li.querySelector('b').textContent = fmt(x.amount);
        li.hidden = k < debut || k > debut + 3;
        li.className = k === j0 ? 'now' : k < j0 || (x && x.soldOut) ? 'done' : '';
        li.querySelector('small').textContent = k === j0 ? T('evenement.r_vente', 'On sale') : k < j0 ? T('evenement.r_fini', 'Sold out') : k === lis.length - 1 ? T('evenement.r_der', 'Last') : T('evenement.r_suite', 'Next');
      });
    });
  }).catch(() => { /* hors ligne : prix de départ posés par la page */ });
})();
