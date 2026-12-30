"use strict";
/* watch.js: the old watchtowers of Floor 1 and the hidden dungeon with the boss gate. Load AFTER first.js and BEFORE classes.js.
   BEACONS: three towers in the outer fields. Light the fire, stay in the circle and hold it against the boars. Can be done again, for less.
   THE WAY UP is hidden (user's rule: no arrow, no name and no map mark before it is found). The embers of every lit beacon drift toward it.
   THE UNDERWATCH: guard hall, two chains, the drill floor, the Last Ember (safe, spawn point), and the gate to Cinderhorn.
   With friends the host's game runs it (together.js, party.js). The place itself is TOWERS, KEEP and inKeep in maps.js.
   Saved: found, cut (the rope), lit, pit, seen. Everything else starts over when nobody is there. */
window.Watch=(function(){
const O='#2b1a22',X0=KEEP.x,Y0=KEEP.y,W=KEEP.w,H=KEEP.h,HIDE=TOWERS[3];
/* TUNING. HOLD: seconds in the circle. RING: its size. CHAIN: how long a pulled chain stays down, alone and with friends (two chains must be down at once).
   WAVES: boars and spitters in the drill floor for one player; every other player brings two more */
const HOLD=26,RING=84,CHAIN=[32,9],WAVES=[[3,1],[4,1]],REST=40,TOGETHER={split:{r:32,tell:1.9,dmg:12},share:{r:34,tell:2.4,dmg:38}};
const PAY={beacon:{marks:80,xp:90,potion:1},again:{marks:25,xp:20},pit:{marks:120,xp:140,potion:2},pitAgain:{marks:40,xp:30}};
/* the rooms, in tiles: x, y, w, h */
const HALL=[24,15,28,11],WEST=[4,14,14,13],EAST=[58,14,14,13],PIT=[23,30,30,12],EMBER=[26,46,24,8],LAND_=[32,3,12,8];
const ROOMS=[LAND_,[36,11,4,4],HALL,[18,19,6,3],WEST,[52,19,6,3],EAST,[36,26,4,4],PIT,[36,42,4,4],EMBER];
const px=t=>X0+t*T,py=t=>Y0+t*T,mid=r=>({x:px(r[0]+r[2]/2),y:py(r[1]+r[3]/2)});
const GATES=[{x:36,y:27,w:4,open:()=>R_.g[0]},{x:36,y:43,w:4,open:()=>R_.g[1]}],CHAINS=[{x:px(11),y:py(14)},{x:px(65),y:py(14)}];
const EXIT={x:px(38),y:py(3)},ROPE=[{x:px(41.5),y:py(3)},{x:px(29),y:py(46)}],FIRE={x:px(36),y:py(50.5)};
const POSTS=[[28,18],[48,18],[28,24],[48,24],[29,34],[47,34],[29,39],[47,39]].map(([a,b])=>[px(a),py(b)]);
const GUARDS=[[31,19],[45,19],[38,23],[27,21],[38,17,1],[8,18],[14,23],[7,24,1],[62,18],[68,23],[69,18,1]];
const f=new Uint8Array(W*H);for(const[a,b,w,h]of ROOMS)for(let j=b;j<b+h;j++)f.fill(1,j*W+a,j*W+a+w);
const floor=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&f[j*W+i]===1;

/* ---------- state. S is saved. R_ is shared: the host's word counts ---------- */
const blank=()=>({found:false,cut:false,pit:false,lit:[],seen:[]}),fresh=()=>({t:-1,m:0,next:0,gone:0,c:[0,0],g:[false,false],w:0,idle:0,cool:[0,0,0],open:false,gate:false,duo:6,n:0});
let S=blank(),R_=fresh(),ran=false,busy=false,hintT=0;
const TG=()=>window.Together,group=()=>!!TG()?.linked,master=()=>!TG()?.on||TG().master(),folk=()=>TG()?.on?TG().everyone():[P],alive=()=>folk().filter(p=>!p.dead);
const onF1=()=>!window.floor2?.state.on,open=()=>S.found||R_.open,near=(o,r,p=P)=>Math.hypot(p.x-o.x,p.y-o.y)<r;
const keepAt=p=>inKeepAt(p.x,p.y),inTiles=(p,[a,b,w,h])=>p.x>px(a)&&p.x<px(a+w)&&p.y>py(b)&&p.y<py(b+h);
const tell=(s,col='#ffd45e')=>banner={s,t:-1,small:true,col},once=(id,s)=>{if(S.seen.includes(id))return;S.seen.push(id);tell(s,'#a8e6ff');save()};
const ask=(w,n)=>{if(master())act(w,n,P.id);else TG().toMaster({k:'watch',w,n})};
const crewIn=fn=>Math.max(1,alive().filter(fn).length);

/* ---------- foes ----------
   keep: lives down here. pool: sleeps until a fight calls it ('t' a beacon, 'p' the drill floor). quiet: no countdown on the ground */
const pool=k=>boars.filter(b=>b.pool===k);
function add(){
  if(!onF1()||boars.some(b=>b.wprop))return;
  for(const[a,b,s]of GUARDS)boars.push(Object.assign((s?newSpitter:newBoar)(px(a),py(b)),{keep:true,quiet:true}));
  for(const[k,n,s]of[['t',7,3],['p',9,3]])for(let i=0;i<n+s;i++)boars.push(Object.assign((i<n?newBoar:newSpitter)(0,0),{pool:k,quiet:true,keep:k==='p',dead:true,rt:1e6,x:KEEP.x+8,y:KEEP.y+8,hx:KEEP.x+8,hy:KEEP.y+8}));
  boars.push({prop:'crack',wprop:true,x:HIDE.x,y:HIDE.y+2,hx:HIDE.x,hy:HIDE.y+2,r:12,hp:1e6,max:1e6,inv:0,flash:0,kx:0,ky:0,dead:open(),rt:1e6,state:'idle',aggro:false})}
/* call one out of the pool. at: a list of places to try */
function wake(k,spit,x,y){const b=pool(k).find(b=>b.dead&&!!b.spit===spit);if(!b)return null;
  Object.assign(b,(spit?newSpitter:newBoar)(x,y));b.dead=false;b.aggro=true;delete b.fx;if(!spit){b.state='chase';b.t=rand(.8,1.8)}sparks(x,y-7,18,['#ff7a3a','#ffd45e','#fff'],90);return b}
/* send one away without loot. 'gone' tells the friends that nobody killed it (fell in together.js) */
function send(b){if(b.dead)return;Attacks.cancel(b);b.state='gone';b.dead=true;b.rt=1e6;sparks(b.x,b.y-7,14,['#ff7a3a','#8f8a96'],70)}
function free(x,y,r,ok){for(let i=0;i<40;i++){const a=rand(0,TAU),d=r*rand(.85,1.15),p=[x+Math.cos(a)*d,y+Math.sin(a)*d*.85];if(!blocked(...p,9)&&ok(...p))return p}return null}
/* two or more players: now and then something to stand together or apart for */
function duo(l,k,dt){if(l.length<2||(R_.duo-=dt)>0)return;const e=pool(k).find(b=>!b.dead);if(!e)return;R_.duo=rand(8,11);const id=p=>p.id??TG().me;
  if(++R_.n%2){const p=l[Math.random()*l.length|0];Attacks.add({owner:e,on:id(p),x:p.x,y:p.y,share:1,style:'lamp',label:'STAND TOGETHER',...TOGETHER.share})}
  else for(const p of l)Attacks.add({owner:e,on:id(p),x:p.x,y:p.y,split:1,style:'fire',label:'SPREAD OUT',...TOGETHER.split})}

/* ---------- what the players do. Runs in solo, or in the host's game ---------- */
function act(w,n){
  if(w==='light'&&R_.t<0&&n>=0&&n<3&&!(R_.cool[n]>0)){R_.t=n;R_.m=0;R_.next=1.5;R_.gone=0;R_.duo=7;beep(150,.6,'sawtooth',.06,120)}
  if(w==='chain'&&(n===0||n===1)&&!R_.g[0]){const many=alive().filter(keepAt).length>1;R_.c[n]=CHAIN[many?1:0];shake=Math.max(shake,3);
    if(R_.c[0]>0&&R_.c[1]>0){R_.g[0]=true;shake=8;beep(70,.9,'sawtooth',.07,-20);tell('THE GATE IS OPEN')}}
  if(w==='open'){R_.open=true;crumble()}}
/* once per step of the foes */
function tick(dt){
  ran=false;for(let i=0;i<3;i++)R_.cool[i]=Math.max(0,R_.cool[i]-dt);
  if(!R_.g[0])for(let i=0;i<2;i++)R_.c[i]=Math.max(0,R_.c[i]-dt);
  if(!master())return;
  const l=alive();if(S.found)R_.open=true;R_.gate=gk>0||floor1BossDefeated;busy=folk().some(keepAt);
  /* a beacon */
  if(R_.t>=0){const o=TOWERS[R_.t],inIt=l.filter(p=>near(o,RING,p)),n=Math.max(1,l.filter(p=>near(o,260,p)).length);
    if(inIt.length){R_.m+=dt;R_.gone=0}else{R_.m=Math.max(0,R_.m-dt*.6);R_.gone+=dt}
    if(R_.gone>10){for(const b of pool('t'))send(b);R_.t=-1;if(near(o,420))tell('THE FIRE WENT OUT','#ffb0a0')}
    else if(R_.m>=HOLD){for(const b of pool('t'))send(b);R_.cool[R_.t]=REST;pay('beacon',R_.t);R_.t=-1}
    else{duo(inIt,'t',dt);if((R_.next-=dt)<=0){const up=pool('t').filter(b=>!b.dead).length,cap=3+2*(n-1);R_.next=n>1?3.4:4.6;
      for(let i=0;i<(n>2?2:1)&&up+i<cap&&R_.m<HOLD-3;i++){const p=free(o.x,o.y,118,fields);if(p)wake('t',R_.n++%4===3,...p)}}}}
  /* the drill floor */
  const inPit=l.filter(p=>inTiles(p,PIT));
  if(!R_.g[1]){const left=pool('p').filter(b=>!b.dead);
    if(inPit.length){R_.idle=0;duo(inPit,'p',dt);
      if(!left.length&&(R_.next2=(R_.next2??1)-dt)<=0){
        if(R_.w<WAVES.length){const[a,s]=WAVES[R_.w++],more=2*(crewIn(keepAt)-1),c=mid(PIT);for(let i=0;i<a+s+more;i++){const p=free(c.x,c.y,rand(60,150),(x,y)=>inTiles({x,y},PIT)&&!inPit.some(q=>near({x,y},48,q)));if(p)wake('p',i<s+(more>2?1:0),...p)}
          R_.next2=1.4;R_.duo=5;tell('WAVE '+R_.w+' OF '+WAVES.length,'#ff9b54');beep(98,.6,'sawtooth',.06,40)}
        else{R_.g[1]=true;pay('pit',0)}}}
    else if(R_.w&&(R_.idle+=dt)>6){for(const b of left)send(b);R_.w=0;R_.next2=1}}
  /* nobody down here any more: it all closes again */
  if(busy)R_.empty=0;else if((R_.empty=(R_.empty||0)+dt)>8&&(R_.g[0]||R_.w)){R_.g=[false,false];R_.c=[0,0];R_.w=0;for(const b of pool('p'))send(b)}}
/* everybody who was there is paid, each in their own game */
function pay(w,i){won(w,i);if(group())TG().send({k:'watchwon',w,n:i})}
function won(w,i){
  const b=w==='beacon';if(P.dead||(b?!near(TOWERS[i],300):!keepAt(P)))return;
  const first=b?!S.lit.includes(i):!S.pit,p=PAY[b?first?'beacon':'again':first?'pit':'pitAgain'];if(first){if(b)S.lit.push(i);else S.pit=true}
  coins+=p.marks;if(p.potion)inv.potion+=p.potion;num(P.x,P.y-42,'+'+p.marks+' MARKS','#ffd45e');gain(p.xp);sfx.up();shake=5;
  tell(b?first?'BEACON LIT '+S.lit.length+' OF 3':'THE BEACON HELD':'THE WAY DOWN IS OPEN');
  if(b){const o=TOWERS[i];sparks(o.x,o.y-o.img.height+6,50,['#ff7a3a','#ffd45e','#fff'],150);
    if(!S.seen.includes('drift')){S.seen.push('drift');setTimeout(()=>{if(onF1()&&!P.dead)tell('THE EMBERS ALL DRIFT ONE WAY...','#a8e6ff')},3800)}}
  save()}
/* the friends get this with every message of the host */
const say_=()=>[R_.t,+R_.m.toFixed(1),R_.c.map(v=>+v.toFixed(1)),R_.g.map(Number),R_.w,R_.open?1:0,R_.gate?1:0,R_.cool.map(v=>Math.round(v))];
function take(d){if(!Array.isArray(d))return;const n=v=>Number.isFinite(v)?v:0,was=R_.g[0];
  R_.t=clamp(n(d[0])|0,-1,2);R_.m=n(d[1]);R_.c=[n(d[2]?.[0]),n(d[2]?.[1])];R_.g=[!!d[3]?.[0],!!d[3]?.[1]];R_.w=n(d[4]);if(d[5]&&!R_.open){R_.open=true;crumble()}R_.gate=!!d[6];R_.cool=[0,1,2].map(i=>n(d[7]?.[i]));
  if(R_.g[0]&&!was&&keepAt(P)){shake=8;tell('THE GATE IS OPEN')}}
function crumble(){for(const b of boars)if(b.wprop&&!b.dead){b.dead=true;if(near(HIDE,300)){dust(HIDE.x,HIDE.y-8,40,'#8f8a96');shake=8;beep(80,.5,'square',.08,-30)}}}
function strike(b){if(b.dead||b.inv>0)return;b.inv=.2;b.flash=.1;hitstop=.04;shake=3;sfx.hit();dust(b.x,b.y-10,10,'#8f8a96');if((b.hits=(b.hits||0)+1)<3)return;
  crumble();sfx.up();S.found=true;ask('open',0);save();tell('A HIDDEN STAIR')}

/* ---------- prompts ---------- */
function spot(){
  if(!onF1()||P.dead||warp)return null;
  if(keepAt(P)){
    if(near({x:EXIT.x,y:EXIT.y+8},26))return{o:EXIT,dy:-6,s:'CLIMB OUT',fn(){S.found=true;save();travel(HIDE.x,HIDE.y+14,'down')}};
    if(near({x:ROPE[1].x,y:ROPE[1].y+8},24))return{o:ROPE[1],dy:-6,s:S.cut?'CLIMB THE ROPE':'DROP A ROPE FOR NEXT TIME',fn(){if(S.cut)travel(ROPE[0].x,ROPE[0].y+14,'down');else{S.cut=true;save();sfx.up();tell('A SHORTCUT TO THE TOP')}}};
    if(S.cut&&near({x:ROPE[0].x,y:ROPE[0].y+8},22))return{o:ROPE[0],dy:-6,s:'SLIDE DOWN THE ROPE',fn(){travel(ROPE[1].x,ROPE[1].y+14,'down')}};
    if(!R_.g[0])for(let i=0;i<2;i++)if(near({x:CHAINS[i].x,y:CHAINS[i].y+8},24))return{o:CHAINS[i],dy:-6,s:R_.c[i]>0?'':'PULL THE CHAIN',fn(){if(R_.c[i]>0)return;ask('chain',i);beep(210,.3,'square',.05,-90)}};
    return null}
  if(P.x>1500)return null;
  if(open()&&near({x:HIDE.x,y:HIDE.y+8},24))return{o:HIDE,dy:-6,s:'GO DOWN',fn(){S.found=true;save();travel(EXIT.x,EXIT.y+22,'down')}};
  if(R_.t<0)for(let i=0;i<3;i++)if(near({x:TOWERS[i].x,y:TOWERS[i].y+8},28))return{o:TOWERS[i],dy:-6,s:R_.cool[i]>0?'':S.lit.includes(i)?'FEED THE FIRE AGAIN':'LIGHT THE BEACON',cold:R_.cool[i],fn(){if(!(R_.cool[i]>0))ask('light',i)}};
  return null}

/* ---------- hooks ---------- */
const base={update,interact,updateBoar,hurtBoar,drawBoar,spawnWorld,mapDots,drawHUD};
spawnWorld=function(){base.spawnWorld();if(!group())R_=fresh();add()};
drawBoar=function(b){if(b.wprop)return drawCrack(b);base.drawBoar(b);if(b.keep||b.pool)for(let i=0;i<4;i++){const k=(time*1.1+i*.25+b.hx*.01)%1;R(g,i%2?'#ffd45e':'#ff7a3a',b.x-6+i*4+Math.sin(time*3+i)*2,b.y-6-k*16,1,k<.5?2:1)}};
hurtBoar=function(b,...a){if(b.wprop)return strike(b);return base.hurtBoar(b,...a)};
/* is there a wall between them? Only asked down here */
const wall=(a,b)=>{const n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/9);for(let i=1;i<n;i++)if(solid(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,1))return true;return false};
updateBoar=function(b,dt){ran=true;
  if(b.wprop){b.inv=Math.max(0,b.inv-dt);b.flash=Math.max(0,b.flash-dt);return}
  if(b.dead&&(b.pool||b.keep&&busy)){if(!b.pool)b.rt=Math.max(b.rt,25);return}      // the guards come back only when everybody has left
  if(b.keep&&!b.dead&&!P.dead&&!(b.mad>0)&&(b.spit||!b.aggro)&&near(b,240)&&wall(b,P)){P.dead=true;try{base.updateBoar(b,dt)}finally{P.dead=false}return}
  base.updateBoar(b,dt)};
update=function(dt){
  base.update(dt);if(!onF1())return;if(ran)tick(dt);if(dialog||menu||P.dead||warp)return;
  if(keepAt(P)){if(inTiles(P,EMBER)&&near(FIRE,46)&&P.hp<P.max)P.hp=Math.min(P.max,P.hp+P.max*.08*dt);
    if(!R_.g[0]&&(R_.c[0]>0)!==(R_.c[1]>0))once('chain','ONE CHAIN IS NOT ENOUGH. FIND THE OTHER!')}
  else if(!open()&&near(HIDE,62))once('crack','WARM AIR COMES THROUGH THE CRACK')};
interact=function(){if(!onF1()||dialog||P.dead||warp||menu)return base.interact();const s=spot();if(s){P.state='idle';s.fn();return}base.interact()};
mapDots=function(ox,oy,s,big){
  if(onF1()){const k=s/T,at=(o,c,n)=>{const x=ox+(o.x-OUT.x0)*k,y=oy+(o.y+EXT)*k;R(g,O,x-n,y-n*2,n*2+1,n*3);R(g,c,x-n+1,y-n*2+1,n*2-1,n*3-2)};
    for(let i=0;i<3;i++)if(big||Chart.known(1,TOWERS[i].x,TOWERS[i].y))at(TOWERS[i],S.lit.includes(i)?'#ff9b3a':'#b9b4bf',big?3:2);if(S.found)at(HIDE,'#7fe3f0',big?3:2)}
  base.mapDots(ox,oy,s,big)};
drawHUD=function(){base.drawHUD();if(!onF1()||menu||dialog)return;
  if(R_.t>=0&&near(TOWERS[R_.t],420)){const w=120,x=VW/2-w/2|0,out=!near(TOWERS[R_.t],RING);R(g,O,x-1,30,w+2,7);R(g,'#5a3526',x,31,w,5);R(g,'#ff9b3a',x,31,Math.round(w*clamp(R_.m/HOLD,0,1)),5);R(g,'#ffd45e',x,31,Math.round(w*clamp(R_.m/HOLD,0,1)),1);
    ctext(out&&!P.dead?'GET BACK INTO THE CIRCLE!':'HOLD THE BEACON',VW/2,21,out&&(time*4|0)%2?'#ff8a7a':'#ffd45e')}
  if(keepAt(P)&&!R_.g[0]&&(R_.c[0]>0||R_.c[1]>0))ctext('THE CHAIN SLIPS BACK IN '+Math.ceil(Math.max(...R_.c)),VW/2,24,'#ffd45e')};

/* ---------- walls ---------- */
function solid(x,y,r){
  const a=Math.floor((x-r-X0)/T),b=Math.floor((x+r-X0)/T),c=Math.floor((y-r*.6-Y0)/T),d=Math.floor((y+r*.6-Y0)/T);
  for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)if(!floor(i,j))return true;
  for(const q of GATES)if(!q.open()&&x+r>px(q.x)&&x-r<px(q.x+q.w)&&y+r*.6>py(q.y)&&y-r*.6<py(q.y+1))return true;
  return POSTS.some(([a,b])=>x+r>a-9&&x-r<a+9&&y+r*.6>b-10&&y-r*.6<b)||Math.abs(x-FIRE.x)<9+r&&Math.abs(y-FIRE.y+3)<5+r*.6}
/* the towers stand in the fields */
for(const o of TOWERS)solids.push({x:o.x-o.w/2,y:o.y-18,w:o.w,h:18});

/* ---------- pictures ---------- */
function makeWatch(h,broken){const w=52,[c,x]=mk(w,h),top=broken?14:12;
  R(x,O,4,top,w-8,h-top);R(x,'#857f8d',5,top+1,w-10,h-top-1);R(x,'#aba5ad',5,top+1,9,h-top-1);R(x,'#6a6673',w-13,top+1,8,h-top-1);
  for(let y=top+8,k=0;y<h;y+=8,k++){R(x,'#5f5b6b',5,y,w-10,1);for(let i=(k%2?10:18);i<w-6;i+=16)R(x,'#5f5b6b',i,y-7,1,7)}
  if(broken){x.clearRect(0,0,w,14);for(let i=0;i<11;i++){const d=[0,5,9,14,19,15,22,12,7,3,0][i]*.8|0;x.clearRect(4+i*4,0,4,top+d);R(x,O,4+i*4,top+d,4,2)}
    for(let i=0;i<46;i++){const a=5+(i*17)%(w-12),b=h-4-(i*29)%(h-34);R(x,i%3?'#3f7a3a':'#62a046',a,b,4,3)}
    for(const[a,b]of[[2,h-6],[w-8,h-5]]){R(x,O,a-1,b-1,9,7);R(x,'#8c8a94',a,b,7,5)}}
  else{R(x,O,0,8,w,12);R(x,'#aba5ad',1,9,w-2,10);R(x,'#c3beba',1,9,w-2,2);for(let i=0;i<w;i+=12){R(x,O,i,2,8,8);R(x,'#aba5ad',i+1,3,6,7);R(x,'#c3beba',i+1,3,6,2)}
    for(const y of[30,48]){R(x,O,w/2-3,y,6,12);R(x,'#4a3f52',w/2-2,y+1,4,10)}R(x,O,w/2-8,h-24,16,24);R(x,'#6b4024',w/2-7,h-23,14,23);for(const i of[-4,0,4])R(x,'#4a2c1a',w/2+i,h-23,1,23);R(x,'#77727f',w/2-7,h-16,14,2)}
  return c}
TOWERS.forEach((o,i)=>o.img=makeWatch(i<3?92:64,i===3));
const[BG,bx]=mk(W*T,H*T);
(function(){R(bx,'#140f1c',0,0,W*T,H*T);let s=4711;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=i*T,y=j*T;
    if(floor(i,j)){R(bx,'#2f2b3d',x,y,T,T);R(bx,['#4a4658','#454153','#504b5f'][r()*3|0],x,y,15,15);if(r()<.12){R(bx,'#3a3648',x+3+r()*6,y+4+r()*6,5,1)}if(r()<.05)R(bx,'#4f6a4a',x+r()*9,y+r()*10,4,2);continue}
    let edge=false;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(floor(i+a,j+b))edge=true;if(!edge)continue;
    R(bx,'#5f596f',x,y,T,T);R(bx,'#6e677f',x,y,T,2);
    if(floor(i,j+1)){R(bx,O,x,y-10,T,1);R(bx,'#77708a',x,y-9,T,25);for(let k=0;k<3;k++){R(bx,O,x,y-9+k*8+7,T,1);R(bx,O,x+(k%2?4:11),y-9+k*8,1,8)}R(bx,'#948ca8',x,y-9,T,2)}}
  /* a worn carpet of paler stones on the way down, the ring of the drill floor, and the hearth */
  const c=mid(PIT),cx=c.x-X0,cy=c.y-Y0;for(let a=0;a<TAU;a+=.02)R(bx,'#8a6a4a',cx+Math.cos(a)*92,cy+Math.sin(a)*60,3,3);for(let a=0;a<TAU;a+=TAU/8)R(bx,'#c9783f',cx-3+Math.cos(a)*92,cy-3+Math.sin(a)*60,7,7);
  R(bx,'#6b3a3a',29*T,50*T,18*T,24);R(bx,'#8a4a32',29*T,50*T,18*T,2);R(bx,'#8a4a32',29*T,50*T+22,18*T,2)})();
const TORCH=[[33,3],[43,3],[27,15],[49,15],[33,15],[43,15],[6,14],[16,14],[60,14],[70,14],[26,30],[33,30],[43,30],[50,30],[32,46],[42,46],[49,46]].map(([a,b])=>[px(a),py(b)-8]);
const[MINI_,mx]=mk(W,H);for(let j=0;j<H;j++)for(let i=0;i<W;i++)R(mx,floor(i,j)?'#8a829c':'#1c1626',i,j,1,1);
/* the map only shows what you have walked past since you came down */
const[PAST,past_]=mk(W,H);let fireSeen=false;
function mini(x,y,n){const u=Math.floor((P.x-X0)/T)-9,v=Math.floor((P.y-Y0)/T)-7;past_.save();past_.beginPath();past_.rect(u,v,19,15);past_.clip();past_.drawImage(MINI_,0,0);past_.restore();if(near(FIRE,130))fireSeen=true;
  const s=Math.min(n/W,n/H),X=x+(n-W*s)/2,Y=y+(n-H*s)/2;g.save();g.beginPath();g.rect(x,y,n,n);g.clip();R(g,'#1c1626',x,y,n,n);g.drawImage(PAST,X,Y,W*s,H*s);
  const dot=(o,c)=>{const a=X+(o.x-X0)/T*s,b=Y+(o.y-Y0)/T*s;R(g,O,a-2,b-2,5,5);R(g,c,a-1,b-1,3,3)};if(fireSeen)dot(FIRE,'#ff9b3a');for(const p of folk())if(keepAt(p))dot(p,p===P?'#fff':'#7fe8dc');g.restore()}
/* the floor of the dungeon, under everything */
function ground(cx,cy){R(g,'#140f1c',cx,cy,VW,VH);g.drawImage(BG,X0,Y0);
  for(const[x,y]of TORCH)if(Math.abs(x-cx-VW/2)<VW/2+20&&Math.abs(y-cy-VH/2)<VH/2+20)drawTorch(x,y-8);
  arch(EXIT.x,EXIT.y+2,true,'#bfe8ff');
  for(let i=0;i<2;i++){const c=CHAINS[i],d=R_.g[0]||R_.c[i]>0?14:0;R(g,O,c.x-8,c.y-26,17,5);R(g,'#77727f',c.x-7,c.y-25,15,3);for(let y=0;y<14+d;y+=4){R(g,O,c.x-2,c.y-22+y,5,4);R(g,y%8?'#aba5ad':'#77727f',c.x-1,c.y-21+y,3,3)}R(g,O,c.x-4,c.y-9+d,9,5);R(g,d?'#8cc152':'#e4574a',c.x-3,c.y-8+d,7,3)}
  const rope=(o,on)=>{R(g,O,o.x-6,o.y-26,13,26);R(g,'#120c18',o.x-5,o.y-25,11,25);if(on)for(let y=0;y<24;y+=3)R(g,y%2?'#c9a27a':'#a8713f',o.x-1+(y%6?0:1),o.y-25+y,3,3)};rope(ROPE[1],S.cut);if(S.cut)rope(ROPE[0],true)}
/* flat things in the fields: the circle of a beacon */
function flat(){if(R_.t<0||keepAt(P)||!near(TOWERS[R_.t],460))return;const o=TOWERS[R_.t],on=near(o,RING);g.globalAlpha=.1+.04*Math.sin(time*5);disc(g,'#ffb03a',o.x,o.y,RING,RING);g.globalAlpha=1;for(let a=0;a<TAU;a+=.06)R(g,on?'#ffd45e':'#ff8a5a',o.x+Math.cos(a+time*.2)*RING,o.y+Math.sin(a+time*.2)*RING,2,2)}
function drawCrack(b){const x=Math.round(b.x)+(b.flash>0?1:0),y=Math.round(b.y),k=.3+.15*Math.sin(time*2.6);R(g,O,x-8,y-22,16,20);R(g,'#77727f',x-7,y-21,14,19);R(g,'#8f8a96',x-7,y-21,14,2);g.globalAlpha=k;disc(g,'#ff9b3a',x,y-11,9,11);g.globalAlpha=1;
  for(const[a,c]of[[0,-20],[2,-17],[-1,-14],[1,-11],[4,-13],[-3,-10],[0,-8],[-2,-5]]){R(g,O,x+a-1,y+c,3,4);R(g,'#ffb45e',x+a,y+c,1,3)}}
/* a flame, and embers that leave toward the hidden stair. They say where it is; nothing else may */
function fire(o){const x=o.x,y=o.y-o.img.height+5,a=Math.atan2(HIDE.y-o.y,HIDE.x-o.x),lx=Math.cos(a)*5;
  g.globalAlpha=.16;disc(g,'#ff9b54',x,y-6,26+Math.sin(time*7)*2|0,20);g.globalAlpha=1;for(let i=0;i<4;i++){const s=[9,7,5,2][i],w=Math.sin(time*(9+i)+i)*1.5;disc(g,['#ff7a3a','#ff9b3a','#ffd45e','#fff6c2'][i],x+lx*i*.45+w,y-3-i*4,s,s)}}
/* above everything, so that no tree hides them */
function embers(o){const x=o.x,y=o.y-o.img.height-5,a=Math.atan2(HIDE.y-o.y,HIDE.x-o.x);
  for(let i=0;i<26;i++){const k=(time*.17+i/26)%1,d=k*190,s=i%3?3:2,u=x+Math.cos(a)*d+Math.sin(time*2+i*2.1)*6,v=y+Math.sin(a)*d+Math.sin(time*2.7+i)*5-Math.sin(k*3)*8;g.globalAlpha=Math.min(1,(1-k)*1.6);R(g,'#8c3a1c',u-1,v-1,s+2,s+2);R(g,i%3?'#ffa63a':'#fff0b0',u,v,s,s)}
  /* and low over the whole clearing, so that the way is plain from wherever you stand */
  for(let i=0;i<30;i++){const q=time*.24+i*.618,k=q%1,n=i*7+(q|0)*3,u=o.x+(n*61%340)-170+Math.cos(a)*(k-.5)*130+Math.sin(time*2+i)*4,v=o.y+(n*37%230)-105+Math.sin(a)*(k-.5)*130;g.globalAlpha=Math.sin(k*Math.PI);
    for(let j=2;j>0;j--)R(g,'#e8743a',u-Math.cos(a)*j*4,v-Math.sin(a)*j*4,2,2);R(g,'#ffd45e',u,v,3,3)}g.globalAlpha=1}
function gate(q){const x=px(q.x),y=py(q.y)+T,w=q.w*T,up=q.open();for(let i=0;i<w;i+=8){R(g,O,x+i+1,y-(up?30:28),6,up?6:28);R(g,'#8f8a96',x+i+2,y-(up?29:27),4,up?4:26)}if(!up){R(g,O,x,y-18,w,5);R(g,'#77727f',x,y-17,w,3)}}
function scene(list,seen){
  if(keepAt(P)){for(const[a,b]of POSTS)if(seen(a,b))list.push({y:b,d:()=>drawPillar(a,b)});for(const q of GATES)list.push({y:py(q.y)+(q.open()?0:T),d:()=>gate(q)});
    list.push({y:FIRE.y,d(){const{x,y}=FIRE;g.globalAlpha=.14;disc(g,'#ff9b54',x,y-4,46+Math.sin(time*6)*2|0,30);g.globalAlpha=1;disc(g,O,x,y-2,13,6);disc(g,'#6a6673',x,y-3,12,5);disc(g,'#2b1a22',x,y-4,9,3);for(let i=0;i<4;i++){const s=[7,5,4,2][i];disc(g,['#ff7a3a','#ff9b3a','#ffd45e','#fff6c2'][i],x+Math.sin(time*(8+i)+i)*1.4,y-6-i*3,s,s)}}});return}
  if(P.x>1500)return;
  TOWERS.forEach((o,i)=>{if(!seen(o.x,o.y,190))return;list.push({y:o.y,d(){const x=Math.round(o.x-26),y=Math.round(o.y-o.img.height+1);shadow(o.x,o.y-2,30,7);
    if(P.y<o.y&&P.y>y&&Math.abs(P.x-o.x)<28)g.globalAlpha=.45;g.drawImage(o.img,x,y);g.globalAlpha=1;
    if(i<3){if(R_.t===i||S.lit.includes(i))fire(o)}
    else if(open()){R(g,O,o.x-9,o.y-24,18,24);R(g,'#120c18',o.x-7,o.y-22,14,22);g.globalAlpha=.3+.1*Math.sin(time*3);disc(g,'#ff9b3a',o.x,o.y-6,6,8);g.globalAlpha=1}}})})}
function draw(){if(!onF1())return;if(P.x<1500)for(const i of S.lit)if(near(TOWERS[i],520))embers(TOWERS[i]);if(dialog||menu||P.dead||warp)return;const s=spot();if(!s)return;if(s.cold>0)prompt_('THE EMBERS NEED '+Math.ceil(s.cold)+'S',s.o.x,s.o.y-s.dy);else if(s.s)prompt_('['+K('interact')+'] '+s.s,s.o.x,s.o.y-s.dy)}

/* ---------- quest log: a goal without an arrow, on purpose ---------- */
const quests=()=>floor1BossDefeated||!(gk>0||S.found)?[]:[{id:'f1:way',name:'THE WAY UP',note:!(gk>0)?'THE GATE BELOW ANSWERS TO GRIMTUSK':S.found?'UNDER THE BROKEN TOWER':'HIDDEN. THE OLD BEACONS KNOW',to:()=>null,still:true}];

function load(d){S=blank();if(d){for(const k of['found','cut','pit'])S[k]=!!d[k];if(Array.isArray(d.lit))S.lit=[0,1,2].filter(i=>d.lit.includes(i));if(Array.isArray(d.seen))S.seen=d.seen.filter(x=>typeof x==='string')}
  R_=fresh();for(const b of boars)if(b.wprop)b.dead=S.found}
add();
return{solid,ground,flat,scene,draw,mini,quests,tick,take,tell:say_,won,act,load,save:()=>({...S,lit:[...S.lit],seen:[...S.seen]}),reset(){load(null)},inKeep:()=>keepAt(P),
  landmarks:()=>[{floor:1,x:FIRE.x,y:FIRE.y+16,name:'LAST EMBER'}],get mayGate(){return R_.gate},get state(){return S},get now(){return R_},HIDE,EXIT,FIRE,CHAINS,ROPE,mid,rooms:{HALL,WEST,EAST,PIT,EMBER}};
})();
