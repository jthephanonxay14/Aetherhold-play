"use strict";
/* first.js: Floor 1 beyond the boar hunts. Load AFTER hearth.js and BEFORE classes.js.
   LESSONS: six short steps for a new climber, worded for the class in hand. X skips them.
   FIGHTS: extra attacks for boars, Thornspitters, Old Grimtusk and Cinderhorn, all shown with Attacks zones.
   THE DARK LAMP (Pip): turn mirrors until the light reaches the lamp.   THE STUCK HATCH (Bram): push crates onto plates.
   SECRETS: four small finds with no quest, no arrow and no map mark.   SCENES: the arrival, and the first look at Cinderhorn. */
window.First=(function(){
const f2=window.floor2,O='#2b1a22',MARIBEL=NPCS[0],BRAM=NPCS[1],PIP=NPCS[2];
const near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r,onF1=()=>!f2.state.on;
const blank=()=>({tut:0,taught:false,seen:[],secrets:[],lamp:{s:'none'},yard:{s:'none'}});
let S=blank();
const tell=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};
function reward(marks,xp,items={}){coins+=marks;if(marks)num(P.x,P.y-42,'+'+marks+' MARKS','#ffd45e');
  Object.entries(items).forEach(([k,n],i)=>{inv[k]=(inv[k]||0)+n;num(P.x,P.y+8+i*8,'+'+n+' '+ITEMS[k].name,'#fff3d6')});sfx.up();if(xp)gain(xp);save()}
/* a camera stop that never shows past the edge of the map */
const look=lookF1;

/* ---------- lessons ---------- */
const DUMMY={x:430,y:932};
let walked=0,hits=0,wasClassMenu=false,rackDone=false,px=0,py=0,flashT=0;
const slot0=()=>Skills.state.slots[0],CLS=()=>Classes.id;
const STEPS=[
  {name:'WALK',text:()=>[K('up'),K('left'),K('down'),K('right')].join(' ')+' TO WALK. HOLD '+K('sprint')+' TO RUN',ok:()=>walked>70},
  {name:'ROLL',text:()=>K('dodge')+' TO ROLL. NOTHING CAN HIT YOU IN THE MIDDLE OF A ROLL',ok:()=>P.state==='dodge'},
  {name:'CLASS',text:()=>'CHOOSE HOW YOU FIGHT AT THE WEAPON RACK',ok:()=>Classes.picked||rackDone,to:()=>Classes.RACK},
  {name:'FIGHT',text:()=>({swordsman:'AIM WITH THE MOUSE. '+K('attack')+' THREE TIMES AT THE STRAW DUMMY FOR A COMBO',archer:'HOLD '+K('attack')+' TO DRAW, LET GO TO SHOOT THE STRAW DUMMY',
    mage:'HOLD '+K('attack')+' TO THROW ORBS AT THE STRAW DUMMY',healer:K('attack')+' TO SWING AT THE STRAW DUMMY. REAL FOES HEAL YOU WHEN HIT'})[CLS()],ok:()=>hits>=(Classes.ranged()?2:3),to:()=>DUMMY},
  {name:'SKILL',text:()=>K('skill')+' FOR '+(Skills.DEF[slot0()]?.name||'YOUR SKILL')+'. SKILLS NEED A MOMENT TO COME BACK',ok:()=>!slot0()||Skills.cdLeft(slot0())>0,to:()=>DUMMY},
  {name:'TALK',text:()=>K('interact')+' TO TALK. WARDEN MARIBEL WAITS BY THE GATE',ok:()=>!!MARIBEL.talked,to:()=>MARIBEL}];
const teaching=()=>S.tut<STEPS.length;
const veteran=()=>quest!=='none'||P.lv>1||P.xp>0||kills>0||gk>0||floor1BossDefeated;      // already playing: never teach
function endLessons(taught){S.tut=STEPS.length;S.taught=taught;save()}
function lessons(dt){
  if(!teaching())return;if(veteran()){endLessons(S.tut>=4);return}
  flashT=Math.max(0,flashT-dt);
  const d=Math.hypot(P.x-px,P.y-py);if(d<8)walked+=d;px=P.x;py=P.y;
  if(!STEPS[S.tut].ok())return;
  S.tut++;hits=0;flashT=.6;beep(880,.12,'triangle',.05,300);sparks(P.x,P.y-12,10,['#ffd45e','#fff'],60);
  if(teaching())save();else endLessons(true)}
const canSkip=()=>!Object.values(bind).includes('KeyX');
function lessonPanel(){
  if(!teaching()||!started||menu||dialog||P.dead||!onF1())return;
  const s=STEPS[S.tut],t=s.text(),head='LESSON '+(S.tut+1)+'/'+STEPS.length+'  '+s.name,skip=canSkip()?'[X] SKIP':'',w=Math.min(VW-8,Math.max(tw(t),tw(head)+tw(skip)+20)+16),x=(VW-w)/2|0,y=VH-62;
  panel(x,y,w,26);text(head,x+8,y+6,flashT>0?'#4f8038':'#b5503c',null);if(skip)text(skip,x+w-8-tw(skip),y+6,'#8a7661',null);text(t,x+8,y+15,'#2f7f86',null)}

/* the straw dummy: an enemy that cannot fight back or fall */
const dummy=()=>({prop:'dummy',f1prop:true,x:DUMMY.x,y:DUMMY.y,hx:DUMMY.x,hy:DUMMY.y,r:8,hp:1e6,inv:0,flash:0,kx:0,ky:0,dead:false,rt:0,state:'idle',aggro:false,sway:0});
solids.push({x:DUMMY.x-6,y:DUMMY.y-6,w:12,h:6});
function addDummy(){if(onF1()&&!boars.some(b=>b.f1prop))boars.push(dummy())}
const TOUGH=50;                                      // one hit this strong opens the dummy's secret
function hitDummy(b,dmg,kb,ang,big){
  dmg=Math.round(dmg*atkMul()+rand(-1,2));b.inv=CFG.boar.iframes;b.flash=.1;b.sway=.5;hits++;num(b.x,b.y-26,''+dmg,big?'#ffd45e':'#fff8e7',big);
  for(let i=0;i<7;i++)parts.push({x:b.x+rand(-5,5),y:b.y-rand(8,20),vx:rand(-50,50),vy:rand(-50,-5),g:120,t:0,life:rand(.3,.6),c:i%2?'#e8c56a':'#c9983a',s:2});
  hitstop=.03;shake=Math.max(shake,2);sfx.hit();
  if(!found('dummy')){if(dmg>=TOUGH)find('dummy');else if(dmg>=TOUGH*.7)tell('THE STRAW ALMOST SPLITS','#a8e6ff')}}
function drawDummy(b){const s=Math.round(Math.sin(b.sway*34)*b.sway*7),x=Math.round(b.x),y=Math.round(b.y),c=b.flash>0?'#fff':'#e8c56a',k='#c9983a',open_=found('dummy');shadow(x,y,9,3);
  R(g,O,x-2,y-10,5,11);R(g,'#8a5230',x-1,y-9,3,9);
  R(g,O,x-12+s,y-22,25,6);R(g,c,x-11+s,y-21,23,4);R(g,k,x-11+s,y-18,23,1);
  R(g,O,x-6+s,y-25,13,17);R(g,c,x-5+s,y-24,11,15);for(let i=0;i<5;i++)R(g,k,x-4+s+i*2,y-22+(i*5)%9,1,4);R(g,'#8c3a30',x-5+s,y-13,11,2);
  if(open_)R(g,O,x-2+s,y-21,5,6);
  disc(g,O,x+s,y-30,6,6);disc(g,c,x+s,y-30,5,5);R(g,O,x-3+s,y-31,2,2);R(g,O,x+2+s,y-31,2,2);R(g,k,x-2+s,y-27,5,1);R(g,'#8c3a30',x-4+s,y-25,9,2)}

/* ---------- fights ---------- */
/* TUNING: damage before armor. Boars and spitters keep to the simple attacks until level 2, and boars charge twice from level 3 */
const HIT={sweep:12,patch:12,tusk:20,cinder:26};
Attacks.MOVES.lanes={title:'CINDER LANES',dur:2.7,run(e,o){for(let i=0;i<8;i++)Attacks.add({owner:e,style:'fire',kind:'lane',x:ROOM.x0+25+i*50,y:ROOM.y0+4,ang:Math.PI/2,len:264,w:44,delay:(i%2)*1.05,tell:1.05,dmg:o.dmg})}};
Attacks.MOVES.wheel={title:'BURNING WHEEL',dur:3.2,run(e,o){const a0=Math.atan2(P.y-e.y,P.x-e.x)+.7,turn=Math.random()<.5?1:-1;
  for(let i=0;i<9;i++)for(const arm of[0,Math.PI])Attacks.add({owner:e,style:'fire',kind:'lane',x:e.x,y:e.y,ang:a0+arm+turn*i*.32,len:210,w:20,delay:i*.22,tell:.8,dmg:o.dmg})}};
Object.assign(Attacks.SETS,{grimtusk:['boulder','fissure'],grimtusk2:['quake','boulder','fissure'],cinder1:['lanes'],cinder2:['wheel','lanes']});
const zone_=o=>Attacks.add(o);
/* called just before an enemy thinks: may swap its next move for one of these */
function plan(b,dt){
  const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1,due=b.t-dt<=0;
  if(b.queue)Attacks.tickCaster(b,dt,move);
  if(P.dead)return;
  if(b.lord||b.boss){
    if(b.state!=='chase'||!due||b.boss&&!inClearing())return;
    b.n=(b.n||0)+1;if(b.n%(b.lord?3:2))return;
    const weak=b.lord?b.phase===2:b.hp<b.max/2,t=Attacks.cast(b,b.lord?weak?'cinder2':'cinder1':weak?'grimtusk2':'grimtusk',{dmg:b.lord?HIT.cinder+(weak?3:0):HIT.tusk});
    b.face=dx>0?'r':'l';b.state='cast';b.t=b.dur=t+dt;banner={s:b.casting,t:0,small:true,col:'#ff9b54'};return}
  if(b.spit){
    if(P.lv<2||b.state==='windup'||b.state==='stagger'||!due||P.y>=WALL_Y-24||!fields(P.x,P.y)||d>=CFG.spitter.sight)return;
    b.n=(b.n||0)+1;b.fan=b.n%3===1;
    if(b.n%3===2){zone_({owner:b,x:P.x,y:P.y,r:20,tell:.95,dmg:HIT.patch});b.swing=.95;b.state='rest';b.t=1.7+dt;beep(180,.4,'sine',.04,150)}
    return}
  if(P.lv>=2&&b.state==='chase'&&b.aggro&&due&&d<44&&(b.n=(b.n||0)+1)%3===2){
    zone_({owner:b,style:'rock',kind:'cone',x:b.x,y:b.y,ang:Math.atan2(dy,dx),half:.95,r:42,tell:.65,dmg:HIT.sweep});b.swing=.65;b.face=dx>0?'r':'l';b.state='rest';b.t=1.35+dt;beep(120,.3,'sawtooth',.04,60)}}
const quietSpots=()=>[...(S.lamp.s==='active'?[LAMP_BOX]:[]),...(S.yard.s==='active'?[YARD_BOX]:[])];
const inBox=(o,q,m=0)=>o.x>q.x0-m&&o.x<q.x1+m&&o.y>q.y0-m&&o.y<q.y1+m;

/* ---------- THE DARK LAMP ---------- */
/* TUNING: found by script. 8 mirrors on a 6 x 5 grid; the light must use 7 of them, and two turn together. The start is 6 turns from the answer */
const GX=318,GY=310,DX=28,DY=26,COLS_=6,ROWS_=5,SRC_ROW=2,LAMP_CELL=6,CELLS=[5,15,21,24,4,3,27,22],PAIR=[5,2],START_STATE=230;
const cellAt=c=>({x:GX+(c%COLS_)*DX,y:GY+(c/COLS_|0)*DY}),LAMP=cellAt(LAMP_CELL),SUN={x:GX-DX,y:GY+SRC_ROW*DY},MID={x:388,y:362};
const MIRRORS=CELLS.map((c,i)=>({...cellAt(c),i,pair:PAIR.includes(i),spin:0})),LAMP_BOX={x0:SUN.x-14,x1:GX+5*DX+16,y0:GY-24,y1:GY+4*DY+16};
let turned=START_STATE,ray=null;
/* follow the light. bit on: \ , bit off: / */
function trace(st){let x=-1,y=SRC_ROW,dx=1,dy=0;const pts=[[SUN.x,SUN.y]];
  for(let i=0;i<60;i++){x+=dx;y+=dy;const wx=GX+x*DX,wy=GY+y*DY;
    if(x<0||y<0||x>=COLS_||y>=ROWS_){pts.push([wx-dx*DX*.35,wy-dy*DY*.35]);return{pts,lit:false}}
    const c=x+y*COLS_;if(c===LAMP_CELL){pts.push([wx,wy]);return{pts,lit:true}}
    const k=CELLS.indexOf(c);if(k<0)continue;pts.push([wx,wy]);if(st>>k&1)[dx,dy]=[dy,dx];else[dx,dy]=[-dy,-dx]}
  return{pts,lit:false}}
const solvedState=()=>{for(let s=0;s<256;s++)if(trace(s).lit)return s;return 0};
function turnMirror(m){for(const o of m.pair?MIRRORS.filter(q=>q.pair):[m]){turned^=1<<o.i;o.spin=.25}ray=trace(turned);beep(620,.1,'triangle',.05,m.pair?250:120);if(ray.lit)lampLit()}
function lampLit(){S.lamp.s='ready';save();
  Scenes.play([{wait:.35},{run(){sfx.up();shake=3;sparks(LAMP.x,LAMP.y-24,34,['#ffd45e','#fff','#ffe9a0'],120)}},{pan:look(LAMP.x,LAMP.y-10),t:.8},{wait:.5},
    {say:[null,'The old lamp drinks in the light, flickers, and holds. You could see it from the gate.']}],()=>tell('TELL PIP THE LAMP IS LIT'))}

/* ---------- THE STUCK HATCH ---------- */
/* TUNING: found by script. A 5 x 4 yard; 8 pushes is the shortest answer. Cells count left to right, top to bottom */
const YX=497,YY=496,C=20,YW=5,YH=4,HATCH=13,PLATES=[18,3,1],CRATES=[11,8,7],DOOR_ROW=1;
const yc=c=>({x:YX+(c%YW)*C+C/2,y:YY+(c/YW|0)*C+C-2}),YARD_BOX={x0:YX-26,x1:YX+YW*C+8,y0:YY-14,y1:YY+YH*C+10},YARD={x:YX+YW*C/2,y:YY+YH*C/2},BELL={x:YX-13,y:YY+52};
const crates=CRATES.map(c=>({c,x:0,y:0,s:{x:-1e6,y:0,w:C-2,h:C-3}}));
const HIDE=-1e6,quest_=[];                             // solids that only exist while their quest does: {q, s, x}
const qSolid=(q,x,y,w,h)=>{const s={x:HIDE,y,w,h};solids.push(s);quest_.push({q,s,x})};
for(const[x,y,w,h]of[[YX-4,YY-5,YW*C+8,4],[YX-4,YY+YH*C+1,YW*C+8,4],[YX+YW*C+1,YY-5,4,YH*C+10],[YX-4,YY-5,4,DOOR_ROW*C+5],[YX-4,YY+(DOOR_ROW+1)*C,4,(YH-DOOR_ROW-1)*C+5]])qSolid('yard',x,y,w,h);
qSolid('yard',YX+(HATCH%YW)*C,YY+(HATCH/YW|0)*C+2,C,C-2);qSolid('yard',BELL.x-3,BELL.y-4,6,4);
for(const m of MIRRORS)qSolid('lamp',m.x-5,m.y-5,10,5);qSolid('post',LAMP.x-7,LAMP.y-7,14,7);qSolid('lamp',SUN.x-7,SUN.y-6,14,6);
for(const k of crates)solids.push(k.s);
/* quest objects stand only from ACCEPT until the turn-in. The lamp itself ('post') stays lit afterwards: it is what the quest was for */
const shown=q=>q==='post'?S.lamp.s!=='none':S[q].s==='active'||S[q].s==='ready',solved=q=>S[q].s==='ready'||S[q].s==='done';
function placeCrates(list){crates.forEach((k,i)=>{k.c=list[i];const p=yc(k.c);k.x=p.x;k.y=p.y;settle(k)})}
function settle(k){k.s.x=shown('yard')?YX+(k.c%YW)*C+1:HIDE;k.s.y=YY+(k.c/YW|0)*C+2}
const TUFTS=grass.filter(a=>inBox(a,{x0:YX-6,x1:YX+YW*C+6,y0:YY-4,y1:YY+YH*C+12})).map(a=>({a,x:a.x}));
function sync(){for(const t of TUFTS)t.a.x=shown('yard')?HIDE:t.x;for(const q of quest_)q.s.x=shown(q.q)?q.x:HIDE;placeCrates(solved('yard')?PLATES:CRATES);turned=solved('lamp')?solvedState():START_STATE;ray=trace(turned)}
let pushT=0,pushing=null;
function pushCrates(dt){
  for(const k of crates){const p=yc(k.c),v=110*dt;k.x+=clamp(p.x-k.x,-v,v);k.y+=clamp(p.y-k.y,-v,v)}
  if(S.yard.s!=='active'||P.dead||P.state!=='walk'&&P.state!=='idle'){pushT=0;return}
  const[ix,iy]=moveInput(),dx=Math.abs(ix)>.9?Math.sign(ix):0,dy=Math.abs(iy)>.9?Math.sign(iy):0;if(!dx===!dy){pushT=0;return}
  const k=crates.find(k=>{const a=k.s,mx=a.x+a.w/2,my=a.y+a.h/2;if(dx)return Math.abs(P.y-my)<a.h/2+1&&(dx>0?a.x-(P.x+P.r):P.x-P.r-a.x-a.w)<2.5&&(mx-P.x)*dx>0&&Math.abs(mx-P.x)<a.w/2+P.r+3;
    return Math.abs(P.x-mx)<a.w/2+1&&(my-P.y)*dy>0&&Math.abs(my-P.y)<a.h/2+P.r*.6+3});
  if(!k||k!==pushing){pushing=k||null;pushT=0;if(!k)return}
  if((pushT+=dt)<.16)return;pushT=-.12;
  const x=k.c%YW+dx,y=(k.c/YW|0)+dy,to=x+y*YW;
  if(x<0||y<0||x>=YW||y>=YH||to===HATCH||crates.some(o=>o.c===to)){beep(110,.07,'square',.03,-30);return}
  k.c=to;settle(k);dust(k.x,k.y,5,'#d9b98a');beep(150,.12,'square',.04,-50);
  if(PLATES.includes(to))beep(520,.15,'triangle',.06,160);
  if(crates.every(o=>PLATES.includes(o.c)))hatchOpen()}
const STASH={potion:3,tusk:1};
let opening=1;                                         // 0 only until the scene opens the hatch
function hatchOpen(){const h=yc(HATCH);S.yard.s='ready';opening=0;for(const k in STASH)inv[k]=(inv[k]||0)+STASH[k];save();
  Scenes.play([{wait:.3},{run(){beep(80,.8,'sawtooth',.06,-30);shake=6}},{wait:.5},{run(){opening=1;shake=7;dust(h.x,h.y,24,'#c9a27a');sfx.up()}},{pan:look(h.x,h.y),t:.5},
    {say:[null,'The hatch drops open. Inside: dry shelves, a few potions, and a lump of old ivory with a note. For whoever has the patience.']}],
    ()=>{opening=1;Object.entries(STASH).forEach(([k,n],i)=>num(P.x,P.y+8+i*8,'+'+n+' '+ITEMS[k].name,'#fff3d6'));tell('TELL BRAM THE HATCH IS OPEN')})}

/* ---------- secrets ---------- */
const NOOK={x:712,y:392},FOUNT_BACK={x:FOUNT.x,y:FOUNT.y-36},GLINT=bushes.find(b=>b.x===100&&b.y===330);
const SECRETS={dummy:{at:DUMMY,marks:80,xp:80},nook:{at:NOOK,items:{potion:3},xp:60},bush:{at:GLINT,items:{hide:5},marks:30,xp:60},fount:{at:FOUNT_BACK,marks:60,xp:60}};
const found=id=>S.secrets.includes(id);
function find(id){if(found(id))return;const s=SECRETS[id];S.secrets.push(id);sparks(s.at.x,s.at.y-10,30,['#ffd45e','#fff','#a8e6ff'],110);reward(s.marks||0,s.xp,s.items);tell('SECRET FOUND '+S.secrets.length+'/'+Object.keys(SECRETS).length)}
let glintT=3;
function secretsUpdate(dt){
  if(!found('bush')&&GLINT&&near(GLINT,220)){
    if((glintT-=dt)<=0){glintT=rand(3,5);GLINT.rustle=.5;sparks(GLINT.x,GLINT.y-9,5,['#ffd45e','#fff'],35)}
    if(P.state==='dodge'&&bushNow===GLINT)find('bush')}}

/* ---------- talking ---------- */
const JOBS=[
  {id:'lamp',npc:PIP,open:()=>!teaching(),label:'DARK LAMP',
    ask:["My gran's sun lamp stands in the field past the gate. Climbers followed it home.",'The mirrors got knocked about, and it has been dark for years. Would you set them right?'],
    yes:'Follow the light from the sun stone. And mind the two blue mirrors, they turn together.',
    done:()=>reward(120,150,{potion:2}),thanks:['I can see it from my window! Gran would have cried. I might, too.','Take these. And come by for bread, any morning you like.']},
  {id:'yard',npc:BRAM,open:()=>!teaching()&&quest==='complete',label:'STUCK HATCH',
    ask:['My father dug a store out by the gate wall. The hatch has not opened since.','Three crates, three plates. I have shoved them about for years. Care to try?'],
    yes:'You can push a crate, but never pull one. Ring the bell out there to put them back.',
    done:()=>reward(150,200),thanks:['For whoever has the patience. Hah! That was him all over.','Keep what was in there. He would have liked you.']}];
const later={};
const jobState=j=>{const s=S[j.id].s;return s==='none'?j.open()&&!(later[j.id]>time)?'offer':'':s==='ready'?'ready':''};
/* copies, so the shop does not open when a talk with Bram ends */
const voice=n=>Object.assign(Object.create(n),{});
function talkJob(j){const n=voice(j.npc),ready=jobState(j)==='ready';j.npc.dir=face(Math.atan2(P.y-n.y,P.x-n.x));
  startTalk(n,[ready?'You are back. Is this about the '+j.label.toLowerCase()+'?':'I could use your help with something, if you have time.'],{choices:[j.label,'OTHER'],pick:i=>{
    if(i===1){dialog=null;if(!ready)later[j.id]=time+90;base.interact();return}
    if(ready)startTalk(n,j.thanks,{end:()=>{if(S[j.id].s!=='ready')return;S[j.id].s='done';sync();j.done();save()}});
    else startTalk(n,j.ask,{choices:['ACCEPT','LATER'],pick:k=>{
      if(k){later[j.id]=time+90;startTalk(n,['No hurry. The offer stands.']);return}
      S[j.id].s='active';sync();window.Guide?.pin('f1:x_'+j.id);save();sfx.up();startTalk(n,[j.yes])}})}})}
function spot(){
  if(!onF1()||inRoom())return null;
  if(!found('fount')&&near(FOUNT_BACK,15))return{o:FOUNT_BACK,s:'REACH IN',dy:26,fn(){find('fount');P.dir='down'}};
  if(!found('nook')&&near(NOOK,20))return{o:NOOK,s:'OPEN',dy:30,fn(){P.state='idle';find('nook');Scenes.play([{say:[null,'An old pack, hung out of reach of the boars. The owner never came back for it.']}])}};
  if(S.lamp.s==='active'){let m=null,b=17;for(const q of MIRRORS){const d=Math.hypot(P.x-q.x,P.y-q.y+2);if(d<b){b=d;m=q}}if(m)return{o:m,s:'TURN',dy:36,fn:()=>turnMirror(m)}}
  if(S.yard.s==='active'&&near(BELL,18))return{o:BELL,s:'RESET CRATES',dy:34,fn(){placeCrates(CRATES);beep(1180,.5,'triangle',.06,-60);tell('THE CRATES ARE BACK','#a8e6ff')}};
  return null}

/* ---------- scenes ---------- */
function arrival(){
  if(S.seen.includes('arrival')||S.tut>0||!near(START,60))return;S.seen.push('arrival');save();
  const home=[cam.x+VW/2,cam.y+VH/2];
  Scenes.play([{wait:.5},{say:[null,'Firstlight. The first town of the tower, and the last safe street for a long way up.']},{pan:look(GATE_X,WALL_Y+20),t:2.2},
    {say:[null,'Beyond the gate, the boars. Beyond them, a door nobody has opened in a long time.']},{pan:home,t:1.6}])}
function vault(){
  if(S.seen.includes('vault')||floor1BossDefeated||!inRoom())return;const l=boars.find(b=>b.lord&&!b.dead);if(!l)return;
  S.seen.push('vault');save();const home=[cam.x+VW/2,cam.y+VH/2];banner=null;
  Scenes.play([{wait:.3},{pan:[l.x,l.y+16],t:1.1},{say:[null,'Something huge shifts between the torches. The floor is warm.']},{run(){shake=9;beep(70,1,'sawtooth',.08,-30);sparks(l.x,l.y-20,40,['#ff7a3a','#ffd45e','#fff'],140)}},{wait:.6},
    {say:[null,'Cinderhorn, warden of the first floor. It burns the ground before it strikes. Watch your feet.']},{pan:home,t:.7}],()=>{l.state='intro';l.t=1.1})}

/* ---------- hooks ---------- */
const base={update,interact,press,drawHUD,updateBoar,hurtBoar,drawBoar,spawnWorld};
spawnWorld=function(){base.spawnWorld();addDummy()};
drawBoar=function(b){b.f1prop?drawDummy(b):base.drawBoar(b)};
hurtBoar=function(b,...a){if(b.f1prop)return hitDummy(b,...a);b.mad=6;return base.hurtBoar(b,...a)};
updateBoar=function(b,dt){
  if(b.f1prop){b.inv=Math.max(0,b.inv-dt);b.flash=Math.max(0,b.flash-dt);b.sway=Math.max(0,b.sway-dt);return}
  if(b.dead||dialog)return base.updateBoar(b,dt);
  b.mad=Math.max(0,(b.mad||0)-dt);b.swing=Math.max(0,(b.swing||0)-dt);
  const ox=b.x,oy=b.y,was=b.state,boss=b.boss||b.lord,boxes=boss?[]:quietSpots(),calm=!P.dead&&!b.mad&&boxes.some(q=>inBox(P,q));
  if(calm){P.dead=true;try{base.updateBoar(b,dt)}finally{P.dead=false}}      // nobody hunts you while you work on a puzzle, unless you hit them first
  else{plan(b,dt);base.updateBoar(b,dt)}
  if(boxes.some(q=>inBox(b,q,4)&&!inBox({x:ox,y:oy},q,4))){b.x=ox;b.y=oy}
  if(b.boss&&b.state==='cast'&&b.t<=0){b.state='recover';b.t=1.1}
  if(b.spit&&b.fan&&was==='windup'&&b.state==='rest'){b.fan=false;const a=Math.atan2(b.cy,b.cx),v=CFG.spitter.shot;for(const s of[-.34,.34])shots.push({x:b.x+Math.cos(a+s)*9,y:b.y+Math.sin(a+s)*9,vx:Math.cos(a+s)*v,vy:Math.sin(a+s)*v,t:0})}
  if(b.boar&&!boss&&!b.spit&&was==='charge'&&b.state==='rest'&&P.lv>=3&&b.aggro&&!b.again&&(b.n||0)%3===1){b.again=true;b.state='windup';b.t=.5;const l=Math.hypot(P.x-b.x,P.y-b.y)||1;b.cx=(P.x-b.x)/l;b.cy=(P.y-b.y)/l}
  else if(b.state==='chase')b.again=false};
update=function(dt){
  const frozen=dialog||hitstop>0;base.update(dt);if(!onF1())return;
  for(const m of MIRRORS)m.spin=Math.max(0,m.spin-dt);
  if(menu==='class')wasClassMenu=true;else if(wasClassMenu){wasClassMenu=false;rackDone=true}
  if(!window.Together?.linked&&(warp||P.dead||!inRoom()&&P.y>WALL_Y-10)){if(Attacks.count)Attacks.clear();for(const b of boars)if(b.queue)Attacks.cancel(b)}
  if(frozen||dialog||warp||menu)return;
  for(const b of boars)if((b.casting||b.swing>0)&&(b.dead||!b.lord&&!b.boss&&(b.state==='stagger'||b.fx?.stun)||b.casting&&b.state!=='cast')){Attacks.cancel(b);b.swing=0}
  Attacks.update(dt);if(P.dead)return;
  lessons(dt);pushCrates(dt);secretsUpdate(dt);if(dialog)return;arrival();vault()};
interact=function(){
  if(!onF1()||dialog||P.dead||warp||menu)return base.interact();
  const j=JOBS.find(j=>jobState(j)&&near(j.npc,28));if(j)return talkJob(j);
  const s=spot();if(s){s.fn();return}
  base.interact()};
press=function(code){if(code==='KeyX'&&canSkip()&&teaching()&&started&&!menu&&!dialog&&onF1()){endLessons(false);tell('LESSONS SKIPPED','#a8e6ff');return}base.press(code)};
drawHUD=function(){base.drawHUD();lessonPanel()};

/* ---------- drawing ---------- */
/* flat on the ground, before anything stands on it */
function flat(cx,cy){
  if(!inRoom()&&shown('yard')&&inBox({x:cx+VW/2,y:cy+VH/2},YARD_BOX,Math.max(VW,VH))){
    R(g,'#8f7448',YX-3,YY-3,YW*C+6,YH*C+6);R(g,'#b8955f',YX,YY,YW*C,YH*C);for(let i=0;i<YW;i++)for(let j=0;j<YH;j++)if((i+j)%2)R(g,'#ad8a56',YX+i*C,YY+j*C,C,C);
    for(const p of PLATES){const x=YX+(p%YW)*C,y=YY+(p/YW|0)*C,on=crates.some(k=>k.c===p);R(g,O,x+2,y+2,16,16);R(g,on?'#ffd45e':'#8f8a96',x+3,y+3,14,14);R(g,on?'#fff3b0':'#b9b4bf',x+3,y+3,14,2);R(g,on?'#e8a83a':'#6f6a78',x+7,y+7,6,6)}
    const h=yc(HATCH),x=h.x-10,y=h.y-18,open_=solved('yard')&&opening;R(g,O,x,y,20,20);R(g,'#8f8a96',x+1,y+1,18,18);R(g,O,x+3,y+3,14,14);
    if(open_){for(let i=0;i<4;i++)R(g,['#6b5040','#543d32','#3d2b26','#261a1a'][i],x+4,y+4+i*3,12,3)}else{R(g,'#8c5a32',x+4,y+4,12,12);R(g,'#6b4024',x+9,y+4,2,12);R(g,'#c9c2b8',x+6,y+9,8,2)}}
  for(const b of boars)if(!b.dead&&b.spit&&b.fan&&b.state==='windup'){g.globalAlpha=b.t>CFG.spitter.windup*.3?.35:.7;const a=Math.atan2(b.cy,b.cx);
    for(const s of[-.34,.34])for(let i=12;i<150;i+=8){const x=b.x+Math.cos(a+s)*i,y=b.y+Math.sin(a+s)*i;if(y>BOAR_LIMIT||atHollow(x,y)||blocked(x,y,2))break;R(g,'#ff5747',x-1,y-1,3,3)}g.globalAlpha=1}
  if(inRoom()){g.save();g.beginPath();g.rect(ROOM.x0,ROOM.y0,400,272);g.clip();Attacks.draw(cx,cy);g.restore()}else Attacks.draw(cx,cy)}
function rail(x0,x1,y){return{y,d(){for(let x=x0;x<=x1;x+=C){R(g,O,x-2,y-11,5,12);R(g,'#a8713f',x-1,y-10,3,10)}for(const h of[8,4]){R(g,O,x0,y-h-1,x1-x0,4);R(g,'#c08a4e',x0,y-h,x1-x0,2)}}}}
function side(x,y0,y1){return{y:y1,d(){R(g,O,x-2,y0-8,4,y1-y0);R(g,'#c08a4e',x-1,y0-8,2,y1-y0);for(let y=y0;y<=y1;y+=C){R(g,O,x-2,y-11,5,12);R(g,'#a8713f',x-1,y-10,3,10)}}}}
function scene(list,seen){
  if(inRoom())return;
  if(!found('nook')&&seen(NOOK.x,NOOK.y))list.push({y:NOOK.y,d(){const x=NOOK.x,y=NOOK.y;shadow(x,y,8,3);R(g,O,x-7,y-13,14,14);R(g,'#8a6a3a',x-6,y-12,12,12);R(g,'#a8874e',x-6,y-12,12,4);R(g,O,x-6,y-8,12,1);R(g,'#f0b541',x-1,y-8,3,3)}});
  if(shown('yard')&&seen(YARD.x,YARD.y)){const x1=YX+YW*C,y1=YY+YH*C,d0=YY+DOOR_ROW*C,d1=d0+C;
    list.push(rail(YX-2,x1+2,YY-1),rail(YX-2,x1+2,y1+4),side(YX-2,YY-1,d0),side(YX-2,d1+4,y1+4),side(x1+2,YY-1,y1+4));
    for(const k of crates)list.push({y:k.y,d(){g.drawImage(CRATE,Math.round(k.x-9),Math.round(k.y-19));R(g,'#f0b541',Math.round(k.x)-3,Math.round(k.y)-17,6,2)}});
    list.push({y:BELL.y,d(){const x=BELL.x,y=BELL.y;shadow(x,y,6,2);R(g,O,x-2,y-22,5,23);R(g,'#8a5230',x-1,y-21,3,21);R(g,O,x-1,y-24,11,4);R(g,'#a8713f',x,y-23,9,2);disc(g,O,x+7,y-16,4,4);disc(g,'#f0b541',x+7,y-16,3,3);R(g,'#fff3b0',x+6,y-18,1,3);R(g,O,x+7,y-12,1,2)}})}
  if(shown('post')&&seen(MID.x,MID.y,220)){
   if(shown('lamp')){
    for(const m of MIRRORS)list.push({y:m.y,d(){const{x,y}=m,back=turned>>m.i&1;shadow(x,y,7,2);R(g,O,x-4,y-4,9,5);R(g,m.pair?'#3f7fd0':'#8f8a96',x-3,y-3,7,3);R(g,O,x-1,y-9,3,6);R(g,'#77727f',x,y-9,1,6);
      const f=m.spin>0?Math.abs(m.spin-.125)/.125:1,put=(c,w,o)=>{for(let i=-7;i<=7;i++)R(g,c,x+Math.round(i*f)-o,y-14+(back?i:-i)*.8-o,w,w)};put(O,5,1);put(m.pair?'#3f7fd0':'#c9a24a',3,0);put('#e8fbff',1,-1)}});
    list.push({y:SUN.y,d(){const{x,y}=SUN,b=Math.sin(time*3);shadow(x,y,9,3);R(g,O,x-7,y-8,14,9);R(g,'#8f8a96',x-6,y-7,12,7);R(g,'#c3beba',x-6,y-7,12,2);g.globalAlpha=.22;disc(g,'#ffd45e',x,y-15,11+b|0);g.globalAlpha=1;disc(g,O,x,y-15,6);disc(g,'#ffb03a',x,y-15,5);disc(g,'#fff3b0',x-1,y-16,2)}})}
    list.push({y:LAMP.y,d(){const{x,y}=LAMP,on=solved('lamp');shadow(x,y,10,3);R(g,O,x-8,y-6,16,7);R(g,'#8f8a96',x-7,y-5,14,5);R(g,O,x-4,y-22,8,17);R(g,'#aba5ad',x-3,y-21,6,15);R(g,'#d4d0cc',x-3,y-21,2,15);
      R(g,O,x-7,y-36,14,15);R(g,on?'#ffd45e':'#5f6f7a',x-5,y-34,10,11);R(g,on?'#fff':'#8496a0',x-3,y-33,3,6);R(g,O,x-8,y-39,16,4);R(g,'#b5503c',x-7,y-38,14,2);R(g,O,x-1,y-42,3,4)}})}}
/* above the world: the light, marks and prompts */
function draw(){
  if(!onF1())return;
  if(shown('post')&&!inRoom()&&near(MID,420)){
    const pts=ray.pts,on=ray.lit;
    if(shown('lamp'))for(const[w,c,a]of[[6,'#ffd45e',.16+.05*Math.sin(time*5)],[2,on?'#fff':'#ffe9a0',.85]]){g.globalAlpha=a;for(let i=1;i<pts.length;i++){const[ax,ay]=pts[i-1],[bx,by]=pts[i];R(g,c,Math.min(ax,bx)-w/2,Math.min(ay,by)-14-w/2,Math.abs(ax-bx)+w,Math.abs(ay-by)+w)}}
    if(on){for(const[r,a]of[[40,.08],[26,.12],[15,.18]]){g.globalAlpha=a;disc(g,'#ffd45e',LAMP.x,LAMP.y-28,r)}}
    g.globalAlpha=1}
  for(const b of boars)if(!b.dead&&b.casting)Attacks.aura(b);
  if(dialog||menu||P.dead||warp)return;
  const s=spot();if(s)prompt_('['+K('interact')+'] '+s.s,s.o.x,s.o.y-s.dy)}
const mark=n=>{const j=JOBS.find(j=>j.npc===n&&jobState(j));return j?jobState(j)==='ready'?'?':'!':''};

/* ---------- guide and tracker ---------- */
function quests(){const out=[],add=(id,name,note,to)=>out.push({id,name,note,to});
  if(teaching())add('f1:start','FIRST STEPS',STEPS[S.tut].name,STEPS[S.tut].to||(()=>null));
  if(S.lamp.s==='active')add('f1:x_lamp','THE DARK LAMP','TURN THE MIRRORS, LIGHT THE LAMP',()=>near(MID,95)?null:MID);
  if(S.lamp.s==='ready')add('f1:x_lamp','THE DARK LAMP','RETURN TO PIP',()=>PIP);
  if(S.yard.s==='active')add('f1:x_yard','THE STUCK HATCH','PUSH THE CRATES ONTO THE PLATES',()=>near(YARD,70)?null:YARD);
  if(S.yard.s==='ready')add('f1:x_yard','THE STUCK HATCH','RETURN TO BRAM',()=>BRAM);
  return out}
const rows=()=>[['lamp','DARK LAMP',()=>0,1],['yard','STUCK HATCH',()=>crates.filter(k=>PLATES.includes(k.c)).length,3]].filter(([id])=>S[id].s==='active'||S[id].s==='ready')
  .map(([id,l,n,m])=>S[id].s==='ready'?[id==='lamp'?'SEE PIP':'SEE BRAM','',true,'f1:x_'+id]:[l,n()+'/'+m,false,'f1:x_'+id]);

/* ---------- save ---------- */
function load(d){S=blank();walked=hits=0;rackDone=wasClassMenu=false;opening=1;for(const k in later)delete later[k];for(const n of NPCS)n.talked=false;
  const ok=['none','active','ready','done'];
  if(d){S.tut=clamp(d.tut|0,0,STEPS.length);S.taught=!!d.taught;for(const q of['lamp','yard'])if(ok.includes(d[q]?.s))S[q].s=d[q].s;
    if(Array.isArray(d.seen))S.seen=d.seen.filter(x=>typeof x==='string');if(Array.isArray(d.secrets))S.secrets=d.secrets.filter(i=>Object.hasOwn(SECRETS,i))}
  sync();px=P.x;py=P.y}
load(null);addDummy();
return{flat,scene,draw,mark,quests,rows,load,reset:()=>load(null),save:()=>JSON.parse(JSON.stringify(S)),teaching,taught:()=>S.taught||S.tut>4,
  spots:{dummy:DUMMY,lamp:LAMP,mid:MID,mirrors:MIRRORS,yard:YARD,bell:BELL,nook:NOOK,fount:FOUNT_BACK,glint:GLINT},crates,trace,get state(){return S},get turned(){return turned}};
})();
