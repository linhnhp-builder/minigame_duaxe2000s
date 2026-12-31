'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const icons={
 friends:'M11 4a6 6 0 1 0 .01 0M1 28v-3q0-7 10-7t10 7v3ZM19 5a5 5 0 1 1 0 9q4-5 0-9M21 17q10 0 10 8v3h-7q1-7-3-11',
 coin:['M16 1 29 8 29 23 16 31 3 24 3 9Z','M17 3 27 9 27 21 16 27 6 21 6 10Z','M17 6 10 17 15 17 13 24 22 12 17 12Z'],
 play:'M6 3Q6 1 9 2L29 14Q32 16 29 18L9 30Q6 31 6 29Z',
 pause:'M6 4H13V28H6Z M19 4H26V28H19Z',
 help:'M6 10C6 -2 26 -3 26 9C26 16 18 16 18 21H12C12 14 20 13 20 9C20 5 12 4 12 10Z M12 24H18V30H12Z',
 wrench:'M30 5 23 12 19 11 18 7 25 1C15 -2 10 5 12 13L2 23Q-3 29 5 31Q7 32 10 29L20 19Q33 20 30 5Z M4 26A2 2 0 1 0 8 26A2 2 0 1 0 4 26',
 bolt:'M15 1H28L18 13H26L5 32 12 18H5Z',
 shield:'M16 1 29 6V14Q29 24 16 31Q3 24 3 14V6Z M16 6 8 9V15Q8 21 16 26Z',
 brake:'M16 5A11 11 0 1 1 15.99 5M16 9A7 7 0 1 0 16.01 9 M2 4Q-5 16 2 28L5 26Q-1 16 5 6Z M30 4Q37 16 30 28L27 26Q33 16 27 6Z M14 11H18V17H14Z M14 18H18V21H14Z',
 fist:'M2 15 2 10Q2 7 7 7L8 14H9L8 5Q9 2 14 3L15 13H16L15 3Q19 0 22 4L22 13H23L24 5Q29 4 30 8V17L26 23 25 28 10 31 8 26 2 21Z M3 17 6 22 14 20 17 24 15 19 20 18Q22 15 19 15L5 15Z',
 left:'M0 16 20 1V9L31 9V23H20V31Z',
 right:'M32 16 12 1V9H1V23H12V31Z',
 close:'M5 1 16 12 27 1 31 5 20 16 31 27 27 31 16 20 5 31 1 27 12 16 1 5Z',
 sound:'M1 11H7L17 3V29L7 21H1Z M20 10Q26 16 20 22L22 25Q31 16 22 7Z M24 5Q34 16 24 27L26 30Q39 16 26 2Z',
 mute:'M1 11H7L17 3V29L7 21H1Z M21 9 25 13 29 9 32 12 28 16 32 20 29 23 25 19 21 23 18 20 22 16 18 12Z',
 lock:'M5 13H8V9C8 -2 24 -2 24 9V13H27V30H5Z M12 13H20V9C20 3 12 3 12 9Z M14 19H18V25H14Z',
 cup:'M7 2H25V6H31C31 14 29 18 23 18Q21 21 18 22V26H24V30H8V26H14V22Q11 21 9 18C3 18 1 14 1 6H7Z M7 9H4Q4 14 8 15Z M25 9H28Q28 14 24 15Z',
 check:'M1 17 6 12 13 19 27 4 32 9 13 29Z',
 home:'M0 15 16 1 32 15 29 18 27 16V30H19V20H13V30H5V16L3 18Z',
 steering:'M2 13H8V5L0 16 8 27V19H13V13Z M30 13H24V5L32 16 24 27V19H19V13Z',
 wave:'M0 7L8 2L16 7L24 2L32 7V13L24 8L16 13L8 8L0 13Z M0 17L8 12L16 17L24 12L32 17V23L24 18L16 23L8 18L0 23Z M0 27L8 22L16 27L24 22L32 27V32H27L24 28L18 32H14L8 28L4 32H0Z',
 laser:'M1 3H7V29H1Z M25 3H31V29H25Z M8 7H24V10H8Z M8 14.5H24V17.5H8Z M8 22H24V25H8Z',
 wind:'M1 9H20Q24 9 24 6T20 3Q17 3 17 6H13Q13 -1 20 -1T28 6T20 13H1Z M1 17H26Q31 17 31 23T25 29T19 24H23Q23 26 25 26T28 23T25 20H1Z M1 23H14V27H1Z',
 block:'M1 6H31V20H27V30H22V20H10V30H5V20H1Z M4 17H9L15 9H10Z M14 17H19L25 9H20Z',
 emp:'M14 0H18V6H14Z M14 26H18V32H14Z M0 14H6V18H0Z M26 14H32V18H26Z M17 7L8 18H14L12 26L24 14H17Z',
 fire:'M17 0Q18 7 24 12T28 21Q28 31 16 31T4 21Q4 14 9 10Q9 15 12 16Q11 7 17 0Z M16 18Q11 22 12 26T16 29T20 26Q21 23 16 18Z',
 drone:'M1 4H13V7H9V10L13 12H19L23 10V7H19V4H31V7H27V12L22 15V20L16 25L10 20V15L5 12V7H1Z M14 15H18V19H14Z',
 rock:'M9 5L20 2L29 10L31 22L24 30H8L1 21L3 12Z M10 9L6 14L12 18L17 10Z',
 heat:'M16 1L20 11L31 12L22 19L25 30L16 24L7 30L10 19L1 12L12 11Z',
 replay:'M5 8 1 4V16H13L9 12A9 9 0 1 1 8 21L3 23A14 14 0 1 0 5 8Z'
};
function drawIcons(root=document){
 for(let i of root.querySelectorAll('i[data-icon]')){
  let k=i.dataset.icon,c=document.createElement('canvas'); c.width=c.height=128;i.replaceChildren(c);let g=c.getContext('2d');g.scale(4,4);
  g.fillStyle='#fff';
  if(k==='flag'){
   g.transform(0.93,-.05,-.14,1,5,2);g.fillRect(0,0,3,30);
   for(let j=0;j<4;j++)for(let a=0;a<5;a++)if((j+a)%2===0)g.fillRect(3+a*5,1+Math.sin(a*1.35)+j*4.5,5.15,4.6);
  }else if(k==='coin'){g.strokeStyle='#100e13';g.lineWidth=1.3;icons.coin.forEach((d,j)=>{let p=new Path2D(d);g.fillStyle=['#b8a400','#ffe81f','#1a1802'][j];g.fill(p);if(j===0)g.stroke(p);});}
  else g.fill(new Path2D(icons[k]),'evenodd');
 }
}
function titleArt(){
 const c=$('#logo'),g=c.getContext('2d'),ink='#0c1421',cream='#22eaff';
 g.scale(2,2);g.translate(72,47);g.rotate(-.085);g.transform(1,0,-.18,1,0,0);
 function poly(p,col){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fillStyle=col;g.fill()}
 function flag(x,y){return [x+Math.sin(y*.055)*3+y*.24,y+Math.sin((x-310)*.031)*11-(x-340)*.12]}
 g.save();g.translate(-9,24);
 for(let j=0;j<5;j++)for(let i=0;i<8;i++){
  let x=287+i*27,y=14+j*21;
  let a=[...flag(x,y),...flag(x+28,y),...flag(x+28,y+22),...flag(x,y+22)];
  if(i===7 && j%2===0){a[2]+=j===2?49:30;a[5]-=7}
  poly(a,(i+j)%2?ink:cream)
 }
 g.restore();
 const p=new Path2D(),q=new Path2D();
 const add=(to,x,y,d,w=1,h=1)=>to.addPath(new Path2D(d),new DOMMatrix([w,0,0,h,x,y]));
 const U='M0 0H33V90H53V0H86V98L65 119H18L0 101Z';
 add(p,47,0,'M0 0H72L88 15V46L75 57L88 68V103L70 119H0Z M33 25H54V47H33Z M33 70H54V94H33Z',1.13);
 add(p,154,0,U,1.12);add(p,177,127,'M0 0H25V15H0Z');add(p,258,0,'M0 0H39V119H0Z');
 add(q,20,166,'M0 0H69L89 20V99L69 119H0V70H-9V48H0Z M33 26V48H45V70H33V93H56V26Z');
 add(q,116,166,'M0 0H33V90H53V0H72V-14H96L90 12L86 14V98L65 119H18L0 101Z');
 add(q,211,166,'M0 20L20 0H75V-17H100L93 12L88 14V99L68 119H20L0 99Z M33 27V92H55V27Z M7 -32H42L57 -9H31Z');
 add(q,307,166,'M0 0H32L60 55V0H91V119H60L31 64V119H0Z');
 add(q,406,166,'M0 20 20 0H73L91 18V41H57V27H34V92H57V75H45V52H91V101L73 119H19L0 100Z');
 // Khối chữ phẳng, tách kênh màu và cắt lát kiểu nhiễu tín hiệu.
 g.lineJoin='miter';
 g.save();g.translate(-5,8);for(const l of [p,q]){g.strokeStyle=ink;g.lineWidth=20;g.stroke(l);g.fillStyle=ink;g.fill(l,'evenodd')}g.restore();
 const slices=[[-60,18,0],[18,30,9],[30,96,0],[96,106,-12],[106,196,0],[196,206,14],[206,238,0],[238,246,-9],[246,330,0]];
 for(const [y0,y1,dx] of slices){
  g.save();g.beginPath();g.rect(-120,y0,820,y1-y0);g.clip();g.translate(dx,0);
  for(const [l,fill] of [[p,'#f4fbff'],[q,'#ffe81f']]){
   for(const [o,c] of [[-6,'#22eaff'],[6,'#ff2a4d']]){g.save();g.translate(o+dx*.5,0);g.fillStyle=c;g.fill(l,'evenodd');g.restore()}
   g.fillStyle=fill;g.fill(l,'evenodd')
  }
  g.restore()
 }
 g.fillStyle='#22eaff';g.fillRect(24,302,150,5);g.fillStyle='#ff2a4d';g.fillRect(182,302,40,5);g.fillStyle='#ffe81f';for(let k=0;k<9;k++)poly([236+k*17,302,246+k*17,302,241+k*17,307,231+k*17,307],'#ffe81f')
}
drawIcons();titleArt();
