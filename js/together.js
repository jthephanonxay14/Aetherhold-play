"use strict";
/* together.js: the choice between solo and friends on the title screen, and the connection for up to four players. Load AFTER creator.js, BEFORE party.js and save.js.
   Playing together happens in index.html#together, with the player's own character and the same save as solo.
   What the players do with each other (helping up, pointing, Grimtusk, the Thorn Depths) is in party.js. */
/*
   HOW IT WORKS. One player hosts, and every friend has a line to the host only. The host passes on what the friends tell each other.
   REGIONS. Everybody goes where they like, on all floors. The world is cut into pieces (whereIs). In each piece ONE player's game runs the foes: the lead.
   The other games in that piece show those foes (puppets) and report their own hits. When the lead goes away, somebody else takes over with what they saw last.
   Rooms in houses, the solo Thorn Depths and the two secret places have no shared foes: there you only see each other.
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
const SHARE=340,SEND=1/20,O='#2b1a22',TEAL='#7fe8dc',VERSION=16,FULL=4;
/* what a hit may change on a foe, and what else the friends need to see of it */
const FIELDS=['steel','grit','calm','go'],SEE=['casting','phase','grp','dur','pounce','anim','ang','castT','z','beat','tongue','look','sunk','third','hid'];
const COL={swordsman:'#dfe6f2',archer:'#a5e27a',mage:'#c9a0ff',healer:'#ffd45e'},TINT=['#7fe8dc','#ffb45e','#c9a0ff','#a5e27a'];      // one color per player
/* links: the lines. A friend has one, the host has one for each friend: {id, pc, ch, fast, talk, key, ok, away, until, quiet, art}.
   mates: the other players, by number. The host is always 0 */
let role=null,links=[],mates=new Map(),me=0,playing=false,room='',place='town',flying=[],hits=new Map(),told=new WeakSet(),owed=0,last=performance.now(),lastSend=0,stepped=false,seq=0,nextId=1000,retry=0;
const PATIENCE=60,SILENT=10;                                               // seconds: how long it tries to get back, and how long without a word counts as cut off
const open_line=l=>l.ok&&!l.away&&l.ch?.readyState==='open';
const linked=()=>mates.size>0&&links.some(open_line),host=()=>ms&&linked()&&near().length>0,guest=()=>!ms&&linked(),master=()=>ms;
const fin=(v,d=0)=>Number.isFinite(v)?v:d,say=(s,col=TEAL)=>banner={s,t:-1.2,small:true,col};
const write=(l,o)=>{if(l.ch?.readyState==='open')try{l.ch.send(typeof o==='string'?o:JSON.stringify(o))}catch(e){}};
/* the host sends to everybody. A friend sends to the host, who passes it on */
const send=o=>{const s=JSON.stringify(o);for(const l of links)if(open_line(l))write(l,s)};
const sendTo=(id,o)=>{if(role==='host'){const l=links.find(l=>l.id===id);if(l&&open_line(l))write(l,o)}else send({...o,to:id})};
/* what only matters to those in the same piece of the world says where it belongs. toLead: to whoever runs the foes there */
const tell=o=>send({...o,p:place}),toLead=o=>{const a=near().find(m=>m.ms);if(a)sendTo(a.id,{...o,p:place})};
const byId=id=>boars.find(b=>b.tid===id),shared=b=>b.tid!==undefined;
const here=m=>!m.away&&m.place===place,near=()=>[...mates.values()].filter(here),who=id=>id===me?P:mates.get(id),everyone=()=>[P,...near()],nameOf=m=>m.name||(mates.size>1?'PLAYER '+(m.id+1):'FRIEND'),tint=id=>TINT[id]||TEAL;
const base={update,updateBoar,hurtBoar,hurtPlayer,spawnWorld,respawn,drawHUD,useVault,gain};
/* party.js adds to these: what to do with a message, and what goes along with the position */
const on={},extra=[];

/* ---------- where everybody is, and whose game runs the foes there ---------- */
/* ms: I am the lead here. fresh: the lead has told me what is here. own: my own list, in case nobody does. stash: Floor 2 as I left it */
let ms=true,fresh=false,own=null,stash=null,wait=0,mute=false,diving=false,chore=0,quarter=0,asked=0;const opened=new Set();
const SHARED=new Set(['town','deep','f2','throne','f3','lab','f4','under','f5','crypt','tower','belfry','f6','spire','hub']),shares=r=>SHARED.has(r);
/* the piece of the world something at x is in. The same limits as in the floors' own files */
function whereIs(x){if(x<-115000)return x>-123720?'hub':'spire';if(x<-100000)return'f6';if(Hollows.at(x))return x<-70000?'drill':'silk';return x>-4500?'f2':x>-6200?'throne':x>-8000?'cave':x>-12000?'room'+(floor2.where?.().interior||0):x>-30000?'f3':x>-50000?'lab':x>-62000?'f4':x>-70000?'under':x>-86000?'f5':x>-92000?'crypt':x>-94448?'belfry':'tower'}
const region=()=>{if(!floor2.state.on)return'town';const r=whereIs(P.x);return r!=='cave'?r:diving?'deep':'cave'+me};
const FLOOR={town:1,f3:3,lab:3,silk:3,f4:4,under:4,f5:5,crypt:5,tower:5,belfry:5,drill:5,f6:6,spire:6,hub:6},floorOf=r=>FLOOR[r]||2;
const setList=l=>{const F=floor2.state;F.enemies=l;if(F.on)boars=place.startsWith('room')?[]:l};
const props=l=>l.filter(e=>e.prop);
/* a new friend must not take over before they have heard who is there */
const unsure=()=>role==='guest'&&playing&&!mates.size&&links.some(open_line);
function claim(){ms=true;wait=0;
  if(place==='deep'){if(!fresh)Depths.fill();fresh=true}else if(floor2.state.on&&shares(place)&&!fresh&&own)setList(own);
  own=null;fresh=true;for(const b of boars){delete b.kq;delete b.at_;if(b.tid>=nextId)nextId=b.tid+1}}
function giveUp(){ms=false;wait=0;fresh=false;hits.clear();if(floor2.state.on&&place!=='deep'){own=floor2.state.enemies;setList(props(own))}for(const b of boars){delete b.kq;delete b.at_}}
/* floor2 calls this at the end of every teleport. was: the foes from before */
function landed(was){if(mute||!playing)return;const r=region();
  if(r!==place)change(r,was);
  else if(near().length&&shares(r))setList(was)}                                       // a waystone on the same floor: the fights of the others go on
function change(r,was){const F=floor2.state,cur=F.enemies,old=place;hits.clear();opened.clear();asked=.1;
  if(old==='f2')stash=(ms||fresh||!own?was:own).filter(e=>whereIs(e.hx)==='f2');
  place=r;wait=0;own=null;for(const b of boars)delete b.at_;
  if(r==='deep'){fresh=ms;return}                                                         // party.js has said who leads
  const alone=!near().length&&!unsure();
  if(r==='town'){stash=null;ms=alone;fresh=alone;return}
  if(!shares(r)){ms=true;setList(r.startsWith('room')?[]:cur.filter(e=>whereIs(e.x)===whereIs(P.x)));return}
  let l=cur.filter(e=>whereIs(e.prop?e.x:e.hx)===r);if(r==='f2'){if(!l.some(e=>!e.prop))l=stash||floor2.fill();stash=null}
  ms=alone;fresh=alone;if(alone)setList(l);else{own=l;setList(props(l))}
  for(const b of l)if(b.tid>=nextId)nextId=b.tid+1}
/* several teleports in one go (waking up, travelling): only where you end up counts */
function move(fn){const F=floor2.state,k={place,list:F.on?F.enemies:null,boars,lab:Labyrinth.tell()};mute=true;try{fn()}finally{mute=false}if(!playing)return;
  const r=region();if(r!==k.place)change(r,k.list||[]);else if(near().length&&shares(r)){if(k.list)setList(k.list);else boars=k.boars;if(r==='lab')Labyrinth.take(k.lab)}}
/* a few times a second: who is the lead? Two of them (after a cut, or when two arrive together): the lower number stays */
function settle(dt){if(!playing||mute)return;if(region()!==place)change(region(),floor2.state.enemies);if(!shares(place)){ms=true;return}
  const l=place==='deep'?[...mates.values()].filter(m=>m.place==='deep'):near(),leads=l.filter(m=>m.ms&&!m.away);
  if(ms){if(leads.some(m=>m.id<me))giveUp();return}
  /* new here: ask for everything at once, over the safe line. Until it is there, my own list stays ready */
  if(leads.length&&!fresh&&floor2.state.on&&place!=='deep'&&(asked-=dt)<=0){asked=1.5;toLead({k:'list'})}
  if(leads.length||unsure()){wait=0;return}
  wait+=dt;if(!l.length||wait>(place==='deep'?2:.35)&&l.every(m=>m.id>me))claim()}
/* a strong foe that anybody here still has to beat is there for everybody. Whoever has beaten it before only gets a small thank-you for helping (helped in floor2.js) */
const wants=()=>place==='town'?Returns.wants()?['silvermane']:[]:Object.keys(floor2.born).filter(id=>floor2.born[id].at===place&&!floor2.born[id].had());
/* the rare beast of Floor 1 comes when anybody up there still has to beat it. RARE is its number */
const RARE=902;let rareT=0;
function beast(){if(!ms||!playing||place!=='town'||floor2.state.on)return;const need=wants().length||near().some(m=>m.want?.includes('silvermane')),b=boars.find(b=>b.rare);
  if(need&&!b&&performance.now()>rareT)boars.push(Object.assign(Returns.make(),{tid:RARE}));else if(!need&&b&&!b.aggro)boars=boars.filter(o=>o!==b)}
function chores(){beast();if(!ms||!playing||!floor2.state.on||place==='deep'||!shares(place)||floor2.state.fade)return;
  const all=everyone(),need=new Set([...wants(),...near().flatMap(m=>m.want||[])]);
  for(const id of need){const D=Object.hasOwn(floor2.born,id)&&floor2.born[id];if(!D||D.at!==place)continue;
    const is=e=>e.elite===id||'boss:'+e.boss2===id,e=floor2.state.enemies.find(is);if(e&&!e.dead){e.gone=0;continue}
    if(e){e.gone=(e.gone||0)+1;const arena=place==='throne'||place==='belfry'||place==='hub'||id==='boss:keeper'||id==='boss:undertow';if(e.gone<(arena?5:12)||!arena&&e.gone<45&&all.some(p=>Math.hypot(p.x-e.hx,p.y-e.hy)<420))continue}
    const n=D.make();setList([...floor2.state.enemies.filter(o=>!is(o)),n])}}
/* what is open for one of us is open for those who are there with them. Never saved, and never said about the hidden ways */
const KEYS={f3:()=>[Floor3.state.boss&&'pass'],lab:()=>{const s=Labyrinth.state;return[s.watch&&'watch',s.cut&&'cut']},f5:()=>{const s=Floor5.state;return[s.gate&&'gate',s.bar&&'bar',s.crypt&&'crypt',s.levers.length>1&&'tower']}};KEYS.crypt=KEYS.tower=KEYS.f5;KEYS.f6=()=>[Floor6.state.bridge&&'bridge',Floor6.state.open&&'open'];KEYS.spire=()=>{const s=Heart.state;return[s.rings&&'rings',s.hall&&'hall',s.cut&&'cut']};
const ajar=()=>[...opened,...(KEYS[place]?.()||[]).filter(Boolean)];
const secret=m=>!!(place==='f4'?Floor4.hush(m):place==='f3'?Floor3.hush(m):place==='f2'?!Chart.known(2,floor2.door2.x,floor2.door2.y)&&Math.hypot(m.x-floor2.door2.x,m.y-floor2.door2.y)<260:place==='f5'&&Floor5.hush(m));

/* ---------- the foes of Floor 1. Cinderhorn is always there for a group, also when somebody has beaten it before ---------- */
const only=()=>{boars=boars.filter(b=>!b.rare||b.tid===RARE);if(!boars.some(b=>b.lord))boars.push(newLord());let i=0;for(const b of boars)if(!b.prop&&!b.rare)b.tid=b.boss?900:b.lord?901:i++};
const inVaultAt=p=>p.x>1500&&p.x<2900&&p.y<500;
spawnWorld=function(){base.spawnWorld();only()};

/* four players meet more foes than two, so each of those is worth a little less. A new character who comes along to the Thorn Depths learns from it, but does not jump many levels at once */
gain=function(x){return base.gain(place==='deep'?Math.max(1,Math.round(x*Math.min(1,P.lv/8)*(mates.size>2?.65:mates.size>1?.8:1))):x)};

/* ---------- foes and their target ---------- */
/* bosses know themselves how far they go (here). That code only looks at P */
const as=(p,fn)=>{const mine=P;P=p;try{return fn()}finally{P=mine}};
const reach=(p,b)=>p&&!p.dead&&(b.boss2?b.here?as(p,b.here):b.boss2==='queen'||Math.hypot(p.x-b.hx,p.y-b.hy)<300:b.f2?!(p===P?floor2.safeAt(p.x,p.y):p.sf):b.lord?inVaultAt(p):b.boss?inHollow(p.x,p.y):fields(p.x,p.y));
/* the nearest player, but a foe does not change its mind for a few steps, and never in the middle of an attack. Gives a friend, or null for this player */
function target(b){
  const l=near().filter(m=>reach(m,b));if(!l.length)return null;const mine=reach(P,b),all=mine?[null,...l]:l,old=b.at_===undefined?undefined:all.find(m=>(m?m.id:me)===b.at_);
  if(old!==undefined&&(['windup','charge','tell','lunge','tellCharge','tellCleave'].includes(b.state)||String(b.state).startsWith('tell_')))return old;
  const far=m=>Math.hypot((m||P).x-b.x,(m||P).y-b.y)*(m===old?1:1.3);return all.reduce((a,m)=>far(m)<far(a)?m:a)}
/* every foe on every floor goes through here. fn is the foe's own code */
function act(b,dt,fn){
  stepped=true;
  if(!playing||!shares(place)||b.prop&&b.f2)return fn(b,dt);
  if(!ms){b.inv=Math.max(0,b.inv-dt);b.flash=Math.max(0,b.flash-dt);return}
  if(b.f2&&!shared(b))b.tid=nextId++;if(!shared(b))return fn(b,dt);
  if((b.f2&&(b.boss2||b.elite)||b.rare)&&place!=='deep')stout(b);
  if(!near().length)return fn(b,dt);
  if(b.f2&&b.dead){if(b.elite||b.ambush||b.depth||b.boss2||b.rt>dt||!near().some(m=>Math.hypot(m.x-b.hx,m.y-b.hy)<260))fn(b,dt);return}      // nobody comes back to life next to a friend
  if(b.boss&&!b.dead&&b.state==='idle'&&b.hp>=b.max){b.grp=Crew.share(near().length);b.hp=b.max=Math.round(tough(b.raw,1)*b.grp)}      // more players, more health
  if(b.lord)lordTime(b,dt);
  const m=target(b),mine=P,F=floor2.state,a=shots,n=a.length,c=F.shots,k=c.length,was=b.state,z=hazards,zn=z.length;b.at_=m?m.id:me;
  const hid=b.hid,blind=b.blind,h2=F.hazards,hn=h2.length,lab=place==='lab'&&b.cell!==undefined;
  if(m){P=m;if(lab)b.hid=Labyrinth.hides(b);else if(!b.aggro&&b.f2){const L=place==='f4'?Floor4:place==='f6'?Floor6:['f5','crypt','tower'].includes(place)?Floor5:null;b.blind=!!L&&Math.hypot(P.x-b.x,P.y-b.y)<160&&!L.sees(b)}}
  try{fn(b,dt)}finally{P=mine;if(m){if(lab)b.hid=hid;b.blind=blind}}
  if(shots===a)for(const o of a.slice(n))tell({k:'shot',o});if(F.shots===c)for(const o of c.slice(k))tell({k:'shot',deep:1,o});
  if(hazards===z)for(const o of z.slice(zn))tell({k:'ember',o});if(F.hazards===h2)for(const o of h2.slice(hn))tell({k:'ember',deep:1,o});
  if(b.boss2&&!b.dead)wallop(b,m||mine,was);
  if(b.lord&&!b.dead&&reach(m||mine,b))burn(b,m||mine,was);
  if(b.boss&&!b.dead&&b.aggro)splash(b,m||mine,was)}
/* bosses and strong foes have more health for every player who is close. Somebody who comes later makes it more too, but it stays at the same share */
function stout(b){if(b.dead)return;const k=near().filter(m=>!m.dead&&Math.hypot(m.x-b.x,m.y-b.y)<600).length,n=b.boss2?Crew.share(k):1+.6*k,old=b.grp||1;
  if(n===old||n<old&&(b.aggro||b.hp<b.max))return;b.solo=b.solo||b.max/old;const share=b.hp/b.max;b.grp=n;b.max=Math.round(b.solo*n);b.hp=Math.max(1,Math.round(b.max*share))}
/* the bosses above Floor 1 only know one player as well. The same blows as in updateBoss2 in floor2.js, for the others */
function wallop(b,aim,was){const A=floor2.ATK[b.boss2],C=floor2.BOSSES[b.boss2],k=b.phase===2?1.15:1,done=was!==b.state;
  for(const p of everyone()){if(p===aim||p.dead||p.inv>0)continue;const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy);let v=0;
    if(done&&was==='tell_cleave'){if(d<A.cleave.r+p.r&&(d<14||angDiff(Math.atan2(dy,dx),b.ang)<=A.cleave.half))v=A.cleave.dmg}
    else if(done&&was==='tell_slam'){if(d<A.slam.r+p.r)v=A.slam.dmg}
    else if(done&&was==='tell_ring'){if(d>A.slam.r-p.r&&d<A.ring.r+p.r)v=A.ring.dmg}
    else if(b.state==='charge'){if(d<b.r+p.r+3)v=A.charge.dmg}
    else if(b.aggro&&!['roar','idle'].includes(b.state)&&!(b.z>8)&&d<b.r+p.r-4)v=C.contact*(p===P?Classes.ranged()?1:.6:['archer','mage'].includes(p.cls)?1:.6);
    if(v)strike(p,Math.round(v*k),b.x,b.y)}}
/* Cinderhorn: more health with more players, whole again when nobody is left standing in there, and back again a while after a win */
function lordTime(b,dt){const n=everyone().filter(p=>inVaultAt(p)&&!p.dead).length;
  if(n){b.off=0;if(!b.dead&&b.hp>=b.max&&b.state==='intro'){b.grp=Crew.share(near().length);b.hp=b.max=Math.round(tough(b.raw,1)*b.grp)}return}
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
Attacks.tap=z=>{if(host()&&z.owner&&shared(z.owner)){const{owner,...o}=z;tell({k:'zone',id:owner.tid,o})}};
Attacks.cancel=function(b){cancel(b);if(b===blow)stopped=true;if(host()&&shared(b)&&!b.dead&&(b.casting||b.motion||b.state!=='idle'))tell({k:'cancel',id:b.tid})};
/* burning and bleeding are counted once, by the host */
const tick=Skills.tick;Skills.tick=(b,dt)=>!ms&&shared(b)?dt:tick(b,dt);

/* ---------- hits ---------- */
/* foes have the health of the host's level. This makes a blow take the same share of it as in the player's own solo game */
const alone_=b=>{if(b.raw)return tough(b.raw,1);const C=b.boss2?floor2.BOSSES[b.boss2]:b.C||floor2.E[b.type];return b.f2&&C?tough(C.hp*(b.boss2?Crew.HP:1),floorOf(place)):b.max},scale=b=>b.prop?1:b.max/(b.grp||1)/alone_(b);
hurtBoar=function(b,...a){
  if(!shared(b)||ms&&!host())return base.hurtBoar(b,...a);
  const was=b.hp,wasDead=b.dead,s=b.state,t=b.t;
  if(host()){base.hurtBoar(b,...a);note_(b,was-b.hp);if(b.dead&&!wasDead)tell({k:'kill',id:b.tid,q:seq});return}
  if(b.dead)return;
  /* a friend's game must not let a foe die by itself: lend it health for the length of the blow */
  const LEND=1e6;b.hp=was+LEND;blow=b;stopped=false;try{base.hurtBoar(b,...a)}finally{blow=null}
  const d=(was+LEND-b.hp)*scale(b);b.hp=Math.max(1,was-d);
  const h=note_(b,d);if(h){h.kx=b.kx;h.ky=b.ky;if(stopped)h.x=1;if(b.state!==s||b.t!==t){h.st=b.state;h.t=b.t}h.f=FIELDS.map(k=>b[k]??null)}};
function note_(b,d){if(!(d>0))return null;let h=hits.get(b);if(!h)hits.set(b,h={d:0});h.d+=d;return h}
const pack=fx=>{const o={};for(const k in fx||{})o[k]=[+fx[k].t.toFixed(2),fx[k].max,+(fx[k].tick??.5).toFixed(2)];return Object.keys(o).length?o:null};
const unpack=o=>{if(!o||typeof o!=='object')return undefined;const f={};for(const k of['bleed','burn','slow','stun'])if(Array.isArray(o[k]))f[k]={t:clamp(fin(o[k][0]),0,20),max:Math.max(.1,fin(o[k][1],1)),tick:fin(o[k][2],.5)};return Object.keys(f).length?f:undefined};
/* sent at the end of the step, so that a status given right after the blow goes along */
function flush(){for(const[b,h]of hits)if(shared(b))tell({k:'hit',id:b.tid,...h,fx:ms?null:pack(b.fx)});hits.clear()}
function struck(m){const b=byId(m.id);if(!b||b.dead)return;const d=clamp(fin(m.d),0,1e5),col=tint(m.i);
  num(b.x,b.y-(b.boss?36:18),''+Math.round(d),col);sparks(b.x,b.y-7,7,['#fff',col],80);b.flash=.12;
  if(!ms||b.state==='roar')return;
  b.hp-=d;if(b.prop){if(b.hp<=0){b.dead=true;b.broke?.()}return}
  b.aggro=true;b.back=false;b.mad=6;b.kx=clamp(fin(m.kx),-400,400);b.ky=clamp(fin(m.ky),-400,400);
  if(!b.boss&&typeof m.st==='string'&&['stagger','rest','chase','windup','wander'].includes(m.st)){b.state=m.st;b.t=clamp(fin(m.t),0,3);if(m.x){b.chain=0;Attacks.cancel(b)}}
  if(Array.isArray(m.f))FIELDS.forEach((k,i)=>{if(m.f[i]!==null)b[k]=m.f[i]});
  const f=unpack(m.fx);if(f)b.fx=f;
  if(b.hp<=0){fell(b);tell({k:'kill',id:b.tid,q:seq})}}
/* somebody else finished it: your own loot, XP and quest count, if you were near. Also while you lie on the ground and wait for help */
function fell(b){if(b.dead)return;b.hp=0;delete b.fx;cancel(b);
  if(b.state==='gone'){b.dead=true;return}                                 // sent away by watch.js, not killed
  if(b.prop){b.dead=true;return}
  /* a boss or a strong foe counts for everybody who was in that fight, also for those who fell in it */
  const big=b.f2&&(b.boss2||b.elite),got=(!P.dead||api.down||big)&&Math.hypot(P.x-b.x,P.y-b.y)<(big?640:SHARE*(b.boss||b.lord||b.rare?1.6:1));
  if(b.lord){if(got&&inVaultAt(P))lordWon(b);else{b.dead=true;shatter(b.x,b.y-18);sfx.die()}return}
  if(b.f2){if(got)floor2.slain(b);else{b.dead=true;b.rt=45;shatter(b.x,b.y-9);sfx.die()}return}
  if(b.rare){rareT=performance.now()+4e4;b.dead=true;boars=boars.filter(o=>o!==b);for(const o of[-10,10])shatter(b.x+o,b.y-10);sfx.die();if(got)Returns.won(b);return}
  if(b.boss){if(got)bossWon(b);else{b.dead=true;b.rt=bossRt=CFG.boss.respawn;shatter(b.x,b.y-14);sfx.die()}return}
  b.dead=true;b.rt=b.spit?CFG.spitter.respawn:CFG.boar.respawn;shatter(b.x,b.y-7);sfx.die();if(!got)return;
  if(b.spit){dropSpitterLoot(b.x,b.y);bountyKill('spit');gain(CFG.spitter.xp)}else{kills++;dropLoot(b.x,b.y);questKill();bountyKill('boar');gain(CFG.boar.xp)}}

/* ---------- what is sent all the time ---------- */
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
/* foes far from everybody go along only twice a second, or four players would need a fast connection */
/* the big floors have a hundred foes: of those far away, a quarter goes along each time. cert: what a game needs to show a foe it has never seen */
const cert=b=>b.f2?[b.elite||0,b.boss2||0,b.group||0,b.pack||0,b.ambush||0,b.depth?1:0,b.cell??-1,b.look||0,b.wave||0]:0;
const seen_=(b,pl,x=430,y=330)=>pl.some(p=>Math.abs(p.x-b.x)<x&&Math.abs(p.y-b.y)<y);
function foes(all){const pl=everyone();if(all){quarter=(quarter+1)%4;for(const b of boars)if(b.f2&&!b.prop&&!shared(b))b.tid=nextId++}return boars.filter(b=>shared(b)&&!(b.prop&&b.f2)&&(all>1||all&&(!b.f2||place==='deep'||b.boss2||b.tid%4===quarter)||b.dead!==b.said||seen_(b,pl))).map(b=>{b.said=b.dead;
  return[b.tid,r1(b.x),r1(b.y),Math.round(b.hp),b.max,b.state,r2(b.t),b.face,b.dead?1:0,r1(b.rt||0),b.aggro?1:0,r2(b.cx||0),r2(b.cy||0),0,pack(b.fx),FIELDS.map(k=>b[k]??null),b.f2?b.type:0,SEE.map(k=>typeof b[k]==='number'?r2(b[k]):b[k]??null),b.f2?[Math.round(b.hx),Math.round(b.hy)]:0,all?cert(b):0]})}
const pics=()=>{const now=Look.art(),o={};for(const d in now)o[d]=[0,1,3].map(i=>now[d][i].toDataURL());return o};
function beat(){
  const now=Look.art(),all=++seq%10===0;
  const m={k:'me',nm:Creator.name,q:seq,pl:place,x:r1(P.x),y:r1(P.y),dir:P.dir,s:P.state,t:r2(P.t),a:r2(P.aim),n:P.step,an:r1(P.anim||0),hp:Math.round(P.hp),max:P.max,dead:P.dead?1:0,inv:r2(P.inv),lv:P.lv,c:Classes.id,busy:menu||dialog?1:0,ms:ms&&shares(place)?1:0,sf:floor2.state.on&&floor2.safeAt(P.x,P.y)?1:0};
  if(all){m.op=ajar();m.wa=wants();if(ms&&place==='town')m.ra=boars.some(b=>b.rare)?1:0}if(ms&&place==='lab')m.lb=Labyrinth.tell();if(ms&&place==='spire')m.hc=Heart.clock;
  for(const f of extra)f(m);if(host()){m.foes=foes(all);m.all=all?1:0;if(all&&place!=='town')m.ids=boars.filter(b=>shared(b)&&!b.prop).map(b=>b.tid)}const s=JSON.stringify(m);
  for(const l of links){if(!open_line(l))continue;const line=l.fast?.readyState==='open'?l.fast:l.ch;
    if(l.art!==now){l.art=now;write(l,{k:'art',o:pics()})}
    if(line.bufferedAmount<24000)try{line.send(s)}catch(e){}}}      // a slow connection: skip one instead of piling them up, or everything arrives late and in one burst
function meet(m,id){
  let a=mates.get(id);
  if(!a){a={...newPlayer(),id,seen:0,x:fin(m.x),y:fin(m.y),name:Creator.clean(m.nm)};mates.set(id,a);say(a.name?a.name+' IS HERE':mates.size>1?'PLAYER '+(id+1)+' IS HERE':'YOUR FRIEND IS HERE',tint(id));sfx.up();api.joined?.(a)}
  if(m.q<=a.seen)return false;a.name=Creator.clean(m.nm);a.seen=fin(m.q);a.heard=performance.now();a.away=false;
  a.tx=fin(m.x);a.ty=fin(m.y);const pl=String(m.pl||'town').slice(0,12);a.ms=!!m.ms;a.sf=!!m.sf;if(Array.isArray(m.wa))a.want=m.wa.slice(0,40).map(String);else if(a.place!==pl)a.want=null;if(pl===place&&Array.isArray(m.op))for(const k of m.op)opened.add(String(k).slice(0,12));if(a.place!==pl||Math.hypot(a.tx-a.x,a.ty-a.y)>70){a.place=pl;a.x=a.tx;a.y=a.ty}
  if(['up','down','left','right'].includes(m.dir))a.dir=m.dir;
  if(a.state!==m.s||a.step!==m.n||m.t<a.t)a.t=fin(m.t);
  a.state=String(m.s);a.step=clamp(fin(m.n)|0,0,3);a.aim=fin(m.a);a.anim=fin(m.an);a.max=Math.max(1,fin(m.max,100));a.hp=clamp(fin(m.hp),0,a.max);a.inv=Math.max(a.inv>.3?a.inv:0,fin(m.inv));a.lv=clamp(fin(m.lv,1)|0,1,99);a.cls=COL[m.c]?m.c:'swordsman';a.busy=!!m.busy;
  const dead=!!m.dead;if(dead&&!a.dead){shatter(a.x,a.y-9);if(here(a))say(nameOf(a)+(m.f>0?' IS DOWN. HELP THEM UP!':' FELL'),'#ffb0a0')}a.dead=dead;api.news?.(a,m);return true}
/* a foe this game has not seen before. Strong ones come from their own floor's file, so that they bring their name, picture and reward along */
function birth(q){if(q[0]===RARE&&place==='town'&&!floor2.state.on&&!q[8]&&performance.now()>rareT){const b=Object.assign(Returns.make(),{tid:RARE,x:fin(q[1]),y:fin(q[2])});boars.push(b);return b}
  const c=q[19];if(!Array.isArray(c)||q[8]||!floor2.state.on)return null;const key=c[0]||(c[1]?'boss:'+c[1]:''),x=fin(q[1]),y=fin(q[2]);let b=null;
  if(key){if(!Object.hasOwn(floor2.born,key))return null;b=floor2.born[key].make();b.x=x;b.y=y}
  else{if(!Object.hasOwn(floor2.E,q[16]))return null;b=floor2.make(q[16],x,y);if(x<-12000)Object.assign(b,{f3:true,look:q[16]})}
  if(c[2])b.group=c[2];if(c[3])b.pack=c[3];if(c[4])b.ambush=c[4];if(c[5])b.depth=true;if(c[6]>=0){b.cell=c[6];b.hid=true}if(c[7])b.look=c[7];if(c[8])b.wave=c[8];
  b.tid=q[0];floor2.state.enemies.push(b);boars=floor2.state.enemies;if(place==='deep')sparks(b.x,b.y-8,14,['#ff5747','#8cc152'],80);return b}
function puppet(q,n){let b=byId(q[0]);
  if(!b&&!(b=birth(q)))return;
  if(n<=b.kq)return;                                                       // kq: it was killed after this was written
  const was=b.state;b.tx=fin(q[1],b.x);b.ty=fin(q[2],b.y);b.max=Math.max(1,fin(q[4],1));b.hp=clamp(fin(q[3]),0,b.max);b.state=String(q[5]);b.t=fin(q[6]);b.face=q[7]==='l'?'l':'r';
  const dead=!!q[8];if(dead&&!b.dead)fell(b);if(b.dead&&!dead){b.x=b.tx;b.y=b.ty;b.kx=b.ky=0;sparks(b.x,b.y-7,20,['#bdf6ff','#fff'])}b.dead=dead;b.rt=fin(q[9]);
  if(b.lord&&fin(q[17]?.[1])===2&&b.phase===1&&!dead){hazards=[];if(inVaultAt(P)){shake=8;say('CINDERHORN IGNITES','#ff7a3a')}}
  if(b.boss){bossRt=dead?b.rt:0;if(was==='tellSlam'&&b.state==='recover'){slamFx={x:b.x,y:b.y,t:0};shake=7;beep(70,.4,'square',.08,-30)}}
  b.aggro=!!q[10];b.cx=fin(q[11]);b.cy=fin(q[12]);const f=unpack(q[14]);if(f)b.fx=f;else delete b.fx;FIELDS.forEach((k,i)=>{b[k]=q[15]?.[i]??undefined});SEE.forEach((k,i)=>{if(k==='hid'&&place==='lab')return;b[k]=q[17]?.[i]??undefined});if(b.anim===undefined)b.anim=0;if(q[18]){b.hx=fin(q[18][0]);b.hy=fin(q[18][1])}}
/* what a friend says to all is passed on by the host, with their number on it */
const PASS=['me','art','arrow','cast','aid','hit','ping','help','kill','hurt','shot','ember','zone','cancel','watch','watchwon','deep','clear','go','lab','ambush','list','foes'];
function hear(l,raw){let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||typeof m!=='object')return;
  l.quiet=0;
  if(m.k==='hello')return greet(l,m);
  if(!l.ok)return;
  if(role==='host'){m.i=l.id;if(m.k==='bye')return forget(l);
    if(PASS.includes(m.k)){const s=JSON.stringify(m);for(const o of links)if(o!==l&&open_line(o)&&(m.to===undefined||m.to===o.id)){const fast=m.k==='me'&&o.fast?.readyState==='open';if(fast){if(o.fast.bufferedAmount<24000)try{o.fast.send(s)}catch(e){}}else write(o,s)}
      if(m.to!==undefined&&m.to!==me)return}}
  else{if(m.k==='bye')return left('THE HOST LEFT');m.i=clamp(fin(m.i)|0,0,FULL-1);if(m.i===me)return;
    if(m.k==='gone'){const a=mates.get(m.i);if(a){mates.delete(m.i);say(nameOf(a)+' LEFT','#ffb0a0')}return}}
  const id=m.i;
  if(m.k==='me'){if(meet(m,id)&&!ms&&m.ms&&m.pl===place&&!mute){if(m.lb&&place==='lab')Labyrinth.take(m.lb);if(m.hc&&place==='spire')Heart.sync(m.hc);
      if(lead_!==id){lead_=id;for(const b of boars)delete b.kq}
      if(Array.isArray(m.foes))for(const q of m.foes)puppet(q,m.q);
      if(m.all&&m.ra===0&&boars.some(b=>b.rare))boars=boars.filter(b=>!b.rare);
      if(m.all&&Array.isArray(m.ids)&&floor2.state.on){if(place==='deep')fresh=true;const set=new Set(m.ids),F=floor2.state,gone=e=>!e.prop&&!set.has(e.tid);if(F.enemies.some(gone))setList(F.enemies.filter(e=>!gone(e)))}}
    pump();return}
  const from=!ms&&!!mates.get(id)?.ms&&mates.get(id).place===place;
  if(m.p!==undefined&&m.p!==place)return pump();
  if(m.k==='art'){const o={};for(const d of['up','down','left','right'])o[d]=(m.o?.[d]||[]).slice(0,3).map(u=>{const im=new Image();if(String(u).startsWith('data:image/png;base64,'))im.src=u;return im});pictures.set(id,o);if(role==='host')rawArt.set(id,m.o)}
  else if(m.k==='hit')struck(m);
  else if(m.k==='kill'&&from){const b=byId(m.id);if(b){b.kq=fin(m.q);fell(b)}}
  else if(m.k==='hurt'&&from)hurtPlayer(clamp(fin(m.d),0,500),fin(m.x),fin(m.y));
  else if(m.k==='shot'&&from){const o=m.o||{},s={x:fin(o.x),y:fin(o.y),vx:fin(o.vx),vy:fin(o.vy),t:fin(o.t)};if(o.dmg)s.dmg=fin(o.dmg);if(o.life)s.life=fin(o.life);if(o.boss)s.boss=true;(m.deep?floor2.state.shots:shots).push(s)}
  else if(m.k==='ember'&&from){const o=m.o||{};(m.deep?floor2.state.hazards:hazards).push({x:fin(o.x),y:fin(o.y),t:fin(o.t),tell:clamp(fin(o.tell,1),.3,4),r:clamp(fin(o.r,22),4,80),dmg:clamp(fin(o.dmg),0,200)})}
  else if(m.k==='zone'&&from&&m.o)add({...m.o,owner:byId(m.id)});
  else if(m.k==='cancel'&&from){const b=byId(m.id);if(b)cancel(b)}
  else if(m.k==='arrow'){const o=m.o||{},a=mates.get(id);if(a&&here(a))flying.push({x:fin(o.x),y:fin(o.y),a:fin(o.a),v:clamp(fin(o.v,300),50,600),left:clamp(fin(o.range,120),0,300),orb:!!o.orb,col:/^#[0-9a-f]{3,6}$/i.test(o.col)?o.col:'#fff'})}
  else if(m.k==='cast'){const a=mates.get(id);if(a&&here(a)&&!mute&&Math.hypot(a.x-P.x,a.y-P.y)<700)Arts.ghost(a,m)}
  else if(m.k==='aid'){if(m.p===place)Arts.take(m.o)}
  else if(m.k==='list'){if(ms&&floor2.state.on&&place!=='deep')sendTo(id,{k:'foes',p:place,q:seq,l:foes(2)})}
  else if(m.k==='foes'){if(from&&!mute&&floor2.state.on&&Array.isArray(m.l)){for(const q of m.l)puppet(q,fin(m.q));fresh=true;own=null}}
  else if(m.k==='lab'){if(place==='lab')Labyrinth.take({f:m.f,c:Labyrinth.tell().c})}
  else if(m.k==='ambush'){if(ms&&place==='f2')floor2.spring(m.n)}
  else on[m.k]?.(m,id,from);
  pump()}
const pictures=new Map(),rawArt=new Map();let lead_=-1;

/* ---------- time. A menu, a talk or a hidden window stops one player's game, but never the foes of the others ---------- */
function world(dt){
  const talk=dialog,hp=P.hp;dialog=null;
  if(!shares(place));
  else if(place!=='town'){floor2.step(dt);if(place==='deep')Depths.tick(dt);else if(place==='lab')Labyrinth.tick(dt);else if(place==='f4')Brook.fight(dt);else if(floorOf(place)===5)Floor5.tick(dt);else if(place==='spire'||place==='hub')Heart.tick(dt)}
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
  settle(dt);if((chore+=dt)>1){chore=0;chores()}
  api.pump?.(dt);
  if(!linked())return;
  owed=Math.min(1.2,owed+dt);
  if(near().length)while(owed>.12){world(1/60);owed-=1/60}else owed=Math.min(owed,.1);      // nobody else here: a menu may stop the world, as in solo
  const k=1-Math.exp(-16*dt);for(const m of mates.values()){m.x+=(m.tx-m.x)*k;m.y+=(m.ty-m.y)*k;m.t+=dt;m.inv=Math.max(0,m.inv-dt)}
  if(!ms)for(const b of boars)if(shared(b)&&!b.dead&&b.tx!==undefined){b.x+=(b.tx-b.x)*k;b.y+=(b.ty-b.y)*k}
  flying=flying.filter(o=>{const s=Math.min(o.left,o.v*dt);o.x+=Math.cos(o.a)*s;o.y+=Math.sin(o.a)*s;return(o.left-=s)>0});
  flush();if((now-lastSend)/1000>=SEND){lastSend=now;beat()}}
update=function(dt){
  stepped=false;base.update(dt);if(!floor2.state.on&&(boars.some(b=>b.rare&&b.tid!==RARE)||!boars.some(b=>b.tid===901)))only();
  api.step?.(dt);
  if(!linked())return;if(stepped)owed=Math.max(-.05,owed-dt);
  for(const o of Classes.arrows)if(!told.has(o)){told.add(o);tell({k:'arrow',o:{x:r1(o.x),y:r1(o.y),a:r2(o.a),v:o.v,range:o.range,orb:!!o.orb,col:o.col}})}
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
Depths.scene=function(list){deep_(list);if(!floor2.state.on)return;people(list,(x,y)=>x>cam.x-90&&x<cam.x+VW+90&&y>cam.y-90&&y<cam.y+VH+90)};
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
  for(const m of near())if((!m.dead||m.down>0)&&!secret(m))edge(m.x,m.y-8,m.dead?'#ff8a7a':tint(m.id),m.dead?'HELP!':nameOf(m));api.hud?.()};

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
function menu_(){stop();show('Play with friends','Two to four players. You play your own character, and what you earn counts in solo too. You can go everywhere together: all five floors, their dungeons and their bosses.',button_('Host a game',()=>hostGame()),button_('Join a friend',joinMenu),button_('Play solo',solo))}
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
  if(!playing)enter();if(back)say('CONNECTED AGAIN');if(m.pl==='deep'&&place!=='deep'&&!back)api.travel?.('deep');beat()}
function enter(){if(floor2.state.on)floor2.leave();playing=true;place='town';ms=role==='host';fresh=ms;own=stash=null;diving=false;wait=0;opened.clear();if(!started)begin();drops=[];shots=[];Attacks.clear();spawnWorld();P.x=START.x+[0,22,-22,44][me];P.y=START.y;snapCam();panel_(false)}
/* shut: close the line but remember the friend. toss: forget the line too. hang: say goodbye to everybody */
function shut(l){const p=l.pc,c=l.ch;l.pc=l.ch=l.fast=null;if(!p)return;if(c?.readyState==='open'){try{c.close()}catch(e){}setTimeout(()=>p.close(),400)}else p.close()}
function toss(l){shut(l);links=links.filter(o=>o!==l)}
function hang(){for(const l of links){if(l.ok)write(l,{k:'bye'});shut(l)}links=[];mates.clear();pictures.clear();rawArt.clear();flying=[];hits.clear();playing=false;me=0;for(const b of boars)delete b.at_}
/* a friend: the host is gone for good */
function left(s,more){if(place==='deep')api.travel?.('town');if(!ms)claim();stop();say(s,'#ffb0a0');menu_();if(more)note2(more)}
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
const api={on:true,start,solo,act,
  /* friends see your skills, and get what is meant for them. Pictures only: see ghost in arts.js */
  cast(id,a){if(!linked()||!near().length)return;const s=Classes.spot();tell({k:'cast',id,a:r2(a),x:r1(s.x),y:r1(s.y)})},aid(id,o){sendTo(id,{k:'aid',p:place,o})},mark(){stepped=true},count:z=>everyone().filter(p=>!p.dead&&Attacks.within(z,p)).length,who,say,send,sendTo,strike,near,everyone,mates,extra,handle:(k,f)=>on[k]=f,nameOf,
  members:()=>playing?[...mates.values()].map(m=>({name:nameOf(m),hp:Math.round(m.hp),max:m.max,col:tint(m.id),away:m.away,far:here(m)||m.away?0:floorOf(m.place),dead:m.dead,down:m.dead&&m.down>0?Math.ceil(m.down):0})):[],tint,edge,master,friend,pictures,people,tell,toMaster:toLead,landed,move,floorOf,
  close:e=>everyone().some(p=>Math.abs(e.x-p.x)<460&&Math.abs(e.y-p.y)<340),lent:k=>opened.has(k),
  dots(dot,n){for(const m of near())if((!m.dead||m.down>0)&&!secret(m))dot(m,m.down>0&&(time*4|0)%2?'#ff5747':tint(m.id),n)},
  dive(v,first){diving=v;if(v)ms=first},get region(){return region()},get fresh(){return fresh},wants,
  get asking(){return!started},hostGame,join,hang,get code(){return box?.dataset.code},get says(){return box?.innerText},get linked(){return linked()},get role(){return role},get me(){return me},get mate(){return mates.values().next().value||null},get flying(){return flying},get links(){return links},
  get place(){return place},get deep(){return place==='deep'},get extra_(){return near().length},get invite(){return role==='host'&&playing?'CODE FOR FRIENDS: '+room+' ('+(mates.size+1)+' OF '+FULL+')':''},down:null};
Object.defineProperty(api,'art',{get:()=>pictures.get(api.mate?.id)});
return api;
})();
