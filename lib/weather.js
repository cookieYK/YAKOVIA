// The time of day and the weather outdoors. A whole day takes 24 minutes. Both are worked out from the clock on the wall,
// so everyone who is out there at the same moment stands under the same sky and nothing has to be sent
"use strict";
window.WEATHER=(()=>{const{sin,cos,min,max,floor,PI,exp,random}=Math,k01=v=>max(0,min(1,v)),sm=k=>(k=k01(k))*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k;
let on=true;try{on=localStorage.getItem("dgsky")!=="0"}catch(e){}
let held=null; // tests and films can hold the sky still: {h, rain, fog, storm}
const now=()=>Date.now()/1000;
// sleeping at home moves your own clock on. With other people about, everybody keeps the same one
let slept=0,shared=false;try{slept=+localStorage.getItem("dgnap")||0}catch(e){}
const hour=()=>!on?20:held&&held.h!==undefined?held.h:(now()/60+(shared?0:slept))%24;
const skipTo=h=>{if(held){held.h=h;return}slept=(h-now()/60%24+24)%24;try{localStorage.setItem("dgnap",slept.toFixed(3))}catch(e){}};
// ---------- the weather: a new spell of it every four minutes ----------
const SPELL=240,EASE=40,KINDS={clear:[0,0,0],rain:[.62,.12,0],storm:[1,.22,1],fog:[0,1,0]};
const dice=n=>{const v=sin(n*127.1+311.7)*43758.5453;return v-floor(v)};
const spell=n=>{const r=dice(n);return r<.54?"clear":r<.76?"rain":r<.86?"storm":"fog"};
function sky(t=now()){if(!on)return{rain:0,fog:0,storm:0};if(held)return{rain:held.rain||0,fog:held.fog||0,storm:held.storm||0};const n=floor(t/SPELL),a=KINDS[spell(n-1)],b=KINDS[spell(n)],k=sm((t-n*SPELL)/EASE);return{rain:mix(a[0],b[0],k),fog:mix(a[1],b[1],k),storm:mix(a[2],b[2],k)}}
// what is on its way, for people who like to talk about it
const next=()=>{const n=floor(now()/SPELL),l=(n+1)*SPELL-now();if(!on)return{is:"clear",then:"clear",secs:l};return{is:held?held.storm?"storm":held.rain?"rain":held.fog?"fog":"clear":spell(n),then:held?"clear":spell(n+1),secs:l}};
// seconds until rain is falling hard enough for the fish to notice, and how long it goes on for. Nothing if none is on its way soon
const RAINY=k=>k==="rain"||k==="storm";
function rain(){if(!on)return null;const t=now(),n=floor(t/SPELL);if(isWet()){let e=n;while(RAINY(spell(e+1))&&e<n+20)e++;return{on:true,secs:held?SPELL:(RAINY(spell(n))?e+1:n)*SPELL+(RAINY(spell(n))?0:EASE*.5)-t}}for(let i=n;i<n+40;i++)if(RAINY(spell(i)))return{on:false,secs:max(1,i*SPELL+EASE*.5-t)};return null}
// and the same for the dark
const dark_=()=>{if(!on)return null;const h=hour();return isNight()?{on:true,secs:((5.2-h+24)%24)*60}:{on:false,secs:((20.5-h+24)%24)*60}};
// ---------- the time ----------
// how much of each part of the day it is
const PARTS=["night","dawn","day","gold","dusk"],HOURS=[[0,0],[4.6,0],[6,1],[7.6,2],[16.6,2],[18.6,3],[20,4],[21.4,0],[24,0]];
function parts(h=hour()){const w=[0,0,0,0,0];for(let i=1;i<HOURS.length;i++)if(h<=HOURS[i][0]){const[a,p]=HOURS[i-1],[b,q]=HOURS[i],k=sm((h-a)/(b-a));w[p]+=1-k;w[q]+=k;break}return w}
const dark=()=>on?k01(parts()[0]+parts()[4]*.55+sky().storm*.35):.55,isNight=()=>{const h=hour();return h>=20.5||h<5.2},isWet=()=>sky().rain>.3;
// what each part does to the colours of a place, which are painted for dusk: [colour, how far towards it], or a number to multiply by.
// light from above, off the ground, how much, the sun, how much, haze, top of the sky, glow low in the sky, edge light
const TINT={
 night:[[0x7f98f0,.55],[0x2c3058,.6],.72,[0x9dbcff,.86],.56,[0x1b2350,.74],[0x070b26,.8],[0x31407c,.78],[0x9ab4ff,.5]],
 dawn:[[0xf0d0dc,.45],[0x6a5866,.3],1,[0xffc4a0,.6],.95,[0xe8a8b4,.5],[0x5a6cc4,.55],[0xffb48a,.6],[0xffe0d0,.4]],
 day:[[0xe2eeff,.55],[0x7a7462,.5],1.05,[0xfff4dc,.7],1.1,[0xa4c8ee,.62],[0x3d7cdc,.78],[0xffeccc,.55],[0xffffff,.4]],
 gold:[[0xffcfa8,.45],[0x7a5040,.35],1.02,[0xffa558,.75],1.18,[0xee9468,.56],[0x55418f,.45],[0xffa24a,.75],[0xffd0a0,.6]],
 dusk:null};
const C=()=>new THREE.Color(),out=[C(),C(),0,C(),0,C(),C(),C(),C()],a_=C(),b_=C(),wet_=C();
// a place's nine numbers, as they are right now
function air(A){const plain=!on||titled||!lobby||lobby.room;for(let i=0;i<9;i++)if(i===2||i===4)out[i]=plain?A[i]:0;else out[i].setHex(plain?A[i]:0);if(plain)return out;
 parts().forEach((w,n)=>{if(w<.001)return;const T=TINT[PARTS[n]];for(let i=0;i<9;i++)if(i===2||i===4)out[i]+=A[i]*(T?T[i]:1)*w;else{a_.setHex(A[i]);if(T)a_.lerp(b_.setHex(T[i][0]),T[i][1]);out[i].r+=a_.r*w;out[i].g+=a_.g*w;out[i].b+=a_.b*w}});
 // rain takes the colour out of the sky; fog fills it with pale haze
 const{rain,fog,storm}=sky(),lum=max(.09,(out[5].r+out[5].g+out[5].b)/3),r=max(rain,storm)*.62;wet_.setRGB(lum*.74,lum*.86,lum*1.02);for(const i of[5,6,7])out[i].lerp(wet_,i===7?r:r*.85);
 if(fog>.01){const l=min(.8,lum*1.12+.03);wet_.setRGB(l*.94,l*.98,l*1.03);out[5].lerp(wet_,fog*.55);out[6].lerp(wet_,fog*.4)}
 const d=dark(),snow=lobby.wild&&lobby.wild.zone==="peak"?mix(.76,1,d):1;out[2]*=(1-.08*rain*(1-d))*snow;out[4]*=(1-(.5*max(rain,fog*.8)+.14*storm)*mix(1,.45,d))*snow;return out}
const stars=()=>{if(!on||titled)return 1;const w=parts(),s=sky();return(w[0]*1.35+w[4]*.8+w[3]*.15+w[1]*.2)*(1-.95*max(s.rain,s.fog*.7))};
// how much closer the haze comes
const near=()=>{if(!on||titled||lobby&&lobby.room)return 1;const s=sky();return 1-.33*s.fog-.14*s.rain-.06*parts()[0]};
// how strongly lamps burn
const lamp=()=>!on||titled?1:mix(.32,1.4,dark()),glow=()=>!on||titled||!lobby||lobby.room?1:mix(.22,1.45,dark());
// where the light comes from: the sun crosses from east to west, and at night the moon hangs still
function sunAt(p,at){const h=hour(),n=parts()[0],u=k01((h-5.4)/14.4);if(!on||titled||lobby&&lobby.room){p.set(at.x-4,11,at.z+5);return}p.set(at.x+mix(mix(7,-7.5,u),-4,n),mix(6.2+5.6*sin(u*PI),11,n),at.z+mix(4.4,5,n))}
// ---------- what falls out of the sky ----------
const MANY=2000,WIDE=34,HIGH=13;let R=null,U=null;
const KIND={rain:0,snow:1,ash:2},falls=()=>{const z=lobby&&lobby.wild&&lobby.wild.zone;if(lobby&&lobby.isle&&ISLAND.falls()!=="rain")return ISLAND.falls();return z==="deep"?"ash":z==="peak"||YULE.live?"snow":"rain"};
function drops_(){const g=new THREE.InstancedBufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute("o",new THREE.InstancedBufferAttribute(new Float32Array(Array.from({length:MANY*4},(_,i)=>i%4===3?(i>>2)/MANY:random())),4));g.instanceCount=MANY;
 U={at:{value:new THREE.Vector3()},t:{value:0},much:{value:0},kind:{value:0},col:{value:C()},see:{value:.4}};
 R=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,
  vertexShader:`attribute vec4 o;uniform vec3 at;uniform float t,much,kind;varying float a;varying vec2 q;void main(){q=position.xy;float w=fract(o.w*37.7+o.x*5.3);
   float sp=kind<.5?14.+4.*w:kind<1.5?1.1+.7*w:.5+.5*w;float y=mod(o.y*${HIGH}.-t*sp,${HIGH}.);if(kind>1.5)y=${HIGH}.-y;
   vec2 d=kind<.5?vec2(y*.13,0.):vec2(sin(t*(.5+w)+o.x*40.)*.7+t*.25,cos(t*(.4+w)+o.z*40.)*.6);
   vec2 off=mod(o.xz*${WIDE}.+d-at.xz,${WIDE}.)-${WIDE/2}.;vec3 c=vec3(at.x+off.x,at.y+y,at.z+off.y),side=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
   vec3 up=kind<.5?vec3(.12,1.,0.)*(.42+.3*w):vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*(kind<1.5?.07+.06*w:.045+.03*w);side*=kind<.5?.02:(kind<1.5?.07+.06*w:.045+.03*w);
   a=(1.-smoothstep(${WIDE*.3},${WIDE*.49},length(off)))*smoothstep(0.,.5,y)*(1.-smoothstep(${HIGH-3}.,${HIGH}.,y));if(o.w>much)a=0.;a*=smoothstep(kind<.5?4.:1.5,kind<.5?8.:3.5,-(viewMatrix*vec4(c,1.)).z);
   gl_Position=a<.002?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(c+side*position.x+up*position.y,1.);}`,
  fragmentShader:"uniform vec3 col;uniform float see,kind;varying float a;varying vec2 q;void main(){float k=.35+.65*(1.-q.y);if(kind>.5){vec2 p=vec2(q.x,q.y-.5)*2.;float d=length(p),s=kind<1.5?.62+.38*cos(atan(p.y,p.x)*6.):.85;k=1.-smoothstep(s*.62,s,d);k=max(k,1.-smoothstep(.2,.46,d));if(k<.01)discard;}gl_FragColor=vec4(col,a*see*k);}"}));R.frustumCulled=false;R.renderOrder=6;R.visible=false;scene.add(R)}
// rings where the drops land
const RINGS=54;let G=null,ringL=[];const M4=()=>new THREE.Matrix4(),m_=M4();
function splashes(dt,much){if(!G){const g=new THREE.RingGeometry(.72,1,10);g.rotateX(-PI/2);G=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0xcfe4ff,transparent:true,opacity:.34,depthWrite:false}),RINGS);G.frustumCulled=false;G.count=0;scene.add(G)}
 const p=P.m.position,want=much*150*dt;for(let n=floor(want)+(random()<want%1?1:0);n>0&&ringL.length<RINGS;n--){const x=p.x+(random()-.5)*19,z=p.z+(random()-.62)*17;if(solidsHere().some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d))continue;const y=hereY(x,z)+(lobby.wild?wetAt(x,z):0);ringL.push({x,y:y+.045,z,t:0,s:.07+random()*.09})}
 ringL=ringL.filter(r=>(r.t+=dt)<.34);ringL.forEach((r,i)=>{const s=r.s*(.3+.7*r.t/.34)*(r.t>.24?1-(r.t-.24)/.12:1);m_.makeScale(s,1,s).setPosition(r.x,r.y,r.z);G.setMatrixAt(i,m_)});G.count=ringL.length;G.instanceMatrix.needsUpdate=true;G.visible=ringL.length>0}
const lift=()=>{if(U&&!titled)U.at.value.y=camRise};
// far lightning: a soft glow over the land, and the thunder a moment later
// flare: the light before the flash and with it. Where nothing else sets the light, as on the main menu, the flash is taken off again every frame
let boltAt=0,boltN=0,rumble=0;const flare=[0,-1];
// no lightning out of snow or ash: all that white ground at once is a flash in the face
function bolt(dt,storm){if(falls()!=="rain")storm=0;const n=floor(now()/11);if(storm>.6&&n!==boltN){boltN=n;if(dice(n*3.7)<.5){boltAt=1;rumble=.9+dice(n)*1.3}}boltAt=max(0,boltAt-dt*2.6);if(rumble>0&&(rumble-=dt)<=0)SFX.play("thunder",{vol:.8});return calm?0:boltAt*boltAt}
// warm things that shine, dimmed while the sun is up
let lit_=-1;
function shineOn(){const v=!on||titled||!lobby||lobby.room?1:mix(.66,1.08,dark());if(Math.abs(v-lit_)<.012)return;lit_=v;LEAN.warm(v)}
// sparks in the air by day are dust; after dark they are fireflies
const FLY=[0xaef5e6,.55,2.4];let bugs=null;
function motesNow(m){const q=m.material;if(bugs===null)bugs=C().setHex(FLY[0]);if(!on||titled||!lobby||lobby.room){q.color.copy(bugs);m.visible=true;q.opacity=FLY[1];q.size=FLY[2];return}const d=dark(),z=lobby.wild&&lobby.wild.zone,s=sky();q.color.copy(a_.setHex(0xfff2d0)).lerp(b_.setHex(z==="peak"?0xcfe8ff:z==="deep"?0xffa860:lobby.place==="bone"?0xa8ffc8:0xe2ff7c),k01(d*1.4));const f=DUSK.outside()&&z!=="peak"&&!YULE.snows()?1-k01((d-.35)*1.7):1;q.opacity=mix(.26,.8,d)*(1-.75*s.rain)*f;q.size=mix(2,3.4,d);m.visible=q.opacity>.01}
// ---------- the little picture on the map ----------
const ART_={sun:["....y....",".y..y..y.","..yyyyy..","..yYYYy..","yyyYYYyyy","..yYYYy..","..yyyyy..",".y..y..y.","....y...."],moon:["...www...","..www....",".www.....",".www.....",".www.....",".wwww...w","..wwwwww.","...wwww..","........."],rain:["...ccc...",".cccccc..","ccccccccc","ccccccccc",".........",".b..b..b.","b..b..b..","...b..b..","........."],snow:["...ccc...",".cccccc..","ccccccccc","ccccccccc",".........",".w..w..w.",".........","..w..w...","........."],storm:["...ccc...",".cccccc..","ccccccccc","cccccyccc","....yy...","...yyyy..","....yy...","...yy....","...y....."],fog:[".........",".cccccc..","..cccccc.",".........","cccccc...",".cccccccc",".........","..cccccc.","........."]},INK_={y:"#ffc857",Y:"#ffe9a8",w:"#e6ecff",c:"#b9c2e0",b:"#6fb8ff"},pics={};
function pic(k){if(pics[k])return pics[k];const c=document.createElement("canvas");c.width=c.height=36;const g=c.getContext("2d");ART_[k].forEach((r,y)=>[...r].forEach((v,x)=>{if(v!=="."){g.fillStyle=INK_[v];g.fillRect(x*4,y*4,4,4)}}));return pics[k]=c.toDataURL()}
const what=()=>{const s=sky();return YULE.snows()?"snow": s.storm>.5?falls()==="rain"?"storm":falls()==="snow"?"snow":"fog":s.rain>.3?falls()==="ash"?"fog":falls():s.fog>.5?"fog":isNight()?"moon":"sun"},SAY={sun:"Clear day",moon:"Clear night",rain:"Rain",snow:"Snow",storm:"Storm",fog:"Haze"};
let badge="",wait=0;
function sign(dt){if((wait-=dt)>0)return;wait=.5;const e=$("skynow"),k=on&&lobby&&!lobby.room?what():"";if(k===badge)return;badge=k;e.hidden=!k;if(k){e.src=pic(k);e.alt=SAY[k]}}
// ---------- every frame ----------
let amt=0;
function tick(dt,motes,at){shared=!!net;const out_=!!lobby&&(!titled||YULE.snows())&&!lobby.room&&on;if(!R)drops_();const s=out_?sky():{rain:0,fog:0,storm:0},k=falls(),want=out_?k==="snow"?max(s.rain,s.fog*.3,YULE.snows()?.42:lobby.wild&&lobby.wild.zone==="peak"?.22:0):k==="ash"?max(s.rain*.6,.16):s.rain:0;
 amt=out_?amt+(want-amt)*min(1,dt*1.2):0;R.visible=amt>.01;if(R.visible){const n=isNight();U.t.value=(U.t.value+dt)%600;U.much.value=amt*(calm?.45:1);U.kind.value=KIND[k];U.col.value.setHex(k==="snow"?0xffffff:k==="ash"?0xff9a50:0xc4dcff);U.see.value=k==="snow"?.85:k==="ash"?.8:n?.34:.42;U.at.value.set(at.x,at.y,at.z)}
 if(out_&&k==="rain"&&amt>.03&&P)splashes(dt,amt);else if(G)G.visible=false;
 const f=out_?bolt(dt,s.storm):0;if(hemi.intensity===flare[1])hemi.intensity=flare[0];flare[0]=hemi.intensity;hemi.intensity+=f*(titled?.5:dt*4.5);flare[1]=hemi.intensity;motesNow(motes);shineOn();LOOK.night.value=glow();sign(dt);
 const u=dome.u,h=hour(),n=isNight(),q=n?k01(((h<12?h+24:h)-20.5)/8.7):k01((h-5.2)/15.3);u.orb.value.set(mix(.75,-.75,q),.1+.34*sin(q*PI),-.8).normalize();u.orbK.value=!on||titled||!lobby?0:min(1,sin(q*PI)*5)*(1-.9*max(s.rain,s.fog*.8));u.orbC.value.setHex(n?0xe8f0ff:h>17.2||h<7?0xffc27a:0xfff6d8);u.orbS.value=n?.052:.062;{const o=u.orb.value,l=Math.hypot(o.x,o.z)||1,d=parts();FLECK.moon.value.set(o.x/l,o.z/l,u.orbK.value*(n?.62:.45*max(d[1],d[3])));FLECK.moonC.value.copy(u.orbC.value)}
 const w=parts(),low=!on||titled||!lobby?0:max(w[1],w[3],w[4]*.8)*(1-.85*max(s.rain,s.fog));u.warm.value=low;u.warmC.value.setHex(w[1]>w[3]?0xffa6a0:0xff8a4a);u.cover.value=!on||titled||!lobby?.42:mix(mix(.4,.52,.5+.5*sin(now()/97)),.86,max(s.rain,s.fog*.7));u.gloom.value=s.rain;
 // by day the clouds lay their shade on the fields. Rain has shade everywhere and night has none
 SHADE.clouds(on&&out_&&!calm?k01(w[2]+w[3]*.75+w[1]*.6)*(1-max(s.rain,s.fog))*(1-.0*n):0,dt)}
// how loud the rain is where you stand
const hum=()=>!on||titled||playing||!lobby?0:falls()==="rain"?sky().rain*(lobby.room?.28:.85):0;
function set(v){on=v;try{localStorage.setItem("dgsky",v?"1":"0")}catch(e){}lit_=-1;wait=0;if(lobby&&!lobby.room)setAir(1)}
return{skipTo,shared:()=>shared,lift,air,stars,near,lamp,glow,sunAt,tick,hum,sky,next,rain,moon:dark_,parts,dark,hour,night:isNight,wet:isWet,falls,what,pic,set,on:()=>on,hold:v=>held=v,rainMesh:()=>R}})();
