/* Floor 6, the Broken Wheel: a round floor cut like a pie. Five lands, each a small floor of its own (look, foes, camp, field boss, task),
   white ridges between them, and a sealed tower on an island in the middle that opens once all five are cleared. Same interface as floor5.js, on Floor 2's engine.
   Here: the round land, camps, bridge, travel, map, saving, the foes, the sealed tower and its opening scene. lands.js fills the five lands (field bosses, tasks, quests, secrets), heart.js is the dungeon under the tower. */
window.Floor6=(()=>{
const f2=window.floor2,X0=-110000,W=272,H=272,O='#2b1a22',CELL=8,GW=W*T/CELL,GH=H*T/CELL,STR=GW+1,C0=136,RIM=130,LAKE=22,ISLE=10,DEG=Math.PI/180;
const px=x=>X0+x*T,at=(x,y)=>({x:px(x),y:y*T}),near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r,mix=(a,b,k)=>a+(b-a)*k;
const inside=()=>f2.state.on&&P.x<-100000,outdoors=()=>inside()&&P.x>-115000,say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};
const blank=()=>({boss:false,bridge:false,open:false,lands:[],ropes:[],secrets:[],elites:[],stones:[],seen:[],map:[]});
let S=blank();
const hsh=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
function vn(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}

/* ---------- the wheel. Slices of 72 degrees, clockwise from 18; `th` is the middle of a slice ---------- */
const LANDS=[{id:'jungle',name:'THE GREENDEEP',th:54,col:'#74ab58'},{id:'marsh',name:'THE LOW MIRE',th:126,col:'#7fd8c0'},{id:'barrens',name:'THE CINDERFLATS',th:198,col:'#e8785a'},{id:'high',name:'THE GALE STEPS',th:270,col:'#c8d4e8'},{id:'dunes',name:'THE AMBER DUNES',th:342,col:'#ffd45e'}];
const slice=(x,y)=>(Math.atan2(y-C0,x-C0)/DEG-18+720)%360,landAt=(x,y)=>Math.min(4,slice(x,y)/72|0),mid=(x,y)=>Math.hypot(x-C0,y-C0);
const pol=(l,a,r)=>{const q=(LANDS[l].th+a*36)*DEG;return[C0+Math.cos(q)*r,C0+Math.sin(q)*r]},spoke=(d,r)=>[C0+Math.cos(d*DEG)*r,C0+Math.sin(d*DEG)*r];
/* crossings: how far to the side in the slice (-1 to 1), how far from the middle. P are the passes through the ridges */
const N={L:pol(0,-.3,114),H:pol(0,.12,86),jg:pol(0,.55,106),jl:pol(0,-.62,92),jc:pol(0,.5,60),jb:pol(0,-.5,64),js:pol(0,0,48),jh:pol(0,0,32),
  md:pol(1,-.55,106),mv:pol(1,.08,94),mr:pol(1,.6,106),mc:pol(1,-.5,64),ml:pol(1,.5,66),mi:pol(1,0,60),mh:pol(1,0,32),
  bk:pol(2,-.55,106),bc:pol(2,-.05,86),bg:pol(2,.52,106),bl:pol(2,-.5,62),bb:pol(2,.42,64),bh:pol(2,0,32),
  V:[100,34],z:[100,51],hc:[118,56],A:[131,36],B:[149,36],F:[168,36],yy:[176,55],ht:[110,78],hs:[139,77],hw:[158,75],hh:pol(3,0,32),
  dd:pol(4,-.55,106),dc:pol(4,0,90),dr:pol(4,.55,106),ds:pol(4,-.5,62),dk:pol(4,.45,66),dh:pol(4,0,32),
  P0:spoke(90,102),P1:spoke(162,72),P2:spoke(234,102),P3:spoke(306,86),P4:spoke(18,80)};
const EDGES=['L-H','L-jl','H-jg','H-jc','jc-js','js-jh','jl-jb','jb-js','jg-P0','jl-P4', 'md-P0','md-mv','md-mc','mv-mr','mr-ml','mv-mi','mi-mc','mi-ml','mi-mh','ml-P1', 'bl-P1','bl-bk','bk-bc','bc-bg','bg-bb','bc-bb','bb-bh','bl-bh','bg-P2',
  'z-P2','V-z','z-hc','hc-A','ht-hc','hs-A','ht-hs','hw-hs','hs-hh','ht-hh','hw-P3','B-F','F-yy', 'dd-P3','dd-dc','dc-dr','dd-ds','ds-dk','dc-dk','dr-dk','ds-dh','dk-dh','dk-P4'].map(s=>s.split('-'));
const gorgeX=y=>140+Math.sin(y*.13)*1.1,GB=47,BRIDGE={x0:134.6,x1:145.2,y0:34.7,y1:37.5},onBridge=(x,y)=>x>BRIDGE.x0&&x<BRIDGE.x1&&y>BRIDGE.y0&&y<BRIDGE.y1;
const spot_=(id,name,n,r,dry=0)=>({id,name,n,r,dry});
const PLACES=[spot_('land','ROOTSTAIR','L',8,6),spot_('log','LOGHAVEN','H',13,13),spot_('giants','THE FALLEN GIANTS','jg',11,5),spot_('lily','LILY COURT','jl',9),spot_('caps','THE CAP GARDEN','jc',9,4),spot_('roots','THE ROOTED HALL','jb',12,9),spot_('jhol','','js',7),spot_('jsh','','jh',5.5,4),
  spot_('heron','HERONPOST','mv',10.5,10.5),spot_('drowned','THE DROWNED TREES','md',10),spot_('reeds','WHISPERING REEDS','mr',10),spot_('low','THE LOW FEN','mc',10),spot_('green','THE SUNKEN GREEN','ml',12,9),spot_('mmid','','mi',7),spot_('msh','','mh',5.5,4),
  spot_('clay','CLAYREST','bc',10.5,10),spot_('kilns','THE OLD KILNS','bk',10),spot_('bones','THE BONE FIELD','bg',11),spot_('mesa','SPLIT MESA','bl',9),spot_('bowl','THE RED BOWL','bb',12),spot_('bsh','','bh',5.5),
  spot_('wind','WINDHOLD','hc',10.5,10),spot_('thorn','THE STAKED VILLAGE','V',10,10),spot_('zed','','z',5.5),spot_('gate','THE CHAIN HEAD','A',5,6),spot_('far','','B',4.6),spot_('keep','THE GREEN KEEP','F',13,13),spot_('ledge','','yy',5.5),spot_('ring','THE STANDING STONES','ht',10),spot_('shelf','THE HIGH SHELF','hs',11.5),spot_('hwt','','hw',7.5),spot_('hsh','','hh',5.5),
  spot_('palm','PALMWELL','dc',11,0),spot_('long','THE LONG DUNE','dd',10),spot_('court','THE BURIED COURT','dr',11),spot_('glass','GLASS HOLLOW','ds',9),spot_('sun','THE SUN ANVIL','dk',12),spot_('dsh','','dh',5.5)].map(p=>({...p,x:N[p.n][0],y:N[p.n][1]}));
const place=id=>PLACES.find(p=>p.id===id),by=(id,dx,dy)=>{const p=place(id);return at(p.x+dx,p.y+dy)};
/* every way bends a little. The middle of it is always dry (user's rule: nobody has to wade the whole time) */
const SEGS=EDGES.flatMap(([a,b],i)=>{const A=N[a],B_=N[b],l=Math.hypot(B_[0]-A[0],B_[1]-A[1]),nx=-(B_[1]-A[1])/l,ny=(B_[0]-A[0])/l,k=Math.max(2,Math.round(l/5)),am=Math.min(2.4,l*.09)*(i%2?1:-1),pts=[];
  for(let s=0;s<=k;s++){const u=s/k,o=Math.sin(u*Math.PI*(l>26?2:1))*am;pts.push([mix(A[0],B_[0],u)+nx*o,mix(A[1],B_[1],u)+ny*o])}
  const w=a==='V'?2.6:3.5+(i%3)*.35;return pts.slice(1).map((q,s)=>({a:pts[s][0],b:pts[s][1],p:q[0],q:q[1],w,e:i,k:s/k,pass:b[0]==='P'}))});
const along=(a,b,k)=>{const i=EDGES.findIndex(e=>e[0]===a&&e[1]===b),l=SEGS.filter(s=>s.e===i),d=k*l.length,s=l[Math.min(l.length-1,d|0)],u=Math.min(1,d-(d|0)+(d>=l.length?1:0));return[mix(s.a,s.p,u),mix(s.b,s.q,u),(s.p-s.a),(s.q-s.b)]};
const beside=(a,b,k,off)=>{const[x,y,u,v]=along(a,b,k),l=Math.hypot(u,v)||1;return[x-v/l*off,y+u/l*off]};
const segD=(x,y,a,b,p,q)=>{const vx=p-a,vy=q-b,k=clamp(((x-a)*vx+(y-b)*vy)/(vx*vx+vy*vy),0,1);return Math.hypot(a+vx*k-x,b+vy*k-y)};
/* cracks in the red ground of the third land. Where a way meets one there is a bridge of earth */
const FISS=[[[-.16,127],[-.22,108],[-.34,92],[-.27,75]],[[.2,127],[.24,108],[.17,94],[.26,78]],[[.02,66],[-.08,54],[.06,42]]].flatMap(l=>l.slice(1).map((q,i)=>[...pol(2,...l[i]),...pol(2,...q)]));
const crack=(x,y)=>{let d=99;for(const s of FISS)d=Math.min(d,segD(x,y,...s));return d+(vn(x*.6,y*.6)-.5)*1.6};
const ridge=(x,y)=>{const f=slice(x,y)%72;return mid(x,y)*Math.sin(Math.min(f,72-f)*DEG)-4.4-(vn(x*.25,y*.25)-.5)*3};      // under 0 is inside a ridge

const STAIRS=by('land',0,-5.4),FIRE_AT=by('log',0,.5),STALL=by('log',-6.4,-4.6),ANVIL=by('log',6.6,-4.8),KEEP=by('keep',0,-6),GATEV={x:px(100),y:42*T},SPIRE={x:px(C0),y:(C0+1.5)*T};
const CAMPS=['heron','clay','wind','palm'],camp=(dx,dy)=>CAMPS.map(id=>by(id,dx,dy)),FIRES=[FIRE_AT,...camp(1,1.6)],STALLS=[STALL,...camp(-5.4,-2.6)];
const STONES=[{id:'land',name:'ROOTSTAIR',...by('land',-5,-2)},{id:'log',name:'LOGHAVEN',...by('log',0,-5.6)},...[['heron','HERONPOST'],['clay','CLAYREST'],['wind','WINDHOLD'],['palm','PALMWELL']].map(([id,name])=>({id,name,...by(id,0,-4.6)})),{id:'keep',name:'THE GREEN KEEP',...by('keep',-9.4,0)}];
const awake=o=>o.id==='land'||S.stones.includes(o.id);
/* the bridge to the keep hangs on two stone weights, far from it. Their ropes run along the ways on posts: whoever follows a rope finds one */
const WEIGHTS=[{id:0,...by('ring',-5,-4)},{id:1,...by('hwt',3,-2.6)}];
const ROPES=[[['hc','A'],['ht','hc']],[['hs','A'],['hw','hs']]].map((ways,i)=>[...ways.flatMap(([a,b])=>[.8,.55,.3,.05].map(k=>{const[x,y]=beside(a,b,k,-2.5);return at(x,y)})),WEIGHTS[i]]);
const edge=(id,deg,k=2.6)=>{const p=place(id),r=p.r-k;return at(p.x+Math.cos(deg*DEG)*r,p.y+Math.sin(deg*DEG)*r/1.12)};
const CHESTS=[{id:'w1',...edge('giants',100),hidden:true,col:900,gpotion:2,ironbark:6,xp:1000},{id:'w2',...edge('caps',10),hidden:true,col:900,moonbloom:4,potion:4,xp:1000},
  {id:'w3',...edge('drowned',60),hidden:true,col:900,lampsilk:5,potion:4,xp:1000},{id:'w4',...edge('reeds',150),hidden:true,col:1000,hushsilver:5,xp:1100},
  {id:'w5',...edge('kilns',180),hidden:true,col:900,briarsteel:5,gpotion:2,xp:1000},{id:'w6',...edge('bones',250),hidden:true,col:1000,elderbark:6,xp:1100},
  {id:'w7',...by('keep',10.6,-1.6),col:1200,gpotion:3,elderbark:6,xp:1300},{id:'w8',...edge('ledge',60,1.8),hidden:true,col:1100,gpotion:3,hushsilver:7,xp:1300},
  {id:'w9',...edge('court',20),hidden:true,col:1000,mistpelt:5,gpotion:2,xp:1100},{id:'w10',...edge('glass',200),hidden:true,col:900,hushsilver:5,xp:1000}];
const KINDS=['thornleaf','moonbloom','hushsilver','elderbark','glowcap','lampsilk','ironbark','mistpelt'].filter(k=>ITEMS[k]);
const NODES=EDGES.map((e,i)=>({e,i})).filter(({e,i})=>i%2===0&&e[0]!=='V'&&e[0]!=='L'&&e[1][0]!=='P').map(({e},n)=>{const[x,y]=beside(e[0],e[1],.42,n%2?1.9:-1.9);return{type:KINDS[n%KINDS.length],...at(x,y),cd:0,f3:true}});
f2.nodes.push(...NODES);f2.chests.push(...CHESTS);

/* people: a camp in every land, and one village that lets nobody in who is not dressed as one of them */
const who=(name,id,dx,dy,cols,lines,job)=>({name,...by(id,dx,dy),sprite:f2.dress(...cols),lines,job,dir:'down',walking:false});
const PEOPLE=[who('Ysolde','log',-5.2,-3,['#6b4a35','#8f6a48','#5f8a5a','#c9a24a'],['Shoes off if you want them dry by spring. Otherwise, what can I sell you?','Five lands on this floor, and not one of them agrees with the next about anything.','The white ridges have a pass each. Follow the worn ground and you will find them.'],'shop'),
  who('Harrow','log',5,-3.4,['#2b1a22','#4a3038','#7a5236','#3f5a35'],['Damp iron is bad iron. So my fire never goes out. Not once.','These logs were lying here before the town was. We only pushed them together.','Good boots, a sharp edge, and no hurry. That is how you get old out here.'],'smith'),
  who('Old Bristow','log',-2.6,3.6,['#c9c2b8','#e8e2d8','#4f7a6a','#2f5a4a'],['There is a tower in the middle of the lake. Five windows, and each one looks at a different land.','The windows went dark when the lands went bad. I always thought that was no accident.','We were all one people once, all the way around the wheel. Then came the matter of the keep.']),
  who('Wren','log',3.4,4,['#a8593a','#d08050','#8aa85a','#5a3a26'],['I can walk the whole wall without touching the ground. Eleven logs are loose. Do not tell Harrow.','Red ground, white rock, yellow sand. I have seen all of it. From the top of a tree.','Those masks they wear up on the steps? Bark. Painted bark.']),
  who('Idony','heron',-4.2,-1,['#3a4a52','#5a7078','#4f8a80','#c9b27a'],['Mind the pools. Some of them look back.','I sell what floats. You would be surprised what floats.'],'shop'),
  who('Cobb','clay',-4.2,-1,['#5a2f22','#8a4a32','#c98a4a','#3a2430'],['The ground cracks a little wider every year. I move my stall a little, every year.','Water is dear here. Everything else is only expensive.'],'shop'),
  who('Skarn','wind',-4.2,-1,['#8a94a0','#c8d0d8','#4a5a78','#2f3a50'],['Tie down your hat. Tie down everything.','The keep across the gorge was ours to share, before the bridge went up.'],'shop'),
  who('Samira','palm',-4.2,-1,['#2b1a22','#4a3038','#e8c87a','#b5503c'],['Drink first. Then we talk about money.','Watch the sand. If a hill moves, it is not a hill.'],'shop')];
const GUARDS=[-2.8,2.8].map((d,i)=>({...who('Stakewarden','thorn',d,10.6,i?['#3a2a20','#55402e','#8a3a34','#2b2430']:['#1f2a24','#33443a','#8a3a34','#2b2430'],i?['No mask, no gate.','You smell of Loghaven smoke. Go home.']:['Halt. Only our own go in, and I know the face of every mask here.','Turn around, log dweller. There is nothing for you behind these stakes.'])}));

/* ---------- the field: one distance decides walls and picture. Over 0 is closed ---------- */
const OPEN_=[0,.55,.57,0,.6];      // marsh, barrens and dunes are wide open land with rocks in it, the other two are ways through forest and stone
const causeD=(x,y)=>{const r=mid(x,y);if(r<ISLE-1.2||r>24.6)return 99;const f=slice(x,y)%72-36;return Math.abs(r*Math.sin(f*DEG))};      // how far from the middle of the nearest of five causeways
let G=null,A=null;
function field(){const n=STR*(GH+1);G=new Float32Array(n).fill(8);A=new Float32Array(n);
  for(let j=0;j<=GH;j++){const y=j/2,row=SEGS.filter(s=>y>Math.min(s.b,s.q)-9&&y<Math.max(s.b,s.q)+9),spots=PLACES.filter(p=>Math.abs(y-p.y)<p.r+9);
    for(let i=0;i<=GW;i++){const x=i/2,o=j*STR+i,r=mid(x,y);if(r>RIM+2)continue;
      if(r<LAKE+.6){G[o]=Math.min(LAKE-r,r-ISLE);if(r<LAKE&&r>ISLE)A[o]=1;continue}
      let m=9,c=9,pass=9,dry=0;const l=landAt(x,y);
      for(const s of row){if(x<Math.min(s.a,s.p)-9||x>Math.max(s.a,s.p)+9)continue;const d=segD(x,y,s.a,s.b,s.p,s.q);m=Math.min(m,d-s.w);if(s.pass)pass=Math.min(pass,d-s.w);c=Math.min(c,d)}
      for(const p of spots){const d=Math.hypot(x-p.x,(y-p.y)*1.12);m=Math.min(m,d-p.r);if(p.dry)dry=Math.max(dry,clamp((p.dry+.6-d)*2,0,1))}
      if(OPEN_[l]){let w=(vn(x*.085+l*7,y*.085)*.7+vn(x*.21,y*.21+l)*.3-OPEN_[l])*26;if(l===2)w=Math.max(w,2.2-crack(x,y));m=Math.min(m,w)}
      m=Math.min(m,Math.abs(r-25)-2.6)+(vn(x*.36,y*.36)-.5)*1.5;m=Math.max(m,-ridge(x,y));m=Math.min(m,pass+(vn(x*.5,y*.5)-.5)*.8);m=Math.max(m,r-RIM+5,LAKE-r);
      if(l===3&&y<GB)m=Math.max(m,3.7-Math.abs(x-gorgeX(y)));
      G[o]=clamp(m,-8,8);const lim=l===1?.36:l===0?.45:9,pool=clamp((vn(x*.17+5,y*.19)*.7+vn(x*.5,y*.5+8)*.3-lim)*7,0,1),bank=clamp((c-1.35-(vn(x*.7,y*.7+3)-.5)*.7)*2.2,0,1),w=place('palm');
      const oasis=clamp((2.5-Math.hypot(x-w.x-4.6,(y-w.y-3.6)*1.3))*2,0,1);A[o]=Math.max(pool*bank*(1-dry),clamp((LAKE+1.1-r)*1.6,0,1),oasis)}}}
function read(M,x,y){const a=clamp((x-X0)/CELL,0,GW-.01),b=clamp(y/CELL,0,GH-.01),i=a|0,j=b|0,u=a-i,v=b-j,o=j*STR+i;return mix(mix(M[o],M[o+1],u),mix(M[o+STR],M[o+STR+1],u),v)}
const lent=k=>!!window.Together?.lent?.(k),isDown=()=>S.bridge||lent('bridge'),isOpen=()=>S.open||lent('open');      // lent: a friend here has opened it
const tx_=x=>(x-X0)/T,onCause=(x,y)=>causeD(x,y)<1.7,shut=(x,y)=>{const a=tx_(x),b=y/T;if(onBridge(a,b)&&isDown())return false;if(isOpen()&&onCause(a,b))return false;return read(G,x,y)>0},wet=(x,y)=>{const a=tx_(x),b=y/T;return read(A,x,y)>.5&&!onBridge(a,b)&&!(isOpen()&&onCause(a,b))};
/* 0 the land's own wall, 1 lake, 2 a gorge or crack, 3 white rock, 4 beyond the edge of the floor */
const kind=(x,y)=>{const r=mid(x,y);if(r<LAKE+.4)return 1;if(r>RIM+.6)return 4;if(ridge(x,y)<.5||r>RIM-5.4+vn(x*.3,y*.3)*2)return 3;const l=landAt(x,y);if(l===3&&y<GB&&Math.abs(x-gorgeX(y))<3.75)return 2;if(l===2&&crack(x,y)<2.6)return 2;return 0};

const GRID=128,GP=new Map(),GS=new Map(),key=(i,j)=>i*1000+j;
const used_=()=>window.Lands?.used||[];
function solid(x,y,w,h){const s={x,y,w,h};for(let i=Math.floor((x-16)/GRID);i<=Math.floor((x+w+16)/GRID);i++)for(let j=Math.floor((y-16)/GRID);j<=Math.floor((y+h+16)/GRID);j++){const k=key(i,j);GS.has(k)?GS.get(k).push(s):GS.set(k,[s])}}
function prop(img,x,y,bw=0,bh=0,o){x=Math.round(x);y=Math.round(y);const p={img,x,y,...o},k=key(Math.floor(x/GRID),Math.floor(y/GRID));GP.has(k)?GP.get(k).push(p):GP.set(k,[p]);if(bw)solid(x-bw/2,y-bh,bw,bh);return p}
function blocked_(x,y,r){if(!G)build();
  for(const a of[x-r,x,x+r])for(const b of[y-r*.6,y,y+r*.5])if(shut(a,b))return true;
  const l=GS.get(key(Math.floor(x/GRID),Math.floor(y/GRID)));return!!l&&l.some(s=>x+r>s.x&&x-r<s.x+s.w&&y+r*.6>s.y&&y-r*.6<s.y+s.h)}
function sees(e){const n=Math.ceil(Math.hypot(P.x-e.x,P.y-e.y)/10);for(let i=1;i<n;i++)if(shut(mix(e.x,P.x,i/n),mix(e.y,P.y,i/n)))return false;return true}


/* ---------- pictures ---------- */
const LEAF=['#16382c','#1f4d36','#2f6a40','#48884a','#74ab58','#a4cc72'],BARK=['#33231d','#4a3428','#654836','#80604a','#a07e60'],STONE=['#5d6a5e','#78867a','#94a191','#b4beab','#d3d8c4'];
let ART=null;
/* a jungle giant: a wide foot with roots like walls, and a crown in layers */
function giant(v){const w=124,h=146,m=62,[c,x]=mk(w,h);for(let y=54;y<h;y++){const f=Math.max(0,y-118),a=9+f*.34+Math.sin(y*.07+v)*1.5;R(x,O,m-a-1,y,a*2+2,1);R(x,BARK[2],m-a,y,a*2,1);R(x,BARK[4],m-a,y,2,1);R(x,BARK[3],m-a+2,y,4,1);R(x,BARK[1],m+a-5,y,5,1);if(y%7===v)R(x,BARK[1],m-3,y,4,2)}
  for(const s of[-1,1])for(let y=0;y<20;y++){const a=m+s*(12+y*.7);R(x,O,a-3,126+y,7,1);R(x,BARK[s<0?3:1],a-2,126+y,5,1)}
  for(let i=0;i<5;i++){const a=m-9+i*5;for(let y=0;y<20+hsh(i,v)*22;y++)R(x,LEAF[y%6<2?3:2],a+Math.sin(y*.3+i),62+y,1,1)}
  for(let k=0;k<4;k++)for(let i=0;i<13;i++){const a=i/13*TAU+v,r=.42+hsh(i,k+v*9)*.58,X=m+Math.cos(a)*(44-k*5)*r,Y=40+Math.sin(a)*25*r-k*5;if(!k)disc(x,O,X,Y+2,17,12);disc(x,LEAF[k+(i%3===0?1:0)],X,Y,15-k*2,10-k)}
  for(let i=0;i<70;i++){const a=hsh(i,v+3)*TAU,r=Math.sqrt(hsh(i,v+7)),X=m+Math.cos(a)*48*r,Y=34+Math.sin(a)*26*r;R(x,LEAF[Y<30?5:3],X,Y,3,1);R(x,LEAF[1],X+1,Y+2,2,1)}return c}
/* a fallen giant, lying on its side */
function trunk(v){const w=132,h=46,[c,x]=mk(w,h);R(x,O,8,8,w-14,34);for(let y=0;y<32;y++){const k=y<4?4:y<11?3:y<23?2:1;R(x,BARK[k],9,9+y,w-16,1)}for(let i=0;i<34;i++){const a=14+hsh(i,v)*(w-34),b=12+hsh(i,v+5)*25;R(x,BARK[b>28?0:1],a,b,6+hsh(i,2)*12,1)}
  for(let i=0;i<24;i++){const a=22+i*4.2;disc(x,LEAF[2+(i%3)],a,10+hsh(i,v+1)*4,4,3)}disc(x,O,10,25,9,18);disc(x,BARK[3],10,25,8,16);disc(x,BARK[4],10,25,6,12);disc(x,BARK[2],10,25,4,8);disc(x,O,10,25,2,5);
  for(const[a,b]of[[70,34],[78,37],[96,33]]){R(x,'#f2e2c0',a,b,2,4);disc(x,'#d9793f',a+1,b-1,3,1)}return c}
function logs(v){const[c,x]=mk(22,34);for(const[a,b]of[[5,27],[16,27],[10,18],[5,9],[16,9]]){disc(x,O,a,b,6,6);disc(x,BARK[2],a,b,5,5);disc(x,BARK[4],a,b,3,3);disc(x,BARK[2],a,b,1,1)}R(x,LEAF[3],v?2:12,3,8,2);R(x,LEAF[2],v?4:13,5,5,1);return c}
function stake(v){const[c,x]=mk(14,38);for(const a of[1,7]){const t=v&&a===7?5:0;R(x,O,a-1,7+t,7,31-t);R(x,BARK[1],a,8+t,5,29-t);R(x,BARK[3],a,8+t,1,29-t);R(x,O,a+1,1+t,3,7);R(x,'#c9bfa6',a+2,2+t,1,6)}R(x,'#8a3a34',0,20,14,3);return c}
function gate(){const[c,x]=mk(74,58);for(const a of[0,64]){R(x,O,a,2,10,56);R(x,BARK[2],a+1,3,8,54);R(x,BARK[4],a+1,3,2,54)}R(x,O,0,6,74,9);R(x,BARK[1],1,7,72,7);for(let i=0;i<9;i++){R(x,O,10+i*6,16,6,42);R(x,BARK[i%2?1:2],11+i*6,17,5,40)}R(x,O,10,30,54,4);R(x,'#8a3a34',10,31,54,2);
  disc(x,O,37,13,10,12);disc(x,'#c9bfa6',37,13,9,11);R(x,'#8a3a34',31,6,3,12);R(x,'#8a3a34',41,6,3,12);R(x,O,31,11,4,3);R(x,O,40,11,4,3);R(x,O,34,20,7,1);return c}
const HUTS=[["#5a6a34","#74843f","#94a04e"],["#5a6a34","#74843f","#94a04e"],["#4a3a34","#5f4a40","#77604e"],["#3f5a58","#52726c","#6f918a"],["#7a3a2a","#9a4e36","#bd6a48"],["#5a6478","#77839a","#98a5ba"],["#b5503c","#cf6a4c","#e89a6a"]];
function hut(v){const w=74,h=70,[c,x]=mk(w,h);R(x,O,9,32,56,37);for(let i=0;i<9;i++){R(x,BARK[v===2?1:2],10+i*6,33,6,35);R(x,BARK[v===2?2:3],10+i*6,33,1,35)}for(let y=0;y<34;y++){const a=6+y*.95;R(x,O,w/2-a-1,3+y,a*2+2,1);R(x,HUTS[v][(y+(y>>2))%3],w/2-a,3+y,a*2,1)}
  R(x,O,30,46,15,23);R(x,'#33231d',31,47,13,22);for(const a of[15,51]){R(x,O,a,45,9,9);R(x,v===2?'#d9793f':'#ffd98a',a+1,46,7,7);R(x,O,a+4,46,1,7)}return c}
function stall(){const[c,x]=mk(56,48);for(const i of[4,48]){R(x,O,i,12,5,34);R(x,BARK[2],i+1,13,3,32)}R(x,O,2,30,52,17);R(x,BARK[3],3,31,50,15);R(x,BARK[4],3,31,50,3);for(let i=0;i<7;i++){R(x,O,i*8,6,8,11);R(x,i%2?'#e8e0c4':'#5f8a5a',i*8,7,8,9)}for(const[a,k]of[[8,'#d9793f'],[18,'#7fe3f0'],[29,'#a5e27a'],[40,'#f2a6b8']]){disc(x,O,a+3,28,4,4);disc(x,k,a+3,28,3,3)}return c}
function anvil(){const[c,x]=mk(44,34);R(x,O,3,18,18,16);R(x,BARK[2],4,19,16,14);R(x,O,0,8,26,11);R(x,'#8c8a94',1,9,24,6);R(x,'#c3beba',1,9,24,2);R(x,O,28,10,16,24);R(x,'#6e6d85',29,11,14,22);R(x,'#ff7a3a',31,20,10,8);R(x,'#ffd45e',33,23,6,4);return c}
function bush(v){const[c,x]=mk(32,24);for(let k=0;k<3;k++)for(let i=0;i<7;i++)disc(x,k?LEAF[k+1]:O,6+i*3.4,17-hsh(i,v+k)*9-k*2,6-k,5-k);if(v===1)for(let i=0;i<4;i++)R(x,'#f2a6b8',7+i*5,8+i%2*4,2,2);return c}
function reeds(v){const[c,x]=mk(20,32);for(let i=0;i<8;i++){const a=2+i*2,h=15+hsh(i,v)*14;for(let y=0;y<h;y++)R(x,LEAF[i%2?3:4],a+Math.sin(y*.12+i)*1.5,31-y,1,1);if(i%3===v)R(x,'#7a4a2c',a+Math.sin(h*.12+i)*1.5-1,31-h,2,6)}return c}
function fern(v){const[c,x]=mk(26,16);for(let i=0;i<9;i++){const a=(i-4)*.36;for(let r=0;r<13-Math.abs(i-4);r++)R(x,LEAF[r>7?5:r>3?3:2],13+Math.sin(a)*r,14-Math.cos(a)*r+r*r*.05,2,1)}return c}
function pads(v){const[c,x]=mk(30,13);for(const[a,b,r]of[[8,7,7],[20,4,5],[23,10,4]]){disc(x,'#17443c',a,b+1,r,r*.5|0);disc(x,LEAF[4],a,b,r,r*.5|0);R(x,LEAF[2],a,b,r,1)}if(v){disc(x,'#f2a6b8',9,5,3,2);R(x,'#fff',9,4,2,1)}return c}
function caps(v){const h=v?58:38,[c,x]=mk(44,h);R(x,O,17,14,10,h-14);R(x,'#d8c8a6',18,14,8,h-15);R(x,'#f2e8cc',18,14,3,h-15);for(let y=0;y<14;y++){const a=Math.sqrt(1-((13-y)/14)**2)*20;R(x,O,22-a-1,3+y,a*2+2,2);R(x,v?'#5f7ec2':'#c25a48',22-a,3+y,a*2,1)}R(x,v?'#3f5a96':'#8a3a34',3,16,38,2);for(const[a,b]of[[14,7],[25,5],[31,11],[9,12]])disc(x,'#f6efe0',a,b,2,1);return c}
function snag(v){const[c,x]=mk(50,78);for(let y=20;y<78;y++){const a=4+Math.max(0,y-62)*.5;R(x,O,24-a+Math.sin(y*.08+v)*3,y,a*2+2,1);R(x,'#6d6a60',25-a+Math.sin(y*.08+v)*3,y,a*2,1);R(x,'#8f8b7c',25-a+Math.sin(y*.08+v)*3,y,2,1)}for(const[y,s,l]of[[24,1,18],[32,-1,20],[44,1,13]])for(let i=0;i<l;i++){R(x,O,25+s*i,y-i*.7,3,4);R(x,'#7f7b6e',25+s*i,y+1-i*.7,2,2)}return c}
function post(){const[c,x]=mk(8,30);R(x,O,1,0,6,30);R(x,BARK[3],2,1,4,28);R(x,BARK[4],2,1,1,28);R(x,'#d8c08a',1,4,6,3);return c}
function weight(down){const[c,x]=mk(44,66);for(const a of[2,36]){R(x,O,a,0,7,66);R(x,BARK[2],a+1,1,5,64);R(x,BARK[4],a+1,1,1,64)}R(x,O,0,2,44,8);R(x,BARK[3],1,3,42,6);const y=down?38:16;R(x,'#d8c08a',21,9,2,y-8);R(x,O,10,y,24,24);R(x,STONE[1],11,y+1,22,22);R(x,STONE[3],11,y+1,22,3);R(x,STONE[0],15,y+10,14,2);return c}
/* the keep: a castle the jungle has taken back */
function keep(){const w=260,h=150,[c,x]=mk(w,h),B_=(a,b,p,q)=>{R(x,O,a-1,b-1,p+2,q+2);for(let y=0;y<q;y+=8)for(let i=(y%16?-7:0);i<p;i+=14){const u=Math.max(0,i),e=Math.min(p,i+13);if(e>u)R(x,STONE[1+(hsh(i+a,y+b)*2.6|0)],a+u,b+y,e-u,Math.min(7,q-y))}R(x,STONE[4],a,b,p,2)};
  B_(20,62,220,86);for(let i=0;i<11;i++)B_(22+i*20,52,12,10);for(const a of[2,214]){B_(a,24,44,124);for(let i=0;i<3;i++)B_(a+i*16,14,11,10);R(x,O,a+18,52,8,18);R(x,'#ffd98a',a+20,54,4,14)}B_(98,28,64,120);for(let i=0;i<4;i++)B_(98+i*17,18,12,10);
  R(x,O,112,84,36,64);R(x,'#2a1c1a',114,88,32,60);for(let i=0;i<5;i++)R(x,'#5a4a3a',116+i*6,88,3,60);R(x,'#5a4a3a',114,104,32,3);R(x,'#5a4a3a',114,126,32,3);
  for(let i=0;i<26;i++){const a=6+hsh(i,4)*w*.95,b=16+hsh(i,9)*60,l=16+hsh(i,2)*46;if(a>108&&a<152)continue;for(let y=0;y<l&&b+y<h-3;y++)R(x,LEAF[y%5<2?3:2],a+Math.sin(y*.2+i)*2,b+y,2,1);disc(x,LEAF[3],a,b,5,3)}return c}
/* what the other four lands are made of. t: how many shades down from the top a boulder starts */
const ROCK={red:['#4a1f1c','#7a3a2a','#a4553a','#c97a50','#e8a878'],grey:['#3a4252','#5a6478','#7f8a9c','#a9b2bf','#d8dee6'],tan:['#7a5230','#a87a42','#cfa055','#e8c47a','#f8e2a8']};
function boulder(c,v){const w=[40,28,52][v],h=[30,22,38][v],[a,x]=mk(w,h);const m=w/2;disc(x,O,m,h*.6,m-1,h*.38|0);disc(x,O,m*.9,h*.42,m*.7|0,h*.38|0);disc(x,c[1],m,h*.6,m-2,h*.36|0);disc(x,c[2],m*.9,h*.46,m*.72|0,h*.36|0);disc(x,c[3],m*.8,h*.34,m*.5|0,h*.22|0);disc(x,c[4],m*.7,h*.24,m*.28|0,h*.09|0);
  for(let i=0;i<5;i++)R(x,c[1],m*.5+hsh(i,v)*m,h*.35+hsh(v,i+4)*h*.35,3+hsh(i,2)*6,1);return a}
/* a pine the wind has bent for a hundred years */
function pine(v){const w=60,h=96,[c,x]=mk(w,h),L=['#1c3038','#28464a','#386058','#4f7c68','#7fa684'];for(let y=30;y<h;y++){const a=30+(h-y)*.08-2;R(x,O,a-3,y,7,1);R(x,'#4a3a38',a-2,y,5,1);R(x,'#7a6458',a-2,y,1,1)}
  for(let k=0;k<5;k++){const y=70-k*14,q=25-k*4;for(let i=0;i<15;i++){const b=q*(i/15);R(x,O,32+k*1.5-b-1,y-15+i,b*2.3+3,2)}for(let i=0;i<14;i++){const b=q*(i/15);R(x,L[i>10?1:i%4===v?3:2],32+k*1.5-b,y-15+i,b*2.3+1,1);R(x,L[i>9?3:4],32+k*1.5-b,y-15+i,Math.max(1,b*.5),1)}}return c}
function cactus(v){const[c,x]=mk(34,46),B_=(a,b,w,h)=>{R(x,O,a-1,b-1,w+2,h+2);R(x,'#3f7048',a,b,w,h);R(x,'#6a9c5a',a,b,2,h);R(x,'#2c5238',a+w-2,b,2,h);for(let y=2;y<h;y+=4)R(x,'#e8e8b8',a+w/2,b+y,1,1)};B_(13,4,8,41);B_(3,v?14:20,5,12);B_(3,v?24:30,12,5);if(v){B_(26,10,5,14);B_(20,20,11,5)}R(x,'#e86a8a',14,2,5,3);R(x,'#ffd0dc',15,2,2,1);return c}
function palm(v){const w=78,h=92,[c,x]=mk(w,h);for(let y=22;y<h;y++){const a=38+Math.sin((h-y)*.026+v)*8;R(x,O,a-4,y,8,1);R(x,y%6<2?'#7a5a38':'#a07c4e',a-3,y,6,1);R(x,'#c9a56e',a-3,y,1,1)}const X=38+Math.sin(70*.026+v)*8;
  for(let k=0;k<2;k++)for(let i=0;i<8;i++){const a=i/8*TAU+.2;for(let r=0;r<30;r++){const p=X+Math.cos(a)*r*1.05,q=20+Math.sin(a)*r*.5+r*r*.018-3;if(k)R(x,r%4===0?'#3c6a3a':i%2?'#5f9648':'#7db45a',p-1,q-1,3,3);else R(x,O,p-2,q-2,5,5)}}for(const[a,b]of[[-3,3],[3,4],[0,6]]){disc(x,O,X+a,20+b,3,3);disc(x,'#a8642f',X+a,20+b,2,2)}return c}
function bones(v){const[c,x]=mk(54,30);for(let i=0;i<6;i++)for(let y=0;y<18;y++){const a=6+i*7+Math.sin(y*.16)*6;R(x,O,a-1,28-y,4,1);R(x,y>13?'#fff6e0':'#e0d4b8',a,28-y,2,1)}R(x,O,4,25,44,4);R(x,'#d0c2a2',5,26,42,2);if(v){disc(x,O,47,22,7,6);disc(x,'#efe4c8',47,22,6,5);R(x,O,46,21,3,3);R(x,O,51,21,2,2)}return c}
function standing(v){const h=[62,48,70][v],[c,x]=mk(26,h);for(let y=0;y<h;y++){const a=9-Math.max(0,4-y)*1.6+Math.sin(y*.1+v)*1;R(x,O,13-a-1,y,a*2+2,1);R(x,ROCK.grey[2],13-a,y,a*2,1);R(x,ROCK.grey[3],13-a,y,3,1);R(x,ROCK.grey[1],13+a-4,y,4,1)}for(let i=0;i<4;i++)R(x,ROCK.grey[1],8,14+i*7,7,1);R(x,'#7fa684',4,h-8,14,4);return c}
function column(v){const h=v?66:36,[c,x]=mk(28,h);R(x,O,4,0,20,h);for(let y=1;y<h;y++){R(x,ROCK.tan[2],5,y,18,1);R(x,ROCK.tan[4],5,y,3,1);R(x,ROCK.tan[1],19,y,4,1)}for(let i=0;i<3;i++)R(x,ROCK.tan[1],9+i*4,4,1,h-10);R(x,O,1,h-8,26,8);R(x,ROCK.tan[3],2,h-7,24,6);if(v){R(x,O,0,0,28,9);R(x,ROCK.tan[4],1,1,26,7);R(x,ROCK.tan[2],1,6,26,2)}else R(x,ROCK.tan[1],8,1,11,3);return c}
/* the sealed tower: five sides, one round window for each land, a door with five locks */
function spire(open){const w=150,h=230,m=75,[c,x]=mk(w,h),K=['#2c2f4a','#454a6c','#646b92','#8f97ba','#c4cae0'];
  const wall=(a,b,p,q)=>{R(x,O,a-1,b-1,p+2,q+2);for(let y=0;y<q;y+=9)for(let i=(y%18?-8:0);i<p;i+=16){const u=Math.max(0,i),e=Math.min(p,i+15);if(e>u){R(x,K[1+(hsh(i+a,y+b)*2|0)],a+u,b+y,e-u,Math.min(8,q-y));R(x,K[3],a+u,b+y,e-u,1)}}R(x,K[4],a,b,3,q);R(x,K[0],a+p-8,b,8,q)};
  wall(20,150,110,78);wall(33,62,84,96);for(const[a,b,p]of[[14,144,122],[28,56,94]]){R(x,O,a,b,p,9);R(x,K[3],a+1,b+1,p-2,7);R(x,K[4],a+1,b+1,p-2,2);for(let i=0;i<p/12-1;i++)R(x,K[1],a+5+i*12,b+4,6,3)}
  for(let y=0;y<54;y++){const a=y*.8;R(x,O,m-a-1,4+y,a*2+2,1);R(x,K[(y%7<2)?1:2],m-a,4+y,a*2,1);R(x,K[4],m-a,4+y,Math.max(1,a*.2),1);R(x,K[0],m+a*.7,4+y,a*.3,1)}R(x,O,m-2,0,5,8);R(x,'#ffd45e',m-1,1,3,6);
  R(x,O,m-25,162,50,66);disc(x,O,m,163,25,17);disc(x,K[4],m,163,23,15);R(x,K[4],m-23,163,46,65);disc(x,open?'#141022':'#5a4a3a',m,164,19,13);R(x,open?'#141022':'#5a4a3a',m-19,164,38,64);
  if(open){for(let i=0;i<9;i++){R(x,i%2?'#3a3660':'#2a2648',m-19+i,226-i*5,38-i*2,5)}}else{for(let i=0;i<6;i++)R(x,'#3a2f28',m-18+i*7,156,1,72);for(const y of[176,204])R(x,'#2b2430',m-19,y,38,5);disc(x,O,m,190,12,12);disc(x,'#8c8a94',m,190,10,10);disc(x,'#4a4658',m,190,7,7)}
  for(const[a,b]of WINDOWS){disc(x,O,a,b,9,9);disc(x,K[4],a,b,8,8);disc(x,'#1a1a2c',a,b,6,6)}return c}
const WINDOWS=[[75,78],[51,100],[99,100],[51,130],[99,130]];
function paintArt(){const v3=f=>[0,1,2].map(f),v2=f=>[0,1].map(f);ART={giant:v3(giant),trunk:v2(trunk),logs:v2(logs),stake:v2(stake),gate:gate(),hut:[0,1,2,3,4,5,6].map(hut),stall:stall(),anvil:anvil(),bush:v3(bush),reeds:v2(reeds),fern:v2(fern),pads:v2(pads),caps:v2(caps),snag:v2(snag),post:post(),weight:[weight(false),weight(true)],keep:keep(),
  red:v3(v=>boulder(ROCK.red,v)),grey:v3(v=>boulder(ROCK.grey,v)),tan:v3(v=>boulder(ROCK.tan,v)),pine:v2(pine),cactus:v2(cactus),palm:v2(palm),bones:v2(bones),standing:v3(standing),column:v2(column),spire:[spire(false),spire(true)]}}

let MAPC=null,full=null;
function build(){field();paintArt();
  /* Loghaven's wall of fallen logs, open where the ways come in, and the stakes around the other village */
  const cuts=(p,R_)=>SEGS.filter(s=>Math.hypot(s.a-p.x,s.b-p.y)<R_+7).flatMap(s=>[0,.25,.5,.75,1].map(u=>[mix(s.a,s.p,u),mix(s.b,s.q,u)])).filter(o=>Math.abs(Math.hypot(o[0]-p.x,(o[1]-p.y)/.88)-R_)<1.4);
  const ring=(p,R_,im,w,bh,open)=>{const n=Math.round(TAU*R_*T*.95/w);for(let i=0;i<n;i++){const a=i/n*TAU,x=p.x+Math.cos(a)*R_,y=p.y+Math.sin(a)*R_*.88;if(open.some(o=>Math.hypot(o[0]-x,o[1]-y)<2.7))continue;prop(im[i%2],px(x),y*T,w+2,bh)}};
  const LOG=place('log'),TH=place('thorn');ring(LOG,11,ART.logs,18,13,cuts(LOG,11));ring(TH,8.6,ART.stake,13,12,[[TH.x,TH.y+7.6]]);prop(ART.gate,GATEV.x,GATEV.y,74,12);
  for(const[id,x,y,v]of[['log',-7.4,-7.4,0],['log',7.4,-7.6,1],['log',-6.6,7,1],['log',6.8,7.2,0],['thorn',-4,-2.4,2],['thorn',4.4,-2.6,2],['thorn',-4.4,4,2],['heron',5.6,-3.6,3],['heron',5,5.6,3],['clay',5.6,-3.6,4],['clay',-5.4,5.8,4],['wind',5.6,-3.6,5],['wind',-5.4,5.8,5],['palm',5.6,-4.4,6],['palm',-5.6,5.8,6]]){const o=by(id,x,y);prop(ART.hut[v],o.x,o.y,56,24)}
  for(const o of STALLS)prop(ART.stall,o.x,o.y,52,14);prop(ART.anvil,ANVIL.x,ANVIL.y,42,10);for(const o of FIRES)solid(o.x-7,o.y-6,14,8);prop(ART.keep,KEEP.x,KEEP.y,256,34);for(const o of STONES)solid(o.x-8,o.y-7,16,7);for(const o of WEIGHTS)solid(o.x-20,o.y-9,40,9);solid(SPIRE.x-60,SPIRE.y-38,120,38);window.Lands?.solids(solid);
  const show=[GATEV,KEEP,SPIRE,...STALLS,ANVIL,STAIRS,...FIRES,...WEIGHTS,...STONES,...PEOPLE,...GUARDS,at(135,37.5),at(140,37.5),at(145,37.5)],crown=(x,y)=>show.some(o=>Math.abs(o.x-x)<(o===KEEP?130:66)&&y>o.y&&y-o.y<140);      // no crown hangs in front of these
  const homes=['log','thorn',...CAMPS].map(place),elites=Object.values(ELITES).map(o=>o.at),used=[...STONES,...CHESTS,...NODES,...PEOPLE,...GUARDS,...WEIGHTS,STAIRS,...FIRES,...STALLS,ANVIL,...elites,...used_()],lairs=Object.values(window.Lands?.lairs||{}),clear=(x,y,r)=>!used.some(o=>Math.hypot(o.x-x,o.y-y)<r)&&!lairs.some(o=>Math.hypot(o.x-x,(o.y-y)*1.12)<o.r*T*.84)&&homes.every(p=>Math.hypot(tx_(x)-p.x,y/T-p.y)>p.r+1)&&!onBridge(tx_(x),y/T);
  const set=(img,x,y,w,h,r=26)=>{const X=px(x),Y=y*T;if(clear(X,Y,r)&&!shut(X,Y)&&[-w/2,0,w/2].every(d=>dryRoad(x+d/T,y-.3)>1.7))prop(img,X,Y,w,h)},round=(id,n,r,fn)=>{const p=place(id);for(let i=0;i<n;i++){const a=(i+.5)/n*TAU+hsh(i,7)*.3;fn(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.86,i)}};
  /* what makes a place that place */
  round('giants',5,8.4,(x,y,i)=>set(ART.trunk[i&1],x,y,122,20,60));round('lily',4,7.6,(x,y,i)=>set(ART.trunk[i&1],x,y,122,20,60));round('caps',8,6.6,(x,y,i)=>set(ART.caps[i%3?1:0],x,y,10,6));round('roots',6,11,(x,y,i)=>set(ART.giant[i%3],x,y,24,9));
  round('drowned',11,6.6,(x,y,i)=>set(ART.snag[i&1],x,y,10,6));round('drowned',5,3.4,(x,y,i)=>set(ART.snag[i&1],x,y,10,6));round('green',9,10.6,(x,y,i)=>set(ART.snag[i&1],x,y,10,6));round('low',4,8,(x,y,i)=>set(ART.trunk[i&1],x,y,122,20,60));
  round('bones',7,7.4,(x,y,i)=>set(ART.bones[i&1],x,y,46,6));round('kilns',5,7.6,(x,y,i)=>set(ART.red[2],x,y,46,16));round('bowl',10,10.6,(x,y,i)=>set(ART.red[i%3],x,y,34,12));
  round('ring',9,7.6,(x,y,i)=>set(ART.standing[i%3],x,y,20,8));round('shelf',7,10.4,(x,y,i)=>set(ART.standing[i%3],x,y,20,8));
  round('court',10,7.8,(x,y,i)=>set(ART.column[i%3?1:0],x,y,24,9));round('sun',10,10.6,(x,y,i)=>set(ART.column[i%2],x,y,24,9));round('palm',3,9.4,(x,y,i)=>0);{const p=place('palm');for(const[a,b]of[[8.4,1.2],[7.6,6.4],[1.6,6.6]])prop(ART.palm[a>8?1:0],px(p.x+a),(p.y+b)*T,10,6)}
  const flat=(im,x,y)=>prop(im,x,y,0,0,{flat:1});
  for(let j=0;j<H;j+=2)for(let i=0;i<W;i+=2){const tx=i+hsh(i,j+7)*2,ty=j+hsh(i+7,j)*2,r=mid(tx,ty);if(r<LAKE+1||r>RIM-1)continue;const x=px(tx),y=ty*T,e=read(G,x,y),k=hsh(i+3,j+11),q=kind(tx,ty),a=read(A,x,y),l=landAt(tx,ty);
    if(e>1.1&&e<6&&q===0&&!crown(x,y)){                                              // on the walls
      if(l===0)k<.17?prop(ART.giant[k*17|0],x,y):k<.6&&prop(ART.bush[k*30%3|0],x,y);
      else if(l===1)k<.32?prop(ART.bush[k*30%3|0],x,y):k<.4?prop(ART.snag[j>>1&1],x,y):k<.44?prop(ART.caps[1],x,y):k<.7&&prop(ART.reeds[k<.6?0:1],x,y);
      else if(l===2)k<.13?prop(ART.red[k*23|0],x,y):k<.17&&prop(ART.cactus[0],x,y);else if(l===3)k<.3?prop(ART.pine[j>>1&1],x,y):k<.38&&prop(ART.grey[k*37%3|0],x,y);else k<.1?prop(ART.tan[k*29|0],x,y):k<.13&&prop(ART.palm[j>>1&1],x,y)}
    else if(e<-.5&&q===0&&clear(x,y,26)){const off=dryRoad(tx,ty),free=e<-1.6&&off>2.6&&!crown(x,y)&&Math.hypot(tx-N.F[0],ty-N.F[1])>13;
      if(a>.6){if(k<.28)prop(ART.reeds[k<.14?0:1],x,y);else if(k<.4)flat(ART.pads[k<.34?0:1],x,y)}
      else if(l===0){if(a<.1&&k<.22&&off>1.2)prop(ART.fern[k<.11?0:1],x,y);else if(k>.955&&free)prop(ART.giant[j%3],x,y,24,9)}
      else if(l===1){if(k<.1)prop(ART.fern[0],x,y);else if(k<.17)prop(ART.reeds[1],x,y);else if(k>.965&&free)prop(ART.snag[j>>1&1],x,y,10,6)}
      else if(l===2){if(k>.965&&free)prop(ART.red[k*99%3|0],x,y,26,10);else if(k>.95&&free)prop(ART.cactus[j>>1&1],x,y,10,6);else if(k<.012)flat(ART.bones[0],x,y)}
      else if(l===3){if(k>.96&&free)prop(ART.pine[j>>1&1],x,y,12,7);else if(k>.94&&free)prop(ART.grey[1],x,y,22,9)}
      else if(k>.972&&free)prop(ART.cactus[j>>1&1],x,y,10,6);else if(k>.955&&free)prop(ART.tan[k*99%3|0],x,y,26,10)}}
  mapArt()}
const dryRoad=(x,y)=>{let m=99;for(const s of SEGS)if(Math.abs(s.a-x)<12&&Math.abs(s.b-y)<12)m=Math.min(m,segD(x,y,s.a,s.b,s.p,s.q));return m};

/* ---------- ground: painted in 128 px pieces when they first come into view, one ahead per frame, then kept ---------- */
const TILE=128,GROUND=new Map(),FACE=48,PAL={};
for(const[k,l]of Object.entries({leaf:LEAF,bark:BARK,mud:['#4a3a2c','#5c4a36','#6e5a40','#82704e'],moss:['#3f6636','#527c3f','#6a964c','#86ad5c'],mire:['#24483f','#2f5a4c','#3d6e5a','#55886c'],lake:['#1d4654','#255564','#326876','#4b8590'],rock:['#8a8c8e','#adb0b0','#cccdc8','#e4e4dc','#fbfaf2'],pit:['#0e1416','#141d1f','#1c2829'],flag:['#6a6f60','#858a78','#9ba08c'],foam:['#a9cdbc'],
  bog:['#4c5a40','#5f7050','#788a60','#94a474'],silt:['#3a3a34','#4a4a40','#5c5c4c','#706e58'],sedge:['#26392f','#34503c','#46684a','#60835a','#839f6a','#a8bd84'],
  clay:['#8a4232','#a8553c','#c06c4a','#d48860'],mesa:['#5a2620','#7c382a','#9c4c36','#ba6646','#d68a60','#eeb088'],
  turf:['#66786a','#7c9078','#94a888','#aebf9c'],slab:['#6e7886','#848e9a','#9ca5ae','#b6bdc2'],slate:['#343c4c','#48526a','#626e84','#808ca0','#a4aebe','#ccd4de'],
  sand:['#c89a50','#dcb064','#ecc67c','#f8dc9c'],stone:['#8a5e34','#a87842','#c49254','#dcae6c','#f0cc8c','#fce6b4'],
  sky:['#8fb4d0','#a8c8de','#c4dcea','#e2eff6'],isle:['#5c6488','#747ca0','#9098b8'],lawn:['#4a7058','#5f8a68']}))PAL[k]=l.map(s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)));
/* per land: open ground (two kinds and how much of the first), the top of a wall, its face, what lies between shallow and dry */
const COAT=[['moss','mud',.46,'leaf','bark','mud'],['bog','silt',.42,'sedge','silt','silt'],['clay','clay',.5,'mesa','mesa','clay'],['turf','slab',.5,'slate','slate','slab'],['sand','sand',.5,'stone','stone','sand']];
const begin=(i,j)=>{const[c,x]=mk(TILE,TILE);return{i,j,c,x,im:x.createImageData(TILE,TILE),b:0}};
/* paints some rows of a piece. True once it is finished */
function paint(job,rows){const{i:ci,j:cj,c,x,im}=job,Q=im.data,to=Math.min(TILE,job.b+rows),ox=X0+ci*TILE,oy=cj*TILE,cl=(X,Y)=>read(G,X,Y)>0,K=place('keep');
  for(let b=job.b;b<to;b++)for(let a=0;a<TILE;a++){const X=ox+a,Y=oy+b,tx=tx_(X),ty=Y/T,r=mid(tx,ty),gr=hsh(X>>1,Y>>1),o=(b*TILE+a)*4;let col,s_=1;
    if(r>RIM+2.4){col=PAL.sky[clamp(Math.round(vn(tx*.16,ty*.3)*3+vn(tx*.6,ty*1.1)-.4+(gr-.5)*.25),0,3)]}
    else{const e=read(G,X,Y),l=landAt(tx+(vn(tx*.6,ty*.6)-.5)*5,ty+(vn(tx*.6+9,ty*.6)-.5)*5),[g1,g2,much,top,side,wetEdge]=COAT[l];
    if(e>0){const q=kind(tx,ty);
      if(q===4)col=PAL.sky[clamp(Math.round(vn(tx*.16,ty*.3)*3+vn(tx*.6,ty*1.1)-.4),0,3)];
      else if(q===1){const v=vn(tx*.5,ty*1.1)*.7+vn(tx*1.7,ty*3)*.3;col=PAL.lake[clamp(Math.round(v*3-e*.06+(e<.3?1:0)+(gr-.5)*.3),0,3)];if(e<.16&&vn(tx*3,ty*3)>.4)col=PAL.foam[0]}
      else if(q===2){const d=l===3||Math.abs(tx-gorgeX(ty))<3.75&&ty<GB?3.75-Math.abs(tx-gorgeX(ty)):2.6-crack(tx,ty),R_=l===2?PAL.mesa:PAL.slate;col=d<.9?R_[clamp(Math.round(2-d*2+vn(tx*3,ty*1.4)*1.6),0,3)]:PAL.pit[clamp(Math.round(2.4-d*.8+vn(tx,ty*.6)),0,2)];if(l===2&&d>1.9&&vn(tx*2,ty*2)>.62)col=PAL.mesa[1]}
      else{let d=0;if(e<4)while(d<FACE&&cl(X,Y+d))d+=3;else d=FACE;const face=d<FACE&&kind(tx,ty+d/T)!==1;
        if(q===3){const v=vn(tx*1.3+ty*.5,ty*.9-tx*.3)+vn(tx*3.4,ty*2.6)*.4,lit=vn(tx*1.3+ty*.5-.2,ty*.9-tx*.3-.2)-vn(tx*1.3+ty*.5,ty*.9-tx*.3);col=PAL.rock[clamp(Math.round(v*2.8-lit*5+(face?-1.3+d/FACE:.7)+(gr-.5)*.4),0,4)]}
        else if(face){const F=PAL[side];if(l<2){const v=vn(tx*4.2,ty*.45)+vn(tx*1.2,3)*.3,drip=FACE-6-vn(tx*2,1)*22;col=d>drip?PAL[top][clamp(Math.round(1+v*2),0,4)]:v>.72?PAL[top][1]:F[clamp(Math.round(v*3.2-.4),0,3)]}
          else{const v=vn(tx*1.1,ty*(l===3?2.4:3.6))*.7+vn(tx*4,ty*1.2)*.4;col=d>FACE-5?F[4]:F[clamp(Math.round(v*2.7-.2),0,3)]}if(d<5)col=F[0]}
        else{const h=(p,r)=>vn(p*.7,r*.85)*.62+vn(p*2,r*2.3)*.38,v=h(tx,ty),z=v-h(tx-.18,ty-.3),F=PAL[top];col=l<2?F[clamp(Math.round(v*2.4+z*7+(gr-.5)*.7+.3),0,5)]:F[clamp(Math.round(v*1.6+z*8+(gr-.5)*.5+2.2),0,5)]}}}
    else{const w=read(A,X,Y),n=vn(tx*1.2,ty*1.2),court=Math.hypot(tx-K.x,(ty-K.y)*1.1)+(n-.5)*4<10;let up=0;while(up<12&&!cl(X,Y-up))up+=3;
      const tiles=(u,r,F,M)=>{const j=Math.floor(r),p=u+(j&1)*.5,i=Math.floor(p);return p-i<.08||r-j<.1||hsh(i,j)<.12?M[gr<.5?0:1]:F[hsh(i,j+3)*3|0]};
      if(r<ISLE+1)col=r>ISLE-1.6+n?PAL.lawn[gr<.5?0:1]:tiles(tx/1.5,ty/1.1,PAL.isle,PAL.lawn);
      else if(w>.5){col=PAL[l<2?'mire':'lake'][clamp(Math.round(n*2.2+(gr-.5)*.6+(w<.7?1:0)),0,3)];if(w<.56&&gr<.6)col=PAL.foam[0]}
      else if(court)col=tiles(tx/1.3,ty/.9,PAL.flag,PAL.turf);
      else if(w>.28)col=PAL[wetEdge][gr<.6?0:1];
      else if(l===2){const p=Math.abs(vn(tx*.55,ty*.55)-.5),q=Math.abs(vn(tx*1.3+7,ty*1.3)-.5);col=p<.012||q<.014?PAL.mesa[1]:PAL.clay[clamp(Math.round(n*1.5+vn(tx*.18,ty*.18)*2-.2+(gr-.5)*.6),0,3)]}
      else if(l===4){const v=Math.sin(ty*2.6+vn(tx*.22,ty*.3)*11+tx*.35);col=PAL.sand[clamp(Math.round(1.1+v*.75+(vn(tx*.2,ty*.2)-.5)*1.6+(gr-.5)*.5),0,3)]}
      else{const g_=vn(tx*.8+4,ty*.8)*.65+vn(tx*2.6,ty*2.6)*.35,F=PAL[g1],M=PAL[g2];col=g_>much?F[clamp(Math.round((g_-much+.06)*7+(gr-.5)*1.1),0,3)]:l===3?(Math.abs(vn(tx*1.1,ty*1.7)-.5)<.03?M[0]:M[clamp(Math.round(1+n*1.6+(gr-.5)*.5),0,3)]):M[clamp(Math.round(n*2+(gr-.5)*.8+1),0,3)]}
      if(up<12)s_=.64+.36*up/12;else if(e>-.4)s_=.88}}
    Q[o]=col[0]*s_;Q[o+1]=col[1]*s_;Q[o+2]=col[2]*s_;Q[o+3]=255}
  job.b=to;if(to<TILE)return false;x.putImageData(im,0,0);GROUND.set(key(ci,cj),c);if(job===half_)half_=null;return true}
let half_=null;
const XN=Math.ceil(W*T/TILE),YN=Math.ceil(H*T/TILE);
function ground(){if(!G)build();const cx=Math.round(cam.x),cy=Math.round(cam.y);
  for(let j=Math.max(0,Math.floor((cy-4)/TILE));j<=Math.min(YN-1,Math.floor((cy+VH+4)/TILE));j++)for(let i=Math.max(0,Math.floor((cx-4-X0)/TILE));i<=Math.min(XN-1,Math.floor((cx+VW+4-X0)/TILE));i++){const k=key(i,j);if(!GROUND.has(k))paint(half_&&half_.i===i&&half_.j===j?half_:begin(i,j),TILE);g.drawImage(GROUND.get(k),X0+i*TILE,j*TILE)}
  planks(cx,cy);causeways(cx,cy);ripples(cx,cy);window.Lands?.flat()}
function ahead(){if(!G)return;if(half_){paint(half_,16);return}const cx=Math.floor((P.x-X0)/TILE),cy=Math.floor(P.y/TILE);let best=null,bd=1e9;for(let j=Math.max(0,cy-4);j<=Math.min(YN-1,cy+4);j++)for(let i=Math.max(0,cx-6);i<=Math.min(XN-1,cx+6);i++)if(!GROUND.has(key(i,j))){const d=(i-cx)**2+(j-cy)**2*1.8;if(d<bd){bd=d;best=[i,j]}}if(best)half_=begin(...best)}
/* the bridge: down it is planks over the gorge, up it is two halves standing at the edges */
let drop=0;
function planks(cx,cy){const x0=px(BRIDGE.x0)+8,x1=px(BRIDGE.x1)-8,y0=BRIDGE.y0*T-3,h=(BRIDGE.y1-BRIDGE.y0)*T+6;if(x1<cx||x0>cx+VW||y0+h<cy-60||y0>cy+VH)return;
  const k=isDown()?1-drop:0,half=(x1-x0)/2,l=Math.round(half*k);
  for(const s of[0,1]){const a=s?x1-l:x0;if(l>2){R(g,O,a,y0-1,l,h+2);for(let i=0;i<l;i+=6)R(g,BARK[2+(i/6&1)],a+i,y0,5,h);R(g,BARK[4],a,y0,l,2);R(g,BARK[1],a,y0+h-2,l,2)}
    if(k<1){const q=Math.round(46*(1-k)),b=s?x1-10:x0;R(g,O,b,y0+h-q-6,11,q+6);for(let i=0;i<q;i+=6)R(g,BARK[2+(i/6&1)],b+1,y0+h-q-5+i,9,5)}}
  for(const a of[x0-3,x1-3])for(const b of[y0-2,y0+h-2]){R(g,O,a,b-12,7,16);R(g,STONE[2],a+1,b-11,5,14);R(g,STONE[4],a+1,b-11,5,2)}}
/* five roads of flat stones to the island. Under water until the tower opens, but always to be seen down there */
let sunk=0;
function causeways(cx,cy){const M={x:px(C0),y:C0*T};if(M.x+420<cx||M.x-420>cx+VW||M.y+420<cy||M.y-420>cy+VH)return;const k=isOpen()?1-sunk:0;
  for(const pass of[0,1,2,3])for(const l of LANDS)for(let r=ISLE+.2;r<24;r+=1.55){const x=Math.round(M.x+Math.cos(l.th*DEG)*r*T),y=Math.round(M.y+Math.sin(l.th*DEG)*r*T+(1-k)*7);if(x<cx-40||x>cx+VW+40||y<cy-40||y>cy+VH+40)continue;
    if(k<.05){if(pass===1){g.globalAlpha=.42;disc(g,'#6f94a4',x,y,17,12);g.globalAlpha=1}continue}g.globalAlpha=.25+.75*k;if(pass<1)disc(g,O,x,y+4,26,21);else if(pass<2)disc(g,'#5c6488',x,y+3,25,20);else if(pass<3)disc(g,'#8089ac',x,y,24,19);else for(const[a,b]of[[-13,-3],[1,-8],[4,5],[-9,8]]){R(g,'#6a7296',x+a-1,y+b-1,14,9);R(g,hsh(r*9|0,a)<.5?'#9aa3c2':'#a9b1cc',x+a,y+b,12,7)}g.globalAlpha=1}}
function ripples(cx,cy){const q=18,i0=Math.floor((cx-X0)/q),j0=Math.floor(cy/q),i1=Math.ceil((cx+VW-X0)/q),j1=Math.ceil((cy+VH)/q);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const h=hsh(i,j);if(h>.6)continue;const x=X0+(i+hsh(i+9,j))*q,y=(j+hsh(i,j+9))*q,r=mid(tx_(x),y/T),lake=r<LAKE-.6&&r>ISLE+.6;if(lake?isOpen()&&onCause(tx_(x),y/T):read(A,x,y)<.7||read(G,x,y)>-.3)continue;const t=(time*(lake?.18:.28)+h*9)%1;
    if(!lake&&h<.14){g.globalAlpha=.5*(1-t);const r=2+t*5|0;R(g,'#a9cdbc',x-r,y,2,1);R(g,'#a9cdbc',x+r,y,2,1);R(g,'#a9cdbc',x-r/2,y-r/2,r,1);R(g,'#a9cdbc',x-r/2,y+r/2,r,1)}      /* a bubble has come up */
    else{g.globalAlpha=Math.sin(t*Math.PI)*.32;R(g,lake?'#8fbcc0':'#7fae92',x+t*8,y,4+h*12|0,1)}}g.globalAlpha=1}

/* ---------- foes. Every kind has its own beat; warnings are crimson with a cream edge, so they read on moss, mud and water ---------- */
Object.assign(f2.E,{
  mudmaw:{name:'MUDMAW',many:'MUDMAWS',hp:2500,dmg:64,speed:34,r:14,xp:370,col:[54,80],sight:98,drop:['ironbark',.7],heavy:true,brain:mudmaw},
  sinkling:{name:'SINKLING',many:'SINKLINGS',hp:1700,dmg:64,speed:74,r:9,xp:260,col:[34,52],sight:62,drop:['mistpelt',.4],brain:sinkling},
  needlefly:{name:'NEEDLEFLY',many:'NEEDLEFLIES',hp:1200,dmg:50,speed:94,r:7,xp:200,col:[26,40],sight:108,drop:['thornleaf',.5],brain:needlefly},
  strangler:{name:'STRANGLER',many:'STRANGLERS',hp:2100,dmg:58,speed:0,r:12,xp:310,col:[42,62],sight:118,drop:['moonbloom',.5],heavy:true,brain:strangler},
  barkmask:{name:'BARKMASK SPEAR',many:'BARKMASK SPEARS',hp:1950,dmg:55,speed:52,r:10,xp:300,col:[44,66],sight:104,drop:['briarsteel',.5],brain:barkmask},
  barkcaller:{name:'BARKMASK CALLER',many:'BARKMASK CALLERS',hp:1600,dmg:52,speed:44,r:9,xp:290,col:[40,60],sight:122,drop:['lampsilk',.45],brain:barkcaller}});
const later=(e,t,fn)=>(e.queue||(e.queue=[])).push({t,fn}),toP=e=>Math.atan2(P.y-e.y,P.x-e.x),zone_=(e,o)=>Attacks.add({owner:e,style:'marsh',x:e.x,y:e.y,...o}),half=n=>Math.round(n*.6);
function lunge(e,a,len,w,tell,dmg){e.face=Math.cos(a)>0?'r':'l';zone_(e,{kind:'lane',ang:a,len,w,tell,dmg});later(e,tell,()=>{e.motion={vx:Math.cos(a)*(len-16)/.18,vy:Math.sin(a)*(len-16)/.18,t:.18}})}
/* snap, snap, and then the whole beast drops on its belly: near first, then the wave it makes */
function mudmaw(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<66){for(const[q,o]of[[0,-.3],[.5,.3]])later(e,q,()=>zone_(e,{kind:'cone',ang:toP(e)+o,half:.62,r:58,tell:.46,dmg:half(C.dmg)}));later(e,1.25,()=>{zone_(e,{r:46,tell:.8,dmg:C.dmg});zone_(e,{kind:'ring',r0:50,r:88,delay:.62,tell:.75,dmg:half(C.dmg)})});busy(3.3)}
  else if(e.t<=0&&d<140&&(e.run=(e.run??1)-dt)<=0){e.run=2.4;lunge(e,toP(e),clamp(d+30,90,150),32,.8,C.dmg);busy(1.7)}
  else if(d>38)walk(e.cx*C.speed,e.cy*C.speed)}
/* lies in the pools with only its eyes out (see tick). Up it comes, bites twice from two sides, and leaves you a breath */
function sinkling(e,dt,{d,C,walk,busy}){
  if(!e.up){e.up=true;beep(150,.3,'sine',.06,160);splash(e.x,e.y,12);zone_(e,{r:38,tell:.7,dmg:half(C.dmg)});later(e,.75,()=>lunge(e,toP(e),clamp(Math.hypot(P.x-e.x,P.y-e.y)+34,70,120),22,.5,C.dmg));busy(1.9);return}
  if(e.t<=0&&d<92){const s=(e.step_=(e.step_||0)+1)%2?1:-1;lunge(e,toP(e)+.32*s,clamp(d+36,70,116),20,.46,C.dmg);later(e,.9,()=>{const a=toP(e);zone_(e,{kind:'cone',ang:a,half:.8,r:46,tell:.36,dmg:half(C.dmg)})});busy(2)}
  else if(d>50)walk(e.cx*C.speed,e.cy*C.speed);else{const s=e.hx>e.x?1:-1;walk(-e.cy*C.speed*.6*s,e.cx*C.speed*.6*s)}}
/* one, two, three quick stings while it circles. Every second time it leaves its poison where you stand */
function needlefly(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<100){e.step_=(e.step_||0)+1;if(e.step_%2)for(let i=0;i<3;i++)later(e,i*.5,()=>lunge(e,toP(e),70,13,.34,Math.round(C.dmg*.7)));else{Attacks.add({owner:e,style:'poison',x:P.x,y:P.y,r:25,tell:.8,linger:2,dmg:half(C.dmg)});later(e,.9,()=>lunge(e,toP(e),96,14,.44,C.dmg))}busy(2.1)}
  else{const s=Math.sin(e.anim*.22)>0?1:-1,k=d>76?1:d<50?-1:0;walk((e.cx*k-e.cy*s*.8)*C.speed,(e.cy*k+e.cx*s*.8)*C.speed)}}
/* rooted. Its vines close around you first and strike the middle last; close up it whips a slow half circle, left then right */
function strangler(e,dt,{d,C,busy}){if(e.t>0||d>185)return;
  if(d<62){const a=toP(e);for(const[q,o]of[[0,-.8],[.55,.8],[1.15,0]])zone_(e,{kind:'cone',ang:a+o,half:.8,r:68,delay:q,tell:.6,dmg:half(C.dmg)});busy(2.7)}
  else{const x=P.x,y=P.y;for(let i=0;i<4;i++){const a=i*TAU/4+.78;zone_(e,{x:x+Math.cos(a)*40,y:y+Math.sin(a)*34,r:19,delay:i*.12,tell:.62,dmg:half(C.dmg)})}zone_(e,{x,y,r:26,delay:.75,tell:.62,dmg:C.dmg});busy(2.5)}}
/* drilled soldiers: thrust, thrust, wait for it, sweep */
function barkmask(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<84){lunge(e,toP(e),80,15,.46,half(C.dmg));later(e,.62,()=>lunge(e,toP(e),80,15,.36,half(C.dmg)));later(e,1.55,()=>zone_(e,{kind:'cone',ang:toP(e),half:1.5,r:60,tell:.6,dmg:C.dmg}));busy(2.9)}
  else if(d>44)walk(e.cx*C.speed,e.cy*C.speed);else if(d<28)walk(-e.cx*C.speed,-e.cy*C.speed)}
/* stays back: three darts in a fan, then a sign on the ground that bursts, then a second fan between the first */
function barkcaller(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<140){const fan=o=>{const a=toP(e);for(const q of o)f2.shoot(e,a+q,half(C.dmg),104)};zone_(e,{kind:'cone',ang:toP(e),half:.4,r:26,tell:.5,dmg:half(C.dmg)});later(e,.5,()=>fan([-.32,0,.32]));later(e,.95,()=>Attacks.add({owner:e,style:'marsh',x:P.x,y:P.y,r:28,tell:.78,dmg:C.dmg}));later(e,1.8,()=>fan([-.16,.16]));busy(3)}
  else if(d>112)walk(e.cx*C.speed,e.cy*C.speed);else if(d<72)walk(-e.cx*C.speed,-e.cy*C.speed)}

/* the other foes: three kinds to a land, and no land shares one with another */
Object.assign(f2.E,{
  mossape:{name:'MOSSBACK APE',many:'MOSSBACK APES',hp:2450,dmg:62,speed:46,r:13,xp:360,col:[52,78],sight:108,drop:['elderbark',.6],heavy:true,brain:mossape},
  bogshell:{name:'BOGSHELL',many:'BOGSHELLS',hp:2350,dmg:56,speed:26,r:13,xp:330,col:[46,70],sight:112,drop:['glowcap',.6],heavy:true,brain:bogshell},
  skink:{name:'CINDER SKINK',many:'CINDER SKINKS',hp:1300,dmg:52,speed:88,r:8,xp:220,col:[28,44],sight:106,drop:['ironbark',.4],brain:skink},
  claybrute:{name:'CLAY BRUTE',many:'CLAY BRUTES',hp:2700,dmg:64,speed:32,r:14,xp:390,col:[56,84],sight:104,drop:['hushsilver',.6],heavy:true,brain:claybrute},
  tumble:{name:'TUMBLETHORN',many:'TUMBLETHORNS',hp:1500,dmg:52,speed:58,r:10,xp:240,col:[32,48],sight:110,drop:['thornleaf',.6],brain:tumble},
  ram:{name:'STONEHORN',many:'STONEHORNS',hp:2100,dmg:62,speed:50,r:12,xp:320,col:[44,66],sight:128,drop:['mistpelt',.6],heavy:true,brain:ram},
  jackal:{name:'DUNE JACKAL',many:'DUNE JACKALS',hp:1050,dmg:46,speed:92,r:8,xp:190,col:[24,38],sight:112,drop:['mistpelt',.4],brain:jackal},
  dunesting:{name:'DUNESTING',many:'DUNESTINGS',hp:2300,dmg:60,speed:40,r:13,xp:350,col:[50,76],sight:106,drop:['briarsteel',.6],heavy:true,brain:dunesting},
  duneworm:{name:'DUNEWORM',many:'DUNEWORMS',hp:1900,dmg:62,speed:70,r:11,xp:320,col:[42,64],sight:118,drop:['moonbloom',.45],heavy:true,brain:duneworm}});
const jumpTo=(e,x,y,t,s)=>later(e,t,()=>{if(!blocked_(x,y,e.r))e.motion={vx:(x-e.x)/s,vy:(y-e.y)/s,t:s}});
/* left fist, right fist, then it goes up in the air and comes down where you were */
function mossape(e,dt,{d,C,walk,busy}){
  const leap=q=>later(e,q,()=>{const x=P.x,y=P.y;zone_(e,{x,y,r:44,tell:.85,dmg:C.dmg});jumpTo(e,x,y,.5,.34)});
  if(e.t<=0&&d<64){for(const[q,o]of[[0,-.55],[.55,.55]])later(e,q,()=>zone_(e,{kind:'cone',ang:toP(e)+o,half:.7,r:62,tell:.48,dmg:half(C.dmg)}));leap(1.15);busy(3.2)}
  else if(e.t<=0&&d<150&&(e.run=(e.run??1.2)-dt)<=0){e.run=3;leap(0);busy(1.9)}
  else if(d>40)walk(e.cx*C.speed,e.cy*C.speed)}
/* slow. Spits a line of three from afar; up close it pulls in its head and spins: near, then far */
function bogshell(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<62){zone_(e,{r:52,tell:.85,dmg:C.dmg});zone_(e,{kind:'ring',r0:56,r:92,delay:.7,tell:.72,dmg:half(C.dmg)});busy(2.9)}
  else if(e.t<=0&&d<150){for(let i=0;i<3;i++)Attacks.add({owner:e,style:'poison',x:P.x+(i-1)*e.cx*34,y:P.y+(i-1)*e.cy*34,r:22,delay:i*.28,tell:.78,linger:1.4,dmg:half(C.dmg)});busy(2.7)}
  else if(d>50)walk(e.cx*C.speed,e.cy*C.speed)}
/* darts through you, turns, darts back. The ground it stopped on burns for a moment */
function skink(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<108){const go=q=>later(e,q,()=>{const a=toP(e),l=clamp(d+44,84,130);lunge(e,a,l,17,.44,Math.round(C.dmg*.8));later(e,.66,()=>zone_(e,{r:23,tell:.4,linger:1.3,dmg:half(C.dmg)}))});go(0);go(1.05);busy(2.8)}
  else{const s=Math.sin(e.anim*.2)>0?1:-1,k=d>84?1:d<56?-1:0;walk((e.cx*k-e.cy*s*.7)*C.speed,(e.cy*k+e.cx*s*.7)*C.speed)}}
/* a slow, heavy blow, and the ground splits in three toward you, then once more in the gaps */
function claybrute(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<130){const a=toP(e);zone_(e,{r:46,tell:.85,dmg:C.dmg});for(const o of[-.5,0,.5])zone_(e,{kind:'lane',ang:a+o,len:140,w:19,delay:.7,tell:.62,dmg:half(C.dmg)});for(const o of[-.25,.25])zone_(e,{kind:'lane',ang:a+o,len:140,w:19,delay:1.45,tell:.62,dmg:half(C.dmg)});busy(3.4)}
  else if(d>40)walk(e.cx*C.speed,e.cy*C.speed)}
/* rolls past you on one side, then the other, then straight. After that it lies still and is dizzy */
function tumble(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<116){[.42,-.42,0].forEach((o,i)=>later(e,i*.72,()=>lunge(e,toP(e)+o,i>1?120:96,20,.46,i>1?C.dmg:half(C.dmg))));busy(4)}
  else if(d>60)walk(e.cx*C.speed,e.cy*C.speed);else walk(-e.cx*C.speed,-e.cy*C.speed)}
/* paws the ground, then a very long charge. It turns at the end and comes again. Up close it only tosses its horns */
function ram(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<44){zone_(e,{kind:'cone',ang:toP(e),half:1.1,r:54,tell:.55,dmg:C.dmg});busy(1.8)}
  else if(e.t<=0&&d<150){lunge(e,toP(e),176,24,.85,C.dmg);later(e,1.5,()=>lunge(e,toP(e),176,24,.55,C.dmg));busy(3.4)}
  else if(d>120)walk(e.cx*C.speed,e.cy*C.speed);else{const s=e.hx>e.x?1:-1;walk(-e.cy*C.speed*.5*s,e.cx*C.speed*.5*s)}}
/* circles, bites once and is gone again. Every third time it snaps behind itself too */
function jackal(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<88){e.step_=(e.step_||0)+1;lunge(e,toP(e),clamp(d+26,56,100),16,.4,C.dmg);if(e.step_%3===0)later(e,.7,()=>zone_(e,{r:36,tell:.42,dmg:half(C.dmg)}));later(e,e.step_%3?.75:1.25,()=>{const a=toP(e)+Math.PI;e.motion={vx:Math.cos(a)*150,vy:Math.sin(a)*150,t:.26}});busy(2)}
  else{const s=Math.sin(e.anim*.16)>0?1:-1,k=d>74?1:d<54?-1:0;walk((e.cx*k-e.cy*s*.9)*C.speed,(e.cy*k+e.cx*s*.9)*C.speed)}}
/* claw, claw, and the tail from above: twice, and its poison stays */
function dunesting(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<124){let q=0;if(d<68){for(const[t,o]of[[0,-.45],[.42,.45]])later(e,t,()=>zone_(e,{kind:'cone',ang:toP(e)+o,half:.6,r:60,tell:.44,dmg:half(C.dmg)}));q=1}for(let i=0;i<2;i++)later(e,q+i*.7,()=>{Attacks.add({owner:e,style:'marsh',x:P.x,y:P.y,r:25,tell:.66,dmg:C.dmg});if(i)Attacks.add({owner:e,style:'poison',x:P.x,y:P.y,r:28,delay:.1,tell:.7,linger:1.6,dmg:half(C.dmg)})});busy(q+2.3)}
  else if(d>46)walk(e.cx*C.speed,e.cy*C.speed)}
/* a hill that moves (see lurk). It comes up under you, stands there swaying, whips once, and sinks again */
function duneworm(e,dt,{d,C,walk,busy}){
  if(e.t<=0&&d<96){const x=P.x,y=P.y;zone_(e,{x,y,r:36,tell:.85,dmg:C.dmg});zone_(e,{x,y,kind:'ring',r0:40,r:74,delay:.75,tell:.6,dmg:half(C.dmg)});jumpTo(e,x,y,.55,.28);later(e,1.9,()=>zone_(e,{kind:'cone',ang:toP(e),half:.9,r:74,tell:.55,dmg:C.dmg}));busy(4)}
  else if(e.t<=0)walk(e.cx*C.speed,e.cy*C.speed)}

Object.assign(Attacks.MOVES,{
  bellyflop:{title:'THE POOL JUMPS',dur:3.4,run(e,o){for(let i=0;i<3;i++)later(e,i*.95,()=>{zone_(e,{r:40+i*4,tell:.72,dmg:o.dmg});zone_(e,{kind:'ring',r0:62,r:94,delay:.36,tell:.72,dmg:half(o.dmg)});shake=Math.max(shake,2)})}},
  undertooth:{title:'TEETH UNDER THE MUD',dur:3,run(e,o){for(let i=0;i<4;i++)later(e,i*.6,()=>{const a=toP(e);for(const s of i%2?[-.28,.28]:[0])zone_(e,{kind:'lane',ang:a+s,len:170,w:22,tell:.7,dmg:o.dmg})})}},
  maskdance:{title:'DANCE OF THE FIRST MASK',dur:3.3,run(e,o){const a0=toP(e);for(let i=0;i<4;i++)zone_(e,{kind:'cone',ang:a0+i*Math.PI/2,half:.5,r:104,tell:.8,dmg:o.dmg});for(let i=0;i<4;i++)zone_(e,{kind:'cone',ang:a0+Math.PI/4+i*Math.PI/2,half:.5,r:104,delay:.85,tell:.7,dmg:o.dmg});later(e,1.95,()=>lunge(e,toP(e),150,24,.62,Math.round(o.dmg*1.2)))}},
  spearwall:{title:'A WALL OF SPEARS',dur:3.1,run(e,o){for(let w=0;w<2;w++)later(e,w*1.15,()=>{const a=toP(e),c=Math.cos(a),s=Math.sin(a);for(let i=-3;i<=3;i++)if((i+9)%2===w)zone_(e,{kind:'lane',x:P.x-c*80-s*i*25,y:P.y-s*80+c*i*25,ang:a,len:160,w:20,tell:.8,dmg:o.dmg})})}},
  thorncage:{title:'THORN CAGE',dur:3.2,run(e,o){for(let w=0;w<2;w++)later(e,w*1.4,()=>{const x=P.x,y=P.y,g_=Math.random()*TAU;for(let i=0;i<7;i++){const a=g_+i*TAU/8;zone_(e,{x:x+Math.cos(a)*48,y:y+Math.sin(a)*42,r:18,tell:.8,linger:.8,dmg:half(o.dmg)})}zone_(e,{x,y,r:32,delay:.7,tell:.72,dmg:o.dmg})})}},
  petalring:{title:'FALLING PETALS',dur:3.4,run(e,o){for(let i=0;i<3;i++){zone_(e,{kind:'ring',r0:34+i*38,r:70+i*38,delay:i*.6,tell:.78,dmg:o.dmg})}zone_(e,{r:44,delay:2,tell:.72,dmg:o.dmg})}}});
Object.assign(Attacks.SETS,{siltjaw:['bellyflop','undertooth'],firstmask:['maskdance','spearwall'],hollowbloom:['thorncage','petalring']});
const ELITES={hollowbloom:{type:'strangler',at:by('caps',0,-.6),name:'THE HOLLOW BLOOM',hp:6200,dmg:50,speed:0,xp:1750,mat:'moonbloom'},siltjaw:{type:'mudmaw',at:by('low',0,0),name:'OLD SILTJAW',hp:6600,dmg:52,speed:40,xp:1750,mat:'ironbark'},firstmask:{type:'barkmask',at:by('keep',2.4,5.4),name:'THE FIRST MASK',hp:6600,dmg:50,speed:56,xp:1750,mat:'briarsteel'}};
/* one group to a place, by the ways one or two. The wide grounds (roots, green, bowl, shelf, sun) stay empty: they are for the field bosses */
const PACKS=[['giants',['mossape','needlefly']],['lily',['strangler','needlefly','needlefly']],['jhol',['needlefly','strangler']],
  ['drowned',['sinkling','bogshell','sinkling']],['reeds',['mudmaw','sinkling']],['mmid',['bogshell']],
  ['bones',['claybrute','skink']],['kilns',['tumble','skink','skink']],['mesa',['claybrute']],
  ['ring',['ram','ram']],['zed',['barkmask','barkcaller']],['ledge',['barkcaller','barkmask','barkmask']],['hwt',['ram','barkmask']],
  ['long',['jackal','jackal','jackal']],['court',['dunesting','duneworm']],['glass',['duneworm','duneworm']]];
const ROAD_=[['L','jl','needlefly'],['H','jg','needlefly','needlefly'],['H','jc','mossape'],['jl','jb','strangler'],['jb','js','mossape'],['jg','P0','strangler'],
  ['md','mc','mudmaw'],['md','mv','sinkling','sinkling'],['mv','mr','bogshell'],['mr','ml','sinkling','sinkling'],['mi','ml','mudmaw'],['mi','mc','sinkling'],['ml','P1','bogshell'],
  ['bl','bk','tumble','tumble'],['bk','bc','skink'],['bc','bg','tumble'],['bg','bb','skink','skink'],['bc','bb','claybrute'],['bb','bh','tumble'],['bl','bh','skink','tumble'],['bg','P2','claybrute'],
  ['z','P2','barkmask'],['z','hc','ram'],['hc','A','barkcaller'],['ht','hc','barkmask','barkcaller'],['hs','A','barkmask'],['hw','P3','ram'],['hs','hh','ram','ram'],
  ['dd','P3','dunesting'],['dd','dc','jackal','jackal'],['dc','dr','duneworm'],['dd','ds','jackal','jackal'],['ds','dk','dunesting'],['dc','dk','duneworm'],['dr','dk','jackal','jackal'],['ds','dh','jackal'],['dk','P4','dunesting']];
const SPACE=265,OWN=320,make=(type,x,y,o)=>Object.assign(f2.make(type,x,y),{f3:true,look:type},o);
function elite(id){const E_=ELITES[id],e=make(E_.type,E_.at.x,E_.at.y);e.C={...f2.E[E_.type],name:E_.name,hp:E_.hp,dmg:E_.dmg,speed:E_.speed,xp:E_.xp,sight:150,col:[140,200]};e.hp=e.max=tough(E_.hp,6);e.r=15;e.elite=e.look=id;
  e.fell=()=>{S.elites.push(id);coins+=600;inv.gpotion=(inv.gpotion||0)+1;inv.hushsilver=(inv.hushsilver||0)+5;inv[E_.mat]=(inv[E_.mat]||0)+5;num(P.x,P.y-42,'+600 MARKS','#ffd45e');num(P.x,P.y+8,'+5 HUSHSILVER','#fff3d6');num(P.x,P.y+18,'+5 '+ITEMS[E_.mat].name,'#fff3d6');say(E_.name+' FALLS');sfx.up()};return e}
/* a sinkling waits in the water, as near to where it should be as there is any. Same answer in every game, so friends see the same */
const pool=(x,y)=>{for(let r=0;r<150;r+=12)for(let i=0;i<(r?12:1);i++){const a=i*TAU/12,p=x+Math.cos(a)*r,q=y+Math.sin(a)*r;if(wet(p,q)&&wet(p+8,q)&&wet(p-8,q)&&!blocked_(p,q,12))return[p,q]}return[x,y]};
function crew(){const LAIR=285,lairs=Object.values(window.Lands?.lairs||{}),list=[],taken=Object.values(ELITES).map(o=>({...o.at,r:OWN})),free=(x,y)=>taken.every(o=>Math.hypot(o.x-x,o.y-y)>=Math.max(SPACE,o.r));
  for(const id in ELITES)if(!S.elites.includes(id))list.push(Object.assign(elite(id),{pack:'f6'+id}));
  const group=(id,kinds,x0,y0,r)=>{const l=[];kinds.forEach((t,i)=>{for(let k=0;k<40;k++){const a=.6+i*TAU/kinds.length+k*.37,q=kinds.length>1?r+(k%4)*8:k*4;let x=x0+Math.cos(a)*q,y=y0+Math.sin(a)*q*.8;if(t==='sinkling')[x,y]=pool(x,y);if(blocked_(x,y,f2.E[t].r)||safe(x,y)||!free(x,y)||l.some(o=>Math.hypot(o.x-x,o.y-y)<46)||[...STONES,...WEIGHTS].some(o=>Math.hypot(o.x-x,o.y-y)<100)||lairs.some(o=>Math.hypot(o.x-x,o.y-y)<LAIR))continue;l.push(make(t,x,y,{pack:'f6'+id}));break}});for(const e of l){taken.push({x:e.x,y:e.y,r:0});list.push(e)}};
  for(const[id,kinds]of PACKS){const p=place(id);group(id,kinds,px(p.x),p.y*T,40)}
  for(const[a,b,...kinds]of ROAD_){const[x,y]=along(a,b,.5);group(a+b,kinds,px(x),y*T,26)}return list}
for(const id in ELITES)f2.born[id]={at:'f6',make:()=>Object.assign(elite(id),{pack:'f6'+id}),had:()=>S.elites.includes(id)};
/* what lies in wait shows its eyes and a few bubbles, and a worm is a hill of sand until it comes up: a careful eye finds them first. Runs in every player's game */
function lurk(dt){for(const e of f2.state.enemies){if(e.dead)continue;
  if(e.type==='sinkling'){const low=!e.aggro&&!e.back&&e.hp>=e.max*.98&&wet(e.x,e.y);if(low)e.up=false;e.look=low?'sinkling_':'sinkling';if(low&&near(e,260)&&Math.random()<dt*1.6)parts.push({x:e.x+rand(-10,10),y:e.y+rand(-3,5),vx:0,vy:-5,g:0,t:0,life:.6,c:'#cfeadb',s:2})}
  else if(e.type==='duneworm'){const up=e.t>.7&&e.t<3.45&&e.aggro;e.look=up?'duneworm':'duneworm_';if(!up&&near(e,260)&&Math.random()<dt*(e.aggro?14:2))parts.push({x:e.x+rand(-12,12),y:e.y+rand(-2,4),vx:rand(-10,10),vy:-14,g:60,t:0,life:.45,c:Math.random()<.5?'#f8dc9c':'#c89a50',s:2})}}}
function arrive(){sunk=drop=0;if(!outdoors())return;if(!G)build();f2.state.enemies.push(...crew());if(window.Lands)f2.state.enemies.push(...Lands.bosses(),...Lands.things())}

/* ---------- the wheel turns: once all five lands are cleared the tower opens (user's wish: a scene shows it) ---------- */
let dark=0,want=0,shown=5;
const cleared=id=>S.lands.includes(id);
/* call this when a land's field boss and task are both done */
function clearLand(id){if(!LANDS.some(l=>l.id===id)||cleared(id))return;S.lands.push(id);const l=LANDS.find(l=>l.id===id);sfx.up();say(l.name+' IS CLEARED. A WINDOW LIGHTS UP',l.col);save()}
function unseal(){S.open=true;P.state='idle';const h=[P.x,P.y-8],c=[px(C0),(C0-5.4)*T],lamp=i=>[{run(){shown=i;shake=2;beep(420+i*90,.5,'sine',.06,120);const[a,b]=WINDOWS[i-1];sparks(SPIRE.x-75+a,SPIRE.y-229+b,22,[LANDS[i-1].col,'#fff'],80)}},{wait:.5}];save();
  Scenes.play([{run(){want=1}},{wait:.7},{run(){shown=0;sunk=1;rising=false}},{pan:c,t:.05},{run(){want=0}},{wait:.8},{say:[null,'In the middle of the lake, five dark windows. One for every land.']},...[1,2,3,4,5].flatMap(lamp),{run(){rising=true;shake=7;beep(60,1.6,'sawtooth',.05,-15)}},{pan:[px(C0),(C0+9)*T],t:1.8},{wait:.6},{say:[null,'The old roads come up out of the water. The door of the Heartspire stands open.']},{run(){want=1}},{wait:.7},{pan:h,t:.05},{run(){want=0;shown=5;sunk=0}},{wait:.4}])}
let rising=true;
const lit=i=>S.lands.includes(LANDS[i].id)||isOpen()?i<shown:false;

/* ---------- travel, people and things to use ---------- */
const enter=()=>{f2.place(STAIRS.x,STAIRS.y+38,'down');f2.state.area=name_();banner={s:'FLOOR 6: THE BROKEN WHEEL',t:-1,small:true,col:'#a5e27a'};save()};
const wake=()=>{if(!f2.state.on)f2.enter();f2.place(STONES[0].x,STONES[0].y+16,'down')};
const back=()=>f2.fade(()=>f2.place(Floor5.stairsUp.x,Floor5.stairsUp.y+44,'down'));
const turn={},next=(id,l)=>l[(turn[id]=((turn[id]??-1)+1))%l.length];
const MENU={shop:['TRADE','f2shop'],smith:['FORGE','f2smith']};
/* what they say once the wheel turns again */
const AFTER={Ysolde:['The moss on the north wall is drying. I did not know that wall had a color.','You turned it back on. Do you know how long my grandmother swept around those five dark windows?'],Harrow:['Warm wind in the morning, cold wind at noon. My forge does not know what to do with itself.'],'Old Bristow':['The big one had flowers on its back in the end, they say. I am glad somebody saw them.'],Wren:['I ran to the tower and back! The windows change while you run!'],Idony:['The water is moving, all of it, very slowly. The herons noticed first.'],Cobb:['It rained. On the Cinderflats! We all stood in it like fools.'],Skarn:['Our horn sounded this morning. Then theirs. Nobody asked them to.'],Samira:['There was dew on the dunes. The children thought somebody had spilled something.']};
function talk(n){const j=MENU[n.job];if(window.Lands?.talk(n,()=>openMenu(j[1])))return;startTalk(n,[next(n.name,S.boss&&AFTER[n.name]?[...AFTER[n.name],...n.lines]:n.lines)],j?{choices:[j[0],'LEAVE'],pick:i=>{dialog=null;if(i===0)openMenu(j[1])}}:undefined)}
const down=o=>isDown()||S.ropes.includes(o.id);
function pull(o){S.ropes.push(o.id);shake=5;sfx.up();dust(o.x,o.y,18,'#8f9086');beep(90,.5,'triangle',.08,-40);if(S.ropes.length>1)lower();else say('THE WEIGHT FALLS. FAR AWAY, CHAINS RATTLE','#a8e6ff');save()}
function lower(){S.bridge=true;const h=[P.x,P.y-8];P.state='idle';save();Scenes.play([{wait:.4},{pan:[px(140),36*T],t:2.4},{run(){drop=1;shake=7;beep(70,1.1,'sawtooth',.05,-25)}},{wait:1.5},{say:[null,'Both halves come down and meet in the middle. The way to the keep is open.']},{pan:h,t:1.6}])}
const docks=LANDS.map(l=>{const[x,y]=[C0+Math.cos(l.th*DEG)*25,C0+Math.sin(l.th*DEG)*25];return at(x,y)});
function spot(){
  const q=window.Lands?.spot();if(q)return q;
  if(near({x:STAIRS.x,y:STAIRS.y-4},26))return{o:STAIRS,dy:54,s:'FLOOR 5',fn:back};
  const o=STONES.find(o=>near(o,24));if(o)return{o,dy:52,s:awake(o)?'WAYSTONE':'WAKE THE STONE',fn(){P.state='idle';if(awake(o)){openMenu('f6way');return}S.stones.push(o.id);sfx.up();sparks(o.x,o.y-30,30,['#7fe3f0','#fff'],90);say('WAYSTONE AWAKE: '+o.name,'#a8e6ff');save()}};
  const n=[...PEOPLE,...GUARDS].find(n=>near(n,28));if(n)return{o:n,dy:42,s:'TALK',fn:()=>talk(n)};
  const a=STALLS.find(o=>near(o,34));if(a)return{o:a,dy:56,s:'SUPPLIES',fn(){P.state='idle';openMenu('f2shop')}};
  if(near(ANVIL,32))return{o:ANVIL,dy:42,s:'FORGE',fn(){P.state='idle';openMenu('f2smith')}};
  const f=FIRES.find(o=>near(o,26));if(f)return{o:f,dy:34,s:'COOK',fn(){P.state='idle';openMenu('f2cook')}};
  const w=WEIGHTS.find(o=>!down(o)&&near(o,30));if(w)return{o:w,dy:74,s:'LET IT DOWN',fn:()=>pull(w)};
  if(!isDown()&&near(at(134.6,36.1),30))return{o:at(134.6,36.1),dy:44,s:'LOOK',fn:()=>Scenes.play([{say:[null,'The bridge stands on end. Two ropes run from it, along posts, and off between the rocks.']}])};
  if(near({x:GATEV.x,y:GATEV.y+8},24))return{o:GATEV,dy:66,note:'BARRED',fn(){say('ONLY THEIR OWN MAY PASS','#ffb0a0')}};
  if(near({x:SPIRE.x,y:SPIRE.y+8},34))return{o:SPIRE,dy:-14,s:'THE HEARTSPIRE',fn:()=>f2.fade(Heart.enter)};
  const k=isOpen()?null:docks.find(o=>near(o,30));if(k)return{o:k,dy:34,s:'LOOK',fn(){const n=S.lands.length;Scenes.play([{pan:[px(C0),(C0-2)*T],t:1.4},{say:[null,n?n+' of the five windows '+(n>1?'are':'is')+' lit. The door is still shut, and the road to it is under water.':'A tower with five dark windows, one for every land. The door is shut, and the road to it is under water.']},{pan:[P.x,P.y-8],t:1}])}};
  const c=CHESTS.find(c=>!f2.taken(c)&&near(c,22));if(c)return{o:c,dy:36,s:'OPEN',fn:()=>f2.openChest(c)};
  const d=NODES.find(n=>n.cd<=0&&near(n,20));if(d)return{o:d,dy:28,s:'GATHER',fn:()=>f2.gather(d)};
  return null}

/* ---------- goals. The middle is known and may be pointed at once it is open (user's rule for this floor); nothing else that has to be found has an arrow ---------- */
function quests(){if(window.Heart?.inside())return Heart.quests();const out=[],n=S.lands.length;if(!S.stones.includes('log'))out.push({id:'f6:log',name:'SMOKE OVER THE TREES',note:'SOMEBODY LIVES HERE',row:'FIND THE VILLAGE',to:()=>({x:PEOPLE[2].x,y:PEOPLE[2].y})});
  if(isOpen()&&!S.boss)out.push({id:'f6:heart',name:'THE HEARTSPIRE',note:'THE TOWER IN THE LAKE IS OPEN',row:'GO TO THE HEARTSPIRE',to:()=>({x:SPIRE.x,y:SPIRE.y+14})});
  else if(!isOpen())out.push({id:'f6:wheel',name:'THE BROKEN WHEEL',note:n+'/5 LANDS CLEARED - NO ARROW',row:'CLEAR THE FIVE LANDS',v:n+'/5',still:true,to:()=>null});
  if(!S.bridge&&S.seen.includes('gorge'))out.push({id:'f6:bridge',name:'THE RAISED BRIDGE',note:S.ropes.length+'/2 WEIGHTS DOWN - NO ARROW',row:'THE RAISED BRIDGE',v:S.ropes.length+'/2',still:true,to:()=>null});return(window.Lands?.quests()||[]).concat(out)}
const rows=()=>quests().map(q=>[q.row,q.v||'',false,q.id]);

/* ---------- hooks ---------- */
const base={update,interact,drawMenu};let wait=0,step_=0;
interact=function(){if(!outdoors()||dialog)return base.interact();if(P.dead||f2.state.fade)return;const s=spot();if(s)s.fn()};
const hint=(id,s,col='#a8e6ff')=>{if(S.seen.includes(id)||banner)return;S.seen.push(id);banner={s,t:-1.6,small:true,col}};
const splash=(x,y,n)=>{for(let i=0;i<n;i++)parts.push({x:x+rand(-5,5),y:y+rand(-2,1),vx:rand(-24,24),vy:rand(-42,-14),g:170,t:0,life:rand(.2,.4),c:i%2?'#a9cdbc':'#55886c',s:Math.random()<.3?2:1})};
update=function(dt){
  if(outdoors()&&G)for(const e of f2.state.enemies)if(!e.aggro&&!e.dead&&!e.prop)e.blind=near(e,160)?!sees(e):false;
  if(outdoors())lurk(dt);base.update(dt);if(!outdoors())return;ahead();if(drop>0)drop=Math.max(0,drop-dt*.9);if(sunk>0&&rising)sunk=Math.max(0,sunk-dt*.6);dark+=clamp(want-dark,-dt*2.2,dt*2.2);if(!Scenes.active)want=0;
  if(dialog||menu||f2.state.fade||P.dead||hitstop>0)return;explore();
  if(!S.seen.includes('arrival')){S.seen.push('arrival');save();P.state='idle';const h=[P.x,P.y-8],[a,b]=pol(0,-.12,100);Scenes.play([{wait:.4},{pan:[px(a),b*T],t:1.8},{say:[null,'The sixth floor. It is round as a wheel, and white ridges cut it into five lands.']},{say:[null,'Far off, in the middle of it all, a tower stands in a lake. Every light in it is out.']},{pan:h,t:1.2}]);return}
  if(S.lands.length>=5&&!S.open&&!boars.some(b=>b.aggro&&!b.dead&&near(b,300))){unseal();return}
  if(S.boss&&!S.seen.includes('turning')&&near(SPIRE,120)){S.seen.push('turning');save();P.state='idle';const h=[P.x,P.y-8];Scenes.play([{wait:.4},{pan:[px(C0),(C0-6)*T],t:1.4},{wait:.8},{say:[null,'The five windows are moving. Slowly, one behind the other, the colors go round the tower.']},{say:[null,'A little of every land is in the wind now. Wet leaves, warm clay, snow, and something like the sea.']},{pan:h,t:1.1}]);return}
  if((P.state==='walk'||P.state==='dodge')&&wet(P.x,P.y)&&(step_-=dt)<0){step_=.2;splash(P.x,P.y,2)}
  const l=LANDS[landAt(tx_(P.x),P.y/T)];if(mid(tx_(P.x),P.y/T)>LAKE)hint('land_'+l.id,l.name,l.col);
  if(!isDown()&&near(at(133,36),110))hint('gorge','THE BRIDGE IS UP');
  const p=here();if(p&&p.id!=='land'&&!S.stones.includes(p.id)&&STONES.some(o=>o.id===p.id))hint('stone_'+p.id,'A SLEEPING WAYSTONE IS NEAR')};

/* ---------- names, safe places, camera ---------- */
const here=()=>PLACES.find(p=>p.name&&Math.hypot(tx_(P.x)-p.x,P.y/T-p.y)<p.r+1.2);
const name_=()=>{const x=tx_(P.x),y=P.y/T;return here()?.name||(mid(x,y)<ISLE+1?'THE HEARTSPIRE':mid(x,y)<LAKE+6?'THE HUB LAKE':LANDS[landAt(x,y)].name)};
const SAFE=[['land',8],['log',13.5],['thorn',12.6],['gate',4.6],...CAMPS.map(id=>[id,11.5])].map(([id,r])=>({x:px(place(id).x),y:place(id).y*T,r:r*T,name:place(id).name})).concat({x:px(C0),y:C0*T,r:ISLE*T,name:'THE HEARTSPIRE'});
const safe=(x,y)=>SAFE.find(s=>Math.hypot(x-s.x,y-s.y)<s.r)||STONES.map(s=>({...s,r:64})).find(s=>Math.hypot(x-s.x,y-s.y)<s.r)||window.Lands?.safe(x,y);
const landmarks=()=>STONES.filter(awake).map(o=>({x:Math.round(o.x),y:Math.round(o.y+16),name:o.name.replace(/^THE /,'')})).concat(window.Heart?.state.known?[Heart.landmark]:[]);
const camAt=(x,y)=>[clamp(x-VW/2,X0,X0+W*T-VW),clamp(y-VH/2,0,H*T-VH)];

/* ---------- drawing: only what the camera sees ---------- */
const face_=n=>{const a=P.x-n.x,b=P.y-n.y;return Math.abs(a)>Math.abs(b)?a>0?'right':'left':b>0?'down':'up'};
function rope(l,k){for(let i=0;i<l.length;i++){const a=i?l[i-1]:{x:px(134),y:34.4*T},b=l[i];if(Math.max(a.x,b.x)<cam.x-10||Math.min(a.x,b.x)>cam.x+VW+10||Math.max(a.y,b.y)<cam.y||Math.min(a.y,b.y)>cam.y+VH+60)continue;const n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/3);for(let s=0;s<=n;s++){const u=s/n;R(g,'#d8c08a',mix(a.x,b.x,u),mix(a.y,b.y,u)-25+Math.sin(u*Math.PI)*(k?16:7),2,1)}}}
function scene(list){if(!G)build();const cx=cam.x,cy=cam.y,see=(o,m=70)=>o.x>cx-m&&o.x<cx+VW+m&&o.y>cy-m&&o.y<cy+VH+m;
  const hides=(o,p,w,h)=>o.y<p.y&&o.y>p.y-h&&Math.abs(o.x-p.x)<w;
  /* a crown never hides a warning: it turns thin while one lies under it */
  const warn=Attacks.zones.filter(z=>z.t>=0&&z.t<z.tell+z.linger+.3).map(z=>{const l=z.kind==='lane',r=l?z.len/2:z.r;return{x:z.x+(l?Math.cos(z.ang)*r:0),y:z.y+(l?Math.sin(z.ang)*r:0),r:r*.8}}),under=(p,w,h)=>warn.some(z=>Math.abs(z.x-p.x)<w*.42+z.r&&z.y+z.r>p.y-h&&z.y-z.r<p.y);
  for(let i=Math.floor((cx-134-0)/GRID);i<=Math.floor((cx+VW+134)/GRID);i++)for(let j=Math.floor((cy-8)/GRID);j<=Math.floor((cy+VH+152)/GRID);j++)for(const p of GP.get(key(i,j))||[]){const w=p.img.width,h=p.img.height,x=Math.round(p.x-w/2);if(p.x+w/2<cx||p.x-w/2>cx+VW||p.y<cy||p.y-h>cy+VH)continue;
    if(p.flat){g.drawImage(p.img,x,p.y-h+Math.round(Math.sin(time*1.3+p.x)*.6));continue}
    list.push({y:p.y,d(){if(h>30)g.globalAlpha=hides(P,p,w*.4+6,h)||f2.state.enemies.some(e=>e.aggro&&!e.dead&&hides(e,p,w*.4+4,h))||warn.length&&under(p,w,h)?.3:1;g.drawImage(p.img,x,p.y-h+1);g.globalAlpha=1}})}
  ROPES.forEach((l,i)=>{const k=down(WEIGHTS[i]);for(const o of l.slice(0,-1))if(see(o))list.push({y:o.y,d:()=>g.drawImage(ART.post,Math.round(o.x-4),Math.round(o.y-29))});list.push({y:1e9,d:()=>rope(l,k)});const w=l[l.length-1];if(see(w))list.push({y:w.y,d(){shadow(w.x,w.y,20,4);g.drawImage(ART.weight[k?1:0],Math.round(w.x-22),Math.round(w.y-65))}})});
  for(const o of STONES)if(see(o))list.push({y:o.y,d(){shadow(o.x,o.y,10,3);g.drawImage(WAY,Math.round(o.x-WAY.width/2),Math.round(o.y-WAY.height+1));if(awake(o)){g.globalAlpha=.25+Math.sin(time*2.5)*.1;disc(g,'#7fe3f0',o.x,o.y-33,9,9);g.globalAlpha=1}else ctext('ASLEEP',o.x,o.y-48,'#e8f4e0')}});
  for(const n of[...PEOPLE,...GUARDS])if(see(n))list.push({y:n.y,d(){n.dir=dialog?.npc===n||near(n,46)?face_(n):'down';shadow(n.x,n.y,6);const im=n.sprite[n.dir][0],x=Math.round(n.x-im.width/2),y=Math.round(n.y-im.height+2);g.drawImage(im,x,y);if(GUARDS.includes(n)&&n.dir!=='up'){R(g,O,n.x-5,y+4,10,9);R(g,'#c9bfa6',n.x-4,y+5,8,7);R(g,'#8a3a34',n.x-4,y+5,2,4);R(g,'#8a3a34',n.x+2,y+5,2,4);R(g,O,n.x-2,y+8,1,1);R(g,O,n.x+1,y+8,1,1)}}});
  for(const c of CHESTS){const open=f2.taken(c);if(see(c)&&(open||!c.hidden||near(c,60)))list.push({y:c.y,d:()=>f2.chestArt(c,open)})}
  for(const n of NODES)if(n.cd<=0&&see(n))list.push({y:n.y,d:()=>f2.nodeArt(n)});
  if(see(STAIRS))list.push({y:STAIRS.y,d:()=>arch(STAIRS.x,STAIRS.y,true,'#ffd45e')});
  if(see(SPIRE,240))list.push({y:SPIRE.y,d(){const x=Math.round(SPIRE.x-75),y=Math.round(SPIRE.y-229);if(hides(P,SPIRE,62,200))g.globalAlpha=.45;g.drawImage(ART.spire[isOpen()&&sunk<.5?1:0],x,y);g.globalAlpha=1;
    WINDOWS.forEach(([a,b],i)=>{if(!lit(i))return;if(S.boss)i=(i+Math.floor(time*.45))%5;g.globalAlpha=.24+Math.sin(time*2+i)*.08;disc(g,LANDS[i].col,x+a,y+b,14,14);g.globalAlpha=1;disc(g,LANDS[i].col,x+a,y+b,6,6);disc(g,'#fff',x+a-1,y+b-1,2,2)});if(isOpen()&&sunk<.5){g.globalAlpha=.25+Math.sin(time*3)*.1;disc(g,'#a8e6ff',x+75,y+196,16,28);g.globalAlpha=1}}});
  window.Lands?.scene(list);for(const o of FIRES)if(see(o))list.push({y:o.y,d(){const w=Math.sin(time*9)*1.5,{x,y}=o;shadow(x,y,11,4);R(g,O,x-9,y-5,19,6);R(g,'#77727f',x-8,y-4,17,4);disc(g,'#ff7a3a',x,y-11,5,6+w|0);disc(g,'#ffd45e',x,y-9,3,4)}})}
function feet(o,w){const x=Math.round(o.x),y=Math.round(o.y),s=Math.sin(time*5+o.x*.1)>0?1:0;g.globalAlpha=.55;R(g,'#3d6e5a',x-w,y,w*2,2);g.globalAlpha=.8;R(g,'#a9cdbc',x-w-s,y-1,4,1);R(g,'#a9cdbc',x+w-3+s,y-1,4,1);g.globalAlpha=1}
/* mist: one soft tile, drawn twice at different speeds. Thick over the lake, thin elsewhere, never thick enough to hide a warning */
let MIST=null;
function mist(cx,cy){if(!MIST){const n=128,[c,x]=mk(n,n),im=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const w=(a,b)=>{const u=i/n,v=j/n,p=(q,r)=>vn(q*a,r*b);return mix(mix(p(u,v),p(u-1,v),u),mix(p(u,v-1),p(u-1,v-1),u),v)},k=w(4,5)*.7+w(9,11)*.3,o=(j*n+i)*4;im.data[o]=205;im.data[o+1]=226;im.data[o+2]=216;im.data[o+3]=clamp((k-.4)*4,0,1)*5*51|0}x.putImageData(im,0,0);MIST=c}
  const a=tx_(cx+VW/2),b=(cy+VH/2)/T,r=mid(a,b),l=landAt(a,b),k=clamp(1-(r-LAKE)/14,0,1)*(S.boss?.12:isOpen()?.5:1),low=l===1?.9:l===0?.35:l===3?.5:.08,s=256;for(const[v,q,a]of[[7,.9,.03+.1*low+.14*k],[-11,1.1,.02+.08*low+.1*k]]){g.globalAlpha=a;const w=l===3?4:1,ox=(((cx*q+time*v*w)%s)+s)%s,oy=(((cy*q+time*v*.3)%s)+s)%s;for(let y=-oy;y<VH;y+=s)for(let x=-ox;x<VW;x+=s)g.drawImage(MIST,Math.round(cx+x),Math.round(cy+y),s,s)}g.globalAlpha=1}
/* the air of each land: fireflies, bubbles of light, embers, wind, blowing sand */
const AIR=[['#e6f59a',5,22,2,1],['#a8e6ff',4,26,2,2],['#ff9a5a',9,34,2,2],['#eef4fa',150,8,16,1],['#fff0c4',90,10,7,1]];
function shade(cx,cy){if(!P.dead&&P.state!=='leap'&&wet(P.x,P.y))feet(P,7);for(const e of f2.state.enemies)if(!e.dead&&!e.motion&&Math.abs(e.x-cx-VW/2)<VW&&Math.abs(e.y-cy-VH/2)<VH&&wet(e.x,e.y))feet(e,e.r+2);
  mist(cx,cy);const[c,v,w,q,h]=AIR[landAt(tx_(cx+VW/2),(cy+VH/2)/T)];for(let i=0;i<18;i++){const s=v*(1+hsh(i,3)*1.2),x=cx+((hsh(i,1)*900+time*s-cx*.9)%(VW+20)+VW+20)%(VW+20)-10,y=cy+((hsh(i,2)*700+Math.sin(time*.6+i)*w-cy*.9)%(VH+20)+VH+20)%(VH+20)-10,a=Math.sin(time*1.4+i*2);if(a>0){g.globalAlpha=a*(v>50?.4:.7);R(g,c,x,y,q,h)}}g.globalAlpha=1;
  if(dark>0){g.globalAlpha=Math.min(1,dark);R(g,'#0c0812',cx-8,cy-8,VW+16,VH+16);g.globalAlpha=1}}
function draw(){if(!outdoors()||dialog||P.dead||f2.state.fade)return;window.Lands?.draw();const s=spot();if(s)prompt_(s.s?'['+K('interact')+'] '+s.s:s.note,s.o.x,s.o.y-s.dy)}

/* ---------- map ---------- */
const FOGN=10,MW=Math.ceil(W/FOGN),MH=Math.ceil(H/FOGN),known=(i,j)=>!!((S.map[j]||0)&(1<<i));
const TINT=[['#1f4530','#275238','#a3a468'],['#46684a','#4e7250','#94a474'],['#7c382a','#8a4232','#d48860'],['#56627a','#626e84','#b6bdc2'],['#a87842','#b8864a','#f2d28c']];
function mapArt(){const im=mk(W,H);full=im[0];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=px(i+.5),Y=(j+.5)*T,q=kind(i+.5,j+.5),t=TINT[landAt(i+.5,j+.5)];if(q===4)continue;R(im[1],read(G,X,Y)>0?[t[hsh(i,j)<.5?0:1],'#326876','#141d1f','#e4e4dc'][q]:mid(i,j)<ISLE?'#9098b8':read(A,X,Y)>.5?'#4a8a88':t[2],i,j)}
  for(const[x,y,w,h]of[[KEEP.x,KEEP.y,17,8],...['log','heron','clay','wind','palm','thorn'].flatMap(id=>[[-5,-3],[5,-4],[-4,5]].map(o=>{const p=by(id,...o);return[p.x,p.y,4,3]}))])R(im[1],'#6b4a35',Math.round(tx_(x)-w/2),Math.round(y/T-h),w,h);MAPC=mk(W,H);reveal()}
function reveal(){if(!MAPC)return;const x=MAPC[1];x.clearRect(0,0,W,H);for(let j=0;j<MH;j++)for(let i=0;i<MW;i++)if(known(i,j))x.drawImage(full,i*FOGN,j*FOGN,FOGN,FOGN,i*FOGN,j*FOGN,FOGN,FOGN)}
function explore(){if((wait-=1)>0)return;wait=15;const tx=tx_(P.x),ty=P.y/T;let n=0;for(let j=0;j<MH;j++)for(let i=0;i<MW;i++)if(!known(i,j)&&Math.hypot((i+.5)*FOGN-tx,(j+.5)*FOGN-ty)<11){S.map[j]=(S.map[j]||0)|1<<i;n++}if(n)reveal()}
function map(x,y,w,h){if(!G)build();const big=w>60&&!window.Chart?.small,n=big?2:1,k=Math.min(w/W,h/H),mw=Math.round(W*k),mh=Math.round(H*k),ox=x+(w-mw)/2,oy=y+(h-mh)/2;R(g,'#12241c',x,y,w,h);if(big){disc(g,'#1c3428',ox+mw/2,oy+mh/2,mw/2*.96|0,mh/2*.96|0);for(let i=0;i<5;i++){const a=(18+i*72)*DEG;for(let r=LAKE;r<RIM-4;r+=2)R(g,'#2c4a3c',ox+(C0+Math.cos(a)*r)*k,oy+(C0+Math.sin(a)*r)*k,1,1)}disc(g,'#24505c',ox+C0*k,oy+C0*k,LAKE*k|0,LAKE*k|0)}g.drawImage(MAPC[0],ox,oy,mw,mh);
  const seen=o=>known(tx_(o.x)/FOGN|0,o.y/T/FOGN|0),dot=(o,c,n)=>{const a=ox+tx_(o.x)*k,b=oy+o.y/T*k;R(g,O,a-n,b-n,n*2+1,n*2+1);R(g,c,a-n+1,b-n+1,n*2-1,n*2-1)};
  if(isDown())R(g,'#a07e60',ox+BRIDGE.x0*k,oy+BRIDGE.y0*k,(BRIDGE.x1-BRIDGE.x0)*k,Math.max(1,2.8*k));if(seen(STAIRS))dot(STAIRS,'#c98af0',n);for(const o of STONES)if(awake(o))dot(o,'#7fe3f0',n);if(big)dot({x:px(C0),y:C0*T},isOpen()?'#ffd45e':'#8f97ba',3);
  if(big){const t=window.Guide?.mode!=='off'&&window.Guide?.goal();if(t)dot(t,'#a5e27a',3);const tag=(s,a,b,c='#fff8e7')=>{const e=tw(s)/2+3;ctext(s,clamp(ox+a*k,ox+e,ox+mw-e),oy+b*k,c,'#1c2a1c')};tag('HEARTSPIRE',C0,C0+8);LANDS.forEach((l,i)=>{if(S.seen.includes('land_'+l.id)){const[a,b]=pol(i,0,56);tag(l.name.replace(/^THE /,''),a,b-(i===3?-6:16))}});for(const p of PLACES)if(['land','log','keep','thorn',...CAMPS].includes(p.id)&&seen(at(p.x,p.y)))tag(p.name.replace(/^THE /,''),p.x,p.y+5)}
  if(big)for(const e of f2.state.enemies)if((ELITES[e.elite]||e.boss2)&&!e.dead&&seen(e))dot(e,'#ff5747',2);window.Together?.dots?.(dot,big?3:2);dot(P,'#fff',big?3:2)}
function bigMap(){buttons=[];const h=VH-24,w=Math.min(VW-170,Math.round(h*W/H)),x=(VW-w)/2-30|0,y=16;g.globalAlpha=.75;R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;panel(x-4,y-4,w+8,h+8);map(x,y,w,h);ctext('FLOOR 6: THE BROKEN WHEEL',VW/2,3,'#ffd45e','#2b1a22');
  panel(x+w+6,y+2,68,92);[['#fff','YOU'],['#a5e27a','YOUR GOAL'],['#7fe3f0','WAYSTONE'],['#ff5747','STRONG FOE'],['#c98af0','STAIRS'],[isOpen()?'#ffd45e':'#8f97ba','THE TOWER']].forEach(([c,l],i)=>{const a=x+w+12,b=y+8+i*12;R(g,O,a-1,b-1,7,7);R(g,c,a,b,5,5);text(l,a+10,b,'#5a3526',null)});text('DARK: NOT SEEN',x+w+12,y+82,'#8a7661',null);button(x+w+12,y+h-16,50,13,'CLOSE',()=>openMenu('map'))}
drawMenu=function(){if(menu!=='f6way')return base.drawMenu();
  buttons=[];const go=fn=>()=>{menu=null;f2.fade(fn)},list=[...STONES.filter(awake).map(o=>[o.name,()=>f2.place(o.x,o.y+16,'down'),near(o,30)]),['LAMPLIGHT YARD, FLOOR 5',Floor5.wake],['THE FIRST LANDING, FLOOR 4',Floor4.wake],['LANTERN CAMP, FLOOR 3',Floor3.wake],['MOSSBELL, FLOOR 2',()=>f2.goto(f2.stones[0].x,f2.stones[0].y+16)],['FIRSTLIGHT, FLOOR 1',null]],q=VH<250?15:17,[x,y]=frameMenu('WAYSTONE',220,38+list.length*q);
  list.forEach(([s,fn,on],i)=>button(x+20,y+28+i*q,180,q-3,on?s+' - YOU ARE HERE':s,on?()=>{}:fn?go(fn):Returns.down))};

/* ---------- save: one optional block, every field with a default ---------- */
const words=(v,ok)=>Array.isArray(v)?[...new Set(v.filter(ok))]:[];
function load(d){S=blank();S.boss=d?.boss===true;S.ropes=words(d?.ropes,n=>n===0||n===1);S.bridge=d?.bridge===true||S.ropes.length>1;S.lands=words(d?.lands,id=>LANDS.some(l=>l.id===id));S.open=d?.open===true&&S.lands.length>4;S.secrets=words(d?.secrets,s=>typeof s==='string');S.elites=words(d?.elites,id=>Object.hasOwn(ELITES,id));S.stones=words(d?.stones,id=>STONES.some(o=>o.id===id));S.seen=words(d?.seen,s=>typeof s==='string');
  /* without `wheel` the map is from before the floor was round: what had been seen no longer fits */
  if(Array.isArray(d?.map)&&d.wheel===1)S.map=Array.from({length:MH},(_,j)=>(Number.isInteger(d.map[j])?d.map[j]:0)&0xfffffff);sunk=drop=dark=want=0;shown=5;rising=true;window.Lands?.load(d?.tasks);window.Heart?.load(d?.heart);if(G)reveal()}
/* index.html#floor6: a look around from the current save, at level 19 or more; #floor6open shows how the tower opens. dual.js has switched all saving off */
function startTrial(){const m=SaveSys.compose().main;setProgress({...m,lv:Math.max(19,m.lv||1),inv:{...m.inv,potion:Math.max(6,inv.potion||0)}});P.hp=P.max;f2.save().floor2BossDefeated=true;Floor3.state.boss=Labyrinth.state.boss=Floor4.state.boss=Floor5.state.boss=true;for(const s of['arrival','warden','door'])if(!Floor3.state.seen.includes(s))Floor3.state.seen.push(s);for(const F of[Floor4,Floor5])if(!F.state.seen.includes('arrival'))F.state.seen.push('arrival');load(null);if(!f2.state.on)f2.enter();enter();if(location.hash!=='#floor6'){S.seen.push('arrival');S.lands=LANDS.map(l=>l.id)}if(location.hash==='#heartspire'){S.open=true;Heart.enter()}}
return{inside,outdoors,startTrial,blocked:blocked_,sees,safe,hush:()=>false,name:name_,ground,scene,shade,draw,map,bigMap,chart:()=>({W,H,n:FOGN,rows:S.map,nx:MW}),cam:camAt,arrive,enter,wake,quests,rows,landmarks,load,save:()=>({...S,wheel:1,tasks:window.Lands?.save(),heart:window.Heart?.save(),map:Array.from({length:MH},(_,j)=>S.map[j]||0)}),reset:()=>load(null),
  get known(){return S.seen.includes('arrival')},get state(){return S},get shop(){return(PEOPLE.filter(n=>n.job==="shop").sort((a,b)=>Math.hypot(P.x-a.x,P.y-a.y)-Math.hypot(P.x-b.x,P.y-b.y))[0].name+"'S STALL").toUpperCase()},get smith(){return"HARROW'S FORGE"},at,wet,kind,landAt,lands:LANDS,cleared,clearLand,spire:SPIRE,docks,segs:SEGS,places:PLACES,stones:STONES,chests:CHESTS,nodes:NODES,weights:WEIGHTS,people:PEOPLE,guards:GUARDS,elites:ELITES,crew,along,beside,get down(){return isDown()},stairs:STAIRS,keep:KEEP,nodesAt:N,W,H,X0,arena:null};
})();
