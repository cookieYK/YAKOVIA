// Your home is an island of its own: how its coast runs, what grows there, the landing on the south beach, how a piece of it is cleared, and the styles it can wear.
// It keeps the yard where it always was, with the rest of the land laid round it and sand and sea round that
"use strict";
window.ISLAND=(()=>{const{sin,cos,PI,max,min,abs,hypot,floor,round,pow,random,sign}=Math,T=THREE,k01=t=>max(0,min(1,t)),sm=t=>(t=k01(t))*t*(3-2*t),mx=(a,b,k)=>a+(b-a)*k;
// ---------- its shape ----------
const wob=(x,z)=>.9*sin(x*.33+1)*cos(z*.29)+.7*sin((x+z)*.21+2)+.5*sin(x*.71-z*.52);
// how far a spot is from the water, in steps: more than 0 on land, less than 0 out at sea
const coast=(x,z)=>(1-pow(pow(abs(x)/31,2.5)+pow(abs(z+9)/26.5,2.5),.4))*27+wob(x,z);
// which piece of land it belongs to
const own=(x,z)=>z<-21?6:z<-11?x<0?3:4:z<3?x<-12?1:x>=12?2:0:5;
const SAND=2.7,GREEN=3.3,OUT=-2.4; // where the sand ends, where you can build from, and how far out you can stand
const high=c=>c>SAND?0:c>0?-.5*pow(1-c/SAND,1.4):max(-3.5,-.5+c*.34);
const FROM=(()=>{let z=8;while(coast(0,z)>1.5)z+=.05;return z})(),TO=FROM+6,DECK=.09,onDeck=(x,z)=>abs(x)<1.15&&z>FROM-.6&&z<TO,deck=z=>DECK*k01((z-FROM+.6)/.5);
const y=(x,z)=>onDeck(x,z)?deck(z):high(coast(x,z)),wet=(x,z)=>onDeck(x,z)?0:max(0,-.5-high(coast(x,z)));
// the way up from the beach is open from the first day
const lane=(x,z)=>abs(x)<2&&z>=2.5||abs(x)<6.6&&z>9.2,yours=(x,z)=>home.land.includes(own(x,z))||lane(x,z);
const stands=(x,z)=>{if(onDeck(x,z))return true;const c=coast(x,z);return c>OUT&&(c<GREEN+.2||yours(x,z))},free=(x,z,r=0)=>{const q=r*.75;return stands(x-q,z)&&stands(x+q,z)&&stands(x,z-q)&&stands(x,z+q)};
// the same in the squares of the building grid: whose each one is, or -1 for sand and sea
let grid=null;function cells(){if(grid)return grid;grid=new Int8Array(GW*GD);for(let j=0;j<GD;j++)for(let i=0;i<GW;i++){const x=GX+i,z=GZ+j;grid[j*GW+i]=min(coast(x,z),coast(x+1,z),coast(x,z+1),coast(x+1,z+1),coast(x+.5,z+.5))>GREEN?own(x+.5,z+.5):-1}return grid}
const at=(i,j)=>i<0||j<0||i>=GW||j>=GD?-1:cells()[j*GW+i],size=i=>cells().reduce((n,v)=>n+(v===i),0);
// the middle of the last green square before the beach, going from the heart of the island towards a spot
const edge=(x,z)=>{for(let k=1;k>0;k-=.01){const X=floor(x*k)+.5,Z=floor(mx(-6,z,k))+.5;if(min(coast(X-.5,Z-.5),coast(X+.5,Z-.5),coast(X-.5,Z+.5),coast(X+.5,Z+.5))>GREEN)return[X,Z]}return[0,0]};
// what stands on a square that is not yours to move
const taken=(i,j)=>{const x=GX+i,z=GZ+j;if(z>=3&&x>=-2&&x<2)return"Keep the path to the beach clear";if(z>=10&&x>=-6&&x<6)return"Keep the landing clear";for(let n=1;n<LAND.length;n++){if(!waiting(n))continue;const p=post(n);if(p[0]>x&&p[0]<x+1&&p[1]>z&&p[1]<z+1)return"A sign stands here"}return""};
// land you could clear next, as far as the way there goes
const waiting=i=>!home.land.includes(i)&&(LAND[i].by||[]).some(j=>home.land.includes(j)),nextUp=()=>LAND.findIndex((l,i)=>i&&waiting(i));
// its sign stands on your side of the border, where you can walk up to it and where nothing has been built
function post(i){const has=k=>home.land.includes(k),l={1:[[-11.5,-1.5],[-11.5,1.5],[-11.5,-5.5]],2:[[11.5,-1.5],[11.5,1.5],[11.5,-6.5]],3:has(1)?[[-16.5,-10.5],[-20.5,-10.5],[-13.5,-10.5]]:[[.5,-15.5],[.5,-18.5]],4:has(2)?[[16.5,-10.5],[20.5,-10.5],[13.5,-10.5]]:[[-.5,-15.5],[-.5,-18.5]],5:[[3.5,2.5],[6.5,2.5],[-3.5,2.5],[9.5,2.5]],6:has(3)?[[-6.5,-20.5],[-10.5,-20.5],[-14.5,-20.5]]:[[6.5,-20.5],[10.5,-20.5],[14.5,-20.5]]}[i];
 return l.find(([x,z])=>!home.items.some(o=>!o.in&&covers(o,floor(x-GX),floor(z-GZ))))||l[0]}
// how far you are from land you could clear, and which
function facing(p,a){for(const d of[.35,.8,1.2]){const x=p.x+sin(a)*d,z=p.z+cos(a)*d,i=own(x,z);if(coast(x,z)>GREEN+.2&&!lane(x,z)&&waiting(i))return[i,d]}for(let i=1;i<LAND.length;i++)if(waiting(i)){const[x,z]=post(i),d=hypot(x-p.x,z-p.z);if(d<1.5)return[i,d*.6]}return null}
// ---------- the house may stand anywhere on it ----------
const FIRST=[0,-8,0],spot=()=>home&&home.at||FIRST,TURN=[[1,0],[0,1],[-1,0],[0,-1]];
// from the plan of the house, drawn round 0,-8 with its door to the south, to where it stands, and back
const there=(x,z,[X,Z,r]=spot())=>{const[c,s]=TURN[r],b=z+8;return[X+x*c+b*s,Z-x*s+b*c]},back=(x,z,[X,Z,r]=spot())=>{const[c,s]=TURN[r],a=x-X,b=z-Z;return[a*c-b*s,a*s+b*c-8]};
const block=([a,b,c,d,...more],q)=>{const[x0,z0]=there(a,c,q),[x1,z1]=there(b,d,q);return[min(x0,x1),max(x0,x1),min(z0,z1),max(z0,z1),...more]};
// why the house can't stand here, or ""
const FRONT=[-1,1,-5,-3];
function siteWhy(q,n=HOUSE.stage(),growing){const P_=P&&P.m?back(P.m.position.x,P.m.position.z,q):null;for(const[k,l]of[["body",HOUSE.plan(n)],["door",[FRONT]]])for(const b of l){const[x0,x1,z0,z1]=block(b,q);
  for(let x=round(x0);x<round(x1);x++)for(let z=round(z0);z<round(z1);z++){const i=round(x-GX),j=round(z-GZ),o=at(i,j);if(o<0)return coast(x+.5,z+.5)>SAND?"Too close to the beach":"Not on the sand";if(!home.land.includes(o))return"Clear this land first";const w=taken(i,j);if(w)return k==="door"&&/path|landing/.test(w)?"":w;
   if(!growing)for(const it of home.items)if(!it.in&&covers(it,i,j)&&(k==="body"||PIECES[it.k].lay===1&&!PIECES[it.k].walk))return k==="door"?"Something stands in front of the door":"Something is built here"}
  if(!growing&&k==="body"&&P_&&P_[0]>b[0]-.35&&P_[0]<b[1]+.35&&P_[1]>b[2]-.35&&P_[1]<b[3]+.35)return"You are standing here"}return""}
// ---------- homes from before there was an island ----------
// where each piece of land used to be, and how far everything on it moves along with it
const WAS=[[0,20,18,27,()=>[22,8]],[0,10,9,18,()=>[9,18]],[10,20,9,18,()=>[35,18]],[0,10,0,9,()=>[19,16]],[10,20,0,9,()=>[25,16]],[0,20,-9,0,x=>[x<10?20:24,48]],[0,20,-18,-9,()=>[22,23]]];
// give: what to do with a piece that finds no place
function carry(h,give=()=>{}){if(!h||(h.v||1)>1)return h;const mine_=home;home=h;const out=h.items.filter(i=>!i.in&&PIECES[i.k]),rest=h.items.filter(i=>i.in||!PIECES[i.k]),done=[],late=[],full=new Set(),lay=i=>PIECES[i.k].lay,all=(i,x,y)=>{const[w,d]=spanOf(i.k,i.r),l=[];for(let a=0;a<w;a++)for(let b=0;b<d;b++)l.push([x+a,y+b]);return l},settled=h.stage!==undefined,
  fits=(i,x,y,l)=>all(i,x,y).every(([a,b])=>at(a,b)===l&&!taken(a,b)&&!(settled&&HOUSE.under(a,b))&&!full.has(lay(i)+":"+a+":"+b)),lay_=(i,x,y)=>{i.x=x;i.y=y;for(const[a,b]of all(i,x,y))full.add(lay(i)+":"+a+":"+b);done.push(i)};h.v=2;h.items=rest;
 for(const i of out){const l=WAS.findIndex(([a,b,c,d])=>i.x>=a&&i.x<b&&i.y>=c&&i.y<d);if(l<0||!h.land.includes(l)){give(i);continue}const[a,b]=WAS[l][4](i.x),x=i.x+a,y=i.y+b;fits(i,x,y,l)?lay_(i,x,y):late.push([i,x,y,l])}
 for(const[i,x,y,l]of late){let best=null,bd=1e9;for(let b=0;b<GD;b++)for(let a=0;a<GW;a++){const e=hypot(a-x,b-y);if(e<bd&&at(a,b)===l&&fits(i,a,b,l)){bd=e;best=[a,b]}}best?lay_(i,...best):give(i)}
 h.items=[...rest,...done];home=mine_;return h}
// ---------- the styles ----------
// lawn and wild: the ground, as in lib/facade.js; sand: what the sand is tinted with; sea: the water and what shines through it. big, low: what grows, and how often: [how often, kind, looks, size from, to]
const WOODS=[[10,"oak",["dusk","moss","teal"],.8,1.2],[4,"pine",["cold"],.8,1.2],[9,"oak",["dusk","moss","teal"],.5,.7],[4,"rock",["grey","dark","moss"],.45,.95]];
const STYLES={
 first:{name:"Green island",say:"Oaks, pines and warm sand. The island as you found it.",lawn:null,wild:[150,18,14],sand:0xffffff,sea:[0x5f9fe0,0x0c2c58],big:WOODS,low:[[24,"tuft",["green"],1,1.4],[3,"bloom",["pink","gold","mint"],1,1.2]],beach:[[5,"palm",["sea"],.95,1.25,.25],[4,"rock",["shore"],.45,.8,.4],[3,"drift",["pale"],.9,1.3],[5,"shell",["star"],.9,1.2],[9,"tuft",["dry"],.8,1.2],[4,"pebble",["shore"],.2,.4]],rim:["bloom",["pink","gold","mint"]],foot:"grass",shore:"sand",slab:[0x5d5880,0x504b72,0x6a658e],wood:[0x9a6a3e,0x86592f,0x5a3a2a],lamp:0xffc870},
 ruins:{name:"Slime isle",from:"The Stairwell",say:"Mossy ruins, glowing mushrooms and slime that has crept up from below.",lawn:[158,34,27,146,40,36,["#8dffe0"]],wild:[166,24,13],sand:0xa6cbb8,sea:[0x4fc49a,0x0a4440],big:[[9,"oak",["teal","moss"],.8,1.2],[7,"oak",["teal"],.5,.7],[5,"ashlar",["ruins"],.5,.9],[4,"glowcap",["cyan","mint"],1.3,2.1],[3,"rubble",["ruins"],1,1.6]],low:[[18,"tuft",["green"],1,1.4],[6,"heap",["goo"],1,1.7],[5,"heap",["moss"],1,1.6],[5,"glowcap",["cyan*","mint*"],.8,1.2],[3,"creeper",["ruins"],1,1.4]],beach:[[4,"rock",["moss"],.45,.9,.4],[4,"ashlar",["ruins"],.45,.7,.4],[3,"glowcap",["cyan"],.9,1.5],[4,"heap",["goo"],.9,1.4],[8,"tuft",["green"],.8,1.2],[3,"palm",["sea"],.9,1.15,.25]],rim:["glowcap",["cyan*","mint*"]],foot:"grass",shore:"gravel",slab:[0x4e7078,0x3f5e66,0x5f8288],wood:[0x5f6a5a,0x4e5a4c,0x36443c],lamp:0x7dffe0,mark:["idol","guard",1.05],trees:["oak",["teal","moss"]],stone:"moss",air:"ruins"},
 mire:{name:"Swamp isle",from:"Gullet Mire",say:"Crooked trees, toadstools taller than you, reeds and lily pads.",lawn:[88,38,25,66,34,34,["#e8f06a","#b8ff8a"]],wild:[94,30,11],sand:0x9a8a5c,sea:[0x7f9c4c,0x1c3818],big:[[10,"oak",["bog"],.8,1.2],[5,"oak",["bog"],.5,.7],[6,"toad",["plum","teal"],.8,1.5],[4,"rock",["moss"],.5,.9]],low:[[14,"tuft",["green"],1,1.4],[9,"reeds",["x"],.9,1.4],[5,"heap",["mire*"],1,1.7],[4,"glowcap",["green*"],.8,1.3],[3,"toad",["plum"],.3,.5]],beach:[[13,"reeds",["x"],.9,1.5],[4,"rock",["moss"],.45,.9,.4],[4,"toad",["teal","plum"],.4,.9,.2],[5,"heap",["mire*"],1,1.6],[2,"log",["bark"],.9,1.2,.4]],rim:["toad",["plum","teal"],.3],foot:"grass",shore:"mud",slab:[0x7a6242,0x6a5438,0x8a7250],wood:[0x6a5638,0x5a4830,0x3c3022],lamp:0xb8ff7a,mark:["idol","idol",1.06],trees:["oak",["bog"]],stone:"moss",air:"mire",pads:true},
 keep:{name:"Castle isle",from:"Castle Scowl",say:"Dark stone, thorns and empty armor keeping watch by torchlight.",lawn:[262,20,29,250,46,38,["#f0a8ff"]],wild:[264,20,13],sand:0xb4a8d0,sea:[0x5868cc,0x141044],big:[[9,"oak",["violet"],.8,1.2],[6,"oak",["violet"],.5,.7],[6,"ashlar",["keep"],.55,1],[4,"rock",["dark"],.5,1],[3,"pine",["cold"],.8,1.15]],low:[[16,"tuft",["night"],1,1.4],[8,"briar",["x"],.8,1.3],[5,"rubble",["keep*"],.9,1.4],[2,"glowcap",["violet*"],.8,1.2]],beach:[[6,"rock",["dark"],.45,1,.4],[5,"ashlar",["keep"],.45,.75,.4],[5,"briar",["x"],.8,1.2,.3],[8,"tuft",["night"],.8,1.2],[4,"pebble",["dark"],.2,.4]],rim:["glowcap",["violet*"]],foot:"grass",shore:"gravel",slab:[0x5d5878,0x4e4968,0x6e688c],wood:[0x5c4a5c,0x4c3c4e,0x342838],lamp:0xd8a0ff,mark:["idol","armour",.68],trees:["oak",["violet"]],stone:"dark",fire:0xc77dff,air:"keep"},
 deep:{name:"Ember isle",from:"The Howling Deep",say:"Black sand, basalt and embers, with fire glowing under the ground.",lawn:[16,24,21,22,20,36,["#ffb05a"]],wild:[12,20,10],sand:0x625a66,sea:[0x68788c,0x28161c],big:[[11,"ember",["ember"],.8,1.2],[6,"basalt",["x"],.9,1.6],[4,"rock",["burnt"],.5,1],[5,"ember",["ember"],.5,.7]],low:[[14,"tuft",["burnt"],1,1.4],[6,"heap",["ash*"],1,1.7],[5,"coals",["x*"],1,1.5],[4,"rubble",["deep*"],.9,1.4],[2,"bones",["x"],1,1.3]],beach:[[7,"basalt",["x"],.8,1.4,.35],[5,"rock",["burnt"],.45,.9,.4],[6,"tuft",["burnt"],.8,1.2],[4,"coals",["x*"],.9,1.3],[3,"bones",["skull"],1,1.2]],rim:["tuft",["burnt"]],foot:"dirt",shore:"gravel",slab:[0x5a464a,0x4a383c,0x6a5458],wood:[0x5a4440,0x4a3634,0x2e2224],lamp:0xff8a3a,mark:["idol","hound",.3],trees:["ember",["ember"]],stone:"burnt",fire:0,air:"deep",cracks:true,falls:"ash"},
 peak:{name:"Frost isle",from:"Frostfire Peak",say:"Snow on every tree, ice along the shore and a pale, cold sea.",lawn:[204,30,56,198,20,76,["#ffffff","#dff4ff"]],wild:[210,26,42],sand:0xe6f0ff,sea:[0x78bce8,0x123c68],big:[[12,"pine",["snow"],.8,1.25],[7,"pine",["snow"],.5,.7],[4,"monolith",["ice"],.7,1.3],[4,"rock",["grey"],.5,.95],[2,"spire",["x"],.9,1.3]],low:[[12,"heap",["snow*"],1,1.8],[12,"tuft",["cold"],1,1.3],[4,"rubble",["peak*"],.9,1.4],[2,"spire",["x"],.5,.8]],beach:[[5,"monolith",["ice"],.5,1.1,.35],[5,"heap",["snow*"],1,1.8],[4,"rock",["grey"],.45,.9,.4],[7,"tuft",["cold"],.8,1.1],[3,"spire",["x"],.6,1,.3]],rim:["tuft",["cold"]],foot:"snow",shore:"snow",slab:[0x8a9cbc,0x788aac,0x9cb0d0],wood:[0x7a6a64,0x6a5a56,0x4a4044],lamp:0x9fe4ff,mark:["idol","dragon",.27],trees:["pine",["snow"]],air:"peak",floes:true,falls:"snow"}};
for(const k in STYLES)STYLES[k].k=k;
const BOSS={ruins:"King Slime",mire:"Old Gullet",keep:"The Scowl",deep:"Cerberus",peak:"Rime and Ash"},LIST=Object.keys(STYLES),opened=k=>k==="first"||FAME.clears()[k]>0,style=()=>STYLES[home&&home.isle]||STYLES.first;
const RUINS_AIR=[0x9ad0cc,0x3c5450,.68,0xf0f4d0,.78,0x4a7f88,0x1c3a5c,0x7ad0b0,0xc4fff0],air=()=>{const k=style().air;return k==="ruins"?RUINS_AIR:k?ZONES[k].air:AIR.home};
// ---------- the ground: one sheet, and a small picture that says what lies where ----------
const X0=-40,Z0=-44,NX=160,NZ=140,D=.5;let tint=null,face=null;
// r: how far the coast is. g: whether it is cleared. b: what is next in line, a little lighter
function paint(sweep){if(!tint){tint=new T.DataTexture(new Uint8Array(NX*NZ*4),NX,NZ,T.RGBAFormat);tint.minFilter=tint.magFilter=T.LinearFilter;tint.far=new Float32Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)tint.far[j*NX+i]=coast(X0+(i+.5)*D,Z0+(j+.5)*D)}
 const d=tint.image.data,n=nextUp();for(let j=0,k=0;j<NZ;j++)for(let i=0;i<NX;i++,k++){const x=X0+(i+.5)*D,z=Z0+(j+.5)*D,o=own(x,z);if(sweep){if(o===sweep.i&&!lane(x,z))d[k*4+1]=255*sm((sweep.t-startOf(sweep,x,z)-.25)/.5);continue}d[k*4]=k01(tint.far[k]/32+.5)*255;d[k*4+1]=home.land.includes(o)||lane(x,z)?255:0;d[k*4+2]=o===n?255:0;d[k*4+3]=255}tint.needsUpdate=true}
const grounds={};
function soil(){const s=style(),l=FACADE.of(home).l,k=s.k+":"+l;if(grounds[k])return grounds[k];const m=landMat("mine"+(l==="first"?s.lawn?":@"+s.k:"":":"+l)).clone(),w=landMat("wild"+(s.k==="first"?"":":@"+s.k)).map;
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,{tint:{value:tint},wildMap:{value:w},sandMap:{value:SHORE.sand()},sandC:{value:new T.Color(s.sand)},grey:{value:s.k==="first"?0:s.k==="ruins"||s.k==="mire"?.45:.85}});q.vertexShader="varying vec2 vLand;\n"+q.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvLand=position.xz;");
  q.fragmentShader="uniform sampler2D tint,wildMap,sandMap;uniform vec3 sandC;uniform float grey;varying vec2 vLand;\n"+SHORE.NOISE+q.fragmentShader.replace("#include <map_fragment>",`{vec4 tn=texture2D(tint,(vLand-vec2(${X0}.,${Z0}.))/vec2(${NX*D}.,${NZ*D}.));float co=(tn.r-.5)*32.,na=0.,nb=0.,sa=0.;bool sandy=co<${(SAND+1.2).toFixed(1)};if(sandy||tn.g>.005&&tn.g<.995){na=ln(vLand*.8)-.5;nb=ln(vLand*2.9)-.5;} // anywhere else they can no longer change the answer
   float ow=smoothstep(.36,.64,tn.g+na*.42+nb*.24);
   vec3 g=mix(texture2D(wildMap,vUv*.93).rgb*(1.22+.4*tn.b),texture2D(map,vUv).rgb,ow);
   if(sandy)sa=ln(vLand*.43)-.5;float sk=1.-smoothstep(-.32,.32,co-${SAND.toFixed(1)}+sa*.9+nb*.7);if(sk>.002){vec3 sc=texture2D(sandMap,vLand/6.5).rgb;sc=mix(sc,vec3(dot(sc,vec3(.4,.5,.1))),grey);sc*=sandC*(.96+.16*sa+.05*nb);sc=mix(sc,sc*vec3(.62,.6,.68),1.-smoothstep(-.3,.3,co-.75-sa*.6));sc=mix(sc,sc*vec3(.8,.92,.95),1.-smoothstep(-2.4,0.,co));g=mix(g,sc,sk);}diffuseColor.rgb*=g;}`)};
 m.customProgramCacheKey=()=>"island";return grounds[k]=m}
let sheet=null;function land(){if(sheet)return sheet;const P=[],N=[],U=[],I=[],ix=new Map(),pt=(x,z)=>{const k=x*1000+z;let n=ix.get(k);if(n===undefined){ix.set(k,n=P.length/3);const h=(a,b)=>high(coast(a,b)),y=h(x,z),dx=(h(x+.4,z)-h(x-.4,z))/.8,dz=(h(x,z+.4)-h(x,z-.4))/.8,l=hypot(dx,1,dz);P.push(x,y,z);N.push(-dx/l,1/l,-dz/l);U.push(x/8,z/8)}return n},quad=(x,z,d)=>{const a=pt(x,z),b=pt(x,z+d),c=pt(x+d,z),e=pt(x+d,z+d);const y=n=>P[n*3+1];abs(y(b)-y(c))<=abs(y(a)-y(e))?I.push(a,b,c,b,e,c):I.push(a,b,e,a,e,c)};
 for(let x=X0;x<-X0;x+=2)for(let z=Z0;z<26;z+=2){let lo=99,hi=-99;for(let a=0;a<3;a++)for(let b=0;b<3;b++){const c=coast(x+a,z+b);lo=min(lo,c);hi=max(hi,c)}if(hi<-7)continue;if(lo>SAND+.6)quad(x,z,2);else for(let a=0;a<2;a++)for(let b=0;b<2;b++)quad(x+a,z+b,1)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setIndex(I);return sheet=g}
// ---------- the sea ----------
let waves=null,sea=null;function water(){if(waves)return waves;const L=[-480,-200,-110,-70];for(let v=-52;v<=52;v+=1.3)L.push(v);L.push(70,110,200,480);const n=L.length,P=[],H=[],U=[],N=[],C=[],I=[];for(const z of L)for(const x of L){const Z=z-9,c=coast(x,Z);C.push(c);P.push(x,0,Z);N.push(0,1,0);U.push(x/4,Z/4);H.push(c>0?-.5-high(c):min(5,-c*.34))}
 for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;if(min(C[a],C[a+1],C[a+n],C[a+n+1])<1.6)I.push(a,a+n,a+1,a+1,a+n,a+n+1)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setAttribute("shore",new T.Float32BufferAttribute(H,1));g.setIndex(I);return waves=g}
// ---------- what grows ----------
// draw into a group of its own
function into(make){const g=new T.Group(),top=world,was=heap,up=rise;g.userData.fixed=true;world=g;heap=new Map();rise=0;make(g);pour();world=top;heap=was;rise=up;top.add(g);return g}
const toss=g=>{if(!g)return;if(g.parent)g.parent.remove(g);g.traverse(o=>{NATURE.drop(o);if(o.isInstancedMesh){if(!o.userData.hull)o.geometry.dispose();o.dispose()}})};
const choose=(l,r)=>{let n=l.reduce((s,q)=>s+q[0],0)*r;return l.find(q=>(n-=q[0])<=0)||l[0]};
// everything that covers a piece of land nobody has cleared yet. The piece that is next has thinned out already
const plants={};function wild(i){const s=style(),R=seeded(401+i*37),l=[],thin=i===nextUp(),p=thin?post(i):[99,99],[x0,x1,z0,z1]=[[-12,12,-11,3],[-31,-12,-11,3],[12,31,-11,3],[-30,0,-21,-11],[0,30,-21,-11],[-28,28,3,17],[-28,28,-36,-21]][i];
 for(let x=x0+.35;x<x1;x+=1.22)for(let z=z0+.35;z<z1;z+=1.22){const X=x+R()*.75,Z=z+R()*.75,r=R(),t=R()*6.283,q=R(),v=R(),n=R()*4|0;if(coast(X,Z)<GREEN+.75||own(X,Z)!==i||lane(X-.6,Z)||lane(X+.6,Z)||lane(X,Z+.7)||hypot(X-p[0],Z-p[1])<1.6||i===5&&abs(X)<(Z>6?4.5:3.4))continue;if(X<x0+.4||X>x1-.3||Z>z1-.3)continue;
  if(thin){if(r<.09||r>.9){const g=choose(s.big,q);l.push([g[1],g[2][n%g[2].length],X,Z,mx(g[3],g[4],v)*.85,t,n,1])}else if(r<.3){const g=choose(s.low,q);l.push([g[1],g[2][n%g[2].length],X,Z,mx(g[3],g[4],v)*.8,t,n,0])}else if(r<.37)l.push([s.rim[0],s.rim[1][n%s.rim[1].length],X,Z,(s.rim[2]||1)*(.9+v*.3),t,n,0]);continue}
  const g=r<.42?choose(s.big,q):r<.8?choose(s.low,q):null;if(g)l.push([g[1],g[2][n%g[2].length],X,Z,mx(g[3],g[4],v),t,n,r<.42?1:0])}return l}
// away from the land you have cleared they are built from fewer faces, and each casts the shadow of a simple ball or cone: there are hundreds of them
const far=(x,z)=>![[2.4,0],[-2.4,0],[0,2.4],[0,-2.4]].some(([a,b])=>yours(x+a,z+b)&&coast(x+a,z+b)>0);
const HULL={pine:()=>new T.ConeGeometry(.92,2.9,6).translate(0,2.1,0),oak:()=>new T.IcosahedronGeometry(1,0).scale(1.05,.66,1.05).translate(0,2,0),ember:()=>new T.IcosahedronGeometry(1,0).scale(1.2,.4,1.2).translate(0,2.2,0),toad:()=>new T.IcosahedronGeometry(1,0).scale(.95,.4,.95).translate(0,1.5,0),low:()=>new T.IcosahedronGeometry(1,0).scale(.6,.6,.6).translate(0,.4,0)};let hullMat=null;const hulls={};
const sow=l=>{const by={};for(const q of l){const[k,look,x,z,s,t,n,big]=q;NATURE.set(k,look,x,z,s,t,n,{plain:!!big&&far(x,z),shade:.92+((n*7+x*3)%1+1)%1*.12});if(big){const h=HULL[k]?k:"low";(by[h]=by[h]||[]).push(q)}}
 hullMat=hullMat||new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});const M=new T.Matrix4();for(const h in by){const g=hulls[h]||(hulls[h]=HULL[h]()),m=new T.InstancedMesh(g,hullMat,by[h].length);g.userData.keep=true;by[h].forEach(([,,x,z,s],i)=>m.setMatrixAt(i,M.makeScale(s,s,s).setPosition(x,0,z)));m.castShadow=true;m.frustumCulled=false;m.renderOrder=-5;m.userData.hull=1;world.add(m)}};
const quiet=g=>{g.traverse(o=>{if(o.isMesh){o.userData.glow=1;if(!o.userData.hull)o.castShadow=false}});return g};
// the beach all round, with whatever washes up there. Things you would bump into go in solids
function beach(solids){const s=style(),R=seeded(977);for(let x=-36;x<36;x+=1.25)for(let z=-40;z<22;z+=1.25){const X=x+R()*.9,Z=z+R()*.9,r=R(),q=R(),t=R()*6.283,v=R(),n=R()*4|0,c=coast(X,Z);if(abs(X)<6.4&&Z>8||abs(X)<2.4&&Z>8)continue;
  if(c>.6&&c<GREEN+.1){if(r>.34)continue;const g=choose(s.beach,q),k=mx(g[3],g[4],v);if(g[5]&&(c<1.6||c>GREEN-.2))continue;rise=high(c)-.01;NATURE.set(g[1],g[2][n%g[2].length],X,Z,k,t,n);if(g[5]){const h=g[5]*k;solids.push([X-h,X+h,Z-h,Z+h,Infinity])}}
  else if(c<-3.4&&c>-12&&r<.018){rise=-.75;NATURE.set(...s.floes?["monolith","ice"]:["rock",s.k==="deep"?"burnt":s.k==="first"?"shore":s.k==="mire"||s.k==="ruins"?"moss":"dark"],X,Z,.8+v*1.1,t,n)}
  else if(s.floes&&c<-3&&c>-22&&r<.06){const w=.8+v*1.7;rise=0;bulk(w,.16,w*(.6+q*.5),X,-.45,Z,0xe4f4ff,0,t);bulk(w*.7,.1,w*.5,X+.1,-.35,Z,0xffffff,0,t+.4);bulk(w*1.05,.14,w*.66,X,-.55,Z,0x9fd0ee,0,t)}
  else if(s.pads&&c<-.7&&c>-6&&r<.13){rise=-.47;NATURE.set("lily",q<.3?"bloom":"pad",X,Z,.9+v*.7,t,n)}}rise=0;
 // where the grass meets the sand, on land you have cleared
 const e=seeded(55),[k,looks,big=1]=s.rim;for(let x=-31;x<31;x++)for(let z=-35;z<17;z++){const X=x+e(),Z=z+e(),r=e(),v=e(),n=e()*4|0,c=coast(X,Z);if(r>.3||c<SAND+.4||c>GREEN+1.5||at(floor(X-GX),floor(Z-GZ))>=0||lane(X,Z)||!home.land.includes(own(X,Z)))continue;r<.1?NATURE.set(k,looks[n%looks.length],X,Z,big*(.9+v*.3),v*6,n):NATURE.set("tuft",{keep:"night",deep:"burnt",peak:"cold"}[s.k]||"green",X,Z,.9+v*.4,v*6,n)}}
// the landing: planks out into the water, a boat, and the way up to the yard
function landing(solids){const s=style(),R=seeded(31),[a,b,c]=s.wood,W=(w,h,d,x,y,z,k,rx=0,ry=0,rz=0)=>bulk(w,h,d,x,y,z,k,rx,ry,rz);
 for(let z=FROM-.55,i=0;z<TO-.1;z+=.36,i++)W(2.3+(R()-.5)*.14,.09,.32,(R()-.5)*.05,deck(z+.2)-.045,z+.18,[a,b][i%2],0,(R()-.5)*.03);for(const q of[-1,1]){W(.12,.14,TO-FROM,q*.85,-.06,(FROM+TO)/2+.2,c);for(const z of[FROM+.6,FROM+3.1,TO-.25]){const y=high(coast(q,z));W(.2,.72-y,.2,q*1.18,(.72+y)/2,z,c,0,.2);W(.26,.07,.26,q*1.18,.74,z,a,0,.2);W(.24,.1,.24,q*1.18,.44,z,0xcdb890,0,.2);solids.push([q*1.18-.12,q*1.18+.12,z-.12,z+.12,.75])}}
 // a lantern at the end
 W(.14,1.7,.14,-1.02,.85,TO-.35,c);W(.46,.08,.08,-.84,1.66,TO-.35,c);lit(.22,.3,.22,-.66,1.42,TO-.35,s.lamp);W(.28,.06,.28,-.66,1.6,TO-.35,0x2c2430);W(.28,.05,.28,-.66,1.25,TO-.35,0x2c2430);
 // the boat that brought you
 {const X=2.35,Z=TO-1.8,Y=-.42;for(const q of[-1,1]){W(.12,.42,2.7,X+q*.52,Y+.12,Z,a,0,0,q*-.22);W(.16,.08,2.8,X+q*.58,Y+.34,Z,0xe0c8a0)}W(1,.1,2.6,X,Y-.02,Z,b);W(1.02,.42,.12,X,Y+.12,Z-1.34,b);W(.68,.44,.14,X,Y+.16,Z+1.46,b);W(.32,.46,.3,X,Y+.2,Z+1.66,0xe0c8a0);for(const z of[-.6,.6])W(1.06,.08,.32,X,Y+.26,Z+z,0xb08258);W(.07,.07,2.3,X+.16,Y+.42,Z-.1,0xd8b888,.06,.16);W(.05,.05,1.1,1.55,Y+.62,Z+.6,0xcdb890,0,1.571,-.35)}
 // stones up to the yard
 for(let z=FROM-1.2,i=0;z>-.6;z-=.98,i++){const w=1.35+R()*.35,x=(R()-.5)*.22;W(w,.07,.82,x,.012,z,s.slab[i%3],0,(R()-.5)*.14);if(R()<.4)W(.34,.06,.3,x+(R()<.5?-1:1)*(w/2+.3),.01,z+(R()-.5)*.3,s.slab[(i+1)%3],0,R()*3)}
 // what watches over the landing
 if(s.mark){const[k,l,q]=s.mark;for(const e of[-1,1]){NATURE.set(k,l+(e<0&&/hound|dragon/.test(l)?"<":""),e*2.75,8.1,q,0,0);solids.push([e*2.75-.45,e*2.75+.45,7.65,8.55,2])}}
 else for(const e of[-1,1]){NATURE.set("bush","sun",e*2.75,8.4,.9,e,1);solids.push([e*2.75-.3,e*2.75+.3,8.1,8.7,.7])}
 if(s.fire!==undefined){const F=[];for(const[x,z]of[[-2.6,4.2],[2.6,4.2],[-1.9,FROM-1],[1.9,FROM-1]]){NATURE.set("brazier","iron",x,z,.52,x,0);F.push([x,.72,z,.62,...s.fire?[s.fire]:[0xff8a3a]]);solids.push([x-.3,x+.3,z-.3,z+.3,1])}world.add(FLECK.flames(F))}
 // the wall you chose runs along the path
 const f=FACADE.of(home).y,cap=FACADE.CAPS[f];if(f!=="first")for(const q of[-1,1]){FACADE.fence(f,q*1.8,3.4,q*1.8,7,R);solids.push([q*1.8-.2,q*1.8+.2,3.4,7]);for(const z of[3.3,7.1]){W(.5,1.2,.5,q*1.8,.6,z,cap[0]);W(.64,.14,.64,q*1.8,1.26,z,cap[1])}}}
// a sign, and a rope along the border it belongs to
function borders(){const s=style();for(let i=1;i<LAND.length;i++)if(waiting(i)){const[x,z]=post(i),c=s.wood[2],b=s.wood[0];bulk(.13,1.2,.13,x,.6,z,c);bulk(1.5,.62,.12,x,1.18,z+.05,b);bulk(1.62,.09,.18,x,1.52,z+.05,c);bulk(.26,.24,.06,x,1.14,z+.14,0xffc857);bulk(.16,.16,.05,x,1.3,z+.13,0xaab4c8)}
 // rope posts where your land meets land that is still wild
 const n=(x,z)=>coast(x,z)>GREEN+.3,mine_=(x,z)=>home.land.includes(own(x,z)),next=(x,z)=>waiting(own(x,z)),pole=(x,z)=>bulk(.15,.82,.15,x,.41,z,s.wood[2]),run=(x0,z0,x1,z1)=>{const l=hypot(x1-x0,z1-z0),m=max(1,round(l/2));for(let k=0;k<m;k++){const a=k/m,b=(k+1)/m,X=mx(x0,x1,a),Z=mx(z0,z1,a),X1=mx(x0,x1,b),Z1=mx(z0,z1,b);if(!n(X,Z)||!n(X1,Z1)||lane(X,Z+.3)||lane(X1,Z1+.3))continue;pole(X,Z);pole(X1,Z1);for(let j=0;j<4;j++){const e=(j+.5)/4,y=.66-.14*sin(e*PI),w=l/m/4;bulk(x0===x1?.055:w+.03,.055,x0===x1?w+.03:.055,mx(X,X1,e),y,mx(Z,Z1,e),0xcdb890,x0===x1?.2*cos(e*PI):0,0,x0===x1?0:-.2*cos(e*PI))}}};
 for(const[x0,z0,x1,z1,a,b]of[[-12,-11,-12,3,0,1],[12,-11,12,3,0,2],[-12,-11,0,-11,0,3],[0,-11,12,-11,0,4],[-30,-11,-12,-11,1,3],[12,-11,30,-11,2,4],[0,-21,0,-11,3,4],[-28,-21,0,-21,3,6],[0,-21,28,-21,4,6],[-12,3,12,3,0,5],[-30,3,-12,3,1,5],[12,3,30,3,2,5]])if(home.land.includes(a)!==home.land.includes(b))run(x0,z0,x1,z1)}
// ---------- putting it all down ----------
let over={},trim=null,shoreG=null,cracks=null,lines=null;
function build(solids){const s=style();over={};sweep=null;paint();face=new T.Mesh(land(),soil());face.receiveShadow=true;face.userData.fixed=true;face.userData.glow=1;world.add(face);
 sea=new T.Mesh(water(),SHORE.water(s.k,...s.sea));sea.position.y=-.5;sea.frustumCulled=false;sea.userData.fixed=true;sea.userData.glow=1;sea.onBeforeRender=(r,q,c)=>{const a=c.matrixWorld.elements;SHORE.eye(a[12],a[14]+9)};world.add(sea);
 shoreG=into(()=>{beach(solids);landing(solids)});for(let i=1;i<LAND.length;i++)if(!home.land.includes(i))over[i]=quiet(into(()=>sow(wild(i))));trimmed();lines=new T.Group();lines.visible=false;world.add(lines);ruled();fire();for(const g of[shoreG])g.traverse(o=>{if(o.isMesh)o.userData.glow=1})}
function trimmed(){toss(trim);trim=into(borders)}
// fire under the ground of the ember isle, wherever nobody has cleared yet
function fire(){if(cracks){world.remove(cracks);cracks.userData.lava.dispose();cracks=null}if(!style().cracks)return;const R=seeded(66),l=[];for(let i=1;i<LAND.length;i++)if(!home.land.includes(i))for(let n=0;n<7;n++){const x=(R()-.5)*52,z=-35+R()*50;if(own(x,z)===i&&coast(x,z)>5&&!lane(x+1.5,z)&&!lane(x-1.5,z)&&!lane(x,z+1.5))l.push([x,z,R()*6,2.2+R()*1.6,R()*8|0])}for(let n=0;n<60&&l.length<34;n++){const a=R()*6.283,x=sin(a)*30*(.8+R()*.2),z=-9+cos(a)*26*(.8+R()*.2),c=coast(x,z);if(c>1.3&&c<2.8&&!lane(x,z))l.push([x,z,R()*6,1.2+R()*.8,R()*8|0])}if(!l.length)return;cracks=LAVA.mesh(l,(x,z)=>high(coast(x,z)));cracks.userData.fixed=true;cracks.userData.glow=1;world.add(cracks)}
// the squares you can build on, shown while you build
function ruled(){if(!lines)return;for(const o of[...lines.children]){lines.remove(o);o.geometry.dispose()}const P=[],U=[];for(let j=0;j<GD;j++)for(let i=0;i<GW;i++){let n=i;while(n<GW&&at(n,j)>=0&&home.land.includes(at(n,j))&&!lane(GX+n+.5,GZ+j+.5))n++;if(n===i)continue;const a=GX+i,b=GX+n,c=GZ+j,d=c+1;for(const[x,z]of[[a,c],[a,d],[b,c],[b,c],[a,d],[b,d]]){P.push(x,.034,z);U.push(x/8,z/8)}i=n}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));lines.add(new T.Mesh(g,landMat("grid")))}
// ---------- clearing a piece ----------
// it goes from the side you live on out to the beach: trees fall over, rocks break up, and the grass comes up behind
let sweep=null;const LONG=2.3,shapes=new Map();const distOf=(x,z)=>hypot(max(0,abs(x)-11),max(0,-10-z,z-2)),startOf=(s,x,z)=>LONG*k01((distOf(x,z)-s.lo)/(s.hi-s.lo));
const SOFT=new Set(["oak","pine","ember","toad","palm"]);
function clear(i,say_="Yours to build on"){finish();const l=plantsOf(i),d=l.map(q=>distOf(q[2],q[3])),s={i,t:0,lo:min(...d,3),hi:max(...d,8),big:[],low:[],hush:0,say:say_};toss(over[i]);delete over[i];
 for(const q of l)if(q[7]){const[k,look,x,z,w,t,n]=q,key=k+look+n;let m=shapes.get(key);if(!m){m=new T.Group();NATURE.pour([{...NATURE.one(k,look,0,0,1,0,n),m:NATURE._.get(k,look,n,true)}],m);shapes.set(key,m)}const o=m.clone();o.position.set(x,0,z);o.rotation.y=t;o.scale.setScalar(w);const g=new T.Group();g.userData.fixed=true;g.add(o);g.position.set(x,0,z);o.position.set(0,0,0);world.add(g);s.big.push({g,o,k,x,z,w,at:startOf(s,x,z),a:Math.atan2(x,z+4)+(random()-.5)*.9})}
 const strips=Array.from({length:12},()=>[]);for(const q of l)if(!q[7])strips[min(11,startOf(s,q[2],q[3])/LONG*12|0)].push(q);strips.forEach((q,n)=>{if(q.length)s.low.push({g:quiet(into(()=>sow(q))),at:(n+.4)/12*LONG})});sweep=s;trimmed()}
// as they were drawn, before the land became yours
function plantsOf(i){const l=home.land;home.land=l.filter(k=>k!==i);const q=wild(i);home.land=l;return q}
function finish(){const s=sweep;if(!s)return;sweep=null;for(const o of s.big)if(o.g.parent)o.g.parent.remove(o.g);for(const o of s.low)toss(o.g);if(!lobby||!lobby.isle)return;paint();
 // the next piece in line opens up a little
 const n=nextUp();if(n>0&&over[n]){toss(over[n]);over[n]=quiet(into(()=>sow(wild(n))))}trimmed();ruled();fire();drawHome();signs()}
function bits(x,z,c,n,v=2){for(let j=0;j<(calm?2:n);j++){const a=random()*6.283,q=v*(.4+random());FLECK.bit(c[random()*c.length|0],x+sin(a)*.2,.2+random()*.6,z+cos(a)*.2,.05+random()*.09,sin(a)*q,1.2+random()*2.2,cos(a)*q,.5+random()*.3)}}
function sweeping(dt){const s=sweep;s.t+=dt;s.hush-=dt;const p=P.m.position,noise=(k,o,v,r=1)=>{if(s.hush>0)return;s.hush=.12;SFX.play(k,{x:o.x,z:o.z,vol:v,rate:r*(.9+random()*.2)})};
 for(const o of s.big){const u=(s.t-o.at)/.62;if(u<=0||o.gone)continue;const soft=SOFT.has(o.k);if(!o.hit){o.hit=true;noise(soft?"chop":"mine",o,.5)}
  if(soft){const a=min(1,u);o.g.rotation.set(cos(o.a)*1.45*a*a,0,-sin(o.a)*1.45*a*a);if(u>=1&&!o.down){o.down=true;noise("log",o,.5);const X=o.x+sin(o.a)*o.w*1.3,Z=o.z+cos(o.a)*o.w*1.3;bits(X,Z,[0x8a5a33,0x9c6b3f,0x6b4128],4,1.6);if(!calm)DEEDS.leaves(X,Z,o.k==="ember"?"ember":"leaf",4,1.2,.9,0)}if(u>1){const k=max(.01,1-sm((u-1)/.7));o.o.scale.setScalar(o.w*k)}}
  else{const k=u<.35?1+.06*sin(u*90):max(.01,1-sm((u-.35)/.5));o.o.scale.setScalar(o.w*k);o.g.position.x=o.x+(u<.35?sin(u*110)*.03:0);if(u>.35&&!o.down){o.down=true;noise("rock_break",o,.45);bits(o.x,o.z,style().slab,6,2.2)}}
  if(u>1.72){o.gone=true;world.remove(o.g)}}
 for(const o of s.low){const u=(s.t-o.at)/.4;if(u>0)o.g.scale.y=max(.01,1-sm(u));if(u>1)o.g.visible=false}
 paint(s);if(s.t>LONG+1.15){const{i,say:q}=s;finish();SFX.play("level");for(let n=0;n<4;n++){const a=n*1.57+.5;spark(p.x+sin(a)*1.6,p.z+cos(a)*1.6,[0xffc857,0x7dffe0,0xff9ad8,0xffffff][n],.5)}if($("vault").hidden)cut(LAND[i].name,q,2.6)}}
// ---------- every frame ----------
function tick(dt,t){if(!sea)return;sea.position.y=-.5+SHORE.lap.value;if(sweep)sweeping(dt);if(P&&P.m){const p=P.m.position,c=coast(p.x,p.z);if(c<OUT+.5&&!onDeck(p.x,p.z)&&t-told>25){const[ix,iz]=input();if(hypot(ix,iz)>.4&&coast(p.x+ix*1.2,p.z+iz*1.2)<c-.3){told=t;say("The open sea. It gets too deep from here")}}}}
let told=-1e9;
const near=(x,z)=>k01(1-(coast(x,z)-1)/15);
const foot=(x,z)=>{if(onDeck(x,z))return"wood";const c=coast(x,z),s=style();if(-.5-high(c)>.04)return"water";if(c<SAND+.1)return s.shore;return abs(x)<.85&&z>-1&&z<FROM-1?"stone":s.foot};
// ---------- choosing a style ----------
function wear(k){if(!STYLES[k]||!opened(k)||(home.isle||"first")===k||HOUSE.busy())return;finish();if(k==="first")delete home.isle;else home.isle=k;saveHome();craftNote=STYLES[k].name+" it is.";HOUSE.redraw();J.flash=.6;SFX.play("level");showVault()}
const shop=()=>LIST.map(k=>{const s=STYLES[k],on=style().k===k,ok=opened(k);return{cat:"isle",id:"isle:"+k,name:s.name,on,tag:on?"In use":ok?"Yours":"Locked",low:ok?0:99,lowTag:"Locked",lowText:ok?undefined:"Beat "+BOSS[k]+" to open it",desc:s.say+(k==="first"?"":" In the style of "+s.from.replace(/^The /,"the ")+".")+(ok?" Free to switch as often as you like.":""),cost:null,acts:[on?{t:"In use",off:true}:{t:"Use this",sub:"free",off:!ok,go:()=>wear(k)}]}});
// a small picture of each: a round of land in its colours with a few of its plants
function model(k){const s=STYLES[k],g=new T.Group(),c=new T.Color(),L=s.lawn||FACADE.LAWN.first,disc=(r,h,y,q)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r*1.04,h,22),new T.MeshLambertMaterial({color:q}));m.position.y=y;g.add(m)};c.setHex(s.sea[0]).multiplyScalar(.8);disc(1.55,.1,.05,c.getHex());c.setHex(0xc8a878).multiply(new T.Color(s.sand));disc(1.3,.12,.12,c.getHex());c.setHSL(L[0]/360,L[1]/100,min(.7,L[2]/100+.08));disc(1.08,.14,.17,c.getHex());
 const was=heap,up=rise,R=seeded(12);heap={grown:[]};rise=.24;const put=(q,x,z,w)=>q&&NATURE.set(q[1],q[2][0],x,z,mx(q[3],q[4],.5)*w,R()*6,R()*4|0);put(s.big[0],-.5,-.42,.5);put(s.big[0],.5,-.5,.42);put(s.big[2],.72,.18,.5);put(s.big[3],-.72,.22,.45);put(s.low[0],.1,.55,.6);put(s.low[1],-.3,.5,.55);put(s.low[2],.3,.1,.5);if(s.mark)NATURE.set(s.mark[0],s.mark[1],0,.05,s.mark[2]*.55,0,0);NATURE.pour(heap.grown,g);heap=was;rise=up;return g}
// the whole island from above, for the land page
function map(i,b,big){const s=STYLES.first;for(let j=0;j<GD;j+=2)for(let q=0;q<GW;){const l=at(q+1,j+1);let n=q+2;while(n<GW&&at(n+1,j+1)===l&&n%8)n+=2;const x=(q+n)/2-GW/2,z=j+1-GD/2;q=n;const w=n-(x*2+GW-n);if(l<0){if(coast(GX+x+GW/2,GZ+j+1)>.4)b(w*.058,.1,.116,x*.058,.05,z*.058,0xd8b888);continue}const me=l===i,ow=l===0||big&&home.land.includes(l),h=me?.3:.19;b(w*.058-.004,h,.112,x*.058,h/2,z*.058,me?0xffc857:ow?(l%2?0x5cab60:0x52a058):l%2?0x35554a:0x2c4a40)}
 b(.5,.24,.26,0,.3,(-8-GZ-GD/2)*.058,0xd9c6a4);b(.58,.1,.36,0,.46,(-8-GZ-GD/2)*.058,0x23707c);b(.56,.1,.2,0,.54,(-8-GZ-GD/2)*.058,0x1b5866);b(.1,.06,.42,0,.05,1.66,0x86592f)}
return{coast,own,y,wet,free,at,size,edge,taken,waiting,nextUp,post,facing,spot,there,back,block,siteWhy,carry,STYLES,LIST,opened,style,air,build,clear,finish,tick,near,foot,wear,shop,model,map,lines:()=>lines,sweeping:()=>!!sweep,falls:()=>style().falls||"rain",FRONT,FROM,onDeck,_:{high,lane,wild,stands,sweep:()=>sweep}}})();
