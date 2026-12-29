"use strict";
/* state.js: config, canvas, helpers, audio, saving, runtime state */
/* ================= TUNING: change combat feel here ================= */
const CFG={
  player:{speed:78,hp:100,hurtIframes:1.0,knockback:190},
  dodge:{speed:235,time:.2,iframes:.3,cooldown:.65},
  combo:[ // windup, active, recover (seconds)
    {w:.05,a:.08,r:.16,dmg:10,kb:120,reach:26,arc:1.25,lunge:55},
    {w:.05,a:.08,r:.16,dmg:11,kb:135,reach:26,arc:1.25,lunge:55},
    {w:.09,a:.10,r:.26,dmg:18,kb:250,reach:30,arc:1.6,lunge:90}],
  skill:{name:"Comet Lunge",charge:.28,dash:.18,speed:390,recover:.38,dmg:34,kb:300,cooldown:4},
  sweep:{name:'Harvest Crescent',level:3,charge:.36,time:.22,recover:.42,dmg:28,kb:340,range:48,half:2.6,cooldown:7},
  spitter:{hp:65,dmg:12,sight:150,retreat:48,speed:24,windup:.9,cooldown:1.7,shot:125,life:1.5,respawn:10,xp:35},
  boss:{name:'Old Grimtusk',hp:750,speed:34,respawn:60,xp:150,charge:{tell:.9,time:.6,speed:215,dmg:24},slam:{tell:1,radius:58,dmg:28},burst:{tell:.9,speed:110,dmg:14},contact:10,rare:1/15},
  quest:{need:5,col:60,xp:120},
  hunt:{col:120,xp:250},
  forge:{tusk:3,col:120},
  vest:{hide:6,col:50,def:4},
  lord:{name:'CINDERHORN, FLOOR WARDEN',hp:1700,speed:38,contact:14,col:300,xp:600,def:2,
    cleave:{tell:.8,r:74,half:1.15,dmg:30},slam:{tell:.95,r:66,dmg:34},ring:{tell:.8,r:135,dmg:30},
    ember:{tell:1,r:22,dmg:24,n:4,n2:8},charge:{tell:.6,time:.5,speed:250,dmg:32},p2:{speed:1.4,tell:.8,dmg:1.15}},
  bounties:{boar:{name:'BOAR HUNT',target:'BRISTLE BOARS',short:'BOARS',need:6,col:45,xp:80},
    spit:{name:'THORN HUNT',target:'THORNSPITTERS',short:'THORNS',need:3,col:60,xp:100},
    tusk:{name:'TUSK HUNT',target:'OLD GRIMTUSK',short:'GRIMTUSK',need:1,col:100,xp:150}},
  boar:{hp:85,dmg:14,wander:22,chase:44,sight:82,windup:.6,charge:.38,chargeSpeed:175,rest:.8,iframes:.22,respawn:7,xp:25}
};
const T=16, COLS=48, ROWS=68, WW=COLS*T, WH=ROWS*T;      // Floor 1's town and the fields right in front of it. The land around them: OUT in maps.js

/* ================= canvas ================= */
const cv=document.getElementById('game'), g=cv.getContext('2d');
let VW=384,VH=216,SCALE=3;
function resize(){
  const d=window.devicePixelRatio||1, W=Math.max(1,innerWidth*d), H=Math.max(1,innerHeight*d);
  SCALE=Math.max(1,Math.floor(Math.min(W/380,H/220)));
  VW=Math.max(1,Math.floor(W/SCALE)); VH=Math.max(1,Math.floor(H/SCALE));
  cv.width=VW; cv.height=VH;
  cv.style.width=VW*SCALE/d+'px'; cv.style.height=VH*SCALE/d+'px';
  // on whole screen pixels: centered by CSS, an odd window size would put the picture half a pixel off and soften it
  cv.style.position='absolute';cv.style.left=Math.floor((W-VW*SCALE)/2)/d+'px';cv.style.top=Math.floor((H-VH*SCALE)/2)/d+'px';
  g.imageSmoothingEnabled=false;
}
addEventListener('resize',resize); resize();

/* ================= helpers ================= */
const clamp=(v,a,b)=>v<a?a:v>b?b:v, rand=(a,b)=>a+Math.random()*(b-a), TAU=Math.PI*2;
let seed=7; const srand=()=>(seed=(seed*16807)%2147483647)/2147483647;
const angDiff=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return[c,x]}
function R(x,c,px,py,w=1,h=1){x.fillStyle=c;x.fillRect(Math.round(px),Math.round(py),w,h)}
function disc(x,c,cx,cy,rx,ry=rx){x.fillStyle=c;for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(1-(y*y)/((ry+.5)*(ry+.5))));x.fillRect(Math.round(cx-w),Math.round(cy+y),w*2+1,1)}}

/* ================= pixel font (3x5, wide M N W) ================= */
const FONT={A:"010101111101101",B:"110101110101110",C:"011100100100011",D:"110101101101110",E:"111100110100111",F:"111100110100100",G:"011100101101011",H:"101101111101101",I:"111010010010111",J:"001001001101010",K:"101101110101101",L:"100100100100111",M:"1000111011101011000110001",N:"10011101101110011001",O:"010101101101010",P:"110101110100100",Q:"01101001100110110111",R:"110101110101101",S:"011100010001110",T:"111010010010010",U:"101101101101111",V:"101101101101010",W:"1000110001101011010101010",X:"101101010101101",Y:"101101010010010",Z:"111001010100111",
0:"111101101101111",1:"010110010010111",2:"110001010100111",3:"110001010001110",4:"101101111001001",5:"111100110001110",6:"011100111101111",7:"111001010010010",8:"111101111101111",9:"111101111001110",
".":"00001",",":"00011","!":"11101","?":"110001010000010",":":"01010","'":"11000","-":"000000111000000","+":"000010111010000","/":"001001010100100"," ":"0000000000","%":"101001010100101"};
FONT["["]="1110101011";FONT["]"]="1101010111";
const gw=ch=>(FONT[ch]||FONT['?']).length/5;
const tw=s=>[...s.toUpperCase()].reduce((a,c)=>a+gw(c)+1,-1);
/* on the screen every line of text is painted once and then kept as a picture. Letters were half the drawing time of a frame when each pixel was drawn on its own */
const LINES_=new Map();
function text(s,x,y,col='#fff8e7',sh='#2a1b1f',sc=1,ctx=g){
  if(ctx===g){s=''+s;if(!s)return;const k=s+'|'+col+'|'+sh+'|'+sc;let c=LINES_.get(k);
    if(!c){const[a,b]=mk(tw(s)*sc+2,5*sc+2);glyphs(s,0,0,col,sh,sc,b);c=a;if(LINES_.size>500)LINES_.delete(LINES_.keys().next().value);LINES_.set(k,c)}
    g.drawImage(c,Math.round(x),Math.round(y));return}
  glyphs(s,x,y,col,sh,sc,ctx)}
function glyphs(s,x,y,col,sh,sc,ctx){
  for(const pass of sh?[[1,sh],[0,col]]:[[0,col]]){
    let cx=Math.round(x); ctx.fillStyle=pass[1];
    for(const ch of s.toUpperCase()){const b=FONT[ch]||FONT['?'],w=b.length/5;
      for(let i=0;i<b.length;i++)if(b[i]==='1')ctx.fillRect(cx+(i%w)*sc+pass[0],Math.round(y)+Math.floor(i/w)*sc+pass[0],sc,sc);
      cx+=(w+1)*sc}
  }
}
const ctext=(s,x,y,c,sh,sc=1)=>text(s,x-tw(s)*sc/2,y,c,sh,sc);
/* ================= audio ================= */
let AC=null,volume=1;      // 0 to 1, from the slider in Pause and Settings
function beep(f,d=.08,type='square',vol=.04,slide=0){
  if(!AC||muted||volume<=0)return;vol=Math.max(.0011,vol*volume);const t=AC.currentTime,o=AC.createOscillator(),v=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);
  v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(AC.destination);o.start(t);o.stop(t+d);
}
const sfx={swing:()=>beep(420,.07,'triangle',.05,-260),hit:()=>{beep(170,.09,'square',.06,-100);beep(900,.04,'square',.025)},hurt:()=>beep(220,.22,'sawtooth',.07,-160),
  dodge:()=>beep(300,.1,'sine',.06,260),charge:()=>beep(300,.28,'sawtooth',.035,700),skill:()=>beep(1200,.25,'triangle',.07,-800),
  die:()=>[1400,1000,700].forEach((f,i)=>setTimeout(()=>beep(f,.14,'triangle',.05,-200),i*55)),talk:()=>beep(520,.03,'square',.015),up:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.12,'square',.04),i*90))};

/* ================= bindings & saving ================= */
const ACTIONS=[['up','MOVE UP','KeyW'],['down','MOVE DOWN','KeyS'],['left','MOVE LEFT','KeyA'],['right','MOVE RIGHT','KeyD'],['attack','ATTACK','Mouse0'],['dodge','DODGE','KeyQ'],['skill','SKILL SLOT 1','Digit1'],['skill2','SKILL SLOT 2','Digit2'],['skill3','SKILL SLOT 3','Digit4'],['skill4','SKILL SLOT 4','Digit5'],['potion','DRINK POTION','Digit3'],['sprint','SPRINT','ShiftLeft'],
  ['interact','TALK / NEXT','KeyF'],['inventory','INVENTORY','KeyE'],['skills','SKILLS','KeyK'],['map','FULL MAP','KeyM'],['mute','MUTE','KeyN'],['pause','PAUSE','KeyP'],['hitboxes','HITBOXES','KeyH'],['reset','RESPAWN IN TOWN','KeyR']];
const DEFAULTS=Object.fromEntries(ACTIONS.map(a=>[a[0],a[2]]));
const RESERVED=/^(Escape|Arrow|Control|Meta|Alt|OS|F\d|Tab|ContextMenu)/;
const SAVE_KEY='aetherhold-save-v1';
function loadSave(){try{return JSON.parse(localStorage.getItem(SAVE_KEY))||{}}catch(e){return{}}}
const SAVE=loadSave();
let bind={...DEFAULTS};
/* saved keys on top of the defaults, or null if two actions would share a key */
function readBinds(b){const m={...DEFAULTS};for(const k in m)if(typeof b[k]==='string'&&!RESERVED.test(b[k]))m[k]=b[k];
  if(!b.skill2){ // save from before the second skill: keep custom keys, free up 2
    if(m.potion==='Digit2')m.potion='';m.skill2='';const used=()=>Object.values(m);
    const free=list=>list.find(c=>!used().includes(c));
    if(!m.potion)m.potion=free(['Digit3','Digit4','Digit5','KeyG','KeyV','KeyB','KeyC','KeyX','KeyZ']);
    m.skill2=free(['Digit2','Digit4','Digit5','KeyG','KeyV','KeyB','KeyC','KeyX','KeyZ'])}
  for(const a of['skill3','skill4'])if(typeof b[a]!=='string'&&Object.keys(m).some(k=>k!==a&&m[k]===m[a]))   // older save that already uses 4 or 5 for something else
    m[a]=['Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','KeyV','KeyB','KeyC','KeyX','KeyZ'].find(c=>!Object.values(m).includes(c));
  return new Set(Object.values(m)).size===ACTIONS.length?m:null}
if(SAVE.bind)bind=readBinds(SAVE.bind)||bind;
const keyName=c=>({Mouse0:'LMB',Mouse1:'MMB',Mouse2:'RMB',ShiftLeft:'SHIFT',ShiftRight:'R.SHIFT',Space:'SPACE'}[c]||c.replace(/^(Key|Digit)/,'').replace('Numpad','NUM').replace(/^Mouse/,'M').slice(0,8)).toUpperCase();
const K=a=>keyName(bind[a]);

/* ================= state ================= */
const ITEMS={sigil:{name:'CINDER SIGIL',desc:'FLOOR 1 TROPHY. DEF +2, ALWAYS ACTIVE.'},vest:{name:'BOARHIDE VEST',desc:'ARMOR. DEF +4. CLICK TO EQUIP OR REMOVE.'},tusk:{name:'GRIMTUSK IVORY',desc:"BRAM CAN CRAFT A WEAPON FROM IT."},fang:{name:'GRIMTUSK FANG',desc:'RARE BLADE. A SMITH CAN LEVEL IT UP.'},hide:{name:'BOAR HIDE',desc:"ROUGH AND WARM. SELL IT AT BRAM'S STALL."},potion:{name:'HEALTH POTION',desc:'RESTORES 40 HP. CLICK TO DRINK.'}};
const HOMES=[[150,460],[610,475],[245,345],[540,330],[135,250],[655,225],[320,165],[470,115],[200,110]];
const START={x:384,y:905};
const SPITTER_HOMES=[[390,105],[140,110],[585,95]];
let shots=[],bossRt=0,wasIn=false,slamFx=null;
let P,boars,parts,nums,ghosts,drops=[],dialog,shake=0,hitstop=0,time=0,kills=0,coins=0,sword=false,quest='none',qn=0,choiceBtns=[],gk=0,armor=null,floor1BossDefeated=false,warp=null,hazards=[],bounty={boar:null,spit:null,tusk:null},qShow=0,bq='none',hShow=0,inv={hide:0,potion:0},started=false,muted=!!SAVE.muted,debug=false,banner=null,zone='town',zoneT=0,wild=0,lvfx=0,toast=null;
let menu=null,capture=null,note='',confirmWipe=false,buttons=[];
const cam={x:0,y:0};
function spawnWorld(){boars=[...HOMES.map(h=>newBoar(h[0],h[1])),...SPITTER_HOMES.map(h=>newSpitter(h[0],h[1])),...[...PACKS,...MORE].map(h=>h[2]?newSpitter(h[0],h[1]):newBoar(h[0],h[1])),newBoss(),...(floor1BossDefeated?[]:[newLord()])];warp=null;hazards=[];shots=[];wasIn=false;parts=[];nums=[];ghosts=[];dialog=null;banner=null;hitstop=shake=lvfx=0;zone=P.y<WALL_Y?'wild':'town';wild=zone==='wild'?1:0}
function setProgress(s){P.lv=s.lv||1;P.xp=s.xp||0;P.max=CFG.player.hp+(P.lv-1)*10;P.hp=P.max;coins=s.coins||0;sword=!!s.sword;bossRt=s.bossRt||0;gk=s.gk||0;if(s.weapon==='ironleaf')sword=true;quest=s.quest||'none';bq=s.bq||'none';qn=s.qn||0;kills=s.kills||0;inv={hide:0,potion:0,...s.inv};if(s.weapon==='fang'&&!inv.fang)inv.fang=1;
  floor1BossDefeated=!!s.floor1BossDefeated;
  armor=s.armor==='vest'&&inv.vest?'vest':null;bounty={boar:null,spit:null,tusk:null,...s.bounty};
  P.max=CFG.player.hp+(P.lv-1)*10;P.hp=s.hp>0?Math.min(s.hp,P.max):P.max}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify({bind,muted,lv:P.lv,xp:P.xp,coins,kills,inv,sword,quest,qn,bossRt,bq,gk,armor,bounty,floor1BossDefeated,hp:Math.max(0,Math.round(P.hp)),weapon:inv.fang?'fang':sword?'ironleaf':'starter'}))}catch(e){}}
function respawn(){const old=P;P=newPlayer();setProgress({lv:old.lv,xp:old.xp,coins,kills,inv,sword,quest,qn,bossRt,bq,gk,armor,bounty,floor1BossDefeated});drops=[];spawnWorld();snapCam();zoneT=2.5;save()}
function wipe(){P=newPlayer();setProgress({});drops=[];spawnWorld();snapCam();save()}
