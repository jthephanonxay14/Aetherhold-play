"use strict";
/* depths.js: THE THORN DEPTHS, the dungeon between the seal door and the Briar Sovereign. Load AFTER wilds.js and BEFORE camera.js.
   The rooms form a loop: entry, den, spike gallery, heartstones, briar pit, last hearth, and a barred gate from there back to the entry.
   Kept for good: the heartstone gate, the shortcut, the hidden wall and its chest. Enemies come back on every visit.
   With friends (party.js) it is another dungeon on the same ground: see TOGETHER. Everything for that asks `crew` first, so playing alone is untouched. */
window.Depths=(function(){
const f2=window.floor2,X0=-7700,Y0=0,W=64,H=52,O='#2b1a22';
/* tiles: x, y, width, height. All positions below are in dungeon tiles too */
const ROOMS=[{id:'gate',name:'THE DESCENT',r:[26,40,12,10]},{id:'den',name:'ROOT CELLAR',r:[4,36,16,14]},{id:'spikes',name:'THORN GALLERY',r:[4,14,16,16]},
  {id:'hearts',name:'HALL OF HEARTSTONES',r:[25,12,14,16]},{id:'pit',name:'THE BRIAR PIT',r:[44,12,16,18]},{id:'rest',name:'THE LAST HEARTH',r:[44,36,16,14]},{id:'hidden',name:'FORGOTTEN STORE',r:[28,4,8,5]}];
const HALLS=[[20,44,6,3],[10,30,3,6],[20,18,5,3],[39,18,5,3],[46,30,3,6],[38,44,6,3],[31,9,2,3]];
const px=x=>X0+x*T,py=y=>Y0+y*T,at=(x,y)=>({x:px(x),y:py(y)}),near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r;
const MAP=new Uint8Array(W*H);for(const[x,y,w,h]of[...ROOMS.map(r=>r.r),...HALLS])for(let j=y;j<y+h;j++)MAP.fill(1,j*W+x,j*W+x+w);
const open=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&MAP[j*W+i]===1;
const blank=()=>({gate:false,hearts:false,wall:false,seen:false});
let S=blank(),room=null,fight='idle',wave=0,visited=new Set(),lit=[],art=null,clock=0;
const inside=()=>f2.state.on&&P.x<=-6200&&P.x>-8000,won=()=>!crew&&f2.save().floor2BossDefeated;
/* crew: null when alone, else {all(): players here, me: your number, master(): runs the foes, ask(what, i), finish(), leave()}. own: your real progress, put aside meanwhile */
let crew=null,own=null;
const say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};

/* ---------- gates ---------- */
const GATES={hearts:{x:41,y:18,w:1,h:3,shut:()=>!S.hearts||fight==='on'&&(!crew||inPit(P))},pit:{x:46,y:32,w:3,h:1,shut:()=>fight!=='done'},cut:{x:41,y:44,w:1,h:3,shut:()=>!S.gate&&!won()},
  hold:{x:10,y:32,w:3,h:1,shut:()=>!!crew&&!held()}};      // only with friends: somebody has to stand on a plate
const crackShut=()=>!S.wall;
const solids=[];const solid=(x,y,w,h)=>solids.push({x,y,w,h});
function blocked_(x,y,r){
  for(const a of[x-r,x+r])for(const b of[y-r*.6,y+r*.5]){const i=Math.floor((a-X0)/T),j=Math.floor((b-Y0)/T);if(!open(i,j))return true;
    if(crackShut()&&i>=31&&i<33&&j>=9&&j<12)return true;
    for(const k in GATES){const q=GATES[k];if(i>=q.x&&i<q.x+q.w&&j>=q.y&&j<q.y+q.h&&q.shut())return true}}
  return solids.some(s=>x+r>s.x&&x-r<s.x+s.w&&y+r*.6>s.y&&y-r*.6<s.y+s.h)}

/* ---------- spike gallery: each strip is split in two halves that take turns, so one side is always safe ---------- */
const SPIKES=[[4,26,8,2,0],[12,26,8,2,1.3],[4,23,8,2,.65],[12,23,8,2,1.95],[4,20,8,2,1.3],[12,20,8,2,0],[21,18,2,3,.4]].map(([x,y,w,h,o])=>({x,y,w,h,o}));
const CYCLE=2.6,WARN=.55,UP=1,SPIKE_DMG=42;
const spike=s=>{const t=(clock+s.o)%CYCLE;return t<UP?2:t>CYCLE-WARN?1:0};      // 2 up, 1 about to rise, 0 down

/* ---------- heartstones: touching one flips it and both its neighbours ---------- */
const HALL=at(32,20.5),HEARTS=[0,1,2,3,4].map(i=>{const a=-Math.PI/2+i*TAU/5;return{i,x:Math.round(HALL.x+Math.cos(a)*62),y:Math.round(HALL.y+Math.sin(a)*52)}});
const flip=(l,i)=>{for(const k of[i+4,i,i+1])l[k%5]=!l[k%5]};
function shuffle(){lit=[true,true,true,true,true];if(!S.hearts)for(const i of[0,2,3])flip(lit,i)}
shuffle();
const PLAQUE={...at(28,12),r:22};
for(const h of HEARTS)solid(h.x-7,h.y-7,14,8);
function touch(h){if(S.hearts)return;if(crew){crew.ask('heart',h.i);return}flip(lit,h.i);beep(300+lit.filter(v=>v).length*90,.25,'triangle',.07,60);for(const k of[h.i+4,h.i,h.i+1]){const o=HEARTS[k%5];sparks(o.x,o.y-14,6,lit[k%5]?['#ff8ab0','#fff']:['#6b6f78'],50)}
  if(!lit.every(v=>v))return;S.hearts=true;save();shake=6;sfx.up();const G=at(41.5,19.5);P.state='idle';
  Scenes.play([{wait:.3},{pan:[G.x,G.y],t:.9},{run(){dust(G.x,G.y,30,'#8f8a96');shake=7;beep(80,.6,'square',.07,-30)}},{wait:.7},{say:[null,'Five stones beat together. Further in, a gate grinds open.']}])}

/* ---------- the rest of the furniture ---------- */
const EXIT=at(32,50),ARRIVE=at(32,46.4),THRONE=at(54.5,36),FIRE_AT=at(51,43.5),LEVER=at(43,45.5),STORE=at(32,6.4),CRACK=at(32,12);
const landmark={x:px(47)+8,y:py(41),name:'LAST HEARTH'};
solid(FIRE_AT.x-7,FIRE_AT.y-6,14,8);
const PILLARS=[[28.5,43],[35.5,43],[7,40],[16.5,40],[7,46],[16.5,46],[48.5,16],[55.5,16],[51.5,26],[57,26],[57,41],[57,47]].map(p=>at(...p));
for(const p of PILLARS)solid(p.x-10,p.y-9,20,9);
const TORCHES=[[29,40],[35,40],[8,36],[15.5,36],[7,14],[17,14],[27,12],[37,12],[48,12],[56,12],[50.5,36],[58.5,36],[29.5,4],[34.5,4]].map(([x,y])=>({x:px(x),y:py(y)-22}));
f2.chests.push({id:'d1',x:STORE.x,y:STORE.y,col:500,potion:3,relic:1,briarsteel:5,elderbark:5,xp:500});
const STORE_CHEST=f2.chests[f2.chests.length-1];

/* ---------- enemies ---------- */
const foe=(type,x,y,o)=>Object.assign(f2.make(type,px(x),py(y)),{depth:true},o);
const others=()=>f2.state.enemies.filter(e=>!e.depth);
function crackProp(){return{f2:true,prop:'wall',depth:true,x:CRACK.x,y:CRACK.y+6,hx:0,hy:0,r:14,hp:40,max:40,inv:0,flash:0,kx:0,ky:0,dead:false,rt:0,state:'idle',aggro:false,
  broke(){S.wall=true;dust(CRACK.x,CRACK.y-10,40,'#8f8a96');shake=8;beep(80,.5,'square',.08,-30);say('A HIDDEN ROOM');sfx.up();f2.state.enemies=f2.state.enemies.filter(e=>e.prop!=='wall'||!e.depth);boars=f2.state.enemies;save()},
  draw(e){if(e.flash>0)dust(CRACK.x+rand(-10,10),CRACK.y-10,2,'#8f8a96')}}}
/* floor2 calls this on every teleport: fill the dungeon when you come in, empty it when you leave */
function arrive(){
  f2.state.enemies=others();fight='idle';wave=0;visited=new Set();room=null;clock=0;shuffle();
  if(!inside())return;
  if(crew){glow=[0,0,0,0,0];lit=glow.map(()=>false);if(crew.master())f2.state.enemies.push(...pack_());if(!S.wall)f2.state.enemies.push(Object.assign(crackProp(),{tid:990}));boars=f2.state.enemies;return}
  f2.state.enemies.push(foe('wolf',8,42.5),foe('wolf',14,38.5),foe('spore',6,48),foe('spore',12,17));if(!S.wall)f2.state.enemies.push(crackProp())}
function nextWave(){wave++;const list=crew?horde(wave):wave===1?[foe('wolf',49,17),foe('wolf',55,17),foe('spore',52,14.5)]:[foe('golem',52,20),foe('spore',57,26),foe('wolf',47,24)];
  for(const e of list){e.aggro=true;e.state='rest';e.t=1;sparks(e.x,e.y-8,16,['#ff5747','#8cc152'],80)}f2.state.enemies.push(...list);boars=f2.state.enemies;
  waveCry()}
const waveCry=()=>{shake=6;beep(110,.5,'sawtooth',.07,60);say(wave===1?'THE GATES SLAM SHUT':'MORE CRAWL FROM THE ROOTS','#ff8a7a')};

/* ---------- TOGETHER ---------- */
/* Three places ask for more than one player. THE GATE behind the Root Cellar is open only while somebody stands on a plate, and there is one on each side.
   THE HEARTSTONES fade after HOLD seconds, and nobody can keep more than MOST awake. THE PIT starts when everybody is inside.
   Someone who is the last one standing is never stuck: then the gate stays open and one pair of hands is enough. */
/* STOUT: extra health in the pit per player after the second, or four of them are through in 20 seconds */
const STOUT=.3,HOLD=4,MOST=3,PADS=[at(15,37.6),at(14.5,28.9)];
let glow=[0,0,0,0,0],whose=[-1,-1,-1,-1,-1];
const up=()=>crew.all().filter(p=>!p.dead),inPit=o=>o.x>px(44)-8&&inRect([42,12,18,18],o),held=()=>up().length<2||up().some(p=>PADS.some(a=>Math.hypot(p.x-a.x,p.y-a.y)<15))||inRect([10,31.9,3,1],P);
/* more foes than alone, in other places, and more again for a third and fourth player */
function pack_(){const n=crew.size(),l=[['wolf',11,41],['wolf',7,43.5],['wolf',12,48],['spore',6,38],['spore',5.5,48.2],['golem',17,17],['spore',6,16.5]];
  if(n>2)l.push(['wolf',8,46],['spore',11,15.5]);if(n>3)l.push(['golem',6,41],['wolf',15.5,16]);return l.map(a=>foe(...a))}
function horde(w){const n=crew.size(),l=[[['wolf',49,17],['wolf',55,17],['wolf',52,25],['spore',52,14.5],['spore',46.5,26]],[['golem',52,20],['wolf',47,24],['wolf',57,24],['spore',57,15]],[['golem',48.5,19],['golem',55.5,22],['spore',52,14.5],['spore',52,27]]][w-1];
  if(n>2)l.push(['wolf',57,20]);if(n>3)l.push(['spore',46,15],['wolf',46,21]);
  return l.map(a=>{const e=foe(...a);if(n>2){e.grp=1+STOUT*(n-2);e.hp=e.max=Math.round(e.max*e.grp)}return e})}
/* somebody did something: the game that runs the foes decides */
function done(what,i,by){if(!crew||!crew.master())return;
  if(what==='heart'&&!S.hearts&&HEARTS[i]){const mine=[0,1,2,3,4].filter(k=>glow[k]>0&&whose[k]===by&&k!==i).sort((a,b)=>glow[a]-glow[b]);
    if(up().length>1&&mine.length>=MOST)glow[mine[0]]=0;glow[i]=up().length>1?HOLD:HOLD*4;whose[i]=by;hearts_();if(glow.every(v=>v>0)){S.hearts=true;woke()}}
  else if(what==='bar'&&!S.gate){S.gate=true;opened()}
  else if(what==='finish'&&fight==='done')crew.finish()}
/* one place for the look of it, in every game */
function hearts_(){glow.forEach((v,i)=>{const on=S.hearts||v>0;if(on&&!lit[i]){const h=HEARTS[i];sparks(h.x,h.y-14,8,['#ff8ab0','#fff'],60);beep(300+lit.filter(q=>q).length*90,.25,'triangle',.07,60)}lit[i]=on})}
const woke=()=>{const G=at(41.5,19.5);hearts_();shake=7;sfx.up();dust(G.x,G.y,30,'#8f8a96');beep(80,.6,'square',.07,-30);say('FIVE HEARTS BEAT AS ONE. A GATE OPENS')},opened=()=>{const G=at(41.5,45.5);shake=5;sfx.up();dust(G.x,G.y,20,'#8f8a96');say('SHORTCUT OPEN')},
  quiet_=()=>{fight='done';sfx.up();shake=5;say('THE PIT FALLS SILENT','#a5e27a')};
function crewTick(dt){
  glow=glow.map(v=>Math.max(0,v-dt));hearts_();if(!crew.master())return;
  const l=up(),foes=f2.state.enemies.some(e=>e.wave&&!e.dead);
  if(fight==='idle'){if(l.length&&l.every(p=>inRect([46,13,13,16],p))){fight='on';nextWave_()}}
  else if(fight==='on'){if(!l.length){for(const e of f2.state.enemies)if(e.wave)Attacks.cancel(e);f2.state.enemies=f2.state.enemies.filter(e=>!e.wave);boars=f2.state.enemies;fight='idle';wave=0}      // everybody fell: the pit waits for the next try
    else if(!foes){if(wave<3)nextWave_();else quiet_()}}}
const nextWave_=()=>{const old=new Set(f2.state.enemies);nextWave();for(const e of f2.state.enemies)if(!old.has(e))e.wave=wave};
/* what the other games need to know, and taking it in */
const tell_=()=>({f:fight,w:wave,g:glow.map(v=>+v.toFixed(2)),h:S.hearts?1:0,b:S.gate?1:0,c:S.wall?1:0,t:+clock.toFixed(2)});
function take(o){if(!crew||!inside())return;if(Array.isArray(o.g))glow=glow.map((v,i)=>Math.max(0,+o.g[i]||0));
  if(o.h&&!S.hearts){S.hearts=true;woke()}if(o.b&&!S.gate){S.gate=true;opened()}
  if(o.c&&!S.wall){const w=f2.state.enemies.find(e=>e.tid===990);w?w.broke():S.wall=true}
  if(+o.w>wave){wave=+o.w;fight='on';waveCry()}else wave=+o.w||0;if(o.f==='done'&&fight!=='done')quiet_();else fight=['on','done'].includes(o.f)?o.f:'idle';
  if(Math.abs(o.t-clock)>.15)clock=+o.t||0}
function together(c){if(!crew){own=S;S=blank();S.seen=true}crew=c}
function alone(){if(!crew)return;crew=null;S=own;own=null;shuffle()}
function pads(){if(!crew)return;for(const a of PADS){const on=crew.all().some(p=>!p.dead&&Math.hypot(p.x-a.x,p.y-a.y)<15);R(g,O,a.x-13,a.y-9,27,19);R(g,on?'#ffd45e':'#8f8a96',a.x-12,a.y-(on?7:8),25,on?16:17);R(g,on?'#fff3c4':'#c3beba',a.x-12,a.y-(on?7:8),25,2);R(g,on?'#c98a2a':'#5b5670',a.x-6,a.y-2,13,2);R(g,on?'#c98a2a':'#5b5670',a.x-1,a.y-5,3,8)}}
/* a short line on the spot instead of a talk, so that nobody has to stop */
function note_(){if(!crew||P.dead)return null;const n=up().length;if(n<2)return null;
  if(near(PADS[0],16)||near(PADS[1],16))return'HOLD IT OPEN FOR YOUR FRIENDS';
  if(GATES.hold.shut()&&(near(at(11.5,34.5),44)||near(at(11.5,30.5),40)))return'SOMEBODY HAS TO STAND ON THE PLATE';
  if(!S.hearts&&room?.id==='hearts')return'THE HEARTS FADE. ONE PLAYER CAN HOLD ONLY THREE';
  if(fight==='idle'&&room?.id==='pit')return'WAIT FOR EVERYONE: '+up().filter(p=>inRect([46,13,13,16],p)).length+' OF '+n;
  return null}


/* ---------- travel ---------- */
const enter=()=>f2.place(ARRIVE.x,ARRIVE.y,'up');
/* first visit only. Never start it during the fade: a scene freezes the fade too, and the screen would stay black */
const intro=()=>{S.seen=true;save();P.state='idle';Scenes.play([{wait:.3},{say:[null,'No throne waits behind the door. Only roots, and stairs going down.']},{say:[null,'Somewhere below, something very large is breathing.']}])};
const exit=()=>f2.place(f2.door2.x,f2.door2.y+16,'down');
function spot(){
  if(near({x:EXIT.x,y:EXIT.y-8},24))return{o:EXIT,dy:36,s:'LEAVE',fn:()=>crew?crew.leave():f2.fade(exit)};
  if(crew&&Math.hypot(P.x-THRONE.x,P.y-THRONE.y-8)<26)return{o:THRONE,dy:60,s:'FINISH TOGETHER',fn:()=>crew.ask('finish',0)};
  if(Math.hypot(P.x-THRONE.x,P.y-THRONE.y-8)<26)return{o:THRONE,dy:60,s:'FACE THE SOVEREIGN',fn:()=>f2.fade(f2.enterArena)};
  if(GATES.cut.shut()){const G=at(41.5,45.5);if(near(G,34))return P.x>G.x?{o:G,dy:34,s:'LIFT THE BAR',fn(){if(crew){crew.ask('bar',0);return}S.gate=true;save();shake=5;sfx.up();dust(G.x,G.y,20,'#8f8a96');say('SHORTCUT OPEN')}}:{o:G,dy:34,s:null,note:'BARRED FROM THE OTHER SIDE',fn(){say('BARRED FROM THE OTHER SIDE','#ffb0a0')}}}
  if(near({x:PLAQUE.x,y:PLAQUE.y+8},PLAQUE.r))return{o:PLAQUE,dy:44,s:'READ',fn(){P.state='idle';if(crew){Scenes.play([{say:[null,'The plaque reads: A woken heart sleeps again after four breaths. One pair of hands can hold three. Five must beat together.']}]);return}Scenes.play([{say:[null,'The plaque reads: Each heart stirs itself and the two beside it.']},{say:[null,'When all five beat as one, the way opens.']}])}};
  if(!S.hearts){const h=HEARTS.find(h=>Math.hypot(P.x-h.x,P.y-h.y-4)<20);if(h)return{o:h,dy:36,s:'TOUCH',fn:()=>touch(h)}}
  if(!f2.taken(STORE_CHEST)&&near(STORE_CHEST,22))return{o:STORE_CHEST,dy:36,s:'OPEN',fn:()=>f2.openChest(STORE_CHEST)};
  return null}

/* ---------- hooks ---------- */
const base={update,interact};
interact=function(){if(!inside()||dialog)return base.interact();if(P.dead||f2.state.fade)return;const s=spot();if(s)s.fn()};
const inRect=([x,y,w,h],o,m=0)=>o.x>px(x)-m&&o.x<px(x+w)+m&&o.y>py(y)-m&&o.y<py(y+h)+m;
update=function(dt){
  base.update(dt);if(!inside())return;
  const r=ROOMS.find(r=>inRect(r.r,P));if(r){room=r;visited.add(r.id)}
  if(dialog||f2.state.fade)return;
  if(!S.seen&&!P.dead){intro();return}
  tick(dt);if(P.dead)return;
  if(P.inv<=0&&P.state!=='dodge')for(const s of SPIKES)if(spike(s)===2&&P.x>px(s.x)+2&&P.x<px(s.x+s.w)-2&&P.y>py(s.y)+1&&P.y<py(s.y+s.h)-1){hurtPlayer(trap(SPIKE_DMG),P.x,py(s.y)-20);break}
  if(!crew&&room?.id==='pit'){
    if(fight==='idle'&&inRect([46,13,13,16],P)){fight='on';nextWave()}
    else if(fight==='on'&&!f2.state.enemies.some(e=>e.depth&&!e.dead&&!e.prop&&inRect([42,10,20,22],e))){if(wave<2)nextWave();else{fight='done';sfx.up();shake=5;say('THE PIT FALLS SILENT','#a5e27a');save()}}}};
const tick=dt=>{clock+=dt;if(crew)crewTick(dt)};
/* the guide only knows the way for the quest that leads through here */
function goal(q){if(crew||q?.id!=='f2:x_seals'||won())return null;
  switch(room?.id){case'gate':return GATES.cut.shut()?at(23,45.5):at(46,45.5);case'den':return at(11.5,33);case'spikes':return at(22,19.5);case'hearts':case'hidden':return S.hearts?at(41,19.5):null;
    case'pit':return fight==='done'?at(47.5,33):null;case'rest':return THRONE}return null}

/* ---------- drawing ---------- */
/* floor and walls never change, so they are painted once, the first time you come in */
function paint(){
  const[c,x]=mk(W*T,H*T);let s=4711;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;R(x,'#0d0a12',0,0,W*T,H*T);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=i*T,b=j*T;
    if(open(i,j)){R(x,['#4b4a5a','#504f60','#474655'][rnd()*3|0],a,b,16,16);R(x,'#393848',a,b,16,1);R(x,'#393848',(j%2)*8+a,b,1,16);R(x,'#5d5c6e',a+1,b+1,15,1);
      for(let n=0;n<4;n++)R(x,rnd()<.5?'#5d5c6e':'#3f3e4d',a+rnd()*14,b+2+rnd()*12,rnd()*3+1|0,1);if(rnd()<.16){R(x,'#4a6a44',a+rnd()*8,b+rnd()*10,5,3);R(x,'#5f8450',a+3+rnd()*8,b+3+rnd()*9,3,2)}
      if(!open(i,j-1)){g_shadow(x,a,b)}continue}
    if(open(i,j+1)||open(i,j+2)){const low=open(i,j+1);R(x,'#6a6580',a,b,16,16);R(x,'#4d4962',a,b+7,16,1);R(x,'#4d4962',a,b+15,16,1);R(x,'#4d4962',a+((j%2)*8+3)%16,b,1,7);R(x,'#4d4962',a+((j%2)*8+11)%16,b+8,1,7);R(x,'#7f7a96',a,b+(low?8:0),16,1);
      if(!low)R(x,'#8d88a6',a,b,16,3);if(rnd()<.3){R(x,'#3a5c30',a+4+rnd()*6,b,3,low?rnd()*10+4|0:16);R(x,'#4f7a42',a+5+rnd()*6,b,1,low?rnd()*8+2|0:14)}continue}
    let edge=false;for(const[p,q]of[[1,0],[-1,0],[0,-1],[1,-1],[-1,-1],[1,1],[-1,1],[1,2],[-1,2]])if(open(i+p,j+q))edge=true;
    if(edge){R(x,'#2a2636',a,b,16,16);if(rnd()<.35)R(x,'#35503a',a+rnd()*10,b+rnd()*12,6,3);if(open(i,j-1))R(x,'#8d88a6',a,b,16,2);if(open(i-1,j)||open(i-1,j+2))R(x,'#4d4962',a,b,2,16);if(open(i+1,j)||open(i+1,j+2))R(x,'#4d4962',a+14,b,2,16)}}
  return c}
const g_shadow=(x,a,b)=>{x.globalAlpha=.35;R(x,'#12101a',a,b,16,6);x.globalAlpha=1};
function ground(){if(!art)art=paint();R(g,'#0d0a12',cam.x-4,cam.y-4,VW+8,VH+8);g.drawImage(art,X0,Y0);
  for(const s of SPIKES){const v=spike(s);for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){const x=px(s.x+i),y=py(s.y+j);R(g,'#2f2d3b',x+1,y+1,14,14);R(g,'#3f3e4d',x+1,y+1,14,1);
    for(const[a,b]of[[3,5],[10,5],[6,11],[13,11]]){if(v===2){g.fillStyle=O;R(g,O,x+a-2,y+b-7,4,9);R(g,'#8cc152',x+a-1,y+b-5,2,6);R(g,'#d8f0b0',x+a-1,y+b-7,1,3)}else{R(g,'#17151f',x+a-1,y+b-1,3,3);if(v===1)R(g,(time*14|0)%2?'#ff5747':'#ffb0a0',x+a,y+b-1,1,2)}}}}
  pads();
  R(g,'#6b4024',EXIT.x-20,EXIT.y-8,40,8);R(g,'#f0b541',EXIT.x-16,EXIT.y-5,32,2);
  for(const h of HEARTS){const n=HEARTS[(h.i+1)%5];g.globalAlpha=.5;for(let k=.18;k<.85;k+=.08)R(g,lit[h.i]&&(crew||lit[n.i])?'#ff8ab0':'#6b6f78',h.x+(n.x-h.x)*k-1,h.y+(n.y-h.y)*k-1,2,2);g.globalAlpha=1}}
function bars(q){const x=px(q.x),y=py(q.y),w=q.w*T,h=q.h*T;
  if(q.w>q.h)for(let i=3;i<w;i+=7){R(g,O,x+i-1,y-22,5,36);R(g,'#8f8a96',x+i,y-21,3,34);R(g,'#c3beba',x+i,y-21,1,34)}
  else{      // seen from the side: a heavy slab wrapped in briars, with a barred seal in the middle
    R(g,O,x,y-20,16,h+20);R(g,'#77727f',x+1,y-19,14,h+18);R(g,'#aba5ad',x+1,y-19,14,7);R(g,'#5f5b6b',x+12,y-12,3,h+11);for(let j=0;j<h;j+=12)R(g,'#5f5b6b',x+1,y+j-1,14,1);
    for(let j=-14;j<h-4;j+=5){const a=x+7+Math.round(Math.sin(j*.35)*5);R(g,O,a-2,y+j-1,6,7);R(g,'#4f7a42',a-1,y+j,4,5);R(g,'#8cc152',a+(j%2?3:-2),y+j+1,2,1)}
    disc(g,O,x+8,y+h/2-6,6,6);disc(g,'#e4574a',x+8,y+h/2-6,4,4);return}
  R(g,O,x-2,y-12,w+4,4);R(g,'#4f7a42',x,y-11,w,2)}
function scene(list){
  for(const k in GATES)if(GATES[k].shut())list.push({y:py(GATES[k].y+GATES[k].h)-2,d:()=>bars(GATES[k])});
  if(crackShut()){const x=CRACK.x,y=CRACK.y;R(g,'#6a6580',x-16,y-32,32,32);R(g,'#8d88a6',x-16,y-32,32,3);R(g,'#4d4962',x-16,y-9,32,1);R(g,'#4d4962',x-16,y-17,32,1);
    for(const[a,b,w,h]of[[-6,-28,2,7],[-4,-22,6,2],[2,-22,2,8],[4,-15,5,2],[8,-14,2,9],[-8,-14,2,8],[-6,-14,8,2],[-12,-8,5,2]])R(g,O,x+a,y+b,w,h);if((time*1.5|0)%3===0)R(g,'#c3beba',x+Math.sin(time*3)*8,y-4+(time*9)%6,1,1)}
  R(g,O,PLAQUE.x-10,PLAQUE.y-23,21,14);R(g,'#8f9288',PLAQUE.x-9,PLAQUE.y-22,19,12);for(let i=0;i<3;i++)R(g,'#4fd0c0',PLAQUE.x-6,PLAQUE.y-20+i*3,13-i*3,1);
  for(const t of TORCHES)drawTorch(t.x,t.y);
  list.push({y:THRONE.y+1,d:()=>arch(THRONE.x,THRONE.y+2,true,'#ff5a7a')});
  for(const p of PILLARS)list.push({y:p.y,d(){shadow(p.x,p.y,13,4);R(g,O,p.x-10,p.y-38,20,38);R(g,'#5b5670',p.x-9,p.y-37,18,36);R(g,'#7f7a96',p.x-9,p.y-37,4,36);R(g,O,p.x-12,p.y-41,24,6);R(g,'#8d88a6',p.x-11,p.y-40,22,4);R(g,'#3a5c30',p.x+2,p.y-35,3,22);R(g,'#4f7a42',p.x-3,p.y-20,9,3);R(g,'#4f7a42',p.x-7,p.y-8,3,8)}});
  for(const h of HEARTS)list.push({y:h.y,d(){const on=lit[h.i],k=on?Math.sin(time*4)*.5+.5:0;shadow(h.x,h.y,10,3);R(g,O,h.x-8,h.y-12,17,13);R(g,'#77727f',h.x-7,h.y-11,15,11);R(g,'#aba5ad',h.x-7,h.y-11,15,2);
    if(on){g.globalAlpha=.2+k*.15;disc(g,'#ff5a7a',h.x,h.y-19,15,15);g.globalAlpha=1}const c=on?'#ff5a7a':'#4a4858';disc(g,O,h.x-3,h.y-21,5,5);disc(g,O,h.x+3,h.y-21,5,5);for(let i=0;i<8;i++)R(g,O,h.x-8+i,h.y-19+i,17-i*2,2);
    disc(g,c,h.x-3,h.y-21,4,4);disc(g,c,h.x+3,h.y-21,4,4);for(let i=0;i<7;i++)R(g,c,h.x-7+i,h.y-19+i,15-i*2,1);if(on)R(g,'#ffd0e0',h.x-5,h.y-23,2,2)}});
  list.push({y:FIRE_AT.y,d(){const x=FIRE_AT.x,y=FIRE_AT.y,w=Math.sin(time*9)*1.5;shadow(x,y,11,4);R(g,O,x-9,y-5,19,6);R(g,'#77727f',x-8,y-4,17,4);R(g,'#6b4a35',x-6,y-6,13,3);disc(g,'#ff7a3a',x,y-11,5,6+w|0);disc(g,'#ffd45e',x,y-9,3,4)}});
  list.push({y:landmark.y,d(){R(g,O,landmark.x-12,landmark.y-6,25,10);R(g,'#8c3a30',landmark.x-11,landmark.y-5,23,8);R(g,'#f6efe0',landmark.x-11,landmark.y-5,6,8)}});
  if(S.wall)list.push({y:STORE_CHEST.y,d:()=>f2.chestArt(STORE_CHEST,f2.taken(STORE_CHEST))})}
function shade(cx,cy){const L=Wilds.fightLights();if(crew){for(const p of crew.all())if(p!==P)L.push([p.x,p.y-8,90]);for(const a of PADS)L.push([a.x,a.y,44])}for(const t of TORCHES)L.push([t.x,t.y+10,72]);L.push([FIRE_AT.x,FIRE_AT.y-6,128],[THRONE.x,THRONE.y-6,60],[EXIT.x,EXIT.y-10,56]);
  for(const h of HEARTS)L.push([h.x,h.y-14,lit[h.i]?48:26]);for(const s of SPIKES)if(spike(s)>0)L.push([px(s.x+s.w/2),py(s.y+s.h/2),s.w>4?72:36]);
  Wilds.darken(cx,cy,.62,'#07060f',L)}
function draw(){if(!inside()||dialog||P.dead)return;const n=note_();if(n)prompt_(n,P.x,P.y-58);const s=spot();if(s)prompt_(s.s?'['+K('interact')+'] '+s.s:s.note,s.o.x,s.o.y-s.dy)}
/* the map only shows rooms you have walked into on this visit */
function map(x,y,w,h){R(g,'#14101a',x,y,w,h);const k=Math.min(w/W,h/H),ox=x+(w-W*k)/2,oy=y+(h-H*k)/2,box=([a,b,c,d],col)=>R(g,col,ox+a*k,oy+b*k,Math.max(1,Math.ceil(c*k)),Math.max(1,Math.ceil(d*k)));
  for(const q of HALLS.slice(0,6))if(ROOMS.some(r=>visited.has(r.id)&&q[0]<=r.r[0]+r.r[2]&&q[0]+q[2]>=r.r[0]&&q[1]<=r.r[1]+r.r[3]&&q[1]+q[3]>=r.r[1]))box(q,'#5d5c6e');
  for(const r of ROOMS)if(visited.has(r.id))box(r.r,r.id==='rest'?'#6f9048':r===room?'#a9a4c0':'#77738c');
  const n=w>60?2:1,dot=(o,c)=>{const a=ox+(o.x-X0)/T*k,b=oy+(o.y-Y0)/T*k;R(g,O,a-n,b-n,n*2+1,n*2+1);R(g,c,a-n+1,b-n+1,n*2-1,n*2-1)};
  dot(EXIT,'#c98af0');if(visited.has('rest'))dot(THRONE,'#ff5747');if(crew)for(const p of crew.all())if(p!==P)dot(p,'#7fe8dc');dot(P,'#fff')}
function bigMap(){buttons=[];const w=Math.min(VW-40,320),h=Math.round(w*H/W),x=(VW-w)/2|0,y=Math.max(18,(VH-h)/2|0);g.globalAlpha=.75;R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;ctext('THE THORN DEPTHS',VW/2,5,'#ffd45e','#2b1a22');
  const hh=Math.min(h,VH-y-22);panel(x-4,y-4,w+8,hh+8);map(x,y,w,hh);button(VW/2-25,y+hh+7,50,13,'CLOSE',()=>openMenu('map'))}
function camAt(x,y){const w=W*T,h=H*T;return[VW>=w?X0+w/2-VW/2:clamp(x-VW/2,X0,X0+w-VW),VH>=h?Y0+h/2-VH/2:clamp(y-VH/2,Y0-8,Y0+h+8-VH)]}

const safe=(x,y)=>x>px(43)&&y>py(36)&&y<py(50)&&x<px(60)?ROOMS[5]:undefined;
function load(d){S=blank();for(const k in S)S[k]=d?.[k]===true;shuffle()}
return{together,alone,done,tell:tell_,take,tick,arriveAt:()=>fight==='done'?at(47.5,38.5):ARRIVE,pads:PADS,waveOf:()=>wave,get glow(){return glow},
  inside,blocked:blocked_,safe,name:()=>room?room.name:'THE THORN DEPTHS',ground,scene,draw,shade,map,bigMap,cam:camAt,arrive,enter,goal,landmark,load,save:()=>({...(own||S)}),reset:()=>load(null),
  at,hearts:HEARTS,exitAt:EXIT,throne:THRONE,chest:STORE_CHEST,get lit(){return lit},get state(){return S},get fight(){return fight},get room(){return room?.id},spike,SPIKES};
})();
