// Rend toutes les pages du site depuis leur contenu (admin → app_settings, sinon donnees/pages du dépôt).
// Un fichier statique existant passe toujours avant (preferStatic). Cache CDN durable, purgé à chaque publication.
import auth from './lib/admin-auth.js';
import { chargerPage, chargerCommun, normaliser, ancienneAdresse } from './lib/site/contenu.mjs';
import { rendrePage } from './lib/site/rendu.mjs';

const DELAI_BASE_MS = 2500;

/** Lit une valeur de app_settings par l'API REST de Supabase (lecture seule, clé de service côté serveur). */
export function lecteurSupabase(env = process.env) {
  const url = env.SUPABASE_URL, k = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !k) return async () => null;
  return async cle => {
    const r = await fetch(`${url}/rest/v1/app_settings?select=value&key=eq.${encodeURIComponent(cle)}`, {
      headers: { apikey: k, Authorization: `Bearer ${k}` }, signal: AbortSignal.timeout(DELAI_BASE_MS),
    });
    if (!r.ok) throw new Error('app_settings ' + r.status);
    const lignes = await r.json();
    return lignes[0]?.value ?? null;
  };
}

const enTetes = (tag, cache) => ({
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'public, max-age=0, must-revalidate',
  ...(cache ? { 'netlify-cdn-cache-control': 'public, durable, s-maxage=31536000, stale-while-revalidate=86400', 'netlify-cache-tag': tag }
    : { 'netlify-cdn-cache-control': 'no-store' }),
});

export default async function page(req, _context, lireReglage = lecteurSupabase()) {
  const u = new URL(req.url);
  const apercu = u.searchParams.get('apercu') === '1';
  if (apercu && !auth.requireAdmin({ headers: Object.fromEntries(req.headers) })) {
    return new Response('Unauthorized', { status: 401, headers: { 'content-type': 'text/plain', 'netlify-cdn-cache-control': 'no-store' } });
  }
  const [trouve, commun] = await Promise.all([chargerPage({ chemin: normaliser(u.pathname), apercu, lireReglage }), chargerCommun(lireReglage)]);
  if (trouve) {
    return new Response(rendrePage(trouve.page, trouve.contenu, { apercu, commun }), { status: 200, headers: enTetes(`site,page-${trouve.page.id}`, !apercu) });
  }
  const nouvelle = await ancienneAdresse(u.pathname, lireReglage);
  if (nouvelle) return new Response(null, { status: 301, headers: { location: nouvelle, 'cache-control': 'public, max-age=3600', 'netlify-cdn-cache-control': 'public, durable, s-maxage=31536000', 'netlify-cache-tag': 'site' } });
  const p404 = await chargerPage({ id: '404', lireReglage });
  return new Response(rendrePage(p404.page, p404.contenu, { commun }), { status: 404, headers: enTetes('site,page-404', true) });
}

export const config = {
  path: '/*',
  preferStatic: true,
  excludedPath: ['/.netlify/*', '/sitemap.xml', '/admin', '/admin/*', '/assets/*', '/images/*', '/maquettes/*', '/docs/*', '/outils/*', '/tests/*', '/.claude/*', '/.superpowers/*', '/donnees/*'],
};
