"use strict";
/* guide.js: pinned-quest guide arrow and quest log. Load AFTER skills.js and BEFORE camera.js.
   J opens the quest log (click a quest to pin it). T cycles ARROW / LINE / OFF. Chests are never targets. */
window.Guide=(function(){
const MODES=['arrow','line','off'];
let mode='arrow',pin=null,cache=[],stamp=-1,target=null;
const onF2=()=>!!window.floor2?.state.on;
const nearest=list=>{let best=null,bd=1e18;for(const o of list){const d=(o.x-P.x)**2+(o.y-P.y)**2;if(d<bd){bd=d;best=o}}return best};
const mob=fn=>nearest(boars.filter(b=>!b.dead&&!b.prop&&fn(b)));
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
    for(const q of back)add(q.id,q.name,q.note,q.to);
    return out}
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
  for(const q of[...window.Side?.quests()||[],...window.Returns?.quests()||[]])add(q.id,q.name,q.note,()=>{const o=q.to();return!o?null:o.room||P.x<-8000&&f.folk.includes(o)?person(o):outdoors(o)});
  return out}
/* the pinned quest if it is open on this floor, otherwise the first open one that can have an arrow */
const active=list=>list.find(q=>q.id===pin)||list.find(q=>!q.still)||list[0]||null;
const setMode=m=>{mode=m;save()};
const setPin=id=>{pin=id;stamp=-1;save()};

/* ---------- world layer ---------- */
function refresh(){ // nearest-target search runs 5 times a second, not every frame
  if(time-stamp<.2&&time>=stamp&&target?.floor===onF2())return;
  stamp=time;cache=quests();const q=active(cache),t=window.Depths?.inside()?Depths.goal(q):q&&q.to();target={t,floor:onF2()}}
function chevron(x,y,a,col){
  const c=Math.cos(a),s=Math.sin(a),dot=(f,l,k,w)=>R(g,k,x+c*f-s*l-w/2,y+s*f+c*l-w/2,w,w);
  for(const[k,w]of[['#2b1a22',4],[col,2]])for(let i=0;i<=6;i++){dot(3-i*.85,i*.8,k,w);dot(3-i*.85,-i*.8,k,w)}}
function draw(){
  if(mode==='off'||P.dead||dialog)return;refresh();const t=target&&target.t;if(!t)return;
  const ox=P.x,oy=P.y-8,dx=t.x-ox,dy=t.y-8-oy,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
  if(d<90){ // close enough: a small bobbing marker on the target itself
    g.globalAlpha=.8;chevron(t.x,t.y-(t.boss||t.boss2?52:32)+Math.sin(time*5)*2,Math.PI/2,'#ffd45e');g.globalAlpha=1;return}
  if(mode==='line'){g.globalAlpha=.35;for(let i=22+(time*14)%8;i<Math.min(d-20,130);i+=8)R(g,'#ffd45e',ox+Math.cos(a)*i-1,oy+Math.sin(a)*i-1,2,2)}
  g.globalAlpha=.75;const r=(mode==='line'?22:24)+Math.sin(time*4)*1.5;chevron(ox+Math.cos(a)*r,oy+Math.sin(a)*r,a,'#ffd45e');g.globalAlpha=1}

/* ---------- tracker marker + quest log ---------- */
const baseTracker=hudTracker;
hudTracker=function(rows,max){ // rows may carry an id as 4th element: the pinned one moves to the top and gets a marker
  const q=mode==='off'?null:active(quests()),i=q?rows.findIndex(r=>r[3]===q.id):-1;
  if(i>0)rows=[rows[i],...rows.slice(0,i),...rows.slice(i+1)];
  baseTracker(rows,max);
  if(i>=0){R(g,'#b5503c',4,40,2,5);R(g,'#b5503c',6,41,1,3);R(g,'#b5503c',7,42,1,1)}};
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

return{draw,quests,pin:setPin,setMode,get mode(){return mode},get pinned(){return pin},get target(){return target&&target.t},goal(){refresh();return target&&target.t},current:()=>active(quests()),
  save:()=>({mode,pin}),load(d){mode=MODES.includes(d?.mode)?d.mode:'arrow';pin=typeof d?.pin==='string'?d.pin:null;stamp=-1},reset(){pin=null;stamp=-1}};
})();
