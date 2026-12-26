// Trees, rocks and ore, each shaped as one piece: a crown of leaves, layered boughs, cut stone with the ore sitting in it, pointed crystals.
// Every shape is made once and kept. All that stands in one square is then poured into a single mesh, so a wood costs no more to draw than a few boxes did
"use strict";
window.NATURE=(()=>{const{sin,cos,min,max,abs,PI,pow,hypot,sqrt}=Math,TAU=PI*2,k01=t=>max(0,min(1,t)),sm=t=>{t=k01(t);return t*t*(3-2*t)},mx=(a,b,k)=>a+(b-a)*k;
const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255],mix=(a,b,k)=>[mx(a[0],b[0],k),mx(a[1],b[1],k),mx(a[2],b[2],k)],dim=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
// ---------- a shape in the making: points, which way each faces, colour, and how far the wind moves it ----------
const shape=()=>({p:[],n:[],c:[],s:[],ix:[],top:0});
const point=(S,p,n,c,s=0)=>{S.p.push(p[0],p[1],p[2]);S.n.push(n[0],n[1],n[2]);S.c.push(k01(c[0]),k01(c[1]),k01(c[2]));S.s.push(s);S.top=max(S.top,p[1]);return S.s.length-1};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add3=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
// a skin over a grid of points, lit smoothly. at(j, i) -> [point, colour, sway]
function skin(S,rows,cols,at){const P=[],from=S.s.length,W=cols+1,N=[];for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){P.push(at(j,i%cols));N.push([0,0,0])}
 const f=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*W+i,b=a+1,c=a+W,d=c+1;f.push([a,b,c],[b,d,c])}
 smooth(S,P,N,f,from);return S}
function smooth(S,P,N,f,from){for(const[a,b,c]of f){const n=cross(sub(P[b][0],P[a][0]),sub(P[c][0],P[a][0]));for(const q of[a,b,c])N[q]=add3(N[q],n);S.ix.push(from+a,from+b,from+c)}
 // both ends of a ring are the same point
 const same=new Map();P.forEach((q,i)=>{const k=q[0].map(v=>Math.round(v*1e4)).join();same.has(k)?same.get(k).push(i):same.set(k,[i])});for(const l of same.values())if(l.length>1){let n=[0,0,0];for(const i of l)n=add3(n,N[i]);for(const i of l)N[i]=n}
 P.forEach((q,i)=>point(S,q[0],unit(N[i]),typeof q[1]==="function"?q[1](unit(N[i])):q[1],q[2]||0))}
// flat sides: a list of corners, one colour each corner
function side(S,pts,col,sway=0){const n=unit(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0]))),from=S.s.length;pts.forEach((p,i)=>point(S,p,n,typeof col==="function"?col(p,n,i):col,sway));for(let i=1;i<pts.length-1;i++)S.ix.push(from,from+i,from+i+1)}
// ---------- wood ----------
// a branch or a trunk along a few points [x, y, z, radius]
function limb(S,path,cols,col){const last=path.length-1,R=cols;let U=null;const T=[];path.forEach((p,j)=>{const d=unit(sub(path[min(last,j+1)],path[max(0,j-1)]));let u=U||(abs(d[1])>.9?[1,0,0]:[0,1,0]);u=unit(sub(u,d.map(v=>v*dot(u,d))));U=u;T.push([u,cross(d,u)])});
 return skin(S,last,R,(j,i)=>{const a=i/R*TAU,[u,v]=T[j],r=path[j][3];return[add3(add3(path[j],u,cos(a)*r),v,sin(a)*r),col(j/last,i,a)]})}
function trunk(S,h,r,[dark,pale],{lean=0,roots=4,birch,turn=0}={}){const D=rgb(dark),P=rgb(pale),rows=7,cols=10,ys=[0,.05,.13,.26,.46,.68,.86,1];
 return skin(S,rows,cols,(j,i)=>{const a=-(i/cols*TAU),y=ys[j]*h,foot=pow(1-min(1,y/(r*2.4)),2),lobe=.5+.5*cos(a*roots+turn),R=r*(1-.32*ys[j])*(1+foot*(.22+1.05*lobe))*(birch?1:1+.05*(i%2?1:-1)),b=lean*ys[j]*ys[j]*h;
  let c=mix(D,P,k01(.18+.6*(i%2)+.25*ys[j]-.35*foot*(1-lobe)));if(birch&&foot<.02&&(j*3+i)%4===0)c=rgb(0x5b5468);return[[cos(a)*R+b,y-(j?0:.08),sin(a)*R+b*.4],dim(c,mx(.8,1.06,ys[j]))]})}
// ---------- leaves ----------
// a crown built of chunky blocks of leaves with bevelled edges. blocks: [x, y, z, half width, half height, half depth]. Dark underneath and between, light on top of every tuft
function crown(S,blocks,[lo,mid,hi],{plain,sway=1,R,tilt=.2,mid:mid_=[0,0]}={}){const L=rgb(lo),M=rgb(mid),H=rgb(hi),y0=min(...blocks.map(b=>b[1]-b[4])),y1=max(...blocks.map(b=>b[1]+b[4]));
 for(const[x,y,z,a,b,c]of blocks){const own=(R()-.5)*.1,F=hew([a,b,c],R,plain?{cuts:a>.3?2:0,bevel:0,deep:[.8,.92]}:{cuts:a>.3?3:0,bevel:min(a,b)*.3,deep:[.82,.95]}),turn=Math.atan2(x-mid_[0],z-mid_[1])+(R()-.5)*.5;
  block(S,F,[x,y,z],turn,(n,p,k)=>{const up=k01((p[1]-y0)/(y1-y0)),out=k01((p[1]-(y-b))/(2*b)),u=n[1],t=.2+.3*up+.22*out+own+(u>.55?.34:u*.12)+(k&&u>-.2?.12:0);return dim(t<.55?mix(L,M,sm(t/.55)):mix(M,H,sm((t-.55)/.5)),mx(.8,1.03,out))},[(R()-.5)*tilt,(R()-.5)*tilt],(.35+.65*k01((y-y0)/(y1-y0)))*sway)}return S}
// layers of boughs, each with its own points that hang a little. tiers: [y, radius, height]
function boughs(S,tiers,tips,[lo,mid,hi],{snow,plain,sway=1,turn=0}={}){const L=rgb(lo),M=rgb(mid),H=rgb(hi),cols=tips*(plain?2:4),rows=plain?2:4;tiers.forEach(([y,r,h],t)=>{const tw=turn+t*.37,last=t===tiers.length-1;
  skin(S,rows+1,cols,(j,i)=>{const a=i/cols*TAU+tw,tip=pow(.5+.5*cos(i/cols*TAU*tips),.75),k=min(1,j/rows),under=j>rows,q=under?r*.24:.03+(r-.03)*(.36*k+.64*pow(k,1.35))*(1-.27*(1-tip)*k*k),yy=under?y+h*.2:y+h*(1-k)-r*.16*tip*k*k*k+(last&&!j?.06:0);
   const own=.12+.42*k*tip+.2*k;return[[cos(a)*q,yy,sin(a)*q],n=>{if(under)return dim(L,.6);const lit=k01(own+.42*max(0,n[1])*(snow?1.25:k)-(n[1]<0?.25:0)),c=lit<.5?mix(L,M,sm(lit*2)):mix(M,H,sm((lit-.5)*(snow?2.2:1.9)));return dim(c,mx(.86,1.08,k*tip))},(.2+.8*(y+h)/4.2)*sway*(.4+.6*k)]})});return S}
// ---------- cut stone ----------
// a block with corners struck off and every edge bevelled. size: half width, height and depth. col(normal, height 0..1, kind) kind 1: a bevel
function hew(size,R,{cuts=7,bevel=.09,tip=0,deep=[.72,.95]}={}){const[a,b,c]=size;let F=[];const box=[[-a,-b,-c],[a,-b,-c],[a,b,-c],[-a,b,-c],[-a,-b,c],[a,-b,c],[a,b,c],[-a,b,c]];for(const q of[[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]])F.push({v:q.map(i=>box[i]),k:0});
 const clip=(n,d,k)=>{const nw=[],seam=[];for(const f of F){const o=[],v=f.v;for(let i=0;i<v.length;i++){const p=v[i],q=v[(i+1)%v.length],A=dot(p,n)-d,B=dot(q,n)-d;if(A<=1e-6)o.push(p);if(A<-1e-6&&B>1e-6||A>1e-6&&B<-1e-6){const t=A/(A-B),s=add3(p,sub(q,p),t);o.push(s);seam.push(s)}else if(abs(A)<=1e-6)seam.push(p)}if(o.length>2)nw.push({v:o,k:f.k})}
  const u=[];for(const s of seam)if(!u.some(q=>hypot(...sub(q,s))<1e-4))u.push(s);if(u.length<3){return}F=nw;const m=u.reduce((q,s)=>add3(q,s,1/u.length),[0,0,0]),e=unit(sub(u[0],m)),g=cross(n,e);u.sort((p,q)=>Math.atan2(dot(sub(p,m),g),dot(sub(p,m),e))-Math.atan2(dot(sub(q,m),g),dot(sub(q,m),e)));F.push({v:u,k})};
 const reach=n=>max(...F.flatMap(f=>f.v.map(p=>dot(p,n)))),nrm=f=>unit(cross(sub(f.v[1],f.v[0]),sub(f.v[2],f.v[0])));
 for(let i=0;i<cuts;i++){const t=i/cuts*TAU+R()*.8,y=i%3===2?.75+R()*.5:(R()-.35)*.7,n=unit([cos(t)/a,y/b,sin(t)/c]);clip(n,reach(n)*mx(deep[0],deep[1],R()),0)}
 if(tip){const n=unit([tip*(R()-.5),1,tip*(R()-.5)]);clip(n,reach(n)*.88,0)}
 // every edge between two sides gets a narrow side of its own
 if(bevel){const E=[];for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){const n1=nrm(F[i]),n2=nrm(F[j]);if(dot(n1,n2)>.97)continue;const s=F[i].v.filter(p=>F[j].v.some(q=>hypot(...sub(p,q))<1e-4));if(s.length>1){const n=unit(add3(n1,n2));E.push([n,dot(s[0],n)-bevel*sqrt(max(0,1-dot(n1,n2)))*.62])}}
 for(const[n,d]of E)clip(n,d,1)}return F.map(f=>({v:f.v,k:f.k,n:nrm(f)}))}
// puts a hewn block into a shape, turned and moved
function block(S,F,at,turn,col,[rx,rz]=[0,0],sway=0){const cy=cos(turn),sy=sin(turn),cx=cos(rx),sx=sin(rx),cz=cos(rz),sz=sin(rz),go=([x,y,z])=>{let X=x*cz-y*sz,Y=x*sz+y*cz,Z=z;const Y2=Y*cx-Z*sx,Z2=Y*sx+Z*cx;return[X*cy+Z2*sy,Y2,-X*sy+Z2*cy]};
 for(const f of F){const n=go(f.n);const v=f.v.map(p=>add3(go(p),at));side(S,v,(p,_,i)=>col(n,p,f.k),sway)}return F.map(f=>({n:go(f.n),m:add3(go(f.v.reduce((q,p)=>add3(q,p,1/f.v.length),[0,0,0])),at),k:f.k,v:f.v.map(p=>add3(go(p),at))}))}
// how stone takes the light: pale on top, worn edges, darker towards the ground. R gives each side a shade of its own
const stoneCol=(lo,mid,hi,h,moss)=>{const L=rgb(lo),M=rgb(mid),H=rgb(hi),G=moss&&rgb(moss);const own=new Map();return(n,p,k)=>{const key=n.map(v=>v.toFixed(2)).join();let o=own.get(key);if(o===undefined)own.set(key,o=(sin(n[0]*91+n[2]*57+n[1]*33)*.5)*.09);const up=n[1],y=k01(p[1]/h);let c=up>.55?mix(M,H,sm((up-.45)*2.4)):mix(L,M,k01(.35+up*.7+y*.5));if(G&&up>.5)c=mix(c,G,sm((up-.5)*3)*.85);if(k)c=mix(c,H,up>-.1?.42:.12);return dim(c,(1+o)*mx(.74,1.04,sm(y*1.5)))}};
// a six sided crystal with a slanting point
function shard(S,at,h,r,dir,turn,[lo,mid,hi],R){const L=rgb(lo),M=rgb(mid),H=rgb(hi),d=unit(dir),u=unit(cross(d,abs(d[0])>.8?[0,0,1]:[1,0,0])),v=cross(u,d),ring=(y,q,o=0)=>Array.from({length:6},(_,i)=>{const a=-(i/6*TAU)+turn;return add3(add3(add3(at,d,y+o*cos(a)),u,cos(a)*q*(i%2?1:.86)),v,sin(a)*q*(i%2?1:.86))}),A=ring(0,r*.82),B=ring(h*.7,r,r*.35),T=add3(add3(at,d,h),u,(R()-.5)*r*.5);
 for(let i=0;i<6;i++){const j=(i+1)%6,q=[.72,1,.86,1.12,.8,.94][i];side(S,[A[i],A[j],B[j],B[i]],(p,n,c)=>dim(c<2?L:mix(M,H,.25),q));side(S,[B[i],B[j],T],(p,n,c)=>dim(c<2?mix(M,H,.45):H,min(1.1,q+.12)))}
 S.top=max(S.top,T[1])}
// ---------- what there is ----------
const rnd=n=>{n=n%2147483646+1;const f=()=>(n=(n*16807)%2147483647)/2147483647;f();f();f();return f};
const LEAF={dusk:[[0x24504a,0x3d7c5b,0x7cc07c],[0x4a342e,0x6d5040]],moss:[[0x2a5442,0x4b8a57,0x93c874],[0x4a342e,0x6d5040]],teal:[[0x234c5a,0x3a7a72,0x78c2a2],[0x44322f,0x664c40]],blossom:[[0x8a3f74,0xd377a8,0xffc4de],[0x4a3036,0x6e4a4c]],birch:[[0x66743a,0x9aa650,0xdcd884],[0xb8b2c4,0xe6e2ee]],bog:[[0x2a4430,0x4b6e3a,0x9cba5c],[0x3a302a,0x574a3c]],ember:[[0x842c30,0xd0602f,0xffbe5c],[0x2f2434,0x4d3a50]]};
const PINE={cold:[0x1b464e,0x2f726a,0x7cc4a4],snow:[0x45697f,0x84a6ba,0xf4f9ff]},STONE={grey:[0x3f3a57,0x5c5678,0x8c86aa],dark:[0x363150,0x4f496c,0x78729a],moss:[0x33403a,0x4a5a52,0x6f8064],iron:[0x2f3853,0x465172,0x6f7da3],plum:[0x2a2446,0x413764,0x6a5e98]};
const KIND={
 oak(R,leaf,plain){const[L,W]=LEAF[leaf],s=shape(),birch=leaf==="birch",t=R()*6,b=[];trunk(s,1.95,birch?.17:.23,W,{lean:(R()-.5)*.08,birch,turn:t,roots:birch?3:4});const n=birch?4:5;
  for(let i=0;i<3;i++){const a=t+i*2.1+.5;limb(s,[[0,1.15+i*.12,0,.1],[cos(a)*.3,1.5+i*.1,sin(a)*.3,.075],[cos(a)*.6,1.95,sin(a)*.6,.05]],6,(k,j)=>dim(rgb(W[j%2]),.9))}
  for(let i=0;i<n;i++){const a=t+i/n*TAU,q=(birch?.4:.64)+R()*.12,w=(birch?.4:.47)+R()*.09;b.push([cos(a)*q,2.02+R()*.26+(birch?.12:0),sin(a)*q,w,w*.68,w*.94])}
  b.push([0,2.42,0,.62,.46,.62]);for(let i=0;i<3;i++){const a=t+.6+i*2.09,q=.36+R()*.08,w=.36+R()*.06;b.push([cos(a)*q,2.64+R()*.16,sin(a)*q,w,w*.74,w])}
  b.push([(R()-.5)*.2,birch?3.12:2.98,(R()-.5)*.2,.36,.3,.36]);if(birch)b.push([(R()-.5)*.12,3.46,(R()-.5)*.12,.22,.22,.22]);
  // small tufts that break up the outline
  for(let i=0;i<4;i++){const a=t+.5+i*1.571+R()*.5,q=(birch?.72:1.02)+R()*.1,w=.15+R()*.07;b.push([cos(a)*q,1.84+R()*.5,sin(a)*q,w,w*.8,w])}
  return[crown(s,plain?b.slice(0,-4):b,L,{R,plain})]},
 pine(R,look,plain){const s=shape(),t=R()*3,W=[0x40302f,0x634a40];trunk(s,1.5,.18,W,{turn:t});const n=5,T=[];for(let i=0;i<n;i++){const k=i/(n-1);T.push([.78+i*.66-(k*k*.12),mx(1.24,.42,pow(k,.88))*(1+(R()-.5)*.07),mx(1.12,.86,k)])}return[boughs(s,T,8,PINE[look],{snow:look==="snow",turn:t,plain})]},
 ember(R){const[L,W]=LEAF.ember,s=shape(),t=R()*6,b=[],g=shape();trunk(s,1.7,.22,W,{lean:(R()-.5)*.1,turn:t});for(let i=0;i<4;i++){const a=t+i*1.571+(R()-.5)*.4,q=.92+R()*.16,y=2.12+(i%2)*.36;limb(s,[[0,1.25+i*.08,0,.11],[cos(a)*.42,1.65+i*.08,sin(a)*.42,.08],[cos(a)*q*.85,y-.1,sin(a)*q*.85,.05]],6,(k,j)=>dim(rgb(W[j%2]),.95));b.push([cos(a)*q,y,sin(a)*q,.52,.28,.5]);
   for(let j=0;j<2;j++){const e=a+(j?.42:-.3),r=q+.22,Y=y-.34-R()*.16;side(g,[[0,0,0],[0,0,0],[0,0,0]],[1,1,1]);lamp(g,[cos(e)*r,Y,sin(e)*r],.062)}}
  b.push([0,2.6,0,.6,.34,.6],[(R()-.5)*.24,2.96,(R()-.5)*.24,.44,.26,.44]);for(let i=0;i<5;i++){const a=t+.7+i*1.257,q=.6+R()*.7,w=.17+R()*.09;b.push([cos(a)*q,2.36+R()*.36-q*.12,sin(a)*q,w,w*.7,w])}return[crown(s,b,L,{R}),g]},
 stump(R,leaf){const W=leaf==="snow"||leaf==="cold"?[0x40302f,0x634a40]:LEAF[leaf][1],s=shape(),t=R()*6,D=rgb(W[0]),P=rgb(W[1]),C=rgb(0xe0bc8a),I=rgb(0xb4875a),cols=12;skin(s,3,cols,(j,i)=>{const a=-(i/cols*TAU),y=[0,.12,.3,.36][j],foot=pow(1-min(1,y/.4),2),lobe=.5+.5*cos(a*4+t),r=[.24,.235,.23,.215][j]*(1+foot*(.2+1.1*lobe));return[[cos(a)*r,y-(j?0:.06),sin(a)*r],dim(mix(D,P,i%2?.75:.2),mx(.8,1.05,j/3))]});
  const ring=(r,y)=>Array.from({length:cols},(_,i)=>{const a=-(i/cols*TAU);return[cos(a)*r,y,sin(a)*r]});for(const[r,q,c]of[[.215,.17,C],[.17,.145,I],[.145,.085,C],[.085,.06,I]]){const A=ring(r,.36),B=ring(q,.36);for(let i=0;i<cols;i++){const j=(i+1)%cols;side(s,[A[i],A[j],B[j],B[i]],c)}}side(s,ring(.06,.36),C);return[s]},
 rock(R,look){const c=STONE[look],s=shape(),m=look==="moss"?0x7a9a5c:0;block(s,hew([.72,.62,.6],R,{cuts:8,tip:.5}),[0,.42,0],R()*3,stoneCol(...c,1.25,m),[(R()-.5)*.16,(R()-.5)*.16]);block(s,hew([.42,.4,.38],R,{cuts:5,bevel:.07}),[.1*(R()-.5),.98,-.05],R()*3,stoneCol(...c,1.3,m),[(R()-.5)*.3,(R()-.5)*.3]);const a=R()*6;block(s,hew([.33,.27,.3],R,{cuts:5,bevel:.06}),[cos(a)*.74,.16,sin(a)*.62],R()*3,stoneCol(c[0],c[1],c[2],.6,m));return[s]},
 pebble(R,look){const c=STONE[look],s=shape();block(s,hew([.72,.6,.6],R,{cuts:5,bevel:.1,tip:.4}),[0,.4,0],0,stoneCol(...c,1.1,look==="moss"?0x7a9a5c:0),[(R()-.5)*.3,(R()-.5)*.3]);return[s]},
 // a mushroom as tall as a tree: a bent stem, a skirt under the cap, and lights set in it
 toad(R,look){const[lo,mid,hi]=look==="teal"?[0x1f6a72,0x3fbcae,0x9dffe8]:[0x65308c,0xb062d8,0xf0b8ff],L=rgb(lo),M=rgb(mid),H=rgb(hi),s=shape(),g=shape(),D=rgb(0xa79fc4),P=rgb(0xe8e2f4),cols=14,bx=(R()-.5)*.16,t=R()*6;
  const ys=[-.06,.1,.3,.7,1.1,1.4],rs=[.34,.27,.2,.165,.17,.24];skin(s,5,cols,(j,i)=>{const a=-(i/cols*TAU),y=ys[j],b=bx*sin(min(1,y/1.4)*PI*.5);return[[cos(a)*rs[j]*(1+(j<2?.12*cos(a*4+t):0))+b,y,sin(a)*rs[j]],dim(mix(D,P,i%2?.9:.35),mx(.72,1,k01(y/.9)))]});
  skin(s,2,cols,(j,i)=>{const a=i/cols*TAU,r=[.17,.3,.27][j];return[[cos(a)*r*(j&&i%2?1.12:1)+bx*.8,[1.12,.98,1.0][j],sin(a)*r*(j&&i%2?1.12:1)],dim(P,[1,.9,.6][j])]});
  // the cap: over the top, round the rim, and in under it. A little square, like all that grows here
  const C=[[0,1.98],[.34,1.94],[.62,1.8],[.82,1.58],[.86,1.4],[.76,1.33],[.45,1.38],[.2,1.42]],sq=(a,p=.8)=>[Math.sign(cos(a))*pow(abs(cos(a)),p),Math.sign(sin(a))*pow(abs(sin(a)),p)];skin(s,7,cols*2,(j,i)=>{const[x,z]=sq(i/(cols*2)*TAU),[r,y]=C[j],w=1+(j>2&&j<6?.05*cos(i/2*PI):0);return[[x*r*w+bx,y,z*r*w],j>5?mix(D,L,.35):j===5?mix(L,D,.3):n=>dim(mix(mix(L,M,k01((5-j)/2.2)),H,sm((n[1]-.55)*2)*.42),i%2?1:.95)]});
  for(let i=0;i<8;i++){const o=t+i*2.4,k=.2+.5*((i*.618)%1),j=k<.34?0:k<.62?1:2,f=(k-C[j][0])/(C[j+1][0]-C[j][0]),y=mx(C[j][1],C[j+1][1],f),[x,z]=sq(o),m=unit([x*(C[j][1]-C[j+1][1]),C[j+1][0]-C[j][0],z*(C[j][1]-C[j+1][1])]),u=unit(cross(m,[0,0,1])),v=cross(m,u),r=.07+.05*((i*.37)%1),at=add3([x*k+bx,y,z*k],m,.012);side(g,Array.from({length:7},(_,q)=>{const e=-(q/7*TAU);return add3(add3(at,u,cos(e)*r),v,sin(e)*r)}).reverse(),H,.2)}
  s.top=1.98;return[s,g]},
 slab(R,look){const c=STONE[look],s=shape();block(s,hew([.78,.34,.62],R,{cuts:7,tip:.3}),[0,.2,0],R()*3,stoneCol(...c,1.1));block(s,hew([.6,.3,.5],R,{cuts:6}),[.06,.62,-.04],R()*3,stoneCol(...c,1.2),[(R()-.5)*.14,(R()-.5)*.14]);block(s,hew([.4,.24,.36],R,{cuts:6,tip:.6}),[-.05,.98,0],R()*3,stoneCol(...c,1.25),[(R()-.5)*.2,(R()-.5)*.2]);const a=R()*6;for(const[o,q]of[[0,.3],[2.4,.22]])block(s,hew([q,q*.8,q*.9],R,{cuts:5,bevel:.05}),[cos(a+o)*.82,q*.5,sin(a+o)*.7],R()*3,stoneCol(...c,.7));return[s]},
 iron(R){const s=shape(),c=STONE.iron,big=block(s,hew([.7,.66,.6],R,{cuts:8,tip:.4}),[0,.46,0],R()*3,stoneCol(...c,1.25),[(R()-.5)*.14,(R()-.5)*.14]),up=block(s,hew([.44,.36,.4],R,{cuts:6}),[.08,1.1,-.04],R()*3,stoneCol(...c,1.4),[.1,-.1]);const a=R()*6,low=block(s,hew([.36,.3,.32],R,{cuts:5,bevel:.06}),[cos(a)*.74,.2,sin(a)*.6],R()*3,stoneCol(...c,.7));
  // lumps of ore set into the bigger sides, each in a dark seam
  const seats=[...big.filter(f=>!f.k),...up.filter(f=>!f.k),...low.filter(f=>!f.k)].filter(f=>f.n[1]>-.25&&f.m[1]>.12).map(f=>{const w=Math.min(...f.v.map((p,i)=>{const q=f.v[(i+1)%f.v.length],e=unit(sub(q,p));return hypot(...sub(sub(f.m,p),e.map(v=>v*dot(sub(f.m,p),e))))}));return{...f,w}}).filter(f=>f.w>.1).sort((p,q)=>q.w-p.w).slice(0,11);
  const ORE=[[0x44588a,0x6f8ac0,0xa9c2f2],[0x7c3a1e,0xc06a34,0xffb070]],D=rgb(0x232840);seats.forEach((f,i)=>{const u=unit(cross(f.n,abs(f.n[1])>.9?[1,0,0]:[0,1,0])),v=cross(f.n,u),w=min(.2,f.w*.78),n=5+(i%2),pad=Array.from({length:n},(_,j)=>{const q=j/n*TAU+i,r=w*(1.02+.22*sin(j*2.3+i));return add3(add3(add3(f.m,f.n,.012),u,cos(q)*r),v,sin(q)*r)});side(s,pad,D);
   const spots=w>.14?[[-.42,.1,.62],[.42,-.22,.5],[.12,.55,.38]]:[[0,0,.66]];for(const[x,y,q]of spots){const o=ORE[(i+(x>0?1:0))%2],g=add3(add3(add3(f.m,u,x*w),v,y*w),f.n,q*w*.3),lo=rgb(o[0]),mi=rgb(o[1]),hi=rgb(o[2]);block(s,hew([q*w,q*w*.85,q*w],R,{cuts:4,bevel:.035}),g,R()*3,(m,p,k)=>dim(k?hi:m[1]>.45?mix(mi,hi,.65):mix(lo,mi,k01(.5+m[1]*.6+m[2]*.3)),1),[R(),R()])}});return[s]},
 crystal(R){const s=shape(),g=shape(),c=STONE.plum,t=R()*3;block(s,hew([.74,.3,.62],R,{cuts:8,tip:.3}),[0,.2,0],t,stoneCol(...c,.75));block(s,hew([.5,.26,.44],R,{cuts:6}),[-.04,.5,-.02],t+.7,stoneCol(...c,.85),[.08,-.08]);const C=[0x6a2cc0,0xb06af4,0xf6dcff],a=t;
  shard(g,[0,.45,0],1.35,.2,[.05,1,.03],t,C,R);[[1.1,.98,.155,.42],[2.6,1.08,.15,.5],[3.9,.76,.13,.66],[5.2,.9,.14,.52]].forEach(([o,h,r,l],i)=>shard(g,[cos(a+o)*.16,.42,sin(a+o)*.16],h,r,[cos(a+o)*l,1,sin(a+o)*l],o,i%2?[0x5a34c8,0x9a7af8,0xe6e0ff]:C,R));
  for(let i=0;i<5;i++){const o=a+i*1.26+R()*.5,r=.5+R()*.14;shard(g,[cos(o)*r,.18+R()*.1,sin(o)*r],.24+R()*.16,.055+R()*.02,[cos(o)*.8,1,sin(o)*.8],o,C,R)}s.top=max(s.top,g.top);return[s,g]},
 rubble(R,look){const s=shape(),c=STONE[look];for(let i=0;i<7;i++){const a=i*.9+R(),r=.14+R()*.46,q=.1+R()*.12;block(s,hew([q*1.1,q*.75,q],R,{cuts:4,bevel:.03}),[cos(a)*r,q*.45,sin(a)*r],R()*3,stoneCol(...c,.35))}return[s]},
 bush(R,look){const s=shape(),B=BUSH[look];if(B.rock)block(s,hew(B.rock,R,{cuts:7,bevel:.04}),[.06,B.rock[1]*.8,-.08],.5,stoneCol(...STONE.grey,.6));for(const[x,z,h,X,Z]of B.stems||[])limb(s,[[x*.3,0,z*.3,.035],[x*.8,h*.6,z*.8,.026],[X,h,Z,.016]],5,k=>dim(rgb(B.wood),.8+.3*k));const y1=max(...B.at.map(b=>b[1]+b[4]));for(const b of B.at)lobe(s,b,B.leaf,y1,R,B.tuft||{});return[s]},
 berries(R,look){const s=shape(),B=BUSH[look],[lo,mid,hi]=B.berry;B.fruit.forEach(([x,y,z,r])=>{ball(s,[x,y,z],r*(.94+R()*.12),lo,mid,hi)});return[s]}};
// a round berry: dark below, a bright spot where the light falls
function ball(S,at,r,lo,mid,hi){const L=rgb(lo),M=rgb(mid),H=rgb(hi);skin(S,4,7,(j,i)=>{const v=j/4*PI,a=i/7*TAU,q=[sin(v)*cos(a),cos(v),sin(v)*sin(a)];const t=k01(.52+q[1]*.45+q[2]*.18),c=t<.5?mix(L,M,t/.5):mix(M,H,sm((t-.5)/.5));return[add3(at,q,r),c,.35]})}
// how far it is from the middle of a lobe to its skin: a ball that is a little square
const swell=d=>1/pow(pow(abs(d[0]),2.5)+pow(abs(d[1]),2.5)+pow(abs(d[2]),2.5),.4);
// one round part of a bush, with leaves standing out of it all over
function lobe(S,[x,y,z,a,b,c],[lo,mid,hi],top,R,{n=34,l=.2,w=.36,up=.3}={}){const L=rgb(lo),M=rgb(mid),H=rgb(hi),o=R()*6,own=(R()-.5)*.1,lit=(q,u)=>{const t=k01(.12+.5*q/top+.34*u+own);return dim(t<.5?mix(L,M,sm(t*2)):mix(M,H,sm(t*2-1)),mx(.78,1.03,k01(q/top*1.4)))};
 const dir=(v,h)=>[sin(v)*cos(h),cos(v),sin(v)*sin(h)],on=(d,k=1)=>{const m=swell(d)*k;return[x+d[0]*a*m,max(.0,y+d[1]*b*m),z+d[2]*c*m]};
 skin(S,6,10,(j,i)=>{const d=dir(j/6*PI,i/10*TAU),p=on(d,1+.05*sin(i*1.9+o)*sin(j*1.7+o));return[p,q=>lit(p[1],q[1]),.35*k01(p[1]/top)]});
 // every leaf lies on the bush like a tile and lifts at the tip. It takes the light the way the bush does there, so no leaf turns black
 const tri=(A,B,C,n1,c)=>{for(const l of[[A,B,C],[A,C,B]]){const f=S.s.length;for(const q of l)point(S,q,n1,c,.4);S.ix.push(f,f+1,f+2)}};
 for(let i=0;i<n;i++){const u=1-(i+.5)/n*1.5,h=i*2.4+o,q=sqrt(max(0,1-u*u)),d=[q*cos(h),u,q*sin(h)],p=on(d,1);if(p[1]<.04)continue;const N1=unit([d[0]/a,d[1]/b,d[2]/c]),down=[d[0]*.5+(R()-.5)*.5,-.55+(u>.8?.4:0),d[2]*.5+(R()-.5)*.5],flat=unit(sub(down,N1.map(v=>v*dot(down,N1)))),out=unit(add3(flat,N1,up)),wide=unit(cross(N1,out)),k=l*(.8+R()*.4),from=add3(p,out,-k*.4),m=add3(add3(from,out,k*.5),N1,k*.16),A=add3(m,wide,k*w),B=add3(m,wide,-k*w),tip=add3(from,out,k*1.12),c0=lit(p[1]+(R()-.35)*.14*top,N1[1]*.8+.25),c1=dim(c0,.86);tri(from,A,tip,unit(add3(N1,wide,.3)),c0);tri(from,tip,B,unit(add3(N1,wide,-.3)),c1)}}
// every kind of bush keeps its shape, so that its berries can be laid on it. at: blocks of leaves; fruit: x, y, z, size
const BUSH=(()=>{const ring=(n,r,y,w,h,o=0)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU+o,q=i%2?1:.86;return[cos(a)*r,y*(i%2?1:1.12),sin(a)*r,w*q,h*q,w]}),
 on=(blocks,n,r,{low=-.1,push=1.1,from=0}={})=>{const l=[];blocks.slice(from).forEach(([x,y,z,a,b,c],k)=>{for(let i=0;i<n;i++){const t=(i+.5)/n*TAU+k*1.9,u=low+(1-low)*((i*.618+k*.37)%1)*.86,q=sqrt(max(0,1-u*u)),d=[cos(t)*q,u,sin(t)*q],m=swell(d);const p=[x+d[0]*a*m*push,y+d[1]*b*m*push,z+d[2]*c*m*push];if(p[1]>.07&&!blocks.some((o,j)=>j!==k+from&&abs(p[0]-o[0])<o[3]*.8&&abs(p[1]-o[1])<o[4]*.8&&abs(p[2]-o[2])<o[5]*.8)&&!l.some(e=>hypot(e[0]-p[0],e[1]-p[1],e[2]-p[2])<r*2.1))l.push([...p,r])}});return l};
 const red=[[0,.46,0,.34,.3,.34],...ring(5,.3,.29,.28,.24)],sun=[[0,.62,0,.24,.2,.24],[.34,.66,.06,.2,.16,.2],[-.3,.74,.1,.2,.16,.2],[.05,.78,-.3,.2,.16,.2],[.02,.52,.34,.2,.15,.18]],moss=[[0,.17,0,.4,.17,.36],...ring(6,.44,.12,.25,.13,.4)],dusk=[[0,.36,0,.36,.3,.36],[-.12,.78,.02,.25,.22,.25],[.24,.62,-.12,.22,.2,.22],...ring(4,.32,.24,.25,.2,.7)],stone=[...ring(4,.42,.17,.19,.15,.2),[-.2,.42,.1,.2,.13,.18],[.24,.5,-.12,.17,.12,.16]],cloud=[[0,.2,0,.36,.18,.34],...ring(5,.36,.18,.22,.14,.9)];
 const tips=[[.02,.66,.06],[.3,.52,.2],[-.3,.56,.14],[-.1,.5,-.34],[.24,.6,-.22]];
 return{red:{at:red,leaf:[0x2a5f40,0x458f55,0x86cc72],berry:[0xb01a3e,0xff4364,0xffc0c4],fruit:on(red,7,.07)},
 sun:{at:sun,leaf:[0x56682a,0x8ba23c,0xd8dc78],wood:0x6e5434,stems:[[.1,.02,.6,.02,0],[.4,.05,.62,.34,.06],[-.38,.1,.7,-.3,.1],[.06,-.36,.74,.05,-.3],[.02,.42,.5,.02,.34]],berry:[0xd07a12,0xffc02e,0xfff2b8],
  tuft:{n:26,l:.18,w:.32},fruit:sun.slice(1).flatMap(([x,y,z,a,b])=>{const q=hypot(x,z),X=x+x/q*a*.55,Z=z+z/q*a*.55;return[[0,0,0,.066],[.085,-.01,.03,.066],[-.08,-.02,.02,.066],[.01,-.02,-.08,.066],[.035,-.1,0,.06],[-.045,-.1,.03,.06],[0,-.18,.01,.052]].map(([d,e,f,r])=>[X+d,y-b*.8+e,Z+f,r])})},
 moss:{at:moss,leaf:[0x1f5648,0x2f8060,0x62bd86],berry:[0x5a9a1c,0xb2ee44,0xf4ffc8],fruit:on(moss,6,.07,{low:.1})},
 dusk:{at:dusk,leaf:[0x33285a,0x54468a,0x8f7cc0],wood:0x3e3050,stems:[[-.2,.02,.7,-.12,.02],[.3,-.1,.6,.24,-.12]],berry:[0x5a1fae,0xa95cff,0xecd4ff],fruit:on(dusk,5,.085)},
 stone:{rock:[.36,.34,.3],at:stone,leaf:[0x3c5752,0x5f827a,0xa2beae],berry:[0x2f5cb4,0x5f98f4,0xcfe4ff],fruit:on(stone,6,.07,{low:0}),tuft:{n:22,l:.15}},
 cloud:{at:cloud,leaf:[0x3f7a62,0x6fae84,0xb8dfae],wood:0x7c8a5c,stems:tips.map(([x,h,z])=>[x*.6,z*.6,h,x,z]),berry:[0xe0713c,0xffb084,0xfff4e4],fruit:tips.flatMap(([x,y,z])=>[[x,y+.04,z,.062],...[0,1,2,3,4].map(i=>{const a=i*TAU/5;return[x+cos(a)*.062,y+(i%2?.0:.012),z+sin(a)*.062,.05]})])}}})();
// a small hanging light: eight sides
function lamp(g,at,r){const P=[[r,0,0],[0,0,r],[-r,0,0],[0,0,-r]];for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],c=i%2?[1,.88,.5]:[1,.8,.36];side(g,[add3(at,b),add3(at,a),add3(at,[0,r*1.25,0])],c,.6);side(g,[add3(at,a),add3(at,b),add3(at,[0,-r*1.25,0])],dim(c,.9),.6)}}
const made=new Map(),SORTS=4;function get(kind,look,sort,plain){const key=kind+"|"+look+"|"+sort+(plain?"|p":"");let m=made.get(key);if(!m){let h=7;for(const c of kind+look+sort)h=h*31+c.charCodeAt(0)>>>0;m=KIND[kind](rnd(h),look,plain).map(s=>s.s.length?{p:new Float32Array(s.p),n:new Float32Array(s.n),c:Uint8Array.from(s.c,v=>Math.round(v*255)),s:new Float32Array(s.s),ix:s.ix,top:s.top}:null);made.set(key,m)}return m}
// ---------- putting them out ----------
// stands one in whatever is being built. half: how far it reaches to each side, for telling how tall a thing in the way is
function set(kind,look,x,z,k,turn,sort,{y=0,wide=1,tall=1,half=0,lean=0,shade=1,plain=false}={}){(heap.grown||(heap.grown=[])).push({m:get(kind,look,sort%SORTS,plain),x,y:rise+y,z,k,turn,wide,tall,half,lean,shade})}
// a tapering limb between two points, for bare trees
let rod=null;function stick(a,b,r0,r1,c,c1=c){if(!rod){rod=shape();skin(rod,1,6,(j,i)=>{const t=-(i/6*TAU);return[[cos(t),j,sin(t)],[1,1,1]]})}(heap.grown||(heap.grown=[])).push({rod:[a,b,r0,r1,c,c1],y:rise})}
let mats=null;const gust={value:0};
function coats(){if(mats)return mats;const sway=m=>{const was=m.onBeforeCompile;m.onBeforeCompile=s=>{was(s);s.uniforms.wind=LOOK.time;s.uniforms.gust=gust;s.vertexShader="attribute float sway;uniform float wind,gust;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n{vec3 w=(modelMatrix*vec4(position,1.)).xyz;float a=wind*1.15+w.x*.45+w.z*.32;transformed.xz+=sway*gust*vec2(sin(a)+.4*sin(a*2.3+w.y),cos(a*.83)*.6)*.032;}")};return m};
 return mats=[sway(seeThrough(new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true}))),sway(seeThrough(new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true})))]}
// everything in the list becomes one mesh, and one more for what shines
function pour(list,g,size){if(!list||!list.length)return;if(!size)return bind(list,g);const by=new Map();for(const o of list){const x=o.rod?o.rod[0][0]:o.x,z=o.rod?o.rod[0][2]:o.z,k=Math.floor(x/size)+","+Math.floor(z/size);by.has(k)?by.get(k).push(o):by.set(k,[o])}for(const l of by.values())bind(l,g)}
function bind(list,g){const tops=[];[0,1].forEach(part=>{let nv=0,ni=0;for(const o of list){const m=o.rod?part?null:rod:o.m[part];if(m){nv+=m.s.length;ni+=m.ix.length}}if(!nv)return;
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Uint8Array(nv*3),W=new Float32Array(nv),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let v=0,f=0;
  for(const o of list){const m=o.rod?part?null:rod:o.m[part];if(!m)continue;const n=m.s.length;
   if(o.rod){const[a,b,r0,r1,c0,c1]=o.rod,d=sub(b,a),e=unit(d),u=unit(cross(e,abs(e[0])>.8?[0,0,1]:[1,0,0])),w=cross(u,e),A=rgb(c0),B=rgb(c1);for(let i=0;i<n;i++){const X=m.p[i*3],Y=m.p[i*3+1],Z=m.p[i*3+2],r=Y?r1:r0,q=[X,Z],j=(v+i)*3,h=Y?B:A,l=(i%7)%2?1:.82;for(let t=0;t<3;t++){P[j+t]=a[t]+d[t]*Y+u[t]*q[0]*r+w[t]*q[1]*r;N[j+t]=u[t]*q[0]+w[t]*q[1];C[j+t]=h[t]*l*255}P[j+1]+=o.y}}
   else{const s=sin(o.turn),c=cos(o.turn),K=o.k*o.wide,H=o.k*o.tall;for(let i=0;i<n;i++){const j=(v+i)*3,x=m.p[i*3],y=m.p[i*3+1],z=m.p[i*3+2],a=m.n[i*3],b=m.n[i*3+1],e=m.n[i*3+2];P[j]=o.x+(x*c+z*s)*K+o.lean*y*H;P[j+1]=o.y+y*H;P[j+2]=o.z+(z*c-x*s)*K;N[j]=a*c+e*s;N[j+1]=b;N[j+2]=e*c-a*s;C[j]=min(255,m.c[i*3]*o.shade);C[j+1]=min(255,m.c[i*3+1]*o.shade);C[j+2]=min(255,m.c[i*3+2]*o.shade);W[v+i]=m.s[i]*o.k}if(!part&&o.half)tops.push([o.x,o.z,o.half,o.half,o.y+m.top*H])}
   for(let i=0;i<m.ix.length;i++)I[f+i]=m.ix[i]+v;v+=n;f+=m.ix.length}
  const q=new THREE.BufferGeometry();q.setAttribute("position",new THREE.BufferAttribute(P,3));q.setAttribute("normal",new THREE.BufferAttribute(N,3));q.setAttribute("color",new THREE.BufferAttribute(C,3,true));q.setAttribute("sway",new THREE.BufferAttribute(W,1));q.setIndex(new THREE.BufferAttribute(I,1));q.computeBoundingSphere();const o=new THREE.Mesh(q,coats()[part]);if(!part)o.castShadow=o.receiveShadow=true;o.userData.grown=true;o.userData.tops=part?[]:tops;g.add(o)})}
const drop=o=>{if(o.userData.grown)o.geometry.dispose()};
// the shapes are made ahead of time, one every few frames, so that nothing has to be made while you walk
let queue_=null,beat=0;function ahead(){if(!lobby||++beat%6)return;if(!queue_){queue_=[];const many=(k,looks)=>{for(const l of looks)for(let i=0;i<SORTS;i++)queue_.push([k,l,i])};many("oak",["dusk","moss","teal","birch","blossom","bog"]);many("pine",["cold","snow"]);many("ember",["ember"]);many("rock",["grey","dark","moss"]);many("pebble",["grey","dark","moss"]);many("slab",["grey","dark"]);many("iron",["iron"]);many("crystal",["crystal"]);many("toad",["teal","plum"]);many("bush",Object.keys(BUSH));many("berries",Object.keys(BUSH))}const q=queue_.shift();if(q)get(...q)}
function tick(){ahead();gust.value=calm?0:lobby&&!(lobby.indoors)?1+.9*(window.WEATHER&&WEATHER.wind?WEATHER.wind():0):0}
return{set,stick,pour,drop,tick,LEAF,_:{get,made}}})();
