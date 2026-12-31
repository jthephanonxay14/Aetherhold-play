"use strict";
/* crew.js: bosses are made for two to four players (user's rule). Load AFTER party.js and BEFORE vigor.js.
   A boss has a lot of health, and only grows a little with more than two players. Alone it also hits harder, rests less and closes its wounds when it is left in peace.
   Every boss mixes three moves into its own that ask for more than one player. Ordinary foes, mini-elites and rare beasts are not touched.
   With friends the game of the one who leads decides (together.js), and the warnings go to everybody. */
window.Crew=(function(){
/* TUNING. HP: health of every boss against the tables. FIRST: the same for Old Grimtusk, LORD: for Cinderhorn. Those two had so little that they fell in seconds. MORE: added for the third and the fourth player.
   DREAD: damage, and HASTE: how much faster its rests go by, when you are alone (first number: Grimtusk). MEND: share of its health a second, after CALM seconds without a hit */
const HP=2,FIRST=3,LORD=3,MORE=.75,DREAD=[1.35,1.45],HASTE=[1.15,1.5],MEND=.012,CALM=4,REACH=430;
/* damage is a share of the boss's own special damage. bond: split between all who stand in it. apart: worse with everyone inside. seal: strikes all, unless somebody stands on it */
const MOVE={bond:{name:'CRUSHING STAR',r:36,tell:2.5,dmg:1.9},apart:{name:'SCATTERED STONES',r:38,tell:2,dmg:.6},seal:{name:'TWIN SEALS',r:24,tell:3,dmg:1.35}};
const TG=()=>window.Together,share=n=>1+MORE*Math.max(0,n-1);
const isBoss=b=>b.boss||b.lord||b.boss2,awake=b=>b.lord?inVault():b.aggro;
/* somebody who lies on the ground still counts: help them up */
const mates=b=>TG()?.linked?TG().near().filter(m=>Math.hypot(m.x-b.x,m.y-b.y)<650):[];
const foe=()=>boars.find(b=>isBoss(b)&&!b.dead&&awake(b)&&Math.hypot(b.x-P.x,b.y-P.y)<REACH);
const lone=b=>!mates(b).length,by=(b,l)=>l[b.boss?0:1];
const dread=()=>{const b=foe();return b&&lone(b)?by(b,DREAD):1};

const cast=Attacks.cast;
Attacks.cast=function(e,id,o){
  if(!isBoss(e)||TG()?.on&&!TG().master())return cast.call(Attacks,e,id,o);
  const l=(TG()?.on?TG().everyone():[P]).filter(p=>!p.dead&&(e.lord?p.x>1500&&p.y<500:e.boss?inHollow(p.x,p.y):Math.hypot(p.x-e.x,p.y-e.y)<REACH)),many=l.length>1;
  if(e.boss&&!many||(e.duo=(e.duo||0)+1)%2)return cast.call(Attacks,e,id,o);
  const list=e.boss?['bond','apart']:many?['bond','seal','apart']:['seal','bond'],k=list[(e.duo/2-1)%list.length],M=MOVE[k],pow=e.boss?30:o?.dmg||floor2.BOSSES[e.boss2]?.power||42,num_=p=>p.id??TG()?.me??0,z={owner:e,r:M.r,tell:M.tell,dmg:Math.round(pow*M.dmg)};
  let ok=true;
  if(k==='bond'){const p=l[Math.random()*l.length|0];Attacks.add({...z,on:num_(p),x:p.x,y:p.y,share:1,style:'lamp',label:'STAND TOGETHER'})}
  else if(k==='apart')for(const p of l)Attacks.add({...z,on:num_(p),x:p.x,y:p.y,split:1,style:'blast',label:'SPREAD OUT'});
  else ok=seals(e,z);
  if(!ok)return cast.call(Attacks,e,id,o);
  e.queue=e.queue||[];e.casting=M.name;beep(110,.6,'sawtooth',.06,180);shake=Math.max(shake,3);return e.castT=M.tell+.4};
/* two seals on opposite sides of the place, both on open ground */
function seals(e,z){const cx=e.lord?ROOM.x0+200:e.hx,cy=e.lord?ROOM.y0+150:e.hy,a0=Math.random()*TAU;
  for(let i=0;i<24;i++){const a=a0+i*TAU/24,R_=i<12?88:64,l=[1,-1].map(s=>({x:cx+Math.cos(a)*R_*s,y:cy+Math.sin(a)*R_*.75*s}));if(l.some(p=>[[0,0],[10,0],[-10,0],[0,8],[0,-8]].some(([x,y])=>blocked(p.x+x,p.y+y,6))))continue;
    for(const p of l)Attacks.add({...z,...p,need:1,style:'lamp',label:'SOMEONE STAND HERE'});return true}
  return false}

/* what a warning asks for stands on top of everything, and at the edge of the screen if its place is outside */
const base={update,drawHUD};
drawHUD=function(){base.drawHUD();if(!started||menu||dialog||P.dead)return;for(const z of Attacks.zones)if(z.label&&z.t<z.tell){const[x,y]=Camera.toScreen(z.x,z.y-z.r);ctext(z.label,clamp(x,54,VW-54),clamp(y-10,46,VH-62),z.tell-z.t<.6&&Math.sin(time*30)>0?'#fff':z.split?'#ff9b54':'#8fe0ff',O_)}};
const O_='#2b1a22';

/* alone: shorter rests, and wounds that close */let fell=0;
update=function(dt){base.update(dt);if(menu||dialog||hitstop>0)return;
  if(P.dead){if(!fell){fell=1;const b=foe();if(b&&lone(b))banner={s:'THIS FIGHT IS MADE FOR A GROUP',t:-1.5,small:true,col:'#ffb0a0'}}return}fell=0;
  if(TG()?.on&&!TG().master())return;const b=foe();if(!b||!lone(b))return;
  if(['rest','recover','chase'].includes(b.state)&&b.t>0)b.t-=dt*(by(b,HASTE)-1);
  if(b.hp<(b.seen_??b.max)-.5){b.calm_=0}b.calm_=(b.calm_||0)+dt;
  if(b.calm_>CALM&&b.hp<b.max&&b.state!=='roar'){if(b.calm_-dt<=CALM)num(b.x,b.y-46,'ITS WOUNDS CLOSE','#a5e27a',false);b.hp=Math.min(b.max,b.hp+b.max*MEND*dt);if(Math.random()<dt*14)parts.push({x:b.x+rand(-16,16),y:b.y-rand(4,34),vx:0,vy:-22,g:0,t:0,life:.6,c:'#a5e27a',s:2})}
  b.seen_=b.hp};
/* the first world stood before this file was read */
for(const b of boars){if(b.boss)Object.assign(b,f1hp(CFG.boss.hp*FIRST));if(b.lord)Object.assign(b,f1hp(CFG.lord.hp*LORD))}
return{HP,FIRST,LORD,MOVE,share,dread,lone,foe,isBoss}})();
