// Champions that carry a weapon of their own. They fight with it, and sometimes it stays behind when they fall
"use strict";
window.BEARERS=(()=>{const{sin,cos,PI,min,max,random,atan2,hypot}=Math;
// who carries what: the enemy it is, the letter it has in rooms.js, its name, how often the weapon stays behind
const WHO={ruins:{id:"bow4",c:"a",name:"Slick"},mire:{id:"staff3",c:"z",name:"Old Mother Mould"},keep:{id:"sword4",c:"z",name:"The Broken Knight"},deep:{id:"sword5",c:"z",name:"Brand"},peak:{id:"crossbow3",c:"a",name:"Hailstone"}},ODDS=.15;
const of=()=>theme.plan?null:WHO[theme.look||"ruins"],ids=Object.values(WHO).map(o=>o.id);
const PLATES={bow4:{A:0x3f9a4c,K:0x1f5a38,L:0xb8f08a},crossbow3:{A:0x8fd4f0,K:0x35507c,L:0xe8fbff}};
// ---------- how they look ----------
// a bow of set slime, with drips that never fall
function jelly(w,limbs){for(const k of[-1,1]){const W=limbs[k>0?1:0];
  carve(W,strip([[.02,k*.02],[.01,k*.13],[-.05,k*.26],[-.14,k*.36],[-.165,k*.43],[-.11,k*.5]],.12,.05,18),.085,0,0,0,0x58c85a,{plane:"zy",bevel:.022});
  carve(W,strip([[.03,k*.05],[.022,k*.14],[-.035,k*.255],[-.12,k*.345]],.03,.014,12),.1,0,0,0,0xc4f78a,{plane:"zy",line:false,bevel:.005});
  sculpt(W,[[-.05,.05,.05],[-.02,.1,.1],[.03,.1,.1],[.06,.04,.04]],0,k*.49,-.115,0x7ce06a);
  for(const[y,z,h]of[[.2,-.045,.1],[.33,-.15,.075]])sculpt(W,[[-h,.03,.03],[-h*.6,.056,.056],[0,.03,.03]],0,k*y-.02,z-.015,0x7ce06a,false)}
 for(const y of[-.1,.1])part(w,.1,.035,.11,0,y,0,0x1f5a38)}
// a crossbow with a mouth full of icicles
function ice(w,W,Z){for(const k of[-1,1]){for(const[x,z,h]of[[.1,0,.17],[.2,-.03,.13],[.29,-.1,.1]])carve(w,[[k*(x-.03),Z+z-.01],[k*(x+.03),Z+z-.02],[k*(x+.015),Z+z+h]],.05,0,.015,0,k*x>.25?0xe8fbff:0xb8ecff,{bevel:.012});
  carve(w,[[.2,-.03],[.26,-.14],[.14,-.045]],.03,k*.03,0,0,0xd6f6ff,{plane:"zy"});carve(w,[[.1,.04],[.13,.13],[.04,.05]],.03,k*.045,0,0,0xb8ecff,{plane:"zy"})}
 part(w,.07,.07,.07,0,-.07,.17,0x6fd8ff,false).rotation.y=.785;ARSENAL.drifts(w,[[0xe8fbff,[.02,.02,.05],.3,.1,.36],[0x8fe0ff,[.016,.016,.04],-.31,.08,.28,1.7]])}
// a twisted root that grew a toadstool, and the small ones that followed it
function shroom(w){const B=0x5a4630,G=0xd8ff7a,R=0xa8345a;sculpt(w,[[-.4,.035,.035],[-.28,.06,.056],[-.1,.05,.054],[.08,.064,.058],[.3,.054,.06],[.56,.08,.08]],0,0,0,B);
 carve(w,strip([[-.05,-.2],[.05,-.08],[-.045,.06],[.05,.2],[-.03,.34],[.03,.46]],.03,.02,26),.07,0,0,.0,0x6f8a3a,{plane:"xy"});
 sculpt(w,[[.54,.1,.1],[.62,.13,.13],[.7,.09,.09]],0,0,0,0xf0e6c8);sculpt(w,[[.655,.3,.3],[.68,.44,.44],[.72,.45,.45],[.79,.38,.38],[.86,.22,.22],[.89,.07,.07]],0,0,0,R);sculpt(w,[[.645,.2,.2],[.665,.4,.4]],0,0,0,G,false);
 for(const[a,r,y,s]of[[.3,.17,.785,.075],[1.7,.16,.79,.06],[2.9,.175,.78,.08],[4.1,.155,.795,.06],[5.2,.175,.78,.07],[0,.0,.885,.07]])part(w,s,.035,s,sin(a)*r,y,cos(a)*r,0xffe9b8,false).rotation.y=a;
 for(const[x,y,z,s]of[[.085,.38,.03,1],[-.085,.2,-.02,.8]]){sculpt(w,[[-.05,.03,.03],[0,.034,.034]],x,y,z,0xf0e6c8,false);sculpt(w,[[0,.13*s,.13*s],[.03,.12*s,.12*s],[.06,.04,.04]],x,y,z,R)}
 ARSENAL.drifts(w,[[G,[.018,.018,.018],.24,.56,.04],[G,[.014,.014,.014],-.25,.64,-.04,2.1],[0xf4ffc8,[.012,.012,.012],.1,.98,.06,4.2]])}
// a hound's jawbone with the fire still in it, hooked at the end
function fang(w){const D=0x3a2420,F=0xff6a1a,Y=0xffd060,h=(r,z,c,l)=>{sculpt(w,r,0,0,z,c,l).rotation.x=PI/2};h([[-.1,.05,.048],[-.03,.062,.058],[.03,.052,.05],[.1,.058,.054]],0,0x6a2a1c);h([[0,.05,.05],[.025,.095,.09],[.06,.05,.05]],-.16,0xd8c4a0);
 carve(w,[[-.06,.13],[.08,.13],[.1,.4],[.13,.62],[.19,.82],[.2,1.02],[.08,.9],[-.01,.72],[-.06,.45]],.06,0,0,0,F,{line:false,bevel:.01});
 carve(w,[[-.11,.13],[.03,.13],[.045,.4],[.075,.62],[.14,.82],[.235,1.1],[.05,.97],[-.06,.76],[-.115,.48]],.08,0,0,0,D,{bevel:.02});
 for(const[z,x,s]of[[.22,.09,.8],[.36,.1,1],[.5,.115,1.1],[.64,.14,1],[.77,.18,.85]])carve(w,[[x-.045,z-.055*s],[x+.11*s,z+.045*s],[x-.03,z+.05*s]],.055,0,0,0,0xf0dcb0,{bevel:.012});
 carve(w,strip([[-.03,.2],[-.045,.36],[-.02,.5],[-.03,.64],[.03,.8],[.1,.94]],.032,.012,18),.096,0,0,0,F,{line:false,bevel:.003});carve(w,strip([[-.034,.26],[-.04,.38],[-.022,.5]],.014,.008,8),.102,0,0,0,Y,{line:false,bevel:.002});
 for(const k of[-1,1])carve(w,strip([[0,.1],[k*.1,.1],[k*.17,.15],[k*.19,.24]],.085,.02),.085,0,0,0,0xd8c4a0);part(w,.075,.1,.075,0,0,.12,F,false).rotation.y=.785;
 ARSENAL.drifts(w,[[Y,[.016,.016,.04],-.17,.02,.5],[F,[.018,.018,.045],.28,0,.62,1.7],[F,[.014,.014,.036],-.15,.01,.82,3.4]])}
// ---------- what flies out of them ----------
function shot(id,g){if(id==="bow4"){g.add(cube(.04,.04,.46,0,0,-.04,0x1f5a38,1),gem3(0x7ce06a,.13,.13,.2,0,0,.26),gem3(0xe4ffc0,.05,.05,.1,.02,.03,.32));for(const k of[-1,1])g.add(gem3(0x58c85a,.05,.05,.14,k*.07,0,-.24));g.add(gem3(0x58c85a,.18,.18,.5,0,0,.06,.3));return 0x9cf07a}
 g.add(gem3(0xb8ecff,.11,.11,.42),gem3(0xffffff,.05,.05,.26,0,.02,.06));for(let i=0;i<3;i++){const a=i*2.094;g.add(gem3(0x6fd0ff,.05,.05,.16,sin(a)*.09,cos(a)*.09,-.2))}g.add(gem3(0x6fd0ff,.2,.2,.6,0,0,0,.3));return 0xd6f6ff}
// slowed by something sticky: no frost on it
const all=(x,z,r)=>foes.filter(f=>f.hp>0&&!(f.born>0)&&hypot(f.m.position.x-x,f.m.position.z-z)<r+f.r);
function hit(s,f,x,z){if(s.id==="bow4"){chill(f,1.6);for(let i=0;i<5;i++)mote(x,.5,z,i%2?0x7ce06a:0xc4f78a,.1);SFX.play("slurp",{x,z,vol:.35,rate:1.5})}
 else if(s.id==="crossbow3"){chill(f,1.5);for(let i=0;i<5;i++)mote(x,.5,z,i%2?0xffffff:0x8fe0ff,.09);SFX.play("ice",{x,z,vol:.35,rate:1.6})}
 else if(s.id==="staff3"){for(let i=0;i<5;i++)mote(x,.5,z,i%2?0xd8ff7a:0xa8345a,.1)}}
const cut=(f,dmg,style,mine)=>{if(f.hp>0)burn(f,{dmg:dmg*1.3,style,own:mine})};
// ---------- their abilities ----------
const puddle=(x,z,r,c,o,secs)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,20),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(x,.035,z);world.add(m);later({t:0,dur:secs,mesh:m,tick:t=>{m.scale.setScalar(min(1,t/.15));m.material.opacity=o*min(1,(secs-t)/.4)}})};
const spell={
 bow4(k,aim,boost,O){const p=P.m.position,n=2+k;for(let i=0;i<n;i++){const d=2+i*1.15,a=aim+(i%2?.22:-.22)*(i?1:0),x=p.x+sin(a)*d,z=p.z+cos(a)*d;if(!openAir(x,z))continue;const g=new THREE.Group();g.add(gem3(0x7ce06a,.3,.26,.3),gem3(0xe4ffc0,.12,.12,.12,.06,.08,.06));g.position.copy(p);world.add(g);
   later({fall:g,from:.8,arc:1.8,x0:p.x,z0:p.z,x,z,t:-i*.09,dur:.5,done:()=>{if(!playing)return;blast(x,z,1.25,3.6*boost,O.style,0x7ce06a,true);puddle(x,z,1.25,0x58c85a,.5,2.4);SFX.play("splash",{x,z,vol:.8,rate:.9,gap:.04});for(let j=0;j<5;j++)later({t:-j*.45,dur:.02,done:()=>{if(playing)for(const f of all(x,z,1.2))chill(f,.9)}})}})}},
 staff3(k,aim,boost,O){const n=3+k,seen=new Set(),p=P.m.position;for(let i=0;i<n;i++){const f=nearestFoe(p.x,p.z,seen);let x,z;if(f&&hypot(f.m.position.x-p.x,f.m.position.z-p.z)<7){seen.add(f);x=f.m.position.x;z=f.m.position.z}else{const a=aim+(i-(n-1)/2)*.5;x=p.x+sin(a)*2.4;z=p.z+cos(a)*2.4}if(!openAir(x,z))continue;
   const g=new THREE.Group();sculpt(g,[[0,.16,.16],[.3,.12,.12]],0,0,0,0xf0e6c8);sculpt(g,[[.26,.5,.5],[.34,.62,.62],[.5,.4,.4],[.57,.1,.1]],0,0,0,0xa8345a);for(let j=0;j<4;j++)part(g,.1,.04,.1,sin(j*1.6)*.17,.46,cos(j*1.6)*.17,0xffe9b8,false);g.position.set(x,0,z);g.scale.setScalar(.01);world.add(g);SFX.play("slurp",{x,z,vol:.5,rate:1.3,gap:.05});
   later({t:-i*.08,dur:.55,mesh:g,tick:t=>{const s=t<.25?Math.sin(t/.25*PI*.5)*1.1:1+.35*max(0,(t-.4)/.15);g.scale.set(s,t>.4?s*.8:s,s)},done:()=>{if(!playing)return;blast(x,z,1.35,4*boost,O.style,0xd8ff7a,true);SFX.play("bubble",{x,z,rate:.7,vol:1.4,gap:.05});puddle(x,z,1.3,0xb8d84a,.3,2.2);for(let j=1;j<4;j++)later({t:-j*.6,dur:.02,done:()=>{if(!playing)return;for(let q=0;q<6;q++)mote(x+(random()-.5)*1.8,.2+random()*.6,z+(random()-.5)*1.8,0xd8ff7a,.1);for(const f of all(x,z,1.25))strike(f,.8*boost,0,0,O.style,true)}})}})}},
 sword5(k,aim,boost,O){const p={x:P.m.position.x,z:P.m.position.z},got=new Map();SFX.play("fire",{rate:.8,vol:1});for(const s of k>1?[-.45,0,.45]:[-.3,.3])for(let i=0;i<4+k;i++){const d=1+i*.8,x=p.x+sin(aim+s)*d,z=p.z+cos(aim+s)*d;if(!openAir(x,z))continue;
   later({t:-i*.055,dur:.02,done:()=>{if(!playing)return;spikes(x,z,i%2?0xffc25a:0xff6a1a,.9,3);puddle(x,z,.5,0xff5a1a,.45,1.3);for(const f of all(x,z,.7)){const n=got.get(f)||0;if(n>1)continue;got.set(f,n+1);strike(f,2.5*boost,sin(aim)*1.6,cos(aim)*1.6,O.style,true);cut(f,2*boost,O.style,true)}for(const c of[...crates]){const o=SMASH.part(c,x,z);if(hypot(o.x-x,o.z-z)<.8)breakCrate(c,9)}}})}},
 crossbow3(k,aim,boost,O){const n=5+2*k;for(let i=0;i<n;i++)later({t:-i*.07,dur:.01,done:()=>{if(!playing)return;const p=P.m.position,a=aim+(random()-.5)*.3;shoot(p.x+sin(aim)*.45,p.z+cos(aim)*.45,sin(a)*15,cos(a)*15,true,2*boost,"crossbow","crossbow3");Object.assign(shots[shots.length-1],{own:true,style:O.style});SFX.play("ice",{vol:.35,rate:1.5+i*.05,gap:.03})}})}};
const icon={bow4:g=>{for(const[x,y,s]of[[-.27,-.16,.66],[.26,-.22,.52],[.02,.2,.95]]){g.add(gem3(0x58c85a,.25*s,.3*s,.25*s,x,y,0),gem3(0xe4ffc0,.08*s,.09*s,.08*s,x-.06*s,y+.07*s,.2))}},
 staff3:g=>{for(const[x,y,s]of[[0,-.3,1],[-.34,-.34,.55],[.33,-.34,.62]]){const q=new THREE.Group();sculpt(q,[[0,.16,.16],[.3,.12,.12]],0,0,0,0xf0e6c8);sculpt(q,[[.26,.5,.5],[.34,.62,.62],[.5,.4,.4],[.57,.1,.1]],0,0,0,0xa8345a);for(const a of[-.5,.4])part(q,.1,.1,.05,sin(a)*.2,.44,.24,0xffe9b8,false);q.position.set(x,y,0);q.scale.setScalar(s*1.1);g.add(q)}},
 sword5:g=>{for(const[x,h,c]of[[-.26,.5,0xff6a1a],[.26,.55,0xff6a1a],[0,.9,0xff8a2a],[0,.5,0xffe08a]])g.add(gem3(c,.15,h*.5,.12,x,h*.25-.3,c===0xffe08a?.15:0))},
 crossbow3:g=>{for(const[x,y]of[[-.3,-.3],[.0,.02],[.3,.34]]){const q=new THREE.Group();shot("crossbow3",q);q.position.set(x,y,0);q.rotation.set(-.35,1.1,0);q.scale.setScalar(2.1);g.add(q)}}};
// ---------- the champion that has it ----------
function arm(f){const o=of();if(!o||!f.spec.human)return;const u=f.m.userData,w=makeWeapon(o.id,0xffffff);f.bear=o.id;f.name=(f.moon?"Moonlit ":"")+o.name;if(o.id==="bow4"&&u.weapon){const v=u.weapon;w.position.copy(v.position);w.quaternion.copy(v.quaternion);w.scale.copy(v.scale);v.parent.add(w);v.parent.remove(v);u.weapon=w}
 else{if(u.weapon)u.weapon.visible=false;const g=u.tool||(u.tool=(()=>{const g=new THREE.Group();g.position.set(0,-.2-(u.E||0),.03);u.arms[1].add(g);return g})());for(const c of[...g.children])g.remove(c);w.position.set(0,0,0);g.add(w)}u.bearW=w;f.hp=f.max=Math.round(f.max*1.2)}
const{sm,k01}=new Proxy({},{get:(_,k)=>(...a)=>MOBS.tell[k](...a)}),T_=()=>MOBS.tell,near=(x,z,r)=>T_().near(x,z,r),shove=(a,x,z)=>MOBS.bite(sin(a),cos(a));
const ACT={
 // three globs off one string
 bow4(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=1,x=(s)=>A.x+cos(A.face)*1.75*s,z=s=>A.z-sin(A.face)*1.75*s;if(u.weapon){levelWeapon(u);bowPose(u,"quick",min(.99,t<w?t/w:0)*BOWAT())}if(st(0,0))T_().say("draw",q,{rate:.7});if(st(1,w)){T_().say("slurp",q,{rate:.6,vol:1.2});for(const s of[-1,0,1])MOBS.lob("glob",q.x,q.z,x(s),z(s),(.8+.12*Math.abs(s))/rate)}return t>w+.6},
 // toadstools come up where you stand, and burst
 staff3(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=1;T_().arm(u,1,-2.3*sm(t/.5)*(t<w+.1?1:max(0,1-(t-w)*3)),.15);T_().arm(u,0,-.8*sm(t/.5),.6);if(u.tool)u.tool.rotation.x=1.6*sm(t/.5)*(t<w+.1?1:max(0,1-(t-w)*3));const at=i=>{const a=A.face+i*2.094,d=i?1.7:0;return[A.x+sin(a)*d,A.z+cos(a)*d]};if(st(0,0)){T_().say("cast_big",q,{rate:.8,vol:.7});for(let i=0;i<4;i++)marker(...at(i),.95,0xd8ff7a,w/rate)}
  if(st(1,w)){T_().say("bubble",q,{rate:.6,vol:1.8});for(let i=0;i<4;i++){const[x,z]=at(i);spark(x,z,0xd8ff7a,.9);if(near(x,z,.95))MOBS.bite(0,0);MOBS.zone("spore",x,z,.95,2.6)}}return t>w+.8},
 // the blade comes down and its pieces fly on
 sword4(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.9;if(st(0,.03)){wedge(q.x,q.z,A.face,2,.9,(w-.03)/rate);for(const s of[-.5,-.25,0,.25,.5])lane(q.x,q.z,A.face+s,6,.34,(w-.03)/rate);T_().say("steel",q,{rate:.5,vol:.9})}T_().chop(u,t,w);if(st(1,w+.07)){shake=max(shake,.2);T_().say("swing_big",q,{rate:.7});for(const s of[-.5,-.25,0,.25,.5])shoot(q.x+sin(A.face+s)*.6,q.z+cos(A.face+s)*.6,sin(A.face+s)*7,cos(A.face+s)*7);if(near(q.x+sin(A.face),q.z+cos(A.face),1))shove(A.face)}return t>w+1},
 // fire runs out along three cracks
 sword5(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.95,S=[-.5,0,.5];if(st(0,.03)){for(const s of S)lane(q.x,q.z,A.face+s,5.4,.8,(w-.03)/rate);T_().say("draw",q,{rate:.5})}T_().chop(u,t,w,true);if(st(1,w+.07)){shake=max(shake,.24);T_().say("boom",q,{vol:.7});T_().say("fire",q,{vol:.8});if(near(q.x+sin(A.face)*.8,q.z+cos(A.face)*.8,.9))shove(A.face);for(const s of S)for(let i=0;i<5;i++)MOBS.zone("fire",q.x+sin(A.face+s)*(1+i*.98),q.z+cos(A.face+s)*(1+i*.98),.55,1.1,.02+i*.1/rate)}return t>w+1.15},
 // six icicles, one after the other, following you round
 crossbow3(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.9,n=6;if(t<w+n*.15&&role!==2)A.face+=turnBy(atan2(c.to.x-q.x,c.to.z-q.z)-A.face)*min(1,dt*(t<w-.2?8:1.3));T_().point(u);if(st(0,0)){T_().say("lock",q,{vol:.7});marker(q.x,q.z,.8,0x8fe0ff,w/rate)}if(t<w&&random()<dt*26)mote(q.x+sin(A.face)*.8+(random()-.5)*.5,.8+random()*.4,q.z+cos(A.face)*.8+(random()-.5)*.5,0xd6f6ff,.09);for(let i=0;i<n;i++)if(st(i+1,w+i*.15)){T_().say("ice",q,{vol:.4,rate:1.5+i*.06});shoot(q.x+sin(A.face)*.6,q.z+cos(A.face)*.6,sin(A.face)*8.2,cos(A.face)*8.2,false,0,"ice")}return t>w+n*.15+.5}};
const act=(f,c,t,A,st,dt,rate)=>!ACT[f.bear]||ACT[f.bear](f,c,t,A,st,dt,rate);
const ready=(f,c)=>f.bear&&c.d<7.5&&(f.last!=="arms"||c.d>3||random()<.3)&&random()<.75;
const fell=f=>{if(f.bear&&LOOT.rolls()&&random()<min(.5,ODDS*tierOdds(tierOn)))LOOT.left("weapon:"+f.bear,f.m.position.x,f.m.position.z+.4)};
const names={bow4:"Jellystring",staff3:"Toadstool",sword5:"Cinderfang",crossbow3:"Hailspitter"};
return{WHO,of,ids,names,PLATES,jelly,ice,shroom,fang,shot,hit,cut,spell,icon,arm,act,ready,fell,tone:{a:0x6a8a1a,b:0xc8f060,c:0xfbffe0,d:0xff7aa8},tip:[0,.8,0]}})();
