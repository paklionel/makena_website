-- À appliquer une fois dans Supabase (SQL Editor). Sans effet sur l'existant : ne crée ni ne modifie aucune table,
-- et peut être relancé sans risque (on conflict do nothing).
-- Crée l'espace de stockage public « site » pour les images envoyées depuis l'admin du site.
-- Lecture publique (les pages affichent ces images) ; l'écriture passe uniquement par la fonction admin-images,
-- avec la clé de service déjà configurée sur Netlify : aucune règle d'accès supplémentaire n'est nécessaire.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site', 'site', true, 8388608, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;
