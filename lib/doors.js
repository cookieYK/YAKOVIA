// Ways in and out: bars that grind up out of the floor, the stone doors before a boss, the gates of the dungeons in the open, climbing the ladder, and the portals
"use strict";
window.DOORS=(()=>{const{sin,cos,abs,PI,max,min,hypot,floor,random,pow}=Math,T=THREE,k01=t=>max(0,min(1,t)),mx=(a,b,k)=>a+(b-a)*k,sm=t=>{t=k01(t);return t*t*(3-2*t)};
let stone=null,glow=null;const solid=l=>{stone=stone||new T.MeshLambertMaterial({vertexColors:true});const m=new T.Mesh(FLECK.boxes(l),stone);m.castShadow=m.receiveShadow=true;return m},bright=l=>{glow=glow||new T.MeshBasicMaterial({vertexColors:true});return new T.Mesh(FLECK.boxes(l),glow)};
// dust shaken out along a line. x, z: its middle; ax, az: which way it runs; w: half its length
const GREY=new T.Color(),HAZE=new T.Color(0xb9b2c8);
function dust(x,y,z,ax,az,w,n,size,up=.35,out=.5){const c=GREY.setHex(playing&&theme.stone?theme.stone[1]:0x6d6780).lerp(HAZE,.34).getHex();for(let i=0;i<n;i++){const s=(random()*2-1)*w,o=(random()-.5)*2*out;FLECK.puff(c,x+ax*s,y+size*.3,z+az*s,size*(.6+random()*.7),-az*o+ax*(random()-.5)*.3,up*(.5+random()),ax*o+az*(random()-.5)*.3,.5+random()*.4)}}
const grit=(x,y,z,ax,az,w,n)=>{const l=playing&&theme.stone||[0x6d6780];for(let i=0;i<n;i++){const s=(random()*2-1)*w;FLECK.bit(l[random()*l.length|0],x+ax*s,y,z+az*s,.04+random()*.06,(random()-.5)*1.2,.3+random(),(random()-.5)*1.2,.5+random()*.3,11,playing?0:hereY(x,z))}};
// ---------- the bars in a doorway ----------
// up with a jerk for every notch, shaking as they come, and a thud when they are home
function bars(g,dt,on,wide=1.35){const u=g.userData,was=u.k||0,k=u.k=max(0,min(1,was+(on?dt*4.2:-dt*1.9)));g.visible=k>0;if(u.x0===undefined){u.x0=g.position.x;u.z0=g.position.z}
 const e=on?1-pow(1-k,2):k*k*(3-2*k),n=5,st=min(1,(floor(e*n)+sm((e*n%1)*1.7))/n),going=k>0&&k<1;g.position.y=(u.y0||0)-(1-mx(e,st,.6))*1.15;const ax=abs(cos(g.rotation.y)),az=abs(sin(g.rotation.y));
 const j=going&&!calm?.02:0;g.position.x=u.x0+(random()-.5)*j;g.position.z=u.z0+(random()-.5)*j;if(!going&&k===was)return;const x=u.x0,z=u.z0;
 if(going){u.d=(u.d||0)-dt;if(u.d<0){u.d=.07;dust(x,(u.y0||0),z,ax,az,wide,2,.17)}}
 if(k===1&&was<1){dust(x,0,z,ax,az,wide,9,.24,.5,1.3);grit(x,.1,z,ax,az,wide,7);if(!calm&&hypot(P.m.position.x-x,P.m.position.z-z)<9)shake=max(shake,.07)}if(k===0&&was>0){dust(x,0,z,ax,az,wide,6,.22,.4,1.1)}}
// ---------- the doors before a boss ----------
// two leaves of dark stone with a red light burning behind them. They grind open once the room is won and you come near
function leaves(r,g,h,out){const W=1.42,D=.2,H=h-.06,w=r.bossWay,mk=e=>{const o=new T.Group();o.position.set(e*W,0,out*.24);const A=0x4a2632,B=0x351a26,C=0x6a3646,I=0x8b7a5a,l=[[W-.03,H,D,-e*(W-.03)/2,H/2,0,B]];
  // a raised panel, two iron bands with studs, and a broad edge where the leaves meet
  const pw=W-.42,ph=H*.36;for(const y of H>1.3?[H*.28,H*.74]:[H*.5]){l.push([pw,H>1.3?ph:H*.5,D+.07,-e*(W*.48),y,0,A]);l.push([pw-.22,(H>1.3?ph:H*.5)-.2,D+.12,-e*(W*.48),y,0,C])}
  for(const y of H>1.3?[.1,H*.51,H-.1]:[.09,H-.09]){l.push([W-.02,.13,D+.13,-e*W/2,y,0,I]);for(let i=0;i<3;i++)l.push([.09,.09,D+.2,-e*(.2+i*.46),y,0,0xc9b68a])}l.push([.12,H,D+.09,-e*(W-.08),H/2,0,A]);
  o.add(solid(l));for(const s of[-1,1])o.add(bright([[.07,.34,.03,-e*(W-.08),H*.51,s*(D/2+.07),0xff3b55]]));g.add(o);return{o,e}};
 w.leaves=[mk(-1),mk(1)];w.seam=new T.Mesh(new T.PlaneGeometry(1,1).translate(0,.5,0),new T.ShaderMaterial({uniforms:{k:{value:.9}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,vertexShader:"varying vec2 q;void main(){q=vec2(position.x*2.,position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform float k;varying vec2 q;void main(){float a=1.-abs(q.x);gl_FragColor=vec4(vec3(1.,.2,.26)*k*smoothstep(0.,.5,a)*(1.-smoothstep(.35,1.,q.y))+vec3(.5,.25,.15)*k*k*smoothstep(.5,1.,a)*(1.-q.y),1.);}"}));w.seam.userData.glow=1;w.seam.position.set(0,.02,out*.36);w.seam.scale.set(.1,H,1);g.add(w.seam);w.out=out;w.h=H;w.k=0;w.on=false}
function boss(dt){const w=cur.bossWay;if(!w||!w.leaves)return;const p=P.m.position,d=hypot(p.x-w.x,p.z-w.z);if(!w.on&&cur.done&&!cur.live0&&d<4.9&&!J.intro){w.on=true;SFX.play("gate_up",{vol:.9,rate:.62,gap:0});SFX.play("rumble",{vol:.9,rate:1.2,gap:0})}
 if(!w.on||w.k>=1)return;const was=w.k;w.k=min(1,w.k+dt/1.05);const k=w.k,a=(k<.16?k/.16*.05:.05+.95*sm((k-.16)/.84))*1.62,j=!calm&&k<.95?.012:0;
 for(const q of w.leaves){q.o.rotation.y=-q.e*w.out*a*-1;q.o.position.x=q.e*1.42+(random()-.5)*j}
 w.seam.scale.x=.1+2.6*sin(min(a,PI/2));w.seam.material.uniforms.k.value=.95*(1-sm((k-.2)/.7));w.seam.visible=k<1;const dx=abs(DIRS[w.d][0]),dz=abs(DIRS[w.d][1]);w.t=(w.t||0)-dt;if(w.t<0&&k<.9){w.t=.06;dust(w.x,0,w.z,dz,dx,1.4,2,.2,.4,.9);if(k<.4)grit(w.x,w.h,w.z,dz,dx,1.3,2)}
 if(!calm)shake=max(shake,.035*(1-k));if(k>=1&&was<1){SFX.play("boom",{x:w.x,z:w.z,vol:.55,rate:1.3,gap:0});dust(w.x,0,w.z,dz,dx,1.7,12,.28,.4,1.6);if(!calm)shake=max(shake,.12)}}
// ---------- the gates of the dungeons outside ----------
// Each hangs part of the way across its doorway and is drawn back while the count runs down
const yards={};
const YARD={
 ruins:{z:-.44,rest:.95,up:2.3,w:1.5,make(l,b){for(let i=0;i<7;i++){const x=(i/6-.5)*2.7;l.push([.11,2.5,.11,x,1.3,0,0x7f8aa6],[.07,.2,.07,x,.02,0,0xb8c2d8])}for(const y of[.42,1.15,1.9])l.push([2.9,.1,.15,0,y,0,0x59627c])}},
 keep:{z:-1.2,rest:1.05,up:3.1,w:2.1,make(l,b){for(let i=0;i<8;i++){const x=(i/7-.5)*3.9;l.push([.14,3.6,.14,x,2.05,0,0x5c566c],[.2,.24,.08,x,.26,.05,0xc9a85a],[.09,.24,.09,x,.12,0,0x8a8498])}for(const y of[.7,1.6,2.5])l.push([4.1,.14,.2,0,y,0,0x43305e]);l.push([.86,.9,.16,0,1.62,.1,0x77728c],[.6,.12,.05,0,2,.2,0x4e4960]);for(const s of[-1,1])b.push([.18,.12,.04,s*.2,1.68,.2,0xd58bff])}},
 peak:{z:-1.62,rest:-1.35,up:-3.5,w:2,make(l,b){const S=[0x66728e,0x56627e,0x7886a4];for(let i=0;i<5;i++)for(let j=0;j<3;j++)l.push([1.32,.62,.3+((i+j)%2)*.05,(j-1)*1.33,.33+i*.65,0,S[(i*2+j)%3]]);l.push([4.05,.2,.44,0,3.36,0,0xf4f8ff]);b.push([.12,1.3,.05,-.5,2.3,.2,0x9fe4ff],[.12,1.3,.05,.5,2.3,.2,0xff7a4a],[1.12,.1,.05,0,2.95,.2,0xe8f4ff])}},
 deep:{z:-.7,rest:-.1,up:-2.1,w:2,make(l,b){for(let i=0;i<7;i++){const x=(i/6-.5)*3.5,h=[1.5,1.05,1.7,.9,1.6,1.15,1.4][i];l.push([.34,h*.5,.34,x,h*.25,0,0xd8c8ae,.3],[.24,h*.34,.24,x,h*.62,0,0xe8dcc8,.3],[.12,h*.26,.12,x,h*.88,0,0xf6eedd,.3])}l.push([4,.24,.5,0,.02,0,0x4a3434])}},
 mire:{z:-.35,rest:0,up:1.75,w:4,make(l,b){for(let i=0;i<15;i++){const x=(i/14-.5)*8.6,h=1.1+((i*7)%5)*.2,s=((i*3)%3)*.05;l.push([.12,h,.1,x,3.05-h/2,s,[0x4f7d3c,0x6fa350,0x3f6a34][i%3],i],[.2,.14,.16,x,3.05-h*.55,s,0x7fbf52,i]);if(i%3===0)b.push([.13,.15,.13,x,3-h,s,0xc8ff7a,.6])}}}};
function yard(k,to,x=0,y=0,z=0){const Y=YARD[k];if(!Y)return;const g=new T.Group(),l=[],b=[];Y.make(l,b);g.add(solid(l));if(b.length)g.add(bright(b));g.position.set(x,y+Y.rest,z+Y.z);g.userData.glow=1;for(const o of g.children){o.userData.glow=1;o.frustumCulled=false}to.add(g);yards[k]={g,x,y,Y,k:0,t:0}}
function outside(dt){for(const k in yards){const q=yards[k],on=!!queue&&dest===k&&(queue.phase==="count"||queue.phase==="down"),was=q.k;if(!on&&was===0)continue;q.k=max(0,min(1,was+(on?dt/2.3:-dt/1.4)));const e=q.k,n=6,st=(floor(e*n)+sm((e*n%1)*1.5))/n,go=q.k!==was,s=stopOf(k),y=lobby.wild?hereY(s.x,s.z):0;q.g.position.y=q.y+mx(q.Y.rest,q.Y.up,e>=1?1:st);q.g.position.x=q.x+(go&&!calm?(random()-.5)*.03:0);
  if(on&&was===0){SFX.play("gate_up",{vol:1.1,rate:.5,gap:0});SFX.play("rumble",{vol:1,rate:1.1,gap:0})}if(!go)continue;
  if(!calm&&on)shake=max(shake,.03);if((q.t-=dt)<0){q.t=.07;dust(s.x,y,s.z+q.Y.z+.1,1,0,q.Y.w,2,.26,.5,1.1)}if(on&&e>=1){SFX.play("boom",{vol:.6,rate:1.2,gap:0});dust(s.x,y,s.z+q.Y.z+.2,1,0,q.Y.w,16,.34,.5,2);if(!calm)shake=max(shake,.14)}}}
// ---------- up the ladder and out ----------
const STEP=.4,TOP=2.75,UP=1.75;
function climbUp(then){const L=ladderAt(cur);if(!L||climb){then();return}ground_();P.roll=0;P.swing=0;P.hit=null;P.m.visible=true;const p=P.m.position;climb={t:0,up:true,then,x:L*3.95,from:[p.x,p.z],hand:-1,ray:cur.beam,k0:cur.beam?cur.beam.material.opacity:0};DEEDS.calm&&0}
function rise(dt){const c=climb,p=P.m.position,u=P.m.userData,L=u.legs;c.t+=dt;for(const a of allies)animate(a.m,dt,false,false,"walk");
 const on=k01(c.t/.28),t=max(0,c.t-.28),k=k01(t/UP),y=TOP*(k<.12?k*k/.24:k-.06)/.94;animate(P.m,dt,on<1,false,"walk");p.x=mx(c.from[0],c.x,sm(on));p.z=mx(c.from[1],-4.8,sm(on));p.y=y;P.m.rotation.y+=turnBy(PI-P.m.rotation.y)*min(1,dt*14);u.shade.position.y=.012-y;
 if(on>=1){const r=u.rig,s=y/STEP;r.rotation.set(.04,0,.07*sin(s*PI));r.position.set(.03*sin(s*PI),0,0);r.scale.set(1,1,1);u.head.rotation.set(-.42,0,0);for(const i of[0,1]){const f=((s+i)/2+.35)%1,up=k01((f-.68)/.32),h=f<.68?1.02-.8*(f/.68)*.68*.92:mx(1.02-.8*.68*.92,1.02,sm(up));DEEDS.reach(u,i,(i?1:-1)*.21,h,.36-.12*sin(up*PI));const g=((s+i+1)/2+.35)%1,q=g<.68?1-g/.68:sm((g-.68)/.32);L[i].rotation.set(-.12-.85*q,0,0)}u.wound=1;
  const n=floor(s);if(n!==c.hand){c.hand=n;SFX.play("step_wood",{vol:.7,rate:1+n*.03,gap:0});FLECK.puff(0xffe6b0,p.x+(random()-.5)*.5,y+.2,-5,.09,0,-.4,.2,.6)}}
 if(c.ray)c.ray.material.opacity=c.k0+.24*sm(k*1.3);if(!calm)J.flash=max(J.flash,.9*sm((k-.3)/.7));$("fade").style.opacity=sm((k-.62)/.36);if(k>=1){climb=null;if(c.ray)c.ray.material.opacity=c.k0;const then=c.then;then()}}
// ---------- portals ----------
// a pool of light turning in on itself. pull: something is going through
const time={value:0},pull={value:0};let swirl=null;const hues={};
function portal(x,y,z,hue,spin){if(!swirl)swirl=new T.CircleGeometry(1,40);const m=hues[hue]=hues[hue]||new T.ShaderMaterial({uniforms:{time,pull,hue:{value:new T.Color(hue)}},side:T.DoubleSide,transparent:true,toneMapped:false,
  vertexShader:"varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:`uniform float time,pull;uniform vec3 hue;varying vec2 q;
   float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   void main(){float r=length(q),a=atan(q.y,q.x),s=time*(.9+pull*3.);r+=.03*sin(r*26.-time*14.)*pull;
    float w=a+2.6/(r+.32)+s;vec2 d=vec2(cos(w),sin(w))*r;float f=n(d*4.+3.)*.6+n(d*9.-s*.3)*.4,arm=.5+.5*sin(w*3.+f*3.);
    // four flat tones, so that it sits with the painted stone round it
    float v=arm*.62+f*.5-.34*smoothstep(.35,1.,r)+.35*(1.-smoothstep(0.,.42,r))+pull*.25;
    vec3 c=hue*.13+vec3(.02,.01,.06);c=mix(c,hue*.42,smoothstep(.3,.34,v));c=mix(c,hue*.95,smoothstep(.52,.56,v));c=mix(c,mix(hue,vec3(1.),.62),smoothstep(.74,.78,v));
    c=mix(c,vec3(1.),1.-smoothstep(.07+.5*pull,.13+.7*pull,r));c+=hue*smoothstep(.86,1.,r)*.7;
    float k=h(floor(vec2(w*3.,r*9.-time*0.)));c+=step(.93,k)*step(abs(r-fract(k*17.-time*.35)),.05)*mix(hue,vec3(1.),.6);
    gl_FragColor=vec4(c,1.);
    #include <encodings_fragment>
   }`});
 for(const dz of[.05,-.2]){const o=new T.Mesh(swirl,m);o.position.set(x,y,z+dz);o.userData.glow=1;world.add(o)}}
// stepping into one: up off the ground, turning, and gone; and out of the other side
let through=null;
function enter(){if(!lobby)return null;const H=lobby.place==="home"?HOMEGATE:TOWNS[lobby.place]&&TOWNS[lobby.place].portal,p=P.m.position;if(!H||hypot(p.x-H.x,p.z-H.z)>2.3)return null;stand();ground_();P.roll=0;P.air=false;return through={t:0,x:H.x,z:H.z,r:H.r||0,from:[p.x,p.z],ry:P.m.rotation.y}}
const IN=.62;
function draw(dt){const g=through;if(!g)return;g.t+=dt;const m=P.m,p=m.position,u=m.userData;
 if(!g.out){const k=k01(g.t/IN),e=k*k*(1.6-.6*k);p.x=mx(g.from[0],g.x+.12*sin(g.r),e);p.z=mx(g.from[1],g.z+.12*cos(g.r),e);p.y=1.02*sm(k*1.2);m.rotation.y=g.ry+turnBy(PI+g.r-g.ry)*sm(k*2.4);m.rotation.z=.5*e;m.scale.setScalar(max(.05,1-.95*pow(k,2.6)));u.shade.position.y=.012-p.y;pull.value=sm(k*1.3);
  if((g.d=(g.d||0)-dt)<0&&!calm){g.d=.03;const a=random()*6.283,r=.9+random()*.5,h=2.2;FLECK.bit(random()<.5?0xffffff:g.hue||0xb8fff0,g.x+cos(a)*r,1.35+sin(a)*r+hereY(g.x,g.z),g.z+.3,.05+random()*.04,-cos(a)*r*h,-sin(a)*r*h,-.3,.38,0)}return}
 const k=k01(g.t/.6),e=1-pow(1-k,3);p.x=mx(g.x,g.to[0],e);p.z=mx(g.z+.15,g.to[1],e);p.y=1*(1-k)*(1-k)+.35*sin(k*PI);m.rotation.z=0;m.scale.setScalar(mx(.1,1,sm(k*1.5)));u.shade.position.y=.012-p.y;pull.value=1-sm(k*1.2);if(k>=1){p.y=0;m.scale.setScalar(1);u.shade.position.y=.012;FLECK.dust(m,6,.16,1.2);SFX.play("step_stone",{vol:.8,gap:0});through=null}}
function arrive(at){const was=through;through=null;pull.value=0;if(!was||!P||!P.m)return;P.m.scale.setScalar(1);P.m.rotation.z=0;if(lobby.place!=="home")return;through={t:0,out:true,x:HOMEGATE.x,z:HOMEGATE.z,to:[at[0],at[1]]};draw(0)}
const moving=()=>!!through;
// ---------- every frame ----------
let n=0;
function tick(dt){time.value=(performance.now()/1000)%3600;if(lobby&&!playing)outside(dt)}
return{bars,leaves,boss,yard,climbUp,rise,portal,enter,draw,arrive,moving,tick,yards,_:{pull}}})();
