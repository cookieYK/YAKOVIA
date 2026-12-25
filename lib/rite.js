// What you see when you infuse armor or fuse stones: the station takes over the screen for a few seconds.
// Everything has already been paid, saved and decided before this starts, so it can be skipped or cut off at any moment.
"use strict";
window.RITE=(()=>{const{sin,cos,min,max,floor,random,PI,hypot,atan2,tan,atan}=Math,TAU=PI*2,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const sm=t=>{t=max(0,min(1,t));return t*t*(3-2*t)},out=t=>1-Math.pow(1-max(0,min(1,t)),3),mx=(a,b,k)=>a+(b-a)*k,back_=t=>{t=max(0,min(1,t));const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
// seconds: when things leave the bowls, when they meet, when the piece goes to its owner
const LIFT=.5,MEET=2.2,HOLD=1.55,GO=.42;
const F=V(0,1.72,1.5),HERO=2.55,MANY=190;
let R=null,ov=null,blend=0,shot=null;
const hue=id=>{const S=SOUL.STONES[id];return new THREE.Color(id==="dust"?0xe0d2ac:id==="infin"?0x9fc0ff:id==="obsid"?0x9fb0ff:id==="celest"?0xffd873:id==="frost"?0x8fdcff:S.c[2])};
const ready=()=>!calm&&lobby&&P&&!playing&&INFUSE._.stations().some(s=>s.k===lobby.place&&(s.k!=="house"||s.z+HERO<-.3&&!blocked(s.x,s.z+HERO,.25)));
function el(){if(ov)return ov;const d=document.createElement("div");d.id="rite";d.hidden=true;d.innerHTML='<i class="rt"></i><i class="rb"></i><div class="rf"></div><div class="rn" role="status"><small></small><b></b><span></span></div><button type="button">Skip</button>';$("stage").append(d);
 d.addEventListener("pointerdown",e=>{if(e.target.tagName!=="BUTTON"){e.preventDefault();e.stopPropagation();skip()}});d.lastChild.onclick=skip;
 addEventListener("keydown",e=>{if(!R||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)skip()},true);return ov=d}
// ---------- things made of light ----------
const add_=o=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide,...o});
const VS="varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
let plane=null,kit=null;
function parts_(){if(kit)return kit;plane=new THREE.PlaneGeometry(2,2);const g=new THREE.BufferGeometry();for(const[n,k]of[["position",3],["s",1],["c",3]])g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(MANY*k),k));
 const pts=new THREE.Points(g,add_({vertexShader:"attribute float s;attribute vec3 c;varying vec3 h;void main(){h=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=s*projectionMatrix[1][1]*190./max(.6,-m.z);}",fragmentShader:"varying vec3 h;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float k=1.-d;gl_FragColor=vec4(h*k*k*.85+vec3(.8)*pow(k,7.),1.);}"}));pts.frustumCulled=false;pts.renderOrder=6;
 // rays turning slowly behind the finished piece
 const rays=new THREE.Mesh(plane,add_({uniforms:{c:{value:new THREE.Color()},k:{value:0},t:{value:0}},vertexShader:VS,fragmentShader:"uniform vec3 c;uniform float k,t;varying vec2 q;void main(){float d=length(q),a=atan(q.y,q.x);float r=.55+.45*sin(a*7.+t*.8);r*=.6+.4*sin(a*11.-t*.55);float f=smoothstep(1.,.12,d);vec3 v=c*(r*f*f*.8+pow(max(0.,1.-d),3.)*.9);gl_FragColor=vec4(v*k,1.);}"}));rays.renderOrder=3;
 // keeps the bright crystal from drowning the piece in front of it
 const dim=new THREE.Mesh(plane,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:0}},vertexShader:VS,fragmentShader:"uniform float k;varying vec2 q;void main(){float d=length(q);gl_FragColor=vec4(.035,.02,.1,smoothstep(1.,.25,d)*k);}"}));dim.renderOrder=5;rays.renderOrder=5.2;
 const ring=()=>{const m=new THREE.Mesh(plane,add_({uniforms:{c:{value:new THREE.Color()},k:{value:0},w:{value:.1}},vertexShader:VS,fragmentShader:"uniform vec3 c;uniform float k,w;varying vec2 q;void main(){float d=length(q),b=smoothstep(w,0.,abs(d-1.+w));gl_FragColor=vec4((c*b+vec3(1.)*pow(b,4.)*.6)*k,1.);}"}));m.renderOrder=5.4;return m};
 return kit={pts,rays,dim,r1:ring(),r2:ring(),white:new THREE.Color(1,1,1),soul:[new THREE.Color(.42,.9,1),new THREE.Color(.74,.52,1)]}}
const wrap=m=>{const g=new THREE.Group();g.add(m);m.traverse(q=>{if(q.isMesh)q.castShadow=false});return g};
const piece=(set,slot,id)=>{const m=gearModel(set,slot,id||undefined);m.rotation.y=0;return wrap(m)},stone=id=>{const g=new THREE.Group();INFUSE.model(g,"gem_"+id);return wrap(g)};
// ---------- start ----------
// o: kind "infuse" {set,slot,old,id,wear,after} or "fuse" {stones,id,jump,after}
function play(o){end(true);const s=INFUSE._.stations().find(s=>s.k===lobby.place),K=parts_(),g=new THREE.Group(),S=SOUL.STONES[o.id],e=el();s.o.add(g);
 const items=o.kind==="infuse"?[{m:piece(o.set,o.slot,o.old),at:V(-.78,1,1.05),z:1.15},{m:stone(o.id),at:V(.78,1,1.05),z:1.35}]:o.stones.map((id,i)=>({m:stone(id),at:[V(-.78,1,1.05),V(.78,1,1.05),V(0,1.15,1.75)][i],z:1.35}));
 for(const i of items){i.a=atan2(i.at.x,i.at.z);i.r=hypot(i.at.x,i.at.z);i.m.position.copy(i.at);i.m.scale.setScalar(.001);g.add(i.m)}
 const won=o.kind==="infuse"?piece(o.set,o.slot,o.id):stone(o.id);won.visible=false;g.add(won);g.add(K.pts,K.dim,K.rays,K.r1,K.r2);
 const p=P.m.position,dx=p.x-s.x,dz=p.z-s.z;
 const c=hue(o.id);K.rays.material.uniforms.c.value.copy(c).lerp(new THREE.Color(SOUL.HUE[S.tier]),.35);for(const r of[K.r1,K.r2]){r.material.uniforms.c.value.copy(c);r.material.uniforms.k.value=0}K.dim.material.uniforms.k.value=K.rays.material.uniforms.k.value=0;
 const fast=o.kind==="infuse"&&o.wear;R={...o,s,g,items,won,c,t:0,n:0,place:lobby,from:[atan2(dx,dz),hypot(dx,dz)],ry:P.m.rotation.y,worn:false,go:MEET+HOLD+(o.jump?.35:0),bits:Array.from({length:MANY},(_,i)=>({k:i/MANY,a:random()*TAU,b:random(),c:random(),d:random()*2-1}))};
 R.len=R.go+(fast?1.75:o.kind==="infuse"?.7:.55);
 // it always starts from the short way round
 const n=e.querySelector(".rn");n.className="rn";n.children[0].textContent=o.kind==="infuse"?S.name:o.jump?"Two tiers up!":SOUL.TIER[S.tier]+" stone";n.children[1].textContent=o.kind==="infuse"?o.name:S.name;n.children[2].textContent=o.kind==="infuse"?o.does:"";n.style.setProperty("--c",SOUL.HUE[S.tier]);
 e.querySelector(".rf").style.setProperty("--c","#"+c.getHexString());e.querySelector(".rf").className="rf";e.hidden=false;void e.offsetWidth;e.className="on";$("stage").classList.add("riting");$("vault").hidden=true;firing=false;if(pet&&pet.m)pet.m.visible=false;blend=blend||.001}
const skip=()=>{if(!R)return;if(R.t<MEET-.02){R.t=MEET-.02;R.n=max(R.n,4)}else end()};
function end(quiet){if(!R)return;const r=R;R=null;wear(r);if(r.g.parent)r.g.parent.remove(r.g);r.g.remove(kit.pts,kit.dim,kit.rays,kit.r1,kit.r2);ov.className="";ov.hidden=true;$("stage").classList.remove("riting");if(P&&P.m)P.m.position.y=0;if(pet&&pet.m)pet.m.visible=true;if(!quiet&&lobby===r.place&&!playing&&r.after)r.after()}
function wear(r){if(r.worn)return;r.worn=true;if(r.wear)r.wear()}
// ---------- every frame ----------
function where(i,t,to){const u=max(0,min(1,(t-LIFT)/(MEET-LIFT))),a=i.a+TAU*2*Math.pow(u,2.1)*(i.a<0?1:1),r=mx(i.r,1.02,sm(u*2.2)),y=mx(i.at.y,1.85,sm(u*1.5))+sin(u*9+i.a)*.06*u;to.set(sin(a)*r,y,cos(a)*r);return to.lerp(F,Math.pow(max(0,(u-.8)/.2),2))}
const q1=V(0,0,0),cl=new THREE.Color();
function tick(dt){if(!R){if(blend>0){blend=max(0,blend-dt*2.6);if(!blend)shot=null}return}
 if(lobby!==R.place||playing||titled||!R.s.o.parent){end(true);blend=0;shot=null;return}
 const r=R,K=kit,t=r.t+=min(dt,.05),cue=[[.06,()=>SFX.play(r.kind==="infuse"?"gear":"gem",{vol:.7})],[.2,()=>SFX.play("gem",{vol:.7,rate:1.1})],[LIFT,()=>{SFX.play("arc_call",{vol:.7,rate:.8});SFX.play("arc_charge",{vol:.45,rate:.55})}],[MEET-.86,()=>SFX.play("arc_charge",{vol:.95})],
  [MEET,()=>{SFX.play("arc_big",{vol:.95});SFX.play("gem_big",{vol:.9});shake=max(shake,.3);J.punch=1;ov.querySelector(".rf").classList.add("on");for(const i of r.items)i.m.visible=false;r.won.visible=true}],
  [MEET+.22,()=>{ov.querySelector(".rn").classList.add("on");if(SOUL.STONES[r.id].tier>2||r.jump)SFX.play("victory",{vol:.55});else SFX.play("found",{vol:.7})}],
  [r.go,()=>{ov.querySelector(".rn").classList.add("off");SFX.play("gem_go",{vol:.8})}],
  [r.go+GO,()=>{if(r.kind!=="infuse")return;const p=P.m.position;if(r.wear){wear(r);SFX.play("gem_hit",{vol:.8});SFX.play("arc_hit",{vol:.7});J.punch=.7;shake=max(shake,.12)}else SFX.play("pickup",{vol:.6})}]];
 while(r.n<cue.length&&t>=cue[r.n][0])cue[r.n++][1]();
 blend=min(1,blend+dt*2.2);
 // the crystal drinks it all in
 const u=max(0,min(1,(t-LIFT)/(MEET-LIFT)));r.s.flash=t<MEET?u*u*.5:max(.1,.8-(t-MEET)*1.2);
 // you walk round to the front and hold out your hands
 const p=P.m.position,w=sm(t/.6);if(t<.7||!r.set_){const[a,d]=r.from,A=a*(1-w),D=mx(d,HERO,w);p.x=r.s.x+sin(A)*D;p.z=r.s.z+cos(A)*D;if(w>=1)r.set_=true;let y=PI-r.ry;y=atan2(sin(y),cos(y));P.m.rotation.y=r.ry+y*w}
 if(r.wear&&t>r.go){const k=sm((t-r.go)/.5);P.m.rotation.y=PI+(.55-PI)*k}
 const cam_=shot?shot.p:q1.set(r.s.x+1,1.5,r.s.z+4),yaw=atan2(cam_.x-r.s.x-F.x,cam_.z-r.s.z-F.z);
 // both pieces: up out of the bowls, round and round, and together
 for(const i of r.items){if(t>=MEET)break;const k=back_((t-.05)/.35),far=1+.25*sin(PI*u);i.m.scale.setScalar(max(.001,k*i.z*far*(1-.35*max(0,(u-.85)/.15))));where(i,t,i.m.position);if(t<LIFT)i.m.position.y=i.at.y+.04*sin(t*6);i.m.rotation.y=yaw+t*1.2+u*u*14}
 if(t>=MEET){const a=t-MEET,G=t-r.go,big=r.kind==="infuse"?1.95:2.05,h=P.m.position;let z=mx(.5,1,back_(a/.4))*big;q1.copy(F);q1.y+=sin(a*2.2)*.035;
  if(G>0){const k=min(1,G/GO),e=k*k;if(r.kind==="infuse"){q1.lerp(V(h.x-r.s.x,.72,h.z-r.s.z),e);q1.y+=sin(k*PI)*.35;z*=1-.78*e}else z*=1-sm(G/.4)}
  r.won.visible=r.kind==="infuse"?G<GO:G<.4;r.won.position.copy(q1);r.won.scale.setScalar(max(.001,z));r.won.rotation.set(.12,yaw+mx(-2.6,.35,out(a/1.1))+sin(a*1.1)*.18,0);
  const on=sm(a/.25)*(1-sm(G/.35));K.rays.material.uniforms.k.value=on*.85;K.rays.material.uniforms.t.value=t;K.dim.material.uniforms.k.value=on*.72;
  [[K.r1,.55,3.1,.09,0],[K.r2,.8,3.8,.05,.07]].forEach(([m,len,size,wd,at],i)=>{let k=(a-at)/len,c=F,s=size;if(r.wear&&G>GO){k=(G-GO-at)/.6;s=1.7;c=null}m.visible=k>0&&k<1;if(!m.visible)return;const e=out(k);if(c)m.position.copy(c);else m.position.set(h.x-r.s.x,.06+i*.5*e,h.z-r.s.z);m.scale.setScalar(max(.01,e*s));if(i===1||!c)m.rotation.set(-PI/2,0,0);else m.rotation.set(0,yaw,0);if(c&&i===1)m.position.y=.14;m.material.uniforms.k.value=(1-k)*(1-k)*1.5;m.material.uniforms.w.value=wd+.12*(1-k)})}
 else K.r1.visible=K.r2.visible=false;
 for(const m of[K.rays,K.dim]){m.visible=t>=MEET;if(m.visible){const d=V(cam_.x-r.s.x,cam_.y,cam_.z-r.s.z).sub(F).normalize();m.position.copy(F).addScaledVector(d,m===K.dim?-.62:-.55);m.rotation.set(0,yaw,0);m.scale.setScalar(m===K.dim?1.5:1.75)}}
 dust(r,t);if(t>=r.len)end()}
function dust(r,t){const A=kit.pts.geometry.attributes,h=P.m.position,hx=h.x-r.s.x,hz=h.z-r.s.z,a=t-MEET,G=t-r.go-GO;
 for(let i=0;i<MANY;i++){const b=r.bits[i];let s=0,x=0,y=-9,z=0;const mixC=k=>{cl.copy(kit.soul[b.c<.5?0:1]).lerp(r.c,k)};
  if(a<0){// from your hands to the crystal, once round it, and in
   const k=(t-LIFT-b.k*(MEET-LIFT-.62))/.62;if(k>0&&k<1){const an=b.d*.5+k*k*4.4*(b.c<.5?1:-1),R_=mx(HERO-.45,.3,sm(k))*(1+.12*sin(k*9+b.a));x=mx(hx+b.d*.25,sin(an)*R_,sm(k*2.4));z=mx(hz-.35,cos(an)*R_,sm(k*2.4));y=mx(.82+b.b*.15,1.2+b.b*1.2,sm(k*1.3))+sin(k*PI)*.25;s=(.16+.16*b.b)*sin(k*PI)}mixC(.15)}
  else if(r.wear&&G>0&&i%2){const k=G/(.75+.45*b.b);if(k<1){const an=b.a+k*3,R_=.35+.55*out(k);x=hx+cos(an)*R_;z=hz+sin(an)*R_;y=.1+b.c*.5+1.25*out(k)*b.b;s=(.12+.14*b.c)*(1-k)}mixC(.9)}
  else{const L=.55+b.b*1.05,k=a/L;if(k<1){const e=.42+out(k)*(.35+1.5*b.c),el_=b.d*1.35;x=F.x+cos(b.a)*cos(el_)*e;y=F.y+sin(el_)*e*.9-.35*k*k;z=F.z+sin(b.a)*cos(el_)*e*.8;s=(.1+.2*b.b)*(1-k)*min(1,.35+a*3)}
   else if(t<r.go+.1){// a few keep circling the finished piece
    if(i%4===0){const an=b.a+t*(1.1+b.b),R_=.62+.22*b.c;x=F.x+cos(an)*R_;y=F.y+b.d*.55+.06*sin(t*2+b.a);z=F.z+sin(an)*R_*.8;s=.1*(.5+.5*sin(t*4+b.a*3))}}
   mixC(b.c<.25?.3:1)}
  A.position.setXYZ(i,x,y,z);A.s.setX(i,s);A.c.setXYZ(i,cl.r,cl.g,cl.b)}
 A.position.needsUpdate=A.s.needsUpdate=A.c.needsUpdate=true}
// hands out to the crystal, then up when the new piece lands on you
function pose(){if(!R||!P)return;const t=R.t,u=P.m.userData;if(!u.arms||u.critter)return;const k=sm((t-.45)/.35)*(1-sm((t-R.go)/.3)),v=R.wear?sm((t-R.go-GO)/.18)*(1-sm((t-R.go-GO-.85)/.3)):0;
 if(k>0||v>0)[0,1].forEach(i=>{const e=u.arms[i].rotation,s=i?1:-1,tr=t<MEET?.03*sin(t*31+i*2):0;e.x=mx(mx(e.x,-1.55+tr,k),-3.05,v);e.z=mx(mx(e.z,s*.22,k),s*.32,v);e.y*=1-max(k,v)});
 if(v>0)P.m.position.y=max(0,sin(min(1,(t-R.go-GO)/.42)*PI))*.32;else if(R.wear)P.m.position.y=0}
// ---------- the camera ----------
// it stays between the two posts of the house in the first town
const KEYS=[[0,[.65,2.35,5.5],[.05,1.2,.9],40],[1.1,[.8,1.85,5],[.05,1.45,.7],40],[MEET-.05,[.95,1.4,4.5],[.05,1.68,.9],36],[MEET+.25,[.7,1.55,4.35],[0,1.6,1.5],36],[MEET+HOLD,[.2,1.62,4.1],[0,1.62,1.5],35]],eyeP=V(0,0,0),eyeL=V(0,0,0);
function path(t,go,worn){let i=0;while(i<KEYS.length-1&&t>=KEYS[i+1][0])i++;const a=KEYS[i],b=KEYS[min(i+1,KEYS.length-1)],k=b===a?1:sm((t-a[0])/(b[0]-a[0]));const p=[0,1,2].map(j=>mx(a[1][j],b[1][j],k)),l=[0,1,2].map(j=>mx(a[2][j],b[2][j],k));let f=mx(a[3],b[3],k);
 if(worn&&t>go){const w=sm((t-go)/.6),d=(t-go)*.12;[1-d*.5,1.05,HERO+2.75-d].forEach((v,j)=>p[j]=mx(p[j],v,w));[0,.78,HERO].forEach((v,j)=>l[j]=mx(l[j],v,w));f=mx(f,37,w)}return[p,l,f]}
function cam_(c){if(R){const s=R.s,[p,l,f]=path(R.t,R.go,!!R.wear);shot={p:V(s.x+p[0],p[1],s.z+p[2]),l:V(s.x+l[0],l[1],s.z+l[2]),f}}if(!shot||!(blend>0))return;const w=sm(blend),tall=c.aspect;
 // upright phones see less to the sides, so the lens opens up
 const f=tall<1.25?atan(tan(shot.f/2*PI/180)*min(1.75,1.25/tall))*360/PI:shot.f,kick=R?J.punch*2.2:0,sx=(random()-.5)*shake*.5,sy=(random()-.5)*shake*.5;
 const q0=c.quaternion.clone(),p0=c.position.clone(),f0=c.fov;c.position.copy(shot.p);c.position.x+=sx;c.position.y+=sy;c.lookAt(shot.l.x+sx,shot.l.y+sy,shot.l.z);c.position.lerpVectors(p0,c.position.clone(),w);c.quaternion.copy(q0.slerp(c.quaternion.clone(),w));c.fov=mx(f0,f-kick,w);c.updateProjectionMatrix()}
return{play,skip,tick,pose,cam:cam_,ready,on:()=>!!R,near:()=>blend>.35,end,_:{at:t=>{if(R){R.t=t;blend=1}},get:()=>R}}})();
