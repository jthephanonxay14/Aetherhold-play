"use strict";
/* seals.js: the three Elite Seals. They are keys to the Floor 2 boss door: sockets on the door, a short scene when one is won,
   and items in the bag. Ownership is read from floor2's `elites` list, so nothing new is saved here.
   Elder Rowan's quest about them lives in side.js. Load AFTER side.js and BEFORE camera.js. */
window.Seals=(function(){
const f2=window.floor2,D=f2.door2;
const LIST=[
  {id:'thornfang',name:'FANG SEAL',word:'Fang Seal',from:'THORNFANG',owner:'Thornfang',where:'WEST THICKET',col:'#8cc152',at:[-19,-22]},
  {id:'palecap',name:'SPORE SEAL',word:'Spore Seal',from:'THE PALE CAP',owner:'the Pale Cap',where:'DEEP WOODS',col:'#c79be0',at:[0,-44]},
  {id:'mireback',name:'STONE SEAL',word:'Stone Seal',from:'OLD MIREBACK',owner:'Old Mireback',where:'EAST RUINS',col:'#ffb45e',at:[19,-22]}];
const won=id=>f2.save().elites.includes(id),count=()=>LIST.filter(s=>won(s.id)).length,missing=()=>LIST.filter(s=>!won(s.id));
let wait=null,delay=0,dark=null,flash=0;      // wait: a seal whose scene has not played yet. dark: keep its socket empty until the scene lights it

/* the symbol cut into each seal, 5x5 around x,y */
function symbol(id,x,y,c){
  if(id==='thornfang'){R(g,c,x-2,y-2,2,2);R(g,c,x-1,y,1,2);R(g,c,x+1,y-2,2,2);R(g,c,x+1,y,1,2)}
  else if(id==='palecap'){R(g,c,x-1,y-2,3,1);R(g,c,x-2,y-1,5,2);R(g,c,x,y+1,1,2)}
  else{R(g,c,x-1,y-2,3,5);R(g,c,x-2,y-1,5,3)}}
/* big version for the bag */
function drawIcon(id,x,y){const s=LIST.find(s=>s.id===id);if(!s)return;
  disc(g,'#2b1a22',x,y,10,10);disc(g,'#c9a24a',x,y,9,9);disc(g,'#2b1a22',x,y,7,7);disc(g,s.col,x,y,6,6);R(g,'#fff8e7',x-4,y-4,2,1);R(g,'#fff8e7',x-4,y-3,1,1);symbol(id,x,y,'#2b1a22')}
/* called right after the door is drawn */
function sockets(){
  for(const s of LIST){const x=Math.round(D.x)+s.at[0],y=Math.round(D.y)+s.at[1],lit=won(s.id)&&dark!==s.id;
    if(lit){g.globalAlpha=.22+.1*Math.sin(time*3+x);disc(g,s.col,x,y,8,8);g.globalAlpha=1}
    disc(g,'#2b1a22',x,y,5,5);disc(g,lit?s.col:'#4a3f52',x,y,4,4);symbol(s.id,x,y,lit?'#2b1a22':'#2f2638')}
  if(flash>0){g.globalAlpha=Math.min(1,flash);const s=LIST.find(s=>s.id===wait?.id)||LIST[0];disc(g,s.col,D.x+s.at[0],D.y+s.at[1],6+(1-flash)*22,6+(1-flash)*22);g.globalAlpha=1}}

const left=n=>n===2?'Two sockets are still dark.':n===1?'One socket is still dark.':f2.save().fieldBoss?'All three burn. The door to the Sovereign is open.':'All three burn. Now only Gravehorn stands in the way.';
function play(s){
  const home=[P.x,P.y-8],x=D.x+s.at[0],y=D.y+s.at[1];
  /* somebody who has not found the door yet must not be shown where it stands */
  if(!window.Chart?.known(2,D.x,D.y)){Scenes.play([{wait:.3},{run(){dark=null;sparks(P.x,P.y-12,24,[s.col,'#fff'],80);sfx.up()}},{wait:.6},
    {say:[null,'The '+s.word+' grows warm. Somewhere in these woods, a socket on a door lights up.']},{say:[null,left(missing().length)]}],()=>{dark=null;wait=null});return}
  Scenes.play([{wait:.3},{pan:[D.x,D.y+6],t:1.8},{wait:.4},
    {run(){dark=null;flash=1;sparks(x,y,24,[s.col,'#fff'],80);sfx.up()}},{wait:1},
    {say:[null,'The '+s.word+' grows warm. Far away, its socket on the boss door lights up.']},{say:[null,left(missing().length)]},
    {pan:home,t:1.4}],()=>{dark=null;flash=0;wait=null})}
/* floor2 calls this when an elite falls. The kill is already saved, so missing the scene loses nothing */
function gain_(id){const s=LIST.find(s=>s.id===id);if(!s)return;wait=s;dark=id;delay=1.6;num(P.x,P.y+8,'+1 '+s.name,s.col)}

/* looking at the locked door */
function readDoor(){
  const m=missing(),known=window.Side?.state.seals.s!=='none',lines=[];
  if(m.length){lines.push('A heavy door with three round sockets: a fang, a mushroom cap and a stone. '+(m.length===3?'All of them are empty.':count()+' of 3 are lit.'));
    lines.push(known||m.length<3?'Still missing: '+m.map(s=>'the '+s.word+' from '+s.owner).join(', ')+'.':'Elder Rowan in Mossbell may know what fits them.')}
  else lines.push('All three seals burn, but the door holds. Gravehorn still guards it.');
  P.state='idle';Scenes.play(lines.map(l=>({say:[null,l]})))}

const base={update};
update=function(dt){
  base.update(dt);
  if(Scenes.active){flash=Math.max(0,flash-dt);return}
  if(!wait)return;
  if(P.dead||!f2.state.on||P.x<-4500){wait=dark=null;return}
  delay-=dt;
  if(delay<=0&&!dialog&&!menu&&!f2.state.fade&&(P.state==='idle'||P.state==='walk'))play(wait)};

const items=()=>LIST.filter(s=>won(s.id)).map(s=>({id:'seal_'+s.id,cat:5,name:s.name,icon:'seal_'+s.id,count:1,item:true,own:()=>true,
  desc:(f2.save().floor2BossDefeated?'IT OPENED THE FLOOR 2 BOSS DOOR.':'A KEY TO THE FLOOR 2 BOSS DOOR. '+count()+' OF 3 FOUND.')+' WON FROM '+s.from+'.'}));
return{LIST,items,icon:drawIcon,sockets,won:gain_,readDoor,missing,count,get pending(){return wait?.id||null}};
})();
