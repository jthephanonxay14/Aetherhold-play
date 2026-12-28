"use strict";
/* home.js: a house of your own in Firstlight. Load AFTER homestuff.js and BEFORE camera.js.
   Buy it at the red house on the east street, walk in, and press DECORATE: every piece, colour, wallpaper, floor and the roof is the player's choice.
   The room lives at x 3000 to 3320 of Floor 1, so P.x alone says you are home. While you are inside, the rest of Floor 1 stands still.
   Pictures and prices are in homestuff.js. */
window.Home=(function(){
const f2=window.floor2,O='#2b1a22',{ITEMS_:STUFF,TABS,PAPERS,FLOORS,ROOFS,DYES,WOODS,art,wallArt,floorArt,roofArt}=HomeStuff;
/* TUNING: about what a careful player has left after two floors. Furniture is extra */
const PRICE_HOME=5000,MOST=140;
const X=3000,W=320,H=176,WALL=48,DOOR={x:668,y:816},IN={x:X+W/2,y:H-12},SIGN={x:704,y:826},KEY='KeyB';
const START_SET=[['bed',16,8,0,1],['chest',280,16,0,0],['table',144,56,0,0],['stool',128,64,0,0],['rugsmall',144,96,0,0],['window',72,-38,0,0],['window',224,-38,0,0]];
const blank=()=>({own:false,items:[],stock:{},paper:'plaster',floor:'oak',roof:'red',got:['plaster','oak','red'],store:{}});
let S=blank(),hold=null,tab=0,page=0,msg='',msgT=0,over=null,deco=null,chestPage=[0,0];
const inside=()=>!f2.state.on&&P.x>2900,near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r,atDoor=()=>!f2.state.on&&!warp&&P.x<1500&&Math.hypot(P.x-DOOR.x,P.y-DOOR.y-8)<20;
const tell=(s,bad)=>{msg=s;msgT=performance.now()+2600;if(bad)beep(140,.1,'square',.04)};
const free=()=>!dialog&&!menu&&!P.dead&&!f2.state.fade&&!warp;

/* ---------- where things are. A piece is {id,x,y,v,c}: top left of its footprint inside the room, view, colour ---------- */
const box=i=>{const d=STUFF[i.id];return{x:i.x,y:i.y,w:d.w,h:d.h}},hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const holds=(t,i)=>{const a=box(t),b=box(i);return b.x>=a.x&&b.y>=a.y&&b.x+b.w<=a.x+a.w&&b.y+b.h<=a.y+a.h};
const under=i=>STUFF[i.id].kind==='T'?S.items.find(t=>STUFF[t.id].top&&holds(t,i)):null;
const MAT={x:W/2-20,y:H-26,w:40,h:26};                              // always free, so the way out can never be blocked
/* why a piece cannot stand here, or '' */
function wrong(i){
  const d=STUFF[i.id],b=box(i);
  if(d.kind==='W')return b.x<2||b.x+b.w>W-2||b.y<-WALL+3||b.y+b.h>-3?'HANG IT ON THE WALL':S.items.some(o=>STUFF[o.id].kind==='W'&&hit(b,box(o)))?'SOMETHING HANGS THERE':'';
  if(b.x<0||b.y<0||b.x+b.w>W||b.y+b.h>H)return'IT MUST STAND IN THE ROOM';
  if(d.kind==='R')return'';
  if(d.kind==='T'){const same=S.items.some(o=>STUFF[o.id].kind==='T'&&hit(b,box(o)));if(same)return'NO SPACE THERE';if(under(i))return'';return S.items.some(o=>STUFF[o.id].kind==='F'&&hit(b,box(o)))?'IT DOES NOT FIT ON THAT':hit(b,MAT)?'KEEP THE DOOR FREE':''}
  return hit(b,MAT)?'KEEP THE DOOR FREE':S.items.some(o=>STUFF[o.id].kind!=='W'&&STUFF[o.id].kind!=='R'&&hit(b,box(o)))?'NO SPACE THERE':''}
function solid(x,y,r){x-=X;if(x-r<2||x+r>W-2||y-r*.6<2||y+r*.6>H-2)return true;
  return S.items.some(i=>{const d=STUFF[i.id];return d.kind==='F'&&x+r>i.x+1&&x-r<i.x+d.w-1&&y+r*.6>i.y+1&&y-r*.6<i.y+d.h-1})}
/* after decorating: never leave the player inside a piece, or walled in */
function settle(){
  const seen=new Set(),q=[[IN.x,IN.y]],k=(x,y)=>x*1000+y;let ok=false;
  while(q.length&&!ok){const[x,y]=q.pop();if(Math.abs(x-P.x)<=5&&Math.abs(y-P.y)<=5){ok=true;break}for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4]]){const c=x+a,d=y+b;if(!seen.has(k(c,d))&&!solid(c,d,P.r)){seen.add(k(c,d));q.push([c,d])}}}
  if(!ok||solid(P.x,P.y,P.r)){P.x=IN.x;P.y=IN.y}}

/* ---------- buying, coming and going ---------- */
function put(x,y,dir){P.x=x;P.y=y;P.dir=dir;P.state='idle';P.buffer=0;P.kx=P.ky=0;P.inv=Math.max(P.inv,1);shots=[];hazards=[];ghosts=[];parts=[];nums=[];banner=null;Attacks.clear();zone='town';wild=0;snapCam();save()}
const enter=()=>f2.fade(()=>put(IN.x,IN.y,'up')),leave=()=>f2.fade(()=>put(DOOR.x,DOOR.y+12,'down'));
function buyHome(){if(S.own)return;if(coins<PRICE_HOME){note='YOU NEED '+(PRICE_HOME-coins)+' MORE MARKS';beep(140,.1,'square',.04);return}
  coins-=PRICE_HOME;S.own=true;S.items=START_SET.map(([id,x,y,v,c])=>({id,x,y,v,c}));menu=null;sfx.up();save();banner={s:'THE HOUSE IS YOURS',t:-1,small:true,col:'#ffd45e'};enter()}
function paintRoof(){const p=HOUSE_;if(p)p.img=S.own&&S.roof!=='red'?roofArt(S.roof):ROOF0}
const HOUSE_=props.find(p=>p.house&&p.x===DOOR.x&&p.y===DOOR.y),ROOF0=HOUSE_?.img;

/* ---------- things that do something ---------- */
const centre=i=>({x:X+i.x+STUFF[i.id].w/2,y:i.y+STUFF[i.id].h/2});
function useable(){let best=null,b=1e9;for(const i of S.items){const d=STUFF[i.id];if(!d.use)continue;const dx=Math.max(X+i.x-P.x,0,P.x-X-i.x-d.w),dy=Math.max(i.y-P.y,0,P.y-i.y-d.h),q=Math.hypot(dx,dy);if(q<14&&q<b){b=q;best=i}}return best}
const USE={bed:['SLEEP',()=>f2.fade(()=>{P.hp=P.max;P.sta=100;SaveSys.setSpawn({floor:1,x:IN.x,y:IN.y,name:'HOME'});banner={s:'RESTED. YOU WAKE UP HERE NOW',t:-.6,small:true,col:'#a5e27a'}})],
  chest:['OPEN',()=>{chestPage=[0,0];openMenu('homechest')}],stove:['COOK',()=>openMenu('homecook')]};

/* ---------- decorating ---------- */
const stockOf=id=>S.stock[id]||0,mats=d=>Object.entries(d.mats||{}),afford=d=>coins>=d.price&&mats(d).every(([k,n])=>(inv[k]||0)>=n);
function start(){if(!inside()||!free())return;hold=null;msg='';over=null;openMenu('homedeco')}
function drop(){const h=hold;hold=null;if(h?.from){S.items.splice(Math.min(h.at,S.items.length),0,{...h.i,x:h.from.x,y:h.from.y,v:h.from.v,c:h.from.c});for(const t of h.tops)S.items.push({...t.i,x:h.from.x+t.dx,y:h.from.y+t.dy})}}
function stow(i){S.stock[i.id]=stockOf(i.id)+1}
function away(){if(hold){const h=hold;hold=null;if(h.from){stow(h.i);h.tops.forEach(t=>stow(t.i));tell('PUT AWAY')}save();return}
  if(over){lift(over);away()}else tell('POINT AT A PIECE FIRST')}
function lift(i){const at=S.items.indexOf(i),d=STUFF[i.id],tops=d.top?S.items.filter(t=>STUFF[t.id].kind==='T'&&holds(i,t)):[];
  S.items=S.items.filter(o=>o!==i&&!tops.includes(o));hold={i:{...i},from:{...i},at,tops:tops.map(t=>({i:{...t},dx:t.x-i.x,dy:t.y-i.y}))};over=null;beep(520,.05,'triangle',.04,80)}
function take(id){const d=STUFF[id];drop();
  if(d.boss&&!d.boss()){tell(d.from,true);return}
  if(d.boss&&!stockOf(id)&&S.items.some(i=>i.id===id)){tell('IT IS ALREADY IN THE ROOM',true);return}
  if(!d.boss&&!stockOf(id)&&!afford(d)){tell('YOU CANNOT PAY FOR THAT YET',true);return}
  hold={i:{id,x:0,y:0,v:0,c:0},from:null,tops:[]};beep(620,.05,'triangle',.04,80)}
function place(){const i=hold.i,d=STUFF[i.id],w=wrong(i);if(w){tell(w,true);return}
  if(!hold.from){
    if(S.items.length>=MOST){tell('THE ROOM IS FULL',true);return}
    if(stockOf(i.id)){if(!--S.stock[i.id])delete S.stock[i.id]}else if(!d.boss){if(!afford(d)){tell('YOU CANNOT PAY FOR THAT YET',true);return}coins-=d.price;for(const[k,n]of mats(d))inv[k]-=n;tell('BOUGHT FOR '+d.price+' MARKS')}}
  S.items.push({...i});for(const t of hold.tops)S.items.push({...t.i,x:i.x+t.dx,y:i.y+t.dy});hold=null;sfx.up();save()}
/* t: 'v' turns, 'c' colours the piece in hand, or the one under the pointer */
function change(t){const i=hold?hold.i:over;if(!i){tell('POINT AT A PIECE FIRST');return}const d=STUFF[i.id],n=t==='v'?d.views:d.dye==='cloth'?DYES.length:d.dye==='wood'?WOODS.length:1;
  if(n<2){tell(t==='v'?'IT LOOKS THE SAME FROM EVERY SIDE':'THIS PIECE HAS ONE COLOR');return}i[t]=(i[t]+1)%n;beep(700,.04,'triangle',.03,60);if(!hold)save()}
function choose(kind,id){const L={paper:PAPERS,floor:FLOORS,roof:ROOFS}[kind],o=L[id];
  if(!S.got.includes(id)){if(coins<o.price){tell('YOU NEED '+(o.price-coins)+' MORE MARKS',true);return}coins-=o.price;S.got.push(id);tell('BOUGHT FOR '+o.price+' MARKS')}
  S[kind]=id;paintRoof();sfx.up();save()}
const worldAt=()=>[mouse.x/Camera.zoom()+Math.round(cam.x)-X,mouse.y/Camera.zoom()+Math.round(cam.y)];
function pickAt(x,y){const rank={T:3,F:2,W:1,R:0};let best=null,b=-1e9;
  for(const i of S.items){const d=STUFF[i.id],a=art(i.id,i.v,i.c),l=lifted(i),x0=i.x-(a.width-d.w)/2,y1=i.y+d.h-l;if(x<x0||x>x0+a.width||y>y1||y<y1-a.height)continue;const q=rank[d.kind]*1000+i.y+d.h;if(q>=b){b=q;best=i}}
  return best}
function aim(){const[x,y]=worldAt();if(!hold){over=y>-WALL-10&&mouse.y>16&&mouse.y<VH-84?pickAt(x,y):null;return}
  over=null;const i=hold.i,d=STUFF[i.id],s=d.kind==='F'?8:4,q=(n,k)=>Math.round((n-k)/s)*s;i.x=q(x,d.w/2);i.y=q(y+(d.kind==='T'&&S.items.some(t=>STUFF[t.id].top&&x>=t.x&&x<=t.x+STUFF[t.id].w&&y<t.y+STUFF[t.id].h&&y>t.y-STUFF[t.id].top)?8:0),d.h/2);
  if(d.kind==='W')i.y=clamp(i.y,-WALL+4,-4-d.h);else{i.x=clamp(i.x,0,W-d.w);i.y=clamp(i.y,0,H-d.h)}}
function click(){if(mouse.y<17||mouse.y>VH-84)return;aim();if(hold)place();else if(over)lift(over)}

/* ---------- drawing the room ---------- */
const kept=new Map(),lifted=i=>{if(STUFF[i.id].kind!=='T')return 0;let n=kept.get(i);if(n===undefined){const t=under(i);n=t?STUFF[t.id].top:0;kept.set(i,n)}return n};      // kept for one frame
function piece(i,ghost){const d=STUFF[i.id],a=art(i.id,i.v,i.c),x=Math.round(X+i.x-(a.width-d.w)/2),y=Math.round(i.y+d.h-a.height)-lifted(i);
  if(d.kind==='F'&&!ghost){g.globalAlpha=.2;R(g,'#1a0f14',X+i.x-1,i.y+d.h-3,d.w+3,5);g.globalAlpha=1}
  g.drawImage(a,x,y);
  if(d.flame&&!ghost){const f=Math.sin(time*11+i.x)*1.2,s=d.big?1:0;for(const[p,q]of d.flame){const fx=x+(i.v===1&&d.views===2?a.width-p:p),fy=y+q;disc(g,'#ff7a3a',fx,fy,1+s*3,2+s*3+(f|0));disc(g,'#ffd45e',fx,fy+1,s*2,1+s*2)}}}
const halos={},halo=c=>halos[c]||(halos[c]=(()=>{const[c_,x]=mk(69,69);x.globalAlpha=.1;for(const r of[34,22,12])disc(x,c,34,34,r,r);return c_})());
function glow(i){const d=STUFF[i.id];if(!d.glow)return;const a=art(i.id,i.v,i.c),y=i.y+d.h-lifted(i)-a.height*(d.kind==='W'?.5:.72),k=d.big?104:69;g.globalAlpha=.85+.15*Math.sin(time*3+i.x);g.drawImage(halo(d.glow),Math.round(X+i.x+(d.w-k)/2),Math.round(y-k/2),k,k);g.globalAlpha=1}
function room(){
  kept.clear();
  const cx=Math.round(cam.x),cy=Math.round(cam.y);
  g.setTransform(1,0,0,1,0,0);R(g,'#14101a',0,0,VW,VH);g.translate(-cx,-cy);
  R(g,O,X-8,-WALL-8,W+16,H+WALL+16);R(g,'#5a4038',X-7,-WALL-7,W+14,H+WALL+14);R(g,O,X-1,-WALL-1,W+2,H+WALL+2);
  g.drawImage(wallArt(S.paper),X,-WALL);g.drawImage(floorArt(S.floor),X,0);g.globalAlpha=.16;R(g,'#1a0f14',X,0,W,5);g.globalAlpha=1;
  R(g,'#6b4024',X+W/2-16,H-8,32,8);R(g,'#8c5a32',X+W/2-15,H-7,30,6);R(g,'#f0b541',X+W/2-12,H-5,24,2);
  const all=[...S.items];
  for(const i of all)if(STUFF[i.id].kind==='R')piece(i);
  for(const i of all)if(STUFF[i.id].kind==='W')piece(i);
  const list=all.filter(i=>'FT'.includes(STUFF[i.id].kind)).map(i=>{const t=under(i);return{y:t?t.y+STUFF[t.id].h+.1+i.y*.001:i.y+STUFF[i.id].h,d:()=>piece(i)}});
  for(const a of ghosts)list.push({y:a.y-1,d(){const im=heroArt()[a.dir][1];g.globalAlpha=(1-a.t/.22)*.35;g.drawImage(im,Math.round(a.x-im.width/2),Math.round(a.y-im.height+2));g.globalAlpha=1}});
  list.push({y:P.y+P.r*.6,d:drawPlayer});list.sort((a,b)=>a.y-b.y).forEach(o=>o.d());
  g.save();g.beginPath();g.rect(X,-WALL,W,H+WALL);g.clip();for(const i of all)glow(i);g.restore();
  for(const p of parts)R(g,p.c,p.x,p.y,p.s,p.s);for(const n of nums)ctext(n.s,n.x,n.y,n.c,'#2b1a22');
  if(menu==='homedeco')marks();
  else if(free()){const u=useable();if(near({x:X+W/2,y:H-6},20))prompt_('['+K('interact')+'] LEAVE',X+W/2,H-52);else if(u){const c=centre(u),a=art(u.id,u.v,u.c);prompt_('['+K('interact')+'] '+USE[STUFF[u.id].use][0],c.x,Math.max(-WALL+2,u.y+STUFF[u.id].h-a.height-13))}}
  g.setTransform(1,0,0,1,0,0);drawHUD();
  const F=f2.state.fade;if(F){g.globalAlpha=clamp(F.t<.35?F.t/.35:(.7-F.t)/.35,0,1);R(g,'#0c0812',0,0,VW,VH);g.globalAlpha=1}}
function marks(){
  const edge=(i,c)=>{const d=STUFF[i.id],b=box(i),l=lifted(i);g.globalAlpha=.4;R(g,c,X+b.x,b.y-l,b.w,b.h);g.globalAlpha=1;for(const[x,y,w,h]of[[0,0,b.w,1],[0,b.h-1,b.w,1],[0,0,1,b.h],[b.w-1,0,1,b.h]])R(g,c,X+b.x+x,b.y+y-l,w,h)};
  if(hold){if(STUFF[hold.i.id].kind==='F'){g.globalAlpha=.12;for(let x=0;x<=W;x+=16)R(g,'#fff',X+x,0,1,H);for(let y=0;y<=H;y+=16)R(g,'#fff',X,y,W,1);R(g,'#e4574a',X+MAT.x,MAT.y,MAT.w,MAT.h);g.globalAlpha=1}
    kept.delete(hold.i);if(mouse.used&&deco){edge(hold.i,wrong(hold.i)?'#ff5747':'#8fdc5a');g.globalAlpha=.85;piece(hold.i,true);for(const t of hold.tops){const d=STUFF[hold.i.id],a=art(t.i.id,t.i.v,t.i.c),e=STUFF[t.i.id];g.drawImage(a,Math.round(X+hold.i.x+t.dx-(a.width-e.w)/2),hold.i.y+t.dy+e.h-a.height-d.top)}g.globalAlpha=1}}
  else if(over)edge(over,'#ffd45e')}

/* ---------- the decorating screen: a strip on top, the catalogue below ---------- */
const listOf=t=>t==='paper'?Object.keys(PAPERS):t==='floor'?Object.keys(FLOORS):t==='roof'?Object.keys(ROOFS):Object.keys(STUFF).filter(id=>STUFF[id].tab===t);
function small(im,x,y,w,h){const k=Math.min(1,w/im.width,h/im.height),z=k<1?Math.max(1/4,Math.floor(k*4)/4):1,a=Math.round(im.width*z),b=Math.round(im.height*z);g.drawImage(im,0,0,im.width,im.height,Math.round(x-a/2),Math.round(y-b/2),a,b)}
function catalogue(){
  buttons=[];deco=true;aim();
  R(g,O,0,0,VW,16);R(g,'#f6e3b4',0,0,VW,15);icon('coin',9,8);text(coins+' MARKS',18,5,'#5a3526',null);
  const strip=[['DONE',34,finish],['PUT AWAY [X]',58,away],['COLOR [C]',46,()=>change('c')],['TURN [R]',42,()=>change('v')]];let bx=VW-3;for(const[s,w,fn]of strip){bx-=w+2;button(bx,1,w,13,s,fn,s==='DONE')}
  const w=Math.min(VW,372),x=(VW-w)/2|0,y=VH-83,T_=TABS[tab],L=listOf(T_[0]),per=9,pages=Math.max(1,Math.ceil(L.length/per));page=clamp(page,0,pages-1);
  panel(x,y,w,83);TABS.forEach(([,name],i)=>button(x+5+i*45.4|0,y+4,44,12,name,()=>{tab=i;page=0},tab===i));
  let info='';const cw=36,cells=x+22;
  L.slice(page*per,page*per+per).forEach((id,i)=>{const cx=cells+i*(cw+1),cy=y+19,hot=mouse.x>=cx&&mouse.x<cx+cw&&mouse.y>=cy&&mouse.y<cy+45,skin=['paper','floor','roof'].includes(T_[0]);
    let im,label,col='#8a5a10',on=false;
    if(skin){const o={paper:PAPERS,floor:FLOORS,roof:ROOFS}[T_[0]][id],got=S.got.includes(id);on=S[T_[0]]===id;label=on?'IN USE':got?'YOURS':''+o.price;if(!got&&coins<o.price)col='#b5503c';else if(got)col='#4f8038';if(hot)info=o.name+(got?'':'  -  '+o.price+' MARKS')}
    else{const d=STUFF[id],n=stockOf(id),ok=d.boss?d.boss():n||afford(d);on=hold?.i.id===id&&!hold.from;im=art(id,0,0);label=d.boss?!ok?'LOCKED':S.items.some(o=>o.id===id)||hold?.i.id===id?'PLACED':'FREE':n?'X'+n:''+d.price;col=n||d.boss&&ok?'#4f8038':ok?'#8a5a10':'#b5503c';
      if(hot)info=d.boss&&!ok?d.from:d.name+(d.boss||n?'':'  -  '+d.price+' MARKS'+mats(d).map(([k,m])=>', '+ITEMS[k].name+' '+(inv[k]||0)+'/'+m).join(''))}
    R(g,O,cx,cy,cw,45);R(g,on?'#ffd45e':hot?'#fff3d6':'#e3c48a',cx+1,cy+1,cw-2,43);
    if(skin){const a=T_[0]==='paper'?wallArt(id):T_[0]==='floor'?floorArt(id):roofArt(id);if(T_[0]==='roof')small(a,cx+cw/2,cy+18,32,32);else g.drawImage(a,0,T_[0]==='paper'?8:0,32,32,cx+2,cy+2,32,32)}
    else{if(label==='LOCKED')g.globalAlpha=.3;small(im,cx+cw/2,cy+18,32,32);g.globalAlpha=1}
    ctext(label,cx+cw/2,cy+37,col,null);buttons.push({x:cx,y:cy,w:cw,h:45,fn:()=>skin?choose(T_[0],id):take(id)})});
  if(pages>1){button(x+5,y+19,15,45,'-',()=>page=(page+pages-1)%pages);button(x+w-19,y+19,15,45,'+',()=>page=(page+1)%pages)}
  const say_=performance.now()<msgT?msg:info||(hold?wrong(hold.i)||'CLICK TO PLACE IT. ESC LETS GO':over?STUFF[over.id].name+'  -  CLICK TO MOVE IT':'PICK A PIECE BELOW, OR CLICK ONE IN THE ROOM TO MOVE IT');
  ctext(say_,VW/2,y+70,performance.now()<msgT?'#b5503c':'#2f7f86',null);if(pages>1){const p=(page+1)+'/'+pages;text(p,x+w-8-tw(p),y+70,'#8a7661',null)}
  buttons.push({x:0,y:0,w:VW,h:VH,fn:click})}
function finish(){drop();deco=null;over=null;menu=null;buttons=[];settle();keys.Mouse0=false;P.inv=Math.max(P.inv,.3);snapCam();save()}

/* ---------- the storage chest ---------- */
const LOOSE=()=>Equip.ITEM_LIST.map(([id])=>id).filter(id=>id!=='relic'&&id!=='crown');
function chest(){
  buttons=[];const[x,y]=frameMenu('STORAGE CHEST',364,196);let info='';
  [['IN YOUR BAG',inv,S.store],['IN THE CHEST',S.store,inv]].forEach(([title,from,to],s)=>{const bx=x+10+s*176,L=LOOSE().filter(k=>from[k]>0),per=24,pages=Math.max(1,Math.ceil(L.length/per)),pg=chestPage[s]=clamp(chestPage[s],0,pages-1);
    text(title,bx,y+27,'#2f7f86',null);for(let i=0;i<per;i++){const id=L[pg*per+i],cx=bx+(i%6)*28,cy=y+37+(i/6|0)*28,hot=mouse.x>=cx&&mouse.x<cx+27&&mouse.y>=cy&&mouse.y<cy+27;R(g,O,cx,cy,27,27);R(g,id&&hot?'#fff3d6':'#d9bd85',cx+1,cy+1,25,25);
      if(!id)continue;icon(id,cx+13,cy+12);const n=''+from[id];text(n,cx+25-tw(n),cy+19,'#fff');if(hot)info=ITEMS[id].name;
      buttons.push({x:cx,y:cy,w:27,h:27,fn(){to[id]=(to[id]||0)+from[id];from[id]=0;if(from===S.store)delete from[id];beep(500,.05,'triangle',.04,100);save()}})}
    if(pages>1)button(bx+110,y+24,56,12,'PAGE '+(pg+1)+'/'+pages,()=>chestPage[s]=(pg+1)%pages)});
  button(x+10,y+153,168,14,'STORE ALL MATERIALS',()=>{for(const[k,c]of Equip.ITEM_LIST)if(c===5&&LOOSE().includes(k)&&inv[k]>0){S.store[k]=(S.store[k]||0)+inv[k];inv[k]=0}sfx.up();save()});
  button(x+186,y+153,168,14,'TAKE EVERYTHING',()=>{for(const k in S.store){inv[k]=(inv[k]||0)+S.store[k];delete S.store[k]}sfx.up();save()});
  ctext(info||'CLICK A STACK TO MOVE IT',VW/2,y+173,'#5a3526',null);ctext('SMITHS AND SHOPS ONLY COUNT WHAT IS IN YOUR BAG',VW/2,y+183,'#8a5a10',null)}

/* ---------- for sale ---------- */
function offer(){buttons=[];const[x,y]=frameMenu('HOUSE FOR SALE',264,170);R(g,O,x+11,y+27,96,94);R(g,'#8fbf5a',x+12,y+28,94,92);g.drawImage(ROOF0,x+13,y+31);
  ['ONE LARGE ROOM','A BED TO WAKE UP IN','A CHEST FOR YOUR THINGS','FURNITURE, WALLS, FLOOR','AND ROOF: ALL UP TO YOU'].forEach((s,i)=>text(s,x+118,y+34+i*12,'#5a3526',null));
  ctext(PRICE_HOME+' MARKS',x+186,y+100,'#8a5a10',null,1);ctext('YOU HAVE '+coins,x+186,y+111,coins<PRICE_HOME?'#b5503c':'#4f8038',null);
  button(x+12,y+130,150,16,'BUY THE HOUSE',buyHome,coins>=PRICE_HOME);button(x+168,y+130,84,16,'NOT NOW',()=>openMenu(menu));ctext(note||'FURNITURE IS SOLD INSIDE, PIECE BY PIECE',VW/2,y+154,'#b5503c',null)}

/* ---------- hooks ---------- */
const base={update,render,press,interact,blocked,snapCam,drawHUD,drawMenu,openMenu,mapDots};
/* the camera in the room. While decorating it follows the pointer, so every corner can be reached past the catalogue */
function camAt(){
  const[UW,UH]=Camera.ui(),z=VW/UW,fit=(lo,hi,view,k)=>hi-lo<=view?(lo+hi-view)/2:lo+(hi-lo-view)*k;
  if(menu==='homedeco')return[fit(X-10,X+W+10,VW,clamp(mouse.x/VW,0,1)),fit(-WALL-10-16*z,H+10+84*z,VH,clamp((mouse.y/z-24)/(UH-116),0,1))];
  return[W+20<=VW?X+W/2-VW/2:clamp(P.x-VW/2,X-10,X+W+10-VW),H+WALL+44<=VH?(H-WALL)/2-VH/2:clamp(P.y-20-VH/2,-WALL-34,H+10-VH)]}
snapCam=function(){if(inside())[cam.x,cam.y]=camAt();else base.snapCam()};
blocked=function(x,y,r){return x>2900&&!f2.state.on?solid(x,y,r):base.blocked(x,y,r)};
update=function(dt){
  if(!inside()||f2.state.fade||dialog){base.update(dt);return}
  time+=dt;shake=0;hitstop=0;zone='town';zoneT=0;wild=0;updatePlayer(dt);updateFx(dt);
  const[tx,ty]=camAt(),k=1-Math.exp(-8*dt);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k};
render=function(){if(!inside()){base.render();return}if(menu==='homedeco')[cam.x,cam.y]=camAt();room()};
drawHUD=function(){
  if(!inside())return base.drawHUD();
  if(menu==='homedeco')return catalogue();
  base.drawHUD();if(!menu&&!dialog){const b=BTN();R(g,O,b.x,b.y,b.w,b.h);R(g,'#ffd45e',b.x+1,b.y+1,b.w-2,b.h-2);ctext(b.s,b.x+b.w/2,b.y+5,'#5a3526',null)}};
const keyFree=()=>!Object.values(bind).includes(KEY),BTN=()=>{const s=keyFree()?'DECORATE [B]':'DECORATE',w=tw(s)+12;return{s,w,h:14,x:(VW-w)/2|0,y:4}};
drawMenu=function(){if(menu==='homebuy')return offer();if(menu==='homechest')return chest();if(menu==='homecook')return Hearth.kitchen();base.drawMenu()};
mapDots=function(...a){if(!inside())return base.mapDots(...a);const x=P.x,y=P.y;P.x=DOOR.x;P.y=DOOR.y;try{base.mapDots(...a)}finally{P.x=x;P.y=y}};
openMenu=function(m){if(menu==='homedeco'){if(m==='homedeco'&&hold){drop();return}finish();if(m==='homedeco')return}base.openMenu(m)};
/* no fighting indoors (user's rule): blows and skills do nothing here */
const QUIET=['attack','skill','skill2','skill3','skill4'];
press=function(code){
  if(menu==='homedeco'){if(code==='KeyR')change('v');else if(code==='KeyC')change('c');else if(code==='KeyX'||code==='Delete'||code==='Backspace')away();else if(code===KEY)finish();return}
  if(['homebuy','homechest','homecook'].includes(menu)){if(code===bind.interact)openMenu(menu);return}
  if(!inside()||menu||dialog)return base.press(code);
  if(code===KEY&&keyFree()){start();return}
  if(code==='Mouse0'){const z=Camera.zoom(),mx=mouse.x*z,my=mouse.y*z,[uw]=Camera.ui(),s=keyFree()?'DECORATE [B]':'DECORATE',w=tw(s)+12,x=(uw-w)/2|0;if(mx>=x&&mx<x+w&&my>=4&&my<18){start();return}}
  if(QUIET.some(a=>bind[a]===code))return;base.press(code)};
interact=function(){
  if(inside()){if(!free())return base.interact();if(near({x:X+W/2,y:H-6},20)){leave();return}const u=useable();if(u){P.state='idle';USE[STUFF[u.id].use][1]()}return}
  if(!dialog&&!P.dead&&!menu&&!f2.state.fade&&atDoor()){P.state='idle';if(S.own)enter();else openMenu('homebuy');return}
  base.interact()};
cv.addEventListener('mousedown',e=>{if(e.button===2&&menu==='homedeco')change('v')});

/* Floor 1: the sign and the prompt. Called from game.js */
function scene(list,seen){if(S.own||!seen(SIGN.x,SIGN.y))return;list.push({y:SIGN.y,d(){const x=SIGN.x,y=SIGN.y;shadow(x,y,9,3);R(g,O,x-2,y-14,5,15);R(g,'#8c5a32',x-1,y-13,3,13);R(g,O,x-19,y-27,39,15);R(g,'#dcae6c',x-18,y-26,37,13);R(g,'#f3d49a',x-18,y-26,37,1);ctext('FOR SALE',x+1,y-22,'#5a3526',null)}})}
function draw(){if(free()&&atDoor())prompt_('['+K('interact')+'] '+(S.own?'GO HOME':'HOUSE FOR SALE'),DOOR.x,DOOR.y-52)}

/* ---------- save: one optional block, everything checked ---------- */
function load(d){S=blank();hold=null;deco=null;over=null;if(d&&typeof d==='object'){
    S.own=d.own===true;const num_=v=>Number.isFinite(v)?Math.round(v):0,got=(l,k)=>Object.hasOwn(l,k);
    for(const k in d.stock||{})if(got(STUFF,k)&&d.stock[k]>0)S.stock[k]=Math.min(999,num_(d.stock[k]));
    for(const k in d.store||{})if(ITEMS[k]&&d.store[k]>0)S.store[k]=num_(d.store[k]);
    if(Array.isArray(d.got))for(const k of d.got)if((got(PAPERS,k)||got(FLOORS,k)||got(ROOFS,k))&&!S.got.includes(k))S.got.push(k);
    if(got(PAPERS,d.paper))S.paper=d.paper;if(got(FLOORS,d.floor))S.floor=d.floor;if(got(ROOFS,d.roof))S.roof=d.roof;
    for(const a of Array.isArray(d.items)?d.items.slice(0,MOST):[]){if(!Array.isArray(a)||!got(STUFF,a[0]))continue;const q=STUFF[a[0]],i={id:a[0],x:num_(a[1]),y:num_(a[2]),v:Math.abs(num_(a[3]))%q.views,c:Math.abs(num_(a[4]))%(q.dye==='cloth'?DYES.length:q.dye==='wood'?WOODS.length:1)};
      if(wrong(i))stow(i);else S.items.push(i)}}
  paintRoof()}
function reset(){load(null)}
/* a piece in hand is saved where it came from, so closing the page mid-move loses nothing */
function save_(){const items=[...S.items];if(hold?.from){items.push(hold.from);for(const t of hold.tops)items.push({...t.i,x:hold.from.x+t.dx,y:hold.from.y+t.dy})}
  const rank={F:0,T:1,R:2,W:3},l=items.map((i,n)=>[i,n]).sort((a,b)=>rank[STUFF[a[0].id].kind]-rank[STUFF[b[0].id].kind]||a[1]-b[1]).map(([i])=>[i.id,i.x,i.y,i.v,i.c]);
  return{own:S.own,items:l,stock:{...S.stock},paper:S.paper,floor:S.floor,roof:S.roof,got:[...S.got],store:{...S.store}}}
/* index.html#home: a look at the home from the current save, with money to spend. Nothing is saved */
function startTrial(){if(f2.state.on)f2.leave();coins=Math.max(coins,30000);for(const id in STUFF)for(const[k,n]of mats(STUFF[id]))inv[k]=Math.max(inv[k]||0,n*4);if(!S.own)load(null);P.x=DOOR.x;P.y=DOOR.y+14;P.dir='up';zone='town';wild=0;snapCam()}
return{startTrial,inside,scene,draw,load,reset,save:save_,enter,leave,start,finish,take,place,lift,away,change,choose,drop,wrong,solid,settle,camAt,DOOR,IN,PRICE:PRICE_HOME,buy:buyHome,useable,setTab(t,p=0){tab=t;page=p},get state(){return S},get hold(){return hold},get over(){return over},get msg(){return msg}};
})();
