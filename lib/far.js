// The whole island is always there. Close by it is the real thing, square by square; further off every tree, rock and building has a plain stand-in in the same spot.
// Where the two meet they cross over dot by dot, by how far each dot is from you, so nothing pops up, flies in or goes missing
"use strict";
window.FAR=(()=>{const T=THREE,{min,max,abs,hypot,floor,round,sign}=Math,SIDE=6,LO=-4,N=LAY.SQS+8,CH=Math.ceil(N/SIDE),BAND=5;
const at={value:new T.Vector2()},R={value:20},E={value:0};let dry=false,rec=null,item=null;
// ---------- crossing over ----------
// which: what is left out, near things beyond the line or stand-ins within it
const cross=(m,near)=>{const was=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{was.call(m,s,r);s.uniforms.farAt=at;s.uniforms.farR=R;s.uniforms.farE=E;
  s.vertexShader="uniform vec2 farAt;varying vec2 vFar;\n"+s.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
{vec4 f=vec4(transformed,1.);
#ifdef USE_INSTANCING
f=instanceMatrix*f;
#endif
vFar=(modelMatrix*f).xz-farAt;}`);
  s.fragmentShader="uniform float farR,farE;varying vec2 vFar;\n"+s.fragmentShader.replace("void main() {",`void main() {
{float d=length(vFar),h=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
if((d-farR)/${BAND.toFixed(1)}+1.${near?">h":"<=h||(d-farE)/14.+1.>h"})discard;}`)};m.customProgramCacheKey=()=>key+(near?"near":"far");return m};
const twins=new Map();
function twin(m){if(m.isShaderMaterial||m.transparent)return m;let t=twins.get(m);if(!t){t=m.clone();if(m.defines)t.defines={...m.defines};t.onBeforeCompile=m.onBeforeCompile;const k=m.customProgramCacheKey;t.customProgramCacheKey=()=>k.call(m);t.toyInk=m.toyInk;t.floor=m.floor;cross(t,true);t.near=true;twins.set(m,t)}return t}
const wear=g=>{g.traverse(o=>{if(o.isMesh&&!o.material.near)o.material=twin(o.material)});return g};
let coat=null;const cloth=()=>{if(!coat){coat=new T.MeshLambertMaterial({vertexColors:true});coat.onBeforeCompile=s=>YULE.whiten(s);cross(coat,false)}return coat};
// ---------- plain shapes ----------
// a shape with its corners gathered onto a coarse grid: what is small falls away, what is left keeps its colours and its outline against the sky
function plain(m){if(m.far!==undefined)return m.far;const{p,n,c,ix}=m,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<p.length;i++){const a=i%3;lo[a]=min(lo[a],p[i]);hi[a]=max(hi[a],p[i])}
 const w=max(hi[0]-lo[0],hi[2]-lo[2]),h=hi[1]-lo[1],g=max(.2,min(.7,max(w,h*.62)*(GFX.level>1?.25:.2))),cell=new Map(),of=[],out={w,h,thin:!!m.thin,p:[],n:[],c:[],ix:[]};
 for(let i=0;i<p.length/3;i++){const k=round(p[i*3]/g)+","+round(p[i*3+1]/g)+","+round(p[i*3+2]/g);let q=cell.get(k);if(!q)cell.set(k,q=[0,0,0,0]);q[0]+=p[i*3];q[1]+=p[i*3+1];q[2]+=p[i*3+2];q[3]++;of.push(q)}
 const seen=new Set(),pts=new Map();let id=0;for(const q of cell.values()){q[0]/=q[3];q[1]/=q[3];q[2]/=q[3];q[4]=id++}
 for(let i=0;i<ix.length;i+=3){const A=ix[i],B=ix[i+1],C=ix[i+2],a=of[A],b=of[B],d=of[C];if(a===b||b===d||a===d)continue;const k=[a[4],b[4],d[4]].sort((x,y)=>x-y).join();if(seen.has(k))continue;seen.add(k);
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],f=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...f);if(l<1e-4)continue;
  const s=[0,1,2].map(t=>(c[A*3+t]+c[B*3+t]+c[C*3+t])/3),t3=f.map(x=>x/l);
  for(const q of[a,b,d]){const key=q[4]+"|"+t3.map(x=>round(x*2)).join()+"|"+round(s[0]/48)+round(s[1]/48);let at=pts.get(key);if(at===undefined){at=out.p.length/3;pts.set(key,at);out.p.push(q[0],q[1],q[2]);out.n.push(...t3);out.c.push(...s)}out.ix.push(at)}}
 return m.far=out.ix.length?out:null}
const BOX=[[0,1],[0,-1],[1,1],[2,1],[2,-1]];
// ---------- writing it down ----------
// what a square holds, without making any of it. Called by pourInto while dry
function take(make,land){const a=[],b=[],was=heap,g=glowHeap;heap=intoList(a);glowHeap=intoList(b);make();const l=heap.grown||[];heap=was;glowHeap=g;rec.push({x:land[0],z:land[1],a,b,l,item})}
function finds(q){for(const n of q.finds){if(n.kind==="seashell")continue;const up=n.up;item=n.id;n.up=true;take(()=>{rise=landY(n.x,n.z);drawFind(n,q.x,q.z);rise=0},[q.x,q.z]);n.up=up;item=null}}
const FINE=400,chunks=[];let todo=null,job=null,gone=new Map(),beat=0,last=0;
// on the lightest settings the fog hides what is far off, so only what you could come across soon is written down, and what you left behind is let go of
const reach=()=>haze&&GFX.level>1&&scene.fog?scene.fog.far+45:1e9;let rest=false;
const done=()=>todo&&(!todo.length||rest)&&!job;
function drop(k){if(k.m){if(k.m.parent)k.m.parent.remove(k.m);k.m.geometry.dispose()}if(k.items)for(const id of k.items.keys())gone.delete(id);k.m=k.items=null;k.ready=false;todo.push(k)}
function write(k,list,{P,Q,K,I,items}){const ox=(k.i+SIDE/2)*SQ-EDGE,oz=(k.j+SIDE/2)*SQ-EDGE;
 for(const r of list){const X=r.x-ox,Z=r.z-oz,from=I.length;
  for(const[l,lit]of[[r.a,0],[r.b,1]])for(const[m,c]of l){const e=m.elements,S=[0,4,8].map(i=>hypot(e[i],e[i+1],e[i+2])),o=[...S].sort((x,y)=>y-x);if(o[0]<.55||o[1]<.2)continue;const col=[c>>16&255,c>>8&255,c&255],flat=S[1]<.22&&abs(e[5])/S[1]>.9;
   for(const[ax,s]of flat?[BOX[2]]:BOX){const u=(ax+1)%3,v=(ax+2)%3,b=P.length/3;for(const[q,w]of[[-1,-1],[1,-1],[1,1],[-1,1]]){for(let t=0;t<3;t++)P.push(e[12+t]+(e[ax*4+t]*s+e[u*4+t]*q*s+e[v*4+t]*w)/2+(t?t>1?Z:0:X));for(let t=0;t<3;t++)Q.push(e[ax*4+t]/S[ax]*s*127);K.push(...col)}I.push(b,b+1,b+2,b,b+2,b+3)}}
  for(const o of r.l){if(o.rod){const[a,b,r0,r1,c0,c1]=o.rod;if(r0<.07)continue;const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=hypot(...d)||1,f=P.length/3,side=abs(d[1])/L>.8?[1,0,0]:[0,1,0],u=[d[1]*side[2]-d[2]*side[1],d[2]*side[0]-d[0]*side[2],d[0]*side[1]-d[1]*side[0]],ul=hypot(...u)||1,w=[(d[1]*u[2]-d[2]*u[1])/L/ul,(d[2]*u[0]-d[0]*u[2])/L/ul,(d[0]*u[1]-d[1]*u[0])/L/ul];
    for(let i=0;i<3;i++){const t=i*2.094,cs=Math.cos(t),sn=Math.sin(t),q=[0,1,2].map(j=>u[j]/ul*cs+w[j]*sn);for(const[h,g,c]of[[a,r0,c0],[b,r1,c1]]){P.push(h[0]+q[0]*g+X,h[1]+q[1]*g+o.y,h[2]+q[2]*g+Z);Q.push(q[0]*127,q[1]*127,q[2]*127);K.push(c>>16&255,c>>8&255,c&255)}}for(let i=0;i<3;i++){const a=f+i*2,b=f+(i+1)%3*2;I.push(a,b,b+1,a,b+1,a+1)}continue}
   const m=o.m[0]&&plain(o.m[0]);if(!m)continue;const H=m.h*o.k*o.tall,W=m.w*o.k*o.wide;if(H<.7&&W<1.15||m.thin&&W<.8||H<.2)continue;const s=Math.sin(o.turn),c=Math.cos(o.turn),w=o.k*o.wide,h=o.k*o.tall,b=P.length/3;
   for(let i=0;i<m.p.length;i+=3){const x=m.p[i],y=m.p[i+1],z=m.p[i+2],a=m.n[i],g=m.n[i+2];P.push(o.x+(x*c+z*s)*w+o.lean*y*h+X,o.y+y*h,o.z+(z*c-x*s)*w+Z);Q.push((a*c+g*s)*127,m.n[i+1]*127,(g*c-a*s)*127);for(let t=0;t<3;t++)K.push(min(255,m.c[i+t]*o.shade))}
   for(const i of m.ix)I.push(b+i)}
  if(r.item&&I.length>from)items.set(r.item,[from,I.length-from])}}
function bake(k,{P,Q,K,I,items}){const ox=(k.i+SIDE/2)*SQ-EDGE,oz=(k.j+SIDE/2)*SQ-EDGE;k.ready=true;if(!I.length)return;const g=new T.BufferGeometry(),n=P.length/3;{const q=new Int16Array(n*4);for(let i=0;i<n;i++)for(let t=0;t<3;t++)q[i*4+t]=max(-32767,min(32767,round(P[i*3+t]*FINE)));g.setAttribute("position",new T.BufferAttribute(q,4))}const four=(A,l,w)=>{const o=new A(n*4);for(let i=0;i<n;i++){o[i*4]=l[i*3];o[i*4+1]=l[i*3+1];o[i*4+2]=l[i*3+2];o[i*4+3]=w}return new T.BufferAttribute(o,4,true)};g.setAttribute("normal",four(Int8Array,Q,0));g.setAttribute("color",four(Uint8Array,K,255));g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(I):new Uint16Array(I),1));g.computeBoundingSphere();
 const o=k.m=new T.Mesh(g,cloth());o.position.set(ox,0,oz);o.scale.setScalar(1/FINE);o.userData.fixed=true;k.items=items}
// a tree that was cut stays away in the distance too, until it has grown again
function cutDown(){const now=Date.now(),home=id=>{const[i,j]=id.split(",");return chunks[floor((i-LO)/SIDE)*CH+floor((j-LO)/SIDE)]};
 for(const[id,t]of felled)if(t>now&&!gone.has(id)){const k=home(id),r=k&&k.items&&k.items.get(id);if(!r)continue;const x=k.m.geometry.index;gone.set(id,x.array.slice(r[0],r[0]+r[1]));x.array.fill(0,r[0],r[0]+r[1]);x.needsUpdate=true}
 for(const[id,was]of gone)if(!(felled.get(id)>now)){const k=home(id),r=k.items.get(id),x=k.m.geometry.index;x.array.set(was,r[0]);x.needsUpdate=true;gone.delete(id)}}
const away=(k,x,z)=>{const a=k.i*SQ-EDGE,b=k.j*SQ-EDGE,w=SIDE*SQ;return hypot(max(a-x,0,x-a-w),max(b-z,0,z-b-w))};
// x, z: where you are on the island. near: how far off everything close by has been built. ms: how long it may take
function tick(land,x,z,near,full,now){const ms=now?haze?30:1500:2.5;const t0=performance.now(),dt=min(.1,(t0-last)/1000);last=t0;at.value.set(P.m.position.x,P.m.position.z);R.value=near<R.value?near:min(near,R.value+dt*16);
 if(!todo){todo=[];for(let i=0;i<CH;i++)for(let j=0;j<CH;j++){const k={i:LO+i*SIDE,j:LO+j*SIDE,m:null,items:null,ready:false};chunks.push(k);todo.push(k)}}
 while((job||todo.length)&&performance.now()-t0<ms){if(!job){todo.sort((a,b)=>away(b,x,z)-away(a,x,z));const k=todo[todo.length-1];rest=!now&&away(k,x,z)>reach();if(rest)break;todo.pop();job={k,n:0,l:{P:[],Q:[],K:[],I:[],items:new Map()}}}
  const{k,n}=job;if(n<SIDE*SIDE){const i=k.i+n%SIDE,j=k.j+floor(n/SIDE);if(!SHORE.empty(i,j)){dry=true;rec=[];const was=world,l=rec;try{makeSquare(i,j)}finally{dry=false;rec=null;world=was}write(k,l,job.l)}job.n++}else{bake(k,job.l);job=null;beat=0}}
 // on the lightest settings the fog hides all but what is really there, so then the stand-ins only help out while you outrun it
 const lost=GFX.level>1&&R.value>=full-3;let edge=1e4;for(const k of chunks){const d=away(k,x,z);if(!k.ready)edge=min(edge,d);if(!k.m)continue;if(k.m.parent!==land)land.add(k.m);k.m.visible=!haze||!lost&&d<scene.fog.far+4}E.value=edge>=1e4||now?edge:min(edge,E.value+dt*60);
 if(t0>beat){beat=t0+700;cutDown();const far=reach()+70;if(far<1e9)for(const k of chunks)if(k.ready&&away(k,x,z)>far)drop(k)}}
return{get dry(){return dry},take,finds,wear,tick,done,at,_:{chunks,R,E,plain,twins,gone}}})();
