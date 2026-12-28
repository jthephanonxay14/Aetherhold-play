"use strict";
/* errands.js: side quests of Floor 3, for Garrick and Hessa. None of them counts kills. Load AFTER camp.js and BEFORE camera.js.
   THE HUMMING VEINS (Garrick): find buried silver by ear. The hum is faster when you are close, then dig.
   THE SHY LIGHTS (Hessa): little lights that only let you near while they are dark. Ends in a choice.
   THE OLD SCALE (Garrick, once the pass is open): five stones of unknown weight have to balance.
   floor3.js calls spot, scene, draw, quests, keep, solid and safe. Quest objects are there from ACCEPT until the turn-in; what stays in the camp is a thank-you.
   All positions are in Floor 3 tiles. */
window.Errands=(function(){
const f2=window.floor2,O='#2b1a22',X0=-20000,at=(x,y)=>({x:X0+x*T,y:y*T}),near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r;
const[SMITH,TRADER]=Camp.folk,on=()=>Floor3.inside()&&P.x>-30000;
const blank=()=>({vein:{s:'none',got:[]},lights:{s:'none',free:null},scale:{s:'none'}});
let S=blank();
const say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}},is=(q,...l)=>l.includes(S[q].s);
const grant=items=>{for(const k in items)inv[k]=(inv[k]||0)+items[k]};
const show=(items,y=8)=>Object.entries(items).forEach(([k,n],i)=>num(P.x,P.y+y+i*9,'+'+n+' '+ITEMS[k].name,'#fff3d6'));
function reward(marks,xp,items={}){coins+=marks;num(P.x,P.y-42,'+'+marks+' MARKS','#ffd45e');grant(items);show(items);sfx.up();gain(xp);save()}

/* ---------- THE HUMMING VEINS ---------- */
const VEINS=[[90,149],[31,129.5],[41.6,92]].map(([x,y],i)=>({id:i,...at(x,y)})),EAR=170,DIG=17;
let beatIn=0,rings=[],holes=[];
const left=()=>VEINS.filter(v=>!S.vein.got.includes(v.id)),closest=()=>left().map(v=>({v,d:Math.hypot(v.x-P.x,v.y-P.y)})).sort((a,b)=>a.d-b.d)[0];
function listen(dt){
  rings=rings.filter(r=>(r.t+=dt)<.7);holes=holes.filter(h=>(h.t+=dt)<40);
  const c=is('vein','active')&&closest();if(!c||c.d>EAR){beatIn=0;return}
  if((beatIn-=dt)>0)return;
  const k=clamp((c.d-DIG*.7)/(EAR-DIG),0,1);beatIn=.16+k*1.25;rings.push({t:0,k});      // k: 1 far, 0 on top of it
  beep(420+(1-k)*620,.12+k*.1,'sine',.02+.03*(1-k),(1-k)*90)}
function dig(){
  const c=closest();P.state='idle';holes.push({x:P.x,y:P.y+3,t:0});dust(P.x,P.y+4,12,'#8a6a4a');beep(150,.12,'square',.05,-60);
  if(c.d>DIG){say(c.d<45?'SO CLOSE. A STEP OR TWO MORE':'ONLY ROOTS HERE','#c3beba');return}
  const found={hushsilver:3};S.vein.got.push(c.v.id);grant(found);show(found);sparks(c.v.x,c.v.y-4,30,['#dff6ff','#7fe8dc','#fff'],120);shake=Math.max(shake,4);sfx.up();
  if(!left().length){S.vein.s='ready';say('ALL THREE VEINS FOUND. TELL GARRICK')}else say('SINGING SILVER! '+S.vein.got.length+'/3');save()}

/* ---------- THE SHY LIGHTS ---------- */
const GLADE=at(56,112),FEAR=88,CATCH=13,HOMES=[[-62,-20],[58,-34],[0,-52],[66,26],[-50,34],[8,46],[-14,-6]].map(([x,y])=>({x:GLADE.x+x,y:GLADE.y+y}));
let flies=[],shut=0,clock=1.4,wasX=0,wasY=0,graced=0;               // shut: 1 while they are dark. clock: time left in this phase
const caught=()=>flies.filter(f=>f.got).length;
function scatter(){flies=[0,1,2,3,4].map(i=>({x:HOMES[i].x,y:HOMES[i].y,home:i,got:false,t:i}));shut=0;clock=1.6}
/* off to a place away from you. With none free it goes out for a moment and comes back somewhere else */
const spare=(f,r)=>HOMES.map((h,i)=>i).filter(i=>i!==f.home&&!flies.some(o=>!o.got&&o.home===i)&&!near(HOMES[i],r));
function flee(f){const l=spare(f,FEAR);f.scared=.6;if(l.length)f.home=l[Math.random()*l.length|0];else f.hide=1.5;beep(1500,.12,'sine',.03,700);dust(f.x,f.y-6,3,'#ffe9a0')}
function lights(dt){
  if(!is('lights','active')){if(is('lights','ready'))trail(dt);return}
  if(!near(GLADE,260)){if(flies.length){if(caught())say('THE LIGHTS SLIP AWAY','#c3beba');flies=[]}return}
  if(!flies.length)scatter();
  const pace=Math.hypot(P.x-wasX,P.y-wasY)/dt;wasX=P.x;wasY=P.y;
  if((clock-=dt)<=0){shut=1-shut;clock=shut?.7:rand(.9,1.6);graced=0;if(near(GLADE,130))beep(shut?300:720,.06,'sine',.02)}
  /* a short grace after they wake, so stopping in time is fair */
  graced+=dt;const awake=!shut&&graced>.22;
  const loud=pace>CFG.player.speed*1.38*(window.Equip?Equip.speedMul():1)||P.state==='dodge'||P.state==='attack'||P.state==='skill';
  for(const f of flies){f.t+=dt;f.scared=Math.max(0,(f.scared||0)-dt);if(f.got)continue;
    if(f.hide>0){if((f.hide-=dt)<=0){const l=spare(f,60);if(l.length)f.home=l[Math.random()*l.length|0];f.x=HOMES[f.home].x;f.y=HOMES[f.home].y}continue}
    const h=HOMES[f.home];f.x+=(h.x-f.x)*Math.min(1,dt*3.2);f.y+=(h.y-f.y)*Math.min(1,dt*3.2);
    if(f.scared||Math.hypot(h.x-f.x,h.y-f.y)>8)continue;
    if(near(f,CATCH)&&(shut||pace<=9||!awake)){f.got=true;const n=caught();sparks(f.x,f.y-8,16,['#ffe9a0','#fff'],60);beep(700+n*120,.25,'sine',.06,240);
      if(n===5){S.lights.s='ready';save();say('ALL FIVE FOLLOW YOU. BACK TO HESSA')}else say(n+'/5 LIGHTS FOLLOW YOU');continue}
    if(near(f,FEAR)&&(loud||awake&&pace>9))flee(f)}
  trail(dt)}
/* the ones that trust you float behind you */
function trail(dt){if(!flies.length)flies=[0,1,2,3,4].map(i=>({x:P.x,y:P.y,got:true,t:i}));
  flies.filter(f=>f.got).forEach((f,i)=>{f.t+=dt*(is('lights','ready')?1:0);const a=time*1.3+i*TAU/5,x=P.x+Math.cos(a)*17,y=P.y-4+Math.sin(a)*8;if(Math.hypot(x-f.x,y-f.y)>300){f.x=x;f.y=y}f.x+=(x-f.x)*Math.min(1,dt*5);f.y+=(y-f.y)*Math.min(1,dt*5)})}

/* ---------- THE OLD SCALE ---------- */
/* the weights are never shown. Of the 16 ways to split them, only 8+3 against 6+4+1 is level */
const SCALE_=at(98,25.6),PAN=36,STONES=[[4,'#c9a24a'],[8,'#7fa8c9'],[1,'#b5503c'],[6,'#6f9a52'],[3,'#9a7ac0']].map(([w,col],i)=>({w,col,i,at:'floor',x:SCALE_.x-44+i*22,y:SCALE_.y+42}));
const pans=[{side:'L',x:SCALE_.x-PAN,y:SCALE_.y+6},{side:'R',x:SCALE_.x+PAN,y:SCALE_.y+6}];
let tilt=0,level=0;
const load_=s=>STONES.filter(o=>o.at===s).reduce((n,o)=>n+o.w,0),held=()=>STONES.find(o=>o.at==='hand'),clean=()=>{for(const o of STONES)o.at='floor';tilt=level=0};
function weigh(dt){
  if(!is('scale','active'))return;if(!near(SCALE_,330)){clean();return}
  const want=clamp((load_('R')-load_('L'))*1.5,-13,13);tilt+=(want-tilt)*Math.min(1,dt*4);
  if(STONES.every(o=>o.at==='L'||o.at==='R')&&load_('L')===load_('R')){if((level+=dt)>.9)settle()}else level=0}
function settle(){level=0;S.scale.s='ready';save();P.state='idle';const h=[P.x,P.y-8];
  Scenes.play([{wait:.2},{pan:[SCALE_.x,SCALE_.y-12],t:.7},{run(){shake=6;beep(90,.9,'sawtooth',.06,-30);dust(SCALE_.x,SCALE_.y+4,20,'#a9a7a0')}},{wait:.7},{run(){sfx.up();sparks(SCALE_.x,SCALE_.y-8,30,['#ffd45e','#fff','#7fe8dc'],110)}},
    {say:[null,'The beam comes to rest, dead level. Stone slides off stone at the foot of the scale.']},{say:[null,'Inside lies a hammer of dark silver, wrapped in cloth that turns to dust.']},{pan:h,t:.7}],()=>say('BRING THE HAMMER TO GARRICK'))}
const put=(o,s)=>{o.at=s;beep(s==='floor'?200:170,.1,'square',.045,-50);dust(P.x,P.y,3,'#a9a7a0')};

/* ---------- talking ---------- */
const JOBS=[
  {id:'vein',npc:SMITH,label:'HUMMING VEINS',open:()=>true,
    ask:['Good silver is never quite silent. Three veins lie buried out in the fog, off the road.','You cannot see them. But walk slowly, and you can hear them.','Would you find them for me?'],
    yes:'The closer you are, the faster it hums. When it hardly stops, dig.',
    thanks:['That is the sound! Hold it to your ear. Go on.','I will hang a piece by the forge, so the camp has a voice in the fog.'],done:()=>reward(600,800,{ironbark:3,briarsteel:3})},
  {id:'lights',npc:TRADER,label:'SHY LIGHTS',open:()=>true,
    ask:['My lantern fell open at the Still Ring, and all five lights flew out.','They are only small, and very shy. They hide from anything that moves.','Could you bring them back?'],
    yes:'Walk only while they are dark, and stand still when they glow. No running, no rolling!',choice:true},
  {id:'scale',npc:SMITH,label:'OLD SCALE',open:()=>Floor3.state.boss&&is('vein','done'),
    ask:['Now that the pass is open, there is something in those ruins I want to see.','The smiths here locked their best tool under a scale. It opens for an even weight.','Five stones, east of the old road. Will you try it?'],
    yes:'Use all five. Watch how far the beam leans, that tells you more than which side falls.',
    thanks:['Look at the balance on it. Whoever made this knew more than I ever will.','I will put it to work. You learned something from that scale too, I think.'],done(){f2.save().points++;reward(800,900,{hushsilver:6});say('GAINED A TRAINING POINT')}}];
const state=j=>{const s=S[j.id].s;return s==='none'?j.open()?'offer':'':s==='ready'?'ready':''};
const jobOf=n=>JOBS.find(j=>j.npc===n&&state(j)==='ready')||JOBS.find(j=>j.npc===n&&state(j));
const mark=n=>{const j=jobOf(n);return j?state(j)==='ready'?'?':'!':''};
const finish=j=>{if(S[j.id].s!=='ready')return false;S[j.id].s='done';return true};
/* Camp.talk asks here first. other() is the normal talk */
function talk(n,other){
  const j=jobOf(n);if(!j)return false;const ready=state(j)==='ready';
  startTalk(n,[ready?'You are back! Is it about the '+j.label.toLowerCase()+'?':'Before you go. There is something I could use help with.'],{choices:[j.label,'OTHER'],pick:i=>{
    if(i===1){dialog=null;other();return}
    if(ready){if(j.choice)return choose(j);startTalk(n,j.thanks,{end:()=>{if(finish(j))j.done()}});return}
    startTalk(n,j.ask,{choices:['ACCEPT','LATER'],pick:k=>{
      if(k){startTalk(n,['Then later. It will keep.']);return}
      S[j.id].s='active';if(j.id==='scale'){clean();f2.state.enemies=f2.state.enemies.filter(e=>!e.f3||keep(e.x,e.y));boars=f2.state.enemies}
      window.Guide?.pin('f3:x_'+j.id);save();sfx.up();startTalk(n,[j.yes])}})}});
  return true}
function choose(j){startTalk(TRADER,['All five! And look, they will not leave your side.','Perhaps they never liked the lantern. Should I let them live in the trees here instead?'],{choices:['LET THEM FLY','YOUR LANTERN'],pick:i=>{
  if(!finish(j))return;S.lights.free=i===0;flies=[];
  if(i===0){reward(350,800,{moonbloom:4});sparks(P.x,P.y-20,40,['#ffe9a0','#fff','#ffd45e'],130);startTalk(TRADER,['There they go! Our own stars, right over the camp.','Take these. They only grow where it is dark enough to miss the light.'])}
  else{reward(650,800);startTalk(TRADER,['Safe and warm again. I will fix that latch, I promise.','Here, this is what a good lantern is worth to me.'])}}})}

/* ---------- things to use. Same shape as Camp.spot ---------- */
function spot(){
  if(is('scale','active')&&near(SCALE_,110)){const h=held(),pan=pans.find(p=>near(p,21));
    if(pan){if(h)return{o:pan,dy:46,s:'PUT DOWN',fn(){P.state='idle';put(h,pan.side)}};
      const last=STONES.filter(o=>o.at===pan.side).pop();if(last)return{o:pan,dy:46,s:'TAKE',fn(){P.state='idle';put(last,'hand')}}}
    if(h){if(P.y>SCALE_.y+24&&near({x:h.x,y:h.y},24))return{o:h,dy:20,s:'PUT BACK',fn(){P.state='idle';put(h,'floor')}}}
    else{const o=STONES.filter(o=>o.at==='floor'&&near(o,19)).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];if(o)return{o,dy:24,s:'LIFT',fn(){P.state='idle';put(o,'hand')}}}}
  if(is('vein','active')&&!f2.safeAt(P.x,P.y)){const c=closest();if(c&&c.d<EAR*.6)return{o:P,dy:44,s:'DIG',fn:dig}}
  return null}
/* the scale stands in the way, but only while it is there. Ordinary foes keep out of that hall for as long */
const solid=(x,y,r)=>is('scale','active','ready')&&x+r>SCALE_.x-9&&x-r<SCALE_.x+9&&y+r*.6>SCALE_.y-6&&y-r*.6<SCALE_.y+3;
const keep=(x,y)=>!is('scale','active')||Math.hypot(x-SCALE_.x,y-SCALE_.y)>150;
const HALL={x:SCALE_.x,y:SCALE_.y+10,r:118,name:'FALLEN COLONNADE'},safe=(x,y)=>is('scale','active')&&Math.hypot(x-HALL.x,y-HALL.y)<HALL.r?HALL:null;

const base={update};
update=function(dt){base.update(dt);if(!on()||dialog||menu||P.dead||f2.state.fade)return;listen(dt);lights(dt);weigh(dt)};

/* ---------- pictures ---------- */
function stone(o,x,y){R(g,O,x-7,y-11,15,12);R(g,'#8f8d88',x-6,y-10,13,10);R(g,'#b9b7b0',x-6,y-10,13,3);R(g,'#6d6b68',x-6,y-2,13,2);R(g,o.col,x-2,y-7,5,4);R(g,'#fff',x-2,y-7,1,1)}
function fly(f,lit){const y=f.y-9+Math.sin(f.t*3+f.home)*2;if(lit){g.globalAlpha=.28;disc(g,'#ffe08a',f.x,y,7,7);g.globalAlpha=1;disc(g,'#ffd45e',f.x,y,2,2);R(g,'#fffbe6',f.x-1,y-1,2,2)}else{g.globalAlpha=.75;R(g,O,f.x-1,y-1,3,3);R(g,'#8a7a4a',f.x,y,1,1);g.globalAlpha=1}}
/* the camp's own stars: they stay if you let them fly */
const NEST=[[52,157.4],[57.5,154.2],[62,152.6],[68.6,155.2],[74,157.6]].map(([x,y])=>at(x,y)),CHIME=at(53.6,158.4);
function scene(list,lamp,glows,see){
  for(const h of holes)if(see(h.x,h.y)){g.globalAlpha=.7;disc(g,'#2f2118',h.x,h.y,7,3);disc(g,'#6b4a35',h.x+6,h.y+1,3,2);g.globalAlpha=1}
  if(is('vein','active')&&on())for(const r of rings){const q=6+r.t*46*(.6+r.k*.6),c=r.k>.55?'#5d93b8':r.k>.2?'#7fe8dc':'#ffe9a0';g.globalAlpha=(1-r.t/.7)*.7;for(let a=0;a<TAU;a+=.16)R(g,c,P.x+Math.cos(a)*q,P.y+Math.sin(a)*q*.5,2,1);g.globalAlpha=1}
  if(is('vein','active','ready'))for(const v of VEINS)if(S.vein.got.includes(v.id)&&see(v.x,v.y)){lamp.push([v.x,v.y-4,30]);list.push({y:v.y-4,d(){disc(g,'#2f2118',v.x,v.y,11,5);for(const[a,b]of[[-5,4],[0,7],[4,3]]){R(g,O,v.x+a-1,v.y-b-1,5,b+2);R(g,'#c9dbe6',v.x+a,v.y-b,3,b);R(g,'#7fe8dc',v.x+a,v.y-b,1,2)}}})}
  if(is('lights','active','ready'))for(const f of flies){if(!see(f.x,f.y)||f.hide>0)continue;const lit=f.got||!shut||f.scared>0;if(lit)lamp.push([f.x,f.y-9,f.got?24:36]);list.push({y:f.y+(f.got?2:0),d:()=>fly({home:0,...f},lit)})}
  if(is('lights','done')&&S.lights.free)NEST.forEach((o,i)=>{const x=o.x+Math.sin(time*.5+i*2)*22,y=o.y-14+Math.cos(time*.7+i)*9;if(!see(x,y))return;lamp.push([x,y-8,34]);list.push({y:y+20,d:()=>fly({x,y,t:time+i,home:i},Math.sin(time*1.1+i*1.7)>-.75)})});
  if(is('vein','done')&&see(CHIME.x,CHIME.y))list.push({y:CHIME.y,d(){const x=Math.round(CHIME.x),y=Math.round(CHIME.y);shadow(x,y,5,2);R(g,O,x-1,y-34,4,34);R(g,'#6b4a35',x,y-33,2,33);R(g,O,x-1,y-34,17,4);R(g,'#8a6246',x,y-33,15,2);
    for(let i=0;i<3;i++){const o=Math.round(Math.sin(time*1.6+i*1.3)*1.2);R(g,O,x+4+i*4+o,y-30,3,9+i%2*3);R(g,i%2?'#fff':'#c9dbe6',x+5+i*4+o,y-29,1,7+i%2*3)}}});
  if(is('scale','active','ready')&&see(SCALE_.x,SCALE_.y,110)){
    lamp.push([SCALE_.x,SCALE_.y-10,96]);const q=Math.round(tilt),X=Math.round(SCALE_.x),Y=Math.round(SCALE_.y);
    list.push({y:Y,d(){shadow(X,Y,18,5);R(g,O,X-15,Y-7,31,8);R(g,'#77787a',X-14,Y-6,29,6);R(g,'#a9a7a0',X-14,Y-6,29,2);if(is('scale','ready')){R(g,O,X-7,Y-4,15,4)}R(g,O,X-4,Y-46,9,40);R(g,'#8f8d88',X-3,Y-45,7,39);R(g,'#c3beba',X-3,Y-45,2,39);
      for(let i=-PAN;i<=PAN;i+=2){const y=Y-46+Math.round(q*i/PAN);R(g,O,X+i-1,y-2,4,6);R(g,level>0?'#ffe9a0':'#c9a24a',X+i,y-1,2,4)}disc(g,O,X,Y-46,5,5);disc(g,'#ffd45e',X,Y-46,3,3)}});
    for(const p of pans){const k=p.side==='L'?-1:1,y=Y-8+q*k,x=Math.round(p.x);list.push({y:p.y-3,d(){g.globalAlpha=.3;disc(g,O,x,p.y,16,4);g.globalAlpha=1;for(const s of[-1,1])for(let i=0;i<36;i+=2)R(g,'#8a7a5a',x+s*(i*.4),Y-44+q*k+i,1,2);R(g,O,x-17,y-1,35,6);R(g,'#c9a24a',x-16,y,33,4);R(g,'#ffe08a',x-16,y,33,1);
      const l=STONES.filter(o=>o.at===p.side),n=Math.min(3,l.length);l.forEach((o,i)=>stone(o,Math.round(i<3?x+(i-(n-1)/2)*13:x-7+(i-3)*14),y-(i<3?0:10)))}})}
    for(const o of STONES)if(o.at==='floor')list.push({y:o.y,d(){shadow(o.x,o.y,8,3);stone(o,Math.round(o.x),Math.round(o.y))}})}}
/* after the fog: marks over the two of them, and the stone in your hands */
function draw(){
  if(!on())return;const h=is('scale','active')&&held();if(h)stone(h,Math.round(P.x),Math.round(P.y)-23);
  if(!dialog)for(const n of Camp.folk){const m=mark(n);if(m&&near(n,400))ctext(m,n.x,n.y-38,'#ffd45e',O,2)}}

/* ---------- goals. The arrow brings you to the area and then goes quiet: the rest is the puzzle ---------- */
function quests(){
  if(!on())return[];const out=[],add=(id,name,note,row,to)=>out.push({id:'f3:x_'+id,name,note,row,to});
  if(is('vein','active'))add('vein','THE HUMMING VEINS',S.vein.got.length+'/3. LISTEN: FAST MEANS CLOSE, THEN DIG','VEINS '+S.vein.got.length+'/3',()=>{const c=closest();return!c||c.d<EAR?null:c.v});
  if(is('vein','ready'))add('vein','THE HUMMING VEINS','RETURN TO GARRICK','SEE GARRICK',()=>SMITH);
  if(is('lights','active'))add('lights','THE SHY LIGHTS','STILL RING. WALK WHILE THEY ARE DARK','LIGHTS '+caught()+'/5',()=>near(GLADE,120)?null:GLADE);
  if(is('lights','ready'))add('lights','THE SHY LIGHTS','RETURN TO HESSA','SEE HESSA',()=>TRADER);
  if(is('scale','active'))add('scale','THE OLD SCALE','BALANCE ALL FIVE STONES','BALANCE 5 STONES',()=>near(SCALE_,120)?null:SCALE_);
  if(is('scale','ready'))add('scale','THE OLD SCALE','BRING THE HAMMER TO GARRICK','SEE GARRICK',()=>SMITH);
  return out}

/* ---------- save: one optional block. What you caught, or put on the scale, is not kept ---------- */
function load(d){S=blank();flies=[];rings=[];holes=[];clean();const ok=['none','active','ready','done'];
  for(const k in S)if(ok.includes(d?.[k]?.s))S[k].s=d[k].s;
  if(Array.isArray(d?.vein?.got))S.vein.got=[...new Set(d.vein.got.filter(i=>VEINS.some(v=>v.id===i)))];if(S.vein.s==='active'&&!left().length)S.vein.s='ready';
  S.lights.free=d?.lights?.free===true}
return{spot,talk,scene,draw,quests,keep,solid,safe,load,save:()=>JSON.parse(JSON.stringify(S)),reset:()=>load(null),
  veins:VEINS,glade:GLADE,scale:SCALE_,stones:STONES,pans,get state(){return S},get flies(){return flies},get dark(){return shut},get tilt(){return tilt}};
})();
