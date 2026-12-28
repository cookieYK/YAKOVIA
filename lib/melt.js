// A hero's body in a handful of pieces. Every plate, stitch and buckle is modelled on its own, and then each limb is melted into one shape that remembers
// what every part of it is made of: cloth, steel, gold, cut stone or light. One hero used to be drawn in up to 300 goes; now it takes about twenty
"use strict";
window.MELT=(()=>{const T=THREE,{min,max,abs}=Math;
// ---------- what things are made of ----------
// mt holds, for every point: how metallic, how rough, which finish (0 cloth and skin, 1 steel, 2 gold and bronze, 3 cut stone) and how much light it gives off
const GRAIN=`float hh(vec3 p){p=fract(p*vec3(.1031,.1130,.1370));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}`;
// light slides over a finish as you turn: r is where the eye is sent off the surface, in the world
const SHINE=`vec3 finish(vec3 r,vec3 n,vec3 p,float fr,vec3 c,float k){
  float a=max(0.,dot(r,vec3(-.46,.62,.635))),b=max(0.,dot(r,vec3(.72,.35,-.6))),soft=pow(a,7.),tight=pow(a,42.);
  if(k<1.5){float g=.95+.1*hh(vec3(floor(p.x*60.),floor(p.y*5.),floor(p.z*60.)));float y=r.y,sky=smoothstep(-.12,.5,y)*.34+exp(-pow((y-.16)/.13,2.))*.34;
   return (c*.55+vec3(.40,.45,.55)*.45)*(sky*g+soft*.55*g)+vec3(.86,.93,1.)*(tight*.8+pow(b,16.)*.22)+vec3(.45,.6,.9)*fr*.22;}
  if(k<2.5)return c*(soft*.75+smoothstep(.05,.7,r.y)*.22)+vec3(1.,.9,.62)*(tight*.85+pow(b,14.)*.2);
  // cut stone: whole faces flash at once, colour deepens with depth and splits at the edges
  vec3 q=refract(-r,n,.72);float in_=.5+.5*sin(dot(q,vec3(9.,13.,7.))+p.y*16.);return c*(.02+.24*in_*in_)+vec3(.86,.97,1.)*(pow(a,22.)*.55+pow(b,26.)*.35)+mix(vec3(.8,.4,1.),vec3(.25,.85,1.),clamp(n.y*.6+.5,0.,1.))*fr*.3;}`;
const patch=(s,bend)=>{s.uniforms.rimC=LOOK.rimC;s.uniforms.rimK=LOOK.rimK;
 s.vertexShader="attribute vec4 mt;varying vec4 vM;varying vec3 vL;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n vM=mt;vL=position;");if(bend)bend(s);
 s.fragmentShader="varying vec4 vM;varying vec3 vL;uniform vec3 rimC;uniform float rimK;\n"+GRAIN+"\n"+SHINE+"\n"+s.fragmentShader
  .replace("#include <envmap_physical_pars_fragment>",T.ShaderChunk.envmap_physical_pars_fragment.replace(/envMapIntensity/g,"(envMapIntensity*envK())")).replace("#include <envmap_common_pars_fragment>","#include <envmap_common_pars_fragment>\nfloat envK(){float k=floor(vM.z*8.+.5);return k<.5?0.:k<1.5?.42:k<2.5?1.:.75;}")
  .replace("#include <roughnessmap_fragment>","float roughnessFactor=vM.y;").replace("#include <metalnessmap_fragment>","float metalnessFactor=vM.x;")
  .replace("#include <emissivemap_fragment>",`{vec3 V=normalize(vViewPosition);float up=dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz),fr=pow(1.-clamp(dot(V,normal),0.,1.),2.2),k=floor(vM.z*8.+.5);totalEmissiveRadiance+=rimC*rimK*(fr*(.35+.65*clamp(up+.5,0.,1.))+.13*clamp(up,0.,1.))+diffuseColor.rgb*vM.w;
   if(k>.5){vec3 wr=inverseTransformDirection(reflect(-V,normal),viewMatrix),wn=inverseTransformDirection(normal,viewMatrix);totalEmissiveRadiance+=finish(wr,wn,vL,fr,diffuseColor.rgb,k)*(.35+.65*lit_());}}`)
  .replace("void main() {","uniform float dayK;float lit_(){return dayK;}\nvoid main() {").replace("gl_FragColor = vec4( outgoingLight, diffuseColor.a );","if(vM.w>.9)outgoingLight=vColor.rgb;\n gl_FragColor = vec4( outgoingLight, diffuseColor.a );");s.uniforms.dayK=dayK};
// how much light there is to catch: less at night
const dayK={value:1};
const make=(bend,key)=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMap:env(),envMapIntensity:1});m.onBeforeCompile=s=>patch(s,bend);m.customProgramCacheKey=()=>"hide"+(key||"");m.hide=true;return m};
let plain=null;const material=()=>plain||(plain=make());
const finishOf=M=>{const c=M.color.getHex();return M.emissiveIntensity===.1&&M.roughness===.14?3:BRONZE.has(c)||c===0xffc857||c===0xb58c5c||c===0x5e4018?2:METAL.has(c)&&M.metalness>.2?1:0};
const classOf=M=>!M||Array.isArray(M)||M.map||M.transparent||M.keep?null:M===ink?"ink":M.soul?M:M.hide?null:M.isMeshStandardMaterial||M.isMeshBasicMaterial&&M.blending===T.NormalBlending||M.isMeshLambertMaterial?"plain":null;
// ---------- melting ----------
const V3=new T.Vector3(),M4=new T.Matrix4(),N3=new T.Matrix3();
// a hidden piece takes its outline with it
function gather(j,keep){j.updateWorldMatrix(true,true);const by=new Map(),off=[];const walk=o=>{if(keep.has(o)||!o.visible)return;for(const c of[...o.children])walk(c);if(!o.isMesh||!o.visible)return;const k=classOf(o.material);if(!k)return;if(!by.has(k))by.set(k,[]);by.get(k).push(o);off.push(o)};for(const c of[...j.children])walk(c);return{by,off}}
// one shape out of many, as seen from j
function melt(list,inv,k){let n=0,q=0;for(const o of list){const g=o.geometry,c=g.attributes.position.count;n+=c;q+=g.index?g.index.count:c}
 const P=new Float32Array(n*3),N=new Float32Array(n*3),C=k==="plain"?new Uint8Array(n*4):null,D=C?new Uint8Array(n*4):null,I=n>65535?new Uint32Array(q):new Uint16Array(q),S=C||k==="ink"?null:{lp:new Float32Array(n*3),ln:new Float32Array(n*3),sBC:new Float32Array(n*3),sBH:new Float32Array(n*3),lu:new Float32Array(n*3)};let a=0,b=0;
 for(const o of list){const g=o.geometry,p=g.attributes.position,r=g.attributes.normal,x=g.index,m=M4.multiplyMatrices(inv,o.matrixWorld),turn=m.determinant()<0,vc=o.material.vertexColors&&g.attributes.color;N3.getNormalMatrix(m);const at=b;if(x)for(let i=0;i<x.count;i++)I[b++]=x.getX(i)+a;else for(let i=0;i<p.count;i++)I[b++]=i+a;if(turn)for(let i=at;i<b;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}
  let col,mt;if(C){const M=o.material,f=M.isMeshStandardMaterial?finishOf(M):0;col=M.color;mt=[M.isMeshStandardMaterial?M.metalness:0,M.isMeshStandardMaterial?M.roughness:1,f/8,M.isMeshBasicMaterial?1:f===3?.1:0].map(v=>Math.round(v*255))}
  const up=S&&V3.set(0,1,0).applyMatrix3(N3).normalize().toArray();
  for(let i=0;i<p.count;i++,a++){V3.fromBufferAttribute(p,i);if(S)V3.toArray(S.lp,a*3);V3.applyMatrix4(m).toArray(P,a*3);V3.fromBufferAttribute(r,i);if(S)V3.toArray(S.ln,a*3);V3.applyMatrix3(N3).normalize().toArray(N,a*3);
   if(C){const c=a*4;C[c]=min(255,col.r*(vc?vc.getX(i):1)*255+.5);C[c+1]=min(255,col.g*(vc?vc.getY(i):1)*255+.5);C[c+2]=min(255,col.b*(vc?vc.getZ(i):1)*255+.5);C[c+3]=255;D.set(mt,c)}
   else if(S){for(let e=0;e<3;e++){S.sBC[a*3+e]=g.attributes.sBC.array[e];S.sBH[a*3+e]=g.attributes.sBH.array[e];S.lu[a*3+e]=up[e]}}}}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("normal",new T.BufferAttribute(N,3));if(C){const c=new T.BufferAttribute(C,4,true);g.setAttribute("color",c);g.setAttribute("mt",new T.BufferAttribute(D,4,true))}if(S)for(const e in S)g.setAttribute(e,new T.BufferAttribute(S[e],3));g.setIndex(new T.BufferAttribute(I,1));return g}
function limb(j,keep,own){const{by,off}=gather(j,keep),inv=new T.Matrix4().copy(j.matrixWorld).invert(),made=[];
 for(const[k,l]of by){const g=melt(l,inv,k),m=new T.Mesh(g,k==="ink"?ink:k==="plain"?material():SOUL.whole(k));own.push(g);if(k!=="ink")m.castShadow=m.receiveShadow=true;made.push(m)}
 // what is left hanging on a piece that has gone moves up to whatever that piece hung on
 for(const o of off){const left=o.children.filter(c=>!off.includes(c));if(left.length){o.updateMatrix();for(const c of left){c.applyMatrix4(o.matrix);o.parent.add(c)}}}for(const o of off)if(o.parent)o.parent.remove(o);for(const m of made)j.add(m)}
// ---------- a whole hero ----------
function hero(g){const u=g.userData,own=[],keep=new Set([...u.eyes,...u.brows,u.mouth,...u.flaps,u.tail,u.weapon,u.grip,u.wisp,u.shade,...(u.mitts||[]),...(u.skirt||[]),...(u.drapes||[]).map(d=>d.j)].filter(Boolean));g.traverse(o=>{if(o.userData.mop)keep.add(o)});
 for(const j of[...u.legs,...u.arms,u.head,u.body,...(u.skirt||[])]){const k=new Set(keep);k.delete(j);limb(j,k,own)}
 for(const h of u.mitts||[]){const b=h.userData.blades;limb(h,new Set([b]),own);if(b)limb(b,new Set(),own)}
 const w=u.weapon;if(w){const q=w.userData,on=[...(q.live||[]),...(q.keep||[]),...(q.drift||[]).map(d=>d.m),...(u.motes||[])];limb(w,new Set(on),own);for(const j of q.live||[])limb(j,new Set(),own)}held(g,own)}
// shapes made for one hero go when that hero has gone
let list=[],t=0;const held=(g,own)=>list.push({g,own,gone:0}),scene_=o=>{while(o.parent)o=o.parent;return o.isScene};
const lum=c=>.3*c.r+.59*c.g+.11*c.b;
function tick(dt){const d=min(1.05,max(.45,Math.pow((hemi.intensity*lum(hemi.color)+moon.intensity*lum(moon.color))/1.25,1.4)));dayK.value+=(d-dayK.value)*min(1,dt*3);if((t+=dt)<4)return;t=0;for(const e of list)if(scene_(e.g))e.gone=0;else if(++e.gone>2){for(const o of e.own)o.dispose();e.over=true}list=list.filter(e=>!e.over)}
return{hero,melt,gather,make,material,held,tick,dayK,patch,_:()=>list}})();
