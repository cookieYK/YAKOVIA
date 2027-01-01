"use strict";
// The four bosses of the wilds. Each one is a small stage of its own: a group that sits in the middle of the boss room, turned to face
// whoever the boss is after and scaled to fit. Moves are written in that space: the boss at 0,0, the target straight ahead along z.
// Every player's game works out the effects and its own bruises from the same move, clock and heading, so nothing extra has to be sent.
const makeBossKit=()=>{
const {sin,cos,PI,max,min,abs,hypot,atan2,asin}=Math,TAU=PI*2,SS=.78;
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),seg=(t,a,b)=>clamp((t-a)/(b-a)),ease=x=>x*x*(3-2*x),mix=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a),near0=a=>atan2(sin(a),cos(a));
const scene=new THREE.Group();scene.scale.setScalar(SS);scene.name="boss";
// H: this player, T: who the boss is after, both in stage space. HW: this player in the room. D: how far off the target was when the move began
const H={x:0,z:5,y:0},T={x:0,z:5},HW=new THREE.Vector3();let D=5,flip=1,st={h:false},yaw=0,clock=0,mt=0,move="idle",fired=new Set(),half=false,who=null,fx=[],zones=[],posts=[],idleT=0,lastA=null,lastK="",seen=0,falling=null,opened="",A_=null,host=true,dtNow=0;
const local=o=>scene.worldToLocal(o.getWorldPosition(new THREE.Vector3())),out=(x,z)=>scene.localToWorld(new THREE.Vector3(x,0,z));
// the stage walks about the room with the boss on it. ox, oz: where it stands. rebase moves it under the boss without the boss moving
let ox=0,oz=0,side=1,settle=0,going=0;
const place=()=>{scene.position.set(ox,0,oz);scene.rotation.y=yaw;scene.updateMatrixWorld(true)};
const inRoom=(x,z,m=0)=>{const p=out(x,z);return hypot(p.x,p.z)<7-m};
const reach=(x,z,a)=>{const p=out(x,z),w=a+yaw,ux=sin(w),uz=cos(w),h=p.x*ux+p.z*uz;return max(.3,(-h+Math.sqrt(max(0,h*h-(p.x*p.x+p.z*p.z)+49)))/SS)};
const rebase=(x,z,keys=[["x","z"]])=>{const S=who.S,p=out(x,z),d=hypot(p.x,p.z),k=min(1,who.roam/(d||1)),a=out(0,0);ox=p.x*k;oz=p.z*k;place();const b=scene.worldToLocal(a);for(const[i,j]of keys){S[i]+=b.x;S[j]+=b.z}settle=.6};
const face_=new THREE.Matrix4(),UP=new THREE.Vector3(0,1,0),aimAt=(g,t)=>g.quaternion.setFromRotationMatrix(face_.lookAt(t,g.position,UP));
// a light would make every surface in the room be made again, so the glow is only in the colours
const dimLight=c=>{const o=new THREE.Object3D();o.color=new THREE.Color(c);o.intensity=1;return o};
// ---------- life: weight, backs that bend, and never quite standing still ----------
// pulls a pose toward where it should be. With weight it leaves quickly, goes a little past and settles. how(name): [speed, damping] for weight, or a plain rate
const VEL=new Map(),heft=(S,t,dt,how)=>{let m=VEL.get(S);if(!m)VEL.set(S,m={V:{},L:{}});const{V,L}=m,h=dt/2;for(const n in t){const c=how(n),g=t[n];if(typeof c==="number"){S[n]=mix(S[n],g,1-Math.exp(-dt*c));V[n]=0}else{if(S[n]===g&&L[n]!==g)V[n]=0;let v=V[n]||0,x=S[n];for(let i=0;i<2;i++){v+=((g-x)*c[0]*c[0]-2*c[1]*c[0]*v)*h;x+=v*h}V[n]=v;S[n]=x}L[n]=S[n]}};
const kick=(S,n,v)=>{const m=VEL.get(S);if(m)m.V[n]=(m.V[n]||0)+v};
// how a body is really moving through the room: forward, sideways, turning, and speeding up
const sense=()=>{let p=null,h=0,slow=0;const o={fwd:0,side:0,turn:0,surge:0,vx:0,vz:0,up:0,step(g,dt){g.updateWorldMatrix(true,false);const e=g.matrixWorld.elements,x=e[12],y=e[13],z=e[14],a=atan2(e[8],e[10]);if(p&&dt>.001&&hypot(x-p[0],z-p[1])<1.5){const vx=(x-p[0])/dt,vz=(z-p[1])/dt,k=1-Math.exp(-dt*11);o.vx=mix(o.vx,vx,k);o.vz=mix(o.vz,vz,k);o.fwd=clamp(o.vx*sin(a)+o.vz*cos(a),-9,9);o.side=clamp(o.vx*cos(a)-o.vz*sin(a),-9,9);o.turn=mix(o.turn,clamp(near0(a-h)/dt,-5,5),k);o.up=mix(o.up,clamp((y-p[2])/dt,-9,9),k);slow=mix(slow,o.fwd,1-Math.exp(-dt*3));o.surge=o.fwd-slow}p=[x,z,y];h=a;return o}};return o};
// the hips trail a turn, the chest leads it. b, at: bones and where they rest. BM: where the hips are
const torso=()=>{const s=[[60,8],[80,8],[70,7]].map(([k,c])=>{let x=0,v=0;return(g,dt)=>{for(let i=0;i<2;i++){v+=(k*(g-x)-c*v)*dt/2;x+=v*dt/2}return x}}),SM=new THREE.Matrix4(),CM=new THREE.Matrix4(),R=new THREE.Matrix4(),E=new THREE.Euler(),q=new THREE.Quaternion();
 const about=(M,p,x,y,z)=>{E.set(x,y,z);R.makeRotationFromEuler(E);R.setPosition(p.x,p.y,p.z);M.multiply(R);R.makeTranslation(-p.x,-p.y,-p.z);return M.multiply(R)};
 return{C:CM,bend(BM,b,at,dt,yaw_,pitch,roll){const y=s[0](clamp(yaw_,-.62,.62),dt),x=s[1](clamp(pitch,-.4,.4),dt),z=s[2](clamp(roll,-.3,.3),dt);about(BM,at("hips"),-x*.25,-y*.3,-z*.5);SM.copy(BM);about(SM,at("spine"),x*.55,y*.65,z*.6);CM.copy(SM);about(CM,at("chest"),x*.5,y*.65,z*.6);for(const[n,M]of[["hips",BM],["spine",SM],["chest",CM]]){b[n].position.copy(at(n)).applyMatrix4(M);b[n].quaternion.copy(q.setFromRotationMatrix(M))}}}};
// which feet are up: rocks the body as it walks
const gait=l=>{const a=l.map(q=>q.t<1?sin(q.t*PI):0);return{roll:(a[1]+a[3]-a[0]-a[2])*.5,pitch:(a[0]+a[1]-a[2]-a[3])*.5,all:a[0]+a[1]+a[2]+a[3]}};
// small things to do between attacks, one after another. Each: [seconds, what to do with (pose, 0..1, strength, just started)]
const fidgets=(list,lo=.25,hi=1)=>{let c=null,t=0,w=rnd(.1,.6),last=null;return(P,dt,on)=>{if(!on){c=null;w=rnd(.05,.4);return}if(!c){if((w-=dt)>0)return;const l=list.filter(f=>f!==last&&(!f[2]||f[2]()));if(!l.length)return;c=last=l[Math.random()*l.length|0];t=0}const first=t===0;t+=dt;const q=min(1,t/c[0]);c[1](P,q,ease(clamp(min(q,1-q)*5)),first,t);if(q>=1){c=null;w=rnd(lo,hi)}}};
// a chain of joints that each follow the one before
const follow=n=>{const y=Array(n).fill(0),x=Array(n).fill(0);return{y,x,step(a,b,dt,rate=13){const k=1-Math.exp(-dt*rate);for(let i=n-1;i>0;i--){y[i]=mix(y[i],y[i-1]*1.04,k);x[i]=mix(x[i],x[i-1],k)}y[0]=mix(y[0],a,k);x[0]=mix(x[0],b,k)}}};
// ---------- sound ----------
const sound=f=>{if(SFX.out())try{f(ac,ac.currentTime)}catch(e){}};
const boomS=(f=80,d=.4,v=.5)=>{if(f<130&&v>=.35&&d<1.2)SFX.play("boom",{gap:.12,vol:v*1.15,rate:max(.65,min(1.5,f/72))});sound((a,t)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(f*1.8,t);o.frequency.exponentialRampToValueAtTime(f*.5,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(SFX.out());o.start(t);o.stop(t+d)})};
const hiss=(d=.3,f=900,v=.2,to=f)=>{if(d>=.6&&v>=.3)SFX.play(f>1300?"gust":"fire",{vol:v*1.5,rate:max(.5,min(1.4,.8/d))});else if(v>=.3)SFX.play(f>2500?"ice":"swing_big",{vol:v*1.6,rate:max(.6,min(1.3,.3/d))});sound((a,t)=>{const n=a.createBufferSource(),b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;n.buffer=b;const q=a.createBiquadFilter();q.type="bandpass";q.frequency.setValueAtTime(f,t);q.frequency.linearRampToValueAtTime(to,t+d);const g=a.createGain();g.gain.setValueAtTime(v,t);g.gain.linearRampToValueAtTime(0,t+d);n.connect(q).connect(g).connect(SFX.out());n.start(t)})};
const croak=(f=62,d=.7,v=.3)=>SFX.play("croak",{vol:min(1.2,v*1.9),rate:max(.6,min(2,f/64))});
// ---------- effects ----------
const glowM=(c,o=.8,floor)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,...(floor?{clippingPlanes:INSIDE}:{})});
const add=(m,dur,tick,end)=>{scene.add(m);const e={m,t:0,dur,tick,end};fx.push(e);return e};
const drop=e=>{scene.remove(e.m);e.m.traverse(o=>{if(o.userData.own){o.geometry.dispose();o.material.dispose()}else if(o.geometry&&o.geometry.type==="BoxGeometry")o.geometry.dispose()})};
const own=(g,m)=>{const q=new THREE.Mesh(g,m);q.userData.own=true;return q};
const bits=(n,x,y,z,c,sp=3,up=3,s=.14)=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.4,1)*sp,vy=rnd(.4,1)*up,m=cube(s,s,s,x,y,z,Array.isArray(c)?c[i%c.length]:c,1),k=rnd(.6,1.4);add(m,rnd(.4,.8),(e,d,q)=>{m.position.set(x+cos(a)*v*e.t,max(.05,y+vy*e.t-6*e.t*e.t),z+sin(a)*v*e.t);m.rotation.set(e.t*6,e.t*5,0);m.scale.setScalar(k*(1-q))})}};
const lane=(x,z,a,len,w,secs)=>{const m=own(new THREE.PlaneGeometry(w,len),glowM(0xff5d7a,.4,1)),g=new THREE.Group();m.rotation.x=-PI/2;m.position.z=len/2;g.add(m);g.position.set(x,.07,z);g.rotation.y=a;add(g,secs,(e,d,q)=>{m.material.opacity=.25+.3*q+.1*sin(e.t*22)})};
const disc=(x,z,r,secs,c=0xff5d7a)=>{const g=new THREE.Group(),a=own(new THREE.RingGeometry(r*.93,r,48),glowM(c,.9,1)),b=own(new THREE.CircleGeometry(r,48),glowM(c,.3,1));g.add(a,b);g.rotation.x=-PI/2;g.position.set(x,.07,z);add(g,secs,(e,d,q)=>b.scale.setScalar(max(.01,q)))};
const ring=(x,z,c=0xffb35a,v=5)=>{const p=out(x,z);ringOut(p.x,p.z,v,c)};
// the same look, but it does nothing: for entrances
const wave=(x,z,c)=>{const m=own(new THREE.RingGeometry(.86,1,56),glowM(c,.8,1));m.rotation.x=-PI/2;m.position.set(x,.08,z);add(m,.7,(e,d,q)=>{m.scale.setScalar(1+6*(1-(1-q)**2));m.material.opacity=.8*(1-q)})};
// ---------- what hurts: only ever this player, each in their own game ----------
const ouch=()=>{if(!falling)hurt(TOUGH.BOSS)},inDisc=(x,z,r,low=.6)=>hypot(H.x-x,H.z-z)<r+.15&&H.y<low;
const inLane=(x,z,a,len,w,low=9)=>{const dx=H.x-x,dz=H.z-z,f=dx*sin(a)+dz*cos(a),s=dx*cos(a)-dz*sin(a);return f>-.4&&f<len+.3&&abs(s)<w/2+.12&&H.y<low};
const inLine=(p,e,r,low=.55)=>{const x=e.x-p.x,z=e.z-p.z,k=clamp(((H.x-p.x)*x+(H.z-p.z)*z)/(x*x+z*z||1));return hypot(H.x-p.x-x*k,H.z-p.z-z*k)<r+.15&&H.y<low};
// burning or sticky ground that stays for a while
const zone=(x,z,r,secs)=>zones.push({x,z,r,t:.15,end:secs});
const glob=(from,x,z,secs)=>{const m=new THREE.Group(),b=part(m,.55,.5,.55,0,0,0,0x6fdc6a,true,.2);part(m,.2,.2,.2,.1,.15,.2,0xc9ffb0,false);disc(x,z,.95,secs);add(m,secs,(e,d,q)=>{m.position.set(mix(from.x,x,q),mix(from.y,.2,q)+sin(q*PI)*2.4,mix(from.z,z,q));m.rotation.x=e.t*7},()=>{boomS(150,.2,.3);hiss(.35,1400,.2,500);bits(9,x,.2,z,[0x6fdc6a,0xc9ffb0],2.4,3);if(inDisc(x,z,.9,1.2))ouch();zone(x,z,.62,3);
  const p=new THREE.Group();for(let i=0;i<6;i++){const a=i*1.257+x,w=i?.78+.16*sin(i*2.3+z):1.24,m=sculpt(p,[[0,w,w*.94],[.05,w*.92,w*.86],[.08,w*.6,w*.56]],i?cos(a)*.42:0,.012+i*.002,i?sin(a)*.38:0,0x57c25a,false);m.material=CAST.gel(0x57c25a,.8);m.castShadow=false}add(p,3.2,(e,d,q)=>{p.position.set(x,0,z);const s=min(1,e.t*7)*(1-seg(q,.75,1));p.scale.set(max(.01,s),1,max(.01,s));if(Math.random()<d*5){const w=cube(.09,.09,.09,0,0,0,0xc9ffb0,1),a=rnd(0,TAU),r=rnd(0,.6);add(w,.6,(h,_,k)=>{w.position.set(x+cos(a)*r,.1+h.t*.9,z+sin(a)*r);w.scale.setScalar(1-k)})}})})};
const flame=(x,z,secs,c,y=0)=>{const s=rnd(.55,1);return BEAST.field.add({x,y,z,s,g:1,dur:secs*rnd(.75,1),c,dx:rnd(-.12,.12)})};
// a soft round glow that always faces the camera
const GLOW=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.35,"rgba(255,255,255,.45)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const halo=(c,s,o=.8)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:c,opacity:o,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.setScalar(s);return m};
const fireball=(from,x,y,z,secs,c)=>{const m=new THREE.Group(),core=own(new THREE.IcosahedronGeometry(.2,2),new THREE.MeshBasicMaterial({color:0xfff6da})),hal=halo(c,2.2,.75);m.add(core,hal);disc(x,z,.95,secs,c);const d=new THREE.Vector3(from.x-x,from.y-y,from.z-z).normalize(),Q=[1.15,.85,.7].map((s,i)=>BEAST.field.add({hold:1,dur:secs+1,s,c,dx:d.x+[0,.22,-.2][i],dy:d.y+[0,.16,.1][i],dz:d.z}));
 add(m,secs,(e,dt,q)=>{m.position.set(mix(from.x,x,q),mix(from.y,y,q),mix(from.z,z,q));core.scale.setScalar(1+.15*sin(e.t*40));for(const f of Q){f.x=m.position.x;f.y=m.position.y;f.z=m.position.z}if(Math.random()<dt*40)BEAST.field.add({x:f0(m.position.x),y:f0(m.position.y),z:f0(m.position.z),s:rnd(.3,.5),dur:.4,c,vy:.8})},()=>{for(const f of Q)f.dead=1;boomS(110,.3,.45);hiss(.25,500,.3,150);quake(.1);boom(x,z,c);if(inDisc(x,z,.95,1.2))ouch();zone(x,z,.6,1.2)})},f0=v=>v+rnd(-.12,.12);
// a burst: a flash, a ring of tongues thrown outward, and embers
const boom=(x,z,c,s=1)=>{const h=halo(c,1,1);h.position.set(x,.3,z);add(h,.28,(e,d,q)=>{h.scale.setScalar((2.4+q*3)*s);h.material.opacity=1-q});for(let i=0;i<9;i++){const a=i/9*TAU+rnd(0,.4);BEAST.field.add({x:x+sin(a)*.45*s,y:.05,z:z+cos(a)*.45*s,dx:sin(a)*.8,dz:cos(a)*.8,s:rnd(.8,1.3)*s,dur:rnd(.45,.7),c});flame(x+sin(a)*.55*s,z+cos(a)*.55*s,1.5,c)}bits(10,x,.3,z,[c,0xffe7a0,0xffffff],4,3.6,.09)};
// a beam between two points, kept and moved each frame
const makeBeam=(c,r)=>{const k=new THREE.Color(c),up=p=>k.clone().setRGB(Math.pow(k.r,p),Math.pow(k.g,p),Math.pow(k.b,p)).getHex();let s=null;const mat={color:{setHex(h){k.setHex(h);if(s)s.col(h,up(.5),0xffffff)}}};return{mat,set(f,t,q=1){s=s||BEAST.stream([c,up(.5),0xffffff]);s.set(f,t,r*(1.15+.1*sin(clock*70))*q)},hide(){if(s)s.hide()}}};
// a beam that meets the floor at x, z and runs on along it to the wall. The part on the floor is the part to jump
const floorBeam=(c,r)=>{const a=makeBeam(c,r),b=makeBeam(c,r*.95),p=new THREE.Vector3(),e=new THREE.Vector3();return{mat:{color:{setHex(h){a.mat.color.setHex(h);b.mat.color.setHex(h)}}},hide(){a.hide();b.hide()},
 set(f,x,z,q,col){const l=hypot(x-f.x,z-f.z)||1,ux=(x-f.x)/l,uz=(z-f.z)/l,far=reach(x,z,atan2(ux,uz));p.set(x,.12,z);e.set(x+ux*far,.12,z+uz*far);a.set(f,p,q);b.set(p,e,q);if(q>.8&&inLine(p,e,.34))ouch();
  for(let i=0;i<2;i++)if(Math.random()<.7){const k=rnd(0,far);flame(x+ux*k+rnd(-.2,.2),z+uz*k+rnd(-.2,.2),.9,col)}}}};
const chest=(x0,z0)=>{const list=[()=>{const g=new THREE.Group();part(g,.9,.45,.6,0,.23,0,0xb06a34);sculpt(g,[[0,.92,.62],[.12,.9,.58],[.22,.8,.4]],0,.46,0,0xb06a34);part(g,.94,.08,.64,0,.45,0,0xffc857,false);part(g,.16,.2,.06,0,.42,.33,0xffc857);return g},
 ()=>{const g=new THREE.Group();part(g,.42,.36,.38,0,.3,0,0xf1e3bd);part(g,.3,.15,.3,0,.08,.02,0xf1e3bd);for(const k of[-1,1])part(g,.1,.12,.02,k*.1,.3,.2,0x1d1626,false);return g},
 ()=>{const g=new THREE.Group();const w=makeWeapon("sword2",0x5ff5e0);w.position.set(0,.06,-.3);g.add(w);return g},()=>{const g=new THREE.Group();part(g,.22,.34,.22,0,.2,-.04,0x94643a);part(g,.22,.14,.36,0,.07,.04,0x47301f);return g}];
 list.forEach((f,i)=>{const m=f(),x=[0,-1.7,1.6,2.6][i],z=[4.2,3.5,3.9,3][i];add(m,99,e=>{const t=e.t-i*.16,q=clamp(t/.8);m.visible=t>0;m.position.set(x*q,mix(1.4,0,q)+sin(q*PI)*1.8,mix(1.6,z,q));m.rotation.set(q<1?t*9:0,q<1?t*4:[0,.6,1,-.7][i],0)})})};
// ---------- moves ----------
// things that happen once at a set time. If you join late, what is long past is left out
const once=(k,t,f)=>{if(mt>=t&&!fired.has(k)){fired.add(k);if(mt-t<.4)f()}},quake=v=>{shake=max(shake,v);WRECK.hit(v)},val=(v,...a)=>typeof v==="function"?v(...a):v;
const BEAST=(()=>{
const T=new THREE.Vector3();
// ---------- detail tile: red = light and dark, green = height, blue = crack lines ----------
const pow_=x=>x*x,tiles={};const tile=kind=>{if(tiles[kind])return tiles[kind];const N=256,c=document.createElement("canvas");c.width=c.height=N;const x=c.getContext("2d"),I=x.createImageData(N,N),D=I.data;let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const P=[];const G=7;for(let i=0;i<G;i++)for(let j=0;j<G;j++)P.push([(i+.15+r()*.7)/G,(j+.15+r()*.7)/G]);const crack=(u,v)=>{let a=9,b=9;for(const[p,q]of P){let dx=Math.abs(u-p),dy=Math.abs(v-q);dx=min(dx,1-dx);dy=min(dy,1-dy);const d=dx*dx+dy*dy;if(d<a){b=a;a=d}else if(d<b)b=d}return Math.sqrt(b)-Math.sqrt(a)};
 const strokes=[];for(let i=0;i<420;i++)strokes.push([r(),r(),.05+r()*.09,.006+r()*.008,r()]);const F=new Float32Array(N*N).fill(.5);
 if(kind==="fur")for(const[u,v,l,w,t]of strokes)for(let k=0;k<l*N;k++){const q=k/(l*N),X=(u+.05*sin(q*2+t*6)*l*3)*N,Y=(v+q*l)*N,W=max(1,w*N*(1-q));for(let e=-W;e<=W;e++){const px=((X+e|0)%N+N)%N,py=((Y|0)%N+N)%N;F[py*N+px]=.3+.7*t*(1-abs(e)/W*.5)*(1-q*.3)}}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N,v=j/N,k=(j*N+i)*4;let a,h;if(kind==="scale"){const n=8;let best=0,ht=0;for(let row=-1;row<=1;row++){const R=Math.floor(v*n)+row,ou=(((R%2)+2)%2)*.5,cu=Math.floor(u*n+ou),du=u*n+ou-cu-.5,dv=v*n-R,d=hypot(du*1.05,(dv-.45)*.78);if(dv>=0&&d<.62){const z=dv*.6+(1-d);if(z>best){best=z;ht=clamp(1-Math.pow(d/.62,3))*(.55+.45*(1-dv/1.2));}}}h=ht;a=.35+.65*ht}else{h=F[j*N+i];a=.25+.75*h}
  const w=.006+.016*pow_(.5+.5*sin(u*TAU*2+1)*sin(v*TAU*3)),cr=1-clamp(crack(u,v)/w);D[k]=a*255;D[k+1]=h*255;D[k+2]=cr*255;D[k+3]=255}
 x.putImageData(I,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;return tiles[kind]=t};
const bytes=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
const geo=B=>{if(B.geo)return B.geo;const b=bytes(B.data),n=B.nv;let o=0;const take=(A,len)=>{const a=new A(b,o,len);o+=Math.ceil(a.byteLength/4)*4;return a},q=take(Uint16Array,n*3),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=q[i]*B.sc+B.mn[i%3];const g=new THREE.BufferGeometry(),at=(k,a,s,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,s,z));
 at("position",p,3);at("normal",take(Int8Array,n*3),3,true);at("color",take(Uint8Array,n*3),3,true);at("aM",take(Uint8Array,n*4),4,true);at("skinIndex",take(Uint8Array,n*4),4);at("skinWeight",take(Uint8Array,n*4),4,true);g.setIndex(new THREE.BufferAttribute(take(B.wide?Uint32Array:Uint16Array,B.ni),1));B.data=null;return B.geo=g};
const HEAD="uniform sampler2D tTile;uniform vec3 uGlow,uRim;uniform float uHeat,uScale,uFlash,uTime,uFade;uniform vec3 uThroat;varying vec3 vRest;varying vec3 vRestN;varying vec4 vM;\n";
// skin(B, {tile, scale, bump, glow, rim}) -> {mesh, bones, u}
const skin=(B,o)=>{const g=geo(B),names=Object.keys(B.bones),bones=names.map(()=>new THREE.Bone()),by={};names.forEach((n,i)=>{const[p,x,y,z]=B.bones[n],b=bones[i];by[n]=b;b.name=n;b.userData.rest=new THREE.Vector3(x,y,z);const q=p?B.bones[p]:[0,0,0,0];b.position.set(x-q[1],y-q[2],z-q[3]);b.userData.at=b.position.clone()});
 const root=new THREE.Group();names.forEach((n,i)=>{const p=B.bones[n][0];(p?by[p]:root).add(bones[i])});
 const u={tTile:{value:tile(o.tile)},uGlow:{value:new THREE.Color(o.glow)},uRim:{value:new THREE.Color(o.rim)},uHeat:{value:1},uScale:{value:o.scale||2.2},uFlash:{value:0},uTime:{value:0},uFade:{value:1},uThroat:{value:new THREE.Vector3(0,1,0)}};
 const m=new THREE.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.8});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader="attribute vec4 aM;varying vec3 vRest;varying vec3 vRestN;varying vec4 vM;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvRest=position;vRestN=normal;vM=aM;");
  s.fragmentShader=HEAD+s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
   vec3 bw=pow(abs(vRestN),vec3(4.));bw/=bw.x+bw.y+bw.z;vec3 rp=vRest*uScale;
   vec3 tl=texture2D(tTile,vec2(-rp.z,-rp.y)).rgb*bw.x+texture2D(tTile,vec2(rp.x,rp.z)).rgb*bw.y+texture2D(tTile,vec2(rp.x,-rp.y)).rgb*bw.z;
   vec3 rc=vRest*uScale*.42;float ck=texture2D(tTile,rc.zy).b*bw.x+texture2D(tTile,rc.xz).b*bw.y+texture2D(tTile,rc.xy).b*bw.z;
   float dt=vM.y;diffuseColor.rgb*=mix(1.,.62+.62*tl.r,dt);float lit=vM.x>.95?1.:ck*smoothstep(.05,.5,vM.x)*1.3;diffuseColor.rgb*=1.-.75*clamp(ck*vM.x*3.,0.,1.);`)
  .replace("#include <roughnessmap_fragment>","float roughnessFactor=mix(.95,.22,vM.z);")
  .replace("#include <emissivemap_fragment>",`float pul=.78+.22*sin(uTime*2.6+vRest.z*5.+vRest.y*4.);totalEmissiveRadiance+=uGlow*lit*uHeat*pul*1.5;
   float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);totalEmissiveRadiance+=uRim*fr*(.35+.65*clamp(vRestN.y+.4,0.,1.))*uFade;totalEmissiveRadiance+=vec3(uFlash);if(abs(vM.w-.25)<.01)totalEmissiveRadiance+=diffuseColor.rgb*.38;totalEmissiveRadiance+=uGlow*(1.+tl.g*.8)*uThroat.x*exp(-pow((vRest.y-uThroat.y)*3.6,2.))*smoothstep(.3,.62,vRest.z)*smoothstep(-.15,.75,vRestN.z-vRestN.y*.35);`)};
 m.customProgramCacheKey=()=>"beast";
 const mesh=new THREE.SkinnedMesh(g,m);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;const sk=new THREE.Skeleton(bones,bones.map(b=>new THREE.Matrix4().makeTranslation(-b.userData.rest.x,-b.userData.rest.y,-b.userData.rest.z)));root.add(mesh);mesh.bind(sk,new THREE.Matrix4());
 const om=new THREE.MeshBasicMaterial({color:o.ink||0x1d1626,side:THREE.BackSide,skinning:true});om.onBeforeCompile=s=>{s.vertexShader="attribute vec4 aM;\n"+s.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position+normal*"+(o.line||.0085)+"*(1.-aM.w);")};om.customProgramCacheKey=()=>"beastline"+(o.line||0);const ol=new THREE.SkinnedMesh(g,om);ol.frustumCulled=false;ol.bind(sk,new THREE.Matrix4());root.add(ol);
 return{root,mesh,line:ol,bones:by,u,sk}};
// ---------- eyes: a wet ball with an iris that glows, a slit or round pupil, and lids ----------
const eyeGeo=new THREE.SphereGeometry(1,18,14),lidGeo=new THREE.SphereGeometry(1.1,16,8,0,TAU,0,PI/2);
const eye=(bone,p,r,k,o)=>{const at=bone.userData.rest,g=joint(bone,p[0]-at.x,p[1]-at.y,p[2]-at.z);g.scale.setScalar(r);const base=new THREE.Group();base.rotation.set(0,k*(o.out??.5),0);g.add(base);
 const u={uA:{value:new THREE.Color(o.iris)},uB:{value:new THREE.Color(o.rimC)},uSl:{value:o.slit??.22},uH:{value:o.tall??.62},uDim:{value:1},uP:{value:1}};
 const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:"varying vec3 q,n;void main(){q=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`uniform vec3 uA,uB;uniform float uSl,uDim,uP,uH;varying vec3 q,n;void main(){vec2 e=q.xy;float d=length(e);vec3 c=vec3(.05,.03,.06);if(q.z>0.){float a=atan(e.y,e.x);float iris=smoothstep(.86,.8,d);vec3 ic=mix(uA,uB,smoothstep(.25,.85,d));ic*=.85+.25*sin(a*17.)*smoothstep(.2,.7,d);ic*=mix(1.,.55,smoothstep(.1,.8,e.y));c=mix(c,ic,iris);float pw=uSl*uP;float pu=smoothstep(1.,.8,length(vec2(e.x/pw,e.y/uH)));c=mix(c,vec3(.03,.01,.03),pu*iris);float hl=smoothstep(.2,.14,length(e-vec2(.28,.34)));c+=hl*.95;}c*=uDim;gl_FragColor=vec4(c,1.);}`});
 const ball=new THREE.Mesh(eyeGeo,m);base.add(ball);const lm=new THREE.MeshStandardMaterial({color:o.lid,roughness:.8}),up=new THREE.Mesh(lidGeo,lm),lo=new THREE.Mesh(lidGeo,lm);base.add(up,lo);const E={g,ball,up,lo,u,open:1,anger:o.anger??.3,k};
 // open 1..0, look = [side, up]
 E.set=(open,lx=0,ly=0)=>{up.rotation.set(mix(.95,-.5,open),0,k*E.anger*open,'ZXY');lo.rotation.set(PI-mix(-.25,-.8,open),0,k*E.anger*.35*open,'ZXY');ball.rotation.set(-ly,lx,0)};E.set(1);return E};
// ---------- flames: one draw call for every flame on a creature ----------
const flames=(list,colours)=>{const n=list.length,q=new THREE.PlaneGeometry(1,1,1,1).translate(0,.5,0),g=new THREE.InstancedBufferGeometry();g.index=q.index;g.setAttribute("position",q.attributes.position);g.setAttribute("uv",q.attributes.uv);const pos=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3),dir=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),ph=new THREE.InstancedBufferAttribute(new Float32Array(list.map(()=>Math.random()*20)),1);g.setAttribute("iP",pos);g.setAttribute("iD",dir);g.setAttribute("iH",ph);g.instanceCount=n;
 const u={uT:{value:0},uA:{value:new THREE.Color(colours[0])},uB:{value:new THREE.Color(colours[1])},uC:{value:new THREE.Color(colours[2])},uK:{value:1}};
 const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec3 iP;attribute vec4 iD;attribute float iH;varying vec2 v;varying float h;void main(){v=uv;h=iH;vec4 c=viewMatrix*vec4(iP,1.);vec3 up=normalize((viewMatrix*vec4(iD.xyz,0.)).xyz+vec3(0.,0.,.0001));vec3 sd=normalize(cross(up,normalize(-c.xyz)));vec3 q=c.xyz+sd*position.x*iD.w*.95+up*(position.y-.16)*iD.w*1.7;q+=normalize(-c.xyz)*.06;gl_Position=projectionMatrix*vec4(q,1.);}`,
 fragmentShader:`uniform float uT,uK;uniform vec3 uA,uB,uC;varying vec2 v;varying float h;float H(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
 void main(){float t=uT*1.5+h;vec2 p=vec2(v.x*2.-1.,v.y);float w=N(vec2(p.x*1.4+h,p.y*2.6-t*2.1))-.5,w2=N(vec2(p.x*3.+h*2.,p.y*5.-t*3.6))-.5;p.x+=(w*.85+w2*.35)*p.y*1.25;float body=sqrt(max(p.y,0.))*1.9*(1.-p.y)*(1.-.35*p.y);float e=body-abs(p.x)*1.32+w2*.22*p.y-.05;if(p.y<.12)e=min(e,(.18-length(vec2(p.x*.55,p.y-.16)))*2.4+.1);if(e<.0)discard;
 float k=e*(1.25-p.y*.75);vec3 c=mix(uA*.62,uA,smoothstep(.0,.09,k));c=mix(c,uB,smoothstep(.17,.23,k));c=mix(c,uC,smoothstep(.42,.5,k));gl_FragColor=vec4(c,smoothstep(.0,.035,e)*uK);}`});
 const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=2;const W=new THREE.Vector3(),Q=new THREE.Quaternion(),D=new THREE.Vector3(),Sx=new THREE.Vector3();
 return{mesh,u,list,update(){u.uT.value=clock;list.forEach((f,i)=>{f.bone.updateWorldMatrix(true,false);f.bone.matrixWorld.decompose(W,Q,Sx);D.set(...f.p).sub(f.bone.userData.rest);D.applyMatrix4(f.bone.matrixWorld);pos.setXYZ(i,D.x,D.y,D.z);if(!f.v)f.v=D.clone();T.copy(D).sub(f.v);f.v.lerp(D,1-Math.pow(.75,FR));D.set(...f.d).applyQuaternion(Q);D.y+=.8;D.addScaledVector(T,-5).normalize();dir.setXYZW(i,D.x,D.y,D.z,f.s*Sx.x*(f.k??1)*u.uK.value)});pos.needsUpdate=dir.needsUpdate=true}}};
// ---------- legs: two bones reaching for a planted foot. Feet stay put until the body has moved on, then step ----------
const X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3(),MA=new THREE.Matrix4(),QA=new THREE.Quaternion(),QB=new THREE.Quaternion();
const frame=(d,pole,q)=>{Y.copy(d).normalize();Z.copy(pole).addScaledVector(Y,-pole.dot(Y)).normalize();X.crossVectors(Y,Z);MA.makeBasis(X,Y,Z);return q.setFromRotationMatrix(MA)};
const leg=(M,names,toe,poleZ)=>{const[u,l,f]=names.map(n=>M.bones[n]),A=u.userData.rest,Bq=l.userData.rest,C=f.userData.rest,L1=A.distanceTo(Bq),L2=Bq.distanceTo(C),pole=new THREE.Vector3(0,0,poleZ),q1=frame(X.copy(Bq).sub(A).clone(),pole,new THREE.Quaternion()).clone().invert(),q2=frame(C.clone().sub(Bq),pole,new THREE.Quaternion()).clone().invert();
 const off=C.clone().sub(new THREE.Vector3(toe[0],0,toe[2])),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),d=new THREE.Vector3(),n=new THREE.Vector3(),qf=new THREE.Quaternion();
 return{u,l,f,home:new THREE.Vector3(toe[0],0,toe[2]),hipRest:A,plant:null,t:1,from:new THREE.Vector3(),
 // hip and foot are given in creature space; roll tips the foot, yaw turns it
 solve(hip,foot,roll=0,yaw=0,bend=0){qf.setFromEuler(new THREE.Euler(roll,yaw,0,"YXZ"));a.copy(hip);c.copy(off).applyQuaternion(qf).add(foot);d.copy(c).sub(a);let D=d.length();const mx=(L1+L2)*.996;if(D>mx){c.copy(a).addScaledVector(d,mx/D);d.copy(c).sub(a);D=mx}D=max(D,abs(L1-L2)+.01);const ca=(L1*L1+D*D-L2*L2)/(2*L1*D),h=L1*Math.sqrt(max(0,1-ca*ca));n.copy(pole);n.x+=bend;n.applyQuaternion(QB.setFromAxisAngle(Y.set(0,1,0),yaw));const dn=d.clone().normalize();n.addScaledVector(dn,-n.dot(dn)).normalize();b.copy(a).addScaledVector(dn,L1*ca).addScaledVector(n,h);
  const P=n.clone();u.position.copy(a);u.quaternion.copy(frame(b.clone().sub(a),P,QA)).multiply(q1);l.position.copy(b);l.quaternion.copy(frame(c.clone().sub(b),P,QA)).multiply(q2);f.position.copy(c);f.quaternion.copy(qf)}}};
// feet: each stays where it was put down; when the body has moved on, it lifts and catches up. Opposite corners go together
const feet=(legs,root,K,dt,o)=>{K*=SS;const inv=o.inv||(o.inv=new THREE.Matrix4());root.updateWorldMatrix(true,false);inv.copy(root.matrixWorld).invert();legs.forEach((L,i)=>{const want=L.want||(L.want=new THREE.Vector3()),w=L.world||(L.world=new THREE.Vector3()),up=o.air?o.air[i]:0;want.copy(L.home);if(o.spread)want.x*=o.spread;want.applyMatrix4(root.matrixWorld);const free=up>.02||want.y>.16*K;
 if(!L.plant){L.plant=want.clone();L.plant.y=0;w.copy(L.plant)}if(o.paw&&o.paw[0]===i&&L.t>=1){const e=root.matrixWorld.elements,a=atan2(e[8],e[10]),q=o.paw[1]*TAU*o.paw[2],f=(.16+.2*sin(q))*K,y=max(0,cos(q))*.2*K;w.set(L.plant.x+sin(a)*f,y,L.plant.z+cos(a)*f);L.roll=.5*max(0,cos(q));return}if(free){if(o.tuck)want.add(T.copy(o.tuck[i]).multiplyScalar(K*up).applyQuaternion(root.getWorldQuaternion(QB)));w.lerp(want,1-Math.exp(-dt*16));L.plant.set(w.x,0,w.z);L.t=1;L.roll=mix(L.roll||0,.55,1-Math.pow(.85,FR));return}
 want.y=0;const d=hypot(want.x-L.plant.x,want.z-L.plant.z);if(d>3.2*K*.6){L.plant.copy(want);L.t=1}const other=[1,0,3,2][i],opp=[3,2,1,0][i];if(L.t>=1&&d>(o.stride||.16)*K&&(legs[other].t>=1||legs[other].t>.7)){L.t=0;L.from.copy(L.plant);if(legs[opp].t>=1&&d>.1*K){const O2=legs[opp];if(O2.want){O2.t=0;O2.from.copy(O2.plant)}}}
 if(L.t<1){L.t=min(1,L.t+dt/(o.time||.17));const e=ease(L.t),lx=(o.vx||0)*.17,lz=(o.vz||0)*.17,ll=max(1,hypot(lx,lz)/(.42*K));want.x+=lx/ll;want.z+=lz/ll;L.plant.lerpVectors(L.from,want,e);w.copy(L.plant);w.y=sin(L.t*PI)*(o.lift||.14)*K;L.roll=sin(L.t*PI)*.5;if(L.t>=1&&o.land)o.land(w,i)}else{w.lerp(L.plant,1-Math.exp(-dt*30));L.roll=mix(L.roll||0,0,1-Math.exp(-dt*20))}})};
// a value that overshoots and settles: ears, chains, tails
const spring=(k=120,c=9)=>{let x=0,v=0;return(target,dt)=>{dt=min(dt,.03);v+=(k*(target-x)-c*v)*dt;x+=v*dt;return x}};
// turn a direction into the turn from its rest direction
const turn=(rest,now,q)=>{const a=frame(rest,Y0,QA).clone().invert();return frame(now,Y0,q).multiply(a)},Y0=new THREE.Vector3(0,1,.001);
// ---------- loose fire: every flame on the floor or in the air is one draw call ----------
const NOISE=`float H(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}`;
const MAXF=320,field=(()=>{const q=new THREE.PlaneGeometry(1,1).translate(0,.5,0),g=new THREE.InstancedBufferGeometry();g.index=q.index;g.setAttribute("position",q.attributes.position);g.setAttribute("uv",q.attributes.uv);const mk=(n,s)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(MAXF*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a},P=mk("iP",3),D=mk("iD",4),C=mk("iC",3),E=mk("iH",2);g.instanceCount=0;const u={uT:{value:0}};
 const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec3 iP,iC;attribute vec4 iD;attribute vec2 iH;varying vec2 v,h;varying vec3 col;void main(){v=uv;h=iH;col=iC;vec4 c=modelViewMatrix*vec4(iP,1.);vec3 up=normalize((modelViewMatrix*vec4(iD.xyz,0.)).xyz+vec3(0.,0.,.0001));vec3 sd=normalize(cross(up,normalize(-c.xyz)));vec3 q=c.xyz+sd*position.x*iD.w*0.7410+up*(position.y-.16)*iD.w*1.3260;gl_Position=projectionMatrix*vec4(q,1.);}`,
 fragmentShader:`uniform float uT;varying vec2 v,h;varying vec3 col;${NOISE}void main(){float t=uT*1.6+h.x;vec2 p=vec2(v.x*2.-1.,v.y);float w=N(vec2(p.x*1.4+h.x,p.y*2.6-t*2.1))-.5,w2=N(vec2(p.x*3.+h.x*2.,p.y*5.-t*3.6))-.5;p.x+=(w*.85+w2*.35)*p.y*1.25;float body=sqrt(max(p.y,0.))*1.9*(1.-p.y)*(1.-.35*p.y);float e=body-abs(p.x)*1.32+w2*.22*p.y-.05;if(p.y<.12)e=min(e,(.18-length(vec2(p.x*.55,p.y-.16)))*2.4+.1);if(e<.0)discard;float k=e*(1.25-p.y*.75);vec3 c=mix(col*col*.8,col,smoothstep(.0,.09,k));c=mix(c,pow(col,vec3(.55)),smoothstep(.17,.23,k));c=mix(c,pow(col,vec3(.17)),smoothstep(.4,.48,k));gl_FragColor=vec4(c,smoothstep(.0,.035,e)*h.y);}`});
 const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=3;scene.add(mesh);const c=new THREE.Color(),L=[];
 return{list:L,add(o){if(L.length>=MAXF)L.shift();L.push(Object.assign({x:0,y:0,z:0,dx:0,dy:1,dz:0,s:1,t:0,dur:1,a:1,h:Math.random()*30,c:0xff6a2a},o));return L[L.length-1]},
  step(dt){u.uT.value=clock;for(let i=L.length-1;i>=0;i--){const f=L[i];f.t+=dt;if(f.t>=f.dur||f.dead)L.splice(i,1)}L.forEach((f,i)=>{const q=f.t/f.dur,k=f.hold?1:min(1,f.t*9)*Math.pow(1-q,.7);c.setHex(f.c);P.setXYZ(i,f.x,f.y+(f.vy||0)*f.t+(f.g?f.s*k*.2:0),f.z);D.setXYZW(i,f.dx,f.dy,f.dz,max(.001,f.s*k));C.setXYZ(i,c.r,c.g,c.b);E.setXY(i,f.h,f.a)});g.instanceCount=L.length;mesh.visible=L.length>0;for(const a of[P,D,C,E])a.needsUpdate=true},clear(){L.length=0;g.instanceCount=0;mesh.visible=false}}})();
// ---------- a stream: beam or breath. Tongues of fire that run along it, brighter in the middle ----------
const stream=(cols,o={})=>{const g=new THREE.Group(),wide=o.wide||0,geo=new THREE.CylinderGeometry(1,wide?.1:1,1,26,18,true).rotateX(PI/2).translate(0,0,.5),mk=(off,sc)=>{const u={uT:{value:0},uL:{value:1},uO:{value:off},uW:{value:wide},uA:{value:new THREE.Color(cols[0])},uB:{value:new THREE.Color(cols[1])},uC:{value:new THREE.Color(cols[2])}},m=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.FrontSide,vertexShader:"varying vec2 v;varying vec3 n,e;void main(){v=vec2(uv.x,position.z);n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}",
 fragmentShader:`uniform float uT,uL,uO,uW;uniform vec3 uA,uB,uC;varying vec2 v;varying vec3 n,e;${NOISE}void main(){float a=v.x*6.2832,z=v.y*uL;vec2 q=vec2(sin(a)*1.3+cos(a)*.7,z*.9-uT*${wide?"6.5":"9."});float w=N(q*vec2(1.6,1.)+uO)*.6+N(vec2(cos(a)*3.,z*2.4-uT*13.)+uO*2.)*.4;float f=abs(dot(normalize(n),normalize(e)));float k=f*1.05+(w-.5)*(.75+uW*v.y*.55)-uO*.05;float cut=.3+uW*smoothstep(.55,1.,v.y)*.45;if(k<cut)discard;vec3 c=mix(uA,uB,smoothstep(cut+.12,cut+.2,k));c=mix(c,uC,smoothstep(cut+.4,cut+.48,k));gl_FragColor=vec4(c,mix(.93,.8,uW)*smoothstep(cut,cut+.05,k)*smoothstep(0.,.03,v.y));}`}));m.scale.set(sc,sc,1);m.renderOrder=2;g.add(m);return m};
 const A=mk(0,1),B=mk(3.7,.55);g.visible=false;scene.add(g);const col=(a,b,c)=>{for(const m of[A,B]){m.material.uniforms.uA.value.setHex(a);m.material.uniforms.uB.value.setHex(b);m.material.uniforms.uC.value.setHex(c)}};
 return{g,col,set(f,t,w,h=w){g.visible=true;g.position.copy(f);aimAt(g,t);const L=f.distanceTo(t);g.scale.set(w,h,L);for(const m of[A,B]){m.material.uniforms.uT.value=clock;m.material.uniforms.uL.value=L}},hide(){g.visible=false}}};
return{skin,eye,flames,leg,tile,feet,spring,turn,frame,field,stream}})();
const MAKE={bones:()=>HALL.fight({seg,ease,mix,clamp,rnd,out,scene,add,own,halo,disc,lane,ring,wave,bits,boom,flame,hiss,boomS,quake,sound,once,pickOf,ouch,inDisc,inLane,zone,rebase,heft,kick,sense,fidgets,H,HW,BEAST,local,stream:BEAST.stream,get mt(){return mt},get move(){return move},get clock(){return clock},get D(){return D},get st(){return st},get flip(){return flip},get half(){return half},get going(){return going},get dt(){return dtNow}}),
// ----------------------------------------------------------------------
gullet(){

// ---------- the toad: modelled small, then scaled up so outlines match the game ----------
const C={skin:0x6f8f3c,dark:0x4a6630,pale:0xe6d9a2,lip:0x8fae4c,mouth:0x4c1730,tongue:0xff6f91,stone:0x7a8a92,stone2:0x64747e,moss:0x3f7d52,horn:0xf1e3bd,wood:0x5a3b28,iron:0x3a3842};
const boss=new THREE.Group(),B={};scene.add(boss);const K=2.7;
const rig=joint(boss,0,0,0);rig.scale.setScalar(K);
const lure=new THREE.MeshStandardMaterial({color:0xffc857,emissive:0xffc857,emissiveIntensity:1}),eyeM=new THREE.MeshBasicMaterial({color:0xffc857}),bellyM=new THREE.MeshStandardMaterial({color:0xbfe08a,transparent:true,opacity:.42,roughness:.18,emissive:0x7fdc6a,emissiveIntensity:.35,depthWrite:false});
{
 const T=B.torso=joint(rig,0,0,0);
 sculpt(T,[[.05,.82,.72,-.04],[.14,1.08,.92,-.03],[.3,1.16,1,-.04],[.46,1.08,.94,-.07],[.6,.86,.74,-.14],[.7,.52,.5,-.2]],0,0,0,C.skin);
 sculpt(T,[[.3,.9,.3],[.46,.96,.34],[.62,.78,.3],[.73,.46,.3]],0,0,-.36,C.dark,false);
 // belly: a see-through sack with everything it has eaten
 const G=B.belly=joint(T,0,.26,.4);
 sculpt(G,[[-.2,.6,.1],[-.1,.74,.14],[.08,.76,.14],[.18,.66,.1]],0,0,.01,0x2f5a34,false);
 const sack=new THREE.Mesh(loftGeo([[-.21,.56,.24],[-.13,.76,.42],[.04,.8,.46],[.14,.74,.38],[.2,.6,.24]],0),bellyM);sack.position.z=.06;sack.renderOrder=3;G.add(sack);
 const it=B.items=joint(G,0,0,.17);
 const sk=joint(it,-.2,-.03,0);part(sk,.13,.11,.08,0,0,0,C.horn);part(sk,.09,.05,.07,0,-.07,0,C.horn);for(const k of[-1,1])part(sk,.03,.035,.01,k*.03,0,.045,0x1d1626,false);sk.rotation.z=.35;
 const sw=joint(it,.05,.03,.01);part(sw,.035,.24,.02,0,.04,0,0xd0d9ea);part(sw,.12,.03,.03,0,-.09,0,0xffc857);part(sw,.03,.07,.03,0,-.13,0,C.wood);sw.rotation.z=-.9;
 const bt=joint(it,.24,-.07,0);part(bt,.07,.11,.06,0,.03,0,0x94643a);part(bt,.12,.05,.07,.025,-.03,0,0x47301f);bt.rotation.z=-.3;
 const ch=joint(it,-.03,-.12,0);part(ch,.14,.08,.07,0,0,0,0xb06a34);part(ch,.145,.02,.075,0,.02,0,0xffc857,false);
 // jaws
 sculpt(T,[[-.1,.94,.7,.15],[-.02,1.04,.82,.18],[.03,1.03,.82,.18]],0,.5,0,C.lip);
 sculpt(T,[[.53,.95,.75,.18],[.545,.93,.73,.18]],0,0,0,C.mouth,false);sculpt(T,[[.54,.86,.5,-.02],[.63,.78,.5,-.04],[.725,.55,.46,-.1]],0,0,0,C.mouth,false);
 for(const[x,z,h]of[[-.38,.46,.12],[.38,.46,.14],[-.2,.53,.07],[.22,.53,.06]])sculpt(T,[[0,.075,.07],[h*.6,.055,.05],[h,.015,.015]],x,.53,z,C.horn);
 const H=B.head=joint(T,0,.54,-.14);
 sculpt(H,[[0,1.04,.84,.33],[.07,1.05,.85,.33],[.16,.92,.72,.29],[.25,.66,.5,.21]],0,0,0,C.skin);
 sculpt(H,[[-.012,.94,.74,.33],[.0,.96,.76,.33]],0,0,0,C.mouth,false);
 for(const k of[-1,1])part(H,.045,.03,.03,k*.09,.13,.715,C.dark,false).rotation.x=-.4;
 for(const[x,y,z,s]of[[.22,.2,.5,.07],[-.3,.17,.5,.06],[.02,.25,.34,.08],[-.12,.23,.46,.05],[.44,.12,.3,.06],[-.47,.1,.2,.07]])part(H,s,s*.7,s,x,y,z,C.dark,false);
 B.eyes=[-1,1].map(k=>{const e=joint(H,k*.33,.24,.36);sculpt(e,[[-.08,.3,.28],[.04,.31,.29],[.13,.24,.22],[.17,.13,.12]],0,0,0,C.skin);
  const ball=joint(e,k*.015,.045,.13);const m=new THREE.Mesh(soft(.21,.15,.05,.02),eyeM);ball.add(m);m.add(new THREE.Mesh(soft(.235,.175,.045,.02),ink));
  const pu=part(ball,.13,.045,.02,0,-.005,.028,0x17121f,false);ball.add(cube(.03,.03,.012,.055,.04,.03,0xffffff,1));
  const lid=part(e,.25,.17,.07,k*.015,.15,.135,C.dark);ball.rotation.y=k*.22;lid.rotation.y=k*.22;return{ball,pu,lid}});
 // tongue
 const N=B.tongue=joint(T,0,.57,.3);B.tl=part(N,.17,.07,1,0,0,.5,C.tongue,false);B.tl.geometry=new THREE.BoxGeometry(.17,.06,1);B.tip=joint(N,0,0,1);sculpt(B.tip,[[-.05,.24,.2],[.01,.29,.26],[.06,.22,.2]],0,0,0,C.tongue);
 // legs
 B.arms=[-1,1].map(k=>{const a=joint(rig,k*.47,.32,.22);sculpt(a,[[-.24,.2,.22,.05],[-.1,.23,.25,.02],[.06,.3,.32,-.02],[.14,.2,.22,-.03]],0,0,0,C.skin);
  sculpt(a,[[-.32,.3,.28,.09],[-.26,.27,.25,.07],[-.21,.2,.2,.05]],0,0,0,C.dark);for(const j of[-1,0,1])part(a,.085,.07,.19,j*.1,-.285,.25,C.lip,true,.03).rotation.y=j*.35;a.rotation.y=k*.35;return a});
 B.legs=[-1,1].map(k=>{const a=joint(rig,k*.56,.26,-.2);sculpt(a,[[-.2,.3,.5,.02],[-.05,.38,.64],[.1,.38,.58,-.03],[.22,.26,.36,-.06]],0,0,0,C.skin);
  sculpt(a,[[-.26,.28,.52,.14],[-.2,.24,.46,.12],[-.16,.16,.3,.1]],k*.1,0,0,C.dark);for(const j of[-1,0,1])part(a,.085,.06,.17,k*.1+j*.1,-.23,.43,C.lip,true,.03).rotation.y=j*.3;for(const[y,z]of[[.1,.1],[.02,-.16],[.16,-.06]])part(a,.05,.06,.06,k*.17,y,z,C.dark,false);a.rotation.y=k*.42;return a});
 // the piece of stairwell it lives under
 const W=B.back=joint(T,0,.66,-.26);
 part(W,.74,.12,.52,0,0,0,C.stone2);
 for(let i=0;i<4;i++)part(W,.22,.1+i*.09,.46,-.27+i*.17,.05+i*.045,.0,i%2?C.stone:C.stone2);
 part(W,.2,.5,.2,.27,.44,-.12,C.stone);part(W,.26,.08,.26,.27,.7,-.12,C.stone2);part(W,.13,.12,.13,.23,.79,-.14,C.stone);
 for(const[x,y,z,w]of[[-.27,.12,.12,.2],[.05,.27,-.14,.18],[.27,.76,-.06,.16],[-.3,.05,-.24,.24]])part(W,w,.045,w*.8,x,y+.02,z,C.moss,false);
 for(const[x,y,z,s]of[[-.36,.12,-.1,1],[-.29,.12,-.17,.7],[.12,.4,.12,.8]]){const g=joint(W,x,y,z);g.scale.setScalar(s);part(g,.04,.1,.04,0,.04,0,C.horn);sculpt(g,[[.08,.15,.15],[.12,.13,.13],[.16,.05,.05]],0,0,0,0x5ff5e0)}
 {const g=joint(W,-.12,.24,-.05);part(g,.04,.32,.015,0,.05,0,0xcfd6e6);part(g,.15,.035,.04,0,.22,0,0xffc857);part(g,.035,.1,.035,0,.28,0,C.wood);g.rotation.set(.25,.5,.35)}
 // lamp post, bent forward over its head like a lure
 const P=B.post=joint(W,.27,.6,-.05);
 const line=[[0,0,0],[0,.24,.02],[-.05,.42,.16],[-.14,.5,.38],[-.22,.47,.6],[-.25,.36,.74]].map(p=>new THREE.Vector3(...p)),cv=new THREE.CatmullRomCurve3(line);
 const pm=new THREE.Mesh(new THREE.TubeGeometry(cv,24,.024,6),new THREE.MeshStandardMaterial({color:C.iron,roughness:.4}));pm.castShadow=true;P.add(pm);pm.add(new THREE.Mesh(new THREE.TubeGeometry(cv,24,.033,6),ink));
 const L=B.lamp=joint(P,-.25,.36,.74);part(L,.015,.1,.015,0,-.04,0,C.iron,false);part(L,.17,.035,.17,0,-.1,0,C.iron);part(L,.09,.04,.09,0,-.07,0,C.iron);const gl=new THREE.Mesh(soft(.12,.15,.12),lure);gl.position.y=-.19;L.add(gl);for(const x of[-1,1])for(const z of[-1,1])part(L,.018,.16,.018,x*.065,-.19,z*.065,C.iron,false);part(L,.17,.03,.17,0,-.28,0,C.iron);
 B.light=dimLight(0xffc857);B.light.position.y=-.2;L.add(B.light);
}

const REST={x:0,y:0,z:-.8,ry:0,rx:0,rz:0,sq:1,jaw:0,tl:0,ta:.24,puff:0,lid:.25,aL:0,aR:0,leg:0,look:0,glow:.35},S={...REST};
const mouth=()=>local(B.tongue);
const hopK=()=>clamp((clock*1.5%1)/.62);
const L_=()=>clamp(D-.1,3.2,6.6);let boomAt=0,kegs=[];
// powder barrels are crates that stand still. Break one while it breathes in and it goes down its throat
const kegSpots=()=>[[-2.2,1],[2.2,1]].map(([x])=>{const p=out(x,3.4);const k=min(1,5.8/hypot(p.x,p.z));return[Math.round(p.x*k*2)/2,Math.round(p.z*k*2)/2]});
const keg=()=>{const g=new THREE.Group();sculpt(g,[[0,.5,.5],[.2,.62,.62],[.45,.62,.62],[.65,.5,.5]],0,0,0,0xa85a32);for(const y of[.1,.5])sculpt(g,[[y,.6,.6],[y+.06,.62,.62]],0,0,0,0x3a3842,false);part(g,.05,.18,.05,0,.72,0,0xf1e3bd);g.add(cube(.12,.12,.12,0,.83,0,0xffc857,1));return g};
const clearKegs=()=>{for(const c of kegs){const i=crates.indexOf(c);if(i>=0)crates.splice(i,1);if(c.m.parent)c.m.parent.remove(c.m)}kegs=[]};
const setKegs=()=>{clearKegs();for(const[x,z]of kegSpots()){const m=keg();m.scale.setScalar(.95);m.position.set(x,0,z);world.add(m);const c={x,z,hp:.5,m,burst(){boomS(200,.12,.4);const from=scene.worldToLocal(new THREE.Vector3(x,.3,z)),g=keg();add(g,.5,(e,d,q)=>{const p=mouth();g.position.set(mix(from.x,p.x,q),mix(from.y,p.y,q)+sin(q*PI)*1.1,mix(from.z,p.z,q));g.rotation.x=-q*8});if(!boomAt){boomAt=1;LOG.mark("keg");if(A_)A_.t=2.5}}};kegs.push(c);crates.push(c)}};
const MOVES={
 idle:{run(t){const b=sin(clock*1.9);t.sq=1+b*.018;t.puff=max(0,sin(clock*.8))*.35;t.look=sin(clock*.6)*.5;if(sin(clock*1.3)>.985)t.lid=1;if(mt%5>4.4){t.puff=1;t.jaw=.1}
  if(going>.05){const h=sin(hopK()*PI);t.y=h*.85;S.y=mix(S.y,t.y,1-Math.pow(.4,FR));t.sq=h>.1?1.08:.86;t.leg=h*.8;t.aL=t.aR=h*.6;t.rx=.12*(hopK()-.5)*(h>.05)}}},
 // it falls out of the dark, blows itself up and lets you know
 enter:{begin(){S.y=13},run(t){t.look=0;if(mt<1){t.y=S.y=13*(1-mt*mt);t.leg=.8;t.aL=t.aR=.6;t.sq=1.1;t.lid=.05}
  once("d",.12,()=>{disc(0,-.8,1.9,.88,0xc8ff6a);hiss(.7,300,.4,900)});once("h",1,()=>{S.sq=.56;boomS(52,.7,1);quake(.5);wave(0,-.8,0xc8ff6a);bits(26,0,.2,-.6,[0x5a8a2e,0x3a4a34,0xc9ffb0],5,4.4,.22)});
  if(mt>1.2&&mt<1.9){const k=ease(seg(mt,1.25,1.8));t.puff=1.7*k;t.sq=1+.1*k;t.lid=.6*sin(seg(mt,1.25,1.7)*PI);t.rx=.06*k}
  once("c",1.9,()=>{croak(46,1.2,.6);quake(.32);bits(14,0,2.4,1.2,[0x6fdc6a,0xc9ffb0],3.4,2.6)});if(mt>1.9&&mt<3.05){t.jaw=.95;t.rx=-.16;t.puff=1.1+.3*sin(mt*40);t.lid=.35;t.x=.03*sin(mt*52);t.glow=1.6}
  if(mt>3.05&&mt<3.5){t.jaw=.2;t.tl=1.2*sin(seg(mt,3.05,3.5)*PI);t.ta=-.55}}},
 // rears back, then the tongue goes down the lane and sticks
 tongue:{dur:4.4,open:[[1.35,3.3]],run(t){const L=L_()+.8;
  once("l",.05,()=>{lane(0,.4,0,L-.2,1.1,1);croak(80,.5)});if(mt<.95){t.rx=-.16*ease(seg(mt,0,.6));t.puff=1.2*seg(mt,0,.6);t.z=-1;t.lid=.45}
  if(mt>=.95&&mt<1.2&&inLane(0,.2,0,L,1.1))ouch();
  if(mt>=.95&&mt<3.3){t.jaw=.62;t.tl=L*ease(seg(mt,.95,1.08));t.rx=.07;t.lid=.05;t.ta=clamp(1.3/L,.18,.42);once("s",.96,()=>hiss(.25,700,.4,2400));once("h",1.08,()=>{boomS(120,.25,.5);quake(.12);bits(10,0,.1,L,[0xff6f91,0x9fb3ba],2.5,2.6)});if(mt>1.4){t.x=sin(mt*31)*.05;t.lid=mt%.5<.25?.5:.1}}
  if(mt>=3.3){t.tl=L*(1-seg(mt,3.3,3.45));t.jaw=.4*(1-seg(mt,3.45,3.7));once("r",3.32,()=>{hiss(.2,2000,.3,500)});if(mt<4.2){t.rx=-.12;t.lid=1;t.rz=sin(mt*20)*.05}}}},
 // jumps on you. Later it bounces twice more
 flop:{dur:()=>1.7+(st.h?1.1:0)+2.5,end(){if(mt>1.7)rebase(S.x,S.z+.8)},open:()=>[[1.75+(st.h?1.1:0),1.7+(st.h?1.1:0)+2.3]],run(t){
  const n=st.h?3:1,end=1.7+(n-1)*.55,Z=clamp(D,2.2,6);if(mt<.7){t.sq=1-.3*ease(seg(mt,0,.55));t.puff=.6}
  once("d",.6,()=>{disc(0,Z,2.1,1.1);hiss(.3,400,.3,1200)});
  if(mt>=.7&&mt<5.5){const k=seg(mt,.7,1.7);t.z=mix(-.8,Z,ease(k));t.y=sin(k*PI)*3.6;t.sq=k<1?1.14:1;t.leg=k<1&&k>0?1:0;t.aL=t.aR=k<1?.9:0;t.rx=k<1?mix(-.35,.3,k):0;S.y=t.y;S.z=t.z}
  for(let i=0;i<n;i++){const T0=1.7+i*.55;once("b"+i,T0,()=>{ring(0,Z,st.h?0xff5d7a:0xffb35a);boomS(58,.6,.8);hiss(.4,300,.4);quake(.38);bits(18,0,.2,Z+1,[0x9fb3ba,0x64747e],4,3.4);S.sq=.62;if(inDisc(0,Z,2.1,.5))ouch()});if(i&&mt>T0-.4&&mt<T0){t.y=S.y=sin(seg(mt,T0-.4,T0)*PI)*.7}}
  if(mt>end&&mt<end+2.2){t.sq=.8;t.jaw=.22;t.lid=.6;t.rz=sin(mt*5)*.03;t.aL=t.aR=-.35}
  }},
 // each glob lands where you were and stays there
 spit:{dur:4.6,open:[[3.05,4.4]],run(t){const n=st.h?5:3,gap=st.h?.34:.5,a=clamp(atan2(T.x,T.z+.8),-1.3,1.3);
  for(let i=0;i<n;i++){const T0=.9+i*gap,k=mt-T0;if(k>-.3&&k<0){t.puff=1.5*(1+k/.3)+.2;t.rx=-.12}if(k>=0&&k<.18){t.jaw=.45;t.rx=.12}once("g"+i,T0,()=>{glob(mouth(),H.x,H.z,.75);croak(120,.2,.4)})}
  t.ry=mt<3?a*.9*seg(mt,.1,.8):S.ry;if(mt>3&&mt<4.4){t.jaw=.12+.1*abs(sin(mt*9));t.lid=.8;t.rx=.06;once("cg",3,()=>croak(90,.5))}}},
 // everything slides toward the mouth until it closes, or until it swallows a barrel
 gulp:{dur:()=>boomAt?7.6:4.2,open:()=>boomAt?[[3.05,6.9]]:[[3.2,4.1]],soft:2,begin(){boomAt=0;setKegs()},end(){clearKegs();boomAt=0},run(t){const p=mouth(),far=hypot(H.x,H.z+.2);
  const shut=2.95;if(mt<(boomAt?3:shut)){t.jaw=1*ease(seg(mt,.1,.8));t.rx=-.06;t.puff=.3;t.lid=0;t.sq=1+.03*sin(mt*24);once("w",.4,()=>hiss(2.6,300,.5,1100));
   if(mt>.4&&Math.random()<.75*FR){const a=rnd(-1.4,1.4),r=rnd(4,8.4),m=own(new THREE.BoxGeometry(.035,.035,.8),glowM(0xd8fff6,.6)),y=rnd(.2,2.6);add(m,.55,(e,d,q)=>{const k=q*q,x=sin(a)*r*(1-k),z=-.2+cos(a)*r*(1-k);m.position.set(x,mix(y,1.5,k),z);aimAt(m,p);m.scale.z=1+k})}
   if(mt>.6&&mt<2.9&&!boomAt&&!(P.roll>0)&&far>1.9){const v=1.75*dtNow,a=yaw+atan2(-H.x,-.2-H.z);self.move(P.m,sin(a)*v,cos(a)*v,.28)}}
  if(!boomAt){once("snap",shut,()=>{boomS(90,.3,.7);quake(.3);if(inDisc(0,1,2.3,9))ouch()});if(mt>shut){t.jaw=0;t.puff=1.2;t.lid=.8;once("clr",shut+.1,clearKegs)}return}
  once("n",3.05,()=>{croak(70,.3,.5);S.sq=1.15;clearKegs()});if(mt>=3.05&&mt<3.4){t.puff=1.3;t.lid=0;t.glow=mix(.35,3,seg(mt,3.1,3.4));t.sq=1.05+.05*sin(mt*60)}
  once("boom",3.4,()=>{boomS(45,1,1);hiss(.8,500,.6,120);quake(.5);const p=mouth();bits(26,p.x,p.y,p.z+.6,[0xffc857,0xff8a3a,0xffffff,0x64747e],5,4.5,.2);S.sq=1.35});
  if(mt>=3.4&&mt<6.9){t.rx=-.62;t.y=.12;t.jaw=.3+.08*sin(mt*6);t.lid=.7;t.aL=t.aR=1.1+.12*sin(mt*9);t.leg=.5;t.glow=1.5;t.z=-1.3;if(Math.random()<.12*FR){const p=mouth(),m=cube(.2,.2,.2,p.x,p.y,p.z,0x8a9698,1);add(m,1,(e,d,q)=>{m.position.set(p.x+sin(e.t*3)*.2,p.y+e.t*1.4,p.z);m.scale.setScalar((1-q)*1.6)})}}
  once("up",6.9,()=>{boomS(70,.35,.5);quake(.15)})}},
 // swells up, then out comes everyone's lost gear
 end:{len:4.6,run(t){
  if(mt<1.6){t.puff=1.8*seg(mt,0,1.4);t.sq=1+.14*seg(mt,0,1.4);t.x=sin(mt*48)*.05;t.lid=0;t.glow=1+mt}
  once("c",.1,()=>{clearKegs();croak(55,1.4,.4)});once("o",1.6,()=>{croak(110,.6,.6);boomS(80,.5,.6);quake(.3);chest();const p=mouth();bits(24,p.x,p.y,p.z+.5,[0x6fdc6a,0xc9ffb0,0xffc857],4,4)});if(mt>=1.6&&mt<2.6)t.jaw=.95;
  if(mt>=1.6)B.items.visible=false;
  if(mt>=2.6){const k=ease(seg(mt,2.6,4.4));t.sq=1-.42*k+sin(clock*1.4)*.012*k;t.lid=mix(.4,1,k);t.aL=t.aR=-.5*k;t.glow=.1;t.jaw=.08}}}
};
const choose=(d,last)=>{const l=[["tongue",3],["flop",3],["spit",3],["gulp",half?3:1.4]];return pickOf(l,last)};
const spots=()=>{const L=S.tl>.6?[[S.x,S.z+1+S.tl*.35,.55],[S.x,S.z+1+S.tl*.7,.6]]:[];return[[[S.x,S.z,1.5],[S.x+sin(S.ry)*.9,S.z+cos(S.ry)*.9,1],...L]]};
// ---------- drawing the poses ----------
const gold=new THREE.Color(0xffc857),red=new THREE.Color(0xff3b55),tint=new THREE.Color(0xffc857);
// what it does with itself between attacks
const FI=fidgets([
 [1.1,(t,q,e,f)=>{t.puff=1.5*sin(clamp(q*1.3)*PI);t.jaw=.24*(q>.5)*e;t.sq=1+.09*sin(clamp(q*1.3)*PI);if(f)setTimeout(()=>croak(58,.6,.35),380)}],
 [1,(t,q,e)=>{t.rz=.13*sin(q*30)*e;t.look=sin(q*30+1);t.lid=.9;t.aL=t.aR=.25*e}],
 [1.2,(t,q,e)=>{t.jaw=.2*e;t.tl=1.15*sin(clamp((q-.2)*1.6)*PI);t.ta=-.55;t.lid=q>.4&&q<.7?1:.3;t.rx=-.1*e}],
 [1.3,(t,q,e)=>{t.look=1.5*sin(q*TAU);t.rz=-.07*sin(q*TAU)*e;t.lid=.05;t.rx=.07*e}],
 [.9,(t,q,e,f)=>{const h=abs(sin(q*PI*3));t.aL=q<.5?h*1.1:0;t.aR=q>=.5?h*1.1:0;t.rz=(q<.5?-.09:.09)*h;t.sq=1-.05*h;if(f)for(const k of[0,.3,.6])setTimeout(()=>boomS(80,.12,.25),k*900+150)}],
 [1.1,(t,q,e,f)=>{t.sq=1-.2*e;t.rx=.12*e;t.lid=.5;t.jaw=.1*e+.08*max(0,sin(q*40))*e;if(f)croak(44,.9,.35)}]],.2,.9);
const MO=sense(),SB=BEAST.spring(90,5),SX=BEAST.spring(70,4),LX=BEAST.spring(40,2.6),LZ=BEAST.spring(40,2.6),HV=n=>n==="tl"||n==="ry"?60:n==="sq"?[21,.26]:/^r[xz]$/.test(n)?[14,.38]:n==="jaw"?[22,.4]:/^a[LR]$|^leg$/.test(n)?[17,.4]:n==="puff"?[13,.3]:16;let wob=0;
function pose(dt){const t={...REST};MOVES[move].run(t);FI(t,dt,move==="idle"&&going<.05);if(move!=="idle"&&move!=="end"&&mt<.26)t.sq-=.09*sin(mt/.26*PI);heft(S,t,dt,HV);S.y=max(0,S.y);S.sq=clamp(S.sq,.45,1.5);S.jaw=max(0,S.jaw);S.puff=max(-.2,S.puff);S.tl=max(0,S.tl);
 boss.position.set(S.x,S.y,S.z);boss.rotation.set(0,S.ry,0);MO.step(boss,dt);wob+=dt*(S.y<.05?hypot(MO.fwd,MO.side)*3:0);const jig=SB(-MO.up*.05,dt),sway=SX(clamp(-MO.turn*.06-MO.side*.03,-.2,.2),dt);rig.rotation.set(S.rx-clamp(MO.surge*.03,-.1,.1),0,S.rz+sway*.6+.018*sin(clock*1.1));const w=1/Math.sqrt(max(.3,S.sq));rig.scale.set(K*w,K*S.sq,K*w);
 B.head.rotation.x=-S.jaw*.85;const bl_=.05*sin(clock*1.9);B.belly.scale.set(1+S.puff*.06-jig*.25,1+S.puff*.08+jig*.5,1+S.puff*.34+bl_+max(0,-jig)*.4);B.belly.rotation.z=sway*.8;B.head.rotation.z=-sway*.35+.02*sin(clock*1.3);B.head.rotation.y=S.look*.05;B.items.children.forEach((c,i)=>{c.position.y=[-.03,.03,-.07,-.12][i]+sin(clock*1.6+i*1.7)*.014+jig*.12*(1+i*.2);c.rotation.z+=sin(clock*1.1+i)*dt*.12});
 B.tongue.visible=S.tl>.05;const L=max(.01,S.tl/K);B.tongue.rotation.x=S.ta-S.rx;B.tl.scale.z=L;B.tl.position.z=L/2;B.tip.position.z=L;
 B.arms.forEach((a,i)=>{const v=i?S.aR:S.aL;a.rotation.x=-v*.9;a.rotation.z=(i?1:-1)*v*.35});B.legs.forEach((a,i)=>{a.rotation.x=S.leg*1.1;a.position.y=.26-S.leg*.03});
 B.eyes.forEach(e=>{e.pu.position.x=S.look*.035;e.pu.scale.y=half?.7:1;e.lid.position.y=mix(.17,.05,clamp(S.lid+(half?.18:0)));e.lid.scale.y=mix(.35,1.1,clamp(S.lid));e.lid.rotation.z=0});B.eyes.forEach((e,i)=>e.lid.rotation.z=(i?1:-1)*(half?.24:.1)*(S.lid<.9));
 tint.lerp(half?red:gold,1-Math.exp(-dt*5));const out=move==="end"?1-seg(mt,2.6,4.2):1,fl=(.88+.12*sin(clock*11)*sin(clock*7.3))*out;lure.color.copy(tint).multiplyScalar(.25+.75*out);lure.emissive.copy(tint);lure.emissiveIntensity=fl;eyeM.color.copy(tint);B.light.color.copy(tint);B.light.intensity=1.25*fl;
 B.lamp.rotation.set(-S.rx+sin(clock*1.7)*.09+LX(clamp(MO.surge*.1+MO.up*.12+S.rx*.5,-.9,.9),dt),0,sin(clock*1.25)*.12+LZ(clamp(MO.turn*.18-S.rz*2,-.9,.9),dt));B.post.rotation.set((1-S.sq)*.55-jig*.2,0,sway*.4);
 bellyM.emissiveIntensity=S.glow*(half?1.4:1)}

return{g:boss,S,REST,MOVES,pose,choose,spots,roam:3.6,pace:2.6,close:2.6,step:()=>hopK()<1&&hopK()>0?1.55:0,high:()=>S.y,tall:3,hit(){kick(S,"sq",-2.4);kick(S,"rz",rnd(-1.4,1.4));kick(S,"puff",2)},reset(){boomAt=0;clearKegs();B.items.visible=true},off(){clearKegs()},anger(){croak(48,1.1,.6);quake(.3);bits(20,0,3.2,0,[0xff5d7a,0x7a8a92],4,3);S.jaw=.8;S.puff=1.4}}},
// ----------------------------------------------------------------------
cerberus(){
 // ---------- Cerberus: one body, three heads, and each head has its own attack ----------
const K=1.72,GO=1.3,boss=new THREE.Group();scene.add(boss);const M=BEAST.skin(BAKED.cerberus,{tile:"fur",scale:2.4,glow:0xff7a2a,rim:0xff7a2a,ink:0x140d14});boss.add(M.root);M.mesh.material.color.setRGB(1.4,1.12,1.08);const under=new THREE.Mesh(new THREE.PlaneGeometry(1,1),glowM(0xff7a2a,.3,1));under.material.map=GLOW;under.rotation.x=-PI/2;under.position.y=.05;under.scale.set(7.5,8.5,1);boss.add(under);const rig=M.root,b=M.bones,at=n=>b[n].userData.rest;
const HOT={fire:[0xff4d12,0xffa02a,0xfff2b0],blue:[0x1f5cff,0x55c0ff,0xf2ffff]},B={};
// eyes sit in the sockets of the bake: [head, x, y, z, size]
const EYE=[["head0",[-0.5778,1.262,1.1398],0.0395],["head0",[-0.7422,1.262,1.1398],0.0395],["head1",[0.1165,1.6966,1.1172],0.0487],["head1",[-0.1165,1.6966,1.1172],0.0487],["head2",[0.7642,1.266,1.15],0.042],["head2",[0.5558,1.266,1.15],0.042]];
B.heads=[0,1,2].map(i=>{const h=b["head"+i],s=[.94,1.16,1][i],L=[1.06,1,.84][i],eyes=EYE.filter(e=>e[0]==="head"+i).map(([,p,r])=>BEAST.eye(h,p,r,p[0]>at("head"+i).x?1:-1,{iris:0xfff0a0,rimC:0xff6a12,lid:0x2e2329,anger:.75,out:.5,slit:.2,tall:.2}));
 const maw=joint(h,0,-.09*s,.46*s*L),stars=joint(rig,0,0,0);for(let a=0;a<3;a++)stars.add(cube(.08,.08,.02,cos(a/3*TAU)*.3,0,sin(a/3*TAU)*.3,0xffc857,1));
 const root=new THREE.Vector3([-.24,0,.24][i],[1.12,1.24,1.12][i],[.52,.48,.52][i]),mid=new THREE.Vector3([-.5,0,.5][i],[1.3,1.52,1.3][i],[.72,.66,.72][i]);
 const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.06,2),new THREE.MeshBasicMaterial({color:0xfff2c8})),hl=halo(0xffa02a,1,.9);core.add(hl);core.hl=hl;maw.add(core);core.scale.setScalar(.001);
 return{h,s,at:at("head"+i),jaw:b["jaw"+i],eyes,maw,core,stars,root,mid,back:.14*s,neck:[0,1,2,3].map(n=>b["n"+i+n]),ears:[b["ear"+i+"L"],b["ear"+i+"R"]],spr:[BEAST.spring(140,8),BEAST.spring(110,6)],blink:rnd(1,4),last:new THREE.Vector3(),rest:null}});
B.legs=[["FL",.06],["FR",.06],["HL",-.06],["HR",-.06]].map(([n])=>{const f=n[0]==="F",k=n[1]==="L"?1:-1;return BEAST.leg(M,[n+"up",n+"lo",n+"ft"],f?[k*.37,.06,.42]:[k*.33,.06,-.68],f?-1:1)});
// a length of broken chain on each cuff
const CH=new THREE.TorusGeometry(.055,.017,5,9),chM=new THREE.MeshStandardMaterial({color:0x7c8296,roughness:.35,metalness:.5,envMap:env()});B.chains=[["FRlo",-.42,.33,.31]].map(([n,x,y,z],i)=>{const g=joint(b[n],x-at(n).x,y-at(n).y,z-at(n).z),L=[];let o=g;for(let q=0;q<[4,3,3][i];q++){o=joint(o,0,q?-.085:0,0);const m=new THREE.Mesh(CH,chM);m.position.y=-.05;m.scale.set(.8,1.1,1);m.rotation.y=q%2?PI/2:0;m.castShadow=true;o.add(m);L.push(o)}return{g,L,sx:BEAST.spring(60,3),sz:BEAST.spring(60,3),p:new THREE.Vector3()}});
const F=[];for(let i=0;i<6;i++){const z=.05-i*.14;F.push({bone:b[z>.05?"chest":z>-.35?"spine":"hips"],p:[0,1.25-(i>3?.03:0),z],d:[0,1,-.7],s:.36,rage:1})}
[0,1,2].forEach(i=>{const h=at("head"+i),s=B.heads[i].s;for(const[x,y,z,q]of[[0,.19,-.17,.42]])F.push({bone:b["head"+i],p:[h.x+x*s,h.y+y*s,h.z+z*s],d:[x*2,1,-.8],s:q*s})});
F.push({bone:b.tail5,p:[0,1.6,-1.66],d:[0,1,-.1],s:.62},{bone:b.tail5,p:[.05,1.52,-1.66],d:[.4,1,-.4],s:.4},{bone:b.tail4,p:[-.03,1.42,-1.62],d:[-.4,1,-.5],s:.36},{bone:b.tail3,p:[.02,1.26,-1.5],d:[.2,1,-.6],s:.28});
B.fire=BEAST.flames(F,HOT.fire);scene.add(B.fire.mesh);B.fire.mesh.visible=false;
B.light=dimLight(0xff7a2a);B.light.position.set(0,1.7,.4);rig.add(B.light);
const beam=floorBeam(0xff7a2a,.42);
const REST={x:0,y:0,z:-1,ry:0,rx:0,sq:1,sc:1,lie:0,wag:.3};for(const[i,x,y,z,a]of[[0,-.6,.36,.8,-.28],[1,0,.66,.84,0],[2,.6,.36,.8,.28]])Object.assign(REST,{["x"+i]:x,["y"+i]:y,["z"+i]:z,["a"+i]:a,["p"+i]:.12,["j"+i]:0,["k"+i]:0});
const S={...REST};
const maw=i=>local(B.heads[i].maw),fc=()=>half?0x3fa8ff:0xff7a2a;
const aim=(t,i,x,y,z)=>{const h=B.heads[i].at;t["x"+i]=REST["x"+i]+((x-S.x)/K-h.x)/GO;t["y"+i]=REST["y"+i]+((y-S.y)/K-h.y+.1)/GO;t["z"+i]=REST["z"+i]+((z-S.z)/K-h.z-.45)/GO};
const growl=(f=58,d=.6,v=.4)=>d<.25?SFX.play("bark",{vol:v*1.6,rate:max(.8,min(2.1,f/160))}):f<=50?SFX.play("roar_dog"):SFX.play("growl_low",{vol:min(1.3,v*2.4),rate:max(.8,min(1.8,f/70))}),howl=(f=200)=>sound((a,t)=>{for(const k of[1,1.26,1.5]){const o=a.createOscillator(),g=a.createGain();o.type="triangle";o.frequency.setValueAtTime(f*k*.6,t);o.frequency.linearRampToValueAtTime(f*k,t+.35);o.frequency.linearRampToValueAtTime(f*k*.8,t+1.4);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.3);g.gain.linearRampToValueAtTime(0,t+1.5);o.connect(g).connect(SFX.out());o.start(t);o.stop(t+1.5)}});
const pant=(t,i)=>{t["p"+i]=.5+.06*sin(mt*14);t["y"+i]-=.42;t["j"+i]=.32+.1*sin(mt*14);t["k"+i]=.45;if(Math.random()<.1*FR){const p=maw(i),m=cube(.14,.14,.14,p.x,p.y,p.z,0x8b8088,1);add(m,.9,(e,d,q)=>{m.position.y=p.y+e.t*1.5;m.scale.setScalar(1-q)})}};
// how far a head has to turn to look at whoever it is after
const look_=i=>clamp(atan2(T.x-(S.x+[-.6,0,.6][i]*1.6),T.z-S.z-.8),-1.15,1.15),ko=i=>i===2?st.o2:i===0?st.o0:false;
const sweepEnd=()=>st.o0?4.7:2.95;
const MOVES={
 // asleep in a heap. One head wakes, then the others, and all three howl
 enter:{begin(){S.lie=1;for(const i of[0,1,2]){S["y"+i]=REST["y"+i]-.62;S["p"+i]=.87;S["k"+i]=1}},run(t){const W=[1.25,.75,1.6];t.wag=0;t.sq=1+.03*sin(clock*2)*(mt<1);
  W.forEach((w,i)=>{const k=1-ease(seg(mt,w,w+.32));t["y"+i]-=.62*k;t["z"+i]+=.12*k;t["p"+i]=mix(-.1,.87,k);t["k"+i]=k;t["a"+i]=REST["a"+i]*(1-k)+(mt>w&&mt<w+.5?.2*sin((mt-w)*34):0);once("g"+i,w,()=>growl(66+i*14,.5,.45))});
  t.lie=1-ease(seg(mt,1.5,2.05));t.rx=mt>1.5&&mt<2.1?.1*sin(seg(mt,1.5,2.1)*PI):0;
  once("h",2.3,()=>{growl(46);howl(210);quake(.42);wave(0,-.6,0xff7a2a);bits(30,0,2.6,0,[0xff7a2a,0xffd08a],5,4,.2)});if(mt>2.3&&mt<3.75){t.rx=-.13;t.sq=1.05;for(const i of[0,1,2]){t["y"+i]+=.26;t["p"+i]=-.62+.04*sin(mt*33+i*2);t["j"+i]=.9;t["a"+i]=REST["a"+i]*1.5}}}},
 idle:{run(t){t.sq=1+.012*sin(clock*2.2);t.wag=.6;t.rx=going*.03;const l=[0,1,2].map(look_);t.a0=l[0]*.75+.2*sin(clock*.8);t.p0+=.14*sin(clock*1.3);t.a1=l[1]*.9+.1*sin(clock*.5);t.a2=l[2]*.75+.18*sin(clock*1.1+2);t.p2+=.12*sin(clock*1.7+1);t.y0+=.09*sin(clock*1.5);t.y2+=.09*sin(clock*1.2+2);t.y1+=.05*sin(clock*.9);t.z0+=.07*sin(clock*1.1+1);t.z2+=.07*sin(clock*.95+3);
  // prowling: heads low, shoulders rolling
  if(going>.1){t.rx+=.05*going;for(const i of[0,1,2])t["y"+i]-=.1*going;t.z1+=.08*going}for(const i of[0,1,2])t["j"+i]=.06+.05*max(0,sin(clock*3+i))}},
 // three fireballs where you stand, then that head runs dry. The middle one takes over when the first is out cold
 fire:{dur:4.7,open:[[3,4.6]],run(t){const i=st.o0?1:0,n=st.h?5:3,gap=st.h?.36:.52,a=look_(i);once("g",.1,()=>growl(90));
  if(mt<.85){t["y"+i]+=.25*seg(mt,0,.5);t["p"+i]=-.4*seg(mt,0,.5);t["x"+i]-=.05*sin(mt*50)}t["a"+i]=mt<3?a:-.4;t.ry=mt<3?a*.4*seg(mt,.2,.9):S.ry*.98;
  for(let q=0;q<n;q++){const T0=.9+q*gap,k=mt-T0;if(k>-.2&&k<0){t["p"+i]=-.35;t["j"+i]=.3}if(k>=0&&k<.22){t["j"+i]=.75;t["p"+i]=.2;t["z"+i]+=.16}once("f"+q,T0,()=>{kick(S,"rx",-1.5);kick(S,"z"+i,-2.6);kick(S,"p"+i,-3);hiss(.35,700,.4,250);boomS(170,.15,.3);fireball(maw(i),H.x+rnd(-.2,.2),.25,H.z+rnd(-.2,.2),.64,fc())})}
  if(mt>3&&mt<4.6){pant(t,i);t["z"+i]+=.12;t["a"+i]=-.3+i*.3}}},
 // sweeps the whole floor. When it is desperate it sweeps back again
 beam:{dur:()=>sweepEnd()+2.4,open:()=>[[sweepEnd()+.1,sweepEnd()+2.3]],run(t){const E=sweepEnd();
  if(mt<E){t.a0=-.95;t.a2=.95;t.p0=t.p2=.35;t.k0=t.k2=.8;t.y0-=.12;t.y2-=.12}
  if(mt<1.2){const k=seg(mt,0,.8);t.y1+=.2*k;t.z1-=.18*k;t.p1=-.25*k;t.j1=.35*k;t.x1=sin(mt*55)*.015;t.a1=-1.1*flip*k*.9;once("g",.1,()=>{growl(50,1);hiss(1,300,.3,1500)});if(Math.random()<.7*FR){const p=maw(1),a=rnd(0,TAU),r=rnd(1,2),m=cube(.09,.09,.09,0,0,0,half?0xbff2ff:0xffc857,1);add(m,.35,(e,d,q)=>m.position.set(p.x+cos(a)*r*(1-q),p.y+sin(a)*r*(1-q),p.z+.4*(1-q)))}}
  if(mt>1.2&&mt<E){let q=seg(mt,1.25,2.9);if(mt>2.95)q=1-seg(mt,3,4.65);const s=flip*mix(-1.2,1.2,q);t.a1=s*.95;t.p1=.42;t.j1=.85;t.z1+=.05;t.k1=0;beam.mat.color.setHex(fc());beam.set(maw(1),sin(s)*3.3,-1+cos(s)*3.3,seg(mt,1.2,1.32),fc());quake(.09);
   once("s",1.21,()=>{hiss(1.7,420,.6,260);boomS(60,1.6,.4)});once("s2",3,()=>{hiss(1.6,420,.6,260);boomS(66,1.5,.4)})}else beam.hide();
  if(mt>E&&mt<E+2.3){pant(t,1);t.y1-=.2;t.z1+=.22;t.p1=.75;t.k0=t.k2=0}}},
 // the neck goes nearly across the room and the teeth stick
 bite:{dur:4.6,open:[[1.4,3.6]],run(t){const L=clamp(D-.3,3,6),a=atan2(-.6,max(1.5,D-.6)),ex=.6+sin(a)*L,ez=.6+cos(a)*L;
  once("l",.05,()=>{lane(.6,.6,a,L+.7,1.25,1.1);growl(110,.9)});if(mt<1.05){const k=ease(seg(mt,0,.7));t.z2-=.42*k;t.y2+=.1*k;t.p2=-.12;t.j2=.55*k;t.x2+=.02*sin(mt*60);t.a2=a}
  if(mt>1.05&&mt<1.32&&inLane(.6,.4,a,L+.7,1.25))ouch();
  if(mt>=1.05&&mt<3.6){const k=seg(mt,1.05,1.2);aim(t,2,mix(1.2,ex,k),mix(1.8,.38,k),mix(.8,ez,k));t.a2=a;t.p2=.35;t.j2=k<1?.8:.12;t.rx=.05;once("s",1.05,()=>hiss(.2,600,.5,2600));once("h",1.2,()=>{boomS(85,.35,.7);quake(.25);bits(16,ex,.1,ez+.4,[0xb8a4a0,0x7a5a52],3,3)});if(mt>1.6){t.a2=a+.22*sin(mt*21);t.p2=.3+.08*sin(mt*33);t.z=-1.15}}
  once("r",3.6,()=>{hiss(.2,1800,.3,500);growl(160,.35)});if(mt>=3.6&&mt<4.5){t.p2=-.3;t.k2=1;t.a2=.6*sin(mt*16)}}},
 // fire from above, a stamp, and then all three are out of breath
 howl:{dur:6.1,open:()=>[[st.h?4.1:3.5,6]],run(t){
  if(mt<1.6)for(const i of[0,1,2]){t["p"+i]=-1*ease(seg(mt,.1,.6));t["j"+i]=.45*seg(mt,.3,.7);t["y"+i]+=.12;t["k"+i]=ko(i)?t["k"+i]:0}once("h",.3,()=>howl(half?260:210));if(mt>.4&&mt<1.5)quake(.05);
  const R=[[-3,4.6],[2.7,5.6],[-5,-3],[3.6,2.6],[-5.6,1.6],[-.9,7],[5.6,-1.4],[1.3,-5],[-2,-6.4],[6.4,3.4],[4.4,-5]];R.filter(([x,z])=>inRoom(x,z,.3)).forEach(([x,z],i)=>once("m"+i,.9+i*.15,()=>fireball(new THREE.Vector3(x+1,9,z-2),x,.1,z,1,fc())));for(let i=0;i<(st.h?4:3);i++)once("u"+i,1+i*.55,()=>fireball(new THREE.Vector3(H.x+1,9,H.z-2),H.x,.1,H.z,1,fc()));
  for(const k of st.h?[3,3.65]:[3]){once("slam"+k,k,()=>{ring(0,-.2,fc());boomS(55,.6,.7);quake(.3)});if(mt>k-.4&&mt<k){t.rx=-.28;t.y=.25}if(mt>k&&mt<k+.2)t.rx=.06}
  if(mt>(st.h?4:3.5)&&mt<6)for(const i of[0,1,2])pant(t,i)}},
 // the heads give up one at a time, the fire goes out, and under it was just a puppy
 end:{len:6.2,run(t){
  const D0=[.3,1.5,.9],big=mt<2.7;if(big){D0.forEach((d,i)=>{const k=ease(seg(mt,d,d+.6));t["y"+i]-=.62*k;t["z"+i]+=.12*k;t["p"+i]=.12+.75*k;t["k"+i]=k;once("d"+i,d,()=>growl(120-i*20,.4,.3));once("t"+i,d+.55,()=>{boomS(90,.2,.4);quake(.1)})});t.lie=ease(seg(mt,1.6,2.3));t.wag=0}
  once("poof",2.7,()=>{hiss(.6,500,.5,1600);S.sc=.34;bits(40,0,1,0,[0xc9bcc4,0xffffff,fc()],4,4,.26);S.lie=0;S.z=0});
  if(!big){t.sc=.36;t.lie=0;t.wag=2;t.z=S.z=mix(0,clamp(H.z-1.3,1,5),ease(seg(mt,3.3,4.3)));t.x=S.x=mix(0,clamp(H.x-.4,-4,4),ease(seg(mt,3.3,4.3)));t.y=abs(sin(mt*9))*.28*(mt>3.2);t.a0+=.3*sin(mt*5);t.a2+=.3*sin(mt*4+1);t.p1=-.25;t.p0=t.p2=-.15;for(const i of[0,1,2])t["j"+i]=.25+.12*sin(mt*13+i);if(mt>4.4){t.ry=.5*sin(mt*2)}once("y",3.4,()=>{growl(330,.12,.3)});once("y2",3.7,()=>growl(360,.12,.3))}}}
};
const choose=(d,last)=>pickOf([["fire",3],["beam",2.6],["howl",1.8],...(st.o2?[]:[["bite",3.2]])],last);
const spots=()=>{const z=boss.position.z,l=[[boss.position.x,z,1.45]];for(const q of B.heads){const p=local(q.h);l.push([p.x,p.z,.75])}return[l]};
// what the heads get up to between attacks. They do not always agree
const up_=i=>!ko(i),FI=fidgets([
 [.75,(t,q,e,f)=>{const i=st.o0?1:0;t["z"+i]+=.34*sin(clamp(q*2.4)*PI);t["j"+i]=.75*sin(clamp(q*2.4)*PI);t["p"+i]-=.25*e;t.rx+=.05*e;if(f)setTimeout(()=>growl(170,.18,.4),120)}],
 [.8,(t,q,e,f)=>{t.z1+=.3*sin(clamp(q*2)*PI);t.y1+=.12*e;t.j1=.8*sin(clamp(q*2)*PI);t.rx-=.05*e;if(f)growl(120,.3,.45)}],
 [1.5,(t,q,e,f)=>{t.a0=1.15*e;t.x0+=.12*e;t.a1=-1*e;t.p1+=.35*e;t.z0+=.16*e*max(0,sin(q*26));t.j0=.6*e*max(0,sin(q*26));t.z1+=.12*e*max(0,sin(q*26+2));t.j1=.55*e*max(0,sin(q*26+2));if(f)growl(95,.9,.35)},()=>!st.o0],
 [1.4,(t,q,e,f)=>{t.a2=-1.15*e;t.x2-=.12*e;t.a1=1*e;t.p1+=.35*e;t.z2+=.16*e*max(0,sin(q*24));t.j2=.6*e*max(0,sin(q*24));t.j1=.5*e*max(0,sin(q*24+2));if(f)growl(105,.8,.35)},()=>!st.o2],
 [1.5,(t,q,e)=>{const i=st.o2?1:2;t["y"+i]-=.62*e;t["z"+i]+=.3*e;t["p"+i]=.6*e;t["a"+i]=.5*sin(q*9)*e;t.rx+=.05*e}],
 [.9,(t,q,e,f)=>{for(const i of[0,1,2]){t["a"+i]+=.55*sin(q*40+i*.6)*e;t["j"+i]=.2*e}t.ry=.07*sin(q*40+1)*e;if(f)hiss(.6,900,.1,500)}],
 [1.3,(t,q,e,f)=>{PAW=[flip>0?0:1,q,3];t.rx+=.07*e;for(const i of[0,1,2])t["y"+i]-=.16*e;t.p1=.25*e;if(Math.random()<.25*FR){const p=local(b[flip>0?"FLft":"FRft"]);bits(1,p.x,.08,p.z,[0xffa040,0x5a4a4c],2,2,.09)}if(f)growl(70,1,.3)}],
 [1.2,(t,q,e,f)=>{t.sq=1-.1*e;t.rx+=.11*e;t.z1+=.12*e;for(const i of[0,1,2]){t["y"+i]-=.2*e;t["j"+i]=.3*e+.06*sin(q*60)*e}if(f)growl(58,1,.45)}]],.15,.7);let PAW=null;
const MO=sense(),SP=torso(),TL=follow(6),HV=n=>/^k|^sc$|^lie$|^wag$/.test(n)?14:/^j/.test(n)?[24,.5]:/^[ap]\d/.test(n)?[15,.48]:/^[xyz]\d/.test(n)?[17,.55]:/^[xz]$|^ry$/.test(n)?[15,.8]:[14,.45];
const V1=new THREE.Vector3(),V2=new THREE.Vector3(),V3=new THREE.Vector3(),V4=new THREE.Vector3(),CP=new THREE.Vector3(),TA=new THREE.Vector3(),Q1=new THREE.Quaternion(),BM=new THREE.Matrix4(),E1=new THREE.Euler(),c1=new THREE.Color(),PIV=new THREE.Vector3(0,.95,-.35);
const bez=(a,m,c,t,o)=>o.set(0,0,0).addScaledVector(a,(1-t)*(1-t)).addScaledVector(m,2*t*(1-t)).addScaledVector(c,t*t),bezT=(a,m,c,t,o)=>o.set(0,0,0).addScaledVector(a,-2*(1-t)).addScaledVector(m,2-4*t).addScaledVector(c,2*t).normalize();
for(const q of B.heads){const end=q.at.clone().add(new THREE.Vector3(0,-.02,-q.back));q.tan=[0,1,2,3].map(n=>bezT(q.root,q.mid,end,(n+.35)/4,new THREE.Vector3()).clone());q.mid0=q.mid.clone().sub(q.at)}
const O={stride:.23,time:.19,lift:.19,land:()=>{if(move!=="idle"||true)SFX.play("paw",{vol:.6,gap:.09})}};let flash=0,vx=0,lastZ=0;
 function pose(dt){const t={...REST};MOVES[move].run(t);const k=1-Math.exp(-dt*18);const pup=S.sc<.6;PAW=null;FI(t,dt,move==="idle"&&!pup);if(move!=="idle"&&move!=="end"&&mt<.32){const a=sin(mt/.32*PI);t.sq-=.05*a;for(const i of[0,1,2])t["y"+i]-=.08*a}
 if(move!=="end")for(const i of[0,2])if(ko(i)){t["y"+i]=-.28;t["z"+i]=.62;t["p"+i]=.8;t["k"+i]=1;t["j"+i]=.22;t["a"+i]=REST["a"+i]+.06*sin(clock*2)}
 heft(S,t,dt,HV);S.y=max(0,S.y);S.sc=clamp(S.sc,.01,1.1);if(move!=="beam")beam.hide();
 const far0=max(S.z0-REST.z0,S.z1-REST.z1,S.z2-REST.z2)*GO,adv=clamp((far0-.55)*.6,0,1.3);boss.position.set(S.x+sin(S.ry)*adv*K,S.y,S.z+cos(S.ry)*adv*K);boss.rotation.y=S.ry;rig.scale.setScalar(K*S.sc);boss.updateMatrixWorld(true);MO.step(boss,dt);const wk=gait(B.legs);
 // the body: breathes, leans, sinks, and dips a little with each step
 const reach=clamp(max(S.z0-REST.z0,S.z1-REST.z1,S.z2-REST.z2)*GO-.4)*.42,breath=sin(clock*2.1),drop=S.lie*.5+(1-S.sq)*1.6-wk.all*.022-breath*.012;
 E1.set(S.rx+clamp(-MO.surge*.05,-.12,.12),0,clamp(-MO.turn*.035,-.09,.09));Q1.setFromEuler(E1);BM.makeTranslation(PIV.x,PIV.y-drop,PIV.z+reach).multiply(new THREE.Matrix4().makeRotationFromQuaternion(Q1)).multiply(new THREE.Matrix4().makeTranslation(-PIV.x,-PIV.y,-PIV.z));
 // the body turns after whichever head is reaching furthest
 let lookA=0;for(const i of[0,1,2]){const w=1+max(0,(S["z"+i]-REST["z"+i])*3);lookA+=(S["a"+i]-REST["a"+i])*w/3}
 SP.bend(BM,b,at,dt,clamp(lookA,-1.2,1.2)*.3*(1-S.lie)+MO.turn*.13,.03*breath+S.rx*.35+wk.pitch*.05-clamp(MO.surge*.04,-.1,.1),wk.roll*.075+MO.side*.03);const CM=SP.C;b.chest.scale.setScalar(1+.03*breath+(pup?.05:0));b.spine.scale.setScalar(1+.02*breath);
 O.air=[0,1,2,3].map(i=>S.y>.12?1:i<2&&S.rx<-.16?1:0);O.vx=MO.vx;O.vz=MO.vz;O.paw=PAW;BEAST.feet(B.legs,rig,K*S.sc,dt,O);const inv=O.inv.copy(rig.matrixWorld).invert();
 B.legs.forEach((l,i)=>{V1.copy(l.world).applyMatrix4(inv);V2.copy(l.hipRest).applyMatrix4(i<2?CM:BM);l.solve(V2,V1,l.roll||0,0,(i%2?-1:1)*(.15+S.lie*.9))});TL.step(-MO.turn*.13-lookA*.1+.13*(1+S.wag)*sin(clock*(2.2+S.wag*5)),clamp(-MO.surge*.05+MO.up*.05,-.2,.2)+wk.all*.03,dt,15);
 // tail follows with a delay along its length
 for(let i=0;i<6;i++)b["tail"+i].rotation.set((i?.05:.0)-S.lie*(i<2?.45:-.12)+.07*sin(clock*2-i*.6)+TL.x[i],TL.y[i]*(1+i*.12),0);
 const dead=move==="end"&&mt>2.2&&!pup,pal=HOT[half?"blue":"fire"],fu=B.fire.u;[fu.uA,fu.uB,fu.uC].forEach((u,i)=>u.value.lerp(c1.setHex(pal[i]),k*.4));M.u.uGlow.value.lerp(c1.setHex(pal[0]).lerp(new THREE.Color(pal[1]),.35),k*.4);M.u.uHeat.value=mix(M.u.uHeat.value,dead?.04:half?1.5:1,k*.3);M.u.uTime.value=clock;M.u.uRim.value.copy(M.u.uGlow.value).multiplyScalar(1.25);flash=max(0,flash-dt*5);M.u.uFlash.value=flash;
 B.light.color.copy(M.u.uGlow.value);under.material.color.copy(M.u.uGlow.value);under.material.opacity=(dead?.05:.34)*S.sc*(.9+.1*sin(clock*9));under.position.y=.05-S.y;B.light.intensity=(dead?.15:1)*(.9+.15*sin(clock*13));fu.uK.value=mix(fu.uK.value,dead?0:half?1.22:1,k*.4);
 
 B.heads.forEach((q,i)=>{const ko=S["k"+i],hx=q.at.x+(S["x"+i]-REST["x"+i])*GO,hy=q.at.y+(S["y"+i]-REST["y"+i])*GO,hz=q.at.z+(S["z"+i]-REST["z"+i])*GO-min(adv,max(0,(S["z"+i]-REST["z"+i])*GO)),on=clamp(1-abs(hz-q.at.z)*1.2);V1.set(hx,hy,hz);V2.copy(q.at).applyMatrix4(CM).sub(q.at).multiplyScalar(on);V1.add(V2);V1.y+=(.026*sin(clock*2.1-.7-i*.9)+.012*sin(clock*5.3+i*2))*(1-ko);V1.x+=.03*sin(clock*1.3+i*2.2)*(1-ko);
  q.h.position.copy(V1);const roll=(.09*sin(clock*.9+i*2.1)-clamp(MO.turn*.06,-.16,.16)+.2*(S["a"+i]-REST["a"+i])*.4)*(1-ko)+(i===0?-.05:i===2?.05:0);q.h.rotation.set(S["p"+i]+S.rx*.4,S["a"+i],roll,"YXZ");q.h.scale.setScalar(pup?1.3:1);
  // neck: a curve from the shoulders to the back of the skull
  V2.copy(q.root).applyMatrix4(CM);V3.set(0,-.02,-q.back*(pup?1.3:1)).applyQuaternion(q.h.quaternion).add(V1);V4.copy(q.mid0).add(V1);V4.lerp(CP.copy(q.mid).applyMatrix4(CM),.5);const far=V2.distanceTo(V3);if(far>1)V4.lerpVectors(V2,V3,.45).y+=.22;
  q.neck.forEach((g,n)=>{const f=(n+.35)/4;bez(V2,V4,V3,f,g.position);bezT(V2,V4,V3,f,TA);BEAST.turn(q.tan[n],TA,g.quaternion);if(n>1){g.quaternion.slerp(q.h.quaternion,(n-1)*.22)}const w=far>1?mix(1,.72,sin(f*PI)*clamp(far-1)):1;g.scale.setScalar(w)});
  q.jaw.rotation.x=.1*(1-ko)+S["j"+i]*.9+.02*max(0,breath)*(1-ko);const hot=(move==="fire"&&i===(st.o0?1:0)&&mt<2.9||move==="beam"&&i===1&&mt<sweepEnd()||move==="howl"&&mt<1.6)?1:0;q.core.scale.setScalar(max(.001,mix(q.core.scale.x,hot*(.8+.3*sin(clock*30)),k)));q.core.hl.material.color.setHex(pal[1]);if(hot&&q.core.scale.x>.4&&Math.random()<dt*30){V3.copy(local(q.maw));BEAST.field.add({x:V3.x,y:V3.y,z:V3.z,s:rnd(.25,.45),dur:.3,c:pal[0]===0xff4d12?0xff6a2a:0x3fa8ff,vy:1})}
  // eyes follow the hero, blink, and go heavy when the head is spent
  q.blink-=dt;if(q.blink<-.14)q.blink=rnd(1.6,5);const bl=q.blink<0?1-sin(clamp(-q.blink/.14)*PI):1;V3.copy(HW);q.h.worldToLocal(V3);const lx=clamp(atan2(V3.x,V3.z),-.45,.45)*(move==="idle"?.5:1),ly=clamp(atan2(V3.y,hypot(V3.x,V3.z)),-.35,.3)*.7;q.eyes.forEach(e=>{e.anger=mix(half?.85:.75,-.2,ko);e.set((ko>.3&&dead?.04:mix(half?.68:.78,.3,ko))*bl,lx*(1-ko),ly*(1-ko));e.u.uDim.value=dead?.25:1});
  // ears lag behind the head
  if(q.last.lengthSq()===0)q.last.copy(V1);const vy=clamp((V1.y-q.last.y)/max(dt,.008),-3,3),vz=clamp((V1.z-q.last.z)/max(dt,.008),-4,4);q.last.copy(V1);q.ears.forEach((e,n)=>{const w=q.spr[n](-vy*.16-vz*.1-ko*.5+(S["j"+i]>.5?-.45:0)+.06*max(0,sin(clock*1.3+i*2+n)-.9)*8,dt);e.rotation.set(w,0,(n?1:-1)*w*.35)});
  q.stars.visible=move!=="end"&&!!(i===2?st.o2:i===0&&st.o0);q.stars.position.copy(V1);q.stars.position.y+=.42;q.stars.rotation.y=clock*3});
 for(const c of B.chains){c.g.getWorldPosition(V1);const dx=clamp((V1.x-c.p.x)/max(dt,.008),-3,3),dz=clamp((V1.z-c.p.z)/max(dt,.008),-3,3);c.p.copy(V1);c.g.parent.getWorldQuaternion(Q1).invert();c.g.quaternion.copy(Q1);const a=c.sx(dz*.25,dt),e=c.sz(-dx*.25,dt);c.L.forEach((l,n)=>l.rotation.set(a*(1+n*.3),0,e*(1+n*.3)))}
 F.forEach(f=>{if(f.rage)f.k=mix(f.k||0,half&&!dead?1:0,1-Math.pow(.92,FR))});B.fire.mesh.visible=boss.visible;B.fire.update()}
return{g:boss,S,REST,MOVES,pose,choose,spots,roam:3.8,pace:2.5,close:2.7,heads:3,high:()=>S.y,tall:2.7,hit(){kick(S,"sq",-1.1);kick(S,"rx",rnd(-.9,.3));const i=rnd(0,3)|0;kick(S,"z"+i,-2.6);kick(S,"a"+i,rnd(-5,5));kick(S,"p"+i,-2.5);flash=.45},reset(){Object.assign(S,REST)},off(){beam.hide();B.fire.mesh.visible=false},anger(){howl(240);quake(.3);bits(30,0,2.6,0,[0x3fa8ff,0xbff2ff],5,4,.2)}}},
// ----------------------------------------------------------------------
scowl(){
 // ---------- The Scowl: a giant's iron mask with no giant behind it ----------
const M={A:0x565862,D:0x33343d,L:0x8b8478,W:0x7a6248,dark:0x120e1a};for(const k of["A","D","L","W"])METAL.add(M[k]);
const GLOW=0xc77dff,PALE=0xf0d8ff,K=2.15,glowA=new THREE.MeshBasicMaterial({color:GLOW}),glowB=new THREE.MeshBasicMaterial({color:PALE}),deadM=new THREE.MeshBasicMaterial({color:0x1b1522});
function build(real){const g=new THREE.Group(),r=joint(g,0,0,0),m={g,r,chips:[],flames:[],eyes:[]};r.scale.setScalar(K);r.rotation.order="YXZ";
 const P=(to,w,h,d,x,y,z,c,ry=0,rx=0,rz=0,rad=.045)=>{const q=part(to,w,h,d,x,y,z,c,true,rad);q.rotation.set(rx,ry,rz);return q};
 const rivet=(to,x,y,z,s=.034)=>{const q=part(to,s,s,s,x,y,z,M.L,false,.016);return q};
 // the crown of the head, and a ridge of studs over the top
 sculpt(r,[[.16,.9,.56,.02],[.32,.92,.58,.01],[.48,.82,.52,-.01],[.61,.58,.4,-.03],[.68,.28,.22,-.04]],0,0,0,M.A);
 P(r,.12,.36,.07,0,.44,.27,M.D,0,-.26);for(const[y,z]of[[.34,.335],[.45,.31],[.56,.26]])rivet(r,0,y,z,.04);
 for(const k of[-1,1]){const side=joint(r,0,0,0),brk=k===1;if(brk)m.brk=side;
  P(side,.44,.2,.2,k*.235,.225,.29,M.W,k*.2,.12,k*.24,.06);for(let i=0;i<3;i++)rivet(side,k*(.1+i*.12),.205+i*.035,.4-i*.026,.045);   // heavy brow, pulled down in the middle
  P(side,.2,.6,.36,k*.4,-.04,.06,M.A,k*.12);P(side,.05,.5,.26,k*.505,-.02,.03,M.D);                                          // temple
  P(side,.36,.27,.17,k*.28,-.19,.25,M.A,k*.34,.05,-k*.16);for(let i=0;i<3;i++)rivet(side,k*(.17+i*.1),-.12-i*.014,.358-i*.042,.042); // cheek
  P(side,.26,.05,.12,k*.29,-.3,.27,M.W,k*.34,0,k*.42,.02);
  P(r,.12,.24,.3,k*.38,-.38,.05,M.D,k*.1);
  carve(r,roundRect(.32,.2,.05,0,3),.07,k*.215,.03,.285,M.L,{plane:"xy",hole:roundRect(.24,.12,.03,0,3),bevel:.015}).rotation.set(0,k*.18,k*.14);
  const e=new THREE.Mesh(soft(.25,.13,.03),real?glowA:deadM);e.position.set(k*.215,.03,.262);e.rotation.set(0,k*.18,k*.14);r.add(e);const pu=new THREE.Mesh(soft(.07,.07,.03,.02),real?glowB:deadM);pu.position.set(k*.2,.03,.285);r.add(pu);m.eyes.push({e,pu,x:k*.2});
  // broken horns, bolted on
  const h=sculpt(r,[[0,.15,.15],[.12,.13,.13,-.01],[k===1?.17:.34,k===1?.11:.05,k===1?.11:.05,-.05]],k*.37,.47,-.02,M.D);h.rotation.z=-k*.75;const c=sculpt(r,[[-.02,.19,.19],[.04,.19,.19]],k*.365,.465,-.02,M.W);c.rotation.z=-k*.75}
 // nose, top lip
 sculpt(r,[[-.3,.2,.2,.05],[-.24,.23,.24,.06],[-.05,.13,.17,.0],[.13,.1,.13,-.03]],0,0,.3,M.A);P(r,.5,.13,.14,0,-.345,.25,M.A,0,.08);for(const x of[-.2,.2])rivet(r,x,-.34,.325);
 // nails for top teeth
 for(const x of[-.17,-.085,0,.085,.17])sculpt(r,[[-.1,.02,.02],[0,.055,.05]],x,-.4,.25,M.L);
 // jaw hangs on two bolts
 const J=m.jaw=joint(r,0,-.36,0);sculpt(J,[[-.4,.36,.26,.14],[-.34,.5,.34,.12],[-.2,.62,.4,.09],[-.1,.6,.38,.08]],0,0,0,M.A);P(J,.34,.15,.08,0,-.27,.31,M.W,0,-.12,0,.05);for(const x of[-.12,.12])rivet(J,x,-.27,.358);P(J,.46,.05,.06,0,-.12,.27,M.D);for(const x of[-.2,-.07,.07,.2])sculpt(J,[[0,.06,.05],[.12,.015,.015]],x,-.1,.25,M.L);
 for(const k of[-1,1]){P(J,.08,.3,.16,k*.33,-.09,.02,M.D,0,0,0,.03);part(r,.05,.13,.13,k*.45,-.33,.03,M.L,true,.05)}
 // hollow behind: black inside, with the flame that wears it
 sculpt(r,[[-.36,.7,.05,-.09],[.1,.8,.05,-.1],[.5,.6,.05,-.1]],0,0,-.0,M.dark,false);
 const F=m.flame=joint(r,0,-.02,-.2);for(const[x,y,z,s]of[[0,-.2,0,2.1],[-.16,-.14,.02,1.4],[.16,-.14,.02,1.4],[0,.05,.02,1.4]]){const q=joint(F,x,y,z),a=new THREE.Mesh(loftGeo([[0,.13,.13],[.09,.19,.17],[.22,.13,.11],[.4,.01,.01]],0),real?glowA:deadM),b=new THREE.Mesh(loftGeo([[.01,.08,.2],[.08,.12,.2],[.22,.01,.02]],0),real?glowB:deadM);q.add(a,b);m.flames.push({q,s,n:x*9+y})}
 // crack through the forehead
 if(real){const cr=m.crack=joint(r,.17,.4,.285);for(const[x,y,l,a]of[[0,.12,.13,.3],[.03,.02,.12,-.5],[.0,-.07,.1,.45],[.07,.07,.09,-1.1]]){const q=new THREE.Mesh(soft(.022,l,.03),glowA);q.position.set(x,y,-(y>.1?.03:0));q.rotation.z=a;cr.add(q)}m.light=dimLight(GLOW);m.light.position.set(0,0,.9);r.add(m.light)}
 else r.traverse(o=>o.castShadow=false);
 return m}
const boss=new THREE.Group();scene.add(boss);const F=build(true),fakes=[1,2,3].map(()=>build(false));boss.add(F.g,...fakes.map(f=>f.g));
const beams=[floorBeam(GLOW,.24),floorBeam(GLOW,.24)];
const HY=1.75,REST={x:0,y:HY,z:-1.2,rx:0,ry:0,rz:0,jaw:0,sc:1,glow:1,jx:0,jz:0,jy:0,js:0,look:0},S={...REST};
const clang=(v=.3,f=520)=>sound((a,t)=>{for(const k of[1,1.51,2.27,3.4]){const o=a.createOscillator(),g=a.createGain();o.type="triangle";o.frequency.value=f*k;g.gain.setValueAtTime(v/k,t);g.gain.exponentialRampToValueAtTime(.001,t+.7/k+.1);o.connect(g).connect(SFX.out());o.start(t);o.stop(t+.8)}});
const moan=(f=90,d=.9)=>SFX.play("mask_voice",{rate:max(.7,min(1.6,f/90)),vol:min(1.2,.5+d*.5)}),eye=i=>local(F.eyes[i].e),smoke=()=>{if(Math.random()<.14*FR){const p=eye(Math.random()*2|0),m=cube(.15,.15,.15,p.x,p.y,p.z,0x9a86b0,1);add(m,.9,(e,d,q)=>{m.position.y=p.y+e.t*1.6;m.scale.setScalar(1-q)})}};
let ghosts=0,spin=0;
let px=0,pz=0,pa=0,popped=false,hp0=0;
const Zc=()=>clamp(D*.6,1.2,2.6);
const MOVES={
 // only an old mask, face down on the floor. Then something looks out of it
 enter:{begin(){S.y=.6;S.rx=1.4;S.glow=-.4;S.jaw=0},run(t){
  if(mt<1.15){t.y=.6;t.rx=1.4;t.glow=mt<.5?-.4:Math.sin(mt*47)>.1?1.6:-.2;t.rz=mt>.75?.05*sin(mt*55):0;once("f",.5,()=>{clang(.1,900);hiss(.6,900,.12,300)});once("r",.75,()=>{clang(.16,480);boomS(60,1.1,.35)});if(mt>.75)quake(.05)}
  if(mt>=1.15&&mt<2.1){const k=ease(seg(mt,1.15,2));t.y=mix(.6,HY+.45,k);t.rx=mix(1.4,.05,k);t.rz=.1*sin(mt*13)*(1-k);t.glow=1.2;once("u",1.15,()=>{hiss(.8,300,.45,1500);bits(20,0,.2,-.6,[0x8b8478,0x4a4460,GLOW],3,3.4,.16)})}
  once("h",2.12,()=>{moan(62,1.6);clang(.35,170);boomS(48,.7,.8);quake(.42);bits(26,0,1.7,-.4,[GLOW,PALE,M.L],5,4,.2)});if(mt>2.12&&mt<3.45){t.y=HY+.3;t.rx=-.22+.02*sin(mt*41);t.jaw=.95;t.glow=3;t.x=.04*sin(mt*57)}}},
 idle:{run(t){t.y+=.14*sin(clock*1.6);t.rz=.05*sin(clock*.9);t.rx=.05*sin(clock*1.2);t.look=sin(clock*.8);t.x=.6*sin(clock*.55);t.rx+=going*.16;const w=mt%6;if(w>4.4&&w<5.2){t.jaw=.5+.1*sin(mt*30)}}},
 // tips back, then goes face first into the floor
 butt:{dur:4.7,open:[[1.4,4]],soft:2,end(){if(mt>1.3)rebase(S.x,S.z+1.2)},run(t){const L=clamp(D-.3,2.6,6.2);
  once("l",.05,()=>{lane(0,-.8,0,L+2.6,2.1,1.1);moan(70)});if(mt<1.05){const k=ease(seg(mt,0,.8));t.z=-1.2-.9*k;t.y=HY+.9*k;t.rx=-.45*k;t.rz=.03*sin(mt*50)}
  if(mt>1.08&&mt<1.34&&inLane(0,-1.4,0,(L+2.2)*seg(mt,1.02,1.28),2))ouch();
  if(mt>=1.05&&mt<4){const k=seg(mt,1.05,1.28);t.z=mix(-2.1,L,k);t.y=mix(2.6,.72,k*k);t.rx=mix(.2,1.18,k);S.z=t.z;S.y=t.y;S.rx=t.rx;once("w",1.05,()=>hiss(.3,300,.5,1500));once("h",1.28,()=>{clang(.35,190);boomS(50,.6,.9);quake(.42);bits(22,0,.1,L+.6,[0x4a3a66,0x8b8478,0x544274],4,4);if(st.h)ring(0,L,0xff5dc8)});if(mt>1.7){t.rz=S.rz=.09*sin(mt*24)*(mt%1<.55);t.jaw=.25*abs(sin(mt*12))}}
  once("u",4,()=>{clang(.2,300);quake(.12);bits(10,0,.2,L+.3,[0x4a3a66,0x544274],3,3)});if(mt>4)t.z=L}},
 // two beams close on you like scissors
 eyes:{dur:5.4,open:[[3.2,5.3]],run(t){
  if(mt<1.1){t.glow=1+2*seg(mt,0,1);t.rx=.12;t.y+=.35*seg(mt,0,.8);once("m",.05,()=>{moan(110,1);hiss(1,900,.2,2600)})}
  if(mt>1.1&&mt<2.95){const q=ease(seg(mt,1.15,2.8)),A=mix(1.35,-.55,q);t.y+=.35;t.rx=.2;t.glow=3;t.jaw=.12;[0,1].forEach(i=>{const s=(i?1:-1)*A;beams[i].set(eye(i),sin(s)*2.8,-1.2+cos(s)*2.8,seg(mt,1.1,1.25),half?0xff5dc8:GLOW)});quake(.06);once("z",1.12,()=>hiss(1.8,1500,.45,700))}else beams.forEach(b=>b.hide());
  if(mt>2.95&&mt<5.3){t.y=.85;t.rx=1;t.z=0;t.glow=.35;t.jaw=.4;smoke();once("c",3.25,()=>{clang(.2,260);quake(.12)})}}},
 // the jaw comes off, chomps its way down the lane and back again behind you
 jaw:{dur:4.9,open:[[1.9,3.7]],run(t){const L=min(clamp(D+2.4,5.4,8),reach(0,-1.2,0)-1.6);
  if(mt<.9){t.jaw=.35*abs(sin(mt*28))*seg(mt,0,.4);once("r",.1,()=>{clang(.12,700);moan(130,.7)});once("l",.15,()=>lane(0,-.2,0,L+.6,1.2,.85))}
  if(mt>=.9&&mt<3.95){const a=seg(mt,.9,1.75),b=seg(mt,2.75,3.8),c=ease(a)*(1-ease(b));t.js=S.js=1;S.jz=t.jz=c*(L+1.2);const want=b>0?clamp(H.x,-2.2,2.2):0;S.jx=t.jx=sin(c*PI)*(b>0?want*1.1:.35);S.jy=t.jy=-(HY-.95)*min(1,c*4);const jz=S.z+S.jz,jx=S.x+S.jx;if((a<1||b>0&&b<1)&&inDisc(jx,jz,.62,.9))ouch();
   once("l2",2.3,()=>{const w=clamp(H.x,-2.2,2.2);lane(w*1.05,L-.6,atan2(-w,-(L-1))||PI,L-1,1.2,.8)});once("f",.9,()=>{clang(.25,420);hiss(.4,500,.4,1800)});once("b",2.8,()=>hiss(.8,500,.4,1900));if(mt<3.8&&(mt%.24)<.02)boomS(260,.05,.25);once("k",3.82,()=>{clang(.35,340);quake(.12)});t.y=HY+.1;t.rx=-.12;t.jaw=0}
  if(mt>4&&mt<4.8)t.rz=.1*sin(mt*20)*(4.8-mt)}},
 // four of them. Only one has light in its eyes and a flame behind it. Hit that one and the rest burst
 faces:{dur:7,open:[[4.95,6.95]],begin(f){popped=false;hp0=f?f.hp:0},run(t){
  t.ry=mt<1?ease(seg(mt,0,1))*TAU*2:0;ghosts=mt>.9&&mt<4.95?1:0;once("s",.1,()=>{moan(120,1);hiss(1,400,.4,2000)});once("p",.95,()=>{clang(.2,600);bits(20,0,1.8,-1.2,[GLOW,PALE],4,3)});
  if(host&&!popped&&A_&&mt>1.4&&mt<4.8&&A_.f&&A_.f.hp<hp0-2){popped=true;LOG.mark("face");A_.t=4.9}
  if(mt>=1&&mt<5){const cz=Zc(),R=3.9;spin=(mt-1)*.85*flip+PI;const pos=i=>{const a=spin+i*PI/2;let r=R*seg(mt,.95,1.35),dash=0;[[1.7,1],[2.45,3],[3.2,0],[3.95,2]].forEach(([T0,w])=>{if(w===i){const k=seg(mt,T0,T0+.75);if(k>0&&k<1)dash=sin(k*PI)}});return{x:sin(a)*r*(1-dash*1.5),z:cz+cos(a)*r*(1-dash*1.5),a:a+PI,d:dash}};
   const p=pos(0);t.x=p.x;t.z=p.z;S.x=mix(S.x,p.x,1-Math.pow(.6,FR));S.z=mix(S.z,p.z,1-Math.pow(.6,FR));S.ry=p.a;t.ry=p.a;t.rx=p.d*.5;t.y=HY-p.d*.65;if(p.d>.2&&inDisc(S.x,S.z,.95,1.3))ouch();fakes.forEach((f,i)=>{const q=pos(i+1);f.g.position.set(q.x,HY+.12*sin(clock*2+i)-q.d*.65,q.z);f.r.rotation.set(q.d*.5,q.a,0);f.jaw.rotation.x=q.d*.6;if(q.d>.2&&inDisc(q.x,q.z,.95,1.3))ouch()});
   [1.72,2.47,3.22,3.97].forEach((T0,i)=>once("d"+i,T0,()=>{hiss(.4,300,.4,1400);moan(150,.3)}))}
  once("pop",4.95,()=>{clang(.35,240);boomS(80,.4,.6);quake(.25);for(const f of fakes)bits(16,f.g.position.x,1.6,f.g.position.z,[M.L,GLOW,0x33343d],4,3,.2);px=S.x;pz=S.z;pa=S.ry});
  if(mt>=4.95&&mt<6.9){t.x=px;t.z=pz;t.ry=pa;t.y=.85;t.rx=.95;t.rz=.06*sin(mt*9);t.glow=.4;t.jaw=.35;smoke()}
  if(mt>=6.9)t.ry=S.ry>PI?TAU:0}},
 // the crack runs down, the iron bursts, and what is left is a mask your size
 end:{len:4.8,run(t){
  if(mt<1.7){t.x=S.x*.9+.07*sin(mt*60)*seg(mt,0,1);t.glow=1+3*seg(mt,0,1.6);t.jaw=.7*seg(mt,.2,1);t.rx=-.2;t.y+=.3*seg(mt,0,1.6);once("m",.1,()=>moan(75,1.6));[.4,.8,1.15,1.4].forEach((k,i)=>once("c"+i,k,()=>{clang(.2,400+i*120);bits(6,S.x,2,-.5,[GLOW,M.L],3,3)}))}
  once("b",1.7,()=>{clang(.4,150);boomS(45,.9,.9);quake(.45);bits(46,0,1.8,-1,[M.L,0x565862,0x33343d,GLOW,PALE],5.5,5,.26);S.sc=.3;S.z=-1});
  if(mt>=1.7){t.sc=.31;t.glow=.6;const q=seg(mt,1.75,2.6);S.z=t.z=mix(-1,2.8,q);S.y=t.y=mix(1.7,.42,q)+sin(q*PI)*1.4;t.rx=S.rx=q<1?mt*9:-.12;if(mt>2.7){t.ry=S.ry=(mt-2.7)*1.2;t.y=S.y=.7+.08*sin(mt*2.4);if(Math.random()<.08*FR)bits(1,rnd(-.4,.4),.3,2.8,0xffc857,.4,2,.08)}once("l",2.6,()=>clang(.15,800))}}}
};
const choose=(d,last)=>pickOf([["butt",3],["eyes",2.6],["jaw",2.6],["faces",half?3:1.8]],last);
const spots=()=>[[[S.x,S.z,1.15]]];
const FI=fidgets([
 [1.2,(t,q,e)=>{t.rz=.42*flip*e;t.look=flip*e;t.z+=.35*e}],
 [.9,(t,q,e,f)=>{t.jaw=.6*abs(sin(q*PI*4))*e;t.rx-=.1*e;t.y+=.05*sin(q*60)*e;if(f)for(const k of[.2,.42,.64])setTimeout(()=>clang(.07,900),k*900)}],
 [1.3,(t,q,e,f)=>{t.z+=1.1*e;t.y-=.28*e;t.rx+=.24*e;t.glow=1+.9*e;t.jaw=.3*e;if(f)moan(82,.9)}],
 [1,(t,q,e,f)=>{t.rz=.12*sin(q*42)*e;t.ry=.18*sin(q*42+1)*e;if(f){clang(.08,500);hiss(.5,500,.1,300)}}],
 [1.3,(t,q,e)=>{t.ry=.55*sin(q*TAU)*e;t.look=1.4*sin(q*TAU);t.rz-=.12*sin(q*TAU)*e}],
 [1.1,(t,q,e,f)=>{t.rx=-.4*e;t.y+=.3*e;t.jaw=.95*sin(clamp((q-.3)*2)*PI);t.glow=1+.7*e;if(f)setTimeout(()=>moan(130,.6),300)}]],.15,.7);
const MO=sense(),LG=BEAST.spring(55,4.5),TW=BEAST.spring(55,4.5),JW=BEAST.spring(130,5),HV=n=>/^r[xz]$/.test(n)?[12,.32]:n==="y"?[10,.42]:/^[xz]$/.test(n)?[11,.6]:n==="jaw"?[23,.36]:n==="look"?[10,.6]:13;let blink=2;
// the points that stick out furthest, so it is quick to tell how far the mask reaches down when it tips over. Whatever would go through the floor lifts it instead
const outer=(top,skip)=>{const l=[],v=new THREE.Vector3(),I=new THREE.Matrix4();top.updateWorldMatrix(true,true);I.copy(top.matrixWorld).invert();const go_=o=>{if(skip.includes(o))return;if(o.isMesh){const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++)l.push(v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).applyMatrix4(I).clone())}o.children.forEach(go_)};go_(top);
 const best=new Set();for(let i=0;i<90;i++){const y=1-2*(i+.5)/90,r=Math.sqrt(1-y*y),a=i*2.39996;v.set(cos(a)*r,y,sin(a)*r);let b=null,m=-9;for(const p of l){const d=p.dot(v);if(d>m){m=d;b=p}}if(b)best.add(b)}return[...best]};
for(const m of[F,...fakes]){m.top=outer(m.r,[m.jaw,m.flame,m.light]);m.low=outer(m.jaw,[])}
const LOW=new THREE.Vector3(),under=(m,jaw)=>{m.r.updateMatrix();m.jaw.updateMatrix();let y=9;if(!jaw)for(const p of m.top)y=min(y,LOW.copy(p).applyMatrix4(m.r.matrix).y);for(const p of m.low)y=min(y,LOW.copy(p).applyMatrix4(m.jaw.matrix).applyMatrix4(m.r.matrix).y);return y+m.g.position.y};
const keepUp=(m,loose)=>{if(loose){const y=under(m,true);if(y<.03)m.jaw.position.y+=(.03-y)/K;return}const y=under(m,false);if(y<.03)m.g.position.y+=.03-y};
function pose(dt){ghosts=0;const t={...REST};MOVES[move].run(t);FI(t,dt,move==="idle");if(move!=="idle"&&move!=="end"&&move!=="enter"&&mt<.28)t.y-=.16*sin(mt/.28*PI);const k=1-Math.exp(-dt*13);if(S.ry>TAU-.01&&t.ry<.1)S.ry-=TAU*Math.round(S.ry/TAU);if(t.ry>S.ry+3)S.ry=t.ry;heft(S,t,dt,HV);S.y=max(.42,S.y);S.jaw=clamp(S.jaw,-.05,1.2);
 if(!(move==="eyes"&&mt>1.1&&mt<2.95))beams.forEach(b=>b.hide());
 F.g.position.set(S.x,S.y+(move==="idle"||S.y>1.2?.1*sin(clock*2):0),S.z);F.r.rotation.set(S.rx,S.ry,S.rz);F.r.scale.setScalar(K*S.sc);MO.step(F.r,dt);
 // iron with no neck: it swings after its own weight, and the flame it wears streams out behind
 const air_=S.sc>.5&&S.y>1?1:0,lx=LG(clamp(MO.fwd*.07+MO.surge*.05,-.4,.4)*air_,dt),lz=TW(clamp(-MO.side*.09-MO.turn*.08,-.4,.4)*air_,dt),jl=JW(clamp(-MO.up*.1-MO.surge*.06,-.25,.35),dt);if(move!=="faces"){F.r.rotation.x+=lx;F.r.rotation.z+=lz}F.flame.rotation.set(clamp(-MO.fwd*.16-MO.surge*.05+MO.up*.05,-1,.7),0,clamp(MO.side*.14+MO.turn*.12,-.8,.8)+.1*sin(clock*2.3));
 F.jaw.rotation.set(max(-.04,S.jaw*.75+.04+.035*sin(clock*2.6)+jl)+(S.js>.5?.0:0),S.js>.5?mt*9:0,0);const c=cos(S.ry),s=sin(S.ry);F.jaw.position.set(S.js>.02?S.jx/K:0,-.36+S.jy/K-(S.jaw*.04),S.js>.02?S.jz/K:0);
 keepUp(F,S.js>.02);fakes.forEach(f=>{f.g.visible=ghosts>0;if(ghosts)keepUp(f)});
 const g=S.glow*(.9+.12*sin(clock*17));glowA.color.setHex(half?0xff5dc8:GLOW).multiplyScalar(clamp(.45+.55*g,.25,1.25));glowB.color.setHex(PALE).multiplyScalar(clamp(.4+.6*g,.2,1));F.light.intensity=.9*g*S.sc;F.light.color.setHex(half?0xff5dc8:GLOW);beams.forEach(b=>b.mat.color.setHex(half?0xff5dc8:GLOW));
 for(const m of[F,...fakes])m.flames.forEach(f=>{const w=sin(clock*8+f.n);f.q.scale.set(f.s*(1-.08*w),f.s*(.9+.2*w)*(half?1.25:1),f.s*(1-.08*w))});
 blink-=dt;if(blink<-.16)blink=rnd(1.5,4.5);const bk=blink<0?max(.08,1-sin(clamp(-blink/.16)*PI)):1;F.eyes.forEach((e,i)=>{e.pu.position.x=e.x+S.look*.05;e.e.scale.y=(S.glow>1.5?.6:half?.8:1)*bk;e.pu.scale.y=bk});
 F.brk.visible=!half;F.crack.scale.setScalar(half?1.5:1)}
return{g:boss,S,REST,MOVES,pose,choose,spots,roam:3.8,pace:2,close:3,high:()=>max(0,S.y-1.75),tall:3,hit(){kick(S,"rx",-2.6);kick(S,"rz",rnd(-3,3));kick(S,"jaw",4);kick(S,"y",.8);clang(.08,900)},reset(){Object.assign(S,REST);ghosts=0},off(){beams.forEach(b=>b.hide())},anger(){clang(.4,200);boomS(60,.6,.7);quake(.3);bits(26,.9,2,-.6,[M.A,M.W,M.L,GLOW],4.5,4,.24)}}},
// ----------------------------------------------------------------------
dragons(){
 // ---------- Rime and Ash: two dragons, one floor. Ice and fire, and attacks that need both ----------
const boss=new THREE.Group();scene.add(boss);const K=1.76,GO=1.86/K;
const LOOK=[ // 0 Rime, white with blue eyes. 1 Ash, black with red eyes
 {skin:0xe3ebf5,dark:0xb4c8de,belly:0x8fb4d8,web:0x5d9fe0,bone:0xc9d8ea,horn:0x9fdcff,claw:0x7fb6e6,mouth:0x2c4a80,eye:0x2f9bff,glow:0x8fe0ff,hot:0xe8fbff},
 {skin:0x34303f,dark:0x232030,belly:0x6d2a35,web:0x8f2234,bone:0x3f3a4b,horn:0x8b8092,claw:0xa89aa8,mouth:0x7a1420,eye:0xff2a3c,glow:0xff5a2a,hot:0xffd08a}];

const EYE=[[["head",[0.0829,1.7672,1.5989],0.037],["head",[-0.0829,1.7672,1.5989],0.037]],[["head",[0.1152,1.7864,1.6196],0.042],["head",[-0.1152,1.7864,1.6196],0.042]]];
const HD=new THREE.Vector3(0,1.7,1.46),RT=new THREE.Vector3(0,1.2,.5),MD=new THREE.Vector3(0,1.98,.78),X0=new THREE.Vector3(1,0,0),PIV=new THREE.Vector3(0,1,-.3);
const bez=(a,m,c,t,o)=>o.set(0,0,0).addScaledVector(a,(1-t)*(1-t)).addScaledVector(m,2*t*(1-t)).addScaledVector(c,t*t),bezT=(a,m,c,t,o)=>o.set(0,0,0).addScaledVector(a,-2*(1-t)).addScaledVector(m,2-4*t).addScaledVector(c,2*t).normalize();
const Qa=new THREE.Quaternion(),Qb=new THREE.Quaternion(),turnBy=(d0,p0,d1,p1)=>{const a=BEAST.frame(d0,p0,new THREE.Quaternion()).clone().invert();return BEAST.frame(d1,p1,new THREE.Quaternion()).clone().multiply(a)};
const build=n=>{const C=LOOK[n],ash=n===1,g=joint(boss,0,0,0),M=BEAST.skin(BAKED[ash?"ash":"rime"],{tile:"scale",scale:2.6,glow:C.glow,rim:ash?0xb04a3a:0x7fb8f0,ink:ash?0x0c090f:0x24304a});g.add(M.root);if(ash)M.mesh.material.color.setRGB(1.5,1.45,1.5);const b=M.bones,at=n=>b[n].userData.rest,D={g,M,b,at,rig:M.root,legs:[],hs:ash?1.2:1.12};
 const w=ash?1.17:1;D.legs=[["FL",1],["FR",-1],["HL",1],["HR",-1]].map(([q,k])=>{const f=q[0]==="F";return BEAST.leg(M,[q+"up",q+"lo",q+"ft"],f?[k*.36*w,0,.42]:[k*.33*w,0,-.68],f?-1:1)});D.O={stride:.25,time:.22,lift:.2,tuck:[[0,.42,-.12],[0,.42,-.12],[0,.36,-.62],[0,.36,-.62]].map(p=>new THREE.Vector3(...p)),air:[0,0,0,0],land:()=>SFX.play("paw",{vol:.6,gap:.09})};
 D.eyes=EYE[n].map(([h,p,r])=>BEAST.eye(b[h],p,r,p[0]>0?1:-1,ash?{iris:0xffd060,rimC:0xff1a18,lid:0x2c2733,anger:.8,out:.66}:{iris:0xe4fbff,rimC:0x1f8cff,lid:0x8fb0d2,anger:.7,out:.72}));
 D.maw=joint(b.head,0,-.05*D.hs,.42*D.hs);D.core=new THREE.Mesh(new THREE.IcosahedronGeometry(.085,2),new THREE.MeshBasicMaterial({color:C.hot}));D.core.scale.setScalar(.001);D.maw.add(D.core);D.halo=halo(C.glow,1.1,.8);D.core.add(D.halo);
 D.light=dimLight(C.glow);D.light.position.set(0,1.5,1.3);M.root.add(D.light);D.stars=joint(M.root,0,0,0);for(let a=0;a<3;a++)D.stars.add(cube(.07,.07,.02,cos(a/3*TAU)*.3,0,sin(a/3*TAU)*.3,0xffc857,1));
 D.end0=HD.clone().add(new THREE.Vector3(0,-.03,-.15*D.hs));D.tan=[0,1,2,3,4,5].map(i=>bezT(RT,MD,D.end0,(i+.35)/6,new THREE.Vector3()).clone());
 // wings: the baked pose is spread flat. Work out the folded pose once, then blend between the two
 D.wings=["L","R"].map(s=>{const k=s==="L"?1:-1,dir=(a,b)=>at(b).clone().sub(at(a)),N=["wS","wE","wW"].map(q=>b[q+s]),F=[0,1,2,3].map(i=>b["f"+i+s]),X=.88,tips=[[2.12*X,1.3,.02],[1.95*X,1.28,-.62],[1.42*X,1.27,-1.06],[.78*X,1.26,-1.2]].map(p=>new THREE.Vector3(k*(.17*w+p[0]),p[1],p[2]).sub(at("wW"+s))),U=new THREE.Vector3(0,1,0),side=new THREE.Vector3(k,.32,0).normalize(),V=(x,y,z)=>new THREE.Vector3(k*x,y,z);
  const world=[turnBy(dir("wS"+s,"wE"+s),U,V(.42,.5,-.75),side),turnBy(dir("wE"+s,"wW"+s),U,V(.1,.5,.85),side),turnBy(tips[0],U,V(.1,-.12,-1),side)],fw=[[.12,-.02,-1],[.1,-.16,-1],[.07,-.32,-1],[.03,-.5,-1]].map((d,i)=>turnBy(tips[i],U,V(...d),side));
  const fold=[world[0],world[0].clone().invert().multiply(world[1]),world[1].clone().invert().multiply(world[2])],ff=fw.map(q=>world[2].clone().invert().multiply(q));return{k,N,F,fold,ff,sp:BEAST.spring(90,9)}});
 const FL=[];if(ash){const E=at("tail7");FL.push({bone:b.tail7,p:[0,E.y+.1,E.z-.05],d:[0,1,-.2],s:.5},{bone:b.tail7,p:[.03,E.y+.06,E.z+.08],d:[.3,1,-.4],s:.34});for(let i=0;i<5;i++)FL.push({bone:b[i<2?"chest":i<4?"spine":"hips"],p:[0,1.42-i*.03,.3-i*.2],d:[0,1,-.8],s:.42,rage:1})}
 if(FL.length){D.fire=BEAST.flames(FL,[0xff4212,0xff962a,0xffedb0]);scene.add(D.fire.mesh);D.fire.mesh.visible=false}
 D.lit=new THREE.MeshBasicMaterial({color:C.glow});D.blink=rnd(1,4);D.charge=0;D.last=new THREE.Vector3();return D};
const DR=[build(0),build(1)];
const eggs=[0,1].map(n=>{const g=joint(boss,0,0,0),C=LOOK[n];sculpt(g,[[0,.3,.3],[.14,.54,.54],[.34,.6,.6],[.58,.46,.46],[.76,.2,.2]],0,0,0,C.skin);for(let i=0;i<9;i++){const a=i*2.4,y=.16+i*.055,r=[.28,.29,.3,.3,.29,.27,.25,.22,.19][i],m=new THREE.Mesh(soft(.1,.1,.03),DR[n].lit);m.position.set(sin(a)*r,y,cos(a)*r);m.rotation.set(0,a,.78);g.add(m)}g.visible=false;return g});
const beams=[0,1].map(n=>BEAST.stream([LOOK[n].glow,n?0xffb04a:0xc4f1ff,0xffffff]));for(const b of beams){const s=b.set;b.set=(f,t,q=1)=>s(f,t,.42*(1+.08*sin(clock*60))*max(.05,q))}
// breath: fire or frost in tongues that widen as they go
const cones=[0,1].map(n=>{const s=BEAST.stream([n?0xff4a14:0x4fb0f5,n?0xffa233:0xb4e6ff,n?0xfff0b4:0xffffff],{wide:1});return s});
const breath=(i,n,to,w)=>{const f=maw(i),W=w*(1+.05*sin(clock*50));cones[n].set(f,to,W,W*.6);for(let i=2*FR+Math.random()|0;i-->0;){const u=rnd(.55,1),p=f.clone().lerp(to,u).add(new THREE.Vector3(rnd(-w,w)*u*.8,rnd(-.2,.5),rnd(-w,w)*u*.6));if(n)BEAST.field.add({x:p.x,y:max(.05,p.y),z:p.z,s:rnd(.4,.8),dur:rnd(.3,.5),c:Math.random()<.7?0xff6a2a:0xffa03a,vy:1});else{const s=rnd(.05,.11),m=cube(s,s,s,p.x,p.y,p.z,[0xbfe9ff,0xffffff][i&1],1);add(m,rnd(.3,.6),(e,d,q)=>{m.position.y=p.y+.2-e.t*1.2*q;m.rotation.set(e.t*9,e.t*7,0);m.scale.setScalar(1-q)})}}};
const maw=i=>local(DR[i].maw);
const roar=(f,d=.9,v=.5)=>SFX.play("roar_fire",{vol:min(1,v*2),rate:max(.85,min(1.5,f/56))});
const shriek=(f=700,d=.7)=>SFX.play("roar_ice",{vol:min(1,d),rate:max(.75,min(1.5,f/620))});
const voice=(n,d=.9)=>n?roar(56,d,.5):shriek(620,d);const flapS=()=>SFX.play("flap");
// frost left on the floor, and pillars of ice that push up through it
const frost=(x,z,secs,s=1)=>{const g=new THREE.Group();for(const[a,w]of[[0,1.2],[.8,1]]){const m=own(new THREE.BoxGeometry(w*s,.05,w*s*.7),new THREE.MeshLambertMaterial({color:0xbfe8ff,transparent:true,opacity:.8}));m.rotation.y=a+x;g.add(m)}g.position.set(x,.03,z);add(g,secs,(e,d,q)=>{const k=min(1,e.t*8)*(1-seg(q,.8,1));g.scale.set(max(.01,k),1,max(.01,k))});if(Math.random()<.6)shard(x+rnd(-.4,.4),z+rnd(-.3,.3),secs*.8,rnd(.3,.6))};
const ICE=()=>new THREE.MeshLambertMaterial({color:0x9fdcff,emissive:0x2f78b0,emissiveIntensity:.5,transparent:true,opacity:.9});
const shard=(x,z,secs,h)=>{const m=own(new THREE.ConeGeometry(.17*h+.06,h,5).translate(0,h/2,0),ICE());m.castShadow=true;m.position.set(x,0,z);m.rotation.set(rnd(-.3,.3),rnd(0,TAU),rnd(-.3,.3));add(m,secs,(e,d,q)=>m.scale.setScalar(max(.01,min(1,e.t*10)*(1-seg(q,.85,1)))))};
const pillar=(x,z,t1,h=2.3)=>{const g=new THREE.Group(),M=[[0,0,.62,h,0,0],[.42,.12,.34,h*.62,.1,-.2],[-.4,.1,.36,h*.7,.05,.2],[.1,.34,.3,h*.45,.22,0]];for(const[a,b,r,hh,rx,rz]of M){const m=own(new THREE.CylinderGeometry(r*.5,r,hh*.72,6).translate(0,hh*.36,0),ICE()),c=own(new THREE.ConeGeometry(r*.5,hh*.28,6).translate(0,hh*.86,0),ICE());m.castShadow=true;for(const q of[m,c]){q.position.set(a,0,b);q.rotation.set(rx,0,rz);g.add(q)}}g.position.set(x,0,z);
 add(g,t1,(e,d,q)=>{const k=min(1,e.t*7);g.scale.set(1,max(.01,k*(1+.15*sin(min(1,e.t*4)*PI))),1)},()=>{hiss(.4,3400,.3,900);bits(16,x,1,z,[0x9fdcff,0xffffff],3.4,3,.2)});boomS(120,.25,.35);hiss(.2,3000,.3,1500);bits(8,x,.2,z,[0x9fdcff,0xffffff],2.4,3,.14)};
const REST={x:0,z:-1.6};for(const i of[0,1])Object.assign(REST,{["x"+i]:i?3.2:-3.2,["y"+i]:0,["z"+i]:-1.8,["r"+i]:i?-.4:.4,["rx"+i]:0,["rz"+i]:0,["s"+i]:1,["hx"+i]:0,["hy"+i]:1.66,["hz"+i]:1.02,["ha"+i]:0,["hp"+i]:.12,["j"+i]:.04,["f"+i]:.86,["fl"+i]:0,["u"+i]:0,["k"+i]:0,["g"+i]:0,["sc"+i]:1,["ly"+i]:0});
const S={...REST};
// where a dragon stands or flies: spread wings, tucked legs, wings beating
const fly=(t,i,x,y,z,r,beat=1)=>{Object.assign(t,{["x"+i]:x,["y"+i]:y+(y>.3?.14*sin(clock*9+i):0),["z"+i]:z});if(r!==undefined)t["r"+i]=r;const a=clamp(y/.8);t["u"+i]=a;t["f"+i]=mix(.86,0,min(1,a*2));t["fl"+i]=beat*min(1,a*2)};
const at3=(a,b,q)=>a.map((v,i)=>mix(v,b[i],q));
const tired=(t,i)=>{const h=sin(mt*7.5+i);t["s"+i]=1+.035*h;t["rx"+i]=.04+.03*h;t["rz"+i]=.05*sin(mt*2.3+i*2);t["hx"+i]=.16*sin(mt*2.1+i);t["hy"+i]=.62+.08*h;t["hz"+i]=1.52;t["hp"+i]=.42;t["j"+i]=.3+.12*sin(mt*10);t["k"+i]=.75;t["f"+i]=.6;t["ly"+i]=.18};
// st.d says who is still up: 3 both, 1 only Rime, 2 only Ash. The one that is left fights with fire and ice
const solo=()=>st.d!==3,left=()=>st.d===2?1:0,ice=()=>st.d===2?1:0,hot=()=>st.d===1?0:1,elem=(i,n)=>solo()?(flip>0?0:1):n;
const home=i=>solo()?[0,0,-1.9]:[i?3.2:-3.2,0,-1.8],hr=i=>solo()?0:i?-.4:.4;let C0=[0,4],from=[0,0,0];
const TONGUE=n=>n?(Math.random()<.7?0xff6a2a:0xffc857):0x7fd8ff,trail=(n,x,z,secs)=>n?flame(x,z,secs,TONGUE(1)):Math.random()<.35?shard(x,z,secs*.7,rnd(.3,.8)):0;
const DL=()=>clamp(D,2.2,6.4),down=(t,i,k)=>{t["hy"+i]=mix(1.66,.26,k);t["hz"+i]=mix(1.02,1.75,k);t["hp"+i]=.2*k;t["k"+i]=k;t["ly"+i]=.42*k;t["f"+i]=mix(.86,.2,k);t["rz"+i]=(i?-.12:.12)*k};
const LA=()=>{const d=DL();return solo()?[[-.7,0,d],[1,0,max(1,d-2.8)]]:[[-.9,0,d],[1.9,0,max(.6,d-2.9)]]};
const MOVES={
 // Rime stands tall and watches. Ash keeps low and prowls
 // they come down one after the other, and answer each other
 enter:{begin(){for(const i of[0,1]){const k=i?1:-1;S["x"+i]=k*7.5;S["y"+i]=9.5;S["z"+i]=-4;S["r"+i]=-k*.9}},run(t){
  for(const i of[0,1]){const T0=[1.15,1.6][i],k=i?1:-1,h=home(i),w=ease(seg(mt,T0-1.15,T0));if(mt<T0)fly(t,i,...at3([k*7.5,9.5,-4],h,w),mix(-k*.9,hr(i),w),1.2);else if(mt<T0+.4){t["s"+i]=1-.3*max(0,1-(mt-T0)*4);t["f"+i]=.2}[.05,.4,.75].forEach((q,n)=>once("w"+i+n,T0-1.15+q,flapS));
   once("h"+i,T0,()=>{boomS(i?46:60,.6,.85);quake(.38);wave(h[0],h[2],LOOK[i].glow);bits(16,h[0],.15,h[2],[0xb8c4d8,LOOK[i].glow],4,3,.18)})}
  once("v0",2.3,()=>{voice(0,1);quake(.25)});once("v1",2.65,()=>{voice(1,1.2);quake(.4);for(const i of[0,1])bits(14,S["x"+i],2.2,S["z"+i]+.6,[LOOK[i].glow,LOOK[i].hot],4,3,.16)});
  for(const i of[0,1]){const a=i?2.6:2.25;if(mt>a&&mt<4){t["f"+i]=0;t["fl"+i]=.45;t["rx"+i]=-.22;t["hy"+i]+=.32;t["hp"+i]=-.45+.03*sin(mt*37+i);t["ha"+i]=(i?-1:1)*.25;t["j"+i]=.9;t["g"+i]=1.4}}}},
 idle:{run(t){for(const i of[0,1]){t["s"+i]=1+.02*sin(clock*2+i*2);t["hx"+i]=.2*sin(clock*.8+i*3)+.05*sin(clock*2.3+i);t["hy"+i]+=(i?-.34:.1)+.09*sin(clock*1.3+i*2)-going*.12;t["hz"+i]+=(i?.2:-.04)+.09*sin(clock*1.05+i*2.4)+going*.1;t["hp"+i]+=(i?-.1:0)+.07*sin(clock*1.6+i);t["f"+i]=(i?.5:.36)+.09*sin(clock*1.1+i*2)+.06*sin(clock*2.7+i);t["j"+i]=.05+.05*max(0,sin(clock*2.2+i*2));t["rx"+i]=(i?.05:-.01)+going*.03}}},
 // sweeps the far floor. Under its chin is safe
 frost:{dur:6.3,open:()=>[[3.4,5.6,solo()?left():0]],run(t){const i=solo()?left():0,n=elem(i,0),o=1-i,[hx,,hz]=home(i),X=solo()?0:-.9,Z=-2.5,R=solo()?0:.1,q=k=>k+i,V=(k,v)=>t[k+i]+=v;
  const p=ease(seg(mt,0,.7))*(1-ease(seg(mt,5.5,6.2)));t[q("x")]=mix(hx,X,p);t[q("z")]=mix(hz,Z,p);t[q("r")]=mix(hr(i),R,p);if(!solo()){t.x1=mix(3.2,4.9,p);t.z1=mix(-1.8,-3,p)}
  if(mt<1.2){const k=ease(seg(mt,.1,.8));V("hy",.45*k);V("hz",-.35*k);t[q("hp")]=-.35*k;t[q("f")]=.86-.8*k;t[q("j")]=.35*k;t[q("g")]=k;t[q("rx")]=-.12*k;once("v",.1,()=>{voice(i,.9);disc(X+sin(R)*2,Z+cos(R)*2.2,1.7,1.1,0x7dffb0)});if(Math.random()<.6*FR){const w=maw(i),a=rnd(0,TAU),r=rnd(1,2),m=cube(.09,.09,.09,0,0,0,LOOK[n].glow,1);add(m,.35,(e,d,u)=>m.position.set(w.x+cos(a)*r*(1-u),w.y+sin(a)*r*(1-u),w.z+.4*(1-u)))}}
  if(mt>=1.2&&mt<3.3){const s=flip*mix(1.05,-1.05,seg(mt,1.25,3.2)),R0=min(10.5,reach(X,Z,s)),e=new THREE.Vector3(X+sin(s)*R0,.1,Z+cos(s)*R0);t[q("ha")]=s*.8;t[q("hp")]=.42;V("hy",-.05);V("hz",.22);t[q("j")]=.85;t[q("g")]=1;t[q("f")]=.15;breath(i,n,e,1.25);quake(.07);once("s",1.21,()=>{hiss(2,n?420:2600,.6,n?240:1300);boomS(70,1.7,.3)});
   for(let k=0;k<11;k++)once("f"+k,1.3+k*.17,()=>{for(const w of[.55,.8]){const x=X+sin(s)*R0*w,z=Z+cos(s)*R0*w;n?flame(x,z,2.4,TONGUE(1)):frost(x,z,3,1.4)}});
   const dx=H.x-X,dz=H.z-Z,far=hypot(dx,dz);if(mt>1.3&&far>3.9&&abs(near0(atan2(dx,dz)-s))<.16+.9/far&&H.y<1.6)ouch();
   if(st.h&&!solo()){[1.7,2.4,3].forEach((k,w)=>once("h"+w,k,()=>{fireball(maw(1),H.x,.1,H.z,.8,LOOK[1].glow);hiss(.3,600,.3,250)}));t.j1=.6}}
  if(mt>3.3&&mt<5.6)tired(t,i)}},
 // takes off, flies down the lane, and lands so hard that its claws stick
 dive:{dur:6.6,open:()=>[[2.6,5.4,solo()?left():1]],run(t){const i=solo()?left():1,n=elem(i,1),k=solo()?flip:1,A=[k*6.3,3.6,-3.4],B0=home(i),d=clamp(D,2.2,6.2),r=atan2(-A[0],d-A[2]),u=[sin(r),cos(r)],ov=min(1.7,max(0,reach(0,d,r)-1.6)),E=[u[0]*ov,0,d+u[1]*ov],L=hypot(E[0]-A[0],E[2]-A[2]),q=w=>w+i;
  if(mt<1.45){const w=ease(seg(mt,.15,1.2));fly(t,i,...at3(B0,A,w),mix(hr(i),r,w),1.3);t[q("j")]=.2;t[q("g")]=w;once("v",.1,()=>voice(i,.9));[.3,.7,1.1].forEach((s,j)=>once("w"+j,s,flapS));once("l",.45,()=>lane(A[0]+u[0]*2.2,A[2]+u[1]*2.2,r,L-1,2.1,1.35))}
  else if(mt<2.5){const w=seg(mt,1.5,2.35),e=w*w*(1.6-.6*w),y=e<.5?mix(A[1],.6,e/.5):mix(.6,0,(e-.5)/.5),x=mix(A[0],E[0],e),z=mix(A[2],E[2],e);fly(t,i,x,y,z,r,.15);S[q("x")]=x;S[q("z")]=z;t[q("rx")]=mix(.35,-.05,w);t[q("hy")]=1.25;t[q("hz")]=1.5;t[q("hp")]=.35;t[q("j")]=.8;t[q("g")]=1;once("d",1.5,()=>{hiss(.8,300,.7,1600);voice(i,.8)});quake(.12*w);
   if(w>.3&&w<1){if(inLane(x-u[0]*1.2,z-u[1]*1.2,r,2.6,2,1.3))ouch();for(let j=2*FR+Math.random()|0;j>0;j--)trail(n,x+rnd(-.5,.5),z+rnd(-.5,.5),st.h?3.2:2.2)}for(let j=1;j<8;j++)once("z"+j,1.8+j*.07,()=>zone(x,z,.65,st.h?3:2))}
  else if(mt<5.4){t[q("x")]=E[0];t[q("z")]=E[2];t[q("r")]=r;t[q("f")]=.25+.1*sin(mt*15);tired(t,i);t[q("rx")]=.08;t[q("rz")]=.05*sin(mt*17);once("h",2.5,()=>{boomS(60,.6,.8);quake(.35);bits(26,E[0],.1,E[2]+.6,[0xb8bcc8,0x6a7080,LOOK[n].glow],4,3.4,.2)});if(st.h)once("half",2.8,()=>ring(E[0],E[2],LOOK[n].glow))}
  else{const w=ease(seg(mt,5.4,6.5));fly(t,i,...at3(E,B0,w).map((v,j)=>j===1?sin(w*PI)*2.2:v),mix(r,hr(i),w),1.2)}}},
 // ice bursts up through the circles, and then it is the only thing to hide behind
 cover:{dur:7.2,open:()=>[[4,6.2,hot()]],run(t){const a=ice(),b=hot(),two=a!==b,PL=[[-2.7,2.5],[.1,2.9],[2.9,2.3],...(st.h?[]:[[-4.9,4.6],[4.8,4.4]])].filter(q=>inRoom(q[0],q[1],.7)),q=w=>w+a,h=w=>w+b;
  const c=ease(seg(mt,1.1,1.8))*(1-ease(seg(mt,6.2,7.1)));t[h("x")]=mix(home(b)[0],.1,c);t[h("z")]=mix(home(b)[2],-3.1,c);t[h("r")]=mix(hr(b),0,c);if(two){t[q("x")]=mix(-3.2,-5.2,c);t[q("z")]=mix(-1.8,-1.9,c);t[q("r")]=mix(.4,.8,c)}
  PL.forEach(([x,z],i)=>{once("c"+i,.05+i*.12,()=>disc(x,z,.95,.8,LOOK[0].glow));once("p"+i,.85+i*.12,()=>{pillar(x,z,3.05-i*.1);posts.push({x,z,r:.62,t:3.05-i*.1});if(inDisc(x,z,.95,1.2))ouch()})});
  if(mt<.8){const k=ease(seg(mt,0,.5));t[q("rx")]=-.35*k;t[q("y")]=.1*k;t[q("f")]=.1;t[q("hy")]+=.2*k}if(mt>.8&&mt<1.2){t[q("rx")]=.1;t[q("hy")]-=.3;t[q("hp")]=.4;once("st",.8,()=>{boomS(75,.4,.6);quake(.2);voice(a,.5)})}
  if(mt>1.6&&mt<2.4){const k=ease(seg(mt,1.6,2.2));t[h("hy")]+=.5*k;t[h("hz")]-=.4*k;t[h("hp")]=-.4*k;t[h("g")]=k*1.5;t[h("f")]=.86-.86*k;t[h("rx")]=-.15*k;t[h("s")]=1+.08*k;t[h("x")]+=.03*sin(mt*60);once("v",1.65,()=>{roar(44,1,.5);hiss(.8,200,.4,1200);tell("Behind the ice!")})}
  if(mt>=2.4&&mt<3.9){const s=sin((mt-2.4)*5.2)*.95,R0=min(11,reach(.1,-3.1,s)),e=new THREE.Vector3(.1+sin(s)*R0,.5,-3.1+cos(s)*R0);t[h("ha")]=s*.8;t[h("hp")]=.3;t[h("hy")]-=.1;t[h("hz")]+=.25;t[h("j")]=.95;t[h("g")]=1.6;t[h("f")]=0;const m=maw(b),ox=.1,oz=-2.4;let stop=1,hid=false;
   const pa=atan2(H.x-ox,H.z-oz),hd=hypot(H.x-ox,H.z-oz);for(const[u,v]of PL){const ua=atan2(u-ox,v-oz),ea=atan2(e.x-m.x,e.z-m.z),pd=hypot(u-ox,v-oz);if(abs(atan2(u-m.x,v-m.z)-ea)<.75/pd+.06)stop=min(stop,(hypot(u-m.x,v-m.z)-.25)/hypot(e.x-m.x,e.z-m.z));if(abs(near0(ua-pa))<.95/pd&&hd>pd-.1)hid=true}
   const hit=m.clone().lerp(e,stop);breath(b,1,hit,stop<1?.95:2.4);if(!hid&&mt>2.55&&abs(near0(pa-s))<.36&&H.z>-3.6)ouch();
   if(stop<1&&Math.random()<.6)bits(2,hit.x,hit.y+.2,hit.z,[0xffc857,0xff6a2a,0xffffff,0xbfefff],4,3,.16);quake(.16);once("s",2.4,()=>{hiss(1.5,380,.8,220);boomS(50,1.5,.6)});
   for(let i=0;i<4;i++){const w=rnd(-1.15,1.15),d=rnd(2.6,9.8),x=.1+sin(w)*d,z=-3.1+cos(w)*d;let safe=!inRoom(x,z,.2);for(const[u,v]of PL){const ua=atan2(u-.1,v+3.1),pd=hypot(u-.1,v+3.1);if(d>pd-.4&&abs(w-ua)<.62/pd*1.35)safe=true}if(!safe)flame(x,z,1.5,TONGUE(1))}}
  if(mt>3.9&&mt<6.2)tired(t,b)}},
 // a beam from each side closes in on you. Jump one of them, and be gone before they meet
 cross:{dur:6.9,open:[[3.4,5.8]],begin(){C0=[T.x,T.z]},run(t){
  const w=ease(seg(mt,0,1))*(1-ease(seg(mt,5.9,6.8))),bk=mt>3.2?ease(seg(mt,3.2,3.6)):0;for(const i of[0,1]){const k=i?1:-1,y=mt<3.2?1.5*w:mt<5.9?1.5*(1-bk):sin(seg(mt,5.9,6.8)*PI)*1.2;fly(t,i,k*mix(3.2,5.1,w)+k*.5*bk*(mt<5.9),y,mix(-1.8,-1.3,w),-k*mix(.4,.72,w),1)}
  [.1,.45,.8].forEach((k,i)=>once("w"+i,k,flapS));once("v",.5,()=>{voice(0,.7);voice(1,.8)});if(mt>.6&&mt<1.45)for(const i of[0,1]){t["j"+i]=.45;t["g"+i]=1;t["hy"+i]+=.15;t["hp"+i]=.1}
  if(mt<2.25){const k=min(1,dtNow*3);C0[0]+=(T.x-C0[0])*k;C0[1]+=(T.z-C0[1])*k}once("c",2.25,()=>disc(C0[0],C0[1],2.1,.95,0xd8b8ff));
  if(mt>=1.45&&mt<3.2){const u=seg(mt,1.5,3.15),e=u*u*.35+u*.65;for(const i of[0,1]){const k=i?1:-1,x=C0[0]+k*mix(5,.3,e),z=C0[1]-1.4*(1-e),w0=out(x,z),l=min(1,6.9/hypot(w0.x,w0.z)),p=scene.worldToLocal(new THREE.Vector3(w0.x*l,0,w0.z*l));p.y=.06;t["ha"+i]=clamp(near0(atan2(p.x-t["x"+i],p.z-t["z"+i])-t["r"+i]),-1.2,1.2);t["hp"+i]=.6;t["j"+i]=.85;t["g"+i]=1;t["hz"+i]+=.15;beams[i].set(maw(i),p,seg(mt,1.45,1.6));if(mt>1.55&&inDisc(p.x,p.z,.7,.6))ouch();if(Math.random()<.6*FR)i?flame(p.x+rnd(-.2,.2),p.z+rnd(-.2,.2),1.2,0xff6a2a):shard(p.x+rnd(-.3,.3),p.z+rnd(-.3,.3),1.2,rnd(.3,.7))}once("s",1.46,()=>{hiss(1.7,420,.5,260);hiss(1.7,2400,.35,3200);boomS(60,1.6,.4)});quake(.09)}
  once("b",3.2,()=>{boomS(45,.9,.9);hiss(.6,900,.6,200);quake(.5);bits(34,C0[0],.5,C0[1],[0x8fe0ff,0xff6a2a,0xffffff],6,5,.22);if(inDisc(C0[0],C0[1],2.1,1.3))ouch();if(st.h)ring(C0[0],C0[1],0xd8b8ff)});
  if(mt>3.3&&mt<5.8)for(const i of[0,1]){tired(t,i);t["k"+i]=1;t["f"+i]=.35}}},
 // up out of sight, then down on the circles, one after the other
 drop:{dur:6.9,open:()=>solo()?[[3.7,5.9,left()]]:[[3.5,5.9]],run(t){const L=LA(),TT=[2,3],i0=left();once("v",.1,()=>{for(const i of[0,1])if(!solo()||i===i0)voice(i,.7)});[.15,.5,.85].forEach((k,i)=>once("w"+i,k,flapS));
  const land=(i,n,at,T0)=>{once("d"+n,T0-1.1,()=>disc(at[0],at[2],1.85,1.1,LOOK[solo()?n:i].glow));once("h"+n,T0,()=>{const g=LOOK[solo()?n:i].glow;ring(at[0],at[2],g);boomS(i?48:62,.6,.9);quake(.35);bits(18,at[0],.1,at[2],[0xb8c4d8,g],4,3,.18);if(inDisc(at[0],at[2],1.85,1.2))ouch();for(let a=0;a<8;a++){const x=at[0]+cos(a/8*TAU)*1.9,z=at[2]+sin(a/8*TAU)*1.9;(solo()?n:i)?flame(x,z,1.4,0xff6a2a):shard(x,z,1.6,rnd(.5,.9))}})};
  const stay=(i,at,T0)=>{t["x"+i]=at[0];t["z"+i]=at[2];t["r"+i]=0;t["f"+i]=.2;t["s"+i]=1-.3*max(0,1-(mt-T0)*5)};
  if(solo()){const i=i0,up=[L[0][0],9.5,L[0][2]];land(i,0,L[0],TT[0]);land(i,1,L[1],TT[1]);
   if(mt<1.65)fly(t,i,...at3(home(i),up,ease(seg(mt,.1,1.35))),undefined,1.4);else if(mt<2){const w=seg(mt,1.65,2);fly(t,i,...at3(up,L[0],w*w),undefined,0);t["u"+i]=0}else if(mt<2.35)stay(i,L[0],2);else if(mt<3){const w=seg(mt,2.35,3),p=at3(L[0],L[1],w);p[1]=sin(w*PI)*2.6;fly(t,i,...p,0,1)}else if(mt<5.9){stay(i,L[1],3);if(mt>3.5)tired(t,i)}else{const w=ease(seg(mt,5.9,6.8));fly(t,i,...at3(L[1],home(i),w).map((v,n)=>n===1?sin(w*PI)*1.6:v))}return}
  for(const i of[0,1]){const h=home(i),up=[L[i][0],9.5,L[i][2]],T0=TT[i];land(i,i,L[i],T0);if(mt<T0-.35)fly(t,i,...at3(h,up,ease(seg(mt,.1+i*.12,1.35+i*.12))),undefined,1.4);else if(mt<T0){const w=seg(mt,T0-.35,T0);fly(t,i,...at3(up,L[i],w*w),undefined,0);t["f"+i]=.55;t["u"+i]=0}else if(mt<5.9){stay(i,L[i],T0);if(mt>T0+.5)tired(t,i)}else{const w=ease(seg(mt,5.9,6.8));fly(t,i,...at3(L[i],h,w).map((v,n)=>n===1?sin(w*PI)*1.6:v))}}
  if(st.h)once("again",3.6,()=>{ring(0,0,0xd8b8ff);voice(1,.5);boomS(55,.5,.6)})}},
 // one is down: its light runs into the other
 fall:{dur:4.6,calm:true,begin(){const d=1-left();from=[S["x"+d],S["z"+d],S["r"+d]];if(S["sc"+d]<.5)S["sc"+d]=1},run(t){const i=left(),d=1-i,X=from[0],Z=from[1];if(mt<2.5){t["sc"+d]=1;t["x"+d]=X;t["z"+d]=Z;t["r"+d]=from[2];down(t,d,ease(seg(mt,.1,.8)))}t["z"+i]=-1.9;t["x"+i]=mix(home(i)[0]+(i?3.2:-3.2),0,ease(seg(mt,2.6,3.8)));
  once("r",.05,()=>{voice(d,1);tell((d?"Ash":"Rime")+" is down")});once("rt",.75,()=>{boomS(70,.4,.6);quake(.25)});if(mt>1&&mt<2.4&&Math.random()<.6*FR){const m=cube(.13,.13,.13,0,0,0,LOOK[d].glow,1),h=rnd(-.4,.4);add(m,.6,(e,_,q)=>m.position.set(mix(X+h,S["x"+i],q),1+sin(q*PI)*1.8+h,mix(Z,S["z"+i]+.6,q)))}
  once("gone",2.5,()=>{bits(34,X,.8,Z,[LOOK[d].skin,LOOK[d].glow,0xffffff],3.6,4,.26);hiss(.7,700,.5,2400);S["sc"+d]=.001});
  if(mt>1.7&&mt<3.3){t["f"+i]=0;t["rx"+i]=-.25;t["hy"+i]+=.35;t["hp"+i]=-.5;t["j"+i]=.9;t["g"+i]=1.6;t["fl"+i]=.5;once("v",1.8,()=>{voice(1,1.2);shriek(420,1.1);quake(.3)});if(Math.random()<.5*FR)bits(1,S["x"+i]+rnd(-1.2,1.2),rnd(.5,2.5),S["z"+i],Math.random()<.5?0x8fe0ff:0xff6a2a,2,3)}}},
 end:{len:5,begin(){const i=left();from=[S["x"+i],S["z"+i],S["r"+i]]},run(t){const i=left();if(mt<2){t["x"+i]=from[0];t["z"+i]=from[1];t["r"+i]=from[2];down(t,i,ease(seg(mt,.2,.9)))}once("at",.1,()=>{shriek(520,1);roar(44,1,.5)});once("th",.85,()=>{boomS(50,.6,.8);quake(.35)});
  once("gone",2,()=>{bits(40,from[0],.8,from[1],[LOOK[i].skin,LOOK[0].glow,LOOK[1].glow,0xffffff],3.6,4,.26);hiss(.7,700,.5,2400)});
  if(mt>2){t.sc0=t.sc1=.001;eggs.forEach((g,j)=>{const k=j?1:-1,q=seg(mt,2.05,2.8),w=mt>3.4?sin(mt*22+j*2)*.1*max(0,sin(mt*2.2+j*1.6)):0;g.visible=mt>2.05;g.position.set(mix(from[0],k*1.45,q),sin(q*PI)*1.6,mix(from[1],2.4,q));g.rotation.set(0,q<1?mt*9:.3*k,w);g.scale.setScalar(1.25*min(1,q*4))});once("j",2.8,()=>{boomS(320,.15,.3);boomS(480,.2,.25)})}}}
};
const choose=(d,last)=>pickOf(solo()?[["frost",2.6],["dive",2.8],["cover",1.8],["drop",2.4]]:[["frost",2.4],["dive",2.4],["cover",1.7],["cross",1.9],["drop",2]],last);
const spots=()=>[0,1].map(i=>{if(S["sc"+i]<.5)return[];const x=S["x"+i],z=S["z"+i],r=S["r"+i],y=S["y"+i],p=maw(i),low=p.y<2?[[p.x,p.z,.75,y]]:[];return[[x,z,1.4,y],[x+sin(r)*1.3,z+cos(r)*1.3,.95,y],[x-sin(r)*2.2,z-cos(r)*2.2,.8,y],...low]});
const V1=new THREE.Vector3(),V2=new THREE.Vector3(),V3=new THREE.Vector3(),V4=new THREE.Vector3(),CP=new THREE.Vector3(),TA=new THREE.Vector3(),Q1=new THREE.Quaternion(),Q2=new THREE.Quaternion(),BM=new THREE.Matrix4(),RM=new THREE.Matrix4(),E1=new THREE.Euler(),col=new THREE.Color(),c2=new THREE.Color(),Z0=new THREE.Vector3(0,0,1);let flash=[0,0],PAW=[null,null],LASH=[0,0];
for(const D of DR){D.mo=sense();D.sp=torso();D.tl=follow(8);D.air2=BEAST.spring(120,7)}
// one dragon's restlessness: snarls, shakes, flares its wings, scrapes a claw, lashes its tail
const FI=[0,1].map(i=>{const V=(t,k,v)=>t[k+i]+=v;return fidgets([
 [1,(t,q,e,f)=>{V(t,"hz",.42*e);V(t,"hy",-.22*e);t["j"+i]=.75*sin(clamp(q*1.6)*PI);t["hp"+i]-=.12*e;V(t,"f",-.2*e);t["g"+i]=.5*e;if(f)i?roar(74,.7,.3):shriek(560,.45)}],
 [1.1,(t,q,e,f)=>{t["f"+i]=mix(t["f"+i],.02,e);t["fl"+i]=.55*e;V(t,"hy",.25*e);t["rx"+i]=-.1*e;if(f){flapS();setTimeout(flapS,330)}}],
 [.85,(t,q,e,f)=>{t["ha"+i]+=.6*sin(q*34)*e;t["rz"+i]=.07*sin(q*34+1)*e;t["hp"+i]+=.15*e;V(t,"f",-.12*abs(sin(q*34))*e);if(f)hiss(.5,1100,.1,600)}],
 [1.4,(t,q,e)=>{PAW[i]=[i,q,3];V(t,"hy",-.24*e);t["rx"+i]+=.07*e;t["hp"+i]+=.1*e;if(Math.random()<.25*FR){const p=local(DR[i].b[i?"FRft":"FLft"]);bits(1,p.x,.08,p.z,[LOOK[i].glow,0x8a94a8],2,2,.09)}}],
 [1.3,(t,q,e,f)=>{LASH[i]=e*sin(q*13)*.42;t["r"+i]+=.1*e*sin(q*13+1);if(f)hiss(.35,300,.14,700)}],
 [1.5,(t,q,e)=>{t["ha"+i]=(i?-1:1)*1.05*e;V(t,"hz",-.12*e);V(t,"hy",.12*e);t["j"+i]=.35*e*max(0,sin(q*20))},()=>!solo()],
 [1.2,(t,q,e,f)=>{V(t,"hy",.42*e);V(t,"hz",-.42*e);t["hp"+i]=-.45*e;t["s"+i]+=.05*e;t["j"+i]=.4*sin(clamp((q-.4)*2)*PI);if(f)croak(i?60:120,.8,.22)}],
 [1.3,(t,q,e)=>{V(t,"hy",-.8*e);V(t,"hz",.45*e);t["hp"+i]+=.35*e;t["ha"+i]+=.4*sin(q*10)*e;t["s"+i]-=.05*e;t["g"+i]=.4*e}]],.1,.8)});
const HV=n=>/^k|^sc|^g|^u|^ly/.test(n)?13:/^j/.test(n)?[22,.5]:/^fl/.test(n)?12:/^f/.test(n)?[11,.42]:/^h[ap]/.test(n)?[13,.5]:/^h/.test(n)?[12,.5]:/^[xz]\d|^[xz]$|^r\d/.test(n)?[15,.82]:/^y/.test(n)?[17,.75]:[13,.42];
function pose(dt){for(const c of cones)c.hide();for(const b of beams)b.hide();if(move!=="end")for(const g of eggs)g.visible=false;
 const t={...REST};if(solo()){const i=left(),d=1-i;t["x"+i]=0;t["z"+i]=-1.9;t["r"+i]=0;t["sc"+d]=.001;t["k"+d]=1}if(move!=="end")for(const i of[0,1])t["ha"+i]=clamp(near0(atan2(T.x-S["x"+i],T.z-S["z"+i])-S["r"+i]),-1,1)*.75;MOVES[move].run(t);const k=1-Math.exp(-dt*18);for(const i of[0,1]){PAW[i]=null;LASH[i]*=1-min(1,dt*6);FI[i](t,dt,move==="idle"&&S["sc"+i]>.5);if(move!=="idle"&&move!=="end"&&move!=="fall"&&mt<.3){const a=sin(mt/.3*PI);t["s"+i]-=.06*a;t["hy"+i]-=.1*a}}heft(S,t,dt,HV);for(const i of[0,1]){S["y"+i]=max(0,S["y"+i]);S["sc"+i]=clamp(S["sc"+i],.001,1.1);S["hz"+i]=min(S["hz"+i],2.1)}
 DR.forEach((D,i)=>{const q=n=>S[n+i],b=D.b,at=D.at,on=q("sc")>.05;D.g.visible=on;if(D.fire)D.fire.mesh.visible=on&&boss.visible;if(!on)return;
  D.g.position.set(q("x"),q("y"),q("z"));D.g.rotation.set(0,q("r"),0);D.rig.scale.setScalar(K*max(.001,q("sc")));D.g.updateMatrixWorld(true);const MO=D.mo.step(D.g,dt),wk=gait(D.legs);
  const lie=q("ly"),u=q("u"),f=clamp(q("f")/.86),ko=q("k"),ph=clock*9+i*.6,beat=sin(ph)*q("fl"),br=sin(clock*2+i*2),drop=lie*1.12+(1-q("s"))*.9-wk.all*.024-br*.014+beat*.1;
  E1.set(q("rx")+clamp(-MO.surge*.05,-.14,.14)*(1-lie),0,q("rz")+clamp(-MO.turn*(.05+u*.12)-MO.side*u*.05,-.4,.4));Q1.setFromEuler(E1);BM.makeTranslation(PIV.x,PIV.y-drop,PIV.z).multiply(RM.makeRotationFromQuaternion(Q1)).multiply(RM.makeTranslation(-PIV.x,-PIV.y,-PIV.z));
  D.sp.bend(BM,b,at,dt,q("ha")*.36*(1-lie)+MO.turn*.14,.035*br*(1+ko)+q("rx")*.3+wk.pitch*.06+(q("hy")-1.66)*-.09-beat*.07*u,wk.roll*.085+MO.side*.03+.03*sin(clock*.9+i*2));const CM=D.sp.C;b.chest.scale.setScalar(1+.028*br+.06*clamp(q("g")));b.spine.scale.setScalar(1+.02*br);
  D.O.air.fill(u>.05?u:0);if(q("rx")<-.16&&u<.05)D.O.air[0]=D.O.air[1]=1;D.O.spread=1+lie*.9;D.O.vx=MO.vx;D.O.vz=MO.vz;D.O.paw=PAW[i];BEAST.feet(D.legs,D.rig,K*q("sc"),dt,D.O);const inv=D.O.inv.copy(D.rig.matrixWorld).invert();
  D.legs.forEach((l,n)=>{V1.copy(l.world).applyMatrix4(inv);V2.copy(l.hipRest).applyMatrix4(n<2?CM:BM);l.solve(V2,V1,mix(l.roll||0,n<2?.9:1.25,u*.8),0,(n%2?-1:1)*(.18+lie*1.6))});
  // wings: spread and beat, or folded along the back. The outer part follows a moment later
  const shrug=D.air2(clamp(wk.roll*.16+MO.turn*.05,-.3,.3),dt),heave=clamp(-MO.up*.05+MO.surge*.03,-.25,.25);D.tl.step(-MO.turn*.12-q("ha")*.05+LASH[i]+.13*(1-ko*.6)*(1+u*.4)*sin(clock*1.7+i*2),clamp(MO.up*.06-MO.surge*.03,-.22,.22)+wk.all*.02,dt,12);
  for(const w of D.wings){const e=ease(1-f),air=u>.05?1:0,up=mix(.7,.16,air),man=e*(1-air)*-1.05*(.6+.4*(1-f)),flap=e*(up+beat*.72)+.05*br*(1-e)-lie*(1-e)*.55+w.k*shrug+heave*e,lag=e*(-.12-cos(ph)*.42*q("fl")),tip=e*(-.05-cos(ph-.7)*.3*q("fl"));const g=(j,rest,z)=>{j.quaternion.identity().slerp(rest,1-e);Q2.setFromAxisAngle(Z0,w.k*z);j.quaternion.premultiply(Q2)};g(w.N[0],w.fold[0],flap);if(man){Q2.setFromAxisAngle(X0,man);w.N[0].quaternion.multiply(Q2)}g(w.N[1],w.fold[1],lag);g(w.N[2],w.fold[2],tip);w.F.forEach((j,n)=>{j.quaternion.identity().slerp(w.ff[n],1-e);if(e>.1){Q2.setFromAxisAngle(Z0,w.k*tip*.5*(1-n*.15));j.quaternion.premultiply(Q2)}})}
  for(let n=0;n<8;n++){const low=n===0?-lie*.35:n===1?-lie*.3:n===3?lie*.5:0;b["tail"+n].rotation.set(low+mix(0,n<3?.05:-.02,u)+.05*sin(clock*2-n*.6)+D.tl.x[n],D.tl.y[n]*(.9+n*.1),D.tl.y[n]*.2)}
  // the tail lies on the floor and never goes through it: each joint bends up as far as the next one needs
  b.tail0.parent.updateWorldMatrix(true,false);for(let n=0;n<8;n++){const j=b["tail"+n],to=n<7?b["tail"+(n+1)].position:j.position,rm=mix(.24,.07,n/7)*K*q("sc");j.updateWorldMatrix(false,false);const y0=V3.setFromMatrixPosition(j.matrixWorld).y,len=V2.copy(to).applyMatrix4(j.matrixWorld).distanceTo(V3),miss=rm-V2.y;if(miss>0&&len>.001){const was=asin(clamp((V2.y-y0)/len,-1,1)),want=asin(clamp((rm-y0)/len,-1,1));j.rotation.x+=min(1.1,want-was);j.updateWorldMatrix(false,false)}}
  // head first, then the neck bends to meet it
  V1.set((q("hx")-REST["hx"+i])*GO+HD.x,(q("hy")-REST["hy"+i])*GO+HD.y,(q("hz")-REST["hz"+i])*GO+HD.z);V2.copy(HD).applyMatrix4(CM).sub(HD);V1.addScaledVector(V2,mix(1,.25,clamp((HD.y-V1.y)*.9)));V1.y=max(V1.y+.012*sin(clock*2-.8+i),.24);
  b.head.position.copy(V1);b.head.rotation.set(q("hp")+q("rx")*.5,q("ha"),.07*sin(clock*.8+i*2)+q("rz")*.6-clamp(MO.turn*.07,-.2,.2)+q("hx")*.16,"YXZ");b.jaw.rotation.x=q("j")*.78+.012*max(0,br);
  V2.copy(RT).applyMatrix4(CM);V3.copy(D.end0).sub(HD).applyQuaternion(b.head.quaternion).add(V1);const low=clamp((HD.y-V1.y)*.9);V4.copy(MD).sub(HD).add(V1).lerp(CP.copy(MD).applyMatrix4(CM),.5);CP.lerpVectors(V2,V3,.5);CP.y+=.28;CP.z+=.02;V4.lerp(CP,low*.8);
  for(let n=0;n<6;n++){const s=(n+.35)/6,j=b["neck"+n];bez(V2,V4,V3,s,j.position);bezT(V2,V4,V3,s,TA);CP.copy(X0);if(n>2)CP.applyQuaternion(Q2.identity().slerp(b.head.quaternion,(n-2)*.22));Qa.copy(BEAST.frame(D.tan[n],X0,Qb)).invert();BEAST.frame(TA,CP,j.quaternion);j.quaternion.multiply(Qa)}
  // eyes on the hero, a blink now and then, heavy lids when spent
  D.blink-=dt;if(D.blink<-.14)D.blink=rnd(1.8,5);const bl=D.blink<0?1-sin(clamp(-D.blink/.14)*PI):1;b.head.updateWorldMatrix(true,false);V3.copy(HW);b.head.worldToLocal(V3);const lx=clamp(atan2(V3.x,V3.z),-.45,.45)*(move==="idle"?.5:1),ly=clamp(atan2(V3.y,hypot(V3.x,V3.z)),-.35,.3)*.7,gone=move==="end"&&ko>.8;D.eyes.forEach(e=>{e.set((gone?.03:mix(half?.6:.72,.26,ko))*bl,lx*(1-ko),ly*(1-ko));e.u.uDim.value=gone?.2:1});
  // the light: it climbs the throat while a breath builds, and the cracks burn hotter
  const g=q("g"),mad=half?1:0,both=solo()&&move!=="end";D.charge=g>.08?min(1,D.charge+dt*1.5):max(0,D.charge-dt*2);col.setHex(both&&sin(clock*18)>0?LOOK[0].glow:LOOK[i].glow);if(gone)col.multiplyScalar(.25);D.lit.color.lerp(c2.setHex(LOOK[i].glow),.3);
  const U=D.M.u;U.uGlow.value.lerp(col,.3);U.uTime.value=clock;U.uHeat.value=mix(U.uHeat.value,gone?.06:(i?1:.6)+min(1,g)*.6+mad*.5,k*.4);U.uThroat.value.set(g>.08||D.charge>.02?1.15*D.charge*(.8+.2*sin(clock*30)):0,mix(.75,1.75,ease(D.charge)),0);flash[i]=max(0,flash[i]-dt*5);U.uFlash.value=flash[i]*(i?1:.6);
  D.core.scale.setScalar(max(.001,min(1,g)*(q("j")>.25?1:.2)*(1+.12*sin(clock*40))));D.light.color.copy(U.uGlow.value);D.light.intensity=(.45+min(1,g)*1.2+mad*.4)*(1-ko*.6);
  if(D.fire){D.fire.list.forEach(e=>e.k=gone?0:e.rage?mix(e.k||0,mad,1-Math.pow(.9,FR)):1+mad*.4);D.fire.update()}else if(on&&Math.random()<dt*(mad?9:3)){const s=rnd(.03,.06),x=q("x")+rnd(-1,1),y=q("y")+rnd(1,2.6),z=q("z")+rnd(-1.2,1.4),m=cube(s,s,s,x,y,z,0xdff4ff,1);add(m,1.3,(e,_,p)=>{m.position.set(x+sin(e.t*3)*.1,y-e.t*.6,z);m.rotation.set(e.t*3,e.t*2,0);m.scale.setScalar(sin(p*PI))})}
  D.stars.visible=ko>.6&&move!=="end";D.stars.position.copy(V1);D.stars.position.y+=.45;D.stars.rotation.y=clock*3})}
return{g:boss,S,REST,MOVES,pose,choose,spots,roam:2.6,pace:2,close:3.3,pair:true,eggs:()=>eggs[0].visible?[(eggs[0].position.x+eggs[1].position.x)/2,(eggs[0].position.z+eggs[1].position.z)/2]:null,high:()=>0,tall:3.2,hit(i){kick(S,"s"+i,-1);kick(S,"rz"+i,rnd(-1.6,1.6));kick(S,"hy"+i,-2);kick(S,"ha"+i,rnd(-3,3));kick(S,"f"+i,-1.6);flash[i]=.5},reset(){for(const g of eggs)g.visible=false;Object.assign(S,REST)},off(){for(const b of beams)b.hide();for(const c of cones)c.hide();for(const D of DR)if(D.fire)D.fire.mesh.visible=false},anger(){voice(0,1);voice(1,1.2);quake(.3);for(const i of[0,1])if(S["sc"+i]>.5)bits(20,S["x"+i],2,S["z"+i],[LOOK[i].glow,LOOK[i].hot],5,4,.2)}}}};
// ---------- running a fight ----------
const pickOf=(l,last)=>{l=l.filter(x=>x[0]!==last);let r=Math.random()*l.reduce((a,x)=>a+x[1],0);for(const x of l)if((r-=x[1])<0)return x[0];return l[0][0]};
const KITS_={},partOf=f=>who.pair?(f.id-1)%2:0,alive=()=>foes.filter(f=>f.staged&&f.hp>0);
const boss_=id=>KITS_[id]||(KITS_[id]=(()=>{const b=MAKE[id]();b.g.visible=false;b.reset();return b})());
function wipeFx(){for(const e of fx)drop(e);fx=[];zones=[];posts=[];BEAST.field.clear()}
function stopMove(){if(A_&&who.MOVES[move]&&who.MOVES[move].end)who.MOVES[move].end();A_=null}
function enter(){who=boss_(theme.lair);for(const k in KITS_){KITS_[k].g.visible=KITS_[k]===who;if(KITS_[k]!==who)KITS_[k].off()}wipeFx();A_=null;Object.assign(who.S,who.REST);who.reset();who.off();yaw=ox=oz=going=settle=0;half=false;falling=null;idleT=0;move="idle";mt=0;lastA=null;fired.clear();lastK="";seen=0;
 const l=alive();st={h:false,o0:false,o2:false,d:who.pair&&l.length===1?partOf(l[0])+1:3};world.add(scene)}
function leave(){if(!scene.parent)return;stopMove();wipeFx();if(who)who.off();scene.parent.remove(scene)}
// the state of the fight packed into one number, so everyone sees the same version of a move
const pack_=()=>(st.h?1:0)+(st.o2?2:0)+(st.o0?4:0)+(flip>0?8:0)+st.d*16;
function start_(f,k){flip=Math.random()<.5?1:-1;f.act={k,t:0,n:0,face:yaw,pass:pack_()*100+Math.round(clamp(hypot(T.x,T.z),0,9)*10)/10};lastK=k}
function begin(f){stopMove();const A=A_=f.act,v=+A.pass||0,n=Math.floor(v/100);A.f=f;D=v-n*100||5;half=st.h=!!(n&1);st.o2=!!(n&2);st.o0=!!(n&4);flip=n&8?1:-1;st.d=n>>4&3||3;if(A.face!==undefined)yaw=A.face;move=who.MOVES[A.k]&&A.k!=="end"?A.k:"idle";fired.clear();opened="";const M=who.MOVES[move];if(M.begin)M.begin(f)}
// what the fight has come to, judged only between moves
function mood(l){const all=l.reduce((a,f)=>a+f.hp,0),full=who.pair?l[0].max*2:l[0].max,k=all/full;if(!who.steps&&!st.o2&&who.heads&&k<.667){st.o2=true;tell("One head is out cold");boomS(90,.3,.5);quake(.2)}if(!who.steps&&!st.o0&&who.heads&&k<.334){st.o0=true;tell("Two heads down");boomS(80,.3,.5);quake(.25)}
 if(!half&&k<(who.steps?.34:who.pair?.55:.5)){half=st.h=true;who.anger();const p=out(0,0);noise(.8,260,90,.6,"lowpass");for(const f of l)f.cd=max(f.cd||0,1.3)}}
// between attacks it comes after you: closer if you are far, and round you once it is near
function stroll(to,dt){const x=to.x-ox,z=to.z-oz,d=hypot(x,z)||.01,ux=x/d,uz=z/d,k=clamp((d-who.close)*1.2,-.5,1),v=who.pace*(half?1.2:1)*(who.step?who.step():1)*dt,s=side*(1-abs(k)*.75)*.8;let X=ox+(ux*k+uz*s)*v,Z=oz+(uz*k-ux*s)*v;const r=hypot(X,Z);if(r>who.roam){X*=who.roam/r;Z*=who.roam/r;if(k<.3)side=side*(Math.random()<dt*2?-1:1)}ox=X;oz=Z}
const tell=t=>{say(t);msgT=2.4},lens=[];
function frame(real){if(scene.parent!==world||!who||who!==KITS_[theme.lair])enter();const l=alive(),live=cur.live&&!J.intro&&!win,f0_=l[0],rate=min(1.3,tierSpeed(tierOn))*(half?1.08:1)*(f0_&&f0_.chill>0?.8:1),dt=min(.05,real)*(falling?1:rate);clock+=dt;dtNow=dt;
 for(const f of l)if(f.chill>0)f.chill-=real;
 if(!host&&f0_&&f0_.net&&(settle-=real)<0){const k=1-Math.exp(-real*9);ox+=(clamp(f0_.net.x,-5,5)-ox)*k;oz+=(clamp(f0_.net.z,-5,5)-oz)*k}
 place();const wasX=ox,wasZ=oz;
 const V=scene.worldToLocal(HW.copy(P.m.position));H.x=V.x;H.z=V.z;H.y=hover()/SS;HW.copy(P.m.position);HW.y+=.55;
 host=!run||leads();if(f0_){const p=host?prey(f0_):P.m.position,q=scene.worldToLocal(new THREE.Vector3(p.x,0,p.z));T.x=q.x;T.z=q.z}else{T.x=H.x;T.z=H.z}
 const M0=who.MOVES.enter;if(!falling&&M0&&f0_&&(J.intro&&J.intro.boss||OPENER.early())){if(A_)stopMove();if(move!=="enter"){move="enter";fired.clear();yaw=atan2(HW.x-ox,HW.z-oz);place();if(M0.begin)M0.begin()}mt=J.intro?J.intro.t:0;idleT=0}
 else if(falling){move="end";mt=falling.t+=dt;if(!falling.done&&mt>who.MOVES.end.len){falling.done=true;if(playing&&!win)bossDown()}}
 else if(!live||!f0_){if(A_)stopMove();if(move==="enter")fired.clear();move="idle";mt=idleT+=dt}
 else{
  if(who.pair&&l.length===1&&st.d===3&&host&&!(f0_.act&&f0_.act.k==="fall")){for(const f of foes)f.act=null;st.d=partOf(f0_)+1;start_(f0_,"fall")}
  // a boss with several lives: a blow never takes more than one of them
  if(who.steps&&host&&!st.o0){const w=f0_.max*(st.o2?.334:.667);if(f0_.hp<=w){f0_.hp=w;if(st.o2)st.o0=true;else st.o2=true;start_(f0_,"swap");f0_.cd=1.5}}
  const A=f0_.act;if(A&&A!==A_)begin(f0_);
  if(A&&!A.over){A.t+=dt;mt=A.t;const M=who.MOVES[move];if(move==="idle"||mt>=val(M.dur)){stopMove();move="idle";mt=idleT=0;fired.clear();if(host){f0_.act=null;f0_.cd=rnd(1.3,2.3)*(half?.6:1);side=Math.random()<.5?1:-1}else A.over=true}}
  else{if(A_&&!A)stopMove();move="idle";mt=idleT+=dt;mood(l);
   const to=host?prey(f0_):P.m.position,off=near0(atan2(HW.x-ox,HW.z-oz)-yaw),want=host?near0(atan2(to.x-ox,to.z-oz)-yaw):f0_.net?near0(f0_.net.r-yaw):off;if(hypot(T.x,T.z)>.7)yaw=near0(yaw+clamp(want,-dt*1.5,dt*1.5));
   if(host)stroll(to,dt);if(host&&(f0_.cd-=dt)<0&&(abs(want)<.4||idleT>2.6)){let k=who.choose(D=hypot(T.x,T.z),lastK);start_(f0_,k)}}}
 // openings: every hit counts for more while one lasts
 const M=who.MOVES[move],w=falling||!A_?[]:val(M.open)||[];let any="";
 for(const f of l){const i=partOf(f),o=w.find(q=>mt>=q[0]&&mt<q[1]&&(q[2]===undefined||q[2]===i));f.stun=o?(o[1]-mt)/rate:0;f.soft=M.soft||1.5;if(o){any+=i;if(!opened.includes(i)){popNumber(f.m.position,"OPEN!",true);tone(660,.1,.16,0,"triangle",990)}}f.flash-=real;f.steady-=real;if(f.flash>0&&!f.lit)who.hit(i);f.lit=f.flash>0}opened=any;
 {const v=hypot(ox-wasX,oz-wasZ)/max(real,.004)/who.pace;going=mix(going,move==="idle"?clamp(v):0,1-Math.exp(-real*7))}place();
 who.pose(dt);BEAST.field.step(dt);
 for(const e of[...fx]){e.t+=dt;const q=e.t/e.dur;if(q>=1){drop(e);fx=fx.filter(o=>o!==e);if(e.end)e.end()}else e.tick(e,dt,q);if(!playing)return}
 for(const z of zones){z.t+=dt;if(z.t>.3&&hypot(H.x-z.x,H.z-z.z)<z.r&&H.y<.35){ouch();if(!playing)return}}zones=zones.filter(z=>z.t<z.end);
 // where it can be hit, and where it is solid
 const sp=who.spots();for(const f of l){const q=(sp[partOf(f)]||[]).map(([x,z,r,y=who.high()])=>{const p=out(x,z);return[p.x,p.z,r*SS,y*SS]});f.spots=q;if(q[0]){f.m.position.set(q[0][0],min(4,q[0][3]),q[0][1]);f.r=q[0][2]}f.m.rotation.y=yaw}
 posts=posts.filter(p=>(p.t-=dt)>0);const solid=[...l.flatMap(f=>f.spots.filter(q=>q[3]<.9&&q[2]>.65).map(q=>[q[0],q[1],q[2]*.82])),...posts.map(p=>{const o=out(p.x,p.z);return[o.x,o.z,p.r*SS]})],p=P.m.position;
 if(!win)for(const[x,z,r]of solid){const dx=p.x-x,dz=p.z-z,d=hypot(dx,dz)||.01,R=r+.24;if(d<R&&p.y<1.6){const k=min(R-d,real*7);self.move(P.m,dx/d*k,dz/d*k,.28)}}
 bar(l)}
// one bar for each creature, with a notch where a head goes down
function bar(l){const b=$("boss"),n=who.pair?2:1;if(b.children.length!==n)b.innerHTML="<i></i>".repeat(n);b.classList.toggle("two",n===2);b.classList.toggle("three",!!who.heads);for(let i=0;i<n;i++){const f=l.find(f=>partOf(f)===i);b.children[i].style.width=(f&&!falling?clamp(f.hp/f.max)*100/n:0)+"%"}}
// the last one has no health left: it gets a scene of its own before the results
function fell(f){if(falling)return;if(!who||scene.parent!==world)enter();stopMove();who.off();if(who.pair)st.d=partOf(f)+1;zones=[];falling={t:0,done:false};move="end";mt=0;fired.clear();if(who.MOVES.end.begin)who.MOVES.end.begin();bar([])}
return{frame,leave,fell,get busy(){return!!falling&&!falling.done},get focus(){const S=who.S;let x=S.x,z=S.z,y=0,s=1;if(who.pair){const e=who.eggs&&who.eggs();if(e){[x,z]=e;s=.45}else{const i=st.d-1;x=S["x"+i];z=S["z"+i]}}else{s=S.sc===undefined?1:S.sc;if(theme.lair==="scowl"||theme.lair==="bones")y=Math.max(0,S.y-1.7*(s<.5?.25:1))}const p=out(x||0,z||0);return[p.x,p.z,y*SS,s]},prepare(id){const b=boss_(id);if(scene.parent!==world){world.add(scene);return()=>world.remove(scene)}return()=>{}},tall:id=>boss_(id).tall,scene,get at(){return[ox,oz]},get now(){return{ox,oz,move,mt,yaw,D,st,half,falling,H,T,S:who&&who.S}},set(o){if(o.half!==undefined)half=st.h=o.half},force(k){const f=alive()[0];if(f){f.act=null;start_(f,k)}}}};
let KIT=null;
const bossKit=()=>KIT||(KIT=makeBossKit());
// the animals are modelled in detail, so their shapes are only fetched on the way to them
const BOSS_MESH={cerberus:["cerberus"],dragons:["rime","ash"],bones:["bones"]},bossReady=id=>(BOSS_MESH[id]||[]).every(n=>window.BAKED&&window.BAKED[n]);
function fetchBoss(id){for(const n of BOSS_MESH[id]||[]){if(window.BAKED&&window.BAKED[n]||document.getElementById("mesh-"+n))continue;const s=document.createElement("script");s.id="mesh-"+n;s.src="lib/mesh-"+n+".js";s.onerror=()=>s.remove();document.head.append(s)}}
