// Médiathèque unique (Commun → Médiathèque) : chaque photo ou vidéo y est décrite une fois, avec des étiquettes.
// Une galerie de page (accueil, festival, trip) qui porte une étiquette reçoit, après ses propres photos,
// celles de la médiathèque qui ont cette étiquette. Le contenu d'origine n'est jamais modifié.
const norme = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const etiquettes = m => String(m.etiquettes || '').split(',').map(norme).filter(Boolean);

export function etendreGaleries(contenu, mediatheque = []) {
  const cible = norme(contenu && contenu.galerie_etiquette);
  if (!cible || !Array.isArray(contenu.galerie)) return contenu;
  const deja = new Set(contenu.galerie.map(g => g.photo));
  const ajout = (mediatheque || []).filter(m => m.photo && !deja.has(m.photo) && etiquettes(m).includes(cible))
    .map(m => ({ photo: m.photo, alt: m.alt || '', video: m.video || '' }));
  return ajout.length ? { ...contenu, galerie: [...contenu.galerie, ...ajout] } : contenu;
}
