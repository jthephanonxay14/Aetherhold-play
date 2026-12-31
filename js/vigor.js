/* Vigor: where maximum health comes from, besides levels, Vitality training and accessories.
   Armor (HP in ARMOR's sets), beaten bosses (for good), and a meal. Nothing is saved here: all of it follows from what is saved already,
   so older saves get what they have earned. sync() works P.max out from scratch, so it can be called at any time */
window.Vigor=(()=>{
const f2=window.floor2,base={update};
/* TUNING: per armor set, the chest and every other piece */
const SETS={1:[5,2],2:[8,3],3:[10,5],4:[14,6],5:[18,8],10:[22,10]};
/* the five floor bosses give 10, the four others 5 */
const BOSSES=[[5,()=>gk>0],[10,()=>floor1BossDefeated],[5,()=>f2.save().fieldBoss],[10,()=>f2.save().floor2BossDefeated],[5,()=>Floor3.state.boss],[10,()=>Labyrinth.state.boss],[5,()=>Floor4.state.drum],[10,()=>Floor4.state.boss],[10,()=>Floor5.state.boss],[10,()=>Floor6.state.boss],...['jungle','marsh','barrens','high','dunes'].map(id=>[5,()=>Lands.beaten(id)])];
const bosses=()=>BOSSES.reduce((n,[v,won])=>n+(won()?v:0),0);
const piece=a=>a.k?Wardrobe.hp(a):SETS[a.set]?.[a.slot==='chest'?0:1]||0;
function sync(){const max=CFG.player.hp+(P.lv-1)*10+f2.state.vit+Equip.armorHp()+bosses()+Hearth.bonus('hp');if(max===P.max)return;
  const full=P.hp>=P.max;P.max=max;if(!P.dead)P.hp=full?max:Math.min(P.hp,max)}
update=function(dt){base.update(dt);if(started)sync()};
return{sync,piece,bosses}})();
