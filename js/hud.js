"use strict";
/* hud.js: compact in-game HUD. Load BEFORE game.js. Only declares functions; game.js and floor2.js call them each frame.
   Layout numbers are in UI pixels, so everything stays crisp at any window size and camera zoom. */
const HUD_W=100;
function chip(x,y,w,h){g.globalAlpha=.92;R(g,'#2b1a22',x+1,y,w-2,h);R(g,'#2b1a22',x,y+1,w,h-2);R(g,'#f6e3b4',x+1,y+1,w-2,h-2);g.globalAlpha=1;R(g,'#b98552',x+1,y+h-2,w-2,1)}
function hudStats(){
  chip(4,4,HUD_W,30);
  const lv='LV '+P.lv,c=''+coins,xp=P.xp+'/'+xpNeed(P.lv),cx=4+HUD_W-11-tw(c);   // a small coin stands for MARKS: the word does not fit
  text(lv,8,7,'#b5503c',null);text(c,cx,7,'#8a5a10',null);R(g,'#8a5a10',HUD_W-5,7,5,5);R(g,'#f0b541',HUD_W-4,8,3,3);text(xp,Math.round((8+tw(lv)+cx-tw(xp))/2),7,'#2f7f86',null);
  const k=P.hp/P.max,w=HUD_W-8;
  bar(8,15,w,7,k,k>.5?'#6cbf4a':k>.25?'#e8b13a':'#dc4b3e',k>.5?'#a5e27a':k>.25?'#ffd97a':'#ff8a7a');ctext(P.hp+'/'+P.max,4+HUD_W/2,16,'#fff');
  bar(8,24,w,2,P.sta/100,P.tired?'#b08a50':'#e8c13a','#fff0a0');
  bar(8,29,w,1,P.xp/(xpNeed(P.lv)),'#4aa9d8','#9fe0ff')}
/* rows: [label, value, done] ... one line each; overflow collapses into "+N MORE" */
function hudTracker(rows,max=4){
  if(!rows.length)return;
  const more=rows.length-max,shown=more>0?rows.slice(0,max):rows;
  chip(4,37,HUD_W,5+shown.length*8+(more>0?8:0));
  shown.forEach(([l,v,done],i)=>{const y=40+i*8,col=done?'#4f8038':'#5a3526';text(l,8,y,col,null);if(v)text(v,HUD_W-tw(v),y,col,null)});
  if(more>0)text('+'+more+' MORE',8,40+shown.length*8,'#8a7661',null)}
/* minimap frame + one-line area name; draw(x,y,w,h) paints the map */
function hudMap(name,col,draw){
  const w=32,h=57,x=VW-w-6;chip(x-2,4,w+4,h+4);draw(x,6,w,h);
  text(name,VW-tw(name)-4,h+11,col,'#2b1a22')}
/* the hotbar is drawn at a little over half the UI size, in whole device pixels so it never blurs. Origin: bottom centre. Returns its scale */
function hudHotbar(draw){
  const f=Math.min(SCALE,Math.max(1,SCALE<3?SCALE:Math.round(SCALE*.55)))/SCALE;
  g.save();g.translate(Math.round(VW/2),VH-3);g.scale(f,f);draw();g.restore();return f}
/* slim boss bar shared by both floors */
function hudBoss(name,frac,col,hi,titleCol){
  const w=Math.min(170,VW-220),x=Math.round(VW/2-w/2);
  chip(x-4,4,w+8,17);ctext(name,VW/2,7,titleCol,null);bar(x,15,w,3,frac,col,hi);return{x,w}}
