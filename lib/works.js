// People at work: the smith and the smithy, the merchant and the banker behind their counters, hands that talk, crates that get put down and picked up again
"use strict";
window.WORKS=(()=>{const{sin,cos,PI,max,min,abs,random,exp}=Math,T=THREE,ease=k=>k*k*(3-2*k),C=new T.Color(),A=new T.Color(),V=new T.Vector3();
// ---------- the smithy ----------
const AT=[-6.4,-1.5],SPOTS=[[-.1,-.13,.9,"hit"],[1.22,.36,PI,"quench"],[-.85,-.02,PI,"heat"]].map(([x,z,r,k])=>{const s=[AT[0]+x,AT[1]+z,r];s.job=k;return s});
let fire=null;
function smithy(g,solids){const b=new T.Group();b.position.set(AT[0],0,AT[1]);const st=[0x6a6490,0x7a74a0,0x5d5784],P=(...a)=>part(b,...a);
 // the hearth: stone, a bed of coals, a hood with a chimney, and the bellows beside it
 const hx=-.85,hz=-.98;for(let i=0;i<3;i++)P(1.24-i*.03,.2,.86-i*.03,hx,.1+i*.2,hz,st[i]);for(const s of[-1,1]){P(.17,.2,.86,hx+s*.52,.68,hz,st[1]);P(.17,.66,.2,hx+s*.52,1.08,hz-.32,st[2])}P(.9,.86,.16,hx,.98,hz-.36,st[0]);P(1.3,.16,.82,hx,1.46,hz-.06,0x59627e);P(1.02,.2,.62,hx,1.63,hz-.12,0x59627e);P(.62,.24,.44,hx,1.84,hz-.2,st[2]);P(.44,.8,.36,hx,2.3,hz-.22,st[0]);P(.56,.12,.48,hx,2.72,hz-.22,st[1]);
 P(.14,.12,.5,hx-.78,.62,hz+.05,0x6b4632);P(.34,.2,.44,hx-.84,.52,hz+.12,0x7a3f34);P(.3,.4,.3,hx-.84,.2,hz+.12,0x6b4632);
 // the anvil on its block
 const v=joint(b,.35,0,.22);v.rotation.y=.9;const Q=(...a)=>part(v,...a);Q(.46,.17,.42,0,.085,0,0x7a4f34);Q(.5,.05,.46,0,.09,0,0x3a3f52);Q(.36,.07,.26,0,.2,0,0x4c546c);Q(.24,.12,.18,0,.27,0,0x3f465c);Q(.52,.12,.24,.02,.37,0,0x59627e);Q(.2,.08,.13,-.31,.39,0,0x59627e);Q(.46,.02,.2,.03,.435,0,0x8f9ab2,false);
 // water to cool it in, a rack of finished work, bars waiting
 P(.5,.5,.5,1.22,.25,-.3,0x7a4f34);for(const y of[.12,.4])P(.55,.06,.55,1.22,y,-.3,0x3a3f52);
 for(const s of[-1,1])P(.09,1.1,.09,.75+s*.55,.55,-1.42,0x6b4632);P(1.3,.09,.1,.75,1.02,-1.42,0x8a5a33);P(1.2,.07,.09,.75,.5,-1.42,0x8a5a33);
 P(.07,.62,.03,.42,.7,-1.36,0xd5dcea);P(.24,.06,.07,.42,1.0,-1.36,0xb5863b);P(.06,.16,.06,.42,1.12,-1.36,0x5a3828);P(.38,.4,.05,.86,.76,-1.36,0x4f6bb0);P(.14,.14,.05,.86,.76,-1.33,0xffc857);P(.06,.5,.05,1.16,.72,-1.36,0x8a5a33);P(.22,.14,.1,1.16,.92,-1.35,0x59627e);
 for(const[x,y,z]of[[0,.06,0],[.02,.06,.17],[.01,.17,.08]])P(.42,.1,.14,-1.5+x,y,.45+z,0xaab4c8);FOLK.fuse(b,new Set());
 const w=new T.Mesh(new T.PlaneGeometry(.4,.4),new T.MeshBasicMaterial({color:0x3f86b8}));w.rotation.x=-PI/2;w.position.set(1.22,.515,-.3);b.add(w);
 const coals=[];for(let i=0;i<9;i++){const m=cube(.2,.12,.2,hx+(i%3-1)*.25,.68+(i*7%3)*.025,hz-.16+(i/3|0)*.2,[0xff7a2a,0xffb347,0xff5a2a][i%3],1);m.rotation.y=i;m.material=m.material.clone();m.userData.c=m.material.color.clone();coals.push(m);b.add(m)}
 const halo=LOOK.glows([[hx,.95,hz+.3,0xff8a3a,1.15,0,1]]);b.add(halo);fire={b,coals,halo,heat:0,at:.35,t:0};
 g.add(b);const s=(x,z,w,d,h)=>solids.push([AT[0]+x-w,AT[0]+x+w,AT[1]+z-d,AT[1]+z+d,h]);s(hx,hz,.64,.45,2.8);s(hx-.84,hz+.12,.2,.25,.7);s(.35,.22,.25,.25,.45);s(1.22,-.3,.27,.27,.52);s(.75,-1.42,.65,.09,1.1);s(-1.49,.53,.24,.2,.25)}
// how hot it is, as a colour
const HOT=[[0,0x59627e],[.25,0x8a3a34],[.55,0xff6a2a],[1,0xffe08a]];
function glow(m,h){let i=1;while(i<HOT.length-1&&HOT[i][0]<h)i++;const[a,p]=HOT[i-1],[b,q]=HOT[i];m.material.color.setHex(p).lerp(C.setHex(q),max(0,min(1,(h-a)/(b-a))))}
const hammer=t=>{part(t,.05,.44,.05,0,.08,0,0x8a5a33);part(t,.14,.14,.28,0,.32,.02,0x59627e)};
// what the smith holds in the other hand: tongs and the piece that is being made
function bar(u){const g=new T.Group();g.position.set(0,-.2-u.E,.04);part(g,.04,.04,.34,-.02,0,.12,0x3a3f52);part(g,.04,.04,.34,.03,0,.12,0x3a3f52);const m=new T.Mesh(new T.BoxGeometry(.09,.05,.34),new T.MeshBasicMaterial({color:0x59627e}));m.position.z=.42;g.add(m);u.arms[0].add(g);g.visible=false;return{g,m}}
const where=(f,x,y,z)=>{const g=f.m.parent.position;return[g.x+f.m.position.x+x*cos(f.m.rotation.y)+z*sin(f.m.rotation.y),y,g.z+f.m.position.z-x*sin(f.m.rotation.y)+z*cos(f.m.rotation.y)]};
// a turn laid over the ordinary pose. It is taken off again before the next frame, or it would add up
let mods=null;const on=f=>mods=f.mods||(f.mods=[]),add=(o,k,v)=>{o.rotation[k]+=v;mods.push(o,k,v)},undo=f=>{const l=f.mods;if(!l)return;for(let i=0;i<l.length;i+=3)l[i].rotation[l[i+1]]-=l[i+2];l.length=0};
const bit=(f,c,x,y,z,s,vx,vy,vz,l,g,b)=>{if(calm||f.plain)return;const[X,Y,Z]=where(f,x,y,z);FLECK.bit(c,X,Y,Z,s,vx,vy,vz,l,g,b)};
function smith(f,dt,work,sfx){const u=f.m.userData,L=u.arms[0],R=u.arms[1],k=work&&f.job.at.job,t=f.st=(k&&f.sk===k?f.st:0)+dt,B=f.bar;f.sk=k;f.heat=f.heat??.7;B.g.visible=!!k;B.g.rotation.set(0,0,0);if(!k){glow(B.m,f.heat);return}
 if(k==="hit"){f.heat=max(.12,f.heat-dt*.05);
  // two light taps to find the spot, then three with everything behind them
  const n=(t/.82|0)%5,big=n>1,c=t%.82/.82,up=big?-2.75:-1.75,h=c<.58?up*ease(c/.58):c<.7?up+(-.62-up)*((c-.58)/.12)**2:-.62-.28*sin((c-.7)/.3*PI),lift=c<.58?ease(c/.58):max(0,1-(c-.58)/.12);
  R.rotation.set(h,0,-.12-lift*.12);L.rotation.set(-1.22,0,.12);u.rig.rotation.x=(big?-.16:-.07)*lift+(c>.6?.2*(1-(c-.6)/.4):0);u.rig.rotation.y=(big?.32:.14)*lift;u.head.rotation.x=.24-lift*.1;B.g.rotation.x=1.22;B.g.rotation.z=n===4&&c>.75?(c-.75)*4*PI:0;
  if(c>.69&&f.c<=.69&&f.c>.3){sfx("clank",{vol:big?.3:.16,rate:.94+random()*.12});const s=f.heat*(big?1:.5);for(let i=0;i<12*s;i++){const a=random()*6.283,v=1+random()*2;bit(f,i%3?0xffb347:0xfff0b0,0,.47,.55,.032+random()*.026,sin(a)*v,1+random()*2.2,cos(a)*v,.3+random()*.25,11,0)}}f.c=c}
 else if(k==="heat"){f.heat=min(1,f.heat+dt*.3);const p=sin(t*3.2);L.rotation.set(-1.28,0,.1);R.rotation.set(-.95+p*.3,0,-.55);u.rig.rotation.x=.1+p*.03;u.head.rotation.x=.2;B.g.rotation.x=1.28;fire.at=.62+.38*max(0,p);if(p<-.9&&!f.puff){f.puff=1;sfx("fire",{vol:.1,rate:.7})}if(p>0)f.puff=0;if(random()<dt*5)bit(f,0xffb347,random()*.4-.2,.8,.75,.025,(random()-.5)*.3,1+random(),0,.6,-1,0)}
 else{const in_=ease(max(0,min(1,(t-.35)/.4)))*(1-ease(max(0,min(1,(t-2.3)/.5))));L.rotation.set(-1.2+in_*.42,0,.05);R.rotation.set(-.35,0,-.3);u.rig.rotation.x=.08+in_*.3;u.head.rotation.x=.1+in_*.15;B.g.rotation.x=1.2-in_*.42+in_*1.15;
  if(in_>.7&&f.heat>.02){if(f.heat>.1&&!f.hiss){f.hiss=1;sfx("quench",{vol:.32})}f.heat=max(0,f.heat-dt*.75);if((f.sm=(f.sm||0)-dt)<0){f.sm=.05;bit(f,random()<.5?0xffffff:0xdfe8f4,random()*.3-.15,.58,.62+random()*.2-.1,.09+random()*.09,(random()-.5)*.5,.9+random()*.7,(random()-.5)*.4,.7+random()*.4,-.6,0)}}else f.hiss=0}
 glow(B.m,f.heat)}
function next(f){const i=SPOTS.indexOf(f.job.at);f.step=i<0?2:(i+1)%3;return{at:SPOTS[f.step],t:[8.2,3.1,4.2][f.step]}}
// the coals breathe, and fall back when nobody pumps
function tick(dt){if(!fire||!fire.b.parent)return;const F=fire;F.t+=dt;F.heat+=(F.at-F.heat)*(1-exp(-dt*3));F.at=max(.4,F.at-dt*.5);const k=F.heat*(.94+.06*sin(F.t*9)*sin(F.t*5.3));F.halo.visible=true;F.coals.forEach((m,i)=>m.material.color.copy(m.userData.c).multiplyScalar(.45+k*.75+.12*sin(F.t*4+i*2)))}
// ---------- hands that talk ----------
function talk(f,dt,says){on(f);const u=f.m.userData,t=f.gt=(f.gt||random()*9)+dt,w=f.gw=(f.gw||0)+((says?1:0)-(f.gw||0))*(1-exp(-dt*7)),free=!f.seat;f.gn=(f.gn||0)+((says?0:1)-(f.gn||0))*(1-exp(-dt*4));
 add(u.head,"x",w*sin(t*7.5)*.07+f.gn*max(0,sin(t*2.6)-.55)*.4);add(u.head,"z",w*sin(t*3.1)*.08+f.gn*.07*sin(t*.7));
 const lift=max(0,sin(t*2.3)),lift2=max(0,sin(t*2.3+2.4)),q=(a,s,l)=>{add(a,"x",w*(-.55-l*.7+sin(t*6.2+s)*.1));add(a,"z",w*s*(.1+l*.3))};
 // whoever carries something talks with the hand that is free
 if(free&&f.role==="carry"&&f.low<.5||f.brolly.visible||f.role==="sweep"||f.role==="guard"){if(f.role!=="carry")q(u.arms[0],-1,lift)}else{q(u.arms[0],-1,lift);q(u.arms[1],1,lift2)}if(free)add(u.rig,"z",w*sin(t*1.9)*.035)}
// ---------- on a bench ----------
function sit(f,dt){on(f);const u=f.m.userData,t=f.ss=(f.ss||random()*20)+dt,k=t%19;
 // hands to the fire, a stretch, a look up at the sky
 if(k<6){const w=ease(min(1,k,(6-k)));add(u.arms[0],"x",-(w*(.62+.05*sin(t*5))));add(u.arms[1],"x",-(w*(.62+.05*cos(t*5))));add(u.head,"x",.1*w)}
 else if(k>9&&k<11.4){const w=ease(min(1,(k-9)*1.6,(11.4-k)*1.6));add(u.arms[0],"x",-(2.5*w));add(u.arms[1],"x",-(2.5*w));add(u.arms[0],"z",-(.35*w));add(u.arms[1],"z",.35*w);add(u.head,"x",-(.28*w));add(u.rig,"x",-(.1*w))}
 else if(k>13&&k<17){const w=ease(min(1,k-13,17-k));add(u.head,"x",-(.3*w));add(u.head,"y",sin((k-13)*1.2)*.4*w)}}
// ---------- crates ----------
// put down where they stop, sorted through, and up on the arms again before they go
function crate(f,dt,work,walking){on(f);const u=f.m.userData,down=work&&f.job.t>.8,v=f.low=max(0,min(1,(f.low||0)+(down?dt*1.5:-dt*2.2))),k=ease(v),bend=sin(v*PI),L=u.arms[0],R=u.arms[1];f.tool.position.set(0,.36-k*.26,.34+k*.24);const hold=-.95+k*.35;
 // leaning over it must not push it into the ground
 const level=()=>{const a=u.rig.rotation.x;f.tool.position.y+=f.tool.position.z*sin(a);f.tool.rotation.x=-a};
 if(v<1){L.rotation.set(hold,0,.28);R.rotation.set(hold,0,-.28);add(u.rig,"x",bend*.5);f.ct=0;level();return}
 const t=f.ct=(f.ct||0)+dt,c=t%5.2;
 // up straight with a hand on the back, then down to look through it
 if(c<1.9){const w=ease(min(1,c*2,(1.9-c)*2));R.rotation.set(.35*w,0,.5*w);add(L,"x",-(.2*w));add(u.rig,"x",-(.13*w));add(u.head,"x",-(.12*w))}
 else{const w=ease(min(1,(c-1.9)*1.6,(5.2-c)*1.6));add(u.rig,"x",.42*w);add(u.head,"x",.1*w);L.rotation.set(-.9*w+sin(t*7)*.22*w,0,.1);R.rotation.set(-.9*w-sin(t*7)*.22*w,0,-.1)}level()}
// a long plank on the shoulder, for whoever builds
function plank(u){const g=new T.Group();for(const[x,c]of[[0,0xb5763b],[.1,0xd6a870]])part(g,.09,.05,1.5,.33+x*.6,.63+x*.5,.05,c);FOLK.fuse(g,new Set());g.visible=false;u.rig.add(g);return g}
// dust and leaves in front of the broom
function swept(f,s){for(let i=0;i<4;i++)bit(f,i?[0xb9a98a,0xa8987c,0x9a8a70][i%3]:[0xffa94a,0x8dbf5a][random()*2|0],s*.28+random()*.2-.1,.06,.5+random()*.12,.04+random()*.05,cos(f.m.rotation.y)*s*(.6+random()),.5+random()*.7,-sin(f.m.rotation.y)*s*(.6+random())+random()*.4,.5+random()*.3,4,0)}
// ---------- behind the counter ----------
// the merchant dusts the shelves and sets things straight, the banker counts and writes it down. When you come to the counter they come to you
const gone=(k,d)=>{const u=k.m.userData,g=new T.Group();g.position.set(0,-.2-u.E,.05);
 if(d){part(g,.035,.3,.035,0,.06,.02,0x6b4632);for(let i=0;i<5;i++)part(g,.1,.16,.05,sin(i*1.26)*.05,.27,cos(i*1.26)*.05+.02,i%2?0xff9ad8:0xffc8e8,false)}else{part(g,.03,.26,.03,0,.02,.06,0xf4f8ff);part(g,.04,.05,.04,0,-.1,.06,0x2c2740,false)}u.arms[1].add(g);g.rotation.x=d?PI*.5:.3;g.visible=false;return g};
function keeper(k,dt,close,shop){const W=k.work=k.work||{x:0,to:0,t:3,do:"stand",y:k.m.position.y,tool:gone(k,shop)},m=k.m,u=m.userData;W.t-=dt;
 if(close&&W.do!=="stand"){W.do="stand";W.to=0;W.t=5}
 else if(!close&&W.t<0&&!u.act){const was=W.do;if(was==="stand"||was==="tidy"&&random()<.6){W.do="tidy";const l=(shop?[-1.9,-1.2,-.6,.6,1.2,1.9]:[-1.9,-1.2,-.5,.45]).filter(x=>abs(x-W.to)>.5&&abs(x-W.to)<2.4);W.to=l[random()*l.length|0];W.t=4.5+random()*3.5}else{W.do="stand";W.to=0;W.t=5+random()*5}}
 const d=W.to-W.x,walk=abs(d)>.03;if(walk)W.x+=max(-1,min(1,d*6))*dt*(close?2:1.15);m.position.x=W.x;
 m.position.y=W.y;m.position.z=-1.95-(W.do==="tidy"?min(1,abs(W.x)*2)*(shop?.5:0):0);
 undo(W);on(W);animate(m,dt,walk,false,"walk");const work=W.do==="tidy"&&!walk&&!u.act;W.k=(W.k||0)+((work?1:0)-(W.k||0))*(1-exp(-dt*7));const t=W.a=(W.a||0)+dt,w=W.k;W.tool.visible=w>.15;
 if(w>.02){const R=u.arms[1],L=u.arms[0],c=t%4.4;
  if(shop){const hi=c<2.4;R.rotation.set((hi?-2.55:-1.75)*w+sin(t*9)*.14*w,0,((hi?.62:.2)+sin(t*9)*.3)*w);L.rotation.set((hi?-.2:-1.5+sin(t*2.2)*.2)*w,0,.12*w);add(u.head,"x",-((hi?.32:.05)*w));u.rig.position.y+=hi?.03*w:0;add(u.rig,"z",sin(t*9)*.03*w)}
  else{L.rotation.set((-1.05+(c<2.2?sin(t*8)*.12:0))*w,0,.24*w);R.rotation.set((-1.08+(c>2.2?sin(t*13)*.07:0))*w,0,(-.2+(c>2.2?sin(t*4)*.12:0))*w);add(u.head,"x",.24*w);add(u.rig,"x",.1*w)}}
 return walk?(d>0?PI/2:-PI/2):W.do==="tidy"&&shop?PI:null}
return{AT,SPOTS,smithy,hammer,bar,smith,next,tick,talk,sit,crate,plank,swept,keeper,undo}})();
