import {readFileSync as read, writeFileSync, mkdirSync, copyFileSync, rmSync, existsSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {dirname, extname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
const manifest = JSON.parse(read('scripts/bundles.json', 'utf8'));
const types = {js:'text/javascript; charset=utf-8',css:'text/css',html:'text/html; charset=utf-8',webp:'image/webp',txt:'text/plain',ttf:'font/ttf',woff2:'font/woff2',png:'image/png',jpg:'image/jpeg',bin:'application/octet-stream'};
const assets = {};
// Keep the V4 URL and script order stable. These are build inputs, never raw server files.
for (const [name, files] of Object.entries(manifest)) {
  const mime = types[extname(name).slice(1)];
  if (!mime || !/^[A-Za-z0-9_-]+\.[a-z0-9]+$/.test(name)) throw Error('Invalid public asset: '+name);
  for (const file of files) {
    const absolute = resolve(file);
    if (!absolute.startsWith(resolve('src')+'/') && !absolute.startsWith(resolve('shared')+'/')) throw Error('Invalid browser source: '+file);
  }
  const bytes = Buffer.concat(files.map(file => read(file)));
  assets[name] = [mime, bytes.toString('base64')];
}
const roomSources = ['src/content/tracks.js','src/content/bikes.js','shared/simulation/scoring.js','shared/simulation/online-physics.js','server/rooms/state.js','server/rooms/sync.js','server/rooms/api.js','server/scores/api.js','server/index.js'];
const bundle = roomSources.map(file => read(file, 'utf8')).join('')+'\nconst assets='+JSON.stringify(assets)+';\n';
rmSync('dist', {recursive:true,force:true});
mkdirSync('dist/.openai',{recursive:true});
mkdirSync('dist/server',{recursive:true});
if (existsSync('.openai/hosting.json')) copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
writeFileSync('dist/server/index.js',bundle);
console.log('Worker gzip',gzipSync(bundle).length);
