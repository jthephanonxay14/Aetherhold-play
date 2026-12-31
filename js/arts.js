"use strict";
/* arts.js: 14 more skills for every class, 12 active and 2 passive. Load AFTER mastery.js and BEFORE camera.js.
   ROWS holds names, levels, damage, cooldown, cost and text (added to DEF of skills.js). CAST says what each one does, with the few building blocks below it.
   The same code also shows the skills of friends: then c.mine is false, and nothing hits, heals or moves anybody. See ghost().
   Nothing here is saved. quiet() clears everything on a class change, on death and after waking up. */
window.Arts=(function(){
const O='#2b1a22',f2=window.floor2,S_='swordsman',A_='archer',M_='mage',H_='healer';
/* cls, branch, name, level, damage (0 = none), cooldown, stamina, text, more */
const ROWS={
  galeCutter:[S_,0,'GALE CUTTER',5,26,7,20,'Send a blade of wind forward. It cuts every foe on its way.'],
  windStep:[S_,2,'WIND STEP',6,0,6,15,'Slip forward out of reach. Your next swing within 3s hits 70% harder.',{up:'-8% COOLDOWN'}],
  risingFang:[S_,0,'RISING FANG',7,38,8,22,'One heavy blow upward, close in front of you. Hits half as hard again on a foe that is slowed, stunned, bleeding or burning.'],
  bulwark:[S_,1,'BULWARK',8,0,18,25,r=>`For 5s you take ${40+3*r}% less damage, and blows do not push you.`,{up:'-3% TAKEN, -8% CD'}],
  bladeDance:[S_,0,'BLADE DANCE',9,11,12,30,'Six quick cuts all around you while you keep moving and swinging.',{n:6}],
  moonReturn:[S_,2,'MOON RETURN',10,20,9,22,'Throw a spinning blade. It comes back to you and hits both ways.',{n:2}],
  groundRend:[S_,0,'GROUND REND',11,34,11,28,'Split the ground ahead of you, step by step. SLOW 2.5s.'],
  ironBanner:[S_,1,'IRON BANNER',12,0,26,30,'Plant a banner for 10s. You and friends near it deal 15% more damage and take 15% less.',{up:'-8% COOLDOWN'}],
  battleCry:[S_,1,'BATTLE CRY',13,0,20,0,'You and friends near you get 45 stamina back. Foes near you are SLOWED for 4s.',{up:'-8% COOLDOWN'}],
  sevenSteps:[S_,0,'FIVE STEPS',15,22,16,36,'Step from foe to foe, up to five blows. Nothing hits you on the way.',{n:5}],
  bloodOath:[S_,2,'BLOOD OATH',16,0,24,20,r=>`Give 10% of your HP. For 10s your swings hit ${25+5*r}% harder and each one that lands heals 1%.`,{up:'+5% DAMAGE, -8% CD'}],
  heavenDivide:[S_,0,'HEAVEN DIVIDE',20,125,27,50,'Draw back for a moment, then cut everything in a long line in front of you. Being hit breaks it.'],
  momentum:[S_,2,'MOMENTUM',11,0,0,0,r=>`Every swing that lands adds ${(2+.5*r)}% damage, up to five times. It fades 3s after your last one.`,{passive:1,up:'+0.5% PER HIT'}],
  lastStand:[S_,1,'LAST STAND',18,0,0,0,r=>`Below 35% HP you take ${20+3*r}% less damage and deal 10% more.`,{passive:1,up:'-3% DAMAGE TAKEN'}],

  closeVolley:[A_,0,'CLOSE VOLLEY',5,8,8,22,'Seven arrows at once, close in front of you. Best when the foe is right there.',{n:7}],
  tailwind:[A_,2,'TAILWIND',6,0,17,20,'For 6s you move 25% faster and draw your bow in two thirds of the time.',{up:'-8% COOLDOWN'}],
  emberArrow:[A_,0,'EMBER ARROW',7,24,8,22,'An arrow that bursts where it hits. BURN: 9 damage a second for 4s.'],
  smokeVeil:[A_,1,'SMOKE VEIL',8,0,18,25,'Smoke for 5s. Inside it you and friends take half damage and move faster.',{up:'-8% COOLDOWN'}],
  skyNail:[A_,0,'SKY NAIL',9,44,12,30,'One great arrow comes straight down where you point. STUN 0.8s. Bosses only 0.5s.'],
  ricochet:[A_,0,'RICOCHET',10,22,9,24,'The arrow jumps from foe to foe, up to five times.',{need:1}],
  thornField:[A_,1,'THORN FIELD',12,6,15,28,'Thorns cover the ground where you point for 8s. They hurt twice a second and SLOW.'],
  falcon:[A_,2,'FALCON',13,15,24,30,'A falcon flies with you for 12s and strikes a foe near you every second.'],
  arrowTower:[A_,1,'ARROW TOWER',15,12,22,34,'Set up a small tower for 10s. It shoots at the nearest foe.'],
  crosswind:[A_,2,'CROSSWIND',16,20,12,28,'A wall of wind rolls forward, carries foes far away and stops their shots. SLOW 2s.'],
  moonVolley:[A_,0,'MOON VOLLEY',18,14,17,40,'Eight pale arrows rise and find foes by themselves.',{n:8}],
  starPiercer:[A_,0,'STARPIERCER',20,130,27,50,'Draw deep for a moment, then shoot through everything in a long line. Being hit breaks it.'],
  farSight:[A_,2,'FAR SIGHT',11,0,0,0,r=>`Everything you do to a foe more than 90 steps away hits ${10+3*r}% harder.`,{passive:1,up:'+3% DAMAGE'}],
  secondQuiver:[A_,1,'SECOND QUIVER',18,0,0,0,r=>`${12+4*r}% chance that a skill is ready again at once.`,{passive:1,up:'+4% CHANCE'}],

  starDarts:[M_,0,'STAR DARTS',5,9,7,20,'Five darts of light that find foes by themselves.',{n:5}],
  shellBurst:[M_,1,'GLASS SHELL',6,30,14,25,'A shield worth 20% of your max HP for 5s. Then it bursts and hits all around you.'],
  flameWall:[M_,0,'FLAME WALL',7,7,13,28,'A wall of fire across your aim for 6s. It hurts twice a second. BURN 2s.'],
  iceLance:[M_,0,'ICE LANCE',9,30,8,24,'A long spike of ice through every foe in a line. Hits half as hard again on a foe that is slowed.'],
  thunderCloud:[M_,0,'THUNDER CLOUD',10,14,15,32,'A cloud where you point for 6s. Its lightning strikes the foes under it.'],
  blizzard:[M_,1,'BLIZZARD',11,7,16,34,'Snow and ice where you point for 6s. It hurts twice a second and SLOWS.'],
  repulse:[M_,1,'REPULSE',12,20,11,24,'Push every foe near you far away. Enemy shots near you are gone.'],
  timeSlip:[M_,2,'TIME SLIP',13,0,26,30,r=>`Go back to where you stood 3s ago. HP you lost since then comes back, up to ${35+5*r}% of your max HP.`,{up:'+5% HP, -8% CD'}],
  manaSurge:[M_,2,'MANA SURGE',15,0,34,0,'For 8s your other skills come back twice as fast and your stamina keeps flowing.',{up:'-8% COOLDOWN'}],
  meteor:[M_,0,'METEOR',16,88,21,45,'A great rock falls where you point. It is slow to land, hits very hard and leaves the ground burning.'],
  prismRay:[M_,2,'PRISM RAY',18,8,19,40,'A ray of light that follows your aim for 1.8s and burns through everyone in it. Damage is for each touch. Being hit ends it.'],
  supernova:[M_,0,'SUPERNOVA',20,120,29,50,'Gather all your light for a moment, then let it out in every direction. Being hit breaks it.'],
  staticSkin:[M_,1,'STATIC SKIN',11,0,0,0,r=>`A blow you take sends ${18+5*r} damage and SLOW 2s back to foes near you. Once every 3s.`,{passive:1,up:'+5 DAMAGE'}],
  clearMind:[M_,2,'CLEAR MIND',18,0,0,0,r=>`Skills hit ${12+3*r}% harder while more than half of your stamina is left.`,{passive:1,up:'+3% DAMAGE'}],

  lanternToss:[H_,0,'LANTERN TOSS',5,24,7,20,'Throw a burning lantern where you point. BURN: 9 damage a second for 3s.'],
  kindWord:[H_,1,'KIND WORD',6,0,17,32,r=>`You and friends near you get ${15+3*r}% of your max HP back.`,{up:'+3% HEAL, -8% CD'}],
  mercyStep:[H_,2,'MERCY STEP',8,0,9,18,r=>`Slip forward out of reach. You and friends near where you land heal ${6+2*r}%.`,{up:'+2% HEAL, -8% CD'}],
  dawnSpears:[H_,0,'SPEARS OF DAWN',9,16,10,26,'Five spears of light fall in a row along your aim.',{n:5}],
  warmCloak:[H_,1,'WARM CLOAK',10,0,22,30,r=>`A shield worth ${15+4*r}% of max HP for you and every friend near you. Lasts 8s.`,{up:'+4% SHIELD, -8% CD'}],
  lightChains:[H_,2,'CHAINS OF LIGHT',11,20,12,28,'Chains leap from the foe you point at to three more. SLOW 4s.',{need:1}],
  halo:[H_,0,'HALO',12,20,9,24,'Throw a ring of light. It comes back to you, hits both ways and heals 2% for each foe.',{n:2}],
  blessing:[H_,2,'BLESSING',13,0,26,30,'You and friends near you deal 15% more damage for 10s.',{up:'-8% COOLDOWN'}],
  spirit:[H_,1,'GUARDIAN SPIRIT',15,12,27,34,'A small light stays with you for 12s. It heals 1.5% a second and strikes a foe near you.'],
  sunHammer:[H_,0,'SUN HAMMER',16,70,17,40,'A hammer of light falls where you point. STUN 0.8s. Bosses only 0.5s.'],
  holyGround:[H_,0,'HOLY GROUND',18,10,23,40,'The ground around you shines for 8s. It hurts foes twice a second and heals you and friends 2% a second.'],
  daybreak:[H_,0,'DAYBREAK',20,95,36,50,'Hold the light for a moment, then let the sun rise. Hits all around you and heals you and friends 25%. Being hit breaks it.'],
  kindHands:[H_,1,'KIND HANDS',11,0,0,0,r=>`Your skills heal ${12+5*r}% more, you and your friends.`,{passive:1,up:'+5% HEALING'}],
  steadfast:[H_,2,'STEADFAST',18,0,0,0,r=>`Above 70% HP you take ${10+3*r}% less damage.`,{passive:1,up:'-3% DAMAGE TAKEN'}]};
for(const[id,[cls,br,name,lv,d,cd,sta,fx,more={}]]of Object.entries(ROWS))Skills.DEF[id]={cls,br,name,lv,...(d?{dmg:()=>d}:{}),cd:()=>cd,sta,fx,art:1,...more};
const rank=id=>Skills.rank(id),has=id=>Skills.has(id),dmg=id=>Skills.dmgOf(id);

/* ---------- what is going on ----------
   live: everything that lasts, each with c = who cast it. rings, lines: short pictures. busy: what the player is doing: a dash, a held breath, a row of steps, a ray */
let live=[],rings=[],lines=[],busy=null,buffs={},stacks=0,stackT=0,fed=null,past=[],pastT=0,zapT=0,clock=0;
function quiet(){live=[];rings=[];lines=[];busy=null;buffs={};stacks=0;past=[];if(P.state==='art')P.state='idle'}
const add=(c,o)=>{live.push({c,t:0,...o});if(live.length>90)live.shift();return o};
const ring=(x,y,r,col,dur=.35,a=0,half=Math.PI)=>{rings.push({x,y,r,col,t:0,dur,a,half});if(rings.length>60)rings.shift()};
const line=(x,y,x2,y2,col,dur=.3,w=4)=>lines.push({x,y,x2,y2,col,t:0,dur,w});
const snd=(c,...a)=>{if(c.mine)beep(...a)},shock=(c,n)=>{if(c.mine||Math.hypot(c.who.x-P.x,c.who.y-P.y)<150)shake=Math.max(shake,c.mine?n:n*.5)};
const here=(x,y)=>Classes.zoneOf(x,y)===Classes.zoneOf(P.x,P.y);
const foes=(c,x,y,r,fn)=>{if(c.mine)for(const e of[...boars])if(!e.dead&&!e.hid&&Math.hypot(e.x-x,e.y-y)<r+e.r*.6&&here(e.x,e.y))fn(e,Math.atan2(e.y-y,e.x-x))};
const near=(c,x,y,r,skip)=>boars.filter(e=>!e.dead&&!e.prop&&!e.hid&&!skip?.has(e)&&Math.hypot(e.x-x,e.y-y)<r+e.r&&(!c.mine||here(e.x,e.y))).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
/* one real blow, and a light touch that hurts but stops nobody */
const blow=(e,n,kb,a,type,dur)=>{if(Classes.ranged())e.shot=3;Skills.strike(e,n,kb,a,type,dur,true)};
const touch=(e,n,a,type,dur)=>Classes.zap(e,n,0,a,{soft:true,type,dur});
const weak=e=>e.fx&&Object.keys(e.fx).length>0;
const chest=e=>e.y-(e.boss||e.lord||e.boss2?16:8);
/* something good for you and the friends near a spot. Each one works it out with their own HP */
const care=k=>k*(has('kindHands')?1.12+.05*rank('kindHands'):1);
function aid(c,x,y,r,o){if(!c.mine)return;if(o.heal)o={...o,heal:care(o.heal)};if(Math.hypot(P.x-x,P.y-y)<r)take(o);
  if(window.Together?.linked)for(const m of Together.everyone())if(m!==P&&!m.dead&&Math.hypot(m.x-x,m.y-y)<r)Together.aid(m.id,o)}
function take(o){if(P.dead||!o)return;const n=(v,top)=>Number.isFinite(v)?clamp(v,0,top):0;
  if(n(o.heal,.6))Classes.heal(n(o.heal,.6));if(n(o.shield,.6))Classes.guard(n(o.shield,.6));if(n(o.sta,100))P.sta=Math.min(100,P.sta+n(o.sta,100));if(Object.hasOwn(BUFF,o.buff||''))buff(o.buff,n(o.time,15));
  if(!o.still)ring(P.x,P.y-6,20,o.heal?'#a5e27a':'#ffe9a0',.4)}
/* deal, take, speed: factors. swing: only your own swings */
const BUFF={banner:{deal:1.15,take:.85,col:'#ff8a6a'},bulwark:{col:'#c3d4ee'},veil:{take:.5,speed:1.12,col:'#b8b4c4'},oath:{col:'#ff5a6a'},wind:{speed:1.25,col:'#a5e27a'},bless:{deal:1.15,col:'#ffd45e'},surge:{col:'#b184ff'},step:{col:'#8fd8ff'}};
const buff=(id,t)=>{buffs[id]=Math.max(buffs[id]||0,t)},on=id=>buffs[id]>0;

/* ---------- building blocks ---------- */
/* zone: a place, or a circle around you, that does something every now and then */
const zone=(c,x,y,r,life,every,o)=>add(c,{k:'zone',x,y,r,life,every,n:every*.5,...o});
/* drop: something comes down after a warning */
const drop=(c,x,y,r,wait,style,col,fn)=>add(c,{k:'drop',x,y,r,wait,style,col,fn});
/* wave: rolls forward and hits everyone once */
const wave=(c,a,v,life,w,col,fn,o)=>add(c,{k:'wave',x:c.who.x+Math.cos(a)*8,y:c.who.y-7+Math.sin(a)*8,a,v,life,w,col,fn,hit:new Set(),...o});
/* disc: flies out and comes back */
const disk=(c,a,style,fn)=>add(c,{k:'disc',x:c.who.x,y:c.who.y-8,a,style,fn,hit:new Set(),back:false});
/* dart: finds a foe by itself */
const dart=(c,x,y,a,col,fn,wait=0)=>add(c,{k:'dart',x,y,a,col,fn,wait,life:1.7});
/* pal: something small that acts for you every so often */
const pal=(c,x,y,style,life,every,reach,fn,o)=>add(c,{k:'pal',x,y,style,life,every,n:.4,reach,fn,...o});
const act=o=>{P.state='art';P.t=0;busy=o};
/* hold: a held breath before a great blow. Being hit breaks it, and gives half of the wait back */
function hold(c,id,dur,col,fn){add(c,{k:'hold',life:dur,col});if(c.mine){act({k:'hold',id,t:dur,fn});beep(180,dur,'sine',.05,420)}else setTimeout(()=>{if(!c.who.dead)fn()},dur*1000)}
function dash(c,a,v,dur,end){if(!c.mine)return;act({k:'dash',a,v,t:dur,end});P.inv=Math.max(P.inv,dur+.12);P.kx=P.ky=0;dust(P.x,P.y,8);sfx.dodge()}
/* everything within a long strip */
function strip(c,a,len,w,fn){const x=c.who.x,y=c.who.y-7,C=Math.cos(a),N=Math.sin(a);if(c.mine)for(const e of[...boars]){if(e.dead||e.hid||!here(e.x,e.y))continue;const dx=e.x-x,dy=chest(e)-y,f=dx*C+dy*N,s=Math.abs(-dx*N+dy*C);if(f>-e.r&&f<len+e.r&&s<w+e.r*.8)fn(e,a)}}

const CAST={
  /* swordsman */
  galeCutter(c){wave(c,c.a,270,.52,13,'#a9e8f4',(e,a)=>blow(e,dmg('galeCutter'),110,a));ring(c.who.x,c.who.y-6,30,'#a9e8f4',.2,c.a,1);snd(c,760,.2,'sine',.06,-380)},
  windStep(c){dash(c,c.a,300,.2,()=>{buff('step',3);fed=null});if(c.mine){for(let i=0;i<4;i++)ghosts.push({x:P.x,y:P.y,dir:P.dir,t:i*-.03,blue:true})}},
  risingFang(c){const{x,y}=c.who;ring(x,y-6,36,'#ffb45e',.26,c.a,.75);ring(x,y-10,24,'#fff',.2,c.a,.75);sparks(x+Math.cos(c.a)*20,y-10+Math.sin(c.a)*20,18,['#ffb45e','#fff'],140);shock(c,5);snd(c,240,.22,'sawtooth',.06,700);
    if(c.mine)Skills.area(36,.8,c.a,(e,a)=>blow(e,dmg('risingFang')*(weak(e)?1.5:1),170,a))},
  bulwark(c){if(c.mine)buff('bulwark',5);ring(c.who.x,c.who.y-6,24,'#c3d4ee',.45);snd(c,150,.4,'triangle',.08,60)},
  bladeDance(c){zone(c,c.who.x,c.who.y,40,1.5,.25,{n:.05,follow:1,style:'cuts',col:'#d8e6ff',hit(e,a){touch(e,dmg('bladeDance'),a)},beat(z){ring(z.x,z.y-6,38,'#d8e6ff',.2,clock*9,.9);snd(c,900+Math.random()*200,.06,'sawtooth',.03,-400)}})},
  moonReturn(c){disk(c,c.a,'blade',(e,a)=>blow(e,dmg('moonReturn'),40,a));snd(c,520,.35,'triangle',.05,260)},
  groundRend(c){const{x,y}=c.who,seen=new Set();for(let i=0;i<5;i++)drop(c,x+Math.cos(c.a)*(24+i*24),y+Math.sin(c.a)*(24+i*24),19,.08+i*.08,'rock','#e8c58a',(e,a)=>{if(seen.has(e))return;seen.add(e);blow(e,dmg('groundRend'),90,a,'slow',2.5)});shock(c,5);snd(c,80,.5,'square',.07,-30)},
  ironBanner(c){const{x,y}=c.who;zone(c,x,y,62,10,.5,{n:0,style:'banner',col:'#ff8a6a',beat(){aid(c,x,y,62,{buff:'banner',time:.8,still:1})}});dust(x,y,10);snd(c,196,.5,'triangle',.07,98)},
  battleCry(c){const{x,y}=c.who;ring(x,y-6,80,'#ffd45e',.5);ring(x,y-6,54,'#fff',.4);aid(c,x,y,110,{sta:45});foes(c,x,y,78,(e)=>{if(!e.prop)Skills.apply(e,'slow',4)});shock(c,5);snd(c,130,.6,'sawtooth',.08,90)},
  sevenSteps(c){if(c.mine){act({k:'steps',n:5,t:0,hit:new Set()});P.inv=Math.max(P.inv,1.1)}ring(c.who.x,c.who.y-6,26,'#8fd8ff',.3)},
  bloodOath(c){if(c.mine){P.hp=Math.max(1,P.hp-Math.round(P.max*.1));buff('oath',10)}ring(c.who.x,c.who.y-6,26,'#ff5a6a',.5);sparks(c.who.x,c.who.y-9,20,['#ff5a6a','#c0392b'],80);snd(c,110,.5,'sawtooth',.06,60)},
  heavenDivide(c){hold(c,'heavenDivide',.75,'#fff3b0',()=>{const{x,y}=c.who,a=c.mine?P.aim:c.a,X=x+Math.cos(a)*170,Y=y-7+Math.sin(a)*170;line(x,y-7,X,Y,'#ffd45e',.45,11);line(x,y-7,X,Y,'#fff',.35,5);ring(x,y-6,40,'#fff3b0',.35,a,.8);shock(c,10);snd(c,90,.6,'square',.1,-40);snd(c,1300,.4,'triangle',.06,-900);strip(c,a,170,16,(e,a)=>blow(e,dmg('heavenDivide'),260,a))})},
  /* archer */
  closeVolley(c){if(c.mine)for(let i=-3;i<=3;i++)Classes.shoot({a:c.a+i*.13,dmg:dmg('closeVolley'),v:420,range:78,kb:70,soft:i!==0,col:'#ffd45e'});shock(c,4);dust(c.who.x,c.who.y,6);snd(c,420,.16,'square',.06,-200)},
  tailwind(c){if(c.mine)buff('wind',6);ring(c.who.x,c.who.y-6,26,'#a5e27a',.45);snd(c,620,.35,'sine',.05,500)},
  emberArrow(c){if(c.mine)Classes.shoot({a:c.a,dmg:dmg('emberArrow'),v:350,range:160,kb:130,r:30,big:true,type:'burn',dur:4,col:'#ff9b3a'});snd(c,520,.18,'sawtooth',.045,-260)},
  smokeVeil(c){const{x,y}=c.who;zone(c,x,y,44,5,.4,{n:0,style:'smoke',col:'#b8b4c4',beat(){aid(c,x,y,44,{buff:'veil',time:.6,still:1})}});dust(x,y,30,'#b8b4c4');snd(c,260,.4,'sine',.05,-160)},
  skyNail(c){const s=c.s;drop(c,s.x,s.y,28,.6,'nail','#7fe3f0',(e,a)=>blow(e,dmg('skyNail'),120,a,'stun',.8));snd(c,1500,.6,'sine',.045,-1100)},
  ricochet(c){leap(c,'ricochet',5,.11,'#ffd45e',e=>blow(e,dmg('ricochet'),50,rand(0,TAU)));snd(c,900,.12,'triangle',.06,-400)},
  thornField(c){const s=c.s;zone(c,s.x,s.y,42,8,.5,{style:'thorns',col:'#8cc152',hit(e,a){touch(e,dmg('thornField'),a,'slow',1)}});snd(c,300,.25,'sawtooth',.04,-120)},
  falcon(c){pal(c,c.who.x,c.who.y-40,'falcon',12,1,130,(o,e)=>{line(o.x,o.y,e.x,chest(e),'#e8d9b8',.22,3);if(c.mine)touch(e,dmg('falcon'),Math.atan2(e.y-o.y,e.x-o.x));snd(c,1700,.09,'triangle',.03,-500)},{follow:1});snd(c,1500,.3,'triangle',.045,500)},
  arrowTower(c){const{x,y}=c.who;pal(c,x+Math.cos(c.a)*18,y+Math.sin(c.a)*14,'tower',10,.7,150,(o,e)=>{const a=Math.atan2(chest(e)-o.y+18,e.x-o.x);line(o.x,o.y-18,e.x,chest(e),'#ffe9a0',.16,2);if(c.mine){e.shot=3;touch(e,dmg('arrowTower'),a)}snd(c,640,.07,'triangle',.035,-250)});dust(x,y,8);snd(c,180,.3,'square',.05,60)},
  crosswind(c){wave(c,c.a,190,.8,34,'#c8f0d8',(e,a)=>blow(e,dmg('crosswind'),e.boss||e.lord||e.boss2?60:360,a,'slow',2),{sweep:1});snd(c,300,.7,'sine',.07,300)},
  moonVolley(c){for(let i=0;i<8;i++)dart(c,c.who.x,c.who.y-10,-Math.PI/2+(i-3.5)*.34,'#cfe0ff',(e,a)=>touch(e,dmg('moonVolley'),a),i*.07);snd(c,1100,.5,'sine',.05,400)},
  starPiercer(c){hold(c,'starPiercer',.7,'#7fe3f0',()=>{const{x,y}=c.who,a=c.mine?P.aim:c.a,X=x+Math.cos(a)*215,Y=y-7+Math.sin(a)*215;line(x,y-7,X,Y,'#7fe3f0',.5,8);line(x,y-7,X,Y,'#fff',.4,4);ring(x+Math.cos(a)*14,y-7+Math.sin(a)*14,18,'#fff',.3);shock(c,8);snd(c,1700,.5,'triangle',.08,-1400);strip(c,a,215,11,(e,a)=>blow(e,dmg('starPiercer'),240,a))})},
  /* mage */
  starDarts(c){for(let i=0;i<5;i++)dart(c,c.who.x,c.who.y-10,c.a+(i-2)*.5,'#d9c2ff',(e,a)=>touch(e,dmg('starDarts'),a),i*.06);snd(c,980,.3,'sine',.05,500)},
  shellBurst(c){if(c.mine)Classes.guard(.2);add(c,{k:'fuse',life:5,follow:1,col:'#8fd8ff',fn(o){ring(o.x,o.y-6,52,'#8fd8ff',.4);ring(o.x,o.y-6,34,'#fff',.3);shock(c,5);snd(c,900,.35,'triangle',.06,-600);foes(c,o.x,o.y,50,(e,a)=>blow(e,dmg('shellBurst'),170,a))}});snd(c,760,.4,'sine',.05,380)},
  flameWall(c){const s=c.s,u=Math.atan2(s.y-c.who.y,s.x-c.who.x)+Math.PI/2;for(let i=-3;i<=3;i++)zone(c,s.x+Math.cos(u)*i*15,s.y+Math.sin(u)*i*15,13,6,.5,{n:.1+Math.abs(i)*.03,style:'fire',col:'#ff9b3a',once:c,hit(e,a){if(e.wallT>clock)return;e.wallT=clock+.45;touch(e,dmg('flameWall'),a,'burn',2)}});snd(c,200,.6,'sawtooth',.05,160)},
  iceLance(c){wave(c,c.a,460,.42,7,'#c8f0ff',(e,a)=>blow(e,dmg('iceLance')*(e.fx?.slow?1.5:1),90,a),{lance:1});snd(c,1500,.25,'triangle',.05,-700)},
  thunderCloud(c){const s=c.s;pal(c,s.x,s.y,'cloud',6,.55,58,(o,e)=>{line(e.x+rand(-6,6),o.y-52,e.x,chest(e),'#fff6a8',.2,4);sparks(e.x,chest(e),6,['#fff6a8','#fff'],80);if(c.mine)touch(e,dmg('thunderCloud'),rand(0,TAU));snd(c,1300,.1,'sawtooth',.035,-1000)},{any:1});snd(c,90,.7,'square',.05,-20)},
  blizzard(c){const s=c.s;zone(c,s.x,s.y,54,6,.5,{style:'snow',col:'#c8f0ff',hit(e,a){touch(e,dmg('blizzard'),a,'slow',1.2)}});snd(c,1300,.7,'triangle',.04,-700)},
  repulse(c){const{x,y}=c.who;ring(x,y-6,64,'#b184ff',.45);ring(x,y-6,44,'#fff',.35);shock(c,6);snd(c,220,.4,'sine',.09,500);foes(c,x,y,60,(e,a)=>blow(e,dmg('repulse'),e.boss||e.lord||e.boss2?80:420,a));
    if(c.mine)for(const l of[shots,f2.state.shots])for(let i=l.length-1;i>=0;i--)if(Math.hypot(l[i].x-x,l[i].y-y)<80){sparks(l[i].x,l[i].y,5,['#b184ff','#fff'],60);l.splice(i,1)}},
  timeSlip(c){if(!c.mine){ring(c.who.x,c.who.y-6,24,'#b184ff',.4);return}const q=past.find(q=>Math.hypot(q.x-P.x,q.y-P.y)<300&&!blocked(q.x,q.y,4))||{x:P.x,y:P.y,hp:P.hp};ring(P.x,P.y-6,24,'#b184ff',.4);for(let i=0;i<6;i++)ghosts.push({x:P.x+(q.x-P.x)*i/6,y:P.y+(q.y-P.y)*i/6,dir:P.dir,t:-i*.03,blue:true});
    P.x=q.x;P.y=q.y;P.kx=P.ky=0;P.inv=Math.max(P.inv,.6);const h=Math.min(Math.max(0,Math.round(q.hp-P.hp)),Math.round(P.max*(.35+.05*rank('timeSlip'))));if(h>0){P.hp=Math.min(P.max,P.hp+h);num(P.x,P.y-24,'+'+h,'#8fdc5a',true)}ring(P.x,P.y-6,30,'#d9c2ff',.5);past=[];beep(900,.4,'sine',.06,-600)},
  manaSurge(c){if(c.mine)buff('surge',8);ring(c.who.x,c.who.y-6,30,'#b184ff',.5);snd(c,440,.6,'sine',.06,660)},
  meteor(c){const s=c.s;drop(c,s.x,s.y,56,1.25,'meteor','#ff7a3a',(e,a)=>blow(e,dmg('meteor'),260,a)).after=()=>{shock(c,12);snd(c,55,.8,'square',.1,-20);zone(c,s.x,s.y,44,3.5,.5,{style:'fire',col:'#ff9b3a',hit(e,a){touch(e,dmg('meteor')*.05,a,'burn',1.5)}})};snd(c,1000,1.2,'sine',.05,-800)},
  prismRay(c){add(c,{k:'ray',life:1.8,follow:1});if(c.mine)act({k:'ray',t:1.8,n:0});snd(c,700,1.6,'sine',.05,300)},
  supernova(c){hold(c,'supernova',.95,'#d9c2ff',()=>{const{x,y}=c.who;for(const[r,k,d]of[[96,'#b184ff',.6],[72,'#fff',.5],[44,'#ffd45e',.4]])ring(x,y-6,r,k,d);sparks(x,y-8,60,['#b184ff','#fff','#ffd45e'],220);shock(c,12);snd(c,60,.9,'square',.1,-20);snd(c,1400,.6,'triangle',.06,-1000);foes(c,x,y,92,(e,a)=>blow(e,dmg('supernova'),300,a))})},
  /* healer */
  lanternToss(c){const s=c.s;drop(c,s.x,s.y,32,.45,'lantern','#ffb45e',(e,a)=>blow(e,dmg('lanternToss'),110,a,'burn',3));snd(c,420,.3,'triangle',.05,260)},
  kindWord(c){const{x,y}=c.who;ring(x,y-6,80,'#a5e27a',.6);ring(x,y-6,50,'#fff',.45);aid(c,x,y,100,{heal:.15+.03*rank('kindWord')});snd(c,523,.6,'sine',.07,262)},
  mercyStep(c){const end=()=>{const{x,y}=c.who;ring(x,y-6,40,'#a5e27a',.4);aid(c,x,y,56,{heal:.06+.02*rank('mercyStep')})};dash(c,c.a,300,.24,end);if(!c.mine)ring(c.who.x,c.who.y-6,24,'#ffe9a0',.35)},
  dawnSpears(c){const{x,y}=c.who;for(let i=0;i<5;i++)drop(c,x+Math.cos(c.a)*(30+i*24),y+Math.sin(c.a)*(30+i*24),21,.3+i*.1,'spear','#ffe9a0',(e,a)=>blow(e,dmg('dawnSpears'),40,a));snd(c,880,.5,'sine',.05,440)},
  warmCloak(c){const{x,y}=c.who;ring(x,y-6,76,'#ffe9a0',.55);aid(c,x,y,100,{shield:.15+.04*rank('warmCloak')});snd(c,392,.5,'sine',.07,196)},
  lightChains(c){leap(c,'lightChains',4,.09,'#ffe9a0',e=>blow(e,dmg('lightChains'),0,0,'slow',4));snd(c,1000,.25,'triangle',.05,300)},
  halo(c){disk(c,c.a,'halo',(e,a)=>{blow(e,dmg('halo'),40,a);if(!e.prop)Classes.heal(care(.02))});snd(c,660,.4,'sine',.05,330)},
  blessing(c){const{x,y}=c.who;ring(x,y-6,80,'#ffd45e',.6);ring(x,y-6,56,'#fff',.5);aid(c,x,y,110,{buff:'bless',time:10});snd(c,587,.6,'sine',.07,294)},
  spirit(c){pal(c,c.who.x,c.who.y-30,'spirit',12,1.2,110,(o,e)=>{line(o.x,o.y,e.x,chest(e),'#fff6c2',.22,3);if(c.mine)touch(e,dmg('spirit'),0);snd(c,1200,.1,'sine',.03,300)},{follow:1,beat(){if(c.mine)Classes.heal(care(.018))}});snd(c,784,.6,'sine',.05,392)},
  sunHammer(c){const s=c.s;drop(c,s.x,s.y,46,.85,'hammer','#ffd45e',(e,a)=>blow(e,dmg('sunHammer'),200,a,'stun',.8)).after=()=>{shock(c,9);snd(c,70,.5,'square',.09,-25);snd(c,392,.9,'sine',.07,-4)};snd(c,300,.8,'sine',.05,500)},
  holyGround(c){const{x,y}=c.who;zone(c,x,y,62,8,.5,{style:'holy',col:'#ffe9a0',hit(e,a){touch(e,dmg('holyGround'),a)},beat(z){if((z.i=(z.i||0)+1)%2)aid(c,x,y,62,{heal:.02,still:1})}});snd(c,440,.8,'sine',.06,440)},
  daybreak(c){hold(c,'daybreak',.95,'#ffe9a0',()=>{const{x,y}=c.who;for(const[r,k,d]of[[96,'#ffd45e',.7],[70,'#fff',.55],[44,'#ff8ab0',.45]])ring(x,y-6,r,k,d);sparks(x,y-8,60,['#ffd45e','#fff','#ffb0c8'],200);shock(c,9);snd(c,523,1,'triangle',.09,520);foes(c,x,y,92,(e,a)=>blow(e,dmg('daybreak'),220,a));aid(c,x,y,120,{heal:.25})})}};
/* from foe to foe */
function leap(c,id,n,gap,col,fn){let at={x:c.who.x,y:c.who.y-8},e=c.mine?Classes.mark(c.a):near(c,c.s.x,c.s.y,60);if(!e)return;const hit=new Set();add(c,{k:'leap',life:3,next:0,step(o){if(!e)return false;line(at.x,at.y,e.x,chest(e),col,.3,3);sparks(e.x,chest(e),8,[col,'#fff'],90);hit.add(e);at={x:e.x,y:chest(e)};if(c.mine)fn(e);e=hit.size<n?near(c,at.x,at.y,84,hit):null;o.next=gap;return true}})}
const cast=(id,a)=>CAST[id]({who:P,mine:true,a,s:Classes.spot()});

/* ---------- running it ---------- */
const RUN={
  zone(o,dt){if((o.n-=dt)<=0){o.n+=o.every;o.beat?.(o);if(o.hit)foes(o.c,o.x,o.y,o.r,o.hit)}},
  drop(o){if(o.t<o.wait)return;o.life=0;ring(o.x,o.y,o.r,o.col,.35);ring(o.x,o.y,o.r*.6,'#fff',.25);sparks(o.x,o.y-4,o.r>40?36:12,[o.col,'#fff'],o.r*3.4);if(o.r<40)shock(o.c,3);foes(o.c,o.x,o.y,o.r,o.fn);o.after?.()},
  wave(o,dt){const n=Math.ceil(o.v*dt/6),st=o.v*dt/n;for(let i=0;i<n;i++){o.x+=Math.cos(o.a)*st;o.y+=Math.sin(o.a)*st;if(blocked(o.x,o.y+7,1)&&!o.sweep){o.life=0;sparks(o.x,o.y,8,[o.col,'#fff'],70);return}
      if(o.c.mine)for(const e of[...boars]){if(e.dead||e.hid||o.hit.has(e)||!here(e.x,e.y))continue;const dx=e.x-o.x,dy=chest(e)-o.y;if(Math.abs(dx*Math.cos(o.a)+dy*Math.sin(o.a))<e.r+6&&Math.abs(-dx*Math.sin(o.a)+dy*Math.cos(o.a))<e.r*.8+o.w){o.hit.add(e);o.fn(e,o.a)}}}
    if(o.sweep&&o.c.mine)for(const l of[shots,f2.state.shots])for(let i=l.length-1;i>=0;i--)if(Math.hypot(l[i].x-o.x,l[i].y-o.y)<o.w)l.splice(i,1)},
  disc(o,dt){const w=o.c.who;if(!o.back&&o.t>.42){o.back=true;o.hit=new Set()}
    if(o.back){const a=Math.atan2(w.y-8-o.y,w.x-o.x);o.a=a;if(Math.hypot(w.x-o.x,w.y-8-o.y)<12){o.life=0;if(o.c.mine)beep(880,.07,'triangle',.04,200);return}}
    const v=o.back?330:270*(1-o.t*1.2)+60;o.x+=Math.cos(o.a)*v*dt;o.y+=Math.sin(o.a)*v*dt;if(!o.back&&blocked(o.x,o.y+7,1)){o.back=true;o.hit=new Set()}
    foes(o.c,o.x,o.y+8,13,(e,a)=>{if(!o.hit.has(e)){o.hit.add(e);o.fn(e,o.a)}});if(o.t>2.2)o.life=0},
  dart(o,dt){if(o.t<o.wait){o.x=o.c.who.x;o.y=o.c.who.y-10;return}const q=near(o.c,o.x,o.y,120);if(q){const a=Math.atan2(chest(q)-o.y,q.x-o.x),d=Math.atan2(Math.sin(a-o.a),Math.cos(a-o.a)),k=(o.t-o.wait<.18?3:13)*dt;o.a+=clamp(d,-k,k);if(Math.hypot(q.x-o.x,chest(q)-o.y)<q.r+5){o.life=0;sparks(o.x,o.y,6,[o.col,'#fff'],70);if(o.c.mine){q.shot=3;o.fn(q,o.a)}return}}
    o.x+=Math.cos(o.a)*230*dt;o.y+=Math.sin(o.a)*230*dt;if(o.t-o.wait>1.3)o.life=0},
  pal(o,dt){if(o.follow){const w=o.c.who,tx=w.x+(o.style==='falcon'?Math.cos(clock*1.7)*26:-13),ty=w.y-(o.style==='falcon'?40+Math.sin(clock*3)*4:27+Math.sin(clock*3)*2);o.x+=(tx-o.x)*Math.min(1,dt*6);o.y+=(ty-o.y)*Math.min(1,dt*6)}
    if((o.n-=dt)<=0){o.n+=o.every;o.beat?.();let e;if(o.any){const l=boars.filter(e=>!e.dead&&!e.prop&&!e.hid&&Math.hypot(e.x-o.x,e.y-o.y)<o.reach+e.r&&(!o.c.mine||here(e.x,e.y)));e=l[Math.random()*l.length|0]}else e=near(o.c,o.follow?o.c.who.x:o.x,o.follow?o.c.who.y:o.y,o.reach);if(e)o.fn(o,e)}},
  leap(o,dt){if((o.next-=dt)<=0&&!o.step(o))o.life=0},
  fuse(o){if(o.t>=o.life)o.fn(o)},hold(){},ray(){}};
function stop(half){const b=busy;busy=null;live=live.filter(o=>!(o.c.mine&&(o.k==='hold'||o.k==='ray')));if(half&&b?.id)Skills.ease(b.id,.5)}
function player(dt){const b=busy;if(!b)return;if(P.state!=='art'){stop(P.state==='hurt');return}
  const end=()=>{busy=null;P.state='post';P.t=CFG.skill.recover-.14};b.t-=dt;
  if(b.k==='dash'){move(P,Math.cos(b.a)*b.v*dt,Math.sin(b.a)*b.v*dt);if(b.t<=0){end();b.end?.()}}
  else if(b.k==='hold'){P.aim=aimMouse();P.dir=face(P.aim);if(b.t<=0){end();b.fn()}}
  else if(b.k==='steps'){if(b.t>0)return;const e=near({mine:true},P.x,P.y,b.n===5?120:96,b.hit);if(!e||b.n--<=0){P.inv=Math.max(P.inv,.35);end();return}
    b.hit.add(e);if(!near({mine:true},P.x,P.y,96,b.hit))b.hit=new Set([...b.hit].filter(q=>q===e&&boars.filter(z=>!z.dead&&!z.prop&&Math.hypot(z.x-P.x,z.y-P.y)<96).length>1));
    const a=Math.atan2(e.y-P.y,e.x-P.x),x0=P.x,y0=P.y;for(let i=0;i<14;i++){if(Math.hypot(e.x-P.x,e.y-P.y)<e.r+9)break;if(i%3===0)ghosts.push({x:P.x,y:P.y,dir:P.dir,t:0,blue:true});if(move(P,Math.cos(a)*8,Math.sin(a)*8))break}
    P.aim=a;P.dir=face(a);line(x0,y0-8,P.x,P.y-8,'#8fd8ff',.25,4);ring(P.x,P.y-6,28,'#fff',.16,a,.9);blow(e,dmg('sevenSteps'),20,a);beep(800+b.n*90,.08,'sawtooth',.045,-300);P.inv=Math.max(P.inv,.4);b.t=.15}
  else if(b.k==='ray'){P.aim=aimMouse();P.dir=face(P.aim);const[ix,iy]=moveInput();if(ix||iy)move(P,ix*34*dt,iy*34*dt);if((b.n-=dt)<=0){b.n+=.12;strip({mine:true,who:P},P.aim,170,8,(e,a)=>touch(e,dmg('prismRay'),a));shake=Math.max(shake,1.5)}if(b.t<=0)end()}}
function run(dt){clock+=dt;
  player(dt);
  live=live.filter(o=>{o.t+=dt;if(!o.c.mine&&o.c.who.dead&&(o.follow||o.k==='hold'))return false;if(o.follow&&o.k!=='pal'){o.x=o.c.who.x;o.y=o.c.who.y}if(Math.hypot((o.x??P.x)-P.x,(o.y??P.y)-P.y)>900)return false;RUN[o.k](o,dt);return o.life===undefined||o.t<o.life});
  rings=rings.filter(r=>(r.t+=dt)<r.dur);lines=lines.filter(r=>(r.t+=dt)<r.dur);
  for(const k in buffs)if((buffs[k]-=dt)<=0)delete buffs[k];
  if(stackT>0&&(stackT-=dt)<=0)stacks=0;zapT=Math.max(0,zapT-dt);
  if(on('surge'))P.sta=Math.min(100,P.sta+14*dt);
  if((pastT-=dt)<=0){pastT=.25;past.push({x:P.x,y:P.y,hp:P.hp});if(past.length>12)past.shift()}}

const base={update,hurtPlayer,hurtBoar,respawn};
update=function(dt){base.update(dt);if(menu||dialog||hitstop>0)return;if(P.dead){if(busy||past.length||Object.keys(buffs).length||live.some(o=>o.c.mine)){live=live.filter(o=>!o.c.mine);busy=null;buffs={};past=[];stacks=0}clock+=0}run(dt)};
let echo=false;
hurtBoar=function(b,n,kb,a,...r){
  const swing=P.state==='attack'&&n>1&&kb>0&&!b.prop&&!Classes.softly;
  if(!b.prop&&n>1){for(const k in buffs)n*=BUFF[k].deal||1;
    if(has('lastStand')&&P.hp<P.max*.35)n*=1.1;if(has('farSight')&&Math.hypot(b.x-P.x,b.y-P.y)-b.r>90)n*=1.1+.03*rank('farSight');
    if(swing){if(on('oath'))n*=1.25+.05*rank('bloodOath');if(on('step')&&(!fed||fed===P.hitSet)){fed=P.hitSet;n*=1.7}if(has('momentum'))n*=1+stacks*(.02+.005*rank('momentum'))}}
  const hp=b.hp,out=base.hurtBoar(b,n,kb,a,...r);
  if(swing&&b.hp<hp){if(fed&&fed===P.hitSet&&on('step'))buffs.step=Math.min(buffs.step,.25);if(P.hitSet!==hurtBoar.last){hurtBoar.last=P.hitSet;if(on('oath'))Classes.heal(.01);if(has('momentum')){stacks=Math.min(5,stacks+1);stackT=3}}}
  return out};
hurtPlayer=function(d,x,y){
  if(P.inv>0||P.dead)return base.hurtPlayer(d,x,y);
  for(const k in buffs)d*=BUFF[k].take||1;if(on('bulwark'))d*=.6-.03*rank('bulwark');
  if(has('lastStand')&&P.hp<P.max*.35)d*=.8-.03*rank('lastStand');if(has('steadfast')&&P.hp>P.max*.7)d*=.9-.03*rank('steadfast');
  const hp=P.hp,out=base.hurtPlayer(d,x,y);if(on('bulwark'))P.kx=P.ky=0;
  if(P.hp<hp&&!P.dead&&zapT<=0&&has('staticSkin')){zapT=3;ring(P.x,P.y-6,44,'#fff6a8',.3);beep(1400,.12,'sawtooth',.04,-900);foes({mine:true},P.x,P.y,46,(e,a)=>touch(e,18+5*rank('staticSkin'),a,'slow',2))}
  return out};
respawn=function(){quiet();base.respawn()};

/* ---------- the skills of friends ---------- */
/* the older skills, as pictures only. Arrows and orbs are sent by themselves */
const w_=(c,r,col,dur=.4,half=Math.PI)=>{ring(c.who.x,c.who.y-6,r,col,dur,c.a,half);ring(c.who.x,c.who.y-6,r*.66,'#fff',dur*.8,c.a,half)};
const OLD={
  cometLunge:c=>line(c.who.x,c.who.y-8,c.who.x+Math.cos(c.a)*70,c.who.y-8+Math.sin(c.a)*70,'#8fd8ff',.35,5),harvestCrescent:c=>w_(c,46,'#ffd45e',.35,1.3),rendingCut:c=>w_(c,38,'#ff5a6a',.24,1),cinderWheel:c=>{w_(c,44,'#ff9b3a');sparks(c.who.x,c.who.y-8,24,['#ff9b3a','#ffd45e'],120)},
  quakeStomp:c=>{w_(c,48,'#e8c58a');dust(c.who.x,c.who.y,20,'#c9a27a')},frostNova:c=>w_(c,52,'#8fd8ff'),radiance:c=>w_(c,50,'#ffe9a0'),dawnSmite:c=>w_(c,40,'#ffd45e',.28,1.15),mendingBreath:c=>w_(c,22,'#8fdc5a',.5),guardingLight:c=>w_(c,20,'#ffe9a0',.5),
  sanctuary:c=>zone(c,c.who.x,c.who.y,42,6,9,{style:'holy',col:'#ffe9a0'}),starfall:c=>drop(c,c.s.x,c.s.y,44,.8,'meteor','#b184ff'),arrowRain:c=>{for(let i=0;i<9;i++)drop(c,c.s.x+Math.sin(i*2.4)*24,c.s.y+Math.cos(i*3.1)*18,9,.35+i*.13,'nail','#ffd45e')},
  blink:c=>w_(c,20,'#b184ff'),chainSpark:c=>leap(c,'',4,.05,'#8fd8ff'),frostShard:c=>wave(c,c.a,210,.7,3,'#8fd8ff',null,{lance:1}),stillWater:c=>w_(c,24,'#8fd8ff',.9),skyBreaker:c=>drop(c,c.s.x,c.s.y,44,.4,'rock','#ffe08a'),
  tangleTrap:c=>w_(c,14,'#8cc152',.5),deepPull:c=>zone(c,c.s.x,c.s.y,50,.9,9,{style:'pull',col:'#b184ff'}),cometTrail:c=>{for(let i=0;i<5;i++)drop(c,c.who.x+Math.cos(c.a)*(34+i*30),c.who.y+Math.sin(c.a)*(34+i*30),25,.45+i*.13,'meteor','#ffb45e')},
  tollingLight:c=>{for(let i=0;i<3;i++)drop(c,c.s.x,c.s.y,42,.35+i*.7,'hammer','#ffe9a0')},secondDawn:c=>w_(c,26,'#ffb0c8',.6),afterimage:c=>w_(c,24,'#9fd0ff'),lastTally:c=>w_(c,16,'#ffd45e'),prismWall:c=>w_(c,30,'#ff9ac0',.5,.8),lightReturned:c=>w_(c,62,'#ffe9a0',.6)};
function ghost(m,o){if(!m||!o||typeof o.id!=='string')return;const n=v=>Number.isFinite(v)?v:0,id=o.id,fn=Object.hasOwn(CAST,id)?CAST[id]:Object.hasOwn(OLD,id)?OLD[id]:null;if(fn)fn({who:m,mine:false,a:n(o.a),s:{x:n(o.x),y:n(o.y),ok:true}})}

/* ---------- drawing ---------- */
const oval=(x,y,r,col,step=.14,w=2,k=.7)=>{for(let a=0;a<TAU;a+=step)R(g,col,x+Math.cos(a)*r,y+Math.sin(a)*r*k,w,w)};
/* spots that keep their place inside a circle */
const spots=(n,r,fn)=>{for(let i=0;i<n;i++){const a=i*2.4,q=r*Math.sqrt((i+.5)/n)*.92;fn(Math.cos(a)*q,Math.sin(a)*q*.7,i)}};
const FLOOR={
  fire(o,k){g.globalAlpha=.28*k;disc(g,o.col,o.x,o.y,o.r,o.r*.62|0);g.globalAlpha=k;spots(o.r>20?16:5,o.r,(x,y,i)=>{const h=5+Math.sin(clock*12+i*2)*3;R(g,'#e4502f',o.x+x-1,o.y+y-h,4,h+1);R(g,'#ffd45e',o.x+x,o.y+y-h+3,2,h-2)})},
  thorns(o,k){g.globalAlpha=.25*k;disc(g,'#4f7a3a',o.x,o.y,o.r,o.r*.7|0);g.globalAlpha=k;oval(o.x,o.y,o.r,o.col,.2);spots(20,o.r,(x,y,i)=>{R(g,O,o.x+x-1,o.y+y-6,4,7);R(g,'#8cc152',o.x+x,o.y+y-5,2,5);R(g,'#e8ffd0',o.x+x,o.y+y-6,1,2)})},
  snow(o,k){g.globalAlpha=.22*k;disc(g,'#8fd8ff',o.x,o.y,o.r,o.r*.7|0);g.globalAlpha=.8*k;oval(o.x,o.y,o.r,'#e8fbff',.16);spots(26,o.r,(x,y,i)=>{const u=(clock*1.3+i*.17)%1;g.globalAlpha=k*(1-u*.5);R(g,i%3?'#fff':'#8fd8ff',o.x+x+(1-u)*14,o.y+y-(1-u)*34,2,2)})},
  holy(o,k){g.globalAlpha=.2*k;disc(g,o.col,o.x,o.y,o.r,o.r*.7|0);g.globalAlpha=.85*k;oval(o.x,o.y,o.r,'#ffd45e',.12);oval(o.x,o.y,o.r*.6,'#fff',.25,1);spots(12,o.r,(x,y,i)=>{const u=(clock*.6+i*.13)%1;g.globalAlpha=(1-u)*k;R(g,i%2?'#fff':'#a5e27a',o.x+x,o.y+y-u*22,2,2)})},
  smoke(o,k){spots(15,o.r,(x,y,i)=>{g.globalAlpha=(.3+.08*Math.sin(clock*2+i))*k;disc(g,i%3?'#8f8a9c':'#c8c4d4',o.x+x+Math.sin(clock+i)*4,o.y+y-6,13,9)})},
  banner(o,k){g.globalAlpha=.1*k;disc(g,o.col,o.x,o.y,o.r,o.r*.7|0);g.globalAlpha=.6*k;oval(o.x,o.y,o.r,o.col,.12);g.globalAlpha=k;const x=Math.round(o.x),y=Math.round(o.y);R(g,O,x-2,y-40,4,41);R(g,'#c9a24a',x-1,y-39,2,39);for(let i=0;i<16;i++){const w=Math.round(Math.sin(clock*5+i*.5)*1.5);R(g,O,x+2+i,y-39+w,1,18-(i>11?i-11:0));R(g,i%6<3?'#d9533f':'#b5402f',x+2+i,y-38+w,1,16-(i>11?i-11:0))}R(g,'#ffd45e',x+6,y-33,5,5)},
  cuts(o,k){for(let i=0;i<3;i++){const a=clock*14+i*TAU/3;for(let j=0;j<9;j++){g.globalAlpha=(1-j/9)*.9;R(g,j<3?'#fff':o.col,o.x+Math.cos(a-j*.09)*34,o.y-7+Math.sin(a-j*.09)*26,3,3)}}},
  pull(o,k){g.globalAlpha=.4;disc(g,'#3a2468',o.x,o.y,16,10);g.globalAlpha=.8;for(let i=0;i<20;i++){const u=(i/20+clock*1.4)%1,a=i*2.4+u*3.5,r=o.r*(1-u);R(g,'#b184ff',o.x+Math.cos(a)*r,o.y+Math.sin(a)*r*.62,2,2)}}};
const FALLS={
  rock(o,k){R(g,O,o.x-6,o.y-10*k-2,13,10*k+3);R(g,'#a08a74',o.x-5,o.y-10*k-1,11,10*k+1);R(g,'#d9c2a0',o.x-5,o.y-10*k-1,4,10*k)},
  nail(o,k){const y=o.y-(1-k)*150;R(g,O,o.x-3,y-40,6,41);R(g,'#c98f56',o.x-1,y-38,2,32);R(g,'#fff',o.x-2,y-8,4,8);R(g,o.col,o.x-3,y-40,6,8)},
  spear(o,k){const y=o.y-(1-k)*110;R(g,'#c98a2a',o.x-2,y-34,4,34);R(g,'#fff6c2',o.x-1,y-34,2,34);R(g,'#fff',o.x-3,y-9,6,5)},
  lantern(o,k){const w=o.c.who,x=w.x+(o.x-w.x)*k,y=w.y+(o.y-w.y)*k-10-Math.sin(k*Math.PI)*44;g.globalAlpha=.4;disc(g,'#ffd45e',x,y,9,9);g.globalAlpha=1;R(g,O,x-4,y-6,9,12);R(g,'#ffb45e',x-3,y-4,7,8);R(g,'#fff6c2',x-1,y-2,3,4)},
  meteor(o,k){const h=(1-k)*170,x=o.x+h*.4,y=o.y-h,r=o.r>50?15:8;for(let i=1;i<9;i++){g.globalAlpha=.7-i*.075;disc(g,i%2?o.col:'#ffd45e',x+i*r*.35,y-i*r*.8,Math.max(2,r-i|0))}g.globalAlpha=1;disc(g,O,x,y,r+1);disc(g,'#6a4a44',x,y,r);disc(g,o.col,x-1,y+2,r*.6|0);disc(g,'#ffe9a0',x-1,y+3,r*.3|0)},
  hammer(o,k){const e=k*k,y=o.y-(1-e)*90-8;g.globalAlpha=.5+.5*k;R(g,O,o.x-3,y-42,6,30);R(g,'#c98a2a',o.x-2,y-41,4,29);R(g,O,o.x-18,y-14,37,21);R(g,'#ffd45e',o.x-17,y-13,35,19);R(g,'#fff6c2',o.x-17,y-13,35,5);R(g,'#c98a2a',o.x-17,y+2,35,4)}};
const DRAW={
  zone(o){FLOOR[o.style]?.(o,Math.min(1,(o.life-o.t)*2,o.t*6+.2))},
  drop(o){const k=Math.min(1,o.t/o.wait);g.globalAlpha=.14+.12*k;disc(g,o.col,o.x,o.y,o.r,o.r*.7|0);g.globalAlpha=.75;oval(o.x,o.y,o.r,o.col,.16);g.globalAlpha=1;FALLS[o.style](o,k)},
  wave(o){const c=Math.cos(o.a),s=Math.sin(o.a);if(o.lance){for(let i=0;i<26;i++){const w=i<6?i*.8+1:5-i*.17;g.globalAlpha=1-i/34;R(g,i<3?'#fff':i%4?o.col:'#8fd8ff',o.x-c*i-w/2,o.y-s*i-w/2,w+1,w+1)}return}
    const n=o.w*(o.sweep?1:.8+o.t);for(const[d,al,col]of[[8,.3,o.col],[4,.6,o.col],[0,1,'#fff']])for(let u=-n;u<=n;u+=1.5){const f=-u*u/(n*(o.sweep?3:1.5))-d;g.globalAlpha=al*Math.min(1,(o.life-o.t)*5);R(g,col,o.x+c*f-s*u-1,o.y+s*f+c*u-1,3,3)}},
  disc(o){const a=clock*18;if(o.style==='halo'){g.globalAlpha=.35;disc(g,'#ffe9a0',o.x,o.y,12,9);g.globalAlpha=1;oval(o.x,o.y,10,'#c98a2a',.2,3);oval(o.x,o.y,10,'#fff6c2',.3,2)}else for(const q of[0,Math.PI])for(let i=0;i<13;i++){const x=o.x+Math.cos(a+q+i*.11)*i,y=o.y+Math.sin(a+q+i*.11)*i;R(g,O,x-2,y-2,5,5);R(g,i>9?'#fff':'#b8d4ee',x-1,y-1,3,3)}},
  dart(o){if(o.t<o.wait)return;for(let i=0;i<9;i++){g.globalAlpha=1-i/9;R(g,i<2?'#fff':o.col,o.x-Math.cos(o.a)*i*2-1,o.y-Math.sin(o.a)*i*2-1,i<3?4:2,i<3?4:2)}},
  pal(o){const x=Math.round(o.x),y=Math.round(o.y);g.globalAlpha=o.life-o.t<1.5&&(clock*8|0)%2?.4:1;
    if(o.style==='tower'){shadow(x,y,9);R(g,O,x-7,y-24,15,25);R(g,'#a9764a',x-6,y-23,13,23);R(g,'#7c4f34',x-6,y-12,13,2);R(g,'#7c4f34',x-6,y-3,13,2);R(g,'#c98f56',x-6,y-23,3,23);R(g,O,x-10,y-28,21,6);R(g,'#5fae4a',x-9,y-27,19,4);R(g,O,x-2,y-20,5,5);R(g,'#ffd45e',x-1,y-19,3,3)}
    else if(o.style==='falcon'){const f=Math.sin(clock*16)*4|0,d=Math.cos(clock*1.7+1.57)<0?-1:1;R(g,O,x-5,y-3,11,6);R(g,'#8a5a36',x-4,y-2,9,4);R(g,'#f6e3b4',x-2,y,5,2);R(g,O,x+(d>0?4:-8),y-5,5,5);R(g,'#e8d9b8',x+(d>0?5:-7),y-4,3,3);R(g,'#ffb13a',x+(d>0?8:-9),y-3,2,1);for(const q of[-1,1]){R(g,O,x+q*6-3,y-3-f,7,4);R(g,'#a9764a',x+q*6-2,y-2-f,5,2)}}
    else if(o.style==='spirit'){g.globalAlpha*=.35;disc(g,'#ffe9a0',x,y,10,10);g.globalAlpha=1;disc(g,'#ffd45e',x,y,4,4);disc(g,'#fff',x,y,2,2);for(const q of[-1,1])R(g,'#fff6c2',x+q*7-1,y-2+Math.sin(clock*12)*2,3,3)}
    else{const Y=y-58;g.globalAlpha=.16;disc(g,'#3a3a5a',x,y,o.reach,o.reach*.62|0);g.globalAlpha=.5;oval(x,y,o.reach,'#fff6a8',.2);g.globalAlpha=.88;for(const[a,b,r]of[[-26,2,14],[-9,-4,18],[12,-3,17],[28,3,13]])disc(g,O,x+a,Y+b,r+1,(r*.7|0)+1);for(const[a,b,r]of[[-26,2,14],[-9,-4,18],[12,-3,17],[28,3,13]])disc(g,'#5c5a7c',x+a,Y+b,r,r*.7|0);for(const[a,b,r]of[[-22,-2,9],[-6,-8,12],[14,-7,11]])disc(g,'#8f8cb0',x+a,Y+b,r,r*.6|0)}},
  hold(o){const w=o.c.who,k=o.t/o.life;for(let i=0;i<16;i++){const u=(i/16+k*2.2)%1,a=i*2.4;g.globalAlpha=u;R(g,i%3?o.col:'#fff',w.x+Math.cos(a)*(1-u)*42,w.y-9+Math.sin(a)*(1-u)*32,3,3)}g.globalAlpha=.25+.35*k;disc(g,o.col,w.x,w.y-9,6+k*9|0,6+k*9|0)},
  fuse(o){g.globalAlpha=o.life-o.t<1&&(clock*10|0)%2?.35:.8;for(let i=0;i<8;i++){const a=clock*1.5+i*TAU/8;R(g,i%2?'#fff':o.col,o.x+Math.cos(a)*15-1,o.y-9+Math.sin(a)*15-1,3,3)}},
  leap(){},
  ray(o){const w=o.c.who,a=o.c.mine?P.aim:w.aim??o.c.a,c=Math.cos(a),s=Math.sin(a),K=['#ff9ac0','#ffd45e','#a5e27a','#8fd8ff','#c9a0ff'];for(let q=0;q<5;q++){const d=(q-2)*3+Math.sin(clock*20+q)*1;g.globalAlpha=.75;for(let i=12;i<172;i+=4)R(g,K[q],w.x+c*i-s*d-2,w.y-8+s*i+c*d-2,4,4)}g.globalAlpha=.9;for(let i=10;i<172;i+=3)R(g,'#fff',w.x+c*i-1,w.y-8+s*i-1,3,3)}};
function fx(){
  for(const o of live)if(o.k!=='zone')continue;else{DRAW.zone(o);g.globalAlpha=1}
  for(const o of live)if(o.k!=='zone'){DRAW[o.k](o);g.globalAlpha=1}
  for(const l of lines){const k=l.t/l.dur,d=Math.hypot(l.x2-l.x,l.y2-l.y),n=Math.max(1,d/3|0),w=Math.max(1,l.w*(1-k*.7));g.globalAlpha=1-k*k;for(let i=0;i<=n;i++)R(g,l.w<8&&i%2?'#fff':l.col,l.x+(l.x2-l.x)*i/n-w/2,l.y+(l.y2-l.y)*i/n-w/2,w+1,w+1)}
  for(const r of rings){const k=r.t/r.dur,q=r.r*(.4+.6*k),s=Math.max(.05,2.4/q);g.globalAlpha=1-k*k;for(let a=-r.half;a<=r.half;a+=s)R(g,r.col,r.x+Math.cos(r.a+a)*q-1,r.y+Math.sin(r.a+a)*q*.8-1,3,3)}g.globalAlpha=1;
  /* what is on you: a few sparks in its color. They blink before it ends */
  if(P.dead)return;let i=0;for(const k in buffs){const t=buffs[k],n=i++;if(t<1.5&&!['banner','veil'].includes(k)&&(clock*7|0)%2)continue;for(let q=0;q<3;q++){const a=clock*(2.2+n*.4)+q*TAU/3+n;R(g,BUFF[k].col,P.x+Math.cos(a)*(11+n*2),P.y-7+Math.sin(a)*7-n*3,2,3)}}
  if(on('bulwark')){g.globalAlpha=.55;for(let a=0;a<TAU;a+=.22)R(g,(a*5|0)%4?'#c3d4ee':'#fff',P.x+Math.cos(a)*14-1,P.y-8+Math.sin(a)*15-1,3,3);g.globalAlpha=1}
  if(stacks)for(let i=0;i<stacks;i++)R(g,'#ffb45e',P.x-7+i*3,P.y+3,2,2)}

/* ---------- icons. L(color, x, y, w, h) from the middle ---------- */
let X=0,Y=0;const L=(c,x,y,w=1,h=1)=>R(g,c,X+x,Y+y,w,h),B=(c,x,y,r)=>disc(g,c,X+x,Y+y,r),D=(c,n,x,y,w=3,h=2)=>{for(let i=0;i<n;i++)L(c,x+i,y-i,w,h)},C=(c,r,a0=0,a1=TAU,w=2,x=0,y=0,k=1)=>{for(let a=a0;a<a1;a+=.2)L(c,x+Math.cos(a)*r-1,y+Math.sin(a)*r*k-1,w,w)},shaft=(x,y,c='#c98f56')=>{L(c,x,y,1,8);L('#7a6a5a',x-1,y+7,3,2)},Z=(c,x,y)=>{L(c,x+2,y,3,4);L(c,x,y+3,4,2);L(c,x+1,y+5,2,4)},plus=(x,y,s=3)=>{L('#4f8038',x-1,y-s,3,s*2+1);L('#4f8038',x-s,y-1,s*2+1,3)};
const ART={
  galeCutter(){C('#3f8fb0',8,-1.2,1.2,3,-4);C('#a9dcec',5,-1.1,1.1,2,-4);L('#3f8fb0',-8,-4,5,1);L('#3f8fb0',-8,3,5,1)},windStep(){L('#3f8fb0',-9,-5,8,2);L('#3f8fb0',-7,0,8,2);L('#3f8fb0',-9,5,8,2);D('#6c7686',8,0,4);L('#fff',7,-4,2,2)},
  risingFang(){for(let i=0;i<14;i++)L(i>10?'#fff':'#e8963a',-5+i*.6,6-i,4,2);C('#c0392b',7,1.6,4.2,2,2)},bulwark(){L('#4a5a7a',-7,-8,14,10);L('#4a5a7a',-5,2,10,4);L('#4a5a7a',-2,6,4,2);L('#a9b8d4',-5,-6,4,9);L('#8494b4',1,-6,4,9)},
  bladeDance(){for(const a of[0,2.1,4.2]){C('#6c7686',7,a,a+1.3,3);C('#fff',5,a+.2,a+1.1,1)}},moonReturn(){C('#5a7fa8',7,.8,4.6,4);C('#dfe9ff',6,1.1,4.3,2);L('#3f8fb0',4,-3,4,2);L('#3f8fb0',4,-6,2,4)},
  groundRend(){L('#8a6a4a',-8,3,17,5);for(const[x,h]of[[-7,4],[-2,7],[3,10]]){L('#5a4234',x,3-h,5,h);L('#c9a27a',x+1,4-h,2,h-1)}},ironBanner(){L('#7c4f34',-6,-9,2,18);L('#c0392b',-4,-8,11,9);L('#e4574a',-4,-8,11,3);L('#ffd45e',0,-5,3,3)},
  battleCry(){L('#c98a2a',-8,-3,5,6);for(let i=0;i<5;i++)L('#e8b13a',-3+i,-3-i,1,6+i*2);C('#c0392b',5,-.8,.8,2,4);C('#c0392b',8,-.8,.8,2,4)},sevenSteps(){for(const[x,y]of[[-8,4],[-4,-3],[0,4],[4,-4]])L('#3f8fb0',x,y,4,4);D('#6c7686',6,3,6);L('#fff',8,0,2,2)},
  bloodOath(){L('#8c2030',-1,-8,2,3);L('#c0392b',-3,-5,6,4);B('#c0392b',0,2,5);L('#ff8a94',-3,0,2,3)},heavenDivide(){D('#c98a2a',17,-9,8,4,3);D('#fff',15,-7,7,2,2);L('#ffd45e',-8,-7,3,3);L('#ffd45e',5,5,3,3)},
  momentum(){for(let i=0;i<4;i++)L(i>2?'#c0392b':'#e8963a',-8+i*4,5-i*4,3,3+i*4)},lastStand(){L('#8c2030',-6,-6,5,5);L('#8c2030',1,-6,5,5);L('#c0392b',-7,-3,14,4);L('#c0392b',-5,1,10,3);L('#c0392b',-2,4,4,3);L('#fff',-1,-6,2,4);L('#fff',0,-2,2,4)},
  closeVolley(){for(const a of[-.8,-.4,0,.4,.8])for(let i=3;i<13;i++)L(i>10?'#8a5230':'#c98f56',-7+Math.cos(a)*i,Math.sin(a)*i,i>10?3:1,i>10?3:1)},tailwind(){for(const[y,w]of[[-6,9],[-1,13],[4,7]]){L('#4f8038',-8,y,w,2);C('#4f8038',2,-1.6,1.6,2,-8+w,y-1)}D('#8a5230',6,1,8)},
  emberArrow(){D('#8a5230',9,-8,7);B('#c9402f',4,-4,4);B('#ff9b3a',4,-4,3);L('#ffe08a',3,-5,2,3)},smokeVeil(){for(const[x,y,r]of[[-4,2,4],[3,3,4],[0,-3,5]])B('#7a758a',x,y,r);for(const[x,y,r]of[[-5,1,2],[-1,-5,3]])B('#b8b4c4',x,y,r)},
  skyNail(){L('#c98f56',-1,-9,2,12);L('#2f7f86',-3,-9,6,3);L('#6c7686',-2,2,4,4);C('#2f7f86',7,0,TAU,2,0,6,.35)},ricochet(){D('#c98a2a',6,-8,5);for(let i=0;i<6;i++)L('#c98a2a',-2+i,-1+i,2,2);D('#c98a2a',5,4,3);L('#c0392b',7,-3,3,3);B('#6c7686',-2,-2,2)},
  thornField(){L('#4f7a3a',-8,4,17,4);for(const x of[-7,-3,1,5]){L('#4f7a3a',x,-3,3,8);L('#8cc152',x+1,-5,1,6)}},falcon(){L('#8a5a36',-3,-3,6,8);for(let i=0;i<6;i++){L('#a9764a',-4-i,-3-i*.7,2,5);L('#a9764a',3+i,-3-i*.7,2,5)}L('#5a3a26',-2,-6,4,4);L('#e8b13a',-1,-3,2,2)},
  arrowTower(){L('#7c4f34',-5,-3,10,12);L('#a9764a',-4,-3,3,12);L('#4f8038',-7,-7,14,4);L(O,-1,-1,3,4);L('#e8b13a',3,-9,5,1)},crosswind(){C('#4f9a72',7,-1.4,1.4,3,0);C('#8cc9a4',4,-1.4,1.4,2,-3);L('#4f9a72',-9,-5,6,2);L('#4f9a72',-9,4,6,2)},
  moonVolley(){C('#5a7fa8',6,1,5,3,-2,-1);for(const[x,y]of[[2,-7],[5,-2],[3,4]]){L('#7a8fc8',x,y,4,2);L('#fff',x+3,y,2,2)}},starPiercer(){D('#2f7f86',16,-9,8);D('#dffaff',14,-7,7,2,1);L('#e8b13a',1,-1,4,4);L('#e8b13a',2,-3,2,8);L('#e8b13a',-1,0,8,2)},
  farSight(){C('#5a3a26',8,0,TAU,2,0,0,.6);B('#4f8038',0,0,3);B(O,0,0,1);L('#fff',-1,-2,1,1)},secondQuiver(){L('#7c4f34',-6,-2,7,11);L('#a9764a',-5,-1,2,9);for(const x of[-5,-3,-1])shaft(x,-9);L('#4f8038',4,-3,2,9);L('#4f8038',1,1,8,2)},
  starDarts(){for(const[x,y]of[[-6,4],[-1,-1],[4,-6],[4,3],[-5,-6]]){L('#7a4fd0',x-1,y,4,2);L('#7a4fd0',x,y-1,2,4);L('#fff',x,y,1,1)}},shellBurst(){C('#4a8fc8',8);C('#8fd8ff',6);L('#fff',-4,-5,3,2);L('#4a8fc8',-1,-2,3,5)},
  flameWall(){for(const[x,h]of[[-8,8],[-4,12],[0,9],[4,13]]){L('#c9402f',x,7-h,4,h);L('#ff9b3a',x+1,9-h,2,h-2);L('#ffe08a',x+1,4,1,3)}},iceLance(){D('#4a8fc8',15,-8,7,4,3);D('#dff6ff',12,-6,6,2,2);L('#fff',6,-9,3,3)},
  thunderCloud(){B('#5c5a7c',-4,-4,4);B('#5c5a7c',3,-5,5);B('#8f8cb0',2,-6,3);Z('#c98a2a',-2,0);Z('#ffe45e',-3,-1)},blizzard(){for(const[x,y]of[[-6,-6],[2,-7],[-2,0],[5,1],[-6,5],[2,6]]){L('#4a8fc8',x-1,y,4,1);L('#4a8fc8',x,y-1,1,4)}},
  repulse(){B('#7a4fd0',0,0,3);for(let i=0;i<4;i++){const a=i*TAU/4;for(let r=5;r<10;r++)L('#7a4fd0',Math.cos(a)*r-1,Math.sin(a)*r-1,2,2)}C('#b184ff',6,.4,1.2);C('#b184ff',6,3.5,4.3)},timeSlip(){C('#5a3a26',7);L('#7a4fd0',-1,-5,2,6);L('#7a4fd0',-1,-1,5,2);L('#7a4fd0',-9,-3,4,2);L('#7a4fd0',-9,-5,2,4)},
  manaSurge(){B('#7a4fd0',0,3,5);L('#7a4fd0',-2,-7,4,8);L('#d9c2ff',-1,-4,2,6);for(const x of[-8,6]){L('#b184ff',x,-3,2,6);L('#b184ff',x-1,-4,4,2)}},meteor(){for(let i=0;i<7;i++)L(i%2?'#ffd45e':'#ff7a3a',i,-2-i,4,3);B('#5a3a34',-2,2,6);B('#ff7a3a',-3,3,3);B('#ffe08a',-3,4,1)},
  prismRay(){L('#6c7686',-8,-3,4,6);['#e0588a','#e8b13a','#5fae4a','#3f8fd0','#7a4fd0'].forEach((c,i)=>L(c,-4,-5+i*2,12,2))},supernova(){for(let i=0;i<8;i++){const a=i*TAU/8;for(let r=4;r<(i%2?8:11);r++)L(i%2?'#b184ff':'#7a4fd0',Math.cos(a)*r-1,Math.sin(a)*r-1,2,2)}B('#ffd45e',0,0,3);B('#fff',0,0,1)},
  staticSkin(){L('#4a5a7a',-3,-8,6,6);L('#4a5a7a',-5,-1,10,8);Z('#e8b13a',-9,-4);Z('#e8b13a',4,-2)},clearMind(){B('#7a4fd0',0,-1,6);B('#d9c2ff',0,-1,4);C('#7a4fd0',2,0,4.5,2,0,-1);L('#e8b13a',-1,-10,2,2);L('#e8b13a',-9,-4,2,2);L('#e8b13a',7,-4,2,2)},
  lanternToss(){C('#7c4f34',4,3.2,6.2,2,0,-5);L(O,-5,-4,10,12);L('#e8963a',-4,-3,8,10);L('#fff6c2',-2,0,4,5)},kindWord(){L('#e0708a',-7,-5,6,6);L('#e0708a',1,-5,6,6);L('#e0708a',-6,0,12,3);L('#e0708a',-3,3,6,3);plus(0,-1)},
  mercyStep(){L('#c98a2a',-9,-4,6,2);L('#c98a2a',-9,1,6,2);plus(3,-1,5)},dawnSpears(){for(const[x,y]of[[-7,-6],[-2,-8],[3,-5],[7,-8]]){L('#c98a2a',x-1,y,2,12);L('#fff',x-1,y+10,2,4)}},
  warmCloak(){L('#c98a2a',-3,-8,6,4);for(let i=0;i<11;i++)L('#e8b13a',-3-i*.45,-4+i,6+i*.9,1);L('#fff6c2',-1,-3,2,9)},lightChains(){for(const[x,y]of[[-6,5],[-2,1],[2,-3],[6,-7]])C('#c98a2a',3,0,TAU,2,x,y);},
  halo(){C('#c98a2a',8,0,TAU,3,0,0,.55);C('#fff6c2',7,0,TAU,1,0,0,.5);L('#4f8038',-1,4,2,6);L('#4f8038',-3,6,6,2)},blessing(){L('#c98a2a',-1,-9,3,18);L('#c98a2a',-6,-4,13,3);C('#e8b13a',6,0,TAU,1);L('#fff',0,-8,1,16)},
  spirit(){B('#e8b13a',0,0,4);B('#fff',0,0,2);for(const q of[-1,1])for(let i=0;i<5;i++)L('#c98a2a',q*(4+i)-1,-1-i,2,4)},sunHammer(){L('#7c4f34',-1,-1,3,10);L('#c98a2a',-8,-8,17,8);L('#ffd45e',-7,-7,15,4)},
  holyGround(){C('#c98a2a',8,0,TAU,2,0,3,.5);C('#e8b13a',5,0,TAU,2,0,3,.5);for(const x of[-5,0,5])L('#e8b13a',x-1,-8,2,8)},daybreak(){for(let a=Math.PI;a<=TAU+.01;a+=TAU/12)for(let r=7;r<11;r++)L('#e8963a',Math.cos(a)*r-1,Math.sin(a)*r+4,2,2);for(let y=0;y<6;y++)L('#e8b13a',-Math.sqrt(36-y*y),4-y,Math.sqrt(36-y*y)*2,1);L('#c0588a',-9,5,18,2);L('#c0588a',-6,8,12,1)},
  kindHands(){L('#d9a07a',-8,0,6,6);L('#d9a07a',2,0,6,6);L('#c98f6a',-6,5,12,3);plus(0,-4)},steadfast(){L('#4a5a7a',-7,-7,14,10);L('#4a5a7a',-4,3,8,4);L('#e0708a',-4,-4,3,3);L('#e0708a',1,-4,3,3);L('#e0708a',-4,-2,8,3);L('#e0708a',-2,1,4,2)}};
const icon_=(id,x,y)=>{if(!ART[id])return;X=x;Y=y;ART[id]()};

return{ROWS,CAST,BUFF,cast,ghost,take,quiet,fx,icon:icon_,
  /* read by skills.js, classes.js and equipment.js */
  power:()=>has('clearMind')&&P.sta>50?1.12+.03*rank('clearMind'):1,haste:()=>on('surge')?2:1,draw:()=>on('wind')?.65:1,speed(){let k=1;for(const b in buffs)k*=BUFF[b].speed||1;return k},again:()=>has('secondQuiver')&&Math.random()<.12+.04*rank('secondQuiver'),
  get lights(){return[...live.filter(o=>o.x!==undefined&&o.k!=='fuse').map(o=>[o.x,o.y-(o.k==='pal'?10:0),(o.r||o.w||16)+16]),...live.filter(o=>o.k==='hold'||o.k==='ray').map(o=>[o.c.who.x,o.c.who.y-8,60]),...rings.map(r=>[r.x,r.y,r.r+10])]},
  get state(){return{live,buffs,busy,stacks,rings,lines}}}
})();
