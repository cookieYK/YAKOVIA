// One look for everything. Heroes, creatures and things to pick up have soft edges and a fine dark line round them; here the world gets the same:
// walls, houses, trees and rocks. A box keeps its twenty four points, they only move in a little from the corners, so a soft box costs no more to work out than a sharp one
"use strict";
window.TOY=(()=>{const T=THREE,C=T.ShaderChunk,{min,max,abs,sign}=Math,R=.055,PART=.22,f=v=>v.toFixed(4);
// ---------- soft boxes ----------
let ring=null;
// which points to join: the six sides, then a strip along each of the twelve edges and a small side on each of the eight corners
function joined(g){const p=g.attributes.position,n=g.attributes.normal,I=[...g.index.array],at=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(sign),nr=i=>[n.getX(i),n.getY(i),n.getZ(i)],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],by=new Map();
 for(let i=0;i<24;i++){const k=at(i).join();by.has(k)?by.get(k).push(i):by.set(k,[i])}
 // where a point stands once it has moved in, to tell which way round a side goes
 const soft=i=>{const a=at(i),m=nr(i);return a.map((v,k)=>v*(1-.2*(1-abs(m[k]))))},face=(a,b,c)=>{const[A,B,D]=[a,b,c].map(soft),u=B.map((v,k)=>v-A[k]),w=D.map((v,k)=>v-A[k]),q=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],o=[0,1,2].map(k=>nr(a)[k]+nr(b)[k]+nr(c)[k]);dot(q,o)>0?I.push(a,b,c):I.push(a,c,b)};
 for(const l of by.values())face(...l);const all=[...by.values()],on=(l,ax)=>l.find(i=>abs(nr(i)[ax])>.5);
 for(let a=0;a<all.length;a++)for(let b=a+1;b<all.length;b++){const d=at(all[a][0]).map((v,k)=>v!==at(all[b][0])[k]?k:-1).filter(k=>k>=0);if(d.length!==1)continue;const[x,y]=[0,1,2].filter(k=>k!==d[0]),p0=on(all[a],x),p1=on(all[a],y),q0=on(all[b],x),q1=on(all[b],y);face(p0,p1,q0);face(p1,q1,q0)}
 return I}
// the shared box of one by one by one, whose edges are softened while it is drawn, as it may be stretched into anything
function unit(){const g=new T.BoxGeometry(1,1,1);g.setIndex(ring||(ring=joined(g)));g.clearGroups();return g}
// a box of its own size, softened here and now
function soften(g,of){const q=g.parameters,p=g.attributes.position,n=g.attributes.normal;if(p.count!==24)return g;const[rx,ry,rz]=[q.width,q.height,q.depth].map(v=>min(R,PART*v)*(of?1.12:1));g.setIndex(ring||(ring=joined(g)));g.clearGroups();
 for(let i=0;i<24;i++)p.setXYZ(i,p.getX(i)-sign(p.getX(i))*(1-abs(n.getX(i)))*rx,p.getY(i)-sign(p.getY(i))*(1-abs(n.getY(i)))*ry,p.getZ(i)-sign(p.getZ(i))*(1-abs(n.getZ(i)))*rz);return g}
const box=(w,h,d,of)=>soften(new T.BoxGeometry(w,h,d),of);
// ---------- in the shader ----------
// the line is as thick on the screen near by as it is further off, and thins out to nothing in the distance
// toyR: 1 soft boxes, 0 plain ones (the lightest setting). toyF: how far off the lines end
const toyR={value:1},toyF={value:60},WIDE="uniform float toyF;float toyW(float d){return clamp(d*.00125,.008,.034)*(1.-smoothstep(toyF*.65,toyF,d));}";
C.uv_pars_vertex+=`
#if defined( TOY_INK ) && defined( TOY_V )
${WIDE}
#endif
#ifdef TOY_V
uniform float toyR;
#endif
#ifdef TOY_OUT
attribute vec3 outn;
#endif
`;
C.begin_vertex+=`
#ifdef TOY_V
 #ifdef USE_INSTANCING
 vec3 toyS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  #ifdef TOY
  transformed-=toyR*sign(position)*(1.-abs(normal))*min(vec3(${f(R)}),${f(PART)}*toyS)/toyS;
  #endif
  #ifdef TOY_INK
  if(max(toyS.x,max(toyS.y,toyS.z))<.26)transformed*=0.; // pebbles and crumbs go without
  else transformed+=mix(sign(position),normal,toyR)*toyW(-(modelViewMatrix*instanceMatrix*vec4(position,1.)).z)/toyS;
  #endif
 #elif defined( TOY_INK )
  #ifdef TOY_OUT
  transformed+=outn*toyW(-(modelViewMatrix*vec4(position,1.)).z);
  #else
  transformed+=normal*toyW(-(modelViewMatrix*vec4(position,1.)).z);
  #endif
 #endif
#endif
`;
const fed=m=>{const was=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{was.call(m,s,r);s.uniforms.toyR=toyR;s.uniforms.toyF=toyF};m.customProgramCacheKey=()=>key+"toy";return m};
const soft=m=>{m.defines={...(m.defines||{}),TOY:1,TOY_V:1};return fed(m)};
// ---------- less of it for small chips ----------
const LIMIT=[60,44,28,23],ref=g=>window.WeakRef?new WeakRef(g):{deref:()=>g};let boxes=[],lines=[],level=0,beat=0;const far_=new T.Vector3();
const cut=g=>g.setDrawRange(0,toyR.value?Infinity:36);
function batch(g){boxes.push(ref(g));if(boxes.length%400===0)boxes=boxes.filter(r=>r.deref());cut(g);return g}
function setLevel(l){level=l;toyF.value=LIMIT[l];toyR.value=l>1?0:1;boxes=boxes.filter(r=>{const g=r.deref();if(g)cut(g);return g});beat=0}
// a line too far off to be seen isn't drawn at all
function tick(c){if(beat-->0)return;beat=9;const e=c.matrixWorld.elements,far=toyF.value+2;lines=lines.filter(r=>{const m=r.deref();if(!m)return false;if(!m.parent)return true;const s=m.geometry.boundingSphere;if(!s)return true;far_.copy(s.center).applyMatrix4(m.matrixWorld);m.visible=Math.hypot(far_.x-e[12],far_.y-e[13],far_.z-e[14])-s.radius<far;return true})}
// ---------- the line ----------
const INK=0x1d1626,pens=new Map();
// kind: "box" for shared boxes, "own" for shapes that carry their normals, "out" for shapes with a way out of their own in outn
function pen(kind,more){const k=kind+(more?more.name:"");if(!pens.has(k)){const m=seeThrough(new T.MeshBasicMaterial({color:INK,side:T.BackSide}));m.defines={TOY_INK:1,TOY_V:1,...(kind==="box"?{TOY:1}:kind==="out"?{TOY_OUT:1}:{})};if(more)more(m);fed(m);m.toyInk=true;pens.set(k,m)}return pens.get(k)}
// the same boxes once more, a hair bigger and seen from the inside
function lineOf(o){const m=new T.InstancedMesh(o.geometry,pen("box"),o.count);m.instanceMatrix=o.instanceMatrix;m.userData.toyInk=true;lines.push(ref(m));return m}
const outline=(g,kind="own",more)=>{const m=new T.Mesh(g,pen(kind,more));m.userData.toyInk=true;lines.push(ref(m));return m};
// for a shape with hard sides: the way out at each point, the same for all points in one place, so the line never tears open
function ways(p,n){const by=new Map(),c=p.length/3,o=new Float32Array(p.length);for(let i=0;i<c;i++){const k=Math.round(p[i*3]*500)+","+Math.round(p[i*3+1]*500)+","+Math.round(p[i*3+2]*500);let s=by.get(k);if(!s)by.set(k,s=[0,0,0,[],[]]);s[3].push(i);const x=n[i*3],y=n[i*3+1],z=n[i*3+2];if(!s[4].some(q=>q[0]*x+q[1]*y+q[2]*z>.99)){s[4].push([x,y,z]);s[0]+=x;s[1]+=y;s[2]+=z}}
 for(const s of by.values()){const l=Math.hypot(s[0],s[1],s[2])||1;for(const i of s[3])for(let k=0;k<3;k++)o[i*3+k]=s[k]/l}return o}
// ---------- painted ground ----------
// Floors are painted as plainly as everything else is built: whole patches of one colour with a clear edge, and no grain
// a stone with its corners taken off
function round(g,pts,r){const n=pts.length;g.beginPath();for(let i=0;i<n;i++){const p=pts[i],a=pts[(i+n-1)%n],b=pts[(i+1)%n],la=Math.hypot(a[0]-p[0],a[1]-p[1])||1,lb=Math.hypot(b[0]-p[0],b[1]-p[1])||1,k=min(r,la/2.2),q=min(r,lb/2.2),x=p[0]+(a[0]-p[0])/la*k,y=p[1]+(a[1]-p[1])/la*k;i?g.lineTo(x,y):g.moveTo(x,y);g.quadraticCurveTo(p[0],p[1],p[0]+(b[0]-p[0])/lb*q,p[1]+(b[1]-p[1])/lb*q)}g.closePath()}
// light along the top edge, shade along the bottom one, and a chip or two
function worn(g,R,x,y,w,h,path){g.save();path();g.clip();g.lineWidth=12;g.strokeStyle="rgba(0,0,0,.16)";g.translate(-2,-5);path();g.stroke();g.restore();
 for(let i=0,n=R()*3|0;i<n;i++){const a=x+(.15+R()*.7)*w,b=y+(.2+R()*.6)*h,s=5+R()*9;g.fillStyle=R()<.5?"rgba(255,255,255,.07)":"rgba(0,0,0,.12)";g.beginPath();g.ellipse(a,b,s*1.5,s*.7,R()*3,0,7);g.fill()}}
// drawn again past every edge it runs over, so the picture joins up with itself
const wrap=(S,x,y,r,f)=>{for(const a of[-S,0,S])for(const b of[-S,0,S])if(x+a>-r&&x+a<S+r&&y+b>-r&&y+b<S+r)f(x+a,y+b)};
// a cushion of moss: one dark edge round the whole of it, one colour, and a lighter top
function patch(g,R,S,x,y,r,[h,s,l]){const c=[[0,0,.6]],t=R()*6.28;for(let i=0;i<3;i++){const a=t+i*2.1+R()*.9,d=.42+R()*.4;c.push([Math.cos(a)*d*1.35,Math.sin(a)*d*.8,.5-d*.28+R()*.12])}c.push([Math.cos(t+1)*1.35,Math.sin(t+1)*.85,.12+R()*.06]);
 const lay=(grow,dx,dy,k,fill)=>{g.fillStyle=fill;wrap(S,x,y,r*1.6,(X,Y)=>{g.beginPath();for(const[u,v,q]of c){const e=max(0,q*r*k+grow);g.moveTo(X+u*r+dx+e*1.15,Y+v*r+dy);g.ellipse(X+u*r+dx,Y+v*r+dy,e*1.15,e*.82,0,0,7)}g.fill()})};
 lay(4,0,2,1,`hsl(${h},${s}%,${l*.42}%)`);lay(0,0,0,1,`hsl(${h},${s}%,${l}%)`);lay(0,-r*.06,-r*.12,.62,`hsl(${h-6},${s+4}%,${l*1.24}%)`)}
// grass, or bare earth: broad calm patches and a few tufts
function turf(g,R,S,[h,s,l],grass){for(let i=0;i<46;i++){const x=R()*S,y=R()*S,r=50+R()*90,up=i%2,c=[];for(let k=0;k<6;k++)c.push([(R()-.5)*r*1.5,(R()-.5)*r,r*(.35+R()*.35)]);g.fillStyle=`hsla(${h+(up?-7:7)},${s+3}%,${l+(up?2.6:-2.4)}%,.55)`;wrap(S,x,y,r*2,(X,Y)=>{g.beginPath();for(const[u,v,q]of c){g.moveTo(X+u+q,Y+v);g.ellipse(X+u,Y+v,q,q*.8,0,0,7)}g.fill()})}
 g.lineCap="round";for(let i=0;i<(grass?150:50);i++){const x=R()*S,y=R()*S,k=.8+R()*.6;if(grass){const up=R()<.55;g.strokeStyle=`hsl(${h+(up?-10:8)},${s+6}%,${l+(up?8:-6)}%)`;g.lineWidth=4.5*k;wrap(S,x,y,30,(X,Y)=>{for(const[a,b]of[[-7,-10],[0,-15],[7,-10]]){g.beginPath();g.moveTo(X+a*.4,Y);g.quadraticCurveTo(X+a*.5,Y+b*.5*k,X+a*k,Y+b*k);g.stroke()}})}
  else{const e=5+R()*9;wrap(S,x,y,20,(X,Y)=>{g.fillStyle=`hsl(${h},${s*.6}%,${l*.6}%)`;g.beginPath();g.ellipse(X,Y+2,e*1.4,e,0,0,7);g.fill();g.fillStyle=`hsl(${h},${s*.7}%,${l+9}%)`;g.beginPath();g.ellipse(X,Y-1,e*1.15,e*.75,0,0,7);g.fill()})}}}
return{batch,setLevel,tick,round,worn,patch,turf,unit,box,soften,soft,pen,lineOf,outline,ways,INK}})();
