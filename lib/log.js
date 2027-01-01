// The boss log in your book: what each boss can drop, with a question mark for whatever you have not found, and a list of challenges to beat it by.
// Challenges pay out once each. Everything is kept with the character (stat.log, stat.deed, stat.btime)
"use strict";
window.LOG=(()=>{const{min,max,floor}=Math;
const MEDAL=[["Bronze","#c9824a",15],["Silver","#aebbd6",35],["Gold","#ffc13d",75],["Crystal","#62dcf2",150]];
const open=()=>Object.keys(DUNGEONS).filter(k=>open_(k)).sort((a,b)=>!!DUNGEONS[a].plan-!!DUNGEONS[b].plan),bossOf=k=>DUNGEONS[k].boss||"The Big Fella";
// ---------- what can drop ----------
const PIECE=["hat","chest","pants","boots"];
function drops_(k){const T=DUNGEONS[k],R=RARES[k]||{},only=[],also=[];for(const p of[].concat(R.pet||[]))only.push("pet:"+p);if(R.weapon)only.push("weapon:"+R.weapon);if(CAPES[k])only.push("gear:"+k+":cape");{const b=BEARERS.WHO[T.look||"ruins"];if(b&&!T.plan)only.push("weapon:"+b.id)}if(KEEPS[k])only.push("weapon:"+KEEPS[k][0]);
 if(TROPHY.LIST.includes(k))only.push(TROPHY.idOf(k));
 for(const s in SETS)if(SETS[s].from===k)for(const p of PIECE)only.push("gear:"+s+":"+p);for(const s in SETS)if(!SETS[s].from&&!SETS[s].made&&(!SETS[s].tier||T.iron))for(const p of PIECE)also.push("gear:"+s+":"+p);return[only,also]}
const owns=id=>{const[a,b,c]=id.split(":"),t=TROPHY.of(id);return t?TROPHY.have(t):a==="pet"?!!pets.owned[b]:a==="weapon"?!!gear.owned["w_"+b]:ownAll(b+"_"+c)>0},label=id=>id.startsWith("pet:")?PETS[id.slice(4)].name:nameOf(id).replace(/ (\+\d+|\([A-Z][a-z]+\))$/,"");
const has=id=>!!(stat.log||{})[id];
// once found it stays found, even if you sell it
function sync(){let any=false;const l=stat.log=stat.log||{},knew=s=>PIECE.some(p=>l["gear:"+s+":"+p]),kept=Object.keys(SETS).filter(s=>SETS[s].from&&SETS[s].bench!==false&&!knew(s));for(const k of open())for(const id of drops_(k).flat())if(!l[id]&&owns(id)){l[id]=1;any=true}if(any)keep("logged",0);
 // the first piece of a set from a dungeon shows you how the rest is made
 for(const s of kept)if(knew(s))setTimeout(()=>toast("New recipes","You can now make "+SETS[s].name.toLowerCase()+" armor at your workbench","#8fe4f4"),4500);return any}
// ---------- the fight you are in ----------
let B=null,last=null;
const reset=()=>{B=null;last=null},time=s=>floor(s/60)+":"+String(floor(s%60)).padStart(2,"0");
const bossesUp=()=>foes.filter(f=>f.type==="boss"&&f.hp>0);
function tick(dt){if(!playing||win||!cur||cur.type!=="boss"||J.intro||climb)return;if(menu()&&!mates().length)return;const up=bossesUp();
 if(!B){if(!cur.live||cur.done||!up.length)return;B={t:0,hits:0,by:{},seen:{},pots:0,rolls:0,styles:{},bare:true,marks:{},late:!!cur.late||up.some(f=>f.max&&f.hp<f.max*.97),n:up.length,first:0,over:false,move:""}}
 if(B.over)return;B.t+=dt;if(P.roll>0){if(!B.rolling){B.rolling=true;B.rolls++}}else B.rolling=false;
 const f=up[0];if(f){const m=f.staged&&KIT?KIT.now.move:f.act?f.act.k:"";if(m!==B.move){B.move=m;if(m)B.seen[m]=(B.seen[m]||0)+1}B.open=f.stun>0;if(up.length<B.n&&!B.first)B.first=B.t;
  const s=floor(B.t);if(s!==B.s){B.s=s;$("boss").dataset.name=bossOf(dest)+"  "+time(s)}}
 else over()}
// the last of them is down: the clock stops
function over(){if(!B||B.over)return;B.over=true;if(B.n>1)B.gap=B.first?B.t-B.first:0;last=B}
const hit=()=>{if(B&&!B.over){B.hits++;B.by[B.move]=(B.by[B.move]||0)+1}},pot=()=>{if(B&&!B.over)B.pots++},mark=k=>{if(B)B.marks[k]=1};
const struck=(f,style,kind)=>{if(!B||B.over||f.type!=="boss"||!style)return;B.styles[style]=1;if(kind!=="fists")B.bare=false;B.fin=f.stun>0};
// ---------- challenges ----------
const only=s=>b=>Object.keys(b.styles).join()===s,dodged=(n,...l)=>b=>l.reduce((a,m)=>a+(b.seen[m]||0),0)>=n&&!l.some(m=>b.by[m]);
const OWN={
 ruins:{kills:["First of many","Regular visitor","House guest","Landlord","Fella's bane"],t:[75,40,20],times:["Brisk visit","In and out","Down before he's up"],
  own:[["nap",1,"Caught napping","Land the last hit while he is staggered",b=>b.fin],["rocks",1,"Clear skies","See him throw rocks and never be hit by one",dodged(1,"rocks")],["bare",2,"Bare hands","Beat him with nothing but your fists",b=>b.bare&&b.styles.melee&&only("melee")(b)]]},
 mire:{kills:["Frog in the throat","Pond regular","Lily gardener","Mire warden","Gullet's end"],t:[90,50,28],times:["Quick dip","Skipping stone","Flash flood"],
  own:[["keg",0,"Hot lunch","Make him swallow a powder barrel",b=>b.marks.keg],["tongue",1,"Tongue-tied","See his tongue twice and never get caught by it",dodged(2,"tongue")],["still",2,"Dry feet","Beat him without rolling once",b=>!b.rolls],["magic",2,"Bog witch","Beat him with magic alone",only("magic")]]},
 keep:{kills:["Face to face","Unwelcome guest","Mask collector","Lord of the castle","Last frown"],t:[150,90,55],times:["Short audience","Stern look","Wiped off its face"],
  own:[["face",1,"Seen through","Find the real face among the false ones",b=>b.marks.face],["eyes",1,"Don't blink","See its eyes light up twice and never be hit by them",dodged(2,"eyes")],["range",2,"From the gallery","Beat it with range alone",only("range")]]},
 deep:{kills:["Good boy","Dog walker","Three times the fun","Houndmaster","Leash of ash"],t:[240,150,90],times:["Walkies","Fetch","Down, boy"],
  own:[["heel",1,"Heel","Land the last hit while it is open",b=>b.fin],["fire",2,"Fireproof","See its fire or its beam three times and never be hit by either",dodged(3,"fire","beam")],["melee",2,"Up close","Beat it with melee alone",only("melee")]]},
 crypt:{kills:["Three heads down","Nobody home","Bone collector","Headhunter","The quiet hall"],t:[300,210,150],times:["Short work","One, two, three","Silence, please"],
  own:[["ram",1,"Out of the way","See the red skull charge twice and never be hit by it",dodged(2,"ram")],["weep",1,"Dry eyes","See the blue skull weep and never be hit by it",dodged(1,"weep")],["still",2,"Stand your ground","Beat it without rolling once",b=>!b.rolls]]},
 peak:{kills:["Two at once","Peak climber","Fire and ice","Wyrm hunter","Silence on the peak"],t:[300,210,150],times:["Fair weather","Storm front","Avalanche"],
  own:[["snug",1,"Snug behind ice","Sit out their shared breath without being hit by it",dodged(1,"cover")],["pair",2,"Together to the end","Beat both within 12 seconds of each other",b=>b.gap!==undefined&&b.gap<=12],["all",2,"One of each","Hurt them with melee, range and magic in the same fight",b=>["melee","range","magic"].every(s=>b.styles[s])]]}};
const NK=[1,5,10,25,50],NT=[[3,1,"Harder this time"],[5,2,"No easy way"],[10,3,"Nothing left to prove"]],made={};
function deeds(k){if(made[k])return made[k];const O=OWN[k]||OWN.ruins,l=[],n=bossOf(k),them=k==="peak",it=them?"them":n;
 NK.forEach((c,i)=>l.push({id:"k"+c,m:[0,0,1,2,3][i],name:O.kills[i],text:c===1?"Beat "+n:"Beat "+n+" "+c+" times",need:c}));
 O.t.forEach((s,i)=>l.push({id:"t"+i,m:i+1,name:O.times[i],text:"Beat "+it+" in under "+(s<100?s+" seconds":floor(s/60)+(s%60?" and a half":"")+" minutes"),ok:b=>b.t<s}));
 l.push({id:"dry",m:1,name:"Nothing to drink",text:"Beat "+it+" without a potion",ok:b=>!b.pots},{id:"clean",m:2,name:"Not a scratch",text:"Beat "+it+" without being hit",ok:b=>!b.hits});
 for(const[id,m,name,text,ok]of O.own)l.push({id,m,name,text,ok});for(const[t,m,name]of NT)l.push({id:"d"+t,m,name,text:"Win on difficulty "+t+" or higher",tier:t});
 return made[k]=l.map((d,i)=>[d,i]).sort((a,b)=>a[0].m-b[0].m||a[1]-b[1]).map(a=>a[0])}
const did=(k,d)=>!!(stat.deed||{})[k+"."+d.id],kills=k=>FAME.clears()[k]||0,count_=k=>deeds(k).filter(d=>did(k,d)).length;
// what has been earned and not yet paid. b: the fight just won
function claim(k,b){const n=kills(k),best=FAME.best(k),l=deeds(k).filter(d=>!did(k,d)&&(d.need?n>=d.need:d.tier?best>=d.tier:!!b&&!b.late&&!!d.ok(b)));if(!l.length)return[];const o=stat.deed=stat.deed||{};let c=0;for(const d of l){o[k+"."+d.id]=1;c+=MEDAL[d.m][2]}bank.coin=(bank.coin||0)+c;keep("deeds",l.length);saveVault();return l}
let won_=null;
// the run is won: count it all up. The results then show it
function won(k){over();sync();const b=last,o=stat.btime||{};won_={l:claim(k,b),t:b?b.t:0};if(b&&!b.late&&(!o[k]||b.t<o[k])){won_.rec=!!o[k];won_.was=o[k];stat.btime={...o,[k]:Math.round(b.t*10)/10};keep("logged",0)}else won_.was=o[k];if(won_.l.length)SFX.play("found",{delay:.5});B=last=null}
const bit=()=>won_&&won_.t?["Boss",time(won_.t),won_.rec?"New best":won_.was?"Best "+time(won_.was):""]:null;
function chips(chip){if(!won_)return;const l=won_.l;won_=null;l.sort((a,b)=>b.m-a.m);const more=l.length>4?l.splice(3):[];for(const d of l)chip(medal(d.m),d.name,"Challenge, +"+MEDAL[d.m][2]+" coins",true);if(more.length)chip(medal(more[0].m),more.length+" more","Challenges, +"+more.reduce((a,d)=>a+MEDAL[d.m][2],0)+" coins",true)}
// ---------- pictures ----------
const pics={};
function medal(m,off){const key=m+(off?"x":"");if(pics[key])return pics[key];const c=document.createElement("canvas");c.width=c.height=44;const g=c.getContext("2d"),A=["..dd.dd..","..dd.dd..","...ddd...","..ccccc..",".cclwwcc.",".clwcccc.",".clcccsc.",".cccccsc.","..ccssc..","...ccc..."],D={d:off?"#a48a62":"#c2407e",c:off?"#b59a6c":MEDAL[m][1],l:off?"#c4ab80":"#ffffffb0",w:off?"#c4ab80":"#fff",s:off?"#9c8257":"#00000040"};
 g.fillStyle=off?"#8a724a":"#2a1a10";A.forEach((r,y)=>[...r].forEach((v,x)=>{if(v!==".")g.fillRect(x*4+2,y*4-0,8,8)}));A.forEach((r,y)=>[...r].forEach((v,x)=>{if(v!=="."){if(v!=="d"){g.fillStyle=D.c;g.fillRect(x*4+4,y*4+2,4,4)}g.fillStyle=D[v];g.fillRect(x*4+4,y*4+2,4,4)}}));return pics[key]=c.toDataURL()}
let tab_="";
function icon(){if(tab_)return tab_;const c=document.createElement("canvas"),g=c.getContext("2d"),A=["yyyyyyyyy","y.yyyyy.y","y.ywyyy.y",".yywyyyy.","...yyy...","....y....","...ooo...","..ooooo.."];c.width=c.height=48;g.fillStyle="#170b30";A.forEach((r,y)=>[...r].forEach((v,x)=>{if(v!==".")g.fillRect(x*4.6+1,y*4.8+2,9.2,9.2)}));A.forEach((r,y)=>[...r].forEach((v,x)=>{if(v!=="."){g.fillStyle={y:"#ffc857",w:"#fff6dc",o:"#c9824a"}[v];g.fillRect(x*4.6+3.3,y*4.8+4.4,4.8,5)}}));return tab_=c.toDataURL()}
// ---------- the page ----------
let at="",view="items",pick="",paid=0;
function show(){sync();const L=open();if(!L.includes(at)&&at!=="stones"&&at!=="quest")at=L.slice().sort((a,b)=>kills(b)-kills(a))[0];for(const k of L)for(const d of claim(k))paid+=MEDAL[d.m][2];if(paid){toast("Challenges paid","+"+paid+" coins for bosses you had already beaten","#ffd45e");paid=0}draw()}
function draw(){const el=$("lbosses"),R=$("lshow"),ic=itemIcons(),L=open(),mk=(tag,cls,text,to)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;to.append(e);return e};el.innerHTML=R.innerHTML="";
 let f=0,a=0,c=0,t=0;for(const k of L){const l=drops_(k)[0];f+=l.filter(has).length;a+=l.length;c+=count_(k);t+=deeds(k).length}
 $("lsum").textContent=f+" of "+a+" boss items found, "+c+" of "+t+" challenges done";
 {const b=mk("button","lb gems quest",undefined,el);QUEST.entry(b);b.setAttribute("aria-pressed",at==="quest");b.onclick=()=>{if(at==="quest")return;at="quest";pick="";SFX.play("tap");draw();$("lbosses").firstChild.focus({preventScroll:true})}}
 for(const k of L){const b=mk("button","lb",undefined,el),l=drops_(k)[0],n=kills(k),i=l.filter(has).length,d=count_(k),all=deeds(k).length;b.innerHTML=JOBS.draw(k);b.setAttribute("aria-pressed",k===at);b.setAttribute("aria-label",bossOf(k)+", beaten "+n+" times, "+i+" of "+l.length+" items, "+d+" of "+all+" challenges");const w=mk("span","ln",undefined,b);mk("b","",bossOf(k),w);mk("small","",n?"Beaten "+n+(n===1?" time":" times"):"Not beaten yet",w);
  const u=mk("span","lbars",undefined,b);for(const[x,y,cls]of[[i,l.length,"it"],[d,all,"ch"]]){const r=mk("i",cls+(x>=y?" full":""),undefined,u);mk("u","",undefined,r).style.width=x/y*100+"%";mk("em","",x+"/"+y,r)}b.onclick=()=>{if(at===k)return;at=k;pick="";SFX.play("tap");draw();$("lbosses").children[L.indexOf(k)+1].focus({preventScroll:true})}}
 {const b=mk("button","lb gems",undefined,el),n=INFUSE.count();b.setAttribute("aria-pressed",at==="stones");b.setAttribute("aria-label","Infusion stones, "+n+" of "+INFUSE.all+" found");const i=new Image();i.src=ic.gem_infin;i.alt="";b.append(i);const w=mk("span","ln",undefined,b);mk("b","","Infusion stones",w);mk("small","","For your armor",w);const u=mk("span","lbars",undefined,b),r=mk("i","it"+(n>=INFUSE.all?" full":""),undefined,u);mk("u","",undefined,r).style.width=n/INFUSE.all*100+"%";mk("em","",n+"/"+INFUSE.all,r);b.onclick=()=>{if(at==="stones")return;at="stones";pick="";SFX.play("gem");draw();$("lbosses").lastChild.focus({preventScroll:true})}}
 if(at==="stones"){INFUSE.book(R);return}if(at==="quest"){QUEST.draw(R);return}
 const head=mk("div","lhead",undefined,R);mk("h2","",bossOf(at),head);const bt=(stat.btime||{})[at],n=kills(at);mk("p","",(n?"Beaten "+n+(n===1?" time":" times"):"Not beaten yet")+(bt?". Fastest fight "+time(bt)+"."+floor(bt*10%10):""),head);
 const tabs=mk("div","ltabs",undefined,R);for(const[v,t]of[["items","Collection"],["deeds","Challenges"]]){const b=mk("button","",t,tabs);b.setAttribute("aria-pressed",view===v);b.onclick=()=>{if(view===v)return;view=v;SFX.play("page");draw();$("lshow").querySelectorAll(".ltabs button")[v==="items"?0:1].focus({preventScroll:true})}}
 if(view==="items"){const[own,also]=drops_(at);for(const[name,l]of[["Only found here",own],["Other armor",also]]){if(!l.length)continue;const h=mk("h3","",name,R);mk("small","",l.filter(has).length+" of "+l.length,h);const g=mk("div","slots",undefined,R);
   for(const id of l){const on=has(id),b=mk("button","slot"+(on?" full":" none")+(pick===id?" sel":""),undefined,g);if(on){const i=new Image();i.src=ic[id];i.alt=label(id);b.append(i)}else{mk("span","q","?",b);b.setAttribute("aria-label","Not found yet")}b.onclick=()=>{pick=pick===id?"":id;SFX.play("tap");const j=[...R.querySelectorAll(".slot")].indexOf(b);draw();$("lshow").querySelectorAll(".slot")[j].focus({preventScroll:true})}}}
  const p=mk("p","lpick",undefined,R);p.setAttribute("role","status");p.textContent=pick?has(pick)?label(pick):"Not found yet":own.every(has)&&also.every(has)?"Everything found":"Higher difficulties drop these more often";return}
 const l=deeds(at);for(let m=0;m<4;m++){const g=l.filter(d=>d.m===m);if(!g.length)continue;const h=mk("h3","",MEDAL[m][0],R);mk("small","",g.filter(d=>did(at,d)).length+" of "+g.length+", "+MEDAL[m][2]+" coins each",h);
  for(const d of g){const on=did(at,d),r=mk("div","deed"+(on?" done":""),undefined,R),i=new Image();i.src=medal(m,!on);i.alt=on?"Done":"Not done";r.append(i);const w=mk("span","",undefined,r);mk("b","",d.name,w);mk("small","",d.text,w);if(d.need>1&&!on){const x=min(d.need,n),q=mk("i","",undefined,r);mk("u","",undefined,q).style.width=x/d.need*100+"%";mk("em","",x+" / "+d.need,q)}else if(on)mk("strong","","Done",r)}}}
return{medal,bossOf,reset,tick,hit,pot,mark,struck,won,bit,chips,sync,show,draw,icon,deeds,drops:drops_,has,kills,time,late:()=>{cur.late=true},fight:()=>B||last,to:(k,v)=>{at=k;if(v)view=v;draw()}}})();
