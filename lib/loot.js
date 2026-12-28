// What lies on the ground when others are around. Two kinds:
//  - something a player put down: there is one of it, and whoever picks it up has it
//  - what a chest or an enemy leaves behind in a shared dungeon: everyone sees the same thing, and everyone can take their own
// One game keeps each single item and decides who gets it, so it can never be picked up twice: the one that put it down, or if that player is gone, the first in line
"use strict";
window.LOOT=(()=>{const all=new Map(),gone=new Set(),chests=new Map(),MOST=140;
const newId=()=>"i"+Array.from({length:9},()=>"abcdefghijkmnpqrstuvwxyz23456789"[Math.random()*32|0]).join("");
const on=()=>!!(net&&net.id),r2_=v=>Math.round(v*100)/100;
const here=()=>playing?run&&cur?run.id+":"+cur.i:"":lobby&&!titled&&!atHouse()?floorKey():"",inRun=p=>/:/.test(p);
const off=()=>!playing&&lobby&&OFF[lobby.place]||[0,0];
const good=k=>typeof k==="string"&&k.length<30&&(isGear(k)?!stoneOf(k)&&(k.startsWith("weapon:")?ALL_ARMS.includes(valOf(k)):slotOf(k)==="cape"?Object.hasOwn(CAPES,valOf(k)):slotOf(k)==="amulet"?AMULET.has(valOf(k)):isPiece(valOf(k),slotOf(k))&&Object.hasOwn(SLOTS,slotOf(k))):ITEMS.some(i=>i[0]===k)||Object.hasOwn(HUES,k));
function send(list){if(!on())return;for(let i=0;i<list.length;i+=10)tell(net,JSON.stringify({t:"s",s:{g:list.slice(i,i+10)}}))}
const row=it=>["d",it.place,it.id,it.k,it.n,r2_(it.x),r2_(it.z),it.all?1:0];
// ---------- putting things down ----------
function laid(d,n){const place=here();if(!place||!on())return;const[ox,oz]=off(),p=d.m.position,it={id:newId(),place,k:d.kind,n,x:p.x+ox,z:p.z+oz,by:net.id,mine:true};d.id=it.id;if(d.ref){d.ref.id=it.id;saveFloor()}all.set(it.id,it);send([row(it)])}
// an enemy left something good: the player whose game runs the room rolls for it, and it is there for everyone
const rolls=()=>!run||role!==2;
function left(k,x,z){drop(k,x,z);SHINE.fresh(k,x,z);const place=here();if(!place||!on()||!run)return;const d=drops[drops.length-1],p=d.m.position,it={id:newId().replace(/^i/,"e"),place,k,n:1,x:p.x,z:p.z,by:net.id,all:true};d.id=it.id;d.all=true;all.set(it.id,it);send([row(it)])}
function show(it){if(drops.some(d=>d.id===it.id))return;const[ox,oz]=off();drop(it.k,it.x-ox,it.z-oz);const d=drops[drops.length-1],p=d.m.position;if(!playing){p.x=it.x-ox;p.z=it.z-oz}Object.assign(d,{n:it.n,id:it.id,all:!!it.all,own:!it.all});return d}
// you have come somewhere: show what is lying there
function arrive(){const p=here();if(!p)return;for(const it of all.values())if(it.place===p&&!gone.has(it.id))show(it)}
function remove(id){for(const l of new Set([drops,...(playing?rooms.map(r=>r.drops):[])]))if(l)for(let i=l.length-1;i>=0;i--)if(l[i].id===id){const d=l[i];if(d.m.parent)d.m.parent.remove(d.m);l.splice(i,1);return d}return null}
const unlay=id=>{for(const k in floor_){const l=floor_[k],i=l.findIndex(r=>r.id===id);if(i>=0){l.splice(i,1);saveFloor();return}}};
// ---------- picking them up ----------
function keeper(it){const ids=(inRun(it.place)?mates().map(q=>q.id):[...net.peers.keys()]).concat(net.id);return ids.includes(it.by)?it.by:ids.sort()[0]}
// true: it is yours, take it now. false: asked, and the answer is on its way
function claim(d){const it=all.get(d.id);if(!it||!on()){gone.add(d.id);return true}const k=keeper(it);if(k===net.id){all.delete(d.id);gone.add(d.id);send([["x",d.id,net.id]]);return true}
 const now=performance.now();if(d.ask&&now-d.ask<900)return false;d.ask=now;send([["q",d.id]]);return false}
const took=d=>{if(d.id)gone.add(d.id)};
// what you carried when you went in is what you get back if you leave early, so a gift has to change that too
function gave(k,n,plus){const b=runFrom;if(!b||!playing)return;if(isGear(k)){const o=ownKey(k),v=(+b.owned[o]||0)+(plus?1:-1);if(plus)b.pack[k]=(b.pack[k]||0)+1;else if(b.pack[k]>1)b.pack[k]--;else delete b.pack[k];if(v>0)b.owned[o]=v;else{delete b.owned[o];if(b.worn[slotOf(k)]===valOf(k)&&!(b.soul||{})[ownKey(k)])delete b.worn[slotOf(k)]}}else{const v=Math.max(0,(b.pack[k]||0)+(plus?n:-n));if(v)b.pack[k]=v;else delete b.pack[k]}}
const called=(k,n)=>nameOf(k).toLowerCase()+(n>1?" x"+n:"");
function goes(it,who,q){all.delete(it.id);gone.add(it.id);const d=remove(it.id);if(it.mine)unlay(it.id);
 if(who===net.id){if(d)d.ref=null;const e=d||{kind:it.k,n:it.n};gave(it.k,it.n,true);takeBack(e);pickSound(it.k)}else if(d){const p=d.m.position;spark(p.x,p.z,hueOf(it.k),.35)}
 if(it.mine&&who!==net.id){gave(it.k,it.n,false);say((q?q.name:"Someone")+" picked up your "+called(it.k,it.n))}}
// ---------- hearing about it ----------
function hear(q,list){for(const e of list.slice(0,12)){if(!Array.isArray(e))continue;const[k,a]=e;
  if(k==="d"){const[,place,id,kind,n,x,z,every]=e;if(typeof place!=="string"||place.length>24||typeof id!=="string"||!/^[ie][a-z0-9]{9}$/.test(id)||gone.has(id)||!good(kind)||!every&&!isGear(kind)&&!ITEMS.some(i=>i[0]===kind)||!Number.isInteger(n)||n<1||n>9999||!num(x,z)||Math.abs(x)>400||Math.abs(z)>400)continue;
   if(inRun(place)?!run||!place.startsWith(run.id+":")||Math.abs(x)>9||Math.abs(z)>9:!["land","bank","shop"].includes(place)||every)continue;
   const old=all.get(id);if(old){if(!old.mine)old.by=q.id;continue}let mine=0;for(const it of all.values())if(it.by===q.id)mine++;if(mine>=60||all.size>=MOST)continue;
   const it={id,place,k:kind,n:isGear(kind)?1:n,x,z,by:q.id,all:!!every};all.set(id,it);if(place===here()&&!fallen){const d=show(it),p=P.m.position;if(d&&Math.hypot(d.m.position.x-p.x,d.m.position.z-p.z)<9){spark(d.m.position.x,d.m.position.z,hueOf(kind),.35);if(every&&performance.now()-(q.greet||0)>2500)SHINE.fresh(kind,d.m.position.x,d.m.position.z);if(!every&&!old&&performance.now()-(q.greet||0)>1500)say(q.name+" dropped "+called(kind,it.n))}}}
  else if(k==="q"){const it=all.get(a);if(it&&!it.all&&keeper(it)===net.id){send([["x",a,q.id]]);goes(it,q.id,q)}else if(!it&&typeof a==="string"&&gone.has(a)&&!drops.some(d=>d.id===a))send([["x",a,""]])}
  else if(k==="x"){const it=all.get(a);if(it&&!it.all)goes(it,e[2],net.peers.get(e[2]));else if(typeof a==="string"&&gone.has(a)===false){const d=remove(a);if(d)gone.add(a)}}
  else if(k==="o"){const m=typeof a==="string"&&/^([A-Za-z0-9]+):(\d{1,3})$/.exec(a);if(!m||!run||m[1]!==run.id||!Array.isArray(e[2])||e[2].length>14)continue;const list=e[2].filter(v=>Array.isArray(v)&&good(v[0])&&Number.isInteger(v[1])&&v[1]>0&&v[1]<400);chestOpen(rooms[+m[2]],a,list,q)}}}
// ---------- chests ----------
const idsOf=(r,list)=>list.map((_,i)=>"c"+r.i+"."+i);
function opened(r,list){if(!run||!on())return;const place=run.id+":"+r.i;chests.set(place,list);send([["o",place,list]])}
function chestOpen(r,place,list,q){if(!r||r.type!=="chest")return;const c=r.chest;chests.set(place,list);if(!c){if(!r.late){r.late=list;r.opened=true}else return}
 else if(c.open){if(c.t<.5&&q.id<net.id&&r===cur)c.list=list,c.ids=idsOf(r,list);return}else HOARD.open(r,list,idsOf(r,list));
 if(r===cur)say(q.name+" opened "+HOARD.GRADE[r.grade].name.replace(/^./,c=>(/[AI]/.test(c)?"an ":"a ")+c.toLowerCase()));else if(performance.now()-(q.greet||0)>2500)toast(q.name+" opened a chest",HOARD.GRADE[r.grade].name+". Your share is waiting there","#"+HOARD.GRADE[r.grade].hue.toString(16).padStart(6,"0"))}
// ---------- coming and going ----------
let greetT=0;
// someone new is here: tell them what is lying about. In a dungeon everyone tells, in case the one who knew has left
function greet(){clearTimeout(greetT);greetT=setTimeout(()=>{if(!on())return;send([...[...all.values()].filter(it=>it.mine||inRun(it.place)&&run&&it.place.startsWith(run.id)).map(row)]);if(run)for(const[p,l]of chests)if(p.startsWith(run.id))send([["o",p,l]])},500)}
// you are connected again, maybe under another number
function hello(){for(const[k,it]of all)if(!it.mine&&!inRun(it.place)){all.delete(k);remove(k)}for(const k of["land","bank","shop"])for(const r of floor_[k]||[])if(r.id&&!all.has(r.id))all.set(r.id,{id:r.id,place:k,k:r.k,n:r.n,x:r.x,z:r.z,mine:true});for(const it of all.values())if(it.mine)it.by=net.id;greet()}
// they left, and what they had put down outside goes with them
function bye(id){for(const[k,it]of all)if(!it.mine&&!inRun(it.place)&&(!id||it.by===id)){all.delete(k);remove(k)}}
function begin(){for(const[k,it]of all)if(inRun(it.place))all.delete(k);for(const k of[...gone])if(k[0]==="c")gone.delete(k);chests.clear()}
return{good,all,gone,laid,left,rolls,arrive,claim,took,hear,opened,greet,hello,bye,begin,idsOf,gave}})();
