"use strict";
/* floor3.js: FLOOR 3. South: THE HUSHWOOD, a foggy maze under giant trees. Middle: GREYSPINE RIDGE, crossed by one pass.
   North: THE OLD THRESHOLD, ruins in front of the labyrinth door. Load AFTER classes.js and BEFORE camera.js.
   It runs on Floor 2's engine, like depths.js: its own piece of the world far to the west, with its own ground, walls, enemies and save block.
   All positions below are in tiles of this floor. Nothing is painted or placed until the first visit. */
window.Floor3=(function(){
/* The first 120 x 170 tiles count from X0 and never moved. ADD tiles were added on both sides later, so x runs from -ADD to 120+ADD, and the land starts at XL */
const f2=window.floor2,X0=-20000,ADD=60,XL=X0-ADD*T,W=120+ADD*2,H=170,O='#2b1a22',CELL=8,GW=W*T/CELL,GH=H*T/CELL;
const px=x=>X0+x*T,at=(x,y)=>({x:px(x),y:y*T}),near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r,mix=(a,b,k)=>a+(b-a)*k;
const inside=()=>f2.state.on&&P.x<-12000&&P.x>-50000,outdoors=()=>inside()&&P.x>-21000;      // inside: anywhere on Floor 3. outdoors: not in the labyrinth (labyrinth.js)
const say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};
const blank=()=>({boss:false,elites:[],stones:[],seen:[],map:[],wide:1});
let S=blank();

/* ---------- layout ---------- */
/* ROAD is the true way to the pass, the rest are false turns and loops. [x, y, half width]
   PX: the column of the pass and of Mossjaw's hollow. They used to lie straight north of the camp, where everybody looked first; now that hollow is only an old burrow */
const PX=-40,ROAD=[[60,158,3],[60,141,2.4],[46,139,2],[33,133,2.1],[25,121,2],[10,128,2.5],[-4,131,2.8],[-20,122,2.4],[-34,116,2.8],[-48,102,2.4],[PX,84,2.8]];
const STRAY=[[60,141,2.4],[72,138,2.2],[84,131,2.2],[82,121,2.1],[74,115,2.1],[56,112,2.4],[51,101,2.2],[53,92,2.1],[63,87,2.2],[64,78,3]];      // the wide road of old. It ends at the burrow
const SIDE=[[[60,141,2.1],[46,139,2],[33,133,2.1],[25,121,1.9],[18,109,2]],[[33,133,1.9],[43,124,1.8],[56,112,2]],[[60,141,1.9],[66,150,1.8],[82,152,1.9],[95,145,2]],
  [[84,131,2.1],[98,124,2],[105,113,2]],[[82,121,1.9],[88,108,2],[97,95,2.1]],[[97,95,1.9],[83,88,1.8],[63,87,2]],[[56,112,2],[38,106,2],[24,93,2.1]],[[51,101,1.9],[40,90,2],[32,78,1.9]]];
const PASS=[[PX,70,3],[PX,44,2.7]];
/* the way to the labyrinth door. Nothing in the game may name it (user's rule): a gap in the rock, a lit lantern inside it, and it is not on the map before you have walked in */
const HIDDEN=[[114.5,21,2.2],[120,28,1.5],[123,32.5,1.35],[128,36.8,1.35]];
const NORTH=[STRAY,HIDDEN,[[PX,46,2.8],[-42,30,3]],[[64,38,3],[64,18,3.4]],[[64,38,2.6],[44,34,2.4],[30,26,2.4]],[[64,38,2.6],[86,35,2.4],[98,24,2.4]],[[30,26,2],[40,14,2],[64,18,2.4]]];
/* the outer woods and the outer ruins: wide clearings, wider paths. The only way over the ridge is still the pass */
const OUTER=[[[25,121,1.9],[10,128,2.5],[-4,131,2.8]],[[46,139,2],[30,148,2.3],[8,147,3.4],[-14,146,2.6],[-42,148,2.8]],[[-4,131,2.6],[-18,139,2.4],[-42,148,2.6]],[[-4,131,2.6],[-20,122,2.4],[-34,116,2.8]],
  [[-42,148,2.6],[-50,132,2.6],[-34,116,2.8]],[[-34,116,2.6],[-48,102,2.4],[-40,84,2.8]],[[-40,84,2.6],[-26,78,2.4],[-14,88,2.8]],[[-14,88,2.5],[-2,100,2.4],[18,109,2]],[[-34,116,2.5],[-20,102,2.3],[-14,88,2.5]],
  [[95,145,2],[114,141,2.4],[134,134,2.8]],[[105,113,2],[118,106,2.4],[128,98,2.8]],[[134,134,2.6],[148,124,2.4],[160,114,2.8]],[[134,134,2.6],[146,145,2.4],[160,148,2.8]],[[160,148,2.6],[171,132,2.5],[160,114,2.6]],
  [[128,98,2.6],[142,108,2.4],[160,114,2.6]],[[128,98,2.6],[140,86,2.4],[156,82,2.8]],[[156,82,2.6],[169,97,2.4],[160,114,2.6]],[[82,152,1.9],[104,159,2.4],[130,157,2.8],[160,148,2.8]],
  [[30,26,2.4],[10,30,2.6],[-10,26,3]],[[-10,26,2.6],[-28,34,2.5],[-42,28,2.8]],[[-10,26,2.6],[-18,11,2.6],[-42,28,2.6]],[[40,14,2],[14,10,2.5],[-18,11,2.6]],
  [[134,22,2.6],[150,34,2.5],[164,24,2.8]],[[134,22,2.6],[148,10,2.5],[164,24,2.8]],[[86,35,2.4],[112,38,2.5],[150,34,2.6]]];
/* how far (x, y) is from the middle of a place. half: it is that much longer to both sides, like the town */
const from=(p,x,y,k=1)=>Math.hypot(Math.max(0,Math.abs(p.x-x)-(p.half||0)),(p.y-y)*k);
/* open places. name = shown on the HUD; fog = how thick it is there, 0 to 1 */
const PLACES=[{id:'camp',name:'LANTERN CAMP',x:60,y:160.4,r:6.6,half:13,fog:.05},{id:'ring',name:'THE STILL RING',x:56,y:112,r:6.5,fog:.3},{id:'boss',name:"WARDEN'S HOLLOW",x:PX,y:75.5,r:10,fog:.42},
  {id:'sunken',name:'THE SUNKEN SHRINE',x:18,y:108,r:5.5,fog:.9},{id:'fallen',name:'THE FALLEN GIANT',x:97,y:95,r:7,fog:.75},{id:'den',name:"GREYVEIL'S DEN",x:105,y:112,r:6.5,fog:.7},{id:'moths',name:'MOTHLIGHT GLADE',x:23,y:92,r:6.5,fog:.7},
  {id:'east',name:'THE MOSS STONE',x:96,y:145,r:5.5,fog:.9},{id:'deadend',name:'THE BLIND HOLLOW',x:32,y:78,r:4.5,fog:1},
  {id:'gate',name:'THE OLD THRESHOLD',x:64,y:37,r:8,fog:.1},{id:'court',name:'THE LABYRINTH DOOR',x:114.5,y:18,r:7,fog:.12},{id:'empty',name:'THE EMPTY COURT',x:64,y:19,r:9,fog:.12},{id:'west',name:'ROOTBOUND HALL',x:30,y:26,r:8,fog:.15},{id:'hall',name:'FALLEN COLONNADE',x:98,y:25,r:8,fog:.15},
  {id:'yard',name:'THE LANTERN YARD',x:-4,y:131,r:9,fog:.6},{id:'mere',name:'THE DARK MERE',x:-34,y:116,r:11.5,fog:.45},{id:'fern',name:'THE FERN HOLLOW',x:-42,y:148,r:9,fog:.55},{id:'burrow',name:'THE OLD BURROW',x:64,y:76,r:9.5,fog:.6},{id:'lean',name:'THE LEANING STONES',x:-14,y:88,r:8.5,fog:.5},
  {id:'stump',name:'THE GREAT STUMP',x:134,y:134,r:10.5,fog:.5},{id:'watch',name:'THE FALLEN WATCHERS',x:160,y:114,r:10,fog:.5},{id:'glow',name:'GLOWCAP HOLLOW',x:128,y:98,r:9,fog:.6},{id:'field',name:'THE BOULDER FIELD',x:160,y:148,r:9.5,fog:.55},{id:'foot',name:'THE RIDGE FOOT',x:156,y:82,r:9,fog:.45},
  {id:'cloister',name:'THE BROKEN CLOISTER',x:-10,y:26,r:10,fog:.15},{id:'cut',name:'THE SILVER CUT',x:-42,y:28,r:9.5,fog:.15},{id:'garden',name:'THE QUIET GARDEN',x:134,y:22,r:10,fog:.12},{id:'spire',name:'THE FALLEN SPIRE',x:164,y:24,r:9.5,fog:.15}];
/* the Dark Mere: water you walk around. Under 0 = water */
const MERE={x:-35,y:115.5,r:4.6},mere=(x,y)=>Math.hypot(x-MERE.x,(y-MERE.y)*1.35)-MERE.r+(vn(x*.7+5,y*.7)-.5)*1.4;
const place=id=>PLACES.find(p=>p.id===id),segs=p=>p.slice(1).map((b,i)=>[p[i][0],p[i][1],b[0],b[1],p[i][2],b[2]]);
const SEG_ROAD=segs(ROAD),SEGS=[...SEG_ROAD,...SIDE.flatMap(segs),...segs(PASS),...NORTH.flatMap(segs),...OUTER.flatMap(segs)];
const HOME=at(PX,73.5),GATE_Y=64,DOOR=at(114.5,12.6),STAIRS=at(60,163.5);
const STONES=[{id:'camp',name:'LANTERN CAMP',...at(56.5,155.5)},{id:'ring',name:'THE STILL RING',...at(56,110)},{id:'gate',name:'THE OLD THRESHOLD',...at(59.5,37)},{id:'mere',name:'THE DARK MERE',...at(-26.5,112)},{id:'watch',name:'THE FALLEN WATCHERS',...at(153,118.5)}];
const awake=o=>o.id==='camp'||S.stones.includes(o.id);
/* lit lanterns stand on the true road just past each fork, dead ones on the wrong turns. The only clue in the fog */
const LAMPS=[[56.5,145.5,1],[53,137,1],[36,137,1],[29,124,1],[19,126.5,1],[4,131.5,1],[-14,123.5,1],[-24,121.8,1],[-45.6,107,1],[-47.5,95,1],[-37.2,83.8,1],[-43.2,83.8,1],[118.3,23.4,1],
  [67,142,0],[77,132.5,0],[80,137.5,0],[86,126,0],[79,115.5,0],[65,112.2,0],[53,105,0],[48,99,0],[56,87.5,0],[59,90.5,0],
  [65,147,0],[89,131,0],[87,115.5,0],[46,106,0],[47,97,0],[48,118,0],[74,86,0],[27,145.8,0],[100,142.4,0],[111,107,0],[100,155.2,0]].map(([x,y,lit])=>({...at(x,y),lit}));
const CHESTS=[{id:'h1',...at(18,106),col:420,potion:3,elderbark:4,lampsilk:3,xp:400},{id:'h2',...at(96,143),hidden:true,col:480,potion:2,briarsteel:4,hushsilver:4,xp:400},{id:'h3',...at(101,93.5),hidden:true,col:520,relic:1,elderbark:4,mistpelt:4,xp:400},
  {id:'h4',...at(32,76),hidden:true,col:560,potion:3,relic:1,hushsilver:4,xp:450},{id:'h5',...at(27,22.5),col:700,potion:3,hushsilver:5,lampsilk:3,xp:700},
  {id:'h6',...at(-42.5,120),hidden:true,col:320,potion:2,lampsilk:3,xp:220},{id:'h7',...at(-48,150),guard:true,col:420,elderbark:4,mistpelt:4,xp:260},{id:'h8',...at(58,72.8),hidden:true,col:320,potion:2,mistpelt:3,xp:220},{id:'h9',...at(-8.5,84),hidden:true,col:300,potion:2,briarsteel:3,xp:220},
  {id:'h10',...at(141.5,129.5),hidden:true,col:320,potion:2,elderbark:4,xp:220},{id:'h11',...at(166.5,110.5),guard:true,col:440,hushsilver:4,mistpelt:3,xp:260},{id:'h12',...at(161.5,78),hidden:true,col:320,potion:2,hushsilver:3,xp:220},
  {id:'h13',...at(-16.5,22),guard:true,col:460,hushsilver:5,potion:2,xp:280},{id:'h14',...at(140.5,17.5),hidden:true,col:360,lampsilk:4,moonbloom:2,xp:240},{id:'h15',...at(170,28),guard:true,col:460,hushsilver:5,briarsteel:3,xp:280},
  /* common caches in the middle of a camp. They fill up again, like the ones on Floor 2 */
  ...[[-2,133],[-42,145.5],[-15.5,91],[131,139.5],[126,100.5],[158.5,150.5],[-40,30.5],[64,16.5]].map(([x,y],i)=>({id:'hc'+i,...at(x,y),common:true,cd:0,col:80+i%3*20,potion:i%3===0?1:0,lampsilk:i%4===1?1:0,elderbark:i%4===2?2:0,mistpelt:i%4===3?1:0,hushsilver:i>5?1:0}))];
f2.chests.push(...CHESTS);
/* silver beside the road and in the ruins, silk in the deep fog */
const NODES=[['lampsilk',23,94.5],['lampsilk',20,90],['lampsilk',15.5,109.5],['lampsilk',30.5,79.5],['lampsilk',93.5,146.5],['lampsilk',94,97],['lampsilk',43,123.6],
  ['hushsilver',27,30],['hushsilver',34,24],['hushsilver',40,14.6],['hushsilver',99.5,30],['hushsilver',95,22],['hushsilver',108,114],['hushsilver',100,97.5],['hushsilver',86,35.6],
  ['hushsilver',57.8,150],['hushsilver',71,139.4],['hushsilver',83.8,129],['hushsilver',77,117.4],['hushsilver',52.5,108.5],['hushsilver',52.7,97],['hushsilver',61.5,85.6],['hushsilver',35,134.2],['hushsilver',68,41],
  ['lampsilk',-9,125.8],['lampsilk',-41,110.5],['lampsilk',-34,151.5],['lampsilk',69.5,72.2],['lampsilk',121.5,95],['lampsilk',133,103],['lampsilk',166,152],['lampsilk',131,155.5],
  ['hushsilver',-17,144.5],['hushsilver',57.5,79.5],['hushsilver',-20,85],['hushsilver',127,130],['hushsilver',152,109],['hushsilver',151,79],['hushsilver',152.5,144],
  ['hushsilver',-48,24.5],['hushsilver',-36,23.5],['hushsilver',-47.5,32],['hushsilver',-36.5,32.5],['hushsilver',-20,9.5],['hushsilver',147,8.6],['hushsilver',158,19.5]].map(([type,x,y])=>({type,...at(x,y),cd:0,f3:true}));
f2.nodes.push(...NODES);

/* ---------- noise and shape. One number tells what a spot is, for the walls AND for the picture, so they always agree ---------- */
const hsh=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
function vn(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}
let G=null,C=null;               // G: distance past the edge of the open ground (over 0 = closed). C: distance to the middle of the nearest path
const ridge=(x,y)=>Math.min(y-(47.5+vn(x*.11,3)*3-1.5+vn(x*.4,9)),62+vn(x*.13,7)*3-1.5+vn(x*.45,5)-y);        // over 0 = mountain
function field(){
  G=new Float32Array((GW+1)*(GH+1));C=new Float32Array((GW+1)*(GH+1));
  for(let j=0;j<=GH;j++){const y=j/2,row=SEGS.filter(s=>y>=Math.min(s[1],s[3])-9&&y<=Math.max(s[1],s[3])+9).map(s=>[...s,Math.min(s[0],s[2])-12,Math.max(s[0],s[2])+12]),spots=PLACES.filter(p=>Math.abs(y-p.y)<p.r+9);      // only what is close to this row
   for(let i=0;i<=GW;i++){const x=i/2-ADD;let m=1e9,c=1e9;
    for(const s of row){if(x<s[6]||x>s[7])continue;const a=s[0],b=s[1],p=s[2],q=s[3],w0=s[4],w1=s[5];const vx=p-a,vy=q-b,k=clamp(((x-a)*vx+(y-b)*vy)/(vx*vx+vy*vy),0,1),d=Math.hypot(a+vx*k-x,b+vy*k-y);if(d<c)c=d;if(d-mix(w0,w1,k)<m)m=d-mix(w0,w1,k)}
    for(const p of spots){if(Math.abs(x-p.x)>p.r+9+(p.half||0))continue;const d=from(p,x,y,1.12);if(d-p.r<m)m=d-p.r}
    const calm=y>46&&y<66&&Math.abs(x-PX)<6;                                                     // the pass keeps straight walls
    m+=calm?0:(vn(x*.42,y*.42)-.5)*1.7;m=Math.max(m,3-x-ADD,x-W+ADD+3,3-y,y-H+3);if(Math.abs(x-MERE.x)<8&&Math.abs(y-MERE.y)<7)m=Math.max(m,-mere(x,y));if(m>8)m=8;
    G[j*(GW+1)+i]=m;C[j*(GW+1)+i]=Math.min(c,9)}}}
function read(A,x,y){const a=clamp((x-XL)/CELL,0,GW-.01),b=clamp(y/CELL,0,GH-.01),i=a|0,j=b|0,u=a-i,v=b-j,o=j*(GW+1)+i;return mix(mix(A[o],A[o+1],u),mix(A[o+GW+1],A[o+GW+2],u),v)}
const shut=(x,y)=>read(G,x,y)>0,rock=(x,y)=>ridge((x-X0)/T,y/T)>0&&shut(x,y);

/* ---------- standing things: 128 px grid for drawing and for walls ---------- */
const lent=k=>!!window.Together?.lent?.(k);      // a friend on this floor has opened it already
const GRID=128,GP=new Map(),GS=new Map(),key=(i,j)=>i*1000+j;
const put=(m,x,y,v)=>{const k=key(Math.floor(x/GRID),Math.floor(y/GRID));m.has(k)?m.get(k).push(v):m.set(k,[v])};
function solid(x,y,w,h){const s={x,y,w,h};for(let i=Math.floor((x-16)/GRID);i<=Math.floor((x+w+16)/GRID);i++)for(let j=Math.floor((y-16)/GRID);j<=Math.floor((y+h+16)/GRID);j++){const k=key(i,j);GS.has(k)?GS.get(k).push(s):GS.set(k,[s])}}
function prop(img,x,y,bw=0,bh=0,o){x=Math.round(x);y=Math.round(y);const p={img,x,y,...o};put(GP,x,y,p);if(bw)solid(x-bw/2,y-bh,bw,bh);return p}
function blocked_(x,y,r){
  if(!G)build();
  if(shut(x-r,y-r*.6)||shut(x+r,y-r*.6)||shut(x-r,y+r*.5)||shut(x+r,y+r*.5)||shut(x,y))return true;
  if((S.boss?gate===0:!lent('pass'))&&y+r*.6>GATE_Y*T-14&&y-r*.6<GATE_Y*T&&Math.abs(x-px(PX))<70)return true;
  if(window.Errands?.solid(x,y,r))return true;
  const l=GS.get(key(Math.floor(x/GRID),Math.floor(y/GRID)));
  return!!l&&l.some(s=>x+r>s.x&&x-r<s.x+s.w&&y+r*.6>s.y&&y-r*.6<s.y+s.h)}

/* ---------- pictures, painted once ---------- */
let ART=null,seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
/* a trunk as wide as a house, with roots spreading over the ground. The base line is the bottom of the picture */
function giant(v){seed=901+v*77;const w=132,h=176,[c,x]=mk(w,h),m=w/2,half=y=>{const k=y/h;return 19+v*2+(k<.12?(.12-k)*40:0)+Math.pow(Math.max(0,k-.62)/.38,2.4)*30};
  const bark=['#2c231f','#40322a','#534136','#66523f'];
  for(let y=0;y<h-8;y++){const e=Math.max(0,(y-h+44)/36),a=Math.round((half(y)+Math.sin(y*.07+v)*2)*Math.sqrt(1-e*e*.96));R(x,O,m-a-1,y,a*2+3,1);
    for(let i=-a;i<=a;i++){const k=(i+a)/(a*2),n=vn((i+v*50)*.28+Math.sin(y*.05)*1.2,y*.035+v*9),s=(k<.22?2.6:k<.5?2:k<.78?1.1:.2)+(n-.5)*2.6;R(x,bark[clamp(Math.round(s),0,3)],m+i,y)}}
  for(let r=0;r<7;r++){const dir=r/6*2-1,x0=m+dir*30,len=16+rnd()*18;let a=x0,b=h-26+Math.abs(dir)*4;            // roots
    for(let i=0;i<len;i++){const t=5-i/len*4;disc(x,O,a,b,Math.round(t)+1,Math.round(t*.7)+1);a+=dir*1.35;b+=.55-Math.abs(dir)*.18}
    a=x0;b=h-26+Math.abs(dir)*4;for(let i=0;i<len;i++){const t=5-i/len*4;disc(x,bark[dir<0?2:1],a,b,Math.round(t),Math.round(t*.7));if(dir<.3)R(x,bark[3],a-t*.4,b-t*.6,2,1);a+=dir*1.35;b+=.55-Math.abs(dir)*.18}}
  for(let i=0;i<54;i++){const y=30+rnd()*(h-54),a=half(y),k=rnd()*.9;R(x,rnd()<.5?'#4d6b3c':'#3b5733',m-a+k*a*1.1,y,2+rnd()*5,1+rnd()*3)}   // moss on the bright side
  if(v===1){disc(x,O,m+3,h-52,10,14);disc(x,'#17110f',m+3,h-51,8,12);R(x,bark[3],m-7,h-60,2,14)}
  if(v===2)for(const[a,b]of[[-13,-70],[9,-92],[-6,-108]]){disc(x,O,m+a,h+b,7,3);disc(x,'#c98f5a',m+a,h+b-1,6,2);R(x,'#f0c98a',m+a-3,h+b-2,5,1)}
  const fade=x.createLinearGradient(0,0,0,46);x.globalCompositeOperation='source-atop';fade.addColorStop(0,'rgba(12,24,22,.9)');fade.addColorStop(1,'rgba(12,24,22,0)');x.fillStyle=fade;x.fillRect(0,0,w,46);
  x.globalCompositeOperation='destination-out';for(let y=0;y<44;y+=2){x.globalAlpha=Math.pow(1-y/44,1.3);R(x,'#000',0,y,w,2)}x.globalAlpha=1;x.globalCompositeOperation='source-over';return c}      // the top melts into the leaves
function crown(v){seed=431+v*91;const w=230,h=150,[c,x]=mk(w,h),blobs=[];
  for(let i=0;i<15;i++){const a=i/15*TAU+rnd(),d=.45+rnd()*.5;blobs.push([w/2+Math.cos(a)*d*78,h/2+Math.sin(a)*d*42,24+rnd()*14,17+rnd()*9])}blobs.push([w/2,h/2,56,38]);
  const pass=(col,dx,dy,k)=>{for(const[a,b,r,q]of blobs)disc(x,col,Math.round(a+dx),Math.round(b+dy),Math.round(r*k),Math.round(q*k))};
  pass('#0f2220',0,2,1.06);pass('#1c3a30',0,0,1);pass('#27503a',-3,-5,.8);pass('#356648',-6,-9,.52);
  const d=x.getImageData(0,0,w,h).data;for(let i=0;i<900;i++){const a=rnd()*w|0,b=rnd()*h|0;if(!d[(b*w+a)*4+3])continue;R(x,['#17322b','#356648','#47805a','#1c3a30'][rnd()*4|0],a,b,2+rnd()*2|0,1+(rnd()<.4?1:0))}
  x.globalCompositeOperation='destination-out';for(let i=0;i<26;i++)disc(x,'#000',Math.round(w*.16+rnd()*w*.68),Math.round(h*.2+rnd()*h*.6),2+rnd()*4|0,1+rnd()*2|0);return c}   // gaps where the light falls through
function lantern(lit){const[c,x]=mk(20,34);R(x,O,3,27,14,7);R(x,'#77727f',4,28,12,5);R(x,'#9b96a0',4,28,12,1);R(x,O,7,17,6,11);R(x,'#77727f',8,17,4,10);R(x,O,3,7,14,11);R(x,'#8f8a96',4,8,12,9);R(x,lit?'#0f3a48':'#241f2b',6,10,8,6);
  R(x,O,1,4,18,4);R(x,'#9b96a0',2,5,16,2);R(x,O,6,1,8,4);R(x,'#77727f',7,2,6,3);R(x,'#4d6b3c',2,5,5,1);R(x,'#4d6b3c',9,29,6,2);if(!lit){R(x,O,12,6,1,6);R(x,'#3b5733',4,12,3,6);R(x,O,14,2,2,3)}return c}
function fern(v){seed=60+v*13;const[c,x]=mk(26,18);for(let i=0;i<7;i++){const d=(i-3)/3;for(let k=0;k<11;k++){const a=13+d*k*1.1,b=16-k*(1.25-Math.abs(d)*.6)+k*k*.035;R(x,k%2?'#2f5c3e':v?'#4b7d4a':'#3d7048',a-1,b,3-(k>7?1:0),1)}}return c}
function shrooms(){const[c,x]=mk(18,14);for(const[a,b,r]of[[5,6,4],[12,4,5],[14,10,3]]){R(x,'#d8d2c0',a-1,b,2,5);disc(x,O,a,b,r+1,3);disc(x,'#4f9fae',a,b,r,2);R(x,'#a8ecf0',a-r+1,b-1,2,1)}return c}
function boulder(){const[c,x]=mk(44,34);disc(x,O,22,20,21,13);disc(x,'#5f6068',22,20,20,12);disc(x,'#7d7e86',19,15,15,8);disc(x,'#a0a0a6',15,11,8,4);for(let i=0;i<20;i++)R(x,i%2?'#4d6b3c':'#3b5733',5+hsh(i,1)*22,7+hsh(i,2)*7,4,2);R(x,'#45464e',26,17,1,10);R(x,'#45464e',27,24,7,1);return c}
function log(){const[c,x]=mk(150,60);seed=88;                                       // the Fallen Giant: a whole trunk lying down
  for(let i=0;i<138;i++){const t=22-i*.05,y=30+Math.sin(i*.04)*2;R(x,O,i+8,y-t-1,1,t*2+3);for(let k=-t;k<t;k+=1){const n=vn(i*.05,k*.3+7)-.5,s=(1-(k+t)/(t*2))*2.6+n*2;R(x,['#2c231f','#40322a','#534136','#66523f'][clamp(Math.round(s),0,3)],i+8,y+k)}}
  disc(x,O,9,30,9,23);disc(x,'#a5805a',9,30,8,22);disc(x,'#7d5f45',9,30,6,16);disc(x,'#a5805a',9,30,4,11);disc(x,'#7d5f45',9,30,2,6);
  for(let i=0;i<70;i++)R(x,i%2?'#4d6b3c':'#5f8450',16+rnd()*126,8+rnd()*12,5,2);for(const[a,b]of[[40,46],[76,44],[112,45]]){disc(x,O,a,b,7,3);disc(x,'#c98f5a',a,b-1,6,2)}return c}
function sleeper(){const[c,x]=mk(64,70);R(x,O,8,12,48,58);disc(x,O,32,14,24,13);R(x,'#77787a',9,13,46,56);disc(x,'#77787a',32,15,23,12);R(x,'#95969a',9,13,14,56);disc(x,'#95969a',24,13,13,8);        // a great stone face, half buried
  R(x,'#4e4f56',15,31,14,3);R(x,'#4e4f56',36,31,14,3);R(x,O,16,34,12,2);R(x,O,37,34,12,2);R(x,'#5f6068',29,30,7,19);R(x,'#a9aaae',29,30,2,17);R(x,O,22,56,21,2);R(x,'#5f6068',24,59,16,2);
  for(let i=0;i<46;i++)R(x,i%3?'#3b5733':'#5f8450',8+hsh(i,4)*46,3+hsh(i,5)*hsh(i,6)*58,5,2);R(x,'#4e4f56',47,18,1,16);R(x,'#4e4f56',44,34,3,1);return c}
function slab(v){const[c,x]=mk(18,46+v*6),h=46+v*6;R(x,O,1,3,16,h-3);R(x,'#6e7076',2,4,14,h-5);R(x,'#92949a',2,4,4,h-6);R(x,O,4,1,10,3);R(x,'#92949a',5,2,8,2);for(let i=0;i<4;i++)R(x,'#3b5733',2+hsh(i,v)*9,h-14+hsh(i,v+3)*10,5,3);R(x,'#4b8f9a',8,14,2,8);R(x,'#4b8f9a',6,17,6,2);return c}
function wall(v){const[c,x]=mk(64,58);seed=300+v*7;                                  // old masonry held together by roots
  const top=i=>v===0?6:v===1?6+Math.round(vn(i*.12,4)*30):24+Math.round(vn(i*.16,8)*16);
  for(let i=0;i<64;i++){const t=top(i);R(x,O,i,t-1,1,59-t);R(x,'#73716f',i,t,1,57-t);R(x,'#9c9a94',i,t,1,4)}
  for(let y=10,r=0;y<57;y+=8,r++)for(let i=0;i<64;i++){if(y<top(i)+4)continue;R(x,'#55534f',i,y,1,1);if((i+r*7)%15===0)R(x,'#55534f',i,y-7,1,7);else if(hsh(i,y+v)<.05)R(x,'#8a8882',i,y-4,3,2)}
  for(let r=0;r<3;r++){let a=6+r*22+rnd()*8;for(let y=top(a|0)-2;y<58;y++){a+=Math.sin(y*.16+r*2)*.7;R(x,O,a-1,y,5,1);R(x,'#4d3b2f',a,y,3,1);R(x,'#6b533e',a,y,1,1)}}
  for(let i=0;i<26;i++){const a=rnd()*60|0;R(x,i%2?'#4d6b3c':'#3b5733',a,top(a)+rnd()*9,5,2)}return c}
function column(v){const h=v?34:64,[c,x]=mk(26,h);R(x,O,4,v?4:6,18,h-6);R(x,'#7f7d79',5,v?5:6,16,h-7);R(x,'#a9a7a0',5,v?5:6,4,h-7);R(x,'#5f5d59',17,v?5:6,3,h-7);for(let y=14;y<h-6;y+=11)R(x,'#5f5d59',5,y,16,1);
  if(!v){R(x,O,1,0,24,8);R(x,'#a9a7a0',2,1,22,5)}else{R(x,O,4,3,7,2);R(x,'#a9a7a0',10,6,5,3)}R(x,O,1,h-7,24,7);R(x,'#8f8d88',2,h-6,22,5);for(let i=0;i<h-12;i++)R(x,'#4d6b3c',8+Math.round(Math.sin(i*.2)*4),6+i,3,1);return c}
/* the Great Stump: what is left of the widest tree, rings and all */
function rings_(){const[c,x]=mk(150,84);seed=77;disc(x,O,75,50,74,33);for(let i=-72;i<=72;i++){const e=Math.sqrt(1-(i/73)**2),y=32+e*22;R(x,'#40322a',75+i,32,1,Math.max(1,y-32+27*e));if(vn(i*.4,3)>.5)R(x,'#534136',75+i,34,1,Math.max(1,y-32+22*e));if(vn(i*.35,9)>.66)R(x,'#2c231f',75+i,34,1,Math.max(1,y-34+24*e))}
  disc(x,O,75,30,73,28);for(let r=70,k=0;r>4;r-=6,k++)disc(x,k%2?'#8a6a4a':'#a5805a',75-k*.6,30,r,Math.round(r*.37));R(x,'#5b4636',74,30,60,1);R(x,'#5b4636',40,22,30,1);for(let i=0;i<40;i++){const a=rnd()*TAU,q=.82+rnd()*.16;R(x,i%2?'#4d6b3c':'#5f8450',75+Math.cos(a)*68*q,30+Math.sin(a)*25*q,6,2)}
  for(const[a,b]of[[28,58],[104,62],[122,52]]){disc(x,O,a,b,7,3);disc(x,'#c98f5a',a,b-1,6,2)}return c}
/* stone watchers on both sides of the pass: heads bowed, hands on a long blade */
function watcher(flip){const[c,x]=mk(40,92);const B=(col,a,b,w,h)=>R(x,col,flip?40-a-w:a,b,w,h);B(O,3,78,34,14);B('#77787a',4,79,32,12);B('#95969a',4,79,32,2);B(O,7,24,26,55);B('#6b6c72',8,25,24,53);B('#8c8d94',8,25,7,53);B('#55565c',26,25,6,53);for(const a of[13,18,23])B('#55565c',a,46,1,32);
  B(O,5,22,30,12);B('#8c8d94',6,23,28,9);B(O,11,3,18,21);B('#7d7e86',12,4,16,19);B('#9d9ea4',12,4,5,19);B(O,15,14,11,7);B('#26232c',16,15,9,5);B(O,18,34,5,46);B('#a9aab0',19,35,3,42);B(O,13,34,15,5);B('#9d9ea4',14,35,13,3);
  for(let i=0;i<16;i++)B(i%2?'#4d6b3c':'#3b5733',5+hsh(i,11)*24,22+hsh(i,12)*54,5,2);return c}
/* the labyrinth: a stone front bigger than any house, with the forest growing through it */
function facade(){const w=300,h=196,[c,x]=mk(w,h),m=w/2;seed=5151;
  const block=(a,b,p,q,col)=>{R(x,O,a-1,b-1,p+2,q+1);R(x,col,a,b,p,q);for(let y=b+9,r=0;y<b+q;y+=10,r++){R(x,'#4d4c50',a,y,p,1);for(let i=(r%2)*9+6;i<p;i+=19)R(x,'#4d4c50',a+i,y-9,1,9)}for(let i=0;i<p*q/90;i++)R(x,rnd()<.5?'#7b7a7c':'#5c5b60',a+rnd()*(p-4),b+rnd()*(q-3),4,2);R(x,'#97969a',a,b,p,3);R(x,'#87868a',a,b,3,q)};
  block(14,86,60,h-86,'#6a696e');block(w-74,86,60,h-86,'#6a696e');block(66,44,w-132,h-44,'#737276');block(96,16,w-192,30,'#7d7c80');
  for(const a of[8,w-34]){block(a,60,26,h-60,'#7d7c80');R(x,O,a-4,54,34,8);R(x,'#97969a',a-3,55,32,5)}
  R(x,O,58,38,w-116,9);R(x,'#97969a',59,39,w-118,6);R(x,O,90,10,w-180,8);R(x,'#97969a',91,11,w-182,5);
  for(const a of[84,w-98]){R(x,O,a-1,60,16,h-60);R(x,'#8a898d',a,60,14,h-60);R(x,'#a9a8ac',a,60,4,h-60);R(x,O,a-4,54,22,8);R(x,'#a9a8ac',a-3,55,20,5)}
  disc(x,O,m,112,33,32);R(x,O,m-33,112,67,h-112);disc(x,'#97969a',m,112,31,30);R(x,'#97969a',m-31,112,63,h-112);disc(x,O,m,114,25,25);R(x,O,m-25,114,51,h-114);disc(x,'#3c3944',m,115,23,23);R(x,'#3c3944',m-23,115,47,h-115);
  R(x,O,m-1,92,3,h-92);for(let i=0;i<3;i++){R(x,'#2b2832',m-23,126+i*22,47,2);R(x,'#524e5c',m-23,128+i*22,47,1)}       // two shut leaves with a round mark across the gap
  disc(x,O,m,140,15,15);disc(x,'#77787a',m,140,13,13);disc(x,'#3c3944',m,140,9,9);for(let i=0;i<6;i++){const a=i*TAU/6;R(x,'#77787a',m+Math.cos(a)*6-1,140+Math.sin(a)*6-1,3,3)}R(x,'#4b8f9a',m-1,138,3,5);
  disc(x,O,m,32,9,9);disc(x,'#4b8f9a',m,32,6,6);disc(x,'#24444c',m,32,3,3);
  for(let r=0;r<15;r++){let a=r<8?14+r*17:m+30+(r-8)*17,y=r%3===0?8:36+rnd()*30,t=3+rnd()*5;const drift=rnd()*6;for(;y<h;y++){a+=Math.sin(y*.045+drift)*.9;if(Math.abs(a-m)<30&&y>84)break;if(a<4||a>w-8)break;R(x,O,a-t/2-1,y,t+2,1);R(x,'#40322a',a-t/2,y,t,1);R(x,'#66523f',a-t/2,y,Math.max(1,t*.3),1)}}
  for(let i=0;i<150;i++){const a=rnd()*(w-12),b=rnd()*(h-10);if(Math.abs(a-m+3)<34&&b>76)continue;const d=x.getImageData(a|0,b|0,1,1).data;if(d[3])R(x,['#3b5733','#4d6b3c','#2f4a30'][i%3],a,b,4+rnd()*7,2+rnd()*2)}
  for(let i=0;i<4;i++){R(x,O,m-40-i*5,h-12+i*3,81+i*10,4);R(x,i%2?'#97969a':'#a9a8ac',m-39-i*5,h-11+i*3,79+i*10,2)}return c}
function paintArt(){ART={trunk:[0,1,2].map(giant),crown:[0,1,2].map(crown),lit:lantern(1),dead:lantern(0),fern:[fern(0),fern(1)],shroom:shrooms(),boulder:boulder(),log:log(),face:sleeper(),slab:[slab(0),slab(1)],wall:[0,1,2].map(wall),column:[column(0),column(1)],watcher:[watcher(false),watcher(true)],facade:facade(),stump:rings_()}}

/* ---------- build: runs once, on the first visit ---------- */
const TREES=[];let MAPC=null;
const clearOf=(x,y,r)=>!STONES.some(o=>Math.hypot(o.x-x,o.y-y)<r)&&!LAMPS.some(o=>Math.hypot(o.x-x,o.y-y)<r*.8)&&!CHESTS.some(o=>Math.hypot(o.x-x,o.y-y)<r);
function build(){
  field();paintArt();
  /* giants stand in the closed ground, close to its edge, so the trunks are the walls you see */
  for(let j=0;j<H/4;j++)for(let i=-Math.floor(ADD/4.6);i<(W-ADD)/4.6;i++){const x=X0+(i+.2+hsh(i,j+50)*.6+(j%2)*.5)*4.6*T,y=(j+.2+hsh(i,j+90)*.6)*4*T,g_=read(G,x,y);
    if(x<XL+20||x>XL+W*T-20||mere((x-X0)/T,y/T)<1||g_<1.15||g_>5.4||ridge((x-X0)/T,y/T)>-1.6||Math.abs(x-DOOR.x)<158&&y<14.5*T||y>164*T&&Math.abs(x-px(60))<23*T)continue;       // none in front of the town: they would hide it
    TREES.push(tree(x,y,hsh(i,j)))}
  /* a few stand free inside the wider places: you walk around them */
  for(const[x,y]of[[92,148],[21,111],[101,99],[90,97],[109,109],[26,96],[19,89],[51,115],[59,43.5],[70.5,40],[25,30.5],[35,22],[94,29.5],[104,22],[-9,136],[-47,143],[69.5,79.5],[-10,92],[126,137],[166,119],[122,101],[165,144],[151,86],[-4,30],[-38,24],[128,26],[159,28]]){const p=at(x,y);if(read(G,p.x,p.y)<-1.2){TREES.push(tree(p.x,p.y,hsh(x|0,y|0)));solid(p.x-21,p.y-15,42,15)}}
  if(window.Hollows){const p=Hollows.trunk;TREES.push(tree(p.x,p.y,.5));solid(p.x-21,p.y-15,42,15)}      // the one that is not only a trunk, see hollows.js
  for(const t of TREES)put(GP,t.x,t.y,t);
  /* undergrowth: only for looks */
  for(let j=0;j<H;j+=2)for(let i=-ADD;i<W-ADD;i+=2){const x=px(i+hsh(i,j+7)*2),y=(j+hsh(i+7,j)*2)*T,e=read(G,x,y),k=hsh(i+3,j+11);if(e>1.3||e<-9||ridge((x-X0)/T,y/T)>-.6||mere((x-X0)/T,y/T)<.6||read(C,x,y)<1.3||!clearOf(x,y,26))continue;
    if(k<.3+(e>-1?.3:0))prop(ART.fern[k<.2?0:1],x,y+4);else if(k>.955)prop(ART.shroom,x,y,0,0,{glow:1})}
  for(const l of LAMPS)Object.assign(prop(l.lit?ART.lit:ART.dead,l.x,l.y,12,7),{lamp:l.lit});
  Camp.build(prop);
  for(const o of STONES)solid(o.x-8,o.y-7,16,7);
  prop(ART.log,px(97),91.5*T+6,134,24);prop(ART.face,px(18),103.6*T,50,14);prop(ART.boulder,px(99),144*T,36,12);prop(ART.boulder,px(30.5),75.3*T,36,12);prop(ART.boulder,px(107.5),109*T,36,12);prop(ART.boulder,px(PX-7.4),70.5*T,36,12);prop(ART.boulder,px(PX+8),70.4*T,36,12);
  for(let i=0;i<9;i++){const a=i*TAU/9+.35,p={x:px(56)+Math.cos(a)*84,y:112*T+Math.sin(a)*66};if(read(G,p.x,p.y)<-.4)prop(ART.slab[i%2],p.x,p.y,14,8)}
  prop(ART.watcher[0],px(PX-4.1),66.4*T,30,12);prop(ART.watcher[1],px(PX+4.1),66.4*T,30,12);prop(ART.watcher[0],px(PX-3.6),45.4*T,30,12);prop(ART.watcher[1],px(PX+3.6),45.4*T,30,12);
  /* the north: halls that the roots pulled down */
  const WALLS=[[24,20,0],[28,20,1],[32,20,0],[36,21,2],[23,31.5,2],[27,32.5,1],[36,31,2],[91,18.6,1],[95,18.2,0],[99,18.2,1],[103,18.8,2],[92,31,2],[104,30.5,1],[55.5,31,2],[72.5,31,2],[49,37.3,2],[78.5,38.8,2]];
  for(const[x,y,v]of WALLS)prop(ART.wall[v],px(x),y*T,62,12);
  for(const[x,y,v]of[[93,24,0],[98,22.6,1],[103,24.5,0],[94,28,1],[101.5,28.6,0],[26,26,0],[34,26.6,1],[59.5,27,0],[68.5,27,0],[59.5,22.6,1],[68.5,22.6,0]])prop(ART.column[v],px(x),y*T,20,9);
  prop(ART.facade,DOOR.x,DOOR.y,300,18,{big:1});
  /* landmarks of the outer woods and ruins, so every clearing looks like itself */
  prop(ART.stump,px(134),134*T+14,138,46,{big:1});prop(ART.face,px(-14.5),83.6*T,50,14);prop(ART.log,px(63.5),71.6*T,134,24);
  for(let r=0;r<2;r++)for(let i=0;i<5;i++)prop(ART.dead,px(-10+i*3.1+r*.8),(127.4+r*7.6)*T,12,7,{lamp:0});                                   // the Lantern Yard: where the dead lanterns were brought
  for(const[x,y]of[[-20,86.5],[-18.8,92.5],[-9.5,89.5],[-7.6,86.4],[-14,94.4]])prop(ART.slab[(x*2|0)&1],px(x),y*T,14,8);
  for(const[x,y,k]of[[154,109,0],[159.8,107.4,1],[165.5,115,0],[155.6,121,1]])prop(ART.watcher[k],px(x),y*T,30,12);
  for(const[x,y]of[[154,145],[164.8,150.5],[157.5,154],[162.6,142.5],[152.6,152],[168,146.5],[161,119],[-49.5,28.6],[-41.6,22.6],[-37,35.4],[150.4,84.6],[159.5,86.6]])prop(ART.boulder,px(x),y*T,36,12);
  for(let i=0;i<26;i++){const a=i*2.4,q=2.5+(i%7)*.95,x=px(128+Math.cos(a)*q),y=(98+Math.sin(a)*q*.8)*T;if(clearOf(x,y,24)&&read(G,x,y)<-.6)prop(ART.shroom,x,y,0,0,{glow:1})}
  for(let i=0;i<30;i++){const a=i*2.4,q=2+(i%8)*.9,x=px(-42+Math.cos(a)*q),y=(148+Math.sin(a)*q*.8)*T;if(clearOf(x,y,24)&&read(G,x,y)<-.6)prop(ART.fern[i%2],x,y)}
  for(const[x,y,v]of[[-17,19.4,1],[-13,18.8,0],[-9,18.8,0],[-5,19.4,2],[-18,31.6,2],[-3,32.6,1],[127,17,2],[131,15.4,1],[137,15.4,0],[128,29.4,1],[158,17.6,1],[162,17,0],[166,17.4,2],[159,31.4,2],[169,32,1]])prop(ART.wall[v],px(x),y*T,62,12);
  for(const[x,y,v]of[[-14,23,0],[-6,23,1],[-14,29,1],[-6,28.6,0],[129.5,20,0],[138.6,20.4,1],[129.6,25.4,1],[138.4,25,0],[160,22,1],[164,20.6,0],[168,22.4,1]])prop(ART.column[v],px(x),y*T,20,9);
  mapArt()}
const tree=(x,y,k)=>({img:ART.trunk[k*3|0],crown:ART.crown[k*9%3|0],x:Math.round(x),y:Math.round(y),tree:1,a:1,sway:k*9,over:read(G,x,y-138)<.6||read(G,x-50,y-120)<-.5||read(G,x+50,y-120)<-.5?.5:.95});      // over a path the leaves are thin

/* ---------- ground: painted in 128 px pieces when they first come into view, then kept ---------- */
const TILE=128,GROUND=new Map(),I0=Math.floor(-ADD*T/TILE),I1=Math.ceil((W-ADD)*T/TILE)-1;
const rgb=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)],PAL={};
for(const[k,l]of Object.entries({moss:['#2c4634','#345239','#3d5e3f','#476a46'],leaf:['#4a4433','#554d38','#3f4a35'],dirt:['#5b4e3c','#675944','#73644c'],deep:['#0f1c1a','#132320','#182b25'],edge:['#2f3a2a','#40392c'],top:['#4c4d57','#5d5f69','#70727b','#878991','#a3a5aa','#c9cccd'],gravel:['#575a57','#5f625e','#6a6c67'],face:['#2b2a35','#373642','#454450','#53525e'],stone:['#6d6f6b','#787a75','#83857f'],joint:['#4a4d49'],water:['#16303a','#1b3a44','#2a5560','#3f5340']}))PAL[k]=l.map(rgb);
function paint(ci,cj){
  const[c,x]=mk(TILE,TILE),im=x.createImageData(TILE,TILE),D=im.data,ox=X0+ci*TILE,oy=cj*TILE;
  for(let b=0;b<TILE;b++)for(let a=0;a<TILE;a++){const X=ox+a,Y=oy+b,tx=(X-X0)/T,ty=Y/T,g_=read(G,X,Y),gr=hsh(X>>1,Y>>1),n=vn(tx*.55,ty*.55);let col;const wet=tx<-25&&tx>-45&&ty>105&&ty<126?mere(tx,ty):9;
    if(wet<.25){const v=vn(tx*1.1+7,ty*3.2);col=PAL.water[wet>0?3:v>.7?2:v>.38?1:0]}
    else if(g_>0){const r=ridge(tx,ty);
      if(r>0){ // mountain: a dark face on its south side, lit ledges on top
        const f=rock(X,Y+34)?-1:34,open_=!shut(X,Y+34)||ridge(tx,ty+2.1)<=0;
        if(f>0&&open_){let d=0;while(d<34&&rock(X,Y+d))d+=4;const k=d/34,s=vn(tx*2.6,ty*.7+3);col=d>30?PAL.top[4]:PAL.face[clamp(Math.round(k*2.6+s*1.6-.6+(Math.abs(s-.5)<.05?-1:0)),0,3)]}
        else{const hgt=(x_,y_)=>Math.min(g_*.55,ridge(x_,y_)*.5)+vn(x_*.3,y_*.42)*2.4+vn(x_*.8,y_*1.2)*1.1,h=hgt(tx,ty),l=Math.floor(h),l2=Math.floor(hgt(tx,ty+.42));
          col=l2<l?PAL.face[clamp(l,1,3)]:PAL.top[clamp(l+(gr>.94?1:gr<.04?-1:0),0,5)];if(g_<.28&&ty<63.5)col=PAL.top[4]}}
      else{const v=vn(tx*1.7,ty*1.7);col=g_<.75?(Math.abs(v-.5)<.09?PAL.edge[1]:v>.5?PAL.edge[0]:PAL.deep[2]):g_<1.6?PAL.deep[Math.abs(v-.5)<.05?2:v>.45?1:0]:PAL.deep[v>.6?1:0]}}
    else{const c_=read(C,X,Y),wear=c_+(n-.5)*1.6+(gr-.5)*.5,north=clamp((46-ty)/3,0,1),pave=(ty<47?(n>.36||c_<1.7?1:0):ty<66&&c_<2.4?(vn(tx*.9,ty*.9)>.42?1:0):c_<1.15&&onRoad(tx,ty)&&vn(tx*.8+40,ty*.8)>.6?1:0);
      const m=vn(tx*.22+9,ty*.22)+(gr-.5)*.16;
      if(pave){const row=Y>>3,u=(X+(row%2)*7+16000)%15;col=(Y&7)===0||u===0?PAL.joint[0]:PAL.stone[hsh(Math.floor((X+(row%2)*7)/15),row)*3|0];if(vn(tx*1.4,ty*1.4+30)>.68)col=PAL.moss[gr*4|0]}
      else if(ty>45.5&&ty<65)col=PAL.gravel[gr<.4?0:gr<.85?1:2];
      else if(wear<1.05)col=PAL.dirt[gr<.25?0:gr<.8?1:2];else if(m>.62&&!north)col=PAL.leaf[gr*3|0];else col=PAL.moss[clamp(Math.round(m*3+(gr-.5)*1.2),0,3)];
      if(g_>-.32&&!(ty>45.5&&ty<65))col=PAL.edge[gr<.5?0:1]}
    const o=(b*TILE+a)*4;D[o]=col[0];D[o+1]=col[1];D[o+2]=col[2];D[o+3]=255}
  x.putImageData(im,0,0);
  /* the wide shade of the crowns, roots crossing the paths, and small litter */
  x.save();x.translate(-ox,-oy);
  for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++)for(const t of GP.get(key(Math.floor((X0+i*TILE+64)/GRID),j))||[]){if(!t.tree)continue;
    x.globalAlpha=.2;disc(x,'#04100f',t.x+8,t.y-2,86,46);x.globalAlpha=.28;disc(x,'#04100f',t.x+4,t.y-3,58,24);x.globalAlpha=1;
    for(let r=0;r<5;r++){let a=t.x+(r-2)*18,b=t.y-4+Math.abs(r-2)*-2,dir=(r-2)*.32+(hsh(t.x,r)-.5)*.5;const len=26+hsh(t.y,r)*34;for(let k=0;k<len;k++){const w=Math.max(1,Math.round(4-k/len*4));if(!rock(a,b)){R(x,'#241c1a',a,b+w-1,w,2);R(x,k%7<5?'#4f3f33':'#66523f',a,b,w,Math.max(1,w-1))}a+=Math.sin(dir+Math.sin(k*.2+r)*.5)*1.1;b+=Math.max(.15,Math.cos(dir)*.75)}}}
  for(let i=0;i<34;i++){const a=ox+hsh(ci*50+i,cj)*TILE,b=oy+hsh(ci,cj*50+i)*TILE;if(shut(a,b)||b/T>46&&b/T<65)continue;const k=hsh(i,ci+cj*9);R(x,k<.4?'#5a7f4c':k<.6?'#8a6b42':k<.75?'#a07a48':'#2a4032',a,b,k<.4?1:2,k<.4?3:1);if(k<.2)R(x,'#6f9458',a+2,b+1,1,2)}
  x.restore();return c}
const onRoad=(x,y)=>SEG_ROAD.some(([a,b,p,q])=>segDist(x,y,[a,b],[p,q])<1.6);
function ground(){if(!G)build();const cx=Math.round(cam.x),cy=Math.round(cam.y);
  for(let j=Math.max(0,Math.floor((cy-4)/TILE));j<=Math.min(Math.ceil(H*T/TILE)-1,Math.floor((cy+VH+4)/TILE));j++)for(let i=Math.max(I0,Math.floor((cx-4-X0)/TILE));i<=Math.min(I1,Math.floor((cx+VW+4-X0)/TILE));i++){
    const k=key(i,j);let c=GROUND.get(k);if(!c)GROUND.set(k,c=paint(i,j));g.drawImage(c,X0+i*TILE,j*TILE)}}
/* paint the pieces just outside the view ahead of time, one per frame, so walking never stutters */
function ahead(){if(!G)return;const cx=Math.floor((P.x-X0)/TILE),cy=Math.floor(P.y/TILE);let best=null,bd=1e9;
  for(let j=Math.max(0,cy-4);j<=Math.min(Math.ceil(H*T/TILE)-1,cy+4);j++)for(let i=Math.max(I0,cx-6);i<=Math.min(I1,cx+6);i++)if(!GROUND.has(key(i,j))){const d=(i-cx)**2+(j-cy)**2*1.8;if(d<bd){bd=d;best=[i,j]}}
  if(best)GROUND.set(key(...best),paint(...best))}

/* ---------- enemies ---------- */
Object.assign(f2.E,{
  lynx:{name:'MIST LYNX',many:'MIST LYNXES',hp:620,dmg:32,speed:72,r:8,xp:105,col:[16,26],sight:92,drop:['mistpelt',.6],brain:lynx},
  moth:{name:'LAMP MOTH',many:'LAMP MOTHS',hp:480,dmg:26,speed:38,r:8,xp:110,col:[18,28],sight:108,drop:['lampsilk',.5],brain:moth},
  stump:{name:'ROOTBACK',many:'ROOTBACKS',hp:1250,dmg:42,speed:27,r:12,xp:175,col:[30,44],sight:76,drop:['elderbark',.5],heavy:true,brain:stump},
  sentry:{name:'HOLLOW SENTRY',many:'HOLLOW SENTRIES',hp:1100,dmg:40,speed:34,r:10,xp:180,col:[32,48],sight:88,drop:['hushsilver',1],heavy:true,brain:sentry}});
const later=(e,t,fn)=>(e.queue||(e.queue=[])).push({t,fn}),toP=e=>Math.atan2(P.y-e.y,P.x-e.x);
function lane(e,len,w,tell,dmg,move_){const a=toP(e);e.face=Math.cos(a)>0?'r':'l';Attacks.add({owner:e,style:'beam',kind:'lane',x:e.x,y:e.y,ang:a,len,w,tell,dmg});
  if(move_)later(e,tell,()=>{e.motion={vx:Math.cos(a)*(len-14)/.16,vy:Math.sin(a)*(len-14)/.16,t:.16};beep(140,.15,'sawtooth',.04,90)})}
/* circles you just out of sight, then one long leap, or two short ones in a row */
function lynx(e,dt,k){const{d,C,aim,walk,busy}=k;
  if(e.t<=0&&d<112){e.step_=(e.step_||0)+1;const reach=clamp(d+34,56,124);if(e.step_%3){lane(e,reach,18,.5,C.dmg,true);busy(.85)}else{lane(e,reach,18,.45,Math.round(C.dmg*.8),true);later(e,.72,()=>lane(e,clamp(Math.hypot(P.x-e.x,P.y-e.y)+30,50,110),18,.4,Math.round(C.dmg*.8),true));busy(1.5)}}
  else if(d>78)walk(e.cx*C.speed,e.cy*C.speed);else{e.turn=e.turn||(Math.random()<.5?1:-1);const b=d<52?.7:0;walk((-e.cy*e.turn-e.cx*b)*C.speed*.8,(e.cx*e.turn-e.cy*b)*C.speed*.8)}}
/* keeps its distance: three single shots in a steady beat, then a patch of burning dust */
function moth(e,dt,k){const{d,C,walk,busy}=k;e.anim+=dt*6;
  if(d<66)walk(-e.cx*C.speed,-e.cy*C.speed);else if(d>128)walk(e.cx*C.speed,e.cy*C.speed);else walk(-e.cy*C.speed*.5,e.cx*C.speed*.5);
  if(e.t<=0&&d<170){e.step_=(e.step_||0)+1;if(e.step_%2){for(let i=0;i<3;i++)later(e,.55+i*.32,()=>{f2.shoot(e,toP(e),C.dmg,118);beep(620-i*60,.1,'triangle',.04,-200)});busy(1.95)}
    else{const a=toP(e);for(let i=-1;i<=1;i++)Attacks.add({owner:e,style:'fire',x:P.x-Math.sin(a)*i*34,y:P.y+Math.cos(a)*i*34,r:17,delay:Math.abs(i)*.18,tell:.8,linger:1.4,dmg:C.dmg});busy(1.6)}}}
/* slow and heavy: left, right, then a root driven along the ground */
function stump(e,dt,k){const{d,C,walk,busy}=k;
  if(d<54&&e.t<=0){const a=toP(e),z=o=>Attacks.add({owner:e,style:'rock',kind:'cone',x:e.x,y:e.y,half:.8,r:54,...o});z({ang:a-.4,tell:.6,dmg:Math.round(C.dmg*.6)});z({ang:a+.4,delay:.55,tell:.45,dmg:Math.round(C.dmg*.6)});later(e,1.05,()=>Attacks.add({owner:e,style:'spikes',kind:'lane',x:e.x,y:e.y,ang:toP(e),len:112,w:22,tell:.6,dmg:C.dmg}));busy(2.4)}
  else if(!answer(e,dt,k)&&d>26)walk(e.cx*C.speed,e.cy*C.speed)}
/* a spear drill: thrust, thrust, wide sweep, then it stands still */
function sentry(e,dt,k){const{d,C,walk,busy}=k;
  if(d<78&&e.t<=0){lane(e,84,16,.5,Math.round(C.dmg*.75));later(e,.62,()=>lane(e,92,16,.38,Math.round(C.dmg*.75)));later(e,1.15,()=>Attacks.add({owner:e,style:'beam',kind:'cone',x:e.x,y:e.y,ang:toP(e),half:1.15,r:62,tell:.55,dmg:C.dmg}));busy(2.7)}
  else if(!answer(e,dt,k)&&d>30)walk(e.cx*C.speed,e.cy*C.speed)}
/* slow foes answer arrows and orbs with a thrown rock, like the golems do */
function answer(e,dt,k){if(!(e.shot>0&&k.d>70&&e.t<=0)||(e.lob=(e.lob??.6)-dt)>0)return false;e.lob=2.2;Attacks.add({owner:e,style:'rock',x:P.x,y:P.y,r:22,tell:.85,dmg:Math.round(k.C.dmg*.65)});k.busy(.9);return true}

f2.BOSSES.warden={name:'MOSSJAW, WARDEN OF THE PASS',short:'MOSSJAW',hp:9000,r:20,speed:42,contact:26,col:800,xp:1900,pool:['charge','slam','cleave']};
f2.ATK.warden={charge:{tell:.75,time:.55,speed:250,dmg:52},slam:{tell:.9,r:66,dmg:54},cleave:{tell:.7,r:78,half:1.05,dmg:50}};
/* camps of the outer land: [place, kinds, chest they guard]. One group to a clearing */
const PACKS=[['yard',['lynx','moth','lynx']],['fern',['stump','lynx','lynx'],'h7'],['burrow',['stump','stump','moth']],['lean',['lynx','lynx','moth']],['stump',['lynx','lynx','stump']],['watch',['stump','moth','lynx'],'h11'],
  ['glow',['moth','moth','stump']],['field',['stump','lynx','lynx']],['foot',['lynx','moth','lynx']],['cloister',['sentry','sentry','moth'],'h13'],['cut',['sentry','stump','sentry']],['garden',['moth','moth','sentry']],['spire',['sentry','sentry','lynx'],'h15']];
/* single foes on the paths out there */
const LONE=[['lynx',8,147],['moth',-18,139],['stump',-49,132],['moth',-34,124],['lynx',-47,102],['moth',114,141],['lynx',118,106],['stump',171,132],['lynx',130,157],['moth',168,97],['sentry',10,30],['sentry',-18,11],['lynx',14,10],['sentry',150,14],['moth',148,10],['sentry',112,38],['stump',150,34]];
/* room to fight (the user's rule, see populate in floor2.js): SPACE px between two groups, OWN around a strong foe */
const SPACE=265,OWN=320;
/* where the ordinary foes stand: [kind, x, y]. Kept off the camp, the ring and the forks themselves */
const SPAWNS=[['lynx',59,147.5],['lynx',49,139.5],['moth',40,136],['stump',32,131],['lynx',26,123],['moth',21,113],['lynx',43,125],['moth',72,151],['stump',84,152],['lynx',94,146],
  ['lynx',74,137.5],['moth',84,128],['lynx',92,127],['stump',98,124],['lynx',80,118],['moth',87,111],['stump',92,101],['lynx',98,98],['moth',90,91.5],['lynx',77,88],
  ['moth',46,109],['lynx',39,106],['stump',30,99],['lynx',51,103],['moth',52,94],['lynx',44,94],['stump',38,87],['moth',33,80],['lynx',61,88.5],
  ['sentry',50,35.5],['sentry',29,28],['moth',33,24],['sentry',26,23.5],['stump',80,36],['sentry',95,26],['lynx',101,26],['sentry',64,27],['moth',46,16.5]];
const ELITES={greyveil:{type:'lynx',x:105,y:112,name:'GREYVEIL',hp:3500,dmg:40,speed:78,xp:900},duskwing:{type:'moth',x:23,y:91,name:'DUSKWING',hp:3100,dmg:36,speed:44,xp:900}};
const foe=(type,x,y,o)=>Object.assign(f2.make(type,px(x),y*T),{f3:true,look:type},o);
function elite(id){const D=ELITES[id],e=foe(D.type,D.x,D.y);e.C={...f2.E[D.type],name:D.name,hp:D.hp,dmg:D.dmg,speed:D.speed,xp:D.xp,sight:150,col:[90,130]};e.hp=e.max=tough(D.hp,3);e.r=11;e.elite=e.look=id;
  e.fell=()=>{S.elites.push(id);coins+=350;inv.briarsteel=(inv.briarsteel||0)+3;inv.elderbark=(inv.elderbark||0)+3;inv.potion+=2;const m=id==='greyveil'?'mistpelt':'lampsilk';inv[m]=(inv[m]||0)+4;num(P.x,P.y-42,'+350 MARKS','#ffd45e');num(P.x,P.y+8,'+3 BRIARSTEEL, +3 ELDERBARK','#fff3d6');num(P.x,P.y+18,'+4 '+ITEMS[m].name,'#fff3d6');say(D.name+' FALLS');sfx.up()};return e}
function warden(){const e=f2.boss('warden',HOME.x,HOME.y);return Object.assign(e,{f3:true,look:'warden',here:()=>Math.hypot(P.x-HOME.x,(P.y-HOME.y-2*T)*1.1)<(e.aggro?196:158),
  fell(){S.boss=true;inv.potion+=3;inv.hushsilver=(inv.hushsilver||0)+8;num(P.x,P.y+18,'+8 HUSHSILVER','#fff3d6');gate=0;fallen=1.5;num(P.x,P.y+8,"+ WARDEN'S CLAW",'#ff9b54');say('THE PASS IS OPEN')}})}
for(const id in ELITES)f2.born[id]={at:'f3',make:()=>Object.assign(elite(id),{pack:id}),had:()=>S.elites.includes(id)};
f2.born['boss:warden']={at:'f3',make:()=>Object.assign(warden(),{pack:'warden'}),had:()=>S.boss};
/* floor2 calls this on every teleport: fill the floor when you come in, empty it when you leave */
function arrive(){f2.state.enemies=f2.state.enemies.filter(e=>!e.f3);fallen=0;gate=1;if(!outdoors())return;if(!G)build();thick=-1;
  f2.state.enemies.push(...crew())}
/* what comes first keeps its place: Mossjaw and the two strong foes, whose ground stays empty when they are gone, then the camps, then single foes where there is room */
function crew(){const list=[],taken=[],free=(l,r=SPACE)=>l.every(e=>taken.every(q=>Math.hypot(q.x-e.x,q.y-e.y)>=Math.max(r,q.r))&&!STONES.some(o=>Math.hypot(o.x-e.x,o.y-e.y)<130)),add=(id,l)=>{for(const e of l){e.pack=id;taken.push({x:e.x,y:e.y,r:SPACE});list.push(e)}};
  taken.push({x:HOME.x,y:HOME.y,r:OWN});for(const id in ELITES){const D=ELITES[id];taken.push({x:px(D.x),y:D.y*T,r:OWN});if(!S.elites.includes(id))list.push(Object.assign(elite(id),{pack:id}))}
  for(const[id,kinds,chest]of PACKS){if(chest&&S_taken(chest))continue;const p=place(id),l=[];for(let i=0;i<kinds.length;i++)for(let k=0;k<24;k++){const a=.7+i*TAU/kinds.length+k*.37,q=(p.r*.52+k%3*.9)*T,x=px(p.x)+Math.cos(a)*q,y=p.y*T+Math.sin(a)*q*.8;
      if(blocked_(x,y,12)||l.some(o=>Math.hypot(o.x-x,o.y-y)<56))continue;l.push(foe(kinds[i],(x-X0)/T,y/T,chest?{group:chest}:{}));break}add(id,l)}
  [...LONE,...SPAWNS].forEach(([t,x,y],n)=>{const e=foe(t,x,y);if(Errands.keep(e.x,e.y)&&free([e]))add('one'+n,[e])});
  if(!S.boss)list.push(Object.assign(warden(),{pack:'warden'}));return list}
const S_taken=id=>f2.taken(CHESTS.find(c=>c.id===id));

/* ---------- travel and things to use ---------- */
const enter=()=>{f2.place(px(60),160*T,'up');f2.state.area=name_();banner={s:'FLOOR 3: THE HUSHWOOD',t:-1,small:true,col:'#a8e6ff'};save()};
const wake=()=>{if(!f2.state.on)f2.enter();f2.place(STONES[0].x,STONES[0].y+16,'down')};
const warp=o=>{if(o.id==='first')return Returns.down();menu=null;if(o.id==='landing')return f2.fade(Floor4.wake);if(o.id==='yard')return f2.fade(Floor5.wake);if(o.id==='root')return f2.fade(Floor6.wake);f2.fade(()=>o.id==='village'?f2.goto(o.x,o.y):f2.place(o.x,o.y+16,'down'))};
let gate=1,fallen=0,thick=-1,area='',wait=0;
function spot(){
  const c_=Errands.spot()||Camp.spot();if(c_)return c_;
  if(near({x:STAIRS.x,y:STAIRS.y-6},26))return{o:STAIRS,dy:54,s:'FLOOR 2',fn:()=>f2.fade(f2.toThrone)};
  const o=STONES.find(o=>near(o,24));if(o)return{o,dy:52,s:awake(o)?'WAYSTONE':'WAKE THE STONE',fn(){P.state='idle';if(awake(o)){openMenu('f3way');return}S.stones.push(o.id);sfx.up();sparks(o.x,o.y-30,30,['#7fe3f0','#fff'],90);say('WAYSTONE AWAKE: '+o.name,'#a8e6ff');save()}};
  if(Math.hypot(P.x-DOOR.x,P.y-DOOR.y-10)<30)return{o:DOOR,dy:-8,s:'ENTER',fn(){P.state='idle';if(S.seen.includes('door')){f2.fade(Labyrinth.enter);return}S.seen.push('door');save();
    Scenes.play([{say:[null,'Two leaves of stone, taller than any house. No handle, and no keyhole.']},{say:[null,'Cold air comes through the gap. Something down there breathes in, and does not breathe out.']},{say:[null,'Before you can touch it, the stone swings open.']}],()=>f2.fade(Labyrinth.enter))}};
  const c=CHESTS.find(c=>!f2.taken(c)&&near(c,22));if(c)return{o:c,dy:36,s:'OPEN',fn:()=>f2.openChest(c)};
  const n=NODES.find(n=>n.cd<=0&&near(n,20));if(n)return{o:n,dy:28,s:'GATHER',fn:()=>f2.gather(n)};
  return null}

/* ---------- goals: a place to reach, never a chest ---------- */
const quests=()=>window.Hollows?.inside()?Hollows.quests():[...main(),...Errands.quests(),...window.Hollows?.outer(3)||[]];
function main(){const s=S.boss;if(s&&S.seen.includes('door')&&S.seen.includes('court')||Labyrinth.inside()||Labyrinth.state.boss&&window.Floor4?.known)return Labyrinth.quests();return[s?{id:'f3:door',name:'THE LABYRINTH DOOR',note:'SOMEWHERE IN THE RUINS - NO ARROW',row:'FIND THE DOOR',still:true,to:()=>null}
  :{id:'f3:pass',name:'THE GREYSPINE PASS',note:near(HOME,260)?'DEFEAT MOSSJAW':'A WAY THROUGH THE MOUNTAIN - NO ARROW',row:'FIND THE PASS',still:true,to:()=>near(HOME,260)?HOME:null}]}
const rows=()=>quests().filter(q=>!q.still||q.id==='f3:pass'||q.id==='f3:door').map(q=>[q.row||'FIND THE PASS','',false,q.id]);

/* ---------- hooks ---------- */
const base={update,interact,drawMenu};
interact=function(){if(!outdoors()||dialog)return base.interact();if(P.dead||f2.state.fade)return;const s=spot();if(s)s.fn()};
const hint=(id,s)=>{if(S.seen.includes(id)||banner)return;S.seen.push(id);banner={s,t:-1.6,small:true,col:'#a8e6ff'}};
const calm=()=>!dialog&&!menu&&!f2.state.fade&&!P.dead;
update=function(dt){
  base.update(dt);if(!outdoors())return;ahead();
  const want=density(P.x,P.y);thick=thick<0?want:thick+clamp(want-thick,-dt*.45,dt*.45);
  if(!calm())return;explore();
  /* scenes: always saved first, and never during a fade */
  if(!S.seen.includes('arrival')){S.seen.push('arrival');save();P.state='idle';const h=[P.x,P.y-8];Scenes.play([{wait:.4},{pan:[px(56),146*T],t:2.2},{say:[null,'The third floor. Trees so old that the fog has never left them.']},{say:[null,'Someone once hung lanterns along the road. A few of them still burn blue.']},{pan:h,t:1.5}]);return}
  if(!S.boss&&!S.seen.includes('warden')&&near({x:HOME.x,y:HOME.y+2*T},190)&&P.y>78*T){S.seen.push('warden');save();P.state='idle';const h=[P.x,P.y-8];Scenes.play([{wait:.2},{pan:[px(PX),60*T],t:2},{say:[null,'A cut through the mountain, one cart wide. Roots have grown shut across it.']},{pan:[HOME.x,HOME.y-10],t:1.1},{say:[null,'And in front of the roots, a hill of moss opens its eyes.']},{pan:h,t:1}]);return}
  if(fallen>0&&(fallen-=dt)<=0){P.state='idle';const h=[P.x,P.y-8],y=GATE_Y*T;Scenes.play([{wait:.2},{pan:[px(PX),y-20],t:1.4},{run(){gate=1;shake=8;beep(70,.7,'square',.07,-25);for(let i=0;i<6;i++)dust(px(PX-4+i*1.6),y,8,'#6b533e')}},{wait:.9},{say:[null,'The roots let go of the stone. Cold, clear air comes down from the north.']},{pan:h,t:1.2}]);return}
  if(!S.seen.includes('court')&&from(court,(P.x-X0)/T,P.y/T)<court.r+1){S.seen.push('court');mapArt();save()}
  if(P.y>150*T)hint('town','LANTERN CAMP HAS A FORGE AND A SHOP');
  if(P.y<150*T&&P.y>100*T)hint('lamps','BLUE LANTERNS MARK THE OLD ROAD');
  const p=here();if(p&&p.id!=='camp'&&!S.stones.includes(p.id)&&STONES.some(o=>o.id===p.id))hint('stone_'+p.id,'A SLEEPING WAYSTONE IS NEAR')};

/* ---------- names and safe places ---------- */
const here=()=>PLACES.find(p=>from(p,(P.x-X0)/T,P.y/T)<p.r+1.5);
const name_=()=>{const p=here();if(p&&!(p.id==='boss'&&!S.seen.includes('warden')))return p.name;const y=P.y/T;return y>66?'THE HUSHWOOD':y>45?'GREYSPINE PASS':'THE OLD THRESHOLD'};
const SAFE=[[60,158,8.5,'LANTERN CAMP'],[48,160.4,8,'LANTERN CAMP'],[72,160.4,8,'LANTERN CAMP'],[56,111,5.2,'THE STILL RING'],[60.5,38,4.6,'THE OLD THRESHOLD'],[-26.5,112.6,4,'THE DARK MERE'],[153,119,4,'THE FALLEN WATCHERS']].map(([x,y,r,name])=>({x:px(x),y:y*T,r:r*T,name}));
const safe=(x,y)=>SAFE.find(s=>Math.hypot(x-s.x,y-s.y)<s.r)||window.Errands?.safe(x,y)||undefined;
const landmarks=()=>Labyrinth.inside()?[Labyrinth.landmark]:STONES.filter(awake).map(o=>({x:Math.round(o.x),y:Math.round(o.y+16),name:o.name==='THE OLD THRESHOLD'?'OLD THRESHOLD':o.name==='THE STILL RING'?'STILL RING':o.name}));
function camAt(x,y){return[clamp(x-VW/2,XL,XL+W*T-VW),clamp(y-VH/2,0,H*T-VH)]}

/* ---------- drawing: everything is looked up by the camera, nothing else is touched ---------- */
let crowns=[],lights=[],glows=[];
function scene(list){
  if(!G)build();const cx=cam.x,cy=cam.y;crowns=[];lights=[];glows=[];
  const hides=(o,x,y,w,h)=>o.y<y&&o.y>y-h&&Math.abs(o.x-x)<w,foes=f2.state.enemies.filter(e=>!e.dead&&!e.prop&&e.aggro);
  const warn=[];for(const z of Attacks.zones){if(z.kind==='lane')for(let d=20;d<z.len;d+=36)warn.push({x:z.x+Math.cos(z.ang)*d,y:z.y+Math.sin(z.ang)*d});else warn.push({x:z.x,y:z.y+.1})}
  for(let i=Math.floor((cx-160)/GRID);i<=Math.floor((cx+VW+160)/GRID);i++)for(let j=Math.floor((cy-32)/GRID);j<=Math.floor((cy+VH+260)/GRID);j++)for(const p of GP.get(key(i,j))||[]){
    const w=p.img.width,h=p.img.height;
    if(p.tree&&p.x>cx-130&&p.x<cx+VW+130)crowns.push(p);
    if(p.x+w/2<cx||p.x-w/2>cx+VW||p.y<cy||p.y-h>cy+VH)continue;
    if(p.lamp){lights.push([p.x,p.y-19,62]);glows.push(p)}else if(p.glow)lights.push([p.x,p.y-6,20]);
    list.push({y:p.y,d(){if(h>40&&!p.big)g.globalAlpha=hides(P,p.x,p.y,w*.34+10,h)||foes.some(e=>hides(e,p.x,p.y,w*.34+4,h))||warn.some(e=>hides(e,p.x,p.y,w*.34+8,h))?.3:1;g.drawImage(p.img,Math.round(p.x-w/2),p.y-h+(p.tree?6:1));g.globalAlpha=1;
      if(p.lamp){const k=Math.sin(time*7+p.x)*.8;g.globalAlpha=.3;disc(g,'#5ad0ff',p.x,p.y-20,9,8);g.globalAlpha=1;disc(g,'#6fd6ff',p.x,p.y-20,2,3);R(g,'#eaffff',p.x-1,p.y-21+k,2,2)}}})}
  const see=(x,y,m=70)=>x>cx-m&&x<cx+VW+m&&y>cy-m&&y<cy+VH+m;
  for(const o of STONES)if(see(o.x,o.y)){const on=awake(o);if(on)lights.push([o.x,o.y-24,70]);list.push({y:o.y,d(){shadow(o.x,o.y,10,3);g.drawImage(WAY,Math.round(o.x-WAY.width/2),Math.round(o.y-WAY.height+1));if(on){g.globalAlpha=.25+Math.sin(time*2.5)*.1;disc(g,'#7fe3f0',o.x,o.y-33,9,9);g.globalAlpha=1}else ctext('ASLEEP',o.x,o.y-48,'#c3beba')}})}
  for(const c of CHESTS){const open=f2.taken(c);if(see(c.x,c.y)&&(open||!c.hidden||near(c,60)))list.push({y:c.y,d:()=>f2.chestArt(c,open)})}
  for(const n of NODES)if(n.cd<=0&&see(n.x,n.y)){lights.push([n.x,n.y-6,34]);list.push({y:n.y,d:()=>f2.nodeArt(n)})}
  if(see(STAIRS.x,STAIRS.y)){lights.push([STAIRS.x,STAIRS.y-16,60]);list.push({y:STAIRS.y,d:()=>arch(STAIRS.x,STAIRS.y,true,'#a5e27a')})}
  Camp.scene(list,lights,glows,see);Errands.scene(list,lights,glows,see);
  const F_=Camp.fire;if(see(F_.x,F_.y)){lights.push([F_.x,F_.y-6,116]);list.push({y:F_.y,d(){const w=Math.sin(time*9)*1.5;shadow(F_.x,F_.y,11,4);R(g,O,F_.x-9,F_.y-5,19,6);R(g,'#77727f',F_.x-8,F_.y-4,17,4);R(g,'#6b4a35',F_.x-6,F_.y-6,13,3);disc(g,'#ff7a3a',F_.x,F_.y-11,5,6+w|0);disc(g,'#ffd45e',F_.x,F_.y-9,3,4)}})}
  if((S.boss?gate===0:!lent('pass'))&&see(px(PX),GATE_Y*T,110))list.push({y:GATE_Y*T,d:barrier});
  if(see(DOOR.x,DOOR.y,190)){for(const s of[-1,1]){const x=DOOR.x+s*52,y=DOOR.y+20;lights.push([x,y-22,58]);list.push({y,d(){shadow(x,y,8,3);R(g,O,x-7,y-13,15,13);R(g,'#77787a',x-6,y-12,13,11);R(g,O,x-9,y-17,19,5);R(g,'#97969a',x-8,y-16,17,3);const w=Math.sin(time*8+s)*1.6;disc(g,'#3fa9cf',x,y-22,5,6+w|0);disc(g,'#c8f6ff',x,y-20,2,3)}})}}
  }
/* the roots that close the pass until its warden falls */
function barrier(){const y=GATE_Y*T,x0=px(PX-3.8);for(let r=0;r<9;r++){const x=x0+r*15,h=40+hsh(r,2)*18;for(let i=0;i<h;i+=2){const a=x+Math.sin(i*.12+r*1.7)*7,w=8-i/h*4;R(g,O,a-w/2-1,y-i-2,w+2,3)}for(let i=0;i<h;i+=2){const a=x+Math.sin(i*.12+r*1.7)*7,w=8-i/h*4;R(g,'#4d3b2f',a-w/2,y-i-2,w,2);R(g,'#6b533e',a-w/2,y-i-2,2,2)}}
  for(let r=0;r<3;r++)for(let i=0;i<124;i+=2){const b=y-10-r*13+Math.sin(i*.07+r*2)*6;R(g,O,x0+i,b-3,2,7);R(g,'#5b4636',x0+i,b-2,2,4);R(g,'#7a604a',x0+i,b-2,2,1)}
  for(let i=0;i<14;i++)R(g,i%2?'#4d6b3c':'#5f8450',x0+hsh(i,6)*118,y-8-hsh(i,8)*36,5,2)}

/* ---------- fog: one flat veil and two drifting layers on a small canvas, with holes for everything that matters ---------- */
let FOGT=null,FG=null,FX=null;
function fogArt(){const n=256,[c,x]=mk(n,n),im=x.createImageData(n,n),per=(X,Y,s)=>{const i=Math.floor(X/s),j=Math.floor(Y/s),m=n/s,a=X/s-i,b=Y/s-j,u=a*a*(3-2*a),v=b*b*(3-2*b),q=(p,r)=>hsh((p%m)+s*3,(r%m)+s*7);return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)};
  for(let b=0;b<n;b+=2)for(let a=0;a<n;a+=2){const v=per(a,b,64)*.55+per(a,b*2%n,32)*.28+per(a,b,16)*.17,k=clamp((v-.36)*3.1,0,1),q=Math.round(k*5)/5;for(const[p,r]of[[0,0],[1,0],[0,1],[1,1]]){const o=((b+r)*n+a+p)*4;im.data[o]=198;im.data[o+1]=214;im.data[o+2]=212;im.data[o+3]=q*190|0}}
  x.putImageData(im,0,0);return c}
function density(x,y){const tx=(x-X0)/T,ty=y/T;let v=ty>84?1:ty>66?mix(.45,1,(ty-66)/18):ty>46?mix(.1,.4,(ty-46)/20):.16;for(const p of PLACES){const d=from(p,tx,ty);if(d<p.r+7)v=mix(p.fog,v,clamp((d-p.r*.6)/(7+p.r*.4),0,1))}return Labyrinth.state.boss?v*.6:v}      // the fog thins for good once the keeper is gone
/* a soft round hole or glow, made once per size */
const SOFT=new Map();function soft(r,col='0,0,0'){r=Math.round(r/6)*6;const k=r+col;let c=SOFT.get(k);if(c)return c;let x;[c,x]=mk(r*2,r*2);const q=x.createRadialGradient(r,r,0,r,r,r);q.addColorStop(0,`rgba(${col},1)`);q.addColorStop(.45,`rgba(${col},${col==='0,0,0'?.97:.4})`);q.addColorStop(.75,`rgba(${col},${col==='0,0,0'?.55:.12})`);q.addColorStop(1,`rgba(${col},0)`);x.fillStyle=q;x.fillRect(0,0,r*2,r*2);SOFT.set(k,c);return c}
/* called after everything that stands on the ground, before the numbers and prompts */
function shade(cx,cy){
  /* crowns hang above everyone. They thin out over you, over a fight and over any warning on the ground */
  const busy=[[P.x,P.y-10,96]];for(const e of f2.state.enemies)if(!e.dead&&e.f3&&e.aggro)busy.push([e.x,e.y-10,e.boss2?100:70]);for(const z of Attacks.zones)busy.push([z.x,z.y,(z.kind==='lane'?z.len:z.r)+40]);for(const o of f2.state.shots)busy.push([o.x,o.y,50]);
  for(const t of crowns){const x=t.x,y=t.y-138,w=t.crown.width,h=t.crown.height;if(x+w/2<cx||x-w/2>cx+VW||y+h/2<cy||y-h/2>cy+VH)continue;
    let want=t.over;for(const[a,b,r]of busy)if(Math.abs(a-x)<w*.42+r*.55&&Math.abs(b-y)<h*.36+r*.5){want=.16;break}
    t.a+=(want-t.a)*.12;g.globalAlpha=t.a;g.drawImage(t.crown,Math.round(x-w/2+Math.sin(time*.6+t.sway)*1.5),Math.round(y-h/2))}g.globalAlpha=1;
  /* slow motes */
  for(let i=0;i<22;i++){const s=8+hsh(i,3)*10,x=cx+((hsh(i,1)*900+time*s-cx*.9)%(VW+20)+VW+20)%(VW+20)-10,y=cy+((hsh(i,2)*700-time*s*.4-cy*.9)%(VH+20)+VH+20)%(VH+20)-10;g.globalAlpha=.25+.3*Math.sin(time*1.7+i*2);if(g.globalAlpha>0)R(g,i%4?'#cfe8d8':'#ffe6a0',x,y,1,1)}g.globalAlpha=1;
  const den=Math.max(0,thick);if(den<.02)return;
  if(!FOGT)FOGT=fogArt();const w=Math.ceil((VW+2)/64)*64,h=Math.ceil((VH+2)/64)*64;if(!FG||FG.width<w||FG.height<h)[FG,FX]=mk(Math.max(w,FG?.width||0),Math.max(h,FG?.height||0));
  const x=FX;x.globalCompositeOperation='copy';x.globalAlpha=.5*den;x.fillStyle='#7f9a98';x.fillRect(0,0,FG.width,FG.height);x.globalCompositeOperation='source-over';
  for(const[k,vx,vy,al]of[[1,9,3,.62],[1.35,-15,5,.42]]){x.globalAlpha=al*Math.min(1,den*1.15);const ox=-(((cx*k+time*vx)%256)+256)%256,oy=-(((cy*k+time*vy)%256)+256)%256;for(let a=ox;a<VW+2;a+=256)for(let b=oy;b<VH+2;b+=256)x.drawImage(FOGT,Math.round(a),Math.round(b))}
  x.globalAlpha=1;x.globalCompositeOperation='destination-out';
  const L=Wilds.fightLights();L[0]=[P.x,P.y-8,Math.round(mix(250,168,den))];for(const o of[...L,...lights]){const[a,b,r]=o;if(a+r<cx||a-r>cx+VW||b+r<cy||b-r>cy+VH)continue;const c=soft(r);x.drawImage(c,Math.round(a-cx-c.width/2),Math.round(b-cy-c.height/2))}
  g.drawImage(FG,0,0,VW+1,VH+1,cx,cy,VW+1,VH+1);
  for(const p of glows){g.globalAlpha=(.5+.08*Math.sin(time*3+p.x))*Math.min(1,den+.3);const c=soft(48,p.col||'90,208,255');g.drawImage(c,p.x-c.width/2,p.y-20-c.height/2)}g.globalAlpha=1;
  /* what is awake out there: pale eyes for a lynx, a warm light for a moth, easy to take for a lantern */
  if(den>.4)for(const e of f2.state.enemies){if(!e.f3||e.dead||e.aggro||e.boss2||near(e,96)||e.x<cx||e.x>cx+VW||e.y<cy||e.y>cy+VH)continue;
    if(e.type==='moth'){g.globalAlpha=.22;disc(g,'#ffc25a',e.x,e.y-16,12,10);g.globalAlpha=.8;disc(g,'#ffe6a0',e.x,e.y-16,2,2);g.globalAlpha=1}else if(e.type==='lynx'&&(time*.6+e.hx*.13)%3>.18){const o=e.face==='r'?6:-6;R(g,'#f4ffd0',e.x+o-2,e.y-13,1,1);R(g,'#f4ffd0',e.x+o+1,e.y-13,1,1)}}}
function draw(){if(outdoors())Errands.draw();if(!outdoors()||dialog||P.dead||f2.state.fade)return;const s=spot();if(s)prompt_('['+K('interact')+'] '+s.s,s.o.x,s.o.y-s.dy)}

/* ---------- map: only shows ground you have been close to ---------- */
const BELOW=['boss','deadend','garden','ring','gate','camp','east','cloister','hall','spire','lean','glow','den','watch','sunken'];      // names written under their place, so no two overlap
/* the hidden way looks like rock on the map until somebody has walked into it (`court` in seen; `door` is from before it was hidden) */
const court=place('court'),veiled=(x,y)=>!S.seen.includes('court')&&(from(court,x,y)<court.r+3||segs(HIDDEN).some(([a,b,c,d])=>segDist(x,y,[a,b],[c,d])<3)&&y<34.6);
const FOGN=8,MW=W/FOGN,MH=Math.ceil(H/FOGN);let full=null;          // MW may not go over 31: one bit per square
function mapArt(){const im=mk(W,H);full=im[0];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=px(i-ADD+.5),Y=(j+.5)*T,s=shut(X,Y)||veiled(i-ADD+.5,j+.5);R(im[1],mere(i-ADD+.5,j+.5)<.2?'#2f6272':s?(ridge(i-ADD+.5,j+.5)>0?(hsh(i,j)<.5?'#77747f':'#8d8a94'):hsh(i,j)<.5?'#1f3530':'#25403a'):j<47?'#9a968a':read(C,X,Y)<1.4?'#a08a5e':'#5d7f58',i,j)}
  MAPC=mk(W,H);reveal()}
const known=(i,j)=>!!((S.map[j]||0)&(1<<i));
function reveal(){if(!MAPC)return;const x=MAPC[1];x.clearRect(0,0,W,H);for(let j=0;j<MH;j++)for(let i=0;i<MW;i++)if(known(i,j))x.drawImage(full,i*FOGN,j*FOGN,FOGN,FOGN,i*FOGN,j*FOGN,FOGN,FOGN)}
function explore(){if((wait-=1)>0)return;wait=15;const tx=(P.x-XL)/T,ty=P.y/T;let n=0;for(let j=0;j<MH;j++)for(let i=0;i<MW;i++)if(!known(i,j)&&Math.hypot((i+.5)*FOGN-tx,(j+.5)*FOGN-ty)<11){S.map[j]=(S.map[j]||0)|1<<i;n++}if(n)reveal()}
function map(x,y,w,h){if(!G)build();const k=Math.min(w/W,h/H),mw=Math.round(W*k),mh=Math.round(H*k),ox=x+(w-mw)/2,oy=y+(h-mh)/2,big=w>60&&!window.Chart?.small,n=big?2:1;R(g,'#16211f',x,y,w,h);g.drawImage(MAPC[0],ox,oy,mw,mh);
  const seen=o=>known((o.x-XL)/T/FOGN|0,o.y/T/FOGN|0),dot=(o,c,n)=>{const a=ox+(o.x-XL)/T*k,b=oy+o.y/T*k;R(g,O,a-n,b-n,n*2+1,n*2+1);R(g,c,a-n+1,b-n+1,n*2-1,n*2-1)};
  if(seen(STAIRS))dot(STAIRS,'#c98af0',n);if(S.seen.includes('court')&&seen(DOOR))dot(DOOR,'#c98af0',n);for(const o of STONES)if(awake(o))dot(o,'#7fe3f0',n);
  if(big){for(const e of f2.state.enemies)if(e.f3&&!e.dead&&(e.elite||e.boss2)&&seen(e))dot(e,'#ff5747',e.boss2?3:2);const t=window.Guide?.mode!=='off'&&window.Guide?.goal();if(t)dot(t,'#a5e27a',3);
    for(const p of PLACES){const o=at(p.x,p.y);if(seen(o)&&!(p.id==='boss'&&!S.seen.includes('warden'))&&!(p.id==='court'&&!S.seen.includes('court'))){const s=p.name.replace(/^THE /,''),e=tw(s)/2+3;ctext(s,clamp(ox+(p.x+ADD)*k,ox+e,ox+mw-e),oy+p.y*k+(BELOW.includes(p.id)?p.id==='boss'?-21:8:-10),'#fff8e7','#1c2a1c')}}}
  window.Together?.dots?.(dot,big?3:2);dot(P,'#fff',big?3:2)}
function bigMap(){buttons=[];const h=Math.round(Math.min(VH-24,(VW-164)*H/W)),w=Math.round(h*W/H),x=(VW-w)/2|0,y=16;g.globalAlpha=.75;R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;panel(x-4,y-4,w+8,h+8);map(x,y,w,h);ctext('FLOOR 3: THE HUSHWOOD',VW/2,3,'#ffd45e','#2b1a22');
  panel(x+w+6,y+2,68,80);[['#fff','YOU'],['#a5e27a','YOUR GOAL'],['#7fe3f0','WAYSTONE'],['#ff5747','STRONG FOE'],['#c98af0','STAIRS, DOOR']].forEach(([c,l],i)=>{const a=x+w+12,b=y+8+i*12;R(g,O,a-1,b-1,7,7);R(g,c,a,b,5,5);text(l,a+10,b,'#5a3526',null)});text('DARK: NOT SEEN',x+w+12,y+70,'#8a7661',null);
  button(x+w+12,y+h-16,50,13,'CLOSE',()=>openMenu('map'))}
drawMenu=function(){if(menu!=='f3way')return base.drawMenu();
  buttons=[];const list=[...STONES.filter(awake),{id:'village',name:'MOSSBELL, FLOOR 2',x:f2.stones[0].x,y:f2.stones[0].y+16},{id:'first',name:'FIRSTLIGHT, FLOOR 1',x:0,y:0},...(window.Floor4?.known?[{id:'landing',name:'THE FIRST LANDING, FLOOR 4',x:0,y:0}]:[]),...(window.Floor5?.known?[{id:'yard',name:'LAMPLIGHT YARD, FLOOR 5',x:0,y:0}]:[]),...(window.Floor6?.known?[{id:'root',name:'ROOTSTAIR, FLOOR 6',x:0,y:0}]:[])],[x,y]=frameMenu('WAYSTONE',220,46+list.length*20);
  list.forEach((o,i)=>{const on=near(o,30);button(x+20,y+30+i*20,180,16,on?o.name+' - YOU ARE HERE':o.name,()=>{if(!on)warp(o)})});ctext('LANTERN CAMP HAS A FORGE, A SHOP AND A FIRE',VW/2,y+34+list.length*20,'#8a5a10',null)};

/* ---------- save: one optional block, every field with a default ---------- */
const words=(v,ok)=>Array.isArray(v)?[...new Set(v.filter(ok))]:[];
function load(d){S=blank();S.boss=d?.boss===true;S.elites=words(d?.elites,id=>id in ELITES);S.stones=words(d?.stones,id=>STONES.some(o=>o.id===id));S.seen=words(d?.seen,s=>typeof s==='string');S.wide=1;
  if(Array.isArray(d?.map)){let l=d.map;if(!d.wide){const o=Array(MH).fill(0);l.slice(0,34).forEach((r,j)=>{for(let i=0;i<24;i++)if(r>>>i&1)o[Math.floor((j*5+2.5)/FOGN)]|=1<<Math.floor((i*5+2.5+ADD)/FOGN)});l=o}      // a map from before the floor grew had squares of 5 tiles
    S.map=l.slice(0,MH).map(n=>n&0x3fffffff)}gate=1;fallen=0;if(MAPC)mapArt();
  if(inside()){f2.state.enemies=f2.state.enemies.filter(e=>!e.f3);arrive();boars=f2.state.enemies}}
/* index.html#floor3 (or #labyrinth): a look around from the current save, at level 10 or more. dual.js has switched all saving off */
function startTrial(){const m=SaveSys.compose().main;setProgress({...m,lv:Math.max(10,m.lv||1),inv:{...m.inv,potion:Math.max(5,inv.potion||0)}});P.hp=P.max;f2.save().floor2BossDefeated=true;S.seen=S.seen.filter(s=>s!=='arrival');wake();if(location.hash==='#labyrinth'){S.boss=true;S.seen=['arrival','warden','door'];Labyrinth.load(null);Labyrinth.enter()}}
return{inside,outdoors,startTrial,hush:m=>veiled((m.x-X0)/T,m.y/T),blocked:blocked_,safe,name:name_,ground,scene,shade,draw,map,bigMap,chart:()=>({W,H,n:FOGN,rows:S.map,nx:MW}),cam:camAt,arrive,enter,wake,quests,rows,landmarks,load,save:()=>({...S,map:Array.from({length:MH},(_,j)=>S.map[j]||0)}),reset:()=>load(null),
  get known(){return S.seen.includes('arrival')},get state(){return S},get fog(){return thick},at,read:(x,y)=>[read(G,x,y),read(C,x,y)],home:HOME,door:DOOR,stones:STONES,lamps:LAMPS,chests:CHESTS,spawns:SPAWNS,elites:ELITES,road:ROAD,places:PLACES,left:XL,W,H,trees:TREES,camp:{...STONES[0],y:STONES[0].y+16}};
})();
