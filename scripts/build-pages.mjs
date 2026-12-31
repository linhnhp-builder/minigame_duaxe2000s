// Cloudflare Pages entry: serve browser assets directly at the CDN; run only
// the room API through Pages Functions, sharing the existing game simulation.
import {readFileSync, writeFileSync, mkdirSync, rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = p => readFileSync(p, 'utf8');
const manifest = JSON.parse(read('scripts/bundles.json'));
const dir = 'dist/pages';
rmSync(dir,{recursive:true,force:true});
mkdirSync(dir,{recursive:true});
for (const [name, files] of Object.entries(manifest)) {
  if (!/^[A-Za-z0-9_-]+\.[a-z0-9]+$/.test(name)) throw Error('Invalid asset');
  writeFileSync(dir+'/'+name,Buffer.concat(files.map(p=>readFileSync(p))));
}
const modules=['src/content/tracks.js','src/content/bikes.js','shared/simulation/scoring.js','shared/simulation/online-physics.js','server/rooms/state.js','server/rooms/sync.js','server/rooms/api.js','server/scores/api.js'];
writeFileSync(dir+'/_worker.js',modules.map(read).join('\n')+`
export default { async fetch(req,env,ctx) {
  const path=new URL(req.url).pathname;
  if(path==='/api/room')return roomApi(req,env.DB,ctx);
  if(path==='/api/score')return scoreApi(req,env.DB);
  return env.ASSETS.fetch(req);
} };
`);
writeFileSync(dir+'/_routes.json',JSON.stringify({version:1,include:['/api/room','/api/score'],exclude:[]}));
writeFileSync(dir+'/_headers','/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Cache-Control: no-cache\n');
writeFileSync(dir+'/404.html','<!doctype html><html lang="vi"><meta charset="utf-8"><title>Không tìm thấy</title><p>Không tìm thấy trang. <a href="/">Về Bụi Đường</a></p></html>');
writeFileSync(dir+'/version.json',JSON.stringify({commit:process.env.CF_PAGES_COMMIT_SHA || 'local',version:JSON.parse(read('package.json')).version}));
console.log('Cloudflare Pages output:',dir);
