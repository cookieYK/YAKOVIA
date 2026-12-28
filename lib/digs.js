"use strict";
// Yakovia: what grows where in the wilds, and the old dig sites. The better the wood and ore, the nearer it is
// to the hard dungeons; woods stand round both towns; and ore lies in outcrops or in pits somebody dug long ago
const DIG_PLACES={"12,3":"quarry","15,6":"quarry","12,10":"quarry","14,20":"quarry","19,11":"quarry","7,16":"quarry",
 "10,8":"dig","25,15":"dig","22,17":"dig","8,21":"dig","1,4":"geode","24,7":"geode","24,25":"geode"},
 DIG_NAMES={quarry:"Old quarry",dig:"Iron diggings",geode:"Crystal crater"},DIG_HUE={quarry:"#d8d2e8",dig:"#ffb27a",geode:"#dc92ff"},
 // which ore: down in the pit first, then what lies about outside
 DIG_ORE={quarry:[["stone","copper","stone","copper"],["stone","copper"]],dig:[["iron","iron","stone"],["iron","stone"]],geode:[["crystal","iron","crystal"],["iron"]]},
 // what the ore keeps clear of: x, z, how far
 DIG_CLEAR={quarry:[[.4,-.4,1.75]],dig:[[0,-2,1.9],[0,.7,1.35]],geode:[[-.2,-1,1.8],[3,.9,1.5]]},
 // each site is turned its own way, and every other one is mirrored, so no two look alike
 DIG_LIST=Object.entries(DIG_PLACES).map(([k,kind],n)=>{const[i,j]=k.split(",");return{key:k,x:(i-13)*10,z:(j-13)*10,kind,n,flip:n%2?-1:1,turn:[.5,-.4,.15,-.6,.35,-.15,.6][n%7],base:null}});
// from the site's own directions to the wilds' and back. The way in is at plus z
const digOut=(g,x,z)=>{const c=Math.cos(g.turn),s=Math.sin(g.turn);x*=g.flip;return[x*c+z*s,z*c-x*s]},digIn=(g,x,z)=>{const c=Math.cos(g.turn),s=Math.sin(g.turn);x-=g.x;z-=g.z;return[(x*c-z*s)*g.flip,x*s+z*c]};
const rampTo=(a,b,v)=>{const k=Math.max(0,Math.min(1,(v-a)/(b-a)));return k*k*(3-2*k)};
function digNear(x,z){let best=99,at=null;for(const g of DIG_LIST){const d=Math.hypot(x-g.x,z-g.z);if(d<best){best=d;at=g}}return[best,at]}
// is a spot in a dig, or on the clear way up to it
const digWay=(x,z)=>{const[d,g]=digNear(x,z);if(d<7.8)return true;if(d>15)return false;const[a,b]=digIn(g,x,z);return b>0&&Math.abs(a)<2.9};
// how far down the ground is dug, in the site's own directions
const DIG_DEEP={
 // square cut, in two steps
 quarry(x,z){const out=Math.max(Math.abs(x)/4.5,Math.abs(z+.2)/4),low=Math.max(Math.abs(x-.7)/2.9,Math.abs(z-.2)/2.6);return(.8*(1-rampTo(.88,1.06,out))+.85*(1-rampTo(.8,1.1,low)))*(Math.abs(x)<1.9?1-rampTo(1,5.6,z):1)},
 // an uneven hollow, scraped out by hand
 dig(x,z,g){const a=Math.atan2(z,x),r=Math.hypot(x,z)/(1+.13*Math.sin(3*a+g.n)+.08*Math.sin(5*a+g.n*2));return 1.15*(1-rampTo(1.9,4.7,r))},
 // blown open: deep in the middle, thrown up round the edge
 geode(x,z){const r=Math.hypot(x,z),way=z>0?Math.max(0,1-Math.abs(x)/2.4):0;return 1.95*(1-rampTo(1.7,4.3+way*1.3,r))-.75*rampTo(3.6,4.7,r)*(1-rampTo(5,7,r))*(1-way)}};
// the ground is levelled round a dig, then dug
function digShape(x,z,h,ground){const[d,g]=digNear(x,z);if(d>=9.5)return h;if(g.base===null)g.base=ground(g.x,g.z);h+=(g.base-h)*(1-rampTo(5.4,9.5,d));return h-DIG_DEEP[g.kind](...digIn(g,x,z),g)}
// walking to something in a dig: where to head first, as the only way in is the front. Null when there is nothing in the way
// snags: how often it has caught on something. Each time it tries another line, and then the other way round
function digPath(x,z,X,Z,snags=0){let[d,g]=digNear(X,Z);if(d>5.4)[d,g]=digNear(x,z);if(!g||d>9)return null;const a=digIn(g,x,z),b=digIn(g,X,Z),ra=Math.hypot(...a),rb=Math.hypot(...b),ina=ra<4.4,inb=rb<4.4,way=(u,v)=>{const[p,q]=digOut(g,u,v);return[g.x+p,g.z+q]};
 if(ina&&inb)return null;if(ina)return Math.abs(a[0])>.9||a[1]<1.5?way(0,2.6):way(0,6.8);
 const ta=Math.atan2(a[0],a[1]),round=to=>{let turn=to-ta;turn=Math.atan2(Math.sin(turn),Math.cos(turn));if(snags>5&&snags<12&&Math.abs(turn)>.5)turn=-turn;const t=ta+Math.sign(turn)*Math.min(.5,Math.abs(turn));const r=[7.7,8.7,7.1,9.4][snags%4];return way(Math.sin(t)*r,Math.cos(t)*r)};
 if(inb)return Math.abs(a[0])<1&&a[1]>0?(a[1]>3.2?way(0,2.6):null):Math.abs(ta)<.4?way(0,ra>7.4?6.6:5.6):round(0);
 // both outside: only go round if the pit lies between
 const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=-(a[0]*(b[0]-a[0])+a[1]*(b[1]-a[1]))/l/l;return t>0&&t<1&&Math.abs(a[0]*b[1]-a[1]*b[0])/l<5.4?round(Math.atan2(b[0],b[1])):null}
// where the ore of a site lies: scattered, never in the way in and never on top of anything
function digOres(g){const R=seeded(g.n*7919+313),L=[],ok=(x,z)=>L.every(o=>Math.hypot(o[1]-x,o[2]-z)>2)&&DIG_CLEAR[g.kind].every(c=>Math.hypot(c[0]-x,c[1]-z)>c[2])&&Math.hypot(x+3,z-5)>2.1&&!(Math.abs(x)<1.5&&z>0)&&(far||g.kind!=="quarry"||x>-1.7&&x<3.7&&z>-1.65||x<-3&&x>-3.7&&z>1.3);let far=0;
 DIG_ORE[g.kind].forEach((list,out)=>{far=out;for(const kind of list)for(let t=0;t<60;t++){const a=R()*6.283,r=far?5.9+R()*1.3:1.8+R()*1.6,x=Math.cos(a)*r,z=Math.sin(a)*r;if(!ok(x,z))continue;L.push([kind,x,z,.78+R()*.34]);break}});return L.map(([kind,x,z,k])=>[kind,...digOut(g,x,z),k])}
// the colour of trodden, dug over ground
const DIG_TINT={quarry:[2,1.2,2.35],dig:[2.5,1.05,1.25],geode:[1.9,.92,2.35]};
function digTint(x,z){const[d,g]=digNear(x,z);if(d>7)return null;return[DIG_TINT[g.kind],.85*(1-rampTo(3.4,6.6,d+.35*Math.sin(x*1.9+z)+.3*Math.sin(z*2.3-x)))]}
// ---- how good the wood and ore of a spot is: 0 the simplest, 1 the middling, 2 the best ----
const HARD={mire:1.5,keep:2.9,deep:3.2,peak:3.5};
function landTier(x,z){const home=Math.hypot(x,z+135);let t=Math.min(1.3,home/105);for(const k in HARD){const Z=ZONES[k];t=Math.max(t,HARD[k]*(1-rampTo(Z.r*.85,Z.r+40,Math.hypot(x-Z.x,z-Z.z))))}return Math.min(t,.35+home/45)+.22*Math.sin(x*.13+1)*Math.sin(z*.12-2)}
const stepOf=t=>t<.8?0:t<1.9?1:2;
// the better a kind is, the fewer there are of it, even where the best grows. k: 0 to 1
const ORE_ODDS=[[.6,1],[.3,.56],[.24,.4,.78]],WOOD_ODDS=[[1,1],[.5,1],[.3,.7]],pickOf=(odds,names,t,k)=>{const[a,b]=odds[stepOf(t)];return names[k<a?0:k<b||b===1?1:2]};
const oreOf=(t,k)=>{const o=ORE_ODDS[stepOf(t)],i=o.findIndex(v=>k<v);return["stone","copper","iron","crystal"][i<0?o.length:i]},woodOf=(t,k)=>pickOf(WOOD_ODDS,["oak","pine","ember"],t,k);
// ---- the woods round the towns ----
// how deep in a town's own wood a spot is. The Retreat's lies along its south wall, Gravemoor's along its west
function townWood(x,z){return Math.max((1-rampTo(13,24,z+135))*(1-rampTo(46,66,Math.abs(x))),(1-rampTo(13,24,135-x))*(1-rampTo(40,60,Math.abs(z+8))))}
// trees set out in pairs along the road to each gate
const AVENUE=[];for(let n=0;n<5;n++)for(const s of[-1,1]){AVENUE.push([s*5.5,-128+n*5.6,"oak"]);AVENUE.push([128-n*5.6,s*5.5,"pine"])}
// woods of one kind keep together
const groveMix=(x,z)=>.5+.31*(Math.sin(x*.083+z*.031+2.1)+Math.sin(z*.091-x*.027-1.2));
// how likely a tree is: thick in the woods, a few by the water, next to none in the meadows
const ZONE_GROWS={peak:[.27,.36],mire:[.3,.12],keep:[.34,.24],deep:[.17,.4]};
function woodAt(x,z,zone){if(digWay(x,z))return 0;const open=rampTo(6.2,9,digNear(x,z)[0]);if(zone)return ZONE_GROWS[zone][0]*open;const mood=moodOf(x,z),pond=pondAt(x,z)[0];let w=.05+.8*rampTo(.05,1.15,lieOf(x,z));if(pond<6)w=Math.max(w,.34);if(mood>1.1)w*=.25;if(landTier(x,z)>1.9)w=Math.max(w,.4);return Math.max(w,.88*townWood(x,z))*open}
// fills one square. free: whether nothing is within that many steps; put: sets something down
function plantSquare(x0,z0,R,zone,free,put){const mid=[x0+5,z0+5],town=townWood(...mid);
 for(const[x,z,kind]of AVENUE)if(x>=x0&&x<x0+10&&z>=z0&&z<z0+10)put(kind,x,z,1.02+R()*.08,kind==="oak"?1:0);
 // ore keeps together in outcrops, mostly where the land is bare
 const rocky=zone?ZONE_GROWS[zone][1]:town>.3?0:rampTo(.4,-.9,lieOf(...mid))*.5+.12;
 if(R()<rocky){const cx=x0+3+R()*4,cz=z0+3+R()*4,n=2+R()*2.6|0,t=landTier(cx,cz),a0=R()*6;for(let i=0;i<n;i++){const a=a0+i*6.283/n+R()*.5,r=1.25+R()*.35,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,k=R();if(!digWay(x,z)&&free(x,z,1.75))put(oreOf(zone==="mire"?1:t,k),x,z,.8+R()*.4)}}
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){const x=x0+(a+.5)*3.333+(R()-.5)*3.1,z=z0+(b+.5)*3.333+(R()-.5)*3.1,r=R(),q=R(),k=R(),w=woodAt(x,z,zone);if(!free(x,z,2.3))continue;
  if(r<w)put(zone==="mire"?(q<.75?"oak":"pine"):zone==="peak"?(q<.78?"pine":"ember"):zone?(q<.5?"ember":q<.8?"pine":"oak"):townWood(x,z)>.3?(z<-90?"oak":"pine"):woodOf(landTier(x,z)+(q-.5)*.3,groveMix(x,z)+(q-.5)*.3),x,z,.88+k*.32);
  else if(r>(!zone&&moodOf(x,z)>1.3?.74:pondAt(x,z)[0]<8?.88:.918)&&digNear(x,z)[0]>6)put(ALCH.grows(x,z,zone,q),x,z,.88+k*.3)}}
// ---- the look of a dig ----
// B and L are bulk and lit in the site's own directions, with 0,0 the middle. at(x,z): stand what comes next on the ground there
const DIG_LOOK=(()=>{const W=[0x6b4a38,0x7a563f,0x5a3d30],pick=(R,l)=>l[R()*l.length|0];
 const tools=(g,X0,Z0,solid)=>{const turned=f=>(w,h,d,x,y,z,c,rx=0,ry=0,rz=0)=>{const[a,b]=digOut(g,x,z);f(w,h,d,a+5,y,b+5,c,rx,ry*g.flip+g.turn,rz*g.flip)},B=turned(bulk),L=turned(lit),hi=(x,z)=>{const[a,b]=digOut(g,x,z);return landY(g.x+a,g.z+b)},at=(x,z)=>{rise=hi(x,z)},S=(x,z,r,h)=>{const[a,b]=digOut(g,x,z);solid(a+5,b+5,r,r,h)};
  const beam=(x,y,z,X,Y,Z,t,c)=>{const dx=X-x,dy=Y-y,dz=Z-z,l=Math.hypot(dx,dy,dz);B(l,t,t,(x+X)/2,(y+Y)/2,(z+Z)/2,c,0,-Math.atan2(dz,dx),Math.asin(dy/l))},
  lamp=(x,z,c,h=1.7)=>{at(x,z);B(.13,h,.13,x,h/2,z,W[2]);B(.5,.08,.08,x+.18,h-.06,z,W[2]);B(.24,.05,.24,x+.36,h-.16,z,0x2c2430);L(.2,.28,.2,x+.36,h-.33,z,c);B(.26,.05,.26,x+.36,h-.5,z,0x2c2430);S(x,z,.13,Infinity)},
  crate=(x,z,w,ry)=>{B(w,w,w,x,w/2,z,0x8a664c,0,ry,0);for(const y of[.18,.82])B(w*1.06,.08,w*1.06,x,w*y,z,0x54403a,0,ry,0)},
  pickaxe=(x,z,ry)=>{at(x,z);B(.08,1.05,.08,x,.48,z,W[1],-.32,ry,0);B(.7,.1,.11,x-Math.sin(ry)*.17,.96,z-Math.cos(ry)*.17,0xaab4c8,-.32,ry,0)},
  heap_=(R,x,z,r,C)=>{at(x,z);for(let i=0;i<13;i++){const a=R()*6.28,q=R()*r,k=(.26+R()*.36)*r;B(k*1.2,k*.8,k,x+Math.cos(a)*q,.1+(r-q)*.42,z+Math.sin(a)*q*.8,pick(R,C),R(),R()*3,R())}S(x,z,r*.7,.7)},
  rubble=(R,n,r,C)=>{for(let i=0;i<n;i++){const a=R()*6.28,q=r*Math.sqrt(R()),x=Math.cos(a)*q,z=Math.sin(a)*q,k=.12+R()*.22;at(x,z);B(k*1.3,k*.8,k,x,k*.3,z,pick(R,C),R(),R()*3,R())}};return{B,L,at,hi,S,beam,lamp,crate,pickaxe,heap_,rubble}};
 return{
 // square cut stone in steps, a crane, and blocks left where they were cut
 quarry(R,solid,g){const{B,L,at,hi,S,beam,lamp,crate,pickaxe,heap_,rubble}=tools(g,0,0,solid),C=[0x6a6584,0x5f5a78,0x757090],T=0x827d9b,M=0x5f8060;
  // one block of a wall. ix, iz: the way the pit lies
  const cut=(x,z,ix,iz,w)=>{const low=hi(x+ix*.75,z+iz*.75),top=Math.max(low+.35,hi(x-ix*.75,z-iz*.75)),h=top-low+.12-(R()<.16?.4:0);rise=low;const a=ix?w*.86:w*.98,b=ix?w*.98:w*.86;B(a,h+.3,b,x,h/2-.15,z,pick(R,C),0,(R()-.5)*.03,0);B(a*.98,.09,b*.98,x,h-.02,z,R()<.25?M:T,0,0,0);if(R()<.6)for(const t of[-.3,0,.3])B(ix?.05:.06,h*.7,ix?.06:.05,x+ix*a*.5+(ix?0:t),h*.5,z+iz*b*.5+(ix?t:0),0x2c2638)};
  for(let i=0;i<8;i++)cut(-4.03+i*1.15,-4.2,0,1,1.15);for(let i=0;i<6;i++){cut(-4.55,-3.3+i*1.15,1,0,1.15);if(i<4+g.n%2)cut(4.55,-3.3+i*1.15,-1,0,1.15)}
  for(let i=0;i<5;i++)cut(-1.55+i*1.15,-2.65,0,1,1.15);for(let i=0;i<3;i++)cut(-2.6,-1.75+i*1.15,1,0,1.15);
  for(let i=0;i<6;i++)S(-2.1+i*1.05,-2.65,.46,.9);for(let i=0;i<3;i++)S(-2.6,-1.75+i*1.1,.46,.9);for(let i=0;i<9;i++)S(-4.1+i*1.03,-4.3,.5);for(let i=0;i<7;i++){S(-4.65,-3.4+i*1.02,.5);if(i<5+g.n%2)S(4.65,-3.4+i*1.02,.5)}
  at(.4,-.4);B(1.5,.7,1,.2,.32,-.5,C[2],0,.1,0);B(1.44,.08,.94,.2,.68,-.5,T,0,.1,0);for(const t of[-.45,0,.45])B(.08,.24,.1,.2+t,.8,-.5-t*.1,0x3c384c,.2,0,0);if(g.n%3)B(.8,.5,.7,1.35,.24,.2,C[0],0,.5,0);S(.2,-.5,.72,.7);
  rubble(R,9,3,C);pickaxe(-.9,.15,1.2);
  if(g.n%2===0){ // the crane still stands at some
   const x=5.5,z=-.6;at(x,z);B(.32,3.6,.32,x,1.75,z,W[2]);B(.9,.22,.9,x,.08,z,W[0]);beam(x,3.35,z,2.3,3.85,-.5,.2,W[1]);beam(x,2.1,z,3.7,3.55,-.55,.14,W[2]);beam(x,3.4,z,x+.9,.1,z+1.5,.06,0xb8a27a);B(.42,.42,.55,x,1.1,z,W[1]);S(x,z,.32,Infinity);B(.05,1.5,.05,2.4,3.05,-.5,0xb8a27a);B(.8,.5,.6,2.4,2.1,-.5,C[2],0,.3,0);for(const s of[-1,1])B(.05,.56,.66,2.4+s*.2,2.1,-.5,0xb8a27a,0,.3,0)}
  else{at(4.6,4.4);for(const[x,y,z]of[[4.2,.24,4.4],[5.2,.24,4.4],[4.7,.72,4.4]])B(.92,.46,.7,x,y,z,pick(R,C),0,(R()-.5)*.12,0);S(4.7,4.4,.7,.9);beam(5.8,.12,2,5.8,.12,3.8,.14,W[1]);beam(6.3,.12,2,6.3,.12,3.8,.14,W[0]);for(const z of[2.3,3,3.6])B(.8,.08,.2,6.05,.2,z,W[2])}
  heap_(R,-5.5,3.6,.95,C);lamp(1.9,5.4,0xffc870)},
 // timber and earth: a frame over the shaft, rails, planks holding back the bank
 dig(R,solid,g){const{B,L,at,hi,S,beam,lamp,crate,pickaxe,heap_,rubble}=tools(g,0,0,solid),C=[0x5a4a48,0x4c3e42,0x6a5852],D=[0x5c5672,0x4e4964,0x6a6480];
  for(let n=0;n<17;n++){const a=(188+n*10.2)/57.296,x=Math.cos(a)*4.15,z=Math.sin(a)*4.15,h=1.05+R()*.75;if(R()<.1)continue;at(x*.93,z*.93);B(.62,h,.13,x,h/2,z,W[n%3],(R()-.5)*.1,-a+1.571,(R()-.5)*.09);if(n%4===0)B(.17,h+.4,.2,x*.965,h/2+.1,z*.965,W[2],0,-a+1.571,0)}
  for(let n=0;n<9;n++){const a=(192+n*20.5)/57.296;S(Math.cos(a)*4.25,Math.sin(a)*4.25,.42)}
  // the shaft and the wheel over it
  at(0,-2);const x=0,z=-2;B(1.8,.07,1.8,x,.04,z,W[2]);B(1.36,.05,1.36,x,.075,z,0x0c0a14);for(const s of[-1,1]){B(1.9,.22,.24,x,.14,z+s*.8,W[0]);B(.24,.22,1.9,x+s*.8,.14,z,W[1]);beam(x+s*.95,0,z+.75,x+s*.1,3.3,z,.18,W[1]);beam(x+s*.95,0,z-.75,x+s*.1,3.3,z,.18,W[2])}B(1.3,.14,.16,x,1.7,z+.36,W[0]);B(.5,.16,.3,x,3.3,z,W[2]);for(let i=0;i<8;i++){const a=i*.785;B(.3,.1,.12,x+Math.cos(a)*.38,3.36+Math.sin(a)*.38,z+.24,0x4a4658,0,0,a+1.571)}for(const a of[0,1.571])B(.72,.05,.06,x,3.36,z+.24,0x5c5870,0,0,a+.4);B(.04,3,.04,x,1.7,z+.1,0xb8a27a);S(x,z,1,Infinity);
  // rails out of the pit, following the ground
  for(let i=0;i<9;i++){const Z=-.7+i*.66,h0=hi(0,Z-.33),h1=hi(0,Z+.33),q=Math.atan2(h0-h1,.66);rise=(h0+h1)/2;for(const s of[-.42,.42])B(.08,.08,.72,s,.12,Z,0x8a90a8,q,0,0);if(i!==6)B(1.3,.07,.22,0,.05,Z,W[i%3],q,(R()-.5)*.14,0)}
  at(0,.7);B(.95,.1,1.2,0,.34,.7,0x4a4658);for(const s of[-1,1]){B(.1,.55,1.26,s*.46,.62,.7,0x5c5870,0,0,s*-.12);B(.94,.55,.1,0,.62,.7+s*.6,0x5c5870);for(const t of[-.38,.38])B(.08,.28,.28,s*.43,.22,.7+t,0x33303f)}for(let i=0;i<4;i++)B(.3,.26,.3,-.2+R()*.4,.84,.4+R()*.6,D[i%3],R(),R(),R());for(let i=0;i<3;i++)L(.12,.12,.12,-.25+R()*.5,.99,.45+R()*.5,0xffb27a,R(),R(),0);S(0,.7,.56,.8);
  heap_(R,-5.4,3.2,1.15,C);heap_(R,5.6,-1.4,.85,D);rubble(R,8,3.4,[...C,...D]);lamp(1.7,5,0xffb060);
  if(g.n%2){at(4.7,4.6);crate(4.4,4.8,.62,.2);crate(5.1,4.4,.46,.7);S(4.7,4.6,.5,.6);pickaxe(3.7,4.7,.5)}else{ // a barrow on its side
   at(4.6,4.6);B(1,.12,.7,4.6,.42,4.6,W[1],1.1,.4,0);B(1,.4,.1,4.6,.3,4.85,W[0],.2,.4,0);B(.34,.34,.1,5.3,.2,4.3,0x4a4658,0,.4,.6);beam(4.2,.4,4.4,3.3,.1,4.1,.07,W[2]);S(4.6,4.6,.45,.6);pickaxe(5.6,3.4,2)}},
 // a crater with its rock thrown outward, crystal growing in the broken faces, and what the diggers left
 geode(R,solid,g){const{B,L,at,hi,S,beam,lamp,crate,pickaxe,rubble}=tools(g,0,0,solid),C=[0x453c69,0x3a3160,0x51487a],P=[0x9a54e8,0xc77dff,0x7a5cff],crystal=(x,y,z,h,w,tx,tz,c)=>{const ry=R()*3;L(w,h,w,x+Math.sin(-tz)*h*.4,y+h*.4,z+Math.sin(tx)*h*.4,c,tx,0,tz);L(w*.55,h*1.14,w*.55,x+Math.sin(-tz)*h*.42,y+h*.43,z+Math.sin(tx)*h*.42,0xecc4ff,tx,0,tz)};
  for(let n=0;n<17;n++){const a=n/17*6.283+(R()-.5)*.16;if(Math.sin(a)>.8)continue;const c=Math.cos(a),s=Math.sin(a),r=4.5+R()*.5,x=c*r,z=s*r,h=(s<0?1.7:.75)+R()*(s<-.3?1.7:.5),w=.85+R()*.55;at(x*.95,z*.95);B(w,h,w*.8,x,h*.36,z,C[n%3],s*.42,-a*0+R()*.5,-c*.42);B(w*.66,h*.8,w*.6,x+c*.5,h*.24,z+s*.5,C[(n+1)%3],s*.7,R(),-c*.7);S(x,z,.52);
   if(n%2===0){const k=.5+R()*.5;crystal(x*.88,.1,z*.88,k,.17,-s*.75,c*.75,P[n%3]);if(R()<.6)crystal(x*.88+s*.3,.05,z*.88-c*.3,k*.6,.12,-s*1.1,c*1.1,P[(n+1)%3])}}
  // the heart of it
  at(-.2,-1);B(1.9,.3,1.6,-.2,.05,-1,C[1],.06,.4,.05);crystal(-.2,.1,-1,2.5,.46,-.06,.05,P[1]);for(const[a,h,w,t]of[[.5,1.5,.3,.4],[1.7,1.1,.26,.6],[2.9,1.7,.3,.36],[4,1.2,.24,.6],[5.2,1,.24,.7]])crystal(-.2+Math.cos(a)*.42,.06,-1+Math.sin(a)*.42,h,w,Math.sin(a)*t,-Math.cos(a)*t,P[(a*2|0)%3]);S(-.2,-1,.8,Infinity);
  for(let i=0;i<14;i++){const a=R()*6.28,r=1.4+R()*2.6,x=Math.cos(a)*r,z=Math.sin(a)*r,k=.1+R()*.14;at(x,z);L(k,k*2.2,k,x,k*.7,z,P[i%3],R()*.8-.4,R()*3,R()*.8-.4)}rubble(R,8,3,C);
  // a staging of poles with a ladder, one leg gone
  {const x=3,z=.9;const y=hi(x,z);rise=y;for(const[a,b,h]of[[-.8,-.7,2.3],[.8,-.7,2.6],[.8,.7,2.4],[-.8,.7,1.2]])B(.14,h,.14,x+a,h/2-.1,z+b,W[1],0,0,h<2?.2:0);for(let i=0;i<4;i++)B(1.9,.08,.4,x,1.72-(i>2?.22:0),z-.64+i*.43,W[i%3],i>2?.35:0,0,(R()-.5)*.05);beam(x-.8,.3,z-.7,x+.8,1.5,z-.7,.09,W[2]);for(const s of[-.2,.2])beam(x-1.5,0,z+s-.2,x-.85,1.85,z+s-.2,.08,W[0]);for(let i=0;i<4;i++)B(.07,.07,.42,x-1.4+i*.16,.3+i*.44,z-.2,W[2]);S(x,z,.85,Infinity)}
  at(3.6,5.6);crate(3.6,5.6,.66,.3);for(const t of[-.14,.12])L(.14,.4,.14,3.6+t,.78,5.6,0xd9a0ff,t*3,0,-t*3);S(3.6,5.6,.4,.6);pickaxe(2.9,5.7,.6);lamp(-1.9,5.5,0xd9a0ff)}}})();
