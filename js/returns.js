"use strict";
/* returns.js: reasons to go back down. Load AFTER feel.js and BEFORE triumph.js.
   HUNTS: once you have seen Floor 3, one rare beast roams Floor 1 and one roams Floor 2. Each falls once and leaves an accessory (rows in ACC in equipment.js, pictures in foes.js).
   THE FIRSTLIGHT WAYSTONE: joins the stones of Floors 2 and 3. It reaches Mossbell once you have stood in it, and Lantern Camp once you have seen Floor 3.
   LOCKED CHESTS: one on Floor 1 and one on Floor 2, there from the first day, that only open for a trophy from Floor 3. */
window.Returns=(function(){
const f2=window.floor2,O='#2b1a22',X2=f2.size.x0,at2=(x,y)=>({x:X2+x*T,y:y*T});
const blank=()=>({hunts:[],chests:[],seen:[]});
let S=blank(),spotted=null;                                           // spotted: where the Floor 1 beast is today
const on1=()=>!f2.state.on&&!inRoom(),on2=()=>f2.state.on&&P.x<-1000&&P.x>-4500;
const near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r,tell=(s,col='#ffd45e')=>{banner={s,t:-.6,small:true,col}};
const open=()=>!!window.Floor3?.known,done=id=>S.hunts.includes(id);
function reward(marks,xp,items){coins+=marks;num(P.x,P.y-42,'+'+marks+' MARKS','#ffd45e');Object.entries(items).forEach(([k,n],i)=>{inv[k]=(inv[k]||0)+n;num(P.x,P.y+8+i*9,'+'+n+' '+ITEMS[k].name,'#fff3d6')});sfx.up();if(xp)gain(xp);save()}

/* ---------- the hunts ---------- */
/* TUNING: hp and dmg are for the level each floor is made for; tough() and punch() raise them to yours */
const HUNTS={
  silvermane:{name:'SILVERMANE',floor:1,hp:1300,dmg:20,speed:50,r:13,xp:900,marks:500,items:{hide:6,mistpelt:2},spots:[[120,360],[600,340],[520,140],[230,170]].map(([x,y])=>({x,y}))},
  gloamtail:{name:'GLOAMTAIL',floor:2,hp:3000,dmg:46,speed:78,r:12,xp:1100,marks:700,items:{moonbloom:4,elderbark:4,lampsilk:2},spots:[at2(32,8),at2(28,36),at2(86,10)]}};
Object.assign(Attacks.SETS,{silvermane:['tumble','quake','boulder'],gloamtail:['vanish','dustfall','crosscut']});
for(const o of HUNTS.gloamtail.spots)f2.clearing(o.x,o.y,56);
const far=l=>{const q=l.filter(o=>!near(o,230));return(q.length?q:l)[Math.random()*(q.length||l.length)|0]};
function fell(id){const H=HUNTS[id];S.hunts.push(id);reward(H.marks,0,H.items);tell(H.name+' FALLS')}
/* Floor 1 has its own simple engine, so Silvermane brings its own head: walk in, then one of its moves */
function newSilver(){const H=HUNTS.silvermane,p=far(H.spots);return{...newBoar(p.x,p.y),rare:'silvermane',elite:'silvermane',C:H,r:H.r,...f1hp(H.hp),state:'idle',t:1}}
function think(b,dt){
  const H=b.C;if(b.dead)return;b.inv=Math.max(0,b.inv-dt);b.flash=Math.max(0,b.flash-dt);knock(b,dt);b.t-=dt;Attacks.tickCaster(b,dt,move);
  const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1,safe=P.dead||P.y>WALL_Y-24||!fields(P.x,P.y);
  if(!safe&&!b.aggro&&d<105)b.aggro=true;
  if(b.aggro&&(safe||Math.hypot(b.x-b.hx,b.y-b.hy)>260||d>260)){b.aggro=false;b.state='idle';Attacks.cancel(b)}
  const walk=(x,y,v)=>{const l=Math.hypot(x,y)||1;b.face=x>0?'r':'l';b.anim+=dt*6;if(move(b,x/l*v*dt,y/l*v*dt))move(b,-y/l*v*dt,x/l*v*dt)};
  if(!b.aggro){const x=b.hx-b.x,y=b.hy-b.y;b.away=(b.away||0)+dt;if(b.away>3)b.hp=b.max;if(Math.hypot(x,y)>6)walk(x,y,H.speed*.7);return}
  b.away=0;if(b.state==='cast'){if(b.t<=0){b.state='rest';b.t=1.1}return}
  if(b.state==='rest'){if(b.t>0)return;b.state='idle';b.t=1.2}
  if(b.t<=0&&d<150){b.face=dx>0?'r':'l';b.state='cast';b.t=Attacks.cast(b,'silvermane',{dmg:H.dmg});return}
  if(d>30)walk(dx,dy,H.speed);if(d<b.r+P.r-3&&P.inv<=0)hurtPlayer(H.dmg*.5,b.x,b.y)}
function struck(b,dmg,kb,ang,big){
  if(b.dead)return;dmg=Math.round(dmg*atkMul()+rand(-1,2));b.hp-=dmg;b.inv=CFG.boar.iframes;b.flash=.1;b.aggro=true;b.kx=Math.cos(ang)*kb*.15;b.ky=Math.sin(ang)*kb*.15;
  num(b.x,b.y-26,''+dmg,big?'#ffd45e':'#fff8e7',big);sparks(b.x,b.y-10,big?18:9,['#fff','#dfe9ff','#ffd45e'],big?140:90);hitstop=big?.085:.045;shake=Math.max(shake,big?4:2);sfx.hit();
  if(b.hp>0)return;b.hp=0;b.dead=true;Attacks.cancel(b);for(const o of[-10,10])shatter(b.x+o,b.y-10);sfx.die();boars=boars.filter(o=>o!==b);won(b)}
/* what it brings: once for everybody. Helping a friend with it later pays a quarter */
function won(b){if(!done('silvermane')&&open()){fell('silvermane');gain(b.C.xp)}else{const n=b.C.marks/4|0;coins+=n;num(P.x,P.y-42,'+'+n+' MARKS','#ffd45e');gain(b.C.xp/4);save()}}
function drawSilver(b){const im=Foes.art('silvermane',b.anim)[b.face==='r'?0:1],cast=b.state==='cast',j=cast?((time*30|0)%2?1:-1):0,x=Math.round(b.x),y=Math.round(b.y);
  shadow(x,y,17,5);g.drawImage(b.flash>0||cast&&(time*8|0)%6===0?im.flash:im,Math.round(x-im.width/2)+j,y-im.height+3);const top=y-im.height-2;ctext('SILVERMANE',x,top-10,'#ffd45e');
  R(g,O,x-16,top-1,32,4);R(g,'#6b2a2a',x-15,top,30,2);R(g,'#8fdc5a',x-15,top,Math.ceil(30*b.hp/b.max),2);if(cast)ctext('!',x,top-20,'#ff5747',O,1)}
/* a place of its own, like every strong foe on Floor 2 */
function newGloam(){const H=HUNTS.gloamtail,F=f2.state,by=(o,q,r)=>(o.route||[o]).some(a=>Math.hypot(a.x-q.x,a.y-q.y)<r),alone=H.spots.filter(q=>!F.enemies.some(o=>(o.elite||o.boss2)&&!o.dead&&by(o,q,330))),p=far(alone.length?alone:H.spots),e=f2.make('wolf',p.x,p.y);
    F.enemies=F.enemies.filter(o=>o.prop||o.elite||o.boss2||!o.pack||!by(o,p,260));e.pack='gloamtail';
    Object.assign(e,{C:{...f2.E.wolf,name:H.name,hp:H.hp,dmg:H.dmg,speed:H.speed,xp:H.xp,sight:150,col:[60,90]},hp:tough(H.hp,2),r:H.r,elite:'gloamtail',look:'gloamtail',count:0,fell:()=>fell('gloamtail')});e.max=e.hp;return e}
function appear(){
  if(!open())return;
  if(on1()&&!window.Together?.on&&!done('silvermane')&&!boars.some(b=>b.rare)){const b=newSilver();boars.push(b);spotted=b}
  if(on2()&&!window.Together?.on&&!done('gloamtail')&&!f2.state.enemies.some(e=>e.elite==='gloamtail')){const e=newGloam();f2.state.enemies.push(e);boars=f2.state.enemies}      // with friends together.js brings it
  /* one line the first time you are back on each floor */
  if(dialog||menu||P.dead||warp||f2.state.fade||banner)return;const k=on1()?'silvermane':on2()?'gloamtail':null;
  if(k&&!done(k)&&!S.seen.includes(k)){S.seen.push(k);save();tell(k==='silvermane'?'SOMETHING PALE ROAMS BEYOND THE GATE':'BLUE FIRE MOVES IN THE WOODS','#a8e6ff')}}

/* ---------- the locked chests ---------- */
const CHESTS=[
  {id:'cold',floor:1,x:176,y:552,need:"KEEPER'S LANTERN",has:()=>Labyrinth.state.boss,shut:['An iron chest, rimed with frost in the middle of summer. The hollow in the lid is the shape of a lantern.','Whatever fits it is not on this floor. Not on the next one, either.'],
    opened:["You set the Keeper's Lantern in the hollow. The frost runs off like rain.",'Someone carried this all the way down from the third floor, long ago, and never came back for it.'],marks:900,xp:500,items:{hushsilver:4,lampsilk:3,gpotion:3}},
  {id:'root',floor:2,...at2(64,54),need:"WARDEN'S CLAW",has:()=>Floor3.state.boss,shut:['A coffer held shut by a root as thick as your arm. No blade leaves a mark on it.','Four deep scratches run across the lid. Something much bigger than you has opened this before.'],
    opened:["The Warden's Claw goes through the root like bread.",'Inside, everything is dry, and smells of the high forest.'],marks:900,xp:500,items:{hushsilver:4,briarsteel:5,gpotion:3}}];
for(const c of CHESTS)if(c.floor===2)f2.clearing(c.x,c.y,40);
solids.push({x:CHESTS[0].x-9,y:CHESTS[0].y-8,w:18,h:8});
const here=c=>c.floor===1?on1():on2(),emptied=c=>S.chests.includes(c.id);
const spot=()=>CHESTS.find(c=>here(c)&&!emptied(c)&&near(c,24));
function use(c){P.state='idle';
  if(!c.has()){if(!S.seen.includes(c.id)){S.seen.push(c.id);save()}Scenes.play(c.shut.map(s=>({say:[null,s]})));return}
  S.chests.push(c.id);f2.save().points++;reward(c.marks,c.xp,c.items);num(P.x,P.y+36,'+1 TRAINING POINT','#a5e27a');sparks(c.x,c.y-10,40,['#dff6ff','#ffd45e','#fff'],130);shake=5;beep(90,.6,'square',.07,-30);save();
  Scenes.play([{wait:.5},...c.opened.map(s=>({say:[null,s]}))])}
function drawChest(c){const x=Math.round(c.x),y=Math.round(c.y),e=emptied(c),cold=c.id==='cold',A=cold?'#6f8498':'#7a5236',B=cold?'#a9bfd0':'#a8743f',K=cold?'#3f5163':'#4a3024';shadow(x,y,14,4);
  R(g,O,x-12,y-14,24,15);R(g,A,x-11,y-9,22,9);R(g,K,x-11,y-3,22,1);
  if(e){R(g,'#17110f',x-10,y-13,20,5);R(g,O,x-12,y-22,24,8);R(g,A,x-11,y-21,22,6);R(g,B,x-11,y-21,22,1);return}
  R(g,A,x-11,y-13,22,4);R(g,B,x-11,y-13,22,2);R(g,O,x-12,y-9,24,1);for(const o of[-9,6])R(g,'#c9a24a',x+o,y-13,3,13);
  if(cold){const k=.5+.5*Math.sin(time*2);R(g,O,x-4,y-16,8,9);R(g,'#0f3a48',x-3,y-15,6,7);g.globalAlpha=.25+.3*k;R(g,'#7fe3f0',x-2,y-14,4,5);g.globalAlpha=1;for(const[a,b,w]of[[-11,-14,5],[4,-14,6],[-8,-4,3],[7,-6,4]])R(g,'#e8fbff',x+a,y+b,w,2);for(const a of[-7,8])R(g,'#e8fbff',x+a,y,1,3)}
  else{for(let i=0;i<13;i++){const a=-13+i*2.1,b=-2-Math.sin(i*.262)*10;R(g,O,x+a-1,y+b-1,5,6);R(g,'#5f4a30',x+a,y+b,3,4);if(i%3===0)R(g,'#8a6a42',x+a,y+b,2,1)}for(let i=0;i<4;i++)R(g,K,x-5+i*3,y-13+i%2,1,4);R(g,'#6f9048',x-12,y-4,4,2);R(g,'#6f9048',x+8,y-12,4,2)}}
function scene(list,seen){for(const c of CHESTS)if(here(c)&&seen(c.x,c.y))list.push({y:c.y,d:()=>drawChest(c)})}
function draw(){if(dialog||menu||P.dead||warp)return;const c=spot();if(c)prompt_('['+K('interact')+'] '+(c.has()?'OPEN':'LOOK'),c.x,c.y-32);else if(atStone())prompt_('['+K('interact')+'] WAYSTONE',STONE.x,STONE.y-52)}

/* ---------- the Firstlight waystone (its picture and its solid are in maps.js) ---------- */
const STONE={x:300,y:790},HOME2=f2.stones[0],atStone=()=>on1()&&!warp&&near(STONE,24);
/* older saves have no note of the visit, but none of these happens without passing Mossbell's part of the woods */
const mossbell=()=>{const s=f2.save();return S.seen.includes('mossbell')||open()||s.floor2BossDefeated||s.fieldBoss||s.elites.length>0||Object.values(s.quests).some(q=>q?.s&&q.s!=='none')};
const go=fn=>{menu=null;Classes.goUp(()=>{menu=null;f2.fade(fn)})};
function toStone(){f2.leave();P.x=STONE.x;P.y=STONE.y+16;P.dir='down';P.inv=Math.max(P.inv,1);shots=[];hazards=[];ghosts=[];parts=[];nums=[];banner=null;snapCam();save()}
function down(){menu=null;f2.fade(toStone)}
function drawWay(){buttons=[];const l=[];if(mossbell())l.push(['MOSSBELL, FLOOR 2',()=>go(()=>f2.goto(HOME2.x,HOME2.y+16))]);if(open())l.push(['LANTERN CAMP, FLOOR 3',()=>go(Floor3.wake)]);if(window.Floor4?.known)l.push(['THE FIRST LANDING, FLOOR 4',()=>go(Floor4.wake)]);if(window.Floor5?.known)l.push(['LAMPLIGHT YARD, FLOOR 5',()=>go(Floor5.wake)]);if(window.Floor6?.known)l.push(['ROOTSTAIR, FLOOR 6',()=>go(Floor6.wake)]);
  window.Together?.rows?.(l,go);const[x,y]=frameMenu('WAYSTONE',220,Math.max(96,52+l.length*22));l.forEach(([s,fn],i)=>button(x+20,y+32+i*22,180,17,s,fn));
  if(!l.length){ctext('NO OTHER STONE KNOWS YOU YET.',VW/2,y+42,'#5a3526',null);ctext('THE NEXT ONE STANDS IN MOSSBELL, ON FLOOR 2.',VW/2,y+54,'#5a3526',null)}}

/* ---------- hooks ---------- */
const base={update,updateBoar,drawBoar,interact,drawMenu,press};      // hurtBoar in entities.js calls struck(), so crits, passives and hit feel all count
updateBoar=function(b,dt){b.rare?think(b,dt):base.updateBoar(b,dt)};
drawBoar=function(b){b.rare?drawSilver(b):base.drawBoar(b)};
update=function(dt){base.update(dt);appear();if(on2()&&!S.seen.includes('mossbell')&&near(HOME2,150)){S.seen.push('mossbell');save()}};
drawMenu=function(){menu==='f1way'?drawWay():base.drawMenu()};
press=function(code){if(menu==='f1way'&&code===bind.interact){openMenu(menu);return}base.press(code)};
interact=function(){if(!dialog&&!P.dead&&!warp&&!menu&&!f2.state.fade){const c=spot();if(c)return use(c);if(atStone()){P.state='idle';openMenu('f1way');return}}base.interact()};

/* the guide: the beasts, and a chest you have looked at once you hold what opens it */
function quests(){const out=[],fl=on1()?1:on2()?2:0;if(!fl)return out;
  for(const id in HUNTS){const H=HUNTS[id];if(H.floor===fl&&open()&&!done(id))out.push({id:'f'+fl+':r_'+id,name:H.name,note:'A RARE BEAST. IT WILL NOT COME TWICE',to:()=>boars.find(b=>b.elite===id&&!b.dead)||null})}
  for(const c of CHESTS)if(c.floor===fl&&S.seen.includes(c.id)&&c.has()&&!emptied(c))out.push({id:'f'+fl+':r_'+c.id,name:'THE LOCKED CHEST',note:'YOU HAVE THE '+c.need+' NOW',to:()=>c});
  return out}
function load(d){S=blank();const pickl=(l,ok)=>Array.isArray(l)?[...new Set(l.filter(ok))]:[];
  S.hunts=pickl(d?.hunts,id=>Object.hasOwn(HUNTS,id));S.chests=pickl(d?.chests,id=>CHESTS.some(c=>c.id===id));S.seen=pickl(d?.seen,id=>typeof id==='string')}
f2.born.gloamtail={at:'f2',make:newGloam,had:()=>!open()||done('gloamtail')};
return{make:newSilver,won,wants:()=>open()&&!done('silvermane'),STONE,down,toStone,struck,scene,draw,quests,spot,use,load,reset:()=>load(null),save:()=>JSON.parse(JSON.stringify(S)),done,HUNTS,CHESTS,get state(){return S}};
})();
