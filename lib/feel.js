// Weight for the enemies, laid over whatever lib/mobs.js makes them do: soft ones wobble and spread when they land, big ones stomp, bony ones rattle,
// and everybody draws back before a blow, glints just before it comes and swings through it. Nothing here changes when or where they hit
"use strict";
window.FEEL=(()=>{const T=THREE,{sin,cos,min,max,abs,PI,exp,floor,random,hypot}=Math,k01=v=>max(0,min(1,v)),sm=k=>(k=k01(k))*k*(3-2*k);
// how long each move is drawn back before it comes (seconds in), as in lib/mobs.js. For the leaps that is when they come down
const DRAW={pounce:.55,lob:.6,swipe:.6,shot:1,swell:1.05,leap:.6,tongue:.75,spore:.8,darts:.75,sting:.6,spin:.55,fan:.75,slam:.85,aimed:1.35,whirl:.7,bite:.45,charge:.85,quake:.9,ember:.95,erupt:.85,shards:.75,dash:.6,pound:1,cleave:.6,rain:.95,frost:1.05};
// how far they draw back (lean, shift) and how hard they follow through
const HOW={swipe:[.1,.1,1],slam:[.12,.1,1.3],quake:[.12,.08,1.3],cleave:[.1,.1,1.2],pound:[.05,.06,1.4],spin:[.1,.12,.6],bite:[.12,.1,1],charge:[.1,.16,1],tongue:[.08,.12,.8],sting:[.1,.05,.6],lob:[.1,.06,.7],fan:[.08,.08,.6],shards:[.1,.06,.6],dash:[.1,.12,.8],frost:[.06,.02,.7],pounce:[.06,.08,.9],leap:[.05,.08,.9],darts:[.06,.05,.6],shot:[.05,.03,.4],aimed:[.03,.02,.9],ember:[.05,.03,.5],rain:[.04,.02,.5],spore:[0,0,.8],swell:[0,0,0],whirl:[.06,.04,.4],erupt:[0,0,.6]};
const SOFT={jelly:1,bigjelly:1.25,bomb:.8,toad:.55,bigtoad:.6,nest:.7},HEAVY={bigjelly:.62,bigtoad:.62,twohead:.8,golem:.7,suit:.62,smith:.66,berserk:.66};
const bony=f=>theme.bones&&f.spec.human;
function skin(f){const u=f.m.userData,r=u.rig;if(!r||!r.parent)return null;const g=new T.Group();r.parent.add(g);g.add(r);return u.skin=g}
// ---------- the glint before a blow ----------
let star=null,glints=[];const M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),S=new T.Vector3(),Z=new T.Vector3(0,0,1),R=new T.Quaternion();
function stars(){const g=new T.BufferGeometry(),p=[],c=[],ix=[];
 // four long points and four short ones, cut out of flat pieces like every other gem here
 const ring=(n,a,b,z,o)=>{for(let i=0;i<n*2;i++){const l=i%2?b:i%4?a*.55:a,t=i/(n*2)*PI*2;p.push(sin(t)*l,cos(t)*l,z);c.push(o,o,o)}};ring(4,1,.13,0,.55);ring(4,.72,.09,.01,1);for(const k of[0,8]){const m=p.length/3;p.push(0,0,.005+k*.001);c.push(1,1,1);for(let i=0;i<8;i++)ix.push(m,k+(i+1)%8,k+i)}
 g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.setIndex(ix);
 star=new T.InstancedMesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,side:T.DoubleSide}),12);star.instanceColor=new T.InstancedBufferAttribute(new Float32Array(36),3);star.frustumCulled=false;star.renderOrder=20;star.userData.fixed=true;star.count=0}
const C=new T.Color();
function shine(f,k,big){glints.push([f,k,big])}
function draw(){if(!glints.length){if(star&&star.parent){star.parent.remove(star);star.count=0}return}if(!star)stars();if(star.parent!==world)world.add(star);let n=0;for(const[f,k,big]of glints){if(n>11)break;const q=f.m.position,s=f.m.scale.x,a=f.m.rotation.y,u=f.m.userData,h=f.spec.top*s*(f.spec.human?.82:.72),e=sin(k*PI);
  if(u.tool||u.weapon){(u.tool||u.weapon).getWorldPosition(V);V.y+=.16}else V.set(q.x+sin(a)*f.r*.7,q.y+h,q.z+cos(a)*f.r*.7);
  Q.copy(cam.quaternion).multiply(R.setFromAxisAngle(Z,k*1.1));M.compose(V,Q,S.setScalar(max(.001,e*(.3+.12*big)*(.8+.2*s))));star.setMatrixAt(n,M);star.setColorAt(n,C.setHex(big>1?0xff9a7a:0xffd9a8));n++}
 star.count=n;star.instanceMatrix.needsUpdate=star.instanceColor.needsUpdate=true;glints.length=0}
// ---------- one enemy ----------
function tick(f,dt){const u=f.m.userData;if(!f.spec||!u.rig)return;const g=u.skin||skin(f);if(!g)return;if(f.en){ARRIVE.pose(f,g);return}if(f.hid||f.born>0){g.scale.set(1,1,1);g.rotation.set(0,0,0);g.position.set(0,0,0);return}
 const s=f.fx||(f.fx={y:0,v:0,hp:f.hp,at:null,way:0,foot:0,face:f.m.rotation.y,bank:0,py:0,near:0,shake:0}),soft=SOFT[f.kind]||0,heavy=HEAVY[f.kind]||(f.champ?.6:0),A=f.act,q=f.m.position,sp=f.sp||0,go=k01(sp/1.1);dt=min(dt,.05);
 let kick=0;
 // hurt: it goes through the body as a wave
 if(f.hp<s.hp-1e-6){kick-=soft?3.4*soft:1.5;s.shake=.3}s.hp=f.hp;s.shake=max(0,s.shake-dt);
 // up in the air and down again
 const vy=(q.y-s.py)/max(.001,dt);if(s.vy<-.8&&abs(vy)<.2&&!f.spec.fly){kick-=soft?5.5*soft:3;if(near(f)<7)FLECK.dust(f.m,heavy?6:3,heavy?.26:.15,heavy?1.7:1)}s.vy=vy;s.py=q.y;
 // slimes really hop along, and leave a few drops where they come down
 let hop=0,lean=0,side=0,back=0;
 if((f.kind==="jelly"||f.kind==="bomb"||f.kind==="bigjelly")&&!A){const w=f.kind==="bigjelly"?3.2:3,ph=abs(sin(f.t*w)),n=floor(f.t*w/PI);hop=(f.kind==="bigjelly"?.16:.2)*go*max(0,ph-.18);lean=.16*go*cos((f.t*w%PI))*(f.kind==="bigjelly"?.5:1);if(n!==s.foot){s.foot=n;if(go>.4){kick-=(f.kind==="bigjelly"?3.4:2.6);if(f.kind==="bigjelly")stomp(f,.7);if(near(f)<8&&theme.slime&&!calm)for(let i=0;i<2;i++){const a=random()*6.28;FLECK.bit(theme.slime[f.kind==="bigjelly"?1:0],q.x+sin(a)*f.r*.8,.06,q.z+cos(a)*f.r*.8,.05+random()*.04,sin(a)*.9,1.3+random(),cos(a)*.9,.36)}}}}
 // the heavy ones put their whole weight on each foot
 else if(heavy&&!A&&go>.25){s.way+=sp*dt;const n=floor(s.way/heavy);if(n!==s.foot){s.foot=n;kick-=1.7;stomp(f,1)}const k=s.way/heavy%1,d=s.foot%2?1:-1;side=d*.075*sin(k*PI)*go;lean+=.05*go;hop=.035*sin(k*PI)*go}
 // bones that never quite sit still
 if(bony(f)){const j=(s.shake>0?1:go*.5)*(calm?.4:1),t=f.t*31;u.head.rotation.z+=(sin(t)*.09+sin(t*1.7)*.05)*j;u.head.position.y=(s.headY??(s.headY=u.head.position.y))+abs(sin(t*.7))*.022*j;u.arms.forEach((a,i)=>a.rotation.z+=sin(t*1.3+i*2)*.07*j)}
 // leaning into a run and into the bends
 const turn=turnBy(f.m.rotation.y-s.face)/max(.001,dt);s.face=f.m.rotation.y;s.bank+=(max(-.24,min(.24,-turn*sp*.018))-s.bank)*(1-exp(-dt*8));if(!A){side+=s.bank;if(!heavy&&!soft)lean+=min(.16,sp*.035)}
 // ---------- before, during and after a blow ----------
 if(A){const w=DRAW[A.k],h=HOW[A.k];if(w){const t=A.t;if(s.at!==A.id){s.at=A.id;s.hit=false}
   if(t<w){const k=sm(t/(w*.7)),late=k01((t-w*.72)/(w*.28));lean-=h[0]*k;back-=h[1]*k;s.y+=((soft?-.1:-.045)*k-s.y)*(1-exp(-dt*12));if(late>0&&!calm){const j=(heavy?.022:.014)*late;side+=sin(t*70)*j*1.6;back+=sin(t*83)*j}if(t>w-.27)shine(f,k01((t-w+.27)/.25),heavy||f.champ?2:1)}
   else{if(!s.hit){s.hit=true;kick+=(soft?4.2:2.4)*h[2]}const k=t-w,o=exp(-k*5.5);lean+=h[0]*1.5*h[2]*o*k01(k/.05);back+=h[1]*1.4*h[2]*o*k01(k/.05);
    // spent: it sags for a moment, that is when to strike
    const tired=sm((k-.28)/.2)*(1-sm((k-.75)/.35));s.v-=tired*dt*(soft?1.6:.9)*9*.12;lean+=tired*.05}}}
 // everything soft swings back like a spring. y: how much taller or flatter it is right now
 const K=soft?150:260,D=soft?7.5-1.5*min(1,soft):17;s.v+=kick;for(let i=0;i<2;i++){s.v+=(-K*s.y-D*s.v)*dt/2;s.y+=s.v*dt/2}s.y=max(-.42,min(.4,s.y));
 const y=1+s.y,w=1/Math.sqrt(y);g.scale.set(w,y,w);g.rotation.set(lean,0,side);g.position.set(0,hop,back)}
const near=f=>P?hypot(f.m.position.x-P.m.position.x,f.m.position.z-P.m.position.z):99;
let thud=0;function stomp(f,k){const d=near(f);if(d>9)return;FLECK.dust(f.m,calm?2:4,.17*k*min(1.5,f.r/.5),.9);if(d<5&&!calm)shake=max(shake,.035*k*(1-d/5));const n=performance.now();if(n-thud>90&&!(f.kind==="golem")){thud=n;SFX.play("paw",{x:f.m.position.x,z:f.m.position.z,vol:.4*k,rate:.75})}}
return{tick,draw,DRAW}})();
