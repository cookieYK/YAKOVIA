// How the enemies come in. Nobody is standing about when the doors shut: slimes drip from the ceiling, the dead claw their way up, archers step out from behind the walls.
// It is over in about a second, nothing can be hurt or hurt you until then, and a shadow on the floor always shows where somebody is going to be
"use strict";
window.ARRIVE=(()=>{const{sin,cos,PI,max,min,abs,exp,hypot,random,atan2}=Math,k01=v=>max(0,min(1,v)),sm=k=>(k=k01(k))*k*(3-2*k);
const HOW={jelly:"drip",bigjelly:"drip",bomb:"bounce",shambler:"claw",goblin:"step",toad:"leap",bigtoad:"leap",cap:"claw",dart:"step",fly:"swoop",mask:"swoop",ward:"swoop",suit:"drop",xbow:"step",blade:"stick",hound:"leap",twohead:"leap",smith:"drop",fire:"step",worm:"burst",wisp:"ignite",golem:"rise",berserk:"drop",volley:"step",witch:"blink"};
const DUR={drip:.9,bounce:1.05,claw:1.1,step:1,vault:.85,leap:.85,swoop:1,drop:.85,stick:1.05,burst:.75,ignite:.85,rise:1.15,blink:.75};
// ---------- waiting out of sight until you are inside ----------
const wait=f=>{if(HOW[f.kind]&&!f.waits){f.waits=true;f.m.visible=false}},show=f=>{if(f.waits){f.waits=false;f.m.visible=true}};
function begin(r){const late=mates().some(q=>q.room===r.i&&q.live);let i=0;for(const f of r.foes){if(!f.waits)continue;if(late||f.hp<=0)show(f);else start(f,i++)}}
// the way to the nearest wall, if there is one close by
function wall(q,far=3){let b=null,bd=far+1;if(!cur||!cur.cells)return null;for(let i=0;i<8;i++){const a=i*PI/4,x=sin(a),z=cos(a);for(let d=.8;d<=far;d+=.4)if(!openAir(q.x+x*d,q.z+z*d)){const v=cellOf(cur,q.x+x*d,q.z+z*d);if(v!==3&&d<bd){bd=d;b=[x,z,d+.55]}break}}return b}
function start(f,i=0){show(f);let how=HOW[f.kind];if(!how)return;const w=how==="step"||how==="leap"?wall(f.m.position,how==="leap"?3.4:2.6):null;if(how==="step"&&!w)how="vault";const p=P.m.position,q=f.m.position;let dx,dz,l;if(w)[dx,dz,l]=w;else{const h=hypot(q.x-p.x,q.z-p.z)||1;dx=(q.x-p.x)/h;dz=(q.z-p.z)/h;l=2}
 const late=min(.55,i*.12)+random()*.05;f.en={how,t:-late,dx,dz,l,s:i%2?1:-1};f.born=DUR[how]+late;f.cd=max(f.cd,.55+random()*.5);f.m.rotation.y=atan2(p.x-q.x,p.z-q.z);if(late>0)f.m.visible=false;if(f.m.userData.tag)f.m.userData.tag.visible=false}
const bit=(...a)=>FLECK.bit(...a),stone=i=>{const s=theme.stone||[0x6d6780];return new THREE.Color(s[i%s.length]).multiplyScalar(1.7).getHex()};
function throwUp(f,cs,n,v,up,s=.09,y=.08){const q=f.m.position,r=f.r*.8;for(let i=0;i<n;i++){const a=random()*PI*2,w=v*(.5+random()*.7);bit(typeof cs==="function"?cs(i):cs[i%cs.length],q.x+sin(a)*r,q.y+y,q.z+cos(a)*r,s*(.6+random()*.8),sin(a)*w,up*(.5+random()*.8),cos(a)*w,.4+random()*.3)}}
const near=f=>hypot(f.m.position.x-P.m.position.x,f.m.position.z-P.m.position.z)<9;
const once=(e,k,at)=>e.t>=at&&!e[k]&&(e[k]=true);
const say=(n,f,o)=>SFX.play(n,{x:f.m.position.x,z:f.m.position.z,gap:.09,...o});
const goo=()=>theme.slime?[theme.slime[0],theme.slime[1],0xffffff]:[0x7bd13e,0x4f9d2a,0xffffff];
const fall=(t,secs,h)=>t<secs?h*(1-(t/secs)**2):0,squash=(a,k,w,d)=>a<0?1:1-k*exp(-a*d)*cos(a*w);
// ---------- one of them, each frame. In place of everything lib/mobs.js would do ----------
function tick(f,dt){const e=f.en,u=f.m.userData,q=f.m.position;f.born-=dt;if(!e){q.y=-.9*(1-sm(1-max(0,f.born)/.7));if(f.born<=0)q.y=0;f.m.rotation.y+=dt*9*max(0,f.born);return}
 e.t+=dt;q.y=f.spec.fly||0;f.sp=0;if(e.t<0)return;f.m.visible=true;const D=DUR[e.how],k=k01(e.t/D);
 if(f.spec.human){u.rig.rotation.set(0,0,0);u.rig.position.set(0,0,0);if(e.how==="step"){const out=k<.72;f.m.rotation.y=out?atan2(-e.dx,-e.dz):turn(atan2(-e.dx,-e.dz),aim(f),sm((k-.72)/.28));u.sp=out?2.6:0;animate(f.m,dt,out,false,"walk")}else animate(f.m,dt,false,false,"walk")}
 if(f.born<=0){f.en=null;if(u.shade){u.shade.scale.setScalar(e.shade||1)}if(u.tag)u.tag.visible=!f.champ;if(f.spec.human){u.arms.forEach(a=>a.rotation.x=0)}}}
const aim=f=>atan2(P.m.position.x-f.m.position.x,P.m.position.z-f.m.position.z),turn=(a,b,k)=>a+turnBy(b-a)*k;
// the body itself: g is the group lib/feel.js wraps round it, in the enemy's own space
function pose(f,g){g.scale.set(1,1,1);g.rotation.set(0,0,0);g.position.set(0,0,0);const e=f.en,u=f.m.userData;if(!e)return;const t=max(0,e.t),D=DUR[e.how],k=k01(t/D),z=f.m.scale.x,a=f.m.rotation.y,big=f.r>.5||f.champ;let y=0,ox=0,oz=0,sh=1;
 const land=(at,soft)=>{if(once(e,"hit",at)&&near(f)){if(soft){throwUp(f,goo(),big?12:7,1.9,2.6,.1);say("splash",f,{vol:big?.7:.45,rate:big?.75:1.15})}else{FLECK.dust(f.m,big?7:4,big?.3:.2,big?2:1.3);say(big?"boom":"paw",f,{vol:big?.5:.6,rate:big?1.2:1})}}};
 if(e.how==="drip"){const T=big?.44:.38,b=t-T;y=fall(t,T,6.5);const s=b<0?1.55:squash(b,.6,19,6.5);g.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));sh=.35+.65*k01(t/T);land(T,true);if(big&&once(e,"jolt",T)&&near(f))shake=max(shake,.14)}
 else if(e.how==="bounce"){const T=.34,b=t-T;y=b<0?fall(t,T,6):b<.34?.95*4*(b/.34)*(1-b/.34):b<.56?.35*4*((b-.34)/.22)*(1-(b-.34)/.22):0;g.rotation.x=(1-sm(k*1.05))*7;const s=min(squash(b,.4,24,9),squash(b-.34,.28,24,10),squash(b-.56,.18,24,11));g.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));sh=.4+.6*k01(t/T);land(T,true);if(once(e,"h2",T+.34))say("paw",f,{vol:.4,rate:1.3})}
 else if(e.how==="claw"){const up=sm((t-.28)/.62);y=-1.62*(1-up);if(once(e,"rum",0))say("rumble",f,{vol:.35,rate:1.7,gap:.2});if((e.n=(e.n||0)-1)<0&&t<.85&&near(f)){e.n=3;throwUp(f,theme.look==="mire"?[0x46573a,0x5f6d3c]:stone,2,1,2.2,.11)}
  const w=sin(t*15)*.16*(1-up);g.rotation.z=w*.5;g.rotation.x=.3*(1-sm((t-.5)/.5));u.arms.forEach((m,i)=>{const r=1-sm((t-.72)/.34);m.rotation.x+=(-2.75+(i?1:-1)*sin(t*11)*.35-m.rotation.x)*r})}
 else if(e.how==="step"){const o=1-sm(k/.72);ox=e.dx*e.l*o;oz=e.dz*e.l*o}
 else if(e.how==="vault"){const T=.44,b=t-T;y=fall(t,T,5.5);const s=squash(b,.36,13,6);g.scale.set(1+(1-s)*.5,s,1+(1-s)*.5);if(b<0)u.arms.forEach((m,i)=>m.rotation.set(-.6,0,(i?1:-1)*2));land(T);sh=.35+.65*k01(t/T)}
 else if(e.how==="leap"){const T=.56,b=t-T,p=k01(t/T),o=1-p;ox=e.dx*e.l*o;oz=e.dz*e.l*o;y=b<0?.35*o+4*1.15*p*o:0;g.rotation.x=b<0?-.55*cos(p*PI):0;const s=b<0?1.12:squash(b,.34,17,8);g.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));if(once(e,"go",0)&&(f.kind==="hound"||f.kind==="twohead"))say("bark",f,{vol:.45,rate:big?.7:1.1});if(b<0&&theme.look==="deep"&&near(f)&&random()<.5)bit(random()<.5?0xffc25a:0xff7a2a,f.m.position.x+ox,y+.4,f.m.position.z+oz,.07,0,.6,0,.4,-1);land(T,theme.look==="mire"&&false)}
 else if(e.how==="swoop"){const o=1-sm(k),r=1.9*o,h=e.s*(1-k)*5;ox=sin(h)*r;oz=cos(h)*r;y=4.6*o*o;g.rotation.y=h*1.2;g.rotation.z=e.s*.7*o;sh=.35+.65*k}
 else if(e.how==="drop"){const T=.36,b=t-T;y=fall(t,T,8);const c=b<0?0:1-sm((b-.12)/.34);g.rotation.x=.42*c;g.position.y=-.1*c;const s=squash(b,.3,16,9);g.scale.set(1+(1-s)*.4,s,1+(1-s)*.4);if(b>=0){u.arms[1].rotation.x+=(-.9-u.arms[1].rotation.x)*c;u.arms[0].rotation.x+=(.5-u.arms[0].rotation.x)*c}sh=.35+.65*k01(t/T);
  if(once(e,"hit",T)&&near(f)){throwUp(f,stone,9,2,2.6,.1);FLECK.dust(f.m,6,.28,2);say(f.kind==="suit"?"steel":"boom",f,{vol:.55,rate:f.kind==="suit"?.6:1.25});shake=max(shake,.12)}}
 else if(e.how==="stick"){const T=.28,b=t-T,o=sm((b-.34)/.3);y=b<0?fall(t,T,7):-.34*(1-o)+.12*sin(o*PI);g.rotation.x=PI*(b<0?1:1-o);g.position.y=f.spec.top*.5*(1-cos(g.rotation.x))*.95;g.rotation.z=b>0?sin(b*46)*.16*exp(-b*9):0;sh=.35+.65*k01(t/T);if(once(e,"hit",T)&&near(f)){throwUp(f,stone,6,1.6,2.6,.08);say("steel",f,{vol:.5,rate:.85})}if(once(e,"up",T+.36))say("steel",f,{vol:.3,rate:1.4})}
 else if(e.how==="burst"){const T=.2;y=t<T?-1.9:-1.9*(1-sm((t-T)/.16));const b=t-T-.16,s=b<0?1.25:squash(b,-.22,17,7);g.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));if(once(e,"rum",0))say("rumble",f,{vol:.5,rate:1.5});if(once(e,"hit",T)&&near(f)){throwUp(f,stone,14,2.6,4,.13);FLECK.dust(f.m,6,.3,2);say("crumble",f,{vol:.7});shake=max(shake,.12)}}
 else if(e.how==="ignite"){const s=k<.25?.02:min(1.18,sm((k-.25)/.45)*1.18)-.18*sm((k-.7)/.3);g.scale.setScalar(max(.01,s));if(near(f)&&t<.55){const h=t*13,r=.75*(1-t/.6);for(const c of[0,PI])bit(c?0xffffff:0xd6f4ff,f.m.position.x+sin(h+c)*r,.3+t*.9,f.m.position.z+cos(h+c)*r,.06,0,.3,0,.3,0)}if(once(e,"go",.2))say("ice",f,{vol:.35,rate:1.5})}
 else if(e.how==="rise"){const o=sm((t-.1)/.85),j=(1-o)*(calm?.3:1);y=-1.7*(1-o);g.rotation.z=sin(t*37)*.035*j;g.position.x=sin(t*43)*.02*j;if(once(e,"rum",0))say("rumble",f,{vol:.7,rate:1});if((e.n=(e.n||0)-1)<0&&t<.9&&near(f)){e.n=3;throwUp(f,stone,3,1.3,2.4,.15)}if(once(e,"hit",.95)){shake=max(shake,.14);say("boom",f,{vol:.4,rate:.9})}}
 else if(e.how==="blink"){const o=sm((k-.2)/.55);g.scale.set(max(.03,o),1+.7*(1-o),max(.03,o));y=.3*(1-o);if(near(f)&&t<.5){const h=t*16;for(let i=0;i<2;i++){const c=h+i*PI;bit(i?0xffffff:0x9fe4ff,f.m.position.x+sin(c)*.5,.1+t*2.4,f.m.position.z+cos(c)*.5,.07,cos(c)*.5,.4,-sin(c)*.5,.35,0)}}if(once(e,"go",.1))say("ice",f,{vol:.4,rate:1.2})}
 // from the room's directions into the enemy's own, however it is turned and however big it is
 const c=cos(a),n=sin(a);g.position.x+=(ox*c-oz*n)/z;g.position.z+=(ox*n+oz*c)/z;g.position.y+=y/z;if(u.shade){e.shade=e.shade??u.shade.scale.x;u.shade.scale.setScalar(e.shade*sh);u.shade.position.x=g.position.x;u.shade.position.z=g.position.z}
 if(f.born<=0){g.scale.set(1,1,1);g.rotation.set(0,0,0);g.position.set(0,0,0);if(u.shade)u.shade.position.x=u.shade.position.z=0}}
// friends who are already fighting in a room next door: what they see, you see through the doorway
function watch(){if(!net||typeof rooms==="undefined"||!playing)return;for(const q of mates())if(q.live){const r=rooms[q.room];if(r&&r!==cur&&r.foes)for(const f of r.foes)show(f)}}
return{HOW,DUR,wait,show,begin,start,tick,pose,watch}})();
