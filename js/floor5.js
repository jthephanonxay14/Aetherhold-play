"use strict";
/* floor5.js: FLOOR 5, DUSKWALL. A stone town under an endless night, and everything east of it. Load AFTER floor4.js and BEFORE camp.js.
   It runs on Floor 2's engine like floor3.js and floor4.js. Three pieces of the world, all further west than the Underfall (x < -70000):
   the open floor (x from -84000), THE UNDERCROFT below the town (from -90000) and THE BELL TOWER (from -96000).
   West to east: the town > ruins > HOLLOWSTEP, a village in a pit > a dead wood > THE GREY COIL, a maze > the tower.
   TWO WAYS NOBODY POINTS AT: the stairs under the town, and the hollow wall in the maze. No arrow, no prompt from afar, no mark on the map, no text that says where.
   What does lead there: flagstones worn smooth (WORN), flames that lean into the draught (lean), embers that drift with it, and steps that echo near the hollow wall.
   Everything is made of tiles: t is what you walk on (0 = solid), s is what a solid tile is built of. Walls and picture read the same tiles, so they always match. */
window.Floor5=(function(){
const f2=window.floor2,O='#2b1a22',X0=-84000,U0=-90000,V0=-96000;
const near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r,mix=(a,b,k)=>a+(b-a)*k,say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};
const hsh=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
function vn(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}
const world=(x0,w,h)=>({x0,w,h,t:new Uint8Array(w*h),s:new Uint8Array(w*h),worn:new Uint8Array(w*h),far:null,ground:new Map()});
/* The first 112 rows never moved. The land south of them was added later: THE LOWER TOWN and the wide land beside it, both only reached from outside the East Gate */
const OLDH=112,TOP=world(X0,216,224),CRYPT=world(U0,104,60),TOWER=world(V0,140,60),MAPS=[TOP,CRYPT,TOWER];
const inside=()=>f2.state.on&&P.x<-70000&&P.x>-100000,mine=()=>inside()&&P.x<-80000,outdoors=()=>mine()&&P.x>-86000,under=()=>inside()&&P.x<=-86000&&P.x>-92000,tower=()=>inside()&&P.x<=-92000;
const mapOf=x=>x>-86000?TOP:x>-92000?CRYPT:TOWER,on=(m,x,y)=>({x:m.x0+x*T,y:y*T}),at=(x,y)=>on(TOP,x,y),uat=(x,y)=>on(CRYPT,x,y),vat=(x,y)=>on(TOWER,x,y);
const get=(m,i,j)=>i<0||j<0||i>=m.w||j>=m.h?0:m.t[j*m.w+i];
const blank=()=>({boss:false,found:false,gate:false,bar:false,crypt:false,levers:[],coins:[],secrets:[],elites:[],stones:[],seen:[],map:[]});
let S=blank();

/* ---------- layout ---------- */
/* what you walk on */
const COB=1,FLAG=2,GRASS=3,DIRT=4,ASH=5,SLAB=6,STEP=7,STEPX=8,TERR=9,CELLAR=10,EARTH=11,HALL=12,BELL=13;
/* what walls are made of */
const sTOWN=1,sRUIN=2,sDROP=3,sTHORN=4,sMAZE=5,sCRYPT=6,sTOWER=7,sEDGE=9;
const box=(m,x,y,w,h,k,s)=>{for(let j=Math.max(0,y|0);j<Math.min(m.h,(y|0)+h);j++)for(let i=Math.max(0,x|0);i<Math.min(m.w,(x|0)+w);i++){m.t[j*m.w+i]=k;if(s)m.s[j*m.w+i]=s}};
const run=(m,x1,y1,x2,y2,w,k)=>box(m,Math.min(x1,x2)-(w>>1),Math.min(y1,y2)-(w>>1),Math.abs(x2-x1)+w,Math.abs(y2-y1)+w,k);
/* a street that turns twice on its way, so you never see far */
function street(m,a,b,w,k){const[x1,y1]=a,[x2,y2]=b;if(Math.abs(x2-x1)>=Math.abs(y2-y1)){const c=Math.round((x1+x2)/2);run(m,x1,y1,c,y1,w,k);run(m,c,y1,c,y2,w,k);run(m,c,y2,x2,y2,w,k)}else{const c=Math.round((y1+y2)/2);run(m,x1,y1,x1,c,w,k);run(m,x1,c,x2,c,w,k);run(m,x2,c,x2,y2,w,k)}}
function trail(m,pts,r,k){for(let n=1;n<pts.length;n++){const[a,b]=pts[n-1],[p,q]=pts[n],l=Math.hypot(p-a,q-b);for(let d=0;d<=l;d+=.5){const x=mix(a,p,d/l)+Math.sin(d*.45+n)*.8,y=mix(b,q,d/l)+Math.cos(d*.4+n)*.7;for(let j=Math.floor(y-r);j<=y+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++)if(Math.hypot(i+.5-x,j+.5-y)<r&&i>=0&&j>=0&&i<m.w&&j<m.h&&!m.t[j*m.w+i])m.t[j*m.w+i]=k}}}

/* the town: crossings and the streets between them */
const N={yard:[15,91],a0:[11,16],a1:[23,14],a3:[52,14],b0:[9,30],b1:[22,29],b3:[56,30],c0:[10,47],c3:[57,48],d0:[9,65],d1:[22,68],d2:[37,67],d3:[51,65],e1:[27,81],e2:[40,83],e3:[55,80],f2:[34,95],f3:[50,95],sq:[39,48]};
const STREETS=[['yard','d0'],['yard','e1'],['yard','f2'],['e1','d1'],['d0','c0'],['d1','sq'],['d1','d2'],['d2','d3'],['d3','e3'],['e2','e3'],['e2','f2'],['f2','f3'],['f3','e3'],['e1','e2'],['c0','sq'],['c0','b0'],['b0','a0'],['a0','a1'],['a1','b1'],['b1','b0'],['a3','b3'],['b3','c3'],['sq','c3'],['d3','c3'],['d0','d1']];
const PIT={x:110,y:57,r:19},pit=(x,y)=>Math.hypot(x-PIT.x,y-PIT.y);
const WN={A:[134,56],B:[140,43],C:[140,71],D:[148,34],E:[148,58],F:[147,84]};
const CO={x:157,y:33,p:6,c:7,r:10},EXIT_ROW=8,GAP={x:196,y:81,w:7,h:3},cellAt=(c,r)=>[CO.x+c*CO.p+1.5,CO.y+r*CO.p+1.5];
/* broken houses in the ruins: x, y, w, h, and the sides with a hole in them */
const RUINS=[[69,28,10,8,'sw'],[82,30,8,8,'s'],[67,42,8,7,'e'],[80,46,8,8,'wn'],[69,56,9,8,'es'],[82,62,7,7,'n'],[68,72,9,7,'n'],[82,76,9,8,'w'],[70,83,8,8,'e'],[100,28,9,6,'s'],[118,82,10,7,'n']];
/* places built for the side quests of dusk.js. They are part of the floor, also before anybody asks. x, y, w, h in tiles */
const YARD={x:27,y:100,w:19,h:9},BALL={x:94,y:94,w:22,h:11},FRAME=at(39.4,104.4),TABLE=at(110,42.5);
/* the two halves of the hall: 7 x 7 cells of 24 px each. Broken things stand on MINE (where you walk) and THEIRS (mirrored, where the stone dancer turns) */
const CELL={q:24,n:7,x:X0+BALL.x*T,y:BALL.y*T+8,far:X0+(BALL.x+BALL.w)*T,mine:[6,7,11,14,31,32,37,41,42],theirs:[1,7,17,18,23,26,33,38]};
const cellMid=(c,far)=>{const u=(c%7+.5)*CELL.q;return{x:far?CELL.far-u:CELL.x+u,y:CELL.y+((c/7|0)+.5)*CELL.q}};
/* the southern land: clearings [x, y, radius, ground, name], and the trails between them */
const WIDE={graves:[82,122,11,GRASS,'THE LONG GRAVES'],columns:[113,128,10.5,FLAG,'THE TOPPLED COLUMNS'],orchard:[146,120,11,GRASS,'THE OLD ORCHARD'],gate:[178,124,9.5,FLAG,'THE OUTER GATE'],stoneyard:[88,153,10.5,DIRT,'THE STONEYARD'],arena:[123,160,12.5,FLAG,'THE EMPTY ARENA'],ash:[158,152,11,ASH,'THE ASH GARDEN'],works:[194,151,11.5,DIRT,'THE OUTER WORKS'],
  fount:[82,187,10.5,FLAG,'THE DRY FOUNTAIN'],moon:[117,199,12,GRASS,'THE MOON MEADOW'],watch:[154,190,11,DIRT,'THE FALLEN WATCH'],kilns:[194,190,11,DIRT,'THE COLD KILNS']};
const TRAILS=[[[87,91],[86,104],'graves'],[[127,90],[125,108],'columns'],[[147,87],[148,104],'orchard'],['graves','columns'],['columns','orchard'],['orchard',[162,117],'gate'],['graves','stoneyard'],['columns','arena'],['stoneyard','arena'],['arena','ash'],['orchard','ash'],['ash','works'],['gate','works'],['stoneyard','fount'],['fount','moon'],['arena','moon'],['moon','watch'],['ash','watch'],['watch','kilns'],['works','kilns'],[[64,122],'graves'],[[64,188],'fount']];
/* the lower town */
const LN={g0:[56,122],h0:[12,122],h1:[30,119],h3:[13,147],h4:[34,145],h5:[53,146],h6:[11,172],h7:[31,170],h8:[53,170],g1:[56,188],h9:[13,202],h10:[34,204],h11:[53,206]};
const LSTREETS=[['g0','h1'],['h1','h0'],['h0','h3'],['h1','h4'],['g0','h5'],['h3','h4'],['h4','h5'],['h3','h6'],['h4','h7'],['h5','h8'],['h6','h7'],['h7','h8'],['h8','g1'],['h6','h9'],['h7','h10'],['g1','h11'],['h9','h10'],['h10','h11']];
const LRUINS=[[184,142,9,8,'se'],[196,147,9,8,'ws'],[186,153,8,7,'n'],[148,183,9,8,'es'],[74,146,8,7,'e']];
/* a house without a roof: walls with holes in the sides named in gap */
function broken(m,[x,y,w,h,gap]){const W=m.w,t=m.t,s=m.s;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const side=j===y||j===y+1?'n':j===y+h-1?'s':i===x?'w':i===x+w-1?'e':'';if(!side){t[j*W+i]=FLAG;continue}
    const mid=side==='n'||side==='s'?Math.abs(i-x-w/2+.5)<1.6:Math.abs(j-y-h/2)<1.6;if(gap.includes(side)&&mid||hsh(i*3+x,(side==='n'?y:j)*5+y)<(side==='n'?.12:.26)){t[j*W+i]=DIRT;continue}t[j*W+i]=0;s[j*W+i]=sRUIN}}
function south(m){const W=m.w,t=m.t,s=m.s;
  for(let j=98;j<m.h;j++)for(let i=64;i<W;i++)if(!t[j*W+i]&&(j>=OLDH||i>=120&&i<154||i<90))s[j*W+i]=sTHORN;
  for(const id in WIDE){const[x,y,r,k]=WIDE[id];for(let j=Math.floor(y-r-2);j<=y+r+2;j++)for(let i=Math.floor(x-r-2);i<=x+r+2;i++)if(i>65&&i<W-3&&j<m.h-3&&Math.hypot(i+.5-x,(j+.5-y)*1.12)<r+(vn(i*.3,j*.3)-.5)*3.4)t[j*W+i]=k}
  for(const l of TRAILS)trail(m,l.map(p=>typeof p==='string'?WIDE[p]:p),2.3,l.includes('ash')||l.includes('watch')?ASH:DIRT);
  /* the ring of the arena, open to all four sides */
  {const[x,y]=WIDE.arena;for(let j=y-10;j<=y+10;j++)for(let i=x-11;i<=x+11;i++){const d=Math.hypot(i+.5-x,(j+.5-y)*1.12);if(d>9&&d<10.4&&Math.abs(i+.5-x)>2.4&&Math.abs(j+.5-y)>2.4&&hsh(i,j)>.1){t[j*W+i]=0;s[j*W+i]=sRUIN}}}
  for(const r of LRUINS)broken(m,r);
  for(const[a,b]of LSTREETS)street(m,LN[a],LN[b],3,COB);run(m,56,122,66,122,3,COB);run(m,56,188,66,188,3,COB);
  box(m,27,139,15,12,FLAG);box(m,6,167,10,10,FLAG);box(m,46,199,12,10,FLAG);box(m,8,117,8,8,FLAG);box(m,48,164,10,8,FLAG)}
function layout(){
  const m=TOP,t=m.t,s=m.s,W=m.w;
  for(let j=0;j<m.h;j++)for(let i=0;i<W;i++)s[j*W+i]=i<64?sTOWN:i<133?sRUIN:i<154?sTHORN:i<200?sMAZE:sTOWER;
  for(const[a,b]of STREETS)street(m,N[a],N[b],3,COB);
  box(m,8,85,17,12,FLAG);box(m,29,41,21,14,FLAG);box(m,31,10,15,10,FLAG);                     // Lamplight Yard, the Bell Square, the sunken cloister
  run(m,23,15,31,15,3,COB);box(m,28,14,3,3,STEPX);run(m,46,15,52,15,3,COB);
  box(m,46,91,9,8,FLAG);box(m,49,88,3,3,STEP);box(m,5,26,8,8,FLAG);box(m,33,72,10,6,FLAG);run(m,37,67,37,73,3,COB);box(m,36,70,3,2,STEP);box(m,52,26,8,7,FLAG);box(m,8,62,4,6,FLAG);box(m,18,39,6,5,FLAG);run(m,21,41,21,46,3,COB);
  box(m,YARD.x,YARD.y,YARD.w,YARD.h,FLAG);box(m,35,97,3,3,STEP);                             // the bell founders' yard, see dusk.js
  run(m,57,48,67,48,3,COB);
  /* the open land: ruins, then grass around the pit */
  for(let j=20;j<100;j++)for(let i=64;i<138;i++){const e=Math.min(i-65,136-i,j-25,93-j)+(vn(i*.22,j*.22)-.5)*7;if(e>0||i<66&&Math.abs(j-48)<2)t[j*W+i]=i+(vn(i*.2,j*.2)-.5)*14<89?DIRT:GRASS}
  for(const[x,y,w,h,gap]of RUINS)for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const side=j===y||j===y+1?'n':j===y+h-1?'s':i===x?'w':i===x+w-1?'e':'';if(!side){t[j*W+i]=FLAG;continue}
    const mid=side==='n'||side==='s'?Math.abs(i-x-w/2+.5)<1.6:Math.abs(j-y-h/2)<1.6;if(gap.includes(side)&&mid||hsh(i*3+x,(side==='n'?y:j)*5+y)<(side==='n'?.12:.26)){t[j*W+i]=DIRT;continue}t[j*W+i]=0;s[j*W+i]=sRUIN}
  /* the hall that lost its roof, south of the meadow. The puzzle of dusk.js needs its floor exactly like this */
  box(m,BALL.x-2,BALL.y-3,BALL.w+4,BALL.h+6,0,sMAZE);box(m,BALL.x,BALL.y,BALL.w,BALL.h,FLAG);box(m,BALL.x+4,87,3,BALL.y-87,DIRT);
  /* Hollowstep: three rings, each lower than the last. The northern edges are house fronts, the southern ones a wall you look over */
  for(let j=36;j<79;j++)for(let i=89;i<132;i++){const x=i+.5,y=j+.5,d=pit(x,y),o=j*W+i;if(d>20.4)continue;t[o]=d>19?FLAG:TERR;for(const r of[19,13.4,7.8])if(d<r&&Math.hypot(x-PIT.x,y-PIT.y-.45)>r-1.75){t[o]=0;s[o]=y<PIT.y+1?sDROP:sEDGE}}
  box(m,90,56,4,3,STEPX);box(m,126,56,4,3,STEPX);box(m,120,56,4,3,STEPX);box(m,108,67,4,4,STEP);box(m,101,56,4,3,STEPX);box(m,108,48,4,4,STEP);
  /* the dead wood */
  trail(m,[WN.A,WN.B,WN.D],2.1,ASH);trail(m,[WN.A,WN.C,WN.F],2.1,ASH);trail(m,[WN.B,WN.E,WN.C],2,ASH);trail(m,[WN.D,[151,46],WN.E],1.8,ASH);
  for(const[n,r]of[['A',3.4],['D',5],['E',4.4],['F',4.2],['B',3],['C',3]])for(let j=-6;j<7;j++)for(let i=-6;i<7;i++){const x=WN[n][0]+i,y=WN[n][1]+j;if(Math.hypot(i,j)<r+(hsh(x,y)-.5)*.6&&x<154)t[y*W+x]=ASH}
  /* the maze: always the same one. Three walls less than a perfect maze, so there are ways round */
  let seed=SEED;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,seen=new Set(['0,4']),st=[[0,4]];
  const cell=(c,r)=>box(m,CO.x+c*CO.p,CO.y+r*CO.p,3,3,SLAB),door=(c,r,a,b)=>box(m,CO.x+c*CO.p+(a>0?3:a<0?-3:0),CO.y+r*CO.p+(b>0?3:b<0?-3:0),3,3,SLAB);
  for(let r=0;r<CO.r;r++)for(let c=0;c<CO.c;c++)cell(c,r);
  while(st.length){const[c,r]=st[st.length-1],l=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>c+a>=0&&c+a<CO.c&&r+b>=0&&r+b<CO.r&&!seen.has((c+a)+','+(r+b)));if(!l.length){st.pop();continue}const[a,b]=l[rnd()*l.length|0];door(c,r,a,b);seen.add((c+a)+','+(r+b));st.push([c+a,r+b])}
  for(const[c,r,a,b]of[[2,1,1,0],[4,3,0,1],[1,7,1,0]])door(c,r,a,b);
  box(m,150,57,7,3,SLAB);box(m,203,77,11,11,FLAG);

  south(m);

  /* the Undercroft: three floors of vaults, then a tunnel somebody dug */
  CRYPT.s.fill(sCRYPT);const c=CRYPT;box(c,6,5,20,9,CELLAR);box(c,14,14,3,6,STEP);box(c,5,20,26,10,CELLAR);run(c,30,25,42,25,3,CELLAR);box(c,40,19,13,10,CELLAR);box(c,14,30,3,8,STEP);box(c,5,38,30,11,CELLAR);
  run(c,34,42,42,42,3,CELLAR);box(c,40,34,15,11,CELLAR);for(const[x,y]of[[10,9],[20,9],[11,25],[23,25],[12,43],[20,43],[28,43]])box(c,x,y,2,2,0);
  trail(c,[[34,47],[46,50],[58,48],[70,52],[80,47],[92,50]],1.9,EARTH);trail(c,[[70,52],[74,56],[82,56]],1.6,EARTH);box(c,88,45,9,8,EARTH);

  /* the Bell Tower */
  TOWER.s.fill(sTOWER);const v=TOWER;box(v,40,44,21,11,HALL);run(v,29,49,41,49,3,HALL);box(v,11,40,19,14,HALL);run(v,60,49,72,49,3,HALL);box(v,71,42,25,13,HALL);box(v,49,33,3,12,STEP);box(v,36,22,30,12,HALL);box(v,49,16,3,7,STEP);box(v,41,7,19,10,HALL);
  for(const[x,y]of[[17,45],[23,45],[17,50],[23,50],[42,27],[48,27],[53,27],[59,27]])box(v,x,y,1,1,0);box(v,99,11,32,21,BELL)}
const SEED=20260;
/* front doors of the town: where light falls out of them once the wall has fallen, see morrow.js */
const doors=()=>{const l=[];for(let j=1;j<112;j++)for(let i=0;i<63;i++)if(get(TOP,i,j)&&!get(TOP,i,j-1)&&TOP.s[(j-1)*216+i]===sTOWN&&(i+house(i,j-1)[0]*2)%5===2)l.push(at(i+.5,j));return l};
const TREE=at(149.6,81.8),GLASS=at(98.6,37.4);

/* ---------- places ---------- */
const FROM4=at(16.5,96.2),ARRIVE=at(16.5,92.5),CLOISTER=at(38.5,12.4),CLOIS_OUT=at(38.5,14.6),LADDER=at(73.5,85.8),EASTGATE={x:62,y:47,w:1,h:3},BAR={x:47,y:14,w:1,h:3};
const U_IN=uat(16,6.4),U_AT=uat(16,8.6),U_LADDER=uat(92.5,46.6),U_LEVER=uat(46.5,20.6),U_GATE={x:14,y:33,w:3,h:1};
const DOOR=at(208.5,78.4),DOOR_OUT=at(208.5,80.8),V_EXIT=vat(50.5,54.6),V_AT=vat(50.5,52.2),V_GATE={x:49,y:40,w:3,h:1},LEVERS=[vat(13.6,41.6),vat(93.4,43.6)],THRONE=vat(50.5,8.4),V_BED=vat(44,10.4);
const ARENA={x0:V0+99*T,x1:V0+131*T,y0:11*T,y1:32*T},HOME=vat(115,20),OUT=vat(115,31.4),UP=vat(115,12.4),inArena=()=>P.x<-92000&&P.x>-100000&&P.x>V0+97*T;
const HOLLOW=on(TOP,196.2,82.5);
const STONES=[{id:'yard',name:'LAMPLIGHT YARD',...at(20.5,87.6)},{id:'step',name:'HOLLOWSTEP',...at(110,55.4)},{id:'coil',name:'THE COIL GATE',...at(148.5,55.8)},{id:'dyers',name:"THE DYERS' SQUARE",...at(34.5,143)},{id:'gate',name:'THE OUTER GATE',...at(178,121.6)}],awake=o=>o.id==='yard'||S.stones.includes(o.id);
/* beds: rest, and a spawn point */
const BEDS=[{name:'THE SNUFFED CANDLE',...at(35.4,74),dy:0},{name:'HOLLOWSTEP INN',...at(104.4,42.9)},{name:'LAST LANDING',...V_BED}];
const FIRES=[at(12,93.6),at(113.4,61),at(41,76.4)],STALLS=[at(11.4,87.6),at(117.4,61.2)],ANVILS=[at(22.6,92.4),at(101,64.4)],HESSA=at(12.6,89),GARRICK=at(21.2,93.4);
const PEOPLE=[['Hessa',HESSA],['Garrick',GARRICK]].map(([name,p])=>({name,sprite:f2.people.find(q=>q.name===name).sprite,dir:'down',walking:false,...p}));
const CHESTS=[{id:'v1',...at(6.6,27.4),col:820,gpotion:2,briarsteel:5,xp:700},{id:'v2',...at(52.6,96.6),col:860,lampsilk:5,potion:3,xp:700},{id:'v3',...at(19.4,40.4),hidden:true,col:800,hushsilver:5,xp:800},{id:'v4',...at(85.6,35.6),col:840,moonbloom:5,gpotion:1,xp:700},{id:'v5',...at(123,86.4),hidden:true,col:880,mistpelt:5,xp:800},
  {id:'v6',...at(147,85.6),col:900,elderbark:6,gpotion:2,xp:900},{id:'v7',...at(...cellAt(6,0)),col:960,hushsilver:6,gpotion:2,xp:1000},{id:'v8',...at(...cellAt(2,9)),hidden:true,col:900,lampsilk:5,relic:0,xp:900},
  {id:'v9',...uat(51,43),col:920,hushsilver:5,briarsteel:5,xp:900},{id:'v10',...uat(82.6,56),hidden:true,col:1000,gpotion:3,xp:900},{id:'v11',...vat(20.5,42),col:980,hushsilver:6,gpotion:2,xp:900},{id:'v12',...vat(38,24),hidden:true,col:900,lampsilk:5,mistpelt:4,xp:900},
  /* the southern land: hidden or guarded ones that open once, and common caches that fill up again */
  {id:'v13',...at(75.4,116.6),hidden:true,col:460,potion:3,lampsilk:3,xp:320},{id:'v14',...at(119.6,132.6),guard:true,col:620,hushsilver:5,briarsteel:3,xp:400},{id:'v15',...at(153.4,114.6),hidden:true,col:460,gpotion:1,elderbark:4,xp:320},{id:'v16',...at(94.6,158.4),guard:true,col:620,hushsilver:5,ironbark:5,xp:400},{id:'v17',...at(151,157.4),hidden:true,col:480,gpotion:1,moonbloom:4,xp:340},
  {id:'v18',...at(188.4,146.4),guard:true,col:660,hushsilver:6,mistpelt:3,xp:420},{id:'v19',...at(88.6,192),hidden:true,col:480,gpotion:1,lampsilk:3,xp:340},{id:'v20',...at(125.4,204),guard:true,col:660,hushsilver:5,moonbloom:4,xp:420},{id:'v21',...at(199.6,195.6),hidden:true,col:500,gpotion:2,briarsteel:4,xp:360},{id:'v22',...at(8,169.6),hidden:true,col:500,gpotion:1,mistpelt:4,xp:360},{id:'v23',...at(55,201),hidden:true,col:500,gpotion:1,hushsilver:5,xp:360},{id:'v24',...at(10,119),hidden:true,col:480,potion:3,lampsilk:3,xp:340},
  ...[[88,128.4],[106.6,123.6],[139,125.6],[184.6,128.6],[129.4,157],[164.6,146],[75,182.4],[160.6,196],[40,149],[55.6,169]].map(([x,y],i)=>({id:'vc'+i,...at(x,y),common:true,cd:0,col:120+i%3*30,potion:i%3===0?1:0,moonbloom:i%4===1?1:0,mistpelt:i%4===2?1:0,elderbark:i%4===3?2:0,hushsilver:i%4===0?1:0}))];
f2.chests.push(...CHESTS);
const NODES=[['ironbark',72,38],['hushsilver',86,42],['briarsteel',74,71],['moonbloom',96,34],['hushsilver',92,86],['thornleaf',124,32],['moonbloom',128,76],['briarsteel',79,90],['elderbark',137,47],['ironbark',138.6,70],['elderbark',144,38],['ironbark',145,79],['hushsilver',150,31.6],['moonbloom',58.6,31.4],['ironbark',84,57],
  ['thornleaf',76,127],['moonbloom',90.4,117],['briarsteel',107,133.6],['hushsilver',121,123],['elderbark',138.4,116],['ironbark',152,127],['hushsilver',171.6,128],['briarsteel',81,158],['hushsilver',95,147.4],['hushsilver',117,151.6],['elderbark',164,157.4],['moonbloom',152,146.6],['briarsteel',201.6,145],['hushsilver',188,161],['thornleaf',76,192.4],['hushsilver',89.6,181.6],['moonbloom',110,193],['moonbloom',124,194],['moonbloom',113,206.6],['elderbark',147,196.6],['ironbark',161.6,184.6],['hushsilver',187,196],['briarsteel',201,184.4],['hushsilver',14.6,175.4],['lampsilk',38.4,140.6],['briarsteel',47.6,207.4]].map(([type,x,y])=>({type,...at(x,y),cd:0,f3:true}))
  .concat([['glowcap',8,22],['hushsilver',51.4,20.6],['glowcap',33,47.6],['glowcap',62,49],['hushsilver',95,51]].map(([type,x,y])=>({type,...uat(x,y),cd:0,f3:true})));
f2.nodes.push(...NODES);
/* old coins of the town, lost in the ruins. Each is there once */
const COINS=[[71,33],[77,40],[85,33],[84,51],[72,60],[79,54],[86,66],[72,76],[87,80],[80,86],[104,31],[96,90],[69,54],[90,45],[123,84],[67.5,69]].map(([x,y],i)=>({i,...at(x,y)}));

/* ---------- solids: tiles, then what stands on them ---------- */
const GRID=128,GP=new Map(),GS=new Map(),key=(i,j)=>i*1000+j;
const put=(m,x,y,v)=>{const k=key(Math.floor(x/GRID),Math.floor(y/GRID));m.has(k)?m.get(k).push(v):m.set(k,[v])};
function solid(x,y,w,h){const s={x,y,w,h};for(let i=Math.floor((x-16)/GRID);i<=Math.floor((x+w+16)/GRID);i++)for(let j=Math.floor((y-16)/GRID);j<=Math.floor((y+h+16)/GRID);j++)put(GS,i*GRID+1,j*GRID+1,s)}
function prop(img,o,bw=0,bh=0,more){const p={img,x:Math.round(o.x),y:Math.round(o.y),...more};put(GP,p.x,p.y,p);if(bw)solid(p.x-bw/2,p.y-bh,bw,bh);return p}
/* gates: they stand on open tiles and are solid while shut */
const lent=k=>!!window.Together?.lent?.(k);      // a friend on this floor has opened it already
const GATES=[{id:'east',m:TOP,...EASTGATE,shut:()=>!S.gate&&!lent('gate')},{id:'bar',m:TOP,...BAR,shut:()=>!S.bar&&!lent('bar')},{id:'crypt',m:CRYPT,...U_GATE,shut:()=>!S.crypt&&!lent('crypt')},{id:'tower',m:TOWER,...V_GATE,shut:()=>S.levers.length<2&&!lent('tower')}];
for(const q of GATES){q.X=q.m.x0+q.x*T;q.Y=q.y*T;q.W=q.w*T;q.H=q.h*T}
const wall=(m,x,y)=>!get(m,Math.floor((x-m.x0)/T),Math.floor(y/T));
function blocked_(x,y,r){if(!built)build();const m=mapOf(x),a=x-r,b=x+r,c=y-r*.6,d=y+r*.5;
  if(wall(m,a,c)||wall(m,b,c)||wall(m,a,d)||wall(m,b,d)||wall(m,x,y)||wall(m,a,y)||wall(m,b,y)||wall(m,x,c)||wall(m,x,d))return true;
  for(const q of GATES)if(q.m===m&&b>q.X&&a<q.X+q.W&&d>q.Y&&y-r*.6<q.Y+q.H&&q.shut())return true;
  if(S.boss&&m===TOP&&window.Morrow?.feast.some(o=>b>o.x-16&&a<o.x+16&&y+r*.6>o.y-7&&c<o.y))return true;
  const l=GS.get(key(Math.floor(x/GRID),Math.floor(y/GRID)));return!!l&&l.some(s=>b>s.x&&a<s.x+s.w&&y+r*.6>s.y&&c<s.y+s.h)}
/* nothing notices you through a wall */
function sees(e){const m=mapOf(P.x),n=Math.ceil(Math.hypot(P.x-e.x,P.y-e.y)/8);for(let i=1;i<n;i++)if(wall(m,mix(e.x,P.x,i/n),mix(e.y,P.y,i/n)))return false;return true}
/* how many steps every tile is from where the secret way goes on. Read by the flames, the embers and the worn stones */
function flow(m,goals,bar){const far=new Int16Array(m.w*m.h).fill(-1);let q=goals.map(([x,y])=>(y|0)*m.w+(x|0));q.forEach(o=>far[o]=0);while(q.length){const n=[];for(const o of q)for(const d of[1,-1,m.w,-m.w]){const p=o+d;if(p<0||p>=far.length||far[p]>=0||!m.t[p])continue;const i=p%m.w,j=p/m.w|0;if(bar&&bar(i,j))continue;far[p]=far[o]+1;n.push(p)}q=n}return far}
/* the way a draught runs from here: left, right, or straight up and down */
function lean(m,x,y){if(!m.far)return[0,0];let i=Math.floor((x-m.x0)/T),j=Math.floor(y/T);if(m.far[j*m.w+i]<0)return[0,0];const i0=i,j0=j;for(let n=0;n<5;n++){let b=null,v=m.far[j*m.w+i];for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const f=m.far[(j+c)*m.w+i+a];if(f>=0&&f<v){v=f;b=[a,c]}}if(!b)break;i+=b[0];j+=b[1]}const l=Math.hypot(i-i0,j-j0)||1;return[(i-i0)/l,(j-j0)/l]}
function wear(m,x,y,to=0){let i=x|0,j=y|0,n=0;while(n++<900&&m.far[j*m.w+i]>to){for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(!a||!b){const o=(j+b)*m.w+i+a;if(m.t[o])m.worn[o]=Math.max(m.worn[o],a||b?1:2)}let q=null,v=m.far[j*m.w+i];for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const f=m.far[(j+c)*m.w+i+a];if(f>=0&&f<v){v=f;q=[a,c]}}if(!q)break;i+=q[0];j+=q[1]}}

let built=false;const LAMPS=[],BRIDGES=[],PILLARS=[[77.5,37.6],[98,86],[126.5,34],[76.5,68.4]];
function open(){box(TOP,GAP.x,GAP.y,GAP.w,GAP.h,SLAB)}
function build(){built=true;layout();if(S.found)open();
  const inTown=(i,j)=>i<63;TOP.far=flow(TOP,[[38,12]],(i,j)=>i>=62||i===47&&j>=14&&j<17);
  const east=flow(TOP,[[195,82]],(i,j)=>i<=62&&j<OLDH);for(let o=0;o<east.length;o++)if(TOP.far[o]<0&&!(inTown(o%TOP.w)&&o<OLDH*TOP.w))TOP.far[o]=east[o];
  wear(TOP,16,91);wear(TOP,39,48);wear(TOP,150,58);
  paintArt();const T_=TOP;
  /* lamps on walls, one every so often. In the town almost only the ones along the way to the Cloister burn: follow them (as on Floor 3). In the maze only where somebody still walks */
  for(const first of[true,false])for(const m of first?[TOP]:MAPS)for(let j=1;j<m.h;j++)for(let i=0;i<m.w;i++){if(!get(m,i,j)||get(m,i,j-1))continue;const s=m.s[(j-1)*m.w+i];if(![sTOWN,sMAZE,sCRYPT,sTOWER].includes(s)||!get(m,i-1,j)||!get(m,i+1,j)||get(m,i-1,j-1)||get(m,i+1,j-1))continue;
    const o=on(m,i+.5,j-.55),gap=s===sMAZE?92:s===sTOWN?first?88:118:104;if(LAMPS.some(l=>Math.hypot(l.x-o.x,l.y-o.y)<gap))continue;const path=[-1,0,1].some(a=>[0,1,2].some(b=>get(m,i+a,j+b)&&m.worn[(j+b)*m.w+i+a]));if(s===sMAZE&&!path||first&&!(path&&s===sTOWN))continue;      // the way to the Cloister gets its lamps first
    if(m===TOP&&j===41&&Math.abs(i-39)<8)continue;LAMPS.push({...o,m,wall:true,lit:path||s===sTOWER||hsh(i,j)<(s===sCRYPT?.6:s===sTOWN?.12:.45),d:lean(m,o.x,(j+.5)*T)})}
  for(let k=0;k<18;k++){const a=k/18*TAU+.17,r=k%3===0?17.9:k%3===1?12:6.9,o=at(PIT.x+Math.cos(a)*r*.96,PIT.y+Math.sin(a)*r*.96);if(!blocked_(o.x,o.y,6)&&![...STONES,...BEDS,...FIRES,...STALLS,...ANVILS].some(q=>Math.hypot(q.x-o.x,q.y-o.y)<22))LAMPS.push({...o,m:TOP,lit:true,d:[0,0]})}
  for(const[x,y]of[[9.6,86.6],[24,87],[9.4,96],[23.8,96],[31,43],[48.4,43],[31,53.6],[48.4,53.6],[35.6,17.6],[42.4,17.6],[151.4,56.4],[151.4,60.6],[205,79],[212,79],[205,86.4],[212,86.4],[33.8,77.2],[42.2,74],[27.8,101.4],[45.2,101.4],[36,108.4],[94.6,95],[115.4,95],[94.6,104.6],[115.4,104.6],[28,140.4],[40.6,140.4],[28,150],[41,150],[172,119.6],[184,119.6],[173,130],[183,130],[86.6,116.6],[113,119],[141,113.6],[129,164],[196.6,196.6],[78,181],[62,120.6],[62,186.6]])LAMPS.push({...at(x,y),m:TOP,lit:true,d:lean(TOP,...Object.values(at(x,y)))});
  /* where the way to the Cloister runs without a wall lamp in sight, a post stands at the edge of the street */
  for(const[a,b]of[[16,91],[39,48]]){let i=a,j=b;for(let n=0;n<400;n++){let q=null,v=TOP.far[j*216+i];for(const[u,w]of[[1,0],[-1,0],[0,1],[0,-1]]){const f=TOP.far[(j+w)*216+i+u];if(f>=0&&f<v){v=f;q=[u,w]}}if(!q)break;i+=q[0];j+=q[1];
    const o=at(i+.5,j+.5);if(LAMPS.some(l=>l.m===TOP&&l.lit&&Math.hypot(l.x-o.x,l.y-o.y)<116))continue;const e=[[1,0],[-1,0],[2,0],[-2,0],[0,1],[0,-1]].find(([u,w])=>get(TOP,i+u,j+w)===COB&&!get(TOP,i+u+Math.sign(u),j+w+Math.sign(w)));if(!e)continue;
    const p=at(i+.5+e[0]+Math.sign(e[0])*.2,j+.6+e[1]);if([...STONES,...CHESTS,...NODES,...PEOPLE,...STALLS,...ANVILS].some(s=>Math.hypot(s.x-p.x,s.y-p.y)<30))continue;LAMPS.push({...p,m:TOP,lit:true,d:lean(TOP,o.x,o.y)})}}
  for(const l of LAMPS)if(!l.wall)solid(l.x-3,l.y-4,6,4);
  /* stone bridges from house to house, high over the narrow streets */
  for(let j=6;j<214;j++)for(let i=4;i<61;i++)if((j<100||j>OLDH)&&TOP.t[j*216+i]===COB&&!get(TOP,i-1,j)&&get(TOP,i+1,j)&&get(TOP,i+2,j)&&!get(TOP,i+3,j)&&[-2,-1,1,2].every(b=>get(TOP,i+1,j+b)&&!get(TOP,i-1,j+b)&&!get(TOP,i+3,j+b))&&!BRIDGES.some(b=>Math.hypot(b.i-i,b.j-j)<13))BRIDGES.push({i,j,...at(i+1.5,j),v:hsh(j,i)<.5});
  const free=(o,r)=>!blocked_(o.x,o.y,r)&&![...STONES,...CHESTS,...NODES,...COINS,...BEDS,...FIRES,...STALLS,...ANVILS,...PEOPLE,...LAMPS,LADDER,FROM4,ARRIVE,CLOISTER].some(q=>Math.hypot(q.x-o.x,q.y-o.y)<r+14);
  prop(ART.church,at(39.5,41),220,14);prop(ART.fountain,at(39.5,49),62,20);prop(ART.stair,CLOISTER,0,0);solid(CLOISTER.x-24,CLOISTER.y-26,48,18);for(const x of[33,44])for(const y of[12.6,16])prop(ART.column[y>14?1:0],at(x,y),12,7);
  prop(ART.stair,U_IN,0,0,{up:1});solid(U_IN.x-24,U_IN.y-24,48,16);prop(ART.ladder,U_LADDER,20,6);prop(ART.well,LADDER,26,12);
  prop(ART.tower,at(208.5,78),150,20);prop(ART.blind,at(...cellAt(6,2).map((v,i)=>i?v-1.45:v)),0,0);
  for(const p of PILLARS)prop(ART.pillar,at(...p),72,30);
  prop(ART.kiln,at(30.4,103.6),54,22);prop(ART.mould,at(32.6,107.4),26,9);prop(ART.mould,at(29.6,107),26,9);for(const s of[-1,1])solid(FRAME.x+s*102-4,FRAME.y-5,8,5);prop(ART.junk[1],at(44.4,107.8),20,9);
  solid(TABLE.x-60,TABLE.y-9,120,9);
  for(const c of CELL.mine){const o=cellMid(c);prop(ART.wreck[c%3],{x:o.x,y:o.y+9});solid(o.x-11,o.y-9,22,18)}for(const c of CELL.theirs){const o=cellMid(c,1);prop(ART.wreck[(c+1)%3],{x:o.x,y:o.y+9})}
  solid(CELL.x+168,CELL.y-8,CELL.far-CELL.x-336,BALL.h*T);for(let i=0;i<3;i++)prop(ART.column[i===1?1:0],{x:(CELL.x+CELL.far)/2,y:CELL.y+12+i*74});
  for(const o of STONES)solid(o.x-8,o.y-7,16,7);for(const o of BEDS)prop(ART.bed,o,22,24);for(const o of STALLS)prop(ART.stall,o,50,14);for(const o of ANVILS)prop(ART.anvil,o,30,9);for(const o of FIRES)solid(o.x-7,o.y-6,14,8);
  for(const[x,y,v]of[[10.6,96.4,0],[13,87.2,1],[24.2,90,2],[39.6,75],[34,77.4,1],[7,31.6,0],[47,97.6,1],[53.8,92.6,0],[58.6,27.8,1],[22.4,40.4,0],[30,54,1],[49,42.4,2]])prop(ART.junk[v||0],at(x,y),20,9);
  for(const[x,y]of[[8,7.6],[23.4,7.6],[8,12],[8,28],[28.6,28],[17,21.8],[23,28],[8,41],[16,47],[24,40.4],[32,40.6],[42.4,36],[52,36.4],[42.4,43]]){const o=uat(x,y);prop(ART.tomb[hsh(x|0,y|0)*3|0],o,18,10)}
  prop(ART.tree[0],TREE,10,6);solid(GLASS.x-6,GLASS.y-6,12,6);      // see morrow.js
  for(let j=22;j<96;j+=2)for(let i=64;i<154;i+=2){const o=at(i+hsh(i,j+3)*2,j+hsh(i+3,j)*2),k=hsh(i+5,j+9),z=TOP.t[(o.y/T|0)*216+((o.x-X0)/T|0)];if(pit((o.x-X0)/T,o.y/T)<21.5)continue;
    if(z===DIRT&&k<.16&&free(o,16))prop(k<.05?ART.column[1]:k<.08?ART.column[0]:ART.rubble[k*100%3|0],o,k<.08?12:0,7);else if(z===GRASS&&k<.3&&free(o,14))k<.035?prop(ART.tree[0],o,10,6):prop(ART.tuft[k*20%2|0],o);else if(z===ASH&&k<.12&&free(o,18))prop(ART.tuft[2],o)}
  /* what stands in the southern land */
  for(const[x,y]of[[76,118.6],[80,118],[84.4,118.4],[77,122.6],[81,123],[87.6,122.4],[78,127],[84,127.4]])prop(ART.tomb[hsh(x|0,y|0)*3|0],at(x,y),18,10);
  for(let i=0;i<5;i++){prop(ART.column[i===1||i===3?1:0],at(106+i*3.6,125),12,7);prop(ART.column[i===2?1:0],at(106+i*3.6,132),12,7)}
  for(const[x,y]of[[139,114],[144,113],[149.4,115],[140.6,120],[146,119.6],[151.8,120.6],[143.4,126],[149,126.4]])prop(ART.tree[0],at(x,y),10,6);
  for(const[x,y,v]of[[172.6,126,0],[183.4,126,0],[175,117.6,1],[181.4,117.6,1]])prop(ART.column[v],at(x,y),12,7);
  for(const[x,y]of[[84,149],[88.6,148],[86,157]])prop(ART.mould,at(x,y),26,9);for(const[x,y,v]of[[92,151,0],[82.6,154,1],[90,160,2]])prop(ART.rubble[v],at(x,y),18,7);prop(ART.junk[2],at(93.6,155),20,9);
  for(const[x,y,v]of[[152,149,1],[156,145.6,2],[163,149.4,3],[154.4,155.6,3],[161,157.6,1]])prop(ART.tree[v],at(x,y),10,6);
  prop(ART.fountain,at(82,187),62,20);for(const[x,y,v]of[[76.6,184,0],[87.6,184,1],[76.6,191.4,1],[87.4,191,0]])prop(ART.column[v],at(x,y),12,7);
  for(const p of[[159,187.6]])prop(ART.pillar,at(...p),72,30);prop(ART.kiln,at(190,187),54,22);prop(ART.kiln,at(198,188.6),54,22);prop(ART.mould,at(189,192.6),26,9);
  for(const[x,y,v]of[[29,142,1],[39.8,147.4,0],[8.6,175,0],[56,207,1],[49.4,201.4,2],[14.4,119.4,1],[50,170.4,0],[31,150.4,2]])prop(ART.junk[v],at(x,y),20,9);
  for(let j=98;j<222;j+=2)for(let i=64;i<214;i+=2){if(j<OLDH&&i>=90&&i<120)continue;const o=at(i+hsh(i,j+3)*2,j+hsh(i+3,j)*2),k=hsh(i+5,j+9),z=TOP.t[(o.y/T|0)*216+((o.x-X0)/T|0)];
    if(z===DIRT&&k<.1&&free(o,16))prop(k<.03?ART.column[1]:ART.rubble[k*100%3|0],o,k<.03?12:0,7);else if(z===GRASS&&k<.3&&free(o,14))prop(ART.tuft[k*20%2|0],o);else if(z===ASH&&k<.14&&free(o,18))prop(ART.tuft[2],o)}
  /* bare trees along the edge of every thicket, so that it reads as something you cannot walk through */
  for(let j=98;j<223;j+=2)for(let i=64;i<215;i+=2){const x=i+hsh(i,j)*1.6,y=j+hsh(j,i)*1.6;if(get(TOP,x|0,y|0)||TOP.s[(y|0)*216+(x|0)]!==sTHORN)continue;const by=(a,b)=>get(TOP,(x+a)|0,(y+b)|0);if([[0,-1],[0,-2],[1,-1],[-1,-1]].some(([a,b])=>by(a,b))?hsh(i,j+1)<.5:[[0,3],[0,2],[2,0],[-2,0]].some(([a,b])=>by(a,b))?hsh(i,j+1)<.8:hsh(i,j+1)<.12)prop(ART.tree[1+(hsh(i+2,j)*3|0)],at(x,y))}
  /* the dead wood: bare trees all along its edges */
  for(let j=22;j<96;j+=2)for(let i=132;i<155;i+=2){const x=i+hsh(i,j)*1.6,y=j+hsh(j,i)*1.6;if(!get(TOP,x|0,y|0)&&![[0,3],[0,2],[1,1],[-1,1]].some(([a,b])=>get(TOP,(x+a)|0,(y+b)|0)&&hsh(i,j+1)<.55)&&TOP.s[(y|0)*216+(x|0)]===sTHORN)prop(ART.tree[1+(hsh(i+2,j)*3|0)],at(x,y))}
  mapArt()}

/* ---------- pictures, painted once. Moonlit limestone: cool shadows, pale edges, warm windows ---------- */
let ART=null,seed_=7;const rnd=()=>(seed_=(seed_*16807)%2147483647)/2147483647;
const LIME=['#3b3a4e','#54536a','#6e6d85','#8b8a9e','#aeacb9','#d2ced2'],ROOF=[['#2b3048','#39405c','#4a5272','#616a8c'],['#3d2c3c','#533c4c','#6b4e5c','#876672'],['#263c46','#33505a','#456670','#5d828a']],/* roof tiles of the houses: warm or green, never the grey of the street, so nobody takes a roof for a road */
TILES=[['#4a2422','#7d3f35','#a35a45','#d08a63'],['#3d2646','#61406b','#83598a','#b588b2'],['#1b3f42','#2d6462','#438679','#7ab89c']],WARM=['#8a5230','#e89a45','#ffd483','#fff2c4'],WOOD=['#33242a','#523a37','#74544a','#957060'];
/* a block of cut stone at a, b */
function ashlar(x,a,b,w,h,c=1,s=0){R(x,LIME[c],a,b,w,h);for(let y=0;y<h;y+=7)for(let u=(y/7+s)%2?-6:0;u<w;u+=13){const l=Math.max(0,u),r=Math.min(w,u+12);if(r<=l)continue;const k=hsh(a+u+s,b+y);R(x,LIME[k<.25?Math.max(0,c-1):k>.82?c+1:c],a+l,b+y,r-l,Math.min(6,h-y));R(x,LIME[Math.min(5,c+1)],a+l,b+y,r-l,1)}}
function edge(x,a,b,w,h){R(x,O,a-1,b-1,w+2,h+2)}
function pane(x,a,b,w,h,on=true){edge(x,a,b,w,h);R(x,on?WARM[1]:'#232438',a,b,w,h);if(on){R(x,WARM[2],a+1,b+1,w-2,h-2);R(x,WARM[3],a+1,b+1,Math.max(1,w/3|0),2)}else R(x,'#343650',a,b,w,2);R(x,O,a+(w>>1),b,1,h);R(x,LIME[4],a-2,b+h+1,w+4,1)}
/* the church on the Bell Square. Its bell is gone */
function church(){const W=228,H=184,[c,x]=mk(W,H);
  for(const s of[0,1]){const a=s?W-50:4;edge(x,a,58,46,H-58);ashlar(x,a,58,46,H-58,2,s);R(x,LIME[4],a,58,4,H-58);R(x,LIME[0],a+40,58,6,H-58);for(let y=0;y<56;y++){const w=y*.82;R(x,O,a+23-w/2-1,2+y,w+2,1);R(x,ROOF[0][y%6===0?0:y%6<3?2:1],a+23-w/2,2+y,w,1);R(x,ROOF[0][3],a+23-w/2,2+y,2,1)}
    for(const y of[72,112,146]){edge(x,a+17,y,12,22);R(x,y===72&&s?'#1b1a2a':'#2a2b42',a+17,y,12,22);disc(x,O,a+23,y,7,5);disc(x,'#2a2b42',a+23,y,6,4);R(x,LIME[4],a+15,y+23,16,2)}R(x,O,a-2,104,50,4);R(x,LIME[4],a-1,105,48,2)}
  edge(x,50,70,W-100,H-70);ashlar(x,50,70,W-100,H-70,2,3);for(let y=0;y<44;y++){const w=(W-100)*y/44;R(x,O,W/2-w/2-1,28+y,w+2,1);ashlar(x,Math.round(W/2-w/2),28+y,Math.max(1,Math.round(w)),1,2,1)}for(let y=0;y<44;y++){const w=(W-96)*y/44;R(x,LIME[5],W/2-w/2,28+y,3,2);R(x,LIME[0],W/2+w/2-3,28+y,3,2)}
  const cx=W/2,cy=88;disc(x,O,cx,cy,25,25);disc(x,LIME[4],cx,cy,24,24);disc(x,'#1c1d33',cx,cy,20,20);for(let i=0;i<12;i++){const a=i/12*TAU;for(let r=4;r<20;r++){const q=(i+(r>12))%3;R(x,['#4f7fc4','#8c5fc0','#5fb0c8'][q],cx+Math.cos(a+.13)*r-1,cy+Math.sin(a+.13)*r-1,2,2);R(x,O,cx+Math.cos(a)*r,cy+Math.sin(a)*r,1,1)}}disc(x,O,cx,cy,5,5);disc(x,'#d9e6ff',cx,cy,4,4);
  R(x,O,46,118,W-92,5);R(x,LIME[4],47,119,W-94,3);
  disc(x,O,cx,146,26,20);disc(x,LIME[3],cx,146,24,18);R(x,O,cx-22,146,44,H-146);disc(x,O,cx,146,19,14);R(x,'#4a3036',cx-18,146,36,H-146);disc(x,'#4a3036',cx,146,17,12);for(let i=-16;i<18;i+=6)R(x,'#33222a',cx+i,136,1,H-136);R(x,O,cx-1,132,2,H-132);for(const y of[150,168])R(x,'#8c8a94',cx-17,y,34,3);disc(x,'#c9a24a',cx-5,162,2,3);disc(x,'#c9a24a',cx+5,162,2,3);
  R(x,O,cx-20,157,40,4);R(x,WOOD[2],cx-20,158,40,2);R(x,LIME[4],cx-34,H-4,68,2);R(x,LIME[5],cx-34,H-5,68,1);
  for(const a of[66,150]){edge(x,a,132,12,34);R(x,'#23253c',a,132,12,34);for(let i=0;i<5;i++)R(x,['#4f7fc4','#8c5fc0'][i%2],a+2,134+i*6,8,4);disc(x,O,a+6,131,7,5);disc(x,'#23253c',a+6,131,6,4)}
  for(let i=0;i<50;i++){const a=hsh(i,61)*W,b=H-2-hsh(i,62)**2*60;R(x,['#3a5a48','#4c7356'][i%2],a,b,4,2)}return c}
function fountain(){const[c,x]=mk(68,58);disc(x,O,34,44,33,13);disc(x,LIME[1],34,44,32,12);disc(x,LIME[4],34,42,32,11);disc(x,O,34,42,27,8);disc(x,'#33344a',34,42,26,7);for(let i=0;i<13;i++)R(x,'#474960',12+hsh(i,3)*42,38+hsh(i,4)*7,5,1);R(x,O,28,14,13,28);ashlar(x,29,15,11,26,3);R(x,LIME[5],29,15,2,26);disc(x,O,34,14,16,5);disc(x,LIME[2],34,14,15,4);disc(x,LIME[5],34,12,15,3);disc(x,'#33344a',34,12,11,2);R(x,O,31,2,7,10);R(x,LIME[4],32,3,5,8);return c}
/* a mouth in the ground with steps going down into the dark */
function stairmouth(){const[c,x]=mk(56,50);edge(x,3,14,50,35);ashlar(x,3,14,50,35,3);disc(x,O,28,16,22,13);disc(x,LIME[3],28,17,21,12);R(x,LIME[5],5,14,3,35);R(x,O,12,18,32,31);disc(x,O,28,19,16,9);R(x,'#11111d',13,20,30,29);disc(x,'#11111d',28,19,14,7);for(let i=0;i<5;i++){R(x,LIME[Math.max(0,3-i)],13+i*2,45-i*5,30-i*4,3);R(x,O,13+i*2,48-i*5,30-i*4,1)}R(x,LIME[5],22,5,12,5);R(x,O,27,6,2,3);return c}
function column(v){const h=v?20:52,[c,x]=mk(20,h);edge(x,1,h-7,18,6);R(x,LIME[2],1,h-7,18,6);R(x,LIME[5],1,h-7,18,1);R(x,O,3,v?2:4,14,h-9);for(let y=v?3:6;y<h-7;y++){R(x,LIME[(y+v)%12===0?1:3],4,y,12,1);R(x,LIME[5],4,y,2,1);R(x,LIME[1],12,y,4,1);R(x,LIME[2],8,y,1,1)}if(v){R(x,O,3,1,5,3);R(x,LIME[5],9,3,7,1)}else{edge(x,2,1,16,5);R(x,LIME[4],2,1,16,5);R(x,LIME[5],2,1,16,1)}for(let i=0;i<6;i++)R(x,i%2?'#3a5a48':'#4c7356',3+hsh(i,v)*12,h-4-hsh(i,v+2)*12,3,2);return c}
function ladder(){const[c,x]=mk(26,64);for(const a of[4,18]){R(x,O,a-1,0,5,64);R(x,WOOD[2],a,0,3,64);R(x,WOOD[3],a,0,1,64)}for(let y=5;y<62;y+=8){R(x,O,5,y-1,15,5);R(x,WOOD[3],5,y,15,2)}return c}
function well(){const[c,x]=mk(40,46);for(const a of[4,32]){R(x,O,a-1,8,6,28);R(x,WOOD[2],a,9,4,26)}R(x,O,1,4,38,7);R(x,ROOF[1][2],2,5,36,3);R(x,ROOF[1][1],2,8,36,2);disc(x,O,20,34,18,10);disc(x,LIME[2],20,35,17,9);disc(x,LIME[4],20,32,17,8);disc(x,O,20,32,12,5);disc(x,'#0f0f1a',20,33,11,4);R(x,O,14,26,2,10);R(x,O,24,26,2,10);R(x,WOOD[3],14,29,12,2);return c}
/* the foot of the tower. It goes on far above what you can see */
function bigtower(){const W=172,H=250,[c,x]=mk(W,H);edge(x,6,1,W-12,H-1);ashlar(x,6,0,W-12,H,2,5);R(x,LIME[4],6,0,7,H);R(x,LIME[3],13,0,6,H);R(x,LIME[1],W-26,0,12,H);R(x,LIME[0],W-14,0,8,H);
  for(const y of[46,112,176]){R(x,O,1,y,W-2,12);R(x,LIME[3],2,y+1,W-4,9);R(x,LIME[5],2,y+1,W-4,2);for(let a=8;a<W-10;a+=16){R(x,O,a,y+11,8,6);R(x,LIME[1],a+1,y+11,6,5)}}for(const[a,b]of[[40,14],[120,14],[80,72],[44,138],[118,138]])pane(x,a,b,11,24,b!==72);
  const cx=86;disc(x,O,cx,204,30,20);disc(x,LIME[4],cx,204,28,18);R(x,O,cx-25,204,50,46);disc(x,O,cx,205,21,14);R(x,'#10101c',cx-20,205,40,45);disc(x,'#10101c',cx,205,19,12);for(let i=0;i<3;i++)R(x,LIME[2-i],cx-20+i*3,246-i*5,40-i*6,3);
  for(let i=0;i<80;i++)R(x,i%2?'#3a5a48':'#4c7356',8+hsh(i,71)*(W-20),H-2-hsh(i,72)**2*90,4,2);for(let y=0;y<34;y++){x.globalAlpha=(34-y)/38;R(x,'#0b0b18',5,y,W-10,1)}x.globalAlpha=1;return c}
/* a gate in the maze that was bricked up long ago */
function blind(){const[c,x]=mk(44,38);disc(x,O,22,15,21,14);disc(x,LIME[4],22,16,20,13);R(x,O,1,15,42,23);R(x,LIME[4],2,15,40,23);disc(x,O,22,17,16,11);R(x,O,6,17,32,21);ashlar(x,7,17,30,21,1);for(let y=8;y<18;y++){const w=Math.sqrt(1-((18-y)/11)**2)*15;R(x,LIME[1],22-w,y,w*2,1)}return c}
/* the pillars that hold up the floor above */
function pillar(){const W=92,H=196,[c,x]=mk(W,H);R(x,O,8,0,76,H-14);for(let a=0;a<74;a++){const k=Math.sin(a/73*Math.PI),l=a<12?3:a<26?4:a<46?3:a<62?2:1;R(x,LIME[Math.max(0,l-1)],9+a,0,1,H-24+k*7);for(let y=10+(a%2);y<H-26;y+=24)R(x,LIME[Math.max(0,l-2)],9+a,y+k*6,1,2)}disc(x,O,46,H-18,45,17);disc(x,LIME[1],46,H-19,44,15);disc(x,LIME[3],46,H-24,43,13);disc(x,LIME[1],46,H-25,37,9);for(let a=0;a<74;a++){const k=Math.sin(a/73*Math.PI);R(x,LIME[a<12?2:a<26?3:a<46?2:a<62?1:0],9+a,H-46,1,14+k*8)}for(let y=0;y<60;y++){x.globalAlpha=(60-y)/60;R(x,'#0b0b18',8,y,76,1)}x.globalAlpha=1;for(let i=0;i<40;i++)R(x,i%2?'#3a5a48':'#4c7356',6+hsh(i,81)*78,H-8-hsh(i,82)*30,4,2);return c}
function bed(){const[c,x]=mk(44,58);for(const a of[2,38]){R(x,O,a-1,8,6,49);R(x,WOOD[1],a,9,4,47);R(x,WOOD[3],a,9,1,47)}x.translate(8,20);edge(x,2,1,24,35);R(x,WOOD[2],2,1,24,35);R(x,WOOD[3],2,1,24,3);R(x,'#e9e2d6',4,5,20,11);R(x,'#fffaf0',5,6,18,4);R(x,'#44608c',4,15,20,18);R(x,'#5f80b0',4,15,20,3);R(x,'#7f9fc8',4,19,20,1);R(x,'#34496e',20,18,4,15);x.translate(-8,-20);R(x,O,0,0,44,17);for(let i=0;i<7;i++){R(x,i%2?'#d9d2c4':'#4f6f9c',1+i*6,1,6,13);disc(x,i%2?'#d9d2c4':'#4f6f9c',3+i*6,13,2,2)}R(x,'#ffffff44',1,1,42,2);return c}
function stall(){const[c,x]=mk(56,48);for(const i of[4,48]){R(x,O,i,12,5,34);R(x,WOOD[1],i+1,13,3,32)}R(x,O,2,30,52,17);R(x,WOOD[2],3,31,50,15);R(x,WOOD[3],3,31,50,3);for(const i of[15,28,41])R(x,WOOD[1],i,34,1,12);['#e4574a','#7fe3f0','#a5e27a','#c98af0'].forEach((k,i)=>{R(x,O,10+i*10,22,6,9);R(x,k,11+i*10,24,4,6);R(x,'#f6efe0',12+i*10,21,2,2)});R(x,O,0,1,56,14);for(let i=0;i<9;i++)R(x,i%2?'#d9d2c4':'#5d5290',1+i*6,2,6,12);return c}
function anvil(){const[c,x]=mk(34,30);R(x,O,8,16,17,14);R(x,WOOD[1],9,17,15,12);R(x,O,3,5,28,12);R(x,'#8c8a94',4,6,26,7);R(x,'#c3beba',4,6,26,2);R(x,O,13,12,9,5);return c}
function junk(v){const[c,x]=mk(30,28);if(v===0){for(const[a,b,w]of[[1,12,15],[14,10,15],[7,0,13]]){edge(x,a,b,w,14);R(x,WOOD[2],a,b,w,14);R(x,WOOD[3],a,b,w,2);R(x,WOOD[1],a,b+7,w,1)}}else if(v===1){for(const a of[2,16]){disc(x,O,a+6,14,7,12);disc(x,WOOD[2],a+6,14,6,11);disc(x,WOOD[1],a+6,5,5,3);for(const y of[9,18])R(x,'#8c8a94',a,y,13,1);R(x,WOOD[3],a+2,8,2,12)}}else{edge(x,3,10,24,12);R(x,WOOD[2],3,10,24,12);R(x,WOOD[3],3,10,24,2);for(let i=0;i<6;i++)disc(x,['#7a9a5a','#c9803e'][i%2],7+i*3.4|0,9,2,2);disc(x,O,8,23,5,4);disc(x,WOOD[1],8,23,3,3);disc(x,O,22,23,5,4);disc(x,WOOD[1],22,23,3,3)}return c}
function tomb(v){const[c,x]=mk(26,30);if(v===2){edge(x,2,12,22,16);R(x,LIME[2],2,12,22,16);R(x,LIME[4],2,12,22,5);R(x,LIME[5],2,12,22,1);R(x,LIME[1],5,20,16,1);R(x,O,12,14,2,2)}else{disc(x,O,13,11,10,10);R(x,O,3,11,21,18);disc(x,LIME[2],13,11,9,9);R(x,LIME[2],4,11,19,17);R(x,LIME[4],4,10,2,18);R(x,LIME[1],19,11,4,17);if(v){R(x,LIME[0],12,8,3,12);R(x,LIME[0],8,11,11,3)}else for(let i=0;i<3;i++)R(x,LIME[0],9,10+i*5,10-i*2,1)}return c}
function rubble(v){const[c,x]=mk(28,16);for(let i=0;i<5+v;i++){const a=2+hsh(i,v+9)*19|0,b=5+hsh(i,v+8)*6|0,w=4+hsh(i,v+7)*5|0;edge(x,a,b,w,5);R(x,LIME[2+i%2],a,b,w,5);R(x,LIME[4],a,b,w,1)}return c}
function tuft(v){const[c,x]=mk(14,10);for(let i=0;i<6;i++){const h=3+hsh(i,v)*6|0;R(x,v===2?['#4a4250','#655a68'][i%2]:['#3b6a50','#5a8f66','#7fb083'][i%3],1+i*2+(i%2),9-h,1,h)}if(v===1)R(x,'#d9e6ff',6,1,2,2);return c}
function tree(v){const[c,x]=mk(58,66);if(v===0){for(let y=36;y<65;y++){R(x,O,26,y,8,1);R(x,WOOD[2],27,y,5,1)}for(const[k,dx,dy,q]of[['#1f4a3c',0,2,1],['#2f6a4c',0,0,.94],['#478a5c',-3,-4,.7],['#76b377',-6,-8,.36]]){seed_=505;for(let i=0;i<8;i++){const a=i/8*TAU;disc(x,k,29+Math.cos(a)*13+dx|0,22+Math.sin(a)*9+dy|0,11*q|0,9*q|0)}disc(x,k,29+dx,22+dy,14*q|0,11*q|0)}return c}
  seed_=90+v*17;const arm=(a,b,an,l,w)=>{for(let i=0;i<l;i++){an+=(rnd()-.5)*.22;a+=Math.cos(an);b+=Math.sin(an);const q=Math.max(1,w*(1-i/l));R(x,O,a-q/2-1,b-1,q+2,3);if(i>4&&rnd()<.11&&l>9)arm(a,b,an+(rnd()<.5?-.8:.8),l*.55|0,w*.55)}};arm(29,65,-1.57+(v-2)*.12,44,8);
  const d=x.getImageData(0,0,58,66),q=d.data;for(let j=0;j<66;j++)for(let i=0;i<58;i++){const o=(j*58+i)*4;if(q[o+3]&&i&&i<57&&q[o-1]&&q[o+7]&&q[o-233+0]!==undefined){const l=i<2||!q[o-5];const k=l?[132,120,136]:[84,74,92];q[o]=k[0];q[o+1]=k[1];q[o+2]=k[2]}}x.putImageData(d,0,0);return c}
/* the founders' oven, cold for years, and the moulds they left standing */
function kiln(){const[c,x]=mk(70,92);edge(x,22,1,24,50);ashlar(x,22,1,24,50,1);R(x,LIME[4],20,1,28,3);disc(x,O,35,62,33,24);disc(x,'#5e4a4c',35,62,32,23);R(x,O,2,62,67,29);R(x,'#5e4a4c',3,62,65,28);for(let j=0;j<9;j++)for(let i=0;i<9;i++){const a=3+i*8-(j%2)*4,b=40+j*5.6|0;if(((a+3-35)/32)**2+(Math.min(0,b-62)/22)**2<.94)R(x,['#7a5c56','#8c6a5e','#6c524f'][hsh(i,j)*3|0],Math.max(3,a),b,7,4)}disc(x,O,35,74,15,12);R(x,O,20,74,31,17);disc(x,'#17121a',35,74,13,10);R(x,'#17121a',22,74,27,17);R(x,'#3d2c30',24,86,23,4);for(let i=0;i<6;i++)R(x,i%2?'#5a4a4c':'#76686a',25+i*4,84-i%3,3,3);return c}
function mould(){const[c,x]=mk(32,30);edge(x,2,17,28,11);R(x,WOOD[1],2,17,28,11);R(x,WOOD[2],2,17,28,3);disc(x,O,16,10,11,9);R(x,O,5,10,23,10);disc(x,'#8f7a68',16,10,10,8);R(x,'#8f7a68',6,10,21,9);R(x,'#b39c84',8,6,3,12);R(x,'#6e5c50',21,8,4,11);R(x,O,14,1,5,4);return c}
/* what is left of the furniture: a fallen chandelier, a broken plinth, a heap of roof beams */
function wreck(v){const[c,x]=mk(30,30);if(v===0){disc(x,O,15,19,14,8);disc(x,'#8a6a3a',15,19,13,7);disc(x,'#33323f',15,19,9,4);for(let i=0;i<6;i++){const a=i/6*TAU,u=15+Math.cos(a)*11,w=19+Math.sin(a)*6;R(x,O,u-2,w-7,4,7);R(x,'#e9e2d6',u-1,w-6,2,5)}R(x,O,14,8,3,12);R(x,'#c9a24a',15,8,1,12)}
  else if(v===1){edge(x,3,20,24,8);R(x,LIME[2],3,20,24,8);R(x,LIME[4],3,20,24,2);edge(x,6,7,18,13);ashlar(x,6,7,18,13,3);R(x,LIME[5],6,7,12,2);R(x,O,17,5,8,4);R(x,'#4c7356',5,24,6,3)}
  else{for(const[a,b,w]of[[2,20,26],[5,14,22],[1,9,20]]){R(x,O,a-1,b-1,w+2,8);R(x,WOOD[1],a,b,w,6);R(x,WOOD[3],a,b,w,2);R(x,WOOD[0],a+w-3,b+2,3,4)}}return c}
function paintArt(){ART={kiln:kiln(),mould:mould(),wreck:[0,1,2].map(wreck),church:church(),fountain:fountain(),stair:stairmouth(),column:[0,1].map(column),ladder:ladder(),well:well(),tower:bigtower(),blind:blind(),pillar:pillar(),bed:bed(),stall:stall(),anvil:anvil(),junk:[0,1,2].map(junk),tomb:[0,1,2].map(tomb),rubble:[0,1,2].map(rubble),tuft:[0,1,2].map(tuft),tree:[0,1,2,3].map(tree)}}

/* ---------- ground: painted in 128 px pieces when they first come into view, then kept ---------- */
const TILE=128,NT=8;
const FLOORS={[COB]:['#3e4157','#51556e','#5f647f','#6e738e'],[FLAG]:['#4a4c62','#5d6078','#6a6d86','#777a92'],[SLAB]:['#3f4155','#4e5168','#595c74','#646881'],[TERR]:['#574f5c','#6f6570','#7d727b','#8b7f86'],[CELLAR]:['#34333f','#454350','#504e5c','#5b5968'],[HALL]:['#3c3a4a','#4e4b5e','#5a576b','#686479'],[BELL]:['#413e4e','#55516a','#625d78','#706b88']};
function stones(x,m,i,j,a,b,k){const C=FLOORS[k],w=m.worn[j*m.w+i],big=k!==COB||w===2;R(x,C[0],a,b,16,16);
  if(k===BELL||k===HALL&&(i+j)%2===0&&k===HALL){for(const[u,v]of[[0,0],[8,0],[0,8],[8,8]]){const q=hsh(i*2+(u>>3),j*2+(v>>3));R(x,C[q<.5?1:2],a+u,b+v,7,7);R(x,C[3],a+u,b+v,7,1)}return}
  const h=big?8:5,l=big?(k===FLAG||k===TERR?16:12):6;for(let v=0,n=0;v<16;v+=h,n++)for(let u=-((j*(16/h|0)+n)%2)*(l>>1)-((i*16)%l);u<16;u+=l){const p=Math.max(0,u),r=Math.min(16,u+l-1);if(r<=p)continue;const q=hsh(Math.floor((i*16+u)/l)+k*7,j*4+n),t=Math.min(3,(q<.3?1:q<.8?2:3)-(k===COB&&q<.12?1:0));R(x,C[t],a+p,b+v,r-p,Math.min(h-1,16-v));if(w){x.globalAlpha=(w===2?.4:.2)*(vn(i*.45+3,j*.45)<.42?.25:1);R(x,'#c9c6cf',a+p,b+v,r-p,Math.min(h-1,16-v));x.globalAlpha=1}else if(q>.6)R(x,C[3],a+p,b+v,r-p,1)}
  if(!w&&hsh(i+31,j)<.14)R(x,'#41604f',a+hsh(i,j+5)*11,b+hsh(i+5,j)*12,4,2)}
function earth(x,i,j,a,b,k){const P_=k===GRASS?['#264a46','#2f5850','#3a6a5a','#4b7f66']:k===DIRT?['#4d4a5b','#5c5969','#6b6777','#7b7683']:k===ASH?['#4d4657','#5b5265','#685e71','#786d80']:['#332b34','#40353c','#4d4046','#5b4d50'];
  for(let u=0;u<16;u+=2)for(let v=0;v<16;v+=2){const X=i*8+(u>>1),Y=j*8+(v>>1),n=vn(X/13,Y/11)*.65+hsh(X,Y)*.35;R(x,P_[n<.36?0:n<.56?1:n<.76?2:3],a+u,b+v,2,2)}
  const q=hsh(i+4,j+8);if(k===GRASS&&q<.3)for(let n=0;n<4;n++)R(x,'#5f9a74',a+hsh(i+n,j)*14,b+hsh(i,j+n)*12,1,3);if(k===DIRT&&q<.3){const w=4+q*14|0;R(x,'#33313f',a+3,b+6,w,4);R(x,'#8b8a9e',a+3,b+5,w,3);R(x,'#aeacb9',a+3,b+5,w,1)}if(k===ASH&&q<.2)R(x,'#6d6478',a+4,b+8,5,1)}
const rows_={[sTOWN]:3,[sRUIN]:1,[sDROP]:2,[sTHORN]:1,[sMAZE]:2,[sCRYPT]:2,[sTOWER]:3,[sEDGE]:1};
const house=(i,j)=>{const v=j>>3,u=Math.floor((i+hsh(v,3)*6)/5);return[u,v]};
function front(x,m,i,j,a,b,s,k,n){ // k: tiles above the ground, n: how many the face has
  const C=s===sTOWN?1+(hsh(...house(i,j))*2.4|0):s===sDROP?2:s===sMAZE?2:s===sTOWER?2:1;ashlar(x,a,b,16,16,C,i%2);
  if(k===n-1){if(s===sTOWN){const E=TILES[hsh(...house(i,j))*3|0];R(x,E[2],a,b,16,3);R(x,E[3],a,b,16,1);for(let u=1;u<16;u+=4)R(x,E[0],a+u,b+1,1,2);R(x,O,a,b+3,16,1);x.globalAlpha=.4;R(x,'#0c0c1a',a,b+4,16,4);x.globalAlpha=1}      // the eaves stick out and throw a shadow on the wall
    else{R(x,LIME[5],a,b,16,3);R(x,O,a,b+3,16,1)}}if(k===0){R(x,LIME[0],a,b+13,16,3);x.globalAlpha=.35;R(x,'#0c0c1a',a,b+9,16,7);x.globalAlpha=1}
  const h=hsh(i*3,j-k===0?0:0+(j+k)*7);
  if(s===sTOWN||s===sDROP){const own=(i+(s===sDROP?0:house(i,j)[0]*2))%5,up=k===1&&s===sTOWN||k===1&&s===sDROP;if(up&&own%2===1)pane(x,a+4,b+3,8,9,h<(s===sDROP?.85:S.boss?.82:.34));
    if(k===0&&own===2){edge(x,a+3,b,10,16);R(x,h<.5?'#5a3b3c':'#3b4a5e',a+3,b,10,16);R(x,O,a+8,b,1,16);R(x,'#c9a24a',a+10,b+8,2,2)}if(k===1&&own===2){disc(x,O,a+8,b+15,7,5);disc(x,LIME[4],a+8,b+15,6,4);R(x,h<.5?'#5a3b3c':'#3b4a5e',a+4,b+14,9,2)}}
  if(s===sMAZE&&k===0&&h<.12){R(x,O,a+3,b+1,1,8);R(x,O,a+4,b+7,3,1)}
  if(s===sCRYPT&&k===0&&h<.3){edge(x,a+2,b+2,12,8);R(x,'#17161f',a+2,b+2,12,8);R(x,'#c9c2b0',a+4,b+6,6,3);R(x,'#17161f',a+5,b+7,1,1);R(x,'#17161f',a+8,b+7,1,1)}
  if(s===sTOWER&&k===1&&i%6===2){edge(x,a+5,b+1,6,14);R(x,'#1b1d33',a+5,b+1,6,14);R(x,'#54608c',a+6,b+2,2,9)}
  if(h>.55&&k<2)for(let q=0;q<4;q++)R(x,q%2?'#3a5a48':'#4c7356',a+hsh(i,j+q)*12,b+hsh(i+q,j)*13,4,2)}
const isFront=(m,i,j)=>{const s=m.s[j*m.w+i]||(m===TOP?sTOWN:sCRYPT);let d=0;while(d<4&&!get(m,i,j+1+d))d++;return d<rows_[s]&&s!==sTHORN&&!(d>0&&get(m,i,j-1))};
/* a pitched roof for a house of any shape: every spot slopes down to the nearest edge. The moon stands in the north-west, so that side is bright and the far one dark */
function pitched(x,m,i,j,a,b){const[u,v]=house(i,j),C=TILES[hsh(u,v)*3|0],same=(p,q)=>{if(p<0||q<0||p>=m.w||q>=m.h||get(m,p,q)||m.s[q*m.w+p]!==sTOWN)return false;const h=house(p,q);return h[0]===u&&h[1]===v&&!isFront(m,p,q)},far=(dx,dy)=>{let n=0;while(n<9&&same(i+dx*(n+1),j+dy*(n+1)))n++;return n*16};
  const l=far(-1,0),r=far(1,0),t=far(0,-1),d=far(0,1);
  for(let q=0;q<16;q+=2)for(let p=0;p<16;p+=2){const D=[l+p+1,t+q+1,d+15-q,r+15-p];let f=0;for(let n=1;n<4;n++)if(D[n]<D[f])f=n;const h=D[f],side=f===0||f===3,near2=Math.min(...D.filter((_,n)=>n!==f))-h;let k;
    if(h<2){R(x,O,a+p,b+q,2,2);continue}
    if(near2<2&&h>3)k=3;else if(h<4)k=f===3?1:3;
    else{const row=h/6|0,c=side?j*16+q:i*16+p,e=h%6;k=[2,2,1,0][f]+(hsh((c+row%2*4)>>3,row*7+f+u*3)>.7?1:0);if(e<2)k=Math.max(0,k-1);if((c+row%2*4)%8<2&&e>=2)k=Math.max(0,k-1)}
    R(x,C[Math.min(3,k)],a+p,b+q,2,2)}
  if(hsh(u+9,v+4)<.5&&i%5===2&&j%8===4){x.globalAlpha=.45;R(x,'#0c0c1a',a+11,b+6,5,10);x.globalAlpha=1;edge(x,a+3,b,9,14);ashlar(x,a+3,b,9,14,2);R(x,LIME[5],a+2,b,11,3);R(x,'#17161f',a+5,b+1,5,2);R(x,LIME[0],a+10,b+3,2,11)}}
function roof(x,m,i,j,a,b,s){
  if(s===sTOWN)return pitched(x,m,i,j,a,b);
  if(s===sTHORN){R(x,'#14121c',a,b,16,16);for(let n=0;n<7;n++){const u=hsh(i*5+n,j)*15,v=hsh(i,j*5+n)*15;R(x,['#2b2636','#3a3346','#4a4156'][n%3],a+u,b+v,n%2?5:1,n%2?1:5)}return}
  if(s===sRUIN&&!get(m,i,j-1)&&!get(m,i-1,j)&&!get(m,i+1,j)){R(x,'#22222f',a,b,16,16);if(hsh(i,j)<.4)R(x,'#2e2e3e',a+3,b+5,8,4);return}
  if(s===sCRYPT){R(x,'#15141c',a,b,16,16);if(hsh(i,j)<.3)R(x,'#1e1d28',a+hsh(i,j+1)*9,b+hsh(j,i)*11,6,3);return}
  if(s===sTOWN){const[u,v]=house(i,j),L=house(i-1,j)[0]!==u,B=house(i,j-1)[1]!==v,C=ROOF[hsh(u,v)*3|0];R(x,C[1],a,b,16,16);for(let y=0;y<16;y+=4)for(let n=0;n<3;n++){const q=hsh(i*3+n,j*4+y);R(x,C[q<.25?0:q<.8?2:1],a+n*6-(y%8?3:0)+1,b+y,5,3);if(q>.72)R(x,C[3],a+Math.max(0,n*6-(y%8?3:0)+1),b+y,4,1)}
    if(L){R(x,O,a,b,1,16);R(x,C[3],a+1,b,2,16)}if(B){R(x,O,a,b,16,1);R(x,C[3],a,b+1,16,2)}if(hsh(u+9,v+4)<.4&&i%5===2&&j%8===4){edge(x,a+4,b+2,8,11);R(x,LIME[2],a+4,b+2,8,11);R(x,LIME[4],a+4,b+2,8,2);R(x,'#17161f',a+6,b+4,4,2)}return}
  /* the top of every other wall is almost black with a bright rim (tileAt): dark means nobody walks there */
  R(x,'#181824',a,b,16,16);if(hsh(i,j)<.3)R(x,'#20202e',a+2+hsh(j,i)*5,b+4,7,4);if(hsh(i,j+3)<.1)R(x,'#24372f',a+3,b+6,7,3)}
function tileAt(x,m,i,j,a,b){const k=get(m,i,j);
  if(k){if(k===STEP||k===STEPX){for(let n=0;n<4;n++){const c=LIME[1+(n%2)];if(k===STEP){R(x,c,a,b+n*4,16,4);R(x,LIME[4],a,b+n*4,16,1);R(x,LIME[0],a,b+n*4+3,16,1)}else{R(x,c,a+n*4,b,4,16);R(x,LIME[4],a+n*4,b,1,16);R(x,LIME[0],a+n*4+3,b,1,16)}}}
    else if(k===GRASS||k===DIRT||k===ASH||k===EARTH)earth(x,i,j,a,b,k);else stones(x,m,i,j,a,b,k);
    /* shade at the foot of walls: the moon stands in the north-west */
    x.fillStyle='#0b0b1c';if(!get(m,i,j-1)){x.globalAlpha=.34;x.fillRect(a,b,16,4);x.globalAlpha=.2;x.fillRect(a,b+4,16,5)}if(!get(m,i-1,j)){x.globalAlpha=.42;x.fillRect(a,b,5,16);x.globalAlpha=.22;x.fillRect(a+5,b,5,16)}if(!get(m,i+1,j)){x.globalAlpha=.2;x.fillRect(a+13,b,3,16)}x.globalAlpha=1;return}
  const s=m.s[j*m.w+i]||(m===TOP?sTOWN:sCRYPT);let d=0;while(d<4&&!get(m,i,j+1+d))d++;const n=rows_[s],up=!(d<n&&s!==sTHORN&&!(d>0&&get(m,i,j-1)));
  if(!up)front(x,m,i,j,a,b,s,d,n);else roof(x,m,i,j,a,b,s);if(up&&s===sTOWN)return;
  if(s===sTHORN&&d===0){for(let q=0;q<6;q++){const h=5+hsh(i*6+q,j)*9;R(x,q%2?'#3a3346':'#57496a',a+q*3,b+16-h,1,h)}}
  if(get(m,i,j-1)){R(x,O,a,b,16,1);if(s!==sTHORN)R(x,LIME[4],a,b+1,16,up?3:2)}if(get(m,i-1,j)){R(x,O,a,b,1,16);if(s!==sTHORN)R(x,LIME[4],a+1,b,up?3:1,16)}if(get(m,i+1,j)){R(x,O,a+15,b,1,16);if(up&&s!==sTHORN)R(x,LIME[3],a+12,b,3,16)}
  /* thickets: a dark line and a ragged fringe of pale twigs on every side you can come from */
  if(s===sTHORN){const tw_=(u,v,w,h,q)=>R(x,q?'#8d7f9c':'#6a5d7c',a+u,b+v,w,h);if(get(m,i,j+1))R(x,O,a,b+14,16,2);
    for(let q=0;q<5;q++){const l=3+hsh(i*7+q,j*3)*6|0,o=q*3+(hsh(i,j+q)*3|0),k=q%2;if(get(m,i,j-1))tw_(o,1,2,l,k);if(get(m,i-1,j))tw_(1,o,l,2,k);if(get(m,i+1,j))tw_(15-l,o,l,2,k);if(get(m,i,j+1))tw_(o,14-l,2,l,k)}}
  if(up&&s!==sTHORN&&!get(m,i,j-1))for(const e of[-1,1])if(!get(m,i+e,j)&&get(m,i+e,j-1))R(x,LIME[4],e<0?a:a+12,b,4,4)}      // the rim goes round inner corners
function paint(m,p,q){const[c,x]=mk(TILE,TILE);for(let j=0;j<NT;j++)for(let i=0;i<NT;i++)tileAt(x,m,p*NT+i,q*NT+j,i*16,j*16);
  if(m===TOWER&&p>11)bellfloor(x,m.x0+p*TILE,q*TILE);return c}
/* rings in the floor of the belfry, where the bell once hung */
function bellfloor(x,X,Y){const cx=HOME.x-X,cy=HOME.y+16-Y;for(const r of[52,54,112,114]){for(let i=0;i<360;i++){const a=i/360*TAU,u=cx+Math.cos(a)*r,v=cy+Math.sin(a)*r*.86;if(u>-3&&v>-3&&u<131&&v<131)R(x,r%4?'#8d87a4':'#383547',u,v,3,2)}}}
function ground(){const cx=Math.round(cam.x),cy=Math.round(cam.y),m=mapOf(P.x);R(g,m===TOP?'#101120':'#0e0d15',cx,cy,VW+1,VH+1);if(!built)build();const i0=Math.max(0,Math.floor((cx-m.x0)/TILE)),i1=Math.min(Math.ceil(m.w/NT)-1,Math.floor((cx+VW-m.x0)/TILE)),j0=Math.max(0,Math.floor(cy/TILE)),j1=Math.min(Math.ceil(m.h/NT)-1,Math.floor((cy+VH)/TILE));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=key(i,j);let c=m.ground.get(k);if(!c)m.ground.set(k,c=paint(m,i,j));g.drawImage(c,m.x0+i*TILE,j*TILE)}
  if(m===TOP){window.Dusk?.flat(cx,cy);window.Morrow?.flat(cx,cy)}}
/* one piece ahead per frame, so walking never has to wait for paint */
function ahead(){const m=mapOf(P.x),cx=Math.floor((P.x-m.x0)/TILE),cy=Math.floor(P.y/TILE);let best=null,bd=1e9;for(let j=Math.max(0,cy-3);j<=Math.min(Math.ceil(m.h/NT)-1,cy+3);j++)for(let i=Math.max(0,cx-5);i<=Math.min(Math.ceil(m.w/NT)-1,cx+5);i++)if(!m.ground.has(key(i,j))){const d=(i-cx)**2+(j-cy)**2*1.8;if(d<bd){bd=d;best=[i,j]}}if(best)m.ground.set(key(...best),paint(m,...best))}

/* ---------- enemies. Each has its own beat, and every warning is red with a cream edge, so it reads on dark stone ---------- */
Object.assign(f2.E,{
  oathbound:{name:'OATHBOUND',many:'OATHBOUND',hp:1300,dmg:46,speed:46,r:10,xp:250,col:[36,54],sight:104,drop:['briarsteel',.5],heavy:true,brain:oathbound},
  guttershade:{name:'GUTTERSHADE',many:'GUTTERSHADES',hp:980,dmg:48,speed:70,r:8,xp:230,col:[30,46],sight:100,drop:['lampsilk',.4],brain:guttershade},
  cobbleback:{name:'COBBLEBACK',many:'COBBLEBACKS',hp:1800,dmg:56,speed:26,r:14,xp:340,col:[50,76],sight:92,drop:['hushsilver',.8],heavy:true,brain:cobbleback},
  lampwraith:{name:'LAMPWRAITH',many:'LAMPWRAITHS',hp:1100,dmg:42,speed:40,r:9,xp:260,col:[34,52],sight:116,drop:['moonbloom',.5],brain:lampwraith},
  ashwing:{name:'ASHWING',many:'ASHWINGS',hp:720,dmg:36,speed:92,r:7,xp:170,col:[24,36],sight:104,drop:['mistpelt',.35],brain:ashwing}});
const later=(e,t,fn)=>(e.queue||(e.queue=[])).push({t,fn}),toP=e=>Math.atan2(P.y-e.y,P.x-e.x),zone_=(e,o)=>Attacks.add({owner:e,style:'moon',x:e.x,y:e.y,...o});
function lunge(e,a,len,w,tell,dmg,go){e.face=Math.cos(a)>0?'r':'l';zone_(e,{kind:'lane',ang:a,len,w,tell,dmg});if(go)later(e,tell,()=>{e.motion={vx:Math.cos(a)*(len-16)/.18,vy:Math.sin(a)*(len-16)/.18,t:.18}})}
/* shield, wide cut, and then a long breath before the blade comes down: the last one is the one that catches you */
function oathbound(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<62){const a=toP(e);zone_(e,{kind:'cone',ang:a,half:.42,r:44,tell:.42,dmg:Math.round(C.dmg*.5)});later(e,.55,()=>zone_(e,{kind:'cone',ang:toP(e),half:1.25,r:56,tell:.5,dmg:Math.round(C.dmg*.75)}));later(e,1.75,()=>lunge(e,toP(e),92,26,.55,Math.round(C.dmg*1.2),true));busy(2.9)}
  else if(d>34)walk(e.cx*C.speed,e.cy*C.speed)}
/* it sinks into the dark and comes up behind you. Near a burning lamp it cannot */
const lit=(x,y,r=56)=>LAMPS.some(l=>l.lit&&l.m===mapOf(x)&&Math.hypot(l.x-x,l.y-y)<r);
function guttershade(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<100){e.step_=(e.step_||0)+1;if(e.step_%2&&!lit(e.x,e.y)&&!lit(P.x,P.y)){sink(e,()=>{const a=toP(e);zone_(e,{kind:'cone',ang:a,half:.9,r:50,tell:.55,dmg:C.dmg});later(e,.75,()=>zone_(e,{kind:'cone',ang:toP(e),half:.9,r:50,tell:.38,dmg:Math.round(C.dmg*.7)}))});busy(2.6)}
    else if(d<54){for(const[q,o]of[[0,-.6],[.34,.6],[.68,0]])zone_(e,{kind:'cone',ang:toP(e)+o,half:.6,r:50,delay:q,tell:.48,dmg:Math.round(C.dmg*.6)});busy(1.7)}else e.step_--}
  if(e.state==='idle'){if(d>46)walk(e.cx*C.speed,e.cy*C.speed);else{const s=e.hx>e.x?1:-1;walk(-e.cy*C.speed*.5*s,e.cx*C.speed*.5*s)}}}
function sink(e,fn){e.hid=true;e.sunk=.95;e.inv=1.1;beep(140,.4,'sine',.05,-80);later(e,.95,()=>{const back={u:[0,1],d:[0,-1],l:[1,0],r:[-1,0]}[P.dir[0]]||[0,-1];for(const[a,b]of[back,[back[1],back[0]],[-back[1],-back[0]],[-back[0],-back[1]]])if(!blocked(P.x+a*30,P.y+b*26,e.r)){e.x=P.x+a*30;e.y=P.y+b*26;break}e.hid=false;e.inv=0;sparks(e.x,e.y-8,14,['#8f86c8','#2c2a4c'],70);beep(300,.12,'sawtooth',.04,-120);fn()})}
/* a square of street: the ground jumps under it, then cracks run off along the joints, straight and then slanting */
function cobbleback(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<64){const a0=Math.round(toP(e)/(Math.PI/2))*Math.PI/2;zone_(e,{r:46,tell:.85,dmg:C.dmg});for(let w=0;w<2;w++)for(let i=0;i<4;i++)zone_(e,{kind:'lane',ang:a0+i*Math.PI/2+w*Math.PI/4,len:112,w:20,delay:.85+w*.7,tell:.6,dmg:Math.round(C.dmg*.75)});busy(3)}
  else if(e.t<=0&&d<150&&(e.lob=(e.lob??.5)-dt)<=0){e.lob=1.6;for(let i=0;i<3;i++)later(e,i*.4,()=>Attacks.add({owner:e,style:'moon',x:P.x,y:P.y,r:23,tell:.8,dmg:Math.round(C.dmg*.65)}));busy(1.9)}
  else if(d>36)walk(e.cx*C.speed,e.cy*C.speed)}
/* it swings its lantern: far out first, then close in, then the other way round. Where you were safe is where it lands next */
function lampwraith(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<92){e.step_=(e.step_||0)+1;const far={kind:'ring',r0:36,r:92},close={r:40};(e.step_%2?[far,close]:[close,far]).forEach((z,i)=>zone_(e,{...z,delay:i*.75,tell:.8,dmg:Math.round(C.dmg*.85)}));if(e.step_%3===0)later(e,1.6,()=>{const a=toP(e);for(const o of[-.3,0,.3])f2.shoot(e,a+o,Math.round(C.dmg*.7),96)});busy(e.step_%3?2.3:2.9)}
  else if(d>58)walk(e.cx*C.speed,e.cy*C.speed);else if(d<30)walk(-e.cx*C.speed,-e.cy*C.speed)}
/* there and back again, never still */
function ashwing(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<104){lunge(e,toP(e),clamp(d+40,70,130),17,.42,C.dmg,true);later(e,.85,()=>lunge(e,toP(e),clamp(Math.hypot(P.x-e.x,P.y-e.y)+40,70,130),17,.36,C.dmg,true));busy(1.9)}
  else{const s=Math.sin(e.anim*.3)>0?1:-1,k=d>74?1:d<48?-1:0;walk((e.cx*k-e.cy*s*.8)*C.speed,(e.cy*k+e.cx*s*.8)*C.speed)}}

Object.assign(Attacks.MOVES,{
  gatefall:{title:'GATEFALL',dur:2.9,run(e,o){for(let w=0;w<3;w++)later(e,w*.8,()=>{const a=toP(e),c=Math.cos(a),s=Math.sin(a);for(let i=-3;i<=3;i++)if((i+9+w)%2)zone_(e,{kind:'lane',x:P.x-c*70-s*i*24,y:P.y-s*70+c*i*24,ang:a,len:140,w:20,tell:.72,dmg:o.dmg})})}},
  oathring:{title:'THE LAST OATH',dur:3,run(e,o){for(let i=0;i<5;i++)later(e,i*.34,()=>zone_(e,{kind:'cone',ang:toP(e)+(i%2?.35:-.35),half:.5,r:62+i*13,tell:.55,dmg:Math.round(o.dmg*.85)}));later(e,2,()=>lunge(e,toP(e),170,32,.7,Math.round(o.dmg*1.25),true))}},
  dimstep:{title:'ALL LAMPS OUT',dur:3.4,run(e,o){const n=3;for(let i=0;i<n;i++)later(e,i*1.05,()=>{const a=rand(0,TAU),x=P.x+Math.cos(a)*34,y=P.y+Math.sin(a)*28;if(!blocked(x,y,e.r)){sparks(e.x,e.y-10,12,['#6d3d80','#c08ad8'],80);e.x=x;e.y=y}zone_(e,{r:44,tell:.62,dmg:o.dmg});zone_(e,{kind:'ring',r0:56,r:96,delay:.3,tell:.62,dmg:Math.round(o.dmg*.8)})})}},
  inkrain:{title:'INK RAIN',dur:3,run(e,o){for(let i=0;i<10;i++)later(e,i*.22,()=>{const own=i%3===0,a=i*2.4;Attacks.add({owner:e,style:'moon',x:P.x+(own?0:Math.cos(a)*52),y:P.y+(own?0:Math.sin(a)*42),r:own?21:25,tell:.75,linger:1,dmg:o.dmg})})}},
  /* ---- Old Bastion: a bell that says near or far, gates that fall in rows, walls that turn, paving that rises in waves ---- */
  toll:{title:'THE LOST BELL TOLLS',dur:3.6,run(e,o){let far=Math.random()<.5;const n=o.enraged?4:3;for(let i=0;i<n;i++){const z=far?{kind:'ring',r0:66,r:240}:{r:104};later(e,i*1.02,()=>{zone_(e,{...z,tell:i?.92:1.15,dmg:o.dmg});beep(196,1.1,'sine',.09,-6);beep(392,.7,'triangle',.04,-8);shake=Math.max(shake,3)});if(Math.random()<.75)far=!far}e.castT=n*1.02+.5}},
  gates:{title:'FALLING GATES',dur:3.3,run(e,o){const A=o.arena,n=11,w=(A.x1-A.x0)/n,k=o.enraged?4:3,s=Math.random()<.5?0:1;for(let q=0;q<k;q++)for(let i=0;i<n;i++)if((i+q+s)%2)zone_(e,{kind:'lane',x:A.x0+(i+.5)*w,y:A.y0,ang:Math.PI/2,len:A.y1-A.y0,w:w-5,delay:q*.86,tell:.95,dmg:o.dmg});e.castT=k*.86+.4}},
  turning:{title:'TURNING WALLS',dur:3.6,run(e,o){let s=Math.floor((toP(e)+Math.PI)/(Math.PI/2))%4;const turn=Math.random()<.5?1:3,n=o.enraged?4:3;for(let q=0;q<n;q++){s=(s+turn)%4;for(let i=0;i<4;i++)if(i!==s)zone_(e,{kind:'cone',ang:-Math.PI+(i+.5)*Math.PI/2,half:.77,r:250,delay:q*1.05,tell:q?1:1.3,dmg:o.dmg})}e.castT=n*1.05+.5}},
  paving:{title:'RISING PAVEMENT',dur:3.2,run(e,o){const a0=toP(e),n=o.enraged?8:6;for(let q=0;q<2;q++)for(let s=0;s<n;s++)for(let i=0;i<7;i++){const a=a0+(s+q*.5)*TAU/n+i*.05,d=40+i*27;zone_(e,{x:e.x+Math.cos(a)*d,y:e.y+Math.sin(a)*d,r:12+i*1.6,delay:q*1.15+i*.1,tell:.8,dmg:o.dmg})}}}});
Object.assign(Attacks.SETS,{castellan:['gatefall','oathring'],murkmother:['dimstep','inkrain'],bastion:['toll','gates','paving','turning']});
f2.BOSSES.bastion={name:'OLD BASTION, THE WALL THAT WALKS',short:'OLD BASTION',hp:16500,r:23,speed:36,contact:32,col:1900,xp:4300,pool:['cleave','slam','volley','charge'],two:'THE BELL STARTS TO GLOW',power:58};
f2.ATK.bastion={cleave:{tell:.8,r:92,half:1.1,dmg:62},slam:{tell:.95,r:74,dmg:64},ring:{tell:.85,r:146,dmg:56},volley:{tell:.75,dmg:36},charge:{tell:.75,time:.55,speed:240,dmg:60}};
const LAST=.22;                                            // share of health at which the bell cracks: from then on stones keep falling

const ELITES={castellan:{type:'oathbound',at:uat(47.5,39.4),name:'THE CASTELLAN',hp:5700,dmg:43,speed:48,xp:1500,mat:'briarsteel'},murkmother:{type:'guttershade',at:at(148,34.6),name:'MOTHER MURK',hp:5700,dmg:50,speed:70,xp:1500,mat:'lampsilk'}};
const SPAWNS=[
  /* the town */
  ['oathbound',9.5,56],['guttershade',15.5,47.5],['lampwraith',39.5,56.6],['cobbleback',46.5,46],['guttershade',22.5,60],['oathbound',30,67.5],['lampwraith',44.5,66],['oathbound',52,66],['guttershade',55.5,86],['cobbleback',50.5,94.6],['guttershade',34,90],['oathbound',9,35.6],['lampwraith',9,29.4],['guttershade',17,15],['oathbound',22.5,22],['lampwraith',55.8,29],['oathbound',57,40],['guttershade',52.5,21],['cobbleback',35,47.6],['lampwraith',46,82.9],
  /* the ruins and the grass */
  ['cobbleback',74,46],['oathbound',74,33],['lampwraith',86,40],['oathbound',78,60],['guttershade',72.6,60],['cobbleback',88,72],['lampwraith',78,81],['oathbound',94,82],['ashwing',101,37],['ashwing',122,33],['ashwing',112,86],['cobbleback',128,68],['ashwing',131,42],['oathbound',97,36],
  /* the dead wood */
  ['ashwing',140,44],['guttershade',144,50],['ashwing',138,64],['guttershade',141,71],['ashwing',145,79],['ashwing',151,46],['guttershade',148,83],
  /* the maze */
  ...[[1,1,'lampwraith'],[3,0,'oathbound'],[5,1,'guttershade'],[2,3,'cobbleback'],[4,4,'lampwraith'],[6,3,'oathbound'],[1,6,'guttershade'],[3,6,'lampwraith'],[5,6,'cobbleback'],[0,8,'oathbound'],[3,8,'guttershade'],[5,9,'lampwraith'],[6,6,'guttershade']].map(([c,r,t])=>[t,...cellAt(c,r)]),
  /* the lower town, and the trails between the southern clearings */
  ['oathbound',30,121],['guttershade',12,134],['lampwraith',52,132],['cobbleback',32,158],['guttershade',52.6,156],['oathbound',12,160],['lampwraith',11,173],['oathbound',21,171],['cobbleback',53,168],['guttershade',42,170],['lampwraith',32,186],['oathbound',12,188],['guttershade',14,202],['cobbleback',52,204],['oathbound',33,204],['lampwraith',56,187],
  ['ashwing',98,125],['ashwing',130,124],['guttershade',148,103],['ashwing',86,138],['lampwraith',118,144],['ashwing',152,136],['cobbleback',176,152],['ashwing',186,137],['oathbound',85,170],['ashwing',100,193],['guttershade',120,180],['ashwing',136,194],['lampwraith',156,171],['oathbound',174,190],['ashwing',194,171],['guttershade',105,156.6],['oathbound',141,156]].map(([t,x,y])=>({t,...at(x,y)}))
  .concat([['oathbound',9,24],['lampwraith',19,27],['oathbound',27,23],['guttershade',36,25],['cobbleback',46,24],['lampwraith',9,46],['oathbound',24,46],['guttershade',55,50],['ashwing',66,50],['ashwing',78,48.4],['cobbleback',84,48.6],['ashwing',79,56]].map(([t,x,y])=>({t,...uat(x,y)})))
  .concat([['oathbound',45,47],['cobbleback',57,45.5],['lampwraith',20,48],['oathbound',15,51],['guttershade',26,44],['guttershade',82,45],['lampwraith',78,51.6],['cobbleback',45,29],['oathbound',57,30.6],['lampwraith',51,25],['guttershade',62,24.4]].map(([t,x,y])=>({t,...vat(x,y)})));
const make=(type,x,y,o)=>Object.assign(f2.make(type,x,y),{f3:true,look:type},o);
function elite(id){const E_=ELITES[id],e=make(E_.type,E_.at.x,E_.at.y);e.C={...f2.E[E_.type],name:E_.name,hp:E_.hp,dmg:E_.dmg,speed:E_.speed,xp:E_.xp,sight:150,col:[130,190]};e.hp=e.max=tough(E_.hp,5);e.r=13;e.elite=e.look=id;
  e.fell=()=>{S.elites.push(id);coins+=550;inv.gpotion=(inv.gpotion||0)+1;inv.hushsilver=(inv.hushsilver||0)+5;inv[E_.mat]=(inv[E_.mat]||0)+5;num(P.x,P.y-42,'+550 MARKS','#ffd45e');num(P.x,P.y+8,'+5 HUSHSILVER','#fff3d6');num(P.x,P.y+18,'+5 '+ITEMS[E_.mat].name,'#fff3d6');say(E_.name+' FALLS');sfx.up()};return e}
let ending=0,stoneT=0,trapT=0,echo=0,wait=0;
function oldBastion(){const e=f2.boss('bastion',HOME.x,HOME.y);return Object.assign(e,{f3:true,look:'bastion',arena:ARENA,here:inArena,
  fell(){S.boss=true;TOP.ground.clear();inv.gpotion=(inv.gpotion||0)+4;inv.hushsilver=(inv.hushsilver||0)+10;ending=1.6;num(P.x,P.y+8,'+ BASTION CLAPPER','#ffe9a8');banner={s:'FLOOR 5 CLEARED',t:-1.5,small:true,col:'#ffd45e'}}})}
/* the wall that is not one: an object you can break, like the ones in wilds.js. It has no picture. Only dust, now and then */
const CRACK=[[3,-20,1],[2,-16,2],[3,-12,2],[1,-8,3],[2,-4,3],[0,0,3],[2,4,2],[1,8,2],[2,12,1]];
function hollowWall(){return{f2:true,f3:true,prop:'wall',x:HOLLOW.x,y:HOLLOW.y,hx:HOLLOW.x,hy:HOLLOW.y,r:17,hp:30,max:30,inv:0,flash:0,kx:0,ky:0,dead:false,rt:0,state:'idle',aggro:false,
  broke(){S.found=true;open();repaint();mapArt();shake=9;sfx.up();beep(70,.7,'square',.09,-30);dust(HOLLOW.x+10,HOLLOW.y,40,'#8b8a9e');for(let i=0;i<20;i++)parts.push({x:HOLLOW.x+rand(0,40),y:HOLLOW.y-rand(0,34),vx:rand(-60,20),vy:rand(-70,0),g:190,t:0,life:rand(.5,1),c:LIME[1+i%4],s:3});say('THE WALL WAS HOLLOW');f2.state.enemies=f2.state.enemies.filter(e=>e.prop!=='wall'||!e.f3);boars=f2.state.enemies;save()},
  /* a crack with light behind it, and what falls through it onto the floor. No word and no arrow: whoever walks up to it sees it */
  draw(e){const x=Math.round(e.x)-4,y=Math.round(e.y),k=.72+.28*Math.sin(time*2.1);
    for(let i=0;i<9;i++){g.globalAlpha=(.2-i*.02)*k;R(g,'#ffd98a',x-6-i*5,y-3-i*2,5,8+i*4)}g.globalAlpha=1;
    CRACK.forEach(([u,v,w])=>R(g,O,x+u-1,y+v-1,w+2,6));CRACK.forEach(([u,v,w],i)=>{R(g,k>.8?'#fff2c4':'#ffd45e',x+u,y+v,w,4);if(i%3===1)R(g,O,x+u+w+1,y+v+1,4,1)});
    if(Math.random()<.03)parts.push({x:x+rand(0,5),y:y+rand(-14,10),vx:rand(-20,-8),vy:rand(-3,3),g:0,t:0,life:1.4,c:'#ffe9a0',s:1});if(e.flash>0||(time*.9|0)%5===0&&Math.random()<.2)parts.push({x:e.x+rand(0,8),y:e.y-rand(10,34),vx:rand(-6,2),vy:4,g:40,t:0,life:.7,c:'#aeacb9',s:1})}}}
function repaint(){for(const k of[...TOP.ground.keys()]){const i=Math.floor(k/1000),j=k-i*1000;if(Math.abs(i*8+4-199)<10&&Math.abs(j*8+4-82)<12)TOP.ground.delete(k)}}
/* camps of the southern land: [clearing, kinds, the chest they guard]. One group to a clearing, none where a waystone stands */
const PACKS=[['graves',['guttershade','lampwraith','guttershade']],['columns',['oathbound','oathbound','ashwing'],'v14'],['orchard',['ashwing','lampwraith','ashwing']],['stoneyard',['cobbleback','oathbound'],'v16'],['arena',['oathbound','cobbleback','oathbound']],['ash',['guttershade','ashwing','ashwing']],['works',['cobbleback','oathbound','lampwraith'],'v18'],
  ['fount',['lampwraith','oathbound']],['moon',['lampwraith','ashwing','lampwraith'],'v20'],['watch',['cobbleback','ashwing','ashwing']],['kilns',['cobbleback','cobbleback']]];
/* room to fight (the user's rule, see populate in floor2.js): px between two groups. Closer where walls stand between them */
const OWN=320,room=(x,y)=>{x=(x-X0)/T;y/=T;return x<63?210:x>154&&y<OLDH?180:265};
function crew(m){const list=[],taken=[],add=(id,l)=>{for(const e of l){e.pack=id;taken.push({x:e.x,y:e.y,r:0});list.push(e)}};
  for(const id in ELITES){const q=ELITES[id].at;if(mapOf(q.x)!==m)continue;taken.push({x:q.x,y:q.y,r:m===TOP?OWN:170});if(!S.elites.includes(id))list.push(Object.assign(elite(id),{pack:'f5'+id}))}
  if(m===TOP)for(const[id,kinds,chest]of PACKS){if(chest&&f2.taken(CHESTS.find(c=>c.id===chest)))continue;const[x0,y0,r]=WIDE[id],l=[];
    for(let i=0;i<kinds.length;i++)for(let k=0;k<30;k++){const a=.5+i*TAU/kinds.length+k*.37,q=(r*.5+k%3*.9)*T,x=X0+x0*T+Math.cos(a)*q,y=y0*T+Math.sin(a)*q*.8;if(blocked_(x,y,15)||l.some(o=>Math.hypot(o.x-x,o.y-y)<60))continue;l.push(make(kinds[i],x,y,chest?{group:chest}:{}));break}
    add('f5'+id,l)}
  SPAWNS.forEach((s,n)=>{if(mapOf(s.x)!==m||window.Dusk?.safe(s.x,s.y,30)||S.boss&&m===TOP&&s.x<X0+63*T&&s.y<OLDH*T)return;const q=m===TOP?room(s.x,s.y):0;
    if(blocked_(s.x,s.y,9)||taken.some(o=>Math.hypot(o.x-s.x,o.y-s.y)<Math.max(q,o.r))||m===TOP&&STONES.some(o=>Math.hypot(o.x-s.x,o.y-s.y)<130))return;add('f5n'+n,[make(s.t,s.x,s.y)])});return list}
for(const id in ELITES)f2.born[id]={at:mapOf(ELITES[id].at.x)===TOP?'f5':'crypt',make:()=>Object.assign(elite(id),{pack:'f5'+id}),had:()=>S.elites.includes(id)};
f2.born['boss:bastion']={at:'belfry',make:oldBastion,had:()=>S.boss};
/* what sinks into the ground comes up again, also while you lie down there or read a menu with friends around */
const tick=dt=>{for(const e of f2.state.enemies)if(e.hid&&(e.sunk-=dt)<-.2){e.hid=false;e.inv=0}};
/* floor2 calls this on every teleport, after floor3.js has taken away every foe marked f3 */
function arrive(){ending=0;if(!mine())return;if(!built)build();for(const l of LAMPS)if(l.mine){l.lit=false;l.mine=false}const l=f2.state.enemies,m=mapOf(P.x);
  if(inArena()){if(!S.boss)l.push(oldBastion());return}
  l.push(...crew(m));if(m===TOP&&!S.found)l.push(hollowWall())}

/* ---------- travel and things to use ---------- */
const enter=()=>{f2.place(ARRIVE.x,ARRIVE.y,'up');f2.state.area=name_();banner={s:'FLOOR 5: DUSKWALL',t:-1,small:true,col:'#b9c4ff'};save()};
const wake=()=>{if(!f2.state.on)f2.enter();f2.place(STONES[0].x,STONES[0].y+16,'down')};
const go=(o,dir='down')=>()=>f2.place(o.x,o.y,dir),W_UP={x:LADDER.x,y:LADDER.y+18},V_BACK={x:THRONE.x,y:THRONE.y+26},A_IN={x:OUT.x,y:OUT.y-34};
const read_=(...l)=>Scenes.play(l.map(s=>typeof s==='string'?{say:[null,s]}:s)),mid=q=>({x:q.X+q.W/2,y:q.Y+q.H/2+4}),gate=id=>GATES.find(q=>q.id===id);
const lift=(o,k,s)=>()=>{S[k]=true;save();shake=6;sfx.up();dust(o.x,o.y,24,'#8b8a9e');say(s)};
const turn={},next=(id,l)=>l[(turn[id]=((turn[id]??-1)+1))%l.length],met=n=>S.seen.includes('met_'+n.name);
function talk(n){const smith=n.name==='Garrick';let l;
  if((met(n)||window.Dusk?.ready(n.name))&&window.Dusk?.talk(n,()=>openMenu(smith?'f2smith':'f2shop')))return;
  if(!met(n)){S.seen.push('met_'+n.name);save();l=smith?['Every door on this street is barred from the inside. I knocked. Something knocked back.','So I set up where there is light. Forge is open.']:['It is always night up here. The lamps are lit, the stairs are swept, and I have not met one single person!','I put the stall next to the brightest lamp. You should stay near them too.']}
  else if(S.boss)l=[smith?next('gb',['They are all burning again, every lamp in the street. Good iron, that.','A wall that walks. And you hit it until it stopped. I would have liked to see that.']):next('hb',['Did you hear it? The bell rang by itself last night, very softly. I counted twelve!','I opened a shutter this morning and somebody closed it again. Politely. So there IS someone.'])]
  else if(smith&&S.seen.includes('gate')&&!S.gate)l=[next('gg',['Barred, is it? Then follow the lamps. Nobody carries oil down a street that goes nowhere.','Look at the ground under the lamps. The stones are pale where people walked, and they all walked the same way.'])];
  else l=[smith?next('g',['The church lost its bell. A thing that size does not get lost. It gets carried.','Old towns are built on older towns. Look at how the stones wear, and you can tell where people really walked.','No wind in these streets, and still the flames lean. There is air going somewhere.']):next('h',['There are lamps nobody lit. If you light one, the hooded things keep out of it!','I found an old coin with a tower on it. The ruins past the gate must be full of them.','I sleep with one eye open and the stall between me and the alley.'])];
  startTalk(n,l,{choices:[smith?'FORGE':'TRADE','LEAVE'],pick:i=>{dialog=null;if(i===0)openMenu(smith?'f2smith':'f2shop')}})}
const rest=b=>()=>{P.state='idle';f2.fade(()=>{P.hp=P.max;P.kx=P.ky=0;say('YOU SLEPT AT '+b.name.replace(/^THE /,'THE '),'#a5e27a');save()})};
function spot(){
  const b=BEDS.find(b=>near({x:b.x,y:b.y-4},30));if(b)return{o:b,dy:64,s:'REST',fn:rest(b)};
  if(tower()){
    if(inArena()){if(near({x:OUT.x,y:OUT.y-8},28))return S.boss?{o:OUT,dy:44,s:'LEAVE',fn:()=>f2.fade(go(V_BACK))}:{o:OUT,dy:44,note:'SEALED',fn(){say('THE GATE FELL SHUT BEHIND YOU','#ffb0a0')}};
      if(S.boss&&near({x:UP.x,y:UP.y+10},32))return{o:UP,dy:-14,s:'FLOOR 6',fn:()=>f2.fade(Floor6.enter)};return null}
    if(near({x:V_EXIT.x,y:V_EXIT.y-8},26))return{o:V_EXIT,dy:58,s:'LEAVE',fn:()=>f2.fade(go(DOOR_OUT))};
    if(near({x:THRONE.x,y:THRONE.y+12},28))return{o:THRONE,dy:58,s:S.boss?'THE BELFRY':'UP TO THE BELFRY',fn:()=>f2.fade(go(A_IN,'up'))};
    const i=LEVERS.findIndex((o,i)=>!S.levers.includes(i)&&near(o,26));if(i>=0)return{o:LEVERS[i],dy:34,s:'PULL THE LEVER',fn(){S.levers.push(i);save();sfx.up();shake=5;beep(110,.5,'square',.06,-30);say(S.levers.length<2?'A CHAIN MOVES. ONE MORE HOLDS THE GATE':'THE GATE GOES UP')}};
    const q=gate('tower');if(q.shut()&&near(mid(q),32))return{o:mid(q),dy:44,note:'TWO CHAINS HOLD THIS GATE',fn(){}}
  }else if(under()){
    if(near({x:U_IN.x,y:U_IN.y+8},26))return{o:U_IN,dy:52,s:'UP TO THE TOWN',fn:()=>f2.fade(go(CLOIS_OUT))};
    if(near({x:U_LADDER.x,y:U_LADDER.y+8},26))return{o:U_LADDER,dy:66,s:'CLIMB UP',fn:()=>f2.fade(go(W_UP))};
    if(!S.crypt&&near(U_LEVER,26))return{o:U_LEVER,dy:34,s:'PULL THE LEVER',fn:lift(U_LEVER,'crypt','SOMETHING GRINDS OPEN BELOW')};
    const q=gate('crypt');if(q.shut()&&near(mid(q),30))return{o:mid(q),dy:40,note:'NO HANDLE ON THIS SIDE',fn(){}}
  }else{
    if(near({x:FROM4.x,y:FROM4.y-6},26))return{o:FROM4,dy:54,s:'FLOOR 4',fn:()=>f2.fade(()=>f2.place(Floor4.up.x,Floor4.up.y+44,'down'))};
    const n=PEOPLE.find(n=>near(n,28));if(n)return{o:n,dy:42,s:'TALK',fn:()=>talk(n)};
    const job=window.Dusk?.spot()||window.Morrow?.spot();if(job)return job;      // side quests and secrets
    const o=STONES.find(o=>near(o,24));if(o)return{o,dy:52,s:awake(o)?'WAYSTONE':'WAKE THE STONE',fn(){P.state='idle';if(awake(o)){openMenu('f5way');return}S.stones.push(o.id);sfx.up();sparks(o.x,o.y-30,30,['#7fe3f0','#fff'],90);say('WAYSTONE AWAKE: '+o.name,'#a8e6ff');save()}};
    if(STALLS.some(o=>near(o,30)))return{o:STALLS.find(o=>near(o,30)),dy:56,s:'SUPPLIES',fn(){P.state='idle';openMenu('f2shop')}};
    if(ANVILS.some(o=>near(o,28)))return{o:ANVILS.find(o=>near(o,28)),dy:38,s:'FORGE',fn(){P.state='idle';openMenu('f2smith')}};
    if(FIRES.some(o=>near(o,24)))return{o:FIRES.find(o=>near(o,24)),dy:34,s:'COOK',fn(){P.state='idle';openMenu('f2cook')}};
    if(near({x:CLOISTER.x,y:CLOISTER.y+4},26))return{o:CLOISTER,dy:58,s:'GO DOWN',fn:()=>f2.fade(go(U_AT))};
    if(near({x:LADDER.x,y:LADDER.y+8},26))return{o:LADDER,dy:52,s:'CLIMB DOWN',fn:()=>f2.fade(go({x:U_LADDER.x,y:U_LADDER.y+18}))};
    if(S.found&&near({x:DOOR.x,y:DOOR.y+14},26))return{o:{x:DOOR.x,y:DOOR.y+26},dy:16,s:'ENTER',fn:()=>f2.fade(go(V_AT,'up'))};
    const e=gate('east'),em=mid(e);if(e.shut()&&near(em,36))return P.x>em.x?{o:em,dy:46,s:'LIFT THE BAR',fn:lift(em,'gate','THE EAST GATE IS OPEN')}:{o:em,dy:46,note:'BARRED FROM THE OTHER SIDE',fn(){}};
    const a=gate('bar'),am=mid(a);if(a.shut()&&near(am,34))return P.x<am.x?{o:am,dy:46,s:'LIFT THE BAR',fn:lift(am,'bar','SHORTCUT OPEN')}:{o:am,dy:46,note:'BARRED FROM THE OTHER SIDE',fn(){}}}
  const c=CHESTS.find(c=>!f2.taken(c)&&near(c,22));if(c)return{o:c,dy:36,s:'OPEN',fn:()=>f2.openChest(c)};
  const n=NODES.find(n=>n.cd<=0&&near(n,20));if(n)return{o:n,dy:28,s:'GATHER',fn:()=>f2.gather(n)};
  const l=LAMPS.find(l=>!l.lit&&!S.boss&&near({x:l.x,y:l.y+14},22));if(l)return{o:l,dy:l.wall?14:36,s:'LIGHT IT',fn(){l.lit=l.mine=true;beep(520,.12,'triangle',.05,220);sparks(l.x,l.y-8,12,['#ffd45e','#fff2c4'],60);hint('lamp','HOODED THINGS CANNOT SINK AWAY IN LAMPLIGHT')}};
  return null}

/* ---------- goals. The stairs under the town and the hollow wall never get an arrow, not even once you know them ---------- */
const nearest=l=>l.reduce((b,o)=>!b||Math.hypot(o.x-P.x,o.y-P.y)<Math.hypot(b.x-P.x,b.y-P.y)?o:b,null),names=()=>f2.state.enemies.filter(e=>ELITES[e.elite]&&!e.dead);
function quests(){if(window.Hollows?.inside())return Hollows.quests();const out=[];
  if(tower()){if(!S.boss)out.push({id:'f5:bell',name:'THE LOST BELL',note:S.levers.length<2?'TWO CHAINS HOLD THE GATE - '+S.levers.length+'/2':'SOMETHING HEAVY WALKS UP THERE',row:S.levers.length<2?'CHAINS':'THE LOST BELL',v:S.levers.length<2?S.levers.length+'/2':'',to:()=>inArena()?f2.state.enemies.find(e=>e.boss2&&!e.dead)||null:S.levers.length<2?nearest(LEVERS.filter((_,i)=>!S.levers.includes(i))):{x:THRONE.x,y:THRONE.y+8}});return out}
  if(under())return[{id:'f5:under',name:'THE UNDERCROFT',note:'DOWN IS NOT THE ONLY WAY - NO ARROW',row:'THE UNDERCROFT',still:true,to:()=>null}];
  if(!S.gate)out.push(S.seen.includes('gate')?{id:'f5:gate',name:'THE EAST GATE',note:'BARRED FROM OUTSIDE. ONLY SOME LAMPS IN TOWN BURN - NO ARROW',row:'OUT OF THE TOWN',still:true,to:()=>null}:{id:'f5:gate',name:'THE EAST GATE',note:'LEAVE THE TOWN',row:'THE EAST GATE',to:()=>P.x>gate('east').X?null:{x:gate('east').X-14,y:gate('east').Y+28}});
  else{const three=STONES.slice(0,3),n=three.filter(awake).length;if(n<3)out.push({id:'f5:stones',name:'SLEEPING WAYSTONES',note:n+'/3 AWAKE',row:'WAYSTONES',v:n+'/3',to:()=>nearest(three.filter(o=>!awake(o)))});      // the two in the south are extra
    if(S.elites.length<2)out.push({id:'f5:names',name:'TERRORS OF DUSKWALL',note:S.elites.length+'/2 DEFEATED',row:'STRONG FOES',v:S.elites.length+'/2',to:()=>nearest(names())});
    if(!S.boss)out.push({id:'f5:tower',name:'THE TOWER IN THE EAST',note:S.found?'YOU HAVE FOUND THE WAY':S.stones.includes('coil')?'SOMEONE HUNG LAMPS IN THE MAZE - NO ARROW':'YOU SEE IT FROM EVERYWHERE, AND NO DOOR - NO ARROW',row:'THE TOWER IN THE EAST',still:true,to:()=>null})}
  out.push(...window.Dusk?.quests()||[],...window.Hollows?.outer(5)||[]);return out}
const rows=()=>quests().map(q=>[q.row,q.v||'',false,q.id]);

/* ---------- hooks ---------- */
const base={update,interact,drawMenu};
interact=function(){if(!mine()||dialog)return base.interact();if(P.dead||f2.state.fade)return;const s=spot();if(s)s.fn()};
const hint=(id,s)=>{if(S.seen.includes(id)||banner)return;S.seen.push(id);banner={s,t:-1.6,small:true,col:'#a8e6ff'}},once=id=>S.seen.includes(id)?false:(S.seen.push(id),save(),P.state='idle',true);
update=function(dt){
  if(mine()&&built&&!inArena())for(const e of f2.state.enemies){if(!e.aggro&&!e.dead&&!e.prop)e.blind=near(e,160)?!sees(e):false}
  base.update(dt);if(!mine())return;ahead();
  if(P.dead&&window.Together?.linked&&!dialog&&!menu&&hitstop<=0)tick(dt);
  if(dialog||menu||f2.state.fade||P.dead||hitstop>0)return;const h=[P.x,P.y-8];tick(dt);
  if(tower()){
    if(!S.seen.includes('tower')&&once('tower')){read_({wait:.3},'Inside, the walls are warmer than the street. High above you, something takes one slow step.');return}
    if(ending>0&&(ending-=dt)<=0){P.state='idle';Scenes.play([{wait:.3},{pan:[UP.x,UP.y+20],t:1.2},{run(){shake=6;sfx.up();sparks(UP.x,UP.y,30,['#ffe9a8','#fff'],90);beep(196,2,'sine',.1,-6);beep(392,1.4,'triangle',.05,-8)}},{say:[null,'The bell rolls free and rings once, all by itself. The whole town hears it.']},{say:[null,'Far below, one after another, the lamps come on.']},{pan:h,t:1}]);return}
    /* the hall of hanging weights: every other row comes down, then the rest */
    const x=(P.x-V0)/T;if(!S.levers.includes(1)&&x>72.5&&x<95&&P.y>41*T&&(trapT-=dt)<=0){trapT=1.75;S_side^=1;for(let i=0;i<7;i++)if(i%2===S_side)Attacks.add({owner:TRAP,style:'moon',kind:'lane',x:V0+(73.5+i*3.2)*T,y:42*T,ang:Math.PI/2,len:13*T,w:42,tell:1.05,dmg:trap(38)})}
    const b=inArena()&&f2.state.enemies.find(e=>e.boss2&&!e.dead);
    if(b){b.look=b.phase===2?'bastion2':'bastion';
      if(b.phase===2&&!b.third&&b.hp<b.max*LAST){b.third=true;shake=10;banner={s:'THE BELL CRACKS',t:0,small:true,col:'#ff5a7a'};beep(196,1.6,'sawtooth',.06,-60);sparks(b.x,b.y-30,50,['#ffe0a0','#ff6a3a','#fff'],150)}
      if(b.third&&b.aggro&&(stoneT-=dt)<=0){stoneT=1.5;Attacks.add({owner:STONEFALL,style:'moon',x:P.x,y:P.y,r:22,tell:1,dmg:44})}}return}
  if(under()){if(!S.seen.includes('under')&&once('under'))read_({wait:.3},'Under the town there is another town, and nobody in it ever leaves.','The dust on the steps is old. The footprints in it are not.');return}
  explore();
  if(!S.seen.includes('arrival')&&once('arrival')){Scenes.play([{wait:.4},{pan:[at(39.5,44).x,at(39.5,44).y],t:2.6},{say:[null,'The fifth floor. No morning, only stone, and lamps that somebody lights.']},{say:[null,'There is a church without a bell, and a gate in the east. Past it, a tower.']},{pan:h,t:1.7}]);return}
  if(!S.gate&&!S.seen.includes('gate')&&near(mid(gate('east')),44)&&P.x<gate('east').X&&once('gate')){read_('The gate is sound, and barred from outside. Whoever shut it stood on the other side when they did.','So they came back in some other way.','And someone still keeps lamps burning in these streets. Not all of them. Only along one way.');return}
  if(!S.seen.includes('step')&&pit((P.x-X0)/T,P.y/T)<18&&once('step')){Scenes.play([{pan:[at(110,57).x,at(110,57).y],t:1.4},{say:[null,'The ground opens, and there is a village in it, one street below the other.']},{say:[null,'Curtains move behind the lit windows. A bed stands made under an awning, and there is a box for coins on the stall.']},{pan:h,t:1.2}]);return}
  const p=STONES.find(o=>!awake(o)&&near(o,130));if(p)hint('stone_'+p.id,'A SLEEPING WAYSTONE IS NEAR');
  const c=COINS.find(c=>!S.coins.includes(c.i)&&near(c,13));if(c){S.coins.push(c.i);const n=45+c.i%4*15;coins+=n;num(P.x,P.y-30,'+'+n+' MARKS','#ffd45e');beep(920,.09,'square',.04,320);sparks(c.x,c.y-3,8,['#ffd45e','#fff'],50);if(S.coins.length===COINS.length){coins+=600;say('EVERY OLD COIN FOUND. +600 MARKS');sfx.up()}else hint('coin','OLD COINS OF THE TOWN LIE IN THE RUINS');save()}
  /* near the hollow wall your steps come back twice, and dust runs down */
  if(!S.found&&near(HOLLOW,120)&&P.state==='walk'&&(echo-=dt)<=0){echo=.34;const v=.05*(1-Math.hypot(P.x-HOLLOW.x,P.y-HOLLOW.y)/130);for(const[t,k]of[[0,1],[170,.7],[340,.45]])setTimeout(()=>beep(124,.07,'triangle',v*k,-30),t)}
  if(!S.found&&near(HOLLOW,58))hint('hollow','LIGHT COMES THROUGH THE STONES HERE');
  if(S.boss&&(bellT-=dt)<=0){bellT=rand(35,55);beep(196,2.2,'sine',.035,-5);beep(392,1.4,'triangle',.014,-6)}};
let S_side=0,bellT=6;const TRAP={},STONEFALL={};

/* ---------- names, safe places, camera ---------- */
const DISTRICTS=[[39.5,48,11,'THE BELL SQUARE'],[38,15,9.5,'THE CLOISTER'],[37,74,7,'THE SNUFFED CANDLE'],[15,91,9,'LAMPLIGHT YARD'],[50,95,7,'COOPER COURT'],[56,30,6,'EAST ROW'],[9,30,7,'THE OLD WELLYARD'],[36,104,10,"THE FOUNDERS' YARD"]];
const name_=()=>{const m=mapOf(P.x),x=(P.x-m.x0)/T,y=P.y/T;if(m===TOWER)return inArena()?'THE BELFRY':y<18?'THE LAST LANDING':x>69?'THE HANGING WEIGHTS':'THE BELL TOWER';if(m===CRYPT)return x>36&&y>44&&!(x<56&&y<45)?'THE DUG TUNNEL':'THE UNDERCROFT';
  if(y>OLDH-2){if(x<63)return Math.hypot(x-34,y-145)<8?"THE DYERS' SQUARE":'THE LOWER TOWN';return Object.values(WIDE).find(([a,b,r])=>Math.hypot(x-a,y-b)<r+1)?.[4]||'THE LOW ROADS'}
  if(pit(x,y)<20)return'HOLLOWSTEP';if(x>93&&x<117&&y>93)return'THE ROOFLESS HALL';if(x<63)return DISTRICTS.find(d=>Math.hypot(x-d[0],y-d[1])<d[2])?.[3]||'DUSKWALL TOWN';return x<89?'THE FALLEN QUARTER':x<133?'THE PALE MEADOW':x<154?'THE BARE WOOD':x<200?'THE GREY COIL':'THE TOWER YARD'};
const SAFE=[{x:at(16.5,0).x,y:91*T,rx:9.5*T,ry:7*T,name:'LAMPLIGHT YARD'},{x:at(38,0).x,y:75*T,rx:5.8*T,ry:3.6*T,name:'THE SNUFFED CANDLE'},{x:at(110,0).x,y:57*T,rx:20.4*T,ry:20.4*T,name:'HOLLOWSTEP'},{x:at(149,0).x,y:58*T,rx:5*T,ry:4*T,name:'THE COIL GATE'},{x:at(34.5,0).x,y:145*T,rx:8*T,ry:6.6*T,name:"THE DYERS' SQUARE"},{x:at(178,0).x,y:124*T,rx:9*T,ry:8.4*T,name:'THE OUTER GATE'},{x:vat(50.5,0).x,y:12*T,rx:10*T,ry:5.6*T,name:'THE LAST LANDING'}];
const safe=(x,y)=>window.Dusk?.safe(x,y)||SAFE.find(s=>((x-s.x)/s.rx)**2+((y-s.y)/s.ry)**2<1);
const landmarks=()=>{const m=mapOf(P.x);return[...STONES.filter(awake).map(o=>({x:Math.round(o.x),y:Math.round(o.y+16),name:o.name.replace(/^THE /,'')})),...BEDS.map(b=>({x:Math.round(b.x),y:Math.round(b.y+14),name:b.name.replace(/^THE /,'')}))].filter(l=>mapOf(l.x)===m)};
function camAt(x,y){const m=mapOf(x),fit=(v,view,a,b)=>view>=b-a?(a+b)/2-view/2:clamp(v-view/2,a,b-view);if(m===TOWER)return x>V0+97*T?[fit(x,VW,ARENA.x0-24,ARENA.x1+24),fit(y,VH,ARENA.y0-56,ARENA.y1+36)]:[fit(x,VW,V0+6*T,V0+98*T),fit(y,VH,2*T,58*T)];if(m===TOP&&window.Dusk?.wide)x=mix(x,(CELL.x+CELL.far)/2,Dusk.wide);return[fit(x,VW,m.x0,m.x0+m.w*T),fit(y,VH,0,m.h*T)]}      // in the hall you must see both halves

/* ---------- drawing ---------- */
/* a flame, and which way the air pulls it */
function flame(l){const x=Math.round(l.x),y=Math.round(l.y-(l.wall?6:34)),on=l.lit||S.boss,k=l.d[0]*4.5,w=Math.sin(time*9+l.x)*1.2;
  if(l.wall){R(g,O,x-4,y-4,9,12);R(g,'#4a4a5c',x-3,y+6,7,2);R(g,'#4a4a5c',x-3,y-4,7,1);R(g,on?'#8a4a22':'#232438',x-3,y-3,7,9)}else{R(g,O,x-2,y+6,5,29);R(g,'#565a70',x-1,y+6,3,28);R(g,'#8b8a9e',x-1,y+6,1,28);R(g,O,x-5,y-5,11,13);R(g,on?'#8a4a22':'#232438',x-4,y-3,9,9);R(g,'#565a70',x-4,y-4,9,1);R(g,O,x-1,y-8,3,3)}
  if(!on)return;const tall=l.d[1]<-.5?2:l.d[1]>.5?-1:0;for(let i=0;i<7+tall;i++){const u=i/7,q=k*u*u+w*u*.5;R(g,i<2?'#ff9b3a':i<5?'#ffd45e':'#fff2c4',x-1+q+(i>4?.5:-.5),y+4-i,i>4?1:3,1)}}
function gateArt(q){const v=q.H>q.W,x=q.X,y=q.Y;if(v){R(g,O,x+3,y-26,10,q.H+26);for(let i=0;i<q.H+22;i+=5){R(g,'#7b7c92',x+4,y-24+i,8,3);R(g,'#aeacb9',x+4,y-24+i,8,1)}R(g,O,x+1,y-30,14,6);R(g,'#8b8a9e',x+2,y-29,12,4);const s=q.id==='east'?x+11:x+1;R(g,O,s,y+q.H/2-8,6,9);R(g,WOOD[2],s+1,y+q.H/2-7,4,7)}
  else{for(let i=2;i<q.W;i+=7){R(g,O,x+i-1,y-22,5,q.H+22);R(g,'#7b7c92',x+i,y-21,3,q.H+20);R(g,'#c3c4d2',x+i,y-21,1,q.H+20)}for(const b of[-16,-2]){R(g,O,x,y+b,q.W,5);R(g,'#8b8a9e',x,y+b+1,q.W,3)}}}
function leverArt(o,on){shadow(o.x,o.y,8,3);R(g,O,o.x-7,o.y-8,15,9);R(g,'#6e6d85',o.x-6,o.y-7,13,7);R(g,'#aeacb9',o.x-6,o.y-7,13,1);const k=on?1:-1;for(let i=0;i<13;i++){R(g,O,o.x-2+k*i*.6,o.y-8-i,5,2)}for(let i=0;i<12;i++)R(g,WOOD[3],o.x-1+k*i*.6,o.y-8-i,3,1);disc(g,O,o.x+k*8,o.y-21,3,3);disc(g,on?'#a5e27a':'#e4574a',o.x+k*8,o.y-21,2,2)}
const TALL=new Map();
function scene(list){if(!built)build();const m=mapOf(P.x),cx=cam.x,cy=cam.y,see=(o,q=60)=>o.x>cx-q&&o.x<cx+VW+q&&o.y>cy-q&&o.y<cy+VH+q;
  const hides=(o,p,w,h)=>o.y<p.y&&o.y>p.y-h&&Math.abs(o.x-p.x)<w;
  for(let i=Math.floor((cx-90)/GRID);i<=Math.floor((cx+VW+90)/GRID);i++)for(let j=Math.floor((cy-8)/GRID);j<=Math.floor((cy+VH+250)/GRID);j++)for(const p of GP.get(key(i,j))||[]){const w=p.img.width,h=p.img.height,x=Math.round(p.x-w/2);if(p.x+w/2<cx||p.x-w/2>cx+VW||p.y<cy||p.y-h>cy+VH)continue;
    list.push({y:p.y,d(){if(h>46)g.globalAlpha=hides(P,p,w*.42+6,h)||f2.state.enemies.some(e=>e.aggro&&!e.dead&&hides(e,p,w*.42,h))?.42:1;g.drawImage(p.img,x,p.y-h+1);g.globalAlpha=1}})}
  if(m===TOP)window.Dusk?.scene(list,see);window.Morrow?.scene(list,see);
  if(m===TOP){for(const o of STONES)if(see(o))list.push({y:o.y,d(){shadow(o.x,o.y,10,3);g.drawImage(WAY,Math.round(o.x-WAY.width/2),Math.round(o.y-WAY.height+1));if(awake(o)){g.globalAlpha=.25+Math.sin(time*2.5)*.1;disc(g,'#7fe3f0',o.x,o.y-33,9,9);g.globalAlpha=1}else ctext('ASLEEP',o.x,o.y-48,'#d9dcf4')}});
    for(const n of PEOPLE)if(see(n))list.push({y:n.y,d(){if(dialog?.npc!==n)n.dir=near(n,46)?face_(n):'down';shadow(n.x,n.y,6);const im=n.sprite[n.dir][0];g.drawImage(im,Math.round(n.x-im.width/2),Math.round(n.y-im.height+2))}});
    for(const o of FIRES)if(see(o))list.push({y:o.y,d(){const w=Math.sin(time*9)*1.5,x=o.x,y=o.y;shadow(x,y,11,4);R(g,O,x-9,y-5,19,6);R(g,'#77727f',x-8,y-4,17,4);disc(g,'#ff7a3a',x,y-11,5,6+w|0);disc(g,'#ffd45e',x,y-9,3,4)}});
    if(see(FROM4))list.push({y:FROM4.y,d:()=>arch(FROM4.x,FROM4.y,true,'#ffd45e')});
    for(const c of COINS)if(!S.coins.includes(c.i)&&see(c))list.push({y:c.y-6,d(){const t=(time*1.1+c.i*.37)%2;R(g,O,c.x-3,c.y-4,6,5);R(g,'#c98a2a',c.x-2,c.y-3,4,3);R(g,'#ffd45e',c.x-2,c.y-3,3,1);if(t<.25){R(g,'#fff',c.x,c.y-9,1,7);R(g,'#fff',c.x-3,c.y-6,7,1)}}});
    /* bridges from house to house: you walk under them */
    for(const b of BRIDGES)if(see(b,70))list.push({y:b.y+40,d(){const x=Math.round(b.x)-34,y=Math.round(b.y)-22;g.globalAlpha=Math.abs(P.x-b.x)<34&&P.y>b.y-26&&P.y<b.y+34?.45:1;R(g,O,x,y-1,68,27);R(g,'#6e6d85',x+1,y,66,14);for(let i=0;i<66;i+=8)R(g,'#54536a',x+1+i,y+1,1,12);R(g,'#d2ced2',x+1,y,66,2);R(g,'#54536a',x+1,y+14,66,5);for(let i=0;i<48;i++){const h=Math.sqrt(1-((i-24)/24)**2)*9;R(g,'#3b3a4e',x+10+i,y+19,1,7-h*.7)}if(b.v)for(const a of[14,46]){R(g,O,x+a,y+3,7,8);R(g,'#ffc96a',x+a+1,y+4,5,6)}else for(let i=0;i<4;i++)R(g,i%2?'#4c7356':'#3a5a48',x+8+i*14,y+12,6,4+i%3*3);g.globalAlpha=1}});
  }else if(m===TOWER){if(inArena()){list.push({y:OUT.y,d:()=>arch(OUT.x,OUT.y,S.boss,'#ffd45e')});if(S.boss)list.push({y:UP.y,d:()=>arch(UP.x,UP.y,true,'#b9c4ff')})}
    else{if(see(V_EXIT))list.push({y:V_EXIT.y,d:()=>arch(V_EXIT.x,V_EXIT.y,true,'#b9c4ff')});if(see(THRONE))list.push({y:THRONE.y,d:()=>arch(THRONE.x,THRONE.y,true,'#ff8a5a')});LEVERS.forEach((o,i)=>{if(see(o))list.push({y:o.y,d:()=>leverArt(o,S.levers.includes(i))})})}}
  else if(see(U_LEVER))list.push({y:U_LEVER.y,d:()=>leverArt(U_LEVER,S.crypt)});
  for(const q of GATES)if(q.m===m&&q.shut()&&see(mid(q),80))list.push({y:q.Y+q.H,d:()=>gateArt(q)});
  for(const c of CHESTS){const op=f2.taken(c);if(mapOf(c.x)===m&&see(c)&&(op||!c.hidden||near(c,60)))list.push({y:c.y,d:()=>f2.chestArt(c,op)})}
  for(const n of NODES)if(n.cd<=0&&see(n))list.push({y:n.y,d:()=>f2.nodeArt(n)});
  for(const l of LAMPS)if(l.m===m&&see(l)){list.push({y:l.wall?l.y-6:l.y,d:()=>flame(l)});
    /* now and then an ember lets go and drifts the way the air goes */
    if((l.d[0]||l.d[1])&&(l.lit||S.boss)&&Math.random()<.012)parts.push({x:l.x,y:l.y-(l.wall?8:36),vx:l.d[0]*26+rand(-3,3),vy:l.d[1]*20-4,g:0,t:0,life:rand(1.2,2),c:'#ffb45e',s:1})}
  /* a guttershade on its way under the street: a dark pool with two eyes */
  for(const e of f2.state.enemies)if(e.hid&&see(e)){const k=clamp(1-e.sunk/.95,0,1),x=mix(e.x,P.x,k*.8),y=mix(e.y,P.y,k*.8);g.globalAlpha=.75;disc(g,'#07060f',x,y,11,5);g.globalAlpha=1;R(g,'#ff8ad8',x-4,y-1,3,2);R(g,'#ff8ad8',x+2,y-1,3,2)}}
const face_=n=>face(Math.atan2(P.y-n.y,P.x-n.x));
/* night: one veil with a hole for every light. Everything dangerous lights itself (Wilds.fightLights) */
function shade(cx,cy){const m=mapOf(P.x),L=Wilds.fightLights(),see=(x,y,r)=>x+r>cx&&x-r<cx+VW&&y+r>cy&&y-r<cy+VH,push=(x,y,r)=>{if(see(x,y,r))L.push([x,y,r])};
  for(const l of LAMPS)if(l.m===m&&(l.lit||S.boss))push(l.x,l.y-(l.wall?-6:18),l.wall?68:80);
  if(m===TOP){for(const o of FIRES)push(o.x,o.y-8,84);for(const o of STONES)if(awake(o))push(o.x,o.y-24,70);push(at(39.5,0).x,35.6*T,72);push(CLOISTER.x,CLOISTER.y-6,96);push(FROM4.x,FROM4.y-10,60);push(DOOR.x,DOOR.y-20,90);if(!S.found)push(HOLLOW.x-10,HOLLOW.y,64);for(const c of COINS)if(!S.coins.includes(c.i))push(c.x,c.y-3,16)}
  else if(m===CRYPT){push(U_IN.x,U_IN.y-6,60);push(U_LADDER.x,U_LADDER.y-20,72);push(U_LEVER.x,U_LEVER.y-8,40)}
  else{for(const o of[V_EXIT,THRONE,OUT,UP,...LEVERS])push(o.x,o.y-10,56);const b=f2.state.enemies.find(e=>e.boss2==='bastion'&&!e.dead);if(b)push(b.x,b.y-30,b.phase===2?132:108)}
  for(const l of[...window.Dusk?.lights||[],...window.Morrow?.lights||[]])push(...l);
  for(const n of NODES)if(n.cd<=0&&(n.type==='moonbloom'||n.type==='glowcap'))push(n.x,n.y-5,24);
  const tx=(P.x-m.x0)/T,want=S.boss?m===TOP?.24:.3:m===CRYPT?.62:m===TOWER?.46:tx>154?.56:tx>133?.5:pit(tx,P.y/T)<20?.3:tx>64?.42:.5;dim+=clamp(want-dim,-.01,.01);if(L.length>70)L.length=70;Wilds.darken(cx,cy,dim,m===CRYPT?'#07060f':S.boss&&m===TOP?'#221338':'#080a24',L);
  /* moths round the lamps, and dust in the moonlight */
  for(let i=0;i<12;i++){const s=5+hsh(i,3)*7,x=cx+((hsh(i,1)*900+time*s-cx*.9)%(VW+20)+VW+20)%(VW+20)-10,y=cy+((hsh(i,2)*700+time*s*.5-cy*.9)%(VH+20)+VH+20)%(VH+20)-10;g.globalAlpha=.24+.2*Math.sin(time*1.3+i*2);if(g.globalAlpha>0)R(g,m===TOP?'#c9d4ff':'#b9a98c',x,y,1,1)}g.globalAlpha=1}
let dim=.5;
function draw(){if(outdoors())window.Dusk?.draw();if(!mine()||dialog||P.dead||f2.state.fade)return;const s=spot();if(s)prompt_(s.s?'['+K('interact')+'] '+s.s:s.note,s.o.x,s.o.y-s.dy)}

/* ---------- map: only what you have been close to. The two hidden ways are never marked ---------- */
const FOGN=8,MW=27,MH=TOP.h/8,known=(i,j)=>!!((S.map[j]||0)&(1<<i));let full=null,MAPC=null;
const INK=['','#6d6f8a','#8f8fa6','#4b7f6a','#6d6876','#5a5266','#71748c','#a8a4b2','#a8a4b2','#9a8c92','#5f5d6e','#6b5a58','#6f6b80','#8a84a0'];
function inked(m){const im=mk(m.w,m.h);for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++){const k=get(m,i,j),s=m.s[j*m.w+i];R(im[1],k?INK[k]:m===TOP?s===sTOWN?TILES[hsh(...house(i,j))*3|0][1]:s===sTHORN?'#2b2636':s===sDROP||s===sEDGE?'#4a4456':'#262635':'#1b1a24',i,j,1,1)}return im[0]}
function mapArt(){full=MAPS.map(inked);MAPC=mk(TOP.w,TOP.h);reveal()}
function reveal(){if(!MAPC)return;const x=MAPC[1];x.clearRect(0,0,TOP.w,TOP.h);for(let j=0;j<MH;j++)for(let i=0;i<MW;i++)if(known(i,j))x.drawImage(full[0],i*FOGN,j*FOGN,FOGN,FOGN,i*FOGN,j*FOGN,FOGN,FOGN)}
function explore(){if((wait-=1)>0)return;wait=15;const tx=(P.x-X0)/T,ty=P.y/T;let n=0;for(let j=0;j<MH;j++)for(let i=0;i<(S.found||j*FOGN>=OLDH?MW:25);i++)if(!known(i,j)&&Math.hypot((i+.5)*FOGN-tx,(j+.5)*FOGN-ty)<11){S.map[j]=(S.map[j]||0)|1<<i;n++}if(n)reveal()}
const PLACES=[[39,52,'BELL SQUARE'],[16,102,'LAMPLIGHT YARD'],[110,57,'HOLLOWSTEP'],[75,24,'FALLEN QUARTER'],[143,24,'BARE WOOD'],[177,31,'GREY COIL'],[34,157,'LOWER TOWN'],  ...Object.entries({graves:110,columns:128,orchard:108,gate:123,stoneyard:153,arena:171,ash:151,works:163,fount:187,moon:208,watch:179,kilns:198}).map(([id,y])=>[WIDE[id][0],y,WIDE[id][4].replace(/^THE /,'')])];
function map(x,y,w,h){if(!built)build();const m=mapOf(P.x),big=w>60&&!window.Chart?.small,n=big?2:1;R(g,'#12121c',x,y,w,h);let[a0,b0,w0,h0]=m===TOP?[0,0,TOP.w,TOP.h]:m===CRYPT?[2,2,98,58]:inArena()?[97,7,36,27]:[8,4,91,54];

  const k=Math.min(w/w0,h/h0),mw=w0*k,mh=h0*k,ox=x+(w-mw)/2,oy=y+(h-mh)/2;g.drawImage(m===TOP?MAPC[0]:full[MAPS.indexOf(m)],a0,b0,w0,h0,ox,oy,mw,mh);
  const seen=o=>m!==TOP||known((o.x-X0)/T/FOGN|0,o.y/T/FOGN|0),dot=(o,c,n)=>{const a=Math.round(ox+((o.x-m.x0)/T-a0)*k),b=Math.round(oy+(o.y/T-b0)*k);if(a<x||b<y||a>x+w||b>y+h)return;R(g,O,a-n,b-n,n*2+1,n*2+1);R(g,c,a-n+1,b-n+1,n*2-1,n*2-1)};
  if(m===TOP){dot(FROM4,'#c98af0',n);if(S.found&&seen(DOOR))dot(DOOR,'#c98af0',n);for(const o of STONES)if(awake(o))dot(o,'#7fe3f0',n);if(big)for(const b of BEDS)if(mapOf(b.x)===TOP&&seen(b))dot(b,'#ffd45e',n)}else if(m===CRYPT)dot(U_IN,'#c98af0',n);else dot(inArena()?OUT:V_EXIT,'#c98af0',n);
  if(big){for(const e of names())if(seen(e))dot(e,'#ff5747',2);const t=window.Guide?.mode!=='off'&&window.Guide?.goal();if(t)dot(t,'#a5e27a',3);if(m===TOP)for(const[a,b,s]of PLACES)if(known(a/FOGN|0,b/FOGN|0)){const e=tw(s)/2+3;ctext(s,clamp(ox+a*k,ox+e,ox+mw-e),oy+b*k,'#fff8e7','#14141f')}}
  window.Together?.dots?.(dot,big?3:2);dot(P,'#fff',big?3:2)}
function bigMap(){buttons=[];const top=mapOf(P.x)===TOP,ar=top?TOP.h/TOP.w:112/216;let w=VW-96,h=Math.round(w*ar);if(h>VH-54){h=VH-54;w=Math.round(h/ar)}const x=(VW-w)/2|0,y=16,lw=Math.max(w+8,Math.min(VW-8,330)),lx=(VW-lw)/2|0;g.globalAlpha=.75;R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;panel(x-4,y-4,w+8,h+8);map(x,y,w,h);ctext(under()?'THE UNDERCROFT':tower()?'THE BELL TOWER':'FLOOR 5: DUSKWALL',VW/2,3,'#ffd45e',O);
  panel(lx,y+h+7,lw,18);let a=lx+7;for(const[c,l]of[['#fff','YOU'],['#a5e27a','GOAL'],['#7fe3f0','WAYSTONE'],['#ffd45e','BED'],['#ff5747','STRONG FOE'],['#c98af0','STAIRS']]){R(g,O,a-1,y+h+12,7,7);R(g,c,a,y+h+13,5,5);text(l,a+9,y+h+13,'#5a3526',null);a+=tw(l)+17}button(lx+lw-50,y+h+10,46,12,'CLOSE',()=>openMenu('map'))}
drawMenu=function(){if(menu!=='f5way')return base.drawMenu();
  buttons=[];const w=fn=>()=>{menu=null;f2.fade(fn)},list=[...STONES.filter(awake).map(o=>[o.name,()=>f2.place(o.x,o.y+16,'down'),near(o,30)]),...(window.Floor6?.known?[['ROOTSTAIR, FLOOR 6',Floor6.wake]]:[]),['THE FIRST LANDING, FLOOR 4',Floor4.wake],['LANTERN CAMP, FLOOR 3',Floor3.wake],['MOSSBELL, FLOOR 2',()=>f2.goto(f2.stones[0].x,f2.stones[0].y+16)],['FIRSTLIGHT, FLOOR 1',null]],[x,y]=frameMenu('WAYSTONE',220,42+list.length*20);
  list.forEach(([s,fn,on_],i)=>button(x+20,y+30+i*20,180,16,on_?s+' - YOU ARE HERE':s,on_?()=>{}:fn?w(fn):Returns.down))};

/* ---------- save: one optional block, every field with a default ---------- */
const words=(v,ok)=>Array.isArray(v)?[...new Set(v.filter(ok))]:[];
function load(d){const was=S.found,won=S.boss;S=blank();for(const k of['boss','found','gate','bar','crypt'])S[k]=d?.[k]===true;S.levers=words(d?.levers,i=>i===0||i===1);S.coins=words(d?.coins,i=>Number.isInteger(i)&&i>=0&&i<COINS.length);S.secrets=words(d?.secrets,id=>!!window.Morrow?.ids.includes(id));S.elites=words(d?.elites,id=>Object.hasOwn(ELITES,id));S.stones=words(d?.stones,id=>STONES.some(o=>o.id===id));S.seen=words(d?.seen,s=>typeof s==='string');if(Array.isArray(d?.map))S.map=d.map.slice(0,MH).map(n=>n&0x7ffffff);
  if(built){if(S.boss!==won)TOP.ground.clear();if(S.found!==was){box(TOP,GAP.x,GAP.y,GAP.w,GAP.h,S.found?SLAB:0);repaint()}mapArt()}if(inside()){f2.state.enemies=f2.state.enemies.filter(e=>!e.f3);arrive();boars=f2.state.enemies}}
/* index.html#floor5 (or #belltower): a look around from the current save, at level 17 or more. dual.js has switched all saving off */
function startTrial(){const m=SaveSys.compose().main;setProgress({...m,lv:Math.max(17,m.lv||1),inv:{...m.inv,potion:Math.max(6,inv.potion||0)}});P.hp=P.max;f2.save().floor2BossDefeated=true;Floor3.state.boss=Labyrinth.state.boss=Floor4.state.boss=true;for(const s of['arrival','warden','door'])if(!Floor3.state.seen.includes(s))Floor3.state.seen.push(s);if(!Floor4.state.seen.includes('arrival'))Floor4.state.seen.push('arrival');load(null);if(!f2.state.on)f2.enter();
  if(location.hash==='#belltower'){Object.assign(S,{found:true,gate:true,stones:['step','coil'],seen:['arrival','step','gate']});if(built){open();repaint()}f2.place(V_AT.x,V_AT.y,'up')}else enter()}
return{stairsUp:UP,get shop(){return pit((P.x-X0)/T,P.y/T)<20?'THE HONESTY BOX':"HESSA'S CRATE"},get smith(){return pit((P.x-X0)/T,P.y/T)<20?'THE COLD FORGE':"GARRICK'S OLD ANVIL"},tick,hush:o=>!S.found&&outdoors()&&(o.x-X0)/T>=199&&o.y/T<OLDH,inside,outdoors,under,tower,startTrial,blocked:blocked_,safe,name:name_,ground,scene,shade,draw,map,bigMap,chart:()=>({W:TOP.w,H:TOP.h,n:FOGN,rows:S.map,nx:MW}),cam:camAt,arrive,enter,wake,quests,rows,landmarks,load,save:()=>({...S,map:Array.from({length:MH},(_,j)=>S.map[j]||0)}),reset:()=>load(null),
  get arena(){return inside()&&inArena()?ARENA:null},get known(){return S.seen.includes('arrival')},get state(){return S},tree:TREE,glass:GLASS,doors,wide:WIDE,talk,yard:YARD,court:BALL,frame:FRAME,table:TABLE,cell:CELL,cellMid,near,at,uat,vat,get,maps:MAPS,lamps:LAMPS,bridges:BRIDGES,stones:STONES,chests:CHESTS,nodes:NODES,coins:COINS,spawns:SPAWNS,elites:ELITES,beds:BEDS,people:PEOPLE,stalls:STALLS,anvils:ANVILS,fires:FIRES,gates:GATES,levers:LEVERS,lever:U_LEVER,hollow:HOLLOW,cloister:CLOISTER,ladder:LADDER,cellars:U_AT,shaft:U_LADDER,door:DOOR,hall:V_AT,throne:THRONE,home:HOME,out:OUT,up:UP,sees,lit};
})();
