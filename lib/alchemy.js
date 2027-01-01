// Alchemy: berries that grow in the wilds, the cauldrons in both towns, and what the potions do
"use strict";
window.ALCH=(()=>{const{sin,cos,min,max,floor,ceil,round,random,PI,hypot}=Math,TAU=PI*2;
// ---------- the berries ----------
// hue: the berry. leaf: dark, middle and light. where: said in the item's text
const BERRY={
 redberry:{hue:0xff4f6d,xp:6,look:"red",n:[2,3],back:120},
 sunberry:{name:"Sunberry",hue:0xffc93d,xp:8,look:"sun",n:[2,3],back:130,where:"in high meadows"},
 mossberry:{name:"Mossberry",hue:0xb4f04a,xp:8,look:"moss",n:[2,3],back:130,where:"by ponds and in the swamp"},
 duskberry:{name:"Duskberry",hue:0xa86bff,xp:9,look:"dusk",n:[2,3],back:150,where:"in deep woods"},
 stoneberry:{name:"Stoneberry",hue:0x7fa8e8,xp:10,look:"stone",n:[2,3],back:170,where:"on rocky ground"},
 cloudberry:{name:"Cloudberry",hue:0xffb58a,xp:10,look:"cloud",n:[1,2],back:170,where:"on hilltops and in the snow"}};
const NEW=Object.keys(BERRY).filter(k=>BERRY[k].name),cap=t=>t[0].toUpperCase()+t.slice(1);
// ---------- the potions ----------
// id, Alchemy level, xp, what goes in, how many come out
const BREWS=[["potion",1,18,{redberry:3,gel:2},2],["brawn",2,26,{sunberry:3,gel:2},1],["aim",3,30,{mossberry:3,gel:2},1],["focus",4,34,{duskberry:3,gel:2},1],["swift",5,38,{frostmint:3,gel:2},1],["gather",6,46,{cloudberry:3,gel:2},1],["might",7,60,{emberroot:3,gel:2},1],["stoneskin",9,74,{stoneberry:4,gel:2},1],["greater",10,100,{moonpetal:3,redberry:2},1],["vigor",12,120,{stoneberry:2,sunberry:3,redberry:3},1]];
// skills: which ones it lifts. secs: how long at Alchemy level 1. free: also works outside a run
const NEWP={
 brawn:{name:"Strength potion",hue:0xff7a3d,skills:["melee"],secs:180,free:true,desc:"Raises your Strength for 3 minutes, more so at a high level."},
 aim:{name:"Range potion",hue:0x8fe04a,skills:["range"],secs:180,free:true,desc:"Raises your Range for 3 minutes, more so at a high level."},
 focus:{name:"Magic potion",hue:0x8f7bff,skills:["magic"],secs:180,free:true,desc:"Raises your Magic for 3 minutes, more so at a high level."},
 gather:{name:"Gathering potion",hue:0xffb07a,skills:["wood","mine","fish"],secs:300,free:true,desc:"Raises Woodcutting, Mining and Fishing for 5 minutes. You can work what is just above your level."},
 stoneskin:{name:"Stoneskin potion",hue:0x8fa6c8,secs:120,free:true,desc:"Hits hurt a quarter less for 2 minutes."},
 vigor:{name:"Vigor potion",hue:0xff5d9e,secs:180,free:true,desc:"40 more health for 3 minutes."}};
const BLESS=()=>window.REALM?REALM.BLESS:{},all_=k=>NEWP[k]||BLESS()[k];const TIMED=["swift","might",...Object.keys(NEWP)],HUES=Object.fromEntries([...NEW.map(k=>[k,BERRY[k].hue]),...Object.keys(NEWP).map(k=>[k,NEWP[k].hue])]);
const ITEMS=[...Object.keys(NEWP).map(k=>[k,NEWP[k].name]),...NEW.map(k=>[k,BERRY[k].name])],PRICE={sunberry:[4],mossberry:[4],duskberry:[5],stoneberry:[6],cloudberry:[7],brawn:[18],aim:[18],focus:[20],gather:[28],stoneskin:[46],vigor:[64]};
const DRINKS_=Object.fromEntries(Object.keys(NEWP).map(k=>[k,NEWP[k]]));
const FINDS_=Object.fromEntries(NEW.map(k=>[k,{name:BERRY[k].name+" bush",verb:"Pick",item:k,n:BERRY[k].n,back:BERRY[k].back,chip:BERRY[k].hue,berry:true}]));
const level=()=>levelOf(xp.alch||0),longer=()=>1+.02*(level()-1);
const uses=k=>BREWS.filter(b=>b[3][k]).map(b=>nameOf(b[0]).toLowerCase()),about=k=>BERRY[k]&&BERRY[k].name?"Grows "+BERRY[k].where+". For a "+uses(k).join(" or a ")+", at a cauldron.":"";
// what opens up between two levels
const news=(a,b)=>{const l=BREWS.filter(q=>q[1]>a&&q[1]<=b).map(q=>nameOf(q[0]));return l.length?"Level up! New: "+l.join(", "):""};
// someone who brewed before this was a skill of its own can still brew what they could then
function begin(){if(xp.alch===undefined)xp.alch=min(craftXp||0,need(10));xp.alch=max(0,+xp.alch||0)}
const picked=k=>gainXp("alch",BERRY[k]?BERRY[k].xp:CROPS[k].xp);
// ---------- which bush grows where ----------
function grows(x,z,zone,q){const w=pondAt(x,z)[0],lie=lieOf(x,z),mood=moodOf(x,z),h=landTier(x,z);const by=(...l)=>{let s=0;for(const[k,n]of l){s+=n;if(q<s)return k}return l[0][0]};
 if(zone==="peak")return by(["cloudberry",.45],["frostmint",.5],["stoneberry",.05]);if(zone==="mire")return by(["mossberry",.75],["redberry",.15],["duskberry",.1]);if(zone==="deep")return by(["stoneberry",.65],["redberry",.2],["sunberry",.15]);if(zone==="keep")return by(["duskberry",.6],["frostmint",.2],["redberry",.2]);
 if(w<9)return by(["mossberry",.68],["redberry",.2],["frostmint",.12]);if(h>1.7)return by(["cloudberry",.42],["frostmint",.22],["redberry",.18],["sunberry",.18]);if(mood>.8)return by(["sunberry",.62],["redberry",.26],["frostmint",.12]);if(lie<-.45)return by(["stoneberry",.55],["redberry",.25],["frostmint",.2]);if(lie>.35)return by(["duskberry",.55],["redberry",.32],["frostmint",.13]);
 return by(["redberry",.42],["sunberry",.2],["frostmint",.2],["duskberry",.1],["cloudberry",.08])}
// the berries on a bush sit where the bush was turned to
let turned=[0,0];const SHAPES={},FRUITS={};
for(const k in BERRY){const L=BERRY[k].look;SHAPES[k]=(x,z,s,R)=>{turned=[R()*TAU,R()*4|0];NATURE.set("bush",L,x,z,s,...turned)};FRUITS[k]=(x,z,s)=>NATURE.set("berries",L,x,z,s,...turned)}
// ---------- how they look in the hand ----------
const col=c=>mat("al"+c,()=>LOOK.rim(new THREE.MeshStandardMaterial({color:c,roughness:.38,metalness:0}))),flat=c=>mat("alf"+c,()=>new THREE.MeshBasicMaterial({color:c}));
let ball_=null;function ball(g,r,x,y,z,c,shine=true){ball_=ball_||new THREE.SphereGeometry(1,14,10);const m=new THREE.Mesh(ball_,col(c)),o=new THREE.Mesh(ball_,ink);m.scale.setScalar(r);m.position.set(x,y,z);o.scale.setScalar(1+.018/r);m.add(o);if(shine){const s=new THREE.Mesh(ball_,flat(0xffffff));s.scale.set(.2,.26,.12);s.position.set(-.38,.42,.8);m.add(s)}g.add(m);return m}
let leaf_=null;function leaf(g,x,y,z,rz,s,c,ry=0){if(!leaf_){const q=new THREE.Shape();q.moveTo(0,0);q.quadraticCurveTo(.5,.42,1,0);q.quadraticCurveTo(.5,-.42,0,0);leaf_=new THREE.ExtrudeGeometry(q,{depth:.1,bevelEnabled:false})}const m=new THREE.Mesh(leaf_,col(c)),o=new THREE.Mesh(leaf_,ink);m.scale.setScalar(s);m.position.set(x,y,z);m.rotation.set(0,ry,rz);o.scale.set(1.1,1.22,1.8);o.position.set(-.05,0,-.04);m.add(o);g.add(m)}
const stem=(g,x,y,h,c,rz=0)=>{const m=part(g,.035,h,.035,x,y,0,c,true);m.rotation.z=rz;return m};
const BUNCH={
 redberry(g,c){stem(g,-.05,.12,.22,0x5b7a3a,.42);stem(g,.05,.12,.22,0x5b7a3a,-.42);stem(g,0,.1,.2,0x5b7a3a);ball(g,.105,-.12,-.05,0,c);ball(g,.105,.12,-.04,0,c);ball(g,.105,0,-.08,.08,c);leaf(g,.01,.2,-.01,.3,.24,0x4a9a54);leaf(g,0,.2,-.02,PI-.3,.2,0x3a8248)},
 sunberry(g,c){stem(g,0,.17,.13,0x7a8a34);for(const[x,y,z,r]of[[-.1,.06,0,.085],[.1,.06,.01,.085],[0,.05,.09,.085],[-.055,-.06,.05,.08],[.06,-.06,.04,.08],[0,-.16,.03,.072]])ball(g,r,x,y,z,c,z>.02);leaf(g,.01,.17,-.01,.35,.2,0x9ab040);leaf(g,0,.17,-.01,PI-.35,.17,0x86a03a)},
 mossberry(g,c){leaf(g,-.02,.06,-.05,.6,.27,0x3f8a58);leaf(g,0,.05,-.06,PI-.6,.27,0x347a50);leaf(g,0,.06,-.07,PI/2,.24,0x4a9a62);for(const[x,y,z,r]of[[-.1,-.06,.03,.1],[.1,-.05,.02,.1],[0,-.12,.09,.1]])ball(g,r,x,y,z,c)},
 duskberry(g,c){stem(g,-.05,.13,.2,0x4a3a5e,.35);stem(g,.06,.13,.2,0x4a3a5e,-.4);ball(g,.12,-.1,-.05,.03,c);ball(g,.12,.12,-.03,0,c);ball(g,.09,.02,-.15,.06,0x8a4ae0);leaf(g,0,.2,-.01,.15,.24,0x5f4a86);leaf(g,0,.2,-.02,PI-.2,.2,0x4d3c72)},
 stoneberry(g,c){stem(g,0,.0,.36,0x5a5f6e,.12);for(const[x,y,z,r]of[[-.1,.08,.02,.082],[.09,.02,.03,.082],[-.09,-.08,.03,.082],[.08,-.13,.01,.075]]){ball(g,r,x,y,z,c);part(g,.045,.02,.045,x,y-r+.004,z+.02,0x2f3a58,false)}leaf(g,.02,.16,0,.7,.16,0x7f938c);leaf(g,0,.18,0,PI-.5,.15,0x6c827c)},
 cloudberry(g,c){for(let i=0;i<5;i++){const a=i*TAU/5+.3;leaf(g,0,.03,-.05,a,.22,i%2?0xa8cfae:0x8fbf9c)}for(const[x,y,z]of[[0,.02,.12],[-.085,.05,.06],[.085,.05,.06],[-.055,-.06,.07],[.055,-.06,.07],[0,.11,.05]])ball(g,.075,x,y,z,z>.1?0xffc9a2:c,z>.1)}};
// bottles turned on a wheel. Each potion has a shape of its own, so you can tell them apart by more than colour
const JAR={potion:[[[0,-.2],[.11,-.2],[.17,-.14],[.18,-.06],[.15,.03],[.07,.09],[.06,.15]],.06,.15],greater:[[[0,-.22],[.13,-.22],[.2,-.15],[.21,-.05],[.17,.06],[.08,.12],[.065,.18]],.065,.18],swift:[[[0,-.23],[.1,-.23],[.13,-.19],[.075,.05],[.05,.1],[.05,.18]],.05,.18],might:[[[0,-.2],[.15,-.2],[.17,-.17],[.17,.03],[.15,.06],[.07,.08],[.07,.15]],.07,.15], // [radius, height] up the side, then: neck radius, neck top
 brawn:[[[.0,-.2],[.14,-.2],[.17,-.17],[.17,-.02],[.13,.05],[.055,.09],[.055,.15]],.055,.15],aim:[[[0,-.22],[.075,-.22],[.1,-.18],[.1,.05],[.05,.12],[.05,.17]],.05,.17],focus:[[[0,-.2],[.08,-.2],[.15,-.14],[.17,-.05],[.15,.04],[.08,.1],[.045,.12],[.045,.18]],.045,.18],
 gather:[[[0,-.2],[.15,-.2],[.165,-.16],[.15,.0],[.1,.07],[.085,.09],[.085,.13]],.085,.13],stoneskin:[[[0,-.2],[.16,-.2],[.16,.02],[.12,.06],[.06,.07],[.06,.14]],.06,.14],vigor:[[[0,-.22],[.05,-.2],[.13,-.08],[.17,.02],[.14,.09],[.06,.11],[.05,.17]],.05,.17]};
const jars={};function bottle(g,k){const[p,nr,nt]=JAR[k],c=hueOf(k),seg=k==="stoneskin"?6:k==="might"?8:18;const G=jars[k]=jars[k]||[p,p.map(([r,y],i)=>[r?r+.016:0,y+(i<2?-.014:0)])].map(l=>new THREE.LatheGeometry(l.map(([r,y])=>new THREE.Vector2(r,y)),seg));
 const m=new THREE.Mesh(G[0],mat("aljar"+c,()=>LOOK.rim(new THREE.MeshStandardMaterial({color:c,roughness:.16,metalness:.1,envMap:env(),envMapIntensity:.7,flatShading:seg<18}))));m.add(new THREE.Mesh(G[1],ink));g.add(m);const t=new THREE.Color(c).lerp(new THREE.Color(0xffffff),.45).getHex(),w=p[2][0]+.004,ring=(y,r,h,q)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg),col(q));o.position.y=y;g.add(o);return o};
 ring(nt,nr+.02,.03,0xcfd6e6);const cork=ring(nt+.045,nr*.86,.07,0x8a5a33);cork.add(new THREE.Mesh(new THREE.CylinderGeometry(nr*.86+.014,nr*.86+.014,.09,seg),ink));
 const s=new THREE.Mesh(ball_||(ball_=new THREE.SphereGeometry(1,14,10)),flat(0xffffff));s.scale.set(.018,.05,.012);s.position.set(-w*.5,-.04,w*.86);s.rotation.z=.2;g.add(s);
 // what it is for, on the front
 if(k==="greater"){const m=new THREE.Mesh(new THREE.TorusGeometry(.207,.016,8,28),col(0xffc857));m.rotation.x=PI/2;m.position.y=-.07;g.add(m)}
 const z=k==="focus"||k==="vigor"?.172:k==="gather"?.158:k==="potion"?.18:k==="greater"?.215:k==="swift"?.112:w,mk=(a,b,x,y,rz=0)=>{const q=part(g,a,b,.02,x,y,z,t,false);q.rotation.z=rz;return q};
 if(k==="brawn"||k==="might"){mk(.12,.026,.005,-.08);for(const s of[-1,1]){mk(.032,.1,.005+s*.045,-.08);mk(.022,.06,.005+s*.072,-.08)}}else if(k==="potion"||k==="greater"){const y=k==="greater"?-.02:-.07;mk(.032,.11,.01,y);mk(.11,.032,.01,y)}else if(k==="swift"){for(const y of[-.14,-.09]){mk(.05,.02,-.012,y,.7);mk(.05,.02,.02,y,-.7)}}else if(k==="aim"){mk(.022,.12,.005,-.08);mk(.05,.022,-.012,-.025,.8);mk(.05,.022,.022,-.025,-.8)}else if(k==="focus"){mk(.07,.07,.015,-.05,PI/4);mk(.022,.13,.015,-.05);mk(.13,.022,.015,-.05)}else if(k==="gather"){leaf(g,-.03,-.13,z,1,.13,0x6fae5a)}else if(k==="stoneskin"){mk(.1,.07,0,-.06);mk(.06,.05,0,-.11)}else if(k==="vigor"){mk(.032,.11,.01,-.0);mk(.11,.032,.01,-.0)}}
function model(g,k){if(BUNCH[k]){BUNCH[k](g,BERRY[k].hue);return true}if(JAR[k]){bottle(g,k);return true}return false}
// ---------- what is working in you ----------
let on={};const active=k=>k==="swift"||k==="might"?playing&&P&&P[k]>0:on[k]>0,left=k=>k==="swift"||k==="might"?P&&P[k]||0:on[k]||0;
// how many levels a potion puts on top of a skill
const lift=st=>{let n=0;for(const k in on){const s=all_(k).skills;if(s&&s.includes(st))n+=NEWP[k]?3+floor(levelOf(xp[st])/8):3}return n};
const guard=()=>{let n=on.stoneskin?.75:1;for(const k in on)n*=BLESS()[k]?BLESS()[k].guard||1:1;return n},more=()=>{let n=on.vigor?2:0;for(const k in on)n+=BLESS()[k]?BLESS()[k].hearts||0:0;return n},clear=()=>{on={};draw(true)};
function drunk(k){const was=hearts();on[k]=NEWP[k].secs*longer();const d=hearts()-was;if(playing&&d){P.max+=d;P.hp+=d}const s=NEWP[k].skills;say(NEWP[k].name+": "+(s?s.map(q=>SKILL[q]).join(", ")+" +"+lift(s[0]):k==="stoneskin"?"hits hurt less":"+40 health"));draw(true)}
// from a shrine or a camp fire
function bless(k,text){const B=BLESS()[k];on[k]=B.secs;say(B.name+": "+(text||B.desc).replace(/^[A-Z]/,c=>text?c:c.toLowerCase()));draw(true);drawBar()}
const stop=k=>{if(on[k]){delete on[k];draw(true)}};
function done(k){const was=hearts();delete on[k];const d=was-hearts();if(playing&&d){P.max-=d;P.hp=min(P.hp,P.max);hud()}say(all_(k).name+" has worn off");SFX.play("fade",{vol:.6});drawBar()}
// a small picture for a blessing: a star, or a flame for what a camp fire gives
const signs={};function sign_(h,k){if(signs[k])return signs[k];const c=document.createElement("canvas");c.width=c.height=44;const g=c.getContext("2d"),A=k==="fed"||k==="rest"?["....c....","...cc....","...ccc.c.",".c.cwc.c.",".cccwccc.",".ccwwwcc.",".ccwwwcc.","..ccccc.."]:["....c....","....c....","...ccc...","ccccwcccc",".ccwwwcc.","..ccwcc..","..cc.cc..",".cc...cc."],q="#"+h.toString(16).padStart(6,"0");g.fillStyle="#1a1030";A.forEach((r,y)=>[...r].forEach((v,x)=>{if(v!==".")g.fillRect(x*4+2,y*4+4,8,8)}));A.forEach((r,y)=>[...r].forEach((v,x)=>{if(v!=="."){g.fillStyle=v==="w"?"#fff":q;g.fillRect(x*4+4,y*4+6,4,4)}}));return signs[k]=c.toDataURL()}
let shown="";const clock_=s=>s>=60?floor(s/60)+":"+String(ceil(s)%60).padStart(2,"0"):String(ceil(s));
function draw(force){const e=$("boosts"),l=[...TIMED,...Object.keys(BLESS())].filter(active),key=l.map(k=>k+ceil(left(k))).join();if(!force&&key===shown)return;shown=key;const same=[...e.children].map(c=>c.dataset.k).join()===l.join();if(!same){e.innerHTML="";const ic=itemIcons();for(const k of l){const d=document.createElement("div"),i=new Image(),b=document.createElement("b");d.dataset.k=k;d.style.setProperty("--c","#"+(hueOf(k)??BLESS()[k].hue).toString(16).padStart(6,"0"));i.src=BLESS()[k]?sign_(BLESS()[k].hue,k):ic[k];i.alt=BLESS()[k]?BLESS()[k].name:nameOf(k);d.append(i,b);e.append(d)}}
 l.forEach((k,i)=>{const d=e.children[i],s=ceil(left(k))>=60?ceil(left(k)):left(k);d.lastChild.textContent=clock_(s);d.classList.toggle("low",s<10)});e.classList.toggle("up",!$("offer").hidden)}
function tick(dt){if(!(win||dying))for(const k in on)if((on[k]-=dt)<=0)done(k);if(titled){if(shown)draw(true)}else draw();pots(dt)}
// ---------- the cauldrons in the towns ----------
let pot=null;const iron=()=>mat("alpot",()=>LOOK.rim(new THREE.MeshStandardMaterial({color:0x3b3a52,roughness:.45,metalness:.5,envMap:env(),envMapIntensity:.55})));
const BREWCOL=[0x7dff9a,0x8f7bff,0xff7ad0,0xffc93d];
function build(g,k,solid){const[x,z]=TOWNS[k].pot,o=new THREE.Group();o.position.set(x,0,z);g.add(o);const S=k==="bone"?[0x5a6a6c,0x6b7c7e,0x4a585a]:[0x5d5784,0x6f689a,0x4d4870],W=[0x6b4632,0x7a5238,0x573826];
 // a ring of stones with logs and embers in it
 for(let i=0;i<9;i++){const a=i*TAU/9;bulk(.36,.22+.05*(i%3),.28,x+cos(a)*.82,.11,z+sin(a)*.82,S[i%3],0,-a+PI/2,0)}for(let i=0;i<4;i++){const a=i*PI/4+.3;bulk(1.05,.13,.15,x,.1+.05*(i%2),z,W[i%3],0,a,0)}for(let i=0;i<5;i++)lit(.13,.07,.13,x+cos(i*2.3)*.3,.17,z+sin(i*2.3)*.3,i%2?0xff7a2a:0xffb04a,0,i,0);
 // three legs that meet over it, and the hook
 for(let i=0;i<3;i++){const a=i*TAU/3+PI/2+.52,X=cos(a)*.98,Z=sin(a)*.98,l=hypot(.98,2.35),m=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,l,7),col(W[1]));m.position.set(X/2,1.17,Z/2);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-X,2.35,-Z).normalize());m.castShadow=true;o.add(m)}
 const tie=new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,.14,8),col(0xc2a472));tie.position.y=2.28;o.add(tie);const chain=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1,6),col(0x8d99b3));chain.position.y=1.76;o.add(chain);
 const pt=[[0,.36],[.3,.38],[.5,.5],[.6,.7],[.58,.9],[.5,1.02],[.56,1.08],[.56,1.13],[.47,1.13],[.46,.98]].map(([r,y])=>new THREE.Vector2(r,y)),body=new THREE.Mesh(new THREE.LatheGeometry(pt,22),iron());body.castShadow=true;o.add(body);const edge_=new THREE.Mesh(new THREE.LatheGeometry(pt.slice(0,8).map(p=>new THREE.Vector2(p.x?p.x+.03:0,p.y-(p.x<.4?.03:0))),22),ink);o.add(edge_);
 for(const s of[-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(.09,.025,6,12),iron());r.position.set(s*.62,.98,0);r.rotation.y=PI/2;o.add(r)}const bow=new THREE.Mesh(new THREE.TorusGeometry(.6,.022,6,18,PI),iron());bow.position.y=1.0;bow.scale.y=.45;o.add(bow);
 const brew=new THREE.Mesh(new THREE.CircleGeometry(.47,22),mat("albrew",()=>new THREE.MeshBasicMaterial({color:BREWCOL[0]})));brew.rotation.x=-PI/2;brew.position.y=1.05;o.add(brew);
 const bub=[];for(let i=0;i<6;i++){const b=new THREE.Mesh(ball_||(ball_=new THREE.SphereGeometry(1,14,10)),mat("albub",()=>new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75})));b.visible=false;o.add(b);bub.push({m:b,t:-i*.35})}
 const fire=[];for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.13,.42,5),flat(i%2?0xffc257:0xff7f36));f.position.set(cos(i*1.9)*.24,.3,sin(i*1.9)*.24);o.add(f);fire.push(f)}
 // a little bench with what goes in
 const X=x+(k==="bone"?-1.55:1.5),Z=z-.15;bulk(1,.09,.52,X,.6,Z,W[1]);for(const a of[-.4,.4])for(const b of[-.18,.18])bulk(.09,.58,.09,X+a,.29,Z+b,W[2]);solid(X,Z,.5,.27,.66);
 const t=(m,a,b,s=.62)=>{m.scale.setScalar(s);m.position.set(X-x+a,.65+.2*s,Z-z+b);o.add(m)};["duskberry","brawn","sunberry","focus"].forEach((q,i)=>{const m=new THREE.Group();model(m,q);m.rotation.y=(i-1.5)*-.2;t(m,-.36+i*.24,i%2?-.08:.06)});
 LEAN.solid(o,[brew,...bub.map(b=>b.m),...fire],ink);solid(x,z,.72,.72,1.15);pot={k,x,z,o,brew,bub,fire,warm:0,hue:0}}
const spot=()=>{if(!lobby||titled)return null;const T=TOWNS[lobby.place];if(!T||!T.pot||P.sit)return null;const p=P.m.position;return hypot(p.x-T.pot[0],p.z-T.pot[1])<1.75?T.pot:null};
let flash=0;const A=new THREE.Color(),B=new THREE.Color();
function pots(dt){flash=max(0,flash-dt*.8);if(!pot||!lobby||playing||!pot.o.parent)return;if(!pot.o.visible)return;const p=P.m.position,near=lobby.place===pot.k&&hypot(p.x-pot.x,p.z-pot.z)<4;pot.warm+=((near?1:.45)-pot.warm)*min(1,dt*2);pot.hue=(pot.hue+dt*.12)%4;const i=floor(pot.hue),f=pot.hue-i;A.setHex(BREWCOL[i]);B.setHex(BREWCOL[(i+1)%4]);pot.brew.material.color.copy(A.lerp(B,f)).lerp(B.setHex(0xffffff),flash*.7);pot.brew.position.y=1.05+sin(clock*2)*.008;
 for(const b of pot.bub){b.t+=dt*(.8+pot.warm+flash*3);if(b.t<0)continue;if(b.t>1.1){b.t=-random()*.5;const a=random()*TAU,r=random()*.34;b.x=cos(a)*r;b.z=sin(a)*r;b.r=.035+random()*.06;b.m.visible=false;continue}b.m.visible=b.r>0;if(!b.r)continue;const k=min(1,b.t*1.6),u=max(0,b.t-.5);b.m.position.set(b.x,1.05+u*.5,b.z);b.m.scale.setScalar(b.r*k*(1-u*.8))}
 pot.fire.forEach((m,j)=>{const s=.75+.35*pot.warm+.18*sin(clock*11+j*2);m.scale.set(1,s,1);m.position.y=.14+.2*s;m.rotation.y=clock*2+j})}
// ---------- at the cauldron ----------
let note="";const barTop=(el,mk)=>{const l=level(),v=xp.alch||0,hi=need(l+1);el.id="have";mk("b","","Alchemy level "+l,el);const s=mk("span","","",el);mk("i","","",s).style.width=toNext(v)+"%";mk("small","",l>=CAP?"Max level":hi-v+" XP to level "+(l+1),el);const p=mk("p",note?"made":"",note||(l>1?"What you brew lasts "+round((longer()-1)*100)+"% longer in you.":"Berries grow in the wilds. Anyone can pick them."),el);p.setAttribute("aria-live","polite");note=""};
function show(el){const l=level(),A=AUTO.at("brew");store(el,"brew",{top:A?AUTO.top(A,barTop):barTop,items:BREWS.map(([k,req,gain,cost,n])=>({id:k,name:nameOf(k),tag:gain+" XP",n:stock(k)||"",low:l<req?req:0,lowText:"Needs Alchemy level "+req,desc:DRINKS[k].desc+(n>1?" Makes "+n+".":""),cost,acts:A?AUTO.acts(A,{id:k,cost,e:[0,gain],per:n}):[1,5].map(m=>{const c={};for(const i in cost)c[i]=cost[i]*m;return{t:"Brew "+m*n,sub:"+"+gain*m+" XP",off:!can(c),go:()=>TOIL.work({kind:"brew",id:k,name:nameOf(k),n:m,each:n,secs:3.4,cost,xp:gain,skill:"alch",make:()=>{addPotion(n,k);keep("brewed",n);flash=1;SFX.play("brew",{delay:.05})},note:t=>note=t})}})}))})}
return{bless,stop,BERRY,BREWS,HUES,ITEMS,PRICE,DRINKS:DRINKS_,FINDS:FINDS_,SHAPES,FRUITS,TIMED,NEWP,about,begin,picked,news,grows,model,level,lift,guard,more,active,left,drunk,clear,tick,build,at:spot,open:()=>openStation(null,"brew",TOWNS[lobby.place].pot),show}})();
