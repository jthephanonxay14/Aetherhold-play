"use strict";
/* triumph.js: what frames a boss fight. Load AFTER returns.js and BEFORE hints.js.
   ENTRANCE: a name card when the fight starts. The first time ever, the camera also goes to look at the boss.
   VICTORY: a screen with your time and everything you gained. Old Grimtusk comes back, so later wins over it only show the time.
   Nothing here changes a fight. */
window.Triumph=(function(){
const f2=window.floor2,O='#2b1a22';
/* look: the camera scene for the first meeting (Cinderhorn and Mossjaw have one of their own already) */
const land=id=>Lands.freed(id)?'THIS LAND IS FREE':'THIS LAND STILL NEEDS SOMEBODY. ASK AT ITS CAMP';
const WHO={
  grimtusk:{name:'OLD GRIMTUSK',title:'TERROR OF THE BOAR FIELDS',col:'#ffb45e',look:true,next:()=>floor1BossDefeated?'THE HOLLOW IS QUIET, FOR NOW':'SOMEWHERE, AN OLD SEAL BREAKS. ASK MARIBEL'},
  cinder:{name:'CINDERHORN',title:'WARDEN OF THE FIRST FLOOR',col:'#ff7a3a',next:()=>'THE STAIRS TO FLOOR 2 ARE OPEN'},
  field:{name:'GRAVEHORN',title:'THE ANTLERED HUSK',col:'#a5e27a',look:true,next:()=>f2.save().elites.length>=3?'THE BOSS DOOR IS OPEN':'THE BOSS DOOR STILL WANTS 3 ELITE SEALS'},
  queen:{name:'THE BRIAR SOVEREIGN',title:'RULER OF THE SECOND FLOOR',col:'#ff8ab0',look:true,next:()=>'THE STAIRS TO FLOOR 3 ARE OPEN'},
  warden:{name:'MOSSJAW',title:'WARDEN OF THE PASS',col:'#a5e27a',next:()=>'THE PASS TO THE OLD THRESHOLD IS OPEN'},
  keeper:{name:'VESPER',title:'THE LAST KEEPER',col:'#7fe3f0',look:true,next:()=>'THE STAIRS TO FLOOR 4 ARE OPEN'},
  drum:{name:'BOOMWELL',title:'THE GORGE DRUM',col:'#ffb45e',look:true,next:()=>'THE GORGE IS QUIET'},
  undertow:{name:'MORVANE',title:'THE UNDERTOW',col:'#6fe0d0',look:true,next:()=>'THE STAIRS TO FLOOR 5 ARE OPEN'},
  bastion:{name:'OLD BASTION',title:'THE WALL THAT WALKS',col:'#ffd98a',look:true,next:()=>'FLOOR 5 IS CLEARED'},
  grove:{name:'THRUMBACK',title:'THE WALKING GROVE',col:'#a5e27a',look:true,next:()=>land('jungle')},
  eel:{name:'MARROWMERE',title:'THE OLD CURRENT',col:'#7fd8c0',look:true,next:()=>land('marsh')},
  kiln:{name:'ASHMOLT',title:'THE WALKING KILN',col:'#ff9a5a',look:true,next:()=>land('barrens')},
  roc:{name:'SKYRAKE',title:'THE STORM CROWN',col:'#c8d4e8',look:true,next:()=>land('high')},
  colossus:{name:'THE SUNKEN KING',title:'LORD OF AN EMPTY COURT',col:'#ffd45e',look:true,next:()=>land('dunes')},
  wright:{name:'VARROWEN',title:'THE WHEELWRIGHT',col:'#ffe9a8',look:true,next:()=>'FLOOR 6 IS CLEARED'},
  silvermane:{name:'SILVERMANE',title:'THE PALE ONE BEYOND THE GATE',col:'#dfe9ff',next:()=>'A NEW ACCESSORY IS IN YOUR BAG'},
  gloamtail:{name:'GLOAMTAIL',title:'BLUE FIRE IN THE WOODS',col:'#8fb8ff',next:()=>'A NEW ACCESSORY IS IN YOUR BAG'}};
const CARD=2.4,WAIT=1.35;                                   // seconds: the card, and the pause between the last blow and the screen
let S={met:[],best:{}},fight=null,card=null,win=null,shown=null;
const who=b=>b.boss?'grimtusk':b.lord?'cinder':b.boss2||(Returns.HUNTS[b.elite]?b.elite:null);
const engaged=b=>b.lord?inVault()&&!warp:b.aggro&&(!window.Together?.linked||Math.hypot(b.x-P.x,b.y-P.y)<700);      // not for a fight of your friends far away
const quiet=()=>!menu&&!dialog&&!warp&&!f2.state.fade&&!P.dead;
const clock_=s=>(s/60|0)+':'+String(s%60|0).padStart(2,'0');

/* ---------- what was gained: the difference between just before the last blow and just after ---------- */
const xpAll=()=>{let n=P.xp;for(let l=1;l<P.lv;l++)n+=xpNeed(l);return n};
const snap=()=>({coins,lv:P.lv,xp:xpAll(),inv:{...inv},acc:Object.entries(Equip.ACC).filter(([,a])=>a.own()).map(([id])=>id),points:f2.save().points,hearts:window.Vigor?.bosses()||0});
function gained(a){const out=[],b=snap();
  for(const id of b.acc)if(!a.acc.includes(id))out.push(['a_'+id,Equip.ACC[id].name,'ACCESSORY']);
  for(const k in b.inv){const n=(b.inv[k]||0)-(a.inv[k]||0);if(n>0&&!Equip.ACC[k])out.push([k,Equip.WEAPONS[k]?.name||ITEMS[k]?.name||k.toUpperCase(),Equip.WEAPONS[k]?'WEAPON':'X'+n])}
  return{marks:b.coins-a.coins,xp:b.xp-a.xp,lv:b.lv>a.lv?b.lv:0,points:b.points-a.points,hearts:b.hearts-a.hearts,items:out}}

/* ---------- the fight ---------- */
function meet(b,id){
  const W=WHO[id],first=!S.met.includes(id)&&!(id==='grimtusk'&&gk>0);if(!S.met.includes(id)){S.met.push(id);save()}
  const show=()=>{card={id,t:0};banner=null;zoneT=0;beep(98,.9,'sawtooth',.06,-20);beep(196,.7,'triangle',.05,-30)};
  if(!first||!W.look||window.Together?.linked)return show();                 // a scene would freeze one player while the boss hits the others
  const home=[cam.x+VW/2,cam.y+VH/2],y=b.y-14,to=on1()?lookF1(b.x,y):[b.x,y];
  P.state='idle';Attacks.cancel(b);
  Scenes.play([{pan:to,t:.7},{run(){show();shake=9;dust(b.x,b.y,24,'#c9a27a');sparks(b.x,b.y-18,30,[W.col,'#fff'],140)}},{wait:1.7},{pan:home,t:.6}],()=>{b.t=Math.max(b.t||0,1);card=null})}
const on1=()=>!f2.state.on;
function watch(dt){
  if(fight){const{b}=fight;
    if(b.dead){const id=fight.id,time_=fight.t,old=S.best[id];if((!old||time_<old)&&!window.Together?.linked)S.best[id]=Math.round(time_*10)/10;win={id,t:0,time:time_,old,got:gained(fight.snap)};fight=null;save()}
    else if(engaged(b)&&boars.includes(b)){fight.off=0;if(quiet())fight.t+=dt;fight.snap=snap()}
    else if((fight.off+=dt)>3||P.dead||!boars.includes(b)&&!inRoom())fight=null}
  if(!fight&&quiet()&&!win){const b=boars.find(b=>!b.dead&&who(b)&&engaged(b)&&!(b.lord&&!First.state.seen.includes('vault')));if(b){fight={b,id:who(b),t:0,off:0,snap:snap()};meet(b,fight.id)}}
  if(card&&(card.t+=dt)>CARD)card=null;
  if(win&&(win.t+=dt)>WAIT&&quiet()){const w=win;win=null;
    if(w.id==='grimtusk'&&w.old){banner={s:'OLD GRIMTUSK FELL IN '+clock_(w.time)+'. BEST '+clock_(S.best.grimtusk),t:-1,small:true,col:'#ffd45e'};return}
    card=null;banner=null;shown={...w,at:performance.now(),n:0};openMenu('triumph');beep(392,.18,'triangle',.07);setTimeout(()=>beep(523,.18,'triangle',.07),130);setTimeout(()=>beep(784,.45,'triangle',.08),260)}}

/* ---------- drawing ---------- */
/* the card sits low and stays see-through during a fight, so it hides neither the boss nor a warning on the ground */
function drawCard(){const W=WHO[card.id],t=card.t,k=clamp(t/.25,0,1)*clamp((CARD-t)/.4,0,1),big=tw(W.name)*3<VW-40?3:2,y=Math.round(VH*.66),dark=Scenes.active?.72:.42,w=Math.round((VW+20)*k),crew=!Returns.HUNTS[card.id]&&!window.Together?.linked?11:0;
  g.globalAlpha=dark*k;R(g,'#0c0812',VW/2-w/2,y-6,w,big*7+24+crew);g.globalAlpha=k;R(g,W.col,VW/2-w/2,y-7,w,1);R(g,W.col,VW/2-w/2,y+big*7+18+crew,w,1);if(crew)ctext('MADE FOR 2 TO 4 PLAYERS',VW/2,y+big*7+18,'#fff8e7',O);
  const x=Math.round(VW/2+(1-clamp(t/.35,0,1))**2*40);ctext(W.name,x,y,'#fff8e7',O,big);ctext(W.title,VW/2,y+big*7+7,W.col,O);g.globalAlpha=1}
function drawWin(){
  buttons=[];const w=shown;if(!w){menu=null;return}
  const W=WHO[w.id],t=(performance.now()-w.at)/1000,items=w.got.items.slice(0,8),cols=items.length>4?2:1,rows=Math.ceil(items.length/cols),W_=300,H=104+rows*18,x=(VW-W_)/2|0,y=Math.max(2,(VH-H)/2|0);
  g.globalAlpha=Math.min(.68,t*2);R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;
  panel(x,y,W_,H);ctext('VICTORY',VW/2,y+8,'#c98a2a','#e3c48a',3);ctext(W.name,VW/2,y+33,'#b5503c',null);
  const best=!w.old||w.time<w.old;ctext('TIME '+clock_(w.time)+(best?w.old?'   NEW BEST!':'':'   BEST '+clock_(w.old)),VW/2,y+44,best&&w.old?'#4f8038':'#8a7661',null);
  R(g,'#d9bd85',x+14,y+54,W_-28,1);
  const p=[w.got.marks>0&&['+'+w.got.marks+' MARKS','#8a5a10'],w.got.xp>0&&['+'+w.got.xp+' XP','#2f7f86'],w.got.points>0&&['+'+w.got.points+' TRAINING POINT','#4f8038'],w.got.hearts>0&&['+'+w.got.hearts+' MAX HP','#4f8038'],w.got.lv&&['LEVEL '+w.got.lv+'!','#b5503c']].filter(Boolean),sum=p.reduce((n,q)=>n+tw(q[0])+16,-16);let px=Math.round(VW/2-sum/2);
  for(const[s,c]of p){text(s,px,y+60,c,null);px+=tw(s)+16}
  items.forEach(([k,name,n],i)=>{if(t<.35+i*.16)return;if(i>=w.n){w.n=i+1;beep(660+i*70,.07,'triangle',.04)}
    const cw=(W_-24)/cols,cx=x+12+(i%cols)*cw,cy=y+72+(i/cols|0)*18;R(g,'#e3c48a',cx,cy,cw-4,16);(k.startsWith('a_')?Equip.icon:Equip.WEAPONS[k]?Classes.weaponIcon:icon)(k,cx+10,cy+8);
    let s=name;while(tw(s)>cw-32-tw(n)-6)s=s.slice(0,-1);text(s,cx+22,cy+5,'#5a3526',null);text(n,cx+cw-9-tw(n),cy+5,'#4f8038',null)});
  ctext(W.next(),VW/2,y+H-29,'#2f7f86',null);button(VW/2-40|0,y+H-19,80,14,'CONTINUE',close)}
/* the last blows of a fight should not close the screen by accident */
function close(){if(shown&&performance.now()-shown.at<700)return;shown=null;menu=null;P.inv=Math.max(P.inv,1);beep(440,.06,'triangle',.04)}

/* ---------- hooks ---------- */
const base={update,press,drawHUD,drawMenu,respawn,openMenu};
update=function(dt){base.update(dt);watch(dt)};
press=function(code){if(menu==='triumph'){if(code===bind.interact||code==='Enter'||code==='Space')close();return}base.press(code)};
openMenu=function(m){if(menu==='triumph'){close();return}base.openMenu(m)};
drawMenu=function(){if(menu==='triumph')return drawWin();base.drawMenu()};
drawHUD=function(){base.drawHUD();if(card&&!menu)drawCard()};
respawn=function(){fight=win=card=null;base.respawn()};
function load(d){fight=win=card=shown=null;S={met:Array.isArray(d?.met)?d.met.filter(id=>Object.hasOwn(WHO,id)):[],best:{}};for(const id in WHO)if(d?.best?.[id]>0)S.best[id]=+d.best[id]}
return{WHO,load,reset:()=>load(null),save:()=>({met:[...S.met],best:{...S.best}}),get state(){return S},get card(){return card&&card.id},get fight(){return fight&&fight.id},get shown(){return shown},close};
})();
