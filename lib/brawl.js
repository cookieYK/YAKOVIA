// Weapons you wear on both hands: the Big Fella's fists and the dragon claws, one of fire and one of ice.
// How they look, how the body moves with them, the marks they leave and their special attacks
"use strict";
window.BRAWL=(()=>{const T=THREE,{sin,cos,PI,max,min,abs,hypot,atan2,pow,random,floor}=Math,k01=v=>max(0,min(1,v)),sm=t=>{t=k01(t);return t*t*(3-2*t)},out=t=>1-pow(1-k01(t),3),mx=(a,b,k)=>a+(b-a)*k;
const KINDS=new Set(["fella","claw"]),is=k=>KINDS.has(k),hands=k=>k==="fists"||KINDS.has(k),ofId=id=>is(baseOf(id));
// ---------- what they look like ----------
// Everything hangs on the arm: down is along the arm, forward is the back of the hand
const FLESH=0x79b356,NAIL=0xc9dca0;
function mitt(k){const g=new T.Group(),p=(w,h,d,x,y,z,c,line,r)=>part(g,w,h,d,x,y,z,c,line,r);
 // the palm, four thick fingers folded under, and a thumb across them
 sculpt(g,[[-.45,.3,.27,-.005],[-.4,.36,.325,0],[-.3,.355,.325,.004],[-.24,.28,.265,0],[-.185,.2,.195,0],[-.165,.17,.165,0]],0,0,0,FLESH);
 for(let i=0;i<4;i++){const x=(i-1.5)*.092,h=i===0||i===3?.012:0;p(.09,.115,.2,x,-.462+h,.045,FLESH,true,.036);p(.086,.1,.12,x,-.448+h,-.095,FLESH,true,.034);p(.07,.03,.075,x,-.522+h,.075,NAIL,false,.012)}
 const t=p(.1,.115,.235,-k*.1,-.375,-.15,FLESH,true,.04);t.rotation.set(.25,-k*.95,0);p(.06,.05,.05,k*.0,-.39,-.215,NAIL,false,.014);
 return g}
const HEAT={hide:0x452431,plate:0x8e2f22,edge:0xe8742c,blade:0xff8a35,core:0xffe39a,eye:0xffd05a},COLD={hide:0x24375f,plate:0x3f79b8,edge:0x9fd8f4,blade:0x86d3f7,core:0xf2fdff,eye:0xdffaff};
const glowM=c=>mat("gem"+c+"/1",()=>new T.MeshBasicMaterial({color:c}));
// a talon or a horn: four flat sides along a bent line, thick at the root and running out to a point. from: where along it to begin
const spikes_=new Map();function spike(line,w,d,o={}){const key=JSON.stringify([line,w,d,o]);let g=spikes_.get(key);if(g)return g;const c=new T.CatmullRomCurve3(line.map(([z,y])=>new T.Vector3(0,y,z))),n=o.n||9,P=[],I=[],from=o.from||0,G=o.grow||0;
 for(let i=0;i<=n;i++){const t=from+(1-from)*i/n,q=c.getPoint(t),g_=c.getTangent(t),k=pow(max(0,1-t),o.bend||.72)*(o.bulge?1+o.bulge*sin(min(1,t*2.6)*PI):1),W=w*k+G,D=d*k+G,ny=-g_.z,nz=g_.y;for(const[a,b]of[[0,-1],[1,.1],[0,1],[-1,.1]])P.push([a*W,q.y+ny*b*D+(i===n?g_.y*G*2:0),q.z+nz*b*D+(i===n?g_.z*G*2:0)])}
 const v=[],tri=(a,b,c)=>v.push(...P[a],...P[b],...P[c]);for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;tri(a,a+4,b);tri(b,a+4,b+4)}tri(0,1,2);tri(0,2,3);g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.computeVertexNormals();g.userData.keep=true;spikes_.set(key,g);return g}
function grow(to,line,w,d,c,o={}){const m=part(to,.1,.1,.1,0,0,0,c,false);m.geometry=spike(line,w,d,o);if(o.line!==false)m.add(new T.Mesh(spike(line,w,d,{...o,grow:.0085}),ink));if(o.glow){m.material=glowM(c);m.castShadow=false}return m}
function talon(k,ice){const C=ice?COLD:HEAT,g=new T.Group(),p=(w,h,d,x,y,z,c,line,r)=>part(g,w,h,d,x,y,z,c,line,r);
 // a scaled glove with a dragon's brow over the knuckles: horns laid back along the arm, eyes either side
 sculpt(g,[[-.17,.19,.205],[-.09,.205,.225],[-.015,.185,.2]],0,0,0,C.hide);sculpt(g,[[-.025,.205,.22],[.005,.21,.225]],0,0,0,C.edge,false);
 for(let i=0;i<3;i++)carve(g,mirror([[0,-.055],[.05,-.02],[.066,.03],[0,.05]]),.035,0,-.045-i*.052,.108+i*.006,i%2?C.edge:C.plate,{plane:"xy",line:false,bevel:.008}).rotation.x=-.12;
 sculpt(g,[[-.27,.17,.15,.01],[-.225,.225,.2,.012],[-.17,.21,.21,.004]],0,0,0,C.plate);
 for(const s of[-1,1]){const h=new T.Group();h.position.x=s*.08;h.rotation.z=-s*.16;g.add(h);grow(h,[[.07,-.215],[.12,-.2],[.165,-.165],[.21,-.115]],.028,.036,C.edge);const e=p(.05,.032,.03,s*.062,-.222,.112,C.eye,false);e.material=glowM(C.eye);e.rotation.z=s*.45}
 // three long talons out of its mouth, bending down at the tips: dark at the root, hot or frozen at the point
 const B=g.userData.blades=joint(g,0,-.21,.045);for(let i=0;i<3;i++){const s=i-1,h=new T.Group();h.position.x=s*.07;h.rotation.z=s*.17;B.add(h);const L=i===1?1.1:.95,C_=ice?[[0,.02],[.034,-.12*L],[.036,-.27*L],[-.02,-.4*L],[-.1,-.5*L]]:[[0,.02],[.045,-.13*L],[.035,-.29*L],[-.04,-.42*L],[-.15,-.49*L]],o=ice?{n:5,bend:.62,bulge:.12}:{n:9,bend:.7,bulge:.16};
  grow(h,C_,.034,.05,C.blade,o);grow(h,C_,.036,.052,C.core,{...o,from:.55,line:false,glow:true})}
 return g}
const make=(id,i)=>baseOf(id)==="claw"?talon(i?1:-1,!i):mitt(i?1:-1);
// both together, for pictures and for what lies on the floor
function show(id){const g=new T.Group();for(const i of[0,1]){const m=make(id,i),k=i?1:-1;if(baseOf(id)==="claw"){m.position.set(k*.2,.3,0);m.rotation.set(0,0,k*.16)}else{m.position.set(k*.23,.33,i?.05:-.05);m.rotation.set(0,k*.25,k*.12)}g.add(m)}const h=new T.Group();g.rotation.x=PI/2;h.add(g);return h}
const TURN=1.35,REST=.46;
// whatever sits inside the glove, hand, cuff or armour, stays off so nothing shows through
const bare=(a,y)=>{a.updateMatrixWorld(true);const inv=new T.Matrix4().copy(a.matrixWorld).invert(),v=new T.Vector3();a.traverse(o=>{if(!o.isMesh||o.material===ink)return;const p=o.geometry.attributes.position,b=new T.Box3(),m=inv.clone().multiply(o.matrixWorld);for(let i=0;i<p.count;i++)b.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(m));if(b.max.y-b.min.y<.34&&b.max.x-b.min.x<.36&&(b.min.y+b.max.y)/2<y&&b.max.y<y+.13)o.visible=false})};
// under a metal shoulder the arm is dressed in the same metal, pattern of its stone and all, so no shirt shows above the glove
const plated=a=>{const l=a.children.filter(o=>o.isMesh&&o.visible&&o.material!==ink),big=l.slice(1).sort((p,q)=>q.geometry.attributes.position.count-p.geometry.attributes.position.count)[0];if(big){l[0].material=big.material;SOUL.wrap(a)}};
function wear(u,arms,id,g){if(!ofId(id))return;u.ext=REST;u.root=g;for(const a of arms)bare(a,baseOf(id)==="claw"?-.05:-.15);if(PLATE[u.chest])arms.forEach(plated);u.mitts=arms.map((a,i)=>{const m=make(id,i),h=new T.Group();h.add(m);h.position.y=-(u.E||0)*.6;if(baseOf(id)==="claw"){m.scale.setScalar(1.12);m.rotation.y=(i?1:-1)*TURN;m.userData.blades.scale.y=REST;h.userData.blades=m.userData.blades}else{m.scale.setScalar(.94);m.rotation.y=(i?1:-1)*TURN}m.updateMatrix();h.userData.at=m.matrix.clone();h.userData.y=h.position.y;a.add(h);return h})}
// both hands grow round the wrist, not away from it
const swell=(h,k)=>{h.scale.setScalar(k);h.position.y=h.userData.y+.18*(k-1)};
// at rest the talons are drawn in, so they hang at your sides without scraping the floor. They slide out for a fight
function hang(u,dt){if(u.kind!=="claw"){for(const h of u.mitts)if(h.scale.x!==1)swell(h,mx(h.scale.x,1,1-Math.exp(-dt*12)));return}const to=u.out>0||u.act?1:REST;if(abs(u.ext-to)<.001)return;u.ext+=(to-u.ext)*(1-Math.exp(-dt*(to>.9?26:7)));for(const h of u.mitts)h.userData.blades.scale.y=u.ext}
// ---------- big hands keep out of the way ----------
// a few points round each hand. Whatever the pose, they stay outside your own chest and head and above the floor
const FP=[];for(const x of[-.16,.16])for(const z of[-.17,.15])for(const y of[-.16,-.27,-.39,-.5])FP.push([x*(y>-.2?.8:1),y,z*(y>-.2?.8:1)]);for(const y of[-.27,-.39])FP.push([0,y,-.2],[0,y,.19],[-.19,y,0],[.19,y,0]);
const TP=e=>{const l=[];for(const s of[-1,0,1]){const L=s?.95:1.08;l.push([s*(.07+.085*L*e),-.21-.5*L*e,-.12],[s*(.07+.05*e),-.21-.3*L*e,.07]);if(s)l.push([s*.1,-.2,.1],[s*.1,-.2,-.09],[s*.1,-.08,-.1],[s*.115,-.13,.2],[s*.12,-.02,.06],[s*.12,-.02,-.07],[s*.125,-.1,0],[s*.12,-.19,0])}return l};
const Q=new T.Vector3(),D_=new T.Vector3(),MX=new T.Matrix4(),QI=new T.Quaternion(),GAP=.02;
function trunk(u){if(u.trunk)return u.trunk;const b=new T.Box3(),v=new T.Vector3();for(const o of u.body.children)if(o.isMesh&&o.material!==ink){o.updateMatrix();const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)b.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(o.matrix))}if(b.isEmpty())return[.2,.17,.2,.6];const y=u.body.position.y;return u.trunk=[min(u.chest==="ash"?.35:.27,max(-b.min.x,b.max.x)),min(.23,max(-b.min.z,b.max.z)),y+b.min.y,y+b.max.y]}
function apart(u,posed){const[tx,tz,y0,y1]=trunk(u),claw=u.kind==="claw",P=claw?TP(u.ext):FP,rig=u.rig;rig.updateWorldMatrix(true,false);const e=rig.matrixWorld.elements,gy=u.root.matrixWorld.elements[13],n=e[1]*e[1]+e[5]*e[5]+e[9]*e[9];
 for(const i of[0,1]){const s=i?1:-1,a=u.arms[i],h=u.mitts[i];h.position.set(0,h.userData.y+.18*(h.scale.x-1),0);
  for(let pass=0;pass<2;pass++){a.updateMatrix();h.updateMatrix();MX.multiplyMatrices(a.matrix,h.matrix).multiply(h.userData.at);let X=0,Z=0,low=9;
   for(const p of P){Q.set(...p).applyMatrix4(MX);const box=(hx,hz)=>{hx+=GAP;hz+=GAP;const f=(Q.x/hx)**2,g=(Q.z/hz)**2;if(f+g>=1)return;X=max(X,hx*Math.sqrt(1-g)-s*Q.x);Z=max(Z,hz*Math.sqrt(1-f)-Q.z)};if(Q.y>y0-.02&&Q.y<y1)box(tx,tz);else if(Q.y>=y1&&Q.y<1.12)box(.31,.31);else if(Q.y<=y0-.02&&!posed)box(.19,.13)}
   D_.set(0,0,0);if(X<Z)D_.x=s*X;else D_.z=Z;for(const p of P){Q.set(...p).applyMatrix4(MX).add(D_);low=min(low,e[1]*Q.x+e[5]*Q.y+e[9]*Q.z+e[13]-gy)}
   if(low<GAP){const k=(GAP-low)/n;D_.x+=e[1]*k;D_.y+=e[5]*k;D_.z+=e[9]*k}if(D_.lengthSq()<1e-8)break;
   if(posed)a.position.add(D_);else h.position.add(D_.applyQuaternion(QI.copy(a.quaternion).invert()))}}}
// rolled up in a ball there is no room for them
function tuck(u,k){for(const h of u.mitts){swell(h,1-.38*k);if(h.userData.blades)h.userData.blades.scale.y=u.ext=mx(u.ext,.2,k)}}
// ---------- how the body moves ----------
const R=(u,i,x,y,z,roll=0)=>{DEEDS.reach(u,i,x,y,z);if(roll)u.arms[i].quaternion.multiply(QY.setFromAxisAngle(UPY,roll))},QY=new T.Quaternion(),UPY=new T.Vector3(0,1,0);
// where a hand is in a rake: high and wide, across the front, low on the other side. s: which side it comes from
const PATH=[[.56,.84,.02],[.56,.78,.24],[.24,.64,.56],[-.12,.5,.54],[-.24,.46,.44]];
function along(L,q,s){q=k01(q)*(L.length-1);const i=min(L.length-2,floor(q)),f=q-i,a=L[i],b=L[i+1];return[mx(a[0],b[0],f)*s,mx(a[1],b[1],f),mx(a[2],b[2],f)]}
const GUARD_=[[-.3,.5,.27],[.24,.57,.33]];
function pose(u,move,k){const rig=u.rig,claw=u.kind==="claw";u.posed=true;for(const a of u.arms)a.scale.setScalar(1);let tw=0,lean=claw?.17:.09,lift=0,sq=claw?.95:1,a0=claw?-.34:-.2,a1=claw?.34:.2,big=[1,1],side=0;const beat=sin(u.t*(claw?3.4:4.6))*.012;
 const H=[[...GUARD_[0],-.5],[...GUARD_[1],.5]];if(claw){H[0]=[-.5,.45,.2,-.55];H[1]=[.48,.48,.25,.55]}else{H[0]=[-.36,.5,.27,.4];H[1]=[.34,.55,.34,-.4]}H[0][1]+=beat;H[1][1]-=beat;
 const M=move&&MOVES[move],at=M?M.at:1,q=k/at,af=k01((k-at)/(1-at));
 const swipe=(i,e,back)=>{const s=i?1:-1,g=H[i],p=along(PATH,e,s),w=back;H[i]=[mx(p[0],g[0],w),mx(p[1],g[1],w),mx(p[2],g[2],w),mx(s*.95,g[3],w)];return s*(e<.5?.7*(1-e*2):-.75*(e*2-1))*(1-w)};
 if(move==="rakeR"||move==="rakeL"){const i=move==="rakeR"?1:0,wind=sm(q/.55),e=q<.55?0:min(1,(q-.55)/.75);tw=swipe(i,e,q<.55?1-wind:sm((af-.45)/.55));lean+=.14*sm(e)*(1-sm(af));side=i?1:-1;a0-=.2*side*e*(1-af);a1+=.2*side*e*(1-af)}
 else if(move==="rend"){const w=q<.6?sm(q/.6):1,e=q<.6?0:out((q-.6)/.5),b=sm((af-.45)/.55);for(const i of[0,1]){const s=i?1:-1,g=H[i],hi=[s*.5,1.0,.02],lo=[-s*.18,.48,.6],m=q<.6?[mx(g[0],hi[0],w),mx(g[1],hi[1],w),mx(g[2],hi[2],w)]:[mx(hi[0],lo[0],e),mx(hi[1],lo[1],e),mx(hi[2],lo[2],e)+.18*sin(e*PI)];H[i]=[mx(m[0],g[0],b),mx(m[1],g[1],b),mx(m[2],g[2],b),s*.8*(1-b)+g[3]*b]}
  lean=mx(-.2*w,.42,e)*(1-b)+.17*b;lift=.26*sin(k01(q)*PI);sq=mx(1,.84,e*(1-b));a0=-.6*w*(1-b);a1=.5*w*(1-b)}
 else if(move==="flurry"){const n=u.flN||9,G=FL,t=k*(G.lead+n*G.gap+G.end),i0=floor((t-G.lead)/G.gap),f=((t-G.lead)/G.gap)-i0;lean=.3;sq=.88;a0=-.55;a1=.5;
  if(t<G.lead){const e=sm(t/G.lead);tw=swipe(1,0,1-e);lean=mx(.17,.3,e)}
  else if(i0<n){for(const d of[1,0]){const j=i0-d;if(j<0)continue;const i=j%2?0:1,e=(f+d)*.95;const y=swipe(i,min(1,e),d&&f>.55?sm((f-.55)/.45)*.75:0);if(!d)tw=y*1.15}const j=(i0+1)%2?0:1;if(f>.55){const g=H[j],p=along(PATH,0,j?1:-1),w=sm((f-.55)/.45);H[j]=[mx(g[0],p[0],w),mx(g[1],p[1],w),mx(g[2],p[2],w),g[3]]}lift=.03*sin(f*PI)}
  else{const e=(t-G.lead-n*G.gap)/G.end,w=sm(e/.3),x=e<.3?0:out((e-.3)/.16),b=sm((e-.66)/.34);for(const i of[0,1]){const s=i?1:-1,g=[[-.5,.45,.2],[.48,.48,.25]][i],hi=[s*.5,1.02,.02],lo=[-s*.2,.48,.62];H[i]=[mx(mx(mx(H[i][0],hi[0],w),lo[0],x),g[0],b),mx(mx(mx(H[i][1],hi[1],w),lo[1],x),g[1],b),mx(mx(mx(H[i][2],hi[2],w),lo[2],x)+.2*sin(x*PI),g[2],b),s*mx(.85,.5,b)]}lean=mx(mx(.3,-.24,w),.5,x)*(1-b)+.17*b;lift=.34*sin(k01(e/.46)*PI);sq=mx(1,.8,x*(1-b))}}
 else if(move==="bopR"||move==="bopL"){const i=move==="bopR"?1:0,s=i?1:-1,g=H[i],w=q<.5?sm(q/.5):1,e=q<.5?0:out((q-.5)/.5),b=sm((af-.25)/.75),A=[s*.44,.52,-.2],B=[s*.05,.58,.66];H[i]=[mx(q<.5?mx(g[0],A[0],w):mx(A[0],B[0],e),g[0],b),mx(q<.5?mx(g[1],A[1],w):mx(A[1],B[1],e),g[1],b)+.05*sin(e*PI)*(1-b),mx(q<.5?mx(g[2],A[2],w):mx(A[2],B[2],e),g[2],b),g[3]];
  tw=s*mx(.75*w,-.85,e)*(1-b);lean=mx(-.05*w,.26,e)*(1-b)+.09*b;big[i]=1+.24*e*(1-b)+.08*w*(1-e);a0=-.3-.3*s*(w-e*2)*(1-b);a1=.3+.3*s*(w-e*2)*(1-b);sq=1-.09*w*(1-e)}
 else if(move==="pound"||move==="smash"){const S_=move==="smash",w=S_?sm(q/.34):sm(q/.45),up=S_?sm((q-.3)/.4):sm((q-.35)/.35),e=q<.86?0:pow((min(1,q)-.86)/.14,1.6),b=sm((af-(S_?.5:.4))/(S_?.5:.6));
  const dn=[[.3,.36,-.24],[.27,.36,-.2]],hi=[.21,1.2,-.06],lo=[.21,.36,.66];for(const i of[0,1]){const s=i?1:-1,g=H[i],m=j=>{const c=mx(g[j]*(j?1:s),dn[i][j],w*(S_?1:.4));return mx(mx(c,hi[j],up),lo[j],e)};const x=m(0)*s,y=m(1),z=m(2)+.3*sin(e*PI);H[i]=[mx(x,g[0],b),mx(y,g[1],b),mx(z,g[2],b),mx(mx(g[3],s*.2,w),g[3],b)];big[i]=1+(S_?.55:.22)*up*(1-b)}
  const jump=S_?1.15:.32;lift=q<1?jump*sin(k01((q-.26)/.74)*PI*.96)*(q<.26?0:1):0;if(q>=1)lift=0;lean=mx(mx(.3*w,-.38,up),.62,e)*(1-b)+.09*b;sq=q<.3?1-.2*w*(S_?1:.5):q<1?mx(.8,1.1,up)*(1-e*.1):mx(S_?.74:.84,1,sm(af/.55));a0=mx(-.4*w,-1.25,up)*(q<1?1:1-af)-(q>=1?.55*(1-b):0);a1=mx(.3*w,.35,up)*(q<1?1:1-af)+(q>=1?.6*(1-b):0)}
 rig.rotation.set(lean,tw,side*.04);rig.position.y=lift;rig.position.x=0;rig.scale.set(1+(1-sq)*.5,sq,1+(1-sq)*.5);u.head.rotation.set(-lean*.6,-tw*.75,0);u.legs[0].rotation.x=a0;u.legs[1].rotation.x=a1;
 for(const i of[0,1]){if(claw)H[i][3]-=(i?1:-1)*.95;R(u,i,...H[i]);if(u.mitts)swell(u.mitts[i],big[i])}
 if(BODY_[move]){const B=BODY_[move],v=q<1?mx(B[0],B[1],pow(k01(q),2)):B[1]*(1-sm(af));rig.position.z=v}else rig.position.z=0}
const BODY_={rakeR:[-.06,.18],rakeL:[-.06,.18],rend:[-.1,.22],flurry:[0,.14],bopR:[-.1,.22],bopL:[-.1,.22],pound:[-.06,.2],smash:[-.08,.2]};
// ---------- three claw marks through the air ----------
let rakeG=null,cutG=null;const pool=[],live=[];
function marks(paths){const P=[],A=[],I=[];for(const[pts,w,lag]of paths){const b=P.length/3,n=pts.length;pts.forEach(([x,y,z,nx,ny,nz],i)=>{const t=i/(n-1);for(const s of[-1,1]){P.push(x+nx*w*s,y+ny*w*s,z+nz*w*s);A.push(t,s,lag)}if(i){const k=b+i*2;I.push(k-2,k-1,k,k-1,k+1,k)}})}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("way",new T.Float32BufferAttribute(A,3));g.setIndex(I);return g}
const arcs=()=>rakeG||(rakeG=marks([.78,1.04,1.3].map((r,i)=>{const p=[],a=i===1?1.2:1.02;for(let j=0;j<=26;j++){const q=mx(-a,a,j/26);p.push([sin(q)*r,(i-1)*-.05,cos(q)*r,sin(q)*.95,.3,cos(q)*.95])}return[p,i===1?.105:.085,i*.07]})));
const cuts_=()=>cutG||(cutG=marks([-1,0,1].map(i=>{const p=[];for(let j=0;j<=14;j++){const q=j/14*2-1;p.push([q*(i?.42:.56)+i*.1,-q*(i?.4:.52)+i*.24+.08*(1-q*q),0,.68,.73,0])}return[p,i?.06:.075,(i+1)*.09]})));
const shader=ice=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{head:{value:0},tail:{value:0},seed:{value:0},a:{value:new T.Color(ice?0x2f7fe0:0xe2371a)},b:{value:new T.Color(ice?0x7fdcff:0xff9a2e)},c:{value:new T.Color(ice?0xffffff:0xfff2b8)}},
 vertexShader:"attribute vec3 way;varying vec3 q;void main(){q=way;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:`uniform float head,tail,seed;uniform vec3 a,b,c;varying vec3 q;
 float h(float x){return fract(sin(x*91.7+seed)*437.5);}
 void main(){float t=q.x,k=head*1.25-q.z,l=tail*1.25-q.z;if(t>k||t<l)discard;float span=max(.001,min(1.,k)-max(0.,l)),u=(t-max(0.,l))/span;
  float w=pow(max(0.,sin(3.1416*pow(u,1.35))),.62);${ice?"float n=t*17.;w*=mix(.72,1.,abs(fract(n)-.5)*2.*h(floor(n))+.35*h(floor(n)+3.));":"w*=.8+.2*sin(t*34.+seed+q.y*1.6)*sin(t*13.-seed);"}
  float e=abs(q.y);if(e>w)discard;e/=max(w,.001);vec3 z=e<.34?c:e<.7?b:a;gl_FragColor=vec4(z,${ice?".96":"1."});
  #include <encodings_fragment>
 }`});
function mark(ice,cut){const at=pool.findIndex(o=>o.ice===ice);let o=at>=0?pool.splice(at,1)[0]:null;if(!o){o={ice,m:new T.Mesh(arcs(),shader(ice))};o.m.frustumCulled=false;o.m.userData.fixed=true}o.m.geometry=cut?cuts_():arcs();o.m.material.depthTest=!cut;o.m.renderOrder=cut?7:5;o.m.material.uniforms.seed.value=random()*40;o.m.material.uniforms.head.value=o.m.material.uniforms.tail.value=0;o.t=0;o.m.scale.setScalar(1);o.m.rotation.set(0,0,0);live.push(o);world.add(o.m);return o}
// ice or fire: which claw. s: the side it comes from. tilt: how steep
const E=new T.Euler(0,0,0,"YXZ");
function rake(x,y,z,aim,s,ice,o={}){const m=mark(ice);m.dur=o.dur||.26;m.m.position.set(x,y,z);m.m.quaternion.setFromEuler(E.set(o.dip??.12,aim,s*(o.tilt??.62)));const k=o.size||1;m.m.scale.set(k*-s,k,k);
 const c=ice?[0xbfefff,0x7fd0ff,0xffffff]:[0xff8a3a,0xffc25a,0xff5a20];for(let i=0;i<(o.few?4:7);i++){const a=aim+(random()-.5)*1.7,r=(.8+random()*.5)*k,v=1+random()*1.8;FLECK.bit(c[i%3],x+sin(a)*r,y+(random()-.5)*.5,z+cos(a)*r,.045+random()*.05,sin(a)*v-cos(aim)*s*1.4,(ice?.6:1.6)+random()*1.4,cos(a)*v+sin(aim)*s*1.4,.34+random()*.2,ice?9:3)}return m}
function scar(f,ice,big,s){const q=f.m.position,h=min(1.3,(f.spec?f.spec.top:1.4)*.55),m=mark(ice,true),k=(f.type==="boss"?1.7:1)*(big?1.25:.85);m.dur=.24;V.copy(cam.position).sub(H_.set(q.x,q.y+h,q.z)).normalize();m.m.position.set(q.x,q.y+h,q.z).addScaledVector(V,(f.r||.4)*.9);m.m.quaternion.copy(cam.quaternion);m.m.rotateZ((random()-.5)*.5);m.m.scale.set(k*s,k,k)}
const V=new T.Vector3(),H_=new T.Vector3();
// ---------- the floor when the Big Fella's fists come down on it ----------
let crackG=null;const CR=new T.Color();function crackGeo(){if(crackG)return crackG;const P=[],W=[],I=[],Rn=seeded(37);for(let i=0;i<4;i++)Rn();const line=(x,z,a,l,w,b0,span)=>{const n=6,L=[];let h=a;for(let j=0;j<=n;j++){L.push([x,z]);h=a+(Rn()-.5)*1.25;x+=sin(h)*l/n;z+=cos(h)*l/n}const b=P.length/3;L.forEach(([X,Z],j)=>{const[A,B]=L[max(0,j-1)],[C,D]=L[min(n,j+1)],d=hypot(C-A,D-B)||1,k=w*(1-j/n)+.004;for(const s of[-1,1]){P.push(X-(D-B)/d*k*s,0,Z+(C-A)/d*k*s);W.push(b0+j/n*span,s)}if(j){const q=b+j*2;I.push(q-2,q-1,q,q-1,q+1,q)}});return L};
 for(let i=0;i<10;i++){const a=(i+Rn()*.5)/10*PI*2,L=line(sin(a)*.12,cos(a)*.12,a,.62+Rn()*.38,.062,0,1);if(i%3!==2){const q=L[2+(i%2)];line(q[0],q[1],a+(i%2?.8:-.8),.3+Rn()*.15,.034,.4,.5)}}
 for(let i=0;i<7;i++){const a=i/7*PI*2+Rn()*.4,r=.36+Rn()*.06;line(sin(a)*r,cos(a)*r,a+1.7,.3,.03,.25,.3)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("way",new T.Float32BufferAttribute(W,2));g.setIndex(I);return crackG=g}
function crack(x,z,r,y=.02){const m=new T.Mesh(crackGeo(),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,uniforms:{grow:{value:0},heat:{value:1},fade:{value:1},hue:{value:new T.Color(0xb4ff5a)}},vertexShader:"attribute vec2 way;varying vec2 q;void main(){q=way;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:`uniform float grow,heat,fade;uniform vec3 hue;varying vec2 q;void main(){if(q.x>grow)discard;float e=abs(q.y);vec3 c=mix(vec3(.05,.035,.07),mix(hue,vec3(1.,1.,.8),.35),heat*step(e,.5));gl_FragColor=vec4(c,fade);
  #include <encodings_fragment>
 }`}));m.frustumCulled=false;m.renderOrder=2;m.position.set(x,y,z);m.scale.setScalar(r);m.rotation.y=random()*6;world.add(m);const U=m.material.uniforms;later({t:0,dur:1.7,mesh:m,tick:t=>{U.grow.value=out(t/.16);U.heat.value=max(0,1-t/.55);U.fade.value=1-sm((t-1.1)/.6)},done:()=>m.material.dispose()})}
// slabs of the floor thrown up in a ring, standing a moment, then dropping back
function slabs(x,z,r,y=0){const g=new T.Group(),L=[],C=theme&&playing?theme.stone:[0x6a6280,0x58526e,0x7a7298];g.position.set(x,y,z);for(const[n,R_,h,w0]of[[7,.5,.3,.0],[11,.86,.46,.07]])for(let i=0;i<n;i++){const a=(i+random()*.5)/n*PI*2,b=new T.Group(),w=.2+random()*.16,H=h*(.75+random()*.5);part(b,w,H,.13+random()*.08,0,H*.3,0,C[i%C.length],true,.03);b.position.set(sin(a)*r*R_,-H,cos(a)*r*R_);b.rotation.set(.55+random()*.3,a,(random()-.5)*.5,"YXZ");g.add(b);L.push({b,H,w:w0+random()*.03})}
 world.add(g);later({t:0,dur:1.05,mesh:g,tick:t=>{for(const{b,H,w}of L){const q=t-w;b.position.y=q<0?-H:-H+H*1.02*out(q/.1)*(1-pow(k01((q-.42)/.45),2))}},done:()=>g.traverse(o=>{if(o.geometry&&!sharedGeo(o.geometry)&&o.geometry!==0&&!o.geometry.userData.keep)0})})}
let ringG=null;function rings_(x,z,r,y=.06){if(!ringG)ringG=new T.RingGeometry(.86,1,56);for(const[k,c,d,w]of[[1,0xeaffc4,.34,0],[1.28,0x9be05a,.46,.05],[.7,0xffffff,.26,.02]]){const m=new T.Mesh(ringG,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.95,depthWrite:false,side:T.DoubleSide}));m.rotation.x=-PI/2;m.position.set(x,y,z);m.scale.setScalar(.01);m.renderOrder=3;world.add(m);later({t:-w,dur:d,mesh:m,tick:t=>{const q=out(t/d);m.scale.setScalar(r*k*(.15+.85*q));m.material.opacity=.95*(1-pow(t/d,2))},done:()=>m.material.dispose()})}}
function quakeAt(x,z,r,big){const y=0;crack(x,z,r*(big?1.05:.8));rings_(x,z,r);if(big)slabs(x,z,r);const C=[0xd8cfc0,0xb9ae9f,0xe9e2d6];for(let i=0;i<(big?22:9);i++){const a=(i+random()*.6)/(big?22:9)*PI*2,v=(big?3.6:2.2)+random()*1.6;FLECK.puff(C[i%3],x+sin(a)*r*.35,y+.14,z+cos(a)*r*.35,(big?.42:.28)+random()*.2,sin(a)*v,.5+random()*.7,cos(a)*v,.5+random()*.25)}const S_=theme&&playing?theme.stone:[0x6a6280];for(let i=0;i<(big?20:7);i++){const a=random()*6.28,v=1+random()*2.6;FLECK.bit(S_[i%S_.length],x+sin(a)*.4,y+.15,z+cos(a)*.4,.07+random()*.12,sin(a)*v,(big?4:2.4)+random()*3,cos(a)*v,.8+random()*.3)}}
// a fist that size landing on someone
function wallop(f,q,step,aim){DEEDS.punch(f,q,"upper",aim);const y=min(1.2,(f.spec?f.spec.top:1.4)*.5);for(let i=0;i<5;i++){const a=aim+(random()-.5)*1.2,v=1.6+random()*1.6;FLECK.puff(0xf1ead8,q.x,y,q.z,.2+random()*.12,sin(a)*v,.4+random()*.6,cos(a)*v,.3)}}
// ---------- what a blow does ----------
// one hit of these weapons on everything in front. o: reach, arc, dmg, knock, ice
function hit(p,aim,o,mine,style){let n=0,near=99;const cuts=[];const inArc=(x,z,r)=>{const d=hypot(x-p.x,z-p.z);if(d>o.reach+r)return false;const a=atan2(x-p.x,z-p.z)-aim;return d<.6||abs(atan2(sin(a),cos(a)))<=o.arc};
 for(const f of foes)if(f.hp>0&&bodies(f,1).some(b=>inArc(b[0],b[1],b[2]))){n++;const q=f.staged?nearBody(f,p.x+sin(aim),p.z+cos(aim)):f.m.position,a=o.around?atan2(q.x-p.x,q.z-p.z):aim;strike(f,o.dmg,sin(a)*o.knock,cos(a)*o.knock,style,mine);if(o.ice===undefined)wallop(f,q,"",a);else{const d=hypot(q.x-p.x,q.z-p.z);if(!o.quick)scar(f,o.ice,o.big,o.s||1);else if(d<near){near=d;cuts[0]=f}if(f.hp>0){if(o.ice)chill(f,o.big?1.4:.7);else if(!o.cool)burn(f,{dmg:o.dmg,style,own:mine})}}}
 if(cuts[0])scar(cuts[0],o.ice,false,o.s||1);for(const c of[...crates]){const q=SMASH.part(c,p.x,p.z);if(inArc(q.x,q.z,c.k==="big"?.6:.4))breakCrate(c,o.dmg)}for(const s of shots)if(!s.mine&&inArc(s.m.position.x,s.m.position.z,.15)){s.life=0;world.remove(s.m)}return n}
function attack(m,kind,aim,boost,triple,step,mine){const p=m.position,W=triple?1.2:1,y=p.y+.62,x=p.x+sin(aim)*.1,z=p.z+cos(aim)*.1;let n=0,big=false;
 if(kind==="claw"){if(step==="rend"){big=true;rake(x,y,z,aim,1,false,{size:1.15*W,tilt:.85});rake(x,y,z,aim,-1,true,{size:1.15*W,tilt:.85});n=hit(p,aim,{reach:1.95*W,arc:1.15,dmg:1.9*boost,knock:.6,ice:false,big},mine,"melee");hit(p,aim,{reach:1.95*W,arc:1.15,dmg:1.9*boost,knock:2.4,ice:true,big,s:-1},mine,"melee");SFX.play("fire",{x:p.x,z:p.z,vol:.45,rate:1.4});SFX.play("ice",{x:p.x,z:p.z,vol:.5,rate:1.3})}
  else{const ice=step==="rakeL",s=ice?-1:1;rake(x,y,z,aim,s,ice,{size:W});n=hit(p,aim,{reach:1.75*W,arc:1.1,dmg:1.55*boost,knock:1.2,ice,s},mine,"melee");SFX.play(ice?"ice":"fire",{x:p.x,z:p.z,vol:.22,rate:ice?1.7:1.8})}}
 else if(step==="pound"){big=true;const X=p.x+sin(aim)*.75,Z=p.z+cos(aim)*.75;quakeAt(X,Z,1.35*W,false);n=hit({x:X,z:Z},aim,{reach:1.35*W,arc:PI,around:true,dmg:4.7*boost,knock:4},mine,"melee");SFX.play("boom",{x:X,z:Z,vol:.6,rate:1.1})}
 else n=hit(p,aim,{reach:1.5*W,arc:.95,dmg:2.3*boost,knock:3},mine,"melee");
 return[n,big]}
// ---------- the specials ----------
const FL={lead:.16,gap:.088,end:.6},SM=1.05,swipes=k=>7+2*k;
const cast={claw3:{move:"flurry",dur:k=>FL.lead+swipes(k)*FL.gap+FL.end,lead:()=>FL.lead},fella2:{move:"smash",dur:()=>SM,lead:()=>SM*.6}};
// Dragon flurry: rake after rake in front of you, fire then ice, and a cross with both to end it
function flurry(k,aim,boost,O){const n=swipes(k);P.m.userData.flN=n;const mine=true;for(let i=0;i<=n;i++){const last=i===n;later({t:-(i*FL.gap+(last?FL.end*.38:FL.gap*.35)),dur:.01,done:()=>{if(!playing)return;const p=P.m.position,y=p.y+.62,x=p.x+sin(aim)*.18,z=p.z+cos(aim)*.18;
  if(!last){const ice=i%2===1,s=ice?-1:1;rake(x,y+(random()-.5)*.14,z,aim+(random()-.5)*.3,s,ice,{size:1.02+random()*.2,tilt:.2+random()*.55,dur:.21,few:true});const h=hit(p,aim,{reach:2,arc:1.05,dmg:1.25*boost,knock:.35,ice,s,cool:i>1,quick:true},mine,"melee");SFX.play("swing",{vol:.75,rate:1.25+i*.035,gap:0});SFX.play(ice?"ice":"fire",{vol:.2,rate:1.6+i*.03,gap:0});if(h){J.punch=max(J.punch,.14);J.stop=max(J.stop,.012);J.kx+=sin(aim)*.03;J.kz+=cos(aim)*.03}move(P.m,sin(aim)*.05,cos(aim)*.05,.28)}
  else{rake(x,y,z,aim,1,false,{size:1.55,tilt:.85,dur:.36});rake(x,y,z,aim,-1,true,{size:1.55,tilt:.85,dur:.36});const h=hit(p,aim,{reach:2.5,arc:1.2,dmg:2.4*boost,knock:.5,ice:false,big:true},mine,"melee");hit(p,aim,{reach:2.5,arc:1.2,dmg:2.4*boost,knock:4,ice:true,big:true,s:-1},mine,"melee");
   // fire and ice meet: steam
   const X=p.x+sin(aim)*1.35,Z=p.z+cos(aim)*1.35;for(let j=0;j<14;j++){const a=j/14*6.28,v=1+random()*1.6;FLECK.puff(j%2?0xf4f8ff:0xdfe6f2,X,y,Z,.26+random()*.2,sin(a)*v+sin(aim)*1.2,.7+random()*1.2,cos(a)*v+cos(aim)*1.2,.5+random()*.25)}SFX.play("swing_big",{gap:0});SFX.play("fire",{vol:.7,rate:1.1,gap:0});SFX.play("ice",{vol:.8,rate:.95,gap:0});shake=max(shake,.3);J.punch=max(J.punch,.7);J.flash=max(J.flash,.18);if(h)J.stop=.08}}})}}
// Fella smash: up in the air with both fists over your head, and down on the floor
function smash(k,aim,boost,O){const p=P.m.position,X=p.x+sin(aim)*.85,Z=p.z+cos(aim)*.85,r=2.3+.2*k,land=(R_,d,first)=>{quakeAt(X,Z,R_,first);hit({x:X,z:Z},aim,{reach:R_,arc:PI,around:true,dmg:d*boost,knock:first?6:3},true,"melee")};
 land(r,8.5,true);SFX.play("boom",{x:X,z:Z,vol:1.1,rate:.75,gap:0});SFX.play("rock_break",{x:X,z:Z,vol:.8,rate:.8,gap:0});SFX.play("rumble",{x:X,z:Z,vol:.7,gap:0});shake=max(shake,.5);J.punch=max(J.punch,.9);J.flash=max(J.flash,.22);J.stop=.1;buzz(60,.8);
 for(let i=1;i<k;i++)later({t:-.32*i,dur:.01,done:()=>{if(!playing)return;land(r*(1+.18*i),2.6,false);SFX.play("boom",{x:X,z:Z,vol:.6,rate:.95,gap:0});shake=max(shake,.25)}})}
// ---------- every frame ----------
let ember=0;function tick(dt){for(let i=live.length;i--;){const o=live[i];o.t+=dt;const q=o.t/o.dur,U=o.m.material.uniforms;if(q>=1||o.m.parent!==world){if(o.m.parent)o.m.parent.remove(o.m);live.splice(i,1);pool.push(o);continue}U.head.value=out(q/.42);U.tail.value=pow(k01((q-.24)/.76),1.5)}
 // the claws smoulder: a spark off one, a flake off the other
 if((ember-=dt)<0&&P&&P.m&&P.m.userData.kind==="claw"&&P.m.userData.mitts&&P.m.visible&&(playing||lobby)&&!calm){ember=.13;const i=random()<.5?1:0,m=P.m.userData.mitts[i];m.localToWorld(V.set((random()-.5)*.16,-.35-random()*.3,.04));FLECK.bit(i?(random()<.5?0xffb347:0xff7a2a):(random()<.5?0xe8fbff:0xa8e4ff),V.x,V.y,V.z,.025+random()*.025,(random()-.5)*.3,i?.5:-.1,(random()-.5)*.3,.5,i?-1.2:1.2,V.y-3)}}
function clear(){for(const o of live){if(o.m.parent)o.m.parent.remove(o.m);pool.push(o)}live.length=0}
const MOVES_={rakeR:{dur:.32,at:.5,of:"claw"},rakeL:{dur:.32,at:.5,of:"claw"},rend:{dur:.52,at:.5,of:"claw"},flurry:{dur:1.6,at:.1,of:"claw"},bopR:{dur:.4,at:.5,of:"fella"},bopL:{dur:.4,at:.5,of:"fella"},pound:{dur:.72,at:.6,of:"fella"},smash:{dur:SM,at:.6,of:"fella"}};
// the picture on the button for each special
function icon(id){const g=new T.Group();if(id==="fella2"){for(let i=0;i<9;i++){const a=i/9*PI*2,L=i%2?.62:.8;const q=gem3(i%2?0xfff0a8:0xffc13d,.15,L,.05,sin(a)*L*.42,cos(a)*L*.42,-.2);q.rotation.z=-a;g.add(q)}const m=mitt(1);m.scale.setScalar(1.9);m.position.y=.7;g.add(m)}
 else for(const[ice,s]of[[false,1],[true,-1]])for(let i=-1;i<2;i++){const L=i?.95:1.2;for(const[c,w,z]of[[ice?0x3f9be8:0xe8451f,.17,0],[ice?0xe4faff:0xffd873,.085,.04]]){const q=gem3(c,w,L*(z?.86:1),.05,s*i*.2,i*.12,z+(ice?.06:0));q.rotation.z=-s*.72;g.add(q)}}return g}
return{is,hands,ofId,icon,show,wear,hang,apart,tuck,pose,attack,cast,flurry,smash,tick,clear,rake,quakeAt,mitt,talon,MOVES:MOVES_,CHAINS:{fella:["bopR","bopL","pound"],claw:["rakeR","rakeL","rend"]}}})();
