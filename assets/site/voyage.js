/* Liste d'intérêt d'un voyage : vérifie chaque champ quand on le quitte, envoie à trip-interest les mêmes champs que l'ancien formulaire. */
(() => {
 const f = document.querySelector('[data-voyage-interet]');
 if (!f) return;
 const ok = document.querySelector('[data-voyage-ok]'), errG = f.querySelector('[data-voyage-err]'), btn = f.querySelector('button[type="submit"]');
 const REGLES = {
  firstName: v => (v ? '' : 'Enter your first name.'),
  email: v => (!v ? 'Enter your email.' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter an email like name@example.com.'),
  phone: v => (v.replace(/\D/g, '').length >= 6 ? '' : 'Enter a phone number we can reach you on.'),
  country: v => (v ? '' : 'Choose your country.'),
 };
 const val = n => (f.elements[n] ? String(f.elements[n].value || '').trim() : '');
 const montrer = (n, msg) => {
  const c = f.elements[n], p = document.getElementById('vi-' + n + '-err');
  if (!c || !p) return;
  p.textContent = msg; c.setAttribute('aria-invalid', msg ? 'true' : 'false');
 };
 Object.keys(REGLES).forEach(n => {
  const c = f.elements[n]; if (!c) return;
  c.addEventListener('blur', () => { if (val(n) || c.dataset.touche) montrer(n, REGLES[n](val(n))); c.dataset.touche = '1'; });
  c.addEventListener('input', () => montrer(n, ''));
  c.addEventListener('change', () => { if (c.tagName === 'SELECT') montrer(n, REGLES[n](val(n))); });
 });
 f.addEventListener('submit', async ev => {
  ev.preventDefault();
  errG.textContent = '';
  const fautes = Object.keys(REGLES).map(n => [n, REGLES[n](val(n))]).filter(x => x[1]);
  fautes.forEach(([n, m]) => montrer(n, m));
  if (fautes.length) { f.elements[fautes[0][0]].focus(); return; }
  const piece = f.querySelector('[name="roomPreference"]:checked');
  const corps = { firstName: val('firstName'), lastName: val('lastName'), email: val('email'), phone: val('phone'), country: val('country'), guests: val('guests') || '1', trip: f.dataset.trip };
  if (piece) corps.roomPreference = piece.value;
  const texte = btn.textContent; btn.disabled = true; btn.textContent = 'Sending…';
  try {
   const r = await fetch('/.netlify/functions/trip-interest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
   const d = await r.json().catch(() => ({}));
   if (!r.ok || d.error) throw new Error(d.error || 'send');
   f.hidden = true; ok.hidden = false; ok.focus();
   try { if (typeof window.plausible === 'function') window.plausible('trip_interest_sent', { props: { trip: f.dataset.trip } }); } catch (e) { /* les statistiques ne bloquent jamais */ }
  } catch (e) {
   errG.textContent = 'We could not save your details. Check your connection and try again.';
   btn.disabled = false; btn.textContent = texte;
  }
 });
})();
