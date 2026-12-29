"use strict";
/* game.js: input, update, rendering, HUD, menus, main loop */
function roomCam(x,y){return[VW>=432?ROOM.x0+200-VW/2:clamp(x-VW/2,ROOM.x0-16,ROOM.x1+16-VW),VH>=336?ROOM.y0+128-VH/2:clamp(y-VH/2,ROOM.y0-48,ROOM.y1+56-VH)]}
const keepCam=(x,y)=>[clamp(x-VW/2,KEEP.x-8,Math.max(KEEP.x-8,KEEP.x+KEEP.w*T+8-VW)),clamp(y-VH/2,KEEP.y-8,Math.max(KEEP.y-8,KEEP.y+KEEP.h*T+8-VH))];
function snapCam(){if(P.x>1500){[cam.x,cam.y]=(inKeep()?keepCam:roomCam)(P.x,P.y);return}[cam.x,cam.y]=camF1(P.x-VW/2,P.y-VH/2)}
/* ================= input ================= */
const keys={},mouse={x:VW/2,y:VH/2-40,used:false};
const ALT={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'};
const held=a=>!!(keys[bind[a]]||(ALT[a]&&keys[ALT[a]]));
function begin(){started=true;zoneT=2.5;cv.focus();try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}}
function openMenu(m){menu=menu===m?null:m;capture=null;note='';confirmWipe=false;buttons=[]}
function rebind(a,code){
  if(RESERVED.test(code)){note=code==='Escape'?'CANCELLED':'THAT KEY IS RESERVED';capture=null;return}
  const other=ACTIONS.find(x=>x[0]!==a&&bind[x[0]]===code);
  if(other){bind[other[0]]=bind[a];note=`SWAPPED: ${other[1]} IS NOW ${keyName(bind[a])}`}else note='SAVED';
  bind[a]=code;capture=null;save()}
function press(code){
  const a=Object.keys(bind).find(k=>bind[k]===code)||(code==='Numpad1'?'skill':null);
  if(a==='mute'){muted=!muted;save();return}
  if(a==='hitboxes'){debug=!debug;return}
  if(a==='pause'){openMenu('pause');return}
  if(a==='inventory'||a==='skills'||a==='map'){openMenu(a);return}
  if(menu){if((menu==='shop'||menu==='bounty')&&a==='interact')openMenu(menu);return}
  if(choosing()&&['up','down','left','right'].includes(a)){dialog.sel^=1;return}
  if(a==='reset'&&P.dead)respawn();
  else if(a==='interact')interact();
  else if(a==='dodge')dodge();
  else if(a==='skill')skill();
  else if(a==='skill2')sweep();
  else if(a==='potion')drink();
  else if(a==='attack'){if(dialog)interact();else attack()}
}
addEventListener('keydown',e=>{
  const c=e.code;
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(!/^F\d/.test(c))e.preventDefault();
  if(!started){if(!window.Together?.asking||c==='Enter'&&!Together.on)begin();return}
  if(capture){if(!e.repeat)rebind(capture,c);return}
  keys[c]=true;if(e.repeat)return;
  if(c==='Escape'){if(menu)openMenu(menu);else openMenu('settings');return}
  press(c);
});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
function track(e){const b=cv.getBoundingClientRect();mouse.x=(e.clientX-b.left)/b.width*VW;mouse.y=(e.clientY-b.top)/b.height*VH;mouse.used=true}
cv.addEventListener('pointermove',track);
cv.addEventListener('mousedown',e=>{e.preventDefault();track(e);if(!started){if(!window.Together?.asking)begin();return}cv.focus();
  const code='Mouse'+e.button;
  if(capture){if(e.button===0&&capture!=='attack'){capture=null;note='CANCELLED. LEFT CLICK IS KEPT FOR ATTACK.'}else rebind(capture,code);return}
  keys[code]=true;
  if(menu){if(e.button===0){const b=buttons.find(b=>mouse.x>=b.x&&mouse.x<b.x+b.w&&mouse.y>=b.y&&mouse.y<b.y+b.h);if(b)b.fn()}return}
  if(choosing()&&e.button===0){const i=choiceBtns.findIndex(b=>mouse.x>=b.x&&mouse.x<b.x+b.w&&mouse.y>=b.y&&mouse.y<b.y+b.h);
    if(i>=0){const full=dialog.lines[dialog.i].length;if(dialog.n<full)dialog.n=full;else choose(i)}else dialog.n=dialog.lines[dialog.i].length;return}
  press(code)});
addEventListener('mouseup',e=>keys['Mouse'+e.button]=false);
addEventListener('contextmenu',e=>e.preventDefault());
function updateFx(dt){
  if(slamFx&&(slamFx.t+=dt)>.35)slamFx=null;
  parts=parts.filter(p=>{p.t+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return p.t<p.life});
  nums=nums.filter(n=>{n.t+=dt;n.y-=(1-n.t)*26*dt;return n.t<.8});
  ghosts=ghosts.filter(a=>(a.t+=dt)<.22);
  if(banner&&(banner.t+=dt)>1.3)banner=null;
}
function update(dt){
  time+=dt;shake*=Math.exp(-12*dt);
  if(dialog){const l=dialog.lines[dialog.i];if(dialog.n<l.length){const before=dialog.n|0;dialog.n=Math.min(l.length,dialog.n+dt*45);if((dialog.n|0)!==before&&(before%3)===0)sfx.talk()}}
  if(!dialog){
    if(warp){updateWarp(dt);return}
    if(hitstop>0){hitstop-=dt;return}
    updatePlayer(dt);boars.forEach(b=>{const d=window.Skills?Skills.tick(b,dt):dt;if(d!==null)updateBoar(b,d)});updateClearing();updateShots(dt);updateHazards(dt);updateDrops(dt);updateBushes(dt);
  }
  updateFx(dt);
  const z=inKeep()?'keep':inRoom()?'vault':P.y<WALL_Y-20?'wild':P.y>WALL_Y+20?'town':zone;if(z!==zone){zone=z;zoneT=2.5;shots=[];for(const b of boars)if(b.spit&&b.state==='windup'){b.state='rest';b.t=1}}
  zoneT=Math.max(0,zoneT-dt);if(!dialog){qShow=Math.max(0,qShow-dt);hShow=Math.max(0,hShow-dt)}lvfx=Math.max(0,lvfx-dt);wild+=((zone!=='town'?1:0)-wild)*(1-Math.exp(-2*dt));
  const lx=mouse.used?clamp((mouse.x-VW/2)*.12,-28,28):0,ly=mouse.used?clamp((mouse.y-VH/2)*.12,-18,18):0;
  let[tx,ty]=camF1(P.x+lx-VW/2,P.y-8+ly-VH/2);
  if(inRoom())[tx,ty]=(inKeep()?keepCam:roomCam)(P.x+lx,P.y-8+ly);
  const k=1-Math.exp(-8*dt);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;
}

/* ================= render ================= */
function render(){
  const s=!menu&&!dialog&&shake>.5?Math.min(3,shake*.6):0,sx=Math.round(rand(-s,s)),sy=Math.round(rand(-s,s));
  const cx=Math.round(cam.x)+sx,cy=Math.round(cam.y)+sy;
  g.setTransform(1,0,0,1,0,0);R(g,'#2c4a2c',0,0,VW,VH);
  g.translate(-cx,-cy);
  g.drawImage(LAND,OUT.x0,-EXT);
  if(inKeep())window.Watch?.ground(cx,cy);
  if(inVault()){R(g,'#140f1c',cx,cy,VW,VH);g.drawImage(ROOMBG,ROOM.x0-16,ROOM.y0-48);
    arch(STAIRS.x,STAIRS.y,floor1BossDefeated,'#a8e6ff');
    if(floor1BossDefeated)for(let i=0;i<6;i++){R(g,'#2b1a22',STAIRS.x-13+i,STAIRS.y-4-i*5,26-i*2,5);R(g,i%2?'#c3beba':'#aba5ad',STAIRS.x-12+i,STAIRS.y-4-i*5,24-i*2,3)}
    arch(EXITD.x,EXITD.y+14,exitOpen(),'#ffd45e');
    for(const x of[-150,-60,60,150])drawTorch(STAIRS.x+x,STAIRS.y-26);
    drawLordTells()}
  const seen=(x,y,m=110)=>x>cx-m&&x<cx+VW+m&&y>cy-m&&y<cy+VH+m;
  for(const b of boars)if(!b.dead&&b.spit&&b.state==='windup'){g.globalAlpha=b.t>CFG.spitter.windup*.3?.4:.8;
    for(let i=12;i<CFG.spitter.shot*CFG.spitter.life;i+=4){const x=b.x+b.cx*i,y=b.y+b.cy*i;if(past(x,y)||atHollow(x,y)||blocked(x,y,2))break;if(i%8===0)R(g,'#ff5747',x-1,y-1,3,3)}g.globalAlpha=1}
  for(const b of boars)if(!b.dead&&!b.spit&&b.state==='windup'){g.globalAlpha=.35;for(let i=10;i<70;i+=4)R(g,'#ff5747',b.x+b.cx*i-3,b.y+b.cy*i-3,6,5);g.globalAlpha=1}
  if(P.state==='charge'){g.globalAlpha=.3;for(let i=12;i<70;i+=5)R(g,'#7fe3f0',P.x+Math.cos(P.aim)*i-1,P.y+Math.sin(P.aim)*i-1,3,3);g.globalAlpha=1}
  if(P.state==='charge2'){const S=CFG.sweep;g.globalAlpha=.45;for(let a=-S.half;a<=S.half;a+=.09)R(g,'#ffd45e',P.x+Math.cos(P.aim+a)*S.range,P.y-6+Math.sin(P.aim+a)*S.range,3,3);g.globalAlpha=1}
  window.Watch?.flat();drawBossTells();window.First?.flat(cx,cy);
  for(const b of boars)if(b.dead&&!b.lord&&!b.quiet&&!b.prop&&seen(b.hx,b.hy)){g.globalAlpha=.6;disc(g,'#3f5f2c',b.hx,b.hy,9,4);ctext(Math.ceil(Math.max(0,b.rt))+'S',b.hx,b.hy-8,'#d8f6ff');g.globalAlpha=1}
  if(lvfx>0){const k=1.6-lvfx;for(let i=0;i<3;i++){const r=(k-i*.2)*60;if(r>0&&r<60){g.globalAlpha=1-r/60;for(let a=0;a<TAU;a+=.1)R(g,'#ffd45e',P.x+Math.cos(a)*r,P.y+Math.sin(a)*r*.45,2,2)}}g.globalAlpha=1}
  for(const a of ghosts){const im=heroArt()[a.dir][1];g.globalAlpha=(1-a.t/.22)*(a.blue?.6:.35);g.drawImage(a.blue?im.flash:im,Math.round(a.x-im.width/2),Math.round(a.y-im.height+2))}
  g.globalAlpha=1;
  const list=[];window.First?.scene(list,seen);window.Watch?.scene(list,seen);
  for(const p of props)if(seen(p.x,p.y))list.push({y:p.bush?p.y+4:p.y,d:()=>{
    if(p.bush)return drawBush(p);
    const x=Math.round(p.x-p.img.width/2),y=Math.round(p.y-p.img.height+p.oy);
    if(p.img!==FH&&p.img!==FV&&p.img!==WALL&&!p.house)shadow(p.x,p.y-1,p.tree?17:p.img.width/2,p.tree?5:3);
    if((p.tree||p.house||p.img===TOWER)&&P.y<p.y-(p.house?40:0)&&P.y>p.y-p.img.height&&Math.abs(P.x-p.x)<p.img.width/2)g.globalAlpha=.45;
    g.drawImage(p.img,x,y);g.globalAlpha=1;
    if(p.img===WAY){const k=(Math.sin(time*2.5)+1)/2;g.globalAlpha=.15+k*.2;disc(g,'#7fe3f0',p.x,p.y-33,9,9);g.globalAlpha=1}
  }});
  for(const a of grass)if(seen(a.x,a.y,12))list.push({y:a.y,d:()=>drawGrass(a)});
  if(seen(FOUNT.x,FOUNT.y))list.push({y:FOUNT.y-6,d:drawFountain});
  for(const n of NPCS)list.push({y:n.y,d:()=>{shadow(n.x,n.y,6);const im=n.sprite[n.dir][0];g.drawImage(im,Math.round(n.x-im.width/2),Math.round(n.y-im.height+2+((time*1.6+n.x|0)%2)));
    if(n===NPCS[0]&&(quest==='none'||quest==='ready'||(quest==='complete'&&(bq==='none'||bq==='ready')))){const b=Math.round(Math.sin(time*4));ctext(quest==='ready'||bq==='ready'?'?':'!',n.x+1,n.y-37+b,'#ffd45e','#2b1a22',2)}else if(window.First?.mark(n))ctext(First.mark(n),n.x+1,n.y-37+Math.round(Math.sin(time*4)),'#ffd45e','#2b1a22',2);else cursor(n.x,n.y-34,n.color);
    if(n===nearNpc()&&!dialog){const t='['+K('interact')+'] TALK',w=tw(t)+8;R(g,'#2b1a22',n.x-w/2-1,n.y-46,w+2,11);R(g,'#f6e3b4',n.x-w/2,n.y-45,w,9);ctext(t,n.x,n.y-43,'#5a3526',null)}}});
  window.Returns?.scene(list,seen);window.Home?.scene(list,seen);
  for(const d of drops)list.push({y:d.y,d:()=>{shadow(d.x,d.y+2,4,2);icon(d.type,Math.round(d.x),Math.round(d.y-d.z-3+Math.sin(time*5+d.x)))}});
  list.push({y:P.y,d:drawPlayer});
  if(seen(DOOR.x,DOOR.y))list.push({y:DOOR.y,d:()=>{shadow(DOOR.x,DOOR.y-1,26,4);arch(DOOR.x,DOOR.y,doorOpen(),'#c58bff')}});
  if(inVault())for(const[a,b]of PILLARS)list.push({y:b,d:()=>drawPillar(a,b)});
  for(const o of shots)list.push({y:o.y,d:()=>drawShot(o)});
  for(const b of boars)if(!b.dead&&seen(b.x,b.y))list.push({y:b.y,d:()=>window.Skills?Skills.body(b,drawBoar):drawBoar(b)});
  list.sort((a,b)=>a.y-b.y);list.forEach(o=>o.d());
  {const ready=Object.keys(CFG.bounties).some(bountyReady),x=BOARD_AT.x,y=BOARD_AT.y;
    if(ready)ctext('?',x+1,y-52+Math.round(Math.sin(time*4)),'#ffd45e','#2b1a22',2);
    if(!dialog&&nearBoard()){const t='['+K('interact')+'] BOUNTIES',w=tw(t)+8;R(g,'#2b1a22',x-w/2-1,y-52,w+2,11);R(g,'#f6e3b4',x-w/2,y-51,w,9);ctext(t,x,y-49,'#5a3526',null)}}
  if(!dialog&&nearStall()&&!nearBoard()){const t='['+K('interact')+'] SHOP',w=tw(t)+8,x=STALL_AT.x,y=STALL_AT.y-66;R(g,'#2b1a22',x-w/2-1,y-1,w+2,11);R(g,'#f6e3b4',x-w/2,y,w,9);ctext(t,x,y+2,'#5a3526',null)}
  if(!dialog&&!warp){const F='['+K('interact')+'] ';
    if(nearDoor())prompt_(doorOpen()?F+'ENTER':'SEALED',DOOR.x,DOOR.y+8);
    if(nearExit())prompt_(exitOpen()?F+'LEAVE':'SEALED',EXITD.x,EXITD.y-52);
    if(nearStairs())prompt_(floor1BossDefeated?F+'FLOOR 2':'SEALED',STAIRS.x,STAIRS.y+6)}
  if(lvfx>0){g.globalAlpha=Math.min(.45,lvfx*.5);R(g,'#ffe59a',P.x-9,P.y-90,19,90);R(g,'#fff',P.x-3,P.y-90,7,90);g.globalAlpha=1;
    for(let i=0;i<14;i++){const k=(time*1.3+i*.21)%1;R(g,i%2?'#ffd45e':'#fff',P.x+Math.sin(i*2.4)*14,P.y-k*50,1,3)}}
  for(const c of chimneys)if(seen(c.x,c.y))for(let i=0;i<4;i++){const k=(time*.25+i/4)%1;g.globalAlpha=.4*(1-k);disc(g,'#f4f0ea',c.x+Math.sin(k*4+i)*3+k*8,c.y-k*26,2+k*3|0,2+k*2|0)}
  g.globalAlpha=1;
  for(const p of parts){g.globalAlpha=clamp(1.4*(1-p.t/p.life),0,1);if(p.tri){for(let i=0;i<p.s;i++)R(g,p.c,p.x,p.y+i,i+1,1)}else R(g,p.c,p.x,p.y,p.s,p.s)}
  g.globalAlpha=1;
  for(const n of nums)ctext(n.s,n.x,n.y,n.c,'#2b1a22',n.big&&n.t<.12?2:1);
  /* the same 60 specks everywhere: they repeat every WW x WH */
  const rep=(v,c,n)=>c+((v-c)%n+n)%n;for(let i=0;i<60;i++){const x=rep(i*97+time*(9+i%5),cx,WW),y=rep(i*53+time*(6+i%3)+Math.sin(time+i)*8,cy,WH);if(seen(x,y,2))R(g,y<WALL_Y?(i%2?'#d9e88a':'#e0a64a'):(i%2?'#ffd9df':'#fff3d6'),x,y,2,1)}
  if(debug){
    g.strokeStyle='#ff00c8';g.lineWidth=1;for(const s of solids)g.strokeRect(Math.round(s.x)+.5,Math.round(s.y)+.5,s.w-1,s.h-1);
    for(const e of[P,...boars.filter(b=>!b.dead)]){g.strokeStyle=e.inv>0?'#00e5ff':'#ff0';g.strokeRect(Math.round(e.x-e.r)+.5,Math.round(e.y-e.r*.6)+.5,e.r*2,Math.round(e.r*1.2))}
    for(const b of boars)if(!b.dead)text(b.state,b.x-12,b.y+4,'#fff');
    text(P.state+(P.inv>0?' IFRAMES':''),P.x-14,P.y+4,'#fff')}
  window.Skills?.draw();window.First?.draw();window.Watch?.draw();window.Returns?.draw();window.Home?.draw();window.Guide?.draw();
  g.setTransform(1,0,0,1,0,0);
  if(wild>.01&&!inRoom()){g.globalAlpha=.1*wild;R(g,'#1d3a5c',0,0,VW,VH);g.globalAlpha=1}
  if(wild<.99){g.globalAlpha=.05*(1-wild);R(g,'#ffb14a',0,0,VW,VH);g.globalAlpha=1}
  drawHUD();
  if(!menu){drawBossBar();drawLordBar()}
  if(warp){g.globalAlpha=clamp(warp.t<.35?warp.t/.35:(.7-warp.t)/.35,0,1);R(g,'#0c0812',0,0,VW,VH);g.globalAlpha=1}
}
function panel(x,y,w,h){R(g,'#2b1a22',x+1,y,w-2,h);R(g,'#2b1a22',x,y+1,w,h-2);R(g,'#b98552',x+1,y+1,w-2,h-2);R(g,'#f6e3b4',x+3,y+3,w-6,h-6);R(g,'#fdf0cb',x+3,y+3,w-6,1)}
function slot(x,y,key,label,cd,max){
  panel(x,y,26,26);
  if(label==='atk'&&window.Classes?.own())Classes.weaponIcon(Equip.weaponId(),x+13,y+13);
  else if(label==='atk'){for(let i=0;i<11;i++)R(g,{edge:'#e0588a',fang:'#d9533f',ironleaf:'#5fae4a',starter:'#6c7686'}[window.Equip?Equip.weaponId():inv.fang?'fang':sword?'ironleaf':'starter'],x+8+i,y+17-i,3,2);R(g,'#b5503c',x+8,y+14,2,2);R(g,'#b5503c',x+10,y+16,4,2);R(g,'#b5503c',x+6,y+19,3,3)}
  if(label==='skill'){for(let i=0;i<12;i++)R(g,i>8?'#2f7fb8':'#5ab8d8',x+7+i,y+17-i,3,2);R(g,'#5ab8d8',x+6,y+10,5,1);R(g,'#5ab8d8',x+9,y+7,5,1);R(g,'#5ab8d8',x+15,y+20,5,1)}
  if(label==='dodge'){for(const o of[0,6])for(let i=0;i<5;i++){R(g,o?'#4f8038':'#9bbf6a',x+7+o+i,y+8+i,3,1);R(g,o?'#4f8038':'#9bbf6a',x+7+o+i,y+16-i,3,1)}}
  if(label==='sweep'){for(let a=-2.6;a<=.6;a+=.12){R(g,'#e89b35',x+13+Math.cos(a)*8,y+13+Math.sin(a)*8,3,3);R(g,'#ffd45e',x+13+Math.cos(a)*6,y+13+Math.sin(a)*6,2,2)}}
  if(label==='lock'){R(g,'#2b1a22',x+9,y+6,8,9);R(g,'#f6e3b4',x+11,y+8,4,7);R(g,'#2b1a22',x+7,y+12,12,9);R(g,'#c9a24a',x+8,y+13,10,7);R(g,'#2b1a22',x+12,y+15,2,3)}
  if(label==='potion'){icon('potion',x+12,y+13);const n=''+inv.potion;text(n,x+23-tw(n),y+17,'#fff')}
  if(cd>0){g.globalAlpha=.65;R(g,'#2b1a22',x+3,y+3,20,Math.ceil(20*cd/max));g.globalAlpha=1;ctext(cd.toFixed(1),x+13,y+11,'#fff')}
  ctext(key,x+13,y+28,'#fff8e7','#2b1a22');
}
function bar(x,y,w,h,v,c,hi){R(g,'#2b1a22',x-1,y-1,w+2,h+2);R(g,'#6b5040',x,y,w,h);R(g,c,x,y,Math.ceil(w*v),h);R(g,hi,x,y,Math.ceil(w*v),1)}
/* the small map shows 48 x 85 tiles around the player, so it is as easy to read as when the floor was that small */
const mapSpot=()=>P.x>2900?{x:668,y:816}:inRoom()?TOWERS[3]:P;       // indoors: the door you came in by
function miniMap(x,y){if(inKeep()&&window.Watch)return Watch.mini(x,y);const p=mapSpot(),s=2/3,w=48,h=85.5,a=Math.round(clamp((p.x-OUT.x0)/T-w/2,0,MCOLS-w)*2)/2,b=Math.round(clamp(p.y/T+EXTR-h/2,0,MROWS-h)*2)/2;
  g.save();g.beginPath();g.rect(x,y,32,57);g.clip();g.drawImage(MINI,a,b,w,h,x,y,32,57);mapDots(x-a*s,y-b*s,s,false);g.restore()}
function mapDots(ox,oy,s,big){ox-=OUT.x0/T*s;oy+=EXTR*s;const f=s/T,dot=(x,y,c,n)=>{R(g,'#2b1a22',ox+x*f-n,oy+y*f-n,n*2+1,n*2+1);R(g,c,ox+x*f-n+1,oy+y*f-n+1,n*2-1,n*2-1)};
  for(const n of NPCS)dot(n.x,n.y,n.color,big?2:1);
  if(big)for(const b of boars)if(b.lord||b.prop||b.keep||b.quiet&&b.dead)continue;else if(!b.dead)dot(b.x,b.y,b.boss?'#ff9b7a':b.spit?'#c58bff':'#ff5747',(big?2:1)+(b.boss?1:0));else if(big)ctext(Math.ceil(Math.max(0,b.rt))+'S',ox+b.hx*f,oy+b.hy*f-2,'#fff');
  if(!big||(time*3|0)%3)dot(mapSpot().x,mapSpot().y,'#fff',big?3:2)}
function button(x,y,w,h,label,fn,on){const over=mouse.x>=x&&mouse.x<x+w&&mouse.y>=y&&mouse.y<y+h;
  R(g,'#2b1a22',x,y,w,h);R(g,on?'#ffd45e':over?'#fff3d6':'#e3c48a',x+1,y+1,w-2,h-2);ctext(label,x+w/2,y+(h-5>>1),'#5a3526',null);buttons.push({x,y,w,h,fn})}
function frameMenu(title,w,h){g.globalAlpha=.6;R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;const x=(VW-w)/2|0,y=(VH-h)/2|0;panel(x,y,w,h);ctext(title,VW/2,y+8,'#2f7f86','#e3c48a',2);button(x+w-19,y+6,13,13,'X',()=>openMenu(menu));return[x,y]}
let sel='potion';
function drawMenu(){
  buttons=[];
  if(menu==='bounty'){const[x,y]=frameMenu('BOUNTY BOARD',300,160);
    Object.entries(CFG.bounties).forEach(([k,B],i)=>{const ry=y+28+i*38,n=bounty[k];R(g,'#e3c48a',x+10,ry,280,35);
      text(B.name,x+16,ry+4,'#2f7f86',null);text('DEFEAT '+B.need+' '+B.target,x+16,ry+14,'#5a3526',null);text('REWARD '+B.col+' MARKS, '+B.xp+' XP',x+16,ry+24,'#8a5a10',null);
      if(n===null)button(x+222,ry+10,62,15,'ACCEPT',()=>takeBounty(k));
      else if(bountyReady(k))button(x+222,ry+10,62,15,'CLAIM',()=>claimBounty(k),true);
      else{ctext(n+' / '+B.need,x+253,ry+6,'#b5503c',null);button(x+222,ry+17,62,13,'DROP',()=>dropBounty(k))}});
    ctext(note||'HUNTS CAN BE REPEATED AFTER CLAIMING',VW/2,y+147,'#b5503c',null)}
  if(menu==='shop'){const[x,y]=frameMenu("BRAM'S STALL",300,160);
    icon('coin',x+18,y+30);text(coins+' MARKS',x+28,y+28,'#5a3526',null);
    const row=(i,type,title,sub)=>{const ry=y+38+i*26;R(g,'#e3c48a',x+10,ry,280,25);R(g,'#d9bd85',x+12,ry+1,24,23);if(type==='sword')Classes.weaponIcon(Equip.weaponId(),x+24,ry+13);else icon(type,x+24,ry+13);text(title,x+42,ry+4,'#2f7f86',null);text(sub,x+42,ry+15,'#5a3526',null);return ry+5};
    let ry=row(0,'hide','BOAR HIDE  X'+inv.hide,'SELLS FOR '+PRICE.hide+' MARKS EACH');button(x+190,ry,42,14,'SELL 1',()=>sell(1));button(x+236,ry,48,14,'SELL ALL',()=>sell(inv.hide));
    ry=row(1,'potion','HEALTH POTION  X'+inv.potion,'RESTORES 40 HP');button(x+214,ry,70,14,'BUY '+PRICE.potion,()=>buy('potion'));
    ry=row(2,'sword','WEAPONS','SWORDS, BOWS, STAVES AND MACES');button(x+228,ry,56,14,'VIEW',()=>openMenu('weapons'));
    ry=row(3,'vest','BOARHIDE ARMOR','CAP, VEST, GLOVES, LEGGINGS, BOOTS');button(x+228,ry,56,14,'VIEW',()=>openMenu('armory'));
    ctext(note||K('interact')+' OR ESC TO LEAVE',VW/2,y+147,'#b5503c',null)}
  if(menu==='pause'){const[x,y]=frameMenu('PAUSED',180,56);ctext('PRESS '+K('pause')+' OR ESC TO RESUME',VW/2,y+34,'#5a3526',null)}
  if(menu==='inventory'){const[x,y]=frameMenu('INVENTORY',250,150);
    icon('coin',x+18,y+32);text(coins+' MARKS',x+28,y+30,'#5a3526',null);
    for(let i=0;i<12;i++){const sx=x+14+(i%6)*38,sy=y+42+(i/6|0)*34,type=['potion','hide','fang','tusk','vest','sigil'][i],n=type?inv[type]||0:0;
      R(g,'#2b1a22',sx,sy,32,30);R(g,type&&n&&sel===type?'#ffd45e':'#d9bd85',sx+1,sy+1,30,28);
      if(n){icon(type,sx+16,sy+14);text(''+n,sx+29-tw(''+n),sy+22,'#fff');buttons.push({x:sx,y:sy,w:32,h:30,fn:()=>{sel=type;if(type==='vest'){armor=armor?null:'vest';note=armor?'VEST EQUIPPED':'VEST REMOVED';save()}else if(type==='potion')note=drink()?'YOU DRANK A POTION':P.hp>=P.max?'HP IS ALREADY FULL':''}})}}
    const it=inv[sel]?ITEMS[sel]:null;ctext(it?it.name:coins||inv.hide||inv.potion?'SELECT AN ITEM':'YOUR BAG IS EMPTY. HUNT SOME BOARS.',VW/2,y+116,'#b5503c',null);if(it)ctext(it.desc,VW/2,y+125,'#5a3526',null);
    ctext(note||'HP '+P.hp+'/'+P.max,VW/2,y+137,'#2f7f86',null);text('ARMOR: '+(armor?'BOARHIDE VEST':'NONE')+'   DEF '+defense(),x+80,y+30,'#8c3a30',null);
    if(armor){const vi=4,sx=x+14+(vi%6)*38,sy=y+42;text('E',sx+4,sy+4,'#2f7f86',null)}}
  if(menu==='skills'){const[x,y]=frameMenu('SKILLS',290,160),atk=Math.round((atkMul()-1)*100),m=v=>Math.round(v*atkMul());
    text('LEVEL '+P.lv+'   MAX HP '+P.max+'   ATTACK +'+atk+'%',x+12,y+28,'#b5503c',null);
    [['SWORD COMBO  ['+K('attack')+']',`3 HITS: ${m(10)} / ${m(11)} / ${m(18)} DAMAGE.`],['DODGE ROLL  ['+K('dodge')+']',`INVINCIBLE FOR ${CFG.dodge.iframes}S. ${CFG.dodge.cooldown}S COOLDOWN.`],
     ['COMET LUNGE  ['+K('skill')+']',`${m(CFG.skill.dmg)} DAMAGE PIERCING DASH. ${CFG.skill.cooldown}S COOLDOWN.`],['SPRINT  [HOLD '+K('sprint')+']','RUN FASTER WHILE STAMINA LASTS.'],[(P.lv>=CFG.sweep.level?'HARVEST CRESCENT  ['+K('skill2')+']':'HARVEST CRESCENT - LOCKED'),P.lv>=CFG.sweep.level?`${m(CFG.sweep.dmg)} DAMAGE WIDE SWEEP. ${CFG.sweep.cooldown}S COOLDOWN.`:'UNLOCKS AT LEVEL '+CFG.sweep.level+'.']]
      .forEach(([a,b],i)=>{const ry=y+40+i*23,lock=i===4&&P.lv<CFG.sweep.level;R(g,lock?'#cbb48a':'#e3c48a',x+10,ry,270,20);text(a,x+15,ry+3,lock?'#8a7661':'#2f7f86',null);text(b,x+15,ry+12,'#5a3526',null)})}
  if(menu==='map'){g.globalAlpha=.75;R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;
    const s=Math.min(4,(VH-24)/MROWS),w=Math.round(MCOLS*s),h=Math.round(MROWS*s),x=(VW-w)/2|0,y=(VH-h)/2+5|0;
    panel(x-4,y-4,w+8,h+8);g.drawImage(BIGMAP,x,y,w,h);mapDots(x,y,s,true);
    ctext(WILD_NAME,VW/2,y+h*.36,'#fff');ctext(TOWN_NAME,VW/2,y+h*.96,'#fff');ctext('WORLD MAP',VW/2,3,'#ffd45e','#2b1a22');
    [['#fff','YOU'],['#ff5747','BOAR'],['#6fd6e8','WARDEN'],['#ffd45e','SMITH'],['#f2a7b8','BAKER']].forEach(([c,l],i)=>{R(g,c,x+w+12,y+10+i*11,5,5);text(l,x+w+21,y+10+i*11)});
    button(x+w+12,y+h-16,50,13,'CLOSE',()=>openMenu('map'))}
  if(menu==='settings'){const[x,y]=frameMenu('SETTINGS',368,216);window.Camera?.slider(x+10,y+199,186);window.Camera?.sound(x+206,y+199,152);
    ACTIONS.forEach(([a,label],i)=>{const col=i<10?0:1,row=i%10,rx=x+10+col*178,ry=y+25+row*14;
      text(label,rx,ry+4,'#5a3526',null);button(rx+96,ry,70,13,capture===a?'PRESS...':K(a),()=>{capture=a;note='PRESS A KEY OR MOUSE BUTTON. ESC CANCELS.'},capture===a)});
    ctext(note||'CLICK A BINDING TO CHANGE IT',VW/2,y+168,'#2f7f86',null);
    button(x+10,y+178,80,15,'DEFAULT KEYS',()=>{bind={...DEFAULTS};note='KEYS RESTORED';save()});
    button(x+96,y+178,66,15,muted?'SOUND: OFF':'SOUND: ON',()=>{muted=!muted;save()});
    button(x+168,y+178,96,15,confirmWipe?'CLICK TO CONFIRM':'RESET SAVE',()=>{if(confirmWipe){wipe();note='SAVE RESET. KEYBINDS KEPT.';confirmWipe=false}else{confirmWipe=true;note='CLEARS LEVEL, MARKS, ITEMS AND QUESTS'}},confirmWipe);
    button(x+290,y+178,68,15,'RESUME',()=>openMenu('settings'))}
}
function drawHUD(){
  hudStats();
  const rows=[];
  if(bq==='active'||bq==='ready'||hShow>0)rows.push(bq==='ready'?['SEE MARIBEL','',true,'f1:hunt']:['GRIMTUSK',bq==='complete'?'DONE':'0/1',bq==='complete','f1:hunt']);
  else if(quest==='active'||quest==='ready'||qShow>0)rows.push(quest==='ready'?['SEE MARIBEL','',true,'f1:cull']:['BOAR CULL',qn+'/'+CFG.quest.need,quest==='complete','f1:cull']);
  for(const k in CFG.bounties)if(bounty[k]!==null){const B=CFG.bounties[k],r=bountyReady(k);rows.push([B.short,r?'CLAIM':bounty[k]+'/'+B.need,r,'f1:b_'+k])}
  if(!window.floor2?.state.on)rows.push(...window.First?.rows()||[]);
  hudTracker(rows);
  const zn=zone==='town'?TOWN_NAME:zone==='vault'?'Cinder Vault':zone==='keep'?'The Underwatch':WILD_NAME,zs=zone==='town'?'SAFE ZONE':zone==='vault'?'FLOOR BOSS':'DANGER';
  if(!window.floor2?.state.on)hudMap(zn,zone==='town'?'#a5e27a':'#ff8a7a',miniMap);
  if(!dialog)window.Skills?.hotbar();
  if(zoneT>0&&started&&!menu&&!banner){g.globalAlpha=clamp(Math.min(zoneT,2.5-zoneT)*3,0,1);ctext(zn,VW/2,62,'#fff8e7','#2b1a22',2);ctext(zs,VW/2,76,zone==='town'?'#a5e27a':'#ff8a7a');g.globalAlpha=1}
  if(banner){const y=banner.small?54:64;g.globalAlpha=clamp((1.3-banner.t)*3,0,1);ctext(banner.s,VW/2,y,banner.col||(banner.small?'#a8e6ff':'#ffd45e'),'#2b1a22',banner.small?2:3);if(!banner.small&&banner.s==='LEVEL UP'){ctext('MAX HP +10   ATTACK +8%',VW/2,y+20);if(banner.unlock)ctext('NEW SKILL: HARVEST CRESCENT ['+K('skill2')+']',VW/2,y+30,'#ffd45e')}g.globalAlpha=1}
  if(dialog){
    const w=Math.min(VW-16,320),x=(VW-w)/2|0,y=VH-60,name=dialog.npc.name;panel(x,y,w,54);
    R(g,'#2b1a22',x+7,y+9,38,38);R(g,'#d9bd85',x+8,y+10,36,36);const face_=dialog.npc.sprite.down[0];g.drawImage(face_,0,0,face_.width,17,x+10,y+12,face_.width*2,34);
    R(g,'#2b1a22',x+8,y-6,tw(name)+10,12);R(g,'#b5503c',x+9,y-5,tw(name)+8,10);text(name,x+13,y-3,'#fff8e7',null);
    const words=dialog.lines[dialog.i].split(' ');let line='',ly=y+12,left=dialog.n|0;
    const flush=()=>{text(line.slice(0,Math.max(0,left)),x+52,ly,'#5a3526',null);left-=line.length+1;ly+=9;line=''};
    for(const wd of words){const nxt=line?line+' '+wd:wd;if(tw(nxt)>w-62){flush();line=wd}else line=nxt}flush();
    choiceBtns=[];
    if(choosing()&&dialog.n>=dialog.lines[dialog.i].length)dialog.choices.forEach((c,i)=>{const bw=58,bx=x+w-132+i*64,by=y+38,over=mouse.x>=bx&&mouse.x<bx+bw&&mouse.y>=by&&mouse.y<by+12;if(over)dialog.sel=i;
      R(g,'#2b1a22',bx,by,bw,12);R(g,dialog.sel===i?'#ffd45e':'#e3c48a',bx+1,by+1,bw-2,10);ctext(c,bx+bw/2,by+4,'#5a3526',null);choiceBtns.push({x:bx,y:by,w:bw,h:12})});
    if(!choosing()&&(time*3|0)%2){const t='['+K('interact')+']';text(t,x+w-tw(t)-8,y+43,'#b5503c',null)}
  }
  if(P.dead&&!window.Together?.down){g.globalAlpha=.55;R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;ctext('YOUR AVATAR SHATTERED',VW/2,VH/2-12,'#ff8a7a','#000',2);ctext('PRESS '+K('reset')+' TO '+(window.Together?.deep?'WAKE UP':'RETURN TO TOWN'),VW/2,VH/2+8,'#fff8e7');ctext('YOU KEEP YOUR LEVEL AND ITEMS',VW/2,VH/2+18,'#a5e27a')}
  if(!started){
    g.globalAlpha=.6;R(g,'#140c14',0,0,VW,VH);g.globalAlpha=1;
    const w=200,h=60,x=(VW-w)/2|0,y=(VH-h)/2|0;panel(x,y,w,h);
    ctext('AETHERHOLD',VW/2,y+11,'#2f7f86','#e3c48a',3);
    if(window.Together?.asking)ctext('HOW DO YOU WANT TO PLAY?',VW/2,y+h-18,'#2f7f86',null);
    else if((time*2|0)%2)ctext('CLICK TO ENTER',VW/2,y+h-18,'#2f7f86',null);
  }
  if(menu)drawMenu();
}
P=newPlayer();setProgress(SAVE);spawnWorld();snapCam();
/* ================= loop (fixed 60Hz step) ================= */
let last=performance.now(),acc=0;const STEP=1/60;
let lastSave=0;
function frame(now){
  requestAnimationFrame(frame);                                            // first, so that one error can never stop the game for good
  if(started&&now-lastSave>1000){lastSave=now;save()}
  acc+=Math.min(.1,(now-last)/1000);last=now;
  while(acc>=STEP){acc-=STEP;if(started&&!menu)update(STEP);else time+=STEP}
  render();
}
function boot(d){if(d&&d.P){Object.assign(P,d.P);spawnWorld();snapCam()}requestAnimationFrame(frame)}
addEventListener('pagehide',save);addEventListener('beforeunload',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
window.claude?.hot?.snapshot?.(()=>({P:{x:P.x,y:P.y,hp:P.hp||P.max}}));
if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data??{});
