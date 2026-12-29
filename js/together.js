"use strict";
/* together.js: the choice between solo and friends on the title screen, and the connection for up to four players. Load AFTER creator.js, BEFORE party.js and save.js.
   Playing together happens in index.html#together, with the player's own character and the same save as solo.
   What the players do with each other (helping up, pointing, Grimtusk, the Thorn Depths) is in party.js. */
/*
   HOW IT WORKS. One player hosts, and every friend has a line to the host only. The host passes on what the friends tell each other.
   The host's game runs the foes. The friends' games show those foes (puppets) and report their own hits.
   Everybody works out their own damage taken, armor, loot, XP and quests, so nobody has to race for anything.
   CONNECTION. Straight from one browser to the other (WebRTC), set up with one four-letter code or a link.
   Two outside services, both agreed to by the user: PeerJS's free public server, where the games find each other, and Google's public STUN server,
   which tells each browser its own internet address. Neither of them sees anything of the game. */
window.Together=(function(){
/* a link that only changes the end of the address does not load the page again by itself */
addEventListener('hashchange',()=>{if(/^#together/.test(location.hash))location.reload()});
if(!/^#together(=[A-Za-z]{4})?$/.test(location.hash)){
  /* on the title screen, so that nobody has to know a key. It goes away once the game starts. Not in the other test links */
  const open=()=>{location.hash='#together'};let asking=false;
  if(!window.Dual?.trial){asking=true;const row=document.createElement('div');row.style.cssText='position:fixed;left:50%;top:calc(50% + 80px);transform:translateX(-50%);display:flex;gap:14px;flex-wrap:wrap;justify-content:center;width:min(520px,94vw);z-index:9';
    for(const[t,fn]of[['Play solo',()=>begin()],['Play with friends',open]]){const b=document.createElement('button');b.textContent=t;b.onclick=fn;
      b.style.cssText='min-width:200px;padding:12px 22px;border:3px solid #2b1a22;background:#ffd45e;color:#2b1a22;font:700 18px system-ui,sans-serif;cursor:pointer';row.appendChild(b)}
    document.body.appendChild(row);const t=setInterval(()=>{if(started){row.remove();clearInterval(t)}},100)}
  return{on:false,open,get asking(){return asking&&!started}}}
/* TUNING. SHARE: how close you must be to a kill to get your own loot and XP. FULL: players in one game */
const SHARE=340,SEND=1/20,O='#2b1a22',TEAL='#7fe8dc',VERSION=9,FULL=4;
/* what a hit may change on a foe, and what else the friends need to see of it */
const FIELDS=['steel','grit','calm','go'],SEE=['casting','phase','grp','dur','pounce','anim','ang'];
const COL={swordsman:'#dfe6f2',archer:'#a5e27a',mage:'#c9a0ff',healer:'#ffd45e'},TINT=['#7fe8dc','#ffb45e','#c9a0ff','#a5e27a'];      // one color per player
/* links: the lines. A friend has one, the host has one for each friend: {id, pc, ch, fast, talk, key, ok, away, until, quiet, art}.
   mates: the other players, by number. The host is always 0 */
let role=null,links=[],mates=new Map(),me=0,playing=false,room='',place='town',flying=[],hits=new Map(),told=new WeakSet(),owed=0,last=performance.now(),lastSend=0,stepped=false,seq=0,nextId=1000,retry=0;
const PATIENCE=60,SILENT=10;                                               // seconds: how long it tries to get back, and how long without a word counts as cut off
const open_line=l=>l.ok&&!l.away&&l.ch?.readyState==='open';
const linked=()=>mates.size>0&&links.some(open_line),host=()=>role==='host'&&linked(),guest=()=>role==='guest'&&linked(),master=()=>role!=='guest';
const fin=(v,d=0)=>Number.isFinite(v)?v:d,say=(s,col=TEAL)=>banner={s,t:-1.2,small:true,col};
const write=(l,o)=>{if(l.ch?.readyState==='open')try{l.ch.send(typeof o==='string'?o:JSON.stringify(o))}catch(e){}};
/* the host sends to everybody. A friend sends to the host, who passes it on */
const send=o=>{const s=JSON.stringify(o);for(const l of links)if(open_line(l))write(l,s)};
const sendTo=(id,o)=>{if(role==='host'){const l=links.find(l=>l.id===id);if(l&&open_line(l))write(l,o)}else send({...o,to:id})};
const byId=id=>boars.find(b=>b.tid===id),shared=b=>b.tid!==undefined;
const here=m=>!m.away&&m.place===place,near=()=>[...mates.values()].filter(here),who=id=>id===me?P:mates.get(id),everyone=()=>[P,...near()],nameOf=m=>m.name||(mates.size>1?'PLAYER '+(m.id+1):'FRIEND'),tint=id=>TINT[id]||TEAL;
const base={update,updateBoar,hurtBoar,hurtPlayer,spawnWorld,respawn,drawHUD,useVault,gain};
/* party.js adds to these: what to do with a message, and what goes along with the position */
const on={},extra=[];

/* ---------- the foes of Floor 1. The rare beast stays out of it. Cinderhorn is always there for a group, also when somebody has beaten it before ---------- */
const only=()=>{boars=boars.filter(b=>!b.rare);if(!boars.some(b=>b.lord))boars.push(newLord());let i=0;for(const b of boars)if(!b.prop)b.tid=b.boss?900:b.lord?901:i++};
const inVaultAt=p=>p.x>1500&&p.x<2900&&p.y<500;
spawnWorld=function(){base.spawnWorld();only()};
/* waking up in town must not bring every foe back for the others */
respawn=function(){const keep=boars;base.respawn();if(linked())boars=keep;window.Skills?.swap&&(P.hp=P.max)};
const closed=()=>{menu=null;say('ONLY WHEN YOU PLAY SOLO, FOR NOW','#ffb0a0')};
useVault=function(){if(nearStairs()&&!warp){closed();return true}return base.useVault()};
Classes.goUp=closed;
/* four players meet more foes than two, so each of those is worth a little less. A new character who comes along to the Thorn Depths learns from it, but does not jump many levels at once */
gain=function(x){return base.gain(place==='deep'?Math.max(1,Math.round(x*Math.min(1,P.lv/8)*(mates.size>2?.65:mates.size>1?.8:1))):x)};

/* ---------- foes and their target ---------- */
const reach=(p,b)=>p&&!p.dead&&(b.f2?!floor2.safeAt(p.x,p.y):b.lord?inVaultAt(p):b.boss?inHollow(p.x,p.y):fields(p.x,p.y));
/* the nearest player, but a foe does not change its mind for a few steps, and never in the middle of an attack. Gives a friend, or null for this player */
function target(b){
  const l=near().filter(m=>reach(m,b));if(!l.length)return null;const mine=reach(P,b),all=mine?[null,...l]:l,old=b.at_===undefined?undefined:all.find(m=>(m?m.id:me)===b.at_);
  if(old!==undefined&&['windup','charge','tell','lunge','tellCharge','tellCleave'].includes(b.state))return old;
  const far=m=>Math.hypot((m||P).x-b.x,(m||P).y-b.y)*(m===old?1:1.3);return all.reduce((a,m)=>far(m)<far(a)?m:a)}
/* every foe on every floor goes through here. fn is the foe's own code */
function act(b,dt,fn){
  stepped=true;
  if(role==='guest'&&playing&&shared(b)&&(linked()||place==='deep')){b.inv=Math.max(0,b.inv-dt);b.flash=Math.max(0,b.flash-dt);return}
  if(!host())return fn(b,dt);
  if(b.f2&&!shared(b))b.tid=nextId++;if(!shared(b))return fn(b,dt);
  if(b.boss&&!b.dead&&b.state==='idle'&&b.hp>=b.max){b.grp=1+.75*near().length;b.hp=b.max=Math.round(tough(b.raw,1)*b.grp)}      // more players, more health
  if(b.lord)lordTime(b,dt);
  const m=target(b),mine=P,F=floor2.state,a=shots,n=a.length,c=F.shots,k=c.length,was=b.state,z=hazards,zn=z.length;b.at_=m?m.id:me;
  if(m)P=m;
  try{fn(b,dt)}finally{P=mine}
  if(shots===a)for(const o of a.slice(n))send({k:'shot',o});if(F.shots===c)for(const o of c.slice(k))send({k:'shot',deep:1,o});
  if(hazards===z)for(const o of z.slice(zn))send({k:'ember',o});
  if(b.lord&&!b.dead&&reach(m||mine,b))burn(b,m||mine,was);
  if(b.boss&&!b.dead&&b.aggro)splash(b,m||mine,was)}
/* Cinderhorn: more health with more players, whole again when nobody is left standing in there, and back again a while after a win */
function lordTime(b,dt){const n=everyone().filter(p=>inVaultAt(p)&&!p.dead).length;
  if(n){b.off=0;if(!b.dead&&b.hp>=b.max&&b.state==='intro'){b.grp=1+.75*near().length;b.hp=b.max=Math.round(tough(b.raw,1)*b.grp)}return}
  b.off=(b.off||0)+dt;if(b.off>(b.dead?30:4)&&(b.dead||b.hp<b.max||b.phase>1)){Attacks.cancel(b);b.queue=null;b.casting=null;Object.assign(b,newLord(),{off:0,dead:false});hazards=[]}}
/* its own code only knows one player, like Grimtusk's */
function burn(b,aim,was){const C=CFG.lord,hard=b.phase===2?C.p2.dmg:1,done=was!==b.state;
  for(const p of everyone()){if(p===aim||p.dead||p.inv>0||!inVaultAt(p))continue;const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy);let v=0;
    if(done&&was==='tellCleave'){if(d<C.cleave.r+p.r&&(d<14||angDiff(Math.atan2(dy,dx),b.ang)<=C.cleave.half))v=C.cleave.dmg}
    else if(done&&was==='tellSlam'){if(d<C.slam.r+p.r)v=C.slam.dmg}
    else if(done&&was==='tellRing'){if(d>C.slam.r-p.r&&d<C.ring.r+p.r)v=C.ring.dmg}
    else if(b.state==='charge'){if(d<b.r+p.r+3)v=C.charge.dmg}
    else if(!['intro','roar'].includes(b.state)&&d<b.r+p.r-4)v=C.contact;
    if(v)strike(p,Math.round(v*hard),b.x,b.y)}}
/* Grimtusk's own code only knows one player. This lets his blows reach the others too */
function splash(b,aim,was){for(const p of everyone()){if(p===aim||p.dead||p.inv>0)continue;const d=Math.hypot(p.x-b.x,p.y-b.y),C=CFG.boss;let v=0;
  if(was==='tellSlam'&&b.state==='recover'){if(d<C.slam.radius+p.r)v=C.slam.dmg}else if(b.state==='charge'){if(d<b.r+p.r+3)v=C.charge.dmg}else if(d<b.r+p.r-4)v=C.contact;
  if(v)strike(p,v,b.x,b.y)}}
const strike=(p,v,x,y)=>{if(p===P)return hurtPlayer(v,x,y);if(p.inv>0||p.dead)return;p.inv=.5;sendTo(p.id,{k:'hurt',d:v,x,y})};
updateBoar=function(b,dt){act(b,dt,base.updateBoar)};
/* a foe strikes a friend: their own game decides about rolling, armor and shields */
hurtPlayer=function(dmg,x,y){if(P.id!==undefined)return strikeMate(P,dmg,x,y);const was=P.dead;base.hurtPlayer(dmg,x,y);if(P.dead&&!was)api.felled?.()};
function strikeMate(m,v,x,y){if(m.inv>0||m.dead)return;m.inv=.5;sendTo(m.id,{k:'hurt',d:v,x,y})}
/* warnings on the ground go to every game, and each of them checks its own player */
const add=Attacks.add,cancel=Attacks.cancel;let blow=null,stopped=false;
Attacks.tap=z=>{if(host()&&z.owner&&shared(z.owner)){const{owner,...o}=z;send({k:'zone',id:owner.tid,o})}};
Attacks.cancel=function(b){cancel(b);if(b===blow)stopped=true;if(host()&&shared(b))send({k:'cancel',id:b.tid})};
/* burning and bleeding are counted once, by the host */
const tick=Skills.tick;Skills.tick=(b,dt)=>guest()&&shared(b)?dt:tick(b,dt);

/* ---------- hits ---------- */
/* foes have the health of the host's level. This makes a blow take the same share of it as in the player's own solo game */
const alone_=b=>b.raw?tough(b.raw,1):b.f2&&floor2.E[b.type]?tough(floor2.E[b.type].hp,2):b.max,scale=b=>b.prop?1:b.max/(b.grp||1)/alone_(b);
hurtBoar=function(b,...a){
  if(!linked()||!shared(b))return base.hurtBoar(b,...a);
  const was=b.hp,wasDead=b.dead,s=b.state,t=b.t;
  if(host()){base.hurtBoar(b,...a);note_(b,was-b.hp);if(b.dead&&!wasDead)send({k:'kill',id:b.tid,q:seq});return}
  if(b.dead)return;
  /* a friend's game must not let a foe die by itself: lend it health for the length of the blow */
  const LEND=1e6;b.hp=was+LEND;blow=b;stopped=false;try{base.hurtBoar(b,...a)}finally{blow=null}
  const d=(was+LEND-b.hp)*scale(b);b.hp=Math.max(1,was-d);
  const h=note_(b,d);if(h){h.kx=b.kx;h.ky=b.ky;if(stopped)h.x=1;if(b.state!==s||b.t!==t){h.st=b.state;h.t=b.t}h.f=FIELDS.map(k=>b[k]??null)}};
function note_(b,d){if(!(d>0))return null;let h=hits.get(b);if(!h)hits.set(b,h={d:0});h.d+=d;return h}
const pack=fx=>{const o={};for(const k in fx||{})o[k]=[+fx[k].t.toFixed(2),fx[k].max,+(fx[k].tick??.5).toFixed(2)];return Object.keys(o).length?o:null};
const unpack=o=>{if(!o||typeof o!=='object')return undefined;const f={};for(const k of['bleed','burn','slow','stun'])if(Array.isArray(o[k]))f[k]={t:clamp(fin(o[k][0]),0,20),max:Math.max(.1,fin(o[k][1],1)),tick:fin(o[k][2],.5)};return Object.keys(f).length?f:undefined};
/* sent at the end of the step, so that a status given right after the blow goes along */
function flush(){for(const[b,h]of hits)send({k:'hit',id:b.tid,...h,fx:guest()?pack(b.fx):null});hits.clear()}
function struck(m){const b=byId(m.id);if(!b||b.dead)return;const d=clamp(fin(m.d),0,1e5),col=tint(m.i);
  num(b.x,b.y-(b.boss?36:18),''+Math.round(d),col);sparks(b.x,b.y-7,7,['#fff',col],80);b.flash=.12;
  if(!host())return;
  b.hp-=d;if(b.prop){if(b.hp<=0){b.dead=true;b.broke?.()}return}
  b.aggro=true;b.back=false;b.mad=6;b.kx=clamp(fin(m.kx),-400,400);b.ky=clamp(fin(m.ky),-400,400);
  if(!b.boss&&typeof m.st==='string'&&['stagger','rest','chase','windup','wander'].includes(m.st)){b.state=m.st;b.t=clamp(fin(m.t),0,3);if(m.x){b.chain=0;Attacks.cancel(b)}}
  if(Array.isArray(m.f))FIELDS.forEach((k,i)=>{if(m.f[i]!==null)b[k]=m.f[i]});
  const f=unpack(m.fx);if(f)b.fx=f;
  if(b.hp<=0){fell(b);send({k:'kill',id:b.tid,q:seq})}}
/* somebody else finished it: your own loot, XP and quest count, if you were near. Also while you lie on the ground and wait for help */
function fell(b){if(b.dead)return;b.hp=0;delete b.fx;cancel(b);
  if(b.state==='gone'){b.dead=true;return}                                 // sent away by watch.js, not killed
  if(b.prop){b.dead=true;return}
  const got=(!P.dead||api.down)&&Math.hypot(P.x-b.x,P.y-b.y)<SHARE*(b.boss||b.lord?1.6:1);
  if(b.lord){if(got&&inVaultAt(P))lordWon(b);else{b.dead=true;shatter(b.x,b.y-18);sfx.die()}return}
  if(b.f2){if(got)floor2.slain(b);else{b.dead=true;b.rt=45;shatter(b.x,b.y-9);sfx.die()}return}
  if(b.boss){if(got)bossWon(b);else{b.dead=true;b.rt=bossRt=CFG.boss.respawn;shatter(b.x,b.y-14);sfx.die()}return}
  b.dead=true;b.rt=b.spit?CFG.spitter.respawn:CFG.boar.respawn;shatter(b.x,b.y-7);sfx.die();if(!got)return;
  if(b.spit){dropSpitterLoot(b.x,b.y);bountyKill('spit');gain(CFG.spitter.xp)}else{kills++;dropLoot(b.x,b.y);questKill();bountyKill('boar');gain(CFG.boar.xp)}}

/* ---------- what is sent all the time ---------- */
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
/* foes far from everybody go along only twice a second, or four players would need a fast connection */
function foes(all){const pl=everyone();return boars.filter(b=>shared(b)&&!(b.prop&&b.f2)&&(all||b.dead!==b.said||pl.some(p=>Math.abs(p.x-b.x)<430&&Math.abs(p.y-b.y)<330))).map(b=>{b.said=b.dead;
  return[b.tid,r1(b.x),r1(b.y),Math.round(b.hp),b.max,b.state,r2(b.t),b.face,b.dead?1:0,r1(b.rt||0),b.aggro?1:0,r2(b.cx||0),r2(b.cy||0),0,pack(b.fx),FIELDS.map(k=>b[k]??null),b.f2?b.type:0,SEE.map(k=>typeof b[k]==='number'?r2(b[k]):b[k]??null),b.f2?[Math.round(b.hx),Math.round(b.hy)]:0]})}
const pics=()=>{const now=Look.art(),o={};for(const d in now)o[d]=[0,1,3].map(i=>now[d][i].toDataURL());return o};
function beat(){
  const now=Look.art(),all=++seq%10===0;
  const m={k:'me',nm:Creator.name,q:seq,pl:place,x:r1(P.x),y:r1(P.y),dir:P.dir,s:P.state,t:r2(P.t),a:r2(P.aim),n:P.step,an:r1(P.anim||0),hp:Math.round(P.hp),max:P.max,dead:P.dead?1:0,inv:r2(P.inv),lv:P.lv,c:Classes.id,busy:menu||dialog?1:0};
  for(const f of extra)f(m);if(host()){m.foes=foes(all);m.all=all?1:0}const s=JSON.stringify(m);
  for(const l of links){if(!open_line(l))continue;const line=l.fast?.readyState==='open'?l.fast:l.ch;
    if(l.art!==now){l.art=now;write(l,{k:'art',o:pics()})}
    if(line.bufferedAmount<24000)try{line.send(s)}catch(e){}}}      // a slow connection: skip one instead of piling them up, or everything arrives late and in one burst
function meet(m,id){
  let a=mates.get(id);
  if(!a){a={...newPlayer(),id,seen:0,x:fin(m.x),y:fin(m.y),name:Creator.clean(m.nm)};mates.set(id,a);say(a.name?a.name+' IS HERE':mates.size>1?'PLAYER '+(id+1)+' IS HERE':'YOUR FRIEND IS HERE',tint(id));sfx.up();api.joined?.(a)}
  if(m.q<=a.seen)return false;a.name=Creator.clean(m.nm);a.seen=fin(m.q);a.heard=performance.now();a.away=false;
  a.tx=fin(m.x);a.ty=fin(m.y);const pl=m.pl==='deep'?'deep':'town';if(a.place!==pl||Math.hypot(a.tx-a.x,a.ty-a.y)>70){a.place=pl;a.x=a.tx;a.y=a.ty}
  if(['up','down','left','right'].includes(m.dir))a.dir=m.dir;
  if(a.state!==m.s||a.step!==m.n||m.t<a.t)a.t=fin(m.t);
  a.state=String(m.s);a.step=clamp(fin(m.n)|0,0,3);a.aim=fin(m.a);a.anim=fin(m.an);a.max=Math.max(1,fin(m.max,100));a.hp=clamp(fin(m.hp),0,a.max);a.inv=Math.max(a.inv>.3?a.inv:0,fin(m.inv));a.lv=clamp(fin(m.lv,1)|0,1,99);a.cls=COL[m.c]?m.c:'swordsman';a.busy=!!m.busy;
  const dead=!!m.dead;if(dead&&!a.dead){shatter(a.x,a.y-9);if(here(a))say(nameOf(a)+(m.f>0?' IS DOWN. HELP THEM UP!':' FELL'),'#ffb0a0')}a.dead=dead;api.news?.(a,m);return true}
function puppet(q,n){let b=byId(q[0]);
  if(!b){if(place!=='deep'||!floor2.E[q[16]]||q[8])return;const F=floor2.state;b=floor2.make(q[16],fin(q[1]),fin(q[2]));Object.assign(b,{depth:true,tid:q[0]});F.enemies.push(b);boars=F.enemies;sparks(b.x,b.y-8,14,['#ff5747','#8cc152'],80)}
  if(n<=b.kq)return;                                                       // kq: it was killed after this was written
  const was=b.state;b.tx=fin(q[1],b.x);b.ty=fin(q[2],b.y);b.max=Math.max(1,fin(q[4],1));b.hp=clamp(fin(q[3]),0,b.max);b.state=String(q[5]);b.t=fin(q[6]);b.face=q[7]==='l'?'l':'r';
  const dead=!!q[8];if(dead&&!b.dead)fell(b);if(b.dead&&!dead){b.x=b.tx;b.y=b.ty;b.kx=b.ky=0;sparks(b.x,b.y-7,20,['#bdf6ff','#fff'])}b.dead=dead;b.rt=fin(q[9]);
  if(b.lord&&fin(q[17]?.[1])===2&&b.phase===1&&!dead){hazards=[];if(inVaultAt(P)){shake=8;say('CINDERHORN IGNITES','#ff7a3a')}}
  if(b.boss){bossRt=dead?b.rt:0;if(was==='tellSlam'&&b.state==='recover'){slamFx={x:b.x,y:b.y,t:0};shake=7;beep(70,.4,'square',.08,-30)}}
  b.aggro=!!q[10];b.cx=fin(q[11]);b.cy=fin(q[12]);const f=unpack(q[14]);if(f)b.fx=f;else delete b.fx;FIELDS.forEach((k,i)=>{b[k]=q[15]?.[i]??undefined});SEE.forEach((k,i)=>{b[k]=q[17]?.[i]??undefined});if(b.anim===undefined)b.anim=0;if(q[18]){b.hx=fin(q[18][0]);b.hy=fin(q[18][1])}}
/* what a friend says to all is passed on by the host, with their number on it */
const PASS=['me','art','arrow','hit','ping','help'];
function hear(l,raw){let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||typeof m!=='object')return;
  l.quiet=0;
  if(m.k==='hello')return greet(l,m);
  if(!l.ok)return;
  if(role==='host'){m.i=l.id;if(m.k==='bye')return forget(l);
    if(PASS.includes(m.k)){const s=JSON.stringify(m.k==='hit'?{k:'hit',id:m.id,d:m.d,i:m.i}:m);for(const o of links)if(o!==l&&open_line(o)&&(m.to===undefined||m.to===o.id)){const fast=m.k==='me'&&o.fast?.readyState==='open';if(fast){if(o.fast.bufferedAmount<24000)try{o.fast.send(s)}catch(e){}}else write(o,s)}
      if(m.to!==undefined&&m.to!==me)return}}
  else{if(m.k==='bye')return left('THE HOST LEFT');m.i=clamp(fin(m.i)|0,0,FULL-1);if(m.i===me)return;
    if(m.k==='gone'){const a=mates.get(m.i);if(a){mates.delete(m.i);say(nameOf(a)+' LEFT','#ffb0a0')}return}}
  const id=m.i;
  if(m.k==='me'){if(meet(m,id)&&id===0&&role==='guest'&&Array.isArray(m.foes)&&m.pl===place){for(const q of m.foes)puppet(q,m.q);
      if(m.all&&place==='deep'){const set=new Set(m.foes.map(q=>q[0])),F=floor2.state;if(F.enemies.some(e=>e.tid>=1000&&!set.has(e.tid)))boars=F.enemies=F.enemies.filter(e=>!(e.tid>=1000)||set.has(e.tid))}}
    pump();return}
  const from=role==='guest'&&id===0;
  if(m.k==='art'){const o={};for(const d of['up','down','left','right'])o[d]=(m.o?.[d]||[]).slice(0,3).map(u=>{const im=new Image();if(String(u).startsWith('data:image/png;base64,'))im.src=u;return im});pictures.set(id,o);if(role==='host')rawArt.set(id,m.o)}
  else if(m.k==='hit')struck(m);
  else if(m.k==='kill'&&from){const b=byId(m.id);if(b){b.kq=fin(m.q);fell(b)}}
  else if(m.k==='hurt'&&from)hurtPlayer(clamp(fin(m.d),0,500),fin(m.x),fin(m.y));
  else if(m.k==='shot'&&from){const o=m.o||{},s={x:fin(o.x),y:fin(o.y),vx:fin(o.vx),vy:fin(o.vy),t:fin(o.t)};if(o.dmg)s.dmg=fin(o.dmg);if(o.life)s.life=fin(o.life);if(o.boss)s.boss=true;(m.deep?floor2.state.shots:shots).push(s)}
  else if(m.k==='ember'&&from){const o=m.o||{};hazards.push({x:fin(o.x),y:fin(o.y),t:fin(o.t),tell:clamp(fin(o.tell,1),.3,4),r:clamp(fin(o.r,22),4,80),dmg:clamp(fin(o.dmg),0,200)})}
  else if(m.k==='zone'&&from&&m.o)add({...m.o,owner:byId(m.id)});
  else if(m.k==='cancel'&&from){const b=byId(m.id);if(b)cancel(b)}
  else if(m.k==='arrow'){const o=m.o||{},a=mates.get(id);if(a&&here(a))flying.push({x:fin(o.x),y:fin(o.y),a:fin(o.a),v:clamp(fin(o.v,300),50,600),left:clamp(fin(o.range,120),0,300),orb:!!o.orb,col:/^#[0-9a-f]{3,6}$/i.test(o.col)?o.col:'#fff'})}
  else on[m.k]?.(m,id,from);
  pump()}
const pictures=new Map(),rawArt=new Map();

/* ---------- time. A menu, a talk or a hidden window stops one player's game, but never the foes of the others ---------- */
function world(dt){
  const talk=dialog,hp=P.hp;dialog=null;
  if(place==='deep'){floor2.step(dt);Depths.tick(dt)}
  else{for(const b of boars){const d=Skills.tick(b,dt);if(d!==null)updateBoar(b,d)}updateShots(dt);updateHazards(dt);Attacks.update(dt);Watch.tick(dt)}
  if(talk&&(talk.scene||P.hp>=hp))dialog=talk;else if(P.hp<hp&&menu)menu=null}
function pump(){
  const now=performance.now(),dt=Math.min(1.2,(now-last)/1000);last=now;if(!playing)return;
  for(const l of[...links]){
    if(!l.ok){if((l.age=(l.age||0)+dt)>30&&role==='host')toss(l);continue}
    /* a friend who stays away: the host's own line to the meeting server may be dead without a word, and then nobody can find the code. Stand there again */
    if(l.away&&role==='host'&&now<l.until&&now>l.redo&&!retry&&links.every(o=>o.ok)){l.redo=now+9000;again()}
    if(l.away){if(now>l.until){if(role==='host')forget(l);else return left('CONNECTION LOST','The connection to the host was lost and did not come back. You can host or join again.')}}
    else if((l.quiet+=dt)>SILENT)dropped(l)}
  for(const m of mates.values())if(!m.away&&now-m.heard>4000)m.away=true;
  if(role==='host'&&!ws&&!retry)again(4000);
  api.pump?.(dt);
  if(!linked())return;
  owed=Math.min(1.2,owed+dt);
  while(owed>.12){world(1/60);owed-=1/60}
  const k=1-Math.exp(-16*dt);for(const m of mates.values()){m.x+=(m.tx-m.x)*k;m.y+=(m.ty-m.y)*k;m.t+=dt;m.inv=Math.max(0,m.inv-dt)}
  if(guest())for(const b of boars)if(shared(b)&&!b.dead&&b.tx!==undefined){b.x+=(b.tx-b.x)*k;b.y+=(b.ty-b.y)*k}
  flying=flying.filter(o=>{const s=Math.min(o.left,o.v*dt);o.x+=Math.cos(o.a)*s;o.y+=Math.sin(o.a)*s;return(o.left-=s)>0});
  flush();if((now-lastSend)/1000>=SEND){lastSend=now;beat()}}
update=function(dt){
  stepped=false;base.update(dt);if(!floor2.state.on&&(boars.some(b=>b.rare)||!boars.some(b=>b.tid===901)))only();
  api.step?.(dt);
  if(!linked())return;if(stepped)owed=Math.max(-.05,owed-dt);
  for(const o of Classes.arrows)if(!told.has(o)){told.add(o);send({k:'arrow',o:{x:r1(o.x),y:r1(o.y),a:r2(o.a),v:o.v,range:o.range,orb:!!o.orb,col:o.col}})}
  flush()};
(function loop(){pump();requestAnimationFrame(loop)})();setInterval(pump,250);

/* ---------- drawing the friends ---------- */
function blade(x,y,a,col,len){for(let r=6;r<len;r+=2)R(g,O,x+Math.cos(a)*r-1,y+Math.sin(a)*r-1,4,4);for(let r=6;r<len;r+=2)R(g,r<9?'#8c5a32':col,x+Math.cos(a)*r,y+Math.sin(a)*r,2,2)}
function friend(m){
  const x=Math.round(m.x),y=Math.round(m.y),art=pictures.get(m.id);if(m.dead)return;shadow(x,y,6);
  const f=['walk','draw','cast'].includes(m.state)?(m.anim|0)%4:['dodge','skill','dual','leap'].includes(m.state)?1:0,im=art?.[m.dir]?.[[0,1,0,2][f]],col=COL[m.cls],c=CFG.combo[Math.min(m.step,CFG.combo.length-1)];
  const swing=m.state==='attack',flip=m.step===1?-1:1,k=clamp((m.t-c.w)/c.a,0,1),a=swing?m.aim+flip*(-c.arc+2*c.arc*k):m.aim,armed=swing||['draw','cast','loose','skill','sweep','dual'].includes(m.state),behind=Math.sin(a)<-.2,own=tint(m.id);
  if(armed&&behind)blade(x,y-8,a,col,18);
  g.globalAlpha=m.inv>0&&m.state==='hurt'&&(time*14|0)%2?.4:1;
  if(im?.complete&&im.naturalWidth)g.drawImage(im,Math.round(x-im.width/2),y-im.height+2);else{R(g,O,x-6,y-20,12,21);R(g,own,x-5,y-19,10,19)}
  g.globalAlpha=1;if(armed&&!behind)blade(x,y-8,a,col,18);
  if(swing&&m.t>=c.w&&m.t<c.w+c.a+.07){for(let u=Math.max(0,k-.6);u<=k;u+=.03){const q=m.aim+flip*(-c.arc+2*c.arc*u);g.globalAlpha=.2+.6*u;R(g,own,x+Math.cos(q)*c.reach,y-8+Math.sin(q)*c.reach,3,3)}g.globalAlpha=1}
  if(m.busy)ctext('...',x,y-42,own)}
function tag(m){if(m.dead)return;const x=Math.round(m.x),y=Math.round(m.y)-32;ctext(nameOf(m),x,y-3,tint(m.id));R(g,O,x-12,y+5,24,4);R(g,'#6cbf4a',x-11,y+6,Math.ceil(22*m.hp/m.max),2)}
function people(list,seen){if(!mates.size)return;
  for(const m of near())if(seen(m.x,m.y))list.push({y:m.y,d:()=>friend(m)},{y:1e6,d:()=>tag(m)});
  for(const o of flying)list.push({y:o.y,d(){if(o.orb){disc(g,O,o.x,o.y,5);disc(g,o.col,o.x,o.y,4)}else for(let i=0;i<9;i+=2)R(g,i?o.col:'#fff',o.x-Math.cos(o.a)*i,o.y-Math.sin(o.a)*i,2,2)}});
  api.scene?.(list,seen)}
const scene_=Home.scene,deep_=Depths.scene;
Home.scene=function(list,seen){scene_(list,seen);people(list,seen)};
Depths.scene=function(list){deep_(list);people(list,(x,y)=>x>cam.x-90&&x<cam.x+VW+90&&y>cam.y-90&&y<cam.y+VH+90)};
/* an arrow at the edge of the screen for something out of view */
function edge(x,y,col,s){[x,y]=Camera.toScreen(x,y);if(x>0&&x<VW&&y>0&&y<VH)return;const f=hudScale(),e=tw(s)*f/2+4;let X=clamp(x,10,VW-10),Y=clamp(y,10,VH-40);
  /* not over the party list or the map: slide along the edge, out of the corner */
  const[a,b]=hudLeft,[c,d]=hudRight;if(X<a+e&&Y<b+8){if(x<10)Y=b+8;else X=a+e+4}else if(X>VW-c-e&&Y<d+8){if(x>VW-10)Y=d+8;else X=VW-c-e-4}
  X=Math.round(X);tiny(X,Math.round(Y),()=>{disc(g,O,0,0,5);disc(g,col,0,0,4);ctext(s,(clamp(X,e,VW-e)-X)/f,8,col)})}
drawHUD=function(){base.drawHUD();if(!started||menu||dialog)return;
  const lost=links.find(l=>l.away),s=lost&&Math.max(0,Math.ceil((lost.until-performance.now())/1000));
  if(lost)ctext(role==='host'?(links.length>1?'A FRIEND':'YOUR FRIEND')+' LOST THE CONNECTION. WAITING... '+s:'CONNECTION LOST. GETTING BACK... '+s,VW/2,VH-78,'#ffd45e');
  else if(!linked())ctext(role==='host'?'NOBODY ELSE IS HERE. YOUR CODE: '+room:'NOT CONNECTED TO A FRIEND',VW/2,VH-78,'#ffb0a0');
  else if(links.some(l=>l.quiet>1.5))ctext('SLOW CONNECTION...',VW/2,VH-78,'#ffd45e');
  if(!linked())return;
  for(const m of near())if(!m.dead||m.down>0)edge(m.x,m.y-8,m.dead?'#ff8a7a':tint(m.id),m.dead?'HELP!':nameOf(m));api.hud?.()};

/* ---------- connecting ---------- */
/* The host waits at the meeting server under a name made of four letters. A friend's game calls that name, the two swap what they need, and then
   talk to each other directly. The host stays there while playing, so that more friends can join and a lost one can come back. Friends leave it at once */
const ICE=[{urls:'stun:stun.l.google.com:19302'}],MEET='wss://0.peerjs.com/peerjs?key=peerjs&version=1.5.5',NAME_='aetherhold-play-',LETTERS='BCDFGHJKLMNPQRSTVWXZ';      // a relay (TURN) needs the user's yes
const HOME_='https://jthephanonxay14.github.io/Aetherhold-play/';           // where the invite link leads when the host plays from a file
const invited=(location.hash.split('=')[1]||'').toUpperCase(),random=(n,from)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>from[v%from.length]).join('');
const TOKEN=random(10,LETTERS);                                            // the same all the time, so the host gets its own code back, and a friend their own number
let box=null,line=null,ws=null,alive=0,late=0;
const el=(tag,css,txt)=>{const e=document.createElement(tag);e.style.cssText=css;if(txt)e.textContent=txt;return e};
const FONT='font:16px/1.45 system-ui,sans-serif;',BTN_='margin:4px 8px 4px 0;padding:9px 16px;border:2px solid #2b1a22;background:#ffd45e;color:#2b1a22;cursor:pointer;'+FONT+'font-weight:600;';
const note2=s=>{if(line)line.textContent=s;if(!playing)panel_(true)};
function panel_(v){if(box)box.style.display=v?'block':'none'}
function button_(txt,fn){const b=el('button',BTN_,txt);b.onclick=fn;return b}
function show(title,...kids){box.replaceChildren(el('div','font-size:20px;font-weight:700;margin-bottom:6px',title),...kids.map(k=>typeof k==='string'?el('div','margin:6px 0',k):k),line);line.textContent='';panel_(true)}
function build(){box=el('div','position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,90vw);max-height:90vh;overflow:auto;box-sizing:border-box;padding:18px 20px;background:#f6e3b4;border:4px solid #2b1a22;color:#4a2c20;z-index:9;'+FONT);line=el('div','margin-top:6px;color:#a03020;min-height:1.4em');
  for(const e of['keydown','keyup','mousedown','mouseup','wheel'])box.addEventListener(e,x=>x.stopPropagation());document.body.appendChild(box);
  if(/^[A-Z]{4}$/.test(invited))show('Your friend is waiting','You are joining game '+invited+'. You play your own character, and what you earn is saved.',button_('Join your friend',()=>join(invited)),button_('Back',menu_));else menu_()}
function menu_(){stop();show('Play with friends','Two to four players. You play your own character, and what you earn counts in solo too. Floor 1 with Old Grimtusk, and the Thorn Depths.',button_('Host a game',()=>hostGame()),button_('Join a friend',joinMenu),button_('Play solo',solo))}
/* back to playing alone: the page saves when it goes */
function solo(){stop();SaveSys.persist();location.hash='';location.reload()}
/* the meeting server */
function leave(){clearInterval(alive);clearTimeout(late);clearTimeout(retry);retry=0;const w=ws;ws=null;if(w)try{w.close()}catch(e){}}
function stop(){leave();hang();role=null}
const DOWN='The meeting server does not answer. Check your internet, or try again in a few minutes.';
function visit(name,on){leave();const w=ws=new WebSocket(MEET+'&id='+name+'&token='+TOKEN);let open=false;
  late=setTimeout(()=>{if(w===ws&&!open){leave();on.fail(DOWN)}},12000);
  w.onmessage=e=>{if(w!==ws)return;let m;try{m=JSON.parse(e.data)}catch(x){return}
    if(m.type==='OPEN'){open=true;clearTimeout(late);alive=setInterval(()=>{if(w.readyState===1)w.send('{"type":"HEARTBEAT"}')},5000);on.open()}
    else if(m.type==='ID-TAKEN'){leave();on.taken?.()}else if(m.type==='ERROR'){leave();on.fail(DOWN)}else on.message(m)};
  w.onclose=()=>{if(w===ws){leave();on.fail(DOWN)}}}
/* the server checks the format of PeerJS's own library and hangs up when a field is missing. talk: the name of this connection, chosen by the friend */
const pass=(type,dst,l)=>{const p=l.pc;if(ws?.readyState===1)ws.send(JSON.stringify({type,dst,payload:{sdp:{type:p.localDescription.type,sdp:p.localDescription.sdp},type:'data',connectionId:l.talk,...(type==='OFFER'?{label:'game',reliable:true,serialization:'binary'}:{})}}))};
/* wait until the browser has found its own addresses: then one message each is enough */
const ready=p=>new Promise(ok=>{if(p.iceGatheringState==='complete')return ok();const t=setTimeout(ok,2500);p.onicegatheringstatechange=()=>{if(p.iceGatheringState==='complete'){clearTimeout(t);ok()}}});
const BLOCKED='You found each other, but one of your networks blocks a direct connection.';
const newLink=()=>{const l={id:null,pc:null,ch:null,fast:null,talk:'',key:'',ok:false,away:false,until:0,quiet:0,art:null};links.push(l);return l};
function peer(l){shut(l);const p=l.pc=new RTCPeerConnection({iceServers:ICE});p.onconnectionstatechange=()=>{if(p!==l.pc)return;const s=p.connectionState;if(s!=='failed'&&s!=='closed')return;
  if(l.ok)dropped(l);else{toss(l);if(role==='guest')stop();note2(BLOCKED)}};return p}
function wire(l,c){l.ch=c;const f=l.fast=l.pc.createDataChannel('fast',{negotiated:true,id:9,ordered:false,maxRetransmits:0});f.onmessage=e=>{if(l.fast===f)hear(l,e.data)};
  c.onopen=()=>{l.quiet=0;l.art=null;last=performance.now();if(role==='guest'){leave();write(l,{k:'hello',v:VERSION,key:TOKEN})}};
  c.onmessage=e=>{if(l.ch===c)hear(l,e.data)};c.onclose=()=>{if(l.ch===c&&l.ok)dropped(l)}}
/* the first words. The friend says who they are, the host gives them a number and says where everybody is */
const OLD='You have different versions of the game. Everybody should reload the page.';
function greet(l,m){
  if(m.v!==VERSION){if(role==='host'){write(l,{k:'hello',v:VERSION});setTimeout(()=>toss(l),1500);note2(OLD)}else{stop();note2(OLD)}return}
  if(role==='host'){
    l.key=String(m.key||'').slice(0,20);const old=links.find(o=>o!==l&&o.ok&&o.key===l.key),used=links.filter(o=>o.ok).map(o=>o.id),id=old?old.id:[1,2,3].find(i=>!used.includes(i));
    if(id===undefined||id>=FULL){write(l,{k:'hello',v:VERSION,full:1});setTimeout(()=>toss(l),1500);return}
    if(old)toss(old);const a=mates.get(id);if(a){a.seen=0;if(!old)mates.delete(id)}
    if(!playing)enter();l.id=id;l.ok=true;write(l,{k:'hello',v:VERSION,id,pl:place});for(const[i,o]of rawArt)if(i!==id&&mates.has(i))write(l,{k:'art',i,o});owed=0;beat();return}
  if(m.full){stop();note2('This game is full. Four players is the most.');return}
  const back=l.ok;me=clamp(fin(m.id)|0,1,FULL-1);l.ok=true;l.away=false;owed=0;for(const a of mates.values())a.seen=0;for(const b of boars)delete b.kq;
  if(!playing)enter();if(back)say('CONNECTED AGAIN');if(m.pl!==place)api.travel?.(m.pl);beat()}
function enter(){playing=true;place='town';if(!started)begin();drops=[];shots=[];Attacks.clear();spawnWorld();P.x=START.x+[0,22,-22,44][me];P.y=START.y;snapCam();panel_(false)}
/* shut: close the line but remember the friend. toss: forget the line too. hang: say goodbye to everybody */
function shut(l){const p=l.pc,c=l.ch;l.pc=l.ch=l.fast=null;if(!p)return;if(c?.readyState==='open'){try{c.close()}catch(e){}setTimeout(()=>p.close(),400)}else p.close()}
function toss(l){shut(l);links=links.filter(o=>o!==l)}
function hang(){for(const l of links){if(l.ok)write(l,{k:'bye'});shut(l)}links=[];mates.clear();pictures.clear();rawArt.clear();flying=[];hits.clear();playing=false;me=0;for(const b of boars)delete b.at_}
/* a friend: the host is gone for good */
function left(s,more){if(place==='deep')api.travel?.('town');stop();say(s,'#ffb0a0');menu_();if(more)note2(more)}
/* the host: a friend is gone for good. The game goes on, and the code stays open */
function forget(l){const a=mates.get(l.id);toss(l);if(a){mates.delete(l.id);say((a.name||(mates.size?'PLAYER '+(l.id+1):'YOUR FRIEND'))+' LEFT','#ffb0a0');send({k:'gone',i:l.id})}}
/* a line broke, for example because somebody's wifi was gone for a moment. Nobody is sent away: the game goes on, and they meet again under the same code */
function dropped(l){if(!l.away){l.away=true;l.until=performance.now()+PATIENCE*1000;l.redo=performance.now()+4000;if(role==='guest')hits.clear()}shut(l);const a=mates.get(l.id);if(a)a.away=true;if(role==='guest')again()}
function again(wait=0){clearTimeout(retry);retry=setTimeout(()=>{retry=0;if(role==='host'?playing:links[0]?.away)(role==='host'?open_:call)(room)},wait)}
addEventListener('pagehide',()=>{for(const l of links)if(l.ok)write(l,{k:'bye'})});
const told_=s=>{if(playing){leave();if(role==='guest'&&links[0])shut(links[0]);again(role==='host'?5000:2000);return}stop();note2(s)};
/* host: one click, then wait */
function hostGame(tries=0){stop();delete box.dataset.code;role='host';const code=room=random(4,LETTERS);show('Host a game','Getting your code...',button_('Back',menu_));
  open_(code,()=>tries<5?hostGame(tries+1):told_(DOWN),()=>{const link=invite(),copy=button_('Copy invite link',async()=>{let ok=false;try{await navigator.clipboard.writeText(link);ok=true}catch(e){const t=el('textarea','position:fixed;opacity:0');t.value=link;box.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch(x){}t.remove()}copy.textContent=ok?'Link copied':'Send them the code instead'});
      show('Your code',el('div','font-size:44px;font-weight:800;letter-spacing:10px;margin:4px 0;user-select:text',code),'Send this code or the link to your friends, up to three of them. The game starts by itself when the first one joins. The others can join later with the same code: you find it in the pause menu.',copy,button_('Back',menu_));box.dataset.code=code})}
const invite=()=>(/^https?:/.test(location.protocol)?location.href.split('#')[0]:HOME_)+'#together='+room;
/* stand at the meeting server under that code: for new friends, and for one who lost the line */
function open_(code,taken=()=>told_(DOWN),shown=()=>{}){visit(NAME_+code,{fail:told_,taken,open:shown,
  async message(m){if(m.type!=='OFFER'||!m.payload?.sdp||links.length>8)return;const l=newLink();l.talk=String(m.payload.connectionId||'');line.textContent='Your friend is joining...';
    try{const p=peer(l);p.ondatachannel=e=>wire(l,e.channel);await p.setRemoteDescription(m.payload.sdp);await p.setLocalDescription(await p.createAnswer());await ready(p);if(p===l.pc)pass('ANSWER',m.src,l)}catch(e){toss(l);line.textContent='That did not work. Ask your friend to try again.'}}})}
/* friend: type the code, or arrive with the link */
function joinMenu(){const i=el('input','display:block;width:170px;box-sizing:border-box;margin:6px 0;padding:6px 10px;border:2px solid #2b1a22;background:#fff8e7;color:#2b1a22;font:800 32px system-ui,sans-serif;letter-spacing:8px;text-transform:uppercase');i.maxLength=4;i.autocomplete='off';i.spellcheck=false;i.setAttribute('aria-label','Code from your friend');
  const go=()=>{const c=i.value.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(c)){line.textContent='The code is four letters.';return}join(c)};i.onkeydown=e=>{if(e.key==='Enter')go()};
  stop();show('Join a friend','Type the four letters your friend sees.',i,button_('Join',go),button_('Back',menu_));i.focus()}
function join(code){stop();role='guest';room=code;show('Joining '+code,'Looking for your friend...',button_('Try again',()=>join(code)),button_('Back',menu_));call(code)}
function call(code){let answered=false;const l=links[0]||newLink();
  visit(NAME_+'friend-'+random(12,LETTERS),{fail:told_,
    async open(){try{const p=peer(l);wire(l,p.createDataChannel('game'));await p.setLocalDescription(await p.createOffer());await ready(p);if(p!==l.pc)return;l.talk='dc_'+random(10,LETTERS);pass('OFFER',NAME_+code,l);
      late=setTimeout(()=>{if(p===l.pc&&!open_line(l))told_(answered?BLOCKED:'Your friend does not answer. Is their game still open?')},playing?9000:25000)}catch(e){told_('Something went wrong. Try again.')}},
    async message(m){if(m.src!==NAME_+code)return;if(m.type==='ANSWER'&&!answered&&l.pc&&m.payload?.sdp){answered=true;try{await l.pc.setRemoteDescription(m.payload.sdp)}catch(e){told_('Something went wrong. Try again.')}}
      else if(m.type==='EXPIRE'&&!answered)told_('There is no game with the code '+code+'. Check the letters, and that your friend still has the game open.')}})}

/* the save is loaded as always; only the place is another one, whatever floor you were on. Your spawn point stays what it was */
function start(){if(floor2.state.on)floor2.leave();P.x=START.x;P.y=START.y;spawnWorld();snapCam();build()}
/* down, felled, joined, news, pump, step, scene, hud and travel are filled in by party.js */
const api={on:true,start,solo,act,mark(){stepped=true},count:z=>everyone().filter(p=>!p.dead&&Attacks.within(z,p)).length,who,say,send,sendTo,strike,near,everyone,mates,extra,handle:(k,f)=>on[k]=f,nameOf,
  members:()=>playing?[...mates.values()].map(m=>({name:nameOf(m),hp:Math.round(m.hp),max:m.max,col:tint(m.id),away:m.away,dead:m.dead,down:m.dead&&m.down>0?Math.ceil(m.down):0})):[],tint,edge,master,friend,pictures,closed,
  get asking(){return!started},hostGame,join,hang,get code(){return box?.dataset.code},get says(){return box?.innerText},get linked(){return linked()},get role(){return role},get me(){return me},get mate(){return mates.values().next().value||null},get flying(){return flying},get links(){return links},
  get place(){return place},set place(v){place=v},get deep(){return place==='deep'},get extra_(){return near().length},get invite(){return role==='host'&&playing?'CODE FOR FRIENDS: '+room+' ('+(mates.size+1)+' OF '+FULL+')':''},down:null};
Object.defineProperty(api,'art',{get:()=>pictures.get(api.mate?.id)});
return api;
})();
