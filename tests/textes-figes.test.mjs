// Derniers textes visibles ou lus par les lecteurs d'écran qui étaient figés dans le code : modifiables dans Réglages › Textes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rendrePage } from '../netlify/functions/lib/site/rendu.mjs';
import { MODELES } from '../netlify/functions/lib/site/modeles/index.mjs';
import { DEFAUTS } from '../netlify/functions/lib/site/defauts.gen.mjs';
import { completer } from '../netlify/functions/lib/site/champs.mjs';

const commun = () => completer(MODELES.commun.schema, DEFAUTS.commun);
const page = (id, modele, textes) => rendrePage({ id, modele, chemin: '/x' }, completer(MODELES[modele].schema, DEFAUTS[id]), { commun: commun(), textes });

test('valeurs par défaut inchangées', () => {
  const h = page('accueil', 'accueil');
  assert.match(h, /<nav aria-label="Main">/);
  assert.match(h, /aria-label="Footer"/);
  assert.match(h, /aria-label="Help"/);
  assert.match(h, /placeholder="your@email.com"/);
});

test('textes du réglage repris : navigation, pied, aide, e-mail d’exemple, lien des guides', () => {
  const textes = { commun: { nav_principale: 'Navigation', nav_pied: 'Plan', nav_aide: 'Infos', email_exemple: 'toi@mail.fr' }, pages: { voir_soiree: 'Voir la soirée →' } };
  const h = page('accueil', 'accueil', textes);
  assert.match(h, /<nav aria-label="Navigation">/);
  assert.match(h, /aria-label="Plan"/);
  assert.match(h, /aria-label="Infos"/);
  assert.match(h, /placeholder="toi@mail.fr"/);
  const g = Object.keys(DEFAUTS).find(k => DEFAUTS[k] && MODELES.guide && JSON.stringify(DEFAUTS[k]).includes('"cartes"') && JSON.stringify(DEFAUTS[k]).includes('"lien"'));
  assert.ok(g, 'un guide avec des cartes liées');
  assert.match(page(g, 'guide', textes), /Voir la soirée →/);
  assert.doesNotMatch(page(g, 'guide', textes), /See the party/);
});
