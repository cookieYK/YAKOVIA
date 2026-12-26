// Titles: a line under your name that others see too. Each one is earned by something you did, mostly the challenges in the boss log.
// Which ones you have is worked out from your character, so nothing can be lost; stat.titles only remembers which you were told about, stat.title is the one you wear
"use strict";
window.TITLES=(()=>{const{min,max,floor}=Math;
const HUE=["#e0a06a","#c9d4ee","#ffd04a","#7fe6f8"],GRADE=["Bronze","Silver","Gold","Crystal"];
const open=()=>Object.keys(DUNGEONS).filter(k=>open_(k)),did=(k,d)=>+!!(stat.deed||{})[k+"."+d],sum=o=>Object.values(o||{}).reduce((a,v)=>a+(+v||0),0),n=k=>+stat[k]||0,fish=k=>+(stat.fishes||{})[k]||0;
const lv=k=>levelOf(k==="craft"?craftXp:xp[k]),places=()=>[...seenPlaces].filter(k=>PLACES[k]).length,one=v=>[v?1:0,1];
const wins=k=>[LOG.kills(k),25];
// id: [name, grade, what it takes, how far you are, dungeon it belongs to]
const T={
 delver:["Delver",0,"Clear 5 dungeons",()=>[sum(FAME.clears()),5]],
 wanderer:["Wanderer",0,"Find 10 places in the wilds",()=>[places(),10]],
 handy:["Handy",0,"Finish 10 bounties",()=>[n("jobs"),10]],
 lumber:["Lumberjack",0,"Woodcutting 15",()=>[lv("wood"),15]],
 prospect:["Prospector",0,"Mining 15",()=>[lv("mine"),15]],
 angler:["Angler",0,"Fishing 15",()=>[lv("fish"),15]],
 alchemist:["Alchemist",0,"Alchemy 15",()=>[lv("alch"),15]],
 artisan:["Artisan",0,"Crafting 15",()=>[lv("craft"),15]],
 nightfish:["Night Fisher",1,"Catch 5 moonfin",()=>[fish("moonfin"),5]],
 lifesaver:["Lifesaver",1,"Help friends up 10 times",()=>[n("helped"),10]],
 treasure:["Treasure Hunter",1,"Open 50 chests",()=>[n("chests"),50]],
 untouched:["Untouched",1,"Beat any boss without being hit",()=>one(open().some(k=>did(k,"clean")))],
 sober:["Never Thirsty",1,"Beat every boss without a potion",()=>[open().filter(k=>did(k,"dry")).length,open().length]],
 keeper:["Beast Keeper",1,"Have 3 pets",()=>[Object.keys(PETS).filter(k=>pets.owned[k]).length,3]],
 landlord:["Landlord",2,"Beat The Big Fella 25 times",()=>wins("ruins"),"ruins"],
 mire:["Mire Warden",2,"Beat Old Gullet 25 times",()=>wins("mire"),"mire"],
 keep:["Lord of the Castle",2,"Beat The Scowl 25 times",()=>wins("keep"),"keep"],
 hounds:["Houndmaster",2,"Beat Cerberus 25 times",()=>wins("deep"),"deep"],
 wyrm:["Wyrm Hunter",2,"Beat the two dragons 25 times",()=>wins("peak"),"peak"],
 knuckle:["Bare Knuckle",2,"Beat The Big Fella with only your fists",()=>one(did("ruins","bare")),"ruins"],
 witch:["Bog Witch",2,"Beat Old Gullet with magic alone",()=>one(did("mire","magic")),"mire"],
 gallery:["Dead Eye",2,"Beat The Scowl with range alone",()=>one(did("keep","range")),"keep"],
 fireproof:["Fireproof",2,"Never be hit by Cerberus's fire or beam",()=>one(did("deep","fire")),"deep"],
 bounty:["Bounty Hunter",2,"Finish 50 bounties",()=>[n("jobs"),50]],
 giant:["Giant Slayer",2,"Beat 100 champions",()=>[n("champs"),100]],
 pathfinder:["Pathfinder",2,"Find every place in the wilds",()=>[places(),Object.keys(PLACES).length]],
 homestead:["Homesteader",2,"Finish your house",()=>[HOUSE.stage(),HOUSE.STAGE.length-1]],
 blade:["Blademaster",3,"Strength 40",()=>[lv("melee"),40]],
 sharp:["Sharpshooter",3,"Range 40",()=>[lv("range"),40]],
 mage:["Archmage",3,"Magic 40",()=>[lv("magic"),40]],
 swift:["Swift as Wind",3,"Earn the fastest time challenge on 3 bosses",()=>[open().filter(k=>did(k,"t2")).length,3]],
 untouchable:["Untouchable",3,"Beat every boss without being hit",()=>[open().filter(k=>did(k,"clean")).length,open().length]],
 fearless:["Fearless",3,"Win on difficulty 10",()=>[max(0,...open().map(FAME.best)),10]],
 collector:["Collector",3,"Find every item only bosses drop",()=>{const l=open().flatMap(k=>LOG.drops(k)[0]);return[l.filter(LOG.has).length,l.length]}],
 legend:["Legend",3,"Total level 100",()=>[total(),100]]};
const ok=id=>typeof id==="string"&&Object.hasOwn(T,id)?id:"",name=id=>ok(id)?T[id][0]:"",hue=id=>ok(id)?HUE[T[id][1]]:"";
// how far along, never more than there is to do
const prog=id=>{let a=0,b=1;try{[a,b]=T[id][3]()}catch(e){}b=max(1,b);return[min(b,max(0,floor(a)||0)),b]},has=id=>{const[a,b]=prog(id);return a>=b},earned=()=>Object.keys(T).filter(has);
// what you wear. Someone who has not earned it any more (it can't happen by playing) goes without
const mine=()=>ok(stat.title)&&has(stat.title)?stat.title:"";
function wear(id){stat.title=ok(id);save();FAME.later();showStats()}
const save=()=>{try{localStorage.setItem("dgstat",JSON.stringify(stat))}catch(e){}};
// write it on a name tag: the last line but one
function tag(el,id){let e=el.querySelector("em");if(!ok(id)){if(e)e.remove();return}if(!e){e=document.createElement("em");el.insertBefore(e,el.lastChild)}if(e.dataset.t!==id){e.dataset.t=id;e.textContent=name(id);e.style.setProperty("--c",hue(id))}}
// ---------- told once, when it is quiet ----------
let wait=2;
function tick(dt){if(titled||!P||(wait-=dt)>0)return;wait=3;if(playing&&(foes.length||win||dying)||fallen||trip)return;const l=earned(),t=stat.titles;
 if(!t){stat.titles=Object.fromEntries(l.map(k=>[k,1]));save();if(l.length)toast("Titles",(l.length===1?"You have already earned one":"You have already earned "+l.length)+". Pick yours in your book","#ffd45e");return}
 const fresh=l.filter(k=>!t[k]);if(!fresh.length)return;for(const k of fresh)t[k]=1;save();const k=fresh.sort((a,b)=>T[b][1]-T[a][1])[0];toast("New title: "+name(k),fresh.length>1?"And "+(fresh.length-1)+" more. Pick yours in your book":"Wear it from your character page",hue(k));SFX.play("found")}
// ---------- the list, in your book in place of the skills ----------
let on=false;
function show(v=true){on=v;SFX.play("page");draw();const e=$("ttl"),sh=$("sheet");if(on&&sh.scrollHeight>sh.clientHeight+4)e.scrollIntoView({block:"start"});else if(!on)sh.scrollTop=0}
function draw(){const e=$("ttl");e.hidden=!on;$("chside").hidden=on;if(!on)return;const mk=(tag,cls,text,to)=>{const q=document.createElement(tag);if(cls)q.className=cls;if(text!==undefined)q.textContent=text;to.append(q);return q},had=padFocus&&e.contains(padFocus)?padFocus.dataset.t:null;e.innerHTML="";
 const l=Object.keys(T),got=l.filter(has),head=mk("div","ttop",undefined,e),b=mk("button","","Back",head);b.onclick=()=>show(false);mk("h2","","Titles",head);mk("small","",got.length+" of "+l.length,head);mk("p","","Everyone sees your title under your name, here and on your page on the web.",e);
 const g=mk("div","tgridl",undefined,e),me=mine(),btn=(id,t,s)=>{const q=mk("button","tbtn"+(id===me?" on":""),undefined,g);q.dataset.t=id;q.setAttribute("aria-pressed",id===me);q.style.setProperty("--c",id?hue(id):"#cdb8ff");mk("b","",t,q);mk("small","",s,q);q.onclick=()=>{wear(id===me?"":id);SFX.play("tap")};return q};
 btn("","No title","Just your name");for(const id of got.sort((a,b)=>T[b][1]-T[a][1]))btn(id,T[id][0],T[id][2]);
 mk("h3","","Still to earn",e);for(const id of l.filter(k=>!has(k)).sort((a,b)=>{const p=prog(a),q=prog(b);return q[0]/q[1]-p[0]/p[1]})){const[a,z]=prog(id),r=mk("div","deed",undefined,e),i=new Image();i.src=LOG.medal(T[id][1],true);i.alt=GRADE[T[id][1]];r.append(i);const w=mk("span","",undefined,r);mk("b","",T[id][0],w);mk("small","",T[id][2],w);if(z>1){const q=mk("i","",undefined,r);mk("u","",undefined,q).style.width=a/z*100+"%";mk("em","",a+" / "+z,q)}}
 if(had!==null){const q=[...g.children].find(q=>q.dataset.t===had);if(q)focusOn(q)}}
return{T,HUE,ok,name,hue,prog,has,earned,mine,wear,tag,tick,show,draw,close:()=>{on=false}}})();
