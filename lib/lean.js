// Doing less for the same picture. Nothing in here may change a single dot on the screen: things that haven't moved are not worked out again,
// pieces that never part from each other are drawn in one go, and numbers that rarely change are remembered
"use strict";
window.LEAN=(()=>{const T=THREE,{min,max,abs,floor,round,hypot}=Math,O=T.Object3D.prototype;
// ---------- where everything is ----------
// Three.js works out the place of every single piece again on every frame. Here a piece remembers what it was worked out from, and is left alone until that changes
O.updateMatrix=function(){const p=this.position,q=this.quaternion,s=this.scale,w=this._was||(this._was=new Float64Array(10));w[0]=p.x;w[1]=p.y;w[2]=p.z;w[3]=q._x;w[4]=q._y;w[5]=q._z;w[6]=q._w;w[7]=s.x;w[8]=s.y;w[9]=s.z;this.matrix.compose(p,q,s);this.matrixWorldNeedsUpdate=true};
O.updateMatrixWorld=function(force){
 if(this.matrixAutoUpdate){const p=this.position,q=this.quaternion,s=this.scale,w=this._was;
  if(w===undefined||w[0]!==p.x||w[1]!==p.y||w[2]!==p.z||w[3]!==q._x||w[4]!==q._y||w[5]!==q._z||w[6]!==q._w||w[7]!==s.x||w[8]!==s.y||w[9]!==s.z)this.updateMatrix()}
 const up=this.parent;if(this._on!==up){this._on=up;force=true}
 if(this.matrixWorldNeedsUpdate||force){if(up===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(up.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=false;force=true}
 const c=this.children;for(let i=0,n=c.length;i<n;i++){const o=c[i];if(o.visible||!drawing)o.updateMatrixWorld(force);else if(force)o.matrixWorldNeedsUpdate=true}};
// while drawing, what is hidden (all the rooms you are not in, for one) waits until it is shown again
let drawing=false;const whole=O.updateMatrixWorld;T.Scene.prototype.updateMatrixWorld=function(force){drawing=true;whole.call(this,force);drawing=false};
// ---------- boxes ----------
// Scenery made of boxes: one batch for each stretch of ground, whatever the colours, so what is out of view is left out whole. see: what lets you look through them, if anything; flat: colours that throw no shadow
const V=new T.Vector3(),C=new T.Color(),STEP=20;let unit=null,dull=null,lit=null,lamps=null,own=null;
// lamps and windows burn brighter after dark
const WARM=new Set([0xffc857,0xffd890,0xffd27a,0xffb866,0xffb347,0xffcf7a,0x9dffc0]);let burn=1;const warm=v=>{burn=v;if(lamps)lamps.color.setScalar(v)};
function boxes(to,heap,see,flat){if(!unit){own=[TOY.soft(new T.MeshLambertMaterial({color:0xffffff})),TOY.soft(new T.MeshBasicMaterial({color:0xffffff}))];unit=TOY.unit()}if(see&&!dull){dull=TOY.soft(see(new T.MeshLambertMaterial({color:0xffffff})));lit=TOY.soft(see(new T.MeshBasicMaterial({color:0xffffff})));lamps=TOY.soft(see(new T.MeshBasicMaterial({color:0xffffff})));warm(burn)}const sets=new Map();
 for(const[c,list]of heap){const glow=typeof c==="string",k=glow?see&&WARM.has(+c)?3:2:flat&&flat.includes(c)?1:0;for(const q of list){const e=q.elements,key=k+","+floor(e[12]/STEP)+","+floor(e[14]/STEP);let s=sets.get(key);if(!s)sets.set(key,s={k,l:[]});s.l.push([q,+c])}}
 for(const{k,l}of sets.values()){const g=new T.BufferGeometry();g.index=unit.index;g.attributes=unit.attributes;g.groups=[];TOY.batch(g);const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],m=new T.InstancedMesh(g,see?k===3?lamps:k===2?lit:dull:own[k===2?1:0],l.length);
  l.forEach(([q,c],i)=>{const e=q.elements;m.setMatrixAt(i,q);m.setColorAt(i,C.setHex(c));for(let a=0;a<3;a++){const r=(abs(e[a])+abs(e[4+a])+abs(e[8+a]))/2;lo[a]=min(lo[a],e[12+a]-r);hi[a]=max(hi[a],e[12+a]+r)}});
  g.boundingSphere=new T.Sphere(new T.Vector3((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2),hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2);m.receiveShadow=k<2;m.castShadow=!k;to.add(m);if(!k)to.add(TOY.lineOf(m))}}
// a big sheet cut into squares that share all their points: only the ones in view are worked out
function tiles(g,size,more=0){const p=g.attributes.position,x=g.index,by=new Map(),out=[];for(let i=0;i<x.count;i+=3){const a=x.getX(i),b=x.getX(i+1),c=x.getX(i+2),k=floor((p.getX(a)+p.getX(b)+p.getX(c))/3/size)+","+floor((p.getZ(a)+p.getZ(b)+p.getZ(c))/3/size);if(!by.has(k))by.set(k,[]);by.get(k).push(a,b,c)}
 for(const l of by.values()){const q=new T.BufferGeometry(),lo=new T.Vector3(1e9,1e9,1e9),hi=new T.Vector3(-1e9,-1e9,-1e9);q.attributes=g.attributes;q.setIndex(l);for(const i of l){V.fromBufferAttribute(p,i);lo.min(V);hi.max(V)}q.boundingSphere=new T.Sphere(lo.clone().add(hi).multiplyScalar(.5),lo.distanceTo(hi)/2+more);out.push(q)}return out}
// ---------- many meshes into one ----------
const M4=new T.Matrix4(),N3=new T.Matrix3();
// list: [mesh, matrix]. Keeps points, sides, colours and the way pictures lie on them
function join(list,color){let n=0,q=0;const uv=!color&&list.every(([o])=>o.geometry.attributes.uv),vc=!color&&list.every(([o])=>o.geometry.attributes.color);for(const[o]of list){const g=o.geometry,c=g.attributes.position.count;n+=c;q+=g.index?g.index.count:c}
 const P=new Float32Array(n*3),N=new Float32Array(n*3),U=uv?new Float32Array(n*2):null,K=color||vc?new Float32Array(n*3):null,I=n>65535?new Uint32Array(q):new Uint16Array(q);let a=0,b=0;
 for(const[o,m]of list){const g=o.geometry,p=g.attributes.position,r=g.attributes.normal,x=g.index,c=g.attributes.color,at=b,first=a;N3.getNormalMatrix(m);if(x)for(let i=0;i<x.count;i++)I[b++]=x.getX(i)+a;else for(let i=0;i<p.count;i++)I[b++]=i+a;if(m.determinant()<0)for(let i=at;i<b;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}
  for(let i=0;i<p.count;i++,a++){V.fromBufferAttribute(p,i).applyMatrix4(m).toArray(P,a*3);V.fromBufferAttribute(r,i).applyMatrix3(N3).normalize().toArray(N,a*3);if(color)o.material.color.toArray(K,a*3);else if(vc)V.fromBufferAttribute(c,i).toArray(K,a*3)}if(U)for(let i=0;i<p.count;i++){U[(first+i)*2]=g.attributes.uv.getX(i);U[(first+i)*2+1]=g.attributes.uv.getY(i)}}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("normal",new T.BufferAttribute(N,3));if(U)g.setAttribute("uv",new T.BufferAttribute(U,2));if(K)g.setAttribute("color",new T.BufferAttribute(K,3));g.setIndex(new T.BufferAttribute(I,1));return g}
// what lies in a place for good: every piece made of the same stuff becomes one. moves: what must stay on its own; mats: what else may be joined
function still(root,moves,mats){const by=new Map(),out=new T.Matrix4();const ok=o=>o.isMesh&&!o.isInstancedMesh&&o.visible&&!o.renderOrder&&!moves.has(o)&&(mats.has(o.material)||o.material===ink||o.material.isMeshBasicMaterial&&like(o.material)==="b"),all=o=>ok(o)&&o.children.every(all);root.updateMatrixWorld(true);out.copy(root.matrixWorld).invert();
 for(const o of[...root.children])if(all(o)){root.remove(o);o.traverse(m=>{const plain=!mats.has(m.material),k=(m.material===ink?"ink":plain?"b":m.material.uuid)+m.castShadow+m.receiveShadow+(plain?"":Object.keys(m.geometry.attributes));if(!by.has(k))by.set(k,[]);by.get(k).push(m)})}
 for(const[k,l]of by){const line=l[0].material===ink,plain=!line&&!mats.has(l[0].material),m=new T.Mesh(join(l.map(o=>[o,new T.Matrix4().multiplyMatrices(out,o.matrixWorld)]),plain),plain?made("b"):l[0].material);m.castShadow=l[0].castShadow;m.receiveShadow=l[0].receiveShadow;root.add(m)}}
// ---------- people ----------
// A person is dozens of little pieces. Within each limb, all that is made of the same stuff becomes one, and the colours travel with it
const stuff=new Map(),like=(m,ink)=>{if(m===ink)return"ink";if(Array.isArray(m)||m.map||m.transparent||m.vertexColors||m.side!==T.FrontSide||m.alphaTest||!m.visible||m.wireframe||!m.fog||!m.toneMapped||m.emissiveMap||m.polygonOffset)return null;const p=m.customProgramCacheKey();
 if(m.isMeshStandardMaterial&&p==="rim"&&m.emissive.getHex()===0)return"s"+[m.roughness,m.metalness,m.envMap?m.envMap.uuid+m.envMapIntensity:""];if(m.onBeforeCompile!==T.Material.prototype.onBeforeCompile)return null;return m.isMeshLambertMaterial&&m.emissive.getHex()===0?"l":m.isMeshBasicMaterial&&m.blending===T.NormalBlending?"b":null};
const made=(k,m)=>{let q=stuff.get(k);if(!q){q=k==="l"?new T.MeshLambertMaterial({vertexColors:true}):k==="b"?new T.MeshBasicMaterial({vertexColors:true}):LOOK.rim(new T.MeshStandardMaterial({vertexColors:true,roughness:m.roughness,metalness:m.metalness,envMap:m.envMap,envMapIntensity:m.envMapIntensity}));stuff.set(k,q)}return q};
function limb(j,keep,ink){j.updateWorldMatrix(true,true);const inv=new T.Matrix4().copy(j.matrixWorld).invert(),by=new Map();
 const walk=o=>{if(keep.has(o)||!o.visible)return;for(const c of o.children)walk(c);if(!o.isMesh||o.isInstancedMesh||o.renderOrder||!o.frustumCulled)return;const k=like(o.material,ink);if(!k)return;const key=k+"|"+(o.castShadow?1:0)+(o.receiveShadow?1:0);if(!by.has(key))by.set(key,[]);by.get(key).push(o)};for(const c of j.children)walk(c);
 for(const[key,l]of by){if(l.length<2)continue;const k=key.split("|")[0],m=new T.Mesh(join(l.map(o=>[o,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)]),k!=="ink"),k==="ink"?ink:made(k,l[0].material));m.castShadow=l[0].castShadow;m.receiveShadow=l[0].receiveShadow;
  // what hangs on a piece that goes moves up to whatever that piece hung on
  for(const o of l){o.updateMatrix();for(const c of[...o.children])if(!l.includes(c)){c.applyMatrix4(o.matrix);o.parent.add(c)}}for(const o of l)if(o.parent)o.parent.remove(o);j.add(m)}}
function person(g,ink){const u=g.userData,w=u.weapon,q=w&&w.userData||{},own=[...(q.live||[]),...(q.keep||[]),...(q.drift||[]).map(d=>d.m),...(u.motes||[])],skirt=Array.isArray(u.skirt)?u.skirt:[],drapes=(u.drapes||[]).map(d=>d.j),parts=[...u.legs,...u.arms,u.head,u.body,...skirt],
  keep=new Set([...parts,...u.eyes,...u.brows,u.mouth,...(u.flaps||[]),u.tail,w,u.grip,u.wisp,u.shade,...drapes,...own].filter(Boolean));
 for(const j of parts)limb(j,keep,ink);if(w)limb(w,keep,ink);return g}
// ---------- what is drawn first ----------
// The ground lies under everything, so it goes last: then only the parts of it that can be seen are ever worked out
const order=r=>r.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||(a.material.floor||0)-(b.material.floor||0)||(a.program!==b.program?a.program.id-b.program.id:0)||a.material.id-b.material.id||a.z-b.z||a.id-b.id);
// ---------- the page ----------
// Asking a page how wide something is makes it lay everything out again there and then. The stage only changes when the window does
function stage(st){const real=k=>Object.getOwnPropertyDescriptor(Element.prototype,k).get.bind(st),W=real("clientWidth"),H=real("clientHeight");let w=W(),h=H();const look=()=>{w=W();h=H()};Object.defineProperty(st,"clientWidth",{get:()=>w});Object.defineProperty(st,"clientHeight",{get:()=>h});addEventListener("resize",look);if(window.ResizeObserver)new ResizeObserver(look).observe(st);return look}
// writes to the page only when there is something new to say
function css(e,k,v){const c=e._css||(e._css={});if(c[k]!==v){c[k]=v;e.style[k]=v}}
return{boxes,tiles,warm,join,still,order,person,solid:(g,moves,ink)=>{limb(g,new Set(moves),ink);return g},stage,css}})();
