"use strict";
/* skills.js: skill branches, 4-slot hotbar, passives, status effects and skill VFX.
   Every skill has up to 3 ranks. Each level after the first gives one rank point.
   Load AFTER floor2.js and BEFORE camera.js, so aim is read in world pixels. */
window.Skills=(function(){
const O='#2b1a22';
/* cls = the class that owns it; none = every class. n = hits shown in the menu.
   TUNING. dmg is before your ATK bonus. legacy = the two original skills, numbers unchanged in CFG */
const DEF={
  emberBurst:{cls:'mage',br:0,name:'EMBER BURST',lv:1,dmg:()=>28,cd:()=>4,sta:0,fx:'A fireball that bursts wide. BURN: 9 damage a second for 3s.'},
  blink:{cls:'mage',br:1,name:'BLINK',lv:2,cd:()=>6,sta:15,up:'-8% COOLDOWN',fx:'Step through the air to where you aim. Nothing hits you on the way. Walls stop you.'},
  chainSpark:{cls:'mage',br:0,name:'CHAIN SPARK',lv:4,dmg:()=>22,cd:()=>7,sta:22,fx:'Lightning strikes the foe you point at, then jumps to three more.'},
  starfall:{cls:'mage',br:0,name:'STARFALL',lv:6,dmg:()=>54,cd:()=>12,sta:40,fx:'Call a star down where you point. Slow to land, but it hits very hard.'},
  frostNova:{cls:'mage',br:1,name:'FROST NOVA',lv:8,dmg:()=>24,cd:()=>11,sta:32,fx:'Ice bursts out all around you. SLOW 3s.'},
  dawnSmite:{cls:'healer',br:0,name:'DAWN SMITE',lv:1,dmg:()=>26,cd:()=>5,sta:0,fx:'A wide blow of light. Heals 5% of your max HP if it lands.'},
  radiance:{cls:'healer',br:0,name:'RADIANCE',lv:6,dmg:()=>24,cd:()=>10,sta:30,fx:'Light bursts all around you. STUN 0.9s. Bosses only 0.5s.'},
  sunbeam:{cls:'healer',br:0,name:'SUNBEAM',lv:8,dmg:()=>30,cd:()=>9,sta:28,fx:'A beam through every foe in a line. Heals 3% of your max HP for each one.'},
  guardingLight:{cls:'healer',br:1,name:'GUARDING LIGHT',lv:3,cd:()=>14,sta:25,up:'+5% SHIELD, -8% CD',fx:r=>`A shield worth ${25+5*r}% of your max HP. Lasts 8s.`},
  sanctuary:{cls:'healer',br:1,name:'SANCTUARY',lv:4,cd:()=>18,sta:35,up:'+1% HEAL, -8% CD',fx:r=>`A circle of light for 6s. Heals ${4+r}% of your max HP a second and SLOWS foes inside.`},
  longshot:{cls:'archer',br:0,name:'LONGSHOT',lv:1,dmg:()=>34,cd:()=>4,sta:0,fx:'A heavy arrow that flies through every foe in a line.'},
  barbedArrow:{cls:'archer',br:0,name:'BARBED ARROW',lv:2,dmg:()=>20,cd:()=>6,sta:20,fx:'BLEED: 7 damage a second for 5s.'},
  hawkLeap:{cls:'archer',n:3,br:0,name:'HAWK LEAP',lv:3,dmg:()=>12,cd:()=>7,sta:15,fx:'Leap away from your aim while loosing three arrows. Nothing hits you in the air.'},
  arrowRain:{cls:'archer',n:5,br:0,name:'ARROW RAIN',lv:6,dmg:()=>9,cd:()=>10,sta:30,fx:'Arrows fall where you point, in five waves.'},
  cometLunge:{cls:'swordsman',br:0,name:'COMET LUNGE',lv:1,legacy:1,dmg:()=>CFG.skill.dmg,cd:()=>CFG.skill.cooldown,sta:0,fx:'Piercing dash through every foe in a line.'},
  rendingCut:{cls:'swordsman',br:0,name:'RENDING CUT',lv:2,dmg:()=>22,cd:()=>6,sta:20,fx:'Short cone slash. BLEED: 7 damage a second for 5s.'},
  harvestCrescent:{cls:'swordsman',br:0,name:'HARVEST CRESCENT',lv:CFG.sweep.level,legacy:1,dmg:()=>CFG.sweep.dmg,cd:()=>CFG.sweep.cooldown,sta:0,fx:'Wide golden sweep with heavy knockback.'},
  keenEdge:{br:0,name:'KEEN EDGE',lv:4,passive:1,up:'+3% CRIT CHANCE',fx:r=>`${12+3*r}% chance for any hit to crit for +60% damage.`},
  cinderWheel:{cls:'swordsman',br:0,name:'CINDER WHEEL',lv:6,dmg:()=>24,cd:()=>9,sta:30,fx:'Spin that hits all around you. BURN: 9 damage a second for 4s.'},
  /* twin: needs two swords, see dual.js. Hidden everywhere until Dual.open */
  scissorRush:{cls:'swordsman',twin:1,n:2,br:3,name:'SCISSOR RUSH',lv:1,dmg:()=>24,cd:()=>6,sta:20,fx:'Rush at a foe and close both blades on it. Nothing hits you on the way.'},
  mirrorMoon:{cls:'swordsman',twin:1,n:2,br:3,name:'MIRROR MOON',lv:1,dmg:()=>26,cd:()=>9,sta:30,fx:'Two full turns with both blades out. Hits all around you.'},
  silverStorm:{cls:'swordsman',twin:1,n:8,br:3,name:'SILVER STORM',lv:1,dmg:()=>11,cd:()=>16,sta:45,fx:'Eight fast cuts, then one blow with both blades for four times the damage. Being hit ends it.'},
  /* sty: needs the special style of that class, see styles.js. Hidden everywhere until it is open */
  windmill:{cls:'archer',sty:1,n:12,br:3,name:'WINDMILL VOLLEY',lv:1,dmg:()=>10,cd:()=>8,sta:25,fx:'Spin once and send twelve bolts out all around you. Pushes foes away.'},
  rollLoad:{cls:'archer',sty:1,br:3,name:'ROLLING RELOAD',lv:1,cd:()=>7,sta:15,up:'-8% COOLDOWN',fx:'Tumble the way you are walking and come up with a perfect reload. Nothing hits you on the way.'},
  boltStorm:{cls:'archer',sty:1,br:3,name:'BOLT STORM',lv:1,dmg:()=>7,cd:()=>18,sta:40,fx:'For 4s the crossbows never run empty and shoot faster. Damage is for each bolt.'},
  wideOrbit:{cls:'mage',sty:1,br:3,name:'WIDE ORBIT',lv:1,dmg:()=>12,cd:()=>9,sta:25,fx:'Your orbs swing far out for 3s and hit much harder. Gives you three if you have fewer.'},
  starShell:{cls:'mage',sty:1,br:3,name:'STAR SHELL',lv:1,cd:()=>17,sta:30,up:'-8% COOLDOWN',fx:'For 7s an orb takes a blow meant for you, up to three times. Gives you three if you have fewer.'},
  conjunction:{cls:'mage',sty:1,br:3,name:'GREAT CONJUNCTION',lv:1,dmg:()=>17,cd:()=>13,sta:35,fx:'All your orbs join into one great star. Damage is for each orb in it. Needs two or more.'},
  silkStep:{cls:'healer',sty:1,br:3,name:'SILK STEP',lv:1,cd:()=>6,sta:15,up:'-8% COOLDOWN',fx:'Slip forward and draw the ribbon behind you. Nothing hits you on the way.'},
  goldenThread:{cls:'healer',sty:1,br:3,name:'GOLDEN THREAD',lv:1,cd:()=>18,sta:30,up:'+5% EFFECT, -8% CD',fx:r=>`For 8s your loops hit ${Math.round(35*(1+.15*r))}% harder and heal half as much again.`},
  lightCage:{cls:'healer',sty:1,br:3,name:'LIGHT CAGE',lv:1,dmg:()=>36,cd:()=>11,sta:32,fx:'A loop closes by itself where you point. STUN 0.9s. Bosses only 0.5s.'},
  ironSkin:{br:1,name:'IRON SKIN',lv:3,passive:1,up:'-3% DAMAGE TAKEN',fx:r=>`Take ${10+3*r}% less damage from everything.`},
  quakeStomp:{cls:'swordsman',br:1,name:'QUAKE STOMP',lv:4,dmg:()=>18,cd:()=>10,sta:30,fx:'Ground slam around you. STUN 1.4s. Bosses only 0.5s.'},
  mendingBreath:{cls:'healer',br:1,name:'MENDING BREATH',lv:2,cd:()=>20,sta:40,up:'+5% HEAL, -8% CD',fx:r=>`Restore ${25+5*r}% of your max HP.`},
  secondWind:{br:1,name:'SECOND WIND',lv:7,passive:1,up:'+15% FASTER',fx:r=>`Stamina comes back ${50+15*r}% faster.`},
  fleetFoot:{br:2,name:'FLEET FOOT',lv:2,passive:1,up:'+2% SPEED',fx:r=>`Move ${8+2*r}% faster.`},
  frostShard:{cls:'mage',br:0,name:'FROST SHARD',lv:3,dmg:()=>20,cd:()=>5,sta:18,fx:'Throw an ice shard. SLOW 3s.'},
  snareArrow:{cls:'archer',br:2,name:'SNARE ARROW',lv:4,dmg:()=>14,cd:()=>10,sta:30,fx:'An arrow that STUNS for 1.4s. Bosses only 0.5s.'},
  galeVolley:{cls:'archer',n:3,br:2,name:'GALE VOLLEY',lv:8,dmg:()=>17,cd:()=>11,sta:35,fx:'Fan of three arrows. Each one SLOWS for 2s.'},
  /* levels 11, 14 and 17: what they do is in mastery.js */
  stillWater:{cls:'swordsman',br:1,name:'STILL WATER',lv:11,dmg:()=>42,cd:()=>12,sta:20,fx:'Hold your guard for a moment. The next blow does nothing, and you strike back all around you. STUN 1.4s. Bosses only 0.5s.'},
  skyBreaker:{cls:'swordsman',br:2,name:'SKY BREAKER',lv:14,dmg:()=>54,cd:()=>14,sta:40,fx:'Leap to where you point and crash down. Nothing hits you in the air. STUN 0.8s. Bosses only 0.5s.'},
  tangleTrap:{cls:'archer',br:1,name:'TANGLE TRAP',lv:11,dmg:()=>24,cd:()=>12,sta:25,fx:'Set a snare at your feet. The first foe to step in it is caught with all around it. STUN 1.4s and BLEED 5s.'},
  swallowStorm:{cls:'archer',n:9,br:2,name:'SWALLOW STORM',lv:14,dmg:()=>9,cd:()=>13,sta:40,fx:'Nine quick arrows follow your aim while you keep moving. Being hit ends it.'},
  deepPull:{cls:'mage',br:2,name:'DEEP PULL',lv:11,dmg:()=>32,cd:()=>12,sta:30,fx:'A dark star drags foes together where you point, then bursts. SLOW 2.5s. Heavy foes stand firm.'},
  cometTrail:{cls:'mage',n:5,br:2,name:'COMET TRAIL',lv:14,dmg:()=>26,cd:()=>13,sta:40,fx:'Five comets fall one after another along the line you aim.'},
  tollingLight:{cls:'healer',n:3,br:0,name:'TOLLING LIGHT',lv:11,dmg:()=>17,cd:()=>12,sta:30,fx:'A bell of light tolls three times where you point. SLOW 2s. Each toll that lands heals 2% of your max HP.'},
  secondDawn:{cls:'healer',br:2,name:'SECOND DAWN',lv:14,cd:()=>60,sta:40,up:'+5% HP, -8% CD',fx:r=>`For 10s, a blow that would end you leaves you standing with ${30+5*r}% of your max HP instead.`},
  afterimage:{cls:'swordsman',br:2,name:'AFTERIMAGE',lv:17,cd:()=>20,sta:30,up:'+5% ECHO, -8% CD',fx:r=>`For 8s an image of you follows a beat behind. It repeats every swing that lands for ${45+5*r}% of the damage.`},
  lastTally:{cls:'archer',br:1,name:'LAST TALLY',lv:17,cd:()=>20,sta:25,up:'+5% SHARE, -8% CD',fx:r=>`Mark the foe you point at for 8s. Then it takes ${35+5*r}% of all you did to it in that time, in one blow.`},
  prismWall:{cls:'mage',br:1,name:'PRISM WALL',lv:17,cd:()=>20,sta:35,up:'+5% DAMAGE, -8% CD',fx:r=>`A wall of light for 8s. It stops enemy shots, and splits each of your orbs into three. The two new ones hit for ${40+5*r}%.`},
  lightReturned:{cls:'healer',br:2,name:'LIGHT RETURNED',lv:17,cd:()=>22,sta:30,up:'+15% DAMAGE, -8% CD',fx:'For 10s, all healing you get also strikes every foe near you, even while your HP is full. More healing, more damage.'},
  executioner:{br:2,name:'EXECUTIONER',lv:9,passive:1,up:'+5% DAMAGE',fx:r=>`+${25+5*r}% damage to foes with any status effect.`}};
const BRANCHES={swordsman:['BLADE','WARD','HUNTER'],archer:['BOW','WARD','HUNTER'],mage:['ARCANE','WARD','HUNTER'],healer:['LIGHT','WARD','HUNTER']},CLASSES=Object.keys(BRANCHES);
const cls=()=>window.Classes?Classes.id:'swordsman',fits=(id,c)=>!DEF[id].cls||DEF[id].cls===c,free=id=>(!DEF[id].twin||!!window.Dual?.open)&&(!DEF[id].sty||!!window.Styles?.open),mine=id=>fits(id,cls())&&free(id);
const STATUS={bleed:{name:'BLEED',col:'#ff5a6a',dps:7},burn:{name:'BURN',col:'#ff9b3a',dps:9},slow:{name:'SLOW',col:'#8fd8ff'},stun:{name:'STUN',col:'#ffe45e'}};
const START_={swordsman:['cometLunge','harvestCrescent'],archer:['longshot','hawkLeap'],mage:['emberBurst','blink'],healer:['dawnSmite','mendingBreath']};
const fresh=(c='swordsman')=>({slots:[...START_[c],null,null],passives:[null,null],ranks:{}});
const MAX_RANK=3,RANK_DMG=.15,RANK_CD=.08;
let S=fresh(),cd={},shots2=[],vfx=[],tab=0,sel='cometLunge',toast=null,lastLv=1,striking=false;

let sets={swordsman:S};      // slots, passives and ranks, kept apart for each class
const open=id=>P.lv>=DEF[id].lv&&mine(id);
const has=id=>S.passives.includes(id)&&!!DEF[id]&&open(id);
const cdLeft=id=>id==='cometLunge'?P.scd:id==='harvestCrescent'?P.scd2:cd[id]||0;
/* ---------- ranks: points come from your level, so nothing but the ranks is saved ---------- */
const rank=id=>S.ranks[id]||0,spent=()=>Object.values(S.ranks).reduce((a,b)=>a+b,0),points=()=>Math.max(0,P.lv-1-spent());
const perk=t=>window.Equip?.trait(t);
const cdOf=id=>DEF[id].cd()*(1-RANK_CD*rank(id))*(perk('focus')?.9:1)*(1-(window.Equip?.perk?.('cool')||0)),dmgOf=id=>(DEF[id].dmg?.()||0)*(1+RANK_DMG*rank(id))*(perk('potent')?1.1:1)*(1+(window.Equip?.perk?.('skill')||0))*(window.Arts?.power()||1);
function upgrade(id){if(!open(id)||rank(id)>=MAX_RANK||points()<1)return false;S.ranks[id]=rank(id)+1;sfx.up();save();return true}
function resetRanks(){S.ranks={};beep(500,.1,'triangle',.04,-200);save()}
const foes=()=>boars.filter(b=>!b.dead);
const say=(s,col)=>num(P.x,P.y-28,s,col,false);
const onF2=()=>!!window.floor2?.state.on;

/* ---------- save ---------- */
function read(d,c){
  const S=fresh(c);
  if(d&&Array.isArray(d.passives)){   // older saves only listed the two original skills: keep the defaults for those
    const ok=(id,p)=>DEF[id]&&fits(id,c)&&free(id)&&!!DEF[id].passive===p?id:null;
    S.slots=[0,1,2,3].map(i=>ok(d.equipped?.[i],false));S.passives=[0,1].map(i=>ok(d.passives[i],true))}
  let left=P.lv-1;for(const id in DEF){if(!fits(id,c)||!free(id))continue;const n=Math.min(clamp(d?.ranks?.[id]|0,0,MAX_RANK),left);if(n>0){S.ranks[id]=n;left-=n}}
  return S}
/* the top level of the save is the class in use. Older saves have no sets: what they hold is the Swordsman's */
function load(d){
  cd={};shots2=[];vfx=[];toast=null;sets={};
  for(const c of CLASSES)sets[c]=read(d?.sets?.[c]||(c===(d?.cls||'swordsman')?d:null),c);
  S=sets[cls()];first();lastLv=P.lv}
function first(){tab=0;page=0;sel=Object.keys(DEF).find(k=>DEF[k].br===0&&mine(k))}
/* called by Classes after a switch */
function swap(){window.Mastery?.quiet();window.Arts?.quiet();S=sets[cls()]||(sets[cls()]=fresh(cls()));cd={};shots2=[];vfx=[];toast=null;first()}
const pack=s=>({equipped:[...s.slots],passives:[...s.passives],ranks:{...s.ranks}});
const save_=()=>({unlocked:Object.keys(DEF).filter(open),...pack(S),cls:cls(),sets:Object.fromEntries(Object.entries(sets).map(([c,s])=>[c,pack(s)]))});
function equip(i,id){
  if(!open(id))return;const list=DEF[id].passive?S.passives:S.slots;
  if(list[i]===id)list[i]=null;else{const j=list.indexOf(id);if(j>=0)list[j]=list[i];list[i]=id}
  beep(700,.07,'triangle',.04,200);save()}

/* ---------- status effects ---------- */
function apply(b,type,dur){
  if(b.dead||b.prop)return;const boss=b.boss||b.lord||b.boss2;
  if(boss&&type==='stun')dur=.5;
  if(type==='stun'){if(b.steel>0||time<b.firm&&b.firm-time<=FIRM+dur){if(!b.fx?.stun)num(b.x,b.y-(b.fxH||24)-6,'RESISTS','#c3beba');return}b.firm=time+dur+FIRM}
  const f=b.fx||(b.fx={}),old=f[type];const t=Math.max(dur,old?.t||0);f[type]={t,max:old&&old.t>=dur?old.max:t,tick:old?old.tick:.5};
  if(!old){num(b.x,b.y-(b.fxH||(boss?46:24))-6,STATUS[type].name,STATUS[type].col,true);sparks(b.x,b.y-(b.fxH||20)/2,12,[STATUS[type].col,'#fff'],80);noise(type,b)}      // the word and the sound only when it starts, not on every renewal
  if(type==='stun'&&!boss&&b.f2){Attacks.cancel(b);b.state='rest';b.t=.4;b.chain=0}}
/* one sound per effect. Quiet for damage ticks, none when the foe is out of view, and never two of a kind at once */
const SOUND={burn(){beep(180,.22,'sawtooth',.045,420);beep(900,.1,'square',.015,-500)},bleed(){beep(640,.09,'sawtooth',.045,-430);setTimeout(()=>beep(190,.1,'triangle',.05,-80),70)},
  slow(){beep(1500,.14,'triangle',.034,500);setTimeout(()=>beep(2100,.2,'sine',.027,-300),80)},stun(){beep(120,.16,'square',.045,-60);[1320,990,1320].forEach((n,i)=>setTimeout(()=>beep(n,.09,'triangle',.029),60+i*75))},
  tick_burn(){beep(260,.05,'sawtooth',.014,160)},tick_bleed(){beep(210,.05,'triangle',.022,-70)}},heard={};
function noise(id,b){if(Math.abs(b.x-P.x)>VW/2+20||Math.abs(b.y-P.y)>VH/2+20||time-(heard[id]??-9)<.14&&time>=heard[id])return;heard[id]=time;SOUND[id]()}
/* what comes off a foe while an effect lasts: embers and smoke, drops of blood, flakes of ice */
function shed(b,f,dt){
  const w=(b.r||8)*.9,h=b.fxH||24;
  if(f.burn&&Math.random()<dt*22)parts.push({x:b.x+rand(-w,w),y:b.y-rand(2,h*.8),vx:rand(-6,6),vy:rand(-38,-18),g:-10,t:0,life:rand(.35,.7),c:['#ff9b3a','#ffd45e','#ff5a3a','#6b5a5a'][Math.random()*4|0],s:Math.random()<.5?2:1});
  if(f.bleed&&Math.random()<dt*11)parts.push({x:b.x+rand(-w,w),y:b.y-rand(h*.25,h*.6),vx:rand(-8,8),vy:rand(-12,4),g:150,t:0,life:rand(.25,.42),c:Math.random()<.6?'#ff5a6a':'#b3293f',s:2});
  if(f.slow&&Math.random()<dt*9)parts.push({x:b.x+rand(-w,w),y:b.y-rand(h*.3,h),vx:rand(-7,7),vy:rand(4,12),g:6,t:0,life:rand(.5,.9),c:Math.random()<.5?'#fff':'#8fd8ff',s:1})}
/* per-enemy clock. Returns the dt the enemy should update with, or null to skip its turn */
function tick(b,dt){
  const f=b.fx;if(!f)return dt;
  if(b.dead){delete b.fx;return dt}
  shed(b,f,dt);
  for(const k in f){const s=f[k];s.t-=dt;
    if(STATUS[k].dps&&b.state!=='roar'&&(s.tick-=dt)<=0){s.tick+=.5;
      const n=Math.round(STATUS[k].dps*.5*atkMul());
      if(b.hp>n){b.hp-=n;b.flash=.06;num(b.x+(k==='burn'?9:-9),b.y-16,''+n,STATUS[k].col,false);noise('tick_'+k,b)}
      else{b.hp=1;b.inv=0;hurtBoar(b,1,0,0,false);delete b.fx;return null}}   // normal death: loot, XP, quests
    if(s.t<=0)delete f[k]}
  if(!Object.keys(f).length){delete b.fx;return dt}
  if(f.stun){b.inv=Math.max(0,b.inv-dt);b.flash=Math.max(0,b.flash-dt);knock(b,dt);return null}
  if(f.slow){const d=dt*(b.boss||b.lord||b.boss2?.75:.55);b.inv=Math.max(0,b.inv-(dt-d));return d}
  return dt}

/* ---------- hits ---------- */
function strike(b,dmg,kb,ang,type,dur,big=true){const hp=b.hp;striking=true;hurtBoar(b,dmg,kb,ang,big);striking=false;if(type&&b.hp<hp&&!b.dead)apply(b,type,dur)}
function area(range,half,aim,fn){for(const b of foes()){const dx=b.x-P.x,dy=(b.y-7)-(P.y-9),d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
  if(d<range+b.r&&(d<14||angDiff(a,aim)<=half))fn(b,a)}}
const ring=(r,col,dur=.3,aim=0,half=Math.PI)=>vfx.push({kind:'arc',x:P.x,y:P.y-6,r,col,t:0,dur,aim,half});
const shard=a=>shots2.push({x:P.x+Math.cos(a)*10,y:P.y-8+Math.sin(a)*10,a,t:0,id:sel});
const CAST={
  ...Object.fromEntries(['stillWater','skyBreaker','tangleTrap','swallowStorm','deepPull','cometTrail','tollingLight','secondDawn','afterimage','lastTally','prismWall','lightReturned'].map(id=>[id,a=>Mastery.cast(id,a)])),
  ...Object.fromEntries(['windmill','rollLoad','boltStorm','wideOrbit','starShell','conjunction','silkStep','goldenThread','lightCage'].map(id=>[id,a=>Styles.CAST[id](a)])),
  scissorRush(a){Dual.cast('scissorRush',a)},mirrorMoon(a){Dual.cast('mirrorMoon',a)},silverStorm(a){Dual.cast('silverStorm',a)},
  rendingCut(a){ring(40,'#ff5a6a',.22,a,1);area(36,1,a,(b,x)=>strike(b,dmgOf('rendingCut'),150,x,'bleed',5));beep(900,.12,'sawtooth',.05,-600)},
  cinderWheel(a){ring(44,'#ff9b3a',.35);ring(30,'#ffd45e',.3);area(42,Math.PI,a,(b,x)=>strike(b,dmgOf('cinderWheel'),220,x,'burn',4));sparks(P.x,P.y-8,30,['#ff9b3a','#ffd45e','#ff5a3a'],130);shake=Math.max(shake,4);beep(220,.3,'sawtooth',.06,300)},
  quakeStomp(a){ring(48,'#e8c58a',.4);area(46,Math.PI,a,(b,x)=>strike(b,dmgOf('quakeStomp'),120,x,'stun',1.4));dust(P.x,P.y,24,'#c9a27a');shake=Math.max(shake,7);beep(70,.4,'square',.08,-30)},
  frostShard(a){shard(a);beep(1300,.12,'triangle',.05,-500)},
  galeVolley(a){for(const o of[-.24,0,.24])Classes.shoot({a:a+o,dmg:dmgOf('galeVolley'),v:340,range:150,big:true,type:'slow',dur:2,col:'#8fd8ff'});beep(1100,.2,'triangle',.06,-500)},
  longshot(a){Classes.shoot({a,dmg:dmgOf('longshot'),v:470,range:200,kb:240,pierce:99,big:true,col:'#7fe3f0'});shake=Math.max(shake,3);beep(1200,.25,'triangle',.07,-800)},
  barbedArrow(a){Classes.shoot({a,dmg:dmgOf('barbedArrow'),v:350,range:155,kb:110,big:true,type:'bleed',dur:5,col:'#ff5a6a'});beep(800,.14,'sawtooth',.045,-450)},
  snareArrow(a){Classes.shoot({a,dmg:dmgOf('snareArrow'),v:350,range:155,kb:60,big:true,type:'stun',dur:1.4,col:'#ffe45e'});beep(500,.18,'square',.045,400)},
  hawkLeap(a){for(const o of[-.3,0,.3])Classes.shoot({a:a+o,dmg:dmgOf('hawkLeap'),v:340,range:130,kb:150,big:true});P.state='dodge';P.t=0;P.dx=-Math.cos(a);P.dy=-Math.sin(a);P.inv=Math.max(P.inv,.35);P.kx=P.ky=0;dust(P.x,P.y,8);sfx.dodge()},
  emberBurst(a){Classes.shoot({a,dmg:dmgOf('emberBurst'),v:250,range:155,kb:190,r:34,orb:5,big:true,type:'burn',dur:3,col:'#ff9b3a'});beep(300,.25,'sawtooth',.05,300)},
  blink(a){Classes.blink(a);beep(700,.2,'sine',.06,900)},
  chainSpark(a){Classes.chain(a,dmgOf('chainSpark'));shake=Math.max(shake,3);beep(1500,.18,'sawtooth',.045,-1200)},
  starfall(){Classes.star(dmgOf('starfall'));beep(1400,.7,'sine',.05,-1100)},
  frostNova(){ring(52,'#8fd8ff',.4);ring(36,'#fff',.3);area(50,Math.PI,0,(b,x)=>strike(b,dmgOf('frostNova'),130,x,'slow',3));sparks(P.x,P.y-8,34,['#8fd8ff','#fff','#c8f0ff'],140);shake=Math.max(shake,4);beep(1000,.35,'triangle',.06,-700)},
  dawnSmite(a){let hit=false;ring(42,'#ffd45e',.26,a,1.15);ring(30,'#fff',.2,a,1.15);area(38,1.15,a,(b,x)=>{strike(b,dmgOf('dawnSmite'),190,x);if(!b.prop)hit=true});if(hit)Classes.heal(.05);shake=Math.max(shake,3);beep(620,.2,'triangle',.06,300)},
  radiance(){ring(50,'#ffe9a0',.4);ring(34,'#fff',.3);area(48,Math.PI,0,(b,x)=>strike(b,dmgOf('radiance'),160,x,'stun',.9));sparks(P.x,P.y-8,34,['#ffe9a0','#fff','#ffd45e'],140);shake=Math.max(shake,5);beep(880,.35,'triangle',.06,400)},
  sunbeam(a){Classes.shoot({a,dmg:dmgOf('sunbeam'),v:620,range:165,kb:120,pierce:99,big:true,beam:true,leech:.03,col:'#ffd45e'});beep(1200,.3,'triangle',.06,300)},
  guardingLight(){Classes.guard(.25+.05*rank('guardingLight'));ring(20,'#ffe9a0',.4);beep(660,.3,'sine',.06,330)},
  sanctuary(){Classes.sanctum(.04+.01*rank('sanctuary'));ring(42,'#ffe9a0',.5);beep(440,.5,'sine',.06,440)},
  arrowRain(){Classes.rain(dmgOf('arrowRain'));beep(900,.3,'triangle',.05,500)},
  mendingBreath(){const h=Math.min(Math.round(P.max*(.25+.05*rank('mendingBreath'))*(perk('bloom')?1.2:1)),P.max-P.hp);P.hp+=h;num(P.x,P.y-24,'+'+h,'#8fdc5a',true);ring(22,'#8fdc5a',.5);sparks(P.x,P.y-10,22,['#8fdc5a','#fff'],60);beep(520,.35,'sine',.06,500)}};

const RUSH=.7,FIRM=6;      // seconds between two skills; seconds after a stun in which a foe cannot be stunned again
let rush=0,queued=null;
function use(i){
  const id=S.slots[i];
  if(id&&rush>0){queued=[i,.45];return}      // pressed a little early: it goes off as soon as it can
  if(!id){say('EMPTY SLOT','#c3beba');return}
  if(id==='cometLunge'){const was=P.scd;skill();if(P.scd>was){P.scd=cdOf(id);rush=RUSH;window.Together?.cast?.(id,P.aim)}return}
  if(id==='harvestCrescent'){const was=P.scd2;sweep();if(P.scd2>was){P.scd2=cdOf(id);rush=RUSH;window.Together?.cast?.(id,P.aim)}return}
  const D=DEF[id];
  if(P.dead||dialog||!open(id)||!['idle','walk','attack','draw','cast','loose'].includes(P.state))return;
  if(cdLeft(id)>0)return;
  if(D.twin&&!Dual.on()){say('A SMITH CAN SET YOU UP WITH TWO SWORDS','#c3beba');return}
  if(D.sty){const no=Styles.cannot(id);if(no){say(no,'#c3beba');return}}
  if(P.sta<D.sta){say('LOW STAMINA','#e8c13a');beep(140,.1,'square',.04);return}
  if((id==='chainSpark'||id==='lastTally'||D.need)&&!Classes.mark(mouse.used?aimMouse():P.aim)){say('NO FOE THERE','#8fd8ff');return}
  if(id==='mendingBreath'&&P.hp>=P.max){say('HP IS FULL','#8fdc5a');return}
  const aim=mouse.used?aimMouse():{right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[P.dir];
  P.aim=aim;P.dir=face(aim);P.sta-=D.sta;P.stw=.8;cd[id]=window.Arts?.again()?0:cdOf(id);rush=RUSH;if(!cd[id])say('READY AGAIN','#a5e27a');
  P.state='post';P.t=CFG.skill.recover-.22;P.buffer=0;       // a skill with a state of its own sets it in CAST
  const keep=sel;sel=id;window.Together?.cast?.(id,aim);(CAST[id]||(a=>Arts.cast(id,a)))(aim);sel=keep}

/* ---------- hooks ---------- */
const base={update,press,hurtBoar,hurtPlayer,drawMenu,drawHUD,num,wipe,respawn};
/* stacked numbers step upward instead of printing over each other */
num=function(x,y,s,c,big){let n=0;for(const o of nums)if(o.t<.3&&Math.abs(o.x-x)<16&&Math.abs(o.y-y)<22)n++;base.num(x,y-Math.min(n,3)*8,s,c,big)};
hurtBoar=function(b,dmg,...rest){
  const hp=b.hp,marked=b.fx&&Object.keys(b.fx).length;let crit=false;
  if(dmg>1&&!striking){const id={skill:'cometLunge',sweep:'harvestCrescent'}[P.state];if(id)dmg*=1+RANK_DMG*rank(id)}   // the two original skills hit from entities.js
  if(!b.prop&&dmg>1){if(has('executioner')&&marked)dmg*=1.25+.05*rank('executioner');if(b.boss||b.lord||b.boss2||b.elite)dmg*=(window.Equip?.trait('fierce')?1.1:1)*(1+(window.Equip?.perk?.('boss')||0));if(P.state==='attack'&&window.Equip?.trait('tip')){const d=Math.hypot(b.x-P.x,b.y-P.y)-b.r;if(d>13)dmg*=1.1;else dmg*=.92}      // Duskwall Estoc: keep them at arm's length
    if(window.Equip?.trait('riposte')&&time-(P.rolled??-9)<2)dmg*=1.15;
    if(Math.random()<(has('keenEdge')?.12+.03*rank('keenEdge'):0)+(window.Equip?.trait('keen')?.08:0)+(window.Equip?.perk?.('crit')||0)){dmg*=1.6;crit=true}}
  const out=base.hurtBoar(b,dmg,...rest);
  if(b.hp<hp){vfx.push({kind:'hit',x:b.x,y:b.y-(b.boss||b.lord||b.boss2?16:8),t:0,dur:.14,r:crit?11:7,col:crit?'#ffd45e':'#fff'});
    if(crit)num(b.x+10,b.y-26,'CRIT','#ffd45e',false);if(b.dead)delete b.fx}
  return out};
hurtPlayer=function(dmg,fx,fy){return base.hurtPlayer(has('ironSkin')?Math.max(1,Math.round(dmg*(.9-.03*rank('ironSkin')))):dmg,fx,fy)};
press=function(code){
  if(menu==='skills'&&['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(code))return flip(/Left|Up/.test(code)?-1:1);
  if(started&&!menu&&!dialog&&!P.dead){
    const bound=Object.values(bind).includes(code);
    if(code===bind.skill||(!bound&&code==='Numpad1'))return use(0);
    if(code===bind.skill2)return use(1);
    if(code===bind.skill3||(!bound&&code==='Numpad4'))return use(2);
    if(code===bind.skill4||(!bound&&code==='Numpad5'))return use(3)}
  base.press(code)};
update=function(dt){
  base.update(dt);
  if(menu)return;
  if(P.lv>lastLv){const got=Object.values(DEF).filter(d=>(!d.cls||d.cls===cls())&&!d.twin&&!d.sty&&d.lv>lastLv&&d.lv<=P.lv);
    toast=got.length?{s:'UNLOCKED: '+(got.length>2?got.length+' SKILLS':got.map(d=>d.name).join(', '))+' - PRESS '+K('skills')+' TO EQUIP',t:5}:{s:'RANK POINT EARNED - PRESS '+K('skills')+' TO SPEND IT',t:3.5};lastLv=P.lv}
  if(toast&&(toast.t-=dt)<=0)toast=null;
  {const h=window.Arts?.haste()||1;for(const k in cd)cd[k]=Math.max(0,cd[k]-dt*(k==='manaSurge'?1:h))}
  if(dialog)return;
  rush=Math.max(0,rush-dt);if(queued){queued[1]-=rush>0?0:dt;if(P.dead||queued[1]<=0)queued=null;else if(!rush){const q=queued;queued=null;use(q[0])}}
  if(has('secondWind')&&P.stw<=0&&!P.dead)P.sta=Math.min(100,P.sta+(15+4.5*rank('secondWind'))*dt);
  vfx=vfx.filter(v=>(v.t+=dt)<v.dur);
  shots2=shots2.filter(o=>{o.t+=dt;
    for(let i=0;i<3;i++){o.x+=Math.cos(o.a)*210*dt/3;o.y+=Math.sin(o.a)*210*dt/3;
      const b=foes().find(e=>Math.hypot(e.x-o.x,e.y-8-o.y)<e.r+5);
      if(b){strike(b,dmgOf(o.id),90,o.a,'slow',3);sparks(o.x,o.y,10,['#8fd8ff','#fff'],70);return false}
      if(blocked(o.x,o.y+6,2)){sparks(o.x,o.y,6,['#8fd8ff','#fff'],50);return false}}
    return o.t<.8})};
respawn=function(){rush=0;queued=null;cd={};shots2=[];vfx=[];base.respawn()};
wipe=function(){base.wipe();load(null);lastLv=1};

/* ---------- world-layer drawing (called from game.js and floor2.js) ---------- */
const GLYPH={bleed(c,x,y){R(g,c,x+4,y+1,1,2);R(g,c,x+3,y+3,3,4);R(g,c,x+2,y+4,5,3);R(g,'#ffc2c8',x+3,y+5,1,1)},burn(c,x,y){R(g,c,x+4,y+1,1,3);R(g,c,x+2,y+3,2,4);R(g,c,x+5,y+3,2,4);R(g,c,x+3,y+4,3,4);R(g,'#ffd45e',x+4,y+5,1,3)},
  slow(c,x,y){R(g,c,x+4,y+1,1,7);R(g,c,x+1,y+4,7,1);R(g,c,x+2,y+2,1,1);R(g,c,x+6,y+2,1,1);R(g,c,x+2,y+6,1,1);R(g,c,x+6,y+6,1,1)},stun(c,x,y){R(g,c,x+4,y+1,1,7);R(g,c,x+1,y+3,7,2);R(g,c,x+2,y+5,2,2);R(g,c,x+5,y+5,2,2)}};
/* a small badge. The line under it is the time left */
function badge(k,s,x,y){R(g,O,x,y,9,12);R(g,'#3a2a34',x+1,y+1,7,7);GLYPH[k](STATUS[k].col,x,y);R(g,'#6b5040',x+1,y+9,7,2);R(g,STATUS[k].col,x+1,y+9,Math.max(1,Math.ceil(7*Math.min(1,s.t/s.max))),2)}
/* badges stand to the right of the HP bar, so they never cover a name or the red ! of an attack */
function status(b){
  const h=b.fxH||24,big=b.boss||b.lord||b.boss2,x0=Math.round(b.x+(big?Math.min(30,(b.fxW||40)/2):13)),y0=Math.round(b.y-h-(big?0:6));
  Object.keys(b.fx).forEach((k,i)=>badge(k,b.fx[k],x0+i*10,y0));
  if(b.fx.stun)for(let i=0;i<3;i++){const a=time*6+i*TAU/3,x=Math.round(b.x+Math.cos(a)*(big?16:11)),y=Math.round(b.y-h+3+Math.sin(a)*3);R(g,O,x-3,y-1,7,3);R(g,O,x-1,y-3,3,7);R(g,'#ffe45e',x-2,y,5,1);R(g,'#ffe45e',x,y-2,1,5);R(g,'#fff',x,y,1,1)}}
/* the foe itself takes on the colour. game.js and floor2.js draw every foe through here: while its picture is drawn, a coloured copy goes on top.
   The white frames of an attack warning are left alone. With several effects the colours take turns */
const TINTS=new WeakMap(),SHADE={bleed:.34,burn:.42,slow:.5,stun:.34};
function tint(im,col){let m=TINTS.get(im);if(!m)TINTS.set(im,m={});if(!m[col]){const[c,x]=mk(im.width,im.height);x.drawImage(im,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);m[col]=c}return m[col]}
function body(b,fn){
  if(!b.fx||b.dead||b.prop)return fn(b);
  const list=Object.keys(b.fx),k=list[Math.floor(time/.45)%list.length],col=STATUS[k].col,raw=CanvasRenderingContext2D.prototype.drawImage,x=Math.round(b.x),y=Math.round(b.y),r=Math.round((b.r||8)+4);
  if(b.fx.slow){g.globalAlpha=.45;disc(g,'#8fd8ff',x,y,r+3,5);g.globalAlpha=.7;disc(g,'#dff6ff',x,y,r-1,3);g.globalAlpha=1}
  if(b.fx.burn){g.globalAlpha=.22+.08*Math.sin(time*17);disc(g,'#ff9b3a',x,y,r+5,7);g.globalAlpha=1}
  g.drawImage=function(im,...a){raw.call(g,im,...a);if(!im.flash)return;b.fxH=(a[3]||im.height)-2;b.fxW=a[2]||im.width;const p=g.globalAlpha;g.globalAlpha=p*SHADE[k]*(k==='slow'?1:.75+.25*Math.sin(time*11));raw.call(g,tint(im.flash,col),...a);g.globalAlpha=p};
  try{fn(b)}finally{delete g.drawImage}
  if(b.fx.slow)for(const[o,h]of[[-r,5],[-r+4,8],[r-5,7],[r-1,4]]){R(g,O,x+o-1,y-h+1,4,h+1);R(g,'#8fd8ff',x+o,y-h+2,2,h-1);R(g,'#fff',x+o,y-h+2,1,2)}
  if(b.fx.burn)for(let i=0;i<4;i++){const h=4+Math.round(2.5*Math.sin(time*13+i*2)),o=Math.round((i-1.5)*r*.5);R(g,'#ff5a3a',x+o-1,y-h,4,h);R(g,'#ffb13a',x+o,y-h+1,2,h-1)}}
/* the same badges under a boss's HP bar, with their names */
const hudBoss_=hudBoss;
hudBoss=function(...a){const r=hudBoss_(...a),b=boars.find(b=>(b.boss||b.lord||b.boss2)&&!b.dead&&b.fx);if(!b)return r;
  tiny(Math.round(VW/2),r.low,()=>{const l=Object.keys(b.fx);let x=-Math.round(l.reduce((n,k)=>n+tw(STATUS[k].name)+16,-4)/2);for(const k of l){badge(k,b.fx[k],x,0);text(STATUS[k].name,x+11,3,STATUS[k].col,O);x+=tw(STATUS[k].name)+16}});return r};
function draw(){
  window.Classes?.fx();window.Mastery?.fx();window.Arts?.fx();window.Dual?.fx();window.Styles?.fx();window.Grit?.draw();window.Feel?.draw();
  for(const b of boars)if(b.fx&&!b.dead)status(b);
  for(const o of shots2){const c=Math.cos(o.a),s=Math.sin(o.a);for(let i=0;i<9;i++)R(g,i<2?'#fff':i<5?'#8fd8ff':'#4a8fc8',o.x-c*i-1,o.y-s*i-1,i<6?3:2,i<6?3:2)}
  for(const v of vfx){const k=v.t/v.dur;g.globalAlpha=1-k*k;
    if(v.kind==='arc'){const r=v.r*(.45+.55*k);for(let a=-v.half;a<=v.half;a+=.09){R(g,v.col,v.x+Math.cos(v.aim+a)*r,v.y+Math.sin(v.aim+a)*r,3,3);R(g,'#fff',v.x+Math.cos(v.aim+a)*r*.82,v.y+Math.sin(v.aim+a)*r*.82,1,1)}}
    else{const r=v.r*(.5+k);for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;for(let j=2;j<r;j+=2)R(g,v.col,v.x+Math.cos(a)*j,v.y+Math.sin(a)*j,2,2)}
      if(k<.4){g.globalAlpha=.8;disc(g,'#fff',v.x,v.y,4,4)}}
    g.globalAlpha=1}}

/* ---------- icons, hotbar ---------- */
function art(id,x,y){
  const L=(c,px,py,w=1,h=1)=>R(g,c,x+px,y+py,w,h),diag=(c,n,ox,oy)=>{for(let i=0;i<n;i++)L(c,ox+i,oy-i,3,2)};
  if(id==='cometLunge'){diag('#5ab8d8',11,-6,4);L('#2f7fb8',2,-4,4,3);L('#5ab8d8',-7,-3,5,1);L('#5ab8d8',-3,6,5,1)}
  if(id==='harvestCrescent')for(let a=-2.6;a<=.6;a+=.12){L('#e89b35',Math.cos(a)*8,Math.sin(a)*8+2,3,3);L('#ffd45e',Math.cos(a)*6,Math.sin(a)*6+2,2,2)}
  if(id==='rendingCut'){diag('#c0392b',10,-6,3);diag('#ff5a6a',10,-3,6);L('#ff5a6a',4,4,2,3)}
  if(id==='cinderWheel'){for(let a=0;a<TAU;a+=.4)L(a<3?'#ff9b3a':'#e4574a',Math.cos(a)*6-1,Math.sin(a)*6-1,3,3);L('#ffd45e',-1,-3,3,6)}
  if(id==='quakeStomp'){L('#7c4f34',-4,-8,7,8);L('#c9a27a',-7,2,14,3);L('#2b1a22',-1,2,1,5);L('#c9a27a',-8,6,4,2);L('#c9a27a',5,6,4,2)}
  if(id==='mendingBreath'){L('#4f8038',-3,-7,6,15);L('#4f8038',-7,-3,14,7);L('#a5e27a',-2,-6,4,13);L('#a5e27a',-6,-2,12,5)}
  if(id==='frostShard'){diag('#4a8fc8',10,-5,5);diag('#c8f0ff',8,-4,3);L('#fff',4,-6,3,3)}
  if(id==='scissorRush'){for(let i=0;i<13;i++){L('#5aa8d8',-6+i,-6+i,3,2);L('#6a6f96',6-i,-6+i,3,2)}L('#fff',-1,-1,4,4)}
  if(id==='mirrorMoon')for(let a=0;a<2.5;a+=.16)for(const[o,c]of[[0,'#5aa8d8'],[Math.PI,'#6a6f96']]){const w=1+3*Math.sin(a/2.5*Math.PI);L(c,Math.cos(a+o)*7-w/2,Math.sin(a+o)*7-w/2,w+1,w+1)}
  if(id==='silverStorm'){for(const[px,py,n,c]of[[-8,-2,8,'#5aa8d8'],[-3,-1,9,'#6a6f96'],[-6,5,10,'#8fd0f0'],[0,7,8,'#5aa8d8']])for(let i=0;i<n;i++)L(c,px+i,py-i*.7,2,2);L('#fff',3,-7,3,3);L('#fff',-5,1,2,2)}
  const orb=(c,px,py,r)=>{disc(g,c,x+px,y+py,r)};
  if(id==='emberBurst'){orb('#c9402f',0,1,7);orb('#ff9b3a',0,2,5);orb('#ffd45e',0,3,3);L('#ff9b3a',-5,-8,2,4);L('#ff9b3a',1,-9,2,4);L('#c9402f',5,-7,2,3)}
  if(id==='blink'){const man=(c,o)=>{L(c,o,-7,4,4);L(c,o-1,-2,6,5);L(c,o,3,1,4);L(c,o+3,3,1,4)};man('#d9c2ff',-6);man('#7a4fd0',3);for(const v of[-5,0,4])L('#b184ff',-1,v,3,1)}
  if(id==='chainSpark'){for(const[px,py,w,h]of[[2,-8,4,4],[0,-5,4,4],[-3,-2,8,3],[1,0,4,4],[-1,3,4,4],[-3,6,3,2]])L('#4a8fc8',px,py,w,h);for(const[px,py,w,h]of[[3,-7,2,3],[1,-4,2,3],[-2,-1,6,1],[2,1,2,2],[0,4,2,2]])L('#e8fbff',px,py,w,h)}
  if(id==='starfall'){for(let i=0;i<8;i++)L(i%2?'#ffd45e':'#b184ff',8-i,-8+i,3,2);orb('#7a4fd0',-3,3,5);orb('#d9c2ff',-3,3,3);L('#fff',-4,1,2,2)}
  if(id==='frostNova'){for(let a=0;a<TAU;a+=TAU/6)for(let r=2;r<9;r++)L(r>6?'#fff':'#5ab8e8',Math.cos(a)*r-1,Math.sin(a)*r-1,2,2);orb('#c8f0ff',0,0,2)}
  if(id==='dawnSmite'){for(let a=-2.7;a<=-.4;a+=.12){L('#e8b13a',Math.cos(a)*8,Math.sin(a)*8+3,3,3);L('#fff',Math.cos(a)*5,Math.sin(a)*5+3,2,2)}orb('#ffd45e',0,5,3)}
  if(id==='radiance'){orb('#e8b13a',0,0,4);orb('#fff',0,0,2);for(let a=0;a<TAU;a+=TAU/8)L('#e8b13a',Math.cos(a)*8-1,Math.sin(a)*8-1,3,3)}
  if(id==='sunbeam'){diag('#e8b13a',13,-8,6);diag('#fff',11,-6,4);L('#ffd45e',4,-8,5,5);L('#fff',5,-7,2,2)}
  if(id==='guardingLight'){L('#c98a2a',-7,-7,14,9);L('#c98a2a',-5,2,10,3);L('#c98a2a',-3,5,6,2);L('#ffe9a0',-5,-5,10,7);L('#ffe9a0',-3,2,6,2);L('#fff',-1,-4,2,7);L('#fff',-3,-2,6,2)}
  if(id==='sanctuary'){for(let a=0;a<TAU;a+=.25)L('#e8b13a',Math.cos(a)*8-1,Math.sin(a)*6,2,2);L('#4f8038',-1,-4,3,9);L('#4f8038',-4,-1,9,3);L('#a5e27a',0,-3,1,7);L('#a5e27a',-3,0,7,1)}
  if(id==='longshot'){diag('#5ab8d8',12,-7,5);diag('#e8fbff',8,-3,1);L('#fff',4,-7,4,4);L('#5ab8d8',-8,-2,4,1);L('#5ab8d8',-2,7,4,1)}
  if(id==='barbedArrow'){diag('#8a5230',10,-6,5);L('#ff5a6a',3,-7,5,5);L('#ff5a6a',1,-3,2,2);L('#c0392b',-1,3,2,3);L('#c0392b',4,2,2,4)}
  if(id==='snareArrow'){diag('#8a5230',9,-7,6);L('#e8edf4',2,-4,3,3);for(let a=0;a<TAU;a+=.4)L('#e8b13a',3+Math.cos(a)*5,-3+Math.sin(a)*5,2,2)}
  if(id==='hawkLeap'){for(const o of[-8,-3])for(let i=0;i<5;i++){L(o<-5?'#8cc152':'#4f8038',o+4-i,-4+i,2,2);L(o<-5?'#8cc152':'#4f8038',o+4-i,4-i,2,2)}L('#c98f56',1,0,6,1);L('#e8b13a',5,-2,2,5);L('#e8edf4',7,-1,2,3)}
  if(id==='arrowRain')for(const[px,py]of[[-7,-5],[-2,-8],[3,-4],[7,-7]]){L('#c98f56',px,py,1,8);L('#fff',px-1,py-1,3,2);L('#e8b13a',px-1,py+8,3,3)}
  if(id==='stillWater'){for(let a=0;a<TAU;a+=.3)L('#4a8fc8',Math.cos(a)*8-1,Math.sin(a)*8-1,2,2);L('#c3beba',-1,-7,3,10);L('#fff',-1,-7,1,10);L('#8a5230',-1,5,3,3);L('#c9a24a',-4,3,9,2)}
  if(id==='skyBreaker'){L('#c3beba',-1,-9,3,11);L('#fff',-1,-9,1,11);L('#c9a24a',-4,-8,9,2);for(const[px,py]of[[-8,5],[-5,3],[4,3],[7,5]])L('#e8b13a',px,py,2,3);L('#c9402f',-6,7,13,2);L('#e8b13a',-3,3,7,4)}
  if(id==='tangleTrap'){for(let a=0;a<TAU;a+=.25)L('#4f8038',Math.cos(a)*8-1,Math.sin(a)*5+2,2,2);for(const px of[-7,-3,1,5]){L('#8cc152',px,-4,2,6);L('#fff',px,-5,1,2)}L('#c0392b',-1,2,3,2)}
  if(id==='swallowStorm')for(const[px,py]of[[-8,-6],[-4,1],[0,-7],[2,4],[-8,6]]){L('#4a8fc8',px,py,7,2);L('#fff',px+6,py-1,3,3);L('#7fb8ff',px-1,py-1,2,4)}
  if(id==='deepPull'){orb('#7a4fd0',0,0,8);orb('#3a2468',0,0,6);for(let i=0;i<14;i++){const a=i*.75,r=8-i*.5;L('#d9c2ff',Math.cos(a)*r-1,Math.sin(a)*r-1,2,2)}orb('#120a20',0,0,2)}
  if(id==='cometTrail')for(const[px,py,r]of[[-6,6,2],[-1,3,2],[4,0,2]]){for(let i=1;i<5;i++)L(i<3?'#ff9b3a':'#c9402f',px+i-1,py-i*2,2,2);orb('#ffb13a',px,py,r);orb('#fff6c2',px,py,1)}
  if(id==='tollingLight'){L('#c98a2a',-1,-9,3,3);orb('#e8b13a',0,-2,6);L('#e8b13a',-7,1,15,3);L('#c98a2a',-8,4,17,2);L('#fff6c2',-4,-5,2,7);L('#c98a2a',-1,6,3,3)}
  if(id==='secondDawn'){for(let a=Math.PI;a<=TAU;a+=.13)for(let r=0;r<7;r+=2)L(r<3?'#ffe9a0':'#ff8ab0',Math.cos(a)*r-1,Math.sin(a)*r+3,2,2);L('#c0588a',-9,4,18,2);for(const a of[-2.7,-2.1,-1.57,-1,-.45])L('#ffd45e',Math.cos(a)*9-1,Math.sin(a)*9+3,2,2)}
  if(id==='afterimage')for(const[o,c,h]of[[-6,'#b8d4ee','#e4f0fb'],[-1,'#6fa8dc','#b8d4ee'],[4,'#4a6f98','#fff']]){L(c,o,-8,3,11);L(h,o,-8,1,11);L('#c9a24a',o-1,3,5,2);L('#8a5230',o,5,3,3)}
  if(id==='lastTally'){L('#5a3a26',-8,-6,16,12);L('#7c4f34',-7,-5,14,10);for(let i=0;i<4;i++)L('#ffe9a0',-5+i*3,-4,1,8);for(let i=-7;i<7;i++)L('#ff9b3a',i,-Math.round(i*.35),1,2)}
  if(id==='prismWall'){['#ff9ac0','#ffd45e','#8cc152','#5ab8e8','#a07ae0'].forEach((c,i)=>L(c,-4+i*2,-8+i%2,2,15));orb('#a58bff',-7,0,2);for(const q of[-5,0,5])L('#7a4fd0',7,q,2,2)}
  if(id==='lightReturned'){orb('#e8b13a',0,0,3);orb('#fff',0,0,1);for(let i=0;i<4;i++){const a=i*TAU/4+.6;for(let r=5;r<9;r++)L('#e8b13a',Math.cos(a)*r-1,Math.sin(a)*r-1,2,2);L('#4f8038',Math.cos(a+.7)*7-1,Math.sin(a+.7)*7-1,3,3)}}
  window.Styles?.ART[id]?.(L);if(DEF[id]?.art)Arts.icon(id,x,y);
  if(id==='galeVolley')for(const o of[-5,0,5]){L('#4a8fc8',o-1,-3,3,9);L('#c8f0ff',o,-7+Math.abs(o)/2,1,7);L('#fff',o,-7+Math.abs(o)/2,1,2)}
  if(id==='keenEdge'){diag('#c3beba',11,-6,4);L('#ffd45e',3,-7,1,5);L('#ffd45e',1,-5,5,1)}
  if(id==='ironSkin'){L('#5a6a8a',-6,-7,12,9);L('#5a6a8a',-4,2,8,3);L('#5a6a8a',-2,5,4,2);L('#c3beba',-1,-5,2,10);L('#c3beba',-4,-3,8,2)}
  if(id==='secondWind')for(const[p,w]of[[-5,11],[0,13],[5,8]]){L('#2f7f86',-7,p,w,2);L('#2f7f86',-7+w,p-2,2,3)}
  if(id==='fleetFoot'){L('#8a5230',-3,-6,6,8);L('#8a5230',-3,2,10,4);L('#f6e3b4',-8,-3,4,1);L('#f6e3b4',-9,0,5,1);L('#f6e3b4',-8,3,4,1);L(O,-3,6,10,1)}
  if(id==='executioner'){L('#c3beba',-5,-7,10,9);L('#c3beba',-3,2,6,4);L(O,-3,-3,2,3);L(O,1,-3,2,3);L('#ff5a6a',-1,4,2,2)}}
function skillSlot(x,y,key,id){
  panel(x,y,26,26);
  if(!id){g.globalAlpha=.45;R(g,'#8a7661',x+9,y+12,8,2);R(g,'#8a7661',x+12,y+9,2,8);g.globalAlpha=1}
  else if(!open(id)){R(g,O,x+9,y+6,8,9);R(g,'#f6e3b4',x+11,y+8,4,7);R(g,O,x+7,y+12,12,9);R(g,'#c9a24a',x+8,y+13,10,7)}
  else{art(id,x+13,y+13);const D=DEF[id],c=cdLeft(id),max=cdOf(id);
    if(D.sta&&P.sta<D.sta){g.globalAlpha=.45;R(g,'#6a5a10',x+3,y+3,20,20);g.globalAlpha=1}
    if(c>0){g.globalAlpha=.68;R(g,O,x+3,y+3,20,Math.ceil(20*Math.min(1,c/max)));g.globalAlpha=1;ctext(c.toFixed(1),x+13,y+11,'#fff')}}
  ctext(key,x+13,y+28,'#fff8e7',O)}
/* the in-game bar: small cells side by side, the key on the lower edge, and no cell for an empty skill slot */
const CELL=22,STEP=23;let healBox=null;
const bladeIcon=(x,y)=>{const c={edge:'#e0588a',mistsaber:'#3fb8ac',streamsword:'#3f8fd0',dusksword:'#7a62d0',spokesword:'#d8703f',fang:'#d9533f',ironleaf:'#5fae4a',starter:'#6c7686'}[window.Equip?Equip.weaponId():'starter'];for(let i=0;i<11;i++)R(g,c,x-5+i,y+4-i,3,2);R(g,'#b5503c',x-5,y+1,2,2);R(g,'#b5503c',x-3,y+3,4,2);R(g,'#b5503c',x-7,y+6,3,3)};
function cell(x,key,paint,cd=0,max=1,dim=false){const y=-CELL-2;
  R(g,O,x+1,y,CELL-2,CELL);R(g,O,x,y+1,CELL,CELL-2);R(g,'#b98552',x+1,y+1,CELL-2,CELL-2);R(g,'#f6e3b4',x+2,y+2,CELL-4,CELL-4);
  paint(x+11,y+10);
  if(dim){g.globalAlpha=.45;R(g,'#6a5a10',x+2,y+2,18,18);g.globalAlpha=1}
  if(cd>0){g.globalAlpha=.68;R(g,O,x+2,y+2,18,Math.ceil(18*Math.min(1,cd/max)));g.globalAlpha=1;ctext(cd<9.95?cd.toFixed(1):''+Math.ceil(cd),x+11,y+7,'#fff')}
  const k=key.slice(0,5),w=tw(k);R(g,O,x+11-(w>>1)-2,y+17,w+4,7);text(k,x+11-(w>>1),y+18,'#fff8e7',null)}
function hotbar(){
  const heal=window.Equip?Equip.healNow():'potion',cells=[[K('attack'),(x,y)=>window.Styles?.on()?Styles.icon(x,y):window.Classes?.own()?Classes.weaponIcon(Equip.weaponId(),x,y):window.Dual?.on()?Dual.icon(x,y):bladeIcon(x,y)]];
  [K('skill'),K('skill2'),K('skill3'),K('skill4')].forEach((k,i)=>{const id=S.slots[i];if(!id)return;
    if(!open(id))cells.push([k,(x,y)=>{R(g,O,x-4,y-7,8,9);R(g,'#f6e3b4',x-2,y-5,4,7);R(g,O,x-6,y-1,12,8);R(g,'#c9a24a',x-5,y,10,6)}]);
    else cells.push([k,(x,y)=>art(id,x,y),cdLeft(id),cdOf(id),DEF[id].sta>P.sta])});
  cells.push([K('dodge'),(x,y)=>{for(const o of[0,6])for(let i=0;i<5;i++){R(g,o?'#4f8038':'#9bbf6a',x-6+o+i,y-5+i,3,1);R(g,o?'#4f8038':'#9bbf6a',x-6+o+i,y+3-i,3,1)}},P.dcd,CFG.dodge.cooldown]);
  cells.push([K('potion'),(x,y)=>{const n=''+(inv[heal]||0);if(!inv[heal])g.globalAlpha=.4;icon(heal,x-1,y);g.globalAlpha=1;R(g,O,x+9-tw(n),y-11,tw(n)+3,8);text(n,x+10-tw(n),y-9,'#ffe59a',null)}]);
  const w=cells.length*STEP-1,x0=-(w>>1),f=hudHotbar(()=>cells.forEach((c,i)=>cell(x0+i*STEP,...c))),hx=x0+(cells.length-1)*STEP;
  healBox={x:Math.round(VW/2)+hx*f,y:VH-3-(CELL+2)*f,w:CELL*f,h:(CELL+2)*f}}
/* right-click the potion cell to change which potion the key drinks */
addEventListener('mousedown',e=>{if(e.button!==2||!healBox||menu||dialog||!started||e.target!==cv)return;
  const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*VW,y=(e.clientY-r.top)/r.height*VH,b=healBox;
  if(x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h){e.stopImmediatePropagation();e.preventDefault();toast={s:Equip.nextHeal(),t:2}}},true);
drawHUD=function(){
  base.drawHUD();
  if(toast&&started&&!menu&&!dialog){const w=Math.min(VW-8,tw(toast.s)+14),x=(VW-w)/2|0,y=VH-70;panel(x,y,w,15);ctext(toast.s,VW/2,y+5,'#8a5a10',null)}};

/* ---------- skills menu ---------- */
function wrap(s,w){const out=[];let l='';for(const word of s.toUpperCase().split(' ')){const n=l?l+' '+word:word;if(tw(n)>w&&l){out.push(l);l=word}else l=n}out.push(l);return out}
const over=(x,y,w,h)=>mouse.x>=x&&mouse.x<x+w&&mouse.y>=y&&mouse.y<y+h;
function box(x,y,w,h,on,fn){R(g,O,x,y,w,h);R(g,on?'#ffd45e':over(x,y,w,h)?'#fff3d6':'#e3c48a',x+1,y+1,w-2,h-2);if(fn)buttons.push({x,y,w,h,fn})}
/* five rows to a page. The wheel, the two small buttons and the arrow keys turn it */
const ROWS_=5;let page=0,turned=0;
const rows=()=>Object.keys(DEF).filter(k=>DEF[k].br===tab&&mine(k)).sort((a,b)=>DEF[a].lv-DEF[b].lv);
const flip=d=>{const n=Math.ceil(rows().length/ROWS_),p=clamp(page+d,0,n-1);if(p===page)return;page=p;sel=rows()[p*ROWS_];beep(520,.04,'triangle',.03)};
const show=id=>{sel=id;tab=DEF[id].br;page=Math.max(0,rows().indexOf(id))/ROWS_|0};
drawMenu=function(){
  if(menu!=='skills')return base.drawMenu();
  buttons=[];const[x,y]=frameMenu((window.Classes?Classes.LIST[cls()].name+' ':'')+'SKILLS',368,212);
  text('ATK +'+Math.round((atkMul()-1)*100)+'%',x+10,y+10,'#8a5a10',null);
  {const s='RANK POINTS: '+points();text(s,x+344-tw(s),y+10,points()?'#b5503c':'#8a7661',null)}
  const twin=window.Dual?.open&&cls()==='swordsman'||window.Styles?.open,tabs=twin?[...BRANCHES[cls()],cls()==='swordsman'?'TWIN BLADES':Styles.NAME[cls()][1]]:BRANCHES[cls()],step=twin?88:117;
  tabs.forEach((t,i)=>{box(x+10+i*step,y+26,step-4,13,tab===i,()=>{tab=i;page=0;sel=rows()[0]});ctext(t,x+10+i*step+(step-4>>1),y+30,'#5a3526',null)});
  const all=rows(),pages=Math.ceil(all.length/ROWS_);page=clamp(page,0,pages-1);
  if(pages>1){const by=y+159;button(x+72,by,24,12,'PREV',()=>flip(-1),page>0);ctext((page+1)+'/'+pages,x+111,by+4,'#5a3526',null);button(x+127,by,24,12,'NEXT',()=>flip(1),page<pages-1)}
  all.slice(page*ROWS_,(page+1)*ROWS_).forEach((id,i)=>{const D=DEF[id],ry=y+43+i*23,lock=!open(id);
    box(x+10,ry,142,22,sel===id,()=>sel=id);art(id,x+22,ry+11);if(lock){g.globalAlpha=.55;R(g,'#8a7661',x+12,ry+2,20,18);g.globalAlpha=1}
    text(D.name,x+36,ry+4,lock?'#8a7661':'#2f7f86',null);
    for(let r=0;r<MAX_RANK&&!lock;r++){R(g,O,x+134+r*5,ry+4,4,5);R(g,r<rank(id)?'#3f8a2a':'#c9a26a',x+135+r*5,ry+5,2,3)}
    const where=D.passive?S.passives.indexOf(id):S.slots.indexOf(id);
    text(lock?'UNLOCKS AT LV '+D.lv:(D.passive?'PASSIVE':'ACTIVE')+(where>=0?' - EQUIPPED':''),x+36,ry+13,where>=0?'#4f8038':'#8a7661',null);
    if(over(x+10,ry,142,22))sel=id});
  const D=DEF[sel],dx=x+158,dy=y+43,open_=open(sel);R(g,'#f0d9a6',dx,dy,200,113);
  art(sel,dx+14,dy+14);text(D.name,dx+28,dy+7,'#2f7f86',null);text(D.passive?'PASSIVE':'ACTIVE',dx+28,dy+17,'#8a7661',null);
  let ly=dy+30;for(const l of wrap(typeof D.fx==='function'?D.fx(rank(sel)):D.fx,188)){text(l,dx+6,ly,'#5a3526',null);ly+=9}
  if(!D.passive){ly+=3;
    if(D.dmg){text('DAMAGE '+Math.round(dmgOf(sel)*atkMul())+(D.n?' X'+D.n:''),dx+6,ly,'#8c3a30',null);ly+=9}
    text('COOLDOWN '+ +cdOf(sel).toFixed(1)+'S',dx+6,ly,'#8c3a30',null);ly+=9;
    text(D.sta?'COST '+D.sta+' STAMINA':'NO STAMINA COST',dx+6,ly,'#8c3a30',null)}
  if(!open_)text('REACH LEVEL '+D.lv+' TO EQUIP',dx+6,dy+103,'#b5503c',null);
  else{const rk=rank(sel),full=rk>=MAX_RANK;text('RANK '+rk+'/'+MAX_RANK,dx+6,dy+85,'#2f7f86',null);
    if(full)text('FULLY UPGRADED',dx+44,dy+85,'#4f8038',null);
    else{text(D.up||'+15% DAMAGE, -8% CD',dx+44,dy+85,'#8a5a10',null);if(points())button(dx+142,dy+81,53,13,'UPGRADE',()=>upgrade(sel),true)}
    const list=D.passive?S.passives:S.slots,keys=D.passive?['PASSIVE A','PASSIVE B']:[K('skill'),K('skill2'),K('skill3'),K('skill4')].map(k=>'KEY '+k),w=D.passive?92:45;
    keys.forEach((k,i)=>{const bx=dx+6+i*(w+3);box(bx,dy+97,w,13,list[i]===sel,()=>equip(i,sel));ctext(k,bx+w/2,dy+101,'#5a3526',null)})}
  text('HOTBAR',x+10,y+165,'#b5503c',null);text('PASSIVES',x+200,y+165,'#b5503c',null);
  S.slots.forEach((id,i)=>{const sx=x+10+i*31;skillSlot(sx,y+173,[K('skill'),K('skill2'),K('skill3'),K('skill4')][i],id);if(id)buttons.push({x:sx,y:y+173,w:26,h:26,fn:()=>show(id)})});
  S.passives.forEach((id,i)=>{const sx=x+200+i*31;panel(sx,y+173,26,26);if(id){art(id,sx+13,y+186);buttons.push({x:sx,y:y+173,w:26,h:26,fn:()=>show(id)})}});
  if(spent())button(x+270,y+160,88,13,'RESET RANKS',resetRanks);
  text('PICK A SKILL,',x+270,y+177,'#8a7661',null);text('THEN A SLOT',x+270,y+187,'#8a7661',null);
};

lastLv=P.lv;
return{has,rows,wheel(d){const t=performance.now();if(menu!=='skills'||t-turned<160)return;turned=t;flip(Math.sign(d))},ring,ease(id,k){cd[id]=(cd[id]||0)*k},DEF,body,strike,area,swap,tick,draw,hotbar,apply,equip,use,load,save:save_,speedMul:()=>(has('fleetFoot')?1.08+.02*rank('fleetFoot'):1)*(window.Arts?.speed()||1),get state(){return S},cdLeft,rank,points,spent,upgrade,resetRanks,cdOf,dmgOf,get shots(){return shots2.length}};
})();
