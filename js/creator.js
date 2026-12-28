"use strict";
/* creator.js: the character creator. Opens once for anyone who has not chosen a look yet, and later from Pause.
   Only colours and hair are chosen here; clothes beyond that come from armor. Load AFTER hints.js and BEFORE save.js.
   The pictures and the lists of choices are in look.js. */
window.Creator=(function(){
const{HAIR,HAIR_COLORS,SKINS,EYES,OUTFITS}=Look.choices;
const PARTS=[['hair','HAIR',HAIR],['hairColor','HAIR COLOR',HAIR_COLORS],['skin','SKIN',SKINS],['eyes','EYES',EYES],['outfit','OUTFIT',OUTFITS]];
const DIRS=['down','right','up','left'],START_LOOK=()=>({hair:0,hairColor:0,skin:0,eyes:0,outfit:0});
let made=false,turn=0,gear=false;
const look=START_LOOK();
const base={update,openMenu,drawMenu,press};
/* any way out of the creator counts as a choice, so it never opens by itself twice */
openMenu=function(m){const was=menu==='look';base.openMenu(m);if(was&&menu!=='look'){made=true;save()}if(menu==='look')turn=0};
update=function(dt){if(!made&&started&&!menu&&!dialog&&!P.dead&&!warp&&!window.floor2.state.fade){openMenu('look');return}base.update(dt)};
press=function(code){if(menu==='look'&&code===bind.interact){openMenu(menu);return}base.press(code)};

function swatch(x,y,c,on,fn){const w=24,h=13,over=mouse.x>=x&&mouse.x<x+w&&mouse.y>=y&&mouse.y<y+h;
  R(g,'#2b1a22',x,y,w,h);R(g,on?'#ffd45e':over?'#fff':'#e3c48a',x+1,y+1,w-2,h-2);R(g,'#2b1a22',x+3,y+3,w-6,h-6);R(g,c,x+4,y+4,w-8,h-8);buttons.push({x,y,w,h,fn})}
function page(){
  buttons=[];const[x,y]=frameMenu('YOUR LOOK',348,204),worn=Object.values(Equip.wornAll()).some(Boolean);
  R(g,'#2b1a22',x+12,y+28,100,122);R(g,'#8fb56a',x+13,y+29,98,120);R(g,'#7da35c',x+13,y+112,98,37);
  g.globalAlpha=.25;disc(g,'#1b2410',x+62,y+130,24,7);g.globalAlpha=1;
  const im=Look.view(look,worn&&gear)[DIRS[turn]][(performance.now()/170|0)%4],k=5;
  g.drawImage(im,x+62-im.width*k/2|0,y+134-im.height*k,im.width*k,im.height*k);
  button(x+12,y+154,worn?48:100,14,'TURN',()=>turn=(turn+1)%4);if(worn)button(x+64,y+154,48,14,'ARMOR',()=>gear=!gear,gear);
  PARTS.forEach(([id,label,list],i)=>{const rx=x+126,ry=y+28+i*28;text(label,rx,ry,'#2f7f86',null);text(list[look[id]].name,rx+tw(label)+8,ry,'#8a5a10',null);
    list.forEach((c,j)=>{const on=look[id]===j,fn=()=>{look[id]=j;beep(620,.05,'triangle',.03,80)};
      if(c.show)swatch(rx+j*28,ry+9,c.show,on,fn);else button(rx+j*52,ry+9,49,13,c.name,fn,on)})});
  button(x+126,y+170,98,16,'RANDOM',()=>{for(const[id,,l]of PARTS)look[id]=Math.random()*l.length|0;beep(740,.08,'triangle',.04,200)});
  button(x+235,y+170,98,16,'DONE',()=>openMenu(menu),true);
  ctext('YOU CAN CHANGE THIS LATER FROM THE PAUSE MENU.',VW/2,y+192,'#8a7661',null)}
drawMenu=function(){if(menu==='look')return page();base.drawMenu()};

function load(d){Object.assign(look,START_LOOK());made=!!d;gear=false;if(d)for(const[id,,l]of PARTS)look[id]=clamp(d[id]|0,0,l.length-1)}
return{look,load,reset:()=>load(null),save:()=>made?{...look}:null,get made(){return made}};
})();
