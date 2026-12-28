// What you leave behind outdoors: footprints that fade in snow, sand and mud, and puddles that fill while it rains, show the sky and splash when you run through.
// All prints are one draw and so are all puddles
"use strict";
window.TRACKS=(()=>{const{sin,cos,PI,max,min,abs,hypot,floor,random}=Math,T=THREE,M=new T.Matrix4(),Q=new T.Quaternion(),Q2=new T.Quaternion(),V=new T.Vector3(),S=new T.Vector3(),N=new T.Vector3(),UP=new T.Vector3(0,1,0),k01=t=>max(0,min(1,t));
const END="\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n#include <fog_fragment>\n",time={value:0};
const off=()=>lobby&&lobby.lands&&OFF[lobby.place]||[0,0];
// how the ground leans there, so that what lies on it does not sink into a slope
function lie(x,z,y,s,sz,turn){const e=.18,h=hereY(x,z);N.set(hereY(x-e,z)-hereY(x+e,z),2*e,hereY(x,z-e)-hereY(x,z+e)).normalize();return M.compose(V.set(x,h+y,z),Q.setFromUnitVectors(UP,N).multiply(Q2.setFromAxisAngle(UP,turn)),S.set(s,1,sz))}
// ---------- footprints ----------
const MANY=140,LAST={snow:16,sand:18,dirt:9,mud:12,gravel:6,wet:5};let F=null,fi=0,seen=0,where=null;
function prints(){const g=new T.PlaneGeometry(1,1);g.rotateX(-PI/2);g.setAttribute("ink",new T.InstancedBufferAttribute(new Float32Array(MANY*4),4).setUsage(T.DynamicDrawUsage));g.setAttribute("born",new T.InstancedBufferAttribute(new Float32Array(MANY*2).fill(-99),2).setUsage(T.DynamicDrawUsage));
 F=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{}]),fog:true,side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:`attribute vec4 ink;attribute vec2 born;uniform float time;varying vec2 q;varying vec4 c;varying float fogDepth;void main(){q=uv*2.-1.;float a=(time-born.x)/born.y;c=ink;c.a*=1.-smoothstep(.45,1.,a);vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);fogDepth=-p.z;gl_Position=a>=1.||a<0.?vec4(2.,2.,2.,1.):projectionMatrix*p;}`,
  // a sole and a heel with square corners, darker inside, and a lighter lip on the side the light does not reach
  fragmentShader:`varying vec2 q;varying vec4 c;\n#include <fog_pars_fragment>\nfloat box(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
  void main(){float d=min(box(q-vec2(0.,.27),vec2(.5,.42),.3),box(q+vec2(0.,.56),vec2(.4,.24),.2)),in_=1.-smoothstep(-.06,.03,d),lip=(1.-smoothstep(.03,.2,d))*(1.-in_)*smoothstep(-.2,.7,-q.y+q.x*.4);if(in_+lip<.02)discard;gl_FragColor=vec4(mix(c.rgb*1.9+.1,c.rgb,in_),c.a*(in_*(.75+.25*smoothstep(-.25,-.02,d))+lip*.45));${END}}`}),MANY);
 F.material.uniforms.time=time;F.frustumCulled=false;F.renderOrder=1;F.userData.fixed=true;F.count=0}
const INK={sand:[.36,.24,.19,.5],snow:[.34,.42,.62,.62],dirt:[.1,.075,.06,.42],mud:[.05,.06,.045,.6],gravel:[.08,.075,.1,.34],wet:[.04,.05,.1,.3]};
function print(a,x,z,k){const u=a.userData,ink=INK[k];if(!ink)return;if(!F)prints();if(F.parent!==world)world.add(F);const side=(u.foot=!u.foot)?1:-1,r=u.go??a.rotation.y,w=(u.critter?.55:1)*a.scale.x,i=fi++%MANY;
 F.setMatrixAt(i,lie(x+cos(r)*side*.105*w,z-sin(r)*side*.105*w,.016,.25*w,-.37*w,r));const g=F.geometry,c=g.attributes.ink,b=g.attributes.born;c.setXYZW(i,...ink);if(k==="wet")c.setW(i,ink[3]*k01(u.damp/6));b.setXY(i,time.value,LAST[k]);F.count=max(F.count,i+1);F.instanceMatrix.needsUpdate=c.needsUpdate=b.needsUpdate=true}
// someone puts a foot down on this kind of ground
function step(a,x,z,k){if(calm&&a!==P.m)return;const u=a.userData;if(k==="water"){u.damp=9;return}const white=YULE.snows()&&(k==="grass"||k==="dirt"),q=white?"snow":k;if(INK[q])print(a,x,z,q);else if(u.damp>0&&(k==="stone"||k==="wood"))print(a,x,z,"wet");if(u.damp>0)u.damp--}
// ---------- puddles ----------
const POOLS=46,CELL=3.1,HITS=4;let W=0,G=null,pools=[],px=1e9,pz=1e9,hi=0,U=null,last=-1;
const dice=(a,b,c)=>{const v=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-floor(v)};
function basins(){const g=new T.PlaneGeometry(2,2);g.rotateX(-PI/2);g.setAttribute("seed",new T.InstancedBufferAttribute(new Float32Array(POOLS),1).setUsage(T.DynamicDrawUsage));
 U=Object.assign(T.UniformsUtils.merge([T.UniformsLib.fog,{}]),{time,full:{value:0},rain:{value:0},sky:{value:new T.Color()},far:{value:new T.Color()},orb:{value:new T.Vector3()},orbC:{value:new T.Color()},hit:{value:Array.from({length:HITS},()=>new T.Vector4(0,0,-9,1))}});
 G=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:U,fog:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  vertexShader:`attribute float seed;varying vec2 q,w;varying float sd,fogDepth;varying vec3 eye;void main(){q=position.xz;sd=seed;vec4 h=modelMatrix*instanceMatrix*vec4(position,1.);w=h.xz;eye=h.xyz-cameraPosition;vec4 p=viewMatrix*h;fogDepth=-p.z;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`uniform float time,full,rain;uniform vec3 sky,far,orb,orbC;uniform vec4 hit[${HITS}];varying vec2 q,w;varying float sd;varying vec3 eye;\n#include <fog_pars_fragment>
   float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   void main(){float a=atan(q.y,q.x),r=length(q),edge=(.7+.13*sin(a*2.+sd*40.)+.09*sin(a*3.-sd*23.)+.05*sin(a*5.+sd*71.))*sqrt(full)*(.7+.3*fract(sd*17.));float d=edge-r;if(d<0.)discard;
    // rings: from the rain, and from whoever ran through
    vec2 n=vec2(0.);float ring=0.;vec2 c=w*3.2,i=floor(c);if(rain>.05)for(int k=0;k<2;k++){float o=h1(i+float(k)*7.),t=fract(time*1.5+o),g=floor(time*1.5+o);vec2 at=i+.5+(vec2(h1(i+g),h1(i-g+3.))-.5)*.5,v=c-at;float l=length(v),z=1.-smoothstep(.0,.07,abs(l-t*.48));z*=(1.-t)*step(h1(i+g*1.7),rain*1.1);ring+=z*.5;n+=v*z*.8;}
    for(int k=0;k<${HITS};k++){float t=time-hit[k].z;if(t<1.4){vec2 v=w-hit[k].xy;float l=length(v),z=(1.-smoothstep(.0,.075,abs(l-t*1.15)))+.6*(1.-smoothstep(.0,.05,abs(l-t*.7)));z*=(1.-t/1.4)*hit[k].w;ring+=z*.7;n+=v/(l+.01)*z*.35;}}
    n+=.02*vec2(sin(w.x*7.+time*1.3),cos(w.y*6.-time*1.1));
    vec3 e=normalize(eye),R=reflect(e,normalize(vec3(n.x*.35,1.,n.y*.35)));float fr=.5+.45*pow(1.-clamp(-e.y,0.,1.),2.);vec3 s=mix(far,sky,smoothstep(.1,.8,R.y));float cl=sin(R.x*7./(R.y+.3)+time*.05+sd*9.)+sin(R.z*9./(R.y+.3)+1.3*sin(R.x*5.));s=mix(s*1.12,far*1.35+.08,smoothstep(.6,1.2,cl)*.6);
    vec3 k=mix(vec3(.035,.04,.075),s,fr);k+=orbC*pow(max(dot(R,orb),0.),70.)*.8;k+=vec3(.8,.88,1.)*min(ring,1.)*.38+vec3(.55,.65,.85)*smoothstep(.0,.03,d)*(1.-smoothstep(.03,.075,d))*.22;
    float al=smoothstep(0.,.05,d)*.82;k=mix(k*.55,k,smoothstep(.0,.09,d));gl_FragColor=vec4(k,al);${END}}`}),POOLS);G.frustumCulled=false;G.renderOrder=1;G.userData.fixed=true;G.count=0}
const wetGround={stone:1,dirt:1,grass:.62,gravel:.7,mud:.9};
// each spot of ground either holds a puddle or it does not, for everyone and every time
function find(x0,z0){pools.length=0;const[ox,oz]=off(),r=5,i0=floor((x0+ox)/CELL),j0=floor((z0+oz)/CELL),S_=solidsHere(),l=[];for(let i=-r;i<=r;i++)for(let j=-r-1;j<=r;j++){const a=i0+i,b=j0+j,x=(a+.2+.6*dice(a,b,2))*CELL-ox,z=(b+.2+.6*dice(a,b,3))*CELL-oz,k=wetGround[groundAt(x,z)];if(!k||dice(a,b,1)>.42*k)continue;
  const h=hereY(x,z),s=.5+.75*dice(a,b,4);if(abs(hereY(x+s,z)-h)+abs(hereY(x-s,z)-h)+abs(hereY(x,z+s)-h)+abs(hereY(x,z-s)-h)>.2)continue;if(S_.some(([p,q,m,n])=>x>p-.3&&x<q+.3&&z>m-.3&&z<n+.3))continue;l.push({x,z,s,seed:dice(a,b,5),turn:dice(a,b,6)*6,d:hypot(x-x0,z-z0)})}
 l.sort((p,q)=>p.d-q.d);pools=l.slice(0,POOLS);pools.forEach((p,i)=>{G.setMatrixAt(i,lie(p.x,p.z,.021,p.s,p.s*.78,p.turn));G.geometry.attributes.seed.setX(i,p.seed)});G.count=pools.length;G.instanceMatrix.needsUpdate=G.geometry.attributes.seed.needsUpdate=true}
// is there water underfoot?
const pool=(x,z)=>{if(W<.12||!G||!G.visible)return null;for(const p of pools)if(hypot(x-p.x,z-p.z)<p.s*.52*Math.sqrt(W))return p;return null};
function splash(a,x,z,go){const[ox,oz]=[0,0],h=U.hit.value[hi++%HITS];h.set(x+ox,z+oz,time.value,.35+.65*go);if(go<.5)return;const y=.03,n=calm?3:go>.9?8:5,r=a.userData.go??a.rotation.y;for(let i=0;i<n;i++){const s=r+PI*(.5+(i&1))+(random()-.5)*1.5,v=.8+random()*1.3*go;FLECK.bit(i%3?0xa9cdf5:0xe6f2ff,x+sin(s)*.08,y,z+cos(s)*.08,.035+random()*.035,sin(s)*v+sin(r)*.5,1.5+random()*1.3*go,cos(s)*v+cos(r)*.5,.34+random()*.12,13,0)}}
// rolling through grass throws up blades and leaves, through snow a white puff
const LEAF={hub:[0x6aa84f,0x8cc152,0xd9803a,0xb5522f],bone:[0x5b7f4a,0x7d9a55,0xb0683a],wild:[0x5fb35a,0x86cc5a,0xc9d65f,0xe0a04a]},SNOW=[0xf4f8ff,0xdfe9ff,0xcddcf6];let puff=0;
function rustle(dt){if(!(P&&P.roll>0)||playing||(puff-=dt)>0)return;puff=.045;const p=P.m.position,k=groundAt(p.x,p.z);if(k!=="grass"||p.y>.4)return;const l=YULE.snows()?SNOW:LEAF[lobby.place]||LEAF.wild,y=.06;for(let i=0;i<(calm?1:3);i++){const a=random()*6.283,v=.5+random()*1.1;FLECK.bit(l[floor(random()*l.length)],p.x+sin(a)*.25,y,p.z+cos(a)*.25,.04+random()*.045,sin(a)*v,1.3+random()*1.5,cos(a)*v,.55+random()*.4,4.5)}}
function tick(dt){time.value=performance.now()/1000%3600;rustle(dt);const out=lobby&&!lobby.room&&!playing&&!titled&&WEATHER.on(),sky=out?WEATHER.sky():null,wet=out&&WEATHER.falls()==="rain"&&!YULE.live?sky.rain:0;
 if(lobby!==where){where=lobby;px=1e9;if(F){F.count=0;fi=0}W=wet>.25?.85*k01(wet*1.5):W*.5}
 W=wet>.1?min(1,W+dt*wet/45):max(0,W-dt/80);if(!out||W<.03){if(G)G.visible=false;return}
 if(!G)basins();if(G.parent!==world)world.add(G);G.visible=true;const p=P.m.position;if(hypot(p.x-px,p.z-pz)>1.6){px=p.x;pz=p.z;find(px,pz)}
 U.full.value=W;U.rain.value=wet;U.sky.value.copy(dome.u.top.value).lerp(dome.u.hor.value,.25);U.far.value.copy(dome.u.hor.value).lerp(dome.u.glow.value,.35);U.orb.value.copy(dome.u.orb.value);U.orbC.value.copy(dome.u.orbC.value).multiplyScalar(dome.u.orbK.value)}
return{tick,step,pool,splash,wet:()=>W,soak:v=>W=v,_:{prints:()=>F,pools:()=>pools}}})();
