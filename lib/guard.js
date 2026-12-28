// Whatever you hold stays outside your own head and body. After every pose a few points of the weapon or tool are checked against the shape of the head, the chest and the legs,
// and hand and weapon together are moved just far enough out. The arms are kept out of the chest the same way
"use strict";
window.GUARD=(()=>{const{abs,max,min,hypot,sqrt}=Math,T=THREE,v=()=>new T.Vector3(),q4=()=>new T.Quaternion(),P=v(),Q=q4(),A=v(),L=v(),G=v(),O=v(),D=v(),U=v(),I=q4(),W=v(),Hq=q4(),Hi=q4(),Hp=v(),DN=new T.Vector3(0,-1,0),M=new T.Matrix4(),N=new T.Matrix4();
// ---------- a weapon as a handful of points, found once for each ----------
const known=new WeakMap();
function points(w){let l=known.get(w);if(l)return l;const cells=new Map();w.updateMatrixWorld(true);M.copy(w.matrixWorld).invert();const p=v(),s=v();w.traverse(o=>{if(!o.isMesh||!o.visible||o.material.transparent||o.material.side===T.BackSide||o.isInstancedMesh)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();N.multiplyMatrices(M,o.matrixWorld);const b=g.boundingBox;s.setFromMatrixScale(N);const n=["x","y","z"].map(k=>max(1,min(9,Math.ceil((b.max[k]-b.min[k])*s[k]/.08))));
  for(let i=0;i<=n[0];i++)for(let j=0;j<=n[1];j++)for(let k=0;k<=n[2];k++){p.set(b.min.x+(b.max.x-b.min.x)*i/n[0],b.min.y+(b.max.y-b.min.y)*j/n[1],b.min.z+(b.max.z-b.min.z)*k/n[2]).applyMatrix4(N);const key=[p.x,p.y,p.z].map(t=>Math.round(t/.13)).join();const c=cells.get(key);if(c){c[0].add(p);c[1]++;c[2].min(p);c[3].max(p)}else cells.set(key,[p.clone(),1,p.clone(),p.clone()])}});
 l=[...cells.values()].map(([a,n,lo,hi])=>{a.multiplyScalar(1/n);return{p:a,r:min(.06,max(hi.x-lo.x,hi.y-lo.y,hi.z-lo.z)*.42+.016)}});if(l.length>34)l=l.filter((_,i)=>i%Math.ceil(l.length/34)===0);known.set(w,l);return l}
// ---------- a body as three boxes with round corners ----------
function shape(u){let id=0;for(const c of u.head.children)id+=c.id;for(const c of u.body.children)if(c!==u.weapon)id+=c.id*3;const h=u.hull;if(h&&h.id===id)return h;const n={id};
 for(const[k,o]of[["head",u.head],["body",u.body]]){const l=[];M.copy(o.matrixWorld).invert();o.updateMatrixWorld(true);M.copy(o.matrixWorld).invert();const arms=[u.head,u.weapon,...u.arms,...u.legs];const walk=q=>{if(q!==o&&arms.includes(q)||!q.visible)return;if(q.isMesh&&!q.isInstancedMesh&&!q.material.transparent&&q.material.side!==T.BackSide){const g=q.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(N.multiplyMatrices(M,q.matrixWorld)),s=b.getSize(v());l.push([b,s.x*s.y*s.z])}q.children.forEach(walk)};walk(o);
  const big=max(...l.map(e=>e[1]),0),b=new T.Box3();for(const[e,s]of l)if(s>big*.22)b.union(e);if(b.isEmpty())b.set(new T.Vector3(-.22,0,-.15),new T.Vector3(.22,.4,.15));
  const c=b.getCenter(v()),s=b.getSize(v()).multiplyScalar(.5);if(k==="head"){s.x=min(s.x,.36);s.z=min(s.z,.36);s.y=min(s.y,.36);c.y=b.min.y+s.y;c.x=0}else{s.x=min(s.x,.27);s.z=min(s.z,.22);c.x=0;c.z=0}n[k]={c,s,r:k==="head"?.13:.05}}
 return u.hull=n}
const LEGS={c:new T.Vector3(0,.13,0),s:new T.Vector3(.2,.16,.12),r:.04};
// how far outside the box p is (below nought: inside), and which way is out, in G
function gap(p,b){const x=p.x-b.c.x,y=p.y-b.c.y,z=p.z-b.c.z,r=b.r,X=abs(x)-b.s.x+r,Y=abs(y)-b.s.y+r,Z=abs(z)-b.s.z+r,a=max(X,0),c=max(Y,0),e=max(Z,0),d=sqrt(a*a+c*c+e*e);
 if(d>1e-5){G.set(a/d*(x<0?-1:1),c/d*(y<0?-1:1),e/d*(z<0?-1:1));return d-r}
 // well inside: out through the nearest side, never through the top or bottom
 if(X>Z)G.set(x<0?-1:1,0,0);else G.set(0,0,z<0?-1:1);return max(X,Z)-r}
function deepest(u,h,list,legs,skipHead){let worst=-.002,hit=false;for(const o of list){A.copy(o.p).applyQuaternion(Q).add(P);
  if(!skipHead&&A.y>.4){L.copy(A).sub(Hp).applyQuaternion(Hi);const d=gap(L,h.head)-o.r;if(d<worst){worst=d;O.copy(G).applyQuaternion(Hq);hit=true}}
  if(A.y<.68){L.copy(A).sub(u.body.position);const d=gap(L,h.body)-o.r;if(d<worst){worst=d;O.copy(G);hit=true}}
  if(legs&&A.y<.34){const d=gap(A,LEGS)-o.r;if(d<worst){worst=d;O.copy(G);hit=true}}}return hit?-worst:0}
// arm i, with a hand at the end, pointing from its shoulder
const ARM=[{p:v(),r:.045},{p:v(),r:.05},{p:v(),r:.05}];
function arm(u,h,i,keep){const a=u.arms[i];ARM[0].p.set(0,-.1,0);ARM[1].p.set(0,-.16,0);ARM[2].p.set(0,-.19-u.E,0);for(let n=0;n<2;n++){P.copy(a.position);Q.copy(a.quaternion);const d=deepest(u,h,ARM,false,false);if(!d)return;
  // the chest is only ever cleared to the front or the side
  if(abs(O.y)>.7)return;a.position.addScaledVector(O,min(d,.12));if(keep){keep.position.sub(D.copy(O).applyQuaternion(I.copy(a.quaternion).invert()).multiplyScalar(min(d,.12)))}}}
function hold(u,tool){const w=tool||u.weapon,rig=u.rig;if(!u.arms||u.critter||u.slide)return;if(!w||w.parent===u.body||!w.parent){return}
 const own=w.parent===u.arms[1],a=u.arms[1];if(!own&&w.parent!==rig)return;const h=shape(u),list=points(w);Hq.copy(u.head.quaternion);Hi.copy(Hq).invert();Hp.copy(u.head.position);
 P.copy(w.position);Q.copy(w.quaternion);if(own){Q.premultiply(a.quaternion);P.multiply(a.scale).applyQuaternion(a.quaternion).add(a.position)}
 W.set(0,0,0);for(let n=0;n<8;n++){const d=deepest(u,h,list,true);if(!d)break;P.addScaledVector(O,d);W.addScaledVector(O,d)}
 const far=W.length();if(far>.001){const most=GRIP.mine(u)?u.kind==="crossbow"?.07:.12:.3;if(far>most)W.multiplyScalar(most/far); // a weapon held close may brush your clothes: better than an arm that comes off the shoulder
  
  if(own){// the hand goes along, and the arm still points from its shoulder
   const I2=I.copy(a.quaternion);D.set(0,-.19-u.E,0).applyQuaternion(I2).add(a.position).add(W);U.copy(w.position).multiply(a.scale).applyQuaternion(a.quaternion).add(a.position).add(W);const q=Q.clone();L.set(.27,.53,0);G.copy(D).sub(L).normalize();const was=A.set(0,-1,0).applyQuaternion(a.quaternion);Hq.setFromUnitVectors(was,G.lerp(was,.35).normalize());a.quaternion.premultiply(Hq);a.position.copy(D).sub(A.set(0,-.19-u.E,0).applyQuaternion(a.quaternion));
   I.copy(a.quaternion).invert();w.position.copy(U).sub(a.position).applyQuaternion(I).divide(a.scale);w.quaternion.copy(q).premultiply(I)}
  else{w.position.add(W);a.position.add(W)}}
 Hq.copy(u.head.quaternion);Hi.copy(Hq).invert();arm(u,h,0);if(own)arm(u,h,1,w)}
return{hold,points,shape}})();
