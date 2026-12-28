// How the hero moves when they are not just walking: mining, picking, jumping, landing, rolling, punching and winding the crossbow.
// Only poses and a few small marks. How far, how fast and how hard things go is decided elsewhere and is the same as before
"use strict";
window.DEEDS=(()=>{const{sin,cos,PI,max,min,abs,hypot,pow,floor,random}=Math,T=THREE,D=PI/180;
const mx=(a,b,k)=>a+(b-a)*k,sm=t=>{t=min(1,max(0,t));return t*t*(3-2*t)},bump=t=>t<=0||t>=1?0:sin(t*PI);
const DN=new T.Vector3(0,-1,0),H=new T.Vector3(),V=new T.Vector3(),N=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler();
// put hand i at a spot in front of the body. The arm points there from its shoulder
function reach(u,i,x,y,z){const a=u.arms[i];V.set(x-(i?.27:-.27),y-.53,z).normalize();a.quaternion.setFromUnitVectors(DN,V);a.position.set(x,y,z).addScaledVector(V,-.19-u.E)}
// ---------- a long tool: the axe and the pickaxe ----------
// The head is wide and a helmet wider still, so the tool goes back past the right shoulder, never over the face, and comes round in front of it.
// The pick goes up over the shoulder and straight down, so that its point leads and the handle never touches the rock; the axe comes round from the side with its edge.
// Going back the left hand lets go and points at the work; on the way in it takes hold of the end of the handle again.
// [time, right hand x, y, z, where the tool points: round, up, body twist, lean, lift, knees, left hand on the handle]
const key=BLADE.key;
const MINE=[key(0,[.2,.46,.42,6,62,6,.06,0,.2,.8]),key(.16,[.42,.62,.3,4,88,12,0,.02,.1,.2],"l"),key(.42,[.5,.73,.12,0,128,20,-.12,.09,-.1,0],"o"),key(.54,[.5,.74,.1,0,134,22,-.14,.1,-.12,0],"l"),key(.63,[.46,.74,.32,2,112,6,.04,.03,.1,0],"i"),key(.73,[.14,.43,.46,4,62,-10,.3,-.12,.5,1],"l"),key(.82,[.14,.43,.47,4,63,-9,.28,-.11,.48,1],"l"),key(.91,[.15,.47,.44,5,74,-3,.16,-.04,.34,1],"o"),key(1,[.2,.46,.42,6,62,6,.06,0,.2,.8])];
const CHOP=[key(0,[.2,.45,.45,46,22,6,.06,0,.3,1]),key(.14,[.4,.49,.36,76,28,16,.03,.01,.3,.4],"l"),key(.42,[.54,.55,.08,122,34,34,-.05,.04,.3,0],"o"),key(.54,[.54,.56,.05,130,36,38,-.07,.05,.3,0],"l"),key(.63,[.5,.52,.28,92,26,10,.05,.0,.35,.2],"i"),key(.72,[.2,.44,.47,42,16,-20,.16,-.05,.4,1],"l"),key(.85,[.2,.44,.47,43,17,-18,.15,-.04,.4,1],"l"),key(1,[.2,.45,.45,46,22,6,.06,0,.3,1],"s")];
function off(u,x,y,z){const a=u.arms[0];V.set(x+.29,y-.5,z-mx(.02,.25,min(1,max(0,(x+.3)/.3)))).normalize();a.quaternion.setFromUnitVectors(DN,V);a.position.set(x,y,z).addScaledVector(V,-.19-u.E)}
function heft(u,s,tool,K,roll){const[x,y,z,yaw,pitch,twist,lean,lift,knees,hold]=sample(K,s),r=u.rig,p=pitch*D,w=yaw*D,tw=twist*D,sq=lift<0?1+lift:1+lift*.6;
 r.rotation.set(lean,tw,0);r.position.set(0,max(0,lift*.6),0);r.scale.set(1+(1-sq)*.5,sq,1+(1-sq)*.5);
 reach(u,1,x,y,z);if(tool){tool.position.set(0,-.19-u.E,0);Q.setFromEuler(E.set(-p,w,roll,"YXZ"));tool.quaternion.copy(u.arms[1].quaternion).invert().multiply(Q)}
 H.set(sin(w)*cos(p),sin(p),cos(w)*cos(p));off(u,mx(-.3,x-H.x*.13-.05,hold),mx(.5,y-H.y*.13,hold),mx(.3,z-H.z*.13+.02,hold));
 u.head.rotation.set(-lean*.55,-tw*.7,0);u.legs[0].rotation.x=-.5*knees-.12;u.legs[1].rotation.x=.55*knees+.1}
const mine=(u,s,tool)=>heft(u,s,tool,MINE,0),chop=(u,s,tool)=>heft(u,s,tool,CHOP,-1.3);
// ---------- picking something off the ground: down on one knee, a tug, and up with it ----------
function pick(u,t){const s=min(1,t/.9),down=sm(s/.3)*(1-sm((s-.62)/.3)),tug=s>.3&&s<.6?sin((s-.3)*62)*.03:0,up=sm((s-.58)/.16)*(1-sm((s-.88)/.12)),r=u.rig;
 r.rotation.set(.62*down-.1*up,.14*down,0);r.position.set(0,.05*up,-.04*down);r.scale.set(1+.06*down,1-.17*down+.05*up,1+.06*down);
 for(const i of[0,1]){const k=i?1:-1;reach(u,i,k*mx(mx(.31,.1,down),.1,up),mx(mx(.32,.3,down),.72,up)+tug*(i?1:-.6),mx(mx(.08,.33,down),.36,up)-abs(tug)*2)}
 u.head.rotation.set(-.16*down-.12*up,-.1*down,0);u.legs[0].rotation.x=-.95*down;u.legs[1].rotation.x=.85*down;return s}
// ---------- off the ground ----------
function air(u,P,dt,moving){u.airT=(u.airT||0)+dt;u.ld=0;u.fell=max(u.fell||0,-u.rise);const t=u.airT,up=max(0,u.rise),dn=max(0,-u.rise),top=max(0,1-abs(u.rise)*1.25),run=moving?min(1,(u.sp||0)/3.4):0,push=t<.075&&u.rise>.6?1:0,side=u.side=u.side||(sin(u.p||0)>0?1:-1),L=side>0?0:1;
 P.y=0;P.rz=0;P.ry=0;P.hip=0;
 // standing: knees up to the chest at the top, then feet out for the ground. Running: one long stride
 const l0=mx(-.2-1.15*top+.05*dn,-1.2+.55*dn,run),l1=mx(.12-.95*top-.2*dn,.95-.8*dn,run);P.l[L]=l0;P.l[1-L]=l1;P.up=[0,0];P.up[L]=mx(.07*top,.09*up+.05*top,run);P.up[1-L]=.07*top*(1-run);
 const wave=sin(u.t*24)*.1*dn,a=mx(-2.35*up-1.2*top-.55*dn,0,run);P.ax=[a,a];P.az=[-.35-.35*top-1.15*dn-wave,.35+.35*top+1.15*dn-wave];
 if(run>0){P.ax[L]=mx(a,1.05*(up+top)-.4*dn,run);P.ax[1-L]=mx(a,-1.75*(up+top)-.5*dn,run);P.ry=side*.22*run*(1-dn)}
 P.sq=push?-.2:.13*up-.03*top+.07*dn;P.rx=mx(.06*up-.05*dn,.24*up+.16*top-.04*dn,run);P.hx=-.24*up+.3*dn*(1-run*.5);if(push)P.ax=[1.1,1.1]}
// ---------- and down again: the harder you come down and the more metal you wear, the deeper the knees go ----------
const heavy=u=>u.bulk&&PLATED.has(u.chest)?1:0,PLATED=new Set(["bronze","iron","crystal"]);
function land(u,P,dt,moving){if(!u.ld){const h=heavy(u);u.lk=min(1.25,.5+(u.fell||.6)*.45)*(1+.35*h);u.ld=u.land=.24+.12*h;u.fell=0;u.airT=0;u.side=0}
 u.land-=dt;const k=1-max(0,u.land)/u.ld,run=moving?min(1,(u.sp||0)/3.4):0,q=(k<.28?sm(k/.28):1-sm((k-.28)/.72))*u.lk,over=bump((k-.62)/.38)*.05*u.lk;
 P.sq-=min(.33,.29*q)*(1-run*.45)-over;P.rx+=(.2-.06*run)*q;P.hx+=.16*q;P.az=[P.az[0]-.75*q*(1-run*.5),P.az[1]+.75*q*(1-run*.5)];if(run<.3){P.l=[P.l[0]-.62*q,P.l[1]+.5*q];P.ax=[P.ax[0]-.35*q,P.ax[1]-.35*q]}if(u.land<=0){u.land=0;u.ld=0}}
// what the ground does about it
function thud(m,v){const u=m.userData,h=heavy(u),k=min(1.3,v/7);FLECK.dust(m,Math.round(7+5*k+5*h),.2+.08*k+.07*h,1.5+.9*k+.5*h);if(h){SFX.play("land",{vol:.35+.3*k,rate:.72});if(m===P.m&&!calm)shake=max(shake,.05+.05*k)}}
// ---------- the roll ----------
// over the shoulder in a tight ball, then the feet come down one ahead of the other and you run on
const Bx=new T.Box3();
function roll(m,k){const u=m.userData,r=u.rig,a=(k<.82?k/.82*(1.12-.12*k/.82):1)*PI*2,ball=k<.16?sm(k/.16):k<.62?1:1-sm((k-.62)/.3),out=sm((k-.66)/.34),sc=1-ball*.33,c=.5*sc;STANCE.held(u);
 r.scale.set(1+ball*.1,sc,1+ball*.12);r.rotation.set((a>PI?a-PI*2:a)+.26*out,sin(k*PI)*.32,-sin(k*PI)*.26);r.position.set(0,c*(1-cos(a))+ball*.12,-c*sin(a));
 u.legs.forEach((l,i)=>{l.rotation.set(-2*ball+(i?.62:-.95)*out,0,0);l.position.set(i?.11:-.11,.22+.13*ball+(i?0:.05*out),.1*ball)});
 u.arms.forEach((l,i)=>{const s=i?1:-1;l.position.set(s*(.27-.05*ball),.53-.06*ball,.05*ball);l.rotation.set(-1.75*ball+(i?-1:.75)*out,0,-s*.5*ball+s*.2*out)});u.head.rotation.set(.62*ball-.15*out,0,0);if(u.mitts)BRAWL.tuck(u,ball);STANCE.tuck(u,ball);
 m.updateMatrixWorld(true);const w=u.weapon,at=w&&w.parent,i=at?at.children.indexOf(w):-1;if(i>=0)at.children.splice(i,1);const low=Bx.setFromObject(r).min.y;if(i>=0)at.children.splice(i,0,w);if(low<0)r.position.y-=low}
// out of it without a jump: keep the pose, only forget the full turn, and let the next step pick it up
function rolled(m){const u=m.userData,r=u.rig;r.rotation.x=turnBy(r.rotation.x);u.ry=r.rotation.y;u.p=.75;u.st=0}
// ---------- fists ----------
// back a little first, then all the weight goes through. The other hand stays up by the chin
function fist(u,move,k){const[l,r]=u.arms,rig=u.rig;u.posed=true;const at=move?MOVES[move].at:1,q=k/at,af=max(0,(k-at)/(1-at));
 let e=0;if(move)e=q<.46?-.5*sm(q/.46):q<1?mx(-.5,1,1-pow(1-(q-.46)/.54,3)):af<.22?1:1-sm((af-.22)/.78);const hit=max(0,e);
 const set=(a,s,rx,out,big,drop=0)=>{a.rotation.set(rx,0,s*-.12);a.position.set(s*(.27-.12*max(0,out)+.03*max(0,-out)),.53-drop,.17*out);a.scale.setScalar(1+big)};
 set(l,-1,-1.25,-.1*abs(e),0);set(r,1,-1.25,-.1*abs(e),0);let tw=0,lean=.07,lift=0,sq=1,a0=-.18,a1=.18;
 if(move==="jab"){set(l,-1,-1.2-.42*e,e*1.05,.42*hit);tw=.62*e;lean=.07+.12*e;a0=-.2-.42*hit;a1=.2+.34*hit}
 else if(move==="cross"){set(r,1,-1.2-.42*e,e*1.15,.5*hit);tw=-.85*e;lean=.07+.18*e;a0=-.22-.5*hit;a1=.24+.62*hit}
 else if(move==="upper"){ // sink and turn away, then come up through it with the whole body
  const w=q<.55?sm(q/.55):max(0,1-(q-.55)/.2),go=q<.55?0:min(1,(q-.55)/.45),up=1-pow(1-go,3),back=sm((af-.3)/.7),h=up*(1-back);
  set(r,1,mx(mx(-1.25,.35,w),-2.95,h),mx(-.3*w,.75,h),.62*h,.12*w);r.rotation.z=-.12-.28*h;set(l,-1,-1.25+.75*h,-.25*h,0);tw=.75*w-.95*h;lean=.34*w-.2*h;sq=1-.24*w+.1*h;lift=bump((k-at*.55)/(1-at*.55-.06))*.4;a0=-.55*w-1.15*bump((k-at*.55)/.5);a1=.5*w+.3*h}
 rig.rotation.set(lean,tw,0);rig.position.y=lift;rig.scale.set(1+(1-sq)*.5,sq,1+(1-sq)*.5);u.head.rotation.set(-lean*.5,-tw*.7,0);u.legs[0].rotation.x=a0;u.legs[1].rotation.x=a1;
 if(move)embody(u,move,k);else{const s=sin(u.t*5.2)*.09;l.rotation.x+=s;r.rotation.x-=s;rig.position.x=rig.position.z=0}}
// a bright star where the fist landed
let star=null;const live=[],spare=[];
function starGeo(){if(star)return star;const s=new T.Shape();for(let i=0;i<16;i++){const a=i/16*PI*2+.2,r=i%2?.4:i%4?.78:1.05;i?s.lineTo(cos(a)*r,sin(a)*r):s.moveTo(cos(a)*r,sin(a)*r)}s.closePath();return star=new T.ShapeGeometry(s)}
function punch(f,q,step,aim){const big=step==="upper",o=spare.pop()||(()=>{const m=new T.Group(),mk=(c,k,o)=>{const a=new T.Mesh(starGeo(),new T.MeshBasicMaterial({color:c,transparent:true,depthTest:false,depthWrite:false}));a.scale.setScalar(k);a.renderOrder=o;m.add(a);return a};mk(0xffb03c,1,6);mk(0xfff4d0,.62,7);return{m}})();
 const y=min(1.3,(f.spec?f.spec.top:1.4)*(big?.7:.52));V.copy(cam.position).sub(H.set(q.x,y,q.z)).normalize();o.m.position.set(q.x,y,q.z).addScaledVector(V,(f.r||.4)*.95);o.m.quaternion.copy(cam.quaternion);o.m.rotateZ(random()*6);o.t=0;o.size=(big?.62:.36)*(f.type==="boss"?1.4:1);o.dur=big?.22:.15;world.add(o.m);live.push(o);
 for(let i=0;i<(big?9:5);i++){const a=aim+(random()-.5)*1.7,v=2+random()*2.6;FLECK.bit(i%3?0xffd27a:0xffffff,q.x,y,q.z,.06+random()*.06,sin(a)*v,(big?3:1)+random()*2.2,cos(a)*v,.32)}}
const leap=m=>FLECK.dust(m,9,.24,2);
// ---------- the crossbow: a kick, then the nose goes down and the string comes back ----------
function wind(u,move,k){const w=u.weapon,q=w&&w.userData;if(!q||!q.pull)return;const at=MOVES[move].at,big=move==="blast"?1.35:1;if(k<at){q.pull(1);q.bolt.visible=true;return}
 const t=(k-at)/(1-at),kick=t<.3?pow(1-t/.3,2):0,dip=sm((t-.2)/.2)*(1-sm((t-.8)/.2)),back=sm((t-.42)/.32);q.pull(back);q.bolt.visible=t>.78;
 w.rotation.x+=-.42*kick*big+.62*dip;w.position.z-=.07*kick;w.position.y+=.02*dip;u.rig.rotation.x+=.14*dip;u.head.rotation.x+=.2*dip;
 if(dip>.02){const a=u.arms[1];V.set(0,.1,mx(q.far,q.near,back)-.02).applyQuaternion(w.quaternion).add(w.position).applyQuaternion(a.quaternion).add(a.position);const o=u.arms[0],p=o.position.clone(),r=o.quaternion.clone();reach(u,0,V.x-.03,V.y+.02,V.z);const e=1-dip;o.position.lerp(p,e);o.quaternion.slerp(r,e);u.wound=1}
 else if(u.wound){u.wound=0;u.arms[0].position.set(-.27,.53,0)}
 off(u)}
// both arms stay in front of the chest: an arm that crosses it moves forward until it is clear
const Mi=new T.Matrix4();function off(u){const b=u.body;b.updateMatrix();Mi.copy(b.matrix).invert();const deep=(u.chest&&u.chest!=="none"?.25:.21)+.07,wide=.2;for(let i=0;i<2;i++){const a=u.arms[i];let need=0;for(let q=.12;q<=.24+u.E;q+=.04){V.set(0,-q,0).applyQuaternion(a.quaternion).add(a.position).applyMatrix4(Mi);if(Math.abs(V.x)<wide&&V.y>-.05&&V.y<.62)need=max(need,(deep-V.z)*sm((wide-Math.abs(V.x))/.05))}
 if(need>.004)a.position.z+=min(need,.2)}}
// ---------- marks on what you are working on ----------
const ray=new T.Raycaster(),R3=new T.Vector3(),U3=new T.Vector3(),F3=new T.Vector3();
const CRACK=0x1b1524;
// meet the surface at (a, b) beside the middle of the blow
function touch(g,o,a,b,out){ray.set(V.copy(o).addScaledVector(R3,a).addScaledVector(U3,b),F3);ray.far=3;for(const h of ray.intersectObject(g,true))if(h.object.material!==ink&&h.object.visible&&!h.object.userData.mark){out.copy(h.point);N.copy(h.face.normal);if(h.object.isInstancedMesh){const M=new T.Matrix4();h.object.getMatrixAt(h.instanceId,M);N.transformDirection(M)}N.transformDirection(h.object.matrixWorld);if(N.dot(F3)>0)N.negate();out.addScaledVector(N,.012);return true}return false}
function from(k,y){const n=k.node||k.n,p=P.m.position,x=n.x??k.x,z=n.z??k.z,dx=x-p.x,dz=z-p.z,l=hypot(dx,dz)||1;F3.set(dx/l,0,dz/l);R3.set(F3.z,0,-F3.x);U3.set(0,1,0);return new T.Vector3(x-F3.x*1.3,y,z-F3.z*1.3)}
function lay(k,P_,I,c,name){if(!I.length)return;const inner=k.g.children[0],g=new T.BufferGeometry(),o=k.g.position,b=inner.position;for(let i=0;i<P_.length;i+=3){P_[i]-=o.x+b.x;P_[i+1]-=o.y+b.y;P_[i+2]-=o.z+b.z}g.setAttribute("position",new T.Float32BufferAttribute(P_,3));g.setIndex(I);
 const m=new T.Mesh(g,mat("mark"+c,()=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide})));m.userData.mark=1;m.castShadow=m.receiveShadow=false;inner.add(m);(k.marks=k.marks||{})[name]=m}
// each blow opens the rock a little further: cracks run out from where the pick goes in, following its faces
function crack(k,bright){if(!k.g)return;const g=k.g,q=g.quaternion.clone();g.quaternion.identity();g.updateMatrixWorld(true);const o=from(k,.5+random()*.14),P_=[],I=[],G=[],J_=[],A=new T.Vector3(),B=new T.Vector3(),n=k.hit>1?2+(random()*2|0):3,a0=random()*6.3,off=k.hit>1?(random()-.5)*.3:0,oy=k.hit>1?(random()-.5)*.24:0;
 for(let i=0;i<n;i++){let a=a0+i/n*PI*2+(random()-.5)*.5,x=off,y=oy,w=.03;if(!touch(g,o,x,y,A))break;const long=3+(random()*3|0)+min(2,k.hit>>1);
  for(let j=0;j<long;j++){a+=(random()-.5)*1.3;const s=.06+random()*.04;x+=cos(a)*s;y+=sin(a)*s;if(!touch(g,o,x,y,B))break;const w2=w*.76,sx=-sin(a),sy=cos(a),add=(P,I,v,w1,w2,f)=>{const b=P.length/3;for(const[q,k]of[[A,w1],[A,-w1],[B,w2],[B,-w2]])P.push(q.x+(R3.x*sx)*k-F3.x*f,q.y+sy*k,q.z+(R3.z*sx)*k-F3.z*f);I.push(b,b+1,b+2,b+1,b+3,b+2)};
   add(P_,I,0,w,w2,.002);if(bright)add(G,J_,0,w*.36,w2*.36,.008);A.copy(B);w=w2}}
 lay(k,P_,I,CRACK,"c"+k.hit);if(bright)lay(k,G,J_,bright,"g"+k.hit);g.quaternion.copy(q)}
// and the axe leaves a pale wedge in the trunk that grows
function notch(k,pale){if(!k.g)return;const g=k.g,q=g.quaternion.clone();g.quaternion.identity();g.updateMatrixWorld(true);const o=from(k,.56),n=min(6,k.hit),w=.1+n*.022,h=.03+n*.016,mk=(w,h,f,c,name)=>{const old=k.marks&&k.marks[name];if(old){old.parent.remove(old);old.geometry.dispose()}
  const P_=[],I=[],A=new T.Vector3(),N_=9,ok=[];for(let i=0;i<=N_;i++){const s=i/N_*2-1,y=h*(1-abs(s))*(1+.25*(i%2));for(const j of[1,-1]){ok.push(touch(g,o,s*w,j*y+(j<0?y*.25:0),A));P_.push(A.x-F3.x*f,A.y,A.z-F3.z*f)}}for(let i=0;i<N_;i++){const b=i*2;if(ok[b]&&ok[b+1]&&ok[b+2]&&ok[b+3])I.push(b,b+1,b+2,b+1,b+3,b+2)}lay(k,P_,I,c,name)};
 mk(w*1.12,h*1.35,.004,CRACK,"a");mk(w,h,.012,pale,"b");mk(w*.8,h*.24,.02,0x5a3420,"d");g.quaternion.copy(q)}
// a blow goes through the whole thing: it rocks away from you and swings back
const ax=new T.Vector3();
function shake_(k,dt,wood){k.shake*=Math.exp(-dt*(wood?5.5:9));k.st=(k.st||0)+dt;const n=k.node,p=P.m.position;ax.set(n.z-p.z,0,p.x-n.x).normalize();const a=(wood?sin(k.st*30)*.05:sin(k.st*52)*.022)*k.shake;k.g.quaternion.setFromAxisAngle(ax,a);k.g.position.y=wood?0:-k.shake*.02}
// leaves come loose when the crown shakes
const LEAF={blossom:[0xf3a6c8,0xffd0e2],birch:[0xe8c15a,0xf2dd8a],bog:[0x6f7f3a,0x8f9a4a],cold:[0x4f8f8a,0x7fb8ac],snow:[0xf2f7ff,0xd8e8f8],ember:[0xff8a3c,0xffc25a],leaf:[0x64a874,0x8fcf8a]};
function leaves(x,z,look,n,y=2,r=.9,base=landY(x,z)){const c=LEAF[look]||LEAF.leaf;for(let i=0;i<n;i++){const a=random()*6.28,d=r*(.35+random()*.65);FLECK.bit(c[i&1],x+sin(a)*d,base+y+random()*.7,z+cos(a)*d,.06+random()*.05,(random()-.5)*1.4,.2+random()*.6,(random()-.5)*1.4,.8+random()*.5,look==="snow"?4:3.2,base)}}
const lookOf=n=>n.kind==="ember"?"ember":n.kind==="pine"?zoneAt(n.x,n.z)[0]==="peak"?"snow":"cold":n.look===1?"blossom":n.look===2?"birch":zoneAt(n.x,n.z)[0]==="mire"?"bog":"leaf";
function blow(k,wood){const n=k.node,d=FINDS[n.kind];if(wood){notch(k,0xe7bf86);leaves(n.x,n.z,lookOf(n),5,1.9*n.k,.85*n.k)}else crack(k,n.kind==="stone"?0:d.chip)}
function tick(dt){for(let i=live.length;i--;){const o=live[i];o.t+=dt;const k=o.t/o.dur;if(k>=1||o.m.parent!==world){if(o.m.parent)o.m.parent.remove(o.m);live.splice(i,1);spare.push(o);continue}const g=1-pow(1-min(1,k*2.4),3);o.m.scale.setScalar(o.size*(.4+.75*g));const f=k<.45?1:1-(k-.45)/.55;for(const c of o.m.children)c.material.opacity=f}}
function clear(){for(const o of live){if(o.m.parent)o.m.parent.remove(o.m);spare.push(o)}live.length=0}
return{mine,chop,pick,air,land,thud,roll,rolled,fist,punch,leap,wind,blow,shake:shake_,leaves,lookOf,reach,tick,clear}})();
