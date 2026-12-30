"use strict";
/* hollows.js: two hidden places and the secret quests in them. Load AFTER mastery.js and BEFORE camera.js (styles.js comes later, so it is always called with a guard).
   THE SILK HOLLOW (Floor 3): inside one old trunk. A Healer who finishes the cloth there learns the Ribbon of Light.
   THE OLD DRILL HALL (Floor 5): under a ruin. An Archer who passes the drills there learns the Twin Crossbows.
   USER'S RULE: nobody may be told that they exist. No arrow, map mark, name or prompt from afar, only signs in the world: white moths that all fly one way, old bolts that all point one way.
   Other classes can get in. They find a chest and hear nothing about a style.
   While you are inside, the place LENDS you the style (Styles.lend), so you learn it by using it. Winning calls Styles.unlock, and a smith still has to switch it on.
   Both places are pieces of world of their own that floor2.js sends here (Hollows.at). Positions are in tiles of the place. */
window.Hollows=(function(){
const f2=window.floor2,O='#2b1a22',near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r,say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};
const hash=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};
/* TUNING. Seconds and pixels. BEAT: moths and knots move, then rest. A loop takes about two seconds, so the rest is the time to draw it */
const BUD_OPEN=20,KNOT={v:62,r:9,dmg:16},BEAT={go:1.2,rest:3.6},RUN_TIME=13,LINE={gap:1.9,tell:.8,dmg:22};

/* ---------- the two places ---------- */
/* round: rooms with soft corners, like the inside of a tree */
function place_(o){const m=new Uint8Array(o.W*o.H);for(const r of o.rooms){const[x,y,w,h]=r.r;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const u=Math.abs((i+.5-x-w/2)/(w/2)),v=Math.abs((j+.5-y-h/2)/(h/2));if(!o.round||u**4+v**4<.92)m[j*o.W+i]=1}}
  for(const[x,y,w,h]of o.halls)for(let j=y;j<y+h;j++)m.fill(1,j*o.W+x,j*o.W+x+w);
  o.open=(i,j)=>i>=0&&j>=0&&i<o.W&&j<o.H&&m[j*o.W+i]===1;o.at=(x,y)=>({x:o.X0+x*T,y:y*T});o.seen=new Set();return o}
const SILK=place_({id:'silk',floor:3,title:'THE SILK HOLLOW',X0:-26000,W:62,H:60,round:true,
  rooms:[{id:'door',r:[27,49,8,8]},{id:'loom',r:[22,30,18,14]},{id:'buds',r:[4,30,14,14]},{id:'moths',r:[44,30,14,14]},{id:'knots',r:[22,8,18,16]}],
  halls:[[29,43,4,8],[17,36,6,3],[39,36,6,3],[29,23,4,8]],
  col:{void:'#120b0a',floor:['#4b382b','#523d2f','#453327'],line:'#38281f',hi:'#644b39',wall:'#6a4c36',wallD:'#4a3325',wallH:'#94705a',edge:'#251813'},dim:.5,dark:'#0d0706'});
const HALL=place_({id:'range',floor:5,title:'THE OLD DRILL HALL',X0:-78000,W:138,H:40,round:false,
  rooms:[{id:'rack',r:[4,19,12,12]},{id:'run',r:[20,18,44,13]},{id:'hand',r:[68,16,16,18]},{id:'line',r:[88,15,26,18]},{id:'six',r:[118,18,16,13]},{id:'vault',r:[120,5,13,8]}],
  halls:[[16,23,4,3],[64,23,4,3],[84,23,4,3],[114,23,4,3],[125,13,3,5]],
  col:{void:'#0c0c15',floor:['#46485d','#4b4d63','#414357'],line:'#34364a',hi:'#5c5f78',wall:'#6a6d86',wallD:'#4a4c62',wallH:'#9698ae',edge:'#1c1d2b'},dim:.5,dark:'#07070f'});
const PLACES=[SILK,HALL],placeAt=x=>x>-27000&&x<-24000?SILK:x>-79000&&x<-75000?HALL:null,at=x=>!!placeAt(x),here=()=>f2.state.on?placeAt(P.x):null,inside=()=>!!here();
const PARTS={silk:['buds','moths','knots'],range:['run','hand','line','six']};
const blank=()=>({silk:{found:false,s:'none',parts:[]},range:{found:false,s:'none',parts:[]}});
let S=blank(),room=null,clock=0;
const has=(k,p)=>S[k].parts.includes(p),live=k=>S[k].s==='active',mine=k=>window.Classes?.is(k==='silk'?'healer':'archer');
const roomOf=(p,o)=>p.rooms.find(r=>o.x>p.X0+r.r[0]*T&&o.x<p.X0+(r.r[0]+r.r[2])*T&&o.y>r.r[1]*T&&o.y<(r.r[1]+r.r[3])*T);
/* gates of the drill hall: [part that opens it, x, y, w, h] */
const GATES=[['run',65,23,1,3],['hand',85,23,1,3],['line',115,23,1,3],['six',125,16,3,1]],shut=q=>!has('range',q[0]);

/* ---------- where things stand ---------- */
const sat=SILK.at,hat=HALL.at;
const LOOM=sat(31,37.4),S_IN=sat(31,55.2),S_OUT=sat(31,56.6),S_CHEST={id:'h_silk',...sat(24.6,34),col:700,moonbloom:4,lampsilk:3,gpotion:1,xp:400};
const BUDS=[[7.2,34.2],[14,33.8],[15.2,39.4],[10.8,41.2],[6.6,38.8]].map(([x,y])=>({...sat(x,y),t:0}));
const SPOOL=sat(51,33);
/* white ones to gather, ash ones to leave alone. Each wanders on its own slow curve */
const MOTHS=Array.from({length:9},(_,i)=>({ash:i>5,c:sat(51+(hash(i,1)-.5)*5,38+(hash(i,2)-.5)*4),a:46+hash(i,3)*24,b:34+hash(i,4)*20,u:.22+hash(i,5)*.16,v:.19+hash(i,6)*.17,p:i*1.9,q:i*2.7,home:false,x:0,y:0}));
let knots=null;
const RACK=hat(10,22.4),H_IN=hat(7,28),H_OUT=hat(7,30.4),H_CHEST={id:'h_hall',...hat(13.6,28.8),col:900,briarsteel:4,mistpelt:3,gpotion:2,xp:500},CORD=hat(21.6,22.4),STAND=hat(126.5,8.6),H_UP=hat(131,8);
/* every mark in the hall is a breakable object of Floor 2's engine, so all weapons of all classes can hit it. up: can be struck now */
const mark=(k,x,y,o)=>({k,...hat(x,y),hx:hat(x,y).x,hy:y*T,on:false,wall:true,...o});
const RUNS=Array.from({length:10},(_,i)=>mark('run',26+i*3.8,i%2?29.6:18.7,{wall:!(i%2)}));
const HANDS=[70,74,78,82].flatMap(x=>[mark('hand',x,16.7),mark('hand',x,32.4,{wall:false})]);
const LINES=[[0,17,0],[1,17,1],[2,17,0],[3,17,0],[0,31,0],[1,31,0],[2,31,1],[3,31,0]].map(([i,y,blue])=>mark('line',101,y,{blue:!!blue,wall:false,i,low:y>20}));
const SIX=Array.from({length:6},(_,i)=>mark('six',119.8+i*2.1+(i>2?2.7:0),18.7));
const MARKS=[...RUNS,...HANDS,...LINES,...SIX];
let runT=0,shotT=1.5,ending=0;const BLUNT={name:'BLUNT BOLT',x:0,y:0};
const up=m=>live('range')&&!has('range',m.k)&&!m.on&&(m.k==='run'?runT>0:m.k==='hand'?!!window.Styles?.bolts.good&&Styles.bolts.n>0:true);

/* ---------- the ways in ---------- */
const TRUNK=Floor3.at(23,85.5),WALL=Floor5.at(76,85);
/* moths over the forest: they come up the side path and through Mothlight Glade, and all go into the same trunk at its north edge */
const STREAMS=[[[36,104],[27.5,95.5],[23,85.6]],[[18.5,96],[20,90.5],[23,85.6]],[[28,92],[25.5,88.5],[23,85.6]]].map(l=>l.map(p=>Floor3.at(...p)));
const flight=()=>{const l=[];STREAMS.forEach((s,k)=>{for(let i=0;i<4;i++){const u=(time*.055+i/4+k*.13)%1,n=u*2,a=s[n|0],b=s[(n|0)+1],f=n%1;l.push({x:a.x+(b.x-a.x)*f+Math.sin(time*1.7+i*3+k)*7,y:a.y+(b.y-a.y)*f+Math.cos(time*1.3+i*2)*5,z:20-u*6,k:Math.min(1,u*8,(1-u)*10),i})}});return l};
/* bolts with a scrap of red cloth, stuck in the ground of the ruins. a: where they point, and that is always toward the next one */
const BOLTS=[[66.5,52.5],[73.5,54],[79.5,58.5],[79.5,68.5],[79.6,79],[75.8,92]].map(p=>Floor5.at(...p));BOLTS.forEach((b,i)=>{const n=i<BOLTS.length-1?BOLTS[i+1]:{x:WALL.x,y:WALL.y};b.a=Math.atan2(n.y-b.y,n.x-b.x)});
const upstairs=()=>f2.state.on&&P.x>-84100&&P.x<-80000;
function wallMark(){const e=thing(WALL.x,WALL.y+9,()=>{S.range.found=true;save();shake=8;beep(75,.7,'square',.07,-25);dust(WALL.x,WALL.y+4,30,'#8b8a9e');sfx.up();say('THE WALL SWINGS INWARD')},true);e.r=11;return e}
/* something that can be hit. It breaks for good (once) or stands up again */
function thing(x,y,fn,once){const e={f2:true,f3:true,hollow:true,prop:'wall',x,y,hx:x,hy:y,r:10,hp:1,max:1,inv:0,flash:0,kx:0,ky:0,dead:false,rt:0,state:'idle',aggro:false,face:'r',draw(){},
  broke(){if(!once){e.dead=false;e.hp=1}fn(e)}};return e}

/* ---------- floor2 calls this after every teleport ---------- */
function arrive(){f2.state.enemies=f2.state.enemies.filter(e=>!e.hollow);room=null;runT=0;ending=0;knots=null;for(const b of BUDS)b.t=0;for(const m of MARKS){m.on=false;m.e=null}for(const m of MOTHS)m.home=false;
  if(upstairs()&&!S.range.found)f2.state.enemies.push(wallMark());
  if(here()===HALL&&live('range'))setUp();if(f2.state.on)lend()}
function setUp(){for(const m of MARKS)if(!m.e&&!has('range',m.k)){m.e=thing(m.x,m.y,()=>struck(m));m.e.r=m.k==='six'?9:10;f2.state.enemies.push(m.e)}boars=f2.state.enemies}
const lend=()=>window.Styles?.lend(here()===SILK&&S.silk.s!=='none'?'healer':here()===HALL&&S.range.s!=='none'?'archer':null);
const go=(o,dir)=>()=>f2.place(o.x,o.y,dir),tell=(...l)=>{P.state='idle';Scenes.play(l.map(s=>({say:[null,s]})))};
function reward(k,marks,xp,items){coins+=marks;num(P.x,P.y-42,'+'+marks+' MARKS','#ffd45e');let y=8;for(const i in items){inv[i]=(inv[i]||0)+items[i];num(P.x,P.y+(y+=10),'+'+items[i]+' '+ITEMS[i].name,'#fff3d6')}gain(xp)}
function part(k,p,s){if(has(k,p))return;S[k].parts.push(p);save();sfx.up();shake=Math.max(shake,4);say(s,'#a5e27a')}

/* ---------- the silk hollow ---------- */
const mid=p=>({x:p.reduce((n,o)=>n+o.x,0)/p.length,y:p.reduce((n,o)=>n+o.y,0)/p.length});
function looped(poly){const in_=o=>Styles.within(poly,o.x,o.y),c=mid(poly);
  if(room?.id==='buds'&&!has('silk','buds')){const l=BUDS.filter(in_);for(const b of l){b.t=BUD_OPEN;sparks(b.x,b.y-10,14,['#ffe9a0','#fff'],70)}if(l.length){const n=BUDS.filter(b=>b.t>0).length;num(c.x,c.y-20,n+' / 5','#ffe9a0',true);beep(420+n*90,.2,'sine',.05,160);if(n===5)part('silk','buds','THE BUDS STAY OPEN. A THREAD RUNS TO THE LOOM')}}
  if(room?.id==='moths'&&!has('silk','moths')){const l=MOTHS.filter(m=>!m.home&&in_({x:m.x,y:m.y}));if(l.some(m=>m.ash)){const back=MOTHS.find(m=>m.home);if(back)back.home=false;num(c.x,c.y-20,'ASH ONE INSIDE','#ff9b8a');beep(170,.25,'triangle',.05,-60)}
    else if(l.length){for(const m of l){m.home=true;sparks(m.x,m.y-6,8,['#fff','#cfe8f4'],50)}const n=MOTHS.filter(m=>m.home).length;num(c.x,c.y-20,n+' / 6','#fff',true);beep(500+n*70,.2,'sine',.05,160);if(n===6)part('silk','moths','THE WHITE ONES SETTLE. A THREAD RUNS TO THE LOOM')}}
  if(knots&&!has('silk','knots')){const l=knots.filter(in_);if(l.length){for(const k of l){sparks(k.x,k.y-6,20,['#6d4a78','#ffe9a0'],90);dust(k.x,k.y,6,'#4a3450')}knots=knots.filter(k=>!l.includes(k));num(c.x,c.y-20,knots.length?knots.length+' LEFT':'ALL UNDONE','#ffe9a0',true);beep(300,.25,'triangle',.05,240);if(!knots.length)part('silk','knots','THE KNOTS COME UNDONE. A THREAD RUNS TO THE LOOM')}}
  if(room?.id==='loom'&&S.silk.parts.length===3&&in_({x:LOOM.x,y:LOOM.y-4}))woven()}
function woven(){S.silk.s='done';reward('silk',600,500,{lampsilk:4,moonbloom:3});Styles.unlock('healer');save();sfx.up();sparks(LOOM.x,LOOM.y-20,46,['#ffe9a0','#fff','#ffd45e'],130);P.state='idle';
  const h=[P.x,P.y-8];Scenes.play([{wait:.3},{pan:[LOOM.x,LOOM.y-14],t:.9},{run(){beep(523,1.2,'sine',.07,260);beep(784,1.4,'sine',.04,60)}},{say:[null,'Your ribbon crosses itself, and the loom closes the circle.']},{say:[null,'The cloth is finished. It weighs nothing at all, and it is as warm as a hand.']},{say:[null,'Whoever began it never needed to see it done. They only needed someone to go on.']},{pan:h,t:.8}],
    ()=>{banner={s:'YOU LEARNED: RIBBON OF LIGHT. A SMITH CAN SET IT UP',t:-3,small:true,col:'#ffe9a0'}})}
function newKnots(){const c=sat(31,14);knots=[0,1,2,3].map(i=>{const a=i*1.57+.6;return{x:c.x+Math.cos(a)*70,y:c.y+Math.sin(a)*52,vx:Math.cos(a+1.9)*KNOT.v,vy:Math.sin(a+1.9)*KNOT.v,spin:i}})}
const inKnots=(x,y)=>{const u=Math.abs((x-sat(31,0).x)/(8.1*T)),v=Math.abs((y-16*T)/(6.9*T));return u**4+v**4<1};
/* steps: how many moves are behind us, with the one going on now as a fraction */
const CYCLE=BEAT.go+BEAT.rest,steps=()=>{const n=Math.floor(clock/CYCLE),k=Math.min(1,(clock-n*CYCLE)/BEAT.go);return n+k*k*(3-2*k)},resting=()=>Math.max(0,Math.min(BEAT.rest,CYCLE-clock%CYCLE)),moving=()=>clock%CYCLE<BEAT.go;
function silk(dt){for(const b of BUDS)if(!has('silk','buds'))b.t=Math.max(0,b.t-dt);
  for(const m of MOTHS){const t=steps()*1.7,seat=m.home||has('silk','moths')&&!m.ash,i=MOTHS.indexOf(m),x=seat?SPOOL.x-20+i*8:m.c.x+Math.cos(t*m.u*TAU*.5+m.p)*m.a,y=seat?SPOOL.y-14+(i%2)*6:m.c.y+Math.sin(t*m.v*TAU*.5+m.q)*m.b,k=m.x?1-Math.exp(-dt*(seat?3:6)):1;m.x+=(x-m.x)*k;m.y+=(y-m.y)*k}
  if(!live('silk'))return;
  if(room?.id==='knots'&&!has('silk','knots')){if(!knots)newKnots();const quick=1+(4-knots.length)*.12;
    for(const k of knots){if(!moving());else if(!inKnots(k.x+k.vx*dt*quick,k.y))k.vx*=-1;else k.x+=k.vx*dt*quick;if(!moving());else if(!inKnots(k.x,k.y+k.vy*dt*quick))k.vy*=-1;else k.y+=k.vy*dt*quick;k.spin+=dt*(moving()?7:.6);
      if(!P.dead&&P.inv<=0&&P.state!=='dodge'&&near(k,KNOT.r+P.r-1)){Styles.ribbon.pts=[];hurtPlayer(trap(KNOT.dmg),k.x,k.y)}}}
  else if(room&&room.id!=='knots')knots=null;
  for(const l of window.Styles?.ribbon.loops||[])if(!l.told){l.told=true;looped(l.poly)}}

/* ---------- the drill hall ---------- */
function struck(m){if(!live('range')||has('range',m.k))return;
  /* bolts leave faster than they land, so a second one is often on its way to a mark that is already down. It goes back into the magazine: only a real miss costs the try */
  if(m.on&&m.k==='six'){const b=window.Styles?.bolts,n=Styles.BOLT.mag-SIX.filter(q=>q.on).length;if(b&&b.n<n){b.n++;b.load=0;b.idle=0;beep(620,.05,'triangle',.03,80)}return}
  if(!up(m)){if(m.on)return;beep(1300,.05,'square',.02,-300);sparks(m.x,m.y-12,3,['#c3c4d2'],40);return}
  if(m.blue){for(const q of LINES)q.on=false;num(m.x,m.y-30,'NOT THE BLUE ONES','#8fb8ff');beep(150,.35,'square',.05,-50);shake=Math.max(shake,3);return}
  m.on=true;sparks(m.x,m.y-14,10,['#ff6b5e','#ffd45e','#fff'],80);const l=MARKS.filter(q=>q.k===m.k&&!q.blue),n=l.filter(q=>q.on).length;num(m.x,m.y-30,n+' / '+l.length,'#ffd45e');beep(480+n*45,.1,'triangle',.05,160);
  if(n===l.length){runT=0;part('range',m.k,{run:'ALL TEN DOWN. THE NEXT GATE LIFTS',hand:'A QUICK HAND. THE NEXT GATE LIFTS',line:'A SURE EYE. THE LAST GATE LIFTS',six:'SIX BOLTS, SIX MARKS. THE DOOR OPENS'}[m.k]);f2.state.enemies=f2.state.enemies.filter(e=>!l.some(q=>q.e===e)&&!LINES.some(q=>q.blue&&m.k==='line'&&q.e===e));boars=f2.state.enemies}}
function range(dt){
  for(const m of LINES){const s=Math.sin(clock*(m.low?.62:.5)+m.i*1.57);m.x=hat(101,0).x+s*(m.low?9.6:10.6)*T;if(m.e)m.e.x=m.x}
  if(!live('range'))return;
  if(runT>0){const was=runT;runT-=dt;if((was|0)!==(runT|0)&&runT<5)beep(700,.05,'square',.03);if(runT<=0){for(const m of RUNS)m.on=false;say('TIME IS UP. PULL THE CORD AGAIN','#ffb0a0');beep(140,.4,'square',.05,-40)}}
  const b=window.Styles?.bolts;
  /* a new magazine wipes the six marks. It is only full again once the last bolt has landed */
  if(b&&!b.load&&b.n===Styles.BOLT.mag&&SIX.some(m=>m.on)&&!has('range','six')){for(const m of SIX)m.on=false;num(P.x,P.y-30,'ALL SIX IN ONE MAGAZINE','#ffb0a0')}
  if(room?.id==='line'&&!has('range','line')&&!P.dead&&(shotT-=dt)<=0){shotT=LINE.gap;const left=Math.random()<.5,x=hat(left?88.6:113.4,0).x,y=clamp(P.y+rand(-30,30),18.5*T,30*T);Attacks.add({owner:BLUNT,style:'moon',kind:'lane',x,y,ang:Math.atan2(P.y-y,P.x-x),len:26*T,w:15,tell:LINE.tell,dmg:trap(LINE.dmg)})}}
function armed(){S.range.s='done';reward('range',900,600,{briarsteel:4,hushsilver:4});Styles.unlock('archer');save();sfx.up();sparks(STAND.x,STAND.y-22,40,['#ffd45e','#fff'],110);
  P.state='idle';Scenes.play([{wait:.3},{say:[null,'Two small crossbows, oiled and wrapped in red cloth. Somebody meant to come back for them.']},{say:[null,'A line is cut into the stand: One hand is always ready while the other one loads.']},{say:[null,'They sit in your hands as if you had been carrying them all night.']}],
    ()=>{banner={s:'YOU LEARNED: TWIN CROSSBOWS. A SMITH CAN SET THEM UP',t:-3,small:true,col:'#ffd45e'}})}

/* ---------- things to use ---------- */
const start=(k,id)=>{S[k].s='active';window.Guide?.pin(id);save();sfx.quest?.();lend();if(k==='range')setUp()};
function spot(){const p=here();
  if(!p){if(P.x<-12000&&P.x>-20100&&f2.state.on&&near({x:TRUNK.x,y:TRUNK.y+8},24))return{o:{x:TRUNK.x,y:TRUNK.y+14},dy:0,s:S.silk.found?'GO INSIDE':'LOOK INSIDE',fn(){if(S.silk.found){f2.fade(go(S_IN,'up'));return}S.silk.found=true;save();P.state='idle';
        Scenes.play([{say:[null,'The hollow goes deeper than the tree is wide. White moths brush past your face, and none of them comes back out.']},{say:[null,'You put a hand inside, and it touches silk.']}],()=>f2.fade(go(S_IN,'up')))}};
    if(upstairs()&&S.range.found&&near({x:WALL.x,y:WALL.y+10},24))return{o:WALL,dy:-16,s:'GO DOWN',fn:()=>f2.fade(go(H_IN,'up'))};return null}
  if(p===SILK){if(near(S_OUT,26))return{o:S_OUT,dy:44,s:'OUT TO THE FOREST',fn:()=>f2.fade(go({x:TRUNK.x,y:TRUNK.y+22},'down'))};
    if(near({x:LOOM.x,y:LOOM.y+4},34)&&S.silk.s!=='active')return{o:LOOM,dy:62,s:S.silk.s==='done'?'THE CLOTH':mine('silk')?'TAKE THE THREAD':'TOUCH THE LOOM',fn(){
      if(S.silk.s==='done')return tell('The cloth moves a little, though the air is still. The moths sleep on it.');
      if(!mine('silk'))return tell('An old loom, and a cloth on it that somebody left half done. It is made of light.','The thread hums under your hand, then lies still. It is waiting for somebody else.');
      P.state='idle';Scenes.play([{say:[null,'An old loom, and a cloth on it that somebody left half done. It is made of light.']},{say:[null,'The last thread hangs loose. When you take it, it holds on to you, too.']},{say:[null,'Three more threads run off into the dark. Something has let go of them, one by one.']}],()=>{start('silk','f3:h_silk');say('HOLD ATTACK AND WALK TO DRAW A RIBBON','#ffe9a0')})}};
  }else{if(near(H_OUT,26))return{o:H_OUT,dy:44,s:'UP TO THE RUINS',fn:()=>f2.fade(go({x:WALL.x,y:WALL.y+20},'down'))};
    if(near({x:RACK.x,y:RACK.y+4},30)&&S.range.s==='none')return{o:RACK,dy:50,s:mine('range')?'TAKE THE PRACTICE PAIR':'LOOK AT THE RACK',fn(){
      if(!mine('range'))return tell('A long rack, and nearly every peg is empty. The town guard practiced here once.','A line is cut into the wood: This is for those who draw a string.');
      P.state='idle';Scenes.play([{say:[null,'A long rack, and nearly every peg is empty. The town guard practiced here once.']},{say:[null,'Two small crossbows are left, one for each hand. Blunt, scratched, and still good.']},{say:[null,'On the wall, four lines: Run. Load. Look. Six for six.']}],()=>{start('range','f5:h_range');say('SIX BOLTS. TAP IN THE GREEN PART TO RELOAD','#ffd45e')})}};
    if(live('range')&&!has('range','run')&&!runT&&near(CORD,26))return{o:CORD,dy:52,s:'PULL THE CORD',fn(){P.state='idle';runT=RUN_TIME;for(const m of RUNS)m.on=false;beep(880,.3,'square',.05,-200);say('RUN')}};
    if(has('range','six')&&S.range.s==='active'&&near({x:STAND.x,y:STAND.y+6},28))return{o:STAND,dy:48,s:'TAKE THEM',fn:armed};
    if(S.range.s==='done'&&near(H_UP,24))return{o:H_UP,dy:56,s:'CLIMB UP',fn:()=>f2.fade(go({x:WALL.x,y:WALL.y+20},'down'))}}
  const c=[S_CHEST,H_CHEST].find(c=>!f2.taken(c)&&near(c,22));return c?{o:c,dy:36,s:'OPEN',fn:()=>f2.openChest(c)}:null}
/* inside there may be an arrow: finding the place was the secret, not walking around in it */
function quests(){const p=here(),out=[];
  if(p===SILK&&live('silk')){const n=S.silk.parts.length,to=()=>{const l=SILK.rooms.filter(r=>PARTS.silk.includes(r.id)&&!has('silk',r.id));if(!l.length)return LOOM;const r=l.find(r=>r===room)||l[0];return r===room?null:sat(r.r[0]+r.r[2]/2,r.r[1]+r.r[3]/2)};
    out.push({id:'f3:h_silk',name:'THE UNFINISHED CLOTH',note:n<3?'BRING BACK THE LOOSE THREADS - '+n+'/3':'DRAW ONE LOOP AROUND THE LOOM',row:n<3?'LOOSE THREADS '+n+'/3':'CIRCLE THE LOOM',to})}
  if(p===HALL&&live('range')){const n=S.range.parts.length,to=()=>!has('range','run')?runT>0?null:CORD:!has('range','hand')?room?.id==='hand'?null:hat(76,24.5):!has('range','line')?room?.id==='line'?null:hat(101,24.5):!has('range','six')?room?.id==='six'?null:hat(126,24.5):STAND;
    out.push({id:'f5:h_range',name:'SIX FOR SIX',note:n<4?'THE OLD DRILLS - '+n+'/4':'THE DOOR STANDS OPEN',row:n<4?'DRILLS':'THE ARMORY',v:n<4?n+'/4':'',to})}
  return out}
/* outside: only once you have begun, and never an arrow */
const outer=f=>f===3&&live('silk')?[{id:'f3:h_silk',name:'THE UNFINISHED CLOTH',note:'WHERE THE MOTHS GO - NO ARROW',row:'THE UNFINISHED CLOTH',still:true,to:()=>null}]:f===5&&live('range')?[{id:'f5:h_range',name:'SIX FOR SIX',note:'BELOW THE PAINTED WALL - NO ARROW',row:'SIX FOR SIX',still:true,to:()=>null}]:[];

/* ---------- walls ---------- */
const SOLID={silk:[[LOOM.x-21,LOOM.y-12,42,14],...BUDS.map(b=>[b.x-5,b.y-5,10,6]),[SPOOL.x-22,SPOOL.y-9,44,9]],range:[[RACK.x-26,RACK.y-9,52,10],[STAND.x-13,STAND.y-9,26,10],...RUNS.filter(m=>!m.wall).map(m=>[m.x-5,m.y-4,10,5])]};
function blocked_(x,y,r){const p=placeAt(x);if(!p)return true;
  for(const a of[x-r,x+r])for(const b of[y-r*.6,y+r*.5]){const i=Math.floor((a-p.X0)/T),j=Math.floor(b/T);if(!p.open(i,j))return true;if(p===HALL&&GATES.some(q=>i>=q[1]&&i<q[1]+q[3]&&j>=q[2]&&j<q[2]+q[4]&&shut(q)))return true}
  return SOLID[p.id].some(([a,b,w,h])=>x+r>a&&x-r<a+w&&y+r*.6>b&&y-r*.6<b+h)}

/* ---------- hooks ---------- */
const base={update,interact,drawHUD};
interact=function(){if(!f2.state.on||dialog||P.dead||f2.state.fade)return base.interact();const s=spot();if(s)s.fn();else if(!inside())base.interact()};
const told=new Set(),TIPS={buds:['FIVE BUDS, OPEN ALL AT ONCE.','WALK A LOOP OF LIGHT AROUND EACH.'],moths:['GATHER THE SIX WHITE MOTHS IN LOOPS.','WAIT TILL THEY REST. NO ASH ONE INSIDE.'],knots:['LOOP THE KNOTS WHILE THEY LIE STILL.','IF ONE HITS YOU, THE RIBBON BREAKS.'],loom:['HOLD ATTACK AND WALK TO DRAW.','CROSS YOUR OWN LINE TO CLOSE A LOOP.'],
  run:['PULL THE CORD, THEN RUN AND SHOOT.','TEN MARKS BEFORE THE TIME IS UP.'],hand:['SHUTTERS NEED A PERFECT RELOAD.','LOADING: TAP IN THE GREEN PART.'],line:['HIT THE RED FIGURES, NEVER THE BLUE.','KEEP MOVING. SOMETHING SHOOTS BACK.'],six:['SIX MARKS, ONE MAGAZINE.','NOT ONE BOLT MAY MISS.'],rack:['HOLD ATTACK TO SHOOT WHILE YOU RUN.','THE FIRST DRILL IS TO THE EAST.']};
update=function(dt){
  base.update(dt);const p=here();lend();if(!p)return;
  const r=roomOf(p,P);if(r){room=r;p.seen.add(r.id)}
  if(dialog||menu||f2.state.fade||hitstop>0)return;clock+=dt;p===SILK?silk(dt):range(dt)};
const tip=()=>{const p=here();if(!p||!room||!live(p.id))return null;if(room.id==='loom'&&S.silk.parts.length===3)return['ALL THREE THREADS ARE BACK.','DRAW ONE LOOP AROUND THE LOOM.'];return has(p.id,room.id)?null:TIPS[room.id]};
drawHUD=function(){base.drawHUD();if(!started||menu||dialog||P.dead||!inside())return;const l=tip();if(l){const y=VH-(6+Math.max(...l.map(tw))>VW/2-60?50:20);l.forEach((s,i)=>text(s,6,y+i*9,'#fff8e7',O))}
  if(runT>0){const w=120,x=(VW-w)/2|0;R(g,O,x-1,17,w+2,7);R(g,'#5a4638',x,18,w,5);R(g,runT<4?'#ff6b5e':'#ffd45e',x,18,Math.ceil(w*runT/RUN_TIME),5)}};

/* ---------- ground: painted once per place, on the first visit ---------- */
function paint(p){const C=p.col,[c,x]=mk(p.W*T,p.H*T),wood=p===SILK,open=p.open;R(x,C.void,0,0,p.W*T,p.H*T);let s=wood?771:3391;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  for(let j=0;j<p.H;j++)for(let i=0;i<p.W;i++){const a=i*T,b=j*T;
    if(open(i,j)){R(x,C.floor[rnd()*3|0],a,b,16,16);
      if(wood)for(let v=0;v<16;v+=2)for(let u=0;u<16;u+=2){const d=Math.hypot(a+u-31*T,(b+v-37*T)*1.15)+Math.sin((a+u)*.05)*5+Math.sin((b+v)*.07)*4;if(d%13<2)R(x,C.line,a+u,b+v,2,2);else if(d%13<4)R(x,C.hi,a+u,b+v,2,1)}      // the rings of the tree
      else{R(x,C.line,a,b,16,1);if((i+j)%2)R(x,C.line,a,b,1,16);R(x,C.hi,a+1,b+1,14,1);if(rnd()<.1)R(x,C.line,a+3+rnd()*6,b+4+rnd()*7,6,1);if(rnd()<.06)R(x,'#41604f',a+rnd()*10,b+rnd()*12,4,2)}
      if(!open(i,j-1)){x.globalAlpha=.4;R(x,C.void,a,b,16,6);x.globalAlpha=1}continue}
    if(open(i,j+1)||open(i,j+2)){const low=open(i,j+1);R(x,C.wall,a,b,16,16);if(wood){for(let k=0;k<4;k++)R(x,k%2?C.wallD:C.wallH,a+1+k*4+rnd()*2,b,1,16)}else{R(x,C.wallD,a,b+7,16,1);R(x,C.wallD,a,b+15,16,1);R(x,C.wallD,a+((i+j)%2?4:11),b,1,8);R(x,C.wallD,a+((i+j)%2?11:4),b+8,1,8)}
      if(!low)R(x,C.wallH,a,b,16,3);continue}
    let edge=false;for(const[u,v]of[[1,0],[-1,0],[0,-1],[1,-1],[-1,-1],[1,1],[-1,1],[1,2],[-1,2]])if(open(i+u,j+v))edge=true;
    if(edge){R(x,C.edge,a,b,16,16);if(open(i,j-1))R(x,C.wallH,a,b,16,2);if(open(i-1,j)||open(i-1,j+2))R(x,C.wallD,a,b,2,16);if(open(i+1,j)||open(i+1,j+2))R(x,C.wallD,a+14,b,2,16)}}
  const web=(x0,y0,x1,y1,sag,al)=>{x.globalAlpha=al;const n=Math.hypot(x1-x0,y1-y0)/2|0;for(let i=0;i<=n;i++){const u=i/n;R(x,'#e9e2ea',x0+(x1-x0)*u,y0+(y1-y0)*u+Math.sin(u*Math.PI)*sag,2,1)}x.globalAlpha=1};
  if(wood){for(const r of p.rooms){const[a,b,w,h]=r.r;                         // silk hangs from every wall and lies along the floor
      for(let i=0;i<w*4;i++){const u=(a+w*.14+rnd()*w*.6)*T;web(u,b*T-12+rnd()*8,u+16+rnd()*46,b*T-8+rnd()*10,6+rnd()*13,.75)}
      for(let i=0;i<16;i++){const q=rnd()*TAU,u=(a+w/2)*T,v=(b+h/2)*T;web(u+Math.cos(q)*w*7,v+Math.sin(q)*h*7,u+Math.cos(q+.5)*w*6.2,v+Math.sin(q+.5)*h*6.2,-5,.42)}}}
  else{const lane=(a,b,w,h,k)=>{x.globalAlpha=.35;R(x,k,a*T,b*T,w*T,h*T);x.globalAlpha=1};                  // worn paint on the floor shows what each room is for
    for(let i=0;i<11;i++)lane(22+i*3.8,24.1,2.4,.25,'#c9c6cf');lane(23.2,18,.25,13,'#c9402f');lane(62.6,18,.25,13,'#c9402f');
    for(const y of[17.35,31.35]){R(x,'#2b2c3c',88.6*T,y*T-1,24.8*T,5);R(x,'#8c8a94',88.6*T,y*T,24.8*T,2)}
    lane(119,28,14,.25,'#c9402f');for(let k=0;k<2;k++)for(let i=0;i<120;i++){const q=i/120*TAU;x.globalAlpha=.4;R(x,'#c9c6cf',76*T+Math.cos(q)*(40+k*26),25*T+Math.sin(q)*(34+k*22),2,2)}x.globalAlpha=1}
  return c}
function ground(){const p=here();if(!p)return;if(!p.art)p.art=paint(p);R(g,p.col.void,cam.x-4,cam.y-4,VW+8,VH+8);g.drawImage(p.art,p.X0,0);
  if(p===SILK){for(const[id,r]of[['buds',SILK.rooms[2]],['moths',SILK.rooms[3]],['knots',SILK.rooms[4]]])if(has('silk',id)){const a=sat(r.r[0]+r.r[2]/2,r.r[1]+r.r[3]/2);thread(a.x,a.y,LOOM.x,LOOM.y-2)}
    R(g,'#d9c9a8',S_OUT.x-18,S_OUT.y-1,36,4)}
  else R(g,'#8b8a9e',H_OUT.x-18,H_OUT.y+2,36,4)}
function thread(x0,y0,x1,y1){const n=Math.hypot(x1-x0,y1-y0)/3|0;for(let i=0;i<n;i++){const u=i/n,v=Math.sin(u*9+time)*3,k=(u-time*.35)%1;R(g,((k+1)%1)<.08?'#fff':'#ffdf8a',x0+(x1-x0)*u,y0+(y1-y0)*u+v,3,1)}}

/* ---------- things that stand ---------- */
function moth(x,y,ash,i,al=1){const w=Math.abs(Math.sin(time*(ash?9:13)+i*1.7))*4+1,k=ash?'#a2604a':'#f4f1ff',d=ash?'#6e3f38':'#cfd9f0';g.globalAlpha=al;R(g,k,x-w-1,y-2,w,3);R(g,k,x+1,y-2,w,3);R(g,d,x-w,y+1,Math.max(1,w-1),2);R(g,d,x+1,y+1,Math.max(1,w-1),2);R(g,ash?'#2b1a22':'#a89ab8',x-1,y-2,2,4);g.globalAlpha=1}
function loom(){const x=LOOM.x,y=LOOM.y,n=S.silk.parts.length,done=S.silk.s==='done',W1='#8a6246',W2='#b98a62';shadow(x,y,24,5);const behind=P.y<y&&P.y>y-50&&Math.abs(P.x-x)<28;g.globalAlpha=behind?.45:1;
  for(const s of[-22,17]){R(g,O,x+s,y-52,6,53);R(g,W1,x+s+1,y-51,4,51);R(g,W2,x+s+1,y-51,1,51)}for(const v of[-50,-9]){R(g,O,x-26,y+v-1,53,7);R(g,W1,x-25,y+v,51,5);R(g,W2,x-25,y+v,51,1)}
  for(let i=0;i<11;i++)R(g,'#e9e2ea',x-15+i*3,y-44,1,35);const h=done?34:7+n*7;for(let v=0;v<h;v+=2){const k=Math.sin(time*2+v*.4)*.5+.5;R(g,v%6===0?'#fff':k>.6?'#ffe9a0':'#ffd97a',x-16,y-10-v,33,2)}
  if(done){g.globalAlpha=.3+.12*Math.sin(time*2);disc(g,'#ffe9a0',x,y-26,24,22);g.globalAlpha=behind?.45:1}
  PARTS.silk.forEach((id,i)=>{const a=x-14+i*14;R(g,O,a-3,y-57,7,8);R(g,has('silk',id)||done?'#ffd45e':'#5b4636',a-2,y-56,5,6)});g.globalAlpha=1}
function bud(b){const on=b.t>0||has('silk','buds'),x=b.x,y=b.y;shadow(x,y,9,3);R(g,O,x-2,y-10,5,11);R(g,'#7a9a6a',x-1,y-10,3,10);
  if(on){for(const s of[-1,1])for(let i=0;i<8;i++){R(g,O,x+s*(3+i)-2,y-13-i*.6,5,4)}for(const s of[-1,1])for(let i=0;i<8;i++)R(g,i>5?'#fff':'#f0dcf4',x+s*(3+i)-1,y-13-i*.6,3,3);disc(g,'#ffe9a0',x,y-14,4,4);disc(g,'#fff',x,y-15,2,2);
    if(!has('silk','buds')){R(g,O,x-11,y+4,22,4);R(g,b.t<4&&(time*8|0)%2?'#ff9b8a':'#ffe9a0',x-10,y+5,Math.ceil(20*b.t/BUD_OPEN),2)}}
  else{disc(g,O,x,y-15,7,9);disc(g,'#c9b4d0',x,y-15,6,8);disc(g,'#e9dcf0',x-2,y-17,2,5);for(let i=0;i<3;i++)R(g,'#a08aac',x-5+i*4,y-20,1,11)}}
function knot(k){const x=k.x,y=k.y-8;shadow(k.x,k.y,9,3);disc(g,O,x,y,10,10);disc(g,'#4a3450',x,y,9,9);for(let i=0;i<9;i++){const a=k.spin+i*.7;R(g,i%2?'#7d5a88':'#2f2036',x+Math.cos(a)*6-1,y+Math.sin(a*1.3)*6-1,5,2)}for(let i=0;i<5;i++){const a=k.spin*.8+i*1.26;R(g,'#6d4a78',x+Math.cos(a)*11-1,y+Math.sin(a)*11-1,2,2)}}
/* a round painted board, or a figure on a rail */
function board(x,y,r,on,blue){disc(g,O,x,y,r+1,r+1);disc(g,'#e9e2d6',x,y,r,r);disc(g,blue?'#3f6fc4':'#c9402f',x,y,r-2,r-2);disc(g,'#e9e2d6',x,y,r-4,r-4);disc(g,blue?'#3f6fc4':'#c9402f',x,y,Math.max(1,r-6),Math.max(1,r-6));if(on)R(g,'#ffd45e',x-1,y-1,3,3)}
function drawMark(m){const x=Math.round(m.x),y=Math.round(m.y),done=has('range',m.k),ready=up(m);
  if(m.k==='line'){shadow(x,y,7,3);if(m.on||done){R(g,O,x-8,y-4,17,4);R(g,m.blue?'#3f6fc4':'#8c3a30',x-7,y-3,15,2);return}const c=m.blue?'#4f7fd0':'#d0493a',d=m.blue?'#34589a':'#97302a';R(g,O,x-7,y-20,15,17);R(g,c,x-6,y-19,13,15);R(g,d,x+3,y-19,4,15);disc(g,O,x,y-25,6,6);disc(g,c,x,y-25,5,5);if(m.blue){R(g,'#ffe9a0',x-2,y-15,5,7);R(g,'#fff',x-1,y-14,3,3)}else{disc(g,'#f6efe0',x,y-12,4,4);disc(g,c,x,y-12,2,2)}R(g,O,x-1,y-4,3,4);return}
  const v=m.wall?y-22:y-14;if(!m.wall){shadow(x,y,7,3);R(g,O,x-2,y-10,5,11);R(g,'#8a6246',x-1,y-10,3,10)}
  if(m.k==='run'&&!ready&&!m.on&&!done){R(g,O,x-9,v+4,19,6);R(g,'#8a6246',x-8,v+5,17,4);return}
  if(m.on||done){board(x,v,8,true);R(g,O,x+1,v-8,3,9);R(g,'#c9402f',x+3,v-11,5,4);return}
  board(x,v,m.k==='six'?7:9,false);
  if(m.k==='hand'&&!ready){R(g,O,x-11,v-10,23,21);R(g,'#77798f',x-10,v-9,21,19);for(let i=0;i<4;i++)R(g,'#4a4c62',x-10,v-6+i*5,21,1);R(g,'#c3c4d2',x-10,v-9,21,2)}}
function bars(q){const x=HALL.X0+q[1]*T,y=q[2]*T,w=q[3]*T,h=q[4]*T;if(w>T){for(let i=3;i<w;i+=7){R(g,O,x+i-1,y-18,5,33);R(g,'#7b7c92',x+i,y-17,3,31);R(g,'#c3c4d2',x+i,y-17,1,31)}R(g,O,x,y-9,w,5);R(g,'#8b8a9e',x,y-8,w,3)}
  else{R(g,O,x+3,y-22,10,h+22);for(let i=0;i<h+18;i+=5){R(g,'#7b7c92',x+4,y-20+i,8,3);R(g,'#aeacb9',x+4,y-20+i,8,1)}}}
function xbow(x,y,s){for(const[c,b]of[[O,1],['#a8713f',0]]){R(g,c,x-5-b,y-b,12+b*2,3+b*2);for(let u=-6;u<=6;u++)R(g,c,x+s*(5-u*u*.12)-b,y+1+u-b,2+b*2,1+b*2)}R(g,'#c9402f',x-2,y,4,3)}
function rack(){const x=RACK.x,y=RACK.y;shadow(x,y,28,4);for(const s of[-25,20]){R(g,O,x+s,y-32,6,33);R(g,'#8a6246',x+s+1,y-31,4,31)}for(const v of[-29,-15]){R(g,O,x-27,y+v-1,55,6);R(g,'#8a6246',x-26,y+v,53,4);R(g,'#b98a62',x-26,y+v,53,1);for(let i=0;i<6;i++)R(g,O,x-20+i*8,y+v+3,2,4)}if(S.range.s==='none'){xbow(x-9,y-22,-1);xbow(x+9,y-22,1)}}
function stand(){const x=STAND.x,y=STAND.y;shadow(x,y,15,4);R(g,O,x-13,y-14,27,15);R(g,'#77798f',x-12,y-13,25,13);R(g,'#aeacb9',x-12,y-13,25,3);R(g,O,x-10,y-18,21,5);R(g,'#a5333a',x-9,y-17,19,4);if(S.range.s!=='done'){const f=Math.sin(time*2)*1.5;xbow(x-9,y-28+f,-1);xbow(x+9,y-28-f,1)}}
const LAMPS=[[6,18.2],[14,18.2],[24,17.2],[34,17.2],[44,17.2],[54,17.2],[62,17.2],[72,15.2],[80,15.2],[92,14.2],[101,14.2],[110,14.2],[118.6,17.2],[122,4.2],[131,4.2]].map(p=>hat(...p));
function scene(list){const p=here();if(!p)return;const see=(o,m=50)=>o.x>cam.x-m&&o.x<cam.x+VW+m&&o.y>cam.y-m&&o.y<cam.y+VH+m,add=(o,d)=>{if(see(o))list.push({y:o.y,d})};
  for(const c of[S_CHEST,H_CHEST])add(c,()=>f2.chestArt(c,f2.taken(c)));
  if(p===SILK){add(LOOM,loom);for(const b of BUDS)add(b,()=>bud(b));for(const k of knots||[])add(k,()=>knot(k));
    add(SPOOL,()=>{const{x,y}=SPOOL;shadow(x,y,22,4);R(g,O,x-22,y-10,45,11);R(g,'#8a6246',x-21,y-9,43,9);R(g,'#b98a62',x-21,y-9,43,2)});for(const[i,m]of MOTHS.entries())if(see(m))list.push({y:m.y+14,d(){g.globalAlpha=.2;disc(g,'#1b120e',m.x,m.y+8,4,2);g.globalAlpha=1;moth(Math.round(m.x),Math.round(m.y-6),m.ash,i)}});return}
  for(const l of LAMPS)if(see(l)){const w=Math.sin(time*9+l.x)*1.2;R(g,O,l.x-3,l.y+2,7,7);R(g,'#8b8a9e',l.x-2,l.y+3,5,5);disc(g,'#ff9b3a',l.x,l.y-1,3,4+w|0);disc(g,'#fff2c4',l.x,l.y,1,2)}
  add(RACK,rack);add(STAND,stand);for(const m of MARKS)add(m,()=>drawMark(m));for(const q of GATES)if(shut(q))add({x:HALL.X0+(q[1]+q[3]/2)*T,y:(q[2]+q[4])*T-2},()=>bars(q));
  if(!has('range','run'))add(CORD,()=>{const{x,y}=CORD;R(g,O,x-1,y-60,3,40);R(g,'#c9b48a',x,y-60,1,40);const s=Math.sin(time*2);R(g,O,x-3+s,y-22,7,9);R(g,'#c9402f',x-2+s,y-21,5,7)});
  if(S.range.s==='done')add(H_UP,()=>{const{x,y}=H_UP;for(const a of[-8,5]){R(g,O,x+a-1,y-58,5,59);R(g,'#8a6246',x+a,y-58,3,58)}for(let v=0;v<54;v+=8){R(g,O,x-8,y-54+v,15,5);R(g,'#b98a62',x-7,y-53+v,13,2)}})}
/* what can be seen of them from outside, called by floor2.js on every floor */
function outside(list,seen){if(!f2.state.on)return;
  if(P.x>-21000&&P.x<-18000&&Math.abs(P.x-TRUNK.x)<700&&Math.abs(P.y-TRUNK.y)<500){for(const m of flight())if(seen(m.x,m.y))list.push({y:m.y+16,d:()=>moth(Math.round(m.x),Math.round(m.y-m.z),false,m.i,m.k)});
    if(seen(TRUNK.x,TRUNK.y,90))list.push({y:TRUNK.y+1,d(){for(let i=0;i<7;i++){const x=TRUNK.x-7+i*2,h=7+hash(i,8)*13;g.globalAlpha=.75;R(g,'#f4f1ff',x,TRUNK.y-53+hash(i,9)*4,1,h);g.globalAlpha=1}}})}
  if(upstairs()){for(const b of BOLTS)if(seen(b.x,b.y))list.push({y:b.y,d(){const c=Math.cos(b.a),s=Math.sin(b.a)*.75;shadow(b.x,b.y,5,2);for(let i=0;i<13;i++)R(g,O,b.x-c*i-1,b.y-s*i-i*.45-1,4,4);for(let i=0;i<13;i++)R(g,i>9?'#f6efe0':'#a8713f',b.x-c*i,b.y-s*i-i*.45,2,2);const x=b.x-c*12,y=b.y-s*12-6;for(let i=0;i<6;i++)R(g,i%2?'#c9402f':'#e0584a',x-i,y+Math.sin(time*3+i*.8+b.x)*1.3,2,4)}});
    if(seen(WALL.x,WALL.y,40))list.push({y:WALL.y+1,d(){const x=WALL.x,y=WALL.y;if(S.range.found){R(g,O,x-13,y-30,27,31);R(g,'#0f0f1a',x-11,y-28,23,29);for(let i=0;i<4;i++)R(g,['#6e6d85','#565a70','#3f4155','#2b2c3c'][i],x-11+i*2,y-3-i*5,23-i*4,3);return}
      g.globalAlpha=.85;for(const[r,c]of[[10,'#c9402f'],[8,'#d9d2c4'],[6,'#c9402f'],[3,'#d9d2c4']])disc(g,c,x,y-15,r,r);g.globalAlpha=1;for(let i=0;i<7;i++)R(g,'#6e6d85',x-9+hash(i,3)*18,y-24+hash(i,4)*18,2,2);R(g,O,x+3,y-19,3,3);R(g,O,x-6,y-11,2,2)}})}}
function shade(cx,cy){const p=here();if(!p)return;const L=Wilds.fightLights(),k=p.id;
  if(p===SILK){L.push([LOOM.x,LOOM.y-20,S.silk.s==='done'?170:120],[S_OUT.x,S_OUT.y-10,60],[S_CHEST.x,S_CHEST.y-8,34],[SPOOL.x,SPOOL.y-8,60]);for(const b of BUDS)L.push([b.x,b.y-12,b.t>0||has('silk','buds')?66:36]);for(const m of MOTHS)if(!m.ash)L.push([m.x,m.y-6,38]);else L.push([m.x,m.y-6,38]);for(const q of knots||[])L.push([q.x,q.y-8,40])}
  else{for(const l of LAMPS)L.push([l.x,l.y+14,92]);L.push([RACK.x,RACK.y-14,60],[H_OUT.x,H_OUT.y-10,60],[STAND.x,STAND.y-16,64],[CORD.x,CORD.y-20,44]);for(const m of MARKS)if(up(m)||m.on||m.k==='line')L.push([m.x,m.y-16,32])}
  Wilds.darken(cx,cy,p.dim,p.dark,L)}
/* small holes in the forest fog, so the moths are seen before the trunk is */
const lights=()=>f2.state.on&&P.x>-21000&&P.x<-18000&&Math.abs(P.x-TRUNK.x)<600&&Math.abs(P.y-TRUNK.y)<420?flight().map(m=>[m.x,m.y-m.z,18]):[];
function draw(){if(!f2.state.on||dialog||P.dead||f2.state.fade)return;const s=spot();if(s)prompt_('['+K('interact')+'] '+s.s,s.o.x,s.o.y-s.dy)}

/* ---------- camera and map: rooms you have been in on this visit to the game ---------- */
function camAt(x,y){const p=placeAt(x),fit=(v,view,a,b)=>view>=b-a?(a+b)/2-view/2:clamp(v-view/2,a,b-view);return[fit(x,VW,p.X0+T,p.X0+(p.W-1)*T),fit(y,VH,T,(p.H-1)*T)]}
function map(x,y,w,h){const p=here();R(g,p.col.void,x,y,w,h);const k=Math.min(w/p.W,h/p.H),ox=x+(w-p.W*k)/2,oy=y+(h-p.H*k)/2;for(const r of p.rooms)if(p.seen.has(r.id)){const[a,b,c,d]=r.r;R(g,r===room?p.col.wallH:p.col.wall,ox+a*k,oy+b*k,Math.max(1,c*k),Math.max(1,d*k))}
  const n=w>60?2:1,a=ox+(P.x-p.X0)/T*k,b=oy+P.y/T*k;R(g,O,a-n,b-n,n*2+1,n*2+1);R(g,'#fff',a-n+1,b-n+1,n*2-1,n*2-1)}
function bigMap(){const p=here();buttons=[];const w=Math.min(VW-40,300),h=Math.min(VH-50,Math.round(w*p.H/p.W)),x=(VW-w)/2|0,y=(VH-h)/2-6|0;g.globalAlpha=.75;R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;ctext(p.title,VW/2,y-14,'#ffd45e',O);panel(x-4,y-4,w+8,h+8);map(x,y,w,h);button(VW/2-25,y+h+7,50,13,'CLOSE',()=>openMenu('map'))}

/* ---------- save: one optional block, every field with a default ---------- */
function load(d){S=blank();for(const k in S){const q=d?.[k];if(!q)continue;S[k].found=q.found===true;S[k].s=['none','active','done'].includes(q.s)?q.s:'none';if(Array.isArray(q.parts))S[k].parts=PARTS[k].filter(p=>q.parts.includes(p))}
  for(const p of PLACES)p.seen.clear();if(f2.state.on){arrive();boars=f2.state.enemies}}
/* index.html#silk and #drill: from the current save, as a Healer or an Archer. dual.js has switched all saving off */
function startTrial(){const s=location.hash==='#silk',m=SaveSys.compose().main;setProgress({...m,lv:Math.max(s?10:17,m.lv||1),inv:{...m.inv,potion:Math.max(5,inv.potion||0)}});P.hp=P.max;Classes.load({id:s?'healer':'archer',picked:true,locked:true});Skills.swap();f2.save().floor2BossDefeated=true;load(null);if(!f2.state.on)f2.enter();
  const F=s?Floor3:Floor5;if(!F.state.seen.includes('arrival'))F.state.seen.push('arrival');if(!s)F.state.gate=true;const o=s?{x:TRUNK.x+6,y:TRUNK.y+44}:{x:WALL.x,y:WALL.y+44};f2.place(o.x,o.y,'up')}
return{at,inside,blocked:blocked_,safe:()=>undefined,name:()=>here()?.title||'',ground,scene,shade,draw,map,bigMap,cam:camAt,arrive,quests,outer,outside,spot,load,save:()=>JSON.parse(JSON.stringify(S)),reset:()=>load(null),startTrial,
  get lights(){return lights()},get state(){return S},get room(){return room?.id},get knots(){return knots},get rest(){return moving()?0:resting()},get runT(){return runT},silk:SILK,range:HALL,trunk:TRUNK,wall:WALL,bolts:BOLTS,loom:LOOM,buds:BUDS,moths:MOTHS,marks:MARKS,cord:CORD,stand:STAND,rack:RACK,up,gates:GATES,chests:[S_CHEST,H_CHEST],inAt:[S_IN,H_IN]};
})();
