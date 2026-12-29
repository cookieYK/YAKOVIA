// Visiting other players' homes. The room server keeps the newest layout of each home, so you can look in even when nobody is there.
// While you visit, `home` is a copy of theirs and your own waits in `own`: nothing can be taken, moved or saved, and leaving puts yours back
"use strict";
window.VISIT=(()=>{const{min,max,floor}=Math,WHO=["Everyone","Friends","Nobody"],MOST=1600;let guest=null,own=null,next=null;
const off=()=>navigator.webdriver&&/workers\.dev/.test(ROOMS);
async function post(body){if(off())return null;const stop=new AbortController(),t=setTimeout(()=>stop.abort(),9000);try{const a=await fetch(ROOMS.replace(/^ws/,"http")+"/home",{method:"POST",body:JSON.stringify(body),signal:stop.signal});return a.ok?await a.json():a.status===429?{slow:true}:a.status===404?{none:true}:null}catch(e){return null}finally{clearTimeout(t)}}
const mine=()=>guest?own:home;
// ---------- what is sent ----------
const secs=t=>max(0,Math.round((Date.now()-t)/1000));
function wear(it){const o=HOUSE.outfit(it),s={};if(!Object.keys(o).length)return null;const souls=SOUL.wornSouls({worn:o,soul:HOUSE.stones(it)});return{w:o,...(souls?{s:souls}:s)}}
function pack_(){HOUSE.ready();const h=home,names=[],items=h.items.filter(i=>PIECES[i.k]).slice(0,MOST).map(i=>{let n=names.indexOf(i.k);if(n<0)n=names.push(i.k)-1;const a=[n,i.x,i.y,i.r||0,i.in?1:0],e={};if(i.s)Object.assign(e,{s:i.s,t:secs(i.t)});if(i.n)Object.assign(e,{n:i.n,t:secs(i.t)});if(AUTO.busy(i))e.j=1;if(GROVE.planted(i))Object.assign(e,{g:i.g,t:secs(i.t),...(i.f?{f:1}:{})});if(i.w)e.w=i.w;if(i.v)e.v=i.v;if(i.c!==undefined&&PIECES[i.k].hues)e.c=i.c;if(i.k==="mannequin"){const o=wear(i);if(o)e.o=o}if(Object.keys(e).length)a.push(e);return a}),wins={};
 for(const k of TROPHY.LIST)if(h.items.some(i=>TROPHY.of(i.k)===k))wins[k]=TROPHY.wins(k);
 return{v:2,at:h.at||null,isle:h.isle||"",stage:h.stage||0,land:h.land,rooms:h.rooms||{},look:h.look||{},out:FACADE.clean(h.out),song:h.song||"",names,items,wins,pets:Object.keys(PETS).filter(k=>pets.owned[k]&&k!==pets.active),fish:HOUSE.caught()}}
// the same thing without the clocks, to see whether anything really changed
const shape=o=>JSON.stringify(o,(k,v)=>k==="t"||k==="cut"?undefined:v);
const watched=()=>!!net&&[...net.peers.values()].some(with_);let sent="",at=0,busy=false;async function push(now){const me=whoAmI();if(guest||!me||!home||home.stage===undefined||titled||busy||off())return false;const o=pack_(),key=me.own+(home.vis|0)+shape(o);if(key===sent)return true;busy=true;at=Date.now()+(watched()?12000:45000);const a=await post({own:me.own,name:me.name,home:JSON.stringify(o),who:home.vis|0});busy=false;if(a&&a.moved){MOVE.gone(me.own);return false}if(a&&a.ok){sent=key;return true}if(now)at=Date.now()+15000;return false}
// ---------- what comes back: keep only what the game itself could have made ----------
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,has=(o,k)=>typeof k==="string"&&Object.hasOwn(o,k),obj=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{};
function clean(o,age){o=obj(o);if(!Array.isArray(o.items)||!Array.isArray(o.names))return null;const now=Date.now(),back=s=>now-(max(0,+s||0)+age)*1000,old=o.v!==2,W_=old?20:GW,D_=old?27:GD,Y_=old?-18:0,h={v:old?1:2,stage:int(o.stage,0,HOUSE.STAGE.length-1)?o.stage:0,land:[0],rooms:{},look:{},out:FACADE.clean(o.out),cut:{},best:{},items:[],song:typeof o.song==="string"?o.song.slice(0,12):""};
 if(Array.isArray(o.land))for(const i of o.land)if(int(i,1,LAND.length-1)&&!h.land.includes(i))h.land.push(i);const R=obj(o.rooms),L=obj(o.look);for(const k in HOUSE.ROOM){if(HOUSE.ROOM[k].by&&HOUSE.KINDS.includes(R[k])&&HOUSE.ROOM[k].st<=h.stage)h.rooms[k]=R[k];const l=obj(L[k]),q={};if(has(HOUSE.WALL,l.w))q.w=l.w;if(has(HOUSE.FLOOR,l.f))q.f=l.f;if(int(l.c,0,PROPS.DYE.length-1))q.c=l.c;if(q.w||q.f||q.c!==undefined)h.look[k]=q}
 const names=o.names.map(k=>has(PIECES,k)&&!PIECES[k].style?k:null),fits=(k,x,y,r,inn)=>{const[w,d]=spanOf(k,r);return x+w<=(inn?HOUSE.WIDE:W_)&&y+d<=(inn?HOUSE.DEEP:D_)&&y>=(inn?0:Y_)};
 for(const a of o.items.slice(0,MOST)){if(!Array.isArray(a))continue;const[n,x,y,r,inn,e]=a,k=names[n];if(!k||!int(x,0,99)||!int(y,-18,99)||!int(r,0,3)||!fits(k,x,y,r,!!inn))continue;const it={k,x,y,r},m=obj(e);if(inn)it.in=1;if(k==="crop"&&has(CROPS,m.s)){it.s=m.s;it.t=back(m.t)}if(SMELT[k]&&int(m.n,1,99)){it.n=m.n;it.t=back(m.t)}if(AUTO.is(k)&&m.j===1)it.j={n:1};if(GROVE.is(k)&&GROVE.has(m.g)){it.g=m.g;it.t=back(m.t);if(m.f===1)it.f=1}if(k==="plaque"&&ALL_ARMS.includes(m.w))it.w=m.w;if(PIECES[k].hues&&int(m.c,0,PROPS.DYE.length-1))it.c=m.c;if(k==="picture"&&int(m.v,0,HOUSE.ART.length-1))it.v=m.v;
  if(k==="mannequin"&&m.o){const w=obj(obj(m.o).w),s=obj(m.o.s),worn={},soul={};for(const p of WORN_ON){if(typeof w[p]!=="string"||!(p==="cape"?has(CAPES,w[p]):p==="amulet"?AMULET.has(w[p]):isPiece(w[p],p)))continue;worn[p]=w[p];if(p!=="cape"&&p!=="amulet"&&has(SOUL.STONES,s[p]))soul[w[p]+"_"+p]=s[p]}it.worn=worn;it.soul=soul}h.items.push(it)}
 if(ISLAND.opened&&has(ISLAND.STYLES,o.isle)&&o.isle!=="first")h.isle=o.isle;if(!old&&Array.isArray(o.at)&&int(o.at[0],GX,-GX)&&int(o.at[1],GZ,GZ+GD)&&int(o.at[2],0,3)&&ISLAND.coast(o.at[0],o.at[1])>4)h.at=o.at.slice(0,3);ISLAND.carry(h);
 const wins={};for(const k of TROPHY.LIST)if(int(obj(o.wins)[k],0,99999))wins[k]=o.wins[k];
 return{home:h,wins,pets:(Array.isArray(o.pets)?o.pets:[]).filter((k,i,l)=>has(PETS,k)&&l.indexOf(k)===i),fish:HOUSE.fishOf(Array.isArray(o.fish)?o.fish:[])}}
// ---------- going there ----------
let asking=false;const tell_=(t,quiet)=>{const f=$("fmsg");if(!$("bag").hidden&&page==="friends"){f.classList.remove("fine");f.textContent=t}else say(t);if(!quiet)SFX.play("no")};
const WHY={none:n=>"No character is called "+n+".",shut:n=>n+"'s home is closed to visitors.",friends:n=>n+"'s home is open to friends only.",empty:n=>n+"'s home isn't on the map yet. It opens once they play the newest version.",off:()=>"Couldn't reach the server. Check your internet.",slow:()=>"Too many visits. Wait a minute and try again.",later:()=>"Homes can't be visited yet. Try again later."};
async function fetch_(name,since){const me=whoAmI(),a=await post({find:name,own:me?me.own:"",since:since||0});if(!a)return{why:"off"};if(a.slow)return{why:"slow"};if(a.none)return{why:"later"};if(!a.name)return{why:"none"};if(a.shut)return{why:a.shut===1?"friends":"shut",name:tidy(String(a.name))};if(a.same)return{same:true};if(!a.home)return{why:"empty",name:tidy(String(a.name))};
 let o=null;try{o=clean(JSON.parse(a.home),max(0,+a.age||0))}catch(e){}return o?{...o,name:tidy(String(a.name)),v:a.at}:{why:"empty",name:tidy(String(a.name))}}
const cant=()=>playing||queue?"Finish your dungeon run first.":titled||fallen||trip||build||HOUSE.busy()||asking?"Try again in a moment.":"";
// true once you are on your way
async function go(name){name=tidy(name||"");if(!name)return false;const no=cant();if(no){tell_(no);return false}if(sameName(name,myLook.name||"")){if(guest||!atHouse()){closeAll();travel("home",[HOMEGATE.x,HOMEGATE.z+1.5],0);next={own:true}}return true}
 asking=true;const f=$("fmsg");if(!$("bag").hidden&&page==="friends"){f.classList.add("fine");f.textContent="On the way to "+name}const a=await fetch_(name);asking=false;if(a.why){tell_(WHY[a.why](a.name||name));return false}const wait=cant();if(wait){tell_(wait);return false}if(!$("bag").hidden)f.textContent="";
 closeAll();next=a;travel("home",[HOMEGATE.x,HOMEGATE.z+1.5],0);return true}
function closeAll(){closeBag();$("vault").hidden=true;$("peek").hidden=true;closeCrew()}
// called whenever a place is built. Swaps the homes over before anything is drawn
function arrive(place){const inside=place==="home"||place==="house",n=next;next=null;if(guest&&(!inside||n))leave();if(!inside||!n||n.own)return;own=home;guest=n;home=n.home;seen=0;again=Date.now()+15000;setTimeout(()=>{if(guest===n&&!trip_())cut(n.name+"'s home","Look around, sit down and make yourself at home",2.8)},700)}
const trip_=()=>titled||playing;
function leave(){if(!guest)return;home=own;guest=null;own=null}
// sit down, and pet the pets. Everything else is theirs
const FOR_ALL=["Sit","Pet"];
function uses(){let best=null,bd=.95;HOUSE.uses((d,o)=>{if(o&&FOR_ALL.includes(o.text)&&d<bd){bd=d;best=o}});return best}
const hint=()=>"Visiting "+guest.name+(indoors()?" · "+HOUSE.TYPE[HOUSE.typeOf(HOUSE.hereR())].name:"");
// ---------- who else is here ----------
let told="",toldAt=0,seen=0,again=0;const key=()=>atHouse()?[guest?guest.name:tidy(myLook.name||""),indoors()?1:0]:null;
function heard(q,a){if(!Array.isArray(a)||a.length!==2||typeof a[0]!=="string"||a[1]!==0&&a[1]!==1)return;const n=tidy(a[0]),was=q.at;q.at=[n,a[1]];q.atT=performance.now();
 if(!q.shy&&(!was||!sameName(was[0],n)||q.gone_)&&n&&sameName(n,myLook.name||"")&&!sameName(n,q.name)){q.gone_=false;say(q.name+" is visiting your home");SFX.play("friend")}}
const with_=q=>{const k=key();return!!k&&!!q.at&&q.area===2&&k[1]===q.at[1]&&!!k[0]&&sameName(k[0],q.at[0])};
const where=q=>q.area!==2||!q.at?"":sameName(q.at[0],q.name)?"At home":sameName(q.at[0],myLook.name||"")?"At your home":"At "+q.at[0]+"'s home";
async function refresh(){const g=guest,a=await fetch_(g.name,g.v);if(guest!==g||a.same||a.why&&a.why!=="friends"&&a.why!=="shut")return;if(a.why){say(WHY[a.why](g.name));wayBack();return}if(trip||P.sit&&indoors())return;const moved=JSON.stringify([a.home.stage,a.home.rooms,a.home.look,a.home.out,a.home.land,a.home.at,a.home.isle])!==JSON.stringify([g.home.stage,g.home.rooms,g.home.look,g.home.out,g.home.land,g.home.at,g.home.isle]);guest=a;home=a.home;if(moved){next=null;const p=P.m.position,xz=[p.x,p.z],ry=P.m.rotation.y;openLobby(lobby.place,xz);P.m.rotation.y=ry}else drawHome()}
const wayBack=()=>{const T=TOWNS[town];travel(town,spun(T.portal,0,1.7),T.portal.r||0)};
function tick(){const now=Date.now();if(next&&!trip)next=null;if(!titled&&!playing&&!guest&&home&&now>at){at=now+5000;if(watched()||now>(tick.slow||0)){tick.slow=now+60000;push()}}
 if(net&&net.visit&&lobby&&!titled&&!fallen&&!trip&&!asking){const v=net.visit;net.visit=null;if(!cant())go(v)}
 if(guest&&now>again){again=now+15000;refresh()}
 const n=net;if(n)for(const q of n.peers.values())if(q.area!==2)q.gone_=true;if(!n||!n.ws||!n.id||titled||playing)return;const k=key(),s=k?JSON.stringify(k):"";if(s&&(s!==told||now>toldAt)){told=s;toldAt=now+3000;tell(n,'{"t":"s","s":{"at":'+s+"}}")}else if(!s)told=""}
// ---------- buttons ----------
const label=()=>{$("setguest").textContent=WHO[(mine()||{}).vis|0]};
function allow(k){const h=mine();if(!h){say("You have no home yet. Step through the purple portal in town");return}h.vis=k;if(guest)try{localStorage.setItem("dghome",JSON.stringify(h))}catch(e){}else saveHome();label();at=0;tick.slow=Date.now()+2500;setTimeout(()=>push(true),2600)}
function wire(){label();
 $("pkhome").onclick=()=>{const o=SOCIAL.who();if(o){SOCIAL.close();go(o.name)}}}
return{get on(){return!!guest},get wins(){return guest?guest.wins:{}},get pets(){return guest?guest.pets:[]},get fish(){return guest?guest.fish:[]},get name(){return guest?guest.name:""},mine,go,arrive,leave,uses,hint,heard,with:with_,where,tick,wire,label,allow,_:{push,pack:pack_,clean,refresh,next:v=>{next=v}}}})();
