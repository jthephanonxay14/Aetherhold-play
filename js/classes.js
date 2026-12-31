"use strict";
/* classes.js: player classes. Swordsman is the original kit, the Archer draws a bow, the Mage casts orbs, the Healer swings a mace that mends. Load AFTER skills.js and floor2.js, BEFORE camera.js.
   Pick a class at the weapon rack in the Floor 1 town. The choice locks for good on the way up to Floor 2.
   Each class has weapons of its own (the list is WEAPONS in equipment.js); this file draws them and runs their perks. */
window.Classes=(function(){
const O='#2b1a22',f2=window.floor2;
/* TUNING. dmg is before your ATK bonus, times in seconds, ranges in pixels */
const BOW={min:.13,full:.7,recover:.2,walk:.5,tap:10,max:34,kbTap:70,kbMax:190,speedTap:270,speedMax:400,rangeTap:115,rangeMax:165};
const STAFF={cast:.2,recover:.32,walk:.55,dmg:15,r:20,speed:230,range:135,kb:80};
const MACE={dmg:.8,heal:.01,last:.02};           // share of the sword's combo damage; share of max HP healed by a swing that lands, and by the third one
const BOLD={swordsman:1.3,healer:1.35};          // swings against bosses and named foes: whoever has to stand that close should not be the slowest
const LIST={
  swordsman:{name:'SWORDSMAN',weapon:'SWORD',hurt:.9,lines:['UP CLOSE. A THREE-HIT COMBO,','DASHES AND WIDE SWEEPS.'],note:'TAKES 10% LESS DAMAGE'},
  archer:{name:'ARCHER',weapon:'BOW',hurt:1.15,lines:['FROM AFAR. HOLD ATTACK TO DRAW,','LET GO TO SHOOT.'],note:'TAKES 15% MORE DAMAGE'},
  mage:{name:'MAGE',weapon:'STAFF',hurt:1.15,lines:['HOLD ATTACK TO THROW ORBS THAT','BURST. SPELLS HIT WHOLE GROUPS.'],note:'TAKES 15% MORE DAMAGE'},
  healer:{name:'HEALER',weapon:'MACE',hurt:1,lines:['UP CLOSE. EVERY SWING THAT HITS','HEALS YOU. SHIELDS AND CIRCLES.'],note:'SWINGS HIT 20% LIGHTER'}};
/* weapon colours: handle, its bands, and the glowing part */
const LOOK={starterbow:['#a8713f','#d9b27c'],reedbow:['#5d8f3e','#c8f0a0'],tuskbow:['#7a3f2c','#fff3d6'],thornbow:['#5a3468','#ff8ab0'],mistbow:['#7f98ab','#7fe8dc'],heronbow:['#5f7f9c','#ffffff'],duskbow:['#4a4478','#ffd45e'],spokebow:['#5a6f94','#e8785a'],
  starterstaff:['#a8713f','#d9b27c','#6fb8e8'],mossstaff:['#6b5a34','#a8ec8c','#8fe06a'],tuskstaff:['#7a3f2c','#fff3d6','#ff8a4a'],thornstaff:['#4a3468','#ff8ab0','#ff9ad0'],lampstaff:['#6f889b','#dff2fa','#ffc25a'],glassstaff:['#2f6f80','#a9e8e4','#6fd0f0'],duskstaff:['#3f3a62','#ffd45e','#ffb04a'],spokestaff:['#6b4a35','#d9b46a','#fff0b0'],
  startermace:['#a8713f','#d9b27c','#6fb8e8'],bellmace:['#8a5230','#ffe9a0','#ffd45e'],tuskmace:['#5a4038','#fff3d6','#ff8a4a'],thornmace:['#4f6b3a','#a8ec8c','#ff7ab8'],watchmace:['#6f889b','#dff2fa','#7fe8dc'],lilymace:['#3f7a52','#c8f0a0','#ffd45e'],duskmace:['#4a4478','#ffd45e','#ffd45e'],spokemace:['#6b4a35','#e8dcc0','#e8785a']};
const inHand=()=>Equip.weaponId(),T=t=>!!window.Equip?.trait(t);
/* small pieces on a bow: [place along the limb, how far out, colour] */
const DECO={reedbow:[-6,-3,3,6].map(u=>[u,2,'#a8ec8c']),tuskbow:[-9,-8,-7,7,8,9].map(u=>[u,1,'#fff3d6']),thornbow:[-7,-5,-2,2,5,7].map(u=>[u,2,'#ff8ab0']),mistbow:[-8,-4,0,4,8].map(u=>[u,u?1:2,'#e8fbff']),heronbow:[[-9,3,'#fff'],[-8,4,'#dfe8f4'],[-6,3,'#fff'],[-5,2,'#8fa8c4'],[5,2,'#8fa8c4'],[6,3,'#fff'],[8,4,'#dfe8f4'],[9,3,'#fff']],duskbow:[[-9,2,'#ffd45e'],[-4,2,'#8f86c8'],[-3,3,'#ffe9a0'],[3,3,'#ffe9a0'],[4,2,'#8f86c8'],[9,2,'#ffd45e']],spokebow:[[-9,3,'#74ab58'],[-6,2,'#7fd8c0'],[-3,3,'#e8dcc0'],[3,3,'#e8dcc0'],[6,2,'#e8785a'],[9,3,'#ffd45e']]};
const blank=()=>({id:'swordsman',picked:false,locked:false});
let echoes=[],waved=null,spent=[],embers=[],ready=false,struck=-9,answered=null,shotN=0;      // second bursts of the Riverglass Staff; the swing that last sent a wave
let cast5=0,extra=[null,0];      // the Hublight Staff counts orbs, the Millstone Mace the foes in a swing
let S=blank(),arrows=[],rains=[],bolts=[],circles=[],shield=null,drewFull=false,chimed=false,lastSwing=null,fulls=0;
const quiet=()=>{arrows=[];rains=[];bolts=[];circles=[];shield=null;echoes=[];spent=[];embers=[];ready=false;struck=-9};
const is=id=>S.id===id,bow=()=>is('archer'),own=()=>!is('swordsman'),ranged=()=>bow()||is('mage'),onF2=()=>f2.state.on;

const aClass=()=>(bow()?'AN ':'A ')+LIST[S.id].name;

/* weapon heads: a tall cut crystal for the staff, a spiked steel ball for the mace (a: which way the handle points) */
function crystal(g,x,y,col,r=4){for(let i=-r-1;i<=r+1;i++){const w=Math.max(0,Math.round((r+1-Math.abs(i))*.7));R(g,O,x-w-1,y+i,w*2+2,1)}
  for(let i=-r;i<=r;i++){const w=Math.round((r-Math.abs(i))*.7);R(g,col,x-w,y+i,Math.max(1,w*2),1)}R(g,'#fff',x-1,y-r+2,1,r)}
function spiked(g,x,y,a,col,r=3){const at=[-Math.PI/2,-Math.PI/4,0,Math.PI/4,Math.PI/2].map(d=>[x+Math.cos(a+d)*(r+2),y+Math.sin(a+d)*(r+2)]);
  for(const[u,v]of at)R(g,O,Math.round(u)-2,Math.round(v)-2,4,4);disc(g,O,x,y,r+1);for(const[u,v]of at)R(g,'#dfe5ec',Math.round(u)-1,Math.round(v)-1,2,2);
  disc(g,'#7d8794',x,y,r);R(g,'#aab4c0',x-r+1,y-r+1,r,2);R(g,col,x-1,y-1,2,2)}

/* staff and mace heads by weapon; the starters use the two above */
const HEAD={
  mossstaff(g,x,y,a,G,r){disc(g,O,x,y,r+1);disc(g,G,x,y,r);disc(g,'#d8ffb8',x-1,y-1,Math.max(1,r-2));for(const s of[-1,1]){R(g,O,x+s*(r+1)-2,y+r-3,4,4);R(g,'#4f8038',x+s*(r+1)-1,y+r-2,2,2)}},
  tuskstaff(g,x,y,a,G,r){for(const s of[-1,1])for(let i=0;i<=r*2;i++){const u=x+s*(r+1-(i>r?i-r:0)*.5)-1;R(g,O,u-1,y+r-i-1,4,3)}for(const s of[-1,1])for(let i=0;i<=r*2;i++)R(g,'#fff3d6',x+s*(r+1-(i>r?i-r:0)*.5)-1,y+r-i,2,1);crystal(g,x,y,G,r-1)},
  thornstaff(g,x,y,a,G,r){for(const[c,b]of[[O,1],[G,0]])for(let i=-r-1;i<=r+1;i++){const w=Math.round((r+1-Math.abs(i))**2/(r+2)*.6)+b;R(g,c,x-w,y+i-b,w*2+1,1+b*2);R(g,c,x+i-b,y-w,1+b*2,w*2+1)}R(g,'#fff',x-1,y-1,3,3)},
  lampstaff(g,x,y,a,G,r){r=Math.max(2,r-1);R(g,O,x-r-1,y-r-1,r*2+3,r*2+3);R(g,'#7f98ab',x-r,y-r,r*2+1,r*2+1);R(g,'#5a3a1c',x-r+1,y-r+1,r*2-1,r*2-1);disc(g,G,x,y,r-1);R(g,'#fff3c4',x-1,y-1,2,3);R(g,O,x-r-2,y-r-2,r*2+5,2);R(g,'#dff2fa',x-r-1,y-r-2,r*2+3,1)},
  /* a drop of river water in an open ring */
  glassstaff(g,x,y,a,G,r){for(const[c,b]of[[O,1],['#a9e8e4',0]])for(let d=-.6;d<3.8;d+=.3)R(g,c,Math.round(x+Math.cos(d)*(r+1))-1-b,Math.round(y+Math.sin(d)*(r+1))-1-b,2+b*2,2+b*2);const q=Math.max(1,r-2);R(g,O,x-1,y-q-3,3,3);disc(g,O,x,y,q+1);R(g,G,x,y-q-2,1,3);disc(g,G,x,y,q);R(g,'#fff',x-1,y-1,1,2)},
  lilymace(g,x,y,a,G,r){for(const[c,b]of[[O,1],['#ffb8cc',0]])for(let i=-2;i<=2;i++){const d=a+i*.62;for(let k=0;k<r+3;k++)R(g,c,Math.round(x+Math.cos(d)*k)-1-b,Math.round(y+Math.sin(d)*k)-1-b,3+b*2-(k>r?1:0),3+b*2-(k>r?1:0))}for(let i=-1;i<=1;i++){const d=a+i*.5;for(let k=0;k<r+1;k++)R(g,'#fff0f4',Math.round(x+Math.cos(d)*k)-1,Math.round(y+Math.sin(d)*k)-1,2,2)}disc(g,G,x,y,1)},
  /* a street lamp's hood with the flame still in it, and a small bell upside down on its handle */
  duskstaff(g,x,y,a,G,r){for(let i=0;i<=r;i++){R(g,O,x-i-2,y-r-2+i,i*2+5,2)}for(let i=0;i<=r;i++)R(g,i>r-2?'#ffd45e':'#5d5290',x-i-1,y-r-1+i,i*2+3,1);disc(g,O,x,y+2,Math.max(2,r-1));disc(g,G,x,y+2,Math.max(1,r-2));R(g,'#fff2c4',x-1,y+1,2,3)},
  duskmace(g,x,y,a,G,r){const c=Math.cos(a),s=Math.sin(a);for(const[k,b]of[[O,1],['#c98a2a',0]])for(let i=-2;i<=r+3;i++){const w=i<1?r-1:i>r+1?r+2:r;for(let u=-w;u<=w;u++)R(g,!b&&u<-w/3?G:!b&&i>r+1?'#7a4f2a':k,Math.round(x+c*i-s*u)-b,Math.round(y+s*i+c*u)-b,1+b*2+(b?0:1),1+b*2+(b?0:1))}R(g,'#fff6d8',Math.round(x-s*-(r-1)),Math.round(y+c*-(r-1)),1,2)},
  /* a small wheel with a lamp for a hub, and a millstone with a hole in it */
  spokestaff(g,x,y,a,G,r){r+=1;disc(g,O,x,y,r+1);disc(g,'#d9b46a',x,y,r);disc(g,O,x,y,r-1);const c=['#74ab58','#7fd8c0','#e8785a','#c8d4e8','#ffd45e'];for(let i=0;i<5;i++){const d=i*TAU/5-TAU/4;for(let k=1;k<r;k++)R(g,c[i],Math.round(x+Math.cos(d)*k),Math.round(y+Math.sin(d)*k),1,1);R(g,c[i],Math.round(x+Math.cos(d)*r)-1,Math.round(y+Math.sin(d)*r)-1,2,2)}disc(g,G,x,y,1);R(g,'#fff',x,y,1,1)},
  spokemace(g,x,y,a,G,r){disc(g,O,x,y,r+3);disc(g,'#8c8a94',x,y,r+2);disc(g,'#c9c3b4',x-1,y-1,r+1);for(let i=0;i<5;i++){const d=a+i*TAU/5;for(let k=2;k<r+2;k++)R(g,'#7c7886',Math.round(x+Math.cos(d)*k),Math.round(y+Math.sin(d)*k),1,1)}disc(g,O,x,y,2);disc(g,G,x,y,1)},
  watchmace(g,x,y,a,G,r){for(const[c,b]of[[O,1],['#c3d8e4',0]])for(let i=0;i<4;i++){const d=a+i*TAU/4+TAU/8;for(let k=r;k<r+3;k++)R(g,c,Math.round(x+Math.cos(d)*k)-1-b,Math.round(y+Math.sin(d)*k)-1-b,3+b*2,3+b*2)}disc(g,O,x,y,r+1);disc(g,'#7f98ab',x,y,r);disc(g,G,x,y,Math.max(1,r-1));R(g,'#fff',x-1,y-1,1,1)},
  bellmace(g,x,y,a,G,r){disc(g,O,x,y,r+3);disc(g,G,x,y,r+2);disc(g,'#c98a2a',x,y,r);disc(g,'#fff6c2',x,y,Math.max(1,r-2));R(g,'#fff',x-r,y-r,2,2)},
  tuskmace(g,x,y,a,G,r){for(const d of[-1.2,0,1.2])for(const[c,b]of[[O,1],['#fff3d6',0]])for(let i=r;i<r+4;i++)R(g,c,x+Math.cos(a+d)*i-1-b,y+Math.sin(a+d)*i-1-b,2+b*2,2+b*2);disc(g,O,x,y,r+1);disc(g,'#6a5048',x,y,r);R(g,G,x-1,y-1,2,2)},
  thornmace(g,x,y,a,G,r){for(const[c,b]of[[O,1],['#8cc152',0]])for(let i=0;i<7;i++){const d=a+i*TAU/7;R(g,c,Math.round(x+Math.cos(d)*(r+2))-1-b,Math.round(y+Math.sin(d)*(r+2))-1-b,2+b*2,2+b*2)}disc(g,G,x,y,r);disc(g,'#ffc4dc',x,y,Math.max(1,r-2));R(g,'#c0407a',x,y,1,1)}};
const head=(id,x,y,a,r)=>(HEAD[id]||(Equip.WEAPONS[id].cls==='mage'?(g,x,y,a,G,r)=>crystal(g,x,y,G,r):spiked))(g,Math.round(x),Math.round(y),a,LOOK[id][2],r);

/* ---------- choosing ---------- */
const RACK={x:462,y:884};
function pick(id){if(S.locked||!LIST[id])return;S.picked=true;
  if(id!==S.id){S.id=id;P.state='idle';P.buffer=0;P.scd=P.scd2=0;quiet();Skills.swap();sfx.up();banner={s:'YOU ARE NOW '+aClass(),t:0,small:true,col:'#ffd45e'}}
  save()}
const atRack=()=>!onF2()&&P.x<1500&&Math.hypot(P.x-RACK.x,P.y-RACK.y-6)<26;
prop((()=>{const[c,x]=mk(54,32);                                 // two posts and rails with a mace, a sword, a bow and a staff
  for(const p of[1,49]){R(x,O,p,5,4,27);R(x,'#8a5230',p+1,6,2,25)}
  for(const y of[10,24]){R(x,O,1,y,52,4);R(x,'#b98552',2,y+1,50,2)}
  R(x,O,8,8,4,21);R(x,'#8a5230',9,9,2,19);spiked(x,10,7,-Math.PI/2,'#6fb8e8');
  R(x,O,17,4,5,24);R(x,'#d8dde6',18,5,3,16);R(x,'#fff',18,5,1,16);R(x,O,15,20,9,4);R(x,'#f0b541',16,21,7,2);R(x,'#6b3f2a',18,24,3,3);
  for(const[col,d]of[[O,1],['#c98f56',0]])for(let i=-10;i<=10;i++)R(x,col,27+Math.round(6*Math.sqrt(1-i*i/121))-d,17+i-d,2+d*2,1+d*2);R(x,'#f6efe0',27,7,1,21);
  R(x,O,40,6,4,24);R(x,'#8a5230',41,7,2,22);R(x,O,39,9,6,4);R(x,'#f0b541',40,10,4,2);crystal(x,42,5,'#6fb8e8');
  return c})(),RACK.x,RACK.y,50,8);

/* ---------- arrows ---------- */
/* arrows never cross the edge of a safe zone, so nothing can be shot from where it cannot hit back */
const zoneOf=(x,y)=>onF2()?!!f2.safeAt(x,y):x<1500&&y>WALL_Y-10;
/* o: a, dmg, v, range, kb, pierce, big, type+dur (a status), col. r: bursts and hits everything that close. orb: size of a round shot. leech: share of max HP healed per foe hit */
function shoot(o){arrows.push({v:300,range:150,kb:90,pierce:0,...o,x:P.x+Math.cos(o.a)*9,y:P.y-8+Math.sin(o.a)*9,gone:0,hit:new Set(),home:zoneOf(P.x,P.y)})}
/* every hit from this file. Marks the foe as shot, so golems answer */
function zap(e,dmg,kb,a,o={}){if(o.soft)return soft(e,()=>zap(e,dmg,kb,a,{...o,soft:false}));e.shot=3;Skills.strike(e,dmg,kb,a,o.type,o.dur,!!o.big);if(o.leech&&!e.prop)heal(o.leech)}
/* a small quick hit: it hurts, but does not stop what the foe is doing. Otherwise fast weapons would keep every foe frozen */
let easy=0;
function soft(e,fn){const was=[e.state,e.t,e.chain],inv=e.inv,h=hitstop,stop=Attacks.cancel;if(e.hp>0)Attacks.cancel=()=>{};easy++;try{fn()}finally{Attacks.cancel=stop;easy--}
  if(e.dead){stop(e);return}if(!e.prop&&e.state!=='roar'&&was[0]!=='idle')[e.state,e.t,e.chain]=was;e.inv=inv;hitstop=Math.max(h,Math.min(hitstop,.014))}
/* swing: a mace blow, not a skill */
function heal(k,swing){if(P.dead)return;k*=1+(window.Equip?.perk?.('heal')||0);if(swing&&answered&&answered===P.hitSet)k*=2;if(T(swing?'mend':'bloom'))k*=swing?1.5:1.2;window.Mastery?.healed(k);if(T('overflow'))spill(P.max*k-(P.max-P.hp));if(P.hp>=P.max)return;const h=Math.min(Math.max(1,Math.round(P.max*k)),P.max-P.hp);P.hp+=h;num(P.x,P.y-24,'+'+h,'#8fdc5a',false)}
/* Waterlily Mace: what would be wasted becomes a shield, up to 12% of max HP. A bigger one from Guarding Light is left alone */
function spill(n){if(n<=0)return;const top=Math.max(shield?.n||0,Math.round(P.max*.12)),v=Math.min(top,Math.round((shield?.n||0)+n));shield={n:v,max:Math.max(shield?.max||0,Math.round(P.max*.12)),t:Math.max(shield?.t||0,6)}}
/* Gutterlight Bow: every fourth full arrow that hits falls down near the foe. Walk over it, and the next draw is full at once */
function drop(o,e){o.drop=false;if(++shotN%4)return;for(let i=0;i<12;i++){const a=o.a+Math.PI+rand(-1.3,1.3),r=e.r+rand(26,46),x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r*.8;if(blocked(x,y,5)||zoneOf(x,y)!==o.home)continue;spent.push({x,y,t:7});if(spent.length>3)spent.shift();return}}
function pickUp(dt){for(const s of spent)if(Math.hypot(P.x-s.x,P.y-s.y)<14&&(window.Styles?.on()||!ready)){s.t=0;if(window.Styles?.on())Styles.fetch();else ready=true;beep(880,.12,'triangle',.05,300);sparks(s.x,s.y-4,9,['#ffd45e','#fff'],60)}spent=spent.filter(s=>(s.t-=dt)>0)}
/* Lamplight Staff: small fires where the orbs burst. They hurt, but stop nobody */
function burn(q,dt){if((q.k-=dt)<=0){q.k+=.5;for(const e of[...boars])if(!e.dead&&!e.prop&&Math.hypot(e.x-q.x,e.y-q.y)<q.r+e.r*.7&&zoneOf(e.x,e.y)===q.home)zap(e,1,0,0,{soft:true})}return(q.t-=dt)>0}
function boom(o){if(o.linger){embers.push({x:o.x,y:o.y+6,r:17,t:1.3,k:.5,home:o.home});if(embers.length>4)embers.shift()}if(o.ripple)echoes.push({t:.32,o:{...o,ripple:0,well:0,x:o.x,y:o.y,dmg:o.ripple,r:o.r*.8,kb:20}});const hp=o.well&&boars.reduce((n,b)=>n+b.hp,0);boom_(o);if(o.well&&boars.reduce((n,b)=>n+b.hp,0)<hp)P.sta=Math.min(100,P.sta+4);return false}
function boom_(o){sparks(o.x,o.y,o.r>25?26:10,[o.col,'#fff'],o.r*3.2);bolts.push({ring:o.r,x:o.x,y:o.y+4,col:o.col,t:0,dur:.22});if(o.r>25){shake=Math.max(shake,4);beep(120,.25,'square',.06,-60)}else beep(520,.07,'triangle',.03,-250);
  for(const e of[...boars])if(!e.dead&&Math.hypot(e.x-o.x,chestY(e)-o.y)<o.r+e.r&&zoneOf(e.x,e.y)===o.home)zap(e,o.dmg,o.kb,Math.atan2(chestY(e)-o.y,e.x-o.x),o);return false}
const chestY=e=>e.y-(e.boss||e.lord||e.boss2?16:8);
function fly(o,dt){const n=Math.ceil(o.v*dt/3),st=o.v*dt/n;
  for(let i=0;i<n;i++){o.x+=Math.cos(o.a)*st;o.y+=Math.sin(o.a)*st;o.gone+=st;
    const e=boars.find(b=>!b.dead&&!o.hit.has(b)&&Math.hypot(b.x-o.x,chestY(b)-o.y)<b.r+4);
    if(e&&o.r)return boom(o);
    if(e){o.hit.add(e);zap(e,o.dmg,o.kb,o.a,o);if(o.drop&&!e.prop)drop(o,e);if(o.pierce--<=0)return false}
    if(blocked(o.x,o.y+7,1)||zoneOf(o.x,o.y+8)!==o.home){if(o.r)return boom(o);sparks(o.x,o.y,5,['#d9b27c','#fff'],45);return false}
    if(o.gone>=o.range){if(o.r)return boom(o);dust(o.x,o.y+6,2);return false}}
  return true}
/* where a spell aimed at the ground lands: the pointer, up to 140 px away */
function spot(){let x=P.x+Math.cos(P.aim)*90,y=P.y+Math.sin(P.aim)*90;
  if(mouse.used){x=mouse.x+Math.round(cam.x);y=mouse.y+Math.round(cam.y)}
  const d=Math.hypot(x-P.x,y-P.y),k=Math.min(1,140/(d||1));x=P.x+(x-P.x)*k;y=P.y+(y-P.y)*k;
  return{x,y,t:0,ok:zoneOf(x,y)===zoneOf(P.x,P.y)}}
const rain=dmg=>rains.push({...spot(),r:36,dmg,wave:0}),star=dmg=>rains.push({...spot(),r:44,dmg,star:.8});
function fall(q,dt){q.t+=dt;
  if(q.star){if(q.t<q.star)return true;shake=Math.max(shake,7);beep(70,.45,'square',.08,-30);sparks(q.x,q.y-4,40,['#b184ff','#fff','#ffd45e'],170);bolts.push({ring:q.r,x:q.x,y:q.y,col:'#b184ff',t:0,dur:.35});
    if(q.ok)for(const e of[...boars])if(!e.dead&&Math.hypot(e.x-q.x,e.y-q.y)<q.r+e.r*.6)zap(e,q.dmg,220,Math.atan2(e.y-q.y,e.x-q.x),{big:true});return false}
  if(q.t>.35+q.wave*.22&&q.wave<5){q.wave++;beep(700,.05,'triangle',.03,-300);
    if(q.ok){const h=hitstop;for(const e of[...boars])if(!e.dead&&Math.hypot(e.x-q.x,e.y-q.y)<q.r+e.r*.6)zap(e,q.dmg,20,rand(0,TAU));hitstop=h}
    for(let i=0;i<4;i++){const a=rand(0,TAU),r=rand(0,q.r);dust(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r*.8,1)}}
  return q.t<1.6}

/* ---------- mage spells ---------- */
const clear=(a,b)=>{const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/6);for(let i=1;i<n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,1))return false;return true};
const prey=(from,reach,skip)=>boars.filter(e=>!e.dead&&!e.prop&&!skip.includes(e)&&Math.hypot(e.x-from.x,e.y-from.y)<reach+e.r&&zoneOf(e.x,e.y)===zoneOf(P.x,P.y)&&clear(from,e));
/* the foe closest to where you point, or null */
const mark=a=>prey(P,130,[]).map(e=>({e,d:angDiff(Math.atan2(chestY(e)-P.y+8,e.x-P.x),a)})).filter(o=>o.d<.7).sort((p,q)=>p.d-q.d)[0]?.e||null;
function chain(a,dmg){let at={x:P.x+Math.cos(a)*12,y:P.y-8+Math.sin(a)*12},from=P,e=mark(a);const hit=[];
  while(e&&hit.length<4){hit.push(e);const to={x:e.x,y:chestY(e)};bolts.push({x:at.x,y:at.y,x2:to.x,y2:to.y,col:'#8fd8ff',t:0,dur:.28});at=to;from={x:e.x,y:e.y};zap(e,dmg,60,rand(0,TAU),{big:true});
    e=prey(from,72,hit).sort((p,q)=>Math.hypot(p.x-from.x,p.y-from.y)-Math.hypot(q.x-from.x,q.y-from.y))[0]}}
function blink(a){sparks(P.x,P.y-8,18,['#b184ff','#fff'],80);for(let i=0;i<8;i++){ghosts.push({x:P.x,y:P.y,dir:P.dir,t:i*-.01,blue:true});if(move(P,Math.cos(a)*10,Math.sin(a)*10))break}
  P.inv=Math.max(P.inv,.35);P.state='idle';P.t=0;P.kx=P.ky=0;sparks(P.x,P.y-8,18,['#b184ff','#fff'],80)}
/* ---------- healer spells ---------- */
function guard(k){const n=Math.round(P.max*k);shield={n,max:n,t:8}}
function sanctum(k){circles=[{x:P.x,y:P.y,r:42,t:6,k,tick:0}]}
function tend(c,dt){c.t-=dt;if(Math.hypot(P.x-c.x,P.y-c.y)>400)return false;
  if((c.tick-=dt)<=0){c.tick+=.5;if(Math.hypot(P.x-c.x,P.y-c.y)<c.r)heal(c.k/2);
    for(const e of boars)if(!e.dead&&!e.prop&&!(e.fx?.slow?.t>.6)&&Math.hypot(e.x-c.x,e.y-c.y)<c.r+e.r*.5)Skills.apply(e,'slow',1.6)}
  return c.t>0}

/* ---------- the bow: hold to draw, let go to shoot ---------- */
const power=()=>clamp((P.t-BOW.min)/(BOW.full*(T('quick')?.85:1)*(window.Arts?.draw()||1)-BOW.min),0,1);
function nock(){P.state='draw';P.t=ready?BOW.full:0;ready=false;P.buffer=0;chimed=false;P.aim=aimMouse();P.dir=face(P.aim);beep(200,.12,'triangle',.025,120)}
function loose(){const k=power(),full=k>=1,mix=(a,b)=>a+(b-a)*k;P.aim=aimMouse();P.dir=face(P.aim);
  shoot({a:P.aim,dmg:mix(BOW.tap,BOW.max)*(!full&&T('snap')?1.3:1),v:mix(BOW.speedTap,BOW.speedMax),range:mix(BOW.rangeTap,BOW.rangeMax),kb:mix(BOW.kbTap,BOW.kbMax),big:full,pierce:full?T('pierce')?2:1:0,...(full&&T('chill')?{type:'slow',dur:1.5}:{}),col:full?'#ffd45e':null,drop:full&&T('fetch')});
  if(full&&T('twin')&&++fulls%3===0)shoot({a:P.aim+.09,dmg:BOW.max*.5,v:BOW.speedMax,range:BOW.rangeMax,kb:BOW.kbTap,col:'#7fe8dc'});
  if(full){drewFull=true;shake=Math.max(shake,2)}
  P.state='loose';P.t=0;P.buffer=0;beep(full?620:480,.09,'triangle',.06,-300)}
/* ---------- the staff: hold to keep casting ---------- */
function conjure(){P.state='cast';P.t=0;P.buffer=0;P.aim=aimMouse();P.dir=face(P.aim);beep(420,.16,'sine',.03,300)}
const fifth=()=>T('fifth')&&++cast5%5===0;
function orb(){P.aim=aimMouse();P.dir=face(P.aim);const big=fifth();shoot({a:P.aim,dmg:STAFF.dmg*(big?1.35:1),v:STAFF.speed,range:STAFF.range,kb:STAFF.kb,r:STAFF.r*(big?1.9:T('wide')?1.25:1),orb:big?5:3,col:big?'#fff0b0':T('well')?'#ffc25a':'#a58bff',well:T('well'),ripple:T('ripple')?2.5:0,linger:T('linger')});P.state='loose';P.t=0;beep(760,.1,'triangle',.045,-300)}
const base={attack,updatePlayer,hurtPlayer,hurtBoar,interact,useVault,press,drawMenu,wipe,respawn,update};
attack=function(){if(!ranged())return base.attack();
  if(P.dead||dialog)return;if(P.state==='idle'||P.state==='walk')(bow()?nock:conjure)();else if(P.state==='loose')P.buffer=.3};
updatePlayer=function(dt){
  base.updatePlayer(dt);if(P.state==='dodge')P.rolled=time;if(P.dead||dialog)return;
  if(P.state==='attack'&&P.step===2&&P.t>=CFG.combo[2].w+CFG.combo[2].a&&waved!==P.hitSet&&T('wave')){waved=P.hitSet;shoot({a:P.aim,dmg:13,v:250,range:95,kb:60,pierce:99,wave:1,col:'#8fd8f0'});arrows[arrows.length-1].hit=P.hitSet;      // it only strikes those the blade did not reach
    beep(560,.18,'sine',.05,-260)}
  if(P.state==='attack'&&P.step===2&&P.t>=CFG.combo[2].w+CFG.combo[2].a&&waved!==P.hitSet&&T('turning')){waved=P.hitSet;let n=0;for(const e of[...boars]){const x=e.x-P.x,y=e.y-P.y;if(e.dead||P.hitSet?.has?.(e)||Math.hypot(x,y)>44+(e.r||0)||Math.cos(Math.atan2(y,x)-P.aim)>.35||zoneOf(e.x,e.y)!==zoneOf(P.x,P.y))continue;zap(e,20,90,Math.atan2(y,x));n++}
    Skills.ring(40,'#ffb48a',.22);if(n)beep(330,.12,'triangle',.05,120)}
  if(P.state==='draw'){const[ix,iy]=moveInput();if(T('steady')&&P.t<BOW.full)P.t+=dt*(ix||iy?-.1:.17);      // the Ridgewind Bow likes a calm stand
    P.aim=aimMouse();P.dir=face(P.aim);
    if(ix||iy){const sp=CFG.player.speed*BOW.walk*(window.Equip?Equip.speedMul():1);move(P,ix*sp*dt,iy*sp*dt);P.anim+=dt*5}else P.anim=0;
    if(power()>=1&&!chimed){chimed=true;beep(1250,.07,'sine',.04,150)}
    if(!held('attack')&&P.t>=BOW.min)loose()}
  else if(P.state==='cast'||P.state==='loose'&&is('mage')){const[ix,iy]=moveInput();
    if(ix||iy){const sp=CFG.player.speed*STAFF.walk*(window.Equip?Equip.speedMul():1);move(P,ix*sp*dt,iy*sp*dt);P.anim+=dt*5}else P.anim=0;
    if(P.state==='cast'){P.aim=aimMouse();P.dir=face(P.aim);if(P.t>=STAFF.cast)orb()}
    else if(P.t>=STAFF.recover){if(held('attack')||P.buffer>0)conjure();else P.state='idle'}}
  else if(P.state==='loose'&&P.t>=BOW.recover){if(held('attack')||P.buffer>0)nock();else P.state='idle'}};
/* a shield is lent to your HP for the length of the hit, so armor still counts and it can save your life */
hurtPlayer=function(dmg,x,y){dmg=Math.round(dmg*LIST[S.id].hurt*(T('sturdy')?.94:1));if(P.inv<=0&&dmg>1&&T('answer')){if(time-struck>5)beep(520,.5,'sine',.05,-6);struck=time}if(!shield)return base.hurtPlayer(dmg,x,y);
  const all=P.hp+shield.n;P.hp=all;base.hurtPlayer(dmg,x,y);const left=Math.max(0,shield.n-(all-P.hp));P.hp=Math.max(0,P.hp-left);
  if(left<shield.n)beep(900,.1,'triangle',.05,-200);shield.n=left;if(!left||P.dead)shield=null};
/* Founder's Mace: a blow you took rings on for five seconds, and goes into your next swing that lands */
function answer(){if(!T('answer')||time-struck>5)return false;struck=-9;beep(262,.9,'sine',.07,-4);sparks(P.x+Math.cos(P.aim)*18,P.y-8+Math.sin(P.aim)*18,16,['#ffd45e','#fff'],110);return true}
/* the mace hits lighter than the sword, and each swing that lands mends you once */
hurtBoar=function(b,dmg,kb,...r){
  if(BOLD[S.id]&&P.state==='attack'&&dmg>1&&kb>0&&(b.boss||b.lord||b.boss2||b.elite)&&!window.Dual?.on())dmg*=BOLD[S.id];
  if(is('healer')&&P.state==='attack'&&dmg>1&&kb>0&&!b.prop){dmg*=MACE.dmg;if(answered!==P.hitSet&&answer())answered=P.hitSet;if(answered===P.hitSet)dmg*=2;if(lastSwing!==P.hitSet){lastSwing=P.hitSet;extra=[b,0];heal(P.step===2?MACE.last:MACE.heal,true)}else if(b!==extra[0]&&extra[1]<2&&T('crowd')){extra=[b,extra[1]+1];heal((P.step===2?MACE.last:MACE.heal)*.35,true)}}
  const toll=is('healer')&&P.state==='attack'&&P.step===2&&dmg>1&&!b.prop&&T('toll'),out=base.hurtBoar(b,dmg,kb,...r);if(toll&&!b.dead)Skills.apply(b,'slow',1.5);return out};

/* ---------- hooks ---------- */
update=function(dt){base.update(dt);
  if(onF2()&&S.picked&&!S.locked){S.locked=true;save()}             // an older save can wake on Floor 2 with a choice already made
  bolts=bolts.filter(b=>(b.t+=dt)<b.dur);
  if(menu||dialog||hitstop>0)return;
  if(shield&&(shield.t-=dt)<=0)shield=null;circles=circles.filter(c=>tend(c,dt));
  if(spent.length)pickUp(dt);embers=embers.filter(q=>burn(q,dt));arrows=arrows.filter(o=>fly(o,dt));echoes=echoes.filter(q=>(q.t-=dt)>0||boom(q.o));rains=rains.filter(q=>fall(q,dt))};
interact=function(){if(!dialog&&!P.dead&&!warp&&atRack()){P.state='idle';if(S.locked)num(P.x,P.y-28,'YOUR PATH IS SET','#a8e6ff',false);else openMenu('class');return}base.interact()};
let climb=null;                                            // what GO UP does: the stairs, or the Firstlight waystone
useVault=function(){
  if(!onF2()&&!warp&&!f2.state.fade&&floor1BossDefeated&&!S.locked&&nearStairs()){P.state='idle';climb=null;openMenu('classlock');return true}
  return base.useVault()};
press=function(code){if((menu==='class'||menu==='classlock')&&code===bind.interact){openMenu(menu);return}base.press(code)};
wipe=function(){load(null);base.wipe()};
respawn=function(){quiet();base.respawn()};
drawMenu=function(){
  if(menu==='class'){buttons=[];const[x,y]=frameMenu('CHOOSE YOUR CLASS',364,208);
    Object.entries(LIST).forEach(([id,c],i)=>{const cx=x+10+(i%2)*174,cy=y+27+(i>>1)*77,on=S.id===id;R(g,O,cx,cy,170,73);R(g,on?'#ffe9a8':'#e3c48a',cx+1,cy+1,168,71);
      R(g,'#d9bd85',cx+5,cy+5,26,26);weaponIcon(Equip.heldBy(id),cx+18,cy+18);
      text(c.name,cx+37,cy+9,'#2f7f86',null);text('WEAPON: '+c.weapon,cx+37,cy+20,'#8a5a10',null);
      c.lines.forEach((l,j)=>text(l,cx+7,cy+37+j*9,'#5a3526',null));text(c.note,cx+7,cy+60,'#8c3a30',null);
      button(cx+112,cy+6,53,14,on?'CURRENT':'CHOOSE',()=>pick(id),on)});
    ctext('SWITCH AS OFTEN AS YOU LIKE ON FLOOR 1.',VW/2,y+184,'#5a3526',null);ctext('YOUR CLASS LOCKS WHEN YOU GO UP TO FLOOR 2.',VW/2,y+194,'#b5503c',null);return}
  if(menu==='classlock'){buttons=[];const c=LIST[S.id],[x,y]=frameMenu('GO UP TO FLOOR 2?',280,104);
    ctext('YOU ARE '+aClass()+'.',VW/2,y+30,'#2f7f86',null);ctext('ONCE YOU GO UP YOU CAN NEVER CHANGE CLASS.',VW/2,y+43,'#b5503c',null);ctext('THE WEAPON RACK IN TOWN LETS YOU SWITCH.',VW/2,y+54,'#5a3526',null);
    button(x+12,y+74,124,16,'GO UP AS '+c.name,()=>{S.picked=S.locked=true;openMenu(menu);save();climb?climb():base.useVault()});button(x+144,y+74,124,16,'NOT YET',()=>openMenu(menu),true);return}
  base.drawMenu()};

/* ---------- pictures ---------- */
const wood=()=>LOOK[inHand()];
/* the bow in hand. k: how far the string is pulled, 0-1 */
function draw(hx,hy,a){if(is('mage'))return drawStaff(hx,hy,a);if(is('healer'))return drawMace(hx,hy,a);
  const c=Math.cos(a),s=Math.sin(a),k=P.state==='draw'?.25+.75*power():0,[w,hi]=wood(),full=P.state==='draw'&&power()>=1,at=(f,u)=>[hx+c*f-s*u,hy+s*f+c*u];
  const limb=(col,b,big)=>{for(let u=-9;u<=9;u++){const[x,y]=at(10-u*u*.075-k*Math.abs(u)*.12,u*(1-k*.1));R(g,col,x-b,y-b,2+b*2,2+b*2)}};
  limb(O,1);limb(w,0);for(const u of[-9,-8,8,9]){const[x,y]=at(10-u*u*.075-k*Math.abs(u)*.12,u*(1-k*.1));R(g,hi,x,y,2,2)}
  for(const[u,o,col]of DECO[inHand()]||[]){const[x,y]=at(10+o-u*u*.075-k*Math.abs(u)*.12,u*(1-k*.1));R(g,col,x,y,2,2)}
  for(const e of[-9,9])for(let i=0;i<=8;i++){const t=i/8,[x,y]=at((3.9-k)*(1-t)+(3.9-k*8)*t,e*(1-k*.1)*(1-t));R(g,'#f6efe0',x,y,1,1)}
  if(P.state==='draw'){const back=3.9-k*8;shaft(...at(back+13,0),a,full?'#ffd45e':null);
    if(full&&(time*10|0)%2){const[x,y]=at(back+15,0);R(g,'#fff',x-1,y-1,3,3)}}}
function shaft(x,y,a,col){const c=Math.cos(a),s=Math.sin(a);for(let i=0;i<13;i++)R(g,O,x-c*i-1,y-s*i-1,3,3);
  for(let i=0;i<13;i++)R(g,i<3?col||'#e8edf4':i>10?'#fff':'#c98f56',x-c*i,y-s*i,i<2?2:1,i<2?2:1)}
const gem=()=>LOOK[inHand()][2];
function drawStaff(hx,hy,a){const c=Math.cos(a),s=Math.sin(a),[w,hi]=wood(),k=P.state==='cast'?clamp(P.t/STAFF.cast,0,1):0,x=hx+c*15,y=hy+s*15;
  for(let i=-6;i<14;i++)R(g,O,hx+c*i-1,hy+s*i-1,4,4);for(let i=-6;i<14;i++)R(g,i>10||i<-4?hi:w,hx+c*i,hy+s*i,2,2);
  if(k){g.globalAlpha=.25+k*.3;disc(g,gem(),x,y,4+k*4|0);g.globalAlpha=1}
  R(g,O,hx+c*10-2,hy+s*10-2,5,5);R(g,'#f0b541',hx+c*10-1,hy+s*10-1,3,3);head(inHand(),x,y,a,4)}
function drawMace(hx,hy,a){const c=Math.cos(a),s=Math.sin(a),[w,hi]=wood(),x=hx+c*14,y=hy+s*14;
  for(let i=-2;i<12;i++)R(g,O,hx+c*i-1,hy+s*i-1,4,4);for(let i=-2;i<12;i++)R(g,i<1?hi:w,hx+c*i,hy+s*i,2,2);
  head(inHand(),x,y,a,3)}
/* staff or mace on your back */
function restRod(hx,hy,up){const[w,hi]=wood(),long=is('mage'),top=(x,y,a)=>head(inHand(),x,y-(long?1:0),a,long?3:2);
  if(!up){const y0=long?-9:-4;R(g,O,hx-9,hy+y0,4,18+(long?1:-6));R(g,w,hx-8,hy+y0,2,17+(long?1:-6));R(g,hi,hx-8,hy+7,2,1);top(Math.round(hx-7),Math.round(hy+y0-1),-Math.PI/2);return}
  const n=long?15:12;for(let i=0;i<n;i++)R(g,O,hx-7+i,hy-6+i,4,3);for(let i=0;i<n;i++)R(g,i>n-3?hi:w,hx-6+i,hy-5+i,2,1);top(Math.round(hx-6),Math.round(hy-6),-Math.PI*.75)}
/* the bow on your back while you walk */
function rest(hx,hy,up){if(!bow())return restRod(hx,hy,up);const[w,hi]=wood();
  const b=(col,d)=>{for(let u=-8;u<=8;u++){const f=Math.round(5-u*u*.07);R(g,col,(up?hx-3+f:hx-4-f)-d,hy+u-d,2+d*2,1+d*2)}};
  b(O,1);b(w,0);for(const u of[-8,8])R(g,hi,up?hx-2:hx-5,hy+u,2,1);
  for(const[u,o,col]of DECO[inHand()]||[]){const f=Math.round(5-u*u*.07)+(o>1?1:0);if(Math.abs(u)<9)R(g,col,up?hx-3+f:hx-4-f,hy+u,2,1)}if(up)R(g,'#f6efe0',hx-2,hy-7,1,15)}
function bowIcon(id,x,y){const[w,hi]=LOOK[id];
  for(const[col,d]of[[O,1],[w,0]])for(let u=-9;u<=9;u++)R(g,col,x+Math.round(5-u*u*.1)-d,y+u-d,3+d*2,1+d*2);
  for(const u of[-9,-8,8,9])R(g,hi,x+Math.round(5-u*u*.1),y+u,3,1);for(const[u,o,col]of DECO[id]||[])R(g,col,x+Math.round(5-u*u*.1)+o,y+u,2,2);R(g,'#8a7661',x-3,y-8,1,17);
  R(g,O,x-8,y-1,16,3);R(g,'#c98f56',x-7,y,13,1);R(g,'#e8edf4',x+5,y-1,3,3);R(g,'#fff',x-8,y-1,2,3)}
function weaponIcon(id,x,y){const who=Equip.WEAPONS[id].cls;
  if(who==='archer')return bowIcon(id,x,y);
  if(who==='swordsman'){const c={starter:'#d8dde6',ironleaf:'#8cd46a',fang:'#ff8a6a',edge:'#ff8ab0',mistsaber:'#7fe8dc',streamsword:'#6fb8f0',dusksword:'#b9a8ff',spokesword:'#ffb48a'}[id];for(let i=0;i<13;i++)R(g,O,x-8+i,y+4-i,5,4);for(let i=0;i<13;i++)R(g,i>10?'#fff':c,x-7+i,y+5-i,3,2);R(g,'#c9a24a',x-8,y+2,3,2);R(g,'#c9a24a',x-5,y+5,4,2);R(g,'#8a4a38',x-9,y+7,3,3);return}
  const[w,hi]=LOOK[id];for(let i=0;i<12;i++)R(g,O,x-9+i,y+5-i,4,4);for(let i=0;i<12;i++)R(g,i<2?hi:w,x-8+i,y+6-i,2,2);
  if(who==='mage'){R(g,O,x-1,y-3,5,5);R(g,'#f0b541',x,y-2,3,3);head(id,x+5,y-5,0,HEAD[id]?4:5)}else head(id,x+3,y-4,-Math.PI/4,3)}
/* world layer, called by Skills.draw */
function fx(){
  for(const q of embers){const k=Math.min(1,q.t*2);g.globalAlpha=.3*k;disc(g,'#ff9b3a',q.x,q.y,q.r,q.r*.7|0);g.globalAlpha=k;for(let i=0;i<7;i++){const a=i*2.4,r=q.r*Math.sqrt(i/7)*.85,h=3+Math.sin(time*11+i*2)*2;R(g,'#ff7a3a',q.x+Math.cos(a)*r-1,q.y+Math.sin(a)*r*.7-h,3,h+1);R(g,'#ffe08a',q.x+Math.cos(a)*r,q.y+Math.sin(a)*r*.7-h+2,1,h-1)}g.globalAlpha=1}
  for(const s of spent){if(s.t<1.6&&(time*8|0)%2)continue;g.globalAlpha=.3+.12*Math.sin(time*5);disc(g,'#ffd45e',s.x,s.y,9,6);g.globalAlpha=1;shaft(s.x+4,s.y+1-Math.abs(Math.sin(time*3))*2,.5,'#ffd45e')}
  if(ready&&!P.dead)for(let i=0;i<3;i++){const a=time*4+i*TAU/3;R(g,'#ffd45e',P.x+Math.cos(a)*11,P.y-9+Math.sin(a)*7,2,2)}
  if(!P.dead&&T('answer')&&time-struck<5)for(let a=0;a<TAU;a+=.5)R(g,'#ffd45e',P.x+Math.cos(a)*(10+Math.sin(time*9)*1.5),P.y-9+Math.sin(a)*(11+Math.sin(time*9)*1.5),1,1);
  for(const c of circles){const k=Math.min(1,c.t);g.globalAlpha=.2*k;disc(g,'#ffe9a0',c.x,c.y,c.r,c.r*.8|0);g.globalAlpha=.85*k;for(let a=0;a<TAU;a+=.14)R(g,'#ffd45e',c.x+Math.cos(a+time*.3)*c.r,c.y+Math.sin(a+time*.3)*c.r*.8,2,2);
    for(let i=0;i<8;i++){const u=(time*.6+i*.125)%1;g.globalAlpha=(1-u)*k;R(g,i%2?'#fff':'#a5e27a',c.x+Math.sin(i*2.6)*c.r*.7,c.y+Math.cos(i*1.9)*c.r*.5-u*22,2,2)}g.globalAlpha=1}
  if(shield&&!P.dead){const k=shield.n/shield.max;g.globalAlpha=shield.t<1.5&&(time*8|0)%2?.2:.35+.4*k;for(let a=0;a<TAU;a+=.2)R(g,(a*5|0)%3?'#ffe9a0':'#fff',P.x-1+Math.cos(a+time)*13,P.y-9+Math.sin(a+time)*15,2,2);g.globalAlpha=1}
  for(const b of bolts){const k=b.t/b.dur;g.globalAlpha=1-k;
    if(b.ring){const r=b.ring*(.4+.6*k);for(let a=0;a<TAU;a+=.13)R(g,b.col,b.x+Math.cos(a)*r,b.y+Math.sin(a)*r*.85,2,2)}
    else{const d=Math.hypot(b.x2-b.x,b.y2-b.y),n=Math.max(2,d/3|0),px=-(b.y2-b.y)/(d||1),py=(b.x2-b.x)/(d||1);for(let i=0;i<=n;i++){const j=Math.sin(i*1.9+(time*20|0)*2.3)*4*Math.sin(i/n*Math.PI),x=b.x+(b.x2-b.x)*i/n+px*j,y=b.y+(b.y2-b.y)*i/n+py*j;R(g,b.col,x-1,y-1,4,4);R(g,'#fff',x,y,2,2)}}
    g.globalAlpha=1}
  for(const q of rains)if(q.star){const k=q.t/q.star;g.globalAlpha=.2;disc(g,'#b184ff',q.x,q.y,q.r,q.r*.8|0);g.globalAlpha=.8;for(let a=0;a<TAU;a+=.14)R(g,'#d9c2ff',q.x+Math.cos(a)*q.r,q.y+Math.sin(a)*q.r*.8,2,2);g.globalAlpha=1;
    const h=(1-k)*150,x=q.x+h*.35,y=q.y-h;for(let i=1;i<9;i++){g.globalAlpha=.6-i*.065;disc(g,i%2?'#b184ff':'#ffd45e',x+i*2.4,y-i*7,6-i*.6|0)}g.globalAlpha=1;disc(g,O,x,y,8);disc(g,'#b184ff',x,y,7);disc(g,'#fff',x-1,y+1,3)}
  for(const q of rains){if(q.star)continue;g.globalAlpha=.16;disc(g,'#ffd45e',q.x,q.y,q.r,q.r*.8|0);g.globalAlpha=.7;for(let a=0;a<TAU;a+=.16)R(g,'#ffd45e',q.x+Math.cos(a)*q.r,q.y+Math.sin(a)*q.r*.8,2,2);g.globalAlpha=1;
    if(q.t<1.45)for(let i=0;i<9;i++){const k=(q.t*2.6+i*.37)%1,x=q.x+Math.sin(i*2.4+Math.floor(q.t*2.6+i*.37)*1.7)*q.r*.8,y=q.y+Math.cos(i*3.1)*q.r*.6-(1-k)*70;R(g,O,x-1,y-10,3,11);R(g,'#c98f56',x,y-9,1,8);R(g,'#e8edf4',x,y-2,1,3)}}
  for(const o of arrows){if(o.bolt){const c=Math.cos(o.a),s=Math.sin(o.a);for(let i=0;i<8;i++)R(g,O,o.x-c*i-1,o.y-s*i-1,3,3);for(let i=0;i<8;i++)R(g,i<2?'#fff':o.col,o.x-c*i,o.y-s*i,2,1);continue}
    if(o.wave){const n=6+o.gone*.09;for(let u=-n;u<=n;u++){const f=-u*u/(n*1.6),x=o.x+Math.cos(o.a)*f-Math.sin(o.a)*u,y=o.y+Math.sin(o.a)*f+Math.cos(o.a)*u;g.globalAlpha=.55;R(g,'#4aa8c8',x-Math.cos(o.a)*4-1,y-Math.sin(o.a)*4-1,3,3);g.globalAlpha=1;R(g,Math.abs(u)<n*.6?'#fff':'#a9e8f4',x-1,y-1,2,2)}continue}
    if(o.orb){for(let i=1;i<5;i++){g.globalAlpha=.5-i*.1;disc(g,o.col,o.x-Math.cos(o.a)*i*4,o.y-Math.sin(o.a)*i*4,Math.max(1,o.orb-i*.5|0))}g.globalAlpha=1;disc(g,O,o.x,o.y,o.orb+1);disc(g,o.col,o.x,o.y,o.orb);R(g,'#fff',o.x-1,o.y-2,2,2);continue}
    if(o.beam){for(let i=0;i<26;i+=2){g.globalAlpha=1-i/28;R(g,i<8?'#fff':o.col,o.x-Math.cos(o.a)*i-2,o.y-Math.sin(o.a)*i-2,4,4)}g.globalAlpha=1;continue}
    if(o.col){g.globalAlpha=.35;for(let i=14;i<24;i+=2)R(g,o.col,o.x-Math.cos(o.a)*i,o.y-Math.sin(o.a)*i,2,2);g.globalAlpha=1}shaft(o.x,o.y,o.a,o.col)}
  if(!dialog&&!menu&&!P.dead&&atRack())prompt_(S.locked?'CLASS: '+LIST[S.id].name:'['+K('interact')+'] CHOOSE CLASS',RACK.x,RACK.y-42)}

/* ---------- save ---------- */
function load(d){S=blank();quiet();drewFull=false;if(d&&LIST[d.id]){S.id=d.id;S.picked=!!d.picked;S.locked=!!d.locked}}
/* what Maribel tells a new climber */
const tip=()=>{const A=K('attack'),B=K('skill'),D=K('dodge');return{swordsman:`${A} to swing, three in a row. ${B} for Comet Lunge. ${D} to roll.`,archer:`Hold ${A} to draw, let go to shoot. ${B} for Longshot. ${D} to roll.`,
  mage:`Hold ${A} to throw orbs. ${B} for Ember Burst. ${D} to roll.`,healer:`${A} to swing. Every hit mends you. ${B} for Dawn Smite. ${D} to roll.`}[S.id]};
return{get softly(){return easy>0},answer,fifth,get spent(){return spent},get embers(){return embers},LIST,BOW,STAFF,MACE,RACK,zap,spot,zoneOf,bow,own,ranged,is,pick,shoot,rain,star,chain,mark,blink,guard,sanctum,heal,tip,draw,rest,weaponIcon,fx,load,reset:()=>load(null),save:()=>({...S}),
  get shield(){return shield&&shield.n},near:(o,r)=>arrows.some(a=>Math.hypot(a.x-o.x,a.y+6-o.y)<r),
  /* every way up from Floor 1 goes through here, so the class always locks */
  goUp(fn){if(S.locked)return fn();climb=fn;menu=null;openMenu('classlock')},
  get id(){return S.id},get locked(){return S.locked},get picked(){return S.picked},get drewFull(){return drewFull},get arrows(){return arrows},
  /* spells that glow in the dark: [x, y, radius] */
  get lights(){return[...embers.map(q=>[q.x,q.y,32]),...spent.map(s=>[s.x,s.y,22]),...arrows.map(o=>[o.x,o.y,22]),...bolts.map(b=>[b.x2??b.x,b.y2??b.y,(b.ring||14)+14]),...rains.map(q=>[q.x,q.y,q.r+8]),...circles.map(c=>[c.x,c.y,c.r+14])]}};
})();
