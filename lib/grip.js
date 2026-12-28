// How the staff and the crossbow are held. The hands go where the weapon is, but a shoulder never leaves the body:
// what cannot be reached is brought closer instead. The crossbow is tucked under the arm with the other hand under its nose,
// and the staff is held across the body in both hands, near its middle
"use strict";
window.GRIP=(()=>{const{sin,cos,PI,max,min,abs,exp,pow}=Math,T=THREE,D=PI/180,v=()=>new T.Vector3(),q4=()=>new T.Quaternion();
const DN=new T.Vector3(0,-1,0),V=v(),H=v(),L=v(),A=v(),F=v(),Q=q4(),Q0=q4(),Q1=q4(),P0=v(),P1=v(),E=new T.Euler(),UPRIGHT=q4().setFromAxisAngle(new T.Vector3(1,0,0),PI/2);
const sm=t=>{t=min(1,max(0,t));return t*t*(3-2*t)},key=BLADE.key;
const mine=u=>!!(u.weapon&&!u.critter&&(u.kind==="staff"||u.kind==="crossbow"));
// [right hand x, y, z, where the weapon points: round, up; body twist, lean, lift, knees, left hand on it, where along it the left hand is, left hand up in the air, where along it the right hand is]
const CARRY=[.14,.48,.27,70,40,0,0,0,0,1,-.08,0,.2],LOW=[.235,.31,.17,-27,-17,0,0,0,0,1,.2,0],AIM=[.235,.39,.22,-32,2,32,.04,-.02,.35,1,.2,0],READY=[.14,.49,.27,70,40,14,.02,0,.25,1,-.08,0,.2];
const SET={
 orb:[key(0,READY),key(.3,[.12,.54,.25,84,46,40,-.12,.02,.4,1,-.06,0,.2]),key(.42,[.12,.55,.25,88,48,46,-.14,.02,.45,1,-.06,0,.2],"o"),key(.52,[.11,.51,.31,52,38,-46,.17,-.07,.9,1,-.03,0,.2],"x"),key(.7,[.11,.5,.3,54,38,-40,.13,-.05,.8,1,-.03,0,.2],"l"),key(1,READY)],
 orbs:[key(0,READY),key(.16,[.13,.45,.29,72,14,0,.04,-.1,.3,1,-.06,0,.2]),key(.82,[.13,.47,.29,72,10,0,.02,0,.3,1,-.06,0,.2],"l"),key(1,READY)],
 meteor:[key(0,READY),key(.12,[.2,.44,.24,60,60,10,.12,-.2,.6,.4,-.06,.1,.2]),key(.4,[.34,.74,.12,30,80,0,-.18,.4,.7,0,-.06,1,.2],"o"),key(.5,[.34,.75,.1,30,78,0,-.24,.42,.7,0,-.06,1,.2],"l"),key(.6,[.27,.47,.25,20,84,8,.3,-.17,.6,0,-.06,0,.14],"x"),key(.76,[.27,.47,.25,20,84,8,.26,-.15,.5,0,-.06,0,.14],"l"),key(1,READY)]};
// a shot: brace, kick, nose down while the string comes back, up again. b: how hard it is
const shot=(at,b,from)=>[key(0,AIM),key(from,[.235,.38,.24,-32,1,34,.08,-.03-.1*b,.45,1,.2,0]),key(at,[.235,.385,.235,-32,2,34,.07,-.03-.1*b,.45,1,.2,0],"l"),key(at+.05,[.26,.42,.12,-34,12+9*b,42,-.1-.16*b,.02+.1*b,.6,1,.17,0],"o"),
 key(at+.05+(1-at)*.17,[.24,.39,.2,-32,-6,34,.02,0,.4,1,.18,0]),key(at+(1-at)*.38,[.225,.36,.215,-30,-19,28,.12,-.03,.3,1,.18,0]),key(at+(1-at)*.72,[.225,.36,.205,-30,-20,26,.12,-.03,.3,1,.02,0]),key(1,AIM)];
SET.bolt=shot(.203,.2,.1);SET.burst=shot(.22,.4,.11);SET.blast=shot(.55,1,.3);
// ---------- hands ----------
// the arm hangs from its shoulder and the hand is at its end. Returns how far the hand had to be brought back, in A
function limb(u,i,x,y,z){const a=u.arms[i],s=i?1:-1,l=.19+u.E,deep=(u.bulk?.17:.14)+.055;H.set(x,y,z);V.set(x-s*.27,y-.53,z);if(V.lengthSq()<1e-6)V.copy(DN);V.normalize();A.copy(H).addScaledVector(V,-l);
 const X=min(.295,max(-.295,A.x)),Y=min(.575,max(.4,A.y)),Z=min(abs(X)<.2?deep:.09+max(0,(.27-abs(X))*1.6),max(-.09,A.z));L.set(X-A.x,Y-A.y,Z-A.z);a.quaternion.setFromUnitVectors(DN,V);a.position.set(X,Y,Z);A.copy(L)}
const point=(yaw,pitch,out)=>out.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
// everything eases, so going from one hold to the next never snaps, however it was interrupted
function toward(u,t,rate,step){let s=u.hg;if(!s||!step&&!s.v){s=u.hg={v:t.slice(),t:u.t}}const dt=u.t-s.t;if(step||dt>.3||dt<0){if(dt>.3||dt<0)s.v=t.slice();else{const k=1-exp(-dt*rate);for(let i=0;i<t.length;i++)s.v[i]+=(t[i]-s.v[i])*k}s.t=u.t}return s.v}
// plate has shoulders too broad to reach across, so there the crossbow is tucked under one arm and the other only comes over for the string.
// Anything else you wear, and the wide crossbow, just needs a little more room
const PLATED=new Set(["bronze","iron","crystal"]),mx=(a,b,k)=>a+(b-a)*k;
function room(u,t,k){if(PLATED.has(u.chest)){t[0]=mx(t[0],.35,.9);t[2]-=.01;const d=t[3]*.86;t[3]-=d;if(t[5])t[5]+=d;t[9]=k?max(0,(-6-t[4])/14)*.8:0;t[9]=min(.8,t[9]);return}
 const m=(u.bulk?.8:0)+(u.armId==="crossbow2"?.5:0);if(!m)return;t[0]+=.03*m;t[2]+=.025*m;const d=t[3]*.16*m;t[3]-=d;if(t[5])t[5]+=d}
// thick clothes need it a little further out
function side(u,t){const m=u.bulk?.6:PLATED.has(u.chest)?1:0;t[0]+=.02*m;t[2]+=.03*m}
// how far up the staff the hand is when its foot stands on the ground
const foot=(u,y)=>y-(better(u.armId)?.4:.33)*u.weapon.scale.y-.02;
function put(u,s){const w=u.weapon,b=u.arms[0],a=u.arms[1],bow=u.kind==="crossbow",yaw=s[3]*D,pitch=s[4]*D,on=u.shield?0:s[9],up=s[11];
 Q0.copy(b.quaternion);P0.copy(b.position);
 Q.setFromEuler(E.set(-pitch,yaw,0,"YXZ"));limb(u,1,s[0],s[1],s[2]);H.add(A);F.copy(H);if(!bow)Q.multiply(UPRIGHT);
 if(w.parent!==a)a.add(w);if(u.grip)u.grip.visible=false;Q1.copy(a.quaternion).invert();w.quaternion.copy(Q1).multiply(Q);
 // the fist closes round the shaft, or round the handle under the stock
 w.position.copy(F).add(V.set(0,bow?.075:-s[12],bow?.02:0).applyQuaternion(Q));P1.copy(w.position);w.position.sub(a.position).applyQuaternion(Q1);
 if(on>.01||up>.01){point(yaw,pitch,V);const k=max(on,up);if(up>on)limb(u,0,-.36,.76,.1);else{V.multiplyScalar(s[10]).add(P1);limb(u,0,V.x-(bow?.03:0),V.y-(bow?.05:0),V.z)}b.quaternion.slerpQuaternions(Q0,Q1.copy(b.quaternion),k);b.position.lerpVectors(P0,P1.copy(b.position),k)}}
// ---------- between attacks ----------
function carry(u){const bow=u.kind==="crossbow",w=u.weapon;if(w.parent!==u.arms[1]&&!u.sw)u.hg=null;const t=(bow?LOW:CARRY).slice(),g=(u.sway||0);if(bow){t[1]+=g*.1;t[2]+=g*.05;t[4]+=g*14;if(u.rest){const e=sin(u.rest.t*1.2);t[4]-=9-e*2;t[1]-=.012-e*.006}if(w.userData.pull){w.userData.pull(1);w.userData.bolt.visible=true}}else{side(u,t);const e=sin(u.t*2.2);t[1]+=e*.006;t[4]+=e*1.2;if(g){const c=sin((u.p||0)*2);t[1]+=c*.014;t[3]-=g*16;t[4]+=g*20+c*2.5;t[2]+=g*.05}}
 if(bow)room(u,t,0);if(u.sw&&u.sw.way==="out")t[9]=0;const busy=u.out>1.5;put(u,toward(u,t,bow?13:15,!busy))}
// ---------- attacks ----------
function cast(u,move,k){const w=u.weapon,r=u.rig,h=u.head,K=SET[move],bow=u.kind==="crossbow",t=(K?sample(K,k):(bow?AIM:READY)).slice(),at=K?MOVES[move].at:1;if(move==="burst"&&k>at)t[4]+=sin(k*60)*6*(1-(k-at)/(1-at));
 if(bow)room(u,t,1);else{side(u,t);if(move==="meteor"&&k>at)t[12]=foot(u,t[1])}let turn=t[5]*D;if(move==="orbs"){const e=sm(min(1,k/at));turn+=e*PI*2}const s=toward(u,t,K?48:20,true),lift=s[7],sq=lift<0?1+lift*.8:1;
 r.rotation.set(s[6],turn+(s[5]-t[5])*D,0);r.position.y=max(0,lift);r.scale.set(1+(1-sq)*.5,sq,1+(1-sq)*.5);h.rotation.set(-s[6]*.5,-s[5]*D*.85,0);
 const e=s[8],air=lift>.2;u.legs[0].rotation.x=air?-.8:-.55*e;u.legs[1].rotation.x=air?-.3:.5*e;
 u.arms[0].position.set(-.27,.53,0);u.arms[0].rotation.set(-.45+s[6]*1.2+s[5]*D*.5,u.shield?.95:0,-.3-abs(s[5]*D)*.5);
 if(bow&&w.userData.pull){const q=w.userData,z=max(0,(k-at)/(1-at)),shotAway=K&&k>=at;q.pull(shotAway?sm((z-.38)/.34):1);q.bolt.visible=!shotAway||z>.78}
 put(u,s);if(!bow&&K)MAGIC.charge(u,k,at);if(K)embody(u,move,k)}
// standing about with it: the butt on the ground, one hand round it, the other on the hip
function lean(u,t){const h=[.3,.57+sin(t*1.2)*.004,.21,0,87,0,0,0,0,0,0,0,0];h[12]=foot(u,h[1]);put(u,h)}
return{mine,lean,carry,cast,limb,two:u=>mine(u),_:{SET,CARRY,LOW,AIM,READY}}})();
