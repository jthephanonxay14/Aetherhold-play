"use strict";
/* camera.js: adjustable zoom. Load AFTER floor2.js and BEFORE equipment.js / save.js.
   The canvas backing store is UI size x SCALE. The world is drawn at k device pixels per world pixel, the HUD at SCALE,
   so art stays crisp and HUD size never changes. While the world updates or draws, VW/VH/mouse are in world units. */
window.Camera=(function(){
const KEY='aetherhold-zoom';
let UW=VW,UH=VH,pref=1,k=SCALE,layer=SCALE,depth=0,wheel=0,sliderBox=null,soundBox=null,dragging='',last=performance.now(),shown=0;
try{const v=+localStorage.getItem(KEY);if(v>=.5&&v<=2.5)pref=v}catch(e){}

/* every setTransform in the game is in logical pixels; scale it by the current layer */
const raw=g.setTransform.bind(g);
g.setTransform=(a,b,c,d,e,f)=>raw(a*layer,b*layer,c*layer,d*layer,e*layer,f*layer);
const apply=l=>{layer=l;g.setTransform(1,0,0,1,0,0)};

const kMin=()=>Math.max(1,Math.ceil(SCALE*.6)),kMax=()=>Math.max(kMin()+1,Math.round(SCALE*2));
const target=()=>clamp(Math.round(SCALE*pref),kMin(),kMax());
function size(){UW=VW;UH=VH;cv.width=UW*SCALE;cv.height=UH*SCALE;g.imageSmoothingEnabled=false;k=target();apply(SCALE)}
size();addEventListener('resize',size);          // runs after state.js's own resize()

const zoom=()=>k/SCALE;
/* run fn with view size and mouse expressed in world pixels */
function world(fn){
  if(depth)return fn();
  const z=zoom(),mx=mouse.x,my=mouse.y;depth++;VW=Math.ceil(UW/z);VH=Math.ceil(UH/z);mouse.x=mx/z;mouse.y=my/z;
  try{return fn()}finally{depth--;VW=UW;VH=UH;mouse.x=mx;mouse.y=my}}
const toScreen=(x,y)=>[Math.round((x-Math.round(cam.x))*zoom()),Math.round((y-Math.round(cam.y))*zoom())];

function set(z,quiet){
  pref=clamp(z,kMin()/SCALE,kMax()/SCALE);try{localStorage.setItem(KEY,String(+pref.toFixed(3)))}catch(e){}
  if(!quiet)shown=performance.now()+1100}
const step=d=>set((target()+d)/SCALE);
function animate(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;const t=target();
  k+=(t-k)*(1-Math.exp(-14*dt));if(Math.abs(t-k)<.02)k=t}

/* ---------- hooks ---------- */
const base={update,render,drawHUD,press,snapCam};
update=function(dt){world(()=>base.update(dt))};
press=function(code){
  const bound=Object.values(bind).includes(code);
  if(!bound&&(code==='BracketRight'||code==='Equal'||code==='NumpadAdd')){step(1);return}
  if(!bound&&(code==='BracketLeft'||code==='Minus'||code==='NumpadSubtract')){step(-1);return}
  world(()=>base.press(code))};
snapCam=function(){world(base.snapCam)};
render=function(){animate();apply(k);try{world(()=>{base.render();if(layer!==SCALE)apply(SCALE)})}finally{apply(SCALE)}};
drawHUD=function(){
  if(!depth){base.drawHUD();return}
  const z=zoom(),mx=mouse.x,my=mouse.y;VW=UW;VH=UH;mouse.x=mx*z;mouse.y=my*z;apply(SCALE);   // HUD and menus work in screen units
  base.drawHUD();
  if(performance.now()<shown){const s='ZOOM '+Math.round(zoom()*100)+'%',bw=tw(s)+12,x=(VW-bw)/2|0;panel(x,32,bw,14);ctext(s,VW/2,37,'#2f7f86',null)}
  mouse.x=mx;mouse.y=my};   // VW/VH stay in screen units: boss bars and fades are drawn after the HUD

addEventListener('wheel',e=>{
  if(e.ctrlKey)return;e.preventDefault();
  if(menu){window.Equip?.wheel(e.deltaY);window.Skills?.wheel(e.deltaY);return}             // menus keep the wheel for themselves
  if(!started)return;
  wheel+=e.deltaY*(e.deltaMode===1?30:1);
  if(Math.abs(wheel)>=40){step(wheel<0?1:-1);wheel=0}},{passive:false});

/* ---------- slider + presets, drawn inside menus ---------- */
const PRESETS=[['WIDE',.67],['NORMAL',1],['CLOSE',1.5]];
function slider(x,y,w){
  const lo=kMin(),hi=kMax(),t=target(),bx=x+34,bw=w-118;
  text('ZOOM',x,y+3,'#5a3526',null);
  R(g,'#2b1a22',bx,y+3,bw,6);R(g,'#c9a26a',bx+1,y+4,bw-2,4);
  for(let i=lo;i<=hi;i++)R(g,'#2b1a22',bx+2+(i-lo)/(hi-lo)*(bw-5),y+9,1,2);
  const hx=bx+2+(t-lo)/(hi-lo)*(bw-5);R(g,'#2b1a22',hx-3,y,7,12);R(g,'#ffd45e',hx-2,y+1,5,10);
  text(Math.round(t/SCALE*100)+'%',bx+bw+5,y+3,'#2f7f86',null);
  sliderBox={x:bx-3,y:y-2,w:bw+6,h:16,bx,bw,seen:performance.now()};
  const i=PRESETS.findIndex(p=>clamp(Math.round(SCALE*p[1]),lo,hi)===t),next=PRESETS[(i+1)%3];
  button(x+w-50,y-1,50,13,i<0?'CUSTOM':PRESETS[i][0],()=>set(next[1],true))}
/* how loud. Moving it also turns the sound on again */
function sound(x,y,w){
  const bx=x+42,bw=w-72,v=muted?0:volume;text('VOLUME',x,y+3,'#5a3526',null);
  R(g,'#2b1a22',bx,y+3,bw,6);R(g,'#c9a26a',bx+1,y+4,bw-2,4);R(g,'#4f8038',bx+1,y+4,Math.round(v*(bw-5)),4);
  const hx=bx+2+v*(bw-5);R(g,'#2b1a22',hx-3,y,7,12);R(g,'#ffd45e',hx-2,y+1,5,10);
  text(muted||!volume?'OFF':Math.round(volume*100)+'%',bx+bw+5,y+3,'#2f7f86',null);
  soundBox={x:bx-3,y:y-2,w:bw+6,h:16,bx,bw,seen:performance.now()}}
function setVolume(v){v=clamp(Math.round(v*20)/20,0,1);if(v===volume&&!muted)return;volume=v;muted=false;beep(620,.08,'triangle',.06,120)}
const fromX=x=>set(Math.round(kMin()+clamp((x-sliderBox.bx-2)/(sliderBox.bw-5),0,1)*(kMax()-kMin()))/SCALE,true);

const over=b=>menu&&b&&performance.now()-b.seen<100&&mouse.x>=b.x&&mouse.x<b.x+b.w&&mouse.y>=b.y&&mouse.y<b.y+b.h;
const drag=()=>dragging==='zoom'?fromX(mouse.x):setVolume((mouse.x-soundBox.bx-2)/(soundBox.bw-5));
cv.addEventListener('mousedown',e=>{if(e.button!==0)return;dragging=over(sliderBox)?'zoom':over(soundBox)?'sound':'';if(dragging)drag()});
cv.addEventListener('pointermove',()=>{if(dragging&&menu)drag()});
addEventListener('mouseup',()=>{if(dragging==='sound')save();dragging=''});

return{sound,setVolume,zoom,set:z=>set(z,true),step,slider,toScreen,get pref(){return pref},get levels(){return[kMin(),kMax(),SCALE,target()]},ui:()=>[UW,UH]};
})();
