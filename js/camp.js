"use strict";
/* camp.js: LANTERN CAMP, the small town where Floor 3 begins, and the material exchange. Load AFTER labyrinth.js and BEFORE camera.js.
   floor3.js calls build, scene and spot. The two people in it are not new: Garrick and Hessa moved up from Mossbell (see `moved` in floor2.js).
   All positions are in Floor 3 tiles. */
window.Camp=(function(){
const f2=window.floor2,O='#2b1a22',at=(x,y)=>({x:-20000+x*T,y:y*T}),near=(o,r)=>Math.hypot(P.x-o.x,P.y-o.y)<r;
const who=(name,x,y)=>({name,sprite:f2.people.find(p=>p.name===name).sprite,dir:'down',walking:false,...at(x,y)});
const SMITH=who('Garrick',49.4,159.1),TRADER=who('Hessa',70.6,159.2),FOLK=[SMITH,TRADER];
const FIRE=at(63.8,155.8),POST=at(66.8,161.6),LAMPS=[[46.6,163.4],[53.4,163.4],[66.4,164],[73.2,164]].map(([x,y])=>at(x,y));

/* ---------- pictures ---------- */
/* Mossbell's house, built from dark timber, with the forest growing on its roof */
function cottage(w,v){const c=makeHouse(w,'#4a5f4c','#5f7a58','#33463a'),x=c.getContext('2d');let s=17+v*31;const r=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<70;i++){const a=4+r()*(w-10),b=11+r()*30,d=x.getImageData(a|0,b|0,1,1).data;if(d[3]&&d[1]>d[0])R(x,['#6f9a52','#3b5733','#86ad5c'][i%3],a,b,2+r()*5,1+r()*2)}
  for(let i=0;i<12;i++)R(x,i%2?'#4d6b3c':'#3b5733',6+r()*(w-16),82+r()*3,4+r()*4,3);return c}
/* open on the front: a roof on four posts over the fire and the tools */
function smithy(){const[c,x]=mk(86,74);R(x,O,6,26,74,40);R(x,'#4a3a32',7,27,72,38);for(let i=0;i<72;i+=9)R(x,'#3a2d28',7+i,27,1,38);
  R(x,O,12,34,30,30);R(x,'#77727f',13,35,28,28);for(let y=41;y<62;y+=7)R(x,'#5c5864',13,y,28,1);R(x,O,18,45,18,15);                    // the forge itself; its fire is drawn live
  for(const[i,h]of[[49,12],[56,16],[63,10],[70,14]]){R(x,O,i-1,34,5,h+2);R(x,i%2?'#c9d1dc':'#a9b2c0',i,35,3,h);R(x,'#8c5a32',i,35+h-3,3,3)}R(x,'#7c4f34',46,33,30,2);
  for(const i of[3,78]){R(x,O,i,24,6,50);R(x,'#6b4a35',i+1,25,4,48);R(x,'#8a6246',i+1,25,1,48)}
  for(let y=0;y<27;y++){const k=Math.max(0,Math.round((14-y)*1.2));R(x,O,k,y,86-k*2,1);R(x,y%6===0?'#33463a':y%6<3?'#5f7a58':'#4a5f4c',k+1,y,84-k*2,1)}R(x,O,0,26,86,2);
  R(x,O,20,0,14,5);R(x,'#77727f',21,0,12,4);for(let i=0;i<34;i++)R(x,['#6f9a52','#3b5733','#86ad5c'][i%3],16+(i*37)%52,3+(i*13)%21,3+i%4,2);return c}
/* Hessa's: bottles, herbs and rolled pelts under a green awning */
function stall(){const[c,x]=mk(62,54);for(const i of[3,55]){R(x,O,i,12,5,42);R(x,'#6b4a35',i+1,13,3,40)}R(x,'#3f3330',8,16,47,20);R(x,'#6b4a35',8,26,47,2);
  ['#e4574a','#7fe3f0','#f0b541','#a5e27a','#c98af0'].forEach((k,i)=>{const a=11+i*9;R(x,O,a,18,6,8);R(x,k,a+1,20,4,5);R(x,'#f6efe0',a+2,17,2,2)});for(let i=0;i<5;i++){R(x,'#4d6b3c',12+i*9,28,4,5);R(x,'#86ad5c',13+i*9,28,1,4)}
  R(x,O,0,35,62,16);R(x,'#7c5a42',1,36,60,14);R(x,'#9b7654',1,36,60,3);for(const i of[13,26,39,50])R(x,'#5a4030',i,39,1,11);for(const[a,k]of[[6,'#a9b2b8'],[18,'#8c6a45'],[44,'#a9b2b8']]){R(x,O,a,31,11,5);R(x,k,a+1,32,9,3);disc(x,'#f6efe0',a+9,33,1,1)}
  R(x,O,0,1,62,14);for(let i=0;i<10;i++){const k=i%2?'#e8e2c8':'#4f7d64';R(x,k,1+i*6,2,6,11);disc(x,k,4+i*6,13,2,2)}R(x,'#ffffff55',1,2,60,2);return c}
function anvil(){const[c,x]=mk(24,18);R(x,O,7,9,10,9);R(x,'#6b4a35',8,10,8,7);R(x,O,2,1,20,7);R(x,'#8c8a94',3,2,18,4);R(x,'#c3beba',3,2,18,1);R(x,O,9,7,6,3);return c}
function crates(){const[c,x]=mk(34,30);for(const[a,b,w]of[[0,13,17],[17,14,16],[7,0,16]]){R(x,O,a,b,w,16);R(x,'#a8713f',a+1,b+1,w-2,14);R(x,'#c08a4e',a+1,b+1,w-2,3);R(x,'#7c4f34',a+1,b+8,w-2,1)}R(x,'#a8ecf0',12,3,5,3);return c}
function wood(){const[c,x]=mk(40,22);for(const[a,b]of[[1,12],[10,12],[19,12],[28,12],[6,4],[15,4],[24,4]]){disc(x,O,a+5,b+4,5,5);disc(x,'#c09a6a',a+5,b+4,4,4);disc(x,'#8c6a45',a+5,b+4,2,2)}return c}
function seat(){const[c,x]=mk(30,11);R(x,O,0,1,30,9);R(x,'#66523f',1,2,28,7);R(x,'#8a6e52',1,2,28,2);R(x,'#4d6b3c',5,2,6,1);return c}
function post(){const[c,x]=mk(22,40);R(x,O,8,8,6,32);R(x,'#7c4f34',9,9,4,30);R(x,O,0,15,22,5);R(x,'#7c4f34',1,16,20,3);disc(x,O,11,20,7,9);disc(x,'#dcbf7a',11,20,6,8);R(x,'#b99a58',6,18,11,1);R(x,'#b99a58',6,24,11,1);disc(x,O,11,6,5,5);disc(x,'#dcbf7a',11,6,4,4);return c}
function lamp(){const[c,x]=mk(12,40);R(x,O,4,10,4,30);R(x,'#6b4a35',5,11,2,28);R(x,O,1,0,10,12);R(x,'#ffc25a',2,2,8,8);R(x,'#fff0b8',4,4,4,4);R(x,O,0,0,12,3);return c}

/* floor3.js, once, on the first visit */
function build(prop){
  const put=(img,x,y,bw,bh)=>{const o=at(x,y);prop(img,o.x,o.y,bw,bh)};
  put(cottage(84,1),43.8,158,70,40);put(cottage(88,2),77,158,74,40);put(smithy(),50.4,157.8,78,30);put(stall(),71.2,158.5,58,16);
  put(anvil(),51.9,159.6,20,8);put(wood(),46.3,161.4,36,9);put(crates(),74.6,160.6,32,12);put(seat(),66.6,155.6,28,6);put(seat(),64.2,158.3,28,6);put(post(),66.8,161.6,10,6);
  for(const o of LAMPS)prop(lamp(),o.x,o.y,5,4)}
function scene(list,lights,glows,see){
  const F=at(50.4,157.8);
  if(see(F.x,F.y,90)){lights.push([F.x-16,F.y-20,110]);list.push({y:F.y+1,d(){const k=(time*6|0)%2;R(g,'#e4574a',F.x-24,F.y-27,16,13);R(g,k?'#ffd45e':'#ff9b3a',F.x-21,F.y-23,10,9);R(g,'#fff0b8',F.x-18+k,F.y-20,4,5);R(g,'#c0392b',F.x-24,F.y-16,16,2)}});
    if(Math.random()<.06)parts.push({x:F.x-15,y:F.y-70,vx:rand(-3,3),vy:-10,g:-3,t:0,life:1.6,c:'#8a8590',s:2})}
  for(const[x,y]of[[43.8,157],[77,157],[71.2,158.5]]){const o=at(x,y);if(see(o.x,o.y,90))lights.push([o.x,o.y-18,104])}
  for(const o of LAMPS)if(see(o.x,o.y)){lights.push([o.x,o.y-34,84]);glows.push({x:o.x,y:o.y-14,col:'255,190,90'})}
  /* small lanterns on a line between two posts */
  for(const[a,b]of[[LAMPS[0],LAMPS[1]],[LAMPS[2],LAMPS[3]]])if(see((a.x+b.x)/2,a.y,120))list.push({y:a.y+.1,d(){const w=b.x-a.x;for(let i=0;i<=w;i+=3){const y=a.y-37+Math.sin(i/w*Math.PI)*9;R(g,O,a.x+i,y,3,1);if(i%27===12){R(g,O,a.x+i-2,y+1,6,7);R(g,['#ffb45e','#ffd45e'][i%2],a.x+i-1,y+2,4,5);R(g,'#fff0b8',a.x+i,y+3,2,2)}}}});
  for(const n of FOLK)if(see(n.x,n.y)){n.dir=near(n,46)?face(Math.atan2(P.y-n.y,P.x-n.x)):'down';list.push({y:n.y,d(){shadow(n.x,n.y,6);const im=n.sprite[n.dir][0];g.drawImage(im,Math.round(n.x-im.width/2),Math.round(n.y-im.height+2))}})}}

/* ---------- talk ---------- */
const turn={};
const next=(id,l)=>l[(turn[id]=((turn[id]??-1)+1))%l.length];
const beat=()=>window.Labyrinth?.state.boss,open=()=>Floor3.state.boss;
function talk(n){if(Floor3.state.seen.includes('met_'+n.name)&&Errands.talk(n,()=>chat(n)))return;chat(n)}      // side quests come first (errands.js)
function chat(n){
  const smith=n===SMITH,first=!Floor3.state.seen.includes('met_'+n.name);let lines;
  if(first){Floor3.state.seen.push('met_'+n.name);save();lines=smith?['You cleared the stairs, so we came up after you. Brannoc says the anvil is mine now.','Everything he makes, I can make here.']:['Somebody had to sell potions up here. It may as well be me!','Too much of one thing in your bag? I swap materials, from any floor.']}
  else lines=[smith?next('s',[beat()?'The fog is thinner since you came back up. I can see my own hammer.':open()?'The pass is open? Then there is good ore in those ruins. Bring me some.':'Hushsilver grows in the forest too. Look for a pale shine beside the paths.','Cut it with ironbark or hide and the silver goes further.','Hear that? No, neither do I. That is how you know the silver is good.'])
    :next('t',[beat()?'Wynn wants to come up and see the trees. I said one more year.':open()?'You beat the hill with eyes? I am putting that on a sign.':'Keep to the blue lanterns out there. The dead ones only lead you in circles.','Hide, herbs, bark, silver. It is all worth something to somebody.','The fire is for everyone. Cook what you like.'])];
  startTalk(n,lines,{choices:[smith?'FORGE':'TRADE','LEAVE'],pick:i=>{dialog=null;if(i===0)openMenu(smith?'f2smith':'f2shop')}})}
function spot(){
  const n=FOLK.find(n=>near(n,28));if(n)return{o:n,dy:42,s:'TALK',fn:()=>talk(n)};
  if(near(FIRE,24))return{o:FIRE,dy:28,s:'COOK',fn(){P.state='idle';openMenu('f2cook')}};
  if(near(POST,24))return{o:POST,dy:48,s:'TRAIN',fn(){P.state='idle';openMenu('f2board')}};
  return null}

/* ---------- the exchange: any material for any other, or for Marks. Something is always lost, so nobody can turn a profit by going in circles ---------- */
const VALUE={hide:1,meat:1,glowcap:2,ironbark:2,thornleaf:2,moonbloom:3,briarsteel:3,elderbark:3,tusk:8,hushsilver:4,lampsilk:4,mistpelt:4},HIGH=['hushsilver','lampsilk','mistpelt'],CUT=1.5,MARK=4;
let give='hide',get='coin';
const listed=()=>Object.keys(VALUE).filter(k=>!HIGH.includes(k)||window.Floor3?.known||inv[k]>0);      // no hint of a floor nobody has seen
/* [how many you hand over, how many you get] */
function rate(a,b){if(b==='coin')return[1,VALUE[a]*MARK];const k=VALUE[b]*CUT/VALUE[a];return k>=1?[Math.ceil(k),1]:[1,Math.floor(1/k)]}
function trade(times){if(give===get)return;const[n,m]=rate(give,get);if((inv[give]||0)<n*times){note='YOU NEED '+n*times+' '+ITEMS[give].name;beep(140,.1,'square',.04);return}
  inv[give]-=n*times;if(get==='coin')coins+=m*times;else inv[get]=(inv[get]||0)+m*times;note='YOU GOT '+m*times+' '+(get==='coin'?'MARKS':ITEMS[get].name);beep(880,.09,'square',.04,300);save()}
function swap(){
  buttons=[];const[x,y]=frameMenu('SWAP MATERIALS',330,186),all=listed(),name=k=>k==='coin'?'MARKS':ITEMS[k].name;if(!all.includes(give))give='hide';if(get!=='coin'&&!all.includes(get))get='coin';
  const grid=(ox,list,cur,pick)=>list.forEach((k,i)=>{const a=ox+i%5*29,b=y+42+(i/5|0)*28;button(a,b,27,26,'',()=>{pick(k);note=''},cur===k);const have=k==='coin'||inv[k]>0;g.globalAlpha=have||cur===k?1:.55;icon(k,a+13,b+10);g.globalAlpha=1;if(k!=='coin'){const s=String(inv[k]||0);text(s,a+24-tw(s),b+17,'#fff8e7',O)}});
  text('YOU GIVE: '+name(give),x+14,y+30,'#b5503c',null);text('YOU GET: '+name(get),x+174,y+30,'#4f8038',null);
  grid(x+13,all,give,k=>give=k);grid(x+173,[...all,'coin'],get,k=>get=k);
  const same=give===get,[n,m]=same?[0,0]:rate(give,get),can=t=>!same&&(inv[give]||0)>=n*t;
  ctext(same?'PICK TWO DIFFERENT THINGS':n+' '+name(give)+' FOR '+m+' '+name(get),VW/2,y+132,'#5a3526',null);
  button(x+10,y+145,50,14,'BACK',()=>openMenu(back));button(x+96,y+145,66,14,'SWAP',()=>trade(1),can(1));button(x+168,y+145,66,14,'SWAP X5',()=>trade(5),can(5));
  ctext(note||'A SWAP ALWAYS COSTS A LITTLE',VW/2,y+170,'#b5503c',null)}
let back='f2shop';
const openSwap=from=>{back=from;openMenu('f2swap')};
return{build,scene,spot,swap,openSwap,rate,values:VALUE,folk:FOLK,fire:FIRE,post:POST};
})();
