"use strict";
/* side.js: optional Floor 2 side quests built on puzzles instead of kill counts. Load AFTER scenes.js and BEFORE camera.js.
   THE SEALED RUIN (Scholar Ivo): work out an order from an inscription, then repeat an echo.
   THE LOST SATCHEL (Scout Lira): read tracks and pick the right trail, then make a choice.
   THE COLD MIST (Nim): carry a flame that burns down with every step, so the route matters.
   THE THREE SEALS (Elder Rowan): explains what the Elite Seals are for and leads to the boss door. See seals.js. */
window.Side=(function(){
const f2=window.floor2,wx=t=>f2.size.x0+f2.mapX(t)*T,wy=t=>f2.mapY(t)*T,near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r;
const IVO=f2.scholar,FENN=f2.hermit,LIRA=f2.folk.find(n=>n.id==='scout'),NIM=f2.folk.find(n=>n.id==='herb'),ROWAN=f2.folk.find(n=>n.id==='elder');
const blank=()=>({ruin:{s:'none',stage:0},trail:{s:'none',leg:0,told:null},flame:{s:'none'},seals:{s:'none'},seen:[]});
let S=blank();
const onF2=()=>f2.state.on,outside=()=>onF2()&&P.x>-4500;
const say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};
const grant=items=>{for(const k in items)inv[k]=(inv[k]||0)+items[k]};
const show=items=>{Object.entries(items).forEach(([k,n],i)=>num(P.x,P.y+8+i*8,'+'+n+' '+ITEMS[k].name,'#fff3d6'));sfx.up()};
function reward(marks,xp,items={}){coins+=marks;if(marks)num(P.x,P.y-42,'+'+marks+' MARKS','#ffd45e');grant(items);show(items);if(xp)gain(xp);save()}

/* ---------- THE SEALED RUIN ---------- */
const C1={x:wx(65.5),y:wy(91)},RUIN_DOOR={x:C1.x,y:C1.y-26};
const RUNES=['SUN','LEAF','MOON','STAR'].map((id,i)=>({id,x:Math.round(C1.x-57+i*38),y:Math.round(C1.y+30),tone:[392,494,587,784][i],lit:0}));
const ORDER=['MOON','STAR','SUN','LEAF'];           // the only order that fits all of CLUES
const CLUES=['The moon wakes before the sun.','The star is neither first nor last.','The leaf opens the moment after the sun.'];
const stoneFace=(()=>{const[c,x]=mk(16,20);R(x,'#2b1a22',1,1,14,18);R(x,'#8f9288',2,2,12,16);R(x,'#c3beba',2,2,12,2);for(let i=0;i<3;i++)R(x,'#4fd0c0',4,6+i*3,8-i*2,1);return c})();
const INSCRIPTION={name:'INSCRIPTION',x:RUIN_DOOR.x,y:RUIN_DOOR.y,sprite:{down:[stoneFace]}};
let tried=[],echo=null;                              // echo: {seq, at, t, n}. at>=0 while it plays, n = how many you have repeated
const flashRune=(r,d=.45)=>{r.lit=d;beep(r.tone,.35,'triangle',.07)};
function startEcho(){const seq=[];while(seq.length<5){const k=Math.random()*4|0;if(k!==seq[seq.length-1])seq.push(k)}echo={seq,at:0,t:-.8,n:0}}
function replay(){echo.at=0;echo.t=-.5;echo.n=0}
function touchRune(r){
  if(S.ruin.s!=='active'){say('THE STONE IS COLD','#c3beba');return}
  if(S.ruin.stage===0){
    if(tried.includes(r.id))return;
    flashRune(r);tried.push(r.id);
    if(ORDER[tried.length-1]!==r.id){tried=[];say('THE STONES GO DARK','#ffb0a0');beep(120,.3,'square',.05,-40);return}
    if(tried.length===4){tried=[];S.ruin.stage=1;save();say('THE STONES ANSWER. REPEAT THEIR ECHO','#a8e6ff');sfx.up();startEcho()}
    return}
  if(!echo){startEcho();say('LISTEN, THEN REPEAT','#a8e6ff');return}
  if(echo.at>=0)return;                              // still playing
  flashRune(r);
  if(RUNES[echo.seq[echo.n]]!==r){say('NOT QUITE. LISTEN AGAIN','#ffb0a0');beep(120,.3,'square',.05,-40);replay();return}
  if(++echo.n===echo.seq.length)openRuin()}
function openRuin(){
  const found={relic:1,briarsteel:3,gpotion:2};echo=null;S.ruin.s='ready';grant(found);save();opening=0;
  Scenes.play([{pan:[RUIN_DOOR.x,RUIN_DOOR.y],t:.9},{run(){RUNES.forEach(r=>r.lit=2.5);beep(90,1,'sawtooth',.07,-30);shake=8}},{wait:.5},
    {run(){opening=1;shake=10;dust(RUIN_DOOR.x,RUIN_DOOR.y,40,'#c3beba');sparks(RUIN_DOOR.x,RUIN_DOOR.y-16,30,['#6fd6e8','#fff'],110);sfx.up()}},{wait:.9},
    {say:[null,'Cold air spills out. Behind the door, shelves of old tools and a sealed chest sit untouched.']}],
    ()=>{opening=1;show(found);say('TELL SCHOLAR IVO WHAT YOU FOUND')})}
let opening=1;                                       // 0 only while the door scene has not opened it yet
function readDoor(){
  if(S.ruin.s==='ready'||S.ruin.s==='done'){startTalk(INSCRIPTION,['The shelves are empty now. The door stands open.']);return}
  if(S.ruin.s!=='active'){startTalk(INSCRIPTION,['The letters are too worn to read. A scholar might know them.']);return}
  if(S.ruin.stage===1){if(!echo)startEcho();else replay();say('LISTEN, THEN REPEAT','#a8e6ff');return}
  startTalk(INSCRIPTION,[...CLUES,'Wake the four in their order.'])}

/* ---------- THE LOST SATCHEL ---------- */
const at=(x,y)=>({x:wx(x)+8,y:wy(y)+8});
const WRECK=at(30,68.4),FORK1=at(18,66),FORK2=at(16.3,71.1),toward=(a,b,d)=>{const l=Math.hypot(b.x-a.x,b.y-a.y);return{x:a.x+(b.x-a.x)*d/l,y:a.y+(b.y-a.y)*d/l}};
const COLD=[{...toward(FORK1,at(10,52),130),leg:1,from:FORK1,kind:['paw']},{...toward(FORK1,at(26,50),130),leg:1,from:FORK1,kind:['boot']},{...toward(FORK2,at(12,84),120),leg:2,from:FORK2,kind:['paw']}];
const TRACKS=[{a:WRECK,b:FORK1,leg:1,kind:['paw','drag']},{a:FORK1,b:FORK2,leg:1,kind:['paw','drag']},{a:FORK2,b:toward(FORK2,FENN,Math.hypot(FENN.x-FORK2.x,FENN.y-FORK2.y)-24),leg:2,kind:['boot']},
  ...COLD.map(c=>({a:c.from,b:c,leg:c.leg,kind:c.kind}))];
let coldAt=null,atFork=false;
/* guide target while tracking: quiet at a fork, where you choose. Down the wrong trail it points back to the fork */
const forkNow=()=>S.trail.leg===1?FORK1:FORK2,choosingTrail=()=>S.trail.s==='active'&&(S.trail.leg===1||S.trail.leg===2)&&near(forkNow(),60);
function trailTarget(){
  if(S.trail.leg===0)return WRECK;if(S.trail.leg===3)return FENN;if(choosingTrail())return null;
  const to=S.trail.leg===1?TRACKS[1]:TRACKS[2],d=k=>Math.hypot(...(()=>{const vx=k.b.x-k.a.x,vy=k.b.y-k.a.y,u=clamp(((P.x-k.a.x)*vx+(P.y-k.a.y)*vy)/(vx*vx+vy*vy),0,1);return[k.a.x+vx*u-P.x,k.a.y+vy*u-P.y]})());
  const best=TRACKS.filter(k=>k.leg===S.trail.leg).sort((a,b)=>d(a)-d(b))[0];
  return best===to?S.trail.leg===1?FORK2:FENN:forkNow()}
function examine(){
  if(S.trail.leg===0){S.trail.leg=1;save();sfx.talk();startTalk({...LIRA,x:WRECK.x,y:WRECK.y},['Lira said it was dropped here. The strap is torn.','Paw prints lead off, with a long scrape beside them. Something was dragged.'])}
  else{S.trail.leg=2;save();sfx.talk();startTalk({...LIRA,x:FORK2.x,y:FORK2.y},['The scrape stops here, and the paw prints wander on without it.','So someone picked the satchel up. Someone wearing boots.'])}}
function fennScene(){
  S.trail.leg=3;save();
  Scenes.play([{pan:[FENN.x,FENN.y-10],t:.7},{say:[FENN,'Ah. You followed the tracks. Not many could.']},{say:[FENN,'A wolf had it. Lame, half starved, tangled in the strap.']},
    {say:[FENN,"I cut it loose, and used the scout's bandages on its leg. All of them."]}],
    ()=>startTalk(FENN,['Here is the satchel. Must she know about the bandages?'],{choices:['TELL HER','KEEP QUIET'],pick:i=>{
      S.trail.s='ready';S.trail.told=i===0;save();sfx.up();
      if(i===0)startTalk(FENN,['Fair enough. Honest tracks are the easiest to follow.']);
      else{reward(0,0,{gpotion:2});startTalk(FENN,['Kind of you. Take these, I brewed too many.'])}}}))}

/* ---------- THE COLD MIST ---------- */
const C2={x:wx(86.5),y:wy(24)},PIT={x:C2.x,y:C2.y},START_FUEL=140,REACH=16;
/* fuel = how many pixels of walking a brazier gives the flame. Exactly one lighting order works; see CLAUDE.md before moving any */
const BRAZIERS=[[52,-55,85],[-133,46,265],[-92,-58,195],[95,88,173]].map(([x,y,fuel])=>({x:C2.x+x,y:C2.y+y,fuel,lit:false}));
let fuel=0,lastX=0,lastY=0,mist=1;
const flameOut=msg=>{fuel=0;BRAZIERS.forEach(b=>b.lit=false);if(msg){say(msg,'#ffb0a0');beep(300,.3,'sine',.05,-200);dust(P.x,P.y-14,8,'#c3beba')}};
function takeFlame(){BRAZIERS.forEach(b=>b.lit=false);fuel=START_FUEL;lastX=P.x;lastY=P.y;sparks(P.x,P.y-18,12,['#ff9b3a','#ffd45e'],60);beep(400,.2,'sine',.06,300);say('EVERY STEP BURNS THE FLAME DOWN')}
function lightBrazier(b){
  if(!fuel){say(b.lit?'IT BURNS STEADILY':'YOU NEED A FLAME','#c3beba');return}
  if(b.lit)return;
  b.lit=true;fuel=b.fuel;lastX=P.x;lastY=P.y;sparks(b.x,b.y-14,20,['#ff9b3a','#ffd45e','#fff'],90);beep(440+BRAZIERS.filter(o=>o.lit).length*110,.3,'triangle',.07,120);
  if(BRAZIERS.every(o=>o.lit))liftMist()}
function liftMist(){
  const found={moonbloom:4};fuel=0;S.flame.s='ready';grant(found);save();
  Scenes.play([{pan:[C2.x,C2.y],t:1},{run(){sfx.up();shake=4;lifting=true}},{wait:1.6},{run(){for(const b of BLOOMS)sparks(b.x,b.y-6,8,['#d9e4ff','#fff'],50)}},
    {say:[null,'The mist thins and rolls away. All across the hollow, pale flowers open.']}],
    ()=>{mist=0;lifting=false;show(found);say('BRING THE MOONBLOOM TO NIM')})}
let lifting=false;
const BLOOMS=[[-60,10],[-30,70],[40,40],[80,-10],[-110,0],[10,-80],[-50,-85],[60,95],[120,30]].map(([x,y])=>({x:C2.x+x,y:C2.y+y}));

/* ---------- making room: remove trees that stand in the way, and keep enemies out of the two puzzle areas ---------- */
f2.clearing(C1.x,C1.y,92);for(const dx of[-70,0,70])f2.clearing(C1.x+dx,C1.y+75,50);   // trees in front would hide the stones
f2.clearing(C2.x,C2.y,165);
const corridor=(a,b,r)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/14);for(let i=0;i<=n;i++)f2.clearing(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,r)};
corridor(C1,at(48,101),17);corridor(C2,at(78.5,17.5),17);for(const k of TRACKS)corridor(k.a,k.b,14);
f2.addSafe(62,87.6,7,6.8,'THE SEALED RUIN');f2.addSafe(79.4,19,14.2,10.2,'THE MISTY HOLLOW');
f2.solid(RUIN_DOOR.x-24,RUIN_DOOR.y-14,48,14);
/* quest objects are in the world only from ACCEPT until the turn-in. The ruin door and the mist always show: they are what those places are */
const shown=q=>S[q].s==='active'||S[q].s==='ready';
const PROPS=[...RUNES.map(r=>['ruin',f2.solid(r.x-6,r.y-7,12,7)]),...[PIT,...BRAZIERS].map(b=>['flame',f2.solid(b.x-5,b.y-6,10,6)])].map(([q,s])=>({q,s,x:s.x}));
const syncProps=()=>{for(const p of PROPS)p.s.x=shown(p.q)?p.x:-1e6};      // a hidden object must not block the way either
syncProps();

/* ---------- talking ---------- */
const JOBS=[
  {id:'seals',npc:ROWAN,q:()=>S.seals,open:()=>!f2.save().floor2BossDefeated,label:'THREE SEALS',
    ask:['The Briar Sovereign lives behind the north door. Its thorns choke our woods.','The first villagers locked that door with three seals. They are its only keys.',
      'Thornfang, the Pale Cap and Old Mireback took them, and grew huge.','Will you win back the seals, open the door, and end this?'],
    yes:()=>{const n=Seals.count();return n===3?'You have all three already! Then the north door is waiting for you.':n?'And you carry '+n+' already! Each one lights a socket on the door.':'Each seal you win lights a socket on the door. Come back when it is over.'},
    done:()=>reward(700,1000),thanks:()=>['The thorns are pulling back from the fence. I saw it this morning.','You opened a door we were all afraid of. Thank you, truly.']},
  {id:'ruin',npc:IVO,q:()=>S.ruin,open:()=>f2.save().scholar==='done',label:'SEALED RUIN',
    ask:['Your rubbings mention a store room, sealed with four stones.','It lies south of here, by the village fence. Would you try the door?'],yes:'Read the inscription first. The order is in the words.',
    done:()=>{f2.save().points++;reward(600,900);say('GAINED A TRAINING POINT')},thanks:()=>['Tools, relics, all of it whole! And you solved it with your head.','Take this. I will be cataloguing for a month.']},
  {id:'trail',npc:LIRA,q:()=>S.trail,open:()=>true,label:'LOST SATCHEL',
    ask:['I lost my satchel on the west road. Something ran off with it.','You have good eyes. Could you follow the tracks?'],yes:'Start at the broken crate on the west road. Look at what the marks tell you.',
    done:()=>{if(S.trail.told)reward(650,800);else reward(400,800)},
    thanks:()=>S.trail.told?['Fenn used my bandages on a wolf? Hah. That sounds like him.','I will take him more. Thank you for telling me straight.']:['My satchel! Odd, the bandages are gone. Well, never mind.','Thank you for bringing it back.']},
  {id:'flame',npc:NIM,q:()=>S.flame,open:()=>true,label:'COLD MIST',
    ask:['A cold mist sits on a hollow in the north east, and nothing blooms.','Four old braziers stand there. Could you carry fire to them?'],yes:'The flame shrinks as you walk. Think about your route before you set off.',
    done:()=>reward(500,800,{gpotion:2}),thanks:()=>['Moonbloom, fresh from the hollow! You must have planned that well.','These potions are for you.']}];
const jobState=j=>{const s=j.q().s;return s==='none'?(j.open()?'offer':''):s==='ready'?'ready':''};
const jobOf=n=>JOBS.find(j=>j.npc===n&&jobState(j));
function talkJob(j){const n=j.npc,ready=jobState(j)==='ready';
  startTalk(n,[ready?'You are back. Is this about the '+j.label.toLowerCase()+'?':'I could use your help with something, if you have time.'],{choices:[j.label,'OTHER'],pick:i=>{
    if(i===1){dialog=null;base.interact();return}
    if(ready)startTalk(n,j.thanks(),{end:()=>{if(j.q().s!=='ready')return;j.q().s='done';syncProps();j.done();save()}});
    else startTalk(n,j.ask,{choices:['ACCEPT','LATER'],pick:k=>{
      if(k===0){j.q().s='active';syncProps();window.Guide?.pin('f2:x_'+j.id);save();sfx.up();startTalk(n,[typeof j.yes==='function'?j.yes():j.yes])}else startTalk(n,['No hurry. The offer stands.'])}})}})}

/* what the interact key does here, or null. Also gives the prompt */
function spot(){
  if(!outside())return null;
  if(S.trail.s==='active'){
    if(S.trail.leg===0&&near(WRECK,26))return{o:WRECK,s:'EXAMINE',fn:examine};
    if(S.trail.leg===1&&near(FORK2,26))return{o:FORK2,s:'EXAMINE',fn:examine};
    if(S.trail.leg===2&&near(FENN,28))return{o:FENN,s:null,fn:fennScene}}
  if(near(C1,130)){const r=shown('ruin')&&RUNES.find(r=>Math.hypot(P.x-r.x,P.y-r.y-5)<17);if(r)return{o:r,s:'TOUCH',fn:()=>touchRune(r)};
    if(Math.hypot(P.x-RUIN_DOOR.x,P.y-RUIN_DOOR.y-8)<26)return{o:RUIN_DOOR,s:'READ',fn:readDoor}}
  if(S.flame.s==='active'&&near(C2,240)){if(near(PIT,REACH+3))return{o:PIT,s:fuel>START_FUEL-12?null:'TAKE FLAME',fn:takeFlame};
    const b=BRAZIERS.find(b=>near(b,REACH));if(b&&!b.lit)return{o:b,s:'LIGHT',fn:()=>lightBrazier(b)}}
  return null}

/* ---------- hooks ---------- */
const base={interact,update};
interact=function(){
  if(!onF2()||dialog||P.dead||f2.state.fade||f2.canDoor())return base.interact();
  const j=JOBS.find(j=>jobState(j)&&near(j.npc,j.npc.room?34:28)),s=spot();
  if(s){P.state='idle';s.fn();return}
  if(j)return talkJob(j);
  base.interact()};
update=function(dt){
  base.update(dt);if(!onF2())return;
  if(S.seals.s==='active'&&f2.save().floor2BossDefeated){S.seals.s='ready';save()}
  for(const r of RUNES)r.lit=Math.max(0,r.lit-dt);
  if(lifting)mist=Math.max(0,mist-dt*.6);
  if(dialog||P.dead||f2.state.fade){if(P.dead)fuel=0;return}
  if(!outside())return;
  arrival();
  if(echo){if(!near(C1,170))echo=null;
    else if(echo.at>=0&&(echo.t+=dt)>=0){if(echo.at<echo.seq.length){flashRune(RUNES[echo.seq[echo.at]]);echo.at++;echo.t=-.62}else{echo.at=-1;say('YOUR TURN','#a8e6ff')}}}
  if(fuel>0){const d=Math.hypot(P.x-lastX,P.y-lastY);lastX=P.x;lastY=P.y;fuel-=d;
    if(!near(C2,300))flameOut('THE FLAME DIES');else if(fuel<=0)flameOut('THE FLAME DIES. TRY ANOTHER ROUTE')}
  if(S.trail.s==='active'){const c=COLD.find(c=>c.leg===S.trail.leg&&near(c,26));if(c&&coldAt!==c)say('THE TRAIL GOES COLD HERE','#c3beba');coldAt=c||null}
  const f=choosingTrail();if(f&&!atFork)say(S.trail.leg===1?'WHICH TRAIL HAS DRAG MARKS?':'WHICH TRAIL HAS BOOT PRINTS?','#a8e6ff');atFork=f};

/* first look at Floor 2; players who already know the floor never see it */
function arrival(){
  if(S.seen.includes('arrival'))return;const s=f2.save();S.seen.push('arrival');
  if(s.chests.length||s.elites.length||s.fieldBoss||Object.keys(s.quests).length||Object.keys(s.story).length||Object.keys(s.board).length)return;
  const home=[P.x,P.y-8],town=f2.stones[0];
  Scenes.play([{wait:.4},{pan:[town.x+70,town.y+20],t:2.6},{say:[null,'Mossbell Village. Smoke, warm windows, and a fence that has seen better days.']},{pan:home,t:1.6}])}

/* ---------- drawing ---------- */
function print(kind,x,y,a,i){const c=Math.cos(a),s=Math.sin(a),side=i%2?3:-3;
  if(kind==='drag'){for(const o of[7,9])R(g,'#2a1c14',x-s*o-c*4,y+c*o-s*4,1,1),R(g,'#2a1c14',x-s*o,y+c*o,2,1),R(g,'#2a1c14',x-s*o+c*4,y+c*o+s*4,1,1);return}
  const px=x-s*side,py=y+c*side;
  if(kind==='paw'){R(g,'#2a1c14',px-1,py,3,2);R(g,'#2a1c14',px-2,py-2,1,1);R(g,'#2a1c14',px,py-3,1,1);R(g,'#2a1c14',px+2,py-2,1,1)}
  else{R(g,'#2a1c14',px-1,py-3,3,4);R(g,'#2a1c14',px-1,py+2,3,2)}}
const GLYPH={SUN(x,y,c){disc(g,c,x,y,2,2);for(const[a,b]of[[0,-4],[0,4],[-4,0],[4,0]])R(g,c,x+a,y+b)},MOON(x,y,c,bg){disc(g,c,x,y,3,3);disc(g,bg,x+2,y-1,2,2)},
  STAR(x,y,c){R(g,c,x,y-4,1,9);R(g,c,x-4,y,9,1);R(g,c,x-1,y-1,3,3)},LEAF(x,y,c){R(g,c,x-3,y,3,3);R(g,c,x-1,y-3,4,4);R(g,c,x+2,y-4,2,2);R(g,c,x-4,y+3)}};
/* called by floor2 render2 before its y-sort: flat things are drawn now, standing things join the list */
function scene(list,seen){
  if(P.x<-4500)return;
  if(S.trail.s==='active')for(const k of TRACKS){if(k.leg!==S.trail.leg)continue;
    const l=Math.hypot(k.b.x-k.a.x,k.b.y-k.a.y),a=Math.atan2(k.b.y-k.a.y,k.b.x-k.a.x);g.globalAlpha=.75;
    for(let d=12,i=0;d<l;d+=11,i++){const x=k.a.x+Math.cos(a)*d,y=k.a.y+Math.sin(a)*d;if(seen(x,y,10))for(const kind of k.kind)print(kind,x,y,a,i)}g.globalAlpha=1}
  if(S.trail.s==='active'&&S.trail.leg<2&&seen(WRECK.x,WRECK.y))list.push({y:WRECK.y,d(){shadow(WRECK.x,WRECK.y,9,3);R(g,'#2b1a22',WRECK.x-9,WRECK.y-8,18,9);R(g,'#8c5a32',WRECK.x-8,WRECK.y-7,16,7);R(g,'#2b1a22',WRECK.x-1,WRECK.y-9,4,6);R(g,'#c08a4e',WRECK.x-7,WRECK.y-6,5,1);R(g,'#c08a4e',WRECK.x+9,WRECK.y-1,6,2)}});
  if(seen(C1.x,C1.y,150)){const open=(S.ruin.s==='ready'||S.ruin.s==='done')&&opening===1;
    list.push({y:RUIN_DOOR.y,d(){arch(RUIN_DOOR.x,RUIN_DOOR.y,open,'#6fd6e8')}});
    if(shown('ruin'))for(const r of RUNES)list.push({y:r.y,d(){const on=r.lit>0||tried.includes(r.id)||S.ruin.s==='done'||S.ruin.s==='ready',bg=on?'#3a6a78':'#6b6f78';
      shadow(r.x,r.y,9,3);R(g,'#2b1a22',r.x-8,r.y-22,17,23);R(g,'#9b96a0',r.x-7,r.y-21,15,21);R(g,'#c3beba',r.x-7,r.y-21,15,2);R(g,bg,r.x-5,r.y-17,11,11);
      if(on){g.globalAlpha=.25;disc(g,'#7fe3f0',r.x,r.y-12,14,14);g.globalAlpha=1}GLYPH[r.id](r.x,r.y-12,on?'#e8ffff':'#d4d0cc',bg)}})}
  if(seen(C2.x,C2.y,230)){
    if(S.flame.s==='ready'||S.flame.s==='done')for(const b of BLOOMS)list.push({y:b.y,d(){icon('moonbloom',b.x,b.y-6)}});
    const fire=(o,on,big)=>list.push({y:o.y,d(){shadow(o.x,o.y,8,3);R(g,'#2b1a22',o.x-2,o.y-10,5,11);R(g,'#77727f',o.x-1,o.y-9,3,9);R(g,'#2b1a22',o.x-7,o.y-15,15,6);R(g,'#8f8a96',o.x-6,o.y-14,13,4);
      if(on){const w=Math.sin(time*11+o.x)*1.5;g.globalAlpha=.2;disc(g,'#ff9b54',o.x,o.y-19,14,14);g.globalAlpha=1;disc(g,'#ff7a3a',o.x,o.y-18,big?4:3,5+w|0);disc(g,'#ffd45e',o.x,o.y-17,2,3)}}});
    if(shown('flame'))fire(PIT,true,true);if(shown('flame'))for(const b of BRAZIERS)fire(b,b.lit||S.flame.s==='ready'||S.flame.s==='done')}}
/* above everything in the world */
function draw(){
  if(!outside())return;
  if(mist>0&&S.flame.s!=='done'&&S.flame.s!=='ready'||lifting){if(near(C2,520)){g.globalAlpha=.1*mist;R(g,'#c8dcd8',cam.x,cam.y,VW+1,VH+1);
    // drifting wisps: stacked pixel bars, so the mist matches the rest of the art
    for(let i=0;i<34;i++){const w=36+i*17%46,x=C2.x-190+((i*73+time*(5+i%4*3))%380),y=C2.y-125+i*61%250+Math.sin(time*.5+i)*3;
      g.globalAlpha=.17*mist*Math.sin(Math.PI*clamp((x-C2.x+190)/380,0,1));R(g,'#dcebe6',x-w/2,y,w,3);R(g,'#dcebe6',x-w/2+7,y-3,w*.6,3);R(g,'#dcebe6',x-w/2+14,y+3,w*.5,3)}
g.globalAlpha=1}}
  if(S.flame.s==='active'&&near(C2,260)){
    for(const b of BRAZIERS)if(!b.lit)ctext(''+b.fuel,b.x,b.y-28,'#ffd45e');
    if(fuel>0){g.globalAlpha=.55;for(let a=0;a<TAU;a+=TAU/72)R(g,'#ffd45e',P.x+Math.cos(a)*fuel,P.y+Math.sin(a)*fuel,2,2);g.globalAlpha=1;   // how far this flame can still go
      const h=2+Math.min(4,fuel/50)|0;disc(g,'#ff7a3a',P.x+8,P.y-20,h,h+1);disc(g,'#ffd45e',P.x+8,P.y-19,Math.max(1,h-2),h-1);ctext(''+Math.ceil(fuel),P.x,P.y-38,'#fff8e7')}}
  if(dialog)return;
  for(const n of[IVO,FENN]){const m=mark(n);if(m)ctext(m,n.x,n.y-36,'#ffd45e','#2b1a22',2)}
  const s=spot();if(s&&s.s)prompt_('['+K('interact')+'] '+s.s,s.o.x,s.o.y-(s.o===RUIN_DOOR?62:s.o===WRECK||s.o===FORK2?24:40))}
const mark=n=>{if(n===FENN)return S.trail.s==='active'&&S.trail.leg===2?'?':'';const j=jobOf(n);return j?jobState(j)==='ready'?'?':'!':''};

/* ---------- guide, quest log and tracker ---------- */
function quests(){const out=[],add=(id,name,note,to)=>out.push({id,name,note,to});
  if(S.ruin.s==='active')add('f2:x_ruin','THE SEALED RUIN',S.ruin.stage?'REPEAT THE ECHO OF THE STONES':'READ THE DOOR, WAKE THE STONES',()=>near(C1,75)?null:C1);
  if(S.ruin.s==='ready')add('f2:x_ruin','THE SEALED RUIN','RETURN TO SCHOLAR IVO',()=>IVO);
  if(S.trail.s==='active')add('f2:x_trail','THE LOST SATCHEL',['FIND THE BROKEN CRATE ON THE WEST ROAD','FOLLOW THE DRAG MARKS','FOLLOW THE BOOT PRINTS','SPEAK TO HERMIT FENN'][S.trail.leg],trailTarget);
  if(S.trail.s==='ready')add('f2:x_trail','THE LOST SATCHEL','RETURN TO SCOUT LIRA',()=>LIRA);
  if(S.flame.s==='active')add('f2:x_flame','THE COLD MIST','LIGHT ALL 4 BRAZIERS IN ONE GO',()=>near(C2,170)?null:C2);
  if(S.seals.s==='active'){const m=Seals.missing(),d=o=>Math.hypot(o.x-P.x,o.y-P.y),at=s=>boars.find(b=>b.elite===s.id&&!b.dead)||f2.eliteAt(s.id);
    if(m.length){const next=m.map(s=>({s,o:at(s)})).sort((a,b)=>d(a.o)-d(b.o))[0];add('f2:x_seals','THE THREE SEALS',Seals.count()+'/3 DOOR KEYS. NEAREST: '+next.s.from+', '+next.s.where,()=>next.o)}
    else if(!f2.save().fieldBoss)add('f2:x_seals','THE THREE SEALS','DEFEAT GRAVEHORN, WHO GUARDS THE DOOR',()=>boars.find(b=>b.boss2==='field'&&!b.dead)||f2.bossAt);
    else add('f2:x_seals','THE THREE SEALS','ENTER THE NORTH DOOR, DEFEAT THE SOVEREIGN',()=>P.x<-4500&&P.x>-8000?null:f2.door2)}
  if(S.seals.s==='ready')add('f2:x_seals','THE THREE SEALS','RETURN TO ELDER ROWAN',()=>ROWAN);
  if(S.flame.s==='ready')add('f2:x_flame','THE COLD MIST','RETURN TO NIM',()=>NIM);
  return out}
const sealRow=()=>{if(S.seals.s==='ready')return[['THREE SEALS',1,1,'f2:x_seals']];if(S.seals.s!=='active')return[];
  return[Seals.count()<3?['DOOR SEALS',Seals.count(),3,'f2:x_seals']:[f2.save().fieldBoss?'SOVEREIGN':'GRAVEHORN',0,1,'f2:x_seals']]};
const rows=()=>[...sealRow(),...[['SEALED RUIN',S.ruin,()=>S.ruin.stage,2,'ruin'],['LOST SATCHEL',S.trail,()=>S.trail.leg,3,'trail'],['COLD MIST',S.flame,()=>BRAZIERS.filter(b=>b.lit).length,4,'flame']]
  .filter(([,q])=>q.s==='active'||q.s==='ready').map(([l,q,n,m,id])=>[l,q.s==='ready'?m:Math.min(n(),m-1),m,'f2:x_'+id])];

function load(d){S=blank();tried=[];echo=null;fuel=0;lifting=false;opening=1;BRAZIERS.forEach(b=>b.lit=false);
  const ok=['none','active','ready','done'];
  for(const k of['ruin','trail','flame','seals'])if(ok.includes(d?.[k]?.s))Object.assign(S[k],d[k]);
  S.ruin.stage=S.ruin.stage?1:0;S.trail.leg=clamp(S.trail.leg|0,0,3);if(S.trail.s==='active'&&S.trail.leg===3)S.trail.leg=2;   // closed mid-choice: talk to Fenn again
  if(Array.isArray(d?.seen))S.seen=[...d.seen];mist=S.flame.s==='ready'||S.flame.s==='done'?0:1;syncProps()}
return{scene,draw,mark,quests,rows,load,save:()=>JSON.parse(JSON.stringify(S)),reset:()=>load(null),
  spots:{ruin:C1,door:RUIN_DOOR,runes:RUNES,wreck:WRECK,fork1:FORK1,fork2:FORK2,cold:COLD,hollow:C2,pit:PIT,braziers:BRAZIERS},get state(){return S},get echo(){return echo},get fuel(){return fuel}};
})();
