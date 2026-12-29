// Cloth and hair that hang and swing: capes, ponytails and long hair. Each is one shape hung on a short chain of points that has weight, drags in the air and never goes into your back.
// The chain is worked out here, six points for each; bending the cloth along it is left to the graphics chip
"use strict";
window.DRAPE=(()=>{const T=THREE,{min,max,abs,sin,cos,hypot,PI,ceil,floor,exp,sqrt}=Math,N=6,time={value:0};
const cl=(a,b,x)=>min(b,max(a,x));
// ---------- bending ----------
const BEND=`uniform vec3 dp[6];uniform vec4 dw;uniform float dT;
 void hang(in vec3 p,out vec3 c,out vec3 s,out vec3 t,out vec3 z,out float k){k=clamp(-p.y/dw.x,0.,1.);float e=k*5.;int i=int(min(floor(e),4.));float f=e-float(i);
  vec3 b=dp[i],d=dp[i+1],a=i>0?dp[i-1]:b*2.-d,g=i<4?dp[i+2]:d*2.-b;vec3 m=(d-a)*.5,n=(g-b)*.5;float f2=f*f,f3=f2*f;
  c=(2.*f3-3.*f2+1.)*b+(f3-2.*f2+f)*m+(3.*f2-2.*f3)*d+(f3-f2)*n;t=normalize((6.*f2-6.*f)*b+(3.*f2-4.*f+1.)*m+(6.*f-6.*f2)*d+(3.*f2-2.*f)*n);
  if(p.y>0.)c=b+vec3(0.,p.y,0.);else if(p.y<-dw.x)c+=t*(-p.y-dw.x);s=normalize(vec3(1.,0.,0.)-t*t.x);z=cross(s,-t);}
 // folds run down the cloth, and a ripple travels along it when it flies
 float fold(vec2 q,float k){return dw.y*k*sin(q.x*21.+1.2)+dw.z*k*k*sin(q.x*7.+k*7.-dT*9.)+dw.w*q.x*q.x*(.4+k);}\n`;
const LAG=`uniform vec3 lag;\n`;
const cloth=s=>{s.vertexShader=s.vertexShader.replace("void main() {",BEND+"void main() {\n vec3 hc,hs,ht,hz;float hk;hang(position,hc,hs,ht,hz,hk);")
  .replace("#include <beginnormal_vertex>","float hx=(fold(position.xy+vec2(.01,0.),hk)-fold(position.xy-vec2(.01,0.),hk))/.02;vec3 hn=normalize(vec3(normal.x-hx*normal.z,normal.y,normal.z+hx*normal.x));vec3 objectNormal=normalize(hs*hn.x-ht*hn.y+hz*hn.z);")
  .replace("#include <begin_vertex>","vec3 transformed=hc+hs*position.x+hz*(position.z+fold(position.xy,hk));")};
const mop=s=>{s.vertexShader=s.vertexShader.replace("void main() {",LAG+"void main() {").replace("#include <begin_vertex>","vec3 transformed=position;{float k=smoothstep(.34,.66,position.y);transformed+=lag*k*(.6+.4*sin(position.x*30.+position.z*24.));}")};
// the same material again, bent, with numbers of its own
function bent(m,U,how,key){const w=m.clone(),old=m.customProgramCacheKey?m.customProgramCacheKey():"";w.color&&w.color.copy(m.color);const was=m.onBeforeCompile;w.onBeforeCompile=(s,r)=>{if(was)was(s,r);Object.assign(s.uniforms,U);how(s)};w.customProgramCacheKey=()=>old+key;w.bent=true;w.keep=true;return w}
const depth=(U,how,key)=>{const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);how(s)};m.customProgramCacheKey=()=>"deep"+key;return m};
// ---------- cutting cloth so it can bend ----------
// every triangle is cut along the same lines, so what lies on top of the cloth bends exactly as the cloth does
function slice(g,ys,xs){const p=g.attributes.position,names=Object.keys(g.attributes),A=names.map(n=>g.attributes[n]),W=A.map(a=>a.itemSize),L=W.reduce((a,b)=>a+b,0),at=i=>{const o=new Float32Array(L);let k=0;A.forEach((a,q)=>{for(let e=0;e<W[q];e++)o[k++]=a.array[i*W[q]+e]});return o},ip=names.indexOf("position"),off=W.slice(0,ip).reduce((a,b)=>a+b,0);
 let tris=[];const x=g.index;for(let i=0;i<(x?x.count:p.count);i+=3)tris.push([0,1,2].map(e=>at(x?x.getX(i+e):i+e)));
 const cut=(ax,step)=>{const out=[],mid=(a,b,v)=>{const t=(v-a[off+ax])/(b[off+ax]-a[off+ax]),o=new Float32Array(L);for(let i=0;i<L;i++)o[i]=a[i]+(b[i]-a[i])*t;o[off+ax]=v;return o};
  while(tris.length){const t=tris.pop(),v=t.map(q=>q[off+ax]),lo=min(...v),hi=max(...v),c=ceil(lo/step+1e-4)*step;if(c>=hi-1e-4){out.push(t);continue}const A_=[],B_=[];for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],da=a[off+ax]-c,db=b[off+ax]-c;if(da<=0)A_.push(a);if(da>=0)B_.push(a);if(da*db<0){const m=mid(a,b,c);A_.push(m);B_.push(m)}}for(const P of[A_,B_])for(let i=1;i<P.length-1;i++)tris.push([P[0],P[i],P[i+1]])}tris=out};
 cut(1,ys);if(xs)cut(0,xs);// points that ended up the same are kept once
 const seen=new Map(),pts=[],ix=[];for(const t of tris){const q=t.map(v=>{let s="";for(let i=0;i<L;i++)s+=Math.round(v[i]*(A.length&&i>=off&&i<off+3?4000:60))+",";let n=seen.get(s);if(n===undefined){seen.set(s,n=pts.length);pts.push(v)}return n});if(q[0]!==q[1]&&q[1]!==q[2]&&q[0]!==q[2])ix.push(...q)}
 const n=pts.length,o=new T.BufferGeometry();let k=0;names.forEach((nm,q)=>{const a=A[q],arr=new a.array.constructor(n*W[q]);let w=0;for(const v of pts)for(let e=0;e<W[q];e++)arr[w++]=v[k+e];o.setAttribute(nm,new T.BufferAttribute(arr,W[q],a.normalized));k+=W[q]});o.setIndex(n>65535?new T.Uint32BufferAttribute(ix,1):new T.Uint16BufferAttribute(ix,1));return o}
// ---------- hanging something up ----------
// over: a braid that lies on top of a cape goes up with it. j: where it hangs. len: how long. out: how far it stands off the body, at the top and at the bottom. air: how much it catches
const uni=()=>({dp:{value:Array.from({length:N},()=>new T.Vector3())},dw:{value:new T.Vector4(.5,0,0,0)},dT:time});
function hang(flaps,j,meshes,o){const U=uni(),n=[];for(let i=0;i<N;i++){n.push({p:new T.Vector3(),q:new T.Vector3()});U.dp.value[i].set(0,-o.len*i/(N-1),-(o.top+o.low*i/(N-1)))}U.dw.value.set(o.len,o.fold||0,0,o.cup||0);let dm=null;
 for(const m of meshes){m.material=bent(m.material,U,cloth,"hang");m.frustumCulled=false;if(m.castShadow){m.customDepthMaterial=dm||(dm=depth(U,cloth,"hang"));}}const d={j,U,n,o,t:0,on:false,mats:[...meshes.map(m=>m.material),dm].filter(Boolean)};flaps.push(d);return d}
// a whole cape: its two lengths are melted into one and cut into strips
const sewn=new Map();
function cape(j,key,o,flaps){let g=sewn.get(key);if(!g){j.updateWorldMatrix(true,true);const{by}=MELT.gather(j,new Set()),inv=new T.Matrix4().copy(j.matrixWorld).invert();g=[...by].filter(([k])=>k==="ink"||k==="plain").map(([k,l])=>[k,slice(MELT.melt(l,inv,k),.075,.14)]);sewn.set(key,g)}
 for(const c of[...j.children])j.remove(c);const ms=g.map(([k,q])=>{const m=new T.Mesh(q,k==="ink"?ink:MELT.material());if(k!=="ink")m.castShadow=m.receiveShadow=true;j.add(m);return m});return hang(flaps,j,ms,o)}
// ---------- the chain ----------
const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),B2=new T.Vector3(),I=new T.Matrix4(),Wn=new T.Vector3();
const UPS=new Float32Array(N),breeze=()=>{const t=time.value;return Wn.set(sin(t*.7)+.5*sin(t*1.9+1),0,cos(t*.53)+.5*sin(t*1.3)).multiplyScalar(playing?.12:.5)};
function pull(d,dt,u,cape){const{j,n,o,U}=d,w=j.matrixWorld,e=w.elements,k=hypot(e[4],e[5],e[6]),seg=o.len*k/(N-1);A.setFromMatrixPosition(w);
 if(!d.on||n[0].p.distanceToSquared(A)>1.6||dt>.2){d.on=true;for(let i=0;i<N;i++){n[i].p.set(0,-o.len*i/(N-1),-(o.top+o.low*i/(N-1))).applyMatrix4(w);n[i].q.copy(n[i].p)}}
 const steps=dt>.022?2:1,h=min(dt,.05)/steps,drag=1-exp(-h*o.air),wind=breeze();B.copy(n[0].p);I.copy(w).invert();
 for(let s=1;s<=steps;s++){n[0].p.lerpVectors(B,A,s/steps);for(let i=1;i<N;i++){const a=n[i];C.copy(a.p);const vx=(a.p.x-a.q.x),vy=(a.p.y-a.q.y),vz=(a.p.z-a.q.z);a.p.x+=vx+(wind.x*h*.6-vx)*drag;a.p.y+=vy-vy*drag-o.g*h*h;a.p.z+=vz+(wind.z*h*.6-vz)*drag;a.q.copy(C)}
  for(let r=0;r<4;r++)for(let i=1;i<N;i++){const a=n[i-1].p,b=n[i].p;C.copy(b).sub(a);const l=C.length()||1,f=(l-seg)/l;if(i===1)b.addScaledVector(C,-f);else{a.addScaledVector(C,f*.5);b.addScaledVector(C,-f*.5)}}
  // as the body sees it: each strip may only bend so far from the one above, never into the back, and only a little to the side. This is what keeps cloth from crumpling
  const L=o.len/(N-1),rest=o.low/o.len,most=u.hold!==undefined?.1+u.hold*1.15:o.most;let X=0,Y=0,Z=-o.top,ox=null,os=0;
  const ups=d.ups||(d.ups=new Float32Array(N));
  for(let i=1;i<N;i++){const a=n[i];let low=o.over_?max(rest,o.over_[i]):rest;if(cape){const q=(i*L-.18)/(cape.o.len/(N-1));if(q>0)low=max(rest,(cape.ups||UPS)[min(N-1,ceil(q))]+.065)}C.copy(a.p).applyMatrix4(I);const x0=C.x,y0=C.y,z0=C.z;C.x-=X;C.y-=Y;C.z-=Z;const l=C.length()||1;let so=Math.asin(cl(-1,1,C.x/l)),up=Math.atan2(-C.z,-C.y);if(up<-1.6)up+=2*PI;
   const bx=ox===null?.75:.3,bs=ox===null?.3:.2;up=max(low,cl(ox===null?rest:max(rest,ox-bx),ox===null?most:min(most+.12,ox+bx),up));so=cl(max(-.42,os-bs),min(.42,os+bs),so);ox=up;os=so;ups[i]=up;
   X+=sin(so)*L;Y-=cos(up)*cos(so)*L;Z-=sin(up)*cos(so)*L;if(abs(X-x0)+abs(Y-y0)+abs(Z-z0)<1e-5)continue;B2.copy(a.p).sub(a.q);a.p.set(X,Y,Z).applyMatrix4(w);a.q.copy(a.p).addScaledVector(B2,-.72)}}
 let fly=0;for(let i=0;i<N;i++){U.dp.value[i].copy(n[i].p).applyMatrix4(I);if(i===N-1)fly=-U.dp.value[i].z/o.len}d.fly=fly;const go=cl(0,1,(fly-.12)*2.2);U.dw.value.z+=((o.wave||0)*go-U.dw.value.z)*min(1,dt*6);U.dw.value.y=(o.fold||0)*(1-.55*go)}
// ---------- hair that is part of the head: it only leans ----------
function mopOf(u){const U={lag:{value:new T.Vector3()}},l=[];u.head.traverse(o=>{if(o.userData.mop&&o.isMesh)l.push(o)});for(const m of l)m.material=bent(m.material,U,mop,"mop");return l.length?{U,p:null,v:new T.Vector3(),x:new T.Vector3(),mats:l.map(m=>m.material)}:null}
function lean(u,g,dt){const m=u.mop,w=u.head.matrixWorld;A.setFromMatrixPosition(w);if(!m.p||m.p.distanceToSquared(A)>1){m.p=A.clone();m.s=new T.Vector3();return}B.copy(A).sub(m.p).divideScalar(max(dt,.004));m.p.copy(A);C.copy(m.s).sub(B);m.s.copy(B);
 // it is thrown the way you were going, and springs back
 m.v.addScaledVector(C,.34);m.v.addScaledVector(m.x,-dt*260);m.v.multiplyScalar(exp(-dt*9));m.x.addScaledVector(m.v,dt);const l=m.x.length();if(l>.05)m.x.multiplyScalar(.05/l);C.copy(m.x);C.y*=.6;C.addScaledVector(B,-.0035);C.y=cl(-.02,.03,C.y);U_(m,w)}
const Q=new T.Quaternion();function U_(m,w){Q.setFromRotationMatrix(w).invert();m.U.lag.value.copy(C).applyQuaternion(Q)}
// ---------- every frame ----------
const eyes=()=>{const c=typeof activeCam==="function"&&cam?activeCam():null;return c?c.position:null};
function step(u,g,dt){const w=u.weapon,slung=w&&w.parent===u.body&&!u.sw;
 if(!u.drapes.length&&!u.mop&&!slung)return;const c=eyes(),far=c&&g.parent&&g.parent===world&&hypot(c.x-g.position.x,c.z-g.position.z)>26;if(far){for(const d of u.drapes)d.on=false;if(u.mop)u.mop.p=null;return}
 u.body.updateWorldMatrix(true,false);
 // what is slung on your back lifts a little as you run and knocks when you land
 if(slung&&u.whole){const p=g.position;A.set(p.x,g.position.y+u.rig.position.y,p.z);const s=u.sl||(u.sl={x:0,v:0,p:A.clone(),y:0});const v=min(8,hypot(A.x-s.p.x,A.z-s.p.z)/max(dt,.004)),vy=cl(-6,6,(A.y-s.p.y)/max(dt,.004));s.p.copy(A);const goal=cl(-.02,.36,v*.032-min(0,vy)*.05+(v>1?sin((u.p||0)*2)*.03:0));s.v+=((goal-s.x)*150-s.v*13)*min(dt,.03);s.x=cl(-.03,.42,s.x+s.v*min(dt,.03));u.hold=s.x;
  STANCE.sling(u,s.x)}else{u.hold=undefined;u.sl=null}
 let cape=null;for(const d of u.drapes)if(d.o.held)cape=d;for(const d of u.drapes){const j=d.j;
  // long hair down the back stays mostly behind you when you only turn your head, so it doesn't end up in a shoulder
  if(d.o.over){const p=d.at||(d.at=j.position.clone()),y=-.4*cl(-1.2,1.2,u.head.rotation.y);if(j.rotation.y!==y){j.rotation.y=y;const s=sin(y),c=Math.cos(y);j.position.set(p.x*c+p.z*s,p.y,p.z*c-p.x*s)}}
  j.updateWorldMatrix(true,false);pull(d,dt,d.o.held?u:{},d.o.over?cape:null)}if(u.mop){u.head.updateWorldMatrix(true,false);lean(u,g,dt)}}
// hung and left alone: how it looks in a picture
function still(d){if(d.o.over_){const L=d.o.len/(N-1);let y=0,z=-d.o.top;for(let i=0;i<N;i++){if(i){y-=cos(d.o.over_[i])*L;z-=sin(d.o.over_[i])*L}d.U.dp.value[i].set(0,y,z)}return}const n=N-1;for(let i=0;i<N;i++)d.U.dp.value[i].set(0,-d.o.len*i/n,-(d.o.top+d.o.low*i/n))}
const tick=dt=>{time.value+=dt};
return{hang,cape,step,still,slice,mopOf,tick,time,bent}})();
