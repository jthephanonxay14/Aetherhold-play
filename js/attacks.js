"use strict";
/* attacks.js: ground telegraphs + special move sets for Floor 2. Load BEFORE floor2.js.
   A "zone" warns for `tell` seconds, then lands. Shapes: circle, ring, cone, lane. */
window.Attacks=(function(){
let zones=[],flash=0,clock=0;
const COL={spikes:['#ff5747','#8cc152'],rock:['#ff8a3a','#c9a27a'],poison:['#b04ad8','#8fdc5a'],blast:['#ff4f7a','#ffd45e'],beam:['#ffd45e','#fff6c2'],ghost:['#5ad8e8','#d8fff6'],grave:['#9a7aff','#c3beba'],fire:['#ff7a3a','#ffd45e'],lamp:['#5ad0ff','#eaffff'],tide:['#ff4a3a','#fff0c8'],moon:['#ff5436','#fff2cc'],marsh:['#ff2f4f','#fff3d8']};
const hash=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};

/* ---------- zones ---------- */
function add(z){const n=Object.assign({kind:'circle',style:'spikes',t:-(z.delay||0),tell:.8,dmg:30,r:30,r0:0,half:.4,len:100,w:24,ang:0,linger:0,landed:false,tick:0,seed:Math.random()*99},z);zones.push(n);api.tap?.(n)}
function inside(z,who=P){
  const dx=who.x-z.x,dy=who.y-z.y,d=Math.hypot(dx,dy),pad=who.r*.5;
  if(z.kind==='circle')return d<z.r+pad;
  if(z.kind==='ring')return d>z.r0-pad&&d<z.r+pad;
  if(z.kind==='cone')return d<z.r+pad&&(d<12||angDiff(Math.atan2(dy,dx),z.ang)<=z.half);
  const a=dx*Math.cos(z.ang)+dy*Math.sin(z.ang),p=-dx*Math.sin(z.ang)+dy*Math.cos(z.ang);return a>-pad&&a<z.len+pad&&Math.abs(p)<z.w/2+pad}
function centre(z){if(z.kind!=='lane')return[z.x,z.y];const a=clamp((P.x-z.x)*Math.cos(z.ang)+(P.y-z.y)*Math.sin(z.ang),0,z.len);return[z.x+Math.cos(z.ang)*a,z.y+Math.sin(z.ang)*a]}
/* playing together: a `share` zone splits its damage between everyone in it, a `split` zone hits harder for everyone in it */
/* a `need` zone is a seal: it strikes everybody near it when nobody stands on it */
function hit(z,v){if(z.need){if(!P.dead&&Math.hypot(P.x-z.x,P.y-z.y)<340&&!(window.Together?.linked?Together.count(z):inside(z)))hurtPlayer(v,z.x,z.y);return}if(P.dead||!inside(z))return;if(z.share||z.split){const n=Math.max(1,window.Together?.count?.(z)||1);v=Math.round(z.share?v/n:v*n)}const[x,y]=centre(z);hurtPlayer(v,x,y)}
function impact(z){
  const[c1,c2]=COL[z.style],big=z.r>=45||z.kind==='lane';
  const x=z.kind==='lane'?z.x+Math.cos(z.ang)*z.len/2:z.x,y=z.kind==='lane'?z.y+Math.sin(z.ang)*z.len/2:z.y;
  shake=Math.max(shake,big?6:3);if(big)flash=Math.max(flash,.14);sparks(x,y-3,big?22:8,[c1,c2,'#fff'],big?150:80);
  if(clock-(impact.at||0)>.07){impact.at=clock;beep(z.style==='poison'?240:z.style==='ghost'?330:75,.22,z.style==='poison'?'triangle':'square',.05,-40)}
  hit(z,z.dmg)}
function update(dt){
  clock+=dt;flash=Math.max(0,flash-dt);
  zones=zones.filter(z=>{z.t+=dt;if(z.on!==undefined&&z.t<z.tell-.5){const p=window.Together?.linked?Together.who(z.on):P;if(p&&!p.dead){z.x=p.x;z.y=p.y}}if(z.t<z.tell)return true;
    if(!z.landed){z.landed=true;impact(z)}
    else if(z.linger&&z.t<z.tell+z.linger&&(z.tick+=dt)>.45){z.tick=0;hit(z,Math.round(z.dmg*.45))}
    return z.t<z.tell+Math.max(z.linger,.4)})}

/* ---------- drawing ---------- */
function path(z,k){ // k = 0..1 how far the warning has filled
  g.beginPath();
  if(z.kind==='circle')g.arc(z.x,z.y,Math.max(.1,z.r*k),0,TAU);
  else if(z.kind==='ring'){g.arc(z.x,z.y,z.r0+(z.r-z.r0)*k,0,TAU);g.moveTo(z.x+z.r0,z.y);g.arc(z.x,z.y,z.r0,0,TAU,true)}
  else if(z.kind==='cone'){g.moveTo(z.x,z.y);g.arc(z.x,z.y,Math.max(.1,z.r*k),z.ang-z.half,z.ang+z.half);g.closePath()}
  else{const c=Math.cos(z.ang),s=Math.sin(z.ang),w=z.w/2,l=z.len*k;g.moveTo(z.x-s*w,z.y+c*w);g.lineTo(z.x+c*l-s*w,z.y+s*l+c*w);g.lineTo(z.x+c*l+s*w,z.y+s*l-c*w);g.lineTo(z.x+s*w,z.y-c*w);g.closePath()}}
function scatter(z,n,fn){for(let i=0;i<n;i++){const a=hash(i,z.seed),b=hash(i+40,z.seed);let x,y;
  if(z.kind==='lane'){const l=a*z.len,p=(b-.5)*z.w;x=z.x+Math.cos(z.ang)*l-Math.sin(z.ang)*p;y=z.y+Math.sin(z.ang)*l+Math.cos(z.ang)*p}
  else{const t=z.kind==='cone'?z.ang+(a-.5)*2*z.half:a*TAU,d=z.kind==='ring'?z.r0+(z.r-z.r0)*b:z.r*Math.sqrt(b);x=z.x+Math.cos(t)*d;y=z.y+Math.sin(t)*d}
  fn(x,y,hash(i+80,z.seed),i)}}
function aftermath(z){
  const[c1,c2]=COL[z.style],age=z.t-z.tell,fade=clamp(1-age/Math.max(z.linger,.4),0,1),area=z.kind==='lane'?z.len*z.w:z.r*z.r*2,n=clamp(area/220|0,4,26);
  g.globalAlpha=(z.linger?.42:.55)*fade;g.fillStyle=z.linger?c1:age<.08?'#fff':c2;path(z,1);g.fill('evenodd');g.globalAlpha=Math.min(1,fade*1.6);
  const rise=Math.min(1,age*14);
  if(z.style==='poison')scatter(z,n,(x,y,v,i)=>{const b=(clock*2+v*5)%1;disc(g,i%2?c2:'#d9a8f0',x,y-b*6,1+v*2*(1-b),1+v*2*(1-b))});
  else if(z.style==='spikes')scatter(z,n,(x,y,v)=>{const h=(7+v*11)*rise*fade;g.fillStyle='#2b1a22';g.beginPath();g.moveTo(x-4,y);g.lineTo(x,y-h-2);g.lineTo(x+4,y);g.fill();g.fillStyle=c2;g.beginPath();g.moveTo(x-2,y);g.lineTo(x,y-h);g.lineTo(x+2,y);g.fill()});
  else if(z.style==='rock')scatter(z,n,(x,y,v)=>{const up=Math.sin(Math.min(1,age*3)*Math.PI)*(8+v*14),s=3+v*4|0;R(g,'#2b1a22',x-s/2-1,y-up-s/2-1,s+2,s+2);R(g,v>.5?c2:'#8c8a94',x-s/2,y-up-s/2,s,s)});
  else if(z.style==='grave')scatter(z,Math.min(5,n),(x,y,v)=>{const h=(9+v*5)*rise*fade|0;R(g,'#2b1a22',x-4,y-h-1,9,h+2);R(g,c2,x-3,y-h,7,h);R(g,c1,x-1,y-h+2,3,1);R(g,c1,x,y-h+1,1,5)});
  else if(z.style==='ghost'){const s=Math.min(1,age/.28)*z.len,x=z.x+Math.cos(z.ang)*s,y=z.y+Math.sin(z.ang)*s;
    for(let i=0;i<4;i++){const bx=x-Math.cos(z.ang)*i*16,by=y-Math.sin(z.ang)*i*16;g.globalAlpha=fade*(.9-i*.22);disc(g,c1,bx,by-9,11,6);disc(g,c2,bx+Math.cos(z.ang)*9,by-14,5,4);for(const o of[-6,5])R(g,c2,bx+o,by-5,2,7);R(g,'#fff',bx+Math.cos(z.ang)*9-6,by-22,2,7);R(g,'#fff',bx+Math.cos(z.ang)*9+4,by-22,2,7)}}
  else scatter(z,n,(x,y,v)=>{const h=(10+v*22)*fade;R(g,c2,x,y-h,2,h);R(g,'#fff',x,y-h,2,3)});
  g.globalAlpha=1}
function draw(cx,cy){
  for(const z of zones){if(z.t<0)continue;
    const reach=(z.kind==='lane'?z.len:z.r)+40;if(z.x+reach<cx||z.x-reach>cx+VW||z.y+reach<cy||z.y-reach>cy+VH)continue;
    if(z.landed){aftermath(z);continue}
    const k=clamp(z.t/z.tell,0,1),[c1,c2]=COL[z.style],hot=k>.75&&(clock*16|0)%2;
    if(z.style==='marsh'){path(z,1);g.globalAlpha=.7;g.strokeStyle='#2b1016';g.lineWidth=5;g.stroke();g.globalAlpha=.95;g.strokeStyle=c2;g.lineWidth=2.5;g.stroke();g.lineWidth=1;g.globalAlpha=.24;g.fillStyle=c1;g.fill('evenodd')}      // green ground needs a stronger edge
    if(z.safe){g.globalAlpha=.3+.12*Math.sin(clock*8);disc(g,'#ffd45e',z.x,z.y,z.r0-3,z.r0-3);g.globalAlpha=.35;disc(g,'#fff3c4',z.x,z.y,z.r0*.55|0,z.r0*.55|0)}      // the one place to stand
    g.globalAlpha=.16;g.fillStyle=c1;path(z,1);g.fill('evenodd');
    g.globalAlpha=.22+.25*k;g.fillStyle=hot?'#fff':c1;path(z,k);g.fill('evenodd');
    g.globalAlpha=.95;g.strokeStyle=hot?'#fff':c1;g.lineWidth=1.5;g.setLineDash([5,3]);g.lineDashOffset=-clock*24;path(z,1);g.stroke();g.setLineDash([]);

    if(z.kind!=='lane'&&z.r>26)for(let i=0;i<6;i++){const a=i*TAU/6+clock*2,d=z.r*(1-k*.6);R(g,c2,z.x+Math.cos(a)*d,z.y+Math.sin(a)*d,2,2)}
    g.globalAlpha=1}
}
/* aura + name over anything mid-special */
function aura(e){if(!e.casting)return;const boss=!!e.boss2,n=boss?14:8,R_=boss?46:28;
  for(let i=0;i<n;i++){const k=(clock*1.6+i/n)%1,a=i*TAU/n+clock*2,d=R_*(1-k);R(g,i%2?'#ffd45e':'#ff5a7a',e.x+Math.cos(a)*d,e.y-12+Math.sin(a)*d*.6,2,2)}
  if(!boss)ctext(e.casting,e.x,e.y-58,'#ff9b54')}
function screenFlash(){if(flash>0){g.globalAlpha=flash*1.6;R(g,'#fff3d6',0,0,VW,VH);g.globalAlpha=1}}

/* ---------- casting ---------- */
const at=(e,t,fn)=>e.queue.push({t,fn});
const aimAt=e=>Math.atan2(P.y-e.y,P.x-e.x);
const dash=(e,x,y,time)=>{e.motion={vx:(x-e.x)/time,vy:(y-e.y)/time,t:time}};
function cancel(e){e.queue=[];e.motion=null;e.casting=null;zones=zones.filter(z=>z.owner!==e||z.landed)}
function tickCaster(e,dt,mover){
  if(e.motion){const m=e.motion,s=Math.min(dt,m.t);mover(e,m.vx*s,m.vy*s);e.anim+=dt*16;dust(e.x,e.y,1,'#9cc75c');if((m.t-=dt)<=0)e.motion=null}
  if(!e.queue)return;
  if(e.casting&&(e.castT-=dt)<=0)e.casting=null;
  for(const q of e.queue)q.t-=dt;
  const due=e.queue.filter(q=>q.t<=0);if(due.length){e.queue=e.queue.filter(q=>q.t>0);due.forEach(q=>q.fn())}}

/* each move: title, seconds the caster is busy, and what it does */
const MOVES={
  triple:{title:'RENDING TRIPLE',dur:2.2,run(e,o){for(let i=0;i<3;i++)at(e,i*.65,()=>{const a=aimAt(e),len=clamp(Math.hypot(P.x-e.x,P.y-e.y)+45,70,150);e.face=Math.cos(a)>0?'r':'l';
    add({owner:e,kind:'lane',x:e.x,y:e.y,ang:a,len,w:24,tell:.48,dmg:o.dmg});const tx=e.x+Math.cos(a)*len,ty=e.y+Math.sin(a)*len;at(e,.48,()=>dash(e,tx,ty,.13))})}},
  howl:{title:'THORN HOWL',dur:2.3,run(e,o){[[98,134],[62,98],[24,62]].forEach(([r0,r],i)=>add({owner:e,kind:'ring',x:e.x,y:e.y,r0,r,delay:i*.42,tell:.9,dmg:o.dmg}))}},
  pounce:{title:'ALPHA POUNCE',dur:1.7,run(e,o){const x=P.x,y=P.y;add({owner:e,x,y,r:42,tell:.9,dmg:Math.round(o.dmg*1.15)});at(e,.68,()=>dash(e,x,y,.22))}},
  bloom:{title:'SPORE BLOOM',dur:2,run(e,o){const a0=aimAt(e);for(let i=0;i<14;i++){const a=a0+i*.82,d=26+i*8;add({owner:e,style:'poison',x:e.x+Math.cos(a)*d,y:e.y+Math.sin(a)*d*.8,r:19,delay:i*.09,tell:.7,linger:2.2,dmg:o.dmg})}}},
  rain:{title:'VENOM RAIN',dur:2.3,run(e,o){for(let i=0;i<8;i++)at(e,i*.22,()=>add({owner:e,style:'poison',x:P.x+(i%2?rand(-62,62):0),y:P.y+(i%2?rand(-48,48):0),r:22,tell:.8,linger:1.4,dmg:o.dmg}))}},
  spiral:{title:'MIASMA SPIRAL',dur:2.6,run(e,o){const a0=aimAt(e)+.6,turn=Math.random()<.5?1:-1;for(let i=0;i<26;i++)at(e,.5+i*.075,()=>{for(const arm of[0,Math.PI])o.shoot(e,a0+arm+turn*i*.29,Math.round(o.dmg*.7),92);if(i%3===0)beep(500+i*12,.06,'triangle',.03)})}},
  fissure:{title:'FISSURE',dur:1.9,run(e,o){const a=aimAt(e);for(const s of[-.6,0,.6])for(let i=0;i<6;i++){const d=30+i*23;add({owner:e,style:'rock',x:e.x+Math.cos(a+s)*d,y:e.y+Math.sin(a+s)*d,r:15,delay:i*.1,tell:.7,dmg:o.dmg})}}},
  quake:{title:'QUAKE RINGS',dur:2.4,run(e,o){[[0,46],[46,88],[88,132]].forEach(([r0,r],i)=>add({owner:e,style:'rock',kind:r0?'ring':'circle',x:e.x,y:e.y,r0,r,delay:i*.55,tell:.85,dmg:o.dmg}))}},
  boulder:{title:'BOULDER DROP',dur:2.2,run(e,o){for(let i=0;i<3;i++)at(e,i*.55,()=>add({owner:e,style:'rock',x:P.x,y:P.y,r:32,tell:.75,dmg:o.dmg}))}},
  cyclone:{title:'ANTLER CYCLONE',dur:2.6,run(e,o){const a0=Math.round(aimAt(e)/(Math.PI/2))*(Math.PI/2),waves=o.enraged?3:2;for(let w=0;w<waves;w++)for(let i=0;i<4;i++)add({owner:e,style:'beam',kind:'cone',x:e.x,y:e.y,ang:a0+i*Math.PI/2+(w%2)*Math.PI/4,half:.36,r:155,delay:w*.7,tell:.85,dmg:o.dmg})}},
  graves:{title:'GRAVE ERUPTION',dur:2.1,run(e,o){const a0=aimAt(e),spokes=o.enraged?7:5;for(let s=0;s<spokes;s++)for(let i=0;i<6;i++){const a=a0+s*TAU/spokes+i*.09,d=38+i*27;add({owner:e,style:'grave',x:e.x+Math.cos(a)*d,y:e.y+Math.sin(a)*d,r:17,delay:i*.14,tell:.75,dmg:o.dmg})}}},
  stampede:{title:'BONE STAMPEDE',dur:2.5,run(e,o){const a=(Math.random()*4|0)*Math.PI/4+(Math.random()<.5?Math.PI:0),c=Math.cos(a),s=Math.sin(a),shift=rand(-18,18),order=o.enraged?[0,-1,1,-2,2]:[-1,1,0];
    order.forEach((n,i)=>add({owner:e,style:'ghost',kind:'lane',ang:a,x:P.x-c*180-s*(n*56+shift),y:P.y-s*180+c*(n*56+shift),len:360,w:30,delay:i*.34,tell:.95,dmg:o.dmg}))}},
  waltz:{title:'THORN WALTZ',dur:3.3,run(e,o){const a0=aimAt(e)+.5,turn=Math.random()<.5?1:-1;for(let i=0;i<14;i++)for(const arm of[0,Math.PI])add({owner:e,kind:'lane',x:e.x,y:e.y,ang:a0+arm+turn*i*.3,len:230,w:20,delay:i*.17,tell:.7,dmg:o.dmg})}},
  checker:{title:'BRIAR CHECKERBOARD',dur:2.9,run(e,o){const A=o.arena;for(let wave=0;wave<2;wave++)for(let i=0;i<8;i++)for(let j=0;j<5;j++)if((i+j)%2===wave)add({owner:e,style:'blast',x:A.x0+30+i*60,y:A.y0+40+j*60,r:31,delay:wave*1.15,tell:1.05,dmg:o.dmg})}},
  crown:{title:'COLLAPSING CROWN',dur:3,run(e,o){const x=e.x,y=e.y;[[150,215],[102,150],[54,102],[0,54]].forEach(([r0,r],i)=>add({owner:e,kind:r0?'ring':'circle',x,y,r0,r,delay:i*.52,tell:.95,dmg:o.dmg}))}},
  royal:{title:'ROYAL DELUGE',dur:3,run(e,o){for(let i=0;i<9;i++)at(e,i*.27,()=>add({owner:e,style:'blast',x:P.x,y:P.y,r:27,tell:.72,dmg:o.dmg}));
    for(const t of[.9,2.1])at(e,t,()=>{for(let i=0;i<12;i++)o.shoot(e,i*TAU/12+t,Math.round(o.dmg*.6),105)})}},
  /* ---- Floor 3 ---- */
  crosscut:{title:'CROSSING CLAWS',dur:2.3,run(e,o){for(let i=0;i<3;i++)at(e,i*.6,()=>{const a=rand(0,Math.PI);for(const b of[a,a+Math.PI/2])add({owner:e,style:'beam',kind:'lane',x:P.x-Math.cos(b)*75,y:P.y-Math.sin(b)*75,ang:b,len:150,w:20,tell:.62,dmg:o.dmg})})}},
  vanish:{title:'GREY RUSH',dur:2.6,run(e,o){const a0=rand(0,TAU);for(let i=0;i<4;i++)at(e,i*.45,()=>{const a=a0+i*2.2;add({owner:e,style:'ghost',kind:'lane',x:P.x-Math.cos(a)*110,y:P.y-Math.sin(a)*110,ang:a,len:220,w:26,tell:.72,dmg:o.dmg})})}},
  gale:{title:'WING GALE',dur:2.4,run(e,o){const a=aimAt(e),turn=Math.random()<.5?1:-1;[-.85,0,.85].forEach((s,i)=>add({owner:e,style:'ghost',kind:'cone',x:e.x,y:e.y,ang:a+s*turn,half:.44,r:138,delay:i*.42,tell:.8,dmg:o.dmg}))}},
  dustfall:{title:'BURNING DUST',dur:2.5,run(e,o){for(let i=0;i<7;i++)at(e,i*.25,()=>{const a=i*2.4;add({owner:e,style:'fire',x:P.x+(i%2?Math.cos(a)*44:0),y:P.y+(i%2?Math.sin(a)*36:0),r:20,tell:.8,linger:1.5,dmg:o.dmg})})}},
  ridge:{title:'RIDGEBREAKER',dur:2.7,run(e,o){const a=aimAt(e),n=o.enraged?3:2;for(let w=0;w<n;w++)for(let s=-2;s<=2;s++)add({owner:e,style:'rock',kind:'lane',x:e.x,y:e.y,ang:a+(s+(w%2)*.5)*.52,len:215,w:24,delay:w*.75,tell:.9,dmg:o.dmg})}},
  rockfall:{title:'ROCKFALL',dur:2.8,run(e,o){for(let i=0;i<(o.enraged?13:9);i++)at(e,i*.18,()=>{const own=i%3===0,a=i*2.4,d=46+i%4*26;add({owner:e,style:'rock',x:own?P.x:e.hx+Math.cos(a)*d*1.2,y:own?P.y:e.hy+18+Math.sin(a)*d*.9,r:own?28:23,tell:.85,dmg:o.dmg})})}},
  tumble:{title:'ROLLING HILL',dur:3.1,run(e,o){for(let i=0;i<3;i++)at(e,i*.95,()=>{const a=aimAt(e),len=clamp(Math.hypot(P.x-e.x,P.y-e.y)+60,110,190),x=e.x+Math.cos(a)*len,y=e.y+Math.sin(a)*len;e.face=Math.cos(a)>0?'r':'l';add({owner:e,style:'rock',kind:'lane',x:e.x,y:e.y,ang:a,len,w:38,tell:o.enraged?.55:.68,dmg:o.dmg});at(e,o.enraged?.55:.68,()=>dash(e,x,y,.24))})}},
  roar:{title:'MOUNTAIN ROAR',dur:2.7,run(e,o){const r=[[0,48],[48,96],[96,144]];(o.enraged?[...r,r[1],r[0]]:r).forEach(([r0,r1],i)=>add({owner:e,style:'blast',kind:r0?'ring':'circle',x:e.x,y:e.y,r0,r:r1,delay:i*.42,tell:.9,dmg:o.dmg}))}},
  /* ---- Vesper: the light is the only safe place, lanterns fall, beams turn, moths swarm ---- */
  lastlight:{title:'LAST LIGHT',dur:3.1,run(e,o){const A=o.arena,n=o.enraged?2:1,t=o.enraged?1.75:2;for(let i=0;i<n;i++)at(e,i*(t+.35),()=>{let x=P.x,y=P.y;for(let k=0;k<30;k++){const a=rand(0,TAU),d=rand(55,105);x=P.x+Math.cos(a)*d;y=P.y+Math.sin(a)*d;if(x>A.x0+44&&x<A.x1-44&&y>A.y0+44&&y<A.y1-44&&Math.hypot(x-e.x,y-e.y)>50)break;x=clamp(P.x,A.x0+50,A.x1-50);y=clamp(P.y,A.y0+50,A.y1-50)}
    add({owner:e,style:'lamp',kind:'ring',safe:true,x,y,r0:40,r:560,tell:t,dmg:Math.round(o.dmg*1.2)})});if(n>1)e.castT=2*t+.6}},
  lanternfall:{title:'FALLING LANTERNS',dur:2.8,run(e,o){const A=o.arena;for(let i=0;i<(o.enraged?14:10);i++)at(e,i*.18,()=>{const own=i%3===0;add({owner:e,style:'fire',x:own?P.x:rand(A.x0+30,A.x1-30),y:own?P.y:rand(A.y0+30,A.y1-30),r:own?24:28,tell:.85,linger:1.5,dmg:o.dmg})})}},
  beams:{title:'TURNING BEAM',dur:3.2,run(e,o){const a0=aimAt(e)+.6,turn=Math.random()<.5?1:-1,arms=o.enraged?4:3;for(let i=0;i<11;i++)for(let k=0;k<arms;k++)add({owner:e,style:'lamp',kind:'lane',x:e.x,y:e.y,ang:a0+k*TAU/arms+turn*i*.2,len:270,w:20,delay:i*.21,tell:.75,dmg:o.dmg})}},
  swarm:{title:'MOTH SWARM',dur:3,run(e,o){const gap=aimAt(e),turn=Math.random()<.5?.45:-.45;for(let w=0;w<(o.enraged?5:4);w++)at(e,.45+w*.55,()=>{for(let i=0;i<18;i++){const a=i*TAU/18;if(angDiff(a,gap+w*turn)>.5)o.shoot(e,a,Math.round(o.dmg*.62),98)}beep(560+w*40,.1,'triangle',.04,-200)})}}
};
const SETS={keeper:['lastlight','lanternfall','beams','swarm'],thornfang:['triple','howl','pounce'],palecap:['bloom','spiral','rain'],mireback:['fissure','quake','boulder'],captain:['fissure','boulder'],
  alpha1:['triple','pounce'],alpha2:['triple','pounce'],alpha3:['triple','pounce'],mother:['howl','pounce','triple'],
  field:['cyclone','graves','stampede'],queen:['waltz','checker','crown','royal'],
  greyveil:['crosscut','pounce','vanish'],duskwing:['gale','dustfall','spiral'],warden:['ridge','tumble','rockfall','roar']};
/* next move in the caster's rotation; returns how long it stays busy */
function cast(e,id,o){
  const list=SETS[id],name=list[(e.ri=(e.ri??-1)+1)%list.length],M=MOVES[name];
  e.queue=e.queue||[];e.casting=M.title;e.castT=M.dur;M.run(e,o);beep(110,.6,'sawtooth',.06,180);shake=Math.max(shake,3);
  if(e.boss2)banner={s:M.title,t:0,small:true,col:'#ff9b54'};
  return Math.max(M.dur,e.castT)}
/* tap: together.js listens here, so that every warning also shows for the friends */
const api={tap:null,within:inside,add,update,draw,aura,screenFlash,cast,cancel,tickCaster,clear(){zones=[];flash=0},get count(){return zones.length},get zones(){return zones},MOVES,SETS};
return api;
})();
