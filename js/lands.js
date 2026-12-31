"use strict";
/* lands.js: what fills the five lands of Floor 6 (floor6.js holds the ground itself). Load AFTER floor6.js, camp.js and morrow.js, BEFORE mastery.js.
   FIELD BOSSES: one per land, on its wide empty ground. Each leaves one opening that can be earned or waited for.
   MAIN TASKS: one per land, no two alike. A land is cleared once its boss has fallen and its task is handed in; five cleared lands open the tower (Floor6.clearLand).
   SIDE QUESTS: one small game per land, not needed for the tower. SECRETS: five, never mentioned anywhere.
   floor6.js calls bosses, things, spot, talk, scene, flat, quests, safe and used. None of the quests counts kills. */
window.Lands=(function(){
const f2=window.floor2,F=Floor6,O='#2b1a22',near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r,mix=(a,b,k)=>a+(b-a)*k,FS=()=>F.state;
const say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}},tell=(l,end)=>{P.state='idle';Scenes.play(l.map(s=>typeof s==='string'?{say:[null,s]}:s),end)};
const pl=id=>F.places.find(p=>p.id===id),by=(id,dx,dy)=>{const p=pl(id);return F.at(p.x+dx,p.y+dy)},way=(a,b,k)=>{const[x,y]=F.along(a,b,k);return F.at(x,y)};
const LAND=F.lands.map(l=>l.id),hereLand=()=>LAND[F.landAt((P.x-F.X0)/T,P.y/T)];
const words=(v,ok)=>Array.isArray(v)?[...new Set(v.filter(ok))]:[];
const blank=()=>({fields:[],met:[],secrets:[],knots:{s:'none'},lights:{s:'none',home:[]},kilns:{s:'none',lit:[]},horns:{s:'none',got:[]},sky:{s:'none',read:[]},run:{s:'none'},fish:{s:'none',n:0},jug:{s:'none'},hats:{s:'none',got:[]},cups:{s:'none',n:0}});
let S=blank();
const is=(q,...l)=>l.includes(S[q].s);
const grant=items=>Object.entries(items).forEach(([k,n],i)=>{inv[k]=(inv[k]||0)+n;num(P.x,P.y+8+i*9,'+'+n+' '+ITEMS[k].name,'#fff3d6')});
function reward(marks,xp,items={}){coins+=marks;num(P.x,P.y-42,'+'+marks+' MARKS','#ffd45e');grant(items);sfx.up();gain(xp);save()}

/* ---------- FIELD BOSSES ---------- */
const later=(e,t,fn)=>(e.queue||(e.queue=[])).push({t,fn}),toP=e=>Math.atan2(P.y-e.y,P.x-e.x),Z=(e,o)=>Attacks.add({owner:e,style:'marsh',x:e.x,y:e.y,...o}),part=(n,k)=>Math.round(n*k);
const LAIRS={grove:{land:'jungle',at:'roots'},eel:{land:'marsh',at:'green'},kiln:{land:'barrens',at:'bowl'},roc:{land:'high',at:'shelf'},colossus:{land:'dunes',at:'sun'}},IDS=Object.keys(LAIRS);
for(const id in LAIRS){const L=LAIRS[id],p=pl(L.at);Object.assign(L,{...F.at(p.x,p.y),r:p.r})}
/* what stands on their grounds: stumps that catch a horn, dry slabs in the mud, stones that break the wind */
const ring=(id,l)=>l.map(([x,y])=>by(id,x,y)),STUMPS=ring('roots',[[-6.4,-3.4],[6.2,-3.8],[-6,4],[6.4,3.8]]),SLABS=ring('green',[[-6,-2.6],[5.8,-3.4],[0,5.4]]),LEE=ring('shelf',[[-5.4,-2.6],[5,-3.6],[-3.6,4.2],[5.4,3.6]]);
const opened=(e,s,t=2.8)=>{Attacks.cancel(e);e.motion=null;e.casting=null;e.state='rest';e.t=e.dur=t;e.tired=t;shake=Math.max(shake,4);say(s,'#a5e27a');beep(240,.3,'square',.05,-120)};
const dashTo=(e,x,y,s)=>{let k=1;while(k>0&&F.blocked(e.x+(x-e.x)*k,e.y+(y-e.y)*k,e.r))k-=.1;k=Math.max(0,k);e.face=x>e.x?'r':'l';e.motion={vx:(x-e.x)*k/s,vy:(y-e.y)*k/s,t:s}};
function reach(e,a,max){for(let d=24;d<max;d+=5){const x=e.x+Math.cos(a)*d,y=e.y+Math.sin(a)*d,s=STUMPS.find(s=>Math.abs(s.x-x)<21&&Math.abs(s.y-6-y)<16);if(s)return{len:d,stump:s};if(F.blocked(x,y,3))return{len:d}}return{len:max}}
const base_=(n,p)=>({slam:{tell:.9,r:70,dmg:n+6},cleave:{tell:.8,r:88,half:1.1,dmg:n+4},ring:{tell:.85,r:138,dmg:n},volley:{tell:.75,dmg:Math.round(n*.62)},charge:{tell:.72,time:.5,speed:p,dmg:n+4}});
Object.assign(f2.BOSSES,{
  grove:{name:'THRUMBACK, THE WALKING GROVE',short:'THRUMBACK',hp:11200,r:22,speed:40,contact:30,col:1300,xp:2400,pool:['slam','volley','cleave'],two:'THE TREES ON ITS BACK WAKE UP',power:52},
  eel:{name:'MARROWMERE, THE OLD CURRENT',short:'MARROWMERE',hp:10800,r:18,speed:46,contact:30,col:1300,xp:2400,pool:['slam','cleave','volley'],two:'THE WHOLE MIRE HUMS',power:52},
  kiln:{name:'ASHMOLT, THE WALKING KILN',short:'ASHMOLT',hp:12000,r:22,speed:34,contact:34,col:1300,xp:2400,pool:['slam','cleave','volley'],two:'WHITE HOT',power:54},
  roc:{name:'SKYRAKE, THE STORM CROWN',short:'SKYRAKE',hp:10400,r:18,speed:54,contact:28,col:1300,xp:2400,pool:['cleave','volley','slam'],two:'THE SKY COMES DOWN',power:52},
  colossus:{name:'THE SUNKEN KING',short:'THE SUNKEN KING',hp:12400,r:22,speed:32,contact:34,col:1300,xp:2400,pool:['slam','cleave','volley'],two:'NOON',power:54}});
Object.assign(f2.ATK,{grove:base_(54,250),eel:base_(52,260),kiln:base_(56,220),roc:base_(52,280),colossus:base_(56,220)});
Object.assign(Attacks.MOVES,{
  /* Thrumback: a beetle with a wood on its back. A stump catches its horn */
  hornrush:{title:'THE GROVE CHARGES',dur:4,run(e,o){const n=o.enraged?4:3;for(let i=0;i<n;i++)later(e,i*1.12,()=>{const a=toP(e),r=reach(e,a,186);e.face=Math.cos(a)>0?'r':'l';Z(e,{kind:'lane',ang:a,len:r.len,w:34,tell:.72,dmg:o.dmg});
    later(e,.72,()=>{const l=Math.max(0,r.len-22);e.motion={vx:Math.cos(a)*l/.24,vy:Math.sin(a)*l/.24,t:.24};if(r.stump)later(e,.26,()=>{dust(r.stump.x,r.stump.y,20,'#c9a27a');opened(e,'ITS HORN IS STUCK!')})})});e.castT=n*1.12+.4}},
  seedfall:{title:'SEEDS FROM ABOVE',dur:3.2,run(e,o){for(let i=0;i<(o.enraged?14:10);i++)later(e,i*.2,()=>{const own=i%3===0,a=i*2.4;Z(e,{x:own?P.x:e.hx+Math.cos(a)*(36+i%4*32),y:own?P.y:e.hy+Math.sin(a)*(28+i%4*24),r:own?24:28,tell:.85,linger:1.1,dmg:part(o.dmg,.9)})})}},
  rootwheel:{title:'THE ROOTS TURN',dur:3.4,run(e,o){const a0=toP(e),n=o.enraged?5:4,s=Math.random()<.5?1:-1;for(let q=0;q<n;q++)for(let i=0;i<5;i++)Z(e,{kind:'lane',ang:a0+s*q*.32+i*TAU/5,len:178,w:20,delay:q*.62,tell:.78,dmg:o.dmg});e.castT=n*.62+.7}},
  heavytread:{title:'HEAVY TREAD',dur:3.2,run(e,o){[[0,58],[58,112],[112,170]].forEach(([r0,r],i)=>Z(e,{kind:r0?'ring':'circle',r0,r,delay:i*.6,tell:.85,dmg:o.dmg}));if(o.enraged)Z(e,{r:58,delay:1.9,tell:.75,dmg:o.dmg})}},
  /* Marrowmere: an eel as long as a street. Lure its last leap onto a dry slab */
  undertowed:{title:'IT GOES UNDER',dur:4.4,run(e,o){const n=o.enraged?4:3;e.under=n*.8+1.5;e.inv=n*.8+1.3;beep(90,.7,'sine',.08,-30);for(let i=0;i<n;i++)later(e,.4+i*.8,()=>{const x=P.x,y=P.y;Z(e,{x,y,r:32,tell:.72,dmg:part(o.dmg,.85)});dashTo(e,x,y,.5)});
    later(e,.4+n*.8,()=>{const x=P.x,y=P.y,s=SLABS.find(s=>Math.hypot(s.x-x,(s.y-y)*1.3)<34);Z(e,{x,y,r:52,tell:.95,dmg:part(o.dmg,1.2)});later(e,.7,()=>dashTo(e,x,y,.24));later(e,.98,()=>{e.under=0;e.inv=0;shake=6;if(s)opened(e,'IT IS STRANDED ON THE DRY STONE!')})});e.castT=n*.8+1.9}},
  coils:{title:'THE COILS CLOSE',dur:3.4,run(e,o){[[122,184],[72,122],[0,72]].forEach(([r0,r],i)=>Z(e,{kind:r0?'ring':'circle',r0,r,delay:i*.66,tell:.9,dmg:o.dmg}));if(o.enraged)Z(e,{kind:'ring',r0:72,r:150,delay:2.05,tell:.8,dmg:o.dmg})}},
  livewater:{title:'LIVE WATER',dur:3.3,run(e,o){const a0=toP(e),n=o.enraged?4:3;for(let q=0;q<n;q++)for(let i=0;i<6;i++)Z(e,{style:'beam',kind:'lane',ang:a0+(i+q%2*.5)*TAU/6,len:186,w:21,delay:q*.78,tell:.8,dmg:o.dmg});e.castT=n*.78+.6}},
  mirespit:{title:'THE MIRE SPITS',dur:3,run(e,o){for(let q=0;q<3;q++)later(e,q*.7,()=>{const a=toP(e);for(let i=-1;i<2;i++)Attacks.add({owner:e,style:'poison',x:P.x+Math.cos(a+1.57)*i*46,y:P.y+Math.sin(a+1.57)*i*46,r:25,tell:.8,linger:1.7,dmg:part(o.dmg,.8)})})}},
  /* Ashmolt: an oven with legs. After its great blast the fire is out for a moment */
  furnace:{title:'THE OVEN OPENS',dur:5,run(e,o){Attacks.add({owner:e,style:'fire',x:e.x,y:e.y,kind:'ring',r0:42,r:200,tell:1.35,dmg:part(o.dmg,1.2)});Attacks.add({owner:e,style:'fire',x:e.x,y:e.y,r:64,delay:1.15,tell:.75,dmg:o.dmg});e.glow=1.4;later(e,2.1,()=>opened(e,'ITS FIRE IS OUT!',o.enraged?2.3:2.9))}},
  slaglines:{title:'RIVERS OF SLAG',dur:3.2,run(e,o){for(let q=0;q<2;q++)later(e,q*1.1,()=>{const a=toP(e);for(const u of q?[-.66,-.22,.22,.66]:[-.44,0,.44])Attacks.add({owner:e,style:'fire',kind:'lane',x:e.x,y:e.y,ang:a+u,len:180,w:20,tell:.85,linger:.9,dmg:o.dmg})})}},
  claygrid:{title:'THE GROUND CRACKS',dur:3.4,run(e,o){for(let q=0;q<(o.enraged?3:2);q++)for(let i=0;i<9;i++){if((i+q)%2)continue;const v=(i-4)*40;Attacks.add({owner:e,style:'rock',kind:'lane',x:q%2?e.hx-190:e.hx+v,y:q%2?e.hy+v*.9:e.hy-180,ang:q%2?0:Math.PI/2,len:q%2?380:360,w:24,delay:q*.95,tell:.95,dmg:o.dmg})}}},
  emberfall:{title:'EMBERFALL',dur:3,run(e,o){for(let i=0;i<(o.enraged?12:9);i++)later(e,i*.23,()=>{const own=i%2===0,a=i*2.4;Attacks.add({owner:e,style:'fire',x:own?P.x:P.x+Math.cos(a)*58,y:own?P.y:P.y+Math.sin(a)*46,r:own?22:26,tell:.8,linger:1.3,dmg:part(o.dmg,.85)})})}},
  /* Skyrake: a storm bird. Its wind reaches everything but the strip behind a standing stone, and afterwards it has to land */
  gale:{title:'THE GREAT WIND',dur:5.2,run(e,o){const n=o.enraged?2:1;let s=Math.random()<.5?1:-1;for(let q=0;q<n;q++){const d=s;s=-s;later(e,q*1.75,()=>{e.fly=1.5;e.face=d>0?'r':'l';beep(120,1.2,'sawtooth',.04,60);for(let y=-186;y<=186;y+=24){const Y=e.hy+y,st=LEE.filter(l=>Math.abs(l.y-8-Y)<19).sort((a,b)=>(a.x-b.x)*d)[0],x0=e.hx-d*205;Z(e,{style:'moon',kind:'lane',x:x0,y:Y,ang:d>0?0:Math.PI,len:st?Math.abs(st.x-x0)-4:410,w:25,tell:1.55,dmg:part(o.dmg,1.2)})}})}later(e,n*1.75+.05,()=>opened(e,'THE WIND HAS TIRED IT OUT!',2.6));e.castT=n*1.75+.6}},
  swoops:{title:'THREE SWOOPS',dur:3.8,run(e,o){const n=o.enraged?4:3;for(let i=0;i<n;i++)later(e,i*1.02,()=>{const a=toP(e);let l=clamp(Math.hypot(P.x-e.x,P.y-e.y)+60,120,220);while(l>50&&F.blocked(e.x+Math.cos(a)*l,e.y+Math.sin(a)*l,e.r))l-=12;e.fly=1;e.face=Math.cos(a)>0?'r':'l';Z(e,{kind:'lane',ang:a,len:l+14,w:36,tell:.68,dmg:o.dmg});later(e,.68,()=>{e.motion={vx:Math.cos(a)*l/.26,vy:Math.sin(a)*l/.26,t:.26}})});e.castT=n*1.02+.3}},
  quills:{title:'A RAIN OF QUILLS',dur:3,run(e,o){for(let q=0;q<(o.enraged?4:3);q++)later(e,.4+q*.62,()=>{const a=toP(e);for(let i=-3;i<=3;i++)f2.shoot(e,a+(i+(q%2)*.5)*.27,part(o.dmg,.55),112);beep(620,.12,'triangle',.05,-200)});Z(e,{r:46,tell:.75,dmg:o.dmg})}},
  talons:{title:'TALONS',dur:3.5,run(e,o){for(let i=0;i<3;i++)later(e,i*1,()=>{const x=P.x,y=P.y;e.fly=.95;Z(e,{x,y,r:44,tell:.82,dmg:o.dmg});later(e,.56,()=>dashTo(e,x,y,.24));if(i===2||o.enraged)Z(e,{x,y,kind:'ring',r0:52,r:96,delay:.6,tell:.7,dmg:part(o.dmg,.85)})})}},
  /* The Sunken King: a statue with a sun for a crown. When the sun has gone all the way round it goes dim */
  sunhand:{title:'THE SUN GOES ROUND',dur:5.6,run(e,o){const s=Math.random()<.5?1:-1,a0=toP(e)+s*.9,m=o.enraged?3:2,n=10;for(let q=0;q<n;q++)for(let i=0;i<m;i++)Z(e,{style:'beam',kind:'lane',ang:a0+s*q*.3+i*TAU/m,len:192,w:23,delay:q*.32,tell:.85,dmg:o.dmg});e.glow=4;later(e,n*.32+.8,()=>opened(e,'ITS SUN GOES DIM!',2.6));e.castT=n*.32+1.2}},
  hours:{title:'THE HOURS STRIKE',dur:3.6,run(e,o){const a0=toP(e);for(let q=0;q<(o.enraged?4:3);q++)for(let i=0;i<4;i++)Z(e,{kind:'cone',ang:a0+(q%2?.785:0)+i*TAU/4,half:.4,r:180,delay:q*.85,tell:.9,dmg:o.dmg})}},
  hourglass:{title:'THE GLASS RUNS OUT',dur:3.6,run(e,o){const l=[[126,186],[66,126],[0,66]];(o.enraged?[...l,l[1]]:l).forEach(([r0,r],i)=>Attacks.add({owner:e,style:'grave',x:e.x,y:e.y,kind:r0?'ring':'circle',r0,r,delay:i*.68,tell:.9,dmg:o.dmg}))}},
  kingsfists:{title:'BOTH FISTS',dur:3.4,run(e,o){for(let q=0;q<(o.enraged?4:3);q++)later(e,q*.84,()=>{const a=toP(e)+1.57,x=P.x,y=P.y;if(q%2)for(const s of[-1,1])Z(e,{x:x+Math.cos(a)*s*34,y:y+Math.sin(a)*s*34,r:32,tell:.72,dmg:o.dmg});else Z(e,{x,y,r:42,tell:.72,dmg:o.dmg})})}}});
Object.assign(Attacks.SETS,{grove:['hornrush','rootwheel','seedfall','heavytread'],eel:['undertowed','livewater','coils','mirespit'],kiln:['furnace','slaglines','emberfall','claygrid'],roc:['gale','swoops','quills','talons'],colossus:['sunhand','kingsfists','hourglass','hours']});
const beaten=land=>S.fields.includes(land),DROP={grove:['elderbark','THE GROVE IS STILL'],eel:['glowcap','THE MIRE LIES FLAT'],kiln:['ironbark','THE OVEN IS COLD'],roc:['mistpelt','THE WIND DIES DOWN'],colossus:['briarsteel','THE KING SITS DOWN']};
function boss(id){const L=LAIRS[id],e=f2.boss(id,L.x,L.y),far=m=>Math.hypot((P.x-L.x)/T,(P.y-L.y)/T*1.12)<m;return Object.assign(e,{f3:true,look:id,pack:'f6'+id,z:0,here:()=>F.outdoors()&&far(e.aggro?L.r+2:L.r-1.6),
  fell(){if(!beaten(L.land))S.fields.push(L.land);const[k,s]=DROP[id];grant({gpotion:2,hushsilver:4,[k]:6});num(P.x,P.y-52,'+ '+Equip.ACC[id].name,'#ffe9a8');banner={s,t:-1.5,small:true,col:'#ffd45e'};due=1.6}})}
const bosses=()=>IDS.filter(id=>!beaten(LAIRS[id].land)).map(boss);
for(const id of IDS)f2.born['boss:'+id]={at:'f6',make:()=>boss(id),had:()=>beaten(LAIRS[id].land)};
const live=id=>f2.state.enemies.find(e=>e.boss2===id&&!e.dead);
/* pictures and height follow the move they are in. Runs in every player's game */
function posture(dt){const puppet=window.Together?.on&&!Together.master();for(const e of f2.state.enemies){if(!LAIRS[e.boss2]||e.dead||puppet)continue;for(const k of['under','fly','glow','tired'])if(e[k]>0)e[k]-=dt;
  const c=e.casting,p2=e.phase===2?'2':'';if(e.boss2==='eel'){e.look=e.under>0&&c?'eel_':'eel'+p2;e.z=e.look==='eel_'?8.1:0;if(e.look==='eel_'&&Math.random()<dt*30)parts.push({x:e.x+rand(-16,16),y:e.y+rand(-4,8),vx:rand(-20,20),vy:rand(-40,-10),g:120,t:0,life:.45,c:'#a9cdbc',s:2})}
  else e.look=e.boss2+p2;
  if(e.boss2==='roc'){const up=e.fly>0&&!!c;e.z=clamp((e.z||0)+(up?90:-120)*dt,0,24)}
  if(e.state==='rest'&&e.tired>0&&Math.random()<dt*8)parts.push({x:e.x+rand(-14,14),y:e.y-rand(24,44),vx:0,vy:-14,g:0,t:0,life:.6,c:'#ffd45e',s:2})}}

/* ---------- clearing a land: the boss and the task, in any order ---------- */
const TASK={jungle:'knots',marsh:'lights',barrens:'kilns',high:'horns',dunes:'sky'};
let due=0;
const ripe=id=>beaten(id)&&S[TASK[id]].s==='done'&&!F.cleared(id);
const calm=()=>!dialog&&!menu&&!P.dead&&!f2.state.fade&&!boars.some(b=>b.aggro&&!b.dead&&near(b,280));

/* ---------- JUNGLE: the four knots. Cut all of them before the first has grown back ---------- */
const KNOTS=[['H','jc',.72],['jc','js',.55],['jb','js',.45],['jl','jb',.35]].map(([a,b,k],i)=>({i,...way(a,b,k)})),GROW=75;
let cut=new Set(),grow=0;
function thing(o,hp,r,broke,draw){return{f2:true,f3:true,lands:true,prop:'wall',x:o.x,y:o.y,hx:o.x,hy:o.y,r,hp,max:hp,inv:0,flash:0,kx:0,ky:0,dead:false,rt:0,state:'idle',aggro:false,face:'r',broke,draw}}
const drop_=e=>{f2.state.enemies=f2.state.enemies.filter(o=>o!==e);boars=f2.state.enemies};
function knotArt(e){const x=Math.round(e.x)+(e.flash>0?Math.round(Math.sin(time*80)*2):0),y=Math.round(e.y),k=Math.sin(time*4+e.x)>0?1:0;shadow(x,y,18,5);for(let i=0;i<7;i++){const a=i/7*TAU,l=20+(i%3)*4;for(let r=8;r<l;r+=2)R(g,r%4?'#345236':'#5f9650',x+Math.cos(a+r*.03)*r-1,y-9+Math.sin(a+r*.03)*r*.55,3,3)}
  disc(g,O,x,y-13,14+k,14);disc(g,'#4a2436',x,y-13,13+k,13);disc(g,'#8f3f66',x-1,y-15,10+k,9);disc(g,'#e88a9a',x-3,y-18,4,3);for(const s of[-1,1])for(let i=0;i<18;i++)R(g,'#5f9650',x+s*(12-i*.9),y-25+i*1.3+Math.sin(i*.6)*2,2,2);if(e.flash>0){g.globalAlpha=.6;disc(g,'#fff',x,y-13,13,13);g.globalAlpha=1}}
const knot=o=>{const e=thing(o,140,13,()=>{cut.add(o.i);drop_(e);if(cut.size===1)grow=GROW;shake=5;sfx.up();sparks(o.x,o.y-12,30,['#e88a9a','#5f9650','#fff'],110);
  if(cut.size>3){S.knots.s='ready';grow=0;save();tell([{wait:.4},'All over the forest, something lets go. Leaves come down like rain.'],()=>say('OLD BRISTOW WILL WANT TO HEAR THIS'))}else say(cut.size+' OF 4 KNOTS CUT. HURRY','#a5e27a')},knotArt);e.knot=o.i;return e};
function regrow(){const n=cut.size;cut.clear();grow=0;if(n){say('THE FIRST KNOT HAS GROWN BACK, AND SO HAVE THE REST','#ffb0a0');beep(120,.6,'sawtooth',.05,60)}refresh()}

/* ---------- MARSH: three lights that lost their lamps. One at a time comes along, and a blow frightens it ---------- */
const WISPS=[by('drowned',-3.5,2.5),by('reeds',2.5,-3),by('mmid',2.6,1.6)].map((o,i)=>({i,hx:o.x,hy:o.y,x:o.x,y:o.y,on:false,lost:0})),LAMPS=[by('heron',-7.4,3),by('heron',7.6,1.6),by('heron',.4,7.6)];
let seenHp=0;
function lead(dt){const w=WISPS.find(w=>w.on),scare=(w,s)=>{w.on=false;w.lost=0;say(s,'#ffb0a0');beep(700,.3,'triangle',.04,-400)};
  if(!w){for(const o of WISPS){if(S.lights.home.includes(o.i))continue;const d=Math.hypot(o.hx-o.x,o.hy-o.y);if(d>3){o.x+=(o.hx-o.x)/d*Math.min(d,170*dt);o.y+=(o.hy-o.y)/d*Math.min(d,170*dt)}else if(near(o,26)){o.on=true;beep(520,.4,'sine',.05,260);say('IT FOLLOWS YOU. DO NOT GET HIT','#a8e6ff');break}}seenHp=P.hp;return}
  const d=Math.hypot(P.x-w.x,P.y-w.y);if(d>24){const v=Math.min(d-24,clamp(d*1.8,30,150)*dt);w.x+=(P.x-w.x)/d*v;w.y+=(P.y-w.y)/d*v}
  if(P.hp<seenHp-4)scare(w,'IT TOOK FRIGHT AND FLEW HOME');else if(d>150&&(w.lost+=dt)>1.2)scare(w,'YOU LOST THE LIGHT');else if(d<150)w.lost=0;seenHp=P.hp;
  const n=S.lights.home.length;if(w.on&&Math.hypot(w.x-LAMPS[n].x,w.y-LAMPS[n].y)<46){w.on=false;S.lights.home.push(w.i);sfx.up();sparks(LAMPS[n].x,LAMPS[n].y-34,30,['#a8e6ff','#fff'],90);if(n===2){S.lights.s='ready';say('ALL THREE LAMPS BURN')}else say((n+1)+' OF 3 LAMPS BURN');save()}}

/* ---------- BARRENS: the cold kilns. Work the bellows while the needle is in the light part ---------- */
const KILNS=[by('kilns',0,-3.4),by('mesa',0,-3.4),by('bones',0,-3.6)],PUMPS=5;
let pump=null;
const needle=()=>.5+.5*Math.sin(pump.t),band=()=>[.5-.17+pump.n*.012+pump.o,.5+.17-pump.n*.012+pump.o];
function blow(){const v=needle(),[a,b]=band(),k=pump.k;if(pump.wait>0)return;pump.wait=.28;if(v>a&&v<b){pump.n++;pump.o=[.12,-.16,.2,-.08,.05][pump.n%5];beep(180+pump.n*50,.2,'triangle',.06,60);sparks(k.x,k.y-14,12,['#ff9a3a','#ffd45e'],70);if(pump.n>=PUMPS){const i=KILNS.indexOf(k);pump=null;S.kilns.lit.push(i);sfx.up();shake=5;const n=S.kilns.lit.length;if(n>2){S.kilns.s='ready';say('ALL THREE KILNS ROAR')}else say(n+' OF 3 KILNS BURN');save()}}
  else{pump.n=Math.max(0,pump.n-1);beep(110,.2,'square',.04,-40);num(k.x,k.y-52,v<a?'TOO SOON':'TOO LATE','#ffb0a0',false)}}

/* ---------- STEPS: two horns, one behind the stakes, one in the keep. Behind the stakes only masks may go ---------- */
const MASK=by('zed',2.6,-2),CLOAK=by('hwt',-3.4,-2.6),WORD=by('ring',0,-3),RING=by('ring',0,1.5),V_IN=by('thorn',0,5.4),V_OUT=by('thorn',0,9.8),V_HORN=by('thorn',0,-1);
const has=k=>S.horns.got.includes(k),dressed=()=>has('mask')&&has('cloak'),inVillage=()=>{const p=pl('thorn');return F.outdoors()&&Math.hypot((P.x-F.X0)/T-p.x,(P.y/T-p.y)/.88)<8.2};
const mk_=(name,o,cols,lines)=>({name,...o,sprite:f2.dress(...cols),lines,dir:'down',walking:false,mask:true}),VC=['#3a2a20','#55402e'];
const FOLK=[mk_('Mother Rind',by('thorn',0,-3.4),['#c9c2b8','#e8e2d8','#5a2430','#2b2430'],[]),mk_('Barkmask',by('thorn',-4.6,1),[...VC,'#46543a','#2b2430'],['The ones by the lake sing at night. We used to sing the same songs.','Your mask sits crooked. My brother wore his like that, too.']),mk_('Barkmask',by('thorn',4.8,1.4),[...VC,'#4a3a58','#2b2430'],['We pulled the bridge up in one night. Nobody has slept well since.','The big bird took the shelf. Now even our goats look at the sky.']),mk_('Little Mask',by('thorn',2.6,4.4),['#a8593a','#d08050','#66784e','#3a2a20'],['I made my mask myself. It is a frog. Everybody says it is a wolf.','You walk funny. Like someone who has shoes on the inside of their feet.'])];
let talked=false,caught=0;
function gateTalk(n){if(!dressed()||is('horns','none'))return false;
  startTalk(n,['Mask, cloak. Hm. I do not know that face.','Say what the old stones say.'],{choices:['FIRE, BONE','WIND, STONE','ROOT, RAIN'],pick:i=>{if(i!==1){startTalk(n,['Wrong. Go and look at the stones again, whoever you are.']);return}
    if(!has('word'))S.horns.got.push('word');save();startTalk(n,['Wind and stone. Go in. Walk like you live here.'],{end:()=>f2.fade(()=>{f2.place(V_IN.x,V_IN.y,'up');talked=false;say('WALK. NO ROLLING, NO WEAPONS','#ffb0a0')})})}});return true}
function rind(){if(has('wood')||is('horns','ready','done')){startTalk(FOLK[0],[is('horns','done')?'I heard both of them, together. I had to sit down.':'Go on. Blow it before I change my mind.']);return}
  startTalk(FOLK[0],['Sit. No, leave the mask on, it suits you. I know every mask in here, and that one hung on a rack this morning.','You came for the horn. When both horns sound, both sides come to the table. That was the treaty.','I was young when we stopped. I thought somebody from the lake would come and ask. It took you long enough.'],{end(){talked=true;say('THE HORN IS YOURS TO TAKE')}})}
const give=k=>{if(!has(k))S.horns.got.push(k);sfx.up();save()};
const both=()=>has('wood')&&has('stone');
function sound(){S.horns.s='ready';save();const h=[P.x,P.y-8],v=by('thorn',0,2),k=F.keep;tell([{run(){beep(147,1.8,'sawtooth',.05,2);shake=2}},{wait:1.5},{run(){beep(196,2,'sawtooth',.05,2)}},{wait:1.4},'Two notes, a little apart. They have not been heard together for a lifetime.',{pan:[v.x,v.y],t:1.6},'Behind the stakes, one after another, people take off their masks and listen.',{pan:h,t:1.4}],()=>say('SKARN WILL HAVE HEARD THAT'))}

/* ---------- DUNES: the buried sky. Three steles, one row each, and nine plates in the Buried Court ---------- */
const STELES=[by('long',-3.5,-3),by('glass',3,-2.6),by('dsh',1.6,-1.6)],SKY=[[1,0,1],[0,1,1],[1,1,0]],COURT=pl('court'),PLATES=Array.from({length:9},(_,i)=>({i,...F.at(COURT.x-3+(i%3)*3,COURT.y-2.6+(i/3|0)*2.6)}));
let on=Array(9).fill(0);
function press(o){on[o.i]^=1;beep(on[o.i]?520:300,.14,'triangle',.05,on[o.i]?120:-80);if(!on.every((v,i)=>v===SKY[i/3|0][i%3]))return;S.sky.s='ready';save();tell([{wait:.3},{run(){sfx.up();shake=5;for(const p of PLATES)if(on[p.i])sparks(p.x,p.y-6,14,['#ffe9a0','#fff'],90)}},{wait:.6},'The plates sink. Sand runs away between them, and for a moment there are stars under your feet.','It is the sky as it stood when this place was built. Someone wanted it to be found again.'],()=>say('SAMIRA SHOULD KNOW'))}

/* ---------- SIDE: Wren's run ---------- */
const FLAGS=[['L','H',.62],['L','H',.2],['H','jg',.32],['H','jg',.7],['H','jc',.3]].map(([a,b,k])=>way(a,b,k)).concat(by('log',2.4,5.4)),LIMIT=42;
let run=null;
/* ---------- SIDE: what floats ---------- */
let DOCK=null,rod=null;const CATCH=['AN OLD BOOT','A SEALED JUG','THE FISH'];
const dock=()=>{if(DOCK)return DOCK;const p=pl('heron');let best=null;for(let a=0;a<64;a++)for(let r=11;r<17;r+=.5){const x=p.x+Math.cos(a/64*TAU)*r,y=p.y+Math.sin(a/64*TAU)*r*.9,o=F.at(x,y),q=F.at(x+Math.cos(a/64*TAU)*1.6,y+Math.sin(a/64*TAU)*1.4);if(!F.blocked(o.x,o.y,7)&&!F.wet(o.x,o.y)&&F.wet(q.x,q.y)&&F.wet(q.x+8,q.y)&&F.wet(q.x-8,q.y)&&(!best||r<best.r))best={...o,r,fx:q.x,fy:q.y}}return DOCK=best||{...by('heron',0,6),fx:by('heron',0,8).x,fy:by('heron',0,8).y}};
function fish(){if(!rod){P.state='idle';rod={t:0,bite:rand(1.8,3.8),nib:rand(.7,1.3),x:P.x,y:P.y};beep(300,.2,'triangle',.04,-120);return}
  if(rod.t>rod.bite&&rod.t<rod.bite+.8){const n=S.fish.n++;rod=null;sfx.up();const D=dock();sparks(D.fx,D.fy-6,20,['#a8e6ff','#fff'],80);say('YOU CAUGHT '+CATCH[n]);if(S.fish.n>2)S.fish.s='ready';save()}else{rod=null;say('TOO SOON. IT IS GONE','#ffb0a0')}}
/* ---------- SIDE: the big jug ---------- */
let jug=null;const crackJug=s=>{jug.n++;jug.cool=1.1;beep(1400,.12,'square',.04,-500);if(jug.n>2){jug=null;say('THE JUG IS IN PIECES. COBB HAS ANOTHER','#ffb0a0');dust(P.x,P.y,16,'#c97a50')}else say(s+' CRACK '+jug.n+' OF 3','#ffb0a0')};
/* ---------- SIDE: three hats ---------- */
const HATS=[['hc','A',.45],['ht','hc',.5],['z','hc',.5]].map(([a,b,k],i)=>{const o=way(a,b,k);return{i,hx:o.x,hy:o.y,x:o.x,y:o.y,h:0}}),gust=()=>(time%4.4)<2.5;
function chase(dt){for(const h of HATS){if(S.hats.got.includes(h.i))continue;const d=Math.hypot(P.x-h.x,P.y-h.y),w=gust();h.h=Math.max(0,h.h-dt*30);
    if(w&&d<74){const a=Math.atan2(h.y-P.y,h.x-P.x);h.h=Math.min(14,h.h+dt*90);let ok=0;for(const o of[0,.6,-.6,1.3,-1.3,2.2,-2.2]){const x=h.x+Math.cos(a+o)*150*dt,y=h.y+Math.sin(a+o)*150*dt;if(!F.blocked(x,y,6)&&Math.hypot(x-h.hx,y-h.hy)<150){h.x=x;h.y=y;ok=1;break}}}
    else if(d<15&&!w){S.hats.got.push(h.i);sfx.up();const n=S.hats.got.length;if(n>2){S.hats.s='ready';say('ALL THREE HATS. BACK TO SKARN')}else say('GOT IT. '+n+' OF 3 HATS');save()}}}
/* ---------- SIDE: three cups ---------- */
let game=null;const deal=()=>{const n=4+S.cups.n*3,sw=[];for(let i=0;i<n;i++){const a=Math.random()*3|0;sw.push([a,(a+1+(Math.random()*2|0))%3])}game={at:performance.now(),ball:Math.random()*3|0,sw,each:[560,430,320][S.cups.n]||320,show:1100,pick:-1};game.start=game.ball};
function cupsMenu(){buttons=[];const[x,y]=frameMenu('THREE CUPS',250,150);if(!game){ctext('WATCH THE CUP WITH THE COIN',VW/2,y+34,'#5a3526',null);ctext('ROUND '+(S.cups.n+1)+' OF 3',VW/2,y+46,'#8a7661',null);button(VW/2-40,y+110,80,17,'READY',deal);for(let i=0;i<3;i++)cup(VW/2+(i-1)*56,y+92,0);return}
  const t=performance.now()-game.at-game.show,k=clamp(Math.floor(t/game.each),-1,game.sw.length),done=k>=game.sw.length,pos=[0,1,2];for(let i=0;i<Math.min(k,game.sw.length);i++){const[a,b]=game.sw[i];pos.forEach((p,c)=>{if(p===a)pos[c]=b;else if(p===b)pos[c]=a})}
  const at=c=>{let p=pos[c],lift=0;if(k>=0&&!done){const[a,b]=game.sw[k],u=(t/game.each)%1,s=u*u*(3-2*u);if(p===a){lift=-Math.sin(u*Math.PI)*9;p=a+(b-a)*s}else if(p===b){lift=Math.sin(u*Math.PI)*9;p=b+(a-b)*s}}return[VW/2+(p-1)*56,y+92+lift]};
  [0,1,2].sort((a,b)=>at(a)[1]-at(b)[1]).forEach(c=>{const[cx,cy]=at(c),up=t<-300&&c===game.start||game.pick>=0&&(c===game.pick||c===game.start);if(up&&c===game.start){disc(g,O,cx,cy-3,5,4);disc(g,'#ffd45e',cx,cy-3,4,3)}cup(cx,cy,up?20:0)});
  if(game.pick>=0){const ok=game.pick===game.start;ctext(ok?'THERE IT IS!':'NOT THIS TIME',VW/2,y+34,ok?'#3f7a3a':'#c0392b',null);button(VW/2-40,y+114,80,17,S.cups.s==='ready'?'DONE':ok?'NEXT ROUND':'AGAIN',()=>{game=null;if(S.cups.s==='ready'){menu=null;say('SAMIRA LAUGHS')}});return}
  ctext(done?'WHERE IS THE COIN?':'WATCH...',VW/2,y+34,'#5a3526',null);if(done)pos.forEach((p,c)=>button(VW/2+(p-1)*56-20,y+114,40,17,'THIS',()=>{game.pick=c;if(c===game.start){S.cups.n++;sfx.up();if(S.cups.n>2)S.cups.s='ready';save()}else beep(140,.2,'square',.04)}))}
function cup(x,y,up){disc(g,'#c9a27a',x,y+1,15,4);y-=up;for(let i=0;i<24;i++){const a=8+i*.24;R(g,O,x-a-1,y-24+i,a*2+2,1);R(g,i%8<2?'#e8c47a':'#b5503c',x-a,y-24+i,a*2,1);R(g,'#e0785a',x-a,y-24+i,3,1)}R(g,O,x-9,y-26,18,2)}

/* ---------- what they ask for ---------- */
const JOBS=[
  {id:'knots',main:1,at:'Old Bristow',label:'FOUR KNOTS',
    ask:['The forest is being strangled, and I do not mean the ones that bite. There is a vine under all of it, with four knots, like four hearts.','I cut one, once. I went for the second, and the first had grown back before I got there.'],yes:'All four, before the first one has grown back. Clear the way first, then run.',thanks:['You feel that? The air moves again. I had forgotten that it does that.'],done:()=>reward(1100,1500,{elderbark:6,gpotion:1})},
  {id:'run',at:'Wren',label:"WREN'S RUN",ask:['You look slow. I bet you are slow.','Six flags, out of the gate, up the path and back in here. I do it with my eyes shut. You can have them open.'],yes:'The flag that waves is the next one. Ready? Go!',again:'Again? The flags are still up.',start(){run={i:0,t:LIMIT}},thanks:['That was... all right. That was all right. Do not tell anyone I said so.'],done:()=>reward(800,900,{thornleaf:6,mistpelt:4})},
  {id:'lights',main:1,at:'Idony',label:'LOST LIGHTS',ask:['See those three lamps around the camp? Empty. The lights in them were alive, and something out there scared them off.','They are not far. They will follow anyone who is kind to them. But they frighten easily.'],yes:'One at a time. If something hits you, it will fly right back. So make the road quiet first.',thanks:['Look at them. The fog stands three steps further off already.','Thank you. I will talk to them in the evenings, so they stay.'],done:()=>reward(1100,1500,{lampsilk:6,gpotion:1})},
  {id:'fish',at:'Idony',label:'WHAT FLOATS',ask:['I sell what floats, and today nothing does. My rod is stuck in the bank over there, where the water is open.','Get me three things out of the mire. I do not mind which.'],yes:'Small tugs are only it thinking about it. Wait until the float goes right under.',thanks:['A boot, a jug and a fish. The boot is the best of them. There is a left one at home.'],done:()=>reward(800,900,{glowcap:6,potion:3})},
  {id:'kilns',main:1,at:'Cobb',label:'COLD KILNS',ask:['We lived off three kilns once. Every pot on this floor came out of them.','They went cold the same day the tower went dark. I am too old for the bellows. Three fires, that is all I want to see again.'],yes:'Push the bellows while the needle is in the bright part. Too soon or too late and it cools.',thanks:['Smoke! Three lots of it! Oh, that stinks beautifully.'],done:()=>reward(1100,1500,{ironbark:6,gpotion:1})},
  {id:'jug',at:'Cobb',label:'THE BIG JUG',ask:['Skarn up at Windhold ordered my biggest jug. Paid for it, too. That was eleven years ago.','It has to be carried. No waystone, those things shake. No rolling about. And do not let anything hit it.'],yes:'North, over the pass, to Windhold. It takes two cracks. It does not take three.',again:'I have another one. I always make two. Shall I hand it to you?',start(){jug={n:0,cool:1.5,x:P.x,y:P.y,hp:P.hp}},thanks:[],done:()=>reward(900,1000,{briarsteel:5,ironbark:3})},
  {id:'horns',main:1,at:'Skarn',label:'TWO HORNS',ask:['Two horns were made when the peace was made. One went to the Staked Village, one to the Green Keep. Blow both, and both sides must come and talk.','Nobody has blown them since the bridge went up. The Barkmasks let in only their own, by mask, cloak and greeting.','A spare mask hangs on a rack at their post to the south-west. A cloak dries on a line in the east. And the greeting, well. They took it from the standing stones.'],yes:'For the keep you need the bridge. Something holds it up. Follow the ropes.',thanks:['I heard them. Both. I thought I would be the last person who knew what that sounded like.','Three of them came to the fire this morning. No masks. One brought a cheese.'],done:()=>reward(1300,1700,{mistpelt:6,gpotion:2})},
  {id:'hats',at:'Skarn',label:'THREE HATS',ask:['I told you to tie down your hat. I did not tie down mine. Any of the three.','They are somewhere on the paths around here, and they run when the wind blows.'],yes:'Do not chase them in the wind. Get close, stand still, and take them when it drops.',thanks:['The good one, the warm one, and the one my wife hates. Thank you. Mostly.'],done:()=>reward(800,900,{mistpelt:5,elderbark:3})},
  {id:'sky',main:1,at:'Samira',label:'THE BURIED SKY',ask:['There is a court under the sand to the south-east, with nine plates in the floor. My grandmother said it is a map of the sky.','Three steles stand in the dunes. Each one shows a row of it. She found two. Her knees found the rest too far.'],yes:'The long dune, the glass hollow, and one close to the lake. Then go to the court, and make the floor look like the sky.',thanks:['Stars, under the sand. She was right the whole time, and we laughed at her.','I will take the children there tonight.'],done:()=>reward(1100,1500,{briarsteel:6,gpotion:1})},
  {id:'cups',at:'Samira',label:'THREE CUPS',ask:['You have quick eyes. I have quick hands. Three cups, one coin, three rounds.'],yes:'Watch the cup. Not my face. Everybody watches my face.',again:'Another try? My hands are warm now.',start(){game=null;openMenu('f6cups')},thanks:['Nobody has ever beaten the third round. I am going to have to learn a fourth.'],done:()=>reward(800,900,{hushsilver:4,moonbloom:4})}];
const job=id=>JOBS.find(j=>j.id===id),state=j=>{const s=S[j.id].s;return s==='none'?'offer':s==='ready'?'ready':s==='active'&&j.again&&!busy(j.id)?'again':''},busy=id=>id==='run'?!!run:id==='jug'?!!jug:false;
const jobAt=n=>{const l=JOBS.filter(j=>j.at===n);return l.find(j=>state(j)==='ready')||l.find(j=>state(j)==='offer')||l.find(j=>state(j)==='again')};
const mark=n=>{const j=jobAt(n);return!j?'':state(j)==='ready'?'?':state(j)==='offer'?'!':''};
const SHOP={smith:'FORGE',shop:'TRADE'};
function finish(n,j){startTalk(n,j.thanks,{end(){if(S[j.id].s!=='ready')return;S[j.id].s='done';j.done();due=1}})}
function talk(n,open){
  if(F.guards.includes(n))return gateTalk(n);if(n===FOLK[0]){rind();return true}
  if(n.name==='Skarn'&&jug){jug=null;S.jug.s='done';startTalk(n,['Is that... my jug? I ordered that for my wedding.','It has a crack in it. So has my marriage. It is perfect.'],{end:()=>job('jug').done()});return true}
  const j=jobAt(n.name);if(!j)return false;const st=state(j),more=n.job?[SHOP[n.job]]:['LATER'],go=()=>{S[j.id].s='active';tidy(j.id);refresh();window.Guide?.pin('f6:x_'+j.id);save();sfx.up();startTalk(n,[j.yes],{end:()=>j.start?.()})};
  startTalk(n,[st==='ready'?'You are back. Well?':st==='again'?j.again:j.main?'You there. You look like somebody who finishes things.':'Got a moment for something smaller?'],{choices:[st==='ready'?'TELL':st==='again'?'YES':'GO ON',...more],pick:i=>{
    if(i===1){dialog=null;if(n.job)open();return}if(st==='ready')return finish(n,j);if(st==='again'){dialog=null;j.start();return}
    startTalk(n,j.ask,{choices:['ACCEPT','LATER'],pick:k=>{if(k)dialog=null;else go()}})}});return true}
function tidy(id){if(id==='knots'){cut.clear();grow=0}if(id==='sky')on=Array(9).fill(0);if(id==='lights')for(const w of WISPS){w.on=false;w.x=w.hx;w.y=w.hy}}

/* ---------- things that can be struck, quiet places, and things to use ---------- */
const SECRETS={stump:{at:by('giants',-1.4,3.6),look:1,marks:500,items:{elderbark:4},s:'Inside the fallen giant somebody has kept a very tidy nest. A purse, a spoon, and a drawing of a cat.'},pond:{at:by('drowned',.6,.4),still:5,items:{lampsilk:4,glowcap:4},s:'You stand quite still. After a while the frogs forget you, and all of them begin at once.'},
  skull:{at:by('bones',3.4,2.4),hit:1,items:{briarsteel:4,gpotion:1},s:'The big skull rings like a bell. Something falls out of its ear.'},view:{at:by('ledge',2.2,2.4),still:4,point:1,s:'From here you see all of it. Green, grey, red, white and gold, and one dark needle in the middle.'},gleam:{at:by('glass',-2.6,3),look:1,marks:700,items:{moonbloom:3},s:'Lightning struck the sand here, long ago. It left a tree of glass, no higher than your knee.'}};
const found=id=>S.secrets.includes(id);
function find(id){if(found(id))return;S.secrets.push(id);const s=SECRETS[id];save();tell([s.s],()=>{if(s.marks){coins+=s.marks;num(P.x,P.y-42,'+'+s.marks+' MARKS','#ffd45e')}grant(s.items||{});if(s.point){f2.save().points++;num(P.x,P.y+8,'+1 TRAINING POINT','#fff3d6')}sfx.up();gain(400);say('SECRET FOUND '+S.secrets.length+'/5');save()})}
let stood=0;
const skullArt=e=>{const x=Math.round(e.x),y=Math.round(e.y);shadow(x,y,15,5);disc(g,O,x,y-10,15,11);disc(g,'#e0d4b8',x,y-10,14,10);disc(g,'#fff6e0',x-3,y-14,8,4);disc(g,O,x-5,y-8,4,4);disc(g,O,x+7,y-8,4,4);R(g,O,x-7,y-1,15,3);for(let i=0;i<5;i++)R(g,'#efe4c8',x-6+i*3,y-1,2,3);if(e.flash>0){g.globalAlpha=.5;disc(g,'#fff',x,y-10,14,10);g.globalAlpha=1}};
/* floor6.js puts these in on every arrival */
function things(){const l=[];if(is('knots','active'))for(const o of KNOTS)if(!cut.has(o.i))l.push(knot(o));if(!found('skull'))l.push(thing(SECRETS.skull.at,90,12,()=>{f2.state.enemies=f2.state.enemies.filter(e=>!(e.lands&&e.draw===skullArt));boars=f2.state.enemies;shake=4;beep(330,1.2,'triangle',.07,-10);find('skull')},skullArt));return l}
function refresh(){if(!F.outdoors())return;f2.state.enemies=f2.state.enemies.filter(e=>!e.lands&&(!e.f3||e.boss2||e.elite||e.prop||!safe(e.x,e.y,20))).concat(things());boars=f2.state.enemies}
const QUIET=[['kilns','active',()=>pump&&{...pump.k,r:120,name:'THE KILN'}],['sky','active',()=>({x:PLATES[4].x,y:PLATES[4].y,r:130,name:'THE BURIED COURT'})]];
const safe=(x,y,more=0)=>{for(const[q,s,fn]of QUIET)if(is(q,s)){const o=fn();if(o&&Math.hypot(x-o.x,y-o.y)<o.r+more)return o}return undefined};
const spot_=(o,dy,s,fn)=>({o,dy,s,fn});
function spot(){
  const vill=inVillage();
  if(vill){const n=FOLK.find(n=>near(n,26));if(n)return spot_(n,42,'TALK',()=>n===FOLK[0]?rind():startTalk(n,[n.lines[(n.k=(n.k??-1)+1)%2]]));if(!has('wood')&&talked&&near(V_HORN,24))return spot_(V_HORN,36,'TAKE THE HORN',()=>{give('wood');tell(['A horn of black wood, older than the stakes. It is lighter than it looks.'],()=>say(both()?'BOTH HORNS. TO THE STANDING STONES':'NOW THE ONE IN THE KEEP'))});if(near({x:V_IN.x,y:V_IN.y+10},24))return spot_({x:V_IN.x,y:V_IN.y+14},30,'LEAVE',()=>f2.fade(()=>f2.place(V_OUT.x,V_OUT.y+4,'down')));return null}
  if(is('horns','active')){
    if(!has('mask')&&near(MASK,26))return spot_(MASK,48,'TAKE THE MASK',()=>{give('mask');say(dressed()?'MASK AND CLOAK. NOW THE GREETING':'A PAINTED MASK OF BARK')});if(!has('cloak')&&near(CLOAK,28))return spot_(CLOAK,48,'TAKE THE CLOAK',()=>{give('cloak');say(dressed()?'MASK AND CLOAK. NOW THE GREETING':'A CLOAK OF LEAVES, STILL DAMP')});
    if(both()&&near(RING,34))return spot_(RING,30,'SOUND BOTH HORNS',sound);if(near(WORD,28))return spot_(WORD,62,'READ THE STONE',()=>tell(['Old letters, cut deep. Moss has filled most of them.','What the root lets go, the rain takes. What the fire leaves is bone. But wind and stone were here before, and wind and stone remain.']))}
  if(near({x:F.keep.x,y:F.keep.y+8},30))return!FS().elites.includes('firstmask')?{o:F.keep,dy:-14,note:'THE GATE IS SHUT',fn(){say('THE ONE IN THE COURT KEEPS THE KEY','#ffb0a0')}}:is('horns','active')&&!has('stone')?spot_(F.keep,-14,'GO IN',()=>{give('stone');tell(['The hall is empty. Ivy has eaten the banners. Two long tables stand there, and both are laid.','Above the hearth hangs a horn of pale stone. It is cold, and it hums a little when you lift it.'],()=>say(both()?'BOTH HORNS. TO THE STANDING STONES':'NOW THE ONE BEHIND THE STAKES'))}):spot_(F.keep,-14,'LOOK IN',()=>tell(['Two long tables, laid for a hundred people. Somebody has swept the floor.']));
  if(is('kilns','active')){const k=KILNS.find((k,i)=>!S.kilns.lit.includes(i)&&near({x:k.x,y:k.y+6},30));if(k)return spot_(k,pump?74:66,pump?'PUSH':'WORK THE BELLOWS',()=>{if(pump)blow();else{P.state='idle';pump={k,n:0,t:0,o:0,wait:.3}}})}
  if(!is('sky','none')){const i=STELES.findIndex(o=>near(o,26));if(i>=0)return spot_(STELES[i],60,'READ',()=>{if(is('sky','active')&&!S.sky.read.includes(i)){S.sky.read.push(i);save()}tell(['Three circles, side by side, under '+['one line','two lines','three lines'][i]+'. '+SKY[i].map(v=>v?'A star':'An empty one').join('. ')+'.'],()=>say(S.sky.read.length>2?'ALL THREE ROWS. TO THE BURIED COURT':S.sky.read.length+' OF 3 ROWS'))});
    if(is('sky','active')){const p=PLATES.find(p=>Math.abs(P.x-p.x)<15&&Math.abs(P.y-p.y)<14);if(p)return spot_(p,30,'PRESS',()=>press(p))}}
  if(is('fish','active')&&near(dock(),24))return spot_({x:dock().x,y:dock().y},34,rod?'PULL':'CAST',fish);
  for(const id in SECRETS)if(SECRETS[id].look&&!found(id)&&near(SECRETS[id].at,15))return spot_(SECRETS[id].at,28,'LOOK',()=>find(id));
  return null}

/* ---------- goals. The bosses have no arrow before you have met them; the tasks point at places you were told about, never at how to do them ---------- */
const nearest=l=>l.reduce((a,o)=>!a||Math.hypot(P.x-o.x,P.y-o.y)<Math.hypot(P.x-a.x,P.y-a.y)?o:a,null),who=n=>F.people.find(p=>p.name===n);
const STEP={
  knots:()=>['CUT ALL FOUR KNOTS',cut.size+'/4',()=>nearest(KNOTS.filter(k=>!cut.has(k.i)))],lights:()=>{const n=S.lights.home.length,w=WISPS.find(w=>w.on);return[w?'BRING IT TO A LAMP':'FIND A LOST LIGHT',n+'/3',()=>w?LAMPS[n]:nearest(WISPS.filter(w=>!S.lights.home.includes(w.i)).map(w=>({x:w.hx,y:w.hy})))]},
  kilns:()=>['LIGHT THE KILNS',S.kilns.lit.length+'/3',()=>nearest(KILNS.filter((_,i)=>!S.kilns.lit.includes(i)).map(k=>({x:k.x,y:k.y+14})))],
  horns:()=>both()?['SOUND THE HORNS','',()=>RING]:!has('wood')?!has('mask')||!has('cloak')?['FIND A DISGUISE',(has('mask')+has('cloak'))+'/2',()=>nearest([has('mask')?null:MASK,has('cloak')?null:CLOAK].filter(Boolean))]:inVillage()?['THE HORN OF WOOD','',()=>talked?V_HORN:FOLK[0]]:['GO BEHIND THE STAKES','',()=>V_OUT]:F.down?['THE HORN IN THE KEEP','',()=>({x:F.keep.x,y:F.keep.y+14})]:['GET INTO THE KEEP','',()=>null,true],
  sky:()=>S.sky.read.length<3?['READ THE STELES',S.sky.read.length+'/3',()=>nearest(STELES.filter((_,i)=>!S.sky.read.includes(i)))]:['THE NINE PLATES','',()=>({x:PLATES[4].x,y:PLATES[4].y})],
  run:()=>run?['NEXT FLAG',(run.i+1)+'/6',()=>FLAGS[run.i]]:['START AGAIN','',()=>who('Wren')],fish:()=>['FISH IN THE MIRE',S.fish.n+'/3',dock],jug:()=>jug?['CARRY IT TO SKARN','',()=>who('Skarn')]:['GET ANOTHER JUG','',()=>who('Cobb')],
  hats:()=>['CATCH THE HATS',S.hats.got.length+'/3',()=>nearest(HATS.filter(h=>!S.hats.got.includes(h.i)))],cups:()=>['PLAY AGAINST SAMIRA',S.cups.n+'/3',()=>who('Samira')]};
function quests(){const out=[],l=hereLand();
  for(const j of JOBS){const s=S[j.id].s;if(s!=='active'&&s!=='ready')continue;const[row,v,to,still]=s==='ready'?['BACK TO '+j.at.toUpperCase(),'',()=>who(j.at)]:STEP[j.id]();out.push({id:'f6:x_'+j.id,name:j.label,note:row+(v?' - '+v:''),row,v,to,still})}
  const id=IDS.find(id=>LAIRS[id].land===l);if(id&&!beaten(l)){const m=S.met.includes(id),L=LAIRS[id];out.push({id:'f6:b_'+l,name:m?f2.BOSSES[id].short:'THE LORD OF THIS LAND',note:m?'IT STILL STANDS':'SOMEWHERE IN '+F.lands[LAND.indexOf(l)].name+' - NO ARROW',row:m?'DEFEAT '+f2.BOSSES[id].short.replace(/^THE /,''):'FIND THE FIELD BOSS',v:'',still:!m,to:()=>m?live(id)||L:null})}
  if(!beaten(l)||S[TASK[l]].s!=='none')return out;const j=job(TASK[l]);out.push({id:'f6:t_'+l,name:'SOMEBODY NEEDS HELP',note:'ASK AT THE CAMP OF THIS LAND',row:'ASK '+j.at.toUpperCase(),v:'',to:()=>FS().stones.includes(['log','heron','clay','wind','palm'][LAND.indexOf(l)])?who(j.at):null,still:!FS().stones.includes(['log','heron','clay','wind','palm'][LAND.indexOf(l)])});return out}

/* ---------- every frame ---------- */
const base={update,drawHUD,drawMenu};let lx=0,ly=0;
update=function(dt){base.update(dt);if(!F.outdoors())return;posture(dt);const jump=Math.hypot(P.x-lx,P.y-ly);lx=P.x;ly=P.y;
  if(jump>120){pump=rod=null;if(run){run=null;say('THE RUN IS OVER','#ffb0a0')}if(jug){jug=null;say('THE JUG DID NOT SURVIVE THAT. COBB HAS ANOTHER','#ffb0a0')}for(const w of WISPS)w.on=false}
  if(P.dead){pump=rod=run=null;if(jug)jug=null;return}if(dialog||menu||f2.state.fade||hitstop>0)return;
  for(const id of IDS){const e=live(id);if(e?.aggro&&!S.met.includes(id)&&near(e,260)){S.met.push(id);save()}}
  due=Math.max(0,due-dt);if(!due&&calm()){const l=LAND.find(ripe);if(l){due=2;F.clearLand(l);return}}
  if(is('knots','active')&&grow>0&&(grow-=dt)<=0)regrow();
  if(is('lights','active'))lead(dt);
  if(pump){pump.t+=dt*(2.4+pump.n*.5);pump.wait=Math.max(0,pump.wait-dt);if(!near(pump.k,44))pump=null}
  if(run){run.t-=dt;if(near(FLAGS[run.i],24)){run.i++;beep(400+run.i*80,.15,'triangle',.06,120);if(run.i>5){run=null;S.run.s='ready';sfx.up();say('INSIDE THE TIME! TELL WREN');save()}}else if(run.t<=0){run=null;say('TOO SLOW. WREN IS GRINNING','#ffb0a0')}}
  if(rod){rod.t+=dt;if(Math.hypot(P.x-rod.x,P.y-rod.y)>8)rod=null;else if(rod.t>rod.bite+.8){rod=null;say('IT GOT AWAY','#ffb0a0')}else if(rod.t>rod.bite&&!rod.rang){rod.rang=true;beep(880,.2,'square',.05,200)}}
  if(jug){jug.cool=Math.max(0,jug.cool-dt);if(!jug.cool){if(P.state==='dodge')crackJug('YOU ROLLED.');else if(P.hp<jug.hp-4)crackJug('THAT HIT IT.')}if(jug)jug.hp=P.hp}
  if(is('hats','active'))chase(dt);
  if(inVillage()&&!caught&&!['idle','walk'].includes(P.state)){caught=1;P.state='idle';say('NOBODY HERE MOVES LIKE THAT. YOU ARE THROWN OUT','#ffb0a0');f2.fade(()=>{f2.place(V_OUT.x,V_OUT.y+4,'down');caught=0;say('THEY THREW YOU OUT. TRY AGAIN','#ffb0a0')})}
  let q=null;for(const id in SECRETS){const s=SECRETS[id];if(s.still&&!found(id)&&near(s.at,20)&&P.state==='idle'&&calm())q=id}stood=q?stood+dt:0;if(q&&stood>SECRETS[q].still){stood=0;find(q)}};
drawMenu=function(){if(menu==='f6cups')return cupsMenu();base.drawMenu()};
const chip_=(s,x,y,c='#5a3526')=>{const w=tw(s)+10;R(g,O,x-w/2-1,y-1,w+2,13);R(g,'#f6e3b4',x-w/2,y,w,11);ctext(s,x,y+3,c,null)};
drawHUD=function(){base.drawHUD();if(!started||menu||dialog||P.dead||!F.outdoors())return;const x=VW/2|0,y=30;
  if(grow>0)chip_('KNOTS '+cut.size+'/4 - '+Math.ceil(grow)+' S',x,y,grow<20?'#c0392b':undefined);if(run)chip_('FLAG '+(run.i+1)+'/6 - '+Math.ceil(run.t)+' S',x,y+(grow>0?15:0),run.t<10?'#c0392b':undefined);if(jug)chip_('THE JUG: '+(jug.n?jug.n+(jug.n>1?' CRACKS':' CRACK'):'WHOLE'),x,y+15);
  if(is('hats','active')&&HATS.some(h=>!S.hats.got.includes(h.i)&&near(h,170)))chip_(gust()?'THE WIND BLOWS':'THE WIND DROPS',x,y+30,gust()?'#8a7661':'#3f7a3a');
  if(is('sky','active')&&near(PLATES[4],150)){const a=6,b=VH-86;panel(a,b,74,66);for(let r=0;r<3;r++)for(let i=0;i<3;i++){const u=a+22+i*18,v=b+14+r*18,k=S.sky.read.includes(r);disc(g,O,u,v,7,7);disc(g,!k?'#cbb48a':SKY[r][i]?'#ffd45e':'#4a4860',u,v,6,6);if(!k)ctext('?',u,v-2,'#5a3526',null)}for(let r=0;r<3;r++)for(let i=0;i<=r;i++)R(g,'#5a3526',a+6,b+12+r*18+i*3-r,5,1)}};

/* ---------- pictures ---------- */
const lit=(x,y,r,c,a=.22)=>{g.globalAlpha=a+Math.sin(time*3+x)*.05;disc(g,c,x,y,r,r);g.globalAlpha=1};
let ART=null;const PAL_=['#2b1a22','#4a3428','#654836','#80604a','#a07e60'];
function paintArt(){const kil=()=>{const[c,x]=mk(62,68);for(let y=0;y<46;y++){const a=Math.sqrt(1-((45-y)/47)**2)*28;R(x,O,31-a-1,20+y,a*2+2,2);R(x,y%9<1?'#6e3426':'#a4553a',31-a,20+y,a*2,1);R(x,'#cf7a52',31-a,20+y,a*.35,1);R(x,'#7a3a2a',31+a*.6,20+y,a*.4,1)}R(x,O,22,4,18,20);R(x,'#a4553a',23,5,16,18);R(x,'#cf7a52',23,5,4,18);R(x,O,20,2,22,5);R(x,'#c97a50',21,3,20,3);disc(x,O,31,53,13,13);disc(x,'#2a1512',31,54,11,11);R(x,O,2,64,58,4);return c};
  const stump=()=>{const[c,x]=mk(46,34);for(let i=0;i<8;i++){const a=i/8*TAU;disc(x,O,23+Math.cos(a)*15,24+Math.sin(a)*7,6,4);disc(x,PAL_[2],23+Math.cos(a)*15,23+Math.sin(a)*7,5,3)}R(x,O,7,9,32,17);R(x,PAL_[2],8,10,30,15);R(x,PAL_[3],8,10,8,15);disc(x,O,23,10,16,8);disc(x,'#c9a27a',23,10,15,7);disc(x,PAL_[4],23,10,11,5);disc(x,'#c9a27a',23,10,7,3);return c};
  const menhir=()=>{const[c,x]=mk(34,64);for(let y=0;y<64;y++){const a=12-Math.max(0,6-y)*1.4+Math.sin(y*.12)*1.2;R(x,O,17-a-1,y,a*2+2,1);R(x,'#7f8a9c',17-a,y,a*2,1);R(x,'#a9b2bf',17-a,y,5,1);R(x,'#5a6478',17+a-5,y,5,1)}for(let i=0;i<5;i++)R(x,'#d8dee6',10,14+i*8,8-i%2*3,2);return c};
  const stele=n=>{const[c,x]=mk(34,56);R(x,O,3,4,28,52);R(x,'#cfa055',4,5,26,50);R(x,'#f8e2a8',4,5,4,50);R(x,'#a87a42',26,5,4,50);R(x,O,8,1,18,5);R(x,'#e8c47a',9,2,16,4);SKY[n].forEach((v,i)=>{disc(x,'#7a5230',10+i*7,24,3,3);disc(x,v?'#fff6c2':'#a87a42',10+i*7,24,2,2)});for(let i=0;i<=n;i++)R(x,'#7a5230',11,34+i*4,12,2);return c};
  ART={kiln:kil(),stump:stump(),menhir:menhir(),stele:[0,1,2].map(stele)}}
const mask_=(x,y,wide)=>{R(g,O,x-5,y,wide?11:10,9);R(g,'#c9bfa6',x-4,y+1,wide?9:8,7);R(g,'#8a3a34',x-4,y+1,2,4);R(g,'#8a3a34',x+2,y+1,2,4);R(g,O,x-2,y+4,1,1);R(g,O,x+1,y+4,1,1)};
/* flat things on the ground */
function flat(){const see=(o,m=60)=>o.x>cam.x-m&&o.x<cam.x+VW+m&&o.y>cam.y-m&&o.y<cam.y+VH+m;
  for(const s of SLABS)if(see(s)){disc(g,'#17332c',s.x,s.y+2,27,18);disc(g,'#5d6a5e',s.x,s.y,26,17);disc(g,'#94a191',s.x,s.y-1,24,15);disc(g,'#b4beab',s.x-5,s.y-4,14,7);R(g,'#78867a',s.x-9,s.y+3,20,1);R(g,'#78867a',s.x+3,s.y-9,1,18)}
  for(const p of PLATES)if(see(p)){const v=on[p.i]||is('sky','ready','done')&&SKY[p.i/3|0][p.i%3];R(g,'#7a5230',p.x-15,p.y-12,30,25);R(g,v?'#ffe9a0':'#c49254',p.x-14,p.y-(v?10:12),28,v?21:22);R(g,v?'#fff8dc':'#dcae6c',p.x-14,p.y-(v?10:12),28,2);disc(g,'#a87842',p.x,p.y-1,7,7);disc(g,v?'#fff':'#8a5e34',p.x,p.y-1,5,5);if(v)lit(p.x,p.y-1,16,'#ffe9a0')}
  if(!found('stump')&&see(SECRETS.stump.at)&&(time*.7|0)%3===0)R(g,'#ffd98a',SECRETS.stump.at.x+4,SECRETS.stump.at.y-6,2,2);if(see(SECRETS.gleam.at)){const{x,y}=SECRETS.gleam.at;for(const[a,b]of[[0,0],[-2,-4],[2,-5],[0,-8],[4,-9],[-4,-8]])R(g,'#bfeee8',x+a,y+b,2,4);if((time*1.1|0)%4===0)R(g,'#fff',x+1,y-8,2,2)}}
function scene(list){if(!ART)paintArt();const see=(o,m=70)=>o.x>cam.x-m&&o.x<cam.x+VW+m&&o.y>cam.y-m&&o.y<cam.y+VH+m,put=(o,d,y=o.y)=>{if(see(o))list.push({y,d})},pic=(im,o)=>()=>{shadow(o.x,o.y,im.width*.4,4);g.drawImage(im,Math.round(o.x-im.width/2),Math.round(o.y-im.height+2))};
  for(const s of STUMPS)put(s,pic(ART.stump,s));for(const s of LEE)put(s,pic(ART.menhir,s));if(true)STELES.forEach((s,i)=>put(s,pic(ART.stele[i],s)));
  KILNS.forEach((k,i)=>put(k,()=>{pic(ART.kiln,k)();const hot=S.kilns.lit.includes(i)||S.kilns.s==='done',h=hot?1:pump?.k===k?.2+pump.n*.16:0;if(h){g.globalAlpha=h;const w=Math.sin(time*9)*1.5;disc(g,'#ff7a3a',k.x,k.y-11,9,8+w|0);disc(g,'#ffd45e',k.x,k.y-9,5,5);g.globalAlpha=1;if(hot&&Math.random()<.12)parts.push({x:k.x+rand(-5,5),y:k.y-66,vx:rand(-4,8),vy:-18,g:0,t:0,life:2,c:'#8f8a96',s:3})}}));
  LAMPS.forEach((o,i)=>put(o,()=>{const b=S.lights.home.length>i;shadow(o.x,o.y,6);R(g,O,o.x-2,o.y-30,5,31);R(g,PAL_[3],o.x-1,o.y-29,3,29);R(g,O,o.x-6,o.y-42,13,14);R(g,b?'#eaffff':'#33474a',o.x-4,o.y-40,9,10);if(b){lit(o.x,o.y-35,22,'#7fd8ff');lit(o.x,o.y-35,11,'#d8f8ff',.3)}}));
  if(!is('lights','none','done'))for(const w of WISPS)if(!S.lights.home.includes(w.i))put(w,()=>{const y=w.y-16+Math.sin(time*2.6+w.i)*3;lit(w.x,y,15,'#7fd8ff');disc(g,'#a8e6ff',w.x,y,5,5);disc(g,'#fff',w.x,y,3,3);R(g,O,w.x-2,y-1,1,2);R(g,O,w.x+2,y-1,1,2)});
  put(MASK,()=>{const{x,y}=MASK;shadow(x,y,14,3);for(const a of[-13,11]){R(g,O,x+a-1,y-30,5,31);R(g,PAL_[2],x+a,y-29,3,29)}R(g,O,x-15,y-32,31,5);R(g,PAL_[3],x-14,y-31,29,3);if(is('horns','active')&&!has('mask'))mask_(x,y-27)});
  put(CLOAK,()=>{const{x,y}=CLOAK;for(const a of[-19,17]){R(g,O,x+a-1,y-34,5,35);R(g,PAL_[2],x+a,y-33,3,33)}R(g,'#d8c08a',x-17,y-32,34,1);if(is('horns','active')&&!has('cloak')){const s=Math.round(Math.sin(time*2.4)*2);R(g,O,x-9,y-32,18,22);R(g,'#46543a',x-8+s*.4,y-31,16,20);R(g,'#66784e',x-8,y-31,4,20);for(let i=0;i<5;i++)R(g,'#7fa684',x-6+i*3+s*.3,y-24+i%2*6,2,4)}});
  put(V_HORN,()=>{const{x,y}=V_HORN;shadow(x,y,10,3);R(g,O,x-9,y-12,19,13);R(g,PAL_[2],x-8,y-11,17,11);R(g,PAL_[4],x-8,y-11,17,2);if(!has('wood')&&!is('horns','done')){for(let i=0;i<14;i++)R(g,O,x-8+i,y-17-Math.sin(i*.24)*5,2,4+i*.25);for(let i=0;i<13;i++)R(g,'#5a4038',x-7+i,y-16-Math.sin(i*.24)*5,1,2+i*.25)}});
  for(const n of FOLK)put(n,()=>{const a=P.x-n.x,b=P.y-n.y;n.dir=dialog?.npc===n||near(n,46)?Math.abs(a)>Math.abs(b)?a>0?'right':'left':b>0?'down':'up':'down';shadow(n.x,n.y,6);const im=n.sprite[n.dir][0],y=Math.round(n.y-im.height+2);g.drawImage(im,Math.round(n.x-im.width/2),y);if(n.dir!=='up'&&!is('horns','ready','done'))mask_(Math.round(n.x),y+4)});
  if(is('run','active'))FLAGS.forEach((o,i)=>put(o,()=>{const w=run&&run.i===i,q=w?Math.round(Math.sin(time*9)*2):0,gone=run&&run.i>i;g.globalAlpha=gone?.3:1;shadow(o.x,o.y,4,2);R(g,O,o.x-1,o.y-28,3,29);R(g,'#d8c08a',o.x,o.y-27,1,27);R(g,O,o.x+1,o.y-29+q*.4,14,10);R(g,w?'#ffd45e':'#e4574a',o.x+2,o.y-28+q*.4,12,8);g.globalAlpha=1;if(w)lit(o.x+6,o.y-22,18,'#ffd45e',.18)}));
  if(is('hats','active'))for(const h of HATS)if(!S.hats.got.includes(h.i))put(h,()=>{const y=h.y-h.h;shadow(h.x,h.y,7,2);const c=['#b5503c','#4f7a9a','#8a7a3a'][h.i];disc(g,O,h.x,y-2,9,4);disc(g,c,h.x,y-3,8,3);R(g,O,h.x-5,y-10,10,8);R(g,c,h.x-4,y-9,8,6);R(g,'#f6e3b4',h.x-4,y-5,8,1)});
  if(is('fish','active')&&F.outdoors()){const D=dock();put(D,()=>{const b=rod&&rod.t>rod.bite,n=rod&&!b&&Math.abs(rod.t-rod.nib)<.18;for(let i=0;i<22;i++)R(g,O,mix(D.x+6,D.fx,i/30)-1,mix(D.y,D.fy,i/30)-i*1.1,2,2);if(rod){const y=D.fy+(b?5:n?2:Math.sin(time*3)*1);R(g,'#fff',D.fx,D.fy-22,1,22);if(!b){disc(g,O,D.fx,y,4,4);disc(g,'#e4574a',D.fx,y-1,3,2);R(g,'#fff',D.fx-2,y+1,5,1)}else{g.globalAlpha=.8;disc(g,'#a9cdbc',D.fx,D.fy+2,7+Math.sin(time*20)*2|0,3);g.globalAlpha=1;ctext('!',D.fx,D.fy-34,'#ffd45e',O,2)}}},D.y+1)}
  if(jug)list.push({y:P.y+.1,d(){const x=Math.round(P.x),y=Math.round(P.y)-27;disc(g,O,x,y,8,9);disc(g,'#c97a50',x,y,7,8);disc(g,'#e8a878',x-2,y-2,3,4);R(g,O,x-5,y-12,10,5);R(g,'#c97a50',x-4,y-11,8,3);for(let i=0;i<jug.n;i++)for(let k=0;k<6;k++)R(g,O,x-3+i*5+(k%2),y-5+k*2,1,2)}});
  if(inVillage()&&dressed())list.push({y:P.y+.1,d(){if(P.dir!=='up')mask_(Math.round(P.x),Math.round(P.y)-21)}});
  for(const n of F.people){const m=mark(n.name);if(m)put(n,()=>ctext(m,n.x,n.y-41+Math.round(Math.sin(time*4)),m==='?'?'#a5e27a':'#ffd45e',O,2),n.y+.1)}
  for(const e of f2.state.enemies)if(e.boss2==='kiln'&&e.glow>0&&!e.dead)list.push({y:e.y+1,d:()=>lit(e.x,e.y-34,30,'#ff9a3a',.3)});else if(e.boss2==='colossus'&&!e.dead&&e.tired<=0)list.push({y:e.y+1,d:()=>lit(e.x,e.y-74,18,'#ffe9a0',.22)})}
/* the bellows: a bar above the kiln */
function draw(){if(!pump||dialog||menu)return;const x=Math.round(pump.k.x)-34,y=Math.round(pump.k.y)-92,[a,b]=band();R(g,O,x-2,y-2,72,12);R(g,'#4a3428',x,y,68,8);R(g,'#ffd45e',x+a*68,y,(b-a)*68,8);R(g,'#fff6c2',x+a*68,y,(b-a)*68,2);R(g,O,x+needle()*66-1,y-3,4,14);R(g,'#fff',x+needle()*66,y-2,2,12);for(let i=0;i<PUMPS;i++){R(g,O,x+14+i*8,y+13,7,6);R(g,i<pump.n?'#ff7a3a':'#6e5a4a',x+15+i*8,y+14,5,4)}}

/* solid things and everything that decoration must stay away from. floor6.js asks while it builds the land */
const used=[...STUMPS,...SLABS,...LEE,...STELES,...KILNS,...LAMPS,...WISPS,MASK,CLOAK,WORD,RING,V_HORN,...FOLK,...FLAGS,...KNOTS,...HATS,...PLATES,...Object.values(SECRETS).map(s=>s.at),...IDS.flatMap(id=>[0,1,2,3,4,5,6,7,8].map(i=>({x:LAIRS[id].x+(i%3-1)*62,y:LAIRS[id].y+((i/3|0)-1)*56})))];
function solids(solid){for(const s of STUMPS)solid(s.x-19,s.y-16,38,16);for(const s of LEE)solid(s.x-13,s.y-9,26,10);for(const s of STELES)solid(s.x-13,s.y-9,26,9);for(const k of KILNS)solid(k.x-26,k.y-16,52,16);for(const l of LAMPS)solid(l.x-3,l.y-5,6,5);solid(MASK.x-14,MASK.y-5,28,5);solid(CLOAK.x-20,CLOAK.y-5,6,5);solid(CLOAK.x+15,CLOAK.y-5,6,5);solid(V_HORN.x-9,V_HORN.y-8,18,8)}

const STATES=['none','active','ready','done'];
function load(d){S=blank();S.fields=words(d?.fields,id=>LAND.includes(id));S.met=words(d?.met,id=>IDS.includes(id));S.secrets=words(d?.secrets,id=>Object.hasOwn(SECRETS,id));for(const j of JOBS){const q=d?.[j.id];if(STATES.includes(q?.s))S[j.id].s=q.s}
  const nums=(q,k,n)=>{S[q][k]=words(d?.[q]?.[k],v=>Number.isInteger(v)&&v>=0&&v<n)};nums('lights','home',3);nums('kilns','lit',3);nums('sky','read',3);nums('hats','got',3);S.horns.got=words(d?.horns?.got,v=>['mask','cloak','word','wood','stone'].includes(v));for(const q of['fish','cups'])S[q].n=clamp(d?.[q]?.n|0,0,3);
  cut.clear();grow=0;pump=rod=run=jug=game=null;on=Array(9).fill(0);due=0;talked=false;for(const w of WISPS){w.on=false;w.x=w.hx;w.y=w.hy}for(const h of HATS){h.x=h.hx;h.y=h.hy}}
return{bosses,things,spot,talk,scene,flat,draw,quests,safe,solids,used,mark,load,save:()=>JSON.parse(JSON.stringify(S)),reset:()=>load(null),beaten,freed:id=>beaten(id)&&['ready','done'].includes(S[TASK[id]].s),get state(){return S},
  lairs:LAIRS,ids:IDS,knots:KNOTS,wisps:WISPS,lamps:LAMPS,kilns:KILNS,steles:STELES,plates:PLATES,sky:SKY,flags:FLAGS,hats:HATS,dock,secrets:SECRETS,mask:MASK,cloak:CLOAK,word:WORD,ringAt:RING,vin:V_IN,vout:V_OUT,horn:V_HORN,folk:FOLK,inVillage,jobs:JOBS,press,limit:LIMIT,grow:GROW,get carrying(){return jug},get running(){return run},get pumping(){return pump&&{...pump,v:needle(),band:band()}},get fishing(){return rod},get shuffle(){return game}};
})();
