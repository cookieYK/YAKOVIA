"use strict";
// Yakovia: the bank. One tap moves things, as many as the button along the bottom says. The player lays it out: tabs, and what stands where
let BK=null;
const BK_TABS=8,bkNew=b=>({order:[],at:{},n:0,held:{},lock:false,ins:false,q:"1",x:50,...b});
try{BK=bkNew(JSON.parse(localStorage.getItem("dgtabs")))}catch(e){BK=bkNew()}
const bk={tab:0,worn:false,find:null,drag:null,quiet:0};
function bkSave(){try{localStorage.setItem("dgtabs",JSON.stringify(BK))}catch(e){}}
function bkLoad(b){BK=bkNew(b);bk.tab=0;bk.worn=false;bk.find=null;bkSave()}
const bkHas=id=>isGear(id)?vaultN(id)>0:bank[id]>0,bkCount=id=>isGear(id)?vaultN(id):bank[id]||0;
// how a pile is written: yellow, then white for thousands, then green for millions
const bkNum=n=>n>=1e7?[Math.floor(n/1e6)+"M","m"]:n>=1e5?[Math.floor(n/1e3)+"K","k"]:[String(n),""];
const bkAll=()=>[...ITEMS.map(i=>i[0]),...gearIds()];
// everything has a place in the order, also what you have none of now, so it comes back to where it was
function bkTidy(){const all=bkAll(),known=new Set(all);BK.order=[...new Set(BK.order.filter(id=>known.has(id)))];const have=new Set(BK.order);for(const id of all)if(!have.has(id))BK.order.push(id);
 for(const id in BK.held)if(bkHas(id)||!known.has(id))delete BK.held[id];
 // a tab lasts as long as you still own something that belongs in it
 for(let t=BK.n;t>0;t--)if(!BK.order.some(id=>BK.at[id]===t&&(bkHas(id)||BK.held[id]||(isGear(id)?gear.owned[ownKey(id)]:pack[id]>0))))bkClear(t)}
function bkClear(t){for(const id in BK.at){if(BK.at[id]===t)delete BK.at[id];else if(BK.at[id]>t)BK.at[id]--}BK.n--;if(bk.tab===t)bk.tab=0;else if(bk.tab>t)bk.tab--}
const bkShown=id=>bkHas(id)||BK.held[id];
// what is on show: a tab, or all of them one after the other, or what you are looking for
function bkList(){const f=bk.find&&bk.find.trim().toLowerCase(),L=BK.order.filter(bkShown);if(f)return L.filter(id=>nameOf(id).toLowerCase().includes(f));if(bk.tab)return L.filter(id=>BK.at[id]===bk.tab);return L.map((id,i)=>[BK.at[id]||0,i,id]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(a=>a[2])}
const bkMany=()=>BK.q==="All"?1e9:BK.q==="X"?BK.x:+BK.q;
function bkTake(id,n){if(!bkHas(id))return;note="";const had=bkCount(id);withdraw(id,n);const now=bkCount(id);if(!note){if(BK.lock&&!bkHas(id))BK.held[id]=1;SFX.play("tap");bkSay(nameOf(id),"Took "+(isGear(id)&&had-now<2?"it":had-now+(now&&n>had-now&&!room(id)?", your bag is full":"")))}else bkSay(note,"",true)}
function bkPut(id,n,to){const had=pack[id]||0;if(!had)return;const fresh=!bkHas(id)&&!BK.held[id]&&!BK.at[id];deposit(id,n);if(to===undefined)to=fresh?bk.tab:null;if(to!==null)bkInto(id,to);SFX.play("tap");bkSay(nameOf(id),"Put in "+(isGear(id)&&Math.min(n,had)<2?"the bank":Math.min(n,had)))}
function bkInto(id,t){if(t>BK.n){if(BK.n>=BK_TABS){bkSay("You can have "+BK_TABS+" tabs","",true);return}t=++BK.n}if(t)BK.at[id]=t;else delete BK.at[id]}
function bkPlace(id,by){if(id===by)return;const t=BK.at[by]||0,O=BK.order,a=O.indexOf(id),b=O.indexOf(by);if(BK.ins||(BK.at[id]||0)!==t){O.splice(a,1);O.splice(O.indexOf(by)+(a<b&&(BK.at[id]||0)===t?1:0),0,id)}else[O[a],O[b]]=[O[b],O[a]];bkInto(id,t)}
function bkSay(a,b="",bad=false){const e=$("bknote");e.textContent="";const s=document.createElement("b");s.textContent=a;e.append(s," "+b);e.classList.toggle("bad",bad)}
const bkAbout=id=>isGear(id)?gearAbout(id):aboutOf(id);
function bkDone(worn){lastHaul=null;bkTidy();bkSave();saveVault();if(worn){refit();P.m.rotation.y=.6}showBank()}
// ---- drawing it ----
const BKI={swap:'<path d="M2 8.500 8 3v4h12v3H8v4zM22 15.500 16 10v4H4v3h12v4z"/>',ins:'<path d="M3 3h3v18H3zM18 3h3v18h-3zM10.500 3h3v9H17l-5 6-5-6h3.500z"/>',find:'<circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14.6 14.6 21 21" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
 pin:'<path d="M8 2h8v2l-1.500 1v5l4 3.500V16H13v6h-2v-6H5.500v-2.500l4-3.500V5L8 4z"/>',put:'<path d="M10 2h4v8h4.500L12 17 5.500 10H10zM3 18h18v4H3z"/>',body:'<circle cx="12" cy="5" r="3.600"/><path d="M5 22v-7q0-5 7-5t7 5v7z"/>'};
const bkSvg=k=>'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+BKI[k]+"</svg>";
function bkSlot(grid,id,n,where,fresh){const e=document.createElement(id?"button":"div");e.className="bi"+(id&&!n?" none":"");if(id){e.dataset.id=id;e.dataset.where=where;const img=new Image();img.src=itemIcons()[id];img.alt="";img.draggable=false;e.append(img);
  if(n>1||n===1&&!isGear(id)){const[t,c]=bkNum(n),b=document.createElement("b");b.textContent=t;b.className=c;e.append(b)}if(fresh){const m=document.createElement("em");m.textContent="+"+fresh;e.append(m)}
  e.setAttribute("aria-label",nameOf(id)+(n?n>1?", "+n:"":", none left"));e.onclick=()=>bkTap(id,where);if(where!=="worn")levelTag(e,id)}grid.append(e);return e}
function bkTap(id,where){if(Date.now()<bk.quiet)return;sel=null;if(where==="bank"){if(!bkHas(id)){bkSay(nameOf(id),"None left. Its place is kept");return}bkTake(id,bkMany());bkDone()}
 else if(where==="worn"){const full=!room(id);takeOff(slotOf(id));bkSay(nameOf(id),full?"Went to the bank, your backpack is full":"Now in your backpack");bkDone(true)}
 else if(bk.worn&&isGear(id))bkWear(id);else{bkPut(id,bkMany());bkDone()}}
function bkWear(id){const on=equip(id);bkSay(nameOf(id),on?"You put it on":wearNeeds(id),!on);bkDone(on)}
function bkBuild(){const v=$("bankView");if(v.firstElementChild)return;v.innerHTML=`<div id="packbox"><div id="bkqty" role="group" aria-label="How many a tap moves"><button data-q="1">1</button><button data-q="5">5</button><button data-q="10">10</button><button data-q="X">X</button><button data-q="All">All</button></div><div id="bkyou"><div id="bkme"></div><div id="bkgear"></div></div><div id="packGrid"></div><div id="packfoot"><small id="packCount"></small><button id="depall" class="put">${bkSvg("put")}Store all</button></div></div>
<div id="bk"><div id="bkhead"><label>${bkSvg("find")}<input id="bkfind" maxlength="20" placeholder="Search" aria-label="Search your bank" autocomplete="off"></label><span id="bankCount"></span><button id="bkins"></button><button id="bklock">${bkSvg("pin")}</button><button id="bkhelp" aria-label="How the bank works">?</button><button id="bkclose" aria-label="Close">&times;</button></div>
<div id="bankGrid"></div><div id="bkworn" hidden><div id="bkdoll"><div class="l"></div><div id="bkview"></div><div class="r"></div></div><button id="depworn" class="put">${bkSvg("put")}Store it all</button></div><p id="bknote" role="status"></p></div>
<div id="bktabs"></div><div id="bkmenu" hidden></div>`;
 const tap=(id,fn)=>{$(id).onclick=()=>{SFX.play("tap");fn()}};
 tap("bkclose",closeVault);tap("bkhelp",bkHelp);
 tap("bkins",()=>{BK.ins=!BK.ins;bkSay(BK.ins?"Insert":"Swap",BK.ins?"Dragging one thing onto another squeezes it in there":"Dragging one thing onto another swaps the two");bkSave();showBank()});
 tap("bklock",()=>{BK.lock=!BK.lock;if(!BK.lock)BK.held={};bkSay(BK.lock?"Places are kept":"Places are not kept",BK.lock?"Take the last of something and a faded picture stays behind":"");bkDone()});
 $("bkfind").oninput=()=>{bk.find=$("bkfind").value.trim()||null;bk.worn=false;$("bankGrid").scrollTop=0;showBank()};$("bkfind").addEventListener("keydown",e=>{e.stopPropagation();if(e.code==="Escape"){bk.find=null;$("bkfind").blur();showBank()}else if(e.code==="Enter")$("bkfind").blur()});
 tap("depall",()=>{const l=packList();if(!l.length){bkSay("Your backpack is empty");return}for(const id of l)bkPut(id,1e9);bkSay("Backpack emptied","into the bank");bkDone()});
 tap("depworn",()=>{const l=["weapon",...WORN_ON].filter(s=>gear.worn[s]);if(!l.length){bkSay("You are not wearing anything");return}for(const s of l)delete gear.worn[s];wearSound("gear:cloth:chest");bkSay("Everything you wore","is in the bank");bkDone(true)});
 for(const b of v.querySelectorAll("[data-q]"))b.onclick=()=>{SFX.play("tap");const was=BK.q;BK.q=b.dataset.q;bkSave();showBank();if(BK.q==="X"&&(was==="X"||!BK.xset))bkAsk(n=>{BK.x=n;BK.xset=1;bkSave();showBank()})};
 bkHands(v)}
function showBank(){const first=!$("bankView").firstElementChild;bkBuild();if(first||!BK.order.length)bkTidy();if(!$("bknote").textContent)bkSay("Tap to move",hasPad()?"X for more":using==="keys"?"Right click for more, drag to sort":"Hold for more, or hold and drag to sort");
 const g=$("bankGrid"),top=g.scrollTop,find=bk.find!==null,L=bkList(),ic=itemIcons(),pl=packStacks();if(!find&&$("bkfind").value.trim())$("bkfind").value="";
 $("bankCount").textContent=BK.order.filter(bkHas).length+" of "+BK.order.length+" kinds";
 // the tabs: a new one, everything, your own, and what you are wearing
 const T=$("bktabs");T.innerHTML="";const tab=(cls,on,label,fn)=>{const e=document.createElement("button");e.className=cls+(on?" on":"");e.setAttribute("aria-label",label);e.title=label;e.onclick=()=>{if(Date.now()<bk.quiet)return;SFX.play("tap");fn()};T.append(e);return e},open=t=>()=>{bk.tab=t;bk.worn=false;bk.find=null;$("bankGrid").scrollTop=0;showBank()};
 const add_=tab("add",false,"New tab",()=>bkSay("New tab",hasPad()?"Press X on something, then New tab":"Drag something here to start one"));add_.textContent="+";add_.dataset.tab=BK.n+1;add_.hidden=BK.n>=BK_TABS;
 const all=tab("all",!bk.tab&&!bk.worn&&!find,"Everything",open(0));all.textContent="All";all.dataset.tab=0;
 for(let t=1;t<=BK.n;t++){const e=tab("",bk.tab===t&&!bk.worn&&!find,"Tab "+t,open(t)),m=BK.order.filter(id=>BK.at[id]===t),id=m.find(bkHas)||m[0],img=new Image();img.src=ic[id];img.alt="";img.draggable=false;if(!bkHas(id))img.style.opacity=.35;e.append(img);e.dataset.tab=t;e.style.setProperty("--c",["#b8402a","#3a6ea8","#2f8a5a","#9a4ab8","#c2407e","#a87420","#2b8c99","#6b62c4"][t-1])}
 const w=tab("worn",bk.worn,"What you are wearing",()=>{bk.worn=!bk.worn;bk.find=null;showBank()});w.innerHTML=bkSvg("body");
 // what is in it
 g.hidden=bk.worn;$("bkworn").hidden=!bk.worn;g.innerHTML="";let was=null;for(const id of L){const t=BK.at[id]||0;if(!bk.tab&&!find&&was!==null&&t!==was)g.append(Object.assign(document.createElement("hr"),{}));was=t;bkSlot(g,id,bkCount(id),"bank",lastHaul&&lastHaul[id])}
 if(!L.length){const p=document.createElement("p");p.textContent=find?"Nothing by that name.":bk.tab?"Nothing here just now.":"Your bank is empty. What you bring home from a run ends up here.";g.append(p)}g.scrollTop=top;
 // you, turning slowly, with what you wear on either side
 const you=$("bkgear"),face=$(bk.worn?"bkview":"bkme"),key=JSON.stringify([gear.worn,myLook]);$("bkyou").hidden=bk.worn;$("vault").hidden=false;
 // made afresh only when something about you changed
 if(bk.key!==key||!pv||pv.m!==bk.model||pv.r.domElement.parentNode!==face){preview(face,hero());bk.key=key;bk.model=pv.m}
 you.innerHTML="";for(const s of["hat","amulet","chest","pants","weapon","boots","cape"]){const id=inSlot(s),e=bkSlot(you,id,1,"worn");if(!id)e.textContent=s==="weapon"?"Fists":SLOT_NAME[s]}
 if(bk.worn){const[l,,r]=$("bkdoll").children;l.innerHTML=r.innerHTML="";for(const s of["hat","amulet","chest","pants","weapon","boots","cape"]){const id=inSlot(s),d=document.createElement("div");d.className="w";if(id)bkSlot(d,id,1,"worn");else{const e=bkSlot(d,null);e.textContent=s==="weapon"?"Fists":SLOT_NAME[s]}const t=document.createElement("small");t.textContent=id?s==="weapon"?ARM_NAME[valOf(id)]:statOf(s,valOf(id)):"";d.append(t);(s==="weapon"||s==="boots"||s==="cape"?r:l).append(d)}$("depworn").disabled=!["weapon",...WORN_ON].some(s=>gear.worn[s])}
 const pg=$("packGrid");pg.innerHTML="";for(let i=0;i<PACK;i++)bkSlot(pg,pl[i]?pl[i][0]:null,pl[i]?pl[i][1]:0,"pack");$("packCount").textContent=pl.length+" of "+PACK+" carried";$("packCount").classList.toggle("full",pl.length>=PACK);
 for(const q of $("bkqty").querySelectorAll("[data-q]")){q.classList.toggle("on",q.dataset.q===BK.q);if(q.dataset.q==="X")q.textContent=BK.q!=="X"?"X":BK.x>=1e6?+(BK.x/1e6).toFixed(1)+"M":BK.x>=1e4?+(BK.x/1e3).toFixed(0)+"K":BK.x}
 $("bkins").innerHTML=bkSvg(BK.ins?"ins":"swap");$("bkins").setAttribute("aria-label",BK.ins?"Dragging inserts":"Dragging swaps");$("bklock").classList.toggle("on",BK.lock);$("bklock").setAttribute("aria-label",BK.lock?"Places are kept":"Keep the place of what you take out")}
// ---- the little menu: hold, right click, or X ----
function bkShut(){const m=$("bkmenu");if(!m||m.hidden)return false;m.hidden=true;return true}
function bkOpen(head,small,rows){const m=$("bkmenu");m.innerHTML="";const box=document.createElement("div"),h=document.createElement("b");h.textContent=head;box.append(h);if(small){const s=document.createElement("small");s.textContent=small;box.append(s)}
 for(const r of rows){if(r instanceof Element){box.append(r);continue}const d=document.createElement("div");for(const[t,fn]of r){const b=document.createElement("button");b.textContent=t;b.onclick=()=>{if(Date.now()<bk.quiet)return;SFX.play("tap");bkShut();if(fn)fn()};d.append(b)}box.append(d)}
 m.append(box);m.hidden=false;m.onclick=e=>{if(e.target===m&&Date.now()>bk.quiet)bkShut()};return box}
function bkMore(e){const id=e&&e.dataset&&e.dataset.id;if(!id){const t=+(e&&e.dataset?e.dataset.tab:0);if(t>0&&t<=BK.n)bkOpen("Tab "+t,"Taking a tab away only puts its things back with the rest.",[[["Take tab away",()=>{bkClear(t);bkDone()}]],[["Close"]]]);return}
 const where=e.dataset.where,n=where==="bank"?bkCount(id):pack[id]||1,rows=[],go=(f,worn)=>()=>{f();bkDone(worn)};
 if(where!=="worn"){const move=where==="bank"?bkTake:bkPut;if(n){if(!isGear(id)||n>1){const s=document.createElement("small");s.textContent=where==="bank"?"Take out":"Put in the bank";rows.push(s)}if(isGear(id)){rows.push([[n>1?"1":where==="bank"?"Withdraw":"Deposit",go(()=>move(id,1))],...(n>1?[["All",go(()=>move(id,1e9))]]:[]),...(canWear(id)?[["Wear",()=>bkWear(id)]]:[])])}
   else rows.push([1,5,10].map(k=>[String(k),go(()=>move(id,k))]).concat([["X",()=>bkAsk(k=>{move(id,k);bkDone()})],["All",go(()=>move(id,1e9))]]))}}
 else rows.push([["Take off",()=>bkTap(id,"worn")]]);
 if(where==="bank"){const now=BK.at[id]||0,l=[];for(let t=0;t<=BK.n;t++)if(t!==now)l.push([t?String(t):"None",go(()=>bkInto(id,t))]);if(BK.n<BK_TABS)l.push(["New tab",go(()=>bkInto(id,BK.n+1))]);const s=document.createElement("small");s.textContent="Move to tab";rows.push(s,l);if(!n)rows.push([["Stop keeping its place",go(()=>{delete BK.held[id]})]])}
 rows.push([["Close"]]);bkOpen(nameOf(id)+(where==="bank"&&n>1?" × "+n.toLocaleString("en"):""),bkAbout(id),rows)}
function bkAsk(done){let n=BK.x;const d=document.createElement("div"),i=document.createElement("input");i.inputMode="numeric";i.maxLength=7;i.value=n;i.setAttribute("aria-label","How many");d.className="ask";const set=v=>{n=Math.max(1,Math.min(9999999,Math.floor(v)||1));i.value=n};i.oninput=()=>{i.value=i.value.replace(/\D/g,"");n=Math.max(1,+i.value||1)};
 const step=k=>{const b=document.createElement("button");b.textContent=(k>0?"+":"−")+Math.abs(k);b.onclick=()=>{SFX.play("tap");set(n===1&&k>1?k:n+k)};return b};d.append(step(-10),step(-1),i,step(1),step(10));const ok=()=>{BK.x=n;done(n)};bkOpen("How many?","",[d,[["OK",ok],["Cancel"]]]);i.addEventListener("keydown",e=>{e.stopPropagation();if(e.code==="Enter"){bkShut();ok()}else if(e.code==="Escape")bkShut()});if(using==="keys"){i.focus();i.select()}}
function bkHelp(){const more=hasPad()?"Press X on":using==="keys"?"Right click":"Hold",drag=using==="touch"?"Hold it, then drag":"Drag";bkOpen("How the bank works","",[Object.assign(document.createElement("ul"),{innerHTML:["Tap a thing to move it between the bank and your backpack. The gold number is how many go at once.",more+" a thing for more, like wearing it or moving it to a tab.",...(hasPad()?["LB and RB go through the tabs."]:[drag+" to sort. Drop it on + to start a new tab, or on a tab to put it there."]),"The pin keeps an empty place for what you take out.","Store all empties your backpack. The last tab shows what you are wearing, and can store that too."].map(t=>"<li>"+t+"</li>").join("")}),[["Got it"]]])}
// ---- hands: hold for the menu, drag to sort. A finger has to hold first, so that a swipe still scrolls ----
function bkHands(v){let t=null;const stop=()=>{clearTimeout(t);t=null},mark=e=>{const d=bk.drag;if(d&&d.over!==e){if(d.over)d.over.classList.remove("over");d.over=e;if(e)e.classList.add("over")}};
 const target=e=>{const x=document.elementFromPoint(e.clientX,e.clientY);return x&&(x.closest("#bktabs [data-tab]")||x.closest("#bankGrid .bi")||x.closest("#bankGrid,#bkyou,#packbox,#bkworn"))};
 const lift=(e,d)=>{const i=new Image();i.src=itemIcons()[d.id];i.id="ghost";i.alt="";document.body.append(i);d.ghost=i;d.el.classList.add("lift");i.style.left=e.clientX+"px";i.style.top=e.clientY+"px"};
 v.addEventListener("contextmenu",e=>{e.preventDefault();const b=e.target.closest(".bi[data-id],#bktabs [data-tab]");if(b&&!bk.drag&&using==="keys")bkMore(b)});
 v.addEventListener("pointerdown",e=>{const el=e.target.closest(".bi[data-id],#bktabs [data-tab]");if(!el||e.button>0||bk.drag)return;const d=bk.drag={id:el.dataset.id,where:el.dataset.where,el,pid:e.pointerId,x:e.clientX,y:e.clientY,held:false,touch:e.pointerType!=="mouse"};if(d.touch)t=setTimeout(()=>{t=null;if(bk.drag!==d)return;d.held=true;if(d.id&&d.where!=="worn")lift({clientX:d.x,clientY:d.y},d)},360)});
 v.addEventListener("touchmove",e=>{if(bk.drag&&bk.drag.held&&e.cancelable)e.preventDefault()},{passive:false});
 addEventListener("pointermove",e=>{mx=e.clientX;my=e.clientY;const d=bk.drag;if(!d||e.pointerId!==d.pid)return;const far=Math.hypot(e.clientX-d.x,e.clientY-d.y);if(!d.held&&far>8){if(d.touch){stop();bk.drag=null;return}if(!d.id||d.where==="worn")return;d.held=true;lift(e,d)}
  if(d.held&&d.ghost){if(far>10)d.moved=true;d.ghost.style.left=e.clientX+"px";d.ghost.style.top=e.clientY+"px";const o=target(e);mark(o===d.el?null:o);
   const g=$("bankGrid"),r=g.getBoundingClientRect();if(e.clientX<r.right&&e.clientX>r.left){if(e.clientY<r.top+18&&e.clientY>r.top-6)g.scrollTop-=7;else if(e.clientY>r.bottom-18&&e.clientY<r.bottom+14)g.scrollTop+=7}}});
 const end=e=>{const d=bk.drag;if(!d||e.pointerId!==d.pid)return;stop();const o=d.moved&&e.type==="pointerup"?target(e):null;mark(null);bk.drag=null;const gh=document.getElementById("ghost");if(gh)gh.remove();d.el.classList.remove("lift");if(!d.held)return;bk.quiet=Date.now()+350;if(e.type!=="pointerup")return;if(!d.moved){setTimeout(()=>{bkMore(d.el)},0);return}
  if(!o)return;const tab=o.dataset.tab;if(d.where==="bank"){if(tab!==undefined)bkInto(d.id,+tab);else if(o.dataset.id&&o.dataset.where==="bank")bkPlace(d.id,o.dataset.id);else if(o.id==="bkyou"&&isGear(d.id)){bkWear(d.id);return}else if(o.id==="packbox"||o.id==="bkyou")bkTake(d.id,bkMany());else return}
  else if(d.where==="pack"){if(tab!==undefined)bkPut(d.id,bkMany(),+tab);else if(o.closest("#bankGrid"))bkPut(d.id,bkMany());else if((o.id==="bkworn"||o.id==="bkyou")&&isGear(d.id)){bkWear(d.id);return}else return}bkDone()};
 addEventListener("pointerup",end);addEventListener("pointercancel",end);
 // only when the mouse itself moved: drawing the grid again under it must not wipe what was just said
 let mx,my;v.addEventListener("pointerover",e=>{if(e.clientX===mx&&e.clientY===my)return;const el=e.pointerType==="mouse"&&!bk.drag&&e.target.closest(".bi[data-id]");if(el)bkSay(nameOf(el.dataset.id),bkAbout(el.dataset.id))})}
// a controller's own buttons in here. True if it was used
function bkPad(focus,X,L,R){const open=!$("bkmenu").hidden;if(X&&focus&&!open){bk.quiet=0;bkMore(focus);return true}if((L||R)&&!open){const l=[...Array(BK.n+1).keys(),"w"],i=l.indexOf(bk.worn?"w":bk.tab),k=l[(i+(R?1:l.length-1))%l.length];bk.worn=k==="w";if(k!=="w")bk.tab=k;bk.find=null;SFX.play("tap");$("bankGrid").scrollTop=0;showBank();return true}return false}
