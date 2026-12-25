// Looking after each other in a shared dungeon: how your friends are doing, and getting one another back on their feet.
// When you go down while a friend is still standing, the run is not over: you stay down for a while, and a friend who stands beside you helps you up
"use strict";
window.TEAM=(()=>{const{sin,cos,abs,max,min,PI,hypot}=Math;
const REACH=1.45,NEED=2.6,WAITS=[30,22,15];
let falls=0,runId="",ring=null,ringK=-1,rows="",sosFor=null;
const up=q=>q.hp!==0,standing=()=>mates().some(up);
const el=(id,to,html)=>{let e=$(id);if(!e){e=document.createElement("div");e.id=id;e.innerHTML=html||"";to.append(e)}return e};
// ---------- the ring on the ground that fills while someone is being helped ----------
function drawRing(x,z,k,color){if(!ring){ring=new THREE.Group();ring.dots=[];for(let i=0;i<24;i++){const a=i/24*PI*2,m=cube(.13,.05,.13,sin(a)*1.12,.05,-cos(a)*1.12,0xffffff,1);m.material=m.material.clone();m.rotation.y=-a;ring.add(m);ring.dots.push(m)}}
 if(ring.parent!==world)world.add(ring);ring.visible=true;ring.position.set(x,0,z);const n=Math.round(k*24),t=performance.now()/1000;if(ringK!==n+color){ringK=n+color;ring.dots.forEach((m,i)=>m.material.color.set(i<n?color:"#4a3f66"))}ring.dots.forEach((m,i)=>m.scale.setScalar(i<n?1.25+.18*sin(t*7-i*.5):1))}
const noRing=()=>{if(ring)ring.visible=false};
// ---------- you are down ----------
function hold(dt){const D=dying;if(!run||!net)return false;if(runId!==run.id){runId=run.id;falls=0}
 if(D.left===undefined){if(!standing())return false;D.left=D.all=WAITS[min(falls,WAITS.length-1)];D.k=0;falls++;panel(true);SFX.play("beat",{vol:.6})}
 // the last one standing went down too
 if(!standing()){D.none=(D.none||0)+dt;if(D.none>1.1){panel(false);return false}}else D.none=0;
 const now=performance.now(),helped=D.by&&now-D.at<700;if(helped)D.k=min(1,max(D.k,D.to));else{D.by=null;D.k=max(0,D.k-dt*.25);D.left-=dt}
 if(helped&&D.to>=1){getUp(D.by);return true}
 if(D.quit||D.left<=0){panel(false);return false}
 // your friends fight on, and you watch
 P.vx=P.vz=0;P.want=0;lockT=null;P.safe=max(P.safe,.2);tick(dt);if(!playing||!dying)return true;P.m.visible=true;P.swing=0;downPose(P.m,D.t);
 drawRing(P.m.position.x,P.m.position.z,D.k,"#7dff9a");
 let b=false;if(padPlay)for(const g of pads())if(g.buttons[1]&&g.buttons[1].pressed)b=true;if(!b)D.free=true;D.b=b&&D.free?(D.b||0)+dt:0;if(D.b>1)D.quit=true;
 const p=$("downed"),n=Math.ceil(D.left);p.querySelector("b").textContent=helped?D.by.name+" is helping you up":"You are down";p.querySelector("em").textContent=n;p.querySelector("small").textContent=helped?"Hold on":"A friend who stands beside you can help you up";
 const s=p.querySelector("i").style;s.width=(helped||D.k>.02?D.k:D.left/D.all)*100+"%";s.background=helped||D.k>.02?"#7dff9a":n<=8?"var(--hp)":"var(--gold)";p.querySelector("button").textContent=padPlay?D.b>0?"Giving up…":"Hold B to give up":"Give up";
 if(n<=5&&n!==D.beep&&!helped){D.beep=n;SFX.play("beat",{vol:.8,rate:1.1})}return true}
function panel(on){let p=$("downed");if(!p){p=el("downed",$("stage"),"<em></em><div><b></b><small></small><span><i></i></span></div><button>Give up</button>");p.querySelector("button").onclick=()=>{if(dying)dying.quit=true}}p.hidden=!on;if(!on)noRing()}
function getUp(q){upAgain();$("stage").classList.remove("won");panel(false);const u=P.m.userData;u.rig.rotation.set(0,0,0);u.rig.position.set(0,0,0);u.head.rotation.set(0,0,0);u.legs.forEach(m=>m.rotation.set(0,0,0));u.eyes.forEach(e=>e.scale.y=1);
 P.hp=max(1,Math.ceil(P.max*.4));P.inv=0;P.safe=2.5;P.cd=0;hud();burst(P.m,0x7dff9a);SFX.play("heart");SFX.play("ready",{delay:.12});toast("Back on your feet",q?q.name+" helped you up":"","#7dff9a")}
// ---------- a friend is down ----------
let toldAt=0;
function helpTick(dt){let near=null,nd=99;const p=P.m.position;
 for(const q of mates()){const seen=q.m&&q.m.visible&&q.floor===cur.floor;if(q.hp===0){if(!q.felled){q.felled=true;q.aid=0;if(performance.now()-(q.greet||0)>1500){SFX.play("fell",{vol:.35});toast(q.name+" is down",dying?"":"Stand beside them to help them up","#ff5d7a")}}if(seen){const d=hypot(q.m.position.x-p.x,q.m.position.z-p.z);if(d<nd){nd=d;near=q}}}
  else if(q.felled){q.felled=false;q.aid=0;if(q.hp>0&&seen){burst(q.m,0x7dff9a);SFX.play("heart",{vol:.7})}}}
 if(dying||win){sos(null);if(!dying)noRing();return}
 for(const q of mates())if(q.hp===0&&q!==near)q.aid=0;
 if(!near){noRing();sos(null);return}
 const q=near,busy=P.roll>0||P.inv>.55||J.intro,ok=nd<REACH&&!busy&&q.room===cur.i;if(ok){q.aid=min(1,(q.aid||0)+dt/NEED);if(q.aid<1&&(q.beepT=(q.beepT||0)-dt)<=0){q.beepT=.42;SFX.play("ready",{rate:.7+q.aid*.7,vol:.35});sparkle(p,q.m.position)}}else if(!busy)q.aid=max(0,(q.aid||0)-dt*.5);
 if(ok&&(toldAt-=dt)<=0){toldAt=.16;share("u",q.id,q.aid);if(q.aid>=1&&!q.counted){q.counted=true;keep("helped")}}if(q.aid<1)q.counted=false;
 drawRing(q.m.position.x,q.m.position.z,q.aid||0,"#7dff9a");sos(q,nd)}
function sparkle(a,b){for(let i=0;i<3;i++){const k=.3+Math.random()*.5,m=chip(.07,.07,.07,a.x+(b.x-a.x)*k,.5+Math.random()*.4,a.z+(b.z-a.z)*k,0x7dff9a);fxs.push({m,vx:(b.x-a.x)*.8,vz:(b.z-a.z)*.8,life:.35})}}
// what a helper sends: who is being helped and how far along it is
function heard(q,id,k){if(!dying||!net||id!==net.id||typeof k!=="number"||!(k>=0&&k<=1))return;dying.by=q;dying.at=performance.now();dying.to=k}
// ---------- the sign over a friend who is down, at the edge of the screen when they are out of sight ----------
function sos(q,d){const e=el("sos",$("stage"),"<u></u><b></b><span><i></i></span>");if(!q||menu()){e.hidden=true;return}e.hidden=false;const st=$("stage"),W=st.clientWidth,H=st.clientHeight,v=q.m.position.clone();v.y+=.75+hereY(v.x,v.z);v.project(activeCam());let x=v.x,y=v.y;if(v.z>1){x=-x;y=-1}
 const mx=1-(W<H?320:150)/W,my=1-210/H,k=max(abs(x)/mx,abs(y)/my),out=k>1||v.z>1;if(out){x/=k;y/=k}e.style.left=(x+1)/2*W+"px";e.style.top=(1-y)/2*H+"px";e.classList.toggle("out",out);e.firstChild.style.rotate=Math.atan2(x*W,y*H)+"rad";
 const t=out||d>REACH+.4?q.name+" is down":q.aid>=1?"Up you get":"Helping "+q.name;if(e.children[1].textContent!==t)e.children[1].textContent=t;e.lastChild.firstChild.style.width=(q.aid||0)*100+"%"}
// ---------- everyone's health, under your own ----------
function bars(){const e=el("team",$("hp").parentNode),list=mates().slice(0,3);$("stage").classList.toggle("crewed",!!list.length);if(!list.length){if(rows){rows="";e.innerHTML=""}return}
 const key=list.map(q=>q.id+q.name).join();if(key!==rows){rows=key;e.innerHTML="";for(const q of list){const r=document.createElement("div");r.innerHTML="<b></b><span><i></i></span><small></small>";r.firstChild.textContent=q.name;e.append(r)}}
 list.forEach((q,i)=>{const r=e.children[i],h=q.hp??100,w=q.hp===0?"Down":q.floor!==undefined&&q.floor!==cur.floor?"Other floor":"";r.className=h===0?"down":h<=35?"low":"";r.children[1].firstChild.style.width=h+"%";if(r.lastChild.textContent!==w)r.lastChild.textContent=w})}
function tick_(dt){if(!playing||!run){clear();return}bars();helpTick(dt)}
function clear(){noRing();const s=$("sos"),t=$("team"),d=$("downed");if(s)s.hidden=true;if(d)d.hidden=true;if(t&&rows){t.innerHTML="";rows="";$("stage").classList.remove("crewed")}}
return{hold,heard,tick:tick_,clear,standing}})();
