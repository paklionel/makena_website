// Textes de l'interface admin, en français et en anglais. La langue choisie est mémorisée.
const CLE = 'mk-admin-langue';
const T = {
  saut: ['Aller au contenu', 'Skip to content'],
  admin: ['Admin', 'Admin'],
  pages: ['Pages', 'Pages'],
  outils: ['Outils', 'Tools'],
  deconnexion: ['Se déconnecter', 'Log out'],
  langue: ['Langue de l’interface', 'Interface language'],
  connexion_titre: ['Connexion à l’admin', 'Admin login'],
  connexion_texte: ['Modifiez les pages du site sans toucher au code.', 'Edit the site pages without touching code.'],
  identifiant: ['Identifiant', 'Username'],
  mot_de_passe: ['Mot de passe', 'Password'],
  se_connecter: ['Se connecter', 'Log in'],
  connexion_echec: ['Identifiant ou mot de passe incorrect. Vérifiez-les et réessayez.', 'Wrong username or password. Check them and try again.'],
  connexion_reseau: ['Connexion impossible pour le moment. Réessayez dans un instant.', 'Cannot log in right now. Try again in a moment.'],
  liste_texte: ['Chaque page du site, ses textes, images et dates. Ouvrez une page pour la modifier.', 'Every page of the site, with its texts, images and dates. Open a page to edit it.'],
  chercher: ['Rechercher une page', 'Search pages'],
  chercher_aide: ['Titre ou adresse', 'Title or address'],
  type: ['Type', 'Type'],
  tous: ['Tous les types', 'All types'],
  col_titre: ['Page', 'Page'], col_adresse: ['Adresse', 'Address'], col_type: ['Type', 'Type'], col_statut: ['Statut', 'Status'], col_maj: ['Dernière publication', 'Last published'],
  jamais: ['Version du dépôt', 'Repository version'],
  aucune: ['Aucune page ne correspond. Effacez la recherche ou changez de type.', 'No page matches. Clear the search or change the type.'],
  precedent: ['Précédent', 'Previous'], suivant: ['Suivant', 'Next'],
  sur: ['sur', 'of'],
  publie: ['En ligne', 'Live'], brouillon: ['Brouillon', 'Draft'], archive: ['Archivée', 'Archived'],
  modeles: {
    accueil: ['Accueil', 'Home'], festival: ['Festival', 'Festival'], evenement: ['Soirée', 'Party'], voyage: ['Voyage', 'Trip'], voyages: ['Liste des voyages', 'Trips list'],
    guide: ['Guide', 'Guide'], simple: ['Page simple', 'Simple page'], formulaire: ['Formulaire', 'Form'], commande: ['Billetterie', 'Ticketing'], commun: ['Commun', 'Shared'],
  },
  commun_titre: ['En-tête, menu et pied de page', 'Header, menu and footer'],
  retour: ['Toutes les pages', 'All pages'],
  source_defaut: ['Version du dépôt (jamais modifiée dans l’admin)', 'Repository version (never edited in the admin)'],
  source_publie: ['Version en ligne', 'Live version'],
  source_brouillon: ['Brouillon non publié', 'Unpublished draft'],
  voir: ['Voir la page', 'View page'],
  sections: ['Sections de la page', 'Page sections'],
  section_page: ['Contenu principal', 'Main content'],
  section_seo: ['Google', 'Google'],
  facultatif: ['(facultatif)', '(optional)'],
  ajouter: ['Ajouter', 'Add'],
  element: ['Élément', 'Item'],
  monter: ['Monter', 'Move up'], descendre: ['Descendre', 'Move down'], supprimer: ['Supprimer', 'Delete'],
  confirmer_suppr: ['Supprimer « {n} » ? Cette action retire l’élément du formulaire.', 'Delete “{n}”? This removes the item from the form.'],
  oui: ['Oui', 'Yes'], non: ['Non', 'No'],
  enregistrer: ['Enregistrer le brouillon', 'Save draft'],
  apercu: ['Aperçu', 'Preview'],
  publier: ['Publier', 'Publish'],
  retablir: ['Revenir à la version en ligne', 'Revert to live version'],
  archiver: ['Archiver la page', 'Archive page'],
  confirmer_retablir: ['Effacer le brouillon de « {n} » et revenir à la version en ligne ?', 'Discard the draft of “{n}” and go back to the live version?'],
  confirmer_archiver: ['Archiver « {n} » ? La page ne sera plus visible sur le site.', 'Archive “{n}”? The page will no longer be visible on the site.'],
  quitter: ['Des modifications ne sont pas enregistrées. Quitter quand même ?', 'Some changes are not saved. Leave anyway?'],
  ok_brouillon: ['Brouillon enregistré. Il n’est pas encore en ligne.', 'Draft saved. It is not live yet.'],
  ok_publie: ['Page publiée : elle est en ligne.', 'Page published: it is live.'],
  ok_publie_lent: ['Page publiée. Elle se mettra à jour sur le site sous 24 h au plus.', 'Page published. The site will update within 24 hours at most.'],
  ok_retabli: ['Brouillon effacé : la version en ligne est rechargée.', 'Draft discarded: the live version is reloaded.'],
  ok_archive: ['Page archivée : elle n’est plus visible sur le site.', 'Page archived: it is no longer visible on the site.'],
  err_champs: ['Corrigez les champs signalés, puis réessayez.', 'Fix the highlighted fields, then try again.'],
  err_conflit: ['Cette page a été modifiée par {p} à {h}. Rechargez-la avant d’enregistrer.', 'This page was changed by {p} at {h}. Reload it before saving.'],
  recharger: ['Recharger', 'Reload'],
  err_base: ['Base indisponible, réessayez.', 'Database unavailable, try again.'],
  err_inconnue: ['La page demandée n’existe pas. Revenez à la liste.', 'This page does not exist. Go back to the list.'],
  err_reseau: ['Le serveur ne répond pas. Vérifiez la connexion et réessayez.', 'The server is not responding. Check your connection and try again.'],
  chargement: ['Chargement…', 'Loading…'],
  fermer: ['Fermer l’aperçu', 'Close preview'],
  apercu_titre: ['Aperçu du brouillon', 'Draft preview'],
  mobile: ['Mobile', 'Mobile'], ordinateur: ['Ordinateur', 'Desktop'],
  quelquun: ['quelqu’un', 'someone'],
  msg: { requis: ['obligatoire', 'required'], long: ['texte trop long', 'text too long'], motif: ['format refusé', 'format refused'], type: ['valeur du mauvais type', 'wrong kind of value'] },
};

export let langue = (() => { try { return localStorage.getItem(CLE) === 'en' ? 'en' : 'fr'; } catch { return 'fr'; } })();
const i = () => (langue === 'en' ? 1 : 0);

/** Texte de l'interface ; `{x}` remplacés par `v.x`. */
export function t(cle, v = {}) {
  const e = cle.split('.').reduce((o, k) => o?.[k], T);
  const s = Array.isArray(e) ? e[i()] : cle;
  return s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
}
/** Libellé d'un schéma { fr, en }. */
export const lib = o => (o ? o[langue] || o.fr || o.en || '' : '');

export function changerLangue(l) {
  langue = l === 'en' ? 'en' : 'fr';
  try { localStorage.setItem(CLE, langue); } catch { /* stockage bloqué : la langue vaut pour la session */ }
  document.documentElement.lang = langue;
}
