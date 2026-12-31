"use strict";
/* dual.js: two swords at once, a SECRET style for the Swordsman. Load AFTER look.js and BEFORE hints.js.
   NOTHING IN THE GAME UNLOCKS IT YET. A later quest calls Dual.unlock(); until then no menu, hint or skill list mentions it.
   To try it, open index.html#dual. That is a trial: nothing done in it is saved.
   A four-hit combo (cut, cut, cross, twin thrust) and three skills. The skills' numbers are in DEF in skills.js. */
window.Dual=(function(){
const O='#2b1a22';
/* TUNING. Same fields as CFG.combo in state.js. Each blow is a little slower than one sword and hits harder: 71 damage in 1.24 s against 39 in .82 s */
const ONE=CFG.combo,TWO=[
  {w:.07,a:.09,r:.17,dmg:13,kb:110,reach:28,arc:1.35,lunge:50},
  {w:.07,a:.09,r:.17,dmg:14,kb:110,reach:28,arc:1.35,lunge:50},
  {w:.10,a:.10,r:.20,dmg:18,kb:140,reach:30,arc:1.5,lunge:70},
  {w:.13,a:.10,r:.30,dmg:26,kb:270,reach:38,arc:.6,lunge:130}];
const duel=location.hash==='#dual',trial=duel||/^#(floor3|labyrinth|home|floor4|underfall|floor5|floor6|floor6open|heartspire|belltower|crossbows|orbit|ribbon|silk|drill)$/.test(location.hash);      // #floor3 is a look at Floor 3, see startTrial there
if(trial)Storage.prototype.setItem=Storage.prototype.removeItem=Storage.prototype.clear=()=>{};      // the real save cannot be touched, not even by NEW GAME
let S={open:false,on:false},act=null,ready=0,cuts=[];
/* two different swords, always. Equip holds which one is in which hand */
const on=()=>S.open&&S.on&&!Classes.own()&&!!Equip.second();
/* the combo table follows the style. A swing the other table does not have ends at once */
function sync(){const c=on()?TWO:ONE;if(CFG.combo===c)return;CFG.combo=c;if(P.state==='attack'||P.state==='dual')P.state='idle';P.step=0;P.buffer=0;act=null}

/* ---------- the three skills ---------- */
const foeAhead=()=>boars.some(b=>!b.dead&&Math.hypot(b.x-P.x,b.y-P.y)<b.r+17&&angDiff(Math.atan2(b.y-P.y,b.x-P.x),P.aim)<1);
const hit=(id,range,half,kb,k=1,big=true)=>{const n=hitstop;Skills.area(range,half,P.aim,(b,a)=>Skills.strike(b,Skills.dmgOf(id)*k,kb,a,null,0,big));if(!big&&hitstop>n)hitstop=Math.max(n,.02)};
const streak=(a,len,col,dist=18,dur=.2)=>cuts.push({x:P.x+Math.cos(P.aim)*dist,y:P.y-9+Math.sin(P.aim)*dist,a,len,col,t:0,dur});
const swish=f=>{sfx.swing();beep(f,.08,'triangle',.03,-300)};
const ICE='#bfe8ff',DUSK='#b9b4e6';
const STORM={first:.2,gap:.105,cuts:8,last:1.26,end:1.6},TILT=[.7,-.8,.2,-1.2,1.1,-.3,.9,-.6];
const RUN={
  /* a dash that stops at the first foe, then both blades close like scissors */
  scissorRush(dt){const t=P.t;
    if(act.cut===undefined){
      if(t<.16)return;
      P.inv=Math.max(P.inv,.08);if(!act.n){act.n=1;sfx.skill();dust(P.x,P.y,8)}
      ghosts.push({x:P.x,y:P.y,dir:P.dir,t:0});
      if(foeAhead()||t>.38||move(P,Math.cos(P.aim)*340*dt,Math.sin(P.aim)*340*dt))act.cut=t;return}
    const u=t-act.cut;
    if(act.n===1){act.n=2;hit('scissorRush',40,1.25,60);streak(P.aim+.85,26,ICE);swish(900)}
    if(act.n===2&&u>.12){act.n=3;hit('scissorRush',40,1.25,240);streak(P.aim-.85,26,DUSK);swish(700);shake=Math.max(shake,4)}
    if(u>.42)P.state='idle'},
  /* two full turns with the blades held opposite each other */
  mirrorMoon(){const t=P.t,at=[.2,.46];if(t>.14&&t<.62)P.dir=face(P.aim+(t-.14)*TAU*2/.48);
    if(act.n<2&&t>at[act.n]){hit('mirrorMoon',46,Math.PI,act.n?230:50);swish(act.n?620:800);act.n++;shake=Math.max(shake,3)}
    if(t>.86)P.state='idle'},
  /* eight quick cuts that follow the pointer, then one blow with both blades */
  silverStorm(dt){const t=P.t,q=STORM;
    if(t<q.last){const w=aimMouse(),d=Math.atan2(Math.sin(w-P.aim),Math.cos(w-P.aim));P.aim+=clamp(d,-3*dt,3*dt);P.dir=face(P.aim)}
    if(t>q.first&&t<q.last-.2&&!foeAhead())move(P,Math.cos(P.aim)*46*dt,Math.sin(P.aim)*46*dt);
    if(act.n<q.cuts&&t>q.first+act.n*q.gap){hit('silverStorm',38,1.15,14,1,false);streak(P.aim+Math.PI/2+TILT[act.n],22,act.n%2?DUSK:ICE,16+act.n%3*4,.18);swish(700+act.n*70);act.n++}
    if(act.n===q.cuts&&t>q.last){act.n++;hit('silverStorm',48,1.4,280,4);streak(P.aim+.8,38,ICE,22,.32);streak(P.aim-.8,38,DUSK,22,.32);shake=Math.max(shake,8);sfx.skill();
      sparks(P.x+Math.cos(P.aim)*24,P.y-9+Math.sin(P.aim)*24,34,['#fff',ICE,DUSK],170)}
    if(t>q.end)P.state='idle'}};
function cast(id,a){act={id,n:0};P.state='dual';P.t=0;P.aim=a;P.dir=face(a);P.buffer=0;sfx.charge()}

/* ---------- drawing ---------- */
const STEEL={mistsaber:['#a9f0ea','#4fc8bc'],streamsword:['#9fd8ff','#4a90d8'],dusksword:['#d0c4ff','#8a72e0'],spokesword:['#ffd8c0','#e8785a'],edge:['#ffc4d6','#ff5f98'],fang:['#ff8a6a','#ffd0b8'],ironleaf:['#a8ec8c','#e0ffd0'],starter:['#d3e6f4','#fff']},steel=id=>STEEL[id]||STEEL.starter;
/* one blade from the hand at x, y. pal: [steel, edge] */
function blade(x,y,a,pal,glow){const c=Math.cos(a),s=Math.sin(a);
  if(glow){g.globalAlpha=.35;for(let i=3;i<13;i+=2)R(g,glow,x+c*i-1,y+s*i-1,4,4);g.globalAlpha=1}
  for(let i=-1;i<13;i++)R(g,O,x+c*i-1,y+s*i-1,i>10?3:4,i>10?3:4);
  for(let i=2;i<12;i++)R(g,pal[0],x+c*i,y+s*i,2,2);
  for(let i=3;i<13;i++)R(g,pal[1],x+c*i-s*.7,y+s*i+c*.7,1,1);
  for(let i=-2;i<=2;i++)R(g,'#f0b541',x+c*2-s*i,y+s*2+c*i,2,2);
  R(g,'#6b3f2a',x-c,y-s,2,2)}
function crescent(a0,a1,reach,col,alpha){const n=Math.ceil(Math.abs(a1-a0)*reach/1.7);if(n<2||alpha<=0)return;g.globalAlpha=alpha;
  for(let i=0;i<=n;i++){const u=i/n,a=a0+(a1-a0)*u,th=14*Math.sin(Math.PI*Math.min(1,.06+u*.86)),c=Math.cos(a),s=Math.sin(a);
    for(let r=reach-th;r<=reach;r+=2)R(g,r>reach-th*.55?'#fff':col,P.x+c*r,P.y-9+s*r,2,2)}
  g.globalAlpha=1}
/* where both blades are: [angle, side of the body, how far out along the aim]. side 1 is the main hand */
function pose(){const A=P.aim;
  if(P.state==='attack'){const c=CFG.combo[P.step],raw=(P.t-c.w)/c.a,k=clamp(raw,0,1),wind=clamp(P.t/c.w,0,1),e=k*k*(3-2*k),sw=-c.arc-.3*wind*(raw<0?1:0)+2*c.arc*e;
    if(P.step===0)return[[A+sw,.6,5,A+sw],[A+Math.PI-.7,-1,-2]];
    if(P.step===1)return[[A+Math.PI+.7-.5*(1-e),1,-2],[A-sw,-.6,5,A-sw]];
    if(P.step===2)return[[A+sw,.6,5,A+sw],[A-sw,-.6,5,A-sw]];
    const out=raw<0?-7*wind:-7+18*e;return[[A+.1,.7,out],[A-.1,-.7,out]]}
  const t=P.t;
  if(act.id==='scissorRush'){if(act.cut===undefined)return[[A+2.5,1,-1],[A-2.5,-1,-1]];const u=t-act.cut,p=clamp(u/.1,0,1),q=clamp((u-.1)/.1,0,1);return[[A-1.5+2.9*p,1,3],[A+1.5-2.9*q,-1,3]]}
  if(act.id==='mirrorMoon'){const a=A+clamp((t-.14)/.48,0,1)*TAU*2;return[[a,0,9,a],[a+Math.PI,0,9,a+Math.PI]]}
  const q=STORM;
  if(act.n>q.cuts){const k=clamp((t-q.last)/.09,0,1);return[[A-1.7+3.1*k,1,4],[A+1.7-3.1*k,-1,4]]}
  if(t>q.first+q.cuts*q.gap||t<q.first){const lift=Math.min(1,(t<q.first?t:t-q.first-q.cuts*q.gap)/.16);return[[A-1.2-.7*lift,1,0],[A+1.2+.7*lift,-1,0]]}
  const n=(t-q.first)/q.gap,i=n|0,k=clamp((n-i)*1.7,0,1),f=i%2?-1:1,cut=-1.3+2.6*k;return f>0?[[A+cut,1,4],[A+1.3,-1,1]]:[[A-1.3,1,1],[A-cut,-1,4]]}
/* standing with both blades out, as long as a fight is near */
function guard(){const b=Math.sin(time*4)*.06,w=P.state==='walk'?Math.sin(P.anim*1.6)*.12:0;
  return{right:[[-.55+b+w,6,2,1],[Math.PI+.75-b+w,-5,1,0]],left:[[Math.PI+.55-b-w,-6,2,1],[-.75+b-w,5,1,0]],down:[[Math.PI+.8-b+w,-7,2,1],[-.8+b+w,6,2,1]],up:[[-.8+b+w,6,1,0],[Math.PI+.8-b+w,-7,1,0]]}[P.dir]}
const base={drawPlayer,updatePlayer,hurtBoar,update};
drawPlayer=function(){
  if(P.dead||!on())return base.drawPlayer();
  const hx=Math.round(P.x),hy=Math.round(P.y)-8,main=steel(Equip.weaponId()),off=steel(Equip.second());
  /* the older sword skills keep their own look, with the second blade beside the first */
  if(['charge','skill','charge2','sweep','post'].includes(P.state)){const a={charge:P.aim+Math.PI+.7,skill:P.aim+.35,charge2:P.aim+CFG.sweep.half,sweep:P.aim-CFG.sweep.half+2*CFG.sweep.half*clamp(P.t/CFG.sweep.time,0,1)+Math.PI,post:P.aim+.9}[P.state];
    const back=Math.sin(a)<-.2;if(back)blade(hx,hy,a,off);base.drawPlayer();if(!back)blade(hx,hy,a,off);return}
  shadow(P.x,P.y,6);
  const moving=P.state==='walk'||P.state==='dual'&&act?.id==='silverStorm'&&act.n>0&&act.n<9,f=P.state==='walk'?(P.anim|0)%4:moving?(time*10|0)%4:P.state==='dodge'||P.state==='dual'||P.state==='attack'&&P.step>1?1:0,img=heroArt()[P.dir][f];
  const bob=P.state==='idle'&&(time*2|0)%2?1:0,blink=P.inv>0&&!['dodge','dual'].includes(P.state)&&(time*14|0)%2,fight=P.state==='attack'||P.state==='dual'&&act;
  let list=[];
  if(fight){const px=-Math.sin(P.aim),py=Math.cos(P.aim);list=pose().map(([a,side,out,dir=P.aim],i)=>({a,x:hx+Math.cos(dir)*out+px*side*4,y:hy+Math.sin(dir)*out+py*side*3,front:Math.sin(a)>-.2,pal:i?off:main}))}
  else if(ready>0&&P.state!=='dodge')list=guard().map(([a,x,y,front],i)=>({a,x:hx+x,y:hy+y+bob,front,pal:i?off:main}));
  const glow=P.state==='dual'?ICE:null,rest=!list.length;
  for(const b of list)if(!b.front)blade(b.x,b.y,b.a,b.pal,glow);
  /* put away: two hilts over the shoulders, or a cross on the back */
  const hilt=(x,y,c)=>{R(g,O,x-1,y-1,4,6);R(g,'#6b3f2a',x,y,2,4);R(g,c,x-1,y+3,4,2)};
  if(rest&&P.dir!=='up'){const s=P.dir==='right'?-1:P.dir==='left'?1:0;if(s){hilt(hx+s*7-1,hy-4+bob,'#f0b541');hilt(hx+s*6-1,hy-1+bob,'#8f96ae')}else{hilt(hx-9,hy-3+bob,'#f0b541');hilt(hx+7,hy-3+bob,'#8f96ae')}}
  g.globalAlpha=blink?.35:1;g.drawImage(P.state==='hurt'&&P.t<.1?img.flash:img,Math.round(P.x-img.width/2),Math.round(P.y-img.height+2+bob));
  if(rest&&P.dir==='up'){const y=hy+bob;for(const[m,c,h]of[[-1,off[0],'#f0b541'],[1,main[0],'#f0b541']]){for(let i=-5;i<6;i++)R(g,O,hx+i*m-2,y+i-1,4,4);for(let i=-5;i<6;i++)R(g,i<-2?'#6b3f2a':i===-2?h:c,hx+i*m-1,y+i,2,2)}}
  g.globalAlpha=1;
  for(const b of list)if(b.front)blade(b.x,b.y,b.a,b.pal,glow);
  if(P.state==='attack'){const c=CFG.combo[P.step],u=P.t-c.w,k=clamp(u/c.a,0,1),fade=1-clamp((u-c.a)/.1,0,1);if(u>=0&&fade>0){
    if(P.step<3){const tail=q=>clamp(q-.8,0,1),A=P.aim,R_=c.reach;
      if(P.step!==1)crescent(A-c.arc+2*c.arc*tail(k),A-c.arc+2*c.arc*k,R_,ICE,fade*.95);
      if(P.step>0)crescent(A+c.arc-2*c.arc*tail(k),A+c.arc-2*c.arc*k,R_-(P.step===2?5:0),DUSK,fade*.95)}
    else{const x=Math.cos(P.aim),y=Math.sin(P.aim),far=14+24*k;g.globalAlpha=fade;      // the twin thrust: two lines and a burst at the points
      for(const o of[-3,3])for(let r=8;r<far;r+=2)R(g,r>far-8?'#fff':o<0?DUSK:ICE,P.x+x*r-y*o,P.y-9+y*r+x*o,2,2);
      for(let i=0;i<8;i++){const a=i*Math.PI/4+.2,l=(i%2?6:11)*k;for(let r=0;r<l;r+=2)R(g,'#fff',P.x+x*far+Math.cos(a)*r,P.y-9+y*far+Math.sin(a)*r,r<4?3:2,r<4?3:2)}g.globalAlpha=1}}}};
/* skill effects, drawn over the world with the other skills */
function fx(){
  if(P.state==='dual'&&act?.id==='mirrorMoon'&&P.t>.14&&P.t<.74){const k=clamp((P.t-.14)/.48,0,1),a=P.aim+k*TAU*2,fade=1-clamp((P.t-.62)/.12,0,1),len=Math.min(2.3,k*12);crescent(a-len,a,40,ICE,fade*.9);crescent(a+Math.PI-len,a+Math.PI,40,DUSK,fade*.9)}
  for(const q of cuts){const k=q.t/q.dur,c=Math.cos(q.a),s=Math.sin(q.a),head=clamp(k*3,0,1),n=q.len;g.globalAlpha=1-k*k;
    for(let i=-n;i<=-n+2*n*head;i+=2){const w=Math.max(1,Math.round((1-Math.abs(i)/n)*5*(1-k*.6)));R(g,q.col,q.x+c*i-w/2-1,q.y+s*i-w/2-1,w+2,w+2)}
    for(let i=-n;i<=-n+2*n*head;i+=2){const w=Math.max(1,Math.round((1-Math.abs(i)/n)*4*(1-k)));R(g,'#fff',q.x+c*i-w/2,q.y+s*i-w/2,w,w)}}
  g.globalAlpha=1}
/* crossed swords, for the hotbar and the skills menu */
function icon_(x,y){const c_=id=>({mistsaber:'#3fb8ac',streamsword:'#3f8fd0',dusksword:'#7a62d0',spokesword:'#d8703f',edge:'#e0588a',fang:'#d9533f',ironleaf:'#5fae4a'}[id]||'#7fa8c4');for(const[f,c,h]of[[-1,c_(Equip.second()),'#c98a2a'],[1,c_(Equip.weaponId()),'#c98a2a']]){for(let i=0;i<11;i++)R(g,c,x+f*(i-5)-1,y+4-i,2,2);R(g,h,x-f*5-1,y+1,2,2);R(g,h,x-f*2-1,y+4,2,2);R(g,'#6b3f2a',x-f*6-1,y+5,2,2)}}

/* ---------- hooks ---------- */
updatePlayer=function(dt){
  sync();
  /* the shared combo code knows three swings: the fourth starts here */
  if(on()&&P.state==='attack'&&P.step===2&&P.buffer>0&&!dialog&&!P.dead){const c=CFG.combo[2];if(P.t+dt>=c.w+c.a+c.r*.35)startSwing(3)}
  base.updatePlayer(dt);
  if(P.state==='dual'&&(!act||!on()))P.state='idle';
  if(P.state==='dual')RUN[act.id](dt);if(P.state!=='dual')act=null};
hurtBoar=function(b,dmg,kb,a,big){return base.hurtBoar(b,dmg,kb,a,big||P.state==='attack'&&P.step===3&&kb>0)};
update=function(dt){base.update(dt);sync();cuts=cuts.filter(q=>(q.t+=dt)<q.dur);
  ready=P.state==='attack'||P.state==='dual'||on()&&boars.some(b=>b.aggro&&!b.dead&&Math.hypot(b.x-P.x,b.y-P.y)<150)?2.5:Math.max(0,ready-dt)};

/* only the smiths' weapon page calls this: changing style means a visit to one of them */
function style(two){if(!S.open||S.on===two)return;S.on=two;sync();beep(two?760:480,.1,'triangle',.05,200);save()}
/* what a later quest calls. The player then picks two swords at a smith. Safe to call twice */
function unlock(){if(S.open)return;S={open:true,on:false};save()}
function load(d){S={open:duel||!!d?.open,on:duel||!!d?.open&&d.on!==false};act=null;cuts=[];ready=0;sync()}
/* the trial: a Swordsman with the style and its skills in hand, whatever the save says */
function startTrial(){S={open:true,on:false};if(Classes.own())Classes.load({id:'swordsman',picked:true,locked:Classes.locked});sword=true;Equip.setStyle(true);note='';Skills.swap();       // a second sword, so there are always two to pick from
  Skills.state.slots.splice(0,4,'scissorRush','mirrorMoon','silverStorm','cometLunge');sync();banner={s:'TRIAL: NOTHING IS SAVED',t:-2,small:true,col:'#a8e6ff'}}
return{on,cast,fx,icon:icon_,style,unlock,load,reset:()=>load(null),save:()=>({...S}),trial,startTrial,TWO,get open(){return S.open},get act(){return act},get ready(){return ready}};
})();
