"use strict";
// The four wild areas: a mountain, a swamp, a castle and a cave. Each has its own land, scenery and air,
// and the way into a dungeon with a boss of its own at the end. The rest of the wilds is in index.html.
// stop: where you walk in. air: the same five numbers the towns use, and the colour of the haze
const ZONES={
 mire:{name:"Gullet Mire",about:"Old Gullet's swamp",boss:"Old Gullet",x:-88,z:86,r:38,hue:"#8fe86a",glow:0x9dff6a,stop:{k:"mire",x:-90,z:92,half:1.5,deep:4},air:[0x94ccb4,0x4a4a2c,.68,0xf8f4b0,.78,0x54886a,0x1e4a4c,0xc8c878,0xdcffb8]},
 keep:{name:"Castle Scowl",about:"Home of The Scowl",boss:"The Scowl",x:88,z:-88,r:36,hue:"#d58bff",glow:0xc77dff,stop:{k:"keep",x:88,z:-86,half:1.5,deep:4},air:[0xa49cf0,0x4c3050,.68,0xffd0c8,.76,0x5a4496,0x241c58,0xe07ab0,0xecd0ff]},
 deep:{name:"The Howling Deep",about:"Cerberus sleeps below",boss:"Cerberus",x:86,z:90,r:36,hue:"#ff8a3a",glow:0xff8a3a,stop:{k:"deep",x:89,z:87.5,half:1.5,deep:4},air:[0xb89cb8,0x6a3424,.68,0xffc48a,.88,0x8a4640,0x3c2050,0xff9a50,0xffd0a0]},
 peak:{name:"Frostfire Peak",about:"Two dragons at the top",boss:"Rime and Ash",x:-90,z:-92,r:46,hue:"#bfe8ff",glow:0x9fdcff,stop:{k:"peak",x:-90,z:-101,half:1.5,deep:4},air:[0xa8c8ff,0x5c6484,.72,0xffecd0,.74,0x9cb8e8,0x4468b8,0xffc8c0,0xe8f4ff]}};
// dirt trails off the old road, as corners to walk between
const TRAILS=[[[0,-58],[-22,-60],[-44,-56],[-62,-57],[-78,-55],[-100,-58],[-113,-68],[-111,-80],[-97,-79],[-78,-80],[-70,-89],[-76,-97],[-88,-93],[-90,-100]],
 [[0,-58],[28,-50],[60,-52],[82,-56],[88,-66],[88,-85]],
 [[0,0],[-20,13],[-40,27],[-55,44],[-62,62],[-70,82],[-76,98],[-84,104],[-90,102],[-90,92]],
 [[0,0],[14,10],[36,20],[64,28],[74,44],[72,64],[66,84],[70,106],[80,115],[88,113],[89,100],[89,87]],...RING_ROADS];
// how far the nearest trail is; anything past 6 is just 6
function trailAt(x,z){let best=6;for(const T of TRAILS)for(let i=1;i<T.length;i++){const[a,b]=T[i-1],[c,d]=T[i];if(x<Math.min(a,c)-best||x>Math.max(a,c)+best||z<Math.min(b,d)-best||z>Math.max(b,d)+best)continue;const ux=c-a,uz=d-b,k=Math.max(0,Math.min(1,((x-a)*ux+(z-b)*uz)/(ux*ux+uz*uz))),q=Math.hypot(x-a-ux*k,z-b-uz*k);if(q<best)best=q}return best}
// which area a spot is in, and how far in: 0 at its edge, 1 well inside
function zoneAt(x,z,pad=0){for(const k in ZONES){const Z=ZONES[k],d=Math.hypot(x-Z.x,z-Z.z);if(d<Z.r+pad)return[k,Math.min(1,(Z.r-d)/9)]}return[null,0]}
const ramp=(a,b,v)=>{const k=Math.max(0,Math.min(1,(v-a)/(b-a)));return k*k*(3-2*k)},lump=(x,z)=>Math.sin(x*.55+1)*Math.sin(z*.47-2)+.6*Math.sin(x*.21-z*.31+1.7)+.4*Math.sin(x*1.1+z*.9);
// the height of the land inside an area
const ZONE_H={
 peak(x,z,t){const d=Math.hypot(x+90,z+98),k=Math.max(0,Math.min(1,(d-9)/36)),cone=20*Math.pow(1-k,1.15),rough=Math.min(1,Math.max(0,t-2)/4)*ramp(9,14,d)*(1-ramp(38,45,d));return cone+rough*(1.5*Math.abs(Math.sin(x*.32+z*.2))*Math.abs(Math.sin(z*.4-x*.12))+.5*lump(x,z)+(ramp(2,6,t))*1.3)},
 mire(x,z,t){const isle=1-ramp(7,14,Math.hypot(x+90,z-90)),h=-.74+.2*lump(x,z)+.55*ramp(1,1.5,lump(x*.7+4,z*.7));return Math.max(h,-.34*(1-ramp(1.4,3.4,t))-3*ramp(1.4,3.4,t),-.3*isle-3*(1-isle))},
 keep(x,z){return 3.4*(1-ramp(17,33,Math.max(Math.abs(x-88),Math.abs(z+90)*.95)))},
 deep(x,z){const w=6.5+3.2*ramp(108,96,z)+.8*Math.sin(z*.7),side=ramp(w,w+3.4,Math.abs(x-89)),down=-7.5*ramp(113,93,z);const pit=z>84.4?down*(1-side):2.6*(1-ramp(10,22,Math.hypot(x-89,z-82)));return pit+.25*lump(x,z)*side}};
function zoneShape(x,z,h){const[k,w]=zoneAt(x,z);if(!k)return h;const e=ramp(0,1,w);return h+(ZONE_H[k](x,z,trailAt(x,z))-h)*e}
// is there swamp water here
const mireAt=(x,z)=>Math.hypot(x+88,z-86)<36;
// what the ground looks like: how far to pull the colour toward this one. steep: 0 flat, 1 a cliff
const SNOW=[3.7,2.05,3.9],ROCKY=[2.45,1.42,3.2],BOG=[1.3,.95,.9],ASHEN=[1.75,.88,1.95],BURNT=[1.85,.62,1.05],DIRT=[2.8,1.32,1.6];
function zoneTint(x,z,h,steep){const[k,w]=zoneAt(x,z);if(!k)return null;if(k==="peak"){const s=ramp(1.6,5,h+lump(x*.5,z*.5)*.7)*(1-ramp(.24,.45,steep)*.6);return[ROCKY.map((v,i)=>v+(SNOW[i]-v)*s),Math.min(1,w*1.3)]}
 if(k==="mire")return[h<-.5?BOG.map(v=>v*.8):BOG,w];if(k==="keep")return[ASHEN,w*.85];return[BURNT.map(v=>v*(1-ramp(.2,.5,steep)*.35)),w]}
// ---- small things lying about in each area ----
const DRESS={
 peak(R,x,z,X,Z,solid){const k=R(),h=landY(X,Z);if(h<3&&k<.5){for(let t=0;t<4;t++)bulk(.05,.2+R()*.2,.05,x+(R()-.5)*.5,.1,z+(R()-.5)*.5,0x8fa8a8,(R()-.5)*.6,0,(R()-.5)*.6);return}
  if(k<.3)bulk(1+R()*1.6,.16+R()*.14,.8+R(),x,.05,z,[0xf2f7ff,0xdfeaf8][R()*2|0],(R()-.5)*.1,R()*3,(R()-.5)*.1);
  else if(k<.52){const s=.35+R()*.5;bulk(s*1.3,s,s,x,s*.35,z,0x5f6b86,R()*.4,R()*3,R()*.4);bulk(s*1.05,s*.3,s*.85,x,s*.86,z,0xf2f7ff,(R()-.5)*.2,R()*3,(R()-.5)*.2)}
  else if(k<.68){const n=2+R()*3|0;for(let i=0;i<n;i++){const a=i*2.1+R(),g=.5+R()*.8;lit(.16,g,.16,x+Math.cos(a)*.24,g*.4,z+Math.sin(a)*.24,[0x9fe0ff,0xc8f2ff][i%2],Math.sin(a)*.4,a,-Math.cos(a)*.4)}}
  else if(k<.78&&trailAt(X,Z)>4){const g=2.6+R()*3.4,ry=R()*3;bulk(1.7,g,1.4,x,g*.42,z,0x56627e,(R()-.5)*.22,ry,(R()-.5)*.22);bulk(1.1,g*.8,1,x+.6,g*.6,z-.3,0x6a7794,(R()-.5)*.3,ry+.5,(R()-.5)*.3);bulk(1.25,.3,1.1,x+.3,g*.98,z-.1,0xf2f7ff,(R()-.5)*.3,ry,(R()-.5)*.2);bulk(1.9,.6,1.6,x-.3,.2,z+.5,0xe6effb,.1,ry,0);solid(x,z,.85,.75,Infinity)}},
 mire(R,x,z,X,Z,solid){const k=R(),wet=landY(X,Z)<-.52,w=wet?-.5-rise:0;
  if(wet&&k<.34){const s=.5+R()*.6;bulk(s,.04,s,x,w+.03,z,[0x3f8a4a,0x5aa04e,0x347a48][R()*3|0],0,R()*3,0);if(R()<.3){bulk(.24,.12,.24,x,w+.1,z,0xffb0dc,0,R()*3,0);lit(.1,.1,.1,x,w+.19,z,0xfff0a8)}}
  else if(k<.56)for(let t=0;t<6;t++){const h=.8+R()*.9,a=x+(R()-.5)*.8,b=z+(R()-.5)*.6;bulk(.06,h,.06,a,h/2-.1,b,[0x5a8a4c,0x7a9a4a,0x4a7a50][t%3],(R()-.5)*.25,0,(R()-.5)*.25);if(t%3===0)bulk(.1,.26,.1,a,h-.1,b,0x7a4a2e)}
  else if(k<.66){for(const[a,b,h]of[[0,0,.4],[.26,.15,.26],[-.2,.18,.22]]){bulk(.1,h,.1,x+a,h/2+w,z+b,0xd8e6d0);lit(.36,.12,.36,x+a,h+.04+w,z+b,R()<.5?0x7dffb0:0xd8ff7a)}}
  else if(k<.74&&trailAt(X,Z)>2.4){deadTree(x,z,.9+R()*.7,R);for(let i=0;i<4;i++)bulk(.07,.7+R()*.9,.07,x+(R()-.5)*1.8,2.2+R(),z+(R()-.5)*1.4,0x5a8a4a);solid(x,z,.32,.32,Infinity)}
  else if(k<.82){bulk(1+R(),.4,.9+R()*.6,x,w-.02,z,0x4a6a38,(R()-.5)*.1,R()*3,0);bulk(.6,.2,.5,x+.1,w+.22,z,0x6a8a44,0,R()*3,0)}
  else if(wet&&k<.9)for(let i=0;i<5;i++)lit(.13+R()*.1,.13,.13+R()*.1,x+(R()-.5)*.7,w+.04,z+(R()-.5)*.7,0xb8ff8a,R(),R(),0)},
 keep(R,x,z,X,Z,solid){const k=R(),S=[0x3a3446,0x4a4258,0x2e2938];
  if(k<.36)for(let t=0;t<5;t++)bulk(.05,.2+R()*.3,.05,x+(R()-.5)*.6,.1,z+(R()-.5)*.6,[0x6a5a7a,0x574a6a][t%2],(R()-.5)*.6,0,(R()-.5)*.6);
  else if(k<.52){const h=.7+R()*.5;bulk(.62,h,.18,x,h/2,z,S[1],(R()-.5)*.24,(R()-.5)*.3,(R()-.5)*.24);bulk(.44,.2,.2,x,h+.02,z,S[1],0,0,(R()-.5)*.2);bulk(.9,.14,.5,x,.04,z+.1,S[0]);solid(x,z,.3,.12)}
  else if(k<.66)for(let i=0;i<7;i++){const a=i*.9+R();bulk(.09,.9+R()*.7,.09,x+Math.cos(a)*.35,.4,z+Math.sin(a)*.3,0x3a2440,Math.sin(a)*.9,0,-Math.cos(a)*.9);if(i%3===0)lit(.13,.13,.13,x+Math.cos(a)*.6,.6+R()*.3,z+Math.sin(a)*.5,0xe08aff,R(),R(),0)}
  else if(k<.76)for(let i=0;i<4;i++){const s=.2+R()*.35;bulk(s*1.2,s*.7,s,x+(R()-.5)*1.1,s*.3,z+(R()-.5)*.9,S[i%3],R(),R()*3,R())}
  else if(k<.82&&trailAt(X,Z)>2.6){bulk(1,.4,1,x,.2,z,S[0]);bulk(.6,1.3,.5,x,1,z,S[1],0,.2,(R()-.5)*.1);if(R()<.5)bulk(.5,.6,.44,x,1.95,z,S[1],0,.4,0);else bulk(.5,.5,.5,x+.9,.25,z+.4,S[1],1,.4,.3);bulk(.12,1.5,.06,x+.34,1,z+.3,0x6a647a);solid(x,z,.5,.5,Infinity)}},
 deep(R,x,z,X,Z,solid){const k=R(),B=[0x2a2026,0x3a2a2e,0x4a3436];
  // scorched stubble, then cinders still warm underneath
  if(k<.16)for(let t=0;t<4;t++)bulk(.05,.14+R()*.22,.05,x+(R()-.5)*.6,.08,z+(R()-.5)*.6,[0x3a2a2a,0x5a4038][t%2],(R()-.5)*.7,0,(R()-.5)*.7);
  else if(k<.22){for(let i=0;i<5;i++){const s=.14+R()*.16;bulk(s*1.3,s*.8,s,x+(R()-.5)*.6,s*.3,z+(R()-.5)*.5,B[i%3],R(),R()*3,R())}lit(.16,.08,.14,x,.06,z,0xff8a3a,R(),R(),0)}
  else if(k<.5)for(let i=0;i<4;i++){const s=.2+R()*.4;bulk(s*1.2,s*.8,s,x+(R()-.5)*1.2,s*.3,z+(R()-.5),B[i%3],R(),R()*3,R())}
  else if(k<.62&&trailAt(X,Z)>2.6){for(let i=0;i<6;i++){const a=i*1.05,h=.8+R()*2.4,s=i?.62:0;bulk(.66,h,.66,x+Math.cos(a)*s,h/2,z+Math.sin(a)*s,B[i%3],0,a,0);bulk(.68,.08,.68,x+Math.cos(a)*s,h,z+Math.sin(a)*s,0x6a4a48,0,a,0)}solid(x,z,.9,.9,Infinity)}
  else if(k<.72){for(let i=0;i<3;i++){const h=.5+R()*1.4;bulk(.22-i*.05,h,.22-i*.05,x+(R()-.5)*.3,h/2,z+(R()-.5)*.3,0x17121a,(R()-.5)*.5,R(),(R()-.5)*.5)}lit(.1,.1,.1,x,.2,z,0xff8a3a)}
  else if(k<.8){bulk(.9,.1,.1,x,.06,z,0xd9d0bd,0,R()*3,0);bulk(.34,.3,.36,x+.4,.16,z+.3,0xd9d0bd,0,R()*3,0);bulk(.6,.08,.08,x-.2,.05,z+.3,0xc4b8a4,0,R()*3,0)}}};
// flat stones, or planks in the swamp, along the trail through a square
function trailStones(x0,z0,R,solid){TRAILS.forEach((T,way)=>{let run=6;for(let i=1;i<T.length;i++){const[a,b]=T[i-1],[c,d]=T[i],l=Math.hypot(c-a,d-b),ux=(c-a)/l,uz=(d-b)/l,ry=Math.atan2(ux,uz);for(;run<l;run+=15){const s=(way+Math.round(run+a+b))%2?1:-1,x=a+ux*run+uz*s*2.1,z=b+uz*run-ux*s*2.1;if(x<x0||z<z0||x>=x0+SQ||z>=z0+SQ||Math.hypot(x,z)<7||mainRoad(x,z)||trailAt(x,z)<1.7||pondAt(x,z)[0]<.6)continue;rise=landY(x,z);roadLamp(x-x0,z-z0,Math.sign(uz*s)||1,ROAD_LIGHT[way]);solid(x-x0,z-z0,.14,.14,Infinity)}run-=l;for(let t=.3;t<l;t+=.8){const x=a+ux*t,z=b+uz*t;if(x<x0||z<z0||x>=x0+SQ||z>=z0+SQ||Math.hypot(x,z)<5)continue;const zone=zoneAt(x,z)[0],h=landY(x,z);rise=h;
  if(zone==="mire"){bulk(2.3+R()*.3,.12,.62,x-x0,.1,z-z0,[0x6b5238,0x5c4630,0x7a5e40][R()*3|0],0,ry+(R()-.5)*.12,(R()-.5)*.05);if(R()<.16)for(const s of[-1,1])bulk(.14,.7,.14,x-x0+uz*s*1.2,.2,z-z0-ux*s*1.2,0x4a3828);if(R()<.07){const s=R()<.5?1:-1,X=x-x0+uz*s*1.5,Z=z-z0-ux*s*1.5;bulk(.1,2,.1,X,.9,Z,0x3f3024);bulk(.5,.08,.08,X-uz*s*.2,1.9,Z+ux*s*.2,0x3f3024,0,ry,0);lit(.24,.32,.24,X-uz*s*.4,1.62,Z+ux*s*.4,0xd8ff7a)}continue}
  if(R()<.62){const s=(R()-.5)*1.7,c=zone==="peak"&&h>4?[0x8a98b8,0xa8b6d0]:zone==="deep"?[0x4a3438,0x5a4040]:zone==="keep"?[0x575068,0x665e7a]:[0x8a7a72,0x9a8a80];bulk(.45+R()*.5,.07,.4+R()*.4,x-x0+uz*s,.012,z-z0-ux*s,c[R()*2|0],0,R()*3,0)}}}});rise=0}
// ---- the way in to each dungeon ----
// drawn round the entrance: 0,0 is the doorway, minus z is behind it. hi(x,z) sets the ground there
const SITES={
 mire(R,solid,hi){const G=[0x4a7a3e,0x5c9048,0x3a6236,0x7aa656],D=0x160c18;
  // a stone frog, half sunk, with its mouth open to the path
  for(const s of[-1,1]){bulk(4.4,1.2,8,s*4,-.1,-4.4,G[2]);bulk(4.2,.9,1.4,s*3.9,.35,-.3,G[0],0,s*-.12,0);bulk(3.8,.3,1.1,s*3.8,.9,-.35,G[3],0,s*-.12,0);bulk(2.2,4.2,6.4,s*5.6,2,-4,G[0],0,s*.12,s*-.05);bulk(1.5,2.6,4.2,s*6.7,1.3,-4.2,G[2],0,s*.2,0);bulk(1.6,1.1,1.6,s*4.9,1.6,-.7,G[1],0,.3,0)}
  bulk(9.6,3.6,.6,0,2,-4.6,D);bulk(9.4,.1,4.6,0,.02,-2.6,0x5a1f36);for(const s of[-1,1])bulk(.5,3.2,4,s*4.6,2,-2.6,0x3a1428);
  // tongue out as a carpet
  bulk(3.3,.12,5.4,0,.04,-1.9,0xd8567e);bulk(3,.12,2.4,0,.03,1.8,0xe0688c);bulk(2.2,.12,.7,0,.02,3.2,0xe0688c);bulk(.2,.04,5.6,0,.1,-.6,0xa83a60);
  bulk(12,2.4,8.6,0,4.7,-4.4,G[0]);bulk(11.2,1.3,1.6,0,4,-.2,G[1],-.12);bulk(10.6,.5,1.2,0,3.35,-.1,G[3],-.1);bulk(10.4,1.5,7,0,6.4,-4.8,G[1]);bulk(7,1,5.4,0,7.4,-5.2,G[3],.05);
  for(let i=0;i<9;i++){const x=-4+i;if(R()<.75)bulk(.1,.4+R()*.9,.1,x+(R()-.5)*.4,2.9,.3+R()*.2,0x8fe86a)}
  for(const s of[-1,1]){bulk(3.2,2.4,3,s*3.7,7.7,-2.8,G[1],0,s*.2,0);bulk(2.7,1,2.7,s*3.7,9,-2.9,G[3],0,s*.2,0);lit(2.1,1.7,.4,s*3.85,7.8,-1.32,0xffd84a,0,s*.2,0);bulk(1.5,.42,.5,s*3.95,7.7,-1.2,D,0,s*.2,0);bulk(2.9,.6,.8,s*3.8,8.75,-1.35,G[0],.2,s*.2,s*-.16);bulk(.5,.34,.4,s*.9,5,.55,D)}
  for(const[x,y,z,s]of[[-2,8,-6,1.2],[1.4,8,-4,.9],[4.9,6.2,-3,.9],[-5.3,5.9,-2.4,1],[2.4,5.8,-.3,.6],[-3,5.6,-.2,.5],[5.9,3.6,-1.6,.8],[-6.1,3,-1.8,.7]]){bulk(s,s*.5,s,x,y,z,G[2],R(),R()*3,R());lit(s*.4,s*.3,s*.4,x,y+s*.24,z+s*.1,0xb8ff7a,R(),R(),0)}
  for(const s of[-1,1]){bulk(3,1.2,3.2,s*8.4,.4,-1.2,G[0],0,s*.3,0);for(let i=-1;i<2;i++)bulk(.8,.7,1.6,s*8.6+i*1.05,.2,.9,G[1],.1,i*.25+s*.2,0)}
  solid(-5.2,-4.2,3.4,4,Infinity);solid(5.2,-4.2,3.4,4,Infinity);solid(0,-5,3,3.6,Infinity);solid(-8.5,-1,1.6,2,Infinity);solid(8.5,-1,1.6,2,Infinity);
  for(const[x,z,k]of[[-11,-3,1.6],[11.4,-5,1.9],[-9.6,5,1.2],[10,4.6,1.3]]){hi(x,z);toad(x,z,k,R);solid(x,z,.24*k,.24*k,Infinity)}hi();
  return[[-3.2,3,1.6,0xc8ff8a],[3.2,3,1.6,0xc8ff8a]]},
 keep(R,solid,hi){const S=[0x3c3650,0x4a4362,0x322c44,0x5a5276],T=0x1c1630,V=0xc77dff,wall=(x,z,w,h,d)=>{const n=Math.round(h/.9);for(let i=0;i<n;i++)for(let a=-w/2+.01,odd=i%2*.7;a<w/2-.05;){const l=Math.min(w/2-a,1.4-odd+R()*.5);odd=0;bulk(l-.05,.86,d+R()*.12,x+a+l/2,i*.9+.45,z,S[R()*3|0]);a+=l}for(let a=-w/2+.5;a<w/2;a+=1.5)bulk(.8,.8,d+.24,x+a,n*.9+.4,z,S[3])},
   tower=(x,z,r,h,roof)=>{const n=r>2?14:10;for(let y=0;y<h;y+=.95)for(let i=0;i<n;i++){const a=(i+(y/.95|0)%2*.5)/n*6.283;if(Math.sin(a)<-.5)continue;bulk(r*6.5/n,.9,.7,x+Math.cos(a)*r,y+.45,z+Math.sin(a)*r,S[R()*3|0],0,-a+1.571,0)}bulk(r*1.7,h,r*1.7,x,h/2,z,T,0,.785,0);for(let i=0;i<n;i+=2){const a=i/n*6.283;bulk(.8,1,.6,x+Math.cos(a)*(r+.2),h+.5,z+Math.sin(a)*(r+.2),S[3],0,-a+1.571,0)}
    if(roof)for(let i=0;i<7;i++)bulk((r*2.1)*(1-i/7),1,(r*2.1)*(1-i/7),x,h+.9+i*.85,z,i%2?0x2a1c4a:0x35245c,0,i*.2,0);for(const[a,y]of[[1.2,h*.62],[1.9,h*.36],[.7,h*.36]]){const X=x+Math.cos(a)*(r+.32),Z=z+Math.sin(a)*(r+.32);bulk(.8,1.4,.2,X,y,Z,T,0,-a+1.571,0);lit(.42,.9,.24,X,y,Z,0xe0a0ff,0,-a+1.571,0)}};
  // the keep at the back, then the wall, its towers and the gatehouse
  tower(0,-16,4.4,13,true);tower(-8.4,-13,2.4,10,true);tower(8.4,-13,2.4,10,true);wall(-9.2,-3,9,5.4,1.2);wall(9.2,-3,9,5.4,1.2);tower(-14.2,-3.4,2.7,8,false);tower(14.2,-3.4,2.7,8,false);
  for(const s of[-1,1]){tower(s*4.1,-1.6,1.7,7.2,false);bulk(1.3,.4,1.3,s*4.1,.2,1.3,S[3])}bulk(6.6,3.2,2.6,0,5.8,-2,S[0]);bulk(7,.7,3,0,7.6,-2,S[3]);for(let x=-3;x<=3;x+=1.5)bulk(.8,.8,3.2,x,8.3,-2,S[1]);
  // doorway: a mouth of iron teeth under a giant scowling mask
  bulk(4.8,4.3,.4,0,2.1,-2.6,0x0c0716);lit(4.3,.14,.2,0,.1,-1.5,V);for(let i=-2;i<=2;i++){bulk(.16,1.5,.16,i*.95,3.6,-.9,0x6a6478);bulk(.1,.5,.1,i*.95,2.7,-.9,0x8a8498)}
  const I=[0x565862,0x3a3b46,0x7a6248,0x9a927e],y=6.6,z=-.2;bulk(4.6,3.2,.9,0,y,z,I[0]);bulk(3.7,.8,.8,0,y+1.9,z-.1,I[0]);bulk(3.9,.9,.9,0,y-1.8,z,I[1]);bulk(.8,1.8,.6,0,y-.2,z+.6,I[0]);bulk(1,.5,.7,0,y-1,z+.62,I[0]);bulk(.5,1.5,.3,0,y+1.6,z+.42,I[1]);
  for(const s of[-1,1]){bulk(2.1,.75,.7,s*1.15,y+.95,z+.55,I[2],0,s*.12,s*.3);bulk(1.2,.55,.3,s*1.2,y+.2,z+.42,0x0c0716,0,0,s*.2);lit(.85,.3,.34,s*1.2,y+.18,z+.46,V,0,0,s*.2);bulk(1.5,1,.5,s*1.5,y-.85,z+.4,I[0],0,s*.2,-s*.2);bulk(.6,2.8,1,s*2.35,y,z-.1,I[1]);bulk(.7,1.4,.7,s*2.3,y+2.4,z-.2,I[1],0,0,-s*.6);bulk(.5,1.1,.5,s*2.95,y+3.3,z-.2,I[3],0,0,-s*.2);for(const q of[.5,1.1,1.7])bulk(.17,.17,.1,s*q,y+.86+q*.3,z+.95,I[3])}
  for(let i=-3;i<=3;i++)bulk(.3,.62,.3,i*.55,y-2.3,z+.35,I[3]);
  for(const s of[-1,1]){for(const X of[7.6,11])if(X){bulk(1.7,3.2,.1,s*X,3,-2.2,0x4a2378);bulk(1.7,.3,.14,s*X,4.6,-2.2,0xffc857);lit(.6,.24,.14,s*(X-.35),3.4,-2.16,0xe0a0ff,0,0,.3);lit(.6,.24,.14,s*(X+.35),3.4,-2.16,0xe0a0ff,0,0,-.3)}
   // knights without heads line the way up
   for(const Z of[5,10,15]){hi(s*4.6,Z);bulk(1.8,.7,1.8,s*4.6,.3,Z,S[2]);bulk(1.4,.3,1.4,s*4.6,.8,Z,S[3]);bulk(.55,1,.5,s*4.6-.3,1.4,Z,I[1]);bulk(.55,1,.5,s*4.6+.3,1.4,Z,I[1]);bulk(1.3,1.2,.8,s*4.6,2.4,Z,I[0]);for(const q of[-1,1])bulk(.5,.46,.8,s*4.6+q*.8,2.9,Z,I[2]);bulk(.18,2.6,.1,s*4.6,2,Z+.6,I[3]);bulk(.8,.16,.16,s*4.6,2.7,Z+.6,I[2]);if(Z!==10){lit(.34,.5,.34,s*4.6,3.5,Z,V,.2,.6,0);lit(.18,.8,.18,s*4.6,3.6,Z,0xf0d8ff,0,.3,0)}else bulk(.5,.3,.5,s*4.6,3.1,Z,0x0c0716);solid(s*4.6,Z,.9,.9,Infinity)}}hi();
  solid(-10.2,-6,6.7,4.6,Infinity);solid(10.2,-6,6.7,4.6,Infinity);solid(0,-7,3.8,5.4,Infinity);solid(-4.1,-1.7,1.9,1.9,Infinity);solid(4.1,-1.7,1.9,1.9,Infinity);solid(0,-16,5,4.8,Infinity);solid(-8.5,-13,3,3,Infinity);solid(8.5,-13,3,3,Infinity);
  return[[-3.2,3.4,2,0xd58bff],[3.2,3.4,2,0xd58bff],[0,4,11,0xd58bff]]},
 deep(R,solid,hi){const B=[0x2c2024,0x3a2a2c,0x4a3434,0x1c1418],F=0xff8a3a,rock=(x,y,z,w,h,d)=>bulk(w,h,d,x,y,z,B[R()*3|0],(R()-.5)*.3,R()*3,(R()-.5)*.3);
  // the cliff at the end of the gorge
  for(let i=0;i<46;i++){const x=(R()-.5)*22;if(Math.abs(x)<3&&R()<.9)continue;rock(x,R()*11,-2.6-R()*2.4,2+R()*2,1.6+R()*1.6,1.6+R())}for(let i=0;i<12;i++)rock((R()-.5)*20,10+R()*1.4,-3.4-R()*3,2+R()*2,1.4,2);
  // three hounds cut into it. You go in by the mouth of the middle one
  const hound=(x,y,z,k,ry,open)=>{const c=Math.cos(ry),s=Math.sin(ry),b=(w,h,d,a,e,f,col,rx=0,r=0,rz=0,g)=>(g?lit:bulk)(w*k,h*k,d*k,x+(a*c+f*s)*k,y+e*k,z+(f*c-a*s)*k,col,rx,ry+r,rz);
   b(5,2.4,4,0,3.4,-1.6,B[1]);b(4.4,.9,3.4,0,4.9,-1.8,B[2]);b(3.4,1.3,3,0,2.9,1,B[1]);b(3,.5,2.8,0,3.75,.9,B[2]);b(1.1,.5,.5,0,3.7,2.5,B[3]);
   for(const q of[-1,1]){b(1.1,2.2,.7,q*1.9,5.8,-1.6,B[1],-.1,0,-q*.24);b(.5,1.5,.3,q*1.9,5.7,-1.2,0x7a2a24,-.1,0,-q*.24);b(1.5,.6,.5,q*1.3,4.4,.5,B[3],0,q*.2,q*.34);b(1,.42,.3,q*1.35,3.95,.62,F,0,q*.2,q*.3,1);b(.32,1.1,.32,q*1.2,1.9,2.1,0xe8dcc8);b(.24,.7,.24,q*.6,2,2.3,0xe8dcc8);b(1,2.6,2.8,q*2,1.6,-1.4,B[0])}
   if(open){for(const q of[-1,1]){b(.8,.7,2.6,q*1.85,.25,.9,B[1]);b(.28,.8,.28,q*1.8,.9,1.9,0xe8dcc8)}}else{b(3,.8,2.4,0,1,.7,B[1],.2);for(let i=-2;i<3;i++)b(.24,.6,.24,i*.55,1.6,1.7,0xe8dcc8);b(2.4,.5,1.8,0,1.7,.3,F,0,0,0,1)}};
  hound(0,0,-2.4,1.35,0,true);hound(-7,3.4,-2.6,.9,.32,false);hound(7,3.4,-2.6,.9,-.32,false);
  bulk(5.4,4.4,.4,0,2.1,-3.4,0x0a0508);lit(4.2,.12,.3,0,.12,-2,F);lit(2.2,2,.1,0,1.9,-3.14,0x7a2a10);
  // fire bowls, broken chains and molten cracks down the way in
  for(const s of[-1,1]){for(const Z of[2.6,8.4,14]){hi(s*4.4,Z);bulk(1,1.1,1,s*4.4,.5,Z,B[2]);bulk(1.5,.4,1.5,s*4.4,1.2,Z,B[3]);lit(1.1,.24,1.1,s*4.4,1.4,Z,0xffb04a);lit(.6,.9,.6,s*4.4,1.8,Z,F,.1,.5,.1);lit(.3,1.2,.3,s*4.4,1.95,Z,0xfff0b0,0,.2,.1);solid(s*4.4,Z,.7,.7,Infinity)}hi();
   for(let i=0;i<9;i++)bulk(.5,.16,.3,s*(3.6-i*.05),5.6-i*.5,.9,0x7c8296,i%2?1.57:0,0,.2*s)}
  solid(-6.6,-3.4,4.1,3,Infinity);solid(6.6,-3.4,4.1,3,Infinity);solid(0,-4.4,3,2.4,Infinity);
  // rocks along the rim, so nobody walks off it
  for(let z=0;z<24;z+=1.7)for(const s of[-1,1]){const X=s*(9.8+Math.min(1.6,(24-z)*.18))+(R()-.5)*.6;hi(X+s*2,z);boulder(X+s*2,z,.8+R()*.5,R);solid(X+s*1.4,z,1.1,.95,Infinity)}hi();
  return[[-3,2.4,3,0xff9a4a],[3,2.4,3,0xff9a4a],[0,2.4,13,0xff9a4a]]},
 peak(R,solid,hi){const W=[0xdfe8f4,0xc4d2e6,0xf4f8ff],K=[0x2c2836,0x3a3446,0x4a4256],S=[0x66728e,0x56627e,0x7886a4],snow=0xf4f8ff;
  // the last crag, with a doorway cut into it
  for(let i=0;i<34;i++){const a=R()*Math.PI+Math.PI,r=3.6+R()*5,x=Math.cos(a)*r*1.3,z=-4+Math.sin(a)*r*.6;if(Math.abs(x)<3.2)continue;const h=3+R()*6*(1-Math.abs(x)/14);bulk(2+R()*1.6,h,2+R(),x,h*.4,z,S[R()*3|0],(R()-.5)*.24,R()*3,(R()-.5)*.24);bulk(1.8,.4,1.7,x+.1,h*.88,z,snow,(R()-.5)*.3,R()*3,(R()-.5)*.3)}
  for(const[x,y,w,h]of[[0,7,7,6],[-2.4,10,4,6],[2.2,9.6,4.4,5],[0,13,3.2,6],[.4,16,1.8,4]])bulk(w,h,w*.8,x,y,-6.4,S[(x+9|0)%3],0,x*.4+.3,x*.02);for(const[x,y,w]of[[0,16.6,2],[-2.4,12.6,2.6],[2.4,11.6,2.8],[-3.6,9.6,2],[3.8,9.2,2]])bulk(w,.7,w*.9,x,y,-5.6,snow,.2,x,.1);
  bulk(5,4.6,.5,0,2.2,-2.4,0x0a0e1a);lit(3.6,3.4,.1,0,1.9,-2.1,0x16305a);lit(1.7,.12,.3,-.9,.08,-1.2,0x9fe4ff);lit(1.7,.12,.3,.9,.08,-1.2,0xff7a4a);
  for(const s of[-1,1]){for(let i=0;i<5;i++)bulk(1.1-i*.03,.95,1.1,s*2.6,.47+i*.94,-1.6,S[i%3],0,(R()-.5)*.1,0);lit(.2,2.6,.1,s*2.6,2.4,-1.02,s<0?0x9fe4ff:0xff7a4a)}bulk(7,1,1.5,0,5,-1.6,S[2]);bulk(7.3,.34,1.7,0,5.6,-1.6,snow);for(let i=0;i<9;i++)lit(.16,.4+R()*.7,.16,-2.8+i*.7,4.3,-1,0xc8f2ff);
  // a white dragon and a black one, one each side, looking down at the path
  const dragon=(s,C,eye,hot)=>{const b=(w,h,d,x,y,z,c,rx=0,ry=0,rz=0,g)=>(g?lit:bulk)(w,h,d,s*x,y,z,c,rx,s*ry,s*rz);
   for(let i=0;i<7;i++){const q=i/6;b(1.9-q*.6,1.3,1.8-q*.5,6.4-Math.sin(q*2.6)*1.5,.6+i*.95,-1.6+Math.sin(q*3)*.6,C[i%2],-.1,0,.2-q*.5);b(.3,.6,.6,6.4-Math.sin(q*2.6)*1.5,1.2+i*.95,-2.6+Math.sin(q*3)*.6,C[2],-.5)}
   b(1.9,1.3,2.2,5,7.2,.1,C[0],.24,-.3);b(1.4,.75,1.9,4.6,6.9,1.7,C[0],.3,-.3);b(1.2,.3,1.6,4.5,7.35,1.5,C[2],.3,-.3);b(1.2,.4,1.7,4.7,6.05,1.4,C[1],.62,-.3);b(.9,.24,1.1,4.6,6.42,1.4,hot,.45,-.3,0,1);
   for(const q of[-1,1]){b(.26,.3,1.7,5.1+q*.62,8.2,-1.2,C[2],.5,-.3+q*.1);b(.5,.2,.6,4.85+q*.66,7.6,.72,C[1],.2,-.3,q*.3);b(.12,.24,.4,4.8+q*.86,7.35,.84,eye,.2,-.3,0,1);b(.1,.3,.1,4.4+q*.4,6.5,2.3,snow,.2)}
   b(.3,5,.3,8.2,3.8,-2.6,C[1],0,0,-.5);for(let i=0;i<4;i++)b(1.5,3.6-i*.5,.12,7.6+i*.95,3.7-i*.5,-2.7-i*.1,i%2?C[1]:C[0],-.1,0,-.35-i*.08)};
  dragon(-1,W,0x2f9bff,0x8fe0ff);dragon(1,K,0xff2a3c,0xff7a2a);
  for(let i=0;i<10;i++){const s=i%2?1:-1,x=s*(5+R()*4),z=3+R()*5;hi(x,z);const g=.6+R();s<0?lit(.2,g,.2,x,g*.4,z,0x9fe4ff,.2,R(),.2):(bulk(.8,.5,.7,x,.15,z,K[1],R(),R()*3,R()),lit(.3,.3,.3,x,.4,z,0xff7a2a,R(),R(),0))}hi();
  solid(-6.8,-3,4.2,2.6,Infinity);solid(6.8,-3,4.2,2.6,Infinity);solid(0,-5,3.4,3.2,Infinity);solid(-2.6,-1.6,.6,.6,Infinity);solid(2.6,-1.6,.6,.6,Infinity);
  return[[-3.4,3,1.8,0x9fdcff],[3.4,3,1.8,0xff8a5a]]}};
// put one up. Its solids are kept with it, in wilds coordinates
function buildSite(k){const{x:ox,z:oz}=ZONES[k].stop,base=landY(ox,oz),g=new THREE.Group(),solids=[],R=seeded(501+k.length*37+k.charCodeAt(0));g.position.set(ox,base,oz);for(let i=0;i<4;i++)R();
 const hi=(x,z)=>{rise=x===undefined?0:landY(x+ox,z+oz)-base},solid=(x,z,w,d,h)=>solids.push([ox+x-w,ox+x+w,oz+z-d,oz+z+d,h]);let lamps=[];
 pourInto(g,()=>{rise=0;lamps=SITES[k](R,solid,hi);rise=0});if(k==="deep")g.add(LAVA.mesh([[-.6,5,1.3,6.5,0],[1,11,.7,7,3],[-1.6,16.5,2,6,4]],(x,z)=>landY(x+ox,z+oz)-base));for(const o of g.children)o.frustumCulled=false;for(const[x,y,z,c]of lamps){const l=new THREE.PointLight(c,1.3,11);l.position.set(x,y,z);g.add(l)}return{k,g,solids,x:ox,z:oz}}
// signposts where the trails leave the road: x, z, area, which way it points
const POSTS=[[-5.4,5.2,"mire",-1],[5.6,6.2,"deep",1],[-4,-56.4,"peak",-1],[4,-56.2,"keep",1],[-59.4,59.6,"peak",1],[-75.4,-52.6,"mire",-1],[76.8,41,"keep",1],[79,-53.4,"deep",-1],[-42.6,30.4,"deep",1],[71.2,47.2,"mire",-1]];
function buildPost([X,Z,k,s]){const g=new THREE.Group(),x=0,z=0;g.position.set(X,landY(X,Z),Z);pourInto(g,()=>{rise=0;bulk(.18,2.1,.18,x,1,z,0x4a3428);bulk(.4,.2,.4,x,.08,z,0x5b5380);bulk(1.5,.42,.12,x+s*.35,1.65,z+.1,0x8a5a33);bulk(.32,.32,.11,x+s*1.1,1.65,z+.1,0x8a5a33,0,0,.785);lit(.2,.2,.14,x-s*.15,1.65,z+.12,ZONES[k].glow,0,0,.785);bulk(.24,.12,.24,x,2.1,z,0x6b4632)});for(const o of g.children)o.frustumCulled=false;return{g,x:X,z:Z,solids:[[X-.2,X+.2,Z-.2,Z+.2,Infinity]]}}
// the area you are standing in changes the air, and tells you its name when you cross into it
function zoneTick(w,x,z,quiet){const k=zoneAt(x,z)[0];w.zone=k&&zoneAt(x,z,-3)[0]||(k===w.zone?k:null);if(w.zone===w.named_)return;w.named_=w.zone;if(quiet&&w.zone&&!seenPlaces.has(w.zone))seePlace(w.zone);if(quiet||!w.zone)return;const Z=ZONES[w.zone],first=!seenPlaces.has(w.zone);if(first)seePlace(w.zone);cut(Z.name,first?"New area found":Z.about,2.4);$("cut").classList.add("place");(first?[392,523,659,1047]:[392,523]).forEach((f,i)=>tone(f,.35,.12,i*.12,"triangle"))}
// how much to pull the camera back so a whole entrance fits: 0 far from it, 1 right in front
function vistaAt(x,z){let v=0;for(const k in ZONES){const s=ZONES[k].stop,dx=Math.abs(x-s.x),dz=z-s.z;if(dx<18&&dz>-6&&dz<27)v=Math.max(v,ramp(18,9,dx)*ramp(27,14,dz))}return v}
// a pennant with the area's own colour, for the maps
function zoneMark(g,x,y,s,c){g.save();g.translate(x,y);g.fillStyle=c;g.strokeStyle="#0b1020";g.lineWidth=s*.36;g.lineJoin="round";g.beginPath();g.moveTo(0,-s*1.25);g.lineTo(s*1.1,-s*.1);g.lineTo(s*.55,s);g.lineTo(-s*.55,s);g.lineTo(-s*1.1,-s*.1);g.closePath();g.stroke();g.fill();g.fillStyle="#0b1020";for(const q of[-1,1]){g.beginPath();g.moveTo(q*s*.62,-s*.3);g.lineTo(q*s*.16,0);g.lineTo(q*s*.5,s*.22);g.closePath();g.fill()}g.fillRect(-s*.32,s*.5,s*.64,s*.2);g.restore()}
// ---------- roads are quicker ----------
// the paths people walk in each town, in that town's own steps: [from, to, half the width]
const BONE_ROADS=[[[-20,0],[7.8,0],1.4],[[-6.3,-7.2],[-8.8,-5.9],.9],[[-9.8,-.4],[-12,-3],.9],[[-12,-3],[-8.8,-5.7],.9],[[7.8,0],[10.2,-3.4],1.2],[[10.2,-3.4],[12.5,-7.8],1.2],[[9.6,-3],[6.6,-5.6],.9],[[6.6,-5.6],[4.6,-6.8],.9],[[10.6,3],[15.4,2.7],.9]];
const nearLine=(x,z,[a,b],[c,d])=>{const ux=c-a,uz=d-b,k=Math.max(0,Math.min(1,((x-a)*ux+(z-b)*uz)/(ux*ux+uz*uz||1)));return Math.hypot(x-a-ux*k,z-b-uz*k)};
function roadHere(x,z){const p=lobby&&lobby.place;if(p==="wild")return onRoad(x,z);
 if(p==="hub")return Math.abs(x)<1.4&&z>4||Object.values(PLAZAS).some(([a,b,r])=>Math.hypot(x-a,z-b)<r+.1)||WALKS.some(({a,b,w})=>nearLine(x,z,a,b)<w/2+.1);
 if(p==="bone")return BONE_ROADS.some(([a,b,w])=>nearLine(x,z,a,b)<w);return false}
// how much quicker, easing in as you find the road and out as you leave it, so there is never a jolt
const ROAD=1.3;let roadK=0,roadPuff=0;
function roadPace(dt,x,z,moving){const on=moving&&roadHere(x,z);roadK+=((on?1:0)-roadK)*(1-Math.exp(-dt*(on?2.6:4)));if(!moving)roadK*=Math.exp(-dt*5);
 if(on&&roadK>.55&&!calm&&(roadPuff-=dt)<0){roadPuff=.17;const q=P.m.position,a=P.m.rotation.y,s=Math.random()-.5,m=chip(.07,.07,.07,q.x-Math.sin(a)*.18+Math.cos(a)*s*.3,.05,q.z-Math.cos(a)*.18-Math.sin(a)*s*.3,lobby.place==="wild"?0xb9ab98:0xa9a4c8);fxs.push({m,vx:-Math.sin(a)*.7+s*.5,vz:-Math.cos(a)*.7+s*.5,life:.3})}
 return 1+(ROAD-1)*roadK}
