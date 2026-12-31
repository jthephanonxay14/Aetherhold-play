"use strict";
/* look.js: draws the player: the look chosen in the creator, then worn gear. Each piece edits the hero's pixel rows (0-7 head, 8-13 body, 14-17 legs),
   so any mix of pieces works. Finished sprites are cached per outfit. Load AFTER equipment.js. */
window.Look=(function(){
const BASE={e:'#2b1a26',L:'#4d3128',g:'#d9a848',o:'#57392e',r:'#80502f',q:'#8ff5e6'};
/* ---------- the look ---------- */
/* h H j hair, s b skin and blush, i iris, t d c shirt, its shade and its collar, p trousers, r shoulder strap. Saved by position: only add at the end */
const HAIR=[{name:'MESSY'},{name:'SHORT'},{name:'LONG'},{name:'PONYTAIL'}];
const color=(name,show,pal)=>({name,show,pal});
const HAIR_COLORS=[color('BLACK','#363442',{h:'#363442',H:'#5f6078',j:'#282632'}),color('BROWN','#6f432b',{h:'#6f432b',H:'#9c6640',j:'#52301f'}),color('BLONDE','#dcaa4c',{h:'#dcaa4c',H:'#f6d98a',j:'#b28434'}),
  color('RED','#a83f2c',{h:'#a83f2c',H:'#d66a48',j:'#7e2c24'}),color('SILVER','#b6bac8',{h:'#b6bac8',H:'#e8ebf2',j:'#8b90a4'}),color('BLUE','#4166ac',{h:'#4166ac',H:'#7098da',j:'#2f4a84'})];
const SKINS=[color('FAIR','#f8d6b8',{s:'#f8d6b8',b:'#eeaa90'}),color('WARM','#eebb90',{s:'#eebb90',b:'#de8e6e'}),color('TAN','#c98e62',{s:'#c98e62',b:'#b0704c'}),color('DEEP','#8a573a',{s:'#8a573a',b:'#74442e'})];
const EYES=[color('DARK','#54465a',{i:'#54465a'}),color('BLUE','#3f86dc',{i:'#3f86dc'}),color('GREEN','#3f9e58',{i:'#3f9e58'}),color('AMBER','#c9802a',{i:'#c9802a'})];
const OUTFITS=[color('BLUE','#40699a',{t:'#40699a',d:'#2f4f78',c:'#26405f',p:'#3d3a48'}),color('BLACK','#44444f',{t:'#44444f',d:'#32323c',c:'#9095a4',p:'#35333e'}),
  color('RED','#a8403e',{t:'#a8403e',d:'#802f32',c:'#5e222a',p:'#403a46'}),color('GREEN','#507d4a',{t:'#507d4a',d:'#3b5f3a',c:'#2c4830',p:'#4a4038'})];
/* rows in the order front, back, side */
const TIDY=[["....hhhhhh....","...hhHHhhhh...","..hhHHhhhhhh..","..hhhhhhhhhh..","..hhsshsssjh..","..hsessssesh..","..hsissssish..","...sbssssbs..."],HEAD_U,
  ["....hhhhhh....","...hhHHhhhh...","..hhHHhhhhhh..","..hhhhhhhhhh..","..hhhhhsssss..","..hhhjsssses..","..hhjjssssis..","...hjsssssbs.."]];
const MESSY=[["....hh.hhh....","..hhhHHhhhhh..","..hhHHhhhhhhh.",".hhhhhhhjhhhh.","..hhjshhsshj..",".hhsehsssesh..","..hsissssishh.","...sbssssbs..."],
  ["....hh.hhh....","..hhhHHhhhhh..",".hhhHHhhhhhh..","..hhhhhhjhhhh.",".hhhhjhhhhhh..","..hhhhhhhjhhh.","..hjhhhjhhhh..","...j.hhj.hj..."],
  ["...hh.hhh.....","..hhhHHhhhhh..",".hhhHHhhhhhh..","..hhhhhhhhhhh.",".hhhhhjhsshs..","..hhhhsssses..",".hhhjhssssis..","..j.hssssbs..."]];
const HEADS_OF=[MESSY,TIDY,TIDY,TIDY];
/* hair that hangs past the head: [row, column, pixels], drawn over the clothes */
const HANG=[null,null,
  [[[4,1,'h'],[4,12,'h'],[5,1,'h'],[5,12,'h'],[6,1,'h'],[6,12,'h'],[7,1,'hh'],[7,11,'hh'],[8,1,'hh'],[8,11,'hh'],[9,1,'jh'],[9,11,'hj'],[10,2,'j'],[10,11,'j']],
   [[7,2,'hhhhhhhhhh'],[8,2,'hhhjhhhjhh'],[9,2,'hhjhhhhjhh'],[10,2,'hhhhjhhhhh'],[11,3,'hjhhhhjh'],[12,4,'j.hj.j']],
   [[6,1,'h'],[7,1,'hhhj'],[8,1,'hhhhj'],[9,1,'hjhhj'],[10,1,'jhhj'],[11,2,'jj']]],
  [[[2,12,'h'],[3,12,'hh'],[4,12,'hh'],[5,12,'hj'],[6,12,'j']],
   [[3,6,'gg'],[4,5,'hHhj'],[5,5,'hHhj'],[6,5,'hHhj'],[7,5,'jhhj'],[8,5,'jhhj'],[9,6,'hj'],[10,6,'j']],
   [[2,1,'g'],[3,0,'hhg'],[4,0,'Hh'],[5,0,'Hh'],[6,0,'hh'],[7,0,'hj'],[8,0,'jj'],[9,1,'j']]]];
const FRONT=["...ttcssctt...","..trrccttttt..",".tdttrrttttdt.",".sdttttrrttds.","..dLLLggLLLd..","...tttttttt..."];
const BACK=["...tttccttt...","..tttttttrrt..",".tdttttrrttdt.",".sdttrrttttds.","..dLLLLLLLLd..","...tttttttt..."];
const SIDE=["....tttcct....","....ttrttt....","....tddrtt....","....tssttt....","....LLLLgL....","....tttttt...."];
const START_LOOK={hair:0,hairColor:0,skin:0,eyes:0,outfit:0};
/* colours of each piece: k K w head, v V chest, a A hands, l M legs, o n feet */
const PAL={
  boarcap:{k:'#96603f',K:'#c98f56',w:'#f6e3b4'},thornhood:{k:'#3f6a38',K:'#6fa04a',w:'#c9a24a'},
  vest:{v:'#8a5230',V:'#c98f56'},coat:{v:'#4a7a3e',V:'#8cc152'},coat2:{v:'#3a6a48',V:'#ffd45e'},
  silverhelm:{k:'#7f98ab',K:'#dff2fa',w:'#7fe8dc'},silvermail:{v:'#6f889b',V:'#cfe4ee',z:'#7fe8dc'},silvergloves:{a:'#7f98ab',A:'#7fe8dc'},silverlegs:{l:'#4f6272',M:'#a9c2d0'},silverboots:{o:'#46586a',n:'#cfe4ee'},
  tidecirclet:{w:'#f2b27a',K:'#9fe8e0',k:'#6fc4c8'},tidemail:{v:'#2a7488',V:'#6fc4c8',z:'#f2b27a'},tidegloves:{a:'#2a7488',A:'#f2b27a'},tidelegs:{l:'#1f5266',M:'#4f9cae'},tideboots:{o:'#23495c',n:'#f2b27a'},
  duskhat:{k:'#3a3658',K:'#6a62a0',w:'#ffd45e'},duskcoat:{v:'#2c2947',V:'#4a4478',z:'#ffd45e'},duskgloves:{a:'#3a3658',A:'#ffd45e'},dusklegs:{l:'#33304c',M:'#57507e'},duskboots:{o:'#26233a',n:'#ffd45e'},
  wheelhelm:{k:'#3f5a86',K:'#7f9cc8',w:'#e8dcc0'},wheelcoat:{v:'#3f5a86',V:'#e8dcc0',z:'#e8785a'},wheelgloves:{a:'#3f5a86',A:'#e8dcc0'},wheellegs:{l:'#2f4468',M:'#7f9cc8'},wheelboots:{o:'#5a3a2a',n:'#e8dcc0'},
  boargloves:{a:'#b5713f',A:'#f6e3b4'},thorngloves:{a:'#7fae4a',A:'#e0b84a'},
  boarlegs:{l:'#a8713f',M:'#d9b27c'},thornlegs:{l:'#5a8a48',M:'#a5cf6a'},
  boarboots:{o:'#5e3826',n:'#f6e3b4'},thornboots:{o:'#35592f',n:'#c9a24a'}};
/* rows in the order front, back, side */
Object.assign(PAL,Wardrobe.PAL);const like=Wardrobe.shape;      // armor of wardrobe.js: its own colours on a shape from here or from there
const HEADS={
  /* a round cap with a rim, and a crest from front to back like the edge of a wheel */
  wheelhelm:[["......ww......","....kkwwkk....","...kKkwwkkk...","..kKkkwwkkkk..","..wwwwwwwwww..",],["......ww......","....kkwwkk....","...kKkwwkkk...","..kKkkwwkkkk..","..wwwwwwwwww.."],[".....wwww.....","...wwkkkkww...","..wkKKkkkkkw..","..kkKkkkkkkk..","..wwwwwwwwwww."]],
  duskhat:[["....kkkkkk....","...kKKkkkkk...","...wwwwwwww...",".KKKkkkkkkkkk."],["....kkkkkk....","...kKKkkkkk...","...wwwwwwww...",".KKKkkkkkkkkk."],["....kkkkkk....","...kKKkkkkk...","...wwwwwwww...","..KKkkkkkkkkk."]],
  silverhelm:[["....kkKKkk....","...kkKKkkkk...","..kkKKkkkkkk..","..kwwwwwwwwk..","..kshsssshsk..","..ksessssesk..","..ksissssisk..","...kbssssbk..."],
              ["....kkKKkk....","...kkKKkkkk...","..kkKKkkkkkk..","..wwwwwwwwww..","..kkkkkkkkkk..","..kkkKKkkkkk..","..kkkkkkkkkk..","...kkkkkkkk..."],
              ["....kkKKkk....","...kkKKkkkk...","..kkKKkkkkkk..","..kwwwwwwwww..","..kkkkksssss..","..kkkksssses..","..kkkkssssis..","...kksssssbs.."]],
  boarcap:[["..k.kkkkkk.k..","..kkkKKkkkkk..","..kkKKkkkkkk..","..wwwwwwwwww.."],
           ["..k.kkkkkk.k..","..kkkKKkkkkk..","..kkKKkkkkkk..","..wwwwwwwwww.."],
           ["...kkkkkkk....","...kkKKkkkk...","..kkKKkkkkkk..","..wwwwwwwwwww."]],
  thornhood:[["....kkkkkk....","...kkKKkkkk...","..kkKKkkkkkk..",".kkwwwwwwwwkk.",".kwhsshssshwk.",".kwsesssseswk.",".kwsissssiswk.","..kwbssssbwk.."],
             ["....kkkkkk....","...kkKKkkkk...","..kkKKkkkkkk..",".kkkkkkkkkkkk.",".kkkkkKKkkkkk.",".kkkkkKKkkkkk.",".kkkkkkkkkkkk.","..wwwwwwwwww.."],
             ["....kkkkkk....","...kkKKkkkk...","..kkKKkkkkkk..",".kkkkkkkwwww..",".kkkkkkwssss..",".kkkkkwssses..",".kkkkkwsssis..","..kkkkwsssbs.."]]};
Object.assign(HEADS,Wardrobe.HEADS);
const CHESTS={
  wheelcoat:[["..VVVcssVVVV..",".VVVVVccVVVVV.",".VzVvvzzvvVzV.",".svvvvzzvvvvs.","..vLLLggLLLv..","..vvvvzzvvvv.."],
             ["..VVVVVVVVVV..",".VVVVVVVVVVVV.",".VzVvvvvvvVzV.",".svvvvvvvvvvs.","..vLLLLLLLLv..","..vvvvvvvvvv.."],
             ["...VVVVcct....","...VVVVVct....","....VzVvzv....","....vssvzv....","....LLLLgL....","....vvvvzv...."]],
  duskcoat:[["...vzcsszvv...","..vvvzzvvvvv..",".VvvvzzvvvvvV.",".svvvzvzvvvvs.","..vLLLggLLLv..","..VvvzvvzvvV.."],
            ["...vvvvvvvv...","..VvvvvvvvvV..",".VvvvvvvvvvvV.",".svvvvvvvvvvs.","..vLLLLLLLLv..","..VvvvvvvvvV.."],
            ["....vvvczt....","....vvvvzv....","....VvvvzV....","....vssvzv....","....LLLLgL....","....vvvvzv...."]],
  tidemail:[["...VVcssVVv...","..vvVvccvVvv..",".VvzzvVvvvvvV.",".svvvzzvvvvvs.","..vLLLLzzLLv..","..vVvvvvzzVv.."],
            ["...VVVVVVVv...","..vvvvvvvvvv..",".VvvvvvvvzzvV.",".svvvvvvzzvvs.","..vLLzzLLLLv..","..vVvvvvvvVv.."],
            ["....VVvcct....","....vVvvcv....","....vvzzvv....","....vsszvv....","....LLLLgL....","....vVvvvz...."]],
  silvermail:[["..VVvcsscvVV..",".VvvvVccVvvvV.",".vvvvVzzVvvvv.",".svvvvVVvvvvs.","..vLLLggLLLv..","...vVvvvvVv..."],
              ["..VVvvvvvvVV..",".VvvvVVVVvvvV.",".vvvvvVVvvvvv.",".svvvvVVvvvvs.","..vLLLLLLLLv..","...vVvvvvVv..."],
              ["....VVvcct....","...VVvvVvt....","....vvvzvv....","....vssvvV....","....LLLLgL....","....vVvvvv...."]],
  vest:[["...VVcssVVt...","..tvVvccvVvt..",".tdvvvvccvvdt.",".stvvvvvgvvts."],
        ["...tVVVVVVt...","..tvVVvvvvvt..",".tdvvvvvvvvdt.",".stvvvvVvvvts."],
        ["....VVVcct....","....vvVvvt....","....vddvvv....","....vssvvv...."]],
  coat:[["...vVcsscVv...","..vvVvccvVvv..",".vvvvVccVvvvv.",".svvvvVVvvvvs.","..vLLLggLLLv..","..vvvVttVvvv.."],
        ["...vvVVVVvv...","..vvvvvvvvvv..",".vvvvVvvVvvvv.",".svvvvvvvvvvs.","..vLLLLLLLLv..","..vvvvVVvvvv.."],
        ["....vVVccv....","....vvvvVv....","....vvvvvV....","....vssvvV....","....LLLLgL....","...vvvvVtt...."]]};
const TAILS=[[2,3,10,11],[2,3,4,9,10,11],[3,4,5]];      // the coat hangs over the top row of the legs
const put=(m,y,x,c)=>{m[y][x]=c};

function build(o){
  const L=o.look,pal={...BASE,...HAIR_COLORS[L.hairColor].pal,...SKINS[L.skin].pal,...EYES[L.eyes].pal,...OUTFITS[L.outfit].pal};for(const id of[o.head,o.chest==='coat'&&o.fine?'coat2':o.chest,o.hands,o.legs,o.feet])Object.assign(pal,PAL[id]);
  const view=(v,head,body,legs,flip)=>[0,1,0,2].map(i=>{
    const m=[...head,...body,...legs[i]].map(r=>[...r.padEnd(14,'.')]);
    const over=(rows,y)=>rows.forEach((r,j)=>{m[y+j]=[...r]});
    /* a circlet sits in the hair instead of covering it: a band, a stone in front and a small fin on each side */
    if(like(o.head)==='tidecirclet'){for(let x=0;x<14;x++)if(m[3][x]!=='.')put(m,3,x,'w');for(const[y,x,c]of[[[3,6,'K'],[3,7,'K'],[2,1,'K'],[2,12,'K'],[3,1,'k'],[3,12,'k']],[[2,1,'K'],[2,12,'K'],[3,1,'k'],[3,12,'k']],[[1,3,'K'],[2,3,'K'],[2,4,'k'],[3,4,'k'],[3,11,'K']]][v])put(m,y,x,c)}
    else if(o.head)over(HEADS[like(o.head)][v],0);
    if(o.chest)over(CHESTS[like(o.chest)][v],8);
    if(o.legs){for(let y=13;y<18;y++)for(let x=0;x<14;x++){const c=m[y][x];if(y===13&&c==='t'||c==='p')put(m,y,x,y===15?'M':'l')}}
    if(like(o.chest)==='coat')for(const x of TAILS[v])put(m,14,x,'v');
    if(like(o.chest)==='duskcoat')for(const y of[14,15])for(const x of TAILS[v])put(m,y,x,y===15?'z':'v');      // a long one
    if(o.feet)for(let y=14;y<18;y++)for(let x=0;x<14;x++)if(m[y][x]==='o'){let e=x;while(m[y][e+1]==='o')e++;      // fold a trim along the top of each boot
      let top=true;for(let k=x;k<=e;k++)if('on'.includes(m[y-1][k]))top=false;if(top)for(let k=x;k<=e;k++)put(m,y,k,'n');x=e}
    if(o.hands)for(const x of v===2?[5,6]:[1,2,11,12]){put(m,10,x,'A');put(m,11,x,'a');put(m,12,x,'a')}      // gauntlets: a cuff, then the hand
    if(o.ring)put(m,11,v===1?1:v===2?6:12,'q');
    const hang=HANG[L.hair]&&like(o.head)!=='thornhood'?HANG[L.hair][v]:[];      // a hood tucks all of it away, a cap only what is under it
    for(const[y,x,s]of hang)if(!(o.head&&like(o.head)!=='tidecirclet'&&y<4))[...s].forEach((c,k)=>{if(c!=='.')put(m,y,x+k,c)});
    return sprite(m.map(r=>r.join('')),pal,flip)});
  const[hd,hu,hs]=HEADS_OF[L.hair];
  return{down:view(0,hd,FRONT,LEGS_F),up:view(1,hu,BACK,LEGS_F),right:view(2,hs,SIDE,LEGS_S),left:view(2,hs,SIDE,LEGS_S,true)}}

let cache={},kept=0;
/* the sprite set for a look, with or without the gear being worn */
function view(look,gear){
  if(!gear)return kept_([Object.values(look)],{look});
  const w=Equip.wornAll();if(Equip.loadout.noHelm)w.head=null;      // hidden by choice: only the picture changes
  const fine=w.chest==='coat'&&window.floor2.save().gear.coat>1,ring=Equip.loadout.accessory==='signet'&&Equip.loadout.signet;
  return kept_([Object.values(look),w.head,w.chest,w.hands,w.legs,w.feet,fine,ring],{...w,fine,ring,look})}
function kept_(id,o){const key=id.join();if(cache[key])return cache[key];if(++kept>40){cache={};kept=1}return cache[key]=build(o)}      // RANDOM can make many: start over at 40
const art=()=>view(window.Creator?Creator.look:START_LOOK,true);
/* 0 unless the Briarsteel Edge is in hand, then 1 or 2 (upgraded) */
const edge=()=>Equip.weaponId()==='edge'?window.floor2.save().gear.edge:0;
return{art,edge,view,choices:{HAIR,HAIR_COLORS,SKINS,EYES,OUTFITS}};
})();
