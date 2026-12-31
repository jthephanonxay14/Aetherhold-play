"use strict";
/* outland.js: the land around the old Floor 2, which made the floor twice as big. Data and pictures only. Load BEFORE floor2.js.
   The old land in the middle did not move: every place, tree and quest there is where it was. Positions are design tiles, like the tables in floor2.js.
   WEST: THE WOLFWOOD.   SOUTH: SOUTH MEADOWS.   EAST: OUTER RUINS.   NORTH, on both sides: the Deep Woods go on.
   After a change check by script that every chest, plant, stone and camp can be reached. */
window.Outland=(function(){
/* tiles added on each side of the old 130 x 152. Position decides which floor you are on: keep the land between x -4500 and -1000 */
const ADD={left:55,right:25,down:37};
/* every path starts at a place on an old one */
const PATHS=[
  [[10,52],[-4,50],[-16,57],[-28,50]],[[8,90],[-5,88],[-18,80],[-16,57]],[[-18,80],[-31,84]],
  [[10,11],[-6,14],[-20,11],[-31,19],[-28,50]],[[-6,14],[-10,30],[-4,50]],
  [[45,103],[33,106],[26,114],[31,123],[51,127],[72,123],[83,114]],[[51,103],[63,106],[72,112],[83,114]],
  [[26,114],[8,118],[-10,113],[-19,99],[-18,80]],[[8,118],[11,130]],[[-10,113],[-28,122]],
  [[83,114],[97,121]],[[83,114],[99,104],[104,93],[101,78],[105,62],[102,48],[90,44]],[[102,48],[105,30],[100,16],[87,13]]];
/* ruined halls: x0, y0, x1, y1 */
const HALLS=[[97.5,39.5,109,46.5],[99,55,110,70],[96.5,72.5,108,84],[98,87.5,109.5,93.8]];
/* camps: a common cache in the middle, foes around it. Both come back, so this is where groups can hunt */
const CAMPS=[
  [[-23,64],['wolf','wolf','wolf']],[[-31,69],['golem','spore','wolf']],[[-9,73],['wolf','wolf','spore']],[[-30,94],['golem','golem','spore']],[[-8,100],['wolf','spore','wolf']],
  [[-26,31],['spore','golem','spore']],[[-14,21],['wolf','wolf','wolf']],[[-31,8],['golem','golem','wolf']],
  [[17,125],['wolf','wolf','spore']],[[41,132],['wolf','wolf','golem']],[[62,132],['spore','spore','wolf']],[[88,130],['wolf','golem','wolf']],[[-19,129],['golem','spore','spore']],[[58,114],['wolf','wolf','spore']],
  [[104,63],['golem','spore','golem']],[[102,79],['golem','spore','wolf']],[[106,22],['spore','wolf','golem']]];
const ROAM=[['wolf',-1,56],['spore',-12,46],['wolf',-22,46],['golem',-34,58],['spore',-27,76],['wolf',-12,88],['golem',-25,102],['wolf',-1,80],['wolf',-35,78],['spore',-3,67],
  ['wolf',-2,8],['spore',-17,5],['golem',-26,14],['wolf',-19,36],['golem',-2,33],['spore',-35,38],['wolf',-1,22],
  ['wolf',3,124],['spore',-3,132],['wolf',22,134],['spore',37,118],['wolf',46,120],['golem',30,131],['wolf',74,132],['spore',67,118],['wolf',90,120],['golem',104,128],['spore',-12,121],['wolf',-34,130],['wolf',104,112],['spore',12,110],['wolf',79,126],
  ['golem',107,51],['wolf',98,68],['spore',109,74],['golem',108,88],['wolf',98,34],['spore',108,38],['wolf',96,10],['golem',108,12]];
const PATROLS=[
  [['wolf','wolf'],[[-4,50],[-16,57],[-28,50]]],[['wolf','spore'],[[-5,88],[-18,80],[-31,84]]],[['wolf','wolf','wolf'],[[-31,19],[-28,50]]],[['golem','spore'],[[-6,14],[-20,11],[-31,19]]],
  [['wolf','wolf'],[[31,123],[51,127],[72,123]]],[['spore','wolf'],[[8,118],[-10,113],[-19,99]]],[['golem','wolf'],[[83,114],[99,104],[104,93]]],[['golem','spore'],[[105,62],[102,48],[105,30]]],[['wolf','spore'],[[72,112],[83,114],[97,121]]]];
/* one-time chests: hidden ones only show when you are close, guarded ones stay locked while the guards live */
const CHESTS=[
  {id:'o1',t:[-34,49],guard:['wolf','wolf','golem'],col:420,potion:2,briarsteel:3,elderbark:3,xp:250},{id:'o2',t:[-34,87],hidden:true,col:260,ironbark:5,moonbloom:2},
  {id:'o3',t:[-18,69],hidden:true,col:300,thornleaf:4,gpotion:1},{id:'o4',t:[-35,22],guard:['spore','spore','golem'],col:460,elderbark:5,potion:2,xp:250},
  {id:'o5',t:[-16,14.5],hidden:true,col:320,moonbloom:3,relic:1},{id:'o6',t:[12,134],guard:['wolf','wolf','spore'],col:380,potion:3,thornleaf:4,xp:200},
  {id:'o7',t:[58,121],hidden:true,col:280,glowcap:5,gpotion:1},{id:'o8',t:[-33,124],hidden:true,col:300,briarsteel:3},
  {id:'o9',t:[101,124],guard:['golem','wolf','wolf'],col:420,briarsteel:4,potion:2,xp:250},{id:'o10',t:[108,43],guard:['golem','golem','spore'],col:480,briarsteel:5,relic:1,xp:300},
  {id:'o11',t:[108,81],hidden:true,col:320,relic:1,elderbark:3},{id:'o12',t:[107,8],hidden:true,col:380,moonbloom:2,elderbark:4}];
const NODES=[['ironbark',-7,55],['ironbark',-20,51],['ironbark',-26,60],['ironbark',-10,82],['ironbark',-24,86],['ironbark',-1,72],['ironbark',-34,64],['thornleaf',-13,63],['thornleaf',-23,74],['thornleaf',-3,92],['thornleaf',-26,42],['glowcap',-2,61],['glowcap',-19,92],['glowcap',-32,75],
  ['moonbloom',-12,26],['moonbloom',-22,20],['moonbloom',-34,12],['moonbloom',-3,18],['elderbark',-17,30],['elderbark',-26,6],['elderbark',-34,30],['elderbark',-8,6],['moonbloom',101,24],['elderbark',108,31],['elderbark',97,20],
  ['thornleaf',20,119],['thornleaf',36,126],['thornleaf',47,123],['thornleaf',66,127],['thornleaf',84,120],['thornleaf',-4,118],['glowcap',5,128],['glowcap',27,128],['glowcap',56,131],['glowcap',78,118],['glowcap',93,126],['glowcap',-24,117],['moonbloom',-10,130],['ironbark',-15,107],['ironbark',70,130],
  ['briarsteel',100,57],['briarsteel',109,66],['briarsteel',98,76],['briarsteel',107,92],['briarsteel',99,43],['briarsteel',94,100],['ironbark',109,58]];
/* sleeping waystones: touch one to wake it */
const STONES=[{id:'wolfwood',name:'WOLFWOOD STONE',t:[-14.5,59.5],wake:true},{id:'meadow',name:'MEADOW STONE',t:[33,121],wake:true},{id:'ruins',name:'OUTER RUINS STONE',t:[102.6,60],wake:true}];
const BREAK=[...[[-6,51.5],[-19,78],[-27,83],[24,116],[53,125],[74,121],[100,50],[106,60],[100,81],[103,95]].map(t=>['crate',...t]),
  ...[[-12,52],[-3,86],[-24,52],[-17,97],[12,116],[34,108],[45,125],[80,112],[-9,18],[-28,24]].map(t=>['bush',...t])];
/* old foes and one chest that stood too close to someone else. `t` in floor2.js stays, because the old trees were planted around it */
const MOVED={palecap:[74,16],stone:[71,19.5],captain:[100,99],alpha1:[-6,70],mother:[27,7],e3:[80,93],k8:[48,18]};
const NAMES=[['THE WOLFWOOD',-23,69],['SOUTH MEADOWS',52,130],['OUTER RUINS',99,98]];

/* ---------- landmarks: something to see from afar, one in each part ---------- */
const O='#2b1a22';
/* a very old oak */
const OAK=(()=>{const[c,x]=mk(116,118);R(x,O,46,66,26,48);R(x,O,36,108,46,8);R(x,'#6b4a35',47,66,24,47);R(x,'#8f6a4a',49,68,6,44);R(x,'#543828',64,68,6,44);R(x,'#6b4a35',38,109,42,5);disc(x,O,58,94,7,10);disc(x,'#1c1218',58,95,5,8);
  const B=[[58,38,40,30],[26,50,24,20],[90,50,24,20],[58,18,26,16]];for(const[p,q,r,s]of B)disc(x,'#3a2418',p,q,r+1,s+1);for(const[p,q,r,s]of B)disc(x,'#8a4f28',p,q,r,s);for(const[p,q,r,s]of B)disc(x,'#b06a32',p-3,q-4,r-5,s-6);for(const[p,q,r,s]of[[44,20,12,7],[70,32,10,6],[22,44,8,5],[88,44,8,5]])disc(x,'#d9964a',p,q,r,s);return c})();
/* a watchtower that lost its upper half */
const TOWER=(()=>{const[c,x]=mk(64,92);R(x,O,8,20,48,71);R(x,'#77727f',9,21,46,69);R(x,'#9b96a0',9,21,12,69);R(x,'#565160',45,21,10,69);for(let y=28,k=0;y<90;y+=8,k++){R(x,'#565160',9,y,46,1);for(let i=k%2?14:20;i<54;i+=12)R(x,'#565160',i,y-7,1,7)}
  x.clearRect(30,0,34,34);x.clearRect(22,0,12,24);R(x,O,30,33,26,2);R(x,O,21,23,9,2);R(x,O,24,64,17,27);R(x,'#1c1622',26,66,13,25);R(x,O,14,40,6,11);R(x,'#1c1622',15,41,4,9);R(x,'#4f7a42',9,60,8,14);R(x,'#6f9048',10,60,4,10);R(x,'#4f7a42',46,38,8,12);return c})();
const MENHIR=(()=>{const[c,x]=mk(20,42);R(x,O,3,3,14,38);R(x,O,5,1,10,3);R(x,'#8f8a96',4,4,12,36);R(x,'#8f8a96',6,2,8,3);R(x,'#c3beba',5,4,3,34);R(x,'#5f5b6b',13,6,3,34);R(x,'#6f9a45',4,33,8,3);R(x,'#6f9a45',9,12,5,2);return c})();
/* a fallen giant with glowing caps */
const LOG=(()=>{const[c,x]=mk(98,38);R(x,O,6,11,86,25);R(x,'#5a4038',7,12,84,23);R(x,'#7a5a48',7,13,84,5);R(x,'#3f2c28',7,29,84,6);for(let i=14;i<86;i+=11)R(x,'#3f2c28',i,20+i%3*2,7,1);disc(x,O,90,23,7,13);disc(x,'#c9a27a',90,23,6,12);disc(x,'#8a6a52',90,23,4,8);R(x,'#4f7a42',12,11,20,4);R(x,'#4f7a42',48,11,12,3);
  for(const[p,q]of[[22,8],[30,11],[58,7],[66,10],[72,9]]){R(x,'#f6e3b4',p,q,2,5);disc(x,O,p+1,q-1,5,3);disc(x,'#6fd6c8',p+1,q-1,4,2)}return c})();
/* picture, where, how wide and deep it blocks */
const SIGHTS=[{img:OAK,t:[-21,69],w:26,h:10},{img:TOWER,t:[106,42],w:46,h:16},{img:LOG,t:[-19,14.5],w:84,h:14},
  ...Array.from({length:7},(_,i)=>{const a=-.4+i*(Math.PI*2)/8;return{img:MENHIR,t:[55+Math.cos(a)*3.6,119.5+Math.sin(a)*2.6],w:12,h:7}})];
/* an old post with antlers tied to it */
const POST=(()=>{const[c,x]=mk(20,30);R(x,O,8,8,5,21);R(x,'#6b4a35',9,9,3,19);R(x,'#8f6a4a',9,9,1,19);for(const[a,b,w,h]of[[2,2,3,9],[4,9,6,3],[0,1,2,4],[16,2,3,9],[11,9,6,3],[18,1,2,4],[6,4,2,5],[13,4,2,5]])R(x,O,a,b,w,h);
  for(const[a,b,w,h]of[[3,3,1,7],[4,10,5,1],[17,3,1,7],[12,10,5,1]])R(x,'#f0e6cc',a,b,w,h);R(x,'#b5503c',8,14,5,2);return c})();
/* a runner of briar on the ground, in 16 directions: thick at the root, thin at the flower */
const THORN=Array.from({length:16},(_,n)=>{const[c,x]=mk(46,46),a=n*Math.PI/8,p=[];for(let i=0;i<34;i++){const k=i-17,w=Math.sin(i*.42)*2.6;p.push([23+Math.cos(a)*k-Math.sin(a)*w,23+Math.sin(a)*k+Math.cos(a)*w,i<12?3:i<24?2:1])}
  for(const[u,v,s]of p)R(x,O,Math.round(u)-1,Math.round(v)-1,s+2,s+2);for(const[u,v,s]of p){R(x,'#5a3a48',Math.round(u),Math.round(v),s,s);R(x,'#7d5262',Math.round(u),Math.round(v),1,1)}
  for(let i=4;i<30;i+=5){const[u,v]=p[i],s=i%2?1:-1;R(x,'#d9b8a8',Math.round(u-Math.sin(a)*3*s),Math.round(v+Math.cos(a)*3*s),1,1)}const[u,v]=p[33];disc(x,O,Math.round(u),Math.round(v),3,3);disc(x,'#ff5a7a',Math.round(u),Math.round(v),2,2);R(x,'#ffd0d8',Math.round(u),Math.round(v),1,1);return c});
const GOLD=makeTree('#8a4f28','#b06a32','#d9964a'),RUST=makeTree('#6f3a26','#96522e','#c07a3e');
return{ADD,PATHS,HALLS,CAMPS,ROAM,PATROLS,CHESTS,NODES,STONES,BREAK,NAMES,MOVED,POST,THORN,SIGHTS,GOLD,RUST,glow:[[-20.2,14],[-17.6,14]]};
})();
