"use strict";
/* hud.js: compact in-game HUD. Load BEFORE game.js. Only declares functions; game.js and floor2.js call them each frame.
   Layout numbers are in UI pixels, so everything stays crisp at any window size and camera zoom. */
const HUD_W=100;
function chip(x,y,w,h){g.globalAlpha=.92;R(g,'#2b1a22',x+1,y,w-2,h);R(g,'#2b1a22',x,y+1,w,h-2);R(g,'#f6e3b4',x+1,y+1,w-2,h-2);g.globalAlpha=1;R(g,'#b98552',x+1,y+h-2,w-2,1)}
/* the corners and the boss bar are drawn like the hotbar: smaller than the menus, in whole device pixels. x, y in UI pixels is the origin */
const hudScale=()=>Math.min(SCALE,Math.max(1,SCALE<3?SCALE:Math.round(SCALE*.55)))/SCALE;
function tiny(x,y,fn){const f=hudScale();g.save();g.translate(x,y);g.scale(f,f);fn();g.restore();return f}
/* hudY: where the quest list starts (below the party). hudLow: where the small map ends. hudLeft, hudRight: width and height of what fills the two corners, in UI pixels */
let hudY=37,hudLow=50,hudLeft=[60,40],hudRight=[40,50];
function hudStats(){const f=tiny(3,3,()=>{g.translate(-4,-4);stats_();hudParty(window.Together?.members?.()||[])});hudLeft=[3+HUD_W*f,3+hudY*f]}
/* your party: name, health, and what is wrong. Nothing at all when you play alone */
function hudParty(l){hudY=37;if(!l.length)return;const h=l.length*12+3;g.globalAlpha=.85;R(g,'#2b1a22',5,37,HUD_W-2,h);R(g,'#2b1a22',4,38,HUD_W,h-2);g.globalAlpha=1;hudY+=h+3;
  l.forEach((m,i)=>{const y=40+i*12,k=m.away?0:clamp(m.hp/m.max,0,1),bad=m.down||m.dead,s=m.away?'...':m.down?'HELP! '+m.down:m.dead?'FELL':''+m.hp;
    text(m.name,8,y,m.away?'#8a7e88':m.col,null);text(s,HUD_W-tw(s),y,bad&&(time*4|0)%2?'#ff5747':bad?'#ffb0a0':'#fff8e7',null);
    bar(8,y+7,HUD_W-8,2,k,k>.5?'#6cbf4a':k>.25?'#e8b13a':'#dc4b3e',k>.5?'#a5e27a':k>.25?'#ffd97a':'#ff8a7a')})}
function stats_(){
  chip(4,4,HUD_W,30);
  const lv='LV '+P.lv,c=''+coins,xp=P.xp+'/'+xpNeed(P.lv),cx=4+HUD_W-11-tw(c);   // a small coin stands for MARKS: the word does not fit
  text(lv,8,7,'#b5503c',null);text(c,cx,7,'#8a5a10',null);R(g,'#8a5a10',HUD_W-5,7,5,5);R(g,'#f0b541',HUD_W-4,8,3,3);text(xp,Math.round((8+tw(lv)+cx-tw(xp))/2),7,'#2f7f86',null);
  const k=P.hp/P.max,w=HUD_W-8;
  bar(8,15,w,7,k,k>.5?'#6cbf4a':k>.25?'#e8b13a':'#dc4b3e',k>.5?'#a5e27a':k>.25?'#ffd97a':'#ff8a7a');ctext(P.hp+'/'+P.max,4+HUD_W/2,16,'#fff');
  bar(8,24,w,2,P.sta/100,P.tired?'#b08a50':'#e8c13a','#fff0a0');
  bar(8,29,w,1,P.xp/(xpNeed(P.lv)),'#4aa9d8','#9fe0ff')}
/* rows: [label, value, done, id, pinned] ... one line each; overflow collapses into "+N MORE" */
function hudTracker(rows,max=4){if(rows.length)hudLeft[1]+=tiny(3,3,()=>{g.translate(-4,hudY-41);tracker_(rows,max)})*(5+Math.min(rows.length,max+1)*8)}
function tracker_(rows,max){
  const more=rows.length-max,shown=more>0?rows.slice(0,max):rows;
  chip(4,37,HUD_W,5+shown.length*8+(more>0?8:0));
  shown.forEach(([l,v,done,,pinned],i)=>{const y=40+i*8,col=done?'#4f8038':'#5a3526';text(l,8,y,col,null);if(v)text(v,HUD_W-tw(v),y,col,null);if(pinned){R(g,'#b5503c',4,y,2,5);R(g,'#b5503c',6,y+1,1,3);R(g,'#b5503c',7,y+2,1,1)}});
  if(more>0)text('+'+more+' MORE',8,40+shown.length*8,'#8a7661',null)}
/* small square map + one-line area name. whole(x,y,w,h) paints the map of the place you are in; chart.js decides which part shows */
function hudMap(name,col,whole){
  const n=Math.min(60,Math.round(34/hudScale())),f=tiny(VW-3,3,()=>{chip(-n-4,0,n+4,n+4);window.Chart?.draw(-n-2,2,n,whole);text(name,-tw(name)-1,n+7,col,'#2b1a22')});hudLow=3+Math.ceil((n+13)*f);hudRight=[3+(n+4)*f,hudLow+12]}
/* the hotbar is drawn at a little over half the UI size, in whole device pixels so it never blurs. Origin: bottom centre. Returns its scale */
function hudHotbar(draw){
  return tiny(Math.round(VW/2),VH-3,draw)}
/* slim boss bar shared by all floors. low: where it ends. mark(k): a line across the bar */
function hudBoss(name,frac,col,hi,titleCol){
  const w=Math.min(170,VW-220),x=-Math.round(w/2),c=Math.round(VW/2),f=tiny(c,3,()=>{chip(x-4,0,w+8,17);ctext(name,0,3,titleCol,null);bar(x,11,w,3,frac,col,hi)});
  return{low:3+Math.ceil(19*f),mark(k){tiny(c,3,()=>R(g,'#2b1a22',x+w*k,10,1,5))}}}
