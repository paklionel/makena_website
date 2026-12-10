/* Retour de paiement et page billet : mêmes appels et mêmes messages que les anciennes pages,
   tout texte reçu est échappé avant affichage. */
(() => {
 const racine = document.querySelector('[data-commande]');
 if (!racine) return;
 const type = racine.dataset.commande;
 const $ = s => racine.querySelector(s);
 const titre = $('[data-cmd-titre]'), sous = $('[data-cmd-sous]'), msg = $('[data-cmd-message]'), resume = $('[data-cmd-resume]'), grille = $('[data-cmd-billets]');
 const params = new URLSearchParams(location.search);
 const AIDE = 'If you do not receive the QR code, email admin@makenaevents.com.';
 const x = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
 const ligne = (k, v) => (v ? `<p><span class="mk-mono">${k}</span>${x(v)}</p>` : '');
 const carte = (t, qr, lien) => `<article class="cmd-b">
  <div class="cmd-bt"><span class="mk-mono">Makena ticket</span><h2>${x(t.eventName)}</h2><p class="cmd-nom">${x(t.holderName)}</p>${ligne('Tier', t.tierName)}${ligne('Date', t.eventDate)}${ligne('Time', t.eventTime)}${ligne('Location', t.eventLocation)}</div>
  <img class="cmd-qr" src="${x(qr)}" alt="QR code for ${x(t.code)}" width="220" height="220">
  <p class="cmd-code" aria-label="Ticket code">${x(t.code)}</p>
  <p class="cmd-etat">${x(t.status)}</p>
  ${lien ? `<a class="mk-btn mk-btn--line" href="${x(lien)}" target="_blank" rel="noopener">Open ticket page</a>` : ''}
 </article>`;

 async function merci() {
  try { localStorage.removeItem('makena_cart'); } catch (e) { /* stockage interdit */ }
  const id = params.get('session_id');
  if (!id) {
   titre.textContent = 'No order found'; sous.textContent = '';
   msg.textContent = 'No session ID found. If you completed a purchase, check your email for your tickets. ' + AIDE;
   return;
  }
  msg.textContent = 'Loading your tickets…';
  try {
   const r = await fetch(`/.netlify/functions/get-checkout-session?session_id=${encodeURIComponent(id)}`);
   const d = await r.json();
   if (!r.ok) throw new Error(d.error || 'Unable to load tickets.');
   titre.textContent = 'Payment successful';
   sous.textContent = 'Your tickets are ready. See you at the event!';
   const o = d.order || {};
   resume.innerHTML = ligne('Event', o.itemsPurchasedSummary || 'Makena Event') + ligne('Name', o.customerName || 'Guest') + ligne('Email', o.customerEmail || '-') + ligne('Amount paid', o.amountPaid) + ligne('Tickets', o.quantity);
   resume.hidden = false;
   grille.innerHTML = (d.tickets || []).map(t => carte(t, t.qrCode, t.ticketPageUrl)).join('');
   grille.hidden = false;
   const n = Number(o.quantity || 0);
   let texte = o.itemsPurchasedSummary
    ? `Thanks for your purchase of ${o.itemsPurchasedSummary}. Please check your email for your ticket information.`
    : `Thanks for your purchase of ${n} ${n === 1 ? 'ticket' : 'tickets'}. Please check your email for your ticket information.`;
   if (o.emailDelivery && o.emailDelivery.sent) texte += ' Your ticket email has been sent automatically.';
   else if (o.emailDelivery && o.emailDelivery.reason) texte += ` ${o.emailDelivery.reason}`;
   texte += ` ${AIDE}`;
   msg.textContent = texte;
  } catch (e) {
   titre.textContent = 'Something went wrong'; sous.textContent = '';
   msg.textContent = `${e.message} — if you completed payment, your tickets will arrive by email shortly. ${AIDE}`;
  }
 }

 async function billet() {
  const code = params.get('ticket');
  if (!code) { msg.textContent = 'Missing ticket code.'; return; }
  try {
   const r = await fetch(`/.netlify/functions/public-ticket?ticket=${encodeURIComponent(code)}`);
   const d = await r.json();
   if (!r.ok) throw new Error(d.error || 'Unable to load ticket.');
   grille.innerHTML = carte(d.ticket, d.ticket.qrImageUrl, null);
  } catch (e) { msg.textContent = e.message; }
 }

 (type === 'merci' ? merci : billet)();
})();
