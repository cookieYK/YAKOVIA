// What the enemies do. Nothing hurts you just by standing next to you any more: every attack is shown first, then leaves an opening.
// f.act is what an enemy is busy with: {k: which move, t: how long it has been at it, face, x and z: where it is aimed}. Whoever runs the room decides,
// everyone else is told and plays the same move, and each player checks only their own bruises
"use strict";
window.MOBS=(()=>{const{sin,cos,abs,min,max,PI,hypot,atan2,random}=Math,k01=v=>max(0,min(1,v)),sm=k=>(k=k01(k))*k*(3-2*k),arch_=k=>sin(k01(k)*PI),lerp=(a,b,k)=>a+(b-a)*k01(k);
const TYPES=["slime","big","zombie","archer","odd","nest"],
 WHO={ruins:["jelly","bigjelly","shambler","goblin","bomb"],mire:["toad","bigtoad","cap","dart","fly"],keep:["mask","ward","suit","xbow","blade"],deep:["hound","twohead","smith","fire","worm"],peak:["wisp","golem","berserk","volley","witch"]};
const kindOf=type=>type==="nest"?"nest":WHO[theme.look||"ruins"][TYPES.indexOf(type)];
// hp, how wide, speed, how tall, weak side, seconds between attacks, how fast it turns, mass: how little a blow moves it, poise: how much it takes to break off its attack
const SPEC={
 jelly:{hp:5,r:.36,sp:1.35,top:.7,st:"magic",cd:[.8,1.2],skin:"soft"},bigjelly:{hp:13,r:.62,sp:.95,top:1.05,st:"magic",cd:[2,1.4],skin:"soft",mass:.5,poise:6},shambler:{hp:13,r:.36,sp:1.3,top:1.5,st:"melee",cd:[.8,.9],human:1},goblin:{hp:9,r:.36,sp:1.6,top:1.5,st:"range",cd:[1.2,1.2],human:1},bomb:{hp:5,r:.38,sp:2.5,top:.95,st:"magic",cd:[.2,.3],skin:"soft"},
 toad:{hp:5,r:.36,sp:.9,top:.85,st:"magic",cd:[1.1,1.5],skin:"soft"},bigtoad:{hp:12,r:.68,sp:.8,top:1.3,st:"magic",cd:[1.7,1.2],skin:"soft",mass:.35,poise:8},cap:{hp:12,r:.4,sp:1.1,top:1.5,st:"melee",cd:[2.2,1.4],human:1},dart:{hp:8,r:.36,sp:1.5,top:1.5,st:"range",cd:[1.7,1.2],human:1},fly:{hp:7,r:.36,sp:2.9,top:1.45,st:"range",cd:[1.4,1.4],skin:"bone",fly:.85},
 mask:{hp:6,r:.36,sp:1.8,top:1.35,st:"magic",cd:[1.4,1.4],skin:"mask",fly:.3},ward:{hp:10,r:.5,sp:1.3,top:1.75,st:"magic",cd:[2.4,1.2],skin:"mask",fly:.2,mass:.5,poise:6},suit:{hp:12,r:.42,sp:1.15,top:1.55,st:"melee",cd:[1.3,1],human:1,skin:"mask",turn:2,mass:.4,poise:9},xbow:{hp:7,r:.36,sp:1.25,top:1.5,st:"range",cd:[1.8,1.2],human:1,skin:"mask"},blade:{hp:10,r:.4,sp:1.5,top:1.7,st:"melee",cd:[1.2,1],skin:"mask",fly:.12,mass:.6},
 hound:{hp:5,r:.36,sp:3.1,top:1,st:"magic",cd:[.9,1.5],skin:"hide",turn:12},twohead:{hp:14,r:.58,sp:1.6,top:1.5,st:"magic",cd:[1.8,1.2],skin:"hide",mass:.3,poise:10},smith:{hp:12,r:.38,sp:1.2,top:1.5,st:"melee",cd:[1.8,1.2],human:1,poise:6},fire:{hp:7,r:.36,sp:1.35,top:1.5,st:"range",cd:[1.9,1.2],human:1},worm:{hp:12,r:.46,sp:2.7,top:1.75,st:"melee",cd:[.9,.9],skin:"hide",mass:0,poise:99},
 wisp:{hp:5,r:.36,sp:1.7,top:1.25,st:"magic",cd:[1.6,1.4],skin:"mask",fly:.2},golem:{hp:17,r:.64,sp:.85,top:1.6,st:"magic",cd:[1.7,1.2],skin:"mask",mass:.15,poise:14,turn:2.6},berserk:{hp:12,r:.38,sp:1.55,top:1.5,st:"melee",cd:[1.1,.9],human:1,poise:6},volley:{hp:8,r:.36,sp:1.15,top:1.5,st:"range",cd:[2.2,1.2],human:1},witch:{hp:10,r:.38,sp:1.4,top:1.6,st:"magic",cd:[1.8,1.1],human:1},
 nest:{hp:20,r:.66,sp:0,top:1.35,st:"magic",cd:[2.6,1],skin:"soft",mass:0,poise:99}};
const MOVES_=["daze","flinch","pounce","lob","swipe","shot","swell","leap","tongue","spore","darts","sting","spin","fan","slam","aimed","whirl","bite","charge","quake","ember","erupt","shards","dash","pound","cleave","rain","blink","frost","birth","call"];
// ---------- things left lying on the floor: goo, fire, spores, ice ----------
const ZONES=["goo","fire","spore","ice"];let zones=[];
const puffMat=(c,o)=>mat("puff"+c+o,()=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));let ballG=null;const ball=(c,o,s)=>{ballG=ballG||new THREE.IcosahedronGeometry(1,1);const m=new THREE.Mesh(ballG,puffMat(c,o));m.scale.setScalar(s);return m};
function zone(k,x,z,r,life,wait=0){if(told("z",ZONES.indexOf(k),x,z,r,life,wait))return;zoneHere(k,x,z,r,life,wait)}
function zoneHere(k,x,z,r,life,wait=0){if(!openAir(x,z))return;if(zones.length>26)drop_(zones.shift());const g=new THREE.Group(),bits=[],a0=x*3+z*7;g.position.set(x,0,z);
 const disc=(c,o,q)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r*q,18),puffMat(c,o));m.rotation.x=-PI/2;m.position.y=.025+q*.01;g.add(m);return m};
 if(k==="goo"){const c=theme.slime?theme.slime[1]:0x4f9dff;for(let i=0;i<5;i++){const a=a0+i*1.257,s=i?.62:1;const m=sculpt(g,[[0,r*1.5*s,r*1.4*s],[.05,r*1.34*s,r*1.24*s],[.075,r*.8*s,r*.76*s]],i?cos(a)*r*.52:0,i*.002,i?sin(a)*r*.5:0,c,false);m.material=CAST.gel(c,.6);m.castShadow=false}}
 else if(k==="fire"){disc(0x3a1408,.5,.95);for(let i=0;i<6;i++){const a=a0+i*1.05,d=i?r*.55:0,f=gem3(i%2?0xffc25a:0xff7a2a,.13,.34,.13,cos(a)*d,.2,sin(a)*d);f.p=i*1.7;bits.push(f);g.add(f)}}
 else if(k==="spore")for(let i=0;i<7;i++){const a=a0+i*.9,d=i?r*.6:0,m=ball(i%2?0xc8e86a:0x9ac84a,.26,r*(.42-.03*(i%3)));m.position.set(cos(a)*d,.32+.1*(i%3),sin(a)*d);m.p=i*1.3;m.s=m.scale.x;bits.push(m);g.add(m)}
 else{disc(0x9fe4ff,.4,.98);disc(0xe6faff,.3,.6);for(let i=0;i<6;i++){const a=a0+i*1.05,f=gem3(i%2?0xd6f4ff:0x9fe4ff,.06,.16,.06,cos(a)*r*.8,.06,sin(a)*r*.8);f.rotation.set(sin(a)*.6,0,-cos(a)*.6);g.add(f)}}
 g.visible=wait<=0;world.add(g);zones.push({k,x,z,r,t:-wait,life,m:g,bits})}
const drop_=z=>{if(z.m.parent)z.m.parent.remove(z.m)};
function zoneTick(dt){const p=P.m.position;for(const z of zones){z.t+=dt;const t=z.t;if(t<0)continue;if(!z.m.visible){z.m.visible=true;if(z.k==="fire")SFX.play("fire",{x:z.x,z:z.z,vol:.4,rate:1.3,gap:.08})}
  const s=min(1,t/.16,(z.life-t)/.3);z.m.scale.set(max(.01,s),max(.01,s),max(.01,s));for(const b of z.bits)if(z.k==="fire")b.scale.y=.3+.12*sin(t*13+b.p);else{b.position.y=.34+.12*sin(t*1.6+b.p);b.scale.setScalar(b.s*(1+.12*sin(t*2+b.p)))}
  if(hypot(p.x-z.x,p.z-z.z)<z.r*.9&&!dying&&hover()<.3){z.on=(z.on||0)+dt;if(z.k==="goo"||z.k==="ice")P.mired=max(P.mired||0,.18);else if(z.on>(z.k==="spore"?.45:.12)&&t<z.life-.15){bite(0,0);z.on=0}}else z.on=0}
 zones=zones.filter(z=>z.t<z.life||(drop_(z),false))}
// thrown at a spot that is marked on the floor: a glob, a burning arrow, a flight of arrows, an icicle from the roof
const LOBS=["glob","ember","arrows","icicle","spit"];
function lob(k,x0,z0,x,z,secs){if(told("y",LOBS.indexOf(k),x0,z0,x,z,secs))return;lobHere(k,x0,z0,x,z,secs)}
function lobHere(k,x0,z0,x,z,secs){const was=role;role=0;const sky=k==="arrows"||k==="icicle",r=k==="glob"?.95:k==="arrows"?1:k==="icicle"?.7:.75;marker(x,z,r,0xff5d7a,secs);role=was;
 const land=()=>{if(k==="glob"){SFX.play("splash",{x,z,vol:.6,rate:.8});zoneHere("goo",x,z,.95,3.6)}if(k==="ember")zoneHere("fire",x,z,.72,2.8);if(k==="spit")spark(x,z,0xff9a3c,.7);if(k==="icicle"){SFX.play("ice",{x,z,vol:.6});spikes(x,z,0x9fe4ff,.5,3)}if(k==="arrows")SFX.play("arrow_hit",{x,z,vol:.8});if(near_(x,z,r)&&hover()<.6)bite(0,0)};
 if(sky){const n=k==="arrows"?7:1;for(let i=0;i<n;i++){const a=i*2.4,d=n>1?.18+.1*i:0,g=new THREE.Group();if(n>1)g.add(cube(.05,.6,.05,0,0,0,0xe9d2a8,1),gem3(0xffd27a,.05,.12,.05,0,-.34,0));else{const c=gem3(0x9fe4ff,.2,.7,.2);g.add(c,gem3(0xe6faff,.11,.5,.11,.04,.05,.04))}g.position.set(x+cos(a)*d,7,z+sin(a)*d);world.add(g);g.visible=false;later({fall:g,from:7,t:-max(0,secs-.34)-i*.012,dur:.34,done:i?undefined:land})}return}
 const g=new THREE.Group();if(k==="glob"){const m=sculpt(g,[[-.2,.2,.2],[-.08,.4,.4],[.08,.4,.4],[.2,.18,.18]],0,0,0,theme.slime?theme.slime[1]:0x4f9dff);m.material=CAST.gel(theme.slime?theme.slime[1]:0x4f9dff,.8)}else g.add(gem3(0xff7a2a,.14,.26,.14),gem3(0xffd27a,.08,.16,.08));
 g.position.set(x0,.8,z0);world.add(g);later({fall:g,from:.8,arc:k==="ember"?.7:1.7,x0,z0,x,z,t:0,dur:secs,done:land})}
// ---------- being hit by one of them ----------
function bite(kx,kz){const h=P.hp;hurt();if(P.hp<h&&(kx||kz)){const l=hypot(kx,kz)||1;P.shove={x:kx/l*5.5,z:kz/l*5.5,t:.14}}}
function meTick(dt){P.mired=max(0,(P.mired||0)-dt);const s=P.shove;if(s){s.t-=dt;if(s.t<=0||dying)P.shove=null;else move(P.m,s.x*dt,s.z*dt,.28)}}
const slow=()=>P&&P.mired>0?.58:1;
// ---------- the line an archer aims along ----------
function aim(f,len,w,o,c=0xff5d7a){if(!f.line){f.line=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));f.line.rotation.x=-PI/2;world.add(f.line)}
 const q=f.m.position,a=f.act&&f.act.face!==undefined?f.act.face:f.m.rotation.y;let l=.6;while(l<len&&openAir(q.x+sin(a)*l,q.z+cos(a)*l))l+=.3;f.line.scale.set(w,l,1);f.line.rotation.z=a;f.line.position.set(q.x+sin(a)*l/2,.07,q.z+cos(a)*l/2);f.line.material.opacity=o}
const unaim=f=>{if(f.line){if(f.line.parent)f.line.parent.remove(f.line);f.line.geometry.dispose();f.line.material.dispose();f.line=null}};
// ---------- how the people hold themselves ----------
const arm=(u,i,x,z=0,y=0)=>u.arms[i].rotation.set(x,y,(i?1:-1)*z),body=(u,x,y=0)=>{u.rig.rotation.x=x;u.rig.rotation.y=y},
 // over the head and down again. w: how long it is held up
 chop=(u,t,w,two)=>{const up=sm(t/(w*.8)),dn=k01((t-w)/.1),x=lerp(lerp(-.2,-2.9,up),-.35,dn);arm(u,1,x,.05);if(two)arm(u,0,x,-.25);else arm(u,0,lerp(0,-.7,up),.3);body(u,lerp(-.2*up,.42,dn))},
 side=(u,t,w)=>{const up=sm(t/(w*.8)),go_=sm((t-w)/.18);arm(u,1,-1.35,lerp(1.5*up,-1,go_));arm(u,0,-.5*up,.4);body(u,.12*go_,lerp(-.7*up,.8,go_))},
 point=(u,x=-1.45)=>{arm(u,1,x,0);arm(u,0,x+.15,-.45);if(u.tool)u.tool.rotation.x=-x};
const say_=(n,q,o)=>SFX.play(n,{x:q.x,z:q.z,...o});
// a jump from here to a marked spot
function jump(f,A,t,wind,air,high,dt,rate){const q=f.m.position,k=(t-wind)/air;if(k<0||k>=1){q.y=0;return}if(A.vx===undefined){A.vx=(A.x-q.x)/air;A.vz=(A.z-q.z)/air}go(f.m,A.vx*dt*rate,A.vz*dt*rate,f.r*.8);q.y=arch_(k)*high}
const squash=(u,y)=>{const s=1/Math.sqrt(max(.3,y));u.rig.scale.set(s,y,s)};
// ---------- every move ----------
// (f, c: where the target is, t: seconds in, A: the act, st(n,at): true once when that moment comes, dt, rate) returns true when it is over
const ACT={
 daze(f,c,t,A,st){const u=f.m.userData;if(st(0,0)){popNumber(f.m.position,"DAZED",true);say_("crit",f.m.position,{rate:.7})}if(u.arms&&f.spec.human){arm(u,0,.1,.2);arm(u,1,.1,.2);body(u,.25);u.head.rotation.set(.35,sin(t*6)*.3,0)}else if(u.rig)u.rig.rotation.z=sin(t*7)*.12;if(random()<.12){const q=f.m.position,a=t*5;mote(q.x+cos(a)*.4,f.spec.top*(f.champ?1.3:1),q.z+sin(a)*.4,0xffe08a,.08)}return t>1.7},
 flinch(f,c,t){const u=f.m.userData,k=arch_(t/.28);u.rig.rotation.x=-.4*k;if(f.spec.human){arm(u,0,-.6*k,.8*k);arm(u,1,-.6*k,.8*k)}else squash(u,1-.3*k);return t>.28},
 // ---- the stairwell
 pounce(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position;if(st(0,0))marker(A.x,A.z,.6,0xff5d7a,(.55+.42)/rate);if(t<.55)squash(u,1-.45*sm(t/.4)+(t>.4?.02*sin(t*90):0));else if(t<.97){squash(u,1.25-.2*k01((t-.55)/.42));if(st(1,.55))say_("hop",q,{vol:1,rate:1.1})}else squash(u,1-.35*arch_((t-.97)/.3));jump(f,A,t,.55,.42,.75,dt,rate);if(t>.8&&t<1.02&&near_(q.x,q.z,f.r+.32)&&q.y<.6)bite(A.vx||0,A.vz||0);if(st(2,.97))say_("slurp",q,{vol:.6});return t>1.55},
 lob(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position;squash(u,t<.6?1-.35*sm(t/.5):1+.3*arch_((t-.6)/.3));if(st(0,.6)){say_("slurp",q,{rate:.7});lob("glob",q.x,q.z,A.x,A.z,.75/rate);if(f.champ||tierOn>4)for(const s of[-1,1])lob("glob",q.x,q.z,A.x+cos(A.face)*1.7*s,A.z-sin(A.face)*1.7*s,.9/rate)}return t>1.1},
 swipe(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.6;if(st(0,.05)){wedge(q.x+sin(A.face)*.5,q.z+cos(A.face)*.5,A.face,1.55,.85,(w-.05)/rate);say_(theme.bones?"hit_bone":"growl_low",q,{vol:.5,rate:1.4})}side(u,t,w);if(t>w*.75&&t<w+.12)go(f.m,sin(A.face)*4.2*dt*rate,cos(A.face)*4.2*dt*rate,f.r);if(st(1,w+.05)){say_("swing",q,{rate:.8});hitArc(q.x,q.z,A.face,1.45,1)}return t>w+.75},
 shot(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=1;if(t<w-.3&&role!==2)A.face=atan2(c.to.x-q.x,c.to.z-q.z);bow(u,t,w);if(t<w)aim(f,9,.09+.05*(t>w-.3),t>w-.3?.8:.3+.2*sin(t*20));else unaim(f);if(st(0,w)){shoot(q.x,q.z,sin(A.face)*8.6,cos(A.face)*8.6,false,0,"bow")}return t>w+.35},
 swell(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=1.05;if(st(0,0)){marker(q.x,q.z,1.75,0xff5d7a,w/rate);say_("bubble",q,{rate:1.6,vol:1.4})}const s=1+.45*sm(t/w);u.rig.scale.set(s,s*(1+.06*sin(t*40)),s);f.flash=sin(t*t*26)>.2?.06:0;if(st(1,.5))say_("bubble",q,{rate:2.1,vol:1.4});
  if(st(2,w)){say_("boom",q,{vol:.9,rate:1.15});shake=max(shake,.2);shockwave(q,1.75);spark(q.x,q.z,0xff9a3c,1.5);if(near_(q.x,q.z,1.75))bite(P.m.position.x-q.x,P.m.position.z-q.z);if(role!==2){for(const o of[...foes])if(o!==f&&o.hp>0&&hypot(o.m.position.x-q.x,o.m.position.z-q.z)<1.75+o.r)strike(o,6*(theme.hp||1),0,0,null,false);f.hp=0}}return t>w+.4},
 // ---- the mire
 leap(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,big_=f.type==="big",w=big_?.75:.6,air=.55,R=big_?1.2:.62;if(st(0,0)){marker(A.x,A.z,R,0xff5d7a,(w+air)/rate);say_("croak",q,{rate:big_?.7:1.2})}u.legs.forEach(l=>l.rotation.x=t<w?0:t<w+air?1.2:0);squash(u,t<w?1-.3*sm(t/w):t<w+air?1.15:1-.3*arch_((t-w-air)/.3));jump(f,A,t,w,air,big_?1.5:1.15,dt,rate);if(st(1,w))say_("hop",q,{vol:1,rate:big_?.7:1});
  if(st(2,w+air)){if(big_){shake=max(shake,.14);shockwave(q,R);say_("splash",q,{vol:.9,rate:.8})}if(near_(q.x,q.z,R)&&hover()<.4)bite(A.vx||0,A.vz||0)}return t>w+air+(big_?.7:.35)},
 tongue(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.75,L=4.6;if(st(0,.05)){lane(q.x,q.z,A.face,L,.62,(w-.05)/rate);say_("croak",q,{rate:.6,vol:1.2})}squash(u,t<w?1-.15*sm(t/w):1);const k=t<w?0:t<w+.12?(t-w)/.12:max(0,1-(t-w-.22)/.25);u.tongue.visible=k>.01;u.tongue.scale.set(1,1,max(.01,k*(L-.5)/f.m.scale.x));if(st(1,w))say_("slurp",q,{rate:1.3,vol:1.3});
  if(t>w+.02&&t<w+.24&&!A.got&&inLane(q,A.face,L,.45)){A.got=true;const h=P.hp;bite(0,0);if(P.hp<h){const p=P.m.position,d=hypot(p.x-q.x,p.z-q.z)-1.1;if(d>0)P.shove={x:-sin(A.face)*d/.24,z:-cos(A.face)*d/.24,t:.24}}}return t>w+.95},
 spore(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.8;if(st(0,0))marker(q.x,q.z,1.65,0xd8ff7a,w/rate);const k=sm(t/w);arm(u,0,-.3*k,1.1*k);arm(u,1,-.3*k,1.1*k);u.rig.position.y=t<w?-.06*k:.12*arch_((t-w)/.25);if(u.cap_)u.cap_.scale.set(1+.14*k*(t<w),1-.25*k*(t<w)+.3*arch_((t-w)/.3),1+.14*k*(t<w));if(st(1,w)){say_("bubble",q,{rate:.6,vol:1.8});zone("spore",q.x,q.z,1.6,3.4);for(let i=0;i<8;i++)mote(q.x+(random()-.5),1+random()*.6,q.z+(random()-.5),0xd8ff7a,.1)}return t>w+.5},
 darts(f,c,t,A,st,dt){const u=f.m.userData,q=f.m.position,w=.75;if(t<w-.2&&role!==2)A.face=atan2(c.to.x-q.x,c.to.z-q.z);point(u);if(t<w)aim(f,7,.5,.12+.1*k01(t/w),0xd8ff7a);else unaim(f);for(let i=0;i<3;i++)if(st(i,w+i*.16)){const a=A.face+(i-1)*.2;say_("loose",q,{rate:1.5,vol:.6});shoot(q.x,q.z,sin(a)*6.6,cos(a)*6.6,false,0,"dart")}return t>w+.75},
 sting(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.6,run=.55;if(st(0,0)){lane(q.x,q.z,A.face,5,.6,w/rate);say_("flap",q,{rate:2.2,vol:1})}u.rig.rotation.x=t<w?-.5*sm(t/w):.35;q.y=t<w?.85+.25*sm(t/w):t<w+run?lerp(1.1,.15,(t-w)/.2):lerp(.15,.05,(t-w-run)/.2);if(t<w)go(f.m,-sin(A.face)*.9*dt,-cos(A.face)*.9*dt,f.r);else if(t<w+run){go(f.m,sin(A.face)*8.6*dt*rate,cos(A.face)*8.6*dt*rate,f.r);if(near_(q.x,q.z,.62))bite(sin(A.face),cos(A.face))}if(st(1,w))say_("swing_dash",q,{rate:1.5});return t>w+run+1.1},
 // ---- the castle
 spin(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.55,out=.62,back=.8;if(st(0,0)){lane(q.x,q.z,A.face,5.4,.75,w/rate);say_("mask_voice",q,{rate:1.7,vol:.4})}u.rig.rotation.y=t<w?0:(t-w)*24;u.rig.rotation.x=t<w?-.4*sm(t/w):0;u.rig.rotation.z=t>w&&t<w+out+back?PI/2*k01((t-w)*8):0;if(t>w&&t<w+out+back){const v=t<w+out?9*(1-.75*k01((t-w)/out)):-7*k01((t-w-out)/.3);go(f.m,sin(A.face)*v*dt*rate,cos(A.face)*v*dt*rate,f.r);if(near_(q.x,q.z,.66))bite(sin(A.face)*Math.sign(v),cos(A.face)*Math.sign(v));if((A.w=(A.w||0)+dt)>.16){A.w=0;say_("swing",q,{rate:1.4,vol:.5})}}return t>w+out+back+.35},
 fan(f,c,t,A,st){const u=f.m.userData,q=f.m.position,w=.75;u.rig.rotation.x=t<w?-.3*sm(t/w):.25*max(0,1-(t-w)*4);if(u.ring)u.ring.scale.setScalar(1+.5*sm(t/w)*(t<w));if(st(0,0))say_("mask_voice",q,{rate:1.1,vol:.6});if(st(1,w))for(let i=-2;i<3;i++)shoot(q.x,q.z,sin(A.face+i*.3)*4,cos(A.face+i*.3)*4);return t>w+.5},
 slam(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.85,x=q.x+sin(A.face)*1.05,z=q.z+cos(A.face)*1.05;if(st(0,.05)){marker(x,z,1.25,0xff5d7a,(w+.05)/rate);say_("steel",q,{rate:.6,vol:.8})}chop(u,t,w);arm(u,0,-.5,.7);if(st(1,w+.08)){shake=max(shake,.2);shockwave({x,z},1.25);say_("boom",{x,z},{vol:.6,rate:1.2});if(near_(x,z,1.25)&&hover()<.4)bite(sin(A.face),cos(A.face))}return t>w+1.15},
 aimed(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=1.35;if(t<w-.4&&role!==2){const a=atan2(c.to.x-q.x,c.to.z-q.z);A.face+=turnBy(a-A.face)*min(1,dt*7)}point(u);if(st(0,0))say_("draw",q,{rate:.7});if(t<w)aim(f,12,t>w-.4?.2:.07,t>w-.4?.85:.45,0xd58bff);else unaim(f);if(st(1,w-.4))say_("lock",q,{vol:.7});if(st(2,w)){say_("crossbow",q,{vol:1.2});shoot(q.x,q.z,sin(A.face)*14,cos(A.face)*14,false,0,"bow");body(u,-.25)}return t>w+.5},
 whirl(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.7,run=2.7;if(st(0,0)){marker(q.x,q.z,1.05,0xff5d7a,w/rate);say_("draw",q,{rate:.6})}const on=k01((t-w*.5)/.3)*k01((w+run-t)/.25);u.sword.rotation.set(PI/2*on,0,0);u.rig.rotation.y=(t<w?t*t*8:0)+(t>=w?w*w*8+(t-w)*17:0);u.sword.position.set(0,lerp(.75,.45,on),lerp(0,.3,on));q.y=.12;
  if(t>w&&t<w+run){const p=c.to,dx=p.x-q.x,dz=p.z-q.z,d=hypot(dx,dz)||1;A.hx=(A.hx??sin(A.face))+dx/d*dt*2.2;A.hz=(A.hz??cos(A.face))+dz/d*dt*2.2;const l=hypot(A.hx,A.hz)||1;A.hx/=l;A.hz/=l;go(f.m,A.hx*3.5*dt*rate,A.hz*3.5*dt*rate,f.r);if(near_(q.x,q.z,1))bite(P.m.position.x-q.x,P.m.position.z-q.z);if((A.w=(A.w||0)+dt)>.2){A.w=0;say_("swing",q,{rate:.9,vol:.6})}}
  if(st(1,w+run)){say_("steel",q,{vol:.8});say_("land",q)}if(t>w+run){const k=arch_((t-w-run)/1.9);q.y=0;u.sword.position.set(0,.7,0);u.sword.rotation.set(0,0,.12*sin(t*20)*max(0,1-(t-w-run)*3));u.rig.rotation.y=0;f.open=k>0}return t>w+run+1.9},
 // ---- the deep
 bite(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.45,run=.34;if(st(0,0)){lane(q.x,q.z,A.face,2.7,.6,w/rate);say_("growl_low",q,{rate:1.7,vol:.6})}u.heads.forEach(h=>h.jaw.rotation.x=t<w+run?.7:0);u.rig.rotation.x=t<w?.14*sm(t/w):-.1;u.rig.position.z=t<w?-.12*sm(t/w):0;if(t>w&&t<w+run){go(f.m,sin(A.face)*8*dt*rate,cos(A.face)*8*dt*rate,f.r);q.y=.22*arch_((t-w)/run);run_(u,t,1.5);if(near_(q.x,q.z,.6))bite(sin(A.face),cos(A.face))}else q.y=0;if(st(1,w))say_("bark",q,{rate:1.15});
  if(t>w+run+.15){const a=A.face+PI*.8*f.side;go(f.m,sin(a)*3.4*dt,cos(a)*3.4*dt,f.r);run_(u,t,1)}return t>w+run+.75},
 charge(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.85,run=1.05;if(st(0,.05)){lane(q.x,q.z,A.face,8,1.3,(w-.05)/rate);say_("growl_low",q,{rate:.9,vol:1.2})}if(t<w){u.rig.rotation.x=.16*sm(t/w);u.legs[0].rotation.x=u.legs[1].rotation.x=sin(t*22)*.5}else if(t<w+run){run_(u,t,1.6);const x=q.x,z=q.z,v=8.4*dt*rate;go(f.m,sin(A.face)*v,cos(A.face)*v,f.r);if(near_(q.x,q.z,f.r+.35))bite(sin(A.face),cos(A.face));if(role!==2&&hypot(q.x-x,q.z-z)<v*.4){shake=max(shake,.3);say_("crumble",q);say_("boom",q,{vol:.6});spark(q.x+sin(A.face)*.7,q.z+cos(A.face)*.7,0xd8c3a0,1);set(f,"daze",c);return false}}if(st(1,w))say_("bark",q,{rate:.75,vol:1.2});return t>w+run+.6},
 quake(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.9;if(st(0,.05)){lane(q.x,q.z,A.face,6,.9,(w-.05)/rate);say_("draw",q,{rate:.5})}chop(u,t,w,true);if(st(1,w+.07)){shake=max(shake,.22);say_("boom",q,{vol:.7});say_("fire",q,{vol:.7});if(near_(q.x+sin(A.face)*.8,q.z+cos(A.face)*.8,.85))bite(sin(A.face),cos(A.face));for(let i=0;i<6;i++)zone("fire",q.x+sin(A.face)*(.9+i*.95),q.z+cos(A.face)*(.9+i*.95),.6,1.15,.02+i*.1/rate)}return t>w+1.05},
 ember(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.95;bow(u,t,w);if(random()<dt*20)mote(q.x+sin(A.face)*.5,.7,q.z+cos(A.face)*.5,0xff9a3c,.07);if(st(0,w)){say_("loose",q);say_("fire",q,{vol:.4,rate:1.4});lob("ember",q.x,q.z,A.x,A.z,.62/rate);if(f.champ||tierOn>4)lob("ember",q.x,q.z,A.x+cos(A.face)*1.6*f.side,A.z-sin(A.face)*1.6*f.side,.74/rate)}return t>w+.35},
 erupt(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.85,up=.16,stay=2.4;if(st(0,0)){marker(q.x,q.z,1.05,0xff5d7a,w/rate);say_("rumble",q,{vol:.8,rate:1.4})}const k=t<w?0:t<w+up?sm((t-w)/up):1-sm((t-w-up-stay)/.4);f.hid=k<.4;dig(u,k,t);if(t<w&&random()<dt*16)mote(q.x+(random()-.5),.1,q.z+(random()-.5),0xff9a3c,.09);
  if(st(1,w)){shake=max(shake,.2);say_("crumble",q);say_("roar_dog",q,{rate:1.5,vol:.6});spark(q.x,q.z,0xff8a3a,1.1);if(near_(q.x,q.z,1.05))bite(P.m.position.x-q.x,P.m.position.z-q.z)}
  if(st(2,w+up+.75)&&role!==2){const p=c.to;lob("spit",q.x,q.z,p.x,p.z,.7/rate)}if(st(3,w+up+1.5)&&role!==2){const p=c.to;lob("spit",q.x,q.z,p.x,p.z,.7/rate)}return t>w+up+stay+.4},
 // ---- the peak
 shards(f,c,t,A,st){const u=f.m.userData,q=f.m.position,w=.75;if(u.ring){u.ring.rotation.y+=.2*k01(t/w);u.ring.scale.setScalar(1+.6*sm(t/w)*(t<w))}u.rig.rotation.x=t<w?-.25*sm(t/w):.2;if(st(0,0))say_("cast",q,{rate:1.5,vol:.6});if(st(1,w)){say_("ice",q,{vol:.5,rate:1.4});for(const o of[-.34,0,.34])shoot(q.x,q.z,sin(A.face+o)*5.4,cos(A.face+o)*5.4,false,0,"ice")}return t>w+.45},
 dash(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.6,run=.6;if(st(0,0)){lane(q.x,q.z,A.face,5,.6,w/rate);say_("fire",q,{rate:1.4,vol:.5})}u.rig.rotation.x=t<w?-.35*sm(t/w):.4;if(t>w&&t<w+run){go(f.m,sin(A.face)*8.2*dt*rate,cos(A.face)*8.2*dt*rate,f.r);if(near_(q.x,q.z,.58))bite(sin(A.face),cos(A.face))}for(let i=0;i<4;i++)if(st(i+1,w+.08+i*.14))zone("fire",q.x,q.z,.48,1.7);return t>w+run+.6},
 pound(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=1,dn=k01((t-w)/.1),x=lerp(-2.9*sm(t/(w*.8)),-.5,dn);u.arms_.forEach((a,i)=>a.rotation.set(x,0,(i?-1:1)*.12));u.rig.rotation.x=lerp(-.16*sm(t/w),.28,dn)*(1-k01((t-w-.8)/.4));if(st(0,0)){marker(q.x,q.z,1.5,0xff5d7a,w/rate);say_("rumble",q,{rate:1.2,vol:.7})}if(st(1,w+.06)){shake=max(shake,.34);say_("boom",q,{vol:.9,rate:.9});say_("ice",q,{vol:.6});if(near_(q.x,q.z,1.5))bite(P.m.position.x-q.x,P.m.position.z-q.z);ringOut(q.x,q.z,4.4,0x9fe4ff);for(let i=0;i<5;i++)spikes(q.x+cos(i*1.257)*1.1,q.z+sin(i*1.257)*1.1,0x9fe4ff,.45,2)}return t>w+1.3},
 cleave(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.6,air=.4;if(st(0,0)){marker(A.x,A.z,1.15,0xff5d7a,(w+air)/rate);say_("growl_low",q,{rate:1.5})}chop(u,t,w+air-.06,true);jump(f,A,t,w,air,.85,dt,rate);if(st(1,w))say_("swing_big",q,{rate:1.1});if(st(2,w+air)){shake=max(shake,.18);say_("steel",q,{rate:.8});shockwave(q,1.15);if(near_(q.x,q.z,1.15)&&hover()<.4)bite(P.m.position.x-q.x,P.m.position.z-q.z)}
  if(st(3,w+air+.3)){A.face=atan2(c.to.x-q.x,c.to.z-q.z);wedge(q.x,q.z,A.face,1.7,1,.45/rate)}if(t>w+air+.3)side(u,t-w-air-.3,.45);if(st(4,w+air+.8)){say_("swing",q,{rate:.8});hitArc(q.x,q.z,A.face,1.7,1.05)}return t>w+air+1.4},
 rain(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=.95;bow(u,t,w);u.rig.rotation.x=-.3*sm(t/w);if(st(0,w)){say_("rain",q,{vol:.6});const p=c.to,n=3+(f.champ?2:0);if(role!==2)for(let i=0;i<n;i++){const a=i*2.1+t,d=i?1.7:0,[x,z]=tuck(p.x+cos(a)*d,p.z+sin(a)*d,.2);lob("arrows",q.x,q.z,x,z,(.85+i*.22)/rate)}}return t>w+.4},
 blink(f,c,t,A,st){const u=f.m.userData,q=f.m.position;if(st(0,0)){say_("gem_go",q,{rate:1.3});for(let i=0;i<10;i++)mote(q.x+(random()-.5)*.7,random()*1.2,q.z+(random()-.5)*.7,0xc8f6ff,.1)}const k=t<.22?1-sm(t/.22):sm((t-.42)/.2);u.rig.scale.set(max(.02,k),1+.6*(1-k),max(.02,k));f.m.visible=k>.05;if(st(1,.34)){if(role!==2){q.x=A.x;q.z=A.z}for(let i=0;i<8;i++)mote(A.x+(random()-.5)*.7,random()*1.2,A.z+(random()-.5)*.7,0xc8f6ff,.1)}if(t>.62)f.m.visible=true;return t>.7},
 frost(f,c,t,A,st,dt,rate){const u=f.m.userData,q=f.m.position,w=1.05;arm(u,1,lerp(-.2,-2.2,sm(t/.4)),.2);arm(u,0,lerp(-.2,-1.9,sm(t/.4)),.3);if(st(0,0)){marker(A.x,A.z,1.35,0x9fe4ff,w/rate);say_("cast_big",q,{rate:1.4,vol:.6})}if(random()<dt*14)mote(A.x+(random()-.5)*2,.1,A.z+(random()-.5)*2,0xc8f6ff,.08);if(st(1,w)){say_("ice",A,{vol:1});for(let i=0;i<6;i++)spikes(A.x+cos(i*1.05)*.8,A.z+sin(i*1.05)*.8,0x9fe4ff,.6,2);if(near_(A.x,A.z,1.35)&&hover()<.4)bite(0,0);zone("ice",A.x,A.z,1.35,3.2)}return t>w+.5},
 // ---- nests and champions
 birth(f,c,t,A,st){const u=f.m.userData,q=f.m.position,w=.9;const k=arch_(t/w);u.core.scale.setScalar(1+.5*k+.05*sin(t*40)*k);if(st(0,0))say_("bubble",q,{rate:.8,vol:1.4});if(st(1,w)){say_("slurp",q,{rate:.8});spark(q.x,q.z,theme.lamp||0x8dff7a,.8);if(role!==2){f.kids=(f.kids||0)+1;const a=random()*6.3,[x,z]=tuck(q.x+cos(a)*1.3,q.z+sin(a)*1.3,.3);extra("slime",x,z)}}return t>w+.3},
 call(f,c,t,A,st){const u=f.m.userData,q=f.m.position;if(f.spec.human){arm(u,0,-2.4,.6);arm(u,1,-2.4,.6);body(u,-.15)}else u.rig.rotation.x=-.3*arch_(t/1.1);if(st(0,.1)){SFX.play({ruins:"growl_low",mire:"croak",keep:"mask_voice",deep:"howl",peak:"roar_ice"}[theme.look||"ruins"],{rate:.8,vol:1.2});say(f.name+" calls for help");shake=max(shake,.2)}if(st(1,.8)&&role!==2)for(const s of[-1,1]){const[x,z]=tuck(q.x+cos(A.face)*1.6*s,q.z-sin(A.face)*1.6*s,.3);extra("slime",x,z)}return t>1.1}};
const bow=(u,t,w)=>{if(!u.weapon)return;levelWeapon(u);bowPose(u,"quick",min(.99,t<w?t/w:0)*window.BOWAT())};
window.BOWAT=()=>MOVES.quick.at*.99;
function hitArc(x,z,a,r,half){if(!near_(x,z,r+.15)||hover()>.55)return;const o=turnBy(atan2(P.m.position.x-x,P.m.position.z-z)-a);if(abs(o)<half||near_(x,z,.5))bite(sin(a),cos(a))}
function inLane(q,a,len,w){const dx=P.m.position.x-q.x,dz=P.m.position.z-q.z,l=dx*sin(a)+dz*cos(a);return l>0&&l<len&&abs(dx*cos(a)-dz*sin(a))<w}
const run_=(u,t,k)=>u.legs.forEach((l,i)=>l.rotation.x=sin(t*17+(i>1?2.4:0)+(i%2)*.5)*.8*k),dig=(u,k,t)=>{u.up.position.y=-1.75*(1-k);u.up.visible=k>.02;u.seg.forEach((s,i)=>s.rotation.set(sin(t*3+i*.9)*.09*k+.05,0,cos(t*2.3+i)*.08*k));u.jaws.forEach(j=>j.rotation.x=.15+.45*abs(sin(t*5)))};
// ---------- when to do what: a name when it is ready to attack, nothing to wait ----------
const THINK={
 jelly:(f,c)=>c.d<3.4&&"pounce",bigjelly:(f,c)=>c.d<6.5&&(c.d<2&&random()<.5?"pounce":"lob"),shambler:(f,c)=>c.d<2&&"swipe",goblin:(f,c)=>c.d<8&&"shot",bomb:(f,c)=>c.d<1.35&&"swell",
 toad:(f,c)=>"leap",bigtoad:(f,c)=>c.d<4.4&&c.d>1.4&&f.last!=="tongue"?"tongue":c.d<5&&"leap",cap:(f,c)=>c.d<2&&"spore",dart:(f,c)=>c.d<7&&"darts",fly:(f,c)=>c.d<5&&"sting",
 mask:(f,c)=>c.d<4.8&&"spin",ward:(f,c)=>c.d<7&&"fan",suit:(f,c)=>c.d<2.1&&"slam",xbow:(f,c)=>"aimed",blade:(f,c)=>c.d<5&&"whirl",
 hound:(f,c)=>c.d<3.2&&"bite",twohead:(f,c)=>c.d<7.5&&(c.d<2.2&&f.last!=="bite"?"bite":"charge"),smith:(f,c)=>c.d<5&&"quake",fire:(f,c)=>c.d<8&&"ember",worm:(f,c)=>c.d<1.1&&"erupt",
 wisp:(f,c)=>c.d<5.5&&(f.m.userData.hot?"dash":"shards"),golem:(f,c)=>c.d<2.6&&"pound",berserk:(f,c)=>c.d<4.2&&"cleave",volley:(f,c)=>"rain",witch:(f,c)=>c.d<2.3&&(f.casts||0)>1?(f.casts=0,"blink"):(f.casts=(f.casts||0)+1,"frost"),
 nest:(f,c)=>(f.kids||0)<6&&foes.length<9&&"birth"};
// how far each one can throw itself
const REACH={pounce:3.2,leap:5,cleave:4};
function set(f,k,c,o){const q=f.m.position,face=atan2(c.to.x-q.x,c.to.z-q.z);let x=c.to.x,z=c.to.z;if(REACH[k]){const l=min(REACH[k],c.d);x=q.x+sin(face)*l;z=q.z+cos(face)*l}
 if(k==="blink"){let best=-1;for(let i=0;i<9;i++){const a=i*.7,[a1,b1]=tuck(c.to.x+sin(a)*4.6,c.to.z+cos(a)*4.6,.4),d=hypot(a1-c.to.x,b1-c.to.z)+random();if(d>best){best=d;x=a1;z=b1}}}
 end(f);f.act={k,t:0,n:0,face,x,z,id:f.acts=(f.acts||0)+1,...o};f.last=k}
function end(f){unaim(f);f.act=null;f.open=false;const u=f.m.userData;if(u.rig){u.rig.rotation.set(0,0,0);u.rig.position.set(0,0,0);u.rig.scale.set(1,1,1)}if(u.tongue)u.tongue.visible=false;if(u.sword){u.sword.rotation.set(0,0,0);u.sword.position.set(0,.75,0)}if(u.tool)u.tool.rotation.x=0;if(u.head&&f.spec.human)u.head.rotation.set(0,0,0);if(u.cap_)u.cap_.scale.set(1,1,1);if(u.core)u.core.scale.setScalar(1);f.m.visible=true;f.m.position.y=0}
// ---------- getting about ----------
const CALM={daze:1,flinch:1,birth:1,blink:1};
function roam(f,c,dt){const s=f.spec,q=f.m.position,v=f.speed*dt,k=f.kind,walk=(x,z,m=1)=>go(f.m,x*v*m,z*v*m,f.r),orbit=(far,m=1)=>{const w=far-c.d,tx=-c.uz*f.side,tz=c.ux*f.side,x=q.x,z=q.z;walk(tx-c.ux*k01(w)*1.2+c.ux*k01(-w)*1.2,tz-c.uz*k01(w)*1.2+c.uz*k01(-w)*1.2,m);if(role!==2&&hypot(q.x-x,q.z-z)<v*.25&&(f.turnT=(f.turnT||0)+dt)>.25){f.turnT=0;f.side*=-1}};
 if(!c.clear&&k!=="nest"&&k!=="toad"){walk(c.wx,c.wz);return}
 if(k==="nest")return;
 if(k==="jelly"){walk(c.wx,c.wz,c.d>1.2?.5+.9*abs(sin(f.t*3)):0);return}
 if(k==="toad"){if(!c.clear&&f.cd<0){const h=(f.t*1.1)%1;if(h<.5)walk(c.wx,c.wz,3)}return}
 if(k==="hound"||k==="fly"||k==="mask"||k==="wisp"){orbit(k==="hound"?2.7:k==="fly"?2.9:3.2,k==="hound"?.85+.15*sin(f.t):.8);return}
 if(k==="goblin"||k==="xbow"||k==="fire"||k==="volley"||k==="dart"||k==="witch"){const near=k==="xbow"||k==="volley"?4.6:k==="witch"?3.6:3.4;if(c.d<near)walk(-c.ux,-c.uz,1.05);else if(c.d>near+2.2)walk(c.wx,c.wz);else orbit(near+1,.55);return}
 if(k==="ward"){let b=null,bd=9;for(const o of foes)if(o!==f&&o.hp>0&&o.kind!=="ward"){const d=hypot(o.m.position.x-q.x,o.m.position.z-q.z);if(d<bd){bd=d;b=o}}if(b&&bd>1.6){const x=b.m.position.x-q.x,z=b.m.position.z-q.z;walk(x/bd,z/bd)}else if(c.d<3.4)walk(-c.ux,-c.uz);else orbit(4,.5);return}
 if(k==="worm"){f.hid=true;walk(c.wx,c.wz);return}
 if(k==="blade"){orbit(3,.7);return}
 // the rest come straight at you, then step round you while they wait their turn
 const stop=k==="bomb"?0:f.r+1.05;if(c.d>stop)walk(c.wx,c.wz);else orbit(stop,.4)}
// how each one moves its body while it is not attacking. sp: how fast it is really going
const BODY={
 jelly(f,u,sp){const w=abs(sin(f.t*3)),m=min(1,sp);u.rig.scale.set(1.08-.16*w*m,.92+.05*sin(f.t*5)-.1*w*m,1+.24*w*m)},bigjelly(f,u,sp){const w=sin(f.t*3.2);u.rig.scale.set(1+.04*w,1-.06*w,1+.04*w);u.rig.rotation.z=.04*sin(f.t*2.1)},bomb(f,u,sp){BODY.jelly(f,u,sp);u.rig.position.y=abs(sin(f.t*9))*.07*min(1,sp);u.fuse.rotation.z=.2*sin(f.t*14);if(random()<.12){const q=f.m.position;mote(q.x,.75,q.z,0xffc25a,.06)}},
 toad(f,u,sp){const k=(f.t*1.1)%1,h=sp>.3&&k<.5?arch_(k*2):0;f.m.position.y=h*.2;u.legs.forEach(l=>l.rotation.x=h*.9);const t=max(0,sin(f.t*2.4));u.throat.scale.set(1+.14*t,1+.1*t,1+.5*t);if(t>.98&&random()<.03)say_("croak",f.m.position,{vol:.35,rate:1.2})},bigtoad(f,u,sp){BODY.toad(f,u,0);u.rig.position.y=.05*abs(sin(f.t*4))*min(1,sp);u.rig.rotation.z=.05*sin(f.t*4)*min(1,sp)},
 fly(f,u){f.m.position.y=.85+.12*sin(f.t*3.3);u.tail.rotation.x=.12*sin(f.t*4);u.rig.rotation.z=.18*f.side},
 mask(f,u){f.m.position.y=.3+.09*sin(f.t*2.6);u.rig.rotation.z=.1*sin(f.t*1.7)},ward(f,u){f.m.position.y=.2+.07*sin(f.t*1.8)},blade(f,u){f.m.position.y=.12+.08*sin(f.t*2.2);u.sword.rotation.z=.1*sin(f.t*1.6)},
 hound(f,u,sp){run_(u,f.t,min(1,sp*.5));u.rig.position.y=.04*abs(sin(f.t*17))*min(1,sp*.4);u.tail.rotation.x=.2*sin(f.t*7);u.heads.forEach((h,i)=>{h.jaw.rotation.x=.12+.1*sin(f.t*9+i);h.rotation.x=.06*sin(f.t*2+i*2)})},twohead(f,u,sp){BODY.hound(f,u,sp*.7)},
 worm(f,u){dig(u,0,f.t);u.dirt.children.forEach((b,i)=>b.position.y=.04+.05*abs(sin(f.t*9+i)));if(random()<.2){const q=f.m.position;mote(q.x+(random()-.5)*.5,.1,q.z+(random()-.5)*.5,theme.stone[1],.09)}},
 wisp(f,u,sp){f.m.position.y=.2+.08*sin(f.t*2.8);u.flame.scale.set(1+.06*sin(f.t*11),1+.1*sin(f.t*9),1);u.rig.rotation.x=.12*min(1,sp)},
 golem(f,u,sp){const k=min(1,sp*1.4),s=sin(f.t*4.2);u.legs.forEach((l,i)=>l.rotation.x=(i?1:-1)*s*.5*k);u.arms_.forEach((a,i)=>a.rotation.set((i?-1:1)*s*.35*k,0,(i?1:-1)*.08));u.rig.rotation.z=.05*s*k;const n=Math.floor(f.t*4.2/PI);if(n!==f.stepN&&k>.4){f.stepN=n;say_("paw",f.m.position,{vol:.6,rate:.9})}},
 nest(f,u){const k=1+.05*sin(f.t*3);u.core.scale.set(k,2-k,k)}};
const always=(f,u,dt)=>{if(u.wings)u.wings.forEach((w,i)=>w.rotation.z=w.k*(.15+.55*sin(f.t*42+i*.6)));if(u.ring)u.ring.rotation.y+=dt*(f.kind==="ward"?1.6:2.4)};
// ---------- one enemy, one frame ----------
function rateOf(){return min(1.4,(theme.speed||1)*tierSpeed(tierOn))}
function tick(f,dt,c){const u=f.m.userData,q=f.m.position,s=f.spec,x0=f.x0??q.x,z0=f.z0??q.z,sp=hypot(q.x-x0,q.z-z0)/max(.001,dt);f.sp=(f.sp||0)+(min(9,sp)-(f.sp||0))*min(1,dt*9);f.x0=q.x;f.z0=q.z;f.t+=dt;f.flash-=dt;f.grace=(f.grace||0)-dt;f.hurtFor=max(0,(f.hurtFor||0)-dt*2);
 if(f.born>0){f.born-=dt;const k=1-max(0,f.born)/.7;q.y=-.9*(1-sm(k));if(f.born<=0)q.y=0;f.m.rotation.y+=dt*9*(1-k);return}
 const rate=rateOf();
 if(role!==2){// nobody stands inside anybody else
  for(const o of foes)if(o!==f&&o.hp>0&&!o.hid&&!f.hid){const dx=q.x-o.m.position.x,dz=q.z-o.m.position.z,d=hypot(dx,dz),w=(f.r+o.r)*.95;if(d<w&&d>.001&&s.sp)go(f.m,dx/d*(w-d)*dt*7,dz/d*(w-d)*dt*7,f.r)}
  if(!f.act){f.cd-=dt*rate;if(f.cd<0&&(c.clear||f.kind==="nest")){let k=f.champ&&!f.called&&f.hp<f.max*.5?(f.called=true,"call"):THINK[f.kind](f,c);if(k&&!CALM[k]&&!f.champ&&foes.filter(o=>o.act&&!CALM[o.act.k]).length>=2+Math.floor(tierOn/4)+(run?run.n-1:0)){k=null;f.cd=.25+random()*.4}if(k)set(f,k,c)}}}
 if(s.human){u.rig.rotation.set(0,0,0);u.rig.position.set(0,0,0);animate(f.m,dt,!f.act&&f.sp>.25,false,"walk");if(f.kind==="shambler"&&!f.act){arm(u,0,-1.1+sin(f.t*3)*.1,.05);arm(u,1,-.5,.15)}if(f.kind==="suit"&&!(f.act&&f.act.k==="daze"))arm(u,0,-.75,-.35)}
 else if(BODY[f.kind]&&(!f.act||f.act.k==="flinch"||f.act.k==="daze"))BODY[f.kind](f,u,f.sp);
 always(f,u,dt);
 const A=f.act;if(A){const n=A.t+=dt*(A.k==="daze"||A.k==="flinch"?1:rate),st=(i,at)=>A.n===i&&n>=at&&(A.n=i+1);if(ACT[A.k](f,c,n,A,st,dt,rate)&&f.act===A){const again=f.champ&&!A.again&&!CALM[A.k]&&A.k!=="call"&&role!==2&&random()<.55&&A.k!=="whirl"&&A.k!=="erupt";if(role!==2||n>9){const k=A.k;end(f);f.cd=k==="flinch"?min(f.cd,.35):s.cd[0]+random()*s.cd[1];if(again&&c.d<6)set(f,k,c,{again:true})}}}
 else roam(f,c,dt);
 // turning to look at you, some slower than others
 if(role!==2&&!f.act&&f.kind!=="nest"){const to=f.kind==="worm"||c.clear?atan2(c.ux,c.uz):atan2(c.wx,c.wz),d=turnBy(to-f.m.rotation.y),w=(s.turn||9)*dt;f.m.rotation.y+=max(-w,min(w,d))}}
// after a guest's enemy has been put where the host says
function settle(f){if(f.act&&f.act.face!==undefined)f.m.rotation.y=f.act.face}
// ---------- hitting them ----------
// how much of a blow gets through
function guard(f,dmg,kx,kz){if(!f.spec)return 1;if(f.hid||f.born>0)return 0;let k=1;const A=f.act;if(A&&A.k==="daze"||f.open)k*=1.4;
 if(f.kind==="suit"&&!(A&&(A.k==="daze"||A.k==="slam"&&A.t>.6))&&(kx||kz)&&(kx*sin(f.m.rotation.y)+kz*cos(f.m.rotation.y))/(hypot(kx,kz)||1)<-.35){k*=.2;f.block=.3}
 if(f.kind!=="ward")for(const o of foes)if(o.kind==="ward"&&o.hp>0&&hypot(o.m.position.x-f.m.position.x,o.m.position.z-f.m.position.z)<3){k*=.5;f.warded=true;break}return k}
function hit(f,dmg){if(!f.spec||f.hp<=0)return;if(role===2||!leads())return;const s=f.spec;f.hurtFor=(f.hurtFor||0)+dmg;if(f.champ||f.grace>0&&!(s.poise&&s.poise<99))return;const A=f.act;if(A&&(A.k==="flinch"||A.k==="daze"||A.k==="blink"||!s.poise&&A.t>.28))return; // too late to stop that one
 if(s.poise){if(f.hurtFor<s.poise*(theme.hp||1)||f.grace>0)return;f.hurtFor=0}const to=f.prey||P.m.position,q=f.m.position;f.grace=s.poise?3:1.5;set(f,"flinch",{to,d:hypot(to.x-q.x,to.z-q.z)})}
// one goes down: it falls over or bursts, and some leave something behind
function died(f){unaim(f);const m=f.m,q=m.position,s=f.spec;if(!s)return;const u=m.userData;if(f.act&&f.act.k==="swell"&&f.act.t>=1)return m.visible=false;
 if(role!==2&&leads()){const was=role;role=run?1:0;if(f.kind==="bigjelly")for(const k of[-1,1]){const[x,z]=tuck(q.x+k*.55,q.z+(random()-.5)*.6,.3);extra("slime",x,z,true)}if(f.kind==="cap"){marker(q.x,q.z,1.2,0xd8ff7a,.7);zone("spore",q.x,q.z,1.2,2.4,.7)}if(f.kind==="wisp"&&u.hot){marker(q.x,q.z,.9,0xff5d7a,.6);zone("fire",q.x,q.z,.85,1.4,.6)}role=was}
 u.tag&&(u.tag.visible=false);const from=m.scale.x,y0=q.y;later({t:0,dur:.42,mesh:m,tick:t=>{const k=sm(t/.42);q.y=max(0,y0*(1-k*2));if(s.human){u.rig.rotation.x=-1.45*sm(t/.26);u.rig.position.y=.12*k;m.scale.setScalar(max(.01,from*(1-k01((t-.24)/.18))))}else m.scale.set(from*(1+k*.5),max(.01,from*(1-k)),from*(1+k*.5))}});return true}
// one more than the room was planned with
function extra(type,x,z,quick){if(cur.foes.length>13)return;addFoe(type,cur);const f=cur.foes[cur.foes.length-1];foes=cur.foes;cur.foeId=cur.planned;f.id=cur.extra=(cur.extra||100)+1;f.m.position.set(x,0,z);f.x0=x;f.z0=z;f.born=quick?.25:.7;f.cd=max(f.cd,.9);share("n",FOES.indexOf(type),f.id,x,z);spark(x,z,theme.lamp||0x8dff7a,.7);return f}
// ---------- champions ----------
const NAMES={ruins:["Gloop","Old Grub","Mudjaw","Snaggle"],mire:["Wartking","Mother Spore","Blind Tam","Bogbelly"],keep:["Sir Hollow","The Steward","Grim Warden","Lord Rust"],deep:["Cinderjaw","Ashmaw","The Stoker","Red Fang"],peak:["Hoarfrost","Skadi's Fist","The Pale One","Winterbite"]};
function crown(f,n){const l=NAMES[theme.look||"ruins"];f.champ=true;f.name=l[n%l.length];f.hp=f.max=Math.round(f.hp*2.6);f.r*=1.2;f.m.scale.setScalar(1.3);f.base=1.3;CAST.crown(f.m,f.spec.top-(f.spec.human?.32:.12),f.spec.human?.8:f.r>.6?1:.62);f.tall=f.spec.top*1.3+.25;const u=f.m.userData;if(u.tag)u.tag.visible=false}
let barOn=false;
function barTick(){const f=playing&&cur&&cur.live&&foes.find(f=>f.champ&&f.hp>0),b=$("boss");if(f){if(!barOn){barOn=true;b.innerHTML="<i></i>";b.classList.remove("two","three");b.dataset.name=f.name;b.hidden=false}b.firstChild.style.width=max(0,f.hp/f.max*100)+"%"}else if(barOn){barOn=false;if(cur.type!=="boss")b.hidden=true}}
function clear(){for(const z of zones)drop_(z);zones=[];if(typeof foes!=="undefined")for(const f of foes)unaim(f);if(P){P.mired=0;P.shove=null}}
const heard=(k,...a)=>{const[n,x,z,p,q,r]=a;if(k==="z"&&ZONES[n]&&[x,z].every(v=>abs(v)<12))zoneHere(ZONES[n],x,z,min(2.5,abs(p)),min(6,abs(q)),min(2,abs(r)));if(k==="y"&&LOBS[n]&&[x,z,p,q].every(v=>abs(v)<12))lobHere(LOBS[n],x,z,p,q,min(3,max(.2,r)))};
return{TYPES,SPEC,MOVES:MOVES_,ACT,kindOf,tick,settle,guard,hit,died,extra,crown,set,end,zone,lob,bite,slow,barTick,clear,heard,after(dt){meTick(dt);if(playing)zoneTick(dt)}}})();
