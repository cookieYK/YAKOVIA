// What the dark and the low sun bring out of doors: fireflies that blink as they drift, and slanting beams of moonlight or early sun with a pale patch where they land.
// One draw for the fireflies, one for the beams and one for the patches, and none of them while they are not there
"use strict";
window.DUSK=(()=>{const{sin,cos,PI,max,min,hypot,floor,random,sqrt}=Math,T=THREE,k01=t=>max(0,min(1,t)),mx=(a,b,k)=>a+(b-a)*k,time={value:0};
const outside=()=>lobby&&!lobby.room&&!playing&&!titled&&(lobby.lands||lobby.place==="home")&&WEATHER.on();
// ---------- fireflies ----------
const MANY=64,FAR=17;let F=null,flies=[],where=null;
function swarm(){const g=new T.BufferGeometry(),d=n=>new T.BufferAttribute(new Float32Array(MANY*n),n).setUsage(T.DynamicDrawUsage);g.setAttribute("position",d(3));g.setAttribute("a",d(2));
 F=new T.Points(g,new T.ShaderMaterial({uniforms:{hue:{value:new T.Color()},k:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
  vertexShader:"attribute vec2 a;varying float b;void main(){b=a.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=a.y<.01?0.:min(30.,a.x*projectionMatrix[1][1]*210./max(1.,-m.z));}",
  fragmentShader:"uniform vec3 hue;uniform float k;varying float b;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float s=1.-d;gl_FragColor=vec4((hue*(s*s*s*.75+.55*smoothstep(.62,.74,s))+vec3(1.,1.,.8)*smoothstep(.76,.86,s)*.8)*b*k,1.);}"}));F.frustumCulled=false;F.renderOrder=5;F.userData.fixed=true;F.visible=false}
// they keep near the ground and like the water's edge and the grass better than stone
function home(o,first){const p=P.m.position;for(let i=0;i<5;i++){const a=random()*6.283,d=first?2+random()*(FAR-2):FAR*(.72+.26*random());o.x=p.x+sin(a)*d;o.z=p.z+cos(a)*d;const g=groundAt(o.x,o.z);if(g==="grass"||g==="mud"||g==="water"||i>3)break}o.y=hereY(o.x,o.z)+(BROOK.depth(o.x,o.z)||0);o.h=.25+random()*1.25;o.p=random()*6.283;o.w=.7+random()*.8;o.s=.55+random()*.6;o.r=.35+random()*.7;o.in=0;return o}
const HUE={deep:0xff9a50,mire:0xb8ff70,bone:0x9dffc8,keep:0xc9a0ff};
function drift(dt,k){if(!F)swarm();if(F.parent!==world)world.add(F);if(where!==lobby){where=lobby;flies=[]}while(flies.length<(calm?26:MANY))flies.push(home({},true));const p=P.m.position,t=time.value,A=F.geometry.attributes.position,B=F.geometry.attributes.a;
 flies.forEach((o,i)=>{if(hypot(o.x-p.x,o.z-p.z)>FAR)home(o);o.in=min(1,o.in+dt*.8);const w=t*o.w+o.p,b=Math.pow(max(0,sin(t*o.w*1.5+o.p*3)),2.2);A.setXYZ(i,o.x+sin(w*.7)*o.r+sin(w*1.9)*.16,o.y+o.h+sin(w*1.1)*.22,o.z+cos(w*.6)*o.r+cos(w*2.1)*.16);B.setXY(i,o.s,b*o.in)});
 F.geometry.setDrawRange(0,flies.length);A.needsUpdate=B.needsUpdate=true;F.material.uniforms.hue.value.setHex(HUE[lobby.wild?lobby.wild.zone:lobby.place]||0xd4ff5a);F.material.uniforms.k.value=k;F.visible=true}
// ---------- beams ----------
const RAYS=12,CELL=7.5,LONG=8.5;let R=null,L=null,cx=1e9,cz=1e9,U=null,n_=0;const M=new T.Matrix4(),dice=(a,b,c)=>{const v=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-floor(v)};
function rays(){U={time,k:{value:0},hue:{value:new T.Color()},axis:{value:new T.Vector3(0,1,0)}};const q=new T.PlaneGeometry(2,1);q.translate(0,.5,0);const o={uniforms:U,transparent:true,depthWrite:false,toneMapped:false};
 R=new T.InstancedMesh(q,new T.ShaderMaterial({...o,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:`uniform vec3 axis;varying vec2 q;varying float s,n;void main(){q=vec2(position.x,position.y);vec3 b=vec3(instanceMatrix[3]);float w=instanceMatrix[0][0];s=instanceMatrix[1][1];vec3 c=b+axis*position.y*${LONG}.;vec3 e=normalize(cross(axis,cameraPosition-c));c+=e*position.x*w*(1.-.25*position.y);vec4 p=viewMatrix*vec4(c,1.);n=smoothstep(3.,6.,-p.z);gl_Position=projectionMatrix*p;}`.replace("8.5.","8.5"),
  fragmentShader:"uniform float k,time;uniform vec3 hue;varying vec2 q;varying float s,n;void main(){float x=abs(q.x),a=1.-x;a=a*a*(3.-2.*a);a*=.75+.25*sin(q.x*7.+s*40.+time*.25);a*=smoothstep(0.,.06,q.y)*pow(1.-q.y,1.35)*(.75+.25*sin(time*.5+s*50.));gl_FragColor=vec4(hue*a*k*n,1.);}"}),RAYS);
 const g=new T.PlaneGeometry(2,2);g.rotateX(-PI/2);L=new T.InstancedMesh(g,new T.ShaderMaterial({...o,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,vertexShader:"varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}",fragmentShader:"uniform float k;uniform vec3 hue;varying vec2 q;void main(){float d=1.-length(q);if(d<0.)discard;gl_FragColor=vec4(hue*d*d*(3.-2.*d)*k*7.,1.);}"}),RAYS);
 for(const m of[R,L]){m.frustumCulled=false;m.renderOrder=m===R?5:2;m.userData.fixed=true;m.visible=false}}
const N=new T.Vector3(),UP=new T.Vector3(0,1,0),Q=new T.Quaternion(),Q2=new T.Quaternion(),V=new T.Vector3(),S=new T.Vector3();
function aim(){const p=P.m.position,o=lobby.lands&&OFF[lobby.place]||[0,0],i0=floor((p.x+o[0])/CELL),j0=floor((p.z+o[1])/CELL),l=[];for(let i=-3;i<=3;i++)for(let j=-3;j<=2;j++){const a=i0+i,b=j0+j;if(dice(a,b,1)>.42)continue;const x=(a+.15+.7*dice(a,b,2))*CELL-o[0],z=(b+.15+.7*dice(a,b,3))*CELL-o[1];if(lobby.wild&&max(Math.abs(x),Math.abs(z))>EDGE-3||lobby.place==="home"&&Math.abs(x)<9&&z<3||blocked(x,z,.3))continue;l.push([x,z,.7+.8*dice(a,b,4),dice(a,b,5),hypot(x-p.x,z-p.z)])}
 l.sort((a,b)=>a[4]-b[4]);n_=min(RAYS,l.length);for(let i=0;i<n_;i++){const[x,z,w,s]=l[i],h=hereY(x,z)+BROOK.depth(x,z),e=.3;R.setMatrixAt(i,M.makeScale(w,s*.9+.1,1).setPosition(x,h,z));N.set(hereY(x-e,z)-hereY(x+e,z),2*e,hereY(x,z-e)-hereY(x,z+e)).normalize();if(BROOK.depth(x,z)>0)N.copy(UP);L.setMatrixAt(i,M.compose(V.set(x,h+.05,z),Q.setFromUnitVectors(UP,N),S.set(w*1.25,1,w*1.45)))}
 R.count=L.count=n_;R.instanceMatrix.needsUpdate=L.instanceMatrix.needsUpdate=true}
function beams(k,night){if(!R)rays();const p=P.m.position;if(R.parent!==world){world.add(R,L);cx=1e9}if(hypot(p.x-cx,p.z-cz)>2.5){cx=p.x;cz=p.z;aim()}U.axis.value.copy(moon.position).sub(moon.target.position).normalize();U.k.value=k;U.hue.value.setHex(night?0xa9c4ff:0xffc27a);R.visible=L.visible=n_>0}
// ---------- every frame ----------
function tick(dt){time.value=(performance.now()/1000)%3600;const out=outside()&&P&&P.m&&!YULE.snows(),s=out?WEATHER.sky():null,w=out?WEATHER.parts():null,z=out&&lobby.wild&&lobby.wild.zone,clear=out?1-max(s.rain,s.storm,s.fog*.8):0;
 const f=out&&z!=="peak"?k01((WEATHER.dark()-.35)*1.7)*(1-.8*s.rain):0;if(f>.02)drift(dt,f);else if(F)F.visible=false;
 const b=out&&(lobby.wild||lobby.place==="home")&&z!=="deep"?(w[0]*.2+max(w[1],w[3])*.13)*clear:0;if(b>.01)beams(b,w[0]>.5);else if(R)R.visible=L.visible=false}
return{tick,outside,_:{flies:()=>flies,F:()=>F,R:()=>R}}})();
