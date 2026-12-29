"use strict";
/* party.js: what up to four players do together. Load AFTER together.js and BEFORE save.js. Does nothing at all when you play solo.
   DOWN: who falls near a friend lies on the ground for a while and can be helped up.   SIGNALS: one key points at a spot or a foe.
   GRIMTUSK: two extra attacks, one to spread out for and one to stand together for.   THE THORN DEPTHS: getting there and back; the rooms are in depths.js. */
(function(){
const G=window.Together,f2=window.floor2,O='#2b1a22';if(!G?.on)return;
/* TUNING, in seconds: how long you can be helped, how long helping takes, how much health you get up with, and how long a signal stays */
const DOWN=25,HELP=2,BACK=.4,REACH=28,STAY=6,TRIP=3;
const standing=()=>G.near().filter(m=>!m.dead),clock_=s=>Math.max(0,Math.ceil(s));
const base={press,interact,respawn,openMenu,drawMenu};
let help=null,marks=[],lastMark=0,trip=null,hint=0;

/* ---------- down, and up again ---------- */
G.felled=()=>{if(Scenes.active)Scenes.skip();if(standing().length){G.down=DOWN;menu=null}};
G.joined=()=>{hint=11};
const patient=()=>!P.dead&&G.near().filter(m=>m.down>0&&Math.hypot(m.x-P.x,m.y-P.y)<REACH).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0]||null;
function getUp(){P.dead=false;G.down=null;P.hp=Math.max(1,Math.ceil(P.max*BACK));P.inv=2;P.state='idle';P.t=0;P.kx=P.ky=0;sfx.up();sparks(P.x,P.y-8,26,['#a5e27a','#fff'],90);G.say('BACK ON YOUR FEET','#a5e27a')}
G.handle('help',()=>{if(G.down)getUp()});
G.step=dt=>{const m=patient();
  if(!m||P.state==='hurt'||!held('interact')){help=null;return}
  if(!help||help.id!==m.id)help={id:m.id,t:0};help.t+=dt;
  if(help.t>=HELP){G.sendTo(m.id,{k:'help'});help=null;m.down=0;sfx.up()}};
interact=function(){if(patient()&&!dialog&&!menu){P.state='idle';return}base.interact()};
/* in the Thorn Depths you wake up down there, and the fight of the others goes on */
respawn=function(){G.down=null;if(!G.deep)return base.respawn();
  const at=Depths.arriveAt();P.dead=false;P.hp=P.max;P.inv=2;P.state='idle';P.t=0;P.kx=P.ky=0;P.sta=100;P.x=at.x+G.me*14-20;P.y=at.y;[cam.x,cam.y]=Depths.cam(P.x,P.y);sfx.up()};
G.extra.push(m=>{if(G.master()&&!G.deep)m.w=Watch.tell();if(G.down)m.f=+G.down.toFixed(1);if(help)m.rv=[help.id,+(help.t/HELP).toFixed(2)];if(G.deep&&G.master())m.d=Depths.tell()});
G.news=(a,m)=>{a.down=a.dead?+m.f||0:0;a.rv=Array.isArray(m.rv)?m.rv:null;if(a.id===0&&m.w&&G.role==='guest')Watch.take(m.w);if(a.id===0&&m.d&&G.role==='guest'&&G.deep&&a.place==='deep')Depths.take(m.d)};
function lying(x,y,im,id,left){x=Math.round(x);y=Math.round(y);const c=G.tint(id);shadow(x,y,10,4);
  if(im?.width&&(im.complete??true)){g.save();g.translate(x,y-4);g.rotate(Math.PI/2);g.drawImage(im,-Math.round(im.height/2),-Math.round(im.width/2));g.restore()}
  const k=clamp(left/DOWN,0,1);for(let i=0;i<24;i++)if(i/24<k){const a=i*TAU/24-Math.PI/2;R(g,O,x+Math.cos(a)*17-1,y-3+Math.sin(a)*11-1,4,4);R(g,left<7&&(time*6|0)%2?'#fff':c,x+Math.cos(a)*17,y-3+Math.sin(a)*11,2,2)}}

/* ---------- signals ---------- */
const KEY=()=>['KeyV','KeyZ','KeyH'].find(c=>!Object.values(bind).includes(c));
function point(){const now=performance.now();if(now-lastMark<700)return;lastMark=now;
  const z=Camera.zoom(),x=mouse.used?mouse.x/z+Math.round(cam.x):P.x,y=mouse.used?mouse.y/z+Math.round(cam.y):P.y;
  const b=boars.filter(b=>!b.dead&&!b.prop&&b.tid!==undefined).map(b=>[Math.hypot(b.x-x,b.y-8-y)-b.r,b]).sort((a,b)=>a[0]-b[0])[0];
  const o={x:Math.round(x),y:Math.round(y)};if(b&&b[0]<18)o.b=b[1].tid;mark(o,G.me);G.send({k:'ping',o})}
function mark(o,id){marks=marks.filter(m=>m.id!==id);marks.push({x:+o.x||0,y:+o.y||0,b:o.b,id,t:0});beep(880,.09,'triangle',.06,0);setTimeout(()=>beep(1175,.14,'triangle',.06,0),90)}
G.handle('ping',(m,id)=>{const a=G.mates.get(id);if(a&&a.place===G.place&&m.o)mark(m.o,id)});
press=function(code){
  if(code===bind.reset&&P.dead){respawn();return}                           // also in the middle of a scene, because the fight does not wait for it
  if(code===KEY()&&!menu&&!dialog){if(G.linked&&!P.dead)point();return}
  if(menu==='party'&&code===bind.interact){openMenu(menu);return}base.press(code)};

/* ---------- once a frame, also while a menu is open ---------- */
G.pump=dt=>{
  if(G.down){G.down-=dt;if(G.down<=0||!standing().length){G.down=null;help=null}}
  hint=Math.max(0,hint-dt);
  marks=marks.filter(m=>{const b=m.b!==undefined&&boars.find(b=>b.tid===m.b);if(b){if(b.dead)return false;m.x=b.x;m.y=b.y-b.r*2}return(m.t+=dt)<STAY});
  if(trip&&(trip.t-=dt)<=0){const pl=trip.pl;trip=null;G.travel(pl)}};
G.scene=list=>{
  for(const m of G.near())if(m.down>0)list.push({y:m.y,d:()=>lying(m.x,m.y,G.pictures.get(m.id)?.[m.dir]?.[0],m.id,m.down)});
  if(G.down)list.push({y:P.y,d:()=>lying(P.x,P.y,heroArt()[P.dir][0],G.me,G.down)});
  const c=patient();if(c)list.push({y:1e6,d(){const s='HOLD ['+K('interact')+'] TO HELP',w=tw(s)+8,x=Math.round(c.x),y=Math.round(c.y)-30;R(g,O,x-w/2-1,y-1,w+2,11);R(g,'#f6e3b4',x-w/2,y,w,9);ctext(s,x,y+2,'#5a3526',null)}});
  for(const m of [...G.near(),...(help?[{rv:[help.id,help.t/HELP]}]:[])])if(m.rv){const p=G.who(m.rv[0]);if(p)list.push({y:1e6,d(){R(g,O,p.x-16,p.y+8,32,6);R(g,'#a5e27a',p.x-15,p.y+9,Math.round(30*clamp(m.rv[1],0,1)),4)}})}
  for(const m of marks)list.push({y:1e6+1,d(){const c=G.tint(m.id),x=Math.round(m.x),y=Math.round(m.y-12-Math.abs(Math.sin(m.t*4))*5);
    if(m.b===undefined)for(let a=0;a<TAU;a+=.35){const r=8+(m.t*14)%10;R(g,c,m.x+Math.cos(a)*r,m.y+Math.sin(a)*r*.55,2,2)}
    for(let i=0;i<7;i++)R(g,O,x-7+i,y-7+i-1,15-i*2,3);for(let i=0;i<6;i++)R(g,c,x-6+i,y-7+i,13-i*2,1);R(g,O,x-3,y-15,7,9);R(g,c,x-2,y-14,5,8)}})};
G.hud=()=>{
  for(const m of marks)G.edge(m.x,m.y,G.tint(m.id),m.b===undefined?'HERE':'FOE');
  if(G.down){ctext('YOU ARE DOWN',VW/2,VH/2-62,'#ff8a7a','#000',2);const h=G.near().some(m=>m.rv?.[0]===G.me);ctext(h?'HELP IS HERE. HOLD ON!':'A FRIEND CAN HELP YOU UP: '+clock_(G.down),VW/2,VH/2-42,h?'#a5e27a':'#fff8e7');ctext('OR PRESS '+K('reset')+' TO WAKE UP '+(G.deep?'AT THE LAST SAFE PLACE':'IN TOWN'),VW/2,VH/2+34,'#c3beba')}
  if(trip)ctext((trip.pl==='deep'?'TO THE THORN DEPTHS':'BACK TO FIRSTLIGHT')+' IN '+clock_(trip.t),VW/2,VH/2-84,'#ffd45e','#000',2);
  else if(hint>0&&hint<8&&KEY()&&!G.down)ctext('PRESS '+keyName(KEY())+' TO POINT AT A PLACE OR A FOE',VW/2,VH-90,'#a8e6ff')};

/* ---------- Old Grimtusk ---------- */
/* TUNING: damage before armor. The first gets worse with everyone inside, the second is shared by everyone inside */
const APART={r:38,tell:2,dmg:18},BOND={r:36,tell:2.5,dmg:56};
const cast=Attacks.cast;
Attacks.cast=function(e,id,o){
  const l=/^(grimtusk|cinder)/.test(id)&&G.master()?G.everyone().filter(p=>!p.dead&&(e.lord?p.x>1500&&p.y<500:inHollow(p.x,p.y))):[];
  if(l.length<2||(e.duo=(e.duo||0)+1)%3===0)return cast.call(Attacks,e,id,o);
  const bond=e.duo%3===2,num_=p=>p.id??G.me;e.queue=e.queue||[];e.casting=bond?'CRUSHING STAR':'SCATTERED STONES';beep(110,.6,'sawtooth',.06,180);shake=Math.max(shake,3);
  if(bond)Attacks.add({owner:e,on:num_(P),x:P.x,y:P.y,share:1,style:'lamp',label:'STAND TOGETHER',...BOND});
  else for(const p of l)Attacks.add({owner:e,on:num_(p),x:p.x,y:p.y,split:1,style:'blast',label:'SPREAD OUT',...APART});
  return e.castT=(bond?BOND:APART).tell+.4};

/* ---------- the Thorn Depths ---------- */
const may=()=>{const s=f2.save();return s.floor2BossDefeated||s.fieldBoss&&s.elites.length>=3};
const crew={all:()=>G.everyone(),get me(){return G.me},size:()=>1+[...G.mates.values()].filter(m=>!m.away).length,master:()=>G.master(),
  ask(w,i){if(G.master())Depths.done(w,i,G.me);else G.sendTo(0,{k:'deep',w,n:i})},
  finish(){G.send({k:'clear'});clear()},leave(){if(G.master())go('town');else G.say('THE HOST LEADS THE WAY OUT')}};
G.handle('deep',(m,id)=>{if(G.master()&&G.deep)Depths.done(String(m.w),m.n|0,id)});
G.handle('watch',m=>{if(G.master())Watch.act(String(m.w),m.n|0)});G.handle('watchwon',(m,id,from)=>{if(from)Watch.won(m.w==='pit'?'pit':'beacon',clamp(m.n|0,0,2))});
G.handle('clear',(m,id,from)=>{if(from)clear()});G.handle('go',(m,id,from)=>{if(from)plan_(m.pl==='deep'?'deep':'town')});
const go=pl=>{G.send({k:'go',pl});plan_(pl)},plan_=pl=>{trip={pl,t:TRIP};menu=null;beep(520,.3,'triangle',.06,200)};
/* TUNING: what every player gets for the whole way through, each time */
const PRIZE={marks:300,xp:250,potion:1};
function clear(){if(!G.deep||trip)return;coins+=PRIZE.marks;inv.potion+=PRIZE.potion;num(P.x,P.y-42,'+'+PRIZE.marks+' MARKS','#ffd45e');gain(PRIZE.xp);sfx.up();banner={s:'THE THORN DEPTHS ARE CLEARED',t:-2,small:true,col:'#ffd45e'};save();plan_('town')}
/* everybody goes at the same time. Your own Floor 2 and your own way through the Depths stay as they were */
G.travel=function(pl){
  if(pl===G.place)return;menu=null;dialog=null;trip=null;marks=[];help=null;
  if(P.dead){P.dead=false;P.hp=Math.ceil(P.max/2);P.state='idle'}G.down=null;
  if(pl==='deep'){Depths.together(crew);G.place='deep';if(!f2.state.on)f2.enter();f2.state.enemies=[];boars=f2.state.enemies;const a=Depths.arriveAt();f2.place(a.x-20+G.me*14,a.y,'up');banner={s:'THE THORN DEPTHS',t:-1.5,small:false,col:'#a5e27a'}}
  else{G.place='town';f2.leave();Depths.alone();P.x=START.x+[0,22,-22,44][G.me];P.y=START.y;P.dir='up';P.inv=1;zone='town';wild=0;drops=[];shots=[];ghosts=[];parts=[];nums=[];banner=null;P.hp=Math.min(P.hp,P.max);snapCam()}
  P.state='idle';f2.state.fade={t:.35,fn(){},done:true};save()};
openMenu=function(m){if(m==='f1way')m='party';return base.openMenu(m)};
drawMenu=function(){
  if(menu!=='party')return base.drawMenu();buttons=[];const[x,y]=frameMenu('WAYSTONE',260,112),m=G.master(),ok=m&&may();
  text('GO TOGETHER. EVERYBODY COMES ALONG.',x+14,y+30,'#5a3526',null);
  button(x+30,y+44,200,17,'THE THORN DEPTHS',()=>{if(!m)G.say('ONLY THE HOST CAN START THE JOURNEY');else if(!may())G.say('THE HOST HAS TO OPEN THE BOSS DOOR OF FLOOR 2 FIRST','#ffb0a0');else go('deep');menu=null},ok);
  ctext(!m?'ONLY THE HOST CAN START THE JOURNEY':may()?'MADE FOR LEVEL 8 AND UP. TWO OR MORE PLAYERS':'THE HOST NEEDS THE OPEN BOSS DOOR OF FLOOR 2',VW/2,y+70,ok?'#2f7f86':'#b5503c',null);
  ctext('OTHER FLOORS ARE ONLY FOR SOLO PLAY, FOR NOW',VW/2,y+90,'#8a7661',null)};
})();
