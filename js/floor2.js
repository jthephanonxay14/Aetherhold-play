"use strict";
/* floor2.js: Floor 2, the Overgrown Woods. Loaded after game.js with <script defer>.
   It hooks into the existing game from outside; no Floor 1 file is changed. */
(function(){
/* the old land is 130 x 152 tiles from X0 and never moved. outland.js adds tiles around it, so tiles count from I0 (below 0) to I1. XL = its left edge */
const OL=window.Outland,OLDW=130,OLDH=152,I0=-OL.ADD.left,I1=OLDW+OL.ADD.right,W=I1-I0,H=OLDH+OL.ADD.down;
const GROW=1.35,X0=-3500,XL=X0+I0*T,MW=W*T,MH=H*T;
/* layout tables use design tiles; these spread them outward from the village centre (48,70) */
const mapX=x=>65+(x-48)*GROW,mapY=y=>95+(y-70)*GROW,unX=x=>48+(x-65)/GROW,unY=y=>70+(y-95)/GROW;
const AR={x0:-6000,x1:-5520,y0:0,y1:320};           // floor boss arena
const KEY='aetherhold-floor2-v1';
const wx=tx=>X0+mapX(tx)*T, wy=ty=>mapY(ty)*T;

/* ---------- tuning ---------- */
const E={
  wolf:{name:'THORN WOLF',many:'THORN WOLVES',hp:340,dmg:28,speed:64,r:8,xp:70,col:[10,18],sight:78},
  spore:{name:'SPORECASTER',many:'SPORECASTERS',hp:270,dmg:24,speed:30,r:8,xp:85,col:[12,20],sight:105},
  golem:{name:'MOSS GOLEM',many:'MOSS GOLEMS',hp:800,dmg:42,speed:26,r:12,xp:150,col:[25,40],sight:68}};
/* Room to fight (the user's rule: one fight at a time). SPACE: px between two packs. OWN: around an elite. RING: Gravehorn's ground, WAKE: how far in he notices you, HOLD: how far you may back off */
const LEASH=170,MAX_PULL=3,GAP=104,SPACE=270,OWN=330,RING=158,WAKE=138,HOLD=250;
const BOSSES={
  field:{name:'GRAVEHORN, THE ANTLERED HUSK',short:'GRAVEHORN',hp:3800,r:17,speed:40,contact:22,col:450,xp:900,pool:['charge','slam','roots']},
  queen:{name:'THE BRIAR SOVEREIGN',short:'SOVEREIGN',hp:6200,r:18,speed:38,contact:26,col:900,xp:1800,pool:['cleave','slam','roots','volley']}};

/* ---------- save ---------- */
const blank=()=>({chests:[],fieldBoss:false,floor2BossDefeated:false,quests:{},board:{},stones:[],
  elites:[],points:0,train:{might:0,guard:0,vit:0},gear:{edge:0,coat:0},story:{},ambush:[],tablets:[],scholar:'none',doorSeen:false});
function load2(){try{return{...blank(),...JSON.parse(localStorage.getItem(KEY))}}catch(e){return blank()}}
let S=load2();
function save2(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

/* ---------- state ---------- */
const F={vit:0,ambushLive:'',on:false,enemies:[],shots:[],hazards:[],drops:[],fade:null,f1:null,area:'',drawnTiles:0};
const inArena=()=>P.x<-4500&&P.x>-6200;
const inDeep=()=>P.x<=-6200&&P.x>-8000;            // the dungeon in front of the arena, see depths.js
const inHigh=()=>P.x<-12000,high_=()=>window.Hollows?.at(P.x)?Hollows:P.x<-115000?window.Heart:P.x<-100000?window.Floor6:P.x<-70000?window.Floor5:P.x<-50000?window.Floor4:P.x<-30000?window.Labyrinth:window.Floor3;                       // Floor 3 runs on this engine too, see floor3.js
/* building interiors: one 224x160 room each. bx/by = doorstep of the exterior, in map tiles */
const ROOMS=[['inn','AMBER HEARTH INN',55,88,112,['#8a4a38','#a86048','#63342a']],['smithy',"BRANNOC'S SMITHY",75,88,92,['#4a4a58','#62627a','#343440']],
  ['apoth',"NIM'S APOTHECARY",75,106,88,['#5a4a7a','#74629a','#403458']],['elder',"ELDER ROWAN'S HOUSE",54,108,96,['#4f7a42','#679a52','#3a5c30']],
  ['guard','GUARDHOUSE',71,115,92,['#5a6a8a','#7486a8','#3f4c68']]].map(([id,name,bx,by,w,roof],i)=>({id,name,w,roof,x0:-8400-i*600,door:{x:X0+bx*T,y:by*T},bx,by,solids:[],items:[]}));
const roomAt=x=>x<-8000?ROOMS[Math.floor((-8000-x)/600)]:null;
/* town limits in map tiles; folk never leave them */
const TOWN={x0:46,y0:80,x1:85,y1:118};

/* ---------- map generation ---------- */
let gs=918273;const rnd=()=>(gs=(gs*16807)%2147483647)/2147483647;
const PATHS2=[
  [[48,108],[48,70]],[[48,70],[34,70],[18,66],[10,52],[6,44]],[[18,66],[12,84],[8,90]],[[18,66],[26,50]],[[12,84],[21,79]],
  [[48,70],[62,70],[78,66],[84,50],[90,44]],[[78,66],[82,84],[87,75]],[[82,84],[72,88]],[[84,50],[72,46]],
  [[48,70],[48,60],[44,46],[48,32],[48,6]],[[44,46],[24,28],[10,11]],[[48,32],[70,22],[87,13]]];
const ROADS=[...PATHS2,...OL.PATHS];                 // every path; PATHS2 is only the old land
const lineTo=l=>(x,y)=>{let m=1e9;for(const p of l)for(let i=1;i<p.length;i++)m=Math.min(m,segDist(x,y,p[i-1],p[i]));return m};
const tdist=lineTo(PATHS2),newDist=lineTo(OL.PATHS);
const SAFE=[{x:36,y:96,w:24,h:15,name:'SOUTH CAMP'},{x:unX(45.5),y:unY(79.5),w:40/GROW,h:39/GROW,name:'MOSSBELL VILLAGE'},{x:18,y:71,w:7,h:6,name:'HERMIT\'S CAMP'},{x:64,y:72,w:7,h:6,name:'SCHOLAR\'S TENT'}];
const safeAt=(x,y)=>{const room=roomAt(x);if(room)return room;if(window.Hollows?.at(x))return Hollows.safe(x,y);if(x<-115000)return window.Heart?.safe(x,y);if(x<-100000)return window.Floor6?.safe(x,y);if(x<-70000)return window.Floor5?.safe(x,y);if(x<-50000)return window.Floor4?.safe(x,y);if(x<-30000)return window.Labyrinth?.safe(x,y);if(x<-12000)return window.Floor3?.safe(x,y);if(x<=-6200)return window.Depths?.safe(x,y);const tx=unX((x-X0)/T),ty=unY(y/T);return SAFE.find(s=>tx>=s.x&&tx<s.x+s.w&&ty>=s.y&&ty<s.y+s.h)};
/* Gravehorn's ground and the seal door, in design tiles. Neither is on the way north any more, and nothing in the game may name the place (user's rule): the thorn runners below are the only sign */
const LAIR2=[-5,34],GATE2=[-33,110],BOSS_AT={x:wx(LAIR2[0]),y:wy(LAIR2[1])},DOOR2={x:wx(GATE2[0]),y:wy(GATE2[1])+8},GATE={x:wx(48),y:wy(108)+8},BOARD2={x:wx(52),y:wy(66)};
const LANES=[[55,88,55,95],[75,88,75,95],[54,108,54,110],[52,110,65,110],[75,106,75,108],[65,108,75,108],[71,115,71,116],[52,115,52,116],[59,115,59,116],[52,116,71,116]];
function areaName(){
  if(inArena())return'BRIAR THRONE';if(inDeep())return window.Depths?.name()||'THORN DEPTHS';if(inHigh())return high_()?.name()||'FLOOR 3';const s=safeAt(P.x,P.y);if(s)return s.name;
  const tx=unX((P.x-X0)/T),ty=unY(P.y/T);return ty<38?'NORTH DEEP WOODS':ty>111.5?'SOUTH MEADOWS':tx<0?'THE WOLFWOOD':tx>95.5?'OUTER RUINS':tx<34?'WEST THICKET':tx>62?'EAST RUINS':'OVERGROWN TRAIL'}

/* chests: hidden ones only show when you are close; guarded ones stay locked while the guards live */
const CHESTS=[
  {id:'w1',t:[6,44],hidden:true,col:180,potion:2},{id:'w2',t:[26,50],hidden:true,col:150,glowcap:4},
  {id:'w3',t:[8,90],guard:['wolf','wolf','wolf'],col:320,potion:2,xp:250},{id:'w4',t:[21,79],guard:['golem','spore','spore'],col:420,ironbark:5,xp:300},
  {id:'e1',t:[90,44],guard:['golem','golem'],col:480,relic:1,xp:350},{id:'e2',t:[72,88],hidden:true,col:220,relic:1},
  {id:'e3',t:[87,75],guard:['wolf','wolf','spore'],col:360,potion:3,xp:250},{id:'e4',t:[72,46],hidden:true,col:260,relic:1},
  {id:'x1',t:[92,83],guard:[],hidden:false,col:700,relic:1,briarsteel:3,potion:2,xp:600},
  {id:'n1',t:[10,11],guard:['golem','wolf','wolf'],col:600,potion:3,relic:1,xp:500},{id:'n2',t:[87,13],hidden:true,col:400,potion:2}];
/* common caches: not saved, they refill after CACHE_T seconds or when you come back to the floor */
const CACHE_T=180;
[[20,60],[12,72],[28,40],[74,62],[88,64],[78,86],[40,30],[70,18],[30,18],[57,50]].forEach((t,i)=>CHESTS.push({id:'k'+i,t,common:true,cd:0,col:40+i%3*15,potion:i%3===0?1:0,glowcap:i%3===1?2:0,ironbark:i%3===2?2:0,
  thornleaf:i%3===0?2:0,briarsteel:i%3===1?2:0,elderbark:i%3===2?2:0}));
/* gear materials in the one-time chests */
for(const[id,m]of Object.entries({w1:{thornleaf:4},w2:{elderbark:3},w3:{briarsteel:3,elderbark:3},w4:{briarsteel:4},e1:{briarsteel:4,elderbark:4},e2:{briarsteel:3},e3:{elderbark:4},e4:{briarsteel:3},n1:{briarsteel:4,elderbark:4},n2:{elderbark:4,moonbloom:2}}))Object.assign(CHESTS.find(c=>c.id===id),m);
const OLDC=CHESTS.length;CHESTS.push(...OL.CHESTS);OL.CAMPS.forEach(([t],i)=>CHESTS.push({id:'c'+i,t,common:true,cd:0,col:55+i%3*15,potion:i%3===0?1:0,glowcap:i%4===1?2:0,ironbark:i%4===2?3:0,thornleaf:i%4===3?3:0,briarsteel:i%3===1?2:0,elderbark:i%3===2?2:0}));
for(const c of CHESTS){const t=OL.MOVED[c.id]||c.t;c.x=wx(t[0])+8;c.y=wy(t[1])+10}
const taken=c=>c.common?c.cd>0:S.chests.includes(c.id);

/* chest guards that need a fixed spot: chest id + guard number */
const GUARD_AT={w32:[14.481,87.731],w42:[24.991,78.611],e32:[90.917,74.954],n10:[7.63,14.306]};
const ROAM=[['wolf',27.676,57.546],['wolf',28.093,62.963],['spore',14,56],['wolf',9,70],['spore',17,88],['wolf',30,84],['wolf',32.491,60.602],['spore',5,58],
  ['golem',76,58],['spore',86,56],['golem',80,76],['spore',69,79],['wolf',68,60],['golem',93.231,61.991],['spore',76,44],
  ['wolf',44,48],['wolf',52,44],['spore',30,30],['golem',22,24],['wolf',38,34],['spore',64,26],['golem',72.167,14.815],['wolf',60,34],['spore',16,16],
  ['wolf',8,38],['spore',19,29],['golem',40,8],['wolf',56,9],['spore',22,6],['golem',76,6],['wolf',90,34],['spore',82,42],['wolf',42,22],['spore',56,20],['golem',8,8],['wolf',92,8],['golem',28,12],['wolf',70,32]];
/* the new land's foes: single ones, and the camps, each around its cache */
const ROAM_=[...OL.ROAM,...OL.CAMPS.flatMap(([[x,y],l])=>l.map((t,i)=>[t,x+Math.cos(.6+i*TAU/l.length)*4.6,y+Math.sin(.6+i*TAU/l.length)*3.8]))];
const NODES=[['glowcap',8,48],['glowcap',13,60],['glowcap',22,66],['glowcap',5,76],['glowcap',16,86],['glowcap',27,74],['glowcap',24,44],['glowcap',11,66],['glowcap',30,62],
  ['ironbark',12,46],['ironbark',20,58],['ironbark',7,64],['ironbark',14,78],['ironbark',25,88],['ironbark',30,68],['ironbark',18,50],['ironbark',9,84]]
  .concat([['thornleaf',15,50],['thornleaf',23,62],['thornleaf',7,70],['thornleaf',17,90],['thornleaf',28,58],['thornleaf',11,86],['thornleaf',26,82],['thornleaf',6,52],
  ['moonbloom',4,66],['moonbloom',12,92],['moonbloom',4,84],['moonbloom',29,46],['moonbloom',8,28],['moonbloom',20,38],
  ['briarsteel',93,52],['briarsteel',70,54],['briarsteel',94,74],['briarsteel',68,86],
  ['elderbark',34,14],['elderbark',64,16],['elderbark',92,30],['elderbark',8,20],['elderbark',58,40],['glowcap',36,44],['glowcap',68,34],['ironbark',40,28]],OL.NODES)
  .map(([type,tx,ty])=>({type,x:wx(tx)+8,y:wy(ty)+10,cd:0}));

/* smooth noise 0..1, fixed for every player. Used for ragged edges, worn floors and tree clumps */
const hash2=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
function vn(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);
  return(hash2(i,j)*(1-u)+hash2(i+1,j)*u)*(1-v)+(hash2(i,j+1)*(1-u)+hash2(i+1,j+1)*u)*v}
/* old rooms of the East Ruins, in design tiles: x0, y0, x1, y1 */
const HALLS=[[73,58,87,74],[66,43,75,51],[78,42,87,51],[88,48,94,57],[66,55,71,63],[89,62,94.5,73],[82,77,93.5,87],[69,83,79,92.5],[72,76,79,81],[62.5,88.6,68.5,92.6]];
const ALLH=[...HALLS,...OL.HALLS];
const SEGS=ROADS.flatMap(p=>p.slice(1).map((b,i)=>[...p[i],...b]));
/* only paths close by matter, so nearly all of them can be skipped at once. 9 = far away */
const BOX=SEGS.map(([a,b,c,d])=>[Math.min(a,c)-2,Math.min(b,d)-2,Math.max(a,c)+2,Math.max(b,d)+2]);
function pathDist(x,y){let m=81;for(let n=0;n<SEGS.length;n++){const B=BOX[n];if(x<B[0]||y<B[1]||x>B[2]||y>B[3])continue;const[a,b,c,d]=SEGS[n],vx=c-a,vy=d-b,k=clamp(((x-a)*vx+(y-b)*vy)/(vx*vx+vy*vy),0,1),q=(a+vx*k-x)**2+(b+vy*k-y)**2;if(q<m)m=q}return Math.sqrt(m)}
/* what the ground is at any point (map tiles, fractions allowed), so edges can be drawn per pixel instead of per tile.
   0 grass, 1 path, 2 village cobble, 3 ruin floor, 4 deep grass, 5 arena, 6 between the two grasses, 7 ruin wall base, 8 meadow, 9 fallen leaves */
function kindAt(i,j,grain=0){
  const x=unX(i),y=unY(j);let k=0;
  const n=y-38-Math.sin(x*.33)*1.5-Math.sin(x*.12+2)*2.4+grain*2.2;k=n<-1.6?4:n<1.6?6:0;
  if(!k){const u=y-111-Math.sin(x*.21)*1.8-(vn(i*.3,j*.3)-.5)*5+grain*2,v=x+Math.sin(y*.24)*2+(vn(i*.3+9,j*.3)-.5)*5+grain*2;k=u>0?8:v<0?9:0}
  if(x>61&&y>39&&y<94)for(const[a,b,c,d]of ALLH){const e=Math.min(x-a,c-x,y-b,d-y);if(e<0)continue;
    const worn=vn(i*.42,j*.42)+vn(i*1.3+9,j*1.3)*.35+grain*.12;       // low = grass has taken it back
    if(e<.55?worn>.5:worn>.42-Math.min(e,3)*.05)k=e<.55?7:3;break}
  const rag=(vn(i*1.1,j*1.1)-.5)*.5+grain*.12;
  if(pathDist(x,y)<(x<34&&y>40?.75:1.3)+rag)k=1;
  if((x-48)**2+((y-101)*1.3)**2<60+rag*14||(x-LAIR2[0])**2+(y-LAIR2[1])**2<(RING/T/GROW)**2+rag*14)k=1;      // South Camp, and Gravehorn's ring
  if((x-48)**2/150+(y-70)**2/80<1)k=2;
  if(i>=TOWN.x0-1&&i<TOWN.x1&&j>=TOWN.y0-1&&j<TOWN.y1&&LANES.some(([a,b,c,d])=>Math.abs(i+.5-clamp(i+.5,a,c))<1&&Math.abs(j+.5-clamp(j+.5,b,d))<1))k=2;
  return k}
const MAP=new Uint8Array(W*H);
for(let j=0;j<H;j++)for(let i=I0;i<I1;i++)MAP[j*W+i-I0]=kindAt(i,j);
function tile(base,specks,line){const[c,x]=mk(16,16);R(x,base,0,0,16,16);for(let i=0;i<18;i++)R(x,specks[i%specks.length],rnd()*15|0,rnd()*15|0,rnd()<.3?2:1,1);
  if(line){R(x,line,0,0,16,1);R(x,line,0,8,16,1);R(x,line,4,0,1,8);R(x,line,11,8,1,8)}return c}
const many=(n,...a)=>Array.from({length:n},()=>tile(...a));
const TILES=[many(5,'#3f6b36',['#356030','#4c7d3d','#5d8f45']),many(4,'#8a7048',['#7a6140','#9b8255','#6b5538']),
  many(3,'#9c9178',['#8b8069','#b0a58a'],'#776d5c'),many(4,'#6f7266',['#5f6357','#83877a','#5a7a44'],'#4d5047'),
  many(5,'#2d5130',['#254528','#38633a','#4a7440']),many(3,'#3a2f3c',['#2f2532','#4a3c4c','#5a3a48'],'#241c28'),
  many(4,'#365e33',['#2d5130','#42703a','#4f8040']),many(3,'#8d9084',['#7b7e72','#a3a698','#6a8a50'],'#5a5e52')];
const dice=gs;                                       // the two grounds of the new land must not move the dice of the old trees
TILES.push(many(11,'#5b8a3c',['#4f7d35','#6f9f49','#83b257']),many(5,'#66602f',['#585428','#8a6a30','#a8702f','#756c38']));gs=dice;
[['#fff3d6',4,5],['#ffd45e',11,9],['#f2a7b8',7,12]].forEach(([c,a,b],i)=>{const x=TILES[8][8+i].getContext('2d');R(x,c,a-1,b,3,1);R(x,c,a,b-1,1,3);R(x,'#c98a35',a,b,1,1)});
/* a tile where two kinds of ground meet is painted once, pixel by pixel, then kept. All other tiles use TILES as they are */
const variant=(i,j,v)=>v[(((i*73856093)^(j*19349663))>>>0)%v.length];
const PIX=new Map(),pixels=c=>PIX.get(c)||PIX.set(c,new Uint32Array(c.getContext('2d').getImageData(0,0,16,16).data.buffer)).get(c);
const RIM={1:0xff38556b,2:0xff4a5a68,3:0xff3a4440,7:0xff3a4440},EDGE=new Map(),KS=new Uint8Array(16*17);
function groundTile(i,j){
  const key=j*W+i-I0,plain=variant(i,j,TILES[MAP[key]]);let c=EDGE.get(key);if(c!==undefined)return c||plain;
  let same=true;const k0=MAP[key];for(let b=0;b<4&&same;b++)for(let a=0;a<4;a++)if(kindAt(i+a/3-.5,j+b/3-.5)!==k0){same=false;break}
  if(EDGE.size>4000)EDGE.clear();
  if(same){EDGE.set(key,null);return plain}
  for(let q=0;q<17;q++)for(let p=0;p<16;p++)KS[q*16+p]=kindAt(i+p/16-.5,j+(q-1)/16-.5,hash2(i*16+p>>1,j*16+q-1>>1)-.5);
  let x;[c,x]=mk(16,16);const im=x.createImageData(16,16),out=new Uint32Array(im.data.buffer);
  for(let n=0;n<256;n++){const k=KS[n+16],up=KS[n],soft=up===0||up===4||up===6||up>7;out[n]=RIM[k]&&soft?RIM[k]:pixels(variant(i,j,TILES[k]))[n]}
  x.putImageData(im,0,0);EDGE.set(key,c);return c}

/* props + solids live in a grid so only nearby ones are ever touched */
const CELL=128,GP=new Map(),GS=new Map(),ck=(i,j)=>i+','+j;
const put=(m,x,y,o)=>{const k=ck(Math.floor(x/CELL),Math.floor(y/CELL));(m.get(k)||m.set(k,[]).get(k)).push(o)};
function solid(x,y,w,h){const s={x,y,w,h};for(let i=Math.floor(x/CELL);i<=Math.floor((x+w)/CELL);i++)for(let j=Math.floor(y/CELL);j<=Math.floor((y+h)/CELL);j++){const k=ck(i,j);(GS.get(k)||GS.set(k,[]).get(k)).push(s)}return s}
function prop2(img,x,y,bw=0,bh=0,tree=false){put(GP,x,y,{img,x,y,tree});if(bw)solid(x-bw/2,y-bh,bw,bh)}
const OAK=makeTree('#24523a','#2f6a45','#458a52'),GNARL=makeTree('#2c3f2a','#3b5534','#58703c');
const HUTS=[makeHouse(84,'#4f7a42','#679a52','#3a5c30'),makeHouse(92,'#7a5a3a','#96724a','#5a402a'),makeHouse(88,'#5a6a8a','#7486a8','#3f4c68')];
const[TENT,tx_]=mk(40,32);for(let y=0;y<28;y++){const w=4+y*1.25|0;R(tx_,'#2b1a22',20-w/2-1,y+2,w+2,1);R(tx_,y%6<3?'#b5503c':'#f6e3b4',20-w/2,y+2,w,1)}R(tx_,'#2b1a22',15,16,10,14);
const[RUIN,rx_]=mk(34,30);R(rx_,'#2b1a22',1,6,32,24);R(rx_,'#83877a',2,7,30,22);R(rx_,'#2b1a22',20,6,13,9);rx_.clearRect(21,0,13,13);for(let y=13;y<29;y+=6){R(rx_,'#5a5e52',2,y,30,1);R(rx_,'#5a5e52',(y%12<6?10:20),y,1,6)}R(rx_,'#5a7a44',3,7,9,3);R(rx_,'#5a7a44',24,24,8,4);
/* patrols walk a route; offsets keep the pack loosely together */
const PATROLS=[
  [['wolf','wolf'],[[34,70],[18,66]]],[['wolf','spore'],[[18,66],[10,52],[6,44]]],[['wolf','wolf','spore'],[[18,66],[12,84],[8,90]]],
  [['golem','wolf'],[[26,50],[18,66]]],[['spore','spore'],[[8,58],[8,72]]],[['wolf','wolf'],[[28,86],[14,92]]],
  [['golem','spore'],[[64,70],[78,66]]],[['wolf','wolf'],[[84,50],[90,44]]],[['golem','spore'],[[78,66],[82,84],[72,88]]],
  [['wolf','spore'],[[72,46],[84,50]]],[['golem','wolf'],[[88,58],[88,72]]],
  [['wolf','wolf','wolf'],[[48,32],[48,48]]],[['golem','spore'],[[44,46],[24,28]]],[['wolf','spore'],[[24,28],[10,11]]],
  [['golem','wolf'],[[52,31],[70,22],[87,13]]],[['spore','wolf'],[[30,12],[36,26]]],[['wolf','wolf'],[[62,10],[78,30]]],[['golem','spore'],[[14,32],[30,40]]]];
const HERMIT_AT=[21,73],SCHOLAR_AT=[67,74];
const TABLETS=[['t1',80,48],['t2',91,68],['t3',76,90]].map(([id,tx,ty])=>({id,x:wx(tx)+8,y:wy(ty)+10,t:[tx,ty]}));
const SITES=[['a1',86,54],['a2',74,80],['a3',68,48]].map(([id,tx,ty])=>({id,x:wx(tx)+8,y:wy(ty)+8,t:[tx,ty]}));
/* waystones: the village one is always there; the field ones wake when their keeper falls */
const STONES=[{id:'home',name:'MOSSBELL VILLAGE',t:[44.3,72.2]},{id:'thornfang',name:'WEST THICKET STONE',t:[5,58]},{id:'palecap',name:'DEEP WOODS STONE',t:[59,27]},...OL.STONES].map(o=>{const t=o.id==='palecap'?OL.MOVED.stone:o.t;return{...o,x:wx(t[0])+8,y:wy(t[1])+10}});
const ELITES={
  thornfang:{type:'wolf',name:'THORNFANG',t:[8,56],hp:2100,dmg:46,speed:74,xp:600,scale:2},
  mireback:{type:'golem',name:'OLD MIREBACK',t:[90,82],hp:3000,dmg:62,speed:30,xp:800,scale:2.1,group:'x1'},
  palecap:{type:'spore',name:'THE PALE CAP',t:[60,24],hp:2250,dmg:40,speed:36,xp:700,scale:2}};
const QUEST_FOES={
  captain:{type:'golem',name:'RUIN CAPTAIN',t:[86,88],hp:2700,dmg:58,speed:32,xp:700,scale:1.9},
  alpha1:{type:'wolf',name:'ALPHA WOLF',t:[12,48],hp:1200,dmg:42,speed:72,xp:250,scale:1.7},
  alpha2:{type:'wolf',name:'ALPHA WOLF',t:[76,60],hp:1200,dmg:42,speed:72,xp:250,scale:1.7},
  alpha3:{type:'wolf',name:'ALPHA WOLF',t:[28,32],hp:1200,dmg:42,speed:72,xp:250,scale:1.7},
  mother:{type:'wolf',name:'THE PACK MOTHER',t:[18,16],hp:3300,dmg:54,speed:76,xp:900,scale:2.4}};
/* a stone is awake: the village one always, two when their keeper has fallen, those of the new land once touched */
const awake=o=>o.id==='home'||S.elites.includes(o.id)||S.stones.includes(o.id);
/* breakables: crates are solid until smashed, brambles are not */
const BREAK=[...[[36,69],[13,68],[24,57],[67,66],[80,70],[86,64],[75,50],[88,48],[70,84],[80,88],[46,38],[42,54],[62,26],[22,26],[50,100],[46,99]].map(t=>['crate',...t]),
  ...[[31,69],[22,62],[15,56],[9,80],[16,80],[28,80],[9,46],[24,48],[44,52],[52,40],[40,40],[20,20],[76,18],[66,28],[36,22],[56,52]].map(t=>['bush',...t])];
const clear=[...PATROLS.flatMap(p=>p[1].map(([x,y])=>[x,y,2.6])),[...HERMIT_AT,4.5],[...SCHOLAR_AT,4.5],...TABLETS.map(o=>[...o.t,2]),...SITES.map(o=>[...o.t,3.5]),
  ...STONES.slice(0,3).map(o=>[...o.t,2.6]),...Object.values(ELITES).map(o=>[...o.t,4]),...Object.values(QUEST_FOES).map(o=>[...o.t,3.5]),...BREAK.map(b=>[b[1],b[2],1.6]),[48,101,11],[48,70,14],[48,19,12],[48,6,4],...CHESTS.slice(0,OLDC).map(c=>[...c.t,3.4]),...NODES.slice(0,-OL.NODES.length).map(n=>[(n.x-X0)/T,n.y/T,1.8]),...ROAM.map(r=>[r[1],r[2],2.5]),...Object.values(GUARD_AT).map(p=>[...p,1.5])];
/* faint tree-free trails lead to every chest, so hidden ones can always be reached */
const trails=(l,roads)=>l.map(c=>{const[x,y]=c.t;let best=null,bd=1e9;for(const p of roads)for(let i=1;i<p.length;i++)for(let k=0;k<=1;k+=.05){const q=[p[i-1][0]+(p[i][0]-p[i-1][0])*k,p[i-1][1]+(p[i][1]-p[i-1][1])*k],d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;best=q}}return[[x,y],best]});
const TRAILS=trails([...CHESTS.slice(0,OLDC),...STONES.slice(0,3),...TABLETS,...SITES,{t:HERMIT_AT},{t:SCHOLAR_AT},...Object.values(ELITES),...Object.values(QUEST_FOES)],PATHS2);
const trailDist=lineTo(TRAILS);
/* the same three rules for the new land */
const NEWT=lineTo(trails([...Object.values(OL.MOVED).map(t=>({t})),...OL.CHESTS,...OL.STONES,...OL.CAMPS.map(([t])=>({t})),{t:LAIR2},{t:[GATE2[0],GATE2[1]+2]},...OL.NODES.map(([,a,b])=>({t:[a,b]})),...OL.SIGHTS.map(o=>({t:o.t}))],ROADS));
const clear2=[[...LAIR2,11.5],[GATE2[0],GATE2[1]+1,4],...Object.values(OL.MOVED).map(t=>[...t,4]),...OL.CHESTS.map(c=>[...c.t,3.6]),...OL.STONES.map(o=>[...o.t,3]),...OL.CAMPS.map(([t])=>[...t,6]),...OL.NODES.map(([,a,b])=>[a,b,2]),...ROAM_.map(([,a,b])=>[a,b,2.4]),...OL.BREAK.map(([,a,b])=>[a,b,1.6]),...OL.SIGHTS.map(o=>[...o.t,3.4])];
const open2=(x,y)=>newDist(x,y)<1.9||NEWT(x,y)<1.3||clear2.some(([a,b,r])=>Math.hypot(x-a,y-b)<r);
/* the old land. Its outer rows used to be a closed wall of trees: they are thinned out now, in a way that leaves every other tree where it was */
for(let j=1;j<OLDH;j+=2)for(let i=1;i<OLDW;i+=2){
  const u=i+(rnd()-.5)*.5,v=j+(rnd()-.5)*.5,x=unX(u),y=unY(v),edge=i<4||i>OLDW-5||j<3||j>OLDH-4;
  const ruins=y>40&&y<94&&x>62,base_=y>40&&y<94&&x<34?.68:y<38?.56:ruins?.2:.4,
    clump=vn(u*.17+40,v*.17),dens=edge?1:ruins&&HALLS.some(([a,b,c,d])=>x>a-.5&&x<c+.5&&y>b-.5&&y<d+1)?.03:clump>.5?Math.min(.96,base_*1.75):base_*.3;   // groves and clearings
  if(rnd()>dens)continue;
  if(u>TOWN.x0-3&&u<TOWN.x1+3&&v>TOWN.y0-3&&v<TOWN.y1+3)continue;
  if(!edge&&(PATROLS.some(([,r])=>r.slice(1).some((b,k)=>segDist(x,y,r[k],b)<1.3))||tdist(x,y)<1.8||trailDist(x,y)<1.4||clear.some(([a,b,r])=>Math.hypot(x-a,y-b)<r)))continue;
  if(edge&&(Math.abs(x-48)<3&&y<8||Math.abs(x-48)<5&&y>102))continue;
  const kind=[OAK,GNARL,DARK,PINE][rnd()*4|0];
  if(j>=3&&(edge&&(hash2(i,j)>base_*.7||trailDist(x,y)<1.4||clear.some(([a,b,r])=>Math.hypot(x-a,y-b)<r))||open2(x,y)))continue;
  prop2(kind,X0+u*T,v*T+8,12,9,true)}
/* the new land, with its own dice so the old one stays the same */
{let q=440129;const r_=()=>(q=(q*16807)%2147483647)/2147483647;
for(let j=1;j<H;j+=2)for(let i=I0+2;i<I1;i+=2){if(i>0&&i<OLDW&&j<OLDH)continue;
  const u=i+(r_()-.5)*.5,v=j+(r_()-.5)*.5,x=unX(u),y=unY(v),edge=i<I0+4||i>I1-5||j<3||j>H-4,clump=vn(u*.17+40,v*.17),a=r_(),b=r_();
  const d=y<38?.56:y>111?.2:x<0?.62:x>94?.2:.4;
  if(!edge&&(a>(clump>.5?Math.min(.96,d*1.75):d*.3)||open2(x,y)||tdist(x,y)<1.8||trailDist(x,y)<1.4||clear.some(([a,b,r])=>Math.hypot(x-a,y-b)<r)||x>94&&ALLH.some(([a,b,c,d])=>x>a-.5&&x<c+.5&&y>b-.5&&y<d+1)))continue;
  prop2((x<0&&y>39&&y<111?[OL.GOLD,OL.RUST,GNARL,OL.GOLD]:y>111?[OAK,PINE,PINE,OL.GOLD]:[OAK,GNARL,DARK,PINE])[b*4|0],X0+u*T,v*T+8,12,9,true)}}
for(const o of OL.SIGHTS)prop2(o.img,wx(o.t[0])+8,wy(o.t[1])+8,o.w,o.h);
/* antler posts around Gravehorn's ground, open to the north and south. You can walk between them */
for(let i=0;i<20;i++){const a=(i+.5)*TAU/20;if(Math.abs(Math.cos(a))>.25)prop2(OL.POST,BOSS_AT.x+Math.cos(a)*(RING+6),BOSS_AT.y+Math.sin(a)*(RING+6))}
/* broken walls stand along the edges of the old rooms, with a few fallen stones beside them */
const roomFor=(tx,ty)=>!(tdist(tx,ty)<2.2||trailDist(tx,ty)<2||open2(tx,ty)||newDist(tx,ty)<2.4||clear.some(([a,b,r])=>Math.hypot(tx-a,ty-b)<r));
for(const[a,b,c,d]of[...HALLS.slice(0,-1),...OL.HALLS]){const wall=(tx,ty)=>{if(vn(tx*.55+7,ty*.55)<.36||!roomFor(tx,ty))return;prop2(RUIN,wx(tx),wy(ty)+8,30,11);if(rnd()<.18&&roomFor(tx+1.6,ty+1.4))prop2(ROCK,wx(tx+1.6),wy(ty+1.4),22,11)};
  for(let x=a+.6;x<c;x+=1.55){wall(x,b+.2);wall(x,d-.2)}for(let y=b+1.6;y<d-1;y+=1.3){wall(a+.3,y);wall(c-.3,y)}}

for(const[x,y]of[[42,100],[55,101]])prop2(TENT,wx(x),wy(y),34,12);
for(const[x,y,i]of[[44,104,CRATE],[53,105,BARREL]])prop2(i,wx(x),wy(y),14,9);
solid(DOOR2.x-24,DOOR2.y-16,8,14);solid(DOOR2.x+16,DOOR2.y-16,8,14);
/* thorn runners beside the paths of the south-west: every one grows out from the door, so its flower points away from it and its thick end toward it. More of them the closer you are */
for(const p of ROADS)for(let i=1;i<p.length;i++){const[a,b]=p[i-1],[c,d]=p[i],l=Math.hypot(c-a,d-b);for(let k=2;k<l;k+=2.5){const x=a+(c-a)*k/l,y=b+(d-b)*k/l,q=Math.hypot(x-GATE2[0],y-GATE2[1]);if(q>46||hash2(x*3|0,y*3|0)>1.15-q/46)continue;
  const s=hash2(x*5|0,y*7|0)<.5?-1:1,u=x-(d-b)/l*1.9*s,v=y+(c-a)/l*1.9*s,n=Math.round(Math.atan2(v-GATE2[1],u-GATE2[0])/(TAU/16));prop2(OL.THORN[(n+16)%16],wx(u),wy(v),0,0)}}

const[FIRE,fx_]=mk(16,14);R(fx_,'#2b1a22',1,9,14,4);R(fx_,'#6b4a35',2,10,12,2);disc(fx_,'#e4574a',8,7,4,4);disc(fx_,'#ffd45e',8,8,2,3);
prop2(TENT,wx(19),wy(72),34,12);prop2(FIRE,wx(23)+8,wy(74),10,6);prop2(BARREL,wx(23),wy(72),12,8);prop2(STUMP,wx(19),wy(75),14,8);
prop2(TENT,wx(65),wy(73),34,12);prop2(CRATE,wx(69),wy(73),14,9);prop2(CRATE,wx(70),wy(74),14,9);prop2(RUIN,wx(70),wy(76)+8,30,11);
/* ---------- town exterior: all of it is ordinary culled props ---------- */
const WELL=(()=>{const[c,x]=mk(30,34),O='#2b1a22';R(x,O,4,4,3,22);R(x,O,23,4,3,22);R(x,O,1,1,28,8);R(x,'#b5503c',2,2,26,6);disc(x,O,15,25,14,8);disc(x,'#9b96a0',15,24,13,7);disc(x,'#24495a',15,23,9,4);R(x,'#6fd6e8',11,22,5,1);R(x,'#7c4f34',14,8,2,10);R(x,'#8c5a32',11,16,8,6);return c})();
const LAMP=(()=>{const[c,x]=mk(9,28),O='#2b1a22';R(x,O,3,8,3,20);R(x,'#77727f',4,9,1,18);R(x,O,0,0,9,11);R(x,'#ffd45e',1,2,7,7);R(x,'#fff0b8',3,3,3,4);R(x,'#c9a24a',1,1,7,1);return c})();
const BENCH=(()=>{const[c,x]=mk(24,12),O='#2b1a22';R(x,O,0,0,24,5);R(x,'#b67c52',1,1,22,3);R(x,O,0,5,24,4);R(x,'#8c5a32',1,6,22,2);for(const i of[2,19])R(x,O,i,9,3,3);return c})();
const STALL=(()=>{const[c,x]=mk(44,36),O='#2b1a22';for(const i of[2,39])R(x,O,i,8,3,28);R(x,O,0,0,44,13);for(let i=0;i<7;i++)R(x,i%2?'#f6e3b4':'#b5503c',1+i*6,1,6,11);R(x,O,0,22,44,12);R(x,'#8c5a32',1,23,42,10);for(let i=0;i<6;i++){R(x,O,4+i*6,17,6,6);R(x,['#e4574a','#8cc152','#ffd45e','#b184cc'][i%4],5+i*6,18,4,4)};return c})();
const BUSH_T=(x,y)=>prop2(BUSH2,x*T+X0,y*T,0,0);
const tprop=(img,tx,ty,bw=0,bh=0)=>prop2(img,X0+tx*T,ty*T,bw,bh);
for(const r of ROOMS){const h=makeHouse(r.w,...r.roof);tprop(h,r.bx,r.by,r.w-14,40)}
for(const[x,y]of[[52,115],[59,115]])tprop(makeHouse(72,'#7a5a3a','#96724a','#5a402a'),x,y,58,36);
tprop(WELL,60,92,24,12);
for(const[x,y]of[[58,89],[72,89],[58,102],[72,102],[62,83],[68,83],[62,112],[68,112],[49,92],[82,92],[49,99],[82,99]])tprop(LAMP,x,y,4,4);
for(const[x,y]of[[56,97],[61,101],[69,101],[60,86],[50,104],[80,101]])tprop(BENCH,x,y,22,7);
for(const x of[70,74,78])tprop(STALL,x,101,42,11);
tprop(FIRE,79,88.5,12,6);tprop(STUMP,81,89,14,8);tprop(CRATE,81,87,14,9);tprop(BARREL,69,88,12,8);tprop(BARREL,80,106,12,8);
for(let x=TOWN.x0;x<=TOWN.x1;x++)if(Math.abs(x-65)>2.5){tprop(FH,x+.5,TOWN.y0,16,6);tprop(FH,x+.5,TOWN.y1,16,6)}
for(let y=TOWN.y0+1;y<TOWN.y1;y++)if(Math.abs(y-95)>2.5){tprop(FV,TOWN.x0,y,6,16);tprop(FV,TOWN.x1+1,y,6,16)}
for(const o of STONES)solid(o.x-8,o.y-9,16,9);

/* minimap and world map images */
const COLR=['#4a7a3e','#c2a670','#d3c6aa','#9a9c90','#335a36','#3a2f3c','#3e6a3a','#b9bbae','#6a9a48','#7a6f38'];
const[MAPIMG,mx_]=mk(W*3,H*3);
{const im=mx_.createImageData(W*3,H*3),out=new Uint32Array(im.data.buffer),rgb=COLR.map(c=>{const v=parseInt(c.slice(1),16);return(0xff000000|(v&255)<<16|v&0xff00|v>>16)>>>0});
for(let y=0;y<H*3;y++)for(let x=0;x<W*3;x++)out[y*W*3+x]=rgb[kindAt(x/3-.33+I0,y/3-.33)];mx_.putImageData(im,0,0)}
/* trees melt into soft groves; of everything else only buildings, fences and tents are worth showing */
for(const list of GP.values())for(const p of list)if(p.tree)disc(mx_,unY(p.y/T)<38?'#2b4d30':p.img===OL.GOLD||p.img===OL.RUST?'#94602e':'#3d6835',(p.x-XL)/T*3|0,(p.y-12)/T*3|0,3,3);
for(const list of GP.values())for(const p of list){const x=(p.x-XL)/T*3|0,y=p.y/T*3|0;
  if(OL.SIGHTS.some(o=>o.img===p.img)){const w=p.img.width/T*2|0;R(mx_,'#2b1a22',x-(w>>1)-1,y-5,w+2,6);R(mx_,'#c3beba',x-(w>>1),y-4,w,4);continue}
  if(p.img===FH||p.img===FV)R(mx_,'#8a6238',x-1,y-2,3,3);
  else if(p.img===TENT)R(mx_,'#b5503c',x-3,y-5,6,5);
  else if(p.img.height>40&&!p.tree){const w=p.img.width/T*3|0;R(mx_,'#5a3526',x-(w>>1)-1,y-12,w+2,13);R(mx_,'#a8604a',x-(w>>1),y-11,w,11)}}

/* ---------- villagers ---------- */
const look=(h,H_,c,t)=>character({h,H:H_,s:'#e0ac82',e:'#20141a',b:'#c9785f',c,t,L:'#5a3a2c',g:'#c9a24a',p:'#3d3a4a',o:'#33231d'});
const FOLK=[
  {id:'elder',name:'Elder Rowan',x:wx(46),y:wy(65),sprite:look('#c9c2b8','#e8e2d8','#6f8f45','#4a6a3a'),kind:'kill',need:8,col:500,xp:900,
    ask:['The wolves have grown bold since the stair opened.','Put down 8 Thorn Wolves for us, would you?'],thanks:'The paths feel safer already. Take this.'},
  {id:'herb',name:'Nim the Herbalist',x:wx(43),y:wy(73),sprite:look('#8a3f2b','#c2643a','#d9b8ff','#7a5a9a'),kind:'glowcap',need:6,col:250,potion:5,xp:450,
    ask:['My shelves are bare and the thicket is full of teeth.','Bring me 6 Glowcaps from the west.'],thanks:'Lovely. These potions are yours.'},
  {id:'wood',name:'Oren the Woodwright',x:wx(55),y:wy(73),sprite:look('#3b2a26','#5a4038','#c98a35','#8a4a38'),kind:'ironbark',need:6,col:550,xp:700,
    ask:['Our gate is rotting and only ironbark will hold.','Cut me 6 lengths from the west thicket.'],thanks:'Good, dense wood. You earned this.'},
  {id:'scout',name:'Scout Lira',x:wx(50),y:wy(62),sprite:look('#e0a64a','#f6d98a','#2f7f86','#225c66'),kind:'chest',need:4,col:700,xp:1000,
    ask:['Old caches are scattered all through these woods.','Open 4 chests. Watch the guarded ones.'],thanks:'You have a good eye. Here is your share.'}];
const HERMIT={name:'Hermit Fenn',x:wx(HERMIT_AT[0])+8,y:wy(HERMIT_AT[1])+10,sprite:look('#8a8a8a','#b8b8b0','#5a4a3a','#3f5a35')};
const SCHOLAR={name:'Scholar Ivo',x:wx(SCHOLAR_AT[0])+8,y:wy(SCHOLAR_AT[1])+10,sprite:look('#3b2a26','#5a4038','#2f5a7a','#c9a24a')};
const SMITH={name:'Brannoc the Smith',x:wx(56)+8,y:wy(70)+10,sprite:look('#2b1a22','#4a3038','#8a5230','#3d3a4a')};
for(const n of[HERMIT,SCHOLAR]){solid(n.x-6,n.y-7,12,7)}
/* ---------- interiors ---------- */
const RM=Object.fromEntries(ROOMS.map(r=>[r.id,r]));
const inside=(n,id,x,y)=>{n.x=RM[id].x0+x;n.y=y;n.dir='down';n.room=id};
const INNKEEP={name:'Marta the Innkeeper',sprite:look('#8a3f2b','#c2643a','#f6efe0','#b5503c')};
inside(FOLK[0],'elder',112,74);inside(FOLK[1],'apoth',112,52);inside(FOLK[3],'guard',84,66);inside(SMITH,'smithy',92,70);inside(INNKEEP,'inn',46,54);
/* furniture: [kind,x,y,w,h]; everything except rugs blocks movement */
const FURN={inn:[['rug',92,96,56,30],['counter',16,62,66,13],['shelf',18,20,60,14],['bed',140,34,26,42],['bed',186,34,26,42],['table',30,106,34,18],['table',160,108,34,18],['barrel',92,30,14,14],['stove',111,28,24,18]],
  smithy:[['forge',20,26,48,30],['anvil',62,88,20,12],['shelf',150,20,56,14],['barrel',196,60,14,14],['barrel',196,78,14,14],['table',24,112,40,18]],
  apoth:[['shelf',16,20,60,16],['shelf',148,20,60,16],['counter',72,60,80,12],['pot',24,112,16,14],['pot',186,112,16,14],['table',172,70,30,18]],
  elder:[['rug',80,88,64,36],['shelf',16,20,70,16],['bed',20,100,26,40],['table',92,40,40,18],['pot',196,120,14,14]],
  guard:[['rack',24,22,50,14],['rack',150,22,50,14],['table',112,90,52,24],['bed',188,104,24,40],['barrel',20,66,14,14]]};
for(const r of ROOMS){r.items=FURN[r.id];r.solids=r.items.filter(i=>i[0]!=='rug').map(([,x,y,w,h])=>({x:r.x0+x,y,w,h}))}
CHESTS.push({id:'i1',x:RM.elder.x0+188,y:64,col:150,potion:2},{id:'i2',x:RM.guard.x0+36,y:132,col:120,potion:1,ironbark:2});
const roomFolk=r=>[...FOLK,SMITH,INNKEEP].filter(n=>n.room===r.id);
/* townsfolk: walk, pause, turn, pick the next spot near home */
const townsfolk=(name,tx,ty,cols,line)=>({name,x:X0+tx*T,y:ty*T,sprite:look(...cols),line});
const PEOPLE=[townsfolk('Tilda',61,97,['#e0a64a','#f6d98a','#f2a7b8','#8a5a9a'],'The well water is cold even at noon.'),
  townsfolk('Garrick',70,97,['#3b2a26','#5a4038','#8a5230','#4a4048'],'The smithy rings from dawn. You get used to it.'),
  townsfolk('Hessa',74,98,['#8a3f2b','#c2643a','#8cc152','#4a6a3a'],'Fresh from the stalls. Well, fresh enough.'),
  townsfolk('Old Perrin',56,100,['#c9c2b8','#e8e2d8','#5a6a8a','#3f4c68'],'Rest at the inn before you go far.'),
  townsfolk('Wynn',64,113,['#8a8a8a','#b8b8b0','#d9b8ff','#5a4a3a'],'The fence keeps the wolves out. Mostly.')];
const WALKERS=[FOLK[2],...PEOPLE];
/* Garrick and Hessa run Lantern Camp on Floor 3 (camp.js). They leave Mossbell once you have been up there and the celebration is over */
const moved=n=>(n===PEOPLE[1]||n===PEOPLE[2])&&!!window.Floor3?.known&&!!window.Hearth?.state.party;
WALKERS.forEach((n,i)=>Object.assign(n,{hx:n.x,hy:n.y,goal:null,wait:.5+i*.5,anim:0,dir:'down',walking:false,turned:false}));
const inTown=(x,y)=>x>X0+(TOWN.x0+1)*T&&x<X0+TOWN.x1*T&&y>(TOWN.y0+1)*T&&y<(TOWN.y1-1)*T;
function clearLine(a,b,x,y){const n=Math.ceil(Math.hypot(x-a,y-b)/5);for(let i=1;i<=n;i++)if(blocked(a+(x-a)*i/n,b+(y-b)*i/n,6))return false;return true}
function updateFolk(dt){for(const n of WALKERS){if(moved(n))continue;
  if(Math.hypot(P.x-n.x,P.y-n.y)<30){n.walking=false;n.dir=face(Math.atan2(P.y-n.y,P.x-n.x));n.wait=Math.max(n.wait,.8);continue}
  if(n.wait>0){n.walking=false;n.wait-=dt;if(!n.turned&&n.wait<.6){n.turned=true;n.dir=['down','left','right','up'][Math.random()*4|0]}continue}
  if(!n.goal){const x=n.hx+rand(-72,72),y=n.hy+rand(-56,56);if(inTown(x,y)&&clearLine(n.x,n.y,x,y))n.goal=[x,y];else n.wait=.2;continue}
  const dx=n.goal[0]-n.x,dy=n.goal[1]-n.y,l=Math.hypot(dx,dy),stop=()=>{n.goal=null;n.wait=rand(1.2,3);n.turned=false;n.walking=false};
  if(l<2){stop();continue}
  const nx=n.x+dx/l*22*dt,ny=n.y+dy/l*22*dt;if(blocked(nx,ny,5)){stop();continue}
  n.x=nx;n.y=ny;n.walking=true;n.anim+=dt*6;n.dir=face(Math.atan2(dy,dx))}}
prop2((function(){const[c,x]=mk(34,38),O='#2b1a22';for(const i of[3,26]){R(x,O,i,10,5,28);R(x,'#7c4f34',i+1,11,3,26)}R(x,O,0,7,34,23);R(x,'#96724a',1,8,32,21);R(x,O,0,3,34,6);R(x,'#4f7a42',1,4,32,4);for(const[p,q]of[[4,11],[14,13],[24,10]]){R(x,'#f6efe0',p,q,7,10);R(x,'#8a7661',p+1,q+3,5,1);R(x,'#b5503c',p+3,q,1,2)}return c})(),BOARD2.x,BOARD2.y,28,9);
const BOARD_LIST={wolf:{name:'PACK HUNT',need:8,col:260,xp:400},spore:{name:'SPORE PURGE',need:6,col:300,xp:450},golem:{name:'GOLEM BREAKING',need:3,col:420,xp:600}};

const qOf=n=>S.quests[n.id]||(S.quests[n.id]={s:'none',n:0});
const progress=n=>{const q=qOf(n);return n.kind==='kill'?q.n:n.kind==='chest'?Math.max(q.n,S.chests.length):inv[n.kind]||0};
function talk2(n){const q=qOf(n);
  if(q.s==='none')startTalk(n,n.ask,{sel:1,choices:['ACCEPT','LATER'],pick:i=>{if(i===0){q.s='active';q.n=0;save2();sfx.up();startTalk(n,['Thank you. Come back when it is done.'])}else startTalk(n,['Another time, then.'])}});
  else if(q.s==='active'){if(progress(n)<n.need)startTalk(n,[`Not yet. ${Math.min(progress(n),n.need)} of ${n.need} so far.`]);
    else startTalk(n,[n.thanks],{end:()=>{if(q.s!=='active')return;q.s='done';if(n.kind==='glowcap'||n.kind==='ironbark')inv[n.kind]-=n.need;coins+=n.col;if(n.potion)inv.potion+=n.potion;sfx.up();gain(n.xp);save2();save()}})}
  else if(n.id==='herb')startTalk(n,['I can brew a potion from 3 Glowcaps.'],{choices:['BREW','NO'],pick:i=>{if(i===0&&(inv.glowcap||0)>=3){inv.glowcap-=3;inv.potion++;sfx.up();save();startTalk(n,['One potion, fresh.'])}else startTalk(n,[i?'Suit yourself.':'You need 3 Glowcaps.'])}});
  else startTalk(n,[window.Hearth?.line(n)||'Stay on your guard out there.'])}

/* ---------- items ---------- */
Object.assign(ITEMS,{glowcap:{name:'GLOWCAP',desc:'A FAINTLY SHINING MUSHROOM.'},ironbark:{name:'IRONBARK',desc:'DENSE TIMBER FROM THE THICKET.'},
  relic:{name:'RUIN RELIC',desc:'A KEEPSAKE FROM THE EAST RUINS.'},crown:{name:'BRIAR CROWN',desc:'FLOOR 2 TROPHY.'},
  thornleaf:{name:'THORNLEAF',desc:'A BITTER THICKET HERB.'},moonbloom:{name:'MOONBLOOM',desc:'A PALE FLOWER FROM THE DARK.'},briarsteel:{name:'BRIARSTEEL',desc:'TIER 2 METAL. USED AT THE QUEST BOARD.'},
  elderbark:{name:'ELDERBARK',desc:'TIER 2 TIMBER. USED AT THE QUEST BOARD.'},gpotion:{name:'GREATER POTION',desc:'RESTORES 120 HP.'},
  hushsilver:{name:'HUSHSILVER',desc:'A PALE ORE FROM FLOOR 3. IT RINGS WITHOUT A SOUND.'},lampsilk:{name:'LAMP SILK',desc:'GLOWING THREAD, SPUN BY THE LAMP MOTHS OF FLOOR 3.'},mistpelt:{name:'MIST PELT',desc:'SOFT GREY FUR FROM A MIST LYNX.'}});
function icon2(type,x,y){const O='#2b1a22';
  if(type==='glowcap'){R(g,O,x-2,y,5,7);R(g,'#f6e3b4',x-1,y,3,6);disc(g,O,x,y-2,7,4);disc(g,'#6fd6c8',x,y-2,6,3);R(g,'#d8fff6',x-3,y-3,2,2);R(g,'#d8fff6',x+2,y-2,1,1);return true}
  if(type==='ironbark'){R(g,O,x-7,y-4,15,9);R(g,'#5a4038',x-6,y-3,13,7);R(g,'#8a6a52',x-6,y-2,13,1);disc(g,'#c9a27a',x+5,y,2,3);return true}
  if(type==='relic'){disc(g,O,x,y,6,6);disc(g,'#c9a24a',x,y,5,5);R(g,'#2f7f86',x-2,y-2,5,5);R(g,'#bdefff',x-1,y-1,2,2);return true}
  if(type==='crown'){R(g,O,x-7,y-5,15,11);R(g,'#4f7a42',x-6,y,13,5);for(const i of[-6,-1,4])R(g,'#4f7a42',x+i,y-4,3,4);R(g,'#e4574a',x-1,y+1,3,3);return true}
  if(type==='thornleaf'){R(g,O,x-1,y-2,3,9);for(const[a,b]of[[-6,-2],[2,-4],[-3,-7]]){R(g,O,x+a-1,y+b-1,7,5);R(g,'#8cc152',x+a,y+b,5,3)}R(g,'#e4574a',x+2,y+2,2,2);return true}
  if(type==='moonbloom'){R(g,'#3a5c30',x,y,2,7);disc(g,O,x,y-2,6,5);disc(g,'#d9e4ff',x,y-2,5,4);R(g,'#ffd45e',x-1,y-3,3,3);return true}
  if(type==='briarsteel'){disc(g,O,x,y,7,6);disc(g,'#77727f',x,y,6,5);R(g,'#ff8ab0',x-3,y-2,3,3);R(g,'#ffd0e0',x+1,y,2,3);return true}
  if(type==='elderbark'){R(g,O,x-7,y-5,15,11);R(g,'#7a3f4a',x-6,y-4,13,9);R(g,'#b86a6a',x-6,y-2,13,1);R(g,'#b86a6a',x-6,y+2,13,1);return true}
  if(type==='hushsilver'){for(const[a,b,h]of[[-6,-1,6],[-2,-7,12],[3,-3,8]]){R(g,O,x+a-1,y+b-1,6,h+2);R(g,'#7f98ab',x+a,y+b,4,h);R(g,'#dff2fa',x+a,y+b,2,h-2);R(g,'#7fe8dc',x+a+1,y+b+h-2,2,1)}return true}
  if(type==='lampsilk'){disc(g,O,x,y,5,7);disc(g,'#e8c878',x,y,4,6);for(const b of[-4,-1,2])R(g,'#fff3c4',x-3,y+b,7,1);R(g,'#ffb040',x-1,y-1,3,3);R(g,O,x,y-9,1,3);return true}
  if(type==='mistpelt'){R(g,O,x-7,y-5,15,11);R(g,O,x-5,y-7,3,15);R(g,O,x+3,y-7,3,15);R(g,'#8fa0a2',x-6,y-4,13,9);R(g,'#8fa0a2',x-4,y-6,1,13);R(g,'#8fa0a2',x+4,y-6,1,13);R(g,'#d5e0dd',x-3,y-3,7,6);for(const[a,b]of[[-5,-2],[4,1],[-4,3]])R(g,'#5f7074',x+a,y+b,2,1);return true}
  if(type==='gpotion'){R(g,O,x-2,y-8,5,5);R(g,'#c08a4e',x-1,y-7,3,2);disc(g,O,x,y+1,7,6);disc(g,'#b04ad8',x,y+1,6,5);R(g,'#f0c8ff',x-3,y-2,2,2);return true}
  return false}

/* ---------- story quests (quest board), training, gear ---------- */
const STORY={
  herbs:{name:'THE THICKET REMEDY',steps:[['thornleaf',5,'PICK THORNLEAF'],['moonbloom',4,'PICK MOONBLOOM'],['hermit',1,'SEE HERMIT FENN']],col:400,xp:800,points:1,briarsteel:4,elderbark:4,reward:'1 POINT, 4+4 TIER 2 MATS'},
  ambush:{name:'RUINS AMBUSHES',steps:[['ambush',3,'SPRING 3 AMBUSHES'],['scholar',1,'SEE SCHOLAR IVO'],['captain',1,'SLAY RUIN CAPTAIN']],col:600,xp:1100,points:2,coat:1,reward:'2 POINTS, THORNWEAVE COAT'},
  alpha:{name:'THE ALPHA HUNT',steps:[['wolf',10,'CULL WOLVES'],['alpha',3,'SLAY ALPHAS'],['mother',1,'SLAY PACK MOTHER']],col:800,xp:1400,points:2,edge:1,get reward(){return'2 POINTS, '+Equip.WEAPONS[Equip.tier(3)].name}}};
const stOf=id=>S.story[id]||(S.story[id]={s:'none',step:0,n:0});
const atStep=(id,type)=>{const q=S.story[id];return!!q&&q.s==='active'&&STORY[id].steps[q.step][0]===type};
function bump(type){for(const id in STORY){if(!atStep(id,type))continue;const q=S.story[id],st=STORY[id].steps[q.step];q.n++;
  if(q.n>=st[1]){q.step++;q.n=0;if(q.step>=STORY[id].steps.length){q.s='ready';q.step--;q.n=st[1];banner={s:'CLAIM AT THE QUEST BOARD',t:0,small:true,col:'#ffd45e'}}else banner={s:'NEXT: '+STORY[id].steps[q.step][2],t:0,small:true,col:'#a5e27a'};sfx.up();syncQuestFoes()}
  save2()}}
function claimStory(id){const q=stOf(id),Q=STORY[id];if(q.s!=='ready')return;q.s='done';coins+=Q.col;S.points+=Q.points;
  for(const k of['briarsteel','elderbark'])if(Q[k])inv[k]=(inv[k]||0)+Q[k];for(const k of['coat','edge'])if(Q[k]){if(gearLv(k)){inv.briarsteel=(inv.briarsteel||0)+4;inv.elderbark=(inv.elderbark||0)+4}else{setGear(k,1);if(k==='coat')window.Equip?.got(k)}}  // already forged: pay materials instead
  note=Q.name+' COMPLETE';sfx.up();gain(Q.xp);save2();save()}
const acc=k=>window.Equip?Equip.bonus(k):0;
const dmgBonus=()=>1+S.train.might*.06+acc('atk');
const armorBonus=()=>S.train.guard*3+acc('def');
function setVit(v,noHeal){const d=v-F.vit;F.vit=v;P.max+=d;if(!P.dead)P.hp=clamp(P.hp+(noHeal?0:Math.max(0,d)),1,P.max)}
const maxBonus=()=>S.train.vit*20+acc('hp');
function train(k){if(!S.points||S.train[k]>=3)return;S.points--;S.train[k]++;if(k==='vit')setVit(maxBonus());sfx.up();save2()}
const HONE={briarsteel:4,elderbark:4};
function hone(k){if(gearLv(k)!==1)return;if((inv.briarsteel||0)<HONE.briarsteel||(inv.elderbark||0)<HONE.elderbark){note='YOU NEED 4 BRIARSTEEL AND 4 ELDERBARK';return}
  inv.briarsteel-=HONE.briarsteel;inv.elderbark-=HONE.elderbark;setGear(k,2);note='UPGRADED!';sfx.up();save2();save()}

/* ---------- hermit and scholar ---------- */
function talkHermit(){
  if(atStep('herbs','hermit')){startTalk(HERMIT,['Thornleaf and moonbloom. You picked them clean, too.','Tell the board the remedy is brewing.'],{end:()=>bump('hermit')});return}
  startTalk(HERMIT,['Few visitors this deep. Care to trade?'],{choices:['TRADE','LEAVE'],pick:i=>{dialog=null;if(i===0)openMenu('f2shop')}})}
const WARE=[['potion',PRICE.potion],['gpotion',90],['thornleaf',30],['moonbloom',45],['glowcap',25]];
function buy2(k,c){if(coins<c){note='NOT ENOUGH MARKS';beep(140,.1,'square',.04);return}coins-=c;inv[k]=(inv[k]||0)+1;note='BOUGHT '+ITEMS[k].name;sfx.talk();save()}
function talkScholar(){
  if(atStep('ambush','scholar')){startTalk(SCHOLAR,['Ambushes? Then they have a captain.','Look for him south of the ruins.'],{end:()=>bump('scholar')});return}
  const hint=S.fieldBoss?'You felled Gravehorn. Remarkable.':'Gravehorn charges twice, then rests. Strike as it rests.';
  if(S.scholar==='none')startTalk(SCHOLAR,[hint,'Three rune tablets lie in the ruins. Bring me their rubbings.'],{sel:1,choices:['ACCEPT','LATER'],pick:i=>{if(i===0){S.scholar='active';save2();sfx.up();startTalk(SCHOLAR,['Look north, far east, and south of the ruins.'])}else startTalk(SCHOLAR,['The tablets are not going anywhere.'])}});
  else if(S.scholar==='active'){if(S.tablets.length<3)startTalk(SCHOLAR,[`${S.tablets.length} of 3 tablets so far.`,hint]);
    else startTalk(SCHOLAR,['The runes name its weak point: the heart under the ribs.','Your blows will bite Gravehorn deeper now.'],{end:()=>{if(S.scholar!=='active')return;S.scholar='done';S.points++;inv.gpotion=(inv.gpotion||0)+2;sfx.up();banner={s:'GRAVEHORN\'S BANE LEARNED',t:0,small:true,col:'#ffd45e'};gain(600);save2();save()}})}
  else startTalk(SCHOLAR,[hint])}

/* ---------- blacksmith ---------- */
/* 'edge' is Brannoc's weapon for the class in use: a sword, bow, staff or mace. 0 none, 1 made, 2 upgraded */
const gearLv=k=>k==='edge'?Equip.has(Equip.tier(3)):S.gear[k],setGear=(k,n)=>{if(k==='edge')Equip.give(Equip.tier(3),n);else S.gear[k]=n};
const FORGE={edge:{get name(){return Equip.WEAPONS[Equip.tier(3)].name},cost:{briarsteel:8,ironbark:4},col:500,d:['WEAPON, LEVEL 9','+2 WEAPON LEVELS']},
  coat:{name:'THORNWEAVE COAT',cost:{briarsteel:4,elderbark:6},col:400,d:['-6 DAMAGE TAKEN','-10 DAMAGE TAKEN']}};
const costText=c=>Object.entries(c).map(([k,v])=>ITEMS[k].name+' '+(inv[k]||0)+'/'+v).join(', ');
function forge(k){const F_=FORGE[k];if(gearLv(k))return;
  if(coins<F_.col||Object.entries(F_.cost).some(([i,v])=>(inv[i]||0)<v)){note='NOT ENOUGH MATERIALS OR MARKS';beep(140,.1,'square',.04);return}
  coins-=F_.col;for(const[i,v]of Object.entries(F_.cost))inv[i]-=v;setGear(k,1);if(k==='coat')window.Equip?.got(k);note=F_.name+(k==='edge'?Equip.gain(Equip.tier(3)):' FORGED!');sfx.up();save2();save()}
function talkSmith(){startTalk(SMITH,['Steel and bark from these woods make fine gear. Need work done?'],{choices:['FORGE','LEAVE'],pick:i=>{dialog=null;if(i===0)openMenu('f2smith')}})}

/* ---------- indoor roles ---------- */
const bossHint=()=>!S.fieldBoss?'Gravehorn left the old north clearing. Look for posts with antlers. It charges twice, then rests.':S.elites.length<3?'Gravehorn is gone, but the seal door still wants its three seals.':!S.floor2BossDefeated?'Beyond the door the Depths wind down to the Sovereign. Rest at the last hearth before you face it.':'The woods are quiet at last.';
function talkElder(){const n=FOLK[0],q=qOf(n);
  if(q.s==='done')startTalk(n,['You have done well by us.',bossHint()]);
  else if(q.s==='active'&&progress(n)<n.need)startTalk(n,[`${progress(n)} of ${n.need} wolves so far.`,bossHint()]);
  else talk2(n)}
function talkGuard(){const n=FOLK[3],q=qOf(n);
  if(q.s==='none'||(q.s==='active'&&progress(n)>=n.need)){talk2(n);return}
  const id=['ambush','alpha'].find(k=>stOf(k).s==='none'||stOf(k).s==='ready');
  if(!id){startTalk(n,[bossHint()]);return}
  const t=stOf(id);
  if(t.s==='ready')startTalk(n,[`${STORY[id].name} is done. Here is your due.`],{end:()=>claimStory(id)});
  else startTalk(n,[bossHint(),`I also need help with ${STORY[id].name}. Will you take it on?`],{sel:1,choices:['ACCEPT','LATER'],pick:i=>{if(i===0){t.s='active';t.step=0;t.n=0;save2();sfx.up();syncQuestFoes()}dialog=null}})}
function talkNim(){const n=FOLK[1];
  startTalk(n,['Welcome in. Business, or a favour?'],{choices:['SHOP','TALK'],pick:i=>{dialog=null;if(i===0){openMenu('f2apo');return}
    if(stOf('herbs').s==='ready')startTalk(n,['The remedy herbs. Perfect, thank you.'],{end:()=>claimStory('herbs')});else talk2(n)}})}
function rest(){P.hp=P.max;P.sta=100;sfx.up();save();banner={s:'RESTED. HP RESTORED',t:0,small:true,col:'#a5e27a'}}
function talkInn(){startTalk(INNKEEP,[window.Hearth?.line(INNKEEP)||'A warm bed costs nothing for climbers. My stove is free to use, too.'],{choices:['REST','LEAVE'],pick:i=>{dialog=null;if(i===0)rest()}})}
const talkIn={elder:talkElder,guard:talkGuard,apoth:talkNim,smithy:()=>talkSmith(),inn:talkInn};

/* ---------- enemies ---------- */
const PAL={k:'#1e2a1c',g:'#4f6b3a',G:'#6f9048',d:'#38482c',e:'#ffd45e',r:'#e4574a',w:'#f6efe0',m:'#6b4a7a',M:'#9a6aa8',s:'#8c8a94',S:'#aeabb2',b:'#6b4a35',B:'#8f6a4a'};
const art=(rows,p=PAL)=>[sprite(rows,p),sprite(rows,p,true)];
const WOLF=art(["..............g.g.","..G..........ggGg.",".GG.ggggGgg.gggggg","..GggGGGGGggggeggw","...ggGGGGGGgggggrr","...gggggggggggww..","...ddgg...ggdd....","...dd.d...d.dd....","..dd..d...d..dd..."]);
const SPORE=art(["....mmmmmmmm....","..mmMMwMMMMMmm..",".mMMMMMMMwwMMMm.",".mMwwMMMMMMMMMm.","..mmmmmmmmmmmm..","....wwwwwwww....","....wewwwwew....","....wwwrrwww....","...wwwwwwwwww...","...ww.wwww.ww..."]);
const GOLEM=art(["......GGGGGG........","....GGsSSSSsGG......","...ssSSSSSSSSss.....","...sSSeSSSSeSSs.....","...sSSSSSSSSSSs.....",".GGsssSSSSSSsssGG...","GssSsSSGGSSSSsSssG..","sSSs.sSSSSSSs.sSSs..","sSSs.sSGSSGSs.sSSs..","ssss.ssssssss.ssss..","GG...sSs..sSs...GG..",".....sSs..sSs.......","....ssss..ssss......"]);
const HUSK=art(["b..b...........b..b.","bb.b..b.....b..b.bb.",".bbbbbb.....bbbbbb..","....bbbb...bbbb.....",".......bwwwb........","......wwwwwww.......","......wrwwwrw.......",".......wwwww........","..dddddbwwwbddddd...",".dggGgbbbbbbbgGggd..",".dgggbbwbbbwbbgggd..",".dd.dbbbwwwbbbd.dd..",".bb..bbbbbbbbb..bb..",".bb..bb.....bb..bb..",".....bb.....bb......","....BBB.....BBB....."]);
const QUEENART=[PAL,{...PAL,g:'#7a3048',G:'#b04a62',d:'#4a1c30',e:'#fff'}].map(p=>art(["....e...e...e....","....G..GGG..G....","....GGGGGGGGG....",".....gwwwwwg.....",".....wrwwwrw.....","......wwwww......",".r...gGGGGGg...r.",".gg.gggGrGggg.gg.","..ggggGGrGGgggg..","....dgggrgggd....","...dggGGrGGggd...","..dgggGGGGGgggd..",".dggrggGGGggrggd.",".dgggggggggggggd.","ddggdggdddggdggdd","d.dd.dd...dd.dd.d"],p));
function newEnemy(type,x,y,group){const C=E[type],hp=tough(C.hp,x<-100000?6:x<-70000?5:x<-50000?4:x<-12000?3:2);return{f2:true,type,x,y,hx:x,hy:y,r:C.r,hp,max:hp,group,state:'idle',t:rand(.3,1.5),inv:0,flash:0,kx:0,ky:0,face:'r',anim:0,cx:1,cy:0,aggro:false,dead:false,rt:0}}
function newBoss2(kind,x,y){const C=BOSSES[kind],hp=tough(C.hp*(window.Crew?.HP||1),x<-100000?6:x<-70000?5:x<-50000?4:x<-12000?3:2);return{f2:true,boss2:kind,x,y,hx:x,hy:y,r:C.r,hp,max:hp,state:'idle',t:1.5,dur:1,inv:0,flash:0,kx:0,ky:0,face:'r',anim:0,cx:1,cy:0,ang:0,phase:1,last:'',aggro:false,dead:false,away:0}}
const homeOf=(id,D)=>{const t=OL.MOVED[id]||D.t;return{x:wx(t[0])+8,y:wy(t[1])+8}};
function foe(id,D){const h=homeOf(id,D),e=newEnemy(D.type,h.x,h.y,D.group);e.pack=id;
  e.C={...E[D.type],name:D.name,hp:D.hp,dmg:D.dmg,speed:D.speed,xp:D.xp,sight:150,col:[60,90]};e.hp=e.max=tough(D.hp,2);e.r=Math.round(e.r*1.3);e.elite=id;e.scale=D.scale;e.count=0;return e}
function along(pts,f){const L=pts.slice(1).map((b,i)=>Math.hypot(b[0]-pts[i][0],b[1]-pts[i][1]));let d=f*L.reduce((a,b)=>a+b,0),i=0;
  while(i<L.length-1&&d>L[i])d-=L[i++];const k=clamp(d/(L[i]||1),0,1);return{x:wx(pts[i][0]+(pts[i+1][0]-pts[i][0])*k)+8,y:wy(pts[i][1]+(pts[i+1][1]-pts[i][1])*k)+8}}
/* walks about 200 px of its path, around `at` (0 to 1). The second one follows a little behind */
function newPatrol(type,route,at,i){const L=route.slice(1).reduce((s,b,k)=>s+Math.hypot(b[0]-route[k][0],b[1]-route[k][1]),0)*GROW*T,w=Math.min(.4,100/L);
  const pts=Array.from({length:5},(_,k)=>along(route,clamp(at+w*(k-2)/2-i*28/L,.02,.98))),e=newEnemy(type,pts[0].x,pts[0].y);e.route=pts;e.wp=1;e.leg=1;return e}
function newProp(kind,tx,ty){return{f2:true,prop:kind,x:wx(tx)+8,y:wy(ty)+10,r:8,hp:kind==='crate'?30:1,max:30,inv:0,flash:0,kx:0,ky:0,dead:false,rt:0,state:'idle',aggro:false}}
function syncQuestFoes(){if(!F.on||window.Together?.on)return;const want=[];
  if(atStep('ambush','captain'))want.push('captain');if(atStep('alpha','alpha'))want.push('alpha1','alpha2','alpha3');if(atStep('alpha','mother'))want.push('mother');
  for(const id of want)if(!F.enemies.some(e=>e.elite===id)&&!(S.story.alpha&&(S.story.alpha.got||[]).includes(id)))F.enemies.push(foe(id,QUEST_FOES[id]))}
/* push a spawn outward in rings until it is GAP px from every other foe */
function spot(list,x,y,gap=GAP){const ok=(a,b)=>!blocked(a,b,10)&&!safeAt(a,b)&&!list.some(o=>!o.prop&&(o.route?o.route:[o]).some(q=>Math.hypot(q.x-a,q.y-b)<gap));
  for(let r=0;r<=200;r+=16)for(let k=0;k<12;k++){const a=x+Math.cos(k*TAU/12)*r,b=y+Math.sin(k*TAU/12)*r;if(ok(a,b))return[a,b]}
  return gap>40?spot(list,x,y,gap-24):[x,y]}
/* foes stand in packs of one to three. A pack is only placed where it leaves room to every pack before it, so what comes first in here wins:
   Gravehorn, elites and quest foes (their ground stays empty even when they are gone), chest guards, camps, patrols, single foes */
function populate(){const list=[],packs=[];
  const claim=(pts,r)=>packs.push({pts,r}),free=(pts,r=SPACE)=>packs.every(q=>q.pts.every(a=>pts.every(b=>Math.hypot(a.x-b.x,a.y-b.y)>=Math.max(r,q.r))));
  const join=(id,l,r=SPACE)=>{claim(l.flatMap(e=>e.route||[e]),r);for(const e of l){e.pack=id;list.push(e)}};
  claim([BOSS_AT],OWN+60);
  for(const[id,D]of Object.entries(ELITES)){claim([homeOf(id,D)],OWN);if(!S.elites.includes(id))list.push(foe(id,D))}
  for(const[id,D]of Object.entries(QUEST_FOES))claim([homeOf(id,D)],SPACE);
  for(const o of SITES)claim([o],200);
  for(const c of CHESTS)if(c.guard?.length){const l=[];
    c.guard.forEach((t,i)=>{const a=1.9+i*TAU/c.guard.length,at=!OL.MOVED[c.id]&&GUARD_AT[c.id+i];l.push(newEnemy(t,...(at?spot(l,wx(at[0])+8,wy(at[1])+8,60):spot(l,c.x+Math.cos(a)*62,c.y+Math.sin(a)*48,60)),c.id))});
    if(S.chests.includes(c.id))continue;join(c.id,l)}
  OL.CAMPS.forEach(([[x,y],kinds],n)=>{const l=[];kinds.forEach((t,i)=>{const a=.6+i*TAU/kinds.length;l.push(newEnemy(t,...spot(l,wx(x)+8+Math.cos(a)*70,wy(y)+8+Math.sin(a)*56,60)))});if(free(l))join('camp'+n,l)});
  [...PATROLS,...OL.PATROLS].forEach(([types,route],n)=>{for(const at of[.5,.2,.8]){const l=types.slice(0,2).map((t,i)=>newPatrol(t,route,at,i));if(free(l.flatMap(e=>e.route))){join('walk'+n,l);break}}});
  [...ROAM,...OL.ROAM].forEach(([t,x,y],n)=>{const e=newEnemy(t,...spot([],wx(x)+8,wy(y)+8));if(free([e]))join('one'+n,[e])});
  for(const b of[...BREAK,...OL.BREAK])list.push(newProp(...b));
  if(!S.fieldBoss)list.push(Object.assign(newBoss2('field',BOSS_AT.x,BOSS_AT.y),{pack:'field'}));return list}
/* with friends only the fights around you count: somebody else may be busy at the other end of the floor */
const close_=(o,e)=>!window.Together?.linked||Math.hypot(o.x-e.x,o.y-e.y)<520;
const engaged=()=>F.enemies.reduce((n,o)=>n+(o.aggro&&!o.dead&&!o.boss2&&close_(o,P)?1:0),0);
/* one fight at a time: while a pack is after you, nobody of another pack joins in on its own. Hitting them still does it.
   Only foes with a `pack` follow this: the open land of Floor 2 */
const elsewhere=e=>!!e.pack&&F.enemies.some(o=>o.aggro&&!o.dead&&o.pack!==e.pack&&close_(o,e));
const guarded=c=>!!c.guard&&F.enemies.some(e=>e.group===c.id&&!e.dead);

function step(e,dx,dy){const ox=e.x,oy=e.y;const hit=move(e,dx,dy);if(safeAt(e.x,e.y)){e.x=ox;e.y=oy;return true}return hit}
function shoot(e,a,dmg,speed=125){F.shots.push({x:e.x+Math.cos(a)*14,y:e.y+Math.sin(a)*10,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,t:0,dmg,life:2.2})}
function updateEnemy(e,dt){
  if(e.prop){e.inv=Math.max(0,e.inv-dt);e.flash=Math.max(0,e.flash-dt);if(e.dead&&!e.broke){e.rt-=dt;if(e.rt<=0&&Math.hypot(P.x-e.x,P.y-e.y)>260){e.dead=false;e.hp=e.prop==='crate'?30:1}}return}
  const C=e.C||E[e.type];
  if(e.dead){if(e.elite||e.ambush||e.depth)return;e.rt-=dt;const s=e.route?e.route[0]:{x:e.hx,y:e.hy};if(e.rt<=0&&Math.hypot(P.x-s.x,P.y-s.y)>260&&!(e.group&&S.chests.includes(e.group)))Object.assign(e,newEnemy(e.type,s.x,s.y,e.group),{wp:1,leg:1});return}
  e.inv=Math.max(0,e.inv-dt);e.flash=Math.max(0,e.flash-dt);if(e.shot>0)e.shot-=dt;knock(e,dt);e.t-=dt;Attacks.tickCaster(e,dt,step);
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,safe=P.dead||(P.sf??safeAt(P.x,P.y));      // sf: a friend's own game says whether they are safe
  if(!safe&&!e.hid&&!e.blind&&!e.aggro&&!e.back&&d<(e.elite?110:C.sight)&&engaged()<MAX_PULL+2*(window.Together?.extra_||0)&&!elsewhere(e))e.aggro=true;
  if(e.aggro&&(safe||d>Math.max(190,C.sight*2.2)||Math.hypot(e.x-e.hx,e.y-e.hy)>LEASH)){e.aggro=false;e.back=true;e.state='idle';e.t=.5;Attacks.cancel(e)}
  if(!e.dead)for(const o of F.enemies){if(o===e||o.dead||o.prop||o.boss2)continue;const ax=e.x-o.x,ay=e.y-o.y,l=Math.hypot(ax,ay);if(l>0&&l<30)step(e,ax/l*40*dt,ay/l*40*dt)}
  const aim=()=>{e.cx=dx/d;e.cy=dy/d;e.face=dx>0?'r':'l'};
  const walk=(vx,vy)=>{e.anim+=dt*7;if(step(e,vx*dt,vy*dt))step(e,-vy*dt,vx*dt)};
  if(e.back){const hx=e.hx-e.x,hy=e.hy-e.y,l=Math.hypot(hx,hy);e.stuck=(e.stuck||0)+dt;   // leashed: walk home, ignore the player, heal
    if(l<14||e.stuck>5){e.back=false;e.stuck=0;if(l>=14){e.x=e.hx;e.y=e.hy}}else{e.face=hx>0?'r':'l';walk(hx/l*C.speed,hy/l*C.speed)}return}
  if(!e.aggro&&e.route){const t=e.route[e.wp],hx=t.x-e.x,hy=t.y-e.y,l=Math.hypot(hx,hy);
    mend(e,dt);if(l<8){if(e.wp+e.leg<0||e.wp+e.leg>=e.route.length)e.leg*=-1;e.wp+=e.leg}else{e.face=hx>0?'r':'l';walk(hx/l*C.speed*.55,hy/l*C.speed*.55)}e.hx=e.x;e.hy=e.y;e.state='idle';return}
  if(!e.aggro){const hx=e.hx-e.x,hy=e.hy-e.y,l=Math.hypot(hx,hy);if(l>6){e.face=hx>0?'r':'l';walk(hx/l*C.speed*.6,hy/l*C.speed*.6)}else mend(e,dt);return}
  if(e.state==='cast'){if(e.elite&&E[e.type].brain)e.spcd=(e.spcd??1.2)-dt;if(e.t<=0){e.state='rest';e.t=e.elite?.9:.7}return}
  if(e.elite){e.spcd=(e.spcd??1.2)-dt;                                  // rotating specials
    if(e.spcd<=0&&e.state==='idle'&&d<170){aim();e.state='cast';e.t=Attacks.cast(e,e.elite,{dmg:C.dmg,shoot});e.spcd=e.t+3.6;return}}
  if(e.state==='tell'){if(e.t>e.dur*.3)aim();if(e.t>0)return;
    if(e.type==='wolf'){e.state='lunge';e.t=e.pounce?.5:.26;e.hit=false;beep(130,.18,'sawtooth',.04,80)}
    else{const a=Math.atan2(e.cy,e.cx);for(const o of[-.32,0,.32])shoot(e,a+o,C.dmg);beep(520,.12,'triangle',.05,-300);e.state='rest';e.t=1.3}
    return}
  if(e.state==='lunge'){const sp=e.pounce?250:235;walk(e.cx*sp,e.cy*sp);if(!e.hit&&d<e.r+P.r+2){e.hit=true;hurtPlayer(e.pounce?Math.round(C.dmg*1.2):C.dmg,e.x,e.y)}
    if(e.t<=0){if(e.chain>0){e.chain--;e.state='tell';e.t=e.dur=.24;aim()}else{e.state='rest';e.t=e.pounce?1:.8}}return}
  if(e.state==='rest'){if(e.t<=0)e.state='idle';return}
  aim();
  const tell=t=>{e.state='tell';e.t=e.dur=t;beep(180,.25,'sine',.03,200)};
  const busy=t=>{e.state='cast';e.t=t};
  if(E[e.type].brain)E[e.type].brain(e,dt,{d,C,aim,walk,busy});       // Floor 3 kinds bring their own rhythm
  else if(e.type==='wolf'){          // bite-bite, bite-bite, then a long pounce; circles while it waits
    if(e.t<=0&&d<112){e.step_=(e.step_||0)+1;e.pounce=e.step_%3===0;if(e.pounce){e.chain=0;tell(.62)}else if(d<72){e.chain=1;tell(.4)}else{e.step_--;walk(e.cx*C.speed,e.cy*C.speed)}}
    else if(d>52)walk(e.cx*C.speed,e.cy*C.speed);else if(d>22){const s=e.hx>e.x?1:-1;walk(-e.cy*C.speed*.6*s,e.cx*C.speed*.6*s)}}
  else if(e.type==='spore'){    // alternates a three-shot spread with a lobbed venom pool
    if(d<60)walk(-e.cx*C.speed,-e.cy*C.speed);else if(d>130)walk(e.cx*C.speed,e.cy*C.speed);
    if(e.t<=0){e.step_=(e.step_||0)+1;if(e.step_%2)tell(.7);else{Attacks.add({owner:e,style:'poison',x:P.x,y:P.y,r:23,tell:.9,linger:2.2,dmg:C.dmg});busy(1);beep(300,.3,'sine',.05,-150)}}}
  else{                         // swipe, backswipe, overhead slam (a finishing blow staggers it out)
    if(d<50&&e.t<=0){const a=Math.atan2(dy,dx),z=(o)=>Attacks.add({owner:e,style:'rock',kind:'cone',x:e.x,y:e.y,half:.85,r:52,...o});
      z({ang:a-.35,tell:.6,dmg:Math.round(C.dmg*.6)});z({ang:a+.35,delay:.65,tell:.45,dmg:Math.round(C.dmg*.6)});
      Attacks.add({owner:e,style:'rock',x:e.x,y:e.y,r:56,delay:1.15,tell:.75,dmg:C.dmg});busy(1.95)}
    else if(e.shot>0&&d>64&&e.t<=0&&(e.lob=(e.lob??.6)-dt)<=0){e.lob=2.2;Attacks.add({owner:e,style:'rock',x:P.x,y:P.y,r:22,tell:.85,dmg:Math.round(C.dmg*.65)});busy(.9);beep(120,.3,'square',.05,60)}      // shot from afar: it throws a rock back
    else if(d>24)walk(e.cx*C.speed,e.cy*C.speed)}
  if(d<e.r+P.r&&P.inv<=0)hurtPlayer(Math.round(C.dmg*.5),e.x,e.y);
}

/* boss attack numbers: tell time, size, damage */
const ATK={field:{charge:{tell:.75,time:.6,speed:240,dmg:48},slam:{tell:.9,r:68,dmg:52},roots:{tell:1,r:22,n:6,dmg:38}},
  queen:{cleave:{tell:.75,r:80,half:1.2,dmg:52},slam:{tell:.9,r:68,dmg:56},ring:{tell:.8,r:145,dmg:50},roots:{tell:.95,r:23,n:7,dmg:42},volley:{tell:.7,dmg:30},charge:{tell:.6,time:.5,speed:260,dmg:55}}};
function updateBoss2(b,dt){
  const C=BOSSES[b.boss2],A=ATK[b.boss2],p2=b.phase===2,queen=b.boss2==='queen',two=queen?'THE BRIARS ERUPT':C.two;if(b.dead)return;      // two: this boss has a second half
  b.inv=Math.max(0,b.inv-dt);b.flash=Math.max(0,b.flash-dt);knock(b,dt);b.t-=dt;Attacks.tickCaster(b,dt,move);
  const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1;
  const here=b.here?b.here():queen?inArena():!inArena()&&(b.aggro?Math.hypot(P.x-b.hx,P.y-b.hy)<HOLD:Math.hypot(P.x-b.hx,P.y-b.hy)<WAKE&&!elsewhere(b));      // he only wakes inside his ring, then there is room for those who fight from afar
  if(b.boss2==='field'){const l=Math.hypot(b.x-b.hx,b.y-b.hy);if(l>RING){b.x=b.hx+(b.x-b.hx)*RING/l;b.y=b.hy+(b.y-b.hy)*RING/l}}                          // and never leaves it
  if(P.dead||!here){if(b.aggro||b.casting){Attacks.cancel(b);b.n=0}b.aggro=false;b.state='idle';b.t=1.2;b.away+=dt;if(b.away>6){b.hp=b.max;b.phase=1}
    const hx=b.hx-b.x,hy=b.hy-b.y,l=Math.hypot(hx,hy);if(l>5)move(b,hx/l*C.speed*dt,hy/l*C.speed*dt);return}
  b.away=0;if(!b.aggro){b.aggro=true;banner={s:C.short+' AWAKENS',t:0,small:true,col:'#ff9b54'}}
  if(two&&!p2&&b.hp<=b.max/2){b.phase=2;b.state='roar';b.t=1.4;F.hazards=[];F.shots=[];Attacks.cancel(b);b.n=1;shake=8;banner={s:two,t:0,small:true,col:'#ff5a7a'};sparks(b.x,b.y-20,50,['#ff5a7a','#ffd45e','#fff'],150);return}
  const speed=C.speed*(p2?1.4:1),fast=p2?.8:1,hit=v=>hurtPlayer(Math.round(v*(p2?1.15:1)),b.x,b.y);
  const go=(s,t)=>{b.state=s;b.t=b.dur=t},tell=a=>{go('tell_'+a,A[a].tell*fast);beep(90,.4,'sawtooth',.06,40)};
  const aim=()=>{b.cx=dx/d;b.cy=dy/d;b.ang=Math.atan2(dy,dx);b.face=dx>0?'r':'l'};
  switch(b.state){
    case'idle':case'roar':if(b.t<=0)go('chase',.6);break;
    case'chase':{aim();if(d>34){if(move(b,b.cx*speed*dt,b.cy*speed*dt))move(b,-b.cy*speed*dt,b.cx*speed*dt);b.anim+=dt*6}
      if(b.t>0)break;
      if((b.n=(b.n||0)+1)%2===0){const rage=p2||b.hp<b.max/2;go('cast',Attacks.cast(b,b.boss2,{dmg:(C.power||(queen?46:42))+(p2?6:0),shoot,enraged:rage,arena:b.arena||AR}));break}
      let pool=C.pool.concat(p2?['charge','charge']:[]);
      pool=pool.filter(a=>a!==b.last&&(d<90||(a!=='cleave'&&a!=='slam')));const a=pool[Math.random()*pool.length|0]||(A.roots?'roots':'charge');b.last=a;      // not every boss has roots
      if(a==='roots'){const R_=A.roots,n=R_.n+(p2?3:0),t=R_.tell*fast;for(let i=0;i<n;i++){const ax=i?P.x+rand(-110,110):P.x,ay=i?P.y+rand(-80,80):P.y;F.hazards.push({x:ax,y:ay,t:-(i%3)*.16,tell:t,r:R_.r,dmg:R_.dmg})}go('cast',t+.4)}
      else{b.chain=a==='charge'?(p2?3:2):0;tell(a)}break}
    case'tell_cleave':if(b.t<=0){shake=6;if(d<A.cleave.r+P.r&&(d<14||angDiff(Math.atan2(dy,dx),b.ang)<=A.cleave.half))hit(A.cleave.dmg);go('rest',p2?.5:1)}break;
    case'tell_slam':if(b.t<=0){shake=8;beep(70,.4,'square',.08,-30);if(d<A.slam.r+P.r)hit(A.slam.dmg);sparks(b.x,b.y-6,30,['#8cc152','#ffd45e'],170);if(p2)tell('ring');else go('rest',1.1)}break;
    case'tell_ring':if(b.t<=0){shake=8;if(d>A.slam.r-P.r&&d<A.ring.r+P.r)hit(A.ring.dmg);go('rest',.8)}break;
    case'tell_volley':if(b.t<=0){const n=p2?16:10,o=rand(0,TAU);for(let i=0;i<n;i++)shoot(b,o+i*TAU/n,A.volley.dmg,p2?135:110);beep(420,.3,'triangle',.07,-250);go('rest',.9)}break;
    case'tell_charge':if(b.t>b.dur*.35)aim();b.anim+=dt*14;if(b.t<=0){go('charge',A.charge.time);b.hit=false}break;
    case'charge':{const bumped=move(b,b.cx*A.charge.speed*dt,b.cy*A.charge.speed*dt);b.anim+=dt*16;dust(b.x,b.y,2,'#9cc75c');
      if(!b.hit&&d<b.r+P.r+3&&P.inv<=0){b.hit=true;hit(A.charge.dmg)}
      if(bumped||b.t<=0){if(--b.chain>0){aim();go('tell_charge',.42)}else go('rest',1)}break}
    case'cast':case'rest':if(b.t<=0)go('chase',p2?.35:.8);break;
  }
  if(!['charge','roar','idle'].includes(b.state)&&!(b.z>8)&&d<b.r+P.r-4&&P.inv<=0)hit(C.contact*(window.Classes?.ranged()?1:.6));      // sword and mace have to stand here, so a bump costs them less
}
function loot(x,y,type,n){F.drops.push({type,n,x,y,vx:rand(-45,45),vy:rand(-30,30),z:6,vz:rand(60,110),t:0})}
function hurtF2(e,dmg,kb,ang,big){
  if(e.dead||e.state==='roar')return;
  if(e.prop){e.hp-=dmg;e.inv=CFG.boar.iframes;e.flash=.1;sfx.hit();if(e.hp>0)return;if(e.broke){e.dead=true;e.broke();return}      // cracked walls and rocks have their own ending
    e.dead=true;e.rt=90;const wood=e.prop==='crate';for(let i=0;i<14;i++)parts.push({x:e.x+rand(-7,7),y:e.y-rand(2,12),vx:rand(-60,60),vy:rand(-70,-10),g:160,t:0,life:rand(.3,.7),c:wood?'#c08a4e':'#6f9048',s:2});
    const r=Math.random();if(r<(wood?.6:.3))loot(e.x,e.y,'coin',Math.round(rand(6,16)));else if(r<(wood?.75:.45))loot(e.x,e.y,wood?'potion':'thornleaf',1);return}
  const heavy=e.type==='golem'||!!E[e.type]?.heavy,boss=!!e.boss2,bane=e.boss2==='field'&&S.scholar==='done'?1.25:1;dmg=Math.round(dmg*atkMul()*dmgBonus()*bane+rand(-1,2));e.hp-=dmg;e.inv=CFG.boar.iframes;e.flash=.12;e.aggro=true;e.back=false;
  const k=boss?.06:e.elite?.15:heavy?.3:1;e.kx=Math.cos(ang)*kb*k;e.ky=Math.sin(ang)*kb*k;
  num(e.x,e.y-(boss?40:20),''+dmg,big?'#ffd45e':'#fff8e7',big);sparks(e.x,e.y-9,big?16:8,['#fff','#ffd45e','#8cc152'],big?130:90);hitstop=big?.085:.045;shake=Math.max(shake,big?4:2);sfx.hit();
  if(!boss&&!e.elite&&(!heavy||big)&&e.state!=='lunge'){e.state='rest';e.t=big?.45:.2;e.chain=0;Attacks.cancel(e)}
  if(e.hp>0)return;
  slain(e)}
/* you helped a friend with a strong foe that you have beaten before: a quarter of the Marks and XP, and nothing that exists only once */
function helped(e,boss){const C=boss?BOSSES[e.boss2]:e.C||E[e.type];e.hp=0;e.dead=true;e.rt=45;Attacks.cancel(e);shatter(e.x,e.y-9);sfx.die();if(boss){F.hazards=[];F.shots=[];Attacks.clear();shake=10}
  const n=Math.round((boss?C.col:Array.isArray(C.col)?C.col[1]:80)/4);coins+=n;num(P.x,P.y-42,'+'+n+' MARKS','#ffd45e');gain(Math.round(C.xp/4));save()}
/* what a kill brings. Its own function, because a friend may land the last blow (together.js) */
function slain(e){
  const boss=!!e.boss2,B=window.Together?.on&&born[boss?'boss:'+e.boss2:e.elite];if(B&&B.had())return helped(e,boss);
  e.hp=0;e.dead=true;Attacks.cancel(e);shatter(e.x,e.y-9);sfx.die();
  if(!boss){const C=e.C||E[e.type];e.rt=45;if(e.type==='wolf')bump('wolf');
    if(e.elite){if(ELITES[e.elite]){S.elites.push(e.elite);S.points++;inv.briarsteel=(inv.briarsteel||0)+2;inv.elderbark=(inv.elderbark||0)+2;
        window.Seals?.won(e.elite);banner={s:C.name+' FALLS. SEAL '+S.elites.length+'/3',t:-1,small:true,col:'#ffd45e'};sfx.up()}
      else if(e.elite.startsWith('alpha')){const q=stOf('alpha');(q.got||(q.got=[])).push(e.elite);bump('alpha')}
      else if(e.fell)e.fell();else bump(e.elite)}
    if(e.ambush&&!F.enemies.some(o=>o.ambush===e.ambush&&!o.dead)){if(atStep('ambush','ambush')&&!S.ambush.includes(e.ambush)){S.ambush.push(e.ambush);bump('ambush')}F.ambushLive=''}loot(e.x,e.y,'coin',Math.round(rand(...C.col)));if(Math.random()<.22)loot(e.x,e.y,'potion',1);if(e.type==='wolf'&&Math.random()<.6)loot(e.x,e.y,'meat',1);const M=E[e.type].drop;if(M&&Math.random()<M[1])loot(e.x,e.y,M[0],1);
    const q=S.quests.elder;if(e.type==='wolf'&&q&&q.s==='active')q.n++;
    const bq_=S.board[e.type];if(bq_!=null&&bq_<BOARD_LIST[e.type].need)S.board[e.type]++;save2();gain(C.xp);save();return}
  const C=BOSSES[e.boss2];F.hazards=[];F.shots=[];Attacks.clear();shake=10;coins+=C.col;num(P.x,P.y-42,'+'+C.col+' MARKS','#ffd45e');sfx.up();
  if(e.fell){gain(C.xp);e.fell()}
  else if(e.boss2==='field'){S.fieldBoss=true;inv.potion+=3;gain(C.xp);banner={s:S.elites.length>=3?'THE BOSS DOOR OPENS':'THE DOOR WANTS 3 ELITE SEALS',t:-1.5,small:true,col:'#ffd45e'}}
  else{S.floor2BossDefeated=true;inv.crown=1;num(P.x,P.y+12,'+1 BRIAR CROWN','#ff9b54');gain(C.xp);banner={s:'FLOOR 2 CLEARED',t:-1.5,small:true,col:'#ffd45e'}}
  save2();save();
}

/* ---------- travel ---------- */
const fade=fn=>{if(F.fade)return;F.fade={t:0,fn,done:false};P.state='idle';P.buffer=0;P.kx=P.ky=0;beep(160,.6,'sine',.07,-90)};
/* what every strong foe is made of, by name: where it lives, how to make one, and whether this player is done with it. together.js needs it, because a foe that your
   friend still has to beat is there for you too. The other floors add their own. Bosses are called 'boss:...' */
const born={'boss:field':{at:'f2',make:()=>Object.assign(newBoss2('field',BOSS_AT.x,BOSS_AT.y),{pack:'field'}),had:()=>S.fieldBoss},'boss:queen':{at:'throne',make:()=>newBoss2('queen',(AR.x0+AR.x1)/2,110),had:()=>S.floor2BossDefeated}};
for(const id in ELITES)born[id]={at:'f2',make:()=>foe(id,ELITES[id]),had:()=>S.elites.includes(id)};
for(const id in QUEST_FOES)born[id]={at:'f2',make:()=>foe(id,QUEST_FOES[id]),had:()=>id==='captain'?!atStep('ambush','captain'):id==='mother'?!atStep('alpha','mother'):!atStep('alpha','alpha')||!!S.story.alpha?.got?.includes(id)};
function place(x,y,dir){const was=F.enemies;Attacks.clear();P.x=x;P.y=y;P.dir=dir;P.inv=Math.max(P.inv,1);F.shots=[];F.hazards=[];ghosts=[];parts=[];nums=[];dialog=null;banner=null;window.Depths?.arrive();window.Floor3?.arrive();window.Labyrinth?.arrive();window.Floor4?.arrive();window.Floor5?.arrive();window.Floor6?.arrive();window.Heart?.arrive();window.Hollows?.arrive();
  if(inArena()){F.enemies=F.enemies.filter(e=>e.boss2!=='queen');if(!S.floor2BossDefeated)F.enemies.push(born['boss:queen'].make())}
  window.Together?.landed?.(was);if(F.on)boars=roomAt(x)?[]:F.enemies;camSnap()}
function enter(){if(F.on)return;for(const c of CHESTS)if(c.common)c.cd=0;F.f1={boars,drops};F.on=true;F.enemies=populate();F.drops=[];boars=F.enemies;drops=F.drops;shots=[];hazards=[];warp=null;zone='f2';
  place(GATE.x,GATE.y-20,'up');F.ambushLive='';syncQuestFoes();setVit(S.train.vit*20);setVit(maxBonus(),true);F.area=areaName();banner={s:'FLOOR 2: OVERGROWN WOODS',t:-1,small:true,col:'#a5e27a'};save()}
function leave(){if(!F.on)return;Attacks.clear();setVit(0);F.on=false;boars=F.f1.boars;boars.forEach(b=>{if(b.raw)b.hp=b.max=tough(b.raw,1)});drops=F.f1.drops;F.enemies=[];F.drops=[];F.shots=[];F.hazards=[];zone='vault';wasIn=false}
/* with friends Cinderhorn is always in the vault, so you come out at the waystone */
function toFloor1(){if(window.Together?.on){Returns.toStone();return}leave();P.x=STAIRS.x;P.y=STAIRS.y+26;P.dir='down';ghosts=[];parts=[];nums=[];snapCam()}
function enterArena(){place((AR.x0+AR.x1)/2,AR.y1-30,'up')}
function leaveArena(){place(DOOR2.x,DOOR2.y+16,'down');F.enemies=F.enemies.filter(e=>e.boss2!=='queen');boars=F.enemies}

const doorNear=()=>ROOMS.find(r=>Math.hypot(P.x-r.door.x,P.y-r.door.y-6)<18);
const exitNear=()=>{const r=roomAt(P.x);return r&&Math.hypot(P.x-r.x0-112,P.y-150)<20?r:null};
function useDoor(){if(!F.on||F.fade)return false;const out=exitNear(),go=!roomAt(P.x)&&doorNear();
  if(out){fade(()=>place(out.door.x,out.door.y+8,'down'));return true}
  if(go){for(const e of F.enemies)if(!e.boss2)e.aggro=false;fade(()=>place(go.x0+112,142,'up'));return true}
  return false}
const ARENA_EXIT={x:(AR.x0+AR.x1)/2,y:AR.y1},ARENA_STAIRS={x:(AR.x0+AR.x1)/2,y:AR.y0+18};
const close=(o,r=26,oy=8)=>Math.hypot(P.x-o.x,P.y-o.y-oy)<r;
const chestNear=()=>CHESTS.find(c=>!taken(c)&&Math.hypot(P.x-c.x,P.y-c.y)<22);
/* how much one plant gives (2 unless listed), and how many seconds it takes to grow back */
const YIELD={briarsteel:3,elderbark:3,hushsilver:4,lampsilk:3},REGROW=30;
const nodeNear=()=>NODES.find(n=>n.cd<=0&&Math.hypot(P.x-n.x,P.y-n.y)<20);
const folkNear=()=>[...FOLK,SMITH,INNKEEP,...PEOPLE].find(n=>!moved(n)&&Math.hypot(P.x-n.x,P.y-n.y)<(n.room?34:28));
function openChest(c){
  if(guarded(c)){banner={s:'GUARDS STILL STAND',t:0,small:true,col:'#ffb0a0'};beep(120,.12,'square',.05);return}
  if(c.common)c.cd=CACHE_T;else S.chests.push(c.id);const sq=S.quests.scout;if(sq&&sq.s==='active')sq.n=Math.max(sq.n,S.chests.length-(c.common?0:1))+1;save2();coins+=c.col;num(c.x,c.y-30,'+'+c.col+' MARKS','#ffd45e');
  for(const k of['potion','gpotion','glowcap','ironbark','relic','thornleaf','moonbloom','briarsteel','elderbark','hushsilver','lampsilk','mistpelt'])if(c[k]){inv[k]=(inv[k]||0)+c[k];num(c.x,c.y-20-Math.random()*20,'+'+c[k]+' '+ITEMS[k].name,'#fff3d6')}
  if(c.xp)gain(c.xp);sparks(c.x,c.y-10,26,['#ffd45e','#fff'],100);sfx.up();save()}
const stoneNear=()=>STONES.find(o=>(awake(o)||o.wake)&&Math.hypot(P.x-o.x,P.y-o.y)<24);
const tabletNear=()=>S.scholar==='active'&&TABLETS.find(o=>!S.tablets.includes(o.id)&&Math.hypot(P.x-o.x,P.y-o.y)<22);
const hermitNear=()=>Math.hypot(P.x-HERMIT.x,P.y-HERMIT.y)<28,scholarNear=()=>Math.hypot(P.x-SCHOLAR.x,P.y-SCHOLAR.y)<28;
function warpTo(o){menu=null;fade(()=>place(o.x,o.y+16,'down'))}
const doorReady=()=>S.fieldBoss&&(S.elites.length>=3||S.floor2BossDefeated);
function gather(nd){const n=YIELD[nd.type]||2;nd.cd=REGROW;inv[nd.type]=(inv[nd.type]||0)+n;num(P.x,P.y-20,'+'+n+' '+ITEMS[nd.type].name,'#a5e27a');for(let i=0;i<n;i++)bump(nd.type);sparks(nd.x,nd.y-6,10,['#a5e27a','#fff'],50);beep(700,.08,'triangle',.05,200);save()}
function f2Interact(){
  if(inArena()){if(close(ARENA_EXIT,30,-8)){if(S.floor2BossDefeated)fade(leaveArena);else banner={s:'THE DOOR IS SEALED',t:0,small:true,col:'#ffb0a0'}}
    else if(S.floor2BossDefeated&&close(ARENA_STAIRS,32)&&window.Floor3)fade(Floor3.enter);return}
  if(useDoor())return;
  const room=roomAt(P.x);
  if(room){const c=chestNear();if(c){openChest(c);return}const who=folkNear();if(who)talkIn[room.id]();return}
  const n=folkNear();if(n){if(n.line)startTalk(n,[window.Hearth?.line(n)||n.line]);else talk2(n);return}
  if(hermitNear()){talkHermit();return}if(scholarNear()){talkScholar();return}
  const tb=tabletNear();if(tb){S.tablets.push(tb.id);save2();sfx.up();banner={s:'RUNE TABLET '+S.tablets.length+'/3',t:0,small:true,col:'#a8e6ff'};return}
  const st=stoneNear();if(st){P.state='idle';if(!awake(st)){S.stones.push(st.id);save2();save();sfx.up();sparks(st.x,st.y-30,30,['#7fe3f0','#fff'],90);banner={s:st.name+' IS AWAKE',t:0,small:true,col:'#7fe3f0'}}else if(st.id!=='home')warpTo(STONES[0]);else openMenu('f2way');return}
  const c=chestNear();if(c){openChest(c);return}
  const nd=nodeNear();if(nd){gather(nd);return}

  if(close(BOARD2,30,6)){P.state='idle';openMenu('f2board');return}
  if(close(GATE)){fade(toFloor1);return}
  if(close(DOOR2)){S.doorSeen=true;save2();if(doorReady()&&window.Together?.linked){P.state='idle';openMenu('trip')}else if(doorReady())fade(window.Depths?Depths.enter:enterArena);else if(window.Seals)Seals.readDoor();else banner={s:S.fieldBoss?'NEEDS 3 ELITE SEALS ('+S.elites.length+'/3)':'DEFEAT GRAVEHORN FIRST',t:0,small:true,col:'#ffb0a0'}}}

/* ---------- update ---------- */
function camTarget(x,y){
  const room=roomAt(x);if(room)return[room.x0+112-VW/2,80-VH/2];
  if(window.Hollows?.at(x))return Hollows.cam(x,y);
  if(x<-115000&&window.Heart)return Heart.cam(x,y);
  if(x<-100000&&window.Floor6)return Floor6.cam(x,y);
  if(x<-70000&&window.Floor5)return Floor5.cam(x,y);
  if(x<-50000&&window.Floor4)return Floor4.cam(x,y);
  if(x<-30000&&window.Labyrinth)return Labyrinth.cam(x,y);
  if(x<-12000&&window.Floor3)return Floor3.cam(x,y);
  if(x<=-6200&&window.Depths)return Depths.cam(x,y);
  if(x<-4500)return[VW>=512?(AR.x0+AR.x1)/2-VW/2:clamp(x-VW/2,AR.x0-16,AR.x1+16-VW),VH>=420?160-VH/2:clamp(y-VH/2,AR.y0-48,AR.y1+56-VH)];
  return[clamp(x-VW/2,XL,XL+MW-VW),clamp(y-VH/2,0,MH-VH)]}
function camSnap(){[cam.x,cam.y]=camTarget(P.x,P.y)}
/* foes, their shots and their warnings. Its own function, because playing together keeps them going while one player has a menu open */
function foesStep(dt){
    const all=window.Together?.on;if(all)Together.mark();
    for(const e of[...F.enemies]){if(!(e.boss2||e.dead||e.aggro||e.ambush||(all?Together.close(e):Math.abs(e.x-P.x)<460&&Math.abs(e.y-P.y)<340)))continue;
      const d=window.Skills?Skills.tick(e,dt):dt;if(d===null)continue;const fn=e.boss2?updateBoss2:updateEnemy;all?Together.act(e,d,fn):fn(e,d)}
    F.shots=F.shots.filter(o=>{o.t+=dt;for(let i=0;i<3;i++){o.x+=o.vx*dt/3;o.y+=o.vy*dt/3;
        if(blocked(o.x,o.y,2)||safeAt(o.x,o.y)){fizzle(o.x,o.y);return false}
        if(!P.dead&&P.inv<=0&&Math.hypot(o.x-P.x,o.y-P.y)<8){hurtPlayer(o.dmg,o.x-o.vx*.1,o.y-o.vy*.1);fizzle(o.x,o.y);return false}}
      return o.t<o.life});
    F.hazards=F.hazards.filter(h=>{h.t+=dt;if(h.t<h.tell)return true;
      if(!h.done){h.done=true;shake=Math.max(shake,3);sparks(h.x,h.y-4,14,['#8cc152','#c9a27a'],90);if(!P.dead&&Math.hypot(P.x-h.x,P.y-h.y)<h.r+P.r*.5)hurtPlayer(h.dmg,h.x,h.y)}
      return h.t<h.tell+.3});
    Attacks.update(dt)}
function spring(a){for(const o of F.enemies)if(o.aggro&&!o.boss2&&close_(o,a)){o.aggro=false;o.back=true;Attacks.cancel(o)}['wolf','spore','golem'].forEach((t,i)=>{const g_=.6+i*2.1,e=newEnemy(t,a.x+Math.cos(g_)*44,a.y+Math.sin(g_)*34);e.ambush=a.id;e.aggro=true;e.state='rest';e.t=.9;F.enemies.push(e);sparks(e.x,e.y-8,14,['#ff5747','#fff'],70)})}
function update2(dt){
  time+=dt;shake*=Math.exp(-12*dt);
  if(dialog){const l=dialog.lines[dialog.i];if(dialog.n<l.length){const before=dialog.n|0;dialog.n=Math.min(l.length,dialog.n+dt*45);if((dialog.n|0)!==before&&before%3===0)sfx.talk()}}
  else{
    if(hitstop>0){hitstop-=dt;return}
    updatePlayer(dt);
    if(roomAt(P.x)){tail(dt);return}
    if(!inArena()&&!F.ambushLive&&atStep('ambush','ambush')&&!P.dead){const a=SITES.find(o=>!S.ambush.includes(o.id)&&Math.hypot(P.x-o.x,P.y-o.y)<42);
      if(a){F.ambushLive=a.id;if(window.Together?.on&&!Together.master())Together.tell({k:'ambush',n:a.id});else spring(a);
        banner={s:'AMBUSH!',t:0,small:false,col:'#ff5747'};shake=6;beep(110,.5,'sawtooth',.07,60)}}
    updateFolk(dt);for(const c of CHESTS)if(c.cd>0)c.cd=Math.max(0,c.cd-dt);
    foesStep(dt);updateDrops(dt);F.drops=drops;
    for(const n of NODES)n.cd=Math.max(0,n.cd-dt);
    if(safeAt(P.x,P.y)&&!P.dead&&P.hp<P.max){F.regen=(F.regen||0)+dt*10;if(F.regen>=1){P.hp=Math.min(P.max,P.hp+(F.regen|0));F.regen%=1}}
  }
  tail(dt)}
function tail(dt){
  updateFx(dt);lvfx=Math.max(0,lvfx-dt);
  const a=areaName();if(a!==F.area){F.area=a;if(!banner)banner={s:a,t:0,small:true,col:safeAt(P.x,P.y)?'#a5e27a':'#ffb0a0'}}
  const lx=mouse.used?clamp((mouse.x-VW/2)*.12,-28,28):0,ly=mouse.used?clamp((mouse.y-VH/2)*.12,-18,18):0;
  const[tx,ty]=camTarget(P.x+lx,P.y-8+ly),k=1-Math.exp(-8*dt);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;
}

/* ---------- render ---------- */
function tiles(cx,cy){
  let n=0;
  if(inDeep())window.Depths?.ground();
  else if(inHigh())high_()?.ground();
  else if(inArena()){for(let j=Math.max(0,Math.floor((cy-AR.y0)/T));j<Math.min(20,Math.ceil((cy+VH-AR.y0)/T));j++)for(let i=Math.max(0,Math.floor((cx-AR.x0)/T));i<Math.min(30,Math.ceil((cx+VW-AR.x0)/T));i++){g.drawImage(TILES[5][(i*7+j*3)%3],AR.x0+i*T,AR.y0+j*T);n++}}
  else for(let j=Math.max(0,Math.floor(cy/T));j<=Math.min(H-1,Math.floor((cy+VH)/T));j++)for(let i=Math.max(I0,Math.floor((cx-X0)/T));i<=Math.min(I1-1,Math.floor((cx+VW-X0)/T));i++){
    g.drawImage(groundTile(i,j),X0+i*T,j*T);n++}
  F.drawnTiles=n}
function chestArt(c,open){const x=c.x,y=c.y,O='#2b1a22';shadow(x,y,10,3);R(g,O,x-10,y-12,21,13);R(g,'#8c5a32',x-9,y-11,19,11);R(g,'#f0b541',x-9,y-6,19,2);
  if(open){R(g,O,x-10,y-18,21,6);R(g,'#6b4024',x-9,y-17,19,4);R(g,'#2b1a22',x-8,y-11,17,4)}else{R(g,'#b67c52',x-9,y-11,19,4);R(g,O,x-2,y-8,5,6);R(g,'#ffd45e',x-1,y-7,3,4)}
  if(!open&&guarded(c)){for(let i=-9;i<=9;i+=3)R(g,'#c3beba',x+i,y-9+(i%2?1:0),2,2);ctext('LOCKED',x,y-22,'#ffb0a0')}
  else if(!open&&(time*3|0)%5===0)R(g,'#fff',x+6,y-14,2,2)}
function nodeArt(n){if(n.cd>0)return;if(n.type!=='glowcap'&&n.type!=='ironbark'){shadow(n.x,n.y,9,3);icon2(n.type,n.x-4,n.y-6);icon2(n.type,n.x+5,n.y-3);if((time*2+n.x|0)%4===0)R(g,'#fff',n.x+2,n.y-12,2,2);return}if(n.type==='glowcap'){g.globalAlpha=.2+Math.sin(time*3+n.x)*.08;disc(g,'#6fd6c8',n.x,n.y-5,11,8);g.globalAlpha=1;icon2('glowcap',n.x-4,n.y-5);icon2('glowcap',n.x+5,n.y-2)}
  else{shadow(n.x,n.y,10,3);icon2('ironbark',n.x,n.y-5);icon2('ironbark',n.x+3,n.y-10)}}
function prompt2(t,x,y){const w=tw(t)+8;R(g,'#2b1a22',x-w/2-1,y-1,w+2,11);R(g,'#f6e3b4',x-w/2,y,w,9);ctext(t,x,y+2,'#5a3526',null)}
function tells(){
  const flash=(time*12|0)%2,ring=(x,y,r)=>{for(let a=0;a<TAU;a+=.08)R(g,flash?'#fff':'#ff5747',x+Math.cos(a)*r,y+Math.sin(a)*r,2,2)};
  const circle=(x,y,r,k)=>{g.globalAlpha=.25;disc(g,'#ff5747',x,y,r,r);g.globalAlpha=.4;disc(g,'#ff9b3a',x,y,r*k|0,r*k|0);g.globalAlpha=1;ring(x,y,r)};
  const line=(e,len,k)=>{for(let i=0;i<len;i+=4){g.globalAlpha=i<len*k?.6:.25;R(g,'#ff5747',e.x+e.cx*i-(e.boss2?12:5),e.y+e.cy*i-(e.boss2?7:4),e.boss2?24:10,e.boss2?14:8)}g.globalAlpha=1};
  for(const h of F.hazards){if(h.t<0)continue;if(!h.done)circle(h.x,h.y,h.r,clamp(h.t/h.tell,0,1));else for(let i=-2;i<=2;i++){R(g,'#2b1a22',h.x+i*7-2,h.y-14+Math.abs(i)*3,5,18-Math.abs(i)*3);R(g,'#6f9048',h.x+i*7-1,h.y-13+Math.abs(i)*3,3,16-Math.abs(i)*3)}}
  for(const e of F.enemies){if(e.dead||!e.state.startsWith('tell'))continue;
    const k=clamp(1-e.t/e.dur,0,1);
    if(e.state==='tell'){if(e.type==='wolf')line(e,e.pounce?125:62,k);else{const a=Math.atan2(e.cy,e.cx);g.globalAlpha=.5;for(const o of[-.32,0,.32])for(let i=14;i<120;i+=8)R(g,'#ff5747',e.x+Math.cos(a+o)*i,e.y+Math.sin(a+o)*i,2,2);g.globalAlpha=1}continue}
    const A=ATK[e.boss2],s=e.state.slice(5);
    if(s==='slam')circle(e.x,e.y,A.slam.r,k);
    if(s==='charge')line(e,A.charge.speed*A.charge.time,k);
    if(s==='cleave'){const c=A.cleave;for(const[r,al]of[[c.r,.25],[c.r*k,.45]]){g.globalAlpha=al;g.fillStyle='#ff5747';g.beginPath();g.moveTo(e.x,e.y);g.arc(e.x,e.y,r,e.ang-c.half,e.ang+c.half);g.fill()}g.globalAlpha=1}
    if(s==='ring'){g.globalAlpha=.25+k*.25;g.fillStyle='#ff5747';g.beginPath();g.arc(e.x,e.y,A.ring.r,0,TAU);g.arc(e.x,e.y,A.slam.r,0,TAU,true);g.fill();g.globalAlpha=1;ring(e.x,e.y,A.slam.r);ring(e.x,e.y,A.ring.r)}
    if(s==='volley'){for(let a=0;a<TAU;a+=TAU/12)for(let i=24;i<24+80*k;i+=8)R(g,'#ff5747',e.x+Math.cos(a)*i,e.y+Math.sin(a)*i,2,2)}}
}
function drawEnemy(e){
  if(e.draw)return e.draw(e);
  if(e.prop){const j=e.flash>0?1:0;if(e.prop==='crate'){shadow(e.x,e.y,9,3);g.drawImage(CRATE,Math.round(e.x-CRATE.width/2)+j,Math.round(e.y-CRATE.height+1))}
    else{shadow(e.x,e.y,11,3);g.drawImage(BUSH2,Math.round(e.x-BUSH2.width/2)+j,Math.round(e.y-BUSH2.height+1))}return}
  if(e.boss2){const big=e.look&&window.Foes?.art(e.look,e.anim),k=big?1:2,set=big||(e.boss2==='queen'?QUEENART[e.phase-1]:HUSK),im=set[e.face==='r'?0:1],tell=e.state.startsWith('tell')||e.state==='roar',j=tell?((time*30|0)%2?1:-1):0;
    shadow(e.x,e.y,22,8);g.drawImage(e.flash>0||(tell&&(time*12|0)%5===0)?im.flash:im,Math.round(e.x-im.width*k/2)+j,Math.round(e.y-im.height*k+4-(e.z||0)),im.width*k,im.height*k);
    if(tell&&e.state!=='roar')ctext('!',e.x,e.y-(big?im.height+6:52),'#ff5747','#2b1a22',2);return}
  const own=(e.look||e.elite)&&window.Foes?.art(e.look||e.elite,e.anim),set=own||(e.type==='wolf'?WOLF:e.type==='spore'?SPORE:GOLEM),im=set[e.face==='r'?0:1],tell=e.state==='tell'||e.state==='cast',j=tell?((time*30|0)%2?1:-1):0,sc=own?1:e.scale||(e.type==='golem'?1.5:1.25);
  shadow(e.x,e.y,e.r+4,4);g.drawImage(e.flash>0||(e.state==='tell'&&(time*10|0)%2)||(e.state==='cast'&&(time*8|0)%6===0)?im.flash:im,Math.round(e.x-im.width*sc/2)+j,Math.round(e.y-im.height*sc+3-((e.anim|0)%2)),Math.round(im.width*sc),Math.round(im.height*sc));
  const top=Math.round(e.y-im.height*sc-4);if(e.elite)ctext((e.C.name),e.x,top-16,'#ffd45e');if(tell)ctext('!',e.x,top-8,'#ff5747','#2b1a22',1);
  if(e.hp<e.max||e.elite){R(g,'#2b1a22',e.x-11,top-1,22,4);R(g,'#6b2a2a',e.x-10,top,20,2);R(g,'#8fdc5a',e.x-10,top,Math.ceil(20*e.hp/e.max),2)}}
function near(cx,cy,fn){for(let i=Math.floor((cx-64)/CELL);i<=Math.floor((cx+VW+64)/CELL);i++)for(let j=Math.floor((cy-32)/CELL);j<=Math.floor((cy+VH+96)/CELL);j++){const l=GP.get(ck(i,j));if(l)l.forEach(fn)}}
function furn(r,[k,x,y,w,h]){x+=r.x0;const O='#2b1a22';
  if(k==='rug'){R(g,'#8c3a30',x,y,w,h);R(g,'#c9a24a',x+3,y+3,w-6,h-6);R(g,'#8c3a30',x+5,y+5,w-10,h-10);return}
  R(g,O,x-1,y-9,w+2,h+10);
  const top={counter:'#b67c52',table:'#c08a4e',bed:'#f6efe0',shelf:'#7c4f34',rack:'#6b4a35',forge:'#77727f',anvil:'#8c8a94',stove:'#5a5560',barrel:'#8c5a32',pot:'#a35a45'}[k];R(g,top,x,y-8,w,h+8);
  if(k==='bed'){R(g,'#2f7f86',x,y+6,w,h-6);R(g,'#ffffff',x+3,y-5,w-6,8)}
  if(k==='shelf')for(let j=0;j<2;j++){R(g,O,x,y-1+j*8,w,1);for(let i=3;i<w-4;i+=7)R(g,['#e4574a','#8cc152','#6fd6e8','#ffd45e','#b184cc'][(i+j*3)%5],x+i,y-6+j*8,4,5)}
  if(k==='rack')for(let i=6;i<w-3;i+=9){R(g,'#c3beba',x+i,y-7,2,h+2);R(g,'#c9a24a',x+i-1,y+h-6,4,2)}
  if(k==='forge'){R(g,O,x+10,y+2,w-20,h-6);R(g,'#e4574a',x+13,y+8,w-26,h-14);R(g,(time*6|0)%2?'#ffd45e':'#ff9b3a',x+17,y+11,w-34,h-20)}
  if(k==='stove'){R(g,O,x+4,y+2,w-8,h-5);R(g,(time*6|0)%2?'#ff9b3a':'#e4574a',x+6,y+6,w-12,h-10);R(g,O,x+5,y-13,14,8);R(g,'#8f8a96',x+6,y-12,12,6);R(g,'#c98a35',x+7,y-12,10,2);g.globalAlpha=.4;for(let i=0;i<3;i++)R(g,'#fff',x+9+i*3+Math.sin(time*2+i)*1.5,y-16-(time*7+i*5)%12,2,2);g.globalAlpha=1}
  if(k==='counter'||k==='table')R(g,'#8c5a32',x,y+h-4,w,4)}
function person(n){shadow(n.x,n.y,6);const im=n.sprite[n.dir][n.walking?(n.anim|0)%4:0];g.drawImage(im,Math.round(n.x-im.width/2),Math.round(n.y-im.height+2))}
const mark=n=>{const s=window.Side?.mark(n);if(s)return s;if(!n.kind)return'';const q=qOf(n);return q.s==='none'?'!':q.s==='active'&&progress(n)>=n.need?'?':''};
function renderRoom(r){
  const cx=Math.round(cam.x),cy=Math.round(cam.y),x=r.x0,K_='['+useKeyName()+'] ';
  g.setTransform(1,0,0,1,0,0);R(g,'#14101a',0,0,VW,VH);g.translate(-cx,-cy);
  R(g,'#2b1a22',x-8,-8,240,176);R(g,'#d9c190',x,0,224,28);R(g,'#7c4f34',x,24,224,4);for(let i=0;i<=224;i+=56)R(g,'#7c4f34',x+i-2,0,4,28);
  for(let j=0;j<8;j++)for(let i=0;i<14;i++){R(g,(i+j)%2?'#a9744a':'#b37d50',x+i*16,28+j*16.5,16,17);R(g,'#7c4f34',x+i*16,28+j*16.5,16,1)}
  R(g,'#6b4024',x+96,152,32,8);R(g,'#f0b541',x+100,155,24,2);
  for(const i of r.items)if(i[0]==='rug')furn(r,i);
  const list=r.items.filter(i=>i[0]!=='rug').map(i=>({y:i[2]+i[4],d:()=>furn(r,i)}));
  for(const n of roomFolk(r))list.push({y:n.y,d:()=>{person(n);const m=mark(n);if(m)ctext(m,n.x,n.y-36,'#ffd45e','#2b1a22',2)}});
  for(const c of CHESTS)if(roomAt(c.x)===r)list.push({y:c.y,d:()=>chestArt(c,taken(c))});
  list.push({y:P.y,d:drawPlayer});window.Together?.people?.(list,()=>true);list.sort((a,b)=>a.y-b.y).forEach(o=>o.d());
  for(const p of parts)R(g,p.c,p.x,p.y,p.s,p.s);for(const n of nums)ctext(n.s,n.x,n.y,n.c,'#2b1a22');
  if(!dialog){const n=folkNear(),c=chestNear();if(exitNear())prompt2(K_+'LEAVE',x+112,134);else if(c)prompt2('['+K('interact')+'] OPEN',c.x,c.y-36);else if(n)prompt2('['+K('interact')+'] TALK',n.x,n.y-48)}
  window.Hearth?.draw(r);window.Guide?.draw();
  g.setTransform(1,0,0,1,0,0);drawHUD()}
const useKeyName=()=>window.SaveSys?keyName(SaveSys.useKey()):K('interact');
function render2(){
  const room=roomAt(P.x);if(room)return renderRoom(room);
  const s=!menu&&!dialog&&shake>.5?Math.min(3,shake*.6):0;
  const cx=Math.round(cam.x+rand(-s,s)),cy=Math.round(cam.y+rand(-s,s)),seen=(x,y,m=90)=>x>cx-m&&x<cx+VW+m&&y>cy-m&&y<cy+VH+m;
  g.setTransform(1,0,0,1,0,0);R(g,'#14201a',0,0,VW,VH);g.translate(-cx,-cy);
  tiles(cx,cy);
  const list=[],arena=inArena(),high=inHigh(),deep=inDeep()||high;     // deep: a place that draws and prompts for itself
  if(arena){R(g,'#241c28',AR.x0-16,AR.y0-48,AR.x1-AR.x0+32,48);for(const x of[AR.x0-16,AR.x1])R(g,'#4a3c4c',x,AR.y0,16,AR.y1-AR.y0);R(g,'#4a3c4c',AR.x0-16,AR.y1,AR.x1-AR.x0+32,16);for(let x=AR.x0;x<AR.x1;x+=24){R(g,'#4f7a42',x,AR.y0-12,10,12);R(g,'#2f5c34',x+10,AR.y0-22,8,22)}
    if(S.floor2BossDefeated){arch(ARENA_STAIRS.x,ARENA_STAIRS.y,true,'#a5e27a');for(let i=0;i<5;i++)R(g,i%2?'#c3beba':'#aba5ad',ARENA_STAIRS.x-11+i,ARENA_STAIRS.y-5-i*5,22-i*2,3)}
    arch(ARENA_EXIT.x,ARENA_EXIT.y+14,S.floor2BossDefeated,'#ffd45e')}
  else if(high)high_()?.scene(list);
  else if(deep)window.Depths?.scene(list);
  else{
    near(cx,cy,p=>{if(!seen(p.x,p.y))return;list.push({y:p.y,d:()=>{const x=Math.round(p.x-p.img.width/2),y=Math.round(p.y-p.img.height+1);shadow(p.x,p.y-1,p.tree?17:p.img.width/2,p.tree?5:3);
      if(p.img.height>40){const hides=(o,m)=>o.y<p.y&&o.y>p.y-p.img.height-m&&Math.abs(o.x-p.x)<p.img.width/2+m;if(hides(P,14)||F.enemies.some(e=>!e.dead&&e.aggro&&!e.prop&&hides(e,0)))g.globalAlpha=.38}g.drawImage(p.img,x,y);g.globalAlpha=1}})});
    for(const n of WALKERS)if(!moved(n)&&seen(n.x,n.y))list.push({y:n.y,d:()=>{person(n);const m=mark(n);if(m)ctext(m,n.x,n.y-36,'#ffd45e','#2b1a22',2)}});
    for(const r of ROOMS)if(seen(r.door.x,r.door.y,120))list.push({y:r.door.y+1,d:()=>{ctext(r.name,r.door.x,r.door.y-33,'#fff8e7','#2b1a22');
      const m=roomFolk(r).map(mark).find(v=>v);if(m)ctext(m,r.door.x,r.door.y-48,'#ffd45e','#2b1a22',2)}});
    for(const c of CHESTS){const open=taken(c);if(seen(c.x,c.y)&&(open||!c.hidden||Math.hypot(P.x-c.x,P.y-c.y)<48))list.push({y:c.y,d:()=>chestArt(c,open)})}
    for(const n of NODES)if(seen(n.x,n.y))list.push({y:n.y,d:()=>nodeArt(n)});
    for(const n of[HERMIT,SCHOLAR])if(seen(n.x,n.y))list.push({y:n.y,d:()=>{shadow(n.x,n.y,6);const im=n.sprite.down[0];g.drawImage(n.sprite[n.dir||'down'][0],Math.round(n.x-im.width/2),Math.round(n.y-im.height+2));
      const mark=n===HERMIT?atStep('herbs','hermit'):atStep('ambush','scholar')||S.scholar==='none'||(S.scholar==='active'&&S.tablets.length>=3);if(mark)ctext(n===SCHOLAR&&S.scholar==='none'?'!':'?',n.x,n.y-36,'#ffd45e','#2b1a22',2)}});
    for(const o of TABLETS)if(S.scholar==='active'&&!S.tablets.includes(o.id)&&seen(o.x,o.y))list.push({y:o.y,d:()=>{shadow(o.x,o.y,9,3);R(g,'#2b1a22',o.x-7,o.y-18,15,18);R(g,'#8f9288',o.x-6,o.y-17,13,16);for(let i=0;i<3;i++)R(g,(time*3|0)%3===i?'#d8fff6':'#4fd0c0',o.x-4,o.y-14+i*4,9-i*2,2)}});
    for(const o of STONES)if(seen(o.x,o.y))list.push({y:o.y,d:()=>{const lit=awake(o);shadow(o.x,o.y,10,3);g.drawImage(WAY,Math.round(o.x-WAY.width/2),Math.round(o.y-WAY.height+1));
      if(lit){g.globalAlpha=.25+Math.sin(time*2.5)*.1;disc(g,'#7fe3f0',o.x,o.y-33,9,9);g.globalAlpha=1}else ctext(o.wake?'ASLEEP':'DORMANT',o.x,o.y-48,'#c3beba')}});
    if(atStep('ambush','ambush'))for(const a of SITES)if(!S.ambush.includes(a.id)&&F.ambushLive!==a.id&&seen(a.x,a.y))ctext('?',a.x,a.y-14+Math.round(Math.sin(time*4)*2),'#ff8a7a','#2b1a22',2);
    if(seen(GATE.x,GATE.y))list.push({y:GATE.y,d:()=>arch(GATE.x,GATE.y,true,'#ffd45e')});
    if(seen(DOOR2.x,DOOR2.y))list.push({y:DOOR2.y,d:()=>{arch(DOOR2.x,DOOR2.y,doorReady(),'#ff5a7a');window.Seals?.sockets()}})}
  window.Side?.scene(list,seen);window.Wilds?.scene(list,seen);window.Hearth?.scene(list,seen);
  const box=arena?AR:window.Labyrinth?.arena||window.Floor4?.arena||window.Floor5?.arena||window.Heart?.arena;g.save();if(box){g.beginPath();g.rect(box.x0,box.y0,box.x1-box.x0,box.y1-box.y0);g.clip()}tells();Attacks.draw(cx,cy);g.restore();
  for(const a of ghosts){const im=heroArt()[a.dir][1];g.globalAlpha=(1-a.t/.22)*(a.blue?.6:.35);g.drawImage(a.blue?im.flash:im,Math.round(a.x-im.width/2),Math.round(a.y-im.height+2))}g.globalAlpha=1;
  for(const d of drops)if(seen(d.x,d.y))list.push({y:d.y,d:()=>{shadow(d.x,d.y+2,4,2);icon(d.type,Math.round(d.x),Math.round(d.y-d.z-3))}});
  list.push({y:P.y,d:drawPlayer});
  window.Returns?.scene(list,seen);window.Hollows?.outside(list,seen);if(!inDeep())window.Together?.people?.(list,seen);
  for(const e of F.enemies)if(!e.dead&&!e.hid&&seen(e.x,e.y))list.push({y:e.y,d:()=>window.Skills?Skills.body(e,drawEnemy):drawEnemy(e)});
  for(const o of F.shots)list.push({y:o.y,d:()=>drawShot(o)});
  list.sort((a,b)=>a.y-b.y).forEach(o=>o.d());
  for(const e of F.enemies)if(!e.dead&&!e.hid&&!e.prop&&seen(e.x,e.y))Attacks.aura(e);
  if(high)high_()?.shade(cx,cy);else window.Wilds?.shade(cx,cy);
  for(const p of parts){g.globalAlpha=clamp(1.4*(1-p.t/p.life),0,1);if(p.tri){for(let i=0;i<p.s;i++)R(g,p.c,p.x,p.y+i,i+1,1)}else R(g,p.c,p.x,p.y,p.s,p.s)}g.globalAlpha=1;
  for(const n of nums)ctext(n.s,n.x,n.y,n.c,'#2b1a22',n.big&&n.t<.12?2:1);
  if(!dialog){const K_='['+K('interact')+'] ';
    if(arena){if(close(ARENA_EXIT,30,-8))prompt2(S.floor2BossDefeated?K_+'LEAVE':'SEALED',ARENA_EXIT.x,ARENA_EXIT.y-52);if(S.floor2BossDefeated&&close(ARENA_STAIRS,32))prompt2(K_+'FLOOR 3',ARENA_STAIRS.x,ARENA_STAIRS.y+8)}
    else if(!deep){const n=folkNear(),c=chestNear(),nd=nodeNear();
      const st=stoneNear(),tb=tabletNear(),p_=hermitNear()?HERMIT:scholarNear()?SCHOLAR:null,door=doorNear();
      if(door)prompt2('['+useKeyName()+'] ENTER',door.x,door.y+9);else if(n||p_){const q=n||p_;prompt2(K_+'TALK',q.x,q.y-48)}else if(tb)prompt2(K_+'READ',tb.x,tb.y-32);else if(st)prompt2(K_+(!awake(st)?'WAKE THE STONE':st.id==='home'?'WAYSTONE':'TO VILLAGE'),st.x,st.y-52);else if(c)prompt2(guarded(c)?'LOCKED':K_+'OPEN',c.x,c.y-36);else if(nd)prompt2(K_+'GATHER',nd.x,nd.y-28);
      else if(close(BOARD2,30,6))prompt2(K_+'QUESTS',BOARD2.x,BOARD2.y-52);else if(close(GATE))prompt2(K_+'FLOOR 1',GATE.x,GATE.y+6);else if(close(DOOR2))prompt2(K_+(doorReady()?'ENTER':'EXAMINE'),DOOR2.x,DOOR2.y+6)}}
  window.Skills?.draw();window.Side?.draw();window.Wilds?.draw();window.Depths?.draw();window.Floor3?.draw();window.Returns?.draw();window.Labyrinth?.draw();window.Floor4?.draw();window.Floor5?.draw();window.Floor6?.draw();window.Heart?.draw();window.Hollows?.draw();window.Guide?.draw();
  g.setTransform(1,0,0,1,0,0);Attacks.screenFlash();
  if(!arena&&!safeAt(P.x,P.y)){g.globalAlpha=.12;R(g,'#0e2440',0,0,VW,VH);g.globalAlpha=1}
  drawHUD();
  if(!menu)bossBar();
}
/* a foe that lost you gets its health back over about three seconds. All at once felt unfair when you had only stepped over a border */
const mend=(e,dt)=>{if(e.hp<e.max)e.hp=Math.min(e.max,e.hp+e.max*.35*dt)};
function bossBar(){const b=F.enemies.find(e=>e.boss2&&e.aggro&&!e.dead&&(!window.Together?.linked||Math.hypot(e.x-P.x,e.y-P.y)<700));if(!b||P.dead)return;const C=BOSSES[b.boss2];
  hudBoss(tw(C.name)<Math.min(170,VW-220)?C.name:C.short,b.hp/b.max,b.phase===2?'#ff5a7a':'#dc4b3e','#ff8a7a',b.phase===2?'#c0392b':'#8c3a30')}

/* ---------- HUD, map, menus ---------- */
const MARKS_={people:'#ffd45e',stone:'#7fe3f0',foe:'#ff5747',gate:'#c98af0',quest:'#a5e27a'};
function mapView(x,y,w,h,big){if(inDeep())return window.Depths?.map(x,y,w,h);if(inHigh())return high_()?.map(x,y,w,h);g.drawImage(MAPIMG,x,y,w,h);window.Chart?.cover(2,x,y,w,h);if(inArena()||roomAt(P.x))return;const met=o=>!window.Chart||Chart.known(2,o.x,o.y);
  const dot=(o,c,n)=>{const px=x+(o.x-XL)/MW*w,py=y+o.y/MH*h;R(g,'#2b1a22',px-n,py-n,n*2+1,n*2+1);R(g,c,px-n+1,py-n+1,n*2-1,n*2-1)};
  /* only what helps you decide where to go. Ordinary enemies are left out on purpose */
  const C=MARKS_,n=big?2:1;for(const o of[FOLK[2],HERMIT,SCHOLAR,...ROOMS.map(r=>r.door)])if(met(o))dot(o,C.people,n);if(met(GATE))dot(GATE,C.gate,2);if(met(DOOR2))dot(DOOR2,C.gate,2);
  for(const o of STONES)if((awake(o)||o.wake&&big)&&met(o))dot(o,C.stone,n);
  if(big){for(const e of F.enemies)if(!e.dead&&(e.boss2||e.elite)&&met(e))dot(e,C.foe,e.boss2?3:2);
    const t=window.Guide?.mode!=='off'&&window.Guide?.goal();if(t&&t.x>XL&&t.x<XL+MW)dot(t,C.quest,3);
    const tag=(o,m)=>{if(m&&met(o))ctext(m,x+(o.x-XL)/MW*w,y+o.y/MH*h-10,'#ffd45e','#2b1a22')};for(const o of[FOLK[2],HERMIT,SCHOLAR])tag(o,mark(o)||(o===HERMIT?atStep('herbs','hermit')?'?':'':o!==SCHOLAR?'':S.scholar==='none'?'!':atStep('ambush','scholar')||S.scholar==='active'&&S.tablets.length>=3?'?':''));for(const r of ROOMS)tag(r.door,roomFolk(r).map(mark).find(v=>v))}
  window.Together?.dots?.(dot,big?3:2);dot(P,'#fff',big?3:2)}
function hud2(){
  const lines=[];
  for(const n of FOLK){const q=S.quests[n.id];if(q&&q.s==='active')lines.push([n.name.split(' ')[0].toUpperCase()==='ELDER'?'WOLVES':n.kind==='chest'?'CHESTS':ITEMS[n.kind].name,progress(n),n.need,'f2:v_'+n.id])}
  for(const k in S.board)if(S.board[k]!=null)lines.push([k==='wolf'?'PACK HUNT':k==='spore'?'SPORES':'GOLEMS',S.board[k],BOARD_LIST[k].need,'f2:h_'+k]);
  for(const id in STORY){const q=S.story[id];if(!q||q.s==='none'||q.s==='done')continue;const st=STORY[id].steps[q.step];lines.unshift(q.s==='ready'?[STORY[id].name,1,1,'f2:s_'+id]:[st[2],q.n,st[1],'f2:s_'+id])}
  if(S.scholar==='active')lines.push(['RUNE TABLETS',S.tablets.length,3,'f2:tablets']);
  if(!S.floor2BossDefeated&&(S.doorSeen||S.elites.length)&&window.Side?.state.seals.s!=='active')lines.push(['ELITE SEALS',S.elites.length,3]);
  lines.unshift(...(window.Side?.rows()||[]));
  hudTracker(inHigh()?(P.x<-100000?window.Floor6:P.x<-70000?window.Floor5:P.x<-50000?window.Floor4:window.Floor3)?.rows()||[]:lines.map(([l,n,m,id])=>[l,n>=m?'DONE':n+'/'+m,n>=m,id]));
  hudMap(areaName(),safeAt(P.x,P.y)?'#a5e27a':'#ff8a7a',(x,y,w,h)=>mapView(x,y,w,h,false));
  if(P.dead){R(g,'#140c14',VW/2-100,VH/2+6,200,10);ctext('PRESS '+K('reset')+' TO WAKE AT '+((window.SaveSys&&SaveSys.spawnName())||(P.x<-100000?'ROOTSTAIR':P.x<-70000?'LAMPLIGHT YARD':P.x<-50000?'THE FIRST LANDING':inHigh()?'LANTERN CAMP':'THE SOUTH CAMP')),VW/2,VH/2+8,'#fff8e7')}}
function menu2(){
  buttons=[];
  if(menu==='map'&&inDeep())return window.Depths?.bigMap();
  if(menu==='map'&&inHigh())return high_()?.bigMap();
  if(menu==='f2cook')return window.Hearth?.kitchen();
  if(menu==='f2swap')return window.Camp?.swap();
  if(menu==='map'){g.globalAlpha=.75;R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;const h=Math.min(VH-24,Math.floor((VW-160)*H/W)),w=Math.round(h*W/H),x=(VW-w)/2|0,y=16;
    panel(x-4,y-4,w+8,h+8);mapView(x,y,w,h,true);ctext('FLOOR 2: OVERGROWN WOODS',VW/2,3,'#ffd45e','#2b1a22');
    const name=(s,tx,ty)=>(!window.Chart||Chart.known(2,X0+mapX(tx)*T,mapY(ty)*T))&&ctext(s,x+w*(mapX(tx)-I0)/W,y+h*mapY(ty)/H,'#fff8e7','#1c2a1c');for(const n of OL.NAMES)name(...n);
    name('NORTH DEEP WOODS',69,3);name('WEST THICKET',15,37.5);name('EAST RUINS',80,37.5);name('MOSSBELL',48,54.6);name('SOUTH CAMP',48,102);
    panel(x+w+6,y+2,68,104);
    [['#fff','YOU'],[MARKS_.quest,'YOUR QUEST'],[MARKS_.people,'PEOPLE'],[MARKS_.stone,'WAYSTONE'],[MARKS_.foe,'STRONG FOE'],[MARKS_.gate,'GATE']].forEach(([c,l],i)=>{const kx=x+w+12,ky=y+8+i*12;R(g,'#2b1a22',kx-1,ky-1,7,7);R(g,c,kx,ky,5,5);text(l,kx+10,ky,'#5a3526',null)});
    text('! NEW QUEST',x+w+12,y+80,'#b5503c',null);text('? TURN IN',x+w+12,y+88,'#b5503c',null);text('DARK: NOT SEEN',x+w+12,y+96,'#8a7661',null);
    button(x+w+12,y+h-16,50,13,'CLOSE',()=>openMenu('map'));return}
  if(menu==='f2shop'||menu==='f2apo'){const[x,y]=frameMenu(menu==='f2apo'?"NIM'S REMEDIES":P.x<-100000?Floor6.shop:P.x<-70000?Floor5.shop:P.x<-50000?"HESSA'S CRATE":inHigh()?"HESSA'S STALL":"FENN'S SATCHEL",260,172);{const m=menu;button(x+150,y+25,94,12,'SWAP MATERIALS',()=>Camp.openSwap(m))}icon('coin',x+18,y+30);text(coins+' MARKS',x+28,y+28,'#5a3526',null);
    WARE.forEach(([k,c],i)=>{const ry=y+38+i*24;R(g,'#e3c48a',x+10,ry,240,22);icon(k,x+22,ry+12);text(ITEMS[k].name+'  X'+(inv[k]||0),x+38,ry+8,'#2f7f86',null);button(x+188,ry+4,56,14,'BUY '+c,()=>buy2(k,c))});
    ctext(note||'GREATER POTIONS HEAL 120 HP',VW/2,y+161,'#b5503c',null);return}
  if(menu==='f2smith'){const[x,y]=frameMenu(P.x<-100000?Floor6.smith:P.x<-70000?Floor5.smith:P.x<-50000?"GARRICK'S OLD ANVIL":inHigh()?"GARRICK'S FORGE":"BRANNOC'S FORGE",300,162);text(coins+' MARKS',x+14,y+28,'#5a3526',null);
    Object.entries(FORGE).forEach(([k,f],i)=>{const ry=y+40+i*42,lv=gearLv(k);R(g,'#e3c48a',x+10,ry,280,38);text(f.name,x+16,ry+4,'#2f7f86',null);
      text(lv===2?f.d[1]+' - MAX':lv===1?'UPGRADE: '+f.d[1]:'FORGE: '+f.d[0],x+16,ry+15,'#5a3526',null);
      if(lv<2)text(lv?costText(HONE):costText(f.cost)+', '+f.col+' MARKS',x+16,ry+27,'#8a5a10',null);
      if(lv<2)button(x+228,ry+4,56,14,lv?'UPGRADE':'FORGE',()=>lv?hone(k):forge(k))});
    button(x+10,y+125,138,15,'YOUR ARMOR',()=>openMenu('armory'));button(x+152,y+125,138,15,'YOUR WEAPONS',()=>openMenu('weapons'));ctext(note||(window.Floor3?.known?'HUSHSILVER WORK: SEE YOUR ARMOR AND YOUR WEAPONS':'MATERIALS SHOW: HELD / NEEDED'),VW/2,y+147,'#b5503c',null);return}
  if(menu==='f2way'){const open=STONES.slice(1).filter(awake),up=[window.Floor3,window.Floor4,window.Floor5,window.Floor6].filter(o=>o?.known).length+(window.Returns?1:0),all=open.length+up,[x,y]=frameMenu('WAYSTONE',220,46+all*22);
    open.forEach((o,i)=>button(x+20,y+30+i*22,180,17,o.name,()=>warpTo(o)));
    let n=open.length;if(window.Floor3?.known)button(x+20,y+30+n++*22,180,17,'LANTERN CAMP, FLOOR 3',()=>{menu=null;fade(Floor3.wake)});if(window.Floor4?.known)button(x+20,y+30+n++*22,180,17,'THE FIRST LANDING, FLOOR 4',()=>{menu=null;fade(Floor4.wake)});if(window.Floor5?.known)button(x+20,y+30+n++*22,180,17,'LAMPLIGHT YARD, FLOOR 5',()=>{menu=null;fade(Floor5.wake)});if(window.Floor6?.known)button(x+20,y+30+n++*22,180,17,'ROOTSTAIR, FLOOR 6',()=>{menu=null;fade(Floor6.wake)});
    if(window.Returns)button(x+20,y+30+n++*22,180,17,'FIRSTLIGHT, FLOOR 1',Returns.down);
    if(!open.length)ctext('OTHER STONES SLEEP OUT IN THE WOODS',VW/2,y+34+all*22,'#8a5a10',null);return}
  const high=inHigh(),[x,y]=frameMenu(high?'TRAINING POST':'QUEST BOARD',300,186);if(high)F.tab=2;      // the post in Lantern Camp only trains
  else['HUNTS','STORY','TRAINING'].forEach((t,i)=>button(x+10+i*94,y+27,92,13,t,()=>{F.tab=i;note=''},(F.tab||0)===i));
  if(F.tab===1){Object.entries(STORY).forEach(([id,Q],i)=>{const ry=y+43+i*42,q=stOf(id),st=Q.steps[q.step];R(g,'#e3c48a',x+10,ry,280,39);
      text(Q.name,x+16,ry+4,'#2f7f86',null);text(q.s==='done'?'COMPLETE':q.s==='ready'?'ALL 3 STEPS DONE':'STEP '+(q.step+1)+'/3: '+st[2]+(q.s==='active'?'  '+q.n+'/'+st[1]:''),x+16,ry+15,'#5a3526',null);text(Q.reward,x+16,ry+27,'#8a5a10',null);
      if(q.s==='none')button(x+232,ry+4,52,14,'ACCEPT',()=>{q.s='active';q.step=0;q.n=0;save2();sfx.talk();syncQuestFoes()});else if(q.s==='ready')button(x+232,ry+4,52,14,'CLAIM',()=>claimStory(id),true)});
    ctext(note,VW/2,y+174,'#b5503c',null);return}
  if(F.tab===2){text('SKILL POINTS: '+S.points+'     - COUNTS FROM FLOOR 2 UP',x+14,y+45,'#b5503c',null);
    [['might','MIGHT','+6% DAMAGE'],['guard','GUARD','-3 DAMAGE TAKEN'],['vit','VITALITY','+20 MAX HP']].forEach(([k,n,d],i)=>{const ry=y+55+i*22;R(g,'#e3c48a',x+10,ry,280,20);text(n+'  '+S.train[k]+'/3',x+16,ry+7,'#2f7f86',null);text(d,x+90,ry+7,'#5a3526',null);
      button(x+232,ry+3,52,14,S.train[k]>=3?'MAX':'TRAIN',()=>train(k),S.points>0&&S.train[k]<3)});
    ctext(note||(high?'POINTS COME FROM QUESTS':'GEAR WORK: VISIT BRANNOC THE SMITH'),VW/2,y+174,'#b5503c',null);return}
  Object.entries(BOARD_LIST).forEach(([k,B],i)=>{const ry=y+43+i*38,n=S.board[k];R(g,'#e3c48a',x+10,ry,280,35);
    text(B.name,x+16,ry+4,'#2f7f86',null);text('DEFEAT '+B.need+' '+E[k].many,x+16,ry+14,'#5a3526',null);text('REWARD '+B.col+' MARKS, '+B.xp+' XP',x+16,ry+24,'#8a5a10',null);
    if(n==null)button(x+222,ry+10,62,15,'ACCEPT',()=>{S.board[k]=0;save2();sfx.talk()});
    else if(n>=B.need)button(x+222,ry+10,62,15,'CLAIM',()=>{delete S.board[k];coins+=B.col;sfx.up();gain(B.xp);save2();save()},true);
    else{ctext(n+' / '+B.need,x+253,ry+6,'#b5503c',null);button(x+222,ry+17,62,13,'DROP',()=>{delete S.board[k];save2()})}});
  ctext('HUNTS CAN BE REPEATED',VW/2,y+174,'#b5503c',null)}

/* ---------- hooks into the existing game ---------- */
const base={update,render,drawHUD,drawMenu,mapDots,blocked,hurtBoar,interact,useVault,press,respawn,wipe,icon,drink,hurtPlayer};
blocked=function(x,y,r){
  if(x>-1000)return base.blocked(x,y,r);
  const room=roomAt(x);if(room)return x-r<room.x0+3||x+r>room.x0+221||y-r<26||y+r*.5>159||room.solids.some(s=>x+r>s.x&&x-r<s.x+s.w&&y+r*.6>s.y&&y-r*.6<s.y+s.h);
  if(window.Hollows?.at(x))return Hollows.blocked(x,y,r);                // the two hidden places, see hollows.js
  if(x<-115000)return!window.Heart||Heart.blocked(x,y,r);
  if(x<-100000)return!window.Floor6||Floor6.blocked(x,y,r);
  if(x<-70000)return!window.Floor5||Floor5.blocked(x,y,r);
  if(x<-50000)return!window.Floor4||Floor4.blocked(x,y,r);
  if(x<-30000)return!window.Labyrinth||Labyrinth.blocked(x,y,r);
  if(x<-12000)return!window.Floor3||Floor3.blocked(x,y,r);
  if(x<=-6200)return!window.Depths||Depths.blocked(x,y,r);
  if(x<-4500)return x-r<AR.x0||x+r>AR.x1||y-r<AR.y0+4||y+r*.5>AR.y1-2;
  if(x-r<XL+14||x+r>XL+MW-14||y-r<14||y+r*.5>MH-10)return true;
  const i=Math.floor(x/CELL),j=Math.floor(y/CELL),l=GS.get(ck(i,j));
  if(F.on&&F.enemies.some(e=>e.prop==='crate'&&!e.dead&&x+r>e.x-7&&x-r<e.x+7&&y+r*.6>e.y-9&&y-r*.6<e.y))return true;
  return!!l&&l.some(s=>x+r>s.x&&x-r<s.x+s.w&&y+r*.6>s.y&&y-r*.6<s.y+s.h)};
/* the potion key drinks the kind you chose, or the other one if you have run out. An id forces one kind */
drink=function(id=window.Equip?Equip.healNow():'potion'){return id==='gpotion'?drinkGreater():base.drink()};
function drinkGreater(){if(P.dead||!inv.gpotion||P.hp>=P.max)return false;inv.gpotion--;const h=Math.min(Math.round(120*(1+(window.Equip?.perk?.('heal')||0))),P.max-P.hp);P.hp+=h;num(P.x,P.y-24,'+'+h,'#e0a0ff',true);sparks(P.x,P.y-10,18,['#b04ad8','#fff'],70);beep(520,.2,'sine',.06,400);save();return true}
hurtBoar=function(b,...a){return b.f2?hurtF2(b,...a):base.hurtBoar(b,...a)};
icon=function(type,x,y){if(!icon2(type,x,y))base.icon(type,x,y)};
update=function(dt){
  if(F.fade){const f=F.fade;time+=dt;f.t+=dt;if(!f.done&&f.t>=.35){f.done=true;f.fn()}if(f.t>=.7)F.fade=null;return}
  if(!F.on&&P.x<-1000){P.x=GATE.x;enter();return}
  if(F.on)update2(dt);else base.update(dt)};
render=function(){if(F.on)render2();else base.render();
  if(F.fade){g.globalAlpha=clamp(F.fade.t<.35?F.fade.t/.35:(.7-F.fade.t)/.35,0,1);R(g,'#0c0812',0,0,VW,VH);g.globalAlpha=1}};
mapDots=function(...a){if(!F.on)base.mapDots(...a)};
drawHUD=function(){
  if(!F.on)return base.drawHUD();
  const m=menu,keep=[quest,bq,bounty,qShow,hShow,zoneT];
  menu=null;quest='none';bq='none';bounty={boar:null,spit:null,tusk:null};qShow=hShow=zoneT=0;
  base.drawHUD();[quest,bq,bounty,qShow,hShow,zoneT]=keep;
  hud2();menu=m;if(menu)drawMenu()};
drawMenu=function(){
  if(F.on&&(menu==='map'||String(menu).startsWith('f2')))return menu2();
  base.drawMenu();
  if(menu==='inventory'){const have=['glowcap','ironbark','thornleaf','moonbloom','briarsteel','elderbark','gpotion','relic','crown'].filter(k=>inv[k]>0);if(!have.length)return;
    const x=(VW-250)/2|0,y=Math.min((VH-150)/2+151|0,VH-34);panel(x,y,250,34);
    have.forEach((type,i)=>{const sx=x+5+i*27,sy=y+4;R(g,'#2b1a22',sx,sy,26,26);R(g,'#d9bd85',sx+1,sy+1,24,24);icon(type,sx+13,sy+12);const n=''+inv[type];text(n,sx+24-tw(n),sy+19,'#fff');
      buttons.push({x:sx,y:sy,w:26,h:26,fn:()=>{note=type==='gpotion'?(drinkGreater()?'YOU DRANK A GREATER POTION':'HP IS ALREADY FULL'):ITEMS[type].name}})})}};
interact=function(){if(!F.on||dialog)return base.interact();if(P.dead||F.fade)return;f2Interact()};
useVault=function(){
  if(!F.on&&!warp&&floor1BossDefeated&&nearStairs()){fade(enter);return true}
  return base.useVault()};
press=function(code){if(String(menu).startsWith('f2')&&bind.interact===code){openMenu(menu);return}base.press(code)};
respawn=function(){const was=F.on,high=inHigh()&&(P.x<-100000?window.Floor6:P.x<-70000?window.Floor5:P.x<-50000?window.Floor4:window.Floor3);leave();base.respawn();if(was){enter();if(high)high.wake();banner={s:'BACK AT CAMP',t:0,small:true,col:'#a5e27a'}}};
wipe=function(){leave();F.fade=null;base.wipe();S=blank();save2()};

/* handle used by save.js (and handy in the console) */
const spot_=(x,y)=>({x:Math.round(x),y:Math.round(y)});
window.floor2={dress:look,guard:()=>F.on?armorBonus():0,gather,nodeArt,door2:DOOR2,bossAt:BOSS_AT,eliteAt:id=>homeOf(id,ELITES[id]),STORY,BOARD_LIST,BOARD2,state:F,save:()=>S,chests:CHESTS,nodes:NODES,folk:FOLK,smith:SMITH,size:{w:MW,h:MH,x0:X0,left:XL},awake,roads:ROADS,halls:ALLH,mapX,mapY,enter,safeAt,paths:PATHS2,patrols:PATROLS,stones:STONES,sites:SITES,tablets:TABLETS,hermit:HERMIT,scholar:SCHOLAR,bump,
  /* used by side.js: open up a spot, add a safe area (design tiles), add a solid */
  clearing(x,y,r){const gone=(m,far)=>{for(let i=Math.floor((x-r)/CELL)-1;i<=Math.floor((x+r)/CELL)+1;i++)for(let j=Math.floor((y-r)/CELL)-1;j<=Math.floor((y+r)/CELL)+1;j++){const l=m.get(ck(i,j));if(l)m.set(ck(i,j),l.filter(far))}};
    gone(GP,p=>!(p.tree||p.img===RUIN||p.img===ROCK)||Math.hypot(p.x-x,p.y-y)>=r);gone(GS,s=>!['12,9','30,11','22,11'].includes(s.w+','+s.h)||Math.hypot(s.x+s.w/2-x,s.y+s.h-y)>=r)},
  addSafe(x,y,w,h,name){SAFE.push({x,y,w,h,name})},solid,
  refresh(){if(F.on)setVit(maxBonus(),true);window.Vigor?.sync()},rooms:ROOMS,walkers:WALKERS,town:TOWN,useDoor,leave,
  load(d){S={...blank(),...d};if(!Array.isArray(S.stones))S.stones=[];save2()},
  goto(x,y){if(!F.on)enter();if(x<-4500&&x>-8000&&!(x<=-6200&&window.Depths?.safe(x,y)))[x,y]=[GATE.x,GATE.y-20];place(x,y,'down');F.area=areaName()},
  canDoor:()=>F.on&&!!(exitNear()||(!roomAt(P.x)&&doorNear())),
  where:()=>({zone:areaName(),interior:roomAt(P.x)?.id||null}),
  landmarks:()=>[{...spot_(GATE.x,GATE.y-20),name:'SOUTH CAMP'},{...spot_(STONES[0].x,STONES[0].y+16),name:'MOSSBELL PLAZA'},
    {...spot_(HERMIT.x+22,HERMIT.y+14),name:"HERMIT'S CAMP"},{...spot_(RM.inn.x0+176,92),name:'AMBER HEARTH INN'},...(window.Depths?[Depths.landmark]:[])],
  /* used by depths.js, wilds.js and hearth.js */
  /* used by floor3.js */
  slain,step:foesStep,born,fill:populate,spring:id=>{const a=SITES.find(o=>o.id===id);if(a&&!F.enemies.some(e=>e.ambush===id&&!e.dead))spring(a)},
  E,BOSSES,ATK,boss:newBoss2,shoot,toThrone:()=>place(ARENA_STAIRS.x,ARENA_STAIRS.y+44,'down'),
  make:newEnemy,fade,place,chestArt,openChest,taken,enterArena,well:{x:X0+60*T,y:92*T},innkeep:INNKEEP,people:PEOPLE,busy:()=>!!(folkNear()||chestNear()||hermitNear()||scholarNear()||tabletNear()||stoneNear()||nodeNear())};
})();
