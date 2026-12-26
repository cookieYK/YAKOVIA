// Being around other people: emotes everyone near you can see, a closer look at whoever you tap, and the pets that follow other players
"use strict";
window.SOCIAL=(()=>{const{min,max,sin,cos,PI,hypot,atan2,abs}=Math;
// ---------- emotes ----------
// hold: goes on until you move. The first four are on the D-pad in town: up, right, down, left
const LIST=[["wave","Wave"],["cheer","Cheer"],["sit","Sit",1],["dance","Dance",1],["laugh","Laugh"],["bow","Bow"]],HOLD=5.5,AGAIN=2.4;
const holds=k=>LIST.some(e=>e[0]===k&&e[2]),known=k=>LIST.some(e=>e[0]===k);
let mine="",beat=0,open=false,pics=null,picKey="";
const free=()=>!!P&&!!P.m&&!titled&&!fallen&&!dying&&!trip&&!build&&!task&&!win&&!P.sit&&!climb&&!(P.roll>0)&&!(P.swing>0)&&!(playing&&J.intro)&&(playing||!!lobby)&&P.m.position.y<1.5&&!P.m.userData.air;
const send=k=>{if(net&&net.id)tell(net,JSON.stringify({t:"s",s:{em:k}}))};
function act(m,k,n=HOLD){const u=m.userData;if(u.critter)return;if(k===""){u.till=0;if(u.act&&known(u.act)&&holds(u.act))u.act=null;return}if(u.act===k&&holds(k)){u.till=u.t+n;return}emote(m,k);u.till=holds(k)?u.t+n:0}
function go(k){shut();if(!known(k)||menu())return false;if(!free())return false;face(k);act(P.m,k,1e6);mine=k;beat=AGAIN;send(k);SFX.play({cheer:"emo_cheer",laugh:"emo_laugh",sit:"step_dirt",dance:"emo_dance"}[k]||"emo_wave",{vol:.8});
 if(pet&&!pet.m.userData.critter){if(k==="dance")emote(pet.m,"dance");else if(k==="cheer"||k==="laugh")emote(pet.m,"hop")}
 if(lobby)FOLK.answer(k);return true}
// a wave or a bow is for somebody: turn to whoever is closest. The rest you do for the camera
function face(k){const p=P.m.position;let a=playing||camFree?turnCam:0,bd=5;if(k==="wave"||k==="bow"){const l=lobby?people().map(o=>o.m.position).concat(FOLK.near()):net?[...net.peers.values()].filter(q=>q.m&&q.m.visible).map(q=>q.m.position):[];for(const q of l){const d=hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;a=atan2(q.x-p.x,q.z-p.z)}}}P.face=[sin(a),cos(a)];P.turnTo=a}
function stop(){if(!mine)return;if(P&&P.m)act(P.m,"");if(holds(mine))send("");mine=""}
// someone else's. Everyone is drawn a moment late, so the emote waits for them to have stopped walking
function heard(q,k){if(k!==""&&!known(k))return;q.emo={k,at:performance.now()+(q.lag||0)+70}}
// pictures of your own hero doing each one
function draw(){const key=JSON.stringify([myLook,gear.worn,gear.soul]);if(pics&&picKey===key)return pics;picKey=key;pics={};const r=mug.r||(mug.r=LOOK.finish(new THREE.WebGLRenderer({antialias:true,alpha:true})));r.setSize(168,168);
 const sc=new THREE.Scene(),cm=new THREE.PerspectiveCamera(27,1,.1,10);cm.position.set(.7,1.05,3.9);cm.lookAt(0,.62,0);sc.add(new THREE.HemisphereLight(0xdcecff,0x2a1e44,1));const l=new THREE.DirectionalLight(0xffffff,.6);l.position.set(2,3,3);sc.add(l);
 for(const[k]of LIST){const m=makeHuman({...hero(),weapon:null});m.userData.wisp.visible=false;m.userData.t=.4;sc.add(m);emote(m,k);m.userData.till=99;const to={wave:.36,cheer:.42,sit:.9,dance:.62,laugh:.5,bow:.75}[k];for(let t=0;t<to;t+=1/60)animate(m,1/60,false,false,"walk");m.rotation.y=k==="sit"?.75:k==="bow"?.8:.15;if(k==="sit")cm.position.y=1.3;r.render(sc,cm);pics[k]=r.domElement.toDataURL();sc.remove(m);m.traverse(o=>{if(o.geometry)o.geometry.dispose()})}return pics}
function show(){if(!free()||menu())return;const el=$("emow"),im=draw();el.innerHTML="";LIST.forEach(([k,n],i)=>{const b=document.createElement("button"),g=new Image(),t=document.createElement("span"),h=document.createElement("i");g.src=im[k];g.alt="";t.textContent=n;h.textContent=i+1;b.append(g,t,h);b.onclick=()=>go(k);el.append(b)});{const b=document.createElement("button");b.id="phbtn";b.textContent="Photo mode";b.onclick=()=>PHOTO.open();el.append(b)}el.hidden=false;open=true;$("emo").setAttribute("aria-expanded","true");SFX.play("tap")}
function shut(){if(!open)return;open=false;$("emow").hidden=true;$("emo").setAttribute("aria-expanded","false")}
const toggle=()=>open?shut():show();
// ---------- other players' pets ----------
function petOff(q){if(!q.pm)return;const m=q.pm;q.pm=null;if(m.parent)m.parent.remove(m);m.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
function pets_(dt){let made=false;for(const q of net.peers.values()){const on=q.pet&&q.m&&q.m.visible&&q.m.parent&&!(q.hp===0&&playing);if(!on){if(q.pm)q.pm.visible=false;continue}
  if(q.pm&&q.pmk!==q.pet)petOff(q);if(!q.pm){if(made)continue;made=true;q.pm=PETS[q.pet].make();q.pmk=q.pet;q.pm.position.set(q.m.position.x+.7,0,q.m.position.z+.45);q.pgo=false;q.pw=2}
  const m=q.pm,a=m.position,p=q.m.position,dx=p.x-a.x,dz=p.z-a.z,d=hypot(dx,dz)||1;if(m.parent!==q.m.parent)q.m.parent.add(m);m.visible=true;let go_=false;if(d>5.5)a.set(p.x+.7,0,p.z+.5);else if(d>(q.pgo?1:1.45)){go_=true;const v=min(6.5,1.2+(d-.9)*3.2)*dt;a.x+=dx/d*v;a.z+=dz/d*v;m.rotation.y+=turnBy(atan2(dx,dz)-m.rotation.y)*min(1,dt*10)}q.pgo=go_;
  if(!go_&&(q.pw-=dt)<0){q.pw=4+Math.random()*5;emote(m,["hop","wiggle","dance"][Math.random()*3|0])}animate(m,dt,go_,false,"walk")}}
// ---------- a closer look ----------
// everybody you could look at: players online, and the stand-ins when you play alone
const people=()=>net?[...net.peers.values()].filter(q=>q.m&&q.m.visible).map(q=>({q,m:q.m,name:q.name,level:q.level,opts:q.opts,pet:q.pet,petName:q.petName,title:q.title})):lobby&&lobby.others?lobby.others.filter(o=>o.opts&&o.m.visible).map(o=>({m:o.m,name:o.name,opts:o.opts,npc:true})):[];
let who=null,petM=null;
function tapped(x,y){if(!P||titled||fallen||trip||playing||!lobby||menu()||build)return false;const r=$("stage").getBoundingClientRect(),v=new THREE.Vector3(),c=activeCam(),k=(typeof uiZ==="number"?uiZ:1);let best=null,near=40*k;for(const o of people()){v.set(o.m.position.x,o.m.position.y+.65+hereY(o.m.position.x,o.m.position.z),o.m.position.z).project(c);if(v.z>1)continue;const d=hypot((v.x+1)/2*r.width+r.left-x,((1-v.y)/2*r.height+r.top-y)*.8);if(d<near){near=d;best=o}}if(best)look(best);return!!best}
// with keys or a controller: whoever stands right by you
function near(){if(!lobby||trip||menu())return null;const p=P.m.position;let best=null,bd=1.35;for(const o of people()){const d=hypot(o.m.position.x-p.x,o.m.position.z-p.z);if(d<bd){bd=d;best=o}}return best&&{text:"Inspect",go:()=>look(best)}}
// auras add light to what is behind them, so there has to be something behind them
let back=null;function backdrop(){if(back)return back;const c=document.createElement("canvas"),g=c.getContext("2d");c.width=c.height=128;let q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,"#3a2488");q.addColorStop(.62,"#5b3fc2");q.addColorStop(.8,"#4a31a4");q.addColorStop(.801,"#35207c");q.addColorStop(1,"#241357");g.fillStyle=q;g.fillRect(0,0,128,128);q=g.createRadialGradient(64,60,4,64,60,70);q.addColorStop(0,"rgba(150,120,255,.35)");q.addColorStop(1,"rgba(150,120,255,0)");g.fillStyle=q;g.fillRect(0,0,128,128);return back=new THREE.CanvasTexture(c)}
const PART=[["weapon","Weapon"],["hat","Helmet"],["chest","Chest"],["pants","Legs"],["boots","Boots"],["cape","Cape"]];
function look(o){if(!o)return;shut();who=o;const el=$("peek"),ic=itemIcons(),W=o.opts,mk=(tag,cls,text,to)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;to.append(e);return e};
 $("pkname").textContent=o.name;const list=$("pklist");list.innerHTML="";const so=W.souls||{},full=SOUL.four(W);let bare=0;
 $("pklevel").textContent=o.level?"Total level "+o.level:"A traveler";{const e=$("pktitle");e.hidden=!TITLES.ok(o.title);e.textContent=TITLES.name(o.title);e.style.setProperty("--c",TITLES.hue(o.title))}
 for(const[k,n]of PART){const off=W.hid&&W.hid[k],v=k==="weapon"?W.weapon:off||W["a"+k];if(!v||v==="none"){bare++;continue}const id=k==="weapon"?"weapon:"+v:"gear:"+v+":"+k,s=so[k]&&SOUL.fits(v,so[k])?so[k]:null,S=s&&SOUL.STONES[s],row=mk("div","pkrow",undefined,list),lv=S?S.tier:SHINE.rank(id);
  row.style.setProperty("--c",lv>1||S?SOUL.HUE[lv]:"#8d7cc9");const box=mk("i","",undefined,row),im=new Image();im.src=ic[id]||"";im.alt="";if(k==="weapon")im.className="w";box.append(im);if(S){const g=new Image();g.src=ic["gem_"+s]||"";g.alt="";g.className="gm";box.append(g)}
  const t=mk("div","",undefined,row);mk("b","",nameFor(id)+(k==="weapon"&&W.rank?" +"+W.rank:""),t);mk("small",S?"st":"",S?S.name+". "+INFUSE.does(s):k==="weapon"?SKILL_[STYLE[baseOf(v)]]||n:n,t);if(off)mk("em","","Hidden",row)}
 if(o.pet){const row=mk("div","pkrow pt",undefined,list);row.style.setProperty("--c",SOUL.HUE[4]);const b=mk("i","",undefined,row),im=new Image();im.src=ic["pet:"+o.pet]||"";im.alt="";b.append(im);const t=mk("div","",undefined,row);mk("b","",o.petName||PETS[o.pet].name,t);mk("small","st",(o.petName?PETS[o.pet].name+", from ":"Pet from ")+PETS[o.pet].from,t)}
 if(!list.children.length)mk("p","","Nothing equipped yet.",list);
 const f=$("pkfull");f.hidden=!full;if(full){f.textContent="Full "+SOUL.STONES[full].name+" set";f.style.setProperty("--c",SOUL.HUE[SOUL.STONES[full].tier])}
 const real=!!o.q&&o.name!=="Adventurer";$("pkcard").hidden=!real;$("pkadd").hidden=!real||isPal(o.name)||!whoAmI()||pals.sent.some(v=>sameName(v,o.name));$("pkwave").hidden=false;
 el.hidden=false;pvTurn=0;const v=$("pkview");preview(v,W);if(petM&&petM.parent)petM.parent.remove(petM);petM=null;if(o.pet){petM=PETS[o.pet].make();petM.position.set(.66,0,.2);petM.rotation.y=-.2;pv.m.add(petM)}pv.c.position.x=o.pet?.22:0;SFX.play("open");$("pkshut").blur()}
const nameFor=id=>id.startsWith("gear:")&&slotOf(id)!=="cape"?gearName(valOf(id),slotOf(id)):nameBare(id),nameBare=id=>id.startsWith("weapon:")?ARM_NAME[valOf(id)]:nameOf(id).replace(/ \([^)]*\)$/,"");
const SKILL_={melee:"Melee weapon",range:"Ranged weapon",magic:"Magic weapon"};
function close(){if($("peek").hidden)return;$("peek").hidden=true;who=null;petM=null;if(pv)pv.c.position.x=0;SFX.play("tap")}
function wire(){$("emo").onclick=()=>{$("emo").blur();toggle()};$("pkshut").onclick=close;$("peek").addEventListener("pointerdown",e=>{if(e.target===$("peek"))close()});
 $("wback").onclick=()=>GOALS.close();$("pkwave").onclick=()=>{const o=who;close();if(o){const p=P.m.position,q=o.m.position;P.face=[q.x-p.x,q.z-p.z];const l=hypot(...P.face)||1;P.face=P.face.map(v=>v/l);P.m.rotation.y=atan2(q.x-p.x,q.z-p.z);go("wave");if(o.npc)setTimeout(()=>{if(o.m.parent)emote(o.m,"wave")},700)}};
 $("pkcard").onclick=()=>{const o=who;close();if(o)FAME.look(o.name)};$("pkadd").onclick=async()=>{const o=who,b=$("pkadd");if(!o)return;b.disabled=true;await addPal(o.name);b.disabled=false;b.hidden=true;say("Friend request sent to "+o.name)}}
// a pet that was given a name wears it, while it stands about near you. Only names people chose: the usual ones would just be in the way
const tagOf=new Map();function petTags(){const box=$("ptags"),quiet=!P||titled||fallen||win||dying||build||!!menu()||playing&&foes.length>0,want=new Map(),me=P&&P.m.position;
 if(!quiet){if(pet&&!pet.go&&pet.m.visible&&petName(pets.active)!==PETS[pets.active].name)want.set("me",[pet.m,petName(pets.active)]);if(net)for(const q of net.peers.values())if(q.petName&&q.pm&&q.pm.visible&&!q.pgo&&hypot(q.pm.position.x-me.x,q.pm.position.z-me.z)<9)want.set(q.id,[q.pm,q.petName])}
 for(const[k,e]of tagOf)if(!want.has(k)){e.style.opacity=0;if((e.gone=(e.gone||0)+1)>40){e.remove();tagOf.delete(k)}}
 for(const[k,[m,n]]of want){let e=tagOf.get(k);if(!e){e=document.createElement("div");e.style.opacity=0;box.append(e);tagOf.set(k,e);e.seen=performance.now()}e.gone=0;if(e.textContent!==n)e.textContent=n;if(performance.now()-e.seen>300)e.style.opacity=1;const v=new THREE.Vector3(m.position.x,m.position.y+(tall(m))+hereY(m.position.x,m.position.z),m.position.z).project(activeCam()),st=$("stage");e.style.left=(v.x+1)/2*st.clientWidth+"px";e.style.top=(1-v.y)/2*st.clientHeight+"px"}}
const tall=m=>{if(m.userData.tall===undefined){const b=new THREE.Box3().setFromObject(m);m.userData.tall=b.max.y-m.position.y+.12}return m.userData.tall};
// ---------- every frame ----------
function tick(dt){petTags();const ok=free()&&!menu();if(open&&!ok)shut();
 if(mine&&P&&P.m&&P.turnTo!==undefined){const m=P.m;m.rotation.y+=turnBy(P.turnTo-m.rotation.y)*min(1,dt*12)}if(mine){const u=P&&P.m&&P.m.userData;if(!ok&&!menu()||!u||P.walk||u.act!==mine)stop();else if(holds(mine)&&(beat-=dt)<0){beat=AGAIN;send(mine)}}
 const e=$("emo"),hide=!ok&&!open||playing&&foes.length>0||padPlay||!$("bag").hidden;if(e.hidden!==hide){e.hidden=hide;if(hide)shut()}
 if(net){const now=performance.now();for(const q of net.peers.values())if(q.emo&&now>=q.emo.at){const k=q.emo.k;q.emo=null;if(q.m&&q.m.visible){act(q.m,k);if(k==="cheer"||k==="laugh")SFX.play("emo_"+k,{x:q.m.position.x,z:q.m.position.z,vol:.45})}}pets_(dt)}
 if(who){if(who.q&&(!net||!net.peers.has(who.q.id))){close();return}if(petM){petM.rotation.y=-.2;animate(petM,dt,false,false,"walk")}}}
return{backdrop,LIST,go,stop,heard,toggle,shut,isOpen:()=>open,pad:i=>go(["dance","wave","cheer","sit"][i]),key:n=>{if(open&&LIST[n-1]){go(LIST[n-1][0]);return true}return false},petOff,faces:draw,pose:k=>{stop();if(k&&free()){act(P.m,k,1e6);mine=k;beat=AGAIN;send(k)}},tapped,near,look,close,wire,tick,free,people,_:()=>({mine,who})}})();
