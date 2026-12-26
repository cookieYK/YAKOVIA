// Moving a hero to another device with a code or a QR picture, and the online backup.
// A hero is only ever in one place. Here it is locked first, then the code starts to work. Whoever catches it first has it, under a new private key,
// and this device lets go of its copy. The server's side of this is in server/src/moves.js
"use strict";
window.MOVE=(()=>{const{sin,cos,min,max,abs,PI,floor,ceil,random}=Math,SITE="https://cookieyk.github.io/YAKOVIA/",LONG=12,SHORT=8;
const mk=(tag,cls,text,to)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;to.append(e);return e};
const off=()=>navigator.webdriver&&/workers\.dev/.test(ROOMS);
// null: no answer. {slow}: asked too often
async function ask(body){if(off())return null;const stop=new AbortController(),t=setTimeout(()=>stop.abort(),body.save?20000:9000);try{const a=await fetch(ROOMS.replace(/^ws/,"http")+"/save",{method:"POST",body:JSON.stringify(body),signal:stop.signal});return a.ok?await a.json():a.status===429?{slow:true}:{bad:a.status}}catch(e){return null}finally{clearTimeout(t)}}
const get=(k)=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},put=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const spaced=c=>c.replace(/(.{4})(?=.)/g,"$1 "),newKey=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,"0")).join("");
const sealed=i=>!!(slots.list[i]&&slots.list[i].away),nm=c=>nameIn(c);
// ---------- leaving this device ----------
// the hero in play is kept in its own place, so that is emptied too
function vacate(i){if(i!==slots.on)return;loadAll(null);try{for(const k of CHAR_KEYS)localStorage.removeItem(k)}catch(e){}const to=slots.list.findIndex((c,j)=>c&&!c.away&&j!==i);if(to>=0){slots.on=to;loadAll(slots.list[to])}}
// and when it stays after all, it goes back in play
function unlock(i){const c=slots.list[i];delete c.away;if(i===slots.on)loadAll(c);saveSlots()}
async function send(i){const c=slots.list[i];if(!c||c.away||busy)return;busy="Getting a code";draw();if(i===slots.on){ownKeyOf(myLook);saveLook();stash()}else ownKeyOf(slots.list[i].look);saveSlots();const v=slots.list[i],own=v.look.own,a=await ask({act:"send",own,save:JSON.stringify({...v,away:undefined,fresh:undefined})});busy="";
 if(a&&a.moved){gone(own);return}if(!a||!a.code){fail(a);return}
 v.away={code:a.code};saveSlots();const kept=get("dgslots");if(!kept||!kept.list||!kept.list[i]||!kept.list[i].away){delete v.away;saveSlots();note="There is no room to save on this device.";draw();return}
 vacate(i);saveSlots();refit_();if(view){view="wait";note=""}SFX.play("beam");next=Date.now()+1300;draw();poll()}
const fail=a=>{note=a&&a.slow?"Too many tries. Wait a minute.":"Couldn't reach the server. Check your internet.";SFX.play("no");draw()};
let asking=false;async function poll(){const i=at,c=slots.list[i];if(asking||!c||!c.away)return;asking=true;const own=c.look.own,code=c.away.code;let a=await ask({act:"ask",own,code});if(a&&a.state==="held")a=await ask({act:"go",own,code});asking=false;const live=!!(a&&a.state==="waiting");if(c.away&&c.away.live!==live){c.away.live=live;saveSlots();if(view==="wait"&&at===i)draw()}
 if(a&&a.state==="taken"&&slots.list[i]===c)flown(i);else if(a&&a.state==="none"&&slots.list[i]===c){unlock(i);note="";if(view==="wait"&&at===i)show(i)}}
async function back(i){const c=slots.list[i];if(!c||!c.away||busy)return;busy="Calling back";draw();const a=await ask({act:"back",own:c.look.own,code:c.away.code});busy="";if(slots.list[i]!==c)return;if(!a||!a.state){fail(a);return}if(a.state==="taken"){flown(i);return}
 unlock(i);SFX.play("land");note=nm(c)+" is back on this device.";chosen=i;close();showChars();toast(nm(c)+" is back","Still on this device","#8dffd0")}
// caught by the other device: gone from here first, then the flight
function flown(i){const c=slots.list[i];slots.list[i]=null;if(i===slots.on)vacate(i);saveSlots();chosen=i;const n=nm(c),end=()=>{titleView("chars");toast(n+" has landed","On your other device","#8dffd0");SFX.play("found")};$("move").hidden=true;view="";if(titled&&!document.hidden)launch(c,end);else end()}
// ---------- a copy that was left behind ----------
// The server says this hero lives somewhere else now
const lost=new Set();function gone(own){if(own)lost.add(own)}
function goneTick(){if(!lost.size||film||busy||playing&&!titled||!titled&&(fallen||trip||queue))return;const own=[...lost][0];lost.delete(own);const live=!titled&&myLook.own===own;if(live)showTitle(true);const i=slots.list.findIndex(c=>c&&c.look&&c.look.own===own);if(i<0)return;const c=slots.list[i];if(c.away){flown(i);return}
 put("dglost",c);slots.list[i]=null;vacate(i);saveSlots();titleView("chars");left=nm(c);at=i;view="left";note="";$("move").hidden=false;draw();SFX.play("no")}
// ---------- landing on this device ----------
let typed_="",left="";const free=()=>slots.list.findIndex(c=>!c);
async function land(code){if(busy)return;const here=slots.list.find(c=>c&&(c.away&&c.away.code===code||c.stat&&c.stat.backup===code));if(here){note=here.away?"That is this device's own code. Type it on the other one.":nm(here)+" is already here.";SFX.play("no");draw();return}let i=slots.list[at]?free():at;if(i<0){note="All four places are taken. Make room first.";SFX.play("no");draw();return}
 // the new key is written down before asking, so a lost answer can be asked for again
 const had=get("dgland"),p=had&&had.code===code?had:{code,who:newKey()};if(!put("dgland",p)){note="There is no room to save on this device.";draw();return}busy="Looking up";draw();const a=await ask({act:code.length===LONG?"restore":"take",code,who:p.who});busy="";
 if(!a||a.slow){fail(a);return}if(a.wait){put("dgland",null);note="A backup can be brought back once a day. Try again in "+a.wait+(a.wait===1?" hour.":" hours.");SFX.play("no");draw();return}
 let c=null;try{c=JSON.parse(a.save)}catch(e){}if(!c||typeof c!=="object"||!c.look){put("dgland",null);note=a.none?"No hero is on the way with that code. Check the letters.":"That didn't work. Get a new code and try again.";SFX.play("no");draw();return}
 delete c.away;delete c.fresh;c.look.own=p.who;if(slots.list[i])i=free();slots.list[i]=c;saveSlots();const kept=get("dgslots");if(!kept||!kept.list||!kept.list[i]||kept.list[i].look.own!==p.who){slots.list[i]=null;note="There is no room to save on this device.";draw();return}
 if(code.length===SHORT)ask({act:"done",code,who:p.who});else{c.stat={...c.stat,backup:code};saveSlots()}put("dgland",null);arrive(i)}
function arrive(i){const c=slots.list[i],n=nm(c);chosen=i;$("move").hidden=true;view="";typed_="";incoming(c,()=>{enterAs(i);const t=TOWNS[c.spot&&c.spot.town]?c.spot.town:"hub";dropIn(true,t,TOWNS[t].at||[0,2.5]);fallen.say=n+" has landed";next=0;due=0})}
// ---------- the online backup ----------
let due=0,sent="",keeping=false;const forget=v=>JSON.stringify({...v,spot:0,tabs:0});
async function keepCopy(v,own,first){if(keeping)return null;keeping=true;const text=JSON.stringify({...v,away:undefined,fresh:undefined}),a=await ask({act:"keep",own,save:text});keeping=false;if(a&&a.moved){gone(own);return a}if(a&&a.code){sent=own+forget(v);put("dgkept",{...get("dgkept"),[own]:Date.now()})}return a}
function backTick(){const now=Date.now();if(!stat.backup||titled||now<due||!myLook.own||navigator.onLine===false)return;due=now+180000;const v=snapshot();if(sent===myLook.own+forget(v))return;keepCopy(v,myLook.own).then(a=>{if(!a)due=Date.now()+30000})}
// after something was given away the copy is made again at once, so a backup can't be used to have it twice
const soon=()=>{if(stat.backup)due=min(due,Date.now()+3000)};
const active=i=>i===slots.on;
async function backupOn(i){if(busy)return;busy="Making a copy";draw();if(active(i)){ownKeyOf(myLook);saveLook();stash()}else ownKeyOf(slots.list[i].look);const c=slots.list[i],a=await keepCopy(c,c.look.own);busy="";if(!a||!a.code){fail(a);return}setCode(i,a.code);SFX.play("unlock");note="";draw()}
function setCode(i,code){const c=slots.list[i];c.stat={...c.stat};if(code)c.stat.backup=code;else delete c.stat.backup;if(active(i)){if(code)stat.backup=code;else delete stat.backup;try{localStorage.setItem("dgstat",JSON.stringify(stat))}catch(e){}}saveSlots()}
async function backupOff(i){if(busy)return;busy="Turning it off";draw();const a=await ask({act:"stop",own:slots.list[i].look.own});busy="";if(!a||!a.ok){fail(a);return}setCode(i,"");note="The copy is wiped.";SFX.play("tap");draw()}
// ---------- the page ----------
let view="",at=0,busy="",note="",next=0,sure_=false,web=false;
function show(i,code){at=i;sure_=false;note="";view=slots.list[i]?slots.list[i].away?"wait":"start":"catch";if(code!==undefined)typed_=code;next=0;$("move").hidden=false;draw();SFX.play("open")}
function close(){if(busy)return;$("move").hidden=true;view="";web=false;SFX.play("tap");if(titled&&!$("tchars").hidden)showChars()}
const refit_=()=>{if(titled&&!$("tchars").hidden)showChars()};
const copy=async(t,b)=>{let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}b.textContent=ok?"Copied":"Write it down";SFX.play(ok?"unlock":"no")};
function draw(){const el=$("mvbox");if(!view)return;const keep=padFocus&&el.contains(padFocus)?padFocus.dataset.b:"";el.innerHTML="";const c=slots.list[at],btn=(t,f,cls,to)=>{const b=mk("button",cls||"",t,to);b.type="button";b.dataset.b=t;b.disabled=!!busy;b.onclick=f;return b},h=mk("h1","",{start:"Move or back up",wait:"Ready to fly",catch:"Catch a hero",left:"Your hero moved"}[view],el);h.id="mvhead";const box=mk("div","mvin",undefined,el),foot=document.createElement("div");foot.className="cfoot";const msg=()=>{const p=mk("p","mvnote",busy?busy+"...":note,box);p.setAttribute("role","status");p.classList.toggle("busy",!!busy)};
 function row(...l){return mk("div","mvrow",undefined,...l)}
 if(view==="start"){const a=mk("section","",undefined,box);mk("h2","","To another device",a);mk("p","","Get a code here and type it on the other phone or computer. "+nm(c)+" flies over and lives there from then on. A hero is only ever in one place.",a);btn("Get a code",()=>send(at),"go",a);
  const b=mk("section","",undefined,box),code=c.stat&&c.stat.backup;mk("h2","","Online backup",b);if(code){const t=(get("dgkept")||{})[c.look.own],m=t?floor((Date.now()-t)/60000):null;mk("p","","If this device is lost, this code brings "+nm(c)+" back. Keep it to yourself: whoever has it can take your hero.",b);mk("b","mvcode small",spaced(code),b);mk("small","",m===null?"The copy is kept up to date while you play.":"Last copy "+(m<1?"just now":m<60?m+(m===1?" minute":" minutes")+" ago":m<2880?ceil(m/60)+" hours ago":floor(m/1440)+" days ago")+". It is kept up to date while you play.",b);const r=row(b);btn("Copy code",e=>copy(code,e.currentTarget),"",r);btn(sure_?"Tap again to turn off":"Turn off",()=>{if(sure_){sure_=false;backupOff(at)}else{sure_=true;draw()}},"",r)}
  else{mk("p","","Keep a copy of "+nm(c)+" online in case this device is lost or breaks. It costs nothing and is kept up to date while you play.",b);btn("Turn on",()=>backupOn(at),"",b)}msg()}
 else if(view==="wait"){const w=mk("div","mvwait",undefined,box),cv=mk("canvas","",undefined,w),t=mk("div","",undefined,w);cv.setAttribute("aria-label","QR picture with the code");QR.draw(cv,SITE+"#land="+c.away.code,8);mk("b","mvcode",spaced(c.away.code),t);const o=mk("ol","",undefined,t);for(const s of["Open Yakovia on the other device","Choose an empty place, then Catch a hero","Type these letters"])mk("li","",s,o);mk("small","","Or point its camera at the square to play in the browser.",t);const p=mk("p","mvnote busy",busy?busy+"...":note||(c.away.live===false?"Waiting for the internet":nm(c)+" is waiting for the other device"),box);p.setAttribute("role","status");const r=row(box);btn("Call back",()=>back(at),"",r)}
 else if(view==="left"){mk("p","",left+" was caught by another device and lives there now, so this copy is gone. A hero is only ever in one place.",box);mk("p","","To bring "+left+" here, choose Move or back up on that device.",box)}
 else{mk("p","",web?"A hero is on the way. They will live in this browser. If you play in the app or from your Home Screen, type the code there instead.":"Type the 8 letters shown on your other device, or the 12 letters of a backup.",box);const bx=mk("div","mvboxes",undefined,box);for(let i=0;i<LONG;i++){const e=mk("i",(i===typed_.length?"at":"")+(i>=SHORT&&typed_.length<=SHORT?" far":"")+(i%4===0&&i?" gap":""),typed_[i]||"",bx)}bx.setAttribute("aria-label",typed_?"Code so far: "+[...typed_].join(" "):"No letters yet");const k=mk("div","mvkeys",undefined,box);for(const l of LETTERS+"-"){const b=btn(l==="-"?"\u232b":l,()=>key(l),"",k);if(l==="-")b.setAttribute("aria-label","Delete last letter")}msg()}
 el.append(foot);btn(view==="catch"?"Back":view==="left"?"Got it":"Close",close,view==="left"?"go":"",foot);if(view==="catch"){const b=btn("Catch",()=>land(typed_),"go",foot);b.disabled=!!busy||typed_.length!==SHORT&&typed_.length!==LONG}
 if(keep){const b=[...el.querySelectorAll("button")].find(b=>b.dataset.b===keep&&!b.disabled);if(b)focusOn(b)}}
function key(l){if(busy)return;if(l==="-")typed_=typed_.slice(0,-1);else if(typed_.length<LONG)typed_+=l;note="";SFX.play("tap");draw()}
function onKey(e){if($("move").hidden||view!=="catch"||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==="Backspace")key("-");else if(e.key==="Enter"&&e.target.tagName!=="BUTTON"&&(typed_.length===SHORT||typed_.length===LONG))land(typed_);else if(e.key.length===1&&LETTERS.includes(e.key.toUpperCase()))key(e.key.toUpperCase());else return;e.preventDefault();e.stopPropagation()}
function onPaste(e){if($("move").hidden||view!=="catch"||busy)return;const t=[...((e.clipboardData&&e.clipboardData.getData("text"))||"").toUpperCase()].filter(c=>LETTERS.includes(c)).join("");if(t.length===SHORT||t.length===LONG){typed_=t;note="";draw()}}
// ---------- the flight ----------
// Takeoff here is the fall into the wilds the other way round: up through the same clouds, and away
let film=null;const UP=1.7,ROCKET=.62,CLOUDS=2.7,AWAY=.95,COMING=2.1;
const tag=t=>{$("mvsay").textContent=t;$("mvsay").hidden=!t};
function launch(c,end){$("stage").classList.add("flying");const m=makeHuman(heroOf(c.look,c.gear)),p=P.m.position;m.position.set(p.x,0,p.z+.4);P.m.visible=false;if(pet)pet.m.visible=false;world.add(m);film={kind:"up",t:0,m,end,ray:callBeam(m),x:p.x,z:p.z+.4,n:nm(c)};tag(film.n+" is taking off");$("fade").style.opacity=0}
function incoming(c,end){if(calm){end();return}$("stage").classList.add("flying");P.m.visible=false;if(pet)pet.m.visible=false;const m=makeHuman(heroOf(c.look,c.gear)),tail=[];m.userData.shade.visible=m.userData.wisp.visible=false;for(let i=0;i<26;i++){const s=.34-i*.008,q=cube(s,s,s,0,0,0,[0x8dffd0,0xffffff,0xffe9b0][i%3],1);world.add(q);tail.push(q)}world.add(m);const air=skyRush(.6);world.add(air);air.position.y=60;scene.background=sky();film={kind:"in",t:0,g:m,tail,air,end,path:[]};tag(nm(c)+" is coming in");SFX.play("sky")}
function done(){const f=film;film=null;tag("");$("stage").classList.remove("flying");if(f.m)world.remove(f.m);if(f.ray)beams=beams.filter(s=>s!==f.ray||world.remove(s.g));if(f.air)world.remove(f.air);if(f.g){world.remove(f.g);for(const q of f.tail)world.remove(q)}if(f.spark)world.remove(f.spark);if(P&&P.m)P.m.visible=true;if(pet)pet.m.visible=true;camSnap=true;$("fade").style.opacity=0;f.end()}
function filmTick(dt){const f=film;f.t+=dt;fxTick(dt);if(f.kind==="in"){const k=min(1,f.t/COMING),e=k*k*k,u=f.g.userData,q=min(1,e*1.25);
 // from a speck far off, past the camera, head first with a trail of light
 f.g.position.set(-9+q*10.6,60+7.5-q*7.6+sin(k*PI)*1.6,-46+e*52.5);animate(f.g,dt,false,false,"walk");f.g.rotation.y=.35;u.rig.rotation.set(1.15-.25*k,0,sin(f.t*2.2)*.3);u.rig.position.set(0,.4,-.4);u.arms.forEach((a,i)=>a.rotation.set(-.1,0,(i?1:-1)*(2.8+sin(f.t*17+i)*.05)));u.legs.forEach((l,i)=>l.rotation.set(sin(f.t*10+i*3)*.16,0,(i?1:-1)*.06));u.head.rotation.set(-.75,0,0);
 f.path.unshift([f.g.position.x,f.g.position.y+.35,f.g.position.z-.7]);f.tail.forEach((q,i)=>{const j=i*.55,s=f.path[min(f.path.length-1,floor(j))],o=f.path[min(f.path.length-1,ceil(j))],w=j-floor(j);q.position.set(s[0]+(o[0]-s[0])*w+sin(i*2.4+f.t*18)*.016*i,s[1]+(o[1]-s[1])*w+cos(i*1.7+f.t*16)*.016*i,s[2]+(o[2]-s[2])*w);q.rotation.set(i,f.t*5+i,0);q.scale.setScalar(1-i/28)});for(const m of f.air.children){m.position.y+=m.speed*dt*.12;if(m.position.y>8)m.position.y-=16}if(!f.woosh&&k>.72){f.woosh=true;SFX.play("fall",{vol:.6})}$("fade").style.opacity=max(0,1-f.t*4,(k-.93)/.07);if(k>=1)done();return}
 const m=f.m,u=m.userData;let t=f.t;animate(m,dt,false,false,"walk");
 // held up by the beam, a look at the sky
 if(t<UP){const k=t/UP;m.position.y=.5*k*k*(3-2*k)+sin(t*3)*.03;floatPose(u,.9,t);u.head.rotation.x=-.45*min(1,k*2);if(k>.8)u.rig.scale.set(1+.1*(k-.8)*5,1-.16*(k-.8)*5,1+.1*(k-.8)*5);u.shade.position.y=.012-m.position.y;return}t-=UP;
 if(!f.go){f.go=true;u.rig.scale.set(.94,1.1,.94);endBeam(f.ray);SFX.play("dash");SFX.play("sky",{delay:.15});if(!calm)shake=.25;for(let i=0;i<18;i++){const a=i/18*6.283,q=chip(.12,.12,.12,f.x+cos(a)*.4,.1,f.z+sin(a)*.4,i%3?0x8dffd0:0xffffff);fxs.push({m:q,vx:cos(a)*3.2,vz:sin(a)*3.2,life:.5})}}
 const fly=(k=1)=>{u.arms.forEach((a,i)=>a.rotation.set(-.1,0,(i?1:-1)*(2.75+sin(f.t*17+i)*.05)*k));u.legs.forEach((l,i)=>l.rotation.set(sin(f.t*9+i*3)*.14+.1,0,(i?1:-1)*.05));u.head.rotation.set(-.35,0,0)};
 if(t<ROCKET){const k=t/ROCKET;m.position.y=.5+13*k*k;u.shade.visible=false;fly(min(1,k*2));$("fade").style.opacity=max(0,(k-.75)*4);return}t-=ROCKET;
 if(!f.air){f.air=skyRush();world.add(f.air);u.wisp.visible=false;tag(f.n+" is on the way");scene.background=sky()}
 const x=max(0,t-CLOUDS),e=x/AWAY;m.position.y=60;f.air.position.set(f.x,60,f.z);for(const q of f.air.children){q.position.y-=q.speed*dt*(1+e*1.5);if(q.position.y<-8)q.position.y+=16}
 fly();u.rig.rotation.set(-.22+sin(t*1.9)*.08,0,sin(t*1.3)*.16);m.rotation.y=sin(t*1.1)*.7;$("fade").style.opacity=max(0,1-t*5);
 // a last push, and only a spark is left
 if(e>0){const k=min(1,e);m.position.y=60+k*k*7;m.position.z=f.z-k*k*16;m.scale.setScalar(max(.02,1-k*.9));if(k>.7&&!f.spark){f.spark=new THREE.Group();for(const[a,b]of[[.12,1.5],[1.5,.12],[.3,.3]])f.spark.add(cube(a,b,.05,0,0,0,0xfff6d0,1));world.add(f.spark);SFX.play("coin")}if(f.spark){const s=sin(min(1,(k-.7)/.3)*PI);f.spark.position.copy(m.position);f.spark.scale.setScalar(max(.01,s));f.spark.rotation.z=k*3;m.visible=k<.85}}
 if(e>=1){$("fade").style.opacity=min(1,(x-AWAY)*3);if(x>AWAY+.45)done()}}
function shoot(cam,sun,lamp){const f=film,tall=cam.aspect<1;let x=0,y=60,z=0;if(f.kind==="in"){cam.fov=tall?52:38;cam.position.set(0,60,6.5);cam.lookAt(0,60.6,0)}
 else{const p=f.m.position,t=f.t;x=f.x;z=f.z;y=p.y;const s=(random()-.5)*shake;if(t<UP+ROCKET){const k=min(1,t/UP),q=max(0,t-UP)/ROCKET;cam.fov=tall?50:36;cam.position.set(x+1.4-k*.5+s,1.05-.35*k,z+5.4-k*.7+s);cam.lookAt(x,.85+min(5.5,p.y*.75),z)}else{const k=min(1,(t-UP-ROCKET)/CLOUDS),a=t*.8;cam.fov=tall?46:34;y=60;cam.position.set(x+sin(a)*.9,60-.95,z+4.4+k*1.4);cam.lookAt(p.x,p.y+.8,p.z)}}
 cam.updateProjectionMatrix();sun.position.set(x-4,y+11,z+4);sun.target.position.set(x,y,z);lamp.position.set(x+1,y+1.6,z+3);camSnap=true}
// ---------- every frame, and at the start ----------
function tick(dt){goneTick();backTick();if(!titled||film)return;const now=Date.now();if(now<next||document.hidden)return;next=now+(view==="wait"?1300:20000);if(view==="wait"){poll();return}if(!busy&&view===""){const i=slots.list.findIndex(c=>c&&c.away);if(i>=0){const was=at;at=i;poll().finally(()=>{if(!view)at=was})}}}
function start(){const h=/^#land=([A-Za-z]{8}|[A-Za-z]{12})$/.exec(location.hash);if(h){try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}const i=free();titleView("chars");web=true;chosen=i<0?chosen:i;showChars();at=i<0?0:i;view="catch";typed_=[...h[1].toUpperCase()].filter(c=>LETTERS.includes(c)).join("");note=i<0?"All four places are taken. Make room first.":"";$("move").hidden=false;draw();return}
 // the answer was lost last time, or the game was closed: ask once more
 const p=get("dgland");if(p&&typeof p.code==="string"&&/^[a-f0-9]{32}$/.test(p.who||"")&&free()>=0){titleView("chars");show(free(),p.code);land(p.code)}}
// from the settings: the hero being played
function mine(){if(playing){say("Finish your run first");SFX.play("no");return}closeBag();$("vault").hidden=true;showTitle(true);show(slots.on)}
function wire(){$("setmove").onclick=mine;addEventListener("keydown",onKey,true);addEventListener("paste",onPaste);$("move").addEventListener("click",e=>{if(e.target===$("move")&&!busy)close()})}
return{show,close,tick,wire,start,sealed,gone,soon,shoot,filmTick,land,key,get film(){return film},_:{launch,incoming,poll,view:()=>view,next:v=>{next=v},backTick,due:v=>{due=v},note:()=>note}}})();
