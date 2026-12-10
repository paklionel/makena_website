# Maquette accueil (v23)

Maquette HTML autonome, mobile first (390 px), de la page d'accueil. Les images sont intégrées dans `index.html`.
Aucun fichier existant du site n'est modifié.

- `index.html` : maquette finale (v23), à ouvrir dans un navigateur.
- `sources/src.html` : gabarit avec le marqueur `/*ASSETS*/` ; `sources/assets.py` génère `assets.css` (images en variables CSS) à partir de `images/`.
- `scripts/patchN.py` : chaîne de modifications, chacune lit la version précédente et écrit la suivante (les premières versions v2 à v9 n'ont pas de script conservé).
- `qa/` : scripts Playwright de contrôle (captures 390 et 1440 px, débordement, erreurs de page).

Reconstruire : `python3 assets.py` puis remplacer `/*ASSETS*/` dans `src.html` par le contenu de `assets.css`.

À confirmer : photos de recap = placeholders ; « 20K+ guests » = chiffre fourni, non vérifié ; Paris 5 événements / 3 jours = estimation.
D.C. : 9 événements sur 5 jours (vérifié sur `afro-plus-dc.html`).
