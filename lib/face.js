// What a hero's face does, and what a blow does to them. The eyes go first and the head follows; they narrow in a fight, shut tight when something hurts and light up at a good find.
// A hit rocks you away from where it came from, and somebody close to falling looks it
"use strict";
window.FACE=(()=>{const T=THREE,{min,max,abs,sin,cos,PI,hypot,random,exp}=Math,cl=(a,b,x)=>min(b,max(a,x)),sm=t=>{t=cl(0,1,t);return t*t*(3-2*t)};
// ---------- the faces you can choose ----------
// brow: [how much it frowns, how high] for both, or for each side. thin: how thick the brows are. eye: [wider, taller]. lid: how far the lid hangs, tilt: and slants. lash: how long. mouth: [curl, half its width, open, lopsided]
const FACES={calm:"Calm",happy:"Happy",kind:"Gentle",bright:"Bright",cheeky:"Cheeky",curious:"Curious",shy:"Shy",freckles:"Freckles",cool:"Cool",sleepy:"Sleepy",grumpy:"Grumpy",wild:"Wild",bold:"Bold"},
MADE={bold:{brow:[.16,0],mouth:[0,.045,0,0]},
 calm:{brow:[-.02,.006],eye:[1.02,1.06],mouth:[.4,.045,0,0]},
 happy:{brow:[-.13,.016],eye:[1.06,1.1],mouth:[.95,.058,.016,0],teeth:1},
 kind:{brow:[-.24,.012],thin:.75,eye:[1.12,1.14],lash:.6,mouth:[.7,.04,0,0],blush:.5},
 bright:{brow:[-.1,.02],thin:.6,eye:[1.22,1.26],lash:1,mouth:[.8,.036,.008,0]},
 cheeky:{brow:[[.12,-.006],[-.2,.022]],eye:[1.02,1.02],lid:.14,mouth:[.55,.05,0,.55]},
 curious:{brow:[-.06,.026],thin:.85,eye:[1.12,1.3],mouth:[.1,.02,.012,0]},
 shy:{brow:[-.32,.01],thin:.7,eye:[1.14,1.16],mouth:[.3,.024,0,0],blush:1},
 freckles:{brow:[-.06,.014],eye:[1.08,1.12],mouth:[.75,.052,0,.15],spots:1},
 cool:{brow:[.04,-.012],thin:1.1,eye:[1.12,.94],lid:.3,mouth:[.15,.04,0,.35]},
 sleepy:{brow:[-.12,.004],thin:.9,eye:[1.1,1.02],lid:.46,mouth:[-.1,.026,0,0]},
 grumpy:{brow:[.3,-.018],thin:1.35,eye:[1.06,.98],lid:.24,tilt:.28,mouth:[-.75,.046,0,0]},
 wild:{brow:[.2,.004],thin:1.2,eye:[1.1,1.14],mouth:[.85,.06,.014,.2],fang:1}};
const of=k=>MADE[k]||MADE.bold,two=b=>Array.isArray(b[0])?b:[b,b],shade=(c,k)=>new T.Color(c).multiplyScalar(k).getHex();
// an eye: a dark window, the iris and its glint, then the lid and lashes. The first three stay in this order, others count on it
function eye(j,F,side,skin,c){const[w,h]=F.eye||[1,1],W=.08*w,H=.1*h;part(j,W,H,.014,0,0,0,0x17121f,false);j.add(cube(.05*w,.062*h,.012,0,-.008*h,.008,c,1),cube(.022*w,.026*h,.012,.016*w,.024*h,.012,0xffffff,1));
 const own=m=>{m.userData.lid=1;return m};
 if(F.lid){const L=H*F.lid,q=own(joint(j,0,H/2-L,.012));q.rotation.z=side*(F.tilt||0);part(q,W+.014,L+.01,.014,0,(L+.01)/2,.001,shade(skin,.95),false,.004);part(q,W+.014,.012,.016,0,0,.002,shade(skin,.36),false,.003)}
 if(F.lash){const q=own(joint(j,side*W/2,H/2,.004));part(q,.034*F.lash+.014,.016,.014,side*.006,.002,0,0x17121f,false).rotation.z=side*.5;part(q,.02*F.lash+.012,.013,.014,side*.01,-.016,0,0x17121f,false).rotation.z=side*.2;part(j,W,.014,.016,0,H/2,.001,0x17121f,false).userData.lid=1}}
// what lies on the skin
function marks(head,F,skin){if(F.blush){const c=new T.Color(skin).lerp(new T.Color(0xf0607a),.24+.2*F.blush).getHex();for(const k of[-1,1])part(head,.072,.03,.008,k*.172,.106,.2005,c,false,.004)}
 if(F.spots)for(const k of[-1,1])for(const[x,y]of[[.1,.122],[.135,.108],[.168,.124],[.12,.09],[.156,.094]])part(head,.014,.014,.008,k*x,y,.2005,shade(skin,.68),false)}
const still=new Map();
// people who are not heroes: a mouth that stays as it is
function mouth(m,F){const[c,w,g,l]=F.mouth;if(m.visible){let q=still.get(F);if(!q){const t={geometry:mouthGeo(),scale:{y:1}};curl(t,c,g,w,l);still.set(F,q=t.geometry);geos.set("mouth"+still.size,q)}m.geometry=q;m.castShadow=false}
 const at=x=>c*.024*((x/w)**2-.35)+l*.02*x/w;if(F.teeth)part(m,w*1.1,.013,.004,0,at(0)+.006+g*.12,.0065,0xffffff,false,.001);if(F.fang)part(m,.015,.022,.005,.028,at(.028)-.008,.0075,0xffffff,false,.002)}
// ---------- the mouth: a line that can curl ----------
const COLS=10;
function mouthGeo(){const g=new T.BufferGeometry(),n=(COLS+1)*2,ix=[];for(let i=0;i<COLS;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setAttribute("position",new T.BufferAttribute(new Float32Array(n*3),3));const N=new Float32Array(n*3);for(let i=0;i<n;i++)N[i*3+2]=1;g.setAttribute("normal",new T.BufferAttribute(N,3));g.setIndex(ix);g.boundingSphere=new T.Sphere(new T.Vector3(),.2);return g}
// curl: 1 a grin, -1 a grimace. gap: how far open. w: how wide
function curl(m,c,gap,w,l=0){const p=m.geometry.attributes.position,s=max(.4,m.scale.y),k=c.toFixed(2)+gap.toFixed(3)+w.toFixed(3)+s.toFixed(1)+l;if(m.was===k)return;m.was=k;for(let i=0;i<=COLS;i++){const u=i/COLS*2-1,y=(c*.024*(u*u-.35)+l*.02*u)/s,e=1-.55*u*u*u*u,up=c>0?1-c*.7:1,lo=1;p.setXYZ(i*2,u*w,y+(.011+gap*(1-u*u)*.5*up)*e,.0065);p.setXYZ(i*2+1,u*w,y-(.011+gap*(1-u*u)*lo)*e,.0065)}p.needsUpdate=true}
function wear(u){u.fc={is:u.face||MADE.bold,wince:0,joy:0,weak:0,grit:0,ix:0,iy:0,dart:1,dx:0,dy:0,bl:2+random()*2,rx:0,rz:0,vx:0,vz:0};if(u.mouth.visible!==false){u.mouth.geometry=mouthGeo();u.mouth.castShadow=false;u.fc.own=1}
 u.irises=u.eyes.map(e=>[...e.children].filter(o=>o.isMesh&&!o.userData.lid).slice(1).map(o=>({o,x:o.position.x,y:o.position.y})))}
// ---------- every frame, once the body stands as it should ----------
function step(u,m,dt){const f=u.fc;if(!f)return;f.wince=max(0,f.wince-dt);f.joy=max(0,f.joy-dt);const k=1-exp(-dt*14),low=u.low?1:0;f.weak+=(low-f.weak)*(1-exp(-dt*2.5));f.grit+=((u.out>0&&!u.act?1:0)-f.grit)*(1-exp(-dt*8));
 const wi=sm(f.wince/.12),joy=sm(f.joy/.25),gasp=joy*sm((f.joyFor-f.joy)<.32&&f.joyFor?1:0);
 // the eyes: ahead of the head, with a little dart of their own now and then
 if((f.dart-=dt)<0){f.dart=.7+random()*2.6;const go=u.see?.25:1;f.dx=(random()-.5)*go;f.dy=(random()-.5)*.6*go}
 const tx=cl(-1,1,((u.lookY||0)-(u.eyeY||0))*2.2+(u.lookY||0)*.45+f.dx*.5),ty=cl(-1,1,-((u.lookX||0)-(u.eyeX||0))*2.4-(u.lookX||0)*.8+f.dy*.5);f.ix+=(tx-f.ix)*(1-exp(-dt*22));f.iy+=(ty-f.iy)*(1-exp(-dt*22));for(const e of u.irises)for(const q of e){q.o.position.x=q.x+f.ix*.0125;q.o.position.y=q.y+f.iy*.011}
 f.bl-=dt;if(f.bl<-.12)f.bl=random()<.18?.09:1.8+random()*3.4;const shut=f.bl<0?sin(cl(0,1,-f.bl/.12)*PI):0;
 const wide=(1-.2*f.grit*(1-joy))*(1-.34*f.weak*(1-f.grit*.5))*(1+.22*gasp-.12*(joy-gasp)),s=max(.12,wide*(1-shut))*(1-wi)+.2*wi;for(const e of u.eyes)e.scale.y=s;
 u.brows.forEach((b,i)=>{const q=i?1:-1;b.rotation.z+=q*(.24*wi+.07*f.grit-.34*joy-.3*f.weak*(1-wi))*.9;b.position.y+=-.03*wi-.008*f.grit+.03*joy+.004*f.weak});
 if(f.own){const[c,w,g,l]=f.is.mouth,off=max(joy,wi,f.weak),k=1-off;for(const o of u.mouth.children)o.visible=off<.05;curl(u.mouth,cl(-1,1,c*k*(1-.4*f.grit)+joy*1.15-wi*1.1-f.weak*.5-f.grit*.12),g*k+.026*gasp+.019*(joy-gasp)+.02*wi+.012*f.weak*(.6+.4*sin(u.t*5)),w+(.045-w)*off+.012*joy+.006*wi,l*k)}}
// ---------- the body ----------
// how somebody stands who will not last much longer. Q: the pose before it is eased in
function sag(u,Q,dt,walking){const f=u.fc;if(!f||f.weak<.02||u.act||u.air)return;const w=f.weak,b=sin(u.t*4.4);Q.rx+=(.13+.02*b)*w;Q.hx+=(.12-.05*b)*w;Q.sq+=(-.035+.02*b)*w;if(walking){const s=sin(u.p||0);Q.rz+=.05*w*max(0,s);Q.y-=.02*w*max(0,s)}else{Q.rz+=.035*w;Q.ax[0]+=-.75*w;Q.az[0]+=.5*w}}
let way=null;const from=(x,z)=>{way=[x,z]};
const rock=(u,x,z,k)=>{const f=u.fc;if(!f)return;const l=hypot(x,z)||1;f.vx+=x/l*5.4*k;f.vz+=z/l*5.4*k;f.wince=max(f.wince,.32)};
function sway(u,m,dt){const f=u.fc;if(!f||!u.tip)return;const n=dt>.02?2:1,h=min(dt,.05)/n;for(let i=0;i<n;i++){f.vx+=(-f.rx*190-f.vx*15)*h;f.vz+=(-f.rz*190-f.vz*15)*h;f.rx+=f.vx*h;f.rz+=f.vz*h}
 const a=m.rotation.y,c=cos(a),s=sin(a),X=f.rx*c-f.rz*s,Z=f.rx*s+f.rz*c;u.tip.rotation.x=cl(-.4,.4,Z);u.tip.rotation.z=cl(-.4,.4,-X);const j=abs(X)+abs(Z);u.tip.position.y=-min(.03,j*.05);if(j>.004&&!u.act){u.head.rotation.x-=Z*.7;u.head.rotation.z+=X*.7}}
// you have just been hit
function struck(m,x,z,k=1){const u=m.userData;if(!u.fc)return;if(!x&&!z){x=-sin(m.rotation.y);z=-cos(m.rotation.y)}rock(u,x,z,k);const l=hypot(x,z)||1,X=m.position.x-x/l*.24,Z=m.position.z-z/l*.24,Y=m.position.y+.5,set=u.chest,steel=PLATE[set]||set==="crystal",ice=set==="crystal",n=steel?11:7;
 for(let i=0;i<n;i++){const a=Math.atan2(-x,-z)+(random()-.5)*2.4,v=1.4+random()*2.6;FLECK.bit(steel?ice?[0x9fe6f6,0xffffff,0xa873f5][i%3]:[0xfff2c0,0xffc857,0xffffff][i%3]:[0xd8c3a0,0xf0e2c8][i%2],X,Y+random()*.25,Z,steel?.022+random()*.024:.05+random()*.04,sin(a)*v,1.2+random()*2.4,cos(a)*v,.25+random()*.25)}
 if(!steel)FLECK.puff(0xe8dcc8,X,Y+.1,Z,.2,-x/l*.6,.5,-z/l*.6,.3)}
function hurt_(){const p=P.m.position;let d=way;way=null;if(!d){let b=null,bd=7;for(const f of foes){if(f.hp<=0)continue;const l=hypot(f.m.position.x-p.x,f.m.position.z-p.z)-(f.r||.4);if(l<bd){bd=l;b=f}}if(b)d=[p.x-b.m.position.x,p.z-b.m.position.z]}d=d||[0,0];struck(P.m,d[0],d[1],1);if(PLATE[P.m.userData.chest]||P.m.userData.chest==="crystal")SFX.play("steel",{vol:.28,rate:.75+random()*.2,gap:.05})}
const joy=(m,s=2.2)=>{const f=m&&m.userData.fc;if(f){f.joy=max(f.joy,s);f.joyFor=f.joy}};
// friends: you see it when their health drops
function tick(dt){if(!P||!P.m)return;P.m.userData.low=playing&&!dying&&P.hp>0&&P.hp/P.max<.3;if(net)for(const q of net.peers.values()){if(!q.m||!q.m.userData.fc)continue;const h=q.hp??100;q.m.userData.low=playing&&h>0&&h<30;if(q.hpWas!==undefined&&h<q.hpWas-1&&q.m.visible&&playing){let b=null,bd=7;const p=q.m.position;for(const f of foes){const l=hypot(f.m.position.x-p.x,f.m.position.z-p.z);if(f.hp>0&&l<bd){bd=l;b=f}}struck(q.m,b?p.x-b.m.position.x:0,b?p.z-b.m.position.z:0,.9)}q.hpWas=h}}
return{FACES,of,two,eye,marks,mouth,wear,step,sag,sway,from,struck,hurt:hurt_,joy,tick,curl}})();
