import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import worker from '../dist/server/index.js';

const manifest = JSON.parse(readFileSync(new URL('../scripts/bundles.json', import.meta.url), 'utf8'));
const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('src/index.html', root), 'utf8');
for (const [asset, files] of Object.entries(manifest)) {
  const request = new Request('https://example.test/' + asset);
  const response = await worker.fetch(request, {});
  assert.equal(response.status, 200, asset);
  const expected = Buffer.concat(files.map(p => readFileSync(new URL(p, root))));
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), expected, asset);
  if (asset.endsWith('.js')) new Script(expected.toString('utf8'), {filename:asset});
}
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  assert(Object.hasOwn(manifest, match[1]), 'Missing HTML asset: '+match[1]);
}
for (const path of ['/src/game/solo-race.js','/server/rooms/api.js','/.openai/hosting.json','/drizzle/0000_rooms.sql','/tests/solo.test.cjs']) {
  assert.equal((await worker.fetch(new Request('https://example.test'+path), {})).status,404,path);
}
console.log('PASS', Object.keys(manifest).length, 'public bundles, script syntax, source isolation');
