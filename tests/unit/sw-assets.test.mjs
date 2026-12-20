// Guards the offline rule in CLAUDE.md: the service worker caches every file of app/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const APP = fileURLToPath(new URL('../../app/', import.meta.url));

test('ASSETS in app/sw.js lists exactly the files of app/', () => {
  const source = readFileSync(`${APP}sw.js`, 'utf8');
  const list = source.match(/const ASSETS = \[([^\]]*)\]/);
  assert.ok(list, 'ASSETS array');
  const assets = [...list[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((a) => a !== './').sort();
  const files = readdirSync(APP, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath.slice(APP.length)}/${entry.name}`.replace(/^\//, ''))
    .sort();
  assert.deepEqual(assets, files);
});
