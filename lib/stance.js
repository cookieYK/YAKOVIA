// Between the fights: the weapon comes off your back when enemies are near and goes back when they are gone,
// and a hero who stands still makes themselves comfortable and looks at whatever is going on around them
"use strict";
window.STANCE=(()=>{const{sin,cos,PI,max,min,abs,hypot,atan2,random}=Math,T=THREE,v=()=>new T.Vector3(),q4=()=>new T.Quaternion();
const sm=t=>{t=min(1,max(0,t));return t*t*(3-2*t)},bump=t=>t<=0||t>=1?0:sin(t*PI);
const Hp=v(),Hq=q4(),Bp=v(),Bq=q4(),Pp=v(),Pq=q4(),C=v(),Aq=q4(),E=new T.Euler();
// where the weapon is, seen from the body, whatever it hangs on
function inRig(u,p,q){const w=u.weapon,a=w.parent===u.arms[1]?u.arms[1]:w.parent===u.body?u.body:null;p.copy(w.position);q.copy(w.quaternion);if(a){q.premultiply(a.quaternion);p.multiply(a.scale).applyQuaternion(a.quaternion).add(a.position)}}
// put it somewhere in the hand, given where that is seen from the body
function inHand(u,p,q){const a=u.arms[1],w=u.weapon;Aq.copy(a.quaternion).invert();w.position.copy(p).sub(a.position).applyQuaternion(Aq);w.quaternion.copy(q).premultiply(Aq)}
function onBack(u){const b=BACK[u.kind];Bq.copy(b.q);Bp.set(...b.mid).multiply(u.weapon.scale).applyQuaternion(b.q).negate();Bp.y+=(u.hooded?.36:.4)-(u.kind==="crossbow"?.09:0);Bp.z+=u.caped?-.37:u.hooded?-.33:-.3}
// slung on the back it hangs from the shoulder: x is how far the low end has swung out
const OUT=new T.Vector3(1,0,0),Sq=q4();function sling(u,x){const w=u.weapon;onBack(u);Sq.setFromAxisAngle(OUT,x);w.quaternion.copy(Bq).premultiply(Sq);Bp.y-=.6;Bp.z+=.2;Bp.applyQuaternion(Sq);Bp.y+=.6;Bp.z-=.2;w.position.copy(Bp)}
// ---------- off the back and onto it ----------
// k: 0 in the hand, 1 on the back. It swings up over the right shoulder, then slides down behind it
const OVER=new T.Vector3(0,0,1),BACKWARD=q4().setFromUnitVectors(OVER,new T.Vector3(.16,.42,-.89)),SLIDE={sword:.24,staff:.3,bow:.24,crossbow:.24};
// a staff is as tall as you are, so it goes its own way: the hand takes it near the top, lifts it off along its length, swings it round the shoulder and lets it slide down through the fist to the floor
const K1=v(),K2=v(),K3=v(),Ax=v();
function carryStaff(u,k){const w=u.weapon,g=.36*w.scale.y;u.slide=true;onBack(u);Ax.set(0,1,0).applyQuaternion(Bq);C.copy(Bp).addScaledVector(Ax,g);let s=g;
 if(k>.6){C.addScaledVector(Ax,.36*(1-(k-.6)/.4));Pq.copy(Bq)}
 else{const e=k/.6,d=1-e,t=sm(e);C.addScaledVector(Ax,.36);K1.copy(C).addScaledVector(Ax,.2);K1.x+=.06;K2.copy(Hp);K2.x+=.3;K2.y+=.34;K3.copy(C).multiplyScalar(e*e*e).addScaledVector(K1,3*e*e*d).addScaledVector(K2,3*e*d*d).addScaledVector(Hp,d*d*d);C.copy(K3);Pq.slerpQuaternions(Hq,Bq,t);s=g*t}
 if(w.parent!==u.rig)u.rig.add(w);w.quaternion.copy(Pq);w.position.copy(C).sub(Pp.set(0,s,0).applyQuaternion(Pq));DEEDS.reach(u,1,C.x,C.y,C.z);const b=bump(k);u.rig.rotation.y-=.22*b;u.head.rotation.y+=.16*b;if(u.grip)u.grip.visible=k<.6}
// ---------- in a roll ----------
// a long weapon turns level with the ground, along the axis you roll round, so it neither digs into the floor nor throws you up in the air
const Rp=v(),Rq=q4(),ACROSS=q4().setFromAxisAngle(new T.Vector3(0,0,1),-PI/2),Zx=new T.Vector3(0,0,1);
function held(u){if(u.weapon&&u.weapon.parent!==u.body)inRig(u,Rp,Rq)}
function tuck(u,ball){const w=u.weapon;if(!w)return;const long=u.kind==="staff"||u.kind==="bow";
 if(w.parent===u.body){onBack(u);if(!long){return}C.set(...BACK[u.kind].mid).multiply(w.scale).applyQuaternion(Bq).add(Bp);Sq.setFromAxisAngle(Zx,-.8*ball);w.quaternion.copy(Bq).premultiply(Sq);w.position.copy(C).sub(Pp.set(...BACK[u.kind].mid).multiply(w.scale).applyQuaternion(w.quaternion));return}
 if(u.kind!=="staff")return;
 Pq.slerpQuaternions(Rq,ACROSS,ball);Pp.set(-.12*w.scale.y,.4,.37);C.lerpVectors(Rp,Pp,ball);DEEDS.reach(u,1,mx(C.x,.2,ball),C.y,C.z);if(ball>.05){Bq.copy(u.arms[0].quaternion);Bp.copy(u.arms[0].position);DEEDS.reach(u,0,-.2,C.y,C.z);u.arms[0].quaternion.slerp(Bq,1-ball);u.arms[0].position.lerp(Bp,1-ball)}
 if(w.parent===u.rig){w.position.copy(C);w.quaternion.copy(Pq)}else inHand(u,C,Pq)}
const mx=(a,b,k)=>a+(b-a)*k;
function carry(u,k){if(u.kind==="staff"){carryStaff(u,k);return}const w=u.weapon;u.slide=k>.55;onBack(u);C.set(.64,.76,0).multiplyScalar(SLIDE[u.kind]).add(Bp);let x=.31,y=.79,z=-.14;const wide=u.kind==="crossbow"?.17:0;
 if(k>.68){const e=sm((k-.68)/.32);Pp.lerpVectors(C,Bp,e);Pp.x+=wide*.6*(1-e);Pq.copy(Bq)}
 else{const e=sm(k/.68),d=1-e;Pp.set(d*d*Hp.x+2*d*e*(.52+wide)+e*e*(C.x+wide*.6),d*d*Hp.y+2*d*e*.86+e*e*C.y,d*d*Hp.z+2*d*e*.12+e*e*C.z);if(u.kind==="sword"){e<.5?Pq.slerpQuaternions(Hq,BACKWARD,e*2):Pq.slerpQuaternions(BACKWARD,Bq,e*2-1)}else Pq.slerpQuaternions(Hq,Bq,e);const f=sm((e-.7)/.3);x=Pp.x+(x-Pp.x)*f;y=Pp.y+(y-Pp.y)*f;z=max(-.2,Pp.z+(z-Pp.z)*f)}
 if(w.parent!==u.rig)u.rig.add(w);w.position.copy(Pp);w.quaternion.copy(Pq);DEEDS.reach(u,1,x,y,z);const s=bump(k);u.rig.rotation.y-=.3*s;u.head.rotation.y+=.2*s;if(u.grip)u.grip.visible=k<.7}
const ring=(u,n,o)=>{if(u.hero===2&&playing)SFX.play(n,o)};
function away(u){const w=u.weapon;if(w.parent===u.body){u.sw=null;return}if(!u.hero){stow(u);return}
 let s=u.sw;if(!s||s.way!=="in"){inRig(u,Hp,Hq);s=u.sw={way:"in",at:u.t,p:Hp.clone(),q:Hq.clone(),dur:u.kind==="staff"?.62:.52}}
 const k=(u.t-s.at)/s.dur;if(k>=1){u.sw=null;stow(u);ring(u,u.kind==="sword"?"steel":"gear",{vol:.12,rate:.8});return}
 Hp.copy(s.p);Hq.copy(s.q);if(u.kind==="bow"){w.userData.arrow.visible=false;w.userData.pull(0)}const a=u.arms[1],q=a.quaternion.clone(),o=a.position.clone(),c=min(1,k/.84);carry(u,c);meet(u,c,q,o)}
// the arm comes into the way it holds things, and out of it, without a jump
function meet(u,k,q,p){if(k>=.3)return;const e=1-sm(k/.3),a=u.arms[1];a.quaternion.slerp(q,e);a.position.lerp(p,e)}
// called with the weapon already held the way it will be held: this puts it on its way there
function draw(u){const s=u.sw;if(!s||s.way!=="out")return;const k=(u.t-s.at)/s.dur;if(k>=1){u.sw=null;if(u.kind==="staff")ring(u,"step_wood",{vol:.35,rate:.8});return}inRig(u,Hp,Hq);const a=u.arms[1],q=a.quaternion.clone(),p=a.position.clone();
 if(k<.24){carry(u,1);const e=1-sm(k/.24);a.quaternion.slerp(q,e);a.position.lerp(p,e)}else{if(!s.rang){s.rang=1;ring(u,u.kind==="sword"?"steel":"gear",{vol:.16,rate:u.kind==="sword"?1.5:1.1})}const c=1-sm((k-.24)/.76);carry(u,c);meet(u,c,q,p)}}
const begin=u=>{u.sw={way:"out",at:u.t,dur:u.kind==="staff"?.54:.46}};
// an attack does not wait for any of that: the weapon is there in a tenth of a second
function snatch(u){if(!u.hero||!u.weapon||u.weapon.parent===u.arms[1]&&!u.sw)return;if(u.sw&&u.sw.way==="now")return;if(u.weapon.parent===u.rig&&!u.sw)return;inRig(u,Hp,Hq);u.sw={way:"now",at:u.t,dur:.1,p:Hp.clone(),q:Hq.clone()}}
function now(u){const s=u.sw,w=u.weapon;if(!s||s.way!=="now"||!w)return;const k=(u.t-s.at)/s.dur;if(k>=1){u.sw=null;return}inRig(u,Hp,Hq);if(w.parent!==u.rig)u.rig.add(w);const e=sm(k);w.position.lerpVectors(s.p,Hp,e);w.quaternion.slerpQuaternions(s.q,Hq,e)}
// ---------- at ease ----------
const AT_EASE={sword(u,t){DEEDS.reach(u,1,.37,.49,.17);const b=pow4(sin(t*1.05))*.16;Pq.setFromUnitVectors(OVER,Pp.set(.1,.5+b,-.86).normalize());inHand(u,C.set(.37,.5,.17),Pq)},
 staff(u,t){const y=(better(u.armId)?.4:.33)*u.weapon.scale.y;Pq.copy(u.rig.quaternion).invert().multiply(Aq.setFromEuler(E.set(.05,0,.07)));DEEDS.reach(u,1,.33,.6,.24);inHand(u,C.set(.35,y+.02,.23),Pq);u.lo=[.19,.52,.27]},
 bow(u,t){const p=t%2.6,k=p<.5?sm(p/.5):p<.56?1-(p-.5)/.06:0,h=p>.56?Math.exp(-(p-.56)*7)*cos((p-.56)*62)*.5:0;DEEDS.reach(u,1,.24,.42,.36);Pq.setFromEuler(E.set(-.5,-.1,1.12));u.weapon.userData.arrow.visible=false;u.weapon.userData.pull(k*1.1-h);C.set(.24,.42,.38);inHand(u,C,Pq);Pp.set(0,0,-.17-k*.16).applyQuaternion(Pq).add(C);u.lo=[Pp.x,Pp.y,Pp.z]},
 crossbow(u,t){DEEDS.reach(u,1,.44,.46,.17);Pq.setFromEuler(E.set(-1.75+sin(t*1.1)*.03,0,-.3,"YXZ"));inHand(u,C.set(.44,.46,.17),Pq)},
 fists(u,t){DEEDS.reach(u,1,-.09,.43,.235);u.lo=[.1,.47,.21]}},pow4=x=>x*x*x*x;
function settle(u){const r=u.rest;u.lo=null;const a=u.arms,q=a.map(m=>m.quaternion.clone()),p=a.map(m=>m.position.clone()),e=1-sm(r.t/.4),f=AT_EASE[u.kind]||AT_EASE.fists;
 if(u.weapon&&u.weapon.parent!==a[1])a[1].add(u.weapon);if(u.grip)u.grip.visible=true;f(u,r.t);if(u.lo)DEEDS.reach(u,0,...u.lo);else{a[0].rotation.set(.28,0,-.68);a[0].position.set(-.28,.53,0)}
 a[0].quaternion.slerp(q[0],e);a[0].position.lerp(p[0],e);if(!u.weapon){a[1].quaternion.slerp(q[1],e);a[1].position.lerp(p[1],e)}}
// how the rest of the body stands. Called before the pose is eased in
function before(m,Q,dt,walking,sitting){const u=m.userData,busy=walking||sitting||u.act||u.air||u.land>0||u.out>0||u.calm===0||m===P.m&&(task||P.swing>0||P.roll>0||build||climb||win);
 if(busy){u.idle=0;u.rest=null}else{u.idle=(u.idle||0)+dt;if(!u.rest&&u.idle>6.5){u.rest={t:0,dur:10+random()*7};u.ft=0}if(u.rest){u.rest.t+=dt;u.wait=3;if(u.rest.t>u.rest.dur){u.rest=null;u.idle=-5}}}
 const r=u.rest;if(r){const e=sm(r.t/.5),s=sin(r.t*1.5);if(u.kind==="staff"){Q.rz=-.085*e;Q.hz=.07*e;Q.l=[-.06*e,.2*e]}else if(u.kind==="bow"){Q.ry=-.12*e;Q.hx=.16*e;Q.hy=.16*e}else{Q.rz=(.03+s*.012)*e;Q.l=[-.12*e,.08*e];Q.hz=-.03*e}}
 // the eyes and head follow whatever is interesting
 const g=u.see;let y=0,x=0;if(g&&!sitting&&!u.act){let d=turnBy(atan2(g.x-m.position.x,g.z-m.position.z)-m.rotation.y);const far=hypot(g.x-m.position.x,g.z-m.position.z);if(abs(d)<2){const k=walking?.45:1;y=max(-1,min(1,d))*k;x=max(-.42,min(.42,(g.low||0)*(1.2/(far+.5))))*k}}
 const k=1-Math.exp(-dt*7);u.eyeY=(u.eyeY||0)+(y-(u.eyeY||0))*k;u.eyeX=(u.eyeX||0)+(x-(u.eyeX||0))*k;const free=walking?1:max(0,1-abs(Q.hy));Q.hy+=u.eyeY*free;Q.hx+=u.eyeX;Q.hz-=u.eyeY*.08;u.lookY=y;u.lookX=x;if(u.fc)FACE.sag(u,Q,dt,walking)}
// ---------- what there is to look at ----------
let seeT=0;const people=()=>{const k=lobby&&lobby.place,t=k&&FOLK._.towns[k];return t?t.list.filter(f=>f.m.visible).map(f=>({x:f.m.position.x+t.g.position.x,z:f.m.position.z+t.g.position.z,f})):[]};
function find(m,near){const p=m.position,u=m.userData;let best=null,score=4.6;for(const o of near){const dx=o.x-p.x,dz=o.z-p.z,d=hypot(dx,dz);if(d<.35||d>(o.far||5.5))continue;const a=abs(turnBy(atan2(dx,dz)-m.rotation.y));if(a>1.8)continue;const s=d*.55+a*.9-(o.pull||0)-(u.see&&u.see.id===o.id?.6:0);if(s<score){score=s;best=o}}return best}
function look(dt){if((seeT-=dt)>0)return;seeT=.25;const near=[],at=(o,x,z,far,pull,low)=>near.push({x,z,far,pull,low,id:o});
 if(playing){for(const f of foes)if(f.hp>0&&!f.hid)at(f,f.m.position.x,f.m.position.z,9,2,f.type==="boss"?-.5:.1);const c=cur&&cur.chest;if(c&&!c.open)at(c,c.m.position.x,c.m.position.z,6,.5,.2)}
 else for(const o of people())at(o.f,o.x,o.z,5,.4,0);
 if(lobby){if(lobby.keeper)at(lobby.keeper,lobby.keeper.m.position.x,lobby.keeper.m.position.z,5,.4,0);for(const o of lobby.others||[])at(o,o.m.position.x,o.m.position.z,4.5,.2,0);const h=lobby.wild&&lobby.wild.hares;if(h)for(const o of h)at(o,o.m.position.x,o.m.position.z,7,.6,.35)}
 for(const d of drops)if(d.m&&d.m.parent)at(d,d.m.position.x,d.m.position.z,3.6,.3,.4);if(pet&&pet.m.visible)at(pet,pet.m.position.x,pet.m.position.z,2.2,-1.2,.4);
 const all=[P.m,...(net?[...net.peers.values()].filter(q=>q.m&&q.m.visible).map(q=>q.m):[])];for(const m of all)if(m!==P.m)at(m,m.position.x,m.position.z,5,.5,0);at(P.m,P.m.position.x,P.m.position.z,3.5,.4,0);
 for(const m of all){const u=m.userData;if(u.critter)continue;u.seeT=(u.seeT||0)-.25;const g=find(m,near.filter(o=>o.id!==m));
  // a glance, then away again for a while. An enemy is watched all the time
  if(g&&g.far===9){u.see=g;u.seeT=1;continue}if(u.seeT<=0){if(u.see){u.see=null;u.seeT=1.2+random()*3}else if(g){u.see=g;u.seeT=1.8+random()*3}}else if(u.see){const s=near.find(o=>o.id===u.see.id);u.see=s||null}}}
const threat=()=>playing&&!win&&!dying&&cur&&!cur.done&&foes.some(f=>f.hp>0&&!f.hid);
function tick(dt){if(!P||!P.m||titled||fallen)return;const t=threat(),on=(m,h)=>{const u=m.userData;if(u.critter)return;u.hero=h;if(t)u.out=max(u.out,.35)};on(P.m,2);for(const a of allies)on(a.m,1);if(net)for(const q of net.peers.values())if(q.m)on(q.m,1);look(dt)}
return{tick,held,tuck,sling,before,away,draw,begin,snatch,now,settle,threat}})();
