// Chặn mọi thay đổi trái docs/design/DESIGN.md.
import assert from 'node:assert/strict';
import {readFileSync as read,readdirSync} from 'node:fs';
const text=p=>read(p,'utf8'),css=text('src/ui/neon.css'),guide=text('docs/design/DESIGN.md'),tokens=JSON.parse(text('docs/design/tokens.json'));
const full=h=>(h.length<5?[...h.slice(0,3)].map(c=>c+c).join(''):h.slice(0,6)).toLowerCase();
const allowed=new Set(['000000',...tokens.color.tokens.map(t=>full(t.value.slice(1)))]);
const lum=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)},col=n=>full(tokens.color.tokens.find(t=>t.name===n).value.slice(1));
const fail=[];
for(const m of css.matchAll(/#([0-9a-f]{3,8})\b/gi))if(!allowed.has(full(m[1])))fail.push('Màu ngoài bảng: '+m[0]);
for(const m of css.matchAll(/border-radius:([^;}]+)/g))if(!['0','50%'].includes(m[1].trim()))fail.push('Bo góc: '+m[0]);
for(const m of css.matchAll(/text-shadow:([^;}]+)/g))if(m[1]!=='none'&&!/^[\d. px-]+#0{3}[0-9a-f]?$/.test(m[1].trim()))fail.push('Bóng chữ: '+m[0]);
for(const m of css.matchAll(/font-family:([^;}]+)|font:[^;}]*?(?:px|\))(?:\/[\d.]+)? ([^;}]+)/g)){const f=(m[1]||m[2]).trim();if(!f.startsWith('Neon'))fail.push('Font lạ: '+f)}
for(const m of css.matchAll(/font-size:([\d.]+)px/g))if(+m[1]<12)fail.push('Chữ nhỏ hơn 12px: '+m[0]);
// style.css là lớp bố cục cũ: không được thêm màu vào đó.
const legacy=(text('src/ui/style.css').match(/#[0-9a-f]{3,8}\b/gi)||[]).length;if(legacy>112)fail.push('style.css thêm màu, hãy viết vào neon.css: '+legacy);
// Chữ và icon trong giao diện.
const files=d=>readdirSync(d,{withFileTypes:true,recursive:true}).filter(f=>f.isFile()&&/\.(js|html)$/.test(f.name)&&!/vendor|render/.test(f.parentPath)).map(f=>f.parentPath+'/'+f.name);
const ui=files('src').map(p=>[p,text(p)]),known=new Set(['coin','flag',...[...text('src/ui/art.js').matchAll(/^ (\w+):['[]/gm)].map(m=>m[1])]);
for(const [p,s] of ui){
 const e=s.match(/\p{Extended_Pictographic}/u);if(e&&!/[©®™]/.test(e[0]))fail.push('Emoji trong '+p+': '+e[0]);
 for(const m of s.matchAll(/data-icon="(\w+)"|\bic\('(\w+)'\)|icon:'(\w+)'/g)){const k=m[1]||m[2]||m[3];if(!known.has(k))fail.push('Icon chưa vẽ: '+k+' trong '+p)}
}
// Tương phản của mọi cặp chữ và nền trong quy định.
for(const [a,b] of [['ink','sun'],['ink','blue'],['paper','card'],['mute','card'],['mute','panel'],['mute','selected'],['sun','panel'],['red-soft','ground'],['amber','ground'],['green','card'],['white','red-deep'],['pink','card']])if(contrast(col(a),col(b))<4.5)fail.push('Tương phản thấp: '+a+' trên '+b);
// Quy định và code phải nói cùng một thứ.
const vars=Object.fromEntries([...css.matchAll(/--(sun|blue|pink|red|line|paper):(#[0-9a-f]+)/g)].map(m=>[m[1],m[2]]));for(const k in vars)assert.equal(full(vars[k].slice(1)),col(k),'--'+k+' lệch tokens.json');
const themes=text('src/game/render/themes.js');for(const m of themes.matchAll(/hor:'(#\w+)'.*?\ba:'(#\w+)',b:'(#\w+)'/g))if(!guide.includes(m[2]+' · '+m[3]+' | '+m[1]))fail.push('Bảng màu chặng trong DESIGN.md chưa cập nhật: '+m[2]);
assert.deepEqual([...new Set(fail)],[],'Trái quy định thiết kế, xem docs/design/DESIGN.md');
console.log('PASS brand:',allowed.size,'màu,',known.size,'icon,',ui.length,'file giao diện');
// Tên game và thẻ xem trước khi chia sẻ link.
const page=text('src/index.html');
for(const t of ['og:title','og:description','og:image','twitter:card'])assert.ok(page.includes(t),'Thiếu thẻ chia sẻ '+t);
for(const [p,s] of ui)assert.ok(!/Bụi Đường/i.test(s),'Còn tên cũ trong '+p);
