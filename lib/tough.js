// How hard things hit, and how much of it your armor takes. Every dungeon has its own strength, each step up in difficulty adds to it, and big enemies, champions and bosses hit harder than small ones.
// It is the armor's quality that counts, not only that there is some: a full set of the wrong kind still gets you flattened deep down
"use strict";
window.TOUGH=(()=>{const{min,max,round}=Math;
// what an ordinary enemy takes off someone with no armor, in health points
const BITE={ruins:26,crypt:225,mire:48,keep:118,forge:130,deep:155,peak:190},BOSS=1.6;
// how much of the whole each piece is, and how good each tier is. A perfect set stops MOST of a hit
const PART={hat:.2,chest:.35,pants:.25,boots:.2},GOOD=[0,.3,.7,1],MOST=.78;
const key=t=>Object.keys(DUNGEONS).find(k=>DUNGEONS[k]===t)||"ruins",tier=set=>SETS[set]?SETS[set].tier||1:0;
// the best set of a style keeps getting better as you do, since there is nothing above it to change to: leather goes a long way on a master archer
const best=st=>max(...Object.values(SETS).filter(s=>s.style===st).map(s=>s.tier||1));
function worth(set,mine=true){const s=SETS[set];if(!s)return 0;const t=tier(set),lv=xp[s.style==="any"?bestSkill():s.style];let q=GOOD[t];if(mine&&t<3&&lv!==undefined&&t===best(s.style))q+=(t===1?.5:.24)*max(0,min(1,(levelOf(lv)-TIER_LEVEL[t])/(CAP-TIER_LEVEL[t])));return q}
const rating=()=>Object.keys(PART).reduce((a,k)=>a+PART[k]*worth(gear.worn[k]),0),blocks=()=>1-(1-MOST*rating())*(1-AMULET.guard()),raw=(t=theme,d=tierOn)=>BITE[key(t)]*tierHurt(d);
// which enemy is doing it. Shots and things on the floor count as an ordinary one
let by=null;const from=f=>{by=!f?null:f.type==="boss"?BOSS:min(1.4,max(.75,.55+.055*(f.spec?f.spec.hp:8)))*(f.champ?1.3:1)};
const now=()=>by??(cur&&cur.type==="boss"?BOSS:1),hit=(k=now())=>max(.15,raw()*k*(1-blocks())*ALCH.guard()/HP);
// for the board at a dungeon's door: what a hit there would take off you
// whether you would still stand after three hits from an ordinary enemy in there
const ready=k=>raw(DUNGEONS[k],1)*(1-blocks())*3<hearts()*HP;
function say_(k,d=1){const n=round(raw(DUNGEONS[k],d)*(1-blocks())),b=round(n*BOSS),h=round(hearts()*HP);return"With your armor a hit in there takes about "+n+" of your "+h+" health"+(n>=h?". A single one will drop you: you need better armor.":b>=h?", and the boss can drop you with a single hit.":", and one from the boss about "+b+".")}
const piece=(slot,set)=>PART[slot]?round(MOST*PART[slot]*worth(set)*100):0;
return{ready,hit,from,now,blocks,rating,raw,say:say_,piece,BITE,BOSS}})();
