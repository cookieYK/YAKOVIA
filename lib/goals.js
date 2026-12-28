// Small reminders: the bounty you pinned to the screen, plants that have finished growing, something close to done to go for next,
// and what you were doing the last time you played
"use strict";
window.GOALS=(()=>{const{min,max,floor,round}=Math;
const save=()=>{try{localStorage.setItem("dgstat",JSON.stringify(stat))}catch(e){}},mk=(tag,cls,text,to)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;if(to)to.append(e);return e};
// ---------- the pinned bounty ----------
// one of the three spots on the board stays pinned, so the next job there is pinned as well once this one is collected
const pinned=()=>[0,1,2].includes(stat.pin)?stat.pin:-1;
function pin(s){const off=pinned()===s;if(off)delete stat.pin;else stat.pin=s;save();key="";chip();SFX.play(off?"tap":"unlock");return!off}
const PIN='<svg viewBox="0 0 10 12" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="M2 0h6v2H7v3h1v1h1v2H6v4H4V8H1V6h1V5h1V2H2z"/></svg>';
// the button that pins it, on the board and in your book
function button(s,again){const on=pinned()===s,b=mk("button","pinb"+(on?" on":""));b.innerHTML=PIN;b.append(mk("span","",on?"Pinned":"Pin"));b.setAttribute("aria-pressed",on);b.setAttribute("aria-label",(on?"Take this bounty off":"Keep this bounty on")+" the screen");b.onclick=()=>{pin(s);again()};return b}
let key="",last=-1,seen=0;
function chip(){const e=$("pinjob"),s=pinned(),free=s>=0&&!titled&&!fallen&&!build&&!win&&!dying&&!(playing&&J.intro)&&$("vault").hidden&&$("queue").hidden&&!(typeof PHOTO!=="undefined"&&PHOTO.on);if(e.hidden!==!free)e.hidden=!free;if(!free)return;
 const j=JOBS.list()[s],n=JOBS.need(j),full=JOBS.done(j),k=[s,j.k,j.size,j.at,j.have].join();if(k===key)return;const same=key.split(",").slice(0,4).join()===[s,j.k,j.size,j.at].join(),up=same&&j.have>last;key=k;last=j.have;
 e.className=full?"full":"";e.children[0].innerHTML=JOBS.draw(JOBS.pic(j));e.children[1].textContent=full?"Collect at a board":JOBS.text(j);e.children[2].firstChild.style.width=min(1,j.have/n)*100+"%";e.children[2].lastChild.textContent=full?"Done":j.have+" / "+n;
 if(up&&!calm){void e.offsetWidth;e.classList.add("up")}}
// ---------- plants that are ready ----------
let told=null,cropT=0,quiet=0;
const beds=()=>VISIT.mine()&&VISIT.mine().items?VISIT.mine().items.filter(i=>i.k==="crop"&&i.s&&stageOf(i)===3):[],idOf=i=>[i.x,i.y,i.t].join();
const names=l=>{const n={};for(const i of l)n[i.s]=(n[i.s]||0)+1;return Object.keys(n).map(k=>n[k]+" "+CROPS[k].name.toLowerCase())},list_=a=>a.length>1?a.slice(0,-1).join(", ")+" and "+a[a.length-1]:a[0]||"";
function crops(dt){quiet-=dt;if((cropT-=dt)>0||!told)return;cropT=2;const l=beds(),fresh=l.filter(i=>!told.has(idOf(i)));if(!fresh.length||quiet>0)return;
 // not in the middle of a fight or a trip, and no need to say it to someone standing in the garden
 if(playing&&(foes.length||win||dying||J.intro)||fallen||trip||queue||RITE.on&&RITE.on())return;for(const i of l)told.add(idOf(i));quiet=60;if(atHouse())return;toast(l.length>1?"Your plants are ready":"Your plant is ready",list_(names(l))+" to pick at home","#8dffa6");SFX.play("found",{vol:.6})}
// ---------- what to go for next ----------
const SK=[["melee","Strength"],["range","Range"],["magic","Magic"],["wood","Woodcutting"],["mine","Mining"],["craft","Crafting"],["fish","Fishing"],["alch","Alchemy"]],PICS={melee:"foes",range:"foes",magic:"foes",wood:"wood",mine:"mine",craft:"crate",fish:"fish",alch:"herb"};
const more=(n,t="")=>n+" more"+t+" to go";
function all(){const l=[],add=(kind,name,sub,p,pic,go,bar)=>l.push({kind,name,sub,p:max(0,min(1,p)),pic,go,bar});
 JOBS.list().forEach((j,s)=>{const n=JOBS.need(j);if(JOBS.done(j))add("job",JOBS.text(j),"Done. Collect it at a bounty board",1,JOBS.pic(j),null,"Done");else add("job",JOBS.text(j),"Bounty, "+more(n-j.have),j.have/n+.04,JOBS.pic(j),()=>{if(pinned()!==s)pin(s);showStats()},j.have+" / "+n)});
 for(const[k,name]of SK){const x=k==="craft"?craftXp:xp[k],v=levelOf(x);if(v>=CAP)continue;const left=max(1,Math.ceil(need(v+1)-x)),p=toNext(x)/100;if(p>0)add("level",name+" "+(v+1),left.toLocaleString("en")+" xp to go",p*.98,"skill:"+name,null,round(p*100)+"%")}
 for(const k of Object.keys(DUNGEONS).filter(k=>open_(k))){const n=LOG.kills(k),to=()=>{LOG.to(k,"deeds");turnTo("log")},done=d=>(stat.deed||{})[k+"."+d.id],L=LOG.deeds(k).filter(d=>!done(d)),a=L.filter(d=>d.need).sort((a,b)=>a.need-b.need)[0],b=L.filter(d=>d.tier).sort((a,b)=>a.tier-b.tier)[0],best=FAME.best(k);
  if(a&&n<a.need)add("deed",a.name,a.text+(n&&a.need-n>0?", "+more(a.need-n):""),n?n/a.need:.12,k,to,n+" / "+a.need);if(b&&best)add("deed",b.name,b.text+", "+LOG.bossOf(k),best/b.tier*.8,k,to,best+" / "+b.tier)
  // once a boss is familiar, the easiest thing left to try on it
  if(n>2){const c=L.find(d=>!d.need&&!d.tier);if(c)add("try",c.name,c.text,.34,k,to)}}
 {const q=QUEST.goal();if(q)l.push(q)}
 for(const id in TITLES.T){const[a,b]=TITLES.prog(id);if(a>=b||b<2||["landlord","mire","keep","hounds","wyrm"].includes(id))continue;add("title",TITLES.name(id),"Title. "+TITLES.T[id][2],a/b*.97,"title:"+TITLES.T[id][1],()=>TITLES.show(),a+" / "+b)}
 return l.sort((a,b)=>b.p-a.p)}
// the closest few, and not three of the same kind
function next(n=3){const l=all(),out=[],kinds={};for(const g of l)if(out.length<n&&!kinds[g.kind]){kinds[g.kind]=1;out.push(g)}for(const g of l)if(out.length<n&&!out.includes(g))out.push(g);return out}
function picture(p,to){const i=mk("i","gpic",undefined,to);if(p.startsWith("skill:"))i.innerHTML=artOf(p.slice(6));else if(p.startsWith("title:")){const g=new Image();g.src=LOG.medal(+p.slice(6));g.alt="";i.append(g)}else i.innerHTML=JOBS.draw(p);return i}
function draw(el){el.innerHTML="";mk("h2","",undefined,el).textContent="Next goal";next().forEach((g,i)=>{const b=mk(g.go?"button":"div","goal"+(i?"":" first"),undefined,el);picture(g.pic,b);const w=mk("span","",undefined,b);mk("b","",g.name,w);mk("small","",g.sub,w);if(g.bar){const u=mk("u","",undefined,b);mk("i","",undefined,u).style.width=g.p*100+"%";mk("em","",g.bar,u)}if(g.go)b.onclick=()=>{g.go();SFX.play("tap")}})}
// ---------- welcome back ----------
// away: this long without playing and you are told where you were. Everything since then counts as one sitting
const AWAY=25*60000,COUNT=[["clears","cleared","a dungeon","dungeons"],["bosses","beat","a boss","bosses"],["champs","beat","a champion","champions"],["kills","defeated","an enemy","enemies"],["fish","caught","a fish","fish"],["jobs","finished","a bounty","bounties"],["chests","opened","a chest","chests"]];
const counts=()=>{const o={};for(const[k]of COUNT)o[k]=+stat[k]||0;for(const[k]of SK)o["l"+k]=levelOf(k==="craft"?craftXp:xp[k]);return o};
let recap=null,sessT=0;
function enter(){const s=stat.sess,now=Date.now(),ok=s&&typeof s==="object"&&s.from&&Number.isFinite(s.at)&&now>=s.at;recap=null;key="";told=new Set();cropT=4;quiet=0;
 if(ok&&now-s.at>AWAY){recap={t:0,l:tell(s,now)};for(const i of beds())told.add(idOf(i))}
 if(!ok||now-s.at>AWAY)stat.sess={at:now,from:counts()};else s.at=now;save()}
const since=ms=>{const m=ms/60000,h=m/60,d=h/24;return d>=13?round(d/7)+" weeks":d>=1.5?round(d)+" days":h>=20?"a day":h>=1.5?round(h)+" hours":h>=.8?"an hour":round(m/5)*5+" minutes"};
function where(){const s=lastAt;if(!s)return"";const at=s.at;if(at==="home"||at==="house")return"You were at home.";const T=TOWNS[at]||TOWNS[s.town],door=Object.keys(DUNGEONS).find(k=>open_(k)&&(ZONES[k]?at==="wild":at===townOf(k))&&Math.hypot(stopOf(k).x-s.x,stopOf(k).z-s.z)<9);if(door)return"You were outside "+DUNGEONS[door].name.replace(/^The /,"the ")+".";if(at==="wild"){const z=zoneAt(s.x,s.z)[0];return z&&ZONES[z]?"You were in "+ZONES[z].name.replace(/^The /,"the ")+".":"You were out in the wilds."}const n=(T?T.name:"town").replace(/^The /,"the ");return at==="bank"||at==="shop"?"You were in the "+at+" in "+n+".":"You were in "+n+"."}
function tell(s,now){const f=s.from,c=counts(),l=[],did=[],up=[];for(const[k,verb,one,many]of COUNT){const n=c[k]-(+f[k]||0);if(n>0&&did.length<2&&!(k==="bosses"&&did.length))did.push(verb+" "+(n>1?n.toLocaleString("en")+" "+many:one))}for(const[k,name]of SK){const a=+f["l"+k],b=c["l"+k];if(a&&b>a)up.push([b-a,name+" "+a+" to "+b])}up.sort((a,b)=>b[0]-a[0]);
 const w=where();if(w)l.push(["place",w]);if(did.length)l.push(["foes","You "+did.join(" and ")+"."]);if(up.length)l.push(["up","Went up: "+up.slice(0,2).map(u=>u[1]).join(", ")+(up.length>2?" and "+(up.length-2)+" more":"")+"."]);
 const p=beds();if(p.length)l.push(["herb",(p.length>1?"Your plants are ready: ":"Your plant is ready: ")+list_(names(p))+"."]);const g=next(1)[0];if(g)l.push([g.pic,"Next: "+g.name+". "+g.sub+"."]);return{ago:since(now-s.at),l}}
const PLACE='<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#ff5d7a" d="M3 0h6v1h1v1h1v4h-1v2H9v1H8v1H7v2H5v-2H4V9H3V8H2V6H1V2h1V1h1z"/><path fill="#fff" d="M4 3h4v3H4z"/></svg>',UP='<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#6fd257" d="M5 1h2v1h1v1h1v1h1v1h1v2H8v5H4V7H1V5h1V4h1V3h1V2h1z"/></svg>';
function greet(dt){const e=$("wback");if(!recap){if(!e.hidden)e.hidden=true;return}
 if(e.hidden){if(titled||fallen||trip||menu()||!lobby||!P)return;if((recap.t+=dt)<.7)return;const{ago,l}=recap.l;e.innerHTML="";mk("b","","Welcome back",e);mk("small","","It has been "+ago+".",e);for(const[p,t]of l){const r=mk("p","",undefined,e);if(p==="place"||p==="up")mk("i","gpic",undefined,r).innerHTML=p==="up"?UP:PLACE;else picture(p,r);mk("span","",t,r)}e.hidden=false;e.className="on";recap.t=0;SFX.play("page");return}
 recap.t+=dt;if(recap.t>14||playing||titled||queue||menu()||recap.t>4&&P.walk&&recap.t>7)close()}
function close(){const e=$("wback");if(!recap)return;recap=null;e.className="off";setTimeout(()=>{if(!recap)e.hidden=true},calm?0:260)}
// ---------- every frame ----------
function tick(dt){chip();if(titled)return;if(!told)enter();crops(dt);if(recap||!$("wback").hidden&&$("wback").className!=="off")greet(dt);if((sessT-=dt)<0){sessT=15;if(stat.sess){stat.sess.at=Date.now();if(!playing)save()}}}
addEventListener("pagehide",()=>{if(!titled&&stat.sess&&told){stat.sess.at=Date.now();save()}});
return{pin,pinned,button,next,all,draw,enter,tick,close,PIN,recap:()=>recap,ripe:beds,counts,quit:()=>{recap=null;told=null}}})();
