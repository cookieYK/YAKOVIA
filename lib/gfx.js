// Graphics: how much work goes into a picture. High is the game as it was made, dot for dot. The steps below it take away what costs small chips the most and is seen the least.
// Auto stays on High, except on Android: there a small graphics chip starts lower, and a device that can't keep up steps down by itself
"use strict";
window.GFX=(()=>{const LIST=["Auto","High","Balanced","Fast","Fastest"],DROID=/Android/.test(navigator.userAgent),{min,max}=Math;
//        dots drawn    how far    shadow: reach, dots, one picture in   people: outline and shade within, seen within   map
const DOTS=[1,.86,.75,.62],FAR=[1,.92,.8,.7],SHADE_=[null,[24,2048,1],[20,1024,2],[17,1024,3]],FINE=[14,11,7,5],SEEN=[99,40,28,22],MAP=[.045,.06,.1,.14];
let pick="Auto",level=0,slow=0,rest=12,due=1,full=2,on=false;
try{const v=localStorage.getItem("dggfx");if(LIST.includes(v))pick=v}catch(e){}
function chip(){try{const g=ren.getContext(),x=g.getExtension("WEBGL_debug_renderer_info");return x?String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)):""}catch(e){return""}}
// 2: the chips of small handhelds and cheap phones. 1: the step above
const guess=s=>/Mali-(4|T\d|G31|G51|G52)|Adreno[^\d]*([2-5]\d\d|60\d|61\d)(?!\d)|PowerVR|VideoCore|Vivante/i.test(s)?2:/Mali-(G57|G68)|Adreno[^\d]*(62\d|64[0-3])(?!\d)/i.test(s)?1:0;
// what Auto found out holds for three days, then it looks again
const start=()=>{if(!DROID)return 0;let l=guess(chip());try{const[a,t]=(localStorage.getItem("dggfxat")||"").split(",").map(Number);if(a>=0&&a<4&&Date.now()-t<2592e5)l=max(l,a)}catch(e){}return l};
function put(l){level=l;TOY.setLevel(l);veil=0;ren.setPixelRatio(full*DOTS[l]);SHADE.level(SHADE_[l])}
function begin(){full=ren.getPixelRatio();on=true;put(pick==="Auto"?start():LIST.indexOf(pick)-1)}
function set(v){pick=v;slow=0;rest=8;try{localStorage.setItem("dggfx",v)}catch(e){}if(on)put(v==="Auto"?start():LIST.indexOf(v)-1)}
const app=(f,d)=>{try{const A=window.YakoviaApp;return A&&A[f]?A[f]():d}catch(e){return d}};
// once a second: is the game itself too slow for this device? A screen held at 30 or a battery saver isn't something fewer dots can help
let then=0;
function tick(){const now=performance.now(),dt=Math.min(1,(now-then)/1000);then=now;if(!on||pick!=="Auto"||!DROID||level>2)return;if(document.hidden||titled||menu()||!$("bag").hidden){slow=0;rest=max(rest,3);return}if((rest-=dt)>0||(due-=dt)>0)return;due=1;
 const hz=+app("screenHz",60)||60;if(hz<50||app("saving",false)){slow=0;return}const goal=min(60,hz,PACE.cap||60);slow=PACE.rate&&PACE.rate<goal*.86?slow+1:0;
 if(slow>=7){slow=0;rest=8;put(level+1);try{localStorage.setItem("dggfxat",level+","+Date.now())}catch(e){}}}
const v_=new THREE.Vector3();
// ---------- people further off ----------
// Each is a dozen pieces that move by themselves. Folded up they are one piece that still moves the same: every point remembers which piece it came from.
const T=THREE;let cloth=null;const C=new T.Color(),plain=o=>{const m=o.material;return o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(m)&&!m.map&&!m.transparent&&m.side!==T.BackSide&&o.geometry.attributes.normal&&(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshBasicMaterial)};
function wrap(g){const l=[],line=[];g.traverse(o=>{if(o.layers.mask!==1)return;if(o.isMesh&&o.material===ink)line.push(o);else if(plain(o))l.push(o)});if(l.length<3||l.length>250)return null;
 let n=0,q=0;for(const o of l){const a=o.geometry;n+=a.attributes.position.count;q+=a.index?a.index.count:a.attributes.position.count}
 const P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),B=new Uint16Array(n*4),W=new Float32Array(n*4),I=new Uint16Array(q);let a=0,b=0;
 l.forEach((o,k)=>{const e=o.geometry,p=e.attributes.position,r=e.attributes.normal,c=o.material.vertexColors&&e.attributes.color,x=e.index,at=a;for(let i=0;i<p.count;i++,a++){P[a*3]=p.getX(i);P[a*3+1]=p.getY(i);P[a*3+2]=p.getZ(i);N[a*3]=r.getX(i);N[a*3+1]=r.getY(i);N[a*3+2]=r.getZ(i);C.copy(o.material.color);K[a*3]=C.r*(c?c.getX(i):1);K[a*3+1]=C.g*(c?c.getY(i):1);K[a*3+2]=C.b*(c?c.getZ(i):1);B[a*4]=k;W[a*4]=1}
  const w=x?x.count:p.count;for(let i=0;i<w;i++)I[b++]=at+(x?x.getX(i):i)});
 const e=new T.BufferGeometry();e.setAttribute("position",new T.BufferAttribute(P,3));e.setAttribute("normal",new T.BufferAttribute(N,3));e.setAttribute("color",new T.BufferAttribute(K,3));e.setAttribute("skinIndex",new T.BufferAttribute(B,4));e.setAttribute("skinWeight",new T.BufferAttribute(W,4));e.setIndex(new T.BufferAttribute(I,1));e.boundingSphere=new T.Sphere(new T.Vector3(0,.8,0),2);
 cloth=cloth||LOOK.rim(new T.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.68,metalness:0}));const m=new T.SkinnedMesh(e,cloth);m.receiveShadow=m.castShadow=true;const k=new T.Skeleton(l,l.map(()=>new T.Matrix4())),was=k.update;
 // a tool that is put away or an umbrella that is shut shrinks to nothing
 k.update=function(){was.call(this);for(let i=0;i<l.length;i++)for(let o=l[i];o&&o!==g;o=o.parent)if(!o.visible){this.boneMatrices.fill(0,i*16,i*16+16);break}};
 m.bind(k,new T.Matrix4());g.add(m);return{l:l.concat(line),m}}
// the pieces themselves are only left out of the picture, not hidden: hidden things don't move
const folds=new Map();let folk=[],seek=0,look=0;
function undo(g){const q=folds.get(g);folds.delete(g);if(!q)return;for(const o of q.l)o.layers.mask=1;if(q.m.parent)q.m.parent.remove(q.m);q.m.geometry.dispose();q.m.skeleton.dispose()}
function people(dt){const go=level&&lobby&&lobby.lands&&!titled&&P;if(!go){if(folds.size)for(const g of[...folds.keys()])undo(g);folk.length=0;seek=0;return}
 if((seek-=dt)<0){seek=1.5;folk.length=0;for(const k in lobby.lands){const l=lobby.lands[k].g;if(l&&l.visible)l.traverse(o=>{if(o.userData.legs&&o.userData.head&&o!==P.m)folk.push(o)})}for(const g of[...folds.keys()])if(!folk.includes(g))undo(g)}
 if((look-=dt)>0)return;look=.2;for(const g of folk){g.getWorldPosition(v_);const far=Math.hypot(v_.x-P.m.position.x,v_.z-P.m.position.z),f=FINE[level],is=folds.has(g);if(is?far<f-.6:far>f){if(is)undo(g);else{const q=wrap(g);if(q){for(const o of q.l)o.layers.mask=0;folds.set(g,q)}}}}}
// ---------- what the haze hides ----------
let off=[],veil=0;const d_=new T.Vector3();
function hide(dt){people(dt);if((veil-=dt)>0)return;veil=.25;const go=level&&haze&&lobby&&lobby.lands&&!titled&&!fallen&&!PHOTO.on;for(const o of off)o.layers.mask=1;off.length=0;if(!go)return;
 const c=view==="close"?pcam:cam,lim=scene.fog.far+5;c.getWorldDirection(d_);for(const k in lobby.lands){const g=lobby.lands[k].g;if(!g||!g.visible)continue;(function walk(o,n){for(const q of o.children){if(!q.visible||q.userData.fixed)continue;const e=q.geometry;if(e&&q.isMesh&&q.frustumCulled&&q.layers.mask===1&&!q.isSkinnedMesh&&!q.material.transparent&&!q.material.floor){if(!e.boundingSphere)e.computeBoundingSphere();const s=e.boundingSphere;v_.copy(s.center).applyMatrix4(q.matrixWorld).sub(c.position);if(v_.dot(d_)-s.radius*q.matrixWorld.getMaxScaleOnAxis()>lim){q.layers.mask=0;off.push(q)}}if(n<2)walk(q,n+1)}})(g,0)}}
return {LIST,begin,hide,set,tick,guess,get pick(){return pick},get level(){return level},get far(){return FAR[level]},get fine(){return FINE[level]},get seen(){return SEEN[level]},get map(){return MAP[level]}}})();
