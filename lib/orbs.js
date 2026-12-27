// XP as you earn it: a round counter at the top of the screen for each skill you are using, which fills on the way to the next level,
// and small numbers that rise up into it. In the middle of a fight a new level shows here too, so nothing else gets in the way
"use strict";
window.ORBS=(()=>{const NAME={melee:"Strength",range:"Range",magic:"Magic",wood:"Woodcutting",mine:"Mining",fish:"Fishing",alch:"Alchemy",craft:"Crafting"},STAY=5200,FLY=880,R=21,LEN=2*Math.PI*R;
const live=[];let next=0;const hue=k=>k==="craft"?"#ffc857":k==="range"?"#7be66a":hex(k),have=k=>k==="craft"?craftXp:xp[k];
const busy=()=>!!(playing&&cur&&cur.live&&foes.length&&!win&&!dying);
function make(k){const e=document.createElement("div");e.className="orb";e.style.setProperty("--c",hue(k));e.innerHTML=`<svg class="ring" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="${R}"/><circle cx="25" cy="25" r="${R}" stroke-dasharray="${LEN}"/></svg>${artOf(NAME[k])}<b></b>`;return{k,e,arc:e.querySelector("circle+circle"),at:0,l:0}}
function fill(o,now){const v=have(o.k),l=levelOf(v),up=o.l&&l>o.l;if(up||now)o.arc.style.transition="none";o.arc.style.strokeDashoffset=LEN*(1-(l>=CAP?100:toNext(v))/100);if(now)void o.arc.getBoundingClientRect();o.arc.style.transition="";o.e.lastChild.textContent=l;o.l=l;
 if(!now){o.e.classList.remove("hit","up");void o.e.offsetWidth;o.e.classList.add(up?"up":"hit")}}
function drop(o){clearTimeout(o.t);o.e.remove();const i=live.indexOf(o);if(i>=0)live.splice(i,1);if(!live.length)hide()}
function hide(){for(const o of live){clearTimeout(o.t);o.e.remove()}live.length=0;$("tracker").hidden=true;$("stage").classList.remove("orbs")}
// sum: what each skill gained just now
function gain(sum){const box=$("tracker"),ks=Object.keys(sum);if(box.hidden){for(const o of live.splice(0)){clearTimeout(o.t);o.e.remove()}box.textContent=""}
 for(const k of ks){let o=live.find(o=>o.k===k);if(!o){if(live.length>1)drop(live.reduce((a,b)=>a.at<b.at?a:b));o=make(k);live.push(o);box.append(o.e);const now=have(k);if(k==="craft")craftXp=now-sum[k];else xp[k]=now-sum[k];try{fill(o,true)}finally{if(k==="craft")craftXp=now;else xp[k]=now}}
  o.at=performance.now();clearTimeout(o.t);o.t=setTimeout(()=>drop(o),STAY)}
 box.hidden=false;$("stage").classList.add("orbs");
 // one line for everything earned together, and lines never on top of each other
 const now=performance.now(),wait=Math.max(0,Math.min(600,next-now)),d=document.createElement("div");next=now+wait+190;d.className="xpd";d.style.animationDelay=wait+"ms";
 for(const k of ks){const s=document.createElement("span");s.style.setProperty("--c",hue(k));s.innerHTML=artOf(NAME[k]);s.append("+"+sum[k]);d.append(s)}
 $("xpdrops").append(d);setTimeout(()=>{d.remove();for(const k of ks){const o=live.find(o=>o.k===k);if(o)fill(o)}},wait+FLY)}
// news of a level waits until nobody is fighting you
const held=[];function tell(...a){if(busy())held.push(a);else toast(...a)}
function tick(){if(held.length&&!busy()&&!win&&!dying)for(const a of held.splice(0))toast(...a)}
return{gain,hide,tell,tick}})();
