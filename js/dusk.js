"use strict";
/* dusk.js: side quests of Floor 5. None of them counts kills, and nobody new lives up here: Hessa and Garrick ask for them in Lamplight Yard. Load AFTER floor5.js and camp.js, BEFORE camera.js.
   FIVE BELLS (Garrick): five practice bells in the founders' yard, each with a swing of its own. Pull the ropes so that all five strike on the same beat.
   A TABLE FOR FIVE (Hessa, once Hollowstep has been seen): five cups, five seats, five notes pushed under doors. Exactly one way to seat everybody (checked by script).
   THE STONE DANCER (Garrick, once the East Gate is open): in the roofless hall a figure of stone takes every step you take, mirrored. Bring both of you onto the stars at the same time.
   floor5.js holds the places and calls spot, scene, flat, draw, quests and safe. What people say here must never hint at the two hidden ways of the floor. */
window.Dusk=(function(){
const f2=window.floor2,F=Floor5,O='#2b1a22',near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r,mix=(a,b,k)=>a+(b-a)*k;
const[HESSA,GARRICK]=F.people,LIME=['#3b3a4e','#54536a','#6e6d85','#8b8a9e','#aeacb9','#d2ced2'];
const blank=()=>({bells:{s:'none'},table:{s:'none',notes:[]},dance:{s:'none'}});
let S=blank();
const is=(q,...l)=>l.includes(S[q].s),say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};
const grant=items=>{Object.entries(items).forEach(([k,n],i)=>{inv[k]=(inv[k]||0)+n;num(P.x,P.y+8+i*9,'+'+n+' '+ITEMS[k].name,'#fff3d6')})};
function reward(marks,xp,items={}){coins+=marks;num(P.x,P.y-42,'+'+marks+' MARKS','#ffd45e');grant(items);sfx.up();gain(xp);save()}
const here=()=>[P.x,P.y-8];

/* ---------- FIVE BELLS ---------- */
/* beats from the pull to the strike, left to right. The big ones are slow. In the right order (slowest first) every walk to the next rope leaves a beat or more to spare, also without speed gear: checked by script */
const BEAT=.75,LEN=[6,16,9,2,12],NOTE=[330,147,247,494,196],GAPX=40,BELLS=LEN.map((n,i)=>({n,i,x:F.frame.x+(i-2)*GAPX,y:F.frame.y,left:0,pull:false,hit:0,sw:0}));
let clock=0,glow=0;
function ring(b){if(b.left||b.pull){say('IT IS STILL SWINGING','#c3beba');return}P.state='idle';b.pull=true;beep(120,.08,'square',.03,-20)}
function toll(b,v=.07){b.hit=1;beep(b.n>10?NOTE[b.i]:NOTE[b.i],1.6,'sine',v,-3);beep(NOTE[b.i]*2.01,.9,'triangle',v*.4,-4)}
function chime(dt){glow=Math.max(0,glow-dt*.4);for(const b of BELLS){b.hit=Math.max(0,b.hit-dt*1.6);b.sw+=((b.left||b.hit?1:0)-b.sw)*Math.min(1,dt*3)}
  if(!near(F.frame,330)){for(const b of BELLS){b.left=0;b.pull=false}return}
  clock+=dt;if(clock<BEAT)return;clock-=BEAT;let busy=false;const hits=[];
  for(const b of BELLS)if(b.left){busy=true;if(--b.left===0)hits.push(b)}
  /* the rule: pull when the slow bell shows the number this one has. One beat early or late still counts (two early for the shortest swing), because nobody can hit one exact beat four times in a row */
  for(const b of BELLS)if(b.pull){b.pull=false;busy=true;const want=b.n-1,o=BELLS.filter(o=>o!==b&&!o.pull&&o.left).sort((p,q)=>Math.abs(p.left-want)-Math.abs(q.left-want))[0],off=o?o.left-want:9;
    if(off>=-1&&off<=(b.n<4?2:1)){b.left=o.left;num(b.x,b.y-30,'IN TIME','#a5e27a',false);beep(660,.12,'triangle',.04,200)}else{b.left=want;if(o)num(b.x,b.y-30,off>0?'TOO EARLY':'TOO LATE','#ffb0a0',false)}}
  hits.forEach(b=>toll(b,.075/Math.sqrt(hits.length)));if(busy&&!hits.length)beep(900,.02,'square',.012);
  if(hits.length>1&&hits.length<5&&is('bells','active'))say(hits.length+' OF FIVE TOGETHER','#a8e6ff');
  if(hits.length===5){glow=1;for(const b of BELLS)sparks(b.x,b.y-46,10,['#ffe9a0','#fff'],80);if(is('bells','active'))together()}}
function together(){S.bells.s='ready';save();shake=5;P.state='idle';const h=here();Scenes.play([{wait:.5},{pan:[F.frame.x,F.frame.y-30],t:.6},{wait:.7},{say:[null,'Five bells, and one sound. It is the note of a bell that is none of them.']},{run(){beep(98,2.6,'sine',.09,-3);beep(196,1.8,'triangle',.03,-4);shake=3}},{wait:.8},{say:[null,'Far to the east something very large hums it back, and then is quiet.']},{pan:h,t:.6}],()=>say('GARRICK WILL HAVE HEARD THAT'))}

/* ---------- A TABLE FOR FIVE ---------- */
/* the notes leave exactly one order, and each of the five is needed: GREEN, BLUE, WHITE, RED, GOLD (checked by script over all 120) */
const CUPS=[{n:'RED',c:'#e4574a',d:'#9a3038',l:'#ff9a86',at:[107.5,51.8],s:'TWO SEATS BETWEEN ME AND GREEN',t:'Two people between me and Green, please. Not one, not three. Two. We have talked about this.'},
  {n:'BLUE',c:'#4f86d8',d:'#2f549a',l:'#9cc4ff',at:[97.5,45.8],s:'SOMEWHERE LEFT OF WHITE',t:'I hear better with my right ear. Put me somewhere to the left of White.'},
  {n:'GREEN',c:'#5fae5a',d:'#35703c',l:'#a8e08c',at:[122.5,45.8],s:'AT ONE END OF THE TABLE',t:'An end seat. Either one. I always leave early.'},
  {n:'GOLD',c:'#e0a838',d:'#94661c',l:'#ffe08a',at:[102.5,48.9],s:'SOMEWHERE RIGHT OF GREEN',t:'Green owes me money. Seat me anywhere to the right of Green, so that I can see the purse.'},
  {n:'WHITE',c:'#e4e0ea',d:'#9a96a8',l:'#ffffff',at:[117.5,48.9],s:'NOT AT AN END',t:'Not at the end, please. I fall off.'}].map(c=>({...c,...F.at(...c.at)}));
const RIGHT=[2,1,4,0,3],MIXED=[0,3,1,4,2],SEATS=[0,1,2,3,4].map(i=>({x:F.table.x+(i-2)*23,y:F.table.y}));
let seats=[...MIXED],held=-1,shut=0,told=null;             // told: who was content at the last try, by cup. It shows on the card until a cup moves
const fits=l=>content(l).every(v=>v);
/* one rule per note, in the order of CUPS */
const content=l=>{const a=c=>l.indexOf(c);return[Math.abs(a(0)-a(2))===3,a(1)<a(4),a(2)%4===0,a(3)>a(2),a(4)%4>0]};
function seat(i){P.state='idle';told=null;const was=seats[i];seats[i]=held;held=was;beep(was<0?300:420,.07,'triangle',.05,was<0?-60:90);if(held>=0||seats.includes(-1))return;
  if(!fits(seats)){shut=1.4;shake=2;setTimeout(()=>beep(140,.09,'square',.07,-40),260);told=content(seats);say(['NOBODY IS','ONE OF FIVE IS','TWO OF FIVE ARE','THREE OF FIVE ARE','FOUR OF FIVE ARE'][told.filter(v=>v).length]+' CONTENT','#ffb0a0');return}
  S.table.s='ready';save();const h=here();Scenes.play([{wait:.4},{run(){sfx.up();for(const s of SEATS)sparks(s.x,s.y-14,8,['#ffd45e','#fff'],50)}},{pan:[F.table.x,F.table.y-14],t:.6},{say:[null,'You look round for the draught that lit the candles. It takes one moment.']},{say:[null,'When you look back, there is bread on five plates, and every cup has been filled.']},{pan:h,t:.5}],()=>say('HESSA SHOULD HEAR ABOUT THIS'))}
function read(i){const c=CUPS[i];P.state='idle';if(!S.table.notes.includes(i)){S.table.notes.push(i);save()}Scenes.play([{say:[null,'A note, pushed out from under the door. A '+c.n.toLowerCase()+' cup is drawn on it.']},{say:[null,'"'+c.t+'"']}],()=>{if(S.table.notes.length===5)say('ALL FIVE NOTES. TO THE LONG TABLE')})}

/* ---------- THE STONE DANCER ---------- */
/* help for whoever is stuck: after HELP steps the floor shows the next good step, on your side. next_ finds it (both of you together have only 1512 places to be) */
const HELP=30;let danced=0,clue=-1;
function next_(y0,s0){const k=(a,b)=>a*49+b,from=new Map([[k(y0,s0),-1]]);let q=[k(y0,s0)];while(q.length){const n=[];for(const o of q){const a=o/49|0,b=o%49;if(a===STAR[0]&&b===STAR[1]){let c=o,p=-1;while(from.get(c)>=0){p=c;c=from.get(c)}return p<0?-1:p/49|0}for(const[u,v]of STEPS){const x=go_(a,u,v,0);if(x===a)continue;const z=k(x,go_(b,u,v,1));if(!from.has(z)){from.set(z,o);n.push(z)}}}q=n}return-1}
/* cells 0-48, row by row. Column 0 is the outer side for you and for the dancer, so both use the same steps. From the door the shortest way is 16 steps, and no step can ever spoil it (checked by script) */
const C=F.cell,FIRST=3,STAR=[19,34],bad=[new Set(C.mine),new Set(C.theirs)],STEPS=[[1,0],[-1,0],[0,1],[0,-1]];
const go_=(c,a,b,k)=>{const x=c%7+a,y=(c/7|0)+b,n=y*7+x;return x<0||y<0||x>6||y>6||bad[k].has(n)?c:n};
let you=-1,she=FIRST,sx=0,sy=0,turn_=0,win=0,wide=0,facing=1;
{const o=F.cellMid(FIRST,1);sx=o.x;sy=o.y}
const inHall=()=>P.x>C.x-6&&P.x<C.x+C.q*7+6&&P.y>C.y-10&&P.y<C.y+C.q*7+8,HALLMID={x:(C.x+C.far)/2,y:C.y+C.q*3.5};
/* the cell you stand in. It only changes once you are three pixels past the line, so standing on a line does nothing */
function cellNow(){const a=(P.x-C.x)/C.q,b=(P.y-C.y)/C.q;let i=clamp(Math.floor(a),0,6),j=clamp(Math.floor(b),0,6);if(you>=0){const c=you%7,d=you/7|0,e=.13;if(a>c-e&&a<c+1+e)i=c;if(b>d-e&&b<d+1+e)j=d}return j*7+i}
function step(a,b){const n=go_(she,a,b,1);turn_=1;if(a)facing=-a;if(n===she)beep(110,.06,'square',.025,-20);else{she=n;beep(196*2**([0,4,7,12][Math.random()*4|0]/12),.18,'triangle',.03,0)}}
function dance(dt){const on=is('dance','active'),o=F.cellMid(on?she:is('dance','none')?FIRST:STAR[1],1);sx+=(o.x-sx)*Math.min(1,dt*9);sy+=(o.y-sy)*Math.min(1,dt*9);turn_=Math.max(0,turn_-dt*3.4);
  wide=clamp(wide+(on&&inHall()?dt:-dt)*1.6,0,1);if(!on)return;
  if(!inHall()){if(you>=0){you=-1;clue=-1;if(she!==FIRST)say('THE DANCER GOES BACK TO HER PLACE','#c3beba');she=FIRST}return}
  const c=cellNow();if(you<0){you=c;return}
  if(c!==you){const a=Math.sign(c%7-you%7),b=Math.sign((c/7|0)-(you/7|0));if(a)step(a,0);if(b)step(0,b);you=c;win=0;danced++;clue=danced>=HELP?next_(you,she):-1;if(danced===HELP)say('THE FLOOR SHOWS YOU THE NEXT STEP')}
  if(you===STAR[0]&&she===STAR[1]&&(win+=dt)>.45){win=0;S.dance.s='ready';save();P.state='idle';const h=here();Scenes.play([{wait:.3},{run(){sfx.up();for(const p of[F.cellMid(STAR[0]),F.cellMid(STAR[1],1)])sparks(p.x,p.y-10,24,['#ffe9a0','#b9c4ff','#fff'],90)}},{pan:[HALLMID.x,HALLMID.y],t:.8},{wait:.4},{say:[null,'The figure bows. Dust runs off its shoulders, and under the dust it has been smiling all along.']},{say:[null,'Then it is stone again. It keeps one hand held out, for the next one who comes.']},{pan:h,t:.7}],()=>say('BACK TO GARRICK'))}}

/* ---------- what they ask for ---------- */
const JOBS=[
  {id:'bells',at:'Garrick',label:'FIVE BELLS',open:()=>true,
    ask:['The people who cast the great bell had a yard, south of the middle street. Five practice bells still hang there.','A founder was only let near the furnace if he could make all five strike at once. My old master never managed it.','Each has its own swing. The number on a bell is how long it needs from the pull to the strike.'],
    yes:'Start with the slowest, the big one. When its number has come down to the number on another bell, pull that one.',
    thanks:['I dropped a hammer. On my foot. I did not even swear, that is how good it was.','So that is the note the town is missing. Here, this is what a founder got for it. More or less.'],done:()=>reward(800,1000,{hushsilver:5,briarsteel:4,ironbark:4})},
  {id:'table',at:'Hessa',label:'TABLE FOR FIVE',open:()=>F.state.seen.includes('step'),
    ask:['You have been to the village in the pit! Did you see the long table? Five cups, and it is never used.','I asked through a door. A voice said they would love to, but nobody agrees on who sits where.','They have put notes under five of the doors. Would you sort it out? I would only make it worse.'],
    yes:'The notes are at the doors. Take a cup, and put it where it belongs!',
    thanks:['They ate? All five? At the same table?','I am leaving them a cake tomorrow. I will put it down, turn round, and count to ten.'],done:()=>reward(900,1000,{lampsilk:5,gpotion:2,moonbloom:4})},
  {id:'dance',at:'Garrick',label:'STONE DANCER',open:()=>F.state.gate&&is('bells','done'),
    ask:['There is a hall in the south of the ruins with no roof on it. I went in to look at the beams.','A stone figure stands on the far side. I took a step, and it took a step. I scratched my head. It scratched its head. I left.','You are braver than me. Two stars are set into that floor. I think it is waiting for a partner.'],
    yes:'It does what you do, but mirrored. When something is in its way, it stays where it is.',
    thanks:['It bowed? To you?','I should have stayed. Sixty years at an anvil, and the one time somebody asks me to dance I run.'],done(){f2.save().points++;reward(1000,1100,{mistpelt:5,hushsilver:4});say('GAINED A TRAINING POINT')}}];
const state=j=>{const s=S[j.id].s;return s==='none'?j.open()?'offer':'':s==='ready'?'ready':''},jobAt=n=>JOBS.find(j=>j.at===n&&state(j)==='ready')||JOBS.find(j=>j.at===n&&state(j));
const mark=n=>{const j=jobAt(n);return j&&(F.state.seen.includes('met_'+n)||state(j)==='ready')?state(j)==='ready'?'?':'!':''};
function tidy(){seats=[...MIXED];held=-1;told=null;danced=0;clue=-1;you=-1;she=FIRST;win=0;for(const b of BELLS){b.left=0;b.pull=false}}
/* both ask here first, once you have met them. open() is what they normally do */
function talk(n,open){const j=jobAt(n.name);if(!j)return false;const ready=state(j)==='ready',H=n.name==='Hessa';
  startTalk(n,[ready?'Is it done?':H?'You have that look. The one people have when they are about to say yes to something.':'Got a moment? I have a thing that is not iron, so I am no good at it.'],{choices:[ready?'YES':'GO ON',H?'TRADE':'FORGE'],pick:i=>{
    if(i===1){dialog=null;open();return}
    if(ready){startTalk(n,j.thanks,{end:()=>{if(S[j.id].s!=='ready')return;S[j.id].s='done';j.done()}});return}
    startTalk(n,j.ask,{choices:['ACCEPT','LATER'],pick:k=>{if(k){dialog=null;return}
      S[j.id].s='active';tidy();f2.state.enemies=f2.state.enemies.filter(e=>!e.f3||e.boss2||e.prop||!safe(e.x,e.y,30));boars=f2.state.enemies;window.Guide?.pin('f5:x_'+j.id);save();sfx.up();startTalk(n,[j.yes])}})}});
  return true}

/* ---------- things to use, and quiet places while you think ---------- */
function spot(){
  const b=near(F.frame,130)&&BELLS.find(b=>Math.abs(P.x-b.x)<15&&P.y>b.y-6&&P.y<b.y+30);if(b&&!is('bells','none'))return{o:b,dy:-12,s:'PULL',fn:()=>ring(b)};
  if(is('table','active')){
    const i=P.y>F.table.y-22&&P.y<F.table.y+24?SEATS.findIndex(s=>Math.abs(P.x-s.x)<11):-1;
    if(i>=0&&(held>=0||seats[i]>=0)){const c=seats[i];return{o:SEATS[i],dy:44,s:held<0?'TAKE THE '+CUPS[c].n+' CUP':c<0?'PUT '+CUPS[held].n+' HERE':'SWAP FOR '+CUPS[c].n,fn:()=>seat(i)}}
    const n=CUPS.findIndex(c=>near(c,20));if(n>=0)return{o:CUPS[n],dy:30,s:'READ THE NOTE',fn:()=>read(n)}}
  return null}
const SAFE=[{id:'bells',x:F.frame.x-30,y:F.frame.y,r:176,name:"THE FOUNDERS' YARD"},{id:'dance',...HALLMID,r:210,name:'THE ROOFLESS HALL'}];
const safe=(x,y,more=0)=>SAFE.find(s=>is(s.id,'active')&&Math.hypot(x-s.x,y-s.y)<s.r+more);

const base={update,drawHUD};
update=function(dt){base.update(dt);if(!F.inside()||dialog||menu||f2.state.fade||hitstop>0)return;if(!F.outdoors()||P.dead){you=-1;return}shut=Math.max(0,shut-dt);chime(dt);dance(dt)};
/* the notes you have found, while you are at the table */
drawHUD=function(){base.drawHUD();if(!started||menu||dialog||P.dead||!is('table','active')||!F.outdoors()||!near(F.table,120))return;const w=222,x=4,y=VH-92;      // above the hotbar
  panel(x,y,w,60);
  CUPS.forEach((c,i)=>{const got=S.table.notes.includes(i),b=y+6+i*10;R(g,O,x+6,b-1,7,8);R(g,c.c,x+7,b,5,6);text(c.n,x+17,b,got?c.d==='#9a96a8'?'#6c6878':c.d:'#a08a6a',null);text(got?c.s:'ITS NOTE IS STILL OUT THERE',x+50,b,got?told?told[i]?'#3f7a3a':'#c0392b':'#5a3526':'#a08a6a',null);if(got&&told){const u=x+w-12,ok=told[i];for(let n=0;n<5;n++)if(ok)R(g,'#3f7a3a',u+n,b+(n<2?2+n:5-n),2,1);else{R(g,'#c0392b',u+n,b+n,1,1);R(g,'#c0392b',u+4-n,b+n,1,1)}}})};

/* ---------- pictures ---------- */
/* one bell on the beam. a: how far it swings */
function bell(b,x,y){const r=5+b.n*.5,h=r*2+2,a=b.sw*Math.sin(b.left?(b.n-b.left+clock/BEAT)*Math.PI/Math.max(1.4,b.n/5):time*5)*(.5),dx=v=>Math.round(Math.sin(a)*v);
  R(g,O,x-2,y,5,6);for(let i=-1;i<=h;i++){const k=i/h,w=Math.round(k<.2?r*.62*(.5+k*2.5):k<.8?r*(.62+(k-.2)*.3):r*(.8+(k-.8)*1.4)),q=dx(i+5);R(g,O,x-w-1+q,y+5+i,w*2+3,1);if(i<0||i===h)continue;R(g,'#a8743a',x-w+q,y+5+i,w*2+1,1);R(g,'#e8b85a',x-w+1+q,y+5+i,Math.max(2,w*.5|0),1);R(g,'#7a4f2a',x+w-(w*.4|0)+q,y+5+i,(w*.4|0)+1,1)}
  R(g,'#fff0b0',x-Math.round(r*.4)+dx(h*.4),y+8,2,3);const q=dx(h+9);disc(g,O,x+q,y+h+6,2,2);R(g,'#8c8a94',x-1+q,y+h+5,2,2);
  if(b.hit>0){g.globalAlpha=b.hit*.7;const k=(1-b.hit)*26+r;for(let i=0;i<26;i++){const u=i/26*TAU;R(g,'#ffe9a0',x+Math.cos(u)*k,y+h*.6+Math.sin(u)*k*.7,2,2)}g.globalAlpha=1}
  return h}
function frame(){const x0=Math.round(F.frame.x)-102,x1=x0+204,y=Math.round(F.frame.y),top=y-76;
  for(const x of[x0,x1]){R(g,O,x-4,top-4,9,81);R(g,'#523a37',x-3,top-3,7,79);R(g,'#957060',x-3,top-3,2,79);for(const s of[-1,1])for(let i=0;i<13;i++)R(g,'#74544a',x+s*(12-i)-1,y-1-i,3,2)}
  R(g,O,x0-9,top-1,222,9);R(g,'#74544a',x0-8,top,220,7);R(g,'#957060',x0-8,top,220,2);for(let i=0;i<12;i++)R(g,'#523a37',x0+i*19,top+4,9,1);
  const live=!is('bells','none');for(const b of BELLS){const x=Math.round(b.x),h=bell(b,x,top+7),d=b.pull?5:b.left===b.n?4:0,q=Math.round(Math.sin(time*2+b.i)*b.sw*1.5);
    for(let i=top+h+13;i<y-9+d;i+=2)R(g,(i>>1)%2?'#d9c49a':'#a88a5c',x-1+(i>y-26?q:0),i,2,2);R(g,O,x-3+q,y-14+d,7,8);R(g,['#e4574a','#7fe3f0','#a5e27a','#ffd45e','#c98af0'][b.i],x-2+q,y-13+d,5,6);
    if(live&&(b.left||b.pull)){const n=b.n,l=b.pull?b.n:b.left;for(let i=0;i<n;i++){const row=i/8|0,cols=Math.min(8,n-row*8),u=x-cols*2+i%8*4,v=top-11-row*5;R(g,O,u-1,v-1,5,5);R(g,i<l?l<=2?'#ff8a5a':'#ffd45e':'#4a4860',u,v,3,3)}}
    /* the same as a number on the bell itself: easy to read, and in view at every zoom */
    if(live){const s=''+(b.pull?b.n:b.left||b.n),w=tw(s);R(g,O,x-(w>>1)-3,top+13,w+6,11);text(s,x-(w>>1),top+16,b.left||b.pull?'#ffd45e':'#c3beba',null)}}
  if(glow>0){g.globalAlpha=glow*.25;disc(g,'#ffe9a0',F.frame.x,y-40,110,44);g.globalAlpha=1}}
const cup=(c,x,y)=>{const q=CUPS[c];R(g,O,x-4,y-9,9,8);R(g,O,x-2,y-2,5,2);R(g,q.c,x-3,y-8,7,5);R(g,q.d,x+1,y-8,3,5);R(g,q.l,x-3,y-8,7,1);R(g,q.d,x-2,y-3,5,1);R(g,q.d,x-1,y-2,3,1)};
function table(){const x=Math.round(F.table.x),y=Math.round(F.table.y),fed=is('table','ready','done');
  R(g,O,x-61,y-14,123,15);for(const a of[-57,-1,53]){R(g,O,x+a-1,y-3,6,8);R(g,'#523a37',x+a,y-2,4,6)}R(g,'#74544a',x-60,y-13,121,9);R(g,'#957060',x-60,y-13,121,2);R(g,'#523a37',x-60,y-4,121,4);R(g,'#d9d2c4',x-40,y-13,81,9);R(g,'#f3eee2',x-40,y-13,81,2);R(g,'#8f3a44',x-40,y-9,81,1);for(let i=0;i<14;i++)R(g,'#d9d2c4',x-40+i*6,y-4,4,3);
  SEATS.forEach((s,i)=>{const u=Math.round(s.x),c=fed?RIGHT[i]:seats[i];if(fed){disc(g,O,u+7,y-8,5,3);disc(g,'#e9e2d6',u+7,y-9,4,2);R(g,'#c98a4a',u+5,y-11,5,3);R(g,'#e8b878',u+5,y-11,4,1)}else{R(g,'#a89f94',u-4,y-8,9,3)}if(c>=0)cup(c,u-(fed?3:0),y-5)});
  for(const a of[-35,-12,12,35]){R(g,O,x+a-1,y-20,4,10);R(g,'#f3eee2',x+a,y-17,2,6);if(fed||shut>0&&time*20%2<1){const f=Math.sin(time*11+a)*.8;R(g,'#ff9b3a',x+a-.5+f*.4,y-22,3,4);R(g,'#fff2c4',x+a+f*.4,y-21,1,2)}}}
/* a dancer cut from pale stone: a long coat, one arm held out */
function dancer(){const a=turn_*TAU,x=Math.round(sx),y=Math.round(sy)+8-Math.round(Math.sin(turn_*Math.PI)*3),w=Math.cos(a),f=facing*(w<0?-1:1),k=Math.max(.45,Math.abs(w)),B=(c,u,v,p,h)=>{const l=u*f*k,r=(u+p)*f*k;R(g,c,x+Math.min(l,r),y+v,Math.max(1,Math.abs(r-l)),h)};shadow(x,Math.round(sy)+8,9,3);
  B(O,-8,-15,17,15);B(O,-6,-27,12,13);B(O,-5,-37,10,11);B(O,4,-25,11,5);B(O,-9,-24,5,9);
  B(LIME[3],-7,-14,15,13);B(LIME[4],-7,-14,5,13);B(LIME[2],4,-14,4,13);B(LIME[5],-7,-3,15,1);B(LIME[2],-2,-12,1,11);B(LIME[2],2,-12,1,11);
  B(LIME[4],-5,-26,10,12);B(LIME[2],3,-26,2,12);B(LIME[5],-5,-26,3,8);B('#8f86c8',-5,-16,10,2);
  B(LIME[4],4,-24,10,3);B(LIME[5],12,-24,2,3);B(LIME[3],-8,-23,3,7);
  B(LIME[4],-4,-36,8,9);B(LIME[2],-4,-36,8,3);B(LIME[2],-5,-34,3,8);B(LIME[5],-1,-33,4,5);if(w>0){B(O,0,-31,1,1);B(O,3,-31,1,1)}}
function star(c,far,on){const o=F.cellMid(c,far),x=Math.round(o.x),y=Math.round(o.y);g.globalAlpha=on?1:.62+.18*Math.sin(time*2.5);for(let n=-8;n<=8;n++){const w=8-Math.abs(n);R(g,on?'#ffe9a0':'#c9a24a',x-(w*w/16|0),y+n,(w*w/16|0)*2+1,1);R(g,on?'#ffe9a0':'#c9a24a',x+n,y-(w*w/16|0),1,(w*w/16|0)*2+1)}R(g,on?'#fff':'#fff0c0',x-1,y-1,3,3);g.globalAlpha=1}
/* lies on the ground, under everyone */
function flat(cx,cy){const w=C.q*7;if(C.x>cx+VW+20||C.far<cx-20||C.y>cy+VH+20||C.y+w<cy-20)return;
  for(const far of[0,1]){const x=Math.round(far?C.far-w:C.x),y=C.y;for(let c=0;c<49;c++)if((c%7+(c/7|0))%2===0){const o=F.cellMid(c,far);g.globalAlpha=.3;R(g,far?'#8f86c8':'#c9b48a',o.x-12,o.y-12,24,24);g.globalAlpha=.22;R(g,'#fff',o.x-12,o.y-12,24,1);g.globalAlpha=1}
    for(let i=0;i<w;i+=6){R(g,i%12?'#8b7a4a':'#c9a24a',x+i,y-2,4,1);R(g,i%12?'#8b7a4a':'#c9a24a',x+i,y+w+1,4,1)}}
  const all=is('dance','ready','done');star(STAR[0],0,all||you===STAR[0]);star(STAR[1],1,all||is('dance','active')&&she===STAR[1]);
  /* a low rail between the two halves */
  const rx=Math.round(HALLMID.x),ry=C.y-6;for(let i=0;i<w+8;i+=8){R(g,O,rx-4,ry+i,9,8);R(g,LIME[3],rx-3,ry+i,7,7);R(g,LIME[5],rx-3,ry+i,7,2)}
  if(is('dance','active')&&you>=0&&clue>=0){const p=F.cellMid(clue),k=.45+.3*Math.sin(time*5);g.globalAlpha=k;for(const[u,v,w,h]of[[-10,-10,21,2],[-10,9,21,2],[-10,-8,2,17],[9,-8,2,17]])R(g,'#a5e27a',p.x+u,p.y+v,w,h);for(const s of[-1,1]){R(g,'#d8ffc0',p.x+s*4-1,p.y-4+s,3,5);R(g,'#d8ffc0',p.x+s*4-1,p.y+3+s,3,2)}g.globalAlpha=1}
  if(is('dance','active')&&you>=0){const p=F.cellMid(you);g.globalAlpha=.3;R(g,'#ffe9a0',p.x-11,p.y-11,22,22);const q=F.cellMid(she,1);R(g,'#b9c4ff',q.x-11,q.y-11,22,22);g.globalAlpha=1}}
function scene(list,see){
  if(see(F.frame,170))list.push({y:F.frame.y,d:frame});if(see(F.table,90))list.push({y:F.table.y,d:table});if(see({x:sx,y:sy},50))list.push({y:sy+8,d:dancer});
  if(is('table','active')){CUPS.forEach((c,i)=>{if(see(c))list.push({y:c.y-9,d(){const x=Math.round(c.x),y=Math.round(c.y)-8,new_=!S.table.notes.includes(i);R(g,O,x-5,y-2,11,7);R(g,'#f6efe0',x-4,y-1,9,5);R(g,c.c,x-2,y,3,3);R(g,'#b9b0a0',x+2,y+1,2,1);if(new_&&(time*1.4+i*.3)%1.4<.35){R(g,'#fff',x+4,y-6,1,5);R(g,'#fff',x+2,y-4,5,1)}}})});
    if(held>=0)list.push({y:P.y+.5,d(){cup(held,Math.round(P.x)+(P.dir==='left'?-9:9),Math.round(P.y)-6)}})}}
function draw(){if(dialog)return;for(const n of F.people){const m=mark(n.name);if(m&&near(n,300)&&!near(n,28))ctext(m,n.x,n.y-38+Math.sin(time*3)*1.5,'#ffd45e',O,2)}}

/* ---------- goals ---------- */
function quests(){const out=[],add=(id,name,note,row,v,to)=>out.push({id:'f5:x_'+id,name,note,row,v,to:to||(()=>null),still:!to});if(!F.outdoors())return out;
  if(is('bells','active'))add('bells','FIVE BELLS','ALL FIVE MUST STRIKE ON ONE BEAT','FIVE BELLS','',()=>near(F.frame,120)?null:F.frame);
  if(is('bells','ready'))add('bells','FIVE BELLS','TELL GARRICK IN LAMPLIGHT YARD','BACK TO GARRICK','',()=>GARRICK);
  if(is('table','active')){const n=S.table.notes.length;add('table','A TABLE FOR FIVE',n<5?'NOTES LIE AT FIVE DOORS IN HOLLOWSTEP - '+n+'/5':'SEAT ALL FIVE AT THE LONG TABLE',n<5?'NOTES':'THE LONG TABLE',n<5?n+'/5':'',()=>near(F.table,60)||n<5&&near(F.table,330)?null:F.table)}
  if(is('table','ready'))add('table','A TABLE FOR FIVE','TELL HESSA IN LAMPLIGHT YARD','BACK TO HESSA','',()=>HESSA);
  if(is('dance','active'))add('dance','THE STONE DANCER','BOTH OF YOU ON A STAR, AT ONCE','STONE DANCER','',()=>inHall()?null:F.cellMid(FIRST));
  if(is('dance','ready'))add('dance','THE STONE DANCER','TELL GARRICK IN LAMPLIGHT YARD','BACK TO GARRICK','',()=>GARRICK);
  return out}

/* ---------- save: one optional block. Swinging bells, moved cups and the dance itself are not kept ---------- */
function load(d){S=blank();const ok=['none','active','ready','done'];for(const k in S)if(ok.includes(d?.[k]?.s))S[k].s=d[k].s;if(Array.isArray(d?.table?.notes))S.table.notes=[...new Set(d.table.notes.filter(i=>Number.isInteger(i)&&i>=0&&i<5))];tidy()}
return{ready:n=>JOBS.some(j=>j.at===n&&state(j)==='ready'),talk,spot,safe,flat,scene,draw,quests,load,save:()=>JSON.parse(JSON.stringify(S)),reset:()=>load(null),get state(){return S},get wide(){return wide*wide*(3-2*wide)},
  get lights(){const l=[];if(is('bells','active'))l.push([F.frame.x-55,F.frame.y-34,92],[F.frame.x+55,F.frame.y-34,92]);if(is('table','ready','done'))l.push([F.table.x,F.table.y-14,96]);else if(is('table','active'))l.push([F.table.x,F.table.y-10,80],...CUPS.map(c=>[c.x,c.y-8,S.table.notes.includes(CUPS.indexOf(c))?22:46]));if(is('dance','active','ready','done'))for(const a of[80,-80])l.push([HALLMID.x+a,HALLMID.y,112]);l.push([sx,sy-10,30]);return l},
  bells:BELLS,ring,beat:BEAT,seats:SEATS,get cups(){return seats},right:RIGHT,fits,notes:CUPS,stars:STAR,bad,go:go_,next:next_,get told(){return told},get clue(){return clue},get you(){return you},get she(){return she},first:FIRST};
})();
