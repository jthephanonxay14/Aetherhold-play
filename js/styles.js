"use strict";
/* styles.js: one special style each for the Archer, the Mage and the Healer, what two swords (dual.js) are for the Swordsman. Load AFTER dual.js and BEFORE feel.js.
   User's rule: a style is a NEW WAY TO PLAY, not a stronger one. Played well it deals about what the ordinary weapon deals; played badly, less. Measure again after any change.
   UNLOCKED BY SECRET QUESTS (hollows.js): the Healer's on Floor 3, the Archer's on Floor 5. NOTHING UNLOCKS THE MAGE'S YET: a later quest calls Styles.unlock('mage').
   Until a style is unlocked, no menu, hint or skill list mentions it.
   To try one: index.html#crossbows, #orbit or #ribbon. Trials, nothing done in them is saved.
   The weapon in hand still counts: its level is your ATK and its trait works here too. The player stays in 'idle' or 'walk' while fighting, so everything here runs beside the ordinary states.
   TWIN CROSSBOWS (Archer): run and shoot at full speed, six bolts, then reload. A press at the right moment loads at once.
   STAR ORBIT (Mage): hold to gather orbs that circle you, strike what they touch and stop shots. Tap to send them all.
   RIBBON OF LIGHT (Healer): hold and walk to draw a ribbon. Close a loop around foes to strike them and heal. */
window.Styles=(function(){
const O='#2b1a22',f2=window.floor2,HASH={'#crossbows':'archer','#orbit':'mage','#ribbon':'healer'},trialOf=HASH[location.hash];
/* TUNING. Damage is before ATK, times in seconds, sizes in pixels */
const BOLT={mag:6,gap:.16,dmg:6,last:16,range:112,v:360,reload:.95,from:.42,to:.64,good:1.12,storm:.105};
const ORBIT={max:5,first:.3,gap:.42,r:22,touch:3.5,again:.55,dmg:13,burst:15,v:250,range:140,keep:14,slow:.72};
const RIB={hold:.17,step:4,len:310,life:4.6,dmg:68,full:1.7,heal:.055,more:.02,top:.1,lash:9,lashCd:.45,area:380};
const NAME={archer:['ONE BOW','TWIN CROSSBOWS'],mage:['STAFF ONLY','STAR ORBIT'],healer:['MACE ONLY','LIGHT RIBBON']};
const HOW={archer:['HOLD TO SHOOT WHILE YOU RUN. SIX BOLTS.','TAP IN THE GREEN PART TO RELOAD AT ONCE.'],mage:['HOLD TO GATHER ORBS. TAP TO SEND THEM.','THEY HURT WHAT THEY TOUCH AND STOP SHOTS.'],healer:['HOLD AND WALK TO DRAW A RIBBON.','CLOSE A LOOP AROUND FOES. TAP FOR A LASH.']};
const blank=()=>({archer:{open:false,on:false},mage:{open:false,on:false},healer:{open:false,on:false}});
let S=blank(),lent=null;      // lent: the class whose style a hidden place lends for now (hollows.js). Never saved, and it unlocks nothing
const me=()=>Classes.id,mine=()=>S[me()],on=c=>{const s=mine();return!!s&&(s.open&&s.on||lent===me())&&(!c||c===me())},T=t=>Equip.trait(t);
const indoors=()=>P.x>2900||P.x<-7980&&P.x>-12000,free=()=>P.state==='idle'||P.state==='walk';
let bolts,orbs,rib,last=null;
function quiet(){bolts={n:BOLT.mag,cd:0,load:0,tried:false,good:false,hand:1,idle:0,ready:0,storm:0,shots:0};orbs={list:[],hold:0,spin:0,wide:0,shell:0,saved:0,hit:new Map(),down:false};
  rib={pts:[],hold:0,down:false,since:9,gold:0,cd:0,loops:[],cages:[],count:0,lash:0,lashA:0}}
quiet();
const pip=(f,v=.05,d=.07)=>beep(f,d,'triangle',v,-200);

/* ---------- TWIN CROSSBOWS ---------- */
function bolt(){const b=bolts,storm=b.storm>0,end=!storm&&b.n===1,k=b.good?BOLT.good:1,a=aimMouse();P.aim=a;b.hand*=-1;b.ready=2.2;b.idle=0;
  const o=storm?{dmg:Skills.dmgOf('boltStorm'),col:'#ffd45e'}:end?{dmg:BOLT.last*k,big:true,kb:130,pierce:T('pierce')?2:1,...(T('chill')?{type:'slow',dur:1.5}:{}),col:'#ffd45e'}:{dmg:BOLT.dmg*k*(T('snap')?1.12:1),col:b.good?'#a5e27a':'#cfe8f4'};
  Classes.shoot({a:a+rand(-.03,.03),v:BOLT.v,range:BOLT.range,kb:26,soft:!o.big,bolt:1,...o});if(end&&T('twin')&&++b.shots%3===0)Classes.shoot({a:a+.12,v:BOLT.v,range:BOLT.range,kb:60,bolt:1,dmg:BOLT.last*.5,col:'#7fe8dc'});
  pip(end?420:560+b.hand*40,end?.06:.04);if(end){shake=Math.max(shake,2);if(T('fetch'))Classes.arrows[Classes.arrows.length-1].drop=true}if(!storm){b.n--;if(!b.n)reload()}b.cd=storm?BOLT.storm:BOLT.gap*(T('quick')?.92:1)*(T('steady')?P.state==='idle'?.92:1.04:1)}
function reload(){const b=bolts;if(b.load||b.n===BOLT.mag)return;b.load=.0001;b.tried=false;b.good=false;beep(240,.06,'square',.03,60)}
/* Gutterlight Bow: a spent bolt goes straight back into the magazine, two for one */
function fetch(){const b=bolts;b.n=Math.min(BOLT.mag,b.n+2);b.load=0;b.ready=1.5}
function loaded(good){const b=bolts;b.n=BOLT.mag;b.load=0;b.good=good;b.cd=.05;if(good){beep(980,.12,'sine',.06,420);sparks(P.x,P.y-12,10,['#a5e27a','#fff'],70);num(P.x,P.y-30,'PERFECT','#a5e27a',false)}else beep(320,.06,'square',.03,120)}
function crossbows(dt){const b=bolts;b.cd=Math.max(0,b.cd-dt);b.ready=Math.max(0,b.ready-dt);b.storm=Math.max(0,b.storm-dt);
  if(b.load){b.ready=Math.max(b.ready,.5);if((b.load+=dt/(BOLT.reload*(T('quick')?.88:1)))>=1)loaded(false)}
  else if(b.n<BOLT.mag&&(b.idle+=dt)>1.1)reload();
  if(indoors()||!free())return;
  if(held('attack')&&(!b.load||b.storm>0)&&!b.cd)bolt();
  if(b.ready>0){P.aim=aimMouse();P.dir=face(P.aim)}}
/* a press while loading: in the marked part of the bar the bows are ready at once, anywhere else the chance is gone until next time */
function press_(){const b=bolts;if(b.load&&!b.tried&&b.load>.06){b.tried=true;if(b.load>=BOLT.from&&b.load<=BOLT.to)loaded(true);else beep(130,.09,'square',.03,-30)}}

/* ---------- STAR ORBIT ---------- */
const reach=()=>orbs.wide>0?ORBIT.r+30*Math.min(1,(3-orbs.wide)*4,orbs.wide*4):ORBIT.r;
const seat=i=>{const a=orbs.spin+i*TAU/Math.max(1,orbs.list.length),r=reach();return{x:P.x+Math.cos(a)*r,y:P.y-8+Math.sin(a)*r*.78}};
function gather(n){for(;n-->0&&orbs.list.length<ORBIT.max;)orbs.list.push({t:ORBIT.keep});pip(500+orbs.list.length*90,.045,.12)}
function send(){const n=orbs.list.length;if(!n)return;const a=aimMouse();P.aim=a;P.dir=face(a);
  for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.075;Classes.shoot({a:a+o,dmg:ORBIT.dmg,v:ORBIT.v-Math.abs(i-(n-1)/2)*14,range:ORBIT.range,kb:50,soft:i>0,r:ORBIT.burst*(T('wide')?1.25:Classes.fifth()?1.9:1),orb:3,col:T('well')?'#ffc25a':'#a58bff',well:T('well'),ripple:T('ripple')?1.4:0,linger:T('linger')&&i===n>>1})}
  orbs.list=[];orbs.hold=0;beep(700,.18,'triangle',.06,-420)}
function pop(i){const p=seat(i);orbs.list.splice(i,1);sparks(p.x,p.y,9,['#a58bff','#fff'],70);pip(900,.04)}
function orbit(dt){const o=orbs,h=held('attack')&&!indoors();o.spin+=dt*(o.wide>0?5.2:3.1);o.wide=Math.max(0,o.wide-dt);o.shell=Math.max(0,o.shell-dt);o.list=o.list.filter(q=>(q.t-=dt)>0);
  if(h&&free()){o.hold+=dt;if(o.list.length<ORBIT.max&&o.hold>=ORBIT.first&&(o.cast=(o.cast??ORBIT.gap)+dt)>=ORBIT.gap){o.cast=0;gather(1)}P.aim=aimMouse();P.dir=face(P.aim)}
  else if(!h){if(o.down&&o.hold<ORBIT.first*.75&&free())send();o.hold=0;o.cast=ORBIT.gap-.12}
  o.down=h;
  for(const[b,t]of o.hit)if(t<=dt)o.hit.delete(b);else o.hit.set(b,t-dt);
  if(!o.list.length)return;
  const far=o.wide>0;
  for(let i=0;i<o.list.length;i++){const p=seat(i);
    for(const b of[...boars])if(!b.dead&&!o.hit.has(b)&&Math.hypot(b.x-p.x,b.y-(b.boss2||b.boss||b.lord?14:8)-p.y)<b.r+4&&Classes.zoneOf(b.x,b.y)===Classes.zoneOf(P.x,P.y)){o.hit.set(b,ORBIT.again);Classes.zap(b,far?Skills.dmgOf('wideOrbit'):ORBIT.touch,far?90:30,Math.atan2(b.y-P.y,b.x-P.x),{soft:!far})}
    /* an orb stops one shot and is gone */
    for(const list of[f2.state.on?f2.state.shots:shots]){const k=list.findIndex(s=>Math.hypot(s.x-p.x,s.y-p.y)<9);if(k>=0){list.splice(k,1);pop(i);i--;break}}}}
/* the shell: an orb takes a blow meant for you */
function spare(){const o=orbs;if(!(me()==='mage'&&on()&&o.shell>0&&o.saved>0&&o.list.length))return false;o.saved--;pop(o.list.length-1);P.inv=Math.max(P.inv,.6);num(P.x,P.y-28,'BLOCKED','#d9c2ff',false);beep(1200,.2,'sine',.06,-500);shake=Math.max(shake,3);if(!o.saved)o.shell=0;return true}

/* ---------- RIBBON OF LIGHT ---------- */
const cross=(a,b,c,d)=>{const u=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);return u(a,b,c)*u(a,b,d)<0&&u(c,d,a)*u(c,d,b)<0};
const within=(poly,x,y)=>{let k=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)k=!k}return k};
const size=p=>{let s=0;for(let i=0,j=p.length-1;i<p.length;j=i++)s+=p[j].x*p[i].y-p[i].x*p[j].y;return Math.abs(s/2)};
/* everything caught in a closed loop. dmg before ATK, k: how much of the healing counts */
function close(poly,dmg,k,o={}){const inIt=boars.filter(b=>!b.dead&&Classes.zoneOf(b.x,b.y)===Classes.zoneOf(P.x,P.y)&&[[0,0],[-.5,0],[.5,0],[0,-.6],[0,.4]].some(([u,v])=>within(poly,b.x+u*b.r,b.y+v*b.r))),cx=poly.reduce((n,p)=>n+p.x,0)/poly.length,cy=poly.reduce((n,p)=>n+p.y,0)/poly.length,gold=rib.gold>0;
  rib.loops.push({poly,t:0,gold});beep(660,.25,'sine',.05,440);if(!inIt.length)return;
  for(const b of inIt)Classes.zap(b,dmg,40,Math.atan2(cy-b.y,cx-b.x),{big:true,...o});shake=Math.max(shake,3);
  const real=inIt.filter(b=>!b.prop).length;if(real&&k)Classes.heal(Math.min(RIB.top,RIB.heal+RIB.more*(T('crowd')?1.5:1)*(real-1))*k*(gold?1.5:1),true)}
/* the ribbon reaches the player's feet. Crossing an older part of it closes a loop */
function lay(x,y){const p=rib.pts,n={x,y,t:RIB.life},l=p[p.length-1];if(l&&Math.hypot(l.x-x,l.y-y)<RIB.step)return;
  if(l)for(let i=p.length-6;i>0;i--)if(cross(l,n,p[i-1],p[i])){const poly=[...p.slice(i),n];if(size(poly)<RIB.area)break;
    const k=Math.min(1,rib.since/RIB.full);rib.since=0;rib.pts=[n];const slow=T('toll')&&++rib.count%3===0;return close(poly,RIB.dmg*k*(k>.5&&Classes.answer()?1.6:1)*(rib.gold>0?1+(.35*(1+.15*Skills.rank('goldenThread'))):1),k,slow?{type:'slow',dur:1.5}:{})}
  p.push(n);let sum=0;for(let i=p.length-1;i>0;i--){sum+=Math.hypot(p[i].x-p[i-1].x,p[i].y-p[i-1].y);if(sum>RIB.len){rib.pts=p.slice(i);break}}}
function cut(){if(rib.pts.length>3)for(const p of rib.pts)if(Math.random()<.4)sparks(p.x,p.y,1,['#ffe9a0','#fff'],40);rib.pts=[]}
function lash(){if(rib.cd>0)return;rib.cd=RIB.lashCd;const a=aimMouse();P.aim=a;P.dir=face(a);rib.lash=.2;rib.lashA=a;sfx.swing();Skills.area(36,1,a,(b,x)=>{if(Classes.zoneOf(b.x,b.y)===Classes.zoneOf(P.x,P.y))Classes.zap(b,RIB.lash,70,x)})}
function ribbon(dt){const r=rib,h=held('attack')&&!indoors();r.since+=dt;r.gold=Math.max(0,r.gold-dt);r.cd=Math.max(0,r.cd-dt);r.lash=Math.max(0,r.lash-dt);
  if(h&&(free()||P.state==='dodge')){r.hold+=dt;if(r.hold>RIB.hold)lay(P.x,P.y)}else if(!h){if(r.down&&r.hold<=RIB.hold&&free())lash();r.hold=0}
  r.down=h;const fade=h?1:5;r.pts=r.pts.filter(p=>(p.t-=dt*fade)>0);r.loops=r.loops.filter(l=>(l.t+=dt)<.45);
  r.cages=r.cages.filter(c=>{c.t+=dt;if(c.t<.6)return true;const poly=ringOf(c,1);close(poly,Skills.dmgOf('lightCage'),0,{type:'stun',dur:.9});return false});
  if(r.pts.length>4)for(const b of boars){if(b.dead||b.prop||b.boss||b.lord||b.boss2||b.fx?.slow?.t>.3)continue;if(r.pts.some(p=>Math.abs(p.x-b.x)<b.r&&Math.abs(p.y-b.y)<b.r*.7))Skills.apply(b,'slow',1)}}
const ringOf=(c,k)=>{const l=[];for(let a=0;a<TAU*k;a+=.22)l.push({x:c.x+Math.cos(a-1.57)*c.r,y:c.y+Math.sin(a-1.57)*c.r*.85});return l};

/* ---------- the nine skills. Numbers are in DEF in skills.js ---------- */
const CAST={
  windmill(){const n=12;for(let i=0;i<n;i++)Classes.shoot({a:P.aim+i*TAU/n,dmg:Skills.dmgOf('windmill'),v:320,range:92,kb:150,bolt:1,big:i%3===0,col:'#ffd45e'});bolts.ready=2.2;Skills.ring(30,'#ffd45e',.3);beep(700,.25,'triangle',.06,-300);shake=Math.max(shake,3)},
  rollLoad(a){const[x,y]=moveInput(),d=x||y?Math.atan2(y,x):a+Math.PI;P.state='dodge';P.t=0;P.dx=Math.cos(d);P.dy=Math.sin(d);P.inv=Math.max(P.inv,.32);P.kx=P.ky=0;dust(P.x,P.y,8);sfx.dodge();loaded(true)},
  boltStorm(){bolts.storm=4;bolts.load=0;bolts.ready=4;Skills.ring(24,'#ffd45e',.4);beep(420,.4,'sawtooth',.05,500)},
  wideOrbit(){gather(Math.max(0,3-orbs.list.length));orbs.wide=3;orbs.hit.clear();for(const o of orbs.list)o.t=ORBIT.keep;beep(480,.4,'sine',.06,500)},
  starShell(){gather(Math.max(0,3-orbs.list.length));orbs.shell=7;orbs.saved=3;for(const o of orbs.list)o.t=ORBIT.keep;Skills.ring(24,'#d9c2ff',.5);beep(880,.4,'sine',.06,-200)},
  conjunction(a){const n=orbs.list.length;orbs.list=[];Classes.shoot({a,dmg:Skills.dmgOf('conjunction')*n,v:190,range:150,kb:220,r:24+n*4,orb:3+n,big:true,col:'#d9c2ff'});shake=Math.max(shake,4);beep(260,.5,'sawtooth',.05,300)},
  silkStep(a){const x=P.x,y=P.y;P.inv=Math.max(P.inv,.35);for(let i=0;i<9;i++){ghosts.push({x:P.x,y:P.y,dir:P.dir,t:i*-.01});if(move(P,Math.cos(a)*9,Math.sin(a)*9))break;lay(P.x,P.y)}rib.hold=RIB.hold+.01;P.state='idle';P.t=0;sparks(x,y-8,12,['#ffe9a0','#fff'],70);beep(620,.2,'sine',.06,600)},
  goldenThread(){rib.gold=8;Skills.ring(26,'#ffd45e',.5);beep(520,.5,'sine',.06,520)},
  lightCage(){const s=Classes.spot();if(s.ok)rib.cages.push({x:s.x,y:s.y,r:34,t:0});beep(760,.5,'sine',.05,300)}};
/* what a skill needs before it can be used. Text = why not */
const cannot=id=>!on()?'A SMITH CAN SET YOU UP WITH '+(NAME[me()]?.[1]||'THAT'):id==='conjunction'&&orbs.list.length<2?'GATHER TWO ORBS FIRST':null;

/* ---------- hooks ---------- */
const base={attack,updatePlayer,hurtPlayer,drawPlayer,update,respawn,drawHUD};
attack=function(){if(!on())return base.attack();if(!P.dead&&!dialog&&me()==='archer')press_()};
updatePlayer=function(dt){const c=me()+on();if(c!==last){last=c;quiet()}base.updatePlayer(dt);if(!on()||P.dead||dialog)return;
  if(orbs.list.length<ORBIT.max&&me()==='mage'&&held('attack')&&P.state==='walk'&&orbs.hold>ORBIT.first){const[x,y]=moveInput(),k=(1-ORBIT.slow)*CFG.player.speed*Equip.speedMul()*dt;move(P,-x*k,-y*k)}      // gathering takes some of your pace
  ({archer:crossbows,mage:orbit,healer:ribbon})[me()](dt)};
hurtPlayer=function(d,x,y){if(!on()||P.inv>0||P.dead)return base.hurtPlayer(d,x,y);if(spare())return;const h=P.hp;base.hurtPlayer(d,x,y);if(P.hp<h){if(me()==='healer')cut();if(me()==='mage'&&orbs.list.length)pop(0)}};
respawn=function(){quiet();base.respawn()};
/* ---------- drawing ---------- */
const LOOK=()=>({starterbow:['#a8713f','#d9b27c'],reedbow:['#5d8f3e','#c8f0a0'],tuskbow:['#7a3f2c','#fff3d6'],thornbow:['#5a3468','#ff8ab0'],mistbow:['#7f98ab','#7fe8dc'],heronbow:['#5f7f9c','#ffffff'],duskbow:['#4a4478','#ffd45e'],spokebow:['#5a6f94','#e8785a']}[Equip.weaponId()]||['#a8713f','#d9b27c']);
/* one small crossbow in the hand at x, y */
function xbow(x,y,a,kick=0){const c=Math.cos(a),s=Math.sin(a),[w,hi]=LOOK();x-=c*kick;y-=s*kick;for(const[col,b]of[[O,1],[w,0]]){for(let i=-2;i<8;i++)R(g,col,x+c*i-b,y+s*i-b,2+b*2,2+b*2);for(let u=-5;u<=5;u++){const f=6-u*u*.12;R(g,col,x+c*f-s*u-b,y+s*f+c*u-b,2+b*2,2+b*2)}}
  for(const u of[-5,5])R(g,hi,x+c*3-s*u,y+s*3+c*u,2,2);for(let i=1;i<5;i++)for(const u of[-1,1])R(g,'#f6efe0',x+c*(3-i*.4)-s*u*i,y+s*(3-i*.4)+c*u*i,1,1);R(g,'#e8edf4',x+c*8,y+s*8,2,2)}
const old={rest:Classes.rest,draw:Classes.draw};
Classes.rest=(hx,hy,up)=>{if(!on())return old.rest(hx,hy,up);if(me()==='archer'){if(bolts.ready>0)return;for(const s of[-1,1]){const x=hx+s*(up?6:7);R(g,O,x-3,hy+4,6,8);R(g,LOOK()[0],x-2,hy+5,4,6);R(g,LOOK()[1],x-3,hy+5,6,2)}return}
  if(me()==='mage'&&orbs.hold>.08||me()==='healer'&&rib.hold>RIB.hold)return;old.rest(hx,hy,up)};
Classes.draw=(hx,hy,a)=>{if(!on('archer'))return old.draw(hx,hy,a);xbow(hx+Math.cos(a)*7-Math.sin(a)*4,hy+Math.sin(a)*7+Math.cos(a)*4,a);xbow(hx+Math.cos(a)*7+Math.sin(a)*4,hy+Math.sin(a)*7-Math.cos(a)*4,a)};
function hands(){const hx=Math.round(P.x),hy=Math.round(P.y)-8;if(!free())return null;
  if(me()==='archer'&&bolts.ready>0)return()=>{const a=P.aim,c=Math.cos(a),s=Math.sin(a),low=bolts.load?.5:0;for(const h of[-1,1])xbow(hx+c*6-s*h*5,hy+s*5+c*h*4+(low?3:0),a+low*h*.6,bolts.hand===h&&bolts.cd>.08?2:0)};
  if(me()==='mage'&&orbs.hold>.08)return()=>old.draw(hx+(P.dir==='left'?-6:6),hy+1,-Math.PI/2+(P.dir==='left'?-.2:.2));
  if(me()==='healer'&&rib.hold>RIB.hold)return()=>old.draw(hx,hy,P.dir==='left'?Math.PI-.3:P.dir==='up'?-1.2:P.dir==='down'?1.9:.3);return null}
drawPlayer=function(){if(P.dead||!on())return base.drawPlayer();const h=hands(),back=P.dir==='up';if(h&&back)h();base.drawPlayer();if(h&&!back)h()};
/* a strip of light through points */
function strip(p,n,gold,alpha=1){for(let i=1;i<n;i++){const a=p[i-1],b=p[i],d=Math.hypot(b.x-a.x,b.y-a.y),m=Math.max(1,Math.ceil(d/2));for(let k=0;k<m;k++){const x=a.x+(b.x-a.x)*k/m,y=a.y+(b.y-a.y)*k/m-1+Math.sin(i*.6+time*5);g.globalAlpha=alpha*Math.min(1,(b.t??2)/.8)*.45;R(g,gold?'#ff9b3a':'#ffd45e',x-3,y-2,6,5);g.globalAlpha=alpha*Math.min(1,(b.t??2)/.8);R(g,gold?'#ffe45e':'#fff6d0',x-1,y-1,3,2)}}g.globalAlpha=1}
/* world layer, called by Skills.draw */
function fx(){if(P.dead||!on())return;
  if(me()==='archer'){const b=bolts,x=Math.round(P.x),y=Math.round(P.y)+8;if(b.storm>0){R(g,O,x-15,y,30,4);R(g,'#ffd45e',x-14,y+1,Math.ceil(28*b.storm/4),2);return}
    if(b.load){R(g,O,x-17,y-1,34,6);R(g,'#5a4638',x-16,y,32,4);if(!b.tried)R(g,'#6cbf4a',x-16+32*BOLT.from,y,32*(BOLT.to-BOLT.from),4);R(g,'#fff',x-16+Math.min(30,32*b.load),y-1,2,6);return}
    if(b.ready>0||b.n<BOLT.mag)for(let i=0;i<BOLT.mag;i++){R(g,O,x-15+i*5,y,4,5);R(g,i>=b.n?'#6b5040':i===0?'#ffd45e':b.good?'#a5e27a':'#cfe8f4',x-14+i*5,y+1,2,3)}return}
  if(me()==='mage'){orbs.list.forEach((o,i)=>{const p=seat(i),q=o.t<2&&(time*8|0)%2;for(let k=1;k<4;k++){const a=orbs.spin+i*TAU/orbs.list.length-k*.16,r=reach();g.globalAlpha=.4-k*.1;disc(g,'#a58bff',P.x+Math.cos(a)*r,P.y-8+Math.sin(a)*r*.78,3-k*.6|0)}
      g.globalAlpha=q?.4:1;disc(g,O,p.x,p.y,4);disc(g,orbs.shell>0?'#e8dcff':'#a58bff',p.x,p.y,3);R(g,'#fff',p.x-1,p.y-2,2,2);g.globalAlpha=1});
    if(orbs.shell>0){g.globalAlpha=orbs.shell<1.5&&(time*8|0)%2?.2:.55;for(let a=0;a<TAU;a+=.22)R(g,'#d9c2ff',P.x-1+Math.cos(a-time)*15,P.y-9+Math.sin(a-time)*16,2,2);g.globalAlpha=1}return}
  const r=rib;strip(r.pts,r.pts.length,r.gold>0);
  if(r.hold>RIB.hold&&r.pts.length){const l=r.pts[r.pts.length-1];strip([l,{x:P.x,y:P.y,t:2}],2,r.gold>0)}
  for(const c of r.cages){const p=ringOf(c,Math.min(1,c.t/.55));strip(p,p.length,false);g.globalAlpha=.12;disc(g,'#ffe9a0',c.x,c.y,c.r,c.r*.85|0);g.globalAlpha=1}
  for(const l of r.loops){const k=l.t/.45,ys=l.poly.map(p=>p.y),y0=Math.min(...ys),y1=Math.max(...ys);g.globalAlpha=.5*(1-k);      // the closed loop lights up
    for(let y=Math.floor(y0/3)*3;y<y1;y+=3){const xs=[];for(let i=0,j=l.poly.length-1;i<l.poly.length;j=i++){const a=l.poly[i],b=l.poly[j];if((a.y>y)!==(b.y>y))xs.push((b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)R(g,l.gold?'#ffd45e':'#fff3c4',xs[i],y,xs[i+1]-xs[i],3)}
    g.globalAlpha=1;strip([...l.poly,l.poly[0]],l.poly.length+1,l.gold,1-k)}
  if(r.lash>0){const k=1-r.lash/.2;for(let i=0;i<16;i++){const u=i/16,a=r.lashA-1+2*k*u,d=8+u*28;g.globalAlpha=1-k*.6;R(g,'#ffd45e',P.x+Math.cos(a)*d-2,P.y-9+Math.sin(a)*d-1,4,4);R(g,'#fff',P.x+Math.cos(a)*d-1,P.y-9+Math.sin(a)*d,2,2)}g.globalAlpha=1}
  if(r.gold>0){g.globalAlpha=.6;for(let i=0;i<6;i++){const u=(time*.8+i/6)%1;R(g,'#ffd45e',P.x+Math.sin(i*2.4)*9,P.y-u*24,2,2)}g.globalAlpha=1}}
/* for the hotbar */
function icon_(x,y){const c=me();if(c==='archer'){const k=LOOK()[0];for(const s of[-1,1]){for(let i=0;i<9;i++)R(g,O,x+s*(i-3)-1,y+4-i,3,3);for(let i=0;i<9;i++)R(g,k,x+s*(i-3),y+5-i,2,1);for(let u=-3;u<=3;u++)R(g,LOOK()[1],x+s*(4-Math.abs(u)*.3)+u*.7-1,y-3+u*.8*s,2,2)}return}
  if(c==='mage'){disc(g,'#7a4fd0',x,y,2);for(let i=0;i<5;i++){const a=i*TAU/5-1.57;disc(g,O,x+Math.cos(a)*7,y+Math.sin(a)*6,3);disc(g,'#a58bff',x+Math.cos(a)*7,y+Math.sin(a)*6,2)}return}
  for(let a=0;a<TAU*.93;a+=.12){const q=6+1.4*Math.sin(a*2);R(g,'#c98a2a',x+Math.cos(a)*q-1,y+Math.sin(a)*q-1,3,3)}for(let a=0;a<TAU*.93;a+=.12){const q=6+1.4*Math.sin(a*2);R(g,'#ffe9a0',x+Math.cos(a)*q,y+Math.sin(a)*q-1,1,2)}R(g,'#fff',x-1,y-1,3,3)}
/* pictures of the nine skills. L: a box relative to the middle of the cell */
const ART={windmill(L){for(let i=0;i<8;i++){const a=i*TAU/8;for(let r=3;r<9;r++)L(r>6?'#c9402f':'#e8b13a',Math.cos(a)*r-1,Math.sin(a)*r-1,2,2)}L('#8a5230',-2,-2,4,4)},
  rollLoad(L){for(let a=.4;a<5.2;a+=.16)L('#4f8038',Math.cos(a)*7-1,Math.sin(a)*7-1,3,3);L('#4f8038',2,-9,5,5);for(const p of[-3,0,3])L('#c98a2a',p-1,-3,2,7)},
  boltStorm(L){for(const[x,y]of[[-8,-6],[-5,-1],[-8,4],[0,-4],[1,2]]){L('#c98a2a',x,y,8,2);L('#c9402f',x+7,y-1,2,4)}},
  wideOrbit(L){for(let a=0;a<TAU;a+=.35)L('#b8a4ee',Math.cos(a)*8,Math.sin(a)*8,1,1);for(let i=0;i<4;i++){const a=i*TAU/4+.5;L('#7a4fd0',Math.cos(a)*8-2,Math.sin(a)*8-2,5,5);L('#fff',Math.cos(a)*8-1,Math.sin(a)*8-1,2,2)}},
  starShell(L){L('#7a4fd0',-6,-7,12,9);L('#7a4fd0',-4,2,8,3);L('#7a4fd0',-2,5,4,2);L('#d9c2ff',-4,-5,8,6);L('#fff',-1,-5,2,7);L('#fff',-3,-3,6,2)},
  conjunction(L){for(let i=0;i<5;i++){const a=i*TAU/5;for(let r=5;r<9;r++)L('#a58bff',Math.cos(a)*r-1,Math.sin(a)*r-1,2,2)}L('#7a4fd0',-4,-4,9,9);L('#fff',-2,-2,5,5)},
  silkStep(L){for(let i=0;i<14;i++)L(i>9?'#fff':'#e8b13a',-8+i*1.1,3-Math.sin(i*.5)*4,2,3);L('#8a5230',4,-7,4,4);L('#8a5230',3,-3,5,5)},
  goldenThread(L){L('#8a5230',-5,-8,10,3);L('#8a5230',-5,5,10,3);for(let i=0;i<5;i++)L(i%2?'#ffd45e':'#e8953a',-4,-5+i*2,8,2);L('#e8953a',4,1,4,1);L('#e8953a',7,1,1,6)},
  lightCage(L){for(let a=0;a<TAU;a+=.2)L('#e8b13a',Math.cos(a)*8-1,Math.sin(a)*7-1,2,2);for(const x of[-5,-1,3])L('#e8b13a',x,-6,2,12);L('#c0392b',-2,-1,4,4)}};

/* ---------- switching. Only the smiths' weapon page calls style(): changing means a visit to one of them (user's rule) ---------- */
function style(v){const s=mine();if(!s?.open||s.on===v)return;s.on=v;quiet();beep(v?760:480,.1,'triangle',.05,200);save()}
/* what a later quest calls. It does not switch the style on. Safe to call twice */
function unlock(c){if(!S[c]||S[c].open)return;S[c]={open:true,on:false};save()}
function load(d){S=blank();for(const c in S)if(d?.[c]){S[c].open=!!d[c].open;S[c].on=S[c].open&&!!d[c].on}quiet()}
const SKILLS={archer:['windmill','rollLoad','boltStorm','longshot'],mage:['wideOrbit','starShell','conjunction','blink'],healer:['silkStep','goldenThread','lightCage','mendingBreath']};
function startTrial(){const c=trialOf;Classes.load({id:c,picked:true,locked:Classes.locked});S[c]={open:true,on:true};Skills.swap();Skills.state.slots.splice(0,4,...SKILLS[c]);quiet();banner={s:'TRIAL: NOTHING IS SAVED',t:-2,small:true,col:'#a8e6ff'}}
drawHUD=function(){base.drawHUD();if(!trialOf||!started||menu||dialog||P.dead||!on())return;HOW[me()].forEach((l,i)=>text(l,6,VH-20+i*9,'#fff8e7',O))};
return{on,within,lend(c){lent=c},fetch,style,unlock,load,reset:()=>load(null),save:()=>JSON.parse(JSON.stringify(S)),startTrial,trialOf,CAST,ART,cannot,fx,icon:icon_,NAME,HOW,SKILLS,get open(){return!!mine()?.open},get bolts(){return bolts},get orbs(){return orbs},get ribbon(){return rib},BOLT,ORBIT,RIB,
  get lights(){if(!on())return[];if(me()==='mage')return orbs.list.length?[[P.x,P.y-8,reach()+22]]:[];if(me()==='healer')return[...rib.pts.filter((p,i)=>i%7===0).map(p=>[p.x,p.y,20]),...rib.cages.map(c=>[c.x,c.y,48])];return[]}};
})();
