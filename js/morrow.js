"use strict";
/* morrow.js: the secrets of Floor 5, and what changes in the town once Old Bastion has fallen. Load AFTER dusk.js, BEFORE camera.js.
   Five secrets, no quest, no arrow, no mark on the map. None of them may hint at the two hidden ways of the floor.
   window: a lit window that goes dark when you look at it | fountain: hit it until it runs again | leaves: roll through every heap in the Old Wellyard | tree: the last living tree is thirsty | glass: look through it
   floor5.js calls spot, scene, flat and lights. */
window.Morrow=(function(){
const f2=window.floor2,F=Floor5,O='#2b1a22',near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r,S=()=>F.state,say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};
const HEAPS=[[9,28.2],[11.6,27.6],[11.4,31],[8.8,32.8],[6.2,29.8]].map(p=>({...F.at(...p),blown:false})),FOUNT=F.at(39.5,49),WINDOW=F.at(56.5,26),YARD_=F.at(9,30);
const SECRETS={window:{at:{x:WINDOW.x,y:WINDOW.y+4},marks:400,items:{gpotion:2},xp:350},fountain:{at:FOUNT,items:{moonbloom:3,hushsilver:3},xp:350},leaves:{at:YARD_,marks:500,items:{lampsilk:3},xp:350},
  tree:{at:F.tree,items:{elderbark:5,moonbloom:4},point:true,xp:350},glass:{at:F.glass,marks:200,items:{gpotion:1,mistpelt:3},xp:350}};
const IDS=Object.keys(SECRETS),found=id=>S().secrets.includes(id);
function find(id){if(found(id))return;const s=SECRETS[id],at=s.at;S().secrets.push(id);if(s.marks){coins+=s.marks;num(P.x,P.y-42,'+'+s.marks+' MARKS','#ffd45e')}
  Object.entries(s.items||{}).forEach(([k,n],i)=>{inv[k]=(inv[k]||0)+n;num(P.x,P.y+8+i*9,'+'+n+' '+ITEMS[k].name,'#fff3d6')});if(s.point){f2.save().points++;num(P.x,P.y-52,'+1 TRAINING POINT','#fff3d6')}
  sparks(at.x,at.y-10,34,['#ffd45e','#fff','#b9c4ff'],110);sfx.up();gain(s.xp);say('SECRET FOUND '+S().secrets.length+'/'+IDS.length);save()}
const tell=(l,end)=>{P.state='idle';Scenes.play(l.map(s=>typeof s==='string'?{say:[null,s]}:s),end)};

/* the fountain is stone: it stands where it stood, but it can be hit */
function pump(){return{f2:true,f3:true,prop:'wall',morrow:true,x:FOUNT.x,y:FOUNT.y-6,hx:FOUNT.x,hy:FOUNT.y-6,r:24,hp:90,max:90,inv:0,flash:0,kx:0,ky:0,dead:false,rt:0,state:'idle',aggro:false,
  broke(){shake=6;beep(80,.6,'square',.07,40);f2.state.enemies=f2.state.enemies.filter(e=>!e.morrow);boars=f2.state.enemies;P.hp=P.max;find('fountain');tell(['Something in the pipe gives way. The water comes up black, then brown, and then so clear that the lamps stand on their heads in it.'])},
  draw(e){if(e.flash>0){beep(260,.05,'square',.02,-60);for(let i=0;i<3;i++)parts.push({x:FOUNT.x+rand(-20,20),y:FOUNT.y-rand(4,40),vx:rand(-20,20),vy:-20,g:120,t:0,life:.4,c:i?'#8b8a9e':'#6fb8d8',s:2})}}}}
let shy=0,stood=0,open_=0;
function secrets(dt){
  if(!found('fountain')&&near(FOUNT,420)&&!f2.state.enemies.some(e=>e.morrow))f2.state.enemies.push(pump());
  if(!found('leaves')&&near(YARD_,120)){for(const h of HEAPS)if(!h.blown&&P.state==='dodge'&&near(h,15)){h.blown=true;beep(500,.16,'triangle',.03,-260);for(let i=0;i<22;i++)parts.push({x:h.x+rand(-9,9),y:h.y-rand(0,8),vx:rand(-60,60)+P.dx*50,vy:rand(-70,-10)+P.dy*30,g:60,t:0,life:rand(.6,1.2),c:['#a8643a','#c98a3e','#7a4a38'][i%3],s:2})}
    if(HEAPS.every(h=>h.blown)){find('leaves');tell(['Under the last heap lies a rake, and tied to the rake a purse with a label: FOR WHOEVER DOES IT NEXT.','You did not exactly rake. But nobody has complained.'])}}
  else if(!near(YARD_,200))for(const h of HEAPS)h.blown=false;
  if(!found('window')){const by=near(WINDOW,96),look=by&&P.dir==='up';if(look&&shy<=0&&near(WINDOW,96))beep(340,.05,'square',.02,-90);shy=look?1.6:Math.max(0,shy-dt);stood=near(WINDOW,44)&&shy<=0?stood+dt:0;if(stood>3.2){stood=0;find('window');tell(['Behind your back a window opens, just a hand wide. Something is set down on the sill.','When you turn round, the curtain is still moving.'])}}}
const PEOPLE=F.people.map((n,i)=>({...n,...F.at(i?43.6:35.4,51.6)})),people=()=>S().boss?PEOPLE:[];
function spot(){if(!F.outdoors())return null;
  const n=people().find(n=>near(n,28));if(n)return{o:n,dy:42,s:'TALK',fn:()=>F.talk(n)};
  if(!found('tree')&&near(F.tree,26))return inv.potion>0?{o:F.tree,dy:70,s:'POUR A POTION ON THE ROOTS',fn(){inv.potion--;find('tree');tell([{wait:.3},'The ground drinks it faster than you can pour.',{wait:.4},'Then, in a wood that has been dead for longer than the town is old, something opens. And another. And another.'])}}:{o:F.tree,dy:70,note:'THE ROOTS ARE BONE DRY',fn(){}};
  if(near(F.glass,22))return{o:F.glass,dy:36,s:'LOOK THROUGH IT',fn(){const old=found('glass'),h=[P.x,P.y-8],a=F.at(39.5,46),b=F.at(56.5,29);tell([{wait:.2},{pan:[a.x,a.y],t:2.2},old?'Roofs, and lamps, and roofs.':'Roofs upon roofs, and between them the lamps, like something spilled.',{pan:[b.x,b.y],t:1.6},old?'They are still there. You wave. They wave.':'In a window of the East Row stands somebody with a telescope. It is pointed at you. After a while, they wave.',{pan:h,t:1.8}],()=>find('glass'))}};
  return null}

/* ---------- after Old Bastion ---------- */
function welcome(){const s=S();if(!s.boss||s.seen.includes('morrow')||!near(FOUNT,150))return;s.seen.push('morrow');save();P.state='idle';const h=[P.x,P.y-8];
  Scenes.play([{wait:.2},{pan:[FOUNT.x,FOUNT.y-60],t:1},{say:[null,'There is a bell in the church again. Not the great one. A small one, freshly cast, and hung a little crooked.']},{run(){beep(392,2,'sine',.09,-4);beep(788,1.2,'triangle',.04,-6);open_=1}},{wait:.7},{say:[PEOPLE[0],'All the doors are open! There is still nobody behind them, but they are OPEN. And there is soup!']},{say:[PEOPLE[1],'I cast that bell. It is not my best. Nobody has said so, which is how I know they are polite.']},{pan:h,t:.9}])}
let DOORS=null;const doors=()=>DOORS||(DOORS=F.doors().filter((_,i)=>i%5<3)),see=(o,m)=>o.x>cam.x-m&&o.x<cam.x+VW+m&&o.y>cam.y-m&&o.y<cam.y+VH+m;
/* light on the street in front of open doors */
function flat(){if(!S().boss)return;for(const d of doors())if(see(d,30)){const x=Math.round(d.x),y=Math.round(d.y);for(let i=0;i<5;i++){g.globalAlpha=.3-i*.055;R(g,'#ffd483',x-5-i*2,y+i*4,10+i*4,4)}g.globalAlpha=1}}
/* a line between two lamp posts with lanterns or flags on it */
function wire(a,b,h,lamps){const w=b.x-a.x,sag=Math.min(13,w/15);for(let i=0;i<=w;i+=3){const y=Math.round(a.y+(b.y-a.y)*i/w-h+Math.sin(i/w*Math.PI)*sag),x=Math.round(a.x+i);R(g,O,x,y,3,1);
  if(lamps?i%27===12:i%12===6){if(lamps){R(g,O,x-3,y+1,7,8);R(g,(i/27|0)%2?'#ff9b5a':'#ffd98a',x-2,y+2,5,6);R(g,'#fff6d8',x-1,y+3,2,3)}else{const c=['#8c5fc0','#ffd45e','#4f86d8','#e4574a','#e9e2d6'][(i/12|0)%5];for(let q=0;q<6;q++)R(g,c,x-2+q*.5,y+1+q+Math.round(Math.sin(time*3+i)*.6),6-q,1)}}}}
const WIRES=[[[31,43],[48.4,43],1],[[31,53.6],[48.4,53.6],0],[[9.6,86.6],[24,87],1],[[9.4,96],[23.8,96],0]].map(([a,b,l])=>[F.at(...a),F.at(...b),l]);
/* tables with something hot on them, all round the square. Nobody sits there while you look */
const FEAST=[[33,46.6],[33.4,51.4],[46.4,51.6],[46.6,46.8]].map(p=>F.at(...p));
function feast(o,k){const x=Math.round(o.x),y=Math.round(o.y);shadow(x,y,17,4);R(g,O,x-17,y-13,34,14);R(g,'#74544a',x-16,y-12,32,7);R(g,k%2?'#d9d2c4':'#8f3a44',x-9,y-12,18,7);R(g,'#957060',x-16,y-12,32,1);for(const a of[-14,10])R(g,'#523a37',x+a,y-5,4,5);for(const a of[-11,0,11]){disc(g,O,x+a,y-13,4,2);disc(g,'#e9e2d6',x+a,y-14,3,2);disc(g,['#c9803e','#7a9a5a','#c98a4a'][(k+a+11)%3|0],x+a,y-14,2,1);if((time*8+a*3+k*5)%9<5){g.globalAlpha=.4;R(g,'#fff',x+a+Math.sin(time*3+a)*1.5,y-19-(time*7+a+k*3)%8,1,3);g.globalAlpha=1}}}
function scene(list){if(!F.outdoors())return;const s=S();
  if(!found('window')&&see(WINDOW,40)||found('window')&&see(WINDOW,40))list.push({y:WINDOW.y-14,d(){const x=Math.round(WINDOW.x)-7,y=Math.round(WINDOW.y)-31,on=shy<=0;R(g,O,x-1,y-1,16,16);R(g,on?'#e89a45':'#232438',x,y,14,14);if(on){R(g,'#ffd483',x+1,y+1,12,12);R(g,'#8f3a44',x+1,y+1,3,12);R(g,'#8f3a44',x+10,y+1,3,12);if(found('window')&&(time*.4|0)%3){R(g,'#5a3b3c',x+5,y+5,4,4);R(g,'#5a3b3c',x+4,y+9,6,4)}}else{R(g,'#343650',x+1,y+1,6,12);R(g,'#2c2e48',x+8,y+1,5,12)}R(g,O,x+7,y,1,14);R(g,'#aeacb9',x-2,y+15,18,2);if(found('window')){R(g,'#5a8f66',x,y+11,14,4);for(let i=0;i<4;i++)R(g,i%2?'#f2a6b8':'#ffd45e',x+1+i*4,y+10+i%2,2,2)}}});
  if(found('fountain')&&see(FOUNT,60))list.push({y:FOUNT.y+.2,d(){const x=Math.round(FOUNT.x),y=Math.round(FOUNT.y)-57,T_=time*26;g.globalAlpha=.9;disc(g,'#3f7fb0',x,y+42,25,6);disc(g,'#6fb8d8',x,y+42,20,4);disc(g,'#6fb8d8',x,y+12,10,2);for(let i=0;i<9;i++){const a=-13+i*3.25,k=(T_+i*7)%26;R(g,'#a9dcee',x+a,y+14,1,26);R(g,'#fff',x+a,y+14+k,1,4)}for(let i=0;i<5;i++)R(g,'#fff',x+(i-2)*1.5,y-3-Math.abs(Math.sin(time*7+i))*4,1,6);for(let i=0;i<4;i++){const q=(time*.8+i*.25)%1;g.globalAlpha=.6*(1-q);R(g,'#eaf8ff',x-6-q*16,y+42+(i%2?2:-2),3,1);R(g,'#eaf8ff',x+4+q*16,y+42+(i%2?-1:1),3,1)}g.globalAlpha=1}});
  if(!found('leaves')||!S().boss){for(const h of HEAPS)if(!found('leaves')&&!h.blown&&see(h,20))list.push({y:h.y,d(){const x=Math.round(h.x),y=Math.round(h.y);disc(g,O,x,y-3,10,5);disc(g,'#7a4a38',x,y-3,9,4);for(let i=0;i<16;i++)R(g,['#a8643a','#c98a3e','#8f5236','#d9a85a'][i%4],x-8+(i*7)%16,y-6+(i*5)%6,3,2)}})}
  if(found('tree')&&see(F.tree,60))list.push({y:F.tree.y+.2,d(){for(let i=0;i<34;i++){const a=i*2.4,r=Math.sqrt(i/34)*22,x=F.tree.x+Math.cos(a)*r,y=F.tree.y-43+Math.sin(a)*r*.7;R(g,i%3?'#f2a6b8':'#fff0f4',x-1,y-1,3,2)}if(Math.random()<.08)parts.push({x:F.tree.x+rand(-18,18),y:F.tree.y-rand(30,50),vx:rand(-12,4),vy:9,g:3,t:0,life:2.6,c:'#f2a6b8',s:2})}});
  if(see(F.glass,40))list.push({y:F.glass.y,d(){const x=Math.round(F.glass.x),y=Math.round(F.glass.y);shadow(x,y,8,3);for(const a of[-6,0,6])for(let i=0;i<15;i++)R(g,i?a?'#523a37':'#74544a':O,x+a*(1-i/15)-1,y-i,2,1);for(let i=-9;i<=9;i++){R(g,O,x+i-1,y-19+i*.35-3,3,i<-3?8:6)}for(let i=-9;i<=9;i++)R(g,i<-7?'#7fe3f0':i===-3||i===4?'#ffe08a':'#c98a2a',x+i,y-19+i*.35-2,1,i<-3?6:4)}});
  if(!s.boss)return;
  for(const n of PEOPLE)if(see(n,40))list.push({y:n.y,d(){if(dialog?.npc!==n)n.dir=near(n,46)?face(Math.atan2(P.y-n.y,P.x-n.x)):'down';shadow(n.x,n.y,6);const im=n.sprite[n.dir][0];g.drawImage(im,Math.round(n.x-im.width/2),Math.round(n.y-im.height+2))}});
  FEAST.forEach((o,k)=>{if(see(o,40))list.push({y:o.y,d:()=>feast(o,k)})});
  for(const[a,b,l]of WIRES)if(see({x:(a.x+b.x)/2,y:a.y},170))list.push({y:Math.max(a.y,b.y)+.2,d:()=>wire(a,b,40,l)});
  for(const d of doors())if(see(d,30))list.push({y:d.y-12,d(){const x=Math.round(d.x),y=Math.round(d.y);R(g,'#ffd483',x-1,y-15,5,14);R(g,'#fff2c4',x+1,y-14,2,12)}});
  /* the new bell, in the tower that stood empty */
  const c=F.at(39.5,41);if(see(c,230))list.push({y:c.y+.1,d(){const x=Math.round(c.x)-114+201,y=Math.round(c.y)-183+74,q=Math.sin(time*2.2)*open_*2;R(g,O,x-1,y,3,3);for(let i=0;i<10;i++){const w=i<2?2:i<8?3+(i>5?1:0):5;R(g,i>8?'#7a4f2a':'#c98a2a',x-w+q*i/10,y+3+i,w*2+1,1);R(g,'#ffe08a',x-w+1+q*i/10,y+3+i,2,1)}}})}
const lights=()=>{const l=[];if(!F.outdoors())return l;if(shy<=0)l.push([WINDOW.x,WINDOW.y-20,44]);if(found('fountain'))l.push([FOUNT.x,FOUNT.y-24,74]);if(found('tree'))l.push([F.tree.x,F.tree.y-34,70]);else l.push([F.tree.x,F.tree.y-20,34]);if(S().boss){for(const[a,b,on]of WIRES)if(on)for(const k of[.25,.5,.75])l.push([a.x+(b.x-a.x)*k,a.y-22,58]);for(const o of FEAST)l.push([o.x,o.y-10,40])}return l};

const base={update};
update=function(dt){base.update(dt);if(!F.outdoors()||dialog||menu||P.dead||f2.state.fade||hitstop>0||Scenes.active)return;open_=Math.max(0,open_-dt*.12);secrets(dt);if(!Scenes.active)welcome()};
return{ids:IDS,secrets:SECRETS,find,spot,scene,flat,heaps:HEAPS,window:WINDOW,fount:FOUNT,feast:FEAST,people,get lights(){return lights()}};
})();
