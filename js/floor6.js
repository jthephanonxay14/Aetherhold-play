/* Floor 6, Mirewood: marsh and jungle around a lake that is never without mist. Same interface as floor5.js, on Floor 2's engine.
   Part 1: the land, two villages, the bridge, travel, map and saving. Foes, the dungeon and the quests come later. */
window.Floor6=(()=>{
const f2=window.floor2,X0=-110000,W=224,H=184,O='#2b1a22',CELL=8,GW=W*T/CELL,GH=H*T/CELL,STR=GW+1;
const px=x=>X0+x*T,at=(x,y)=>({x:px(x),y:y*T}),near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r,mix=(a,b,k)=>a+(b-a)*k;
const inside=()=>f2.state.on&&P.x<-100000,outdoors=inside,say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};
const blank=()=>({boss:false,bridge:false,ropes:[],secrets:[],elites:[],stones:[],seen:[],map:[]});
let S=blank();
const hsh=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
function vn(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}

/* ---------- the plan: crossings (N), the ways between them (EDGES), and the open spots (PLACES), in tiles ---------- */
const N={L:[178,160],a:[161,156],H:[140,146],bb:[118,151],c:[95,152],d:[70,161],e:[44,151],f:[25,132],g:[41,112],h:[64,125],s1:[112,114.5],s2:[82,92],s3:[112,69.5],s4:[142,92],
  j:[180,138],k:[202,120],l:[186,103],m:[163,113],n:[23,90],o:[45,79],p:[21,60],q:[36,41],z:[58,37],V:[58,20],r:[81,30],t:[91,48],u:[69,64],v:[119,36],w:[146,55],x:[139,22],A:[154,38],B:[172,38],F:[191,36],y:[199,66],yy:[188,80]};
const EDGES=['L-a','a-H','H-bb','bb-c','c-d','d-e','e-f','f-g','g-h','h-c','h-s2','bb-s1','L-j','j-k','k-l','l-m','m-s4','m-s1','s4-w','w-s3','s3-t','t-u','u-s2','u-o','o-n','n-g','o-p','p-q','q-z','z-V','z-r','r-t','r-v','v-x','v-s3','x-A','w-A','B-F','F-y','y-yy'].map(s=>s.split('-'));
const LAKE=[112,92,27,20],lakeD=(x,y)=>{const a=(x-LAKE[0])/LAKE[2],b=(y-LAKE[1])/LAKE[3],r=Math.hypot(a,b)||.001;return(r-1)*Math.hypot(x-LAKE[0],y-LAKE[1])/r};
const gorgeX=y=>163+Math.sin(y*.13)*1.2,BRIDGE={x0:157.6,x1:168.2,y0:36.7,y1:39.5},onBridge=(x,y)=>x>BRIDGE.x0&&x<BRIDGE.x1&&y>BRIDGE.y0&&y<BRIDGE.y1;
const PLACES=[{id:'land',name:'ROOTSTAIR',n:'L',r:8,dry:6},{id:'log',name:'LOGHAVEN',n:'H',r:13,dry:13},{id:'low',name:'THE LOW FEN',n:'c',r:10,dry:0},{id:'drowned',name:'THE DROWNED TREES',n:'e',r:10,dry:0},
  {id:'giants',name:'THE FALLEN GIANTS',n:'g',r:11,dry:5},{id:'reeds',name:'WHISPERING REEDS',n:'k',r:9,dry:0},{id:'caps',name:'THE CAP GARDEN',n:'p',r:8,dry:4},{id:'pool',name:'LILY COURT',n:'r',r:8.5,dry:0},
  {id:'thorn',name:'THE STAKED VILLAGE',n:'V',r:10,dry:10},{id:'gate',name:'THE CHAIN HEAD',n:'A',r:6,dry:6},{id:'far',n:'B',r:4.6,dry:5},{id:'keep',name:'THE GREEN KEEP',n:'F',r:13,dry:13},{id:'ledge',n:'yy',r:5.5,dry:5},{id:'shelf',n:'v',r:7,dry:3},{id:'hol',n:'o',r:8,dry:0},{id:'bend',n:'j',r:6.5,dry:3},{id:'mid',n:'h',r:7.5,dry:0},{id:'marl',n:'l',r:7,dry:3}]
  .map(p=>({...p,x:N[p.n][0],y:N[p.n][1]}));
const place=id=>PLACES.find(p=>p.id===id);
/* every way bends a little. The middle of it is always dry (user's rule: nobody has to wade the whole time) */
const SEGS=EDGES.flatMap(([a,b],i)=>{const A=N[a],B_=N[b],l=Math.hypot(B_[0]-A[0],B_[1]-A[1]),nx=-(B_[1]-A[1])/l,ny=(B_[0]-A[0])/l,k=Math.max(2,Math.round(l/5)),am=Math.min(2.4,l*.09)*(i%2?1:-1),pts=[];
  for(let s=0;s<=k;s++){const u=s/k,o=Math.sin(u*Math.PI*(l>26?2:1))*am;pts.push([mix(A[0],B_[0],u)+nx*o,mix(A[1],B_[1],u)+ny*o])}
  const w=a==='z'&&b==='V'?2.6:3.5+(i%3)*.35;return pts.slice(1).map((q,s)=>({a:pts[s][0],b:pts[s][1],p:q[0],q:q[1],w,e:i,k:s/k}))});
const along=(a,b,k)=>{const i=EDGES.findIndex(e=>e[0]===a&&e[1]===b),l=SEGS.filter(s=>s.e===i),d=k*l.length,s=l[Math.min(l.length-1,d|0)],u=Math.min(1,d-(d|0)+(d>=l.length?1:0));return[mix(s.a,s.p,u),mix(s.b,s.q,u),(s.p-s.a),(s.q-s.b)]};
const beside=(a,b,k,off)=>{const[x,y,u,v]=along(a,b,k),l=Math.hypot(u,v)||1;return[x-v/l*off,y+u/l*off]};
const RIDGES=[[132,112,150,132],[92,112,82,136],[60,96,78,78],[92,72,103,55],[150,76,176,62],[206,92,218,60],[8,108,30,100],[60,46,40,60],[124,8,128,28]];

const STAIRS=at(178,154.6),FIRE_AT=at(140,146.5),STALL=at(133.6,141.4),ANVIL=at(146.6,141.2),KEEP=at(191,30),GATEV={x:px(58),y:28*T};
const STONES=[{id:'land',name:'ROOTSTAIR',...at(173,158)},{id:'log',name:'LOGHAVEN',...at(140,140.4)},{id:'shore',name:'MISTSHORE',...at(79.4,90.5)},{id:'caps',name:'THE CAP GARDEN',...at(18.4,58.4)},{id:'gate',name:'THE CHAIN HEAD',...at(151.4,35.2)},{id:'keep',name:'THE GREEN KEEP',...at(181.6,36)}];
const awake=o=>o.id==='land'||S.stones.includes(o.id);
/* the bridge hangs on two stone weights, far from it. Their ropes run along the ways on posts: whoever follows a rope finds one */
const WEIGHTS=[{id:0,...at(121.6,31.6)},{id:1,...at(166,110)}];
const ROPES=[[['x','A'],['v','x']],[['w','A'],['s4','w'],['m','s4']]].map((ways,i)=>[...ways.flatMap(([a,b],n)=>[.8,.55,.3,.05].slice(n?0:0).map(k=>{const[x,y]=beside(a,b,k,n%2?-2.5:-2.5);return at(x,y)})),WEIGHTS[i]]);
const CHESTS=[{id:'m1',...at(188,83.4),hidden:true,col:1100,gpotion:3,hushsilver:7,xp:1300},{id:'m2',...at(16,55),hidden:true,col:900,gpotion:2,moonbloom:4,xp:1000},{id:'m3',...at(37,146.4),hidden:true,col:900,potion:4,lampsilk:5,xp:1000},{id:'m4',...at(207,115),hidden:true,col:900,gpotion:2,briarsteel:5,xp:1000},
  {id:'m5',...at(34.6,106.4),hidden:true,col:1000,hushsilver:5,xp:1100},{id:'m6',...at(201.8,33.4),col:1200,gpotion:3,elderbark:6,xp:1300},{id:'m7',...at(87,25.4),hidden:true,col:900,mistpelt:5,xp:1000},{id:'m8',...at(70,122),hidden:true,col:800,potion:4,ironbark:6,xp:900}];
const KINDS=['thornleaf','moonbloom','hushsilver','elderbark','glowcap','lampsilk','ironbark','mistpelt'].filter(k=>ITEMS[k]);
const NODES=EDGES.map((e,i)=>({e,i})).filter(({e,i})=>i%2===0&&!e.includes('V')&&!e.includes('L')).map(({e,i},n)=>{const[x,y]=beside(e[0],e[1],.46,n%2?1.9:-1.9);return{type:KINDS[n%KINDS.length],...at(x,y),cd:0,f3:true}});
f2.nodes.push(...NODES);f2.chests.push(...CHESTS);

/* people: two villages. Loghaven trades, the Staked Village lets nobody in who is not dressed as one of them */
const who=(name,x,y,cols,lines,job)=>({name,...at(x,y),sprite:f2.dress(...cols),lines,job,dir:'down',walking:false});
const PEOPLE=[who('Ysolde',134.8,143,['#6b4a35','#8f6a48','#5f8a5a','#c9a24a'],['Shoes off if you want them dry by spring. Otherwise, what can I sell you?','The marsh gives everything back sooner or later. That is most of my stock.','Keep to the raised ground. It was somebody\'s road once, and it still holds.'],'shop'),
  who('Harrow',145,142.6,['#2b1a22','#4a3038','#7a5236','#3f5a35'],['Damp iron is bad iron. So my fire never goes out. Not once.','These logs were lying here before the town was. We only pushed them together.','Good boots, a sharp edge, and no hurry. That is how you get old in a marsh.'],'smith'),
  who('Old Bristow',137.4,149.6,['#c9c2b8','#e8e2d8','#4f7a6a','#2f5a4a'],['We were one village, you know. Us and the ones behind the stakes. Then came the matter of the keep.','They pulled the bridge up and we never asked why. Now nobody is left who remembers.','I used to row on that lake. One day the mist stopped lifting, and I stopped rowing.']),
  who('Wren',143.4,150,['#a8593a','#d08050','#8aa85a','#5a3a26'],['I can walk the whole wall without touching the ground. Eleven logs are loose. Do not tell Harrow.','Those masks they wear? Bark. Painted bark. I found one floating once.','Follow the big trunks when you are lost. They all fell the same way.'])];
const GUARDS=[who('Stakewarden',55.2,30.6,['#1f2a24','#33443a','#8a3a34','#2b2430'],['Halt. Only our own go in, and I know the face of every mask here.','Turn around, log dweller. There is nothing for you behind these stakes.']),who('Stakewarden',60.8,30.6,['#3a2a20','#55402e','#8a3a34','#2b2430'],['No mask, no gate.','You smell of Loghaven smoke. Go home.'])];

/* ---------- the field: one distance decides walls and picture. Over 0 is closed ---------- */
let G=null,A=null;
function field(){const n=STR*(GH+1);G=new Float32Array(n);A=new Float32Array(n);
  for(let j=0;j<=GH;j++){const y=j/2,row=SEGS.filter(s=>y>Math.min(s.b,s.q)-9&&y<Math.max(s.b,s.q)+9),spots=PLACES.filter(p=>Math.abs(y-p.y)<p.r+9);
    for(let i=0;i<=GW;i++){const x=i/2;let m=9,c=9,dry=0;
      for(const s of row){if(x<Math.min(s.a,s.p)-9||x>Math.max(s.a,s.p)+9)continue;const vx=s.p-s.a,vy=s.q-s.b,k=clamp(((x-s.a)*vx+(y-s.b)*vy)/(vx*vx+vy*vy),0,1),d=Math.hypot(s.a+vx*k-x,s.b+vy*k-y);m=Math.min(m,d-s.w);c=Math.min(c,d)}
      for(const p of spots){const d=Math.hypot(x-p.x,(y-p.y)*1.12);m=Math.min(m,d-p.r);if(p.dry)dry=Math.max(dry,clamp((p.dry+.6-d)*2,0,1))}
      const l=lakeD(x,y);m=Math.min(m,Math.abs(l-2.6)-2.6);m+=(vn(x*.36,y*.36)-.5)*1.5;m=Math.max(m,-l,4-x,x-W+4,6-y,y-H+4);
      if(y<66)m=Math.max(m,3.7-Math.abs(x-gorgeX(y)));
      const o=j*STR+i;G[o]=Math.min(8,m);const pool=clamp((vn(x*.17+5,y*.19)*.7+vn(x*.5,y*.5+8)*.3-.4)*7,0,1),bank=clamp((c-1.35-(vn(x*.7,y*.7+3)-.5)*.7)*2.2,0,1),shore=l>0&&l<5.2?clamp((1.3-l)*1.6,0,1):0;
      A[o]=Math.max(l<5.2?0:pool*bank,shore)*(1-dry)}}}
function read(M,x,y){const a=clamp((x-X0)/CELL,0,GW-.01),b=clamp(y/CELL,0,GH-.01),i=a|0,j=b|0,u=a-i,v=b-j,o=j*STR+i;return mix(mix(M[o],M[o+1],u),mix(M[o+STR],M[o+STR+1],u),v)}
const isDown=()=>S.bridge||!!window.Together?.lent?.("bridge");      // lent: a friend here has lowered it
const tx_=x=>(x-X0)/T,shut=(x,y)=>onBridge(tx_(x),y/T)&&isDown()?false:read(G,x,y)>0,wet=(x,y)=>read(A,x,y)>.5&&!onBridge(tx_(x),y/T);
/* 0 jungle, 1 lake, 2 gorge, 3 rock ridge */
const kind=(x,y)=>{if(lakeD(x,y)<0)return 1;if(y<66&&Math.abs(x-gorgeX(y))<3.75)return 2;for(const[a,b,p,q]of RIDGES){const vx=p-a,vy=q-b,k=clamp(((x-a)*vx+(y-b)*vy)/(vx*vx+vy*vy),0,1);if(Math.hypot(a+vx*k-x,b+vy*k-y)<3.4+vn(x*.4,y*.4)*2.4)return 3}return 0};

const GRID=128,GP=new Map(),GS=new Map(),key=(i,j)=>i*1000+j;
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
function hut(v){const w=74,h=70,[c,x]=mk(w,h);R(x,O,9,32,56,37);for(let i=0;i<9;i++){R(x,BARK[v===2?1:2],10+i*6,33,6,35);R(x,BARK[v===2?2:3],10+i*6,33,1,35)}for(let y=0;y<34;y++){const a=6+y*.95;R(x,O,w/2-a-1,3+y,a*2+2,1);R(x,(v===2?['#4a3a34','#5f4a40','#77604e']:['#5a6a34','#74843f','#94a04e'])[(y+(y>>2))%3],w/2-a,3+y,a*2,1)}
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
function paintArt(){ART={giant:[0,1,2].map(giant),trunk:[0,1].map(trunk),logs:[0,1].map(logs),stake:[0,1].map(stake),gate:gate(),hut:[0,1,2].map(hut),stall:stall(),anvil:anvil(),bush:[0,1,2].map(bush),reeds:[0,1].map(reeds),fern:[0,1].map(fern),pads:[0,1].map(pads),caps:[0,1].map(caps),snag:[0,1].map(snag),post:post(),weight:[weight(false),weight(true)],keep:keep()}}

let MAPC=null,full=null;
function build(){field();paintArt();
  /* Loghaven's wall of fallen logs, open where the two ways come in, and the stakes around the other village */
  const ring=(p,R_,im,w,bh,open)=>{const n=Math.round(TAU*R_*T*.95/w);for(let i=0;i<n;i++){const a=i/n*TAU,x=p.x+Math.cos(a)*R_,y=p.y+Math.sin(a)*R_*.88;if(open.some(o=>Math.hypot(o[0]-x,o[1]-y)<2.7))continue;prop(im[i%2],px(x),y*T,w+2,bh)}};
  const cut=(a,b,p,R_)=>{let best=null,d=1e9;for(let k=0;k<=1;k+=.01){const[x,y]=along(a,b,k),e=Math.abs(Math.hypot(x-p.x,(y-p.y)/.88)-R_);if(e<d){d=e;best=[x,y]}}return best};
  const LOG=place('log'),TH=place('thorn');ring(LOG,11,ART.logs,18,13,[cut('a','H',LOG,11),cut('H','bb',LOG,11)]);ring(TH,8.6,ART.stake,13,12,[[58,27.6]]);prop(ART.gate,GATEV.x,GATEV.y,74,12);
  for(const[x,y,v]of[[132.6,138.6,0],[147.4,138.4,1],[133.4,153,1],[146.8,153.2,0],[54,17.6,2],[62.4,17.4,2],[53.6,24,2]])prop(ART.hut[v],px(x),y*T,56,24);
  prop(ART.stall,STALL.x,STALL.y,52,14);prop(ART.anvil,ANVIL.x,ANVIL.y,42,10);solid(FIRE_AT.x-7,FIRE_AT.y-6,14,8);prop(ART.keep,KEEP.x,KEEP.y,256,34);for(const o of STONES)solid(o.x-8,o.y-7,16,7);for(const o of WEIGHTS)solid(o.x-20,o.y-9,40,9);
  const show=[GATEV,KEEP,STALL,ANVIL,STAIRS,FIRE_AT,...WEIGHTS,...STONES,...PEOPLE,...GUARDS,at(158,39.5),at(163,39.5),at(168,39.5)],crown=(x,y)=>show.some(o=>Math.abs(o.x-x)<(o===KEEP?130:66)&&y>o.y&&y-o.y<140);      // no crown hangs in front of these
  const used=[...STONES,...CHESTS,...NODES,...PEOPLE,...GUARDS,...WEIGHTS,STAIRS,FIRE_AT,STALL,ANVIL],clear=(x,y,r)=>!used.some(o=>Math.hypot(o.x-x,o.y-y)<r)&&Math.hypot(tx_(x)-LOG.x,y/T-LOG.y)>13&&Math.hypot(tx_(x)-TH.x,y/T-TH.y)>11&&!onBridge(tx_(x),y/T);
  /* fallen giants. Each lies beside the way, never across it */
  for(const[x,y]of[[35.4,108],[47.4,116.6],[36.4,118],[48,106.4],[88.4,146.6],[101.6,158.6],[38.4,157],[50.6,145.6],[196.4,126.6],[208,122.4],[40.2,74.6],[50.6,84],[75.6,34.6],[87.6,35.6],[58.6,129.4]]){const X=px(x),Y=y*T;if([-60,-30,0,30,60].every(d=>dryRoad(x+d/T,y-.8)>1.7)&&clear(X,Y,60))prop(ART.trunk[x*5&1],X,Y,122,20)}
  for(const[x,y,v]of[[17,64,0],[25.6,63.4,1],[25,56.4,0],[21,54.4,1],[15.4,61.4,1],[27,59.4,0]])if(dryRoad(x,y)>1.3&&clear(px(x),y*T,20))prop(ART.caps[v],px(x),y*T,10,6);
  for(let i=0;i<9;i++){const a=i*2.4,x=N.e[0]+Math.cos(a)*(4+i*.5),y=N.e[1]+Math.sin(a)*(3.4+i*.4);if(dryRoad(x,y)>1.7&&clear(px(x),y*T,26)&&!shut(px(x),y*T))prop(ART.snag[i&1],px(x),y*T,10,6)}
  for(let j=0;j<H;j+=2)for(let i=0;i<W;i+=2){const tx=i+hsh(i,j+7)*2,ty=j+hsh(i+7,j)*2,x=px(tx),y=ty*T,e=read(G,x,y),k=hsh(i+3,j+11),q=kind(tx,ty),a=read(A,x,y);
    if(e>1.1&&e<6&&q===0){if(k<.17&&!crown(x,y))prop(ART.giant[k*17|0],x,y);else if(k<.6)prop(ART.bush[k*30%3|0],x,y)}
    else if(e<-.5&&clear(x,y,26)){if(a>.6){if(k<.28)prop(ART.reeds[k<.14?0:1],x,y);else if(k<.4)prop(ART.pads[k<.34?0:1],x,y,0,0,{flat:1})}else if(a<.1&&k<.22&&dryRoad(tx,ty)>1.2)prop(ART.fern[k<.11?0:1],x,y);else if(k>.955&&e<-1.6&&!crown(x,y)&&Math.hypot(tx-N.F[0],ty-N.F[1])>13&&dryRoad(tx,ty)>2.4)prop(ART.giant[j%3],x,y,24,9)}}
  mapArt()}
const dryRoad=(x,y)=>SEGS.reduce((m,s)=>{const vx=s.p-s.a,vy=s.q-s.b,k=clamp(((x-s.a)*vx+(y-s.b)*vy)/(vx*vx+vy*vy),0,1);return Math.min(m,Math.hypot(s.a+vx*k-x,s.b+vy*k-y))},99);

/* ---------- ground: painted in 128 px pieces when they first come into view, one ahead per frame, then kept ---------- */
const TILE=128,GROUND=new Map(),FACE=48,PAL={};
for(const[k,l]of Object.entries({leaf:LEAF,bark:BARK,mud:['#4a3a2c','#5c4a36','#6e5a40','#82704e'],moss:['#3f6636','#527c3f','#6a964c','#86ad5c'],mire:['#24483f','#2f5a4c','#3d6e5a','#55886c'],lake:['#1d4654','#255564','#326876','#4b8590'],rock:['#6e7068','#8f9086','#adada0','#c9c8b8','#e4e2d2'],pit:['#0e1416','#141d1f','#1c2829'],flag:['#6a6f60','#858a78','#9ba08c'],foam:['#a9cdbc']}))PAL[k]=l.map(s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)));
const begin=(i,j)=>{const[c,x]=mk(TILE,TILE);return{i,j,c,x,im:x.createImageData(TILE,TILE),b:0}};
/* paints some rows of a piece. True once it is finished */
function paint(job,rows){const{i:ci,j:cj,c,x,im}=job,Q=im.data,to=Math.min(TILE,job.b+rows),ox=X0+ci*TILE,oy=cj*TILE,cl=(X,Y)=>read(G,X,Y)>0,K=place('keep');
  for(let b=job.b;b<to;b++)for(let a=0;a<TILE;a++){const X=ox+a,Y=oy+b,tx=tx_(X),ty=Y/T,e=read(G,X,Y),gr=hsh(X>>1,Y>>1);let col,s_=1;
    if(e>0){const q=kind(tx,ty);
      if(q===1){const v=vn(tx*.5,ty*1.1)*.7+vn(tx*1.7,ty*3)*.3;col=PAL.lake[clamp(Math.round(v*3-e*.12+(e<.3?1:0)+(gr-.5)*.3),0,3)];if(e<.16&&vn(tx*3,ty*3)>.4)col=PAL.foam[0]}
      else if(q===2){const d=3.75-Math.abs(tx-gorgeX(ty));col=d<.9?PAL.rock[clamp(Math.round(2-d*2+vn(tx*3,ty*1.4)*1.6),0,3)]:PAL.pit[clamp(Math.round(2.4-d*.8+vn(tx,ty*.6)),0,2)]}
      else{let d=0;if(e<4)while(d<FACE&&cl(X,Y+d))d+=3;else d=FACE;const face=d<FACE&&kind(tx,ty+d/T)!==1;
        if(q===3){const v=vn(tx*1.3+ty*.5,ty*.9-tx*.3)+vn(tx*3.4,ty*2.6)*.4;col=PAL.rock[clamp(Math.round(v*3.1+(face?-1.1+d/FACE:.4)+(gr-.5)*.5),0,4)]}
        else if(face){const v=vn(tx*4.2,ty*.45)+vn(tx*1.2,3)*.3,drip=FACE-6-vn(tx*2,1)*22;col=d>drip?PAL.leaf[clamp(Math.round(1+v*2),0,4)]:v>.72?PAL.leaf[1]:PAL.bark[clamp(Math.round(v*3.2-.4),0,3)];if(d<5)col=PAL.bark[0]}
        else{const h=(p,r)=>vn(p*.7,r*.85)*.62+vn(p*2,r*2.3)*.38,v=h(tx,ty),l=v-h(tx-.18,ty-.3);col=PAL.leaf[clamp(Math.round(v*2.4+l*7+(gr-.5)*.7+.3),0,5)]}}}
    else{const w=read(A,X,Y),n=vn(tx*1.2,ty*1.2),court=Math.hypot(tx-K.x,(ty-K.y)*1.1)+(n-.5)*4<10;let up=0;while(up<12&&!cl(X,Y-up))up+=3;
      if(w>.5){col=PAL.mire[clamp(Math.round(n*2.2+(gr-.5)*.6+(w<.7?1:0)),0,3)];if(w<.56&&gr<.6)col=PAL.foam[0]}
      else if(court){const r=Math.floor(ty/.9),u=tx/1.3+(r&1)*.5,i=Math.floor(u);col=u-i<.08||ty/.9-r<.1||hsh(i,r)<.12?PAL.moss[gr<.5?0:1]:PAL.flag[hsh(i,r+3)*3|0]}
      else if(w>.28)col=PAL.mud[gr<.6?0:1];
      else{const g_=vn(tx*.8+4,ty*.8)*.65+vn(tx*2.6,ty*2.6)*.35;col=g_>.46?PAL.moss[clamp(Math.round((g_-.4)*7+(gr-.5)*1.1),0,3)]:PAL.mud[clamp(Math.round(n*2+(gr-.5)*.8+1),0,3)]}
      if(up<12)s_=.64+.36*up/12;else if(e>-.4)s_=.88}
    const o=(b*TILE+a)*4;Q[o]=col[0]*s_;Q[o+1]=col[1]*s_;Q[o+2]=col[2]*s_;Q[o+3]=255}
  job.b=to;if(to<TILE)return false;x.putImageData(im,0,0);GROUND.set(key(ci,cj),c);if(job===half_)half_=null;return true}
let half_=null;
const XN=Math.ceil(W*T/TILE),YN=Math.ceil(H*T/TILE);
function ground(){if(!G)build();const cx=Math.round(cam.x),cy=Math.round(cam.y);
  for(let j=Math.max(0,Math.floor((cy-4)/TILE));j<=Math.min(YN-1,Math.floor((cy+VH+4)/TILE));j++)for(let i=Math.max(0,Math.floor((cx-4-X0)/TILE));i<=Math.min(XN-1,Math.floor((cx+VW+4-X0)/TILE));i++){const k=key(i,j);if(!GROUND.has(k))paint(half_&&half_.i===i&&half_.j===j?half_:begin(i,j),TILE);g.drawImage(GROUND.get(k),X0+i*TILE,j*TILE)}
  planks(cx,cy);ripples(cx,cy)}
function ahead(){if(!G)return;if(half_){paint(half_,16);return}const cx=Math.floor((P.x-X0)/TILE),cy=Math.floor(P.y/TILE);let best=null,bd=1e9;for(let j=Math.max(0,cy-4);j<=Math.min(YN-1,cy+4);j++)for(let i=Math.max(0,cx-6);i<=Math.min(XN-1,cx+6);i++)if(!GROUND.has(key(i,j))){const d=(i-cx)**2+(j-cy)**2*1.8;if(d<bd){bd=d;best=[i,j]}}if(best)half_=begin(...best)}
/* the bridge: down it is planks over the gorge, up it is two halves standing at the edges */
let drop=0;
function planks(cx,cy){const x0=px(BRIDGE.x0)+8,x1=px(BRIDGE.x1)-8,y0=BRIDGE.y0*T-3,h=(BRIDGE.y1-BRIDGE.y0)*T+6;if(x1<cx||x0>cx+VW||y0+h<cy-60||y0>cy+VH)return;
  const k=isDown()?1-drop:0,half=(x1-x0)/2,l=Math.round(half*k);
  for(const s of[0,1]){const a=s?x1-l:x0;if(l>2){R(g,O,a,y0-1,l,h+2);for(let i=0;i<l;i+=6)R(g,BARK[2+(i/6&1)],a+i,y0,5,h);R(g,BARK[4],a,y0,l,2);R(g,BARK[1],a,y0+h-2,l,2)}
    if(k<1){const q=Math.round(46*(1-k)),b=s?x1-10:x0;R(g,O,b,y0+h-q-6,11,q+6);for(let i=0;i<q;i+=6)R(g,BARK[2+(i/6&1)],b+1,y0+h-q-5+i,9,5)}}
  for(const a of[x0-3,x1-3])for(const b of[y0-2,y0+h-2]){R(g,O,a,b-12,7,16);R(g,STONE[2],a+1,b-11,5,14);R(g,STONE[4],a+1,b-11,5,2)}}
function ripples(cx,cy){const q=18,i0=Math.floor((cx-X0)/q),j0=Math.floor(cy/q),i1=Math.ceil((cx+VW-X0)/q),j1=Math.ceil((cy+VH)/q);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const h=hsh(i,j);if(h>.6)continue;const x=X0+(i+hsh(i+9,j))*q,y=(j+hsh(i,j+9))*q,lake=lakeD(tx_(x),y/T)<-.6;if(!lake&&(read(A,x,y)<.7||read(G,x,y)>-.3))continue;const t=(time*(lake?.18:.28)+h*9)%1;
    if(!lake&&h<.14){g.globalAlpha=.5*(1-t);const r=2+t*5|0;R(g,'#a9cdbc',x-r,y,2,1);R(g,'#a9cdbc',x+r,y,2,1);R(g,'#a9cdbc',x-r/2,y-r/2,r,1);R(g,'#a9cdbc',x-r/2,y+r/2,r,1)}      /* a bubble has come up */
    else{g.globalAlpha=Math.sin(t*Math.PI)*.32;R(g,lake?'#8fbcc0':'#7fae92',x+t*8,y,4+h*12|0,1)}}g.globalAlpha=1}

/* ---------- foes come with the next part ---------- */
function arrive(){drop=0}

/* ---------- travel, people and things to use ---------- */
const enter=()=>{f2.place(STAIRS.x,STAIRS.y+38,'down');f2.state.area=name_();banner={s:'FLOOR 6: MIREWOOD',t:-1,small:true,col:'#a5e27a'};save()};
const wake=()=>{if(!f2.state.on)f2.enter();f2.place(STONES[0].x,STONES[0].y+16,'down')};
const back=()=>f2.fade(()=>f2.place(Floor5.stairsUp.x,Floor5.stairsUp.y+44,'down'));
const turn={},next=(id,l)=>l[(turn[id]=((turn[id]??-1)+1))%l.length];
const MENU={shop:['TRADE','f2shop'],smith:['FORGE','f2smith']};
function talk(n){const j=MENU[n.job];startTalk(n,[next(n.name,n.lines)],j?{choices:[j[0],'LEAVE'],pick:i=>{dialog=null;if(i===0)openMenu(j[1])}}:undefined)}
const down=o=>isDown()||S.ropes.includes(o.id);
function pull(o){S.ropes.push(o.id);shake=5;sfx.up();dust(o.x,o.y,18,'#8f9086');beep(90,.5,'triangle',.08,-40);if(S.ropes.length>1)lower();else say('THE WEIGHT FALLS. FAR AWAY, CHAINS RATTLE','#a8e6ff');save()}
function lower(){S.bridge=true;const h=[P.x,P.y-8];P.state='idle';save();Scenes.play([{wait:.4},{pan:[px(163),38*T],t:2.4},{run(){drop=1;shake=7;beep(70,1.1,'sawtooth',.05,-25)}},{wait:1.5},{say:[null,'Both halves come down and meet in the middle. The way to the keep is open.']},{pan:h,t:1.6}])}
function spot(){
  if(near({x:STAIRS.x,y:STAIRS.y-4},26))return{o:STAIRS,dy:54,s:'FLOOR 5',fn:back};
  const o=STONES.find(o=>near(o,24));if(o)return{o,dy:52,s:awake(o)?'WAYSTONE':'WAKE THE STONE',fn(){P.state='idle';if(awake(o)){openMenu('f6way');return}S.stones.push(o.id);sfx.up();sparks(o.x,o.y-30,30,['#7fe3f0','#fff'],90);say('WAYSTONE AWAKE: '+o.name,'#a8e6ff');save()}};
  const n=[...PEOPLE,...GUARDS].find(n=>near(n,28));if(n)return{o:n,dy:42,s:'TALK',fn:()=>talk(n)};
  if(near(STALL,34))return{o:STALL,dy:56,s:'SUPPLIES',fn(){P.state='idle';openMenu('f2shop')}};
  if(near(ANVIL,32))return{o:ANVIL,dy:42,s:'FORGE',fn(){P.state='idle';openMenu('f2smith')}};
  if(near(FIRE_AT,26))return{o:FIRE_AT,dy:34,s:'COOK',fn(){P.state='idle';openMenu('f2cook')}};
  const w=WEIGHTS.find(o=>!down(o)&&near(o,30));if(w)return{o:w,dy:74,s:'LET IT DOWN',fn:()=>pull(w)};
  if(!isDown()&&near(at(157.6,38.1),30))return{o:at(157.6,38.1),dy:44,s:'LOOK',fn:()=>Scenes.play([{say:[null,'The bridge stands on end. Two ropes run from it, along posts, and off into the trees.']}])};
  if(near({x:KEEP.x,y:KEEP.y+8},30))return{o:KEEP,dy:-14,note:'THE GATE IS SHUT',fn(){say('NO SOUND FROM INSIDE. NOT YET','#ffb0a0')}};
  if(near({x:GATEV.x,y:GATEV.y+8},24))return{o:GATEV,dy:66,note:'BARRED',fn(){say('ONLY THEIR OWN MAY PASS','#ffb0a0')}};
  const c=CHESTS.find(c=>!f2.taken(c)&&near(c,22));if(c)return{o:c,dy:36,s:'OPEN',fn:()=>f2.openChest(c)};
  const d=NODES.find(n=>n.cd<=0&&near(n,20));if(d)return{o:d,dy:28,s:'GATHER',fn:()=>f2.gather(d)};
  return null}

/* ---------- goals: never an arrow to a way that has to be found (user's rule) ---------- */
function quests(){const out=[];if(!S.stones.includes('log'))out.push({id:'f6:log',name:'SMOKE OVER THE MARSH',note:'SOMEBODY LIVES HERE',row:'FIND THE VILLAGE',to:()=>({x:PEOPLE[2].x,y:PEOPLE[2].y})});
  if(!S.bridge&&S.seen.includes('gorge'))out.push({id:'f6:bridge',name:'THE RAISED BRIDGE',note:S.ropes.length+'/2 WEIGHTS DOWN - NO ARROW',row:'THE RAISED BRIDGE',v:S.ropes.length+'/2',still:true,to:()=>null});return out}
const rows=()=>quests().map(q=>[q.row,q.v||'',false,q.id]);

/* ---------- hooks ---------- */
const base={update,interact,drawMenu};let wait=0,step_=0;
interact=function(){if(!inside()||dialog)return base.interact();if(P.dead||f2.state.fade)return;const s=spot();if(s)s.fn()};
const hint=(id,s)=>{if(S.seen.includes(id)||banner)return;S.seen.push(id);banner={s,t:-1.6,small:true,col:'#a8e6ff'}};
const splash=(x,y,n)=>{for(let i=0;i<n;i++)parts.push({x:x+rand(-5,5),y:y+rand(-2,1),vx:rand(-24,24),vy:rand(-42,-14),g:170,t:0,life:rand(.2,.4),c:i%2?'#a9cdbc':'#55886c',s:Math.random()<.3?2:1})};
update=function(dt){
  if(inside()&&G)for(const e of f2.state.enemies)if(!e.aggro&&!e.dead&&!e.prop)e.blind=near(e,160)?!sees(e):false;
  base.update(dt);if(!inside())return;ahead();if(drop>0)drop=Math.max(0,drop-dt*.9);
  if(dialog||menu||f2.state.fade||P.dead||hitstop>0)return;explore();
  if(!S.seen.includes('arrival')){S.seen.push('arrival');save();P.state='idle';const h=[P.x,P.y-8];Scenes.play([{wait:.4},{pan:[px(166),158*T],t:1.8},{say:[null,'The sixth floor. Warm air, wet ground, and trees so tall that the light comes down green.']},{say:[null,'Somewhere ahead there is smoke. It smells of supper.']},{pan:h,t:1.2}]);return}
  if((P.state==='walk'||P.state==='dodge')&&wet(P.x,P.y)&&(step_-=dt)<0){step_=.2;splash(P.x,P.y,2)}
  if(!isDown()&&near(at(156,38),110))hint('gorge','THE BRIDGE IS UP');
  const p=here();if(p&&p.id!=='land'&&!S.stones.includes(p.id)&&STONES.some(o=>o.id===p.id))hint('stone_'+p.id,'A SLEEPING WAYSTONE IS NEAR')};

/* ---------- names, safe places, camera ---------- */
const here=()=>PLACES.find(p=>p.name&&Math.hypot(tx_(P.x)-p.x,P.y/T-p.y)<p.r+1.2);
const name_=()=>here()?.name||(lakeD(tx_(P.x),P.y/T)<6?'THE VEILED LAKE':'MIREWOOD');
const SAFE=[['land',8],['log',13.5],['thorn',15.5],['gate',4.6]].map(([id,r])=>({x:px(place(id).x),y:place(id).y*T,r:r*T,name:place(id).name}));
const safe=(x,y)=>SAFE.find(s=>Math.hypot(x-s.x,y-s.y)<s.r)||STONES.map(s=>({...s,r:64})).find(s=>Math.hypot(x-s.x,y-s.y)<s.r);
const landmarks=()=>STONES.filter(awake).map(o=>({x:Math.round(o.x),y:Math.round(o.y+16),name:o.name.replace(/^THE /,'')}));
const camAt=(x,y)=>[clamp(x-VW/2,X0,X0+W*T-VW),clamp(y-VH/2,0,H*T-VH)];

/* ---------- drawing: only what the camera sees ---------- */
const face_=n=>{const a=P.x-n.x,b=P.y-n.y;return Math.abs(a)>Math.abs(b)?a>0?'right':'left':b>0?'down':'up'};
function rope(l,k){for(let i=0;i<l.length;i++){const a=i?l[i-1]:{x:px(157),y:36.4*T},b=l[i];if(Math.max(a.x,b.x)<cam.x-10||Math.min(a.x,b.x)>cam.x+VW+10||Math.max(a.y,b.y)<cam.y||Math.min(a.y,b.y)>cam.y+VH+60)continue;const n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/3);for(let s=0;s<=n;s++){const u=s/n;R(g,'#d8c08a',mix(a.x,b.x,u),mix(a.y,b.y,u)-25+Math.sin(u*Math.PI)*(k?16:7),2,1)}}}
function scene(list){if(!G)build();const cx=cam.x,cy=cam.y,see=(o,m=70)=>o.x>cx-m&&o.x<cx+VW+m&&o.y>cy-m&&o.y<cy+VH+m;
  const hides=(o,p,w,h)=>o.y<p.y&&o.y>p.y-h&&Math.abs(o.x-p.x)<w;
  for(let i=Math.floor((cx-134-0)/GRID);i<=Math.floor((cx+VW+134)/GRID);i++)for(let j=Math.floor((cy-8)/GRID);j<=Math.floor((cy+VH+152)/GRID);j++)for(const p of GP.get(key(i,j))||[]){const w=p.img.width,h=p.img.height,x=Math.round(p.x-w/2);if(p.x+w/2<cx||p.x-w/2>cx+VW||p.y<cy||p.y-h>cy+VH)continue;
    if(p.flat){g.drawImage(p.img,x,p.y-h+Math.round(Math.sin(time*1.3+p.x)*.6));continue}
    list.push({y:p.y,d(){if(h>40)g.globalAlpha=hides(P,p,w*.4+6,h)||f2.state.enemies.some(e=>e.aggro&&!e.dead&&hides(e,p,w*.4+4,h))?.35:1;g.drawImage(p.img,x,p.y-h+1);g.globalAlpha=1}})}
  ROPES.forEach((l,i)=>{const k=down(WEIGHTS[i]);for(const o of l.slice(0,-1))if(see(o))list.push({y:o.y,d:()=>g.drawImage(ART.post,Math.round(o.x-4),Math.round(o.y-29))});list.push({y:1e9,d:()=>rope(l,k)});const w=l[l.length-1];if(see(w))list.push({y:w.y,d(){shadow(w.x,w.y,20,4);g.drawImage(ART.weight[k?1:0],Math.round(w.x-22),Math.round(w.y-65))}})});
  for(const o of STONES)if(see(o))list.push({y:o.y,d(){shadow(o.x,o.y,10,3);g.drawImage(WAY,Math.round(o.x-WAY.width/2),Math.round(o.y-WAY.height+1));if(awake(o)){g.globalAlpha=.25+Math.sin(time*2.5)*.1;disc(g,'#7fe3f0',o.x,o.y-33,9,9);g.globalAlpha=1}else ctext('ASLEEP',o.x,o.y-48,'#e8f4e0')}});
  for(const n of[...PEOPLE,...GUARDS])if(see(n))list.push({y:n.y,d(){n.dir=dialog?.npc===n||near(n,46)?face_(n):'down';shadow(n.x,n.y,6);const im=n.sprite[n.dir][0],x=Math.round(n.x-im.width/2),y=Math.round(n.y-im.height+2);g.drawImage(im,x,y);if(GUARDS.includes(n)&&n.dir!=='up'){R(g,O,n.x-5,y+4,10,9);R(g,'#c9bfa6',n.x-4,y+5,8,7);R(g,'#8a3a34',n.x-4,y+5,2,4);R(g,'#8a3a34',n.x+2,y+5,2,4);R(g,O,n.x-2,y+8,1,1);R(g,O,n.x+1,y+8,1,1)}}});
  for(const c of CHESTS){const open=f2.taken(c);if(see(c)&&(open||!c.hidden||near(c,60)))list.push({y:c.y,d:()=>f2.chestArt(c,open)})}
  for(const n of NODES)if(n.cd<=0&&see(n))list.push({y:n.y,d:()=>f2.nodeArt(n)});
  if(see(STAIRS))list.push({y:STAIRS.y,d:()=>arch(STAIRS.x,STAIRS.y,true,'#ffd45e')});
  if(see(FIRE_AT))list.push({y:FIRE_AT.y,d(){const w=Math.sin(time*9)*1.5,{x,y}=FIRE_AT;shadow(x,y,11,4);R(g,O,x-9,y-5,19,6);R(g,'#77727f',x-8,y-4,17,4);disc(g,'#ff7a3a',x,y-11,5,6+w|0);disc(g,'#ffd45e',x,y-9,3,4)}})}
function feet(o,w){const x=Math.round(o.x),y=Math.round(o.y),s=Math.sin(time*5+o.x*.1)>0?1:0;g.globalAlpha=.55;R(g,'#3d6e5a',x-w,y,w*2,2);g.globalAlpha=.8;R(g,'#a9cdbc',x-w-s,y-1,4,1);R(g,'#a9cdbc',x+w-3+s,y-1,4,1);g.globalAlpha=1}
/* mist: one soft tile, drawn twice at different speeds. Thick over the lake, thin elsewhere, never thick enough to hide a warning */
let MIST=null;
function mist(cx,cy){if(!MIST){const n=128,[c,x]=mk(n,n),im=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const w=(a,b)=>{const u=i/n,v=j/n,p=(q,r)=>vn(q*a,r*b);return mix(mix(p(u,v),p(u-1,v),u),mix(p(u,v-1),p(u-1,v-1),u),v)},k=w(4,5)*.7+w(9,11)*.3,o=(j*n+i)*4;im.data[o]=205;im.data[o+1]=226;im.data[o+2]=216;im.data[o+3]=clamp((k-.4)*4,0,1)*5*51|0}x.putImageData(im,0,0);MIST=c}
  const k=clamp(1-lakeD(tx_(cx+VW/2),(cy+VH/2)/T)/16,0,1),s=256;for(const[v,q,a]of[[7,.9,.05+.2*k],[-11,1.1,.03+.15*k]]){g.globalAlpha=a;const ox=(((cx*q+time*v)%s)+s)%s,oy=(((cy*q+time*v*.3)%s)+s)%s;for(let y=-oy;y<VH;y+=s)for(let x=-ox;x<VW;x+=s)g.drawImage(MIST,Math.round(cx+x),Math.round(cy+y),s,s)}g.globalAlpha=1}
function shade(cx,cy){if(!P.dead&&P.state!=='leap'&&wet(P.x,P.y))feet(P,7);for(const e of f2.state.enemies)if(!e.dead&&!e.motion&&Math.abs(e.x-cx-VW/2)<VW&&Math.abs(e.y-cy-VH/2)<VH&&wet(e.x,e.y))feet(e,e.r+2);
  mist(cx,cy);for(let i=0;i<16;i++){const s=5+hsh(i,3)*7,x=cx+((hsh(i,1)*900+time*s-cx*.9)%(VW+20)+VW+20)%(VW+20)-10,y=cy+((hsh(i,2)*700+Math.sin(time*.6+i)*22-cy*.9)%(VH+20)+VH+20)%(VH+20)-10,a=Math.sin(time*1.4+i*2);if(a>0){g.globalAlpha=a*.7;R(g,i%3?'#e6f59a':'#a8e6ff',x,y,2,1)}}g.globalAlpha=1}
function draw(){if(!inside()||dialog||P.dead||f2.state.fade)return;const s=spot();if(s)prompt_(s.s?'['+K('interact')+'] '+s.s:s.note,s.o.x,s.o.y-s.dy)}

/* ---------- map ---------- */
const FOGN=8,MW=Math.ceil(W/FOGN),MH=Math.ceil(H/FOGN),known=(i,j)=>!!((S.map[j]||0)&(1<<i));
function mapArt(){const im=mk(W,H);full=im[0];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=px(i+.5),Y=(j+.5)*T;R(im[1],read(G,X,Y)>0?[hsh(i,j)<.5?'#1f4530':'#275238','#326876','#141d1f','#adada0'][kind(i+.5,j+.5)]:read(A,X,Y)>.5?'#4a8068':'#a3a468',i,j)}
  for(const[x,y,w,h]of[[182.6,23,17,8],[130.4,135.6,4,3],[145.4,135.4,4,3],[131.4,150,4,3],[144.8,150.2,4,3]])R(im[1],'#6b4a35',x,y,w,h);MAPC=mk(W,H);reveal()}
function reveal(){if(!MAPC)return;const x=MAPC[1];x.clearRect(0,0,W,H);for(let j=0;j<MH;j++)for(let i=0;i<MW;i++)if(known(i,j))x.drawImage(full,i*FOGN,j*FOGN,FOGN,FOGN,i*FOGN,j*FOGN,FOGN,FOGN)}
function explore(){if((wait-=1)>0)return;wait=15;const tx=tx_(P.x),ty=P.y/T;let n=0;for(let j=0;j<MH;j++)for(let i=0;i<MW;i++)if(!known(i,j)&&Math.hypot((i+.5)*FOGN-tx,(j+.5)*FOGN-ty)<11){S.map[j]=(S.map[j]||0)|1<<i;n++}if(n)reveal()}
function map(x,y,w,h){if(!G)build();const big=w>60&&!window.Chart?.small,n=big?2:1,k=Math.min(w/W,h/H),mw=Math.round(W*k),mh=Math.round(H*k),ox=x+(w-mw)/2,oy=y+(h-mh)/2;R(g,'#12241c',x,y,w,h);g.drawImage(MAPC[0],ox,oy,mw,mh);
  const seen=o=>known(tx_(o.x)/FOGN|0,o.y/T/FOGN|0),dot=(o,c,n)=>{const a=ox+tx_(o.x)*k,b=oy+o.y/T*k;R(g,O,a-n,b-n,n*2+1,n*2+1);R(g,c,a-n+1,b-n+1,n*2-1,n*2-1)};
  if(isDown())R(g,'#a07e60',ox+BRIDGE.x0*k,oy+BRIDGE.y0*k,(BRIDGE.x1-BRIDGE.x0)*k,Math.max(1,2.8*k));if(seen(STAIRS))dot(STAIRS,'#c98af0',n);for(const o of STONES)if(awake(o))dot(o,'#7fe3f0',n);
  if(big){const t=window.Guide?.mode!=='off'&&window.Guide?.goal();if(t)dot(t,'#a5e27a',3);for(const p of PLACES)if(p.name&&seen(at(p.x,p.y))){const s=p.name.replace(/^THE /,''),e=tw(s)/2+3;ctext(s,clamp(ox+p.x*k,ox+e,ox+mw-e),oy+p.y*k+8,'#fff8e7','#1c2a1c')}}
  window.Together?.dots?.(dot,big?3:2);dot(P,'#fff',big?3:2)}
function bigMap(){buttons=[];const h=VH-24,w=Math.min(VW-170,Math.round(h*W/H)),x=(VW-w)/2-30|0,y=16;g.globalAlpha=.75;R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;panel(x-4,y-4,w+8,h+8);map(x,y,w,h);ctext('FLOOR 6: MIREWOOD',VW/2,3,'#ffd45e','#2b1a22');
  panel(x+w+6,y+2,68,68);[['#fff','YOU'],['#a5e27a','YOUR GOAL'],['#7fe3f0','WAYSTONE'],['#c98af0','STAIRS']].forEach(([c,l],i)=>{const a=x+w+12,b=y+8+i*12;R(g,O,a-1,b-1,7,7);R(g,c,a,b,5,5);text(l,a+10,b,'#5a3526',null)});text('DARK: NOT SEEN',x+w+12,y+58,'#8a7661',null);button(x+w+12,y+h-16,50,13,'CLOSE',()=>openMenu('map'))}
drawMenu=function(){if(menu!=='f6way')return base.drawMenu();
  buttons=[];const go=fn=>()=>{menu=null;f2.fade(fn)},list=[...STONES.filter(awake).map(o=>[o.name,()=>f2.place(o.x,o.y+16,'down'),near(o,30)]),['LAMPLIGHT YARD, FLOOR 5',Floor5.wake],['THE FIRST LANDING, FLOOR 4',Floor4.wake],['LANTERN CAMP, FLOOR 3',Floor3.wake],['MOSSBELL, FLOOR 2',()=>f2.goto(f2.stones[0].x,f2.stones[0].y+16)],['FIRSTLIGHT, FLOOR 1',null]],q=VH<250?15:17,[x,y]=frameMenu('WAYSTONE',220,38+list.length*q);
  list.forEach(([s,fn,on],i)=>button(x+20,y+28+i*q,180,q-3,on?s+' - YOU ARE HERE':s,on?()=>{}:fn?go(fn):Returns.down))};

/* ---------- save: one optional block, every field with a default ---------- */
const words=(v,ok)=>Array.isArray(v)?[...new Set(v.filter(ok))]:[];
function load(d){S=blank();S.boss=d?.boss===true;S.ropes=words(d?.ropes,n=>n===0||n===1);S.bridge=d?.bridge===true||S.ropes.length>1;S.secrets=words(d?.secrets,s=>typeof s==='string');S.elites=words(d?.elites,s=>typeof s==='string');S.stones=words(d?.stones,id=>STONES.some(o=>o.id===id));S.seen=words(d?.seen,s=>typeof s==='string');
  if(Array.isArray(d?.map))S.map=Array.from({length:MH},(_,j)=>(Number.isInteger(d.map[j])?d.map[j]:0)&0xfffffff);drop=0;if(G)reveal()}
/* index.html#floor6: a look around from the current save, at level 19 or more. dual.js has switched all saving off */
function startTrial(){const m=SaveSys.compose().main;setProgress({...m,lv:Math.max(19,m.lv||1),inv:{...m.inv,potion:Math.max(6,inv.potion||0)}});P.hp=P.max;f2.save().floor2BossDefeated=true;Floor3.state.boss=Labyrinth.state.boss=Floor4.state.boss=Floor5.state.boss=true;for(const s of['arrival','warden','door'])if(!Floor3.state.seen.includes(s))Floor3.state.seen.push(s);for(const F of[Floor4,Floor5])if(!F.state.seen.includes('arrival'))F.state.seen.push('arrival');load(null);if(!f2.state.on)f2.enter();enter()}
return{inside,outdoors,startTrial,blocked:blocked_,sees,safe,hush:()=>false,name:name_,ground,scene,shade,draw,map,bigMap,chart:()=>({W,H,n:FOGN,rows:S.map,nx:MW}),cam:camAt,arrive,enter,wake,quests,rows,landmarks,load,save:()=>({...S,map:Array.from({length:MH},(_,j)=>S.map[j]||0)}),reset:()=>load(null),
  get known(){return S.seen.includes('arrival')},get state(){return S},get shop(){return"YSOLDE'S STALL"},get smith(){return"HARROW'S FORGE"},at,wet,kind,lakeD,places:PLACES,stones:STONES,chests:CHESTS,nodes:NODES,weights:WEIGHTS,people:PEOPLE,guards:GUARDS,stairs:STAIRS,keep:KEEP,nodesAt:N,segs:SEGS,W,H,X0,arena:null};
})();
