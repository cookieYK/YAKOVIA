// How a hero comes into the world, once each: words in the dark, a rift with the whole island far below it, the step through, the fall, and waking up on the beach.
// The dark and the view from above are small scenes of their own. The sea, the beach and all that follows are the real thing
"use strict";
window.WAKE=(()=>{const T=THREE,{sin,cos,PI,max,min,abs,hypot,floor,exp,random,atan2,tan}=Math,k01=t=>max(0,min(1,t)),sm=t=>{t=k01(t);return t*t*(3-2*t)},mix=(a,b,k)=>a+(b-a)*k,ez=t=>1-Math.pow(1-k01(t),3),go=(t,a,b)=>k01((t-a)/(b-a));
// ---------- what this hero has been through ----------
let tale={};try{tale=JSON.parse(localStorage.getItem("dgtale"))||{}}catch(e){}
const save=()=>{try{localStorage.setItem("dgtale",JSON.stringify(tale))}catch(e){}};
const load=t=>{tale=t&&typeof t==="object"?{...t}:{};save()};
// ---------- when everything happens, in seconds ----------
const A={w1:1,o1:3.7,w2:4.9,o2:7.5,crack:8.7,wide:9.4,walk:13,hop:15.1,thru:15.6,out:17.1,swing:18.6,cloud:22.3},
 B={hit:1.75,end:3},C_={open:.9,wave:3,rise:5.3,up:6.8,man:8,shut:10.3,dark:11.1,back:11.25,name:11.9,off:14.8,end:16};
let on=null,D=null,ov=null;
// ---------- the page on top of the picture ----------
function page(){if(ov)return ov;const d=ov=document.createElement("div");d.id="wake";d.hidden=true;d.innerHTML='<i class="la"></i><i class="lb"></i><u></u><div class="wn"><b>Yakovia</b></div><p role="status"></p><button type="button" hidden>Skip</button>';$("stage").append(d);
 d.lastChild.onclick=e=>{e.stopPropagation();skip()};d.addEventListener("pointerdown",e=>{e.stopPropagation();if(e.target.tagName!=="BUTTON"){e.preventDefault();ask()}});
 addEventListener("keydown",e=>{if(!on||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&["Escape","Enter","Space"].includes(e.code))nudge()},true);return d}
// a tap only brings up the button, so nobody skips it by accident
function ask(){if(!on)return;on.ask=3.2;page().lastChild.hidden=false}
function nudge(){if(!on)return;if(on.ask>0&&on.ask<3.05)skip();else ask()}
const tell=s=>{page().querySelector("p").textContent=s};
const lids=(k,soft=0)=>{const q=ov.children;q[0].style.transform=`translateY(${-(k*112).toFixed(2)}%)`;q[1].style.transform=`translateY(${(k*112).toFixed(2)}%)`;q[0].style.display=q[1].style.display=k>=1?"none":"block"};
const white=k=>{const u=ov.querySelector("u");u.style.opacity=k.toFixed(3)};
// ---------- the rift ----------
// its edge is made of blocks that let go one by one. x: how far inside the hole, y: how bright the rim is here
const RIFT=`uniform float open,time;const float CELL=.115;
float rh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh(i),rh(i+vec2(1.,0.)),f.x),mix(rh(i+vec2(0.,1.)),rh(i+vec2(1.,1.)),f.x),f.y);}
float rd(vec2 p){vec2 s=vec2(mix(.05,SX,open),mix(.7,SY,smoothstep(0.,.45,open)));float a=atan(p.y/s.y,p.x/s.x);return (length(p/s)-1.)*mix(.3,min(s.x,s.y),smoothstep(0.,.4,open))+(rn(vec2(a*2.6,1.)+vec2(time*.05,0.))-.5)*.7*open*step(-3.,a);}
vec4 rift(vec2 p){vec2 b=floor(p/CELL),q=(b+.5)*CELL,f=abs(fract(p/CELL)-.5);float r=rh(b),beat=.5+.5*sin(time*(1.5+r*3.)+r*40.),d=rd(q)+(r-.5)*.34*smoothstep(.02,.4,open),far=rd(p);
 float in_=step(d,0.),rim=exp(-max(d,0.)*5.2)*(.45+.55*beat),loose=step(.93,rh(b+7.))*exp(-max(d,0.)*1.5)*beat,line=1.-smoothstep(.40,.5,max(f.x,f.y))*.45;
 vec3 hot=vec3(1.,.99,.94),mint=vec3(.42,1.,.84),deep=vec3(.45,.3,1.);vec3 c=mix(mint,hot,smoothstep(.55,1.,rim));c=mix(deep,c,smoothstep(.06,.5,rim));
 vec3 glow=c*(rim*1.15+loose*.75)*line+mix(deep,mint,.35)*exp(-max(far,0.)*1.15)*.2*min(1.,open*3.+.25);
 vec3 inner=mix(mint,hot,.4)*exp(min(d,0.)*7.)*(.35+.3*beat);return vec4(in_>.5?inner:glow,1.-in_);}
`;
const SIZE=()=>cam.aspect<1?[1.75,2.55]:[3.05,2.35],MID=2.15;
const U={open:{value:0},time:{value:0},lit:{value:0},map:{value:null},eye:{value:new T.Vector3()},drift:{value:0}};
const riftCode=()=>{const[a,b]=SIZE();return RIFT.replace("SX",a.toFixed(2)).replace("SY",b.toFixed(2))};
// ---------- words ----------
// each letter is a small picture of its own, so they can come and go one after another
function words(text,own){const tall=cam.aspect<.8,rows=own?own:tall?[text.slice(0,text.indexOf(" ")),text.slice(text.indexOf(" ")+1)]:[text],S=150,g=new T.Group(),c=document.createElement("canvas"),x=c.getContext("2d"),font="italic 800 "+S+"px Kanit, sans-serif";x.font=font;
 const L=[],P_=46;let W=0;rows.forEach((s,r)=>{const all=x.measureText(s).width;for(let i=0;i<s.length;i++){if(s[i]===" ")continue;const a=x.measureText(s.slice(0,i)).width,w=x.measureText(s[i]).width;L.push({ch:s[i],w,x:a+w/2-all/2,y:((rows.length-1)/2-r)*S*1.02,at:W});W+=Math.ceil(w+P_*2)}});
 c.width=W;c.height=S+P_*2;x.font=font;x.textBaseline="alphabetic";for(const l of L){const px=l.at+P_,py=P_+S*.84;x.shadowColor="rgba(150,120,255,.95)";x.shadowBlur=34;x.fillStyle="#cfc4ff";x.fillText(l.ch,px,py);x.shadowBlur=0;const q=x.createLinearGradient(0,py-S*.7,0,py);q.addColorStop(0,"#ffffff");q.addColorStop(1,"#d9fff2");x.fillStyle=q;x.fillText(l.ch,px,py)}
 const tex=new T.CanvasTexture(c);tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
 for(const l of L){const w=l.w+P_*2,h=c.height,q=new T.PlaneGeometry(w/S,h/S),uv=q.attributes.uv;for(let i=0;i<4;i++)uv.setX(i,(l.at+uv.getX(i)*w)/W);const m=new T.Mesh(q,new T.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}));m.renderOrder=12;m.visible=false;l.m=m;l.X=l.x/S;l.Y=l.y/S;l.r=random()-.5;l.q=random()-.5;g.add(m)}
 const wide=max(...rows.map(s=>x.measureText(s).width))/S;return{g,L,tex,c,x,S,P_,wide,n:L.length}}
// where a letter's solid parts are: that is where the sparks start from
function grains(w,step=8){const l=[],d=w.x.getImageData(0,0,w.c.width,w.c.height).data;for(const a of w.L)for(let y=w.P_-6;y<w.c.height;y+=step)for(let x=w.P_-14;x<a.w+w.P_+14;x+=step){const i=(floor(y)*w.c.width+floor(a.at+x))*4;if(d[i+3]>235)l.push([a.X+(x-w.P_-a.w/2)/w.S,a.Y-(y-w.c.height/2)/w.S])}return l}
// ---------- the dark ----------
const FROM=9.3,EYE=1.45,STAND=2.5;
function dark(){const S=new T.Scene();S.background=new T.Color(0);const own=(v,f,o={})=>new T.ShaderMaterial({uniforms:U,vertexShader:"varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}"+(v||""),fragmentShader:"varying vec3 w;\n"+riftCode()+f,toneMapped:false,fog:false,...o});
 // the wall it opens in. Where the hole is, only the shine of the rim is added to what lies behind
 const wall=new T.Mesh(new T.PlaneGeometry(90,60),own("",`void main(){vec4 r=rift(w.xy-vec2(0.,${MID.toFixed(2)}));float gone=step(.0005,open);gl_FragColor=vec4(r.rgb*gone,max(r.a,1.-gone));}`,{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));wall.renderOrder=3;S.add(wall);
 // black glass to stand on: the rift hangs upside down in it
 const floor_=new T.Mesh(new T.PlaneGeometry(90,40),own("",`uniform vec3 eye;void main(){vec3 v=w-eye;float s=-w.z/min(v.z,-.02);vec2 h=vec2(w.x+v.x*s,-v.y*s);h.x+=(rn(vec2(w.x*3.,w.z*9.)+time*.3)-.5)*.22;h.y+=(rn(vec2(w.x*4.+9.,w.z*7.)-time*.2)-.5)*.2;vec4 r=rift(h-vec2(0.,${MID.toFixed(2)}));
  float fr=pow(1.-clamp(-normalize(v).y,0.,1.),2.2);vec3 see=mix(vec3(.12,.34,.72),vec3(.16,.5,.62),rn(h*1.3+4.))*(1.-r.a);vec3 c=(r.rgb*.75+see)*fr*.55;float d=length(vec2(w.x*.55,w.z));c+=mix(vec3(.3,.24,.85),vec3(.35,.9,.8),.45)*exp(-d*.62)*.16*min(1.,open*1.6+.1);
  vec2 t=abs(fract(w.xz/1.15)-.5);c*=.82+.18*step(max(t.x,t.y),.488);gl_FragColor=vec4(c*step(.0005,open),1.);}`));floor_.rotation.x=-PI/2;floor_.position.z=20;S.add(floor_);
 const hemi_=new T.HemisphereLight(0x9a90ff,0x0a0614,0),front=new T.PointLight(0xbfffe8,0,16,1.6),low=new T.DirectionalLight(0x9fd0ff,0);front.position.set(0,MID,.7);low.position.set(0,2.6,-5);S.add(hemi_,front,low);
 const mote=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({toneMapped:false}),900);mote.frustumCulled=false;mote.setColorAt(0,COL);mote.count=0;S.add(mote);return{S,wall,floor_,hemi_,front,low,mote}}
// ---------- the island from above ----------
const SEA=[31/255,88/255,182/255];
const LAND=`uniform sampler2D map;uniform float time,drift;uniform vec3 eye;varying vec3 w;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec2 p=w.xz;vec3 sea=vec3(${SEA.map(v=>v.toFixed(3))});float big=n2(p*.011+time*.02)*.6+n2(p*.031-time*.03)*.4;sea*=.86+.3*big;float st=n2(vec2(p.x*.05+p.y*.02,p.y*.21)+time*vec2(.05,.12));sea+=vec3(.12,.2,.24)*smoothstep(.72,.8,st)*(1.-smoothstep(.8,.9,st));
 vec3 c=sea;
 #ifdef ISLE
 float e=max(abs(p.x),abs(p.y));vec3 q=texture2D(map,p/${LAY.SIDE}.+.5).rgb;c=mix(q*1.06,sea,smoothstep(${(LAY.SIDE/2-44).toFixed(1)},${(LAY.SIDE/2-6).toFixed(1)},e));
 #endif
 // shadows of clouds, and air in between
 float sh=smoothstep(.56,.74,n2(p*.0125+vec2(drift*.03,drift*.012))*.65+n2(p*.034+vec2(drift*.05,0.))*.35);c*=mix(vec3(1.),vec3(.6,.68,.86),sh*.75);
 float d=length(w-eye);c=mix(c,vec3(.55,.78,.98),(1.-exp(-d*d*.0000009))*.85);gl_FragColor=vec4(c,1.);}`;
function above_(){const S=new T.Scene();S.background=new T.Color(.55,.78,.98);const v="varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",M=d=>new T.ShaderMaterial({uniforms:U,vertexShader:v,fragmentShader:(d?"#define ISLE\n":"")+LAND,toneMapped:false,fog:false});
 const n=120,g=new T.PlaneGeometry(LS,LS,n,n);g.rotateX(-PI/2);const q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i);q.setY(i,SHORE.at(x,z)<0?0:max(0,landY(x,z)*1.5+.8))}S.add(new T.Mesh(g,M(1)));
 // the sea goes round the island, not under it: from this high up the two would fight over the same dots
 const o_=new T.Shape([[-4500,-4500],[4500,-4500],[4500,4500],[-4500,4500]].map(p=>new T.Vector2(...p)));o_.holes.push(new T.Path([[-1,-1],[-1,1],[1,1],[1,-1]].map(q=>q.map(v=>v*(LS/2-1))).map(p=>new T.Vector2(...p))));const f=new T.ShapeGeometry(o_);f.rotateX(-PI/2);const m=new T.Mesh(f,M(0));m.position.y=-.4;S.add(m);
 // clouds: some to frame the island, a few low ones to fall past
 const V=[],N=[],C=[],I=[];let s=31;const R=()=>(s=(s*16807)%2147483647)/2147483647,put=(x,y,z,k,id)=>{const t=R()*6.283;for(const[d,e,n]of[[0,1,0],[1.05,.72,1],[-1.05,.66,2],[1.9,.4,3]])lay(x+sin(t)*d*k+cos(t)*(n===1?.5:n===2?-.6:n===3?-.2:0)*k,y,z+cos(t)*d*k-sin(t)*(n===1?.5:n===2?-.6:n===3?-.2:0)*k,k*e,id+n,t)},lay=(x,y,z,k,id,t)=>{const a=NATURE._.get("cloud",String(id%3),id%4)[0],o=V.length/3,c=cos(t),d=sin(t);for(let j=0;j<a.p.length;j+=3){V.push(x+(a.p[j]*c+a.p[j+2]*d)*k,y+a.p[j+1]*k*.6,z+(a.p[j+2]*c-a.p[j]*d)*k);N.push(a.n[j]*c+a.n[j+2]*d,a.n[j+1],a.n[j+2]*c-a.n[j]*d);C.push(a.c[j]/255)}for(const i of a.ix)I.push(o+i)};
 for(let i=0;i<46;i++){const a=i*2.4+R(),r=285+R()*430;put(sin(a)*r,45+R()*60,cos(a)*r-10,7+R()*9,i);if(i%3===0)put(sin(a)*r+16,50+R()*20,cos(a)*r+9,5+R()*4,i+1)}for(let i=0;i<5;i++)put((R()-.5)*250,70+R()*30,(R()-.6)*230,3.6+R()*3,i+50);
 for(const[x,y,z,k]of[[-34,120,20,5],[30,98,44,4.4],[-26,82,40,3.4],[44,150,-6,6],[-52,170,60,6]])put(END[0]+x,y,END[1]+z,k,y);
 const c=new T.BufferGeometry();c.setAttribute("position",new T.Float32BufferAttribute(V,3));c.setAttribute("normal",new T.Float32BufferAttribute(N,3));c.setAttribute("sh",new T.Float32BufferAttribute(C,1));c.setIndex(I);
 const cl=new T.Mesh(c,new T.ShaderMaterial({uniforms:U,toneMapped:false,transparent:true,vertexShader:"attribute float sh;varying float s;varying vec3 n,w;void main(){n=normal;s=sh;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
  fragmentShader:"uniform vec3 eye;varying float s;varying vec3 n,w;void main(){vec3 N=normalize(n);float l=.5+.5*dot(N,normalize(vec3(-.5,.75,.45)));l=l*.6+(s-.55)*1.1;vec3 c=mix(vec3(.6,.74,.97),vec3(1.,.99,.96),smoothstep(.05,.85,l));float d=length(w-eye);c=mix(c,vec3(.7,.85,1.),(1.-exp(-d*.0016))*.5);gl_FragColor=vec4(c,.93*smoothstep(6.,46.,d));}"}));cl.frustumCulled=false;S.add(cl);
 // air rushing by
 const wind=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,toneMapped:false,depthWrite:false}),46);wind.frustumCulled=false;wind.count=0;S.add(wind);
 S.add(new T.HemisphereLight(0xeaf4ff,0x5a86c8,.75));const sun_=new T.DirectionalLight(0xfff0d0,.75);sun_.position.set(-5,7,4);S.add(sun_);return{S,cl,wind}}
// ---------- the picture of the island ----------
function photo(){if(U.map.value)return;const i=new Image();i.onload=()=>{if(!on&&!lent)return;const t=new T.Texture(i);t.flipY=false;t.anisotropy=4;t.needsUpdate=true;U.map.value=t;ren.initTexture&&ren.initTexture(t)};i.src="lib/worldmap.webp"}
// ---------- where on the coast ----------
// In the bay beside the first town, a short walk from its gate. SEAW: which way the water is from there, TOWN: which way the town
// the view from above can be borrowed: see last.js
let lent=false;
let END=[62,-90-LAY.EDGE/2],LIE=[62,-12-LAY.EDGE];const FROM_=[63,7-LAY.EDGE],SEAW=PI-.2,TOWN=-PI/2-.42;
// a steps to the side and b steps ahead of spot P, for someone looking along w
const off=(P,w,a,b)=>[P[0]+a*cos(w)+b*sin(w),P[1]-a*sin(w)+b*cos(w)];
function coast(){let b=0;const at=q=>off(FROM_,SEAW,0,q);while(b<40&&SHORE.at(...at(b))>1.7)b+=.1;LIE=at(b);while(b<60&&SHORE.at(...at(b))>-5.4)b+=.1;END=at(b);return LIE}
const spot=()=>coast();
// ---------- start ----------
// again: this hero has been here before, so no card with the controls afterwards. then: what to do once it is over
function begin(again,then){const p=P.m.position,u=P.m.userData;page();D={...dark(),sky:above_()};on={part:"dark",t:0,then,ask:0,said:0,x:p.x};U.open.value=U.time.value=0;U.drift.value=0;photo();
 const me=()=>{const m=makeHuman(hero());m.userData.wisp.visible=false;return m};on.me=me();on.me.position.set(0,0,STAND);on.me.rotation.y=PI;on.me.visible=false;D.S.add(on.me);on.me.userData.shade.visible=false;
 on.w1=words("Where am I?");on.w2=words("What am I?");const c=on.eye=new T.Group();c.add(on.w1.g,on.w2.g);D.S.add(c);
 fallen={t:0,g:new T.Group(),wake:true,again,land:false,up:false};trip=null;P.m.visible=false;if(pet)pet.m.visible=false;u.wisp.visible=false;WEATHER.hold({h:9,rain:0,fog:0,storm:0,wet:0});
 ov.hidden=false;ov.className="";ov.lastChild.hidden=true;lids(1);white(0);$("fade").style.opacity=0;$("stage").classList.add("dropping","unlit")}
const once=(k,at)=>on.t>=at&&!on[k]&&(on[k]=true);
// ---------- the dark, each frame ----------
const M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),V2=new T.Vector3(),V3=new T.Vector3(),SC=new T.Vector3(),COL=new T.Color(),ONE=new T.Vector3(1,1,1);
const one=new T.PerspectiveCamera(40,1,.1,900),lens=()=>{one.aspect=cam.aspect;one.fov=one.aspect<1?58:40};
function letters(w,a,b,way){const t=on.t,tall=one.aspect<1,H=2*7*tan(one.fov*PI/360),s=min(H*(tall?.17:.2),H*one.aspect*.84/w.wide);w.g.position.set(0,H*.04,-7);w.g.scale.setScalar(s);w.s=s;
 w.L.forEach((l,i)=>{const i0=t-a-i*.05,i1=t-b-i*.032,k=k01(i0/.62),m=l.m;m.visible=i0>0&&(way?i1<.55:i1<0);if(!m.visible)return;const e=ez(k),back=1+.1*sin(k*PI)*(1-k)*2,o=way?k01(i1/.55):0,f=o*o*o;
  m.position.set(l.X*(1+(1-e)*2.4+f*1.6)+sin(t*.7+i)*.008,l.Y+(1-e)*l.r*3+sin(t*1.3+i*.7)*.014+f*l.r*1.2,(1-e)*-26/s*.5+f*6.2/s);m.rotation.z=(1-e)*l.q*1.6+f*l.q*.8;m.scale.setScalar(back*(1+(t-a)*.012));m.material.opacity=min(1,k*1.8)*(1-sm((o-.45)/.55))})}
function sparks(t){const q=D.mote,w=on.w2;if(t<A.o2){q.count=0;return}if(!on.gr){on.gr=grains(w).slice(0,900);on.gr.forEach((g,i)=>{g.a=random()*6.283;g.r=random();g.b=random();g.c=[0xffffff,0x9dffe0,0x57f0c8,0xa88cff,0x7fd4ff][i%5];q.setColorAt(i,COL.setHex(g.c))});q.instanceColor.needsUpdate=true}
 const s=w.s,S0=.085*s,[X,Y]=SIZE();let n=0;on.eye.updateMatrixWorld();for(const g of on.gr){const k0=k01((t-A.o2-g.r*.25)/1.25),e=k0*k0*(3-2*k0),b=ez((t-A.o2)/.5);
  // from the letter, out in a swirl, and in again onto one upright line
  V.set(g[0]*s,g[1]*s+w.g.position.y,-7).applyMatrix4(on.eye.matrixWorld);const sw=sin(k0*PI)*(1.1+g.b*1.5),an=g.a+t*2.6;V.x+=cos(an)*sw*.9;V.y+=sin(an)*sw*.75+b*.05;V.z+=sin(an*1.3)*sw*.7;
  const o=U.open.value,oa=g.a+t*(.1+.12*g.b),rx=mix(.02,X,o)*(1.03+g.b*.32),ry=mix(1.15,Y,sm(o/.45))*(1.03+g.b*.28);
  V2.set(o>0?cos(oa)*rx:(g.b-.5)*.07,MID+(o>0?mix((g.r-.5)*2.4,sin(oa)*ry,sm(o*4)):(g.r-.5)*2.4),.12+g.b*.6*o);V.lerp(V2,e);
  let z=mix(S0*.95,.02+.035*g.b,e);if(k0>=1){const keep=g.r<.34;z*=keep?.7+.5*sin(t*(2+g.b*4)+g.a):1-sm((t-A.wide)/1)}if(z<.002)continue;Q.setFromEuler(E.set(an*e,an*.7*e,0));q.setMatrixAt(n,M4.compose(V,Q,SC.setScalar(z)));q.setColorAt(n++,COL.setHex(g.c))}
 q.count=n;q.instanceMatrix.needsUpdate=true;if(n)q.instanceColor.needsUpdate=true}
const TILT=-.98,OVER=()=>one.aspect<1?[0,770,520]:[0,520,335]; // how the dark sits above the island
const tiltQ=new T.Quaternion().setFromEuler(new T.Euler(TILT,0,0));
function darkTick(dt){const t=on.t,m=on.me,u=m.userData;if(!U.map.value&&t>A.o2-.1&&(on.late=(on.late||0)+dt)<6){on.t=A.o2-.1;return}
 U.time.value=t;U.drift.value=t;
 // ---- sounds and what is said
 if(once("s0",.05))tone(46,8,.09);if(once("h1",.35))SFX.play("beat",{vol:.5,rate:.7});if(once("a1",A.w1)){tell("Where am I?");noise(.7,300,1500,.05)}if(once("b1",A.o1))noise(.6,1600,300,.05);if(once("h2",A.w2-.7))SFX.play("beat",{vol:.6,rate:.7});if(once("a2",A.w2)){tell("What am I?");noise(.7,300,1700,.06)}
 if(once("b2",A.o2)){SFX.play("shine_low",{vol:.5});noise(1.3,500,3200,.05)}if(once("c1",A.crack)){SFX.play("arc_call",{vol:.35,rate:.6});SFX.play("portal",{vol:.8,rate:.75})}if(once("c2",A.wide+.1)){SFX.play("found",{vol:.55,rate:.85});SFX.play("rumble",{vol:.5});tone(98,6,.05);tone(147,6,.035,.3);tone(220,5.5,.02,.6)}
 // ---- the rift
 U.open.value=t<A.crack?0:t<A.wide?.045*ez((t-A.crack)/.35)+.004*sin(t*30):mix(.045,1,(k=>k<1?1-Math.pow(1-k,3)*(1+.0*k):1)(go(t,A.wide,A.wide+1.7)))+.012*sin(t*1.7);const o=U.open.value;
 // ---- you
 m.visible=t>A.crack+.05;D.front.intensity=1.5*sm(o*1.6)+(t>A.crack?.5:0);D.low.intensity=.55*sm(o*1.3);D.hemi_.intensity=.05+.3*sm(o);
 if(m.visible&&t<A.out){const walk=t>A.walk&&t<A.hop,z=t<A.walk?STAND:mix(STAND,.6,go(t,A.walk,A.hop));u.sp=walk?1.9:0;m.position.set(0,0,z);
  if(t<A.hop){animate(m,dt,walk,false,"walk");if(!walk){const h=sm(go(t,A.wide+.5,A.wide+1.1))*(1-sm(go(t,A.wide+2.2,A.wide+2.8)));if(h>0){u.arms.forEach((a,i)=>{a.rotation.x=mix(a.rotation.x,-1.25+sin(t*3+i)*.05,h);a.rotation.z=mix(a.rotation.z,(i?-1:1)*.28,h);a.rotation.y=mix(0,sin(t*2.4+i*3)*.5,h)});u.head.rotation.x=.42*h}else u.head.rotation.x=-.12}}
  else{const k=(t-A.hop);if(once("jump",A.hop)){SFX.play("jump");}const h=min(k,.42);m.position.set(0,.95*sin(k01(k/.7)*PI)*1-(k>.55?(k-.55)*(k-.55)*9:0),.6-k*4.2);u.arms.forEach((a,i)=>a.rotation.set(-.4-1.6*k01(k*3),0,(i?1:-1)*(1.1*k01(k*3))));u.legs.forEach((l,i)=>l.rotation.set((i?-.8:.5)*k01(k*4),0,0));u.rig.rotation.x=.35*k01(k*2)}}
 if(once("go",A.thru)){SFX.play("portal",{rate:1.2});SFX.play("sky",{vol:.9})}
 // ---- the eye
 const tall=one.aspect<1,k=ez(go(t,A.crack,A.walk+1)),st=go(t,A.thru-.5,A.out),fz=mix(FROM,tall?8.7:8.1,k)*(1-st*st*(1.25-.25*st))-st*st*.35,shy=calm?0:(t>A.crack&&t<A.wide+1.2?.012:0)*(1-go(t,A.wide,A.wide+1.2));lens();
 one.position.set(sin(t*.35)*.12*(1-st)+(random()-.5)*shy,mix(EYE,MID-.1,st)+.1*k,fz);one.lookAt(0,mix(1.72,MID,st),fz-6);one.updateProjectionMatrix();one.updateMatrixWorld();U.eye.value.copy(one.position);
 on.eye.position.copy(one.position);on.eye.quaternion.copy(one.quaternion);letters(on.w1,A.w1,A.o1,1);letters(on.w2,A.w2,A.o2,0);sparks(t);
 if(t>=A.out)leap()}
// the same eye, only high above the island
function skyEye(c){const[ x,y,z]=OVER(),K=one.aspect<1?30:20;c.fov=one.fov;c.aspect=one.aspect;c.updateProjectionMatrix();V.copy(one.position);V.z-=FROM;V.y-=EYE;V.multiplyScalar(K).applyQuaternion(tiltQ);c.position.set(x,y,z).add(V);c.quaternion.copy(tiltQ).multiply(one.quaternion)}
// how near it starts to see decides how well it tells far things apart, so that is as far off as it can be
const high=new T.PerspectiveCamera(40,1,.1,6000),deep=n=>{if(high.near!==n){high.near=n;high.updateProjectionMatrix()}};
// ---------- the fall ----------
function leap(){on.part="fall";skyEye(high);on.p0=high.position.clone();on.q0=high.quaternion.clone();const m=on.me;D.S.remove(m);D.sky.S.add(m);m.visible=false;tell("");on.lines=Array.from({length:46},()=>[random()*6.283,1.2+random()*6,random()*24-12,18+random()*22])}
function fallTick(dt){const t=on.t,m=on.me,u=m.userData,k=go(t,A.out,A.cloud),D0=t-A.out;U.time.value=U.drift.value=t;
 // your way down, faster and faster, to the water off the beach
 const e=k*(.55+.45*k),y=mix(on.p0.y,52,e),far=1-Math.pow(1-k,1.7);const[fx_,fz_]=off(END,SEAW,0,16);V3.set(mix(on.p0.x,fx_,far),y,mix(on.p0.z,fz_,far));
 const in_=A.swing+.34,out=t<in_?0:mix(.52,1,ez(go(t,in_,in_+1.6))),back=out*(one.aspect<1?5.2:4.3),turn_=t*.5,wob=calm?0:1;
 // through your own eyes at first. Then you go through a cloud, and on the other side the eye has let go and there you are
 lens();one.fov+=(8+6*k)*(1-out*.6);const sh=.012*wob*(1-out)+.02*wob*out;V.set(sin(turn_)*.35*out,1*out,.36*out).multiplyScalar(back);one.position.copy(V3).add(V);one.position.x+=(random()-.5)*sh*2;one.position.y+=(random()-.5)*sh*2;
 // look: from where the rift pointed to the beach below
 V2.set(END[0],0,END[1]);V2.sub(one.position).normalize();if(out>.01)V2.lerp(V.copy(V3).sub(one.position).normalize(),sm(out*1.6)).normalize();M4.lookAt(one.position,V2.add(one.position),V.set(0,0,-1));Q.setFromRotationMatrix(M4);const q=sm(go(t,A.out,A.out+1.5));one.quaternion.copy(on.q0).slerp(Q,q);one.rotateZ((sin(D0*1.6)*.09*(1-out)+sin(D0*1.1)*.05*out)*wob*q);one.updateProjectionMatrix();U.eye.value.copy(one.position);
 m.visible=out>0;if(m.visible){u.wisp.visible=u.shade.visible=false;m.position.copy(V3);m.position.z+=.55;const s=D0;m.rotation.set(0,PI+sin(s*1.3)*.5,0);u.rig.rotation.set(1.35+sin(s*2.1)*.22,0,sin(s*1.7)*.3);u.rig.position.set(0,0,0);u.head.rotation.set(-.35+sin(s*3)*.12,sin(s*2.2)*.3,0);u.arms.forEach((a,i)=>a.rotation.set(-.35+sin(s*15+i*2)*.28,0,(i?1:-1)*(1.75+sin(s*19+i)*.28)));u.legs.forEach((l,i)=>l.rotation.set(.25+sin(s*13+i*3.1)*.42,0,(i?1:-1)*.24))}
 let n=0;const w=D.sky.wind;for(const l of on.lines){l[2]+=l[3]*dt*(1+k);if(l[2]>12)l[2]-=24;V.set(cos(l[0])*l[1],l[2],sin(l[0])*l[1]).add(V3);w.setMatrixAt(n++,M4.compose(V,Q.set(0,0,0,1),SC.set(.022,.5+l[3]*.05,.022)))}w.count=n;w.instanceMatrix.needsUpdate=true;w.material.opacity=.42*sm(D0/1.2);
 if(once("f1",A.swing+.2))SFX.play("sky",{rate:.8,vol:.8});if(once("f2",A.cloud-1.3))SFX.play("fall",{vol:.55,rate:.7});if(once("wd",A.out)){noise(5.4,260,900,.09,"lowpass")}
 white(max(sm(go(t,A.cloud-.5,A.cloud)),sm(go(t,A.swing,in_-.04))*(1-sm(go(t,in_+.04,in_+.5)))));if(t>=A.cloud)shoreStart()}
// ---------- the water, seen from the beach ----------
const put=(x,z)=>{const p=P.m.position;p.x=x;p.z=z;p.y=0};
function shoreStart(){$("stage").classList.remove("unlit");D.sky.S.remove(on.me);on.part="shore";on.t=0;put(END[0],END[1]);P.m.visible=true;P.m.userData.shade.visible=P.m.userData.wisp.visible=false;
 const[a,b]=[1.5,2.5],g=on.hole=new T.Mesh(new T.PlaneGeometry(20,20),new T.ShaderMaterial({uniforms:on.hu={open:{value:.5},time:U.time},vertexShader:"varying vec2 w;void main(){w=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 w;\n"+RIFT.replace("SX",a.toFixed(2)).replace("SY",b.toFixed(2))+"void main(){vec4 r=rift(w);float e=1.-smoothstep(5.,10.,length(w));gl_FragColor=vec4((r.rgb*1.2+(1.-r.a)*vec3(.08,.05,.2))*e*smoothstep(0.,.05,open),1.);}",transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));g.userData.fixed=true;g.renderOrder=11;{const[x,z]=off(END,SEAW,-3,34);g.position.set(x,25,z)}world.add(g);
 const tr=on.trail=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({toneMapped:false}),40);tr.frustumCulled=false;tr.userData.fixed=true;tr.setColorAt(0,COL);world.add(tr);tr.count=0;SFX.play("gull",{vol:.5})}
function shoreTick(dt){const t=on.t,p=P.m.position,u=P.m.userData,bed_=landY(END[0],END[1]);U.time.value+=dt;fxTick(dt);white(1-sm(t/.55));
 const h=on.hole.position,k=go(t,.35,B.hit),e=k*k*.75+k*.25,x=mix(h.x,END[0],e),y=mix(h.y,WATER,Math.pow(k,1.9)),z=mix(h.z,END[1],e);on.hu.open.value=.62*(1-sm(go(t,B.hit-.7,B.hit+.5)));on.hole.lookAt(cam.position);
 if(t<B.hit){p.x=x;p.z=z;p.y=y-hereY(x,z);P.m.rotation.y=SEAW+PI*.9;u.rig.rotation.set(t*7,0,sin(t*4)*.4);u.rig.position.set(0,.4,0);flail(u,1,t)}
 else if(!on.hit){on.hit=true;put(END[0],END[1]);P.m.visible=false;SFX.play("splash",{vol:1.2,rate:.6});SFX.play("boom",{vol:.7});SFX.play("thunder",{vol:.25,rate:1.3});if(!calm)shake=.45;
  const s=WATER-bed_;for(let i=0;i<230;i++){const a=random()*6.283,v=i%3?.3+random()*1.5:2+random()*2.6,up=i%3?4+random()*8:2+random()*3;FLECK.bit([0xffffff,0xe6f6ff,0xa9dcff,0x6fb6f0][i%4],END[0]+sin(a)*.4,WATER+.1,END[1]+cos(a)*.4,.12+random()*.26,sin(a)*v,up,cos(a)*v,1+random()*.7,11,WATER-1.2)}
  on.rings=[0,.16,.36].map(d=>{const m=new T.Mesh(new T.RingGeometry(.86,1,40),new T.MeshBasicMaterial({color:0xf2fbff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));m.rotation.x=-PI/2;m.position.set(END[0],WATER+.09,END[1]);m.userData.fixed=true;m.renderOrder=9;m.d=d;world.add(m);return m})}
 if(on.rings)for(const m of on.rings){const q=t-B.hit-m.d;if(q<0)continue;m.scale.setScalar(.4+q*5.5);m.material.opacity=.7*max(0,1-q/1.1)}
 let n=0;const tr=on.trail;for(let i=0;i<40;i++){const kk=k01(k-i*.011),ee=kk*kk*.75+kk*.25;if(t>B.hit+.35||k<=0||i&&kk<=0)break;const s=(.3-i*.0065)*(t>B.hit?1-(t-B.hit)/.35:1);if(kk>=1)continue;V.set(mix(h.x,END[0],ee)+sin(i*2.4+t*20)*.012*i,mix(h.y,WATER,Math.pow(kk,1.9))+.4,mix(h.z,END[1],ee));tr.setMatrixAt(n,M4.compose(V,Q.setFromEuler(E.set(i,t*5+i,0)),SC.setScalar(max(.01,s))));tr.setColorAt(n++,COL.setHex([0x8dffd8,0xffffff,0xb7a3ff][i%3]))}tr.count=n;tr.instanceMatrix.needsUpdate=true;if(tr.instanceColor)tr.instanceColor.needsUpdate=true;
 lids(1-sm(go(t,B.end-.45,B.end-.05)));if(t>=B.end)sandStart()}
// ---------- waking up ----------
function sandStart(){for(const m of[on.hole,on.trail,...(on.rings||[])])world.remove(m);on.rings=null;on.part="sand";on.t=0;WEATHER.hold(null);put(...LIE);P.m.visible=true;P.m.rotation.y=SEAW+PI+.55;P.face=[sin(SEAW+PI+.55),cos(SEAW+PI+.55)];const u=P.m.userData;u.shade.visible=true;u.wisp.visible=false;ring();man()}
// a perfect burnt ring in the sand round you
function ring(){const n=44,r=2.1,g=new T.PlaneGeometry(r*2,r*2,n,n);g.rotateX(-PI/2);const q=g.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,landY(...off(LIE,SEAW,q.getX(i),q.getZ(i)))+.022);const m=on.ring=new T.Mesh(g,new T.ShaderMaterial({uniforms:on.ru={time:U.time,hot:{value:1},gone:{value:9},day:{value:1}},transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:"varying vec2 w;void main(){w=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:`uniform float time,hot,gone,day;varying vec2 w;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec2 b=floor(w/.075),q=(b+.5)*.075;float r=h(b),d=length(q),a=atan(q.y,q.x);float band=1.-smoothstep(.1,.17,abs(d-1.45)+(r-.5)*.1),thin=1.-smoothstep(.02,.05,abs(d-1.14)+(r-.5)*.04),ray=step(.985-.02*step(1.5,d),h(vec2(floor(a*16.),3.)))*step(1.5,d)*step(d,1.95-r*.2);
  float k=max(max(band,thin*.8),ray*.8),wash=1.-smoothstep(-.12,.12,w.y-gone+(r-.5)*.3);k*=wash;float em=hot*step(.62,h(b+floor(time*3.)*.01+5.))*(.55+.45*sin(time*(3.+r*5.)+r*30.));vec3 c=mix(vec3(.12,.08,.12)*(.35+.65*day),mix(vec3(.4,1.,.85),vec3(1.,.95,.8),r),em*band);gl_FragColor=vec4(c,k*(.72+.28*em));if(k<.02)discard;}`}));m.position.set(LIE[0],0,LIE[1]);m.rotation.y=SEAW;m.renderOrder=2;m.userData.fixed=true;world.add(m)}
// somebody has seen it all, from the shore under the town's walls
const AT=[47.9,-159.4];
function man(){const m=on.man=makeHuman({...DEFAULT_LOOK,face:"bold",style:"hood",top:"hoodie",shirt:0x2b2740,pants:0x1d1a2c,shoe:0x17141f,skin:0xc9a488,acc:"none",weapon:null}),u=m.userData;u.wisp.visible=false;const c=(w,h,d,x,y,z,k,g,to=u.body)=>{const q=cube(w,h,d,x,y,z,k,g);to.add(q);return q};
 // a long coat, an open book and a lamp at his feet
 c(.47,.3,.31,0,.2,-.005,0x252138);c(.51,.12,.34,0,.07,-.005,0x211d33);c(.48,.03,.32,0,.335,-.005,0x6b5030);
 const bk=on.book=new T.Group();bk.position.set(0,.4,.36);bk.rotation.x=.55;u.body.add(bk);on.leaf=[-1,1].map(s=>{const j=new T.Group();bk.add(j);j.add(cube(.17,.02,.22,s*.085,0,0,0x5a3040),cube(.155,.022,.2,s*.08,.012,0,0xf0e6cc));return j});on.pen=cube(.014,.13,.014,.06,.09,.02,0xfff2d0);bk.add(on.pen);
 const l=on.lamp=new T.Group();for(const a of[[.2,.05,.2,0,.03,0,0x2c2430],[.2,.05,.2,0,.32,0,0x2c2430],[.05,.07,.05,0,.38,0,0x2c2430]])l.add(cube(...a));l.add(on.flame=cube(.14,.24,.14,0,.17,0,0xffd486,1));for(const[x,z]of[[1,1],[1,-1],[-1,1],[-1,-1]])l.add(cube(.02,.27,.02,x*.085,.175,z*.085,0x2c2430));
 const y=max(SHORE.deck(...AT),landY(...AT));m.position.set(AT[0],y,AT[1]);m.rotation.y=atan2(LIE[0]-AT[0],LIE[1]-AT[1]);{const q=atan2(AT[0]-LIE[0],AT[1]-LIE[1]);l.position.set(AT[0]+cos(q)*.62+sin(q)*.15,y,AT[1]-sin(q)*.62+cos(q)*.15)};for(const o of[m,l]){o.userData.fixed=true;o.visible=false;world.add(o)}
 on.shine=new T.PointLight(0xffc070,0,7,1.6);on.shine.position.set(l.position.x,y+.5,l.position.z)}
function manTick(dt,t){const m=on.man,u=m.userData;animate(m,dt,false,false,"walk");const w=t<C_.shut?1:0,s=sm(go(t,C_.shut,C_.shut+.28));u.head.rotation.set(t<C_.man+1.05||s>.5?-.02:.34,t<C_.man+1.05?0:.05,0);u.head.rotation.x=mix(.34,-.04,t<C_.man+1.1?1-sm(go(t,C_.man+.75,C_.man+1.1)):s);
 u.arms[0].rotation.set(-1.05,0,.32);u.arms[1].rotation.set(-1.12+w*sin(t*17)*.035,0,-.42+w*(sin(t*3.2)*.13+sin(t*23)*.05));on.pen.position.set(.07+sin(t*3.2)*.045,.09,.02+sin(t*23)*.012);on.pen.visible=w>0;on.leaf[0].rotation.z=-(PI*.5-.05)*s+.12*(1-s);on.leaf[1].rotation.z=(PI*.5-.05)*s-.12*(1-s);
 if(once("shut",C_.shut))SFX.play("book_shut",{vol:.8})}
function sandTick(dt){const t=on.t,p=P.m.position,u=P.m.userData,r=u.rig;U.time.value+=dt;fxTick(dt);if(net)peerTick(dt);
 // the eyes open, close again, and open
 const l=t<C_.open?0:t<C_.open+.7?.24*sin(go(t,C_.open,C_.open+.7)*PI):sm(go(t,C_.open+.75,C_.open+1.35));const cut=t>C_.man-.32&&t<C_.man+.3?abs(t-C_.man+(t<C_.man?0:0))/.3:t>C_.dark-.1&&t<C_.back+.35?t<C_.back?0:go(t,C_.back,C_.back+.35):1;lids(min(l,sm(cut)));
 if(once("w1",.35))SFX.play("splash",{vol:.35,rate:.55});if(once("w2",C_.wave-.3))SFX.play("splash",{vol:.4,rate:.45});
 // one wave runs further up than the rest and takes the ring with it
 const sw=.25*sm(go(t,C_.wave-.2,C_.wave+1))*(1-sm(go(t,C_.wave+1.25,C_.wave+3.1)));SHORE.swell(sw);const line=(()=>{let z=2.2;while(z>-2.2&&landY(...off(LIE,SEAW,0,z))<WATER+sw-.02)z-=.08;return z})();on.wet=min(on.wet??9,line,2.2-4.6*sm(go(t,C_.wave+1,C_.wave+2.6)));on.ru.gone.value=on.wet;on.ru.hot.value=max(0,1-go(t,C_.wave,C_.wave+1.4));
 on.ru.day.value=k01((hemi.intensity+moon.intensity)/1.1);
 const D1=C_.rise,D2=C_.up;p.y=0;if(t<D1){lieFlat(u,9);r.scale.set(1,1,1);const h=sm(go(t,C_.wave+1.2,C_.wave+1.9));u.head.rotation.x=-.5*h;u.head.rotation.y=.35*sin(t*1.1)*h;u.legs[1].rotation.x=0}else if(t<D2){const k=go(t,D1,D2);riseUp(u,k)}else{if(!on.up){on.up=true;restHands(u);r.position.set(0,0,0);u.legs.forEach(m=>m.rotation.set(0,0,0));u.head.rotation.set(0,0,0)}
  const look=t<C_.dark?1:0;if(once("turn",C_.dark)){P.m.rotation.y=TOWN;P.face=[sin(TOWN),cos(TOWN)];if(camFree)turnCam=TOWN+PI}animate(P.m,dt,false,false,"walk");if(look){const h=sm((t-D2)/.4);u.arms.forEach((a,i)=>{a.rotation.x=mix(a.rotation.x,-1.2,h);a.rotation.z=mix(a.rotation.z,(i?-1:1)*.25,h)});u.head.rotation.x=.38*h}}
 const his=t>C_.man&&t<C_.back;on.man.visible=on.lamp.visible=his;if(his){if(!on.shine.parent)world.add(on.shine);manTick(dt,t);const f=t<C_.dark-.18?1:0;on.flame.visible=!!f;on.shine.intensity=f*(1.1+.1*sin(t*13));if(once("snuff",C_.dark-.18))SFX.play("quench",{vol:.3,rate:1.5})}else if(on.shine.parent)world.remove(on.shine);
 if(once("name",C_.name)){ov.classList.add("say");tell("Yakovia");SFX.play("enter",{vol:1.1})}if(once("off",C_.off)){ov.classList.add("bye")}
 if(t>=C_.end)finish()}
// ---------- where the camera is, out in the real world ----------
const gaze_=new T.PerspectiveCamera(),keepP=new T.Vector3(),keepQ=new T.Quaternion();
function see(){if(!on||on.part==="dark"||on.part==="fall")return;const t=on.t,tall=cam.aspect<1,p=P.m.position,base=hereY(p.x,p.z),sk=(random()-.5)*shake*(calm?0:1);let f,x,y,z,a,b,c,w=1;
 if(on.part==="shore"){const[u,v]=off(END,SEAW,tall?1.2:3.4,tall?-15:-13),h=on.hole.position,k=sm(go(t,.3,B.hit)),up=mix(h.y*.62,.9,Math.pow(k,1.4));x=u;z=v;y=max(landY(u,v),WATER)+1.15;a=mix(h.x,END[0],k);b=up;c=mix(h.z,END[1],k);f=tall?62:46;scene.fog.near=max(scene.fog.near,60);scene.fog.far=max(scene.fog.far,240)}
 else{const L=LIE,g=base;scene.fog.near=max(scene.fog.near,34*(1-go(t,C_.off,C_.end))+1);scene.fog.far=max(scene.fog.far,130*(1-go(t,C_.off,C_.end))+1);
  if(t<C_.man){const q=go(t,C_.open,C_.wave+1.2),k=sm(go(t,C_.wave+.7,C_.rise+.5)),j=go(t,C_.rise,C_.man),h=tall?7.6:5.4,n=(tall?4.8:3.7)+j*.5,v=.95-j*.18;[x,z]=off(L,SEAW,mix(.25,sin(v)*n,k),mix(.9-q*.3,-cos(v)*n*.75,k));y=g+mix(h-q*.7,1.15+j*.3,k);[a,c]=off(L,SEAW,mix(.05,-.1,k),mix(0,.1,k));b=g+mix(0,.55,k);f=tall?50:40;y=max(y,landY(x,z)+.45)}
  else if(t<C_.back){const k=go(t,C_.man,C_.dark),q=atan2(AT[0]-L[0],AT[1]-L[1]),d=mix(3.8,3.4,k),s=tall?.5:1.35;x=AT[0]+sin(q)*d+cos(q)*s;z=AT[1]+cos(q)*d-sin(q)*s;y=max(landY(...AT)+1.28,landY(x,z)+.7);a=L[0]+cos(q)*(tall?.4:3.2);b=g+.2;c=L[1]-sin(q)*(tall?.4:3.2);f=tall?46:35}
  else{const k=sm(go(t,C_.back,C_.off)),d=mix(3.6,6.2,k);[x,z]=off(L,TOWN,-mix(1.1,.2,k),-d);y=max(g,WATER)+mix(.95,2.6,k);[a,c]=off(L,TOWN,-.1,4);b=g+mix(1.55,1.9,k);f=tall?56:44;w=1-sm(go(t,C_.off-.5,C_.end))}}
 // everything is raised by the ground you are on afterwards, so take that off here
 gaze_.position.set(x+sk,y-base+sk,z);gaze_.lookAt(a+sk,b-base,c);if(w<1){cam.position.lerp(gaze_.position,w);cam.quaternion.slerp(gaze_.quaternion,w);cam.fov=mix(cam.fov,f,w)}else{cam.position.copy(gaze_.position);cam.quaternion.copy(gaze_.quaternion);cam.fov=f}cam.updateProjectionMatrix()}
// ---------- every frame ----------
function tick(dt){if(!on)return;on.t+=dt;if(on.ask>0&&(on.ask-=dt)<=0)ov.lastChild.hidden=true;({dark:darkTick,fall:fallTick,shore:shoreTick,sand:sandTick})[on.part](dt)}
const unreal=()=>!!on&&(on.part==="dark"||on.part==="fall");
// in the dark and in the air nothing of the real world is drawn. show: what puts a scene on the screen
function draw(show){deep(on.part==="fall"?.45:60);if(on.part==="fall"){high.fov=one.fov;high.aspect=one.aspect;high.updateProjectionMatrix();high.position.copy(one.position);high.quaternion.copy(one.quaternion);show(high,D.sky.S);return}if(U.open.value>.0005&&U.map.value){skyEye(high);const e=U.eye.value.clone();U.eye.value.copy(high.position);show(high,D.sky.S);U.eye.value.copy(e);const was=ren.autoClear,b=D.S.background;D.S.background=null;ren.autoClear=false;ren.clearDepth();show(one,D.S);ren.autoClear=was;D.S.background=b}else show(one,D.S)}
function skip(){if(!on)return;SFX.play("tap");finish()}
function finish(){if(!on)return;const then=on.then;tale.woke=1;save();endDrop();if(then)then()}
// put everything away, wherever it had got to
function stop(){if(!on)return;const o=on;on=null;for(const m of[o.hole,o.trail,o.ring,o.man,o.lamp,o.shine,...(o.rings||[])])if(m&&m.parent)m.parent.remove(m);WEATHER.hold(null);SHORE.swell(0);$("stage").classList.remove("unlit");
 for(const s of[D.S,D.sky.S])s.traverse(m=>{if(m.isMesh&&m.material&&(m.material.isShaderMaterial||m.isInstancedMesh)){m.geometry.dispose();m.material.dispose()}});for(const w of[o.w1,o.w2]){w.tex.dispose();w.L.forEach(l=>{l.m.geometry.dispose();l.m.material.dispose()})}if(U.map.value&&!lent){U.map.value.dispose();U.map.value=null}D=null;
 put(...LIE);P.m.visible=true;P.m.rotation.y=TOWN;P.face=[sin(TOWN),cos(TOWN)];if(pet){const[x,z]=off(LIE,TOWN,-.8,.6);pet.m.visible=true;pet.m.position.set(x,0,z)}ov.hidden=true;ov.className="";tell("")}
return{begin,tick,see,draw,stop,nudge,spot,load,due:()=>!tale.woke,mine:()=>tale,keep:save,after:f=>{if(!on){f();return}const was=on.then;on.then=()=>{if(was)was();f()}},sky:{U,make(){lent=true;photo();coast();return above_()},free(){lent=false;if(!on&&U.map.value){U.map.value.dispose();U.map.value=null}},at:()=>({to:END,side:SEAW})},get on(){return!!on},get dark(){return unreal()},get quiet(){return!!on&&(on.part!=="sand"||on.t<C_.open)},_:{U,A,B,C:C_,words,RIFT,get o(){return on},jump:(p,t)=>{on.part=p;on.t=t}}}})();
