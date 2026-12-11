// Trouve la page d'un chemin et son contenu : brouillon (aperçu) → publié (app_settings) → défaut du dépôt.
import { INDEX, DEFAUTS } from './defauts.gen.mjs';
import { MODELES } from './modeles/index.mjs';
import { completer } from './champs.mjs';
import { periodeCourte } from './format.mjs';

export const BASE = 'https://makenaevents.com';
export const cle = { index: 'site:index', page: (l, id) => `site:page:${l}:${id}`, brouillon: (l, id) => `site:brouillon:${l}:${id}`, historique: (l, id) => `site:historique:${l}:${id}` };

async function lireJson(lireReglage, k) {
  try {
    const v = await lireReglage(k);
    return v == null ? null : JSON.parse(v);
  } catch {
    return null; // base en panne ou valeur illisible : on se rabat sur la suite
  }
}

export function normaliser(chemin) {
  let c = String(chemin || '/').split(/[?#]/)[0].replace(/\/{2,}/g, '/');
  if (c.endsWith('.html')) c = c.slice(0, -5);
  if (c.endsWith('/index')) c = c.slice(0, -5);
  if (c.length > 1 && c.endsWith('/')) c = c.slice(0, -1);
  return c || '/';
}

export async function lireIndex(lireReglage) {
  const i = await lireJson(lireReglage, cle.index);
  return Array.isArray(i) && i.every(p => p && p.id && p.modele && p.chemin) ? i : INDEX;
}

/** { page, contenu } ou null. `id` permet de charger une page sans passer par son chemin (404, admin). */
export async function chargerPage({ chemin, id, langue = 'en', apercu = false, lireReglage }) {
  const index = await lireIndex(lireReglage);
  const c = chemin && normaliser(chemin);
  const page = index.find(p => (id ? p.id === id : p.chemin === c) && (p.statut === 'publie' || (apercu && p.statut !== 'archive')));
  if (!page || !MODELES[page.modele]) return null;
  const langues = langue === 'en' ? ['en'] : [langue, 'en'];
  let contenu = null;
  for (const l of langues) {
    if (apercu) contenu = await lireJson(lireReglage, cle.brouillon(l, page.id));
    contenu = contenu || await lireJson(lireReglage, cle.page(l, page.id));
    if (contenu) break;
  }
  contenu = contenu || DEFAUTS[page.id];
  if (!contenu || typeof contenu !== 'object') return null;
  const complet = completer(MODELES[page.modele].schema, contenu);
  if (page.modele === 'accueil') return { page, contenu: await chiffresAuto(await datesLiees(complet, index, lireReglage), index, lireReglage) };
  if (page.modele === 'guide') return { page, contenu: await festivalLie(complet, lireReglage) };
  return { page, contenu: complet };
}

/** Guide « Plan your week » avec un type de soirées : il reprend les soirées de la destination de son compte à rebours
 *  (une seule saisie des soirées et des billets). Page illisible ou autre modèle : le guide reste sans soirées. */
async function festivalLie(contenu, lireReglage) {
  const lien = normaliser(String(contenu?.cible?.lien || '').replace(SITE, '/'));
  if (!contenu.filtre || !lien.startsWith('/')) return contenu;
  const r = await chargerPage({ chemin: lien, lireReglage }).catch(() => null);
  return r && r.page.modele === 'festival' ? { ...contenu, _festival: { ...r.contenu, page_lien: lien } } : contenu;
}

/** Une seule saisie des dates : une carte de l'accueil dont le bouton mène à une page destination ou voyage
 *  publiée reprend les dates de cette page (une page illisible laisse les dates de l'accueil). */
/** Adresse complète du site (avec ou sans www) ramenée à son chemin. */
const SITE = /^https?:\/\/(www\.)?makenaevents\.com(\/|$)/i;

async function datesLiees(contenu, index, lireReglage) {
  const liees = index.filter(p => (p.modele === 'festival' || p.modele === 'voyage') && p.statut === 'publie');
  const dates = new Map((await Promise.all(liees.map(async p => {
    const r = await chargerPage({ id: p.id, lireReglage }).catch(() => null);
    const d = r?.contenu;
    return d && /^\d{4}-\d{2}-\d{2}$/.test(d.debut || '') ? [p.chemin, d] : null;
  }))).filter(Boolean));
  if (!dates.size) return contenu;
  const relier = l => (Array.isArray(l) ? l.map(e => { const d = dates.get(normaliser(String(e?.bouton?.href || '').replace(SITE, '/'))); return d ? { ...e, debut: d.debut, fin: d.fin || null, ...venteLiee(e, d) } : e; }) : l);
  return { ...contenu, evenements: relier(contenu.evenements), voyages: relier(contenu.voyages) };
}

/** Vente d'une carte de l'accueil liée à une page : statut de la page (en vente dès sa date d'ouverture atteinte)
 *  et date d'ouverture de la page, sauf si la carte a la sienne. */
export function venteLiee(carte, page, auj = new Date().toISOString().slice(0, 10)) {
  const o = /^\d{4}-\d{2}-\d{2}$/.test(page.ouverture || '') ? page.ouverture : '';
  const statut_lie = page.statut === 'annonce' && o && o <= auj ? 'en_vente' : page.statut || '';
  return o && !carte.ouverture ? { statut_lie, ouverture: o } : { statut_lie };
}

/** Chiffres clés de l'accueil marqués « auto » : comptés depuis les pages publiées (une page illisible est ignorée). */
async function chiffresAuto(contenu, index, lireReglage) {
  const r = contenu.records;
  if (!r || !['evenements', 'destinations', 'voyages'].some(k => r[k] && r[k].auto)) return contenu;
  const publiees = m => index.filter(p => p.modele === m && p.statut === 'publie');
  const lire = async m => (await Promise.all(publiees(m).map(p => chargerPage({ id: p.id, lireReglage }).catch(() => null)))).filter(Boolean).map(x => x.contenu);
  const out = { ...r };
  if (r.evenements?.auto) out.evenements = { ...r.evenements, nombre: publiees('evenement').length };
  if (r.destinations?.auto) {
    const villes = [], vu = new Set(), cle = v => String(v || '').toLowerCase().replace(/^washington\s+/, '').trim();
    const ajouter = (affiche, ...alias) => { if (!affiche || alias.concat(affiche).some(a => vu.has(cle(a)))) return; alias.concat(affiche).forEach(a => vu.add(cle(a))); villes.push(affiche); };
    (contenu.evenements || []).forEach(e => ajouter(e.court || e.ville, e.ville));
    (await lire('festival')).forEach(d => ajouter(d.ville));
    out.destinations = { ...r.destinations, nombre: villes.length, lieux: villes.map(texte => ({ texte })) }; /* la liste suit les villes comptées */
  }
  if (r.voyages?.auto) {
    const voyages = await lire('voyage');
    const pays = [...new Set(voyages.map(d => d.pays).filter(Boolean))];
    out.voyages = { ...r.voyages, nombre: publiees('voyage').length, lieux: r.voyages.lieux?.length ? r.voyages.lieux : pays.map(texte => ({ texte })) };
  }
  return { ...contenu, records: out };
}

/** Destinations publiées (modèle festival) : ville, dates courtes, photo, lien ; prochaines d'abord, passées ensuite. */
export async function chargerDestinations(lireReglage, { maintenant = new Date() } = {}) {
  const auj = maintenant.toISOString().slice(0, 10);
  const pages = (await lireIndex(lireReglage)).filter(p => p.modele === 'festival' && p.statut === 'publie');
  const liste = (await Promise.all(pages.map(p => chargerPage({ id: p.id, lireReglage }).catch(() => null)))).filter(Boolean)
    .filter(({ contenu: d }) => d.ville && /^\d{4}-\d{2}-\d{2}$/.test(d.debut || ''))
    .map(({ page, contenu: d }) => ({ texte: d.ville, info: periodeCourte(d.debut, d.fin), href: page.chemin, image: d.photo_haut || '', debut: d.debut, passe: (d.fin || d.debut) < auj }));
  const prochaines = liste.filter(x => !x.passe).sort((a, b) => a.debut.localeCompare(b.debut));
  const passees = liste.filter(x => x.passe).sort((a, b) => b.debut.localeCompare(a.debut));
  return [...prochaines, ...passees].map(({ texte, info, href, image }) => ({ texte, info, href, image }));
}

/** Voyages de la page Trips pour le menu : titre, dates courtes, photo, lien ; à venir d'abord, passés ensuite. */
export async function chargerVoyagesMenu(lireReglage, { maintenant = new Date() } = {}) {
  const auj = maintenant.toISOString().slice(0, 10);
  const p = (await lireIndex(lireReglage)).find(x => x.modele === 'voyages' && x.statut === 'publie');
  const r = p && await chargerPage({ id: p.id, lireReglage }).catch(() => null);
  const liste = ((r && r.contenu.voyages) || []).filter(v => v.titre && v.lien && /^\d{4}-\d{2}-\d{2}$/.test(v.debut || ''))
    .map(v => ({ texte: v.titre, info: periodeCourte(v.debut, v.fin), href: v.lien, image: v.photo || '', debut: v.debut, passe: (v.fin || v.debut) < auj }));
  const prochains = liste.filter(x => !x.passe).sort((a, b) => a.debut.localeCompare(b.debut));
  const passes = liste.filter(x => x.passe).sort((a, b) => b.debut.localeCompare(a.debut));
  return [...prochains, ...passes].map(({ texte, info, href, image }) => ({ texte, info, href, image }));
}

/** Contenu commun (en-tête, menu, pied) : publié, sinon celui du dépôt ; toujours complété.
 *  Un élément du menu marqué « auto » reçoit les destinations publiées avant ses sous-liens saisis à la main. */
export async function chargerCommun(lireReglage, langue = 'en', { maintenant, apercu = false } = {}) {
  let c = null;
  for (const l of langue === 'en' ? ['en'] : [langue, 'en']) {
    if (apercu) c = await lireJson(lireReglage, cle.brouillon(l, 'commun')); /* aperçu : le brouillon d'abord */
    c = c || await lireJson(lireReglage, cle.page(l, 'commun'));
    if (c) break;
  }
  const commun = completer(MODELES.commun.schema, c && typeof c === 'object' ? c : DEFAUTS.commun);
  if (!commun.menu.some(m => m.auto || m.voyages_auto)) return commun;
  const [dest, voy] = await Promise.all([
    commun.menu.some(m => m.auto) ? chargerDestinations(lireReglage, { maintenant }) : [],
    commun.menu.some(m => m.voyages_auto) ? chargerVoyagesMenu(lireReglage, { maintenant }) : []]);
  const ajout = (m, auto) => { const vus = new Set(auto.map(d => d.href)); return { ...m, sous: [...auto, ...(m.sous || []).filter(s => !vus.has(s.href))] }; };
  return { ...commun, menu: commun.menu.map(m => (m.auto ? ajout(m, dest) : m.voyages_auto ? ajout(m, voy) : m)) };
}

/** Nouvelle adresse d'une ancienne (champ `anciens` de l'index), sinon null. */
export async function ancienneAdresse(chemin, lireReglage) {
  const c = normaliser(chemin);
  const p = (await lireIndex(lireReglage)).find(x => x.statut === 'publie' && Array.isArray(x.anciens) && x.anciens.some(a => normaliser(a) === c));
  return p ? p.chemin : null;
}
