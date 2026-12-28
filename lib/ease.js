// Small comforts: loot that comes to you, a word when you find something better than what you wear, marks on what is new, and how a run went
"use strict";
window.COMFY=(()=>{const{sin,cos,hypot,max,min,PI}=Math;
// ---------- loot nearby drifts to you ----------
function pull(d,far,dt){if(d.own&&!d.got||d.hold||far>2.3||far<.05||d.t<2.4||hover()>.5)return far;const p=P.m.position,q=d.m.position,k=min(far,(2.6-far)*(d.pulled=min(1,(d.pulled||0)+dt*3))*3.4*dt)/far;q.x+=(p.x-q.x)*k;q.z+=(p.z-q.z)*k;return hypot(q.x-p.x,q.z-p.z)}
// ---------- what you have not looked at yet ----------
const fresh=new Set();
const isNew=id=>fresh.has(id)&&!!pack[id],seen=id=>{if(fresh.delete(id))mark_()},anyNew=()=>[...fresh].some(id=>pack[id]);
function mark_(){for(const b of $("tabs").children)if(b.dataset.page==="bag")b.classList.toggle("new",anyNew());$("book").classList.toggle("has",anyNew())}
// ---------- better than what you have on? ----------
const tierOf=v=>v&&SETS[v]?SETS[v].tier||1:0;
function better(id){if(!isGear(id)||!pack[id]||!canWear(id))return false;const slot=slotOf(id),v=valOf(id),on=gear.worn[slot];if(slot==="cape"||slot==="amulet")return false;if(slot==="weapon"){if(!on)return true;return baseOf(v)===baseOf(on)&&boostOf(v)>boostOf(on)}if(!on)return true;return tierOf(v)>tierOf(on)&&(SETS[v].style===SETS[on].style||SETS[v].style==="any"||tierOf(v)>tierOf(on)+1)}
let offer=null;
function found(id){LOG.sync();if(!pack[id])return;fresh.add(id);mark_();if(better(id))offer={id,t:9}}
function wear_(){const o=offer;if(!o)return false;offer=null;hide();if(!better(o.id)||dying||win)return false;const was=hearts();if(!equip(o.id))return false;fresh.delete(o.id);refit();if(playing){const more=hearts()-was;P.max+=more;P.hp=max(1,P.hp+more);P.pace=pace();P.kind=STATE_kind();hud()}saveGear();saveVault();drawBar();mark_();say(nameOf(o.id)+" equipped");const next=[...fresh].find(better);if(next)offer={id:next,t:9};return true}
const STATE_kind=()=>P.m.userData.kind||"fists";
function hide(){const e=$("offer");if(e)e.hidden=true}
function ask(dt){if(!offer)return;const e=$("offer");if(!better(offer.id)||(offer.t-=dt)<=0||titled){offer=null;hide();return}const show=!menu()&&$("bag").hidden&&$("vault").hidden&&!win&&!dying&&!J.intro&&!queue;if(e.hidden!==show)return;e.hidden=!show;if(!show)return;
 const on=gear.worn[slotOf(offer.id)];e.querySelector("img").src=itemIcons()[offer.id];e.querySelector("b").textContent=nameOf(offer.id);e.querySelector("small").textContent=on?"Better than what you have on":slotOf(offer.id)==="weapon"?"Your hands are empty":"You have nothing on there";e.querySelector("u").textContent=padPlay?bindName("pad","map"):using==="keys"?bindName("keys","build"):""}
// ---------- how the run went ----------
let R=null;
const begin=()=>{R={t:0,kills:0,hits:0,chests:0};offer=null;hide()};
const time=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
function add(k){if(R&&playing)R[k]++}
function results(won){const el=$("erun");if(!R){el.innerHTML="";return}const r=R;R=null;const key=dest+":"+tierOn,old=(stat.fast||{})[key];let rec=false;if(won&&r.t>5&&(!old||r.t<old)){stat.fast={...stat.fast,[key]:Math.round(r.t)};keep("runs",0);rec=!!old}
 const bits=[["Time",time(r.t),rec?"New best":old&&won?"Best "+time(old):""],["Enemies",r.kills,""],["Hits taken",r.hits,won&&!r.hits?"Flawless":""]];if(r.chests)bits.push(["Chests",r.chests,""]);{const b=won&&LOG.bit();if(b)bits.splice(1,0,b)}el.innerHTML="";for(const[a,b,c]of bits){const d=document.createElement("div"),s=document.createElement("small"),v=document.createElement("b");s.textContent=a;v.textContent=b;d.append(s,v);if(c){const u=document.createElement("u");u.textContent=c;d.append(u)}el.append(d)}}
function tick(dt){if(R&&playing&&!win&&!menu())R.t+=dt;ask(dt)}
// ---------- pictures for the staff's spell button, in the look the spells have now ----------
function spellPic(id){const c=document.createElement("canvas");c.width=c.height=112;const g=c.getContext("2d");g.translate(56,56);const glow=(x,y,r,col)=>{const k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,col);k.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 const poly=(pts,fill)=>{g.fillStyle=fill;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()};
 if(id==="staff"){glow(0,0,50,"rgba(150,90,255,.75)");for(let i=0;i<8;i++){const a=i*PI/4;g.save();g.rotate(a);poly([[-7,-14],[0,-9],[7,-14],[0,-40]],"rgba(190,140,255,.8)");poly([[-3,-14],[3,-14],[0,-32]],"#efe2ff");g.restore();const x=sin(a)*38,y=-cos(a)*38;glow(x,y,13,i%2?"rgba(95,245,224,.95)":"rgba(200,150,255,.95)");g.fillStyle=i%2?"#8dfff0":"#d9b8ff";g.beginPath();g.arc(x,y,6.5,0,7);g.fill();g.fillStyle="#fff";g.beginPath();g.arc(x-1.5,y-1.5,3,0,7);g.fill()}glow(0,0,24,"rgba(255,255,255,1)");g.fillStyle="#fff";g.beginPath();g.arc(0,0,9,0,7);g.fill()}
 else{glow(0,0,52,"rgba(40,200,220,.7)");for(const[a,r,s]of[[-.95,27,.8],[.95,27,.8],[-2.2,28,.72],[2.2,28,.72],[0,8,1.3]]){g.save();g.rotate(a);g.translate(0,-r);g.scale(s,s);poly([[0,-26],[11,-6],[7,16],[0,22]],"#2fb7cc");poly([[0,-26],[-11,-6],[-7,16],[0,22]],"#5ff5e0");poly([[0,-26],[-4,-5],[0,20],[3,-5]],"#e8fffb");g.restore()}for(const[x,y]of[[-34,30],[36,-34],[30,36],[-38,-32]])poly([[x,y-7],[x+2,y-2],[x+7,y],[x+2,y+2],[x,y+7],[x-2,y+2],[x-7,y],[x-2,y-2]],"#fff")}
 return c.toDataURL()}
return{pull,found,wear:wear_,isNew,seen,mark:mark_,begin,add,results,tick,spellPic,better,offer:()=>offer}})();
