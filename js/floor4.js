"use strict";
/* floor4.js: FLOOR 4, FERNFALL. A web of canyons between green cliffs, with a stream beside every path, and THE UNDERFALL, the sunken city hidden behind them. Load AFTER labyrinth.js and BEFORE camera.js.
   It runs on Floor 2's engine like floor3.js: its own piece of the world, further west than the labyrinth (x < -50000). The Underfall lies further west still (x < -62000).
   THE SECRET: every current on this floor runs toward one dead end, and there the water flows INTO the cliff, behind the vines. Nothing else may point at it:
   no arrow, no prompt, no mark on the map, no line of text that names the place. All positions below are in tiles of this floor. */
window.Floor4=(function(){
/* The first 150 x 140 tiles never moved. The land south and east of them was added later (OUTER) */
const f2=window.floor2,X0=-60000,W=225,H=186,O='#2b1a22',CELL=8,GW=W*T/CELL,GH=H*T/CELL,STR=GW+1;
const px=x=>X0+x*T,at=(x,y)=>({x:px(x),y:y*T}),near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r,mix=(a,b,k)=>a+(b-a)*k;
const inside=()=>f2.state.on&&P.x<-50000&&P.x>-70000,outdoors=()=>inside()&&P.x>-62000,under=()=>inside()&&P.x<=-62000;
const say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};
const blank=()=>({boss:false,drum:false,found:false,secrets:[],elites:[],stones:[],seen:[],map:[],wide:1});
let S=blank();
const hsh=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
function vn(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}

/* ---------- layout: crossings, and the canyons between them. An edge that is not listed is solid cliff ---------- */
const N={L:[75,125],a:[75,109],b:[54,107],d:[34,114],e:[16,104],c:[98,110],k:[120,115],kk:[138,105],f:[36,94],g:[58,90],h:[80,92],i:[102,92],l:[124,95],r:[14,83],q:[34,75],p:[54,72],o:[76,74],n:[98,74],m:[118,77],y:[138,82],
  s:[14,61],t:[32,56],u:[54,54],v:[74,56],w:[94,56],x:[114,57],z:[136,59],sink:[34,38],ff:[14,38],dd:[55,34],cc:[74,38],bb:[94,36],aa:[114,38],zz:[136,36],gg:[16,18],ii:[58,16],jj:[80,18],mm:[102,15],ll:[126,16],s1:[110,103],s2:[85,28],s3:[44,46],mill:[122,125.4],cn:[110.5,87],rt:[126.6,54.4],dr:[48,126],
  ea:[161,104],eb:[186,112],ed:[207,94],ef:[183,77],eg:[160,84],eh:[208,60],ej:[162,60],ei:[181,41],el:[158,35],ek:[207,22],em:[152,14],en:[180,13],
  sa:[210,134],sb:[197,158],sc:[153,125],sd:[160,148],se:[134,146],sf:[112,157],cs:[98,131],sg:[90,150],sh:[70,163],si:[48,150],sj:[25,160],sk:[17,137],sl:[92,175],sm:[137,172],sp:[168,174]};
/* the outer canyons. They come last in the list, so nothing about the old ones changes; their streams run into the old ones, and on from there */
const OUTER=['kk-ea','ea-eb','y-eg','eg-ea','eg-ef','eb-ed','ed-ef','ed-eh','ef-ej','ej-ei','eh-ei','zz-el','el-ej','el-ei','ei-ek','eh-ek','ll-em','em-en','en-ek','eb-sa','sa-sb','kk-sc','sc-sd','sd-sb','sd-se','se-sf','c-cs','cs-sg','sg-sf','sg-sh','sh-si','si-sj','sj-sk','d-sk','sh-sl','sl-sf','sf-sm','sm-sp','sp-sb'];
const EDGES=['L-a','a-b','a-c','a-h','b-d','b-g','d-e','d-f','e-r','c-k','c-i','k-kk','k-l','f-q','g-p','g-h','h-o','i-n','l-m','l-y','r-s','q-p','p-u','o-n','o-v','n-w','n-m','m-x','y-z','s-t','s-ff','t-sink','t-u','u-dd','u-v','v-cc','w-x','w-bb','z-zz','x-aa','ff-gg','dd-ii','cc-jj','bb-aa','aa-ll','zz-ll','ii-jj','jj-mm','i-s1','cc-s2','u-s3','k-mill','i-cn','z-rt','b-dr',...OUTER].map(s=>s.split('-'));
const SINK=N.sink,MOUTH=34.3,DOOR=at(34,23.2),behind=(x,y)=>y<MOUTH&&y>19&&Math.abs(x-SINK[0])<4;          // tiles: the part nobody can see before they have walked into it
/* how far each crossing is from the sink, so that every canyon can flow the right way */
const FAR={sink:0};for(let n=0;n<EDGES.length;n++)for(const[a,b]of EDGES){const l=Math.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1]);if(FAR[b]!==undefined)FAR[a]=Math.min(FAR[a]??1e9,FAR[b]+l);if(FAR[a]!==undefined)FAR[b]=Math.min(FAR[b]??1e9,FAR[a]+l)}
/* no stream in the clearings at the end of these */
const QUIET=['mill','cn','rt','dr'];
const RIVERS=EDGES.map(([a,b],i)=>{if(FAR[a]<FAR[b])[a,b]=[b,a];const A=N[a],B=N[b],l=Math.hypot(B[0]-A[0],B[1]-A[1]),nx=-(B[1]-A[1])/l,ny=(B[0]-A[0])/l,m=(hsh(i,5)<.5?-1:1)*(b==='sink'||a==='L'||b==='L'?1:1.7+hsh(i,2)*1.5),w=2.6+hsh(i,3)*.5,wet=!QUIET.includes(a)&&Math.abs(FAR[a]-FAR[b]-l)<.001,dp=b==='sink'||hsh(i,8)<.62?1:0;
  return{a,b,w,wet,deep:wet?dp:0,sw:wet?dp?1.05:.8:0,pts:[A,[mix(A[0],B[0],.3)+nx*m,mix(A[1],B[1],.3)+ny*m],[mix(A[0],B[0],.7)-nx*m,mix(A[1],B[1],.7)-ny*m],B]}});
const SEGS=RIVERS.flatMap(r=>r.pts.slice(1).map((q,i)=>{const[a,b]=r.pts[i],l=Math.hypot(q[0]-a,q[1]-b);return{a,b,p:q[0],q:q[1],w:r.w,deep:r.deep,sw:r.sw,fx:(q[0]-a)/l,fy:(q[1]-b)/l}}));
const PASSAGE={a:34,b:37,p:34,q:24.5,w:1.35,deep:0,fx:0,fy:-1,secret:true};
/* a point beside the stream: off tiles to one side of the middle */
const beside=(r,k,off)=>{const[x,y]=along(r,k),[a,b]=along(r,Math.min(1,k+.08)),l=Math.hypot(a-x,b-y)||1;return[x-(b-y)/l*off,y+(a-x)/l*off]};
const along=(r,k)=>{let d=k*(r.pts.length-1),i=Math.min(r.pts.length-2,d|0);d-=i;return[mix(r.pts[i][0],r.pts[i+1][0],d),mix(r.pts[i][1],r.pts[i+1][1],d)]};
const from=(p,x,y,k=1)=>Math.hypot(Math.max(0,Math.abs(p.x-x)-(p.half||0)),(p.y-y)*k);
/* open places. dry = stony ground in the middle, this many tiles wide; pool = deep in the middle */
const PLACES=[{id:'camp',name:'THE FIRST LANDING',n:'L',r:7.4,half:4,dry:6.2},{id:'split',name:'SPLITSTONE',n:'o',r:6,dry:3.2,moat:1},{id:'high',name:'THE HIGH STEPS',n:'aa',r:6,dry:3.2,moat:1},{id:'needle',name:'NEEDLE POOL',n:'kk',r:6.6,pool:1},{id:'heron',name:'THE HERONRY',n:'mm',r:6.8,pool:1},
  {id:'veil',name:'THE WHITE VEIL',n:'gg',r:5.6,pool:1},{id:'boat',name:'THE LOST ROWBOAT',n:'e',r:5.2,pool:1},{id:'red',name:'REDLEAF BEND',n:'rt',r:5},{id:'garden',name:'THE HANGING GARDEN',n:'ii',r:4.8},{id:'hand',name:'THE OPEN HAND',n:'q',r:4.8},{id:'cairn',name:'THREE CAIRNS',n:'cn',r:4.6},{id:'mill',name:'THE OLD MILLRACE',n:'mill',r:7.2,half:5},{id:'drum',name:'THE DRUM HOLLOW',n:'dr',r:8.6,half:3},
  {n:'z',r:4.4},{n:'i',r:4},
  {n:'sink',r:3.4},{n:'s1',r:3},{n:'s2',r:3},{n:'s3',r:3},{n:'t',r:4},{n:'w',r:4.8,pool:1},{n:'d',r:4.2},{n:'bb',r:4.4},{n:'u',r:4.2},{n:'l',r:4.8,pool:1},
  {id:'ferns',name:'THE FERN TREES',n:'eb',r:9.4,half:1,dry:6.8},{id:'aque',name:'THE BROKEN AQUEDUCT',n:'ed',r:9.4,dry:6.8},{id:'herons',name:'THE STONE HERONS',n:'ef',r:9,dry:6.4},{id:'mirror',name:'THE MIRROR POOL',n:'eh',r:10,pool:1},{id:'terrace',name:'THE EMPTY TERRACE',n:'ei',r:9.4,half:1,dry:6.8},{id:'twin',name:'THE TWIN FALLS',n:'ek',r:9.4,pool:1},
  {id:'ring',name:'THE STANDING RING',n:'sb',r:9.8,dry:7.2},{id:'reeds',name:'THE REED FLATS',n:'sd',r:10,pool:1},{id:'gate',name:'THE TOPPLED GATE',n:'sf',r:9.4,half:1,dry:6.8},{id:'south',name:'THE SOUTH POOL',n:'sh',r:9.8,pool:1},{id:'moss',name:'THE MOSS COURT',n:'sj',r:9.6,half:1,dry:7},{id:'spring',name:'THE LAST SPRING',n:'sm',r:9.4,pool:1},
  {n:'ea',r:4.6},{n:'eg',r:4.4},{n:'ej',r:4.6},{n:'el',r:4.4},{n:'en',r:4.4},{n:'sa',r:4.6},{n:'sc',r:4.4},{n:'se',r:4.6},{n:'sg',r:4.8},{n:'si',r:4.6},{n:'sk',r:4.2},{n:'sl',r:4.4},{n:'sp',r:4.4}].map(p=>({...p,x:N[p.n][0],y:N[p.n][1]}));
/* Boomwell's hollow (brook.js): a bowl of trodden clay with four standing stones */
const DRUM=PLACES.find(p=>p.id==='drum'),DRUMSTONES=[[42.2,123.2],[53.8,123.2],[42.2,130],[53.8,130]],LOG=[126.3,14.9],SEAT=[60.6,17.4];
/* pools lie at the foot of the northern wall, so the rest of the place is dry ground to stand and fight on */
const poolAt=(p,x,y)=>Math.hypot((x-p.x)*.8,y-(p.y-p.r*.46))-p.r*.46;
/* plank bridges: x, y the middle, ax, ay the way across, l half the length. One over every stream just above each crossing */
const BRIDGES=[...RIVERS.filter(r=>r.wet&&r.b!=='sink').map(r=>{const[x,y]=along(r,.72),[a,b]=along(r,.76),l=Math.hypot(a-x,b-y);return{x,y,ax:-(b-y)/l,ay:(a-x)/l,l:r.sw+.8}}),
  ...PLACES.filter(p=>p.moat).flatMap(p=>RIVERS.filter(r=>r.a===p.n||r.b===p.n).map(r=>{const q=along(r,r.a===p.n?.25:.75),a=Math.atan2(q[1]-p.y,q[0]-p.x)+.5,d=p.dry+.6;return{x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d/1.1,ax:Math.cos(a),ay:Math.sin(a),l:1.35}}))].filter(b=>!PLACES.some(p=>p.pool&&poolAt(p,b.x,b.y)<1||p.dry&&!p.moat&&from(p,b.x,b.y)<p.dry));
BRIDGES.push({x:16.4,y:104.9,ax:0,ay:1,l:1.2});                    // the landing the lost rowboat once belonged to
const spans=(b,x,y)=>{const p=x-b.x,q=y-b.y;return Math.abs(p*b.ax+q*b.ay)<b.l&&Math.abs(q*b.ax-p*b.ay)<.62},bridged=(x,y)=>{x=(x-X0)/T;y/=T;return BRIDGES.some(b=>spans(b,x,y))};
/* the places of the side quests (gorge.js). They are part of the floor and always there: a mill yard, a ring of cairns, an old landing, a clearing under a red tree */
const YARD={x:N.mill[0],y:N.mill[1]+.4,w:10.4,h:5.9},CAIRNS=[[107.9,86.4],[110.5,84.3],[113.1,86.6]],TREE=[126.6,53.6],BOAT=[16,102.6],GRASS=[{x:110.5,y:86.8,r:4,k:'ring'},{x:126.6,y:54.2,r:4.8,k:'red'}];
const yardEdge=(x,y)=>Math.max(Math.abs(x-YARD.x)-YARD.w,Math.abs(y-YARD.y)-YARD.h);
const STAIRS=at(75,130.6),FIRE_AT=at(79.5,125.5),STALL=at(83,122.6),ANVIL=at(67.4,125),HESSA=at(82.2,123.6),GARRICK=at(70,125.6);
const STONES=[{id:'camp',name:'THE FIRST LANDING',...at(70.4,121.6)},{id:'split',name:'SPLITSTONE',...at(76,73)},{id:'high',name:'THE HIGH STEPS',...at(114,37)},{id:'herons',name:'THE STONE HERONS',...at(183,77.4)},{id:'gate',name:'THE TOPPLED GATE',...at(107,159)}],awake=o=>o.id==='camp'||S.stones.includes(o.id);
const CHESTS=[{id:'r1',...at(19.6,19.6),hidden:true,col:760,gpotion:3,hushsilver:5,xp:900},{id:'r2',...at(111.4,104.2),hidden:true,col:620,potion:3,lampsilk:4,elderbark:4,xp:700},{id:'r3',...at(86.4,29),hidden:true,col:680,gpotion:1,mistpelt:5,xp:800},{id:'r4',...at(42.6,47),hidden:true,col:640,moonbloom:4,briarsteel:5,xp:700},
  {id:'r5',...at(141.4,107),col:820,gpotion:2,hushsilver:5,xp:900},{id:'r6',...at(105.6,17.4),col:860,gpotion:2,lampsilk:5,xp:900},
  {id:'r10',...at(192.5,107.6),hidden:true,col:380,potion:2,lampsilk:3,xp:280},{id:'r11',...at(212.5,97.5),guard:true,col:520,hushsilver:5,mistpelt:3,xp:340},{id:'r12',...at(188.5,72.8),hidden:true,col:380,potion:2,moonbloom:3,xp:280},{id:'r13',...at(214.6,64),hidden:true,col:400,gpotion:1,elderbark:4,xp:300},
  {id:'r14',...at(175,45),guard:true,col:540,hushsilver:5,briarsteel:4,xp:340},{id:'r15',...at(212.6,26),hidden:true,col:420,gpotion:1,mistpelt:3,xp:300},{id:'r16',...at(203,162),guard:true,col:540,hushsilver:5,lampsilk:3,xp:340},{id:'r17',...at(166.5,152),hidden:true,col:380,potion:2,thornleaf:4,xp:280},
  {id:'r18',...at(117.6,152.4),hidden:true,col:380,potion:2,ironbark:5,xp:280},{id:'r19',...at(63.4,167),hidden:true,col:400,gpotion:1,moonbloom:3,xp:300},{id:'r20',...at(18.8,163.6),guard:true,col:540,hushsilver:5,elderbark:4,xp:340},{id:'r21',...at(143.4,175.4),hidden:true,col:420,gpotion:1,lampsilk:3,xp:300},
  /* common caches in the camps. They fill up again, like the ones on Floors 2 and 3 */
  ...[[186,114.5],[183,80.6],[206,64.6],[205,26.4],[158,153],[111,160.6],[71,168],[135.4,176.4]].map(([x,y],i)=>({id:'rc'+i,...at(x,y),common:true,cd:0,col:100+i%3*25,potion:i%3===0?1:0,moonbloom:i%4===1?1:0,mistpelt:i%4===2?1:0,elderbark:i%4===3?2:0,hushsilver:i%4===0?1:0}))];
/* materials stand along the canyon walls: older floors' plants and silver, so nothing new to carry around */
const KINDS=['hushsilver','moonbloom','thornleaf','elderbark','hushsilver','lampsilk','ironbark'];
const NODES=RIVERS.filter((r,i)=>r.b!=='sink'&&i%2===0).map((r,i)=>{const[x,y]=beside(r,.42,i%4<2?1.65:-1.65);return{type:KINDS[i%KINDS.length],...at(x,y),cd:0,f3:true}});
f2.nodes.push(...NODES);

/* ---------- THE UNDERFALL: a city on the river bed, under a bubble the water never broke. Its streets are dry; the canal is not for walking ---------- */
const U0=-66000,UW=118,UH=72,ux=x=>U0+x*T,uat=(x,y)=>({x:ux(x),y:y*T});
const CX=42,CY=35,RX=36,RY=27,dome=(x,y)=>((x-CX)/RX)**2+((y-CY)/RY)**2,CANAL=[56,59.4],SPAN=[[17,20],[33.5,38],[51,54]],LOCK=[84,12,30,20];
const inCanal=(x,y)=>x>CANAL[0]&&x<CANAL[1]&&!SPAN.some(([a,b])=>y>a&&y<b);
const uopen=(i,j)=>i>=LOCK[0]&&i<LOCK[0]+LOCK[2]&&j>=LOCK[1]&&j<LOCK[1]+LOCK[3];
const EXIT=uat(16,20),IN_AT=uat(16,23.4),THRONE=uat(72,33),OUT=uat(99,31.4),UP=uat(99,13),HOME=uat(99,20),REST={x:ux(13),y:26*T,name:'THE DRY LEDGE'},ARENA={x0:ux(84),x1:ux(114),y0:12*T,y1:32*T},inArena=()=>inside()&&P.x>ux(80)&&P.x<-62000;
/* houses: x, y of the doorstep in tiles, and which picture. Towers are 4 and 5 */
const HOUSES=[[27,17,0],[34.5,16.4,4],[42,17,1],[50,18,2],[24.5,24.4,2],[32,24.6,3],[51.4,25.6,0],[27.4,31.4,1],[51.6,32,5],
  [12.6,38.6,1],[20.4,41,0],[28.4,41.4,3],[51.4,42.6,2],[16.6,47,4],[24.6,48.4,2],[33,49,0],[52.3,49.8,2],[29,55.4,1],[33.6,59.6,2],[51.4,57,0],
  [65.4,21,3],[63.6,27.4,2],[72,26.4,4],[64,45,0],[71.4,44,5],[64.6,52,1]];
/* the square south of the fountain, in line with it. Its floor is the mosaic of gorge.js. x, y, width, height in tiles; COLUMNS: x, y, and 1 = broken */
const COURT=[35.4,45,13.2,11.6],COLUMNS=[[36.6,47.4,0],[36.6,50.6,1],[36.6,53.8,0],[47.4,47.4,1],[47.4,50.6,0],[47.4,53.8,0]],RAILS=[[37.6,56.3],[40.5,56.3],[43.5,56.3],[46.4,56.3]];
const inCourt=(x,y)=>x>=COURT[0]&&x<COURT[0]+COURT[2]&&y>=COURT[1]&&y<COURT[1]+COURT[3];
const STREET=[[21,28],[21,36.6],[36.4,29],[47.6,29],[36.4,41],[47.6,41],[54.4,33],[54.4,39],[61,33],[61,39],[68.6,33.8],[75.4,33.8],[38,20.4],[46.4,20.6],[39.2,44.8],[44.8,44.8],[34,54],[60.8,49],[60.8,24]].map(p=>uat(...p));
const WEED=[[34,35,0],[50,35,1],[42.6,59.4,0],[38.6,58.6,1],[53.6,52.6,1],[35.2,45.6,0],[48.8,45.6,1],[45.8,58.4,1],[34.4,56.8,0],[20,52.4,0],[70,50.4,1],[72,39,0],[46.4,11.4,0],[38,11.8,1],[30,20.6,0],[10,33,1],[60.9,18,0]];
const FOUNTAIN=uat(42,36);
CHESTS.push({id:'r7',...uat(42,12.6),col:700,gpotion:2,hushsilver:4,xp:800},{id:'r8',...uat(21,55),col:620,lampsilk:4,briarsteel:4,xp:500},{id:'r9',...uat(68.2,48.4),col:640,mistpelt:4,moonbloom:4,xp:500});f2.chests.push(...CHESTS);
const USOLID=[...HOUSES.map(([x,y,v])=>{const w=[62,76,52,88,40,46][v];return[ux(x)-w/2,y*T-30,w,30]}),...STREET.map(p=>[p.x-3,p.y-4,6,5]),[FOUNTAIN.x-27,FOUNTAIN.y-24,54,24],...COLUMNS.map(([x,y])=>[ux(x)-7,y*T-8,14,8]),...RAILS.map(([x,y])=>[ux(x)-22,y*T-6,44,6]),[REST.x-12,REST.y-12,25,8]];
const DISTRICTS=[[42,35,9.5,'THE STILL FOUNTAIN'],[38,16,12,'PEARL ROW'],[34,52,13,'THE KELP GARDENS'],[70,34,9,'THE LOCK GATE']],ledge=(x,y)=>Math.hypot(x-ux(14.6),y-24*T)<7.6*T;
const uname=()=>{if(inArena())return'THE DROWNED LOCK';if(ledge(P.x,P.y))return'THE DRY LEDGE';const x=(P.x-U0)/T,y=P.y/T;return DISTRICTS.find(d=>Math.hypot(x-d[0],y-d[1])<d[2])?.[3]||'THE UNDERFALL'};

/* ---------- shape. G: distance past the edge of the open canyon (over 0 = cliff). L: the same as it LOOKS while the secret is unknown. D: how deep. A: dry ground. FX, FY: the current ---------- */
let G=null,L=null,D=null,A=null,FX=null,FY=null,B=null;
function field(){
  const n=STR*(GH+1);[G,L,D,A,FX,FY,B]=Array.from({length:7},()=>new Float32Array(n));const all=[...SEGS,PASSAGE].map(s=>({...s,x0:Math.min(s.a,s.p)-8,x1:Math.max(s.a,s.p)+8,y0:Math.min(s.b,s.q)-8,y1:Math.max(s.b,s.q)+8}));
  for(let j=0;j<=GH;j++){const y=j/2,row=all.filter(s=>y>=s.y0&&y<=s.y1),spots=PLACES.filter(p=>Math.abs(y-p.y)<p.r+9),planks=BRIDGES.filter(b=>Math.abs(y-b.y)<4);      // only what is close to this row
   for(let i=0;i<=GW;i++){const x=i/2,o=j*STR+i;let m=1e9,h=1e9,c=1e9,s0=null;
    for(const s of row){if(x<s.x0||x>s.x1)continue;
      const vx=s.p-s.a,vy=s.q-s.b,k=clamp(((x-s.a)*vx+(y-s.b)*vy)/(vx*vx+vy*vy),0,1),d=Math.hypot(s.a+vx*k-x,s.b+vy*k-y);if(s.secret){h=d-s.w;continue}if(d-s.w<m)m=d-s.w;if(s.sw&&d-s.sw<c){c=d-s.sw;s0=s}}
    let pool=0,dry=0;for(const p of spots){if(Math.abs(x-p.x)>p.r+9+(p.half||0))continue;const d=from(p,x,y,1.1);if(d-p.r<m)m=d-p.r;if(p.pool){const q=poolAt(p,x,y);if(q<c)c=q;pool=Math.max(pool,clamp((-q-.7)/.6,0,1))}if(p.dry){dry=Math.max(dry,clamp((p.dry-d+(vn(x*.7,y*.7)-.5)*.8)/.5,0,1));if(p.moat&&Math.abs(d-p.dry-.6)-.6<c)c=Math.abs(d-p.dry-.6)-.6}}
    /* the last stream does not stop at the cliff: it runs on, straight into the vines */
    if(y<38.6&&y>22&&Math.abs(x-34)-.8<c){c=Math.abs(x-34)-.8;s0={fx:0,fy:-1,deep:0}}
    m+=(vn(x*.42,y*.42)-.5)*1.4;m=Math.max(m,4-x,x-W+4,6-y,y-H+4);h=Math.min(h,Math.hypot(x-34,(y-24.5)*1.1)-2.7);
    L[o]=Math.min(8,m);G[o]=Math.min(8,m,h);const water=clamp((.25-c-(vn(x*.8+3,y*.8)-.5)*.55)/.5,0,1)*(1-dry);A[o]=1-water;if(s0){FX[o]=s0.fx;FY[o]=s0.fy}D[o]=Math.max(pool,(s0?.deep||0)*clamp((-c-.35)/.3,0,1)*clamp((vn(x*.1+7,y*.1)-.36)*7,0,1))*water;B[o]=planks.some(b=>spans(b,x,y))?1:0}}}
function read(M,x,y){const a=clamp((x-X0)/CELL,0,GW-.01),b=clamp(y/CELL,0,GH-.01),i=a|0,j=b|0,u=a-i,v=b-j,o=j*STR+i;return mix(mix(M[o],M[o+1],u),mix(M[o+STR],M[o+STR+1],u),v)}
const cell=(M,x,y)=>M[clamp(Math.round(y/CELL),0,GH)*STR+clamp(Math.round((x-X0)/CELL),0,GW)];
const shut=(x,y)=>read(G,x,y)>0,looks=()=>S.found?G:L,deep=(x,y)=>bridged(x,y)?0:read(D,x,y),wet=(x,y)=>read(A,x,y)<.5&&!bridged(x,y);
/* walking speed: a little slower where the water is deep. equipment.js multiplies it in */
const wade=()=>{if(Equip.bonus('wade'))return 1;if(outdoors())return G&&deep(P.x,P.y)>.5?.8:1;return flooded()?.9:1};

const GRID=128,GP=new Map(),GS=new Map(),key=(i,j)=>i*1000+j;
const put=(m,x,y,v)=>{const k=key(Math.floor(x/GRID),Math.floor(y/GRID));m.has(k)?m.get(k).push(v):m.set(k,[v])};
function solid(x,y,w,h){const s={x,y,w,h};for(let i=Math.floor((x-16)/GRID);i<=Math.floor((x+w+16)/GRID);i++)for(let j=Math.floor((y-16)/GRID);j<=Math.floor((y+h+16)/GRID);j++){const k=key(i,j);GS.has(k)?GS.get(k).push(s):GS.set(k,[s])}}
function prop(img,x,y,bw=0,bh=0,o){x=Math.round(x);y=Math.round(y);const p={img,x,y,...o};put(GP,x,y,p);if(bw)solid(x-bw/2,y-bh,bw,bh);return p}
function blocked_(x,y,r){
  if(x<-62000){for(const a of[x-r,x+r])for(const b of[y-r*.6,y+r*.5]){const i=(a-U0)/T,j=b/T;if(i>80?!uopen(Math.floor(i),Math.floor(j)):dome(i,j)>.955||inCanal(i,j))return true}return USOLID.some(s=>x+r>s[0]&&x-r<s[0]+s[2]&&y+r*.6>s[1]&&y-r*.6<s[1]+s[3])}
  if(!G)build();
  if(shut(x-r,y-r*.6)||shut(x+r,y-r*.6)||shut(x-r,y+r*.5)||shut(x+r,y+r*.5)||shut(x,y)||shut(x-r,y)||shut(x+r,y)||shut(x,y-r*.6)||shut(x,y+r*.5))return true;
  const l=GS.get(key(Math.floor(x/GRID),Math.floor(y/GRID)));return!!l&&l.some(s=>x+r>s.x&&x-r<s.x+s.w&&y+r*.6>s.y&&y-r*.6<s.y+s.h)}
/* nothing notices you through a cliff */
function sees(e){const n=Math.ceil(Math.hypot(P.x-e.x,P.y-e.y)/10);for(let i=1;i<n;i++){const x=mix(e.x,P.x,i/n),y=mix(e.y,P.y,i/n);if(shut(x,y))return false}return true}

/* ---------- pictures, painted once ---------- */
let ART=null,seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const LEAF=['#1f4a2c','#2c6236','#3d7d42','#589a50','#86bf66'];
function vines(v){seed=77+v*31;const w=46,h=54,[c,x]=mk(w,h);for(let i=0;i<13;i++){let a=2+i*3.4;const l=36+rnd()*17;for(let y=0;y<l;y++){a+=Math.sin(y*.16+i*1.3)*.28;R(x,O,a-1,y,4,1);R(x,LEAF[1],a,y,2,1);if((y+i*3)%5<2){const s=(y+i)%2?-3:2;R(x,LEAF[(y+i)%3+1],a+s,y,3,2);R(x,LEAF[4],a+s,y,1,1)}}if(i%4===1){R(x,'#f2a6b8',a-1,l-2,3,3);R(x,'#fff0f4',a,l-1,1,1)}}for(let i=0;i<34;i++)disc(x,LEAF[1+i%3],rnd()*w|0,rnd()*7|0,3,2);return c}
function bush(v){seed=19+v*7;const[c,x]=mk(30,22);for(const[k,dy,q]of[[0,0,1],[2,-2,.8],[3,-4,.5]]){seed=19+v*7;for(let i=0;i<7;i++)disc(x,LEAF[k],5+rnd()*20|0,12+rnd()*6+dy|0,Math.max(1,(4+rnd()*3)*q|0),Math.max(1,(3+rnd()*2)*q|0))}if(v===2)for(let i=0;i<5;i++)R(x,'#f2a6b8',5+i*5,7+i%3*3,2,2);return c}
function reeds(v){const[c,x]=mk(18,26);for(let i=0;i<7;i++){const a=2+i*2+(i%2),h=12+hsh(i,v)*12;for(let y=0;y<h;y++)R(x,i%2?LEAF[2]:LEAF[3],a+Math.sin(y*.12+i)*1.4,25-y,1,1);if(i%3===v%3)R(x,'#7a4a30',a,25-h,2,5)}return c}
function fern(v){const[c,x]=mk(20,14);for(let i=0;i<7;i++){const a=(i-3)*.42;for(let r=0;r<10-Math.abs(i-3);r++)R(x,LEAF[r>5?4:r>2?3:2],10+Math.sin(a)*r*1.1,12-Math.cos(a)*r+r*r*.06,2,1)}if(v)for(const i of[5,13])R(x,'#f2a6b8',i,4,2,2);return c}
function pads(v){const[c,x]=mk(28,12);for(const[a,b,r]of[[7,7,6],[18,4,5],[22,9,4]]){disc(x,'#1c4a40',a,b+1,r,r*.5|0);disc(x,LEAF[3],a,b,r,r*.5|0);R(x,LEAF[1],a,b-1,r,1)}if(v){R(x,'#f2a6b8',16,0,5,3);R(x,'#fff0f4',17,0,2,2)}return c}
function rowboat(){const[c,x]=mk(64,30);for(let i=0;i<58;i++){const k=Math.sin(i/57*Math.PI),h=5+k*9;R(x,O,3+i,14-h*.5-1,1,h+7);R(x,i%9?'#7a5236':'#5c3c28',3+i,14-h*.5,1,h+5);if(i>8&&i<50)R(x,'#3c2a20',3+i,12-h*.2,1,h*.55)}R(x,'#a87848',4,13,56,1);R(x,O,40,14,9,8);R(x,'#2a6b78',41,15,7,6);for(let i=0;i<9;i++)R(x,LEAF[i%4],6+i*5,8+i%3*4,4,2);return c}
function hand(){const[c,x]=mk(58,62);const B=(a,b,w,h)=>{R(x,O,a-1,b-1,w+2,h+2);R(x,'#8a6a5c',a,b,w,h);R(x,'#a98876',a,b,3,h);R(x,'#694c42',a+w-2,b,2,h)};B(12,28,34,33);for(const[a,b,h]of[[12,8,24],[21,2,30],[30,4,28],[39,12,20]])B(a,b,7,h);B(3,34,10,8);R(x,'#694c42',18,42,22,1);R(x,'#694c42',22,48,14,1);for(let i=0;i<40;i++)R(x,LEAF[i%4],5+hsh(i,3)*42,4+hsh(i,4)*52,4,2);return c}
function redtree(){const[c,x]=mk(84,92);for(let y=0;y<46;y++){const w=7+Math.max(0,y-34)*.9;R(x,O,41-w/2-1+Math.sin(y*.1)*2,46+y,w+2,1);R(x,'#5a3a30',41-w/2+Math.sin(y*.1)*2,46+y,w,1);R(x,'#7c5444',41-w/2+Math.sin(y*.1)*2,46+y,2,1)}for(const[col,dx,dy,k]of[['#5e1c22',0,2,1.06],['#93303a',0,0,1],['#bf4a48',-3,-4,.76],['#e07a5c',-6,-8,.45]]){seed=404;for(let i=0;i<11;i++){const a=i/11*TAU;disc(x,col,42+Math.cos(a)*22+dx|0,30+Math.sin(a)*13+dy|0,(12+rnd()*6)*k|0,(9+rnd()*4)*k|0)}disc(x,col,42+dx,30+dy,24*k|0,16*k|0)}return c}
function cairn(){const[c,x]=mk(22,34);for(const[y,w,h]of[[25,20,9],[17,15,9],[10,11,8],[4,7,6]]){disc(x,O,11,y+h/2|0,w/2+1|0,h/2+1|0);disc(x,'#8a6a5c',11,y+h/2|0,w/2|0,h/2|0);R(x,'#b59582',11-w/4,y+1,w/3,1)}R(x,LEAF[3],3,28,6,2);return c}
function splitstone(){const[c,x]=mk(70,64);for(const[a,s]of[[4,1],[38,-1]])for(let y=0;y<60;y++){const w=14+y*.22,o=a+(s>0?(60-y)*.12:0);R(x,O,o-1,3+y,w+2,1);R(x,y%11===0?'#6d3626':'#9a553c',o,3+y,w,1);R(x,'#bd7552',o,3+y,3,1);R(x,'#6d3626',o+w-4,3+y,4,1)}for(let i=0;i<46;i++)R(x,LEAF[i%5],4+hsh(i,1)*58,2+hsh(i,2)*hsh(i,7)*50,5,2);return c}
function stall(){const[c,x]=mk(56,48);for(const i of[4,48]){R(x,O,i,12,5,34);R(x,'#6b4a35',i+1,13,3,32)}R(x,O,2,30,52,17);R(x,'#a8713f',3,31,50,15);R(x,'#c08a4e',3,31,50,3);for(const i of[15,28,41])R(x,'#7c4f34',i,34,1,12);['#e4574a','#7fe3f0','#a5e27a','#c98af0'].forEach((k,i)=>{R(x,O,10+i*10,22,6,9);R(x,k,11+i*10,24,4,6);R(x,'#f6efe0',12+i*10,21,2,2)});R(x,O,0,1,56,14);for(let i=0;i<9;i++)R(x,i%2?'#e8e2c8':'#3f7f86',1+i*6,2,6,12);R(x,'#f6efe0',33,36,12,8);R(x,'#8a7661',35,38,8,1);R(x,'#8a7661',35,41,6,1);return c}
function anvil(){const[c,x]=mk(44,32);R(x,O,3,16,18,16);R(x,'#6b4a35',4,17,16,14);R(x,O,0,6,26,11);R(x,'#8c8a94',1,7,24,6);R(x,'#c3beba',1,7,24,2);R(x,O,26,12,18,20);R(x,'#7c4f34',27,13,16,18);for(const[a,k]of[[29,'#a9b2c0'],[34,'#c9d1dc'],[39,'#a9b2c0']]){R(x,O,a-1,2,4,15);R(x,k,a,3,2,9);R(x,'#8c5a32',a,12,2,5)}return c}
const ASH=['#6a625c','#857c74','#9c948a','#b9b1a4','#d2cab9'];
/* the old mill: thick walls, half a roof, and a wheel that has not turned for a long time */
function millhouse(){const[c,x]=mk(100,92),st=(a,b,w,h)=>{R(x,O,a-1,b-1,w+2,h+2);R(x,ASH[1],a,b,w,h);for(let y=0;y<h;y+=7)for(let i=(y%14?-5:0);i<w;i+=11){const l=Math.max(0,i),r=Math.min(w,i+10);if(r>l){R(x,hsh(i+a,y)<.3?ASH[0]:hsh(i,y+a)<.4?ASH[2]:ASH[1],a+l,b+y,r-l,Math.min(6,h-y));R(x,ASH[3],a+l,b+y,r-l,1)}}};
  st(4,40,66,51);R(x,O,3,33,20,8);R(x,ASH[2],4,34,18,7);
  for(let y=0;y<34;y++){const k=Math.max(0,(14-y)*1.3),l=24+k,w=50-k-(y<12?hsh(y,3)*4:0);R(x,O,l-1,10+y,w+2,1);R(x,y%7===0?'#4a2f22':y%7<3?'#7a5236':'#8f6340',l,10+y,w,1)}R(x,O,22,43,54,3);for(const a of[34,47,60])for(let y=12;y<42;y+=3)R(x,'#5c3c28',a+(y%2),y,1,2);
  for(let i=0;i<5;i++){R(x,O,5+i*5,24+i%2*6,4,16);R(x,'#7a5236',6+i*5,25+i%2*6,2,15)}
  R(x,O,29,62,18,29);disc(x,O,38,62,9,8);R(x,'#2a1e1c',31,63,14,28);disc(x,'#2a1e1c',38,62,7,6);R(x,ASH[4],27,89,22,3);R(x,O,9,54,12,13);R(x,'#2a1e1c',10,55,10,11);R(x,'#7a5236',14,55,2,11);R(x,O,54,54,11,13);R(x,'#2a1e1c',55,55,9,11);R(x,'#7a5236',55,60,9,2);
  const wx=78,wy=70;for(let a=0;a<360;a+=2){const r=a/180*Math.PI;for(const[q,k]of[[21,O],[20,'#6b4a35'],[18,'#8f6340'],[16,O]])R(x,k,wx+Math.cos(r)*q*.92-1,wy+Math.sin(r)*q-1,2,2)}for(let i=0;i<8;i++){if(i===2)continue;const r=i/8*TAU+.2;for(let q=3;q<21;q++){R(x,O,wx+Math.cos(r)*q*.92-1,wy+Math.sin(r)*q-1,3,3)}for(let q=3;q<21;q++)R(x,'#8f6340',wx+Math.cos(r)*q*.92,wy+Math.sin(r)*q,1,1);R(x,O,wx+Math.cos(r)*21-3,wy+Math.sin(r)*21-3,6,6);R(x,'#7a5236',wx+Math.cos(r)*21-2,wy+Math.sin(r)*21-2,4,4)}disc(x,O,wx,wy,5,5);disc(x,ASH[2],wx,wy,3,3);
  for(let i=0;i<54;i++){const a=hsh(i,21)*66+4,b=hsh(i,22)<.5?44+hsh(i,23)*14:80+hsh(i,23)*10;R(x,LEAF[i%4],a,b,4,2)}for(let i=0;i<16;i++)R(x,LEAF[1+i%4],24+hsh(i,31)*44,14+hsh(i,32)*26,5,2);return c}
function pillar(v){const h=v?24:46,[c,x]=mk(20,h);R(x,O,0,h-9,20,9);R(x,ASH[1],1,h-8,18,7);R(x,ASH[3],1,h-8,18,2);R(x,O,3,v?1:4,14,h-10);for(let y=v?2:5;y<h-9;y++){const j=(y+v)%9===0;R(x,j?ASH[0]:ASH[2],4,y,12,1);R(x,j?ASH[1]:ASH[4],4,y,2,1);R(x,ASH[0],13,y,3,1)}if(!v){R(x,O,1,0,18,6);R(x,ASH[3],2,1,16,4);R(x,ASH[4],2,1,16,1)}else{R(x,O,3,1,5,3)}for(let i=0;i<9;i++)R(x,LEAF[i%4],2+hsh(i,v+1)*13,h-7-hsh(i,v+2)*(v?9:26),4,2);return c}
function lowwall(v){const[c,x]=mk(48,22);for(let i=0;i<6;i++){const h=v===0?16:Math.max(5,16-Math.abs(i-(v===1?0:5))*2.6-hsh(i,v)*2)|0;R(x,O,i*8-1,21-h,10,h+1);R(x,i%2?ASH[1]:ASH[2],i*8,22-h,7,h-1);R(x,ASH[4],i*8,22-h,7,2);R(x,ASH[0],i*8,15,7,1)}for(let i=0;i<8;i++)R(x,LEAF[i%4],hsh(i,v+5)*42,13+hsh(i,v+6)*7,5,2);return c}
function mooring(){const[c,x]=mk(12,26);R(x,O,3,0,6,26);R(x,'#7a5236',4,1,4,24);R(x,'#a87848',4,1,1,24);R(x,'#a87848',4,1,4,2);R(x,O,2,8,8,5);R(x,'#d8c08a',2,9,8,1);R(x,'#b89a62',2,11,8,1);return c}
function coil(){const[c,x]=mk(18,10);disc(x,O,9,5,8,4);disc(x,'#b89a62',9,5,7,3);disc(x,'#d8c08a',9,4,5,2);disc(x,'#5c3c28',9,5,2,1);return c}
/* a tall stone, polished where something keeps licking it */
function menhir(v){const[c,x]=mk(28,46);for(let y=0;y<44;y++){const w=Math.round(12+Math.min(10,y*.5)+Math.sin(y*.5+v*2)*1.2),a=Math.round(14-w/2+(v?1:-1)*(44-y)*.04);R(x,O,a-1,1+y,w+2,1);R(x,ASH[y%9===0?1:2],a,1+y,w,1);R(x,ASH[4],a,1+y,3,1);R(x,ASH[0],a+w-4,1+y,4,1)}R(x,O,8,0,11,2);for(let i=0;i<3;i++){const y=14+i*8;R(x,ASH[0],9,y,10,1);R(x,ASH[0],9+i%2*9,y,1,5);R(x,ASH[4],10,y+1,8,1)}for(let i=0;i<13;i++)R(x,LEAF[i%4],3+hsh(i,v+3)*19,i<5?1+hsh(i,2)*5:32+hsh(i,v)*11,5,2);return c}
/* what is left of an aqueduct: two piers and the arch between them. The water it carried is long gone */
function aqueduct(v){const w=118,h=92,[c,x]=mk(w,h),B=(a,b,p,q)=>{R(x,O,a-1,b-1,p+2,q+2);for(let y=0;y<q;y+=8)for(let i=(y%16?-7:0);i<p;i+=14){const l=Math.max(0,i),r=Math.min(p,i+13);if(r>l){R(x,ASH[hsh(i+a,y+v)<.3?1:2],a+l,b+y,r-l,Math.min(7,q-y));R(x,ASH[3],a+l,b+y,r-l,1)}}R(x,ASH[4],a,b,2,q);R(x,ASH[0],a+p-3,b,3,q)};
  B(8,30,22,61);B(88,v?44:30,22,v?47:61);for(let i=0;i<(v?52:118);i++){const k=(i-59)/30,top=6+(v&&i>38?(i-38)*.9+hsh(i,2)*5:0)|0,arc=Math.abs(k)<1?34-Math.sqrt(1-k*k)*18|0:32;R(x,O,i,top-1,1,arc-top+3);R(x,ASH[i%13===0?0:2],i,top,1,arc-top);R(x,ASH[4],i,top,1,2);R(x,ASH[1],i,top+7,1,1)}
  if(v){R(x,O,84,38,30,8);R(x,ASH[3],85,39,28,6)}for(let i=0;i<60;i++){const a=hsh(i,41)*(v?48:112),b=4+hsh(i,42)*hsh(i,43)*70;const d=x.getImageData(a|0,b|0,1,1).data;if(d[3])R(x,LEAF[i%5],a,b,4,2)}return c}
/* a fern as tall as a tree */
function treefern(v){const w=92,h=96,[c,x]=mk(w,h),m=46;for(let y=34;y<h;y++){const a=m-3+Math.sin(y*.05+v)*3;R(x,O,a-1,y,9,1);R(x,y%4<2?'#4a3226':'#6b4a35',a,y,7,1);R(x,'#8a6448',a,y,2,1)}R(x,O,m-8,h-3,17,3);
  for(const[k,q]of[[0,1],[1,.94],[2,.86]])for(let i=0;i<11;i++){const s=(i-5)/5,l=(30+hsh(i,v+3)*12)*q;for(let r=2;r<l;r++){const a=m+s*r*1.05,b=34-Math.cos(s*1.25)*r*.75+r*r*.018+k*-1.5,n=Math.max(1,Math.round((1-r/l)*5+1));R(x,k===0?O:LEAF[k===1?1+(r%3===0):3+(r%4===0)],a-(k?0:1),b-(k?0:1),2,n+(k?0:2))}}return c}
/* two stone herons watch the crossing */
function stoneheron(f){const[c,x]=mk(34,66),B=(k,a,b,w,h)=>R(x,k,f?34-a-w:a,b,w,h);B(O,4,50,26,16);B(ASH[1],5,51,24,14);B(ASH[3],5,51,24,2);B(O,14,34,3,17);B(O,19,34,3,17);B(ASH[2],15,34,1,17);B(ASH[2],20,34,1,17);
  for(let y=0;y<16;y++){const w=8+Math.sin(y/16*Math.PI)*12|0;B(O,18-w/2-1,20+y,w+2,1);B(y<5?ASH[3]:y<11?ASH[2]:ASH[1],18-w/2|0,20+y,w,1)}B(O,20,6,6,17);B(ASH[3],21,7,4,16);B(O,18,2,10,8);B(ASH[3],19,3,8,6);B(O,27,4,7,4);B(ASH[4],27,5,6,2);B(O,24,4,2,2);for(let i=0;i<12;i++)B(LEAF[i%4],5+hsh(i,51)*22,i<4?22+i*3:48+hsh(i,52)*14,4,2);return c}
function millstone(){const[c,x]=mk(30,20);disc(x,O,15,10,14,9);disc(x,ASH[1],15,11,13,7);disc(x,ASH[3],15,9,13,7);disc(x,ASH[2],15,9,10,5);disc(x,O,15,9,3,2);for(const[a,b]of[[7,8],[21,7],[11,13],[20,12]])R(x,ASH[1],a,b,4,1);R(x,LEAF[2],3,12,6,3);return c}
function offering(){const[c,x]=mk(34,18);disc(x,O,17,10,16,8);disc(x,'#694c42',17,11,15,6);disc(x,'#8a6a5c',17,8,15,6);disc(x,'#a98876',16,7,12,4);R(x,'#694c42',9,8,7,1);R(x,'#694c42',18,6,6,1);R(x,LEAF[3],3,11,7,3);R(x,'#f2a6b8',24,5,3,2);R(x,'#fff0f4',21,7,2,2);return c}
function paintArt(){ART={vines:[0,1,2].map(vines),bush:[0,1,2].map(bush),reeds:[0,1].map(reeds),pads:[0,1].map(pads),fern:[0,1].map(fern),boat:rowboat(),hand:hand(),red:redtree(),cairn:cairn(),split:splitstone(),stall:stall(),anvil:anvil(),menhir:[0,1].map(menhir),mill:millhouse(),pillar:[0,1].map(pillar),wall:[0,1,2].map(lowwall),mooring:mooring(),coil:coil(),stone:millstone(),slab:offering(),aque:[0,1].map(aqueduct),tree:[0,1].map(treefern),heron:[0,1].map(stoneheron)}}

/* ---------- build: runs once, on the first visit ---------- */
const FALLS=[],CURTAINS=[];let MAPC=null;
const wallAbove=(x,y)=>{let Y=y*T;const X=px(x);for(let i=0;i<200&&read(L,X,Y)<=0;i++)Y-=2;return Y};
function build(){
  field();paintArt();
  for(const[n,dx,w]of[['gg',0,58],['kk',2,30],['mm',-2,34],['s1',0,18],['s2',0,20],['ff',0,22],['zz',1,24],['ek',-4.5,30],['ek',4,34],['eh',0,40],['sh',0,36],['sm',1,44],['sd',-2,26],['en',0,20]]){const x=N[n][0]+dx;FALLS.push({x:px(x),y:wallAbove(x,N[n][1]),w})}
  /* the same curtains hang in many places. Only one of them has nothing behind it */
  for(const[x,y]of[[34,36],[44.5,46],[52,33],[60.5,16],[56,16],[76,38],[92,36],[136.8,59],[16.5,61],[36,93],[122,94],[100,91],[34,113],[118,56],[12,104],[104,15],[139.6,82],[80,56],[162,104],[186,106],[204,88],[158,84],[183,71],[163,58],[178,34],[159,34],[150,14],[209,133],[190,152],[154,124],[135,145],[115,151],[91,148],[47,149],[22,153],[17,136],[93,174],[169,173]]){const Y=wallAbove(x,y);if([-22,0,22].every(d=>[20,42,60].every(h=>read(L,px(x)+d,Y-h)>0)))CURTAINS.push(prop(ART.vines[(x*7|0)%3],px(x),Y+3,0,0,{vine:1}))}      // never on a wall too thin for them
  const clear=(x,y,r)=>yardEdge((x-X0)/T,y/T)>.4&&![...STONES,...CHESTS,...NODES,STAIRS,FIRE_AT,STALL,ANVIL,HESSA,GARRICK,at(...LOG),at(...SEAT)].some(o=>Math.hypot(o.x-x,o.y-y)<r);
  for(let j=0;j<H;j+=2)for(let i=0;i<W;i+=2){const x=px(i+hsh(i,j+7)*2),y=(j+hsh(i+7,j)*2)*T,e=read(L,x,y),k=hsh(i+3,j+11);
    if(e>1&&e<5&&k<.5&&!behind((x-X0)/T,y/T))prop(ART.bush[k*6|0],x,y);
    else if(e<-.25&&clear(x,y,24)&&!bridged(x,y)){const a=read(A,x,y);if(a>.25&&a<.8&&k<.4)prop(ART.reeds[k<.2?0:1],x,y);else if(a<.2&&k<.2)prop(ART.pads[k<.1?0:1],x,y,0,0,{flat:1});else if(a>.9&&e>-1&&k<.3)prop(ART.fern[k<.15?0:1],x,y)}}
  prop(ART.boat,px(BOAT[0]),BOAT[1]*T,52,14);for(const[x,y]of[[15.5,106.2],[17.3,106.2],[15.5,104.1],[17.3,104.1]])prop(ART.mooring,px(x),y*T,6,4);prop(ART.coil,px(18.3),106.4*T);
  {const o=YARD,X=a=>px(o.x+a),Y=b=>(o.y+b)*T,H_=(a,b,w,h)=>solid(X(a)-w/2,Y(b)-h,w,h);prop(ART.mill,X(-6.7),Y(-1.9));H_(-7.5,-1.9,70,24);H_(-4.7,-1.9,30,10);
    for(const[a,b,v]of[[-1.9,-5.2,1],[1.9,-5.2,1],[10,-4.6,0],[10,5.4,1],[-10,5.4,0]])prop(ART.pillar[v],X(a),Y(b),16,8);
    for(const[a,b,v]of[[4,-5.2,0],[7,-5.2,1],[-8,5.6,1],[-4.4,5.8,2],[-1.4,5.8,0],[5.2,5.8,0],[8.2,5.8,1]])prop(ART.wall[v],X(a),Y(b),46,8);prop(ART.stone,X(-8.2),Y(2),26,8);prop(ART.stone,X(-6.9),Y(3.1),26,8)}
  DRUMSTONES.forEach(([a,b],i)=>prop(ART.menhir[i%2],px(a),b*T,24,10));
  prop(ART.slab,px(110.5),87.3*T,28,7);prop(ART.hand,px(34),73.4*T,44,14);prop(ART.red,px(TREE[0]),TREE[1]*T,16,8);for(const[a,b]of CAIRNS)prop(ART.cairn,px(a),b*T,16,7);
  for(const s of[-1,1])solid(px(76)+s*24-13,71.4*T-10,26,10);prop(ART.split,px(76),71.4*T);
  prop(ART.stall,STALL.x,STALL.y,52,14);prop(ART.anvil,ANVIL.x,ANVIL.y,40,10);solid(FIRE_AT.x-7,FIRE_AT.y-6,14,8);for(const o of STONES)solid(o.x-8,o.y-7,16,7);
  /* landmarks of the outer canyons */
  const big=(im,x,y)=>prop(im,px(x),y*T);
  for(const[x,y,v]of[[204,91,0],[210.6,98.4,1]]){big(ART.aque[v],x,y);for(const s of[-40,40])solid(px(x)+s-12,y*T-9,24,10)}
  for(const[x,y]of[[180.4,108.6],[185.6,107.4],[190.6,111],[181.6,115.6],[188.4,117],[178.8,112.4]])prop(ART.tree[x*5&1],px(x),y*T,10,6);
  for(const[x,y,f]of[[178.6,75.4,1],[187.4,75.4,0],[180.6,83.2,1],[186.4,83.4,0]])prop(ART.heron[f],px(x),y*T,24,10);
  for(const[x,y,v]of[[175.4,37.4,0],[179.6,36,1],[183.8,36,0],[187.4,38,1],[176,46.8,1],[187,46,0]])prop(ART.pillar[v],px(x),y*T,16,8);for(const[x,y,v]of[[177.5,36.6,0],[181.8,35.8,2],[185.6,36.6,1],[181,48,0],[184.4,47.8,1]])prop(ART.wall[v],px(x),y*T,46,8);
  for(let i=0;i<8;i++){if(i===2||i===6)continue;const a=i*TAU/8;prop(ART.menhir[i&1],px(197+Math.cos(a)*6.4),(158.6+Math.sin(a)*5)*T,24,10)}prop(ART.slab,px(197),158.4*T,28,7);
  prop(ART.split,px(112),153.6*T);for(const s of[-1,1])solid(px(112)+s*24-13,153.6*T-10,26,10);for(const[x,y,v]of[[105.4,154.6,1],[118.6,156.4,0],[107,162.6,0],[117,162,1]])prop(ART.pillar[v],px(x),y*T,16,8);
  for(const[x,y,v]of[[20,155.6,0],[23.4,154.6,1],[27,154.6,0],[30.4,156,2],[20.4,166.4,1],[29.4,166.2,0]])prop(ART.wall[v],px(x),y*T,46,8);for(const[x,y]of[[21.6,158.4],[29.4,160]])prop(ART.stone,px(x),y*T,26,8);prop(ART.pillar[1],px(17.4),158.2*T,16,8);prop(ART.pillar[0],px(32.6),162.6*T,16,8);
  for(const s of SPAWNS)for(let k=0;k<4&&blocked_(px(s[1]),s[2]*T,13);k++){s[1]=(s[1]+s[3])/2;s[2]=(s[2]+s[4])/2}      // where a bank is too narrow, nearer to the stream
  mapArt()}

/* ---------- ground: painted in 128 px pieces when they first come into view, then kept ---------- */
const TILE=128,GROUND=new Map(),rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),PAL={};
for(const[k,l]of Object.entries({rock:['#3f1f1a','#5a2c21','#74402c','#8f553a','#ad704c','#c98d63'],top:['#173a26','#21502f','#2f6838','#438044','#5f9a50','#86b862'],shal:['#3f7f80','#4a8f8b','#5b9f96','#74b3a4'],deep:['#1c4f63','#225b6e','#2a687a'],bed:['#7a5f49','#8a6d52','#6b5342'],clay:['#6d4c3a','#8a644c','#9b745a','#ab8569'],dry:['#8f7860','#a08a6e','#b19b7c','#7f6a55'],foam:['#cfece6'],flag:['#5f564f','#8b8278','#988f84','#a59c90','#b6ad9f'],leaf:['#93303a','#bf4a48','#e07a5c'],moss:['#4f7a3e','#6a9648','#86ad5c'],plank:['#8a5f3c','#9d7049','#7a5233','#5a3a26']}))PAL[k]=l.map(rgb);
const FACE=64;
function paint(ci,cj){
  const M=looks(),near_=BRIDGES.filter(b=>Math.abs(b.x*T-(ci+.5)*TILE)<TILE&&Math.abs(b.y*T-(cj+.5)*TILE)<TILE),[c,x]=mk(TILE,TILE),im=x.createImageData(TILE,TILE),Q=im.data,ox=X0+ci*TILE,oy=cj*TILE,cl=(X,Y)=>read(M,X,Y)>0;
  const mx=(ci+.5)*TILE/T,my=(cj+.5)*TILE/T,yard=yardEdge(mx,my)<6,bowl=Math.abs(mx-DRUM.x)<17&&Math.abs(my-DRUM.y)<14,lawn=GRASS.find(q=>Math.abs(q.x-mx)<q.r+5&&Math.abs(q.y-my)<q.r+5);let q_=0;
  for(let b=0;b<TILE;b++)for(let a=0;a<TILE;a++){const X=ox+a,Y=oy+b,tx=(X-X0)/T,ty=Y/T,g_=read(M,X,Y),gr=hsh(X>>1,Y>>1);let col,shadeK=1;
    if(g_>0){let d=0;if(g_<4)while(d<FACE&&cl(X,Y+d))d+=4;else d=FACE;
      if(d<FACE){                                                        // the sheer face: bands of red rock, green spilling over the top
        const drip=5+vn(tx*1.9,ty*.05+3)*30+vn(tx*6,2)*7,top_=FACE-d;
        if(top_<drip){const v=vn(tx*3.1,ty*2.2)+(gr-.5)*.3;col=PAL.top[clamp(Math.round(v*3.2+(top_<4?1.6:.5)-(top_>drip-3?1.6:0)),0,5)]}
        else{const s=vn(tx*.5+Math.sin(ty)*.2,(Y+vn(tx*.6,9)*14)*.11)*2.6+vn(tx*3.2,ty*.8)*1.5;col=PAL.rock[clamp(Math.round(s+(d>42?.9:d>20?.4:-.4)+(vn(tx*2.2,5+cj)>.8?-1:0)),0,5)]}
        if(d<=4)col=PAL.rock[0]}
      else{const h=(p,q)=>vn(p*.75,q*.9)*.62+vn(p*2.1,q*2.4)*.38,v=h(tx,ty),l=v-h(tx-.18,ty-.3);                       // the plateau: treetops and moss, never to be reached
        col=PAL.top[clamp(Math.round(v*2.6+l*7+(gr-.5)*.7+.5),0,5)];if(g_<.2)col=PAL.rock[gr<.5?3:4];else if(g_<.55)col=PAL.top[gr<.4?3:4]}}
    else{const w=clamp(read(D,X,Y)*1.25-.1,0,1),dr=read(A,X,Y),n=vn(tx*1.3,ty*1.3);let up=0;while(up<14&&!cl(X,Y-up))up+=3;
      const br=near_.find(b=>spans(b,tx,ty)),below=!br&&near_.some(b=>spans(b,tx,ty-.3));
      if(br){const p=tx-br.x,q=ty-br.y,u=(p*br.ax+q*br.ay)*T+99,v=Math.abs(q*br.ax-p*br.ay);col=PAL.plank[v>.53?3:u%5<1?3:(u/5|0)%3]}
      else if(dr>.5&&yard&&yardEdge(tx,ty)+(vn(tx*.9,ty*.9+5)-.35)*2.2<0){                      // the mill yard: worn flagstones, grass in the joints
        const r=Math.floor(ty/.875),u=tx/1.25+(r&1)*.5,i=Math.floor(u),fx=u-i,fy=ty/.875-r,j=fx<.07||fy<.09,s=hsh(i,r),gone=s<.07;col=gone?PAL.dry[gr<.5?0:2]:j?(vn(tx*1.1,ty*1.1)>.5?PAL.moss[gr<.5?0:1]:PAL.flag[0]):PAL.flag[fy<.2||fx<.13?4:s<.3?1:s<.68?2:3];if(!j&&!gone&&vn(tx*4,ty*4+2)>.86)col=PAL.flag[1]}
      else if(dr>.5&&bowl&&(q_=from(DRUM,tx,ty,1.1)+(vn(tx*1.2,ty*1.2)-.5)*(q_>6.4?.9:.22))<8.2){const v=vn(tx*2.4,ty*2.4),groove=(q_+.25)%2.05<.24;col=groove?PAL.clay[0]:PAL.clay[clamp(Math.round(1.4+v*1.5+(gr-.5)*.7-(q_>7.2&&gr<.5?1:0)),1,3)]}
      else if(dr>.5&&lawn&&(q_=Math.hypot(tx-lawn.x,(ty-lawn.y)*1.15)+(vn(tx*1.4,ty*1.4)-.5)*1.5)<lawn.r&&(lawn.k==='red'||q_>2.1)){const v=vn(tx*2.2,ty*2.2+3);col=PAL.moss[clamp(Math.round(v*2+(gr-.5)*1.1),0,2)];if(lawn.k==='red'&&hsh((X>>1)+91,(Y>>1)+17)<.17*(1.15-q_/lawn.r))col=PAL.leaf[gr<.4?0:gr<.75?1:2]}
      else if(dr>.5&&g_>-1&&vn(tx*1.7,ty*1.7+9)>.42+(-g_)*.4)col=PAL.moss[gr<.3?0:gr<.75?1:2];
      else if(dr>.5){const s=vn(tx*2.4,ty*2.4);col=PAL.dry[dr<.75?3:Math.abs(s-.5)<.05?3:gr<.3?0:gr<.8?1:2]}
      else{const s=vn(tx*2.6+4,ty*2.6),stone=s>.7&&w<.6,p=stone?PAL.bed[gr*3|0]:PAL.shal[clamp(Math.round(n*2.4+(gr-.5)*.8+(g_>-.5?.8:0)),0,3)],q=PAL.deep[clamp(Math.round(n*2+(gr-.5)*.6),0,2)],k=Math.round(w*5)/5,m=stone?.45:0;
        col=[0,1,2].map(i=>mix(mix(p[i],PAL.shal[1][i],m),q[i],k));if(g_>-.17&&vn(tx*3,ty*3+cj)>.34||dr>.36&&gr<.7)col=PAL.foam[0]}
      if(below&&dr<=.5)shadeK=.6;else if(up<14)shadeK=.62+.38*up/14;else if(g_>-.45)shadeK=.9}
    const o=(b*TILE+a)*4;Q[o]=col[0]*shadeK;Q[o+1]=col[1]*shadeK;Q[o+2]=col[2]*shadeK;Q[o+3]=255}
  x.putImageData(im,0,0);return c}
function ground(){
  if(under()){uground();window.Gorge?.flat(cam.x,cam.y);window.Brook?.flat(cam.x,cam.y);return}if(!G)build();const cx=Math.round(cam.x),cy=Math.round(cam.y);
  for(let j=Math.max(0,Math.floor((cy-4)/TILE));j<=Math.min(Math.ceil(H*T/TILE)-1,Math.floor((cy+VH+4)/TILE));j++)for(let i=Math.max(0,Math.floor((cx-4-X0)/TILE));i<=Math.min(Math.ceil(W*T/TILE)-1,Math.floor((cx+VW+4-X0)/TILE));i++){
    const k=key(i,j);let c=GROUND.get(k);if(!c)GROUND.set(k,c=paint(i,j));g.drawImage(c,X0+i*TILE,j*TILE)}
  water(cx,cy);window.Gorge?.flat(cx,cy)}
/* the current: short glints and now and then a petal, all of them drifting the way the water runs. Only what the camera sees */
function water(cx,cy){const M=looks(),q=15,i0=Math.floor((cx-X0)/q),j0=Math.floor(cy/q),i1=Math.ceil((cx+VW-X0)/q),j1=Math.ceil((cy+VH)/q);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const h=hsh(i,j),x0=X0+(i+hsh(i+9,j))*q,y0=(j+hsh(i,j+9))*q;if(cell(M,x0,y0)>-.3||cell(A,x0,y0)>.3)continue;
    const w=cell(D,x0,y0),fx=cell(FX,x0,y0),fy=cell(FY,x0,y0),t=(time*(.22+w*.3)+h*7)%1,petal=h>(S.boss?.78:.9),go=petal?46:20+w*16,x=x0+fx*(t-.5)*go,y=y0+fy*(t-.5)*go;if(cell(M,x,y)>-.12||cell(A,x,y)>.4||cell(B,x,y)>0)continue;
    g.globalAlpha=Math.sin(t*Math.PI)*(petal?.95:.3+w*.25);
    if(petal){R(g,h>.95?'#f2a6b8':'#b8d86a',x,y,2,2);R(g,'#ffffff',x,y,1,1)}else{const l=3+h*5|0,s=Math.sin(time*3+h*20)>0?1:0;Math.abs(fx)>Math.abs(fy)?R(g,'#d6f4ee',x,y+s,l,1):R(g,'#d6f4ee',x+s,y,1,l)}}
  g.globalAlpha=1}
function ahead(){if(!G)return;const cx=Math.floor((P.x-X0)/TILE),cy=Math.floor(P.y/TILE);let best=null,bd=1e9;
  for(let j=Math.max(0,cy-4);j<=Math.min(Math.ceil(H*T/TILE)-1,cy+4);j++)for(let i=Math.max(0,cx-6);i<=Math.min(Math.ceil(W*T/TILE)-1,cx+6);i++)if(!GROUND.has(key(i,j))){const d=(i-cx)**2+(j-cy)**2*1.8;if(d<bd){bd=d;best=[i,j]}}
  if(best)GROUND.set(key(...best),paint(...best))}

/* ---------- enemies: made for narrow water. Each has its own beat ---------- */
Object.assign(f2.E,{
  skimmer:{name:'REED SKIMMER',many:'REED SKIMMERS',hp:780,dmg:34,speed:80,r:8,xp:150,col:[22,34],sight:96,drop:['thornleaf',.5],brain:skimmer},
  heron:{name:'CLIFF HERON',many:'CLIFF HERONS',hp:940,dmg:44,speed:44,r:9,xp:180,col:[28,42],sight:116,drop:['mistpelt',.4],brain:heron},
  lily:{name:'DROWNING LILY',many:'DROWNING LILIES',hp:1150,dmg:34,speed:0,r:11,xp:190,col:[30,46],sight:118,drop:['moonbloom',.5],heavy:true,brain:lily},
  snapper:{name:'MOSS SNAPPER',many:'MOSS SNAPPERS',hp:1450,dmg:46,speed:28,r:13,xp:260,col:[40,60],sight:84,drop:['hushsilver',.7],heavy:true,brain:snapper}});
const later=(e,t,fn)=>(e.queue||(e.queue=[])).push({t,fn}),toP=e=>Math.atan2(P.y-e.y,P.x-e.x);
function lane(e,a,len,w,tell,dmg,go){e.face=Math.cos(a)>0?'r':'l';Attacks.add({owner:e,style:'tide',kind:'lane',x:e.x,y:e.y,ang:a,len,w,tell,dmg});if(go)later(e,tell,()=>{e.motion={vx:Math.cos(a)*(len-14)/.17,vy:Math.sin(a)*(len-14)/.17,t:.17};beep(150,.14,'sawtooth',.04,90)})}
/* quick, quick, pause: two slanting dashes, then one straight through you */
function skimmer(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<106){const s=Math.random()<.5?.7:-.7;lane(e,toP(e)+s,52,16,.4,Math.round(C.dmg*.75),true);later(e,.64,()=>lane(e,toP(e)-s*.6,58,16,.34,Math.round(C.dmg*.75),true));later(e,1.22,()=>lane(e,toP(e),clamp(Math.hypot(P.x-e.x,P.y-e.y)+34,60,118),18,.48,C.dmg,true));busy(2.4)}
  else if(d>70)walk(e.cx*C.speed,e.cy*C.speed);else{const s=Math.sin(e.anim*.4)>0?1:-1;walk(-e.cy*C.speed*.6*s,e.cx*C.speed*.6*s)}}
/* patience: it stands still for a long moment, then strikes once, far. Every third time it strikes three times, fast */
function heron(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<42){Attacks.add({owner:e,style:'tide',kind:'cone',x:e.x,y:e.y,ang:toP(e),half:1.1,r:50,tell:.55,dmg:Math.round(C.dmg*.65)});busy(1.2)}
  else if(e.t<=0&&d<128){e.step_=(e.step_||0)+1;if(e.step_%3){lane(e,toP(e),132,15,1.05,C.dmg);busy(1.75)}else{for(let i=0;i<3;i++)later(e,i*.42,()=>lane(e,toP(e),112,14,.4,Math.round(C.dmg*.6)));busy(2.3)}}
  else if(d<58)walk(-e.cx*C.speed,-e.cy*C.speed);else if(d>112)walk(e.cx*C.speed,e.cy*C.speed)}
/* rooted in the narrowest spots: three spouts that follow you, then a wheel of seeds with one gap in it */
function lily(e,dt,{d,C,busy}){if(e.t>0||d>150)return;e.step_=(e.step_||0)+1;
  if(e.step_%2){for(let i=0;i<3;i++)later(e,i*.46,()=>Attacks.add({owner:e,style:'tide',x:P.x,y:P.y,r:20,tell:.72,dmg:C.dmg}));busy(2.5)}
  else{const gap=toP(e)+(Math.random()<.5?.5:-.5);Attacks.add({owner:e,style:'tide',x:e.x,y:e.y,r:30,tell:.7,dmg:C.dmg});later(e,.7,()=>{for(let i=0;i<14;i++){const a=i*TAU/14;if(angDiff(a,gap)>.42)f2.shoot(e,a,Math.round(C.dmg*.7),96)}beep(380,.2,'triangle',.05,-180)});busy(2.1)}}
/* slow jaws up close; from afar it draws in its head and comes down the canyon like a wheel, twice */
function snapper(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<50){const a=toP(e);for(const[o,q,t]of[[-.35,0,.65],[.35,.6,.45]])Attacks.add({owner:e,style:'rock',kind:'cone',x:e.x,y:e.y,ang:a+o,half:.8,r:54,delay:q,tell:t,dmg:Math.round(C.dmg*.7)});busy(1.9)}
  else if(e.t<=0&&(e.roll=(e.roll??1)-dt)<=0&&d<140){e.roll=3;lane(e,toP(e),142,30,.85,C.dmg,true);later(e,1.5,()=>lane(e,toP(e),142,30,.7,C.dmg,true));busy(3.1)}
  else if(d>28)walk(e.cx*C.speed,e.cy*C.speed)}

Object.assign(Attacks.MOVES,{
  stitch:{title:'NEEDLE STITCH',dur:2.7,run(e,o){let a=toP(e);const s=Math.random()<.5?1:-1;for(let i=0;i<5;i++)later(e,i*.44,()=>{const b=toP(e)+s*(i%2?.6:-.6)*(i<4?1:0);lane(e,b,i<4?74:128,16,.38,o.dmg,true)})}},
  ripples:{title:'WIDENING RIPPLES',dur:2.4,run(e,o){[[0,34],[50,78],[94,120]].forEach(([r0,r],i)=>Attacks.add({owner:e,style:'tide',kind:r0?'ring':'circle',x:e.x,y:e.y,r0,r,delay:i*.4,tell:.8,dmg:o.dmg}))}},
  patience:{title:'THE LONG WAIT',dur:3,run(e,o){for(const s of[-.42,0,.42])Attacks.add({owner:e,style:'tide',kind:'lane',x:e.x,y:e.y,ang:toP(e)+s,len:170,w:18,tell:1.25,dmg:Math.round(o.dmg*1.15)});for(let i=0;i<3;i++)later(e,1.55+i*.4,()=>lane(e,toP(e),150,15,.42,Math.round(o.dmg*.8)))}},
  featherfall:{title:'FEATHER FALL',dur:2.6,run(e,o){for(let w=0;w<3;w++)later(e,.4+w*.6,()=>{const a=toP(e);for(let i=-2;i<=2;i++)o.shoot(e,a+i*.24+(w%2)*.12,Math.round(o.dmg*.65),118)})}},
  /* ---- Morvane: walls of water with one gap, a pull toward the claws, spouts, and the claws themselves ---- */
  surge:{title:'RISING SURGE',dur:3.4,run(e,o){const A_=o.arena,n=7,h=(A_.y1-A_.y0)/n;let gap=clamp(Math.floor((P.y-A_.y0)/h)+(Math.random()<.5?1:-1),0,n-1);const waves=o.enraged?4:3;for(let w=0;w<waves;w++){for(let i=0;i<n;i++)if(i!==gap)Attacks.add({owner:e,style:'tide',kind:'lane',x:A_.x0,y:A_.y0+(i+.5)*h,ang:0,len:A_.x1-A_.x0,w:h-3,delay:w*1.05,tell:w?1:1.25,dmg:o.dmg});gap=clamp(gap+(Math.random()<.5?1:-1),0,n-1)}e.castT=waves*1.05+.5}},
  whirl:{title:'WHIRLPOOL',dur:3.3,run(e,o){[[0,58],[58,112],...(o.enraged?[[112,168],[0,58]]:[])].forEach(([r0,r],i)=>Attacks.add({owner:e,style:'tide',kind:r0?'ring':'circle',x:e.x,y:e.y,r0,r,delay:i*.62,tell:1.45,dmg:o.dmg}))}},
  spouts:{title:'SPOUTS',dur:2.9,run(e,o){const A_=o.arena;for(let i=0;i<(o.enraged?15:11);i++)later(e,i*.17,()=>{const own=i%3===0;Attacks.add({owner:e,style:'tide',x:own?P.x:rand(A_.x0+30,A_.x1-30),y:own?P.y:rand(A_.y0+30,A_.y1-30),r:own?25:30,tell:.85,dmg:o.dmg})})}},
  claws:{title:'CLOSING CLAWS',dur:2.9,run(e,o){for(let k=0;k<2;k++)later(e,k*1.35,()=>{const a=toP(e);for(const s of[-1,1])for(let i=0;i<2;i++)Attacks.add({owner:e,style:'tide',kind:'cone',x:e.x,y:e.y,ang:a+s*(1.15-i*.62),half:.32,r:120,delay:i*.3,tell:.75,dmg:o.dmg});later(e,.95,()=>lane(e,a,150,26,.5,o.dmg,true))})}}});
Object.assign(Attacks.SETS,{needlewake:['stitch','ripples'],oldstilts:['patience','featherfall'],undertow:['surge','whirl','spouts','claws']});
f2.BOSSES.undertow={name:'MORVANE, THE UNDERTOW',short:'MORVANE',hp:13500,r:20,speed:44,contact:30,col:1500,xp:3400,pool:['cleave','slam','volley','charge'],two:'THE LOCK FLOODS',power:52};
f2.ATK.undertow={cleave:{tell:.75,r:88,half:1.05,dmg:56},slam:{tell:.95,r:68,dmg:58},ring:{tell:.85,r:140,dmg:52},volley:{tell:.75,dmg:34},charge:{tell:.7,time:.5,speed:255,dmg:56}};

const ELITES={needlewake:{type:'skimmer',n:'kk',name:'NEEDLEWAKE',hp:4700,dmg:42,speed:84,xp:1250},oldstilts:{type:'heron',n:'mm',name:'OLD STILTS',hp:5100,dmg:46,speed:46,xp:1300}};
/* one to a canyon, two in the long ones. None near a waystone, and none on the last stretch: the quiet there is a hint too */
const ORDER=['skimmer','lily','heron','skimmer','snapper','heron','lily','skimmer','snapper'];
const SPAWNS=RIVERS.flatMap((r,i)=>r.b==='sink'||r.a==='L'||r.b==='L'||QUIET.includes(r.a)||QUIET.includes(r.b)?[]:[.5,...(hsh(i,21)<.34?[.82]:[])].map((k,j)=>{const t=ORDER[(i*2+j*5)%ORDER.length];return[t,...beside(r,k,t==='lily'?0:hsh(i,31)<.5?1.5:-1.5),...along(r,k)]})).filter(([,x,y])=>!PLACES.some(p=>(p.dry||p.n==='kk'||p.n==='mm')&&from(p,x,y)<p.r+4));
/* camps of the outer canyons: [place, kinds, the chest they guard]. One group to a clearing, none where a waystone stands */
const PACKS=[['ferns',['skimmer','heron','skimmer']],['aque',['snapper','skimmer','skimmer'],'r11'],['mirror',['skimmer','lily','heron']],['terrace',['snapper','snapper','heron'],'r14'],['twin',['heron','lily','heron']],
  ['ring',['snapper','skimmer','skimmer'],'r16'],['reeds',['skimmer','skimmer','lily']],['south',['lily','skimmer','lily']],['moss',['snapper','heron','snapper'],'r20'],['spring',['skimmer','heron','skimmer']]];
/* room to fight (the user's rule, see populate in floor2.js): SPACE px between two groups, OWN around a strong foe */
const SPACE=265,OWN=320;
/* what comes first keeps its place: Boomwell and the two strong foes, whose ground stays empty when they are gone, then the camps, then single foes where there is room */
function crew(){const list=[],taken=[],claim=(x,y,r)=>taken.push({x,y,r}),free=e=>taken.every(q=>Math.hypot(q.x-e.x,q.y-e.y)>=Math.max(SPACE,q.r))&&!STONES.some(o=>Math.hypot(o.x-e.x,o.y-e.y)<130),add=(id,l)=>{for(const e of l){e.pack=id;claim(e.x,e.y,SPACE);list.push(e)}};
  claim(px(DRUM.x),DRUM.y*T,OWN);if(!S.drum&&window.Brook)list.push(Object.assign(Brook.boomwell(),{pack:'drum'}));
  for(const id in ELITES){const n=N[ELITES[id].n];claim(px(n[0]),n[1]*T,OWN);if(!S.elites.includes(id))list.push(Object.assign(elite(id),{pack:id}))}
  for(const[id,kinds,chest]of PACKS){if(chest&&f2.taken(CHESTS.find(c=>c.id===chest)))continue;const p=PLACES.find(p=>p.id===id),l=[];
    for(let i=0;i<kinds.length;i++)for(let k=0;k<30;k++){const a=.5+i*TAU/kinds.length+k*.37,q=(p.r*.5+k%3*.9)*T,x=px(p.x)+Math.cos(a)*q,y=(p.y+(p.pool?1.6:0))*T+Math.sin(a)*q*.8;
      if(blocked_(x,y,14)||kinds[i]!=='lily'&&read(A,x,y)<.6||l.some(o=>Math.hypot(o.x-x,o.y-y)<60))continue;l.push(make(kinds[i],x,y,chest?{group:chest}:{}));break}
    add(id,l)}
  SPAWNS.forEach(([t,x,y],n)=>{const e=make(t,px(x),y*T);if(free(e))add('gorge'+n,[e])});return list}
const make=(type,x,y,o)=>Object.assign(f2.make(type,x,y),{f3:true,look:type},o);
function elite(id){const E_=ELITES[id],e=make(E_.type,px(N[E_.n][0]),(N[E_.n][1]+1.6)*T);e.C={...f2.E[E_.type],name:E_.name,hp:E_.hp,dmg:E_.dmg,speed:E_.speed,xp:E_.xp,sight:150,col:[110,160]};e.hp=e.max=tough(E_.hp,4);e.r=12;e.elite=e.look=id;
  e.fell=()=>{S.elites.push(id);coins+=450;inv.potion+=2;inv.hushsilver=(inv.hushsilver||0)+4;const m=id==='needlewake'?'lampsilk':'mistpelt';inv[m]=(inv[m]||0)+4;num(P.x,P.y-42,'+450 MARKS','#ffd45e');num(P.x,P.y+8,'+4 HUSHSILVER','#fff3d6');num(P.x,P.y+18,'+4 '+ITEMS[m].name,'#fff3d6');say(E_.name+' FALLS');sfx.up()};return e}
let ending=0,step_=0,wait=0,wasDeep=false;
function morvane(){const e=f2.boss('undertow',HOME.x,HOME.y);return Object.assign(e,{f3:true,look:'undertow',arena:ARENA,here:inArena,
  fell(){S.boss=true;inv.gpotion=(inv.gpotion||0)+3;inv.hushsilver=(inv.hushsilver||0)+8;ending=1.6;num(P.x,P.y+8,'+ UNDERTOW PEARL','#7fe3f0');banner={s:'FLOOR 4 CLEARED',t:-1.5,small:true,col:'#ffd45e'}}})}
const flooded=()=>inArena()&&f2.state.enemies.some(e=>e.boss2==='undertow'&&!e.dead&&e.phase===2);
for(const id in ELITES)f2.born[id]={at:'f4',make:()=>Object.assign(elite(id),{pack:id}),had:()=>S.elites.includes(id)};
f2.born['boss:drum']={at:'f4',make:()=>Object.assign(Brook.boomwell(),{pack:'drum'}),had:()=>S.drum};f2.born['boss:undertow']={at:'under',make:morvane,had:()=>S.boss};
/* floor2 calls this on every teleport, after floor3.js has taken away every foe marked f3 */
function arrive(){ending=0;if(!inside())return;const l=f2.state.enemies;
  if(under()){if(!S.boss)for(const[t,x,y]of[['skimmer',30,36],['heron',38,21.4],['snapper',47,21.6],['skimmer',53.6,29],['lily',33,43.4],['snapper',31.6,52],['lily',50.6,53.4],['heron',21,44.4],['skimmer',62.4,36],['snapper',68,40.4],['heron',68,24]])l.push(make(t,ux(x),y*T,{depth:true,pack:'u'+x}));if(!S.boss)l.push(morvane());return}
  if(!G)build();l.push(...crew())}

/* ---------- travel and things to use ---------- */
const enter=()=>{f2.place(px(75),127.6*T,'up');f2.state.area=name_();banner={s:'FLOOR 4: FERNFALL',t:-1,small:true,col:'#a5e27a'};save()};
const wake=()=>{if(!f2.state.on)f2.enter();f2.place(STONES[0].x,STONES[0].y+16,'down')};
const descend=()=>f2.place(IN_AT.x,IN_AT.y,'down'),ascend=()=>f2.place(DOOR.x,DOOR.y+22,'down'),toBoss=()=>f2.place(OUT.x,OUT.y-34,'up'),read_=(...l)=>Scenes.play(l.map(s=>({say:[null,s]})));
function spot(){
  if(under()){
    if(inArena()){if(near({x:OUT.x,y:OUT.y-8},28))return S.boss?{o:OUT,dy:44,s:'LEAVE',fn:()=>f2.fade(ascend)}:{o:OUT,dy:44,note:'SEALED',fn(){say('THE LOCK IS SHUT BEHIND YOU','#ffb0a0')}};
      if(S.boss&&near({x:UP.x,y:UP.y+10},32))return{o:UP,dy:-14,s:'FLOOR 5',fn:()=>f2.fade(Floor5.enter)};return null}
    if(near({x:EXIT.x,y:EXIT.y+10},26))return{o:EXIT,dy:58,s:'LEAVE',fn:()=>f2.fade(ascend)};
    if(near({x:THRONE.x,y:THRONE.y+10},28))return{o:THRONE,dy:60,s:S.boss?'THE DROWNED LOCK':'OPEN THE LOCK',fn:()=>f2.fade(toBoss)};
    const b=window.Brook?.spot();if(b)return b;
  }else{
    if(near({x:STAIRS.x,y:STAIRS.y-6},26))return{o:STAIRS,dy:54,s:'FLOOR 3',fn:()=>f2.fade(()=>f2.place(Labyrinth.stairsUp.x,Labyrinth.stairsUp.y+44,'down'))};
    const o=STONES.find(o=>near(o,24));if(o)return{o,dy:52,s:awake(o)?'WAYSTONE':'WAKE THE STONE',fn(){P.state='idle';if(awake(o)){openMenu('f4way');return}S.stones.push(o.id);sfx.up();sparks(o.x,o.y-30,30,['#7fe3f0','#fff'],90);say('WAYSTONE AWAKE: '+o.name,'#a8e6ff');save()}};
    const b=window.Brook?.spot();if(b)return b;      // people and secrets, see brook.js
    if(near(STALL,34))return{o:STALL,dy:56,s:'SUPPLIES',fn(){P.state='idle';openMenu('f2shop')}};
    if(near(ANVIL,32))return{o:ANVIL,dy:42,s:'FORGE',fn(){P.state='idle';openMenu('f2smith')}};
    if(near(FIRE_AT,26))return{o:FIRE_AT,dy:34,s:'COOK',fn(){P.state='idle';openMenu('f2cook')}};
    if(S.found&&near({x:DOOR.x,y:DOOR.y+12},24))return{o:DOOR,dy:56,s:'ENTER',fn:()=>f2.fade(descend)}}
  const q=window.Gorge?.spot();if(q)return q;      // side quests, see gorge.js
  const c=CHESTS.find(c=>!f2.taken(c)&&near(c,22));if(c)return{o:c,dy:36,s:'OPEN',fn:()=>f2.openChest(c)};
  const n=outdoors()&&NODES.find(n=>n.cd<=0&&near(n,20));if(n)return{o:n,dy:28,s:'GATHER',fn:()=>f2.gather(n)};
  return null}

/* ---------- goals. The way down has a line in the log but never an arrow, not even once you know it (user's rule) ---------- */
const nearest=l=>l.reduce((b,o)=>!b||Math.hypot(o.x-P.x,o.y-P.y)<Math.hypot(b.x-P.x,b.y-P.y)?o:b,null),names=()=>f2.state.enemies.filter(e=>ELITES[e.elite]&&!e.dead);
function quests(){const out=[];
  if(S.boss&&window.Floor5&&!Floor5.known)out.push({id:'f4:up',name:'THE STAIRS UP',note:'BEHIND MORVANE\'S THRONE',row:'CLIMB TO FLOOR 5',to:()=>inArena()?UP:under()?{x:THRONE.x,y:THRONE.y+8}:{x:DOOR.x,y:DOOR.y+8}});
  if(under()){if(!S.boss)out.push({id:'f4:down',name:'THE SUNKEN CITY',note:'FIND WHAT HOLDS THE WATER BACK',row:'THE SUNKEN CITY',to:()=>inArena()?f2.state.enemies.find(e=>e.boss2&&!e.dead)||null:{x:THRONE.x,y:THRONE.y+8}});out.push(...window.Gorge?.quests()||[]);return out}
  const three=STONES.slice(0,3),n=three.filter(awake).length;if(n<3)out.push({id:'f4:stones',name:'SLEEPING WAYSTONES',note:n+'/3 AWAKE',row:'WAYSTONES',v:n+'/3',to:()=>nearest(three.filter(o=>!awake(o)))});      // the two in the outer canyons are extra
  if(!S.drum&&window.Brook)out.push({id:'f4:drum',name:'THE DRUM IN THE CLIFFS',note:near(Brook.LAIR,200)?'DEFEAT BOOMWELL':'SOMETHING BEATS. FOLLOW THE SOUND - NO ARROW',row:'THE DRUM IN THE CLIFFS',still:true,to:()=>near(Brook.LAIR,200)?Brook.boss():null});
  if(S.elites.length<2)out.push({id:'f4:names',name:'TERRORS OF THE GORGE',note:S.elites.length+'/2 DEFEATED',row:'STRONG FOES',v:S.elites.length+'/2',to:()=>nearest(names())});
  if(!S.boss)out.push({id:'f4:down',name:'WHERE THE WATER GOES',note:S.found?'YOU HAVE FOUND THE WAY':'SO MUCH OF IT, AND NO LAKE - NO ARROW',row:'WHERE THE WATER GOES',still:true,to:()=>null});
  out.push(...window.Gorge?.quests()||[]);return out}
const rows=()=>quests().map(q=>[q.row,q.v||'',false,q.id]);

/* ---------- hooks ---------- */
const base={update,interact,drawMenu};
interact=function(){if(!inside()||dialog)return base.interact();if(P.dead||f2.state.fade)return;const s=spot();if(s)s.fn()};
const hint=(id,s)=>{if(S.seen.includes(id)||banner)return;S.seen.push(id);banner={s,t:-1.6,small:true,col:'#a8e6ff'}};
const splash=(x,y,n)=>{for(let i=0;i<n;i++)parts.push({x:x+rand(-5,5),y:y+rand(-2,1),vx:rand(-26,26),vy:rand(-46,-16),g:170,t:0,life:rand(.2,.4),c:i%2?'#e8fbf6':'#a9dcd8',s:Math.random()<.3?2:1})};
update=function(dt){
  if(outdoors()&&G)for(const e of f2.state.enemies)if(!e.aggro&&!e.dead&&!e.prop)e.blind=near(e,160)?!sees(e):false;
  base.update(dt);if(!inside())return;if(outdoors())ahead();
  if(dialog||menu||f2.state.fade||P.dead||hitstop>0)return;
  if(under()){
    if(!S.seen.includes('under')){S.seen.push('under');save();P.state='idle';{const h=[P.x,P.y-8];Scenes.play([{wait:.3},{say:[null,'The stair ends in the open. The river stands over you like a sky, and does not fall.']},{pan:[FOUNTAIN.x,FOUNTAIN.y-10],t:2.4},{say:[null,'Under it lies a city. Every roof is still on, every street is dry, and there is nobody in it.']},{say:[null,'Someone built all this at the bottom of a river. Something still holds the water back.']},{pan:h,t:1.4}])};return}
    if(ending>0&&(ending-=dt)<=0){P.state='idle';const h=[P.x,P.y-8];Scenes.play([{wait:.3},{pan:[UP.x,UP.y+20],t:1.2},{run(){shake=6;sfx.up();sparks(UP.x,UP.y,30,['#7fe3f0','#fff'],90)}},{say:[null,'The gates open one after another, and the river remembers where it was going.']},{say:[null,'Over the city, the water stays where it is.']},{pan:h,t:1}]);return}
    /* the whirlpool drags you in until it breaks */
    const b=inArena()&&f2.state.enemies.find(e=>e.boss2&&!e.dead);if(b)b.look=b.phase===2?'undertow2':'undertow';if(b&&b.casting==='WHIRLPOOL'&&b.castT>1.7&&P.state!=='dodge'){const d=Math.hypot(b.x-P.x,b.y-P.y)||1;if(d>30)move(P,(b.x-P.x)/d*30*dt,(b.y-P.y)/d*30*dt)}
    if(flooded()&&P.state==='walk'&&(step_-=dt)<0){step_=.16;splash(P.x,P.y,2)}return}
  explore();
  if(!S.found&&behind((P.x-X0)/T,P.y/T)){S.found=true;for(const k of[...GROUND.keys()]){const i=Math.floor(k/1000),j=k-i*1000;if(Math.abs((i+.5)*TILE/T-34)<9&&(j+.5)*TILE/T>14&&(j+.5)*TILE/T<42)GROUND.delete(k)}mapArt();sfx.up();shake=3;for(let i=0;i<16;i++)parts.push({x:P.x+rand(-14,14),y:P.y-rand(4,40),vx:rand(-20,20),vy:rand(-6,20),g:26,t:0,life:rand(.7,1.4),c:LEAF[1+i%4],s:2});say('THE VINES CLOSE BEHIND YOU','#a5e27a');save()}
  if(!S.seen.includes('arrival')){S.seen.push('arrival');save();P.state='idle';const h=[P.x,P.y-8];Scenes.play([{wait:.4},{pan:[px(75),112*T],t:2.2},{say:[null,'The fourth floor. Cliffs as high as towers, green from top to bottom, and a stream beside every path.']},{say:[null,'The water is all going somewhere. A whole floor of streams, and nowhere on it a lake.']},{pan:h,t:1.5}]);return}
  /* wading: splashes, a gentle push in the deep parts, and a sound when you step into one */
  const w=wet(P.x,P.y),dp=deep(P.x,P.y),moving=P.state==='walk'||P.state==='dodge';
  if(w&&moving&&(step_-=dt)<0){step_=P.state==='dodge'?.04:dp>.5?.13:.2;splash(P.x,P.y,dp>.5?4:2)}
  if(dp>.5&&!wasDeep){beep(150,.16,'sine',.035,-70);splash(P.x,P.y,6);hint('deep','DEEP WATER SLOWS YOU, AND IT PUSHES')}wasDeep=dp>.5;
  if(w&&(P.state==='walk'||P.state==='idle')){const v=dp>.5?11:near(at(34,36),60)?5:0;if(v)move(P,cell(FX,P.x,P.y)*v*dt,cell(FY,P.x,P.y)*v*dt)}
  for(const e of f2.state.enemies)if(e.aggro&&!e.dead&&(e.motion||Math.random()<dt*3)&&near(e,300)&&wet(e.x,e.y))splash(e.x,e.y,e.motion?2:1);
  if(near(STONES[0],200))hint('town','HESSA AND GARRICK CAME UP AFTER YOU');const p=here();if(p&&p.id!=='camp'&&!S.stones.includes(p.id)&&STONES.some(o=>o.id===p.id))hint('stone_'+p.id,'A SLEEPING WAYSTONE IS NEAR')};

/* ---------- names, safe places, camera ---------- */
const here=()=>PLACES.find(p=>p.name&&from(p,(P.x-X0)/T,P.y/T)<p.r+1.2);
const name_=()=>under()?uname():here()?.name||(S.found&&behind((P.x-X0)/T,P.y/T)?'BEHIND THE VINES':'FERNFALL GORGE');
const SAFE=[[71,125,8],[79,125,8],[76,74,4.6],[114,38,4.6],[182.6,78,8.4],[111.6,157.4,8.8]].map(([x,y,r],i)=>({x:px(x),y:y*T,r:r*T,name:STONES[Math.max(0,i-1)].name}));
const safe=(x,y)=>window.Gorge?.safe(x,y)||(x<-62000?ledge(x,y)?{name:'THE DRY LEDGE'}:undefined:SAFE.find(s=>Math.hypot(x-s.x,y-s.y)<s.r));
const landmarks=()=>under()?[REST]:STONES.filter(awake).map(o=>({x:Math.round(o.x),y:Math.round(o.y+16),name:o.name.replace(/^THE /,'')}));
function camAt(x,y){const fit=(v,view,a,b)=>view>=b-a?(a+b)/2-view/2:clamp(v-view/2,a,b-view);
  if(x<-62000)return x>ux(80)?[fit(x,VW,ARENA.x0-24,ARENA.x1+24),fit(y,VH,ARENA.y0-56,ARENA.y1+40)]:[fit(x,VW,ux(1),ux(82.4)),fit(y,VH,1*T,69*T)];
  return[clamp(x-VW/2,X0,X0+W*T-VW),clamp(y-VH/2,0,H*T-VH)]}

/* ---------- drawing ---------- */
const flame=(list,o)=>list.push({y:o.y,d(){const w=Math.sin(time*9)*1.5,x=o.x,y=o.y;shadow(x,y,11,4);R(g,O,x-9,y-5,19,6);R(g,'#77727f',x-8,y-4,17,4);R(g,'#6b4a35',x-6,y-6,13,3);disc(g,'#ff7a3a',x,y-11,5,6+w|0);disc(g,'#ffd45e',x,y-9,3,4)}});
/* falling water in front of a cliff face. Real falls feed the rivers: the water comes out of them */
function fall(f){const x0=Math.round(f.x-f.w/2),y1=Math.round(f.y)+3,h=FACE+4;R(g,'#5aa3ab',x0,y1-h,f.w,h);for(let i=0;i<f.w;i+=2){const s=hsh(i,f.w),o=(time*(70+s*50)+s*200)%26;R(g,s<.5?'#8fcad0':'#77b8c0',x0+i,y1-h,2,h);for(let y=o-26;y<h;y+=26){const a=Math.max(0,y),b=Math.min(h,y+9+s*8);if(b>a)R(g,'#e8fbf6',x0+i,y1-h+a,s<.4?2:1,b-a)}}
  for(let i=0;i<f.w/4;i++){const k=(time*1.4+hsh(i,7))%1;g.globalAlpha=.75*(1-k);disc(g,'#f4fffb',x0+hsh(i,5)*f.w|0,y1+2-k*7|0,2+k*4|0,1+k*3|0)}g.globalAlpha=1}
function scene(list){
  if(under()){uscene(list);window.Brook?.scene(list);return}if(!G)build();window.Brook?.scene(list);const cx=cam.x,cy=cam.y,see=(x,y,m=70)=>x>cx-m&&x<cx+VW+m&&y>cy-m&&y<cy+VH+m;
  for(const f of FALLS)if(see(f.x,f.y,80))fall(f);
  const hides=(o,p,w,h)=>o.y<p.y&&o.y>p.y-h&&Math.abs(o.x-p.x)<w;
  for(let i=Math.floor((cx-60)/GRID);i<=Math.floor((cx+VW+60)/GRID);i++)for(let j=Math.floor((cy-8)/GRID);j<=Math.floor((cy+VH+100)/GRID);j++)for(const p of GP.get(key(i,j))||[]){const w=p.img.width,h=p.img.height,x=Math.round(p.x-w/2);if(p.x+w/2<cx||p.x-w/2>cx+VW||p.y<cy||p.y-h>cy+VH)continue;
    if(p.flat){g.drawImage(S.boss?ART.pads[1]:p.img,x,p.y-h+Math.round(Math.sin(time*1.3+p.x)*.6));continue}
    list.push({y:p.y,d(){if(h>40)g.globalAlpha=hides(P,p,w*.4+8,h)||f2.state.enemies.some(e=>e.aggro&&!e.dead&&hides(e,p,w*.4+4,h))?.4:1;g.drawImage(p.img,x+(p.vine?Math.round(Math.sin(time*.9+p.x)*.7):0),p.y-h+1);g.globalAlpha=1}})}
  for(const o of STONES)if(see(o.x,o.y))list.push({y:o.y,d(){shadow(o.x,o.y,10,3);g.drawImage(WAY,Math.round(o.x-WAY.width/2),Math.round(o.y-WAY.height+1));if(awake(o)){g.globalAlpha=.25+Math.sin(time*2.5)*.1;disc(g,'#7fe3f0',o.x,o.y-33,9,9);g.globalAlpha=1}else ctext('ASLEEP',o.x,o.y-48,'#e8f4e0')}});
  for(const c of CHESTS){const open=f2.taken(c);if(see(c.x,c.y)&&(open||!c.hidden||near(c,60)))list.push({y:c.y,d:()=>f2.chestArt(c,open)})}
  for(const n of NODES)if(n.cd<=0&&see(n.x,n.y))list.push({y:n.y,d:()=>f2.nodeArt(n)});
  if(see(STAIRS.x,STAIRS.y))list.push({y:STAIRS.y,d:()=>arch(STAIRS.x,STAIRS.y,true,'#ffd45e')});if(see(FIRE_AT.x,FIRE_AT.y))flame(list,FIRE_AT);
  if(S.found&&see(DOOR.x,DOOR.y))list.push({y:DOOR.y,d:()=>arch(DOOR.x,DOOR.y,true,'#7fe3f0')})}
/* water around everyone's feet, higher in the deep parts */
function feet(o,w,k){const x=Math.round(o.x),y=Math.round(o.y),h=k>.5?6:2,s=Math.sin(time*5+o.x*.1)>0?1:0;g.globalAlpha=k>.5?.72:.5;R(g,k>.5?'#2a687a':'#5b9f96',x-w,y-h+2,w*2,h);g.globalAlpha=.8;R(g,'#e8fbf6',x-w-s,y-h+1,4,1);R(g,'#e8fbf6',x+w-3+s,y-h+1,4,1);R(g,'#cfece6',x-w+3,y+2+s,w*2-6,1);g.globalAlpha=1}
function shade(cx,cy){
  if(under())return ushade(cx,cy);
  const seen=o=>o.x>cx-20&&o.x<cx+VW+20&&o.y>cy-10&&o.y<cy+VH+40;
  if(!P.dead&&P.state!=='leap'&&wet(P.x,P.y))feet(P,7,deep(P.x,P.y));for(const e of f2.state.enemies)if(!e.dead&&seen(e)&&!e.motion&&wet(e.x,e.y))feet(e,e.r+2,deep(e.x,e.y));
  for(let i=0;i<14;i++){const s=8+hsh(i,3)*10,x=cx+((hsh(i,1)*900+time*s-cx*.9)%(VW+20)+VW+20)%(VW+20)-10,y=cy+((hsh(i,2)*700+time*s*.6-cy*.9)%(VH+20)+VH+20)%(VH+20)-10;g.globalAlpha=.3+.3*Math.sin(time*1.7+i*2);if(g.globalAlpha>0)R(g,i%3?'#e8ffd8':'#f2a6b8',x,y,i%3?1:2,1)}g.globalAlpha=1}
function draw(){if(inside())window.Gorge?.draw();if(!inside()||dialog||P.dead||f2.state.fade)return;const s=spot();if(s)prompt_(s.s?'['+K('interact')+'] '+s.s:s.note,s.o.x,s.o.y-s.dy)}

/* ---------- the Underfall: ground and houses painted once, the water around and above it drawn live ---------- */
let uart=null,HOMES=null,LIGHTNET=null;const SLATE=['#1f3f58','#2f5a78','#44789a','#6ca3b8'],WALL=['#5c757e','#7b9599','#9ab2b0','#c3d5cd'],CORAL=['#c2506a','#e88a7a','#f2b27a'],GLOW='#9ff5e4';
function growth(x,w,h,s){seed=900+s*37;for(let i=0;i<5;i++){const a=3+rnd()*(w-8),b=h-3-rnd()*7,c=CORAL[rnd()*3|0];for(let k=0;k<4;k++)R(x,c,a+k*2-3,b-(k%2?6:3)-rnd()*3,2,8);R(x,'#ffe0c8',a,b-6,1,1)}for(let i=0;i<4;i++){const a=2+rnd()*(w-5),l=10+rnd()*20,b=20+rnd()*16;for(let y=0;y<l;y++)R(x,y%3?'#2c6b52':'#4f9a68',a+Math.sin(y*.4+i)*1.3,b+y,2,1)}}
function lit(x,a,b,w,h,on){R(x,O,a-1,b-1,w+2,h+2);R(x,on?'#3f9c9a':'#24404e',a,b,w,h);if(on){R(x,GLOW,a+1,b+1,w-2,h-2);R(x,'#ffffff',a+1,b+1,1,2)}else R(x,'#345a68',a,b,w,2);R(x,WALL[3],a-2,b+h+1,w+4,1)}
function homes(){const l=[[62,82,2],[76,90,3],[52,76,2],[88,96,4]].map(([w,h,n],v)=>{const[c,x]=mk(w,h),r=30;R(x,O,3,r-2,w-6,h-r+2);R(x,WALL[1],4,r-1,w-8,h-r);R(x,WALL[2],4,r-1,5,h-r);R(x,WALL[0],w-9,r-1,5,h-r);
    for(let y=r+6;y<h;y+=8)for(let a=4+(y%16?0:6);a<w-10;a+=12){R(x,WALL[0],a,y,10,1);R(x,WALL[0],a,y-4,1,4)}
    for(let y=0;y<r;y++){const k=Math.max(0,Math.round((r-8-y)*.55));R(x,O,k,y,w-k*2,1);R(x,SLATE[y%6===0?0:y%6<3?2:1],k+1,y,w-2-k*2,1);if(y%6===1)for(let a=k+4+(y%12)*.5;a<w-k-4;a+=8)R(x,SLATE[3],a,y,3,1)}R(x,O,0,r,w,2);R(x,SLATE[0],2,r+2,w-4,2);
    R(x,O,w/2-7,h-23,14,23);disc(x,O,w/2|0,h-23,7,6);R(x,'#2a4350',w/2-5,h-22,10,22);disc(x,'#2a4350',w/2|0,h-22,5,4);R(x,'#d9b25a',w/2+2,h-11,2,2);R(x,WALL[3],w/2-9,h-2,18,2);
    for(let i=0;i<n;i++){const a=(i+.5)*(w-14)/n+3;lit(x,a|0,r+8,8,11,(i+v)%2===0);if(Math.abs(a+4-w/2)>13)lit(x,a|0,h-22,8,10,(i+v)%3===1)}growth(x,w,h,v);return c});
  for(const v of[0,1]){const w=v?46:40,h=v?128:112,[c,x]=mk(w,h);R(x,O,4,26,w-8,h-26);R(x,WALL[1],5,27,w-10,h-27);R(x,WALL[2],5,27,5,h-27);R(x,WALL[0],w-10,27,5,h-27);for(let y=34;y<h;y+=8)R(x,WALL[0],5+(y%16?0:5),y,w-15,1);for(const y of[52,84]){R(x,O,2,y,w-4,6);R(x,WALL[2],3,y+1,w-6,3)}
    if(v){for(let y=0;y<28;y++){const k=(27-y)*.72;R(x,O,k,y,w-k*2,1);R(x,SLATE[y%5===0?0:2],k+1,y,Math.max(0,w-2-k*2),1);R(x,SLATE[3],k+2,y,2,1)}}else{disc(x,O,w/2,18,18,17);disc(x,SLATE[1],w/2,18,17,16);disc(x,SLATE[2],w/2-3,14,11,10);disc(x,SLATE[3],w/2-6,9,4,3);R(x,O,w/2-1,0,3,5)}R(x,O,1,26,w-2,3);
    lit(x,w/2-4|0,36,8,12,true);lit(x,w/2-4|0,64,8,14,v===1);R(x,O,w/2-6,h-20,12,20);R(x,'#2a4350',w/2-4,h-18,8,18);growth(x,w,h,8+v);l.push(c)}
  const post=()=>{const[c,x]=mk(18,46);R(x,O,7,14,4,32);R(x,'#4a6a74',8,15,2,30);R(x,O,4,42,10,4);disc(x,O,9,8,8,8);disc(x,'#5fc9c4',9,8,7,7);disc(x,GLOW,9,7,5,5);disc(x,'#fff',7,5,1,1);for(const a of[4,8,12])for(let y=0;y<7;y++)R(x,'#5fc9c4',a+Math.sin(y)*1,15+y,1,1);return c};
  const weed=v=>{const[c,x]=mk(34,40);for(let i=0;i<8;i++){const h=16+hsh(i,v+50)*22;for(let y=0;y<h;y++)R(x,['#1f5a48','#2f7a58','#5aa870'][(i+(y%7<2))%3],3+i*3.6+Math.sin(y*.22+i)*2,39-y,3,1)}for(let i=0;i<(v?5:2);i++){const a=4+i*6;const q=5+hsh(i,v+80)*9|0;for(let k=-1;k<2;k++)R(x,CORAL[(i+v)%3],a+k*3,39-q+Math.abs(k)*3,2,q);R(x,CORAL[(i+v)%3],a-3,38-(q>>1),8,2);R(x,'#ffe0c8',a,39-q,2,1)}return c};
  const column=v=>{const h=v?26:58,[c,x]=mk(20,h);R(x,O,1,h-8,18,8);R(x,WALL[1],2,h-7,16,6);R(x,WALL[3],2,h-7,16,1);R(x,O,4,v?2:6,12,h-9);for(let y=v?3:7;y<h-8;y++){R(x,WALL[1],5,y,10,1);R(x,WALL[3],5,y,2,1);R(x,WALL[0],9,y,1,1);R(x,WALL[0],13,y,2,1)}if(v){R(x,O,4,2,4,3);R(x,WALL[3],8,3,7,2)}else{R(x,O,1,0,18,8);R(x,WALL[2],2,1,16,6);R(x,WALL[3],2,1,16,2);R(x,WALL[0],2,6,16,1)}for(let i=0;i<9;i++)R(x,i%2?'#2c6b52':'#4f9a68',3+i,h-20+hsh(i,v)*9,2,4+hsh(i,7)*7);R(x,CORAL[v],14,h-9,3,6);return c};
  const rail=(()=>{const[c,x]=mk(46,18);R(x,O,0,2,46,16);R(x,WALL[2],1,3,44,4);R(x,WALL[3],1,3,44,1);R(x,'#2a4350',1,8,44,7);for(let a=2;a<44;a+=7){R(x,WALL[1],a,8,4,7);R(x,WALL[3],a,8,1,7)}R(x,WALL[1],1,14,44,3);R(x,'#4f9a68',9,3,5,7);R(x,'#2c6b52',30,4,7,4);return c})();
  /* the fountain in the plaza. Its water goes up, to join the rest */
  const basin=(()=>{const[c,x]=mk(66,62);disc(x,O,33,48,32,13);disc(x,WALL[0],33,48,31,12);disc(x,WALL[2],33,46,31,11);disc(x,O,33,46,26,8);disc(x,'#2f8fa0',33,46,25,7);R(x,O,28,22,10,26);R(x,WALL[1],29,22,8,25);R(x,WALL[3],29,22,2,25);disc(x,O,33,22,14,5);disc(x,WALL[2],33,21,13,4);disc(x,'#5fc9c4',33,20,10,2);for(let i=0;i<5;i++)R(x,CORAL[i%3],8+i*11,50+i%2*4,3,6);return c})();
  HOMES={l,post:post(),weed:[weed(0),weed(1)],basin,column:[column(0),column(1)],rail}}
/* what lies outside the bubble: open water, and the towers of streets nobody can reach any more */
function upaint(){const[c,x]=mk(UW*T,UH*T),W_=UW*T,H_=UH*T;seed=6113;for(let y=0;y<H_;y+=4)R(x,['#0c3048','#0e3854','#11425f'][Math.min(2,(y/H_*3+hsh(y,1)*.4)|0)],0,y,W_,4);
  for(let i=0;i<44;i++){const an=i/44*TAU,far=1.06+rnd()*.3,w=22+rnd()*34,h=56+rnd()*70,a=(CX+Math.cos(an)*RX*far)*T-w/2,b=(CY+Math.sin(an)*RY*far)*T-h*.6,k=i%2?'#1d5a74':'#174e68';R(x,k,a,b,w,h);for(let y=0;y<16;y++)R(x,k,a+w/2-y*w/36,b-16+y,y*w/18,1);for(let q=0;q<3;q++)if(rnd()<.6)R(x,'#4aa7ac',a+4+rnd()*(w-9),b+8+rnd()*(h-20),3,5);for(let y=0;y<18;y++){x.globalAlpha=y/18;R(x,'#0e3854',a-2,b+h-18+y,w+4,1)}x.globalAlpha=1}
  const[f,q]=mk(82*T,H_);                                   // the floor of the city, cut to the round of the bubble below
  for(let j=0;j<UH;j++)for(let i=0;i<82;i++){const a=i*T,b=j*T;if(dome(i+.5,j+.5)>1.15)continue;
    if(i+1>CANAL[0]&&i<CANAL[1]&&!SPAN.some(([s,e])=>j+.5>s&&j+.5<e)){R(q,'#17566b',a,b,16,16);for(let n=0;n<4;n++)R(q,'#226a7c',a+rnd()*12,b+rnd()*15,4,1);continue}
    const d=Math.hypot(i+.5-CX,(j+.5-CY)*1.15),plaza=d<9.4,road=plaza||Math.abs(j-35.5)<2.6||Math.abs(i-37)<1.6&&j<45||Math.abs(i-46.4)<1.6&&j<45||Math.abs(i-34)<1&&j>=45||Math.abs(i-49.4)<1&&j>=45||j>=42&&j<45&&i>34&&i<50||Math.abs(i-61)<1.6;
    if(inCourt(i+.5,j+.5)&&!plaza){const n=Math.min(i-35,48-i,j-45,56-j);if(n<1){R(q,n<0?'#58737c':'#8fa9a6',a,b,16,16);R(q,'#58737c',a,b+15,16,1);R(q,'#58737c',a+(i+j)%2*8,b,1,16);R(q,'#a9bfba',a,b,16,1)}else for(const u of[0,8])for(const v of[0,8]){R(q,(u+v)%16?'#6f8b93':'#7f9a9e',a+u,b+v,8,8);R(q,'#5f7a83',a+u,b+v,8,1)}if(rnd()<.16)R(q,'#3f7a68',a+rnd()*11,b+rnd()*12,4,2);continue}
    if(plaza){R(q,((d|0)%2?['#7f9a98','#88a3a0']:['#6b8790','#738f97'])[rnd()*2|0],a,b,16,16);R(q,'#58737c',a,b,16,1);R(q,'#58737c',a+(j%2?3:11),b,1,16)}
    else if(road){for(const[u,v]of[[0,0],[8,0],[4,8],[12,8],[-4,8]]){R(q,['#66808a','#6f8a92','#5d7680'][rnd()*3|0],a+Math.max(0,u),b+v,u<0||u>8?4:8,8);R(q,'#4b626c',a+Math.max(0,u),b+v,u<0||u>8?4:8,1);R(q,'#4b626c',a+Math.max(0,u),b+v,1,8)}}
    else{for(let u=0;u<16;u+=2)for(let v=0;v<16;v+=2){const n=vn((a+u)/34,(b+v)/26)*.7+hsh((a+u)>>1,(b+v)>>1)*.3;R(q,n<.36?'#3f6c6b':n<.56?'#4a7774':n<.72?'#56847d':'#669484',a+u,b+v,2,2)}if(rnd()<.18)R(q,CORAL[rnd()*3|0],a+rnd()*12,b+rnd()*12,2,2)}}
  for(const s of[CANAL[0]*T,CANAL[1]*T]){R(q,O,s-3,0,7,H_);R(q,WALL[2],s-2,0,5,H_);R(q,WALL[3],s-2,0,1,H_)}
  for(const[a,b]of SPAN){const l=(CANAL[0]-1)*T,w=(CANAL[1]-CANAL[0]+2)*T;for(let y=a*T;y<b*T;y+=8)for(let u=0;u<w;u+=16)R(q,['#8aa39f','#96aea8'][(u/16+y/8)%2|0],l+u,y,15,7);for(const y of[a*T-5,b*T-3]){R(q,O,l-1,y-1,w+2,8);R(q,WALL[3],l,y,w,3);R(q,WALL[1],l,y+3,w,3)}}
  for(let y=0;y<H_;y++){const k=1-((y/T-CY)/RY)**2;if(k<=0)continue;const h=Math.sqrt(k)*RX*T,a=Math.ceil(CX*T-h),w=Math.floor(h*2);x.drawImage(f,a,y,w,1,a,y,w,1)}
  for(let i=0;i<1400;i++){const a=i/1400*TAU,X=(CX+Math.cos(a)*RX)*T,Y=(CY+Math.sin(a)*RY)*T;R(x,'#1c6f84',X-3,Y-3,6,6);R(x,'#5fc9d4',X-1,Y-1,3,3)}for(let i=0;i<1400;i++){const a=i/1400*TAU;if(hsh(i>>3,4)<.6)R(x,'#c8fff6',(CX+Math.cos(a)*(RX-.12))*T,(CY+Math.sin(a)*(RY-.12))*T,2,1)}
  /* the lock at the far end: an old hall of grey stone with the river on every side */
  for(let j=9;j<35;j++)for(let i=82;i<UW;i++){const a=i*T,b=j*T;
    if(uopen(i,j)){R(x,['#4a5a66','#506270','#44525e'][rnd()*3|0],a,b,16,16);R(x,'#34424e',a,b,16,1);R(x,'#34424e',a+(j%2?4:12),b,1,16);for(let n=0;n<3;n++)R(x,rnd()<.5?'#34424e':'#61747f',a+rnd()*12,b+2+rnd()*12,3,1);if(rnd()<.2)R(x,'#3f8f98',a+rnd()*8,b+3+rnd()*9,7,2);continue}
    if(j===10||j===11){if(i<LOCK[0]||i>=LOCK[0]+LOCK[2])continue;R(x,WALL[0],a,b,16,16);R(x,WALL[1],a+1,b+1,14,6);R(x,WALL[1],a+1,b+9,14,6);R(x,WALL[2],a,b,16,j===10?3:1);if(rnd()<.45)R(x,'#2f7a58',a+rnd()*12,b,3,5+rnd()*11);continue}
    if((i===LOCK[0]-1||i===LOCK[0]+LOCK[2])&&j>9&&j<33||j===32&&i>=LOCK[0]&&i<LOCK[0]+LOCK[2]){R(x,WALL[0],a,b,16,16);R(x,WALL[2],a,b,16,2)}}
  const C={x:99*T,y:22*T};for(let r=0;r<3;r++)for(let k=0;k<200;k++){const a=k/200*TAU,q_=40+r*34;if(rnd()<.8)R(x,r%2?'#6a8290':'#343f4c',C.x+Math.cos(a)*q_*1.4,C.y+Math.sin(a)*q_*.85,3,2)}
  /* light that has come down through a river: a net of bright lines. One layer only: two cost too much time in every frame */
  LIGHTNET=mk(128,128)[0];const n=LIGHTNET.getContext('2d');for(let y=0;y<128;y++)for(let a=0;a<128;a++){const u=a/128*TAU,v=y/128*TAU,k=Math.abs(Math.sin(u*2+Math.sin(v*3)*1.1)+Math.sin(v*2+Math.sin(u*2+1)*1.3));if(k<.09)R(n,k<.04?'#ffffff':'#a8f4ec',a,y)}
  homes();return c}
function uground(){if(!uart)uart=upaint();R(g,'#0a2438',cam.x-4,cam.y-4,VW+8,VH+8);g.drawImage(uart,U0,0);const cx=cam.x,cy=cam.y;
  if(!inArena()){const x0=ux(CANAL[0])+4;for(let j=Math.floor(cy/9);j<(cy+VH)/9;j++){const h=hsh(j,3),y=(j+(time*(.5+h*.5))%1)*9;if(inCanal(57,y/T)&&inCanal(57,y/T+.4)&&dome(57.7,y/T)<.98){g.globalAlpha=.5;R(g,'#a9dcd8',x0+h*42,y,1,4+h*4)}}g.globalAlpha=1;
    /* fish beyond the wall of the bubble */
    for(let i=0;i<26;i++){const s=hsh(i,2)<.5?-1:1,v=10+hsh(i,3)*16,x=ux((((hsh(i,4)*90+s*time*v/T)%90)+90)%90-3),y=(3+hsh(i,5)*64)*T+Math.sin(time*.6+i)*7;if(x<cx-10||x>cx+VW+10||y<cy-8||y>cy+VH+8||dome((x-U0)/T,y/T)<1.05)continue;const c=i%4?'#2f7f94':'#e8a06a',l=5+(i%3)*2;R(g,c,x-l/2,y-1,l,3);R(g,c,x-l/2+1,y-2,l-2,5);R(g,c,x-s*(l/2+2)-1,y-2+((time*6+i|0)%2),2,4)}}
  if(flooded()){g.globalAlpha=.34;R(g,'#2a7f92',ARENA.x0,ARENA.y0,ARENA.x1-ARENA.x0,ARENA.y1-ARENA.y0);for(let j=0;j<10;j++)for(let i=0;i<15;i++){const h=hsh(i,j),t=(time*.5+h*5)%1;g.globalAlpha=Math.sin(t*Math.PI)*.45;R(g,'#d6f4ee',ARENA.x0+(i+h)*32,ARENA.y0+(j+hsh(j,i))*32-t*8,4+h*6,1)}g.globalAlpha=1}}
const LAMPS=[[89,12],[94,12],[104,12],[109,12]].map(([x,y])=>({x:ux(x),y:y*T-14}));
function uscene(list){const see=(x,y,m=70)=>x>cam.x-m&&x<cam.x+VW+m&&y>cam.y-m&&y<cam.y+VH+m;if(!HOMES)homes();
  const stand=(im,x,y,o=0)=>{if(!see(x,y,130))return;const w=im.width,h=im.height,hides=p=>p.y<y&&p.y>y-h&&Math.abs(p.x-x)<w/2+4;list.push({y,d(){if(h>50)g.globalAlpha=hides(P)||f2.state.enemies.some(e=>e.aggro&&!e.dead&&hides(e))?.38:1;g.drawImage(im,Math.round(x-w/2),Math.round(y-h+1+o));g.globalAlpha=1}})};
  if(!inArena()){for(const[x,y,v]of HOUSES)stand(HOMES.l[v],ux(x),y*T);for(const p of STREET)stand(HOMES.post,p.x,p.y);for(const[x,y,v]of WEED)stand(HOMES.weed[v],ux(x),y*T);stand(HOMES.basin,FOUNTAIN.x,FOUNTAIN.y);for(const[x,y,v]of COLUMNS)stand(HOMES.column[v],ux(x),y*T);for(const[x,y]of RAILS)stand(HOMES.rail,ux(x),y*T);
    if(see(FOUNTAIN.x,FOUNTAIN.y,190))list.push({y:FOUNTAIN.y+.5,d(){for(let i=0;i<26;i++){const k=(time*.32+hsh(i,60))%1,a=hsh(i,61)*TAU+k*3,r=8*(1-k*.6);g.globalAlpha=.9*(1-k);R(g,i%3?'#a8f4ec':'#ffffff',FOUNTAIN.x+Math.cos(a)*r,FOUNTAIN.y-42-k*92,2,i%2?4:2)}g.globalAlpha=1}})}
  for(const s of LAMPS)if(see(s.x,s.y)){R(g,O,s.x-4,s.y+2,9,6);R(g,'#4a6a74',s.x-3,s.y+3,7,4);disc(g,'#5fc9c4',s.x,s.y-1,4,4);disc(g,GLOW,s.x,s.y-2,2,2)}
  if(see(REST.x,REST.y))list.push({y:REST.y-4,d(){R(g,O,REST.x-12,REST.y-12,25,10);R(g,'#8a4a38',REST.x-11,REST.y-11,23,8);R(g,'#f6efe0',REST.x-11,REST.y-11,6,8)}});
  for(const[o,on,c]of[[EXIT,true,'#a5e27a'],[THRONE,true,'#7fe3f0'],[{x:OUT.x,y:OUT.y+14},S.boss,'#7fe3f0']])if(see(o.x,o.y,90))list.push({y:o.y,d:()=>arch(o.x,o.y+1,on,c)});
  if(S.boss&&!ending&&see(UP.x,UP.y))list.push({y:UP.y,d(){arch(UP.x,UP.y,true,'#a5e27a');for(let i=0;i<5;i++)R(g,i%2?'#c3beba':'#aba5ad',UP.x-11+i,UP.y-5-i*5,22-i*2,3)}});
  for(const c of CHESTS)if(see(c.x,c.y)&&c.x<-62000)list.push({y:c.y,d:()=>f2.chestArt(c,f2.taken(c))})}
function ushade(cx,cy){const l=Wilds.fightLights(),city=!inArena();
  if(city){for(const p of STREET)l.push([p.x,p.y-26,74]);for(const[x,y,v]of HOUSES)if(v>3)l.push([ux(x),y*T-60,58]);l.push([FOUNTAIN.x,FOUNTAIN.y-30,120],...window.Gorge?.lights||[],...window.Brook?.lights()||[])}else for(const s of LAMPS)l.push([s.x,s.y+14,86]);
  for(const o of[EXIT,THRONE,OUT,REST])l.push([o.x,o.y-10,64]);if(S.boss)l.push([UP.x,UP.y-10,70]);
  const b=f2.state.enemies.find(e=>e.boss2==='undertow'&&!e.dead);if(b)l.push([b.x,b.y-24,b.phase===2?110:150]);Wilds.darken(cx,cy,city?S.boss?.16:.34:S.boss?.3:.46,'#06203a',l.filter(q=>q[0]>cx-q[2]&&q[0]<cx+VW+q[2]&&q[1]>cy-q[2]&&q[1]<cy+VH+q[2]));
  if(city&&LIGHTNET){{g.globalAlpha=.11;const ox=(time*5)%128,oy=(time*3)%128;for(let x=Math.floor((cx-ox)/128)*128+ox;x<cx+VW;x+=128)for(let y=Math.floor((cy-oy)/128)*128+oy;y<cy+VH;y+=128)if(dome((x+64-U0)/T,(y+64)/T)<.86)g.drawImage(LIGHTNET,Math.round(x),Math.round(y))}
    /* something large swims over the roofs now and then, and its shadow crosses the street */
    g.globalAlpha=.2;for(let i=0;i<3;i++){const t=time*(12+i*5)+i*700,x=ux(-8)+(t%1500),y=(14+i*17)*T+Math.sin(time*.3+i*2)*26,n=i===1?44:20;if(x<cx-60||x>cx+VW+60)continue;for(let q=0;q<n;q++){const w=Math.sin(q/n*Math.PI)*n*.2+1;R(g,'#04182a',x+q-n/2,y-w+Math.sin(time*3+q*.12)*1.5,1,w*2)}R(g,'#04182a',x-n/2-5,y-n*.14,6,n*.28)}
    for(let i=0;i<16;i++){const k=(time*(.05+hsh(i,70)*.05)+hsh(i,71))%1,x=cx+((hsh(i,72)*900-cx*.8)%(VW+20)+VW+20)%(VW+20)-10,y=cy+VH-k*(VH+20);g.globalAlpha=.5;R(g,'#c8fff6',x+Math.sin(time*2+i)*2,y,i%4?1:2,i%4?1:2)}g.globalAlpha=1}
  if(flooded()&&!P.dead)feet(P,7,1)}

/* ---------- map: only shows ground you have been close to, and never the way behind the vines before you have found it ---------- */
const FOGN=8,MW=Math.ceil(W/FOGN),MH=Math.ceil(H/FOGN),known=(i,j)=>!!((S.map[j]||0)&(1<<i));let full=null;
function mapArt(){const im=mk(W,H),M=looks();full=im[0];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=px(i+.5),Y=(j+.5)*T;R(im[1],read(M,X,Y)>0?(hsh(i,j)<.5?'#23482f':'#2b5536'):read(A,X,Y)>.5?'#b19b7c':read(D,X,Y)>.5?'#2f7f92':'#5fb0ae',i,j)}MAPC=mk(W,H);reveal()}
function reveal(){if(!MAPC)return;const x=MAPC[1];x.clearRect(0,0,W,H);for(let j=0;j<MH;j++)for(let i=0;i<MW;i++)if(known(i,j))x.drawImage(full,i*FOGN,j*FOGN,FOGN,FOGN,i*FOGN,j*FOGN,FOGN,FOGN)}
function explore(){if((wait-=1)>0)return;wait=15;const tx=(P.x-X0)/T,ty=P.y/T;let n=0;for(let j=0;j<MH;j++)for(let i=0;i<MW;i++)if(!known(i,j)&&Math.hypot((i+.5)*FOGN-tx,(j+.5)*FOGN-ty)<11){S.map[j]=(S.map[j]||0)|1<<i;n++}if(n)reveal()}
function map(x,y,w,h){const big=w>60&&!window.Chart?.small,n=big?2:1,dotAt=(a,b,c,n)=>{R(g,O,a-n,b-n,n*2+1,n*2+1);R(g,c,a-n+1,b-n+1,n*2-1,n*2-1)};
  if(under()){R(g,'#0c2a42',x,y,w,h);const x0=inArena()?82:4,w0=inArena()?34:76,y0=inArena()?10:6,k=Math.min(w/w0,h/(inArena()?26:58)),ox=x+(w-w0*k)/2,oy=y+(h-(inArena()?24:58)*k)/2,at_=(a,b)=>[ox+(a-x0)*k,oy+(b-y0)*k];
    if(inArena()){const[a,b]=at_(LOCK[0],LOCK[1]);R(g,'#5f7a88',a,b,LOCK[2]*k,LOCK[3]*k)}else{for(let r=0;r<58*k;r++){const v=1-((r/k+y0-CY)/RY)**2;if(v>0){const q=Math.sqrt(v)*RX*k;R(g,'#6b9590',ox+(CX-x0)*k-q,oy+r,q*2,1)}}
      for(let b=9;b<61;b++)if(inCanal(57,b+.5)&&dome(57.7,b+.5)<1){const[p,q]=at_(CANAL[0],b);R(g,'#1f6a80',p,q,3.4*k,k+1)}for(const[a,b,v]of HOUSES){const[p,q]=at_(a-2,b-2.4);R(g,'#2f5a78',p,q,4*k,Math.max(1,2.4*k))}{const[p,q]=at_(CX-1.5,CY-1);R(g,'#a8f4ec',p,q,3*k,2*k)}}
    const dot=(o,c,n)=>dotAt(...at_((o.x-U0)/T,o.y/T),c,n);if(!inArena()){dot(EXIT,'#c98af0',n);dot(THRONE,'#ff5747',n)}else for(const e of f2.state.enemies)if(e.boss2&&!e.dead)dot(e,'#ff5747',2);window.Together?.dots?.(dot,2);dot(P,'#fff',2);return}
  
if(!G)build();const k=Math.min(w/W,h/H),mw=Math.round(W*k),mh=Math.round(H*k),ox=x+(w-mw)/2,oy=y+(h-mh)/2;R(g,'#14241c',x,y,w,h);g.drawImage(MAPC[0],ox,oy,mw,mh);
  const seen=o=>known((o.x-X0)/T/FOGN|0,o.y/T/FOGN|0),dot=(o,c,n)=>dotAt(ox+(o.x-X0)/T*k,oy+o.y/T*k,c,n);
  if(seen(STAIRS))dot(STAIRS,'#c98af0',n);if(S.found&&seen(DOOR))dot(DOOR,'#c98af0',n);for(const o of STONES)if(awake(o))dot(o,'#7fe3f0',n);
  if(big){for(const e of[...names(),window.Brook?.boss()].filter(Boolean))if(seen(e))dot(e,'#ff5747',2);const t=window.Guide?.mode!=='off'&&window.Guide?.goal();if(t)dot(t,'#a5e27a',3);for(const p of PLACES)if(p.name&&seen(at(p.x,p.y))){const s=p.name.replace(/^THE /,''),e=tw(s)/2+3;ctext(s,clamp(ox+p.x*k,ox+e,ox+mw-e),oy+p.y*k-(p.id==='drum'?-7:11),'#fff8e7','#1c2a1c')}}
  window.Together?.dots?.(dot,big?3:2);dot(P,'#fff',big?3:2)}
function bigMap(){buttons=[];const h=VH-24,w=Math.min(VW-170,Math.round(h*W/H)),x=(VW-w)/2-30|0,y=16;g.globalAlpha=.75;R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;panel(x-4,y-4,w+8,h+8);map(x,y,w,h);ctext(under()?'THE UNDERFALL, A SUNKEN CITY':'FLOOR 4: FERNFALL',VW/2,3,'#ffd45e','#2b1a22');
  panel(x+w+6,y+2,68,80);[['#fff','YOU'],['#a5e27a','YOUR GOAL'],['#7fe3f0','WAYSTONE'],['#ff5747','STRONG FOE'],['#c98af0','STAIRS, DOOR']].forEach(([c,l],i)=>{const a=x+w+12,b=y+8+i*12;R(g,O,a-1,b-1,7,7);R(g,c,a,b,5,5);text(l,a+10,b,'#5a3526',null)});text('DARK: NOT SEEN',x+w+12,y+70,'#8a7661',null);button(x+w+12,y+h-16,50,13,'CLOSE',()=>openMenu('map'))}
drawMenu=function(){if(menu!=='f4way')return base.drawMenu();
  buttons=[];const go=fn=>()=>{menu=null;f2.fade(fn)},list=[...STONES.filter(awake).map(o=>[o.name,()=>f2.place(o.x,o.y+16,'down'),near(o,30)]),...(window.Floor5?.known?[['LAMPLIGHT YARD, FLOOR 5',Floor5.wake]]:[]),...(window.Floor6?.known?[['ROOTSTAIR, FLOOR 6',Floor6.wake]]:[]),['LANTERN CAMP, FLOOR 3',Floor3.wake],['MOSSBELL, FLOOR 2',()=>f2.goto(f2.stones[0].x,f2.stones[0].y+16)],['FIRSTLIGHT, FLOOR 1',null]],[x,y]=frameMenu('WAYSTONE',220,42+list.length*20);
  list.forEach(([s,fn,on],i)=>button(x+20,y+30+i*20,180,16,on?s+' - YOU ARE HERE':s,on?()=>{}:fn?go(fn):Returns.down))};

/* ---------- save: one optional block, every field with a default ---------- */
const words=(v,ok)=>Array.isArray(v)?[...new Set(v.filter(ok))]:[];
function load(d){S=blank();S.boss=d?.boss===true;S.found=d?.found===true;S.drum=d?.drum===true;S.secrets=words(d?.secrets,id=>!!window.Brook?.ids.includes(id));S.elites=words(d?.elites,id=>Object.hasOwn(ELITES,id));S.stones=words(d?.stones,id=>STONES.some(o=>o.id===id));S.seen=words(d?.seen,s=>typeof s==='string');  if(Array.isArray(d?.map)){let l=d.map;if(!d.wide){const o=Array(MH).fill(0);l.slice(0,28).forEach((r,j)=>{for(let i=0;i<30;i++)if(r>>>i&1)o[Math.floor((j*5+2.5)/FOGN)]|=1<<Math.floor((i*5+2.5)/FOGN)});l=o}      // a map from before the floor grew had squares of 5 tiles
    S.map=l.slice(0,MH).map(n=>n&0x3fffffff)}
  if(G){GROUND.clear();mapArt()}if(inside()){f2.state.enemies=f2.state.enemies.filter(e=>!e.f3);arrive();boars=f2.state.enemies}}
/* index.html#floor4 (or #underfall): a look around from the current save, at level 15 or more. dual.js has switched all saving off */
function startTrial(){const m=SaveSys.compose().main;setProgress({...m,lv:Math.max(15,m.lv||1),inv:{...m.inv,potion:Math.max(5,inv.potion||0)}});P.hp=P.max;f2.save().floor2BossDefeated=true;Floor3.state.boss=true;for(const s of['arrival','warden','door'])if(!Floor3.state.seen.includes(s))Floor3.state.seen.push(s);Labyrinth.state.boss=true;load(null);if(!f2.state.on)f2.enter();if(location.hash==='#underfall'){S.found=true;S.seen.push('arrival');descend()}else enter()}
return{sees,hush:o=>!S.found&&outdoors()&&behind((o.x-X0)/T,o.y/T),      // hush: a friend is where you have not found the way yet
  inside,outdoors,under,startTrial,wade,blocked:blocked_,safe,name:name_,ground,scene,shade,draw,map,bigMap,chart:()=>({W,H,n:FOGN,rows:S.map,nx:MW}),cam:camAt,arrive,enter,wake,descend,ascend,toBoss,quests,rows,landmarks,load,save:()=>({...S,map:Array.from({length:MH},(_,j)=>S.map[j]||0)}),reset:()=>load(null),
  get arena(){return inArena()?ARENA:null},get known(){return S.seen.includes('arrival')},get state(){return S},at,uat,read:(x,y)=>({g:read(G,x,y),l:read(L,x,y),d:read(D,x,y),a:read(A,x,y),fx:cell(FX,x,y),fy:cell(FY,x,y)}),N,X0,ux,from,drum:DRUM,drumstones:DRUMSTONES,log:LOG,seat:SEAT,hessa:HESSA,garrick:GARRICK,canal:inCanal,dry:(x,y)=>dome((x-U0)/T,y/T)<.95,rivers:RIVERS,far:FAR,places:PLACES,stones:STONES,chests:CHESTS,nodes:NODES,spawns:SPAWNS,bridges:BRIDGES,W,H,segs:SEGS,wet,stall:STALL,anvil:ANVIL,get art(){return ART},yard:at(YARD.x,YARD.y),court:uat(42,50.9),marks:{cairn:CAIRNS,boat:[BOAT],red:[TREE]},lamps:STREET,houses:HOUSES,fountain:FOUNTAIN,elites:ELITES,door:DOOR,stairs:STAIRS,throne:THRONE,home:HOME,out:OUT,up:UP,rest:REST,falls:FALLS,curtains:CURTAINS};
})();
