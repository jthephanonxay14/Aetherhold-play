"use strict";
/* mastery.js: the skills of levels 11, 14 and 17, three per class. Load AFTER brook.js and BEFORE camera.js.
   Names, levels, damage, cooldown and cost are in DEF in skills.js, like every other skill. CAST there calls Mastery.cast. This file runs and draws them. */
window.Mastery=(function(){
const O='#2b1a22',f2=window.floor2,dmg=(id,k=1)=>Skills.dmgOf(id)*k,here=(x,y)=>Classes.zoneOf(x,y)===Classes.zoneOf(P.x,P.y);
/* TUNING, in seconds and pixels */
const GUARD={time:.95,r:46},LEAP={reach:92,time:.4,r:44,high:34},TRAP={life:16,foot:15,r:36},STORM={n:9,gap:.12},PULL={r:62,time:.9,speed:95,burst:42},FALLS={n:5,step:30,gap:.13,wait:.45,r:25},BELL={r:42,gap:.7,heal:.02},DAWN={time:10,back:.3},
  ECHO={time:8,wait:.24,share:.45},TALLY={time:8,share:.35},PRISM={time:8,gap:42,half:42,spread:.2,share:.4},GIVE={time:10,every:.45,r:62,per:3,top:60};      // per: damage for each percent of your HP that is healed
let guard=0,leap=null,trap=null,storm=null,wells=[],falls=[],bells=[],dawn=0,rings=[],echo=0,echoes=[],tally=null,wall=null,give=0,owed=0,giveT=0,again=false;
const quiet=()=>{echo=0;echoes=[];tally=wall=null;give=owed=0;guard=0;leap=trap=storm=null;wells=[];falls=[];bells=[];dawn=0;rings=[]};
const ring=(x,y,r,col,dur=.35)=>rings.push({x,y,r,col,t:0,dur});
const big=e=>e.boss||e.lord||e.boss2||e.elite;
const around=(x,y,r,fn)=>{for(const e of[...boars])if(!e.dead&&Math.hypot(e.x-x,e.y-y)<r+e.r*.6&&here(e.x,e.y))fn(e,Math.atan2(e.y-y,e.x-x))};
/* one blow of a skill that is not cast from the body: marks foes as shot, so slow ones answer */
const blow=(e,n,kb,a,type,dur,heavy=true)=>{if(Classes.ranged())e.shot=3;Skills.strike(e,n,kb,a,type,dur,heavy)};

const CAST={
  stillWater(){guard=GUARD.time;P.state='guard';P.t=0;ring(P.x,P.y-6,24,'#8fd8ff',.3);beep(520,.3,'sine',.05,160)},
  skyBreaker(){const s=Classes.spot(),d=Math.hypot(s.x-P.x,s.y-P.y)||1,k=Math.min(1,LEAP.reach/d);leap={t:0,vx:(s.x-P.x)*k/LEAP.time,vy:(s.y-P.y)*k/LEAP.time};P.state='leap';P.t=0;P.inv=Math.max(P.inv,LEAP.time+.15);dust(P.x,P.y,14);beep(260,.35,'triangle',.07,520)},
  tangleTrap(){trap={x:P.x,y:P.y,t:TRAP.life,set:.35};dust(P.x,P.y,8,'#6f9a52');beep(300,.12,'square',.04,-90)},
  swallowStorm(){storm={n:STORM.n,t:0};beep(980,.2,'triangle',.05,400)},
  deepPull(){const s=Classes.spot();if(!s.ok)return;wells.push({x:s.x,y:s.y,t:0});beep(110,.9,'sine',.08,160)},
  cometTrail(a){for(let i=0;i<FALLS.n;i++){const x=P.x+Math.cos(a)*(34+i*FALLS.step),y=P.y+Math.sin(a)*(34+i*FALLS.step);falls.push({x,y,t:-i*FALLS.gap,ok:here(x,y)})}beep(1500,.6,'sine',.05,-900)},
  tollingLight(){const s=Classes.spot();bells.push({x:s.x,y:s.y,ok:s.ok,t:.35,n:0});beep(330,.4,'sine',.05,60)},
  secondDawn(){dawn=DAWN.time;ring(P.x,P.y-6,26,'#ffb0c8',.5);sparks(P.x,P.y-10,24,['#ffb0c8','#ffe9a0','#fff'],70);beep(440,.6,'sine',.06,440)},
  afterimage(){echo=ECHO.time;ring(P.x,P.y-6,24,'#9fd0ff',.4);for(let i=0;i<3;i++)ghosts.push({x:P.x+(i-1)*9,y:P.y,dir:P.dir,t:-i*.06,blue:true});beep(700,.25,'triangle',.05,350)},
  lastTally(a){const b=Classes.mark(a);if(!b)return;tally={b,t:TALLY.time,n:0};ring(b.x,b.y-8,24,'#ffd45e',.4);beep(1100,.1,'square',.04,200);beep(620,.25,'triangle',.05,-120)},
  prismWall(a){wall={x:P.x+Math.cos(a)*PRISM.gap,y:P.y+Math.sin(a)*PRISM.gap,a,t:PRISM.time};sparks(wall.x,wall.y-10,20,['#ff9ac0','#ffe9a0','#8fd8ff'],70);beep(900,.5,'sine',.05,600)},
  lightReturned(){give=GIVE.time;owed=0;ring(P.x,P.y-6,GIVE.r,'#ffe9a0',.5);beep(523,.5,'sine',.06,260)}};
function cast(id,a){CAST[id](a)}

/* ---------- running them ---------- */
function land(){leap=null;P.state='post';P.t=CFG.skill.recover-.26;shake=Math.max(shake,8);dust(P.x,P.y,26,'#c9a27a');ring(P.x,P.y,LEAP.r,'#ffe08a',.4);ring(P.x,P.y,LEAP.r*.6,'#fff',.3);beep(64,.45,'square',.09,-28);
  around(P.x,P.y,LEAP.r,(e,a)=>blow(e,dmg('skyBreaker'),260,a,'stun',.8))}
function answer(){guard=0;P.state='post';P.t=CFG.skill.recover-.2;P.inv=Math.max(P.inv,.7);hitstop=Math.max(hitstop,.09);shake=Math.max(shake,6);
  ring(P.x,P.y-6,GUARD.r,'#8fd8ff',.35);ring(P.x,P.y-6,GUARD.r*.65,'#fff',.28);sparks(P.x,P.y-10,30,['#8fd8ff','#fff'],150);beep(1250,.12,'square',.05,300);beep(760,.3,'triangle',.06,500);num(P.x,P.y-30,'BLOCKED','#8fd8ff',false);
  around(P.x,P.y,GUARD.r,(e,a)=>blow(e,dmg('stillWater'),220,a,'stun',1.4))}
function snap(){const s=trap;trap=null;sparks(s.x,s.y-4,26,['#8cc152','#c9a27a','#fff'],110);ring(s.x,s.y,TRAP.r,'#8cc152',.35);beep(200,.18,'square',.06,-90);shake=Math.max(shake,4);
  around(s.x,s.y,TRAP.r,(e,a)=>{const h=e.hp;blow(e,dmg('tangleTrap'),10,a,'stun',1.4);if(e.hp<h&&!e.dead)Skills.apply(e,'bleed',5)})}
function run(dt){
  if(guard>0&&P.state!=='guard')guard=0;
  if(guard>0&&(guard-=dt)<=0){guard=0;P.state='idle';Skills.ease('stillWater',.5)}      // nobody came: half the wait back
  if(leap){if(P.state!=='leap')leap=null;else{leap.t+=dt;move(P,leap.vx*dt,leap.vy*dt);if(leap.t>=LEAP.time)land()}}
  if(trap){trap.t-=dt;trap.set-=dt;if(trap.t<=0||Math.hypot(P.x-trap.x,P.y-trap.y)>600)trap=null;else if(trap.set<=0&&boars.some(e=>!e.dead&&!e.prop&&Math.hypot(e.x-trap.x,e.y-trap.y)<TRAP.foot+e.r*.5))snap()}
  if(storm){if(P.dead||P.state==='hurt')storm=null;else if((storm.t-=dt)<=0){storm.t+=STORM.gap;const i=STORM.n-storm.n,a=aimMouse();P.aim=a;P.dir=face(a);
    Classes.shoot({a:a+[0,.07,-.07,.03,-.03,.1,-.1,.05,0][i%9],dmg:dmg('swallowStorm'),v:430,range:165,kb:36,pierce:1,col:'#7fb8ff'});beep(820+i*30,.05,'triangle',.035,-250);if(--storm.n<=0)storm=null}}
  wells=wells.filter(w=>{w.t+=dt;if(w.t<PULL.time){around(w.x,w.y,PULL.r,e=>{if(e.prop||big(e)||f2.E[e.type]?.heavy||e.type==='golem')return;const d=Math.hypot(w.x-e.x,w.y-e.y);if(d>7)move(e,(w.x-e.x)/d*PULL.speed*dt,(w.y-e.y)/d*PULL.speed*dt)});return true}
    shake=Math.max(shake,6);sparks(w.x,w.y-4,40,['#b184ff','#d9c2ff','#fff'],170);ring(w.x,w.y,PULL.burst,'#b184ff',.35);beep(80,.4,'square',.08,-30);around(w.x,w.y,PULL.burst,(e,a)=>blow(e,dmg('deepPull'),150,a,'slow',2.5));return false});
  falls=falls.filter(q=>{q.t+=dt;if(q.t<FALLS.wait)return true;shake=Math.max(shake,3);sparks(q.x,q.y-3,16,['#ffd45e','#ff9b3a','#fff'],120);ring(q.x,q.y,FALLS.r,'#ffb45e',.25);beep(150,.14,'square',.045,-60);if(q.ok)around(q.x,q.y,FALLS.r,(e,a)=>blow(e,dmg('cometTrail'),90,a));return false});
  bells=bells.filter(b=>{if((b.t-=dt)>0)return true;b.t+=BELL.gap;b.n++;ring(b.x,b.y,BELL.r,'#ffe9a0',.5);ring(b.x,b.y,BELL.r*.6,'#fff',.4);beep(392,.7,'sine',.07,-6);beep(784,.5,'sine',.035,-6);let hit=false;
    if(b.ok)around(b.x,b.y,BELL.r,(e,a)=>{blow(e,dmg('tollingLight'),60,a,'slow',2);if(!e.prop)hit=true});if(hit)Classes.heal(BELL.heal);return b.n<3});
  if(dawn>0)dawn=Math.max(0,dawn-dt);
  if(echo>0)echo=Math.max(0,echo-dt);
  echoes=echoes.filter(q=>{if((q.t-=dt)>0)return true;if(q.b.dead||Math.hypot(q.b.x-P.x,q.b.y-P.y)>110)return false;again=true;Classes.zap(q.b,q.dmg,0,q.a,{soft:true});again=false;Skills.ring(30,'#9fd0ff',.18,q.a,.8);ghosts.push({x:P.x-Math.cos(q.a)*8,y:P.y-Math.sin(q.a)*8,dir:P.dir,t:0,blue:true});return false});
  if(tally){const q=tally,b=q.b;if(b.dead||!boars.includes(b))tally=null;else if((q.t-=dt)<=0){tally=null;ring(b.x,b.y-8,30,'#ffd45e',.35);ring(b.x,b.y-8,18,'#fff',.28);sparks(b.x,b.y-12,30,['#ffd45e','#fff'],140);beep(180,.35,'square',.08,-80);shake=Math.max(shake,6);if(q.n>0)blow(b,q.n*(TALLY.share+.05*Skills.rank('lastTally'))/atkMul(),60,Math.atan2(b.y-P.y,b.x-P.x))}}
  if(wall){const w=wall,c=Math.cos(w.a),s=Math.sin(w.a),side=(x,y)=>(x-w.x)*c+(y-w.y)*s,off=(x,y)=>Math.abs((y-w.y)*c-(x-w.x)*s);if((w.t-=dt)<=0||Math.hypot(P.x-w.x,P.y-w.y)>400)wall=null;else{
    for(const o of[...Classes.arrows]){if(!o.orb||o.split)continue;const d=side(o.x,o.y+8);if(o.was!==undefined&&o.was*d<=0&&off(o.x,o.y+8)<PRISM.half+4){o.split=1;for(const q of[-1,1])Classes.arrows.push({...o,a:o.a+q*PRISM.spread,dmg:o.dmg*(PRISM.share+.05*Skills.rank('prismWall')),hit:new Set(o.hit),col:q<0?'#ff9ac0':'#8fd8ff'});beep(1500,.08,'sine',.035,300)}o.was=d}
    for(const l of[shots,f2.state.shots])for(let i=l.length-1;i>=0;i--){const o=l[i],d=side(o.x,o.y);if(off(o.x,o.y)<PRISM.half+3&&(Math.abs(d)<5||o.was_*d<0)){sparks(o.x,o.y-4,6,['#ffe9a0','#fff'],60);l.splice(i,1);beep(1200,.05,'sine',.03,-200)}else o.was_=d}}}
  if(give>0){give=Math.max(0,give-dt);if((giveT-=dt)<=0){giveT=GIVE.every;if(owed>.2){const n=Math.min(GIVE.top,owed*GIVE.per*(1+.15*Skills.rank('lightReturned')));owed=0;let hit=false;around(P.x,P.y,GIVE.r,(e,a)=>{if(e.prop)return;Classes.zap(e,n,0,a,{soft:true});sparks(e.x,e.y-10,5,['#ffe9a0','#fff'],50);hit=true});if(hit){ring(P.x,P.y-6,GIVE.r,'#ffe9a0',.3);beep(990,.1,'sine',.035,200)}}}}
  rings=rings.filter(r=>(r.t+=dt)<r.dur)}

const base={update,hurtPlayer,hurtBoar,drawPlayer,respawn};
/* AFTERIMAGE repeats what a swing did, LAST TALLY counts everything the marked foe takes */
hurtBoar=function(b,dmg,kb,a,...r){const hp=b.hp,swing=echo>0&&!again&&P.state==='attack'&&kb>0&&dmg>1&&!b.prop,out=base.hurtBoar(b,dmg,kb,a,...r),d=hp-b.hp;if(d>0){if(tally?.b===b)tally.n+=d;if(swing&&!b.dead)echoes.push({b,t:ECHO.wait,dmg:dmg*(ECHO.share+.05*Skills.rank('afterimage')),a})}return out};
/* Classes.heal tells this file about every bit of healing, also what goes to waste at full HP. k is a share of max HP */
function healed(k){if(give>0)owed+=k*100}
update=function(dt){base.update(dt);if(menu||dialog||hitstop>0)return;if(P.dead){if(guard||leap||storm||trap||wells.length||bells.length||echo||tally||wall||give)quiet();return}run(dt)};
/* a guard stops the blow. SECOND DAWN lends a great deal of HP for the length of the hit, so armor and shields still count, and takes it back */
hurtPlayer=function(d,x,y){
  if(guard>0&&P.inv<=0&&!P.dead){answer();return}
  if(!(dawn>0)||P.dead||P.inv>0)return base.hurtPlayer(d,x,y);
  const LEND=1e6;P.hp+=LEND;base.hurtPlayer(d,x,y);P.hp-=LEND;if(P.hp>0)return;
  dawn=0;P.hp=Math.round(P.max*(DAWN.back+.05*Skills.rank('secondDawn')));P.inv=1.6;ring(P.x,P.y-6,60,'#ffb0c8',.7);ring(P.x,P.y-6,40,'#fff',.5);sparks(P.x,P.y-10,50,['#ffb0c8','#ffe9a0','#fff'],150);num(P.x,P.y-34,'SECOND DAWN','#ffb0c8',true);beep(523,.6,'triangle',.08,520);sfx.up()};
respawn=function(){quiet();base.respawn()};

/* ---------- drawing ---------- */
drawPlayer=function(...a){
  if(!leap)return base.drawPlayer(...a);
  const h=Math.round(Math.sin(Math.min(1,leap.t/LEAP.time)*Math.PI)*LEAP.high);shadow(P.x,P.y,7);g.save();g.translate(0,-h);base.drawPlayer(...a);g.restore()};
const oval=(x,y,r,col,step=.12,w=2)=>{for(let a=0;a<TAU;a+=step)R(g,col,x+Math.cos(a)*r,y+Math.sin(a)*r*.62,w,w)};
function fx(){
  if(trap){const s=trap,x=Math.round(s.x),y=Math.round(s.y);g.globalAlpha=s.t<3&&(time*6|0)%2?.4:.9;oval(x,y,11,O,.3,3);oval(x,y,11,'#6f9a52',.3,2);for(let i=0;i<6;i++){const a=i*TAU/6;R(g,O,x+Math.cos(a)*11-1,y+Math.sin(a)*7-4,3,5);R(g,'#c8f0a0',x+Math.cos(a)*11,y+Math.sin(a)*7-4,1,4)}g.globalAlpha=1}
  if(guard>0){const k=guard/GUARD.time,y=P.y-9;g.globalAlpha=.16;disc(g,'#8fd8ff',P.x,y,18,16);g.globalAlpha=.85;for(let a=0;a<TAU*k;a+=.13)R(g,(a*8|0)%3?'#8fd8ff':'#fff',P.x+Math.cos(a-1.57)*19-1,y+Math.sin(a-1.57)*17-1,2,2);g.globalAlpha=1}
  if(leap){const e=1-leap.t/LEAP.time,x=P.x+leap.vx*e*LEAP.time,y=P.y+leap.vy*e*LEAP.time;g.globalAlpha=.5;oval(x,y,LEAP.r,'#ffe08a');g.globalAlpha=1}
  for(const w of wells){const k=w.t/PULL.time;g.globalAlpha=.3;disc(g,'#3a2468',w.x,w.y,14+k*8|0,9+k*5|0);g.globalAlpha=.8;for(let i=0;i<26;i++){const u=(i/26+time*1.4)%1,a=i*2.4+u*3.5,r=PULL.r*(1-u);R(g,i%3?'#b184ff':'#e8d9ff',w.x+Math.cos(a)*r,w.y+Math.sin(a)*r*.62,2,2)}g.globalAlpha=1;disc(g,'#120a20',w.x,w.y,6+k*3|0,4+k*2|0)}
  for(const q of falls){if(q.t<0)continue;const k=q.t/FALLS.wait;g.globalAlpha=.3+.4*k;oval(q.x,q.y,FALLS.r,'#ffb45e',.22);g.globalAlpha=1;const h=(1-k)*130,x=q.x+h*.35,y=q.y-h;for(let i=0;i<7;i++)R(g,i<2?'#ffd45e':i<4?'#ff9b3a':'#c9402f',x+i*2-2,y-i*5-3,4-i*.4,5);disc(g,'#fff6c2',x,y,3,3)}
  for(const b of bells){const sw=Math.round(Math.sin(b.t*9)*2),x=Math.round(b.x)+sw,y=Math.round(b.y)-34;g.globalAlpha=.35;oval(b.x,b.y,BELL.r,'#ffe9a0',.2);g.globalAlpha=.25;disc(g,'#ffe9a0',x,y+4,16,16);g.globalAlpha=.95;R(g,O,x-3,y-9,7,5);disc(g,O,x,y,8,7);R(g,O,x-10,y+4,21,6);disc(g,'#ffd45e',x,y,7,6);R(g,'#ffd45e',x-8,y+3,17,3);R(g,'#c98a2a',x-9,y+6,19,3);R(g,'#fff6c2',x-4,y-4,2,7);R(g,'#c98a2a',x-1,y+10,3,3);g.globalAlpha=1}
  for(const r of rings){const k=r.t/r.dur,q=r.r*(.4+.6*k);g.globalAlpha=1-k*k;oval(r.x,r.y,q,r.col,.08,3);g.globalAlpha=1}
  if(echo>0){g.globalAlpha=echo<2&&(time*6|0)%2?.2:.6;for(let i=0;i<4;i++){const a=time*3+i*TAU/4;R(g,i%2?'#9fd0ff':'#fff',P.x+Math.cos(a)*12-1,P.y-8+Math.sin(a)*8,2,4)}g.globalAlpha=1}
  if(tally){const b=tally.b,y=Math.round(b.y-(b.fxH||26)-20+Math.sin(time*4)*1.5),x=Math.round(b.x),k=tally.t/TALLY.time;g.globalAlpha=.8;oval(b.x,b.y,b.r+7,'#ffd45e',.3);g.globalAlpha=1;R(g,O,x-8,y-2,17,9);R(g,'#5a3a26',x-7,y-1,15,7);const n=Math.min(5,1+(1-k)*5|0);for(let i=0;i<n;i++)i<4?R(g,'#ffe9a0',x-5+i*3,y,1,5):R(g,'#ff9b3a',x-6,y+2,13,1)}
  if(wall){const w=wall,c=-Math.sin(w.a),s=Math.cos(w.a),f=w.t<1.5&&(time*8|0)%2?.35:.8,K=['#ff9ac0','#ffd45e','#a5e27a','#8fd8ff','#c9a0ff'];for(let i=-PRISM.half;i<=PRISM.half;i+=3){const x=w.x+c*i,y=w.y+s*i,h=20-Math.abs(i)*.16;g.globalAlpha=f*.55;R(g,K[((i+PRISM.half)/17+time*2|0)%5],x-1,y-h,3,h);g.globalAlpha=f;R(g,'#fff',x-1,y-h,3,1);R(g,'#fff',x-1,y-1,3,1)}g.globalAlpha=1}
  if(give>0){g.globalAlpha=give<2&&(time*6|0)%2?.2:.5;for(let i=0;i<10;i++){const a=time*.9+i*TAU/10;R(g,i%2?'#ffe9a0':'#fff',P.x+Math.cos(a)*GIVE.r-1,P.y-4+Math.sin(a)*GIVE.r*.62-1,2,2)}g.globalAlpha=1}
  if(dawn>0){g.globalAlpha=dawn<2&&(time*6|0)%2?.3:.8;for(let i=0;i<3;i++){const a=time*2+i*TAU/3;R(g,'#ffb0c8',P.x+Math.cos(a)*13-1,P.y-6+Math.sin(a)*5-1,3,3);R(g,'#fff',P.x+Math.cos(a)*13,P.y-6+Math.sin(a)*5,1,1)}g.globalAlpha=1}}
return{cast,fx,quiet,healed,get lights(){return[...(trap?[[trap.x,trap.y,26]]:[]),...wells.map(w=>[w.x,w.y,PULL.r+16]),...falls.filter(q=>q.t>=0).map(q=>[q.x,q.y,FALLS.r+18]),...bells.map(b=>[b.x,b.y-10,BELL.r+20]),...(wall?[[wall.x,wall.y-8,PRISM.half+22]]:[]),...(give>0?[[P.x,P.y-6,GIVE.r+20]]:[])]},
  get guard(){return guard},get dawn(){return dawn},get busy(){return{echo,tally,wall,give,trap:!!trap,leap:!!leap,storm:!!storm,wells:wells.length,falls:falls.length,bells:bells.length}}};
})();
