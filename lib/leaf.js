// The book with a controller: the cursor stays on the page, one press for the usual things, and a line of buttons that says what each does
const LEAF=(()=>{const E=id=>document.getElementById(id),on=m=>padPlay&&!!m&&m.id==="bag";let held=null,fill=-1,last=null,said="";
// ---------- where the cursor may go ----------
const EDGE="#tabs,#turn,#bclose",inside=(m,l)=>{if(!on(m))return l;const q=l.filter(b=>!b.closest(EDGE));return q.length?q:l};
const PARTS="#stats,#nextgoal,#skills,#jobinfo,#dollL,#dollR,#apick,#ahide,#agrid,#pets,#bworn,#bbar,#bpick,#bgrid,#lbosses,#lshow,#stabs,#setexit,.leaf",partOf=b=>b.closest(PARTS);
const now=l=>l.find(b=>b.getAttribute("aria-selected")==="true"||b.getAttribute("aria-pressed")==="true"||b.classList.contains("on")||b.classList.contains("sel"))||l[0];
// what each page starts on
function first(list){const at=s=>list.filter(b=>b.closest(s)),full=l=>l.find(b=>b.classList.contains("full"));
 return page==="bag"?full(at("#bgrid"))||at("#bbar")[0]:page==="armor"?full(at("#agrid"))||at("#dollL")[0]:page==="log"?now(at("#lbosses")):page==="settings"?now(at("#stabs")):page==="stats"?at("#nextgoal")[0]||list[0]:list[0]}
// LT and RT: from one part of the page to the next
function hop(m,d){const list=choices(m),parts=[...new Set(list.map(partOf))],i=parts.indexOf(padFocus&&partOf(padFocus)),to=parts[(i+d+parts.length)%parts.length];if(to){focusOn(now(list.filter(b=>partOf(b)===to)));SFX.play("tap",{vol:.5})}}
// whatever around the cursor can scroll
function scroller(m){for(let e=padFocus&&m.contains(padFocus)?padFocus.parentElement:null;e&&e!==m.parentElement;e=e.parentElement)if(e.scrollHeight>e.clientHeight+4&&/auto|scroll/.test(getComputedStyle(e).overflowY))return e;
 if(m.scrollHeight>m.clientHeight+4&&/auto|scroll/.test(getComputedStyle(m).overflowY))return m;return[...m.querySelectorAll("#sheet,#nlist,#blist,#hlist,.leaf")].find(e=>e.offsetParent&&e.scrollHeight>e.clientHeight+4&&/auto|scroll/.test(getComputedStyle(e).overflowY))||m}
let part=0;const scroll=(m,v,dt)=>{if(Math.abs(v)<.25){part=0;return}part+=v*Math.abs(v)*1300*dt;const n=Math.trunc(part);part-=n;if(n)scroller(m).scrollTop+=n};
// ---------- one press ----------
const item=()=>padFocus&&padFocus.isConnected&&padFocus.item||null,find=(w,i)=>[...pageEl(page).querySelectorAll("[data-drop='"+w+"']")].find(b=>+b.dataset.i===i),land=(w,i)=>{const b=find(w,i);if(b)focusOn(b)},redraw=()=>page==="armor"?showArmor():showBag();
const place=(i)=>{const{id,from}=held;held=null;if(from>=0)[bar[from],bar[i]]=[bar[i],bar[from]];else{const was=bar.indexOf(id);if(was>=0)bar[was]=bar[i];bar[i]=id}bsel=null;saveVault();SFX.play("tap");showBag();land("bar",i)};
function cancel(){if(!held&&fill<0)return false;const h=held,f=fill;held=null;fill=-1;SFX.play("tap");showBag();if(h)land(h.where,h.i);else land("bar",f);return true}
// A. True once it has been dealt with
function press(){const q=item();
 if(held){if(q&&q.where==="bar")place(q.i);return true}
 if(fill>=0){if(q&&q.id&&q.where!=="bar"){const i=fill;fill=-1;held={id:q.id,from:-1};place(i)}return true}
 if(q&&page==="bag"&&q.where==="bar"&&!q.id){const g=[...E("bgrid").children].find(b=>b.item&&b.item.id);if(!g){SFX.play("no");return true}fill=q.i;bsel=null;showBag();focusOn(E("bgrid").querySelector(".full"));SFX.play("tap");return true}
 if(q){last=q;padFocus.click();const b=q.id&&E(page==="armor"?"apick":"bpick").querySelector("button");if(b)focusOn(b);else land(q.where,q.i);return true}
 const from=padFocus.closest("#apick,#bpick");
 if(from){const t=padFocus.textContent;padSpot=middle(padFocus);padFocus.click();if(E("bag").hidden)return true;const l=[...from.querySelectorAll("button")],b=l.find(b=>b.textContent===t)||l[0];if(b&&b.isConnected&&b.offsetParent)focusOn(b);else if(last){bsel=asel=null;redraw();land(last.where,last.i)}return true}
 if(padFocus.closest("#stabs")){padFocus.click();const l=choices(E("bag")).filter(b=>b.closest("[data-g]"));if(l[0])focusOn(l[0]);return true}
 return false}
// B: one step back, and out of the book from there
function back(){if(!on(menu()))return false;if(cancel())return true;if(!padFocus)return false;
 if(padFocus.closest("#apick,#bpick")&&last){bsel=asel=null;redraw();land(last.where,last.i);return true}
 if(page==="settings"&&padFocus.closest("[data-g]")){focusOn(now([...E("stabs").children]));return true}
 if(page==="log"&&padFocus.closest("#lshow")){const l=choices(E("bag")).filter(b=>b.closest("#lbosses"));if(l.length){focusOn(now(l));return true}}
 return false}
// X: wear it, drink it, take it off
function quick(){const q=item();if(!q||!q.id||held||fill>=0)return;bsel=asel=null;const id=q.id;if(q.where==="worn")unwear(slotOf(id));else if(q.where==="bar"){bar[q.i]=null;saveVault();SFX.play("tap")}else if(DRINKS[id])drink(id);else if(isGear(id))swapTo(id);else return;redraw();land(q.where,q.i)}
// Y: put it on the toolbar, or move it along the toolbar
function hold(){const q=item();if(page!=="bag"||!q||!q.id||held||fill>=0||titled)return;held={id:q.id,from:q.where==="bar"?q.i:-1,where:q.where,i:q.i};bsel=null;SFX.play("tap");showBag();const was=bar.indexOf(q.id),free=bar.indexOf(null);land("bar",held.from>=0?held.from:was>=0?was:Math.max(0,free))}
// ---------- the line of buttons at the foot of the book ----------
const chip=(k,t)=>"<span><i class='k"+k+"'>"+k.replace("-","</i><i class='kRT'>")+"</i>"+t+"</span>";
function line(){const q=item(),out=[];
 if(held)out.push(["A","Put it here"],["B","Cancel"]);
 else if(fill>=0)out.push(["A","Pick for slot "+(fill+1)],["B","Cancel"]);
 else{const deep=padFocus&&padFocus.closest("#apick,#bpick")||page==="settings"&&padFocus&&padFocus.closest("[data-g]")||page==="log"&&padFocus&&padFocus.closest("#lshow");
  if(padFocus&&padFocus.turn)out.push(["\u25c0-\u25b6","Change"]);else out.push(["A",q&&q.where==="bar"&&!q.id?"Fill slot":"Select"]);
  if(q&&q.id){const d=DRINKS[q.id];if(q.where==="worn")out.push(["X","Take off"]);else if(q.where==="bar")out.push(["X","Clear"]);else if(d)out.push(["X",d.food?"Eat":"Drink"]);else if(isGear(q.id))out.push(["X","Equip"]);if(page==="bag")out.push(["Y",q.where==="bar"?"Move":"Toolbar"])}
  out.push(["LT-RT","Section"]);if(!titled)out.push(["LB-RB","Page"]);out.push(["B",deep?"Back":"Close"])}
 return out.map(([k,t])=>chip(k,t)).join("")}
// in the book, every frame
function tick(m){const yes=on(m);if(!yes){if(held||fill>=0){held=null;fill=-1}return}const s=line();if(s!==said){said=s;let e=E("padline");if(!e){e=document.createElement("div");e.id="padline";E("turn").append(e)}e.innerHTML=s}}
const turned=()=>{held=null;fill=-1;last=null;if(padPlay){unfocus();padSpot=null;padMenu=null}};
// ---------- your best potion, on its own button ----------
// the smallest one that fills you up, or else the biggest you carry
function heal(){if(!playing||dying||win||queue||J.intro)return;const l=Object.keys(DRINKS).filter(k=>DRINKS[k].heal&&pack[k]>0).sort((a,b)=>DRINKS[a].heal-DRINKS[b].heal||(DRINKS[a].food?-1:1));if(!l.length){say("No potions or food left");SFX.play("no");return}const gap=P.max-P.hp;drink(l.find(k=>DRINKS[k].heal>=gap-.01)||l[l.length-1])}
return{on,inside,first,hop,scroll,scroller,press,back,quick,hold,tick,turned,heal,holding:()=>held,filling:()=>fill}})();
