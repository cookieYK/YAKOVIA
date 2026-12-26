// Boss trophies: a head on a board for your homestead. Each boss gives up one, and its mount grows finer with every few wins
"use strict";
window.TROPHY=(()=>{const{min,max}=Math,LIST=["ruins","mire","keep","deep","peak"],NAME={ruins:"Big Fella trophy",mire:"Old Gullet trophy",keep:"The Scowl trophy",deep:"Cerberus trophy",peak:"Rime and Ash trophy"};
const STEPS=[1,5,10,25,50],RANK=["Wooden","Bronze","Silver","Gold","Crystal"],HUE=["#c08a55","#d9945a","#c4d0ea","#ffc857","#62dcf2"],ODDS=.2,SURE=10;
const idOf=k=>"tr_"+k,of_=id=>typeof id==="string"&&id.startsWith("tr_")?id.slice(3):"",wins=k=>(VISIT.on?VISIT.wins:FAME.clears())[k]||0;
const tier=k=>{const n=max(1,wins(k));let t=0;while(t<4&&n>=STEPS[t+1])t++;return t};
const have=k=>!!(bank[idOf(k)]||pack[idOf(k)]||(h=>h&&h.items.some(i=>i.k===idOf(k)))(VISIT.mine()));
// ---------- the drop ----------
// one from each boss: by luck, or for certain once you have beaten it ten times
function drop(){const k=dest;if(!LIST.includes(k)||have(k))return null;if(wins(k)+1<SURE&&Math.random()>=min(.6,ODDS*tierOdds(tierOn)))return null;const id=idOf(k);bank[id]=(bank[id]||0)+1;haul.trophy=id;return[NAME[k],"Trophy for your home"]}
// another win: has its mount gone up a step?
function won(k){if(!LIST.includes(k)||!have(k)||haul&&haul.trophy)return;const n=wins(k),t=STEPS.indexOf(n);if(t>0)toast(NAME[k],RANK[t]+" mount after "+n+" wins",HUE[t])}
// ---------- the shapes ----------
const FRAME=[[0x7a4b2c,0x5a3a2a,0x9c6b3f],[0xb0703a,0x5a3a2a,0xd9945a],[0x9aa8c8,0x3d3f5c,0xdfe8fb],[0xd99a2e,0x4a2a4a,0xffd878],[0x3fb4d8,0x2a2f63,0xb8f4ff]];
const HEAD={
 ruins(b,g){const S=0x7fa86c,D=0x5f8850,H=0x231c2c;b(.56,.46,.34,0,0,.2,S);b(.44,.16,.36,0,-.24,.21,D);b(.6,.12,.12,0,.13,.36,D);for(const s of[-1,1]){b(.12,.09,.04,s*.14,.02,.38,g,1);b(.12,.18,.12,s*.33,.02,.16,S);b(.07,.12,.06,s*.13,-.15,.4,0xf4ecd8)}b(.14,.1,.1,0,-.06,.4,D);b(.34,.05,.03,0,-.22,.4,0x3a1f2a);b(.14,.2,.34,0,.32,.18,H);b(.12,.12,.2,0,.44,.12,H)},
 mire(b,g){const S=0x5f8a3e,D=0x47702f,Y=0xd8d29a;b(.72,.34,.4,0,-.02,.22,S);b(.62,.14,.42,0,-.2,.23,Y);b(.74,.05,.42,0,-.11,.235,0x2c2a18);for(const s of[-1,1]){b(.24,.24,.24,s*.22,.22,.2,S);b(.15,.14,.04,s*.22,.23,.33,g,1);b(.05,.12,.03,s*.22,.23,.355,0x17121f);b(.12,.05,.1,s*.3,.06,.38,D)}b(.12,.06,.1,0,.18,.3,D);b(.1,.05,.12,.05,-.02,.42,D);b(.16,.05,.1,.12,-.13,.45,0xe0607a)},
 keep(b,g){const A=0x6a6d7a,D=0x3d3f4c,W=0xb58a4a;b(.6,.5,.2,0,.06,.14,A);b(.44,.22,.18,0,-.26,.15,D);b(.18,.3,.12,0,-.04,.26,A);for(const s of[-1,1]){b(.26,.1,.12,s*.17,.2,.24,W);b(.17,.1,.04,s*.16,.08,.25,g,1);b(.1,.34,.12,s*.34,.24,.1,D);b(.06,.1,.05,s*.1,-.28,.25,0xe8e0cc)}b(.24,.05,.05,0,-.2,.25,0x17121f);b(.12,.16,.1,0,.36,.14,W)},
 deep(b,g){const one=(x,y,z,s,ry)=>{const C=0x5c3c3c,M=0x7c5850,c=Math.cos(ry),q=Math.sin(ry),p=(w,h,d,X,Y,Z,col,l)=>b(w*s,h*s,d*s,x+(X*c+Z*q)*s,y+Y*s,z+(-X*q+Z*c)*s,col,l,ry);p(.4,.36,.34,0,0,.1,C);p(.24,.18,.26,0,-.07,.34,M);p(.1,.07,.05,0,0,.49,0x17121f);p(.22,.05,.22,0,-.19,.33,0x3a2424);for(const e of[-1,1]){p(.1,.07,.03,e*.1,.07,.28,g,1);p(.1,.22,.08,e*.15,.24,.05,C);p(.04,.07,.03,e*.07,-.15,.44,0xf4ecd8)}p(.2,.05,.1,0,.15,.24,0x3a2424)};one(-.29,-.06,.06,.78,-.45);one(.29,-.06,.06,.78,.45);one(0,.12,.14,1,0);b(.5,.07,.12,0,-.26,.12,0xffc857)},
 peak(b){const one=(x,C,B,H,E,ry)=>{const c=Math.cos(ry),q=Math.sin(ry),p=(w,h,d,X,Y,Z,col,l)=>b(w,h,d,x+X*c+Z*q,Y,.02-X*q+Z*c,col,l,ry);p(.3,.28,.3,0,.04,.16,C);p(.2,.14,.24,0,-.03,.4,C);p(.18,.05,.22,0,-.14,.37,B);p(.24,.24,.2,0,-.2,.06,B);for(const e of[-1,1]){p(.09,.07,.04,e*.1,.09,.31,E,1);p(.07,.24,.07,e*.12,.26,.08,H);p(.05,.14,.05,e*.15,.42,.02,H);p(.04,.05,.03,e*.06,-.1,.5,0xffffff)}p(.06,.1,.16,0,.22,.14,H)};one(-.23,0xe3ebf5,0x8fb4d8,0x9fdcff,0x2f9bff,-.32);one(.23,0x3a3546,0x7a2a35,0x8b8092,0xff3a3a,.32)}};
const EYE={ruins:0xffc857,mire:0xffd84a,keep:0xd58bff,deep:0xffa040,peak:0xffffff};
// b draws one box. it: {tier, hung}. Hung, it sits flat on the wall behind; otherwise it stands on a post of its own
function shape(k,it,b){const t=it&&it.tier||0,hung=!!(it&&it.hung),[A,I,L]=FRAME[t],y=hung?it.high?1.98:.8:1.02,z=hung?-.45:-.12,p=(w,h,d,X,Y,Z,c,l,r)=>b(w,h,d,X,y+Y,z+Z,c,l,r),C=[0,0,0x4f6bb0,0xb8402a,0x4a3aa0][t];
 if(!hung){b(.62,.1,.5,0,.05,0,I);b(.48,.08,.38,0,.13,0,A);b(.16,.6,.14,0,.44,-.1,0x5a3a2a);if(t>1)b(.22,.08,.2,0,.42,-.1,L)}
 p(.88,.62,.08,0,.02,0,A);p(.7,.86,.075,0,0,0,A);p(.46,.98,.07,0,-.02,0,A);p(.76,.54,.03,0,.02,.045,I);p(.58,.74,.03,0,0,.043,I);
 if(t>0){for(const s of[-1,1])for(const v of[-1,1])p(.1,.1,.06,s*.38,.02+v*.26,.05,L);p(.2,.08,.06,0,-.42,.05,L)}
 if(t>1)for(const s of[-1,1]){p(.14,.4,.03,s*.36,-.42,-.01,C);p(.05,.1,.03,s*.32,-.66,-.01,C)}
 if(t>2){p(.34,.09,.08,0,.5,.02,L);for(const x of[-.13,0,.13])p(.07,x?.1:.15,.07,x,x?.59:.61,.02,L);for(const s of[-1,1]){p(.08,.06,.12,s*.5,0,.08,L);p(.07,.14,.07,s*.5,.1,.11,0xf1e6d0);p(.08,.11,.08,s*.5,.23,.11,0xffc857,1)}}
 if(t>3)for(const s of[-1,1])for(const[x,h,o]of[[.24,.34,.54],[.36,.24,.44],[.47,.17,.33]])p(.09,h,.07,s*x,o+.02,-.01,0x8ff0ff,1);
 HEAD[k]((w,h,d,X,Y,Z,c,l,r)=>p(w,h,d,X,Y,Z+.03,c,l,r),EYE[k])}
// is there a wall right behind this square? r: which way it faces
const WALLS=["wall","stonewall","window"],behind=(x,y,r)=>[x-[0,1,0,-1][r%4],y-[1,0,-1,0][r%4]];
const hungAt=(x,y,r)=>{if(indoors())return HOUSE.hangs(x,y,r);const w=itemAt(...behind(x,y,r),1);return!!w&&WALLS.includes(w.k)};
// turn it to face away from whichever wall it is next to
const turnTo=(x,y,r)=>hungAt(x,y,r)?r:[0,1,2,3].find(q=>hungAt(x,y,q))??r;
const state=(k,x,y,r)=>({tier:tier(k),hung:hungAt(x,y,r)});
function model(k,t=0){const g=new THREE.Group();shape(k,{tier:t,hung:true},(w,h,d,x,y,z,c,l,ry=0)=>{const m=cube(w,h,d,x,y,z,c,l);m.rotation.y=ry;g.add(m)});return g}
const label=k=>{const n=wins(k),bt=VISIT.on?0:(stat.btime||{})[k],t=tier(k);return[NAME[k],RANK[t]+" mount. Beaten "+n+(n===1?" time":" times")+(bt?", fastest "+LOG.time(bt):"")]};
const about=id=>of_(id)?"Put it up at your homestead: build it next to a wall and it hangs there. Its mount gets finer at 5, 10, 25 and 50 wins.":"";
return{LIST,NAME,STEPS,RANK,idOf,of:of_,tier,have,drop,won,shape,hungAt,turnTo,state,model,label,about,wins}})();
