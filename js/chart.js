"use strict";
/* chart.js: the small square map, and which places of Floors 1 and 2 you have seen. Load AFTER floor5.js.
   Floors 3 to 5 keep their own list of seen places (their `chart`). The small map always shows everything you have found
   on the floor you are on: it moves out as you find more. Dungeons and houses draw their own map into the same square.
   A place counts as seen within SIGHT tiles. One bit per square of N x N tiles. */
window.Chart=(function(){
const N=5,SIGHT=12,LEAST=44,DARK='#16211f',f2=window.floor2;
const F={1:{x0:OUT.x0,y0:-EXT,W:MCOLS,H:MROWS},2:{x0:f2.size.left,y0:0,W:f2.size.w/T,H:f2.size.h/T,n:7}};      // n: tiles per square, where it is not N
for(const k in F){const f=F[k];f.n=f.n||N;f.nx=Math.ceil(f.W/f.n);f.ny=Math.ceil(f.H/f.n);[f.im,f.c]=mk(f.nx,f.ny)}
let wait=0,small=false,view=null;
const blank=f=>f.rows=Array(f.ny).fill(0),bit=(f,i,j)=>i>=0&&j>=0&&i<f.nx&&j<f.ny&&!!(f.rows[j]>>>i&1);
const paint=f=>{f.c.clearRect(0,0,f.nx,f.ny);for(let j=0;j<f.ny;j++)for(let i=0;i<f.nx;i++)if(!bit(f,i,j))R(f.c,DARK,i,j)};
/* the town is your home: you know it from the start */
function start(){blank(F[1]);blank(F[2]);const f=F[1];for(let j=0;j<f.ny;j++)for(let i=0;i<f.nx;i++){const x=f.x0+(i+.5)*N*T,y=f.y0+(j+.5)*N*T;if(y>WALL_Y-N*T/2&&x>-40&&x<WW+40)f.rows[j]|=1<<i}paint(f);paint(F[2])}
const all=f=>{f.rows=f.rows.map(()=>f.nx>31?-1:2**f.nx-1|0);paint(f)};
/* which of the two floors is around you, or 0 */
const on=()=>!f2.state.on?P.x<1500?1:0:P.x>-4500?2:0;
function look(){const k=on();if(!k)return;const f=F[k],tx=(P.x-f.x0)/T,ty=(P.y-f.y0)/T;let n=0;
  for(let j=0;j<f.ny;j++)for(let i=0;i<f.nx;i++)if(!bit(f,i,j)&&Math.hypot((i+.5)*f.n-tx,(j+.5)*f.n-ty)<SIGHT){f.rows[j]|=1<<i;n++}if(n)paint(f)}
const base={update};update=function(dt){base.update(dt);if((wait-=dt)<=0){wait=.25;look()}};
const known=(k,x,y)=>bit(F[k],Math.floor((x-F[k].x0)/T/F[k].n),Math.floor((y-F[k].y0)/T/F[k].n));
/* darkness over what you have not seen, on a map picture of w x h */
function cover(k,x,y,w,h){const f=F[k];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(f.im,x,y,f.nx*f.n/f.W*w,f.ny*f.n/f.H*h);g.restore()}

/* ---------- the small map ---------- */
/* the square around everything seen, in tiles. It moves there softly */
function fit(key,W,H,n,rows,nx){let a=1e9,b=1e9,c=-1,d=-1;rows.forEach((r,j)=>{for(let i=0;i<nx;i++)if(r>>>i&1){a=Math.min(a,i);c=Math.max(c,i);b=Math.min(b,j);d=Math.max(d,j)}});const none=c<0;if(none){a=b=0;c=d=1}
  const s=Math.max(LEAST,Math.min((c+1)*n,W)-a*n+2,Math.min((d+1)*n,H)-b*n+2),at=(lo,hi,L)=>s>=L?(L-s)/2:clamp((lo*n+Math.min((hi+1)*n,L)-s)/2,0,L-s),t=[at(a,c,W),at(b,d,H),s],now=performance.now();if(none){view=null;return t}
  if(!view||view.key!==key)view={key,v:t,now};const k=1-Math.exp(-5*Math.min(.2,(now-view.now)/1000));view.now=now;view.v=view.v.map((v,i)=>Math.abs(t[i]-v)<.05?t[i]:v+(t[i]-v)*k);return view.v}
const outside=()=>!window.Hollows?.at(P.x)&&[window.Floor3,window.Floor4,window.Floor5,window.Floor6].find(o=>o?.outdoors());
function friends(X,Y,s){if(f2.state.on)return;for(const m of window.Together?.near?.()||[]){if(m.dead&&!(m.down>0))continue;const a=X+(m.x-F[1].x0)/T*s,b=Y+(m.y-F[1].y0)/T*s;R(g,'#2b1a22',a-2,b-2,5,5);R(g,m.down>0&&(time*4|0)%2?'#ff5747':Together.tint(m.id),a-1,b-1,3,3)}}
/* draws into a square of n x n */
function draw(x,y,n,whole){
  if(!f2.state.on&&inKeep()&&window.Watch){Watch.mini(x,y,n);return}
  const k=!f2.state.on?1:P.x>-6200||P.x<=-8000&&P.x>-12000?2:0,o=!k&&outside();
  if(!k&&!o){R(g,DARK,x,y,n,n);whole(x,y,n,n);return}
  const c=k?null:o.chart(),f=k?F[k]:c,[a,b,s]=k?fit(k,f.W,f.H,f.n,f.rows,f.nx):fit(o,c.W,c.H,c.n,c.rows,c.nx),z=n/s;
  g.save();g.beginPath();g.rect(x,y,n,n);g.clip();R(g,DARK,x,y,n,n);small=true;const X=x-a*z,Y=y-b*z,w=f.W*z,h=f.H*z;
  try{if(k===1){g.drawImage(MINI,X,Y,w,h);cover(1,X,Y,w,h);mapDots(X,Y,z,false);friends(X,Y,z)}else whole(X,Y,w,h)}finally{small=false;g.restore()}}

function load(d,old){start();view=null;
  for(const k of[1,2]){let l=d?.['f'+k];const f=F[k];
    if(k===2&&Array.isArray(l)&&!d.wide){const o=Array(f.ny).fill(0);l.forEach((r,j)=>{if(Number.isInteger(r))for(let i=0;i<26;i++)if(r>>>i&1)o[Math.floor((j*5+2.5)/f.n)]|=1<<Math.floor((i*5+2.5+Outland.ADD.left)/f.n)});l=o}      /* from before Floor 2 grew */
    if(Array.isArray(l)){f.rows=f.rows.map((r,j)=>r|(Number.isInteger(l[j])?l[j]:0));paint(f)}
    else if(old&&(old.floor2?.floor2BossDefeated||k===1&&old.main?.floor1BossDefeated))all(f)}}      // a save from before this map: whoever has beaten the floor knows it
start();
return{draw,cover,known,load,reset:()=>load(null),save:()=>({f1:F[1].rows.map(v=>v>>>0),f2:F[2].rows.map(v=>v>>>0),wide:1}),get small(){return small},look};
})();
