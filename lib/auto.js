// The machines that work by themselves: the auto smelter, the auto cauldron and the auto crafter. You fill one up with something to make, it takes its time over each,
// also while you are away, and puts what is ready on the floor in front of it. The XP is in the thing itself: you get it when you pick it up
"use strict";
window.AUTO=(()=>{const{sin,cos,PI,max,min,abs,floor,ceil,round,random}=Math,TAU=PI*2;
// view: which counter opens, hold: how many it takes at a time, slow: seconds against making it by hand
const K={autosmelt:{view:"smelt",hold:40,verb:"Smelting"},autobrew:{view:"brew",hold:20,verb:"Brewing"},autocraft:{view:"craft",hold:20,verb:"Making"}},is=k=>Object.hasOwn(K,k);
// how much of what they made may lie about in one place. After that it stays inside until you pick something up
const MOST=24,low=s=>s[0].toLowerCase()+s.slice(1);
// ---------- how they look ----------
const W=[0x8a5a33,0x7a4b2c,0x9c6b3f],ST=[0x767099,0x68628c,0x8a84b0],GOLD=0xffc857,BRASS=0xc9963f,IRON=0x3a3f52,STEEL=0x7d88a4,DARK=0x1c1626,CREAM=0xf1e6d0;
const T=PROPS.tint,part=f=>{const k=PROPS.kit();f(k);return PROPS.fused(k)},put=(g,m,x,y,z)=>{m.position.set(x,y,z);g.add(m);return m};
// a cog that turns about z, with its teeth a little rounded
const cog=(r,n,c,w=.09)=>part(k=>{k.t([[r*.86,-w/2],[r*.9,-w/2+.015],[r*.9,w/2-.015],[r*.86,w/2]],0,0,0,c,{n:n*2,rx:PI/2});for(let i=0;i<n;i++){const a=i/n*TAU;k.b(r*2.3/n,r*.26,w*.86,-sin(a)*r,cos(a)*r,0,c,{rz:a,e:.014})}k.t([[r*.56,0],[r*.56,.012]],0,0,w/2-.004,T(c,.72),{n:14,rx:PI/2});k.t([[r*.3,0],[r*.26,.05],[0,.06]],0,0,w/2,GOLD,{n:10,rx:PI/2})});
const busy=it=>!!(it&&it.j&&it.j.n>0),trim=(it,d)=>PROPS.hue(it,d);
// where it puts things down: a slide with rails and a lip, running out to the front
const slide=(k,x,y,z,w,l,down)=>{k.b(w,.045,l,x,y,z,STEEL,{rx:down,e:.012});for(const s of[-1,1])k.b(.05,.13,l+.02,x+s*w/2,y+.035,z,IRON,{rx:down,e:.014})};
const glowing=new Map(),glow=(c)=>glowing.get(c)||(glowing.set(c,new THREE.MeshBasicMaterial({color:c})),glowing.get(c)),lamp=(g,x,y,z,r,c)=>{const m=new THREE.Mesh(lamp.g||(lamp.g=(q=>{q.userData.keep=true;return q})(new THREE.SphereGeometry(1,12,8))),glow(DARK));m.position.set(x,y,z);m.scale.setScalar(r);m.userData.glow=1;m.castShadow=false;m.userData.on=c;g.add(m);return m},light=(m,on)=>{const w=glow(on?m.userData.on:0x4a4356);if(m.material!==w)m.material=w};
const off=(r,x,z)=>[x*cos(r)+z*sin(r),z*cos(r)-x*sin(r)],near=(X,Z,r)=>{const p=HOUSE.at()||{x:0,z:0};return Math.hypot(p.x-X,p.z-Z)<r};
// what burns behind the mouth of the smelter
const hearth=(g,x,y,z)=>{const m=new THREE.Mesh(hearth.g||(hearth.g=(q=>{q.userData.keep=true;return q})(new THREE.PlaneGeometry(.42,.38))),glow(0xff7a2a));m.position.set(x,y+.2,z);m.userData.glow=1;const f=FLECK.flames([[x-.1,y,z+.02,.62,0xff8a2f],[x+.1,y,z+.02,.55,0xffa53a]]);g.add(m,f);return on=>{m.visible=f.visible=on}};
const PIECE={
 autosmelt:{name:"Auto smelter",cat:"work",lv:20,xp:320,w:2,d:2,hues:1,cost:{stone:30,bar:16,core:2},desc:"Fill it with ore and wood. It smelts by itself, also while you are away, and slides the bars out onto the floor. You get the XP when you pick them up.",solid:[[-.92,.92,-.92,.5,Infinity],[-.92,.2,.5,.8,.5]],
  make(k,{c}){const q=trim({c},0xb8485c);k.b(1.9,.14,1.84,0,.07,-.02,ST[1],{e:.04});k.b(1.7,.08,1.6,0,.17,-.06,ST[2],{e:.03});
   // the kiln, in courses of stone held by iron bands
   k.t([[.68,.2,ST[1]],[.72,.3,ST[0]],[.72,.62,ST[2]],[.7,.64,ST[1]],[.68,.98,ST[0]],[.62,1.02,ST[2]],[.5,1.4,ST[0]],[.3,1.66,ST[1]],[.26,1.68,ST[1]]],-.16,0,-.22,ST[0],{n:16});
   for(const[r,y]of[[.745,.36],[.725,.86]])k.t([[r,y],[r+.012,y+.02],[r+.012,y+.08],[r,y+.1]],-.16,0,-.22,IRON,{n:16,cap:false});
   for(let i=0;i<8;i++){const a=i/8*TAU+.2;k.o(.03,-.16+cos(a)*.752,.41,-.22+sin(a)*.752,GOLD,{n:6})}
   k.t([[.22,1.6],[.17,1.72],[.16,2.2],[.24,2.22],[.25,2.32],[.19,2.34,DARK]],-.16,0,-.22,IRON,{n:12});k.t([[.262,2.24],[.262,2.29]],-.16,0,-.22,q,{n:12});
   // the mouth
   k.b(.66,.66,.24,-.16,.5,.46,IRON,{e:.07});k.b(.5,.48,.06,-.16,.49,.565,DARK,{e:.05});k.b(.76,.09,.34,-.16,.2,.52,ST[2],{e:.03});k.b(.72,.07,.3,-.16,.86,.47,q,{e:.025});
   // the funnel for the ore, and its pipe into the kiln
   k.t([[.09,1.14],[.12,1.2],[.36,1.6],[.38,1.62],[.38,1.7],[.33,1.7,DARK]],.6,0,-.5,q,{n:4,sq:1});k.t([[.385,1.63],[.4,1.65],[.4,1.68],[.385,1.7]],.6,0,-.5,GOLD,{n:4,sq:1,cap:false});for(const[x,y,z,r,c]of[[.5,1.7,-.58,.11,0xd9854a],[.68,1.71,-.56,.1,0x98a2ba],[.58,1.74,-.44,.12,0xc97440],[.72,1.69,-.4,.09,0xd9854a],[.47,1.7,-.42,.08,0x98a2ba]])k.o(r,x,y,z,c,{n:6});
   k.l([[.6,1.18,-.5],[.6,.98,-.48],[.5,.86,-.4],[.34,.78,-.32]],.1,BRASS,{n:9});k.b(.1,1.3,.1,.82,.8,-.72,W[1]);k.b(.34,.08,.08,.7,1.36,-.72,W[1]);
   slide(k,.62,.36,.36,.42,.98,.4);k.b(.1,.34,.1,.42,.32,.02,W[1]);k.b(.1,.34,.1,.82,.32,.02,W[1]);k.b(.44,.4,.3,.62,.6,-.16,IRON,{e:.05});k.b(.32,.2,.04,.62,.6,.0,DARK,{e:.02});
   k.b(.07,.8,.3,-.88,.56,.42,IRON,{e:.02})},
  live(g,it,X_,Z_,r=0){const a=put(g,cog(.23,10,STEEL),-.74,.86,.6),b=put(g,cog(.15,7,BRASS),-.74,.47,.6),fire=hearth(g,-.16,.27,.6),eye=lamp(g,.62,.82,.02,.045,0x7dffa0);let n=0,s=0,v=0;return(t,dt,X,Z)=>{const on=busy(it);light(eye,on);v+=((on?1:0)-v)*min(1,dt*3);s+=dt*v*1.5;a.rotation.z=s;b.rotation.z=-s*10/7+.2;fire(on,t);if(on&&t>n){n=t+.7+random()*.5;const c=off(r,-.16,-.22);HOUSE.puff(X+c[0],2.4,Z+c[1],0xb9b4cc);if(near(X,Z,5))SFX.play("crackle",{vol:.35,gap:.4})}}}},
 autobrew:{name:"Auto cauldron",cat:"work",lv:20,xp:300,w:2,hues:1,cost:{stone:16,bar:12,gel:12,core:1},desc:"Fill it with berries and gel. It stirs by itself, also while you are away, and sets the potions down on the floor. You get the XP when you pick them up.",solid:[[-.94,.94,-.44,.4,Infinity]],
  make(k,{c}){const q=trim({c},0x7a4a9c);k.b(1.9,.12,.9,0,.06,-.02,ST[1],{e:.035});k.b(1.76,.07,.78,0,.15,-.03,ST[2],{e:.025});
   // the pot in its cradle, open at the top
   for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.l([[-.34+cos(a)*.38,.18,-.04+sin(a)*.34],[-.34+cos(a)*.33,.46,-.04+sin(a)*.3]],.04,IRON,{n:6})}
   k.t([[.16,.36,0x23273a],[.34,.42],[.45,.58],[.47,.76],[.41,.94],[.4,.98],[.45,1.01],[.45,1.06],[.37,1.06],[.36,1,DARK]],-.34,0,-.04,0x343a54,{n:18});k.t([[.475,.7],[.482,.72],[.482,.79],[.475,.81]],-.34,0,-.04,q,{n:18,cap:false});k.o(.045,-.34,.755,.445,GOLD,{n:7});
   for(let i=0;i<4;i++){const a=i*1.7;k.b(.26,.08,.08,-.34+cos(a)*.08,.22+.02*i,-.04+sin(a)*.08,W[1],{ry:a,e:.02})}
   // the arm over it that turns the ladle
   k.b(.1,1.56,.1,-.86,.94,-.34,W[1]);k.b(.7,.09,.1,-.58,1.68,-.24,W[0],{ry:-.38});k.t([[.1,0],[.13,.03],[.13,.15],[.08,.19]],-.34,1.6,-.1,BRASS,{n:12});
   // a jar of berries, the copper pipe and the tap
   k.t([[.2,.18,W[1]],[.24,.22],[.24,.3],[.2,.32]],.34,0,-.18,W[0],{n:14});k.t([[.17,.32],[.21,.4],[.21,.8],[.17,.88]],.34,0,-.18,0xb7d8e6,{n:14});for(let i=0;i<9;i++){const a=i*2.4;k.o(.06,.34+cos(a)*.155,.43+.05*(i%8),-.18+sin(a)*.155,[0xff4f6d,0xb06be8,0xffb84a][i%3],{n:6})}k.t([[.19,.86],[.22,.89],[.22,.96],[.1,1.02],[.05,1.1]],.34,0,-.18,q,{n:14});
   k.l([[.34,1.08,-.18],[.34,1.3,-.18],[.22,1.36,-.17],[.02,1.26,-.12],[-.06,1.1,-.08]],.038,BRASS,{n:8});k.l([[.08,.62,.02],[.3,.58,.16],[.62,.66,.12],[.74,.66,.12]],.04,BRASS,{n:8});k.t([[.06,.56],[.06,.74]],.74,0,.12,BRASS,{n:10});k.l([[.74,.62,.14],[.74,.6,.24],[.74,.5,.26]],.035,BRASS,{n:7});k.b(.18,.03,.03,.74,.77,.12,q,{e:.01});
   k.t([[.14,.18],[.17,.22],[.17,.3],[.15,.31]],.74,0,.24,W[0],{n:12});k.t([[.2,.22],[.24,.24],[.24,.32],[.19,.34]],.74,0,-.2,W[1],{n:10});
   k.t([[.07,.34,0xff5d7a],[.1,.4,0xff5d7a],[.1,.48,0xff7f96],[.04,.55,0xd9ecf5],[.04,.6,W[2]],[.03,.62,W[2]]],.7,0,-.2,0xff5d7a,{n:9});k.t([[.06,.34,0x6fd08c],[.085,.4,0x6fd08c],[.085,.46,0x8fe8a8],[.034,.52,0xd9ecf5],[.034,.57,W[2]],[.026,.58,W[2]]],.83,0,-.14,0x6fd08c,{n:9})},
  live(g,it,X_,Z_,r=0){const brew=new THREE.Mesh(lamp.d||(lamp.d=(q=>{q.userData.keep=true;return q})(new THREE.CircleGeometry(.37,22))),glow(0x4f7a52));brew.rotation.x=-PI/2;brew.position.set(-.34,1.02,-.04);brew.userData.glow=1;g.add(brew);
   const ladle=put(g,part(k=>{k.l([[0,.62,0],[.02,.34,0],[.17,.02,0]],.026,W[2],{n:6});k.o(.055,.18,0,0,BRASS,{n:7,sy:.7})}),-.34,1.03,-.04),eye=lamp(g,.34,1.0,.0,.04,0x7dffa0),drop=lamp(g,.74,.46,.26,.03,0x9dff8a),bub=[0,1,2,3].map(i=>lamp(g,0,0,0,.05,0xb6ff9a));let n=0,v=0,s=0;
   return(t,dt,X,Z)=>{const on=busy(it);light(eye,on);v+=((on?1:0)-v)*min(1,dt*3);s+=dt*v*2.4;ladle.rotation.y=-s;brew.material=glow(on?0x7ee86c:0x4f7a52);bub.forEach((m,i)=>{m.visible=v>.1;light(m,true);const c=(t*.9+i*.27)%1,a=i*1.9+floor(t*.9+i*.27)*2.1;m.position.set(-.34+cos(a)*.21,1.02+.05*c,-.04+sin(a)*.21);m.scale.setScalar(.02+.05*sin(c*PI))});light(drop,true);const c=(t*.8)%1;drop.visible=v>.5;drop.position.y=.48-.2*c*c;drop.scale.setScalar(.028*(1-c*.4));if(on&&t>n){n=t+1+random()*.7;const c=off(r,-.34,-.04);HOUSE.puff(X+c[0],1.2,Z+c[1],0xb9f0a8);if(near(X,Z,5))SFX.play("bubble",{vol:.4,gap:.4})}}}},
 autocraft:{name:"Auto crafter",cat:"work",lv:20,xp:320,w:2,hues:1,cost:{wood:24,bar:16,core:2},desc:"Choose what it should make and fill it up. It works by itself, also while you are away, and puts what is ready on the floor. You get the XP when you pick it up.",solid:[[-.94,.94,-.44,.42,Infinity]],
  make(k,{c}){const q=trim({c},0x3f74b4);
   // a heavy bench with the works in a cupboard at the back
   k.b(1.86,.13,.88,0,.66,-.02,W[2],{e:.03});k.b(1.7,.42,.7,0,.38,-.06,W[1],{e:.03});for(const x of[-.82,.82])for(const z of[-.36,.34])k.b(.14,.62,.14,x,.31,z,W[0],{e:.025});k.b(1.78,.07,.78,0,.09,-.03,W[0],{e:.02});
   k.b(.94,.32,.05,-.32,.4,.3,W[2],{e:.02});for(const x of[-.55,-.09]){k.b(.4,.24,.03,x,.4,.33,W[0],{e:.015});k.b(.12,.04,.04,x,.4,.355,GOLD,{e:.012})}
   k.b(.52,.3,.06,.5,.38,.3,IRON,{e:.03});k.b(.4,.2,.04,.5,.38,.325,DARK,{e:.02});slide(k,.5,.24,.4,.36,.2,.5);
   k.b(1.74,.84,.16,0,1.14,-.36,IRON,{e:.04});k.b(1.6,.7,.04,0,1.14,-.27,0x4d556e,{e:.02});k.b(1.86,.1,.26,0,1.6,-.35,q,{e:.03});for(const x of[-.8,.8])for(const y of[.84,1.46])k.o(.028,x,y,-.27,GOLD,{n:6});
   // the anvil it works on
   k.b(.24,.08,.22,-.02,.76,.08,STEEL,{e:.02});k.b(.14,.1,.14,-.02,.84,.08,STEEL,{e:.02});k.b(.4,.1,.22,-.02,.93,.08,T(STEEL,1.12),{e:.03});k.l([[-.22,.93,.08],[-.38,.95,.08]],.05,STEEL,{r1:.012,n:7});
   // the post the hammer hangs on, a roll of cloth and a few bars
   k.b(.16,.5,.16,.42,.94,.02,IRON,{e:.03});k.t([[.1,0],[.1,.24]],.42,1.2,-.1,BRASS,{n:14,rx:PI/2});
   k.t([[.09,-.2],[.09,.2]],-.7,.82,.12,q,{n:12,rx:PI/2});k.t([[.03,-.23,W[2]],[.03,.23,W[2]]],-.7,.82,.12,W[2],{n:8,rx:PI/2});for(const[x,y,z,c]of[[.72,.76,.2,0xd99a58],[.84,.76,.16,0xc6d0e2],[.78,.83,.18,0xd99a58]])k.b(.1,.065,.26,x,y,z,c,{e:.02,ry:.1})},
  live(g,it,X_,Z_,r=0){const a=put(g,cog(.27,11,STEEL,.08),-.44,1.18,-.2),b=put(g,cog(.17,7,BRASS,.08),-.02,1.34,-.2),c=put(g,cog(.12,5,STEEL,.08),.24,1.2,-.2);
   // it swings from the post: the head comes down on the anvil
   const arm=put(g,part(k=>{k.b(.5,.07,.08,-.22,0,0,W[2],{e:.02});k.b(.15,.24,.15,-.44,.0,0,STEEL,{e:.03});k.b(.17,.05,.17,-.44,-.11,0,T(STEEL,1.15),{e:.015});k.o(.06,0,0,.02,GOLD,{n:8})}),.42,1.2,.08),eye=lamp(g,.72,1.44,-.24,.045,0x7dffa0);let v=0,s=0,was=0;
   return(t,dt,X,Z)=>{const on=busy(it);light(eye,on);v+=((on?1:0)-v)*min(1,dt*3);s+=dt*v*1.7;a.rotation.z=s;b.rotation.z=-s*11/7+.24;c.rotation.z=s*11/5;
    // up slowly, down fast, and a small bounce
    const p=(t*.85)%1,h=p<.62?.5-.5*cos(p/.62*PI):p<.76?1-((p-.62)/.14)**2:.1*sin((p-.76)/.24*PI);arm.rotation.z=.13-.9*h*v;
    if(on&&was<.76&&p>=.76){const q=off(r,-.02,.08);for(let i=0;i<5;i++)HOUSE.puff(X+q[0]+(random()-.5)*.14,1.02,Z+q[1]+(random()-.5)*.14,i%2?0xffd27a:0xff9a3c);if(near(X,Z,6))SFX.play("clank",{vol:.3,rate:.95+random()*.12,gap:.2})}was=p}}}};
// ---------- filling it ----------
const at=view=>{const it=stationAt&&stationAt.it;return it&&is(it.k)&&(!view||K[it.k].view===view)?it:null};
const save=()=>{saveHome();saveVault()},room_=it=>K[it.k].hold-(busy(it)?it.j.n:0);
// seconds for one round: bars as fast as a blast furnace, gear and potions in about twice the time it takes by hand
const secsFor=(it,id)=>it.k==="autosmelt"?5:it.k==="autobrew"?7:round(TOIL.secsOf(id)*2);
const span_=s=>s<60?ceil(s)+" s":s<3600?floor(s/60)+" min"+(s%60>=1&&s<600?" "+floor(s%60)+" s":""):floor(s/3600)+" h "+floor(s%3600/60)+" min";
// m rounds of one thing. e: XP for each round, [crafting, alchemy], per: how many come out of a round, cat: where it stands in the list
function load(it,m,{id,cost,e,per=1,cat}){const all={};for(const c in cost)all[c]=cost[c]*m;if(!can(all)||m>room_(it)||busy(it)&&it.j.id!==id){SFX.play("no");return}pay(all);if(busy(it))it.j.n+=m;else it.j={id,n:m,t:Date.now(),s:secsFor(it,id),c:cost,e,per,cat};SFX.play(it.k==="autosmelt"?"fire_up":it.k==="autobrew"?"bubble":"crate");save();showVault()}
function stop(it){const n=it.j.n;refund(it);SFX.play("crate");save();told=n+" "+low(nameOf(id_))+(n>1?"s":"")+" worth of materials went to your vault";showVault()}
let told="",id_="";
// what is still in it comes back
function refund(it){if(!it.j)return;id_=it.j.id;for(const c in it.j.c)gather_(c,it.j.c[c]*it.j.n);delete it.j}
// the buttons under something it can make
function acts(it,o){const free=room_(it),other=busy(it)&&it.j.id!==o.id,most=min(free,...Object.keys(o.cost).map(c=>floor(stock(c)/o.cost[c]))),s=secsFor(it,o.id),l=[];
 if(busy(it)&&!other)l.push({t:"Stop",sub:"Materials come back",go:()=>stop(it)});
 const add=(m,t)=>l.push({t,sub:other?"Busy with something else":m>free?"It is full":span_(m*s),off:other||m>free||m>most,go:()=>load(it,m,o)});add(1,"Put in 1");add(5,"Put in 5");if(most>5)add(most,"Put in "+most);return l}
// the line at the top of the counter
const state=it=>{if(!busy(it))return"Pick something and fill it up. It works by itself, also while you are away.";const j=it.j,d=ready(it),l=j.n-d;return l<1?"All done. Pick up what lies on the floor, there is more inside.":K[it.k].verb+" "+low(nameOf(j.id))+". "+l+" to go, next in "+ceil(max(0,(d+1)*j.s-(Date.now()-j.t)/1000))+" s."};
function top(it,base){return(e,mk)=>{base(e,mk);const p=e.querySelector("p");p.className=told?"made":"";p.textContent=told||state(it);if(told){told="";hold=performance.now()+3000}}}
let hold=0;
function open(it,XZ){const v=K[it.k].view;if(busy(it)){const c=it.j.cat;if(c)shop_.cat[v]=c;shop_.sel[v+":"+(c||"")]=it.j.id}openStation(it,v,XZ)}
// ---------- working ----------
const ready=it=>min(it.j.n,max(0,floor((Date.now()-it.j.t)/(it.j.s*1000))));
const lies=()=>floor_[floorKey()]=floor_[floorKey()]||[];
// a free spot in front of it, or as near to that as there is
function spot(it){const[X,Z]=midOf(it.k,it.x,it.y,it.r),a=(it.r||0)*PI/2,d=PIECES[it.k].d/2,at=o=>o.pop?[o.pop.X,o.pop.Z]:[o.m.position.x,o.m.position.z];for(let n=0;n<150;n++){const g=1+min(n,90)*.018,x=((n*.618+.5)%1-.5)*1.3*g,z=d+.5+((n*.755)%1)*.55*g*g,b=n%4<3||n<24?a:a+(n%8<4?PI/2:-PI/2),o=off(b,x,z),p=[X+o[0],Z+o[1]];if(!blocked(p[0],p[1],.22)&&(n>130||!drops.some(k=>{const q=at(k);return Math.hypot(q[0]-p[0],q[1]-p[1])<.44})))return p}const o=off(a,0,d+.6);return[X+o[0],Z+o[1]]}
// sets n rounds down on the floor. Gives back how many there was space for
function lay(it,n){const j=it.j,[X,Z]=midOf(it.k,it.x,it.y,it.r),l=lies(),e=j.e.map(v=>v/j.per),gear_=isGear(j.id),same=r=>r.k===j.id&&r.e&&r.e[0]===e[0]&&r.e[1]===e[1];let put_=0;
 const one=m=>{const[x,z]=spot(it);drop(j.id,x,z);const d=drops[drops.length-1];d.ref={k:j.id,n:m,e,x:round(x*100)/100,z:round(z*100)/100};Object.assign(d,{n:m,own:true,t:0,pop:{t:-put_*.12,x:X,z:Z,h:.8,X:x,Z:z}});d.m.position.set(X,.8,Z);d.m.children[1].visible=false;if(d.pop.t<0)d.m.visible=false;l.push(d.ref)};
 const full=()=>l.filter(r=>r.e).length>=MOST;
 if(gear_)while(put_<n&&!full()){one(1);put_++}
 // things of a kind go on one heap
 else{const o=drops.find(d=>d.ref&&same(d.ref)&&Math.hypot(d.m.position.x-X,d.m.position.z-Z)<4);if(o){o.n+=n*j.per;o.ref.n=o.n;SPOILS.landed(o);put_=n}else if(!full()){one(n*j.per);put_=n}}
 if(put_&&it.k==="autobrew")keep("brewed",put_*j.per);return put_}
let was="";
function tick(){if(VISIT.on||!home)return;let done=0;for(const it of home.items){if(!is(it.k)||!hereNow(it))continue;if(!busy(it)){if(it.j)delete it.j;continue}const n=ready(it);if(!n)continue;const k=lay(it,n);if(!k)continue;it.j.n-=k;it.j.t+=k*it.j.s*1000;done+=k;if(it.j.n<=0)delete it.j}
 if(done){saveFloor();saveHome();SFX.play("ready",{vol:.3})}
 const it=at();if(it&&!$("vault").hidden){const p=$("have")&&$("have").querySelector("p"),s=busy(it)?it.j.id+it.j.n:"";if(done||s!==was)showVault();else if(p&&performance.now()>hold){p.className="";p.textContent=state(it)}was=s}}
// ---------- picked up: now you get the XP ----------
let sum=[0,0],wait=0;
function took(e,n){sum[0]+=e[0]*n;sum[1]+=e[1]*n;clearTimeout(wait);wait=setTimeout(pay_,60)}
function pay_(){const[c,a]=sum.map(v=>round(v));sum=[0,0];if(c)gainCraft(c);if(a)gainXp("alch",a)}
for(const k in PIECE){const p=PROPS.P[k]=PIECE[k];p.w=p.w||1;p.d=p.d||1;p.lay=1}
return{K,is,at,acts,top,open,refund,tick,took,busy,ready,_:{lay,spot,state,load}}})();
