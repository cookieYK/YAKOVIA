// Yakovia: how menus move. A menu that closes is closed for the game at once; only its picture stays a moment longer to leave the screen.
// Nothing here waits for an animation, so buttons answer straight away. With "Motion effects" on Gentle, menus just appear
// Gentle: nothing shakes, flashes or swings, and menus just appear. It starts out as the device asks for, and can be changed in Settings.
// The shows still play either way: people who have it on were left wondering where they went
let calm=matchMedia("(prefers-reduced-motion: reduce)").matches;try{const v=localStorage.getItem("dgmotion");if(v)calm=v==="Gentle"}catch(e){}
document.documentElement.classList.toggle("calm",calm);
function setMotion(gentle,show){calm=gentle;document.documentElement.classList.toggle("calm",calm);const b=document.getElementById("setmotion");b.textContent=calm?"Gentle":"Full";b.setAttribute("aria-pressed",!calm);if(!show)try{localStorage.setItem("dgmotion",calm?"Gentle":"Full")}catch(e){}}
const MOTION=(()=>{"use strict";
const el=id=>document.getElementById(id),OUT="cubic-bezier(.2,1.25,.4,1)",SOFT="cubic-bezier(.2,.8,.3,1)";
const IDS=["bag","vault","queue","crew","notes","update","bigmap","howto","binds","naming","end","bkmenu"];
function go(e,frames,ms,delay=0,easing=OUT){if(calm||!e||!e.animate)return;e.animate(frames,{duration:ms,delay,easing,fill:"backwards"})}
// things arrive one after another. x and y: where from. step: the wait between two
function deal(list,{x=0,y=16,step=28,ms=300,wait=0,most=40,s=1}={}){let i=0;for(const e of list){if(i>=most)break;if(!e.offsetParent)continue;go(e,[{translate:x+"px "+y+"px",opacity:0,scale:s},{translate:"0 0",opacity:1,scale:1}],ms,wait+i++*step)}}
const all=(root,q)=>root.querySelectorAll(q);
function opened(e){const k=e.id;if(k==="queue")deal(all(e,"#modes>*,#party>*"),{y:12,step:34,wait:90});
 else if(k==="vault"){deal(all(e,".awning,.vhead"),{y:-18,step:0});deal(all(e,"#bankView .slot,#bankView .bkt,#craftView .slot,#shopView button,#shopView .deal,#homeView button,#craftView button"),{y:10,step:9,ms:240,wait:70,most:44,s:.86})}
 else if(k==="bag")deal(all(e,"#tabs button"),{x:-26,y:0,step:32,wait:170});
 else if(k==="crew")deal(all(e,"#ccard>*"),{step:36,wait:60});
 else if(k==="notes")deal(all(e,"#nlist>*"),{step:26,wait:70,most:14});
 else if(k==="howto")deal(all(e,"#hlist>*,.cfoot"),{x:-18,y:0,step:34,wait:80});
 else if(k==="binds")deal(all(e,"#blist>*"),{step:16,wait:60,most:22});
 else if(k==="bigmap")deal(all(e,"#mlist>*"),{x:18,y:0,step:36,wait:140});
 else if(k==="end")deal(all(e,"p,#eloot>*,#xp>*,button"),{y:22,step:85,ms:380,wait:260})}
// the pages of your book
function page(k){deal(all(el("pg"+k)||document.body,k==="stats"?"#stats>*,#skills>*":k==="armor"?"#dollL>*,#dollR>*,#agrid>*,#perks>*":k==="bag"?".slot":k==="log"?"#lbosses>*,#lshow .slot,#lshow .deed":k==="friends"?"#flist>*,#fasks>*":".set"),{y:k==="stats"||k==="settings"?10:7,step:k==="bag"||k==="armor"?9:16,ms:230,wait:110,most:46,s:k==="bag"?.8:1})}
// the main menu
let was="";function view(k){const again=was===k;was=k;if(calm)return;const t=el("title");if(k==="main"){if(!again||!t.dataset.seen)go(el("logo"),[{scale:1.35,opacity:0},{scale:.97,opacity:1,offset:.7},{scale:1,opacity:1}],460,0,SOFT);t.dataset.seen=1;deal(all(t,"#tmain>p"),{y:-10,wait:180});deal(all(t,"#tmain>button,#tmore>button"),{y:34,step:62,ms:380,wait:170})}
 else if(k==="chars"){deal(all(t,"#tchars>h1"),{x:-40,y:0});deal(all(t,"#tslots>*"),{x:-46,y:0,step:52,ms:360,wait:50});go(el("tbody"),[{scale:.94,opacity:0},{scale:1,opacity:1}],340,110);deal(all(t,"#tfoot>*"),{y:26,step:40,wait:180})}
 else if(k==="mode"){deal(all(t,"#tmode>h1"),{x:-40,y:0});ways()}
 else if(k==="make"){const tall=innerWidth<innerHeight*1.05;go(el("mkpane"),[{translate:tall?"0 60%":"70% 0",opacity:0},{translate:"0 0",opacity:1}],460,60,SOFT);deal(all(t,"#mkname,#mkrows>*,#mkfoot>*"),{x:tall?0:30,y:tall?20:0,step:34,wait:220})}}
const ways=()=>deal(all(el("tmode"),"#tways>button,#tfriend>*,#tmfoot>*"),{x:46,y:0,step:60,ms:360,wait:50});
const slide=(e,d)=>go(e,[{translate:d*22+"px 0",opacity:0},{translate:"0 0",opacity:1}],210,0,SOFT),pop=e=>go(e,[{scale:.7},{scale:1}],240);
{const timers=new Map(),see=new MutationObserver(list=>{if(calm)return;const done=new Set();for(const m of list){const e=m.target;if(done.has(e)||m.oldValue===(e.hidden?"":null))continue;done.add(e);clearTimeout(timers.get(e));e.classList.remove("closing");
   if(e.hidden){void e.offsetWidth;e.classList.add("closing");timers.set(e,setTimeout(()=>e.classList.remove("closing"),e.id==="bag"?230:190))}else opened(e)}});
 for(const k of IDS){const e=el(k);if(e)see.observe(e,{attributes:true,attributeFilter:["hidden"],attributeOldValue:true})}}
return{deal,page,view,ways,slide,pop}})();
