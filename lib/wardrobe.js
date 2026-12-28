// Yakovia: hair and clothes. Every hair style is one surface, grown out of the head: it is worked out from an outline (how far down it hangs on each side),
// how thick it is, and how it parts into locks. Shares its names with the script in index.html, which runs after it
const WARDROBE=(()=>{"use strict";
const{sin,cos,abs,min,max,pow,PI,sign,hypot}=Math,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k,cl=k=>k<0?0:k>1?1:k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},made=new Map();
// a list of [angle, value], eased between: 0 is the face, PI the back of the head. The same on both sides
const curve=pts=>a=>{a=abs(a);for(let i=1;i<pts.length;i++)if(a<=pts[i][0]){const[p,q]=[pts[i-1],pts[i]];return mix(p[1],q[1],ss(p[0],q[0],a))}return pts[pts.length-1][1]};
function build(v,c,ix){const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));g.setAttribute("color",new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g}
// join the first and last column so no seam shows in the shading
function weld(g,cols,rows){const n=g.attributes.normal;for(let j=0;j<rows;j++){const a=j*(cols+1),b=a+cols;const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}return g}
// the same shape a little bigger, for the dark line round it
function fatter(g,by){const o=new THREE.BufferGeometry(),p=g.attributes.position,n=g.attributes.normal,v=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){v[i*3]=p.getX(i)+n.getX(i)*by;v[i*3+1]=p.getY(i)+n.getY(i)*by;v[i*3+2]=p.getZ(i)+n.getZ(i)*by}o.setAttribute("position",new THREE.BufferAttribute(v,3));o.setAttribute("normal",n);o.setIndex(g.index);return o}
const once=(k,f)=>{let g=made.get(k);if(!g){const a=f();g=[a,fatter(a,.0085)];made.set(k,g)}return g};
function mesh(to,[a,b],c,o={}){const m=new THREE.Mesh(a,mat("h"+c+(o.r||""),()=>LOOK.rim(new THREE.MeshStandardMaterial({color:c,vertexColors:true,roughness:o.r||.56}))));m.castShadow=m.receiveShadow=true;if(o.line!==false)m.add(new THREE.Mesh(b,ink));if(o.mop){m.userData.mop=1;for(const c of m.children)c.userData.mop=1}if(o.at)m.position.set(...o.at);if(o.turn)m.rotation.set(...o.turn);to.add(m);return m}
// ---------- the shell that follows the head ----------
// Round the head it is measured in steps: 0 the middle of the face, 1 the corner of the brow, 2 the ear, 3 the corner at the back, 4 the middle of the back; minus on their right. Going by length
// and not by angle keeps every lock as wide on the flat sides as at the corners.
// hem(p): how low it hangs. vol(p, v): how far it stands off, v from the crown (0) over the edge (.45) to the tips (1). locks: how many, cut: how deep between them, tip: how pointed they end,
// lap: how much each lies over the next, sweep(p, v): how far they are combed round, crown: where they start from, bend(point): anything else
const HX=.25,HZ=.2,HALF=2*(HX+HZ),dice=n=>{const k=sin(n*127.1+311.7)*43758.5453;return k-Math.floor(k)};
const stepOf=s=>{const a=abs(s),g=s<0?-1:1;return g*(a<HX?a/HX:a<HX+2*HZ?1+(a-HX)/HZ:3+(a-HX-2*HZ)/HX)};
// how low a lock may hang where it passes an ear, an arm or a shoulder plate. armed: there is armor on the shoulders
let armed=false;function clear(a,b,o){const q=x=>stepOf(((x+HALF)%(2*HALF)+2*HALF)%(2*HALF)-HALF),m=q((a+b)/2),d=o.sweep?o.sweep(m,1):0,l=[q(a),q(b),q(a+d),q(b+d)].filter(x=>x*m>=0).map(abs),lo=min(...l),hi=max(...l),over=(x,y)=>hi>x&&lo<y;return o.over?over(armed?1.3:1.5,armed?2.75:2.5)?armed?.135:.02:-9:over(1.74,2.26)?.262:-9}
// combed back on the sides, and still at the middle of the face and the back, where both sides meet
const SIDE=p=>{const a=abs(p);return sign(p)*ss(0,.6,a)*(1-ss(3.2,3.9,a))};
function rim(s,rc,t,o){s=((s+HALF)%(2*HALF)+2*HALF)%(2*HALF)-HALF;const a=abs(s),g=s<0?-1:1,x=a<HX?a:a<HX+2*HZ?HX:HX-(a-HX-2*HZ),z=a<HX?HZ:a<HX+2*HZ?HZ-(a-HX):-HZ,ix=min(x,HX-rc),iz=max(-HZ+rc,min(HZ-rc,z)),dx=x-ix,dz=z-iz,l=hypot(dx,dz)||1;o.nx=g*dx/l;o.nz=dz/l;o.x=g*ix+o.nx*(rc+t);o.z=iz+o.nz*(rc+t);o.p=stepOf(s);return o}
function shell(o){const n=o.locks||0,capN=o.capRows||7,sideN=o.rows||9,rows=capN+sideN+3,v=[],c=[],ix=[],cols=[],y0=o.y0||.36,yt=.43+(o.top??.07),[cx,cz]=o.crown||[0,-.02],rc=o.round||.055,seed=o.seed||1,R={};
 // every lock has its own first and last column, so one can lie over the next
 const mids=[],stop=[],mid=(i,p)=>abs(mids[i]-p)>2?p:mids[i];if(n){const w=[];let sum=0;for(let i=0;i<n;i++)sum+=w[i]=1+(dice(i+seed)-.5)*(o.uneven??.5);let s=-HALF+(o.start||0);for(let i=0;i<n;i++){const d=w[i]/sum*2*HALF;mids.push(stepOf(((s+d/2+HALF)%(2*HALF)+2*HALF)%(2*HALF)-HALF));stop.push(clear(s,s+d,o));for(const u of[-1,-.72,-.3,.1,.5,.82,1])cols.push([s+d*(u+1)/2,u,i]);s+=d}}
 else for(let i=0;i<(o.cols||96);i++)cols.push([-HALF+i/(o.cols||96)*2*HALF,0,0]);
 const W=cols.length;
 for(let j=0;j<rows;j++)for(const[s0,u,i]of cols){const cap=j<=capN,k=cap?j/capN:1,w=cap?0:min(1,(j-capN)/sideN),vv=cap?k*.45:.45+.55*w,s=s0+(o.sweep?o.sweep(stepOf(((s0+HALF)%(2*HALF)+2*HALF)%(2*HALF)-HALF),vv):0),near=1-pow(abs(u),1.7),open=ss(.04,.3,vv);
  rim(s,rc,0,R);const p=R.p,edge=pow(abs(u),2.6),side=p<0?-1:1,over=o.lap?-u*side*o.lap*open*min(1,abs(p)*1.5):0,own=n?(dice(i*3+seed)-.5):0;
  let t=o.vol(p,vv)-(o.cut||0)*edge*open+over+own*(o.rough||0)*open;if(w>0&&o.flick)t+=o.flick*pow(w,2.4)*near;
  const hem_=o.hem(o.step&&n?mix(p,mid(i,p),o.step):p)+(o.tip||0)*(1-near)+own*(o.ragged||0)*ss(.5,1.1,abs(p)),hem=n?max(hem_,stop[i]+(o.tip>0?o.tip:0)*(1-near)):hem_,ya=o.y0?y0:max(y0,min(hem,.4)+.035);let r=1,y;
  if(cap){const f=k*PI/2;r=pow(sin(f),.66);y=ya+(yt-ya)*pow(cos(f),o.flat||.5)-(o.cut||0)*edge*open*.5+over*.6*(1-k)}else y=mix(ya,min(hem,o.y0?y0+.05:.4),pow(w,1.05));
  if(j===rows-2){t=t*.4;y+=.008}if(j===rows-1){t=-.014;y=max(y+.07,o.floor??.03)}
  rim(s,rc,t,R);const q=[cx*(1-r)+R.x*r,y,cz*(1-r)+R.z*r,cap?R.nx*pow(k,2):R.nx,cap?cos(k*PI/2):0,cap?R.nz*pow(k,2):R.nz];
  if(o.bend)o.bend(q,p,vv);v.push(q[0],q[1],q[2]);
  const shine=o.plain?0:.1*ss(.1,.46,vv+.03*near)*(1-ss(.46,.9,vv+.03*near))*near,dark=o.plain?.12*edge:.2*edge*open+.1*ss(.6,1,vv)+.12*own*open+(o.dim||0),z=max(.32,((j>=rows-2?.6:1)+shine-dark));c.push(z,z,z)}
 for(let j=0;j<rows-1;j++)for(let i=0;i<W;i++){const a=j*W+i,b=j*W+(i+1)%W,d=a+W,e=b+W;ix.push(a,d,b,b,d,e)}
 // the light turns slowly from the top down over the sides: one head of hair, no edge where the top ends
 const g=build(v,c,ix),N=g.attributes.normal;for(let j=0;j<rows-2;j++){const h=j<=capN?j/capN*.45:.45+.55*min(1,(j-capN)/sideN);for(let i=0;i<W;i++){const q=j*W+i,x=N.getX(q),z=N.getZ(q),f=hypot(x,z)||1,y0_=N.getY(q),Y=v[q*3+1],a=(1-ss(0,1,cl((yt-Y)/.4)*.6+.4*cl(h/.9)))*.95,m=.88,ny=mix(y0_,sin(a),m),k=mix(f,cos(a),m)/f,l=hypot(x*k,ny,z*k)||1;N.setXYZ(q,x*k/l,ny/l,z*k/l)}}return g}
// where curls sit: spread evenly over the head, r wide. lo(p): how far down they go
function curls(r,vol,top,lo,round=.11){const l=[],R={},add=(x,y,z,k)=>l.push([x,y,z,r*(.92+.3*dice(k))]);let k=1;for(let y=.36;;y-=r*1.25){const m=Math.round(2*HALF*(1+vol*2)/(r*1.45));let any=false;for(let i=0;i<m;i++){rim(-HALF+(i+(k%2)/2)/m*2*HALF,round,vol,R);if(y<lo(R.p)-r*.2)continue;any=true;add(R.x+(dice(k+i)-.5)*r*.3,y+(dice(k*3+i)-.5)*r*.4,R.z,k*50+i)}k++;if(!any||y<-.4)break}
 for(let q=.82;q>.1;q-=r*1.35/.3){const m=max(3,Math.round(2*HALF*q/(r*1.45)));for(let i=0;i<m;i++){rim(-HALF+(i+(k%2)/2)/m*2*HALF,round,vol,R);add(R.x*q,.43+top-.05*q*q,R.z*q,k*50+i)}k++}add(0,.43+top,0,9);return l}
// ---------- a tress: a rope of hair along a path. path: [x, y, z, width, depth] ----------
function tress(path,o={}){const locks=o.locks||5,cols=locks*6,n=(o.rows||14),v=[],c=[],ix=[],P=path.map(p=>new THREE.Vector3(p[0],p[1],p[2])),line=new THREE.CatmullRomCurve3(P,false,"catmullrom",.5),val=(k,i)=>{const s=k*(path.length-1),j=min(path.length-2,s|0);return mix(path[j][i],path[j+1][i],ss(0,1,s-j))},side=new THREE.Vector3(...(o.side||[1,0,0])),T=new THREE.Vector3(),N=new THREE.Vector3(),S=new THREE.Vector3(),C=new THREE.Vector3();
 for(let j=0;j<=n;j++){const k=j/n;line.getPoint(k,C);line.getTangent(k,T);N.crossVectors(side,T).normalize();S.crossVectors(T,N).normalize();const e=o.blunt?1:pow(sin(PI*(.04+.96*k)),.4)*(k>.5?pow(1-ss(o.keep||.55,1.02,k),.75):1),w=val(k,3)/2*e,d=val(k,4)/2*e;
  for(let i=0;i<=cols;i++){const a=i/cols*TAU,rg=pow(abs(sin(locks*(a+(o.twist||0)*k)/2)),.6),t=1-(o.cut??.2)*(1-rg)*ss(0,.15,k),x=sin(a)*w*t,z=cos(a)*d*t;v.push(C.x+S.x*x+N.x*z,C.y+S.y*x+N.y*z,C.z+S.z*x+N.z*z);const q=1-(1-rg)*.42+.24*ss(.12,.22,k)*(1-ss(.3,.42,k))-.12*ss(.7,1,k);c.push(q,q,q)}}
 const W=cols+1;for(let j=0;j<n;j++)for(let i=0;i<cols;i++){const a=j*W+i,b=a+1,d=a+W,e=d+1;ix.push(a,b,d,b,e,d)}return weld(build(v,c,ix),cols,n+1)}
// ---------- a braid: three strands that really cross ----------
function braid(len,w,turns){const v=[],c=[],ix=[],n=turns*7,m=7,at=(k,q,o)=>{const f=k*turns*PI+q*TAU/3,e=w*(1-.35*k)*ss(-.06,.05,k)*(1-.55*ss(.9,1,k));return o.set(sin(f)*e*.42,-len*k,sin(2*f)*e*.2)},A=new THREE.Vector3(),B=new THREE.Vector3(),S=new THREE.Vector3(),N=new THREE.Vector3();
 for(let q=0;q<3;q++){const from=v.length/3;for(let j=0;j<=n;j++){const k=j/n;at(k,q,A);at(min(1,k+.01),q,B);if(k>.985)B.copy(A).add(N.set(0,-1,0));B.sub(A).normalize();S.set(0,0,1).cross(B).normalize();N.crossVectors(B,S).normalize();const r=w*.29*(1-.32*k)*(j===0||j===n?.35:1);for(let i=0;i<m;i++){const a=i/m*TAU,x=cos(a)*r*1.12,z=sin(a)*r;v.push(A.x+S.x*x+N.x*z,A.y+S.y*x+N.y*z,A.z+S.z*x+N.z*z);const l=.66+.4*cl(.5+(A.z+N.z*z)/(w*.55))+.1*sin(k*turns*PI*2);c.push(l,l,l)}}
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=from+j*m+i,b=from+j*m+(i+1)%m;ix.push(a,b,a+m,b,b+m,a+m)}}return build(v,c,ix)}
// ---------- several shapes as one: [shape, place, turn, size] ----------
function fuse(list){const v=[],c=[],ix=[],n=[],M=new THREE.Matrix4(),Q=new THREE.Quaternion(),p=new THREE.Vector3(),S=new THREE.Vector3();for(const[g,at=[0,0,0],rot=[0,0,0],s=1]of list){const from=v.length/3,P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color;Q.setFromEuler(new THREE.Euler(...rot));if(Array.isArray(s))S.set(...s);else S.set(s,s,s);M.compose(new THREE.Vector3(...at),Q,S);for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i).applyMatrix4(M);v.push(p.x,p.y,p.z);p.fromBufferAttribute(N,i);p.x/=S.x;p.y/=S.y;p.z/=S.z;p.applyQuaternion(Q).normalize();n.push(p.x,p.y,p.z);c.push(C.getX(i),C.getY(i),C.getZ(i))}for(const i of g.index.array)ix.push(i+from)}
 const g=build(v,c,ix);g.setAttribute("normal",new THREE.Float32BufferAttribute(n,3));return g}
// one lock of hair, thick where it starts and ending in a point
const lock=(path,o={})=>tress(path,{locks:3,cut:.13,rows:9,keep:.35,...o});
// a curtain down the back: locks side by side, every other one a little further out. It hangs from the top edge, so it can swing. wave: how much each one curls from side to side
const fall=(w,len,n,o={})=>{const l=[];for(let i=0;i<n;i++){const x=(i/(n-1)-.5)*w,b=i%2,wd=w/(n-1)*1.7,L=len*(1-.18*pow(abs(x)/(w/2),2)-.1*dice(i+3)),wv=o.wave||0,z=.012-.012*b-.006*(1-pow(abs(x)/(w/2),3)),P=[];for(let k=0;k<=5;k++){const f=k/5;P.push([x*(1+(o.flare||0)*f)+wv*sin(f*7.5+i*.8)*ss(0,.25,f),-L*f,z-.012*sin(f*PI),wd*(1-.12*f),.04*(1-.1*f)])}l.push([tress(P,{locks:o.locks||2,cut:.15,rows:wv?16:11,keep:.6})])}return fuse(l)};
const flat=x=>()=>x,both=pts=>p=>{for(let i=1;i<pts.length;i++)if(p<=pts[i][0]){const[a,b]=[pts[i-1],pts[i]];return mix(a[1],b[1],ss(a[0],b[0],p))}return pts[pts.length-1][1]};
// ---------- outlines and shapes ----------
const NAPE=.07,rise=(a,b)=>(p,v)=>a+(b-a)*ss(.15,.5,v);
const TIGHT=curve([[0,.375],[.7,.365],[1.05,.32],[1.5,.285],[2.4,.275],[2.9,.16],[4,.1]]);
const LEAN=(p,v)=>sign(p)*.075*ss(.3,1,v)*ss(.9,1.5,abs(p))*(1-ss(2.6,3.2,abs(p)));
const tight=(o={})=>shell({locks:20,cut:.012,tip:.004,lap:.005,uneven:.3,top:.045,round:.055,sweep:LEAN,hem:TIGHT,vol:rise(.02,.03),...o});
const G={
 short:()=>shell({locks:17,cut:.02,tip:.05,lap:.013,rough:.012,ragged:.035,flick:.014,seed:4,top:.075,hem:both([[-4,.07],[-3,.1],[-2.35,.2],[-1.7,.26],[-1.1,.2],[-.8,.27],[0,.33],[.7,.3],[1.1,.21],[1.7,.26],[2.35,.2],[3,.1],[4,.07]]),vol:rise(.03,.05),sweep:(p,v)=>.07*v*(p>0?1-ss(3.2,3.9,p):mix(1,-1,ss(.6,2,-p))*(1-ss(3.2,3.9,-p)))}),
 // what shows under a hat or helmet: nothing thick
 low:()=>shell({y0:.4,flat:.35,round:.05,locks:16,cut:.012,tip:.04,lap:.006,uneven:.4,top:.012,hem:curve([[0,.33],[.7,.31],[1.1,.24],[1.6,.27],[2.3,.25],[2.9,.12],[4,.07]]),vol:rise(.016,.028)}),
 long:()=>shell({step:.2,over:1,locks:18,cut:.018,tip:.04,lap:.012,rough:.004,ragged:.05,uneven:.25,seed:7,top:.08,rows:12,crown:[.05,.02],hem:both([[-4,.05],[-3,.05],[-2.4,.03],[-1.7,.04],[-1.35,-.02],[-1.15,-.1],[-.98,.06],[-.8,.2],[-.45,.33],[.15,.39],[.5,.34],[.8,.18],[1,.03],[1.08,-.1],[1.35,.0],[1.7,.04],[2.4,.03],[3,.05],[4,.05]]),vol:rise(.03,.052),sweep:(p,v)=>.09*v*(p<.2?-1:1)*(1-ss(1.2,2,abs(p)))}),
 longBack:()=>fall(.5,.4,8),
 wavy:()=>shell({step:.75,over:1,locks:16,cut:.018,tip:.07,lap:.014,rough:.012,ragged:.11,seed:11,top:.09,rows:14,crown:[-.07,.03],hem:both([[-4,.07],[-3,.06],[-2.4,.04],[-1.7,.04],[-1.3,-.08],[-1.12,.06],[-.94,.24],[-.4,.34],[-.1,.375],[.35,.31],[.8,.19],[1.08,-.09],[1.35,.0],[1.7,.04],[2.4,.04],[3,.06],[4,.07]]),vol:(p,v)=>.036+.032*ss(.15,.5,v)+.012*sin(v*17+abs(p)*.7)*ss(.4,.6,v)*ss(.6,1,abs(p)),sweep:(p,v)=>.022*sin(v*15+abs(p)*.8)*SIDE(p)*1.2*ss(.35,.55,v)*ss(.6,1,abs(p))+.1*v*(1-ss(.8,1.6,abs(p)))}),
 wavyBack:()=>fall(.5,.42,7,{wave:.02,flare:.12}),
 bob:()=>shell({over:1,locks:20,cut:.014,tip:.012,lap:.011,ragged:.008,uneven:.35,seed:3,top:.075,rows:11,round:.09,hem:curve([[0,.315],[.78,.31],[.95,.1],[1.2,armed?.13:.045],[4,armed?.12:.035]]),vol:(p,v)=>.03+.024*ss(.15,.5,v)+.022*sin(PI*cl((v-.5)/.62))*ss(.8,1.1,abs(p))}),
 side:()=>shell({step:.35,locks:17,cut:.015,tip:.022,lap:.014,rough:.008,uneven:.5,seed:6,top:.07,capRows:9,crown:[.15,-.05],hem:both([[-4,.09],[-3,.13],[-2.5,.25],[-1.6,.27],[-1.15,.2],[-.95,.235],[-.4,.31],[.3,.375],[.62,.4],[1.05,.33],[1.5,.285],[2.5,.265],[3,.13],[4,.09]]),vol:(p,v)=>(.024+.026*ss(.15,.5,v))*(p>.5&&p<3?.6:1)+.018*ss(.1,.4,v)*(1-ss(.6,1.5,abs(p+.3))),sweep:(p,v)=>p<.6?-.2*v*(1-ss(.7,1.8,abs(p)))+LEAN(p,v):LEAN(p,v),bend:q=>{const f=ss(.2,-.2,q[0])*ss(-.2,.16,q[2])*ss(.36,.46,q[1]);q[1]+=.035*f}}),
 slick:()=>shell({locks:19,cut:.01,tip:-.02,lap:.004,uneven:.4,seed:2,top:.062,capRows:14,crown:[0,-.19],y0:.385,hem:curve([[0,.412],[.75,.4],[1.05,.325],[1.5,.285],[2.3,.25],[2.8,.14],[3.3,.07],[4,.05]]),vol:(p,v)=>.022+.012*ss(.15,.5,v)+.02*ss(2.6,3.6,abs(p))*ss(.5,.9,v),sweep:(p,v)=>sign(p)*.16*ss(.25,1,v)*ss(.7,1.5,abs(p))*(1-ss(2.3,3.1,abs(p))),bend:q=>{const f=ss(-.02,.2,q[2])*ss(.39,.47,q[1]);q[1]+=.01*f}}),
 pomp:()=>shell({locks:19,cut:.016,tip:-.006,lap:.01,uneven:.35,seed:2,top:.07,capRows:11,crown:[0,-.15],y0:.385,hem:curve([[0,.415],[.7,.4],[1.05,.32],[1.5,.285],[2.3,.265],[2.9,.13],[4,.08]]),sweep:LEAN,vol:(p,v)=>.02+.012*ss(.15,.5,v)+.03*(1-ss(.8,1.4,abs(p)))*ss(.2,.45,v),bend:(q,p)=>{const f=ss(-.12,.22,q[2])*ss(.36,.47,q[1]);q[1]+=.13*f;q[2]+=.045*f;q[0]*=1-.1*f}}),
 messy:()=>fuse([[shell({locks:15,cut:.026,tip:.06,lap:.018,rough:.03,ragged:.07,flick:.03,uneven:.8,seed:21,top:.085,crown:[.03,-.04],hem:curve([[0,.32],[.7,.27],[1.1,.18],[1.6,.23],[2.3,.17],[3,.07],[4,.04]]),vol:rise(.035,.06),sweep:(p,v)=>.12*v})],
  ...[[-.13,.47,.06,.35,.75],[.1,.48,.08,.45,-.6],[0,.5,-.04,-.5,.2],[-.17,.44,-.08,-.5,1.05],[.18,.44,-.06,-.45,-1.1],[.05,.46,-.15,-1.05,-.35],[-.09,.45,-.15,-1.1,.4]].map(([x,y,z,a,b],i)=>[tuft(),[x,y,z],[a,0,b],1+.2*dice(i)])]),
 tight,
 parted:()=>tight({hem:both([[-4,.09],[-2.9,.15],[-2.4,.27],[-1.5,.28],[-1.05,.27],[-.6,.33],[0,.4],[.6,.33],[1.05,.27],[1.5,.28],[2.4,.27],[2.9,.15],[4,.09]]),locks:20,sweep:(p,v)=>sign(p)*.1*v*(1-ss(1,1.8,abs(p)))+LEAN(p,v)}),
 bangs:()=>tight({locks:19,tip:.02,cut:.015,lap:.009,hem:curve([[0,.315],[.75,.305],[1,.22],[1.3,.2],[1.55,.28],[2.4,.27],[2.9,.15],[4,.1]]),vol:(p,v)=>.02+.014*ss(.15,.5,v)+.016*(1-ss(.9,1.4,abs(p)))*ss(.3,.5,v)}),
 // two thin locks in front of the ears
 wisps:()=>fuse([-1,1].map(k=>[lock([[k*.25,.42,.185,.05,.04],[k*.262,.3,.2,.062,.044],[k*.262,.17,.202,.055,.04],[k*.246,.06,.196,.02,.02]],{side:[.35,0,-k],keep:.45})])),
 bun:()=>{const l=[];for(let i=0;i<5;i++){const a=i/5*TAU;l.push([tress([[cos(a)*.03,-.07,sin(a)*.03,.13,.1],[cos(a)*.085,-.03,sin(a)*.085,.14,.1],[cos(a+.7)*.095,.035,sin(a+.7)*.095,.13,.1],[cos(a+1.6)*.045,.09,sin(a+1.6)*.045,.1,.08],[cos(a+2.6)*.01,.1,sin(a+2.6)*.01,.05,.05]],{locks:3,cut:.12,rows:9,side:[-sin(a),0,cos(a)],blunt:true})])}return fuse(l)},
 tail:()=>fuse([[-.05,.36,.0],[.05,.38,.4],[0,.45,.9]].map(([x,l],i)=>[tress([[x*.3,.01,.01,.08,.08],[x*.9,.03,-.07-.02*i,.13,.11],[x*1.3,-.08,-.14-.015*i,.15,.12],[x*1.2,-l*.62,-.15,.13,.1],[x*.6,-l,-.11,.05,.05]],{locks:3,cut:.16,rows:13,keep:.55})])),
 side2:()=>fuse([[-.035,.3],[.035,.33],[0,.38]].map(([x,l],i)=>[tress([[x*.3,.015,0,.07,.07],[x*1.2,.0,-.03,.12,.11],[x*1.7,-.1,-.045-.01*i,.14,.12],[x*1.4,-l*.68,-.04,.11,.1],[x*.6,-l,-.01,.04,.04]],{locks:3,cut:.16,rows:12,keep:.5})])),
 curly:()=>fuse([[tight({cols:0,locks:14,dim:.3,top:.05,hem:curve([[0,.37],[.7,.35],[1,.22],[1.5,.17],[2.4,.12],[3,.06],[4,.05]])})],...curls(.074,.045,.075,curve([[0,.385],[.62,.34],[.95,.21],[1.4,armed?.2:.15],[2.4,armed?.2:.1],[3,.045],[4,.03]])).map(ball)]),
 afro:()=>fuse([[shell({cols:48,top:.17,round:.12,plain:true,dim:.35,y0:.34,flat:.7,hem:curve([[0,.38],[.7,.36],[1,.27],[1.5,.2],[2.4,.14],[3,.08],[4,.07]]),vol:(p,v)=>.03+.075*sin(PI*cl(.1+.75*v))})],...puffAfro().map(ball)]),
 shaved:()=>shell({y0:.41,flat:.3,round:.035,cols:72,top:.014,hem:curve([[0,.37],[.75,.365],[1.02,.29],[1.5,.275],[2.4,.27],[2.9,.13],[4,.08]]),vol:flat(.013),plain:true}),
 buzz:()=>shell({y0:.41,flat:.3,round:.04,cols:72,top:.024,hem:curve([[0,.365],[.8,.36],[.98,.29],[1.5,.275],[2.4,.27],[2.9,.13],[4,.08]]),vol:rise(.018,.02),plain:true}),
 crest:()=>{const l=[],n=9,way=[[.435,.165,.62],[.445,.09,.32],[.445,-.01,0],[.445,-.1,-.35],[.43,-.175,-.8],[.34,-.205,-1.2],[.2,-.205,-1.6]];for(let i=0;i<n;i++){const k=i/(n-1)*(way.length-1),j=min(way.length-2,k|0),f=k-j,[y,z,d]=way[j].map((q,e)=>mix(q,way[j+1][e],f)),h=mix(.17,.25,sin(PI*min(1,i/(n-1)*1.05+.16)))*(1-.3*ss(.75,1,i/(n-1)));l.push([lock([[0,-.05,0,.12,.15],[0,h*.35,-.004,.125,.16],[0,h*.75,-.03,.085,.11],[0,h*1.12,-.075,.025,.03]],{keep:.75}),[(i%2-.5)*.014,y,z],[d,0,(i%2-.5)*.1]])}return fuse(l)},
 spiky:()=>fuse([[shell({locks:13,cut:.024,tip:.075,lap:.016,ragged:.03,flick:.02,seed:9,top:.05,hem:curve([[0,.325],[.75,.29],[1.1,.2],[1.6,.25],[2.3,.18],[3,.09],[4,.07]]),vol:rise(.028,.05),sweep:(p,v)=>.05*v*SIDE(p)})],...SPIKES.map(([x,y,z,a,b,k])=>[spike(),[x,y,z],[a,0,b],k])]),
 cap:()=>shell({locks:6,start:PI/60,uneven:0,cut:.007,top:.1,flat:.62,crown:[0,0],hem:flat(.372),vol:rise(.054,.06),plain:true,round:.085,y0:.4}),
 // long on top and combed over to one side, nothing below
 over:()=>shell({locks:14,cut:.02,tip:.035,lap:.017,rough:.012,ragged:.03,seed:13,top:.095,y0:.4,round:.06,crown:[.17,-.04],hem:both([[-4,.33],[-3,.31],[-2,.24],[-1.3,.16],[-.95,.2],[-.6,.27],[0,.33],[.6,.385],[1.2,.385],[3,.385],[4,.33]]),vol:(p,v)=>.03+.02*ss(.15,.5,v)-.012*(p>.8&&p<3.2?1:0),sweep:(p,v)=>-.1*v*(1-ss(.8,1.8,abs(p)))}),
 knot:()=>shell({locks:18,cut:.009,tip:-.004,lap:.008,uneven:.35,seed:8,top:.055,y0:.4,round:.055,crown:[0,-.1],hem:curve([[0,.385],[.8,.375],[1.1,.355],[3,.345],[4,.34]]),vol:rise(.032,.036)}),
 // a short tuft that stands up out of the knot
 plume:()=>fuse([[0,0],[-.55,.5],[.55,.5],[-.25,-.6],[.3,-.55]].map(([a,b],i)=>[lock([[0,-.03,0,.075,.075],[0,.05,0,.1,.09],[0,.13,-.012,.085,.075],[0,.2,-.045,.02,.02]],{keep:.5}),[0,0,0],[-b*.75-.15,0,-a*.85],i?.95:1.1])),
 mullet:()=>shell({locks:17,cut:.02,tip:.06,lap:.013,rough:.012,ragged:.09,seed:5,top:.085,rows:11,crown:[0,-.05],hem:curve([[0,.335],[.7,.31],[1.05,.25],[1.6,.28],[2.3,.25],[2.75,.08],[4,.07]]),vol:rise(.03,.05),sweep:(p,v)=>.06*v*SIDE(p)}),
 mulletBack:()=>fall(.46,.29,7,{flare:.14}),
 locs:()=>{const l=[],R={},N=24;for(let i=0;i<N;i++){const s=-HALF+(i+.5)/N*2*HALF;rim(s,.07,.035,R);const p=abs(R.p),end_=curve([[0,.3],[.75,.27],[1,.05],[1.5,.03],[2.3,.02],[2.8,-.1],[4,-.14]])(p)+.03*(dice(i+2)-.5),end=max(end_,p>(armed?1.25:1.5)&&p<(armed?2.8:2.5)?armed?.15:.03:-9),out=.014*(i%2),X=R.nx,Z=R.nz,P=[];
   for(let k=0;k<=6;k++){const f=k/6,y=mix(.46,end,pow(f,1.15)),in_=.09*pow(1-min(1,f*3.2),2);P.push([R.x+X*(out-in_),y+(k===0?.015:0),R.z+Z*(out-in_),.062,.062])}l.push([rope(P,p<.8?4:9,Z,-X)])}return fuse([[tight({locks:20,uneven:0,cut:.02,top:.055,dim:.42,sweep:null,hem:curve([[0,.38],[.8,.36],[1.05,.26],[1.5,.24],[2.4,.13],[3,.04],[4,.035]])})],...l])},
 braid:()=>braid(.36,.105,4),
 plait:()=>braid(.46,.15,4),
 tuftEnd:()=>lock([[0,.02,0,.05,.05],[0,-.03,0,.075,.065],[0,-.08,0,.055,.05],[0,-.12,0,.01,.01]],{keep:.4})};
// one curl: a small ball, lighter on top
let orb=null;function ball([x,y,z,r],i){if(!orb){const v=[],c=[],ix=[],m=8,n=6;for(let j=0;j<=n;j++)for(let k=0;k<=m;k++){const a=j/n*PI,b=k/m*TAU,Y=cos(a);v.push(sin(a)*sin(b),Y,sin(a)*cos(b));const q=.78+.26*ss(-.5,.9,Y);c.push(q,q,q)}for(let j=0;j<n;j++)for(let k=0;k<m;k++){const a=j*(m+1)+k,b=a+1,d=a+m+1,e=d+1;if(j)ix.push(a,d,b);if(j<n-1)ix.push(b,d,e)}orb=build(v,c,ix);orb.setAttribute("normal",orb.attributes.position.clone())}return[orb,[x,y,z],[0,i*1.7,(dice(i)-.5)*.8],[r,r*.92,r]]}
function puffAfro(){const l=[],n=92,g=PI*(3-Math.sqrt(5));for(let i=0;i<n;i++){const y=1-1.62*(i/(n-1)),r=Math.sqrt(max(0,1-y*y)),a=i*g,x=sin(a)*r*.345,z=cos(a)*r*.3-.015,Y=.33+y*.3;const R=.078+.022*dice(i+4);if(z>.1&&Y-R*.55<.36&&abs(x)<.27)continue;l.push([x,Y,z,R])}for(let i=0;i<7;i++)l.push([(i-3)*.085,.405+.012*(i%2),.292-.006*abs(i-3)**2,.066]);return l}
let spike_=null,tuft_=null;const spike=()=>spike_||(spike_=lock([[0,-.09,0,.2,.16],[0,.01,.004,.19,.15],[0,.1,-.004,.125,.1],[0,.2,-.035,.03,.03]],{keep:.8,cut:.1})),tuft=()=>tuft_||(tuft_=lock([[0,-.06,0,.12,.1],[0,.02,0,.13,.1],[0,.075,-.02,.09,.07],[0,.12,-.06,.02,.02]],{keep:.3}));
// a rope with rings, for locs
function rope(path,rings,sx,sz){const line=new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(p[0],p[1],p[2]))),n=rings*3,m=7,v=[],c=[],ix=[],C=new THREE.Vector3(),T=new THREE.Vector3(),S=new THREE.Vector3(),N=new THREE.Vector3(),w=path[0][3]/2;for(let j=0;j<=n;j++){const k=j/n,f=(j%3)/3,b=.84+.2*sin(PI*min(1,f*1.4+.12)),r=w*b*(j===n?.45:1);line.getPoint(k,C);line.getTangent(k,T);S.set(sx,0,sz).normalize();N.crossVectors(S,T).normalize();S.crossVectors(T,N);for(let i=0;i<m;i++){const a=i/m*TAU,x=cos(a)*r,z=sin(a)*r;v.push(C.x+S.x*x+N.x*z,C.y+S.y*x+N.y*z,C.z+S.z*x+N.z*z);const q=(j%3?1.04:.66)*(1-.1*k);c.push(q,q,q)}}
 const W=m;for(let j=0;j<n;j++)for(let i=0;i<W;i++){const a=j*W+i,b=j*W+(i+1)%W;ix.push(a,a+W,b,b,a+W,b+W)}const end=v.length/3;line.getPoint(1,C);v.push(C.x,C.y-.012,C.z);c.push(.8,.8,.8);for(let i=0;i<W;i++)ix.push(n*W+i,end,n*W+(i+1)%W);return build(v,c,ix)}
const SPIKES=[[-.09,.44,.13,.75,.3,1],[.1,.44,.12,.7,-.35,1],[0,.46,.03,.12,.05,1.3],[-.17,.42,.03,.15,.75,1.15],[.18,.42,.02,.1,-.8,1.15],[-.1,.45,-.08,-.45,.35,1.3],[.11,.45,-.08,-.5,-.35,1.25],[-.2,.35,-.09,-.6,1.45,1.05],[.2,.35,-.09,-.6,-1.45,1.05],[0,.4,-.15,-1.05,0,1.35],[-.13,.28,-.17,-1.75,.3,1.1],[.13,.28,-.17,-1.75,-.3,1.1]];
const SHORTER={long:1,wavy:1,bob:1,locs:1,curly:1},get=k=>once(k+(armed&&SHORTER[k]?"+":""),G[k]);
// how each style is put together. h: hair colour, flaps: what swings when you move
const swing=(H,at,l,h,o,flaps,s,f=joint(H,...at))=>{const ms=[];for(const k of l)ms.push(mesh(f,get(k),h));if(s.tie){const[y,w]=s.tie;ms.push(sculpt(f,[[y-.018,w*2,w*2],[y+.018,w*2,w*2]],0,0,0,o.glow,false))}if(o.whole)DRAPE.hang(o.drapes,f,ms.flatMap(m=>[m,...m.children]),{top:0,low:.004,air:2,g:13,most:.8,...s});else{f.stiff=.4;flaps.push(f)}return f};
const caped=o=>!!(o.acape&&CAPES[o.acape]),back=(o,len)=>({len,g:17,most:.5,over:1,low:caped(o)?len*.34:.02});
const band=(f,o,y=0,r=.05,z=0)=>sculpt(f,[[-.018,r*2,r*2],[.018,r*2,r*2]],0,y,z,o.glow,false);
const STYLES={
 short(H,h,o){mesh(H,get("short"),h,{mop:o.whole})},
 side(H,h,o){mesh(H,get("side"),h,{mop:o.whole})},
 slick(H,h){mesh(H,get("slick"),h,{r:.42})},
 pomp(H,h,o){mesh(H,get("pomp"),h,{r:.46,mop:o.whole})},
 messy(H,h,o){mesh(H,get("messy"),h,{mop:o.whole})},
 buzz(H,h){mesh(H,get("buzz"),new THREE.Color(h).multiplyScalar(.72).getHex(),{line:false,r:.95})},
 over(H,h,o){mesh(H,get("shaved"),new THREE.Color(h).multiplyScalar(.5).getHex(),{line:false,r:.95});mesh(H,get("over"),h,{mop:o.whole})},
 bob(H,h,o){mesh(H,get("bob"),h,{mop:o.whole})},
 long(H,h,o,flaps){mesh(H,get("long"),h);swing(H,[0,.13,-.2],["longBack"],h,o,flaps,back(o,.4))},
 wavy(H,h,o,flaps){mesh(H,get("wavy"),h);swing(H,[0,.15,-.205],["wavyBack"],h,o,flaps,back(o,.42))},
 mullet(H,h,o,flaps){mesh(H,get("mullet"),h,{mop:o.whole});swing(H,[0,.14,-.2],["mulletBack"],h,o,flaps,back(o,.29))},
 bun(H,h,o){mesh(H,get("bangs"),h);mesh(H,get("bun"),h,{at:[0,.545,-.09]});band(H,o,.478,.085,-.09)},
 tail(H,h,o,flaps){mesh(H,get("tight"),h);mesh(H,get("wisps"),h);const f=swing(H,[0,.4,-.225],["tail"],h,o,flaps,{len:.42,g:15,wave:.012,most:.72});part(f,.1,.1,.05,0,.004,-.015,o.glow,false)},
 twins(H,h,o,flaps){mesh(H,get("bangs"),h);for(const k of[-1,1]){const f=swing(H,[k*.285,.37,-.06],["side2"],h,o,flaps,{len:.36,g:15,most:.65});f.rotation.z=k*.2;band(f,o,.0,.047)}},
 plaits(H,h,o,flaps){mesh(H,get("parted"),h);for(const k of[-1,1]){swing(H,[k*.17,.14,-.235],["braid","tuftEnd_"],h,o,flaps,{len:.36,g:13,over:1,low:caped(o)?.05:.004,tie:[-.355,.034]})}},
 plait(H,h,o,flaps){mesh(H,get("side"),h);swing(H,[0,.17,-.245],["plait","tuftEnd2"],h,o,flaps,{len:.46,g:13,over:1,low:caped(o)?.06:.004,tie:[-.45,.042]})},
 buns(H,h,o){mesh(H,get("parted"),h);mesh(H,get("wisps"),h);for(const k of[-1,1]){const b=mesh(H,get("bun"),h,{at:[k*.185,.525,-.03]});b.scale.setScalar(.86);b.rotation.z=-k*.42;sculpt(H,[[-.016,.15,.15],[.016,.15,.15]],k*.165,.475,-.03,o.glow,false).rotation.z=-k*.42}},
 knot(H,h,o){mesh(H,get("shaved"),new THREE.Color(h).multiplyScalar(.5).getHex(),{line:false,r:.95});mesh(H,get("knot"),h);band(H,o,.505,.05,-.09);mesh(H,get("plume"),h,{at:[0,.53,-.09],mop:o.whole})},
 locs(H,h,o){mesh(H,get("locs"),h,{r:.8,mop:o.whole})},
 curly(H,h,o){mesh(H,get("curly"),h,{r:.8,mop:o.whole})},
 afro(H,h,o){mesh(H,get("afro"),h,{r:.9,mop:o.whole})},
 spiky(H,h,o){mesh(H,get("spiky"),h,{mop:o.whole})},
 mohawk(H,h,o){mesh(H,get("shaved"),new THREE.Color(h).multiplyScalar(.5).getHex(),{line:false,r:.95});mesh(H,get("crest"),h,{mop:o.whole})},
 cap(H,h,o){mesh(H,get("low"),h);mesh(H,get("cap"),o.cap,{r:.8});sculpt(H,[[-.016,.4,.2],[.012,.42,.23]],0,.386,.3,o.cap);sculpt(H,[[-.012,.05,.05],[.012,.04,.04]],0,.54,0,o.cap)},
 bald(){}};
G.tuftEnd_=()=>fuse([[G.tuftEnd(),[0,-.35,0]]]);G.tuftEnd2=()=>fuse([[G.tuftEnd(),[0,-.45,0],[0,0,0],1.25]]);
function hair(H,o,style,hat,flaps){if(o.skull)return;armed=!!WORN[o.achest];if(hat){mesh(H,get("low"),o.hair);return}(STYLES[style]||STYLES.short)(H,o.hair,o,flaps)}
// ---------- clothes ----------
const shade=(c,k)=>new THREE.Color(c).multiplyScalar(k).getHex(),lift=(c,k)=>new THREE.Color(c).lerp(new THREE.Color(0xffffff),k).getHex();
const TOPS={jacket:"Jacket",varsity:"Varsity jacket",hoodie:"Hoodie",sweater:"Sweater",tee:"T-shirt",stripes:"Striped shirt",tank:"Tank top",vest:"Waistcoat",overalls:"Overalls",tunic:"Tunic"},LEGS={trousers:"Trousers",jogger:"Joggers",cargo:"Cargo pants",track:"Track pants",patched:"Patched jeans",shorts:"Shorts",skirt:"Skirt"};
// these hang over the ears
const COVERS={long:1,wavy:1,bob:1,locs:1,curly:1,afro:1};
const HAIRS={short:"Short",side:"Side part",slick:"Slicked back",pomp:"Pompadour",messy:"Messy",buzz:"Buzz cut",over:"Undercut",spiky:"Spiky",curly:"Curly",afro:"Afro",locs:"Locs",bob:"Bob",long:"Long",wavy:"Wavy",mullet:"Mullet",tail:"Ponytail",twins:"Pigtails",bun:"Bun",buns:"Space buns",knot:"Top knot",plaits:"Two braids",plait:"Long braid",mohawk:"Mohawk",cap:"Cap",bald:"Bald"};
// ---------- clothes: bands of cloth that run round the body ----------
// p goes round like it does on the head: 0 the middle of the chest, 2 the side, 4 the middle of the back, minus on their right. lo, hi: from where to where it reaches. out: how far it stands off.
// Each can be a number or change with p. from, to: only part of the way round
const val=(f,p)=>typeof f==="function"?f(p):f;
function wrap(o){const{hx=.215,hz=.14,rc=.036,from=-4,to=4}=o,n=o.n||(to-from>7?80:Math.ceil((to-from)*11)),all=2*(hx+hz),v=[],c=[],ix=[],shut=to-from>=8,pts=[[-.012,0],[.75,0],[1,.16],[1,.84],[.75,1],[-.012,1]],K=pts.length,W=shut?n:n+1;
 for(let i=0;i<W;i++){const q_=from+(to-from)*i/n,p=q_>4?q_-8:q_,a=abs(p),g=p<0?-1:1,s=a<1?a*hx:a<3?hx+(a-1)*hz:hx+2*hz+(a-3)*hx,x=a<1?s:a<3?hx:hx-(s-hx-2*hz),z=a<1?hz:a<3?hz-(s-hx):-hz,ix_=min(x,hx-rc),iz=max(rc-hz,min(hz-rc,z)),dx=x-ix_,dz=z-iz,l=hypot(dx,dz)||1,nx=g*dx/l,nz=dz/l,lo=val(o.lo,p),hi=val(o.hi,p),t=val(o.out??.01,p),flare=val(o.flare||0,p);
  pts.forEach(([e,k],j)=>{const d=(e<0?e:t*e)+flare*(1-k);v.push(g*ix_+nx*(rc+d)+val(o.x||0,p),mix(lo,hi,k),iz+nz*(rc+d));const q=(j===0||j===1?.72:j===5?.8:1)*(o.ribs?.86+.14*cos(i/n*(to-from)/8*TAU*o.ribs):1)*(o.dim?mix(o.dim,1,k):1);c.push(q,q,q)})}
 for(let i=0;i<(shut?n:n);i++){const a=i*K,b=(i+1)%W*K;for(let j=0;j<K-1;j++)ix.push(a+j,b+j,a+j+1,a+j+1,b+j,b+j+1)}
 if(!shut)for(const[e,f]of[[0,0],[n*K,1]])for(let j=1;j<K-1;j++)f?ix.push(e,e+j+1,e+j):ix.push(e,e+j,e+j+1);return build(v,c,ix)}
// something cut from cloth: an outline, a little thick, lying on the front (or back) of the body
function cut(pts,d=.012,b=.004){const q=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y))),g=new THREE.ExtrudeGeometry(q,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:1}),P=g.attributes.position,v=[],c=[],ix=[];for(let i=0;i<P.count;i++){v.push(P.getX(i),P.getY(i),P.getZ(i));c.push(1,1,1);ix.push(i)}return build(v,c,ix)}
const oval=(w,h,n=14)=>Array.from({length:n},(_,i)=>[sin(i/n*TAU)*w,cos(i/n*TAU)*h]);
// put a band or a cut piece on. k: its name, so that it is only worked out once
const sew=(to,k,o,c,m={})=>mesh(to,once("c:"+k,()=>wrap(o)),c,{r:.72,...m}),pin=(to,k,pts,c,z,m={})=>mesh(to,once("p:"+k,()=>cut(pts,m.d,m.b)),c,{r:.72,line:false,...m,at:[m.x||0,m.y||0,z]});
const CREAM=0xefe7d6,GOLD_=0xffc857,LEATHER=0x6b4a2c;
// necklines: how low the opening hangs at p. They end at the shoulder
const scoop=(w,d)=>p=>{const k=min(1,abs(p)/w);return .552-d*Math.sqrt(1-k*k)},vee=(w,d)=>p=>.552-d*max(0,1-abs(p)/w);
// skin in the opening, and a collar along it
function neck(body,k,line,w,skin,c,rib=.02){sew(body,"skin"+k,{from:-w,to:w,lo:line,hi:.553,out:.0025,n:26},skin,{line:false});if(c!==undefined)sew(body,"neck"+k,{lo:p=>line(p)-rib,hi:p=>line(p)+.004,out:.011,n:110},c,{line:false})}
const kilt=(body,o,hi=.245)=>mesh(body,folds("skirt"+hi,.105,hi,.055,11,.018),o.pants,{r:.72});
// a shirt collar: stands at the back and ends in two points in front
const collar=(body,k,c,d=.075,w=.42)=>{for(const g of[-1,1])pin(body,"point"+k+g,[[g*.012,.553],[g*w*.36,.556],[g*w*.33,.553-d*.55],[g*w*.17,.553-d]],c,.142,{d:.012,line:true});sew(body,"stand"+k,{from:.62,to:7.38,lo:.512,hi:.556,out:.016},c)};
const tone=(c,k)=>k<1?shade(c,k):lift(c,k-1);
// clothes that hang over the belt, and a skirt's own folds
const DOWN={long:1,wavy:1,mullet:1,locs:1,plait:1,plaits:1},LOOSE={tunic:1,hoodie:1,sweater:1,varsity:1,overalls:1},folds=(k,lo,hi,out,n,deep)=>once("folds"+k,()=>{const v=[],c=[],ix=[],N=n*6,R=5,hx=.215,hz=.14;for(let i=0;i<N;i++){const a=i/N*TAU,f=i%6/6,q=f<.67?f/.67:1-(f-.67)/.33;for(let j=0;j<=R;j++){const u=j/R,sx=sin(a),cz=cos(a),e=pow(pow(abs(sx),3.4)+pow(abs(cz),3.4),-1/3.4),t=.008+out*pow(u,.8)-deep*u*(1-q);v.push(sx*e*(hx+t),mix(hi,lo,u),cz*e*(hz+t*1.15));const l=mix(.92,mix(.62,1.06,q),u);c.push(l,l,l)}}for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=i*(R+1)+j,b=(i+1)%N*(R+1)+j;ix.push(a,a+1,b,b,a+1,b+1)}return build(v,c,ix)});
function belt(body,c,b=GOLD_){sew(body,"belt",{lo:.222,hi:.27,out:.012},c,{line:false});pin(body,"buckle",[[-.038,-.024],[.038,-.024],[.038,.024],[-.038,.024]],b,.15,{y:.246,d:.008});pin(body,"hole",[[-.02,-.01],[.02,-.01],[.02,.01],[-.02,.01]],shade(c,.7),.1575,{y:.246,d:.006,b:.001})}
// what is on the body when there is no armor over it. Tells whether there is a skirt that keeps the steps small
function top(body,o){const c=o.shirt,k=o.top||"jacket",skin=o.skin,back=!o.acape||!CAPES[o.acape],bare=!WORN[o.apants],hem=(K,q,ribs)=>{if(bare)sew(body,"hem"+K,{lo:.215,hi:.268,out:.014,ribs,n:ribs?160:0},q)};
 if(k==="jacket"){const tee=CREAM;sew(body,"undertee",{from:-.62,to:.62,lo:.272,hi:.552,out:.002,n:14},tee,{line:false});neck(body,"j",scoop(.36,.046),.36,skin);
  // open in front: each side a panel with its edge turned back
  const open=y=>.2+.34*ss(.3,.55,y);for(const g of[-1,1]){pin(body,"panel"+g,[[g*.045,.278],[g*.2,.278],[g*.2,.55],[g*.115,.55],[g*.05,.42]],c,.1415,{d:.012,line:true});pin(body,"lapel"+g,[[g*.052,.418],[g*.108,.553],[g*.168,.553],[g*.15,.492],[g*.128,.5],[g*.1,.42]],tone(c,1.16),.156,{d:.007});pin(body,"flap"+g,[[g*.085,.345],[g*.175,.345],[g*.175,.37],[g*.085,.37]],shade(c,.74),.156,{d:.006,b:.003})}
  sew(body,"jcollar",{from:.72,to:7.28,lo:.508,hi:.558,out:.018},tone(c,1.16));sew(body,"jhem",{from:.24,to:7.76,lo:.27,hi:.292,out:.015},shade(c,.8),{line:false})}
 else if(k==="varsity"){neck(body,"v",vee(.42,.075),.42,skin,CREAM,.024);sew(body,"zip",{from:-.06,to:.06,lo:.27,hi:.478,out:.004,n:4},shade(c,.55),{line:false});for(const y of[.31,.36,.41,.46])pin(body,"snap",oval(.011,.011,8),CREAM,.147,{y,d:.005,b:.002});
  for(const g of[-1,1])pin(body,"slit"+g,[[g*.115,.3],[g*.13,.3],[g*.17,.365],[g*.155,.365]],CREAM,.142,{d:.004,b:.002});pin(body,"letter",[[-.028,-.032],[.028,-.032],[.028,-.014],[.009,-.014],[.009,.032],[-.009,.032],[-.009,-.014],[-.028,-.014]].map(([x,y])=>[x,-y]),o.glow,.142,{x:.115,y:.442,d:.007,line:true});hem("rib",c,46);if(bare)sew(body,"hemline",{lo:.233,hi:.25,out:.0165},CREAM,{line:false})}
 else if(k==="hoodie"){hem("rib",shade(c,.86),46);neck(body,"h",vee(.34,.05),.34,shade(c,.45));
  pin(body,"pouch",[[-.135,.285],[.135,.285],[.135,.318],[.09,.385],[-.09,.385],[-.135,.318]],tone(c,1.07),.1405,{d:.012,line:true});
  // the hood lies on the shoulders and hangs down the back
  sew(body,"cowl",{lo:p=>{const a=abs(p);return a<.4?mix(.478,.5,a/.4):.5+.012*sin(min(1,(a-.4)/2)*PI)},hi:p=>{const a=abs(p);return a<.34?.552-.05*(1-a/.34):.556},out:p=>.014+.018*ss(.3,1.4,abs(p)),n:96},tone(c,1.07));
  if(back&&!DOWN[o.style]){mesh(body,once("hoodbag",()=>loftOf([[.375,.1,.03,-.15],[.4,.22,.075,-.16],[.45,.31,.115,-.168],[.505,.35,.125,-.17],[.55,.36,.11,-.165]])),tone(c,1.07),{r:.72});mesh(body,once("hoodin",()=>loftOf([[.54,.27,.05,-.17],[.5535,.29,.062,-.17]])),shade(c,.5),{r:.9,line:false})}
  for(const g of[-1,1]){part(body,.012,g>0?.095:.115,.012,g*.036,g>0?.447:.437,.163,CREAM,false);part(body,.017,.024,.017,g*.036,g>0?.396:.376,.163,o.glow,false)}}
 else if(k==="sweater"){hem("rib",shade(c,.9),46);sew(body,"roll",{hx:.15,hz:.115,rc:.06,lo:.53,hi:.575,out:.018,n:80,ribs:30},tone(c,1.08));const q=tone(c,1.62);
  // knitted in: a row of points between two lines
  sew(body,"knit1",{lo:.355,hi:.367,out:.0025},q,{line:false});sew(body,"knit2",{lo:.463,hi:.475,out:.0025},q,{line:false});const zig=p=>{const u=((p+4)*2.5)%1;return.022*(abs(u-.5)*4-1)};sew(body,"knit3",{lo:p=>.405+zig(p),hi:p=>.427+zig(p),out:.0025,n:240},o.glow,{line:false})}
 else if(k==="tee"){neck(body,"t",scoop(.42,.062),.42,skin,shade(c,.78));pin(body,"print",[...oval(.062,.062,20)],CREAM,.1405,{y:.385,d:.001,b:.002});pin(body,"gem",[[0,.044],[.034,.008],[0,-.044],[-.034,.008]],o.glow,.1425,{y:.385,d:.002,b:.002});pin(body,"gleam",[[0,.036],[.0,.006],[-.026,.008]],0xffffff,.1465,{y:.385,d:.001,b:.001})}
 else if(k==="stripes"){const q=tone(c,1.7);for(const y of[.285,.345,.405,.465])sew(body,"stripe"+y,{lo:y,hi:y+.03,out:.0022},q,{line:false});neck(body,"s",scoop(.5,.042),.5,skin,q,.018)}
 else if(k==="tank"){neck(body,"k",scoop(.5,.095),.5,skin,tone(c,1.5),.014);
  // cut deep at the arms
  for(const g of[-1,1])sew(body,"armhole"+g,{from:g>0?1.12:-2.88,to:g>0?2.88:-1.12,lo:p=>.555-.13*Math.sqrt(max(0,1-pow((abs(p)-2)/.88,2))),hi:.553,out:.002,n:18},skin,{line:false});sew(body,"tankline",{lo:.29,hi:.31,out:.002},tone(c,1.5),{line:false})}
 else if(k==="vest"){const V=vee(.44,.175),q=tone(c,1.14);sew(body,"dress",{from:-.44,to:.44,lo:V,hi:.553,out:.0025,n:20},CREAM,{line:false});
  for(const g of[-1,1])pin(body,"edge"+g,[[g*.003,.37],[g*.092,.553],[g*.118,.553],[g*.112,.515],[g*.02,.352]],q,.1405,{d:.01});for(const y of[.35,.315,.28])pin(body,"stud",oval(.011,.011,8),GOLD_,.143,{y,d:.007,b:.002});
  for(const g of[-1,1]){pin(body,"tail"+g,[[g*.006,.268],[g*.2,.268],[g*.2,.255],[g*.075,.218]],c,.146,{d:.01,line:true});pin(body,"slot"+g,[[g*.09,.37],[g*.165,.376],[g*.165,.388],[g*.09,.382]],q,.1405,{d:.006,b:.003})}
  collar(body,"v",CREAM,.06,.36);pin(body,"bow",[[-.012,.008],[-.055,.03],[-.055,-.03],[-.012,-.008],[.012,-.008],[.055,-.03],[.055,.03],[.012,.008]],o.glow,.16,{y:.502,d:.012,line:true});pin(body,"knot",oval(.014,.016,8),shade(o.glow,.75),.168,{y:.502,d:.012});
  // a strap across the back
  sew(body,"cinch",{from:3.2,to:4.8,lo:.33,hi:.352,out:.006,n:10},q,{line:false})}
 else if(k==="overalls"){const d=o.pants,e=tone(d,1.14);neck(body,"o",scoop(.46,.05),.46,skin,shade(c,.8),.016);sew(body,"denim",{lo:p=>.302-.03*ss(1,2,abs(p))*(1-ss(3,4,abs(p))),hi:p=>.302+.0-.0*p+.02,out:.006,n:60},d);if(bare)sew(body,"waist",{lo:.215,hi:.305,out:.006},d);
  pin(body,"bib",[[-.115,.3],[.115,.3],[.095,.478],[-.095,.478]],d,.142,{d:.009,line:true});pin(body,"bibtop",[[-.093,.462],[.093,.462],[.0925,.476],[-.0925,.476]],e,.1535,{d:.005,b:.002});pin(body,"bibbag",[[-.05,.34],[.05,.34],[.05,.41],[0,.42],[-.05,.41]],e,.152,{d:.007,b:.003,line:false});pin(body,"seam",[[-.044,.394],[.044,.394],[.044,.4],[-.044,.4]],GOLD_,.1605,{d:.002,b:.001});
  for(const g of[-1,1]){pin(body,"strap"+g,[[g*.062,.46],[g*.094,.46],[g*.112,.555],[g*.08,.555]],d,.143,{d:.012});pin(body,"clip",oval(.013,.013,10),GOLD_,.1585,{x:g*.078,y:.466,d:.006,b:.002});if(back)pin(body,"cross"+g,[[g*.02,.31],[g*.052,.31],[g*-.082,.555],[g*-.114,.555]].map(([x,y])=>[x,y]),d,-.152,{d:.008-g*.002})}}
 else{// a long shirt over the trousers, tied at the waist
  if(bare){mesh(body,folds("tunic",.135,.262,.052,9,.016),c,{r:.72});sew(body,"tbelt",{lo:.25,hi:.296,out:.014},LEATHER);pin(body,"tbuckle",[[-.036,-.027],[.036,-.027],[.036,.027],[-.036,.027]],GOLD_,.153,{y:.273,d:.008});pin(body,"tbhole",[[-.019,-.012],[.019,-.012],[.019,.012],[-.019,.012]],shade(LEATHER,.6),.16,{y:.273,d:.006,b:.001})}
  if(bare)sew(body,"pouchbag",{from:1.05,to:1.75,lo:.2,hi:.275,out:.04,n:8},tone(LEATHER,1.12));if(bare)sew(body,"pouchlid",{from:1.02,to:1.78,lo:.24,hi:.28,out:.045,n:8},shade(LEATHER,.8),{line:false});
  neck(body,"u",vee(.36,.125),.36,skin,tone(c,1.5),.026);for(const y of[.462,.49,.517])for(const g of[-1,1])part(body,.05,.009,.008,0,y,.147,CREAM,false).rotation.z=g*.38}
 if(!bare)sew(body,"tuck",{lo:.262,hi:.296,out:.013},k==="overalls"?o.pants:shade(c,.84));
 if(!LOOSE[k]&&bare){if(o.leg==="skirt")sew(body,"waistband",{lo:.226,hi:.27,out:.01},shade(o.pants,.8));else belt(body,shade(o.pants,.68))}
 if(o.leg==="skirt"&&bare&&k!=="tunic")kilt(body,o,LOOSE[k]?.225:.245);
 return k==="tunic"||o.leg==="skirt"}
let lofted=null;const loftOf=rings=>{const g=loftGeo(rings,0),n=g.attributes.position.count,c=new Float32Array(n*3).fill(1),q=g.clone();q.setAttribute("color",new THREE.BufferAttribute(c,3));return q};
// ---------- sleeves ----------
// j: the arm, E: how much longer the arm is made. The hand starts where the longest sleeve ends
function arm(j,g,o,E){const k=o.top||"jacket",c=o.shirt,L=.14+E,box={hx:.055,hz:.08,rc:.032},Y=k_=>.01-L*k_,full=(q,w=.11,d=.16)=>part(j,w,L,d,0,.01-L/2,0,q),band=(n,a,b,out,q,m={},x={})=>sew(j,n+E.toFixed(3),{...box,lo:Y(b),hi:Y(a),out,n:36,...x},q,m),skin=(from=0)=>part(j,.1,L*(1-from)+.02,.14,0,Y(from)-L*(1-from)/2,0,o.skin);
 if(k==="jacket"){full(c);band("cuff",.8,1,.009,tone(c,1.16));part(j,.012,.014,.014,g*.065,Y(.9),.035,GOLD_,false)}
 else if(k==="varsity"){full(CREAM);band("rcuff",.78,1,.008,c,{},{ribs:14,n:70});band("rline",.86,.92,.0095,CREAM,{line:false});band("yoke",-.02,.1,.006,c,{line:false})}
 else if(k==="hoodie"||k==="sweater"){full(c);band("rcuff",.8,1,.009,k==="hoodie"?shade(c,.86):tone(c,1.08),{},{ribs:14,n:70});if(k==="sweater"){const q=tone(c,1.62);band("kn1",.4,.44,.0025,q,{line:false});band("kn2",.64,.68,.0025,q,{line:false});band("kn3",.5,.58,.0025,o.glow,{line:false})}}
 else if(k==="stripes"){full(c);const q=tone(c,1.7);for(const a of[.2,.44,.68,.9])band("st"+a,a,a+.12,.0022,q,{line:false})}
 else if(k==="tank")skin();
 else if(k==="vest"){skin(.5);full(CREAM).visible=false;const h=L*.6;part(j,.114,h,.164,0,.01-h/2,0,CREAM);band("roll",.5,.68,.014,shade(CREAM,.93))}
 else if(k==="tunic"){skin(.4);sew(j,"wide"+E.toFixed(3),{...box,lo:Y(.74),hi:.012,out:.004,flare:.02,n:36},c);sew(j,"widehem"+E.toFixed(3),{...box,lo:Y(.74),hi:Y(.62),out:.0275,n:36,flare:.0015},tone(c,1.5),{line:false});band("wrist",.84,1,.0,LEATHER,{line:false},{hx:.056,hz:.076})}
 else{skin(.3);sew(j,"short"+E.toFixed(3),{...box,lo:Y(.56),hi:.012,out:.004,flare:.012,n:36},c);sew(j,"shorthem"+E.toFixed(3),{...box,lo:Y(.56),hi:Y(.46),out:.0185,n:36},shade(c,k==="overalls"?.8:.78),{line:false})}
 if(k==="tunic"||k==="tee"||k==="overalls")part(j,.108,.05,.158,0,-.013,0,c,false)}
// ---------- trousers ----------
const LEG={hx:.084,hz:.099,rc:.04};
function leg(j,i,o){const c=o.pants,k=o.leg||"trousers",out=i?1:-1,band=(n,lo,hi,t,q,m={},x={})=>sew(j,n,{...LEG,lo,hi,out:t,n:36,...x},q,m);
 if(k==="shorts"){part(j,.14,.12,.16,0,-.115,0,o.skin);sculpt(j,[[-.105,.188,.216],[-.02,.178,.204],[.02,.166,.184],[.055,.14,.146],[.076,.07,.07]],0,0,0,c);band("shem",-.107,-.082,.013,tone(c,1.14),{line:false});part(j,.146,.022,.166,0,-.152,0,CREAM,false);return}
 if(k==="skirt"){sculpt(j,[[-.165,.146,.17],[-.02,.15,.175],[.03,.14,.16],[.06,.07,.07]],0,0,0,shade(c,.45));return}
 const wide=k==="cargo"?.008:0;sculpt(j,[[-.165,.168+wide,.198+wide],[-.09,.166+wide,.196+wide],[-.02,.17,.2],[.02,.166,.184],[.055,.14,.146],[.076,.07,.07]],0,0,0,c);
 const side=(n,pts,q,z,m={})=>mesh(j,once("p:leg"+n,()=>cut(pts,m.d||.01,m.b)),q,{r:.72,line:false,...m,at:[out*(.086+z),0,0],turn:[0,out*PI/2,0]});
 if(k==="trousers"){band("turn",-.166,-.138,.007,tone(c,1.18));side("slash",[[-.02,.0],[.035,-.028],[.035,-.036],[-.02,-.008]],shade(c,.6),0,{d:.002,b:.001})}
 else if(k==="jogger"){band("ankle",-.166,-.13,.004,shade(c,.78),{},{ribs:14,n:70});side("line",[[-.012,-.128],[.012,-.128],[.012,.0],[-.012,.0]],o.glow,0,{d:.002,b:.001})}
 else if(k==="cargo"){side("bag",[[-.056,-.125],[.056,-.125],[.056,-.05],[-.056,-.05]],tone(c,1.08),.002,{d:.018,b:.006,line:true});side("lid",[[-.06,-.062],[0,-.075],[.06,-.062],[.06,-.038],[-.06,-.038]],shade(c,.78),.02,{d:.008});side("stud",oval(.008,.008,8),GOLD_,.032,{d:.004,b:.002});band("strap",-.158,-.138,.007,shade(c,.7),{line:false})}
 else if(k==="track"){for(const z of[-.022,.022])side("t"+z,[[z-.012,-.165],[z+.012,-.165],[z+.012,.012],[z-.012,.012]],o.glow,0,{d:.002,b:.001});band("tcuff",-.166,-.148,.004,shade(c,.7),{line:false})}
 else if(k==="patched"){band("turnup",-.166,-.132,.008,tone(c,1.36));const y=i?-.075:-.092,q=i?0xc9704a:tone(c,1.4),x=out*.008;mesh(j,once("p:patch"+i,()=>cut([[-.04,-.032],[.036,-.036],[.04,.03],[-.036,.034]],.004,.003)),q,{r:.8,line:false,at:[x,y,.097]});for(const[a,b,t]of[[-.022,.037,0],[.02,.036,0],[-.02,-.039,0],[.022,-.04,0],[-.045,0,1],[.043,0,1]])part(j,t?.016:.007,t?.007:.016,.006,x+a,y+b,.104,CREAM,false)}}
// a beard, in one piece: it starts at the jaw and ends in a point. l: how long, k: how wide
function beard(H,h,l,k=1){return mesh(H,once("beard"+l+k,()=>tress([[0,.028,-.05,.43*k,.1],[0,.012,-.012,.475*k,.13],[0,-l*.3,.012,.45*k,.115],[0,-l*.7,.014,.33*k,.095],[0,-l,.006,.17*k,.06]],{locks:9,cut:.2,rows:12,keep:.8})),h)}
return{hair,beard,kilt,top,leg,arm,TOPS,LEGS,HAIRS,COVERS}})();
