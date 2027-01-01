// What stands in the bank and the shop. All of it is poured into one solid piece with its colours painted on,
// so a full room draws faster than the handful of plain boxes that stood here before
"use strict";
window.FITOUT=(()=>{const{sin,cos,PI,max,min,abs}=Math,T=THREE;
// ---------- a kit of boxes, tubes and balls that ends as one mesh ----------
function kit(){const P=[],N=[],K=[],I=[],line=[],M=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion(),V=new T.Vector3(),C=new T.Color(),S=new T.Vector3(1,1,1);
 const put=(g,x,y,z,c,rx=0,ry=0,rz=0,top)=>{M.compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S);g.applyMatrix4(M);const p=g.attributes.position,n=g.attributes.normal,o=P.length/3,a=new T.Color(top===undefined?c:top);C.setHex(c);for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));const q=n.getY(i)>.7?a:C;K.push(q.r,q.g,q.b)}for(const i of g.index.array){I.push(o+i);line.push(o+i)}g.dispose()};
 const k={box:(w,h,d,x,y,z,c,rx,ry,rz,top)=>put(TOY.box(w,h,d),x,y,z,c,rx,ry,rz,top),
  // a: radius at the top, b: at the bottom
  tube:(a,b,h,x,y,z,c,{n=10,rx=0,ry=0,rz=0,top}={})=>put(new T.CylinderGeometry(a,b,h,n),x,y,z,c,rx,ry,rz,top),
  ball:(r,x,y,z,c,sy=1)=>{const g=new T.IcosahedronGeometry(r,1);g.scale(1,sy,1);const n=g.attributes.position.count;g.setIndex([...Array(n).keys()]);put(g,x,y,z,c)},
  ring:(r,w,x,y,z,c,rx=0)=>put(new T.TorusGeometry(r,w,6,20),x,y,z,c,rx),
  // a finished model, melted into the rest. What can't be (glass, glows) is put down as it is
  model(m){m.updateMatrixWorld(true);const left=[];m.traverse(o=>{if(!o.isMesh)return;const q=o.material,g=o.geometry;if(Array.isArray(q)||q.map||q.transparent||q.side===T.BackSide&&!q.color){left.push(o);return}const p=g.attributes.position,n=g.attributes.normal,c=q.vertexColors&&g.attributes.color,b=P.length/3,W=o.matrixWorld,R=new T.Matrix3().getNormalMatrix(W),flip=(W.determinant()<0)!==(q.side===T.BackSide);if(!n){left.push(o);return}
   for(let i=0;i<p.count;i++){V.fromBufferAttribute(p,i).applyMatrix4(W);P.push(V.x,V.y,V.z);V.fromBufferAttribute(n,i).applyMatrix3(R).normalize();N.push(V.x,V.y,V.z);C.copy(q.color);if(c)C.multiply(new T.Color(c.getX(i),c.getY(i),c.getZ(i)));K.push(C.r,C.g,C.b)}
   const x=g.index?g.index.array:[...Array(p.count).keys()];for(let i=0;i<x.length;i+=3)flip?I.push(b+x[i],b+x[i+2],b+x[i+1]):I.push(b+x[i],b+x[i+1],b+x[i+2])});for(const o of left){const W=o.matrixWorld.clone();o.parent.remove(o);W.decompose(o.position,o.quaternion,o.scale);world.add(o)}},
  mesh(shadow=true){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("color",new T.Float32BufferAttribute(K,3));g.setIndex(I);const m=new T.Mesh(g,paint());m.castShadow=m.receiveShadow=shadow;if(line.length){const e=new T.BufferGeometry();e.attributes={position:g.attributes.position,normal:g.attributes.normal,outn:new T.Float32BufferAttribute(TOY.ways(P,N),3)};e.setIndex(line);m.add(TOY.outline(e,"out"))}return m}};return k}
let mat_=null;const paint=()=>mat_||(mat_=new T.MeshLambertMaterial({vertexColors:true}));
// light falling out through the door, fading with the distance
function doorLight(){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute([-.85,.02,4.2,.85,.02,4.2,-1.35,.02,6.2,1.35,.02,6.2],3));g.setAttribute("color",new T.Float32BufferAttribute([1,.72,.36,1,.72,.36,0,0,0,0,0,0],3));g.setIndex([0,2,1,1,2,3]);const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false,fog:false}));world.add(m)}
// a rug with a border, a line of thread, a diamond in the middle and fringes at both ends
function rug(k,x,z,w,d,[edge,body,line,mark]){k.box(w,.05,d,x,.02,z,edge);k.box(w-.16,.05,d-.16,x,.025,z,line);k.box(w-.24,.05,d-.24,x,.03,z,body);k.box(d*.42,.05,d*.42,x,.034,z,line,0,PI/4);k.box(d*.34,.05,d*.34,x,.038,z,mark,0,PI/4);for(const s of[-1,1]){k.box(d*.17,.05,d*.17,x+s*w*.31,.034,z,line,0,PI/4);for(let i=0;i<Math.round(d/.1);i++)k.box(.09,.015,.035,x+s*(w/2+.04),.008,z-d/2+.06+i*(d-.12)/(Math.round(d/.1)-1),line)}}
// a pot with a rim, earth in it and one of the bushes from outside
function plant(k,x,z,look,c,[lo,hi]=[c,c]){k.tube(.27,.19,.42,x,.21,z,c);k.tube(.31,.29,.1,x,.44,z,hi);k.tube(.25,.25,.02,x,.49,z,0x3a2a2c);k.tube(.23,.21,.05,x,.03,z,lo);NATURE.set("bush",look,x,z,.62,x*2+z,0,{y:.44})}
const barrel=(k,x,z,w,hoop,{lid=true,s=1}={})=>{k.tube(.3*s,.25*s,.4*s,x,.2*s,z,w);k.tube(.25*s,.3*s,.4*s,x,.6*s,z,w,{top:0x2c1c1a});for(const[y,r]of[[.1,.275],[.4,.312],[.7,.278]])k.tube(r*s,r*s,.055*s,x,y*s,z,hoop,{n:12});if(lid)k.tube(.23*s,.23*s,.03,x,.8*s,z,0x9a6a40)};
// planks, a frame and a brace, open at the top if something lies in it
function crate(k,x,z,s,r,open){const at=(w,h,d,dx,y,dz,c,rz=0,top)=>{const a=sin(r),b=cos(r);k.box(w,h,d,x+dx*b+dz*a,y,z-dx*a+dz*b,c,0,r,rz,top)},A=0x8a5f44,B=0x6b4634,H=s/2,t=.07*s;at(s*.94,s*.94,s*.94,0,H,0,A,0,open?0x3a2620:0x9a6d4e);for(const p of[-1,1])for(const q of[-1,1]){at(t*1.6,s,t*1.6,p*(H-t*.7),H,q*(H-t*.7),B);}
 for(const y of[t*.7,s-t*.7])for(const q of[-1,1]){at(s,t*1.4,t*1.2,0,y,q*(H-t*.45),B);at(t*1.2,t*1.4,s,q*(H-t*.45),y,0,B)}at(s*1.1,t*1.2,t*.7,0,H,H-t*.2,B,.72);at(.05,.05,.02,-H+t*.8,s-t*.7,H+.01,0xd9a441);at(.05,.05,.02,H-t*.8,s-t*.7,H+.01,0xd9a441)}
const sack=(k,x,z,s,c,tie)=>{k.ball(.3*s,x,.24*s,z,c,.86);k.tube(.09*s,.15*s,.14*s,x,.52*s,z,c);k.tube(.1*s,.1*s,.04*s,x,.5*s,z,tie);k.tube(.15*s,.08*s,.09*s,x,.62*s,z,c,{top:tie})};
// panels along the foot of the walls, posts between them and a rail on top
function walls(k,low,rail,post){for(const s of[-1,1]){k.box(.05,.62,8,s*4.98,.33,.1,low);k.box(.1,.07,8.2,s*4.97,.67,.1,rail);k.box(.09,.1,8.2,s*4.97,.05,.1,rail);for(let i=0;i<5;i++){k.box(.14,2.9,.26,s*4.96,1.5,-3.85+i*1.94,post);k.box(.2,.12,.34,s*4.95,2.9,-3.85+i*1.94,rail);k.box(.2,.14,.34,s*4.95,.07,-3.85+i*1.94,rail);if(i<4)k.box(.04,.4,1.44,s*4.95,.34,-2.88+i*1.94,rail),k.box(.05,.32,1.34,s*4.95,.34,-2.88+i*1.94,low)}}
 k.box(10,.62,.05,0,.33,-3.98,low);k.box(10,.07,.1,0,.67,-3.96,rail);for(const x of[-4.85,-2.45,2.45,4.85]){k.box(.26,2.9,.14,x,1.5,-3.95,post);k.box(.36,.12,.22,x,2.9,-3.93,rail)}
 // sills and drapes at the two windows
 for(const s of[-1,1]){k.box(1.12,.07,.24,s*3.6,1.17,-3.9,rail);k.box(1.2,.06,.08,s*3.6,2.42,-3.84,0xb5863b);for(const q of[-1,1]){k.ball(.05,s*3.6+q*.62,2.42,-3.84,0xe0b04a);k.tube(.15,.11,.7,s*3.6+q*.42,2.06,-3.84,0x7a3350,{n:6});k.tube(.11,.17,.5,s*3.6+q*.46,1.48,-3.84,0x8f4160,{n:6});k.box(.2,.05,.2,s*3.6+q*.44,1.73,-3.84,0xe0b04a)}}
 // the two posts by the way out, and a mat
 for(const s of[-1,1]){k.box(.38,.14,.46,s*1.15,.07,4.15,rail);k.box(.38,.08,.46,s*1.15,1.1,4.15,rail)}rug(k,0,3.45,1.6,.86,[0x7a3350,0x9a4a62,0xe0b04a,0xb55a74]);doorLight()}
const coins=(k,x,y,z,n)=>{for(let i=0;i<n;i++)k.tube(.062,.062,.028,x+sin(i*2.3+x*9)*.008,y+.016+i*.03,z+cos(i*3.1)*.008,i%2?0xffc857:0xe8a93a,{n:9})},ingot=(k,x,y,z,r=0)=>{const g=.16;k.box(.36,.05,g,x,y+.025,z,0xd99a2e,0,r);k.box(.32,.05,g*.82,x,y+.075,z,0xffc857,0,r);k.box(.27,.03,g*.62,x,y+.112,z,0xffe08a,0,r)};
// ---------- the bank ----------
function bank(solid){const k=kit(),st=0x6a6490,lo=0x4a4570,br=0xb5863b,gold=0xffc857;walls(k,0x4c4774,0x7c76a8,0x625c8e);
 // the counter: a plinth, a brass rail along the foot, and the cage with a bar for every hand's breadth
 k.box(6.5,.12,.7,0,.06,-1.2,lo);k.tube(.035,.035,6.2,0,.2,-.78,br,{rz:PI/2,n:8});for(let i=0;i<5;i++)k.box(.06,.08,.1,(i-2)*1.45,.2,-.82,br);k.box(6.72,.05,.9,0,1.02,-1.2,0xb0aad6);
 for(const s of[-1,1]){for(const x of[.92,2.98]){k.tube(.05,.06,1.1,s*x,1.58,-1.2,br);k.ball(.09,s*x,2.24,-1.2,gold);k.tube(.09,.1,.07,s*x,1.08,-1.2,gold)}k.box(2.14,.09,.12,s*1.95,2.13,-1.2,br);k.box(2.06,.05,.09,s*1.95,1.86,-1.2,br);if(s<0)for(let i=0;i<9;i++)k.tube(.018,.018,.8,s*1.95+(i-4)*.21,1.46,-1.2,0xd9a441,{n:5});for(let i=0;i<5;i++)k.ball(.035,s*1.95+(i-2)*.42,1.995,-1.2,gold)}
 // what is on it: scales, coins, the ledger and a bell
 {const x=.38,z=-1;k.box(.42,.05,.3,x,1.07,z,0x6b2c44,0,.12);k.box(.19,.02,.26,x-.1,1.1,z,0xf1e6d0,0,.12,.06);k.box(.19,.02,.26,x+.1,1.1,z,0xf1e6d0,0,.12,-.06);for(let i=0;i<4;i++){k.box(.12,.006,.012,x-.1,1.116,z-.08+i*.05,0x7a6a78,0,.12,.06);k.box(.12,.006,.012,x+.1,1.116,z-.08+i*.05,0x7a6a78,0,.12,-.06)}}
 k.tube(.1,.12,.03,-.42,1.06,-.98,br);k.ball(.09,-.42,1.1,-.98,gold,.8);k.ball(.025,-.42,1.19,-.98,0xffe08a);coins(k,-.72,1.045,-.95,5);coins(k,-.62,1.045,-1.1,3);coins(k,2.75,1.045,-.98,6);coins(k,2.62,1.045,-1.05,3);coins(k,2.84,1.045,-1.12,2);
 // the strongroom: a round door in a stone arch, bolts all round and a wheel to turn
 k.box(2.9,2.6,.16,0,1.36,-3.93,lo);k.box(2.6,.14,.3,0,2.68,-3.88,st);for(const s of[-1,1])k.box(.26,2.6,.3,s*1.32,1.36,-3.88,st);const z=-3.72,O={rx:PI/2};k.tube(1.12,1.18,.2,0,1.42,z-.06,0x4c546c,{...O,n:24});k.tube(1,1.04,.2,0,1.42,z+.03,0x8f9ab2,{...O,n:24});k.tube(.76,.8,.12,0,1.42,z+.13,0x6b7690,{...O,n:24});k.tube(.62,.64,.08,0,1.42,z+.19,0xaab4c8,{...O,n:24});
 for(let i=0;i<14;i++){const a=i/14*PI*2;k.tube(.055,.06,.08,sin(a)*.9,1.42+cos(a)*.9,z+.16,0xd5dcea,{...O,n:6})}for(const y of[.85,2])k.box(.3,.26,.24,-1.12,y,z+.06,0x59627a);for(const y of[1.05,1.42,1.8])k.tube(.06,.06,.34,1.1,y,z+.04,0xd5dcea,{rz:PI/2,n:8});
 k.ring(.42,.045,0,1.42,z+.36,gold);for(let i=0;i<5;i++){const a=i/5*PI*2;k.box(.05,.44,.05,sin(a)*.22,1.42+cos(a)*.22,z+.34,0xd9a441,0,0,-a);k.ball(.07,sin(a)*.47,1.42+cos(a)*.47,z+.36,gold)}k.tube(.1,.12,.16,0,1.42,z+.32,br,O);
 // gold behind the counter: ingots in a stack, and sacks that have had too much
 for(const s of[-1,1]){const x=s*2.05;k.box(1.15,.12,.62,x,.06,-3.3,0x5a3a2a);for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)for(const d of[-.12,.14])ingot(k,x+(i-(2-j)/2)*.38,.12+j*.13,-3.3+d);sack(k,s*2.98,-3.25,.9,0xc9a878,0xe0b04a);coins(k,s*2.8,0,-2.92,4);coins(k,s*2.95,0,-2.82,2)}
 // two safes in the corners, long seats along the walls, plants by the door
 for(const s of[-1,1]){const x=s*4.45,q=-2.85,D=0x3c465c,L=0x59657f;k.box(.78,.92,.7,x,.54,q,D);for(const a of[-1,1])for(const b of[-1,1])k.ball(.07,x+a*.3,.06,q+b*.26,br);k.box(.64,.76,.05,x,.54,q+.36,L);k.box(.54,.66,.04,x,.54,q+.39,D);k.tube(.13,.14,.06,x-.06,.6,q+.43,0xd5dcea,{rx:PI/2,n:14});k.tube(.05,.05,.09,x-.06,.6,q+.45,gold,{rx:PI/2,n:8});k.box(.05,.2,.05,x+.18,.58,q+.44,gold);k.box(.84,.05,.76,x,1.02,q,L);if(s>0){ingot(k,x-.12,1.045,q-.05,.3);ingot(k,x+.2,1.045,q+.1,-.5)}else{k.box(.42,.09,.3,x,1.09,q,0x6b2c44,0,.2);k.box(.38,.08,.27,x+.02,1.18,q,0x3f6f7a,0,-.1);k.box(.32,.07,.24,x-.02,1.25,q,0xb5863b,0,.3)}solid(x,q,.42,.38);
  const X=s*4.62,Z=1.05,W=0x4a2f38,F=0x7a4f92,G=0x8f62aa;k.box(.56,.12,1.9,X,.3,Z,W);for(const a of[-.82,.82]){k.box(.5,.26,.12,X,.13,Z+a,W);k.box(.56,.36,.12,X,.5,Z+a*1.13,W);k.ball(.08,X-s*.22,.7,Z+a*1.13,br)}k.box(.12,.74,1.9,X+s*.27,.66,Z,W);for(const a of[-.44,.44]){k.box(.44,.12,.84,X-s*.02,.41,Z+a,F,0,0,0,G);k.box(.09,.4,.8,X+s*.18,.7,Z+a,F,0,0,s*-.1);k.ball(.03,X-s*.04,.475,Z+a,br);k.ball(.03,X+s*.13,.7,Z+a,br)}solid(X,Z,.32,1.02);
  plant(k,s*4.4,3.3,"red",0xb0683e,[0x7a4228,0xc9804e]);solid(s*4.4,3.3,.3,.3);
  // a banner with a coin on it
  k.box(.62,.06,.06,s*1.92,2.62,-3.84,br);k.box(.5,1.25,.04,s*1.92,1.98,-3.84,0x4a4f96);k.box(.42,1.2,.045,s*1.92,1.98,-3.84,0x5f66b8);for(const q of[-1,1])k.box(.25,.18,.04,s*1.92+q*.125,1.32,-3.84,0x4a4f96,0,0,q*.62);k.tube(.14,.14,.05,s*1.92,2.05,-3.82,gold,{rx:PI/2,n:14});k.box(.07,.12,.06,s*1.92,2.05,-3.8,0xd9952e)}
 rug(k,0,.95,2.7,1.5,[0x34396f,0x4d54a4,gold,0x7a83d8]);world.add(k.mesh())}
// ---------- the shop ----------
function shop(solid){const k=kit(),A=0x7a4f34,B=0x5a3828,L=0x9a6a42,br=0xb5863b;walls(k,0x5a4a60,0x8a6f5e,0x6b5348);
 k.box(6.5,.12,.7,0,.06,-1.2,B);k.box(6.72,.05,.9,0,1.02,-1.2,0xb58350);for(let i=0;i<7;i++)k.box(.1,.8,.06,(i-3)*1.05,.5,-.87,B);
 // a big set of shelves: bottles with colour in them, books, jars and rolled cloth
 {const z=-3.72,R=seeded(77);R();R();for(const x of[-2.35,0,2.35])k.box(.12,2.5,.42,x,1.25,z,B);k.box(4.95,.14,.5,0,2.55,z,L);k.box(4.7,2.4,.05,0,1.25,-3.93,0x4a3038);for(const y of[.5,1.12,1.76])k.box(4.6,.07,.42,0,y,z,L);
  const bottle=(x,y,c,t)=>{if(t){k.tube(.07,.09,.16,x,y+.08,z+.06,c,{n:8});k.tube(.035,.06,.05,x,y+.185,z+.06,c,{n:8})}else{k.ball(.095,x,y+.09,z+.06,c);k.tube(.035,.045,.08,x,y+.2,z+.06,c,{n:8})}k.tube(.04,.04,.05,x,y+.25,z+.06,0xb98552,{n:6});k.box(.03,.06,.01,x-.035,y+.11,z+.16,0xffffff)},HUE=[0xff5d7a,0x5fe08a,0xffc857,0xb78bff,0x5fd8e8,0xff9a5a];
  for(const[y,f]of[[1.795,0],[1.155,1],[.535,2]])for(const s of[-1,1]){let x=s<0?-2.2:.16,end=s<0?-.16:2.2;while(x<end){const q=R();if(f===0||f===1&&s>0&&q<.6){bottle(x+.1,y,HUE[R()*6|0],R()<.5);x+=.225}
    else if(f===1){const n=3+(R()*3|0);for(let i=0;i<n&&x<end;i++){const h=.26+R()*.14,w=.055+R()*.035;k.box(w,h,.24,x+w/2,y+h/2,z+.03,[0x9a4a62,0x3f7a78,0x5f66b8,0xb5863b,0x6b8a4a][R()*5|0],0,0,i===n-1?-.16:0);k.box(w+.004,.03,.242,x+w/2,y+h*.72,z+.032,0xe8d6a8,0,0,i===n-1?-.16:0);x+=w+.008}x+=.1}
    else if(q<.5){const c=[0x9a4a62,0x5f66b8,0x3f8a78,0xc9a24a][R()*4|0];for(const[a,b]of[[0,0],[.17,0],[.085,.15]])k.tube(.082,.082,.34,x+.1+a,y+.085+b,z+.04,c,{rx:PI/2,n:9,top:c});x+=.42}
    else{k.tube(.11,.12,.22,x+.12,y+.11,z+.04,0xd9cdb8,{n:9});k.tube(.125,.125,.05,x+.12,y+.24,z+.04,0x7a4f34,{n:9});x+=.29}}}}
 // little flags along the top of the wall
 for(let i=0;i<17;i++){const x=-4.4+i*.55,y=2.86-sin(i/16*PI*2)**2*.16;k.tube(.13,.001,.24,x,y-.12,-3.76,[0xff8a5a,0x5fd8c0,0xffc857,0xb78bff][i%4],{n:3,ry:PI});k.box(.57,.02,.02,x+.27,y+.01,-3.76,0xe8dcc8)}
 // on the counter: cushions for the goods, coins, a lamp of herbs
 for(const x of[-2.7,-2,-1.4,1.4,2,2.7]){k.box(.44,.06,.4,x,1.07,-1.1,0x7a3350,0,0,0,0x9a4a62);for(const a of[-1,1])k.ball(.03,x+a*.21,1.07,-.91,br)}coins(k,.5,1.045,-1,4);coins(k,.62,1.045,-1.1,2);k.box(.3,.03,.22,-.55,1.06,-1.02,0xf1e6d0,0,.25);k.tube(.05,.06,.09,-.82,1.09,-1.1,0x2c2740,{n:8});k.box(.015,.24,.03,-.8,1.22,-1.1,0xf4f8ff,.2,0,-.35);
 // left: barrels, one of apples and one of blades. Right: the weapons on the wall and crates of fruit
 barrel(k,-4.5,.35,A,0x3f4658);barrel(k,-4.5,1.15,A,0x3f4658,{lid:false});barrel(k,-3.92,.72,0x8a5a3a,0x3f4658,{lid:false,s:.86});for(let i=0;i<9;i++){const a=i*2.4,r=i?.13+.03*(i%3):0;k.ball(.09,-3.92+cos(a)*r,.7+(i<4?.05:0),.72+sin(a)*r,i%4===3?0xb8d84a:0xe8434e);}
 for(const[a,h,c]of[[.3,1.25,0xd5dcea],[1.9,1.15,0xcfd6e6],[3.4,1.3,0xe0a05a],[5,1.2,0xd5dcea]]){const x=-4.5+cos(a)*.13,z=1.15+sin(a)*.13;k.box(.05,.62,.02,x,.62,z,c,sin(a)*.16,0,-cos(a)*.16);k.box(.22,.05,.06,x+cos(a)*.05,.94,z+sin(a)*.05,br,0,a);k.box(.05,.2,.05,x+cos(a)*.07,1.05,z+sin(a)*.07,0x5a3828,sin(a)*.16,0,-cos(a)*.16);k.ball(.045,x+cos(a)*.09,1.17,z+sin(a)*.09,br)}
 solid(-4.35,.75,.5,.75);crate(k,-4.4,2.8,.74,.2);crate(k,-3.68,3.3,.52,-.25,true);k.ball(.13,-4.48,.86,2.72,0xd8a24a,.8);sack(k,-4.3,-2.9,1.05,0xb79a72,0x8a4a5a);sack(k,-3.75,-3.2,.8,0xc9ad84,0x3f7a78);
 for(let i=0;i<5;i++)k.ball(.1,-3.68+cos(i*1.3)*.12,.54,3.3+sin(i*1.3)*.12,[0xffa23a,0xff8a2a][i%2]);solid(-4.2,3,.62,.5);solid(-4.1,-3,.55,.4);
 crate(k,4.4,2.95,.74,-.15,true);for(let i=0;i<8;i++){const a=i*2.4,r=i?.2:0;k.ball(.115,4.4+cos(a)*r,.77+(i<3?.07:0),2.95+sin(a)*r,[0xffc857,0x7dcf6a,0xff5d5d][i%3])}crate(k,4.45,-2.85,.74,.12);crate(k,4.42,-2.9,.5,-.3);solid(4.4,2.95,.4,.4);solid(4.45,-2.85,.4,.4);k.box(.5,.05,.4,4.45,.77,-2.85,0x3f8a78,0,.3);k.box(.42,.05,.34,4.45,.82,-2.85,0x9a4a62,0,.1);
 // the rack: two rails and the real thing hanging on it
 k.box(.08,1.5,2.2,4.93,1.45,.9,0x4a3038);for(const y of[.98,1.9])k.box(.14,.1,2.3,4.86,y,.9,L);for(const z of[-.24,2.04])k.box(.18,1.6,.12,4.86,1.45,z,B);k.box(.5,.1,2.3,4.7,.3,.9,L);for(const z of[-.15,1.95])k.box(.46,.3,.1,4.7,.15,z,B);solid(4.75,.9,.28,1.2);
 for(const[i,w]of["sword2","bow2","crossbow","sword"].entries()){const m=makeWeapon(w,0x7ff5e0),z=.05+i*.58,g=new T.Group();if(!m)continue;const blade=w.startsWith("sword");m.position.set(0,0,0);m.rotation.set(blade?PI/2:0,0,0);g.add(m);g.position.set(4.74,blade?1.95:1.42,z);g.rotation.y=-PI/2;k.model(g)}
 ["gel","iron","potion","cloth","coin","amber"].forEach((q,i)=>{const m=itemModel(q);m.scale.setScalar(.85);m.position.set([-2.7,-2,-1.4,1.4,2,2.7][i],1.2,-1.1);m.rotation.y=.3;k.model(m)});
 for(const[x,z]of[[4.5,.1],[4.55,.75],[4.5,1.45]]){k.tube(.16,.14,.12,x,.41,z,0x5a6a86,{n:9});k.ball(.13,x,.5,z,[0xaab4c8,0xd99a5a,0x8fd8ff][z*2|0],.9)}
 plant(k,3.55,3.45,"cloud",0x3f7a78,[0x2c5a5a,0x5fa8a0]);solid(3.55,3.45,.28,.28);rug(k,0,1,2.7,1.6,[0x24564c,0x348070,0xf0d48a,0x5fb8a4]);world.add(k.mesh())}
return{bank,shop,kit}})();
