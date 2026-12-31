"use strict";
/* save.js: unified save + spawn points. Load LAST (after floor2.js).
   Everything lives in rpg_save_v1. The two older keys are still written so nothing that reads them breaks. */
(function(){
const KEY='rpg_save_v1',BACKUP='rpg_save_v1_bak';
/* On reload you wake at your spawn point. Set to false to resume where you stood instead. */
const RELOAD_AT_SPAWN=true;
const f2=window.floor2;
const base={save,respawn,wipe,press,drawMenu,drawHUD,render};
let spawn=null,appearance={tint:'default'},ready=false,busy=false,toastMsg='',toastUntil=0,confirmNew=false;

const toastShow=m=>{toastMsg=window.Dual?.trial&&/SAVE/.test(m)?'TRIAL: NOTHING IS SAVED':m;toastUntil=performance.now()+1600};
const readJSON=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const onF2=()=>f2.state.on;
const floorNow=()=>!onF2()?1:Floor6.inside()?6:Floor5.inside()?5:Floor4.inside()?4:Floor3.inside()?3:2;
/* with friends you wake up on the floor where they are, so a spawn point on another floor has to wait */
const wakeAt=()=>spawn&&(!Together.on||spawn.floor===floorNow()&&!Together.deep)?spawn:null;
const useKey=()=>bind.inventory==='KeyE'||!Object.values(bind).includes('KeyE')?'KeyE':bind.interact;

/* ---------- compose and write ---------- */
function compose(){
  const main=readJSON(SAVE_KEY)||{},S=f2.save(),where=onF2()?f2.where():{zone,interior:null};
  return{version:1,savedAt:new Date().toISOString(),
    player:{level:P.lv,xp:P.xp,hp:Math.max(0,Math.round(P.hp)),gold:coins,kills},
    inventory:{...inv},
    equipped:{weapon:main.weapon||'starter',armor,wear:Equip.wornAll(),floor2Edge:S.gear.edge>0,floor2Coat:S.gear.coat>0},
    owned:{ironleaf:sword,fang:!!inv.fang,vest:!!inv.vest,sigil:!!inv.sigil,edge:S.gear.edge,coat:S.gear.coat},
    appearance:{...appearance,armorVisual:armor,look:Creator.save()},name:Creator.saveName(),chart:Chart.save(),
    cls:Classes.save(),dual:Dual.save(),styles:Styles.save(),skills:Skills.save(),guide:Guide.save(),hints:Hints.save(),side:Side.save(),depths:Depths.save(),wilds:Wilds.save(),hearth:Hearth.save(),first:First.save(),watch:Watch.save(),floor3:{...Floor3.save(),labyrinth:Labyrinth.save()},floor4:Floor4.save(),floor5:Floor5.save(),floor6:Floor6.save(),errands:Errands.save(),gorge:Gorge.save(),dusk:Dusk.save(),hollows:Hollows.save(),returns:Returns.save(),triumph:Triumph.save(),home:Home.save(),
    loadout:{...Equip.loadout},settings:{zoom:+Camera.pref.toFixed(3),volume},
    location:{floor:floorNow(),zone:where.zone,interior:where.interior,x:Math.round(P.x),y:Math.round(P.y)},
    spawn,
    quests:{floor1:{cull:quest,cullKills:qn,hunt:bq,bounties:{...bounty}},floor2:{villagers:S.quests,board:S.board,story:S.story,scholar:S.scholar}},
    defeated:{floor1Boss:floor1BossDefeated,fieldBoss:S.fieldBoss,floor2Boss:S.floor2BossDefeated,floor3Pass:Floor3.state.boss,floor3Boss:Labyrinth.state.boss,floor4Boss:Floor4.state.boss,floor5Boss:Floor5.state.boss,floor6Boss:Floor6.state.boss,miniElites:S.elites,grimtuskKills:gk},
    rareChests:S.chests,
    main,floor2:S};   // main + floor2 are the blocks restored on load; the fields above mirror them
}
function persist(){
  if(!ready||busy||Dual.trial)return false;            // a trial of the two swords never touches the save
  base.save();
  try{localStorage.setItem(KEY,JSON.stringify(compose()));return true}catch(e){return false}
}
save=function(){persist()};
function manualSave(){if(persist()){toastShow('GAME SAVED');beep(880,.09,'triangle',.05,200)}else toastShow('SAVE FAILED')}

/* ---------- restore ---------- */
/* keybinds and mute normally come from the older key at startup; use the copy in here if that key is gone */
function restoreInput(m){
  if(!SAVE.bind&&m.bind)bind=readBinds(m.bind)||bind;
  if(SAVE.muted===undefined)muted=!!m.muted}
function goSpawn(s){
  if(s.floor>=2){f2.goto(s.x,s.y)}
  else{if(onF2())f2.leave();P.x=s.x;P.y=s.y;P.dir='down';zone=P.y<WALL_Y&&P.x<1500?'wild':'town';wild=zone==='wild'?1:0;snapCam()}
}
function restore(){
  const raw=localStorage.getItem(KEY);if(!raw)return;          // first run: the old keys are already loaded, so persist() migrates them
  const d=readJSON(KEY);
  if(!d||d.version!==1||!d.main||!d.floor2){try{localStorage.setItem(BACKUP,raw)}catch(e){}toastShow('SAVE UNREADABLE - BACKUP KEPT');return}
  spawn=d.spawn||null;if(spawn&&spawn.floor===1&&spawn.x<1500&&!/STONE/.test(spawn.name))spawn.name=TOWN_NAME.toUpperCase();   // the town was renamed: refresh the name in older saves
  appearance={tint:d.appearance?.tint||'default'};
  Equip.load(d.loadout);if(d.settings?.zoom)Camera.set(d.settings.zoom);if(d.settings?.volume>=0)volume=Math.min(1,+d.settings.volume);
  restoreInput(d.main);setProgress(d.main);f2.load(d.floor2);spawnWorld();snapCam();Classes.load(d.cls);Dual.load(d.dual);Styles.load(d.styles);Skills.load(d.skills);Guide.load(d.guide);Hints.load(d.hints);Side.load(d.side);Depths.load(d.depths);Wilds.load(d.wilds);Hearth.load(d.hearth);First.load(d.first);Watch.load(d.watch);Floor3.load(d.floor3);Labyrinth.load(d.floor3?.labyrinth);Floor4.load(d.floor4);Floor5.load(d.floor5);Floor6.load(d.floor6);Errands.load(d.errands);Gorge.load(d.gorge);Dusk.load(d.dusk);Hollows.load(d.hollows);Returns.load(d.returns);Triumph.load(d.triumph);Home.load(d.home);Creator.load(d.appearance?.look,d.name);Chart.load(d.chart,d);
  if(spawn?.floor===6&&!Floor6.landmarks().some(l=>l.x===spawn.x&&l.y===spawn.y))spawn={floor:6,...Floor6.landmarks()[0]};      // the sixth floor was rebuilt: a bed that is gone becomes the stairs
  const at=RELOAD_AT_SPAWN?spawn:null,loc=d.location;
  if(at)goSpawn(at);else if(!RELOAD_AT_SPAWN&&loc)goSpawn(loc);
  Vigor.sync();if(d.player?.hp>0)P.hp=Math.min(d.player.hp,P.max);
  toastShow('SAVE LOADED');
}

/* ---------- spawn points ---------- */
const landmarks=()=>Floor6.inside()?Floor6.landmarks().map(l=>({...l,floor:6})):Floor5.inside()?Floor5.landmarks().map(l=>({...l,floor:5})):Floor4.inside()?Floor4.landmarks().map(l=>({...l,floor:4})):Floor3.inside()?Floor3.landmarks().map(l=>({...l,floor:3})):onF2()?f2.landmarks().map(l=>({...l,floor:2})):[{floor:1,x:START.x,y:START.y,name:TOWN_NAME.toUpperCase()},{floor:1,x:Returns.STONE.x,y:Returns.STONE.y+16,name:TOWN_NAME.toUpperCase()+' STONE'},...Watch.landmarks()];
const landmarkNear=()=>landmarks().find(l=>Math.hypot(P.x-l.x,P.y-l.y)<26);
const isActive=l=>spawn&&spawn.floor===l.floor&&spawn.name===l.name;
function setSpawn(l){spawn={floor:l.floor,x:l.x,y:l.y,name:l.name};sfx.up();persist();banner={s:'SPAWN SET: '+l.name,t:0,small:true,col:'#ffd45e'}}

respawn=function(){
  const at=wakeAt();busy=true;const go=()=>{base.respawn();if(at)goSpawn(at)};Together.on?Together.move(go):go();Vigor.sync();P.hp=P.max;busy=false;persist();
  if(at)banner={s:'WOKE AT '+at.name,t:0,small:true,col:'#a5e27a'};
};
wipe=function(){
  busy=true;spawn=null;appearance={tint:'default'};Equip.reset();Guide.reset();Hints.reset();Side.reset();Depths.reset();Wilds.reset();Hearth.reset();First.reset();Watch.reset();Floor3.reset();Labyrinth.reset();Floor4.reset();Floor5.reset();Floor6.reset();Errands.reset();Gorge.reset();Dusk.reset();Hollows.reset();Returns.reset();Triumph.reset();Home.reset();Dual.reset();Styles.reset();Creator.reset();Chart.reset();base.wipe();busy=false;
  try{localStorage.removeItem(KEY)}catch(e){}persist();
};

/* ---------- input ---------- */
press=function(code){
  if(code==='KeyG'&&!Object.values(bind).includes('KeyG')){manualSave();return}
  if(code===useKey()&&!menu&&!dialog&&!P.dead){
    if(f2.canDoor()){f2.useDoor();return}                 // doors win over spawn markers
    const l=landmarkNear();if(l&&!isActive(l)){setSpawn(l);return}        // once set here, E opens the bag again
  }
  base.press(code);
};
const BTN=()=>{const f=hudScale();return{x:VW-3-24*f,y:VH-2-10*f,w:24*f,h:10*f}};
addEventListener('mousedown',e=>{                          // capture phase: the SAVE button must not swing the sword
  if(e.button!==0||menu||!started||e.target!==cv)return;
  const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*VW,y=(e.clientY-r.top)/r.height*VH,b=BTN();
  if(x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h){e.stopImmediatePropagation();e.preventDefault();manualSave()}
},true);

/* ---------- drawing ---------- */
drawMenu=function(){
  if(menu!=='pause'){confirmNew=false;return base.drawMenu()}
  buttons=[];const[x,y]=frameMenu('PAUSED',220,174);
  button(x+30,y+30,78,14,'RESUME',()=>openMenu('pause'));button(x+112,y+30,78,14,'NAME AND LOOK',()=>openMenu('look'));
  button(x+30,y+48,78,14,'SAVE GAME [G]',manualSave);button(x+112,y+48,78,14,'CHANGE KEYS',()=>openMenu('settings'));
  button(x+30,y+66,160,14,confirmNew?'CLICK AGAIN TO ERASE':'RESET / NEW GAME',()=>{if(Together.on){toastShow('ONLY WHEN YOU PLAY SOLO');return}if(!confirmNew){confirmNew=true;return}confirmNew=false;wipe();openMenu('pause');toastShow('NEW GAME')},confirmNew);
  button(x+30,y+84,160,14,Together.on?'PLAY SOLO':'PLAY WITH FRIENDS',()=>Together.on?Together.solo():Together.open());
  Camera.slider(x+12,y+104,196);Camera.sound(x+12,y+122,196);
  ctext('SPAWN: '+(spawn?spawn.name:'NOT SET'),VW/2,y+144,'#2f7f86',null);
  ctext(Together.invite||'KEYBINDS, ZOOM AND VOLUME ARE KEPT ON RESET',VW/2,y+158,'#8a7661',null);
};
drawHUD=function(){
  base.drawHUD();
  if(started&&!menu&&!dialog)tiny(VW-3,VH-2,()=>{R(g,'#2b1a22',-24,-10,24,10);R(g,'#e3c48a',-23,-9,22,8);ctext('SAVE',-12,-7,'#5a3526',null)});
  if(P.dead&&!Together.down&&wakeAt()&&!onF2()){R(g,'#140c14',VW/2-110,VH/2+6,220,10);ctext('PRESS '+K('reset')+' TO WAKE AT '+spawn.name,VW/2,VH/2+8,'#fff8e7')}
};
render=function(){
  base.render();
  if(started&&!menu&&!dialog&&!P.dead){const l=landmarkNear();
    if(l){const t=isActive(l)?'SPAWN POINT':'['+keyName(useKey())+'] SET SPAWN',w=tw(t)+8,[sx,sy]=Camera.toScreen(l.x,l.y),x=sx,y=sy+9;
      R(g,'#2b1a22',x-w/2-1,y-1,w+2,11);R(g,isActive(l)?'#a5e27a':'#ffd45e',x-w/2,y,w,9);ctext(t,x,y+2,'#5a3526',null)}}
  if(performance.now()<toastUntil){const w=tw(toastMsg)+14,x=(VW-w)/2|0,y=VH-56;panel(x,y,w,15);ctext(toastMsg,VW/2,y+5,'#2f7f86',null)}
};

window.SaveSys={useKey,manualSave,persist,spawn:()=>spawn,spawnName:()=>spawn&&spawn.name,setSpawn,landmarks,compose};

/* ---------- boot + auto-save ---------- */
restore();Equip.settle();ready=true;persist();if(Dual.trial)({'#dual':Dual,'#home':Home,'#floor4':Floor4,'#underfall':Floor4,'#floor5':Floor5,'#floor6':Floor6,'#floor6open':Floor6,'#heartspire':Floor6,'#belltower':Floor5,'#crossbows':Styles,'#orbit':Styles,'#ribbon':Styles,'#silk':Hollows,'#drill':Hollows}[location.hash]||Floor3).startTrial();if(Together.on)Together.start();
addEventListener('beforeunload',()=>{persist();toastShow('GAME SAVED')});
addEventListener('pagehide',persist);
document.addEventListener('visibilitychange',()=>{if(document.hidden)persist();else if(started)toastShow('GAME SAVED')});
})();
