"use strict";
/* grit.js: why you cannot stand on a foe and hit it until it falls. Load AFTER feel.js (it has to be the outermost hurtBoar) and BEFORE returns.js.
   1. STEEL: an ordinary foe can be interrupted by one combo. Then it stands firm for a moment: hits do half damage, stuns fail, and nothing stops its attack. Once that attack is over it is open again. A broken orange ring shows it.
   2. BODIES are solid: walking or fighting inside a foe pushes you out. Rolls and dashes still go through.
   3. SHOVE: bosses and named foes that you stay close to for too long strike the ground around them, with a warning.
   4. SLING: bosses and named foes that are shot from afar throw stones back, at you and at where you are going. So a bow or a staff has to keep moving too.
   The other two parts are in skills.js: RUSH (a short pause between two skills) and FIRM (a foe that was stunned cannot be stunned again at once). */
window.Grit=(function(){
/* TUNING. HITS: interrupting blows an ordinary foe takes before it stands firm (Floor 1, higher floors, heavy foes). STEEL: seconds it holds at most. TOUGH: share of the damage it takes meanwhile. CALM: seconds without a hit until the count starts over */
const HITS=[3,2,2],STEEL=5,TOUGH=.5,CALM=2.5,HUG=1.7,HUG_GAP=3.5,PUSH=150;
/* SLING. FAR: how far away counts as afar (from the edge of the foe). GAP: seconds between two throws. dmg: share of a shove */
const SLING={FAR:48,GAP:2.7,tell:.8,r:23,dmg:.7};
const big_=b=>!!(b.boss||b.lord||b.boss2||b.elite||b.rare),heavy=b=>b.type==='golem'||!!window.floor2?.E[b.type]?.heavy;
const limit=b=>heavy(b)?HITS[2]:b.f2?HITS[1]:HITS[0];

/* the blow lands, but the foe goes on with what it was doing. Like soft() in classes.js, and also for a foe that is about to begin */
function firmly(b,fn){const was=[b.state,b.t,b.chain],stop=Attacks.cancel;Attacks.cancel=()=>{};try{fn()}finally{Attacks.cancel=stop}
  if(b.dead)stop(b);else[b.state,b.t,b.chain]=was}
const base={hurtBoar,update};
hurtBoar=function(b,dmg,kb,a,big){
  if(big_(b)&&!b.rare&&dmg>1&&window.Classes?.ranged()&&Math.hypot(P.x-b.x,P.y-b.y)-b.r>SLING.FAR)b.sting=2.5;
  if(b.prop||b.dead||big_(b)||!(dmg>0))return base.hurtBoar(b,dmg,kb,a,big);
  if(b.steel>0){firmly(b,()=>base.hurtBoar(b,dmg>1?dmg*TOUGH:dmg,kb*.25,a,big));return}
  const hp=b.hp;base.hurtBoar(b,dmg,kb,a,big);
  if(b.dead||b.hp>=hp||window.Classes?.softly||b.state!=='rest'&&b.state!=='stagger')return;
  b.calm=CALM;b.grit=(b.grit||0)+1;
  if(b.grit>=limit(b)){b.grit=0;b.steel=STEEL;b.go=true;b.t=Math.min(b.t,.15);beep(190,.16,'square',.045,140);sparks(b.x,b.y-8,8,['#ff9b3a','#fff'],70)}};

let px=0,py=0,vx=0,vy=0;                                                     // which way the player is going
function sling(b){const dmg=Math.round(might_(b)*SLING.dmg),l=Math.hypot(vx,vy),o={owner:b,style:'rock',r:SLING.r,dmg};
  Attacks.add({...o,x:P.x,y:P.y,tell:SLING.tell});if(l>20)Attacks.add({...o,x:P.x+vx/l*46,y:P.y+vy/l*46,tell:SLING.tell+.22});beep(120,.3,'square',.05,60)}
const THROUGH=['dodge','skill','sweep','leap','dual','charge','charge2'];
const might_=b=>{const f2=window.floor2;return b.boss2?Math.round((f2.BOSSES[b.boss2].power||44)*.9):b.elite?b.C?.dmg||f2.E[b.type].dmg:b.lord?CFG.lord.cleave.dmg:Math.round(CFG.boss.slam.dmg*.8)};
function shove(b){const r=b.r+P.r+24,dmg=might_(b);
  Attacks.add({owner:b,style:'rock',x:b.x,y:b.y,r,tell:.62,dmg});b.t=Math.max(b.t,.75);beep(130,.3,'sawtooth',.05,-60)}
update=function(dt){
  base.update(dt);if(!started||menu||dialog||hitstop>0||window.Scenes?.active||window.Home?.inside()||window.floor2?.state.fade)return;
  if(dt>0){const k=Math.min(1,dt*8);vx+=((P.x-px)/dt-vx)*k;vy+=((P.y-py)/dt-vy)*k;px=P.x;py=P.y;if(Math.hypot(vx,vy)>400)vx=vy=0}
  const free=P.dead||THROUGH.includes(P.state);
  for(const b of boars){if(b.dead||b.prop||b.hid)continue;
    const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy);
    if(b.sting>0){b.sting-=dt;b.slingCd=Math.max(0,(b.slingCd??.8)-dt);if(!b.slingCd&&!P.dead&&d-b.r>SLING.FAR&&!b.casting&&!b.tongue&&!b.fx?.stun&&!b.jumping&&['idle','chase','rest','recover'].includes(b.state)){b.slingCd=SLING.GAP;sling(b)}}
    if(d>160&&!b.steel)continue;
    if(b.steel>0){b.steel=Math.max(0,b.steel-dt);if(b.go){if(b.state==='idle'||b.state==='chase'||b.state==='wander')b.t=Math.min(b.t,.05);else if(b.state!=='rest'&&b.state!=='stagger')b.go=false}
      else if(['rest','idle','chase','wander'].includes(b.state))b.steel=0}      // its attack is over: now is your moment
    if(b.calm>0&&(b.calm-=dt)<=0)b.grit=0;
    if(free){b.hug=0;continue}
    const near=(b.r+P.r)*.85;
    if(d<near&&!(b.z>8)&&!b.jumping){const l=d||1,m=Math.min(near-d,PUSH*dt);move(P,(d?dx/l:0)*m,(d?dy/l:1)*m)}
    if(!big_(b)||b.rare||!b.aggro&&!b.boss&&!b.lord)continue;
    const stuck=b.tongue||b.fx?.stun;                                        // a foe you have earned a moment with does not shove
    if(d<b.r+P.r+15&&!stuck)b.hug=(b.hug||0)+dt;else b.hug=Math.max(0,(b.hug||0)-dt*1.5);
    b.shoveCd=Math.max(0,(b.shoveCd||0)-dt);
    if(b.hug>=HUG&&!b.shoveCd&&!b.casting&&['idle','chase','rest','recover'].includes(b.state)){b.hug=0;b.shoveCd=HUG_GAP;shove(b)}}};
/* under the foe, drawn from Skills.draw */
function draw(){for(const b of boars)if(b.steel>0&&!b.dead&&!b.hid){const r=b.r+7,n=18;g.globalAlpha=b.steel<.6&&(time*10|0)%2?.3:.9;for(let i=0;i<n;i++){if(i%6>3)continue;const a=i*TAU/n+time*2.4;R(g,'#2b1a22',b.x+Math.cos(a)*r-1,b.y+Math.sin(a)*r*.6,3,3);R(g,i%6===3?'#fff':'#ff9b3a',b.x+Math.cos(a)*r-1,b.y+Math.sin(a)*r*.6-1,3,2)}g.globalAlpha=1}}
return{draw,HITS,STEEL,HUG,SLING,shove,get any(){return boars.some(b=>b.steel>0&&!b.dead)}};
})();
