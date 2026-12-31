// Đổi tên miền không được làm mất tiến trình người chơi.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const run=new Function('location','localStorage','history',readFileSync('src/platform/move.js','utf8'));
const store=(init={})=>{const m=new Map(Object.entries(init));return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const save='{"cash":500,"note":"Xé #1 & 100%"}';
let to;run({hostname:'bui-duong.pages.dev',search:'?room=ABC123',hash:'',replace:u=>to=u},store({'buiDuong.save.1':save}),{});
assert.ok(to.startsWith('https://xegio.pages.dev/?room=ABC123#move='));
const url=new URL(to),next=store();let clean;
const at={hostname:url.hostname,pathname:'/',search:url.search,hash:url.hash},hist={replaceState:(a,b,u)=>clean=u};
run(at,next,hist);assert.equal(next.getItem('buiDuong.save.1'),save);assert.equal(clean,'/?room=ABC123');
const kept=store({'buiDuong.save.1':'{"cash":9}'});run(at,kept,hist);assert.equal(kept.getItem('buiDuong.save.1'),'{"cash":9}');
run({hostname:'bui-duong.pages.dev',search:'',hash:'',replace:u=>to=u},store(),{});assert.equal(to,'https://xegio.pages.dev/');
console.log('PASS move: giữ tiến trình và mã phòng, không ghi đè');
