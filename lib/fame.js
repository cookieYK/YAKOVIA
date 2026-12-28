// Looking players up: anyone's levels, the dungeons they have cleared, and what they have done. The server keeps one small card for each named character.
// A card never says where someone is or whether they are playing
"use strict";
window.FAME=(()=>{const{max,min}=Math;
const SK=[["Strength","melee"],["Range","range"],["Magic","magic"],["Woodcutting","wood"],["Mining","mine"],["Crafting","craft"],["Fishing","fish"],["Alchemy","alch"]]; // new ones go last: older games and the server know these by their place
const COUNTS=[["kills","Enemies defeated"],["bosses","Bosses beaten"],["champs","Champions beaten"],["chests","Chests opened"],["jobs","Bounties done"],["fish","Fish caught"],["helped","Friends helped up"]];
const opened=()=>Object.keys(DUNGEONS).filter(k=>open_(k));
// how often each dungeon was cleared. Before this was counted, all we know is how far you got: difficulty 4 open means at least 3 clears
function clears(){const o={};for(const k of opened())o[k]=max((stat.clear||{})[k]||0,topTier(k)-1);return o}
function cleared(k,tier){stat.clear={...clears()};stat.clear[k]=(stat.clear[k]||0)+1;const b=stat.best||{};stat.best={...b,[k]:max(b[k]||0,tier)};keep("clears",1)}
const best=k=>max((stat.best||{})[k]||0,topTier(k)-1);
// for the player pages on the web: what they found in a dungeon, their achievements there, and their fastest boss fight in tenths of a second
function found(k){const it=LOG.drops(k).flat(),l=LOG.deeds(k),a=it.filter(LOG.has).length,b=l.filter(d=>(stat.deed||{})[k+"."+d.id]).length,t=Math.round(((stat.btime||{})[k]||0)*10);return a||b||t?[k,[a,it.length,b,l.length,t]]:null}
function card(){const w=myWho({seen:true}),c=clears(),n=v=>Math.max(0,Math.floor(+v)||0);return{v:1,l:SK.map(([,k])=>levelOf(k==="craft"?craftXp:xp[k])),x:SK.map(([,k])=>n(k==="craft"?craftXp:xp[k])),d:Object.fromEntries(Object.keys(c).filter(k=>c[k]).map(k=>[k,[n(c[k]),n(best(k))]])),c:COUNTS.map(([k])=>n(stat[k])),g:Object.fromEntries(opened().map(found).filter(Boolean)),w}}
// what comes back was written by someone else's game: take only what makes sense
function clean(name,m){if(!m||typeof m!=="object")return null;const int=(v,b)=>Number.isInteger(v)&&v>=0?min(b,v):0,l=SK.map((_,i)=>max(1,int(Array.isArray(m.l)?m.l[i]:1,CAP))),d={};for(const k of opened()){const v=m.d&&Object.hasOwn(m.d,k)?m.d[k]:null;if(Array.isArray(v)&&int(v[0],99999))d[k]=[int(v[0],99999),min(MAXTIER,int(v[1],99))]}
 return{name,l,d,c:COUNTS.map((_,i)=>int(Array.isArray(m.c)?m.c[i]:0,9999999)),opts:cleanWho(m.w).opts,title:cleanWho(m.w).title}}
const totalOf_=l=>Math.floor((l[0]+l[1]+l[2])/1.2); // the same number as in the book and over their head
// ---------- the server ----------
let sent="",wait=0,next=0;const off=()=>navigator.webdriver&&/workers\.dev/.test(ROOMS);
const later=()=>{next=min(next||1e15,Date.now()+4000)};
async function push(){const me=whoAmI();if(!me||titled||off())return;const c=JSON.stringify(card());if(c===sent)return;next=Date.now()+60000;const own=me.own;try{const a=await post({own,name:me.name,card:JSON.parse(c)});if(a&&a.ok)sent=c;else if(a&&a.moved)MOVE.gone(own)}catch(e){}}
async function post(body){const stop=new AbortController(),t=setTimeout(()=>stop.abort(),7000);try{const a=await fetch(ROOMS.replace(/^ws/,"http")+"/card",{method:"POST",body:JSON.stringify(body),signal:stop.signal});return a.ok?await a.json():a.status===429?{slow:true}:a.status===404?{none:true}:null}catch(e){return null}finally{clearTimeout(t)}}
function tick(){const now=Date.now();if(now<wait)return;wait=now+1000;if(!titled&&!playing&&now>(next||0)){next=now+120000;push()}}
// ---------- the page ----------
let shown=null,busy=0;const known=new Map();
const bad=t=>{$("fmsg").classList.remove("fine");$("fmsg").textContent=t};
async function look(v){v=tidy(v||"");if(!v)return;const me=whoAmI();if($("bag").hidden)openBag();if(page!=="friends")turnTo("friends");if(!v)return;if(me&&sameName(v,me.name)||!me&&sameName(v,userName())){show(clean(userName(),card()),true);return}
 const had=known.get(v.toLowerCase());if(had&&Date.now()-had.at<30000){show(had.p);return}const n=++busy;$("fmsg").classList.add("fine");$("fmsg").textContent="Looking for "+v;const m=off()?null:await post({find:v});if(n!==busy)return;
 if(!m||m.slow){bad(m?"Too many searches. Wait a minute and try again.":"Couldn't reach the server. Check your internet.");SFX.play("no");return}if(!m.name){bad(m.none?"Looking players up isn't ready yet. Try again later.":"No character is called "+v+". Check the spelling.");SFX.play("no");return}
 $("fmsg").textContent="";const name=tidy(String(m.name)),p=clean(name,m.card)||{name,empty:true};known.set(v.toLowerCase(),{at:Date.now(),p});show(p)}
function show(p,mine){shown=p;p.mine=!!mine;SFX.play("page");draw();const e=$("fcard"),sh=$("sheet");if(e&&sh.scrollHeight>sh.clientHeight+4)e.scrollIntoView({block:"start"})}
function close(){shown=null;busy++;draw()}
function draw(){const el=$("fcard"),list=$("fhave");if(!el)return;el.hidden=!shown;list.hidden=!!shown;if(!shown)return;const p=shown,mk=(tag,cls,text,to)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;to.append(e);return e};el.innerHTML="";
 const head=mk("div","fhead",undefined,el),view=mk("div","fview",undefined,head),t=mk("div","fwho",undefined,head);mk("h2","",p.name,t);if(p.title){const e=mk("i","ftitle",TITLES.name(p.title),t);e.style.setProperty("--c",TITLES.hue(p.title))}if(p.empty){view.remove();mk("p","","Nothing to show yet. Their page fills in once they play the newest version.",t)}else{mk("b","","Total level "+totalOf_(p.l),t);mk("small","",Object.keys(p.d).length?Object.values(p.d).reduce((a,v)=>a+v[0],0)+" dungeon clears":"No dungeons cleared yet",t);preview(view,p.opts)}
 const acts=mk("div","facts",undefined,t),b=mk("button","","Back",acts);b.onclick=()=>{SFX.play("tap");close()};if(!p.mine){const h=mk("button","","Visit home",acts);h.onclick=()=>VISIT.go(p.name)}if(!p.mine&&!isPal(p.name)&&!pals.sent.some(v=>sameName(v,p.name))){const a=mk("button","go","Add friend",acts);a.onclick=async()=>{a.disabled=true;await addPal(p.name);draw()}}
 if(p.empty)return;mk("h3","","Dungeons cleared",el);const dg=mk("div","fdun",undefined,el);for(const k of opened()){const v=p.d[k],d=mk("div",v?"":"no",undefined,dg);d.innerHTML=JOBS.draw(k);mk("b","",v?"x"+v[0]:"–",d);mk("span","",DUNGEONS[k].name,d);mk("small","",v?v[1]>1?"Best difficulty "+v[1]:"Difficulty 1":"Not yet",d)}
 mk("h3","","Skills",el);const sk=mk("div","fsk",undefined,el);SK.forEach(([n],i)=>{const d=mk("div","",undefined,sk);d.innerHTML=artOf(n);d.title=n;d.setAttribute("aria-label",n+", level "+p.l[i]);mk("b","",p.l[i],d)});
 const dl=mk("dl","",undefined,el);COUNTS.forEach(([,n],i)=>{if(!p.c[i]&&i>3)return;mk("dt","",n,dl);mk("dd","",p.c[i].toLocaleString("en"),dl)})}
return{SK,look,show,close,card,clean,cleared,clears,best,later,tick,push,draw,post,is:()=>shown}})();
