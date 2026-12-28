// Water: rings, splashes and foam round whoever wades in it, fish that jump on their own, and everything you see when you fish:
// the cast, the bending rod, the line, the shadow under the float and the catch. All the rings are one draw and so are all the splashes
"use strict";
window.BROOK=(()=>{const{sin,cos,PI,max,min,abs,hypot,floor,random,exp,atan2}=Math,T=THREE,D=PI/180,k01=t=>max(0,min(1,t)),sm=t=>(t=k01(t))*t*(3-2*t),mx=(a,b,k)=>a+(b-a)*k,bump=t=>t<=0||t>=1?0:sin(t*PI);
const END="\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n#include <fog_fragment>\n",time={value:0},lum={value:1},dyn=(n,s)=>new T.InstancedBufferAttribute(new Float32Array(n*s),s).setUsage(T.DynamicDrawUsage);
// how high the water stands at a spot: the ground there and how deep it is
const depth=(x,z)=>!lobby||playing?0:lobby.isle?ISLAND.wet(x,z):lobby.wild?wetAt(x,z):lobby.place==="bone"?max(0,mereAt(x,z)-.07):0,face=(x,z,wet)=>hereY(x,z)+wet;
// ---------- rings and foam that lie on the water ----------
// at: x, y, z, size. k: when it began, how long it lasts, how strong, kind. 0 rings running out, 1 foam that breaks up, 2 foam that clings to a body
const MANY=56,HOLD=6;let R=null,ri=0,last=-9;
function rings(){const g=new T.PlaneGeometry(2,2);g.rotateX(-PI/2);g.setAttribute("at",dyn(MANY,4));g.setAttribute("k",dyn(MANY,4));for(let i=0;i<MANY;i++)g.attributes.k.setXYZW(i,-99,1,0,0);
 R=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:Object.assign(T.UniformsUtils.merge([T.UniformsLib.fog,{}]),{time,lum}),fog:true,transparent:true,depthWrite:false,
  vertexShader:"attribute vec4 at,k;uniform float time;varying vec2 q;varying vec4 s;varying float fogDepth;void main(){q=position.xz;float a=(time-k.x)/k.y;s=vec4(a,k.z,k.w,fract(at.x*7.3+at.z*3.1+k.x));vec4 p=viewMatrix*vec4(at.xyz+position*at.w,1.);fogDepth=-p.z;gl_Position=a<0.||a>=1.||k.z<=0.?vec4(2.,2.,2.,1.):projectionMatrix*p;}",
  fragmentShader:`uniform float time,lum;varying vec2 q;varying vec4 s;\n#include <fog_pars_fragment>
   float n(float a,float f){return .5+.25*sin(a*3.+f*6.3)+.25*sin(a*7.-f*17.);}
   void main(){float r=length(q),a=atan(q.y,q.x),f=0.;if(r>1.)discard;
    if(s.z<.5){float o=1.-(1.-s.x)*(1.-s.x),w=.095*(1.-.55*s.x),e=.045*(n(a,s.w+s.x*.3)-.5);float d=abs(r-(.12+.84*o)+e),b=abs(r-(.05+.5*o)-e);f=(1.-smoothstep(w*.6,w*.75,d))*step(s.x*1.15-.32,n(a,s.w));f+=.7*(1.-smoothstep(w*.45,w*.6,b))*step(s.x*1.3-.3,n(a,s.w+.4))*step(s.x,.8);f*=1.-smoothstep(.55,1.,s.x);}
    else if(s.z<1.5){float o=1.-(1.-s.x)*(1.-s.x),b=n(a*2.+r*5.,s.w)*.55+.45*n(r*9.-a*3.,s.w+s.x*.4);float R=(.55+.42*o)*(.82+.2*n(a,s.w));f=step(r,R)*step(s.x*1.25+.18*(R-r),b);f=max(f,(1.-smoothstep(.03,.05,abs(r-R)))*step(s.x*1.2-.3,n(a*2.,s.w)));f*=1.-smoothstep(.7,1.,s.x);}
    else{float t=time*2.2,R=.62+.07*sin(a*3.+t+s.w*9.)+.05*sin(a*5.-t*1.3);f=(1.-smoothstep(.055,.085,abs(r-R)))*step(.16,n(a,time*.12+s.w));f+=.5*(1.-smoothstep(.025,.045,abs(r-R-.2-.05*sin(t*.7))))*step(.45,n(a*1.5,s.w-time*.1));}
    f*=s.y;if(f<.02)discard;gl_FragColor=vec4(vec3(.9,.97,1.)*lum,min(1.,f)*.85);${END}}`}),MANY);
 for(let i=0;i<MANY;i++)R.setMatrixAt(i,new T.Matrix4());R.frustumCulled=false;R.renderOrder=3;R.userData.fixed=true}
function put(i,x,y,z,size,life,much,kind){const{at,k}=R.geometry.attributes;at.setXYZW(i,x,y,z,size);k.setXYZW(i,time.value,life,much,kind);at.needsUpdate=k.needsUpdate=true;last=max(last,time.value+life)}
const lay=(x,z,wet,size,life,much=1,kind=0)=>{if(!R)rings();if(R.parent!==world)world.add(R);put(HOLD+ri++%(MANY-HOLD),x,face(x,z,wet)+.022,z,size,life,much,kind)};
const ripple=(x,z,wet,size=.55,life=.8)=>lay(x,z,wet,size*1.15,life*1.25,.9);
// ---------- the sheet of water a splash throws up ----------
const TALL=10;let W=null,wi=0,wEnd=-9;
function sheets(){const g=new T.CylinderGeometry(1,.62,1,26,3,true);g.translate(0,.5,0);g.setAttribute("at",dyn(TALL,4));g.setAttribute("k",dyn(TALL,4));for(let i=0;i<TALL;i++)g.attributes.k.setXYZW(i,-99,1,0,0);
 W=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:Object.assign(T.UniformsUtils.merge([T.UniformsLib.fog,{}]),{time,lum}),fog:true,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:"attribute vec4 at,k;uniform float time;varying vec2 q;varying vec2 s;varying float fogDepth;void main(){q=uv;float a=(time-k.x)/k.y,h=sin(pow(clamp(a,0.,1.),.62)*3.1416);s=vec2(a,k.w);float w=.35+.65*(1.-(1.-a)*(1.-a));vec4 p=viewMatrix*vec4(at.x+position.x*at.w*w,at.y+position.y*k.z*h-.03,at.z+position.z*at.w*w,1.);fogDepth=-p.z;gl_Position=a<0.||a>=1.?vec4(2.,2.,2.,1.):projectionMatrix*p;}",
  fragmentShader:`uniform float lum;varying vec2 q;varying vec2 s;\n#include <fog_pars_fragment>
   void main(){float a=q.x*6.2832,n=.5+.28*sin(a*3.+s.y*40.)+.2*sin(a*5.-s.y*23.),top=.5+.5*n-.3*s.x;if(q.y>top)discard;
    float hole=sin(a*4.+s.y*9.)*sin(q.y*6.+s.y*31.);if(hole>1.5-s.x)discard;float f=smoothstep(top-.17,top-.13,q.y);vec3 c=mix(vec3(.5,.8,.96),vec3(.95,.99,1.),max(f,smoothstep(.6,.64,.5+.5*sin(a*5.+s.y*7.))*.4));gl_FragColor=vec4(c*lum,(.42+.48*f)*(1.-smoothstep(.6,1.,s.x)));${END}}`}),TALL);
 for(let i=0;i<TALL;i++)W.setMatrixAt(i,new T.Matrix4());W.frustumCulled=false;W.renderOrder=4;W.userData.fixed=true}
const DROP=[0xbfe6ff,0xe9f8ff,0x8fcdf2];
// something goes into the water, or comes out of it. p: how hard, about .2 for a float and 1 for a hero jumping in. dx, dz: which way it was going
function splash(x,z,wet,p=1,dx=0,dz=0,wide=.12){const y=face(x,z,wet),n=Math.round((calm?5:15)*min(1.4,p)+2);lay(x,z,wet,.5+1.15*p,.75+.45*p,1);lay(x,z,wet,.28+.62*p,.7+.5*p,1,1);
 if(!W)sheets();if(W.parent!==world)world.add(W);const i=wi++%TALL,{at,k}=W.geometry.attributes,l=.3+.26*p;at.setXYZW(i,x+dx*.1,y,z+dz*.1,wide+.02+.36*p);k.setXYZW(i,time.value,l,.14+.55*p,random());at.needsUpdate=k.needsUpdate=true;wEnd=max(wEnd,time.value+l);
 for(let j=0;j<n;j++){const a=(j+random())/n*PI*2,v=(.5+random()*1.3)*(.5+p*.6);FLECK.bit(DROP[j%3],x+sin(a)*wide,y+.05,z+cos(a)*wide,(.035+random()*.05)*(.75+p*.35),sin(a)*v+dx*1.1*p,(1.4+random()*2.3)*(.45+p*.62),cos(a)*v+dz*1.1*p,.42+random()*.3,11,y-.1)}}
// ---------- in and out of the water ----------
const bodies=new WeakMap();let hold=0;
function body(m,wet,go,dt,me){let b=bodies.get(m);if(!b){if(wet<=0)return;bodies.set(m,b={wet:0,t:0,drip:0,air:0})}const p=m.position,u=m.userData,a=u.go??m.rotation.y,dx=sin(a),dz=cos(a),was=b.wet;b.wet=wet;
 if(p.y>.05||u.air){b.air+=dt;b.up=max(b.up||0,p.y)}const fell=b.air>.12;
 if(wet>.05&&was<=.05){const k=fell?min(1.15,.7+(b.up||0)*.6):.22+.5*go;splash(p.x,p.z,wet,k*(.85+min(.35,wet)),dx*go,dz*go,.3);SFX.play("splash",{...(me?{}:{x:p.x,z:p.z}),vol:.3+.55*k,rate:1.25-.35*k});b.t=.2}
 if(p.y<.02&&!u.air){b.air=0;b.up=0}
 if(wet>.05){b.drip=2.4;if(hold<HOLD){if(!R)rings();if(R.parent!==world)world.add(R);put(hold++,p.x-dx*.1*go,face(p.x,p.z,wet)+.026,p.z-dz*.1*go,.5+.14*go,.12,.55+.4*go,2)}
  if((b.t-=dt)<0){const roll=me&&P.roll>0;b.t=roll?.07:go>.25?.27/(.5+go*.5):1.7;if(go>.25||roll){lay(p.x-dx*.12,p.z-dz*.12,wet,.62+.35*go,1.05,.85);const y=face(p.x,p.z,wet),s=(b.side=-(b.side||1)),n=calm?2:roll?7:4+2*go;
    for(let i=0;i<n;i++){const q=a+s*(.5+random()*1.1)+(roll?random()*3:0),v=.9+random()*1.5*go;FLECK.bit(DROP[i%3],p.x+dx*.16+dz*s*.12,y+.03,p.z+dz*.16-dx*s*.12,.03+random()*.04,sin(q)*v,(1.1+random()*1.5)*(roll?1.3:.6+go*.5),cos(q)*v,.34+random()*.2,11,y-.1)}}
   else lay(p.x,p.z,wet,.8,1.7,.5)}}
 else if(b.drip>0){b.drip-=dt;if(!calm&&random()<dt*(3+b.drip*7)){const y=hereY(p.x,p.z)+p.y;FLECK.bit(DROP[floor(random()*3)],p.x+(random()-.5)*.4,y+.2+random()*.4,p.z+(random()-.5)*.34,.03+random()*.02,0,-.2,0,.34,9,y)}}}
// ---------- fish that jump for the fun of it ----------
const models={};let hops=[],next=5;const model=(k,s=1.5)=>{const m=(models[k]||(models[k]=itemModel(k))).clone();m.scale.setScalar(s);return m};
function swim(m,t,k=1){m.rotation.y+=sin(t*34)*.35*k}
function wetSpot(){const p=P.m.position,at=lobby.wild?pondAt(p.x,p.z):null;let c;if(lobby.wild){if(!at[1]||at[0]>13)return null;c=[at[1][0],at[1][1],at[1][2]*.62]}else if(lobby.place==="bone"&&hypot(p.x-MERE.x,p.z-MERE.z)<14)c=[MERE.x,MERE.z,5];else return null;
 for(let i=0;i<8;i++){const a=random()*6.283,r=c[2]*Math.sqrt(random()),x=c[0]+sin(a)*r,z=c[1]+cos(a)*r,b=random()*6.283,l=.9+random()*.7;if(hypot(x-p.x,z-p.z)>1.4&&depth(x,z)>.16&&depth(x+sin(b)*l,z+cos(b)*l)>.16)return{x,z,a:b,l}}return null}
function jumps(dt){if((next-=dt)<0){next=(lobby.lands&&task&&task.fish?5:7)+random()*9;const s=wetSpot();if(s){const l=WEATHER.night()&&random()<.5?["moonfin"]:WEATHER.wet()&&random()<.4?["raineel"]:["minnow","perch","koi","perch","pike"],m=model(l[floor(random()*l.length)],1.15),g=new T.Group();g.add(m);g.userData.fixed=true;world.add(g);hops.push({...s,g,m,t:0,h:.55+random()*.4,y:face(s.x,s.z,depth(s.x,s.z)),land:lobby});splash(s.x,s.z,depth(s.x,s.z),.32,sin(s.a)*.6,cos(s.a)*.6);SFX.play("plop",{x:s.x,z:s.z,vol:.55})}}
 for(const h of hops){h.t+=dt;const k=h.t/.72,x=h.x+sin(h.a)*h.l*k,z=h.z+cos(h.a)*h.l*k;h.g.position.set(x,h.y+4*h.h*k*(1-k)-.06,z);h.g.rotation.set(0,h.a+PI/2,0);h.m.rotation.set(0,0,atan2(4*h.h*(1-2*k),h.l)*-1);swim(h.m,h.t);
  if(k>=1){h.done=true;world.remove(h.g);const w=depth(x,z);if(h.land===lobby&&w>0){splash(x,z,w,.42,sin(h.a)*.5,cos(h.a)*.5);SFX.play("splash",{x,z,vol:.3,rate:1.45})}}}if(hops.length)hops=hops.filter(h=>!h.done&&h.g.parent)}
// ---------- the rod ----------
// a stiff handle and five thinner and thinner pieces that bend one after the other. The tip is where the line starts
function rod(E=0){const t=new T.Group(),b=(g,w,d,z,c,l)=>part(g,w,w,d,0,0,z,c,l);t.userData.tool=true;t.position.set(.01,-.2-E,.05);t.rotation.x=.5;b(t,.066,.34,-.02,0x3a2a22);b(t,.05,.3,.28,0x6b4128);b(t,.075,.04,.15,0xc9a85a);b(t,.066,.035,.41,0xc9a85a);
 const w=new T.Group();w.position.set(.0,-.085,.22);t.add(w);part(w,.07,.13,.13,0,0,0,0xaab4c8);part(w,.05,.07,.07,-.05,0,0,0x59627a);const c=new T.Group();c.position.x=.06;w.add(c);part(c,.03,.13,.03,0,0,0,0x59627a,false);part(c,.06,.04,.04,.03,.055,0,0x3a2a22,false);
 const segs=[];let g=t,z=.42;for(let i=0;i<5;i++){const j=new T.Group();j.position.z=z;g.add(j);const s=.04-.006*i;b(j,s,.25,.12,[0x8a5632,0xb5763b,0xc58a4c,0xd6a870,0xe8c894][i],i<4);if(i%2)part(j,.03,.045,.02,0,-.03,.2,0xc9a85a,false);segs.push(j);g=j;z=.24}const tip=new T.Object3D();tip.position.z=.25;g.add(tip);
 Object.assign(t.userData,{segs,tip,crank:c,bow:0,v:0});return t}
// the rod springs towards the bend it is asked for and swings past it a little
function spring(t,want,dt){const u=t.userData;if(!u.segs)return;const n=max(1,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<n;i++){u.v+=((want-u.bow)*420-u.v*13)*h;u.bow+=u.v*h}u.segs.forEach((s,i)=>s.rotation.x=u.bow*(.1+.055*i))}
// ---------- how you hold it ----------
const Q=new T.Quaternion(),E_=new T.Euler();
// where the rod points: pitch above level and yaw to the side. The right hand holds the grip, the left the end of it or the reel
function grip(u,tool,x,y,z,pitch,yaw,left=1,turn=0){const p=pitch*D,w=yaw*D;DEEDS.reach(u,1,x,y,z);if(tool){tool.position.set(0,-.19-u.E,0);Q.setFromEuler(E_.set(-p,w,0,"YXZ"));tool.quaternion.copy(u.arms[1].quaternion).invert().multiply(Q)}
 const hx=sin(w)*cos(p),hy=sin(p),hz=cos(w)*cos(p),c=turn?.05:0,o=turn?.2:-.13;DEEDS.reach(u,0,mx(-.3,x-.05+hx*o,left),mx(.4,y-.03+hy*o+(turn?-.06+cos(turn)*c:0),left),mx(.16,z+hz*o+sin(turn)*c,left))}
function fishPose(u,t,phase,tool=u.arms[1].children.find(c=>c.userData.tool)){const r=u.rig,L=u.legs;r.scale.set(1,1,1);let bow=0;
 if(phase==="cast"){const a=sm(t/.3),b=t<.3?0:1-Math.pow(1-k01((t-.3)/.13),2),c=sm((t-.46)/.4);
  r.rotation.set(mx(mx(-.12*a,.24,b),.03,c),mx(mx(.42*a,-.24,b),0,c),0);r.position.set(0,0,mx(-.05*a,.07,b)*(1-c));grip(u,tool,mx(mx(.2,.42,a),.14,b),mx(mx(.5,.74,a),.56,b)-.06*c,mx(mx(.4,.08,a),.46,b),mx(mx(34,142,a),14,b)+20*c,mx(mx(6,26,a),0,b)+4*c,1);
  L[0].rotation.x=mx(mx(0,.3,a),-.5,b)*(1-c)-.14*c;L[1].rotation.x=mx(mx(0,-.25,a),.45,b)*(1-c)+.12*c;u.head.rotation.set(-.1*a+.16*b,-.3*a*(1-b),0);bow=t<.3?-.8*a:t<.42?-2.6:0}
 else if(phase==="bite"){const j=sin(t*47)*.02,w=sin(t*19);r.rotation.set(-.12,.1+.03*w,0);r.position.set(0,-.03,-.04);r.scale.y=.96;grip(u,tool,.14,.5+j,.42,24+2*w,3*w,1);L[0].rotation.x=-.42;L[1].rotation.x=.34;u.head.rotation.set(.2,-.1,0);bow=1.75+.3*sin(t*31)}
 else if(phase==="reel"){const p=k01(t/PULL),up=sm((t-PULL)/.12),show=sm((t-PULL-.26)/.2),e=u.eager||0,w=sin(t*13)*(1-up),pump=.5-.5*cos(p*PI*4);
  r.rotation.set(mx(-.2-.16*pump,-.3,up)*(1-show)-.02*show,mx(.12*sin(t*6),0,up),0);r.position.set(0,-.03*(1-up)+.05*bump(up),-.06*(1-show));r.scale.y=mx(.95-.03*pump,1.05,up)*(1-show)+show;grip(u,tool,mx(.15,.2,up),mx(.5+.08*pump,.72,up)-.2*show,mx(.4,.3,up),mx(38+18*pump,98,up)-34*show,mx(4*w,12,up)+18*show,1-show,t<PULL?t*24+.01:0);
  if(show>0)DEEDS.reach(u,0,mx(-.1,-.17,show),mx(.5,.7,show),mx(.36,.46,show));L[0].rotation.x=mx(-.5,-.14,show);L[1].rotation.x=mx(.4,.1,show);u.head.rotation.set(mx(.12,-.22,up)*(1-show)+.06*show,.16*show,0);bow=t<PULL?1.9+.55*pump+.25*sin(t*37):t<PULL+.12?-1.6:0}
 else{const b=sin(t*1.7),n=u.nib||0;r.rotation.set(.04+.012*b,.03*sin(t*.6),0);r.position.set(0,.006*b,0);grip(u,tool,.14,.49+.008*b,.42,33+1.4*b-7*n,3*sin(t*.5),1);L[0].rotation.x=-.12;L[1].rotation.x=.14;u.head.rotation.set(.1+.05*n,.05*sin(t*.43),0);bow=.22+.05*b+.9*n}
 return bow}
// ---------- fishing ----------
const PULL=.72,ARC=.34,SHOW=.5,NODES=15;let lineM=null,shadeM=null;
function start(x,z){const g=new T.BufferGeometry(),ix=[];g.setAttribute("position",new T.BufferAttribute(new Float32Array(NODES*6),3).setUsage(T.DynamicDrawUsage));for(let i=0;i<NODES-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3);g.setIndex(ix);if(!lineM)lineM=new T.MeshBasicMaterial({color:0xeaf6ff,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false});
 const line=new T.Mesh(g,lineM);line.frustumCulled=false;line.renderOrder=5;line.userData.fixed=true;line.visible=false;
 const bob=new T.Group();part(bob,.12,.1,.12,0,.03,0,0xff5d4d);part(bob,.09,.07,.09,0,-.04,0,0xfff6ea);part(bob,.028,.13,.028,0,.13,0,0xfff6ea,false);bob.visible=false;bob.userData.fixed=true;
 if(!shadeM)shadeM=new T.ShaderMaterial({uniforms:{a:{value:0},time},transparent:true,depthWrite:false,vertexShader:"uniform float time;varying vec2 q;void main(){q=position.xz;vec3 p=position*vec3(.2,1.,.42);p.x+=sin(time*11.+q.y*3.)*.05*(1.2-q.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",fragmentShader:"uniform float a;varying vec2 q;void main(){float b=length(vec2(q.x*1.15,(q.y-.22)*1.35)),t=max(abs(q.x)-.62*clamp((-q.y-.35)*1.7,0.,1.),max(-q.y-.98,q.y+.35));float k=max(1.-smoothstep(.82,1.,b),1.-smoothstep(-.02,.06,t));if(k<.02)discard;gl_FragColor=vec4(.02,.06,.13,k*a);}"});
 const g2=new T.PlaneGeometry(2,2,1,6);g2.rotateX(-PI/2);const sh=new T.Mesh(g2,shadeM);sh.renderOrder=2;sh.userData.fixed=true;sh.visible=false;world.add(bob,line,sh);return{bob,line,sh,y:0,vy:0,sag:.3,tight:0}}
function stop(k){world.remove(k.bob,k.line,k.sh);k.line.geometry.dispose();const u=P.m.userData;u.nib=0;u.legs.forEach(l=>l.rotation.x=0);u.head.rotation.set(0,0,0)}
const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),N=new T.Vector3(),I=new T.Vector3();
// the line: slack while the float sits still, straight as a string when something pulls
function draw(k,sag,hum){const e=k.line.geometry.attributes.position,c=view==="close"?pcam:cam,s=min(2.4,A.distanceTo(c.position)/9);N.copy(B).sub(A);I.copy(c.position).sub(A);N.cross(I).normalize().multiplyScalar(.012*max(1,s));for(let i=0;i<NODES;i++){const q=i/(NODES-1);C.copy(A).lerp(B,q);C.y-=sag*4*q*(1-q);if(hum)C.y+=sin(time.value*90)*sin(q*PI*3)*.02*hum;if(k.whip>0)C.y+=sin(q*9-k.t*26)*.24*k.whip*q*(1-q)*4;e.setXYZ(i*2,C.x+N.x,C.y+N.y,C.z+N.z);e.setXYZ(i*2+1,C.x-N.x,C.y-N.y,C.z-N.z)}e.needsUpdate=true}
// phase: cast, wait, bite, reel. Returns what has just happened: "in" the float has landed, "up" the catch leaves the water, "got" it is in your hand
function fish(k,dt,phase){const u=P.m.userData,p=P.m.position,o=k.see,Y=face(k.x,k.z,k.wet);let said="";u.nib=max(0,(u.nib||0)-dt*5);const bow=fishPose(u,k.t,phase,k.tool);spring(k.tool,bow,dt);const cr=k.tool.userData.crank;if(phase==="reel"&&k.t<PULL)cr.rotation.x-=dt*24;
 P.m.updateMatrixWorld(true);k.tool.userData.tip.getWorldPosition(A);A.y+=hereY(p.x,p.z);let x=k.x,z=k.z,y=Y,hum=0;
 // the float rides on the water like a cork
 o.whip=0;if(phase==="cast"){const s=k01((k.t-.37)/.42);o.bob.visible=o.line.visible=k.t>.35;x=mx(A.x,k.x,s);z=mx(A.z,k.z,s);y=mx(A.y,Y,s*s*.35+s*.65)+sin(s*PI)*.55;o.whip=1-s;o.bob.rotation.set(k.t*9*(1-s),0,0);o.sag=.12+.2*s;o.t=k.t;if(s>=1){said="in";o.y=-.1;o.vy=-1.3;o.bob.rotation.set(0,0,0);splash(k.x,k.z,k.wet,.26);SFX.play("plop")}}
 else if(phase!=="reel"){const pull=phase==="bite"?-.13+.04*sin(k.t*23):0;o.vy+=((pull-o.y)*(phase==="bite"?170:90)-o.vy*(phase==="bite"?12:5))*dt;o.y+=o.vy*min(dt,.03);y=Y+o.y+sin(clock*2.3)*.012;o.bob.rotation.set(sin(clock*1.7)*.07+o.vy*.12,0,cos(clock*1.3)*.07);const dx=k.x-p.x,dz=k.z-p.z,l=hypot(dx,dz)||1;
  if(phase==="bite"){o.bob.rotation.x+=.35*sin(k.t*17);x+=sin(k.t*13)*.05+dx/l*.06;z+=cos(k.t*11)*.05+dz/l*.06}o.sag+=((phase==="bite"?.0:.34)-o.sag)*(1-exp(-dt*(phase==="bite"?26:3)));hum=phase==="bite"?1:0;
  // a shadow comes in from the deep, circles once and takes a look before it bites
  const left=phase==="bite"?0:k.at-k.t,far=k01((left-.25)/2.3),sh=o.sh,a=(o.from=o.from??random()*6.283)+far*3.4,r=.16+far*1.5;sh.visible=left<2.6;if(sh.visible){const sx=k.x+sin(a)*r,sz=k.z+cos(a)*r;sh.position.set(sx,Y+.014,sz);sh.rotation.y=a+PI-far*1.25+(phase==="bite"?sin(k.t*21)*.3:0);shadeM.uniforms.a.value=.5*(1-far*far)*(depth(sx,sz)>.05?1:0)}else o.sh.position.y=-9}
 else{o.sh.visible=k.t<PULL;const s=k01((k.t-PULL)/ARC),e=k01(k.t/PULL);o.sag=0;hum=k.t<PULL?1.2:0;const px=mx(k.x,p.x,e*.3),pz=mx(k.z,p.z,e*.3);
  if(k.t<PULL){x=px+sin(k.t*15)*.13*(1-e*.4);z=pz+cos(k.t*12)*.1;y=Y-.09+.05*sin(k.t*31);o.sh.position.set(x,Y+.014,z);o.sh.rotation.y=sin(k.t*9)*1.1+atan2(k.x-p.x,k.z-p.z);shadeM.uniforms.a.value=.5;if((o.wash=(o.wash||0)-dt)<0){o.wash=.11;lay(x,z,k.wet,.5+random()*.3,.7,1,random()<.5?1:0);const n=calm?1:3;for(let i=0;i<n;i++){const a=random()*6.283,v=.5+random();FLECK.bit(DROP[i%3],x,Y+.04,z,.04+random()*.03,sin(a)*v,1.4+random()*1.5,cos(a)*v,.36,11,Y-.1)}}}
  else{if(!o.out){o.out=true;said="up";splash(px,pz,k.wet,.85);SFX.play("splash",{vol:.9});o.x0=px;o.z0=pz}
   // out it comes, over your head's height and into the hand that waits for it
   u.arms[0].updateWorldMatrix(true,false);C.set(0,-.19-u.E,0).applyMatrix4(u.arms[0].matrixWorld);C.y+=hereY(p.x,p.z);const w=1-s;x=mx(C.x,o.x0,w);z=mx(C.z,o.z0,w);y=mx(C.y+.1,Y,w)+sin(s*PI)*.75;
   if(k.catch){const g=k.catch,fl=k.t*30,live=s<1?1:max(0,1-(k.t-PULL-ARC)/.4);g.visible=true;g.position.set(x,y,z);g.rotation.set(0,P.m.rotation.y+(s<1?s*5:0),s<1?-1.2+s*1.4:.12+sin(fl)*.24*live);g.children[0].rotation.y=sin(fl*1.15)*.4*(.25+.75*live);if(s<1&&!calm&&random()<dt*40)FLECK.bit(DROP[floor(random()*3)],x,y,z,.035,(random()-.5),.2,(random()-.5),.4,11,Y-.2)}
   if(s>=1&&!o.in){o.in=true;SFX.play("paw",{vol:.5,rate:1.5})}if(k.t>PULL+ARC+SHOW)said="got"}
  if(k.t>=PULL){o.bob.visible=k.t<PULL+ARC*.75;o.line.visible=k.t<PULL+ARC}}
 o.bob.position.set(x,y+.02,z);B.set(x,y+(phase==="reel"&&k.t>=PULL?.08:.16),z);draw(o,o.sag,hum);
 // drops shaken off a line that has just gone tight
 if(phase==="bite"&&!o.shook&&!calm){o.shook=true;for(let i=1;i<9;i++){C.copy(A).lerp(B,i/9);FLECK.bit(DROP[i%3],C.x,C.y,C.z,.028,(random()-.5)*.5,.3,(random()-.5)*.5,.4,9,Y-.1)}}if(phase==="wait")o.shook=false;return said}
// a nibble before the bite: the float ducks and the rod gives a nod
function nibble(k){k.see.vy-=1.1;P.m.userData.nib=1;lay(k.x,k.z,k.wet,.42,.8,.9)}
// ---------- every frame ----------
function tick(dt){time.value=(performance.now()/1000)%3600;hold=0;const out=lobby&&!playing&&!titled&&(lobby.wild||lobby.isle||lobby.place==="bone");lum.value=out?mx(1,.62,WEATHER.dark()):1;
 if(out&&P&&P.m){if(!fallen&&!trip){const v=hypot(P.vx||0,P.vz||0);body(P.m,P.m.userData.wet||0,P.walk?min(1,max(.35,v/3.4)):0,dt,true)}
  if(net){const o=OFF[lobby.place]||[0,0],p=P.m.position;for(const q of net.peers.values())if(q.m&&q.m.visible&&hypot(q.m.position.x-p.x,q.m.position.z-p.z)<15)body(q.m,q.m.position.y>.2?0:depth(q.m.position.x,q.m.position.z),q.act===1||q.act===2?.9:0,dt,false)}jumps(dt)}
 if(R)R.visible=time.value<last;if(W)W.visible=time.value<wEnd}
return{ripple,splash,rod,spring,fishPose,start,stop,fish,nibble,model,tick,depth,PULL,_:{lay,hops:()=>hops,jump:()=>{next=0},rings:()=>R}}})();
