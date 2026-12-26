// Beam home: call the beam in the wilds, stand still in it for a moment, and it takes you back to town. Then it needs a rest
"use strict";
window.RECALL=(()=>{const{min,max,ceil,floor,hypot}=Math,WAIT=15*60,HOLD=4,RISE=.45;let c=null,shown="";
// a clock that was turned back does not lock it away for longer than the full wait
const left=()=>{const t=stat.beam;if(!t)return 0;const s=(Date.now()-t)/1000;return s<0?WAIT:max(0,WAIT-s)};
const wild=()=>!!(lobby&&lobby.place==="wild"),name=()=>TOWNS[town].name.replace(/^The /,"the ");
const time=s=>s>=60?floor(s/60)+":"+String(floor(s%60)).padStart(2,"0"):ceil(s)+" s";
function start(){if(c||titled||playing||!lobby||trip||fallen||queue||dying||build)return;if(!wild()){say(TOWNS[lobby.place]?"You're already in town":"The beam only finds you in the wilds");SFX.play("no");return}const s=left();if(s>0){say("The beam is ready again in "+time(s));SFX.play("no");return}
 endGather();if(lobby.wild)lobby.wild.goal=null;if(P.sit)stand();const p=P.m.position;P.vx=P.vz=0;c={t:0,x:p.x,z:p.z,m:P.m,still:.25,ray:callBeam(P.m)};$("recall").hidden=false;bar();buzz(120,.3,30)}
function stop(why){if(!c)return;const u=c.m.userData;endBeam(c.ray);if(c.m.parent){restHands(u);u.legs.forEach(m=>m.rotation.set(0,0,0));u.head.rotation.set(0,0,0);u.rig.rotation.set(0,0,0);u.rig.position.set(0,0,0)}c=null;$("recall").hidden=true;if(why){say(why);SFX.play("no")}}
const bar=()=>{const e=$("recall"),k=min(1,c.t/HOLD);e.children[1].firstChild.style.width=k*100+"%"};
function tick(dt){if(!c)return;const p=P&&P.m&&P.m.position;if(!p||P.m!==c.m||!lobby||playing){c=null;$("recall").hidden=true;return}const u=P.m.userData;c.t+=dt;
 if(!c.up){// it slides to a stop first
  if(c.t<c.still){c.x=p.x;c.z=p.z}const why=hypot(p.x-c.x,p.z-c.z)>.12||P.roll>0||u.air?"You moved, so the beam let go":task||queue||P.sit||menu()||P.inv>0?"The beam let go":"";if(why){stop(why);return}bar();
  if(c.t>=HOLD){c.up=c.t;stat.beam=Date.now();keep("beams");$("recall").hidden=true;trip={t:-RISE,to:town,at:null,ry:0,beam:true};SFX.play("portal")}}
 // held up a little, then taken
 const y=.32*min(1,c.t/1.4)*(1+.12*Math.sin(c.t*2.6)),q=c.up?c.t-c.up:0;if(!calm||c.up)floatPose(u,.9,c.t);u.rig.position.y=y+q*q*9;P.m.rotation.y+=dt*(calm?0:.25+q*5)}
// the button on the map
function button(){const b=$("mbeam"),on=!playing&&wild();b.hidden=!on;if(!on)return;const s=left(),t=s>0?"Beam ready in "+time(s):"Beam to "+name();if(t!==shown||b.disabled!==s>0){shown=t;b.textContent=t;b.disabled=s>0}}
return{start,stop,tick,left,button,get on(){return!!c&&!!P&&c.m===P.m},WAIT,HOLD}})();
