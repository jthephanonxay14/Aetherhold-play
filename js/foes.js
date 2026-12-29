"use strict";
/* foes.js: a drawn-by-hand look for every named enemy, so they can be told apart without reading the name.
   Only pictures: size, health and attacks stay in floor2.js and entities.js. Load AFTER floor2.js.
   Each painter draws one animal facing right, feet on the bottom row; f is the walking frame (0 or 1).
   The outline, the white flash version and the left-facing copy are made automatically. */
window.Foes=(function(){
/* ---------- Floor 4 bodies ---------- */
/* a long river lizard that runs on the water: fins like reed blades down its back */
function skimmer(x,f,s,o){const D=(c,a,b,r,q)=>disc(x,c,Math.round(a*s),Math.round(b*s),Math.round(r*s),Math.round(q*s)),B=(c,a,b,w,h)=>R(x,c,Math.round(a*s),Math.round(b*s),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)));const k=f?3:0;
  for(const[a,q]of[[13,-k],[27,k]]){B(o.d,a+q,16,2,5);B(o.d,a+q-1,20.5,5,1.5)}for(let i=0;i<13;i++)B(o.b,1+i,13-i*.25+Math.sin(i*.6+f*2)*1.2,2,1.5+i*.3);D(o.b,20,14,10,4);D(o.d,20,17,8,2);D(o.B,20,11,7,1);
  for(let i=0;i<6;i++){const h=5+Math.sin(i/5*Math.PI)*5;B(o.f,11+i*3.2,11-h,1.6,h);B(o.F,11+i*3.2,11-h,1.6,1.6)}
  for(const[a,q]of[[15,k],[29,-k]]){B(o.b,a+q,16,2.4,5);B(o.b,a+q-1,20.5,6,1.6)}D(o.b,32,11,5,3);B(o.b,34,10,8,3);B(o.B,31,8.4,8,1.4);B(o.d,35,12.6,7,1.2);B(o.e,33,9,2.2,2);B('#1e1418',34,9,1,2);o.more?.(D,B)}
/* all legs and beak, folded like an umbrella */
function heron(x,f,s,o){const D=(c,a,b,r,q)=>disc(x,c,Math.round(a*s),Math.round(b*s),Math.round(r*s),Math.round(q*s)),B=(c,a,b,w,h)=>R(x,c,Math.round(a*s),Math.round(b*s),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)));
  B(o.l,13,28,1.6,15);B(o.l,12,42.5,5,1.5);if(f){B(o.l,18,28,1.6,8);B(o.l,18,35,6,1.6)}else{B(o.l,19,28,1.6,15);B(o.l,18,42.5,5,1.5)}
  D(o.b,14,23,10,6);D(o.d,9,25,8,4);D(o.B,16,20,7,2);for(let i=0;i<4;i++)B(o.d,1+i*3,26+i*1.2,6,1.4);
  for(const[a,b]of[[20,18],[21,15],[20.5,12],[19.5,9],[20,6]])D(o.B,a,b,2,2);for(let i=0;i<4;i++)B(o.d,20+i%2,9+i*3,1.4,1.4);
  D(o.B,22,5,3.4,2.8);B(o.d,19,2.4,7,1.6);for(let i=0;i<3;i++)B(o.c,11+i*1.5,2+i*1.3,8-i,1.2);B(o.e,23,4.4,1.6,1.6);B(o.k,25,4.6,12,2);B(o.K,25,6.4,9,1.2);o.more?.(D,B)}
/* a flower as wide as a cart, open like a mouth */
function lily(x,f){const o=f?1:0,B=(...a)=>R(x,...a),D=(...a)=>disc(x,...a);D('#1c4a40',22,32,20,4);D('#3d7d42',21,31,18,3);D('#589a50',14,30,8,2);B('#1c4a40',28,29,10,1);
  for(const[a,b,r,q]of[[7,21+o,6,5],[37,21+o,6,5],[13,13,6,7],[31,13,6,7],[22,9-o,6,8]]){D('#8f3f66',a,b,r,q);D('#d9789a',a,b-1,r-1,q-2);D('#f6b6c6',a,b-2,Math.max(1,r-3),Math.max(1,q-4))}
  D('#5a1f3e',22,22,12,8);D('#2b0f1e',22,22,9,5);for(let i=0;i<7;i++){B('#fff3d6',14+i*2.5,17+Math.abs(i-3)*.6,1.6,3);B('#fff3d6',14+i*2.5,25-Math.abs(i-3)*.6,1.6,2)}B('#ffd45e',18,21,2,2);B('#ffd45e',25,21,2,2);
  D('#c25f86',12,27,8,3);D('#c25f86',32,27,8,3);D('#e58fac',22,29+o,9,3);B('#f6b6c6',17,28+o,10,1)}
/* a turtle with a garden on its shell */
function snapper(x,f){const k=f?2:0,B=(...a)=>R(x,...a),D=(...a)=>disc(x,...a);for(const[a,q]of[[11,-k],[34,k]]){B('#5c5236',a+q,28,7,7);B('#8a7a4e',a+q,28,7,2);B('#2f2a1c',a+q,34,8,1)}B('#5c5236',1,26,6,3);
  D('#4a2c22',23,20,19,11);D('#74402c',23,18,17,9);D('#8f553a',20,15,12,5);for(const[a,b]of[[12,16],[21,12],[31,16],[22,21]]){B('#4a2c22',a,b,7,1);B('#4a2c22',a,b,1,5);B('#ad704c',a+1,b+1,4,1)}
  D('#2c6236',15,10,8,3);D('#3d7d42',26,9,9,3);D('#589a50',22,7,6,2);B('#f2a6b8',14,6,2,2);B('#f2a6b8',30,6,2,2);B('#86bf66',20,3,1,5);B('#86bf66',24,2,1,5);B('#4a2c22',4,26,39,3);B('#c98d63',6,28,34,1);
  D('#8a7a4e',45,21,8,7);D('#a8976a',44,18,6,3);B('#5c5236',40,25,14,3);B('#fff3d6',50,24,2,3);B('#2b1a22',49,18,3,3);B('#ffb03a',50,18,2,2);B('#d8c690',50,21,4,2)}
/* Morvane: a river crab that has grown into the lock it lives in. A broken water wheel turns on its back. In the second half the wheel runs again */
function undertow(rage){const E=rage?['#ff5a3a','#ffd9a0']:['#6fe0d0','#eafff8'];return make(116,88,(x,f)=>{const o=f?2:0,B=(...a)=>R(x,...a),D=(...a)=>disc(x,...a);
  D('#3a2018',56,34,31,31);D('#6d3626',56,34,29,29);D('#2a1512',56,34,22,22);for(let i=0;i<8;i++){const a=i*Math.PI/4+(f?.2:0);for(let r=6;r<31;r++)B(r%7?'#8a5038':'#5a3426',56+Math.cos(a)*r-2,34+Math.sin(a)*r-2,4,4);B('#b5714e',56+Math.cos(a)*30-4,34+Math.sin(a)*30-4,8,8);if(rage)B('#bfeee4',56+Math.cos(a)*33-2,34+Math.sin(a)*33-2,5,5)}
  D('#3a2018',56,34,7,7);D(E[0],56,34,4,4);D(E[1],55,33,2,2);
  for(const s of[-1,1])for(let i=0;i<3;i++){const q=(i+f)%2*3;for(let j=0;j<16;j++)B('#28535c',56+s*(22+j+i*4),62+i*4+(j<8?-j*.6:(j-16)*.6)+q,4,4);B('#1a3840',56+s*(38+i*4),62+i*4+q,4,12-i*2)}
  D('#1a3840',56,64,30,15);D('#28535c',56,61,28,13);D('#3b7a80',54,56,22,7);D('#5fa8a2',50,53,12,3);for(let i=0;i<6;i++){D('#1a3840',35+i*8,68,3,2);B('#7fc4b8',34+i*8,66,2,1)}
  B('#4d6b3c',34,49,14,4);B('#6f9a45',36,48,8,2);B('#4d6b3c',66,51,12,4);for(let i=0;i<5;i++)B('#3d7d42',36+i*9,52,2,6+i%3*3);
  for(const s of[-1,1]){const cx=56+s*41,cy=50-(s>0?o:-o);for(let j=0;j<14;j++)B('#28535c',56+s*(25+j)-3,60-j*.5,6,6);D('#1a3840',cx,cy,14,12);D('#c2563c',cx,cy-1,12,10);D('#e07a52',cx-2,cy-4,7,4);B('#1a3840',cx-2,cy-14,5,13);for(const q of[-1,1]){B('#c2563c',cx+q*7-3,cy-17,6,10);B('#e07a52',cx+q*7-3,cy-17,2,8);B('#fff3d6',cx+q*4-1,cy-12,2,3)}}
  for(const a of[48,63]){B('#28535c',a,46-o,4,10);D('#1a3840',a+2,45-o,4,4);D(E[0],a+2,45-o,3,3);B(E[1],a+2,43-o,2,2)}
  B('#1a3840',46,68,22,5);for(let i=0;i<5;i++)B('#c2563c',47+i*4,69+(i+f)%2,3,6)})}
/* ---------- Floor 5 bodies ---------- */
const scaled=(x,s)=>[(c,a,b,r,q)=>disc(x,c,Math.round(a*s),Math.round(b*s),Math.round(r*s),Math.round(q*s)),(c,a,b,w,h)=>R(x,c,Math.round(a*s),Math.round(b*s),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)))];
/* a knight that kept its oath longer than its flesh: tall shield, long blade, a torn cloak */
function oathbound(x,f,s,o){const[D,B]=scaled(x,s),k=f?2:0;
  for(let i=0;i<20;i++)B(i%5?o.c:o.C,9-i*.18+Math.sin(i*.5+f*2)*.8,16+i,9,1.2);
  for(const[a,q]of[[17,-k],[24,k]]){B(o.b,a+1,31,2.4,11+q*.5);B(o.d,a,36+q*.5,4.4,6);B(o.m,a-.5,41+q*.5,6.5,3)}
  B(o.d,14,17,16,16);B(o.m,15,17,14,14);B(o.M,16,18,3,11);for(let i=0;i<3;i++){B(o.b,20,21+i*3.2,8,1.5);B('#2b1a22',20,22.6+i*3.2,8,1.4)}B(o.c,14,31,16,3);
  D(o.m,13,18,4,3);D(o.M,12.5,17,3,1.6);D(o.m,31,18,4,3);
  D(o.b,23,10,7,6.4);B(o.B,19,5,7,3);B('#2b1a22',22,9,3,3);B('#2b1a22',27,9,2.6,3);B(o.e,23,10,1.6,1.6);B(o.e,27.6,10,1.4,1.6);B('#2b1a22',22,14,8,1);for(let i=0;i<4;i++)B(o.b,22.5+i*2,14.4,1.2,2);
  D(o.d,20,6,8,4.4);D(o.m,20,5,7,3.6);B(o.M,15,3.4,7,1.6);B(o.d,14,8,4,8);B(o.C,18,0,2,4);
  B(o.b,33,19,2.2,8);B(o.d,32,25,5,3);B(o.M,34,4-k,3,23);B('#ffffff',34,4-k,1,21);B(o.d,30.5,24,10,2);
  B(o.d,4,18+k*.5,12,20);B(o.m,5,19+k*.5,10,17);B(o.M,5,19+k*.5,2,16);B(o.C,9,20+k*.5,2.4,14);B(o.C,6.4,25+k*.5,8,2.4);D(o.d,10,38+k*.5,4,2);o.more?.(D,B)}
/* what is left in an alley when the lamp goes out: a hood, two eyes and very long hands */
function shade(x,f,s,o){const[D,B]=scaled(x,s),k=f?1.5:0;
  for(let i=0;i<26;i++){const w=8+i*.3+Math.sin(i*.6+f*2)*1.4;B(i%6?o.b:o.d,20-w,14+i,w*2,1.2);B(o.B,20-w,14+i,2.4,1.2)}for(let i=0;i<6;i++)B(o.b,6+i*5,38+(i+f)%2*1.6,3,3);
  D(o.d,20,11,10,9);D(o.b,20,10,9,8);D(o.B,16,6,5,3);D('#07060f',22,12,6.4,5.6);B(o.e,18.6,11,3,2.4);B(o.e,24.6,11,3,2.4);B(o.E,19.6,11,1,1);B(o.E,25.6,11,1,1);
  for(const[a,q]of[[4,k],[33,-k]]){B(o.b,a,18+q,3.4,13);B(o.h,a,30+q,3.4,3);for(let i=0;i<3;i++)B(o.h,a-1+i*2,33+q,1,5)}o.more?.(D,B)}
/* a stretch of street that stood up, with a lamp post still in its back */
function cobbleback(x,f){const[D,B]=scaled(x,1),k=f?2:0,st=(a,b,w,h,c)=>{B('#2b2a3a',a-1,b-1,w+2,h+2);B(['#55566c','#6b6d86','#8587a0'][c],a,b,w,h);B('#aeb0c4',a,b,w,2);B('#3f4054',a,b+h-2,w,2)};
  B('#2b2a3a',14,0,3,18);B('#565a70',15,0,1,18);B('#2b2a3a',10,0,11,9);B('#ffc25a',12,1,7,6);B('#fff2c4',14,2,3,3);
  st(14,34-k*.5,10,13,0);st(34,34,10,13-k*.5,0);st(10,14,36,21,1);for(const[a,b,w,h,c]of[[11,15,11,8,2],[24,14,12,7,1],[37,16,8,9,2],[13,25,13,8,1],[28,23,15,10,0]])st(a,b,w,h,c);
  st(1,19+k,10,12,1);st(0,30+k,13,11,2);st(46,19-k,10,12,0);st(45,30-k,13,11,1);st(28,5,17,12,2);B('#17161f',31,9,13,5);B('#7fe0c8',34,10,3,3);B('#7fe0c8',40,10,3,3);B('#eafff8',35,10,1,1);
  for(const[a,b,w]of[[12,13,8],[30,4,7],[2,29+k,6],[39,33,7]]){B('#3a6a50',a,b,w,2);B('#5f9a74',a+1,b,w-3,1)}}
/* it still walks its round with the lantern */
function wraith(x,f){const[D,B]=scaled(x,1),k=f?1:0;for(let i=0;i<30;i++){const w=9-Math.max(0,i-12)*.22,q=Math.sin(i*.35+f*2.4)*Math.max(0,i-8)*.16;B(i%7<5?'#8fb8cc':'#6f98b4',17-w+q,15+i,w*2,1);B('#d8f4ff',17-w+q,15+i,3,1);if(i>22)B('#5a7fa0',15+q,15+i,4,1)}
  D('#6f98b4',17,10,8,8);D('#b8dcea',16,8,7,6);D('#1a2a3c',19,11,5,5);B('#fff',17,10,2,3);B('#fff',21,10,2,3);B('#5a7fa0',9,2,15,3);B('#8fb8cc',12,0,9,3);
  B('#8fb8cc',24,19+k,8,4);B('#d8f4ff',30,18+k,3,3);B('#33404f',32,16+k,1,6);B('#33404f',28,21+k,10,2);B('#ff9b3a',29,23+k,8,9);B('#ffe08a',30,24+k,6,7);B('#fff',32,25+k,2,4);B('#33404f',28,32+k,10,2);B('#33404f',29,23+k,1,9);B('#33404f',36,23+k,1,9)}
/* a bat from the dead wood, as grey as the bark */
function ashwing(x,f){const[D,B]=scaled(x,1);for(const s of[-1,1]){for(let i=0;i<17;i++){const h=f?Math.abs(Math.sin(i*.55))*4+7-i*.2:Math.abs(Math.sin(i*.55))*4+5,y=f?12+i*.35:11-i*.55;B(i%5===0?'#8a7a98':'#544a66',21+s*(3+i)-(s<0?1:0),y,1.4,h)}}
  D('#3d3550',21,14,6,7);D('#6e6284',20,12,4,4);D('#544a66',21,8,5,4.4);B('#544a66',16,1,3,6);B('#544a66',23,1,3,6);B('#d98aa0',17,3,1,3);B('#d98aa0',24,3,1,3);B('#ffb03a',18,7,2,2);B('#ffb03a',23,7,2,2);B('#fff',19,11,1,2);B('#fff',23,11,1,2);B('#3d3550',18,20,2,4);B('#3d3550',23,20,2,4)}
/* Old Bastion: a corner of the city wall that walks, gatehouse for a chest, and the lost bell of the church hanging in it. In the second half the bell glows */
function bastion(rage){const W1=['#3a3a50','#5a5b74','#74768f','#9496ac','#c3c4d2'],G=rage?['#a82a1c','#ff6a3a','#ffe0a0']:['#7a5420','#d9a040','#ffe9a8'];return make(128,112,(x,f)=>{const o=f?2:0,B=(...a)=>R(x,...a),D=(...a)=>disc(x,...a);
  const st=(a,b,w,h,c)=>{B('#24243a',a-1,b-1,w+2,h+2);B(W1[c],a,b,w,h);for(let y=0;y<h;y+=6)for(let u=(y/6%2)*-5;u<w;u+=10){const l=Math.max(0,u),r=Math.min(w,u+9);if(r>l){B(W1[Math.min(4,c+((u+y)%4===0?1:0))],a+l,b+y,r-l,Math.min(5,h-y));B(W1[Math.min(4,c+1)],a+l,b+y,r-l,1)}}B(W1[0],a+w-3,b,3,h)};
  const cren=(a,b,w)=>{for(let u=0;u<w;u+=8){B('#24243a',a+u-1,b-6,7,7);B(W1[3],a+u,b-5,5,6);B(W1[4],a+u,b-5,5,1)}};
  st(36,82-o*.5,22,29,1);st(72,82,22,29-o*.5,1);st(34,102,26,9,2);st(70,102,26,9,2);
  st(28,32,74,54,2);cren(29,32,74);D('#24243a',65,58,21,20);D(W1[3],65,58,19,18);D('#14131f',65,59,16,16);B('#14131f',49,59,33,24);
  B('#4a3a28',63,40,4,8);D('#24243a',65,59+o*.5,12,11);B('#24243a',52,64+o*.5,27,8);D(G[0],65,58+o*.5,11,9);D(G[1],64,57+o*.5,10,8);B(G[1],54,62+o*.5,23,6);B(G[2],58,51+o*.5,3,15);B(G[0],54,67+o*.5,23,2);D(G[2],65,73+o*.5,3,3);
  for(let i=0;i<4;i++){B('#24243a',50+i*9,76,3,9);B('#8c8a94',51+i*9,76,1,9)}
  st(2,36+o,25,24,1);cren(3,36+o,24);st(4,60+o,19,22,2);st(0,80+o,27,20,3);for(let i=0;i<4;i++)B('#24243a',2+i*6,94+o,1,6);
  st(103,36-o,24,24,1);cren(104,36-o,22);st(105,60-o,19,22,1);st(101,80-o,27,20,2);for(let i=0;i<4;i++)B('#24243a',104+i*6,94-o,1,6);
  st(48,8,34,25,3);for(let y=0;y<9;y++)B(y%4?'#39405c':'#2b3048',46+y*2,8-y,38-y*4,1);B('#14131f',53,17,25,8);for(const a of[56,69]){B(G[1],a,18,7,5);B(G[2],a+1,19,3,2)}B('#24243a',60,28,11,2);
  for(const[a,b,on]of[[9,43,1],[112,42,1],[34,40,0],[91,40,1],[34,66,1],[91,68,0]]){B('#24243a',a,b,7,9);B(on?'#ffc25a':'#232438',a+1,b+1,5,7);if(on)B('#fff2c4',a+2,b+2,2,3)}
  for(const[a,b,w]of[[30,31,16],[80,31,18],[3,35+o,11],[108,59-o,12],[50,33,9],[36,85,12]]){B('#3a6a50',a,b,w,3);B('#5f9a74',a+1,b,w-4,1);B('#3a6a50',a+w/3,b+3,2,5)}
  if(rage)for(const[a,b]of[[42,44],[88,56],[14,68],[112,70],[60,12]])for(let i=0;i<6;i++){B('#24243a',a+i-(i%2)*2,b+i*2,3,2);B(G[1],a+i-(i%2)*2+1,b+i*2,1,2)}})}
/* Boomwell: a clay-red toad the size of a shed. puff: the throat is full of air. rage: it glows */
function toad(puff,rage){return make(116,84,(x,f)=>{const o=f?1:0,B=(...a)=>R(x,...a),D=(...a)=>disc(x,...a),E=rage?'#ff5a3a':'#ffd45e';
  B('#3d1c14',88,58,10,20);B('#5e2d1e',88,58,4,18);B('#3d1c14',86,76,20,6);B('#5e2d1e',86,76,18,1);D('#5e2d1e',20,62,18,16);D('#4a2216',48,50+o,42,30);D('#8c4a2c',48,47+o,41,28);D('#a95c36',44,41+o,35,20);D('#c67a48',38,34+o,22,9);
  for(const[a,b,r]of[[20,38,4],[32,27,5],[46,24,4],[30,44,4],[50,37,5],[62,30,3],[14,50,3],[44,54,3]]){D('#4a2216',a,b+o,r,r-1);D('#2f8f86',a,b-1+o,r-1,r-2);B('#7fd0c0',a-1,b-2+o,2,1)}
  for(const[a,b,w]of[[24,20,14],[38,16,16],[14,30,9]]){B('#2c6236',a,b+4+o,w,4);B('#589a50',a+1,b+3+o,w-3,2)}for(const[a,h]of[[27,7],[33,10],[44,8],[50,6]])B('#3d7d42',a,20-h+o,2,h+2);
  D('#8c4a2c',80,34+o,27,19);D('#a95c36',78,29+o,23,12);B('#3d1c14',62,44+o,46,2);B('#3d1c14',60,42+o,4,3);B('#c67a48',66,40+o,38,1);B('#3d1c14',101,31+o,2,2);B('#3d1c14',96,30+o,2,2);
  const s=rage?['#8c2a20','#e4674a','#ffc29a']:['#a88a5e','#dcc698','#f6ead0'];if(puff){D(s[0],86,60,25,20);D(s[1],86,58,24,18);D(s[2],82,53,14,9);for(let i=0;i<4;i++)B(s[0],72+i*8,64+i%2*2,6,1)}else{D(s[0],82,53,20,9);D(s[1],82,51,19,8);for(let i=0;i<3;i++)B(s[0],68+i*9,54,7,1)}
  for(const[a,c]of[[66,'#a95c36'],[92,'#8c4a2c']]){D('#4a2216',a,17+o,11,11);D(c,a,17+o,10,10);D('#2b1a22',a+2,17+o,8,7);D(E,a+2,17+o,7,6);B('#2b1a22',a-3,16+o,11,3);B('#fff',a+4,13+o,2,2)}
  D('#8c4a2c',22,60,17,14);D('#a95c36',20,56,12,8);for(const[a,b]of[[14,58],[25,63]]){D('#4a2216',a,b,3,2);D('#2f8f86',a,b-1,2,1)}B('#5e2d1e',10,75,32,7);B('#a95c36',10,75,30,2);for(const a of[34,39,44])B('#5e2d1e',a,78,3,4);
  B('#5e2d1e',62-o*2,58,13,22);B('#8c4a2c',63-o*2,58,9,20);B('#a95c36',63-o*2,58,3,18);B('#5e2d1e',58-o*2,78,24,5);B('#a95c36',58-o*2,78,22,1);for(const a of[72,77,81])B('#5e2d1e',a-o*2,79,3,4)})}
/* Vesper: a thin giant in a keeper's coat, a wicker hood with nobody inside, and a lantern on a crook. In the second half the glass is broken and burns red */
function keeper(rage){const L=rage?['#7a1f1a','#ff5a3a','#ffd9a0']:['#0f4a60','#5ad0ff','#eaffff'];return make(86,100,(x,f)=>{const o=f?2:0,B=(...a)=>R(x,...a),D=(...a)=>disc(x,...a);
  for(let i=0;i<48;i++){const w=12+i*.32+Math.sin(i*.5+f*2)*1.2,y=50+i,c=36;B('#1b2433',c-w,y,w*2,1);B('#2c3a50',c-w+1,y,w*.8,1);B('#3d4f6b',c-w+2,y,3,1);if(i%9<5)B('#141b27',c+4+i*.12,y,2,1);if(i>38&&(i+f)%3===0)B('#0f141d',c-w+i%7*5,y,4,1)}      // the coat, worn to threads
  D('#2c3a50',36,46,17,10);D('#3d4f6b',32,43,12,6);B('#7a6648',22,49,29,3);B('#a88d62',22,49,29,1);for(let i=0;i<5;i++)B('#4d6b3c',22+i*6,45+i%2*3,4,2);
  B('#1b2433',46,46,18+o,7);B('#2c3a50',46,46,18+o,3);D('#c3b79c',66+o,49,3,3);                                       // the arm that holds the light
  B('#1b2433',15,48,7,22);B('#3d4f6b',15,48,2,22);for(let i=0;i<4;i++)B('#c3b79c',14+i*2,70,1,6+i%2*2);
  D('#5a4630',36,24,14,16);D('#7a6048',33,21,10,11);for(let i=0;i<7;i++){B('#3c2e20',24+i*4,12+Math.abs(i-3)*2,1,24-Math.abs(i-3)*3);B('#a08060',22,14+i*4,26,1)}      // woven hood
  D('#0b0e14',40,27,9,10);B(L[1],38,25,3,3);B(L[1],45,25,3,3);B(L[2],39,25,1,1);B(L[2],46,25,1,1);
  for(const[a,b,h]of[[26,6,9],[31,1,12],[37,0,11],[43,3,9]])B('#5a4630',a,b,2,h);B('#7a6048',24,4,4,2);B('#7a6048',43,2,5,2);
  const a=68+o;B('#4a3a28',a,8,3,88);B('#7a6048',a,8,1,88);B('#4a3a28',a-2,6,14,3);B('#4a3a28',a+10,6,3,7);                // the crook
  B('#5c6a7a',a+7,12,9,2);B('#33404f',a+4,14,15,3);B('#33404f',a+4,34,15,3);B('#8b9bb0',a+4,14,15,1);B(L[0],a+5,17,13,17);D(L[1],a+11,26,4,6);D(L[2],a+11,27,2,3);B('#33404f',a+5,17,1,17);B('#33404f',a+17,17,1,17);
  if(rage){B('#2b1a22',a+7,18,1,5);B('#2b1a22',a+8,22,3,1);B('#2b1a22',a+14,28,1,5);for(let i=0;i<4;i++)B(i%2?L[1]:L[2],a+3+i*5,10-(i*3+f*2)%5,1,3)}})}
function make(w,h,paint){
  return[0,1].map(f=>{
    const[a,x]=mk(w,h);paint(x,f);
    const px=x.getImageData(0,0,w,h).data,solid=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&px[(j*w+i)*4+3]>0;
    const out=flip=>{const[c,g2]=mk(w+2,h+2),[l,g3]=mk(w+2,h+2);
      for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){const on=solid(i,j);
        if(!on&&!(solid(i-1,j)||solid(i+1,j)||solid(i,j-1)||solid(i,j+1)))continue;
        const o=(j*w+i)*4,X=flip?w-i:i+1;R(g2,on?`rgb(${px[o]},${px[o+1]},${px[o+2]})`:'#2b1a22',X,j+1);R(g3,'#fff',X,j+1)}
      c.flash=l;return c};
    return[out(false),out(true)]})}

/* ---------- wolves: one body, scaled by s, then dressed ---------- */
function wolf(x,f,s,o){
  const D=(c,a,b,r,q)=>disc(x,c,Math.round(a*s),Math.round(b*s),Math.round(r*s),Math.round(q*s)),B=(c,a,b,w,h)=>R(x,c,Math.round(a*s),Math.round(b*s),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)));
  const st=f?2:0,leg=(c,a,k)=>{B(c,a+k,22,3,7);B(c,a+k,27.5,4.5,2)};
  leg(o.d,11,-st);leg(o.d,30,st);                                    // far legs
  D(o.b,6,14,6,3);D(o.B,3,11,3,3);                                   // tail
  D(o.b,18,17,11,6);D(o.d,20,20,9,3);D(o.B,17,13.5,9,2);             // body, belly, back
  D(o.b,29,16,8,7);D(o.B,29,12,6,3);                                 // chest
  leg(o.b,14,st);leg(o.b,27,-st);
  B(o.d,34,1,3,6);B(o.b,38,1,3,6);                                   // ears
  D(o.b,38,10,6,5);D(o.B,37,7,4,1);B(o.b,42,9,6,4);B(o.d,42,13,5,2);B('#1e1418',47,8.5,2,2);
  B(o.e,40,8,2,2);B('#f6efe0',43,13,1,2);B('#f6efe0',46,13,1,2);
  o.more?.(D,B)}
/* ---------- Floor 3 bodies ---------- */
function lynx(x,f,s,o){
  const D=(c,a,b,r,q)=>disc(x,c,Math.round(a*s),Math.round(b*s),Math.round(r*s),Math.round(q*s)),B=(c,a,b,w,h)=>R(x,c,Math.round(a*s),Math.round(b*s),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)));
  const st=f?3:0,leg=(c,a,k)=>{B(c,a+k,18,3.4,10);B(c,a+k,26,5,2.4)};
  leg(o.d,10,-st);leg(o.d,28,st);D(o.b,4,12,3,2);B(o.s,1,10,3,3);
  D(o.b,18,15,13,5);D(o.B,17,12,10,2);D(o.d,20,18,9,2);D(o.b,8,16,5,6);D(o.b,29,15,6,6);
  for(const[a,b]of[[12,13],[16,15],[20,12],[24,15],[10,17],[27,12]])B(o.s,a,b,2,1.4);
  leg(o.b,12,st);leg(o.b,30,-st);
  B(o.d,31,0,3,6);B(o.b,38,0,3,6);B(o.s,31,-1,1.4,2.6);B(o.s,39.6,-1,1.4,2.6);
  D(o.b,36,9,6,5);D(o.B,35,6,4,1);D(o.B,38,12,5,2);B(o.B,31,12,3,5);B('#2b1a22',42,9.5,1.6,1.4);B(o.e,38,8,2,1.6);
  o.more?.(D,B)}
function moth(x,f,s,o){
  const D=(c,a,b,r,q)=>disc(x,c,Math.round(a*s),Math.round(b*s),Math.max(0,Math.round(r*s)),Math.max(0,Math.round(q*s))),B=(c,a,b,w,h)=>R(x,c,Math.round(a*s),Math.round(b*s),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)));
  const y=f?14:9;D(o.d,8,y+7,6,4);D(o.d,29,y+7,6,4);D(o.w,8,y,7,6);D(o.w,29,y,7,6);D(o.W,8,y-1,5,3);D(o.W,29,y-1,5,3);B(o.d,3,y+3,9,1);B(o.d,25,y+3,9,1);
  D(o.b,18.5,13,5,5);D(o.W,18.5,16,5,2);D(o.l,18.5,22,4.4,6);D(o.L,18.5,22,2.4,3.6);B(o.d,15,25,8,1);B(o.d,15,20,8,1);
  B(o.eye,20,10,2.4,2.4);B(o.eye,15.6,10,2,2.4);B(o.d,15,4,1,5);B(o.d,13,2,2,2.4);B(o.d,21,4,1,5);B(o.d,22,2,2,2.4);
  o.more?.(D,B)}
const W={
  /* thorns grow all along its back, long fangs */
  thornfang:make(52,32,(x,f)=>{const s=1;x.translate(0,2);wolf(x,f,s,{b:'#3f5f34',B:'#6f9a48',d:'#2b4028',e:'#ff5747',more(D,B){
    for(const[a,b,h]of[[7,10,5],[12,9,7],[17,8,9],[22,7,9],[27,6,8],[32,4,6]]){B('#e8d9b0',a,b-h+4,2,h);B('#c23b55',a,b-h+3,2,2)}
    B('#8c3a4a',20,16,1,4);B('#8c3a4a',24,15,1,5);B('#f6efe0',43,13,2,5);B('#f6efe0',46.5,13,1,4)}})}),
  /* the three alphas: a scarred grey, a maned red, a black one with a white blaze */
  alpha1:make(42,26,(x,f)=>wolf(x,f,.84,{b:'#7d8592',B:'#b4bcc6',d:'#525966',e:'#ffd45e',more(D,B){
    B('#d9626a',36,4,1.2,9);B('#d9626a',18,13,1.2,7);B('#d9626a',22,12,1.2,7);B('#525966',38,1,3,3);x.clearRect(31,0,5,2)}})),
  alpha2:make(42,26,(x,f)=>wolf(x,f,.84,{b:'#a04a2c',B:'#d67a3e',d:'#6b2c22',e:'#fff3a0',more(D,B){
    for(const[a,b,h]of[[21,9,7],[24,7,10],[27,6,14],[30,6,16],[33,9,12]])B('#e8a04a',a,b,3,h);for(const[a,b,h]of[[22,12,7],[26,10,12],[31,12,11]])B('#ffc86a',a,b,1.3,h);B('#ffc86a',0,9,4,3)}})),
  alpha3:make(42,26,(x,f)=>wolf(x,f,.84,{b:'#2f2f42',B:'#4d4d68',d:'#1f1f2e',e:'#7fe3f0',more(D,B){
    B('#f6efe0',36,5,2,3);B('#f6efe0',41,9,6,1.3);B('#f6efe0',10,11.5,19,1.5);D('#f6efe0',30,20,4,3);B('#f6efe0',0,9,4,4);B('#f6efe0',14,27,5,2);B('#f6efe0',27,27,5,2)}})),
  /* huge, pale and shaggy, with a great ruff and a flower crown of briar */
  mother:make(62,40,(x,f)=>{x.translate(0,3);wolf(x,f,1.22,{b:'#c9c3d6',B:'#f4f0fa',d:'#8a83a0',e:'#c23bd0',more(D,B){
    for(const[a,b,h]of[[18,10,11],[21,9,15],[24,8,18],[27,8,19],[30,9,18],[33,12,13]])B('#e4dff0',a,b,3.4,h);      // ruff: long uneven locks
    for(const[a,b,h]of[[20,13,8],[23,17,8],[26,11,12],[29,18,8],[32,14,9]])B('#a9a2bf',a,b,1,h);
    D('#e4dff0',4,14,6,3);D('#e4dff0',2,18,2,5);B('#a9a2bf',1,18,1,5);B('#f4f0fa',3,12,6,1);
    for(const a of[10,13,16])B('#e4dff0',a,21,2,4);
    B('#4f7a42',34,5,8,1.5);B('#e4574a',34,4,1.8,1.8);B('#ffd45e',37.2,4,1.8,1.8);B('#e4574a',40.4,4,1.8,1.8);
B('#8a5aa0',44,8,1,4)}})}),

  /* a tall ghost of a mushroom: wide drooping cap, veil, hollow face, glowing spots */
  palecap:make(46,44,(x,f)=>{const o=f?1:0,D=(...a)=>disc(x,...a),B=(...a)=>R(x,...a);
    for(const[a,h]of[[14,5],[19,7],[24,7],[29,5]])B('#b9b0c9',a+(f?1:-1),43-h,3,h);
    D('#d8d0e4',23,30,8,10);D('#f1ecf8',21,28,5,8);D('#b9b0c9',23,38,9,3);
    B('#2a1c38',18,25,4,5);B('#2a1c38',25,25,4,5);B('#7fe3f0',19,27,2,2);B('#7fe3f0',26,27,2,2);B('#2a1c38',21,33,5,3);
    B('#d8d0e4',10,27+o,5,3);B('#d8d0e4',8,29+o,3,6);B('#d8d0e4',31,27-o,5,3);B('#d8d0e4',35,29-o,3,6);
    D('#8a7ba8',23,17,20,4);D('#cfc4e2',23,12,21,8);D('#f1ecf8',19,8,13,5);D('#fff',15,6,5,2);
    for(const[a,b,r]of[[8,13,2],[17,10,3],[28,8,2],[35,13,3],[25,15,2]]){D('#4fb8cc',a,b,r,r);D('#b8f6ff',a,b,r-1,r-1)}
    for(const[a,h]of[[4,6],[9,9],[14,5],[32,5],[37,9],[42,6]])B(a%2?'#cfc4e2':'#b3a6cc',a,19,1,h);
    D('#b184cc',39,38,3,1);B('#f1ecf8',38,39,3,4);D('#b184cc',7,39,3,1);B('#f1ecf8',6,40,3,3)}),

  /* a walking piece of swamp: a hunched shell of mud and moss with a dead tree on it, and a burning heart */
  mireback:make(58,48,(x,f)=>{const o=f?1:0,D=(...a)=>disc(x,...a),B=(...a)=>R(x,...a);
    B('#5a4634',21,0,3,14);B('#5a4634',15,3,7,2);B('#5a4634',14,0,2,5);B('#5a4634',23,6,7,2);B('#5a4634',29,2,2,6);
    B('#4a3a30',12,37-o,9,11+o);B('#4a3a30',31,37,9,11-o);B('#77624c',11,45-o,11,3);B('#77624c',30,45-o,12,3);
    D('#5c4a3a',25,27,21,14);D('#77624c',23,23,17,9);D('#4f7a42',22,17,16,5);D('#7fae4a',19,15,11,3);
    for(const[a,h]of[[6,8],[11,6],[16,9],[30,7],[35,5],[40,8]])B(a%2?'#7fae4a':'#4f7a42',a,20,2,h);
    D('#2b1a22',28,31,7,7);D('#d9622e',28,31,6,6);D('#ffb45e',28,31,4,4);D('#fff0b0',27,30,1,2);for(const[a,b]of[[17,29],[38,34],[20,36]])B('#ff8a3a',a,b,4,1);
    D('#77624c',46,25,8,7);D('#5c4a3a',47,29,6,3);D('#4f7a42',45,19,7,2);B('#ffd45e',45,24,3,2);B('#ffd45e',50,24,3,2);B('#2b1a22',46,29,7,1);
    D('#5c4a3a',45,39-o,6,7);D('#77624c',44,37-o,4,4);D('#5c4a3a',4,37+o,4,7);D('#77624c',4,35+o,3,4);
    D('#e4574a',36,13,3,1);B('#f6efe0',35,14,3,3);D('#e4574a',10,16,3,1);B('#f6efe0',9,17,3,3)}),

  /* a carved guardian: brick body, crested helm, blue rune eyes, torn cloak, stone shield and hammer */
  captain:make(56,48,(x,f)=>{const o=f?1:0,B=(...a)=>R(x,...a);
    B('#2f4a7a',12,17,10,24);B('#24385e',12,17,3,27);B('#2f4a7a',16,41,3,4);
    B('#6d6a7a',19,37,8,11-o);B('#6d6a7a',31,37,8,10+o);B('#a5a1b0',18,44,10,4);B('#a5a1b0',30,44,10,4);
    B('#8f8b9c',17,18,24,20);B('#b9b5c4',17,18,24,3);for(const[y,k]of[[23,0],[28,4],[33,0]]){B('#625f70',17,y,24,1);for(let i=k+20;i<41;i+=8)B('#625f70',i,y+1,1,4)}
    B('#5aa8e8',27,25,4,8);B('#c8ecff',28,26,2,6);B('#5aa8e8',25,28,8,2);
    B('#a5a1b0',21,6,16,12);B('#c9c5d2',21,6,16,3);B('#3a3546',24,11,13,4);B('#7fd8ff',26,12,3,2);B('#7fd8ff',32,12,3,2);B('#c9a24a',21,15,16,2);
    B('#b5303c',19,1,14,3);B('#e4574a',22,0,12,2);B('#b5303c',17,3,5,8);
    B('#8f8b9c',38,19,8,6);B('#8f8b9c',42,24-o,5,8);B('#6b4a35',44,8-o,3,30);B('#77748a',39,3-o,14,9);B('#b9b5c4',39,3-o,14,2);B('#c9a24a',44,3-o,3,9);
    B('#77748a',4,20+o,14,17);B('#b9b5c4',4,20+o,14,2);B('#c9a24a',9,22+o,4,13);B('#c9a24a',6,26+o,10,3);B('#77748a',7,37+o,8,3)}),

  /* Old Grimtusk (Floor 1): scarred hide, a stiff mane and tusks as long as its head */
  grimtusk:make(48,34,(x,f)=>{const o=f?2:0,D=(...a)=>disc(x,...a),B=(...a)=>R(x,...a);
    B('#3a2c2a',10-o,25,5,9);B('#3a2c2a',28+o,25,5,9);
    D('#6e5a52',19,18,16,10);D('#4a3a36',20,24,13,4);D('#8d766a',17,12,11,3);B('#4a3a36',1,14,3,2);B('#4a3a36',0,16,2,4);
    for(const[a,h]of[[8,4],[12,6],[16,7],[20,8],[24,8],[28,7],[32,5]]){B('#2a1e20',a,11-h,3,h+1);B('#a8503a',a,10-h,2,2)}
    B('#4a3a36',14+o,26,5,8);B('#4a3a36',24-o,26,5,8);
    D('#6e5a52',34,19,9,8);D('#8d766a',33,14,6,2);B('#4a3a36',28,7,4,6);B('#e59a8b',42,18,4,6);B('#6b3a3a',44,19,1,2);B('#6b3a3a',44,22,1,1);
    B('#ff5747',37,15,3,2);B('#e0a08c',34,11,1,9);B('#e0a08c',14,15,1,8);B('#e0a08c',18,14,1,8);
    B('#fff3d6',37,24,4,3);B('#fff3d6',40,22,3,3);B('#fff3d6',42,17,3,3);B('#fff3d6',43,12,2,6);B('#d9c79a',37,26,4,1)}),

  /* Silvermane (Floor 1, rare): a white boar the size of a cart, with a mane like frost and blue eyes */
  silvermane:make(54,38,(x,f)=>{const o=f?2:0,D=(...a)=>disc(x,...a),B=(...a)=>R(x,...a);
    B('#8d99ad',11-o,28,5,10);B('#8d99ad',31+o,28,5,10);
    D('#cfd8e6',21,21,18,11);D('#a3b0c4',22,28,14,4);D('#f3f7fd',18,14,12,4);B('#a3b0c4',1,16,3,2);B('#dfe9ff',0,18,2,6);
    B('#a3b0c4',15+o,29,5,9);B('#a3b0c4',26-o,29,5,9);B('#5f6c82',15+o,36,5,2);B('#5f6c82',26-o,36,5,2);
    for(const[a,b,h]of[[10,10,9],[14,7,13],[18,4,16],[22,2,20],[26,1,23],[30,3,22],[34,7,15]]){B('#8fb8d8',a,b,4,h);B('#eef6ff',a,b,2,h-3);B('#fff',a,b-1,1,4)}
    D('#cfd8e6',39,22,10,9);D('#f3f7fd',38,16,7,3);B('#a3b0c4',32,9,4,7);B('#e6b8c0',48,21,5,7);B('#7d5f70',50,22,1,2);B('#7d5f70',50,25,1,1);
    B('#3f8cff',42,18,4,2);B('#dff6ff',44,18,1,1);B('#fff',41,28,4,3);B('#fff',44,25,4,3);B('#fff',47,19,3,3);B('#fff',49,13,2,7);B('#c9d6e6',41,30,5,1)}),
  /* Gloamtail (Floor 2, rare): a night-dark fox with three tails of blue fire */
  gloamtail:make(66,44,(x,f)=>{const D0=(...a)=>disc(x,...a),B0=(...a)=>R(x,...a),u=f?2:0;
    for(const[a,b,s]of[[14,30,0],[9,22,1],[15,13,2]]){const w=(s+f)%2?1:0;D0('#2f4fc0',a,b+w,8,5);D0('#5f8cff',a-2,b+w,6,4);D0('#a8d0ff',a-4,b+w-1,3,2);B0('#5f8cff',a-9,b+w-5,2,5);B0('#a8d0ff',a-6,b+w-7,2,4);B0('#e8f6ff',a-4,b+w-1,2,1)}
    x.translate(14,10);wolf(x,f,1.02,{b:'#2a2540',B:'#4a4270',d:'#191528',e:'#8fd0ff',more(D,B){
      D('#191528',6,14,5,3);B('#e8e4f4',44,12,4,2);B('#e8e4f4',29,20,5,3);D('#e8e4f4',31,18,3,3);for(const a of[11,14,27,30])B('#5f8cff',a,26,3,2);B('#5f8cff',35,2,1,3);B('#5f8cff',39,2,1,3);B('#5f8cff',18,13,9,1)}})}),
  /* ---- Floor 3 ---- */
  /* mist lynx: low and long-legged, tufted ears, short tail, spots that fade into the fog */
  lynx:make(40,26,(x,f)=>lynx(x,f,.86,{b:'#8d9c9a',B:'#bccac6',d:'#5d6d6e',s:'#4b5a5e',e:'#e8ff9a'})),
  /* Greyveil: much bigger, near white, with torn veils of mist for a mane */
  greyveil:make(62,42,(x,f)=>{x.translate(0,4);lynx(x,f,1.34,{b:'#c3cfd4',B:'#eef6f6',d:'#8797a4',s:'#7d8d9f',e:'#5ad0ff',more(D,B){
    for(const[a,b,h]of[[22,7,13],[25,6,17],[28,6,18],[31,8,14]])B('#dfe9ec',a,b,2,h);for(const[a,b,h]of[[23,17,9],[27,20,8],[30,19,7]])B('#a7b8c4',a,b,1,h);
    for(const[a,b,w]of[[1,10,7],[-1,13,6],[3,7,5]])B('#dfe9ec',a+(f?1:0),b,w,1);B('#5ad0ff',37,5,1,3);B('#5ad0ff',12,13,5,1);B('#5ad0ff',19,12,4,1)}})}),
  /* lamp moth: heavy furred body with a glowing belly it uses as a lure */
  moth:make(38,36,(x,f)=>moth(x,f,1,{w:'#7a6a58',W:'#a59072',d:'#4f4338',b:'#cdbb98',l:'#ffc25a',L:'#fff0b8',eye:'#e4574a'})),
  /* Duskwing: twice the span, violet, with eye marks on its wings */
  duskwing:make(66,58,(x,f)=>moth(x,f,1.72,{w:'#4d3f68',W:'#7a64a0',d:'#2f2745',b:'#b7a4d8',l:'#e08aff',L:'#ffe6ff',eye:'#ffd45e',more(D,B){for(const a of[7,30]){D('#ffd45e',a,f?14:9,3,3);D('#2b1a22',a,f?14:9,1.4,1.4)}B('#b7a4d8',2,f?21:3,3,1);B('#b7a4d8',32,f?21:3,3,1)}})),
  /* rootback: a stump that got up, with fists of root and mushrooms on its shoulder */
  stump:make(46,42,(x,f)=>{const o=f?2:0,D=(...a)=>disc(x,...a),B=(...a)=>R(x,...a);
    B('#40322a',13,32-o,7,10+o);B('#40322a',26,32,7,10-o);B('#66523f',11,39-o,10,3);B('#66523f',25,39-o,10,3);
    B('#40322a',11,10,24,25);B('#534136',12,10,20,24);B('#66523f',13,10,6,24);for(const a of[20,25,30])B('#40322a',a,13,1,20);D('#8a6a4a',23,9,12,4);D('#c09a6a',23,9,9,3);D('#8a6a4a',23,9,5,1);
    B('#17110f',19,18,5,4);B('#17110f',28,18,5,4);B('#ff9b3a',21,19,2,2);B('#ff9b3a',30,19,2,2);B('#17110f',21,26,11,3);B('#66523f',24,26,1,2);B('#66523f',28,26,1,2);
    D('#534136',6,26+o,5,7);D('#66523f',5,24+o,3,4);D('#534136',40,26-o,5,7);D('#66523f',39,24-o,3,4);for(const[a,b]of[[3,34+o],[7,35+o],[38,33-o],[42,34-o]])B('#40322a',a,b,2,4);
    B('#4d6b3c',12,12,9,3);B('#5f8450',13,11,5,2);B('#3b5733',12,30,7,3);D('#4f9fae',35,8,4,2);B('#d8d2c0',34,10,2,4);D('#6fc3d0',40,12,3,1);B('#d8d2c0',39,13,2,3)}),
  /* hollow sentry: empty old armor on a frame of roots, long spear, one cold light inside the helm */
  sentry:make(48,46,(x,f)=>{const o=f?1:0,B=(...a)=>R(x,...a);
    B('#40322a',17,33-o,4,12+o);B('#40322a',25,33,4,12-o);B('#66523f',15,43-o,7,3);B('#66523f',24,43-o,7,3);
    B('#5f6a70',14,17,18,14);B('#87949a',14,17,18,3);B('#a9b6ba',15,18,4,10);B('#3e474c',14,25,18,1);B('#4d3b2f',18,21,3,9);B('#4d3b2f',25,19,2,12);B('#4d6b3c',15,30,16,4);B('#3b5733',18,33,3,4);B('#3b5733',26,33,3,3);
    B('#5f6a70',16,4,14,12);B('#87949a',16,4,14,3);B('#a9b6ba',17,5,3,9);B('#1c2226',20,9,10,4);B('#6ff0d8',25,10,3,2);B('#87949a',22,1,3,4);B('#4d3b2f',27,2,2,7);
    B('#87949a',9,17,7,5);B('#40322a',10,22,3,9);B('#87949a',30,17,6,5);B('#40322a',33,21,3,7);
    B('#6b4a35',5,27-o,38,2);B('#a9b6ba',40,25-o,7,6);B('#dfe9ec',42,27-o,6,2);B('#4d6b3c',28,26-o,4,4)}),
  /* Mossjaw: a bear the size of a cart shed, slabs of the mountain on its back and a small tree growing from it */
  skimmer:make(44,24,(x,f)=>skimmer(x,f,1,{b:'#4f8a5a',B:'#a8d880',d:'#2f5a44',f:'#8a9a3c',F:'#e0d46a',e:'#ffd45e'})),
  needlewake:make(66,38,(x,f)=>{x.translate(0,4);skimmer(x,f,1.48,{b:'#35547e',B:'#8fc4e8',d:'#22345a',f:'#e8663a',F:'#ffd45e',e:'#ff5747',more(D,B){for(let i=0;i<5;i++)B('#8fc4e8',14+i*3,13+i%2,1.4,3);B('#fff3d6',40,8,7,1);B('#fff3d6',44,12,1.2,2);B('#e8663a',2,9,5,2);B('#e8663a',1,14,5,2)}})}),
  heron:make(40,46,(x,f)=>heron(x,f,1,{b:'#7f92a8',B:'#c9d6e0',d:'#4f6078',l:'#3f3a38',c:'#2f3a50',e:'#ffb03a',k:'#d9a040',K:'#9a6a28'})),
  oldstilts:make(58,68,(x,f)=>heron(x,f,1.46,{b:'#ece6da',B:'#fffdf4',d:'#b8a890',l:'#6a3a34',c:'#d0383a',e:'#ff4a3a',k:'#4a3a40',K:'#2b1a22',more(D,B){B('#d0383a',7,0,6,1.4);B('#d0383a',8,5,5,1.2);for(let i=0;i<4;i++)B('#3a3240',2+i*3,25+i*1.2,3,1.6);B('#b8a890',22,7.5,3,4);B('#b8a890',22.6,11,1.4,3);B('#8c4a4a',12,18,1,6);B('#8c4a4a',15,18,1,5)}})),
  lily:make(44,38,lily),snapper:make(56,38,snapper),drum:toad(0,0),drum_:toad(1,0),drum2:toad(0,1),drum2_:toad(1,1),undertow:undertow(0),undertow2:undertow(1),
  /* ---- Floor 5 ---- */
  oathbound:make(46,46,(x,f)=>oathbound(x,f,1,{m:'#7b8598',M:'#c4ccd8',d:'#4a5268',c:'#5d3a58',C:'#84506f',b:'#d8d0bc',B:'#fff8e4',e:'#7fd8ff'})),
  castellan:make(66,68,(x,f)=>oathbound(x,f,1.44,{m:'#6d5a3a',M:'#e0b860',d:'#3f3428',c:'#7a2430',C:'#b03c46',b:'#d8d0bc',B:'#fff8e4',e:'#ff5a4a',more(D,B){for(let i=0;i<5;i++)B(i%2?'#ffe9a0':'#e0b860',14+i*3.4,1-(i%2)*2,2,5);B('#e0b860',13,5,18,2);B('#2b1a22',19,10,11,2.4);B('#b03c46',19,10,11,1);B('#ffe9a0',34,24,2,9);B('#ffe9a0',31.5,27,7,2)}})),
  guttershade:make(40,42,(x,f)=>shade(x,f,1,{b:'#2c2a4c',B:'#4d4a7c',d:'#191830',e:'#ff8ad8',E:'#fff0fb',h:'#8f86c8'})),
  murkmother:make(66,68,(x,f)=>shade(x,f,1.55,{b:'#3a1f48',B:'#6d3d80',d:'#1f1029',e:'#ffd45e',E:'#fff8d0',h:'#c08ad8',more(D,B){for(const[a,b,h]of[[12,3,8],[16,0,10],[23,0,10],[27,3,8]])B('#6d3d80',a,b,1.6,h);for(const[a,b]of[[15,24],[25,24],[20,29]]){D('#1f1029',a,b,2.4,2);B('#ffd45e',a-1,b-.5,2,1.2)}}})),
  cobbleback:make(58,48,cobbleback),
  lampwraith:make(40,48,wraith),
  ashwing:make(42,26,ashwing),
  bastion:bastion(0),bastion2:bastion(1),
  keeper:keeper(0),keeper2:keeper(1),
  warden:make(104,78,(x,f)=>{const o=f?2:0,D=(...a)=>disc(x,...a),B=(...a)=>R(x,...a);
    B('#2f2721',22-o,54,14,20);B('#2f2721',66+o,54,14,20);                                          // far legs
    D('#4a3d32',44,40,36,22);D('#5e4e3f',42,35,33,16);D('#352b25',46,54,27,8);
    B('#4a3d32',12+o,50,17,25);B('#4a3d32',58-o,50,18,25);B('#5e4e3f',13+o,50,5,22);B('#5e4e3f',59-o,50,5,22);for(const a of[13,18,23])B('#d8d2c0',a+o,73,3,4);for(const a of[60,65,70])B('#d8d2c0',a-o,73,3,4);
    for(const[a,b,w,h,c]of[[12,20,18,13,0],[26,11,20,17,1],[44,13,18,16,0],[58,22,13,12,1]]){B('#33343c',a-1,b-1,w+2,h+2);B(c?'#77787f':'#696a72',a,b,w,h);B('#a0a1a7',a,b,w,3);B('#4e4f57',a+w-4,b+3,4,h-3)}
    for(const[a,b,w]of[[10,30,16],[24,27,20],[42,28,18],[56,33,14],[27,10,9],[47,12,8]]){B('#3b5733',a,b,w,4);B('#5f8450',a+1,b,w-4,2)}for(const[a,h]of[[12,11],[20,8],[33,13],[49,9],[61,10],[41,7]])B('#4d6b3c',a,33,2,h);
    B('#4d3b2f',33,1,3,11);D('#27503a',34,2,8,3);D('#356648',32,1,5,1);
    D('#4a3d32',81,37,16,15);D('#5e4e3f',79,31,12,8);D('#4a3d32',69,22,5,5);D('#8a6f58',69,22,2,3);D('#4a3d32',85,21,5,4);D('#8a6f58',85,21,2,2);  // head and ears
    B('#5e4e3f',89,35,13,11);B('#77624c',89,35,13,4);B('#17110f',98,34,5,4);B('#17110f',86,47,16,3);B('#352b25',85,50,15,5);for(const a of[88,93,98])B('#f0ead6',a,47,2,4);for(const a of[90,95])B('#f0ead6',a,49,2,3);
    B('#17110f',82,30,7,5);B('#ffd45e',84,31,4,3);B('#fff6c2',86,31,1,2);B('#5f8450',74,25,9,2);B('#4d6b3c',72,44,3,13);B('#5f8450',77,48,2,11);B('#3b5733',82,50,3,9);B('#4d6b3c',69,40,2,10)})};

/* [right, left] sprites of the current walking frame, or null for ordinary enemies */
const art=(id,anim)=>W[id]?W[id][(anim|0)%2]:null;
return{art,ids:Object.keys(W)};
})();
