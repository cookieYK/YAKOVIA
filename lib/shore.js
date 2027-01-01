// The world is an island. Where the land ends, the sand, the sea that runs out to the horizon, and what lies about on the beach
"use strict";
window.SHORE=(()=>{const{sin,cos,PI,max,min,abs,hypot,floor,ceil,sqrt,exp,pow,random}=Math,T=THREE,k01=t=>max(0,min(1,t)),sm=t=>{t=k01(t);return t*t*(3-2*t)};
// ---------- the coastline ----------
// how far a spot is from the water, in steps: more than 0 on land, less than 0 out at sea. The wilds are a rounded block, both towns stand on headlands of their own
const box=(x,z,cx,cz,a,b,r)=>{const u=abs(x-cx)-a+r,v=abs(z-cz)-b+r;return r-hypot(max(u,0),max(v,0))-min(0,max(u,v))},join=(a,b,k)=>{const h=max(0,k-abs(a-b))/k;return max(a,b)+h*h*k/4};
// the landing stage and the wreck stand right at the water's edge, so there the coast runs where they need it
const U=LAY.EDGE-135,PINS=[[0,210,2.5,17],[-210,-20,5,17]];
// points of land that reach out into the sea, with bays between them: x, z, how wide
const CAPES=[[75,178,58],[-95,172,62],[-180,85,60],[-168,-120,60],[168,115,60],[130,-173,56],[-112,-178,54],[172,-112,48],[176,62,46]];
function line(x,z){let c=box(x,z,0,0,205,205,80);for(const[a,b,r]of CAPES)c=join(c,r-hypot(x-a,z-b),24);c+=3.1*sin(x*.047+1.3)+2.9*sin(z*.053-.4)+2.1*sin((x+z)*.083)+1.1*sin((x-z)*.15);
 for(const[a,b,v,w]of PINS){const d=hypot(x-a,z-b);if(d<w*2.6)c+=(v-(abs(x)>abs(z)?abs(x)-abs(a):abs(z)-abs(b))-c)*exp(-d*d/(w*w))}
 const own=.7*sin(x*.31+2)*sin(z*.27)+.9*sin((x-z)*.19);return join(join(c,box(x,z,0,-177-U,46,45,26)+own,18),box(x,z,157+U,-9,34,37,24)+own,18)}
let G=null;function lay(){if(G)return G;G=new Float32Array((LN+1)*(LN+1));for(let j=0;j<=LN;j++)for(let i=0;i<=LN;i++)G[j*(LN+1)+i]=line(i*LC-LS/2,j*LC-LS/2);return G}
// the same, read off a grid: cheap enough to ask every frame
function at(x,z){if(!G)lay();x=(x+LS/2)/LC;z=(z+LS/2)/LC;const i=floor(x),j=floor(z);if(i<0||j<0||i>=LN||j>=LN)return-99;const u=x-i,v=z-j,k=j*(LN+1)+i;return(G[k]*(1-u)+G[k+1]*u)*(1-v)+(G[k+LN+1]*(1-u)+G[k+LN+2]*u)*v}
// ---------- the shape of the ground ----------
const SAND=9,WADE=11; // how wide the sand is, and how far out you can stand
// h: how high the land would be here. Low dunes, then an even slope into the water, and further out the bottom drops away
function lie(x,z,c,h){if(c>=SAND+7)return h;const q=1-sm((c-SAND+2)/7);h*=1-q;if(c>0){const d=(1-abs(c-11)/5);if(d>0&&!town(x,z,7)&&abs(x)>7&&(x<0||abs(z)>7))h+=sm(d)*max(0,.35+lump(x*1.3+7,z*1.3))*.75;return h+(c<SAND?(sin(k01(c/SAND)*PI/2)-1)*-WATER:0)}
 return WATER+(c>-14?c*.078:-1.09+(c+14)*.3)}
// the ground a town stands on, crags and all; more: that much further out
const town=(x,z,more=0)=>abs(x)<(z<-EDGE-50?44:37.5)+more&&z<-EDGE-.2+more&&z>-EDGE-76-more||x>EDGE+.2-more&&x<EDGE+51+more&&z>-41-more&&z<17+more;
// ---------- the landing stage ----------
const DECK=.2,FROM=147.6+U,TO=164.6+U,WIDE_=1.25,END_=[161+U,2.5];
const onDeck=(x,z)=>z>FROM&&z<TO&&abs(x)<(z>END_[0]?END_[1]:WIDE_);
const deck=(x,z)=>onDeck(x,z)?min(DECK,landY(x,z)+(z-FROM)*.35):-99;
// can you stand here? As far out as the water is no deeper than your chest, and not in the crags round a town
const free=(x,z,r=0)=>onDeck(x,z)||at(x,z)>r-WADE&&!town(x,z,r)&&!LAY.cliff(x,z,r);
const wet=(x,z)=>onDeck(x,z)||at(x,z)>1?0:max(0,WATER-landY(x,z));
// ---------- sand ----------
let grit=null;function sand(){if(grit)return grit;const S=512,c=document.createElement("canvas");c.width=c.height=S;const g=c.getContext("2d"),R=seeded(77);g.fillStyle="hsl(33,41%,60%)";g.fillRect(0,0,S,S);
 // every mark is drawn again past the edge it runs over, so that the picture joins up with itself
 const all=(x,y,r,f)=>{for(const a of[-S,0,S])for(const b of[-S,0,S])if(x+a>-r&&x+a<S+r&&y+b>-r&&y+b<S+r)f(x+a,y+b)};
 for(let i=0;i<420;i++){const x=R()*S,y=R()*S,r=9+R()*26,l=56+R()*9;all(x,y,r,(a,b)=>{g.fillStyle=`hsla(${30+R()*7},42%,${l}%,.16)`;g.beginPath();g.arc(a,b,r,0,7);g.fill()})}
 // wind has drawn it into ripples
 for(let i=0;i<150;i++){const x=R()*S,y=R()*S,w=26+R()*52,h=2+R()*2.4,d=R()<.55;all(x,y,w+12,(a,b)=>{for(const[o,s]of[[0,d?"rgba(116,78,66,.17)":"rgba(255,236,196,.2)"],[h*.9,d?"rgba(255,238,200,.15)":"rgba(116,78,66,.1)"]]){g.strokeStyle=s;g.lineWidth=h;g.lineCap="round";g.beginPath();g.moveTo(a-w,b+o);g.quadraticCurveTo(a-w*.3,b+o-7,a,b+o);g.quadraticCurveTo(a+w*.4,b+o+7,a+w,b+o-1);g.stroke()}})}
 for(let i=0;i<620;i++){const x=R()*S,y=R()*S;g.fillStyle=["rgba(255,246,222,.5)","rgba(104,72,66,.32)","rgba(214,150,120,.4)"][R()*3|0];g.fillRect(x,y,2+R()*2,2+R()*2)}
 grit=new T.CanvasTexture(c);grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.anisotropy=8;return grit}
// for the ground's own shader, once its colour is known: sand by the sea, dark where the waves have been. The coast is read from the see-through part of landTint
const NOISE=`float lh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ln(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh(i),lh(i+vec2(1.,0.)),f.x),mix(lh(i+vec2(0.,1.)),lh(i+vec2(1.,1.)),f.x),f.y);}
`,READ=()=>`(texture2D(landTint,(vLand+${(LS/2).toFixed(1)})/${LC.toFixed(4)}/${LN+1}.+${(.5/(LN+1)).toFixed(6)}).a-.5)*32.`;
const PAINT=()=>`float sandK=0.;{float co=${READ()};if(co<15.){float sa=ln(vLand*.43)-.5,sb=ln(vLand*1.9)-.5;sandK=1.-smoothstep(-1.,1.,co-${(SAND+.6).toFixed(1)}+sa*5.+sb*2.2);
if(sandK>.002){vec3 sc=texture2D(sandMap,vLand/6.5).rgb;sc*=.95+.16*sa+.05*sb;sc=mix(sc,sc*vec3(.62,.6,.68),1.-smoothstep(-.35,.35,co-1.5-sa*1.5));sc=mix(sc,sc*vec3(.8,.92,.95),1.-smoothstep(-4.,0.,co));diffuseColor.rgb=mix(diffuseColor.rgb,sc,sandK);}}}
`;
// town: its own sheet of ground stops where the beach begins, and the island's takes over there
const CUT=()=>`{float co=${READ()};if(co<7.4)discard;}
`;
let bare=null;
// the ordinary ground of the wilds, for the tiles that reach the sea
function ground(){if(bare)return bare;bare=wildGround.clone();bare.onBeforeCompile=s=>{Object.assign(s.uniforms,{landTint:{value:tintOf()},sandMap:{value:sand()}});s.vertexShader="varying vec2 vLand;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvLand=position.xz;");s.fragmentShader="uniform sampler2D landTint,sandMap;varying vec2 vLand;\n"+NOISE+s.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n"+PAINT())};bare.customProgramCacheKey=()=>"shoreground";return bare}
const tintOf=()=>landTint;
// ---------- the sea ----------
const lap={value:0},eye={value:new T.Vector2()};let sea=null,bed=null,under=null;
const seas={};function water(k="first",hue=0x5f9fe0,deep=0x0c2c58){if(seas[k])return seas[k];const seaM=seas[k]=FLECK.water(hue,deep,.84,true);const was=seaM.onBeforeCompile;seaM.onBeforeCompile=s=>{was(s);s.uniforms.lap=lap;s.uniforms.eye=eye;
 // the same water as in the ponds, only it comes and goes, gets darker far out, and rolls in as long lines of foam that break up on the way
 let f=s.fragmentShader.replace(/\bsh\b/g,"sd").replace("varying float sd;","varying float sh;uniform float lap;uniform vec2 eye;").replace("{float a=texture2D(map,","float sd=sh+lap;{float a=texture2D(map,");
 f=f.replace("*line*.42*","*line*.42*(1.-smoothstep(30.,95.,length(seen)))*").replace("float q=sd+",`{float big=texture2D(map,vUv*.043+t*vec2(.0011,.0017)).g,wide=texture2D(map,vUv*.021-t*vec2(.0007,.0009)).g,open=smoothstep(.5,2.6,sd);
   diffuseColor.rgb*=mix(1.,.8+.42*smoothstep(.36,.64,big*.6+wide*.4),.35+.65*open);diffuseColor.rgb*=mix(vec3(1.),vec3(.7,.84,.98),open);diffuseColor.a=mix(diffuseColor.a,1.,smoothstep(.35,1.3,sd));
   // how far out a line is, counted in waves, with a wobble so that no line is straight
   float ph=sd*2.9+t*.17+(wide-.5)*2.6+(big-.5)*.9+(a-.5)*.14,fr=fract(ph),id=floor(ph),here=smoothstep(.05,.13,sd)*(1.-smoothstep(.62,1.15,sd)),away=length(seen),wd=.045+.0032*away,run=(1.-smoothstep(16.,46.,away))*smoothstep(.36,.5,texture2D(map,vUv*.06+vec2(id*.37,id*.61)+t*.003).g+.1*(1.-sd));
   float crest=smoothstep(0.,wd,fr)*(1.-smoothstep(wd*1.3,wd*2.+.05*b,fr)),lace=smoothstep(.06,.09,fr)*(1.-smoothstep(.16,.44,fr))*step(.5,k.r+.32*(1.-fr*2.4)-.18);
   float fo=here*run*min(1.,crest+lace*.55);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.98,1.),fo*.8);diffuseColor.a=mix(diffuseColor.a,.97,fo);
   diffuseColor.rgb*=1.-.2*here*run*smoothstep(.72,1.,fr);
   // far out the swell shows as thin bright strokes
   float st=texture2D(map,vec2(vUv.x*.09+vUv.y*.03,vUv.y*.33)+t*vec2(.002,.009)).g;diffuseColor.rgb+=vec3(.2,.28,.32)*open*smoothstep(.585,.605,st)*(1.-smoothstep(.62,.68,st));}
   float q=sd+`);
 // it carries further through the haze than the land does, so that there is a horizon
 s.fragmentShader=f.replace("#include <fog_fragment>","{vec2 look=normalize(seen.xz),from=eye+look*min(40.,length(seen.xz));float past=length(from+look*clamp(-dot(from,look),0.,max(0.,length(seen.xz)-40.)));vec3 out_=fogColor*mix(vec3(1.),vec3(.6,.79,1.02),smoothstep(26.,44.,fogFar)*(1.-.55*smoothstep(120.,700.,fogDepth))*max(smoothstep("+(112+U).toFixed(1)+","+(150+U).toFixed(1)+",past),smoothstep(150.,260.,fogFar)));gl_FragColor.rgb=mix(gl_FragColor.rgb,out_,smoothstep(fogNear*1.15,fogFar*1.8,fogDepth));gl_FragColor.a=mix(gl_FragColor.a,1.,smoothstep(20.,40.,fogDepth)*step(.6,sd));}")};
 seaM.customProgramCacheKey=()=>"sea";return seaM}
// one sheet: as fine as the ground near the beach, big squares further out
function sheet(){if(sea)return sea;const H=[],I=[],ix=new Map(),W=LN+1,P=[],pt=(i,j)=>{const k=i*4096+j;let n=ix.get(k);if(n===undefined){ix.set(k,n=H.length);const x=i*LC-LS/2,z=j*LC-LS/2;P.push(x,0,z);H.push(i<0||j<0||i>LN||j>LN?5:WATER-landH[j*W+i])}return n},quad=(i,j,d)=>{const a=pt(i,j),b=pt(i,j+d),c=pt(i+d,j),e=pt(i+d,j+d);I.push(a,b,c,b,e,c)},B=[],low=(i,j,d)=>{const x=i*LC-LS/2,z=j*LC-LS/2,e=d*LC;B.push(x,0,z,x,0,z+e,x+e,0,z,x,0,z+e,x+e,0,z+e,x+e,0,z)};
 for(let j=0;j<LN;j+=8)for(let i=0;i<LN;i+=8){let lo=99,hi=-99;for(let v=0;v<=8;v++)for(let u=0;u<=8;u++){const c=G[(j+v)*W+i+u];lo=min(lo,c);hi=max(hi,c)}if(lo>1.5)continue;low(i,j,8);if(hi<-22){quad(i,j,8);continue}for(let v=0;v<8;v++)for(let u=0;u<8;u++){const k=(j+v)*W+i+u;if(min(G[k],G[k+1],G[k+W],G[k+W+1])<1.5)quad(i+u,j+v,1)}}
 const far=LN/2;for(let a=-2;a<=3;a++)for(let b=-2;b<=3;b++)if(a<0||b<0||a>1||b>1){quad(a*far,b*far,far);low(a*far,b*far,far)}under=new T.BufferGeometry();under.setAttribute("position",new T.Float32BufferAttribute(B,3));
 const g=new T.BufferGeometry(),n=H.length,N=new Float32Array(n*3),U=new Float32Array(n*2);for(let i=0;i<n;i++){N[i*3+1]=1;U[i*2]=P[i*3]/4;U[i*2+1]=P[i*3+2]/4}
 g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.BufferAttribute(N,3));g.setAttribute("uv",new T.BufferAttribute(U,2));g.setAttribute("shore",new T.Float32BufferAttribute(H,1));g.setIndex(I);sea=g;return g}
// put the sea into the land that is being built
let mesh=null,floor_=null,cut=null,parts=[];
function pour(to){parts.length=0;for(const g of cut||(cut=LEAN.tiles(sheet(),36,2))){const m=mesh=new T.Mesh(g,water());m.position.y=WATER;m.onBeforeRender=(r,sc,c)=>{const a=c.matrixWorld.elements,b=m.matrixWorld.elements;eye.value.set(a[12]-b[12],a[14]-b[14])};to.add(m);parts.push(m)}
 // a dark floor deep down, so that nothing ever shows through between two squares of water
 floor_=new T.Mesh(under,bed||(bed=new T.MeshBasicMaterial({color:0x14345c})));floor_.frustumCulled=false;floor_.renderOrder=-1;floor_.position.y=-5.4;to.add(floor_)}
// ---------- what lies on the beach ----------
// the shells you can pick up are in lib/shells.js, so none are laid out here that you could not
// R: chance, x0 and z0: the corner of the square, solid: makes a spot block the way
function dress(R,x0,z0,solid,spot){for(let n=0;n<34;n++){const x=R()*SQ,z=R()*SQ,X=x0+x,Z=z0+z,c=at(X,Z),k=R(),a=R()*6.283,q=R(),s=n%4;if(c>14||town(X,Z,.8)||spot&&hypot(x-5,z-5)<5.4||abs(X)<4&&Z>EDGE+5||abs(X)<4.5&&Z<17-EDGE||X>EDGE-17&&abs(Z)<4.5)continue;rise=landY(X,Z);
  if(c>8){if(X>-EDGE&&X<EDGE&&Z>-EDGE&&Z<EDGE&&c>10.5)continue;
   if(k<.6)NATURE.set("tuft",q<.7?"dry":"green",x,z,1+q*.6,a,n);else if(k<.65&&x>1&&z>1&&x<9&&z<9){NATURE.set("rock","shore",x,z,.6+q*.7,a,n,{half:.4+q*.4});solid(x,z,.4+q*.5,.4+q*.4)}else if(k<.8)NATURE.set("tuft","dry",x+.3,z+.2,.9,a+1,n+1)}
  else if(c>2.6){if(k<.1&&x>1.4&&x<8.6){NATURE.set("drift","pale",x,z,.9+q*.5,a,n);solid(x,z,.55,.35,.3)}else if(k<.2)NATURE.set("tuft","dry",x,z,.8+q*.4,a,n);else if(k<.31)NATURE.set("pebble","shore",x,z,.2+q*.22,a,n);else if(k<.44){const v=.9+R()*.4;if(q>.66)NATURE.set("shell","star",x,z,v,a,n)}}
  else if(c>-.2){if(k<.24){const v=.9+R()*.5;if(q<.25)NATURE.set("shell","star",x,z,v,a,n)}else if(k<.44)NATURE.set("weed","green",x,z,.8+q*.5,a,n);else if(k<.48)NATURE.set("pebble","shore",x,z,.2+q*.3,a,n)}
  else if(c>-12){if(k<.022&&c<-2){const w=.9+q*1.1;boulder(x,z,w,R,1);solid(x,z,w*.62,w*.52,Infinity)}else if(k<.05)NATURE.set("weed","green",x,z,1.2,a,n)}
  // stacks of rock where nobody gets to
  else if(c>-30&&c<-15&&c>-27&&k<.0065){rise=WATER-.9;const w=2.4+q*2.4;boulder(x,z,w,R,1);boulder(x+w*.5,z+w*.3,w*.6,R,1);if(q>.5)boulder(x-w*.6,z+w*.2,w*.45,R)}}rise=0}
// where palms stand: in loose groups at the top of the sand, but not in the way of the opening
function palms(R,x0,z0,put){const grove=lump(x0*.35+31,z0*.35-9);for(let n=0,t=0;n<9&&t<(grove>.1?3:1);n++){const x=x0+1+R()*8,z=z0+1+R()*8,k=.9+R()*.35,c=at(x,z);if(c<4.6||c>12||town(x,z,2.5)||abs(x)<6&&z>EDGE+3||abs(x)<8&&z<17-EDGE||x>EDGE-17&&abs(z)<8||hypot(x-73.5,z+147.6+U)<7.5||R()>(grove>.1?.75:.35))continue;if(put(x,z,k))t++}}
const J=[0x7a5a48,0x8a684f,0x6a4c40];
const MARK={
 jetty(R,solid){const FROM=147.6,TO=164.6,END_=[161,2.5],landY=(x,z)=>window.landY(x,z+U);const x0=-5,z0=145,b=(w,h,d,x,y,z,c,rx=0,ry=0,rz=0)=>bulk(w,h,d,x-x0,y,z-z0,c,rx,ry,rz),was=rise;rise=0;
  for(let z=FROM,i=0;z<TO-.1;z+=.36,i++){const w=z>END_[0]?END_[1]*2:WIDE_*2,y=min(DECK,landY(0,z)+(z-FROM)*.35)-.05;b(w+(R()-.5)*.16,.09,.32,(R()-.5)*.05,y,z+.18,J[R()*3|0],z<FROM+1.6?-.2:0,(R()-.5)*.03,0)}
  for(const s of[-1,1]){b(.12,.14,END_[0]-FROM-1.4,s*.95,DECK-.17,(FROM+1.4+END_[0])/2,0x4a3430);for(let z=150;z<TO;z+=2.8){const w=z>END_[0]?END_[1]-.1:WIDE_,y=landY(s*w,z),h=DECK+.62-y;b(.22,h,.22,s*w,y+h/2,z,0x5a4038,0,.2,(R()-.5)*.05);b(.27,.08,.27,s*w,DECK+.64,z,0x8a684f,0,.2,0);b(.25,.1,.25,s*w,DECK+.35,z,0xcdb890,0,.2,0)}
   // rope from post to post, hanging a little
   for(let z=150;z<160;z+=2.8)for(let i=0;i<5;i++){const t=(i+.5)/5;b(.05,.05,.6,s*WIDE_,DECK+.36-.16*sin(t*PI),z+t*2.8,0xcdb890,.2*cos(t*PI),0,0)}
   solid(s*(WIDE_+.12)-x0,154.8-z0,.12,6.2,Infinity);solid(s*(END_[1]+.12)-x0,162.8-z0,.12,1.9,Infinity);solid(s*(END_[1]+WIDE_)/2-x0,END_[0]-.1-z0,(END_[1]-WIDE_)/2,.12,Infinity)}solid(-x0,TO+.12-z0,END_[1],.12,Infinity);
  // a lantern at the end for whoever is out late, a stool, a bucket and somebody's catch
  b(.16,1.9,.16,2.1,DECK+.9,164.1,0x4a3430);b(.5,.09,.09,1.9,DECK+1.8,164.1,0x4a3430);rise=DECK;lit(.24,.32,.24,1.72-x0,1.42,164.1-z0,0xffc870);rise=0;b(.3,.07,.3,1.72,DECK+1.63,164.1,0x2c2430);b(.3,.05,.3,1.72,DECK+1.22,164.1,0x2c2430);
  b(.42,.36,.42,-2,DECK+.18,163.9,0x8a96b0);b(.35,.04,.35,-2,DECK+.36,163.9,0x5ab0e0);b(.12,.28,.09,-1.95,DECK+.42,163.92,0x9ab4c8,.4,0,.3);solid(-2-x0,163.9-z0,.24,.24,.4);b(.5,.34,.4,-2,DECK+.17,162.2,0x7a5a48,0,.3,0);b(.56,.07,.46,-2,DECK+.36,162.2,0xb89468,0,.3,0);solid(-2-x0,162.2-z0,.28,.24,.4);
  // the boat that belongs to it
  rise=WATER;const Y=.12,B=3.1;for(const s of[-1,1]){b(.12,.42,2.7,B+s*.56,Y+.12,155.4,0x9a6a4a,0,0,s*-.22);b(.16,.08,2.8,B+s*.62,Y+.34,155.4,0xe0c8a0)}b(1.06,.1,2.6,B,Y-.06,155.4,0x6a4c40);b(1.1,.42,.12,B,Y+.12,154.06,0x8a5e44);b(.72,.44,.14,B,Y+.16,156.86,0x8a5e44);b(.34,.46,.3,B,Y+.2,157.06,0xe0c8a0);for(const z of[154.8,156])b(1.16,.08,.32,B,Y+.26,z,0xb08258);b(.07,.07,2.3,B+.2,Y+.42,155.3,0xd8b888,.06,.16,0);b(.05,.05,1.5,2,Y+.55,155.9,0xcdb890,0,1.571,-.35);
  // on the sand: barrels, a crate and nets drying on a rack
  for(const[x,z,w]of[[2.6,147.6,.56],[3.2,148.2,.46]]){rise=landY(x,z);b(w,w*1.2,w,x,w*.6,z,0x7a5238);b(w*.72,w*1.24,w*1.12,x,w*.6,z,0x7a5238);b(w*1.12,w*1.24,w*.72,x,w*.6,z,0x7a5238);for(const y of[.25,.92])b(w*1.16,.07,w*1.16,x,w*y,z,0x4a4658)}solid(2.9-x0,147.9-z0,.6,.6);
  rise=landY(-3.4,147.4);for(const s of[-1,1])b(.13,1.6,.13,-3.4+s*1.1,.8,147.4,0x5a4038);b(2.5,.09,.09,-3.4,1.56,147.4,0x7a5a48);for(let i=0;i<7;i++)b(.05,1.15,.05,-4.3+i*.3,.98,147.44,0xb8a88c,.1,0,(i%2?.16:-.16));for(let i=0;i<4;i++)b(2,.045,.05,-3.4,.55+i*.28,147.46+i*-.02,0xb8a88c);for(const s of[-.6,.1,.7])b(.16,.16,.16,-3.4+s,.42,147.5,0xe07a5a,.4,.3,0);solid(-3.4-x0,147.4-z0,1.2,.2);rise=was},
 wreck(R,solid){const was=rise,A=.42,ca=cos(A),sa=sin(A),L=.16,O=[5.2,4.2],y0=-.28,W=[0x5c4640,0x6c5248,0x4c3a38,0x7a6054];
  // the hull lies on its side a little: along u, across v
  const b=(w,h,d,u,y,v,c,rx=0,rz=0,ry=0)=>{const X=O[0]+u*ca+v*sa,Z=O[1]-u*sa+v*ca;bulk(w,h,d,X,y+y0+v*L,Z,c,rx+L*.0,A+ry,rz)},wide=u=>1.75*sqrt(max(0,1-pow(abs(u-.3)/4.9,2.4))),S=(u,v,w,d,h)=>solid(O[0]+u*ca+v*sa,O[1]-u*sa+v*ca,w,d,h);
  b(8.6,.34,.34,.1,.1,0,W[2]);for(let i=-7;i<=7;i++){const u=i*.6,w=wide(u);if(w<.3)continue;for(const s of[-1,1]){const tall=s<0?1.9-(i>2?(i-2)*.12:0):1.15-abs(i+1)*.05-R()*.35;b(.2,.2,w,u,.2,s*w*.5,W[1],s*.12);b(.2,tall,.2,u,.2+tall/2,s*(w+.12+tall*.1),W[i&1],s*.22);}}
  // planks: nearly whole at the back, more holes at the front
  for(const s of[-1,1])for(let r=0;r<(s<0?5:3);r++)for(let i=-7;i<7;i++){const u=(i+.5)*.6,w=wide(u);if(w<.35||R()<(s<0?.1+r*.05+max(0,i)*.03:.2+r*.18))continue;const y=.34+r*.34,n=wide(u+.3)-wide(u-.3);b(.66,.3,.1,u,y,s*(w+.2+y*.2),W[(r+i+9)%4],s*.22,0,-s*Math.atan2(n,.6))}
  for(let i=-6;i<3;i++)if(R()<.7)b(.5,.09,wide(i*.6)*1.7,i*.6,.44,0,W[(i+9)%4],0,(R()-.5)*.06);
  // the stem, a broken mast with a rag of sail, a barrel that never got out
  for(let i=0;i<5;i++)b(.3,.5,.3,4.55+i*.12,.35+i*.42,0,W[2],0,-.25);b(.95,.14,.14,5.4,2.3,0,W[1],0,.4);
  b(.36,1.7,.36,-.6,1.1,.1,W[1],.05);b(.44,.12,.44,-.6,1.5,.12,0x4a4658);b(.3,.3,4.4,1.2,.5,2.7,W[1],-.06,0,.5);b(.16,.16,2,1.9,.42,3.6,W[3],0,0,-1);for(let i=0;i<5;i++)b(.44,.05,1.5-i*.12,.9+i*.46,.3+(i%2)*.05,4.1+i*.1,[0xd8ccc0,0xc8bab4][i%2],(R()-.5)*.1,0,.5);b(.4,.06,.5,1.8,.34,4.2,0xb8505a,0,0,.5);
  for(const[u,v,w]of[[-2.6,.5,.52],[-3.1,-.2,.46]]){b(w,w*1.2,w,u,.5+w*.6,v,0x7a5238);b(w*1.08,.07,w*1.08,u,.5+w*.9,v,0x4a4658)}for(const[u,v]of[[-4.4,-1.2],[2.2,-1.9],[-1.6,-2]])lit(.1,.1,.1,O[0]+u*ca+v*sa,.18,O[1]-u*sa+v*ca,0xa8ffe0,.5,.5,0);
  for(let i=0;i<9;i++){const u=-4.5+R()*9.5,v=(R()<.5?-1:1)*(2.4+R()*1.6);if(v>0&&u>-.6&&u<4)continue;b(.5+R()*.9,.09,.24,u,.3,v,W[i%4],(R()-.5)*.2,0,R()*3)}
  for(const[u,w,d]of[[-3.6,.8,1],[-2.2,.8,1.5],[-.8,.75,1.7],[.6,.75,1.7],[2,.75,1.6],[3.4,.8,1.15],[4.7,.55,.45]])S(u,0,w,d);S(1.3,2.9,.5,1.1,.6);rise=was}};
// ---------- crabs ----------
// a few of them wander about on the wet sand and run off sideways when you come close
const CRABS=6;let crabs=[],C=null,where=null,wait=0;const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S1=new T.Vector3();
function crabMesh(){const A=0xd8583c,B=0xf08a58,D=0xa83c34,l=[[.26,.1,.18,0,.11,0,A],[.21,.05,.14,0,.17,0,B],[.03,.09,.03,.05,.2,.07,D],[.03,.09,.03,-.05,.2,.07,D],[.045,.045,.045,.05,.26,.075,0x1a1430],[.045,.045,.045,-.05,.26,.075,0x1a1430]];for(const s of[-1,1]){l.push([.1,.045,.05,s*.16,.12,.1,A,s*.7],[.1,.08,.13,s*.2,.13,.18,B,s*-.2],[.03,.05,.07,s*.225,.15,.26,A,s*-.2],[.03,.05,.07,s*.17,.15,.26,A,s*-.2]);for(const z of[-.07,0,.06])l.push([.12,.03,.035,s*.18,.08,z,D,s*z*5],[.03,.08,.03,s*.235,.04,z*1.3,D])}
 C=new T.InstancedMesh(FLECK.boxes(l),new T.MeshLambertMaterial({vertexColors:true}),CRABS);C.castShadow=true;C.frustumCulled=false;C.userData.fixed=true;C.count=0}
const beach=()=>!!lobby&&!!lobby.wild&&!titled&&!playing&&!fallen;
function crabTick(dt){if(lobby!==where){where=lobby;crabs=[]}if(!beach()||at(P.m.position.x,P.m.position.z)>32){crabs=[];if(C)C.visible=false;return}const p=P.m.position;
 if(crabs.length<CRABS&&(wait-=dt)<0){wait=.7;const a=random()*6.283,d=6+random()*9,x=p.x+sin(a)*d,z=p.z+cos(a)*d,c=at(x,z);if(c>.4&&c<5&&!town(x,z,1)&&!blocked(x,z,.3))crabs.push({x,z,a:random()*6.283,go:0,wait:random()*2,s:.85+random()*.5,in:0,t:random()*9})}
 if(!crabs.length){if(C)C.visible=false;return}if(!C)crabMesh();if(C.parent!==world)world.add(C);C.visible=true;let n=0;
 for(const o of crabs){const dx=o.x-p.x,dz=o.z-p.z,d=hypot(dx,dz),afraid=d<2.6;o.t+=dt;if(d>24||o.out){o.in-=dt*2.5;if(o.in<=0){o.gone=true;continue}}else o.in=min(1,o.in+dt*3);
  if(afraid&&!(o.go>0&&o.fast)){o.fast=true;o.go=.5+random()*.4;const w=atan2_(dx,dz)+(random()-.5)*.7;o.side=random()<.5?1:-1;o.a=w-o.side*PI/2}
  if(o.go>0){o.go-=dt;const v=(o.fast?3.4:.7)*dt,w=o.a+o.side*PI/2,x=o.x+sin(w)*v,z=o.z+cos(w)*v,c=at(x,z);if(c<-.6){o.out=true}if(c<7&&c>-2&&!blocked(x,z,.12)){o.x=x;o.z=z}else{o.go=0;o.a+=2;o.fast=false}if(o.go<=0)o.fast=false}
  else if((o.wait-=dt)<0){o.wait=.5+random()*2.2;o.go=.25+random()*.7;o.side=random()<.5?1:-1;o.a+=(random()-.5)*1.4}
  const k=o.go>0?o.fast?30:15:0;M.compose(V.set(o.x,hereY(o.x,o.z)+abs(sin(o.t*k))*.02-(1-o.in)*.2,o.z),Q.setFromEuler(E.set(0,o.a,k?sin(o.t*k)*.1:0)),S1.setScalar(1.15*o.s*max(.01,o.in)));C.setMatrixAt(n++,M)}
 crabs=crabs.filter(o=>!o.gone);C.count=n;C.instanceMatrix.needsUpdate=true}
const atan2_=Math.atan2;
// ---------- every frame ----------
let told=-1e9,swell_=0;
// how far each camera looks
const reach=(a,b)=>{for(const[k,f]of[[cam,a],[pcam,b]])if(k.far!==f){k.far=f;k.updateProjectionMatrix()}};
function tick(dt){if(lobby&&lobby.isle&&P&&P.m){const t=performance.now()/1000%3600;lap.value=.032*sin(t*.62)+.012*sin(t*1.37+1);if(!titled)reach(900,900);ISLAND.tick(dt,t);return}if(!mesh||!lobby||!lobby.lands||!P||!P.m){if(cam.far!==150&&!(!haze&&lobby)&&!titled){reach(150,80)}return}const t=performance.now()/1000%3600,o=OFF[lobby.place]||[0,0],p=P.m.position,c=at(p.x+o[0],p.z+o[1]);lap.value=.032*sin(t*.62)+.012*sin(t*1.37+1)+swell_;mesh.position.y=WATER+lap.value;
 // from the middle of the island nobody sees the sea, so it is not drawn there
 const see=!!titled||!!fallen||PHOTO.on||c<scene.fog.far*1.8+8;floor_.visible=see;for(const m of parts)m.visible=see;reach(see?900:150,see?900:80);crabTick(dt);
 if(beach()&&c<.9-WADE&&!onDeck(p.x,p.z)&&t-told>25){const[ix,iz]=input();if(hypot(ix,iz)>.4&&at(p.x+ix*1.2,p.z+iz*1.2)<c-.3){told=t;say("The open sea. It gets too deep from here")}}}
// how much you hear of the waves
const near=(x,z)=>k01(1-(at(x,z)-1)/17);
const sandy=(x,z)=>at(x,z)<9.2;
// squares with nothing but water in them need not be built
const empty_=(i,j)=>at(i*SQ-EDGE+5,j*SQ-EDGE+5)<-31||town(i*SQ-EDGE+5,j*SQ-EDGE+5,-9);
return{water,lap,eye:(x,z)=>eye.value.set(x,z),swell:v=>{swell_=v},lay,line,at,lie,town,free,wet,deck,onDeck,near,sandy,sand,ground,pour,dress,palms,tick,empty:empty_,MARK,NOISE,PAINT,CUT,SAND,_:{crabs:()=>crabs,sea:()=>mesh,parts:()=>[...parts,floor_],G:()=>G}}})();
const SHORE_PLACES=LAY.COAST,SHORE_NAMES={jetty:"Landing stage",wreck:"Old shipwreck"},SHORE_CHESTS={jetty:[8,2],wreck:[1.4,8.2]};
