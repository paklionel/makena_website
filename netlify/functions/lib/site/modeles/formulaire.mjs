// Modèle « formulaire » : une page qui fait agir (liste d'invités, candidature ambassadeur).
// Les champs et l'adresse d'envoi dépendent du type et restent ceux des anciennes pages ; tous les textes se changent dans l'admin.
import { echappe as e, lienSur } from '../echappe.mjs';
import { tt, th, compte } from '../textes.mjs';
import { periode } from '../format.mjs';

const L = (fr, en) => ({ fr, en });
const T = (cle, fr, en, o = {}) => ({ cle, type: 'texte', libelle: L(fr, en), ...o });
const TL = (cle, fr, en, o = {}) => ({ cle, type: 'texte_long', libelle: L(fr, en), ...o });
const LIEN = (cle, fr, en, o = {}) => ({ cle, type: 'lien', libelle: L(fr, en), ...o });

export const schema = [
  { cle: 'type', type: 'choix', requis: true, valeurs: ['inscription', 'ambassadeur'], libelle: L('Formulaire', 'Form'), aide: L('Inscription : liste d’invités. Ambassadeur : candidature.', 'Sign-up: guest list. Ambassador: application.') },
  T('slug', 'Code statistiques', 'Analytics code', { max: 40 }),
  T('etiquette', 'Petit texte au-dessus du titre', 'Small line above the title', { max: 60 }),
  T('titre', 'Grand titre', 'Main title', { requis: true, max: 80 }),
  TL('intro', 'Introduction', 'Intro', { max: 500 }),
  T('ancre', 'Bouton vers le formulaire', 'Button to the form', { max: 40 }),
  { cle: 'points', type: 'liste', libelle: L('Avantages', 'Perks'), champs: [T('texte', 'Avantage', 'Perk', { requis: true, max: 140 })] },
  T('niveaux_titre', 'Titre des niveaux', 'Tiers title', { max: 80 }),
  TL('niveaux_texte', 'Texte des niveaux', 'Tiers text', { max: 400 }),
  { cle: 'niveaux', type: 'liste', libelle: L('Niveaux', 'Tiers'), champs: [
    T('badge', 'Badge', 'Badge', { max: 30 }), T('nom', 'Nom', 'Name', { requis: true, max: 40 }), T('sous_titre', 'Sous-titre', 'Subtitle', { max: 80 }),
    TL('avantages', 'Avantages (un par ligne)', 'Perks (one per line)', { requis: true, max: 1200 }), { cle: 'vedette', type: 'booleen', libelle: L('Mis en avant', 'Highlighted') }] },
  T('etapes_titre', 'Titre des étapes', 'Steps title', { max: 80 }),
  { cle: 'etapes', type: 'liste', libelle: L('Étapes', 'Steps'), champs: [T('titre', 'Titre', 'Title', { requis: true, max: 40 }), TL('texte', 'Texte', 'Text', { requis: true, max: 400 })] },
  { cle: 'cible', type: 'groupe', libelle: L('Prochain événement (compte à rebours)', 'Next event (countdown)'), champs: [
    T('titre', 'Nom', 'Name', { max: 60 }), { cle: 'debut', type: 'date', libelle: L('Premier jour', 'First day') },
    { cle: 'fin', type: 'date', libelle: L('Dernier jour', 'Last day') }, LIEN('lien', 'Page', 'Page'), T('bouton', 'Bouton', 'Button', { max: 40 })] },
  { cle: 'form', type: 'groupe', requis: true, libelle: L('Formulaire', 'Form'), champs: [
    T('titre', 'Titre', 'Title', { requis: true, max: 80 }), TL('texte', 'Texte', 'Text', { max: 300 }), T('bouton', 'Bouton', 'Button', { requis: true, max: 40 }),
    TL('note', 'Petite note', 'Small note', { max: 300 }), T('succes_titre', 'Titre après envoi', 'Title after sending', { requis: true, max: 80 }),
    TL('succes_texte', 'Texte après envoi', 'Text after sending', { max: 400 })] },
  { cle: 'faq', type: 'liste', libelle: L('Questions', 'Questions'), champs: [T('q', 'Question', 'Question', { requis: true }), TL('r', 'Réponse', 'Answer', { requis: true })] },
];

const href = l => e(lienSur(l) || '#');
const INDICATIFS = () => [['+33', '🇫🇷 +33'], ['+351', '🇵🇹 +351'], ['+1', '🇺🇸 +1'], ['+44', '🇬🇧 +44'], ['+49', '🇩🇪 +49'], ['+34', '🇪🇸 +34'], ['+39', '🇮🇹 +39'], ['+32', '🇧🇪 +32'], ['+41', '🇨🇭 +41'], ['+31', '🇳🇱 +31'], ['other', '🌍 ' + tt('formulaires.indicatif_autre')]];
const CONNU = () => [['', tt('formulaires.choisir')], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['friend', tt('formulaires.connu_ami')], ['attended', tt('formulaires.connu_venu')], ['flyer', tt('formulaires.connu_flyer')], ['other', tt('formulaires.connu_autre')]];

const err = n => `<p class="vo-err" id="${n}-err" aria-live="polite"></p>`;
const champ = (n, lib, type, o = '') => `<div class="vo-ch"><label for="${n}">${lib}</label><input id="${n}" name="${n}" type="${type}" ${o} aria-describedby="${n}-err">${err(n)}</div>`;
const choix = (n, lib, opts) => `<div class="vo-ch"><label for="${n}">${lib}</label><select id="${n}" name="${n}" aria-describedby="${n}-err">${opts.map(([v, t]) => `<option value="${v}">${e(t)}</option>`).join('')}</select>${err(n)}</div>`;

const CHAMPS = {
  inscription: () => `<div class="vo-2">${champ('firstName', th('formulaires.prenom'), 'text', 'autocomplete="given-name" required')}${champ('lastName', th('formulaires.nom'), 'text', 'autocomplete="family-name" required')}</div>
  ${champ('email', th('formulaires.email'), 'email', 'autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" required')}
  <div class="vo-ch"><label for="phone">${th('formulaires.telephone')}</label><div class="fo-tel"><select id="countryCode" name="countryCode" aria-label="${e(tt('formulaires.indicatif'))}">${INDICATIFS().map(([v, t]) => `<option value="${v}">${e(t)}</option>`).join('')}</select><input id="customCountryCode" name="customCountryCode" type="text" inputmode="tel" placeholder="+212" aria-label="${e(tt('formulaires.indicatif_saisie'))}" aria-describedby="customCountryCode-err" hidden><input id="phone" name="phone" type="tel" autocomplete="tel-national" inputmode="tel" required aria-describedby="phone-err"></div>${err('customCountryCode')}${err('phone')}</div>`,
  ambassadeur: () => `<div class="vo-2">${champ('firstName', th('formulaires.prenom'), 'text', 'autocomplete="given-name" required')}${champ('lastName', th('formulaires.nom'), 'text', 'autocomplete="family-name" required')}</div>
  ${champ('email', th('formulaires.email'), 'email', 'autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" required')}
  <div class="vo-2">${champ('instagram', th('formulaires.instagram'), 'text', `autocapitalize="none" spellcheck="false" autocomplete="off" placeholder="${e(tt('formulaires.instagram_exemple'))}"`)}${champ('city', th('formulaires.ville'), 'text', 'autocomplete="address-level2" required')}</div>
  ${choix('howHeard', th('formulaires.connu'), CONNU())}
  <div class="vo-ch"><label for="why">${th('formulaires.pourquoi')}</label><textarea id="why" name="why" rows="4" required aria-describedby="why-hint why-err"></textarea><p class="fo-aide" id="why-hint">${th('formulaires.pourquoi_aide')}</p>${err('why')}</div>`,
};

function cible(d) {
  const c = d.cible;
  if (!c || !c.debut || !c.titre) return '';
  return `<aside class="gd-next fo-next" aria-label="${e(tt('formulaires.prochain_evenement'))}"><p class="mk-mono">${th('partage.prochain', { title: c.titre })}</p><p class="gd-dates">${e(periode(c.debut, c.fin))}</p>
  <div class="fs-cd" data-cible="${e(c.debut)}T00:00:00" aria-hidden="true" hidden>${compte()}</div>
  ${c.lien && c.bouton ? `<a class="mk-btn mk-btn--line" href="${href(c.lien)}">${e(c.bouton)}</a>` : ''}</aside>`;
}

function formulaire(d) {
  const f = d.form;
  return `<div class="vo-carte fo-carte" id="apply"><h2 class="fo-h2">${e(f.titre)}</h2>${f.texte ? `<p class="fo-t">${e(f.texte)}</p>` : ''}
 <form data-formulaire="${e(d.type)}" data-s="${e(d.slug || d.type)}" novalidate>
  ${CHAMPS[d.type]()}
  <button class="mk-btn mk-btn--org vo-envoi" type="submit">${e(f.bouton)}</button>
  <p class="vo-err" data-formulaire-err aria-live="polite"></p>
  ${f.note ? `<p class="vo-note">${e(f.note)}</p>` : ''}
 </form>
 <div class="vo-ok-box" data-formulaire-ok hidden tabindex="-1"><h3>${e(f.succes_titre)}</h3>${f.succes_texte ? `<p>${e(f.succes_texte)}</p>` : ''}<a class="mk-btn mk-btn--line" href="/#events">${th('formulaires.voir_evenements')}</a></div>
</div>`;
}

const niveaux = d => (d.niveaux.length ? `<section class="fo-s" id="tiers">${d.niveaux_titre ? `<h2 class="fs-h2 fs-rv">${e(d.niveaux_titre)}</h2>` : ''}${d.niveaux_texte ? `<p class="vo-intro">${e(d.niveaux_texte)}</p>` : ''}
 <ul class="fo-nv">${d.niveaux.map(n => `<li class="fo-n${n.vedette ? ' is-top' : ''}">${n.badge ? `<span class="mk-mono">${e(n.badge)}</span>` : ''}<b>${e(n.nom)}</b>${n.sous_titre ? `<span class="fo-st">${e(n.sous_titre)}</span>` : ''}<ul>${String(n.avantages).split('\n').map(x => x.trim()).filter(Boolean).map(x => `<li>${e(x)}</li>`).join('')}</ul></li>`).join('')}</ul></section>` : '');

const etapes = d => (d.etapes.length ? `<section class="fo-s" id="how-it-works">${d.etapes_titre ? `<h2 class="fs-h2 fs-rv">${e(d.etapes_titre)}</h2>` : ''}<ol class="fo-et">${d.etapes.map((s, i) => `<li><span class="mk-mono">0${i + 1}</span><b>${e(s.titre)}</b><p>${e(s.texte)}</p></li>`).join('')}</ol></section>` : '');

const faq = d => (d.faq.length ? `<section class="fs-fq gd-s" id="faq"><div class="mk-wrap"><h2 class="fs-h2 fs-rv">${th('partage.reponses')}</h2><div class="fs-acc">${d.faq.map(q => `<details><summary>${e(q.q)}</summary><p>${e(q.r)}</p></details>`).join('')}</div></div></section>` : '');

export function rendre(d, ctx) {
  const haut = `${d.etiquette ? `<p class="mk-mono fs-k">${e(d.etiquette)}</p>` : ''}<h1 class="gd-h1 fo-h1">${e(d.titre)}</h1>${d.intro ? `<p class="vo-intro">${e(d.intro)}</p>` : ''}`
    + (d.ancre ? `<p class="fo-anc"><a class="mk-btn mk-btn--org" href="#apply">${e(d.ancre)}</a></p>` : '')
    + (d.points.length ? `<ul class="vo-ok fo-pts">${d.points.map(p => `<li>${e(p.texte)}</li>`).join('')}</ul>` : '');
  const ld = d.faq.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: d.faq.map(q => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.r } })) } : null;
  return {
    titre: `${d.titre} | ${ctx.marque.nom}`,
    description: (d.intro || d.titre).slice(0, 300),
    ld,
    tete: '<link rel="stylesheet" href="/assets/festival/festival.css"><link rel="stylesheet" href="/assets/site/voyage.css"><link rel="stylesheet" href="/assets/site/guide.css"><link rel="stylesheet" href="/assets/site/formulaire.css"><script src="/assets/festival/festival.js" defer></script><script src="/assets/site/formulaire.js" defer></script>',
    classe: `fs vo gd fo fo--${d.type}`,
    corps: `<section class="fo-top"><div class="mk-wrap fo-g">
 <div class="fo-main">${haut}${cible(d)}${niveaux(d)}${etapes(d)}</div>
 <div class="fo-side">${formulaire(d)}</div>
</div></section>
${faq(d)}`,
  };
}
