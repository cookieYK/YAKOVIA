// What there is to do out on the island: watchtowers show you the land around, shrines bless you, star stones carry you from one to the next
// and camps are for cooking and a rest. Also the small caves, the giant landmarks, what somebody left behind, and how far you are with each region
"use strict";
window.REALM=(()=>{const{sin,cos,min,max,floor,ceil,round,hypot,abs,PI,atan2}=Math,TAU=PI*2;
const mine=k=>{const s=stat.isle||(stat.isle={});return k?s[k]||(s[k]={}):s},save=()=>{try{localStorage.setItem("dgstat",JSON.stringify(stat))}catch(e){}};
// ================= regions =================
// at: where its name belongs. hue: on the map. how: how dangerous it is, 0 to 3. sky: what its light leans to, and how far
const REG={
 meadow:{name:"Retreat Meadows",at:[0,-140],hue:"#9be07a",how:0,herb:"redberry",about:"Fields, mills and mild weather"},
 west:{name:"The Old Hills",at:[-125,0],hue:"#c9d07a",how:1,herb:"duskberry",about:"Watchtowers, graves and deep woods",sky:[0xb8c890,.3]},
 heart:{name:"The Heartland",at:[15,-5],hue:"#ffd45e",how:1,herb:"sunberry",about:"Where all the roads meet",sky:[0xffd9a0,.25]},
 moor:{name:"The Pale Fields",at:[168,-10],hue:"#8fe8ff",how:2,herb:"frostmint",about:"Quiet land round Gravemoor",sky:[0x7fa8a8,.45]},
 south:{name:"The South Shore",at:[10,145],hue:"#ffb07a",how:2,herb:"stoneberry",about:"Warm wind and old wrecks",sky:[0xffc090,.35]},
 mire:{zone:1,how:1,herb:"mossberry"},keep:{zone:1,how:2,herb:"duskberry"},deep:{zone:1,how:3,herb:"emberroot"},peak:{zone:1,how:3,herb:"cloudberry"}};
const HOW=["Calm","Rugged","Dangerous","Deadly"],nameOf_=k=>REG[k].zone?ZONES[k].name:REG[k].name,hueOf_=k=>REG[k].zone?ZONES[k].hue:REG[k].hue,atOf=k=>REG[k].zone?[ZONES[k].x,ZONES[k].z]:REG[k].at;
function regionAt(x,z){const zone=zoneAt(x,z,-10)[0];if(zone)return zone;let b="meadow",d=1e9;for(const k in REG)if(!REG[k].zone){const[a,c]=REG[k].at,e=hypot(x-a,z-c);if(e<d){d=e;b=k}}return b}
let lists=null;const placesIn=k=>{if(!lists){lists={};for(const r in REG)lists[r]=[];for(const q in PLACES)lists[regionAt(...LAY.xz(q))].push(q)}return lists[k]};
const chestAt=q=>!!(CHESTS[PLACES[q]]||DIG_LOOK[PLACES[q]]);
// how far you are with a region: [what, how many, out of]
function progress(k){const l=placesIn(k),c=l.filter(chestAt),o=mine("chest"),r=[["Places",l.filter(q=>seenPlaces.has(q)).length,l.length],["Chests",c.filter(q=>o[q]).length,c.length],[nameOf(REG[k].herb),mine("herb")[k]?1:0,1],["A fish",mine("fish")[k]?1:0,1]];return r}
const share=k=>{const p=progress(k);return p.reduce((a,q)=>a+q[1],0)/p.reduce((a,q)=>a+q[2],0)},done=k=>!!mine("done")[k];
const PAY=250;function check(k){if(done(k)||share(k)<1)return;mine("done")[k]=1;save();gather_("coin",PAY);{const p=P.m.position;yields("crystal",3,p.x,p.z)}saveVault();toast(nameOf_(k)+" is complete","+"+PAY+" coins and 3 crystal. You know every corner of it",hueOf_(k));SFX.play("victory",{vol:.6})}
// what counts towards it
function opened(n){const q=n.id.split(",").slice(0,2).join();if(!PLACES[q])return;mine("chest")[q]=1;save();check(regionAt(...LAY.xz(q)))}
const where_=()=>lobby&&lobby.wild&&P?regionAt(P.m.position.x,P.m.position.z):null;
function picked(item){const k=where_();if(k&&REG[k].herb===item&&!mine("herb")[k]){mine("herb")[k]=1;save();check(k)}}
function caught(){const k=where_();if(k&&!mine("fish")[k]){mine("fish")[k]=1;save();check(k)}}
// the light leans a little to the colour of a region
const airs={},c1=new THREE.Color(),c2=new THREE.Color();function air(k,A){const R=REG[k];if(!R||!R.sky)return A;if(airs[k])return airs[k];const[h,w]=R.sky;return airs[k]=A.map((v,i)=>i===2||i===4?v:c1.setHex(v).lerp(c2.setHex(h),w*[.7,.3,0,.5,0,.8,.45,.8,.5][i]).getHex())}
// the banner when you walk from one into the next. The great areas have one of their own
let reg=null,regT=0,told={},lx=0,lz=0;
function regionTick(w,x,z){const k=regionAt(x,z),far=hypot(x-lx,z-lz)>12;lx=x;lz=z;w.reg=reg;if(k===reg){regT=0;return}if(reg&&!far&&(regT+=1)<50)return;regT=0;reg=w.reg=k;if(REG[k].zone||told[k])return;told[k]=1;setTimeout(()=>delete told[k],12e4);if($("cut").classList.contains("on"))return;cut(REG[k].name,HOW[REG[k].how]+". "+REG[k].about,2.4);$("cut").classList.add("place");[330,494].forEach((f,i)=>tone(f,.35,.1,i*.12,"triangle"))}
// ================= what a place does for you =================
// spots inside a square, from its corner
const SPOT={tower:[5,6.2,1.7],shrine:[5,5.9,1.5],obelisk:[5,5.9,1.6],camp:[5,5,1.9],trace:[5,5.2,1.9]},spotOf=q=>{const[x,z]=LAY.xz(q),s=SPOT[PLACES[q]];return[x-5+s[0],z-5+s[1],s[2]]};
let jobs=null;const all=()=>jobs||(jobs=Object.keys(PLACES).filter(q=>SPOT[PLACES[q]]).map(q=>[q,PLACES[q],...spotOf(q)]));
// shrines: one blessing each, and then that one rests
const BLESS={
 bl_work:{name:"Blessing of busy hands",hue:0x8fe07a,secs:480,skills:["wood","mine","fish"],desc:"Woodcutting, Mining and Fishing +3"},
 bl_feet:{name:"Blessing of light feet",hue:0x8fe8ff,secs:480,desc:"A fifth faster out on the island"},
 bl_arms:{name:"Blessing of strong arms",hue:0xff9a5a,secs:480,skills:["melee","range","magic"],desc:"Strength, Range and Magic +3"},
 bl_heart:{name:"Blessing of a warm heart",hue:0xff7a9e,secs:480,hearts:1,desc:"20 more health"},
 bl_hide:{name:"Blessing of thick skin",hue:0xb8a8e8,secs:480,guard:.88,desc:"Hits hurt a little less"},
 fed:{name:"Well fed",hue:0xffc070,secs:600,hearts:1,desc:"More health from a hot meal"},rest:{name:"Rested",hue:0xffe0a0,secs:300,hearts:1,desc:"20 more health"}},
 SHRINE={"60,-120":"bl_work","-60,10":"bl_feet","150,60":"bl_heart","-10,90":"bl_arms","-160,60":"bl_hide"},REST=20*60;
const at_=q=>LAY.xz(q).join();
const left=q=>{const t=mine("shrine")[q]||0,s=(Date.now()-t)/1000;return s<0?0:max(0,REST-s)},time=s=>s>=60?ceil(s/60)+" min":ceil(s)+" s";
function glow(x,z,c,n=14){for(let i=0;i<n;i++){const a=i/n*TAU,m=chip(.09,.09,.09,x+cos(a)*.9,.4,z+sin(a)*.9,c);fxs.push({m,vx:cos(a)*.3,vz:sin(a)*.3,life:.9})}}
function pray(q){const k=SHRINE[at_(q)];if(!k||left(q)>0)return;mine("shrine")[q]=Date.now();save();for(const b in BLESS)if(b.startsWith("bl_"))ALCH.stop(b);ALCH.bless(k);const p=P.m.position;glow(p.x,p.z,BLESS[k].hue);SFX.play("gem_big",{vol:.8});SFX.play("shine_low",{vol:.6});buzz(40)}
// watchtowers: a look around from high up
const FARSEE=74;let view_=null;
function lookOut(q){const[x,z]=LAY.xz(q);view_={t:0,x:P.m.position.x,z:P.m.position.z,far:calm?0:1};CHART.clear(x,z,FARSEE);let n=0;for(const o in PLACES)if(!seenPlaces.has(o)&&hypot(LAY.xz(o)[0]-x,LAY.xz(o)[1]-z)<FARSEE)n++;mine("tower")[q]=1;save();say(n?"You can see "+n+" place"+(n>1?"s":"")+" you haven't been to. They are on your map":"You know everything you can see from here");SFX.play("gust",{vol:.7});SFX.play("page")}
// the camera goes up and back for a moment, and comes down when you walk off
const SEE=4.2;function cam(c){if(!view_)return;const k0=min(1,view_.t/1.1),k1=min(1,(SEE-view_.t)/1),k=min(k0,k1),w=view_.far*k*k*(3-2*k);if(w<=0)return;const p=P.m.position,dx=c.position.x-p.x,dz=c.position.z-p.z,l=hypot(dx,dz)||1;c.position.x+=dx/l*7*w;c.position.z+=dz/l*7*w;c.position.y+=6.5*w;c.lookAt(p.x-dx/l*6*w,1,p.z-dz/l*6*w)}
// star stones
const STARS=()=>Object.keys(PLACES).filter(q=>PLACES[q]==="obelisk"),awake=q=>!!mine("star")[q],starName=q=>"Star stone, "+nameOf_(regionAt(...LAY.xz(q))).replace(/^The /,"the ");
let pick=false;
function star(q){if(!awake(q)){mine("star")[q]=1;save();const[x,z]=spotOf(q);glow(x,z,0xffe08a,20);SFX.play("rare",{vol:.7});const n=STARS().filter(awake).length;toast("The star stone wakes",n>1?"You can travel between the "+n+" that are awake":"Wake another one and you can travel between them","#ffe08a");return}
 if(STARS().filter(awake).length<2){say("Wake another star stone first");SFX.play("no");return}pick=q;CHART.open()}
function go(q){if(!pick||trip||q===pick)return;CHART.close();const[x,z]=LAY.xz(q);pick=false;stand();endGather();callBeam(P.m);SFX.play("portal");trip={t:-.45,to:"wild",at:[x,z+2.2],ry:0,beam:true}}
// camps
const FISHES=["minnow","perch","koi","eel","pike","moonfin","raineel"],MEAL={minnow:1,perch:1,koi:2,eel:2,pike:3,moonfin:3,raineel:3};
const fish_=()=>FISHES.find(f=>pack[f]>0);
function camp(q){const[x,z]=spotOf(q),f=fish_();P.m.rotation.y=atan2(x-P.m.position.x,z-P.m.position.z);if(f){pack[f]--;if(pack[f]<=0)delete pack[f];BLESS.fed.hearts=MEAL[f];ALCH.stop("fed");ALCH.bless("fed","+"+MEAL[f]*20+" health from the "+nameOf(f).toLowerCase());saveVault();SFX.play("fire",{vol:.7});SFX.play("crackle");glow(x,z,0xffb04a,10)}
 else{ALCH.stop("rest");ALCH.bless("rest");SFX.play("crackle");sit([P.m.position.x,P.m.position.z,P.m.rotation.y,0])}}
// ================= what somebody left behind =================
// said as what you see. Nobody tells you whose it was
const TRACE={
 "-30,-180":["Sawdust and two cups","A bench somebody worked at for years. There is a small cup beside the big one. Both are washed.","bench"],
 "-60,-110":["A tub in the mud","Measured out in careful handwriting: \u201cMore water. Sing to it.\u201d The watering can has teeth marks in it.","tub"],
 "100,-50":["Faces nobody wanted","Nine masks in a row, each one thrown away. The first ones smile.","masks"],
 "70,90":["A door with no house","Only the frame is left, burnt black. Scratched in the side: \u201cCall the name. Wait. Call again.\u201d","door"],
 "-40,120":["A spade, worn down","Somebody dug here, a long way from any grave. A note under a stone: \u201cOne more. It has to be enough.\u201d","spade"],
 "170,30":["A chair by the water","It looks out over the stream. A blanket is folded over it, far too small for whoever sat here.","chair"]};
let note=null;
function read(q){const T=TRACE[at_(q)];if(!T)return;let e=$("trace");if(!e){e=document.createElement("div");e.id="trace";e.setAttribute("role","status");e.hidden=true;$("stage").append(e);e.onclick=shut;const s=document.createElement("style");s.textContent="#trace{--z:var(--ui,1);zoom:var(--ui,1);position:absolute;z-index:3;left:0;right:0;top:15%;margin:0 auto;box-sizing:border-box;width:min(400px,calc(100% - 40px));padding:12px 18px 14px;border:3px solid #7a5230;border-radius:6px;background:#f3e3bd;box-shadow:var(--drop);color:#3a2416;cursor:pointer;text-align:center}#trace[hidden]{display:none}#trace b{display:block;margin-bottom:5px;font:italic 800 18px/1.2 var(--head)}#trace p{margin:0;font:600 15px/1.4 var(--head)}#trace small{display:block;margin-top:8px;font:700 12px var(--head);color:#8a6236}#trace.on{animation:cardin .32s cubic-bezier(.2,1.35,.4,1)}@media(max-height:480px){#trace{top:7%;padding:8px 14px}}";document.head.append(s)}
 const o=mine("note"),first=!o[q];o[q]=1;save();const n=Object.keys(TRACE).filter(k=>o[LAY.key(...k.split(",").map(Number))]).length;e.innerHTML="";for(const[t,x]of[["b",T[0]],["p",T[1]],["small",n+" of "+Object.keys(TRACE).length+" found"]]){const m=document.createElement(t);m.textContent=x;e.append(m)}e.hidden=false;e.className="";void e.offsetWidth;e.className="on";note={x:P.m.position.x,z:P.m.position.z};SFX.play("page");if(first)SFX.play("shine_low",{vol:.5,delay:.2})}
function shut(){note=null;const e=$("trace");if(e)e.hidden=true}
// ================= the button =================
let near_=null;function use(){if(trip||fallen||view_||note||queue)return null;const p=P.m.position;near_=null;if(hover()>.5)return null;for(const[q,k,x,z,r]of all())if(hypot(p.x-x,p.z-z)<r){near_=q;
  if(k==="tower")return{text:"Look out",go:()=>lookOut(q)};if(k==="obelisk")return{text:awake(q)?"Travel":"Wake",go:()=>star(q)};if(k==="trace")return{text:"Look",go:()=>read(q)};if(k==="camp")return P.sit?null:{text:fish_()?"Cook":"Rest",go:()=>camp(q)};
  const s=left(q);return s>0?{off:true,text:time(s)}:{text:"Pray",go:()=>pray(q)}}return null}
function tick(dt){if(lobby&&lobby.place==="hub"&&!titled&&!mine().town){mine().town=1;save()}if(pick&&!trip&&$("bigmap").hidden)pick=false;if(!lobby||!lobby.wild||!P){if(note)shut();view_=null;return}const p=P.m.position;fallTick(dt,p);if(!trip&&!fallen)regionTick(lobby.wild,p.x,p.z);
 if(note&&(hypot(p.x-note.x,p.z-note.z)>.6||menu()))shut();if(view_){view_.t+=dt;if(hypot(p.x-view_.x,p.z-view_.z)>.35&&view_.t<SEE-1)view_.t=SEE-1;if(view_.t>=SEE)view_=null}}
const quick=()=>ALCH.active("bl_feet")?1.2:1;
// ================= how they look =================
const kit=NATURE.kit,{shape,side,limb,hew,block,stoneCol,ball,rgb,mix,dim}=kit;
// a post with flat sides from one ring of points to the next
const sleeve=(s,rings,col)=>{for(let j=0;j<rings.length-1;j++){const A=rings[j],B=rings[j+1],n=A.length;for(let i=0;i<n;i++){const k=(i+1)%n;side(s,[A[i],B[i],B[k],A[k]],(p,m)=>col(m,p,j))}}};
// a sword as tall as a house, point down in the ground
NATURE.KIND.greatsword=R=>{const s=shape(),lo=rgb(0x4a5476),md=rgb(0x8c9cc0),hi=rgb(0xe4ecff),H=8.2,ring=(y,w,t)=>[[-w,y,0],[-w*.38,y,t],[w*.38,y,t],[w,y,0],[w*.38,y,-t],[-w*.38,y,-t]].reverse();
 // the blade widens to the guard, with a flat down the middle and bites out of the edge
 const Y=[-.6,1.4,2.1,2.5,3.1,4.9,5.3,5.8,H],W=[.5,.7,.74,.58,.78,.86,.7,.88,.98];sleeve(s,Y.map((y,i)=>ring(y,W[i],.17+.05*i/8)),(n,p)=>{const f=abs(n[2])>.9,y=(p[1]+.6)/9;return f?mix(lo,md,.35+y*.5):n[0]*n[2]>0?mix(md,hi,.25+y*.6):mix(lo,md,.2+y*.7)});
 const G=stoneCol(0x6a4420,0xb88238,0xffdc86,12),D=stoneCol(0x3a2430,0x5c3a44,0x8a6068,12);
 block(s,hew([1.95,.24,.34],R,{cuts:2,bevel:.09}),[0,H+.1,0],0,G);for(const q of[-1,1]){block(s,hew([.4,.34,.4],R,{cuts:3,bevel:.1}),[q*1.95,H+.02,0],0,G);block(s,hew([.22,.42,.24],R,{cuts:2,bevel:.07}),[q*2.2,H+.42,0],0,G,[0,q*-.3])}
 block(s,hew([.44,.5,.4],R,{cuts:2,bevel:.1}),[0,H+.15,0],PI/4,G);for(let i=0;i<6;i++)block(s,hew([.25-.008*i,.2,.25-.008*i],R,{cuts:1,bevel:.07}),[0,H+.65+i*.34,0],i*.18,D);block(s,hew([.42,.42,.42],R,{cuts:5,bevel:.12}),[0,H+2.95,0],PI/4,G);
 const g=shape();ball(g,[0,H+.18,.4],.2,0x8ff0ff,0x8ff0ff,0xfffbe8);ball(g,[0,H+.18,-.4],.2,0x8ff0ff,0x8ff0ff,0xfffbe8);return[s,g]};
// a lantern on a plinth, big enough to stand in
NATURE.KIND.greatlamp=R=>{const s=shape(),g=shape(),A=stoneCol(0x3c3a58,0x6a668c,0xa8a4c8,9),I=stoneCol(0x1e1a30,0x3c3658,0x6e668e,9);
 block(s,hew([2.1,.3,2.1],R,{cuts:5,bevel:.12}),[0,.24,0],0,A);block(s,hew([1.65,.36,1.65],R,{cuts:4,bevel:.12}),[0,.82,0],.06,A);block(s,hew([1.3,.2,1.3],R,{cuts:0,bevel:.08}),[0,1.34,0],0,I);
 for(const a of[-1,1])for(const b of[-1,1]){limb(s,[[a*1.02,1.4,b*1.02,.15],[a*1.12,3,b*1.12,.12],[a*1.02,4.6,b*1.02,.14]],6,()=>rgb(0x3c3658));block(s,hew([.2,.2,.2],R,{cuts:0,bevel:.06}),[a*1.02,1.64,b*1.02],0,I)}
 block(s,hew([1.36,.16,1.36],R,{cuts:0,bevel:.07}),[0,4.66,0],0,I);block(s,hew([1.7,.14,1.7],R,{cuts:0,bevel:.07}),[0,4.94,0],0,I);block(s,hew([1.25,.3,1.25],R,{cuts:0,bevel:.2}),[0,5.3,0],0,I);block(s,hew([.72,.34,.72],R,{cuts:0,bevel:.2}),[0,5.82,0],0,I);block(s,hew([.26,.24,.26],R,{cuts:0,bevel:.08}),[0,6.3,0],0,I);
 const loop=[];for(let i=0;i<=10;i++){const a=-PI/2+i/10*TAU;loop.push([cos(a)*.52,6.98+sin(a)*.52,0,.1])}limb(s,loop,6,()=>rgb(0x5c547c));
 ball(g,[0,2.5,0],.62,0xffb648,0xffb648,0xfffbe8);ball(g,[.06,3.15,0],.42,0xffdc86,0xffdc86,0xfffbe8);ball(g,[-.04,3.62,.02],.22,0xfff4cc,0xfff4cc,0xfffbe8);return[s,g]};
const LOOK={
 greatcap(R,solid){toad(5,5,5.4,R);solid(5,5,1.15,1.15,Infinity);for(const[x,z,k]of[[1.7,6.9,1.7],[8.5,6.4,2.1],[7.6,1.8,1.5],[1.6,2.6,1.3]]){toad(x,z,k,R);solid(x,z,.2*k,.2*k,Infinity)}halo(5,5.5,5,0x9dffe8,3.4,.22);for(let i=0;i<14;i++){const a=i/14*TAU,X=5+cos(a)*2.5,Z=5+sin(a)*2.3;NATURE.set("glowcap",i%2?"mint*":"gold*",X,Z,1.1+(i%3)*.2,a*3,i)}},
 greatsword(R,solid){NATURE.set("greatsword","x",5,4.4,1,.35,0,{lean:.1});solid(5,4.4,.9,.5,Infinity);for(const[x,z,k]of[[3.7,4.9,.8],[6.3,4.7,.95],[5.4,3.5,.7],[4.3,3.7,.6],[5.1,5.3,.55]]){boulder(x,z,k,R,1);solid(x,z,k*.62,k*.55,k)}for(const[x,z]of[[2.4,6.3],[7.7,5.9],[6.9,7.4],[3.3,7.6],[2.1,3.5],[7.9,3.1]]){NATURE.set("bloom",x>5?"gold":"lilac",x,z,1.2,x*3,z|0);NATURE.set("tuft","green",x+.5,z-.3,1.1,z*3,x|0)}halo(5,8.3,4.6,0x8ff0ff,1.2,.35)},
 greatlamp(R,solid){NATURE.set("greatlamp","x",5,4.4,1.12,.2,0,{lean:-.04});solid(5,4.4,1.9,1.9,Infinity);halo(5,3.4,4.4,0xffc060,3.2,.42);for(const[x,z,k]of[[2.1,6.2,.5],[7.9,6.7,.7],[7.4,1.6,.6],[2.4,2,.45]]){boulder(x,z,k,R);solid(x,z,k*.6,k*.5,k)}for(let i=0;i<10;i++){const a=i*.63+.2;NATURE.set("tuft","dry",5+cos(a)*2.9,4.5+sin(a)*2.8,1,a*4,i)}},
 greatbones(R,solid){NATURE.set("beast","x",4.1,7.4,4.2,.25,0);solid(4.1,7.1,2.5,2.1,Infinity);for(let i=0;i<4;i++){const z=3.9-i*2.1,k=2.5-i*.28;for(const q of[-1,1]){if(i===2&&q>0)continue;NATURE.set("rib",i===3&&q<0?"broken":"x",5.6,z,k,q>0?0:PI,i,{shade:.94+(i%3)*.05});solid(5.6+q*1.75*k,z,.45,.4,Infinity)}NATURE.set("vertebra","x",5.6,z,k*.95,0,i,{y:2.25*k})}for(const[x,z]of[[1.4,4.4],[9,8.2],[8.9,5.4],[2,9]])NATURE.set("tuft","dry",x,z,1.2,x*2,z|0)},
 // a hollow in a heap of rocks with a roof over the back. You look in from the south
 den(R,solid){const rk=(x,z,k,look="dark",o)=>{for(let i=0;i<3;i++)R();NATURE.set("rock",look,x,z,k,x*2.3+z,(x*7+z)|0,{half:k*.6,...o})};
  for(const[x,z,k,l]of[[1.6,6.5,1.25],[1.2,4.4,1.9],[2,2.1,2.3,1],[5,.9,2.5],[8,2.1,2.35],[8.8,4.4,1.85,1],[8.4,6.6,1.3],[3.5,1.1,2.2,1],[6.6,1.1,2.2]])rk(x,z,k,l?"moss":"dark");
  for(const[x,z,y,k,t]of[[3.1,2.9,1.55,2,.9],[6.9,2.8,1.6,2.05,.9],[5,2.5,1.95,2.3,.7]])rk(x,z,k,"moss",{y,wide:1.12,tall:t});
  solid(1.4,4.3,1.35,2.9,Infinity);solid(8.6,4.3,1.35,2.9,Infinity);solid(5,1.1,4.6,1.5,Infinity);
  for(let i=0;i<6;i++)bulk(3.5,.03,2.1,5,.03+i*.003,3.9,i%2?0x241d34:0x2c2440,0,i*.52+.1);bulk(2.6,.03,1.8,5,.055,3.3,0x1a142a,0,.15);NATURE.set("crystal","crystal",3.3,3.3,.75,1,1,{half:.3});NATURE.set("crystal","crystal",6.9,3.5,.55,3,2,{half:.3});halo(3.3,.8,3.4,0xc77dff,1.3,.4);halo(6.9,.6,3.6,0xc77dff,1,.35);for(const[x,z]of[[3.4,5.6],[6.8,5.3],[6.2,3.1]])NATURE.set("glowcap","violet*",x,z,1,x,z|0);for(const[x,z]of[[2.5,7.9],[7.6,8],[5,8.6]])NATURE.set("tuft","green",x,z,1.1,x,2)},
 trace(R,solid){const k=Object.keys(TRACE).find(k=>k===tell_),W=[0x5a3d30,0x7a563f,0x9a7250];KEEPS[k?TRACE[k][2]:"bench"](R,solid,W)}};
let tell_="";const slab=(x,y,z,w,h,d,c,ry=0,rz=0)=>{bulk(w,h,d,x,y,z,c,0,ry,rz);bulk(w*.94,h*1.1,d*.94,x,y,z,c,0,ry,rz)},table=(x,z,w,d,h,c,c2)=>{slab(x,h,z,w,.1,d,c2);slab(x,h-.13,z,w*.86,.16,d*.8,c);for(const a of[-1,1])for(const b of[-1,1])bulk(.13,h-.08,.13,x+a*(w/2-.14),(h-.08)/2,z+b*(d/2-.14),c)},cup=(x,y,z,k,c)=>{bulk(.17*k,.2*k,.17*k,x,y+.1*k,z,c);bulk(.05*k,.11*k,.04*k,x+.12*k,y+.1*k,z,c);bulk(.13*k,.02,.13*k,x,y+.2*k,z,0x2a1a20)};
const KEEPS={
 bench(R,solid,W){table(5,4.1,2.5,1,.92,W[0],W[1]);solid(5,4.1,1.25,.5,.95);cup(4.4,.97,4.3,1.15,0x6f9ac0);cup(4.75,.97,4.35,.7,0xe08aa0);bulk(.5,.08,.12,5.6,1.01,4.05,0x9aa4c0,0,.5);bulk(.28,.1,.14,5.95,1.02,3.9,W[2],0,.5);slab(5.3,.99,3.9,.5,.04,.36,0xe8dcb8,.3);table(3.2,5.1,.55,.5,.55,W[0],W[2]);solid(3.2,5.1,.28,.25,.55);for(const[x,z,r,l]of[[7.2,4,.1,1.9],[7.45,4.2,-.05,1.7],[7.3,4.1,.02,1.8]])bulk(.3,.22,l,x,.14+abs(r)*1.6,z,W[1+(l>1.75|0)],0,r+.2);solid(7.3,4.1,.35,.9,.4);for(let i=0;i<12;i++)bulk(.1,.03,.07,3.9+R()*2.6,.03,4.9+R()*.8,0xd8b480,0,R()*3)},
 tub(R,solid,W){for(let i=0;i<10;i++){const a=i/10*TAU;bulk(.5,.85,.13,5+cos(a)*.75,.42,4.1+sin(a)*.75,W[i%3],0,-a+PI/2)}for(const y of[.2,.66])for(let i=0;i<10;i++){const a=i/10*TAU;bulk(.53,.09,.16,5+cos(a)*.78,y,4.1+sin(a)*.78,0x5a5870,0,-a+PI/2)}bulk(1.25,.08,1.25,5,.62,4.1,0x4a7a34,0,.4);solid(5,4.1,.86,.86,.85);NATURE.set("sprout","red",4.8,4.1,1.3,1,0,{y:.6});NATURE.set("lily","pad",5.25,4.3,.55,1,1,{y:.67});bulk(.44,.42,.36,6.6,.23,5,0x6f9ac0,0,.5,.3);bulk(.07,.07,.5,6.9,.36,5.25,0x5a82a8,-.5,.9);bulk(.36,.06,.1,6.55,.52,4.95,0x5a82a8,0,.5,.3);NATURE.set("reeds","x",3.3,3.5,1.3,1,1);NATURE.set("reeds","x",7.1,3.2,1.2,3,2);halo(5,.8,4.1,0x9dff6a,1,.3)},
 masks(R,solid,W){slab(5,1.15,4,4.2,.12,.14,W[1]);for(const q of[-1,0,1])bulk(.14,1.7,.14,5+q*1.95,.85,3.95,W[0]);solid(5,3.95,2.1,.15);const face=(x,y,z,a,up,c)=>{const s=.34;bulk(s*1.15,s*1.3,.1,x,y,z,c,0,a);bulk(s*.9,s*1.5,.1,x,y,z,c,0,a);for(const q of[-1,1]){bulk(.09,.07,.04,x+q*.1*cos(a),y+.07,z+.06-q*.1*sin(a),0x1a1020,0,a,q*(up?-.1:.5));bulk(.09,.045,.04,x+q*.065*cos(a),y-.12,z+.06-q*.065*sin(a),0x1a1020,0,a,q*(up?.5:-.5))}};for(let i=0;i<5;i++)face(3.3+i*.85,1.12,4.12,0,i<2,[0xf0e0c0,0xe8d0b0,0xd8b8b0,0xc090a0,0xa06a90][i]);for(const[x,z,a]of[[3.9,5,.4],[5.1,5.3,-.3],[6.1,5,.2],[6.8,5.5,-.5]]){face(x,.3,z,a,false,[0x9a6a90,0x7a4a78][x*10%2|0])}},
 door(R,solid){const B=[0x2c2230,0x3c2e38];for(const q of[-1,1]){slab(5+q*1.05,1.5,4,.32,3,.34,B[0]);solid(5+q*1.05,4,.2,.2);bulk(.42,.18,.44,5+q*1.05,.1,4,B[1])}slab(5,3.02,4,2.7,.34,.38,B[0],0,-.05);bulk(.1,.1,.08,5.9,1.5,4.18,0xb88a48);for(let i=0;i<7;i++)bulk(.04,.2,.02,4.02,1+i*.17,4.18,0xff9a4a,0,0,(i%2?.5:-.4));for(let i=0;i<9;i++)bulk(.2+R()*.2,.05,.2+R()*.2,4+R()*2.2,.03,3.6+R()*1.7,i%2?0x2a2028:0x1c141c,0,R()*3);halo(5,1.5,4,0xff7a3a,1.3,.22);NATURE.set("rubble","grey",7.2,4.4,.9,1,1)},
 spade(R,solid,W){bulk(1.7,.05,1,4.6,.04,4.2,0x2e2028,0,.1);bulk(1.4,.06,.74,4.6,.05,4.2,0x1c1218,0,.1);for(const[x,z,k]of[[6.1,4,1.3],[6.3,4.7,.9]])NATURE.set("heap","mire*",x,z,k,x,1);bulk(.09,1.5,.09,5.85,.95,3.5,W[1],0,0,-.16);bulk(.34,.07,.09,5.97,1.7,3.5,W[0],0,0,-.16);bulk(.34,.42,.06,5.74,.2,3.5,0x9aa4c0,0,0,-.16);solid(5.85,3.5,.15,.15,Infinity);slab(3.3,.05,5,.4,.03,.3,0xf0e4c4,.4);NATURE.set("pebble","grey",3.35,4.95,.24,1,1);bulk(.14,.9,.14,2.9,.45,3.4,W[0],0,0,.06);bulk(.36,.07,.36,2.9,.95,3.4,0x2c2430);bulk(.24,.3,.24,2.9,1.14,3.4,0x6a5a50);bulk(.34,.07,.34,2.9,1.32,3.4,0x2c2430)},
 chair(R,solid,W){table(5,4.2,.82,.8,.52,W[0],W[1]);for(const q of[-1,1])bulk(.11,1.15,.11,5+q*.34,.95,3.86,W[0]);for(const y of[.95,1.2,1.42])bulk(.66,.13,.07,5,y,3.86,W[2]);solid(5,4.15,.42,.42);bulk(.56,.1,.2,5,1.55,3.86,0xe08aa0);bulk(.56,.36,.06,5,1.36,3.96,0xe08aa0);bulk(.56,.06,.07,5,1.24,3.965,0xfff0e0);bulk(.56,.34,.06,5,1.37,3.77,0xc87088);table(6.3,4.2,.5,.5,.5,W[0],W[2]);solid(6.3,4.2,.25,.25,.5);cup(6.3,.55,4.2,1.1,0x6f9ac0);NATURE.set("tuft","dry",3.5,3.9,1.1,1,1);NATURE.set("bloom","lilac",7.3,5,1.1,2,2)}};
// ---------- cliffs round high ground, and the signs near a dungeon ----------
// put down with the square their foot stands in
function dress(x0,z0){const inside=(x,z)=>x>=x0&&x<x0+10&&z>=z0&&z<z0+10,was=rise;
 for(const L of LAY.LEDGES){if(x0>L.x+24||x0+10<L.x-24||z0>L.z+24||z0+10<L.z-24)continue;const n=round(TAU*(L.r+1.5)/2.3);for(let i=0;i<n;i++){const a=i/n*TAU,d=abs(atan2(sin(a-L.a),cos(a-L.a)));if(d<.36)continue;const r=L.r+1.35+.35*sin(i*2.4),x=L.x+cos(a)*r,z=L.z+sin(a)*r;if(!inside(x,z))continue;const y=landY(L.x+cos(a)*(L.r+3.6),L.z+sin(a)*(L.r+3.6)),top=landY(L.x,L.z)-y,k=max(1.3,top/1.32+.1*sin(i*5.1));rise=y-.15;NATURE.set("rock",i%3?"grey":"moss",x-x0,z-z0,k,-a+i,i%4,{half:k*.6,wide:min(1,2.5/k)});if(i%2)NATURE.set("rubble","grey",x-x0+cos(a)*1.9,z-z0+sin(a)*1.9,1,a,i%4)}
  // small stones along both sides of the way up
  for(const q of[-1,1])for(let u=L.r+1;u<L.r+L.run-1.5;u+=1.5){const x=L.x+cos(L.a)*u-sin(L.a)*q*2.75,z=L.z+sin(L.a)*u+cos(L.a)*q*2.75;if(!inside(x,z))continue;const k=.45+.75*(1-(u-L.r)/L.run);rise=landY(x,z)-.12;NATURE.set("rock",u*2%3<1?"moss":"grey",x-x0,z-z0,k,u*3,u*2|0,{half:k*.6})}}
  // big wet rocks on both sides of the falls, and a dark mouth the water comes out of
 {const F=LAY.FALLS,[a,b]=F.at,[c,d]=F.to,l=hypot(c-a,d-b),ux=(c-a)/l,uz=(d-b)/l,put=(u,v,k,look,o)=>{const x=a+ux*u-uz*v,z=b+uz*u+ux*v;if(!inside(x,z))return;rise=landY(x,z)-.35;NATURE.set("rock",look,x-x0,z-z0,k,u*2.3+v,abs(u*3+v)|0,{half:k*.6,...o})};
  if(x0<-80&&x0+10>-102&&z0<92&&z0+10>68){for(const q of[-1,1])for(let i=0;i<5;i++)put(-.6+i*2,q*(F.w+.95+.25*sin(i*3+q)),1.75-i*.2+.15*sin(i*2+q),(i+q)%2?"dark":"moss");put(-2.6,-1.5,2.1,"dark");put(-2.6,1.5,2,"moss");put(-3.1,0,2.5,"dark",{y:1});put(-2,0,1.7,"moss",{y:2.35,wide:1.5,tall:.55});for(const[u,v,k]of[[l+.5,-1.9,.7],[l+.8,1.7,.55],[l-.2,-2.7,.9]])put(u,v,k,"dark")}}
 rise=was}
// ---------- the falls: one strip of water that runs over the rock, with foam at its foot ----------
let fallTex=null,fallGeo=null,foamGeo=null;
function falls(){if(!fallTex){const c=document.createElement("canvas");c.width=32;c.height=64;const g=c.getContext("2d");g.fillStyle="#4aa8e0";g.fillRect(0,0,32,64);const R=seeded(77);for(let i=0;i<46;i++){const x=R()*32|0,y=R()*64|0,h=8+R()*22|0;g.fillStyle=["#7cc8f2","#a8e0fa","#e6f8ff","#3a90cc"][i%4];for(const k of[0,-64])g.fillRect(x,y+k,1+(i%3),h)}fallTex=new THREE.CanvasTexture(c);fallTex.magFilter=THREE.NearestFilter;fallTex.wrapS=fallTex.wrapT=THREE.RepeatWrapping;
  const F=LAY.FALLS,[a,b]=F.at,[e,d]=F.to,l=hypot(e-a,d-b),ux=(e-a)/l,uz=(d-b)/l,P_=[],U=[],C=[],I=[],N=18,top=landY(a,b)+.55;let run=0,py=0,pu=-1.5;
  for(let j=0;j<=N;j++){const k=j/N,u=-1.5+(l+2.1)*k,x=a+ux*u,z=b+uz*u;let y=u<.3?top:0;if(u>=.3)for(const v of[-1.2,0,1.2])y=max(y,landY(x-uz*v,z+ux*v)+.45);if(j){y=min(y,py);run+=hypot(u-pu,y-py)}if(j===N)y=min(y,-.5);py=y;pu=u;const w=F.w*(.72+.28*k),end=max(0,1-abs(k-1)*7);for(let i=0;i<=4;i++){const v=(i/2-1)*w,bow=.16*(1-(i/2-1)**2);P_.push(x-uz*v,y+bow,z+ux*v);U.push(i/4*1.6,-run/3.4);const s=.86+.14*k+end*.5-(i===0||i===4?.12:0);C.push(s,s,s)}if(j)for(let i=0;i<4;i++){const q=j*5+i;I.push(q-5,q,q-4,q-4,q,q+1)}}
  fallGeo=new THREE.BufferGeometry();fallGeo.setAttribute("position",new THREE.Float32BufferAttribute(P_,3));fallGeo.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));fallGeo.setAttribute("color",new THREE.Float32BufferAttribute(C,3));fallGeo.setIndex(I);fallGeo.userData.keep=true;fallTex.userData={keep:true}}
 const m=new THREE.Mesh(fallGeo.clone(),new THREE.MeshBasicMaterial({map:fallTex.clone(),vertexColors:true,side:THREE.DoubleSide}));m.material.map.needsUpdate=true;world.add(m);fall_={m,t:0};return m}
let fall_=null,foamT=0;function fallTick(dt,p){if(!fall_||!fall_.m.parent)return;const[c,d]=LAY.FALLS.to,e=hypot(p.x-c,p.z-d);if(e>70)return;fall_.t+=dt;fall_.m.material.map.offset.y=(fall_.t*.9)%1;if(e<34&&(foamT-=dt)<0){foamT=.11;const a=(fall_.t*37)%1*TAU,x=c+.9+cos(a)*1.2,z=d+.3+sin(a)*1.7,m=chip(.16,.16,.16,x,-.35,z,a>3?0xffffff:0xbfeaff);fxs.push({m,vx:cos(a)*.7+.3,vz:sin(a)*.7,life:.55})}}
// ---------- what you see on the way to a dungeon, more of it the closer you get ----------
let signs=null;function omens(){if(signs)return signs;signs=[];LAY.PATHS.slice(0,4).concat(LAY.MAIN).forEach((T,t)=>{let run=0;for(let i=1;i<T.length;i++){const[a,b]=T[i-1],[c,d]=T[i],l=hypot(c-a,d-b);for(let u=0;u<l;u+=1){run+=1;if(run%5)continue;const x=a+(c-a)*u/l,z=b+(d-b)*u/l,[k,e]=zoneNear(x,z);if(!k||zoneAt(x,z)[0]||e<.05)continue;const s=run%10?1:-1,X=x-(d-b)/l*s*3.9,Z=z+(c-a)/l*s*3.9;if(LAY.pathAt(X,Z)<2.9||pondAt(X,Z)[0]<2||PLACES[LAY.key(round(X/10)*10,round(Z/10)*10)])continue;signs.push([k,X,Z,e,run])}}});return signs}
const OMEN={
 mire(R,x,z,n,e){if(n%3){deadTree(x,z,1.1,R);NATURE.set("heap","mire*",x,z,1.35,n,n);NATURE.set("glowcap","mint*",x+.7,z+.35,1,n,n);halo(x,.4,z,0x9dff6a,1,.35)}else{NATURE.set("heap","mire*",x,z,1.7,n,n);for(let i=0;i<4;i++)NATURE.set("glowcap","mint*",x+cos(i*1.6)*.8,z+sin(i*1.6)*.8,1,i,i)}},
 keep(R,x,z,n){if(n%3===1){bulk(.13,2.5,.13,x,1.25,z,0x2c2438);bulk(.9,.1,.1,x,2.42,z,0x2c2438);bulk(.72,1.15,.05,x,1.8,z+.05,0x6a3a8a);bulk(.72,.1,.06,x,2.3,z+.05,0xb48ae0);for(const q of[-1,1]){bulk(.13,.1,.04,x+q*.16,1.95,z+.09,0xffd070,0,0,q*.5);bulk(.2,.06,.04,x+q*.09,1.55,z+.09,0xffd070,0,0,q*-.5)}}else{deadTree(x,z,1,R);for(let i=0;i<2;i++)bulk(.24,.18,.3,x+(i?.45:-.4),2.5+i*.25,z,0x1a1424,0,i*2)}},
 deep(R,x,z,n){if(n%3){const k=1+n%4*.1;bulk(.34,1.9*k,.34,x,.95*k,z,0x1e1620,.05,.4,.08);bulk(.4,.5,.4,x,.25,z,0x120d14);bulk(.16,.8,.16,x+.34,1.5*k,z,0x1e1620,0,0,-.8);lit(.1,.3,.06,x-.1,.8,z+.19,0xff7a2a,0,0,.2);lit(.07,.22,.06,x+.08,1.3,z+.18,0xffb04a,0,0,-.2);halo(x,.8,z,0xff7a2a,.9,.3)}else{bulk(2.2,.03,1.5,x,.03,z,0x1c1418,0,n);bulk(1.5,.035,1.9,x,.035,z,0x241a1e,0,n);NATURE.set("bones","x",x,z,1.3,n,n);lit(.16,.05,.12,x+.5,.07,z+.3,0xff8a3a,0,1);lit(.12,.05,.1,x-.6,.07,z-.2,0xffb04a,0,2)}},
 peak(R,x,z,n){if(n%3===0){// a hare that did not get away in time
   const c=0x9fb4cc;bulk(.36,.34,.5,x,.42,z,c);bulk(.3,.28,.3,x,.66,z+.3,c);for(const q of[-1,1])bulk(.08,.34,.1,x+q*.09,.96,z+.24,c,-.2);NATURE.set("spire","x",x-.1,z-.1,.9,n,n);NATURE.set("heap","snow*",x,z+.1,1.2,n,n);halo(x,.6,z,0xbfe8ff,.8,.4)}else if(n%3===1){NATURE.set("pine","snow",x,z,.8,n,n);NATURE.set("heap","snow*",x+.5,z+.5,1.4,n,n)}else{NATURE.set("spire",n%2?"tall":"x",x,z,1,n,n);NATURE.set("heap","snow*",x+.4,z+.2,1.6,n,n)}}};
function warn(x0,z0,R,solid){for(const[k,x,z,e,n]of omens())if(x>=x0&&x<x0+10&&z>=z0&&z<z0+10){const was=rise;rise=landY(x,z);OMEN[k](R,x-x0,z-z0,n,e);rise=was;solid(x-x0,z-z0,.3,.3,Infinity)}}
const NAMES={den:"Small cave",greatcap:"The Great Cap",greatsword:"The Fallen Blade",greatlamp:"The Great Lantern",greatbones:"The Old Giant",trace:"Something left behind"},SPOT_CHEST={den:[5,3.1],greatcap:[6.9,7.1],greatsword:[7,6.7],greatlamp:[5,7.4],greatbones:[8.2,7.4]},BADGE={den:"cave",greatcap:"shroom",greatsword:"blade",greatlamp:"flame",greatbones:"bone",trace:"scroll"};
// where you are, for what you hear there
const here=()=>lobby&&lobby.wild?reg:null;
// how loud the falls are from here
const roar=(x,z)=>max(0,1-hypot(x-LAY.FALLS.to[0],z-LAY.FALLS.to[1])/24);
return{roar,falls,here,REG,HOW,regionAt,nameOf:nameOf_,hueOf:hueOf_,atOf,progress,share,done,opened,picked,caught,air,use,tick,cam,quick,BLESS,LOOK,NAMES,SPOT_CHEST,BADGE,TRACE,dress,warn,stars:STARS,awake,starName,go,spotOf,mine,placesIn,
 // which trace is about to be drawn
 mark:k=>{tell_=LAY.xz(k).join()},get picking(){return pick},end:()=>{pick=false},reset:()=>{reg=null},_:{omens,read,lookOut,pray,star,camp,left}}})();
