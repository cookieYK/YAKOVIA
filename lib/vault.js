// Treasure rooms: a stone platform with a chest on it. There are four grades of chest, and the fire on the torches tells you which before you open it.
// What is inside rises out one thing at a time. In a shared dungeon everyone sees the same things come out, and everyone gets their own of each
"use strict";
window.HOARD=(()=>{const{sin,cos,abs,max,min,PI,hypot}=Math,{P:Pt,S,L}=CAST;
const GRADE=[
 {name:"Wooden chest",hue:0xff6a2a,hex:"#c98a48",dim:"#7a5a3a",odds:40,items:"A few useful things"},
 {name:"Iron chest",hue:0x59c8ff,hex:"#a9c6e6",dim:"#5c6c84",odds:34},
 {name:"Golden chest",hue:0xffd23c,hex:"#ffd45e",dim:"#94733a",odds:19},
 {name:"Ancient chest",hue:0xff5aa8,hex:"#ff7ab8",dim:"#8a4a6c",odds:7}];
// there are only a few in a run, so they are worth finding. Deeper floors and higher difficulties have better chests
function roll(floor){const l=2+(tierOn-1)*.5+floor*1.6,w=[40/(1+.3*l),34,19*(1+.22*l),7*(1+.36*l)];let k=rand(10000)/10000*w.reduce((a,b)=>a+b);return max(0,w.findIndex(v=>(k-=v)<0))}
// ---------- the platform ----------
const TOP=1.95,OUT=2.75,STEPS=3,RISE_=.18,HIGH=STEPS*RISE_,edge=(x,z)=>max(abs(x),abs(z),(abs(x)+abs(z))*.6);
// how high the ground is under you: a slope in place of the steps, so nothing jerks
const riseAt=(x,z)=>{const e=edge(x,z);return e>=OUT?0:e<=TOP?HIGH:HIGH*(OUT-e)/(OUT-TOP)};
const lift_=(c,k)=>{const q=new THREE.Color(c);q.r=min(1,q.r*k);q.g=min(1,q.g*k);q.b=min(1,q.b*k);return q.getHex()};
function platform(R){const st=theme.stone.map(c=>lift_(c,1.32)),B=bulk;
 for(let s=0;s<STEPS;s++){const H=OUT-.06-(OUT-TOP)*s/(STEPS-1)*.92,y=RISE_*(s+.5),cut=H*.36,side=H-cut;
  B(side*2,RISE_-.02,H*2-.3,0,y-.01,0,theme.stone[3]);B(H*2-.3,RISE_-.02,side*2,0,y-.01,0,theme.stone[3]);
  for(let q=0;q<4;q++){const a=q*PI/2,n=max(3,Math.round(side*2/.56)),w=side*2/n;
   for(let i=0;i<n;i++){const u=-side+w*(i+.5),v=H-.17+R()*.03,c=st[R()*4|0];B(w-.035,RISE_-.012+R()*.02,.36,u*cos(a)+v*sin(a),y,-u*sin(a)+v*cos(a),c,0,a,0)}
   const b=a+PI/4,d=(H+side)/Math.SQRT2-.17,m=cut*Math.SQRT2/2;for(const k of[-.5,.5])B(m-.03,RISE_-.012+R()*.02,.38,k*m*cos(b)+d*sin(b),y,-k*m*sin(b)+d*cos(b),st[R()*4|0],0,b,0)}}
 // flagstones on top
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const x=i*.66+(R()-.5)*.05,z=j*.66+(R()-.5)*.05;if(edge(x,z)>1.62)continue;B(.61,.03,.61,x,HIGH-.005+R()*.012,z,st[R()*4|0],0,(R()-.5)*.08,0)}
 if(theme.moss)for(let i=0;i<7;i++){const a=R()*6.28,d=1.9+R()*.8;B(.3+R()*.3,.04,.24+R()*.2,cos(a)*d,riseAt(cos(a)*d,sin(a)*d)+.05,sin(a)*d,theme.moss,0,R()*3,0)}}
const POST=[[-1.42,-1.42],[1.42,-1.42],[-1.42,1.42],[1.42,1.42]];
function torch(x,z,hue,R){const g=new THREE.Group(),w=0x5a3d28,t=(R()-.5)*.16;g.position.set(x,HIGH,z);Pt(g,.3,.1,.3,0,.05,0,lift_(theme.stone[2],1.2));Pt(g,.11,.92,.11,0,.5,0,w,true,t,0,-t);S(g,[[0,.14,.14],[.1,.3,.3],[.17,.34,.34],[.2,.26,.26]],1,0,.92,0,0x3a3340);
 for(let i=0;i<4;i++)Pt(g,.05,.16,.05,cos(i*PI/2+.78)*.15,1.1,sin(i*PI/2+.78)*.15,0x4c4456,false);
 const f=joint(g,0,1.08,0);f.add(FLECK.flames([[0,-.06,0,1.05,hue]]));
 const e=[];for(let i=0;i<3;i++){const m=cube(.045,.045,.045,0,.4,0,hue,1);g.add(m);e.push(m)}g.userData={f,e,t:R()*9};return g}
// ---------- the chests ----------
// each one: a box, a lid on a hinge at the back, a lock on the front. Built 1 wide, .62 deep and .8 high, then made bigger
const LID=[[0,1.1,.7],[.1,1.12,.72],[.24,1.02,.6],[.33,.84,.4]];
const BOX=c=>[[0,.98,.58],[.06,1.02,.62],[.42,1.06,.66],[.48,1.06,.66]];
function shell(g,body,rim,inside,o={}){const box=joint(g,0,0,0);S(box,BOX(),1,0,0,0,body);Pt(box,1.0,.03,.6,0,.474,0,rim,false);Pt(box,.88,.035,.48,0,.478,0,inside,false);
 const lid=joint(g,0,.49,-.33);S(lid,LID,1,0,0,.33,body);Pt(lid,.9,.02,.5,0,-.004,.33,inside,false);
 for(const x of o.bands||[]){for(const z of[-1,1])Pt(box,.12,.5,.05,x,.25,z*.325,rim,false);Pt(lid,.12,.13,.77,x,.07,.33,rim,false);Pt(lid,.12,.05,.5,x,.32,.33,rim,false);for(const k of[-1,1])Pt(lid,.12,.05,.29,x,.22,.33+k*.29,rim,false,k*.72)}
 if(o.lip){for(const z of[-1,1])Pt(box,1.12,.07,.05,0,.45,z*.33,rim,false);for(const x of[-1,1])Pt(box,.05,.07,.66,x*.54,.45,0,rim,false);Pt(lid,1.17,.07,.77,0,.035,.33,rim,false)}
 for(const x of[-1,1])for(const z of[-1,1])if(o.feet)Pt(box,.17,.14,.17,x*.45,.04,z*.25,rim,false);
 return{box,lid}}
const lock=(lid,plate,hole,s=1)=>{const g=joint(lid,0,-.02,.71);Pt(g,.24*s,.26*s,.06,0,0,0,plate);Pt(g,.07*s,.1*s,.02,0,-.01,.035,hole,false);return g};
const MAKE=[
 g=>{const q=shell(g,0x8a5a34,0x4c4a58,0x3a2418,{bands:[-.36,.36]});for(const y of[.15,.32])for(const z of[-1,1])Pt(q.box,.98,.018,.02,0,y,z*.33,0x5c3a22,false);for(const x of[-1,1])Pt(q.box,.04,.1,.24,x*.545,.28,0,0xb89a6a,false);lock(q.lid,0x6a6878,0x1a1626);return q},
 g=>{const q=shell(g,0x5d6b84,0xb9c6da,0x1c2436,{bands:[-.4,0,.4],lip:1,feet:1});for(const x of[-.4,.4])for(const y of[.1,.24,.38])Pt(q.box,.05,.05,.02,x,y,.36,0xf0f6ff,false);for(const x of[-.2,.2])Pt(q.box,.2,.22,.02,x,.24,.325,0x46536a,false);lock(q.lid,0xe6eefa,0x18324a);L(q.lid,.05,.05,.02,0,-.03,.75,0x59c8ff);return q},
 g=>{const q=shell(g,0xf0b63a,0xffe08a,0x6b1c34,{bands:[-.42,.42],lip:1,feet:1});for(const x of[-1,1]){Pt(q.box,.2,.2,.03,x*.2,.24,.33,0xc4822a,false,0,0,PI/4);L(q.box,.1,.1,.03,x*.2,.24,.35,x<0?0xff4f7a:0x4fd8ff).rotation.z=PI/4}Pt(q.lid,.5,.05,.05,0,.2,.63,0xffe08a,false,-.72);const k=lock(q.lid,0xffeaa8,0x6b1c34,1.15);for(const[x,h]of[[-.12,.12],[0,.18],[.12,.12]])Pt(k,.08,h,.05,x,.14+h/2,0,0xffe08a,false);return q},
 g=>{const T={ruins:[0x3d6a68,0x7fd8b0,0x7dffb0],mire:[0x4a6a34,0xc8a85a,0xc8ff6a],keep:[0x4a2a70,0xd8b25a,0xd9a0ff],deep:[0x3a2628,0xe8d8c0,0xff7a2a],peak:[0x5a8fc4,0xf0faff,0x9ff0ff]}[theme.look||"ruins"]||[0x3d6a68,0x7fd8b0,0x7dffb0],k=theme.look||"ruins",q=shell(g,T[0],T[1],0x3a0c2c,{bands:[-.43,.43],lip:1,feet:1});
  // marks that glow
  for(const s of[-1,1])for(const[x,y,w,h]of[[.16,.24,.03,.2],[.23,.31,.14,.03],[.27,.18,.03,.12],[.1,.16,.12,.03]])L(q.box,w,h,.02,s*x,y,.332,T[2]);for(const s of[-1,1])L(q.box,.02,.2,.2,s*.532,.24,0,T[2]);
  const f=joint(q.lid,0,0,.72);
  if(k==="ruins"){Pt(f,.34,.34,.08,0,0,0,T[1]);for(const s of[-1,1])L(f,.08,.1,.03,s*.08,.03,.04,T[2]);Pt(f,.16,.03,.03,0,-.09,.04,0x18302c,false);for(const s of[-1,1])Pt(q.lid,.3,.07,.24,s*.24,.34,.3,0x5fae5a,false,0,s*.5)}
  else if(k==="mire"){S(f,[[0,.3,.1],[.12,.4,.16],[.2,.34,.12]],1,0,-.14,0,0x6fae3c);for(const s of[-1,1]){Pt(f,.13,.14,.1,s*.12,.1,.02,0x8fce4c);L(f,.07,.08,.03,s*.12,.11,.07,0xffd23c);Pt(f,.03,.07,.01,s*.12,.11,.09,0x17121f,false)}for(const[x,z,h]of[[-.26,.24,.14],[.3,.36,.1],[.14,.2,.18]]){Pt(q.lid,.07,h,.07,x,.3+h/2,z,0xe8e0c8,false);S(q.lid,[[0,.24,.24],[.05,.26,.26],[.12,.12,.12]],1,x,.3+h,z,0xe8743a)}}
  else if(k==="keep"){S(f,[[0,.16,.08],[.12,.32,.12],[.3,.36,.12],[.38,.26,.08]],1,0,-.2,0,0xece4f8);for(const s of[-1,1]){L(f,.09,.05,.02,s*.09,.03,.07,T[2]).rotation.z=-s*.4;Pt(q.lid,.07,.26,.07,s*.36,.36,.33,0xd8b25a,true,0,0,-s*.4)}Pt(f,.14,.03,.02,0,-.1,.065,0x2a1440,false)}
  else if(k==="deep"){S(f,[[0,.16,.1],[.08,.22,.14],[.16,.34,.16],[.32,.32,.14]],1,0,-.2,0,0xe8d8c0);for(const s of[-1,1]){L(f,.08,.07,.02,s*.08,.01,.08,T[2]);for(const[a,y,l]of[[.5,.1,.2],[.95,.2,.17]])Pt(f,.07,l,.07,s*(.17+y*.4),.08+y*.7,0,0xe8d8c0,true,0,0,-s*a)}for(let i=0;i<4;i++)Pt(f,.03,.06,.02,-.06+i*.04,-.2,.05,0xfff4e0,false);for(const[x,z]of[[-.24,.2],[.22,.42],[.05,.26]])L(q.lid,.12,.04,.06,x,.33,z,T[2])}
  else{for(const[x,h,r]of[[0,.36,0],[-.13,.26,.45],[.13,.26,-.45],[-.22,.18,.8],[.22,.18,-.8]])L(f,.1,h,.07,x,.05,0,x?0x9fe4ff:0xe6faff).rotation.z=r;for(const[x,z,h]of[[-.28,.2,.22],[.26,.26,.3],[.1,.14,.16]])Pt(q.lid,.1,h,.1,x,.32+h/2,z,0xbfeaff,true,0,x*3,x)}
  return q}];
const BIG=1.46;
// the light that stands in an open chest. As wide as the opening and flatter than the lid leans, so the lid never cuts through it, and it fades out towards its sides
const RISE=.7;let shaft=null;const beams=[];
function column(){if(shaft)return shaft;shaft=new THREE.CylinderGeometry(1,.64,3.4,32,1,true);shaft.translate(0,1.7,0);shaft.scale(1,1,.5);shaft.computeVertexNormals();shaft.userData.keep=true;return shaft}
function beamOf(g){return beams[g]=beams[g]||new THREE.ShaderMaterial({uniforms:{k:{value:0},time:{value:0},hue:{value:new THREE.Color(GRADE[g].hue)}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
 vertexShader:"varying vec3 n,v;varying float h,a;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;h=position.y/3.4;a=atan(position.z*2.,position.x);gl_Position=projectionMatrix*p;}",
 fragmentShader:`uniform float k,time;uniform vec3 hue;varying vec3 n,v;varying float h,a;void main(){float s=pow(abs(dot(normalize(n),normalize(v))),1.6),ray=.8+.2*sin(a*7.+time*1.3)*sin(a*3.-time*.8);gl_FragColor=vec4(hue*k*s*ray*pow(1.-h,1.5)*smoothstep(0.,.05,h),1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`})}
// everything that shows up while it opens lies here unseen from the start, so nothing has to be prepared at the moment the lid flies up
function ready_(b){const g=new THREE.Group();g.visible=false;g.add(SPOILS.card());for(const k of["coin","potion","gear:iron:chest","weapon:sword2"])try{g.add(itemModel(k))}catch(e){}b.add(g)}
function build(r,add,R){const G=GRADE[r.grade],g=add(new THREE.Group());pourInto(g,()=>platform(R));for(const o of g.children)o.frustumCulled=false;
 const at=POST.map(([x,z])=>{const t=torch(x,z,G.hue,R);add(t);return t});add(LOOK.glows(POST.map(([x,z])=>[x,HIGH+1.3,z,G.hue,1.5,0,1])));
 const b=add(new THREE.Group()),in_=joint(b,0,0,0),q=MAKE[r.grade](in_);b.position.set(0,HIGH,0);in_.scale.setScalar(BIG);
 // the light that comes out of it
 const cone=new THREE.Mesh(column(),beamOf(r.grade));cone.position.y=RISE;cone.visible=false;b.add(cone);ready_(b);
 for(const[x,z]of POST)r.solids.push([x-.16,x+.16,z-.16,z+.16,2]);
 r.chest={m:b,in_,lid:q.lid,cone,torches:at,open:false,grade:r.grade,hw:.8,hd:.5,high:.8,at:0};r.dais=true;hoard(r,add,R)}
// ---------- what else lies about in there ----------
const heapOf=[
 g=>{for(const[x,z,s,c]of[[-.24,0,1,0xa88a5a],[.26,.08,.86,0x96784c],[.02,-.2,.92,0xb89a68]]){S(g,[[0,.36,.34],[.08,.46,.44],[.26,.42,.4],[.38,.2,.18],[.42,.12,.1],[.48,.2,.18]],s,x/s,0,z/s,c);Pt(g,.17*s,.04,.16*s,x,.395*s,z,0x6a4a2c,false)}},
 g=>{for(let y=0;y<3;y++)for(let i=0;i<3-y;i++)Pt(g,.26,.13,.5,(i-(2-y)/2)*.3,.07+y*.14,0,[0x9aa8c0,0xb4c0d4,0x8896ae][(i+y)%3])},
 g=>gold(g,1),g=>gold(g,1.2)];
function gold(g,s){S(g,[[0,.98,.92],[.06,1.0,.94],[.14,.8,.74],[.24,.54,.5],[.34,.28,.26],[.4,.1,.1]],s,0,0,0,0xd8922a);
 for(let i=0;i<34;i++){const a=i*2.4,k=Math.sqrt((i+.5)/34),d=k*.5*s,y=(.4-.36*k)*s;Pt(g,.15,.035,.15,cos(a)*d,y+.025,sin(a)*d*.94,[0xffd45e,0xffc13a,0xfff0b0,0xffd45e][i%4],i%3===0,sin(a)*.5*k+sin(i)*.25,i,-cos(a)*.5*k)}
 for(const[x,y,z,c]of[[.2,.26,.2,0xff4f7a],[-.24,.2,.16,0x4fd8ff],[.02,.45,.02,0x9dff7a]]){const m=gem3(c,.12,.17,.12,x*s,y*s,z*s);m.rotation.z=x*3;g.add(m)}
 for(const[x,z,r_]of[[.52,.3,.5],[-.5,.36,-.4]]){const c=joint(g,x*s,.03,z*s);c.rotation.set(0,r_,0);Pt(c,.13,.03,.13,0,0,0,0xffd45e);Pt(c,.13,.03,.13,.05,.035,.02,0xfff0b0)}}
function hoard(r,add,R){const list=r.edges.filter(([x,z])=>hypot(x,z)>3.7&&r.mouth.every((k,d)=>!k||hypot(x-DIRS[d][0]*k,z-DIRS[d][1]*k)>2.8)&&!r.solids.some(s=>x+.6>s[0]&&x-.6<s[1]&&z+.6>s[2]&&z-.6<s[3])),put=[];
 for(let t=0;t<40&&list.length&&put.length<[2,3,4,5][r.grade];t++){const[x,z]=list.splice(R()*list.length|0,1)[0];if(put.some(q=>hypot(q[0]-x,q[1]-z)<2.4))continue;put.push([x,z]);const g=add(new THREE.Group());g.position.set(x,0,z);g.rotation.y=R()*6.28;heapOf[r.grade>1&&put.length>3?1:r.grade](g);r.solids.push([x-.42,x+.42,z-.38,z+.38,.5]);r.spots=r.spots.filter(([a,b])=>hypot(a-x,b-z)>.9)}
 if(r.grade>1)for(let i=0;i<26;i++){const a=R()*6.28,d=2.8+R()*2.6,x=cos(a)*d,z=sin(a)*d;if(cellOf(r,x,z)!==1)continue;const m=add(new THREE.Group());Pt(m,.12,.03,.12,x,.025,z,i%3?0xffd45e:0xfff0b0,false,0,i,0)}}
// ---------- what is inside ----------
function fill(grade){const out=[],put=(k,n=1)=>{if(k)out.push([k,n])},buffs=["rapid","power","triple","boots","maxhp"].sort(()=>Math.random()-.5),odd=v=>Math.random()<v,had_=new Set(),
  new_=make=>{for(let i=0;i<8;i++){const k=make();if(!k)return null;if(!had_.has(k)){had_.add(k);return k}}return null},g=()=>new_(findGear),w=()=>new_(findWeapon),more=Math.round;
 const coins=more([6,11,20,34][grade]*tierLoot(tierOn)*(.85+Math.random()*.3));let c=coins;const best=[];
 if(grade===0)best.push(odd(.2)?w():null,odd(.45)?g():null);else if(grade===1)best.push(odd(.35)?w():null,odd(.65)?g():null);else if(grade===2)best.push(odd(.6)?w():null,g());else best.push(w(),g(),odd(.4)?g():null);
 // no gear this time: more coins instead
 const need_=[1,1,2,2][grade],got=best.filter(Boolean);c+=(need_-min(need_,got.length))*12;
 put("coin",c);if(grade)put(theme.iron?"iron":"cloth",[0,3,5,8][grade]);if(grade>2||grade===2&&odd(.35))put("core",1);
 put(grade>2?"greater":"potion",[1,1,2,2][grade]);for(let i=0;i<[1,2,2,3][grade];i++)put(buffs[i]);for(const k of got)put(k);return out}
// where each thing comes to rest: along the front of the platform and round the sides, the best in the middle
function spotOf(i,n){const j=n-1-i,k=(j%2?1:-1)*Math.ceil(j/2),a=k*min(.52,4.4/max(1,n)),d=2.55+(j%2)*.28;return[sin(a)*d,cos(a)*d]}
const GAP=.46,FIRST=1.15,FLY=1.55;
// start opening it. list: what comes out. late: it was opened a while ago, so everything is already lying there
function open(r,list,ids,late){const c=r.chest;if(!c||c.open)return;c.open=r.opened=true;c.list=list;c.ids=ids;if(late||r!==cur){c.t=99;c.rest=true;c.lid.rotation.x=-1.95;c.lay=true;if(r===cur)settle(r);return}
 c.t=0;c.next=0;SFX.play("creak",{vol:2.2});SFX.play("lock",{rate:.7});shake=max(shake,.06)}
function toss_(r,i,fly){const c=r.chest,[k,n]=c.list[i],[x,z]=spotOf(i,c.list.length),id=c.ids[i];if(LOOT.gone.has(id))return;drop(k,x,z);const d=drops[drops.length-1];d.n=n;d.id=id;d.all=true;
 const p=d.m.position;p.y=.35+riseAt(p.x,p.z);if(fly){d.fly={t:0,x:p.x,y:p.y,z:p.z,w:(i%2?1:-1)*.12};d.m.position.set(0,HIGH+.8,0);d.m.scale.setScalar(.15);for(const o of d.m.children.slice(1))o.visible=false;if(d.shine)d.shine.g.visible=false;const s=RARE.has(k)||isGear(k);SFX.play(isGear(k)?"rare":s?"arc_call":k==="coin"?"coins":"ready",{rate:isGear(k)?1:.8+.09*i,vol:.8})}}
function settle(r){const c=r.chest;if(!c||!c.lay)return;c.lay=false;for(let i=0;i<c.list.length;i++)toss_(r,i,false)}
// up out of the chest, a moment in the air to be looked at, then down in an arc
const ease=k=>k*k*(3-2*k);
function fly(d,dt){const f=d.fly;if(f.b!==undefined)return bounce(d,f,dt);f.t+=dt;const t=f.t,m=d.m,up=min(1,t/.62),q=1-(1-up)*(1-up),k=max(0,min(1,(t-.72)/(FLY-.72))),e=ease(k),top=HIGH+2.05;
 m.position.set(f.w*q*(1-e)+f.x*e,(HIGH+.8+(top-HIGH-.8)*q)*(1-e)+f.y*e+sin(k*PI)*.5,.12*q*(1-e)+f.z*e);m.scale.setScalar((.15+1.15*q)*(1-e)+e);m.rotation.y+=dt*(5-3*k);
 if((f.s=(f.s||0)-dt)<0){f.s=.07;const s=chip(.05,.05,.05,m.position.x,m.position.y,m.position.z,hueOf(d.kind),1);fxs.push({m:s,vx:(Math.random()-.5)*.5,vz:(Math.random()-.5)*.5,life:.35})}
 if(k>=1){f.b=0;SPOILS.landed(d);m.scale.setScalar(1);if(d.shine){d.shine.g.visible=true;SHINE.fresh(d.kind,m.position.x,m.position.z)}SFX.play("land",{vol:isGear(d.kind)?.6:.3,rate:1.3});if(isGear(d.kind)||RARE.has(d.kind)){FLECK.burst(f.x,f.z,hueOf(d.kind),.5,10,.3,riseAt(f.x,f.z))}}}
// two bounces, the second a small one, flattening a little each time it touches down
function bounce(d,f,dt){const u=f.b+=dt,m=d.m,a=.3,b=.18,k=u<a?u/a:min(1,(u-a)/b),y=u<a?.36:.11,s=1-.22*max(0,1-min(k,1-k)*7)*(u<a?1:.5);m.position.y=f.y+sin(k*PI)*y;m.children[0].scale.set(1.2*(2-s),1.2*s,1.2*(2-s));m.rotation.y+=dt*3;if(u>=a+b){m.position.y=f.y;m.children[0].scale.setScalar(1.2);d.fly=null}}
function tick(dt){const c=chest;if(!c||!c.torches)return;if(c.open&&!c.counted){c.counted=true;keep("chests");COMFY.add("chests");JOBS.did("chest",1,c.grade)}for(const g of c.torches){const u=g.userData,t=u.t+=dt,k=c.open&&c.t<6?1.35:1;u.f.scale.set(k*(1+.07*sin(t*13)),k*(1+.16*sin(t*9)+.09*sin(t*23)),k*(1+.07*cos(t*11)));u.f.rotation.y=t*1.4;u.e.forEach((m,i)=>{const p=(t*.55+i/3)%1;m.position.set(sin(t*2+i*2)*.1,1.3+p*.85,cos(t*1.7+i*3)*.1);m.scale.setScalar(1.1-p);m.rotation.y=t*3})}
 if(!c.open){const p=P.m.position;if(cur.live&&!dying&&!fallen&&max(abs(p.x)-c.hw,abs(p.z)-c.hd)<.72&&hover()<.5){const list=fill(c.grade),ids=list.map((_,i)=>"c"+cur.i+"."+i);LOOT.opened(cur,list);open(cur,list,ids);say(GRADE[c.grade].name)}
  // it stirs a little while you look at it
  c.at+=dt;const s=c.grade>1?max(0,sin(c.at*1.6)-.86)*7:0;c.in_.rotation.z=sin(c.at*46)*.012*s;return}
 if(c.rest)return;const t=c.t+=dt,shut=.55;
 if(t<shut){const k=t/shut;c.in_.rotation.z=sin(t*58)*.03*k;c.in_.position.y=abs(sin(t*34))*.03*k*(1-k);c.lid.rotation.x=-abs(sin(t*29))*.07*k;const q=ease(max(0,(k-.45)/.55))*.17;c.in_.scale.set(BIG*(1+q*.5),BIG*(1-q),BIG*(1+q*.5));return}
 // the lid is thrown back, swings past and settles, and the whole chest jumps with it
 const u=t-shut,w=Math.exp(-u*5.2);c.in_.rotation.z=u<.3?sin(t*58)*.03*Math.exp(-u*18):0;c.lid.rotation.x=-1.95*(1-Math.exp(-u*6.5)*cos(u*15));c.in_.position.y=u<.26?sin(u/.26*PI)*(.16+.05*c.grade):0;{const q=u>1.2?0:-w*cos(u*19)*.17;c.in_.scale.set(BIG*(1-q*.5),BIG*(1+q),BIG*(1-q*.5))}
 if(!c.said){c.said=true;SFX.play("chest");if(c.grade>1)SFX.play("found",{delay:.25});J.punch=max(J.punch,.3);FLECK.burst(0,0,GRADE[c.grade].hue,.8,10,.95,HIGH);SPOILS.flash(0,HIGH+1.1,.1,GRADE[c.grade].hue,2+c.grade*.45);SPOILS.spill(0,HIGH+.8,.1,7+c.grade*8,GRADE[c.grade].hue);shake=max(shake,.08+.03*c.grade);for(let i=0;i<10+c.grade*6;i++){const a=Math.random()*6.28,v=.5+Math.random()*1.5;FLECK.bit(i%3?GRADE[c.grade].hue:0xfff6dc,0,HIGH+.85,.05,.05+Math.random()*.03,cos(a)*v,2.4+Math.random()*2.8,abs(sin(a))*v,.5+Math.random()*.4,8,HIGH)}}
 const last=FIRST+c.list.length*GAP+1.1,g=max(0,min(1,(u-.1)/.4))*(1-max(0,min(1,(t-last)/1.4))),k=c.cone.material.uniforms;c.cone.visible=g>.01;k.k.value=g*(.7+.05*sin(t*9));k.time.value=t;c.cone.position.y=RISE+c.in_.position.y;
 while(c.next<c.list.length&&t>=FIRST+c.next*GAP)toss_(cur,c.next++,true);
 if(t>last+1.4&&c.next>=c.list.length){c.rest=true;c.cone.visible=false}}
// you walked out before it was finished: whatever had not come out yet is lying there when you come back
function leave(r){const c=r&&r.chest;if(!c||!c.open||c.rest)return;const was=cur,d0=drops;for(const d of r.drops)if(d.fly){d.m.position.set(d.fly.x,d.fly.y,d.fly.z);d.m.scale.setScalar(1);for(const o of d.m.children)o.visible=true;if(d.shine)d.shine.g.visible=true;d.fly=null}cur=r;drops=r.drops;while(c.next<c.list.length)toss_(r,c.next++,false);cur=was;drops=d0;c.rest=true;c.cone.visible=false;c.lid.rotation.x=-1.95;c.in_.rotation.z=c.in_.position.y=0;c.in_.scale.setScalar(BIG)}
return{GRADE,roll,riseAt,build,open,fly,tick,leave,settle,fill,HIGH}})();
