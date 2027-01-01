"use strict";
// The four wild areas: a mountain, a swamp, a castle and a cave. Each has its own land, scenery and air,
// and the way into a dungeon with a boss of its own at the end. The rest of the wilds is in index.html.
// stop: where you walk in. air: the same five numbers the towns use, and the colour of the haze
const ZONES={
 mire:{name:"Gullet Mire",about:"Old Gullet's swamp",boss:"Old Gullet",x:LAY.AREAS.mire.x,z:LAY.AREAS.mire.z,r:LAY.AREAS.mire.r,hue:"#8fe86a",glow:0x9dff6a,stop:{k:"mire",x:LAY.AREAS.mire.stop[0],z:LAY.AREAS.mire.stop[1],half:1.5,deep:4},air:[0x94ccb4,0x4a4a2c,.68,0xf8f4b0,.78,0x54886a,0x1e4a4c,0xc8c878,0xdcffb8]},
 keep:{name:"Castle Scowl",about:"Home of The Scowl",boss:"The Scowl",x:LAY.AREAS.keep.x,z:LAY.AREAS.keep.z,r:LAY.AREAS.keep.r,hue:"#d58bff",glow:0xc77dff,stop:{k:"keep",x:LAY.AREAS.keep.stop[0],z:LAY.AREAS.keep.stop[1],half:1.5,deep:4},air:[0xa49cf0,0x4c3050,.68,0xffd0c8,.76,0x5a4496,0x241c58,0xe07ab0,0xecd0ff]},
 deep:{name:"The Howling Deep",about:"Cerberus sleeps below",boss:"Cerberus",x:LAY.AREAS.deep.x,z:LAY.AREAS.deep.z,r:LAY.AREAS.deep.r,hue:"#ff8a3a",glow:0xff8a3a,stop:{k:"deep",x:LAY.AREAS.deep.stop[0],z:LAY.AREAS.deep.stop[1],half:1.5,deep:4},air:[0xb89cb8,0x6a3424,.68,0xffc48a,.88,0x8a4640,0x3c2050,0xff9a50,0xffd0a0]},
 peak:{name:"Frostfire Peak",about:"Two dragons at the top",boss:"Rime and Ash",x:LAY.AREAS.peak.x,z:LAY.AREAS.peak.z,r:LAY.AREAS.peak.r,hue:"#bfe8ff",glow:0x9fdcff,stop:{k:"peak",x:LAY.AREAS.peak.stop[0],z:LAY.AREAS.peak.stop[1],half:1.5,deep:4},air:[0xa8c8ff,0x5c6484,.72,0xffecd0,.74,0x9cb8e8,0x4468b8,0xffc8c0,0xe8f4ff]}};
// the roads, see lib/lay.js. The first MAINS are paved
const TRAILS=LAY.ROADS,ROAD_LIGHT=LAY.LIGHTS,MAINS=LAY.MAIN.length;
// how far the nearest road is; anything past 6 is just 6
const trailAt=LAY.pathAt;
// which area a spot is in, and how far in: 0 at its edge, 1 well inside
function zoneAt(x,z,pad=0){for(const k in ZONES){const Z=ZONES[k],d=Math.hypot(x-Z.x,z-Z.z);if(d<Z.r+pad)return[k,Math.min(1,(Z.r-d)/9)]}return[null,0]}
const ramp=(a,b,v)=>{const k=Math.max(0,Math.min(1,(v-a)/(b-a)));return k*k*(3-2*k)},lump=(x,z)=>Math.sin(x*.55+1)*Math.sin(z*.47-2)+.6*Math.sin(x*.21-z*.31+1.7)+.4*Math.sin(x*1.1+z*.9);
// the height of the land inside an area
const ZONE_H={
 // a real mountain: the path winds up it, the rest is rough
 peak(x,z,t){const d=Math.hypot(x+120,z-112),k=Math.max(0,Math.min(1,(d-10)/44)),cone=27*Math.pow(1-k,1.18),rough=Math.min(1,Math.max(0,t-2)/4)*ramp(10,15,d)*(1-ramp(46,54,d));return cone+rough*(2.6*Math.pow(Math.abs(Math.sin(Math.atan2(z-112,x+120)*4.5+.8*Math.sin(d*.19)+.5*Math.sin(x*.21-z*.17))),.8)*ramp(12,30,d)+.7*lump(x*1.2,z*1.2)+ramp(2,6,t)*1.2)},
 mire(x,z,t){const[a,b]=LAY.AREAS.mire.stop,isle=1-ramp(7,14,Math.hypot(x-a,z-b+2)),h=-.74+.2*lump(x,z)+.55*ramp(1,1.5,lump(x*.7+4,z*.7));return Math.max(h,-.34*(1-ramp(1.4,3.4,t))-3*ramp(1.4,3.4,t),-.3*isle-3*(1-isle))},
 // the castle has a table of rock to itself: steep all round, and one road up
 keep(x,z,t){const d=Math.max(Math.abs(x-122),Math.abs(z+114)*.95),up=1-ramp(19,37,d),wall=1-ramp(25,31,d),k=ramp(3,7,Math.abs(x-122)-(z>-112?0:9));return 7*(up+(wall-up)*k)},
 // a crater: a burnt rim, a floor far down, and the gorge to the door cut into that
 deep(x,z,t){const d=Math.hypot(x-122,z-122),a=Math.atan2(z-122,x-122),rim=5*Math.exp(-(((d-38-1.6*Math.sin(a*5))/7)**2))*(.35+.65*ramp(1.5,6,t)),bowl=-5*(1-ramp(17,35,d)),w=6.5+3.2*ramp(140,128,z)+.8*Math.sin(z*.7),side=ramp(w,w+3.4,Math.abs(x-125)),down=-8*ramp(147,125,z),back=7.4*(1-ramp(9,19,Math.hypot(x-125,z-112)))*ramp(118,115.5,z);
  return Math.min(bowl+rim+.25*lump(x,z)*side,z>116.4?down+(8+rim)*side+bowl*side:99)+back}};
function zoneShape(x,z,h){const[k,w]=zoneAt(x,z);if(!k)return h;const e=ramp(0,1,w);return h+(ZONE_H[k](x,z,trailAt(x,z))-h)*e}
// is there swamp water here
const mireAt=(x,z)=>Math.hypot(x-LAY.AREAS.mire.x,z-LAY.AREAS.mire.z)<LAY.AREAS.mire.r-2;
// what the ground looks like: how far to pull the colour toward this one. steep: 0 flat, 1 a cliff
const SNOW=[3.7,2.05,3.9],ROCKY=[2.45,1.42,3.2],BOG=[1.3,.95,.9],ASHEN=[1.75,.88,1.95],BURNT=[1.85,.62,1.05],DIRT=[2.8,1.32,1.6];
function zoneTint(x,z,h,steep){const[k,w]=zoneAt(x,z);if(!k)return null;if(k==="peak"){const s=ramp(1.6,5,h+lump(x*.5,z*.5)*.7)*(1-ramp(.24,.45,steep)*.6);return[ROCKY.map((v,i)=>v+(SNOW[i]-v)*s),Math.min(1,w*1.3)]}
 if(k==="mire")return[h<-.5?BOG.map(v=>v*.8):BOG,w];if(k==="keep")return[ASHEN,w*.85];return[BURNT.map(v=>v*(1-ramp(.2,.5,steep)*.35)),w]}
// ---- small things lying about in each area ----
const DRESS={
 peak(R,x,z,X,Z,solid){const k=R(),h=landY(X,Z);if(h<3&&k<.5){const a=R();for(let t=0;t<19;t++)R();NATURE.set("tuft","cold",x,z,.8+a*.4,a*20,a*37|0);return}
  if(k<.3){const w=R();burnDice(R,6);NATURE.set("heap","snow*",x,z,1.5+w*1.3,w*20,w*37|0)}
  else if(k<.52){const s=R();burnDice(R,6);NATURE.set("rubble","peak*",x,z,1.2+s*1.1,s*20,s*37|0,{half:.2})}
  else if(k<.68){const q=R(),n=2+q*3|0;burnDice(R,n*2);NATURE.set("spire",n>3?"tall":"x",x,z,.9+q*.4,q*20,q*37|0)}
  else if(k<.78&&trailAt(X,Z)>4){const g=2.6+R()*3.4,ry=R()*3;burnDice(R,6);NATURE.set("monolith","crag",x,z,1.9,ry,g*9|0,{tall:g*.6,lean:(ry-1.5)*.05,half:.7});NATURE.set("heap","snow*",x-.3,z+.6,2.3,ry,g*7|0);NATURE.set("rubble","peak*",x+.7,z+.7,1.3,ry,g*5|0);solid(x,z,.85,.75,Infinity)}},
 mire(R,x,z,X,Z,solid){const k=R(),wet=landY(X,Z)<-.52,w=wet?-.5-rise:0;
  if(wet&&k<.34){const s=.5+R()*.6;const n=R()*3|0,a=R()*6;let f="pad";if(R()<.3){f="bloom";R()}NATURE.set("lily",f,x,z,s*1.25,a,n,{y:w})}
  else if(k<.56){const h=R();burnDice(R,29);NATURE.set("reeds","x",x,z,1.35+h*.6,h*20,h*37|0,{y:-.05})}
  else if(k<.66){const c=R()<.5;R();const q=R();NATURE.set("glowcap",c?"mint*":"gold*",x,z,1.35,q*20,q*37|0,{y:w});halo(x,.6+w,z,c?0x7dffb0:0xd8ff7a,.9,.4)}
  else if(k<.74&&trailAt(X,Z)>2.4){deadTree(x,z,.9+R()*.7,R);for(let i=0;i<4;i++)bulk(.07,.7+R()*.9,.07,x+(R()-.5)*1.8,2.2+R(),z+(R()-.5)*1.4,0x5a8a4a);solid(x,z,.32,.32,Infinity)}
  else if(k<.82){const q=R();burnDice(R,4);NATURE.set("heap","mire*",x,z,1.7+q*.8,q*20,q*37|0,{y:w-.02,tall:1.5})}
  else if(wet&&k<.9){const q=R();burnDice(R,29);NATURE.set("pods","x",x,z,1.3,q*20,q*37|0,{y:w});halo(x,.25+w,z,0xb8ff8a,.7,.35)}},
 keep(R,x,z,X,Z,solid){const k=R(),S=[0x3a3446,0x4a4258,0x2e2938];
  if(k<.36){const a=R();for(let t=0;t<24;t++)R();NATURE.set("tuft","night",x,z,.9+a*.5,a*20,a*37|0)}
  else if(k<.52){const h=.7+R()*.5;const a=R();burnDice(R,3);NATURE.set("headstone","x",x,z,h*1.15,(a-.5)*.6,a*37|0,{lean:(a-.5)*.3,half:.25});solid(x,z,.3,.12)}
  else if(k<.66){const q=R();burnDice(R,22);NATURE.set("briar","x",x,z,1.25+q*.35,q*20,q*37|0)}
  else if(k<.76){const q=R();burnDice(R,23);NATURE.set("rubble","keep*",x,z,1.25+q*.5,q*20,q*37|0)}
  else if(k<.82&&trailAt(X,Z)>2.6){bulk(1,.4,1,x,.2,z,S[0]);bulk(.6,1.3,.5,x,1,z,S[1],0,.2,(R()-.5)*.1);if(R()<.5)bulk(.5,.6,.44,x,1.95,z,S[1],0,.4,0);else bulk(.5,.5,.5,x+.9,.25,z+.4,S[1],1,.4,.3);bulk(.12,1.5,.06,x+.34,1,z+.3,0x6a647a);solid(x,z,.5,.5,Infinity)}},
 deep(R,x,z,X,Z,solid){const k=R(),B=[0x2a2026,0x3a2a2e,0x4a3436];
  // scorched stubble, then cinders still warm underneath
  if(k<.16){const a=R();for(let t=0;t<19;t++)R();NATURE.set("tuft","burnt",x,z,.8+a*.4,a*20,a*37|0)}
  else if(k<.22){const q=R();burnDice(R,31);NATURE.set("coals","x*",x,z,1.2+q*.4,q*20,q*37|0);halo(x,.15,z,0xff8a3a,.7,.4)}
  else if(k<.5){const q=R();burnDice(R,23);NATURE.set("rubble","deep*",x,z,1.2+q*.7,q*20,q*37|0)}
  else if(k<.62&&trailAt(X,Z)>2.6){const q=R();burnDice(R,5);NATURE.set("basalt","x",x,z,2.3,q*20,q*37|0,{tall:.75+q*.5,half:.4});solid(x,z,.9,.9,Infinity)}
  else if(k<.72){for(let i=0;i<3;i++){const h=.5+R()*1.4;bulk(.22-i*.05,h,.22-i*.05,x+(R()-.5)*.3,h/2,z+(R()-.5)*.3,0x17121a,(R()-.5)*.5,R(),(R()-.5)*.5)}lit(.1,.1,.1,x,.2,z,0xff8a3a)}
  else if(k<.8){const q=R();burnDice(R,2);NATURE.set("bones",q<.5?"skull":"x",x,z,1.7,q*20,q*37|0)}}};
const PAVE=[0x8f88a8,0x9d97b4,0x827b9c,0xa8a1bc];
// flat stones, or planks in the swamp, along the trail through a square
function trailStones(x0,z0,R,solid){TRAILS.forEach((T,way)=>{let run=6;for(let i=1;i<T.length;i++){const[a,b]=T[i-1],[c,d]=T[i],l=Math.hypot(c-a,d-b),ux=(c-a)/l,uz=(d-b)/l,ry=Math.atan2(ux,uz);if(Math.max(a,c)<x0-4||Math.min(a,c)>x0+SQ+4||Math.max(b,d)<z0-4||Math.min(b,d)>z0+SQ+4){while(run<l)run+=15;run-=l;continue}for(;run<l;run+=15){const s=(way+Math.round(run+a+b))%2?1:-1,x=a+ux*run+uz*s*(way<MAINS?2.5:2.1),z=b+uz*run-ux*s*(way<MAINS?2.5:2.1);if(x<x0||z<z0||x>=x0+SQ||z>=z0+SQ||Math.hypot(x,z)<7||LAY.mainAt(x,z)<1.9||trailAt(x,z)<1.7||pondAt(x,z)[0]<.6||inTown(x,z))continue;rise=landY(x,z);roadLamp(x-x0,z-z0,Math.sign(uz*s)||1,ROAD_LIGHT[way]);solid(x-x0,z-z0,.14,.14,Infinity)}run-=l;for(let t=.3;t<l;t+=.8){const x=a+ux*t,z=b+uz*t;if(x<x0||z<z0||x>=x0+SQ||z>=z0+SQ||Math.hypot(x,z)<5||LAY.bridgeAt(x,z))continue;const zone=zoneAt(x,z)[0],h=landY(x,z);rise=h;
  if(way<MAINS){if(zone==="mire")continue;if(Math.abs(x)<2&&z<-EDGE+9||x>EDGE-11&&Math.abs(z)<2)continue;for(let n=-1;n<2;n++){const s=n*.98+(R()-.5)*.16,w=.84+R()*.16,d=.66+R()*.12,X=x+uz*s,Z=z-ux*s;if(R()<.07)continue;rise=landY(X,Z);bulk(w,.1,d,X-x0,.01,Z-z0,PAVE[R()*4|0],0,ry+(R()-.5)*.09,0)}for(const q of[-1,1])if(R()<.5){const X=x+uz*q*1.66,Z=z-ux*q*1.66;rise=landY(X,Z);bulk(.3,.26+R()*.1,.66+R()*.16,X-x0,.1,Z-z0,0x6a6490,0,ry+(R()-.5)*.16,0)}rise=h;continue}
  if(zone==="mire"){bulk(2.3+R()*.3,.12,.62,x-x0,.1,z-z0,[0x6b5238,0x5c4630,0x7a5e40][R()*3|0],0,ry+(R()-.5)*.12,(R()-.5)*.05);if(R()<.16)for(const s of[-1,1])bulk(.14,.7,.14,x-x0+uz*s*1.2,.2,z-z0-ux*s*1.2,0x4a3828);if(R()<.07){const s=R()<.5?1:-1,X=x-x0+uz*s*1.5,Z=z-z0-ux*s*1.5;bulk(.1,2,.1,X,.9,Z,0x3f3024);bulk(.5,.08,.08,X-uz*s*.2,1.9,Z+ux*s*.2,0x3f3024,0,ry,0);lit(.24,.32,.24,X-uz*s*.4,1.62,Z+ux*s*.4,0xd8ff7a)}continue}
  if(R()<.62){const s=(R()-.5)*1.7,c=zone==="peak"&&h>4?[0x8a98b8,0xa8b6d0]:zone==="deep"?[0x4a3438,0x5a4040]:zone==="keep"?[0x575068,0x665e7a]:[0x8a7a72,0x9a8a80];bulk(.45+R()*.5,.07,.4+R()*.4,x-x0+uz*s,.012,z-z0-ux*s,c[R()*2|0],0,R()*3,0)}}}});rise=0}
// ---- the way in to each dungeon ----
// drawn round the entrance: 0,0 is the doorway, minus z is behind it. hi(x,z) sets the ground there
const SITES={
 mire(R,solid,hi){const D=0x160c18;
  // a frog as big as a house, with its mouth open to the path
  NATURE.set("idol","frog",0,0,1,0,0);NATURE.set("tongue","x",0,0,1,0,0);
  bulk(9.6,3.6,.6,0,2,-4.6,D);bulk(9.4,.1,4.6,0,.02,-2.6,0x5a1f36);
  // creepers that hang from its lip
  for(let i=0;i<6;i++){const t=[-.92,-.62,-.3,.34,.6,.95][i];NATURE.set("creeper","mire",Math.sin(t)*5.6,-3.35+Math.cos(t)*4.05,1.35+R()*.6,t*.8,i,{y:3.2-.35*t*t})}
  solid(-5.2,-4.2,3.4,4,Infinity);solid(5.2,-4.2,3.4,4,Infinity);solid(0,-5,3,3.6,Infinity);solid(-8.5,-1,1.6,2,Infinity);solid(8.5,-1,1.6,2,Infinity);
  for(const[x,z,k]of[[-11,-3,1.6],[11.4,-5,1.9],[-9.6,5,1.2],[10,4.6,1.3]]){hi(x,z);toad(x,z,k,R);solid(x,z,.24*k,.24*k,Infinity)}hi();
  return[[-3.2,3,1.6,0xc8ff8a],[3.2,3,1.6,0xc8ff8a]]},
 keep(R,solid,hi){const S=[0x3c3650,0x4a4362,0x322c44,0x5a5276],T=0x1c1630,V=0xc77dff,wall=(x,z,w,h,d)=>{const n=Math.round(h/.9);for(let i=0;i<n;i++)for(let a=-w/2+.01,odd=i%2*.7;a<w/2-.05;){const l=Math.min(w/2-a,1.4-odd+R()*.5);odd=0;bulk(l-.05,.86,d+R()*.12,x+a+l/2,i*.9+.45,z,S[R()*3|0]);a+=l}for(let a=-w/2+.5;a<w/2;a+=1.5)bulk(.8,.8,d+.24,x+a,n*.9+.4,z,S[3])},
   tower=(x,z,r,h,roof)=>{const n=r>2?14:10;for(let y=0;y<h;y+=.95)for(let i=0;i<n;i++){const a=(i+(y/.95|0)%2*.5)/n*6.283;if(Math.sin(a)<-.5)continue;bulk(r*6.5/n,.9,.7,x+Math.cos(a)*r,y+.45,z+Math.sin(a)*r,S[R()*3|0],0,-a+1.571,0)}bulk(r*1.7,h,r*1.7,x,h/2,z,T,0,.785,0);for(let i=0;i<n;i+=2){const a=i/n*6.283;bulk(.8,1,.6,x+Math.cos(a)*(r+.2),h+.5,z+Math.sin(a)*(r+.2),S[3],0,-a+1.571,0)}
    if(roof)NATURE.set("roof","plum",x,z,r*1.42,x*.3,0,{y:h+.35,tall:1.75});for(const[a,y]of[[1.2,h*.62],[1.9,h*.36],[.7,h*.36]]){const X=x+Math.cos(a)*(r+.32),Z=z+Math.sin(a)*(r+.32);bulk(.8,1.4,.2,X,y,Z,T,0,-a+1.571,0);lit(.42,.9,.24,X,y,Z,0xe0a0ff,0,-a+1.571,0)}};
  // the keep at the back, then the wall, its towers and the gatehouse
  tower(0,-16,4.4,13,true);tower(-8.4,-13,2.4,10,true);tower(8.4,-13,2.4,10,true);wall(-9.2,-3,9,5.4,1.2);wall(9.2,-3,9,5.4,1.2);tower(-14.2,-3.4,2.7,8,false);tower(14.2,-3.4,2.7,8,false);
  for(const s of[-1,1]){tower(s*4.1,-1.6,1.7,7.2,false);bulk(1.3,.4,1.3,s*4.1,.2,1.3,S[3])}bulk(6.6,3.2,2.6,0,5.8,-2,S[0]);bulk(7,.7,3,0,7.6,-2,S[3]);for(let x=-3;x<=3;x+=1.5)bulk(.8,.8,3.2,x,8.3,-2,S[1]);
  // doorway: a mouth of iron teeth under a giant scowling mask
  bulk(4.8,4.3,.4,0,2.1,-2.6,0x0c0716);lit(4.3,.14,.2,0,.1,-1.5,V);for(let i=-2;i<=2;i++){bulk(.16,1.5,.16,i*.95,3.6,-.9,0x6a6478);bulk(.1,.5,.1,i*.95,2.7,-.9,0x8a8498)}
  NATURE.set("idol","mask",0,.05,1.02,0,0,{y:6.75});
  for(const s of[-1,1]){for(const X of[7.6,11])if(X){NATURE.set("cloth","hang",s*X,-2.3,2.7,0,X>9?1:0,{y:4.75,tall:1.1});bulk(2.1,.16,.16,s*X,4.78,-2.2,0xc9a85a);lit(.6,.24,.14,s*(X-.35),3.4,-2.16,0xe0a0ff,0,0,.3);lit(.6,.24,.14,s*(X+.35),3.4,-2.16,0xe0a0ff,0,0,-.3)}
   // knights without heads line the way up
   for(const Z of[5,10,15]){hi(s*4.6,Z);NATURE.set("idol","knight",s*4.6,Z,.98,-s*.22,0);if(Z!==10){fire(s*4.6,3,Z,1.9,V)}solid(s*4.6,Z,.9,.9,Infinity)}}hi();
  solid(-10.2,-6,6.7,4.6,Infinity);solid(10.2,-6,6.7,4.6,Infinity);solid(0,-7,3.8,5.4,Infinity);solid(-4.1,-1.7,1.9,1.9,Infinity);solid(4.1,-1.7,1.9,1.9,Infinity);solid(0,-16,5,4.8,Infinity);solid(-8.5,-13,3,3,Infinity);solid(8.5,-13,3,3,Infinity);
  return[[-3.2,3.4,2,0xd58bff],[3.2,3.4,2,0xd58bff],[0,4,11,0xd58bff]]},
 deep(R,solid,hi){const F=0xff8a3a;
  // the cliff at the end of the gorge
  for(let i=0;i<38;i++){const x=(R()-.5)*23,y=i%3?R()*8.6:9+R()*1.2,z=-3.3-R()*1.6-(y>8.8?.8:0),sort=R()*4|0;if(Math.abs(x)<4.4&&y<9.7||Math.abs(Math.abs(x)-7)<2.8&&y>1.6&&y<8.8)continue;NATURE.set("cliff","burnt",x,z,1.15+R()*.75,R()*6,sort,{y:y-1,wide:1.2,shade:.82+R()*.3})}
  // three hounds cut into it. You go in by the mouth of the middle one
  NATURE.set("idol","hound",0,-1.75,1.35,0,0);for(const s of[-1,1])NATURE.set("idol","snarl",s*7,-1.7,.98,-s*.32,0,{y:3.1});
  bulk(5.4,4.4,.4,0,2.1,-3.4,0x0a0508);lit(4.2,.12,.3,0,.12,-2,F);lit(2.2,2,.1,0,1.9,-3.14,0x7a2a10);
  // fire bowls, broken chains and molten cracks down the way in
  for(const s of[-1,1]){for(const Z of[2.6,8.4,14]){hi(s*4.4,Z);NATURE.set("brazier","burnt",s*4.4,Z,1,Z,Z|0);fire(s*4.4,1.42,Z,2.5,F);solid(s*4.4,Z,.7,.7,Infinity)}hi();
   for(let i=0;i<3;i++)NATURE.set("chain","hang",s*(4.1-i*.04),.2,1.7,s*.5,i,{y:5.4-i*1.42})}
  solid(-6.6,-3.4,4.1,3,Infinity);solid(6.6,-3.4,4.1,3,Infinity);solid(0,-4.4,3,2.4,Infinity);for(const s of[-1,1])solid(s*2.7,.7,.45,1.2,Infinity);
  // rocks along the rim, so nobody walks off it
  for(let z=0;z<24;z+=1.7)for(const s of[-1,1]){const X=s*(9.8+Math.min(1.6,(24-z)*.18))+(R()-.5)*.6;hi(X+s*2,z);boulder(X+s*2,z,.8+R()*.5,R,0,"burnt");solid(X+s*1.4,z,1.1,.95,Infinity)}hi();
  return[[-3,2.4,3,0xff9a4a],[3,2.4,3,0xff9a4a],[0,2.4,13,0xff9a4a]]},
 peak(R,solid,hi){
  // the last crag, with a doorway cut into it
  NATURE.set("summit","x",0,0,1,0,0);for(let i=0;i<16;i++){const s=i%2?1:-1,x=s*(4.2+R()*7),z=-4.6-R()*3.2,sort=R()*4|0;NATURE.set("cliff","snow",x,z,1.1+R()*.9*(1-Math.abs(x)/16),R()*6,sort,{y:-.5+R()*1.2,tall:1.25})}
  bulk(5,4.6,.5,0,2.2,-2.4,0x0a0e1a);lit(3.6,3.4,.1,0,1.9,-2.1,0x16305a);lit(1.7,.12,.3,-.9,.08,-1.2,0x9fe4ff);lit(1.7,.12,.3,.9,.08,-1.2,0xff7a4a);
  for(const s of[-1,1]){for(let i=0;i<4;i++)NATURE.set("ashlar","peak",s*2.6,-1.6,1.18,(R()-.5)*.14+(i%2)*1.571,i,{y:i*1.17});lit(.2,2.6,.1,s*2.6,2.4,-1.02,s<0?0x9fe4ff:0xff7a4a)}for(let i=-3;i<=3;i++)NATURE.set("ashlar","peak",i*1.02,-1.6,1.18,(R()-.5)*.08,i+3,{y:4.6+(i?0:.12)});NATURE.set("heap","snow",-1.9,-1.55,2.7,.1,0,{y:5.74});NATURE.set("heap","snow",1.5,-1.6,3,3.1,1,{y:5.74});for(let i=-1;i<2;i++)NATURE.set("icicles","x",i*1.75,-.98,1.65,0,i+1,{y:4.62})
  // a white dragon and a black one, one each side, looking down at the path
  NATURE.set("idol","dragon<",0,0,1,0,0);NATURE.set("idol","dragon2",0,0,1,0,0);
  for(let i=0;i<10;i++){const s=i%2?1:-1,x=s*(5+R()*4),z=3.6+R()*5;hi(x,z);const g=.6+R();s<0?(R(),NATURE.set("spire",g>1.1?"tall":"x",x,z,.8+g*.3,g*20,i)):(burnDice(R,5),NATURE.set("coals","x*",x,z,1.2+g*.4,g*20,i))}hi();
  solid(-6.8,-3,4.2,2.6,Infinity);solid(6.8,-3,4.2,2.6,Infinity);solid(0,-5,3.4,3.2,Infinity);for(const s of[-1,1])solid(s*7,.4,2.9,.9,Infinity);solid(-2.6,-1.6,.6,.6,Infinity);solid(2.6,-1.6,.6,.6,Infinity);
  return[[-3.4,3,1.8,0x9fdcff],[3.4,3,1.8,0xff8a5a]]}};
// put one up. Its solids are kept with it, in wilds coordinates
function buildSite(k){const{x:ox,z:oz}=ZONES[k].stop,base=landY(ox,oz),g=new THREE.Group(),solids=[],R=seeded(501+k.length*37+k.charCodeAt(0));g.position.set(ox,base,oz);g.userData.land=[ox,oz,base];for(let i=0;i<4;i++)R();
 const hi=(x,z)=>{rise=x===undefined?0:landY(x+ox,z+oz)-base},solid=(x,z,w,d,h)=>solids.push([ox+x-w,ox+x+w,oz+z-d,oz+z+d,h]);let lamps=[];
 pourInto(g,()=>{rise=0;lamps=SITES[k](R,solid,hi);rise=0});if(k==="deep")g.add(LAVA.mesh([[-.6,5,1.3,6.5,0],[1,11,.7,7,3],[-1.6,16.5,2,6,4]],(x,z)=>landY(x+ox,z+oz)-base));DOORS.yard(k,g);for(const o of g.children)o.frustumCulled=false;for(const[x,y,z,c]of lamps){const l=new THREE.PointLight(c,1.3,11);l.position.set(x,y,z);g.add(l)}return{k,g,solids,x:ox,z:oz}}
// signposts where the trails leave the road: x, z, area, which way it points
const POSTS=LAY.POSTS;
function buildPost([X,Z,k,s]){const g=new THREE.Group(),x=0,z=0;g.position.set(X,landY(X,Z),Z);g.userData.land=[X,Z,landY(X,Z)];pourInto(g,()=>{rise=0;bulk(.18,2.1,.18,x,1,z,0x4a3428);bulk(.4,.2,.4,x,.08,z,0x5b5380);bulk(1.5,.42,.12,x+s*.35,1.65,z+.1,0x8a5a33);bulk(.32,.32,.11,x+s*1.1,1.65,z+.1,0x8a5a33,0,0,.785);lit(.2,.2,.14,x-s*.15,1.65,z+.12,ZONES[k].glow,0,0,.785);bulk(.24,.12,.24,x,2.1,z,0x6b4632)});for(const o of g.children)o.frustumCulled=false;return{g,x:X,z:Z,solids:[[X-.2,X+.2,Z-.2,Z+.2,Infinity]]}}
// the area you are standing in changes the air, and tells you its name when you cross into it
function zoneTick(w,x,z,quiet){const k=zoneAt(x,z)[0];w.zone=k&&zoneAt(x,z,-3)[0]||(k===w.zone?k:null);if(w.zone===w.named_)return;w.named_=w.zone;if(quiet&&w.zone&&!seenPlaces.has(w.zone))seePlace(w.zone);if(quiet||!w.zone)return;const Z=ZONES[w.zone],first=!seenPlaces.has(w.zone);if(first)seePlace(w.zone);cut(Z.name,first?"New area found":Z.about,2.4);$("cut").classList.add("place");(first?[392,523,659,1047]:[392,523]).forEach((f,i)=>tone(f,.35,.12,i*.12,"triangle"))}
// how much to pull the camera back so a whole entrance fits: 0 far from it, 1 right in front
function vistaAt(x,z){let v=0;for(const k in ZONES){const s=ZONES[k].stop,dx=Math.abs(x-s.x),dz=z-s.z;if(dx<18&&dz>-6&&dz<27)v=Math.max(v,ramp(18,9,dx)*ramp(27,14,dz))}return v}
// a pennant with the area's own colour, for the maps
function zoneMark(g,x,y,s,c){g.save();g.translate(x,y);g.fillStyle=c;g.strokeStyle="#0b1020";g.lineWidth=s*.36;g.lineJoin="round";g.beginPath();g.moveTo(0,-s*1.25);g.lineTo(s*1.1,-s*.1);g.lineTo(s*.55,s);g.lineTo(-s*.55,s);g.lineTo(-s*1.1,-s*.1);g.closePath();g.stroke();g.fill();g.fillStyle="#0b1020";for(const q of[-1,1]){g.beginPath();g.moveTo(q*s*.62,-s*.3);g.lineTo(q*s*.16,0);g.lineTo(q*s*.5,s*.22);g.closePath();g.fill()}g.fillRect(-s*.32,s*.5,s*.64,s*.2);g.restore()}
// ---------- roads are quicker ----------
const nearLine=(x,z,[a,b],[c,d])=>{const ux=c-a,uz=d-b,k=Math.max(0,Math.min(1,((x-a)*ux+(z-b)*uz)/(ux*ux+uz*uz||1)));return Math.hypot(x-a-ux*k,z-b-uz*k)};
function roadHere(x,z){const p=lobby&&lobby.place;if(p==="wild")return onRoad(x,z);
 if(p==="hub")return Math.abs(x)<1.4&&z>4||Object.values(PLAZAS).some(([a,b,r])=>Math.hypot(x-a,z-b)<r+.1)||WALKS.some(({a,b,w})=>nearLine(x,z,a,b)<w/2+.1);
 if(p==="bone")return TREAD.some(({a,b,w})=>nearLine(x,z,a,b)<w*.75);return false}
// how much quicker, easing in as you find the road and out as you leave it, so there is never a jolt
const ROAD=1.3;let roadK=0,roadPuff=0;
function roadPace(dt,x,z,moving){const on=moving&&roadHere(x,z);roadK+=((on?1:0)-roadK)*(1-Math.exp(-dt*(on?2.6:4)));if(!moving)roadK*=Math.exp(-dt*5);
 if(on&&roadK>.55&&!calm&&(roadPuff-=dt)<0){roadPuff=.17;const q=P.m.position,a=P.m.rotation.y,s=Math.random()-.5,m=chip(.07,.07,.07,q.x-Math.sin(a)*.18+Math.cos(a)*s*.3,.05,q.z-Math.cos(a)*.18-Math.sin(a)*s*.3,lobby.place==="wild"?0xb9ab98:0xa9a4c8);fxs.push({m,vx:-Math.sin(a)*.7+s*.5,vz:-Math.cos(a)*.7+s*.5,life:.3})}
 return 1+(ROAD-1)*roadK}
