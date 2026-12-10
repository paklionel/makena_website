// Logique de l'admin du site : lire, enregistrer en brouillon, publier, rétablir, archiver.
// N'écrit que des clés « site: » de app_settings (jamais de table créée ni modifiée). Base et purge injectables pour les tests.
import auth from '../admin-auth.js';
import { MODELES } from './modeles/index.mjs';
import { DEFAUTS } from './defauts.gen.mjs';
import { valider, completer } from './champs.mjs';
import { cle, lireIndex } from './contenu.mjs';

export const LANGUES = ['en', 'fr'];
const PROTEGEES = new Set(['accueil', '404', 'commun']);
const TAILLE_MAX = 512 * 1024;
const COMMUN = { id: 'commun', modele: 'commun', chemin: null, titre: 'Commun : en-tête, menu, pied de page', statut: 'publie' };

const json = (statut, corps) => new Response(JSON.stringify(corps), { status: statut, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const garde = k => { if (!k.startsWith('site:')) throw new Error('clé interdite : ' + k); return k; };

/** Lecture d'une valeur JSON ; null si absente ou illisible. */
const valeur = ligne => { try { return ligne ? JSON.parse(ligne.value) : null; } catch { return null; } };

async function trouver(base, id) {
  if (id === 'commun') return COMMUN;
  const index = await lireIndex(async k => (await base.lire(k))?.value ?? null);
  return index.find(p => p.id === id) || null;
}

async function liste(base) {
  const [index, publiees, ligneIndex] = await Promise.all([
    lireIndex(async k => (await base.lire(k))?.value ?? null), base.lister('site:page:en:'), base.lire(cle.index),
  ]);
  const maj = new Map(publiees.map(l => [l.key.slice('site:page:en:'.length), l]));
  const pages = [...index, COMMUN].map(p => ({ id: p.id, modele: p.modele, chemin: p.chemin, titre: p.titre, statut: p.statut, maj: maj.get(p.id)?.updated_at ?? null, par: maj.get(p.id)?.updated_by ?? null }));
  return json(200, { pages, versionIndex: ligneIndex?.updated_at ?? null });
}

async function page(base, id, langue) {
  const p = await trouver(base, id);
  if (!p || !MODELES[p.modele]) return json(404, { erreur: 'introuvable' });
  const [brouillon, publie, ligneIndex] = await Promise.all([base.lire(cle.brouillon(langue, id)), base.lire(cle.page(langue, id)), base.lire(cle.index)]);
  const b = valeur(brouillon), pub = valeur(publie);
  const source = b ? 'brouillon' : pub ? 'publie' : 'defaut';
  const schema = MODELES[p.modele].schema;
  return json(200, {
    page: p, schema, source, contenu: completer(schema, b || pub || DEFAUTS[id] || {}),
    versions: { brouillon: brouillon?.updated_at ?? null, publie: publie?.updated_at ?? null }, versionIndex: ligneIndex?.updated_at ?? null,
  });
}

async function purgerSansEchec(purger, tags) {
  try { return (await purger(tags)) !== false; } catch { return false; }
}

const conflit = c => json(409, { erreur: 'conflit', par: c?.updated_by ?? null, maj: c?.updated_at ?? null });

async function enregistrer(base, purger, qui, { action, id, langue, contenu, version }) {
  const p = await trouver(base, id);
  if (!p || !MODELES[p.modele]) return json(404, { erreur: 'introuvable' });
  if (!contenu || typeof contenu !== 'object' || Array.isArray(contenu)) return json(400, { erreur: 'contenu', erreurs: [] });
  const schema = MODELES[p.modele].schema;
  const v = valider(schema, contenu);
  if (!v.ok) return json(400, { erreur: 'validation', erreurs: v.erreurs });
  const k = garde(action === 'publier' ? cle.page(langue, id) : cle.brouillon(langue, id));
  const r = await base.ecrire(k, JSON.stringify(completer(schema, contenu)), { version: version ?? null, qui });
  if (r.conflit) return conflit(r.conflit);
  if (action === 'brouillon') return json(200, { ok: true, version: r.version });
  await base.supprimer(garde(cle.brouillon(langue, id)));
  const purge = await purgerSansEchec(purger, [id === 'commun' ? 'site' : `page-${id}`]);
  return json(200, { ok: true, version: r.version, purge });
}

async function archiver(base, purger, qui, { id, versionIndex }) {
  if (PROTEGEES.has(id)) return json(400, { erreur: 'protegee' });
  const index = await lireIndex(async k => (await base.lire(k))?.value ?? null);
  if (!index.some(p => p.id === id)) return json(404, { erreur: 'introuvable' });
  const nouveau = index.map(p => (p.id === id ? { ...p, statut: 'archive' } : p));
  const r = await base.ecrire(garde(cle.index), JSON.stringify(nouveau), { version: versionIndex ?? null, qui });
  if (r.conflit) return conflit(r.conflit);
  const purge = await purgerSansEchec(purger, ['site']);
  return json(200, { ok: true, version: r.version, purge });
}

/** Point d'entrée : (Request, { base, purger }) → Response JSON. */
export async function traiter(req, { base, purger }) {
  const admin = auth.requireAdmin({ headers: Object.fromEntries(req.headers) });
  if (!admin) return json(401, { erreur: 'connexion' });
  try {
    if (req.method === 'GET') {
      const u = new URL(req.url);
      const langue = u.searchParams.get('langue') || 'en';
      if (!LANGUES.includes(langue)) return json(400, { erreur: 'langue' });
      const action = u.searchParams.get('action');
      if (action === 'liste') return await liste(base);
      if (action === 'page') return await page(base, u.searchParams.get('id'), langue);
      return json(400, { erreur: 'action' });
    }
    if (req.method !== 'POST') return json(405, { erreur: 'methode' });
    const texte = await req.text();
    if (texte.length > TAILLE_MAX) return json(413, { erreur: 'taille' });
    let corps;
    try { corps = JSON.parse(texte); } catch { return json(400, { erreur: 'json' }); }
    const langue = corps.langue || 'en';
    if (!LANGUES.includes(langue) || typeof corps.id !== 'string') return json(400, { erreur: 'requete' });
    const args = { ...corps, langue };
    if (corps.action === 'brouillon' || corps.action === 'publier') return await enregistrer(base, purger, admin.username, args);
    if (corps.action === 'retablir') {
      if (!(await trouver(base, corps.id))) return json(404, { erreur: 'introuvable' });
      await base.supprimer(garde(cle.brouillon(langue, corps.id)));
      return json(200, { ok: true });
    }
    if (corps.action === 'archiver') return await archiver(base, purger, admin.username, args);
    return json(400, { erreur: 'action' });
  } catch (e) {
    console.error('admin-site :', e.message);
    return json(503, { erreur: 'base' });
  }
}
