/* Packages d'une page destination : prix de la release en cours, sélecteur de soirées (quantités dans la limite du pass), panier. */
(() => {
  const d = document, sec = d.getElementById('passes');
  if (!sec) return;
  let X = {}; try { X = JSON.parse(d.getElementById('mk-textes').textContent); } catch (e) { /* textes d'origine */ }
  const T = (k, def, v) => String(X['passes.' + k] || def).replace(/\{([a-z]+)\}/g, (m, x) => (v && Object.hasOwn(v, x) ? v[x] : m));
  const fmt = (a, c) => new Intl.NumberFormat('en-US', { style: 'currency', currency: (c || 'eur').toUpperCase(), maximumFractionDigits: 0 }).format(a / 100);
  const cartes = [...sec.querySelectorAll('.pk-c')];
  const sh = d.getElementById('pk-sheet');
  const g = sec.querySelector('.pk-g'), top = sec.querySelector('.pk-top');
  if (g && top && g.scrollWidth > g.clientWidth) g.scrollLeft = top.offsetLeft - (g.clientWidth - top.offsetWidth) / 2;
  const SEL = {}; /* soirées choisies par pass (identifiants, répétés pour plusieurs billets) */
  const PRIX = {}; /* prix de la release en cours par pass */
  let dispo = {};

  const opts = () => (sh ? [...sh.querySelectorAll('.pk-o')] : []);
  const prixSeul = id => { const v = dispo[id]; if (v && v.activeTier) return v.activeTier.amount; const o = sh && sh.querySelector(`.pk-o[data-e="${id}"]`); return o ? +o.dataset.prix : 0; };
  const nomDe = id => { const o = sh && sh.querySelector(`.pk-o[data-e="${id}"]`); return o ? o.dataset.nom : id; };
  const resume = s => { const n = {}; s.forEach(id => { n[id] = (n[id] || 0) + 1; }); return Object.keys(n).map(id => nomDe(id) + (n[id] > 1 ? ' ×' + n[id] : '')).join(' · '); };

  /* prix : release en cours, suivante, économie face aux billets seuls, prix par soirée */
  function prix(c) {
    const id = c.dataset.pass, v = dispo[id], cur = c.dataset.devise, n = +c.dataset.nombre;
    const ids = c.dataset.soirees.split(' ').filter(Boolean);
    const rel = c.querySelector('.pk-rel'), add = c.querySelector('.pk-add, .pk-ch');
    if (v && v.soldOut) { rel.textContent = T('complet', 'Sold out'); c.classList.add('is-out'); if (add) add.disabled = true; return; }
    const a = v && v.activeTier ? v.activeTier : null;
    const p = a ? a.amount : +c.dataset.prix;
    PRIX[id] = p;
    rel.textContent = a && a.lowInventory ? T('bas', 'almost gone at this price') : ''; /* le nom de la release est dans l'échelle */
    c.querySelector('.pk-px b').textContent = fmt(p, cur);
    const parts = n || ids.length;
    c.querySelector('.pk-pp').textContent = T('par', '{price} a party', { price: fmt(Math.round(p / parts / 100) * 100, cur) });
    /* échelle des releases : passées barrées, en cours en avant, suivantes avec leur prix (jamais de quantités) */
    const t = v && v.tiers ? v.tiers : [], i = t.findIndex(x => x.active);
    /* une seule ligne : la release passée juste avant, l'en-cours et les deux suivantes (les extrêmes sont masqués) */
    const lis = [...c.querySelectorAll('.pk-ph li')], ph = c.querySelector('.pk-ph');
    const nb = ph && ph.clientWidth < 380 ? 3 : 4; /* carte étroite : 3 phases, pour que chaque nom tienne en entier */
    const j = Math.max(0, lis.findIndex(li => t[i] && li.dataset.t === t[i].id)), d0 = Math.max(0, Math.min(j - 1, lis.length - nb));
    lis.forEach((li, m) => { li.hidden = m < d0 || m > d0 + nb - 1; });
    lis.forEach(li => {
      const k = t.findIndex(x => x.id === li.dataset.t), x = t[k];
      li.className = !x || i < 0 ? '' : k === i ? 'now' : (k < i || x.soldOut) ? 'done' : '';
      if (x) li.querySelector('b').textContent = fmt(x.amount, x.currency || cur);
    });
    const seuls = ids.map(prixSeul).filter(x => x > 0);
    const valeur = n ? Math.round(seuls.reduce((s, x) => s + x, 0) / Math.max(seuls.length, 1)) * n : seuls.reduce((s, x) => s + x, 0);
    c.querySelector('.pk-sv').textContent = valeur - p >= 100 ? T('epargne', 'Save {price} vs single tickets', { price: fmt(valeur - p, cur) }) : '';
  }

  function carteChoix(c) {
    const s = SEL[c.dataset.pass] || [], n = +c.dataset.nombre;
    if (!n) return;
    c.querySelector('.pk-k').textContent = s.length;
    c.querySelectorAll('.pk-sl i').forEach((i, k) => { i.className = s[k] ? 'on ' + ((sh.querySelector(`.pk-o[data-e="${s[k]}"]`) || {}).dataset || {}).type : ''; });
    c.querySelector('.pk-sn').textContent = s.length ? resume(s) : T('aucun', 'No party picked yet');
    c.querySelector('.pk-ch').textContent = s.length ? T('changer', 'Change my picks') : T('choisir', 'Choose your {n} parties', { n });
  }

  /* feuille de choix */
  let C = null;
  function sync(msg) {
    const id = C.dataset.pass, n = +C.dataset.nombre, s = SEL[id], plein = s.length >= n;
    opts().forEach(o => {
      if (o.hidden) return;
      const k = s.filter(x => x === o.dataset.e).length;
      o.classList.toggle('on', k > 0);
      o.querySelector('output').textContent = k;
      o.querySelector('.pk-mi').disabled = !k;
      o.querySelector('.pk-pl').setAttribute('aria-disabled', String(plein));
    });
    sh.querySelector('.pk-n').textContent = s.length + ' / ' + n;
    sh.querySelectorAll('.pk-prog i').forEach((b, i) => b.classList.toggle('on', i < s.length));
    const st = sh.querySelector('.pk-st'); st.classList.toggle('wn', Boolean(msg));
    const sv = s.reduce((t, x) => t + prixSeul(x), 0) - (PRIX[id] || +C.dataset.prix);
    st.textContent = msg || (s.length < n ? T('reste', '{n} left to place', { n: n - s.length }) : sv >= 100 ? T('epargne', 'Save {price} vs single tickets', { price: fmt(sv, C.dataset.devise) }) : T('pret', 'All set'));
    const ok = sh.querySelector('.pk-ok'); ok.disabled = !plein;
    ok.textContent = T('valider', 'Add to cart') + ' · ' + fmt(PRIX[id] || +C.dataset.prix, C.dataset.devise);
  }
  function ouvrir(c) {
    C = c; const id = c.dataset.pass, n = +c.dataset.nombre, ok = new Set(c.dataset.soirees.split(' '));
    SEL[id] = SEL[id] || [];
    opts().forEach(o => { o.hidden = !ok.has(o.dataset.e); });
    sh.querySelectorAll('.pk-j').forEach(j => { j.hidden = !j.querySelector('.pk-o:not([hidden])'); });
    sh.querySelector('.pk-k2').textContent = c.dataset.titre + ' · ' + fmt(PRIX[id] || +c.dataset.prix, c.dataset.devise);
    sh.querySelector('#pk-t').textContent = T('feuille', 'Choose {n} parties', { n });
    sh.querySelector('.pk-prog').innerHTML = '<i></i>'.repeat(n);
    sync();
    sh.showModal();
  }
  if (sh) {
    sh.addEventListener('click', ev => {
      if (ev.target === sh) { sh.close(); return; } /* toucher le voile ferme */
      if (ev.target.closest('.pk-x')) { sh.close(); return; }
      const b = ev.target.closest('.pk-mi, .pk-pl'); if (!b || !C) return;
      const id = b.closest('.pk-o').dataset.e, s = SEL[C.dataset.pass], n = +C.dataset.nombre;
      if (b.classList.contains('pk-mi')) { const k = s.lastIndexOf(id); if (k >= 0) s.splice(k, 1); }
      else if (s.length >= n) { sync(T('plein', 'All {n} placed. Remove one to swap it.', { n })); return; }
      else s.push(id);
      const ordre = opts().map(o => o.dataset.e); s.sort((x, y) => ordre.indexOf(x) - ordre.indexOf(y));
      sync(); carteChoix(C);
    });
    sh.addEventListener('close', () => { if (C) { carteChoix(C); const b = C.querySelector('.pk-ch'); if (b) b.focus(); } });
    sh.querySelector('.pk-ok').addEventListener('click', () => {
      const c = C, s = SEL[c.dataset.pass].slice();
      ajouter(c, s).then(fait => { if (fait) sh.close(); });
    });
  }

  function ajouter(c, events) {
    const p = { id: c.dataset.pass, name: c.dataset.nom, price: PRIX[c.dataset.pass] || +c.dataset.prix, currency: c.dataset.devise, erreurDevise: T('devise', 'Please checkout tickets in one currency at a time.') };
    if (events) { p.events = events; p.detail = resume(events); }
    const mk = window.MK && window.MK.chargerPanier;
    if (!mk) return Promise.resolve(false);
    return mk().then(cart => cart.addPass ? cart.addPass(p) : false, () => false);
  }

  cartes.forEach(c => {
    const ch = c.querySelector('.pk-ch'), add = c.querySelector('.pk-add');
    if (ch) ch.addEventListener('click', () => { if (sh) ouvrir(c); });
    if (add) add.addEventListener('click', () => { ajouter(c, null); });
    prix(c);
  });
  /* panier déjà rempli : le choix enregistré réapparaît sur la carte */
  try { (JSON.parse(localStorage.getItem('makena_cart')) || []).forEach(l => { const c = cartes.find(x => x.dataset.pass === l.ticketId); if (c && Array.isArray(l.events)) { SEL[l.ticketId] = l.events.filter(x => opts().some(o => o.dataset.e === x)); carteChoix(c); } }); } catch (e) { /* panier illisible : rien à reprendre */ }

  fetch('/.netlify/functions/ticket-availability').then(r => (r.ok ? r.json() : null)).then(j => {
    if (!j) return;
    (j.events || []).forEach(v => { dispo[v.ticketId] = v; });
    cartes.forEach(prix);
  }).catch(() => { /* hors ligne : prix de départ affichés par la page */ });
})();
