// Modèle « réservation » : réserver un séjour (acompte ou paiement complet) en quatre étapes.
// Textes, chambres affichées et étapes se modifient dans l'admin ; les prix viennent de lib/trips.js,
// la même source que trip-booking-checkout, pour afficher exactement ce que Stripe facturera.
import trips from '../../trips.js';
import currency from '../../currency.js';
import { echappe as e, lienSur, imageSure } from '../echappe.mjs';
import { PAYS } from './voyage.mjs';

const L = (fr, en) => ({ fr, en });
const T = (cle, fr, en, o = {}) => ({ cle, type: 'texte', libelle: L(fr, en), ...o });
const TL = (cle, fr, en, o = {}) => ({ cle, type: 'texte_long', libelle: L(fr, en), ...o });
const LIEN = (cle, fr, en, o = {}) => ({ cle, type: 'lien', libelle: L(fr, en), ...o });

const SEJOURS = Object.keys(trips.TRIP_CONFIGS);
const CHAMBRES = [...new Set(Object.values(trips.TRIP_CONFIGS).flatMap(t => Object.keys(t.rooms)))];

export const schema = [
  T('slug', 'Code statistiques', 'Analytics code', { requis: true, max: 40 }),
  { cle: 'sejour', type: 'choix', requis: true, valeurs: SEJOURS, libelle: L('Séjour vendu (prix fixés par le paiement)', 'Trip sold (prices set by checkout)'),
    aide: L('Les prix, l’acompte et les frais viennent du paiement : ils ne se changent pas ici.', 'Prices, deposit and fees come from checkout: they cannot be changed here.') },
  T('etiquette', 'Petit texte au-dessus du titre', 'Small line above the title', { requis: true, max: 80 }),
  T('titre', 'Grand titre', 'Main title', { requis: true, max: 40 }),
  T('titre_accent', 'Fin du titre en couleur', 'Coloured end of the title', { max: 30 }),
  TL('accroche', 'Accroche', 'Intro line', { requis: true, max: 300 }),
  { cle: 'photo', type: 'image', requis: true, libelle: L('Photo du haut', 'Top photo') },
  T('photo_alt', 'Description de la photo', 'Photo description', { requis: true, max: 160 }),
  T('lieu', 'Lieu (récapitulatif)', 'Place (summary)', { requis: true, max: 80 }),
  T('dates', 'Dates (récapitulatif)', 'Dates (summary)', { requis: true, max: 60 }),
  { cle: 'age_min', type: 'nombre', requis: true, libelle: L('Âge minimum', 'Minimum age') },
  T('solde_avant', 'Solde à payer avant le', 'Balance due by', { requis: true, max: 40 }),
  { cle: 'retour', type: 'groupe', libelle: L('Lien retour', 'Back link'), champs: [T('texte', 'Texte', 'Text', { requis: true, max: 40 }), LIEN('href', 'Lien', 'Link', { requis: true })] },
  { cle: 'chambres', type: 'liste', requis: true, libelle: L('Chambres proposées', 'Rooms offered'), champs: [
    { cle: 'type', type: 'choix', requis: true, valeurs: CHAMBRES, libelle: L('Chambre (du paiement)', 'Room (from checkout)') },
    T('nom', 'Nom affiché', 'Name shown', { requis: true, max: 60 }),
    TL('inclus', 'Inclus (une ligne par élément)', 'Included (one line per item)', { max: 600 }),
    { cle: 'personnes_max', type: 'nombre', defaut: 2, libelle: L('Personnes par réservation (chambre partagée)', 'People per booking (shared room)') },
    T('aide_nombre', 'Texte sous le choix du nombre', 'Line under the people picker', { max: 120 }),
  ] },
  { cle: 'etapes', type: 'liste', libelle: L('Comment ça se passe', 'What happens next'), champs: [
    T('titre', 'Étape', 'Step', { requis: true, max: 30 }), T('texte', 'Texte', 'Text', { requis: true, max: 120 })] },
  T('mention', 'Mention sous le bouton', 'Line under the button', { max: 120 }),
  TL('conditions', 'Conditions de l’acompte', 'Deposit terms', { requis: true, max: 1500 }),
  T('case', 'Texte de la case à cocher', 'Checkbox text', { requis: true, max: 160 }),
  T('succes_titre', 'Titre après paiement', 'Title after payment', { requis: true, max: 60 }),
  TL('succes_texte', 'Texte après paiement', 'Text after payment', { max: 300 }),
  LIEN('groupe', 'Lien du groupe WhatsApp', 'WhatsApp group link'),
];

const usd = c => '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });
const usd2 = c => '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const href = l => e(lienSur(l) || '#');

/** Chambres affichées avec leurs montants du paiement (centimes USD, frais Stripe compris). */
export function chambres(d) {
  const t = trips.TRIP_CONFIGS[d.sejour];
  if (!t) return [];
  return (d.chambres || []).filter(c => t.rooms[c.type]).map(c => {
    const r = t.rooms[c.type];
    const max = r.guestCount || Math.max(1, Math.min(4, Number(c.personnes_max) || 1));
    return { ...c, label: r.label, prix: r.pricePerPerson, acompte: t.depositPerPerson, solde: r.pricePerPerson - t.depositPerPerson,
      fraisAcompte: currency.processingFee(t.depositPerPerson, 'USD'), fraisComplet: currency.processingFee(r.pricePerPerson, 'USD'),
      fixe: !!r.guestCount, max: r.guestCount || max };
  });
}

function haut(d) {
  return `<section class="fs-hero vo-hero sj-hero" id="top"><div class="fs-hg">
 <div class="fs-ph" style="background-image:url(${e(imageSure(d.photo) || '/images/accueil/boat.webp')})" role="img" aria-label="${e(d.photo_alt)}"><div class="fs-chp"><span class="fs-chip"><span class="fs-dt" aria-hidden="true"></span>${e(d.age_min)}+</span><span class="fs-chip">On sale</span></div></div>
 <div class="fs-ht mk-wrap">
  <p class="mk-mono fs-k">${e(d.etiquette)}</p>
  <h1>${e(d.titre)}${d.titre_accent ? ` <em>${e(d.titre_accent)}</em>` : ''}</h1>
  <p class="fs-accroche">${e(d.accroche)}</p>
  <div class="fs-bt"><a class="mk-btn mk-btn--org" href="#reserver">Choose your room</a>${d.retour && d.retour.href ? `<a class="mk-btn mk-btn--line" href="${href(d.retour.href)}">${e(d.retour.texte)}</a>` : ''}</div>
 </div></div></section>`;
}

function choix(d, ch) {
  const lignes = c => String(c.inclus || '').split('\n').map(x => x.trim()).filter(Boolean);
  const cartes = ch.map(c => `<label class="vo-px sj-ch"><input type="radio" name="sj-chambre" value="${e(c.type)}"><span class="sj-coche" aria-hidden="true"></span>
   <h3>${e(c.nom)}</h3><p class="vo-prix"><b>${usd(c.prix)}</b><small>/ person</small></p>
   <p class="sj-dep">${usd2(c.acompte + c.fraisAcompte)} to reserve · ${usd2(c.solde)} balance</p>
   ${lignes(c).length ? `<ul class="vo-pts">${lignes(c).map(x => `<li>${e(x)}</li>`).join('')}</ul>` : ''}</label>`).join('');
  const partagees = ch.filter(c => !c.fixe);
  const max = Math.max(1, ...partagees.map(c => c.max));
  const nombre = partagees.length ? `<fieldset class="sj-nb" data-sj-nombre hidden><legend>How many people are you booking for?</legend><div class="sj-nbs">${Array.from({ length: max }, (_, i) => i + 1).map(n => `<label><input type="radio" name="sj-nombre" value="${n}"><span><b>${n}</b><small>${n === 1 ? 'just me' : 'people'}</small></span></label>`).join('')}</div>${partagees[0].aide_nombre ? `<p class="vo-note">${e(partagees[0].aide_nombre)}</p>` : ''}</fieldset>` : '';
  return `<section class="vo-tf sj-res" id="reserver"><div class="mk-wrap">
 <h2 class="fs-h2 fs-rv">Choose your <em>room.</em></h2>
 <fieldset class="sj-chs"><legend class="mk-vh">Room</legend><div class="vo-pxs">${cartes}</div></fieldset>
 ${nombre}
 <div class="sj-go"><button class="mk-btn mk-btn--org" type="button" data-sj-reserver disabled>Choose a room first</button>${d.mention ? `<p class="vo-men">${e(d.mention)}</p>` : ''}</div>
 ${d.etapes && d.etapes.length ? `<ol class="sj-etapes">${d.etapes.map((x, i) => `<li><span class="mk-mono">${i + 1}</span><b>${e(x.titre)}</b><p${i === 2 ? ' data-sj-solde' : ''}>${e(x.texte)}</p></li>`).join('')}</ol>` : ''}
</div></section>`;
}

function dialogue(d) {
  const ch = (i, n, lib, type, o = '') => `<div class="vo-ch"><label for="sj-${i}-${n}">${lib}</label><input id="sj-${i}-${n}" data-champ="${n}" type="${type}" ${o}></div>`;
  return `<dialog class="sj-dlg" data-sj-dialogue aria-labelledby="sj-dlg-t">
 <div class="sj-dlg-t"><p class="mk-mono" id="sj-dlg-t">Book your spot</p><ol class="sj-pts" aria-hidden="true"><li></li><li></li><li></li><li></li></ol><button class="sj-x" type="button" data-sj-fermer aria-label="Close">×</button></div>
 <section class="sj-et" data-sj-etape="1"><h3>Confirm your booking</h3><p class="sj-sous">${e(d.lieu)} · ${e(d.dates)} · ${e(d.age_min)}+</p><div class="sj-recap" data-sj-resume></div>
  <div class="sj-nav"><button class="mk-btn mk-btn--org" type="button" data-sj-aller="2">Enter guest details</button></div></section>
 <section class="sj-et" data-sj-etape="2" hidden><h3>Guest details</h3><p class="sj-sous" data-sj-invites-sous></p>
  <template data-sj-invite><fieldset class="sj-inv"><legend></legend>
   <div class="vo-2">${ch('{i}', 'firstName', 'First name', 'text', 'autocomplete="given-name" required')}${ch('{i}', 'lastName', 'Last name (optional)', 'text', 'autocomplete="family-name"')}</div>
   ${ch('{i}', 'email', 'Email', 'email', 'autocomplete="email" inputmode="email" required')}
   <div class="vo-2" data-sj-principal>${ch('{i}', 'phone', 'Phone', 'tel', 'autocomplete="tel" inputmode="tel" required')}<div class="vo-ch"><label for="sj-{i}-country">Country</label><select id="sj-{i}-country" data-champ="country" required><option value="">Select country</option>${PAYS.map(p => `<option>${e(p)}</option>`).join('')}</select></div></div>
  </fieldset></template>
  <div data-sj-invites></div><p class="vo-err" id="sj-err-2" role="alert"></p>
  <div class="sj-nav"><button class="mk-btn mk-btn--line" type="button" data-sj-aller="1">Back</button><button class="mk-btn mk-btn--org" type="button" data-sj-aller="3">Review</button></div></section>
 <section class="sj-et" data-sj-etape="3" hidden><h3>Review and pay</h3><div class="sj-recap" data-sj-recap></div>
  <fieldset class="sj-pay"><legend class="mk-vh">Payment</legend>
   <label><input type="radio" name="sj-paiement" value="deposit" checked><span><b>Deposit only</b><strong data-sj-prix-acompte></strong><small>Pay the balance later</small></span></label>
   <label><input type="radio" name="sj-paiement" value="full"><span><b>Pay in full</b><strong data-sj-prix-complet></strong><small>No balance due</small></span></label></fieldset>
  <div class="sj-cond">${String(d.conditions).split('\n').filter(x => x.trim()).map(x => `<p>${e(x)}</p>`).join('')}</div>
  <label class="sj-case"><input type="checkbox" id="sj-conditions"><span>${e(d.case)}</span></label>
  <p class="vo-err" id="sj-err-3" role="alert"></p>
  <div class="sj-nav"><button class="mk-btn mk-btn--line" type="button" data-sj-aller="2">Back</button><button class="mk-btn mk-btn--org" type="button" data-sj-payer>Proceed to payment</button></div></section>
 <section class="sj-et" data-sj-etape="4" hidden><h3>Secure your spot</h3><p class="sj-sous" data-sj-paie-sous></p><div data-sj-stripe class="sj-stripe"></div><p class="vo-err" id="sj-err-4" role="alert"></p></section>
 <section class="sj-et" data-sj-etape="5" hidden><div class="sj-ok"><h3>${e(d.succes_titre)}</h3><p>Your booking reference is:</p><p class="sj-ref mk-mono" data-sj-ref></p>${d.succes_texte ? `<p>${e(d.succes_texte)}</p>` : ''}${d.groupe ? `<a class="mk-btn mk-btn--org" href="${href(d.groupe)}" target="_blank" rel="noopener">Join the group chat</a>` : ''}</div></section>
</dialog>`;
}

export function rendre(d, ctx) {
  const ch = chambres(d);
  const config = { trip: d.sejour, lieu: d.lieu, dates: d.dates, age: d.age_min, solde: d.solde_avant,
    chambres: Object.fromEntries(ch.map(c => [c.type, { label: c.label, prix: c.prix, acompte: c.acompte, solde: c.solde, fraisAcompte: c.fraisAcompte, fraisComplet: c.fraisComplet, fixe: c.fixe, max: c.max }])) };
  const json = JSON.stringify(config).replace(/</g, '\\u003c').replace(/'/g, '\\u0027');
  const titre = `${d.titre}${d.titre_accent ? ' ' + d.titre_accent : ''}`;
  return {
    titre: `${titre} · ${d.dates} | Makena`,
    description: `${d.accroche}`.slice(0, 300),
    image: imageSure(d.photo), image_alt: d.photo_alt,
    tete: `<link rel="stylesheet" href="/assets/festival/festival.css">\n<link rel="stylesheet" href="/assets/site/evenement.css">\n<link rel="stylesheet" href="/assets/site/voyage.css">\n<link rel="stylesheet" href="/assets/site/sejour.css">\n<script src="/assets/festival/festival.js" defer></script>\n<script src="/assets/site/sejour.js" defer></script>`,
    classe: 'fs ev vo sj',
    corps: `<div data-sejour='${json}'></div>\n${haut(d)}\n${choix(d, ch)}\n${dialogue(d)}`,
    barre: `<div class="mk-sb"><span class="mk-sb-l"><span class="mk-mono">${e(d.dates)}</span><b>${e(titre)}</b></span><a class="mk-btn mk-btn--org" href="#reserver">Book now</a></div>`,
  };
}
