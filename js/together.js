"use strict";
/* together.js: a TEST of two players on Floor 1. Load AFTER creator.js and BEFORE save.js.
   It only does anything in index.html#together, and nothing is saved in there.
   HOW IT WORKS. One player hosts. The host's game runs the foes. The friend's game shows those foes (puppets) and reports its own hits.
   Everybody works out their own damage taken, armor, loot, XP and quests, so nobody has to race for anything.
   CONNECTION. Straight from one browser to the other (WebRTC), set up by sending two codes by hand. One outside service,
   agreed to by the user: Google's free public STUN server. It tells each browser its own internet address, and sees nothing of the game. */
window.Together=(function(){
if(location.hash!=='#together')return{on:false};
/* TUNING. LEVEL: both start here, so neither is far ahead. SHARE: how close you must be to a kill to get your own loot and XP */
const LEVEL=5,SHARE=340,SEND=1/20,O='#2b1a22',TEAL='#7fe8dc',VERSION=1,FIELDS=['steel','grit','calm','go'];
const COL={swordsman:'#dfe6f2',archer:'#a5e27a',mage:'#c9a0ff',healer:'#ffd45e'};
let role=null,pc=null,ch=null,mate=null,art=null,sentArt=null,flying=[],hits=new Map(),told=new WeakSet(),owed=0,last=performance.now(),lastSend=0,stepped=false,puppetTime=0;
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
const closed=()=>{menu=null;say('CLOSED IN THIS TEST','#ffb0a0')};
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
  if(host()){base.hurtBoar(b,...a);note_(b,was-b.hp);if(b.dead&&!wasDead)send({k:'kill',id:b.tid});return}
  if(b.dead)return;
  /* the friend's game must not let a foe die by itself: lend it health for the length of the blow */
  const LEND=1e6;b.hp=was+LEND;base.hurtBoar(b,...a);const d=was+LEND-b.hp;b.hp=Math.max(1,was-d);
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
  if(b.hp<=0){fell(b);send({k:'kill',id:b.tid})}}
/* the other player finished it: your own loot, XP and quest count, if you were near */
function fell(b){if(b.dead)return;b.dead=true;b.hp=0;delete b.fx;b.rt=b.spit?CFG.spitter.respawn:CFG.boar.respawn;shatter(b.x,b.y-7);sfx.die();
  if(P.dead||Math.hypot(P.x-b.x,P.y-b.y)>SHARE)return;
  if(b.spit){dropSpitterLoot(b.x,b.y);bountyKill('spit');gain(CFG.spitter.xp)}else{kills++;dropLoot(b.x,b.y);questKill();bountyKill('boar');gain(CFG.boar.xp)}}

/* ---------- what is sent all the time ---------- */
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const foes=()=>boars.filter(shared).map(b=>[b.tid,r1(b.x),r1(b.y),Math.round(b.hp),b.max,b.state,r2(b.t),b.face,b.dead?1:0,r1(b.rt||0),b.aggro?1:0,r2(b.cx||0),r2(b.cy||0),r1(b.anim||0),pack(b.fx),FIELDS.map(k=>b[k]??null)]);
function beat(){
  const m={k:'me',x:r1(P.x),y:r1(P.y),dir:P.dir,s:P.state,t:r2(P.t),a:r2(P.aim),n:P.step,an:r1(P.anim||0),hp:Math.round(P.hp),max:P.max,dead:P.dead?1:0,inv:r2(P.inv),lv:P.lv,c:Classes.id,busy:menu||dialog?1:0};
  if(host())m.foes=foes();send(m);
  const now=Look.art();if(now!==sentArt){sentArt=now;const o={};for(const d in now)o[d]=[0,1,3].map(i=>now[d][i].toDataURL());send({k:'art',o})}}
function meet(m){
  if(!mate){mate={...newPlayer(),x:fin(m.x),y:fin(m.y)};say('YOUR FRIEND IS HERE');sfx.up();panel_(false)}
  mate.tx=fin(m.x);mate.ty=fin(m.y);if(Math.hypot(mate.tx-mate.x,mate.ty-mate.y)>70){mate.x=mate.tx;mate.y=mate.ty}
  if(['up','down','left','right'].includes(m.dir))mate.dir=m.dir;
  if(mate.state!==m.s||mate.step!==m.n||m.t<mate.t)mate.t=fin(m.t);
  mate.state=String(m.s);mate.step=clamp(fin(m.n)|0,0,3);mate.aim=fin(m.a);mate.anim=fin(m.an);mate.max=Math.max(1,fin(m.max,100));mate.hp=clamp(fin(m.hp),0,mate.max);mate.inv=Math.max(mate.inv>.3?mate.inv:0,fin(m.inv));mate.lv=clamp(fin(m.lv,1)|0,1,99);mate.cls=COL[m.c]?m.c:'swordsman';mate.busy=!!m.busy;
  if(!!m.dead!==mate.dead){mate.dead=!!m.dead;if(mate.dead){shatter(mate.x,mate.y-9);say('YOUR FRIEND FELL','#ffb0a0')}}
  if(role==='guest'&&Array.isArray(m.foes))m.foes.forEach(puppet)}
function puppet(q){const b=byId(q[0]);if(!b)return;
  b.tx=fin(q[1],b.x);b.ty=fin(q[2],b.y);b.max=Math.max(1,fin(q[4],1));b.hp=clamp(fin(q[3]),0,b.max);b.state=String(q[5]);b.t=fin(q[6]);b.face=q[7]==='l'?'l':'r';
  const dead=!!q[8];if(b.dead&&!dead){b.x=b.tx;b.y=b.ty;b.kx=b.ky=0;sparks(b.x,b.y-7,20,['#bdf6ff','#fff'])}b.dead=dead;b.rt=fin(q[9]);
  b.aggro=!!q[10];b.cx=fin(q[11]);b.cy=fin(q[12]);b.anim=fin(q[13]);const f=unpack(q[14]);if(f)b.fx=f;else delete b.fx;FIELDS.forEach((k,i)=>{b[k]=q[15]?.[i]??undefined})}
function hear(raw){let m;try{m=JSON.parse(raw)}catch(e){return}
  if(m.k==='hello'){if(m.v!==VERSION)note2('YOU TWO HAVE DIFFERENT VERSIONS OF THE GAME. RELOAD BOTH.');return}
  if(m.k==='me')meet(m);else if(!mate)return;
  else if(m.k==='hit')struck(m);
  else if(m.k==='kill'){const b=byId(m.id);if(b&&role==='guest')fell(b)}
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
  const now=performance.now(),dt=Math.min(1.2,(now-last)/1000);last=now;if(!linked())return;
  if(!mate)  {if((now-lastSend)/1000>=SEND){lastSend=now;beat()}return}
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
  if(!linked()||!mate){ctext('TWO-PLAYER TEST: NOT CONNECTED',VW/2,VH-44,'#ffb0a0');return}
  if(mate.dead)return;const[x,y]=Camera.toScreen(mate.x,mate.y-8);if(x>0&&x<VW&&y>0&&y<VH)return;
  const X=clamp(x,16,VW-16),Y=clamp(y,16,VH-46);disc(g,O,X,Y,5);disc(g,TEAL,X,Y,4);ctext('FRIEND',clamp(X,20,VW-20),Y+8,TEAL)};

/* ---------- connecting ---------- */
const ICE=[{urls:'stun:stun.l.google.com:19302'}];                           // one helper only. Another service, or a relay (TURN), needs the user's yes
let box=null,line=null;
const el=(tag,css,txt)=>{const e=document.createElement(tag);e.style.cssText=css;if(txt)e.textContent=txt;return e};
const FONT='font:16px/1.45 system-ui,sans-serif;',BTN_='margin:4px 8px 4px 0;padding:9px 16px;border:2px solid #2b1a22;background:#ffd45e;color:#2b1a22;cursor:pointer;'+FONT+'font-weight:600;';
const note2=s=>{if(line)line.textContent=s;panel_(true)};
function panel_(v){if(box)box.style.display=v?'block':'none'}
function button_(txt,fn){const b=el('button',BTN_,txt);b.onclick=fn;return b}
function area(ph,ro){const t=el('textarea','display:block;width:100%;box-sizing:border-box;height:74px;margin:6px 0;padding:6px;border:2px solid #2b1a22;background:#fff8e7;color:#2b1a22;font:12px monospace;resize:none');t.placeholder=ph;t.readOnly=!!ro;t.setAttribute('aria-label',ph);if(ro)t.onfocus=()=>t.select();return t}
function copier(t){const b=button_('Copy code',async()=>{t.focus();t.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}if(!ok)try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){}b.textContent=ok?'Copied':'Press Ctrl + C'});return b}
function show(title,...kids){box.replaceChildren(el('div','font-size:20px;font-weight:700;margin-bottom:6px',title),...kids.map(k=>typeof k==='string'?el('div','margin:6px 0',k):k),line);line.textContent='';panel_(true)}
function build(){box=el('div','position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(460px,90vw);max-height:90vh;overflow:auto;box-sizing:border-box;padding:18px 20px;background:#f6e3b4;border:4px solid #2b1a22;color:#4a2c20;z-index:9;'+FONT);line=el('div','margin-top:6px;color:#a03020;min-height:1.4em');
  for(const e of['keydown','keyup','mousedown','mouseup','wheel'])box.addEventListener(e,x=>x.stopPropagation());document.body.appendChild(box);menu_()}
function menu_(){show('Two-player test','Floor 1 only. Nothing you do in here is saved. One of you hosts, the other joins.',button_('Host a game',hostGame),button_('Join a friend',joinGame),'You swap two codes to connect. They contain your internet address, so only send them to people you trust.')}
const code=(kind,d)=>'AETHER-'+kind+'-'+btoa(JSON.stringify(d));
function read(kind,s){s=s.replace(/\s+/g,'');const m=s.match(/^AETHER-([HJ])-(.+)$/);if(!m)throw'That is not a whole code. Copy all of it and try again.';if(m[1]!==kind)throw kind==='J'?'That is your own code. Paste the one your friend sent back.':'That code is an answer. Ask your friend for the code from "Host a game".';
  try{const d=JSON.parse(atob(m[2]));if(!d.sdp)throw 0;return d}catch(e){throw'That code is damaged. Copy all of it and try again.'}}
/* wait until the browser has found its own addresses: then one code is enough */
const ready=p=>new Promise(ok=>{if(p.iceGatheringState==='complete')return ok();const t=setTimeout(ok,2500);p.onicegatheringstatechange=()=>{if(p.iceGatheringState==='complete'){clearTimeout(t);ok()}}});
function peer(){hang();pc=new RTCPeerConnection({iceServers:ICE});const p=pc;p.onconnectionstatechange=()=>{if(p!==pc)return;if(p.connectionState==='failed'){lost();note2('Could not reach each other. Start again with new codes. If it keeps failing, one of your networks blocks this kind of connection.')}else if(p.connectionState==='closed')lost()};return p}
function wire(c){ch=c;c.onopen=()=>{send({k:'hello',v:VERSION});if(!started)begin();last=performance.now();owed=0;drops=[];shots=[];Attacks.clear();spawnWorld();P.x=START.x+(role==='guest'?22:0);P.y=START.y;snapCam();sentArt=null;beat();panel_(false)};c.onmessage=e=>hear(e.data);c.onclose=()=>{if(ch===c)lost()}}
function hang(){const p=pc,c=ch;pc=ch=null;mate=null;try{c?.close();p?.close()}catch(e){}}
function lost(){if(!pc&&!mate)return;const was=!!mate;hang();role=null;flying=[];hits.clear();art=null;if(was){for(const b of boars)delete b.forMate;say('YOUR FRIEND LEFT','#ffb0a0');menu_()}}
async function offer(){role='host';const p=peer();wire(p.createDataChannel('game'));await p.setLocalDescription(await p.createOffer());await ready(p);return code('H',p.localDescription)}
async function answer(s){const d=read('H',s);role='guest';const p=peer();p.ondatachannel=e=>wire(e.channel);await p.setRemoteDescription(d);await p.setLocalDescription(await p.createAnswer());await ready(p);return code('J',p.localDescription)}
const accept=async s=>pc.setRemoteDescription(read('J',s));
const fail=e=>note2(typeof e==='string'?e:'Something went wrong. Start again with new codes.');
async function hostGame(){show('Host a game','Making your code...');try{const s=await offer(),mine=area('Your code',true),theirs=area('Paste the code your friend sends back');mine.value=s;
  show('Host a game','1. Copy this code and send it to your friend.',mine,copier(mine),'2. Paste the code they send back, then press Connect.',theirs,button_('Connect',()=>{accept(theirs.value).then(()=>{line.textContent='Connecting...'}).catch(fail)}),button_('Back',()=>{hang();role=null;menu_()}))}catch(e){fail(e)}}
function joinGame(){const theirs=area('Paste the code from your friend');
  show('Join a friend','1. Paste the code your friend sent you.',theirs,button_('Next',async()=>{try{const s=await answer(theirs.value),mine=area('Your code',true);mine.value=s;show('Join a friend','2. Copy this code and send it back. The game starts when your friend presses Connect.',mine,copier(mine),button_('Back',()=>{hang();role=null;menu_()}))}catch(e){fail(e)}}),button_('Back',menu_))}

function startTrial(){const m=SaveSys.compose().main;setProgress({...m,lv:LEVEL,xp:0,hp:0,inv:{...m.inv,potion:Math.max(5,inv.potion||0)}});if(floor2.state.on)floor2.leave();P.x=START.x;P.y=START.y;spawnWorld();snapCam();build()}
return{on:true,startTrial,offer,answer,accept,get linked(){return linked()},get role(){return role},get mate(){return mate},get art(){return art},get flying(){return flying},hang};
})();
