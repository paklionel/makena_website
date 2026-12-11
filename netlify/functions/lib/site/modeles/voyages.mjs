// Modèle « voyages » : la page /trips — les voyages de groupe, après un rappel des événements (le cœur de Makena).
import { echappe as e, lienSur, imageSure } from '../echappe.mjs';
import { tt, th } from '../textes.mjs';
import { periode } from '../format.mjs';

const L = (fr, en) => ({ fr, en });
const T = (cle, fr, en, o = {}) => ({ cle, type: 'texte', libelle: L(fr, en), ...o });
const TL = (cle, fr, en, o = {}) => ({ cle, type: 'texte_long', libelle: L(fr, en), ...o });
const LIEN = (cle, fr, en, o = {}) => ({ cle, type: 'lien', libelle: L(fr, en), ...o });

const VOYAGE = [
  T('titre', 'Titre', 'Title', { requis: true, max: 60 }), T('lieu', 'Lieu', 'Place', { requis: true, max: 60 }),
  { cle: 'debut', type: 'date', libelle: L('Premier jour', 'First day'), requis: true }, { cle: 'fin', type: 'date', libelle: L('Dernier jour', 'Last day'), requis: true },
  { cle: 'statut', type: 'choix', libelle: L('Statut', 'Status'), requis: true, valeurs: ['interet', 'en_vente', 'complet', 'passe'] },
  { cle: 'age_min', type: 'nombre', libelle: L('Âge minimum', 'Minimum age'), requis: true },
  T('prix_des', 'Prix « à partir de »', '“From” price', { max: 20 }), TL('texte', 'Texte', 'Text', { requis: true, max: 240 }),
  { cle: 'photo', type: 'image', libelle: L('Photo', 'Photo'), requis: true }, T('photo_alt', 'Description de la photo', 'Photo description', { requis: true }),
  LIEN('lien', 'Page du voyage', 'Trip page', { requis: true }),
];

export const schema = [
  { cle: 'titre', type: 'groupe', requis: true, libelle: L('Grand titre', 'Main title'), champs: [T('debut', 'Début', 'Start', { requis: true }), T('accent', 'Mot en couleur', 'Coloured word')] },
  TL('intro', 'Introduction', 'Intro', { requis: true, max: 300 }),
  { cle: 'evenements', type: 'groupe', requis: true, libelle: L('Rappel des événements (avant les voyages)', 'Events reminder (before the trips)'), champs: [
    T('texte', 'Texte', 'Text', { requis: true, max: 160 }), T('bouton', 'Bouton', 'Button', { requis: true, max: 40 }), LIEN('lien', 'Lien', 'Link', { requis: true, defaut: '/#events' })] },
  { cle: 'voyages', type: 'liste', libelle: L('Voyages', 'Trips'), champs: VOYAGE },
];

const img = p => e(imageSure(p) || '/images/accueil/boat.webp');
const href = l => e(lienSur(l) || '#');
const STATUT = { interet: 'voyage.interet_statut', en_vente: 'partage.en_vente', complet: 'partage.complet', passe: 'voyage.fini_statut' };
const BOUTON = { interet: 'voyage.rejoindre', en_vente: 'partage.reserver', complet: 'voyage.voir', passe: 'voyage.recap' };

function carte(v) {
  return `<li><a class="vs-c${v.statut === 'passe' ? ' is-passe' : ''}" href="${href(v.lien)}"><span class="vs-ph" style="background-image:url(${img(v.photo)})" role="img" aria-label="${e(v.photo_alt)}"><span class="fs-chip">${th(STATUT[v.statut])} · ${e(v.age_min)}+</span></span>`
    + `<span class="vs-b"><span class="mk-mono">${e(periode(v.debut, v.fin))} · ${e(v.lieu)}</span><b>${e(v.titre)}</b><span class="vs-t">${e(v.texte)}</span>`
    + `<span class="vs-f">${v.prix_des ? `<span>${th('voyage.des')} <b>${e(v.prix_des)}</b></span>` : '<span></span>'}<span class="vs-go">${th(BOUTON[v.statut])} →</span></span></span></a></li>`;
}

export function rendre(d, ctx) {
  const tri = (a, b) => a.debut.localeCompare(b.debut);
  const avenir = d.voyages.filter(v => v.statut !== 'passe').sort(tri), passes = d.voyages.filter(v => v.statut === 'passe').sort((a, b) => -tri(a, b));
  const titre = `${e(d.titre.debut)}${d.titre.accent ? ` <em>${e(d.titre.accent)}</em>` : ''}`;
  return {
    titre: `${tt('voyage.liste')} | ${ctx.marque.nom}`,
    description: d.intro,
    image: imageSure(avenir[0] && avenir[0].photo),
    classe: 'fs vs',
    tete: '<link rel="stylesheet" href="/assets/festival/festival.css">\n<link rel="stylesheet" href="/assets/site/voyage.css">\n<script src="/assets/festival/festival.js" defer></script>',
    corps: `<section class="vs-top"><div class="mk-wrap">
 <p class="vs-ev"><span>${e(d.evenements.texte)}</span><a class="mk-btn mk-btn--line" href="${href(d.evenements.lien)}">${e(d.evenements.bouton)} →</a></p>
 <h1 class="vs-h1">${titre}</h1>
 <p class="vo-intro">${e(d.intro)}</p>
 <ul class="vs-grille">${avenir.map(carte).join('')}</ul>
</div></section>${passes.length ? `\n<section class="vs-pa"><div class="mk-wrap"><h2 class="fs-h2 fs-rv">${th('voyage.passes')}</h2><ul class="vs-grille">${passes.map(carte).join('')}</ul></div></section>` : ''}`,
    barre: avenir[0] ? `<div class="mk-sb"><span class="mk-sb-l"><span class="mk-mono">${e(periode(avenir[0].debut, avenir[0].fin))}</span><b>${e(avenir[0].titre)}</b></span><a class="mk-btn mk-btn--org" href="${href(avenir[0].lien)}">${th(BOUTON[avenir[0].statut])}</a></div>` : '',
  };
}
