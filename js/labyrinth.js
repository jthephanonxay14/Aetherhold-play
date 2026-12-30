"use strict";
/* labyrinth.js: THE STILLWICK, the labyrinth under Floor 3, and VESPER, THE LAST KEEPER, the floor boss. Load AFTER floor3.js and BEFORE camera.js.
   It runs on Floor 2's engine like depths.js and floor3.js: its own piece of the world, further west than Floor 3 (x < -30000).
   Way through: gatehall, the shifting halls (levers and coloured gates), the breathing gallery (wind), the hall of the bowed (statues), the keeper's rest,
   then the boss. A gate from the rest back to the gatehall makes it a loop. All positions below are in tiles of this place. */
window.Labyrinth=(function(){
const f2=window.floor2,X0=-40000,W=120,H=64,O='#2b1a22',BLUE='#5ad0ff',GOLD='#ffb24a';
const px=x=>X0+x*T,at=(x,y)=>({x:px(x),y:y*T}),near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r;
const inside=()=>f2.state.on&&P.x<-30000&&P.x>-50000,say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};
const COLS=[6,16,26,36,46],ROWS=[23,32,41,50],CW=8,CH=6,NC=COLS.length;
/* 17 rooms: five by three, and two more under the west side. Counted left to right, top to bottom */
const CELLS=ROWS.flatMap((y,r)=>COLS.map((x,c)=>({id:'c'+(r*NC+c),name:'THE SHIFTING HALLS',r:[x,y,CW,CH]}))).slice(0,17);
const ROOMS=[{id:'gate',name:'THE GATEHALL',r:[34,50,13,11]},...CELLS,{id:'wind',name:'THE BREATHING GALLERY',r:[24,6,45,9]},{id:'bowed',name:'HALL OF THE BOWED',r:[57,20,19,18]},
  {id:'rest',name:"THE KEEPER'S REST",r:[57,43,19,13]},{id:'boss',name:'THE LAST LANTERN',r:[86,20,28,18]}];
const HALLS=[[39,47,3,3],[29,15,3,8],[65,15,3,5],[65,38,3,5],[47,51,10,3],[49,15,3,8],[24,52,10,3]];         // the last two: the second way out, and the second way in
/* walls between the cells. Kind: 0 = always open, 1 = open while the flame is blue, 2 = open while it is gold. Pairs that are missing are solid wall.
   Found by script. Two ways in (13 from the gatehall's north side, 16 from its west side) and two ways out (2 and 4). Any way in to any way out takes 10 or 11 steps,
   a turn of a lever counted as one. No single room has to be crossed, and a door you came through can always be opened again, so nothing locks you in */
const DOORS=[[0,1,1],[0,5,2],[1,2,1],[1,6,2],[2,3,2],[2,7,2],[3,4,2],[3,8,2],[5,6,1],[5,10,1],[6,11,2],[7,8,0],[7,12,1],[8,9,1],[8,13,2],[9,14,2],[10,11,2],[10,15,2],[11,12,0],[11,16,1],[12,13,1],[13,14,2],[15,16,2]].map(([a,b,k])=>{const x=COLS[a%NC],y=ROWS[a/NC|0],side=b-a===1;
  return side?{a,b,k,hall:[x+CW,y+2,2,3],x:x+CW,y:y+2,w:1,h:3}:{a,b,k,hall:[x+3,y+CH,3,3],x:x+3,y:y+CH+1,w:3,h:1}});
const LEVERS=[0,5,6,9,11,12,14].map(i=>({cell:i,...at(COLS[i%NC]+4,ROWS[i/NC|0]+2.6)}));
const MAP=new Uint8Array(W*H);for(const[x,y,w,h]of[...ROOMS.map(r=>r.r),...HALLS,...DOORS.map(d=>d.hall)])for(let j=y;j<y+h;j++)MAP.fill(1,j*W+x,j*W+x+w);
const open=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&MAP[j*W+i]===1;
const blank=()=>({known:false,watch:false,cut:false,boss:false,told:false});
let S=blank(),flame=1,room=null,visited=new Set(),clock=0,art=null,ending=0,hurt=false;

/* ---------- gates and walls ---------- */
const lent=k=>!!window.Together?.lent?.(k);      // a friend in here has opened it already
const GATES={watch:{x:65,y:40,w:3,h:1,shut:()=>!S.watch&&!lent('watch')},cut:{x:52,y:51,w:1,h:3,shut:()=>!S.cut&&!lent('cut')}};
const solids=[];const solid=(x,y,w,h)=>solids.push({x,y,w,h});
const inTile=(q,i,j)=>i>=q.x&&i<q.x+q.w&&j>=q.y&&j<q.y+q.h;
function blocked_(x,y,r){
  for(const a of[x-r,x+r])for(const b of[y-r*.6,y+r*.5]){const i=Math.floor((a-X0)/T),j=Math.floor(b/T);if(!open(i,j))return true;
    for(const d of DOORS)if(d.k&&d.k!==flame&&!d.free&&inTile(d,i,j))return true;for(const k in GATES)if(GATES[k].shut()&&inTile(GATES[k],i,j))return true}
  return solids.some(s=>x+r>s.x&&x-r<s.x+s.w&&y+r*.6>s.y&&y-r*.6<s.y+s.h)}

/* ---------- the shifting halls: every lever changes one flame, and the flame decides which gates stand open ---------- */
const flameCol=()=>flame===1?BLUE:GOLD;
/* WITH FRIENDS the flame is the same for everybody. A gate that shuts on you because a friend turned a lever lets you out (d.free) */
let mineTill=0;const crushed=()=>{for(const d of DOORS)if(d.k)d.free=d.k!==flame&&inRect([d.x,d.y,d.w,d.h],P,10)};
const tell=()=>({f:flame,c:+clock.toFixed(2)});
function take(o){if(!o||!inside())return;if((o.f===1||o.f===2)&&o.f!==flame&&performance.now()>mineTill){flame=o.f;crushed();beep(flame===1?420:300,.3,'triangle',.05,0);say(flame===1?'BLUE GATES OPEN':'GOLD GATES OPEN',flameCol())}if(Math.abs(o.c-clock)>.2)clock=+o.c||0}
const hides=e=>!e.aggro&&(cellOf(P)<0||cellOf(e)!==cellOf(P));
function turn(l){flame=3-flame;mineTill=performance.now()+900;window.Together?.tell?.({k:'lab',f:flame});shake=4;beep(flame===1?420:300,.3,'triangle',.07,flame===1?120:-80);beep(80,.35,'square',.05,-20);sparks(l.x,l.y-20,18,[flameCol(),'#fff'],80);
  for(const d of DOORS)if(d.k&&hallShown(d))dust(px(d.x+d.w/2),(d.y+d.h)*T-4,5,'#8f8a96');say(flame===1?'BLUE GATES OPEN':'GOLD GATES OPEN',flameCol())}

/* ---------- the breathing gallery: calm, a drawn breath, then wind that carries you back unless a stone fin shields you ---------- */
const FINS=[[34.5,8.1],[41.5,12.6],[48.5,8.1],[55.5,12.6],[62,8.1]].map(([x,y])=>at(x,y));
for(const f of FINS)solid(f.x-7,f.y-26,14,58);
const CALM=2.6,DRAW=.9,BLOW=1.5,PUSH=135,GUST=22;
const wind=()=>{const t=clock%(CALM+DRAW+BLOW);return t<CALM?0:t<CALM+DRAW?1:2};          // 0 calm, 1 drawing breath, 2 blowing
const sheltered=()=>FINS.some(f=>P.x<f.x&&P.x>f.x-46&&Math.abs(P.y-f.y-2)<33);
const inWind=()=>P.y>5*T&&P.y<15*T&&P.x>px(24)&&P.x<px(69);
function breath(dt){
  const w=wind();if(w===1&&breath.was!==1)beep(190,.8,'sine',.05,-120);if(w===2&&breath.was!==2){beep(90,1.2,'sawtooth',.05,60);shake=Math.max(shake,4);hurt=false}breath.was=w;
  if(w!==2||sheltered())return;
  for(let i=0;i<3;i++){const s=PUSH*dt/3;if(!blocked(P.x-s,P.y,P.r))P.x-=s}
  if(!hurt&&P.inv<=0&&P.state!=='dodge'){hurt=true;hurtPlayer(trap(GUST),P.x+20,P.y)}}

/* ---------- hall of the bowed: stone keepers that only move while you are not looking at them ---------- */
const HOMES=[[61,25],[72,25.5],[66.5,28.5],[60,31.5],[73,32]],LEVER=at(59.5,36);
const STATUES=HOMES.map(([x,y])=>({...at(x,y),hx:px(x),hy:y*T,go:false,cool:0}));
const SIGHT=.98,CREEP=66,TOUCH=44;
const looking=()=>mouse.used?aimMouse():{right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[P.dir];
const seesIt=(s,a)=>angDiff(Math.atan2(s.y-P.y,s.x-P.x),a)<SIGHT;
function stalk(dt){const a=looking();for(const s of STATUES){s.cool=Math.max(0,s.cool-dt);s.go=!S.watch&&!s.cool&&!seesIt(s,a);if(!s.go)continue;
    const dx=P.x-s.x,dy=P.y-s.y,d=Math.hypot(dx,dy)||1,v=CREEP*dt;let nx=s.x+dx/d*v,ny=s.y+dy/d*v;
    for(const o of STATUES)if(o!==s&&Math.hypot(nx-o.x,ny-o.y)<17){const l=Math.hypot(nx-o.x,ny-o.y)||1;nx+=(nx-o.x)/l*v;ny+=(ny-o.y)/l*v}
    if(!blocked(nx,s.y,7))s.x=nx;if(!blocked(s.x,ny,7))s.y=ny;
    if(Math.random()<dt*9)dust(s.x,s.y,1,'#8f8a96');
    if(d<14&&P.inv<=0){hurtPlayer(TOUCH,s.x,s.y);sparks(s.x,s.y-20,14,['#c3beba','#fff'],80);s.x=s.hx;s.y=s.hy;s.cool=2;s.go=false}}}
const settleStatues=()=>{for(const s of STATUES){s.x=s.hx;s.y=s.hy;s.go=false;s.cool=1}};

/* ---------- furniture ---------- */
const EXIT=at(40.5,61),ARRIVE=at(40.5,57.2),PLAQUE=at(44.5,50),THRONE=at(72,43),FIRE_AT=at(62.5,48.5),BAR=at(52.5,52.5),STAIRS_UP=at(100,20.6),OUT=at(100,38);
const landmark={x:px(60),y:46.5*T,name:"KEEPER'S REST"};
solid(FIRE_AT.x-7,FIRE_AT.y-6,14,8);solid(LEVER.x-6,LEVER.y-6,12,7);for(const l of LEVERS)solid(l.x-6,l.y-6,12,7);
const PILLARS=[[36.5,53.5],[44.5,53.5],[36.5,58],[44.5,58],[59.5,53],[73.5,53],[90,25],[110,25],[90,34],[110,34]].map(p=>at(...p));
for(const p of PILLARS)solid(p.x-9,p.y-8,18,8);
const SCONCES=[[37,50],[41.8,50],[60,43],[68,43],[75,43],[27,6],[38,6],[45,6],[52,6],[59,6],[66.5,6],[59,20],[74,20]].map(([x,y])=>({x:px(x),y:y*T-20}));
const CHESTS=[{id:'l1',...at(10,52.4),col:650,gpotion:2,relic:1,hushsilver:5,xp:600},{id:'l2',...at(74.4,36.4),col:700,potion:3,lampsilk:5,xp:600}];
f2.chests.push(...CHESTS);

/* ---------- enemies ---------- */
const foe=(type,cell,dx=0,dy=1)=>{const x=COLS[cell%NC]+4+dx,y=ROWS[cell/NC|0]+3+dy;return Object.assign(f2.make(type,px(x),y*T),{f3:true,depth:true,look:type,cell,hid:true})};
const HOME=at(100,26),ARENA={x0:px(86),x1:px(114),y0:20*T,y1:38*T},inArena=()=>P.x>px(80);
f2.BOSSES.keeper={name:'VESPER, THE LAST KEEPER',short:'VESPER',hp:10500,r:17,speed:40,contact:28,col:1200,xp:2600,pool:['cleave','slam','volley','charge'],two:'THE LAST LANTERN GOES OUT',power:48};
f2.ATK.keeper={cleave:{tell:.8,r:84,half:1.1,dmg:54},slam:{tell:.95,r:66,dmg:56},ring:{tell:.85,r:138,dmg:50},volley:{tell:.75,dmg:32},charge:{tell:.7,time:.45,speed:255,dmg:54}};
function keeper(){const e=f2.boss('keeper',HOME.x,HOME.y);return Object.assign(e,{f3:true,look:'keeper',arena:ARENA,here:inArena,
  fell(){S.boss=true;inv.gpotion=(inv.gpotion||0)+3;ending=1.6;num(P.x,P.y+8,"+ KEEPER'S LANTERN",BLUE);banner={s:'FLOOR 3 CLEARED',t:-1.5,small:true,col:'#ffd45e'}}})}
f2.born['boss:keeper']={at:'lab',make:keeper,had:()=>S.boss};
/* floor2 calls this on every teleport, after Floor 3 has emptied its own list */
function arrive(){veil.fill(1);flame=1;room=null;visited=new Set();clock=0;ending=0;breath.was=0;settleStatues();if(!inside())return;
  f2.state.enemies.push(...band());if(!S.boss)f2.state.enemies.push(keeper())}
/* Who waits where changes on every visit, and most rooms are empty (user's rule). Never in the two rooms you come in by */
const BAND=['moth','moth','sentry','sentry','lynx','lynx','stump'];
function band(){const free=CELLS.map((_,i)=>i).filter(i=>i!==13&&i!==16),mix=l=>{for(let i=l.length-1;i>0;i--){const k=Math.random()*(i+1)|0;[l[i],l[k]]=[l[k],l[i]]}return l};
  mix(free);return BAND.map((t,i)=>foe(t,free[i],Math.random()<.5?-2:2,rand(-.5,1.3)))}
/* a wall between two cells also hides you: nobody wakes up or keeps chasing through one */
function wallsHide(){const TG=window.Together;if(TG?.on&&!TG.master())return;
  for(const e of f2.state.enemies){if(!e.depth||e.cell===undefined||e.dead||!e.aggro)continue;const p=TG?.on&&TG.who(e.at_)||P,c=CELLS.findIndex(c=>inRect(c.r,p,20));if(!CELLS.some(q=>inRect(q.r,e,20)&&inRect(q.r,p,20))&&Math.hypot(e.x-p.x,e.y-p.y)>=46&&CELLS.findIndex(q=>inRect(q.r,e,4))!==c){e.aggro=false;e.back=true;e.state='idle';e.t=.5;Attacks.cancel(e)}}}

/* ---------- what you can see: a room you have not entered is black, one you have left is dim, and a foe shows only in the room you stand in, or while it chases you ---------- */
const veil=CELLS.map(()=>1),cellOf=o=>CELLS.findIndex(c=>inRect(c.r,o,4)),known=i=>visited.has('c'+i);
/* the tiles that belong to one cell: its floor and the walls around it, but not the halls that lead away */
const COVER=CELLS.map(({r:[x,y]})=>{const l=[];for(let j=y-2;j<=y+CH;j++){let s=-1;for(let i=x-1;i<=x+CW+1;i++){const mine=i<=x+CW&&(i>=x&&i<x+CW&&j>=y&&j<y+CH||!open(i,j));if(mine&&s<0)s=i;if(!mine&&s>=0){l.push([s,j,i-s]);s=-1}}}return l});
function sight(dt){const here=CELLS.findIndex(c=>c===room);veil.forEach((v,i)=>{const to=i===here?0:known(i)?.6:1;veil[i]=to>v?Math.min(to,v+dt*3):Math.max(to,v-dt*5)});
  for(const e of f2.state.enemies)if(e.cell!==undefined)e.hid=!e.aggro&&(here<0||cellOf(e)!==here)}
const hallShown=d=>known(d.a)||known(d.b);
function cover(){const dark=(a,x,y,w,h)=>{if(a<=0||px(x+w)<cam.x-8||px(x)>cam.x+VW+8||(y+h)*T<cam.y-8||y*T>cam.y+VH+8)return;g.globalAlpha=a;R(g,'#0a0d14',px(x),y*T,w*T,h*T)};
  CELLS.forEach((c,i)=>{if(veil[i]>0)for(const[x,y,w]of COVER[i])dark(veil[i],x,y,w,1)});for(const d of DOORS)dark(Math.min(veil[d.a],veil[d.b]),...d.hall);g.globalAlpha=1}

/* ---------- travel and things to use ---------- */
const enter=()=>{f2.place(ARRIVE.x,ARRIVE.y,'up');S.known=true;save()},toBoss=()=>f2.place(OUT.x,OUT.y-34,'up');
const leave=()=>f2.place(Floor3.door.x,Floor3.door.y+30,'down');
const talk=(...l)=>{P.state='idle';Scenes.play(l.map(s=>({say:[null,s]})))};
function spot(){
  if(inArena()){if(near({x:OUT.x,y:OUT.y-8},28))return S.boss?{o:OUT,dy:44,s:'LEAVE',fn:()=>f2.fade(leave)}:{o:OUT,dy:44,note:'SEALED',fn(){say('THE WAY BACK IS SEALED','#ffb0a0')}};
    if(S.boss&&near({x:STAIRS_UP.x,y:STAIRS_UP.y+8},32))return{o:STAIRS_UP,dy:-14,s:'FLOOR 4',fn:()=>f2.fade(Floor4.enter)};return null}
  if(near({x:EXIT.x,y:EXIT.y-8},24))return{o:EXIT,dy:36,s:'LEAVE',fn:()=>f2.fade(leave)};
  if(near({x:PLAQUE.x,y:PLAQUE.y+8},22))return{o:PLAQUE,dy:44,s:'READ',fn(){talk('The plaque reads: One flame, two colors. A gate stands open only for its own.','Round marks are blue. Square marks are gold. Turn a lever, and the flame changes everywhere.','Below, scratched by another hand: More than one way leads through. Not every dark room is empty.')}};
  const l=LEVERS.find(l=>near({x:l.x,y:l.y+4},22));if(l)return{o:l,dy:42,s:'TURN',fn:()=>turn(l)};
  if(!S.watch&&near({x:LEVER.x,y:LEVER.y+2},24))return{o:LEVER,dy:42,s:'PULL',fn(){S.watch=true;for(const s of STATUES)s.go=false;save();shake=6;sfx.up();P.state='idle';const G=at(66.5,40);
    Scenes.play([{wait:.2},{pan:[G.x,G.y],t:.9},{run(){dust(G.x,G.y,26,'#8f8a96');shake=7;beep(80,.6,'square',.07,-30)}},{wait:.6},{say:[null,'The gate drops. Behind you, five stone heads bow again.']}])}};
  if(!S.cut&&near(BAR,34))return P.x>BAR.x?{o:BAR,dy:34,s:'LIFT THE BAR',fn(){S.cut=true;save();shake=5;sfx.up();dust(BAR.x,BAR.y,20,'#8f8a96');say('SHORTCUT OPEN')}}:{o:BAR,dy:34,note:'BARRED FROM THE OTHER SIDE',fn(){say('BARRED FROM THE OTHER SIDE','#ffb0a0')}};
  if(near({x:THRONE.x,y:THRONE.y+8},26))return{o:THRONE,dy:60,s:S.boss?'THE LAST LANTERN':'FACE THE KEEPER',fn:()=>f2.fade(toBoss)};
  const c=CHESTS.find(c=>!f2.taken(c)&&near(c,22));if(c)return{o:c,dy:36,s:'OPEN',fn:()=>f2.openChest(c)};
  return null}

/* ---------- goal: straight to the next door, never to a chest and never to the answer of a puzzle ---------- */
function goal(){if(!inside())return{x:Floor3.door.x,y:Floor3.door.y+14};
  if(inArena())return f2.state.enemies.find(e=>e.boss2==='keeper'&&!e.dead)||null;const id=room?.id||'gate';
  if(id==='rest')return THRONE;if(id==='bowed')return S.watch?at(66.5,39):LEVER;if(id==='wind')return at(66.5,16);if(id==='gate')return S.cut?at(49,52.5):at(40.5,48);const W_=at(30.5,14),E_=at(50.5,14);return Math.hypot(P.x-W_.x,P.y-W_.y)<Math.hypot(P.x-E_.x,P.y-E_.y)?W_:E_}
const quests=()=>S.boss?window.Floor4?.known?[]:[{id:'f3:up',name:'THE STAIRS UP',note:'BEHIND THE LAST LANTERN',row:'CLIMB TO FLOOR 4',to:()=>inside()&&inArena()?STAIRS_UP:goal()}]:[{id:'f3:keeper',name:'THE LAST KEEPER',note:inside()?room?.id==='rest'?'FACE VESPER':'FIND THE WAY DOWN':'GO THROUGH THE LABYRINTH DOOR',row:'FIND THE KEEPER',to:goal}];

/* ---------- hooks ---------- */
const base={update,interact},inRect=([x,y,w,h],o,m=0)=>o.x>px(x)-m&&o.x<px(x+w)+m&&o.y>y*T-m&&o.y<(y+h)*T+m;
interact=function(){if(!inside()||dialog)return base.interact();if(P.dead||f2.state.fade)return;const s=spot();if(s)s.fn()};
const once=new Set();       // short notes, once per visit to the game
update=function(dt){
  base.update(dt);if(!inside())return;
  const r=ROOMS.find(r=>inRect(r.r,P));if(r){if(r!==room&&r.id==='bowed')settleStatues();room=r;visited.add(r.id)}
  if(dialog||menu||f2.state.fade)return;
  if(!S.told&&!P.dead){S.told=true;save();P.state='idle';Scenes.play([{wait:.3},{say:[null,'The door closes without a sound. The air moves in, and waits.']},{say:[null,'Someone kept lights down here once. Someone still does.']}]);return}
  clock+=dt;for(const d of DOORS)if(d.free&&!inRect([d.x,d.y,d.w,d.h],P,10))d.free=false;if(P.dead)return;
  if(ending>0&&(ending-=dt)<=0){P.state='idle';const h=[P.x,P.y-8];Scenes.play([{wait:.3},{pan:[STAIRS_UP.x,STAIRS_UP.y+20],t:1.2},{run(){shake=5;sfx.up();sparks(STAIRS_UP.x,STAIRS_UP.y,30,[BLUE,'#fff'],90)}},{say:[null,'The last lantern is out. Along the walls, the small ones catch, one after another.']},{say:[null,'Far above, the fog over the Hushwood begins to thin.']},{pan:h,t:1}]);return}
  wallsHide();sight(dt);
  if(room?.id==='wind'){if(inWind())breath(dt);if(!once.has('wind')){once.add('wind');say('HIDE BEHIND THE STONE WHEN IT BREATHES','#a8e6ff')}}
  else if(room?.id==='bowed'){stalk(dt);if(!S.watch&&!once.has('bowed')){once.add('bowed');say('THEY ONLY MOVE WHEN YOU LOOK AWAY','#ffb0a0')}}
  const k=inArena()&&f2.state.enemies.find(e=>e.boss2==='keeper');if(k)k.look=k.phase===2?'keeper2':'keeper'};

/* ---------- drawing. Floor and walls never change, so they are painted once, on the first visit ---------- */
function paint(){
  const[c,x]=mk(W*T,H*T);let s=9127;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;R(x,'#0a0d14',0,0,W*T,H*T);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=i*T,b=j*T;
    if(open(i,j)){R(x,['#3f4a58','#434f5e','#3b4552'][rnd()*3|0],a,b,16,16);R(x,'#2e3642',a,b,16,1);if((i+j)%2)R(x,'#2e3642',a,b,1,16);R(x,'#51606f',a+1,b+1,14,1);
      for(let n=0;n<3;n++)R(x,rnd()<.5?'#51606f':'#343d49',a+rnd()*13,b+2+rnd()*12,rnd()*3+1|0,1);
      if(rnd()<.12){R(x,'#35546a',a+2+rnd()*4,b+4+rnd()*6,7,3);R(x,'#7fb8cc',a+4+rnd()*4,b+5+rnd()*4,3,1)}if(rnd()<.07){let u=a+rnd()*12;for(let v=0;v<16;v++){u+=rnd()*2-1;R(x,'#4d3b2f',u,b+v,2,1)}}
      if(!open(i,j-1)){x.globalAlpha=.4;R(x,'#0a0d14',a,b,16,6);x.globalAlpha=1}continue}
    if(open(i,j+1)||open(i,j+2)){const low=open(i,j+1);R(x,'#5c6a7a',a,b,16,16);R(x,'#424e5c',a,b+15,16,1);R(x,'#424e5c',a+((i+j)%2?5:11),b,1,16);R(x,'#73839a',a,b,16,low?1:3);if(!low)R(x,'#8b9bb0',a,b,16,2);
      if(rnd()<.28){let u=a+3+rnd()*9;for(let v=0;v<16;v++){u+=rnd()*1.4-.7;R(x,O,u-1,b+v,4,1);R(x,'#5b4636',u,b+v,2,1)}}continue}
    let edge=false;for(const[p,q]of[[1,0],[-1,0],[0,-1],[1,-1],[-1,-1],[1,1],[-1,1],[1,2],[-1,2]])if(open(i+p,j+q))edge=true;
    if(edge){R(x,'#1d2430',a,b,16,16);if(open(i,j-1))R(x,'#8b9bb0',a,b,16,2);if(open(i-1,j)||open(i-1,j+2))R(x,'#424e5c',a,b,2,16);if(open(i+1,j)||open(i+1,j+2))R(x,'#424e5c',a+14,b,2,16)}}
  /* the boss floor: a great worn ring around the place where the lantern stood */
  const C={x:100*T,y:29*T};for(let r=0;r<3;r++)for(let k=0;k<220;k++){const a=k/220*TAU,q=52+r*34;if(rnd()<.8)R(x,r%2?'#51606f':'#2e3642',C.x+Math.cos(a)*q*1.35,C.y+Math.sin(a)*q*.85,3,2)}
  return c}
const mark=(k,x,y,c)=>{if(k===1){disc(g,O,x,y,4,4);disc(g,c,x,y,3,3)}else{R(g,O,x-4,y-4,9,9);R(g,c,x-3,y-3,7,7)}};
function ground(){if(!art)art=paint();R(g,'#0a0d14',cam.x-4,cam.y-4,VW+8,VH+8);g.drawImage(art,X0,0);
  for(const d of DOORS)if(d.k&&d.k===flame&&hallShown(d)){const c=d.k===1?BLUE:GOLD,x=px(d.x),y=d.y*T;       // an open gate lies sunk in the floor, with its colour still showing
    if(d.w>1){R(g,'#1d2430',x,y+5,d.w*T,6);for(let i=3;i<d.w*T;i+=7)R(g,'#73839a',x+i,y+6,3,3)}else{R(g,'#1d2430',x+5,y,6,d.h*T);for(let i=3;i<d.h*T;i+=7)R(g,'#73839a',x+6,y+i,3,3)}
    g.globalAlpha=.8;mark(d.k,x+d.w*T/2,y+d.h*T/2,c);g.globalAlpha=1}
  cover();
  R(g,'#424e5c',EXIT.x-20,EXIT.y-8,40,8);R(g,BLUE,EXIT.x-16,EXIT.y-5,32,2)}
/* a shut gate: iron bars across a hall, or a slab seen from the side. col = mark in the middle */
function bars(q,k,col){const x=px(q.x),y=q.y*T,w=q.w*T,h=q.h*T;
  if(q.w>1){for(let i=3;i<w;i+=7){R(g,O,x+i-1,y-16,5,31);R(g,'#73839a',x+i,y-15,3,29);R(g,'#b7c4d4',x+i,y-15,1,29)}R(g,O,x-1,y-8,w+2,5);R(g,'#5c6a7a',x,y-7,w,3);mark(k,x+w/2,y-6,col)}
  else{R(g,O,x,y-16,16,h+16);R(g,'#5c6a7a',x+1,y-15,14,h+14);R(g,'#8b9bb0',x+1,y-15,14,6);R(g,'#424e5c',x+12,y-9,3,h+8);for(let j=2;j<h;j+=12)R(g,'#424e5c',x+1,y+j,14,1);mark(k,x+8,y+h/2-6,col)}}
function pedestal(o,col,up){shadow(o.x,o.y,9,3);R(g,O,o.x-7,o.y-12,15,13);R(g,'#5c6a7a',o.x-6,o.y-11,13,11);R(g,'#8b9bb0',o.x-6,o.y-11,13,2);R(g,O,o.x-2+(up?-4:4),o.y-22,4,12);R(g,'#b7c4d4',o.x-1+(up?-4:4),o.y-21,2,11);
  const w=Math.sin(time*9+o.x)*1.3;disc(g,O,o.x+(up?-3:5),o.y-25,5,5);disc(g,col,o.x+(up?-3:5),o.y-25,4,4+w|0);R(g,'#fff',o.x+(up?-4:4),o.y-26,2,2)}
let STAT=null;
function statue(){return[0,1].map(k=>{const[c,x]=mk(26,46);R(x,O,3,39,20,7);R(x,'#5c6a7a',4,40,18,5);R(x,O,5,15,16,26);R(x,'#77859a',6,16,14,24);R(x,'#9aa8bb',6,16,4,24);R(x,'#525f70',16,16,4,24);for(const a of[10,13])R(x,'#525f70',a,24,1,16);
  const y=k?2:6;R(x,O,6,y,14,14);R(x,'#77859a',7,y+1,12,12);R(x,'#9aa8bb',7,y+1,4,12);R(x,'#1d2430',9,y+(k?5:8),8,5);if(k){R(x,'#ff5747',10,y+7,2,2);R(x,'#ff5747',14,y+7,2,2)}
  R(x,O,4,22,18,5);R(x,'#9aa8bb',5,23,16,3);R(x,O,11,20,4,18);R(x,'#b7c4d4',12,21,2,16);for(let i=0;i<8;i++)R(x,'#4d6b3c',6+(i*5)%13,14+(i*7)%24,3,1);return c})}
function scene(list){
  if(!STAT)STAT=statue();const see=(x,y,m=70)=>x>cam.x-m&&x<cam.x+VW+m&&y>cam.y-m&&y<cam.y+VH+m;
  for(const s of SCONCES)if(see(s.x,s.y)){R(g,O,s.x-3,s.y+2,7,7);R(g,'#77859a',s.x-2,s.y+3,5,5);const w=Math.sin(time*10+s.x)*1.2;disc(g,'#3fa9cf',s.x,s.y-1,3,4+w|0);disc(g,'#d8f8ff',s.x,s.y,1,2)}
  for(const d of DOORS)if(d.k&&d.k!==flame&&hallShown(d)&&see(px(d.x),d.y*T))list.push({y:(d.y+d.h)*T-2,d:()=>bars(d,d.k,d.k===1?BLUE:GOLD)});
  for(const k in GATES)if(GATES[k].shut()&&see(px(GATES[k].x),GATES[k].y*T))list.push({y:(GATES[k].y+GATES[k].h)*T-2,d:()=>bars(GATES[k],2,'#e4574a')});
  if(see(PLAQUE.x,PLAQUE.y)){R(g,O,PLAQUE.x-10,PLAQUE.y-23,21,14);R(g,'#8f9ba8',PLAQUE.x-9,PLAQUE.y-22,19,12);mark(1,PLAQUE.x-4,PLAQUE.y-16,BLUE);mark(2,PLAQUE.x+5,PLAQUE.y-16,GOLD)}
  for(const l of LEVERS)if(known(l.cell)&&see(l.x,l.y))list.push({y:l.y,d:()=>pedestal(l,flameCol(),flame===1)});
  if(see(LEVER.x,LEVER.y))list.push({y:LEVER.y,d:()=>pedestal(LEVER,S.watch?'#6b7686':'#ff8a7a',!S.watch)});
  for(const s of STATUES)if(see(s.x,s.y))list.push({y:s.y,d(){shadow(s.x,s.y,10,4);g.drawImage(STAT[s.go?1:0],Math.round(s.x-13+(s.go?Math.sin(time*22)*.7:0)),Math.round(s.y-44))}});
  for(const f of FINS)if(see(f.x,f.y,90))list.push({y:f.y+32,d(){R(g,O,f.x-8,f.y-46,17,79);R(g,'#5c6a7a',f.x-7,f.y-45,15,77);R(g,'#8b9bb0',f.x-7,f.y-45,15,20);R(g,'#424e5c',f.x+4,f.y-25,4,57);for(let i=0;i<5;i++)R(g,'#424e5c',f.x-7,f.y-16+i*10,15,1);for(let i=0;i<6;i++)R(g,'#4d6b3c',f.x-6+(i*5)%11,f.y-42+i*12,4,2)}});
  for(const p of PILLARS)if(see(p.x,p.y))list.push({y:p.y,d(){const hide=P.y<p.y&&P.y>p.y-44&&Math.abs(P.x-p.x)<16;g.globalAlpha=hide?.4:1;shadow(p.x,p.y,12,4);R(g,O,p.x-9,p.y-40,18,40);R(g,'#5c6a7a',p.x-8,p.y-39,16,38);R(g,'#8b9bb0',p.x-8,p.y-39,4,38);R(g,O,p.x-11,p.y-43,22,6);R(g,'#8b9bb0',p.x-10,p.y-42,20,4);R(g,'#5b4636',p.x+2,p.y-36,3,34);g.globalAlpha=1}});
  if(see(THRONE.x,THRONE.y))list.push({y:THRONE.y+1,d:()=>arch(THRONE.x,THRONE.y+2,true,BLUE)});
  if(see(OUT.x,OUT.y,90))list.push({y:OUT.y+12,d:()=>arch(OUT.x,OUT.y+14,S.boss,BLUE)});
  if(S.boss&&!ending&&see(STAIRS_UP.x,STAIRS_UP.y))list.push({y:STAIRS_UP.y,d(){arch(STAIRS_UP.x,STAIRS_UP.y,true,'#a5e27a');for(let i=0;i<5;i++)R(g,i%2?'#b7c4d4':'#8b9bb0',STAIRS_UP.x-11+i,STAIRS_UP.y-5-i*5,22-i*2,3)}});
  if(see(FIRE_AT.x,FIRE_AT.y))list.push({y:FIRE_AT.y,d(){const x=FIRE_AT.x,y=FIRE_AT.y,w=Math.sin(time*9)*1.5;shadow(x,y,11,4);R(g,O,x-9,y-5,19,6);R(g,'#77727f',x-8,y-4,17,4);R(g,'#6b4a35',x-6,y-6,13,3);disc(g,'#ff7a3a',x,y-11,5,6+w|0);disc(g,'#ffd45e',x,y-9,3,4)}});
  if(see(landmark.x,landmark.y))list.push({y:landmark.y,d(){R(g,O,landmark.x-12,landmark.y-6,25,10);R(g,'#2f5f8c',landmark.x-11,landmark.y-5,23,8);R(g,'#f6efe0',landmark.x-11,landmark.y-5,6,8)}});
  for(const c of CHESTS)if((c.id!=='l1'||known(15))&&see(c.x,c.y))list.push({y:c.y,d:()=>f2.chestArt(c,f2.taken(c))})}
function shade(cx,cy){
  const L=Wilds.fightLights(),dim=S.boss?.34:inArena()&&f2.state.enemies.some(e=>e.boss2==='keeper'&&!e.dead&&e.phase===2)?.8:.6;
  for(const s of SCONCES)L.push([s.x,s.y+10,78]);for(const l of LEVERS)if(known(l.cell))L.push([l.x,l.y-16,60]);L.push([LEVER.x,LEVER.y-16,54],[FIRE_AT.x,FIRE_AT.y-6,128],[THRONE.x,THRONE.y-8,58],[EXIT.x,EXIT.y-10,56],[OUT.x,OUT.y-8,58],[PLAQUE.x,PLAQUE.y-10,40]);if(S.boss)L.push([STAIRS_UP.x,STAIRS_UP.y-10,70]);
  for(const d of DOORS)if(d.k&&hallShown(d))L.push([px(d.x+d.w/2),(d.y+d.h/2)*T,34]);for(const s of STATUES)L.push([s.x,s.y-16,s.go?46:30]);for(const f of FINS)L.push([f.x-16,f.y,44]);
  for(const e of f2.state.enemies)if(e.boss2==='keeper'&&!e.dead)L.push([e.x,e.y-30,e.phase===2?96:150]);
  Wilds.darken(cx,cy,dim,'#050a14',L);
  /* the breath itself: thin lines drawn toward the mouth, then long ones racing back */
  if(room?.id==='wind'){const w=wind();if(w)for(let i=0;i<(w===2?54:26);i++){const v=w===2?-420:150,len=w===2?26:9,x=cx+((i*97+time*v)%(VW+60)+VW+60)%(VW+60)-30,y=6*T+(i*53)%(9*T-6)+3;if(y<cy||y>cy+VH||x<px(24)||x>px(69))continue;g.globalAlpha=w===2?.5:.4;R(g,i%3?'#cfe8f4':'#8fb8cc',x,y,len,1)}g.globalAlpha=1}}
function draw(){if(!inside()||dialog||P.dead||f2.state.fade)return;const s=spot();if(s)prompt_(s.s?'['+K('interact')+'] '+s.s:s.note,s.o.x,s.o.y-s.dy)}

/* ---------- camera and map (rooms you have walked into on this visit) ---------- */
function camAt(x,y){const fit=(v,view,a,b)=>view>=b-a?(a+b)/2-view/2:clamp(v-view/2,a,b-view);
  return inArena()||x>px(80)?[fit(x,VW,ARENA.x0-24,ARENA.x1+24),fit(y,VH,ARENA.y0-56,ARENA.y1+40)]:[fit(x,VW,px(3),px(78)),fit(y,VH,3*T,63*T)]}
function map(x,y,w,h){R(g,'#0c1018',x,y,w,h);const x0=4,w0=73,k=Math.min(w/w0,h/H),ox=x+(w-w0*k)/2,oy=y+(h-H*k)/2,box=([a,b,c,d],col)=>R(g,col,ox+(a-x0)*k,oy+b*k,Math.max(1,Math.ceil(c*k)),Math.max(1,Math.ceil(d*k))),been=id=>visited.has(id),cell=i=>been('c'+i);
  if(inArena()){const m=Math.min(w,h)*.5;R(g,'#5c6a7a',x+w/2-m/2,y+h/2-m*.35,m,m*.7);const n=w>60?2:1,dot=(o,c)=>{const a=x+w/2+(o.x-(ARENA.x0+ARENA.x1)/2)/(28*T)*m,b=y+h/2+(o.y-(ARENA.y0+ARENA.y1)/2)/(18*T)*m*.7;R(g,O,a-n,b-n,n*2+1,n*2+1);R(g,c,a-n+1,b-n+1,n*2-1,n*2-1)};const e=f2.state.enemies.find(e=>e.boss2==='keeper'&&!e.dead);if(e)dot(e,'#ff5747');window.Together?.dots?.(dot,1);dot(P,'#fff');return}
  if(been('gate')||cell(13))box(HALLS[0],'#434f5e');if(cell(2)||been('wind'))box(HALLS[1],'#434f5e');if(cell(4)||been('wind'))box(HALLS[5],'#434f5e');if(cell(16)||been('gate'))box(HALLS[6],'#434f5e');if(been('wind')||been('bowed'))box(HALLS[2],'#434f5e');if(been('bowed')||been('rest'))box(HALLS[3],'#434f5e');if(been('rest')||S.cut)box(HALLS[4],'#434f5e');
  for(const d of DOORS)if(cell(d.a)||cell(d.b))box(d.hall,!d.k?'#434f5e':d.k===1?BLUE:GOLD);
  for(const r of ROOMS)if(r.id!=='boss'&&been(r.id))box(r.r,r.id==='rest'?'#6f9048':r===room?'#a9b8cc':'#66768a');
  const n=w>60?2:1,dot=(o,c)=>{const a=ox+((o.x-X0)/T-x0)*k,b=oy+o.y/T*k;R(g,O,a-n,b-n,n*2+1,n*2+1);R(g,c,a-n+1,b-n+1,n*2-1,n*2-1)};
  dot(EXIT,'#c98af0');if(been('rest'))dot(THRONE,'#ff5747');window.Together?.dots?.(dot,1);dot(P,'#fff')}
function bigMap(){buttons=[];const h=Math.min(VH-46,250),w=Math.min(VW-40,Math.round(h*73/H)+20),x=(VW-w)/2|0,y=18;g.globalAlpha=.75;R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;ctext('THE STILLWICK',VW/2,5,'#ffd45e','#2b1a22');panel(x-4,y-4,w+8,h+8);map(x,y,w,h);button(VW/2-25,y+h+7,50,13,'CLOSE',()=>openMenu('map'))}

const safe=(x,y)=>x>px(56)&&x<px(77)&&y>42*T&&y<57*T?{name:"THE KEEPER'S REST"}:undefined;
function load(d){S=blank();for(const k in S)S[k]=d?.[k]===true;flame=1;settleStatues();if(inside()){f2.state.enemies=f2.state.enemies.filter(e=>!e.f3);arrive();boars=f2.state.enemies}}
return{tell,take,hides,tick(dt){clock+=dt},inside,blocked:blocked_,safe,name:()=>room?room.name:'THE STILLWICK',ground,scene,shade,draw,map,bigMap,cam:camAt,arrive,enter,toBoss,quests,landmark,load,save:()=>({...S}),reset:()=>load(null),
  at,get arena(){return inside()&&inArena()?ARENA:null},get state(){return S},get flame(){return flame},get room(){return room?.id},wind,sheltered,turn,cells:CELLS,rooms:ROOMS,doors:DOORS,levers:LEVERS,statues:STATUES,fins:FINS,lever:LEVER,throne:THRONE,exitAt:EXIT,arriveAt:ARRIVE,chests:CHESTS,home:HOME,out:OUT,stairsUp:STAIRS_UP};
})();
