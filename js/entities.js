"use strict";
/* entities.js: characters, NPCs, player actions, enemies, bosses, items */
/* ================= sprites ================= */
function sprite(rows,pal,flip){
  const w=Math.max(...rows.map(r=>r.length))+2,h=rows.length+2;
  const at=(x,y)=>{const r=rows[y-1];if(!r)return null;const ch=r[x-1];return pal[ch]||null};
  const[c,x]=mk(w,h),[f,fx]=mk(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    let col=at(i,j);
    if(!col&&(at(i-1,j)||at(i+1,j)||at(i,j-1)||at(i,j+1)))col='#2b1a22';
    if(col){const dx=flip?w-1-i:i;R(x,col,dx,j);R(fx,'#fff',dx,j)}
  }
  c.flash=f; return c;
}
const HEAD_D=["....hhhhhh....","...hhHHhhhh...","..hhHHhhhhhh..","..hhhhhhhhhh..","..hhsshsssHh..","..hsessssesh..","..hsessssesh..","...sbssssbs..."];
const HEAD_U=["....hhhhhh....","...hhHHhhhh...","..hhHHhhhhhh..","..hhhhhhhhhh..","..hhhhhhhhhh..","..hhhhhhhhhh..","..hhhhhhhhhh..","...hhhhhhhh..."];
const HEAD_S=["....hhhhhh....","...hhHHhhhh...","..hhHHhhhhhh..","..hhhhhhhhhh..","..hhhhhsssss..","..hhhhsssses..","..hhhhsssses..","...hhsssssbs.."];
const BODY_D=["...cccccccc...","..ttcccccctt..",".stttttccttts.",".sttttttgttts.","..tLLLggLLLt..","...tttttttt..."];
const BODY_U=["...cccccccc...","..ttcccccctt..",".stttttccttts.",".sttttttcttts.","..tLLLLLLLLt..","...tttttttt..."];
const BODY_S=["....cccccc....",".cccctttttt...",".cc.ttsstt....","....ttsstt....","....LLLLgL....","....tttttt...."];
const LEGS_F=[["...pppppppp...","...ppp..ppp...","...ooo..ooo...","...ooo..ooo..."],
              ["...pppppppp...","...ppp..ooo...","...ooo..ooo...","...ooo........"],
              ["...pppppppp...","...ooo..ppp...","...ooo..ooo...","........ooo..."]];
const LEGS_S=[[".....pppp.....",".....pppp.....",".....oooo.....",".....ooooo...."],
              ["....pppppp....","...pp....pp...","..oo......oo..","..ooo.....ooo."],
              [".....pppp.....","......pp......",".....oooo.....",".....ooooo...."]];
function character(pal,hat,bodies=[BODY_D,BODY_U,BODY_S]){
  const[BD,BU,BS]=bodies;
  const make=(head,body,legs,flip)=>[0,1,0,2].map(i=>{let h=head.slice();if(hat){h=[...hat,...h.slice(3)]}return sprite([...h,...body,...legs[i]],pal,flip)});
  return{down:make(HEAD_D,BD,LEGS_F),up:make(HEAD_U,BU,LEGS_F),right:make(HEAD_S,BS,LEGS_S),left:make(HEAD_S,BS,LEGS_S,true)};
}
const HERO=character({h:'#8a3f2b',H:'#c2643a',s:'#f2c29b',e:'#33202a',b:'#e8967a',c:'#f4e3b5',t:'#2f7f86',L:'#6b3f2a',g:'#f0b541',p:'#4a4560',o:'#7a4a30'});
const HERO_VEST=character({h:'#8a3f2b',H:'#c2643a',s:'#f2c29b',e:'#33202a',b:'#e8967a',c:'#f4e3b5',t:'#2f7f86',L:'#6b3f2a',g:'#f0b541',p:'#4a4560',o:'#7a4a30',v:'#8a5230',V:'#c98f56'},null,[
  ["...cVVccVVc...","..tvVvccvVvt..",".stvvvvccvvts.",".stvvvvvgvvts.","..tLLLggLLLt..","...tttttttt..."],
  ["...cVVVVVVc...","..tvVVvvvvvt..",".stvvvvvvvvts.",".stvvvvVvvvts.","..tLLLLLLLLt..","...tttttttt..."],
  ["....cVVVcc....",".ccccvvVvvt...",".cc.vvssvv....","....vvssvv....","....LLLLgL....","....tttttt...."]]);
const WARDEN=character({h:'#c9c2b8',H:'#e8e2d8',s:'#dfa87f',e:'#33202a',b:'#c9785f',c:'#b5503c',t:'#6f8f45',L:'#f0e0b8',g:'#f0e0b8',p:'#7b5a3c',o:'#4d3226',y:'#e3b85a',Y:'#f6d98a',r:'#b5503c'},
  ["....yyyyyy....","...yYYYyyyy...","...rrrrrrrr...",".yyYYyyyyyyyy."]);

const BOAR=["......kkkkk...........","....kkbbbbbkk....ee...","...bbbbbbbbbbbk.eeb...","..bbmmmbbbbbbbbbbbb...",".tbmmbbbbbbbbbbbbbbb..","t.bbbbbbbbbbbbbbybbbb.","..bbbbbbbbbbbbbbbbbbnn","..dbbbbbbbbbbbbbbbbbnn","..ddbbbbbbbbbbbbbwbbnn","...ddddbbbbbbbddww....","....dddddddddddd......"];
const BOAR_LEGS=[["....dd.dd....dd.dd....","....oo.oo....oo.oo...."],["...dd...dd..dd...dd...","...oo...oo..oo...oo..."]];
const BPAL={k:'#4a2a22',b:'#96603f',m:'#b67c52',d:'#6c412e',e:'#7a4634',t:'#4a2a22',y:'#1c1014',n:'#e59a8b',w:'#fff3d6',o:'#2e1c18'};
const BOSS_PAL={...BPAL,b:'#6e5a52',m:'#8d766a',d:'#4a3a36',e:'#5a3a34',y:'#ff5747'};
const BOSS_ART={r:BOAR_LEGS.map(l=>sprite([...BOAR,...l],BOSS_PAL)),l:BOAR_LEGS.map(l=>sprite([...BOAR,...l],BOSS_PAL,true))};
const BOARS={r:BOAR_LEGS.map(l=>sprite([...BOAR,...l],BPAL)),l:BOAR_LEGS.map(l=>sprite([...BOAR,...l],BPAL,true))};

const SPIT=["......kkkk......",".....kvvvvk.....","...kkvVVvvvkk...","..kvvVVvvvvvvk..",".kvvvvvvvvvvvvk.",".kvyevvvvvvyevk.",".kvyevvvvvvyevk.",".kvvvrrrrrrvvvk.","..kvvrwrrwrvvk..","...kkvrrrrvkk...","......kggk......","..gg..kggk..gg..",".gGGgggggggGGg..","..ggGGggggGGgg..","....gggggggg...."];
const SPITS=sprite(SPIT,{k:'#3a2048',v:'#8a56a8',V:'#b184cc',y:'#ffe27a',e:'#2b1a22',r:'#c23b55',w:'#fff3d6',g:'#4f8038',G:'#7fae4a'});
const NPCS=[
  {x:338,y:668,dir:'down',name:'Warden Maribel',sprite:null,color:'#6fd6e8'},
  {x:500,y:816,dir:'down',name:'Bram the Smith',sprite:null,color:'#ffd45e'},
  {x:312,y:892,dir:'down',name:'Pip the Baker',sprite:null,color:'#f2a7b8'}];
NPCS[0].sprite=WARDEN;
NPCS[1].sprite=character({h:'#3b2a26',H:'#5a4038',s:'#c98a64',e:'#20141a',b:'#a8604c',c:'#4a4048',t:'#8a4a38',L:'#5a3a2c',g:'#c9c2b8',p:'#3d3a4a',o:'#33231d'});
NPCS[2].sprite=character({h:'#e0a64a',H:'#f6d98a',s:'#f2c29b',e:'#33202a',b:'#e8967a',c:'#f2a7b8',t:'#f6efe0',L:'#d9c9a8',g:'#d9c9a8',p:'#8a5a9a',o:'#7a4a30'});
for(const n of NPCS)solids.push({x:n.x-6,y:n.y-7,w:12,h:7});

function newPlayer(){return{x:START.x,y:START.y,r:5,dir:'up',hp:CFG.player.hp,max:CFG.player.hp,lv:1,xp:0,aim:-Math.PI/2,state:'idle',t:0,step:0,anim:0,buffer:0,inv:0,kx:0,ky:0,dcd:0,scd:0,scd2:0,hitSet:new Set(),dx:0,dy:0,dead:false,sta:100,stw:0,tired:false}}
const f1hp=raw=>{const hp=tough(raw,1);return{raw,hp,max:hp}};
function newBoar(x,y){return{x,y,hx:x,hy:y,r:8,boar:true,...f1hp(CFG.boar.hp),state:'wander',t:rand(.5,2),vx:0,vy:0,kx:0,ky:0,inv:0,flash:0,face:Math.random()<.5?'l':'r',anim:0,cx:1,cy:0,aggro:false,dead:false,rt:0,hit:false}}
/* ================= player actions ================= */
const aimMouse=()=>Math.atan2(mouse.y+Math.round(cam.y)-(P.y-9),mouse.x+Math.round(cam.x)-P.x);
const face=a=>Math.abs(Math.cos(a))>Math.abs(Math.sin(a))*.9?(Math.cos(a)>0?'right':'left'):(Math.sin(a)>0?'down':'up');
function moveInput(){let x=(held('right')?1:0)-(held('left')?1:0),y=(held('down')?1:0)-(held('up')?1:0);const l=Math.hypot(x,y)||1;return[x/l,y/l]}
function startSwing(step){P.state='attack';P.step=step;P.t=0;P.aim=aimMouse();P.dir=face(P.aim);P.hitSet=new Set();P.swung=false;P.buffer=0}
function attack(){if(P.dead||dialog)return;
  if(P.state==='idle'||P.state==='walk')startSwing(0);
  else if(P.state==='attack')P.buffer=.3;}
function dodge(){if(P.dead||dialog||P.dcd>0||P.state==='dodge'||P.state==='skill'||P.state==='sweep'||P.state==='post')return;
  let[x,y]=moveInput();if(!x&&!y){const a={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[P.dir];x=Math.cos(a);y=Math.sin(a)}
  P.state='dodge';P.t=0;P.dx=x;P.dy=y;P.dir=face(Math.atan2(y,x));P.dcd=CFG.dodge.cooldown;P.inv=Math.max(P.inv,CFG.dodge.iframes);P.kx=P.ky=0;sfx.dodge();dust(P.x,P.y,8)}
function skill(){if(P.dead||dialog||P.scd>0||!['idle','walk','attack'].includes(P.state))return;
  P.state='charge';P.t=0;P.aim=mouse.used?aimMouse():{right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[P.dir];P.dir=face(P.aim);P.hitSet=new Set();P.scd=CFG.skill.cooldown;sfx.charge()}

/* ================= NPCs ================= */
const nearNpc=()=>NPCS.find(n=>Math.hypot(P.x-n.x,P.y-n.y)<28);
const STALL_AT={x:500,y:792};
const nearStall=()=>!nearNpc()&&Math.abs(P.x-STALL_AT.x)<48&&P.y>STALL_AT.y-40&&P.y<STALL_AT.y+40;
const PRICE={hide:8,potion:15,sword:80},SWORD_BONUS=1.25;
/* XP from level l to the next. The story alone brings you to about level 6 on Floor 1, 13 on Floor 2, 15 on Floor 3 */
const xpNeed=l=>Math.round(15*l**1.6)*5;
/* HP of a foe when it appears. Each floor is made for one level (FIT); above it foes grow too, a bit slower than you do, so nothing dies in one hit */
const FIT=[0,4,8,14,16,18,20],might=l=>(1+(l-1)*.08)*(1+Math.min(l-1,9)*.1+Math.max(0,l-10)*.05);
const tough=(hp,floor)=>Math.round(hp*Math.max(1,might(P?.lv||1)/might(FIT[floor]))**.8);
const atkMul=()=>(1+(P.lv-1)*.08)*(window.Equip?Equip.weaponMul():inv.fang?1.5:sword?SWORD_BONUS:1);
function craftVest(){const V=CFG.vest;
  if(inv.vest){note='YOU ALREADY HAVE THE VEST';return}
  if(inv.hide<V.hide||coins<V.col){note=inv.hide<V.hide?`YOU NEED ${V.hide-inv.hide} MORE HIDE`:`YOU NEED ${V.col-coins} MORE MARKS`;beep(140,.1,'square',.04);return}
  inv.hide-=V.hide;coins-=V.col;inv.vest=1;armor='vest';window.Equip?.got('vest');note='BOARHIDE VEST CRAFTED AND EQUIPPED!';sfx.up();save()}
function openShop(){P.state='idle';openMenu('shop')}
const nearBoard=()=>!nearNpc()&&Math.hypot(P.x-BOARD_AT.x,P.y-BOARD_AT.y)<30;
const bountyReady=k=>bounty[k]!==null&&bounty[k]>=CFG.bounties[k].need;
function takeBounty(k){bounty[k]=0;note=CFG.bounties[k].name+' ACCEPTED';sfx.talk();save()}
function dropBounty(k){bounty[k]=null;note=CFG.bounties[k].name+' DROPPED';save()}
function claimBounty(k){if(!bountyReady(k))return;const B=CFG.bounties[k];bounty[k]=null;coins+=B.col;note=`CLAIMED ${B.col} MARKS AND ${B.xp} XP`;sfx.up();gain(B.xp);save()}
function bountyKill(k){const B=CFG.bounties[k];if(bounty[k]===null||bounty[k]>=B.need)return;bounty[k]++;
  if(bounty[k]>=B.need&&!banner)banner={s:'BOUNTY READY: '+B.short,t:0,small:true,col:'#ffd45e'};save()}
function sell(n){n=Math.min(n,inv.hide);if(!n){note='YOU HAVE NO BOAR HIDE TO SELL';return}inv.hide-=n;coins+=n*PRICE.hide;note=`SOLD ${n} HIDE FOR ${n*PRICE.hide} MARKS`;beep(1050,.09,'square',.04,300);save()}
function buy(item){if(coins<PRICE[item]){note=`YOU NEED ${PRICE[item]-coins} MORE MARKS`;beep(140,.1,'square',.04);return}
  coins-=PRICE[item];inv.potion++;note='BOUGHT A HEALTH POTION';beep(760,.09,'square',.04,300);save()}
const choosing=()=>!!(dialog&&dialog.choices&&dialog.i===dialog.lines.length-1);
function interact(){
  if(P.dead)return;
  if(dialog){const line=dialog.lines[dialog.i];
    if(dialog.n<line.length){dialog.n=line.length;return}
    if(choosing()){choose(dialog.sel);return}
    if(++dialog.i>=dialog.lines.length){const who=dialog.npc,end=dialog.end;who.talked=true;dialog=null;if(who===NPCS[1])openShop();if(end)end()}else dialog.n=0;return}
  if(useVault())return;
  const n=nearNpc();if(!n){if(nearBoard()){P.state='idle';openMenu('bounty')}else if(nearStall())openShop();return}
  if(n===NPCS[0]){talkWarden(n);return}
  let lines;
  if(n===NPCS[1])lines=[inv.hide?`That's ${inv.hide} boar hide in your pack. Let's trade.`:Equip.heldBy(Classes.id)!==Equip.tier(0)?"That weapon suits you. Need anything else?":"Welcome to the stall. I buy boar hide, and I sell swords, bows, staves and maces."];
  else lines=["Smell that? First loaves of the morning.",`Boars drop potions now and then. ${K('potion')} drinks one.`,`Open your bag with ${K('inventory')}, and ${K('map')} shows the whole map.`];
  n.dir=face(Math.atan2(P.y-n.y,P.x-n.x));P.dir=face(Math.atan2(n.y-P.y,n.x-P.x));P.state='idle';
  dialog={npc:n,lines,i:0,n:0};
}

/* ================= quest ================= */
function startTalk(n,lines,extra){n.dir=face(Math.atan2(P.y-n.y,P.x-n.x));P.dir=face(Math.atan2(n.y-P.y,n.x-P.x));P.state='idle';dialog={npc:n,lines,i:0,n:0,sel:0,...extra}}
function talkWarden(n){
  const hurt=P.hp<P.max,Q=CFG.quest;P.hp=P.max;const heal=hurt?["Hold still... there. Good as new."]:[];
  if(quest==='none'){
    const intro=n.talked?heal:["Ah, a new climber! Welcome. Past this gate are the Outskirts.",window.First?.taught()?'I saw you with the straw dummy. You will do fine out there.':window.Classes?Classes.tip():`${K('attack')} to swing, three in a row. ${K('skill')} for Comet Lunge. ${K('dodge')} to roll.`];
    startTalk(n,[...intro,`Will you thin out ${Q.need} Bristle Boars for me? Pays ${Q.col} Marks and ${Q.xp} XP.`],{choices:['ACCEPT','DECLINE']});
  }else if(quest==='active')startTalk(n,[...heal,`${qn} of ${Q.need} boars so far. Watch for the red mark, then dodge.`]);
  else if(quest==='ready')startTalk(n,[...heal,"All five! The gate road is safer already.",`Here's your pay: ${Q.col} Marks, and you've earned the experience.`],{end:turnIn});
  else if(bq==='none'){const H=CFG.hunt;startTalk(n,[...heal,"The boars answer to Old Grimtusk, in the hollow at the far north.",`Will you bring him down? Pays ${H.col} Marks and ${H.xp} XP.`],{choices:['ACCEPT','DECLINE'],pick:chooseHunt});}
  else if(bq==='active')startTalk(n,[...heal,"Grimtusk still holds the north. Watch the ground for his warnings."]);
  else if(bq==='ready')startTalk(n,[...heal,"Old Grimtusk, beaten! I hardly believed it could be done.",`Here's your pay: ${CFG.hunt.col} Marks, well earned.`],{end:turnInHunt});
  else if(!floor1BossDefeated)startTalk(n,[...heal,"The way up? Hidden, long ago. Even I was never told where.","The old watchtowers guarded it. If someone lit their beacons again... who knows what they would show."]);
  else startTalk(n,[...heal,"The Outskirts are calmer thanks to you. Come back whenever you're hurt."]);
}
function chooseHunt(i){const n=dialog.npc;
  if(i===0){bq='active';qShow=0;save();sfx.up();startTalk(n,["Take potions. Come back to me once he's down."])}
  else startTalk(n,["A wise head waits until it's ready. The offer stands."]);
}
function turnInHunt(){if(bq!=='ready')return;const H=CFG.hunt;bq='complete';coins+=H.col;num(P.x,P.y-42,'+'+H.col+' MARKS','#ffd45e');hShow=6;sfx.up();gain(H.xp);save()}
function choose(i){
  const n=dialog.npc;n.talked=true;if(dialog.pick)return dialog.pick(i);
  if(i===0){quest='active';qn=0;save();sfx.up();startTalk(n,["Good. Come back to me when it's done. Off you go."])}
  else startTalk(n,["No trouble. The offer stands if you change your mind."]);
}
function turnIn(){if(quest!=='ready')return;const Q=CFG.quest;quest='complete';coins+=Q.col;num(P.x,P.y-42,'+'+Q.col+' MARKS','#ffd45e');
  qShow=6;sfx.up();gain(Q.xp);save()}
function questKill(){if(quest!=='active')return;qn++;if(qn>=CFG.quest.need){quest='ready';banner={s:'RETURN TO MARIBEL',t:0,small:true,col:'#ffd45e'};sfx.up()}}

/* ================= items ================= */
function drink(){if(P.dead||!inv.potion||P.hp>=P.max)return false;inv.potion--;const h=Math.min(Math.round(40*(1+(window.Equip?.perk?.('heal')||0))),P.max-P.hp);P.hp+=h;num(P.x,P.y-24,'+'+h,'#8fdc5a',true);sparks(P.x,P.y-10,14,['#8fdc5a','#fff'],60);beep(660,.15,'sine',.06,300);save();return true}
function dropLoot(x,y){const add=(type,n)=>drops.push({type,n,x,y,vx:rand(-40,40),vy:rand(-25,25),z:6,vz:rand(60,110),t:0});
  add('coin',3+(Math.random()*6|0));add('hide',Math.random()<.4?2:1);if(window.Hearth&&Math.random()<.4)add('meat',1);if(Math.random()<.25)add('potion',1)}
function dropSpitterLoot(x,y){const add=(type,n)=>drops.push({type,n,x,y,vx:rand(-40,40),vy:rand(-25,25),z:6,vz:rand(60,110),t:0});
  add('coin',6+(Math.random()*7|0));if(Math.random()<.3)add('potion',1)}
function updateDrops(dt){
  drops=drops.filter(d=>{d.t+=dt;d.vz-=320*dt;d.z+=d.vz*dt;if(d.z<0){d.z=0;d.vz*=-.4;d.vx*=.6;d.vy*=.6}
    if(!blocked(d.x+d.vx*dt,d.y+d.vy*dt,3)){d.x+=d.vx*dt;d.y+=d.vy*dt}d.vx*=.96;d.vy*=.96;
    const dx=P.x-d.x,dy=P.y-d.y,l=Math.hypot(dx,dy)||1;
    if(!P.dead&&d.t>.45){if(l<44){d.x+=dx/l*150*dt;d.y+=dy/l*150*dt}
      if(l<9){if(d.type==='coin')coins+=d.n;else inv[d.type]=(inv[d.type]||0)+d.n;num(P.x,P.y-20,d.type==='coin'?`+${d.n} MARKS`:'+1 '+ITEMS[d.type].name,'#ffd45e');beep(d.type==='coin'?1050:760,.07,'square',.03,200);save();return false}}
    return d.t<60})}
function icon(type,x,y){const O='#2b1a22';
  if(type==='sigil'){disc(g,O,x,y,7,7);disc(g,'#c9a24a',x,y,6,6);disc(g,'#5a4a63',x,y,4,4);R(g,'#ff7a3a',x-1,y-3,3,7);R(g,'#ff7a3a',x-3,y-1,7,3);R(g,'#ffd45e',x,y,1,1)}
  if(type==='vest'){R(g,O,x-7,y-7,15,15);R(g,'#96603f',x-6,y-6,13,13);R(g,O,x-2,y-7,5,4);R(g,'#f6e3b4',x-1,y-7,3,3);R(g,'#b67c52',x-6,y-6,3,4);R(g,'#b67c52',x+4,y-6,3,4);R(g,'#4a2a22',x,y-3,1,10);R(g,'#f0b541',x-2,y,1,1);R(g,'#f0b541',x-2,y+3,1,1)}
  if(type==='tusk'){const t=[[-5,4],[-3,4],[-1,3],[1,2],[2,0],[3,-2],[3,-4],[3,-6]];for(const[a,b]of t)R(g,O,x+a-1,y+b-1,5,5);t.forEach(([a,b],i)=>R(g,i<2?'#c9b48a':'#fff3d6',x+a,y+b,i>5?2:3,3))}
  if(type==='fang'){for(let i=0;i<12;i++)R(g,O,x-6+i,y+4-i,5,4);for(let i=0;i<10;i++)R(g,i>6?'#fff3d6':'#ff8a6a',x-4+i,y+4-i,3,2);R(g,'#f0b541',x-6,y,3,3);R(g,'#f0b541',x-2,y+4,3,3);R(g,'#6b3f2a',x-7,y+5,3,3)}
  if(type==='sword'){for(let i=0;i<11;i++){R(g,O,x-6+i,y+4-i,4,4)}for(let i=0;i<10;i++)R(g,'#a8ec8c',x-4+i,y+4-i,2,2);R(g,'#f0b541',x-6,y,3,3);R(g,'#f0b541',x-2,y+4,3,3);R(g,'#6b3f2a',x-7,y+5,3,3)}
  if(type==='coin'){disc(g,O,x,y,4,4);disc(g,'#f0b541',x,y,3,3);R(g,'#ffe59a',x-1,y-2,2,4)}
  if(type==='hide'){R(g,O,x-6,y-5,13,11);R(g,'#96603f',x-5,y-4,11,9);R(g,'#b67c52',x-3,y-3,6,4);R(g,O,x-1,y-5,3,2);R(g,O,x-1,y+4,3,2)}
  if(type==='potion'){R(g,O,x-2,y-7,5,5);R(g,'#c08a4e',x-1,y-6,3,2);disc(g,O,x,y+1,5,5);disc(g,'#e4574a',x,y+1,4,4);R(g,'#ffb59a',x-2,y-1,2,2)}}

/* ================= second skill: wide crescent sweep ================= */
function sweep(){if(P.dead||dialog||!['idle','walk','attack'].includes(P.state))return;
  if(P.lv<CFG.sweep.level){banner={s:'UNLOCKS AT LEVEL '+CFG.sweep.level,t:0,small:true,col:'#ffb0a0'};return}
  if(P.scd2>0)return;
  P.state='charge2';P.t=0;P.aim=mouse.used?aimMouse():{right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[P.dir];P.dir=face(P.aim);P.hitSet=new Set();P.scd2=CFG.sweep.cooldown;sfx.charge()}
function updateSweep(dt){const S=CFG.sweep;
  if(P.state==='charge2'){
    if(Math.random()<.7){const a=rand(0,TAU);parts.push({x:P.x+Math.cos(a)*18,y:P.y-8+Math.sin(a)*12,vx:-Math.cos(a)*55,vy:-Math.sin(a)*40,g:0,t:0,life:.28,c:'#ffd45e',s:2})}
    if(P.t>=S.charge){P.state='sweep';P.t=0;P.inv=Math.max(P.inv,S.time);shake=Math.max(shake,4);beep(240,.3,'sawtooth',.07,500);banner={s:S.name,t:0,small:true,col:'#ffd45e'}}
    return}
  const k=clamp(P.t/S.time,0,1),swept=-S.half+2*S.half*k,a=P.aim+swept;P.dir=face(a);
  for(const b of boars){if(b.dead||P.hitSet.has(b))continue;const dx=b.x-P.x,dy=(b.y-7)-(P.y-9),d=Math.hypot(dx,dy),rel=Math.atan2(Math.sin(Math.atan2(dy,dx)-P.aim),Math.cos(Math.atan2(dy,dx)-P.aim));
    if(d<S.range+b.r&&(d<14||(Math.abs(rel)<=S.half&&rel<=swept+.2))){P.hitSet.add(b);hurtBoar(b,S.dmg,S.kb,Math.atan2(dy,dx),true)}}
  for(let i=0;i<3;i++){const r=rand(24,S.range);parts.push({x:P.x+Math.cos(a)*r,y:P.y-9+Math.sin(a)*r,vx:-Math.sin(a)*40,vy:Math.cos(a)*40,g:30,t:0,life:rand(.2,.45),c:['#ffd45e','#fff3b0','#8cc152'][i],s:2})}
  if(P.t>=S.time){P.state='post';P.t=CFG.skill.recover-S.recover;P.dir=face(P.aim)}
}

/* ================= bushes: walkable, slow you, rustle ================= */
let bushNow=null,leafT=0;
const bushAt=(x,y)=>bushes.find(b=>Math.abs(x-b.x)<13&&y>b.y-13&&y<b.y+4);
function leaves(x,y,n){for(let i=0;i<n;i++)parts.push({x:x+rand(-8,8),y:y-rand(6,14),vx:rand(-22,22),vy:rand(-28,-8),g:55,t:0,life:rand(.5,.85),c:['#62a046','#8cc152','#3f7a3a'][Math.random()*3|0],s:2})}
function updateBushes(dt){
  for(const b of bushes)b.rustle=Math.max(0,b.rustle-dt);
  const b=P.dead?null:bushAt(P.x,P.y),[ix,iy]=moveInput(),moving=b&&(P.state==='dodge'||P.state==='skill'||(P.state==='walk'&&(ix||iy)));
  leafT=Math.max(0,leafT-dt);
  if(b&&(b!==bushNow||moving)){b.rustle=.4;if(b!==bushNow||leafT<=0){leaves(b.x,b.y,2);leafT=.45;beep(1500,.04,'triangle',.008,-700)}}
  bushNow=b;
}
function drawBush(p){const im=p.img,x=Math.round(p.x-im.width/2),y=Math.round(p.y-im.height+p.oy);shadow(p.x,p.y-1,im.width/2);
  for(let r=0;r<im.height;r+=3){const h=Math.min(3,im.height-r),lift=1-r/im.height,
    off=Math.round(Math.sin(time*26+r*.5)*p.rustle*6*lift+Math.sin(time*1.6+p.x)*.7*lift);
    g.drawImage(im,0,r,im.width,h,x+off,y+r,im.width,h)}}

/* ================= physics & combat ================= */
function blocked(x,y,r){
  if(inKeepAt(x,y))return window.Watch?Watch.solid(x,y,r):true;
  if(x>1500)return roomBlocked(x,y,r);
  if(x-r<BOUND.x0||x+r>BOUND.x1||y-r<BOUND.y0||y+r*.5>BOUND.y1)return true;
  return woods(x,y,r)||solids.some(s=>x+r>s.x&&x-r<s.x+s.w&&y+r*.6>s.y&&y-r*.6<s.y+s.h);
}
const stop=(e,x,y)=>e.lord?blocked(x,y,e.r):blocked(x,y,e.r)||(e.boss?(x<ARENA.x0+18||x>ARENA.x1-18||y<ARENA.y0+24||y>ARENA.y1-6):e.boar&&(past(x,y)||atHollow(x,y)||x>1500&&!fields(x,y)));
function move(e,dx,dy){ // substeps + axis separation so dashes never tunnel
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));let bumped=false;
  for(let i=0;i<n;i++){
    if(dx){if(!stop(e,e.x+dx/n,e.y))e.x+=dx/n;else bumped=true}
    if(dy){if(!stop(e,e.x,e.y+dy/n))e.y+=dy/n;else bumped=true}
  }
  return bumped;
}
function knock(e,dt){if(e.kx||e.ky){move(e,e.kx*dt,e.ky*dt);const f=Math.exp(-11*dt);e.kx*=f;e.ky*=f;if(Math.hypot(e.kx,e.ky)<4)e.kx=e.ky=0}}
function num(x,y,s,c,big){nums.push({x:x+rand(-4,4),y,s,c,t:0,big})}
function dust(x,y,n,c='#d9c79a'){for(let i=0;i<n;i++)parts.push({x:x+rand(-4,4),y:y+rand(-2,2),vx:rand(-30,30),vy:rand(-25,5),g:30,t:0,life:rand(.2,.45),c,s:2})}
function sparks(x,y,n,cols,sp=90){for(let i=0;i<n;i++){const a=rand(0,TAU),v=rand(sp*.3,sp);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:60,t:0,life:rand(.15,.4),c:cols[i%cols.length],s:Math.random()<.3?2:1})}}
function shatter(x,y){for(let i=0;i<34;i++){const a=rand(0,TAU),v=rand(15,85);parts.push({x:x+rand(-7,7),y:y+rand(-6,6),vx:Math.cos(a)*v,vy:Math.sin(a)*v-35,g:25,t:0,life:rand(.5,1.1),c:['#bdf6ff','#6fd6e8','#ffffff','#5aa8e8'][i%4],s:rand(2,5)|0,tri:true})}}
function hurtBoar(b,dmg,kb,ang,big){
  if(b.rare)return Returns.struck(b,dmg,kb,ang,big);
  if(b.lord)return hurtLord(b,dmg,kb,ang,big);
  if(b.boss)return hurtBoss(b,dmg,kb,ang,big);
  dmg=Math.round(dmg*atkMul()+rand(-1,2));
  b.hp-=dmg;b.inv=CFG.boar.iframes;b.flash=.12;b.aggro=true;b.kx=Math.cos(ang)*kb;b.ky=Math.sin(ang)*kb;
  num(b.x,b.y-18,''+dmg,big?'#ffd45e':'#fff8e7',big);sparks(b.x,b.y-7,big?18:9,['#fff','#ffd45e','#ff9b54'],big?140:90);
  hitstop=big?.085:.045;shake=Math.max(shake,big?4:2);sfx.hit();
  if(b.state!=='charge'||big){b.state='stagger';b.t=big?.45:.22}
  if(b.hp<=0&&b.spit){b.dead=true;b.rt=CFG.spitter.respawn;shatter(b.x,b.y-7);sfx.die();dropSpitterLoot(b.x,b.y);bountyKill('spit');gain(CFG.spitter.xp);save();return}
  if(b.hp<=0){b.dead=true;b.rt=CFG.boar.respawn;kills++;shatter(b.x,b.y-7);sfx.die();dropLoot(b.x,b.y);questKill();bountyKill('boar');gain(CFG.boar.xp);save()}
}
function gain(x){const was=P.lv;P.xp+=x;num(P.x,P.y-30,'+'+x+' XP','#a8e6ff');
  while(P.xp>=xpNeed(P.lv)){P.xp-=xpNeed(P.lv);P.lv++;P.max+=10;P.hp=P.max;banner={s:'LEVEL UP',t:0};lvfx=1.6;sfx.up();sparks(P.x,P.y-10,30,['#ffd45e','#fff'],110)}
  if(was<CFG.sweep.level&&P.lv>=CFG.sweep.level&&!window.Classes?.own())banner={s:'LEVEL UP',t:-1.2,unlock:true}}
/* TUNING: how hard foes hit. PUNCH is per floor, and foes above whom you have leveled hit 3% harder per level (60% at most), so they stay a threat.
   GRAZE: the share of a hit that no armor can stop. Traps are not foes: they pass trap(damage) and keep their number */
const PUNCH=[1,1.3,1.6,1.85,2,2.15,2.3],GRAZE=.5,floorNow=()=>window.floor2?.state.on?P.x<-100000?6:P.x<-70000?5:P.x<-50000?4:P.x<-12000?3:2:1;
const punch=()=>{const f=floorNow();return PUNCH[f]*Math.min(1.6,1+.03*Math.max(0,P.lv-FIT[f]))},trap=d=>d/punch();
const defense=()=>(window.Equip?Equip.armorDef():armor==='vest'?CFG.vest.def:0)+(inv.sigil?CFG.lord.def:0);
function hurtPlayer(dmg,fx,fy){
  if(P.inv>0||P.dead)return;
  dmg*=punch()*(window.Crew?.dread()||1)*(1-(window.Equip?.perk?.('guard')||0));dmg=Math.max(1,Math.round(Math.max(dmg*GRAZE,dmg-defense()-(window.floor2?.guard()||0))));
  const a=Math.atan2(P.y-fy,P.x-fx);P.hp-=dmg;P.inv=CFG.player.hurtIframes;P.kx=Math.cos(a)*CFG.player.knockback;P.ky=Math.sin(a)*CFG.player.knockback;
  P.state='hurt';P.t=0;P.buffer=0;dialog=null;shake=6;hitstop=.07;sfx.hurt();num(P.x,P.y-24,'-'+dmg,'#ff6b5e',true);sparks(P.x,P.y-9,12,['#ff6b5e','#fff']);
  if(P.hp<=0){P.hp=0;P.dead=true;shatter(P.x,P.y-9);sfx.die()}
}
/* ================= update ================= */
function updatePlayer(dt){
  if(P.dead)return;
  P.t+=dt;P.inv=Math.max(0,P.inv-dt);P.dcd=Math.max(0,P.dcd-dt);P.scd=Math.max(0,P.scd-dt);P.scd2=Math.max(0,P.scd2-dt);P.buffer=Math.max(0,P.buffer-dt);
  knock(P,dt);
  const[ix,iy]=moveInput();
  const run=!dialog&&held('sprint')&&(ix||iy)&&!P.tired&&(P.state==='walk'||P.state==='idle');
  if(run){P.sta=Math.max(0,P.sta-28*dt);P.stw=.6;if(!P.sta)P.tired=true}else if((P.stw-=dt)<=0)P.sta=Math.min(100,P.sta+30*dt*(1+(window.Equip?.perk?.('stam')||0)));
  if(P.sta>30)P.tired=false;
  if(dialog){P.state='idle';return}
  switch(P.state){
    case'idle':case'walk':
      if(ix||iy){P.state='walk';const slow=bushAt(P.x,P.y)?.6:1,sp=CFG.player.speed*(run?1.45:1)*slow*(window.Equip?Equip.speedMul():1);move(P,ix*sp*dt,iy*sp*dt);P.dir=face(Math.atan2(iy,ix));P.anim+=dt*(run?11:8)*slow;
        if((P.anim|0)!==((P.anim-dt*8*slow)|0)&&(P.anim|0)%2)dust(P.x,P.y,1,inCobble(P.x/T|0,P.y/T|0)?'#d8cbb0':'#9cc75c')}
      else{P.state='idle';P.anim=0}break;
    case'attack':{const c=CFG.combo[P.step];
      if(P.t>=c.w&&P.t<c.w+c.a){
        if(!P.swung){P.swung=true;sfx.swing()}
        move(P,Math.cos(P.aim)*c.lunge*dt,Math.sin(P.aim)*c.lunge*dt);
        for(const b of boars){if(b.dead||b.inv>0||P.hitSet.has(b))continue;
          const dx=b.x-P.x,dy=(b.y-7)-(P.y-9),d=Math.hypot(dx,dy);
          if(d<c.reach+b.r&&(d<12||angDiff(Math.atan2(dy,dx),P.aim)<c.arc)){P.hitSet.add(b);hurtBoar(b,c.dmg,c.kb,Math.atan2(dy,dx),P.step===2)}}
      }
      if(P.buffer>0&&P.step<2&&P.t>=c.w+c.a+c.r*.35)startSwing(P.step+1);
      else if(P.t>=c.w+c.a+c.r)P.state='idle';
      break}
    case'dodge':
      move(P,P.dx*CFG.dodge.speed*dt,P.dy*CFG.dodge.speed*dt);
      if(ghosts.length<1||Math.hypot(P.x-ghosts[ghosts.length-1].x,P.y-ghosts[ghosts.length-1].y)>9)ghosts.push({x:P.x,y:P.y,dir:P.dir,t:0});
      if(P.t>=CFG.dodge.time)P.state='idle';break;
    case'charge':
      if(Math.random()<.6)parts.push({x:P.x+rand(-12,12),y:P.y-rand(0,20),vx:0,vy:-35,g:0,t:0,life:.25,c:'#7fe3f0',s:1});
      if(P.t>=CFG.skill.charge){P.state='skill';P.t=0;P.inv=Math.max(P.inv,CFG.skill.dash);sfx.skill();shake=3;banner={s:CFG.skill.name,t:0,small:true}}break;
    case'skill':{const s=CFG.skill,hit=move(P,Math.cos(P.aim)*s.speed*dt,Math.sin(P.aim)*s.speed*dt);
      ghosts.push({x:P.x,y:P.y,dir:P.dir,t:0,blue:true});
      for(let i=0;i<3;i++)parts.push({x:P.x+rand(-3,3),y:P.y-9+rand(-4,4),vx:-Math.cos(P.aim)*rand(20,90),vy:-Math.sin(P.aim)*rand(20,90),g:0,t:0,life:rand(.15,.35),c:i?'#7fe3f0':'#fff',s:2});
      for(const b of boars){if(b.dead||P.hitSet.has(b))continue;
        const tx=P.x+Math.cos(P.aim)*12,ty=P.y-9+Math.sin(P.aim)*12;
        if(Math.min(Math.hypot(b.x-tx,b.y-7-ty),Math.hypot(b.x-P.x,b.y-P.y))<b.r+10){P.hitSet.add(b);hurtBoar(b,s.dmg,s.kb,P.aim,true)}}
      if(P.t>=s.dash||hit){P.state='post';P.t=0}break}
    case'charge2':case'sweep':updateSweep(dt);break;
    case'post':if(P.t>=CFG.skill.recover)P.state='idle';break;
    case'hurt':if(P.t>=.22)P.state='idle';break;
  }
}
function newSpitter(x,y){return{...newBoar(x,y),spit:true,...f1hp(CFG.spitter.hp),t:rand(.6,1.4)}}
function updateSpitter(b,dt){
  const C=CFG.spitter;
  if(b.dead){b.rt-=dt;if(b.rt<=0&&Math.hypot(P.x-b.hx,P.y-b.hy)>90){Object.assign(b,newSpitter(b.hx,b.hy));sparks(b.x,b.y-7,20,['#d9b8ff','#fff'])}return}
  b.inv=Math.max(0,b.inv-dt);b.flash=Math.max(0,b.flash-dt);knock(b,dt);b.t-=dt;
  const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1,see=!P.dead&&fields(P.x,P.y)&&d<C.sight;
  b.aggro=see;
  if(b.state==='windup'){
    if(!see){b.state='wander';b.t=.8;return}
    if(b.t>C.windup*.3){b.cx=dx/d;b.cy=dy/d} // aim locks for the last 30%: move then
    if(b.t<=0){shots.push({x:b.x+b.cx*9,y:b.y+b.cy*9,vx:b.cx*C.shot,vy:b.cy*C.shot,t:0});b.state='rest';b.t=C.cooldown;beep(520,.12,'triangle',.05,-300)}
  }else{
    if(b.state==='stagger'&&b.t>0)return;
    if(see&&d<C.retreat)move(b,-dx/d*C.speed*dt,-dy/d*C.speed*dt);
    else if(Math.hypot(b.hx-b.x,b.hy-b.y)>8){const hx=b.hx-b.x,hy=b.hy-b.y,l=Math.hypot(hx,hy);move(b,hx/l*C.speed*dt,hy/l*C.speed*dt)}
    if(b.t<=0){if(see){b.state='windup';b.t=C.windup;b.cx=dx/d;b.cy=dy/d;beep(180,.4,'sine',.04,250)}else{b.state='wander';b.t=.3}}
  }
  if(Math.abs(dx)>2&&see)b.face=dx>0?'r':'l';
}
function fizzle(x,y){sparks(x,y-8,7,['#c58bff','#e8ffb0','#fff'],55)}
function updateShots(dt){
  shots=shots.filter(o=>{o.t+=dt;
    for(let i=0;i<3;i++){o.x+=o.vx*dt/3;o.y+=o.vy*dt/3;
      if(past(o.x,o.y)||blocked(o.x,o.y,2)||(o.boss?o.y>ARENA.y1:atHollow(o.x,o.y))){fizzle(o.x,past(o.x,o.y)?BOAR_LIMIT:o.y);return false} // obstacle or safe-zone border
      if(!P.dead&&P.inv<=0&&Math.hypot(o.x-P.x,o.y-P.y)<8){hurtPlayer(o.dmg||CFG.spitter.dmg,o.x-o.vx*.1,o.y-o.vy*.1);fizzle(o.x,o.y);return false}}
    if(o.t>(o.life||CFG.spitter.life)){fizzle(o.x,o.y);return false}
    return true})}
function newBoss(){return{...newBoar(LAIR.x,LAIR.y),boss:true,r:17,...f1hp(CFG.boss.hp*(window.Crew?.FIRST||1)),state:'idle',t:1,away:0,face:'r',dead:bossRt>0,rt:bossRt,rot:0}}
function updateBoss(b,dt){
  const C=CFG.boss;
  if(b.dead){b.rt-=dt;bossRt=Math.max(0,b.rt);if(b.rt<=0&&Math.hypot(P.x-LAIR.x,P.y-LAIR.y)>100){bossRt=0;Object.assign(b,newBoss());sparks(b.x,b.y-14,40,['#ffd45e','#fff'],120)}return}
  b.inv=Math.max(0,b.inv-dt);b.flash=Math.max(0,b.flash-dt);knock(b,dt);b.t-=dt;
  const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1;
  if(P.dead||!inClearing()){ // leash: walk home, recover after a few seconds
    b.state='idle';b.aggro=false;b.away+=dt;if(b.away>3)b.hp=b.max;
    const hx=b.hx-b.x,hy=b.hy-b.y,l=Math.hypot(hx,hy);if(l>4){move(b,hx/l*C.speed*dt,hy/l*C.speed*dt);b.face=hx>0?'r':'l';b.anim+=dt*5}return}
  b.away=0;b.aggro=true;
  const go=(st,t)=>{b.state=st;b.t=t},aim=()=>{b.cx=dx/d;b.cy=dy/d;b.face=dx>0?'r':'l'};
  switch(b.state){
    case'idle':go('chase',1.2);break;
    case'chase':
      aim();if(d>34){move(b,b.cx*C.speed*dt,b.cy*C.speed*dt);b.anim+=dt*6}
      if(b.t<=0){if(b.hp<b.max/2&&Math.random()<.4){b.rot=rand(0,TAU);go('tellBurst',C.burst.tell)}else if(d<62)go('tellSlam',C.slam.tell);else go('tellCharge',C.charge.tell);beep(90,.45,'sawtooth',.06,40)}break;
    case'tellCharge':if(b.t>C.charge.tell*.35)aim();b.anim+=dt*14;if(b.t<=0){go('charge',C.charge.time);b.hit=false}break;
    case'charge':{const bumped=move(b,b.cx*C.charge.speed*dt,b.cy*C.charge.speed*dt);b.anim+=dt*16;dust(b.x,b.y,2);
      if(!b.hit&&d<b.r+P.r+3&&P.inv<=0){b.hit=true;hurtPlayer(C.charge.dmg,b.x,b.y)}
      if(bumped||b.t<=0){if(bumped){shake=Math.max(shake,4);sparks(b.x+b.cx*18,b.y-10,16,['#fff','#ffd45e'],90)}go('recover',1.2)}break}
    case'tellSlam':if(b.t<=0){shake=7;slamFx={x:b.x,y:b.y,t:0};beep(70,.4,'square',.08,-30);
      for(let a=0;a<TAU;a+=.3)dust(b.x+Math.cos(a)*40,b.y+Math.sin(a)*40,2);
      if(d<C.slam.radius+P.r)hurtPlayer(C.slam.dmg,b.x,b.y);go('recover',1.1)}break;
    case'tellBurst':if(b.t<=0){for(let i=0;i<8;i++){const a=b.rot+i*TAU/8;shots.push({x:b.x+Math.cos(a)*18,y:b.y+Math.sin(a)*14,vx:Math.cos(a)*C.burst.speed,vy:Math.sin(a)*C.burst.speed,t:0,boss:true,dmg:C.burst.dmg,life:2.4})}
      beep(420,.3,'triangle',.07,-250);go('recover',1.2)}break;
    case'recover':if(b.t<=0)go('chase',b.hp<b.max/2?.6:1);break;
  }
  if(b.state!=='charge'&&d<b.r+P.r-4&&P.inv<=0)hurtPlayer(C.contact,b.x,b.y);
}
function hurtBoss(b,dmg,kb,ang,big){
  const C=CFG.boss;dmg=Math.round(dmg*atkMul()+rand(-1,2));b.hp-=dmg;b.inv=CFG.boar.iframes;b.flash=.1;b.kx=Math.cos(ang)*kb*.1;b.ky=Math.sin(ang)*kb*.1;
  num(b.x,b.y-36,''+dmg,big?'#ffd45e':'#fff8e7',big);sparks(b.x,b.y-12,big?18:9,['#fff','#ffd45e','#ff9b54'],big?140:90);hitstop=big?.085:.045;shake=Math.max(shake,big?4:2);sfx.hit();
  if(b.hp<=0)bossWon(b)}
/* what a win over Grimtusk brings. Its own function, because a friend may land the last blow (together.js) */
function bossWon(b){
  const C=CFG.boss;b.hp=0;b.dead=true;b.rt=bossRt=C.respawn;gk++;bountyKill('tusk');shots=shots.filter(o=>!o.boss);for(const o of[-14,0,14])shatter(b.x+o,b.y-14);sfx.die();
  const add=(type,n)=>drops.push({type,n,x:b.x,y:b.y,vx:rand(-60,60),vy:rand(-40,40),z:10,vz:rand(70,130),t:0});
  for(let i=0;i<4;i++)add('coin',10+(Math.random()*6|0));add('potion',1);
  inv.tusk=(inv.tusk||0)+1;num(P.x,P.y+12,'+1 GRIMTUSK IVORY','#fff3d6'); // every kill, straight into the bag
  if(bq==='active'){bq='ready';banner={s:'RETURN TO MARIBEL',t:0,small:true,col:'#ffd45e'}}
  const rare=Math.random()<C.rare;const find=Equip.tier(2);if(rare)Equip.give(find); // straight into the bag, can't be lost
  gain(C.xp);
  if(rare){banner={s:'RARE DROP: '+Equip.WEAPONS[find].name,t:-1,small:true,col:'#ff9b7a'};sfx.up()}
  save();
}
/* ================= Floor 1 boss room (its own space, far east of the world) ================= */
function travel(x,y,dir){warp={t:0,x,y,dir,moved:false};P.state='idle';P.buffer=0;P.kx=P.ky=0;beep(160,.6,'sine',.07,-90)}
function useVault(){
  if(warp)return true;
  if(nearDoor()){if(!doorOpen()){say('SEALED. DEFEAT OLD GRIMTUSK');beep(120,.12,'square',.05)}else travel(ROOM.x0+200,ROOM.y1-30,'up');return true}
  if(nearExit()){if(!exitOpen())say('THE DOOR IS SEALED');else travel(DOOR.x,DOOR.y+18,'down');return true}
  if(nearStairs()){say(floor1BossDefeated?'FLOOR 2 IS NOT BUILT YET':'THE GATE IS SEALED',floor1BossDefeated?'#a8e6ff':'#ffb0a0');return true}
  return false}
function updateWarp(dt){warp.t+=dt;
  if(!warp.moved&&warp.t>=.35){warp.moved=true;P.x=warp.x;P.y=warp.y;P.dir=warp.dir;P.inv=Math.max(P.inv,.8);shots=[];hazards=[];ghosts=[];parts=[];nums=[];drops=drops.filter(d=>(d.x>1500)===inRoom());snapCam();
    const l=boars.find(b=>b.lord);if(l&&inVault()&&!l.dead){if(!window.Together?.linked)Object.assign(l,newLord());if(l.hp>=l.max)say(CFG.lord.name.split(',')[0]+' AWAKENS','#ff9b54')}}
  if(warp.t>=.7)warp=null}
function newLord(){return{...newBoar(2200,100),lord:true,r:17,...f1hp(CFG.lord.hp*(window.Crew?.LORD||1)),state:'intro',t:1.8,phase:1,face:'r',chain:0,last:''}}
function updateLord(b,dt){
  const C=CFG.lord;if(b.dead||!inVault())return;
  b.inv=Math.max(0,b.inv-dt);b.flash=Math.max(0,b.flash-dt);knock(b,dt);
  if(P.dead){b.state='intro';b.t=1;return}
  b.t-=dt;const p2=b.phase===2,dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1;
  const go=(st,t)=>{b.state=st;b.t=b.dur=t},tell=(st,c)=>{go(st,c.tell*(p2?C.p2.tell:1));beep(90,.45,'sawtooth',.06,40)};
  const aim=()=>{b.cx=dx/d;b.cy=dy/d;b.ang=Math.atan2(dy,dx);b.face=dx>0?'r':'l'};
  const hit=v=>hurtPlayer(Math.round(v*(p2?C.p2.dmg:1)),b.x,b.y),spd=C.speed*(p2?C.p2.speed:1);
  const boom=(n=7)=>{shake=Math.max(shake,n);beep(70,.4,'square',.08,-30)};
  if(!p2&&b.hp<=b.max/2){b.phase=2;go('roar',1.4);hazards=[];boom(8);banner={s:'CINDERHORN IGNITES',t:0,small:true,col:'#ff7a3a'};sparks(b.x,b.y-20,50,['#ff7a3a','#ffd45e','#fff'],150);return}
  switch(b.state){
    case'intro':case'roar':if(b.t<=0)go('chase',.8);break;
    case'chase':{
      aim();if(d>32){if(move(b,b.cx*spd*dt,b.cy*spd*dt))move(b,-b.cy*spd*dt,b.cx*spd*dt);b.anim+=dt*(p2?8:5)}
      if(b.t>0)break;
      let pool=d<70?['cleave','slam','ember']:['ember','ember',p2?'charge':'cleave',p2?'charge':'slam'];
      pool=pool.filter(a=>a!==b.last);const a=pool.length?pool[Math.random()*pool.length|0]:'slam';b.last=a;aim();
      if(a==='cleave')tell('tellCleave',C.cleave);
      else if(a==='slam')tell('tellSlam',C.slam);
      else if(a==='charge'){b.chain=3;tell('tellCharge',C.charge)}
      else{const E=C.ember,n=p2?E.n2:E.n,t=E.tell*(p2?C.p2.tell:1);
        for(let i=0;i<n;i++){const x=i?rand(ROOM.x0+30,ROOM.x1-30):P.x,y=i?rand(ROOM.y0+40,ROOM.y1-24):P.y;hazards.push({x,y,t:-(i&&p2?i%3*.18:0),tell:t,r:E.r,dmg:Math.round(E.dmg*(p2?C.p2.dmg:1))})}
        go('cast',t+.35);beep(300,.4,'triangle',.06,200)}
      break}
    case'tellCleave':if(b.t<=0){boom(5);const rel=angDiff(Math.atan2(P.y-b.y,P.x-b.x),b.ang);if(d<C.cleave.r+P.r&&(d<14||rel<=C.cleave.half))hit(C.cleave.dmg);
      for(let a=-C.cleave.half;a<=C.cleave.half;a+=.2)dust(b.x+Math.cos(b.ang+a)*C.cleave.r*.8,b.y+Math.sin(b.ang+a)*C.cleave.r*.8,2,'#ff9b54');go('recover',p2?.55:1.1)}break;
    case'tellSlam':if(b.t<=0){boom();if(d<C.slam.r+P.r)hit(C.slam.dmg);sparks(b.x,b.y-6,30,['#ff7a3a','#ffd45e'],170);
      if(p2)tell('tellRing',C.ring);else go('recover',1.1)}break;
    case'tellRing':if(b.t<=0){boom();if(d>C.slam.r-P.r&&d<C.ring.r+P.r)hit(C.ring.dmg);
      for(let a=0;a<TAU;a+=.22)dust(b.x+Math.cos(a)*100,b.y+Math.sin(a)*100,2,'#ff9b54');go('recover',.9)}break;
    case'tellCharge':if(b.t>b.dur*.35)aim();b.anim+=dt*14;if(b.t<=0){go('charge',C.charge.time);b.hit=false}break;
    case'charge':{const bumped=move(b,b.cx*C.charge.speed*dt,b.cy*C.charge.speed*dt);b.anim+=dt*16;dust(b.x,b.y,2,'#ff9b54');
      if(!b.hit&&d<b.r+P.r+3&&P.inv<=0){b.hit=true;hit(C.charge.dmg)}
      if(bumped||b.t<=0){if(bumped)boom(4);if(--b.chain>0){aim();go('tellCharge',.45)}else go('recover',1)}break}
    case'cast':case'recover':if(b.t<=0)go('chase',p2?.3:.8);break;
  }
  if(!['charge','intro','roar'].includes(b.state)&&d<b.r+P.r-4&&P.inv<=0)hit(C.contact);
}
function updateHazards(dt){
  hazards=hazards.filter(h=>{h.t+=dt;if(h.t<h.tell)return true;
    if(!h.done){h.done=true;shake=Math.max(shake,3);sparks(h.x,h.y-4,14,['#ff7a3a','#ffd45e','#fff'],90);beep(110,.15,'square',.04,-40);
      if(!P.dead&&Math.hypot(P.x-h.x,P.y-h.y)<h.r+P.r*.5)hurtPlayer(h.dmg,h.x,h.y)}
    return h.t<h.tell+.25})}
function hurtLord(b,dmg,kb,ang,big){
  if(b.dead||b.state==='roar')return;
  const C=CFG.lord;dmg=Math.round(dmg*atkMul()+rand(-1,2));b.hp-=dmg;b.inv=CFG.boar.iframes;b.flash=.1;b.kx=Math.cos(ang)*kb*.06;b.ky=Math.sin(ang)*kb*.06;
  num(b.x,b.y-40,''+dmg,big?'#ffd45e':'#fff8e7',big);sparks(b.x,b.y-16,big?18:9,['#fff','#ffd45e','#ff7a3a'],big?140:90);hitstop=big?.085:.045;shake=Math.max(shake,big?4:2);sfx.hit();
  if(b.hp<=0)lordWon(b)}
/* what a win over Cinderhorn brings. Its own function, because a friend may land the last blow (together.js). Helping friends again pays less */
function lordWon(b){
  const C=CFG.lord,again=floor1BossDefeated,marks=again?120:C.col;
  b.hp=0;b.dead=true;b.rt=1e6;floor1BossDefeated=true;hazards=[];shots=[];for(const o of[-18,0,18])shatter(b.x+o,b.y-18);sfx.die();sfx.up();
  coins+=marks;num(P.x,P.y-42,'+'+marks+' MARKS','#ffd45e');if(!inv.sigil){inv.sigil=1;num(P.x,P.y+12,'+1 CINDER SIGIL','#ff9b54')}
  gain(again?C.xp/4:C.xp);banner={s:'FLOOR 1 CLEARED',t:-1.5,small:true,col:'#ffd45e'};save();
}
const LORD_ROWS=["..h..............h..","..hh............hh..","...hh..aaaaaa..hh...","....hhaAAAAAAahh....","......aAAAAAAa......","......aeeaaeea......","......aaaaaaaa......","...aaaaammmmaaaaa...","..aAAAaaaaaaaaAAAa..",".aAAAaaaaccaaaaAAAa.",".aAAaaaacCCcaaaaAAa.",".aaa.aaacCCcaaa.aaa.",".aaa.aaaaccaaaa.aaa.","aAAa.mmmmggmmmm.aAAa","aAAa..aaaaaaaa..aAAa","aaaa..aaa..aaa..aaaa"];
const LORD_LEGS=[["......aaa..aaa......",".....aaaa..aaaa.....",".....mmmm..mmmm....."],[".....aaa....aaa.....","....aaaa....aaaa....","....mmmm....mmmm...."]];
const LORD_ART=[{a:'#5a4a63',A:'#7d6a86',m:'#3a2f45',h:'#e8d3a0',e:'#ffd45e',c:'#c9602f',C:'#ff9b54',g:'#c9a24a'},{a:'#6b3540',A:'#a8504a',m:'#41202c',h:'#fff0c8',e:'#fff',c:'#ff9b3a',C:'#fff0a0',g:'#ffd45e'}].map(p=>LORD_LEGS.map(l=>sprite([...LORD_ROWS,...l],p)));
function drawLord(b){
  shadow(b.x,b.y,22,8);const im=LORD_ART[b.phase-1][(b.anim|0)%2],tell=b.state.startsWith('tell')||b.state==='roar';
  const jit=tell?((time*30|0)%2?1:-1):0,x=Math.round(b.x-im.width)+jit,y=Math.round(b.y-im.height*2+4);
  g.drawImage(b.flash>0||(tell&&(time*12|0)%5===0)?im.flash:im,x,y,im.width*2,im.height*2);
  if(tell&&b.state!=='roar')ctext('!',b.x,b.y-52,'#ff5747','#2b1a22',2);
  if(b.phase===2)for(let i=0;i<5;i++){const k=(time*1.2+i*.2)%1;R(g,i%2?'#ffd45e':'#ff7a3a',b.x+Math.sin(i*2.6+time)*18,b.y-10-k*36,2,2)}
}
function drawLordTells(){
  const C=CFG.lord,flash=(time*12|0)%2;
  g.save();g.beginPath();g.rect(ROOM.x0,ROOM.y0,400,272);g.clip();
  const ring=(x,y,r)=>{for(let a=0;a<TAU;a+=.07)R(g,flash?'#fff':'#ff5747',x+Math.cos(a)*r,y+Math.sin(a)*r,2,2)};
  for(const h of hazards){if(h.t<0)continue;const k=Math.min(1,h.t/h.tell);
    if(!h.done){g.globalAlpha=.3;disc(g,'#ff5747',h.x,h.y,h.r,h.r);g.globalAlpha=.45;disc(g,'#ff9b3a',h.x,h.y,h.r*k|0,h.r*k|0);g.globalAlpha=1;ring(h.x,h.y,h.r);R(g,'#ffd45e',h.x-2,h.y-(1-k)*120-4,4,7)}
    else{disc(g,'#ffd45e',h.x,h.y,h.r,h.r*.7|0);R(g,'#fff',h.x-3,h.y-26,6,26)}}
  for(const b of boars){if(!b.lord||b.dead||!b.state.startsWith('tell'))continue;const k=clamp(1-b.t/b.dur,0,1);
    if(b.state==='tellCleave'){const c=C.cleave;for(const[r,al]of[[c.r,.25],[c.r*k,.45]]){g.globalAlpha=al;g.fillStyle='#ff5747';g.beginPath();g.moveTo(b.x,b.y);g.arc(b.x,b.y,r,b.ang-c.half,b.ang+c.half);g.fill()}
      g.globalAlpha=1;for(let a=-c.half;a<=c.half;a+=.07)R(g,flash?'#fff':'#ff5747',b.x+Math.cos(b.ang+a)*c.r,b.y+Math.sin(b.ang+a)*c.r,2,2)}
    if(b.state==='tellSlam'){const r=C.slam.r;g.globalAlpha=.25;disc(g,'#ff5747',b.x,b.y,r,r);g.globalAlpha=.4;disc(g,'#ff5747',b.x,b.y,r*k|0,r*k|0);g.globalAlpha=1;ring(b.x,b.y,r)}
    if(b.state==='tellRing'){g.globalAlpha=.25+k*.25;g.fillStyle='#ff5747';g.beginPath();g.arc(b.x,b.y,C.ring.r,0,TAU);g.arc(b.x,b.y,C.slam.r,0,TAU,true);g.fill();g.globalAlpha=1;ring(b.x,b.y,C.slam.r);ring(b.x,b.y,C.ring.r)}
    if(b.state==='tellCharge'){const len=C.charge.speed*C.charge.time;for(let i=0;i<len;i+=4){g.globalAlpha=i<len*k?.6:.25;R(g,'#ff5747',b.x+b.cx*i-12,b.y+b.cy*i-7,24,14)}}
    g.globalAlpha=1}
  g.restore();
}
function drawLordBar(){
  if(!inVault()||P.dead||!started)return;const b=boars.find(o=>o.lord);if(!b||b.dead)return;
  hudBoss(tw(CFG.lord.name)<Math.min(170,VW-220)?CFG.lord.name:'CINDERHORN',b.hp/b.max,b.phase===2?'#ff7a3a':'#dc4b3e',b.phase===2?'#ffd45e':'#ff8a7a',b.phase===2?'#c0392b':'#8c3a30').mark(.5)}

function updateClearing(){const now=inClearing();if(now===wasIn)return;wasIn=now;shots=[];
  if(now&&!banner)banner={s:'GRIMTUSK\'S HOLLOW',t:0,small:true,col:'#ff9b7a'}}
function updateBoar(b,dt){
  if(b.lord)return updateLord(b,dt);
  if(b.boss)return updateBoss(b,dt);
  if(b.spit)return updateSpitter(b,dt);
  const C=CFG.boar;
  if(b.dead){b.rt-=dt;if(b.rt<=0&&Math.hypot(P.x-b.hx,P.y-b.hy)>60){Object.assign(b,newBoar(b.hx,b.hy));sparks(b.x,b.y-7,20,['#bdf6ff','#fff'])}return}
  b.inv=Math.max(0,b.inv-dt);b.flash=Math.max(0,b.flash-dt);knock(b,dt);
  if(dialog)return;
  b.t-=dt;const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1;
  if(!P.dead&&fields(P.x,P.y)&&d<C.sight)b.aggro=true;
  if(P.dead||d>C.sight*2.4||!fields(P.x,P.y))b.aggro=false;
  let sx=0,sy=0;
  switch(b.state){
    case'wander':
      if(b.aggro){b.state='chase';b.t=rand(.3,.9);num(b.x,b.y-22,'!','#ffb14a',true);break}
      if(b.t<=0){b.t=rand(.8,2.5);const a=Math.hypot(b.hx-b.x,b.hy-b.y)>60?Math.atan2(b.hy-b.y,b.hx-b.x):rand(0,TAU),go=Math.random()<.65;b.vx=go?Math.cos(a)*C.wander:0;b.vy=go?Math.sin(a)*C.wander:0}
      sx=b.vx;sy=b.vy;if(move(b,sx*dt,sy*dt)){b.vx*=-1;b.vy*=-1}break;
    case'chase':
      if(!b.aggro){b.state='wander';b.t=1;break}
      sx=dx/d*C.chase;sy=dy/d*C.chase;
      if(move(b,sx*dt,sy*dt))move(b,-dy/d*C.chase*dt,dx/d*C.chase*dt); // slide around obstacles
      if(b.t<=0&&d<54){b.state='windup';b.t=C.windup;b.cx=dx/d;b.cy=dy/d}break;
    case'windup':
      if(b.t>C.windup*.35){b.cx=dx/d;b.cy=dy/d}
      if(Math.random()<.3)dust(b.x-b.cx*8,b.y,1);
      sx=b.cx;if(b.t<=0){b.state='charge';b.t=C.charge;b.hit=false;beep(110,.2,'sawtooth',.04,60)}break;
    case'charge':
      sx=b.cx*C.chargeSpeed;sy=b.cy*C.chargeSpeed;dust(b.x,b.y,1);
      if(move(b,sx*dt,sy*dt)){b.state='stagger';b.t=1;shake=Math.max(shake,2);sparks(b.x+b.cx*9,b.y-6,10,['#fff','#ffd45e'],60)}
      if(b.t<=0){b.state='rest';b.t=C.rest}break;
    case'rest':case'stagger':
      if(b.t<=0){b.state=b.aggro?'chase':'wander';b.t=rand(.5,1.2)}break;
  }
  if(Math.abs(sx)>.1)b.face=sx>0?'r':'l';
  if(sx||sy)b.anim+=dt*(b.state==='charge'?16:b.state==='windup'?14:6);
  // contact
  if(!P.dead&&d<b.r+P.r+1&&b.state!=='stagger'){
    if(P.inv<=0){hurtPlayer(b.state==='charge'?C.dmg:Math.round(C.dmg/2),b.x,b.y);if(b.state==='charge'){b.state='rest';b.t=C.rest}}
  }
  // keep boars from stacking
  for(const o of boars)if(o!==b&&!o.dead){const ox=b.x-o.x,oy=b.y-o.y,od=Math.hypot(ox,oy);if(od<14&&od>0)move(b,ox/od*30*dt,oy/od*30*dt)}
}
function shadow(x,y,rx,ry=3){g.globalAlpha=.25;disc(g,'#1b2410',x,y,rx,ry);g.globalAlpha=1}
const heroArt=()=>window.Look?Look.art():armor?HERO_VEST:HERO;          // the hero with worn gear on
/* crafted weapons show at rest too: the hilt takes the colour of the blade or its temper */
const weaponTint=()=>window.Look?.edge()?'#ff8ab0':{fang:'#ff8a6a',ironleaf:'#a8ec8c',mistsaber:'#7fe8dc',streamsword:'#6fb8f0',dusksword:'#b9a8ff',spokesword:'#ffb48a'}[window.Equip?Equip.weaponId():'']||'#f0b541';
function drawSword(hx,hy,a,glow){const gc=glow==='gold'?'#ffd45e':'#7fe3f0';
  if(window.Classes?.own())return Classes.draw(hx,hy,a);
  const c=Math.cos(a),s=Math.sin(a);
  for(let i=2;i<13;i++){const x=hx+c*i,y=hy+s*i;if(glow){g.globalAlpha=.4;R(g,gc,x-2,y-2,5,5);g.globalAlpha=1}R(g,'#2b1a22',x-1,y-1,3,3)}
  for(let i=2;i<13;i++)R(g,glow?(glow==='gold'?'#fff6c2':'#dffcff'):i>10?'#fff':{mistsaber:'#a9f0ea',streamsword:'#9fd8ff',dusksword:'#d0c4ff',spokesword:'#ffd8c0',edge:'#ffc4d6',fang:'#ff8a6a',ironleaf:'#a8ec8c',starter:'#d8dde6'}[window.Equip?Equip.weaponId():inv.fang?'fang':sword?'ironleaf':'starter'],hx+c*i,hy+s*i,2,1);
  const temper=glow?0:window.Look?.edge()||0;      // Briarsteel edge: a pink line along the blade, with a bright tip once upgraded
  if(temper){for(let i=4;i<13;i++)R(g,temper>1?'#ff5f98':'#ff8ab0',hx+c*i-s,hy+s*i+c,2,1);if(temper>1)R(g,'#fff',hx+c*13-1,hy+s*13-1,2,2)}
  for(let i=-2;i<=2;i++)R(g,'#f0b541',hx+c*2-s*i,hy+s*2+c*i,2,2);
  R(g,'#6b3f2a',hx,hy,2,2);
}
function drawPlayer(){
  if(P.dead)return;
  shadow(P.x,P.y,6);
  const f=P.state==='walk'||P.state==='draw'||P.state==='cast'?(P.anim|0)%4:(P.state==='dodge'||P.state==='skill')?1:0, img=heroArt()[P.dir][f],hilt=weaponTint();
  const hx=Math.round(P.x),hy=Math.round(P.y)-8;
  let sa=null,glow=false;
  if(P.state==='attack'){const c=CFG.combo[P.step],flip=P.step===1?-1:1,k=clamp((P.t-c.w)/c.a,0,1);sa=P.aim+flip*(-c.arc+2*c.arc*(P.t<c.w?0:k))}
  else if(P.state==='charge'){sa=P.aim+Math.PI;glow=true}
  else if(P.state==='charge2'){sa=P.aim-CFG.sweep.half;glow='gold'}
  else if(P.state==='sweep'){sa=P.aim-CFG.sweep.half+2*CFG.sweep.half*clamp(P.t/CFG.sweep.time,0,1);glow='gold'}
  else if(P.state==='draw'||P.state==='cast'||P.state==='loose')sa=P.aim;
  else if(P.state==='skill'||P.state==='post'){sa=P.aim;glow=P.state==='skill'}
  const behind=sa!==null&&Math.sin(sa)<(window.Classes?.ranged()?-.8:-.2);
  if(behind)drawSword(hx,hy,sa,glow);
  const blink=P.inv>0&&P.state!=='dodge'&&P.state!=='skill'&&(time*14|0)%2;
  g.globalAlpha=blink?.35:1;
  const bob=P.state==='idle'&&(time*2|0)%2?1:0;
  const onBack=sa===null&&window.Classes?.own();if(onBack&&P.dir!=='up')Classes.rest(hx,hy);
  if(sa===null&&!onBack&&P.dir!=='up'){R(g,'#2b1a22',hx-8,hy-2,3,8);R(g,'#6b3f2a',hx-7,hy-1,1,6);R(g,hilt,hx-8,hy-3,3,2)}
  g.drawImage(P.state==='hurt'&&P.t<.1?img.flash:img,Math.round(P.x-img.width/2),Math.round(P.y-img.height+2+bob));
  if(onBack&&P.dir==='up')Classes.rest(hx,hy,true);
  if(sa===null&&!onBack&&P.dir==='up'){for(let i=0;i<9;i++){R(g,'#2b1a22',hx-5+i,hy-5+i,4,3)}for(let i=0;i<9;i++)R(g,i<3?hilt:'#8c5a32',hx-4+i,hy-4+i,2,1)}
  g.globalAlpha=1;
  if(sa!==null&&!behind)drawSword(hx,hy,sa,glow);
  if(P.state==='attack'){const c=CFG.combo[P.step];if(P.t>=c.w&&P.t<c.w+c.a+.07){
    const flip=P.step===1?-1:1,k=clamp((P.t-c.w)/c.a,0,1),fade=1-clamp((P.t-c.w-c.a)/.07,0,1);
    for(let u=Math.max(0,k-.75);u<=k;u+=.025){const a=P.aim+flip*(-c.arc+2*c.arc*u),lead=1-(k-u)/.75;g.globalAlpha=lead*fade;
      for(let rr=c.reach-7*lead;rr<c.reach+2;rr+=2)R(g,rr>c.reach-2?'#fff':P.step===2?'#ffd45e':'#cfeaff',hx+Math.cos(a)*rr,hy+Math.sin(a)*rr,2,2)}
    g.globalAlpha=1}}
  if(P.state==='sweep'){const S=CFG.sweep,k=clamp(P.t/S.time,0,1);
    for(let u=0;u<=k;u+=.012){const a=P.aim-S.half+2*S.half*u,lead=clamp(1-(k-u)/.85,0,1);if(!lead)continue;g.globalAlpha=lead;
      for(let r=S.range-20*lead;r<=S.range;r+=2)R(g,r>S.range-4?'#fff':r>S.range-11?'#ffe27a':'#e89b35',hx+Math.cos(a)*r,hy+Math.sin(a)*r,3,3)}
    g.globalAlpha=1}
  if(P.state==='post'){ctext('...',P.x,P.y-30,'#a8e6ff')}
}
function cursor(x,y,c){const b=Math.round(Math.sin(time*4)*1);for(let i=0;i<4;i++){R(g,'#2b1a22',x-i-1,y+b+i,i*2+3,1);R(g,'#2b1a22',x-i-1,y+b+7-i,i*2+3,1)}for(let i=0;i<3;i++){R(g,c,x-i,y+b+1+i,i*2+1,1);R(g,c,x-i,y+b+6-i,i*2+1,1)}}
function drawSpitter(b){
  shadow(b.x,b.y,9,3);const C=CFG.spitter,w=b.state==='windup',k=w?1-b.t/C.windup:0,jit=w&&k>.7?((time*30|0)%2?1:-1):0;
  const bob=Math.round(Math.sin(time*3+b.hx))*(w?0:1);
  g.drawImage(b.flash>0||(w&&k>.7&&(time*12|0)%2)?SPITS.flash:SPITS,Math.round(b.x-SPITS.width/2)+jit,Math.round(b.y-SPITS.height+2)+bob);
  if(w){g.globalAlpha=.35;disc(g,'#c58bff',b.x,b.y-9,3+k*6|0);g.globalAlpha=1;disc(g,'#e8ffb0',b.x+b.cx*7,b.y-8+b.cy*5,1+k*2|0)}
  cursor(Math.round(b.x),Math.round(b.y)-29,w?'#ff5747':b.aggro?'#ffa53d':'#c58bff');
  if(b.hp<b.max){const x=Math.round(b.x)-10,y=Math.round(b.y)-20;R(g,'#2b1a22',x-1,y-1,22,4);R(g,'#6b2a2a',x,y,20,2);R(g,'#8fdc5a',x,y,Math.ceil(20*b.hp/b.max),2)}
}
function drawShot(o){const x=Math.round(o.x),y=Math.round(o.y);shadow(x,y,3,1);
  for(let i=1;i<4;i++){g.globalAlpha=.5-i*.12;disc(g,'#c58bff',x-o.vx*i*.025,y-8-o.vy*i*.025,2)}g.globalAlpha=1;
  disc(g,'#2b1a22',x,y-8,4);disc(g,'#c58bff',x,y-8,3);R(g,'#e8ffb0',x-1,y-9,2,2)}
function drawBoss(b){
  shadow(b.x,b.y,23,8);const own=window.Foes?.art('grimtusk',b.anim),k=own?1:2,im=own?own[b.face==='r'?0:1]:BOSS_ART[b.face][(b.anim|0)%2],tell=b.state.startsWith('tell');
  const jit=tell?((time*30|0)%2?1:-1):0,x=Math.round(b.x-im.width*k/2)+jit,y=Math.round(b.y-im.height*k+4);
  g.drawImage(b.flash>0||(tell&&(time*12|0)%5===0)?im.flash:im,x,y,im.width*k,im.height*k);
  if(!own)for(const[ox,oy]of[[-10,-24],[-3,-27],[5,-25],[-16,-19]]){const mx=b.x+(b.face==='r'?ox:-ox)+jit;R(g,'#2b1a22',mx-1,b.y+oy-1,7,5);R(g,'#5f9140',mx,b.y+oy,5,3);R(g,'#b9d96a',mx+1,b.y+oy,2,1)}
  if(tell)ctext('!',b.x,b.y-46,'#ff5747','#2b1a22',2);
  if(b.state==='recover')for(let i=0;i<3;i++)R(g,'#ffd45e',b.x+Math.cos(time*7+i*2.1)*14,b.y-36+Math.sin(time*7+i*2.1)*4,2,2);
}
function drawBossTells(){
  for(const b of boars){if(!b.boss||b.dead)continue;const C=CFG.boss,flash=(time*12|0)%2;
    if(b.state==='tellCharge'){const len=C.charge.speed*C.charge.time,k=1-b.t/C.charge.tell;
      for(let i=0;i<len;i+=4){const x=b.x+b.cx*i,y=b.y+b.cy*i;if(x<ARENA.x0||x>ARENA.x1||y<ARENA.y0||y>ARENA.y1)break;g.globalAlpha=i<len*k?.6:.25;R(g,'#ff5747',x-12,y-7,24,14)}}
    if(b.state==='tellSlam'){const k=1-b.t/C.slam.tell,r=C.slam.radius;g.globalAlpha=.25;disc(g,'#ff5747',b.x,b.y,r,r);g.globalAlpha=.4;disc(g,'#ff5747',b.x,b.y,r*k|0,r*k|0);g.globalAlpha=1;
      for(let a=0;a<TAU;a+=.07)R(g,flash?'#fff':'#ff5747',b.x+Math.cos(a)*r,b.y+Math.sin(a)*r,2,2)}
    if(b.state==='tellBurst'){g.globalAlpha=.75;for(let n=0;n<8;n++){const a=b.rot+n*TAU/8;for(let i=26;i<150;i+=8){const x=b.x+Math.cos(a)*i,y=b.y+Math.sin(a)*i;if(blocked(x,y,2)||y>ARENA.y1)break;R(g,'#ff5747',x-1,y-1,3,3)}}}
    g.globalAlpha=1}
  if(slamFx){const k=slamFx.t/.35;g.globalAlpha=1-k;for(let a=0;a<TAU;a+=.05)R(g,'#fff3d6',slamFx.x+Math.cos(a)*CFG.boss.slam.radius*(.4+k*.8),slamFx.y+Math.sin(a)*CFG.boss.slam.radius*(.4+k*.8),3,3);g.globalAlpha=1}
}
function drawBossBar(){
  if(!inClearing()||P.dead||!started)return;const b=boars.find(o=>o.boss),name=CFG.boss.name;
  if(b.dead){tiny(Math.round(VW/2),3,()=>{ctext(name+' RETURNS IN '+Math.ceil(Math.max(0,b.rt))+'S',0,3,'#ffb0a0');ctext('TIMES DEFEATED: '+gk,0,11,'#fff8e7')});return}
  hudBoss(name+(b.hp<b.max/2?'  - ENRAGED':''),b.hp/b.max,'#dc4b3e','#ff8a7a','#8c3a30')}
function drawBoar(b){
  if(b.lord)return drawLord(b);
  if(b.boss)return drawBoss(b);
  if(b.spit)return drawSpitter(b);
  shadow(b.x,b.y,11,4);
  const img=BOARS[b.face][(b.anim|0)%2];
  const jit=b.state==='windup'?((time*30|0)%2?1:-1):0;
  g.drawImage(b.flash>0||(b.state==='windup'&&(time*10|0)%2)?img.flash:img,Math.round(b.x-img.width/2)+jit,Math.round(b.y-img.height+2));
  const col=b.state==='windup'||b.state==='charge'?'#ff5747':b.aggro?'#ffa53d':'#7ee06a';
  cursor(Math.round(b.x),Math.round(b.y)-29,col);
  if(b.hp<b.max){const x=Math.round(b.x)-10,y=Math.round(b.y)-20;R(g,'#2b1a22',x-1,y-1,22,4);R(g,'#6b2a2a',x,y,20,2);R(g,'#8fdc5a',x,y,Math.ceil(20*b.hp/b.max),2)}
  if(b.state==='stagger'&&b.t>.5)for(let i=0;i<3;i++)R(g,'#ffd45e',b.x+Math.cos(time*7+i*2.1)*8,b.y-19+Math.sin(time*7+i*2.1)*3,2,2);
}
