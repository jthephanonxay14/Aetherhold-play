"use strict";
/* guide.js: pinned-quest guide arrow and quest log. Load AFTER skills.js and BEFORE camera.js.
   J opens the quest log (click a quest to pin it). T cycles ARROW / LINE / OFF. Chests are never targets. */
window.Guide=(function(){
const MODES=['arrow','line','off'];
let mode='arrow',pin=null,cache=[],stamp=-1,target=null;
const onF2=()=>!!window.floor2?.state.on;
const nearest=list=>{let best=null,bd=1e18;for(const o of list){const d=(o.x-P.x)**2+(o.y-P.y)**2;if(d<bd){bd=d;best=o}}return best};
const mob=fn=>nearest(boars.filter(b=>!b.dead&&!b.prop&&(!b.keep||inKeep())&&fn(b)));      // from the fields nothing points at the hidden dungeon
const F2=()=>window.floor2;
const spot=(tx,ty,dy=10)=>({x:F2().size.x0+F2().mapX(tx)*16+8,y:F2().mapY(ty)*16+dy});
/* NPCs can live indoors: aim at the building's door, the person, or the way out */
function person(n){
  const here=n.room?F2().rooms.find(r=>r.id===n.room):null,inRoom_=F2().rooms.find(r=>Math.abs(P.x-(r.x0+112))<150&&P.x<-8000);
  if(inRoom_)return here===inRoom_?n:{x:inRoom_.x0+112,y:152};
  return here?here.door:n}
function outdoors(o){ // a world target while you are inside a building: aim at the exit first (enemies are not listed indoors, so o can be null)
  const r=P.x<-8000&&F2().rooms.find(r=>Math.abs(P.x-(r.x0+112))<150);return r?{x:r.x0+112,y:152}:o}

/* every open quest on this floor: {id, name, note, to()} */
function quests(){
  const out=[],add=(id,name,note,to,still)=>out.push({id,name,note,to,still});   // still: this step never has an arrow
  if(!onF2()){
    const back=window.Returns?.quests()||[];for(const q of window.First?.quests()||[])add(q.id,q.name,q.note,q.to);
    const maribel=NPCS[0],boar=()=>mob(b=>b.boar&&!b.spit&&!b.boss&&!b.lord&&!b.rare),tusk=()=>boars.find(b=>b.boss&&!b.dead)||LAIR;
    if(quest==='active')add('f1:cull','BOAR CULL',qn+'/'+CFG.quest.need+' BRISTLE BOARS',boar);
    if(quest==='ready')add('f1:cull','BOAR CULL','RETURN TO MARIBEL',()=>maribel);
    if(bq==='active')add('f1:hunt','OLD GRIMTUSK','NORTH HOLLOW',tusk);
    if(bq==='ready')add('f1:hunt','OLD GRIMTUSK','RETURN TO MARIBEL',()=>maribel);
    for(const k in CFG.bounties){if(bounty[k]===null)continue;const B=CFG.bounties[k],r=bountyReady(k);
      add('f1:b_'+k,B.name,r?'CLAIM AT THE BOARD':bounty[k]+'/'+B.need+' '+B.target,r?()=>BOARD_AT:k==='boar'?boar:k==='spit'?()=>mob(b=>b.spit):tusk)}
    for(const q of[...back,...window.Watch?.quests()||[]])add(q.id,q.name,q.note,q.to,q.still);
    return out}
  if(window.Floor6?.inside())return Floor6.quests();
  if(window.Floor5?.inside())return Floor5.quests();
  if(window.Floor4?.inside())return Floor4.quests();
  if(window.Floor3?.inside())return Floor3.quests();
  const f=F2(),S=f.save(),board=()=>outdoors(f.BOARD2),node=t=>()=>outdoors(nearest(f.nodes.filter(n=>n.type===t&&n.cd<=0))),
    type=t=>()=>outdoors(mob(e=>e.type===t)),elite=p=>()=>outdoors(mob(e=>e.elite&&e.elite.startsWith(p)));
  for(const n of f.folk){const q=S.quests[n.id];if(!q||q.s!=='active')continue;
    const have=n.kind==='kill'?q.n:n.kind==='chest'?Math.max(q.n,S.chests.length):inv[n.kind]||0,done=have>=n.need,
      note=done?'RETURN TO '+n.name.toUpperCase():have+'/'+n.need+' '+(n.kind==='kill'?'THORN WOLVES':n.kind==='chest'?'CHESTS - NO ARROW':ITEMS[n.kind].name);
    add('f2:v_'+n.id,n.name.toUpperCase(),note,done?()=>person(n):n.kind==='kill'?type('wolf'):n.kind==='chest'?()=>null:node(n.kind),!done&&n.kind==='chest')}
  for(const k in S.board){const n=S.board[k];if(n==null)continue;const B=f.BOARD_LIST[k],done=n>=B.need;
    add('f2:h_'+k,B.name,done?'CLAIM AT THE BOARD':n+'/'+B.need,done?board:type(k))}
  for(const id in f.STORY){const q=S.story[id];if(!q||q.s==='none'||q.s==='done')continue;const Q=f.STORY[id],[t,need,label]=Q.steps[q.step];
    const to=q.s==='ready'?board:t==='hermit'?()=>outdoors(f.hermit):t==='scholar'?()=>outdoors(f.scholar):t==='ambush'?()=>outdoors(nearest(f.sites.filter(a=>!S.ambush.includes(a.id)))):
      t==='captain'||t==='alpha'||t==='mother'?elite(t):t==='wolf'?type('wolf'):node(t);
    add('f2:s_'+id,Q.name,q.s==='ready'?'CLAIM AT THE BOARD':label+' '+q.n+'/'+need,to)}
  if(S.scholar==='active'){const done=S.tablets.length>=3;add('f2:tablets','RUNE TABLETS',done?'RETURN TO SCHOLAR IVO':S.tablets.length+'/3',
    ()=>outdoors(done?f.scholar:nearest(f.tablets.filter(o=>!S.tablets.includes(o.id)))))}
  for(const q of[...window.Side?.quests()||[],...window.Returns?.quests()||[]])add(q.id,q.name,q.note,()=>{const o=q.to();return!o?null:o.room||P.x<-8000&&f.folk.includes(o)?person(o):outdoors(o)},q.still);
  return out}
/* the pinned quest if it is open on this floor, otherwise the first open one that can have an arrow */
const active=list=>list.find(q=>q.id===pin)||list.find(q=>!q.still)||list[0]||null;
const setMode=m=>{mode=m;save()};
const setPin=id=>{pin=id;stamp=-1;save()};

/* ---------- world layer ---------- */
function refresh(){ // nearest-target search runs 5 times a second, not every frame
  if(time-stamp<.2&&time>=stamp&&target?.floor===onF2())return;
  stamp=time;cache=quests();const q=active(cache),t=window.Depths?.inside()?Depths.goal(q):q&&q.to();target={t,floor:onF2()}}
/* ---------- the way there: around walls, trees and cliffs ----------
   A* over 16 px cells, a few cells per frame. Where finding the way is the challenge (OPEN says no) the arrow stays a straight one, and also when there is no way.
   Nobody may learn anything secret from it: it only leads to targets that already have an arrow */
const CELL=16,WORK=260,MOST=16000,AHEAD=84;
/* Floor 1, Floor 2 outside, Floor 4, Floor 5 without its maze, and Floor 6. Not: the fog of Floor 3, both labyrinths, the dungeons with puzzles, the hidden places, rooms */
const OPEN=(x,y)=>!window.Hollows?.at(x)&&(x>-1000&&x<1500||x>-4500&&x<=-1000||x>-60000&&x<-50000||x>-84000&&x<-84000+(y>112*16?216:150)*16||x>-110000&&x<-105600);
let way=null,job=null,again=0;
const cid=(i,j)=>i*1e5+j+5e4,mid=v=>v*CELL+CELL/2,off=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function begin_(t){const i=Math.floor(P.x/CELL),j=Math.floor(P.y/CELL),s={i,j,g:0,f:0,from:null};
  job={t:{x:t.x,y:t.y},heap:[s],best:new Map([[cid(i,j),0]]),wall:new Map(),n:0,near:null}}
const put=(h,o)=>{let k=h.push(o)-1;while(k){const p=k-1>>1;if(h[p].f<=o.f)break;h[k]=h[p];k=p}h[k]=o},take=h=>{const top=h[0],o=h.pop();if(h.length){let k=0;for(;;){let c=2*k+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1].f<h[c].f)c++;if(h[c].f>=o.f)break;h[k]=h[c];k=c}h[k]=o}return top};
function shut(i,j){const k=cid(i,j);let v=job.wall.get(k);if(v===undefined){v=blocked(mid(i),mid(j),P.r+1)||!OPEN(mid(i),mid(j));job.wall.set(k,v)}return v}
function work(){
  const T_=job.t;for(let n=0;n<WORK;n++){
    if(!job.heap.length||job.n++>MOST){way={t:T_,pts:null};job=null;return}
    const o=take(job.heap);if(o.g>job.best.get(cid(o.i,o.j)))continue;
    if(Math.hypot(mid(o.i)-T_.x,mid(o.j)-T_.y)<30){const pts=[{x:T_.x,y:T_.y}];for(let q=o;q;q=q.from)pts.push({x:mid(q.i),y:mid(q.j)});pts.reverse();way={t:T_,pts,k:0};job=null;return}
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const i=o.i+a,j=o.j+b;if(shut(i,j)||a&&b&&(shut(i,o.j)||shut(o.i,j)))continue;
      const g_=o.g+(a&&b?1.414:1),k=cid(i,j);if(g_>=(job.best.get(k)??1e9))continue;job.best.set(k,g_);put(job.heap,{i,j,g:g_,f:g_+Math.hypot(mid(i)-T_.x,mid(j)-T_.y)/CELL,from:o})}}}
const clear_=(a,b)=>{const n=Math.ceil(off(a,b)/1.5);for(let i=1;i<n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,P.r))return false;return true};
/* the next point to walk to, or null for a straight arrow */
function lead(t){
  if(!OPEN(P.x,P.y)||!OPEN(t.x,t.y)||off(P,t)>4000){way=job=null;return null}
  const moved=!way||off(way.t,t)>40;
  if(!job&&(moved||way.lost&&time>again||time-again>4||time<again-4)){again=time+(way?.lost?.6:0);begin_(t)}
  if(job)work();
  if(!way?.pts||off(way.t,t)>400)return null;
  const l=way.pts;let near=1e9;for(let i=0;i<l.length;i++){const d=off(P,l[i]);if(d<near){near=d;way.k=i}}
  way.lost=near>60;if(way.lost)return null;
  let to=null,run=0;for(let i=way.k+1;i<l.length&&run<AHEAD;i++){run+=off(l[i],l[i-1]);if(!clear_(P,l[i]))break;to=l[i]}
  if(to)return to;
  /* a corner is in between: first straight to the middle of the path, then along it */
  const a=l[way.k],b=l[Math.min(way.k+1,l.length-1)],s=off(a,b);if(!s)return b;
  const u=(b.x-a.x)/s,v=(b.y-a.y)/s,k=clamp((P.x-a.x)*u+(P.y-a.y)*v,0,s),q={x:a.x+u*k,y:a.y+v*k};return off(P,q)>2.5?{x:q.x+u*2,y:q.y+v*2}:b}
const wayLeft=()=>{if(!way?.pts)return 0;let n=0;for(let i=way.k+1;i<way.pts.length;i++)n+=off(way.pts[i],way.pts[i-1]);return n};
function chevron(x,y,a,col){
  const c=Math.cos(a),s=Math.sin(a),dot=(f,l,k,w)=>R(g,k,x+c*f-s*l-w/2,y+s*f+c*l-w/2,w,w);
  for(const[k,w]of[['#2b1a22',4],[col,2]])for(let i=0;i<=6;i++){dot(3-i*.85,i*.8,k,w);dot(3-i*.85,-i*.8,k,w)}}
function draw(){
  if(mode==='off'||P.dead||dialog)return;refresh();const t=target&&target.t;if(!t)return;
  const ox=P.x,oy=P.y-8,d=Math.hypot(t.x-ox,t.y-P.y),to=d<44?null:lead(t),e=to||t,a=Math.atan2(e.y-8-oy,e.x-ox);
  if(d<90&&!(to&&wayLeft()>170)){ // close enough: a small bobbing marker on the target itself
    g.globalAlpha=.8;chevron(t.x,t.y-(t.boss||t.boss2?52:32)+Math.sin(time*5)*2,Math.PI/2,'#ffd45e');g.globalAlpha=1;return}
  if(mode==='line'){g.globalAlpha=.6;const l=to&&way?.pts?[P,...way.pts.slice(way.k+1)]:[P,t];let run=0,next=22+(time*14)%8;
    for(let i=1;i<l.length&&run<130;i++){const p=l[i-1],q=l[i],s=off(p,q)||1;for(;next<=run+s&&next<130;next+=8){const k=(next-run)/s;R(g,'#ffd45e',p.x+(q.x-p.x)*k-1,p.y+(q.y-p.y)*k-9,2,2)}run+=s}}
  g.globalAlpha=.75;const r=(mode==='line'?22:24)+Math.sin(time*4)*1.5;chevron(ox+Math.cos(a)*r,oy+Math.sin(a)*r,a,'#ffd45e');g.globalAlpha=1}

/* ---------- tracker marker + quest log ---------- */
const baseTracker=hudTracker;
hudTracker=function(rows,max){ // rows may carry an id as 4th element: the pinned one moves to the top and gets a marker
  const q=mode==='off'?null:active(quests()),i=q?rows.findIndex(r=>r[3]===q.id):-1;
  if(i>=0)rows=[[...rows[i],true],...rows.slice(0,i),...rows.slice(i+1)];
  baseTracker(rows,max)};
const base={press,drawMenu};
press=function(code){
  if(started&&!dialog&&!Object.values(bind).includes(code)){
    if(code==='KeyJ'){openMenu('journal');return}
    if(code==='KeyT'&&!menu){setMode(MODES[(MODES.indexOf(mode)+1)%3]);banner={s:'QUEST GUIDE: '+mode.toUpperCase(),t:0,small:true,col:'#ffd45e'};return}}
  base.press(code)};
drawMenu=function(){
  if(menu!=='journal')return base.drawMenu();
  buttons=[];const list=quests(),cur=active(list);
  const rows=Math.min(list.length,6),[x,y]=frameMenu('QUEST LOG',300,188);
  if(!rows){ctext('NO OPEN QUESTS ON THIS FLOOR.',VW/2,y+70,'#5a3526',null);ctext('TALK TO PEOPLE OR CHECK A BOARD.',VW/2,y+82,'#8a7661',null)}
  list.slice(0,rows).forEach((q,i)=>{const ry=y+28+i*21,on=q===cur;R(g,'#2b1a22',x+10,ry,280,20);R(g,on?'#ffd45e':'#e3c48a',x+11,ry+1,278,18);
    text(q.name,x+16,ry+3,'#2f7f86',null);text(q.note,x+16,ry+12,'#5a3526',null);if(on)text('PINNED',x+284-tw('PINNED'),ry+7,'#b5503c',null);
    buttons.push({x:x+10,y:ry,w:280,h:20,fn:()=>setPin(q.id)})});
  if(list.length>rows)text('+'+(list.length-rows)+' MORE',x+14,y+156,'#8a7661',null);
  ctext('CLICK A QUEST TO PIN IT.  J CLOSES.',VW/2,y+157,'#b5503c',null);
  MODES.forEach((m,i)=>button(x+48+i*70,y+168,64,13,'GUIDE '+m.toUpperCase(),()=>setMode(m),mode===m))};

return{draw,quests,pin:setPin,setMode,lead,get way(){return way},get mode(){return mode},get pinned(){return pin},get target(){return target&&target.t},goal(){refresh();return target&&target.t},current:()=>active(quests()),
  save:()=>({mode,pin}),load(d){mode=MODES.includes(d?.mode)?d.mode:'arrow';pin=typeof d?.pin==='string'?d.pin:null;stamp=-1},reset(){pin=null;stamp=-1}};
})();
