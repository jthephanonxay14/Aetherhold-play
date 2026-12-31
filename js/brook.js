"use strict";
/* brook.js: what fills Floor 4 besides its canyons and its city. Load AFTER gorge.js and BEFORE mastery.js.
   BOOMWELL, the boss of the canyons, in THE DRUM HOLLOW (the place itself is in floor4.js: DRUM and DRUMSTONES).
   HESSA AND GARRICK at The First Landing. They come along with the player, so Lantern Camp keeps its shop and its forge.
   AFTER MORVANE: a quiet city full of light, flowers on every stream, and flags at the landing.
   SECRETS: five of them. No quest, no arrow, no mark on the map. None may hint at the hidden way.
   What is kept lives in the save block of floor4.js: drum, secrets and seen. */
window.Brook=(function(){
const f2=window.floor2,F=Floor4,O='#2b1a22',near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r,S=()=>F.state;
const say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}},hsh=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};
const later=(e,t,fn)=>(e.queue||(e.queue=[])).push({t,fn}),toP=e=>Math.atan2(P.y-e.y,P.x-e.x);

/* ---------- BOOMWELL: a toad as big as a shed. It drums with its throat, and its tongue sticks to the standing stones ---------- */
const D=F.drum,LAIR=F.at(D.x,D.y),STONES=F.drumstones.map(([x,y])=>F.at(x,y));
const TONGUE=178,CAUGHT=2.8;                               // reach in pixels; seconds it is stuck when the tongue hits a stone
f2.BOSSES.drum={name:'BOOMWELL, THE GORGE DRUM',short:'BOOMWELL',hp:11200,r:20,speed:38,contact:28,col:1100,xp:2200,pool:['slam','volley','charge'],two:'THE CLIFFS DRUM BACK',power:48};
f2.ATK.drum={slam:{tell:.85,r:66,dmg:54},ring:{tell:.8,r:122,dmg:48},volley:{tell:.75,dmg:32},charge:{tell:.7,time:.45,speed:250,dmg:52}};
/* a jump: through the air to a free spot at or before x, y. e.z is the height, read by floor2.js */
function hop(e,x,y,dur){let k=1;while(k>0&&blocked(e.x+(x-e.x)*k,e.y+(y-e.y)*k,e.r))k-=.1;k=Math.max(0,k);e.face=x>e.x?'r':'l';e.hop={x:e.x,y:e.y,dx:(x-e.x)*k,dy:(y-e.y)*k,t:0,dur};beep(150,.25,'triangle',.05,260)}
/* how far the tongue gets: to the first stone or wall */
function reach(e,a){for(let d=22;d<TONGUE;d+=5){const x=e.x+Math.cos(a)*d,y=e.y+Math.sin(a)*d,s=STONES.find(s=>Math.abs(s.x-x)<16&&y>s.y-17&&y<s.y+7);if(s)return{len:d,stone:s};if(blocked(x,y,2))return{len:d}}return{len:TONGUE}}
const thump=(x,y)=>{shake=Math.max(shake,5);beep(62,.32,'sine',.11,-22);dust(x,y,10,'#c9a27a')};
Object.assign(Attacks.MOVES,{
  bighops:{title:'BIG HOPS',dur:3.9,run(e,o){const n=o.enraged?4:3,gap=o.enraged?1.05:1.2;for(let i=0;i<n;i++)later(e,i*gap,()=>{const x=P.x,y=P.y;let k=1;while(k>0&&blocked(e.x+(x-e.x)*k,e.y+(y-e.y)*k,e.r))k-=.1;k=Math.max(0,k);const tx=e.x+(x-e.x)*k,ty=e.y+(y-e.y)*k;
    Attacks.add({owner:e,style:'rock',x:tx,y:ty,r:42,tell:.86,dmg:Math.round(o.dmg*1.1)});if(i===n-1)Attacks.add({owner:e,style:'rock',kind:'ring',x:tx,y:ty,r0:52,r:88,delay:.5,tell:.8,dmg:o.dmg});later(e,.36,()=>hop(e,tx,ty,.5))});e.castT=n*gap+.8}},
  drumroll:{title:'DRUM ROLL',dur:4.1,run(e,o){const n=o.enraged?5:4;for(let i=0;i<n;i++){const inner=i%2===0;Attacks.add({owner:e,style:'tide',kind:inner?'circle':'ring',x:e.x,y:e.y,r0:inner?0:62,r:inner?62:136,delay:i*.72,tell:.92,dmg:o.dmg});later(e,i*.72+.92,()=>{e.beat=.3;thump(e.x,e.y)})}
    if(e.phase===2)for(const[i,s]of STONES.entries())Attacks.add({owner:e,style:'tide',x:s.x,y:s.y,r:34,delay:1.1+i%2*.72,tell:1,dmg:Math.round(o.dmg*.8)});e.castT=n*.72+.9}},
  tongue:{title:'LONG TONGUE',dur:3.6,run(e,o){const n=o.enraged?4:3;for(let i=0;i<n;i++)later(e,i*.98,()=>{const a=toP(e),r=reach(e,a);e.face=Math.cos(a)>0?'r':'l';Attacks.add({owner:e,style:'tide',kind:'lane',x:e.x,y:e.y,ang:a,len:r.len,w:20,tell:.68,dmg:o.dmg});
    later(e,.68,()=>{e.tongue={x:e.x,y:e.y-20,a,len:r.len,t:r.stone?CAUGHT:.22,dur:r.stone?CAUGHT:.22,stuck:!!r.stone};beep(500,.12,'sawtooth',.05,-300);if(!r.stone)return;
      Attacks.cancel(e);e.state='rest';e.t=e.dur=CAUGHT;shake=Math.max(shake,5);sparks(r.stone.x,r.stone.y-14,16,['#f29aa8','#fff'],90);say('ITS TONGUE IS STUCK!','#a5e27a');beep(240,.3,'square',.05,-120)})})}},
  mudrain:{title:'MUD RAIN',dur:3,run(e,o){e.beat=.5;for(let i=0;i<(o.enraged?13:9);i++)later(e,.2+i*.19,()=>{const own=i%3===0,a=i*2.4;Attacks.add({owner:e,style:'rock',x:own?P.x:LAIR.x+Math.cos(a)*(30+i%4*30),y:own?P.y:LAIR.y+Math.sin(a)*(22+i%4*18),r:own?24:27,tell:.85,linger:1.7,dmg:o.dmg})})}}});
Attacks.SETS.drum=['bighops','tongue','drumroll','mudrain'];
const inLair=m=>F.outdoors()&&F.from(D,(P.x-F.X0)/T,P.y/T,1.1)<m;
function boomwell(){const e=f2.boss('drum',LAIR.x,LAIR.y);return Object.assign(e,{f3:true,look:'drum',z:0,beat:0,here:()=>inLair(e.aggro?D.r+1.6:D.r-1.4),
  fell(){S().drum=true;e.z=0;e.hop=e.tongue=null;inv.gpotion=(inv.gpotion||0)+2;inv.hushsilver=(inv.hushsilver||0)+5;num(P.x,P.y+8,'+ GORGE DRUMHIDE','#ffb45e');banner={s:'THE GORGE FALLS SILENT',t:-1.5,small:true,col:'#ffd45e'}}})}
const boss=()=>f2.state.enemies.find(e=>e.boss2==='drum'&&!e.dead);
let far=0;
function fight(dt){const e=boss();if(!e)return;
  if(e.hop){const h=e.hop;h.t=Math.min(h.dur,h.t+dt);const k=h.t/h.dur;e.x=h.x+h.dx*k;e.y=h.y+h.dy*k;e.z=Math.sin(k*Math.PI)*44;e.kx=e.ky=0;if(k>=1){e.hop=null;e.z=0;thump(e.x,e.y)}}
  if(e.tongue&&(e.tongue.t-=dt)<=0)e.tongue=null;e.beat=Math.max(0,(e.beat||0)-dt);
  /* you hear it long before you see it */
  if(!e.aggro&&(far-=dt)<=0){far=2.1;e.beat=.32;const d=Math.hypot(P.x-e.x,P.y-e.y);if(d<640)beep(58,.34,'sine',.1*(1-d/640),-16)}
  const p2=e.phase===2,puff=e.beat>0||e.state==='roar';e.look='drum'+(p2?'2':'')+(puff?'_':'')}

/* the perk of its hide: you are ready to roll again sooner */
const roll=dodge;dodge=function(){const c=P.dcd;roll();if(P.dcd>c&&window.Equip)P.dcd*=(Equip.bonus('spring')?.7:1)*(1-Equip.perk('roll'))};

/* ---------- Hessa and Garrick ---------- */
const[GARRICK,HESSA]=Gorge.folk;
const TOWN=[{n:HESSA,...F.uat(39.4,40)},{n:GARRICK,...F.uat(44.7,40.2)}];      // where they stand in the city, once it is quiet
const people=()=>F.outdoors()?[HESSA,GARRICK].map(n=>({n,x:n.x,y:n.y})):F.under()&&!F.arena&&S().boss?TOWN:[];
const turn={},next=(id,l)=>l[(turn[id]=((turn[id]??-1)+1))%l.length],met=n=>S().seen.includes('met_'+n.name);
function chat(n,at){const smith=n===GARRICK,s=S();let l;
  if(!met(n)){s.seen.push('met_'+n.name,smith?'anvil':'stall');save();l=smith?['The waystones hum before you step out of them. We heard it at the camp, so I took my second-best anvil and came along.','Same prices, same hammer. Wherever you get to, I will not be far behind.']:['Look at this place! I was only going to bring you a crate, and now I am never going home.','The camp still has its stall, do not worry. I go back and forth, and I count the bottles!']}
  else if(F.under())l=[smith?next('gc',['Every joint in these walls is still tight. I would like to shake that mason by the hand.','No rust anywhere. All this water, and not one bit of rust.','I asked the lock to open, politely. It did.']):next('hc',['Grandmother sang about this street. She never said it was real.','I waved at a fish and it stopped. It actually stopped!','Somebody should put plants in those windows. I suppose that is me.'])];
  else if(s.boss)l=[smith?next('gw',['Good flow in the streams now. You can hear it runs somewhere.','I hung the flags. Hessa says they are crooked. They are not.','A whole floor cleared. Sharpen that and I will find you a harder one.']):next('hw',['The lilies all opened the same morning. I have run out of paper!','You should see the city with the lamps lit. Go back down some time, just to walk.','The flags were my idea. Garrick only held the ladder.'])];
  else if(smith)l=[next('g',[s.drum?'It is quiet in the south-west. I had started hammering in time with that toad.':'Hear that thumping, south-west of here? It puts me off my hammer.',s.drum?'I tried the drumhide on my own feet. Too springy for a smith.':'Something with a long tongue lives there, by the tracks. There are standing stones. I would keep them in front of me.','Red rock and running water. Good for steel, bad for knees.'])];
  else l=[next('h',['Stay on the banks and keep your boots dry. The deep parts push.','If a heron stands very still, it is not being polite.',s.elites.length<2?'There are two of the locals nobody walks past. One is blue, one is white.':'Even the big heron? I would have liked to draw that one first.','The fire is for everyone. You look like you need soup.'])];
  startTalk(F.under()?{...n,x:at.x,y:at.y}:n,l,{choices:[smith?'FORGE':'TRADE','LEAVE'],pick:i=>{dialog=null;if(i===0)openMenu(smith?'f2smith':'f2shop')}})}
function talk(p){const n=p.n;if(F.outdoors()&&(met(n)||Gorge.ready(n===GARRICK?'anvil':'stall'))&&Gorge.talk(n===GARRICK?'anvil':'stall',()=>openMenu(n===GARRICK?'f2smith':'f2shop')))return;chat(n,p)}

/* ---------- secrets ---------- */
const R4=F.rivers.find(r=>r.a==='l'&&r.b==='k'||r.a==='k'&&r.b==='l'),on=k=>{let d=k*(R4.pts.length-1),i=Math.min(R4.pts.length-2,d|0);d-=i;const[a,b]=R4.pts[i],[p,q]=R4.pts[i+1];return F.at(a+(p-a)*d,b+(q-b)*d)};
const HOUSE=F.houses[7],SECRETS={
  fall:{get at(){const f=F.falls.find(f=>Math.abs((f.x-F.X0)/T-14)<.1)||{x:F.X0,y:0};return{x:f.x,y:f.y+14}},point:true,xp:250},
  log:{at:F.at(...F.log),items:{elderbark:4,lampsilk:3},xp:250},
  bottle:{get at(){return on(.12+.76*((time/34)%1))},marks:450,xp:250},
  seat:{at:F.at(...F.seat),items:{moonbloom:3,gpotion:1},xp:300},
  knock:{at:{x:F.ux(HOUSE[0]),y:HOUSE[1]*T+8},items:{gpotion:2,hushsilver:4},marks:300,xp:300}};
const IDS=Object.keys(SECRETS),found=id=>S().secrets.includes(id);
function find(id){if(found(id))return;const s=SECRETS[id],at=s.at;S().secrets.push(id);if(s.marks){coins+=s.marks;num(P.x,P.y-42,'+'+s.marks+' MARKS','#ffd45e')}
  Object.entries(s.items||{}).forEach(([k,n],i)=>{inv[k]=(inv[k]||0)+n;num(P.x,P.y+8+i*9,'+'+n+' '+ITEMS[k].name,'#fff3d6')});if(s.point){f2.save().points++;num(P.x,P.y+8,'+1 TRAINING POINT','#fff3d6')}
  sparks(at.x,at.y-10,34,['#ffd45e','#fff','#a8e6ff'],110);sfx.up();gain(s.xp);say('SECRET FOUND '+S().secrets.length+'/'+IDS.length);save()}
const tell=(l,end)=>{P.state='idle';Scenes.play(l.map(s=>typeof s==='string'?{say:[null,s]}:s),end)};
let stood=0,knocks=0;
function hollowLog(){const s=SECRETS.log.at;return{f2:true,f3:true,prop:'wall',brook:true,x:s.x,y:s.y,hx:s.x,hy:s.y,r:13,hp:40,max:40,inv:0,flash:0,kx:0,ky:0,dead:false,rt:0,state:'idle',aggro:false,
  broke(){dust(s.x,s.y-6,26,'#a87848');shake=5;beep(110,.3,'square',.07,-50);f2.state.enemies=f2.state.enemies.filter(e=>!e.brook);boars=f2.state.enemies;find('log')},
  draw(e){const x=Math.round(s.x)+(e.flash>0?1:0),y=Math.round(s.y);shadow(x,y,17,4);R(g,O,x-17,y-14,34,14);R(g,'#7a5236',x-16,y-13,32,12);R(g,'#8f6340',x-16,y-13,32,3);R(g,'#5c3c28',x-10,y-6,12,1);R(g,'#5c3c28',x-2,y-9,11,1);disc(g,O,x+15,y-7,6,7);disc(g,'#c09a6a',x+15,y-7,5,6);disc(g,'#2a1e1c',x+15,y-7,3,4);R(g,'#3d7d42',x-14,y-15,11,3);R(g,'#589a50',x-12,y-15,6,1);if((time*1.5|0)%4===0)R(g,'#fff3c4',x+14,y-8,2,2)}}}
function secrets(dt){
  if(F.outdoors()){
    if(!found('log')&&near(SECRETS.log.at,500)&&!f2.state.enemies.some(e=>e.brook))f2.state.enemies.push(hollowLog());
    /* stand still where the water comes down */
    if(!found('fall')){const a=SECRETS.fall.at;if(P.state==='idle'&&Math.abs(P.x-a.x)<16&&Math.abs(P.y-a.y)<20){stood+=dt;if(Math.random()<dt*(4+stood*8))parts.push({x:P.x+rand(-11,11),y:P.y-rand(0,24),vx:rand(-6,6),vy:rand(-34,-14),g:-6,t:0,life:.8,c:Math.random()<.5?'#a8f4ec':'#fff',s:2});
      if(stood>4.5){P.hp=P.max;find('fall');tell(['The water is cold enough to stop a thought halfway. When you step back, every ache is gone.'])}}else stood=0}}
  if(knocks&&!near(SECRETS.knock.at,60)&&!found('knock'))knocks=0}
function spot(){
  const p=people().find(p=>near(p,28));if(p)return{o:p,dy:42,s:'TALK',fn:()=>talk(p)};
  if(F.outdoors()){
    if(!found('bottle')){const b=SECRETS.bottle.at;if(near(b,26))return{o:b,dy:22,s:'REACH FOR IT',fn(){find('bottle');tell(['A bottle, sealed with wax, and a page inside.','It says: Day nine. Still green in every direction. If somebody finds this, tell my brother that I can swim now.'])}}}
    const s=SECRETS.seat.at;if(near(s,24))return{o:s,dy:30,s:'SIT DOWN',fn(){const old=found('seat'),h=[P.x,P.y-8];tell([{wait:.3},{pan:[s.x-60,s.y+190],t:3},old?'It is all still there.':'You sit until your breath is quiet. Swallows, and far-off water, and nothing at all that wants something from you.',{wait:.5},{pan:h,t:1.2}],()=>{P.hp=P.max;find('seat')})}}}
  else if(!F.arena&&!found('knock')&&near(SECRETS.knock.at,20))return{o:SECRETS.knock.at,dy:36,s:'KNOCK',fn(){knocks++;beep(170,.06,'square',.06);setTimeout(()=>beep(170,.06,'square',.06),130);if(knocks<3)say(['NOBODY ANSWERS','SOMETHING CREAKS INSIDE'][knocks-1],'#a8e6ff');else{find('knock');tell(['A lamp goes on behind the door. No step, no voice, only the light.','On the sill lies a parcel, tied with ribbon. It has been waiting for whoever would knock.'])}}};
  return null}

/* ---------- after Morvane ---------- */
function welcome(){const s=S();if(!s.boss||s.seen.includes('welcome')||!F.outdoors()||!near(HESSA,150))return;s.seen.push('welcome');save();P.state='idle';const h=[P.x,P.y-8];
  Scenes.play([{wait:.2},{pan:[F.stones[0].x+40,F.stones[0].y+20],t:1},{say:[HESSA,'You are back! The streams changed their tune last night, all of them at once. That was you, was it not?']},{say:[GARRICK,'She made me hang flags.']},{run(){for(const x of[-50,0,50])sparks(F.stones[0].x+74+x,F.stones[0].y-46,20,['#ffd45e','#f2a6b8','#7fe3f0'],90);sfx.up()}},{pan:h,t:.9}])}
const lotus=(x,y,k)=>{disc(g,'#1c4a40',x,y+1,7,3);disc(g,'#589a50',x,y,6,2);R(g,k?'#f2a6b8':'#fff0c8',x-3,y-3,7,3);R(g,k?'#fff0f4':'#ffffff',x-1,y-5,3,4);R(g,'#ffd45e',x,y-2,1,1)};
/* a line between two posts, with flags or lanterns on it */
function line(a,b,h,lamps){const w=b.x-a.x,sag=Math.min(11,w/14);for(let i=0;i<=w;i+=3){const y=Math.round(a.y+(b.y-a.y)*i/w-h+Math.sin(i/w*Math.PI)*sag),x=Math.round(a.x+i);R(g,O,x,y,3,1);
  if(lamps?i%24===12:i%12===6){if(lamps){R(g,O,x-2,y+1,6,7);R(g,i%48===12?'#ffb45e':'#ffd98a',x-1,y+2,4,5);R(g,'#fff6d8',x,y+3,2,2)}else{const c=['#e4574a','#ffd45e','#7fe3f0','#f2a6b8','#a5e27a'][(i/12|0)%5];for(let q=0;q<6;q++)R(g,c,x-2+q*.5,y+1+q+Math.round(Math.sin(time*3+i)*.6),6-q,1)}}}}
const POLES=[F.at(71.7,118.6),F.at(78.4,118.6)],WIRES=[[2,3],[4,5],[8,10],[10,11],[14,15]].map(([a,b])=>[F.lamps[a],F.lamps[b]]);
/* flat things: flowers on the canal */
function flat(cx,cy){if(!F.under()||F.arena||!S().boss)return;for(let i=0;i<22;i++){const y=(10.5+((i*2.3+time*.16)%50))*T,x=F.ux(56.7+hsh(i,3)*1.9)+Math.sin(time*.7+i*2)*2;if(y<cy-8||y>cy+VH+8||x<cx-9||x>cx+VW+9||!F.canal((x-F.ux(0))/T,y/T)||!F.canal((x-F.ux(0))/T,y/T+.5)||!F.dry(x,y))continue;lotus(Math.round(x),Math.round(y),i%3)}}
const PERSON=o=>({y:o.y,d(){const n=o.n;if(dialog?.npc!==n)n.dir=near(o,46)?face(Math.atan2(P.y-o.y,P.x-o.x)):'down';shadow(o.x,o.y,6);const im=n.sprite[n.dir][0];g.drawImage(im,Math.round(o.x-im.width/2),Math.round(o.y-im.height+2))}});
function scene(list){const cx=cam.x,cy=cam.y,see=(o,m=60)=>o.x>cx-m&&o.x<cx+VW+m&&o.y>cy-m&&o.y<cy+VH+m;for(const p of people())if(see(p))list.push(PERSON(p));
  if(F.outdoors()){
    const e=boss(),t=e?.tongue;if(t)list.push({y:e.y+1,d(){const k=t.stuck?1:Math.sin((1-t.t/t.dur)*Math.PI),l=t.len*k,q=t.stuck?Math.sin(time*40)*1.5:0;const sx=t.x+(e.face==='l'?-30:30),sy=t.y-14,ex=t.x+Math.cos(t.a)*l,ey=t.y+Math.sin(t.a)*l+12,n=Math.max(1,Math.hypot(ex-sx,ey-sy)/3|0);for(let i=0;i<n;i++){const u=i/n,x=sx+(ex-sx)*u,y=sy+(ey-sy)*u+q*Math.sin(u*Math.PI);R(g,O,x-3,y-3,7,7);R(g,'#d9606e',x-2,y-2,5,5);R(g,'#f29aa8',x-2,y-2,5,2)}const x=ex,y=ey;disc(g,O,x,y,7,6);disc(g,'#d9606e',x,y,6,5);disc(g,'#f29aa8',x-1,y-2,3,2)}});
    if(S().boss&&see(POLES[0],150)){for(const o of POLES)list.push({y:o.y,d(){R(g,O,o.x-2,o.y-40,5,41);R(g,'#7a5236',o.x-1,o.y-39,3,39);R(g,'#a87848',o.x-1,o.y-39,1,39);disc(g,O,o.x,o.y-41,3,3);disc(g,'#ffd45e',o.x,o.y-41,2,2)}});list.push({y:POLES[0].y+.1,d(){line(POLES[0],POLES[1],39,false)}})}
    const s=SECRETS.seat.at;if(see(s))list.push({y:s.y-3,d(){const x=Math.round(s.x),y=Math.round(s.y)-4;R(g,O,x-17,y-8,34,9);R(g,'#8b8278',x-16,y-7,32,4);R(g,'#b6ad9f',x-16,y-7,32,1);for(const a of[-14,9]){R(g,O,x+a-1,y-3,7,5);R(g,'#6a625c',x+a,y-3,5,4)}R(g,'#3d7d42',x-15,y-8,8,2);R(g,'#f2a6b8',x+12,y-9,2,2)}});
    if(!found('bottle')){const b=SECRETS.bottle.at;if(see(b))list.push({y:b.y-6,d(){const y=Math.round(b.y+Math.sin(time*2.4)*1.5),x=Math.round(b.x);R(g,O,x-6,y-4,11,6);R(g,'#8fdcb8',x-5,y-3,8,4);R(g,'#f6efe0',x-3,y-2,4,2);R(g,O,x+4,y-3,4,4);R(g,'#c0392b',x+5,y-2,2,2);g.globalAlpha=.7;R(g,'#e8fbf6',x-8,y+2,15,1);g.globalAlpha=1;if((time*1.3|0)%3===0)R(g,'#fff',x-4,y-4,1,2)}})}}
  else if(!F.arena){
    if(found('knock')){const o=SECRETS.knock.at;if(see(o))list.push({y:o.y-7,d(){g.globalAlpha=.75;R(g,'#ffd98a',o.x-4,o.y-26,9,17);g.globalAlpha=1;R(g,'#fff6d8',o.x-2,o.y-23,5,12)}})}
    if(S().boss){for(const o of F.lamps)if(see(o))list.push({y:o.y+.1,d(){disc(g,'#ffb45e',o.x,o.y-38,5,5);disc(g,'#ffe9b0',o.x,o.y-39,3,3);disc(g,'#fff',o.x-1,o.y-40,1,1)}});for(const[a,b]of WIRES)if(see({x:(a.x+b.x)/2,y:a.y},130))list.push({y:Math.max(a.y,b.y)+.2,d(){line(a,b,41,true)}})}}}
/* lights for the city: warm ones, once the lamps burn gold */
const lights=()=>F.under()&&!F.arena&&found('knock')?[[SECRETS.knock.at.x,SECRETS.knock.at.y-14,58]]:[];

const base={update};
update=function(dt){base.update(dt);if(!F.inside()||dialog||menu||f2.state.fade||hitstop>0)return;if(F.outdoors())fight(dt);if(P.dead||Scenes.active)return;secrets(dt);welcome()};
return{fight,boomwell,boss,LAIR,STONES,spot,scene,flat,lights,people,secrets:SECRETS,ids:IDS,reach,find};
})();
