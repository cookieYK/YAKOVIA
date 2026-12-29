// Loot worth looking at: what an enemy or a crate leaves jumps out of it and bounces, and everything better than ordinary lies on a mark of light
// in the colour of how rare it is. The rarer, the more points it has and the further it reaches
"use strict";
window.SPOILS=(()=>{const T=THREE,{sin,cos,PI,max,min,random}=Math,time={value:0};
const END="\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n";
// 0 ordinary, then the names in SOUL.TIER. Gear is never ordinary
const tier=k=>{if(typeof k!=="string")return 0;const r=SHINE.rank(k);return max(r,isGear(k)?1:RARE.has(k)?(k==="core"?2:1):0)};
const deep=h=>new T.Color(h).convertSRGBToLinear();
let flat=null;const mats=[];
// points: how many rays, reach: how big, and a second, slower set from Epic up
function mark(lv){if(mats[lv])return mats[lv];const n=[0,4,4,6,8,10,12][lv],two=lv>2;return mats[lv]=new T.ShaderMaterial({uniforms:{time,hue:{value:deep(SOUL.HUE[lv])}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 vertexShader:"varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:`uniform float time;uniform vec3 hue;varying vec2 q;float ray(float a,float n,float r,float w){float s=abs(fract(a*n/6.28318+.5)-.5)/n*6.28318*r;return 1.-smoothstep(w*.4,w,s);}
 void main(){float r=length(q),a=atan(q.y,q.x),beat=.5+.5*sin(time*2.2);if(r>1.)discard;float pool=pow(1.-r,2.)*.45;
  float k=ray(a+time*.45,${n}.,r,.075*(1.05-r))*(1.-smoothstep(${two?".62,.98":".45,.8"},r+.06*beat));${two?`k+=ray(a-time*.3,${n}.,r,.045*(1.05-r))*(1.-smoothstep(.4,.72,r))*.8;`:""}
  float ring=1.-smoothstep(.012,.04,abs(r-${lv>1?".5":".42"}));${lv>3?"float w=fract(time*.55);ring+=(1.-smoothstep(.01,.05,abs(r-w)))*(1.-w)*.9;":""}
  gl_FragColor=vec4(mix(hue,vec3(1.),.08*min(k,1.))*(pool+k*.5*smoothstep(.12,.3,r)+ring*.4),1.);${END}}`})}
function dress(d){const lv=tier(d.kind);if(!lv)return;flat=flat||new T.PlaneGeometry(2,2);const m=new T.Mesh(flat,mark(lv));m.scale.setScalar(.5+.09*lv);m.renderOrder=2;const ring=d.m.children[1];ring.material.opacity=.12;ring.material.color.set(SOUL.HUE[lv]);ring.add(m);
 // it has a beam of its own already
 if(d.shine){const b=d.m.children[2];if(b!==d.shine.g){d.m.remove(b);b.geometry.dispose();b.material.dispose()}for(const o of[d.shine.wide,d.shine.core,d.shine.pool,...d.shine.rings])o.material.color.copy(deep(SOUL.HUE[lv])).lerp(new T.Color(SOUL.HUE[lv]),.35);d.shine.pool.full=.08;d.shine.wide.full=.18}}
// everything that came to lie there since the list was n0 long jumps out of (x,z) instead
function toss(n0,x,z,h=.5){const l=drops.slice(n0).filter(d=>!d.fly&&!d.pop);l.forEach((d,i)=>{const p=d.m.position;let X=p.x,Z=p.z;
  // your own things land a step apart, what everybody sees stays where everybody sees it
  if(!d.id){const a=random()*6.283,r=l.length>1||isGear(d.kind)?.45+random()*.35:.2+random()*.4;[X,Z]=cur&&cur.cells&&!lobby?tuck(x+sin(a)*r,z+cos(a)*r,.25):[X,Z]}
  d.t=0;d.pop={t:-i*.07,x,z,h,X,Z,high:calm?.4:.95};p.set(x,h,z);d.m.children[1].visible=false;for(const c of d.m.children.slice(2))c.visible=false;if(d.pop.t<0)d.m.visible=false})}
// it touches the ground
function landed(d){for(const c of d.m.children.slice(1))c.visible=true;if(d.shine)d.shine.t=0;const lv=tier(d.kind),p=d.m.position;if(lv&&!calm){const c=C.set(SOUL.HUE[lv]).getHex();for(let i=0;i<4+lv*2;i++){const a=i/(4+lv*2)*PI*2,v=1+random()*1.1;FLECK.bit(i%3?c:0xffffff,p.x+sin(a)*.12,p.y-.25,p.z+cos(a)*.12,.035+random()*.03,sin(a)*v,1.2+random()*1.4,cos(a)*v,.4+random()*.15,9,p.y-.33)}}}
const C=new T.Color();
// ---------- the flash when a lid flies open ----------
// one picture for all of them, kept for good: making it anew each time held the game up at the very moment the lid opened
let flashes=[],card_=null,blaze=null;
function card(){blaze=blaze||new T.ShaderMaterial({uniforms:{k:{value:0},hue:{value:new T.Color()}},transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
 vertexShader:"varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:`uniform float k;uniform vec3 hue;varying vec2 q;void main(){float r=length(q),a=atan(q.y,q.x);if(r>1.)discard;float s=abs(fract(a*12./6.28318+k*.25)-.5)*2.,l=.55+.45*sin(floor(a*12./6.28318+k*.25)*2.4),ray=(1.-smoothstep(.0,.5,s))*(1.-smoothstep(l*k*1.2,l*k*1.2+.12,r))*smoothstep(k*.55-.25,k*.55,r);float core=exp(-r*(5.+k*9.));gl_FragColor=vec4(mix(hue,vec3(1.),.35)*(ray*.55+core*1.3)*(1.-k)*(1.-k*.4),1.);}`});return new T.Mesh(card_=card_||new T.PlaneGeometry(2,2),blaze)}
function flash(x,y,z,hue,size){if(calm)return;const m=card();blaze.uniforms.k.value=0;blaze.uniforms.hue.value.setHex(hue);for(const f of flashes)f.t=9;
 m.position.set(x,y,z);m.scale.setScalar(size);m.renderOrder=21;m.userData.fixed=true;world.add(m);flashes.push({m,t:0})}
function tick(dt){time.value=performance.now()/1000%3600;if(!flashes.length)return;for(const f of flashes){f.t+=dt;if(f.t<9)f.m.material.uniforms.k.value=min(1,f.t/.5);f.m.quaternion.copy(cam.quaternion);if(f.t>=.5||f.m.parent!==world){world.remove(f.m);f.over=true}}flashes=flashes.filter(f=>!f.over)}
// coins that spill over the edge when it opens. They are only for show
function spill(x,y,z,n,hue){if(calm)n=0;for(let i=0;i<n;i++){const a=random()*6.283,v=.7+random()*1.7;const up=3.6+random()*2.6,X=x+sin(a)*.2,Z=z+cos(a)*.15,vx=sin(a)*v,vz=cos(a)*v+.4,air=(up+Math.sqrt(up*up+24*max(0,y-.4)))/12;FLECK.bit(i%4?[0xffd45e,0xffc13a,0xfff0b0][i%3]:hue,X,y,Z,.07+random()*.05,vx,up,vz,1+random()*.45,12,HOARD.riseAt(X+vx*air,Z+vz*air))}}
return{tier,dress,toss,landed,flash,card,spill,tick}})();
