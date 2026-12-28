// What makes each dungeon's rooms look like its own: how the doors shut, what you can break, one big thing against a wall, and what is painted on the floor where something worse lives
"use strict";
window.DECO=(()=>{const{sin,cos,abs,PI,hypot}=Math,look=()=>theme.look||"ruins",B=(...a)=>bulk(...a),G=(...a)=>lit(...a);
const RED=0xff5d7a;
// ---------- doors that shut ----------
const GATE={
 ruins(w,h){for(let i=0;i<7;i++){const x=(i/6-.5)*w*.92;B(.12,h,.12,x,h/2,0,0x4a5464);B(.09,.16,.09,x,h+.06,0,0x8d99b3,0,PI/4,0)}for(const y of[.18,h*.72])B(w,.1,.17,0,y,0,0x353f4e);G(w*.94,.045,.19,0,h*.45,0,RED)},
 mire(w,h){for(let i=0;i<9;i++){const x=(i/8-.5)*w*.92,k=i%3;B(.13,h*1.25,.13,x,h*.5,0,[0x4c3a26,0x5d4a2e,0x3f5a2c][k],0,i,(k-1)*.42);if(i%2)G(.09,.09,.09,x+.06,h*(.35+.25*k),.1,RED,i,i,0)}B(w,.13,.16,0,h*.3,0,0x4c3a26,0,0,.05);B(w,.12,.15,0,h*.72,0,0x5d4a2e,0,0,-.06);for(const x of[-.3,.24])B(.3,.05,.24,x*w,h*.98,.02,0x6fae3c,.2,1,.1)},
 keep(w,h){for(let i=0;i<8;i++){const x=(i/7-.5)*w*.94;B(.08,h*1.1,.08,x,h*.55,0,0x2c2440);B(.14,.24,.05,x,h*1.16,0,0xc9a85a,0,0,PI/4)}B(w,.09,.15,0,h*.3,0,0x5a2378);B(w,.09,.15,0,h*.85,0,0x5a2378);B(.5,h*.72,.18,0,h*.56,.03,0x8c86a4);B(.36,.07,.05,0,h*.78,.13,0x5a5674);for(const x of[-.11,.11])G(.1,.08,.04,x,h*.62,.125,RED);B(.2,.05,.03,0,h*.4,.125,0x1b1430)},
 deep(w,h){for(const k of[-1,1])for(let i=0;i<11;i++){const t=i/10-.5;B(i%2?.2:.09,.09,i%2?.09:.16,t*w*.96,h*(.52+k*t*.86),k*.04,i%2?0x6c6e78:0x565862,0,0,k*.28)}for(let i=0;i<5;i++){const x=(i/4-.5)*w*.86;B(.17,h*.62+.14*(i%2),.17,x,h*.3,0,0x3a2628,0,i,0);G(.1,.1,.1,x,h*.64+.14*(i%2),0,0xff7a2a,0,i,0)}G(w*.92,.04,.1,0,.05,.05,RED)},
 peak(w,h){for(let i=0;i<9;i++){const x=(i/8-.5)*w*.9,k=h*(.75+.5*((i*5)%4)/3);B(.24,k,.22,x,k/2,(i%2)*.08-.04,[0x9fd6f2,0x7fb8e0,0xc8ecff][i%3],0,i*.7,((i%3)-1)*.13);B(.12,.2,.12,x,k,0,0xe6faff,0,i,PI/4)}B(w,.16,.42,0,.06,0,0xd6e4f6);G(w*.8,.06,.06,0,h*.42,.12,RED)}};
function gate(add,dx,dz,k,north,w=2.95){const g=add(new THREE.Group());g.position.set(dx*k,0,dz*k);g.rotation.y=dx?PI/2:0;pourInto(g,()=>GATE[look()](w,north?.95:.56));for(const o of g.children)o.frustumCulled=false;g.visible=false;g.userData.w=w;return g}
// up out of the floor when the fight starts, and down again when it is over
function gates(dt){const on=cur.live&&!cur.done;for(const g of cur.gates)DOORS.bars(g,dt,on,g.userData.w/2);DOORS.boss(dt)}
// ---------- what breaks ----------
const CRUMB={ruins:0x8a664c,mire:0x6a4c30,keep:0x5d3a86,deep:0x4a3a3c,peak:0x9a7a5e};
function crate(){const g=new THREE.Group(),l=look(),{P,S,L}=CAST;if(l==="abyss")return HALL.crate(g);
 if(l==="ruins"||l==="peak"){const A=l==="peak"?0x8a6f56:0x8a664c,E=l==="peak"?0x5c4a3c:0x54403a,I=l==="peak"?0xbfe6f8:0x7a8698;P(g,.74,.7,.74,0,.37,0,A);
  for(const y of[.07,.68])for(const s of[-1,1]){P(g,.84,.12,.1,0,y,s*.37,E,false);P(g,.1,.12,.64,s*.37,y,0,E,false)}for(const x of[-1,1])for(const z of[-1,1]){P(g,.12,.5,.12,x*.36,.375,z*.36,E,false);P(g,.15,.05,.15,x*.355,.755,z*.355,I,false)}
  for(const s of[-1,1]){P(g,.1,.74,.03,0,.375,s*.378,E,false,0,0,.86*s);P(g,.03,.74,.1,s*.378,.375,0,E,false,.86*s)}
  if(l==="peak"){S(g,[[0,.88,.86],[.07,.84,.82],[.15,.5,.46]],1,0,.74,0,0xdce8f8,false);for(const[x,h]of[[-.28,.22],[-.08,.13],[.2,.26]])P(g,.07,h,.05,x,.74-h/2,.43,0xbfe6f8,false)}}
 else if(l==="mire"){S(g,[[0,.56,.56],[.06,.62,.62],[.38,.74,.74],[.68,.62,.62],[.74,.56,.56]],1,0,0,0,0x7a5836);for(const y of[.13,.54])S(g,[[0,.67,.67],[.045,.7,.7],[.09,.69,.69]],1,0,y,0,0x3f4c36,false);P(g,.46,.03,.46,0,.745,0,0x4c3622,false);P(g,.34,.06,.28,-.1,.77,.08,0x6fae3c,false,0,.5,0);P(g,.07,.16,.07,.14,.82,-.08,0xe8e0c8,false);S(g,[[0,.24,.24],[.05,.26,.26],[.12,.12,.12]],1,.14,.88,-.08,0xe8743a,false)}
 else if(l==="keep"){S(g,[[0,.36,.36],[.05,.4,.4],[.2,.62,.62],[.38,.72,.72],[.54,.56,.56],[.64,.32,.32],[.7,.32,.32]],1,0,0,0,0x5d3a86);S(g,[[0,.72,.72],[.035,.745,.745],[.07,.72,.72]],1,0,.345,0,0xb8964e,false);S(g,[[0,.34,.34],[.05,.42,.42],[.08,.38,.38]],1,0,.7,0,0xb8964e,false);P(g,.24,.02,.24,0,.775,0,0x1b1430,false);for(let i=0;i<4;i++)L(g,.09,.11,.03,sin(i*PI/2)*.345,.5,cos(i*PI/2)*.345,0xd9a0ff).rotation.y=i*PI/2}
 else{P(g,.7,.5,.7,0,.33,0,0x3f3236);for(const y of[.1,.56])for(const s of[-1,1]){P(g,.8,.09,.08,0,y,s*.35,0x55505a,false);P(g,.08,.09,.64,s*.35,y,0,0x55505a,false)}for(const x of[-1,1])for(const z of[-1,1])P(g,.12,.62,.12,x*.34,.31,z*.34,0x2f2a30,false);for(let i=0;i<7;i++){const a=i*.9,d=i?.2:0;P(g,.22,.18,.22,cos(a)*d,.6+.05*(i%2),sin(a)*d,0x2a2226,false,i,i,0)}for(const[x,z]of[[.12,.1],[-.16,.02],[.02,-.18]])L(g,.12,.1,.12,x,.68,z,0xff8a3a)}
 return g}
// ---------- the big things, two squares wide with their back to a wall ----------
const BIG={ruins:[
 // a hooded guard, sword down, grown over
 R=>{NATURE.set('idol','guard',0,0,1.02,0,0)},
 // what is left of an arch
 R=>{const A=(x,y,k,t,i,o)=>NATURE.set('ashlar','ruins',x,0,k,t,i,{y,...o});for(const e of[-1,1]){A(e*.68,0,.58,0,1,{tall:.5});for(let i=0;i<(e<0?4:3);i++)A(e*.68,.28+i*.46,.47,(R()-.5)*.24,i+(e>0?2:0))}
  for(const[x,y,l]of[[-.56,2.08,.28],[-.24,2.36,.12]])A(x,y,.46,.1,x<-.4?1:2,{lean:l});for(const[x,z,k,t]of[[.2,.38,.38,.7],[.56,.48,.26,1.5],[-.16,.5,.2,.3]])NATURE.set('ashlar','ruins',x,z,k,t,2);NATURE.set('rubble','ruins',.1,.3,.9,1,1);B(1,1.75,.08,0,.88,-.36,theme.stone[0]);
  NATURE.set('creeper','ruins',-.5,.02,.95,.1,1,{y:2.12});NATURE.set('creeper','ruins',.1,-.3,.9,0,2,{y:1.7});NATURE.set('heap','moss',-.5,.3,.6,.4,1);G(.24,.24,.05,0,1.1,-.29,0x5ff5e0,0,0,PI/4);halo(0,1.1,-.2,0x5ff5e0,1.1,.25)}],
mire:[
 // a mushroom taller than you
 R=>{NATURE.set('toad','plum',-.15,-.05,1.02,.3,1);NATURE.set('toad','teal',.66,.2,.56,1.2,2);NATURE.set('toad','plum',-.8,.32,.36,2.2,3);NATURE.set('heap','mire',0,.05,1.5,.1,0)},
 // a frog idol somebody still leaves things for
 R=>{NATURE.set('idol','idol',0,0,1.06,0,0)}],
keep:[
 // empty armour, not quite empty
 R=>{NATURE.set('idol','armour',0,0,.68,0,0)},
 // a mask on an altar, and candles
 R=>{NATURE.set('altar','x',0,0,1,0,0);NATURE.set('idol','mask',0,-.06,.27,0,0,{y:1.5});for(const e of[-1,1])NATURE.set('candles','x',e*.64,.16,.95,e,e+1,{y:.6})}],
deep:[
 // the skull of something very big
 R=>{NATURE.set('idol','beast',0,0,1,0,0)},
 // a forge that never went out
 R=>{NATURE.set('hearth','x',0,-.02,.98,0,0);halo(0,.5,.55,0xff7a2a,1.5,.3)}],
peak:[
 // somebody who stood still too long
 R=>{for(const[x,z,w,h,t]of[[0,-.1,.9,2.1,0],[-.6,.1,.5,1.35,.22],[.62,0,.52,1.5,-.2],[-.34,.36,.34,.8,.3],[.4,.36,.32,.7,-.26]])NATURE.set('monolith','ice',x,z,1,x*2+.52,abs(x*10|0),{wide:w*1.02,tall:h*1.14,lean:-t});B(.36,.4,.08,0,1.36,.31,0x33476a);B(.42,.5,.06,0,.9,.31,0x33476a);for(const s of[-1,1])G(.06,.05,.02,s*.08,1.4,.36,0xbfe6ff);NATURE.set('heap','snow',-.25,.3,1.25,.2,1);NATURE.set('heap','snow',.55,.25,.9,2,2);NATURE.set('spire','x',-.95,.05,.5,1,1);NATURE.set('spire','x',.98,.1,.42,2,2)},
 // a frozen fountain
 R=>{const A=0x5a74a0,B_=0x7a94bc;B(1.8,.4,1.05,0,.2,0,A);B(1.6,.08,.86,0,.4,0,0xbfe6f8);B(.4,1,.36,0,.8,-.1,B_);B(1.05,.18,.7,0,1.3,-.08,A);B(.9,.06,.56,0,1.4,-.08,0xd6f4ff);B(.24,.6,.24,0,1.66,-.1,B_);B(.5,.14,.4,0,1.98,-.1,A);NATURE.set('icicles','x',0,.24,.92,0,1,{y:1.24});NATURE.set('icicles','x',0,.12,.42,0,2,{y:1.94});NATURE.set('spire','x',0,-.1,.36,.7,1,{y:2.03});NATURE.set('heap','snow',-.3,.12,.85,.2,1,{y:.44});NATURE.set('heap','snow',.75,.45,.8,1.2,2)}]};
function big(r,add){r.big=[];if(!r.cells||r.type==="boss")return;const R=seeded(7+(r.x*71+r.y*131+r.floor*917+50021)%2147483000);R();R();R();
 const wall=(x,z)=>!cellOf(r,x,z),ok=(x,z)=>cellOf(r,x,z)===1&&!inStairs(r,x,z)&&r.mouth.every((k,d)=>!k||hypot(x-DIRS[d][0]*k,z-DIRS[d][1]*k)>2.6),list=BIG[look()],want=r.type==="path"?1:2;
 const ld=ladderAt(r)?2.2:0,put=[],sides=R()<.5?[[0,-1],[-1,0],[1,0]]:[[0,-1],[1,0],[-1,0]];let which=R()*2|0;
 for(const[a,b]of sides){if(put.length>=want)break;const c=[];for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++){const p=[x+(b?1:0),z+(a?1:0)];if(ok(x,z)&&ok(...p)&&wall(x+a,z+b)&&wall(p[0]+a,p[1]+b)&&ok(x-a,z-b)&&ok(p[0]-a,p[1]-b)&&ok(x-2*a,z-2*b)&&(!a||z<4)&&hypot(x,z)>3.4&&!r.solids.some(s=>x+1.4>s[0]&&x-.9<s[1]&&z+1.4>s[2]&&z-.9<s[3]))c.push([x+(b?.5:0),z+(a?.5:0)])}
  const q=c[R()*c.length|0];if(!q||put.some(o=>hypot(o[0]-q[0],o[1]-q[1])<4.5))continue;put.push(q);const g=add(new THREE.Group());g.position.set(q[0]+a*.12,0,q[1]+b*.12);g.rotation.y=b?0:a<0?PI/2:-PI/2;pourInto(g,()=>list[which%2](R));which++;for(const o of g.children)o.frustumCulled=false;
  const hw=b?.9:.5,hd=b?.5:.9,x=q[0]+a*.1,z=q[1]+b*.1;r.solids.push([x-hw,x+hw,z-hd,z+hd,2]);r.big.push(q);r.spots=r.spots.filter(([X,Z])=>abs(X-x)>hw+.75||abs(Z-z)>hd+.75)}}
// ---------- what is on the floor ----------
const art=k=>mat("deco"+k+look(),()=>{const c=document.createElement("canvas");c.width=c.height=256;const x=c.getContext("2d");x.translate(128,128);x.strokeStyle=x.fillStyle="#fff";
 if(k==="champ"){x.lineWidth=7;for(const r of[118,98]){x.beginPath();for(let i=0;i<=8;i++){const a=(i+.5)*PI/4;x[i?"lineTo":"moveTo"](cos(a)*r,sin(a)*r)}x.stroke()}for(let i=0;i<8;i++){x.save();x.rotate(i*PI/4);x.fillRect(-5,-112,10,18);x.restore()}
  x.beginPath();x.moveTo(-56,40);x.lineTo(-66,-34);x.lineTo(-32,0);x.lineTo(0,-54);x.lineTo(32,0);x.lineTo(66,-34);x.lineTo(56,40);x.closePath();x.fill();x.fillRect(-56,50,112,13);x.globalCompositeOperation="destination-out";for(const p of[-28,0,28]){x.save();x.translate(p,20);x.rotate(PI/4);x.fillRect(-7,-7,14,14);x.restore()}}
 else{for(let i=0;i<9;i++){const a=i*.698,d=66+22*((i*5)%4)/3,w=22+10*((i*7)%3);x.beginPath();for(let j=0;j<7;j++){const b=j*.9;x[j?"lineTo":"moveTo"](cos(a)*d+cos(b)*w,sin(a)*d+sin(b)*w)}x.fill()}x.beginPath();for(let j=0;j<9;j++){const b=j*.7;x[j?"lineTo":"moveTo"](cos(b)*76,sin(b)*76)}x.fill()}
 // worn away here and there
 x.globalCompositeOperation="destination-out";for(let i=0;i<60;i++){const s=2+(i*7)%9;x.fillRect(((i*83)%256)-128,((i*47)%256)-128,s,s)}
 return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),color:k==="champ"?0xffc857:{ruins:0x5fcf6a,mire:0xb8e860,keep:0xb070ff,deep:0xff7a3a,peak:0xd6f4ff,abyss:0x5a4a8a}[look()],transparent:true,opacity:k==="champ"?.34:.3,depthWrite:false})});
function paint(r,add){const f=r.flavor;if(f!=="champ"&&f!=="nest")return;let x=0,z=0,s=4.4;if(f==="nest"){const n=r.foes.find(o=>o.kind==="nest");if(!n)return;x=n.m.position.x;z=n.m.position.z;s=3}else{let b=-1;for(const[X,Z]of r.spots.concat([[0,0]])){let n=0;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)n+=cellOf(r,X+i,Z+j)===1&&!inStairs(r,X+i,Z+j)?1:-2;n-=hypot(X,Z)*.4;if(n>b){b=n;x=X;z=Z}}if(b<0)return}
 const m=add(new THREE.Mesh(new THREE.PlaneGeometry(s,s),art(f)));m.rotation.x=-PI/2;m.position.set(x,.022,z);m.renderOrder=-1}
return{gate,gates,crate,CRUMB,big,paint,look,GATE,BIG}})();
