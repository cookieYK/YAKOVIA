// The bronze and iron helms. Each one is a single surface, like metal beaten over a form: the dome, brow, nose guard, cheeks and collar all run into
// each other, and the eye slit and breathing holes are really cut into it. The crest is one piece too.
"use strict";
window.HELM=(()=>{const{sin,cos,abs,PI,sign,pow,min,max,exp,acos}=Math,clamp=k=>k<0?0:k>1?1:k,soft_=k=>{k=clamp(k);return k*k*(3-2*k)};
// from the collar up: height, width, depth, how far forward
const FORM={iron:[[-.012,.53,.5,.012],[.02,.51,.48,.012],[.045,.505,.478,.012],[.09,.54,.52,.016],[.17,.58,.562,.014],[.27,.604,.584,.008],[.36,.608,.586,.0],[.44,.586,.565,-.006],[.505,.522,.505,-.01],[.555,.41,.4,-.014],[.588,.25,.25,-.016],[.6,.02,.02,-.016]],
 bronze:[[-.03,.57,.545,.022],[.0,.54,.515,.018],[.05,.525,.5,.014],[.12,.545,.53,.014],[.2,.578,.562,.012],[.28,.6,.582,.006],[.36,.606,.585,.0],[.44,.588,.568,-.008],[.51,.52,.505,-.014],[.56,.405,.4,-.018],[.592,.24,.24,-.02],[.603,.02,.02,-.02]]};
const at=(F,y)=>{let i=0;while(i<F.length-2&&F[i+1][0]<y)i++;const a=F[max(0,i-1)],b=F[i],c=F[i+1],d=F[min(F.length-1,i+2)],t=clamp((y-b[0])/(c[0]-b[0]));return[1,2,3].map(k=>{const p=a[k],q=b[k],r=c[k],s=d[k],m=(r-p)*.5*(i?1:0),n=(s-q)*.5*(i<F.length-2?1:0);return(2*t*t*t-3*t*t+1)*q+(t*t*t-2*t*t+t)*m+(-2*t*t*t+3*t*t)*r+(t*t*t-t*t)*n})};
// where metal has been cut away. Edges fall on their own rows and columns, so they come out straight
const EY=[.302,.376],EX=[.034,.2],B=.004,HOLES={iron:[.092,.126,.16],bronze:[]},HY=[.125,.2],HW=.0075;
const inEye=(x,y)=>y>EY[0]&&y<EY[1]&&abs(x)>EX[0]&&abs(x)<EX[1],inHole=(k,x,y)=>k==="iron"?y>HY[0]&&y<HY[1]&&HOLES.iron.some(h=>abs(abs(x)-h)<HW):abs(x)<.026&&y<.205;
const built={};
function build(k){if(built[k])return built[k];const F=FORM[k],W=.6,ys=new Set(),xs=new Set([0,.011,.23,.255,.275,.29]);
 for(const e of EY)ys.add(e-B).add(e+B);for(const e of EX)xs.add(e-B).add(e+B);xs.add(.07).add(.18);
 if(k==="iron"){for(const e of HY)ys.add(e-B).add(e+B);for(const h of HOLES.iron)xs.add(h-HW-B/2).add(h-HW+B/2).add(h+HW-B/2).add(h+HW+B/2)}else{xs.add(.022).add(.13).add(.1);ys.add(.201).add(.209)}
 for(const y of F.map(f=>f[0]))ys.add(y);for(let y=F[0][0]+.02;y<.59;y+=.026)if(![...ys].some(q=>abs(q-y)<.012))ys.add(y);
 const Y=[...ys].sort((a,b)=>a-b),X=[...xs].sort((a,b)=>a-b),pw=.62,ang=[];for(const x of X)ang.push([acos(pow(min(1,2*x/W),1/pw)),x]);
 // once round: the front from right to left, then the back
 const cols=[...ang.slice().reverse().map(([a,x])=>[a,x]),...ang.slice(1).map(([a,x])=>[PI-a,-x])];for(const s of[.12,.34,.6,.86,1.12,1.36,PI/2])cols.push([PI+s,null]);for(const s of[1.36,1.12,.86,.6,.34,.12])cols.push([2*PI-s,null]);
 const N=cols.length,P=[],V=(j,i)=>j*N+i%N,sp=v=>sign(v)*pow(abs(v),pw);
 const place=(grow,plain)=>{const v=[];Y.forEach((y,j)=>{const[w,d,z]=at(F,y);cols.forEach(([a,x])=>{const c=sp(cos(a)),s=sp(sin(a)),front=x!==null,X_=x??9,cx=c*w/2;let out=0;
   // a ridge from the collar up over the brow and back along the crown, and a brow that shades the eyes
   const up=soft_((y-.05)/.1);if(front)out+=.02*exp(-pow(X_/.03,2))*up*(k==="bronze"&&y<.2?0:1);out+=.02*exp(-pow((y-(k==="iron"?.402:.405))/.018,2))*(front?1:.0)*soft_((.29-abs(X_))/.06);
   if(k==="bronze")out+=.012*exp(-pow((abs(X_)-.045)/.016,2))*(front&&y<.2?1:0);
   if(front&&!grow&&!plain){if(inEye(X_,y))out=-.05;else if(inHole(k,X_,y))out=-.035}
   const l=Math.hypot(c/w,s/d)||1,nx=c/w/l,nz=s/d/l;v.push(cx+nx*(front?out*.25:out)+nx*grow,y+(j===0?-grow:j===Y.length-1?grow:0),s*d/2+z+(front?out:out*nz)+nz*grow)})});return v};
 const metal=[],dark=[],trim=[],all=[];for(let j=0;j<Y.length-1;j++)for(let i=0;i<N;i++){const a=V(j,i),b=V(j,i+1),c=V(j+1,i),d=V(j+1,i+1),t=[a,c,b,b,c,d],x0=cols[i][1],x1=cols[(i+1)%N][1],ym=(Y[j]+Y[j+1])/2;all.push(...t);
  if(x0!==null&&x1!==null){const xm=(x0+x1)/2,f=(x,y)=>inEye(x,y)||inHole(k,x,y),n=[f(x0,Y[j]),f(x1,Y[j]),f(x0,Y[j+1]),f(x1,Y[j+1])].filter(Boolean).length;if(n){dark.push(...t);continue}}
  (ym<(k==="iron"?.02:.0)?trim:metal).push(...t)}
 const pos=new THREE.Float32BufferAttribute(place(0),3),whole=new THREE.BufferGeometry();whole.setAttribute("position",new THREE.Float32BufferAttribute(place(0,true),3));whole.setIndex(all);whole.computeVertexNormals();const nor=whole.attributes.normal;
 const cut=ix=>{const g=new THREE.BufferGeometry();g.setAttribute("position",pos);g.setAttribute("normal",nor);g.setIndex(ix);return g},line=new THREE.BufferGeometry();line.setAttribute("position",new THREE.Float32BufferAttribute(place(.0085),3));line.setIndex(all);line.computeVertexNormals();
 const o=built[k]={metal:cut(metal),dark:cut(dark),trim:cut(trim),line};for(const q in o)geos.set("helm"+k+q,o[q]);return o}
// the crest: a brush of horsehair in a low metal comb, one curve from the brow to the nape
const arc=(r0,r1,a0,a1,n)=>{const p=[],e=(a,r)=>[-.018+cos(a)*r*.98,.325+sin(a)*r];for(let i=0;i<=n;i++)p.push(e(a0+(a1-a0)*i/n,r0));for(let i=n;i>=0;i--){const t=i/n,q=pow(sin(PI*min(1,.06+t*.94)),.55);p.push(e(a0+(a1-a0)*t,r0+(r1-r0)*max(.12,q)))}return p};
const CREST={iron:{hair:arc(.25,.405,1.2,3.2,26),comb:arc(.2,.325,.85,3.45,26)},bronze:{hair:arc(.25,.43,.95,3.5,30),comb:arc(.2,.325,.7,3.7,30)}};
function make(k,head,{A,K,L,plume}){const g=build(k),put=(geo,c,mat)=>{const m=part(head,.1,.1,.1,0,0,0,c,false);m.geometry=geo;if(mat)m.material=mat;return m};
 const m=put(g.metal,A);m.add(new THREE.Mesh(g.line,ink));put(g.trim,K);put(g.dark,0x15111c);
 const c=CREST[k],hue=new THREE.Color(plume);carve(head,c.comb,.15,0,0,0,K,{plane:"zy",bevel:.02});
 carve(head,c.hair,.115,0,0,0,hue.getHex(),{plane:"zy",bevel:.03});}
return{make,build,EYE:{z:.262,y:.339}}})();
