"use strict";
/* gorge.js: side quests of Floor 4. None of them counts kills, and nobody new lives up here: Hessa and Garrick ask for them at The First Landing (brook.js puts them there). Load AFTER camp.js and errands.js, BEFORE camera.js.
   THE TORN SKETCHBOOK (Hessa): three drawings of places, each with a red cross. Find the spot by looking around. No arrow on purpose.
   THE DRY BASINS (Garrick): twelve channel stones at the Old Millrace. Turn them until the spring fills both basins and nothing spills.
   THE DROWNED MOSAIC (Hessa): offered only once the city below has been seen, so it can never give the hidden way away. Cross every tile once, in one go.
   floor4.js calls spot, scene, flat, draw, quests and safe. Quest objects are there from ACCEPT until the turn-in; what stays afterwards is a thank-you. */
window.Gorge=(function(){
const f2=window.floor2,F=Floor4,O='#2b1a22',near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r;
const[SMITH,TRADER]=Camp.folk,STALL=F.stall,ANVIL=F.anvil;
const note_=(n,o,name)=>({...n,x:o.x,y:o.y,name}),FROM_H=note_(TRADER,F.hessa,'Hessa'),FROM_G=note_(SMITH,F.garrick,'Garrick');
const blank=()=>({sketch:{s:'none',page:0},basin:{s:'none'},mosaic:{s:'none'}});
let S=blank();
const is=(q,...l)=>l.includes(S[q].s),say=(s,col='#ffd45e')=>{banner={s,t:0,small:true,col}};
const grant=items=>{Object.entries(items).forEach(([k,n],i)=>{inv[k]=(inv[k]||0)+n;num(P.x,P.y+8+i*9,'+'+n+' '+ITEMS[k].name,'#fff3d6')})};
function reward(marks,xp,items={}){coins+=marks;num(P.x,P.y-42,'+'+marks+' MARKS','#ffd45e');grant(items);sfx.up();gain(xp);save()}

/* ---------- THE TORN SKETCHBOOK ---------- */
/* o: what is drawn. x, y: the cross, in tiles */
const PAGES=[{o:'cairn',x:110.5,y:88.9,tin:{moonbloom:3}},{o:'boat',x:16.4,y:107,tin:{hushsilver:3}},{o:'red',x:123.8,y:55.4,tin:{lampsilk:3}}].map(p=>({...p,...F.at(p.x,p.y)}));
/* every place that looks like it could be in a drawing lets you search, so the prompt gives nothing away */
const SIGHTS=[[110.5,87],[17,104],[126.6,54.4],[34,74],[76,72]].map(p=>F.at(...p)),DIG=17;let holes=[];
function search(){P.state='idle';dust(P.x,P.y+4,12,'#8a6a4a');beep(150,.12,'square',.05,-60);const p=PAGES[S.sketch.page],d=Math.hypot(P.x-p.x,P.y-p.y);holes.push({x:P.x,y:P.y+3,t:40});
  if(d>DIG){say(d<44?'SO CLOSE. LOOK AT THE DRAWING AGAIN':'NOTHING HERE','#c3beba');return}
  S.sketch.page++;grant(p.tin);sparks(p.x,p.y-4,26,['#ffe9a0','#fff'],110);sfx.up();
  if(S.sketch.page>=PAGES.length){S.sketch.s='ready';say('ALL THREE TINS FOUND. BACK TO THE CRATE')}else say('A TIN UNDER THE STONES! '+S.sketch.page+'/3');save()}
let cards={};
function card(i){if(cards[i])return cards[i];const p=PAGES[i],w=74,h=58,[c,x]=mk(w,h),k=.5,A=F.art;if(!A)return null;const q=F.at(...{cairn:[110.5,86.8],boat:[16.4,104.4],red:[126,53.6]}[p.o]);R(x,O,0,0,w,h);
  const X=a=>w/2+(a-q.x)*k,Y=b=>h/2+(b-q.y)*k,put=(im,a,b)=>{const W=Math.round(im.width*k),H=Math.round(im.height*k);x.drawImage(im,Math.round(X(a)-W/2),Math.round(Y(b)-H),W,H)};
  for(let b=1;b<h-1;b++)for(let a=1;a<w-1;a++){const r=F.read(q.x+(a-w/2)/k,q.y+(b-h/2)/k),cliff=r.g>0,wet=r.a<.5;R(x,cliff?r.g<.35?'#5a3a2c':(a+b)%4?'#c9ab7c':'#a98656':wet?(b+(Math.sin(a*.4)*1.5|0))%5?'#dccba4':'#a08a6a':'#f3e6c4',a,b)}      // cliffs hatched, water in waves
  x.save();x.beginPath();x.rect(1,1,w-2,h-2);x.clip();
  for(const q_ of F.marks[p.o]){const c_=F.at(...q_);put(A[p.o],c_.x,c_.y)}if(p.o==='boat')for(let i=0;i<7;i++){const c_=F.at(16.4,104+i*.36);R(x,'#7a5a42',Math.round(X(c_.x)-5),Math.round(Y(c_.y)),10,3)}if(p.o==='cairn'){const c_=F.at(110.5,87.3);put(A.slab,c_.x,c_.y)}
  x.globalAlpha=1;x.restore();const im=x.getImageData(1,1,w-2,h-2),d=im.data;for(let n=0;n<d.length;n+=4){const l=(d[n]*.4+d[n+1]*.4+d[n+2]*.2)/255;d[n]=74+l*170;d[n+1]=52+l*176;d[n+2]=44+l*152}x.putImageData(im,1,1);      // the whole drawing in brown ink
  const a=Math.round(X(p.x)),b=Math.round(Y(p.y));for(let i=-3;i<=3;i++)for(const s of[-1,1])R(x,'#c0302f',a+i,b+i*s,2,2);return cards[i]=c}

/* ---------- THE DRY BASINS ---------- */
/* sides: 1 up, 2 right, 4 down, 8 left. HOME is the shape of each stone when it is right, START how far it is turned at the beginning. Checked by script */
const HOME=[6,12,6,10,13,3,9,6,3,10,10,9],START=[1,3,2,1,2,1,2,3,2,1,1,2],CW=4,CH=3,Q=27,MILL=F.yard,GX=MILL.x-CW*Q/2,GY=MILL.y-CH*Q/2+4;
const turnBy=(m,n)=>{for(;n-->0;)m=(m<<1|m>>3)&15;return m},cellAt=(x,y)=>{const i=Math.floor((x-GX)/Q),j=Math.floor((y-GY)/Q);return i<0||j<0||i>=CW||j>=CH?-1:j*CW+i};
const SPRING={x:GX-Q/2,y:GY+Q*1.5},BASIN=[0,1].map(j=>({x:GX+CW*Q+Q/2,y:GY+Q*(j+.5)}));
let turns=[...START],run_={wet:[],leaks:[],full:[false,false]},spin=Array(12).fill(0),calm=0;
function flow(m){const wet=new Set(),leaks=[],full=[false,false],q=[];if(m[4]&8){wet.add(4);q.push(4)}else leaks.push([4,8]);
  while(q.length){const c=q.pop(),i=c%CW,j=c/CW|0;for(const[b,a,d,o]of[[1,0,-1,4],[2,1,0,8],[4,0,1,1],[8,-1,0,2]]){if(!(m[c]&b))continue;if(c===4&&b===8)continue;const x=i+a,y=j+d;
    if(x===CW&&y<2&&b===2){full[y]=true;continue}if(x<0||y<0||x>=CW||y>=CH||!(m[y*CW+x]&o)){leaks.push([c,b]);continue}const n=y*CW+x;if(!wet.has(n)){wet.add(n);q.push(n)}}}
  return{wet:[...wet],leaks,full}}
const shapes=()=>HOME.map((m,i)=>turnBy(m,turns[i])),reflow=()=>{run_=flow(shapes())},solved=()=>run_.full.every(Boolean)&&!run_.leaks.length;
function twist(c){P.state='idle';turns[c]=(turns[c]+1)%4;spin[c]=1;beep(170,.12,'square',.045,-40);dust(P.x,P.y+3,4,'#b19b7c');const n=run_.wet.length;reflow();if(run_.wet.length>n)beep(620,.16,'sine',.04,260);calm=0}
function pour(dt){spin=spin.map(v=>Math.max(0,v-dt*7));if(!is('basin','active'))return;if(!near(MILL,300)){turns=[...START];reflow();return}
  if(solved()&&(calm+=dt)>.9){calm=0;S.basin.s='ready';save();P.state='idle';const h=[P.x,P.y-8];Scenes.play([{wait:.2},{pan:[BASIN[0].x-20,BASIN[0].y+10],t:.7},{run(){sfx.up();for(const b of BASIN)sparks(b.x,b.y-6,20,['#a9dcd8','#fff'],90)}},{wait:.4},
    {say:[null,'Both basins fill to the brim, and not a drop goes over the side.']},{say:[null,'The water is cold enough to hurt. Garrick will want to hear about this.']},{pan:h,t:.7}],()=>say('LEAVE WORD AT THE ANVIL'))}}

/* ---------- THE DROWNED MOSAIC ---------- */
/* 5 x 5 tiles, four of them broken. From the star there is exactly one way to cross all the others once (searched by script). Search again if you change a hole */
const N=5,M=20,GONE=['0,2','1,4','2,1','2,4'],FIRST='2,0',MID=F.court,MX=MID.x-N*M/2,MY=MID.y-N*M/2,TILES=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(!GONE.includes(i+','+j))TILES.push(i+','+j);
let path=[],off=0;                                      // off: the short flash after a mistake
const tileAt=(x,y)=>{const a=(x-MX)/M,b=(y-MY)/M,i=Math.floor(a),j=Math.floor(b);if(a<-.15||b<-.15||a>N+.15||b>N+.15)return'out';const e=.17,u=a-i,v=b-j;return u<e||u>1-e||v<e||v>1-e||i<0||j<0||i>=N||j>=N?'':i+','+j};
function fail(){if(path.length>1){off=.5;beep(200,.3,'sine',.06,-90)}path=[]}
function tread(dt){off=Math.max(0,off-dt);if(!is('mosaic','active'))return;const t=tileAt(P.x,P.y+1);if(!t)return;
  if(!path.length){if(t===FIRST){path=[t];beep(330,.2,'sine',.05,40)}return}
  const last=path[path.length-1];if(t===last)return;const[a,b]=t.split(','),[c,d]=last.split(',');
  if(t==='out'||GONE.includes(t)||path.includes(t)||Math.abs(a-c)+Math.abs(b-d)!==1)return fail();
  path.push(t);beep(330*2**([0,2,4,7,9][path.length%5]/12+(path.length/5|0)/3),.25,'sine',.05,10);
  if(path.length===TILES.length){S.mosaic.s='ready';save();P.state='idle';const h=[P.x,P.y-8];Scenes.play([{wait:.3},{run(){shake=4;sfx.up();for(const t of TILES){const[i,j]=t.split(',').map(Number);sparks(MX+(i+.5)*M,MY+(j+.5)*M,3,['#9ff5e4','#fff'],50)}}},{wait:.5},
    {say:[null,'Every tile is lit. Together they are a picture of this city, seen from above, with small gold figures on all the roofs.']},{say:[null,'Each figure looks up, and each one holds a lantern. They were not afraid when the water came. They were waving.']},{pan:h,t:.5}],()=>say('HESSA SHOULD HEAR THIS. BACK TO THE CRATE'))}}

/* ---------- what they ask for ---------- */
const JOBS=[
  {id:'sketch',at:'stall',npc:FROM_H,label:'SKETCHBOOK',open:()=>true,
    ask:['I drew this floor from the top of the stairs, and the wind took three pages!','Before that I had hidden a tin at every place I drew. The red cross shows where.','You can keep what is in the tins. I only want to know the drawings were any good.'],
    yes:'Here, this is the first page. Match it with what you see, and search at the cross.',
    thanks:['You found all three? Then I can draw! Nobody at the camp would tell me.','I am going to do one of you next. Hold still. No, stiller than that.'],done:()=>reward(650,900,{gpotion:2,moonbloom:4})},
  {id:'basin',at:'anvil',npc:FROM_G,label:'DRY BASINS',open:()=>true,
    ask:['Good steel wants cold, still water. There is a spring at the Old Millrace, down in the far south-east.','Whoever ran the mill cut channels in the yard to fill two basins. Every stone has been turned the wrong way.','Set them right, and do not let any of it spill. I will carry the water myself.'],
    yes:'Stand on a stone to turn it. The water shows you how far it gets.',
    thanks:['I heard it from here. Both basins, and not a drop on the flagstones.','Coldest water I ever put steel in. Listen to it sing! Take these, you earned them.'],done:()=>reward(700,900,{hushsilver:5,ironbark:5,briarsteel:4})},
  {id:'mosaic',at:'stall',npc:FROM_H,label:'THE MOSAIC',open:()=>F.state.seen.includes('under'),
    ask:['You came back up smelling of river. You found where it all goes, did you not?','My grandmother had a song about a floor of tiles that lights up under your feet.','Walk it all in one go, and never step on the same tile twice. If it is really down there, will you try?'],
    yes:'It starts at the star. The song does not say where it ends!',
    thanks:['It lit up? All of it?','Waving. They were waving. All this time I sang it as a sad song. Thank you.'],done(){f2.save().points++;reward(900,1000,{hushsilver:4,lampsilk:4});say('GAINED A TRAINING POINT')}}];
const state=j=>{const s=S[j.id].s;return s==='none'?j.open()?'offer':'':s==='ready'?'ready':''},jobAt=p=>JOBS.find(j=>j.at===p&&state(j)==='ready')||JOBS.find(j=>j.at===p&&state(j));
const mark=p=>{const j=jobAt(p);return j&&(F.state.seen.includes(p)||state(j)==='ready')?state(j)==='ready'?'?':'!':''};
/* Hessa and Garrick ask here first, once you have met them. open() is what they normally do */
function talk(p,open){const j=jobAt(p);if(!j)return false;const ready=state(j)==='ready';
  startTalk(j.npc,[ready?'Is it done?':p==='stall'?'Can I ask you for something? It is not a big thing. It is a medium thing.':'Before you go. There is a job I cannot do from behind an anvil.'],{choices:[ready?'YES':'GO ON',p==='stall'?'TRADE':'FORGE'],pick:i=>{
    if(i===1){dialog=null;open();return}
    if(ready){startTalk(j.npc,j.thanks,{end:()=>{if(S[j.id].s!=='ready')return;S[j.id].s='done';j.done()}});return}
    startTalk(j.npc,j.ask,{choices:['ACCEPT','LATER'],pick:k=>{if(k){dialog=null;return}
      S[j.id].s='active';if(j.id==='basin'){turns=[...START];reflow()}path=[];f2.state.enemies=f2.state.enemies.filter(e=>!e.f3||e.boss2||!safe(e.x,e.y,30));boars=f2.state.enemies;window.Guide?.pin('f4:x_'+j.id);save();sfx.up();startTalk(j.npc,[j.yes])}})}});
  return true}

/* ---------- things to use, and quiet places while you think ---------- */
function spot(){
  if(is('basin','active')){const c=cellAt(P.x,P.y);if(c>=0)return{o:{x:P.x,y:P.y},dy:38,s:'TURN',fn:()=>twist(c)}}
  if(is('sketch','active')&&F.outdoors()&&SIGHTS.some(o=>near(o,86)))return{o:P,dy:44,s:'SEARCH',fn:search};
  return null}
const SAFE=[{id:'basin',x:MILL.x,y:MILL.y,r:150,name:'THE OLD MILLRACE'},{id:'mosaic',x:MID.x,y:MID.y,r:104,name:'THE DROWNED MOSAIC'}];
const safe=(x,y,more=0)=>SAFE.find(s=>is(s.id,'active')&&Math.hypot(x-s.x,y-s.y)<s.r+more);

const base={update,drawHUD};
update=function(dt){base.update(dt);if(!F.inside()||dialog||menu||P.dead||f2.state.fade||hitstop>0)return;holes=holes.filter(h=>(h.t-=dt)>0);if(F.outdoors())pour(dt);else tread(dt)};
drawHUD=function(){base.drawHUD();if(!started||menu||dialog||P.dead||!is('sketch','active')||!F.outdoors())return;const c=card(S.sketch.page);if(!c)return;const x=VW-c.width-4,y=82;g.drawImage(c,x,y);ctext('PAGE '+(S.sketch.page+1)+' OF 3',x+c.width/2,y+c.height+3,'#fff8e7',O)};

/* ---------- pictures ---------- */
const WATER=['#2f7f92','#5fb0ae','#cfece6'];
function channel(c,m,wet){const i=c%CW,j=c/CW|0,k=spin[c]>0?Math.sin(time*50)*1:0,x=Math.round(GX+i*Q+k),y=Math.round(GY+j*Q),h=Q>>1;R(g,O,x,y,Q,Q);R(g,ST[2],x+1,y+1,Q-2,Q-2);R(g,ST[3],x+1,y+1,Q-2,2);R(g,ST[3],x+1,y+1,2,Q-2);R(g,ST[0],x+1,y+Q-3,Q-2,2);
  const arm=(col,w)=>{R(g,col,x+h-w,y+h-w,w*2+1,w*2+1);if(m&1)R(g,col,x+h-w,y+1,w*2+1,h);if(m&2)R(g,col,x+h,y+h-w,Q-h-1,w*2+1);if(m&4)R(g,col,x+h-w,y+h,w*2+1,Q-h-1);if(m&8)R(g,col,x+1,y+h-w,h,w*2+1)};
  arm('#3f2f28',5);arm(wet?WATER[0]:'#5a4638',4);if(!wet)return;arm(WATER[1],2);const t=(time*16+c*5)%8;for(const[b,a,d]of[[1,0,-1],[2,1,0],[4,0,1],[8,-1,0]])if(m&b)R(g,WATER[2],x+h+a*(3+t),y+h+d*(3+t),2,2)}
const ST=['#6a625c','#8b8278','#a59c90','#c6bdae'];
function pool(b,full,v){const x=Math.round(b.x),y=Math.round(b.y);const h=Q>>1;R(g,ST[0],x-h,y-h,Q,Q);R(g,ST[3],x-h+1,y-h+1,Q-2,Q-2);R(g,ST[2],x-h+2,y-h+3,Q-3,Q-4);R(g,O,x-h+4,y-h+4,Q-8,Q-8);R(g,'#4a4038',x-h+5,y-h+5,Q-10,Q-10);R(g,'#332a26',x-h+5,y-h+5,Q-10,3);if(!full)return;R(g,WATER[0],x-h+5,y-h+6,Q-10,Q-11);R(g,WATER[1],x-h+7,y-h+8,Q-14,Q-15);R(g,WATER[2],x-4+Math.sin(time*2+v)*2,y-1,5,1);R(g,'#fff',x+2,y+2,2,1)}
/* lies on the ground, under everyone */
function flat(cx,cy){
  if(!F.outdoors()){
    if(MX>cx+VW||MX+N*M<cx||MY>cy+VH||MY+N*M<cy)return;const all=is('mosaic','ready','done');R(g,'#2a4350',MX-8,MY-8,N*M+16,N*M+16);R(g,'#c3d5cd',MX-7,MY-7,N*M+14,N*M+14);R(g,'#7b9599',MX-6,MY-5,N*M+12,N*M+11);for(let n=0;n<N*M+8;n+=8)for(const[a,b]of[[MX-5+n,MY-6],[MX-5+n,MY+N*M+2],[MX-6,MY-5+n],[MX+N*M+2,MY-5+n]])R(g,n%16?'#3f7f86':'#d9b25a',a,b,4,4);R(g,'#2a4350',MX-1,MY-1,N*M+2,N*M+2);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=i+','+j,x=Math.round(MX+i*M),y=Math.round(MY+j*M);if(GONE.includes(k)){R(g,'#182c3a',x+1,y+1,M-2,M-2);R(g,'#2c4656',x+4,y+5,7,5);R(g,'#2c4656',x+11,y+12,6,4);continue}
      const on=all||path.includes(k),end=!all&&path[path.length-1]===k,bad=off>0&&!on;R(g,on?'#1f7f86':bad?'#7a4450':'#3a5866',x+1,y+1,M-2,M-2);R(g,on?'#4fc8bc':bad?'#9a5a62':'#54788a',x+2,y+2,M-5,M-5);
      const c=on?'#e8fffa':'#8fb0ba',q=(i*3+j*5)%4;if(k===FIRST){for(let n=-6;n<=6;n++){const w=6-Math.abs(n);R(g,'#ffd45e',x+11-(w>>1),y+11+n,w|1,1);R(g,'#ffd45e',x+11+n,y+11-(w>>1),1,w|1)}}else if(q===0){R(g,c,x+6,y+10,10,2);R(g,c,x+10,y+6,2,10)}else if(q===1){disc(g,c,x+11,y+11,5);disc(g,on?'#4fc8bc':'#54788a',x+11,y+11,3)}else if(q===2)for(let n=0;n<4;n++)R(g,c,x+5+n*3,y+8+(n%2)*4,3,3);else{R(g,c,x+7,y+7,8,8);R(g,on?'#4fc8bc':'#54788a',x+9,y+9,4,4)}
      if(end){g.globalAlpha=.4+.3*Math.sin(time*6);R(g,'#fff',x+1,y+1,M-2,2);R(g,'#fff',x+1,y+M-3,M-2,2);R(g,'#fff',x+1,y+1,2,M-2);R(g,'#fff',x+M-3,y+1,2,M-2);g.globalAlpha=1}}
    return}
  for(const h of holes){g.globalAlpha=Math.min(.7,h.t);disc(g,'#4a3426',h.x,h.y,7,3);disc(g,'#8a6d52',h.x+6,h.y+1,3,2);g.globalAlpha=1}
  if(MILL.x<cx-130||MILL.x>cx+VW+130||MILL.y<cy-90||MILL.y>cy+VH+90)return;
  const full=is('basin','ready','done'),idle=is('basin','none'),m=full?HOME:shapes(),r=idle?{wet:[],leaks:[],full:[false,false]}:full?{wet:HOME.map((_,i)=>i),leaks:[],full:[true,true]}:run_;
  {const x=Math.round(GX),y=Math.round(GY),w=CW*Q,h=CH*Q;R(g,O,x-Q-6,y-6,w+Q*2+12,h+12);R(g,ST[2],x-Q-5,y-5,w+Q*2+10,h+10);R(g,ST[3],x-Q-5,y-5,w+Q*2+10,2);R(g,ST[0],x-Q-5,y+h+3,w+Q*2+10,2);      // one kerb around everything, so that spring, channels and basins read as one piece of masonry
   for(const[a,b]of[[x-Q,y],[x-Q,y+Q*2],[x+w,y+Q*2]]){R(g,ST[1],a,b,Q,Q);R(g,ST[0],a,b,Q,1);R(g,ST[0],a+(b>y?9:15),b,1,Q);R(g,'#6a9648',a+4,b+Q-5,7,2);R(g,'#4f7a3e',a+16,b+5,5,2)}
   /* the leat: from under the mill wheel to the spring */
   const lx=x-Q/2-4|0;for(let n=0;n<3;n++){}R(g,O,lx-4,y-32,17,33+Q);R(g,ST[2],lx-3,y-32,15,32+Q);R(g,WATER[0],lx,y-32,9,33+Q);R(g,WATER[1],lx+2,y-32,5,33+Q);for(let n=0;n<5;n++)R(g,WATER[2],lx+2+n%2*3,y-31+(time*20+n*12)%(30+Q),1,4);
   pool({x:x-Q/2,y:y+Q*1.5},true,2);R(g,WATER[0],x-6,y+Q*1.5-4,8,9);R(g,WATER[1],x-6,y+Q*1.5-2,8,5)}
  m.forEach((q,i)=>channel(i,q,r.wet.includes(i)));BASIN.forEach((b,i)=>pool(b,r.full[i],i));
  for(const[c,b]of r.leaks){const i=c%CW,j=c/CW|0,a=b===2?1:b===8?-1:0,d=b===4?1:b===1?-1:0,x=GX+(i+.5)*Q+a*Q*.5,y=GY+(j+.5)*Q+d*Q*.5;g.globalAlpha=.55;disc(g,WATER[1],x+a*3,y+d*3,6,4);g.globalAlpha=1;for(let n=0;n<4;n++){const k=(time*2.2+n*.25)%1;R(g,WATER[2],x+a*k*9+Math.sin(n*2.4)*5,y+d*k*7+Math.cos(n*1.9)*3-Math.sin(k*3.14)*5,2,2)}}}
/* marks over the two of them */
function draw(){if(dialog||!F.outdoors())return;for(const[p,o,h]of[['stall',FROM_H,38],['anvil',FROM_G,38]]){const m=mark(p);if(m&&near(o,300)&&!near(o,28))ctext(m,o.x,o.y-h+Math.sin(time*3)*1.5,'#ffd45e',O,2)}}

/* ---------- goals ---------- */
function quests(){const out=[],up=F.outdoors(),add=(id,name,note,row,v,to)=>out.push({id:'f4:x_'+id,name,note,row,v,to:to||(()=>null),still:!to});
  if(is('sketch','active')&&up)add('sketch','THE TORN SKETCHBOOK','FIND THE PLACE IN THE DRAWING - NO ARROW','SKETCHBOOK',S.sketch.page+'/3');
  if(is('sketch','ready')&&up)add('sketch','THE TORN SKETCHBOOK','TELL HESSA AT THE FIRST LANDING','BACK TO HESSA','',()=>FROM_H);
  if(is('basin','active')&&up)add('basin','THE DRY BASINS','FILL BOTH, AND LET NOTHING SPILL','BASINS',run_.full.filter(Boolean).length+'/2',()=>near(MILL,100)?null:MILL);
  if(is('basin','ready')&&up)add('basin','THE DRY BASINS','TELL GARRICK AT THE FIRST LANDING','BACK TO GARRICK','',()=>FROM_G);
  if(is('mosaic','active'))add('mosaic','THE DROWNED MOSAIC',up?'IT LIES IN THE CITY BELOW':'FROM THE STAR, EVERY TILE ONCE','MOSAIC',up?'':path.length+'/'+TILES.length,up?null:()=>near(MID,90)?null:MID);
  if(is('mosaic','ready')&&up)add('mosaic','THE DROWNED MOSAIC','TELL HESSA AT THE FIRST LANDING','BACK TO HESSA','',()=>FROM_H);
  return out}

/* ---------- save: one optional block. Turned stones and lit tiles are not kept ---------- */
function load(d){S=blank();holes=[];path=[];off=0;calm=0;turns=[...START];reflow();const ok=['none','active','ready','done'];for(const k in S)if(ok.includes(d?.[k]?.s))S[k].s=d[k].s;
  S.sketch.page=clamp(d?.sketch?.page|0,0,PAGES.length);if(S.sketch.s==='active'&&S.sketch.page>=PAGES.length)S.sketch.s='ready'}
reflow();
return{folk:[FROM_G,FROM_H],ready:p=>JOBS.some(j=>j.at===p&&state(j)==='ready'),talk,spot,safe,flat,draw,quests,load,save:()=>JSON.parse(JSON.stringify(S)),reset:()=>load(null),get state(){return S},get path(){return path},get turns(){return turns},twist,flow,shapes,turnBy,HOME,START,pages:PAGES,sights:SIGHTS,mill:MILL,grid:{x:GX,y:GY,q:Q},mosaic:{x:MX,y:MY,m:M,n:N,gone:GONE,first:FIRST},
  get lights(){return F.under()?[[MID.x,MID.y,90]]:[]}};
})();
