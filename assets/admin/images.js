// Sélecteur d'images de l'admin : images du site et images envoyées, recherche, envoi converti en WebP 1600 px.
// choisirImage() ouvre le panneau et rend { url, description } ou null si on ferme sans choisir.
import { remplir, bloquerFond } from './dom.js';
import { t } from './i18n.js';

const API = '/.netlify/functions/admin-images';
const MAX_OCTETS = 8 * 1024 * 1024;
const COTE_MAX = 1600;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
let imagesSite = null; // liste mise en cache après la première ouverture

function el(tag, attrs = {}, ...enfants) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'texte') e.textContent = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  for (const x of enfants.flat()) if (x != null && x !== false) e.append(x);
  return e;
}
export const srcImage = v => (!v ? '' : /^https?:\/\//.test(v) ? v : '/' + String(v).replace(/^\//, ''));
const jeton = () => { try { return localStorage.getItem('makena_admin_token'); } catch { return null; } };

/** Réduit l'image à 1600 px au plus et la convertit en WebP (PNG si le navigateur ne sait pas faire de WebP). */
async function enWebp(fichier) {
  const bmp = await createImageBitmap(fichier);
  const k = Math.min(1, COTE_MAX / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  return new Promise((ok, ko) => c.toBlob(b => (b ? ok(b) : ko(new Error('conversion'))), 'image/webp', 0.82));
}

async function charger() {
  const [site, envois] = await Promise.all([
    imagesSite ? Promise.resolve(imagesSite) : fetch('/assets/admin/images-site.json').then(r => r.json()).catch(() => []),
    fetch(API + '?action=liste', { headers: { Authorization: `Bearer ${jeton()}` } }).then(async r => (r.ok ? r.json() : { erreur: true })).catch(() => ({ erreur: true })),
  ]);
  imagesSite = site;
  return { site, envois };
}

export function choisirImage() {
  return new Promise(resoudre => {
    const panneau = document.getElementById('ad-images');
    const retour = document.activeElement;
    let fini = false;
    const fermer = resultat => {
      if (fini) return; fini = true;
      panneau.hidden = true; panneau.replaceChildren();
      bloquerFond(false);
      document.removeEventListener('keydown', echap, true);
      retour?.focus();
      resoudre(resultat);
    };
    const echap = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); fermer(null); } };

    const errFichier = el('p', { class: 'ad-err', id: 'err-ad-img-fichier', role: 'alert' });
    const errDesc = el('p', { class: 'ad-err', id: 'err-ad-img-desc' });
    const fichier = el('input', { id: 'ad-img-fichier', type: 'file', accept: TYPES.join(','), 'aria-describedby': 'aide-ad-img-fichier err-ad-img-fichier' });
    const desc = el('input', { id: 'ad-img-desc', maxlength: 140, required: true, 'aria-describedby': 'aide-ad-img-desc err-ad-img-desc' });
    const envoyer = el('button', { type: 'submit', class: 'ad-bt ad-bt--principal', 'data-image-envoyer': true, texte: t('img_envoyer') });
    const note = el('p', { class: 'ad-note', role: 'status' });
    const verifierFichier = () => {
      const f = fichier.files[0];
      const e = !f ? t('img_fichier_requis') : !TYPES.includes(f.type) ? t('img_type') : f.size > MAX_OCTETS ? t('img_lourd') : '';
      errFichier.textContent = e;
      return !e;
    };
    const verifierDesc = () => { const e = desc.value.trim() ? '' : t('msg.requis'); errDesc.textContent = e; if (e) desc.setAttribute('aria-invalid', 'true'); else desc.removeAttribute('aria-invalid'); return !e; };
    fichier.addEventListener('change', verifierFichier);
    desc.addEventListener('blur', verifierDesc);
    desc.addEventListener('input', () => { errDesc.textContent = ''; desc.removeAttribute('aria-invalid'); });

    const formEnvoi = el('form', { class: 'ad-img-envoi', novalidate: true },
      el('h3', { texte: t('img_envoi_titre') }),
      el('div', { class: 'ad-champ' }, el('label', { for: 'ad-img-fichier', texte: t('img_fichier') }), el('p', { class: 'ad-aide', id: 'aide-ad-img-fichier', texte: t('img_fichier_aide') }), fichier, errFichier),
      el('div', { class: 'ad-champ' }, el('label', { for: 'ad-img-desc' }, t('img_desc'), el('span', { class: 'ad-req', 'aria-hidden': 'true', texte: ' *' })), el('p', { class: 'ad-aide', id: 'aide-ad-img-desc', texte: t('img_desc_aide') }), desc, errDesc),
      note, envoyer);
    formEnvoi.addEventListener('submit', async ev => {
      ev.preventDefault();
      const a = verifierFichier(), b = verifierDesc();
      if (!a || !b) { (a ? desc : fichier).focus(); return; }
      envoyer.disabled = true; note.textContent = t('img_en_cours');
      try {
        const blob = await enWebp(fichier.files[0]);
        if (blob.size > MAX_OCTETS) { errFichier.textContent = t('img_lourd'); return; }
        const r = await fetch(API, { method: 'POST', body: blob, headers: { Authorization: `Bearer ${jeton()}`, 'Content-Type': blob.type, 'X-Nom': encodeURIComponent(desc.value.trim()) } });
        const d = await r.json().catch(() => ({}));
        /* session expirée : la fenêtre se ferme, l'admin garde la saisie de la page et demande de se reconnecter */
        if (r.status === 401) { fermer(null); window.dispatchEvent(new Event('ad:session-expiree')); return; }
        if (!r.ok) { note.textContent = d.erreur === 'espace' ? t('img_espace') : r.status === 413 ? t('img_lourd') : r.status === 415 ? t('img_type') : t('err_base'); return; }
        fermer({ url: d.url, description: desc.value.trim() });
      } catch { note.textContent = t('img_conversion'); } finally { if (!fini) envoyer.disabled = false; }
    });

    const cherche = el('input', { id: 'ad-img-cherche', type: 'search', autocomplete: 'off', placeholder: t('img_cherche_aide') });
    const grilles = el('div', { class: 'ad-img-grilles', 'aria-busy': 'true' }, el('p', { class: 'ad-sous', texte: t('chargement') }));
    remplir(panneau, 
      el('div', { class: 'ad-panneau-tete' }, el('h2', { id: 'ad-images-t', texte: t('img_titre') }), el('button', { type: 'button', class: 'ad-bt', 'data-images-fermer': true, texte: t('fermer_panneau'), onclick: () => fermer(null) })),
      el('div', { class: 'ad-panneau-corps' }, formEnvoi,
        el('div', { class: 'ad-img-choix' }, el('div', { class: 'ad-champ' }, el('label', { for: 'ad-img-cherche', texte: t('img_cherche') }), cherche), grilles)));
    panneau.hidden = false;
    bloquerFond(true);
    document.addEventListener('keydown', echap, true);
    panneau.querySelector('[data-images-fermer]').focus();

    charger().then(({ site, envois }) => {
      if (fini) return;
      if (envois.erreur) { note.textContent = t('img_base'); envoyer.disabled = true; } else if (!envois.espace) { note.textContent = t('img_espace'); envoyer.disabled = true; }
      const tuile = (url, nom) => el('li', {}, el('button', { type: 'button', class: 'ad-img', 'data-image': url, 'data-nom': nom.toLowerCase(), onclick: () => fermer({ url, description: '' }) },
        el('img', { src: srcImage(url), alt: '', loading: 'lazy', decoding: 'async' }), el('span', { texte: nom })));
      const groupe = (titre, liste) => (liste.length ? el('section', {}, el('h3', { texte: `${titre} (${liste.length})` }), el('ul', { class: 'ad-img-grille' }, liste)) : null);
      const envoyees = (envois.images || []).map(i => tuile(i.url, i.nom));
      const duSite = site.map(u => tuile(u, u.replace(/^images\//, '')));
      remplir(grilles, ...[groupe(t('img_envoyees'), envoyees), groupe(t('img_site'), duSite)].filter(Boolean));
      grilles.removeAttribute('aria-busy');
      cherche.addEventListener('input', () => {
        const q = cherche.value.trim().toLowerCase();
        for (const b of grilles.querySelectorAll('[data-image]')) b.parentElement.hidden = !!q && !b.dataset.nom.includes(q) && !b.dataset.image.toLowerCase().includes(q);
      });
    });
  });
}
