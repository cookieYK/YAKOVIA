// The Christmas event. From the middle of December until Twelfth Night both towns are under snow, there is a tree in The Retreat,
// and Santa has lost eight presents. Bring them all back and you get his hat, which is yours to keep.
// The rest of the year this file only knows how to draw the hat
"use strict";
window.YULE=(()=>{const{sin,cos,min,max,abs,PI,pow,hypot,atan2,floor,random}=Math,TAU=PI*2,k01=t=>max(0,min(1,t)),sm=t=>{t=k01(t);return t*t*(3-2*t)},mx=(a,b,k)=>a+(b-a)*k,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const season=d=>{const m=d.getMonth(),n=d.getDate();return m===11&&n>=15||m===0&&n<=6},live=season(window.YULE_DAY?new Date(window.YULE_DAY):new Date());
const RED=0xd0263a,WHITE=0xf6f7ff,GOLD=0xffc857,PINE=0x1f7a4c;
// ---------- shapes ----------
// many small pieces poured into one, so that a phone has little to do
const one=(g,keep)=>{FOLK.fuse(g,new Set(keep||[]));return g};
const made=new Map(),once=(k,f)=>{let g=made.get(k);if(!g)made.set(k,g=f());return g};
function geo(v,ix,c){const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));if(c)g.setAttribute("color",new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g}
const fat=(g,by)=>{const o=g.clone(),p=o.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*by,p.getY(i)+n.getY(i)*by,p.getZ(i)+n.getZ(i)*by);return o};
const pair=(k,f)=>once(k,()=>{const g=f();return[g,fat(g,.0085)]});
const paint=(c,o={})=>mat("yule"+c+(o.k||""),()=>LOOK.rim(new THREE.MeshStandardMaterial({color:c,roughness:o.r||.7,vertexColors:!!o.v})));
function put(to,[a,b],m,at,line=true){const o=new THREE.Mesh(a,m);o.castShadow=o.receiveShadow=true;if(line)o.add(new THREE.Mesh(b,ink));if(at)o.position.set(...at);to.add(o);return o}
// a rope of any thickness along a path of [x, y, z, width, depth]. hue: colour along the way
function tube(path,{cols=20,rows=24,hue,round=1,fold}={}){const L=new THREE.CatmullRomCurve3(path.map(p=>V(p[0],p[1],p[2])),false,"catmullrom",.5),v=[],c=[],ix=[],C=V(),T=V(),S=V(),N=V(),last=path.length-1,val=(k,i)=>{const s=k*last,j=min(last-1,floor(s));return mx(path[j][i],path[j+1][i],sm(s-j))};let up=V(0,0,1);
 for(let j=0;j<=rows;j++){const k=j/rows;L.getPoint(k,C);L.getTangent(k,T);S.crossVectors(T,up).normalize();N.crossVectors(S,T).normalize();up.copy(N);const pw=mx(round,1,sm(k*1.8)),q=fold?1+fold(k):1,w=val(k,3)/2*q,d=val(k,4)/2*q;for(let i=0;i<=cols;i++){const a=i/cols*TAU,x=cos(a),z=sin(a),X=Math.sign(x)*pow(abs(x),pw)*w,Z=Math.sign(z)*pow(abs(z),pw)*d;v.push(C.x-S.x*X+N.x*Z,C.y-S.y*X+N.y*Z,C.z-S.z*X+N.z*Z);if(hue)c.push(...hue(k,a))}}
 const W=cols+1;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*W+i,b=a+1,d=a+W,e=d+1;ix.push(a,b,d,b,e,d)}
 for(const j of[0,rows]){const n=v.length/3,o=j*W;L.getPoint(j/rows,C);v.push(C.x,C.y,C.z);if(hue)c.push(...hue(j/rows,0));for(let i=0;i<cols;i++)j?ix.push(o+i,o+i+1,n):ix.push(o+i,n,o+i+1)}
 const g=geo(v,ix,hue&&c),n=g.attributes.normal;for(let j=0;j<=rows;j++){const a=j*W,b=a+cols,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}return g}
// something woolly: a ball, or a ring seen from above, with a lumpy surface
const wool=(r,n=9)=>{const v=[],ix=[],m=n*2;for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){const a=i/m*TAU,b=j/n*PI,q=r*(1+.07*sin(a*5)*sin(b*6)*sin(b));v.push(cos(a)*sin(b)*q,cos(b)*q,sin(a)*sin(b)*q)}const W=m+1;for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=j*W+i,b=a+1,d=a+W,e=d+1;ix.push(a,b,d,b,e,d)}return geo(v,ix)};
const woolBand=(w,d,t)=>{const v=[],ix=[],n=34,m=7,pw=x=>Math.sign(x)*pow(abs(x),.6);for(let i=0;i<=n;i++){const a=i/n*TAU,x=pw(cos(a)),z=pw(sin(a)),l=hypot(cos(a)/w,sin(a)/d),nx=cos(a)/w/l,nz=sin(a)/d/l;for(let j=0;j<=m;j++){const b=j/m*TAU,q=t*(1+.09*sin(a*9+(j%2?.4:0))*cos(b*2+a*5));v.push(x*w/2+nx*cos(b)*q*.72,sin(b)*q,z*d/2+nz*cos(b)*q*.72)}}const W=m+1;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*W+j,b=a+1,d=a+W,e=d+1;ix.push(a,b,d,b,e,d)}return geo(v,ix)};
// ---------- the hat ----------
function hat(head){const h=joint(head,0,.415,-.005);
 put(h,pair("hatcone",()=>tube([[0,-.01,0,.55,.47],[0,.1,-.005,.5,.43],[.005,.21,-.02,.37,.33],[.05,.3,-.045,.27,.25],[.15,.335,-.07,.2,.19],[.255,.28,-.085,.15,.145],[.315,.17,-.085,.105,.1],[.335,.075,-.08,.06,.06]],{cols:18,rows:20,round:.62,fold:k=>.045*sin(k*38)*sm((k-.3)*5)*(1-k)})),paint(RED));
 put(h,pair("hatband",()=>woolBand(.55,.46,.062)),paint(WHITE,{r:.95}));put(h,pair("hatpom",()=>wool(.082)),paint(WHITE,{r:.95}),[.338,.02,-.08]);return h}
// ---------- presents ----------
const WRAP=[[0xd0263a,0xffd98a],[0x2f9a5c,0xf6f7ff],[0x3f7fe0,0xffd98a],[0x8a5fe0,0xffb3dc],[0xff9a3c,0xf6f7ff],[0xf6f7ff,0xd0263a],[0x2fb0a6,0xffd98a],[0xe85fa8,0xf6f7ff]];
const bow=()=>pair("bow",()=>tube([[0,0,0,.05,.07],[.06,.075,0,.05,.09],[.15,.085,0,.045,.09],[.155,.02,0,.045,.08],[.06,-.005,0,.045,.07],[0,0,0,.05,.07]],{cols:10,rows:22}));
function gift(i){const[c,r]=WRAP[i%WRAP.length],g=new THREE.Group(),k=[[.44,.34,.44],[.36,.44,.36],[.52,.26,.4]][i%3],[w,h,d]=k;part(g,w,h,d,0,h/2,0,c);part(g,w+.05,.09,d+.05,0,h,0,c);part(g,.09,h+.012,d+.014,0,h/2,0,r,false);part(g,w+.014,h+.012,.09,0,h/2,0,r,false);part(g,.095,.1,d+.062,0,h,0,r,false);part(g,w+.062,.1,.095,0,h,0,r,false);
 for(const s of[0,PI]){const m=put(g,bow(),paint(r),[0,h+.06,0]);m.rotation.y=s+.5}part(g,.075,.065,.075,0,h+.075,0,r);return one(g)}
// ---------- the tree ----------
const TREE=[0,-17],TIER=[[.95,1.95,1.75],[1.75,1.66,1.6],[2.55,1.36,1.5],[3.3,1.06,1.4],[4,.77,1.25],[4.65,.48,1.05]],TOP=5.78,TIPS=11;
function boughs(){const v=[],c=[],ix=[],N=TIPS*6;TIER.forEach(([y,r,h],t)=>{const from=v.length/3,R=6,turn=t*.31;for(let j=0;j<=R+1;j++)for(let i=0;i<=N;i++){const a=i/N*TAU+turn,tip=pow(.5+.5*cos(a*TIPS-turn*TIPS),.8),k=min(1,j/R),q=.045+(r-.045)*(.32*k+.68*pow(k,1.5))*(1-.2*(1-tip)*k*k),yy=j>R?y+h*.24:y+h*(1-k)-.12*tip*k*k*k,rr=j>R?r*.3:q;v.push(cos(a)*rr,yy,sin(a)*rr);
   const snow=j>R?0:sm((tip*.55+k*.75-.74)*4)*(.55+.45*sin(a*7+t*2)*sin(k*9+t))+ (t===5?sm((.5-k)*4)*.7:0),g=(j>R?.32:.62+.42*tip*k+.12*sin(a*TIPS*2+j)),s=k01(snow);c.push(mx(.13*g,.93,s),mx(.52*g,.97,s),mx(.33*g,1.08,s))}
  const W=N+1;for(let j=0;j<=R;j++)for(let i=0;i<N;i++){const a=from+j*W+i,b=a+1,d=a+W,e=d+1;ix.push(a,b,d,b,e,d)}});return geo(v,ix,c)}
// how far out the boughs reach at a height
const reach_=y=>{let r=.05;for(const[b,R,h]of TIER)if(y>=b&&y<b+h){const k=1-(y-b)/h;r=max(r,R*(.32*k+.68*pow(k,1.5))*.93)}return r};
const starGeo=()=>pair("star",()=>{const v=[],ix=[],n=10;v.push(0,0,.13,0,0,-.13);for(let i=0;i<n;i++){const a=i/n*TAU+PI/2,r=i%2?.17:.42;v.push(cos(a)*r,sin(a)*r,0)}for(let i=0;i<n;i++){const a=2+i,b=2+(i+1)%n;ix.push(0,a,b,1,b,a)}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);const f=g.toNonIndexed();f.computeVertexNormals();return f});
const star=()=>{const g=new THREE.Group(),m=new THREE.Mesh(starGeo()[0],mat("yulestar",()=>new THREE.MeshStandardMaterial({color:0xffc22e,emissive:0xff9a10,emissiveIntensity:.75,roughness:.35,flatShading:true})));g.add(m);return g};
// ---------- lights ----------
const BULB=[0xff4a55,0xffc84a,0x4fe08a,0x58b4ff,0xff7ad0],lit={value:0},still={value:0};
function lights(g,L){if(!L.length)return;const n=L.length,I=new THREE.InstancedMesh(once("bulb",()=>new THREE.OctahedronGeometry(1,0)),mat("yulebulb",()=>new THREE.MeshBasicMaterial({color:0xffffff})),n),M=new THREE.Matrix4(),c=new THREE.Color(),p=[],q=[],h=[];
 L.forEach(([x,y,z,i,o=-1,s=.052],j)=>{c.setHex(BULB[i%5]);M.makeScale(s,s*1.25,s).setPosition(x,y,z);I.setMatrixAt(j,M);I.setColorAt(j,c);p.push(x,y,z);q.push(o,(j*.618)%1,s);h.push(c.r,c.g,c.b)});I.frustumCulled=false;g.add(I);
 const P_=new THREE.BufferGeometry();P_.setAttribute("position",new THREE.Float32BufferAttribute(p,3));P_.setAttribute("q",new THREE.Float32BufferAttribute(q,3));P_.setAttribute("h",new THREE.Float32BufferAttribute(h,3));
 const m=new THREE.Points(P_,mat("yuleglow",()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,uniforms:{T:LOOK.time,lit,still},vertexShader:"attribute vec3 q,h;uniform float T,lit,still;varying vec3 c;void main(){float on=q.x<0.?1.:smoothstep(1.-q.x-.12,1.-q.x,lit);float w=mix(.55+.45*sin(T*(1.6+q.y*1.7)+q.y*40.),.8,still);float k=on*(.4+.75*w)+(1.-on)*.16;c=h*k;vec4 m=modelViewMatrix*vec4(position,1.);m.z+=.12;gl_Position=projectionMatrix*m;gl_PointSize=(6.+q.z*70.)*projectionMatrix[1][1]*17./max(.8,-m.z)*(.75+.4*k);}",fragmentShader:"varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float s=1.-d;gl_FragColor=vec4(c*(s*s*.62)+vec3(1.)*pow(s,7.)*.75*max(c.r,max(c.g,c.b)),1.);}"})));m.frustumCulled=false;m.renderOrder=4;g.add(m)}
// a cable hung between two points, with bulbs on it
function cable(L,a,b,sag,n,at=0){let was=null;for(let i=0;i<=n;i++){const k=i/n,p=[mx(a[0],b[0],k),mx(a[1],b[1],k)-sag*4*k*(1-k),mx(a[2],b[2],k)];if(was){const d=[0,1,2].map(j=>p[j]-was[j]),l=hypot(...d);bulk(d[0]||d[2]?Math.hypot(d[0],d[2]):.02,.018,.018,(p[0]+was[0])/2,(p[1]+was[1])/2+.05,(p[2]+was[2])/2,0x241c3a,0,-atan2(d[2],d[0]),atan2(d[1],hypot(d[0],d[2])))}was=p;if(i%1===0&&i&&i<n)L.push([p[0],p[1],p[2],i+at])}}
let eaves=[],wreaths=[];
// every house tells us where its eaves and its door are
function house(x,z,w,d,h,mid,y=0){if(!live)return;const r=(d+.8)/2;const c=turnM?turnM.elements:null,at=(x,z)=>c?[c[0]*x+c[8]*z+c[12],c[2]*x+c[10]*z+c[14]]:[x,z];eaves.push([at(x-(w+.6)/2,z+r+.03),at(x+(w+.6)/2,z+r+.03),.52+h+y]);if(!mid){const[a,b]=at(x-w*.24,z+d/2+.15);wreaths.push([a,1.32+y,b,c?atan2(c[8],c[0]):0])}}
function wreath(g,[x,y,z,r=0],k=1){const o=joint(g,x,y,z);o.rotation.y=r;o.scale.setScalar(k);put(o,pair("wreath",()=>{const p=[];for(let i=0;i<=16;i++){const a=i/16*TAU+PI/2;p.push([cos(a)*.2,sin(a)*.2,0,.1,.1])}return tube(p,{cols:7,rows:34,fold:t=>.16*sin(t*100)})}),paint(PINE));for(let i=0;i<6;i++){const a=i*1.047+.5;part(o,.045,.045,.04,cos(a)*.2,sin(a)*.2,.055,i%2?GOLD:RED,false)}
 for(const s of[0,PI]){const m=put(o,bow(),paint(RED),[0,-.2,.07]);m.scale.setScalar(.75);m.rotation.y=s}part(o,.06,.06,.05,0,-.2,.085,RED);one(o)}
const cane=(g,x,z,h=1.25,turn=0)=>{const o=joint(g,x,0,z);o.rotation.y=turn;put(o,pair("cane",()=>tube([[0,0,0,.13,.13],[0,.4,0,.13,.13],[0,.85,0,.13,.13],[.03,1.1,0,.13,.13],[.16,1.24,0,.13,.13],[.31,1.15,0,.13,.13],[.35,.98,0,.12,.12]],{cols:12,rows:48,hue:(k,a)=>(k*9+a/TAU)%1<.5?[.8,.09,.17]:[.97,.97,1]})),paint(0xffffff,{v:1})).scale.setScalar(h/1.25);part(o,.34,.1,.34,0,.04,0,WHITE)};
function snowman(g,x,z,turn,k=1){const o=joint(g,x,0,z);o.rotation.y=turn;o.scale.setScalar(k);const b=(r,y)=>put(o,pair("ball"+r,()=>{return wool(r,10)}),paint(WHITE,{r:.9}),[0,y,0]);b(.42,.36);b(.31,.92);b(.23,1.36);for(const s of[-.08,.08])part(o,.045,.055,.03,s,1.41,.215,0x17121f,false);for(const y of[.82,.98])part(o,.05,.05,.03,0,y,.305,0x17121f,false);
 put(o,pair("carrot",()=>tube([[0,0,0,.07,.07],[0,0,.1,.05,.05],[0,-.01,.2,.015,.015]],{cols:10,rows:6})),paint(0xff8a2a),[0,1.35,.2]);part(o,.44,.09,.44,0,1.15,0,0x2f9a5c);part(o,.12,.3,.05,.12,1.0,.27,0x2f9a5c);for(const s of[-1,1]){const a=part(o,.42,.04,.04,s*.46,1.02,0,0x5a3a2a);a.rotation.z=s*.45}part(o,.42,.04,.42,0,1.56,0,0x2b2539);part(o,.27,.24,.27,0,1.68,0,0x2b2539);part(o,.285,.06,.285,0,1.6,0,RED,false);return one(o)}
// ---------- Santa, the sleigh and the reindeer ----------
const SANTA=[4.8,-13.2],SLEIGH=[6.8,-13.5],DEER=[8.75,-13.4];
function santa(){const m=makeHuman({face:"kind",skin:0xf2c3a2,hair:0xf4f1ea,eye:0x7ab8ff,shirt:RED,pants:RED,shoe:0x1d1620,glow:GOLD,style:"short",top:"tee",leg:"trousers",ahat:"santa",weapon:"none"}),u=m.userData,b=u.body,E=u.E||0;
 sculpt(b,[[.17,.5,.4],[.2,.54,.45,.02],[.3,.56,.49,.035],[.4,.53,.44,.025],[.5,.46,.34,.005],[.56,.34,.27]],0,0,0,RED);sculpt(b,[[-.035,.57,.49],[0,.6,.52],[.035,.57,.49]],0,.19,.01,WHITE);part(b,.09,.24,.03,0,.42,.262,WHITE,false).rotation.x=-.14;sculpt(b,[[-.035,.572,.5],[.035,.57,.496]],0,.32,.034,0x1d1620,false);part(b,.13,.1,.03,0,.32,.288,GOLD);part(b,.07,.045,.032,0,.32,.29,0x1d1620,false);
 for(const[i,a]of u.arms.entries()){sculpt(a,[[-.2-E,.13,.17],[-.06,.14,.18],[.03,.13,.17]],0,0,0,RED);part(a,.16,.06,.2,0,-.15-E,0,WHITE);part(a,.125,.12,.16,0,-.215-E,0,0x2f7a4a)}
 const h=u.head;sculpt(h,[[-.2,.1,.08,.02],[-.15,.28,.15,.01],[-.06,.43,.2,0],[.03,.5,.2,-.01],[.1,.47,.14,-.03]],0,.04,.19,WHITE);for(const s of[-1,1])sculpt(h,[[-.032,.12,.05],[0,.16,.07],[.03,.1,.05]],s*.075,.125,.265,0xffffff).rotation.z=s*-.3;part(h,.07,.06,.05,0,.172,.265,0xe8a48a);for(const[i,q]of u.brows.entries()){q.rotation.z=i?-.22:.22;q.position.y+=.012;q.scale.set(1.15,1.7,2);q.material=paint(WHITE)}u.mouth.visible=false;u.wisp.visible=false;const still=[...u.eyes,...u.brows,u.mouth,...u.flaps,u.tail];for(const j of[...u.legs,...u.arms,u.head,u.body])one(j,still);m.scale.setScalar(1.16);return m}
function sleigh(g){const o=joint(g,SLEIGH[0],0,SLEIGH[1]),side=[[-.95,.42],[-1.08,.95],[-1.02,1.22],[-.8,1.2],[-.62,.92],[-.2,.78],[.35,.74],[.62,.86],[.86,1.1],[1.06,1.08],[1.12,.86],[1.0,.62],[.72,.42]].map(([x,y])=>[x,y]);
 for(const s of[-1,1]){carve(o,side,.09,0,0,s*.42,RED,{plane:"xy",bevel:.025});carve(o,[[-1.0,1.22],[-.8,1.25],[-.6,.97],[-.2,.83],[.35,.79],[.6,.91],[.86,1.16],[1.1,1.13],[1.1,1.06],[.88,1.08],[.62,.84],[.35,.71],[-.2,.75],[-.64,.88],[-.82,1.16],[-1.0,1.14]],.12,0,0,s*.42,GOLD,{plane:"xy",bevel:.02});
  put(o,pair("runner",()=>tube([[-1.15,.13,0,.07,.07],[-.6,.07,0,.07,.07],[.5,.07,0,.07,.07],[1.1,.12,0,.07,.07],[1.42,.34,0,.07,.07],[1.36,.58,0,.06,.06],[1.2,.55,0,.05,.05]],{cols:10,rows:34})),paint(GOLD,{r:.4}),[0,0,s*.4]);for(const x of[-.6,.1,.7])part(o,.06,.36,.06,x,.25,s*.4,GOLD)}
 part(o,1.7,.1,.78,-.02,.46,0,0x8a1f30);part(o,.12,.72,.8,-.9,.82,0,0x8a1f30);part(o,.42,.16,.74,-.58,.62,0,0x3a2458);part(o,.1,.36,.78,.92,.72,0,0x8a1f30);
 for(const s of[-1,1]){part(o,.09,.16,.09,1.02,1.2,s*.42,0x2b2539);o.add(cube(.1,.11,.1,1.02,1.31,s*.42,0xffd27a,1))}
 // the sack, still half empty
 const sack=sculpt(o,[[0,.5,.46],[.1,.66,.58],[.3,.68,.6],[.46,.5,.44],[.54,.3,.28],[.62,.42,.38]],-.05,.5,0,0xa9764a);part(o,.33,.05,.31,-.05,1.04,0,GOLD,false);sack.rotation.y=.2;return one(o)}
function deer(g){const o=joint(g,DEER[0],0,DEER[1]),C=0x9a6238,D=0x5e3a22;for(const[x,z]of[[-.3,-.12],[-.3,.12],[.26,-.12],[.26,.12]]){part(o,.11,.42,.11,x,.3,z,C);part(o,.13,.1,.13,x,.06,z,D)}
 sculpt(o,[[-.21,.62,.26],[-.12,.86,.38],[.04,.9,.42],[.16,.8,.36],[.22,.56,.22]],0,.66,0,C);sculpt(o,[[-.05,.1,.12],[0,.16,.16],[.08,.13,.13]],-.46,.76,0,WHITE);part(o,.4,.06,.45,-.04,.9,0,RED);part(o,.42,.03,.47,-.04,.865,0,GOLD,false);
 const n=sculpt(o,[[-.05,.32,.28],[.2,.24,.22],[.38,.22,.2]],.36,.78,0,C);n.rotation.z=-.42;part(o,.27,.08,.27,.42,.93,0,RED);o.add(cube(.09,.1,.09,.56,.88,0,GOLD,1));
 const h=joint(o,.52,1.2,0);sculpt(h,[[-.13,.24,.22,0,.06],[-.05,.42,.27,0,.09],[.06,.38,.28,0,.05],[.14,.24,.22,0,0]],0,0,0,C);sculpt(h,[[-.09,.13,.18],[0,.17,.2],[.06,.12,.17]],.26,-.03,0,0xc79468);const nose=new THREE.Mesh(once("noseg",()=>new THREE.IcosahedronGeometry(.066,1)),mat("yulenose",()=>new THREE.MeshBasicMaterial({color:0xff2f3f})));nose.position.set(.37,.01,0);h.add(nose);
 for(const s of[-1,1]){part(h,.05,.06,.03,.17,.05,s*.135,0x17121f,false);const e=part(h,.06,.1,.18,-.06,.1,s*.2,C);e.rotation.x=s*-.35;put(h,pair("horn",()=>tube([[0,0,0,.055,.055],[-.03,.16,.07,.05,.05],[-.02,.3,.17,.045,.045],[.04,.42,.2,.02,.02]],{cols:8,rows:12})),paint(0xe6cfa6),[-.02,.12,s*.06]).scale.z=s;for(const[y,z,l]of[[.2,.1,.16],[.33,.18,.13]]){const t=part(h,l,.04,.04,.05,y+.06,s*(z+.06),0xe6cfa6);t.rotation.z=.6}}
 one(h);one(o,[h]);return{o,h}}
// ---------- what is where ----------
// presents lying about in The Retreat, in the town's own steps
const LOST=[[-24.6,8.2],[17.4,7.4],[26.5,-12.6],[-14.3,-36.8],[8.3,-38.2]],FOES=3,ALL=LOST.length+FOES;
let W=null,box=[],fly=[],heard=0,told_="";
const st=()=>{if(!stat.yule||typeof stat.yule!=="object")stat.yule={s:0,got:[],foe:0,dry:0};const y=stat.yule;if(!Array.isArray(y.got))y.got=[];y.foe=y.foe|0;return y},save=()=>{try{localStorage.setItem("dgstat",JSON.stringify(stat))}catch(e){}};
const mine=()=>stat.santa>=1,step=()=>mine()?2:min(1,st().s||0),near_=()=>LOST.filter((q,i)=>st().got.includes(i)).length,count_=()=>near_()+min(FOES,st().foe),ready=()=>live&&step()===1&&count_()>=ALL;
const clear=(l,far)=>l.filter(([x,z])=>[[...TREE,1.75],[...SANTA,1.1],[SLEIGH[0],SLEIGH[1],1.7],[DEER[0],DEER[1],1.2]].every(([a,b,r])=>hypot(x-a,z-b)>r+(far||0)));
// the people of the town keep clear of the tree and the sleigh
const spots=(k,l)=>live&&k==="hub"?clear(l):l,crowd=(k,l)=>!live||k!=="hub"?l:l.map(q=>clear([q]).length?q:[3.5,4.1]);
// called while the town is still being laid out, so that no pebbles end up under the sleigh
function stand(solid){if(!live)return;for(const q of[[...TREE,.8,.8],[...SANTA,.27,.24,1.5],[...SLEIGH,1.15,.5,1.4],[...DEER,.55,.26,1.4],[-4.4,5.4,.38,.36,1.6],[-14.1,-32.3,.33,.33,1.4],...[-1,1].flatMap(k=>[[k*2.05,6.5,.14,.14,1.4],[k*1.95,-25.6,.14,.14,1.5]])])solid(...q)}
function fill(k,l,g){if(!live||k!=="hub"&&k!=="bone"){eaves=[];wreaths=[];return}const L=[],o=new THREE.Group(),hub=k==="hub",solid=(x,z,w,d,h)=>l.solids.push([x-w,x+w,z-d,z+d,h]);g.add(o);
 const T={k,o,santa:null};
 const tree=(x,z,s)=>{const t=joint(o,x,0,z);t.scale.setScalar(s);const b=put(t,once("tree",()=>{const a=boughs();return[a,fat(a,.014)]}),paint(0xffffff,{v:1,r:.85}));sculpt(t,[[0,.62,.62],[.5,.5,.5],[1.4,.4,.4]],0,0,0,0x6b4632);sculpt(t,[[0,1.3,1.3],[.12,1.42,1.42],[.5,1.5,1.5],[.6,1.42,1.42]],0,0,0,RED);sculpt(t,[[0,1.56,1.56],[.1,1.56,1.56]],0,.44,0,GOLD);sculpt(t,[[0,1.3,1.3],[.07,1.1,1.1]],0,.6,0,WHITE,false);
  // lights wound round from the bottom to the top, and baubles on the tips
  for(let i=0;i<96;i++){const q=i/95,y=1.12+pow(q,.86)*4.35,a=pow(q,.8)*TAU*6.2,r=reach_(y)+.05;L.push([x+cos(a)*r*s,y*s,z+sin(a)*r*s,i,(y-1.1)/4.4,.05*s])}
  const M=new THREE.Matrix4(),c=new THREE.Color(),n=[];TIER.forEach(([y,r],t_)=>{for(let i=0;i<TIPS;i++)if((i+t_)%2)n.push([(i/TIPS*TAU)+t_*.31,r*.95,y-.13])});const I=new THREE.InstancedMesh(once("ball",()=>new THREE.IcosahedronGeometry(1,1)),mat("yulebauble",()=>new THREE.MeshStandardMaterial({color:0xffffff,roughness:.22,metalness:.35,envMap:env(),envMapIntensity:.9})),n.length);n.forEach(([a,r,y],i)=>{const q=.095-.004*(i%3);M.makeScale(q,q,q).setPosition(cos(a)*r,y,sin(a)*r);I.setMatrixAt(i,M);I.setColorAt(i,c.setHex([0xff3a4a,0xffc84a,0xb08aff,0x5fd0ff][i%4]))});I.castShadow=true;I.frustumCulled=false;t.add(I);
  const S=star();S.position.set(0,TOP+.2,0);t.add(S);T.star=T.star||S;T.stars=[...(T.stars||[]),S];return t};
 if(hub){T.tree=tree(...TREE,1);
  const s=T.santa={m:santa(),name:"Santa",tint:0xd0263a,quiet:0,wait:3};s.m.position.set(SANTA[0],0,SANTA[1]);o.add(s.m);sleigh(o);T.deer=deer(o);
  snowman(o,-4.4,5.4,.35);snowman(o,-14.1,-32.3,.5,.85);for(const k of[-1,1]){cane(o,k*2.05,6.5,1.45,k>0?PI:0);cane(o,k*1.95,-25.6,1.6,k>0?PI:0)}
  // what comes back goes under the tree
  T.pile=[0,1,2,3,4,5,6,7].map(i=>{const m=gift(i),a=.35+i*.78,r=1.12+.16*(i%2);m.position.set(TREE[0]+sin(a)*r,0,TREE[1]+cos(a)*r);m.rotation.y=a+.3*i;m.at=.82+.12*(i%3);o.add(m);return m});
  // and the ones that are still lost
  T.lost=LOST.map(([x,z],i)=>{const m=joint(o,x,0,z);m.gift=gift(i);m.add(m.gift);const G=new THREE.Mesh(once("halo",()=>new THREE.PlaneGeometry(2.6,2.6).rotateX(-PI/2)),mat("yulehalo",()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,uniforms:{T:LOOK.time},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform float T;varying vec2 v;void main(){float d=length(v-.5)*2.;if(d>1.)discard;float s=1.-d,r=fract(T*.45);gl_FragColor=vec4(vec3(1.,.78,.36)*(s*s*.75+smoothstep(.07,0.,abs(d-r))*(1.-r)*.8),1.);}"})));G.position.y=.035;m.add(G);
   const B=new THREE.Mesh(once("beam",()=>new THREE.CylinderGeometry(.3,.4,3.2,16,1,true).translate(0,1.6,0)),mat("yulebeam",()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false,uniforms:{T:LOOK.time},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform float T;varying vec2 v;void main(){float y=1.-v.y;gl_FragColor=vec4(vec3(1.,.74,.34)*y*y*(.26+.1*sin(v.x*25.+T*1.6)),1.);}"})));m.add(B);m.visible=false;return m})}
 else{T.tree=tree(...BONE_TREE,.62);solid(...BONE_TREE,.5,.5);snowman(o,...BONE_MAN,-.4,.9);solid(BONE_MAN[0],BONE_MAN[1],.34,.34,1.4)}
 // cables across the road and along the eaves
 pourInto(o,()=>{if(hub)for(const[c,z]of ROADLAMPS)cable(L,[c-2.05,2.3,z],[c+2.05,2.3,z],.3,11,z|0);for(const[a,b,y]of eaves){const n=max(2,Math.round(hypot(b[0]-a[0],b[1]-a[1])/1.5)),p=i=>[mx(a[0],b[0],i/n),y,mx(a[1],b[1],i/n)];for(let i=0;i<n;i++)cable(L,p(i),p(i+1),.13,4,i*3)}});for(const m of o.children)if(m.isInstancedMesh)m.frustumCulled=false;
 for(const w of wreaths)wreath(o,w);lights(o,L);eaves=[];wreaths=[];W=W||{};W[k]=T}
const BONE_TREE=[-1.5,11],BONE_MAN=[11.4,10.4];
// ---------- snow on the ground and on everything that lies flat ----------
const snowOn={value:0};
const LIE=`uniform float snowOn;uniform vec2 yOff;varying vec4 vSnow;
float yh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float yn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(yh(i),yh(i+vec2(1.,0.)),f.x),mix(yh(i+vec2(0.,1.)),yh(i+vec2(1.,1.)),f.x),f.y);}
float yBox(vec2 p,vec2 a,vec2 b){return length(max(max(a-p,p-b),0.));}
float yFall(vec2 p){float E=EDGE_,d=min(yBox(p,vec2(-30.,-E-75.),vec2(30.,-E)),yBox(p,vec2(E,-46.),vec2(E+70.,18.)));if(d>21.6)return 0.;return 1.-smoothstep(0.,17.,d+(yn(p*.28)-.5)*9.);}
`;
// m: the shader of a material, on its way to the card. land: the ground itself, which keeps a few bare patches
function whiten(s,land){if(!live)return;s.uniforms.snowOn=snowOn;s.uniforms.yOff=landOff;s.vertexShader="uniform vec2 yOff;varying vec4 vSnow;\n"+s.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
{vec4 sw=vec4(transformed,1.);vec3 sn=normal;float drip=9.;
#ifdef USE_INSTANCING
sw=instanceMatrix*sw;mat3 q=mat3(instanceMatrix);vec3 l=vec3(length(q[0]),length(q[1]),length(q[2]));sn=q*(normal/(l*l));if(l.y>.2&&l.y<.32&&max(l.x,l.z)>2.3&&q[1].y/l.y>.96)drip=(.5-position.y)*l.y;
#endif
sw=modelMatrix*sw;vSnow=vec4(sw.xz+yOff,normalize(mat3(modelMatrix)*sn).y,drip);}`);
 s.fragmentShader=LIE.replace("uniform vec2 yOff;","").replace("EDGE_",EDGE.toFixed(1))+s.fragmentShader.replace("#include <color_fragment>",m=>m+(land?"":`
if(snowOn>.5){float z=yFall(vSnow.xy);if(z>0.){float up=vSnow.z>.45?smoothstep(.45,.8,vSnow.z)*smoothstep(.08,.3,yn(vSnow.xy*2.3)+.12):0.;float edge=vSnow.z>.4||vSnow.w>.27?0.:1.-smoothstep(.0,.012,vSnow.w-.1-.15*yn(vSnow.xy*3.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,1.),z*max(up,edge)*.94);}}`));}
const GROUND=`
if(snowOn>.5){float z=yFall(vSnow.xy);if(z>0.&&sandK<1.){float q=yn(vSnow.xy*.31)*.62+yn(vSnow.xy*1.4)*.3+yn(vSnow.xy*5.)*.08;float k=smoothstep(.3,.47,q+.06);float v=.93+.07*yn(vSnow.xy*.9);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.73,.9)*v,z*k*.95*(1.-sandK));}}`;
const ground=s=>{if(!live)return;whiten(s,true);s.fragmentShader=s.fragmentShader.replace("#include <lightmap_fragment>",GROUND+"\n#include <lightmap_fragment>")};
// it only snows in the towns
const snows=()=>live&&!!lobby&&!lobby.room&&(lobby.place==="hub"||lobby.place==="bone");
// ---------- the quest ----------
const any=l=>l[floor(random()*l.length)];
const at=()=>live&&lobby&&!titled&&lobby.place==="hub"&&!P.sit&&hypot(P.m.position.x-SANTA[0],P.m.position.z-SANTA[1]-.35)<1.45;
function found(m){const n=count_();SFX.play("sleigh",{vol:.8});SFX.play("yding",{rate:pow(2,[0,2,4,5,7,9,11,12][n-1]/12),delay:.05});if(n>=ALL){toast("All the presents are back","Take them to Santa in The Retreat","#ffd45e");SFX.play("found",{delay:.3})}else say("Present "+n+" of "+ALL);save();if(lobby)signs()}
// an enemy fell. A few of them were carrying one: never more than four fights apart
function died(f){if(!live||step()!==1||st().foe>=FOES||titled)return;const y=st();y.dry=(y.dry||0)+1;if(y.dry<4&&random()>.3)return;y.dry=0;y.foe++;const m=gift(4+y.foe),p=f.m.position;m.position.set(p.x,.4,p.z);world.add(m);fly.push({m,t:0,x:p.x,z:p.z});spark(p.x,p.z,0xffd45e,.9)}
function flyTick(dt){for(const q of fly){const k=(q.t+=dt)/1.05,e=sm((k-.35)/.65),p=P.m.position;q.m.position.set(mx(q.x,p.x,e),.35+sin(min(1,k/.35)*PI/2)*.9*(1-e)+e*.5,mx(q.z,p.z,e));q.m.rotation.y+=dt*7;q.m.scale.setScalar(max(.05,sm(k*5)*(1-.7*sm((k-.75)*4))));if(k>=1){q.done=true;if(q.m.parent)q.m.parent.remove(q.m);found()}}fly=fly.filter(q=>!q.done)}
function open(){stationAt=null;tab="yule";$("vault").hidden=false;$("vault").scrollTop=0;SFX.play("page");SFX.play("sleigh",{vol:.4});showVault()}
const accept=()=>{st().s=1;save();SFX.play("sleigh");SFX.play("unlock");signs();closeVault();toast("Eight lost presents","Follow the golden light around The Retreat","#ffd45e")};
// the hat is a piece of gear like any other: worn, kept in the bag or put in the bank. What it takes the place of goes in your bag
const HAT="gear:santa:hat";
function giveHat(){const old=inSlot("hat");gear.owned.santa_hat=ownN(HAT)||1;if(old!==HAT){if(pack[HAT])packOut(HAT);gear.worn.hat="santa";if(old&&room(old))packIn(old)}if(myLook.hideHat){myLook.hideHat=false;saveLook()}saveVault();stash();saveSlots();refit();LOG.sync()}
function hand(){if(!ready())return;stat.santa=1;save();closeVault();signs();play()}
function show(el){const mk=(tag,cls,text,to)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;to.append(e);return e},s=step(),ok=ready(),ic=itemIcons(),pic=(k,to)=>{const i=new Image();i.src=ic[k];i.alt="";to.append(i)};el.innerHTML="";el.className="jobs yule";
 const top=mk("div","ytop",undefined,el);pic("yule:santa",mk("span","yface",undefined,top));mk("p","",s===2?"Merry Christmas! Every present is back where it belongs. "+(gear.owned.santa_hat?"Take good care of that hat.":"Did you lose your hat? Here, I always carry a spare."):ok?"All eight! You have saved Christmas. Come closer, I have something for you.":s===1?"Any luck? The five up here shine with a golden light. The other three are down in the dungeons.":"Ho ho ho! Well, almost. The sleigh hit a bump and eight presents fell off. Could you find them for me?",top).setAttribute("role","status");
 const act=mk("div","yact",undefined,top);const row=mk("div","jrow",undefined,el),card=(head,art,text,n,of)=>{const d=mk("div","job"+(s&&n>=of||s===2?" done":""),undefined,row);mk("small","",head,d);if(art.includes(":"))pic(art,mk("span","jpic yp",undefined,d));else mk("span","jpic",undefined,d).innerHTML=JOBS.draw(art);mk("b","",text,d);if(of){const b=mk("div","jbar",undefined,d);mk("i","",undefined,b).style.width=min(1,n/of)*100+"%";mk("u","",n+" / "+of,b)}return d};
 const f=s===2?LOST.length:near_(),q=s===2?FOES:min(FOES,st().foe);card("In The Retreat","yule:gift","Find the presents that shine",f,LOST.length);card("In any dungeon","foes","Defeat enemies to get presents back",q,FOES);const d=card("Reward","yule:hat","Santa hat");mk("span","ynote",statOf("hat","santa")+" with any weapon. Yours to keep.",d);
 const b=mk("button","go",s===2?gear.owned.santa_hat?"Merry Christmas":"Take the hat":ok?"Hand them over":s===1?"Keep looking":"I'll find them",act);b.onclick=s===2?()=>{if(!gear.owned.santa_hat){giveHat();SFX.play("gear");toast("Santa hat","Now on your head","#ffd45e")}else SFX.play("sleigh",{vol:.5});closeVault()}:ok?hand:s===1?()=>closeVault():accept}
// in your book, above the bounties
function book(el){if(!live||step()!==1)return;const d=document.createElement("div"),t=document.createElement("span"),u=document.createElement("small");d.innerHTML=JOBS.draw("gift");t.textContent="Santa's lost presents";u.textContent=ready()?"Take them to Santa":count_()+" / "+ALL;d.className=ready()?"done":"";d.append(t,u);el.append(d)}
const sign=put_=>{if(live)put_(SANTA[0],2.35,SANTA[1],"Santa",step()===2?"Merry Christmas!":ready()?"Take him the presents":step()===1?count_()+" of "+ALL+" presents":"Needs your help")};
// for the map: himself, and whatever is still lying about
const marks=()=>!live?[]:[["santa",...SANTA,"#ff5d6c","Santa"],...(step()===1?LOST.filter((q,i)=>!st().got.includes(i)).map(q=>["gift",...q,"#ffd45e","Present"]):[])];
const PIC={gift:["............","..yy...yy...",".y..y.y..y..","..yyyyyyy...","rrrrryrrrrr.","rrrrryrrrrr.","RRRRRyRRRRR.",".rrrryrrrr..",".rrrryrrrr..",".rrrryrrrr..",".RRRRyRRRR..","............"],santa:["............","....rrrr....","...rrrrrr...","..rrrrrrrr..","..rrrrrrRrw.",".rrrrrrr.www",".rrrrrrr..w.",".wwwwwwww...","wwwwwwwwww..","wswwswwsww..",".wwwwwwww...","............"]};
const LINES={kid:["Have you seen Santa? HE'S RIGHT THERE!","I built a snowman! It looks like you.","I've been good all year. Mostly.","Is that a real reindeer? Can I ride it?"],all:["Merry Christmas!","The tree is even bigger this year.","I'm wearing three pairs of socks.","Snow on the roof, soup on the fire. Perfect.","Careful, it's slippery by the well.","That reindeer ate my scarf."],hat:["Nice hat! Is that the real one?","Ho ho... oh. For a moment I took you for him."],lost:["Something shiny fell out of the sky last night.","I heard bells, then a bump. Then someone said a very un-Christmassy word."]};
// w: how likely, next to everything else they could say
const lines=kid=>!live?[]:[...(kid?LINES.kid:LINES.all).map(s=>[1.6,s]),...(gear.worn.hat==="santa"?LINES.hat.map(s=>[4,s]):[]),...(step()<2?LINES.lost.map(s=>[2,s]):[])];
const HO=[["Ho ho ho! Could I have a word?","Psst! Hero! I could use a hand."],["Any presents yet?","They shine in the dark. Clever, isn't it?","Mind the reindeer. He bites hats."],["Merry Christmas!","Ho ho ho! Look at that tree!","That hat has never looked better."]];
// ---------- every frame ----------
let lamp=0,done_=false;
const light=k=>{lamp=k;lit.value=k*1.15};
let last=-1;
function tick(dt){if(!live)return;still.value=calm?1:0;snowOn.value=lobby&&lobby.lands&&!lobby.room&&lobby.place!=="home"&&!playing?1:0;if(fly.length)flyTick(dt);if(!W||!lobby||!lobby.lands)return;
 const s=step();if(s!==last&&!R){last=s;light(s===2?1:0)}
 for(const k in W){const T=W[k];if(!lobby.lands[k]||!lobby.lands[k].g.visible)continue;for(const S of T.stars){const on=S===(W.hub&&W.hub.star)?s===2&&(!R||R.up):true;S.visible=on;S.rotation.y=sin(clock*.9)*.7}
  if(k!=="hub")continue;const here=lobby.place==="hub"&&!titled,p=P.m.position,m=T.santa.m,dx=p.x-m.position.x,dz=p.z-m.position.z,d=here?hypot(dx,dz):99,F=T.santa;m.visible=!CREATOR.on;
  if(!R){m.rotation.y+=turnBy((d<5.5?atan2(dx,dz):sin(clock*.4)*.35)-m.rotation.y)*min(1,dt*4);if(d<3.6&&F.quiet<performance.now()&&!menu()&&!trip&&!fallen){F.quiet=performance.now()+26e3;FOLK.speak(F,any(HO[ready()?2:s]),"Santa");emote(m,any(["wave","hop"]));SFX.play("sleigh",{vol:.4})}else if((F.wait-=dt)<0){F.wait=7+random()*6;if(d>3.6)emote(m,any(["wave","wiggle","hop"]))}}
  animate(m,dt,false,false,"walk");const h=T.deer.h;h.rotation.z=sin(clock*.9)*.06+max(0,sin(clock*.37)-.8)*-1.6;h.rotation.y=sin(clock*.53)*.22;
  T.pile.forEach((q,i)=>{const on=s===2&&(!R||R.pile>i*.07);if(on&&!q.on)q.t=R?0:9;q.on=on;q.visible=on;if(on){q.t+=dt;const k=k01(q.t/.4);q.scale.setScalar(q.at*(k<1?k*(1+.7*sin(k*PI)):1))}});
  const g=st().got;T.lost.forEach((q,i)=>{q.visible=s===1&&!g.includes(i);if(!q.visible)return;q.gift.position.y=.16+abs(sin(clock*2.4+i))*.14;q.gift.rotation.y=clock*.9+i;if(here&&!R&&hypot(p.x-q.position.x,p.z-q.position.z)<.95&&!menu()){g.push(i);spark(q.position.x,q.position.z,0xffd45e,1);emote(P.m,"hop");found()}})}
 showTick(dt)}
// ---------- handing them over: a short scene in the square ----------
let R=null,ov=null,shot=null,blend=0,bits=null;
function el_(){if(ov)return ov;const d=document.createElement("div");d.id="yshow";d.hidden=true;d.innerHTML='<i class="rt"></i><i class="rb"></i><div class="rf"></div><div class="rn" role="status"><small></small><b></b><span></span></div><button type="button">Skip</button>';$("stage").append(d);d.addEventListener("pointerdown",e=>{if(e.target.tagName!=="BUTTON"){e.preventDefault();e.stopPropagation()}});d.lastChild.onclick=()=>end();
 addEventListener("keydown",e=>{if(!R||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&R.t>.6)end()},true);return ov=d}
// when each part begins
const STAR=2.35,TOPS=3.95,HEAD=6.9,LEN=9.3,MANY=170;
function play(){const e=el_(),T=W.hub,g=new THREE.Group();world.add(g);const n=e.querySelector(".rn");n.className="rn";n.children[0].textContent="Merry Christmas";n.children[1].textContent="Santa hat";n.children[2].textContent="Yours to keep";n.style.setProperty("--c","#ffd45e");e.querySelector(".rf").style.setProperty("--c","#ffd98a");e.querySelector(".rf").className="rf";e.hidden=false;void e.offsetWidth;e.className="on";$("stage").classList.add("riting");
 firing=false;const p=P.m.position;p.set(SANTA[0]-1.2,0,SANTA[1]+.75);P.roll=0;
 if(!bits){const q=new THREE.BufferGeometry();for(const[k,s]of[["position",3],["s",1],["c",3]])q.setAttribute(k,new THREE.BufferAttribute(new Float32Array(MANY*s),s));bits=new THREE.Points(q,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,vertexShader:"attribute float s;attribute vec3 c;varying vec3 h;void main(){h=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=s*projectionMatrix[1][1]*190./max(.6,-m.z);}",fragmentShader:"varying vec3 h;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float k=1.-d;gl_FragColor=vec4(h*k*k*.85+vec3(.8)*pow(k,7.),1.);}"}));bits.frustumCulled=false;bits.renderOrder=6}
 g.add(bits);const S=star();S.visible=false;g.add(S);const H=new THREE.Group(),h=hat(H);h.position.set(0,0,0);H.visible=false;g.add(H);
 R={g,S,H,t:0,n:0,place:lobby,up:false,pile:-1,worn:false,gifts:Array.from({length:ALL},(_,i)=>{const m=gift(i);m.visible=false;g.add(m);return{m,x:SLEIGH[0]-.45+(i%4)*.32,z:SLEIGH[1]+(i%2?.14:-.16),y:.95+floor(i/4)*.24}}),rnd:Array.from({length:MANY},()=>[random(),random(),random(),random()])};blend=blend||.001;light(0);aside=lobby.others.filter(o=>o.m.visible);for(const o of aside)o.m.visible=false}
let aside=[];
function crown(r){if(r.worn)return;r.worn=true;giveHat()}
function end(){if(!R)return;const r=R;R=null;if(r.g.parent)r.g.parent.remove(r.g);r.g.remove(bits);light(1);last=2;crown(r);for(const o of aside)o.m.visible=true;aside=[];ov.className="";ov.hidden=true;$("stage").classList.remove("riting");if(P&&P.m)P.m.position.y=0;if(r.t<HEAD)toast("Santa hat","Yours to keep","#ffd45e");signs()}
const cues=r=>[...r.gifts.map((q,i)=>[.62+i*.2,()=>SFX.play("yding",{rate:pow(2,[0,2,4,5,7,9,11,12][i]/12)})]),[.1,()=>SFX.play("sleigh")],[STAR,()=>{SFX.play("arc_call",{vol:.5});emote(W.hub.santa.m,"hop")}],
 [TOPS,()=>{SFX.play("carol");SFX.play("gem_hit",{vol:.6});r.up=true;flash();shake=max(shake,.1);emote(W.hub.santa.m,"dance")}],[HEAD+.42,()=>{crown(r);SFX.play("pickup",{vol:.8});SFX.play("sleigh");J.punch=.5;flash();const n=ov.querySelector(".rn");n.className="rn on"}],[LEN-.35,()=>{ov.querySelector(".rn").className="rn off"}]];
const flash=()=>{const f=ov.querySelector(".rf");f.className="rf";void f.offsetWidth;f.className="rf on"};
const cl=new THREE.Color();
function showTick(dt){if(!R){if(blend>0){blend=max(0,blend-dt*2.4);if(!blend)shot=null}return}
 const r=R,t=r.t+=min(dt,.05),p=P.m.position;if(lobby!==r.place||playing){end();return}blend=min(1,blend+dt*2.6);const C=cues(r).sort((a,b)=>a[0]-b[0]);while(r.n<C.length&&t>=C[r.n][0])C[r.n++][1]();if(!R)return;
 r.gifts.forEach((q,i)=>{const k=(t-.12-i*.2)/.5;q.m.visible=k>0&&t<TOPS+.6;if(k<=0)return;const e=k01(k);q.m.position.set(mx(p.x,q.x,e),mx(.7,q.y,e)+sin(e*PI)*.9,mx(p.z,q.z,e));q.m.rotation.y=i+e*5;q.m.scale.setScalar(.62*min(1,k*5))});
 const u=(t-STAR)/(TOPS-STAR);r.S.visible=u>0&&u<1;if(r.S.visible){const e=sm(u);r.S.position.set(mx(SANTA[0],TREE[0],e)+sin(u*PI*2)*.5,mx(1.75,TOP+.2,sm(u*1.05))+sin(u*PI)*1.1,mx(SANTA[1],TREE[1],e));r.S.rotation.y=t*7;r.S.scale.setScalar(min(1,u*6)*(1+.25*sin(u*PI)))}
 if(t>TOPS){lit.value=max(lit.value,(t-TOPS)/1.15*1.2);r.pile=t-TOPS-.75}
 const face=t<HEAD-.7?t<STAR?atan2(SLEIGH[0]-p.x,SLEIGH[1]-p.z):atan2(TREE[0]-p.x,TREE[1]-p.z):0;P.m.rotation.y+=turnBy(face-P.m.rotation.y)*min(1,dt*7);const m=W.hub.santa.m;m.rotation.y+=turnBy((t<STAR?atan2(p.x-m.position.x,p.z-m.position.z):t<HEAD-.7?atan2(TREE[0]-m.position.x,TREE[1]-m.position.z):-.35)-m.rotation.y)*min(1,dt*6);
 const h=(t-HEAD)/.42;r.H.visible=h>0&&h<1;if(r.H.visible){const e=h*h;r.H.position.set(p.x,mx(2.5,.975,e),p.z);r.H.rotation.y=(1-h)*5;r.H.scale.setScalar(1.1)}const j=(t-HEAD-.42)/.45;P.m.position.y=j>0&&j<1?sin(j*PI)*.3:0;
 dust(r,t);if(t>=LEN)end()}
function dust(r,t){const A=bits.geometry.attributes,p=P.m.position;for(let i=0;i<MANY;i++){const[a,b,c,d]=r.rnd[i];let x=0,y=-9,z=0,s=0;cl.setHex(i%3?0xffd070:BULB[i%5]);
  if(t>STAR&&t<TOPS&&i%3){const k=(t-STAR)/(TOPS-STAR),q=k-a*.28;if(q>0&&r.S.visible){const e=sm(q),f=(k-q)/.28;x=mx(SANTA[0],TREE[0],e)+sin(q*TAU)*.5+(b-.5)*.5*f;y=mx(1.75,TOP+.2,sm(q*1.05))+sin(q*PI)*1.1-f*.45*c;z=mx(SANTA[1],TREE[1],e)+(d-.5)*.5*f;s=(.1+.14*b)*(1-f)}}
  else if(t>TOPS&&t<HEAD+.2){const k=(t-TOPS)/(1.1+1.5*b);if(k<1){const an=a*TAU+k,R_=(.3+2.6*c)*(1-pow(1-k,3));x=TREE[0]+cos(an)*R_;z=TREE[1]+sin(an)*R_;y=TOP+.3+(d*2.2-.6)*(1-pow(1-k,3))-4.6*k*k;s=(.12+.22*d)*(1-k)*min(1,k*12)}}
  else if(t>HEAD+.42){const k=(t-HEAD-.42)/(.7+.9*b);if(k<1){const an=a*TAU,R_=.3+(.5+.7*c)*(1-pow(1-k,3));x=p.x+cos(an)*R_;z=p.z+sin(an)*R_;y=1.15+d*.9*(1-pow(1-k,2))-.9*k*k;s=(.08+.13*c)*(1-k)}}
  A.position.setXYZ(i,x,y,z);A.s.setX(i,s);A.c.setXYZ(i,cl.r,cl.g,cl.b)}A.position.needsUpdate=A.s.needsUpdate=A.c.needsUpdate=true}
// from the sleigh, up to the top of the tree, and back down to you
function cam(c){if(R){for(const f of FOLK.towns.hub.list)if(f.m.position.z>.9)f.m.visible=false;const t=R.t,q=[SANTA[0]-1.2,SANTA[1]+.75],K=[[0,[3.4,2.5,6.6],[3.4,.95,.5],40],[STAR-.2,[3.1,2.3,6.1],[3.4,1,.4],40],[TOPS,[1.1,2.7,3.6],[.1,4,-7.6],50],[HEAD-1.25,[.3,3.3,4.2],[0,3.35,-7.6],48],[HEAD-.1,[q[0]+.55,1.25,q[1]+3.1],[q[0]+.12,.98,q[1]],38],[LEN,[q[0]+.25,1.15,q[1]+2.75],[q[0]+.1,.92,q[1]],38]];let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[min(i+1,K.length-1)],k=a===b?1:sm((t-a[0])/(b[0]-a[0])),m=j=>V(...[0,1,2].map(n=>mx(a[j][n],b[j][n],k)));shot={p:m(1),l:m(2),f:mx(a[3],b[3],k)}}
 if(!shot||!(blend>0))return;const w=sm(blend),f=c.aspect<1.25?Math.atan(Math.tan(shot.f/2*PI/180)*min(1.8,1.25/c.aspect))*360/PI:shot.f,q0=c.quaternion.clone(),p0=c.position.clone(),f0=c.fov;c.position.copy(shot.p);c.lookAt(shot.l);c.position.lerpVectors(p0,c.position.clone(),w);c.quaternion.copy(q0.slerp(c.quaternion.clone(),w));c.fov=mx(f0,f,w);c.updateProjectionMatrix()}
// arms up while the hat comes down
function pose(){if(!R||!P)return;const u=P.m.userData,t=R.t,k=sm((t-HEAD-.35)/.2)*(1-sm((t-HEAD-1.4)/.4));if(u.arms&&k>0)[0,1].forEach(i=>{const e=u.arms[i].rotation;e.x=mx(e.x,-3,k);e.z=mx(e.z,(i?1:-1)*.35,k)})}
const model=k=>{if(k==="gift")return gift(0);if(k==="hat"){const g=new THREE.Group();hat(g);return g}const m=santa(),u=m.userData,g=new THREE.Group();g.add(u.head);return g};
Object.assign(JOBS.PIC,PIC);
return{live,season,hat,house,fill,stand,spots,crowd,whiten,ground,snows,tick,at,open,show,book,sign,marks,PIC,died,lines,model,cam,pose,near:()=>blend>.35,busy:()=>!!R,skip:()=>end(),step,ready,_:{st,LOST,SANTA,TREE,hand,accept,W:()=>W,get:()=>R,to:t=>{if(R){R.t=t;blend=1}},giveHat,count:count_}}})();
