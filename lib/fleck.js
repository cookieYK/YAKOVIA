// The little things that make the world feel alive: chips and puffs of dust, what lies in the pits, ripples on the water,
// the bars over hurt enemies and the lanterns. Everything of one kind is drawn in one go, so there can be plenty of it at next to no cost
"use strict";
window.FLECK=(()=>{const{sin,cos,PI,max,min,abs,hypot,floor,random}=Math,T=THREE;
const now={value:0},stamp=()=>{now.value=performance.now()/1000%3600;ease.value=typeof calm!=="undefined"&&calm?.35:1};
const END="\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n#include <fog_fragment>\n";
// ---------- chips and puffs ----------
// a cube with its own light and shade painted on, and a round puff the same way, so they need no lamp to look solid
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(),C=new T.Color(),ROOM=320;
function shaded(g){const n=g.attributes.normal,c=new Float32Array(n.count*3);for(let i=0;i<n.count;i++){const y=n.getY(i),k=y>.3?1:y<-.3?.58:.8+n.getX(i)*.08;c.fill(k,i*3,i*3+3)}g.setAttribute("color",new T.BufferAttribute(c,3));return g}
const kinds={};function many(k){if(kinds[k])return kinds[k];const g=k==="chip"?shaded(new T.BoxGeometry(1,1,1)):shaded(new T.IcosahedronGeometry(.5,1)),m=new T.InstancedMesh(g,new T.MeshBasicMaterial({vertexColors:true}),ROOM);
 m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(ROOM*3),3);m.instanceColor.setUsage(T.DynamicDrawUsage);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.count=0;m.userData.fixed=true;return kinds[k]={m,l:[]}}
const add=(k,o)=>{const q=many(k);if(q.l.length>=ROOM)q.l.shift();o.t=0;q.l.push(o)};
// c: colour, s: size, v: speed, g: pull of the ground, 0 floats
function bit(c,x,y,z,s,vx,vy,vz,life,g=15,base=0){add("chip",{c,x,y,z,s,vx,vy,vz,life,g,base,a:random()*6,b:random()*6,w:(random()-.5)*16})}
function puff(c,x,y,z,s,vx,vy,vz,life){add("puff",{c,x,y,z,s,vx,vy,vz,life,g:0,base:0,a:random()*6,b:0,w:(random()-.5)*2})}
// something bursts: chips thrown up and out, falling back and bouncing once
function burst(x,z,c,r=.7,n=10,y=.4,base=0){for(let i=0;i<n;i++){const a=(i+random()*.7)/n*PI*2,v=r*(1.8+random()*2.2),s=.07+random()*.08;bit(i%4===3?C.setHex(c).lerp(S_WHITE,.55).getHex():c,x,base+y,z,s,sin(a)*v,1.3+random()*2.4,cos(a)*v,.38+random()*.16,15,base)}}
const S_WHITE=new T.Color(0xffffff),C2=new T.Color();
function tick(dt){stamp();for(const k in kinds){const{m,l}=kinds[k];if(!l.length){if(m.parent){m.parent.remove(m);m.count=0}continue}if(m.parent!==world)world.add(m);let n=0;
  for(let i=0;i<l.length;i++){const o=l[i];o.t+=dt;if(o.t>=o.life)continue;const f=o.t/o.life;if(o.g){o.vy-=o.g*dt}else{const d=Math.exp(-dt*3.4);o.vx*=d;o.vz*=d}
   o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;if(o.g&&o.y<o.base+o.s*.5){o.y=o.base+o.s*.5;o.vy=abs(o.vy)*.36;o.vx*=.55;o.vz*=.55;o.w*=.4}
   o.a+=o.w*dt;o.b+=o.w*.7*dt;const s=k==="puff"?o.s*(f<.25?.45+f*2.2:1-Math.pow((f-.25)/.75,1.6)):o.s*min(1,(1-f)*2.4);
   M.compose(V.set(o.x,o.y,o.z),Q.setFromEuler(E.set(o.a,o.b,o.a*.6)),S.setScalar(max(.001,s)));m.setMatrixAt(n,M);m.setColorAt(n,C.setHex(o.c));l[n++]=o}
  l.length=n;m.count=n;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}}
function clear(){for(const k in kinds){const o=kinds[k];o.l.length=0;o.m.count=0;if(o.m.parent)o.m.parent.remove(o.m)}}
// ---------- dust under your feet ----------
const DUST={grass:0xb9cf8a,sand:0xecd2a4,dirt:0xc9a882,gravel:0xb3a49c,mud:0x8f8a62,snow:0xf2f7ff,stone:0xb8b4cc,wood:0xc7a37c};
const YARDSNOW=()=>typeof YULE!=="undefined"&&YULE.live&&lobby&&!lobby.wild&&!lobby.room&&(lobby.place==="hub"||lobby.place==="bone");
function under(x,z,y){const k=groundAt(x,z,y);return k==="water"?0:k==="grass"&&YARDSNOW()||k==="dirt"&&YARDSNOW()?DUST.snow:DUST[k]||DUST.stone}
const tint=c=>{if(!playing||!theme.stone)return c;return C.setHex(theme.stone[2]).lerp(S_WHITE,.42).getHex()};
// n puffs from a body's feet. back: they trail behind the way it goes, otherwise all round
function dust(m,n,size,speed,back){const p=m.position,o=m.parent&&m.parent!==world?m.parent.position:{x:0,z:0},x=p.x+o.x,z=p.z+o.z;let c=under(x,z,p.y);if(!c)return;c=playing?tint(c):c;const y=p.y+.05,a0=m.rotation.y;
 for(let i=0;i<n;i++){const a=back!==undefined?back+PI+(random()-.5)*1.5:(i+random()*.6)/n*PI*2,v=speed*(.6+random()*.6),q=size*(.7+random()*.6);puff(c,x+sin(a)*.1,y+q*.25,z+cos(a)*.1,q,sin(a)*v,.25+random()*.3,cos(a)*v,.42+random()*.2)}}
// one foot down while running
function step(a,go){if(go<.55)return;const u=a.userData;dust(a,go>.95?2:1,.17+go*.07,.75,u.go??a.rotation.y)}
// ---------- an enemy goes down ----------
// thrown apart in its own two colours, whatever it is
const toneK=new Map();function tones(f){const key=(f.kind||f.type)+(theme.floor||"");if(toneK.has(key))return toneK.get(key);const by=new Map();
 f.m.traverse(o=>{if(!o.isMesh||!o.visible)return;const m=o.material,g=o.geometry;if(!m||!m.vertexColors&&m.color&&m.color.getHex()===0xffffff||Array.isArray(m)||m.side===T.BackSide||m.blending===T.AdditiveBlending)return;if(!g.boundingBox)g.computeBoundingBox();g.boundingBox.getSize(S);const big=S.x*S.y+S.y*S.z+S.x*S.z,k=o.scale;let c=m.color?m.color.getHex():0xffffff;
  if(m.vertexColors&&g.attributes.color){const q=g.attributes.color,i=q.count>>1;c=C.setRGB(q.getX(i),q.getY(i),q.getZ(i)).getHex()}C.setHex(c);by.set(c,(by.get(c)||0)+big*abs(k.x*k.y)*(min(C.r,C.g,C.b)>.72?.2:1))});
 const l=[...by].filter(([c])=>{C.setHex(c);return max(C.r,C.g,C.b)>.16}).sort((a,b)=>b[1]-a[1]).slice(0,3).map(q=>q[0]);while(l.length<3)l.push(l[0]??0xd8d2e6);toneK.set(key,l);return l}
function fall(f){const q=f.m.position,l=tones(f),k=min(1.8,(f.r||.4)/.4*(f.champ?1.25:1)),h=f.spec?f.spec.top:1.3,n=min(26,Math.round(13*k));
 for(let i=0;i<n;i++){const a=(i+random())/n*PI*2,v=(1.2+random()*2.3)*(.8+k*.3);bit(l[i%5===4?2:i%3?0:1],q.x+sin(a)*.12,.2+random()*h*.7,q.z+cos(a)*.12,(.08+random()*.11)*(.8+k*.25),sin(a)*v,1.8+random()*3,cos(a)*v,.5+random()*.3)}
 const pale=C.setHex(l[0]).lerp(S_WHITE,.72).getHex();for(let i=0;i<6;i++){const a=(i+random()*.5)/6*PI*2;puff(pale,q.x+sin(a)*.2*k,.16,q.z+cos(a)*.2*k,(.2+random()*.12)*(.7+k*.35),sin(a)*1.9*k,.5+random()*.5,cos(a)*1.9*k,.36+random()*.14)}}
// ---------- bars over hurt enemies ----------
// every bar in the room in one draw: a dark slanted frame, the pale part draining away, and light along the top like your own bar
let bars=null;const TOP=24;
function barMesh(){if(bars)return bars;const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.setAttribute("position",q.attributes.position);g.setAttribute("uv",q.attributes.uv);
 g.setAttribute("at",new T.InstancedBufferAttribute(new Float32Array(TOP*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute("val",new T.InstancedBufferAttribute(new Float32Array(TOP*4),4).setUsage(T.DynamicDrawUsage));
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,vertexShader:`attribute vec3 at;attribute vec4 val;varying vec2 v;varying vec4 k;
  void main(){v=uv;k=val;vec4 p=viewMatrix*vec4(at,1.);p.xy+=vec2(position.x*.86*val.w+position.y*.05,position.y*.2)*(1.+val.z*.22);gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec2 v;varying vec4 k;void main(){float W=4.3*k.w;vec2 p=vec2(v.x*W,v.y),d=min(p,vec2(W,1.)-p);float e=min(d.x,d.y);if(d.x+d.y<.16)discard;
   vec3 c=vec3(.045,.04,.1);if(e>.2){float x=(v.x*W-.2)/(W-.4);c=vec3(.17,.12,.3);if(x<k.y)c=vec3(1.,.93,.78);if(x<k.x)c=v.y>.62?vec3(1.,.58,.66):v.y>.34?vec3(1.,.31,.44):vec3(.76,.16,.36);c=mix(c,vec3(1.),k.z*.75);}
   gl_FragColor=vec4(c,1.);
   #include <encodings_fragment>
  }`}));m.frustumCulled=false;m.renderOrder=20;m.userData.fixed=true;g.instanceCount=0;return bars=m}
// l: [x, y, z, now, was, flash, width]
function drawBars(l){if(!l.length){if(bars&&bars.parent)bars.parent.remove(bars);return}const m=barMesh(),g=m.geometry,A=g.attributes.at,B=g.attributes.val,n=min(TOP,l.length);if(m.parent!==scene)scene.add(m);for(let i=0;i<n;i++){const q=l[i];A.setXYZ(i,q[0],q[1],q[2]);B.setXYZW(i,q[3],q[4],q[5],q[6])}A.needsUpdate=B.needsUpdate=true;g.instanceCount=n}
// ---------- the grain that everything liquid is drawn from ----------
// one small sheet that repeats: how near the seam between two cells, soft clouds, and one number for each cell
let grain=null;function sheet(){if(grain)return grain;const N=128,K=6,R=seeded(911),P=[],d=new Uint8Array(N*N*4),G=[];for(let i=0;i<K*K;i++)P.push([(i%K+.15+R()*.7)/K,(floor(i/K)+.15+R()*.7)/K,R()]);for(let i=0;i<64;i++)G.push(R());
 const soft=(x,y,n)=>{x*=n;y*=n;const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),q=(a,b)=>G[((b%n+n)%n*n+(a%n+n)%n)*7%64];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/N,y=j/N;let a=9,b=9,id=0;for(const[u,v,r]of P){let p=abs(x-u),q=abs(y-v);p=min(p,1-p);q=min(q,1-q);const l=hypot(p,q);if(l<a){b=a;a=l;id=r}else if(l<b)b=l}const o=(j*N+i)*4;d[o]=min(255,(b-a)*K*255);d[o+1]=(soft(x,y,4)*.6+soft(x,y,8)*.4)*255;d[o+2]=id*255;d[o+3]=255}
 grain=new T.DataTexture(d,N,N,T.RGBAFormat);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true;return grain}
// ---------- what lies in the pits ----------
// plates: crust or ice drifting apart. Without: a thick liquid with slow light in it. [deep, body, bright, white hot or foam, plates, their colour, their edge, glow on the floor round it]
const FILL={"":[0x123d2c,0x277f4c,0x4fbf72,0xc4f5c4,0,0,0,.26],mire:[0x1f3817,0x4a7628,0x7fa83a,0xdcf09a,0,0,0,.2],keep:[0x1e0f42,0x5529a4,0x8c50e0,0xe2c6ff,0,0,0,.38],deep:[0xb4300a,0xff6a1a,0xffab35,0xfff0a8,1,0x33120f,0x8a2a10,.5],peak:[0x1d4c80,0x3f8fce,0x8fd8ff,0xffffff,1,0xd3ecfb,0x9ccbe8,.2]};
let brew=null;function brewMat(){if(brew)return brew;const u={...T.UniformsUtils.clone(T.UniformsLib.fog),t:now,grain:{value:sheet()},plates:{value:0},glow:{value:0},dim:{value:new T.Color(1,1,1)}};for(const k of["c0","c1","c2","c3","p0","p1"])u[k]={value:new T.Color()};
 brew=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,fog:true,vertexShader:`attribute vec4 side;attribute vec4 nook;attribute vec3 cell;varying vec4 s,n;varying vec3 q;varying vec2 w;
  #include <fog_pars_vertex>
  void main(){s=side;n=nook;q=cell;vec4 a=modelMatrix*vec4(position,1.);w=a.xz;vec4 mvPosition=viewMatrix*a;gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,fragmentShader:`uniform sampler2D grain;uniform float t,plates,glow;uniform vec3 c0,c1,c2,c3,p0,p1,dim;varying vec4 s,n;varying vec3 q;varying vec2 w;
  #include <common>
  #include <fog_pars_fragment>
  void main(){vec2 c=q.xy;vec3 o;float al=1.;
   if(q.z>.5){float g=texture2D(grain,w*.1+t*.02).g,k=max(0.,1.-c.x);k*=k;gl_FragColor=vec4(c2,k*glow*(.72+.4*g+.12*sin(t*1.7)));}
   else{float e=1.;e=mix(e,min(e,1.-c.x),s.x);e=mix(e,min(e,c.x),s.y);e=mix(e,min(e,1.-c.y),s.z);e=mix(e,min(e,c.y),s.w);
    e=mix(e,min(e,length(vec2(1.,1.)-c)),n.x);e=mix(e,min(e,length(vec2(0.,1.)-c)),n.y);e=mix(e,min(e,length(vec2(1.,0.)-c)),n.z);e=mix(e,min(e,length(c)),n.w);
    float a=texture2D(grain,w*.13+vec2(t*.013,-t*.009)).g,b=texture2D(grain,w*.21-vec2(t*.011,t*.017)).g,wob=(a-.5)*.12;
    vec4 k=texture2D(grain,w*(plates>.5?.115:.17)+vec2(a,b)*(plates>.5?.05:.13)+t*vec2(.006,.004));
    float h=a*.55+b*.6+.1*sin(t*.9+w.x*1.3+w.y);
    o=mix(c0,c1,smoothstep(.36,.42,h));o=mix(o,mix(c1,c2,plates>.5?1.:.6),smoothstep(plates>.5?.62:.68,plates>.5?.66:.71,h));
    if(plates>.5){o=mix(o,c3,smoothstep(.74,.77,h));float gap=.17+.16*a+.07*sin(t*.6+k.b*20.),z=min(k.r,(e-.1)*1.6),up=smoothstep(gap,gap+.03,z)*step(.3,k.b);vec3 p=mix(p1,p0,smoothstep(gap+.07,gap+.1,z));p*=.86+.28*step(.55,fract(k.b*7.));o=mix(o,p,up);
     o=mix(o,c3,(1.-smoothstep(.05,.07,e+wob*.6))*.9);}
    else{float line=1.-smoothstep(.07,.1,k.r+(b-.5)*.1);o=mix(o,c2,line*.75);float r=fract(k.b*13.+t*(.16+k.b*.12)),bub=step(.8,k.b)*smoothstep(.62,.66,k.r)*step(r,.5);o=mix(o,c3,bub*.8);
     float foam=e+wob+.03*sin(t*1.4+w.x*3.+w.y*2.);o=mix(o,c3,1.-smoothstep(.075,.09,foam));o=mix(o,c2,(1.-smoothstep(.15,.17,foam))*step(.09,foam)*.55);al=.94;}
    gl_FragColor=vec4(o,al);}
   gl_FragColor.rgb*=dim;${END}}`});brew.color=u.dim.value;
 // rooms you have left are dimmed with a darker copy of each paint: this one shares everything but how dark it is
 brew.clone=()=>{const d=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:true,vertexShader:brew.vertexShader,fragmentShader:brew.fragmentShader});d.uniforms={...u,dim:{value:brew.color.clone()}};d.color=d.uniforms.dim.value;return d};return brew}
// the look of a dungeon goes on when a run starts, so one paint does for all of them
function paint(){const m=brewMat().uniforms,f=FILL[theme.look||""]||FILL[""];["c0","c1","c2","c3"].forEach((k,i)=>m[k].value.setHex(f[i]));m.plates.value=f[4];m.p0.value.setHex(f[5]);m.p1.value.setHex(f[6]);m.glow.value=f[7]}
// at(x, z): what stands on that square. cells: every square of the pit
function pit(cells,at){paint();const P=[],A=[],B=[],K=[],I=[];const quad=(l,side,nook)=>{const o=P.length/3;for(const[x,y,z,u,v,h]of l){P.push(x,y,z);A.push(...side);B.push(...nook);K.push(u,v,h)}I.push(o,o+1,o+2,o+2,o+1,o+3)},is=(x,z)=>at(x,z)===2;
 for(const[x,z]of cells){const e=is(x+1,z)?0:1,w=is(x-1,z)?0:1,s=is(x,z+1)?0:1,n=is(x,z-1)?0:1,k=(a,b,dx,dz)=>!a&&!b&&!is(x+dx,z+dz)?1:0,y=-.15,a=x-.5,b=x+.5,c=z-.5,d=z+.5;
  quad([[a,y,c,0,0,0],[a,y,d,0,1,0],[b,y,c,1,0,0],[b,y,d,1,1,0]],[e,w,s,n],[k(e,s,1,1),k(w,s,-1,1),k(e,n,1,-1),k(w,n,-1,-1)]);
  // light on the floor round it, softer the further out
  const Y=.032,G=1.05,no=[0,0,0,0],free=(X,Z)=>at(X,Z)===1;if(e&&free(x+1,z))quad([[b,Y,d,0,0,1],[b+G,Y,d,1,0,1],[b,Y,c,0,0,1],[b+G,Y,c,1,0,1]],no,no);if(w&&free(x-1,z))quad([[a,Y,c,0,0,1],[a-G,Y,c,1,0,1],[a,Y,d,0,0,1],[a-G,Y,d,1,0,1]],no,no);
  if(s&&free(x,z+1))quad([[a,Y,d,0,0,1],[a,Y,d+G,1,0,1],[b,Y,d,0,0,1],[b,Y,d+G,1,0,1]],no,no);if(n&&free(x,z-1))quad([[b,Y,c,0,0,1],[b,Y,c-G,1,0,1],[a,Y,c,0,0,1],[a,Y,c-G,1,0,1]],no,no);
  for(const[i,j,f]of[[1,1,e&&s],[-1,1,w&&s],[1,-1,e&&n],[-1,-1,w&&n]])if(f&&free(x+i,z)&&free(x,z+j)){const X=x+i*.5,Z=z+j*.5,o=P.length/3;P.push(X,Y,Z);A.push(...no);B.push(...no);K.push(0,0,1);for(let q=0;q<=4;q++){const t=q/4*PI/2;P.push(X+i*cos(t)*G,Y,Z+j*sin(t)*G);A.push(...no);B.push(...no);K.push(1,0,1);if(q)i*j>0?I.push(o,o+q+1,o+q):I.push(o,o+q,o+q+1)}}}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("side",new T.Float32BufferAttribute(A,4));g.setAttribute("nook",new T.Float32BufferAttribute(B,4));g.setAttribute("cell",new T.Float32BufferAttribute(K,3));g.setIndex(I);const m=new T.Mesh(g,brewMat());m.renderOrder=1;return m}
// ---------- open water ----------
// ponds, the bog and the lake in Graveholt: lit like before, with ripples that drift and foam where it meets the land (shore: how deep it is there)
// the moon or a low sun lays a broken path of light on the water towards itself. moon: which way it stands, and how strong
const moon={value:new T.Vector3()},moonC={value:new T.Color()};
function water(hex,emissive,opacity,foam){const m=new T.MeshLambertMaterial({map:sheet(),color:hex,emissive,transparent:true,opacity,depthWrite:false});m.onBeforeCompile=s=>{s.uniforms.t=now;s.uniforms.moon=moon;s.uniforms.moonC=moonC;s.vertexShader=(foam?"attribute float shore;varying float sh;varying vec3 seen;\n":"")+s.vertexShader.replace("#include <begin_vertex>",(foam?"sh=shore;seen=(vec4((modelViewMatrix*vec4(position,1.)).xyz,0.)*viewMatrix).xyz;\n":"")+"#include <begin_vertex>");
  s.fragmentShader="uniform float t;"+(foam?"uniform vec3 moon,moonC;varying float sh;varying vec3 seen;float glit=0.;":"")+"\n"+s.fragmentShader.replace("#include <tonemapping_fragment>",(foam?"gl_FragColor.rgb+=moonC*glit;gl_FragColor.a=max(gl_FragColor.a,min(1.,glit));\n":"")+"#include <tonemapping_fragment>").replace("#include <map_fragment>",`{float a=texture2D(map,vUv*.31+vec2(t*.012,-t*.008)).g,b=texture2D(map,vUv*.47-vec2(t*.01,t*.013)).g;vec4 k=texture2D(map,vUv*.62+vec2(a,b)*.2+t*vec2(.007,.005));
   float line=1.-smoothstep(.05,.09,k.r+(a-.5)*.16),h=a*.5+b*.5;diffuseColor.rgb*=.78+.2*smoothstep(.44,.48,h)+.16*smoothstep(.58,.61,h);${foam?"diffuseColor.rgb*=mix(vec3(.86,.95,1.),vec3(.34,.56,.8),smoothstep(.06,.62,sh+(a-.5)*.12));":""}diffuseColor.rgb+=vec3(.5,.62,.66)*line*.42*smoothstep(.4,.55,b);
   float wink=step(.86,k.b)*smoothstep(.72,.78,k.r)*smoothstep(.55,1.,sin(t*1.3+k.b*60.));diffuseColor.rgb+=wink*.6;
   ${foam?"float q=sh+(a-.5)*.09+.018*sin(t*1.1+vUv.x*9.+vUv.y*7.),f=(1.-smoothstep(.034,.046,q))+.45*(1.-smoothstep(.009,.016,abs(q-.095)));f*=step(-.04,sh);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.98,1.),min(1.,f)*.85);diffuseColor.a=mix(diffuseColor.a,.95,min(1.,f)*.8);if(moon.z>.01){vec2 d=normalize(seen.xz);float al=dot(d,moon.xy)+(a-.5)*.05,far=length(seen.xz);vec2 w=vec2(dot(vUv,vec2(-moon.y,moon.x))*.8,dot(vUv,moon.xy)*3.4)+(vec2(b,a)-.5)*.3;float g=texture2D(map,w+t*vec2(.012,.03)).g,g2=texture2D(map,w*1.7-t*vec2(.015,.02)).g;glit=moon.z*(smoothstep(.93,1.,al)*.12+smoothstep(.95,.995,al)*.8*smoothstep(.54,.57,g*.55+g2*.45))*smoothstep(.02,.12,sh)*smoothstep(3.,7.,far);}":""}}`)};m.customProgramCacheKey=()=>"water"+(foam?1:0);return m}
// a round sheet of water that knows how deep it is. deep(x, z): how far down the ground lies
function lake(r,X,Z,deep,gap=.8,rim){const N=rim?rim.length:max(20,Math.round(r*4.4)),L=Math.ceil(r/gap),P=[0,0,0],U=[X/4,Z/4],D=[deep(X,Z)],n=[0,1,0],I=[];for(let j=1;j<=L;j++)for(let i=0;i<N;i++){const a=i/N*PI*2,q=j/L*(rim?1:r),x=(rim?rim[i][0]-X:cos(a))*q,z=(rim?rim[i][1]-Z:sin(a))*q;P.push(rim?x+X:x,0,rim?z+Z:z);n.push(0,1,0);U.push((x+X)/4,(z+Z)/4);D.push(deep(x+X,z+Z));const k=1+(j-1)*N+i,l=1+(j-1)*N+(i+1)%N;if(j===1)I.push(0,l,k);else I.push(k-N,l,k,k-N,l-N,l)}
 if(rim){P[0]=X;P[2]=Z}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(n,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setAttribute("shore",new T.Float32BufferAttribute(D,1));g.setIndex(I);return g}
// ---------- lanterns ----------
// many boxes as one solid piece. [w, h, d, x, y, z, colour, turn]
function boxes(l){const P=[],N=[],K=[],I=[],b=new T.BoxGeometry(1,1,1),p=b.attributes.position,n=b.attributes.normal,ix=b.index.array;for(const[w,h,d,x,y,z,c,r=0]of l){const o=P.length/3,s=sin(r),e=cos(r);C.setHex(c);for(let i=0;i<p.count;i++){const X=p.getX(i)*w,Z=p.getZ(i)*d,u=n.getX(i),v=n.getZ(i);P.push(x+X*e+Z*s,y+p.getY(i)*h,z-X*s+Z*e);N.push(u*e+v*s,n.getY(i),-u*s+v*e);K.push(C.r,C.g,C.b)}for(const i of ix)I.push(o+i)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("color",new T.Float32BufferAttribute(K,3));g.setIndex(I);return g}
let fireM=null;
// one flame: a tall tongue, two small ones beside it and two sparks of fire that come loose at the top. Every flame has the same number of corners.
// The skin is coloured by which way it faces the eye, so it has a pale heart and a deep edge from wherever you look
const TONGUE=[[0,.02],[.07,.72],[.18,1],[.33,.94],[.5,.68],[.68,.4],[.85,.18],[1,0]];
// l: [x, y, z, size, colour]
function flameGeo(l){const P=[],N=[],K=[],B=[],I=[],n=8;l.forEach(([x,y,z,k,hue],q)=>{C.setHex(hue);const add_=(p,m,b)=>{P.push(...p);N.push(...m);K.push(C.r,C.g,C.b);B.push(...b)};
  [[0,0,.16,.62,0],[.095,.05,.085,.33,2.1],[-.1,.03,.078,.28,4.3]].forEach(([X,Z,r,h,ph],i)=>{const o=P.length/3,a0=q*1.7,X1=X*cos(a0)-Z*sin(a0),Z1=X*sin(a0)+Z*cos(a0);TONGUE.forEach(([v,w],j)=>{const[v0,w0]=TONGUE[max(0,j-1)],[v1,w1]=TONGUE[min(TONGUE.length-1,j+1)],ny=(w0-w1)*r,nr=(v1-v0)*h,d=hypot(ny,nr);for(let t=0;t<n;t++){const a=t/n*PI*2;add_([x+(X1+cos(a)*r*w)*k,y+v*h*k,z+(Z1+sin(a)*r*w)*k],[cos(a)*nr/d,ny/d,sin(a)*nr/d],[v*(i?.62:1),ph+q*2.7,0,k])}});
   for(let j=0;j<TONGUE.length-1;j++)for(let t=0;t<n;t++){const a=o+j*n+t,b=o+j*n+(t+1)%n;I.push(a,a+n,b,b,a+n,b+n)}});
  for(const ph of[.1,.6]){const o=P.length/3;for(const m of[[1,0,0],[0,0,1],[-1,0,0],[0,0,-1],[0,1.5,0],[0,-1,0]])add_([x,y+.42*k,z],m,[1,ph+q*.37,1,k]);for(let t=0;t<4;t++)I.push(o+t,o+4,o+(t+1)%4,o+t,o+(t+1)%4,o+5)}});
 const g=new T.BufferGeometry();for(const[m,v,c]of[["position",P,3],["normal",N,3],["color",K,3],["burn",B,4]])g.setAttribute(m,new T.Float32BufferAttribute(v,c));g.setIndex(I);return g}
const ease={value:1};
function flameMat(){if(fireM)return fireM;fireM=new T.MeshBasicMaterial({vertexColors:true});fireM.onBeforeCompile=s=>{s.uniforms.t=now;s.uniforms.ease=ease;s.vertexShader="attribute vec4 burn;uniform float t,ease;varying vec3 fN,fV;varying float fH;\n"+s.vertexShader.replace("#include <begin_vertex>",`vec3 transformed=position;fH=burn.x;{float p=burn.y,h=burn.x,k=burn.w;
   if(burn.z<.5){float q=h*h*k*ease;transformed.x+=(sin(t*5.3+p-h*3.2)*.075+sin(t*11.7+p*2.3-h*5.)*.035)*q;transformed.z+=(cos(t*4.6+p*1.3-h*3.)*.06+sin(t*9.4+p-h*4.)*.03)*q;transformed.y+=(.075*sin(t*8.3+p)+.05*sin(t*15.1+p*3.))*q;}
   else{float f=fract(t*.8+p);transformed+=normal*.042*k*smoothstep(0.,.2,f)*(1.-f)+vec3(sin(t*4.+p*9.)*.06*f,.12+.42*f,cos(t*3.3+p*7.)*.05*f)*k;}}
  fN=normalMatrix*normal;`).replace("#include <project_vertex>","#include <project_vertex>\nfV=-mvPosition.xyz;");
  s.fragmentShader="varying vec3 fN,fV;varying float fH;\n"+s.fragmentShader.replace("#include <color_fragment>",`{float f=abs(dot(normalize(fN),normalize(fV)))+.42*(.3-fH),lum=max(vColor.r,max(vColor.g,vColor.b));vec3 hot=mix(vColor,vec3(1.,.95,.74)*lum,.55),deep=vColor*mix(vec3(1.),vColor/max(lum,.001),.75);
   vec3 c=mix(deep,vColor,smoothstep(.42,.5,f));c=mix(c,hot,smoothstep(.68,.76,f));c=mix(c,mix(vColor,vec3(1.,.985,.93)*lum,.88),smoothstep(.9,.97,f));diffuseColor.rgb*=c;}`)};fireM.customProgramCacheKey=()=>"flame";return fireM}
// flames that stand by themselves: one draw for all in the list
function flames(l){const m=new T.Mesh(flameGeo(l),flameMat());m.userData.glow=true;m.userData.tops=[];return m}
// spots: [x, z]. An iron basket on a stone foot, and the fire in it
function lanterns(spots,hue){const g=new T.Group();if(!spots.length){g.add(new T.Group(),new T.Group());return g}
 NATURE.pour(spots.map(([x,z],i)=>NATURE.one("basket",theme.look||"ruins",x,z,1,i*.9)),g);const m=flames(spots.map(([x,z])=>[x,.72,z,1.02,hue]));m.userData.glow=false;g.add(m);return g}
// everything that needs a moment to get ready is made while the dungeon loads
function warm(){many("chip");many("puff");barMesh();brewMat()}
return{moon,moonC,bit,puff,burst,dust,step,fall,tick,clear,drawBars,pit,paint,water,lake,lanterns,flames,boxes,warm,under,_:{kinds,FILL,tones}}})();
