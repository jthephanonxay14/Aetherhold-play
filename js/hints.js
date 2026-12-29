"use strict";
/* hints.js: one-time key hints, shown when each feature first becomes useful. Load AFTER equipment.js and BEFORE save.js.
   A hint is skipped for good once you have used the feature yourself. */
window.Hints=(function(){
const SHOW=7,GAP=5;   // seconds on screen, and the quiet time between two hints
const free=code=>!Object.values(bind).includes(code);   // J, T and the zoom keys give way to your own bindings
/* when: the feature is useful now. used: you already know it. text: null means there is no key to teach */
const LIST=[
  {id:'class',when:()=>!Classes.locked&&!window.floor2.state.on&&zone==='town',used:()=>Classes.picked,text:()=>'CHANGE YOUR CLASS AT THE WEAPON RACK BY THE FOUNTAIN'},
  {id:'draw',when:()=>Classes.bow(),used:()=>Classes.drewFull,text:()=>'HOLD '+K('attack')+' FOR A FULL DRAW. IT HITS HARD AND PIERCES'},
  {id:'steel',busy:true,when:()=>!!window.Grit?.any,used:()=>false,text:()=>'ORANGE RING: NOTHING STOPS ITS NEXT ATTACK. ROLL AWAY, THEN STRIKE'},
  {id:'log',when:()=>Guide.quests().length>0,used:()=>menu==='journal',text:()=>free('KeyJ')?'PRESS J TO SEE YOUR QUESTS':null},
  {id:'guide',when:()=>seen.has('log')&&Guide.mode==='arrow'&&!!Guide.target,used:()=>Guide.mode!=='arrow',text:()=>free('KeyT')?'THE GOLD ARROW LEADS TO YOUR QUEST. T CHANGES IT':null},
  {id:'bag',when:()=>inv.hide>0||inv.potion>0,used:()=>menu==='inventory',text:()=>'PRESS '+K('inventory')+' TO OPEN YOUR BAG'},
  {id:'ranks',when:()=>Skills.points()>0,used:()=>Skills.spent()>0,text:()=>'PRESS '+K('skills')+' TO EQUIP SKILLS AND SPEND RANK POINTS'},
  {id:'zoom',when:()=>played>60,used:()=>Camera.pref!==1,text:()=>free('BracketLeft')&&free('BracketRight')?'SCROLL, OR PRESS [ AND ], TO ZOOM':'SCROLL TO ZOOM'}];
let seen=new Set(),now=null,wait=4,played=0,poll=0;

const calm=()=>!window.First?.teaching()&&!dialog&&!P.dead&&!banner&&!boars.some(b=>b.aggro&&!b.dead);
const finish=h=>{seen.add(h.id);if(now&&now.id===h.id){now=null;wait=GAP}};
const base={update,drawHUD};
update=function(dt){
  base.update(dt);if(dialog||P.dead)return;
  played+=dt;
  if(now){if((now.t-=dt)<=0){finish(now);save()}return}
  if((wait-=dt)>0||(poll-=dt)>0)return;
  poll=.5;const quiet=calm();if(!quiet&&!window.Grit?.any)return;                      // looked up twice a second, and never in the middle of a fight
  for(const h of LIST){if(seen.has(h.id)||!quiet&&!h.busy||!h.when())continue;
    const s=h.text();if(s===null){finish(h);continue}
    now={id:h.id,s,t:SHOW};beep(880,.08,'sine',.03,120);return}};
drawHUD=function(){
  base.drawHUD();if(!started)return;
  for(const h of LIST)if(!seen.has(h.id)&&h.used())finish(h);
  if(!now||menu||dialog||P.dead)return;
  const w=tw(now.s)+14,x=(VW-w)/2|0,y=VH-88;g.globalAlpha=clamp(Math.min(now.t,SHOW-now.t)*4,0,1);
  panel(x,y,w,15);ctext(now.s,VW/2,y+5,'#2f7f86',null);g.globalAlpha=1};

const ids=LIST.map(h=>h.id),reset=()=>{seen=new Set();now=null;wait=4;played=0};
return{save:()=>({seen:[...seen]}),load(d){reset();if(Array.isArray(d?.seen))seen=new Set(d.seen.filter(i=>ids.includes(i)))},reset,get current(){return now&&now.s}};
})();
