// Townsfolk: people who live in the towns. They work, walk about, talk to each other, go in at night and out of the rain, and notice you.
// Everyone sees their own: nothing here is sent to anyone else
"use strict";
window.FOLK=(()=>{const{min,max,sin,cos,PI,floor,hypot,atan2,abs,random}=Math,any=l=>l[floor(random()*l.length)],away=(a,b)=>hypot(a.x-b.x,a.z-b.z);
// door: which of the houses they live in (HOUSES in index.html). spots: x, z, which way to face, and what they do there
const WHO={hub:[
  {name:"Odda",role:"sweep",door:1,night:"home",rain:"home",tint:0xb23a48,look:{face:"kind",skin:0xe9b98f,hair:0xd8d4e6,shirt:0x6b7f5a,pants:0x4a3428,shoe:0x2b2433,style:"bun",glow:0xffc857,eye:0x7ab8ff},spots:[[-2.4,-.4,.6],[2.4,4,-.4],[.3,-11.3,0],[-3,-18.6,.9],[2.9,.5,-1]]},
  {name:"Bram",role:"build",door:3,night:"fire",rain:"home",tint:0x4f6bb0,look:{face:"calm",skin:0x8d5a3c,hair:0x1d1620,shirt:0xd9a441,pants:0x3b4a6b,shoe:0x2b2433,style:"short",glow:0xffc857,eye:0xffb347},spots:[[10.5,-22.94,0],[10.5,-22.94,0],[10.5,-22.94,0],[8.7,-8.1,PI,"stand"]]},
  {name:"Fenn",role:"water",door:6,night:"home",rain:"brolly",tint:0x4fae52,look:{face:"freckles",skin:0xc98e66,hair:0xc9582f,shirt:0x4f8a5a,pants:0x6a5344,shoe:0x3a2a22,style:"curly",glow:0x8dff7a,eye:0x8dff7a},spots:[[-23,5.6,-.8],[-18.9,6.1,.4],[-21.2,4.8,PI],[-14.8,-20,PI+.4]]},
  {name:"Tilly",role:"carry",door:0,night:"home",rain:"brolly",tint:0xff7fb0,look:{face:"bright",skin:0xf6d0b1,hair:0x8a4a24,shirt:0x8a5fc0,pants:0x3b3566,shoe:0x6b2443,style:"long",glow:0xff6f91,eye:0x7ab8ff},spots:[[-10,-.2,-2.2],[10,-.2,2.4],[19.8,6.4,2.3],[-19.6,3.6,-1.6],[7,-8.2,2.6]]},
  {name:"Pip",role:"play",small:.74,door:2,night:"home",rain:"home",tint:0xffc857,look:{face:"wild",skin:0xe9b98f,hair:0xe8c15a,shirt:0xd86a4a,pants:0x34406b,shoe:0xf4f1ea,style:"mohawk",glow:0x5ff5e0,eye:0x5ff5e0},spots:[[-3.3,3.6,0],[3.3,3.2,0],[3.3,-15,0],[-3.4,-15,0],[-14.3,3.2,0],[14.3,3,0]]},
  {name:"Holt",role:"guard",door:7,night:"out",rain:"brolly",tint:0x6a4a9a,look:{face:"cool",skin:0x5c3826,hair:0x1d1620,shirt:0x565c78,pants:0x2b2f45,shoe:0x1d1620,style:"cap",cap:0x6a4a9a,glow:0xffc857,eye:0xffb347},spots:[[1.9,-26.4,0],[-1.6,8.3,0],[-17.2,-16.4,.4],[17.2,-16.4,-.4],[2.6,-2.2,0]]},
  {name:"Rusk",role:"smith",door:2,night:"fire",rain:"home",tint:0xc9582f,look:{face:"grumpy",skin:0x8d5a3c,hair:0xc9582f,shirt:0xb9a98a,pants:0x34303f,shoe:0x1d1620,style:"short",glow:0xffb347,eye:0xffb347},spots:WORKS.SPOTS}],
 bone:[
  {name:"Marl",role:"fish",door:1,night:"fire",rain:"brolly",tint:0x4f9a86,look:{face:"sleepy",skin:0xc98e66,hair:0xbfc2d6,shirt:0x3f6a72,pants:0x4a3428,shoe:0x2b2433,style:"hood",glow:0x5ff5e0,eye:0x5ff5e0},spots:[[2.72,3.4,-2.6],[2.72,3.4,-2.6],[2.72,3.4,-2.6],[.7,.9,-1.2]]},
  {name:"Corwin",role:"guard",door:2,night:"out",rain:"brolly",tint:0x3c5a7a,look:{face:"calm",skin:0xe9b98f,hair:0x4a2c1d,shirt:0x59627e,pants:0x2b3038,shoe:0x1d1620,style:"short",glow:0x8ffff0,eye:0x7ab8ff},spots:[[-13.6,.4,1.2],[8.9,-1.2,0],[11,-7.7,.2],[13.4,4.4,-.5]]},
  {name:"Sable",role:"carry",door:0,night:"home",rain:"brolly",tint:0xa06be0,look:{face:"cheeky",skin:0x5c3826,hair:0x1d1620,shirt:0xb5863b,pants:0x4a3a5c,shoe:0x3a2a22,style:"bun",glow:0xffc857,eye:0xffb347},spots:[[-7.7,-4.9,-2.4],[3.1,-6.6,2.6],[6.6,6.4,.6],[-11.1,-3,2.6]]},
  {name:"Nell",role:"play",small:.74,door:0,night:"home",rain:"home",tint:0xff8a4a,look:{face:"happy",skin:0x8d5a3c,hair:0x1d1620,shirt:0x4fae8a,pants:0x4a3a5c,shoe:0xf4f1ea,style:"curly",glow:0xffc857,eye:0x8dff7a},spots:[[9,-1.2,0],[-10.4,1,0],[10.2,3.6,0],[-7.4,-4,0],[-2,7.4,0]]},
  {name:"Dov",role:"sweep",door:2,night:"home",rain:"home",tint:0xc9a24a,look:{face:"curious",skin:0xf6d0b1,hair:0xc9582f,shirt:0x7a4a5c,pants:0x3a3f52,shoe:0x2b2433,style:"mohawk",glow:0xff6f91,eye:0xb78bff},spots:[[8.4,1.2,.5],[8.1,-4.2,-.6],[10.6,2.2,.3],[6.3,-5.6,.2]]}]};
// ---------- bodies ----------
// a person is dozens of little boxes. Fused into one shape for each limb they cost a phone next to nothing
let cloth=null;const skinOf=()=>cloth||(cloth=LOOK.rim(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7})));
function fuse(j,keep){j.updateWorldMatrix(true,true);const inv=new THREE.Matrix4().copy(j.matrixWorld).invert(),sets=[[],[]],off=[];
 const walk=o=>{if(keep.has(o))return;for(const c of[...o.children])walk(c);if(!o.isMesh)return;const M=o.material;if(M===ink)sets[1].push(o);else if(M.isMeshStandardMaterial&&!M.map&&!M.vertexColors&&!M.transparent)sets[0].push(o);else return;off.push(o)};for(const c of[...j.children])walk(c);
 const made=sets.map((l,k)=>{if(!l.length)return null;let n=0,q=0;for(const o of l){n+=o.geometry.attributes.position.count;q+=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count}const P=new Float32Array(n*3),N=new Float32Array(n*3),C=k?null:new Float32Array(n*3),I=new Uint16Array(q),v=new THREE.Vector3(),m=new THREE.Matrix4(),nm=new THREE.Matrix3();let a=0,b=0;
  for(const o of l){const g=o.geometry,p=g.attributes.position,r=g.attributes.normal,x=g.index;m.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(m);if(x)for(let i=0;i<x.count;i++)I[b++]=x.getX(i)+a;else for(let i=0;i<p.count;i++)I[b++]=i+a;
   for(let i=0;i<p.count;i++,a++){v.fromBufferAttribute(p,i).applyMatrix4(m).toArray(P,a*3);v.fromBufferAttribute(r,i).applyMatrix3(nm).normalize().toArray(N,a*3);if(C)o.material.color.toArray(C,a*3)}}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("normal",new THREE.BufferAttribute(N,3));if(C)g.setAttribute("color",new THREE.BufferAttribute(C,3));g.setIndex(new THREE.BufferAttribute(I,1));const M=new THREE.Mesh(g,k?ink:skinOf());if(!k)M.castShadow=M.receiveShadow=true;return M});
 for(const o of off){const left=o.children.filter(c=>!off.includes(c));if(left.length){o.updateMatrix();for(const c of left){c.applyMatrix4(o.matrix);o.parent.add(c)}}}for(const o of off)if(o.parent)o.parent.remove(o);for(const M of made)if(M)j.add(M)}
const TOOL={
 sweep(t){part(t,.05,1,.05,0,.34,.02,0x8a5a33);part(t,.26,.06,.1,0,-.13,.02,0xb23a48);part(t,.3,.14,.11,0,-.21,.02,0xd8b25a)},
 build(t){t.rotation.x=1.1;part(t,.05,.4,.05,0,.1,0,0x8a5a33);part(t,.12,.12,.24,0,.32,.02,0x59627e)},
 water(t){part(t,.2,.2,.24,0,-.12,.06,0x4f9ab8);part(t,.05,.05,.24,0,-.06,.24,0x4f9ab8).rotation.x=-.5;part(t,.1,.08,.04,0,.01,.36,0x8fd0e0).rotation.x=-.5;part(t,.05,.05,.22,0,.02,.04,0x3a7a98)},
 carry(t){part(t,.42,.2,.3,0,0,0,0xa9764a);part(t,.46,.05,.34,0,.1,0,0xd6a870);[[0xff5d4d,-.11,.05],[0xffc857,.08,-.04],[0x7fc06a,.02,.08],[0xff8a4a,-.05,-.08],[0xf1e6d0,.14,.07]].forEach(([c,x,z])=>part(t,.12,.11,.12,x,.15,z,c))},
 smith(t){t.rotation.x=1.1;WORKS.hammer(t)},
 guard(t){part(t,.14,.04,.14,0,-.1,.04,0x3a3f52);part(t,.17,.04,.17,0,-.34,.04,0x3a3f52);t.add(cube(.12,.2,.12,0,-.22,.04,0xffd27a,1))},
 fish(t){t.add(makeTool("fish",0))}};
function brolly(c){const g=new THREE.Group(),d=new THREE.Color(c).multiplyScalar(.75).getHex();part(g,.04,1,.04,.24,.92,.22,0x6b4632);part(g,1.12,.06,1.12,.08,1.36,.06,c);part(g,.84,.09,.84,.08,1.43,.06,d);part(g,.46,.08,.46,.08,1.5,.06,c);for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])part(g,.1,.12,.1,.08+x*.5,1.3,.06+z*.5,d);fuse(g,new Set());g.visible=false;return g}
function body(w){const m=makeHuman({...w.look,weapon:"none",...(YULE.live&&w.look.style!=="hood"&&w.role!=="guard"?{ahat:"santa"}:{})}),u=m.userData;
 if(w.role==="build")part(u.body,.3,.32,.02,0,.33,.15,0x6b4632);if(w.role==="water"||w.role==="carry")part(u.body,.32,.26,.02,0,.3,.15,0xf1e6d0);if(w.role==="smith"){part(u.body,.32,.34,.02,0,.33,.15,0x5a3828);part(u.body,.06,.2,.02,-.1,.56,.15,0x5a3828);part(u.body,.06,.2,.02,.1,.56,.15,0x5a3828)}if(w.role==="guard"){part(u.body,.46,.12,.31,0,.46,0,0x8d99b3);part(u.body,.12,.14,.02,0,.38,.155,w.tint)}
 u.wisp.visible=false;const still=new Set([...u.eyes,...u.brows,u.mouth,...u.flaps,u.tail]);for(const j of[...u.legs,...u.arms,u.head,u.body])fuse(j,still);
 const t=new THREE.Group();if(TOOL[w.role]){if(w.role==="carry"){t.position.set(0,.36,.34);u.rig.add(t)}else{t.position.set(.01,-.2-u.E,.05);u.arms[1].add(t)}TOOL[w.role](t);if(w.role!=="guard"&&w.role!=="fish")fuse(t,new Set())}
 const b=brolly(w.tint),bar=w.role==="smith"?WORKS.bar(u):null,plank=w.role==="build"?WORKS.plank(u):null;u.rig.add(b);
 let pool=null;if(w.role==="guard"){pool=new THREE.Mesh(new THREE.CircleGeometry(1.7,28),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:"varying vec2 q;void main(){q=position.xy/1.7;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform float k;varying vec2 q;void main(){float d=max(0.,1.-length(q));gl_FragColor=vec4(vec3(1.,.72,.36)*d*d*k,1.);}"}));pool.rotation.x=-PI/2;pool.position.y=.03;m.add(pool)}
 if(w.small)m.scale.setScalar(w.small);const fine=[],cast=[];m.traverse(o=>{if(o.isMesh){if(o.material===ink)fine.push(o);else if(o.castShadow)cast.push(o)}});return{m,fine,cast,plain:false,tool:t,brolly:b,pool,bar,plank}}
// a bench for the builder, with planks to hammer
function props(k,g,solids){if(k!=="hub")return;WORKS.smithy(g,solids);const b=new THREE.Group();b.position.set(10.5,0,-22.4);part(b,1.3,.08,.44,0,.5,0,0xb5763b);part(b,1.05,.06,.16,.08,.57,.04,0xd6a870);for(const s of[-1,1]){part(b,.08,.48,.08,s*.52,.24,-.14,0x6b4632);part(b,.08,.48,.08,s*.52,.24,.14,0x6b4632)}part(b,.9,.09,.2,.1,.05,0,0xc08a55);part(b,.7,.09,.18,.05,.14,.02,0xd6a870);part(b,.16,.14,.14,-.5,.61,-.06,0x59627e);fuse(b,new Set());g.add(b);solids.push([9.85,11.15,-22.62,-22.18,.6])}
// ---------- finding the way ----------
const N=.5;
function grid(k,l){const[x0,x1,z0,z1]=l.bounds,X=max(x0,-30),Z=max(z0,-38),w=floor((min(x1,30)-X)/N)+1,h=floor((min(z1,20)-Z)/N)+1,c=new Float32Array(w*h),near=(x,z,{a,b,w})=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return hypot(x-a[0]-dx*t,z-a[1]-dz*t)<w/2};
 const s=l.solids.filter(([,,,,t=9])=>t>.15);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=X+i*N,z=Z+j*N,r=.24;let v=2.2;if(k==="hub"){if(WALKS.some(p=>near(x,z,p))||Object.values(PLAZAS).some(([a,b,r])=>hypot(x-a,z-b)<r))v=1}else if(TREAD.some(p=>near(x,z,p)))v=1;
  if(k==="bone"&&mereAt(x,z)>.04||s.some(q=>hits(q,x,z,r)))v=0;c[j*w+i]=v}return{X,Z,w,h,c}}
function route(G,a,b){const{X,Z,w,h,c}=G,cell=(x,z)=>{let i=max(0,min(w-1,Math.round((x-X)/N))),j=max(0,min(h-1,Math.round((z-Z)/N)));if(c[j*w+i])return j*w+i;let best=-1,bd=99;for(let q=-4;q<=4;q++)for(let r=-4;r<=4;r++){const I=i+q,J=j+r;if(I<0||J<0||I>=w||J>=h||!c[J*w+I])continue;const d=hypot(q,r);if(d<bd){bd=d;best=J*w+I}}return best},A=cell(a.x,a.z),B=cell(b.x,b.z);if(A<0||B<0)return null;
 const g=new Float32Array(w*h).fill(1e9),from=new Int32Array(w*h).fill(-1),heap=[[0,A]],bx=B%w,bz=floor(B/w),push=e=>{let i=heap.push(e)-1;while(i){const p=i-1>>1;if(heap[p][0]<=e[0])break;heap[i]=heap[p];i=p}heap[i]=e},pop=()=>{const r=heap[0],e=heap.pop();if(heap.length){let i=0;for(;;){let q=i*2+1;if(q>=heap.length)break;if(q+1<heap.length&&heap[q+1][0]<heap[q][0])q++;if(heap[q][0]>=e[0])break;heap[i]=heap[q];i=q}heap[i]=e}return r};g[A]=0;
 while(heap.length){const[,n]=pop();if(n===B)break;const i=n%w,j=floor(n/w);for(let q=-1;q<2;q++)for(let r=-1;r<2;r++){if(!q&&!r)continue;const I=i+q,J=j+r;if(I<0||J<0||I>=w||J>=h)continue;const m=J*w+I;if(!c[m]||q&&r&&(!c[j*w+I]||!c[J*w+i]))continue;const d=g[n]+(q&&r?1.414:1)*c[m];if(d<g[m]-1e-4){g[m]=d;from[m]=n;push([d+hypot(I-bx,J-bz),m])}}}
 if(from[B]<0&&A!==B)return null;const out=[];for(let n=B;n!==A&&n>=0;n=from[n])out.push([X+n%w*N,Z+floor(n/w)*N]);out.reverse();
 // round the corners: skip a point when the next one can be walked to straight
 const free=(p,q)=>{const d=hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(d/.2);let k0=0;for(let i=0;i<=n;i++){const x=p[0]+(q[0]-p[0])*i/n,z=p[1]+(q[1]-p[1])*i/n,v=c[Math.round((z-Z)/N)*w+Math.round((x-X)/N)];if(!v)return 0;k0=max(k0,v)}return k0};
 const way=[];let p=[a.x,a.z],i=0;while(i<out.length){let j=i;const here=c[cell(...p)]||1;while(j+1<out.length&&j-i<14){const v=free(p,out[j+1]);if(!v||v>max(here,1)&&hypot(out[j+1][0]-p[0],out[j+1][1]-p[1])>1.5)break;j++}way.push(out[j]);p=out[j];i=j+1}return way}
// ---------- what they do ----------
const PACE={sweep:1.15,build:1.3,water:1.25,carry:1.45,play:2.7,guard:1.2,fish:1.2,smith:1.2},towns={};
function fill(k,l,g){const list=WHO[k];if(!list)return;props(k,g,l.solids);const T={k,l,g,grid:null,list:list.map((q,i)=>{const w={...q,door:doorOf(k,q.door),spots:YULE.spots(k,q.spots)},b=body(w),s=any(w.spots);b.m.position.set(s[0],0,s[1]);b.m.rotation.y=s[2];g.add(b.m);return{...w,...b,i,job:{do:"work",t:2+random()*8,at:s},path:null,seen:9,met:random()*3,talk:4+random()*10,said:[],size:1}})};towns[k]=T;settleIn(T)}
// when you arrive, everyone is already where the hour and the weather would have them
function settleIn(T){for(const f of T.list){if(inside(f)){f.job={do:"in",t:2+random()*3};f.m.visible=false;f.size=0;f.m.position.set(f.door[0],0,f.door[1])}else if(late(f))sitDown(T,f)}}
const inside=f=>WEATHER.night()&&f.night==="home"||WEATHER.wet()&&f.rain==="home"&&!(WEATHER.night()&&f.night==="fire"&&!WEATHER.wet()),late=f=>WEATHER.night()&&f.night==="fire"&&!WEATHER.wet();
const seatFree=(T,s)=>!T.list.some(f=>f.seat===s)&&![...T.l.others.map(o=>o.m.position),...(lobby.place===T.k?[P.m.position]:[])].some(p=>hypot(p.x-s[0],p.z-s[1])<.4);
function sitDown(T,f){const s=TOWNS[T.k].seats.slice(0,6).find(s=>seatFree(T,s));if(!s){f.job={do:"idle",t:8};return}f.seat=s;seat(f.m,s);f.job={do:"sit",t:20+random()*20}}
function getUp(f){const s=f.seat;f.seat=null;f.m.position.set(s[0]+sin(s[2])*.62,0,s[1]+cos(s[2])*.62);f.m.userData.shade.position.y=.012}
function goTo(T,f,to,then){T.grid=T.grid||grid(T.k,T.l);const p=route(T.grid,f.m.position,{x:to[0],z:to[1]});if(!p){f.job={do:"idle",t:3};return}p.push([to[0],to[1]]);f.path=p;f.job={do:"go",then}}
const roomy=(T,x,z)=>!T.l.solids.some(q=>(q[4]===undefined||q[4]>.15)&&hits(q,x,z,.2))&&!(T.k==="bone"&&mereAt(x,z)>.04);
const spare=(T,f)=>TOWNS[T.k].seats.filter(s=>hypot(s[0]-f.m.position.x,s[1]-f.m.position.z)<17&&seatFree(T,s));
function next(T,f){if(inside(f)){goTo(T,f,f.door,{do:"in",t:6+random()*8});return}
 if(late(f)){const s=TOWNS[T.k].seats.slice(0,6).find(s=>seatFree(T,s));if(s){goTo(T,f,[s[0]+sin(s[2])*.62,s[1]+cos(s[2])*.62],{do:"seat"});return}}
 // the smith goes from the fire to the anvil to the water and back
 if(f.role==="smith"&&(f.step!==1||random()<.7)){const n=WORKS.next(f);goTo(T,f,n.at,{do:"work",t:n.t,at:n.at});return}
 // a while on a bench, best of all next to somebody
 if(f.role!=="play"&&f.role!=="guard"&&!f.sat&&!WEATHER.wet()&&random()<.26){const l=spare(T,f),o=l.filter(s=>T.list.some(q=>q.seat&&hypot(q.seat[0]-s[0],q.seat[1]-s[1])<2.6)),s=any(o.length?o:l);if(s){f.sat=3;goTo(T,f,[s[0]+sin(s[2])*.62,s[1]+cos(s[2])*.62],{do:"seat"});return}}if(f.sat)f.sat--;
 // sometimes they stroll over to somebody for a chat
 if(f.role!=="play"&&random()<.34){const o=any(T.list.filter(o=>o!==f&&o.m.visible&&(o.job.do==="work"||o.job.do==="idle")&&!o.pal));if(o){const p=o.m.position,a=[0,.8,-.8,1.6,-1.6].map(q=>o.m.rotation.y+q).find(a=>[.6,1].every(r=>roomy(T,p.x+sin(a)*r,p.z+cos(a)*r)));if(a!==undefined){f.talk=o.talk=0;goTo(T,f,[p.x+sin(a),p.z+cos(a)],{do:"idle",t:3});return}}}
 let s=any(f.spots);if(f.job.at===s)s=any(f.spots);goTo(T,f,s,{do:"work",t:(f.role==="play"?1.4:9)+random()*(f.role==="play"?2:9),at:s})}
function sfx(f,n,o){const T=towns[f.town];const p=f.m.position,g=T.g.position;if(!titled)SFX.play(n,{x:p.x+g.x,z:p.z+g.z,...o})}
// arms and small things that move while working, laid over the ordinary standing pose
function pose(f,dt,walking){const u=f.m.userData,A=u.arms,w=f.job.do==="work"&&!f.job.at[3]&&!f.pal&&!(f.look>0)&&!u.act,wet=WEATHER.wet()&&f.rain==="brolly",t=f.t=(f.t||0)+dt;f.brolly.visible=wet&&!f.seat;f.tool.visible=f.role==="carry"?!u.act&&!f.seat:!f.seat&&!(wet&&f.role!=="fish")&&!(u.act&&f.role!=="guard");
 if(f.role==="carry"&&f.tool.visible)WORKS.crate(f,dt,w,walking);if(f.seat&&!u.act&&!f.pal)WORKS.sit(f,dt);
 if(f.plank){f.plank.visible=walking&&!f.brolly.visible&&f.size>.9;if(f.plank.visible){f.tool.visible=false;A[1].rotation.set(-2.55,0,-.12)}}
 if(f.brolly.visible&&!u.act&&!(w&&f.role==="fish"))A[1].rotation.set(-.85,0,.1);
 if(f.role==="sweep"&&f.tool.visible){const s=w?sin(t*3.4):0;A[1].rotation.set(-.75+s*.22,0,-.35+s*.5);A[0].rotation.set(-.95+s*.2,0,.5+s*.4);f.tool.rotation.set(.55,0,.3-s*.25);if(w){u.rig.rotation.y=s*.28;u.rig.rotation.x=.1;const v=cos(t*3.4);if(v*(f.sv||1)<0){WORKS.swept(f,f.sv>0?1:-1);}f.sv=v;if((f.beat=(f.beat||0)+dt)>1.85){f.beat=0;sfx(f,"step_dirt",{vol:.35,rate:1.5})}}}
 if(f.role==="build"&&w){const c=t%1.05/1.05,h=c<.6?-2.3*sin(c/.6*PI/2):-2.3+1.75*min(1,(c-.6)/.13);A[1].rotation.set(h,0,-.1);A[0].rotation.set(-.8,0,-.2);if(c>.7&&f.c<=.7)sfx(f,"chop",{vol:.2,rate:1.35+random()*.1});f.c=c}
 if(f.role==="water"&&w&&f.tool.visible){A[1].rotation.set(-1.15+sin(t*1.3)*.08,0,-.1);f.tool.rotation.x=.75;for(const[i,q]of drops(f).entries()){const c=(t*1.9+i/5)%1;q.visible=true;q.position.set(sin(i*2.2)*.05+.28,.42*(1-c*c)+.03,.62+c*.16)}}else{if(f.role==="water")f.tool.rotation.x=0;if(f.drops)for(const q of f.drops)q.visible=false}
 if(f.role==="fish"){f.tool.rotation.x=w?0:.3;if(w){A[1].rotation.set(-1.25+sin(t*.9)*.04,0,-.1);A[0].rotation.set(-1.1,0,.5)}}
 if(f.role==="guard"){const d=WEATHER.dark();f.pool.material.uniforms.k.value=f.seat?0:.62*d;if(!u.act&&!f.brolly.visible)A[1].rotation.set(d>.3?-1.05:-.25,0,0);f.tool.rotation.x=d>.3?1.05:.25}
 if(f.role==="smith"){f.tool.visible=w;WORKS.smith(f,dt,w,(n,o)=>sfx(f,n,o))}
 if((f.pal||f.gw>.02||f.look>0)&&!u.act&&!walking)WORKS.talk(f,dt,busy(f));else f.gw=0}
const drops=f=>f.drops||(f.drops=[0,1,2,3,4].map(()=>{const q=cube(.05,.07,.05,0,0,0,0x8fd8ff,1);f.m.add(q);return q}));
// ---------- one person, one frame ----------
function live(T,f,dt,px,pz,here){const m=f.m,p=m.position,u=m.userData;f.town=T.k;const j=f.job;let walking=false,turn=null;f.met-=dt;f.talk-=dt;
 if(j.do==="in"){f.size=max(0,f.size-dt*5);if(!f.size)m.visible=false;else m.scale.setScalar((f.small||1)*f.size);if((j.t-=dt)<0){if(inside(f))j.t=4+random()*4;else{m.visible=true;j.do="out"}}if(!m.visible)return}
 else if(j.do==="out"){f.size=min(1,f.size+dt*5);m.scale.setScalar((f.small||1)*f.size);if(f.size===1)next(T,f)}
 const d=hypot(px-p.x,pz-p.z),seen=here&&!titled&&!fallen&&!trip&&!queue&&!menu();
 // you came close: they stop, look and say something
 if(seen&&d<2.5&&f.met<0&&j.do!=="in"&&j.do!=="out"&&!busy(f)){f.met=22+random()*10;f.look=4.2;part_(f);speak(f,lineFor(f));if(!f.seat)emote(m,f.role==="play"?any(["hop","wiggle","spin"]):any(["wave","wave","hop"]))}
 if(f.look>0){f.look-=dt;if(d<4.5&&here)turn=atan2(px-p.x,pz-p.z);if(d>6)f.look=0}
 if(f.pal){const o=f.pal;turn=atan2(o.m.position.x-p.x,o.m.position.z-p.z)}
 if(f.seat){if((j.t-=dt)<0){if(late(f))j.t=12;else{getUp(f);next(T,f)}}WORKS.undo(f);animate(m,dt,false,true,"walk");pose(f,dt,false);return}
 if(j.do==="go"&&!f.pal&&!(f.look>0)){const q=f.path[0],dx=q[0]-p.x,dz=q[1]-p.z,l=hypot(dx,dz),v=PACE[f.role]*(WEATHER.wet()&&f.rain==="home"?1.9:1),a=atan2(dx,dz);
  // someone in the way: wait a moment, then go round
  const block=here&&d<.75&&cos(atan2(px-p.x,pz-p.z)-a)>.3;f.stuck=block?(f.stuck||0)+dt:0;
  if(block&&f.stuck<1.6)turn=atan2(px-p.x,pz-p.z);
  else if(l<.12){f.path.shift();if(!f.path.length){f.job=j.then||{do:"idle",t:2};f.path=null;if(f.job.do==="seat"){const s=TOWNS[T.k].seats.find(s=>hypot(s[0]+sin(s[2])*.62-p.x,s[1]+cos(s[2])*.62-p.z)<.4&&seatFree(T,s));if(s){f.seat=s;seat(m,s);f.job={do:"sit",t:15+random()*20}}else f.job={do:"idle",t:3}}else if(f.job.do==="in")sfx(f,"door",{vol:.22})}}
  else{walking=true;turn=a;const e=abs(turnBy(a-m.rotation.y)),s=min(l,v*dt*max(.25,1-e*.55)*(block?.6:1));p.x+=dx/l*s;p.z+=dz/l*s;if(block){p.x+=cos(a)*dt*.8;p.z-=sin(a)*dt*.8}}}
 else if((j.do==="work"||j.do==="idle")&&!f.pal&&!(f.look>0)){if(j.do==="work"&&turn===null){turn=j.at[2];if(f.role==="play"&&!u.act&&random()<dt*.9)emote(m,any(["hop","wiggle","spin","dance"]))}if((j.t-=dt)<0||inside(f)||late(f)&&f.role!=="guard")next(T,f)}
 if(turn!==null)m.rotation.y+=turnBy(turn-m.rotation.y)*(1-Math.exp(-dt*(walking?9:6)));
 WORKS.undo(f);animate(m,dt,walking,false,f.role==="play"?"skip":"walk");pose(f,dt,walking)}
const busy=f=>bubbles.some(b=>b.f===f);
// ---------- talking to each other ----------
const CHAT=[["Morning, {b}!","And a good one, {a}."],["Did you hear that last night?","That was me snoring."],["You owe me a pie, {b}.","I owe you half a pie."],["New boots?","Same boots. New mud."],["Have you eaten?","Twice."],["Busy day?","Every day is busy, {a}."],["My back is killing me.","Then stop lifting things!"],["Lend me your ladder?","You still have my ladder."],["Hold this a second.","Hold what?","Never mind."],["The hero's back in town.","Shh. Act normal."]];
const TALK={rain:[["Lovely weather.","For a frog, maybe."],["You'll catch a cold, {b}.","So will you!"]],moon:[["Quiet tonight.","Don't say that."],["Off to bed soon?","One more round, then bed."]],fog:[["Is that you, {b}?","Who else would it be?"]],sun:[["Good drying weather.","My washing agrees."]],kid:[["Can I help?","You can help by not helping."],["Guess what I found!","Is it another frog?","...No."],["Watch this!","I'm watching. I'm watching!"]],soon:[["Smells like rain.","I'll bring the washing in."]]};
function part_(f){if(f.pal){const o=f.pal;f.pal=o.pal=null;f.talk=o.talk=20+random()*15;f.lines=o.lines=null}}
function meet(T,dt){for(const f of T.list){if(!f.lines)continue;if((f.lt-=dt)<0){const s=f.lines.shift();if(s===undefined){part_(f);continue}const who=f.li++%2?f.pal:f,o=who.pal;speak(who,s.replace("{a}",f.name).replace("{b}",f.pal.name));if(random()<.4&&!who.seat)emote(who.m,any(["hop","wiggle","wave"]));else if(!o.seat&&random()<.25)emote(o.m,"hop");f.lt=2.7+s.length*.02}}
 for(const f of T.list){if(f.pal||f.talk>0||!f.m.visible||f.look>0||f.job.do==="in"||f.job.do==="out")continue;const o=T.list.find(o=>o!==f&&o.i>f.i&&!o.pal&&o.talk<=0&&o.m.visible&&!(o.look>0)&&o.job.do!=="in"&&o.job.do!=="out"&&away(o.m.position,f.m.position)<1.7);if(!o)continue;
  const kid=o.role==="play"?[o,f]:f.role==="play"?[f,o]:null,sky=WEATHER.what(),n=WEATHER.next(),pool=kid&&random()<.7?TALK.kid:n.then==="rain"&&n.is!=="rain"&&n.secs<90&&random()<.7?TALK.soon:random()<.4&&TALK[sky==="storm"?"rain":sky]||CHAT,[a,b]=kid||[f,o];let c=any(pool);if(c[0].startsWith("Morning")&&(WEATHER.hour()>11||WEATHER.hour()<5))c=CHAT[2];f.pal=o;o.pal=f;a.lines=c.slice();a.li=0;a.lt=.25}}
// ---------- what they say to you ----------
const heard=[]; // nobody repeats what you just heard from somebody else
function lineFor(f){const l=[],w=gear.worn,add=(n,...s)=>{for(const q of s)l.push([n/s.length,q])},kid=f.role==="play",sky=WEATHER.what(),n=WEATHER.next(),full=["hat","chest","pants","boots"].every(k=>w[k]&&w[k]===w.chest),arm=w.weapon&&ARM_NAME[w.weapon],W=FAME.clears(),top=TROPHY.LIST.filter(k=>W[k]).sort((a,b)=>W[b]-W[a])[0];
 if(CAPES[w.cape])add(5,kid?"Your cape! Can I hold the end?":"The "+CAPES[w.cape].name+"! Look at it move.",kid?"When I grow up I want a cape like that.":"That cape cost somebody a boss fight.");
 if(full)add(5,...({bronze:["Full bronze. You shine from here.","Bronze from head to toe. Smart."],leather:["Good leather, that. Quiet, too.","Leather suits you."],wizard:["A wizard! Please don't set anything on fire.","Nice hat. Very pointy."],iron:["All that iron. Isn't it heavy?","Iron, head to toe. I feel safer already."],crystal:["Is that crystal? I can see myself in it!","Careful in that. It's worth more than my house."],ash:["Those black robes give me a shiver.","Is that ash on your sleeves? Oh. It's the pattern."],shell:["You smell like the sea. In a good way.","Are those real shells? Hold still, I can hear the ocean."]}[w.chest]||[]));
 else if(!w.chest&&!w.hat)add(4,"No armor at all? You're braver than me.",kid?"Where's your armor?":"You'll want a coat out there. A metal one.");
 else if(w.hat&&!w.chest)add(3,"Nice hat. Where's the rest of it?");
 if(full&&gear.soul&&w.chest&&SOUL.wornSouls(gear))add(4,"Your armor is humming. Did you know that?","Something in that armor is glowing at me.");
 if(arm&&rankOf(w.weapon)>=5)add(3,BRAWL.ofId(w.weapon)?"Those "+(w.weapon==="claw3"?"claws":"fists")+" have seen some work.":"That "+arm.toLowerCase()+" has seen some work.","Plus "+rankOf(w.weapon)+"! Who sharpens that for you?");else if(!w.weapon)add(3,"You fight with your fists?",kid?"Punch something!":"Someone get this hero a sword.");else if(w.weapon==="staff2"||w.weapon==="staff")add(1.5,"Mind where you point that staff.");else if(w.weapon==="claw3")add(4,"Careful with those claws!",kid?"Are those real dragon claws?":"One hot, one cold. Don't shake my hand.");else if(w.weapon==="fella2")add(4,"Those hands are enormous.",kid?"Your hands are so big!":"Please don't pat me on the back.");else if(w.weapon==="bow3"||w.weapon==="sword3")add(4,"Is that "+(w.weapon==="bow3"?"The Howler":"Warden's Edge")+"? I've only heard stories.");
 if(PETS[pets.active]&&pets.owned[pets.active])add(4,kid?"Can I pet "+PETS[pets.active].name+"? Please?":PETS[pets.active].name+" is following you. Good.",PETS[pets.active].name+" sniffed my shoe.");
 if(top){const b=LOG.bossOf(top),c=W[top];add(3,c>=10?c+" times you've beaten "+b+". Leave some for the rest of us.":c>1?"You beat "+b+" again?":"So you're the one who beat "+b+"!");if(TROPHY.have(top))add(2,"You hung "+b+" on your wall? I'd never sleep.")}else add(3,"Going down there? Bring a potion.","First time here? The merchant is friendly.");
 if(sky==="rain"||sky==="storm")add(4,"Rain eels bite in this. Got a rod?","You're soaked!",f.rain==="brolly"?"I'd share, but it's a small umbrella.":"Last one inside is a slime!");
 else if(sky==="snow")add(3,"Snow! In my socks.");else if(sky==="fog")add(3,"Can't see my own feet today.","Stay on the road in this fog.");
 else if(sky==="moon")add(4,"Moonfin only bite after dark.","Champions come out moonlit at night. Twice the soul dust.",kid?"I'm not tired!":"Late, isn't it?");
 else{const h=WEATHER.hour();if(h<9)add(3,"You're up early.","Morning!");else if(h>17.5)add(3,"Look at that sky.","Lamps will be on soon.");else add(1.5,"Fine day for it.")}
 if(n.then==="rain"&&n.is!=="rain"&&n.secs<110)add(4,"Smells like rain. Any minute now.");else if((n.is==="rain"||n.is==="storm")&&n.then==="clear"&&n.secs<110)add(4,"It'll clear up soon.");
 for(const[n,s]of YULE.lines(kid))add(n,s);
 if((bank.coin||0)>=3000)add(1.5,"Your purse jingles when you walk.");
 add(2,...({sweep:["Mind the clean bit!","I sweep, the leaves come back. We have an understanding.","Wipe your boots."],build:["Measure twice, hammer once.","It'll be a table. Or a door. We'll see.","Hand me that nail? Thanks."],water:["Grow, you lot!","Talk to your plants. They're good listeners.","Moonpetal takes patience."],carry:["Can't stop, bread's getting cold!","Apple? No? More for me.","Heavy things, eggs."],play:["Race you!","I can jump higher than you!","Are you a real hero?"],smith:["Mind the sparks.","Heat it, hit it, cool it. That's the whole secret.","Good steel sings when you strike it."],guard:["All quiet.","Move along. Or don't. It's a nice spot.","I've got my eye on that well-dressed frog."],fish:["Shh. They can hear you.","Nearly had one.","It was this big. Bigger, even."]}[f.role]));
 const fresh=l.filter(([,s])=>!f.said.includes(s)&&!heard.includes(s)),L=fresh.length?fresh:l;let r=random()*L.reduce((a,b)=>a+b[0],0);const s=(L.find(q=>(r-=q[0])<0)||L[0])[1];f.said.push(s);if(f.said.length>7)f.said.shift();heard.push(s);if(heard.length>12)heard.shift();return s}
// ---------- speech bubbles ----------
let bubbles=[],box=null;
function speak(f,text,name=f.name){if(titled||!lobby)return;drop_(b=>b.f===f);box=box||$("talk");while(bubbles.length>=3)drop_(b=>b===bubbles[0]);const el=document.createElement("div"),b=document.createElement("b");b.textContent=name;b.style.color=f.ink||(f.ink=css(new THREE.Color(f.tint||0x8a5a33).multiplyScalar(.72).getHex()));el.append(b,document.createTextNode(text));el.hidden=true;if(!calm)el.className="pop";box.append(el);bubbles.push({f,el,t:2.6+text.length*.045});
 const g=f.m.parent?f.m.parent.position:{x:0,z:0},p=f.m.position;if(hypot(p.x+g.x-P.m.position.x,p.z+g.z-P.m.position.z)<8)SFX.play("chat",{x:p.x+g.x,z:p.z+g.z,vol:.5,rate:f.small?1.5:.82+(name.charCodeAt(0)*7+name.length*13)%10*.045})}
const drop_=t=>{bubbles=bubbles.filter(b=>{if(!t(b))return true;b.el.remove();return false})},v3=new THREE.Vector3();
// your own name steps aside while somebody next to you is talking
let hid=false;const own=v=>{if(v!==hid){hid=v;$("tag").style.opacity=v?.12:""}};
function place(){if(!bubbles.length){own(false);return}const st=$("stage"),w=st.clientWidth,h=st.clientHeight,show=!$("signs").hidden&&!titled,c=activeCam();box.hidden=!show;if(!show){own(false);return}const seen=[];let close=false;
 for(const b of[...bubbles].reverse()){const m=b.f.m,g=m.parent&&m.parent!==world?m.parent.position:{x:0,y:0,z:0};v3.set(m.position.x+g.x,m.position.y+1.42*(b.f.small||1)+(b.f.brolly&&b.f.brolly.visible?.35:0),m.position.z+g.z);const far=hypot(v3.x-P.m.position.x,v3.z-P.m.position.z)>9||!m.visible;v3.project(c);let x=(v3.x+1)/2*w,y=(1-v3.y)/2*h;close=close||!far&&hypot(m.position.x+g.x-P.m.position.x,m.position.z+g.z-P.m.position.z)<2.6;const off=far||v3.z>1||x<-20||x>w+20||y<30||y>h+30;b.el.hidden=off;if(off)continue;const W=b.el.offsetWidth,H=b.el.offsetHeight;x=max(W/2+6,min(w-W/2-6,x));y=max(H+8,y);for(const[a,e,r,q]of seen)if(abs(x-a)<(W+r)/2+4&&y>e-q&&y-H<e)y=e-q-6;seen.push([x,y,W,H]);b.el.style.transform="translate("+(x-W/2).toFixed(1)+"px,"+(y-H).toFixed(1)+"px)"}own(close)}
// ---------- every frame ----------
function tick(dt){if(indoors()&&!titled){for(const b of bubbles)b.t-=dt;drop_(b=>b.t<0||!b.f.m.parent);return}if(!lobby||!lobby.lands){if(bubbles.length)drop_(()=>true);return}
 for(const b of bubbles)b.t-=dt;drop_(b=>b.t<0||!b.f.m.parent);const making=CREATOR.on;
 for(const k in WHO){const l=lobby.lands[k],T=towns[k];if(!l||!T||T.l!==l)continue;const here=k===lobby.place,o=OFF[lobby.place],q=OFF[k],px=P.m.position.x+o[0]-q[0],pz=P.m.position.z+o[1]-q[1];if(!l.g.visible)continue;
  for(const f of T.list){if(making){f.m.visible=false;continue}if(f.job.do!=="in")f.m.visible=true;const far=hypot(px-f.m.position.x,pz-f.m.position.z);if(far>Math.min(here?60:34,GFX.seen)){f.m.visible=false;continue}
   // further off they lose their outline and shadow, which nobody can see from there
   if(far>GFX.fine!==f.plain){f.plain=far>GFX.fine;for(const o of f.fine)o.visible=!f.plain;for(const o of f.cast)o.castShadow=!f.plain}live(T,f,dt,px,pz,here)}meet(T,dt)}WORKS.tick(dt)}
// the merchant and the banker have something to say as well
const KEEP={shop:{name:"Merchant",tint:0x2f9a86,say:()=>[(bank.coin||0)<60?"Come back with coins. Or fish. I like fish.":"Coins burning a hole in your pocket?","Everything here is nearly new.","Got a moonfin? I pay well for those.","Buying, selling, or just looking?",...(WEATHER.wet()?["Come in out of the wet!"]:[])]},bank:{name:"Banker",tint:0x5f66b8,say:()=>["Your vault is just as you left it.","Everything counted. Twice.","Drop off the heavy things. Your back will thank you.",...((bank.coin||0)>3000?["You are one of our better customers."]:[])]}};
function greet(s){const K=KEEP[s.k];if(!K||s.quiet>performance.now())return;s.quiet=performance.now()+4e4;s.name=K.name;s.tint=K.tint;speak(s,any(K.say()),K.name)}
// somebody from town, on a visit to your house. not: who came last time
function guest(not){const l=[...WHO.hub,...WHO.bone].filter(w=>w.role!=="guard"&&w.name!==not),w=any(l),b=body(w);b.tool.visible=false;b.brolly.visible=false;return{...w,...b,said:[]}}
// you did something for all to see: whoever is close looks up and answers in kind
function answer(k){const T=lobby&&towns[lobby.place];if(!T||!P)return;const p=P.m.position;let n=0;for(const f of T.list){if(n>2)break;const q=f.m.position;if(!f.m.visible||f.seat||f.job.do==="in"||f.job.do==="out"||hypot(q.x-p.x,q.z-p.z)>5.5)continue;n++;f.look=max(f.look,3.4);const does={wave:"wave",cheer:any(["cheer","hop"]),dance:"dance",laugh:"laugh",bow:"bow",sit:null}[k];if(does)setTimeout(()=>{if(f.m.parent&&f.m.visible)emote(f.m,does)},420+n*260+random()*300)}}
return{answer,near:()=>{const T=lobby&&towns[lobby.place];return T?T.list.filter(f=>f.m.visible).map(f=>f.m.position):[]},guest,fuse,map:l=>grid("house",l),way:(G,a,b)=>route(G,a,b),fill,tick,place,greet,speak,seats:()=>{const T=lobby&&towns[lobby.place];return T?T.list.filter(f=>f.seat).map(f=>f.m):[]},towns,WHO,_:{towns,lineFor,next,goTo,route,grid,any,settleIn,bubbles:()=>bubbles}}})();
