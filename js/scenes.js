"use strict";
/* scenes.js: short cutscenes made with the game's own world and characters. Load AFTER guide.js and BEFORE camera.js.
   Scenes.play([step, ...], end). A step is one of:
     {pan:[x,y], t:seconds}   {wait:seconds}   {say:[npc,'TEXT']}   {run:fn}
   The world is frozen while a scene plays. Interact or attack moves the talk on; ESC skips to the end.
   Skipping still calls every run step. Save progress BEFORE playing a scene, never inside it. */
window.Scenes=(function(){
let steps=null,i=0,t=0,typed=0,from=null,end=null,bars=0;
/* while a scene plays, `dialog` holds this stand-in, so prompts, hotbar, guide, hints and door keys all stay quiet */
const STAND_IN={scene:true,npc:null,lines:[''],i:0,n:0};
const cur=()=>steps&&steps[i];
function begin_(){t=0;typed=0;from=[cam.x,cam.y];const s=cur();if(s&&s.run){s.run();next()}}
function next(){i++;if(i>=steps.length)return finish();begin_()}
function finish(){const f=end;steps=end=null;if(dialog===STAND_IN)dialog=null;P.inv=Math.max(P.inv,1);if(f)f()}
function skip(){if(!steps)return;const rest=steps.slice(i+1);i=steps.length;for(const s of rest)if(s.run)s.run();finish()}
function play(list,done){
  if(steps||!list.length)return false;
  steps=list;end=done||null;i=0;dialog=STAND_IN;P.state='idle';P.buffer=0;P.kx=P.ky=0;begin_();return true}
function aimCam(x,y){let cx=x-VW/2,cy=y-VH/2;const f=window.floor2;
  if(f?.state.on&&x>-4500){cx=clamp(cx,f.size.left,f.size.left+f.size.w-VW);cy=clamp(cy,0,f.size.h-VH)}return[cx,cy]}
function advance(){const s=cur();if(!s||!s.say)return;if(typed<s.say[1].length)typed=s.say[1].length;else{sfx.talk();next()}}

const base={update,press,drawHUD,openMenu};
update=function(dt){
  if(!steps){bars=Math.max(0,bars-dt*4);return base.update(dt)}
  time+=dt;shake*=Math.exp(-12*dt);bars=Math.min(1,bars+dt*4);updateFx(dt);t+=dt;
  const s=cur();
  if(s.pan){const d=s.t||1,k=clamp(t/d,0,1),e=k*k*(3-2*k),[x,y]=aimCam(...s.pan);cam.x=from[0]+(x-from[0])*e;cam.y=from[1]+(y-from[1])*e;if(t>=d)next()}
  else if(s.say){const was=typed|0;typed=Math.min(s.say[1].length,typed+dt*45);if((typed|0)!==was&&was%3===0)sfx.talk()}
  else if(t>=(s.wait||0))next()};
press=function(code){
  if(!steps)return base.press(code);
  if(code===bind.interact||code===bind.attack||code==='Enter'||code==='Space')advance()};
openMenu=function(m){if(steps){skip();return}base.openMenu(m)};          // ESC asks for the settings menu: skip instead

drawHUD=function(){
  if(!steps&&!bars)return base.drawHUD();
  if(!steps)base.drawHUD();
  const h=Math.round(20*bars);R(g,'#0c0812',0,0,VW,h);R(g,'#0c0812',0,VH-h,VW,h);
  if(!steps)return;
  text('ESC  SKIP',VW-tw('ESC  SKIP')-6,VH-13,'#8a7661',null);
  const s=cur();if(!s||!s.say)return;
  const[n,line]=s.say,w=Math.min(VW-16,320),x=(VW-w)/2|0,y=VH-80;panel(x,y,w,54);let tx=x+12;
  if(n){R(g,'#2b1a22',x+7,y+9,38,38);R(g,'#d9bd85',x+8,y+10,36,36);const im=n.sprite.down[0];g.drawImage(im,0,0,im.width,17,x+10,y+12,im.width*2,34);
    R(g,'#2b1a22',x+8,y-6,tw(n.name)+10,12);R(g,'#b5503c',x+9,y-5,tw(n.name)+8,10);text(n.name,x+13,y-3,'#fff8e7',null);tx=x+52}
  let l='',ly=y+12,left=typed|0;const flush=()=>{text(l.slice(0,Math.max(0,left)),tx,ly,'#5a3526',null);left-=l.length+1;ly+=9;l=''};
  for(const word of line.split(' ')){const nx=l?l+' '+word:word;if(tw(nx)>x+w-10-tx){flush();l=word}else l=nx}flush();
  if((time*3|0)%2)text('['+K('interact')+']',x+w-tw('['+K('interact')+']')-8,y+43,'#b5503c',null)};

return{play,skip,get active(){return!!steps}};
})();
