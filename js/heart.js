"use strict";
/* heart.js: THE HEARTSPIRE, the dungeon in the middle of Floor 6, and VARROWEN, THE WHEELWRIGHT, its floor boss. Load AFTER lands.js and BEFORE camera.js.
   Same interface as labyrinth.js, on Floor 2's engine: its own piece of the world, further west than Floor 6 itself (x < -115000).
   Way through: the hall of five doors, the long stair, the turning spokes, the three rings, the meeting of lands (a fight), the wheelwright's rest, then the hub.
   A barred way from the rest back to the first hall makes it a loop. All positions are in tiles of this place. */
window.Heart=(function(){
const f2=window.floor2,X0=-125000,W=124,H=72,O='#2b1a22',LC=['#74ab58','#7fd8c0','#e8785a','#c8d4e8','#ffd45e'];
const px=x=>X0+x*T,at=(x,y)=>({x:px(x),y:y*T}),near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r,tx=x=>(x-X0)/T;
const inside=()=>f2.state.on&&P.x<-115000,say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};
const ROOMS=[{id:'gate',name:'THE HALL OF FIVE DOORS',r:[12,52,15,12]},{id:'stair',name:'THE LONG GALLERY',r:[6,33,27,14]},{id:'spokes',name:'THE TURNING SPOKES',r:[6,2,27,26]},{id:'rings',name:'THE THREE RINGS',r:[39,5,20,18]},
  {id:'hall',name:'THE MEETING OF LANDS',r:[36,29,27,17]},{id:'rest',name:"THE WHEELWRIGHT'S REST",r:[40,52,20,12]},{id:'hub',name:'THE HUB',r:[84,20,32,24]}];
const HALLS=[[18,47,3,5],[18,27,3,6],[32,13,7,3],[48,23,3,6],[48,46,3,6],[27,57,13,3]],HUBC=[19.5,15],BC=[100,32],RX=15.4,RY=11;
const MAP=new Uint8Array(W*H),open=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&MAP[j*W+i]===1;
for(const[x,y,w,h]of[...ROOMS.filter(r=>r.id!=='spokes'&&r.id!=='hub').map(r=>r.r),...HALLS])for(let j=y;j<y+h;j++)MAP.fill(1,j*W+x,j*W+x+w);
/* two round rooms. In the first a wall runs from the hub to the rim, just beside the way in: it is the long way round or none */
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const d=Math.hypot(i+.5-HUBC[0],j+.5-HUBC[1]);if(d<13)MAP[j*W+i]=d<3.2||(i===22||i===23)&&j>15&&j<29?0:1;if(((i+.5-BC[0])/RX)**2+((j+.5-BC[1])/RY)**2<1)MAP[j*W+i]=1}
const blank=()=>({known:false,told:false,rings:false,hall:false,cut:false});
const OFF=[2,4,0];                       // how far each ring stands from where it belongs. Found by script: exactly one shortest answer, seven turns
let S=blank(),room=null,visited=new Set(),clock=0,art=null,ending=0,rings=OFF.slice(),spin=[0,0,0],quiet=0,shardT=0;
const F6=()=>Floor6.state,lent=k=>!!window.Together?.lent?.(k),inTile=(q,i,j)=>i>=q.x&&i<q.x+q.w&&j>=q.y&&j<q.y+q.h;
const GATES={rings:{x:48,y:25,w:3,h:1,shut:()=>!S.rings&&!lent('rings')},hall:{x:48,y:48,w:3,h:1,shut:()=>!S.hall&&!lent('hall')},cut:{x:34,y:57,w:1,h:3,shut:()=>!S.cut&&!lent('cut')}};
const solids=[],solid=(x,y,w,h)=>solids.push({x,y,w,h});
function blocked_(x,y,r){for(const a of[x-r,x+r])for(const b of[y-r*.6,y+r*.5]){const i=Math.floor((a-X0)/T),j=Math.floor(b/T);if(!open(i,j))return true;for(const k in GATES)if(GATES[k].shut()&&inTile(GATES[k],i,j))return true}
  return solids.some(s=>x+r>s.x&&x-r<s.x+s.w&&y+r*.6>s.y&&y-r*.6<s.y+s.h)}

/* ---------- furniture ---------- */
const EXIT=at(19.5,64),ARRIVE=at(19.5,60.2),PLAQUE=at(24,52),THRONE=at(56,52),FIRE_AT=at(44.5,57.5),BAR=at(34.5,58.5),OUT=at(100,42.6),HOME=at(100,29);
const landmark={x:px(42.5),y:61.5*T,name:"WHEELWRIGHT'S REST"},LEVERS=[[43.5,19.5],[49.5,21],[55.5,19.5]].map(([x,y],i)=>({i,...at(x,y)})),WHEEL=at(49.5,12.4);
const PILLARS=[[14.5,55],[24.5,55],[14.5,60.5],[24.5,60.5],[11,37.5],[19.5,41],[28,37.5],[41,33],[58,33],[41,42.5],[58,42.5],[89,27],[111,27],[89,37.5],[111,37.5]].map(p=>at(...p));
solid(FIRE_AT.x-7,FIRE_AT.y-6,14,8);for(const l of LEVERS)solid(l.x-6,l.y-6,12,7);for(const p of PILLARS)solid(p.x-9,p.y-8,18,8);
const LAMPS=[[14,52],[16.5,52],[22,52],[8,33],[14,33],[25,33],[31,33],[41,5],[45,5],[54,5],[58,5],[38,29],[44,29],[55,29],[61,29],[42,52],[46,52]].map(([x,y],i)=>({x:px(x),y:y*T-20,c:LC[i%5]}));
const CHESTS=[{id:'k1',...at(30,45.4),col:1200,gpotion:2,hushsilver:5,xp:1200},{id:'k2',...at(61,44.6),col:1200,elderbark:4,moonbloom:4,xp:1200}];f2.chests.push(...CHESTS);

/* ---------- the turning spokes: three beams go round, stop, blink, and go back the other way ---------- */
const ARMS=3,SPEED=.42,GO=7.5,STOP=1.4,HURT=46;
const phase_=()=>{const n=GO+STOP,k=clock%(2*n),back=k>=n,t=k%n;return{ang:(back?1-Math.min(1,t/GO):Math.min(1,t/GO))*GO*SPEED,stop:t>GO,back}};
const HB=at(...HUBC),arms=()=>{const a=phase_().ang;return Array.from({length:ARMS},(_,i)=>a+i*TAU/ARMS+.2)};
function spokes(){if(phase_().stop)return;const dx=P.x-HB.x,dy=P.y-HB.y;for(const a of arms()){const l=dx*Math.cos(a)+dy*Math.sin(a),p=-dx*Math.sin(a)+dy*Math.cos(a);if(l>48&&l<13*T&&Math.abs(p)<9&&P.inv<=0&&P.state!=='dodge')hurtPlayer(trap(HURT),HB.x,HB.y)}}

/* ---------- the three rings: every lever turns two of them by one land. All five colours have to stand in line ---------- */
const TURNS=[[0,1],[1,2],[0,2]],solved=()=>rings.every(r=>r===0);
function turn(l){for(const i of TURNS[l.i]){rings[i]=(rings[i]+1)%5;spin[i]=1}shake=3;beep(110,.4,'square',.05,30);beep(420,.15,'triangle',.05,60);if(!solved())return;S.rings=true;save();P.state='idle';const G_=at(49.5,25),h=[P.x,P.y-8];
  Scenes.play([{wait:.6},{run(){shake=6;sfx.up();for(let i=0;i<5;i++)sparks(WHEEL.x+Math.cos(i*1.257-1.57)*70,WHEEL.y+Math.sin(i*1.257-1.57)*70,16,[LC[i],'#fff'],90)}},{say:[null,'Five colors, each in its place. Something heavy begins to move under the floor.']},{pan:[G_.x,G_.y],t:.9},{run(){dust(G_.x,G_.y,24,'#8f97ba');beep(80,.6,'square',.07,-30)}},{wait:.5},{pan:h,t:.6}])}

/* ---------- foes ---------- */
const foe=(type,x,y,o)=>Object.assign(f2.make(type,px(x),y*T),{f3:true,depth:true,look:type,...o});
const band=()=>[foe('barkmask',10.5,41.5),foe('barkcaller',14,43.5),foe('dunesting',26.5,41.5),...(S.hall?[]:[['mossape',43,37.5],['jackal',40.5,40],['skink',45.5,40.5],['claybrute',56,37.5],['barkcaller',59,40],['bogshell',54,42]].map(([t,x,y])=>foe(t,x,y,{hall:true})))];
const ARENA={x0:px(84),x1:px(116),y0:20.6*T,y1:43.4*T},inArena=()=>P.x>px(80);
const LAST=.25,DROP={owner:null},later=(e,t,fn)=>(e.queue||(e.queue=[])).push({t,fn}),toP=e=>Math.atan2(P.y-e.y,P.x-e.x),Z=(e,o)=>Attacks.add({owner:e,style:'moon',x:e.x,y:e.y,...o});
f2.BOSSES.wright={name:'VARROWEN, THE WHEELWRIGHT',short:'VARROWEN',hp:19000,r:19,speed:40,contact:36,col:2300,xp:5400,pool:['cleave','slam','volley','charge'],two:'THE WHEEL TURNS BACKWARD',power:60};
f2.ATK.wright={cleave:{tell:.78,r:92,half:1.15,dmg:64},slam:{tell:.9,r:72,dmg:66},ring:{tell:.85,r:142,dmg:58},volley:{tell:.72,dmg:38},charge:{tell:.68,time:.48,speed:262,dmg:64}};
const mid_=(e,s=.3)=>{const l=Math.hypot(e.hx-e.x,e.hy-e.y);if(l>8)e.motion={vx:(e.hx-e.x)/s,vy:(e.hy-e.y)/s,t:s}};
Object.assign(Attacks.MOVES,{
  /* five beams from the middle that step round. In the second half they change their mind once */
  wheelspokes:{title:'THE GREAT WHEEL',dur:5,run(e,o){mid_(e);later(e,.35,()=>{const a0=toP(e)+.6,s=Math.random()<.5?1:-1,n=o.enraged?10:8;let a=a0;for(let q=0;q<n;q++){for(let i=0;i<5;i++)Z(e,{kind:'lane',ang:a+i*TAU/5,len:262,w:21,delay:q*.42,tell:.8,dmg:o.dmg});a+=s*(o.enraged&&q>=n/2?-.25:.25)}});e.castT=(o.enraged?10:8)*.42+1.2}},
  /* the floor is cut into five lands. One is safe, and the next safe one is always its neighbour */
  fivelands:{title:'FIVE LANDS',dur:6,run(e,o){mid_(e);later(e,.35,()=>{const n=o.enraged?5:4,a0=-Math.PI/2;let safe=Math.round((toP(e)-a0)/(TAU/5));for(let q=0;q<n;q++){for(let i=0;i<5;i++)if((i-safe)%5!==0)Z(e,{kind:'cone',ang:a0+i*TAU/5,half:.6,r:264,delay:q*1.2,tell:1.1,dmg:o.dmg});safe+=Math.random()<.5?1:-1}});e.castT=(o.enraged?5:4)*1.2+.6}},
  rimhub:{title:'RIM AND HUB',dur:4,run(e,o){const l=o.enraged?[[0,84],[84,250],[0,84],[84,250]]:[[84,250],[0,84],[84,250]];l.forEach(([r0,r],i)=>Z(e,{kind:r0?'ring':'circle',r0,r,delay:i*.85,tell:.95,dmg:o.dmg}));e.castT=l.length*.85+.4}},
  fiveblows:{title:'FIVE HAMMER BLOWS',dur:3.6,run(e,o){for(let i=0;i<5;i++)later(e,i*.44,()=>{const x=P.x,y=P.y,big=i===4;Z(e,{x,y,r:big?46:27,tell:big?.85:.6,dmg:Math.round(o.dmg*(big?1.25:.55))});if(big)Z(e,{x,y,kind:'ring',r0:54,r:96,delay:.55,tell:.75,dmg:Math.round(o.dmg*.8)})})}},
  /* the outer rim burns for a while, and the fight goes on in what is left */
  closingrim:{title:'THE RIM CLOSES',dur:3.4,run(e,o){Attacks.add({owner:e,style:'fire',x:e.hx,y:e.hy,kind:'ring',r0:112,r:290,tell:1.5,linger:5,dmg:Math.round(o.dmg*.9)});for(let i=0;i<3;i++)later(e,1.5+i*.6,()=>Z(e,{x:P.x,y:P.y,r:30,tell:.75,dmg:Math.round(o.dmg*.7)}))}}});
Attacks.SETS.wright=['fivelands','fiveblows','wheelspokes','rimhub','closingrim'];
function wright(){const e=f2.boss('wright',HOME.x,HOME.y);return Object.assign(e,{f3:true,look:'wright',arena:ARENA,here:inArena,
  fell(){F6().boss=true;inv.gpotion=(inv.gpotion||0)+4;inv.hushsilver=(inv.hushsilver||0)+10;ending=1.6;num(P.x,P.y+8,'+ HUBSTONE','#ffe9a8');num(P.x,P.y+18,'+10 HUSHSILVER','#fff3d6');banner={s:'FLOOR 6 CLEARED',t:-1.5,small:true,col:'#ffd45e'}}})}
f2.born['boss:wright']={at:'hub',make:wright,had:()=>F6().boss};
/* runs in the game of whoever leads, also while they are down or in a menu (together.js) */
function tick(dt){clock+=dt;const e=f2.state.enemies.find(e=>e.boss2==='wright'&&!e.dead);if(!e)return;const lead=!window.Together?.on||Together.master();
  if(lead){if(e.phase===2&&!e.third&&e.hp<e.max*LAST){e.third=true;shake=10;say('THE WHEEL BREAKS','#ff5a7a');beep(150,1.6,'sawtooth',.06,-70);sparks(e.x,e.y-40,60,[...LC,'#fff'],170)}
    if(e.phase!==2)e.third=false;e.look=e.third?'wright3':e.phase===2?'wright2':'wright';
    if(e.third&&e.aggro&&(shardT-=dt)<=0){shardT=1.6;const l=window.Together?.on?Together.everyone().filter(p=>!p.dead):[P];for(const p of l)Attacks.add({owner:DROP,style:'moon',x:p.x,y:p.y,r:22,tell:1.05,dmg:46})}}
  if(e.third&&Math.random()<dt*9)parts.push({x:e.x+rand(-34,34),y:e.y-rand(40,96),vx:rand(-20,20),vy:rand(-6,16),g:90,t:0,life:.8,c:LC[Math.random()*5|0],s:2})}
function arrive(){room=null;visited=new Set();clock=0;ending=0;quiet=0;rings=S.rings?[0,0,0]:OFF.slice();spin=[0,0,0];if(!inside())return;f2.state.enemies.push(...band());if(!F6().boss)f2.state.enemies.push(wright())}

/* the foes of the fight are known by where they belong, so it also works in the game of a friend who only sees them */
const inRect=([x,y,w,h],o,m=0)=>o.x>px(x)-m&&o.x<px(x+w)+m&&o.y>y*T-m&&o.y<(y+h)*T+m,guard=e=>!e.dead&&!e.prop&&e.hx>px(36)&&e.hx<px(63)&&e.hy>29*T&&e.hy<46*T;
const roomOf=o=>ROOMS.find(r=>inRect(r.r,o,8));

/* ---------- travel and things to use ---------- */
const enter=()=>{f2.place(ARRIVE.x,ARRIVE.y,'up');S.known=true;save()},toBoss=()=>f2.place(OUT.x,OUT.y-40,'up'),leave=()=>f2.place(Floor6.spire.x,Floor6.spire.y+30,'down');
const tell=(...l)=>{P.state='idle';Scenes.play(l.map(s=>({say:[null,s]})))};
function spot(){
  if(inArena()){if(near({x:OUT.x,y:OUT.y-10},30))return F6().boss?{o:OUT,dy:44,s:'LEAVE',fn:()=>f2.fade(leave)}:{o:OUT,dy:44,note:'SEALED',fn(){say('THE WAY BACK IS SEALED','#ffb0a0')}};return null}
  if(near({x:EXIT.x,y:EXIT.y-10},26))return{o:EXIT,dy:36,s:'LEAVE',fn:()=>f2.fade(leave)};
  if(near({x:PLAQUE.x,y:PLAQUE.y+10},24))return{o:PLAQUE,dy:44,s:'READ',fn(){tell('Five peoples built this wheel, one spoke each, and Varrowen fitted them together.','While it turned, no land was always wet and none was always dry. Then came the quarrel over the keep.','Below, in a craftsman\'s neat hand: They would not share it. So I stopped it.')}};
  if(!S.rings){const l=LEVERS.find(l=>near({x:l.x,y:l.y+4},22));if(l)return{o:l,dy:42,s:'TURN',fn:()=>turn(l)}}
  if(!S.cut&&near(BAR,34))return P.x>BAR.x?{o:BAR,dy:34,s:'LIFT THE BAR',fn(){S.cut=true;save();shake=5;sfx.up();dust(BAR.x,BAR.y,20,'#8f97ba');say('SHORTCUT OPEN')}}:lent('cut')?null:{o:BAR,dy:34,note:'BARRED FROM THE OTHER SIDE',fn(){say('BARRED FROM THE OTHER SIDE','#ffb0a0')}};
  if(near({x:THRONE.x,y:THRONE.y+10},28))return{o:THRONE,dy:60,s:F6().boss?'THE HUB':'FACE THE WHEELWRIGHT',fn:()=>f2.fade(toBoss)};
  if(near(FIRE_AT,26))return{o:FIRE_AT,dy:34,s:'COOK',fn(){P.state='idle';openMenu('f2cook')}};
  const c=CHESTS.find(c=>!f2.taken(c)&&near(c,22));if(c)return{o:c,dy:36,s:'OPEN',fn:()=>f2.openChest(c)};return null}
function goal(){if(inArena())return f2.state.enemies.find(e=>e.boss2==='wright'&&!e.dead)||null;const id=room?.id||'gate';
  return id==='rest'?THRONE:id==='gate'?S.cut?at(33,58.5):at(19.5,49):id==='stair'?at(19.5,30):id==='spokes'?at(34,14.5):id==='rings'?GATES.rings.shut()?WHEEL:at(49.5,24):S.hall||!GATES.hall.shut()?at(49.5,49):f2.state.enemies.find(guard)||at(49.5,49)}
const NOTE={gate:'FIND THE WAY TO THE HUB',stair:'GO ON UP',spokes:'THE LONG WAY ROUND',rings:'BRING THE COLORS IN LINE',hall:'ALL FIVE LANDS ARE HERE',rest:'FACE VARROWEN'};
const quests=()=>F6().boss?[]:[{id:'f6:heart',name:'THE HEARTSPIRE',note:NOTE[room?.id]||'FACE VARROWEN',row:inArena()?'DEFEAT VARROWEN':'REACH THE HUB',to:goal}];

/* ---------- hooks ---------- */
const base={update,interact},once=new Set();
interact=function(){if(!inside()||dialog)return base.interact();if(P.dead||f2.state.fade)return;const s=spot();if(s)s.fn()};
update=function(dt){if(inside()&&!inArena()){const h=roomOf(P);for(const e of f2.state.enemies)if(!e.aggro&&!e.dead&&!e.prop)e.blind=roomOf(e)!==h}      // nobody notices you through a wall
  base.update(dt);if(!inside())return;for(let i=0;i<3;i++)spin[i]=Math.max(0,spin[i]-dt*3);
  const r=ROOMS.find(r=>inRect(r.r,P));if(r){room=r;visited.add(r.id)}if(dialog||menu||f2.state.fade||hitstop>0)return;tick(dt);if(P.dead)return;
  if(!S.told){S.told=true;save();P.state='idle';Scenes.play([{wait:.3},{say:[null,'Five doors lead in here, one for every land. Only yours has been opened in a hundred years.']},{say:[null,'Somewhere above, wood creaks against stone, as if something very large wanted to turn.']}]);return}
  if(ending>0&&(ending-=dt)<=0){P.state='idle';const h=[P.x,P.y-8],c=at(100,30);Scenes.play([{wait:.3},{pan:[c.x,c.y],t:1},{run(){shake=6;sfx.up();for(let i=0;i<5;i++)sparks(c.x+Math.cos(i*1.257)*90,c.y+Math.sin(i*1.257)*70,20,[LC[i],'#fff'],100)}},{say:[null,'The great wheel shudders, catches, and begins to turn.']},{say:[null,'High up, light passes from window to window. Green, blue, red, white, gold. And green again.']},{pan:h,t:1}],()=>say('THE BROKEN WHEEL TURNS AGAIN'));return}
  if(room?.id==='spokes'){spokes();if(!once.has('spokes')){once.add('spokes');say('THEY STOP, BLINK, AND TURN BACK','#a8e6ff')}}
  if(room?.id==='rings'&&!S.rings&&!once.has('rings')){once.add('rings');say('EVERY LEVER TURNS TWO RINGS','#a8e6ff')}
  if(!S.hall&&room?.id==='hall'){if(f2.state.enemies.some(guard))quiet=0;else if((quiet+=dt)>.8){S.hall=true;save();shake=6;sfx.up();const G_=at(49.5,48);dust(G_.x,G_.y,24,'#8f97ba');say('THE GATE DROPS')}}};

/* ---------- drawing. Floor and walls are painted once, on the first visit ---------- */
function paint(){const[c,x]=mk(W*T,H*T);let s=4711;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;R(x,'#0b0b18',0,0,W*T,H*T);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=i*T,b=j*T;
    if(open(i,j)){R(x,['#4a5074','#50567c','#454b6d'][rnd()*3|0],a,b,16,16);R(x,'#363b58',a,b,16,1);if((i+j)%2)R(x,'#363b58',a,b,1,16);R(x,'#626a92',a+1,b+1,14,1);for(let n=0;n<3;n++)R(x,rnd()<.5?'#626a92':'#3c4262',a+rnd()*13,b+2+rnd()*12,rnd()*3+1|0,1);
      if(!open(i,j-1)){x.globalAlpha=.4;R(x,'#0b0b18',a,b,16,6);x.globalAlpha=1}continue}
    if(open(i,j+1)||open(i,j+2)){const low=open(i,j+1);R(x,'#7078a0',a,b,16,16);R(x,'#4c5276',a,b+15,16,1);R(x,'#4c5276',a+((i+j)%2?5:11),b,1,16);R(x,'#8f97ba',a,b,16,low?1:3);if(!low){R(x,'#c4cae0',a,b,16,2);R(x,'#a8824a',a,b+10,16,3);R(x,'#d9b46a',a,b+10,16,1)}continue}
    let edge=false;for(const[p,q]of[[1,0],[-1,0],[0,-1],[1,-1],[-1,-1],[1,1],[-1,1],[1,2],[-1,2]])if(open(i+p,j+q))edge=true;
    if(edge){R(x,'#22253c',a,b,16,16);if(open(i,j-1))R(x,'#8f97ba',a,b,16,2);if(open(i-1,j)||open(i-1,j+2))R(x,'#4c5276',a,b,2,16);if(open(i+1,j)||open(i+1,j+2))R(x,'#4c5276',a+14,b,2,16)}}
  const dot=(X,Y,c,w=3)=>{if(open(X/T|0,Y/T|0))R(x,c,X,Y,w,2)};
  /* rings of brass in the round floors, and in the last room the five lands themselves */
  for(const r of[5.4,9,12.4])for(let k=0;k<500;k++)dot(HUBC[0]*T+Math.cos(k/500*TAU)*r*T,HUBC[1]*T+Math.sin(k/500*TAU)*r*T,k%25?'#a8824a':'#d9b46a');
  for(let j=20;j<44;j++)for(let i=84;i<116;i++)if(open(i,j))for(let q=0;q<26;q++){const X=i*T+rnd()*15,Y=j*T+rnd()*15,a=(Math.atan2(Y-29*T,X-100*T)+Math.PI/2+TAU/10+TAU)%TAU,l=a/(TAU/5)|0,e=Math.abs(a%(TAU/5)-TAU/10);if(e<TAU/10-.03){x.globalAlpha=.34;R(x,LC[l%5],X,Y,3,1);x.globalAlpha=1}}
  for(let i=0;i<5;i++){const a=-Math.PI/2+(i+.5)*TAU/5;for(let r=44;r<270;r+=2){const X=100*T+Math.cos(a)*r,Y=29*T+Math.sin(a)*r;dot(X,Y,'#a8824a',4);dot(X,Y,'#d9b46a',1)}}for(const r of[44,112])for(let k=0;k<500;k++)dot(100*T+Math.cos(k/500*TAU)*r,29*T+Math.sin(k/500*TAU)*r,'#d9b46a');
  for(let i=0;i<5;i++){R(x,LC[i],(14+i*2.6)*T,58*T,14,14);R(x,'#363b58',(14+i*2.6)*T+3,58*T+3,8,8);R(x,LC[i],(14+i*2.6)*T+5,58*T+5,4,4)}return c}
/* a sign for each land, so the colours are not all there is to go by */
function glyph(i,x,y){x=Math.round(x);y=Math.round(y);disc(g,O,x,y,6,6);const c='#fff8e7';if(i===0){R(g,c,x-1,y-4,2,8);R(g,c,x-3,y-2,6,2);R(g,c,x-2,y+1,4,1)}else if(i===1){R(g,c,x-1,y-4,2,3);disc(g,c,x,y+1,3,3)}else if(i===2){R(g,c,x-3,y+1,6,2);R(g,c,x-2,y-1,4,2);R(g,c,x,y-4,2,3)}else if(i===3){for(let k=0;k<4;k++)R(g,c,x-4+k,y-2+k,8-k*2,1)}else{disc(g,c,x,y,2,2);for(const[a,b]of[[-4,0],[3,0],[0,-4],[0,3]])R(g,c,x+a,y+b,1,1)}}
function wheel(){const{x,y}=WHEEL,done=S.rings;disc(g,'#22253c',x,y,92,92);for(let r=0;r<3;r++){const q=78-r*22,turn_=(rings[r]-spin[r]*(1-spin[r]*0))*TAU/5;for(let i=0;i<5;i++){const a=-Math.PI/2+i*TAU/5+turn_;g.globalAlpha=done?.95:.8;g.strokeStyle=LC[i];g.lineWidth=17;g.beginPath();g.arc(x,y,q,a-.57,a+.57);g.stroke();g.globalAlpha=1;glyph(i,x+Math.cos(a)*q,y+Math.sin(a)*q)}g.strokeStyle='#d9b46a';g.lineWidth=1.5;g.beginPath();g.arc(x,y,q+10,0,TAU);g.stroke()}g.lineWidth=1;disc(g,'#a8824a',x,y,18,18);disc(g,'#4a5074',x,y,15,15);disc(g,done?'#ffe9a0':'#22253c',x,y,8,8);
  for(let i=0;i<5;i++){const a=-Math.PI/2+i*TAU/5,X=x+Math.cos(a)*101,Y=y+Math.sin(a)*101;disc(g,O,X,Y,8,8);disc(g,LC[i],X,Y,7,7);glyph(i,X,Y)}}
const beams=()=>{const{stop}=phase_(),blink=stop&&(time*8|0)%2;for(const a of arms()){const c=Math.cos(a),s=Math.sin(a),x0=HB.x+c*50,y0=HB.y+s*50,x1=HB.x+c*12.7*T,y1=HB.y+s*12.7*T;for(const[w,col,al]of stop?[[13,'#5ad0ff',blink?.3:.12],[2,'#d8f8ff',.5]]:[[20,'#ff5436',.3],[11,'#ffb45e',.75],[4,'#fff6c2',1]]){g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}}g.globalAlpha=1;g.lineWidth=1};
function ground(){if(!art)art=paint();R(g,'#0b0b18',cam.x-4,cam.y-4,VW+8,VH+8);g.drawImage(art,X0,0);if(Math.abs(cam.x+VW/2-WHEEL.x)<VW/2+120&&Math.abs(cam.y+VH/2-WHEEL.y)<VH/2+120)wheel();if(Math.abs(cam.x+VW/2-HB.x)<VW/2+230&&Math.abs(cam.y+VH/2-HB.y)<VH/2+230)beams();R(g,'#4c5276',EXIT.x-20,EXIT.y-8,40,8);R(g,'#a8e6ff',EXIT.x-16,EXIT.y-5,32,2);
  if(F6().boss&&inArena()){const x=HOME.x,y=HOME.y;g.globalAlpha=.22;for(let i=0;i<5;i++){const a=time*.25+i*TAU/5;g.strokeStyle=LC[i];g.lineWidth=16;g.beginPath();g.arc(x,y,100,a,a+1.1);g.stroke()}g.globalAlpha=1;g.lineWidth=1}}
function bars(q){const x=px(q.x),y=q.y*T,w=q.w*T,h=q.h*T;if(q.w>1){for(let i=3;i<w;i+=7){R(g,O,x+i-1,y-16,5,31);R(g,'#a8824a',x+i,y-15,3,29);R(g,'#ffe0a0',x+i,y-15,1,29)}R(g,O,x-1,y-8,w+2,6);R(g,'#8f97ba',x,y-7,w,4)}else{R(g,O,x,y-16,16,h+16);R(g,'#7078a0',x+1,y-15,14,h+14);R(g,'#c4cae0',x+1,y-15,14,5);for(let j=4;j<h;j+=12)R(g,'#a8824a',x+1,y+j,14,3)}}
function lever(l){const[a,b]=TURNS[l.i];shadow(l.x,l.y,9,3);R(g,O,l.x-7,l.y-13,15,14);R(g,'#7078a0',l.x-6,l.y-12,13,12);R(g,'#c4cae0',l.x-6,l.y-12,13,2);const s=spin[a]>0?4:-4;R(g,O,l.x-2+s,l.y-24,4,13);R(g,'#d9b46a',l.x-1+s,l.y-23,2,12);disc(g,O,l.x+s,l.y-26,5,5);disc(g,S.rings?'#8f97ba':'#ffb45e',l.x+s,l.y-26,4,4);
  /* which two rings it moves: three circles, two of them bright */for(let r=2;r>=0;r--){g.strokeStyle=(2-r)===a||(2-r)===b?'#ffd45e':'#363b58';g.lineWidth=1.6;g.beginPath();g.arc(l.x,l.y+15,3+r*4,0,TAU);g.stroke()}g.lineWidth=1}
function scene(list){const see=(x,y,m=70)=>x>cam.x-m&&x<cam.x+VW+m&&y>cam.y-m&&y<cam.y+VH+m;
  for(const s of LAMPS)if(see(s.x,s.y)){R(g,O,s.x-6,s.y-12,13,20);R(g,s.c,s.x-5,s.y-11,11,18);R(g,O,s.x,s.y-12,1,20);R(g,O,s.x-5,s.y-3,11,1);g.globalAlpha=.5;R(g,'#fff',s.x-4,s.y-10,3,6);g.globalAlpha=1}
  for(const k in GATES)if(GATES[k].shut()&&see(px(GATES[k].x),GATES[k].y*T))list.push({y:(GATES[k].y+GATES[k].h)*T-2,d:()=>bars(GATES[k])});
  if(see(PLAQUE.x,PLAQUE.y)){R(g,O,PLAQUE.x-10,PLAQUE.y-23,21,14);R(g,'#d9b46a',PLAQUE.x-9,PLAQUE.y-22,19,12);for(let i=0;i<3;i++)R(g,'#7a5a30',PLAQUE.x-6,PLAQUE.y-19+i*3,13,1)}
  if(see(HB.x,HB.y,90))list.push({y:HB.y+50,d(){disc(g,O,HB.x,HB.y,51,51);disc(g,'#7078a0',HB.x,HB.y-4,49,46);disc(g,'#8f97ba',HB.x,HB.y-9,44,38);disc(g,'#4c5276',HB.x,HB.y-9,31,27);disc(g,phase_().stop?'#5ad0ff':'#ff8a3a',HB.x,HB.y-9,18,16);disc(g,'#fff6c2',HB.x,HB.y-9,9,8);const a0=phase_().ang;for(let i=0;i<5;i++)disc(g,LC[i],HB.x+Math.cos(a0+i*1.257)*37,HB.y-9+Math.sin(a0+i*1.257)*32,4,4)}});
  for(const l of LEVERS)if(see(l.x,l.y))list.push({y:l.y,d:()=>lever(l)});
  for(const p of PILLARS)if(see(p.x,p.y))list.push({y:p.y,d(){g.globalAlpha=P.y<p.y&&P.y>p.y-44&&Math.abs(P.x-p.x)<16?.4:1;shadow(p.x,p.y,12,4);R(g,O,p.x-9,p.y-40,18,40);R(g,'#7078a0',p.x-8,p.y-39,16,38);R(g,'#a9b1cc',p.x-8,p.y-39,4,38);R(g,'#4c5276',p.x+4,p.y-39,4,38);R(g,O,p.x-11,p.y-43,22,7);R(g,'#d9b46a',p.x-10,p.y-42,20,5);R(g,O,p.x-11,p.y-6,22,7);R(g,'#a8824a',p.x-10,p.y-5,20,5);g.globalAlpha=1}});
  if(see(THRONE.x,THRONE.y))list.push({y:THRONE.y+1,d:()=>arch(THRONE.x,THRONE.y+2,true,'#ffd45e')});if(see(OUT.x,OUT.y,90))list.push({y:OUT.y+12,d:()=>arch(OUT.x,OUT.y+14,F6().boss,'#a8e6ff')});
  if(see(FIRE_AT.x,FIRE_AT.y))list.push({y:FIRE_AT.y,d(){const{x,y}=FIRE_AT,w=Math.sin(time*9)*1.5;shadow(x,y,11,4);R(g,O,x-9,y-5,19,6);R(g,'#77727f',x-8,y-4,17,4);disc(g,'#ff7a3a',x,y-11,5,6+w|0);disc(g,'#ffd45e',x,y-9,3,4)}});
  if(see(landmark.x,landmark.y))list.push({y:landmark.y,d(){R(g,O,landmark.x-12,landmark.y-6,25,10);R(g,'#8a5a3a',landmark.x-11,landmark.y-5,23,8);R(g,'#f6efe0',landmark.x-11,landmark.y-5,6,8)}});
  for(const c of CHESTS)if(see(c.x,c.y))list.push({y:c.y,d:()=>f2.chestArt(c,f2.taken(c))})}
function shade(cx,cy){const L=Wilds.fightLights();for(const s of LAMPS)L.push([s.x,s.y+10,76]);for(const l of LEVERS)L.push([l.x,l.y-14,58]);L.push([WHEEL.x,WHEEL.y,140],[HB.x,HB.y,96],[FIRE_AT.x,FIRE_AT.y-6,128],[THRONE.x,THRONE.y-8,58],[EXIT.x,EXIT.y-10,56],[OUT.x,OUT.y-8,60],[PLAQUE.x,PLAQUE.y-10,44]);
  if(room?.id==='spokes')for(const a of arms())for(let r=60;r<13*T;r+=44)L.push([HB.x+Math.cos(a)*r,HB.y+Math.sin(a)*r,44]);for(const e of f2.state.enemies)if(e.boss2==='wright'&&!e.dead)L.push([e.x,e.y-34,170]);Wilds.darken(cx,cy,F6().boss?.2:inArena()?.3:.46,'#080818',L)}
function draw(){if(!inside()||dialog||P.dead||f2.state.fade)return;const s=spot();if(s)prompt_(s.s?'['+K('interact')+'] '+s.s:s.note,s.o.x,s.o.y-s.dy)}

/* ---------- camera and map ---------- */
function camAt(x,y){const fit=(v,view,a,b)=>view>=b-a?(a+b)/2-view/2:clamp(v-view/2,a,b-view);return x>px(80)?[fit(x,VW,ARENA.x0-24,ARENA.x1+24),fit(y,VH,ARENA.y0-56,ARENA.y1+40)]:[fit(x,VW,px(3),px(66)),fit(y,VH,0,67*T)]}
let mini=null;
function map(x,y,w,h){R(g,'#0c0c1a',x,y,w,h);const x0=inArena()?82:4,w0=inArena()?36:62,y0=inArena()?18:0,h0=inArena()?28:67,k=Math.min(w/w0,h/h0),ox=x+(w-w0*k)/2,oy=y+(h-h0*k)/2;
  if(!mini){mini=ROOMS.map(r=>{const c=mk(W,H);const[a,b,p,q]=r.r;for(let j=b-1;j<b+q+1;j++)for(let i=a-1;i<a+p+1;i++)if(open(i,j))R(c[1],r.id==='rest'?'#7fae5a':'#7078a0',i,j,1,1);return c[0]});const c=mk(W,H);for(const[a,b,p,q]of HALLS)R(c[1],'#4a5074',a,b,p,q);mini.halls=c[0]}
  const put=im=>g.drawImage(im,x0,y0,w0,h0,ox,oy,w0*k,h0*k);if(!inArena())put(mini.halls);ROOMS.forEach((r,i)=>{if(visited.has(r.id))put(mini[i])});
  const n=w>60?2:1,dot=(o,c,m=n)=>{const a=ox+(tx(o.x)-x0)*k,b=oy+(o.y/T-y0)*k;if(a<x||a>x+w||b<y||b>y+h)return;R(g,O,a-m,b-m,m*2+1,m*2+1);R(g,c,a-m+1,b-m+1,m*2-1,m*2-1)};
  if(!inArena()){dot(EXIT,'#c98af0');if(visited.has('rest'))dot(THRONE,'#ff5747')}else{const e=f2.state.enemies.find(e=>e.boss2==='wright'&&!e.dead);if(e)dot(e,'#ff5747')}window.Together?.dots?.(dot,1);dot(P,'#fff')}
function bigMap(){buttons=[];const h=Math.min(VH-46,250),w=Math.min(VW-40,h+20),x=(VW-w)/2|0,y=18;g.globalAlpha=.75;R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;ctext('THE HEARTSPIRE',VW/2,5,'#ffd45e','#2b1a22');panel(x-4,y-4,w+8,h+8);map(x,y,w,h);button(VW/2-25,y+h+7,50,13,'CLOSE',()=>openMenu('map'))}
const safe=(x,y)=>x>px(39.5)&&x<px(60.5)&&y>51*T&&y<65*T?{name:"THE WHEELWRIGHT'S REST"}:undefined;
function load(d){S=blank();for(const k in S)S[k]=d?.[k]===true;rings=S.rings?[0,0,0]:OFF.slice()}
return{inside,blocked:blocked_,safe,tick,name:()=>inArena()?'THE HUB':room?.name||'THE HEARTSPIRE',ground,scene,shade,draw,map,bigMap,cam:camAt,arrive,enter,toBoss,leave,quests,landmark,load,save:()=>({...S}),reset:()=>load(null),hush:()=>false,
  at,get arena(){return inside()&&inArena()?ARENA:null},get state(){return S},get clock(){return+clock.toFixed(2)},sync(c){if(inside()&&Math.abs(c-clock)>.2)clock=+c||0},get room(){return room?.id},get rings(){return rings},turn,turns:TURNS,levers:LEVERS,off:OFF,rooms:ROOMS,gates:GATES,arms,phase:phase_,hub:HB,throne:THRONE,bar:BAR,exitAt:EXIT,arriveAt:ARRIVE,chests:CHESTS,home:HOME,out:OUT,plaque:PLAQUE,wheelAt:WHEEL,open,W,H,X0};
})();
