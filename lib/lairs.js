"use strict";
// The dungeons under the four wild areas: how each is laid out, what it is built from, and who lives there.
// links: which floor leads to which. bossAt: the floor the boss is on. hp and speed are for everything in it, bossHp for the boss alone. xp: how much of the damage you do is worth. treasure: the most treasure rooms one run can have
const LAIRS={
 mire:{name:"Gullet Mire",shaped:true,x:0,hp:2.65,xp:.66,treasure:2,speed:1.02,extra:1,open:true,tough:true,iron:true,look:"mire",lair:"gullet",styles:["range"],bossHp:2.7,
  links:[[0,-1],[-1,-2]],bossAt:-2,size:[8,10],shapes:["cave","cave","ring","twin","bend","ruin","cave","octagon","ell"],
  tell:"Three floors, down through the mud. Old Gullet waits at the bottom with its mouth open.",
  floors:{0:"The shallows","-1":"The roots","-2":"The gullet"},floor:"mire",lamp:0xc8ff6a,stone:[0x3a4a34,0x2f3e2c,0x46573a,0x28352a],moss:0x5c8a3a,sky:0x0a140c,slime:[0x8fd65a,0x5aa04e],flesh:0x86a862,boss:"Old Gullet",
  pool:[0x5a8a2e,.8,"#5c8a34",0x1c2c14,0xd8ff8a]},
 keep:{name:"Castle Scowl",shaped:true,x:0,hp:4,xp:.57,treasure:2,speed:1.08,extra:1,open:true,tough:true,iron:true,look:"keep",lair:"scowl",styles:["melee"],bossHp:4.4,
  links:[[0,-1],[0,1],[1,2]],bossAt:2,size:[8,10],shapes:["hall","pillars","cross","hall","tee","octagon","pillars","ruin","ring"],
  tell:"Four floors: a cellar, two halls and the throne room. Everyone who served here left their armor behind, and the armor stayed.",
  floors:{"-1":"The cellar",0:"The gate hall",1:"The long hall",2:"The throne room"},floor:"keep",lamp:0xe0a0ff,stone:[0x4a4460,0x3e3852,0x575070,0x342e46],moss:0x5e2f86,sky:0x0e0a18,slime:[0xc77dff,0x8a6ad0],flesh:0x4a4658,boss:"The Scowl",
  pool:[0x7a3fd0,.6,"#6a3fb0",0x1a1030,0xe0b0ff]},
 deep:{name:"The Howling Deep",shaped:true,x:0,hp:5.8,xp:.47,treasure:3,speed:1.12,extra:1,open:true,tough:true,iron:true,look:"deep",lair:"cerberus",styles:["melee"],bossHp:7,
  links:[[0,-1],[-1,-2],[-2,-3]],bossAt:-3,size:[8,10],shapes:["cave","cave","bend","ring","twin","cave","ell","octagon"],
  tell:"Four floors, straight down. It gets hotter, and the howling gets closer.",
  floors:{0:"The den","-1":"The bone galleries","-2":"The embers","-3":"The pit"},floor:"deep",lamp:0xff9a3a,stone:[0x4a3434,0x3a282a,0x5a403c,0x2e2022],moss:0x8a3a20,sky:0x140807,slime:[0xff8a3a,0xffc857],flesh:0x3a2c30,boss:"Cerberus",
  pool:[0xff6a1a,.95,"#e0622a",0x5a1a08,0xffd27a]},
 peak:{name:"Frostfire Peak",shaped:true,x:0,hp:7.2,xp:.41,treasure:3,speed:1.14,extra:2,open:true,hard:true,iron:true,look:"peak",lair:"dragons",styles:["magic","melee"],bossHp:5.2,pair:true,
  links:[[0,1],[0,-1],[1,2],[2,3]],bossAt:3,size:[8,10],shapes:["octagon","cave","ring","cross","pillars","cave","hall","twin"],
  tell:"Five floors, up through the mountain. The hardest place there is, and there are two dragons at the top. Bring a full set of armor.",
  floors:{"-1":"The ice cellar",0:"The old gate",1:"The frozen stair",2:"The windy halls",3:"The summit"},floor:"peak",lamp:0x9fe4ff,stone:[0x6f7d92,0x606d82,0x8290a6,0x566277],moss:0xeef6ff,sky:0x0c1526,slime:[0x9fe4ff,0xff7a4a],flesh:0xb8d0e8,boss:"Rime and Ash",
  pool:[0x7fd4ff,.62,"#6ab8e0",0x24507a,0xffffff]}};
// floors: hue, saturation, lightness. *_b is the boss room, and spots are what lies in the joints
const LAIR_FLOOR={mire:[92,20,21],mire_b:[76,26,18],keep:[264,12,25],keep_b:[284,20,21],deep:[12,18,22],deep_b:[8,28,20],peak:[212,20,36],peak_b:[220,20,31]};
const FLOOR_SPOTS={mire:[60,[84,52,30]],mire_b:[70,[74,58,30]],keep:[10,[286,30,30]],keep_b:[16,[290,60,40]],deep:[0],deep_b:[0],peak:[60,[205,46,82]],peak_b:[34,[205,60,84]]};
// painted on after the stones: burning cracks below, drifts on the mountain, a worn carpet pattern in the castle
function floorPaint(g,kind,R,S){const look=kind.split("_")[0],n=FLOOR_SPOTS[kind];if(!n)return;
 for(let i=0;i<n[0];i++){const x=R()*S,y=R()*S,[h,s,l]=n[1];for(let k=0;k<50;k++){g.fillStyle=`hsla(${h+R()*16-8},${s}%,${l+R()*12-6}%,${look==="peak"?.2:.3})`;g.beginPath();g.arc(x+(R()-.5)*110,y+(R()-.5)*70,2+R()*(look==="peak"?12:6),0,7);g.fill()}}
 // the floor repeats, so whatever leaves on one side comes back in on the other
 if(look==="deep"){const u=S/40,all=[];for(let i=0;i<(kind==="deep"?2:4);i++)all.push(...LAVA.grow(R,R()*S,R()*S,R()*6.283,S*(.4+R()*.22),u*(.4+R()*.2),[],0,2.2));const nine=[];for(const X of[-S,0,S])for(const Y of[-S,0,S])for(const P of all){const Q=P.map(([x,y,w])=>[x+X,y+Y,w]);if(Q.some(([x,y])=>x>-90&&y>-90&&x<S+90&&y<S+90))nine.push(Q)}LAVA.paint(g,nine,u*.9,()=>.35);LAVA.glow(g,nine,u*.55)}
 if(look==="mire")for(let i=0;i<26;i++){const x=R()*S,y=R()*S,r=12+R()*34;g.fillStyle="rgba(24,40,22,.55)";g.beginPath();g.ellipse(x,y,r*1.5,r,R()*3,0,7);g.fill();g.fillStyle="rgba(170,220,120,.13)";g.beginPath();g.ellipse(x-r*.2,y-r*.2,r*.8,r*.4,R(),0,7);g.fill()}
 if(look==="keep")for(let i=0;i<(kind==="keep"?5:9);i++){const x=(i%3+.5)*S/3,y=((i/3|0)+.5)*S/3;g.save();g.translate(x,y);g.rotate(.785);g.strokeStyle="rgba(199,125,255,.26)";g.lineWidth=7;g.strokeRect(-70,-70,140,140);g.lineWidth=3;g.strokeRect(-50,-50,100,100);g.restore()}
 if(look==="peak")for(let i=0;i<16;i++){g.strokeStyle="rgba(214,240,255,.5)";g.lineWidth=2;let x=R()*S,y=R()*S,a=R()*6.3;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){a+=(R()-.5)*1.7;x+=Math.cos(a)*28;y+=Math.sin(a)*28;g.lineTo(x,y)}g.stroke()}}
// ---- things along the walls ----
// k: 0 to 1, what it is. px, pz: just off the wall. n: how many walls it touches, so a corner is 2
const LAIR_EDGE={
 mire(R,k,px,pz,n){const M=theme.moss;
  if(k<.16){for(const[p,q,h]of[[0,0,.55],[.24,.1,.34],[-.2,.14,.24]]){bulk(.1,h,.1,px+p,h/2,pz+q,0xd8e0c0);lit(.4*h+.16,.11,.4*h+.16,px+p,h+.02,pz+q,n>1?0xd8ff7a:0x7dffb0);bulk(.22*h+.08,.06,.22*h+.08,px+p,h+.1,pz+q,0x4a8a4a)}}
  else if(k<.36)for(let i=0;i<7;i++){const h=.4+R()*.75;bulk(.05,h,.05,px+(R()-.5)*.8,h/2,pz+(R()-.5)*.5,[0x6a9a4a,0x8aa04a,0x4f7a40][i%3],(R()-.5)*.35,0,(R()-.5)*.35);if(i%3===0)bulk(.09,.22,.09,px+(R()-.5)*.7,h,pz+(R()-.5)*.4,0x7a4a2e)}
  else if(k<.52){bulk(.8+R()*.5,.05,.6+R()*.4,px,.02,pz,M,0,R()*3,0);bulk(.3,.14,.26,px+.1,.07,pz,0x3f5f30,R()*.3,R(),0)}
  else if(k<.62){for(let i=0;i<5;i++){const s=.1+R()*.12;lit(s,s,s,px+(R()-.5)*.6,s*.5,pz+(R()-.5)*.5,0xb8ff8a,R(),R(),0)}}
  else if(k<.7){bulk(1.1,.24,.26,px,.12,pz,0x5a4430,0,R()*3,0);bulk(.26,.26,.1,px+.3,.16,pz+.1,0x7a6040,0,R(),0)}},
 keep(R,k,px,pz,n){const S=theme.stone;
  if(k<.13){bulk(.4,.7,.4,px,.35,pz,S[2]);bulk(.5,.1,.5,px,.72,pz,S[3]);for(const[p,q,h]of[[0,0,.26],[.13,.08,.16],[-.12,-.06,.2]]){bulk(.08,h,.08,px+p,.76+h/2,pz+q,0xe8dcc4);lit(.05,.1,.05,px+p,.8+h,pz+q,0xf0c0ff)}}
  else if(k<.26){bulk(.5,.62,.34,px,.5,pz,0x565862,0,R()*3,0);bulk(.6,.16,.4,px,.84,pz,0x3a3b46,0,0,0);bulk(.3,.3,.3,px+.1,1.08,pz,0x565862,.2,R()*2,.15);lit(.16,.05,.05,px+.1,1.08,pz+.16,0xc77dff)}
  else if(k<.4)for(let i=0;i<4;i++){const s=.14+R()*.24;bulk(s*1.3,s*.7,s,px+(R()-.5)*.6,s*.3,pz+(R()-.5)*.4,S[i],R(),R()*3,R())}
  else if(k<.5){bulk(.07,1.1,.07,px,.55,pz,0x7a6248,.3,0,.2);bulk(.3,.34,.05,px+.14,1.05,pz+.1,0x8a8f9c,.3,0,.2)}
  else if(k<.6){bulk(.7,.06,.5,px,.03,pz,0x5a2378,0,R()*3,0);bulk(.7,.02,.08,px,.07,pz,0xffc857,0,R()*3,0)}},
 deep(R,k,px,pz,n){const S=theme.stone;
  if(k<.16){for(let i=0;i<3;i++){const h=.5+R()*.9;bulk(.34-i*.06,h,.34-i*.06,px+(R()-.5)*.5,h/2,pz+(R()-.5)*.4,S[i],(R()-.5)*.2,R(),(R()-.5)*.2)}lit(.16,.1,.16,px,.05,pz,0xff8a3a)}
  else if(k<.3){for(let i=0;i<6;i++){const q=.12+R()*.2;bulk(q*1.3,q*.8,q,px+(R()-.5)*.7,q*.3,pz+(R()-.5)*.4,S[i%4],R(),R()*3,R())}lit(.22,.1,.18,px,.07,pz,0xff7a2a,R(),R(),0);lit(.1,.1,.1,px+.12,.11,pz+.04,0xffd27a,R(),R(),0)}
  else if(k<.44){bulk(.6,.09,.09,px,.05,pz,0xe0d6c0,0,R()*3,0);bulk(.3,.26,.32,px+.24,.14,pz-.06,0xe0d6c0,0,R()*3,0);bulk(.06,.07,.03,px+.2,.17,pz+.11,0x1a1014)}
  else if(k<.52){for(let i=0;i<6;i++)bulk(.18,.06,.1,px-.4+i*.15,.04+(i%2)*.02,pz+Math.sin(i)*.08,0x7c8296,0,i%2?.5:-.5,0)}
  else if(k<.66)for(let i=0;i<4;i++){const s=.14+R()*.26;bulk(s*1.2,s*.8,s,px+(R()-.5)*.6,s*.35,pz+(R()-.5)*.4,S[i],R(),R()*3,R())}},
 peak(R,k,px,pz,n){const S=theme.stone;
  if(k<.2){for(let i=0;i<4;i++){const h=.4+R()*(n>1?1.3:.7),a=i*1.7+R();lit(.13,h,.13,px+Math.cos(a)*.18,h*.42,pz+Math.sin(a)*.18,[0x9fe4ff,0xd6f4ff,0x7fc8f0][i%3],Math.sin(a)*.4,a,-Math.cos(a)*.4)}}
  else if(k<.5){bulk(1+R()*.7,.1+R()*.12,.6+R()*.4,px,.05,pz,0xf2f8ff,(R()-.5)*.1,R()*3,(R()-.5)*.1);bulk(.5,.12,.4,px+.2,.13,pz,0xffffff,0,R()*3,0)}
  else if(k<.58){bulk(.34,.1,.3,px,.05,pz,0x2c2836);lit(.2,.16,.18,px,.14,pz,0xff7a3a,R(),R(),0);lit(.1,.24,.1,px,.2,pz,0xffd27a,0,R(),0)}
  else if(k<.7)for(let i=0;i<4;i++){const s=.16+R()*.26;bulk(s*1.2,s*.8,s,px+(R()-.5)*.6,s*.35,pz+(R()-.5)*.4,S[i],R(),R()*3,R());bulk(s,.05,s*.8,px+(R()-.5)*.4,s*.78,pz,0xf2f8ff,0,R(),0)}
  else if(k<.75){bulk(.5,.07,.07,px,.04,pz,0xe6e0d4,0,R()*3,0);bulk(.4,.06,.06,px+.1,.07,pz+.1,0xe6e0d4,0,R()*3,0)}}};
// what hangs on the wall at the back
const LAIR_WALL={
 mire(R,x,z){for(let i=0;i<4;i++){const g=.35+R()*.7;bulk(.07,g,.05,x-.3+i*.2,1.25-g/2,z-.47,[0x5c8a3a,0x7aa04a,0x3f6a34][i%3]);if(R()<.3)lit(.09,.09,.06,x-.3+i*.2,1.25-g,z-.45,0xd8ff8a)}},
 keep(R,x,z){if(R()<.55){bulk(.7,1.05,.05,x,.86,z-.49,0x5a2378);bulk(.78,.08,.08,x,1.4,z-.47,0xffc857);lit(.17,.07,.05,x-.15,.98,z-.45,0xe0a0ff,0,0,.35);lit(.17,.07,.05,x+.15,.98,z-.45,0xe0a0ff,0,0,-.35);bulk(.34,.05,.04,x,.7,z-.45,0xe0a0ff)}
  else{bulk(.5,.6,.1,x,.9,z-.47,0x565862);bulk(.6,.12,.16,x,1.12,z-.45,0x7a6248);lit(.13,.07,.06,x-.12,.98,z-.4,0xc77dff);lit(.13,.07,.06,x+.12,.98,z-.4,0xc77dff)}},
 deep(R,x,z){if(R()<.5)for(let i=0;i<5;i++)bulk(.1,.17,.05,x+(i%2)*.03,1.3-i*.17,z-.46,0x7c8296,0,i%2?.8:0,0);else{lit(.09,.9,.05,x,.7,z-.48,0xff7a2a,0,0,(R()-.5)*.7);lit(.06,.5,.06,x+.12,.6,z-.47,0xffd27a,0,0,(R()-.5)*1.2)}},
 peak(R,x,z){for(let i=0;i<5;i++){const g=.2+R()*.6;lit(.07,g,.07,x-.36+i*.18,1.3-g/2,z-.44,i%2?0xc8f0ff:0x9fe0ff)}bulk(1,.14,.34,x,1.32,z-.6,0xf2f8ff,0,0,(R()-.5)*.08)}};
// what holds the roof up
const LAIR_POST={
 mire(R,x,z){const h=1.5+R()*.8;bulk(.62,h,.58,x,h/2,z,0x4a3a2a,(R()-.5)*.12,R(),(R()-.5)*.12);for(let i=0;i<4;i++){const a=i*1.57+R();bulk(.2,.5,.66,x+Math.cos(a)*.36,.18,z+Math.sin(a)*.36,0x3e3024,0,-a+1.57,.2)}bulk(.8,.12,.72,x,h,z,0x5c8a3a,0,R(),0);for(const y of[.6,1.05])lit(.34,.08,.26,x+.3*(y>.7?-1:1),y,z+.2,0xc8ff7a)},
 keep(R,x,z){const[A,B,C,D]=theme.stone,h=1.7;bulk(1,.26,1,x,.13,z,B);bulk(.66,h,.66,x,h/2,z,A);bulk(.76,.12,.76,x,.62,z,C);bulk(.9,.24,.9,x,h,z,C);bulk(.5,.7,.06,x,1.12,z+.36,0x5a2378);lit(.12,.05,.05,x-.1,1.2,z+.4,0xe0a0ff,0,0,.35);lit(.12,.05,.05,x+.1,1.2,z+.4,0xe0a0ff,0,0,-.35)},
 deep(R,x,z){for(let i=0;i<5;i++){const a=i*1.257,h=1+R()*1.2,s=i?.27:0;bulk(.42,h,.42,x+Math.cos(a)*s,h/2,z+Math.sin(a)*s,theme.stone[i%4],0,a,0)}lit(.1,.8,.1,x+.2,.5,z+.36,0xff7a2a,0,0,.2);lit(.3,.05,.3,x,.02,z+.5,0xffb04a,0,.4,0)},
 peak(R,x,z){for(let i=0;i<5;i++){const a=i*1.257+R(),h=.9+R()*1.3,s=i?.25:0;(i%2?lit:bulk)(.36,h,.36,x+Math.cos(a)*s,h*.46,z+Math.sin(a)*s,i%2?0x8fd4f4:theme.stone[i%4],Math.sin(a)*.14,a,-Math.cos(a)*.14)}bulk(.8,.14,.8,x,.05,z,0xf2f8ff,0,.4,0)}};
// lily pads, floating embers and thin ice on the pools
const LAIR_POOL={
 mire(R,x,z){if(R()<.4){const s=.34+R()*.3;bulk(s,.03,s,x+R()*.4-.2,-.13,z+R()*.4-.2,[0x4f9a50,0x3f7a44][R()*2|0],0,R()*3,0);if(R()<.35)lit(.13,.1,.13,x,-.08,z,0xffb0dc,0,R(),0)}},
 keep(R,x,z){if(R()<.3)lit(.07,.07,.07,x+R()*.6-.3,-.08,z+R()*.6-.3,0xf0d0ff,R(),R(),0)},
 deep(R,x,z){if(R()<.55){const s=.3+R()*.4;bulk(s,.05,s*.8,x+R()*.5-.25,-.13,z+R()*.5-.25,0x2a1410,0,R()*3,0)}if(R()<.4)lit(.26,.03,.2,x+R()*.5-.25,-.12,z+R()*.5-.25,0xffe08a,0,R()*3,0)},
 peak(R,x,z){if(R()<.6)bulk(.4+R()*.5,.05,.4+R()*.4,x+R()*.4-.2,-.12,z+R()*.4-.2,[0xe8f6ff,0xc8e8fa][R()*2|0],0,R()*3,0)}};
// ---- who lives there: the same five kinds of enemy, each area with its own ----
const LAIR_FOES=(()=>{
 const rigged=make=>{const g=new THREE.Group(),r=new THREE.Group();g.add(r);make(r);return g},P=(r,w,h,d,x,y,z,c,o=true,rx=0,ry=0,rz=0)=>{const m=part(r,w,h,d,x,y,z,c,o);m.rotation.set(rx,ry,rz);return m},L=(r,w,h,d,x,y,z,c)=>{const m=cube(w,h,d,x,y,z,c,1);r.add(m);return m};
 const toadlet=(s,c,b)=>rigged(r=>{P(r,.62*s,.4*s,.56*s,0,.22*s,0,c);P(r,.5*s,.16*s,.1*s,0,.14*s,.27*s,b,false);P(r,.56*s,.05*s,.05*s,0,.26*s,.29*s,0x2c1a24,false);for(const k of[-1,1]){P(r,.2*s,.2*s,.2*s,k*.17*s,.46*s,.08*s,c);L(r,.12*s,.12*s,.03*s,k*.17*s,.47*s,.19*s,0xffd84a);P(r,.05*s,.1*s,.02*s,k*.17*s,.47*s,.21*s,0x17121f,false);P(r,.2*s,.16*s,.3*s,k*.32*s,.09*s,.02*s,c,true,0,k*.4)}});
 const mask=(s,horn)=>rigged(r=>{const A=0x565862,D=0x33343d,W=0x7a6248;P(r,.6*s,.5*s,.2*s,0,.46*s,0,A);P(r,.46*s,.2*s,.18*s,0,.16*s,.02*s,D);P(r,.2*s,.1*s,.1*s,0,.34*s,.12*s,A);for(const k of[-1,1]){P(r,.28*s,.11*s,.12*s,k*.15*s,.56*s,.1*s,W,true,0,0,k*.3);L(r,.15*s,.09*s,.03*s,k*.15*s,.45*s,.11*s,0xd58bff);P(r,.05*s,.1*s,.04*s,k*.08*s,.24*s,.11*s,0x9a927e,false);if(horn)P(r,.1*s,.26*s,.1*s,k*.3*s,.76*s,0,D,true,0,0,-k*.6)}for(const[x,h]of[[0,.5],[-.14,.34],[.14,.34]])L(r,.14*s,h*s,.13*s,x*s,.5*s,-.165*s,0x9a5cf0)});
 const pup=(s,heads)=>rigged(r=>{const C=0x5c3c3c,H=0xff8a3a;P(r,.36*s,.3*s,.56*s,0,.32*s,-.04*s,C);for(const k of[-1,1])for(const z of[-.2,.16])P(r,.12*s,.2*s,.12*s,k*.13*s,.1*s,z*s,C);L(r,.38*s,.03*s,.05*s,0,.4*s,-.1*s,H);L(r,.38*s,.03*s,.05*s,0,.4*s,-.22*s,H);L(r,.1*s,.24*s,.1*s,0,.52*s,-.34*s,0xffc857);
  for(const k of heads>2?[-1,0,1]:heads>1?[-1,1]:[0]){const x=k*(heads>2?.25:.17)*s,q=new THREE.Group();q.position.set(x,(heads>2&&!k?.6:.5)*s,(heads>2&&!k?.2:.27)*s);q.rotation.y=k*.3;r.add(q);P(q,.29*s,.25*s,.26*s,0,0,0,C);P(q,.18*s,.13*s,.17*s,0,-.06*s,.19*s,0x74504a);P(q,.07*s,.05*s,.04*s,0,-.02*s,.28*s,0x17121f,false);for(const e of[-1,1]){P(q,.08*s,.17*s,.06*s,e*.12*s,.16*s,-.03*s,C,true,0,0,-e*.2);L(q,.07*s,.05*s,.02*s,e*.075*s,.04*s,.135*s,0xffd27a)}}});
 const wisp=(s,c,hot)=>rigged(r=>{const g=(w,h,y,k)=>{const m=gem3(k,w*s,h*s,w*s,0,y*s,0);r.add(m)};g(.36,.78,.42,c);P(r,.36*s,.3*s,.34*s,0,.34*s,0,hot?0x3a2c34:0xe6f2ff);for(const k of[-1,1]){P(r,.07*s,.12*s,.02*s,k*.09*s,.36*s,.18*s,0x17121f,false);r.add(gem3(c,.1*s,.3*s,.1*s,k*.28*s,.44*s,-.04*s))}});
 const golem=s=>rigged(r=>{P(r,.66*s,.5*s,.5*s,0,.38*s,0,0x8fc4e6);P(r,.7*s,.12*s,.54*s,0,.66*s,0,0xf4faff);P(r,.4*s,.26*s,.34*s,0,.8*s,.06*s,0xb8dcf2);for(const k of[-1,1]){L(r,.09*s,.06*s,.02*s,k*.1*s,.82*s,.24*s,0x2f9bff);P(r,.24*s,.4*s,.26*s,k*.42*s,.32*s,.04*s,0x7fb4da);r.add(gem3(0xd6f4ff,.1*s,.36*s,.1*s,k*.3*s,.84*s,-.14*s))}});
 const hum=(o,more)=>{const m=makeHuman(o),u=m.userData;u.wisp&&(u.wisp.visible=false);more(u,m);return m};
 const shoulder=(u,c,g)=>u.arms.forEach((a,i)=>{part(a,.2,.12,.24,(i?1:-1)*.03,.03,0,c);if(g)part(a,.07,.12,.07,(i?1:-1)*.05,.12,0,g)});
 return{small:{toadlet,mask,pup,P,L},
  mire:{slime:()=>toadlet(.85,0x7aa84a,0xd8dca0),big:()=>toadlet(1.45,0x4f7a3a,0xc8c88a),
   zombie:()=>hum({skin:0x86a862,hair:0x3d5a2a,shirt:0x4a4a2e,pants:0x3a3626,shoe:0x2b2418,style:"none",glow:0xd8ff7a,eye:0xd8ff7a},u=>{part(u.head,.5,.12,.5,0,.42,0,0xb0583a);part(u.head,.34,.1,.34,0,.51,0,0xc86a44);for(const[x,z]of[[-.14,.14],[.12,.1],[.02,-.14]])part(u.head,.08,.03,.08,x,.565,z,0xf0e6c8,false);shoulder(u,0x5c8a3a)}),
   archer:()=>hum({skin:0x9ab870,hair:0x2a3a22,shirt:0x6a7a3a,pants:0x3a3626,shoe:0x2b2418,style:"hood",glow:0xd8ff7a,eye:0xffd84a,weapon:"bow"},u=>{for(const[x,h]of[[-.08,.4],[.02,.52],[.1,.36]])part(u.body,.03,h,.03,x,.62,-.2,0x7aa04a,false)})},
  keep:{slime:()=>mask(.8),big:()=>mask(1.3,true),
   zombie:()=>hum({skin:0x1b1624,hair:0x1b1624,shirt:0x565862,pants:0x3a3b46,shoe:0x33343d,style:"none",glow:0xc77dff,eye:0xd58bff},u=>{const A=0x565862;part(u.head,.46,.39,.42,0,.206,-.03,A);part(u.head,.4,.09,.06,0,.17,.2,0x120e1a,false);for(const k of[-1,1])u.head.add(cube(.09,.05,.02,k*.09,.17,.235,0xd58bff,1));part(u.head,.07,.42,.1,0,.32,.02,0x7a6248);u.mouth.visible=false;for(const b of u.brows)b.visible=false;shoulder(u,A,0x7a6248);part(u.body,.4,.08,.34,0,.28,0,0x7a6248)}),
   archer:()=>hum({skin:0x1b1624,hair:0x1b1624,shirt:0x4a2378,pants:0x33343d,shoe:0x33343d,style:"hood",glow:0xc77dff,eye:0xd58bff,weapon:"bow"},u=>{part(u.head,.34,.3,.05,0,.17,.2,0x565862);for(const k of[-1,1])u.head.add(cube(.1,.05,.02,k*.08,.2,.232,0xd58bff,1));shoulder(u,0x565862);u.mouth.visible=false})},
  deep:{slime:()=>pup(.95,1),big:()=>pup(1.55,2),
   zombie:()=>hum({skin:0x4a3236,hair:0x1c1418,shirt:0x5a3a38,pants:0x241a1e,shoe:0x1c1418,style:"none",glow:0xff8a3a,eye:0xffb04a},u=>{for(const[x,y,h,r]of[[-.08,.4,.22,.4],[.07,.34,.2,-.5],[0,.46,.14,1.1]]){const m=cube(.035,h,.02,x,y,.15,0xff7a2a,1);m.rotation.z=r;u.body.add(m)}for(const k of[-1,1])part(u.head,.1,.24,.1,k*.17,.44,0,0xd8c8b0).rotation.z=-k*.4;u.arms.forEach(a=>a.add(cube(.19,.05,.19,0,-.16,0,0xff7a2a,1)))}),
   archer:()=>hum({skin:0x3a2c30,hair:0x1c1418,shirt:0x7a2a1c,pants:0x241a1e,shoe:0x1c1418,style:"hood",glow:0xff8a3a,eye:0xffd27a,weapon:"bow"},u=>{shoulder(u,0x4a3434,0xd8c8b0);part(u.body,.34,.05,.34,0,.27,0,0xd8c8b0)})},
  peak:{slime:R=>luck()<.5?wisp(.95,0x9fe4ff,false):wisp(.95,0xff7a4a,true),big:()=>golem(1.15),
   zombie:()=>hum({skin:0xa8c8e4,hair:0xf2f8ff,shirt:0x5a6a8a,pants:0x3a4660,shoe:0x2c3448,style:"short",glow:0x9fe4ff,eye:0x5fd0ff},u=>{part(u.body,.44,.14,.36,0,.5,0,0xf2f8ff);part(u.head,.3,.18,.1,0,.04,.2,0xf2f8ff);for(const k of[-1,1])u.head.add(gem3(0xc8f0ff,.08,.3,.08,k*.16,.5,0));shoulder(u,0xf2f8ff)}),
   archer:()=>hum({skin:0x2c2836,hair:0x1c1826,shirt:0x3a3446,pants:0x231e2c,shoe:0x1c1826,style:"hood",glow:0xff7a4a,eye:0xff5a3a,weapon:"bow"},u=>{for(const k of[-1,1])part(u.head,.09,.28,.09,k*.17,.46,-.02,0x8b8092).rotation.z=-k*.35;shoulder(u,0x4a4256,0xff7a4a)})}}})();
// ---- small ones that follow you home ----
const LAIR_PETS=(()=>{
 // walks with a hop, bobs when it waits, and has the same tricks as any other pet
 const alive=(m,o={})=>{const r=m.children[0];Object.assign(m.userData,{t:Math.random()*9,rig:r,critter(u,dt,walk){const t=u.t;let y=o.fly?.34+.07*Math.sin(t*3):walk?Math.abs(Math.sin(t*(o.step||9)))*.12:0,sy=walk&&!o.fly?1+.1*Math.sin(t*(o.step||9)*2):1+.025*Math.sin(t*2.4),ry=0,rz=0;
   if(u.act){u.at+=dt;const k=u.at,h=Math.abs(Math.sin(k*8));if(u.act==="spin"||u.act==="wiggle")rz=Math.sin(k*16)*.16;if(u.act==="hop"||u.act==="dance"){y+=h*.24;sy*=.92+.16*h}if(u.act==="dance")ry=Math.sin(k*4)*.7;if(k>(u.act==="dance"?2.4:1.1)&&!walk)u.act=null}
   r.position.y=y;r.scale.set(1/Math.sqrt(sy),sy,1/Math.sqrt(sy));r.rotation.set(0,ry,rz);if(o.more)o.more(t,walk)}});return m};
 const drake=ash=>{const g=new THREE.Group(),r=new THREE.Group(),{P,L}=LAIR_FOES.small,C=ash?0x3a3546:0xe3ebf5,B=ash?0x7a2a35:0x8fb4d8,W=ash?0x8f2234:0x5d9fe0,H=ash?0x8b8092:0x9fdcff,E=ash?0xff3a3a:0x2f9bff;g.add(r);
  P(r,.34,.3,.44,0,.28,0,C);P(r,.24,.2,.1,0,.26,.2,B,false);for(const k of[-1,1])for(const z of[-.13,.15])P(r,.11,.16,.13,k*.13,.08,z,C);P(r,.18,.15,.22,0,.27,-.3,C);P(r,.11,.1,.2,0,.3,-.47,C);r.add(gem3(ash?0xff7a2a:0x9fe4ff,.09,.18,.09,0,.4,-.58));
  const q=new THREE.Group();q.position.set(0,.6,.2);r.add(q);P(q,.34,.3,.3,0,0,0,C);P(q,.22,.15,.18,0,-.06,.2,C);P(q,.2,.05,.16,0,-.13,.2,B,false);for(const k of[-1,1]){L(q,.08,.09,.03,k*.1,.03,.15,E);L(q,.03,.03,.01,k*.09,.05,.17,0xffffff);P(q,.07,.17,.07,k*.12,.2,-.09,H,true,-.5,0,-k*.25);P(q,.12,.05,.05,k*.1,.1,.14,C,true,0,0,k*.35)}
  const wings=[-1,1].map(k=>{const w=new THREE.Group();w.position.set(k*.15,.42,-.04);r.add(w);P(w,.34,.05,.07,k*.17,.06,.05,C);P(w,.32,.03,.24,k*.17,.04,-.08,W);return w});for(let i=0;i<3;i++)P(r,.05,.09,.07,0,.46-i*.03,.06-i*.13,H,false);
  g.scale.setScalar(.85);return alive(g,{more(t,walk){wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.45+Math.sin(t*(walk?16:3))*(walk?.5:.12)))}})};
 return{
  gulp:{name:"Little Gulp",from:"Old Gullet",make(){const m=LAIR_FOES.small.toadlet(.82,0x6f8f3c,0xe6d9a2),r=m.children[0],{P,L}=LAIR_FOES.small;P(r,.04,.3,.04,0,.58,-.14,0x3a3842);P(r,.04,.04,.24,0,.72,-.03,0x3a3842);L(r,.1,.12,.1,0,.63,.1,0xffc857);return alive(m,{step:6})}},
  frown:{name:"Little Frown",from:"The Scowl",make(){const m=LAIR_FOES.small.mask(.72,true);return alive(m,{fly:true})}},
  ember:{name:"Ember",from:"Cerberus",make(){const m=LAIR_FOES.small.pup(.8,3);return alive(m,{step:11})}},
  rime:{name:"Rimeling",from:"Rime and Ash",make:()=>drake(false)},ash:{name:"Ashling",from:"Rime and Ash",make:()=>drake(true)}}})();
