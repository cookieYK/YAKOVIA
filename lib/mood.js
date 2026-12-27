// What makes each dungeon feel like its own place: light that falls in with dust in it, cloth on the walls that moves in the draught and when you pass,
// webs in the corners and water that drips. Each kind is one draw for a whole room, and only the room you are in has the light and the drops
"use strict";
window.MOOD=(()=>{const T=THREE,{sin,cos,PI,max,min,abs,hypot,floor}=Math,time={value:0},you={value:new T.Vector4(0,-9,0,0)},still={value:1};
const END="\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n";
// light: colour of the beam, its kind on the floor (0 round, 1 window, 2 leaves, 3 cracks, 4 ice), how strong. dust: colours. up: which way it floats
// drip: colour, or none. cloth: main colour, shade, trim, mark. rag: how torn. sway. webs: how many
const LOOKS={
 ruins:{light:0xa8f0e0,kind:0,k:.85,dust:[0xe8fff6,0x9ff0d8],up:-.05,drip:0x9fe6ee,cloth:["#2f7a74","#235c5c","#c9b26a","#e8dca0"],rag:.7,sway:1,webs:3,web:"#e2ece8",flags:2},
 mire:{light:0xe6f08a,kind:2,k:.8,dust:[0xf0ff9a,0xb8e860],up:.09,drip:0xb6f06a,cloth:["#7a6a3a","#5e5230","#4c7a2c","#d8ff8a"],rag:1,sway:.8,webs:2,web:"#dff2b0",flags:2},
 keep:{light:0xd9a8ff,kind:1,k:.62,dust:[0xffe6a8,0xe8c8ff],up:-.035,drip:0,cloth:["#6b2a92","#501d70","#ffc857","#f0b8ff"],rag:.12,sway:.75,webs:1,web:"#cfc6e2",flags:4},
 deep:{light:0xff7a2e,kind:3,k:.85,dust:[0xffd27a,0xff8a3a,0xff5a2a],up:.62,drip:0xff9a3a,cloth:["#7e2620","#5a1a1a","#2a1a1c","#ff9a4a"],rag:.95,sway:1.25,webs:0,flags:2},
 peak:{light:0xcfeeff,kind:4,k:.75,dust:[0xffffff,0xd0f0ff],up:-.2,drip:0xbfeaff,cloth:["#3f74ac","#2f5a8c","#e8f6ff","#e8f6ff"],rag:.3,sway:.3,webs:1,web:"#e8f8ff",flags:2}};
// ---------- cloth and webs, painted in big pixels ----------
const MARK={ruins(p){for(let i=0;i<5;i++)p(16-i,20+i,1+i*2,1);for(let i=0;i<4;i++)p(12+i+1,25+i,7-i*2+0,1);p(9,31,14,2);p(11,35,10,2)},
 mire(p){p(8,20,5,5);p(19,20,5,5);p(7,28,18,2);p(9,30,14,2);p(12,32,8,2)},
 keep(p){for(let i=0;i<6;i++){p(8+i,19+(i>>1),1,3);p(23-i,19+(i>>1),1,3)}p(15,24,2,5);for(let i=0;i<7;i++){p(9+i,31+(i>>1),1,2);p(22-i,31+(i>>1),1,2)}},
 deep(p){for(const x of[9,15,21])for(let i=0;i<16;i++)p(x+3-(i>>2),17+i,i>12?1:2,1)},
 peak(p){p(15,17,2,18);p(7,25,18,2);for(let i=0;i<6;i++){p(10+i,20+i,2,1);p(21-i,20+i,2,1);p(10+i,31-i,2,1);p(21-i,31-i,2,1)}}};
const made={};
function cloth(look){const key="c"+look;if(made[key])return made[key];const L=LOOKS[look],c=document.createElement("canvas");c.width=128;c.height=64;const g=c.getContext("2d"),R=seeded(look.length*977+look.charCodeAt(0));for(let i=0;i<4;i++)R();
 const p=(x,y,w,h)=>g.fillRect(x,y,w,h);g.fillStyle=L.cloth[0];p(0,0,32,60);g.fillStyle=L.cloth[1];for(let i=0;i<46;i++)p(floor(R()*30),floor(R()*56),1+(R()*3|0),1+(R()*5|0));p(0,44,32,16);g.fillStyle=L.cloth[0];p(4,44,24,8);
 g.fillStyle=L.cloth[2];p(0,0,32,4);for(const x of[2,28])p(x,4,2,52);p(2,11,28,1);p(2,42,28,2);g.fillStyle=L.cloth[3];MARK[look](p);
 // the hem: a point in the middle for whole ones, long tears for old ones
 for(let x=0;x<32;x++){const whole=60-abs(x-15.5)*.55,torn=58-((x>>1)*7919%13)*1.7*L.rag-(R()<.12?9*L.rag:0),h=min(whole,torn);g.clearRect(x,h,1,64-h)}for(let i=0;i<5*L.rag;i++){const x=4+R()*22|0,y=26+R()*22|0,w=1+R()*3|0;g.clearRect(x,y,w,2+R()*4|0)}
 if(look==="deep"){g.globalCompositeOperation="source-atop";const f=g.createLinearGradient(0,36,0,60);f.addColorStop(0,"rgba(20,10,12,0)");f.addColorStop(1,"rgba(20,10,12,.85)");g.fillStyle=f;p(0,30,32,34);g.globalCompositeOperation="source-over"}
 if(look==="peak"){g.fillStyle="#f4fbff";for(let x=0;x<32;x+=3)p(x,1,3,4+(x*7%5));g.fillStyle="#bfe6fa";for(let x=1;x<31;x+=4){const h=5+(x*5%6);p(x,60-abs(x-15.5)*.55-6,2,h)}}
 // a web: strands out of the corner and sagging threads between them
 g.strokeStyle=L.web||"#fff";g.lineWidth=1.5;const n=6,at=i=>i/(n-1)*PI/2,far=i=>58-(i%2?9:0)-(i===2?6:0);g.save();g.translate(66,2);for(let i=0;i<n;i++){g.beginPath();g.moveTo(0,0);g.lineTo(cos(at(i))*far(i),sin(at(i))*far(i));g.stroke()}
 g.lineWidth=1.1;for(let r=.2;r<.98;r+=.17)for(let i=0;i<n-1;i++){if(r>.7&&(i*5+(r*20|0))%4===0)continue;const a=at(i),b=at(i+1),m=(a+b)/2,q=r*min(far(i),far(i+1));g.beginPath();g.moveTo(cos(a)*r*far(i),sin(a)*r*far(i));g.quadraticCurveTo(cos(m)*q*.8,sin(m)*q*.8,cos(b)*r*far(i+1),sin(b)*r*far(i+1));g.stroke()}
 if(look==="mire"||look==="peak"){g.fillStyle=look==="mire"?"#f4ffb0":"#ffffff";for(let i=0;i<9;i++){const a=at(i%n),q=12+i*5;if(q<far(i%n))g.fillRect(cos(a)*q-1.5,sin(a)*q-1.5,3,3)}}g.restore();
 const t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;t.generateMipmaps=true;
 const mk=k=>{const m=new T.MeshLambertMaterial({map:t,side:T.DoubleSide,transparent:true,alphaTest:.25});m.color.setScalar(k);
  // hangs from its bar: the lower, the more it moves; somebody running past pushes it
  m.onBeforeCompile=s=>{s.uniforms.time=time;s.uniforms.you=you;s.uniforms.still=still;s.vertexShader="uniform float time,still;uniform vec4 you;attribute vec4 hang;\n"+s.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
   float hk=hang.x*still,ht=time*1.7+hang.y,hu=hang.z,w1=ht-hu*3.1+position.x*1.3,w2=ht*1.63+position.x*2.7-hu*4.4,hs=(sin(w1)*.075+sin(w2)*.035)*hk*hu;
   vec3 hw=(modelMatrix*vec4(position,1.)).xyz;float hd=distance(hw.xz,you.xz),hp=you.w*smoothstep(1.7,.2,hd)*hu*min(hang.x*2.,1.);hs-=hp*.42;hs+=sin(time*7.+hang.y)*hang.w*.0;
   objectNormal=normalize(objectNormal+vec3(cos(w1)*.32,cos(w2)*.2,0.)*hk*(.3+hu)+vec3(0.,hp*.6,0.));`).replace("#include <begin_vertex>","vec3 transformed=position+normal*hs;transformed.y+=abs(hs)*.18*hu;")};
  m.clone=()=>mk(1);return m};return made[key]=mk(1)}
// one sheet with its own corners. p: how a point (u,v) sits in the room, hang: how much it moves
function sheet(o,p,n,box,[a,b],sway,seed){const at=o.p.length/3;for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const u=i/a,v=j/b,q=p(u,v);o.p.push(...q);o.n.push(...n);o.uv.push((box[0]+u*box[2])/128,1-(box[1]+v*box[3])/64);o.h.push(sway,seed,v,u)}
 for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=at+j*(a+1)+i;o.ix.push(k,k+a+1,k+1,k+1,k+a+1,k+a+2)}}
function geo(o){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(o.p,3));g.setAttribute("normal",new T.Float32BufferAttribute(o.n,3));g.setAttribute("uv",new T.Float32BufferAttribute(o.uv,2));g.setAttribute("hang",new T.Float32BufferAttribute(o.h,4));g.setIndex(o.ix);return g}
// ---------- light that falls in ----------
function beams(look){const key="b"+look;if(made[key])return made[key];const L=LOOKS[look];return made[key]=new T.ShaderMaterial({uniforms:{time,hue:{value:new T.Color(L.light)},k:{value:L.k}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  // the beam always turns its broad side to the eye
  vertexShader:`attribute vec4 way;attribute vec3 cut;varying vec2 q;varying vec3 c;varying vec2 w;void main(){q=uv;c=cut;vec4 h=modelMatrix*vec4(position,1.);if(cut.x<.5){vec3 d=normalize(way.xyz),s=normalize(cross(d,cameraPosition-h.xyz));h.xyz+=s*(uv.x*2.-1.)*way.w;}w=h.xz;gl_Position=projectionMatrix*viewMatrix*h;}`,
  fragmentShader:`uniform float time,k;uniform vec3 hue;varying vec2 q,w;varying vec3 c;float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),r=g+vec2(h1(i+g),h1(i+g+7.))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
  void main(){float a;float slow=.86+.14*sin(time*.7+c.z*6.);if(c.x<.5){float s=q.x*2.-1.;a=(1.-s*s);a*=a;float r=sin(q.x*17.+time*.25+c.z*9.)*.5+sin(q.x*31.-time*.18+c.z*4.)*.5;a*=.74+.26*r;
     ${L.kind===1?"a*=1.-.75*smoothstep(.12,.02,abs(s));":""}${L.kind===3?"a*=pow(1.-q.y,2.2)*.8*(.8+.2*sin(time*3.+q.y*9.-q.x*6.));":"a*=smoothstep(1.,.35,q.y)*(.35+.65*smoothstep(0.,.3,q.y));"}a*=.3;}
   else{vec2 s=q*2.-1.;float r=length(s);${[
    "a=1.-smoothstep(.55,1.,r);a*=.75+.25*sin(s.x*5.+time*.3)*sin(s.y*6.-time*.24);",
    "vec2 e=abs(s);a=(1.-smoothstep(.76,.84,e.x))*(1.-smoothstep(.86,.92,e.y));a*=smoothstep(.05,.1,e.x);a*=smoothstep(.03,.08,abs(e.y-.34));a*=1.-.5*smoothstep(.3,.9,s.y);",
    "float l=sin(w.x*4.+sin(w.y*3.+time*.5)*1.4)*sin(w.y*4.6+sin(w.x*2.6-time*.4)*1.3);a=(1.-smoothstep(.6,1.,r))*(.4+.6*smoothstep(-.1,.3,l));",
    "float e=cell(w*1.7);a=(1.-smoothstep(.02,.13,e))*(1.-smoothstep(.35,1.,r))*2.6+(1.-smoothstep(0.,1.,r))*.35;a*=.8+.2*sin(time*2.+w.x*3.);",
    "float e=cell(w*2.1);a=(1.-smoothstep(.45,1.,r))*(.55+.45*smoothstep(.05,.5,e));"][L.kind]}a*=.42;}
   gl_FragColor=vec4(hue*a*k*slow,1.);${END}}`})}
// ---------- dust and drops: little squares that the graphics card moves by itself ----------
let specks=null;function speck(){return specks||(specks=new T.ShaderMaterial({uniforms:{time},transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`attribute vec4 at,how;attribute vec3 tint;attribute vec2 lean;uniform float time;varying vec2 q;varying vec4 c;varying float kd;void main(){q=position.xy;kd=how.x;vec3 p=at.xyz;float a=1.,s=how.w;vec4 v;
  if(kd<.5){float y=mod(p.y+time*how.z,3.2);p=vec3(p.x+lean.x*y+sin(time*.5+how.y*6.)*.14,y,p.z+lean.y*y+cos(time*.41+how.y*9.)*.14);a=(.45+.55*sin(time*1.3+how.y*40.))*smoothstep(0.,.3,y)*(1.-smoothstep(2.2,3.2,y));a=max(a,0.);v=modelViewMatrix*vec4(p,1.);v.xy+=q*s;}
  else{float t=fract(time*how.z+how.y);if(kd<1.5){float f=t/.16;a=f<1.?1.:0.;p.y=mix(2.7,p.y,min(f*f,1.));v=modelViewMatrix*vec4(p,1.);vec4 u=modelViewMatrix*vec4(p+vec3(0.,.1+f*.12,0.),1.);v.xy=mix(v.xy,u.xy,q.y*.5+.5);v.x+=q.x*s;}
   else{float f=(t-.16)/.34;a=f>0.&&f<1.?1.-f:0.;s*=.25+f;v=modelViewMatrix*vec4(p+vec3(q.x*s,.012,q.y*s),1.);kd=2.+clamp(f,0.,1.)*.9;}}
  c=vec4(tint,a);gl_Position=a<=.01?vec4(2.,2.,2.,1.):projectionMatrix*v;}`,
 fragmentShader:`varying vec2 q;varying vec4 c;varying float kd;void main(){float a=c.a;if(kd>1.9){float r=length(q);a*=smoothstep(.62,.78,r)*(1.-smoothstep(.86,1.,r))*.75+(kd<2.25?(1.-smoothstep(.2,.4,r)):0.);if(a<.02)discard;}else if(kd>.5)a*=.9;gl_FragColor=vec4(c.rgb,a);${END}}`}))}
let quad=null;
function lay(r,add){const look=theme.look||"ruins",L=LOOKS[look];if(!L||!r.cells||r.type==="boss")return;const R=seeded(3+(r.x*67+r.y*139+r.floor*571+70001)%2147483000);for(let i=0;i<4;i++)R();
 const v=(x,z)=>cellOf(r,x,z),wall=(x,z)=>!v(x,z),door=(x,z,d=2.2)=>r.mouth.some((k,i)=>k&&hypot(x-DIRS[i][0]*k,z-DIRS[i][1]*k)<d),hidden=(x,z)=>{const h=r.hide;if(!h)return false;const[a,b]=DIRS[h.d],k=r.mouth[h.d];return b?z===b*k&&abs(x)<3:x===a*k&&abs(z)<3},busy=(x,z)=>(r.big||[]).some(q=>hypot(q[0]-x,q[1]-z)<1.7),taken=(x,z)=>(r.hung||[]).some(q=>q[1]===z&&abs(q[0]-x)<1.5),free=(x,z)=>v(x,z)===1&&!inStairs(r,x,z);
 const o={p:[],n:[],uv:[],h:[],ix:[]},bars=[];
 // cloth on the walls that face you
 {const l=[];for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++)if(free(x,z)&&wall(x,z-1)&&wall(x-1,z-1)===wall(x+1,z-1)&&!door(x,z)&&!hidden(x,z)&&!busy(x,z)&&!taken(x,z))l.push([x,z]);const put=[];while(l.length&&put.length<L.flags){const[x,z]=l.splice(R()*l.length|0,1)[0];if(put.some(q=>hypot(q[0]-x,q[1]-z)<3.2))continue;put.push([x,z]);const w=.78+R()*.1,h=1.42,top=2.12+R()*.12,X=x+(R()-.5)*.2,Z=z-.36;sheet(o,(u,t)=>[X+(u-.5)*w,top-t*h,Z],[0,0,1],[0,0,32,60],[5,8],L.sway,R()*20);bars.push([X,top,Z,w])}}
 // webs across the corners at the back
 if(L.webs){const l=[];for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++)for(const s of[-1,1])if(free(x,z)&&wall(x,z-1)&&wall(x+s,z)&&!door(x,z,1.6)&&!hidden(x,z)&&!busy(x,z))l.push([x,z,s]);for(let n=0;n<L.webs&&l.length;n++){const[x,z,s]=l.splice(R()*l.length|0,1)[0],e=.95+R()*.35,X=x+s*.5,Z=z-.48,y=1.22;
  // out of the corner: along the back wall, down, and forward along the side wall
  sheet(o,(u,t)=>[X-s*u*e,y-(u*.12+t*.62)-u*t*.1,Z+t*e*.82+u*t*.1],[-s*.4,.7,.6],[65,1,62,62],[4,4],.14,R()*20)}}
 if(o.p.length){const m=new T.Mesh(geo(o),cloth(look));m.receiveShadow=true;add(m)}
 if(bars.length){const g=new T.Group(),c=num_(L.cloth[2]),W=look==="mire"?0x5d4a2e:look==="deep"?0x2f2a30:look==="peak"?0x7a94bc:look==="keep"?0xb8964e:0x6b5a48;pourInto(g,()=>{for(const[x,y,z,w]of bars){bulk(w+.26,.075,.075,x,y+.01,z,W,0,0,look==="mire"?.05:0);for(const s of[-1,1]){bulk(.13,.13,.13,x+s*(w/2+.15),y+.01,z,c,0,0,PI/4);bulk(.06,.06,.3,x+s*w*.4,y,z-.15,W)}bulk(.1,y+.12,.1,x-w*.4,y/2,z-.3,W);bulk(.1,y+.12,.1,x+w*.4,y/2,z-.3,W)}});for(const q of g.children)q.frustumCulled=false;add(g)}
 // ---------- light, dust and drops ----------
 const B={p:[],uv:[],way:[],cut:[],ix:[]},S={at:[],how:[],tint:[],lean:[]},C=new T.Color(),grain=(x,y,z,kind,ph,sp,size,c,lx=0,lz=0)=>{S.at.push(x,y,z,0);S.how.push(kind,ph,sp,size);C.setHex(c);S.tint.push(C.r,C.g,C.b);S.lean.push(lx,lz)};
 const open=[];for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++){if(!free(x,z)||busy(x,z)||(r.crates||[]).some(c=>hypot(c.x-x,c.z-z)<1.2))continue;let n=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)n+=v(x+a,z+b)===1?1:0;if(n>8)open.push([x,z])}
 const many=open.length>90?3:open.length>30?2:open.length?1:0,seen=[];for(let t=0;t<40&&seen.length<many;t++){const[x,z]=open[R()*open.length|0];if(seen.some(q=>hypot(q[0]-x,q[1]-z)<4.6))continue;seen.push([x,z]);
  const up=L.kind===3,h=up?1.5:4.6,lx=up?0:-.3,lz=up?0:-.42,w=up?1:.72+R()*.3,ph=R(),b=B.p.length/3,d=[lx,1,lz];
  for(const[u,y]of[[0,0],[1,0],[0,h],[1,h]]){B.p.push(x+lx*y,y+.02,z+lz*y);B.uv.push(u,y/h);B.way.push(...d,w*(up?1:1-.12*y/h));B.cut.push(0,0,ph)}B.ix.push(b,b+1,b+2,b+2,b+1,b+3);
  const f=b+4,pw=w*(L.kind===3?1.5:1.12),pd=w*(L.kind===1?1.5:L.kind===3?1.5:1.24);for(const[u,t_]of[[0,0],[1,0],[0,1],[1,1]]){const sx=(u*2-1)*pw,sz=(t_*2-1)*pd;B.p.push(x+sx+(L.kind===1?sz*.3:0),.024,z+sz);B.uv.push(u,t_);B.way.push(0,1,0,0);B.cut.push(1,0,ph)}B.ix.push(f,f+2,f+1,f+1,f+2,f+3);
  const n=calm?6:up?16:20;for(let i=0;i<n;i++){const a=R()*6.283,q=Math.sqrt(R())*w*.95;grain(x+sin(a)*q,R()*3.2,z+cos(a)*q,0,R(),L.up*(.6+R()*.8),.013+R()*.016,L.dust[R()*L.dust.length|0],lx,lz)}}
 if(L.drip){const l=[],pool=[];for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++){if(v(x,z)===2)pool.push([x,z]);else if(free(x,z)&&!door(x,z)&&!busy(x,z)&&(wall(x,z-1)||wall(x+1,z)||wall(x-1,z)))l.push([x,z])}
  for(let i=0;i<4;i++){const from=i%2&&pool.length?pool:l;if(!from.length)continue;const[x,z]=from[R()*from.length|0],X=x+(R()-.5)*.5,Z=z+(R()-.5)*.4,y=from===pool?-.14:.012,ph=R(),sp=.24+R()*.16;grain(X,y,Z,1,ph,sp,.022,L.drip);grain(X,y,Z,2,ph,sp,.3,L.drip);grain(X,y,Z,2,ph-.045,sp,.42,L.drip)}}
 if(B.ix.length){const g=new T.BufferGeometry();for(const[n,k]of[["p",3],["uv",2],["way",4],["cut",3]])g.setAttribute(n==="p"?"position":n,new T.Float32BufferAttribute(B[n],k));g.setIndex(B.ix);const m=new T.Mesh(g,beams(look));m.userData.glow=true;m.userData.fixed=true;m.frustumCulled=false;m.renderOrder=3;add(m)}
 if(S.how.length){quad=quad||new T.PlaneGeometry(2,2);const g=new T.InstancedBufferGeometry();g.index=quad.index;g.setAttribute("position",quad.attributes.position);for(const[n,k]of[["at",4],["how",4],["tint",3],["lean",2]])g.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(S[n]),k));g.instanceCount=S.how.length/4;const m=new T.Mesh(g,speck());m.userData.glow=true;m.userData.fixed=true;m.frustumCulled=false;m.renderOrder=4;add(m)}}
const num_=c=>parseInt(c.slice(1),16);let push=0,ox=0,oz=0;
function tick(dt){time.value=performance.now()/1000%3600;still.value=calm?.35:1;if(!playing||!P||!cur||!cur.g)return;const p=P.m.position,v=dt>0?hypot(p.x-ox,p.z-oz)/dt:0;ox=p.x;oz=p.z;push+=((v>.6?min(1,v/4.5):0)-push)*(1-Math.exp(-dt*(v>.6?9:2.6)));P.m.getWorldPosition(P_);you.value.set(P_.x,P_.y,P_.z,push)}
const P_=new T.Vector3();
return{lay,tick,LOOKS}})();
