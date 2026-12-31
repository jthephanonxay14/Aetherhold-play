"use strict";
/* equipment.js: gear catalog, loadout, stat bonuses and the tabbed inventory. Load AFTER floor2.js, BEFORE save.js.
   Ownership comes from existing save data; only the player's choices (loadout) are new. */
window.Equip=(function(){
const blank=()=>({weapon:null,accessory:null,edge:true,coat:true,signet:false,heal:'potion',wear:{},levels:null,second:null,held:null,noHelm:false});   // wear: slot -> piece id or null. One piece per slot, by design
let aset=0,wpage=0,load_=blank(),wtab='swordsman',tab=0,pick='starter',page=0,wheelAt=0,msg='';
const S=()=>window.floor2.save(),onF2=()=>window.floor2.state.on;

/* ---------- catalog ---------- */
/* WEAPONS SCALE WITH YOU. None is better for being newer: a smith can raise any of them to your own level, and at the same level they all hit equally hard.
   base = the level it is found at. trait = what makes it different. Levels bought are saved as loadout.levels */
const atkAt=l=>l<=10?.1*(l-1):.9+.05*(l-10);
const levelOf=id=>WEAPONS[id].base+(load_.levels?.[id]||0),atkOf=id=>atkAt(levelOf(id));
const raiseCost=id=>levelOf(id)*(WEAPONS[id].trait==='cheap'?10:20);
const TRAIT={cheap:'COSTS HALF AS MUCH TO LEVEL UP',light:'MOVE SPEED +6%',fierce:'+10% DAMAGE TO BOSSES AND ELITES',keen:'+8% CRITICAL HIT CHANCE',
  quick:'DRAWS 15% FASTER',pierce:'FULL SHOTS PIERCE ONE MORE FOE',chill:'FULL SHOTS SLOW FOR 1.5 SECONDS',
  wide:'ORBS BURST 25% WIDER',potent:'SKILLS HIT 10% HARDER',focus:'SKILLS COOL DOWN 10% FASTER',
  riposte:'+15% DAMAGE JUST AFTER A DODGE',twin:'EVERY 3RD FULL SHOT FIRES TWO',well:'ORBS THAT HIT GIVE 4 STAMINA',toll:'3RD SWING SLOWS FOR 1.5 SECONDS',
  wave:'3RD SWING SENDS OUT A WAVE',snap:'QUICK, LIGHT SHOTS HIT HARDER',ripple:'ORBS BURST A SECOND TIME, SMALLER',overflow:'HEALING AT FULL HP BECOMES A SHIELD',
  tip:'THE POINT HITS HARDER THAN THE EDGE',fetch:'SPENT ARROWS GIVE AN INSTANT DRAW',linger:'ORBS LEAVE EMBERS ON THE GROUND',answer:'AFTER A BLOW, YOUR SWING HITS DOUBLE',
  turning:'3RD SWING ALSO STRIKES BEHIND YOU',steady:'DRAWS FASTER WHILE YOU STAND STILL',fifth:'EVERY 5TH ORB BURSTS MUCH WIDER',crowd:'MORE FOES IN A SWING, MORE HEALING',
  mend:'SWINGS HEAL 50% MORE',sturdy:'TAKE 6% LESS DAMAGE',bloom:'HEALING SKILLS HEAL 20% MORE'};
/* eight weapons per class. t = tier: 0 yours from the start, 1 bought from Bram, 2 crafted by Bram from ivory, 3 forged by Brannoc, 4 forged by a smith from Floor 3 silver, 5 the same once Floor 4 has been seen, 6 once Floor 5 has, 7 once Floor 6 has.
   Swords keep their older save fields; the other classes' weapons are inv.<id> (1 = owned, 2 = upgraded by Brannoc) */
const WEAPONS={},LINES={swordsman:[],archer:[],mage:[],healer:[]},LINE_NAME={swordsman:'SWORDS',archer:'BOWS',mage:'STAVES',healer:'MACES'};
const SWORD={ironleaf:()=>sword?1:0,fang:()=>inv.fang?1:0,edge:()=>S().gear.edge};
const has=id=>WEAPONS[id].t===0?1:SWORD[id]?SWORD[id]():inv[id]||0;
for(const[cls,id,name,trait]of[
  ['swordsman','starter','STARTER SWORD','cheap'],['swordsman','ironleaf','IRONLEAF BLADE','light'],['swordsman','fang','GRIMTUSK FANG','fierce'],['swordsman','edge','BRIARSTEEL EDGE','keen'],['swordsman','mistsaber','HUSHSILVER SABER','riposte'],['swordsman','streamsword','STREAMCUTTER','wave'],['swordsman','dusksword','DUSKWALL ESTOC','tip'],['swordsman','spokesword','SPOKEBLADE','turning'],
  ['archer','starterbow','STARTER BOW','cheap'],['archer','reedbow','WINDREED BOW','quick'],['archer','tuskbow','TUSKHORN BOW','pierce'],['archer','thornbow','DUSKTHORN LONGBOW','chill'],['archer','mistbow','MISTSTRING BOW','twin'],['archer','heronbow','HERONWING BOW','snap'],['archer','duskbow','GUTTERLIGHT BOW','fetch'],['archer','spokebow','RIDGEWIND BOW','steady'],
  ['mage','starterstaff','STARTER STAFF','cheap'],['mage','mossstaff','MOSSGLOW STAFF','wide'],['mage','tuskstaff','TUSKFIRE STAFF','potent'],['mage','thornstaff','BRIARSTAR STAFF','focus'],['mage','lampstaff','LAMPSILK STAFF','well'],['mage','glassstaff','RIVERGLASS STAFF','ripple'],['mage','duskstaff','LAMPLIGHT STAFF','linger'],['mage','spokestaff','HUBLIGHT STAFF','fifth'],
  ['healer','startermace','STARTER MACE','cheap'],['healer','bellmace','DAWNBELL MACE','mend'],['healer','tuskmace','TUSKGUARD MACE','sturdy'],['healer','thornmace','ROSETHORN MACE','bloom'],['healer','watchmace','WATCHBELL MACE','toll'],['healer','lilymace','WATERLILY MACE','overflow'],['healer','duskmace',"FOUNDER'S MACE",'answer'],['healer','spokemace','MILLSTONE MACE','crowd']]){
  const t=LINES[cls].push(id)-1;
  WEAPONS[id]={cls,t,name,trait,own:()=>has(id)>0,get base(){return[1,4,6,9,12,15,18,21][t]+(t===3&&has(id)>1?2:0)},      // Brannoc's upgrade is worth two levels
    from:['YOUR FIRST WEAPON.','SOLD BY BRAM ON FLOOR 1.','BRAM CRAFTS IT, OR A RARE GRIMTUSK DROP.','THE ALPHA HUNT, OR FORGE AT BRANNOC.','A SMITH, FROM FLOOR 3 SILVER.','A SMITH, WITH IVORY FROM FLOOR 1.','A SMITH, WITH BRIARSTEEL FROM FLOOR 2.','A SMITH, WITH ELDERBARK FROM FLOOR 2.'][t]}}
/* nothing hints at the work of a floor nobody has seen */
const late=t=>t===5&&!window.Floor4?.known||t===6&&!window.Floor5?.known||(t===7||t===11)&&!window.Floor6?.known;      // by weapon tier. Armor set 4 goes with tier 5, set 5 with tier 6, set 10 with tier 7
const tier=t=>LINES[Classes.id][t];         // the weapon of that tier for the class in use
function give(id,n=1){if(id==='ironleaf')sword=true;else if(id==='edge')S().gear.edge=n;else inv[id]=n}
const ACC={thorn:{name:'THORNFANG CHARM',spd:.1,own:()=>S().elites.includes('thornfang'),from:'DEFEAT THORNFANG IN THE WEST THICKET.'},
  lantern:{name:'PALE CAP LANTERN',hp:30,own:()=>S().elites.includes('palecap'),from:'DEFEAT THE PALE CAP IN THE DEEP WOODS.'},
  heart:{name:'MIREBACK HEARTSTONE',def:4,own:()=>S().elites.includes('mireback'),from:'DEFEAT OLD MIREBACK IN THE EAST RUINS.'},
  antler:{name:'GRAVEHORN ANTLER',atk:.12,own:()=>S().fieldBoss,from:'DEFEAT GRAVEHORN.'},
  claw:{name:"WARDEN'S CLAW",atk:.06,def:4,own:()=>!!window.Floor3?.state.boss,from:'DEFEAT MOSSJAW ON FLOOR 3.'},
  keeper:{name:"KEEPER'S LANTERN",spd:.06,hp:25,def:2,own:()=>!!window.Labyrinth?.state.boss,from:'DEFEAT VESPER, THE FLOOR 3 BOSS.'},
  pearl:{name:'UNDERTOW PEARL',atk:.04,spd:.03,hp:25,wade:1,own:()=>!!window.Floor4?.state.boss,from:'DEFEAT THE FLOOR 4 BOSS.',note:'DEEP WATER DOES NOT SLOW YOU.'},
  hub:{name:'HUBSTONE',atk:.05,def:4,hp:35,spd:.03,own:()=>!!window.Floor6?.state.boss,from:'DEFEAT THE FLOOR 6 BOSS.'},
  clapper:{name:'BASTION CLAPPER',atk:.05,def:4,hp:35,own:()=>!!window.Floor5?.state.boss,from:'DEFEAT THE FLOOR 5 BOSS.'},
  drum:{name:'GORGE DRUMHIDE',def:2,hp:30,spring:1,own:()=>!!window.Floor4?.state.drum,from:'DEFEAT BOOMWELL ON FLOOR 4.',note:'YOU CAN DODGE AGAIN SOONER.'},
  grove:{name:'THRUMBACK BARK',def:5,hp:20,own:()=>!!window.Lands?.beaten('jungle'),from:'DEFEAT THE FIELD BOSS OF THE GREENDEEP ON FLOOR 6.'},
  eel:{name:'LIVE SCALE',atk:.03,spd:.05,hp:25,own:()=>!!window.Lands?.beaten('marsh'),from:'DEFEAT THE FIELD BOSS OF THE LOW MIRE ON FLOOR 6.'},
  kiln:{name:'KILN EMBER',atk:.1,hp:10,own:()=>!!window.Lands?.beaten('barrens'),from:'DEFEAT THE FIELD BOSS OF THE CINDERFLATS ON FLOOR 6.'},
  roc:{name:'STORM PLUME',atk:.03,spd:.08,own:()=>!!window.Lands?.beaten('high'),from:'DEFEAT THE FIELD BOSS OF THE GALE STEPS ON FLOOR 6.'},
  colossus:{name:'NOONSTONE',atk:.06,def:3,hp:10,own:()=>!!window.Lands?.beaten('dunes'),from:'DEFEAT THE FIELD BOSS OF THE AMBER DUNES ON FLOOR 6.'},
  mane:{name:'SILVERMANE TUFT',hp:40,spd:.03,own:()=>!!window.Returns?.done('silvermane'),from:'A RARE BEAST ON FLOOR 1, AFTER YOU HAVE SEEN FLOOR 3.'},
  gloam:{name:'GLOAMTAIL EMBER',atk:.05,spd:.06,own:()=>!!window.Returns?.done('gloamtail'),from:'A RARE BEAST ON FLOOR 2, AFTER YOU HAVE SEEN FLOOR 3.'},
  crown:{name:'BRIAR CROWN',atk:.08,def:3,hp:20,own:()=>S().floor2BossDefeated,from:'DEFEAT THE BRIAR SOVEREIGN.'},
  signet:{name:'RUIN SIGNET',def:2,atk:.04,own:()=>load_.signet,from:'CRAFT FROM 3 RUIN RELICS.',craft:true}};

/* armor: one row per piece. cost is materials + Marks; the vest and the coat are owned through their older save fields */
const SLOTS=['head','chest','hands','legs','feet'];
const ARMOR={
  boarcap:{slot:'head',set:1,name:'BOARHIDE CAP',def:1,cost:{hide:2},col:30},
  vest:{slot:'chest',set:1,name:'BOARHIDE VEST',def:CFG.vest.def,cost:{hide:CFG.vest.hide},col:CFG.vest.col},
  boargloves:{slot:'hands',set:1,name:'BOARHIDE GLOVES',def:1,atk:.02,cost:{hide:2},col:25},
  boarlegs:{slot:'legs',set:1,name:'BOARHIDE LEGGINGS',def:2,cost:{hide:3},col:40},
  boarboots:{slot:'feet',set:1,name:'BOARHIDE BOOTS',def:1,spd:.02,cost:{hide:2},col:35},
  thornhood:{slot:'head',set:2,name:'THORNWEAVE HOOD',def:2,cost:{briarsteel:2,elderbark:3},col:250},
  coat:{slot:'chest',set:2,name:'THORNWEAVE COAT',own:()=>S().gear.coat>0,from:'RUINS AMBUSHES, OR FORGE AT BRANNOC.'},
  thorngloves:{slot:'hands',set:2,name:'THORNWEAVE GLOVES',def:2,atk:.05,cost:{briarsteel:2,thornleaf:4},col:200},
  thornlegs:{slot:'legs',set:2,name:'THORNWEAVE LEGGINGS',def:3,cost:{briarsteel:3,elderbark:4},col:300},
  thornboots:{slot:'feet',set:2,name:'THORNWEAVE BOOTS',def:2,spd:.04,cost:{elderbark:3,thornleaf:3},col:250},
  silverhelm:{slot:'head',set:3,name:'HUSHSILVER HELM',def:3,cost:{hushsilver:2,mistpelt:2,hide:4},col:400},
  silvermail:{slot:'chest',set:3,name:'HUSHSILVER MAIL',def:13,cost:{hushsilver:4,lampsilk:3,elderbark:4},col:700},
  silvergloves:{slot:'hands',set:3,name:'HUSHSILVER GLOVES',def:3,atk:.05,cost:{hushsilver:1,mistpelt:2,thornleaf:3},col:350},
  silverlegs:{slot:'legs',set:3,name:'HUSHSILVER LEGGINGS',def:4,cost:{hushsilver:2,lampsilk:2,briarsteel:3},col:450},
  silverboots:{slot:'feet',set:3,name:'HUSHSILVER BOOTS',def:3,spd:.04,cost:{mistpelt:3,lampsilk:2,hide:4},col:400},
  tidecirclet:{slot:'head',set:4,name:'TIDEWOVEN CIRCLET',def:4,cost:{lampsilk:2,moonbloom:3,glowcap:4},col:500},
  tidemail:{slot:'chest',set:4,name:'TIDEWOVEN COAT',def:15,cost:{hushsilver:5,lampsilk:4,briarsteel:5},col:900},
  tidegloves:{slot:'hands',set:4,name:'TIDEWOVEN GLOVES',def:4,atk:.06,cost:{mistpelt:2,moonbloom:3,hide:5},col:450},
  tidelegs:{slot:'legs',set:4,name:'TIDEWOVEN LEGGINGS',def:5,cost:{hushsilver:3,mistpelt:3,ironbark:5},col:600},
  tideboots:{slot:'feet',set:4,name:'TIDEWOVEN BOOTS',def:4,spd:.05,cost:{mistpelt:3,lampsilk:2,thornleaf:5},col:500},
  duskhat:{slot:'head',set:5,name:'DUSKWARD HAT',def:5,cost:{mistpelt:3,hide:6,glowcap:4},col:600},
  duskcoat:{slot:'chest',set:5,name:'DUSKWARD COAT',def:17,cost:{hushsilver:6,lampsilk:5,elderbark:5},col:1100},
  duskgloves:{slot:'hands',set:5,name:'DUSKWARD GLOVES',def:5,atk:.07,cost:{lampsilk:3,briarsteel:4,hide:4},col:550},
  dusklegs:{slot:'legs',set:5,name:'DUSKWARD LEGGINGS',def:6,cost:{hushsilver:3,mistpelt:3,ironbark:6},col:750},
  duskboots:{slot:'feet',set:5,name:'DUSKWARD BOOTS',def:5,spd:.05,cost:{mistpelt:3,moonbloom:3,thornleaf:6},col:600},
  wheelhelm:{slot:'head',set:10,name:'WHEELWARD HELM',def:6,cost:{hushsilver:3,ironbark:6,hide:6},col:700,c:['#3f5a86','#e8dcc0','#e8785a']},
  wheelcoat:{slot:'chest',set:10,name:'WHEELWARD COAT',def:19,cost:{hushsilver:7,lampsilk:5,briarsteel:6},col:1300,c:['#3f5a86','#e8dcc0','#e8785a']},
  wheelgloves:{slot:'hands',set:10,name:'WHEELWARD GLOVES',def:6,atk:.08,cost:{hushsilver:2,mistpelt:3,thornleaf:6},col:650,c:['#3f5a86','#e8dcc0','#e8785a']},
  wheellegs:{slot:'legs',set:10,name:'WHEELWARD LEGGINGS',def:7,cost:{hushsilver:3,lampsilk:4,elderbark:6},col:850,c:['#2f4468','#7f9cc8','#e8785a']},
  wheelboots:{slot:'feet',set:10,name:'WHEELWARD BOOTS',def:6,spd:.06,cost:{mistpelt:4,moonbloom:4,hide:5},col:700,c:['#5a3a2a','#e8dcc0','#e8785a']}};
Object.assign(ARMOR,Wardrobe.ROWS);
const hasPiece=id=>ARMOR[id].own?ARMOR[id].own():!!inv[id];
const pieceDef=id=>id==='coat'?[0,6,10][S().gear.coat]||6:ARMOR[id].k?Wardrobe.def(ARMOR[id]):ARMOR[id].def;
/* saves from before armor slots have no chest choice: the coat wins over the vest, as it is the stronger one */
function wearing(slot){let id=load_.wear[slot];if(id===undefined&&slot==='chest')id=load_.coat&&hasPiece('coat')?'coat':armor==='vest'?'vest':null;
  return id&&ARMOR[id]?.slot===slot&&hasPiece(id)?id:null}
const wornSum=stat=>SLOTS.reduce((n,s)=>{const id=wearing(s);return n+(id?stat==='def'?pieceDef(id):ARMOR[id][stat]||0:0)},0);
function wear(slot,id){load_.wear[slot]=id;if(slot==='chest')armor=id==='vest'?'vest':null}
/* called when a piece is made or awarded: put it on */
const got=id=>wear(ARMOR[id].slot,id);
/* one weapon in hand, unless the secret two-sword style is on (dual.js): then second() is in the other hand */
/* only for saves from before weapon levels, which followed the newest weapon by themselves */
const bestWeapon=()=>S().gear.edge>0?'edge':inv.fang?'fang':sword?'ironleaf':'starter';
/* what each class has in hand. Swords use loadout.weapon, the others loadout.held */
const swordId=()=>{const w=load_.weapon,ok=w&&WEAPONS[w.id]?.cls==='swordsman'&&WEAPONS[w.id].own();if(!load_.levels)return ok&&w.best===bestWeapon()?w.id:bestWeapon();return ok?w.id:'starter'};
const heldBy=c=>{if(c==='swordsman')return swordId();const id=load_.held?.[c];return id&&WEAPONS[id].own()?id:LINES[c][0]};
const weaponId=()=>heldBy(window.Classes?Classes.id:'swordsman');
const put=(c,id)=>{if(c==='swordsman')load_.weapon={id};else(load_.held||={})[c]=id};
const second=()=>{const id=load_.second;return id&&id!==swordId()&&WEAPONS[id]?.own()?id:null};
const twoUp=()=>!!window.Dual?.on(),trait=t=>WEAPONS[weaponId()].trait===t||twoUp()&&WEAPONS[second()].trait===t;
/* once per save: keep in hand what was in hand, and start counting levels */
function settle(){if(!load_.levels){load_.weapon={id:swordId()};load_.levels={}}
  if(load_.held)return;load_.held={};const c=Classes.id;if(c==='swordsman')return;      // from when every class shared the sword upgrades: turn them into this class's own weapons
  LINES.swordsman.forEach((old,t)=>{const id=LINES[c][t];if(has(old)&&t)give(id,has(old));load_.levels[id]=load_.levels[old]||0;if(old===swordId())put(c,id)})}
/* a new weapon goes into the bag. It is only put in hand if it hits harder than what you hold right now */
function gain_(id){const c=WEAPONS[id].cls,mine=c===Classes.id,up=!(mine&&twoUp())&&atkOf(id)>atkOf(heldBy(c));if(up)put(c,id);
  return mine?up?' EQUIPPED':' IS IN YOUR BAG':' IS READY FOR WHEN YOU ARE '+(c==='archer'?'AN ':'A ')+Classes.LIST[c].name}
/* Bram's two weapons per class */
function obtain(id){const w=WEAPONS[id],F=CFG.forge,ivory=w.t===2?F.tusk:0,col=ivory?F.col:PRICE.sword,have=inv.tusk||0;if(w.own())return;
  if(have<ivory||coins<col){note=have<ivory?'YOU NEED '+(ivory-have)+' MORE IVORY':'YOU NEED '+(col-coins)+' MORE MARKS';beep(140,.1,'square',.04);return}
  coins-=col;if(ivory)inv.tusk-=ivory;give(id);note=w.name+gain_(id);sfx.up();save()}
/* what a smith forges from the materials of Floor 3 and up, by tier. Always with something from an older floor (user's rule) */
const SILVER={4:{cost:{hushsilver:4,lampsilk:3,ironbark:6},col:700},5:{cost:{hushsilver:5,mistpelt:4,tusk:2},col:900},6:{cost:{hushsilver:5,briarsteel:5,moonbloom:4},col:1100},7:{cost:{hushsilver:6,lampsilk:4,elderbark:5},col:1300}},silverCost=t=>Object.entries(SILVER[t].cost).map(([k,n])=>ITEMS[k].name+' '+(inv[k]||0)+'/'+n).join(', ')+', '+SILVER[t].col+' MARKS';
function smithSilver(id){if(WEAPONS[id].own())return;const f=SILVER[WEAPONS[id].t];if(coins<f.col||Object.entries(f.cost).some(([k,n])=>(inv[k]||0)<n)){note='NOT ENOUGH MATERIALS OR MARKS';beep(140,.1,'square',.04);return}
  coins-=f.col;for(const k in f.cost)inv[k]-=f.cost[k];give(id);note=WEAPONS[id].name+gain_(id);sfx.up();save()}
/* hand: 0 right, 1 left. Taking the sword from the other hand swaps the two */
function hold(id,hand){const w=WEAPONS[id];if(!w.own())return;if(w.cls!=='swordsman'){put(w.cls,id);return}const a=swordId(),b=second();
  if(hand){if(id===a){if(!b)return;load_.weapon={id:b}}load_.second=id}else{if(id===b)load_.second=a;load_.weapon={id}}}
function setStyle(two){if(two&&!second()){const id=LINES.swordsman.filter(k=>k!==swordId()&&WEAPONS[k].own()).sort((p,q)=>atkOf(q)-atkOf(p))[0];if(!id){note='YOU NEED TWO DIFFERENT SWORDS';beep(140,.1,'square',.04);return}load_.second=id}
  Dual.style(two);note=two?'TWO SWORDS. PICK ONE FOR EACH HAND':'ONE SWORD'}
function raise(id){const c=raiseCost(id);if(!WEAPONS[id].own()||levelOf(id)>=P.lv)return;if(coins<c){note='YOU NEED '+(c-coins)+' MORE MARKS';beep(140,.1,'square',.04);return}
  coins-=c;load_.levels[id]=(load_.levels[id]||0)+1;note=WEAPONS[id].name+' IS NOW LEVEL '+levelOf(id);sfx.up();save()}
const accId=()=>load_.accessory&&ACC[load_.accessory]?.own()?load_.accessory:null;
const bonus=s=>{const a=accId();return a&&onF2()?ACC[a][s]||0:0};
const meal=k=>window.Hearth?.bonus(k)||0;      // a cooked meal, while it lasts
const weaponMul=()=>1+(twoUp()?(atkOf(weaponId())+atkOf(second()))/2:atkOf(weaponId()))+wornSum('atk')+meal('atk');

/* healing item on the hotbar */
const HEALS=['potion','gpotion'],heal=()=>HEALS.includes(load_.heal)?load_.heal:'potion';
const healNow=()=>inv[heal()]>0?heal():HEALS.find(k=>inv[k]>0)||heal();
function setHeal(id){load_.heal=id;beep(700,.07,'triangle',.04,200);save();return ITEMS[id].name+' IS NOW ON KEY '+K('potion')}
/* with one kind left there is nothing to swap to */
function nextHeal(){const to=HEALS.find(k=>k!==healNow());return inv[to]>0?setHeal(to):'YOU HAVE NO '+ITEMS[to].name+'S'}

/* gear rows: slot, stats at face value, state, and the action */
const GEAR=[
  ...Object.entries(WEAPONS).map(([id,w])=>({id,cat:1,cls:w.cls,name:w.name,icon:'w_'+id,stats:()=>({atk:atkOf(id)}),own:w.own,from:w.from,on:()=>weaponId()===id||twoUp()&&second()===id,
    equip:()=>{put(w.cls,id);msg=w.name+' EQUIPPED'}})),
  ...Object.entries(ARMOR).map(([id,a])=>({id,cat:2,slot:a.slot,name:a.name,icon:id,own:()=>hasPiece(id),stats:()=>({def:pieceDef(id),atk:a.atk,spd:a.spd,hp:window.Vigor?.piece(a)}),perks:a.k?()=>Wardrobe.note(a):null,
    from:a.from||(a.set===1?"BRAM CRAFTS IT FROM BOAR HIDE.":a.set>2?'ANY SMITH ABOVE FLOOR 1 FORGES IT.':'BRANNOC FORGES IT IN MOSSBELL.'),on:()=>wearing(a.slot)===id,
    equip:()=>{const off=wearing(a.slot)===id;wear(a.slot,off?null:id);msg=a.name+(off?' REMOVED':' EQUIPPED')}})),
  {id:'sigil',cat:3,name:'CINDER SIGIL',icon:'sigil',own:()=>!!inv.sigil,stats:{def:CFG.lord.def},from:'THE FLOOR 1 BOSS.',note:'TROPHY. ALWAYS ACTIVE.',on:()=>!!inv.sigil,passive:true},
  ...Object.entries(ACC).map(([id,a])=>({id,cat:3,name:a.name,icon:'a_'+id,own:a.own,stats:{atk:a.atk,def:a.def,hp:a.hp,spd:a.spd},from:a.from,note:a.note,f2:true,craft:a.craft,on:()=>accId()===id,
    equip:()=>{load_.accessory=accId()===id?null:id;msg=load_.accessory?a.name+' EQUIPPED':'ACCESSORY REMOVED'}}))];

const ITEM_LIST=[['potion',4],['gpotion',4],['stew',4],['pie',4],['soup',4],['skewer',4],['roast',4],['hide',5],['meat',5],['tusk',5],['glowcap',5],['ironbark',5],['thornleaf',5],['moonbloom',5],['briarsteel',5],['elderbark',5],['hushsilver',5],['lampsilk',5],['mistpelt',5],['relic',5],['crown',5]];
const TABS=['ALL','WEAPONS','ARMOR','ACCESS.','CONSUM.','MATERIALS'];
function rows(){
  const items=ITEM_LIST.filter(([id])=>inv[id]>0&&id!=='crown').map(([id,cat])=>({id,cat,name:ITEMS[id].name,icon:id,count:inv[id],desc:ITEMS[id].desc,own:()=>true,item:true}));
  items.push(...(window.Seals?.items()||[]));
  const gear=[...GEAR.filter(r=>!other(r)&&(r.own()||ARMOR[r.id]?.k?r.own()||Wardrobe.show(ARMOR[r.id]):!late(WEAPONS[r.id]?.t??(ARMOR[r.id]?.set||0)+1))),...GEAR.filter(r=>other(r)&&r.own()&&WEAPONS[r.id].t>0)];          // yours first, then what you own for other classes
  if(tab===0)return[...gear.filter(r=>r.own()),...items];
  if(tab===2){ // one row per body part, one column per set, then the single pieces. A place with nothing in it stays empty
    const all=gear.filter(r=>r.cat===2),cols=[1,2,3,4,5,10,6,7,8].map(n=>SLOTS.map(s=>all.find(r=>r.slot===s&&ARMOR[r.id].set===n))).filter(l=>l.some(r=>r)),one=SLOTS.map(s=>all.filter(r=>r.slot===s&&ARMOR[r.id].set===9));
    for(let i=0;one.some(l=>l[i]);i++)cols.push(one.map(l=>l[i]));
    const G=grid(),out=[],n=Math.max(1,Math.ceil(cols.length/G.c));for(let p=0;p<n;p++)for(let j=0;j<G.r;j++)for(let i=0;i<G.c;i++)out.push(cols[p*G.c+i]?.[j]||{id:'none'+out.length,hole:true,cat:2,own:()=>false,on:()=>false});return out}
  return[...gear.filter(r=>r.cat===tab),...items.filter(r=>r.cat===tab)]}

/* ---------- totals ---------- */
const statsOf=r=>typeof r.stats==='function'?r.stats():r.stats||{};
function totals(){
  const s=S(),a=accId()?ACC[accId()]:{};
  const f=onF2();
  return{atk:Math.round(((1+(P.lv-1)*.08)*weaponMul()*(f?1+s.train.might*.06+(a.atk||0):1)-1)*100),
    def:defense()+(f?s.train.guard*3+(a.def||0):0),
    hp:P.max,spd:Math.round(100*(1+(trait('light')?.06:0)+wornSum('spd')+meal('spd')+(f?a.spd||0:0)))}}
/* what the totals would be after pressing the button, without keeping the change */
function preview(r){
  const keep=JSON.stringify(load_),arm=armor,max=P.max,hp=P.hp,m=msg;
  r.equip();window.floor2.refresh();const t=totals();
  load_=JSON.parse(keep);armor=arm;window.floor2.refresh();P.max=max;P.hp=hp;msg=m;return t}

/* ---------- actions ---------- */
function commit(){window.floor2.refresh();beep(760,.08,'square',.04,300);save()}
function use(r){
  if(!r)return;
  if(r.item){if(r.id==='potion'){msg=drink('potion')?'YOU DRANK A POTION':P.hp>=P.max?'HP IS ALREADY FULL':'';return}
    if(r.id==='gpotion'){if(P.hp>=P.max){msg='HP IS ALREADY FULL';return}const h=Math.min(Math.round(120*(1+Wardrobe.perk('heal'))),P.max-P.hp);inv.gpotion--;P.hp+=h;msg='RESTORED '+h+' HP';beep(520,.2,'sine',.06,400);save();return}
    if(window.Hearth?.isMeal(r.id)){msg=Hearth.eat(r.id);return}
    msg=r.id.startsWith('seal_')?'IT WORKS BY ITSELF AT THE SEAL DOOR':'NOTHING TO DO WITH THAT HERE';return}
  if(r.craft&&!r.own()){if((inv.relic||0)<3){msg='YOU NEED 3 RUIN RELICS';beep(140,.1,'square',.04);return}inv.relic-=3;load_.signet=true;msg='RUIN SIGNET CRAFTED';sfx.up();save();return}
  if(!r.own()){msg='NOT OWNED YET';return}
  if(other(r)){msg='ONLY '+Classes.LIST[r.cls].name+' CAN USE THIS';return}
  if(r.passive){msg='ALWAYS ACTIVE';return}
  if(r.cat===1&&twoUp()){msg='A SMITH CHANGES YOUR TWO SWORDS';return}
  if(r.id===weaponId()){msg='ALREADY IN HAND';return}
  r.equip();commit()}

/* ---------- armor crafting page: Bram on Floor 1, Brannoc on Floor 2 ---------- */
const costOf=id=>Object.entries(ARMOR[id].cost).map(([k,n])=>(k==='hide'?'HIDE':ITEMS[k].name)+' '+(inv[k]||0)+'/'+n).join(', ');
function make(id){const a=ARMOR[id];if(hasPiece(id))return;
  if(coins<a.col||Object.entries(a.cost).some(([k,n])=>(inv[k]||0)<n)){note='NOT ENOUGH MATERIALS OR MARKS';beep(140,.1,'square',.04);return}
  coins-=a.col;for(const k in a.cost)inv[k]-=a.cost[k];inv[id]=1;got(id);window.floor2.refresh();note=a.name+' MADE AND EQUIPPED!';sfx.up();save()}
const statText=r=>{const s=statsOf(r);return['DEF +'+s.def,s.atk?'ATK +'+Math.round(s.atk*100)+'%':'',s.spd?'SPEED '+(s.spd>0?'+':'')+Math.round(s.spd*100)+'%':'',...(ARMOR[r.id]?.k?[Wardrobe.say(ARMOR[r.id].perk)]:[s.hp?'HP +'+s.hp:''])].filter(Boolean).join('  ')};
function armory(){
  buttons=[];const two=onF2(),high=two&&!!window.Floor3?.known,set=!two?1:aset||(high?3:2),list=GEAR.filter(r=>r.slot&&ARMOR[r.id].set===set),[x,y]=frameMenu(['','BOARHIDE ARMOR','THORNWEAVE ARMOR','HUSHSILVER ARMOR','TIDEWOVEN ARMOR','DUSKWARD ARMOR','WINDRUNNER ARMOR','IRONBARK ARMOR','STARSILK ARMOR','','WHEELWARD ARMOR'][set],320,204);
  /* the armor of each floor, then the three sets that belong to no floor */
  const sets=[[2,'THORN'],...(high?[[3,'SILVER']]:[]),...(late(5)?[]:[[4,'TIDE']]),...(late(6)?[]:[[5,'DUSK']]),...(late(7)?[]:[[10,'WHEEL']]),[6,'WIND'],[7,'BARK'],...(high?[[8,'STAR']]:[])],wide=32;if(two)sets.forEach(([n,s],i)=>button(x+312+(i-sets.length)*wide,y+176,wide-2,13,s,()=>{aset=n;note=''},set===n));
  text(coins+' MARKS',x+12,y+12,'#8a5a10',null);
  list.forEach((r,i)=>{const ry=y+28+i*29,own=r.own(),on=own&&r.on();R(g,'#e3c48a',x+10,ry,300,27);R(g,'#d9bd85',x+12,ry+2,23,23);gearIcon(r.icon,x+23,ry+13);
    text(r.name,x+41,ry+4,'#2f7f86',null);text(statText(r),x+150,ry+4,'#4f8038',null);if(!own&&ARMOR[r.id].cost){const s=ARMOR[r.id].col+' MARKS';text(s,x+306-tw(s),ry+3,'#8a5a10',null)}
    text(own?'OWNED - '+r.slot.toUpperCase()+' SLOT':ARMOR[r.id].cost?costOf(r.id):'SEE THE FORGE PAGE, OR RUINS AMBUSHES',x+41,ry+15,'#5a3526',null);
    if(own)button(x+256,ry+11,50,13,on?'REMOVE':'EQUIP',()=>{r.equip();note=msg;commit()},on);else if(ARMOR[r.id].cost)button(x+256,ry+11,50,13,two?'FORGE':'CRAFT',()=>make(r.id))});
  button(x+10,y+(two?176:180),44,two?13:14,'BACK',()=>openMenu(two?'f2smith':'shop'));ctext(note||(Wardrobe.FOUR[set]?'WEAR 4: '+Wardrobe.say(Wardrobe.FOUR[set])+'. DEFENSE GROWS WITH EVERY FLOOR':'ONE PIECE PER BODY PART'),two?VW/2:VW/2+20,two?y+193:y+184,'#b5503c',null)}

/* ---------- weapon page. Floor 1 (Bram): every category, as the player may still be choosing a class. Floor 2 and up: only the weapons of their class. Levels, and for those who know it, the two-sword style ---------- */
function weapons(){
  buttons=[];const me=Classes.id,f1=!onF2(),sells=f1||!!window.Floor3?.inside()||!!window.Floor4?.inside()||!!window.Floor5?.inside()||!!window.Floor6?.inside(),c=f1&&LINES[wtab]?wtab:me,mine=c===me,can=mine||!Classes.locked,two=mine&&twoUp(),[x,y]=frameMenu(f1?'WEAPONS':LINE_NAME[me],344,206);
  text(coins+' MARKS',x+12,y+12,'#8a5a10',null);
  if(f1)Object.keys(LINES).forEach((k,i)=>button(x+10+i*81,y+25,80,13,LINE_NAME[k],()=>{wtab=k;note=''},k===c));
  const all=LINES[c].filter(id=>!late(WEAPONS[id].t)||WEAPONS[id].own()),more=all.length>(f1?6:7);if(!more)wpage=0;      // Floor 1 has the row of classes on top, so it holds one less. What does not fit goes on a second page
  const list=more?wpage?all.slice(6):all.slice(0,6):all,six=all.length>5,seven=!f1&&list.length>6,H_=six?f1?22:seven?21.4:24.8:27,q=six?f1||seven?7:7.6:8,bh=six&&(f1||seven)?10:12;
  if(more)button(x+66,y+177,62,13,wpage?'PAGE 2/2':'PAGE 1/2',()=>{wpage^=1});
  list.forEach((id,i)=>{const w=WEAPONS[id],ry=Math.round(y+(seven?26:six&&!f1?27:40)+i*H_),own=w.own(),l=levelOf(id),R1=id===heldBy(c),L1=two&&id===second();R(g,'#e3c48a',x+10,ry,324,Math.floor(H_)-1);R(g,'#d9bd85',x+12,ry+1,29,Math.floor(H_)-3);
    g.globalAlpha=own?1:.45;gearIcon('w_'+id,x+27,ry+(H_>>1)-(six?1:0));g.globalAlpha=1;text(w.name,x+47,ry+2,own?'#2f7f86':'#8a7661',null);
    const power='LEVEL '+l+'   ATTACK +'+Math.round(atkOf(id)*100)+'%';
    const silver=!own&&w.t>3&&!f1;if(silver)text(silverCost(w.t),x+47,ry+2+q*2,'#5a3526',null);
    if(!silver)text(own?power+(l<P.lv&&can?'   NEXT +'+Math.round(atkAt(l+1)*100)+'%':''):sells&&w.t===1?power:sells&&w.t===2?'LEVEL '+l+'   IVORY '+(inv.tusk||0)+'/'+CFG.forge.tusk+' + '+CFG.forge.col+' MARKS':w.from,x+47,ry+2+q,own||sells&&w.t<3?'#5a3526':'#b5503c',null);
    text(TRAIT[w.trait],x+47,ry+2+(silver?q:q*2),'#8a5a10',null);
    if(!can)return ctext(Classes.LIST[c].name+' ONLY',x+281,ry+10,'#8a7661',null);
    if(silver)return button(x+232,ry+1,98,12,'FORGE',()=>smithSilver(id));
    if(!own){if(sells&&w.t<3)button(x+232,ry+(six?5:7),98,12,w.t===1?'BUY: '+PRICE.sword:'CRAFT',()=>obtain(id));return}
    if(l<P.lv)button(x+232,ry+(six?0:1),98,bh,'LEVEL UP: '+raiseCost(id),()=>raise(id));else ctext(l===P.lv?'AS HIGH AS YOU ARE':'ABOVE YOUR LEVEL',x+281,ry+4,'#4f8038',null);
    const b2=ry+(six?bh:13);if(two){button(x+232,b2,48,bh,'LEFT',()=>{hold(id,1);commit()},L1);button(x+282,b2,48,bh,'RIGHT',()=>{hold(id,0);commit()},R1)}
    else button(x+232,b2,98,bh,R1?mine?'IN HAND':'PICKED':mine?'EQUIP':'PICK',()=>{hold(id,0);commit()},R1)});
  button(x+10,y+177,50,13,'BACK',()=>openMenu(f1?'shop':'f2smith'));
  if(window.Dual?.open&&mine&&!Classes.own()){button(x+152,y+177,88,13,'ONE SWORD',()=>setStyle(false),!two);button(x+244,y+177,88,13,'TWO SWORDS',()=>setStyle(true),two)}
  if(window.Styles?.open&&mine){const on=Styles.on(),[a,b]=Styles.NAME[me];button(x+152,y+177,88,13,a,()=>{Styles.style(false);note=a},!on);button(x+244,y+177,88,13,b,()=>{Styles.style(true);note=Styles.HOW[me][0]},on)}
  ctext(note||(mine?'ANY WEAPON CAN BE RAISED TO YOUR LEVEL: '+P.lv:can?'CHOOSE THE '+Classes.LIST[c].name+' AT THE WEAPON RACK TO USE THESE':'YOUR PATH IS SET: '+Classes.LIST[me].name),VW/2,y+194,'#b5503c',null)}

/* ---------- icons ---------- */
function gearIcon(id,x,y){const O='#2b1a22';
  if(id.startsWith('seal_'))return window.Seals.icon(id.slice(5),x,y);
  if(id.startsWith('w_')&&WEAPONS[id.slice(2)].cls!=='swordsman')return Classes.weaponIcon(id.slice(2),x,y);
  if(id.startsWith('w_')){const c={w_starter:'#d8dde6',w_ironleaf:'#8cd46a',w_fang:'#ff8a6a',w_edge:'#ff8ab0',w_mistsaber:'#7fe8dc',w_streamsword:'#6fb8f0',w_dusksword:'#b9a8ff',w_spokesword:'#ffb48a'}[id];
    for(let i=0;i<13;i++){R(g,O,x-7+i-1,y+5-i-1,5,4)}for(let i=0;i<13;i++)R(g,i>10?'#fff':c,x-7+i,y+5-i,3,2);R(g,'#c9a24a',x-8,y+2,3,2);R(g,'#c9a24a',x-5,y+5,4,2);R(g,'#8a4a38',x-9,y+7,3,3);return}
  if(ARMOR[id]&&ARMOR[id].slot!=='chest'){const two=ARMOR[id].set===2,[A,B,T_]=[,['#96603f','#b67c52','#f6e3b4'],['#4f7a42','#8cc152','#c9a24a'],['#7f98ab','#d4e8f2','#7fe8dc'],['#2a7488','#6fc4c8','#f2b27a'],['#3a3658','#6a62a0','#ffd45e']][ARMOR[id].set]||ARMOR[id].c,look=Wardrobe.shape(id),L=(c,px,py,w,h)=>R(g,c,x+px,y+py,w,h),s=ARMOR[id].slot;
    if(look==='pointed'){L(O,-10,3,21,5);L(A,-9,4,19,3);L(B,-9,4,8,1);for(let i=0;i<6;i++){L(O,-6+i,1-i*2,13-i*2,3)}for(let i=0;i<6;i++){L(A,-5+i,1-i*2,11-i*2,2);L(B,-5+i,1-i*2,3,2)}L(T_,-5,1,11,2);L(T_,-1,-5,2,2);L(T_,2,-2,2,2);return}
    if(look==='greathelm'){L(O,-7,-9,15,18);L(A,-6,-8,13,16);L(B,-6,-8,4,16);L(T_,-6,-2,13,1);L(O,-5,0,11,3);L(O,0,4,1,4);L(B,-1,-8,2,6);return}
    if(look==='feather'){L(O,-8,0,17,6);L(T_,-7,1,15,2);L(A,-7,3,15,2);L(O,-6,-6,13,7);L(A,-5,-5,11,6);L(B,-5,-5,4,5);for(let i=0;i<7;i++)L(O,4+(i>>1),-10+i,4,3);for(let i=0;i<7;i++)L(T_,5+(i>>1),-9+i,2,2);return}
    if(look==='duskhat'){L(O,-10,1,21,5);L(A,-9,2,19,3);L(B,-9,2,19,1);L(O,-6,-8,13,10);L(A,-5,-7,11,9);L(B,-5,-7,4,8);L(T_,-5,-1,11,2);L('#fff6d8',3,-2,2,4);return}
    if(look==='tidecirclet'){for(let i=-8;i<=8;i++){const u=Math.round(i*i*.05);L(O,i-1,-1-u+3,3,5)}for(let i=-8;i<=8;i++){const u=Math.round(i*i*.05);L(T_,i,3-u,1,3)}for(const s of[-1,1]){L(O,s*8-2,-7,5,8);L(B,s*8-1,-6,3,6);L('#fff',s*8-1,-6,1,3)}L(O,-3,0,7,7);L(A,-2,1,5,5);L('#9fe8e0',-1,2,3,2);return}
    if(s==='head'){L(O,-7,-7,15,13);L(O,-5,-9,11,3);L(A,-6,-6,13,9);L(A,-4,-8,9,3);L(B,-4,-7,4,4);L(T_,-6,1,13,2);L(O,-3,3,7,3);if(two)L(B,3,-6,2,6)}
    if(s==='hands')for(const o of[-8,1]){L(O,o,-7,8,15);L(A,o+1,-2,6,6);L(A,o+1,-6,2,5);L(A,o+3,-6,2,5);L(B,o+5,-5,2,4);L(T_,o+1,4,6,3)}
    if(s==='legs'){L(O,-7,-8,15,17);L(A,-6,-7,13,6);L(A,-6,-1,5,9);L(A,2,-1,5,9);L(T_,-6,-7,13,2);L(B,-5,0,2,5);L(B,3,0,2,5)}
    if(s==='feet')for(const o of[-8,1]){L(O,o,-6,6,8);L(O,o,1,8,7);L(A,o+1,-5,4,8);L(A,o+1,2,6,3);L(T_,o+1,-5,4,2);L(B,o+1,5,6,2)}
    return}
  if(ARMOR[id]?.k){const[d,l,t]=ARMOR[id].c,look=ARMOR[id].shape,L=(c,px,py,w,h)=>R(g,c,x+px,y+py,w,h);
    if(look==='silvermail'){L(O,-9,-8,19,7);L(O,-7,-8,15,17);L(d,-8,-7,17,5);L(d,-6,-7,13,15);L(l,-8,-7,4,2);L(l,5,-7,4,2);L(O,-2,-8,5,4);L(l,-4,-2,2,7);L(t,-1,-1,3,3);L(O,-6,4,13,1)}
    else if(look==='duskcoat'){L(O,-8,-9,17,20);L(d,-7,-8,15,18);L(l,-7,-8,4,17);L(O,-2,-9,5,5);L(t,-3,-8,1,17);L(t,3,-8,1,17);L(O,0,-3,1,13);L(t,-7,9,6,1);L(t,2,9,6,1)}
    else if(look==='vest'){L(O,-7,-8,15,17);L(d,-6,-7,13,15);L(l,-6,-7,4,8);L(O,-2,-8,5,6);L(t,-6,4,13,2);L(O,-7,-3,2,4);L(O,6,-3,2,4)}
    else{L(O,-8,-8,17,18);L(d,-7,-7,15,16);L(O,-2,-8,5,4);L(l,0,-4,1,13);L(l,-7,-7,3,8);L(t,-6,2,13,2)}
    return}
  if(id==='silvermail'){R(g,O,x-9,y-8,19,7);R(g,O,x-7,y-8,15,17);R(g,'#7f98ab',x-8,y-7,17,5);R(g,'#7f98ab',x-6,y-7,13,15);R(g,'#d4e8f2',x-8,y-7,4,2);R(g,'#d4e8f2',x+5,y-7,4,2);R(g,O,x-2,y-8,5,4);R(g,'#d4e8f2',x-4,y-2,2,7);R(g,'#7fe8dc',x-1,y-1,3,3);R(g,'#4f6272',x-6,y+4,13,2);return}
  if(id==='duskcoat'){R(g,O,x-8,y-9,17,20);R(g,'#2c2947',x-7,y-8,15,18);R(g,'#4a4478',x-7,y-8,4,17);R(g,O,x-2,y-9,5,5);R(g,'#ffd45e',x-3,y-8,1,17);R(g,'#ffd45e',x+3,y-8,1,17);R(g,O,x,y-3,1,13);R(g,'#8a5230',x-7,y+1,15,2);R(g,'#ffd45e',x-1,y+1,3,2);R(g,'#ffd45e',x-7,y+9,6,1);R(g,'#ffd45e',x+2,y+9,6,1);return}
  if(id==='wheelcoat'){R(g,O,x-8,y-9,17,19);R(g,'#3f5a86',x-7,y-8,15,17);R(g,'#2f4468',x+4,y-8,4,17);R(g,'#e8dcc0',x-7,y-8,15,4);R(g,O,x-2,y-9,5,5);R(g,O,x,y-4,1,13);for(let i=0;i<5;i++)R(g,['#74ab58','#7fd8c0','#e8785a','#c8d4e8','#ffd45e'][i],x-7+i*3,y+2,3,3);R(g,'#e8785a',x-7,y+7,15,1);return}
  if(id==='tidemail'){R(g,O,x-8,y-8,17,18);R(g,'#2a7488',x-7,y-7,15,16);R(g,'#6fc4c8',x-7,y-7,15,2);R(g,O,x-2,y-8,5,4);for(let i=0;i<9;i++)R(g,'#f2b27a',x-5+i,y-3+i,3,2);R(g,'#174a5c',x-7,y+6,15,1);R(g,'#6fc4c8',x-7,y+7,15,2);return}
  if(id==='coat'){R(g,O,x-8,y-8,17,18);R(g,'#4f7a42',x-7,y-7,15,16);R(g,O,x-2,y-8,5,4);R(g,'#8cc152',x,y-4,1,13);R(g,'#c9a24a',x-6,y+2,13,2);return}
  const col={a_thorn:'#8cc152',a_lantern:'#b184cc',a_heart:'#8c8a94',a_antler:'#f6efe0',a_claw:'#d8d2c0',a_keeper:'#5ad0ff',a_pearl:'#6fe0d0',a_drum:'#c67a48',a_clapper:'#d9a040',a_crown:'#ffd45e',a_signet:'#6fd6c8',a_mane:'#dfe9ff',a_gloam:'#5f8cff',a_grove:'#74ab58',a_eel:'#7fd8c0',a_kiln:'#ff7a3a',a_roc:'#c8d4e8',a_colossus:'#ffd45e',a_hub:'#c98af0'}[id];
  if(col){if(id==='a_crown'){R(g,O,x-8,y-4,17,11);R(g,col,x-7,y+1,15,5);for(const i of[-7,-1,5])R(g,col,x+i,y-3,3,4);R(g,'#e4574a',x-1,y+2,3,3)}
    else if(id==='a_keeper'){R(g,O,x-3,y-9,7,4);R(g,'#8b9bb0',x-2,y-8,5,2);R(g,O,x-6,y-6,13,15);R(g,'#5c6a7a',x-5,y-5,11,13);R(g,'#0f3a48',x-3,y-3,7,9);disc(g,col,x,y+2,2,3);R(g,'#fff',x,y+1,1,2)}
    else if(id==='a_pearl'){disc(g,O,x,y+3,9,6);disc(g,'#7a4a38',x,y+3,8,5);disc(g,'#a5664c',x,y+5,6,2);disc(g,O,x,y-1,6,6);disc(g,col,x,y-1,5,5);disc(g,'#d8fff6',x-2,y-3,2,2)}
    else if(id==='a_clapper'){R(g,O,x-2,y-10,5,12);R(g,'#8c8a94',x-1,y-9,3,10);R(g,'#c3beba',x-1,y-9,1,10);disc(g,O,x,y+4,7,6);disc(g,'#7a5420',x,y+4,6,5);disc(g,col,x-1,y+3,5,4);disc(g,'#ffe9a8',x-2,y+1,2,1)}
    else if(id==='a_drum'){R(g,O,x-8,y-6,17,13);R(g,col,x-7,y-3,15,9);for(let i=0;i<4;i++){R(g,'#f6ead0',x-6+i*4,y-1,1,6);R(g,'#8c4a2c',x-4+i*4,y-1,1,6)}disc(g,O,x,y-5,8,4);disc(g,'#f6ead0',x,y-5,7,3);disc(g,'#dcc698',x+1,y-4,4,1)}
    else if(id==='a_grove'){for(let i=0;i<14;i++){const w=i<9?13-i*.3:10-(i-9)*2;R(g,O,x-w/2-1,y-7+i,w+2,2);R(g,i%4===1?'#4a3428':'#80604a',x-w/2,y-7+i,w,1)}R(g,col,x-6,y-8,8,3);R(g,'#a4cc72',x-5,y-9,4,2)}
    else if(id==='a_eel'){for(let i=0;i<15;i++){const w=Math.sin((i+1)/16*Math.PI)*12;R(g,O,x-w/2-1,y-7+i,w+2,1);R(g,i<6?col:'#2f7a72',x-w/2,y-7+i,w,1)}for(const[a,b]of[[1,-4],[-1,-1],[2,1],[0,4]])R(g,'#fff6a0',x+a,y+b,2,3)}
    else if(id==='a_kiln'){disc(g,O,x,y+1,8,8);disc(g,'#6e3426',x,y+1,7,7);disc(g,col,x,y+1,5,5);disc(g,'#ffd45e',x-1,y,3,3);for(const[a,b]of[[-6,-2],[4,3],[-2,6]])R(g,O,x+a,y+b,3,1)}
    else if(id==='a_roc'){for(let i=0;i<18;i++){const w=2+Math.sin(Math.min(1,i/14)*Math.PI)*6;R(g,O,x+6-i*.7-w/2-1,y-9+i,w+2,1);R(g,i%5===4?'#8f9fc0':col,x+6-i*.7-w/2,y-9+i,w,1);R(g,'#5a6478',x+6-i*.7,y-9+i,1,1)}}
    else if(id==='a_colossus'){disc(g,O,x,y,8,8);disc(g,'#a87842',x,y,7,7);disc(g,col,x,y,5,5);disc(g,'#fff6c2',x-1,y-1,3,3);for(let i=0;i<8;i++)R(g,col,x+Math.cos(i*.785)*9-1,y+Math.sin(i*.785)*9-1,2,2)}
    else if(id==='a_hub'){disc(g,O,x,y,9,9);disc(g,'#5c6488',x,y,8,8);disc(g,'#1a1a2c',x,y,6,6);['#74ab58','#7fd8c0','#e8785a','#c8d4e8','#ffd45e'].forEach((c,i)=>{for(let r=3;r<8;r++)R(g,c,x+Math.cos(i*1.257-1.57)*r-1,y+Math.sin(i*1.257-1.57)*r-1,2,2)});disc(g,col,x,y,2,2);R(g,'#fff',x-1,y-1,1,1)}
    else if(id==='a_claw'){for(let i=0;i<3;i++){const a=x-7+i*5;R(g,O,a-1,y-6+i%2,5,13);R(g,col,a,y-5+i%2,3,8);R(g,col,a+1,y+3+i%2,2,3)}R(g,O,x-9,y-9,18,5);R(g,'#4d6b3c',x-8,y-8,16,3)}
    else if(id==='a_antler'){for(const s of[-1,1]){R(g,O,x+s*3-2,y-7,5,15);R(g,col,x+s*3-1,y-6,3,13);R(g,col,x+s*6,y-8,2,5);R(g,col,x+s*5,y-2,3,2)}}
    else{R(g,O,x-3,y-9,7,5);R(g,'#c9a24a',x-2,y-8,5,3);disc(g,O,x,y+1,7,7);disc(g,col,x,y+1,6,6);R(g,'#fff',x-3,y-2,2,2)}return}
  icon(id,x,y)}

/* ---------- the menu ---------- */
/* the bag never hides anything: what does not fit goes on the next page. The armor tab has one row per body part.
   w and h: size of a slot. k: how large the picture in it is, always in whole device pixels. Small windows have no room for smaller pictures, so there the slots stay larger */
const grid=()=>{const big=SCALE<3,G=big?{c:7,r:5,w:23,h:25,k:1}:{c:8,r:6,w:20,h:20,k:Math.floor(SCALE*.75)/SCALE};if(tab===2)G.r=SLOTS.length;return G};
/* where the pixels of a picture lie around its middle, measured once, so that every picture sits in the middle of its slot */
const boxes=new Map();
function boxOf(id){let b=boxes.get(id);if(b)return b;b=[99,99,-99,-99];const add=(x,y,w,h)=>{b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x+w);b[3]=Math.max(b[3],y+h)};
  g.save();g.fillRect=add;g.drawImage=(m,...a)=>a.length>4?add(a[4],a[5],a[6],a[7]):add(a[0],a[1],a[2]??m.width,a[3]??m.height);
  try{gearIcon(id,0,0)}finally{delete g.fillRect;delete g.drawImage;g.restore()}
  if(b[2]<b[0])b=[-10,-10,11,11];boxes.set(id,b);return b}
/* one slot: the frame, the picture, how many, and a mark on what is worn */
function cell(r,sx,sy,G,on){const own=r&&r.own(),hot=r&&mouse.x>=sx&&mouse.x<sx+G.w&&mouse.y>=sy&&mouse.y<sy+G.h,w=G.w-1,h=G.h-1,dev=v=>Math.round(v*SCALE)/SCALE;
  R(g,'#2b1a22',sx,sy,G.w+1,G.h+1);R(g,on?'#ffd45e':hot?'#fff3d6':r&&!own?'#c0ab84':'#d9bd85',sx+1,sy+1,w,h);if(!r)return;
  const b=boxOf(r.icon),k=G.k,put=(x,y,fn)=>{g.save();g.translate(sx+1+dev(x),sy+1+dev(y));g.scale(k,k);fn();g.restore()};
  g.globalAlpha=own?1:.28;put((w-(b[2]-b[0])*k)/2-b[0]*k,(h-(b[3]-b[1])*k)/2-b[1]*k,()=>gearIcon(r.icon,0,0));g.globalAlpha=1;
  if(!own)put(w/2,h/2,()=>ctext('?',0,-5,'#2b1a22',null,2));
  if(r.count){const n=r.count>999?'999+':''+r.count;put(w,h,()=>text(n,-tw(n)-2,-7,'#fff'))}
  if(own&&!r.item&&r.on())put(0,0,()=>{R(g,'#2b1a22',0,0,8,8);R(g,'#8fdc5a',0,0,7,7);text('E',2,1,'#2b1a22',null)})}
const size=()=>{const G=grid();return G.c*G.r},pages=n=>Math.max(1,Math.ceil(n/size()));
function turn(d){const list=rows(),to=clamp(page+d,0,pages(list.length)-1);if(to===page)return;page=to;pick=list[page*size()]?.id;msg='';beep(520,.03,'square',.015)}
const other=r=>r.cls&&r.cls!==Classes.id;      // a weapon you own that belongs to another class
function fit(s,w){const out=[''];for(const word of s.split(' ')){const n=out[out.length-1]?out[out.length-1]+' '+word:word;if(tw(n)>w&&out[out.length-1])out.push(word);else out[out.length-1]=n}return out}
function draw(){
  buttons=[];const[x,y]=frameMenu('INVENTORY',368,208);
  text(coins+' MARKS',x+12,y+10,'#8a5a10',null);
  TABS.forEach((t,i)=>button(x+8+i*59,y+24,57,13,t,()=>{tab=i;page=0;msg='';pick=rows()[0]?.id},tab===i));
  const list=rows(),G=grid(),per=size(),max=pages(list.length);page=clamp(page,0,max-1);
  let sel=list.find(r=>r.id===pick&&!r.hole)||list.slice(page*per).find(r=>!r.hole);pick=sel?.id;
  for(let i=0;i<per;i++){const r_=list[i+page*per],r=r_?.hole?null:r_,sx=x+10+(i%G.c)*G.w,sy=y+42+(i/G.c|0)*G.h;
    cell(r,sx,sy,G,r&&r===sel);if(r)buttons.push({x:sx,y:sy,w:G.w,h:G.h,fn:()=>{if(pick===r.id)use(r);else{pick=r.id;msg=''}}})}
  if(tab===2){
    if(G.h<25){const on=SLOTS.map(wearing).filter(Boolean);text('YOU WEAR '+on.length+' OF '+SLOTS.length+' PIECES',x+11,y+149,'#8a5a10',null);text('DEFENSE +'+on.reduce((n,id)=>n+pieceDef(id),0)+'   MAX HP +'+on.reduce((n,id)=>n+(window.Vigor?.piece(ARMOR[id])||0),0),x+11,y+158,'#5a3526',null)}
    if(wearing('head'))button(x+286,y+7,58,12,load_.noHelm?'SHOW HELMET':'HIDE HELMET',()=>{load_.noHelm=!load_.noHelm;msg=load_.noHelm?'HELMET HIDDEN. ITS DEFENSE STILL COUNTS':'HELMET SHOWN';save()},load_.noHelm)}
  /* pages, right under the cells */
  if(max>1){button(x+10,y+172,28,13,'PREV',()=>turn(-1),page>0);ctext((page+1)+'/'+max,x+53,y+176,'#5a3526',null);button(x+68,y+172,28,13,'NEXT',()=>turn(1),page<max-1)}
  /* detail panel */
  const dx=x+178,dw=180;R(g,'#2b1a22',dx,y+42,dw,126);R(g,'#f0d9a4',dx+1,y+43,dw-2,124);
  if(!sel)ctext('NOTHING IN THIS CATEGORY YET',dx+dw/2,y+100,'#8a7661',null);
  else{const own=sel.own(),eq=own&&!sel.item&&sel.on();gearIcon(sel.icon,dx+15,y+56);text(sel.name,dx+30,y+48,'#2f7f86',null);
    text(sel.item?'OWNED: '+sel.count:sel.slot?sel.slot.toUpperCase()+' ARMOR':['','WEAPON','ARMOR','ACCESSORY'][sel.cat]+(eq?twoUp()&&sel.cat===1?sel.id===weaponId()?' - RIGHT HAND':' - LEFT HAND':' - EQUIPPED':own?'':' - NOT OWNED'),dx+30,y+57,eq?'#4f8038':'#8a7661',null);
    let ly=y+72;const line=(s,c)=>{for(const l of fit(s,dw-14)){text(l,dx+7,ly,c,null);ly+=9}};
    if(sel.item)line(sel.desc,'#5a3526');
    else{const st=statsOf(sel),parts=[st.atk!=null&&(st.atk||sel.cat===1)?'ATTACK +'+Math.round(st.atk*100)+'%':'',st.def?'DEFENSE +'+st.def:'',st.hp?'MAX HP +'+st.hp:'',st.spd?'MOVE SPEED '+(st.spd>0?'+':'')+Math.round(st.spd*100)+'%':''].filter(Boolean);
      if(sel.cat===1)line('LEVEL '+levelOf(sel.id)+(own&&levelOf(sel.id)<P.lv?'. A SMITH CAN RAISE IT TO '+P.lv:''),'#2f7f86');line(parts.join('  '),'#5a3526');if(sel.cat===1)line(TRAIT[WEAPONS[sel.id].trait],'#8a5a10');if(sel.note)line(sel.note,'#8a5a10');if(sel.perks)line(sel.perks(),'#8a5a10');if(sel.f2)line('ACTIVE FROM FLOOR 2 UP','#8a5a10');if(!own)line(sel.from,'#b5503c');
      if(other(sel))line('FOR THE '+Classes.LIST[sel.cls].name+' ONLY','#b5503c');
      else if(own&&!eq&&sel.cat===1&&!twoUp())line('REPLACES '+WEAPONS[weaponId()].name,'#8a5a10');
      const swap=own&&!eq&&sel.slot&&wearing(sel.slot)?ARMOR[wearing(sel.slot)].name:'';
      if(own&&!sel.passive&&!other(sel)&&!(sel.cat===1&&(eq||twoUp()))){const now=totals(),then=preview(sel);ly+=3;line(eq?'IF REMOVED:':swap?'INSTEAD OF '+swap+':':'IF EQUIPPED:','#2f7f86');
        /* what you would have, and the difference: two next to each other, so a long description still fits above the button */
        let n=0;for(const[k,label,u]of[['atk','ATK +','%'],['def','DEF ',''],['hp','MAX HP ',''],['spd','SPEED ','%']]){const d=then[k]-now[k];if(!d)continue;
          const s=label+then[k]+u,cx=dx+7+n%2*86;text(s,cx,ly,'#5a3526',null);text((d>0?'+':'-')+Math.abs(d),cx+tw(s)+5,ly,d>0?'#3f8a2a':'#c0392b',null);if(n++%2)ly+=9}
        if(n%2)ly+=9;if(!n)line(sel.f2&&!onF2()?'NO CHANGE ON THIS FLOOR':sel.perks?'SAME NUMBERS, ANOTHER PERK':'NO CHANGE','#8a7661')}}
    const label=sel.item?(sel.id==='potion'||sel.id==='gpotion'?'DRINK':window.Hearth?.isMeal(sel.id)?'EAT':null):!own?(sel.craft?'CRAFT ('+(inv.relic||0)+'/3 RELICS)':null):sel.passive?null:sel.cat===1?(eq||twoUp()||other(sel)?null:'EQUIP'):eq?'REMOVE':'EQUIP';
    if(HEALS.includes(sel.id)){const on=heal()===sel.id;button(dx+7,y+150,58,14,label,()=>use(sel),true);button(dx+69,y+150,104,14,on?'ON HOTBAR ['+K('potion').slice(0,5)+']':'PUT ON HOTBAR',()=>{msg=setHeal(sel.id)},on)}
    else if(label)button(dx+30,y+150,120,14,label,()=>use(sel),true)}
  const t=totals();const tx=max>1?x+100:x+10;R(g,'#e3c48a',tx,y+172,x+358-tx,13);
  [['ATK +'+t.atk+'%',0],['DEF '+t.def,56],['HP '+Math.round(P.hp)+'/'+t.hp,102],['SPEED '+t.spd+'%',180]].forEach(([s,o])=>text(s,tx+8+o,y+176,'#5a3526',null));
  ctext(msg||'ARROWS: SELECT  '+K('interact')+': USE  '+K('dodge')+': NEXT TAB  '+K('inventory')+': CLOSE',VW/2,y+192,msg?'#b5503c':'#8a7661',null)}

/* ---------- input ---------- */
function key(code){
  const list=rows();let i=Math.max(0,list.findIndex(r=>r.id===pick));
  const act=Object.keys(bind).find(a=>bind[a]===code),C_=grid().c,dir=act==='left'||code==='ArrowLeft'?-1:act==='right'||code==='ArrowRight'?1:act==='up'||code==='ArrowUp'?-C_:act==='down'||code==='ArrowDown'?C_:0;
  if(dir&&tab===2){ // the armor lies in columns that go on over the pages. Empty places are stepped over
    const per=size(),at=(c,r)=>(c/C_|0)*per+r*C_+c%C_;let c=(i/per|0)*C_+i%C_,r=i%per/C_|0;const dc=Math.abs(dir)===1?dir:0,dr=dc?0:Math.sign(dir),all=pages(list.length)*C_;
    do{c+=dc;r+=dr}while(c>=0&&c<all&&r>=0&&r<SLOTS.length&&list[at(c,r)].hole);
    if(c>=0&&c<all&&r>=0&&r<SLOTS.length)i=at(c,r);pick=list[i]?.id;msg='';page=i/per|0;return true}
  if(dir){i=clamp(i+dir,0,Math.max(0,list.length-1));pick=list[i]?.id;msg='';page=i/size()|0;return true}
  if(act==='interact'){use(list[i]);return true}
  if(act==='dodge'){tab=(tab+1)%TABS.length;page=0;msg='';pick=rows()[0]?.id;return true}
  return false}

const base={press,drawMenu,openMenu};
press=function(code){if(menu==='inventory'&&key(code))return;if((menu==='armory'||menu==='weapons')&&code===bind.interact){openMenu(menu);return}base.press(code)};
openMenu=function(m){msg='';if(m==='weapons')wtab=Classes.id;P.buffer=0;base.openMenu(m)};       // no queued swing may fire when a menu closes
drawMenu=function(){if(menu==='inventory')return draw();if(menu==='armory')return armory();if(menu==='weapons')return weapons();base.drawMenu()};

return{perk:k=>Wardrobe.perk(k),ARMOR,WEAPONS,ACC,LINES,ITEM_LIST,icon:gearIcon,has,tier,give,heldBy,obtain,levelOf,atkOf,raise,raiseCost,second,hold,setStyle,trait,settle,gain:gain_,heal,healNow,setHeal,nextHeal,weaponId,weaponMul,bonus,armorDef:()=>wornSum('def')+meal('def'),armorHp:()=>SLOTS.reduce((n,s)=>{const id=wearing(s);return n+(id?window.Vigor?.piece(ARMOR[id])||0:0)},0),wearing,got,wornAll:()=>Object.fromEntries(SLOTS.map(s=>[s,wearing(s)])),speedMul:()=>(1+bonus('spd')+wornSum('spd')+meal('spd')+(trait('light')?.06:0))*(window.Skills?Skills.speedMul():1)*(window.Floor4?Floor4.wade():1),on:k=>load_[k],
  get loadout(){return load_},load(d){load_={...blank(),...d};load_.noHelm=load_.noHelm===true;const w=load_.wear;load_.wear={};for(const s of SLOTS)if(w&&(w[s]===null||ARMOR[w[s]]?.slot===s))load_.wear[s]=w[s];
    if(load_.levels){const l=load_.levels;load_.levels={};for(const id in WEAPONS)load_.levels[id]=clamp(l[id]|0,0,99)}
    if(load_.held){const h=load_.held;load_.held={};for(const c in LINES)if(WEAPONS[h[c]]?.cls===c)load_.held[c]=h[c]}},reset(){load_={...blank(),weapon:{id:'starter'},levels:{},held:{}};tab=0;pick='starter'},
  get page(){return page},get picked(){return pick},wheel(d){const t=performance.now();if(menu!=='inventory'||t-wheelAt<160)return;wheelAt=t;turn(Math.sign(d))},rows,select(id,t=0){tab=t;pick=id;page=Math.max(0,rows().findIndex(r=>r.id===id))/size()|0},use:id=>use(rows().find(r=>r.id===id))};
})();
