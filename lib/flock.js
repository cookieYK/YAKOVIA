// Small things that get out of your way: birds that hop about and take off when you come near, and butterflies round the flowers.
// All the birds are one draw and so are all the butterflies
"use strict";
window.FLOCK=(()=>{const{sin,cos,PI,max,min,abs,hypot,random,atan2}=Math,T=THREE,TAU=PI*2,M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(0,0,0,"YXZ"),V=new T.Vector3(),S=new T.Vector3(),C=new T.Color(),time={value:0},k01=t=>max(0,min(1,t)),sm=t=>(t=k01(t))*t*(3-2*t);
// boxes poured into one shape. [w,h,d, x,y,z, colour, wing side, pitch, taper towards +z]
function pour(list){const P=[],N=[],K=[],W=[],I=[],b=new T.BoxGeometry(1,1,1),p=b.attributes.position,n=b.attributes.normal,m=new T.Matrix4(),v=new T.Vector3(),c=new T.Color();for(const[w,h,d,x,y,z,col,wing=0,rx=0,tp=1]of list){const o=P.length/3;m.makeRotationX(rx);c.setHex(col);for(let i=0;i<24;i++){const t=p.getZ(i)>0?tp:1;v.set(p.getX(i)*w*t,p.getY(i)*h*t,p.getZ(i)*d).applyMatrix4(m);P.push(v.x+x,v.y+y,v.z+z);v.set(n.getX(i),n.getY(i),n.getZ(i)).applyMatrix4(m);N.push(v.x,v.y,v.z);K.push(c.r,c.g,c.b);W.push(wing)}for(const i of b.index.array)I.push(o+i)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("color",new T.Float32BufferAttribute(K,3));g.setAttribute("wing",new T.Float32BufferAttribute(W,1));g.setIndex(I);return g}
const FOLD=`#include <begin_vertex>
 if(abs(wing)>.5){float f=beat.x,a=f*(sin(time*beat.y+beat.z)*1.05+.15);vec3 h=vec3(wing*HINGE);vec3 d=transformed-h;d.x*=mix(.34,1.,f);float c=cos(a),s=sin(a)*wing;d=vec3(d.x*c-d.y*s,d.x*s+d.y*c,d.z);transformed=h+d;}`;
function herd(g,n,hinge,mat){g.setAttribute("beat",new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));mat.onBeforeCompile=s=>{s.uniforms.time=time;s.vertexShader="attribute float wing;attribute vec3 beat;uniform float time;\n"+s.vertexShader.replace("#include <begin_vertex>",FOLD.replace("HINGE",hinge))};mat.customProgramCacheKey=()=>"flock"+hinge;const m=new T.InstancedMesh(g,mat,n);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.count=0;m.userData.fixed=true;return m}
// ---------- birds ----------
const BIRDS=10,COATS=[0x6f9fe8,0xf0a05a,0xe8e2f4,0x9a86c8,0xf2c84c,0x7ac0a0];let B=null,birds=[],wait=1.5,where=null,took=0;
const birdShape=()=>pour([[.15,.14,.24,0,.13,0,0xffffff,0,-.18],[.11,.07,.15,0,.095,.055,0xfff4e4,0,-.18],[.13,.125,.13,0,.235,.12,0xffffff],[.05,.035,.08,0,.225,.21,0xffb13c,0,.1,.35],[.09,.03,.17,0,.16,-.18,0xb8b8c8,0,.25,1],[.022,.034,.022,.062,.25,.155,0x1a1430],[.022,.034,.022,-.062,.25,.155,0x1a1430],[.02,.07,.02,.035,.035,.01,0xe08a3a],[.02,.07,.02,-.035,.035,.01,0xe08a3a],
 [.2,.035,.17,.165,.175,-.01,0xd4d0e4,1],[.2,.035,.17,-.165,.175,-.01,0xd4d0e4,-1]]);
const open_=(x,z)=>{const k=groundAt(x,z);return(k==="grass"||k==="dirt"||k==="stone"||k==="gravel"||k==="sand")&&!solidsHere().some(([a,b,c,d])=>x>a-.25&&x<b+.25&&z>c-.25&&z<d+.25)};
const outside=()=>lobby&&!lobby.room&&!playing&&!titled&&!fallen&&(lobby.place!=="home"||!indoors()),fine=()=>outside()&&!WEATHER.night()&&WEATHER.sky().rain<.25&&!(lobby.wild&&(lobby.wild.zone==="deep"||lobby.wild.zone==="mire"));
function settle(){const p=P.m.position;for(let t=0;t<12;t++){const a=random()*TAU,d=6.5+random()*6,x=p.x+sin(a)*d,z=p.z+cos(a)*d;if(!open_(x,z))continue;const n=3+random()*3|0,sea=groundAt(x,z)==="sand",coat=sea?0xf6f6ff:COATS[random()*COATS.length|0],from=random()*TAU;for(let i=0;i<n&&birds.length<BIRDS;i++){const X=x+(random()-.5)*2,Z=z+(random()-.5)*2;if(!open_(X,Z))continue;const l=2.2+random()*.7;birds.push({x:X,z:Z,y:0,tx:X,tz:Z,sx:X+sin(from)*11,sz:Z+cos(from)*11,sy:6+random()*2,st:"come",t:-i*.17,l,a:from+PI,p:0,c:i%4===3&&!sea?COATS[random()*COATS.length|0]:coat,ph:random()*9,s:(sea?1.25:.92)+random()*.2,wait:random()})}return}}
function flee(b,x,z){b.st="go";b.t=-random()*.22;b.a=atan2(b.x-x,b.z-z)+(random()-.5)*.9;b.v=0;b.y0=b.y}
function birdTick(dt){if(lobby!==where){where=lobby;birds=[];wait=1+random()*2}const ok=fine();
 if(ok&&!birds.length&&(wait-=dt)<0){wait=7+random()*12;settle()}if(!birds.length){if(B)B.visible=false;return}
 if(!B){B=herd(birdShape(),BIRDS,"vec3(.065,.175*wing,0.)",new T.MeshLambertMaterial({vertexColors:true}));B.castShadow=true}if(B.parent!==world)world.add(B);B.visible=true;
 const near=[P.m.position];if(net)for(const q of net.peers.values())if(q.m&&q.m.visible)near.push(q.m.position);if(pet&&pet.m.visible)near.push(pet.m.position);
 let n=0,up=false;const beat=B.geometry.attributes.beat;for(const b of birds){b.t+=dt;let fly=0,rate=0;
  if(b.st==="come"){const k=k01(b.t/b.l);if(b.t<0){continue}const e=1-(1-k)*(1-k);b.x=b.sx+(b.tx-b.sx)*e;b.z=b.sz+(b.tz-b.sz)*e;b.y=b.sy*(1-k)*(1-k*.4);b.p=k>.75?-.5*sin((k-.75)*4*PI):.12;fly=k<.97?1:0;rate=k<.45?13:26;if(k>=1){b.st="on";b.y=0;b.p=0;b.t=0}}
  else if(b.st==="on"){const s=near.find(p=>hypot(p.x-b.x,p.z-b.z)<2.9);if(s||!ok){up=true;b.by=s||P.m.position}
   if(b.hop>0){b.hop-=dt;const k=1-max(0,b.hop)/.2;b.x+=sin(b.a)*dt*1.5;b.z+=cos(b.a)*dt*1.5;b.y=sin(k*PI)*.09;b.p=0;if(b.hop<=0)b.y=0}else if(b.peck>0){b.peck-=dt;b.p=.62*abs(sin(b.peck*11))}else{b.p=0;if((b.wait-=dt)<0){const r=random();if(r<.45){b.peck=.57}else if(r<.85){if(r<.6)b.a+=(random()-.5)*2.4;const X=b.x+sin(b.a)*.32,Z=b.z+cos(b.a)*.32;if(hypot(X-b.tx,Z-b.tz)<1.6&&open_(X,Z))b.hop=.2;else b.a+=1.9}else b.a+=(random()-.5)*1.6;b.wait=random()<.5?.12:.4+random()*1.4}}}
  else if(b.t>=0){b.v=min(7,b.v+dt*9);const k=b.t;b.x+=sin(b.a)*b.v*dt;b.z+=cos(b.a)*b.v*dt;b.y+=(1.6+min(2.6,k*4))*dt;b.a+=sin(b.ph+k)*.25*dt;b.p=-.45+min(.3,k*.2);fly=1;rate=30;if(k>4.2){b.gone=true;continue}}
  const e=b.st==="go"&&b.t>3.4?k01((4.2-b.t)/.8):1;M.compose(V.set(b.x,hereY(b.x,b.z)+b.y,b.z),Q.setFromEuler(E.set(b.p,b.a,0)),S.setScalar(b.s*1.3*e));B.setMatrixAt(n,M);B.setColorAt(n,C.setHex(b.c));b.f=(b.f||0)+(fly-(b.f||0))*min(1,dt*18);beat.setXYZ(n,b.f,rate||20,b.ph);n++}
 if(up){let q=null;for(const b of birds)if(b.st==="on"){q=b;flee(b,b.by?b.by.x:P.m.position.x,b.by?b.by.z:P.m.position.z)}if(q)SFX.play("flutter",{x:q.x,z:q.z});wait=9+random()*12}
 birds=birds.filter(b=>!b.gone);B.count=n;B.instanceMatrix.needsUpdate=B.instanceColor.needsUpdate=beat.needsUpdate=true}
// ---------- butterflies ----------
const FLIES=9,HUES=[0xff9ad4,0xffd45a,0x8fe8d8,0xb69aff,0x7ab4ff,0xffffff];let L=null,flies=[],old=null;
const wingShape=()=>{const q=[];for(const s of[-1,1]){q.push([.1,.012,.11,s*.062,0,.03,0xffffff,s],[.075,.012,.08,s*.05,0,-.055,0xdcd6ea,s],[.03,.014,.05,s*.1,0,.05,0x3a3050,s])}q.push([.02,.022,.15,0,0,0,0x2a2238]);return pour(q)};
function fresh(){const p=P.m.position,a=random()*TAU,d=4+random()*9,x=p.x+sin(a)*d,z=p.z+cos(a)*d;if(groundAt(x,z)!=="grass")return null;return{x,z,y:.5+random()*.6,hx:x,hz:z,a:random()*TAU,ph:random()*9,c:HUES[random()*HUES.length|0],s:0,t:random()*9,up:0,vx:0,vz:0}}
function flyTick(dt){if(lobby!==old){old=lobby;flies=[]}const ok=fine()&&!YULE.snows()&&!(lobby.wild&&lobby.wild.zone==="peak"),p=P&&P.m&&P.m.position;if(ok&&flies.length<FLIES&&random()<dt*4){const f=fresh();if(f)flies.push(f)}if(!flies.length){if(L)L.visible=false;return}
 if(!L)L=herd(wingShape(),FLIES,"vec3(.008,0.,0.)",new T.MeshBasicMaterial({vertexColors:true}));if(L.parent!==world)world.add(L);L.visible=true;const beat=L.geometry.attributes.beat;let n=0;
 for(const f of flies){f.t+=dt;const dx=f.x-p.x,dz=f.z-p.z,d=hypot(dx,dz);if(d>19||!ok){f.s=max(0,f.s-dt*1.6);if(!f.s){f.gone=true;continue}}else f.s=min(1,f.s+dt*1.4);
  // a small loop from flower to flower, up and away when someone brushes past
  if(d<1.5){f.up=1.6;const k=dt*(9-d*3);f.vx+=dx/(d+.1)*k;f.vz+=dz/(d+.1)*k}else{const w=.7;f.vx+=(sin(f.t*w+f.ph)*.9+(f.hx-f.x)*.35)*dt*1.8;f.vz+=(cos(f.t*w*1.3+f.ph*2)*.9+(f.hz-f.z)*.35)*dt*1.8}f.up=max(0,f.up-dt);const g=Math.exp(-dt*1.7);f.vx*=g;f.vz*=g;f.x+=f.vx*dt;f.z+=f.vz*dt;
  const y=f.up>0?1.9:.42+.34*sin(f.t*.6+f.ph);f.y+=(y-f.y)*min(1,dt*(f.up>0?2.2:1));if(hypot(f.vx,f.vz)>.05)f.a+=turnBy(atan2(f.vx,f.vz)-f.a)*min(1,dt*5);
  M.compose(V.set(f.x,hereY(f.x,f.z)+f.y+.05*sin(f.t*9+f.ph),f.z),Q.setFromEuler(E.set(-.35,f.a,.2*sin(f.t*3))),S.setScalar(1.25*f.s));L.setMatrixAt(n,M);L.setColorAt(n,C.setHex(f.c));beat.setXYZ(n,1,f.up>0?26:15,f.ph);n++}
 flies=flies.filter(f=>!f.gone);L.count=n;L.instanceMatrix.needsUpdate=L.instanceColor.needsUpdate=beat.needsUpdate=true}
function tick(dt){if(!P||!P.m)return;time.value=performance.now()/1000%3600;birdTick(dt);flyTick(dt)}
return{tick,_:{birds:()=>birds,flies:()=>flies,settle,B:()=>B}}})();
