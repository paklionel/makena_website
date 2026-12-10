import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, copyFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { RACINE } from './aide.mjs';

const JSON_VRAI = join(RACINE, 'donnees/festivals/portimao.json');
const outil = (...a) => spawnSync('python3', [join(RACINE, 'outils/festival/genere.py'), ...a], { encoding: 'utf8', cwd: RACINE });
/* copie des données modifiée par `change`, écrite dans un dossier temporaire ; la page cible est une copie aussi */
const essai = change => {
  const dir = mkdtempSync(join(tmpdir(), 'fs-'));
  const d = JSON.parse(readFileSync(JSON_VRAI, 'utf8'));
  change(d);
  const page = join(dir, 'page.html');
  copyFileSync(join(RACINE, 'afronation.html'), page);
  d.page = page;
  const f = join(dir, 'f.json'); writeFileSync(f, JSON.stringify(d));
  return { f, page };
};

test('données valides : code 0', () => {
  const r = outil(JSON_VRAI, '--verifier');
  assert.equal(r.status, 0, r.stderr);
});

const refuse = (nom, change, motif) => test(nom, () => {
  const { f, page } = essai(change);
  const avant = statSync(page).mtimeMs, contenu = readFileSync(page, 'utf8');
  const r = outil(f);
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stderr, motif);
  assert.equal(statSync(page).mtimeMs, avant, 'rien écrit');
  assert.equal(readFileSync(page, 'utf8'), contenu);
});

refuse('champ obligatoire manquant', d => { delete d.titre; }, /titre/);
refuse('date mal écrite', d => { d.debut = '2027-13-05'; }, /debut/);
refuse('id en double', d => { d.edition_passee.evenements[1].id = 'welcome-party'; }, /welcome-party/);
refuse('type inconnu', d => { d.edition_passee.evenements[2].type = 'fete'; }, /fete/);
refuse('photo absente', d => { d.edition_passee.evenements[0].photo = 'images/festival/portimao/absente.webp'; }, /absente\.webp/);
refuse('heure mal écrite', d => { d.edition_passee.evenements[0].debut = '25:00'; }, /debut/);

test('fin avant début (nuit) : accepté', () => {
  const { f } = essai(d => { d.edition_passee.evenements[0].fin = '02:00'; });
  const r = outil(f);
  assert.equal(r.status, 0, r.stderr);
});

test('données : 14 événements 2026 réels, sans billets ni page', () => {
  const d = JSON.parse(readFileSync(JSON_VRAI, 'utf8'));
  const ev = d.edition_passee.evenements;
  assert.equal(d.titre, 'Makena returns in Portimão');
  assert.deepEqual([d.debut, d.fin], ['2027-06-05', '2027-06-13']);
  assert.deepEqual(ev.map(e => e.id), ['welcome-party', 'wet-dreams', 'french-connection', 'festival-kick-off', 'makena-boat-party', 'all-white-party', 'where-tall-people-meet', 'afro-beats-vs-amapiano', 'rnb-old-school', 'soca-reggaeton-kompa', 'sexiest-pre-game', 'red-flag-party', 'all-orange-day-party', 'closing-party']);
  assert.ok(ev.every(e => e.billets === null && e.page === null));
  assert.equal(ev.find(e => e.id === 'makena-boat-party').type, 'bateau');
});

test('génération : deux passages donnent le même fichier', () => {
  const { f, page } = essai(() => {});
  assert.equal(outil(f).status, 0);
  const un = readFileSync(page, 'utf8');
  assert.equal(outil(f).status, 0);
  assert.equal(readFileSync(page, 'utf8'), un);
  assert.equal(outil(f, '--verifier').status, 0);
});

test('génération : --verifier échoue si la page n\'est pas à jour', () => {
  const { f, page } = essai(() => {});
  assert.equal(outil(f).status, 0);
  writeFileSync(page, readFileSync(page, 'utf8').replace('Makena returns in Portimão', 'Ancien titre'));
  const r = outil(f, '--verifier');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /pas à jour/);
});

test('génération : textes échappés dans le HTML et le JSON-LD', () => {
  const { f, page } = essai(d => { d.titre = 'Makena & co </script>'; d.edition_passee.evenements[0].nom = 'A & B <x> "q"'; });
  assert.equal(outil(f).status, 0);
  const s = readFileSync(page, 'utf8');
  assert.ok(s.includes('A &amp; B &lt;x&gt; &quot;q&quot;'));
  assert.ok(!s.includes('<x>'));
  const ld = s.match(/<!--FESTIVAL:LD-->\s*<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ld, 'JSON-LD présent');
  assert.equal(JSON.parse(ld[1]).name, 'Makena & co </script>');
});
