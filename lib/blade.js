// The sword: how it swings, the arc it leaves in the air, and what you see when it lands.
// Two swings that flow into each other, a cut down from the right and a cut up from the left, and then the slam. All of it is a handful of small shared shapes, so it costs next to nothing to draw
"use strict";
window.BLADE=(()=>{const{sin,cos,PI,max,min,abs,hypot,atan2,ceil}=Math;
// [time, blade yaw, blade pitch, hand reach, torso twist, lean, lift, easing into this key]. Yaw, pitch and twist in degrees. "o" settles, "x" snaps, "s" glides, "l" holds
const key=(t,v,e)=>[t,...v,e||"s"],IDLE=[20,-18,.26,0,0,0],LEFT=[-84,-6,.34,-24,.07,-.04],RIGHT=[84,30,.31,24,.02,-.02];
const SWINGS={
 fore:[key(0,IDLE),key(.22,[98,36,.29,32,-.06,-.02],"s"),key(.42,[128,48,.26,46,-.13,.02],"o"),key(.6,[-58,-13,.48,-30,.21,-.11],"o"),key(.73,[-112,-22,.42,-44,.17,-.1],"o"),key(.87,[-109,-19,.4,-42,.14,-.08],"l"),key(1,LEFT)],
 back:[key(0,LEFT),key(.2,[-108,-15,.36,-38,.08,-.07],"s"),key(.38,[-126,-20,.33,-47,.05,-.1],"o"),key(.58,[60,20,.49,28,.09,-.01],"o"),key(.72,[116,44,.42,46,-.05,.06],"o"),key(.87,[113,42,.4,44,-.04,.03],"l"),key(1,RIGHT)],
 slam:[key(0,RIGHT),key(.2,[60,46,.28,26,.1,-.2],"o"),key(.46,[80,66,.34,13,-.26,.84],"o"),key(.53,[78,74,.34,11,-.3,.88],"l"),key(.64,[4,9,.48,-6,.5,-.23],"x"),key(.86,[2,7,.46,-6,.45,-.19],"l"),key(1,IDLE)],
 dash:[key(0,IDLE),key(.24,[66,4,.1,44,-.1,-.08],"o"),key(.46,[-4,0,.58,-28,.4,-.15],"x"),key(.76,[-10,-2,.55,-30,.32,-.12],"l"),key(1,LEFT)]};
// ---------- the arc ----------
const LIFE=.2,MANY=96,RIM=1.16,ROOT=.3;let trails=[];
const VERT="attribute vec2 k;varying vec2 v;void main(){v=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
// flat bands of color like the rest of the game: white along the edge, the blade's own color inside, and it breaks into streaks as it goes
const FRAG=`uniform vec3 hue;uniform float rank;varying vec2 v;float h(float n){return fract(sin(n*91.7)*437.5);}
void main(){float t=v.x,w=v.y,from=rank<.5?mix(.52,.95,pow(t,.6)):mix(.06,.9,pow(t,.75));if(rank>1.5){float n=t*13.;from+=.2*abs(fract(n)-.5)*(.4+t);w+=.05*h(floor(n*2.));if(w>1.02)discard;}if(w<from)discard;float q=(w-from)/(1.-from),line=floor(w*17.);if(h(line)*.9+.12<t*1.25)discard;
 vec3 c=q>.74?mix(hue,vec3(1.),.88):q>.34?mix(hue,vec3(1.),.28):hue*.72;float a=(q>.34?.86:.42)*(1.-t*t);if(rank<.5)a*=.8;if(rank>1.5&&q<.42){c=q>.3?hue*1.25:hue*.2;a=.8*(1.-t*t);}gl_FragColor=vec4(c,a);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`;
const tip=new THREE.Vector3(),root=new THREE.Vector3(),HUE=ARSENAL.HUES;
const hueOf_=u=>u===P.m.userData&&P.might>0?0xff8a3c:HUE[u.armId]||0x8dfff0;
function start(u){const g=new THREE.BufferGeometry(),idx=[];g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(MANY*6),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute("k",new THREE.BufferAttribute(new Float32Array(MANY*4),2).setUsage(THREE.DynamicDrawUsage));
 for(let i=0;i<MANY-1;i++){const v=i*2;idx.push(v,v+1,v+2,v+1,v+3,v+2)}g.setIndex(idx);
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{hue:{value:new THREE.Color()},rank:{value:0}},vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.renderOrder=3;world.add(m);const t={mesh:m,pts:[]};trails.push(t);return t}
// drawn from where the blade really is, sampled between frames so that fast swings stay round
function trail(m,move,from,to){const u=m.userData,M=MOVES[move];if(!M||!M.trail||!u.weapon)return;const[a,b]=M.trail,lo=max(from,a),hi=min(to,b);if(hi<=lo)return;
 let t=u.trail;if(!t||t.mesh.parent!==world)t=u.trail=start(u);if(from<=a)t.pts.push(null);t.mesh.material.uniforms.hue.value.setHex(hueOf_(u));t.life=[.15,.2,.27][t.mesh.material.uniforms.rank.value=ARSENAL.tier(u.armId)];const wild=u.armId==="sword3";const w=u.weapon,n=ceil((hi-lo)/.006),long=move==="dash"?1.02:RIM;
 for(let i=0;i<=n;i++){swordPose(u,move,lo+(hi-lo)*i/n);m.updateMatrixWorld(true);w.localToWorld(tip.set(0,0,long));w.localToWorld(root.set(0,0,ROOT));if(wild&&Math.random()<.16)FLECK.bit(Math.random()<.5?0xc77dff:0x6a35b8,tip.x,max(.05,tip.y),tip.z,.05+Math.random()*.04,(Math.random()-.5)*1.2,.4+Math.random(),(Math.random()-.5)*1.2,.4,-1);t.pts.push({p:[tip.x,max(.05,tip.y),tip.z,root.x,max(.05,root.y),root.z],age:0})}
 if(t.pts.length>MANY)t.pts.splice(0,t.pts.length-MANY);swordPose(u,move,to)}
function tick(dt){for(const t of trails){if(!t.pts.length){t.mesh.visible=false;continue}t.mesh.visible=true;for(const q of t.pts)if(q)q.age+=dt;while(t.pts.length&&(!t.pts[0]||t.pts[0].age>=(t.life||LIFE)))t.pts.shift();
  const g=t.mesh.geometry,X=g.attributes.position,K=g.attributes.k;let last=null;t.pts.forEach((q,i)=>{const gap=!q,o=q||last||t.pts[i+1];if(!o)return;const j=i*2,a=gap?1:o.age/(t.life||LIFE);X.setXYZ(j,o.p[0],o.p[1],o.p[2]);X.setXYZ(j+1,o.p[3],o.p[4],o.p[5]);K.setXY(j,a,1);K.setXY(j+1,a,0);last=q||last});
  g.setDrawRange(0,max(0,t.pts.length-1)*6);X.needsUpdate=K.needsUpdate=true}
 trails=trails.filter(t=>t.mesh.parent);marks_(dt)}
// ---------- what you see when it lands ----------
let cut=null,rays=null;const live=[],spare={cut:[],crack:[]};
const shard=(l,w)=>{const s=new THREE.Shape();s.moveTo(-l,0);s.quadraticCurveTo(-l*.1,w*1.1,l,0);s.quadraticCurveTo(-l*.1,-w*.55,-l,0);return new THREE.ShapeGeometry(s,5)};
const flat=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,depthTest:o!==1,side:THREE.DoubleSide});
function put(k,make){const o=spare[k].pop()||make();o.k=k;o.t=0;world.add(o.m);live.push(o);return o}
// one bright cut across whoever was hit, along the way the blade went
function mark(f,q,move,aim,hue){cut=cut||[shard(1,.17),shard(.8,.075)];const o=put("cut",()=>{const m=new THREE.Group(),a=new THREE.Mesh(cut[0],flat(0xffffff)),b=new THREE.Mesh(cut[1],flat(0xffffff));a.renderOrder=6;b.renderOrder=7;m.add(a,b);return{m,a}});o.a.material.color.setHex(hue);
 const y=min(1.5,max(.45,(f.staged?1.2:(f.spec?f.spec.top:1.6)*.5))),d=cam.position.clone().sub(tip.set(q.x,y,q.z)).normalize();o.m.position.set(q.x,y,q.z).addScaledVector(d,(f.r||.4)*.9);o.m.quaternion.copy(cam.quaternion);
 const same=cos(aim)*cam.matrixWorld.elements[0]-sin(aim)*cam.matrixWorld.elements[2]<0?-1:1,a=move==="slam"?PI/2:move==="dash"?.06:move==="fore"?.5*same:-.32*same;o.m.rotateZ(a+(Math.random()-.5)*.24+(move==="fore"?same>0?0:PI:same>0?PI:0));o.dur=move==="slam"?.22:.17;o.size=(move==="slam"?1.35:1)*(f.type==="boss"?1.5:1)*.95}
const bit=(c,x,y,z,s,vx,vy,vz,life)=>FLECK.bit(c,x,y,z,s,vx,vy,vz,life);
function hit(f,q,move,aim,u){const hue=hueOf_(u);mark(f,q,move,aim,hue);const T3=ARSENAL.tier(u.armId);if(T3===2)mark(f,q,move==="fore"?"back":"fore",aim,0x7d45c8);{const Y=min(1.4,(f.spec?f.spec.top:1.5)*.5),dx=cam.position.x-q.x,dz=cam.position.z-q.z,l=hypot(dx,dz)||1,r=(f.r||.4)*.9;ARSENAL.cut(u.armId,q.x+dx/l*r,Y,q.z+dz/l*r,move,aim)}const side=move==="fore"?1:move==="back"?-1:0,y=min(1.3,(f.spec?f.spec.top:1.5)*.5);
 for(let i=0;i<6;i++){const a=aim+side*(.5+Math.random()*.7)+(side?0:(Math.random()-.5)*2.4),v=2.4+Math.random()*2.6;bit(i%3?hue:0xffffff,q.x,y,q.z,.07+Math.random()*.06,sin(a)*v,1.2+Math.random()*2.2+(move==="back"?1.2:0),cos(a)*v,.34)}}
// the slam: the ground cracks, and bits of floor jump
function slam(m){const p=m.position,u=m.userData,a=m.rotation.y,x=p.x+sin(a)*.95,z=p.z+cos(a)*.95;
 if(!rays){const v=[],w=[];for(let i=0;i<9;i++){const b=i/9*PI*2+(i%2?.16:-.1),l=i%2?.62:1.05,k=.5,j=b+(i%3-1)*.22,T=(r,an)=>[sin(an)*r,0,cos(an)*r],W=.085;const A=T(.08,b-.5),B=T(.08,b+.5),C=T(l*k,b-W/k),D=T(l*k,b+W/k),E=T(l,j);v.push(...A,...B,...D,...A,...D,...C,...C,...D,...E);const s=.45;w.push(...T(.05,b-.3),...T(.05,b+.3),...T(l*.72,(b+j)/2));void s}
  rays=[v,w].map(q=>{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(q,3));return g})}
 const o=put("crack",()=>{const g=new THREE.Group(),d=new THREE.Mesh(rays[0],flat(0x0b0a14,.78)),h=new THREE.Mesh(rays[1],flat(0xffffff,.99));h.position.y=.006;g.add(d,h);return{m:g,d,h}});
 o.h.material.color.setHex(hueOf_(u));o.m.position.set(x,(typeof landY==="function"&&lobby?landY(x,z):0)+.035,z);o.m.rotation.y=a+Math.random()*.7;o.m.scale.setScalar(1.25);o.dur=1.1;
 const st=(typeof theme!=="undefined"&&theme.stone)||[0x5d7d88],c=k=>new THREE.Color(st[k%st.length]).multiplyScalar(2.1).getHex();for(let i=0;i<11;i++){const b=i/11*PI*2,v=1.1+Math.random()*1.7;bit(c(i),x+sin(b)*.35,.1,z+cos(b)*.35,.09+Math.random()*.1,sin(b)*v,2.4+Math.random()*2.6,cos(b)*v,.55)}}
function marks_(dt){for(let i=live.length;i--;){const o=live[i];o.t+=dt;const k=o.t/o.dur;if(k>=1||o.m.parent!==world){if(o.m.parent)o.m.parent.remove(o.m);live.splice(i,1);spare[o.k].push(o);continue}
  if(o.k==="cut"){const g=1-Math.pow(1-min(1,k*2.6),3);o.m.scale.set(o.size*(.35+.75*g),o.size*(1-k*k)*(k<.12?.6:1.1),1)}
  else{o.d.material.opacity=.78*min(1,(1-k)*2.2);o.h.material.opacity=max(0,1-k*2.6);const s=1.25*(.55+.45*min(1,k*12));o.m.scale.set(s,1,s)}}}
// a new room or floor: nothing carries over
function clear(){for(const t of trails)if(t.mesh.parent)t.mesh.parent.remove(t.mesh);trails=[];ARSENAL.clear();for(const o of live){if(o.m.parent)o.m.parent.remove(o.m);spare[o.k].push(o)}live.length=0}
// ---------- out of a swing: from wherever the blade ended to whatever comes next, without a jump ----------
const EASE_=.2,list_=u=>[u.rig,u.head,...u.legs,...u.arms,...(u.weapon&&u.weapon.parent===u.arms[1]?[u.weapon]:[])],qK=new THREE.Quaternion();
function keep(u){const l=u.kept=u.kept||new Map();l.clear();for(const j of list_(u))l.set(j,[j.quaternion.clone(),j.position.clone()]);u.keptAt=u.t}
function ease(u){if(!u.kept||!u.kept.size)return;const k=(u.t-u.keptAt)/EASE_;if(k>=1||u.air||u.act){u.kept.clear();return}const w=1-k*k*(3-2*k);for(const[j,[q,p]]of u.kept){if(j===u.weapon&&j.parent!==u.arms[1])continue;j.quaternion.slerp(q,w);j.position.lerp(p,w)}}
return{SWINGS,key,IDLE,trail,tick,hit,slam,clear,keep,ease,HUE}})();
