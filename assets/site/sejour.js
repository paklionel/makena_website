// Réservation de séjour : choix de chambre et du nombre de personnes, invités, récapitulatif, paiement Stripe intégré.
// Envoie à trip-booking-checkout exactement les mêmes champs que l'ancienne page ; montants lus dans data-sejour
// (calculés côté serveur depuis lib/trips.js). Aucun texte saisi n'est inséré en HTML.
(function () {
  var porteur = document.querySelector('[data-sejour]');
  if (!porteur) return;
  var cfg = JSON.parse(porteur.getAttribute('data-sejour'));
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var usd = function (c) { return '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var dlg = $('[data-sj-dialogue]');
  var bouton = $('[data-sj-reserver]');
  var choixNombre = $('[data-sj-nombre]');
  var chambre = null, nombre = 0, paiement = null;

  function ligne(parent, texte, fort) { var p = document.createElement('p'); if (fort) { var b = document.createElement('b'); b.textContent = texte; p.appendChild(b); } else p.textContent = texte; parent.appendChild(p); return p; }

  function majBouton() {
    var c = cfg.chambres[chambre];
    if (!c) { bouton.disabled = true; bouton.textContent = 'Choose a room first'; return; }
    if (!c.fixe && !nombre) { bouton.disabled = true; bouton.textContent = 'How many people?'; return; }
    var n = c.fixe ? c.max : nombre;
    bouton.disabled = false;
    bouton.textContent = 'Reserve ' + n + (n === 1 ? ' spot' : ' spots') + ' · ' + usd((c.acompte + c.fraisAcompte) * n) + ' deposit';
  }

  function choisirChambre(type) {
    chambre = type; nombre = 0;
    var c = cfg.chambres[type];
    $$('input[name="sj-nombre"]').forEach(function (i) { i.checked = false; i.closest('label').hidden = c ? Number(i.value) > c.max : false; });
    if (choixNombre) choixNombre.hidden = !c || c.fixe;
    var solde = $('[data-sj-solde]');
    if (solde && c) solde.textContent = usd(c.solde) + '/person due by ' + cfg.solde;
    majBouton();
  }

  $$('input[name="sj-chambre"]').forEach(function (i) { i.addEventListener('change', function () { choisirChambre(i.value); }); });
  $$('input[name="sj-nombre"]').forEach(function (i) { i.addEventListener('change', function () { nombre = Number(i.value); majBouton(); }); });

  var compte = function () { var c = cfg.chambres[chambre]; return c && c.fixe ? c.max : nombre; };

  function etape(n) {
    $$('[data-sj-etape]', dlg).forEach(function (s) { s.hidden = Number(s.getAttribute('data-sj-etape')) !== n; });
    $$('.sj-pts li', dlg).forEach(function (p, i) { p.classList.toggle('is-on', i + 1 === Math.min(n, 4)); });
    var t = $('[data-sj-etape="' + n + '"] h3', dlg); if (t) { t.setAttribute('tabindex', '-1'); t.focus(); }
  }

  function resume() {
    var c = cfg.chambres[chambre], n = compte(), r = $('[data-sj-resume]');
    r.replaceChildren();
    ligne(r, c.label, true);
    ligne(r, cfg.lieu + ' · ' + cfg.dates + ' · ' + cfg.age + '+');
    ligne(r, (c.fixe ? '' : n + (n === 1 ? ' person · ' : ' people · ')) + usd(c.prix * n) + ' trip cost');
    ligne(r, 'Charged today: ' + usd((c.acompte + c.fraisAcompte) * n) + ' · Balance: about ' + usd(c.solde * n) + ' (+ processing fee when due)');
  }

  function invites() {
    var n = compte(), boite = $('[data-sj-invites]'), modele = $('template[data-sj-invite]');
    if (boite.children.length === n) return;
    boite.replaceChildren();
    $('[data-sj-invites-sous]').textContent = n + (n === 1 ? ' person' : ' people') + ': fill in details for each guest';
    for (var i = 0; i < n; i++) {
      var html = modele.innerHTML.replace(/\{i\}/g, String(i));
      var tmp = document.createElement('template'); tmp.innerHTML = html;
      var f = tmp.content.firstElementChild;
      f.querySelector('legend').textContent = 'Guest ' + (i + 1) + (i === 0 ? ' (primary contact)' : '');
      if (i > 0) { var pr = f.querySelector('[data-sj-principal]'); pr.parentNode.removeChild(pr); }
      boite.appendChild(f);
    }
  }

  function lire() {
    var l = [];
    for (var i = 0; i < compte(); i++) {
      var v = function (c) { var x = $('#sj-' + i + '-' + c); return x ? x.value.trim() : ''; };
      if (!v('firstName') || v('email').indexOf('@') < 1) return { erreur: 'Guest ' + (i + 1) + ': enter a first name and a valid email.' };
      if (i === 0 && (!v('phone') || !v('country'))) return { erreur: 'Guest 1: enter a phone number and a country.' };
      l.push({ firstName: v('firstName'), lastName: v('lastName'), email: v('email'), phone: v('phone'), country: v('country') });
    }
    return { invites: l };
  }

  function recap(g) {
    var c = cfg.chambres[chambre], n = compte(), r = $('[data-sj-recap]');
    r.replaceChildren();
    ligne(r, c.label, true);
    ligne(r, (n > 1 ? n + ' people · ' : '') + cfg.dates + ' · ' + cfg.lieu);
    ligne(r, 'Primary: ' + g[0].firstName + ' ' + g[0].lastName + ' · ' + g[0].email);
    $('[data-sj-prix-acompte]').textContent = usd((c.acompte + c.fraisAcompte) * n);
    $('[data-sj-prix-complet]').textContent = usd((c.prix + c.fraisComplet) * n);
  }

  function ouvrir() { if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); } }
  function fermer() { if (paiement) { paiement.destroy(); paiement = null; } if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); bouton.focus(); }

  bouton.addEventListener('click', function () {
    if (bouton.disabled) return;
    resume(); invites(); etape(1); ouvrir();
  });
  $('[data-sj-fermer]').addEventListener('click', fermer);
  dlg.addEventListener('cancel', function (ev) { ev.preventDefault(); fermer(); });

  $$('[data-sj-aller]', dlg).forEach(function (b) {
    b.addEventListener('click', function () {
      var n = Number(b.getAttribute('data-sj-aller'));
      if (n === 3) {
        var r = lire();
        $('#sj-err-2').textContent = r.erreur || '';
        if (r.erreur) return;
        recap(r.invites);
      }
      etape(n);
    });
  });
  $$('input', dlg).forEach(function (i) { i.addEventListener('input', function () { $('#sj-err-2').textContent = ''; }); });
  $('#sj-conditions').addEventListener('change', function () { $('#sj-err-3').textContent = ''; });

  function erreur3(m) { $('#sj-err-3').textContent = m; etape(3); }

  $('[data-sj-payer]').addEventListener('click', function () {
    var b = this;
    if (!$('#sj-conditions').checked) { $('#sj-err-3').textContent = 'Accept the deposit terms to continue.'; $('#sj-conditions').focus(); return; }
    var r = lire(); if (r.erreur) { $('#sj-err-2').textContent = r.erreur; etape(2); return; }
    var c = cfg.chambres[chambre], n = compte();
    var type = ($('input[name="sj-paiement"]:checked') || {}).value || 'deposit';
    $('[data-sj-paie-sous]').textContent = type === 'deposit'
      ? 'Paying ' + usd(c.acompte * n) + ' deposit + ' + usd(c.fraisAcompte * n) + ' processing fee'
      : 'Paying ' + usd(c.prix * n) + ' in full + ' + usd(c.fraisComplet * n) + ' processing fee';
    b.disabled = true; b.textContent = 'Loading…';
    fetch('/.netlify/functions/trip-booking-checkout', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tripId: cfg.trip, roomType: chambre, guestCount: n, guests: r.invites, paymentType: type, needsRoommate: false,
        currency: window.MakenaCurrency ? window.MakenaCurrency.get() : 'USD' })
    }).then(function (rep) {
      return rep.json().catch(function () { throw new Error('Server error (' + rep.status + '). Try again.'); });
    }).then(function (d) {
      b.disabled = false; b.textContent = 'Proceed to payment';
      if (d.error) return erreur3(d.error);
      etape(4); stripe(d.publishableKey, d.clientSecret);
    }).catch(function (e) {
      b.disabled = false; b.textContent = 'Proceed to payment';
      erreur3(e && e.message ? e.message : 'Connection error. Try again.');
    });
  });

  function stripe(cle, secret) {
    var boite = $('[data-sj-stripe]');
    boite.textContent = 'Loading payment form…';
    function monter() {
      if (paiement) { paiement.destroy(); paiement = null; }
      window.Stripe(cle).initEmbeddedCheckout({ clientSecret: secret }).then(function (co) {
        paiement = co; boite.replaceChildren(); co.mount(boite);
      }).catch(function (e) { $('#sj-err-4').textContent = (e && e.message) || 'The payment form did not load. Try again.'; boite.replaceChildren(); });
    }
    if (window.Stripe) return monter();
    var s = document.createElement('script'); s.src = 'https://js.stripe.com/v3/'; s.onload = monter;
    s.onerror = function () { $('#sj-err-4').textContent = 'The payment form did not load. Check your connection and try again.'; };
    document.head.appendChild(s);
  }

  var q = new URLSearchParams(location.search);
  var demande = q.get('room');
  var radio = demande && $('input[name="sj-chambre"][value="' + demande.replace(/[^a-z]/g, '') + '"]');
  if (radio) { radio.checked = true; choisirChambre(radio.value); }
  if (q.get('booking') === 'success' && q.get('ref')) { $('[data-sj-ref]').textContent = q.get('ref'); etape(5); ouvrir(); }
})();
