"use strict";
/* wilds.js: what makes each part of Floor 2 play differently, plus hidden secrets. Load AFTER seals.js and BEFORE depths.js.
   WEST THICKET: swollen pods burst into poison that hurts you AND enemies.   EAST RUINS: cracked slabs give way under anything that stands on them.
   NORTH DEEP WOODS: dark, you only see what is near you or lit. Every attack warning lights itself up, so the dark is never unfair.
   SECRETS: five small finds with no quest, no arrow and no map mark. */
window.Wilds=(function(){
const f2=window.floor2,wx=t=>f2.size.x0+f2.mapX(t)*T+8,wy=t=>f2.mapY(t)*T+8,O='#2b1a22';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r;
const outside=()=>f2.state.on&&P.x>-4500,design=()=>[(((P.x-f2.size.x0)/T)-65)/1.35+48,((P.y/T)-95)/1.35+70];
const say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};
const blank=()=>({secrets:[],toss:0,seen:[]});
let S=blank();

/* ---------- secrets: positions in design tiles ---------- */
const SECRETS=[
  {id:'ring',t:[31.5,52],reward:{moonbloom:3,gpotion:2},xp:300},
  {id:'well',at:f2.well,reward:{},point:true,xp:200},
  {id:'rock',t:[68.5,59],reward:{relic:1,briarsteel:4},xp:300},
  {id:'grave',t:[55,33],reward:{elderbark:4},xp:900},
  {id:'stump',t:[33,20],reward:{relic:1},marks:400,xp:300}];
for(const s of SECRETS){if(s.at){s.x=s.at.x;s.y=s.at.y}else{s.x=Math.round(wx(s.t[0]));s.y=Math.round(wy(s.t[1]))}}
const sec=id=>SECRETS.find(s=>s.id===id),found=id=>S.secrets.includes(id);
/* a clearing, and a gap in the trees up to the nearest trail: the only clue you get */
for(const s of SECRETS){if(s.at)continue;f2.clearing(s.x,s.y,40);let best=null;
  for(const p of f2.paths)for(let i=1;i<p.length;i++)for(let k=0;k<=1;k+=.02){const x=wx(p[i-1][0]+(p[i][0]-p[i-1][0])*k),y=wy(p[i-1][1]+(p[i][1]-p[i-1][1])*k),d=Math.hypot(x-s.x,y-s.y);if(!best||d<best.d)best={x,y,d}}
  const n=Math.ceil(best.d/14);for(let i=0;i<=n;i++)f2.clearing(s.x+(best.x-s.x)*i/n,s.y+(best.y-s.y)*i/n,15)}
f2.solid(sec('grave').x-7,sec('grave').y-8,14,8);f2.solid(sec('stump').x-15,sec('stump').y-12,30,12);
function find(id){const s=sec(id);if(found(id))return;S.secrets.push(id);
  for(const k in s.reward)inv[k]=(inv[k]||0)+s.reward[k];if(s.marks){coins+=s.marks;num(P.x,P.y-42,'+'+s.marks+' MARKS','#ffd45e')}
  Object.entries(s.reward).forEach(([k,n],i)=>num(P.x,P.y+8+i*8,'+'+n+' '+ITEMS[k].name,'#fff3d6'));if(s.point){f2.save().points++;num(P.x,P.y+8,'+1 TRAINING POINT','#fff3d6')}
  sparks(s.x,s.y-10,34,['#ffd45e','#fff','#a8e6ff'],110);sfx.up();gain(s.xp);say('SECRET FOUND '+S.secrets.length+'/'+SECRETS.length);save()}
const tell=(lines,end)=>{P.state='idle';Scenes.play(lines.map(l=>({say:[null,l]})),end)};
const stoneFace=(()=>{const[c,x]=mk(16,20);R(x,O,2,2,12,17);R(x,'#8f8a96',3,3,10,15);R(x,'#c3beba',3,3,10,2);R(x,'#5f5b6b',5,8,6,1);R(x,'#5f5b6b',5,11,6,1);return c})();
let ringT=0;
const TOSS=10,TOSSES=5;
function toss(){if(coins<TOSS){say('YOU NEED '+TOSS+' MARKS','#ffb0a0');return}
  coins-=TOSS;S.toss++;const w=sec('well');sparks(w.x,w.y-10,8,['#6fd6e8','#fff'],50);beep(900,.15,'sine',.05,-500);
  if(S.toss>=TOSSES)find('well');else{say(['A SMALL SPLASH','THE WATER RIPPLES','A FAINT GLOW BELOW','THE GLOW IS BRIGHTER'][S.toss-1],'#a8e6ff');save()}}
/* the secret you can use right now */
function spot(){if(!outside())return null;
  if(!found('well')&&near(sec('well'),26))return{o:sec('well'),s:'TOSS '+TOSS+' MARKS',dy:44,fn:toss};
  const G=sec('grave'),U=sec('stump');
  if(near(G,24))return{o:G,s:'LOOK',dy:34,fn(){P.state='idle';
    if(found('grave')){tell(['The moonbloom has taken root. It glows, very softly.']);return}
    startTalk({name:'WORN STONE',x:G.x,y:G.y,sprite:{down:[stoneFace]}},['No name is left on it. Someone climbed this far, long ago.','It is very dark here.'],{choices:['LEAVE FLOWER','STEP AWAY'],pick:i=>{dialog=null;if(i)return;
      if(!inv.moonbloom){say('YOU HAVE NO MOONBLOOM','#ffb0a0');return}inv.moonbloom--;find('grave');P.hp=P.max}})}};
  if(!found('stump')&&near(U,30))return{o:U,s:'LOOK INSIDE',dy:36,fn(){find('stump');tell(['A pack, wrapped in oilcloth. A note is pinned to it.','It reads: Too heavy to carry up the stairs. If you found it, you looked where others only ran past. Keep it.'])}};
  return null}

/* ---------- pods and slabs: placed by script, the same for everyone ---------- */
let gs=52711;const rnd=()=>(gs=(gs*16807)%2147483647)/2147483647;
const lineDist=(x,y)=>Math.min(...f2.paths.flatMap(p=>p.slice(1).map((b,i)=>segDist(x,y,p[i],b))));
const KEEP=[...f2.chests.filter(c=>c.t),...f2.stones,...f2.sites,...f2.tablets,f2.hermit,f2.scholar,...f2.nodes,...SECRETS,f2.bossAt,f2.door2];
const TRACK=[Side.spots.wreck,Side.spots.fork1,Side.spots.fork2,...Side.spots.cold,f2.hermit];
function scatter(n,box,gap,ok){const out=[];for(let i=0;i<6000&&out.length<n;i++){const u=box[0]+rnd()*(box[2]-box[0]),v=box[1]+rnd()*(box[3]-box[1]),o={x:Math.round(wx(u)),y:Math.round(wy(v))};
  if(blocked(o.x,o.y,15)||f2.safeAt(o.x,o.y)||KEEP.some(k=>dist(k,o)<44)||TRACK.some(k=>dist(k,o)<60)||out.some(k=>dist(k,o)<gap)||!ok(u,v))continue;out.push(o)}return out}
/* the new land has its own dice, so the old pods and slabs stay where they were */
const farRoad=(x,y)=>Math.min(...f2.roads.flatMap(p=>p.slice(1).map((b,i)=>segDist(x,y,p[i],b))));
function more(...a){const was=gs;gs=90121;const l=scatter(...a);gs=was;return l}
const PODS=scatter(24,[3,42,32,92],110,(u,v)=>{const d=lineDist(u,v);return d>1.2&&d<6}).concat(more(22,[-35,42,-2,104],110,(u,v)=>{const d=farRoad(u,v);return d>1.4&&d<7})).map(o=>({...o,s:'idle',t:0}));
const HALLS=[[73,58,87,74],[66,43,75,51],[78,42,87,51],[88,48,94,57],[89,62,94.5,73],[82,77,93.5,87],[72,76,79,81]];
const SLABS=scatter(18,[64,42,95,90],90,(u,v)=>lineDist(u,v)>2.4&&HALLS.some(([a,b,c,d])=>u>a+1&&u<c-1&&v>b+1&&v<d-1)).concat(more(10,[96,39,110,94],90,(u,v)=>farRoad(u,v)>2&&Outland.HALLS.some(([a,b,c,d])=>u>a+1&&u<c-1&&v>b+1&&v<d-1))).map(o=>({...o,s:'whole',t:0}));
const POD_R=34,POD_DMG=26,SLAB_DMG=44;
let pools=[],holes=[],safe=null;
/* hazard damage to an enemy: counts as yours, but must not shake the screen or freeze the game */
function harm(e,dmg){const h=hitstop,s=shake;e.inv=0;hurtBoar(e,dmg,0,0,false);hitstop=h;shake=s}
const live=()=>boars.filter(e=>!e.dead&&!e.prop&&Math.abs(e.x-P.x)<420&&Math.abs(e.y-P.y)<320);
function burst(p){p.s='swell';p.t=.75;Attacks.add({style:'poison',x:p.x,y:p.y,r:POD_R,tell:.75,linger:2.6,dmg:POD_DMG});beep(240,.5,'sine',.05,260)}
function podsUpdate(dt,foes){
  for(const p of PODS){
    if(p.s==='idle'){if(Math.abs(p.x-P.x)>420||Math.abs(p.y-P.y)>320)continue;
      if(near(p,15)||window.Classes?.near(p,13)||P.state==='attack'&&P.swung&&near(p,30)&&angDiff(Math.atan2(p.y-P.y,p.x-P.x),P.aim)<1.2||foes.some(e=>e.aggro&&dist(e,p)<e.r+9))burst(p);continue}
    p.t-=dt;if(p.t>0)continue;
    if(p.s==='swell'){p.s='gone';p.t=22;pools.push({x:p.x,y:p.y,t:2.6,tick:0})}else p.s='idle'}
  pools=pools.filter(q=>{q.t-=dt;if((q.tick-=dt)<=0){q.tick=.6;for(const e of foes)if(!e.dead&&dist(e,q)<POD_R+e.r*.5){harm(e,14);if(!e.dead)Skills.apply(e,'slow',1)}}return q.t>0})}
const onSlab=(o,s,m=0)=>Math.abs(o.x-s.x)<15+m&&Math.abs(o.y-s.y)<11+m;
function slabsUpdate(dt,foes){
  for(const s of SLABS){
    if(s.s==='whole'){if(Math.abs(s.x-P.x)<420&&Math.abs(s.y-P.y)<320&&(onSlab(P,s)||foes.some(e=>e.aggro&&onSlab(e,s)))){s.s='crack';s.t=.8;beep(140,.5,'square',.05,-60);dust(s.x,s.y,6,'#c3beba')}continue}
    s.t-=dt;if(s.t>0)continue;
    if(s.s==='crack'){s.s='hole';s.t=9;shake=Math.max(shake,near(s,160)?4:0);dust(s.x,s.y,22,'#9b96a0');beep(70,.4,'square',.07,-30);
      const inside=foes.filter(e=>onSlab(e,s,2)),you=onSlab(P,s,1)&&P.state!=='dodge';
      if(you&&P.inv<=0){hurtPlayer(trap(SLAB_DMG),s.x,s.y);P.kx=P.ky=0}if((you||onSlab(P,s,6))&&safe){P.x=safe.x;P.y=safe.y}
      for(const e of inside){harm(e,30);if(!e.dead)Skills.apply(e,'stun',1.2)}
      for(const e of foes)if(!e.dead&&onSlab(e,s,e.r+1))shove(e,s);      // nobody may be left overlapping the hole, or they could not move
      holes=SLABS.filter(o=>o.s==='hole')}
    else{s.s='whole';holes=SLABS.filter(o=>o.s==='hole')}}
  if(!P.dead&&P.state!=='dodge'&&!SLABS.some(s=>onSlab(P,s,7)))safe={x:P.x,y:P.y}}
/* put something back on solid ground beside a hole */
function shove(e,s){const a0=Math.atan2(e.y-s.y,e.x-s.x);for(let r=20;r<60;r+=8)for(let i=0;i<12;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*TAU/12,x=s.x+Math.cos(a)*(r+8),y=s.y+Math.sin(a)*r;
  if(!onSlab({x,y},s,e.r)&&!base.blocked(x,y,e.r)){e.x=x;e.y=y;return}}}

/* ---------- darkness: shared with depths.js ---------- */
const LIGHTS=new Map();let shadeC=null,shadeX=null,dark=0;
/* one light = a few flat rings, so the edge stays pixel-like. Made once per size */
function light(r){r=Math.round(r/4)*4;let c=LIGHTS.get(r);if(c)return c;let x;[c,x]=mk(r*2+2,r*2+2);
  for(const[k,a]of[[1,.28],[.86,.35],[.72,.5],[.58,1]]){x.globalAlpha=a;disc(x,'#000',r,r,Math.round(r*k))}LIGHTS.set(r,c);return c}
function darken(cx,cy,alpha,col,lights){
  const w=Math.ceil((VW+2)/64)*64,h=Math.ceil((VH+2)/64)*64;if(!shadeC||shadeC.width<w||shadeC.height<h)[shadeC,shadeX]=mk(Math.max(w,shadeC?.width||0),Math.max(h,shadeC?.height||0));
  const x=shadeX;x.globalCompositeOperation='copy';x.fillStyle=col;x.globalAlpha=alpha;x.fillRect(0,0,shadeC.width,shadeC.height);x.globalAlpha=1;x.globalCompositeOperation='destination-out';
  for(const[a,b,r]of lights){if(a+r<cx||a-r>cx+VW||b+r<cy||b-r>cy+VH)continue;const c=light(r);x.drawImage(c,Math.round(a-cx-c.width/2),Math.round(b-cy-c.height/2))}
  g.drawImage(shadeC,0,0,VW+1,VH+1,cx,cy,VW+1,VH+1)}
/* you, anything about to hurt you, and anything that glows */
function fightLights(){const L=[[P.x,P.y-8,104]];for(const m of window.Together?.near?.()||[])if(!m.dead||m.down>0)L.push([m.x,m.y-8,80]);
  for(const e of boars)if(!e.dead&&!e.prop&&(e.aggro||e.casting))L.push([e.x,e.y-8,e.boss2?90:e.elite?60:38]);
  for(const z of Attacks.zones){if(z.t<-.2)continue;if(z.kind==='lane')for(let d=0;d<=z.len;d+=36)L.push([z.x+Math.cos(z.ang)*d,z.y+Math.sin(z.ang)*d,z.w/2+26]);else L.push([z.x,z.y,z.r+18])}
  for(const h of f2.state.hazards)L.push([h.x,h.y,h.r+16]);for(const o of f2.state.shots)L.push([o.x,o.y,20]);L.push(...window.Classes?.lights||[],...window.Mastery?.lights||[],...window.Arts?.lights||[],...window.Styles?.lights||[],...window.Hollows?.lights||[],...window.Feel?.fins||[]);return L}
/* two small eyes for anything awake out there that you cannot see yet */
function eyes(){for(const e of boars){if(e.dead||e.prop||e.aggro||near(e,92))continue;if((time*.7+e.hx*.13)%3<.15)continue;
  const s=e.elite?2:1,c=e.type==='wolf'?'#ffd45e':e.type==='spore'?'#d9a8f0':'#ff8a3a',o=e.face==='r'?4:-4,y=e.y-(e.type==='wolf'?9:12)*s;R(g,c,e.x+o*s-2,y,s,s);R(g,c,e.x+o*s+2,y,s,s)}}
function shade(cx,cy){
  if(window.Depths?.inside()){Depths.shade(cx,cy);return}
  if(!outside()||dark<.02)return;
  const L=fightLights();L.push([f2.bossAt.x,f2.bossAt.y,232],[Side.spots.hollow.x,Side.spots.hollow.y,212],[f2.door2.x,f2.door2.y-10,72]);
  for(const[a,b]of Outland.glow)L.push([wx(a),wy(b)-14,44]);
  for(const o of f2.stones)if(f2.awake(o))L.push([o.x,o.y-24,64]);
  for(const n of f2.nodes)if(n.cd<=0&&(n.type==='moonbloom'||n.type==='glowcap'))L.push([n.x,n.y-5,24]);
  L.push([sec('grave').x,sec('grave').y-6,found('grave')?52:24]);
  darken(cx,cy,.68*dark,'#060a18',L);if(dark>.4)eyes()}

/* ---------- hooks ---------- */
const base={update,interact,blocked};
blocked=function(x,y,r){return base.blocked(x,y,r)||holes.length>0&&holes.some(s=>x+r>s.x-15&&x-r<s.x+15&&y+r*.6>s.y-11&&y-r*.6<s.y+11)};
interact=function(){if(!outside()||dialog||P.dead||f2.state.fade||f2.canDoor())return base.interact();
  const s=spot();if(s&&!f2.busy())return s.fn();base.interact()};
const hint=(id,s)=>{if(S.seen.includes(id)||banner)return;S.seen.push(id);banner={s,t:-1.6,small:true,col:'#a8e6ff'}};
update=function(dt){
  base.update(dt);
  if(!outside()){pools=[];dark=0;safe=null;return}
  const[u,v]=design(),want=clamp((39-v)/5,0,1);dark+=clamp(want-dark,-dt*.8,dt*.8);
  if(dialog||f2.state.fade)return;
  const foes=live();podsUpdate(dt,foes);slabsUpdate(dt,foes);
  if(P.dead)return;
  if(PODS.some(p=>p.s==='idle'&&near(p,64)))hint('pod','PODS BURST. FOES CAN BE LURED IN');
  if(SLABS.some(s=>near(s,64)))hint('slab','CRACKED SLABS WILL NOT HOLD');
  if(dark>.9)hint('dark','DANGER GLOWS IN THE DARK');
  if(!found('ring')&&near(sec('ring'),12)&&(P.state==='idle')){ringT+=dt;if(ringT>2.5){ringT=0;find('ring')}}else ringT=Math.max(0,ringT-dt*2);
  if(!found('rock')&&near(sec('rock'),500)&&!f2.state.enemies.some(e=>e.secret))f2.state.enemies.push(rock())};
function rock(){const s=sec('rock');return{f2:true,prop:'wall',secret:true,x:s.x,y:s.y,hx:s.x,hy:s.y,r:12,hp:40,max:40,inv:0,flash:0,kx:0,ky:0,dead:false,rt:0,state:'idle',aggro:false,
  broke(){dust(s.x,s.y-6,30,'#aeabb2');shake=6;beep(80,.4,'square',.08,-30);f2.state.enemies=f2.state.enemies.filter(e=>!e.secret);boars=f2.state.enemies;find('rock')},
  draw(e){const j=e.flash>0?1:0,x=s.x+j,y=s.y;shadow(x,y,13,4);g.drawImage(ROCK,x-13,y-17);R(g,O,x-2,y-14,1,4);R(g,O,x-1,y-10,1,4);R(g,O,x,y-7,2,1);R(g,O,x-4,y-9,3,1);if((time*2|0)%4===0)R(g,'#bdefff',x-1,y-9,2,2)}}}

/* ---------- drawing ---------- */
function scene(list,seen){
  if(!outside())return;
  for(const s of SLABS){if(!seen(s.x,s.y,30))continue;const j=s.s==='crack'?((time*40|0)%2?1:-1):0,x=s.x-15+j,y=s.y-11;
    if(s.s==='hole'){R(g,'#5a5e52',x-1,y-1,32,24);R(g,'#17121c',x,y,30,22);R(g,'#2f2938',x,y,30,4);R(g,'#2f2938',x,y+4,3,6);R(g,'#2f2938',x+25,y+4,5,3);continue}
    R(g,'#4d5047',x-1,y-1,32,24);R(g,s.s==='crack'?'#a8957f':'#9a9c90',x,y,30,22);R(g,'#b9bbae',x,y,30,1);
    for(const[a,b,w,h]of[[4,3,1,5],[5,8,4,1],[9,8,1,6],[10,13,6,1],[16,6,1,8],[17,6,5,1],[22,2,1,5],[15,14,1,6],[22,14,4,1],[21,10,1,5]])R(g,s.s==='crack'?'#2b1a22':'#5a5e52',x+a,y+b,w,h)}
  for(const p of PODS)if(p.s!=='gone'&&seen(p.x,p.y,30))list.push({y:p.y,d(){const k=p.s==='swell'?1-p.t/.75:.12*Math.sin(time*2+p.x),r=5+k*4;shadow(p.x,p.y,9,3);
    R(g,O,p.x-8,p.y-4,6,4);R(g,'#4f6b3a',p.x-7,p.y-3,5,2);R(g,O,p.x+3,p.y-4,6,4);R(g,'#4f6b3a',p.x+3,p.y-3,5,2);disc(g,O,p.x,p.y-7,Math.round(r+1),Math.round(r+1));disc(g,p.s==='swell'&&(time*14|0)%2?'#f0c8ff':'#9a4ab8',p.x,p.y-7,Math.round(r),Math.round(r));
    R(g,'#d9a8f0',p.x-3,p.y-10,2,2);R(g,'#8fdc5a',p.x+1,p.y-8,2,2);R(g,'#8fdc5a',p.x-2,p.y-5,2,1)}});
  const G=sec('grave'),U=sec('stump'),W=sec('ring');
  if(seen(W.x,W.y,40)){const k=ringT/2.5;if(k>0||found('ring')){g.globalAlpha=found('ring')?.14:.12+k*.4;disc(g,'#6fd6c8',W.x,W.y,20,13);g.globalAlpha=1}
    for(let i=0;i<9;i++){const a=i*TAU/9,x=Math.round(W.x+Math.cos(a)*21),y=Math.round(W.y+Math.sin(a)*14);list.push({y,d(){R(g,O,x-1,y-4,3,5);R(g,'#f6e3b4',x,y-3,1,3);R(g,O,x-3,y-7,7,4);R(g,k>i/9||found('ring')?'#8ff0e0':'#c9785f',x-2,y-6,5,2)}})}}
  if(seen(G.x,G.y,40))list.push({y:G.y,d(){shadow(G.x,G.y,9,3);R(g,O,G.x-7,G.y-17,15,18);R(g,'#77727f',G.x-6,G.y-16,13,16);R(g,'#9b96a0',G.x-6,G.y-16,13,2);R(g,'#565160',G.x-3,G.y-11,7,1);R(g,'#565160',G.x-3,G.y-8,5,1);R(g,'#4f7a42',G.x-6,G.y-3,4,3);
    if(found('grave'))icon('moonbloom',G.x+11,G.y-4)}});
  if(seen(U.x,U.y,50))list.push({y:U.y,d(){const x=U.x,y=U.y;shadow(x,y,18,5);disc(g,O,x,y-10,17,10);R(g,O,x-17,y-26,35,17);R(g,'#6b4a35',x-16,y-25,33,18);disc(g,'#6b4a35',x,y-10,16,9);R(g,'#8f6a4a',x-14,y-24,4,20);R(g,'#543828',x+9,y-24,5,20);disc(g,O,x,y-26,17,6);disc(g,'#c9a27a',x,y-26,16,5);disc(g,'#8a6a52',x,y-26,10,3);
    disc(g,O,x,y-10,6,7);if(!found('stump')){R(g,'#b5503c',x-3,y-9,6,5);R(g,'#ffd45e',x-1,y-8,2,2)}R(g,'#6f9048',x-16,y-14,5,3)}})}
function draw(){if(dialog||P.dead)return;const s=spot();if(s&&!f2.busy()&&!f2.canDoor())prompt_('['+K('interact')+'] '+s.s,s.o.x,s.o.y-s.dy)}

function load(d){S=blank();pools=[];holes=[];ringT=0;for(const p of PODS){p.s='idle';p.t=0}for(const s of SLABS){s.s='whole';s.t=0}
  if(Array.isArray(d?.secrets))S.secrets=SECRETS.map(s=>s.id).filter(id=>d.secrets.includes(id));if(Array.isArray(d?.seen))S.seen=d.seen.filter(s=>typeof s==='string');S.toss=clamp(d?.toss|0,0,TOSSES-1)}
return{scene,draw,shade,darken,fightLights,load,save:()=>JSON.parse(JSON.stringify(S)),reset:()=>load(null),secrets:SECRETS,pods:PODS,slabs:SLABS,get dark(){return dark},get state(){return S}};
})();
