"use strict";
/* hearth.js: the village notices what you do, and the inn has a stove. Load AFTER depths.js and BEFORE camera.js.
   VILLAGE: people talk about what you have finished, the village itself changes, and it celebrates once when the Sovereign falls.
   COOKING: meals are carried in the bag. Eating one gives a boost for a few minutes. One meal at a time. */
window.Hearth=(function(){
const f2=window.floor2,O='#2b1a22',f=()=>f2.save(),tx=t=>f2.size.x0+t*T;
const blank=()=>({party:false,meal:null,left:0});
let S=blank();
const outside=()=>f2.state.on&&P.x>-4500;

/* ---------- cooking ---------- */
/* TUNING: cost, seconds, and one boost each. def is armor, regen is HP per second */
const MEALS={
  stew:{name:"HUNTER'S STEW",cost:{meat:2,thornleaf:2},time:240,atk:.12,fx:'ATTACK +12%'},
  pie:{name:'MUSHROOM PIE',cost:{meat:1,glowcap:4},time:240,def:5,fx:'DEFENSE +5'},
  soup:{name:'MOONBLOOM SOUP',cost:{moonbloom:2,glowcap:2},time:240,regen:1.5,fx:'HEALS 1.5 HP A SECOND'},
  skewer:{name:'TRAIL SKEWERS',cost:{meat:1,thornleaf:3},time:240,spd:.1,fx:'MOVE SPEED +10%'},
  roast:{name:'HEARTY ROAST',cost:{meat:3,glowcap:1},time:240,hp:40,fx:'MAX HP +40'}};
Object.assign(ITEMS,{meat:{name:'WILD MEAT',desc:'FROM BOARS AND THORN WOLVES. COOK IT AT AN INN OR A CAMP FIRE.'}});
for(const[k,m]of Object.entries(MEALS))ITEMS[k]={name:m.name,desc:m.fx+' FOR '+m.time/60+' MINUTES. ONE MEAL AT A TIME.'};
const isMeal=id=>Object.hasOwn(MEALS,id),bonus=k=>S.meal?MEALS[S.meal][k]||0:0;
let healed=0;
function eat(id){if(!inv[id]||P.dead)return'';const old=S.meal;inv[id]--;S.meal=id;S.left=MEALS[id].time;healed=0;beep(420,.2,'sine',.06,200);save();return MEALS[id].fx+(old&&old!==id?'. '+MEALS[old].name+' WORE OFF':'')}
const has=id=>Object.entries(MEALS[id].cost).every(([k,n])=>(inv[k]||0)>=n);
function cook(id){if(!has(id)){note='NOT ENOUGH INGREDIENTS';beep(140,.1,'square',.04);return}
  for(const[k,n]of Object.entries(MEALS[id].cost))inv[k]-=n;inv[id]=(inv[id]||0)+1;note=MEALS[id].name+' IS IN YOUR BAG';beep(660,.2,'triangle',.05,200);save()}
function kitchen(){buttons=[];const[x,y]=frameMenu(window.Floor3?.inside()||window.Floor4?.inside()||window.Floor5?.inside()||window.Floor6?.inside()?'THE CAMP FIRE':'THE STOVE',300,184);
  Object.entries(MEALS).forEach(([id,m],i)=>{const ry=y+27+i*28;R(g,'#e3c48a',x+10,ry,280,27);R(g,'#d9bd85',x+12,ry+1,25,25);icon(id,x+24,ry+14);text(m.name+(inv[id]?'  X'+inv[id]:''),x+43,ry+2,'#2f7f86',null);text(m.fx,x+43,ry+11,'#4f8038',null);
    text(Object.entries(m.cost).map(([k,n])=>ITEMS[k].name+' '+(inv[k]||0)+'/'+n).join(', '),x+43,ry+20,'#5a3526',null);button(x+234,ry+7,50,14,'COOK',()=>cook(id),has(id))});
  ctext(note||'MEALS LAST 4 MINUTES. EAT THEM FROM YOUR BAG',VW/2,y+171,'#b5503c',null)}
const INN=f2.rooms.find(r=>r.id==='inn'),STOVE={x:INN.x0+123,y:54};
const atStove=()=>f2.state.on&&Math.hypot(P.x-STOVE.x,P.y-STOVE.y)<20;
function draw(r){if(r===INN&&!dialog&&atStove())prompt_('['+K('interact')+'] COOK',STOVE.x,STOVE.y-44)}
function mealIcon(type,x,y){
  if(type==='meat'){disc(g,O,x-1,y,7,5);disc(g,'#b5503c',x-1,y,6,4);disc(g,'#e08a72',x-2,y-1,3,2);R(g,O,x+4,y+1,6,4);R(g,'#f6efe0',x+4,y+2,5,2);return true}
  if(type==='stew'||type==='soup'){disc(g,O,x,y+2,8,6);disc(g,'#a35a45',x,y+2,7,5);disc(g,O,x,y-1,8,3);disc(g,type==='stew'?'#c9703a':'#cfdcff',x,y-1,7,2);R(g,type==='stew'?'#8cc152':'#6fd6c8',x-3,y-2,2,2);R(g,type==='stew'?'#7c4f34':'#fff',x+2,y-1,2,1);return true}
  if(type==='roast'){disc(g,O,x-2,y+1,8,6);disc(g,'#8c4a2c',x-2,y+1,7,5);disc(g,'#c9783f',x-3,y,5,3);R(g,'#f0b878',x-5,y-2,3,1);R(g,O,x+4,y-6,6,6);R(g,'#f6efe0',x+5,y-5,4,4);R(g,O,x+7,y-3,1,1);R(g,'#8cc152',x-6,y+5,3,1);R(g,'#8cc152',x+1,y+5,3,1);return true}
  if(type==='pie'){disc(g,O,x,y+1,8,6);disc(g,'#dca05a',x,y+1,7,5);disc(g,'#f0c98a',x,y,5,3);R(g,'#8c5a32',x-3,y,2,1);R(g,'#8c5a32',x+2,y,2,1);R(g,'#8c5a32',x,y-2,1,2);return true}
  if(type==='skewer'){for(let i=0;i<15;i++)R(g,'#c9a27a',x-7+i,y+7-i,1,1);for(const[a,b,c]of[[-4,3,'#b5503c'],[0,-1,'#8cc152'],[4,-5,'#b5503c']]){R(g,O,x+a-3,y+b-3,7,7);R(g,c,x+a-2,y+b-2,5,5);R(g,'#ffd0b0',x+a-2,y+b-2,2,1)}return true}
  return false}

/* ---------- what people say. Every line that is true joins the list; each talk moves on to the next ---------- */
const done=id=>f().quests[id]?.s==='done',side=id=>Side.state[id].s==='done',seals=()=>f().elites.length,win=()=>f().floor2BossDefeated;
const LINES={
  Tilda:[[()=>window.Floor3?.known&&S.party,'Garrick and Hessa went up the stairs after you. Lantern Camp has a forge and a stall now!'],[win,'The thorns fell off the well overnight. All of them, just like that!'],[()=>side('flame'),'Nim put moonbloom by the door. The whole lane smells of it.'],[()=>f().fieldBoss&&!win(),'They say the antlered one is dead. I slept through the night, for once.'],[()=>seals()>0&&!win(),'Something lit up last night, far off between the trees. Was that you?']],
  Garrick:[[win,'Brannoc wants to name a sword after you. Say no. He is terrible at names.'],[()=>Equip.has(Equip.tier(3))>0,'That weapon came out of our forge, or near enough. Wear it well.'],[()=>done('wood'),'Oren will not stop talking about his new gate posts.'],[()=>seals()===3&&!win(),'All three seals. So it is really going to happen, then.']],
  Hessa:[[win,'Climbers buy from me and I say, the hero shops here too. Is that all right?'],[()=>done('elder'),'With fewer wolves on the road, I finally have fresh stock.'],[()=>Side.state.trail.s==='done','Lira found her satchel, I hear. She has been smiling. It is unsettling.'],[()=>f().chests.length>=6&&!win(),'You come back with fuller pockets every day.']],
  'Old Perrin':[[win,'I was a boy when they locked that door. I never thought I would see it stand open.'],[()=>f().fieldBoss&&!win(),'Gravehorn, gone. The Depths are next. Go slowly down there, and watch the floor.'],[()=>side('ruin'),'You opened the sealed ruin with your head? My father only ever kicked it.'],[()=>Wilds.state.secrets.length>0,'You look in odd corners. Good. The best things here were never on a map.']],
  Wynn:[[win,'I went past the fence today! Only ten steps. But I did it!'],[()=>done('wood'),'The new gate posts do not wobble. I checked them all.'],[()=>f().elites.includes('thornfang')&&!win(),'Is it true Thornfang was as big as a cart?']],
  'Oren the Woodwright':[[win,'No more thorns to clear, so I am building benches. Sit on one.'],[()=>true,'See the gate posts? Your ironbark. They will outlast us both.']],
  'Scout Lira':[[()=>window.Floor3?.known&&window.Returns&&!Returns.done('gloamtail'),'A fox with blue fire for tails. It came down after you opened the way up. I am not going near it.'],[win,'I walked the whole trail this morning, end to end. Nothing tried to eat me.'],[()=>true,'Your eyes are better than mine these days. Keep them open.']],
  'Marta the Innkeeper':[[win,'For the one who cleared the floor? The bed is yours. So is the stove.'],[()=>f().fieldBoss,'Eat something before you go down there. My stove is free to use.']]};
const turn={};
function line(n){const list=(LINES[n.name]||[]).filter(([ok])=>ok()).map(l=>l[1]);if(!list.length)return null;if(n.line&&!win())list.push(n.line);const i=turn[n.name]=((turn[n.name]??-1)+1)%list.length;return list[i]}

/* ---------- the celebration ---------- */
const PLAZA={x:tx(65),y:97*T},WELL=f2.well;
let cheer=0;
function party(){
  S.party=true;save();cheer=75;
  const spots=[[61.5,94.5],[63.5,96],[67.5,96],[69.5,94.5],[65.5,93.5]];f2.people.forEach((n,i)=>Object.assign(n,{x:tx(spots[i][0]),y:spots[i][1]*T,goal:null,wait:9,walking:false,dir:'down'}));
  const by=n=>f2.people.find(p=>p.name===n),home=[P.x,P.y-8];P.state='idle';
  Scenes.play([{wait:.3},{pan:[PLAZA.x,PLAZA.y-20],t:1.6},{run(){sfx.up();pop()}},{wait:.8},{say:[by('Wynn'),'They are back! They are really back!']},{say:[by('Old Perrin'),'The door is open and the thorns are dying. I had stopped hoping for that.']},{run(){pop();sfx.up()}},
    {say:[by('Hessa'),'Lanterns up, everyone! Tonight nobody works, and nobody pays!']},{pan:home,t:1.2}],
    ()=>{inv.stew=(inv.stew||0)+2;inv.pie=(inv.pie||0)+1;num(P.x,P.y+8,'+2 '+MEALS.stew.name,'#fff3d6');num(P.x,P.y+16,'+1 '+MEALS.pie.name,'#fff3d6');save()})}
const CONFETTI=['#e4574a','#ffd45e','#8cc152','#6fd6e8','#f2a7b8'];
function pop(){for(let i=0;i<46;i++)parts.push({x:PLAZA.x+rand(-110,110),y:PLAZA.y-rand(50,110),vx:rand(-14,14),vy:rand(5,30),g:9,t:0,life:rand(1.4,2.6),c:CONFETTI[i%5],s:2})}

/* ---------- how the village changes ---------- */
const LAMPS=[[[58,89],[72,89]],[[58,102],[72,102]]],DOOR=f2.rooms.find(r=>r.id==='apoth').door;
function scene(list,seen){
  if(!outside()||!seen(PLAZA.x,PLAZA.y,560))return;
  if(done('wood'))for(const y of[f2.town.y0,f2.town.y1])for(const x of[62.2,68.2]){const a=tx(x),b=y*T;list.push({y:b+1,d(){shadow(a,b,7,3);R(g,O,a-5,b-32,11,33);R(g,'#5a4038',a-4,b-31,9,31);R(g,'#8a6a52',a-4,b-31,3,31);R(g,'#c9a24a',a-4,b-26,9,2);R(g,O,a-6,b-36,13,5);R(g,'#7c5a48',a-5,b-35,11,3);g.globalAlpha=.22;disc(g,'#ffd45e',a,b-20,9,9);g.globalAlpha=1;R(g,O,a-3,b-23,7,8);R(g,'#ffd45e',a-2,b-22,5,6)}})}
  if(done('herb')||side('flame'))for(const s of[-34,34]){const a=DOOR.x+s,b=DOOR.y+8;list.push({y:b,d(){R(g,O,a-9,b-7,19,8);R(g,'#8c5a32',a-8,b-6,17,6);R(g,'#b67c52',a-8,b-6,17,1);if(side('flame')){icon('moonbloom',a-4,b-11);icon('moonbloom',a+5,b-10)}else{icon('glowcap',a-4,b-11);icon('glowcap',a+5,b-10)}}})}
  if(win())for(const[[x0,y0],[x1]]of LAMPS)list.push({y:y0*T+2,d(){const a=tx(x0),w=(x1-x0)*T,b=y0*T-24;
    for(let i=0;i<=w;i+=4){const k=i/w,y=b+Math.sin(k*Math.PI)*13;R(g,O,a+i,y,4,1);if(i%12===4){const c=CONFETTI[(i/12|0)%5];for(let j=0;j<4;j++)R(g,c,a+i-2+j*.5,y+1+j,6-j*1.5|0,1)}
      if(i%48===24){g.globalAlpha=.2+.06*Math.sin(time*3+i);disc(g,'#ffb45e',a+i,y+10,9,9);g.globalAlpha=1;R(g,O,a+i-3,y+6,7,9);R(g,'#ff9b54',a+i-2,y+7,5,7);R(g,'#ffe59a',a+i-1,y+9,3,3)}}}})}

/* ---------- hooks ---------- */
const base={update,interact,icon,drawHUD,respawn,press};
icon=function(type,x,y){if(!mealIcon(type,x,y))base.icon(type,x,y)};
press=function(code){if(menu==='f2cook'&&code===bind.interact){openMenu(menu);return}base.press(code)};
interact=function(){if(!dialog&&!P.dead&&!f2.state.fade&&atStove()){P.state='idle';openMenu('f2cook');return}base.interact()};
const inTown=()=>outside()&&P.x>tx(f2.town.x0)&&P.x<tx(f2.town.x1)&&P.y>f2.town.y0*T&&P.y<f2.town.y1*T;
let confT=0;
update=function(dt){
  base.update(dt);if(dialog||f2.state.fade)return;
  if(S.meal&&!P.dead){S.left-=dt;const r=bonus('regen');if(r&&P.hp<P.max){healed+=r*dt;if(healed>=1){P.hp=Math.min(P.max,P.hp+1);healed-=1}}
    if(S.left<=0){banner={s:MEALS[S.meal].name+' WORE OFF',t:0,small:true,col:'#c3beba'};S.meal=null;S.left=0;save()}}
  if(!S.party&&win()&&inTown()&&!P.dead&&!banner&&!boars.some(b=>b.aggro&&!b.dead))party();
  if(cheer>0){cheer-=dt;if(inTown()&&(confT-=dt)<=0){confT=.25;for(let i=0;i<3;i++)parts.push({x:P.x+rand(-VW/2,VW/2),y:cam.y-4,vx:rand(-12,12),vy:rand(30,55),g:4,t:0,life:4,c:CONFETTI[Math.random()*5|0],s:2})}}};
respawn=function(){S.meal=null;S.left=0;base.respawn()};            // a meal does not survive you
drawHUD=function(){base.drawHUD();
  if(!S.meal||!started||menu||dialog&&dialog.scene)return;const s=Math.max(0,Math.ceil(S.left)),t=(s/60|0)+':'+String(s%60).padStart(2,'0'),w=tw(t)+25,x=-w,y=0;tiny(VW-3,hudLow,()=>{chip(x,y,w,20);icon(S.meal,x+11,y+9);text(t,x+21,y+8,s<20&&(time*3|0)%2?'#c0392b':'#5a3526',null)})};

function load(d){S=blank();healed=cheer=0;S.party=d?.party===true;if(isMeal(d?.meal)&&d.left>0){S.meal=d.meal;S.left=Math.min(d.left,MEALS[d.meal].time)}}
return{MEALS,isMeal,bonus,eat,cook,kitchen,draw,scene,line,load,save:()=>({...S,left:Math.round(S.left)}),reset:()=>load(null),stove:STOVE,get state(){return S}};
})();
