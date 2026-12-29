"use strict";
/* maps.js: scenery art, town, outskirts, hollow, boss room */
/* ================= scenery ================= */
function makeTree(a,b,c,fruit){
  const[t,x]=mk(48,58);
  R(x,'#3b2326',19,34,11,22);R(x,'#8a5a3a',20,34,9,21);R(x,'#a9744a',22,34,3,21);R(x,'#3b2326',16,54,17,3);R(x,'#8a5a3a',17,53,15,3);
  const blobs=[[24,22,19,17],[13,27,11,10],[35,27,11,10],[24,12,13,10]];
  for(const[p,q,r,s]of blobs)disc(x,'#24402a',p,q,r+1,s+1);
  for(const[p,q,r,s]of blobs)disc(x,a,p,q,r,s);
  for(const[p,q,r,s]of blobs)disc(x,b,p-2,q-3,r-3,s-4);
  disc(x,c,19,13,7,5);disc(x,c,31,20,4,3);
  for(let i=0;i<70;i++){const p=8+srand()*32,q=6+srand()*30;const d=x.getImageData(p|0,q|0,1,1).data;if(d[1]>d[0])R(x,srand()<.5?c:a,p,q,2,1)}
  if(fruit)for(const[p,q]of[[14,24],[31,14],[34,30],[22,33],[20,18]]){R(x,'#7a2730',p,q,4,4);R(x,'#e4574a',p,q,3,3);R(x,'#ffb59a',p,q)}
  return t;
}
function makeRock(){const[c,x]=mk(26,20);disc(x,'#2b1a22',13,11,12,8);disc(x,'#8c8a94',13,11,11,7);disc(x,'#aeabb2',11,8,7,4);disc(x,'#cfcbc8',9,7,3,2);R(x,'#6a6673',15,12,6,1);R(x,'#6a6673',18,13,1,3);R(x,'#6f9a45',4,15,5,2);R(x,'#6f9a45',19,16,3,2);return c}
function makeBarrel(){const[c,x]=mk(16,20);R(x,'#2b1a22',2,1,12,18);R(x,'#2b1a22',1,4,14,12);R(x,'#a9693c',3,2,10,16);R(x,'#a9693c',2,5,12,10);for(const i of[5,8,11])R(x,'#86502f',i,4,1,13);R(x,'#5a5560',2,5,12,2);R(x,'#5a5560',2,13,12,2);R(x,'#d39a5c',4,2,8,2);return c}
function makeCrate(){const[c,x]=mk(18,20);R(x,'#2b1a22',0,1,18,19);R(x,'#c08a4e',1,2,16,17);R(x,'#dcae6c',1,2,16,4);R(x,'#8c5a32',3,8,12,9);R(x,'#c08a4e',4,9,10,7);for(let i=0;i<8;i++)R(x,'#8c5a32',5+i,15-i,2,1);return c}
function makeStump(){const[c,x]=mk(20,16);R(x,'#2b1a22',2,5,16,10);R(x,'#7c4f34',3,6,14,8);disc(x,'#2b1a22',10,5,8,4);disc(x,'#d9a86a',10,5,7,3);disc(x,'#a9744a',10,5,4,2);disc(x,'#d9a86a',10,5,2,1);R(x,'#7c4f34',1,13,4,2);R(x,'#7c4f34',15,13,4,2);return c}
function makeWaystone(){const[c,x]=mk(22,40);R(x,'#2b1a22',2,32,18,8);R(x,'#9b96a0',3,33,16,6);R(x,'#c3beba',3,33,16,2);R(x,'#2b1a22',5,14,12,19);R(x,'#857f8d',6,15,10,18);R(x,'#aba5ad',6,15,3,18);for(const q of[20,24,28])R(x,'#6fd6e8',9,q,4,1);
  for(let i=0;i<6;i++){R(x,'#2b1a22',10-i,i+0,2+i*2,1);R(x,'#2b1a22',10-i,11-i,2+i*2,1)}for(let i=0;i<5;i++){R(x,'#7fe3f0',11-i,i+1,i*2,1);R(x,'#3fa9cf',11-i,10-i,i*2,1)}R(x,'#e8ffff',9,3,2,3);return c}
function makeFence(vert){const[c,x]=mk(16,24);
  const post=px=>{R(x,'#2b1a22',px,5,6,18);R(x,'#a8713f',px+1,6,4,16);R(x,'#d7a262',px+1,6,4,2);R(x,'#d7a262',px+1,8,1,13)};
  if(vert){R(x,'#2b1a22',6,0,4,24);R(x,'#b57d47',7,0,2,24);post(5)}
  else{for(const y of[9,15]){R(x,'#2b1a22',0,y,16,4);R(x,'#c48d52',0,y+1,16,2)}post(1)}
  return c}

const TREE=makeTree('#3f7a3a','#5c9a44','#8cc152'),APPLE=makeTree('#46803a','#66a447','#9acb55',true),AUTUMN=makeTree('#b8622f','#dc8a3a','#f2bd52');
const ROCK=makeRock(),BARREL=makeBarrel(),CRATE=makeCrate(),STUMP=makeStump(),WAY=makeWaystone(),FH=makeFence(false),FV=makeFence(true);

/* ================= world: town (south) + outskirts (north), one seamless map ================= */
const TOWN_NAME='Firstlight', WILD_NAME='Outskirts';
const WALL_Y=38*T, GATE_X=WW/2, BOAR_LIMIT=WALL_Y-24;
const[GROUND,gx]=mk(WW,WH);
const PATHS=[[[384,612],[384,520],[360,430],[300,370],[250,290],[260,200],[330,140],[470,100]],[[360,430],[470,400],[560,340],[640,240]],[[250,290],[140,250]],[[384,520],[220,480],[140,470]]];
function segDist(px,py,a,b){const vx=b[0]-a[0],vy=b[1]-a[1],t=clamp(((px-a[0])*vx+(py-a[1])*vy)/(vx*vx+vy*vy),0,1);return Math.hypot(px-a[0]-vx*t,py-a[1]-vy*t)}
const pathDist=(x,y)=>Math.min(...PATHS.flatMap(p=>p.slice(1).map((b,i)=>segDist(x,y,p[i],b))));
const inCobble=(c,r)=>{const x=c*T+8,y=r*T+8;if(y<WALL_Y-16)return false;
  const dx=(x-384)/168,dy=(y-836)/118;
  return dx*dx+dy*dy<1+Math.sin(c*2.7+r*1.9)*.1 || (Math.abs(x-GATE_X)<34&&y<850) || (y>824&&y<864&&x>96&&x<672) || (Math.abs(x-384)<26&&y>830&&y<1030)};
(function(){
  R(gx,'#7fae4a',0,0,WW,WH);R(gx,'#73a345',0,0,WW,WALL_Y);
  for(let i=0;i<800;i++){const y=srand()*WH,wild=y<WALL_Y;disc(gx,(wild?['#6b9a40','#7aaa46','#709f43']:['#76a645','#87b650','#7aaa47'])[i%3],srand()*WW,y,6+srand()*16|0,4+srand()*9|0)}
  for(let i=0;i<8000;i++){const x=srand()*WW|0,y=srand()*WH|0;R(gx,'#5f9140',x,y,1,2);R(gx,'#5f9140',x+2,y+1,1,2);R(gx,'#9cc75c',x+1,y-1,1,2)}
  // dirt paths
  for(let y=0;y<WALL_Y+16;y+=2)for(let x=0;x<WW;x+=2){const d=pathDist(x,y)+(srand()*5-2.5);if(d<17)R(gx,d>13?'#8f8a45':d>11?'#a98457':'#c09a66',x,y,2,2)}
  for(let i=0;i<900;i++){const x=srand()*WW|0,y=srand()*WALL_Y|0;if(pathDist(x,y)<10){R(gx,srand()<.5?'#d8b57e':'#9c7a50',x,y,2,1)}}
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(inCobble(c,r)){
    const x=c*T,y=r*T;R(gx,'#94806a',x,y,T,T);
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){const ox=x+i*5.4+(j%2?3:0)+(srand()*2-.5)|0,oy=y+j*5.4+2+(srand()*2-1)|0,rx=2+(srand()<.35?1:0),col=['#bcae94','#c9bb9f','#ad9f89','#b7a58c'][srand()*4|0];
      disc(gx,'#8a7661',ox,oy+1,rx,2);disc(gx,col,ox,oy,rx,2);R(gx,'#dacdb2',ox-1,oy-1,2,1)}
    if(!inCobble(c-1,r))for(let k=0;k<6;k++)R(gx,'#76a645',x,y+srand()*14,2+srand()*3|0,3);
    if(!inCobble(c+1,r))for(let k=0;k<6;k++)R(gx,'#76a645',x+12,y+srand()*14,4,3);
    if(!inCobble(c,r-1))for(let k=0;k<6;k++)R(gx,'#76a645',x+srand()*14,y,3,2+srand()*3|0);
    if(!inCobble(c,r+1))for(let k=0;k<6;k++)R(gx,'#76a645',x+srand()*14,y+12,3,4);
  }
  for(let i=0;i<700;i++){const x=16+srand()*(WW-32)|0,y=16+srand()*(WH-32)|0;if(inCobble(x/T|0,y/T|0)||(y<WALL_Y&&pathDist(x,y)<20))continue;
    const col=['#fff3d6','#f2a7b8','#ffd45e','#b9a4ef'][srand()*4|0];
    R(gx,'#4f8038',x,y+2,1,2);R(gx,col,x-1,y,3,1);R(gx,col,x,y-1,1,3);R(gx,'#e8912f',x,y)}
})();

/* buildings */
function makeHouse(w,roof,roofHi,roofDk){const h=88,[c,x]=mk(w,h),O='#2b1a22';
  R(x,O,6,38,w-12,50);R(x,'#f1ddb0',7,39,w-14,44);R(x,'#d9c190',7,39,w-14,5);
  R(x,'#9b96a0',7,80,w-14,7);for(let i=8;i<w-12;i+=9)R(x,'#c3beba',i,81,7,2);
  for(const i of[7,w-11,(w>>1)-16,(w>>1)+12])R(x,'#7c4f34',i,39,4,42);R(x,'#7c4f34',7,56,w-14,3);
  const d=w>>1;R(x,O,d-9,58,18,30);R(x,'#8c5a32',d-8,59,16,28);for(const i of[-4,0,4])R(x,'#6b4024',d+i,60,1,27);R(x,'#f0b541',d+4,73,2,2);R(x,'#b9ab91',d-11,86,22,2);
  for(const wx of[14,w-30]){R(x,O,wx,61,16,14);R(x,'#ffd97a',wx+1,62,14,12);R(x,'#fff0b8',wx+2,63,5,4);R(x,'#7c4f34',wx+7,62,2,12);R(x,'#7c4f34',wx+1,67,14,2);
    R(x,'#8c5a32',wx-1,75,18,4);for(let i=0;i<5;i++){R(x,'#4f8038',wx+i*3+1,73,3,2);R(x,i%2?'#e4574a':'#f2a7b8',wx+i*3+1,72,2,2)}}
  R(x,O,w-30,2,13,22);R(x,'#a35a45',w-29,3,11,20);R(x,'#7d4234',w-29,8,11,1);R(x,'#7d4234',w-29,14,11,1);
  for(let y=10;y<44;y++){const in_=Math.max(0,Math.round((26-y)*1.1));R(x,O,in_,y,w-in_*2,1);R(x,(y%6<1)?roofDk:(y%6<3?roofHi:roof),in_+1,y,w-in_*2-2,1);
    if(y%6>0)for(let i=in_+4+((y/6|0)%2)*4;i<w-in_-3;i+=8)R(x,roofDk,i,y,1,1)}
  R(x,O,0,43,w,3);R(x,'#f6e3b4',18,10,w-36,2);
  return c}
function makeStall(){const[c,x]=mk(62,54),O='#2b1a22';
  for(const i of[3,55]){R(x,O,i,12,5,42);R(x,'#a8713f',i+1,13,3,40)}
  R(x,'#5a3a2c',8,18,47,18);for(let i=0;i<4;i++){const sx=14+i*11;R(x,O,sx,19,4,16);R(x,'#d8dde6',sx+1,20,2,10);R(x,'#f0b541',sx-1,30,6,2);R(x,'#8c5a32',sx+1,32,2,3)}
  R(x,O,0,35,62,16);R(x,'#c08a4e',1,36,60,14);R(x,'#dcae6c',1,36,60,3);for(const i of[13,26,39,50])R(x,'#8c5a32',i,39,1,11);
  disc(x,O,12,44,5,5);disc(x,'#8c8a94',12,44,4,4);R(x,'#b5503c',11,40,2,8);
  R(x,O,0,1,62,14);for(let i=0;i<10;i++){const col=i%2?'#f6e3b4':'#b5503c';R(x,col,1+i*6,2,6,11);disc(x,col,4+i*6,13,2,2)}R(x,'#ffffff55',1,2,60,2);
  return c}
function makeWall(){const[c,x]=mk(16,40);R(x,'#2b1a22',0,6,16,34);R(x,'#9b96a0',0,7,16,32);for(let y=11;y<38;y+=7){R(x,'#77727f',0,y,16,1);R(x,'#77727f',(y%2?4:11),y+1,1,6)}R(x,'#c3beba',0,7,16,3);R(x,'#2b1a22',2,0,10,8);R(x,'#aba5ad',3,1,8,6);R(x,'#6f9a45',1,37,7,2);return c}
function makeTower(banner){const[c,x]=mk(30,76),O='#2b1a22';R(x,O,2,18,26,58);R(x,'#9b96a0',3,19,24,56);R(x,'#c3beba',3,19,5,56);for(let y=26;y<74;y+=8)R(x,'#77727f',3,y,24,1);
  for(let y=0;y<20;y++){const i=Math.round((19-y)*.7);R(x,O,i,y,30-i*2,1);R(x,y%5<2?'#2f7f86':'#3f98a0',i+1,y,28-i*2,1)}
  if(banner){R(x,O,9,32,12,26);R(x,'#b5503c',10,33,10,22);R(x,'#f0b541',13,39,4,6);R(x,'#b5503c',13,55,4,2)}return c}
function makeBush(a,b){const[c,x]=mk(26,20);for(const[p,q,r,s]of[[8,12,7,6],[18,12,7,6],[13,9,8,7]]){disc(x,'#24402a',p,q,r+1,s+1)}for(const[p,q,r,s]of[[8,12,7,6],[18,12,7,6],[13,9,8,7]])disc(x,a,p,q,r,s);disc(x,b,11,7,5,3);disc(x,b,18,10,3,2);for(const[p,q]of[[7,11],[16,6],[19,14]])R(x,'#e4574a',p,q,2,2);return c}
const PINE=makeTree('#2f6236','#407d3d','#5e9a46'),DARK=makeTree('#2a5433','#376b39','#4f8741'),BUSH=makeBush('#3f7a3a','#62a046'),BUSH2=makeBush('#356b37','#4f8a40');
const HOUSES=[makeHouse(92,'#b5503c','#cc6a4a','#8c3a30'),makeHouse(84,'#2f7f86','#449aa0','#225c66'),makeHouse(100,'#8a5a9a','#a472b2','#674077'),makeHouse(88,'#c98a35','#e0a64a','#9c6524')];
const STALL=makeStall(),WALL=makeWall(),TOWER=makeTower(true);

/* props: x,y = base point (used for y-sort); box = solid footprint */
const props=[],solids=[],chimneys=[];
const bushes=[];
function prop(img,x,y,bw,bh,oy=1,tree=false){const p={img,x,y,tree,oy};props.push(p);
  if(img===BUSH||img===BUSH2){p.bush=true;p.rustle=0;bushes.push(p);return p}
  if(bw)solids.push({x:x-bw/2,y:y-bh,w:bw,h:bh});return p}
function house(i,x,y){const im=HOUSES[i];prop(im,x,y,im.width-14,40).house=true;chimneys.push({x:x+im.width/2-23,y:y-im.height+2})}
house(0,160,742);house(1,265,706);house(3,510,706);house(2,610,748);house(1,105,812);house(0,668,816);house(2,190,990);house(3,585,990);house(1,300,1062);house(0,480,1062);
prop(STALL,500,792,58,16);
prop(BARREL,546,794,12,8);prop(BARREL,559,798,12,8);prop(CRATE,452,790,16,10);prop(CRATE,120,930,16,10);prop(CRATE,136,932,16,10);prop(BARREL,650,935,12,8);
prop(WAY,300,790,17,9);
const BOARD_AT={x:440,y:700};
prop((function(){const[c,x]=mk(34,38),O='#2b1a22';for(const i of[3,26]){R(x,O,i,10,5,28);R(x,'#a8713f',i+1,11,3,26)}
  R(x,O,0,7,34,23);R(x,'#c08a4e',1,8,32,21);R(x,O,0,3,34,6);R(x,'#b5503c',1,4,32,4);
  for(const[px,py]of[[4,11],[14,13],[24,10]]){R(x,'#f6efe0',px,py,7,10);R(x,'#8a7661',px+1,py+3,5,1);R(x,'#8a7661',px+1,py+5,4,1);R(x,'#b5503c',px+3,py,1,2)}return c})(),BOARD_AT.x,BOARD_AT.y,28,9);
for(const[x,y,i]of[[70,690,APPLE],[700,690,TREE],[60,900,AUTUMN],[712,915,APPLE],[80,1045,TREE],[690,1050,AUTUMN],[170,1068,APPLE],[610,1068,TREE]])prop(i,x,y,12,9,1,true);
for(const[x,y]of[[215,748],[558,752],[252,996],[524,996],[330,960],[440,960],[150,815],[622,818]])prop(BUSH,x,y,18,7);
/* the whole of Floor 1 in world pixels. The town and its first fields keep their old place (x 0 to 768, y -272 to 1088); the outer fields lie west, east and north of them.
   Stay between x -1000 and 1500: beyond that the position means another place */
const OUT={x0:-384,x1:1152},HOLLOW={x0:168,x1:712,y0:-284,y1:40};
for(let x=OUT.x0+8;x<OUT.x1;x+=16)if(Math.abs(x-GATE_X)>44)prop(WALL,x,WALL_Y+10,0,0);
solids.push({x:OUT.x0,y:WALL_Y-10,w:GATE_X-36-OUT.x0,h:20},{x:GATE_X+36,y:WALL_Y-10,w:OUT.x1-GATE_X-36,h:20},
  {x:OUT.x0,y:WALL_Y,w:14-OUT.x0,h:WH-WALL_Y},{x:WW-14,y:WALL_Y,w:OUT.x1-WW+14,h:WH-WALL_Y});
prop(TOWER,GATE_X-49,WALL_Y+12,28,22);prop(TOWER,GATE_X+49,WALL_Y+12,28,22);
// what is left of the old forest edge: a few trees at the sides, and the belt in front of the hollow
for(let y=60,i=0;y<WALL_Y-30;y+=38,i++){if(i%4!==1)continue;prop(i%2?PINE:DARK,30+(i%3)*5,y,12,9,1,true);prop(i%2?DARK:PINE,WW-30-(i%3)*5,y+12,12,9,1,true);if(i%2){prop(BUSH2,68,y+20,18,7);prop(BUSH2,WW-68,y+4,18,7)}}
for(let x=70,i=0;x<WW-40;x+=40,i++){if(x<HOLLOW.x0||x>HOLLOW.x1)continue;prop(i%2?PINE:DARK,x,48+(i%3)*7,12,9,1,true);if(i%3===0)prop(BUSH2,x+18,78,18,7)}
for(const[x,y,i]of[[110,180,TREE],[180,185,PINE],[380,260,AUTUMN],[405,285,TREE],[590,140,PINE],[625,160,DARK],[95,400,APPLE],[190,400,TREE],[450,500,PINE],[480,520,DARK],[640,540,TREE],[120,545,AUTUMN],[545,240,TREE]])prop(i,x,y,12,9,1,true);
for(const[x,y]of[[300,455],[520,190],[175,330],[610,400],[400,60],[230,560]])prop(ROCK,x,y,22,11);
prop(STUMP,440,190,15,9);prop(STUMP,290,510,15,9);
for(const[x,y]of[[135,190],[205,192],[355,268],[430,292],[570,150],[470,512],[330,100],[612,545],[100,330],[680,320]])prop(BUSH,x,y,18,7);
for(let c=0;c<COLS;c++){const x=c*T+8;if(x>HOLLOW.x0&&x<HOLLOW.x1)props.push({img:FH,x,y:18,oy:1});props.push({img:FH,x,y:WH-3,oy:1})}
for(let r=40;r<ROWS;r++){props.push({img:FV,x:8,y:r*T-2,oy:1},{img:FV,x:WW-8,y:r*T-2,oy:1})}
const BOUND={x0:OUT.x0+14,x1:OUT.x1-14,y0:20,y1:WH-7};

/* ---- north clearing: lives at negative y. EXT: how far the land goes north of y 0. OLDN: the strip with the hollow in it ---- */
const EXTR=72,EXT=EXTR*T,OLDN=17*T,MROWS=ROWS+EXTR,MCOLS=(OUT.x1-OUT.x0)/T;
const ARENA={x0:228,x1:652,y0:-224,y1:-14},GAP={x0:428,x1:516},LAIR={x:410,y:-135};
const inHollow=(x,y)=>y<-8&&y>HOLLOW.y0&&x>HOLLOW.x0&&x<HOLLOW.x1,inClearing=()=>inHollow(P.x,P.y);
/* where boars and spitters live and see you: everywhere past the wall, but not at the hollow */
const atHollow=(x,y)=>x>HOLLOW.x0&&x<HOLLOW.x1&&y>HOLLOW.y0&&y<HOLLOW.y1;
/* the dungeon under the broken tower (watch.js): x, y in pixels, w, h in tiles. It lies south of the boss room, so x alone says "indoors" and y says which of the two */
const KEEP={x:1600,y:704,w:76,h:56},inKeepAt=(x,y)=>x>1500&&x<2900&&y>500,inKeep=()=>inKeepAt(P.x,P.y);
/* down there the foes see you everywhere but in the last room, which is safe */
const fields=(x,y)=>x<1500?y<WALL_Y&&!atHollow(x,y):inKeepAt(x,y)&&y<KEEP.y+45*T,past=(x,y)=>x<1500&&y>BOAR_LIMIT;
(function(){
  for(let i=props.length-1;i>=0;i--){const p=props[i];if((p.tree&&p.y<70||p.img===FH&&p.y===18)&&p.x>GAP.x0&&p.x<GAP.x1)props.splice(i,1)}
  for(let i=solids.length-1;i>=0;i--){const q=solids[i],cx=q.x+q.w/2;if(q.y<70&&q.w<=14&&cx>GAP.x0&&cx<GAP.x1)solids.splice(i,1)}
  BOUND.y0=-EXT+14;
  const H=HOLLOW;solids.push({x:H.x0,y:H.y0,w:ARENA.x0-H.x0,h:14-H.y0},{x:ARENA.x1,y:H.y0,w:H.x1-ARENA.x1,h:14-H.y0},{x:H.x0,y:H.y0,w:H.x1-H.x0,h:ARENA.y0-H.y0},
    {x:ARENA.x0,y:ARENA.y1,w:GAP.x0-ARENA.x0,h:30},{x:GAP.x1,y:ARENA.y1,w:ARENA.x1-GAP.x1,h:30});
  for(let y=-196,i=0;y<-20;y+=44,i++){for(let x=H.x0+12+(i%2)*22;x<ARENA.x0-14;x+=44)prop((x+i)%3?PINE:DARK,x,y+(x%7),0,0,1,true);
    for(let x=ARENA.x1+28+(i%2)*20;x<H.x1;x+=44)prop((x+i)%3?DARK:PINE,x,y+(x%5),0,0,1,true)}
  for(let x=H.x0+12,i=0;x<H.x1;x+=34,i++){prop(i%2?PINE:DARK,x,-226+(i%3)*5,0,0,1,true);prop(i%2?DARK:PINE,Math.min(x+15,H.x1-8),-258+(i%2)*6,0,0,1,true)}
  for(let y=-200;y<-20;y+=38){prop(ROCK,ARENA.x0-6,y,0,0);prop(ROCK,ARENA.x1+6,y+14,0,0)}
  for(let x=ARENA.x0+10;x<ARENA.x1;x+=30)if(x<GAP.x0-8||x>GAP.x1+8)prop(ROCK,x,8+(x%3),0,0);
})();
const[NGROUND,nx]=mk(WW,OLDN);
(function(){
  const EXT=OLDN;R(nx,'#6b9a41',0,0,WW,EXT);
  for(let i=0;i<260;i++)disc(nx,['#639139','#72a246','#679640'][i%3],srand()*WW,srand()*EXT,6+srand()*14|0,4+srand()*8|0);
  const cx=440,cy=EXT-120;disc(nx,'#8f8a45',cx,cy,192,92);disc(nx,'#a98f5c',cx,cy,182,84);disc(nx,'#b59a66',cx,cy,150,66);
  for(let i=0;i<1400;i++){const x=srand()*WW|0,y=srand()*EXT|0;R(nx,i%3?'#5f9140':'#9cc75c',x,y,1,2)}
  for(let i=0;i<420;i++){const a=srand()*TAU,r=Math.sqrt(srand());R(nx,srand()<.5?'#cdb27c':'#8f7448',cx+Math.cos(a)*r*170,cy+Math.sin(a)*r*76,2,1)}
  for(let i=0;i<14;i++){const x=270+srand()*340|0,y=EXT-190+srand()*140|0;R(nx,'#efe6cf',x,y,6,2);R(nx,'#efe6cf',x-1,y-1,2,4);R(nx,'#efe6cf',x+5,y-1,2,4)}
  R(nx,'#b59a66',456,EXT-50,34,50);
  for(let y=0;y<108;y+=2)for(let x=452;x<494;x+=2){const d=Math.abs(x-472)+(srand()*5-2.5);if(d<17)R(gx,d>13?'#8f8a45':d>11?'#a98457':'#c09a66',x,y,2,2)}
})();

/* swaying grass clumps (outskirts) */
const grass=[];
for(let k=0;k<95;k++){const cx=40+srand()*(WW-80),cy=70+srand()*(WALL_Y-110);
  for(let i=0;i<9;i++){const x=cx+srand()*44-22,y=cy+srand()*26-13;if(pathDist(x,y)>22)grass.push({x:x|0,y:y|0,h:5+srand()*5|0,p:srand()*6})}}

/* ================= the outer fields: hunting grounds around the old land, joined by paths =================
   GLADES: x, y and which woods grow there (0 pines in the west, 1 mixed in the north, 2 autumn in the east). Each one is a home for a pack.
   Own random numbers (wr), so that nothing drawn elsewhere changes. No quest, chest or secret lies out here */
const GLADES=[[-205,430,0],[-195,60,0],[-215,-330,0],[-160,-790,0],[130,-1000,1],[250,-540,1],[450,-840,1],[690,-560,1],[920,-960,2],[985,-430,2],[965,40,2],[955,430,2]];
const WAYS=[[[140,470],[40,478],[-90,455],[-205,430]],[[140,250],[40,215],[-80,120],[-195,60]],[[-205,430],[-262,300],[-240,170],[-195,60]],[[-195,60],[-262,-80],[-250,-210],[-215,-330]],
  [[-215,-330],[-280,-480],[-230,-640],[-160,-790]],[[-160,-790],[-60,-930],[130,-1000]],[[-215,-330],[-50,-420],[90,-450],[250,-540]],[[250,-540],[300,-690],[450,-840]],[[130,-1000],[290,-960],[450,-840]],[[250,-540],[420,-470],[560,-480],[690,-560]],
  [[450,-840],[600,-760],[690,-560]],[[450,-840],[680,-930],[920,-960]],[[690,-560],[840,-420],[985,-430]],[[920,-960],[1040,-800],[1020,-620],[985,-430]],[[985,-430],[1050,-260],[1010,-90],[965,40]],[[640,240],[740,205],[860,130],[965,40]],[[965,40],[1045,170],[1030,310],[955,430]],[[640,240],[730,300],[830,395],[955,430]]];
/* the old watchtowers (watch.js): x, y, width. The last one is the broken one, far from every path. Nothing may point at it */
const TOWERS=[{x:-70,y:-180,w:44},{x:340,y:-1030,w:44},{x:880,y:-200,w:44},{x:60,y:-700,w:44}];
const WSEGS=WAYS.flatMap(p=>p.slice(1).map((b,i)=>[p[i],b])),wayDist=(x,y)=>{let d=1e9;for(const[a,b]of WSEGS)d=Math.min(d,segDist(x,y,a,b));return d};
/* a pack: three boars around the middle and a spitter behind them. PACKS and MORE: [x, y, spitter?]. MORE: the outer ones of each pack. The same for solo and for friends (user's rule) */
const PACKS=GLADES.flatMap(([x,y],i)=>{const s=i%2?-1:1;return[[x-42*s,y-8],[x+36*s,y+20],[x-4*s,y+48],[x+8*s,y-52,1]]});
const MORE=[[205,435],[565,290],[330,95],...GLADES.flatMap(([x,y],i)=>{const s=i%2?-1:1;return[[x+66*s,y-24],[x-68*s,y+34],[x-50*s,y-46,1]]})];
/* the trees out here are many and never move, so they are looked up by place instead of one by one */
const WOODS=new Map(),wkey=(x,y)=>Math.floor(x/64)*1000+Math.floor(y/64);
const woods=(x,y,r)=>{for(let a=-1;a<2;a+=2)for(let b=-1;b<2;b+=2){const l=WOODS.get(wkey(x+a*20,y+b*20));if(l)for(const s of l)if(x+r>s.x&&x-r<s.x+s.w&&y+r*.6>s.y&&y-r*.6<s.y+s.h)return true}return false};
let LAND;
(function(){
  let ws=90210;const wr=()=>(ws=(ws*16807)%2147483647)/2147483647,X=OUT.x0,W=OUT.x1-X,H=EXT+WH,Y=-EXT;
  const old=(x,y,m=0)=>x>-m&&x<WW+m&&y>16-m&&y<WALL_Y||x>HOLLOW.x0-m&&x<HOLLOW.x1+m&&y>HOLLOW.y0-m&&y<=16;
  const put=(img,x,y,bw,bh,tree)=>{if(TOWERS.some((o,i)=>Math.hypot(o.x-x,(o.y+10-y)*1.1)<(i<3?92:50)))return;const p={img,x,y,tree:!!tree,oy:1};props.push(p);if(img===BUSH||img===BUSH2){p.bush=true;p.rustle=0;bushes.push(p);return}if(bw){const s={x:x-bw/2,y:y-bh,w:bw,h:bh},k=wkey(x,y-bh/2);WOODS.has(k)?WOODS.get(k).push(s):WOODS.set(k,[s])}};
  /* trees, bushes and rocks, never too close to each other, to a path or to a glade */
  const set=[],free=(x,y,gap)=>!set.some(o=>Math.abs(o[0]-x)<gap&&Math.abs(o[1]-y)<gap*.8);
  const KINDS=[[PINE,PINE,DARK,TREE],[DARK,TREE,PINE,DARK,APPLE],[AUTUMN,AUTUMN,TREE,APPLE,AUTUMN]],land=(x,y)=>{let d=1e9,k=1;for(const[a,b,w]of GLADES){const e=(a-x)**2+(b-y)**2;if(e<d){d=e;k=w}}return[Math.sqrt(d),k]};
  for(let i=0;i<5200;i++){const x=X+44+wr()*(W-88),y=Y+66+wr()*(WALL_Y-Y-110),u=wr(),grove=Math.sin(x*.013+y*.004)+Math.sin(y*.015-x*.006+2);
    if(old(x,y,14))continue;const[d,k]=land(x,y);if(d<98||wayDist(x,y)<32||!free(x,y,grove>.1?38:74))continue;set.push([x,y]);
    if(u<.76)put(KINDS[k][wr()*KINDS[k].length|0],x|0,y|0,12,9,true);else if(u<.9)put(k===2?BUSH:BUSH2,x|0,y|0);else if(u<.97)put(ROCK,x|0,y|0,22,11);else put(STUMP,x|0,y|0,15,9)}
  /* the edge of the world: two rows of trees and a fence */
  for(let y=Y+58,i=0;y<WALL_Y-24;y+=38,i++)for(const[x,s]of[[X,1],[OUT.x1,-1]]){put(i%2?PINE:DARK,x+s*(28+i%3*5),y,12,9,true);if(i%3===0)put(BUSH2,x+s*56,y+16)}
  for(let x=X+66,i=0;x<OUT.x1-50;x+=38,i++){put(i%2?DARK:PINE,x,Y+52+i%3*6,12,9,true);if(i%4===0)put(BUSH2,x+18,Y+76)}
  for(let x=X+8;x<OUT.x1;x+=16)props.push({img:FH,x,y:Y+18,oy:1});for(let y=Y+30;y<WALL_Y;y+=16)props.push({img:FV,x:X+8,y,oy:1},{img:FV,x:OUT.x1-8,y,oy:1});
  /* deep woods left and right of the town. Nobody can go there */
  for(let y=WALL_Y+48,i=0;y<WH+30;y+=34,i++)for(let k=0;k<9;k++)for(const s of[0,1]){const x=(s?WW+28:X+18)+k*40+i%2*18;if(s||x<-18)put((k+i)%3?DARK:PINE,x|0,y+k%3*5,0,0,true)}
  for(const p of[...props])if(p.x<0)p.x=Math.round(p.x);
  /* the ground */
  const[c,x]=mk(W,H),V=[['#6b9a40','#7aaa46','#6a9440'],['#659139','#72a246','#6f9f43'],['#7dab48','#84ab4a','#73a345']];LAND=c;x.translate(-X,-Y);
  R(x,'#73a345',X,Y,W,H);const blob=(a,b)=>{const k=land(a,b)[1];disc(x,V[k][wr()*3|0],a,b,6+wr()*18|0,4+wr()*10|0)};
  for(let i=0;i<2300;i++)blob(X+wr()*W,Y+wr()*(WALL_Y-Y));
  R(x,'#466f37',X,WALL_Y,-X,WH-WALL_Y);R(x,'#466f37',WW,WALL_Y,OUT.x1-WW,WH-WALL_Y);
  x.drawImage(GROUND,0,0);const hw=HOLLOW.x1-HOLLOW.x0;x.drawImage(NGROUND,HOLLOW.x0,0,hw,OLDN,HOLLOW.x0,-OLDN,hw,OLDN);
  for(let i=0;i<230;i++){const a=wr()*(WALL_Y-20);blob(wr()*26-13,a);blob(WW+wr()*26-13,a);const b=wr()*WW;if(b<HOLLOW.x0-20||b>HOLLOW.x1+20)blob(b,wr()*26-13)}
  for(let i=0;i<90;i++){const a=HOLLOW.y0+wr()*280;blob(HOLLOW.x0+wr()*20-12,a);blob(HOLLOW.x1+wr()*20-8,a);blob(HOLLOW.x0+wr()*hw,-OLDN-wr()*16)}
  const free_=(a,b)=>!old(a,b,-16)&&b<WALL_Y-4;
  for(let i=0;i<23000;i++){const a=X+wr()*W|0,b=Y+wr()*(WALL_Y-Y)|0;if(!free_(a,b))continue;R(x,'#5f9140',a,b,1,2);R(x,'#5f9140',a+2,b+1,1,2);R(x,'#9cc75c',a+1,b-1,1,2)}
  for(const[a,b]of GLADES)for(const[col,r]of[['#8f8a45',46],['#a98f5c',40],['#b59a66',28]])for(let i=0;i<8;i++){const q=i*TAU/8;disc(x,col,a+Math.cos(q)*r*.55,b+Math.sin(q)*r*.34,r*(.6+(i*37%5)*.05)|0,r*(.4+(i*23%4)*.04)|0)}
  for(const[lim,col]of[[17,'#8f8a45'],[13,'#a98457'],[11,'#c09a66']])for(const[p,q]of WSEGS){const x0=Math.min(p[0],q[0])-20,x1=Math.max(p[0],q[0])+20,y0=Math.min(p[1],q[1])-20,y1=Math.max(p[1],q[1])+20;
    for(let b=y0-y0%2;b<y1;b+=2)for(let a=x0-x0%2;a<x1;a+=2)if(segDist(a,b,p,q)+wr()*5-2.5<lim)R(x,col,a,b,2,2)}
  for(const[p,q]of WSEGS)for(let i=0;i<Math.hypot(q[0]-p[0],q[1]-p[1])*.35;i++){const k=wr();R(x,wr()<.5?'#d8b57e':'#9c7a50',p[0]+(q[0]-p[0])*k+wr()*18-9,p[1]+(q[1]-p[1])*k+wr()*18-9,2,1)}
  for(let i=0;i<1500;i++){const a=X+20+wr()*(W-40)|0,b=Y+20+wr()*(WALL_Y-Y-50)|0,col=['#fff3d6','#f2a7b8','#ffd45e','#b9a4ef'][wr()*4|0];if(!free_(a,b)||wayDist(a,b)<20||land(a,b)[0]<48)continue;R(x,'#4f8038',a,b+2,1,2);R(x,col,a-1,b,3,1);R(x,col,a,b-1,1,3);R(x,'#e8912f',a,b)}
  for(let k=0;k<230;k++){const cx=X+40+wr()*(W-80),cy=Y+90+wr()*(WALL_Y-Y-140);if(old(cx,cy,24)||land(cx,cy)[0]<66)continue;for(let i=0;i<9;i++){const a=cx+wr()*44-22,b=cy+wr()*26-13;if(wayDist(a,b)>22)grass.push({x:a|0,y:b|0,h:5+wr()*5|0,p:wr()*6})}}
})();

/* fountain (animated) */
const FOUNT={x:384,y:858};solids.push({x:FOUNT.x-33,y:FOUNT.y-30,w:66,h:30});
function drawFountain(){const x=FOUNT.x,y=FOUNT.y-16,O='#2b1a22';
  shadow(x,y+8,40,15);disc(g,O,x,y+4,38,19);disc(g,'#8f8a96',x,y+4,37,18);disc(g,O,x,y,38,19);disc(g,'#c3beba',x,y,37,18);disc(g,'#77727f',x,y,32,14);disc(g,'#4fa8d0',x,y+1,31,13);disc(g,'#69c3e0',x,y+3,25,9);
  for(let i=0;i<3;i++){const k=(time*.5+i/3)%1;g.globalAlpha=1-k;for(let a=0;a<TAU;a+=.22)R(g,'#d8f6ff',x+Math.cos(a)*(8+k*22),y+2+Math.sin(a)*(3+k*9));g.globalAlpha=1}
  R(g,O,x-5,y-22,11,26);R(g,'#aba5ad',x-4,y-21,9,24);R(g,'#d4d0cc',x-4,y-21,3,24);disc(g,O,x,y-22,13,5);disc(g,'#c3beba',x,y-22,12,4);disc(g,'#69c3e0',x,y-23,9,2);
  R(g,O,x-2,y-32,5,9);R(g,'#7fe3f0',x-1,y-31,3,7);
  for(let i=0;i<20;i++){const k=(time*.9+i*.137)%1,dir=(i%2?1:-1),sp=10+(i%5)*4;R(g,i%3?'#bdefff':'#fff',x+dir*sp*k,y-31-Math.sin(k*Math.PI*.8)*9+k*k*30,1,2)}}
function drawGrass(a){const sway=Math.sin(time*2+a.p+a.x*.03)*2,d=a.x-P.x,push=Math.abs(d)<10&&Math.abs(a.y-P.y)<7?(d<0?-3:3):0,t=sway+push;
  for(let k=-1;k<=1;k++){const h=a.h-Math.abs(k)*2;for(let i=0;i<h;i++)R(g,i>h-3?'#b9d96a':i>2?'#6fa343':'#4c7d35',a.x+k*2+Math.round((t+k)*(i/h)*(i/h)),a.y-i)}}

/* map pictures: s = pixels per tile */
function makeMap(s){const[c,x]=mk(MCOLS*s,MROWS*s),f=s/T,L=OUT.x0/T;x.translate(-L*s,EXTR*s);
  R(x,'#5f8f3c',L*s,-EXTR*s,c.width,c.height);R(x,'#35592f',L*s,WALL_Y*f,c.width,c.height);disc(x,'#b59a66',440*f,-120*f,Math.max(2,190*f|0),Math.max(2,90*f|0));R(x,'#c09a66',456*f,-50*f,Math.ceil(34*f),Math.ceil(150*f));
  R(x,'#7fae4a',0,WALL_Y*f,COLS*s,ROWS*s-WALL_Y*f);
  for(let r=-EXTR;r<WALL_Y/T;r++)for(let q=L;q<L+MCOLS;q++)if(wayDist(q*T+8,r*T+8)<15)R(x,'#c09a66',q*s,r*s,s,s);for(const[a,b]of GLADES)disc(x,'#b59a66',a*f,b*f,Math.max(1,46*f|0),Math.max(1,30*f|0));
  for(let r=0;r<ROWS;r++)for(let q=0;q<COLS;q++){if(inCobble(q,r))R(x,'#c9bb9f',q*s,r*s,s,s);else if(r*T<WALL_Y&&pathDist(q*T+8,r*T+8)<15)R(x,'#c09a66',q*s,r*s,s,s)}
  for(const p of props){if(p.tree||p.img===BUSH||p.img===BUSH2)disc(x,'#2f5c34',p.x*f,(p.y-12)*f,Math.max(0,s*.7|0),Math.max(0,s*.6|0));
    else if(p.house)R(x,['#b5503c','#2f7f86','#8a5a9a','#c98a35'][HOUSES.indexOf(p.img)],(p.x-p.img.width/2)*f,(p.y-60)*f,Math.ceil(p.img.width*f),Math.ceil(50*f));
    else if(p.img===ROCK)R(x,'#aeabb2',(p.x-10)*f,(p.y-12)*f,Math.ceil(20*f),Math.ceil(12*f))}
  R(x,'#8c8a94',L*s,(WALL_Y-8)*f,(GATE_X-36-OUT.x0)*f,Math.max(2,s));R(x,'#8c8a94',(GATE_X+36)*f,(WALL_Y-8)*f,c.width,Math.max(2,s));
  disc(x,'#4fa8d0',FOUNT.x*f,(FOUNT.y-16)*f,Math.max(1,36*f|0),Math.max(1,18*f|0));R(x,'#b5503c',480*f,766*f,Math.ceil(40*f),Math.ceil(20*f));
  return c}
const MINI=makeMap(1),BIGMAP=makeMap(4);
const ROOM={x0:2000,x1:2400,y0:0,y1:272},DOOR={x:2328,y:1442};      // the boss gate: at the bottom of the dungeon, in the room with the fire
const EXITD={x:2200,y:ROOM.y1},STAIRS={x:2200,y:ROOM.y0},PILLARS=[[2080,92],[2320,92],[2080,214],[2320,214]];
const inRoom=()=>P.x>1500&&P.x<2900,inVault=()=>inRoom()&&!inKeep();         // inRoom: indoors, so the dungeon or the vault. From x 2900 on it is the home (home.js)
function roomBlocked(x,y,r){return x-r<ROOM.x0||x+r>ROOM.x1||y-r<ROOM.y0+4||y+r*.5>ROOM.y1-2||PILLARS.some(([a,b])=>x+r>a-9&&x-r<a+9&&y+r*.6>b-10&&y-r*.6<b)}
/* with friends the host's word counts, and nobody is locked in */
const doorOpen=()=>gk>0||floor1BossDefeated||!!(window.Together?.linked&&window.Watch?.mayGate),exitOpen=()=>floor1BossDefeated||!!window.Together?.linked;
const nearDoor=()=>inKeep()&&Math.hypot(P.x-DOOR.x,P.y-DOOR.y-8)<30;
const nearExit=()=>inVault()&&Math.hypot(P.x-EXITD.x,P.y-EXITD.y+8)<30;
const nearStairs=()=>inVault()&&Math.hypot(P.x-STAIRS.x,P.y-STAIRS.y-10)<32;
/* a camera corner, or a point to look at, that never shows past the edge of Floor 1 */
const camF1=(x,y)=>[VW>=OUT.x1-OUT.x0?(OUT.x0+OUT.x1-VW)/2:clamp(x,OUT.x0,OUT.x1-VW),VH>=WH+EXT?(WH-EXT-VH)/2:clamp(y,-EXT,WH-VH)],lookF1=(x,y)=>{const[a,b]=camF1(x-VW/2,y-VH/2);return[a+VW/2,b+VH/2]};
const say=(s,col='#ffb0a0')=>banner={s,t:0,small:true,col};
/* room art */
const[ROOMBG,rx]=mk(432,336);
(function(){const O='#2b1a22',X=16,Y=48;R(rx,'#140f1c',0,0,432,336);
  R(rx,'#3b3650',X,Y,400,272);
  for(let j=0;j<17;j++)for(let i=0;i<25;i++){R(rx,['#413b58','#3b3650','#37324a'][(i*7+j*3+(i*j)%5)%3],X+i*16,Y+j*16,15,15);if((i*11+j*5)%13===0)R(rx,'#554a6e',X+i*16+3,Y+j*16+5,7,1)}
  for(const[r,c]of[[96,'#6b3a3a'],[90,'#3b3650'],[72,'#8a4a32'],[68,'#3b3650']])disc(rx,c,X+200,Y+120,r,r*.6|0);
  for(let a=0;a<TAU;a+=TAU/8)R(rx,'#c9783f',X+199+Math.cos(a)*81,Y+119+Math.sin(a)*49,4,4);
  R(rx,'#6b3a3a',X+184,Y+170,32,102);R(rx,'#8a4a32',X+184,Y+170,2,102);R(rx,'#8a4a32',X+214,Y+170,2,102);
  R(rx,'#565070',0,8,432,40);for(let y=16;y<46;y+=9){R(rx,O,0,y,432,1);for(let x=(y%2?0:12);x<432;x+=24)R(rx,O,x,y,1,9)}R(rx,'#7a739a',0,8,432,3);R(rx,O,0,46,432,2);
  for(const x of[0,416]){R(rx,'#565070',x,48,16,272);for(let y=60;y<320;y+=16)R(rx,O,x,y,16,1)}
  R(rx,'#565070',0,320,432,16);R(rx,'#7a739a',0,320,432,2);R(rx,O,X,320,400,1);})();
function arch(cx,base,open,sealCol){const O='#2b1a22',x=Math.round(cx),y=Math.round(base);
  R(g,O,x-24,y-40,48,40);R(g,'#8f8a96',x-23,y-39,46,39);disc(g,O,x,y-39,24,11);disc(g,'#8f8a96',x,y-40,23,10);
  for(let j=8;j<40;j+=9){R(g,'#5f5b6b',x-23,y-j,9,1);R(g,'#5f5b6b',x+14,y-j,9,1)}R(g,'#c3beba',x-23,y-38,3,38);R(g,'#e8b45a',x-2,y-50,4,4);
  R(g,O,x-14,y-32,28,32);disc(g,O,x,y-31,13,8);R(g,open?'#120c18':'#4a3f52',x-12,y-31,24,31);disc(g,open?'#120c18':'#4a3f52',x,y-31,11,7);
  if(open){const k=(Math.sin(time*3)+1)/2;g.globalAlpha=.2+k*.25;disc(g,sealCol,x,y-14,8,13);g.globalAlpha=1}
  else{for(let i=-9;i<=9;i+=6){R(g,O,x+i-1,y-35,4,35);R(g,'#77727f',x+i,y-34,2,34)}R(g,O,x-13,y-20,26,5);R(g,'#77727f',x-12,y-19,24,3);disc(g,O,x,y-18,5,5);disc(g,'#e4574a',x,y-18,3,3)}}
function prompt_(t,x,y){const w=tw(t)+8;R(g,'#2b1a22',x-w/2-1,y-1,w+2,11);R(g,'#f6e3b4',x-w/2,y,w,9);ctext(t,x,y+2,'#5a3526',null)}
function drawPillar(a,b){const O='#2b1a22';shadow(a,b,13,4);R(g,O,a-10,b-34,20,34);R(g,'#6b6488',a-9,b-33,18,32);R(g,'#8d85ac',a-9,b-33,4,32);R(g,O,a-12,b-38,24,6);R(g,'#8d85ac',a-11,b-37,22,4);R(g,'#ff7a3a',a-2,b-24,4,6);R(g,'#ffd45e',a-1,b-22,2,2)}
function drawTorch(x,y){R(g,'#2b1a22',x-2,y,5,10);R(g,'#8c5a32',x-1,y+1,3,8);const f=Math.sin(time*11+x)*1.5;g.globalAlpha=.18;disc(g,'#ff9b54',x,y-3,11,11);g.globalAlpha=1;disc(g,'#ff7a3a',x,y-3,3,4+f|0);disc(g,'#ffd45e',x,y-2,1,2)}
