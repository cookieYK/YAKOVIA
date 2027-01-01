// A boss arena that shows the fight: the floor cracks where heavy blows land and splits further as the boss loses health, a pillar comes down at each
// quarter, dust falls from the ceiling and the lanterns gutter. And how a boss goes: the camera leans in, time slows, and it gets a last moment of its own.
// All of it is for looks: broken pillars still block the way as stumps, and loose stones never do. Everyone in the room sees the same, worked out from the boss's health
"use strict";
window.WRECK=(()=>{const T=THREE,{sin,cos,PI,max,min,abs,hypot,atan2,pow,exp,random}=Math,k01=v=>max(0,min(1,v)),sm=k=>(k=k01(k))*k*(3-2*k),STARS=12,SC=24;
const HOT={ruins:0x5ff5e0,mire:0xc8ff6a,keep:0xc77dff,deep:0xff8a2a,peak:0xa8ecff};
let time={value:0};
// ---------- cracks: ribbons with a dark lip and a light far down, that open from one end to the other ----------
const crackM=(hue,grow,heat)=>new T.ShaderMaterial({uniforms:{time,grow,heat,hue:{value:new T.Color(hue)}},transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,
 vertexShader:`attribute vec4 way;uniform float grow;varying vec3 q;varying float d;void main(){float k=clamp((grow-way.z)*5.,0.,1.);vec3 p=position;p.xz+=way.xy*k;q=vec3(way.w,k,way.z);
  #ifdef USE_INSTANCING
  vec4 v=modelViewMatrix*instanceMatrix*vec4(p,1.);
  #else
  vec4 v=modelViewMatrix*vec4(p,1.);
  #endif
  d=-v.z;gl_Position=projectionMatrix*v;}`,
 fragmentShader:`uniform vec3 hue;uniform float time,heat;varying vec3 q;varying float d;void main(){float e=abs(q.x),a=1.-smoothstep(.62,1.,e);if(q.y<.02||a<.01)discard;float h=heat*(1.-smoothstep(.12,.42,e))*q.y*(.8+.2*sin(time*2.6+q.z*14.));vec3 c=mix(vec3(.035,.025,.06),hue,clamp(h,0.,1.));c+=hue*max(0.,h-.75)*.9;gl_FragColor=vec4(c,a*mix(.72,1.,h));
 #include <tonemapping_fragment>
 #include <encodings_fragment>
 }`});
function ribbon(o,P,born,span){const at=o.p.length/3;for(let i=0;i<P.length;i++){const[a,b]=P[max(0,i-1)],[c,d]=P[min(P.length-1,i+1)],l=hypot(c-a,d-b)||1,nx=-(d-b)/l,nz=(c-a)/l,[x,z,w]=P[i],t=born+i/(P.length-1)*span;for(const s of[-1,1]){o.p.push(x,.016,z);o.w.push(nx*w*s,nz*w*s,t,s)}if(i){const k=at+i*2;o.ix.push(k-2,k-1,k,k-1,k+1,k)}}}
const geo=o=>{const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(o.p,3));g.setAttribute("way",new T.Float32BufferAttribute(o.w,4));g.setIndex(o.ix);return g};
let star=null;
function starShape(){if(star)return star;const o={p:[],w:[],ix:[]},R=seeded(71);for(let i=0;i<5;i++)R();const n=8;for(let i=0;i<n;i++){const a=(i+R()*.6)/n*PI*2,l=.5+R()*.55;let x=0,z=0,h=a;const P=[];for(let j=0;j<=5;j++){P.push([x,z,.08*(1-j/5)+.008]);h=a+(R()-.5)*1.1;x+=sin(h)*l/5;z+=cos(h)*l/5}ribbon(o,P,0,.2);if(i%2){const q=P[2],g=[];x=q[0];z=q[1];for(let j=0;j<4;j++){g.push([x,z,.045*(1-j/3)+.006]);x+=sin(a+.9)*.1;z+=cos(a+.9)*.1}ribbon(o,g,.05,.15)}}
 // and a broken ring about the middle
 for(let i=0;i<5;i++){const a=i/5*PI*2+R(),P=[];for(let j=0;j<5;j++){const b=a+j*.17,r=.42+R()*.05;P.push([sin(b)*r,cos(b)*r,.045*sin((j+.3)/4.6*PI)])}ribbon(o,P,.05,.15)}return star=geo(o)}
// ---------- getting a room ready ----------
// pillars are drawn one by one here, so that each can break
function posts(r,l,draw){r.wreck={posts:[],stage:0,to:0,quake:0};for(const[x,z]of l){const g=new T.Group();r.g.add(g);pourInto(g,()=>draw(x,z));for(const o of g.children)o.frustumCulled=false;r.wreck.posts.push({x,z,g,t:-1})}}
function build(r){const w=r.wreck||(r.wreck={posts:[],stage:0,to:0,quake:0}),R=seeded(5+(r.x*83+r.y*149+r.floor*607+30011)%2147483000),o={p:[],w:[],ix:[]};for(let i=0;i<4;i++)R();
 const on=(x,z)=>r.cells?cellOf(r,x,z)===1&&!inStairs(r,Math.round(x),Math.round(z)):abs(x)<5.3&&abs(z)<5.3;
 for(let s=0;s<4;s++){const n=[3,4,5,3][s],turn=R()*6.283;for(let i=0;i<n;i++){const a=turn+(i+R()*.5)/n*PI*2,d=s===3?.1:.4+R()*(1+s*.7),l=LAVA.grow(R,sin(a)*d*SC,cos(a)*d*SC,PI/2-a+(R()-.5)*.7,(2.2+s*.8+R()*1.6)*SC,(.13+s*.02)*SC,[],0,2.2);
  // the main one is last in the list. Side cracks open once it has passed them
  const main=l[l.length-1];l.forEach(P=>{let Q=P.map(([x,z,w])=>[x/SC,z/SC,w/SC]),e=Q.findIndex(([x,z])=>!on(x,z));if(e>=0)Q=Q.slice(0,e);if(Q.length<3)return;Q=Q.map(([x,z,w],j)=>[x,z,max(w,.034)*(j?1:.4)]);Q[Q.length-1][2]=0;const k=P===main?0:k01(hypot(P[0][0]-main[0][0],P[0][1]-main[0][1])/((2.2+s*.8+1.6)*SC));ribbon(o,Q,s+k*.6,(P===main?.62:.18))})}}
 w.grow={value:0};w.heat={value:.5};const hue=HOT[theme.look||"ruins"]||(theme.bones?0xc77dff:0xff8a2a);w.floor=new T.Mesh(geo(o),crackM(hue,w.grow,w.heat));w.floor.renderOrder=1;w.floor.frustumCulled=false;w.floor.visible=false;r.g.add(w.floor);
 w.stars=new T.InstancedMesh(starShape(),crackM(hue,{value:9},w.heat),STARS);w.stars.frustumCulled=false;w.stars.renderOrder=1;w.stars.count=0;w.marks=[];r.g.add(w.stars);
 const glow=r.lamps.children.find(m=>m.userData.glow),fire=r.fires&&r.fires.children.find((m,i)=>i&&!m.userData.toyInk);if(fire)w.lamps=r.lamps.children.filter(m=>!m.userData.glow).map((m,i)=>({i,x:m.position.x,z:m.position.z,k:1,to:1,t:0,out:0}));w.glow=glow;w.fire=fire;if(fire)w.base=[fire.geometry.attributes.color.array.slice(),glow?glow.instanceColor.array.slice():null,glow&&glow.pool?glow.pool.instanceColor.array.slice():null]}
// ---------- lanterns ----------
function lamp(w,l,k){if(abs(k-l.shown)<.02)return;l.shown=k;const c=w.fire.geometry.attributes.color,n=c.array.length/w.lamps.length,f=.16+.84*k;for(let i=l.i*n,e=i+n;i<e;i++)c.array[i]=w.base[0][i]*f;c.needsUpdate=true;for(const[g,b]of w.glow?[[w.glow,w.base[1]],[w.glow.pool,w.base[2]]]:[])if(g){for(let i=l.i*3;i<l.i*3+3;i++)g.instanceColor.array[i]=b[i]*k;g.instanceColor.needsUpdate=true}}
function lamps(w,dt){if(!w.lamps)return;for(const l of w.lamps){l.t-=dt;let k=l.out?.12:1;if(l.gut>0){l.gut-=dt;k*=calm?.7:.25+.75*pow(abs(sin(time.value*(17+l.i*3)+l.i*2)),.6)*(.5+.5*sin(time.value*41+l.i))}else if(!calm&&w.stage>1&&l.t<0){l.t=1.6+random()*5/w.stage;l.gut=.18+random()*.35}l.k+=(k-l.k)*(1-exp(-dt*22));lamp(w,l,l.k)}}
// ---------- a pillar coming down ----------
const box=[],M=new T.Matrix4(),P_=new T.Vector3(),Q_=new T.Quaternion(),S_=new T.Vector3(),C=new T.Color(),AX=new T.Vector3(),UP=new T.Vector3(0,1,0),Q2=new T.Quaternion();
function topple(r,o,still){if(o.t>=0)return;o.t=0;const cut=.55+random()*.35,all=[];let top=0;
 for(const m of o.g.children){if(m.userData.glow){m.visible=false;continue}if(!m.isInstancedMesh||m.userData.toyInk)continue;for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);M.decompose(P_,Q_,S_);const e=M.elements,h=abs(e[1])+abs(e[5])+abs(e[9]),lo=P_.y-h/2,hi=P_.y+h/2;if(hi<=cut+.06)continue;m.getColorAt(i,C);const lit=m.material.type==="MeshBasicMaterial",y0=max(lo,cut),part=(hi-y0)/h,q=Q_.clone(),s=S_.clone();
   if(lo<cut-.05){const left=cut+(random()-.4)*.16-lo;S_.y*=left/h;P_.y=lo+left/2;m.setMatrixAt(i,M.compose(P_,Q_,S_))}else m.setMatrixAt(i,M.makeScale(0,0,0));
   s.y*=part;const n=part*h>.75&&s.x>.3?3:part*h>.45?2:1;s.y/=n;for(let j=0;j<n;j++)all.push({p:new T.Vector3(P_.x,y0+(j+.5)*(hi-y0)/n,P_.z),q:q.clone(),s:s.clone(),c:C.getHex(),lit});top=max(top,hi)}m.instanceMatrix.needsUpdate=true}
 o.cut=cut;o.top=top;const d=hypot(o.x,o.z)||1,side=random()<.5?1:-1,tx=-o.z/d*side,tz=o.x/d*side,ox=o.x/d,oz=o.z/d,k=-.25+random()*.5;o.dx=tx+ox*k;o.dz=tz+oz*k;{const l=hypot(o.dx,o.dz);o.dx/=l;o.dz/=l}
 all.length=min(all.length,26);o.l=all;const mk=lit=>{const l=all.filter(a=>a.lit===lit);if(!l.length)return null;const src=o.g.children.find(m=>m.isInstancedMesh&&!m.userData.toyInk&&(m.material.type==="MeshBasicMaterial")===lit&&!m.userData.glow),m=new T.InstancedMesh(src.geometry,src.material,l.length);l.forEach((a,i)=>{a.m=m;a.i=i;m.setColorAt(i,C.setHex(a.c))});m.frustumCulled=false;if(!lit)m.castShadow=m.receiveShadow=true;r.g.add(m);return m};o.ms=[mk(false),mk(true)].filter(Boolean);
 if(!still){SFX.play("crumble",{x:o.x,z:o.z,vol:1.2,gap:0});dust(o.x,cut+.2,o.z,5,.3)}else for(let i=0;i<150&&o.l;i++)fall(r,o,.033,true)}
const TIP=.62;
function fall(r,o,dt,still){o.t+=dt;const first=o.t<TIP,a=1.5*pow(min(1,o.t/TIP),2.4);AX.set(o.dz,0,-o.dx);
 if(first||!o.free){Q2.setFromAxisAngle(AX,a);for(const b of o.l){P_.copy(b.p);P_.x-=o.x;P_.y-=o.cut;P_.z-=o.z;P_.applyQuaternion(Q2);P_.x+=o.x+o.dx*.18*a;P_.y+=o.cut;P_.z+=o.z+o.dz*.18*a;P_.y=max(.08,P_.y);Q_.copy(Q2).multiply(b.q);b.m.setMatrixAt(b.i,M.compose(P_,Q_,b.s));if(!first){b.p=P_.clone();b.q=Q_.clone()}}}
 if(!first&&!o.free){o.free=true;for(const b of o.l){const f=b.p.y;b.v=[o.dx*(.5+random()*1.6)+(random()-.5)*2,1+random()*1.8,o.dz*(.5+random()*1.6)+(random()-.5)*2];b.w=[(random()-.5)*9,(random()-.5)*6,(random()-.5)*9]}
  if(!still){const x=o.x+o.dx*1.1,z=o.z+o.dz*1.1;SFX.play("boom",{x,z,vol:.8,rate:1.1,gap:0});SFX.play("crumble",{x,z,vol:1,rate:.8,gap:0});shake=max(shake,.2);dust(x,.2,z,9,.42);mark(r,x,z,.7)}}
 else if(o.free){let busy=false;for(const b of o.l){if(b.done)continue;busy=true;const v=b.v;v[1]-=16*dt;const nx=b.p.x+v[0]*dt,nz=b.p.z+v[2]*dt;if(r.cells?openHere(r,nx,nz):max(abs(nx),abs(nz))<5.2){b.p.x=nx;b.p.z=nz}else v[0]=v[2]=0;b.p.y+=v[1]*dt;const w=hypot(...b.w);if(w>.01)b.q.premultiply(Q_.setFromAxisAngle(AX.set(b.w[0]/w,b.w[1]/w,b.w[2]/w),w*dt)).normalize();
    M.compose(P_.set(0,0,0),b.q,b.s);const e=M.elements,h=(abs(e[1])+abs(e[5])+abs(e[9]))/2;if(b.p.y<h){b.p.y=h;if(v[1]<-1.2){v[1]*=-.26;v[0]*=.55;v[2]*=.55;b.w=b.w.map(q=>q*.35)}else{v[1]=0;v[0]*=.8;v[2]*=.8;b.w=b.w.map(q=>q*.7);
      // comes to rest on whichever face is nearly down already
      const f=[0,1,2].map(j=>e[j*4+1]/hypot(e[j*4],e[j*4+1],e[j*4+2])),j=f.reduce((q,g,i)=>abs(g)>abs(f[q])?i:q,0);AX.set(e[j*4],e[j*4+1],e[j*4+2]).normalize();if(AX.y<0)AX.negate();const off=AX.y;Q_.setFromUnitVectors(AX,UP);Q2.set(0,0,0,1).slerp(Q_,1-exp(-dt*12));b.q.premultiply(Q2).normalize();b.lie=(b.lie||0)+dt;if(off>.9995||b.lie>1)b.done=true}}
    b.m.setMatrixAt(b.i,M.compose(b.p,b.q,b.s))}
  if(!busy)o.l=null}
 for(const m of o.ms)m.instanceMatrix.needsUpdate=true}
const openHere=(r,x,z)=>{const v=cellOf(r,x,z);return v===1||v===4};
// ---------- dust, grit and cracks under a blow ----------
const grey=()=>{const s=theme.stone||[0x6d6780];return C.setHex(s[random()*s.length|0]).lerp(HAZE,.28).getHex()},HAZE=new T.Color(0xb9b2c8);
function dust(x,y,z,n,s){for(let i=0;i<n;i++){const a=random()*6.283,v=.5+random()*1.4;FLECK.puff(grey(),x+sin(a)*.2,y+random()*.4,z+cos(a)*.2,s*(.7+random()*.7),sin(a)*v,.25+random()*.5,cos(a)*v,.7+random()*.5);FLECK.bit(grey(),x,y+.2,z,.07+random()*.09,sin(a)*v*1.6,1.5+random()*2,cos(a)*v*1.6,.6+random()*.3)}}
function grit(n){for(let i=0;i<n;i++){const a=random()*6.283,d=pow(random(),.6)*6,x=sin(a)*d,z=cos(a)*d;if(cur.cells&&cellOf(cur,x,z)!==1)continue;for(let j=0;j<3;j++)FLECK.bit(grey(),x+random()*.3,3+random()*1.4,z+random()*.3,.05+random()*.08,0,-.5,0,.9,11);FLECK.puff(grey(),x,3,z,.15,0,-1.6,0,1)}}
function mark(r,x,z,k){const w=r.wreck;if(!w||!w.stars||r.cells&&cellOf(r,x,z)!==1)return;if(w.marks.length>=STARS)w.marks.shift();w.marks.push({x,z,k,a:random()*6.283,t:0})}
// the kit in lib/bosses.js and the plain bosses report every heavy blow
function hit(v,x,z){const r=cur;if(!r||!r.wreck||!playing||v<.24||r.wreck.quake>0)return;const w=r.wreck;w.quake=.4;if(x===undefined){const at=KIT&&r.staged?KIT.at:null;if(theme.pair&&foes.length){const f=foes[random()*foes.length|0].m.position;x=f.x;z=f.z}else if(at)[x,z]=at;else return}mark(r,x,z,min(1.7,.75+v*1.5));grit(v>.4?3:1);if(w.lamps)for(const l of w.lamps)if(random()<v)l.gut=.2+random()*.25}
// a quarter of the boss gone
function split(r,s,still){const w=r.wreck,l=w.posts.filter(p=>p.t<0);if(l.length){l.sort((a,b)=>hypot(a.x-P.m.position.x,a.z-P.m.position.z)-hypot(b.x-P.m.position.x,b.z-P.m.position.z));topple(r,s>3?l[0]:l[l.length>1?1:0],still)}if(still)return;
 SFX.play("rumble",{vol:.9,rate:1.1});shake=max(shake,.26);grit(6);if(w.lamps)for(const q of w.lamps)q.gut=.5+random()*.7;if(w.lamps&&s===3){const q=w.lamps[random()*w.lamps.length|0];q.out=1}}
function tick(dt){time.value+=dt;const r=cur,w=playing&&r&&r.wreck;if(!w||!w.floor)return;let hp=0,n=0;for(const f of foes)if(f.type==="boss"){hp+=max(0,f.hp);n+=f.max}w.full=max(w.full||0,n);
 const at=r.ending||win||r.done?4:w.full?min(3,(1-hp/w.full)*4):0,s=at|0;if(!r.live&&!r.done&&!r.ending)return;
 if(!w.seen){w.seen=true;if(s>1||r.done){for(let i=0;i<s;i++)split(r,i+1,true);w.stage=s;w.to=s;w.grow.value=s}}
 while(w.stage<s)split(r,++w.stage);w.to=max(w.to,s);w.quake-=dt;
 const g=w.grow.value;if(g<w.to)w.grow.value=min(w.to,g+dt*(1.1+(w.to-g)*1.6));w.floor.visible=w.grow.value>0;w.heat.value+=((at>=4?(theme.look==="deep"?.45:.1):.42+.16*w.stage)-w.heat.value)*(1-exp(-dt*2.5));
 if(w.marks.length||w.stars.count){let k=0;for(const m of w.marks){m.t+=dt;Q_.setFromAxisAngle(UP,m.a);const q=m.k*(.35+.65*(1-pow(1-k01(m.t/.16),3)));w.stars.setMatrixAt(k++,M.compose(P_.set(m.x,-.003+k*.0004,m.z),Q_,S_.set(q,1,q)))}w.stars.count=k;w.stars.instanceMatrix.needsUpdate=w.marks.some(m=>m.t<.3)||w.kept!==k;w.kept=k}
 for(const o of w.posts)if(o.l)fall(r,o,min(dt,.034));lamps(w,dt)}
// ---------- the last moment ----------
let end=null;
// how long the camera stays with it, and where it looks: [seconds, height, width it must show, how far up the middle is]
const VIEW={gullet:[4.4,5.2,1.5],scowl:[4.6,4.4,1.3],cerberus:[6,5,1.3],dragons:[4.8,5.4,1.4],plain:[3.3,4.6,1.1]};
function begin(kind,x,z){if(dying){upAgain();P.hp=max(1,P.hp);hud()}const p=P.m.position,v=VIEW[kind]||VIEW.plain;end={t:0,c:0,z1:1,kind,x,z,dur:v[0],h:v[1],y:v[2],a:atan2(p.x-x,p.z-z)+(random()<.5?-1:1)*.62};if(!calm){J.stop=.1;J.slow=1;J.flash=max(J.flash,.45);J.punch=max(J.punch,.8)}shake=max(shake,.4);SFX.play("boom",{vol:1.1,rate:.7,gap:0});$("stage").classList.add("felling");firing=padFire=false;lockT=null}
function stop(){if(!end)return;end=null;$("stage").classList.remove("felling")}
// the camera hands over to the victory pose without going back up first
function leave(){if(!end)return;end.out=true;$("stage").classList.remove("felling")}
// a plain boss: hit so hard it reels, fights to stay up, then goes over backwards like a tree. A hand lifts once more, and that is that
function plain(f){cur.ending=true;for(const o of shots)world.remove(o.m);shots=[];for(const w of rings)world.remove(w.m);rings=[];say("");f.act=null;const q=f.m.position,u=f.m.userData;q.y=0;cur.foeGroup.add(f.m);for(const o of foes)if(o!==f&&o.hp>0){o.hp=0;cur.gone.add(o.id);FLECK.burst(o.m.position.x,o.m.position.z,0xffffff,.7,9);if(o.m.parent)o.m.parent.remove(o.m)}foes=cur.foes=[];
 f.m.scale.setScalar(f.base||f.m.scale.x);if(u.tag)u.tag.visible=false;if(f.ice){f.m.remove(f.ice);f.ice=null}u.rig.scale.set(1,1,1);begin("plain",q.x,q.z);end.f=f;end.r=f.m.rotation.y;end.x0=q.x;end.z0=q.z}
function topples(e,dt){const f=e.f,t=e.t,u=f.m.userData,g=u.rig,s=k=>sm(k);const go=(at,fn,k)=>{if(t>=at&&!e[k]){e[k]=true;fn()}},q=f.m.position;
 const reel=1-s((t-.1)/.35),sway=t<1.35?sin(t*7.5)*.17*k01(t/.3)*(1+t*.5):0,F=t<1.3?0:min(1,pow((t-1.3)/.5,2.3)),b=t>1.8?exp(-(t-1.8)*6)*abs(sin((t-1.8)*11))*.13:0;
 g.rotation.set(-.3*reel*k01(t/.08)-(PI/2)*(F-b),0,sway*(1-F));g.position.y=.02+.2*F;g.position.z=-.15*reel*(1-F);
 u.head.rotation.set(-.35*reel+(t<1.3?.12*sin(t*9):.16*F),t<1.3?.3*sin(t*6):.35*F,0);const lift=s((t-2.25)/.25)*(1-s((t-2.7)/.16));
 u.arms.forEach((a,i)=>{const w=t<1.3?-1.1+sin(t*13+i*2.6)*.9:-1.1*(1-F);a.rotation.set(w+(i?-lift*1.25:0),0,(i?1:-1)*(t<1.3?.9+.25*sin(t*11+i):1.15-(i?lift*.6:0)))});u.legs.forEach((l,i)=>l.rotation.x=t<1.3?sin(t*8+i*PI)*.3:-.05+(i?.12:0));if(u.mouth)u.mouth.scale.y=t<1.9?3.2:1.4;if(u.eyes&&t>2.75)u.eyes.forEach(q=>q.scale.y=.14);
 if(u.shade){const k=1+F*.7;u.shade.position.z=-F*.45}
 go(.05,()=>SFX.play("roar_dog",{rate:.62,vol:.9}),"a");go(1.8,()=>{const x=q.x-sin(e.r)*1.1,z=q.z-cos(e.r)*1.1;SFX.play("boom",{x,z,vol:1.3,rate:.62,gap:0});SFX.play("crumble",{x,z,vol:.7,gap:0});shake=max(shake,.5);J.punch=max(J.punch,.5);dust(x,.15,z,16,.5);mark(cur,x,z,1.9);ringOut_(x,z)},"b");go(2.86,()=>SFX.play("paw",{x:q.x,z:q.z,vol:.6,rate:.7}),"c")}
const ringOut_=(x,z)=>shockwave({x,y:0,z},2.8);
function falling(dt,real){if(!end)return;const e=end;if(win&&e.out){if(win.t>.95)stop();return}if(!playing||win||!cur||!cur.ending){stop();return}e.t+=dt;e.c+=real;if(!e.f){const f=KIT.focus,k=1-exp(-real*(f[3]<.5?8:4.5));e.x+=(f[0]-e.x)*k;e.z+=(f[1]-e.z)*k;e.z1+=(max(.5,min(1,f[3]*1.5))-e.z1)*(1-exp(-real*3.5));e.up=(e.up||0)+((f[2]||0)-(e.up||0))*k}else{const k=sm((e.t-1.4)/.6);e.x=e.x0-sin(e.r)*.75*k;e.z=e.z0-cos(e.r)*.75*k}P.safe=max(P.safe||0,.5);P.inv=max(P.inv||0,.3);if(e.f){topples(e,dt);if(e.t>=e.dur){leave();bossDown()}}}
// where the camera goes, and how much of the way it is
function shot(aspect){const e=end,r=calm?8.4:8.2-.9*sm(e.t/e.dur),w=sm(e.c/.7)*(e.out?1-sm(win?win.t/.9:1):1),n=e.z1,Y=e.y*(.2+.8*n)+(e.up||0),a=e.a+(calm?0:.16*sm(e.t/e.dur)),H=e.h*n,W=H*1.02,fov=2*Math.atan(max(H/2,W/2/aspect)/r)*180/PI;return{w,x:e.x,y:Y,z:e.z,px:e.x+sin(a)*r*.93,py:Y+2.7,pz:e.z+cos(a)*r*.93,fov:min(72,fov)}}
return{HOT,posts,build,hit,tick,begin,plain,falling,shot,stop,leave,get on(){return!!end},get end(){return end}}})();
