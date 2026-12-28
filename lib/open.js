// How a boss fight opens: everything else leaves the screen, the camera comes down in front of the boss, it makes its entrance, and its name is shown under it.
// What each boss of the wilds does is the move called "enter" in lib/bosses.js. The one in the slime dungeon drops in from above, here.
// With "Motion effects" on Gentle it still plays, but the camera holds still and nothing shakes or flashes
"use strict";
window.OPENER=(()=>{const{sin,cos,PI,max,min,atan2,tan,atan}=Math,sm=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};
// how long it is, and when the name comes up
const TIME={gullet:[4,1.95],scowl:[4.4,2.15],cerberus:[4.7,2.3],dragons:[4.8,2.4],bones:[4.4,2.5]},PLAIN=[3.7,1.75],LAND=.95,OUT=.75;
let ov=null,on=null,hit=false;
function el(){if(ov)return ov;const d=ov=document.createElement("div");d.id="opn";d.hidden=true;d.innerHTML='<i class="rt"></i><i class="rb"></i><div class="rn" role="status"><small>Boss fight</small><b></b></div><button type="button">Skip</button>';$("stage").append(d);
 d.addEventListener("pointerdown",e=>{if(e.target.tagName!=="BUTTON"){e.preventDefault();e.stopPropagation()}});d.lastChild.onclick=skip;
 addEventListener("keydown",e=>{if(!on||e.ctrlKey||e.metaKey||e.altKey)return;if(!["Escape","Enter","Space"].includes(e.code))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)skip()},true);return d}
const plain=()=>cur&&cur.type==="boss"&&!cur.staged&&foes.find(f=>f.type==="boss"&&f.hp>0);
// nobody is fighting it yet, so it has not come in yet
const early=()=>!!cur&&cur.type==="boss"&&!cur.done&&!cur.live&&!mates().some(q=>q.room===cur.i&&q.live);
function start(t=0){cur.shown=true;const crew=mates().length>0,T=TIME[cur.staged?theme.lair:""]||PLAIN,e=el(),n=e.querySelector(".rn");hit=false;J.intro=on={t,crew,dur:T[0],name:T[1],boss:true};n.className="rn";n.children[1].textContent=theme.boss||"The Big Fella";n.style.setProperty("--c","#ff6b86");
 e.lastChild.hidden=crew;e.hidden=false;void e.offsetWidth;e.className="on";$("stage").classList.add("riting");firing=false}
// with friends it plays to the end, so that everybody starts the fight together
function skip(){if(on&&!on.crew&&on.t>.3)on.t=max(on.t,on.dur-OUT)}
function close(){on=null;if(P&&P.m)P.m.visible=true;if(ov){ov.className="";ov.hidden=true}$("stage").classList.remove("riting");const f=plain();if(f)stand(f)}
// back to how it stands in a fight
function stand(f){const u=f.m.userData;f.m.position.y=0;u.rig.scale.set(1,1,1);u.rig.rotation.x=u.head.rotation.x=0;u.mouth.scale.y=1}
function drop(f){const t=on?on.t:0,q=f.m.position,u=f.m.userData;q.y=t<LAND?12*(1-(t/LAND)**2):0;if(!on)return;
 const a=t-LAND,s=a<0?1.1:1-.42*Math.exp(-a*6)*cos(a*17);u.rig.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));
 if(a>=0&&!hit){hit=true;if(a<.4){SFX.play("boom",{vol:1.1});shake=max(shake,.5);shockwave(q,3.2);for(let i=0;i<16;i++){const k=i/16*PI*2,m=chip(.16,.16,.16,q.x+sin(k)*.8,.15,q.z+cos(k)*.8,theme.stone?theme.stone[i%theme.stone.length]:0x8b8478);fxs.push({m,vx:sin(k)*(2.6+i%3),vz:cos(k)*(2.6+i%3),vy:2.6+i%2,life:.8})}}}
 const k=sm((t-1.55)/.25)*(1-sm((t-2.75)/.3));if(k>0){const j=sin(t*50)*.04;u.arms.forEach((b,i)=>{b.rotation.x+=(-2.2+j-b.rotation.x)*k;b.rotation.z+=((i?.9:-.9)-b.rotation.z)*k});u.head.rotation.x=-.5*k;u.rig.rotation.x=-.18*k;u.mouth.scale.y=1+3*k;if(!on.roar){on.roar=true;SFX.play("roar_dog",{rate:.8});shake=max(shake,.3)}}else{u.head.rotation.x=u.rig.rotation.x=0;u.mouth.scale.y=1}}
function tick(dt){const e=early();if(on&&!cur.staged)fxTick(dt);if(on&&J.intro!==on)close();const f=(on||e)&&plain();if(f)drop(f);else if(!on&&cur&&cur.type==="boss"&&cur.live){const g=plain();if(g&&g.m.position.y>11.9)g.m.position.y=0}
 if(!on)return;const n=ov.querySelector(".rn"),out=on.t>on.dur-OUT;if(out)n.classList.replace("on","off");else if(on.t>on.name&&!on.said){on.said=true;n.classList.add("on")}if(out)ov.className=""}
// where the camera should be, and how far it has come from its usual place
function shot(aspect,at){const o=on||{t:0,dur:1},wide=cur.staged,f=wide?null:plain(),cx=f?f.m.position.x:0,cz=f?f.m.position.z:0,u=o.t/o.dur,duo=wide&&(theme.pair||theme.plan),a=atan2(at.x-cx,at.z-cz)+(duo?.2:aspect>1?1.35:1)*(calm?.5:.7-.24*sm(u)),r=calm||duo?7:7-.6*sm(u*1.3);
 const W=duo?9.4:5.4,H=duo?5.9:wide?4.9:4.2,ty=duo?2.05:wide?1.6:1.2,fov=2*atan(max(H/2,W/2/aspect)/r)*180/PI;
 if(on&&P.m)P.m.visible=!(aspect>1&&o.t>.3&&o.t<o.dur-OUT*.7); // in a wide shot your own head would be in the way
 return{w:sm(o.t/.5)*(1-sm((o.t-o.dur+OUT)/OUT)),x:cx,y:ty,z:cz,px:cx+sin(a)*r,py:1.55,pz:cz+cos(a)*r,fov:min(78,fov)}}
return{start,skip,at:()=>on&&J.intro===on?max(.01,on.t):0,tick,shot,early,get on(){return!!on}}})();
