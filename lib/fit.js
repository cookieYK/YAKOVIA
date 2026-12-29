// How worn things fit together, so nothing pokes through anything else when you move.
// Legs are round at the hip and turn inside the tunic. Long robes hang in two halves from the waist that swing with the knees. The shield is strapped to the forearm.
"use strict";
window.FIT=(()=>{const{sin,cos,abs,PI,sign,pow,min,max}=Math;
// ---- trousers: a round hip so a lifted knee never pushes a corner out, and nothing down inside the boots ----
const leg=(l,o,c,trim,put=sculpt)=>{const boots=WORN[o.aboots];
 // nobody in them: straight legs that end inside the waist, a little longer than on you, so they read as trousers
 if(o.empty){put(l,[[-.27,.168,.192],[-.16,.176,.204,.003],[-.05,.184,.206],[.02,.17,.19]],0,0,0,c);if(trim!==undefined)put(l,[[-.279,.18,.204],[-.254,.182,.206]],0,0,0,trim,false);return}
 put(l,boots?[[-.12,.152,.176],[-.085,.17,.196,.003],[-.03,.184,.204],[.02,.186,.198],[.055,.156,.16],[.08,.08,.08]]:[[-.17,.172,.196],[-.1,.182,.208,.004],[-.03,.186,.206],[.02,.186,.198],[.055,.156,.16],[.08,.08,.08]],0,0,0,c);
 if(!boots&&trim!==undefined)put(l,[[-.178,.184,.208],[-.156,.186,.21]],0,0,0,trim,false)};
// a belt with a buckle, for when no tunic hangs over the waist
const belt=(b,o,c,metal)=>{sculpt(b,[[.226,.452,.35],[.25,.446,.342]],0,0,0,c,false);part(b,.082,.05,.02,0,.238,.176,metal,false);part(b,.046,.022,.022,0,.238,.178,c,false)};
// a piece lying on its own is hollow: you look down into the dark where a neck, a waist or an ankle would go
const VOID=0x1c1524,MOUTH={chest:{bronze:[.586,.3,.25],iron:[.586,.3,.25],leather:[.587,.29,.24],wizard:[.591,.305,.255],crystal:[.589,.285,.235],ash:[.601,.36,.295],shell:[.589,.285,.235]},pants:{wizard:[.263,.36,.262],ash:[.263,.36,.262]},boots:{wizard:-.089,crystal:-.089,ash:-.084,leather:-.059}};
function open(o,body,legs){const dark=(to,y,w,d,z=0)=>{const m=part(to,.1,.1,.1,0,0,z,VOID,false);m.geometry=loftGeo([[y-.01,w,d],[y+.003,w,d]],0);m.material=mat("void",()=>new THREE.MeshBasicMaterial({color:VOID}))};
 for(const k in MOUTH){const s=o["a"+k];if(!WORN[s])continue;if(k==="boots")for(const l of legs)dark(l,MOUTH.boots[s]??-.089,.146,.166,-.004);else dark(body,...(MOUTH[k][s]||[.263,.375,.265]))}}
// ---- skirts ----
// half of a hollow bell: a wall a finger thick, from hip to hip and a little past it so the halves overlap
const shells=new Map();
function shell(rings,front,grow){const key=JSON.stringify(rings)+front+grow;if(shells.has(key))return shells.get(key);const n=15,over=.3,T=.02,v=[],ix=[],pw=x=>sign(x)*pow(abs(x),.62),last=rings.length-1,N=2*(n+1);
 rings.forEach(([y,w,d,z=0],j)=>{const Y=y+(j===0?-grow:j===last?grow:0);for(const inside of[0,1])for(let q=0;q<=n;q++){const i=inside?n-q:q,a=(front?0:PI)-over+(PI+2*over)*i/n,g=inside?-T-grow:grow;v.push(pw(cos(a))*(w/2+g),Y,pw(sin(a))*(d/2+g)+z)}});
 for(let j=0;j<last;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;ix.push(a,a+N,b,b,a+N,b+N)}
 for(const j of[0,last])for(let i=0;i<n;i++){const a=j*N+i,b=j*N+i+1,c=j*N+N-2-i,d=j*N+N-1-i;j?ix.push(a,d,b,b,d,c):ix.push(a,b,d,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();shells.set(key,g);geos.set("shell"+key,g);return g}
// heights are from the hips down. Returns the two halves, front first, for anything else that hangs from them
const HIP=.19;
function skirt(body,o,layers){const at=[1,0].map(front=>{const j=joint(body,0,HIP,0);for(const[rings,c,line]of layers){const all=rings.map(([y,w,d,z])=>[y-HIP,w+(front?.008:0),d+(front?.008:0),z]),put=(to,y,R)=>{const m=part(to,.1,.1,.1,0,y,0,c,false);m.geometry=shell(R,front,0);if(line!==false)m.add(new THREE.Mesh(shell(R,front,.0085),ink))},low=all.filter(r=>r[0]<0);
  // what is above the hips stays on the body, only what hangs below them moves
  put(j,0,low);if(low.length<all.length)put(body,HIP,all.slice(low.length-1))}return j});o.skirt=at;return at}
// The cloth is pushed by the boots: it widens toward the hem, more the further down, just enough to stay outside of every corner of a foot and a knee.
// It leans instead of turning, so the part under the tunic stays where it is
const PTS=[[.105,-.222,.178],[-.105,-.222,.178],[.105,-.175,.17],[-.105,-.175,.17],[.1,-.09,.108],[-.1,-.09,.108],[.105,-.222,-.122],[-.105,-.222,-.122],[.1,-.09,-.108],[-.1,-.09,-.108]],
WALL=[[.005,.158],[.035,.203],[.08,.25],[.135,.279],[.145,.281]],HEM=.145,wall=h=>{for(let i=1;i<WALL.length;i++)if(h<WALL[i][0]){const[a,p]=WALL[i-1],[b,q]=WALL[i];return p+(q-p)*max(0,(h-a)/(b-a))}return .281},v_=new THREE.Vector3();
function sway(u){const s=u.skirt;if(!Array.isArray(s))return;let f=0,b=0;const by=u.body.position.y;for(const l of u.legs)for(const[x,y,z]of PTS){v_.set(x,y,z).applyQuaternion(l.quaternion).add(l.position);const h=min(HEM,HIP+by-v_.y);if(h<.03)continue;
  // further from the middle the wall curves in
  const e=pow(max(0,1-pow(min(1,abs(v_.x)/.3),3.2)),1/3.2),q=(abs(v_.z)+.012-wall(h)*max(.5,e))/h;if(v_.z>0)f=max(f,q);else b=max(b,q)}
 s.forEach((j,i)=>{const v=min(1.2,i?b:f),now=j.userData.out||0,k=j.userData.out=v>now?v:now+(v-now)*.3;j.matrixAutoUpdate=false;j.matrix.identity().setPosition(j.position);j.matrix.elements[6]=i?k:-k;j.matrixWorldNeedsUpdate=true})}
// ---- shoulders: a dome turned about the joint, so swinging the arm does not drive a corner into the neck ----
const DOME=[[-.105,.235,.285],[-.06,.255,.31],[0,.246,.302],[.05,.205,.252],[.088,.14,.176],[.112,.05,.07]],DOME_S=[[-.075,.172,.235],[-.03,.186,.25],[.02,.176,.236],[.06,.13,.17],[.084,.05,.07]];
// with a shield on the arm the plate is cut short under it
const pad=(a,k,c,trim,small)=>{sculpt(a,small?DOME_S:DOME,k*(small?.05:.1),0,0,c);const y=small?-.083:-.115,w=small?.182:.247,d=small?.245:.297;sculpt(a,[[y,w,d],[y+.024,w+.004,d+.004]],k*(small?.05:.1),0,0,trim,false)};
// ---- the shield: flat against the outside of the forearm, leaning out over the shoulder plate, held by two straps ----
const hasShield=o=>!!PLATE[o.achest]&&["ahat","apants","aboots"].every(k=>o[k]===o.achest)&&baseOf(o.weapon)==="sword"&&!o.skull;
function shield(o,arm){if(!hasShield(o))return;SOUL.at("chest",o);const s=PLATE[o.achest],kg=kiteGeo(),g=joint(arm,-.142,-.2,.012);g.quaternion.setFromEuler(new THREE.Euler(0,0,.3)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,-PI/2,0)));g.scale.setScalar(.86);
 const add=(geo,c,z,m)=>{const q=part(g,.1,.1,.1,0,0,z,c,false);q.geometry=geo;if(m)q.material=ink;return q},bar=(w,h,d,x,y,z)=>part(g,w,h,d,x,y,z,s.K,false,.007);add(kg.line,s.K,-.008,1);add(kg.rim,s.K,0);add(kg.face,s.A,.012);bar(.028,.36,.016,0,-.02,.062);bar(.3,.028,.016,0,.05,.062);
 for(const y of[-.135,-.225])sculpt(arm,[[y-.016,.178,.19],[y+.016,.178,.19]],-.024,0,0,0x3a2a22,false);o.shield=true}
return{leg,belt,open,skirt,sway,pad,shield,hasShield}})();
