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
function mesh(to,[a,b],c,o={}){const m=new THREE.Mesh(a,mat("h"+c+(o.r||""),()=>LOOK.rim(new THREE.MeshStandardMaterial({color:c,vertexColors:true,roughness:o.r||.56}))));m.castShadow=m.receiveShadow=true;if(o.line!==false)m.add(new THREE.Mesh(b,ink));if(o.mop){m.userData.mop=1;for(const c of m.children)c.userData.mop=1}if(o.at)m.position.set(...o.at);to.add(m);return m}
// ---------- the shell that follows the head ----------
// hem: how low it hangs. vol: how far it stands off the head. locks: how many it parts into, cut: how deep between them, tip: how pointed they end, twist: how much they sweep round
const HX=.25,HZ=.2;
function shell(o){const locks=o.locks||0,capN=o.capRows||8,cols=locks?locks*8:o.cols||64,sideN=o.rows||10,v=[],c=[],ix=[],y0=o.y0||.36,top=o.top??.075,rows=capN+sideN+3;
 for(let j=0;j<rows;j++)for(let i=0;i<=cols;i++){const a=i/cols*TAU-PI,cap=j<=capN,w=cap?0:min(1,(j-capN)/sideN),u=cap?j/capN:1,vv=cap?u*.45:.45+.55*w;
  const sw=(o.twist||0)*vv+(o.lean||0),ph=locks*(a+sw)/2,rg=locks?pow(abs(sin(ph)),.6):1,near=abs(sin(ph)),hem=o.hem(a)+(o.tip||0)*(1-near),
   open=ss(.06,.4,vv);let lump=1,t=o.vol(a,vv)-(o.cut||0)*(1-rg)*open+(o.curls?.062*(lump=o.curls(a,vv)):0);if(w>0&&o.flick)t+=o.flick*pow(w,3)*near;
  let r,y;if(cap){const f=u*PI/2;r=pow(sin(f),.62);y=y0+(.43+top-y0)*pow(cos(f),o.flat||.55)}else{r=1;y=mix(y0,min(hem,y0+.05),pow(w,1.05))}
  // the last two rows turn under and go back up inside, so it has a thickness
  if(j===rows-2){t*=.35;y+=.006}if(j===rows-1){t=-.012;y=max(y+.07,.03)}
  const pw=o.round||.46,sx=sin(a),cz=cos(a),k=y<0?1-min(.25,-y*.35):1;v.push(sign(sx)*pow(abs(sx),pw)*(HX+t)*r*k,y+(o.lift?o.lift(a,vv,r):0),sign(cz)*pow(abs(cz),pw)*(HZ+t)*r);
  const shine=o.plain?0:.3*ss(.3,.4,vv+.03*near)*(1-ss(.44,.52,vv+.03*near)),dark=(1-rg)*open*(o.plain?.12:.42)+(o.plain?0:.1*ss(.8,1,vv)),q=max(.35,(j>=rows-2?.62:1)+shine-dark-(o.curls?.5*(1-lump)-.22*lump*lump:0));c.push(q,q,q)}
 const W=cols+1;for(let j=0;j<rows-1;j++)for(let i=0;i<cols;i++){const a=j*W+i,b=a+1,d=a+W,e=d+1;ix.push(a,d,b,b,d,e)}return weld(build(v,c,ix),cols,rows)}
// ---------- a tress: a rope of hair along a path. path: [x, y, z, width, depth] ----------
function tress(path,o={}){const locks=o.locks||5,cols=locks*6,n=(o.rows||14),v=[],c=[],ix=[],P=path.map(p=>new THREE.Vector3(p[0],p[1],p[2])),line=new THREE.CatmullRomCurve3(P,false,"catmullrom",.5),val=(k,i)=>{const s=k*(path.length-1),j=min(path.length-2,s|0);return mix(path[j][i],path[j+1][i],ss(0,1,s-j))},side=new THREE.Vector3(...(o.side||[1,0,0])),T=new THREE.Vector3(),N=new THREE.Vector3(),S=new THREE.Vector3(),C=new THREE.Vector3();
 for(let j=0;j<=n;j++){const k=j/n;line.getPoint(k,C);line.getTangent(k,T);N.crossVectors(side,T).normalize();S.crossVectors(T,N).normalize();const e=o.blunt?1:pow(sin(PI*(.04+.96*k)),.4)*(k>.5?pow(1-ss(o.keep||.55,1.02,k),.75):1),w=val(k,3)/2*e,d=val(k,4)/2*e;
  for(let i=0;i<=cols;i++){const a=i/cols*TAU,rg=pow(abs(sin(locks*(a+(o.twist||0)*k)/2)),.6),t=1-(o.cut??.2)*(1-rg)*ss(0,.15,k),x=sin(a)*w*t,z=cos(a)*d*t;v.push(C.x+S.x*x+N.x*z,C.y+S.y*x+N.y*z,C.z+S.z*x+N.z*z);const q=1-(1-rg)*.42+.24*ss(.12,.22,k)*(1-ss(.3,.42,k))-.12*ss(.7,1,k);c.push(q,q,q)}}
 const W=cols+1;for(let j=0;j<n;j++)for(let i=0;i<cols;i++){const a=j*W+i,b=a+1,d=a+W,e=d+1;ix.push(a,b,d,b,e,d)}return weld(build(v,c,ix),cols,n+1)}
// ---------- a crest over the middle of the head ----------
function crest(){const n=46,m=8,v=[],c=[],ix=[],arc=k=>{const f=mix(-.35,2.55,k);return[sin(f+0)*0,.24+cos(f)*.2,-.02+(-sin(f))*.215]};for(let j=0;j<=n;j++){const k=j/n,f=mix(-.62,2.5,k),by=.24+pow(abs(cos(f)),.6)*sign(cos(f))*.18,bz=-pow(abs(sin(f)),.6)*sign(sin(f))*.195,saw=(k*7)%1,h=(.13+.15*sin(PI*min(1,k*1.15+.08)))*(.62+.38*(1-abs(saw*2-1)))*ss(0,.06,k)*(1-.45*ss(.7,1,k))*(1-ss(.96,1,k)*.9),dir=f+.35+(.18*saw);
  for(let i=0;i<=m;i++){const a=i/m*PI,wd=.085*(1-.35*ss(.75,1,k)),up=pow(sin(a),.75);v.push(-cos(a)*wd*(1-up*.72),by+cos(dir)*h*up-.02,bz-sin(dir)*h*up);const q=.7+.42*up-.16*(1-abs(saw*2-1))*(1-up);c.push(q,q,q)}}
 const W=m+1;for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=j*W+i,b=a+1,d=a+W,e=d+1;ix.push(a,b,d,b,e,d)}return build(v,c,ix)}
const flat=x=>()=>x;
const FRINGE=[[0,.3],[.42,.315],[.72,.235],[1.02,.17],[1.3,.262],[1.75,.262],[2.1,.12],[PI,.06]];
const G={
 short:()=>shell({locks:15,twist:.5,lean:.12,cut:.026,tip:.06,flick:.016,top:.07,hem:curve(FRINGE),vol:(a,v)=>.03+.022*ss(.2,.5,v)}),
 low:()=>shell({y0:.4,flat:.4,round:.36,locks:15,twist:.4,cut:.018,tip:.05,flick:.012,top:.012,hem:curve(FRINGE),vol:(a,v)=>.018+.014*ss(.3,.6,v)}),
 long:()=>shell({locks:16,twist:.12,cut:.024,tip:.05,flick:.012,top:.075,rows:14,hem:curve([[0,.375],[.25,.33],[.62,.25],[.86,.02],[1.2,-.09],[1.8,-.1],[2.3,-.12],[PI,-.13]]),vol:(a,v)=>.034+.026*ss(.2,.5,v)}),
 curtain:()=>tress([[0,.08,-.02,.5,.08],[0,-.04,-.03,.56,.11],[0,-.17,-.04,.55,.1],[0,-.31,-.03,.5,.07]],{locks:14,cut:.16,rows:14,keep:.86}),
 tight:()=>shell({y0:.4,flat:.36,round:.36,locks:20,cut:.013,tip:.012,top:.05,twist:0,hem:curve([[0,.395],[.5,.385],[.82,.31],[1.15,.27],[1.8,.265],[2.2,.14],[PI,.09]]),vol:(a,v)=>.022+.01*ss(.1,.5,v)}),
 strand:()=>tress([[0,0,0,.055,.05],[0,-.08,.016,.06,.05],[0,-.17,.006,.05,.04],[0,-.25,-.01,.03,.03]],{locks:3,cut:.18,rows:9}),
 bun:()=>{const g=tress([[0,-.105,0,.05,.05],[0,-.075,0,.19,.19],[0,0,0,.26,.26],[0,.075,0,.19,.19],[0,.105,0,.03,.03]],{locks:7,twist:2.4,cut:.2,blunt:true,rows:14});return g},
 tail:()=>tress([[0,0,0,.09,.09],[0,.035,-.09,.17,.14],[0,-.07,-.18,.21,.16],[0,-.24,-.19,.18,.14],[0,-.42,-.14,.09,.08]],{locks:7,twist:.5,cut:.24,rows:18}),
 curly:()=>shell({locks:0,cols:99,top:.12,rows:26,capRows:16,hem:a=>curve([[0,.36],[.55,.31],[.95,.15],[1.6,.09],[2.2,.03],[PI,.0]])(a)+.022*sin(a*11),vol:(a,v)=>.05+.03*ss(.1,.5,v),curls:(a,v)=>{const r=v*6,j=Math.floor(r),f=r-j,n=j<1?5:11;return pow(abs(sin(n*a/2+(j%2)*PI/2)),.55)*pow(sin(f*PI),.5)*ss(.02,.16,v)},round:.62,plain:true}),
 shaved:()=>shell({y0:.41,flat:.3,round:.26,locks:0,top:.02,hem:curve([[0,.36],[.6,.35],[.85,.24],[1.25,.265],[1.8,.265],[2.2,.13],[PI,.08]]),vol:flat(.012),plain:true}),
 crest,
 spike:()=>tress([[0,-.06,0,.13,.13],[0,.03,0,.125,.12],[0,.12,-.015,.085,.08],[0,.225,-.05,.02,.02]],{locks:4,cut:.14,rows:9}),
 cap:()=>shell({locks:6,lean:PI/6,cut:.006,tip:0,top:.085,hem:flat(.372),vol:(a,v)=>.052+.006*ss(.3,.5,v),plain:true,round:.62,y0:.4})};
// several shapes as one: [shape, place, turn, size]
function fuse(list){const v=[],c=[],ix=[],n=[],M=new THREE.Matrix4(),Q=new THREE.Quaternion(),p=new THREE.Vector3();for(const[g,at,rot,s]of list){const from=v.length/3,P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color;Q.setFromEuler(new THREE.Euler(...rot));M.compose(new THREE.Vector3(...at),Q,new THREE.Vector3(s,s,s));for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i).applyMatrix4(M);v.push(p.x,p.y,p.z);p.fromBufferAttribute(N,i).applyQuaternion(Q);n.push(p.x,p.y,p.z);c.push(C.getX(i),C.getY(i),C.getZ(i))}for(const i of g.index.array)ix.push(i+from)}
 const g=build(v,c,ix);g.setAttribute("normal",new THREE.Float32BufferAttribute(n,3));return g}
const SPIKES=[[0,.47,.12,.5,-.1,1.1],[-.15,.46,.08,.25,.5,1],[.15,.46,.08,.25,-.5,1],[0,.48,-.02,-.2,0,1.2],[-.17,.45,-.06,-.3,.75,1.05],[.17,.45,-.06,-.3,-.75,1.05],[-.08,.44,-.16,-.85,.25,1.1],[.1,.44,-.16,-.85,-.3,1.1],[0,.33,-.21,-1.45,0,1],[-.16,.31,-.17,-1.3,.7,.9],[.16,.31,-.17,-1.3,-.7,.9]];
G.spiky=()=>{const s=G.spike();return fuse([[G.short(),[0,0,0],[0,0,0],1],...SPIKES.map(([x,y,z,a,b,k])=>[s,[x,y,z],[a,0,b],k])])};
const get=k=>once(k,G[k]);
// how each style is put together. h: hair colour, flaps: what swings when you move
const STYLES={
 short(H,h,o){mesh(H,get("short"),h,{mop:o.whole})},
 long(H,h,o,flaps){mesh(H,get("long"),h);const f=joint(H,0,.04,-.2),m=mesh(f,get("curtain"),h);if(o.whole)DRAPE.hang(o.drapes,f,[m,...m.children],{len:.3,top:0,low:.012,air:2,g:13,most:.7});else{f.stiff=.4;flaps.push(f)}},
 bun(H,h,o){mesh(H,get("tight"),h);mesh(H,get("bun"),h,{at:[0,.54,-.1]});for(const k of[-1,1])mesh(H,get("strand"),h,{at:[k*.215,.33,.2]}).rotation.z=k*.05;sculpt(H,[[-.018,.17,.17],[.018,.17,.17]],0,.475,-.09,o.glow,false)},
 tail(H,h,o,flaps){mesh(H,get("tight"),h);for(const k of[-1,1])mesh(H,get("strand"),h,{at:[k*.215,.33,.2]}).rotation.z=k*.05;const f=joint(H,0,.4,-.225),m=mesh(f,get("tail"),h);part(f,.1,.1,.05,0,.004,-.015,o.glow,false);if(o.whole)DRAPE.hang(o.drapes,f,[m,...m.children],{len:.42,top:0,low:0,air:2,g:12,wave:.012,most:.95});else{f.stiff=.45;flaps.push(f)}},
 curly(H,h,o){mesh(H,get("curly"),h,{r:.8,mop:o.whole})},
 spiky(H,h,o){mesh(H,get("spiky"),h,{mop:o.whole})},
 mohawk(H,h,o){mesh(H,get("shaved"),new THREE.Color(h).multiplyScalar(.5).getHex(),{line:false,r:.9});mesh(H,get("crest"),h,{mop:o.whole})},
 cap(H,h,o){mesh(H,get("low"),h);mesh(H,get("cap"),o.cap,{r:.8});sculpt(H,[[-.016,.4,.2],[.012,.42,.23]],0,.386,.3,o.cap);sculpt(H,[[-.012,.05,.05],[.012,.04,.04]],0,.525,0,o.cap)}};
function hair(H,o,style,hat,flaps){if(o.skull)return;if(hat){mesh(H,get("low"),o.hair);return}(STYLES[style]||STYLES.short)(H,o.hair,o,flaps)}
// ---------- clothes ----------
const shade=(c,k)=>new THREE.Color(c).multiplyScalar(k).getHex(),lift=(c,k)=>new THREE.Color(c).lerp(new THREE.Color(0xffffff),k).getHex();
const TOPS={jacket:"Jacket",tee:"T-shirt",hoodie:"Hoodie",stripes:"Striped shirt",vest:"Vest",tunic:"Tunic"},LEGS={trousers:"Trousers",shorts:"Shorts",cargo:"Cargo pants",track:"Track pants",patched:"Patched jeans"};
const HAIRS={short:"Short",long:"Long",bun:"Bun",tail:"Ponytail",curly:"Curly",spiky:"Spiky",mohawk:"Mohawk",cap:"Cap"};
// what a sleeve is made of: [colour, how far down the arm it goes, 0 to 1]
const sleeve=o=>o.top==="tee"?[o.shirt,.55]:o.top==="vest"?[0xe6dfd0,1]:[o.shirt,1];
function top(body,o){const c=o.shirt,k=o.top||"jacket",pocket=x=>part(body,.11,.08,.012,x,.36,.142,shade(c,.82),false);
 if(k==="jacket"){part(body,.022,.2,.012,0,.4,.142,shade(c,.7),false);pocket(-.11);pocket(.11)}
 else if(k==="tee"){const g=part(body,.085,.085,.012,0,.405,.142,o.glow,false);g.rotation.z=PI/4;part(body,.05,.05,.014,0,.405,.143,c,false).rotation.z=PI/4}
 else if(k==="hoodie"){sculpt(body,[[-.04,.4,.3,-.03],[.0,.42,.33,-.05],[.045,.36,.29,-.07]],0,.545,0,c);part(body,.25,.1,.016,0,.33,.142,shade(c,.8),false);for(const x of[-.05,.05])part(body,.016,.1,.012,x,.47,.147,0xf4f1ea,false)}
 else if(k==="stripes"){for(const y of[.31,.39,.47])part(body,.437,.032,.287,0,y,0,lift(c,.62),false)}
 else if(k==="vest"){part(body,.13,.31,.014,0,.392,.139,0xe6dfd0,false);for(const x of[-.072,.072])part(body,.02,.31,.018,x,.39,.143,shade(c,.7),false);for(const y of[.32,.39,.46])part(body,.022,.022,.012,0,y,.148,o.glow,false)}
 else{sculpt(body,[[-.1,.5,.36],[-.02,.46,.32],[.05,.43,.29]],0,.25,0,c);part(body,.445,.05,.3,0,.3,0,0x6b4a2c,false);part(body,.07,.055,.014,0,.3,.152,0xffc857,false);part(body,.03,.17,.012,0,.455,.142,lift(c,.45),false)}
 return k==="tunic"}
function leg(j,i,o){const c=o.pants,k=o.leg||"trousers",out=i?1:-1;
 if(k==="shorts"){part(j,.145,.12,.165,0,-.115,0,o.skin);sculpt(j,[[-.1,.184,.212],[-.02,.176,.202],[.02,.166,.184],[.055,.14,.146],[.076,.07,.07]],0,0,0,c);part(j,.188,.018,.216,0,-.097,0,shade(c,.75),false);return}
 sculpt(j,[[-.165,.168,.198],[-.02,.17,.2],[.02,.166,.184],[.055,.14,.146],[.076,.07,.07]],0,0,0,c);
 if(k==="cargo"){part(j,.03,.08,.11,out*.09,-.075,0,shade(c,.86));part(j,.034,.022,.115,out*.091,-.045,0,shade(c,.7),false);part(j,.182,.026,.212,0,-.15,0,shade(c,.75),false)}
 else if(k==="track"){part(j,.014,.168,.05,out*.084,-.08,0,o.glow,false);part(j,.176,.024,.206,0,-.152,0,shade(c,.72),false)}
 else if(k==="patched"){part(j,.085,.07,.012,out*.012,-.085,.1,lift(c,.35),false);part(j,.18,.03,.21,0,-.148,0,lift(c,.28),false)}}
// a beard, in one piece: it starts at the jaw and ends in a point. l: how long, k: how wide
function beard(H,h,l,k=1){return mesh(H,once("beard"+l+k,()=>tress([[0,.028,-.05,.43*k,.1],[0,.012,-.012,.475*k,.13],[0,-l*.3,.012,.45*k,.115],[0,-l*.7,.014,.33*k,.095],[0,-l,.006,.17*k,.06]],{locks:9,cut:.2,rows:12,keep:.8})),h)}
return{hair,beard,top,leg,sleeve,TOPS,LEGS,HAIRS}})();
