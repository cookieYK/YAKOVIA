// The last hall under Gravemoor: pale floors that hang over a deep nothing, held by old bones. One great hall and three wings, each with its own light, its own trick and its own keeper.
// Everything that is only true down there is in this file. It stays shut until HALL.open says otherwise
"use strict";
window.HALL=(()=>{const T=THREE,{sin,cos,abs,PI,max,min,hypot,pow,atan2,floor,random}=Math,TAU=PI*2,k01=v=>max(0,min(1,v)),sm=k=>(k=k01(k))*k*(3-2*k),lerp=(a,b,k)=>a+(b-a)*k;
const K=NATURE.kit,{shape,skin,side,limb,hew,block,stoneCol,rgb,mix,dim}=K,time={value:0};
// the light of the hall itself, and of each wing. 0: gold, 1: blue, 2: red
const HUE=[0xffc65a,0x62b8ff,0xff5f42],CALM=0xbfe8dc,IVORY=[0x5e5468,0xa79a9c,0xe8dcc8],DEEP=[0x1a1430,0x3a2c58,0x6a5a86];
LAIRS.crypt={name:"The Hollow Hall",shaped:true,plan:true,x:-4.1,hp:9,xp:.37,treasure:3,speed:1.15,extra:1,open:true,hard:true,iron:true,look:"abyss",lair:"bones",styles:["melee"],bossHp:9,
 links:[],bossAt:0,size:[8,10],tell:"One hall and three wings, over nothing at all. Each wing has a keeper. When all three have fallen, something wakes.",
 floors:{0:"The hollow hall"},floor:"abyss",lamp:CALM,stone:[0xa2979a,0x8d8390,0xb8aba4,0x776d7e],moss:0x8a7ab0,sky:0x0d0a1e,slime:[0xe8dcc8,0x9fd8ff],flesh:0xd9ccb0,boss:"? ? ?",
 pool:[0x3a7fd0,.8,"#3a6ab0",0x140f2c,0x9ff0ff]};
// ---------- the way it is laid out: always the same bones, with the wings in another order each time ----------
const WAYS=[[-1,0],[0,1],[1,0]];
function plan(){const list=[],at=new Map(),add=(x,y,from,o)=>{const r={x,y,floor:0,type:"path",done:false,doors:[null,null,null,null],deep:from?from.deep+1:0,...o};at.set(x+","+y,r);list.push(r);if(from){const d=DIRS.findIndex(([a,b])=>from.x+a===x&&from.y+b===y);from.doors[d]=r;r.doors[(d+2)%4]=from}return r};
 const root=add(0,0,null,{type:"start",hall:true,form:"dais"}),order=[0,1,2];for(let i=3;i-->1;){const j=rand(i+1);[order[i],order[j]]=[order[j],order[i]]}
 const FORMS=[["octagon","pillars","twin"],["cave","ring","bend"],["hall","cross","tee"]],spare=[];
 WAYS.forEach(([dx,dy],i)=>{const wing=order[i],s=rand(2)?1:-1,sx=dy?s:0,sy=dx?s:0,f=FORMS[wing];const a=add(dx,dy,root,{type:"slime2",wing,form:f[0]}),b=add(2*dx,2*dy,a,{type:"zombie",wing,form:f[1],mid:true}),c=add(2*dx+sx,2*dy+sy,b,{type:"zombie2",wing,form:f[2]});
  add(dx?3*dx:2*sx,dy?3*dy:2*sy,c,{type:"zombie2",wing,guard:true,form:"court"});spare.push([2*dx-sx,2*dy-sy,b,wing])});
 for(let i=3;i-->1;){const j=rand(i+1);[spare[i],spare[j]]=[spare[j],spare[i]]}for(const[x,y,b,wing]of spare.slice(0,rnd()<.4?2:rnd()<.5?1:3))add(x,y,b,{type:"chest",wing,form:"octagon"});return list}
// shapes that are only used here. The hall is cut off straight at the back, where something has its hands on the edge
function carve_(r,kind,{oct,box}){if(kind==="dais"){oct(7,7,4);box(-7,7,-7,-6,0)}if(kind==="court"){oct(7,7,3);for(const x of[-1,1])for(const z of[-1,1])box(x*7,x*6,z*2,z*3,0)}}
// ---------- pieces of bone ----------
const bone=(p,n,c=.5)=>{const L=rgb(IVORY[0]),M=rgb(IVORY[1]),H=rgb(IVORY[2]),v=k01(.34+n[1]*.42+n[2]*.16+c*.3);return v<.5?mix(L,M,v*2):mix(M,H,(v-.5)*2)};
// a long curved bone, thick at the root. pts: [x, y, z, how thick]
const tusk=(s,pts,sides=7)=>limb(s,pts,sides,(k,i,a)=>{const v=.42+.38*k+.18*sin(a);return v<.5?mix(rgb(DEEP[2]),rgb(IVORY[1]),k01(v*2)):mix(rgb(IVORY[1]),rgb(IVORY[2]),k01((v-.5)*2))});
const bend=(a,b,c,r0,r1,n=6)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1],u*u*a[2]+2*u*t*b[2]+t*t*c[2],lerp(r0,r1,pow(t,1.3))]});
NATURE.KIND.tusk=(R,look)=>{const s=shape(),h=look==="tall"?1.5:.9;tusk(s,bend([0,-.12,0],[.12+R()*.1,h*.55,.02],[-.08+R()*.08,h,.05],.13,.015));return[s]};
NATURE.KIND.shards=R=>{const s=shape(),g=shape();for(let i=0;i<5;i++){const a=i*1.257+R(),q=i?.2+R()*.12:0,h=i?.22+R()*.28:.62;K.shard(i%2?s:g,[cos(a)*q,-.04,sin(a)*q],h,.075,[cos(a)*.35*(i?1:0),1,sin(a)*.35*(i?1:0)],a,i%2?[0x3a5a86,0x86b8dc,0xe8faff]:[0x5fd0e8,0xa8f4ff,0xffffff],R)}return[s,g]};
// ---------- the edge of a floor, and all that hangs under it ----------
function outline(v){const next=new Map(),put=(a,b,n)=>{const k=a.join();(next.get(k)||next.set(k,[]).get(k)).push({a,b,n})};for(let x=-9;x<=9;x++)for(let z=-9;z<=9;z++){if(!v(x,z))continue;const l=x-.5,r=x+.5,t=z-.5,b=z+.5;if(!v(x,z-1))put([l,t],[r,t],[0,-1]);if(!v(x+1,z))put([r,t],[r,b],[1,0]);if(!v(x,z+1))put([r,b],[l,b],[0,1]);if(!v(x-1,z))put([l,b],[l,t],[-1,0])}
 const loops=[];for(const[,l]of next)while(l.length){let e=l.pop();const loop=[e];for(;;){const q=next.get(e.b.join());if(!q||!q.length)break;e=q.pop();loop.push(e)}loops.push(loop)}return loops}
// steps along a slant are filled in, so a round floor looks round
function smooth_(r,loop){const n=loop.length,c=[];loop.forEach((e,i)=>{const o=loop[(i+n-1)%n];if(o.n[0]!==e.n[0]||o.n[1]!==e.n[1])c.push({x:e.a[0],z:e.a[1],turn:o.n[0]*e.n[1]-o.n[1]*e.n[0]})});const m=c.length,len=(p,q)=>abs(p.x-q.x)+abs(p.z-q.z),door=q=>{for(const a of[-.5,.5])for(const b of[-.5,.5])if(cellOf(r,q.x+a,q.z+b)===4)return true;return abs(q.x)>8||abs(q.z)>8};
 return c.filter((q,i)=>{const p=c[(i+m-1)%m],o=c[(i+1)%m];if(m<5||q.turn>0||p.turn<0||o.turn<0||len(p,q)>2||len(q,o)>2||door(q))return true;r.fill.push([p,q,o]);return false})}
function shell(r,R){r.fill=[];const s=shape(),v=(x,z)=>cellOf(r,x,z)>0,E=8.99,rim=stoneCol(...IVORY,.3),cols=[rgb(0xd2c6b8),rgb(0xa0929c),rgb(0x66558a),rgb(0x3f3280),rgb(0x2a3f86)],clampE=q=>max(-9,min(9,q));
 for(const loop of outline(v)){const C=smooth_(r,loop),P=[];C.forEach((p,i)=>{const o=C[(i+1)%C.length],l=hypot(o.x-p.x,o.z-p.z),k=max(1,Math.round(l)),n=[(o.z-p.z)/l,-(o.x-p.x)/l];for(let j=0;j<k;j++)P.push({x:lerp(p.x,o.x,j/k),z:lerp(p.z,o.z,j/k),n,l:l/k,out:abs(p.x)>E&&abs(o.x)>E||abs(p.z)>E&&abs(o.z)>E,j:[R(),R(),R(),R()]})});
  const n=P.length;P.forEach((q,i)=>{const o=P[(i+n-1)%n],x=o.n[0]+q.n[0],z=o.n[1]+q.n[1],l=max(.8,(x*x+z*z)/2);q.nx=x/l;q.nz=z/l;q.edge=abs(q.x)>E||abs(q.z)>E});
  const lay=[[0,.0],[-.2,.13],[-.62,.03],[-1.5,-.42],[-3.1,-1.05]],pt=(q,j)=>{const[y,o]=lay[j],w=q.j[max(0,j-1)],off=q.edge?min(0,o):o+(j>1?(w-.5)*.42*(j-1)*.7:(j?(w-.5)*.07:0)),d=y+(j>1?-(w*w)*[0,0,.5,1.4,2.6][j]:0);return[clampE(q.x+q.nx*off),d,clampE(q.z+q.nz*off)]};
  P.forEach((q,i)=>{const o=P[(i+1)%n];for(let j=0;j<4;j++){const a=pt(q,j),b=pt(q,j+1),c=pt(o,j+1),d=pt(o,j),f=(p,m)=>{const y=k01((-p[1])/3.6),k=min(3.99,y<.06?y/.06:1+3*pow((y-.06)/.94,.6)),i0=floor(k),base=mix(cols[i0],cols[min(4,i0+1)],k-i0),l=.72+.28*k01(m[1]+.4)+.16*m[0]+.2*max(0,m[2]);return dim(base,l)};side(s,[d,c,b],f);side(s,[d,b,a],f)}
   // a low worn kerb along it, with a stone missing here and there
   if(q.out)return;const k=R(),mx=(q.x+o.x)/2+q.n[0]*.03,mz=(q.z+o.z)/2+q.n[1]*.03,h=k<.08?0:k<.2?.07:.12+R()*.06;if(h)block(s,hew([q.l*.485,h,.13+R()*.03],R,{cuts:2,bevel:.045}),[mx+(R()-.5)*.03,h*.8,mz+(R()-.5)*.03],atan2(q.n[0],q.n[1])+(R()-.5)*.06,rim,[(R()-.5)*.06,(R()-.5)*.05])})}
 if(r.fill.length){const p=[],uv=[];for(const tri of r.fill){const[a,b,c]=tri,flip=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x)>0;for(const q of flip?[a,c,b]:[a,b,c]){p.push(q.x,0,q.z);uv.push(q.x/9,-q.z/9)}}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();const m=new T.Mesh(g,flagstones(theme.floor));m.receiveShadow=true;r.g.add(m)}
 return s}
// the great bones that hold it: up from under the edge and over. North and the sides tall, the near side only a stump, so nothing stands in front of you
function ribs(r,R,s){const got=[];const l=r.edges.filter(q=>r.mouth.every((k,d)=>!k||hypot(q[0]-DIRS[d][0]*k,q[1]-DIRS[d][1]*k)>2.6));for(const[x,z]of l){const d=DIRS.find(([a,b])=>!cellOf(r,x+a,z+b));if(!d||got.some(q=>hypot(q[0]-x,q[1]-z)<3.4)||r.hall&&d[1]<0||(R()<.25))continue;got.push([x,z]);const[a,b]=d,X=x+a*.5,Z=z+b*.5,h=b>0?.35:1.7+R()*.9,o=(q,y,t=0)=>[X+a*q+b*t,y,Z+b*q+a*t],t=(R()-.5)*.5;tusk(s,bend(o(-.5,-1.9),o(1.15,-.1+h*.2,t*.4),o(b>0?.5:.12,h,t),.23,b>0?.09:.03,8),8)}
 // two of them meet over each way out
 DIRS.forEach(([a,b],d)=>{if(!r.doors[d])return;const k=r.mouth[d]+.75,low=b>0,H=low?.8:2.35;for(const e of[-1,1]){const o=(q,y,w=0)=>b?[q*e,y,b*k+w]:[a*k+w,y,q*e];tusk(s,bend(o(1.35,-.9),o(2.5,H*.75),o(low?1.35:.12,H),.22,low?.06:.045,8),8);for(let i=0;i<2;i++){const w=.32+i*.2;block(s,hew([.2-.04*i,.11,.2-.04*i],R,{cuts:2,bevel:.04}),o(1.72,.1+i*.2),R(),(m,p)=>bone(p,m,.7))}}})}
// ---------- the nothing underneath: slow light turning far below ----------
let mist=null;function deep(){if(mist)return mist;const m=mist=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:{time,shift:{value:new T.Vector2()},tint:{value:new T.Color(CALM)},on:{value:0},sky:{value:new T.Color(LAIRS.crypt.sky)}},fog:false,toneMapped:false,depthWrite:false,
  vertexShader:"varying vec3 w;varying vec3 e;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;e=cameraPosition;gl_Position=projectionMatrix*viewMatrix*p;}",
  fragmentShader:`uniform float time,on;uniform vec2 shift;uniform vec3 tint,sky;varying vec3 w,e;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=(w.xz-shift)*.085;float a=n(p*1.1+vec2(time*.02,0.)),b=n(p*2.1+vec2(a*2.4,-time*.028));float c=n(p*4.3+vec2(b*2.2-time*.02,a*2.));float k=smoothstep(.28,.95,a*.5+b*.45+c*.18);
   vec3 col=mix(vec3(.035,.022,.095),vec3(.17,.10,.40),smoothstep(.05,.75,k));col=mix(col,mix(vec3(.13,.52,.60),tint,.3),smoothstep(.5,.86,b*.5+c*.25+a*.25)*.62);
   // small lights, very far down
   vec2 g=(w.xz-shift)*.7,i=floor(g);float s=h(i),d=length(fract(g)-.5-.3*(vec2(h(i+3.),h(i+7.))-.5));col+=step(.93,s)*smoothstep(.12,.0,d)*(.5+.5*sin(time*(.6+s)+s*90.))*vec3(.55,.8,.85);
   float far=length(w.xz-e.xz);col=mix(col,sky,smoothstep(26.,70.,far));gl_FragColor=vec4(col,1.);}`}));m.rotation.x=-PI/2;m.scale.set(220,220,1);m.renderOrder=-5;m.frustumCulled=false;return m}
// ---------- the floor: pale slabs with fine lines of light run into the cracks ----------
LAIR_FLOOR.abyss=[36,11,50];LAIR_FLOOR.abyss_b=[36,11,50];FLOOR_SPOTS.abyss=[14,[262,18,30]];FLOOR_SPOTS.abyss_b=[14,[262,18,28]];
function paintFloor(g,kind,R,S){g.save();g.lineCap="round";const all=(f)=>{for(const X of[-S,0,S])for(const Y of[-S,0,S]){g.save();g.translate(X,Y);f();g.restore()}};
 for(let i=0;i<5;i++){const P=[];let x=R()*S,y=R()*S,a=R()*TAU;P.push([x,y]);for(let k=0;k<9;k++){a+=(R()-.5)*1.5;const l=22+R()*34;x+=cos(a)*l;y+=sin(a)*l;P.push([x,y])}for(const[w,c]of[[13,"rgba(120,226,232,.10)"],[5,"rgba(60,44,92,.55)"],[2,"rgba(170,240,244,.6)"]])all(()=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();P.forEach(([u,v],j)=>j?g.lineTo(u,v):g.moveTo(u,v));g.stroke()})}g.restore()}
// ---------- what lies about, along the edge and against it ----------
LAIR_EDGE.abyss=(R,k,px,pz,n)=>{const lay=(a,b,g)=>NATURE.set(a,b,px,pz,g,...turnAt(px,pz));if(k<.1){burnDice(R,2);lay("shards","x",1);halo(px,.35,pz,0x8ff0ff,.8,.25)}else if(k<.24){burnDice(R,2);lay("bones",k<.17?"skull":"x",1.15)}else if(k<.31)lay("vertebra","x",.62);else if(k<.4)lay("candles","x",1.15),halo(px,.3,pz,theme.lamp,.6,.4);else if(k<.5)lay("tusk","x",.55)};
LAIR_WALL.abyss=()=>{};LAIR_POOL.abyss=()=>{};
// a column of stacked back bones on a round foot, and floor under it
LAIR_POST.abyss=(R,x,z)=>{const n=3+(R()*2|0);lit(.01,.01,.01,x,-.3,z,0);NATURE.set("column","n"+n,x,z,1,(R(),0),R()*4|0)};
NATURE.KIND.column=(R,look)=>{const s=shape(),n=+look[1],col=stoneCol(...IVORY,.4);block(s,hew([.54,.07,.54],R,{cuts:0,bevel:.02}),[0,-.055,0],0,col);block(s,hew([.45,.12,.45],R,{cuts:3,bevel:.05}),[0,.1,0],R(),col);let y=.2,t=R();for(let i=0;i<n;i++){const w=.3-.015*i+R()*.03,h=.2+R()*.03,X=(R()-.5)*.07,Z=(R()-.5)*.07;skin(s,6,10,(j,q)=>{const a=-q/10*TAU,k=[0,.86,1,.74,1,.86,0][j],yy=[0,.0,.05,.5,.95,1,1][j]*h*2;return[[X+cos(a)*w*k,y+yy,Z+sin(a)*w*k],m=>bone([0,yy,0],m,.3+.3*i/n)]});for(const e of[0,1,2]){const a=t+e*2.094;limb(s,[[X+cos(a)*w*.8,y+h*1.1,Z+sin(a)*w*.8,.075],[X+cos(a)*(w+.16),y+h*1.35,Z+sin(a)*(w+.16),.05],[X+cos(a)*(w+.24),y+h*1.1,Z+sin(a)*(w+.24),.02]],6,(k,i_,b)=>bone([0,0,0],[0,sin(b),0],.5))}y+=h*2+.015;t+=.35}return[s]};

function frame(r,R){const s=shell(r,R);ribs(r,R,s);const a={p:new Float32Array(s.p),n:new Float32Array(s.n),c:Uint8Array.from(s.c,v=>Math.round(v*255)),s:new Float32Array(s.s),ix:s.ix,top:0};NATURE.put([a,null],0,0,0)}
// each wing has its own light, from the lamps down to what your blows throw up
function tint(r){const c=r&&r.wing!==undefined?HUE[r.wing]:CALM;theme.lamp=c;if(mist)mist.material.uniforms.tint.value.setHex(c)}
// ---------- the seal in the middle of the hall: a quarter for each wing, and the last one for what is behind it ----------
let seal=null;const wingOf=(dx,dy)=>{const r=rooms.find(r=>r.x===dx&&r.y===dy&&r.wing!==undefined);return r?r.wing:0},beaten=w=>rooms.some(r=>r.wing===w&&r.guard&&r.done);
function sealArt(){const c=document.createElement("canvas");c.width=c.height=512;const x=c.getContext("2d");x.translate(256,256);x.strokeStyle=x.fillStyle="#fff";
 for(const[r,w]of[[246,9],[222,4],[120,5]]){x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,7);x.stroke()}for(let i=0;i<48;i++){x.save();x.rotate(i*PI/24);x.fillRect(-2,-240,4,i%4?10:15);x.restore()}
 for(let i=0;i<4;i++){x.save();x.rotate(i*PI/2);x.save();x.rotate(PI/4);x.lineWidth=6;x.beginPath();x.moveTo(0,-120);x.lineTo(0,-222);x.stroke();x.fillRect(-9,-180,18,18);x.restore();
  // a skull in each quarter, no two alike
  x.translate(0,-170);const b=(X,Y,w,h)=>x.fillRect(X,Y,w,h);b(-26,-34,52,40);b(-33,-24,66,24);b(-18,6,36,18);if(i===3){b(-44,-46,10,24);b(34,-46,10,24)}if(i===1)for(const k of[-20,-2,16])b(k,-48,6,14);x.globalCompositeOperation="destination-out";for(const s of[-1,1]){b(s*15-8,-18,16,14)}b(-4,-2,8,7);for(const k of[-9,-1,7])b(k,13,3,11);x.globalCompositeOperation="source-over";x.restore()}
 x.lineWidth=5;for(let i=0;i<4;i++){x.save();x.rotate(i*PI/2);x.beginPath();x.moveTo(-70,-70);x.quadraticCurveTo(0,-128,70,-70);x.stroke();x.restore()}x.beginPath();x.arc(0,0,34,0,7);x.stroke();x.beginPath();x.arc(0,0,12,0,7);x.fill();
 x.globalCompositeOperation="destination-out";const R=seeded(77);for(let i=0;i<170;i++){const s=2+R()*7;x.fillRect(R()*512-256,R()*512-256,s,s)}const t=new T.CanvasTexture(c);t.anisotropy=8;return t}
function sealFor(r){const m=new T.Mesh(new T.PlaneGeometry(7.4,7.4),new T.ShaderMaterial({uniforms:{map:{value:sealArt()},time,on:{value:new T.Vector4()},c0:{value:new T.Color(HUE[wingOf(1,0)])},c1:{value:new T.Color(HUE[wingOf(0,1)])},c2:{value:new T.Color(HUE[wingOf(-1,0)])},dim:{value:1}},transparent:true,depthWrite:false,toneMapped:false,vertexShader:"varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:`uniform sampler2D map;uniform vec4 on;uniform vec3 c0,c1,c2;uniform float time,dim;varying vec2 q;void main(){float a=texture2D(map,q).a;vec2 p=q*2.-1.;float r=length(p);if(r>1.)discard;float x=abs(p.x),y=abs(p.y);vec3 c;float k;if(x>y){c=p.x>0.?c0:c2;k=p.x>0.?on.x:on.z;}else{c=p.y<0.?c1:vec3(.86,.95,1.);k=p.y<0.?on.y:on.w;}
  if(r<.44&&r<.3)c=mix(c,vec3(.9,1.,1.),.4);float puls=.82+.18*sin(time*2.2-r*7.);float haze=k*(1.-smoothstep(.3,1.,r))*.16;vec3 col=mix(vec3(.24,.17,.34),c*1.15*puls,k);gl_FragColor=vec4(mix(c,col,step(.01,a)*a),max(a*mix(.5,.95,k),haze)*dim);}`}));m.rotation.x=-PI/2;m.position.set(0,.024,.4);m.renderOrder=-1;m.userData.glow=true;r.g.add(m);r.seal=seal=m;return m}
// ---------- what sleeps behind the hall ----------
const boneGeo={},boneMat=()=>mat("hallbone",()=>LOOK.rim(new T.MeshStandardMaterial({vertexColors:true,roughness:.82})));
function geoOf(k){if(boneGeo[k])return boneGeo[k];const[nv,ni,,mn,sc,s]=BAKED.bones[k],b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);let o=0;const take=(A,n)=>{const a=new A(u.buffer,o,n);o+=a.byteLength+(a.byteLength%2);return a},Q=take(Uint16Array,nv*3),N=take(Int8Array,nv*3),C=take(Uint8Array,nv*3),I=take(Uint16Array,ni),p=new Float32Array(nv*3),n=new Float32Array(nv*3);for(let i=0;i<nv*3;i++){p[i]=mn[i%3]+Q[i]*sc;n[i]=N[i]/127}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("normal",new T.BufferAttribute(n,3));g.setAttribute("color",new T.BufferAttribute(C.slice(0,nv*3),3,true));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();const free=g.dispose.bind(g);g.dispose=()=>{delete boneGeo[k];free()};return boneGeo[k]=g}
const piece=(g,k,x=0,y=0,z=0,s=1)=>{const m=new T.Mesh(geoOf(k),boneMat());m.position.set(x,y,z);m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;g.add(m);return m};
const SKULLS=[["glad","gladjaw"],["grief","griefjaw"],["rage","ragejaw"]];let giant=null;
function sleeper(r){const g=giant=new T.Group();r.g.add(g);const u=g.userData;u.cage=piece(g,"cage",0,-5.2,-10.6,2.7);u.cage.rotation.x=.42;const at=[[-1,0],[0,1],[1,0]].map(([x,y])=>wingOf(x,y));
 u.heads=[[-3.9,-1.55,-8.9,.42],[.1,-.55,-9.1,0],[4.1,-1.7,-8.8,-.42]].map(([x,y,z,ry],i)=>{const w=at[i],h=joint(g,x,y,z),[a,b]=SKULLS[w];piece(h,a,0,0,0,1.75);piece(h,b,0,-.21,-.09,1.75).rotation.x=.06;h.rotation.set(.5,ry,(i-1)*.12);h.w=w;h.y0=y;h.eyes=[-1,1].map(k=>{const m=new T.Sprite(new T.SpriteMaterial({map:BEAST_GLOW(),color:HUE[w],transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));m.position.set(k*.5,.28,1.05);m.scale.setScalar(1.5);h.add(m);return m});return h});
 u.hands=[[-1.75,1],[3.2,-1]].map(([x,k])=>{const h=joint(g,x,.12,-6.1);const p=piece(h,"palm",0,0,0,1.55);p.rotation.x=PI/2-.1;p.scale.x*=k;if(k<0)p.material=mat("hallbone2",()=>{const m=boneMat().clone();m.side=T.DoubleSide;return m});const f=piece(h,"radius",0,-1.5,-1.55,1.9);f.rotation.x=.75;return h});r.solids.push([-2.8,-.7,-5.7,-4.1,.6],[2.1,4.3,-5.7,-4.1,.6])}
let glowT=null;const BEAST_GLOW=()=>glowT||(glowT=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.25,"rgba(255,255,255,.75)");g.addColorStop(.6,"rgba(255,255,255,.18)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})());
// ---------- every frame ----------
const RISE=1.5;
function tick(dt){if(!playing||!cur||!theme.plan)return;time.value=clock;const u=mist&&mist.material.uniforms;if(u)u.shift.value.set(lair.position.x,lair.position.z);
 // when a room is quiet, the next ones come up out of the deep
 if(cur.done||cur.type==="chest")cur.doors.forEach((n,d)=>{if(!n||!n.g||n.seen||n.up!==undefined)return;n.up=-.25*d;n.g.visible=true;n.foeGroup.visible=false;for(const g of n.gates)g.visible=false;lightRoom(n,DIM);n.g.position.y=-12;SFX.play("rumble",{vol:.5,rate:.8,gap:.6})});
 for(const n of cur.doors)if(n&&n.up!==undefined&&n.g.position.y!==0){n.up+=dt;const k=n.seen?1:k01(n.up/RISE);n.g.visible=n.up>0;n.g.position.y=k>=1?0:-12*pow(1-k,3)+.35*sin(k*PI)*(1-k);if(k>=1&&!n.seen){SFX.play("land",{vol:.7,gap:0});shake=max(shake,.06)}}
 if(cur.seen&&cur.g.position.y)cur.g.position.y=0;cur.foeGroup.visible=true;
 if(cur.hall){const s=cur.seal||sealFor(cur),v=s.material.uniforms.on.value,go=(a,b)=>a+(b-a)*min(1,dt*1.6),w=[beaten(wingOf(1,0))?1:0,beaten(wingOf(0,1))?1:0,beaten(wingOf(-1,0))?1:0];v.set(go(v.x,w[0]),go(v.y,w[1]),go(v.z,w[2]),go(v.w,w[0]&&w[1]&&w[2]?1:0));
  if(!giant&&window.BAKED&&BAKED.bones&&cur.type!=="boss")sleeper(cur);if(giant){const g=giant.userData,b=sin(clock*.7);g.cage.position.y=-5.2+.12*b;g.heads.forEach((h,i)=>{h.position.y=h.y0+.09*sin(clock*.7-.5-i*.2);const on=beaten(h.w);for(const e of h.eyes){const m=e.material;m.opacity+=((on?.75+.2*sin(clock*3+i):0)-m.opacity)*min(1,dt*2)}})}}}
// ---------- what stands about and can be broken ----------
const {P,S,L}=CAST,B_=0xd9ccb0,B2=0xb5a68e,DK=0x1f1730,ST=0xa2979a,joint_=(p,x,y,z)=>joint(p,x,y,z);
function skullOf(g,s,o={}){const h=joint_(g,o.x||0,o.y||0,o.z||0),c=o.c||0xe8dcc4,e=o.eye||0xffd27a;S(h,[[0,.3,.26,.06],[.1,.42,.34,.05],[.2,.56,.56,.0],[.38,.64,.64,-.02],[.52,.52,.52,-.03],[.6,.26,.28,-.03]],s,0,0,0,c);P(h,.5*s,.07*s,.09*s,0,.33*s,.27*s,c,false);
 for(const k of[-1,1]){P(h,.16*s,.15*s,.04*s,k*.14*s,.235*s,.28*s,DK,false);if(e)L(h,.065*s,.065*s,.02*s,k*.14*s,.235*s,.305*s,e);P(h,.08*s,.09*s,.1*s,k*.27*s,.14*s,.16*s,c,false)}P(h,.055*s,.075*s,.03*s,0,.135*s,.275*s,DK,false);for(let i=0;i<4;i++)P(h,.05*s,.055*s,.03*s,(i-1.5)*.065*s,.02*s,.235*s,0xf8f0dc,false);
 const j=h.jaw=joint_(h,0,.07*s,-.02*s);S(j,[[-.13,.2,.16,.14],[-.09,.32,.3,.09],[-.02,.38,.34,.05]],s,0,0,0,o.c2||B2);for(let i=0;i<4;i++)P(j,.05*s,.05*s,.03*s,(i-1.5)*.06*s,-.005*s,.21*s,0xf8f0dc,false);return h}
function crate(g){const i=random()*2|0;// a small stone coffin stood on end, or a heap of urns
 S(g,[[0,.62,.5],[.06,.66,.54],[.12,.56,.44],[.5,.7,.5],[.7,.5,.42],[.74,.46,.38]],1,0,0,0,0x8d8390);S(g,[[0,.44,.05],[.3,.56,.06],[.5,.38,.05]],1,0,.14,.235,0xb8aba4);P(g,.06,.34,.03,0,.42,.275,DK,false);P(g,.2,.05,.03,0,.5,.275,DK,false);L(g,.05,.05,.02,0,.5,.295,theme.lamp);return g}
const JAR_=[[0,.26,.26],[.05,.34,.34],[.2,.46,.46],[.34,.4,.4],[.42,.24,.24],[.47,.3,.3]];
SMASH.POTS.abyss=[
 {t:[0xe8dcc8,0xb5a68e,0x6a5a86],make(g){S(g,JAR_,1,0,0,0,0xcabfae);for(const y of[.12,.27])S(g,[[0,y<.2?.42:.455,y<.2?.42:.455],[.03,y<.2?.44:.45,y<.2?.44:.45]],1,0,y,0,0x6a5a86,false);P(g,.18,.02,.18,0,.47,0,DK,false)}},
 {t:[0xe0d0b4,0xb8a68e,0x9a876f],make(g){const a=joint_(g,-.12,.05,.02);a.rotation.y=.4;skullOf(a,.58,{eye:0});const b=joint_(g,.2,.05,-.04);b.rotation.y=-.6;skullOf(b,.5,{eye:0,c:0xd9ccb0});const c=joint_(g,.03,.36,-.02);c.rotation.y=.1;skullOf(c,.48,{eye:0,c:0xf0e6d0})}},
 {t:[0xbff4ff,0x7fd0e8,0xffffff],snd:"ice",make(g){S(g,[[0,.4,.4],[.05,.44,.44],[.1,.3,.3]],1,0,0,0,0x8d8390);for(const[x,z,h,a]of[[0,0,.6,0],[-.12,.05,.4,.35],[.12,.03,.44,-.32],[.02,.12,.3,.1]]){const m=gem3(0x8fe4f4,.13,h,.13,x,.1+h*.42,z);m.rotation.z=a;g.add(m)}}}];
{const O=SMASH.OF;O.WOOD.abyss=[0x4a4058,0x6e6278,0xc8bca8];O.BOOK.abyss=[0x4a7a9a,0x8a4a5a,0xb0904a,0x5a4a86];O.POST.abyss=[0x776d7e,0xa2979a,0xe0d4bc];SMASH.FX.abyss={hue:0x7fe4f4,pale:0xffffff,r:2.3,t:[0xe8dcc8,0x6a5a86,0x9ff0ff]};
 O.KEG.abyss=g=>{S(g,[[0,.4,.4],[.05,.44,.44],[.1,.3,.3]],1,0,0,0,0x6a5a86);const o=S(g,[[0,.24,.24],[.1,.44,.44],[.26,.54,.54],[.42,.42,.42],[.5,.22,.22]],1,0,.08,0,0xe8403c,false);o.material=mat("kegred",()=>new T.MeshBasicMaterial({color:0xf0463e}));for(let i=0;i<4;i++){const a=i*PI/2+PI/4;P(g,.07,.4,.06,sin(a)*.26,.32,cos(a)*.26,B_,true,0,a,0)}const q=joint_(g,0,.52,0);skullOf(q,.42,{eye:0xffe08a})};
 O.LOAD.abyss=g=>{const h=joint_(g,0,.08,0);skullOf(h,1.5,{eye:0});P(g,.1,.3,.1,0,1.05,0,0x55505a)}}
DECO.CRUMB.abyss=0x8d8390;
DECO.GATE.abyss=(w,h)=>{for(let i=0;i<9;i++){const x=(i/8-.5)*w*.92,k=.8+.35*((i*5)%4)/3;NATURE.set("tusk","x",x,(i%2)*.1-.05,h*k*1.15,i%2?.5:3.4,i,{lean:0})}lit(w*.92,.04,.1,0,.05,.06,0xff5d7a)};
DECO.BIG.abyss=[
 // a broken cage of ribs you could sit in
 R=>{for(let i=0;i<4;i++)NATURE.set("rib",i===2?"broken":"x",-.75+i*.5,.35,.92-.05*i,PI/2,i);for(let i=0;i<5;i++)NATURE.set("vertebra","x",-.95+i*.44,-.3,.6,PI/2,i,{y:-.02});NATURE.set("shards","x",.95,.35,.9,1,2);halo(.95,.4,.35,0x8ff0ff,.9,.3)},
 // an altar with a small lamp somebody keeps lit
 R=>{NATURE.set("altar","x",0,0,1,0,0);NATURE.set("bones","skull",-.5,.05,.8,.4,1,{y:.6});for(const e of[-1,1])NATURE.set("candles","x",e*.62,.05,1,e,e+1,{y:.6});halo(0,.95,0,0xffd98a,1.2,.4);bulk(.2,.05,.2,0,.62,.1,0x6e5a3a);lit(.12,.18,.12,0,.74,.1,0xffe0a0);bulk(.2,.05,.2,0,.86,.1,0x6e5a3a)}];
MOOD.LOOKS.abyss={light:0xbfeee8,kind:0,k:.5,dust:[0xe8fff6,0xb8a8ff],up:.16,drip:0,cloth:["#6a5a86","#4a3c68","#e8dcc8","#ffffff"],rag:1,sway:1,webs:0,web:"#ffffff",flags:0};
FLECK._.FILL.abyss=[0x120c30,0x2c3a8c,0x5ab4d8,0xe0ffff,0,0,0,.34];WRECK.HOT.abyss=0x9ff0ff;ROOMS_.KIND.abyss="";
// ---------- who walks here ----------
const rig=make=>{const g=new T.Group(),r=new T.Group();g.add(r);g.userData.rig=r;make(r,g.userData);return g},glint=()=>theme.lamp||0xffd27a;
const ragged=(u,c)=>{S(u.body,[[0,.5,.42],[.1,.44,.36],[.2,.36,.28]],1,0,.04,0,c);P(u.body,.42,.07,.33,0,.25,0,0x3a2c46,false)};
const holds=(u,make,i=1)=>{const g=joint(u.arms[i],0,-.2-(u.E||0),.03);make(g);u.tool=g;return g};
const ribbed=u=>{for(const y of[.3,.38,.46]){P(u.body,.37,.035,.31,0,y,0,B_,false)}P(u.body,.06,.3,.02,0,.38,.158,B_,false)};
const B={
 chatter:()=>rig((r,u)=>{u.head=skullOf(r,1.02,{y:.08,eye:glint()});u.jaw=u.head.jaw}),
 hulk:()=>rig((r,u)=>{const s=1.35;S(r,[[0,.34,.3],[.1,.42,.34],[.16,.3,.26]],s,0,.24,0,B2);S(r,[[0,.3,.28],[.12,.62,.46],[.34,.82,.56],[.48,.7,.46],[.54,.4,.3]],s,0,.4,0,0x3c3052);for(let i=0;i<4;i++)S(r,[[0,.66+.06*i-.1*(i>2),.5+.03*i],[.045,.69+.06*i-.1*(i>2),.52+.03*i]],s,0,.5+i*.105,0,B_);P(r,.1*s,.42*s,.05*s,0,.68*s,.29*s,0xe8dcc4);L(r,.2*s,.2*s,.02*s,0,.62*s,.265*s,glint());
  const h=u.headj=joint(r,0,.86*s,.16*s);skullOf(h,.62*s,{eye:glint()});for(const k of[-1,1]){const t=P(h,.07*s,.26*s,.07*s,k*.2*s,.34*s,-.04*s,B2,true,0,0,-k*.55)}
  u.arms_=[-1,1].map(k=>{const a=joint(r,k*.47*s,.84*s,0);S(a,[[-.1,.2,.2],[0,.3,.28],[.1,.2,.2]],s,0,0,0,0xe8dcc4);S(a,[[-.36,.13,.13],[-.2,.1,.1],[-.06,.14,.14]],s,k*.03,0,0,B_);S(a,[[-.7,.3,.28],[-.58,.36,.34],[-.44,.26,.24],[-.36,.16,.16]],s,k*.04,0,.02,0xe8dcc4);for(let i=0;i<3;i++)P(a,.07*s,.12*s,.08*s,(k*.04+(i-1)*.1)*s,-.68*s,.13*s,B2,false);return a});
  u.legs=[-1,1].map(k=>{const l=joint(r,k*.2*s,.28*s,0);S(l,[[-.28,.26,.32,.04],[-.2,.24,.26,.02],[-.1,.14,.14],[.02,.18,.18]],s,0,0,0,B_);return l})}),
 reaver:()=>{const m=skeleton({glow:glint(),eye:glint(),shirt:0x3c3052,pants:0x2f2744}),u=m.userData;if(u.wisp)u.wisp.visible=false;ribbed(u);ragged(u,0x5a3f6a);S(u.head,[[0,.44,.42],[.07,.48,.46],[.12,.34,.32]],1,0,.34,-.01,0x776d7e);P(u.head,.07,.16,.07,0,.5,-.02,B_);u.arms.forEach((a,i)=>S(a,[[-.03,.24,.24],[.06,.26,.26],[.12,.14,.14]],1,(i?1:-1)*.03,0,0,0x8d8390));
  holds(u,g=>{const b=joint(g,0,0,.06);P(b,.05,.05,.26,0,0,-.02,0x4a3426);P(b,.28,.07,.07,0,0,.12,B2);const q=joint(b,0,0,.14);q.rotation.x=PI/2;S(q,[[0,.13,.05],[.2,.17,.06],[.55,.15,.055],[.74,.02,.02]],1,0,0,0,0xe8dcc4);for(let i=0;i<3;i++)P(q,.05,.06,.04,.08,.16+i*.17,0,B2,false,0,0,.7)});return m},
 marks:()=>{const m=skeleton({glow:glint(),eye:glint(),shirt:0x46406a,pants:0x2f2744,style:"hood",hair:0x46406a,weapon:"bow"}),u=m.userData;if(u.wisp)u.wisp.visible=false;ribbed(u);ragged(u,0x46406a);for(const[x,h]of[[-.08,.42],[.02,.54],[.1,.38]])P(u.body,.035,h,.035,x,.6,-.2,B_,false);return m},
 mourner:()=>rig((r,u)=>{const C=0x6f78a8,D=0x3e4470;const b=S(r,[[0,.5,.42,-.12],[.12,.56,.48,-.08],[.4,.5,.42,-.02],[.68,.5,.4],[.86,.3,.28]],1,0,.12,0,C);u.robe=b;for(let i=0;i<7;i++){const a=i*.9;P(r,.1,.24-.05*(i%2),.06,cos(a)*.22,.08,sin(a)*.18-.12,i%2?C:D,false,.2,-a+PI/2,0)}
  const h=u.headj=joint(r,0,1.02,.03);S(h,[[0,.42,.42,-.02],[.14,.54,.52,-.03],[.32,.5,.5,-.04],[.46,.28,.32,-.07],[.52,.1,.14,-.1]],1,0,-.04,0,C);P(h,.34,.32,.04,0,.16,.215,DK,false);for(const k of[-1,1]){L(h,.07,.05,.02,k*.08,.2,.245,0xbfe8ff);L(h,.028,.13,.02,k*.08,.1,.245,0x7fd0ff)}
  u.hands=[-1,1].map(k=>{const a=joint(r,k*.3,.74,.1);S(a,[[-.26,.24,.2],[-.1,.2,.18],[.04,.16,.16]],1,0,0,0,C);P(a,.1,.12,.1,0,-.29,.02,B_);a.rotation.x=-.9;a.rotation.z=k*.2;return a});
  u.ring=joint(r,0,.62,0);for(let i=0;i<5;i++){const a=i*TAU/5,q=joint(u.ring,cos(a)*.62,0,sin(a)*.62);q.rotation.y=-a+PI/2;skullOf(q,.24,{eye:0x9fe4ff})}}),
};
const oldNest=CAST.BUILD.nest;CAST.BUILD.nest=o=>theme.look!=="abyss"?oldNest(o):rig((r,u)=>{S(r,[[0,1.2,1.1],[.12,1.26,1.14],[.26,.9,.84],[.32,.7,.66]],1,0,0,0,0x8d8390);for(let i=0;i<8;i++){const a=i*TAU/8+.2;P(r,.09,.5,.09,cos(a)*.5,.36,sin(a)*.47,B_,true,sin(a)*.45,0,-cos(a)*.45)}
 u.core=joint(r,0,.52,0);S(u.core,[[0,.44,.42],[.1,.56,.54],[.3,.5,.48],[.44,.26,.24]],1,0,-.1,0,0xffc65a).material=CAST.gel(0xffc65a,.85);L(u.core,.2,.24,.2,0,.12,0,0xffffff);const t=joint(r,0,.9,0);P(r,.12,.6,.12,0,.62,-.3,B2);skullOf(joint(r,0,.86,-.16),.7,{eye:0xffd27a});for(const k of[-1,1]){const q=joint(r,k*.52,.3,.18);q.rotation.y=k*.5;skullOf(q,.42,{eye:0xffd27a})}});
Object.assign(CAST.BUILD,B);
const M=MOBS,{jump,arm,body,squash,near,sm:sm_}=M.tell;
M.WHO.abyss=["chatter","hulk","reaver","marks","mourner"];M.NAMES.abyss=["The Stringer","The Bailiff of Tears","The Breaker","The Last Porter"];
Object.assign(M.SPEC,{chatter:{hp:5,r:.36,sp:2,top:1.05,st:"magic",cd:[.9,1.2],skin:"bone"},hulk:{hp:18,r:.66,sp:.95,top:1.95,st:"magic",cd:[1.6,1.1],skin:"bone",mass:.15,poise:14,turn:2.8},reaver:{hp:13,r:.38,sp:1.6,top:1.6,st:"melee",cd:[1,.9],human:1,skin:"bone",poise:6},marks:{hp:9,r:.36,sp:1.3,top:1.6,st:"range",cd:[1.7,1.1],human:1,skin:"bone"},mourner:{hp:10,r:.4,sp:1.5,top:1.8,st:"magic",cd:[1.7,1.2],skin:"mask",fly:.18}});
Object.assign(M.THINK,{chatter:(f,c)=>c.d<3.6&&"pounce",hulk:(f,c)=>c.d<2.7&&"pound",reaver:(f,c)=>c.d<4.2&&(c.d<2&&f.last!=="swipe"?"swipe":"cleave"),marks:(f,c)=>c.d<9&&(f.last==="shot"?"rain":"shot"),mourner:(f,c)=>c.d<2.2&&(f.casts||0)>1?(f.casts=0,"blink"):c.d<7&&(f.casts=(f.casts||0)+1,f.last==="fan"?"frost":"fan")});
Object.assign(M.BODY,{chatter(f,u,sp){const k=(f.t*1.7)%1,go=min(1,sp*.8),h=k<.55?sin(k/.55*PI):0;f.m.position.y=h*.34*go;u.rig.rotation.x=(k<.55?.16:-.05)*go;u.head.rotation.z=.07*sin(f.t*3);u.jaw.rotation.x=.08+.22*max(0,sin(f.t*15))*(sin(f.t*2.1)>.1?1:0)+h*.25*go},
 hulk(f,u,sp){M.BODY.golem(f,u,sp);u.headj.rotation.z=.05*sin(f.t*1.7)},mourner(f,u){f.m.position.y=.18+.1*sin(f.t*2);u.rig.rotation.x=.06+.05*sin(f.t*1.3);u.headj.rotation.x=.16+.06*sin(f.t*1.1);u.hands.forEach((a,i)=>a.rotation.x=-.9+.12*sin(f.t*1.7+i))}});
Object.assign(ARRIVE.HOW,{chatter:"bounce",hulk:"rise",reaver:"claw",marks:"claw",mourner:"swoop"});
// the bodies of the ones that are not people lean on pieces with these names
{const frost=M.ACT.frost;M.ACT.frost=(f,c,t,A,st,dt,rate)=>{if(f.kind!=="mourner")return frost(f,c,t,A,st,dt,rate);const u=f.m.userData;u.arms=u.hands;return frost(f,c,t,A,st,dt,rate)}}
ROOMS_.SQUADS.abyss={slime2:["ssz","sso|za","sas|sz"],zombie:["zza","zso|za","sa|zz"],zombie2:["zzab","zoa|zs","zz|ba"]};
return{plan,carve:carve_,frame,tint,begin,tick,geoOf,piece,deep,paintFloor,crate,skullOf,time,HUE,CALM,bone,tusk,bend};
function begin(){lair.add(deep());mist.position.set(0,-8.5,0);seal=giant=null}
})();
