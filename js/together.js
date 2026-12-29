"use strict";
/* together.js: the choice between solo and friends on the title screen, and two players on Floor 1. Load AFTER creator.js and BEFORE save.js.
   Playing together happens in index.html#together, with the player's own character and the same save as solo. */
/*
   HOW IT WORKS. One player hosts. The host's game runs the foes. The friend's game shows those foes (puppets) and reports its own hits.
   Everybody works out their own damage taken, armor, loot, XP and quests, so nobody has to race for anything.
   CONNECTION. Straight from one browser to the other (WebRTC), set up with one four-letter code or a link.
   Two outside services, both agreed to by the user: PeerJS's free public server, where the two games find each other, and Google's public STUN server,
   which tells each browser its own internet address. Neither of them sees anything of the game. */
window.Together=(function(){
/* a link that only changes the end of the address does not load the page again by itself */
addEventListener('hashchange',()=>{if(/^#together/.test(location.hash))location.reload()});
if(!/^#together(=[A-Za-z]{4})?$/.test(location.hash)){
  /* on the title screen, so that nobody has to know a key. It goes away once the game starts. Not in the other test links */
  const open=()=>{location.hash='#together'};let asking=false;
  if(!window.Dual?.trial){asking=true;const row=document.createElement('div');row.style.cssText='position:fixed;left:50%;top:calc(50% + 80px);transform:translateX(-50%);display:flex;gap:14px;flex-wrap:wrap;justify-content:center;width:min(520px,94vw);z-index:9';
    for(const[t,fn]of[['Play solo',()=>begin()],['Play with a friend',open]]){const b=document.createElement('button');b.textContent=t;b.onclick=fn;
      b.style.cssText='min-width:200px;padding:12px 22px;border:3px solid #2b1a22;background:#ffd45e;color:#2b1a22;font:700 18px system-ui,sans-serif;cursor:pointer';row.appendChild(b)}
    document.body.appendChild(row);const t=setInterval(()=>{if(started){row.remove();clearInterval(t)}},100)}
  return{on:false,open,get asking(){return asking&&!started}}}
/* TUNING. SHARE: how close you must be to a kill to get your own loot and XP */
const SHARE=340,SEND=1/20,O='#2b1a22',TEAL='#7fe8dc',VERSION=4,FIELDS=['steel','grit','calm','go'];
const COL={swordsman:'#dfe6f2',archer:'#a5e27a',mage:'#c9a0ff',healer:'#ffd45e'};
let role=null,pc=null,ch=null,mate=null,art=null,sentArt=null,flying=[],hits=new Map(),told=new WeakSet(),owed=0,last=performance.now(),lastSend=0,stepped=false;
/* fast: a second line for what is sent all the time. A lost message is not sent again there, the next one is newer anyway. Everything that must arrive goes over ch.
   seq, seen: numbers on those messages, so that a late one is thrown away. quiet: seconds since anything was heard */
let fast=null,seq=0,seen=0,quiet=0,until=0,retry=0,room='';
const PATIENCE=60,SILENT=10;                                               // seconds: how long it tries to get back, and how long without a word counts as cut off
const linked=()=>!!mate&&ch?.readyState==='open',host=()=>role==='host'&&linked(),guest=()=>role==='guest'&&linked();
const fin=(v,d=0)=>Number.isFinite(v)?v:d,say=(s,col=TEAL)=>banner={s,t:-1.2,small:true,col};
const send=o=>{if(ch?.readyState==='open')try{ch.send(JSON.stringify(o))}catch(e){}};
const byId=id=>boars.find(b=>b.tid===id),shared=b=>b.tid!==undefined;
const base={update,updateBoar,hurtBoar,hurtPlayer,spawnWorld,respawn,drawHUD,useVault,openMenu};

/* ---------- the foes of the test: ordinary boars and spitters. The bosses and the rare beast stay out of it ---------- */
const only=()=>{boars=boars.filter(b=>!b.boss&&!b.lord&&!b.rare);let i=0;for(const b of boars)if(!b.prop)b.tid=i++};
spawnWorld=function(){base.spawnWorld();only()};
/* waking up in town must not bring every foe back for the other player */
respawn=function(){const keep=boars;base.respawn();if(linked())boars=keep;window.Skills?.swap&&(P.hp=P.max)};
const closed=()=>{menu=null;say('ONLY WHEN YOU PLAY SOLO, FOR NOW','#ffb0a0')};
useVault=function(){if(nearDoor()){closed();return true}return base.useVault()};
openMenu=function(m){if(m==='f1way')return closed();return base.openMenu(m)};
Classes.goUp=closed;

/* ---------- foes and their target ---------- */
const inField=p=>p&&!p.dead&&p.y<WALL_Y&&p.y>ENEMY_NORTH&&p.x<1500;
/* the nearest player, but a foe does not change its mind for a few steps, and never in the middle of an attack */
function target(b){
  const a=inField(P),m=inField(mate);if(!m)return false;if(!a)return true;
  if(b.forMate!==undefined&&(b.state==='windup'||b.state==='charge'))return b.forMate;
  const da=Math.hypot(P.x-b.x,P.y-b.y),dm=Math.hypot(mate.x-b.x,mate.y-b.y);return b.forMate?dm<da*1.3:dm*1.3<da}
updateBoar=function(b,dt){
  stepped=true;
  if(guest()&&shared(b)){b.inv=Math.max(0,b.inv-dt);b.flash=Math.max(0,b.flash-dt);return}
  if(!host()||!shared(b))return base.updateBoar(b,dt);
  b.forMate=target(b);const n=shots.length,list=shots,me=P;
  if(b.forMate)P=mate;
  try{base.updateBoar(b,dt)}finally{P=me}
  if(shots===list)for(const o of shots.slice(n))send({k:'shot',o:{x:o.x,y:o.y,vx:o.vx,vy:o.vy,t:o.t,dmg:o.dmg}})};
/* a foe strikes the friend: their own game decides about rolling, armor and shields */
hurtPlayer=function(dmg,x,y){
  if(P!==mate||!mate)return base.hurtPlayer(dmg,x,y);
  if(mate.inv>0||mate.dead)return;mate.inv=.5;send({k:'hurt',d:dmg,x,y})};
/* warnings on the ground go to both games, and each of them checks its own player */
const add=Attacks.add,cancel=Attacks.cancel;
Attacks.add=function(z){const r=add(z);if(host()&&z.owner&&shared(z.owner)){const{owner,...o}=z;send({k:'zone',id:owner.tid,o})}return r};
Attacks.cancel=function(b){cancel(b);if(host()&&shared(b))send({k:'cancel',id:b.tid})};
/* burning and bleeding are counted once, by the host */
const tick=Skills.tick;Skills.tick=(b,dt)=>guest()&&shared(b)?dt:tick(b,dt);

/* ---------- hits ---------- */
hurtBoar=function(b,...a){
  if(!linked()||!shared(b))return base.hurtBoar(b,...a);
  const was=b.hp,wasDead=b.dead,s=b.state,t=b.t;
  if(host()){base.hurtBoar(b,...a);note_(b,was-b.hp);if(b.dead&&!wasDead)send({k:'kill',id:b.tid,q:seq});return}
  if(b.dead)return;
  /* the friend's game must not let a foe die by itself: lend it health for the length of the blow */
  const LEND=1e6;b.hp=was+LEND;base.hurtBoar(b,...a);/* foes have the health of the host's level. This makes the blow take the same share of it as in the friend's own solo game */
  const d=(was+LEND-b.hp)*(b.raw?b.max/tough(b.raw,1):1);b.hp=Math.max(1,was-d);
  const h=note_(b,d);if(h){h.kx=b.kx;h.ky=b.ky;if(b.state!==s||b.t!==t){h.st=b.state;h.t=b.t}h.f=FIELDS.map(k=>b[k]??null)}};
function note_(b,d){if(!(d>0))return null;let h=hits.get(b);if(!h)hits.set(b,h={d:0});h.d+=d;return h}
const pack=fx=>{const o={};for(const k in fx||{})o[k]=[+fx[k].t.toFixed(2),fx[k].max,+(fx[k].tick??.5).toFixed(2)];return Object.keys(o).length?o:null};
const unpack=o=>{if(!o||typeof o!=='object')return undefined;const f={};for(const k of['bleed','burn','slow','stun'])if(Array.isArray(o[k]))f[k]={t:clamp(fin(o[k][0]),0,20),max:Math.max(.1,fin(o[k][1],1)),tick:fin(o[k][2],.5)};return Object.keys(f).length?f:undefined};
/* sent at the end of the step, so that a status given right after the blow goes along */
function flush(){for(const[b,h]of hits)send({k:'hit',id:b.tid,...h,fx:guest()?pack(b.fx):null});hits.clear()}
function struck(m){const b=byId(m.id);if(!b||b.dead)return;const d=clamp(fin(m.d),0,1e5);
  num(b.x,b.y-18,''+Math.round(d),TEAL);sparks(b.x,b.y-7,7,['#fff',TEAL],80);b.flash=.12;
  if(!host())return;
  b.hp-=d;b.aggro=true;b.mad=6;b.kx=clamp(fin(m.kx),-400,400);b.ky=clamp(fin(m.ky),-400,400);
  if(typeof m.st==='string'&&['stagger','rest','chase','windup','wander'].includes(m.st)){b.state=m.st;b.t=clamp(fin(m.t),0,3)}
  if(Array.isArray(m.f))FIELDS.forEach((k,i)=>{if(m.f[i]!==null)b[k]=m.f[i]});
  const f=unpack(m.fx);if(f)b.fx=f;
  if(b.hp<=0){fell(b);send({k:'kill',id:b.tid,q:seq})}}
/* the other player finished it: your own loot, XP and quest count, if you were near */
function fell(b){if(b.dead)return;b.dead=true;b.hp=0;delete b.fx;b.rt=b.spit?CFG.spitter.respawn:CFG.boar.respawn;shatter(b.x,b.y-7);sfx.die();
  if(P.dead||Math.hypot(P.x-b.x,P.y-b.y)>SHARE)return;
  if(b.spit){dropSpitterLoot(b.x,b.y);bountyKill('spit');gain(CFG.spitter.xp)}else{kills++;dropLoot(b.x,b.y);questKill();bountyKill('boar');gain(CFG.boar.xp)}}

/* ---------- what is sent all the time ---------- */
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const foes=()=>boars.filter(shared).map(b=>[b.tid,r1(b.x),r1(b.y),Math.round(b.hp),b.max,b.state,r2(b.t),b.face,b.dead?1:0,r1(b.rt||0),b.aggro?1:0,r2(b.cx||0),r2(b.cy||0),r1(b.anim||0),pack(b.fx),FIELDS.map(k=>b[k]??null)]);
function beat(){
  const now=Look.art(),line=fast?.readyState==='open'&&now===sentArt?fast:ch;
  /* a slow connection: skip one instead of piling them up, or everything arrives late and in one burst */
  if(!line||line.bufferedAmount>24000)return;
  const m={k:'me',q:++seq,x:r1(P.x),y:r1(P.y),dir:P.dir,s:P.state,t:r2(P.t),a:r2(P.aim),n:P.step,an:r1(P.anim||0),hp:Math.round(P.hp),max:P.max,dead:P.dead?1:0,inv:r2(P.inv),lv:P.lv,c:Classes.id,busy:menu||dialog?1:0};
  if(host())m.foes=foes();try{line.send(JSON.stringify(m))}catch(e){}
  if(now!==sentArt){sentArt=now;const o={};for(const d in now)o[d]=[0,1,3].map(i=>now[d][i].toDataURL());send({k:'art',o})}}
function meet(m){
  if(m.q<=seen)return;seen=fin(m.q);
  if(!mate){mate={...newPlayer(),x:fin(m.x),y:fin(m.y)};say('YOUR FRIEND IS HERE');sfx.up();panel_(false)}
  mate.tx=fin(m.x);mate.ty=fin(m.y);if(Math.hypot(mate.tx-mate.x,mate.ty-mate.y)>70){mate.x=mate.tx;mate.y=mate.ty}
  if(['up','down','left','right'].includes(m.dir))mate.dir=m.dir;
  if(mate.state!==m.s||mate.step!==m.n||m.t<mate.t)mate.t=fin(m.t);
  mate.state=String(m.s);mate.step=clamp(fin(m.n)|0,0,3);mate.aim=fin(m.a);mate.anim=fin(m.an);mate.max=Math.max(1,fin(m.max,100));mate.hp=clamp(fin(m.hp),0,mate.max);mate.inv=Math.max(mate.inv>.3?mate.inv:0,fin(m.inv));mate.lv=clamp(fin(m.lv,1)|0,1,99);mate.cls=COL[m.c]?m.c:'swordsman';mate.busy=!!m.busy;
  if(!!m.dead!==mate.dead){mate.dead=!!m.dead;if(mate.dead){shatter(mate.x,mate.y-9);say('YOUR FRIEND FELL','#ffb0a0')}}
  if(role==='guest'&&Array.isArray(m.foes))m.foes.forEach(q=>puppet(q,seen))}
function puppet(q,n){const b=byId(q[0]);if(!b||n<=b.kq)return;                // kq: it was killed after this was written
  b.tx=fin(q[1],b.x);b.ty=fin(q[2],b.y);b.max=Math.max(1,fin(q[4],1));b.hp=clamp(fin(q[3]),0,b.max);b.state=String(q[5]);b.t=fin(q[6]);b.face=q[7]==='l'?'l':'r';
  const dead=!!q[8];if(dead&&!b.dead)fell(b);if(b.dead&&!dead){b.x=b.tx;b.y=b.ty;b.kx=b.ky=0;sparks(b.x,b.y-7,20,['#bdf6ff','#fff'])}b.dead=dead;b.rt=fin(q[9]);
  b.aggro=!!q[10];b.cx=fin(q[11]);b.cy=fin(q[12]);b.anim=fin(q[13]);const f=unpack(q[14]);if(f)b.fx=f;else delete b.fx;FIELDS.forEach((k,i)=>{b[k]=q[15]?.[i]??undefined})}
function hear(raw){let m;try{m=JSON.parse(raw)}catch(e){return}
  quiet=0;if(m.k==='bye')return left('YOUR FRIEND LEFT');
  if(m.k==='hello'){if(m.v!==VERSION)note2('YOU TWO HAVE DIFFERENT VERSIONS OF THE GAME. RELOAD BOTH.');return}
  if(m.k==='me')meet(m);else if(!mate)return;
  else if(m.k==='hit')struck(m);
  else if(m.k==='kill'){const b=byId(m.id);if(b&&role==='guest'){b.kq=fin(m.q);fell(b)}}
  else if(m.k==='hurt'&&role==='guest')hurtPlayer(clamp(fin(m.d),0,500),fin(m.x),fin(m.y));
  else if(m.k==='shot'&&role==='guest'){const o=m.o||{};shots.push({x:fin(o.x),y:fin(o.y),vx:fin(o.vx),vy:fin(o.vy),t:fin(o.t),...(o.dmg?{dmg:fin(o.dmg)}:{})})}
  else if(m.k==='zone'&&role==='guest'&&m.o)add({...m.o,owner:byId(m.id)});
  else if(m.k==='cancel'&&role==='guest'){const b=byId(m.id);if(b)cancel(b)}
  else if(m.k==='arrow'){const o=m.o||{};flying.push({x:fin(o.x),y:fin(o.y),a:fin(o.a),v:clamp(fin(o.v,300),50,600),left:clamp(fin(o.range,120),0,300),orb:!!o.orb,col:/^#[0-9a-f]{3,6}$/i.test(o.col)?o.col:'#fff'})}
  else if(m.k==='art'){const o={};for(const d of['up','down','left','right'])o[d]=(m.o?.[d]||[]).slice(0,3).map(u=>{const im=new Image();if(String(u).startsWith('data:image/png;base64,'))im.src=u;return im});art=o}
  pump()}

/* ---------- time. A menu, a talk or a hidden window stops one player's game, but never the foes of the other ---------- */
function world(dt){
  const talk=dialog,hp=P.hp;dialog=null;
  for(const b of boars){const d=Skills.tick(b,dt);if(d!==null)updateBoar(b,d)}
  updateShots(dt);updateHazards(dt);Attacks.update(dt);
  if(talk&&(talk.scene||P.hp>=hp))dialog=talk;else if(P.hp<hp&&menu)menu=null}
function pump(){
  const now=performance.now(),dt=Math.min(1.2,(now-last)/1000);last=now;
  if(mate?.away&&now>until)return left('CONNECTION LOST','The connection to your friend was lost and did not come back. You can host or join again.');
  if(!linked())return;
  quiet+=dt;if(quiet>SILENT)return dropped();
  owed=Math.min(1.2,owed+dt);
  while(owed>.12){world(1/60);owed-=1/60}
  const k=1-Math.exp(-16*dt);mate.x+=(mate.tx-mate.x)*k;mate.y+=(mate.ty-mate.y)*k;mate.t+=dt;mate.inv=Math.max(0,mate.inv-dt);
  if(guest())for(const b of boars)if(shared(b)&&!b.dead&&b.tx!==undefined){b.x+=(b.tx-b.x)*k;b.y+=(b.ty-b.y)*k}
  flying=flying.filter(o=>{const s=Math.min(o.left,o.v*dt);o.x+=Math.cos(o.a)*s;o.y+=Math.sin(o.a)*s;return(o.left-=s)>0});
  flush();if((now-lastSend)/1000>=SEND){lastSend=now;beat()}}
update=function(dt){
  stepped=false;base.update(dt);if(boars.some(b=>b.rare||b.boss||b.lord))only();
  if(!linked())return;if(stepped)owed=Math.max(-.05,owed-dt);
  for(const o of Classes.arrows)if(!told.has(o)){told.add(o);send({k:'arrow',o:{x:r1(o.x),y:r1(o.y),a:r2(o.a),v:o.v,range:o.range,orb:!!o.orb,col:o.col}})}
  flush()};
(function loop(){pump();requestAnimationFrame(loop)})();setInterval(pump,250);

/* ---------- drawing the friend ---------- */
function blade(x,y,a,col,len){for(let r=6;r<len;r+=2)R(g,O,x+Math.cos(a)*r-1,y+Math.sin(a)*r-1,4,4);for(let r=6;r<len;r+=2)R(g,r<9?'#8c5a32':col,x+Math.cos(a)*r,y+Math.sin(a)*r,2,2)}
function friend(){
  const m=mate,x=Math.round(m.x),y=Math.round(m.y);if(m.dead)return;shadow(x,y,6);
  const f=['walk','draw','cast'].includes(m.state)?(m.anim|0)%4:['dodge','skill','dual','leap'].includes(m.state)?1:0,im=art?.[m.dir]?.[[0,1,0,2][f]],col=COL[m.cls],c=CFG.combo[Math.min(m.step,CFG.combo.length-1)];
  const swing=m.state==='attack',flip=m.step===1?-1:1,k=clamp((m.t-c.w)/c.a,0,1),a=swing?m.aim+flip*(-c.arc+2*c.arc*k):m.aim,armed=swing||['draw','cast','loose','skill','sweep','dual'].includes(m.state),behind=Math.sin(a)<-.2;
  if(armed&&behind)blade(x,y-8,a,col,18);
  g.globalAlpha=m.inv>0&&m.state==='hurt'&&(time*14|0)%2?.4:1;
  if(im?.complete&&im.naturalWidth)g.drawImage(im,Math.round(x-im.width/2),y-im.height+2);else{R(g,O,x-6,y-20,12,21);R(g,TEAL,x-5,y-19,10,19)}
  g.globalAlpha=1;if(armed&&!behind)blade(x,y-8,a,col,18);
  if(swing&&m.t>=c.w&&m.t<c.w+c.a+.07){for(let u=Math.max(0,k-.6);u<=k;u+=.03){const q=m.aim+flip*(-c.arc+2*c.arc*u);g.globalAlpha=.2+.6*u;R(g,TEAL,x+Math.cos(q)*c.reach,y-8+Math.sin(q)*c.reach,3,3)}g.globalAlpha=1}
  if(m.busy)ctext('...',x,y-42,TEAL)}
function tag(){const m=mate;if(m.dead)return;const x=Math.round(m.x),y=Math.round(m.y)-32;ctext('FRIEND',x,y-3,TEAL);R(g,O,x-12,y+5,24,4);R(g,'#6cbf4a',x-11,y+6,Math.ceil(22*m.hp/m.max),2)}
const scene_=Home.scene;
Home.scene=function(list,seen){scene_(list,seen);if(!linked()||!mate)return;
  if(seen(mate.x,mate.y))list.push({y:mate.y,d:friend},{y:1e6,d:tag});
  for(const o of flying)list.push({y:o.y,d(){if(o.orb){disc(g,O,o.x,o.y,5);disc(g,o.col,o.x,o.y,4)}else for(let i=0;i<9;i+=2)R(g,i?o.col:'#fff',o.x-Math.cos(o.a)*i,o.y-Math.sin(o.a)*i,2,2)}})};
/* where the friend is, when they are out of view */
drawHUD=function(){base.drawHUD();if(!started||menu||dialog)return;
  if(mate?.away){ctext('CONNECTION LOST. GETTING YOUR FRIEND BACK... '+Math.max(0,Math.ceil((until-performance.now())/1000)),VW/2,VH-44,'#ffd45e');return}
  if(!linked()||!mate){ctext('NOT CONNECTED TO A FRIEND',VW/2,VH-44,'#ffb0a0');return}
  if(quiet>1.5)ctext('SLOW CONNECTION...',VW/2,VH-44,'#ffd45e');
  if(mate.dead)return;const[x,y]=Camera.toScreen(mate.x,mate.y-8);if(x>0&&x<VW&&y>0&&y<VH)return;
  const X=clamp(x,16,VW-16),Y=clamp(y,16,VH-46);disc(g,O,X,Y,5);disc(g,TEAL,X,Y,4);ctext('FRIEND',clamp(X,20,VW-20),Y+8,TEAL)};

/* ---------- connecting ---------- */
/* The host waits at the meeting server under a name made of four letters. The friend's game calls that name, the two swap what they need, and then
   talk to each other directly. The meeting server is left as soon as they are connected */
const ICE=[{urls:'stun:stun.l.google.com:19302'}],MEET='wss://0.peerjs.com/peerjs?key=peerjs&version=1.5.5',NAME_='aetherhold-play-',LETTERS='BCDFGHJKLMNPQRSTVWXZ';      // a relay (TURN) needs the user's yes
const HOME_='https://jthephanonxay14.github.io/Aetherhold-play/';           // where the invite link leads when the host plays from a file
const invited=(location.hash.split('=')[1]||'').toUpperCase(),random=(n,from)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>from[v%from.length]).join('');
const TOKEN=random(10,LETTERS);                                            // the same all the time, so the host gets its own code back
let box=null,line=null,ws=null,alive=0,late=0;
const el=(tag,css,txt)=>{const e=document.createElement(tag);e.style.cssText=css;if(txt)e.textContent=txt;return e};
const FONT='font:16px/1.45 system-ui,sans-serif;',BTN_='margin:4px 8px 4px 0;padding:9px 16px;border:2px solid #2b1a22;background:#ffd45e;color:#2b1a22;cursor:pointer;'+FONT+'font-weight:600;';
const note2=s=>{if(line)line.textContent=s;panel_(true)};
function panel_(v){if(box)box.style.display=v?'block':'none'}
function button_(txt,fn){const b=el('button',BTN_,txt);b.onclick=fn;return b}
function show(title,...kids){box.replaceChildren(el('div','font-size:20px;font-weight:700;margin-bottom:6px',title),...kids.map(k=>typeof k==='string'?el('div','margin:6px 0',k):k),line);line.textContent='';panel_(true)}
function build(){box=el('div','position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,90vw);max-height:90vh;overflow:auto;box-sizing:border-box;padding:18px 20px;background:#f6e3b4;border:4px solid #2b1a22;color:#4a2c20;z-index:9;'+FONT);line=el('div','margin-top:6px;color:#a03020;min-height:1.4em');
  for(const e of['keydown','keyup','mousedown','mouseup','wheel'])box.addEventListener(e,x=>x.stopPropagation());document.body.appendChild(box);
  if(/^[A-Z]{4}$/.test(invited))show('Your friend is waiting','You are joining game '+invited+'. You play your own character, and what you earn is saved.',button_('Join your friend',()=>join(invited)),button_('Back',menu_));else menu_()}
function menu_(){stop();show('Play with a friend','You play your own character, and what you earn counts in solo too. Only Floor 1 for now, without its bosses.',button_('Host a game',()=>hostGame()),button_('Join a friend',joinMenu),button_('Play solo',solo))}
/* back to playing alone: the page saves when it goes */
function solo(){hang();SaveSys.persist();location.hash='';location.reload()}
/* the meeting server */
function leave(){clearInterval(alive);clearTimeout(late);clearTimeout(retry);const w=ws;ws=null;if(w)try{w.close()}catch(e){}}
function stop(){leave();hang();role=null}
const DOWN='The meeting server does not answer. Check your internet, or try again in a few minutes.';
function visit(name,on){leave();const w=ws=new WebSocket(MEET+'&id='+name+'&token='+TOKEN);let open=false;
  late=setTimeout(()=>{if(w===ws&&!open){leave();on.fail(DOWN)}},12000);
  w.onmessage=e=>{if(w!==ws)return;let m;try{m=JSON.parse(e.data)}catch(x){return}
    if(m.type==='OPEN'){open=true;clearTimeout(late);alive=setInterval(()=>{if(w.readyState===1)w.send('{"type":"HEARTBEAT"}')},5000);on.open()}
    else if(m.type==='ID-TAKEN'){leave();on.taken?.()}else if(m.type==='ERROR'){leave();on.fail(DOWN)}else on.message(m)};
  w.onclose=()=>{if(w===ws){leave();on.fail(DOWN)}}}
/* the server checks the format of PeerJS's own library and hangs up when a field is missing. talk: the name of this connection, chosen by the friend */
let talk='';
const pass=(type,dst,p)=>ws?.readyState===1&&ws.send(JSON.stringify({type,dst,payload:{sdp:{type:p.localDescription.type,sdp:p.localDescription.sdp},type:'data',connectionId:talk,...(type==='OFFER'?{label:'game',reliable:true,serialization:'binary'}:{})}}));
/* wait until the browser has found its own addresses: then one message each is enough */
const ready=p=>new Promise(ok=>{if(p.iceGatheringState==='complete')return ok();const t=setTimeout(ok,2500);p.onicegatheringstatechange=()=>{if(p.iceGatheringState==='complete'){clearTimeout(t);ok()}}});
const BLOCKED='You found each other, but one of your networks blocks a direct connection.';
function peer(){cut();pc=new RTCPeerConnection({iceServers:ICE});const p=pc;p.onconnectionstatechange=()=>{if(p!==pc)return;const s=p.connectionState;if(s!=='failed'&&s!=='closed')return;
  if(mate)dropped();else{hang();if(role==='guest')stop();note2(BLOCKED)}};return p}
function wire(c){ch=c;const f=fast=pc.createDataChannel('fast',{negotiated:true,id:9,ordered:false,maxRetransmits:0});f.onmessage=e=>{if(fast===f)hear(e.data)};
  c.onopen=()=>{leave();quiet=0;seen=0;send({k:'hello',v:VERSION});last=performance.now();owed=0;sentArt=null;
    if(mate){mate.away=false;for(const b of boars)delete b.kq;say('CONNECTED AGAIN');beat();return}
    if(!started)begin();drops=[];shots=[];Attacks.clear();spawnWorld();P.x=START.x+(role==='guest'?22:0);P.y=START.y;snapCam();beat();panel_(false)};
  c.onmessage=e=>{if(ch===c)hear(e.data)};c.onclose=()=>{if(ch===c&&mate)dropped()}}
/* cut: close the line but remember the friend. hang: say goodbye and forget them */
function cut(){const p=pc,c=ch;pc=ch=fast=null;if(!p)return;if(c?.readyState==='open'){try{c.close()}catch(e){}setTimeout(()=>p.close(),400)}else p.close()}
function hang(){if(mate)send({k:'bye'});cut();mate=null}
function left(s,more){leave();mate=null;cut();role=null;flying=[];hits.clear();art=null;for(const b of boars)delete b.forMate;say(s,'#ffb0a0');menu_();if(more)note2(more)}
/* the line broke, for example because somebody's wifi was gone for a moment. Nobody is sent away: the game goes on, and both meet again under the same code */
function dropped(){if(!mate)return;if(!mate.away){mate.away=true;until=performance.now()+PATIENCE*1000;hits.clear();flying=[];for(const b of boars)delete b.forMate}cut();again()}
function again(wait=0){clearTimeout(retry);retry=setTimeout(()=>{if(mate?.away)(role==='host'?open_:call)(room)},wait)}
addEventListener('pagehide',()=>{if(mate)send({k:'bye'})});
const told_=s=>{if(mate?.away){leave();cut();again(2000);return}stop();note2(s)};
/* host: one click, then wait */
function hostGame(tries=0){stop();delete box.dataset.code;role='host';const code=room=random(4,LETTERS);show('Host a game','Getting your code...',button_('Back',menu_));
  open_(code,()=>tries<5?hostGame(tries+1):told_(DOWN),()=>{const link=(/^https?:/.test(location.protocol)?location.href.split('#')[0]:HOME_)+'#together='+code,copy=button_('Copy invite link',async()=>{let ok=false;try{await navigator.clipboard.writeText(link);ok=true}catch(e){const t=el('textarea','position:fixed;opacity:0');t.value=link;box.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch(x){}t.remove()}copy.textContent=ok?'Link copied':'Send them the code instead'});
      show('Your code',el('div','font-size:44px;font-weight:800;letter-spacing:10px;margin:4px 0;user-select:text',code),'Send your friend this code or the link. The game starts by itself when they join.',copy,button_('Back',menu_));box.dataset.code=code})}
/* stand at the meeting server under that code: for a new game, or to be found again */
function open_(code,taken=()=>told_(DOWN),shown=()=>{}){visit(NAME_+code,{fail:told_,taken,open:shown,
    async message(m){if(m.type!=='OFFER'||!m.payload?.sdp||linked())return;talk=String(m.payload.connectionId||'');line.textContent='Your friend is joining...';
      try{const p=peer();p.ondatachannel=e=>wire(e.channel);await p.setRemoteDescription(m.payload.sdp);await p.setLocalDescription(await p.createAnswer());await ready(p);if(p===pc)pass('ANSWER',m.src,p)}catch(e){cut();line.textContent='That did not work. Ask your friend to try again.'}}})}
/* friend: type the code, or arrive with the link */
function joinMenu(){const i=el('input','display:block;width:170px;box-sizing:border-box;margin:6px 0;padding:6px 10px;border:2px solid #2b1a22;background:#fff8e7;color:#2b1a22;font:800 32px system-ui,sans-serif;letter-spacing:8px;text-transform:uppercase');i.maxLength=4;i.autocomplete='off';i.spellcheck=false;i.setAttribute('aria-label','Code from your friend');
  const go=()=>{const c=i.value.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(c)){line.textContent='The code is four letters.';return}join(c)};i.onkeydown=e=>{if(e.key==='Enter')go()};
  stop();show('Join a friend','Type the four letters your friend sees.',i,button_('Join',go),button_('Back',menu_));i.focus()}
function join(code){stop();role='guest';room=code;show('Joining '+code,'Looking for your friend...',button_('Try again',()=>join(code)),button_('Back',menu_));call(code)}
function call(code){let answered=false;
  visit(NAME_+'friend-'+random(12,LETTERS),{fail:told_,
    async open(){try{const p=peer();wire(p.createDataChannel('game'));await p.setLocalDescription(await p.createOffer());await ready(p);if(p!==pc)return;talk='dc_'+random(10,LETTERS);pass('OFFER',NAME_+code,p);
      late=setTimeout(()=>{if(p===pc&&!linked())told_(answered?BLOCKED:'Your friend does not answer. Is their code still on the screen?')},mate?9000:25000)}catch(e){told_('Something went wrong. Try again.')}},
    async message(m){if(m.src!==NAME_+code)return;if(m.type==='ANSWER'&&!answered&&pc&&m.payload?.sdp){answered=true;try{await pc.setRemoteDescription(m.payload.sdp)}catch(e){told_('Something went wrong. Try again.')}}
      else if(m.type==='EXPIRE'&&!answered)told_('There is no game with the code '+code+'. Check the letters, and that your friend still has it on the screen.')}})}

/* the save is loaded as always; only the place is another one, whatever floor you were on. Your spawn point stays what it was */
function start(){if(floor2.state.on)floor2.leave();P.x=START.x;P.y=START.y;spawnWorld();snapCam();build()}
return{on:true,start,solo,get asking(){return!started},hostGame,join,get code(){return box?.dataset.code},get says(){return box?.innerText},get linked(){return linked()},get role(){return role},get mate(){return mate},get art(){return art},get flying(){return flying},hang};
})();
