#!/usr/bin/env node
// Prépare ce que la fonction de rendu emporte : les contenus par défaut (donnees/pages), vérifiés.
// Usage : node outils/site/genere.mjs [--verifier]
// Écrit netlify/functions/lib/site/defauts.gen.mjs. --verifier : n'écrit rien, échoue si le fichier n'est pas à jour.
// Vérifie aussi chaque contenu avec le schéma de son modèle et l'existence des images du dépôt.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODELES } from '../../netlify/functions/lib/site/modeles/index.mjs';
import { valider } from '../../netlify/functions/lib/site/champs.mjs';

const RACINE = fileURLToPath(new URL('../..', import.meta.url));
const CIBLE = join(RACINE, 'netlify/functions/lib/site/defauts.gen.mjs');
const lire = p => readFileSync(join(RACINE, p), 'utf8');

function images(schema, v, chemin, err) {
  for (const c of schema) {
    const x = v?.[c.cle];
    if (x == null || x === '') continue;
    if (c.type === 'image' && !/^https?:/.test(x) && !existsSync(join(RACINE, x.replace(/^\//, '')))) err.push(`${chemin}${c.cle} : fichier ${x} absent`);
    if (c.type === 'groupe') images(c.champs, x, `${chemin}${c.cle}.`, err);
    if (c.type === 'liste') x.forEach((it, i) => images(c.champs, it, `${chemin}${c.cle}[${i}].`, err));
  }
}

export function construire() {
  const index = JSON.parse(lire('donnees/pages/index.json'));
  const defauts = {}, err = [];
  const vus = new Set();
  for (const p of index) {
    if (vus.has(p.chemin)) err.push(`index : chemin ${p.chemin} en double`);
    vus.add(p.chemin);
    const m = MODELES[p.modele];
    if (!m) { err.push(`${p.id} : modèle « ${p.modele} » inconnu`); continue; }
    const c = JSON.parse(lire(`donnees/pages/${p.id}.json`));
    for (const x of valider(m.schema, c).erreurs) err.push(`${p.id} : ${x.champ} : ${x.message.fr}`);
    images(m.schema, c, '', err);
    defauts[p.id] = c;
  }
  const commun = JSON.parse(lire('donnees/pages/commun.json'));
  for (const x of valider(MODELES.commun.schema, commun).erreurs) err.push(`commun : ${x.champ} : ${x.message.fr}`);
  images(MODELES.commun.schema, commun, '', err);
  defauts.commun = commun;
  const texte = '// Fichier généré par outils/site/genere.mjs : modifier donnees/pages, puis relancer l\'outil.\n'
    + `export const INDEX = ${JSON.stringify(index, null, 1)};\n`
    + `export const DEFAUTS = ${JSON.stringify(defauts)};\n`;
  return { texte, err };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { texte, err } = construire();
  if (err.length) { for (const x of err) console.error(x); process.exit(1); }
  const actuel = existsSync(CIBLE) ? readFileSync(CIBLE, 'utf8') : null;
  if (process.argv.includes('--verifier')) {
    if (actuel !== texte) { console.error('defauts.gen.mjs pas à jour : lancer node outils/site/genere.mjs'); process.exit(1); }
  } else if (actuel !== texte) writeFileSync(CIBLE, texte);
  console.log('ok');
}
