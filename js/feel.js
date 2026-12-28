"use strict";
/* feel.js: what a landed blow looks, sounds and feels like. Pictures, sound and time only: damage, reach and knockback are never changed here.
   Load AFTER dual.js and BEFORE hints.js. Skills.draw calls Feel.draw. */
window.Feel=(function(){
/* TUNING, in seconds. SLOW: how far time drops when a named foe falls */
const JOLT=.13,KILL_STOP=.11,SLOW=.22,FINISH=.95,FLASH=.16;
let cuts=[],fins=[],slow=0,thump=0;
const lead=b=>!!(b.boss||b.lord||b.boss2||b.elite),mid=b=>b.y-(b.boss||b.lord||b.boss2?16:8);
/* cutting weapons leave a long streak, blunt ones and spells a short star */
const sharp=()=>{const c=window.Classes?Classes.id:'swordsman';return c==='swordsman'||c==='archer'};

const base={hurtBoar,update};
hurtBoar=function(b,dmg,kb,ang,big){
  const hp=b.hp,was=b.dead;base.hurtBoar(b,dmg,kb,ang,big);
  if(was||b.hp>=hp&&!b.dead||!kb&&!big&&!(b.dead&&lead(b)))return;     // poison, traps and blocked blows stay quiet, unless they end a named foe
  const dead=b.dead&&!b.prop;if(b.prop&&b.prop!=='dummy')return;
  b.jolt={t:0,a:ang,n:big?3:2};
  if(cuts.length<24)cuts.push({x:b.x,y:mid(b),a:ang+(sharp()?(Math.random()<.5?1:-1)*rand(.5,1.1):rand(0,1)),t:0,big:big||dead,sharp:sharp()});
  if(big&&!dead)dust(b.x-Math.cos(ang)*4,b.y,5);
  if((big||dead)&&thump<=0){thump=.06;beep(big?82:110,.13,'sine',.1,-42)}
  if(!dead)return;
  hitstop=Math.max(hitstop,KILL_STOP);
  if(lead(b))finish(b,ang)};
function finish(b,ang){
  const boss=!!(b.boss||b.lord||b.boss2);fins.push({x:b.x,y:mid(b),t:0,a:ang,boss});slow=FINISH;hitstop=Math.max(hitstop,boss?.22:.16);shake=Math.max(shake,boss?11:7);
  for(let i=0;i<(boss?46:26);i++){const a=rand(0,TAU),v=rand(30,boss?150:110);parts.push({x:b.x+rand(-8,8),y:mid(b)+rand(-8,8),vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,g:18,t:0,life:rand(.8,1.7),c:['#fff','#ffe9a0','#bdf6ff','#6fd6e8'][i%4],s:rand(2,4)|0,tri:true})}
  beep(56,.7,'sine',.14,-22);beep(1320,.5,'triangle',.045,-500);beep(1980,.35,'sine',.03,-700)}

update=function(dt){
  thump=Math.max(0,thump-dt);
  for(const b of boars)if(b.jolt&&(b.jolt.t+=dt)>JOLT)b.jolt=null;
  cuts=cuts.filter(c=>(c.t+=dt)<(c.big?.2:.14));fins=fins.filter(f=>(f.t+=dt)<FINISH);
  if(slow>0){slow-=dt;if(!menu&&!dialog&&!P.dead){const k=1-Math.max(0,slow)/FINISH;dt*=k<.45?SLOW:SLOW+(1-SLOW)*(k-.45)/.55}}   // a talk, a menu or a scene runs at full speed
  base.update(dt)};

/* a struck foe shivers: its picture jumps a few whole pixels while the world holds still, then settles. Its real place never moves */
const body=Skills.body;
Skills.body=function(b,fn){
  const j=b.jolt;if(!j||b.dead)return body(b,fn);
  const n=j.n*(1-j.t/JOLT)*(hitstop>0&&(j.t*60|0)%4>1?-1:1),x=Math.round(Math.cos(j.a)*n),y=Math.round(Math.sin(j.a)*n*.6);
  g.save();g.translate(x,y);try{body(b,fn)}finally{g.restore()}};

/* a line of whole pixels, thick in the middle and thin at both ends */
function streak(x,y,a,len,w,col){const c=Math.cos(a),s=Math.sin(a);for(let i=-len;i<=len;i++){const q=Math.max(1,Math.round(w*(1-Math.abs(i)/len)));R(g,col,x+c*i-q/2,y+s*i-q/2,q,q)}}
function draw(){
  for(const c of cuts){const k=c.t/(c.big?.2:.14),l=(c.big?17:11)*(.5+.5*Math.min(1,k*3));g.globalAlpha=1-k*k;
    if(c.sharp){streak(c.x,c.y,c.a,l,c.big?5:3,'#ffd45e');streak(c.x,c.y,c.a,l*.8,c.big?3:1,'#fff')}
    else for(let i=0;i<3;i++){streak(c.x,c.y,c.a+i*TAU/6,l*.7,c.big?4:3,'#ffd45e');streak(c.x,c.y,c.a+i*TAU/6,l*.5,2,'#fff')}}
  for(const f of fins){const k=f.t/FINISH,e=1-(1-k)**3,r=(f.boss?92:58)*e;
    if(f.t<FLASH){g.globalAlpha=.16*(1-f.t/FLASH);R(g,'#fff',cam.x-8,cam.y-8,VW+16,VH+16)}
    g.globalAlpha=(1-k)*.9;for(let i=0;i<8;i++){const a=f.a+i*TAU/8+.2,l=(i%2?.7:1)*r;for(let q=r*.35;q<l;q+=2){const w=q<l*.7?2:1;R(g,i%2?'#bdf6ff':'#ffe9a0',f.x+Math.cos(a)*q,f.y+Math.sin(a)*q,w,w)}}
    for(let a=0;a<TAU;a+=2.2/Math.max(8,r))R(g,'#fff',f.x+Math.cos(a)*r,f.y+Math.sin(a)*r*.7,2,2);
    if(k<.35){g.globalAlpha=1-k/.35;streak(f.x,f.y,f.a+.7,f.boss?46:32,7,'#ffe9a0');streak(f.x,f.y,f.a+.7,f.boss?40:28,4,'#fff')}}
  g.globalAlpha=1}
return{draw,get slow(){return slow>0},get cuts(){return cuts.length},get fins(){return fins.map(f=>[f.x,f.y,70])}};
})();
