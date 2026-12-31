"use strict";
/* wardrobe.js: armor that does not belong to a floor. Load BEFORE equipment.js, look.js and vigor.js, which take their rows from here.
   Three sets any smith above Floor 1 forges, fifteen pieces that come with quests, ten that lie in chests.
   Their defense follows the highest floor you have reached, so they never grow old and never beat that floor's own armor by much: a piece is worn for its perk.
   Nothing is saved for quest and chest pieces. Owning them follows from the quest or the chest, so older saves have what they have earned. */
window.Wardrobe=(function(){
/* TUNING. Defense and health per floor reached, before the piece's share (k). The same numbers as the armor of the floors */
const DEF={head:[1,2,3,4,5,6],chest:[4,10,13,15,17,19],hands:[1,2,3,4,5,6],legs:[2,3,4,5,6,7],feet:[1,2,3,4,5,6]},HP={chest:[5,8,10,14,18,22],other:[2,3,5,6,8,10]};
const WIND={set:6,k:.7},BARK={set:7,k:1.2},STAR={set:8,k:.8},ONE={set:9,k:.9};
const quest=(who,q)=>()=>window[who]?.state?.[q]?.s==='done',chest=id=>()=>window.floor2.save().chests.includes(id),old=id=>()=>!!window.Returns?.state.chests.includes(id);
/* c: dark, light, trim. shape: whose pixels it borrows. fl: the floor it comes from. perk: see TEXT */
const ROWS={
  windhat:{...WIND,slot:'head',name:'WINDRUNNER CAP',perk:{stam:.08},cost:{hide:4,thornleaf:3},col:260,shape:'feather',c:['#3f7a6a','#8fd8b0','#fff3d6']},
  windcoat:{...WIND,slot:'chest',name:'WINDRUNNER JACKET',spd:.03,perk:{},cost:{hide:6,elderbark:3,thornleaf:4},col:520,shape:'coat',c:['#2f6a5c','#8fd8b0','#fff3d6']},
  windgloves:{...WIND,slot:'hands',name:'WINDRUNNER GLOVES',atk:.05,perk:{crit:.03},cost:{hide:3,briarsteel:2},col:240,c:['#3f7a6a','#8fd8b0','#fff3d6']},
  windlegs:{...WIND,slot:'legs',name:'WINDRUNNER LEGGINGS',perk:{roll:.1},cost:{hide:4,thornleaf:4},col:300,c:['#2c5a50','#5fa088','#fff3d6']},
  windboots:{...WIND,slot:'feet',name:'WINDRUNNER BOOTS',spd:.06,perk:{},cost:{hide:3,elderbark:2,moonbloom:2},col:300,c:['#274c44','#8fd8b0','#fff3d6']},
  barkhelm:{...BARK,slot:'head',name:'IRONBARK HELM',perk:{guard:.01},cost:{ironbark:4,briarsteel:2},col:320,shape:'greathelm',c:['#6a4a34','#b98a58','#e0793a']},
  barkmail:{...BARK,slot:'chest',name:'IRONBARK PLATE',spd:-.03,perk:{guard:.03},cost:{ironbark:7,briarsteel:4,elderbark:4},col:650,shape:'silvermail',c:['#5c3f2e','#b98a58','#e0793a']},
  barkgloves:{...BARK,slot:'hands',name:'IRONBARK GAUNTLETS',atk:.02,perk:{},cost:{ironbark:3,briarsteel:2},col:280,c:['#6a4a34','#b98a58','#e0793a']},
  barklegs:{...BARK,slot:'legs',name:'IRONBARK LEGGINGS',spd:-.02,perk:{guard:.02},cost:{ironbark:5,elderbark:3},col:380,c:['#4a3426','#94703f','#e0793a']},
  barkboots:{...BARK,slot:'feet',name:'IRONBARK BOOTS',perk:{guard:.01},cost:{ironbark:3,hide:4},col:300,c:['#3f2c22','#b98a58','#e0793a']},
  starhat:{...STAR,slot:'head',name:'STARSILK HAT',fl:3,perk:{cool:.03},cost:{lampsilk:3,moonbloom:2},col:420,shape:'pointed',c:['#4a3a8c','#8a78d8','#ffe9a0']},
  starrobe:{...STAR,slot:'chest',name:'STARSILK ROBE',fl:3,perk:{skill:.05},cost:{lampsilk:5,moonbloom:3,glowcap:5},col:760,shape:'duskcoat',c:['#3c2f78','#7a68c8','#ffe9a0']},
  stargloves:{...STAR,slot:'hands',name:'STARSILK GLOVES',fl:3,atk:.03,perk:{skill:.03},cost:{lampsilk:2,glowcap:4},col:360,c:['#5a48a0','#8a78d8','#ffe9a0']},
  starlegs:{...STAR,slot:'legs',name:'STARSILK LEGGINGS',fl:3,perk:{cool:.03},cost:{lampsilk:3,thornleaf:4},col:460,c:['#33286a','#6a58b0','#ffe9a0']},
  starboots:{...STAR,slot:'feet',name:'STARSILK SHOES',fl:3,spd:.03,perk:{stam:.08},cost:{lampsilk:2,mistpelt:2},col:380,c:['#2c2358','#7a68c8','#ffe9a0']},
  /* quests, in the order head, chest, hands, legs, feet */
  scoutcap:{...ONE,slot:'head',name:'SCOUT CAP',fl:2,spd:.03,perk:{},own:quest('Side','trail'),from:'THE LOST SATCHEL, A QUEST ON FLOOR 2.',shape:'feather',c:['#7a5a34','#c09a58','#d8503f']},
  sealcoat:{...ONE,slot:'chest',name:'SEALBEARER COAT',fl:2,perk:{boss:.06},own:quest('Side','seals'),from:'THE THREE SEALS, A QUEST ON FLOOR 2.',shape:'coat',c:['#7a2f3a','#d86a5a','#ffd45e']},
  lampgloves:{...ONE,slot:'hands',name:'LAMPLIGHTER GLOVES',fl:1,atk:.02,perk:{skill:.04},own:quest('First','lamp'),from:'THE DARK LAMP, A QUEST ON FLOOR 1.',c:['#8a6a2a','#e8c050','#fff3b0']},
  herblegs:{...ONE,slot:'legs',name:'HERBALIST LEGGINGS',fl:2,perk:{heal:.12},own:quest('Side','flame'),from:'THE COLD MIST, A QUEST ON FLOOR 2.',c:['#5a7a3a','#a8c86a','#e8a0c0']},
  porterboots:{...ONE,slot:'feet',name:'PORTER BOOTS',fl:1,spd:.02,perk:{stam:.12},own:quest('First','yard'),from:'THE STUCK HATCH, A QUEST ON FLOOR 1.',c:['#5a3a2a','#a8784a','#d8b070']},
  sagecirclet:{...ONE,slot:'head',name:'SCHOLAR CIRCLET',fl:2,perk:{cool:.04},own:quest('Side','ruin'),from:'THE SEALED RUIN, A QUEST ON FLOOR 2.',shape:'tidecirclet',c:['#6fd6c8','#d8fff6','#c9a24a']},
  mothmantle:{...ONE,slot:'chest',name:'MOTHLIGHT MANTLE',fl:3,perk:{skill:.06},own:quest('Errands','lights'),from:'THE SHY LIGHTS, A QUEST ON FLOOR 3.',shape:'duskcoat',c:['#8a8068','#e0d6b8','#ffe06a']},
  veingloves:{...ONE,slot:'hands',name:'PROSPECTOR GLOVES',fl:3,atk:.03,perk:{crit:.04},own:quest('Errands','vein'),from:'THE HUMMING VEINS, A QUEST ON FLOOR 3.',c:['#5a6a78','#a8c0cc','#ff9b54']},
  scalelegs:{...ONE,slot:'legs',name:'EVENHAND LEGGINGS',fl:3,perk:{guard:.03},own:quest('Errands','scale'),from:'THE OLD SCALE, A QUEST ON FLOOR 3.',c:['#4a4a58','#8a8a9c','#ffd45e']},
  millboots:{...ONE,slot:'feet',name:'MILLRACE BOOTS',fl:4,spd:.03,perk:{roll:.15},own:quest('Gorge','basin'),from:'THE DRY BASINS, A QUEST ON FLOOR 4.',c:['#2a5a7a','#6fb8e0','#e8f8ff']},
  sketchhat:{...ONE,slot:'head',name:'WAYFARER HAT',fl:4,spd:.04,perk:{},own:quest('Gorge','sketch'),from:'THE TORN SKETCHBOOK, A QUEST ON FLOOR 4.',shape:'duskhat',c:['#8a6a44','#c8a878','#5fae6a']},
  mosaicmail:{...ONE,slot:'chest',name:'MOSAIC MAIL',fl:4,perk:{guard:.05},own:quest('Gorge','mosaic'),from:'THE DROWNED MOSAIC, A QUEST ON FLOOR 4.',shape:'silvermail',c:['#2f6f8c','#8fe0d8','#ff9b6a']},
  bellgloves:{...ONE,slot:'hands',name:'BELLRINGER GLOVES',fl:5,atk:.03,perk:{boss:.06},own:quest('Dusk','bells'),from:'FIVE BELLS, A QUEST ON FLOOR 5.',c:['#7a4a24','#d9a040','#ffe9a8']},
  feastlegs:{...ONE,slot:'legs',name:'FEASTDAY LEGGINGS',fl:5,perk:{heal:.15},own:quest('Dusk','table'),from:'A TABLE FOR FIVE, A QUEST ON FLOOR 5.',c:['#7a2f4a','#c8607a','#ffe9a0']},
  danceshoes:{...ONE,slot:'feet',name:'DANCER SHOES',fl:5,spd:.04,perk:{roll:.2},own:quest('Dusk','dance'),from:'THE STONE DANCER, A QUEST ON FLOOR 5.',c:['#b8485a','#f090a0','#fff3d6']},
  /* chests */
  frosthood:{...ONE,slot:'head',name:'FROSTFUR HOOD',fl:1,perk:{guard:.03},own:old('cold'),from:'IN THE FROSTED CHEST ON FLOOR 1.',shape:'thornhood',c:['#7a92b0','#d8ecff','#ffffff']},
  deepcoat:{...ONE,slot:'chest',name:'DEEPWOOD JACKET',fl:2,perk:{crit:.05},own:chest('n1'),from:'IN A GUARDED CHEST ON FLOOR 2.',shape:'vest',c:['#2f4a3a','#6a9a6a','#c9a24a']},
  rootgloves:{...ONE,slot:'hands',name:'ROOTWOVEN GLOVES',fl:2,atk:.03,perk:{stam:.12},own:old('root'),from:'IN THE ROOT-BOUND CHEST ON FLOOR 2.',c:['#5a4a2a','#9a8a4a','#8cc152']},
  mistlegs:{...ONE,slot:'legs',name:'MISTWALKER LEGGINGS',fl:3,perk:{roll:.15},own:chest('h1'),from:'IN A CHEST ON FLOOR 3.',c:['#5a7288','#a8c4d8','#ffffff']},
  stoneboots:{...ONE,slot:'feet',name:'STONEWALKER BOOTS',fl:2,spd:.01,perk:{guard:.03},own:chest('o9'),from:'IN A GUARDED CHEST ON FLOOR 2.',c:['#55525f','#a5a1ad','#d8d2c0']},
  sunkhelm:{...ONE,slot:'head',name:'SUNKEN HELM',fl:4,hp:15,perk:{},own:chest('r14'),from:'IN A GUARDED CHEST ON FLOOR 4.',shape:'greathelm',c:['#2f6a68','#7fc8b8','#d9a040']},
  oldmail:{...ONE,slot:'chest',name:'OLD KNIGHT MAIL',fl:3,hp:25,perk:{},own:chest('h13'),from:'IN A GUARDED CHEST ON FLOOR 3.',shape:'silvermail',c:['#4a4458','#9a94ac','#d8503f']},
  herongloves:{...ONE,slot:'hands',name:'HERON GLOVES',fl:4,atk:.03,perk:{crit:.05},own:chest('r5'),from:'IN A CHEST ON FLOOR 4.',c:['#5a6f94','#dfe9ff','#ffb45e']},
  oathlegs:{...ONE,slot:'legs',name:'OATHBOUND LEGGINGS',fl:5,perk:{boss:.05},own:chest('v18'),from:'IN A GUARDED CHEST ON FLOOR 5.',c:['#2c2f44','#6a7090','#b9a8ff']},
  watchboots:{...ONE,slot:'feet',name:'NIGHTWATCH BOOTS',fl:5,spd:.07,perk:{},own:chest('v1'),from:'IN A CHEST ON FLOOR 5.',c:['#22243c','#4f5688','#ffe06a']}};
/* what four pieces of one forged set give together */
const FOUR={6:{roll:.25},7:{guard:.05},8:{cool:.06}},SET={6:'WINDRUNNER',7:'IRONBARK',8:'STARSILK'};
const TEXT={cool:n=>'COOLDOWNS -'+n+'%',skill:n=>'SKILLS +'+n+'%',crit:n=>'CRIT +'+n+'%',roll:n=>'DODGE WAIT -'+n+'%',stam:n=>'STAMINA +'+n+'%',guard:n=>'HITS TAKEN -'+n+'%',boss:n=>'BOSSES +'+n+'%',heal:n=>'HEALING +'+n+'%'};
const say=p=>Object.entries(p||{}).map(([k,v])=>TEXT[k](Math.round(v*100))).join('  ');

/* the highest floor this save has been on */
const f2seen=()=>{const f=window.floor2,s=f?.save();return !!f&&(f.state.on||s.chests.length>0||s.elites.length>0||!!window.Classes?.state?.locked)};
const top=()=>window.Floor6?.known?6:window.Floor5?.known?5:window.Floor4?.known?4:window.Floor3?.known?3:f2seen()?2:1;
const def=a=>Math.max(1,Math.round(DEF[a.slot][top()-1]*a.k)),hp=a=>Math.round((a.slot==='chest'?HP.chest:HP.other)[top()-1]*a.k)+(a.hp||0);
const show=a=>a.set===9?top()>=a.fl:top()>=(a.fl||2);
/* the sum of one perk over all that is worn */
function perk(k){const w=Equip.wornAll(),n={};let s=0;for(const slot in w){const a=ROWS[w[slot]];if(!a)continue;s+=a.perk[k]||0;n[a.set]=(n[a.set]||0)+1}for(const i in FOUR)if(n[i]>=4)s+=FOUR[i][k]||0;return s}
const count=set=>Object.values(Equip.wornAll()).filter(id=>ROWS[id]?.set===set).length;
const note=a=>[say(a.perk),FOUR[a.set]?'4 PIECES OF THIS SET: '+say(FOUR[a.set])+', YOU WEAR '+count(a.set):'','GROWS WITH EVERY FLOOR YOU REACH'].filter(Boolean).join('. ');

/* pixels for the hero: extra head shapes. Rows in the order front, back, side */
const HEADS={
  feather:[["..w.kkkkkk....","..wwkKKkkkk...","..kwKKkkkkkk..","..wwwwwwwwww.."],["....kkkkkk.w..","...kKKkkkkww..","..kkKKkkkkwk..","..wwwwwwwwww.."],["..w.kkkkkk....","..wwkKKkkkk...","..kwKKkkkkkk..","..wwwwwwwwwww."]],
  pointed:[[".......kK.....",".....kkKkk....","....wwwwwww...",".KKKkkkkkkkkk."],["......Kk......","....kkKkk.....","...wwwwwww....",".KKKkkkkkkkkk."],["...kK.........","....kKkkk.....","...wwwwwwww...","..KKkkkkkkkkk."]],
  greathelm:[["....kkKKkk....","...kkKKkkkk...","..kkKKkkkkkk..","..kkkKKkkkkk..","..kwwwwwwwwk..","..kwessssewk..","..kkkkKKkkkk..","...kkkKKkkk..."],
             ["....kkKKkk....","...kkKKkkkk...","..kkKKkkkkkk..","..wwwwwwwwww..","..kkkkkkkkkk..","..kkkKKkkkkk..","..kkkkkkkkkk..","...kkkkkkkk..."],
             ["....kkKKkk....","...kkKKkkkk...","..kkKKkkkkkk..","..kkkkkkkkkk..","..kkkkkwwwww..","..kkkkkwsses..","..kkkkkkkKKk..","...kkkkkkkkk.."]]};
const PAL={};for(const id in ROWS){const a=ROWS[id],[d,l,t]=a.c;PAL[id]=a.slot==='head'?a.shape==='tidecirclet'?{k:d,K:l,w:t}:{k:d,K:l,w:t}:a.slot==='chest'?{v:d,V:l,z:t}:a.slot==='hands'?{a:d,A:t}:a.slot==='legs'?{l:d,M:l}:{o:d,n:t}}
const shape=id=>ROWS[id]?.shape||id;

/* say so when a quest or a chest has just brought one */
const base={update};let had=null,wait=0;
const mine=()=>Object.keys(ROWS).filter(id=>ROWS[id].own?.());
update=function(dt){base.update(dt);if(!started||(wait-=dt)>0)return;wait=.4;const now=mine();
  if(had){const n=now.filter(id=>!had.includes(id));if(n.length&&n.length<3)n.forEach((id,i)=>{num(P.x,P.y+18+i*9,'+ '+ROWS[id].name,'#ffd45e',true);banner={s:'NEW ARMOR: '+ROWS[id].name+'',t:-1.5,small:true,col:'#ffd45e'}})}
  had=now;
  /* once, for a save that has done things before this armor existed */
  if(!Equip.loadout.told&&!dialog&&!menu&&!banner&&!window.Scenes?.active){if(now.length)banner={s:'OLD DEEDS EARNED YOU NEW ARMOR',t:-2.5,small:true,col:'#ffd45e'};Equip.loadout.told=true}};
return{ROWS,PAL,HEADS,SET,FOUR,shape,def,hp,show,perk,say,note,top,reset(){had=null}}})();
