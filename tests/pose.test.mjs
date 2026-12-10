import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { RACINE } from './aide.mjs';
const pose = (...a) => spawnSync('python3', [join(RACINE, 'outils/socle/pose.py'), ...a], { encoding: 'utf8' });
const copie = () => { const f = join(mkdtempSync(join(tmpdir(), 'mk-')), 'page.html'); copyFileSync(join(RACINE, 'maquettes/socle/index.html'), f); return f; };

test('pose est idempotente et redonne la démo à l\'identique', () => {
  const f = copie();
  assert.equal(pose(f).status, 0);
  const un = readFileSync(f, 'utf8');
  assert.equal(pose(f).status, 0);
  assert.equal(readFileSync(f, 'utf8'), un);
  assert.equal(un, readFileSync(join(RACINE, 'maquettes/socle/index.html'), 'utf8'));
});

test('pose refuse une page sans marqueurs', () => {
  const f = copie(); writeFileSync(f, '<!DOCTYPE html><html><head></head><body></body></html>');
  const r = pose(f);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /SOCLE:/);
});

test('pose --sans-liste retire la liste d\'invités', () => {
  const f = copie();
  assert.equal(pose('--sans-liste', f).status, 0);
  const s = readFileSync(f, 'utf8');
  assert.ok(!s.includes('id="vyglform"'));
  assert.ok(s.includes('class="vy vy-nogl"'));
});
