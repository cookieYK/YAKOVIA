// Your house: a real building in the yard that grows in five steps, with rooms inside to furnish and things in them to use
"use strict";
window.HOUSE=(()=>{const{sin,cos,min,max,floor,round,abs,hypot,atan2,random,PI}=Math,any=l=>l[random()*l.length|0],mix=(a,b,k)=>a+(b-a)*k,clamp=(v,a,b)=>max(a,min(b,v));
// ---------- the five steps, and the room each one adds ----------
const STAGE=[{name:"Cabin",lv:1,cost:{},adds:"hall",say:"One warm room with a fire. It comes with the land."},
 {name:"Cottage",lv:4,cost:{wood:40,stone:30,cloth:8},adds:"bed",say:"Plaster walls and a tiled roof. Adds a bedroom."},
 {name:"House",lv:8,cost:{wood:80,stone:80,bar:10},adds:"work",say:"A stone wing with a big chimney. Adds a workshop."},
 {name:"Manor",lv:13,cost:{wood:140,stone:140,bar:25,core:2},adds:"trophy",say:"A second floor and a tower. Adds a trophy hall."},
 {name:"Grand manor",lv:19,cost:{wood:200,stone:200,bar:40,crystal:6,core:4},adds:"garden",say:"Gold on the roofs and a glasshouse. Adds a garden room."}];
// rooms run west to east in one long row, so you always look in from the open side. a: first and last square
const ROOM={garden:{name:"Garden room",a:[0,8],st:4,w:"glass",f:"slate"},bed:{name:"Bedroom",a:[8,15],st:1,w:"cream",f:"oak"},hall:{name:"Hall",a:[15,25],st:0,w:"log",f:"oak"},work:{name:"Workshop",a:[25,32],st:2,w:"stone",f:"slate"},trophy:{name:"Trophy hall",a:[32,40],st:3,w:"royal",f:"checker"}},ROW=["garden","bed","hall","work","trophy"];
const GX_=-20,DEEP=8,TOP=3,DOOR=[3,5]; // the doorways between rooms are on rows 3 and 4
const stage=()=>home?home.stage||0:0,openR=(k,n=stage())=>ROOM[k].st<=n,roomAt=x=>ROW.find(k=>x>=ROOM[k].a[0]&&x<ROOM[k].a[1]),hereR=()=>P?roomAt(floor(P.m.position.x-GX_))||"hall":"hall";
const span_=(n=stage())=>{const l=ROW.filter(k=>openR(k,n));return[GX_+ROOM[l[0]].a[0],GX_+ROOM[l[l.length-1]].a[1]]};
// windows take up two squares of the back wall each
const WINDOWS={hall:[1,7],bed:[3],work:[1]},windowAt=x=>{const k=roomAt(x);return k==="garden"||(WINDOWS[k]||[]).some(o=>x===ROOM[k].a[0]+o||x===ROOM[k].a[0]+o+1)};
// is there a wall right behind this square, when you face away from it
const wallBehind=(x,y,r)=>{r%=4;if(r===0)return y===0;if(r===2)return false;const o=r===1?x-1:x+1;return roomAt(o)!==roomAt(x)&&!(y>=DOOR[0]&&y<DOOR[1]&&openR(roomAt(o)||"hall"))};
// ---------- what the house covers in the yard ----------
const COVER=[[[7,13,18,22],[9,11,22,23],[7,8,22,23]],[[3,7,18,22]],[[13,17,18,22]],[[16,19,18,22]],[[0,3,18,22]]];
const under=(x,y,n=stage())=>COVER.slice(0,n+1).some(l=>l.some(([a,b,c,d])=>x>=a&&x<b&&y>=c&&y<d));
const SIGN=[-2.5,-5.45],DOORZ=-6;
function solids(n=stage()){const s=[[-3.1,3.1,-10.1,-5.95,Infinity],[SIGN[0]-.3,SIGN[0]+.3,SIGN[1]-.12,SIGN[1]+.12,1.2]];if(n>0)s.push([-7.1,-3,-9.9,-6.35,Infinity],[-1.45,-1.2,-5.15,-4.9,Infinity],[1.2,1.45,-5.15,-4.9,Infinity]);if(n>1)s.push([3,7.1,-9.9,-6.35,Infinity]);if(n>2)s.push([6.1,9.1,-10.1,-7,Infinity]);if(n>3)s.push([-9.7,-7,-9.9,-6.6,Infinity]);return s}
// ---------- many boxes, one shape ----------
let brick=null,pane=null;const boxG=()=>boxG.g||(boxG.g=new THREE.BoxGeometry(1,1,1).toNonIndexed());
function recorder(){const l=[],o=new THREE.Object3D();return{l,b(w,h,d,x,y,z,c,glow=0,rx=0,ry=0,rz=0){o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,d);o.updateMatrix();l.push([o.matrix.clone(),glow?String(c):c])}}}
function fused(l){apart(l);const g=new THREE.Group(),S=boxG(),sp=S.attributes.position,sn=S.attributes.normal,v=new THREE.Vector3(),q=new THREE.Color(),nm=new THREE.Matrix3();brick=brick||seeThrough(new THREE.MeshLambertMaterial({vertexColors:true}));pane=pane||seeThrough(new THREE.MeshBasicMaterial({vertexColors:true}));
 for(const lit of[0,1]){const L=l.filter(e=>(typeof e[1]==="string")==!!lit);if(!L.length)continue;const n=sp.count*L.length,A=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3);let i=0;for(const[m,c]of L){q.set(+c);nm.getNormalMatrix(m);for(let j=0;j<sp.count;j++,i+=3){v.fromBufferAttribute(sp,j).applyMatrix4(m).toArray(A,i);v.fromBufferAttribute(sn,j).applyMatrix3(nm).normalize().toArray(N,i);q.toArray(K,i)}}
  const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.BufferAttribute(A,3));G.setAttribute("normal",new THREE.BufferAttribute(N,3));G.setAttribute("color",new THREE.BufferAttribute(K,3));const m=new THREE.Mesh(G,lit?pane:brick);m.userData.glow=1;if(!lit)m.castShadow=m.receiveShadow=true;g.add(m)}return g}
const toss=g=>{if(!g)return;if(g.parent)g.parent.remove(g);g.traverse(o=>{if(o.geometry&&o.geometry!==boxG())o.geometry.dispose()})};
// ---------- the outside ----------
const INK=0x3a2a3c,GOLD=0xffc857,shade=(c,k)=>new THREE.Color(c).multiplyScalar(k).getHex();
function outside(n,b){const R=seeded(77+n),roof=n?0x23707c:0x64505e,roof2=n?0x1b5866:0x51404f,plast=0xd9c6a4,fine=n>3;
 const logs=(x0,x1,z0,z1,y0,h)=>{const N=round(h/.3),w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;b(w-.16,h,d-.16,x,y0+h/2,z,0x5e3f28);for(let i=0;i<N;i++){const y=y0+.15+i*h/N,c=[0x9a6a40,0x8a5c36,0xa67548][(i*2+n)%3];b(w+(i%2?.24:0),h/N-.03,.14,x,y,z1,c);b(w+(i%2?.24:0),h/N-.03,.14,x,y,z0,c);b(.14,h/N-.03,d+(i%2?0:.24),x0,y,z,c);b(.14,h/N-.03,d+(i%2?0:.24),x1,y,z,c)}};
 const stones=(x0,x1,z0,z1,y0,h,C=[0x767099,0x6a648e,0x827ca6])=>{const w=x1-x0,d=z1-z0;b(w,h,d,(x0+x1)/2,y0+h/2,(z0+z1)/2,0x5b5580);for(let y=y0+.2,i=0;y<y0+h-.1;y+=.42,i++)for(const[a0,a1,at,side]of[[x0,x1,z1,0],[x0,x1,z0,0],[z0,z1,x0,1],[z0,z1,x1,1]]){let a=a0-(i%2?.3:0);while(a<a1){const l=.62+R()*.4,p=max(a,a0),q=min(a+l,a1);if(q-p>.2)side?b(.1,.38,q-p-.04,at,y,(p+q)/2,C[R()*3|0]):b(q-p-.04,.38,.1,(p+q)/2,y,at,C[R()*3|0]);a+=l}}};
 const timber=(x0,x1,z0,z1,y0,h,c=plast)=>{const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;b(w,h,d,x,y0+h/2,z,c);for(const X of[x0+.07,x1-.07])for(const Z of[z0+.07,z1-.07])b(.2,h,.2,X,y0+h/2,Z,INK);for(const y of[y0+.06,y0+h-.08]){for(const Z of[z0,z1])b(w,.16,.1,x,y,Z,INK);for(const X of[x0,x1])b(.1,.16,d,X,y,z,INK)}for(const s of[-1,1]){b(.1,h*.5,.06,x+s*(w/2-.42),y0+h*.72,z1+.02,INK,0,0,0,s*.62);b(.1,h*.5,.06,x+s*(w/2-.42),y0+h*.72,z0-.02,INK,0,0,0,s*.62)}};
 const foot=(x0,x1,z0,z1)=>{b(x1-x0+.3,.36,z1-z0+.3,(x0+x1)/2,.18,(z0+z1)/2,0x4d4870);b(x1-x0+.4,.1,z1-z0+.4,(x0+x1)/2,.36,(z0+z1)/2,0x6a6490)};
 // a roof that steps in to a ridge running east to west, or, with z set, north to south
 const roofX=(x0,x1,z0,z1,y,o={})=>{const d=z1-z0+.8,N=max(4,round(d/.44)),w=x1-x0+.7,x=(x0+x1)/2,z=(z0+z1)/2;for(let i=0;i<N;i++){const dd=d*(1-i/N);b(w-.06,.27,dd-.1,x,y+.12+i*.25,z,roof2);if(i<N-1)for(const s of[-1,1]){let a=x-w/2-(i%2?.35:0);while(a<x+w/2-.05){const l=.62+R()*.3,p=max(a,x-w/2),q=min(a+l,x+w/2);if(q-p>.08)b(q-p-.03,.25+R()*.03,.24,(p+q)/2,y+.11+i*.25,z+s*(dd/2-.1),shade([roof,roof2,roof][R()*3|0],.92+R()*.18));a+=l}}}b(w+.12,.16,.3,x,y+.14+N*.25,z,fine?GOLD:shade(roof2,.8));for(const s of[-1,1]){b(.12,.14,d+.06,x+s*(w/2),y+.06,z,fine?GOLD:INK);if(fine)b(.22,.34,.22,x+s*w/2,y+.36+N*.25,z,GOLD)}return y+N*.25};
 const gable=(x,w,z0,z1,y)=>{const N=max(3,round(w/.44));for(let i=0;i<N;i++)b(w*(1-i/N)+.1,.26,z1-z0,x,y+.12+i*.25,(z0+z1)/2,i%2?roof:roof2);for(let i=0;i<N-1;i++)b(w*(1-i/N)-.34,.25,.06,x,y+.12+i*.25,z1+.02,n?plast:0x8a5c36);b(.18,.24,.08,x,y+.12+(N-1)*.25,z1+.03,GOLD)};
 const lite=(X,y,Z,W=.8,H=.78,side=0,box=1)=>{const f=side||1,F=(a,h,t,u,v,out,c,l)=>side?b(t,h,a,X+f*out,y+v,Z+u,c,l):b(a,h,t,X+u,y+v,Z+out,c,l);F(W+.22,H+.22,.08,0,0,.02,INK);F(W,H,.08,0,0,.05,0xffd27a,1);F(.07,H,.05,0,0,.1,INK);F(W,.07,.05,0,0,.1,INK);if(n)for(const s of[-1,1])F(.24,H+.12,.07,s*(W/2+.24),0,.05,roof);if(box){F(W+.3,.16,.26,0,-H/2-.16,.14,0x6b4632);for(let i=0;i<4;i++)F(.17,.17,.17,-W/2+.1+i*(W-.2)/3,-H/2-.02,.16,[0xff9ad8,0x5f8f5a,0xffe27a,0xc79bff][(i+n)%4])}};
 const back=(X,y,Z,W=.8)=>{b(W+.22,1,.08,X,y,Z-.02,INK);b(W,.78,.08,X,y,Z-.05,0xffd27a,1);b(.07,.78,.05,X,y,Z-.1,INK);b(W,.07,.05,X,y,Z-.1,INK)};
 const stack=(x,z,y0,top,w,hot)=>{b(w,top-y0,w,x,(y0+top)/2,z,0x6a6490);for(let i=0;i<4;i++)b(w+.05,.2,w+.05,x,y0+.3+i*(top-y0-.4)/3.6,z,[0x7a74a0,0x5d5784][i%2]);b(w+.2,.18,w+.2,x,top,z,0x4d4870);b(w*.55,.1,w*.55,x,top+.1,z,hot,1)};
 // the hall
 const H=n>2?4.5:n?2.35:2.1;foot(-3,3,-10,-6);if(!n)logs(-3,3,-10,-6,.4,H);else{if(n>2){stones(-3,3,-10,-6,.4,2.2);timber(-3.12,3.12,-10.12,-5.88,2.6,H-2.2)}else timber(-3,3,-10,-6,.4,H)}
 const T=roofX(-3,3,-10,-6,.4+H);stack(1.95,-8.6,.4+H,T+.9,.62,0xff9a4a);
 for(const s of[-1,1]){lite(s*2.05,1.5,-6);back(s*1.6,1.5,-10)}
 if(n>2){for(const s of[-1,1])lite(s*2.05,3.75,-5.88);for(const X of[-1.6,1.6])back(X,3.75,-10.12);
  // the balcony over the door
  b(2.1,.12,.8,0,2.72,-5.5,0x6b4632);for(let i=0;i<7;i++)b(.09,.5,.09,-.93+i*.31,3,-5.16,INK);b(2.1,.1,.12,0,3.28,-5.16,fine?GOLD:0x8a5a33);b(.95,1.3,.1,0,3.5,-5.84,INK);b(.74,1.14,.1,0,3.46,-5.81,0xffd27a,1);b(.07,1.14,.05,0,3.46,-5.74,INK)}
 if(!n){gable(0,3,-8,-5.72,.4+H-.05);b(.62,.62,.08,0,.4+H+.5,-5.66,INK);b(.44,.44,.08,0,.4+H+.5,-5.63,0xffd27a,1);b(.06,.44,.05,0,.4+H+.5,-5.57,INK);b(.44,.06,.05,0,.4+H+.5,-5.57,INK)}if(n>1)gable(0,2.5,-7.2,-5.78,.4+H-.05),b(.5,.5,.08,0,.4+H+.42,-5.72,INK),b(.36,.36,.08,0,.4+H+.42,-5.69,0xffd27a,1);
 // the front door
 b(1.36,2.02,.14,0,1.36,-5.98,INK);b(1.06,1.8,.14,0,1.28,-5.94,n?0x9a4a38:0x7a4f34);for(const y of[.75,1.75])b(1.06,.1,.05,0,y,-5.86,0xb5863b);b(.1,.14,.1,.34,1.2,-5.84,GOLD);b(.3,.3,.06,0,1.86,-5.87,0xffd27a,1);b(1.7,.16,.9,0,.1,-5.5,0x6a6490);b(1.3,.14,.6,0,.24,-5.66,0x7a74a0);
 for(const s of[-1,1]){b(.1,.1,.3,s*.98,2.12,-5.84,INK);b(.2,.26,.2,s*.98,1.9,-5.72,0xffd27a,1);b(.26,.07,.26,s*.98,2.07,-5.72,INK)}
 if(n>0){for(const s of[-1,1]){b(.18,2.1,.18,s*1.32,1.2,-5.02,INK);b(.28,.2,.28,s*1.32,.2,-5.02,0x6a6490)}b(3.1,.14,1.4,0,2.32,-5.35,INK);if(n<3)gable(0,2.9,-6,-4.66,2.36);else for(let i=0;i<3;i++)b(3-i*.1,.14,1.5-i*.4,0,2.42+i*.12,-5.42,i%2?roof:roof2)}
 // the bedroom wing
 if(n>0){foot(-7,-3.1,-9.8,-6.4);timber(-7,-3.1,-9.8,-6.4,.4,1.95);roofX(-7,-3.3,-9.8,-6.4,2.35);lite(-5.1,1.45,-6.4,1.1);lite(-7,1.45,-8.1,.8,.78,-1);back(-5.1,1.45,-9.8,1)}
 // the workshop, in stone
 if(n>1){foot(3.1,7,-9.8,-6.4);stones(3.1,7,-9.8,-6.4,.4,1.95);roofX(3.3,7,-9.8,-6.4,2.35);b(1.7,1.5,.1,4.9,1.15,-6.36,INK);b(1.45,1.3,.1,4.9,1.08,-6.33,0x7a4f34);for(const x of[4.55,4.9,5.25])b(.05,1.3,.04,x,1.08,-6.27,0x5a3a2a);b(1.45,.1,.06,4.9,1.4,-6.26,0x59627a);back(5,1.45,-9.8,1);stack(6.1,-9.1,2.2,5.1,.9,0xff7a3c);b(.5,.34,.3,3.55,.55,-6.05,0x59627e);b(.3,.2,.2,3.55,.3,-6.05,0x4a5270);b(.66,.14,.3,3.6,.76,-6.05,0x8d99b3)}
 // the trophy tower
 if(n>2){const x=7.6,z=-8.5;foot(6.2,9,-10,-7.1);stones(6.2,9,-10,-7.1,.4,4.9);b(3.2,.3,3.3,x,5.4,z,0x565080);for(const s of[-1,1])for(const q of[-1,0,1]){b(.5,.4,.3,x+q*1.2,5.72,z+s*1.5,0x6a6490);b(.3,.4,.5,x+s*1.45,5.72,z+q*1.2,0x6a6490)}for(let i=0;i<7;i++)b(2.5-i*.34,.34,2.5-i*.34,x,5.8+i*.33,z,i%2?roof:roof2);b(.18,.6,.18,x,8.3,z,GOLD);lite(x,1.6,-7.1,.7,.9,0,0);lite(x,4.3,-7.1,.7,.9,0,0);lite(9,4.3,z,.7,.9,1,0);back(x,3.6,-10,.8);b(.9,1.7,.06,x,2.95,-7,0x6b3b8a);b(.98,.12,.12,x,3.82,-7,INK);b(.42,.42,.06,x,3.1,-6.95,GOLD);b(.12,.12,.07,x-.1,3.14,-6.92,0x3a1f4a);b(.12,.12,.07,x+.1,3.14,-6.92,0x3a1f4a);for(const s of[-1,1])b(.3,.3,.06,x+s*.28,2.02,-7,0x6b3b8a)}
 // the glasshouse
 if(n>3){const x0=-9.6,x1=-7.12,z0=-9.7,z1=-6.7,x=(x0+x1)/2,z=(z0+z1)/2;foot(x0,x1,z0,z1);b(2.3,.2,2.8,x,.5,z,0x4a3424);b(2.42,1.5,2.94,x,1.2,z,0x5fb8a4,1);for(let i=0;i<9;i++)b(.3+R()*.3,.5+R()*.8,.12,x-1+R()*2,.9+R()*.3,z1-.02+R()*.02,[0x3f9a5a,0x57b46a,0x2f8a5a][i%3]);for(const s of[-1,1]){for(const q of[-1,-.33,.33,1])b(.1,1.7,.1,x+q*1.2,1.2,z+s*1.48,0xf1ead8);for(const q of[-.33,.33])b(.1,1.7,.1,x+s*1.23,1.2,z+q*1.48,0xf1ead8);b(2.56,.1,.12,x,1.35,z+s*1.49,0xf1ead8)}for(let i=0;i<5;i++){b(2.6-i*.02,.24,3.1*(1-i/5.4),x,2.12+i*.23,z,i%2?0x8fdccc:0x6fc8b6,1);b(2.66,.07,3.16*(1-i/5.4),x,2.02+i*.23,z,0xf1ead8)}b(2.7,.12,.2,x,3.25,z,GOLD)}
 // a sign for the builder's plans
 const[sx,sz]=SIGN;for(const s of[-1,1])b(.1,1.1,.1,sx+s*.36,.55,sz,0x6b4632);b(1,.72,.08,sx,.98,sz+.04,0x8a5a33);b(.82,.54,.05,sx,.98,sz+.09,0xf1e6c8);b(1.1,.1,.24,sx,1.4,sz+.04,roof2);b(.4,.22,.03,sx,.92,sz+.12,0x3a6ea8);b(.26,.05,.03,sx,1.06,sz+.12,0xb23a48);b(.14,.05,.03,sx,1.11,sz+.12,0xb23a48);b(.1,.14,.035,sx,.88,sz+.12,0xf1e6c8)}
let yard=null; // {g, n, t, glow, puffs}
function putOut(){const L=lobby;dropOut();const r=recorder();outside(stage(),r.b);const g=fused(r.l),n=stage();world.add(g);
 const l=[[-.98,1.9,-5.72,0xffd27a,1.4,0,.8],[.98,1.9,-5.72,0xffd27a,1.4,0,.8],[-2.05,1.5,-5.9,0xffc070,1.5,-50,.8],[2.05,1.5,-5.9,0xffc070,1.5,-50,.8]];if(n>0)l.push([-5.1,1.45,-6.3,0xffc070,1.7,-50,.8]);if(n>2)l.push([-2.05,3.75,-5.8,0xffc070,1.5,-50,.8],[2.05,3.75,-5.8,0xffc070,1.5,-50,.8],[7.6,4.3,-7,0xffc070,1.5,-50,.8]);if(n>3)l.push([-8.4,1.4,-6.6,0x7fe8d0,2,-50,.8]);const glow=LOOK.glows(l);g.add(glow);
 const top=n>2?[1.95,8.35,-8.6]:n?[1.95,6.1,-8.6]:[1.95,5.9,-8.6],from=[top,...(n>1?[[6.1,5.4,-9.1]]:[])],puffs=[];for(const f of from)for(let i=0;i<6;i++){const m=new THREE.Mesh(boxG(),new THREE.MeshBasicMaterial({color:0xc8c4dc,transparent:true,opacity:0,depthWrite:false}));m.userData.glow=1;g.add(m);puffs.push({m,f,k:i/6})}
 yard={g,n,puffs,rise:0,wait:0};L.base=[...L.land,...solids()];return g}
function dropOut(){if(yard){toss(yard.g);yard=null}}
function smoke(dt){for(const p of yard.puffs){p.k=(p.k+dt*.16)%1;const k=p.k,s=.16+k*.5;p.m.position.set(p.f[0]+sin(k*5+p.f[0])*.18+k*.7,p.f[1]+k*2.4,p.f[2]+cos(k*4)*.1);p.m.scale.setScalar(s);p.m.rotation.y=k*2;p.m.material.opacity=.5*sin(min(1,k*1.05)*PI)*(calm?.5:1)}}
// ---------- making room when the house gets bigger ----------
const INDOORS=k=>{const p=PIECES[k];return p&&!p.out&&p.lay!==3};
function free(k,x,y,r,inn){const[w,d]=spanOf(k,r),lay=PIECES[k].lay;for(let i=0;i<w;i++)for(let j=0;j<d;j++){const X=x+i,Y=y+j;if(inn){const q=roomAt(X);if(X<0||Y<0||X>=40||Y>=DEEP||!q||!openR(q)||keepClear(X,Y))return false}else if(X<0||Y<0||X>=20||Y>=27||!home.land.includes(LAND.findIndex(({a})=>X>=a[0]&&X<a[1]&&Y>=a[2]&&Y<a[3]))||under(X,Y))return false;
 if(home.items.some(o=>{if(!!o.in!==!!inn||PIECES[o.k].lay!==lay)return false;const[a,b]=spanOf(o.k,o.r);return X>=o.x&&X<o.x+a&&Y>=o.y&&Y<o.y+b}))return false}return true}
// the squares in front of doors have to stay open
// can something hang here: a wall behind it, and not a window
const hangs=(x,y,r)=>wallBehind(x,y,r)&&!(r%4===0&&windowAt(x)),turnTo=(x,y,r)=>hangs(x,y,r)?r:[0,1,3].find(q=>hangs(x,y,q))??0;
// why something can't go on this square, if it can't
function cellWhy(k,x,y,r,lay){const q=roomAt(x);if(!q||!openR(q))return"This room isn't built yet";if(lay===1&&keepClear(x,y))return"Keep the doorway clear";
 if(lay===2){if(!wallBehind(x,y,r))return"This hangs on a wall";if(!hangs(x,y,r))return"There is a window here";if((itemAt(x,y,1)||{}).k==="hearth")return"The fireplace is in the way"}else if(k==="hearth"&&itemAt(x,y,2))return"Something hangs here";return""}
function styleWhy(k,x){const q=roomAt(x);return!q||!openR(q)?"This room isn't built yet":q==="garden"&&PIECES[k].style[0]==="w"?"The glass walls stay":styleNow(x,k)?"This room already has it":""}
// aiming a look for a room lights up its floor, or its walls
function roomGhost(x,g,m){const q=roomAt(x);if(!q||!openR(q))return;const[a,b]=ROOM[q].a,w=b-a,add=(W,H,D,X,Y,Z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(W,H,D),m);o.position.set(X,Y,Z);g.add(o)},X=GX_+(a+b)/2;g.position.set(0,0,0);if(PIECES[build.k].style[0]==="f")add(w-.4,.04,DEEP-.4,X,.05,-DEEP/2);else{add(w-.3,TOP-.1,.05,X,TOP/2,-DEEP+.2);for(const s of[-1,1])add(.05,TOP-.1,DEEP-.4,X+s*(w/2-.22),TOP/2,-DEEP/2)}}
// things that shine throw a little light about
const LIT={lamp:[0,.65,0,0x8dff7a,1.1],lantern:[.34,1.28,0,0xffc857,1.5],stand:[0,1.17,0,0xffc060,1.5],sconce:[0,1.88,-.24,0xffc870,1.5],hearth:[0,.55,.25,0xff8a3c,2.3],window:[0,.7,0,0xffc070,1.1],musicbox:[0,1,.2,0xffc857,.5],tank:[0,.95,.3,0x5fc0f0,1.7],cauldron:[0,.5,0,0x9dff8a,1.1]};
function shine(it,X,Z,l){const L=LIT[it.k];if(!L)return;const[x,y,z,c,s]=L,a=it.r*PI/2;l.push([X+x*cos(a)+z*sin(a),y,Z-x*sin(a)+z*cos(a),c,s,0,.8])}
const keepClear=(x,y)=>(x===19||x===20)&&y===DEEP-1||y>=DOOR[0]&&y<DOOR[1]&&ROW.some(k=>{const[a,b]=ROOM[k].a;return x===a&&a>0||x===b-1&&b<40});
function makeRoom(){const moved={in:0,out:0,back:0};for(const it of[...home.items]){if(it.in||!PIECES[it.k])continue;const[w,d]=spanOf(it.k,it.r);let hit=false;for(let i=0;i<w;i++)for(let j=0;j<d;j++)hit=hit||under(it.x+i,it.y+j);if(!hit)continue;home.items.splice(home.items.indexOf(it),1);const p=PIECES[it.k];
  const spot=inn=>{let best=null,bd=1e9;const W=inn?40:20,D=inn?DEEP:27,cx=inn?20:it.x,cy=inn?2:it.y;for(let x=0;x<W;x++)for(let y=0;y<D;y++){const e=hypot(x-cx,y-cy);if(e<bd&&free(it.k,x,y,it.r,inn)){bd=e;best=[x,y]}}return best};
  const fits=p.link||p.lay===0?null:p.out?spot(false):spot(true);if(fits){it.x=fits[0];it.y=fits[1];if(!p.out)it.in=1;home.items.push(it);moved[p.out?"out":"in"]++;continue}
  for(const c in p.cost)gather_(c,p.cost[c]);if(it.s)gather_("s_"+it.s,1);if(it.n){const q=smelted(it);gather_("bar",q);gather_("iron",it.n-q);gather_("wood",it.n-q)}moved.back++}return moved}
const movedText=m=>[m.in?m.in+(m.in>1?" things":" thing")+" moved into the house":"",m.out?m.out+" moved over":"",m.back?"the rest went back to your vault":""].filter(Boolean).join(", ");
// a home from before there were houses: put up the cabin, move what stood there, and add a few things to start with
let news=null;
function ready(){if(!home||home.stage!==undefined)return;home.stage=0;home.look={};const m=makeRoom();for(const[k,x,y,r=0]of[["hearth",19,0],["sleep",15,0],["table",17,4],["chair",16,4,1],["chair",18,4,3],["rugl",19,3]])if(free(k,x,y,r,true)){home.items.push({k,x,y,r,in:1});home.best[k]=max(home.best[k]||0,home.items.filter(i=>i.k===k).length)}saveHome();saveVault();news=movedText(m)||" "}
// ---------- wall and floor styles ----------
const WALL={log:["Log walls",1,{wood:8}],cream:["Cream plaster",2,{stone:4,wood:4}],stone:["Stone walls",4,{stone:12}],green:["Green panels",6,{wood:10,gel:4}],night:["Midnight walls",10,{cloth:6,wood:6}],royal:["Royal walls",14,{cloth:10,bar:3}]};
const FLOOR={oak:["Oak floor",1,{wood:8}],walnut:["Dark wood floor",3,{wood:12}],slate:["Slate floor",4,{stone:12}],checker:["Checkered floor",7,{stone:16}],marble:["Marble floor",12,{stone:20,crystal:1}]};
const lookOf=k=>({w:ROOM[k].w,f:ROOM[k].f,...((home.look||{})[k]||{})});
const PANEL={cream:[0xe0cfae,0x9a7048,0x6b4632,0xd2bf9c],green:[0x5f8f72,0x3f6a56,0x33544a,0x578468],night:[0x3a4a86,0x2a3466,0xc9a24a,0x35437c],royal:[0x7a4a94,0x4f2f6a,0xd9a441,0x71438a]};
// one stretch of wall in a style. s(along, height, thick, u, y, out, colour): u runs along the wall, out is how far it stands off
function wallRun(st,len,s,R){if(st==="log"){for(let i=0;i<8;i++)s(len,.345,.3+(i%2?.05:0),0,.19+i*.375,-.18,[0x7c5c48,0x6e503f,0x866650][(i*2+(len|0))%3]);return}
 if(st==="stone"){s(len,TOP,.24,0,TOP/2,-.2,0x565080);for(let i=0;i<7;i++){let a=-len/2-(i%2?.35:0);while(a<len/2){const l=.7+R()*.5,p=max(a,-len/2),q=min(a+l,len/2);if(q-p>.16)s(q-p-.04,.39,.1,(p+q)/2,.22+i*.425,-.05,[0x6f6994,0x655f8a,0x7a74a0][R()*3|0]);a+=l}}return}
 const[up,low,trim,up2]=PANEL[st]||PANEL.cream;s(len,TOP,.24,0,TOP/2,-.17,up);const N=round(len);for(let i=0;i<N;i++)if(i%2)s(1,TOP-1,.06,-len/2+i+.5,TOP/2+.45,-.055,up2);s(len,.92,.1,0,.46,-.05,low);for(let i=0;i<=N*2;i++)s(.06,.78,.05,clamp(-len/2+i*.5,-len/2+.03,len/2-.03),.45,.01,shade(low,1.16));s(len,.09,.16,0,.95,-.02,trim);s(len,.14,.14,0,.07,-.02,shade(low,.8));
 if(st==="night")for(let i=0;i<N*2;i++)s(.06,.06,.03,-len/2+.25+i*.5,1.3+((i*7)%5)*.32,-.02,0xffe9a8);if(st==="royal")for(let i=0;i<N;i++){s(.16,.16,.03,-len/2+.5+i,1.55+(i%2)*.7,-.02,trim)}}
function floorRun(st,x0,x1,z0,z1,b,R){const w=x1-x0,d=z1-z0;b(w,.1,d,(x0+x1)/2,-.1,(z0+z1)/2,0x2a2036);
 if(st==="oak"||st==="walnut"){const C=st==="oak"?[0x86624a,0x7a5842,0x906c52]:[0x5a3a30,0x503328,0x644236];for(let i=0;i<w*2;i++){let z=z0-R()*1.4;while(z<z1){const l=1.6+R()*1.6,p=max(z,z0),q=min(z+l,z1);if(q-p>.1)b(.485,.1,q-p-.015,x0+.25+i*.5,-.05,(p+q)/2,C[R()*3|0]);z+=l}}}
 else if(st==="slate")for(let i=0;i<w;i++)for(let j=0;j<d;j++)b(.96,.1,.96,x0+i+.5,-.05,z0+j+.5,[0x565080,0x4d4874,0x5f598a][R()*3|0]);
 else for(let i=0;i<w;i++)for(let j=0;j<d;j++)b(.975,.1,.975,x0+i+.5,-.05,z0+j+.5,st==="checker"?(i+j)%2?0xcfc6e0:0x54497c:[0xe6e2ee,0xd8d4e6,0xeeeaf4][R()*3|0])}
// ---------- the sky in the windows: one small painted picture for all of them ----------
let glass=null;
function pane_(){if(glass)return glass;const c=document.createElement("canvas");c.width=128;c.height=32;const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;glass={c,g:c.getContext("2d"),t,m:new THREE.MeshBasicMaterial({map:t}),wait:0};paint(0);return glass}
const a_=new THREE.Color(),b_=new THREE.Color(),SKY=[[0x0a0f33,0x26357a],[0x5a6cc4,0xffb48a],[0x4f97ea,0xc2e4fb],[0x55418f,0xffa04c],[0x2a1f5c,0x9a5aa8]];
function paint(t){const{g,c}=glass,h=WEATHER.hour(),w=WEATHER.parts(h),s=WEATHER.sky(),dark=WEATHER.dark(),W=128,wet=max(s.rain,s.storm*.8),col=(k,e)=>{a_.setRGB(0,0,0);w.forEach((q,i)=>{b_.setHex(SKY[i][e]);a_.r+=b_.r*q;a_.g+=b_.g*q;a_.b+=b_.b*q});b_.setHex(dark>.5?0x2a3350:0x8a9ab4);a_.lerp(b_,max(wet*.8,s.fog*.7));return a_};
 col(0,0);const top=[a_.r,a_.g,a_.b];col(0,1);const low=[a_.r,a_.g,a_.b];for(let y=0;y<32;y+=2){const k=min(1,y/22);g.fillStyle=`rgb(${top.map((v,i)=>mix(v,low[i],k)*255|0)})`;g.fillRect(0,y,W,2)}
 const night=w[0]*(1-wet);if(night>.2)for(let i=0;i<36;i++){g.fillStyle=`rgba(255,250,220,${night*(.45+.4*sin(t*1.5+i*2))})`;g.fillRect((i*17+5)%W,(i*7+2)%18,1,1)}
 const n=WEATHER.night(),q=n?clamp(((h<12?h+24:h)-20.5)/8.7,0,1):clamp((h-5.2)/15.3,0,1);if(wet<.5&&s.fog<.6){g.fillStyle=n?"#eef4ff":h>17.2||h<7?"#ffd08a":"#fff6d0";g.fillRect(round(40-34*q),round(17-12*sin(q*PI)),5,5)}
 const L=[[0x2f6a58,6,.35],[0x3f8a5c,3,.7]];L.forEach(([k,lift,f],i)=>{b_.setHex(k).multiplyScalar(mix(1,.34,dark));b_.lerp(a_.setRGB(...low),.25-.2*i+s.fog*.4);g.fillStyle="#"+b_.getHexString();for(let x=0;x<W;x+=2){const y=round(24-lift+i*5+sin(x*f*.4+i*2)*2.4);g.fillRect(x,y,2,32-y)}});
 if(s.rain>.1){g.fillStyle="rgba(190,214,255,.55)";for(let i=0;i<s.rain*90;i++){g.fillRect((i*13+floor(i/5)*3)%W,(i*11+t*46)%34-2,1,3)}}glass.t.needsUpdate=true}
// ---------- the inside ----------
let shell=null,sun_=[];
function putShell(){const L=lobby;toss(shell);const r=recorder(),{b}=r,n=stage(),R=seeded(31),wood=INK,panes=[];sun_=[];
 for(const k of ROW){if(!openR(k,n))continue;const[a0,a1]=ROOM[k].a,x0=GX_+a0,x1=GX_+a1,xc=(x0+x1)/2,w=x1-x0,st=lookOf(k),W=k==="garden"&&st.w==="glass"?"glass":st.w;floorRun(st.f,x0,x1,-DEEP,0,b,R);
  // the back wall
  if(W==="glass"){b(w,.5,.3,xc,.25,-DEEP-.17,0x6a6490);b(w,.1,.4,xc,.52,-DEEP-.14,0xf1ead8);b(w,.14,.3,xc,TOP-.07,-DEEP-.14,0xf1ead8);b(w,.08,.2,xc,1.75,-DEEP-.1,0xf1ead8);for(let i=0;i<=w;i+=2)b(.12,TOP-.5,.24,clamp(x0+i,x0+.06,x1-.06),1.75,-DEEP-.12,0xf1ead8);panes.push([xc,1.75,-DEEP-.16,w,2.5,1])}
  else wallRun(W,w,(l,h,t,u,y,o,c)=>b(l,h,t,xc+u,y,-DEEP+o,c),R);
  b(w,.18,.5,xc,TOP+.09,-DEEP-.14,wood);
  for(const o of WINDOWS[k]||[]){const X=x0+o+1;b(1.72,1.5,.1,X,1.85,-DEEP+.02,wood);panes.push([X,1.85,-DEEP+.08,1.46,1.24,.375]);b(.07,1.24,.05,X,1.85,-DEEP+.1,wood);b(1.46,.07,.05,X,1.85,-DEEP+.1,wood);b(1.9,.1,.3,X,1.07,-DEEP+.12,0x8a5a33);b(2,.09,.12,X,2.68,-DEEP+.12,0xb5863b);for(const s of[-1,1]){b(.3,1.5,.1,X+s*.84,1.88,-DEEP+.13,k==="bed"?0x4f6bb0:0xb0465a);b(.34,.08,.12,X+s*.82,1.5,-DEEP+.15,GOLD)}sun_.push(X)}
  // side walls, each with its own room's look. The way through is an open arch
  for(const s of[-1,1]){const X=s<0?x0:x1,o=roomAt(s<0?a0-1:a1),way=o&&openR(o,n),runs=way?[[-DEEP,-5],[-3,0]]:[[-DEEP,0]];
   for(const[z0,z1]of runs)wallRun(W==="glass"?"cream":W,z1-z0,(l,h,t,u,y,q,c)=>{const T=max(.02,min(t,.1));b(T,h,l,X-s*(max(0,q)+T/2-.01+(q>-.03?.09:0)),y,(z0+z1)/2+u,c)},R);
   if(way){if(s<0){b(.34,TOP,.2,X,TOP/2,-5.06,wood);b(.34,TOP,.2,X,TOP/2,-2.94,wood);b(.34,.62,2.2,X,TOP-.31,-4,wood);b(.4,.12,2.3,X,TOP-.62,-4,0xb5863b);b(.22,.22,.22,X,TOP-.32,-2.88,GOLD,1)}}
   else if(o){for(const y of[.7,1.35,2])b(.12,.3,2.2,X-s*.22,y,-4,0x7a4f34,0,(y*3%1-.5)*.12);b(.08,2.3,1.9,X-s*.14,1.15,-4,0x231a30);b(.1,2.5,.14,X-s*.18,1.25,-5,wood);b(.1,2.5,.14,X-s*.18,1.25,-3,wood);b(.1,.14,2.2,X-s*.18,2.45,-4,wood)}
   b(.3,.18,DEEP+.2,X,TOP+.09,-DEEP/2,wood)}
  // the front stays low, so you can see in
  const front=k==="hall"?[[x0,-1.1],[1.1,x1]]:[[x0,x1]];for(const[p,q]of front){b(q-p,.5,.3,(p+q)/2,.15,.15,W==="stone"?0x6a6490:0x6b4632);b(q-p+.04,.1,.4,(p+q)/2,.44,.15,wood)}}
 for(const s of[-1,1]){b(.3,1.1,.4,s*1.2,.45,.15,wood);b(.2,.24,.2,s*1.2,1.12,.15,0xffd27a,1);b(.26,.07,.26,s*1.2,1.27,.15,wood)}b(1.8,.04,.8,0,.01,-.55,0x7a3350);b(1.6,.05,.6,0,.012,-.55,0x9a4a62);
 shell=fused(r.l);const g=pane_();for(const[x,y,z,w,h,rep]of panes){const G=new THREE.PlaneGeometry(w,h);if(rep!==1){const u=G.attributes.uv;for(let i=0;i<4;i++)u.setX(i,u.getX(i)*rep)}const m=new THREE.Mesh(G,g.m);m.userData.glow=1;m.position.set(x,y,z);shell.add(m)}
 // daylight falling in on the floor
 const patch=new THREE.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});for(const X of[...sun_,...(openR("garden",n)?[-18,-16,-14]:[])]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.9),patch);m.rotation.x=-PI/2;m.position.set(X+.3,.02,-6.1);m.userData.glow=1;shell.add(m)}shell.patch=patch;
 const l=[[-1.2,1.12,.15,0xffd27a,1.2,-50,.7],[1.2,1.12,.15,0xffd27a,1.2,-50,.7]];shell.add(LOOK.glows(l));world.add(shell);
 const S=[],[X0,X1]=span_(n);for(const k of ROW){if(!openR(k,n))continue;const[a0]=ROOM[k].a;const X=GX_+a0;if(a0>0&&openR(roomAt(a0-1),n))S.push([X-.15,X+.15,-DEEP,-5,Infinity],[X-.15,X+.15,-3,0,Infinity])}
 S.push([X0-.3,-1.05,0,.3,.5],[1.05,X1+.3,0,.3,.5]);L.base=S;L.bounds=[X0-.05,X1+.05,-DEEP-.02,.12];L.lanes=[[-1.05,1.05,-1,.9]]}
function buildIn(){const L={solids:[],bounds:[-5,5,-DEEP,.1]};scene.background=new THREE.Color(0x150e28);scene.fog.color.setHex(0x150e28);dome.m.visible=false;LOOK.rimC.value.setHex(0xffe0b8);fx.spin=[];
 const l=new THREE.PointLight(0xffc98a,1.2,13);l.position.set(0,2.7,-3.2);world.add(l);fx.glow={intensity:0};const f=new THREE.PointLight(0xff8a3c,0,7);world.add(f);L.fire=f;L.lamp=l;return L}
// how light it is in here: the sun through the windows by day, lamps and fire by night
let airT=0;
function indoorAir(dt,now_){const d=WEATHER.dark(),s=WEATHER.sky(),day=(1-d)*(1-.4*s.rain),k=now_?1:min(1,dt*2);a_.setHex(0xcfc4f0).lerp(b_.setHex(0xf2ecff),day);hemi.color.lerp(a_,k);hemi.groundColor.setHex(0x5a3a40);hemi.intensity+=(mix(.52,.78,day)-hemi.intensity)*k;moon.color.setHex(0xffdcae);moon.intensity+=(mix(.42,.72,day)-moon.intensity)*k;if(shell)shell.patch.opacity=.2*day*WEATHER.parts()[2]+.1*(WEATHER.parts()[3]+WEATHER.parts()[1])*(1-s.rain)}
// ---------- furniture ----------
const PIECE={
 hearth:{name:"Fireplace",cat:"living",lv:1,xp:20,w:2,ins:1,cost:{stone:12},desc:"Keeps the room warm. Sit near it and listen."},
 chair:{name:"Chair",cat:"living",lv:1,xp:4,slim:.18,cost:{wood:2},desc:"Take a seat."},
 armchair:{name:"Armchair",cat:"living",lv:3,xp:12,cost:{wood:4,cloth:3},desc:"Take a seat."},
 sofa:{name:"Sofa",cat:"living",lv:5,xp:22,w:2,cost:{wood:6,cloth:6},desc:"Take a seat. There is room for two."},
 longtable:{name:"Dining table",cat:"living",lv:4,xp:16,w:2,cost:{wood:8}},
 counter:{name:"Kitchen counter",cat:"living",lv:5,xp:24,w:2,cost:{wood:6,stone:6}},
 dresser:{name:"Dresser",cat:"living",lv:4,xp:18,cost:{wood:7}},
 barrel:{slim:.12,name:"Barrel",cat:"living",lv:1,xp:4,cost:{wood:3}},
 plant:{slim:.2,name:"Potted plant",cat:"decor",lv:1,xp:5,cost:{stone:1,wood:1}},
 palm:{slim:.2,name:"Tall plant",cat:"decor",lv:6,xp:14,cost:{stone:3,wood:4}},
 rugl:{name:"Long rug",cat:"decor",lv:1,xp:12,lay:0,w:2,cost:{cloth:2}},
 rugb:{name:"Blue rug",cat:"decor",lv:4,xp:14,lay:0,w:2,d:2,cost:{cloth:4}},
 rugg:{name:"Green rug",cat:"decor",lv:7,xp:16,lay:0,w:2,d:2,cost:{cloth:5}},
 picture:{name:"Painting",cat:"hang",lv:2,xp:10,lay:2,ins:1,cost:{wood:1,cloth:1},desc:"Six pictures to choose from. Walk up to it to change it."},
 sconce:{name:"Wall lamp",cat:"hang",lv:2,xp:8,lay:2,ins:1,cost:{wood:1,gel:1}},
 rack:{name:"Wall shelf",cat:"hang",lv:3,xp:10,lay:2,ins:1,cost:{wood:3}},
 clock:{name:"Clock",cat:"hang",lv:5,xp:22,lay:2,ins:1,cost:{wood:3,bar:1},desc:"Shows what time of day it is outside."},
 plaque:{name:"Weapon plaque",cat:"show",lv:3,xp:20,lay:2,ins:1,cost:{wood:3,bar:1},desc:"Hangs one of your weapons on the wall. You can still use it."},
 mannequin:{slim:.18,name:"Armor stand",cat:"show",lv:3,xp:25,ins:1,cost:{wood:5},desc:"Holds a full outfit. Swap it with what you are wearing in one go."},
 tank:{name:"Fish tank",cat:"show",lv:6,xp:45,w:2,ins:1,cost:{stone:4,crystal:1},desc:"Every kind of fish you have caught swims in here."},
 petbed:{walk:true,name:"Pet bed",cat:"show",lv:2,xp:18,ins:1,cost:{cloth:4},desc:"One of your other pets moves in with each bed."},
 musicbox:{name:"Music box",cat:"show",lv:7,xp:35,ins:1,cost:{wood:6,bar:2},desc:"Choose which song plays at home."}};
for(const k in WALL)PIECE["w_"+k]={name:WALL[k][0],cat:"style",lv:WALL[k][1],xp:10,lay:3,ins:1,cost:WALL[k][2],style:["w",k]};for(const k in FLOOR)PIECE["f_"+k]={name:FLOOR[k][0],cat:"style",lv:FLOOR[k][1],xp:10,lay:3,ins:1,cost:FLOOR[k][2],style:["f",k]};
const OUTER=["crop","well","scare","path","fence","gate","wall","door","window","stonewall","blossom","lantern","floor"];
function addPieces(all){for(const k in PIECE)all[k]=PIECE[k];for(const k of OUTER)if(all[k])all[k].out=1}
const CATS_=[["style","Rooms"],["living","Furniture"],["decor","Decor"],["hang","Walls"],["show","Showcase"],["trophy","Trophies"],["work","Stations"],["farm","Farm"],["walls","Building"]],HOMELY=new Set(["style","hang","show"]);
const allowed=(k,inn)=>{const p=PIECES[k];return!!p&&!(inn?p.out:p.ins)},cats=inn=>CATS_.filter(([c])=>Object.keys(PIECES).some(k=>PIECES[k].cat===c&&allowed(k,inn)));
const ART=[["Slime castle","kkkkkkkkkkkk/kppkkkkkkppk/kpykkppkkpyk/kppkppppkppk/kppppkkppppk/pppppkkppppp/gggggttggggg/ggggttttgggg"],["The mire","dddddddddddd/ddddddyyddddd/dgyddddddgyd/dggddddddggd/ggggddddgggg/tttttttttttt/ttgytttgyttt/ttggggggtttt"],["The burning deep","nnnnnnnnnnnn/nnnnrrrrnnnn/nnnroooorrnn/nnroyyyoornn/nnroyyoorrnn/nrroooorrrrn/kkrrrrrrkkkk/kkkkkkkkkkkk"],["Two dragons","bbbbbbbbbbbb/bwbbbbbbbbrb/bwwbbwwbbrrb/bbwwwwwwrrbb/bbbwwwwwwbbb/bbswwwwwwsbb/bssswwwwsssb/ssssssssssss"],["Harbor at sunset","vvvvvvvvvvvv/vvvvvooovvvv/vvvvoyyyovvv/oooooyyyoooo/ooookooooooo/bbbkkwbbbbbb/bbkkkkbyybbb/bbbbbbbybbbb"],["Mister Slime","mmmmmmmmmmmm/mmmmggggmmmm/mmmggggggmmm/mmggkggkggmm/mmggggggggmm/mmggkkkkggmm/mggggggggggm/mmmmmmmmmmmm"]];
const TINT={k:0x231a30,p:0x7a5ab0,y:0xffd86a,g:0x6fd07a,t:0x3f9a94,d:0x2a4a48,n:0x2a1a2c,r:0xd0463a,o:0xff9a4a,b:0x6fa8e0,w:0xf4f6ff,s:0x9ab0d0,v:0x7a5a9a,m:0x4a2f5a};
const best=()=>{const shown=new Set(home.items.filter(i=>i.k==="plaque").map(i=>i.w));return ALL_ARMS.filter(w=>gear.owned["w_"+w]).sort((a,b)=>plusOf(b)-plusOf(a)).find(w=>!shown.has(w))||""};
function shape(k,it,b){const W=[0x8a5a33,0x7a4b2c,0x9c6b3f],p=PIECE[k];if(!p)return false;
 if(p.style){const[t,id]=p.style,R=seeded(5);if(t==="w")wallRun(id,2,(l,h,d,u,y,o,c)=>b(l*.5,h*.4,d,u*.5,y*.4,o,c),R);else floorRun(id,-1,1,-1,1,(w,h,d,x,y,z,c)=>b(w*.5,.12,d*.5,x*.5,.06,z*.5,c),R);return true}
 if(k==="hearth"){b(1.94,.12,.96,0,.06,0,0x4d4870);for(const s of[-1,1])for(let y=0;y<3;y++)b(.44,.38,.62,s*.72,.31+y*.39,-.14,[0x767099,0x68628c,0x8a84b0][(y+(s>0?1:0))%3]);b(1.02,1.1,.1,0,.66,-.4,0x2a2036);b(1.9,.3,.66,0,1.38,-.13,0x7a74a0);b(2,.12,.8,0,1.58,-.08,0x6b4632);b(1.1,1.4,.5,0,2.3,-.22,0x68628c);b(1.16,.12,.56,0,1.72,-.2,0x5b5580);for(const[x,q]of[[-.2,.3],[.18,-.25],[0,.05]])b(.62,.13,.14,x*.6,.2+abs(q)*.25,-.1+q*.3,W[1],0,q);b(.5,.06,.3,0,.14,-.08,0xff7a2c,1);b(.14,.22,.14,-.7,1.75,-.06,0xe8dcc4);b(.07,.1,.07,-.7,1.9,-.06,GOLD,1);b(.2,.16,.14,.66,1.72,-.06,0xb5863b);if(!it)b(.4,.5,.2,0,.44,-.08,0xffa040,1)}
 else if(k==="chair"){b(.52,.09,.5,0,.4,.02,W[2]);for(const x of[-.2,.2])for(const z of[-.18,.22])b(.08,.38,.08,x,.19,z,W[1]);for(const x of[-.2,.2])b(.08,.62,.08,x,.74,-.2,W[1]);b(.46,.14,.06,0,.94,-.2,W[0]);b(.46,.1,.06,0,.68,-.2,W[0]);b(.42,.05,.4,0,.46,.03,0xb0465a)}
 else if(k==="armchair"||k==="sofa"){const w=k==="sofa"?1.86:.92,c=k==="sofa"?0x3a6ea8:0xa8485c,d=shade(c,.78),l=shade(c,1.16);b(w,.2,.8,0,.18,0,d);b(w-.3,.18,.62,0,.36,.06,l);if(k==="sofa")b(.03,.19,.62,0,.365,.065,d);b(w,.62,.2,0,.66,-.32,c);b(w-.1,.1,.24,0,.98,-.32,l);for(const s of[-1,1]){b(.18,.36,.76,s*(w/2-.09),.44,.02,c);b(.2,.08,.78,s*(w/2-.09),.64,.02,l)}for(const s of[-1,1])for(const z of[-.3,.3])b(.09,.09,.09,s*(w/2-.12),.045,z,W[1]);if(k==="sofa")b(.3,.26,.14,-.52,.56,-.16,GOLD,0,.3)}
 else if(k==="longtable"){b(1.96,.1,.92,0,.6,0,W[0]);b(1.96,.05,.3,0,.655,0,0xb0465a);for(const s of[-1,1]){b(.14,.56,.7,s*.78,.28,0,W[1]);b(.3,.08,.8,s*.78,.05,0,W[1])}b(1.5,.08,.1,0,.2,0,W[1]);for(const s of[-1,1]){b(.3,.03,.3,s*.6,.67,.24,0xf1e6d0);b(.16,.07,.12,s*.6,.71,.24,s>0?0xc98a48:0xd0584a)}b(.12,.2,.12,0,.78,0,0xe8dcc4);b(.06,.1,.06,0,.93,0,GOLD,1);b(.12,.18,.12,.3,.75,-.2,0x5fb8d8)}
 else if(k==="counter"){b(1.92,.72,.7,0,.36,-.1,0xc9b28a);b(1.98,.1,.84,0,.77,-.08,0x767099);for(const x of[-.66,0,.66])b(.56,.5,.04,x,.38,.27,x?0xa9764a:0x4d4870);for(const x of[-.66,.66])b(.1,.05,.05,x,.52,.31,GOLD);b(.4,.2,.05,0,.34,.29,0xff8a3c,1);b(.36,.24,.36,.0,.94,-.12,0x4f5a72);b(.5,.05,.1,0,1,-.12,0x3a4256);b(.34,.05,.24,-.62,.84,0,W[2]);b(.2,.12,.14,-.62,.92,0,0xd6a068);b(.16,.24,.16,.62,.94,-.2,0xe8dcc4);for(let i=0;i<3;i++)b(.05,.26,.05,.58+i*.05,1.12,-.2,[0x8a5a33,0xaab4c8,0x5f8f5a][i])}
 else if(k==="dresser"){b(.94,.86,.56,0,.47,-.14,W[0]);for(const y of[.24,.5,.76]){b(.82,.2,.04,0,y,.15,W[2]);for(const s of[-1,1])b(.08,.06,.05,s*.2,y,.18,GOLD)}b(1,.07,.62,0,.93,-.13,W[1]);b(.68,.72,.06,0,1.36,-.34,0xb5863b);b(.56,.6,.04,0,1.36,-.31,0xbfe4f4);b(.2,.44,.02,-.1,1.36,-.285,0xe4f6ff,0,0);b(.1,.16,.1,.32,1.05,0,0xc79bff)}
 else if(k==="barrel"){b(.6,.74,.6,0,.39,0,W[2]);b(.7,.44,.52,0,.39,0,W[0]);b(.52,.44,.7,0,.39,0,W[0]);for(const y of[.16,.62])b(.67,.07,.67,0,y,0,0x59627a);b(.5,.05,.5,0,.77,0,W[1]);b(.1,.1,.12,0,.3,.38,GOLD)}
 else if(k==="plant"||k==="palm"){const t=k==="palm",h=t?.4:.3;b(t?.56:.44,h,t?.56:.44,0,h/2,0,t?0x5f6fb0:0xb8604a);b(t?.64:.5,.08,t?.64:.5,0,h,0,t?0x7488cc:0xd07a5c);b(t?.48:.36,.04,t?.48:.36,0,h+.03,0,0x3a2a22);if(t){b(.12,.9,.12,0,.85,0,W[1]);for(let i=0;i<6;i++){const a=i*1.047,q=.34;b(.2,.07,.72,sin(a)*q,1.36-(i%2)*.12,cos(a)*q,i%2?0x3f9a5a:0x57b46a,0,a)}b(.28,.2,.28,0,1.42,0,0x57b46a)}else{for(let i=0;i<5;i++){const a=i*1.257;b(.15,.3,.1,sin(a)*.14,h+.2,cos(a)*.14,i%2?0x4a9a5a:0x62b46c,0,a)}b(.14,.42,.14,0,h+.24,0,0x57a864);b(.13,.13,.13,.02,h+.5,.02,0xff9ad8)}}
 else if(k==="rugl"){b(1.96,.03,.9,0,.085,0,0x6b2f3b);b(1.76,.03,.7,0,.095,0,0xb0465a);for(const x of[-.55,0,.55])b(.26,.03,.26,x,.105,0,GOLD,0,.785);for(const s of[-1,1])for(let i=0;i<5;i++)b(.1,.03,.06,s*.99,.08,-.36+i*.18,0xffe9b0)}
 else if(k==="rugb"||k==="rugg"){const[c,e,q]=k==="rugb"?[0x2f4a8a,0x5f86d0,0xe8f0ff]:[0x2f6a4a,0x5fae78,0xffe9a8];b(1.92,.03,1.5,0,.085,0,c);b(1.5,.03,1.92,0,.087,0,c);b(1.6,.03,1.24,0,.097,0,e);b(1.24,.03,1.6,0,.099,0,e);b(.9,.03,.9,0,.11,0,c,0,.785);b(.44,.03,.44,0,.12,0,q,0,.785)}
 else if(k==="picture"){const v=(it&&it.v||0)%ART.length,rows=ART[v][1].split("/"),y0=1.86,z=-.44;b(1,.76,.06,0,y0,z,0xb5863b);b(.9,.66,.04,0,y0,z+.03,0x231a30);rows.forEach((r,j)=>{for(let i=0;i<12;){let e=i;while(e<12&&r[e]===r[i])e++;b((e-i)*.068,.071,.02,-.408+(i+e)/2*.068,y0+.248-j*.071,z+.055,TINT[r[i]]);i=e}});for(const s of[-1,1])for(const q of[-1,1])b(.1,.1,.08,s*.47,y0+q*.35,z+.01,GOLD)}
 else if(k==="sconce"){b(.2,.36,.06,0,1.75,-.45,0x59627a);b(.08,.08,.2,0,1.66,-.34,0x59627a);b(.24,.06,.24,0,1.72,-.24,0xb5863b);b(.17,.26,.17,0,1.88,-.24,0xffd27a,1);b(.24,.06,.24,0,2.04,-.24,0x3a3f52)}
 else if(k==="rack"){b(.96,.08,.32,0,1.62,-.33,W[0]);for(const s of[-1,1])b(.07,.2,.22,s*.36,1.5,-.38,W[1]);const c=[[-.36,.24,0xb8402a],[-.24,.28,0x3a6ea8],[-.13,.22,0x2f8a5a]];for(const[x,h,q]of c)b(.09,h,.2,x,1.66+h/2,-.34,q);b(.16,.18,.16,.08,1.75,-.32,0x5fb8d8);b(.07,.09,.07,.08,1.88,-.32,W[2]);b(.18,.14,.18,.32,1.73,-.32,0xb8604a);b(.16,.16,.14,.32,1.86,-.32,0x62b46c)}
 else if(k==="clock"){b(.6,.6,.08,0,1.9,-.44,W[1]);b(.44,.7,.075,0,1.9,-.44,W[1]);b(.7,.44,.075,0,1.9,-.44,W[1]);b(.48,.48,.04,0,1.9,-.39,0xfff6dc);for(const[x,y]of[[0,.19],[.19,0],[0,-.19],[-.19,0]])b(.05,.05,.02,x,1.9+y,-.365,0x3a2a3c);b(.2,.34,.06,0,1.42,-.44,W[0]);b(.12,.12,.04,0,1.34,-.4,GOLD);if(!it){b(.03,.16,.02,0,1.96,-.35,0x231a30);b(.13,.03,.02,.05,1.9,-.35,0xb23a48)}}
 else if(k==="plaque"){b(.96,.62,.06,0,1.9,-.45,W[1]);b(.82,.74,.055,0,1.9,-.45,W[1]);b(.78,.46,.05,0,1.9,-.42,W[2]);for(const s of[-1,1])b(.08,.08,.1,s*.26,1.8,-.38,GOLD);if(!it){b(.09,.62,.04,0,1.92,-.36,0xcfd6e6,0,0);b(.26,.07,.06,0,1.68,-.35,GOLD)}}
 else if(k==="mannequin"){b(.66,.1,.66,0,.05,0,0x4d4870);b(.54,.08,.54,0,.13,0,W[0]);if(!it){b(.12,.4,.12,0,.36,0,W[1]);b(.5,.44,.3,0,.76,0,0xaab8d6);b(.42,.4,.38,0,1.2,0,0x8d99b3);b(.26,.08,.06,0,1.2,.19,0x231a30);for(const s of[-1,1])b(.18,.18,.24,s*.32,.92,0,0xc98a48)}else if(!Object.keys(it.set||{}).length){b(.12,.5,.12,0,.42,0,W[1]);b(.4,.4,.22,0,.8,0,0xc9a878);b(.6,.08,.1,0,.96,0,W[1]);b(.3,.3,.28,0,1.24,0,0xc9a878)}}
 else if(k==="tank"){b(1.9,.4,.8,0,.2,0,W[1]);b(1.8,.28,.04,0,.2,.41,W[0]);b(1.94,.08,.84,0,.42,0,0x3a3f52);b(1.8,.1,.7,0,.5,0,0xe0c890);for(const[x,z,h,c]of[[-.7,-.2,.4,0x3f9a5a],[-.6,.12,.26,0x57b46a],[.66,-.16,.5,0x3f9a5a],[.74,.14,.3,0xd87aa8]])b(.07,h,.07,x,.55+h/2,z,c);b(.3,.22,.24,.22,.62,-.12,0x767099);b(.18,.14,.16,.1,.6,.14,0x68628c);b(1.94,.08,.84,0,1.36,0,0x3a3f52);for(const x of[-.93,.93])for(const z of[-.38,.38])b(.06,.92,.06,x,.9,z,0x3a3f52);if(!it){b(1.78,.8,.7,0,.94,0,0x5fb8e8,1);b(.24,.12,.06,-.2,1,.37,0xff9a4a,1)}}
 else if(k==="petbed"){b(.84,.12,.84,0,.06,0,0x6b4632);b(.66,.08,.66,0,.13,0,0xe8b0c8);for(const s of[-1,1]){b(.12,.2,.86,s*.38,.14,0,0x8a5a9a);b(.86,.2,.12,0,.14,s>0?-.38:.38,0x8a5a9a)}b(.3,.05,.03,0,.17,.45,GOLD)}
 else if(k==="musicbox"){b(.66,.5,.56,0,.25,0,W[1]);b(.72,.07,.62,0,.52,0,W[0]);b(.1,.1,.1,.4,.34,0,0xb5863b);b(.05,.16,.05,.45,.42,0,0xb5863b);b(.3,.04,.3,-.04,.58,0,0x231a30);b(.1,.05,.1,-.04,.6,0,0xb0465a);b(.09,.3,.09,-.02,.76,-.16,0xb5863b);b(.24,.24,.12,0,.96,-.06,0xd9a441);b(.36,.36,.1,0,1,.04,0xffc857);b(.48,.48,.08,0,1.02,.13,0xffd878);b(.28,.28,.06,0,1.02,.17,0x8a5a2a);b(.4,.26,.03,0,.26,.29,0x9a4a38);b(.12,.12,.04,0,.26,.3,GOLD)}
 else return false;return true}
// ---------- the parts that move, or show what is yours ----------
const DUMMY={skin:0xc9a878,hair:0x8a5a33,eye:0x231a30,shirt:0xc9a878,pants:0xb08c5e,shoe:0x8a5a33,style:"bald",top:"tunic",leg:"trousers",glow:0x8a5a33,acc:"none",hideHat:false};
const outfit=it=>{const o={};for(const k of WORN_ON){const v=(it.set||{})[k];if(v&&gear.owned[v+"_"+k]&&gear.worn[k]!==v&&home.items.find(i=>i.set&&i.set[k]===v)===it)o[k]=v}return o};
const caught=()=>[...FISH_()].filter(k=>(stat.fishes||{})[k]||stock(k)>0),FISH_=()=>["minnow","perch","koi","eel","pike","moonfin","raineel"];
function turnOf(it){const[X,Z]=midOf(it.k,it.x,it.y,it.r),a=it.r*PI/2;return{X,Z,a}}
function dress(g){const live=[];
 for(const it of home.items){if(!it.in||it===(build_mv()))continue;const{X,Z,a}=turnOf(it),k=it.k,G=()=>{const q=new THREE.Group();q.position.set(X,0,Z);q.rotation.y=a;g.add(q);return q};
  if(k==="hearth"){const q=G(),fl=[];for(const[x,h,c]of[[-.18,.34,0xff8a2c],[.17,.4,0xff9a3c],[0,.56,0xffc04a],[.02,.28,0xfff0b0]]){const m=cube(.2,h,.16,x,.2+h/2,-.08+(c===0xfff0b0?.09:0),c,1);m.userData.glow=1;q.add(m);fl.push({m,h,p:random()*6})}live.push({k,X,Z,tick(t){for(const f of fl){const s=.8+.28*sin(t*9+f.p)+.12*sin(t*23+f.p*2);f.m.scale.y=s;f.m.position.y=.2+f.h*s/2;f.m.position.x+=(sin(t*7+f.p)*.02+(fl.indexOf(f)-1.5)*.08-f.m.position.x)*.2}}})}
  else if(k==="mannequin"){const o=outfit(it);if(Object.keys(o).length){const q=G(),m=makeHuman(heroOf(DUMMY,{...gear,worn:o}));m.position.y=.17;const u=m.userData;for(const e of[u.wisp,u.shade,...u.eyes,...u.brows,u.mouth])if(e&&e.parent)e.parent.remove(e);u.arms[0].rotation.z=-.16;u.arms[1].rotation.z=.16;m.updateMatrixWorld(true);FOLK.fuse(m,new Set());q.add(m)}}
  else if(k==="plaque"&&it.w&&gear.owned["w_"+it.w]){const q=G(),m=makeWeapon(it.w,0x5ff5e0);if(m){const h=new THREE.Group();h.add(m);m.position.set(0,0,0);const kind=baseOf(it.w);if(kind==="bow")m.rotation.set(0,PI/2,0);else m.rotation.set(kind==="staff"?0:-PI/2,0,0);h.rotation.z=kind==="crossbow"?0:kind==="bow"?.5:.85;const B=new THREE.Box3().setFromObject(h),s=B.getSize(new THREE.Vector3()),c=B.getCenter(new THREE.Vector3()),f=min(1,1.02/max(s.x,s.y));h.position.sub(c);const w=new THREE.Group();w.add(h);w.scale.setScalar(f);w.position.set(0,1.92,-.3);q.add(w)}}
  else if(k==="tank"){const q=G(),water=new THREE.Mesh(boxG(),new THREE.MeshLambertMaterial({color:0x6fc4ee,transparent:true,opacity:.3,depthWrite:false}));water.scale.set(1.84,.84,.74);water.position.y=.92;water.renderOrder=3;water.userData.glow=1;q.add(water);const fish=caught().map((id,i)=>{const m=itemModel(id),B=new THREE.Box3().setFromObject(m),s=B.getSize(new THREE.Vector3()),c=B.getCenter(new THREE.Vector3()),r=new THREE.Group();m.position.sub(c);r.add(m);r.scale.setScalar(.34/max(s.x,s.y,s.z));q.add(r);return{r,wide:s.x>=s.z,p:i*1.9,y:.66+(i*.37%1)*.5,v:.5+(i*.61%1)*.4,z:-.2+(i*.53%1)*.4}}),bub=[0,1,2].map(i=>{const m=cube(.05,.05,.05,.22+i*.05,.7,-.1,0xe8faff,1);m.userData.glow=1;q.add(m);return m});
   live.push({k,X,Z,tick(t){for(const f of fish){const s=t*f.v+f.p,x=sin(s)*.62;f.r.position.set(x,f.y+sin(t*1.3+f.p)*.05,f.z);const to=cos(s)>0?0:PI;f.turn=f.turn===undefined?to:f.turn+(to-f.turn)*.09;f.r.rotation.y=f.turn+(f.wide?0:PI/2)+sin(t*7+f.p)*.12}bub.forEach((m,i)=>{const c=(t*.4+i/3)%1;m.position.y=.72+c*.56;m.position.x=.22+sin(t*3+i*2)*.04})}})}
  else if(k==="clock"){const q=G(),h=new THREE.Group(),m=new THREE.Group();for(const o of[h,m]){o.position.set(0,1.9,-.355);q.add(o)}const s=cube(.045,.14,.02,0,.06,0,0x231a30),l=cube(.03,.2,.02,0,.09,.01,0xb23a48);h.add(s);m.add(l);live.push({k,X,Z,tick(){const t=WEATHER.hour();h.rotation.z=-t/12*2*PI;m.rotation.z=-(t%1)*2*PI}})}
  else if(k==="musicbox"){const q=G(),l=[0,1,2].map(i=>{const m=cube(.07,.07,.07,0,1.2,.2,[0x7dffe0,0xffc857,0xff9ad8][i],1);m.userData.glow=1;q.add(m);return m});live.push({k,X,Z,tick(t){const on=!!vol.music;l.forEach((m,i)=>{const c=(t*.4+i/3)%1;m.visible=on;m.position.set(sin(t*2+i*2)*.14+c*.2,1.1+c*.7,.2);m.scale.setScalar(sin(c*PI))})}})}}
 lodgers(live);return live}
let lodge=[];
// pets that are not out with you live here, one to a bed
function lodgers(){const beds=home.items.filter(i=>i.in&&i.k==="petbed"),who=Object.keys(PETS).filter(k=>pets.owned[k]&&k!==pets.active);for(const l of lodge)if(l.m.parent)l.m.parent.remove(l.m);lodge=[];beds.forEach((it,i)=>{const k=who[i];if(!k)return;const m=PETS[k].make(),{X,Z}=turnOf(it),u=m.userData,L=v=>Array.isArray(v)?v:v?[v]:[],still=new Set([...L(u.eyes),...L(u.brows),...L(u.mouth),...L(u.flaps),...L(u.tail)]);for(const j of[...L(u.legs),...L(u.arms),...L(u.head),...L(u.body)])FOLK.fuse(j,still);m.position.set(X,0,Z);m.rotation.y=random()*6;world.add(m);lodge.push({m,k,X,Z,to:null,wait:1+random()*4})})}
function lodgeTick(dt){const night=WEATHER.night();for(const l of lodge){const q=l.m.position;let on=false;if(night&&hypot(q.x-l.X,q.z-l.Z)<.1){l.m.scale.y=1+sin(clock*1.6)*.03;if(!l.z||(l.z-=dt)<0){l.z=2.4;if(random()<.7)puff(q.x,.7,q.z,0xcfd8ff)}continue}l.m.scale.y=1;
  if(l.to){const dx=l.to[0]-q.x,dz=l.to[1]-q.z,d=hypot(dx,dz);if(d<.08)l.to=null;else{on=true;const v=min(d,1.3*dt),x=q.x+dx/d*v,z=q.z+dz/d*v,home_=hypot(x-l.X,z-l.Z)<.75;if(home_||!blocked(x,z,.16)){q.x=x;q.z=z}else l.to=null;l.m.rotation.y+=turnBy(atan2(dx,dz)-l.m.rotation.y)*min(1,dt*9)}}
  else if((l.wait-=dt)<0){l.wait=2+random()*4;if(night)l.to=[l.X,l.Z];else if(random()<.35)emote(l.m,any(["hop","wiggle","dance"]));else{const a=random()*6.28,r=random()*1.9,x=l.X+sin(a)*r,z=l.Z+cos(a)*r;if(!blocked(x,z,.22)&&z<-.4&&z>-DEEP+.3)l.to=[x,z]}}
  q.y=hypot(q.x-l.X,q.z-l.Z)<.4?.16:0;animate(l.m,dt,on,false,"walk")}}
const puff=(x,y,z,c)=>{const m=cube(.09,.09,.09,x,y,z,c,1);world.add(m);fxs.push({m,vx:.1,vz:0,life:.7})};
// ---------- a neighbour drops by ----------
let guest=null,guestT=0,lastGuest="";
const GREET=n=>[["Nice place! Is that a real fire?","I brought nothing. Sorry."],["A bedroom of your own! Fancy.","You painted it yourself? It shows. In a good way."],["What a workshop. Can I borrow a hammer?","Smells like sawdust. I love it."],["I got lost twice on the way in.","A tower! Who lives in the tower?"],["This is bigger than the bank.","Are those trees? Indoors?"]][n];
function lineAt(f){const l=[...GREET(stage())],n=k=>home.items.filter(i=>i.in&&i.k===k).length,tr=home.items.find(i=>i.in&&TROPHY.of(i.k));if(tr)l.push("That head is looking at me.","You beat "+LOG.bossOf(TROPHY.of(tr.k))+"? And hung it up?");if(n("tank"))l.push("I could watch those fish all day.");if(n("petbed")&&lodge.length)l.push("Can I take "+PETS[lodge[0].k].name+" home with me?");if(n("mannequin"))l.push("I said hello to the armor stand. Don't laugh.");if(n("sofa"))l.push("That sofa has my name on it.");if(n("musicbox"))l.push("Oh, I know this song!");if(n("hearth"))l.push("Mind if I warm my feet?");if(WEATHER.wet())l.push("Can I wait here until it stops raining?");return any(l.filter(s=>!f.said.includes(s)))||any(l)}
function guestTick(dt){if(!guest){if(build||nap)return;if((guestT-=dt)<0){guestT=70+random()*60;const h=WEATHER.hour();if(h<7||h>20)return;const f=FOLK.guest(lastGuest);if(!f)return;lastGuest=f.name;f.said=[];f.m.position.set(0,0,-.5);f.m.rotation.y=PI;world.add(f.m);f.grid=FOLK.map(lobby);guest={f,t:0,stay:38+random()*14,path:null,wait:.2,talk:1.6,n:0};SFX.play("door",{vol:.7})}return}
 const G=guest,f=G.f,m=f.m,p=m.position,q=P.m.position;G.t+=dt;let walking=false;const d=hypot(q.x-p.x,q.z-p.z),bye=G.t>G.stay;if(bye&&!G.out){G.out=true;G.path=FOLK.way(f.grid,p,{x:0,z:-.6});FOLK.speak(f,any(["Well, I'd best be off.","Lovely visit. See you in town!","Next time I'm bringing pie."]))}
 if(G.path&&G.path.length&&!(G.look>0)){const[x,z]=G.path[0],dx=x-p.x,dz=z-p.z,l=hypot(dx,dz);if(l<.1)G.path.shift();else if(d<.7&&!G.out&&(dx*(q.x-p.x)+dz*(q.z-p.z))>0)G.path=null;else{walking=true;const v=min(l,1.5*dt);p.x+=dx/l*v;p.z+=dz/l*v;m.rotation.y+=turnBy(atan2(dx,dz)-m.rotation.y)*min(1,dt*9)}}
 else if(G.out){if(!G.path||!G.path.length){world.remove(m);SFX.play("door",{vol:.5});guest=null;return}G.look=0}
 else if((G.wait-=dt)<0){G.wait=5+random()*5;const[a,b]=span_(),x=clamp(q.x+(random()-.5)*7,a+.6,b-.6),z=-1.2-random()*5.4;G.path=FOLK.way(f.grid,p,{x,z})}
 if(G.look>0)G.look-=dt;if((G.talk-=dt)<0&&d<3.4&&!G.out){G.talk=9+random()*5;G.look=3;const s=lineAt(f);f.said.push(s);FOLK.speak(f,s);emote(m,any(["wave","hop","wiggle"]))}if(!walking&&d<4)m.rotation.y+=turnBy(atan2(q.x-p.x,q.z-p.z)-m.rotation.y)*min(1,dt*6);animate(m,dt,walking,false,"walk")}
// ---------- things you can do ----------
const SEATS={stool:[[0,0,.42]],chair:[[0,.04,.46]],armchair:[[0,.08,.44]],sofa:[[-.42,.08,.44],[.42,.08,.44]]};
function redo(){saveHome();drawHome()}
function swapSet(it){const on=outfit(it),was=hearts(),mine_={};for(const k of WORN_ON)if(gear.worn[k])mine_[k]=gear.worn[k];const take=Object.keys(on).length;for(const k of WORN_ON){delete gear.worn[k];if(on[k]){gear.worn[k]=on[k];delete pack[gid(on[k],k)]}}it.set=mine_;changed(was);saveGear();saveVault();redo();const{X,Z}=turnOf(it);spark(X,Z,GOLD,.5);SFX.play("gear");SFX.play("steel",{vol:.4,delay:.08});emote(P.m,"spin");say(take?"Outfit swapped":"Armor hung up")}
const naked=()=>!WORN_ON.some(k=>gear.worn[k]);
const SONG=[["outside","The town"],["wilds","The wilds"],["moor","Gravemoor"],["dungeon","The dungeon"],["boss","Boss fight"]];
function uses(tryIt){for(const it of home.items){if(!!it.in!==inn())continue;const k=it.k,s=SEATS[k];if(!s&&!["mannequin","plaque","picture","musicbox","sleep"].includes(k))continue;const{X,Z,a}=turnOf(it),p=PIECES[k],d=reach(X+(p.lay===2?sin(a)*.3:0),Z+(p.lay===2?cos(a)*.3:0),max(p.w,p.d)*.5+(p.lay===2?.15:0));
  if(s){for(const[x,z,h]of s){const sx=X+x*cos(a)+z*sin(a),sz=Z-x*sin(a)+z*cos(a);tryIt(reach(sx,sz,.42),{at:[sx,sz],text:"Sit",go:()=>sit([sx,sz,a,h])})}}
  else if(k==="mannequin"){const has=Object.keys(outfit(it)).length;if(has||!naked())tryIt(d,{at:[X,Z],text:has?naked()?"Put on":"Swap outfit":"Hang armor",go:()=>swapSet(it)})}
  else if(k==="plaque"){const l=ALL_ARMS.filter(w=>gear.owned["w_"+w]);if(l.length)tryIt(d,{at:[X,Z],text:it.w?"Next weapon":"Hang weapon",go:()=>{const i=l.indexOf(it.w);it.w=l[i+1]||(i<0?l[0]:"");SFX.play("gear");redo();say(it.w?ARM_NAME[it.w]:"Empty plaque")}})}
  else if(k==="picture")tryIt(d,{at:[X,Z],text:"Next painting",go:()=>{it.v=((it.v||0)+1)%ART.length;SFX.play("tap");redo();say(ART[it.v][0])}});
  else if(k==="musicbox")tryIt(d,{at:[X,Z],text:"Next song",go:()=>{const i=SONG.findIndex(q=>q[0]===(home.song||"outside")),n=SONG[(i+1)%SONG.length];home.song=n[0];saveHome();SFX.play("ready");say("Now playing: "+n[1])}});
  else if(k==="sleep"){const n=WEATHER.on()&&!WEATHER.night();tryIt(d,{at:[X,Z],text:!WEATHER.on()?"Sleep":n?"Sleep till night":"Sleep till morning",go:()=>sleep(it)})}}
 if(inn())for(const l of lodge)tryIt(reach(l.m.position.x,l.m.position.z,.25)-.1,{at:[l.m.position.x,l.m.position.z],text:"Pet",go:()=>{const q=l.m.position;l.to=null;l.wait=3;l.m.rotation.y=atan2(P.m.position.x-q.x,P.m.position.z-q.z);emote(l.m,"hop");SFX.play("friend",{vol:.6,rate:1.3});for(let i=0;i<4;i++)puff(q.x+(random()-.5)*.5,.6+random()*.4,q.z+(random()-.5)*.4,0xff7aa8)}});
 else if(!inn())tryIt(reach(SIGN[0],SIGN[1],.45),{at:[SIGN[0],SIGN[1]+.3],text:"House plans",go:()=>{shop_.sel["plans:"]="stage:"+min(4,stage()+1);openStation(null,"house",[SIGN[0],SIGN[1]])}})}
// ---------- sleeping: time moves on, and you wake up rested ----------
let nap=null;const REST=15*60e3,rested=()=>!!home&&(home.rest||0)>Date.now(),bonus=n=>rested()?n*1.1:n;
function sleep(it){if(nap)return;const{X,Z,a}=turnOf(it),g=new THREE.Group(),m=makeHuman({...hero(),weapon:"none",ahat:"none",acape:"none",achest:"none",apants:"none",aboots:"none",acc:"none"}),u=m.userData;u.wisp.visible=u.shade.visible=false;m.rotation.x=-PI/2;m.position.set(0,.56,.42);u.eyes.forEach(e=>e.scale.y=.12);
 // under the covers only the head shows: a shape in the blanket stands for the rest
 let inBody=false;u.head.traverseAncestors(o=>{if(o===u.body)inBody=true});for(const q of[...u.legs,...u.arms,...(inBody?[]:[u.body])])q.visible=false;g.add(m,cube(.9,.2,1,0,.6,.44,0x3a6ea8),cube(.5,.09,.74,0,.73,.4,0x427ab4),cube(.92,.05,.16,0,.71,-.02,0x8fc0e8));g.position.set(X,0,Z);g.rotation.y=a;world.add(g);const day=WEATHER.night();nap={t:0,g,m,done:false,day,back:[P.m.position.x,P.m.position.z]};P.m.visible=false;P.roll=0;wantJump=0;use=null;$("use").hidden=true;SFX.play("step_wood",{vol:.6})}
function napTick(dt){const n=nap,was=n.t;n.t+=dt;n.m.scale.z=1+sin(n.t*2.4)*.03;const f=$("fade");f.style.opacity=n.t<1?0:n.t<2.1?(n.t-1)/1.1:n.t<3?1:max(0,1-(n.t-3)/1);if(floor(n.t/.7)>floor(was/.7)&&n.t<2.6){const p=n.g.position;puff(p.x,1,p.z-.4,0xcfd8ff);SFX.play("ready",{vol:.12,rate:.45})}
 if(!n.done&&n.t>2.5){n.done=true;if(WEATHER.on())WEATHER.skipTo(n.day?7.4:21.4);home.rest=Date.now()+REST;saveHome();indoorAir(0,true);if(glass)paint(0)}
 if(n.t>4){world.remove(n.g);P.m.visible=true;f.style.opacity=0;nap=null;emote(P.m,"wiggle");cut(WEATHER.on()?n.day?"Good morning":"Good evening":"Well rested","Rested: 10% more XP for 15 minutes",2.2);SFX.play("level",{vol:.6})}}
// ---------- building the next step ----------
let works=null;
function upgrade(){const n=stage()+1,S=STAGE[n];if(!S||cLvl()<S.lv||!can(S.cost)||works)return;pay(S.cost);home.stage=n;const m=makeRoom();saveHome();saveVault();closeVault();gainCraft(60+n*60);works={t:0,n,moved:movedText(m),hit:0,swap:false}}
function worksTick(dt){const w=works;w.t+=dt;const T=2.1,p=P.m.position;
 if(p.z<-5.2)p.z+=dt*2;P.m.rotation.y+=turnBy(PI-P.m.rotation.y)*min(1,dt*8);
 if(w.t<T){if(floor(w.t/.22)>w.hit){w.hit++;SFX.play(w.hit%3?"chop":"mine",{vol:.7,rate:.9+random()*.3});const x=mix(-7,7,random()),y=.3+random()*2.6;for(let i=0;i<5;i++){const m=cube(.16+random()*.2,.12,.16,x+random()-.5,y,-5.8+random()*.5,any([0x8a5a33,0x9c6b3f,0x767099,0xd9c6a4]));world.add(m);fxs.push({m,vx:(random()-.5)*5,vz:random()*2.6,life:.5})}shake=max(shake,.05)}yard.g.scale.y=1+sin(w.t*30)*.008;yard.g.position.y=0;for(let i=0;i<2;i++){const m=cube(.4,.4,.4,mix(-7.5,7.5,random()),.3+random()*1.6,-5.7,0x8f86a4);world.add(m);fxs.push({m,vx:(random()-.5)*2,vz:.6,life:.4})}}
 else{if(!w.swap){w.swap=true;putOut();drawHome();signs();SFX.play("level");SFX.play("rock_break",{vol:.9});shake=.3;J.flash=.5;cut(STAGE[w.n].name,"New room: "+ROOM[STAGE[w.n].adds].name,2.8);for(let i=0;i<4;i++)spark(mix(-6,6,i/3),-5.4,[GOLD,0x7dffe0,0xff9ad8,0xffffff][i],.8)}
  const k=min(1,(w.t-T)/.55),e=1+sin(k*PI*2.2)*(1-k)*.16;yard.g.scale.set(1-(e-1)*.4,mix(.5,1,min(1,k*2.4))*e,1);if(k>=1&&w.t>T+1.4){yard.g.scale.set(1,1,1);emote(P.m,"hop");if(w.moved)say(w.moved.charAt(0).toUpperCase()+w.moved.slice(1));works=null}}}
// the plans, on the same counter as every other station
function plans(el){const n=stage(),lvl=cLvl();store(el,"plans",{top:levelBar,items:STAGE.map((S,i)=>({id:"stage:"+i,name:S.name,tag:i<=n?"Built":"Level "+S.lv,owned:i<=n,low:i>n&&lvl<S.lv?S.lv:i>n+1?S.lv:0,lowText:i>n+1&&lvl>=S.lv?"Build the "+STAGE[i-1].name.toLowerCase()+" first":undefined,desc:S.say+(i>n?" Anything standing in the way is moved for you.":""),cost:i>n?S.cost:null,acts:[{t:"Build",sub:"+"+ROOM[S.adds].name,off:!can(S.cost),go:upgrade}]}))});const o=el.querySelector(".acts em");if(o&&o.textContent==="You own this")o.textContent="Built";for(const t of el.querySelectorAll(".tag"))if(t.textContent==="Owned")t.textContent="Built"}
function model(i){const r=recorder();outside(i,r.b);const g=fused(r.l);g.traverse(o=>{if(o.isMesh)o.castShadow=false});return g}
// ---------- coming, going and every frame ----------
const inn=()=>!!lobby&&lobby.place==="house",build_mv=()=>build&&build.move;
function enter(){guest=null;guestT=9+random()*8;lodge=[];nap=null;works=null;if(inn()){lobby.land=[];putShell();drawHome();indoorAir(0,true);paint(0)}else if(lobby.place==="home"){shell=null;lobby.land=lobby.base;putOut();drawHome();if(news){const t=news.trim();news=null;setTimeout(()=>{if(lobby&&lobby.place==="home"&&!build)cut("Your house is here",t?t.charAt(0).toUpperCase()+t.slice(1):"Walk in through the front door",3.4)},900)}}}
function leave(){if(yard)yard=null;if(shell&&!inn())shell=null;lodge=[];guest=null;if(nap){nap=null}works=null}
const atDoor=p=>abs(p.x)<.55&&p.z<-5.45&&p.z>-6;
function wayOut(){const p=P.m.position;if(nap||works)return null;if(lobby.place==="home")return atDoor(p)?["house",[0,-1.1],PI]:null;return p.z>.2&&abs(p.x)<1.05?["home",[0,-4.7],0]:null}
// round the back you see yourself through the house, the way you do behind the houses in town
const behind=()=>{const p=P&&P.m.position;return!!p&&lobby.place==="home"&&p.z<-9.6&&p.z>-19&&abs(p.x)<11};
function tick(dt){if(!lobby)return;const p=P.m.position;
 if(lobby.place==="home"&&yard){smoke(dt);const g=WEATHER.on()?WEATHER.dark():.6;pane.color.setScalar(mix(.7,1.06,g));if(works)worksTick(dt);
  return}
 if(!inn())return;pane.color.setScalar(1);
 indoorAir(dt);const L=lobby,k=hereR(),[a,b]=ROOM[k].a,x=GX_+(a+b)/2;L.lamp.position.x+=(x-L.lamp.position.x)*min(1,dt*4);L.lamp.intensity=mix(.55,1.05,WEATHER.dark());
 let near=null,nd=8;for(const l of L.live||[]){l.tick&&l.tick(clock);if(l.k==="hearth"){const d=hypot(l.X-p.x,l.Z-p.z);if(d<nd){nd=d;near=l}}}if(near){L.fire.position.set(near.X,.8,near.Z+.7);L.fire.intensity=1.5+sin(clock*11)*.12+sin(clock*27)*.08}else L.fire.intensity=0;L.warm=near&&nd<5?1-nd/5:0;if(near&&nd<4&&(L.pop=(L.pop||0)-dt)<0){L.pop=.15+random()*.9;SFX.play("crackle",{vol:.7*(1-nd/5)})}
 if((glass.wait-=dt)<0){glass.wait=WEATHER.sky().rain>.1?.09:1;paint(clock)}
 lodgeTick(dt);if(nap)napTick(dt);guestTick(dt)}
// where the camera looks. In building mode the tray covers the lower half, so everything moves up
const BUILD_UP=()=>cam.aspect<1?4.2:3.3;
function look(v,at){const g=build,t=g&&g.ghost?g.ghost.position:null,z=zcur;if(inn()){const[a,b]=span_(),half=min((b-a)/2,cam.aspect<1?2.4:5);v.set(clamp(t?mix(at.x,t.x,.5):at.x,a+half,b-half),0,t?mix(at.z,t.z,.5)*.7-1:at.z*.35-3.7);const k=(t?BUILD_UP()*.75:0);v.x+=sin(turnCam)*k;v.z+=cos(turnCam)*k;return true}if(t){const k=BUILD_UP()*z;v.set(mix(at.x,t.x,.6)+sin(turnCam)*k,0,mix(at.z,t.z,.6)+cos(turnCam)*k);return true}return false}
function signsAt(plate){if(inn()){plate(0,.1,1,"Way out");return}const n=stage(),near=v=>$("signs").lastChild.near=v;plate(0,2.7,-5.4,STAGE[n].name,"Your house");near(2.3);
 plate(SIGN[0],2.3,SIGN[1],"House plans",n<4?(cLvl()>=STAGE[n+1].lv?"Next: "+STAGE[n+1].name:STAGE[n+1].name+" at Crafting "+STAGE[n+1].lv):"All built");near(n<4&&cLvl()>=STAGE[n+1].lv?8:3.2)}
const hint=()=>{const r=rested()?" · Rested "+Math.ceil((home.rest-Date.now())/60e3)+"m":"";return inn()?ROOM[hereR()].name+r:r};
const surface=x=>{const f=lookOf(roomAt(floor(x-GX_))||"hall").f;return f==="oak"||f==="walnut"?"wood":"stone"};
const song=()=>home&&home.song&&home.items.some(i=>i.in&&i.k==="musicbox")?home.song:"outside";
const styleNow=(x,k)=>{const r=roomAt(x),s=PIECES[k].style;return r&&lookOf(r)[s[0]]===s[1]};
function restyle(x,k){const r=roomAt(x),s=PIECES[k].style;home.look=home.look||{};home.look[r]={...(home.look[r]||{}),[s[0]]:s[1]};putShell()}
return{STAGE,ROOM,ready,stage,openR,roomAt,wallBehind,windowAt,keepClear,under,solids,addPieces,cats,allowed,shape,dress,build:buildIn,enter,leave,wayOut,tick,look,uses,plans,upgrade,model,signsAt,hint,surface,song,bonus,rested,best,styleNow,behind,restyle,roomGhost,styleWhy,cellWhy,hangs,turnTo,shine,makeRoom,free,busy:()=>!!(nap||works),inn,GX:GX_,DEEP,state:()=>({nap,works,guest,lodge,yard,shell}),callGuest:()=>guestT=0,swapSet,sleep,outfit}})();
