"use strict";
// The lay of the land: where everything on the island is. One place for all of it, so that a hill, a road or a whole area can be
// moved here and the ground, the maps, the trees and the far view follow. x runs east, z runs south, 0,0 is the middle
window.LAY=(()=>{const{hypot,min,max,atan2,abs}=Math,SQS=39,MID=SQS>>1,EDGE=SQS*5,SIDE=600;
const key=(x,z)=>(x/10+MID)+","+(z/10+MID),keys=o=>{const r={};for(const k in o)for(const[x,z]of o[k])r[key(x,z)]=k;return r},xz=k=>{const[i,j]=k.split(",");return[(i-MID)*10,(j-MID)*10]};
// corners made round: each line goes through its points as one bend. Ends stay where they are
const bend=(T,step=5)=>{const P=[T[0],...T,T[T.length-1]],o=[];for(let i=1;i<P.length-2;i++){const[a,b,c,d]=P.slice(i-1,i+3),n=max(1,Math.round(hypot(c[0]-b[0],c[1]-b[1])/step));for(let k=0;k<n;k++){const t=k/n,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);o.push([f(0),f(1)])}}o.push(T[T.length-1]);return o};
// ---------- the great areas ----------
// at: the middle and how wide. stop: the door of the dungeon. You walk in from the south side of it
const AREAS={mire:{x:-118,z:-118,r:50,stop:[-120,-112]},keep:{x:122,z:-112,r:42,stop:[122,-110]},deep:{x:122,z:122,r:48,stop:[125,119.5]},peak:{x:-120,z:119,r:55,stop:[-120,109]}};
// ---------- roads ----------
// the main road: from the Retreat past the swamp to the middle, by the castle to Gravemoor, and round by the crater to the mountain
const MAIN=[[[0,-195],[0,-184],[-8,-169],[-23,-157],[-44,-149],[-60,-138],[-66,-120],[-67,-98],[-61,-76],[-63,-56],[-46,-38],[-20,-17],[0,0]],
 [[0,0],[15,-13],[25,-31],[32,-52],[48,-69],[70,-77],[96,-75],[122,-70],[138,-52],[146,-27],[163,-8],[182,0],[195,0]],
 [[163,-8],[149,8],[135,22],[129,44],[110,64],[98,82],[78,103],[50,117],[16,124],[-20,121],[-44,112],[-62,110]]].map(T=>bend(T));
// smaller ones. The first four lead to the doors
const PATHS=[[[-66,-120],[-82,-130],[-98,-126],[-107,-112],[-112,-102],[-120,-99],[-120,-111]],
 [[122,-70],[122,-90],[122,-108]],
 [[98,82],[88,104],[90,126],[101,142],[114,149],[124,147],[125,132],[125,119]],
 [[-62,110],[-65,132],[-75,150],[-88,161],[-106,164],[-132,160],[-148,148],[-145,134],[-128,135],[-106,134],[-96,123],[-103,113],[-118,118],[-120,110]],
 // round the west: the swamp, the old hills and the foot of the mountain
 [[-112,-102],[-102,-84],[-84,-76],[-61,-76]],[[-63,-56],[-92,-46],[-118,-44],[-140,-26],[-149,4],[-136,34],[-104,46],[-78,54],[-58,80],[-62,110]],
 // the middle: past the lake, and straight across to the east
 [[0,0],[9,13],[13,33],[5,56],[0,78],[1,104],[16,124]],[[9,13],[40,10],[70,6],[100,2],[128,4],[149,8]],
 // the wood in the north, the beach you come from, and down to the landing stage
 [[48,-69],[40,-96],[46,-124],[64,-146],[88,-152]],[[0,-184],[26,-174],[50,-176],[63,-190]],[[16,124],[6,144],[0,166],[0,204]]].map(T=>bend(T));
const ROADS=[...MAIN,...PATHS];
// the colour of the lamps along each: follow one colour and you get there
const LIGHTS=[0xffd070,0xffd070,0xffd070,0xc8ff6a,0xc45cff,0xff7426,0x58c4ff,0xffb44c,0xffb44c,0xffb44c,0xffb44c,0xffb44c,0xffb44c,0xffb44c];
// signposts: x, z, area, which way it points
const POSTS=[[-8.4,-176,"mire",-1],[-62,-122,"mire",-1],[-5,-7.5,"mire",-1],[6.4,-10.4,"keep",1],[-5,6,"peak",-1],[7.4,4.6,"deep",1],[117.6,-74.6,"keep",1],[125,18,"deep",-1],[102.5,84,"deep",-1],[-57.4,106.4,"peak",-1],[-58,-60.4,"peak",-1]];
// ---------- water ----------
const PONDS=[[-12,25,11],[-82,82,5.6],[44,-20,4],[24,54,6.4],[-28,-84,5],[-22,-44,3.2],[-52,-14,6.4],[56,42,3.4],[-30,92,7],[32,98,4],[86,-28,7],[100,52,3.2],[14,-84,7],[62,-100,4],[16,-120,4.8],[-26,-130,4.6],[-112,-14,5.4],[-124,12,4.6],[172,-32,5],[172,-70,5],[66,78,4.6],[34,146,5],[-24,156,5.2],[-168,40,4.8],[174,88,5],[90,-170,4.6],[-150,-58,4.6],[120,-34,4.4],[42,-148,4.6]];
// the stream: out of the pool under the mountain, through the lake and on to the sea. Half as wide as WIDE says at its banks
const STREAM=bend([[-82,82],[-71,71],[-61,56],[-45,40],[-28,29],[-12,25],[6,24],[30,31],[56,22],[84,31],[112,25],[138,37],[166,47],[190,53],[214,60],[236,66]].map(([x,z],i,l)=>i&&i<l.length-1&&i!==5?[x+2.6*Math.sin(i*2.7),z+3.4*Math.sin(i*1.9+1)]:[x,z]),3),WIDE=1.7;
// ---------- hills and hollows ----------
// x, z, how wide the flat top is, height, how steep (1 is usual)
const RISES=[[-40,-60,7,5.4],[50,-40,7,5.2],[60,-120,7,4.6],[-60,10,7,5.4],[110,-20,7,4.4],[70,50,7,4.8],[-10,90,7,5.4],[150,60,7,4.4],[-160,-20,8,5.8],[20,160,7,4.6],[-50,150,7,4],[160,-130,8,5],[30,70,6,3.6],[-130,-30,6,4.4],[160,-50,7,4.6],[90,-140,7,4],[170,120,7,4.4],[-160,60,7,5],[-90,10,7,3.8],[-20,-110,6,3.2],[110,-160,7,3.4],[-76,-172,7,3.6],[-170,-60,7,4],[84,-4,5,2.6],[36,128,5,2.8],[-100,-178,8,3.6],[-24,-26,3,1.6],[60,-8,4,2.2],[6,-60,5,2.8],[-88,-30,5,2.6],[136,80,6,3],[86,168,7,3.4],[-34,64,5,3],[176,20,5,2.6],[-176,0,6,3],
 // dips
 [-10,-90,6,-3.4],[90,-50,7,-3.6],[-100,60,7,-3.4],[50,80,6,-3],[-30,50,6,-2.8],[110,40,6,-3],[-120,-60,7,-3],[50,150,6,-3.2],[-150,30,6,-2.8],[10,-36,5,-2.4],[130,-20,4,-2],[20,-140,5,-1.8],[-30,-150,4,-1.4],[150,-100,5,-2.6],
 // the ridge that holds the swamp in
 [-60,-160,6,4.2],[-90,-66,6,4.4],[-172,-106,8,5.6],[-140,-176,8,5],[-150,-66,6,4.6]];
// ---------- places to find ----------
const PLACES=keys({
 // high ground looks out over the land, or is holy
 tower:[[-40,-60],[50,-40],[70,50],[-160,-20],[20,160]],shrine:[[60,-120],[-60,10],[150,60],[-10,90],[-160,60]],
 // star stones, one within reach of every stretch of the main road
 obelisk:[[30,0],[-80,-60],[90,-60],[60,100],[-50,130]],
 // camps lie out of the wind
 camp:[[-10,-90],[-30,50],[110,40],[-50,-120],[50,150],[170,-90],[-120,-60]],
 circle:[[0,0],[-90,10]],arch:[[20,-60],[-80,-90],[180,10],[-20,110]],
 // round the Retreat people still live off the land
 mill:[[20,-160]],farm:[[40,-160],[-40,-170]],well:[[10,-100]],wagon:[[-50,-90],[110,-60],[60,120]],cabin:[[30,-130],[-130,50],[150,30],[-10,170]],
 traders:[[10,-30]],oldoak:[[-20,-60]],grove:[[-50,-190],[50,-100],[-170,-50]],bones:[[70,20],[-100,60],[70,-60]],
 boat:[[-30,20],[50,50],[-40,160]],spring:[[-50,90]],mine:[[80,-90],[-30,140]],outpost:[[80,-130],[150,-40],[110,-30]],
 // signs of what lives close by
 // small caves, and one giant thing to steer by in each part
 den:[[-130,-10],[30,70],[170,-120],[-50,170],[70,-20],[170,70]],greatcap:[[-170,-80]],greatsword:[[20,-40]],greatlamp:[[160,10]],greatbones:[[130,70]],
 // somebody was here before you
 trace:[[-30,-180],[-60,-110],[100,-50],[70,90],[-40,120],[170,30]],
 idol:[[-50,-160],[-100,-60]],graves:[[170,-20],[160,-60]],scorch:[[-30,80],[-100,180]],chain:[[90,70],[100,170]]}),
DIGS=keys({quarry:[[0,-120],[-50,-30],[40,-10],[90,10],[-10,-140],[-20,70]],dig:[[130,-40],[140,-10],[70,-170],[-80,40],[60,-80],[-110,-30]],geode:[[180,110],[150,170],[70,130],[-70,170],[-120,50],[-130,180]]}),
COAST=keys({jetty:[[0,210]],wreck:[[-210,-20]]}),
// left empty here: level ground at this height instead of the hill's own
LEVEL={};
// ---------- high ground with cliffs round it and one way up ----------
// a: which way the way up runs down. r: how wide the top is. run: how long the way up is
const LEDGES=[[-40,-60,6],[50,-40,45],[70,50,80],[-160,-20,90],[20,160,45],[150,60,90],[-160,60,60],[-60,10,45]].map(([x,z,a])=>({x,z,a:a*Math.PI/180,r:8,h:3.4,run:11}));
// how far along the way up (u) and beside it (v), and how far from the middle
const onL=(L,x,z)=>{const dx=x-L.x,dz=z-L.z;return[dx*Math.cos(L.a)+dz*Math.sin(L.a),dz*Math.cos(L.a)-dx*Math.sin(L.a),hypot(dx,dz)]},ease=(a,b,v)=>{const k=max(0,min(1,(v-a)/(b-a)));return k*k*(3-2*k)};
function ledgeY(x,z){let h=0;for(const L of LEDGES){if(abs(x-L.x)>20||abs(z-L.z)>20)continue;const[u,v,d]=onL(L,x,z);h+=L.h*max(1-ease(L.r,L.r+1.7,d),u>0?(1-ease(2.3,3.6,abs(v)))*(1-ease(L.r-1.5,L.r+L.run,u)):0)}return h}
// whether the rock is in the way here, and whether anything may grow
// where the mountain's water comes down into the pool: from the lip at the top to its foot, and how wide
const FALLS={at:[-95,78],to:[-87.4,80.9],w:1.9};
function cliff(x,z,r=0){if(abs(x+91)<9&&abs(z-79.5)<7){const[a,b]=FALLS.at,[c,d]=FALLS.to,l=hypot(c-a,d-b),u=((x-a)*(c-a)+(z-b)*(d-b))/l,v=((z-b)*(c-a)-(x-a)*(d-b))/l;if(u>-2-r&&u<l-.6+r&&abs(v)<FALLS.w+1+r)return true}for(const L of LEDGES){if(abs(x-L.x)>20||abs(z-L.z)>20)continue;const[u,v,d]=onL(L,x,z),w=abs(v);if(u>0&&w<2.3-r)continue;if(d>L.r+.1-r&&d<L.r+2.9+r)return true;if(u>L.r&&u<L.r+L.run-2+r&&w>2.3-r&&w<3.3+r)return true}return false}
// the giants stand free, and nothing grows in front of a cave
const of_=f=>Object.keys(PLACES).filter(k=>f(PLACES[k])).map(xz),free_=of_(k=>k.startsWith("great")),dens_=of_(k=>k==="den"),openAt=(x,z)=>free_.some(([a,b])=>hypot(x-a,z-b)<12.5)||dens_.some(([a,b])=>abs(x-a)<4.5&&z>b&&z<b+13);
const highAt=(x,z)=>openAt(x,z)||LEDGES.some(L=>{const[u,v,d]=onL(L,x,z);return d<L.r+4||u>0&&u<L.r+L.run+1&&abs(v)<4});
// ---------- measuring ----------
const seg=(x,z,a,b,c,d)=>{const ux=c-a,uz=d-b,k=max(0,min(1,((x-a)*ux+(z-b)*uz)/(ux*ux+uz*uz)));return[a+ux*k,b+uz*k]},
 boxes=L=>L.flatMap(T=>T.slice(1).map((q,i)=>{const[a,b]=T[i],[c,d]=q;return[a,b,c,d,min(a,c),max(a,c),min(b,d),max(b,d)]}));
// kept in squares of 20, each with the lines that come within 12 of it, so that asking is cheap
const C=20,M=20,sort=S=>{const g=new Map();for(const s of S)for(let i=Math.floor((s[4]-12)/C);i<=Math.floor((s[5]+12)/C);i++)for(let j=Math.floor((s[6]-12)/C);j<=Math.floor((s[7]+12)/C);j++){const k=(i+M)*64+j+M;g.has(k)?g.get(k).push(s):g.set(k,[s])}return g},by=(g,x,z)=>g.get((Math.floor(x/C)+M)*64+Math.floor(z/C)+M);
// how far the nearest of these lines is, or `best` when none is closer
const reach=(g,x,z,best)=>{const S=by(g,x,z);if(S)for(const[a,b,c,d,x0,x1,z0,z1]of S){if(x<x0-best||x>x1+best||z<z0-best||z>z1+best)continue;const[p,q]=seg(x,z,a,b,c,d),e=hypot(x-p,z-q);if(e<best)best=e}return best};
const mainS=boxes(MAIN),allS=boxes(ROADS),streamS=boxes([STREAM]),mainG=sort(mainS),allG=sort(allS),streamG=sort(streamS);
const mainAt=(x,z)=>reach(mainG,x,z,12),pathAt=(x,z)=>reach(allG,x,z,6);
// the stream at its nearest: how far its bank is and, like a pond, a spot in its middle and how wide it is there
function streamAt(x,z){const S=by(streamG,x,z);if(!S)return[99,null];let best=12,at=null;for(const[a,b,c,d]of S){const[p,q]=seg(x,z,a,b,c,d),e=hypot(x-p,z-q);if(e<best){best=e;at=[p,q,WIDE]}}return at?[best-WIDE,at]:[99,null]}
// ---------- bridges: wherever a road meets the stream ----------
const BRIDGES=[];for(const[a,b,c,d]of allS)for(const[e,f,g,h]of streamS){const D=(c-a)*(h-f)-(d-b)*(g-e);if(!D)continue;const t=((e-a)*(h-f)-(f-b)*(g-e))/D,u=((e-a)*(d-b)-(f-b)*(c-a))/D;if(t<0||t>1||u<0||u>1)continue;const l=hypot(c-a,d-b),x=a+(c-a)*t,z=b+(d-b)*t;if(!BRIDGES.some(q=>hypot(q.x-x,q.z-z)<6))BRIDGES.push({x,z,ux:(c-a)/l,uz:(d-b)/l,a:atan2((c-a)/l,(d-b)/l),long:4.6,wide:mainS.some(s=>s[0]===a&&s[1]===b)?1.9:1.35})}
// where on a bridge a spot is: along it and across, or null
function bridgeAt(x,z){for(const q of BRIDGES){const dx=x-q.x,dz=z-q.z;if(abs(dx)>6||abs(dz)>6)continue;const u=dx*q.ux+dz*q.uz,v=dx*q.uz-dz*q.ux;if(abs(u)<q.long&&abs(v)<q.wide)return[u,v,q]}return null}
// it rises a little in the middle
const deckY=u=>.12+.5*(1-(u/4.6)**2);
return{FALLS,LEDGES,ledgeY,cliff,highAt,SQS,MID,EDGE,SIDE,key,xz,AREAS,MAIN,PATHS,ROADS,LIGHTS,POSTS,PONDS,STREAM,RISES,PLACES,DIGS,COAST,LEVEL,BRIDGES,mainAt,pathAt,streamAt,bridgeAt,deckY}})();
