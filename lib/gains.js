// What you just picked up, each in a small box on the left: its picture, its name and how many. More of the same counts up in the box that is already there
"use strict";
window.GAINS=(()=>{const LIFE=3200,OUT=260,live=[];let box=null,down=0;
const most=()=>innerHeight<480?3:5;
function out(o){if(o.gone)return;o.gone=true;clearTimeout(o.t);o.e.classList.add("bye");const i=live.indexOf(o);if(i>=0)live.splice(i,1);
 // the ones below slide up into its place
 setTimeout(()=>{const l=[...box.children],at=l.indexOf(o.e),h=o.e.offsetHeight+6;o.e.remove();if(!calm)for(const e of l.slice(at+1))if(e.animate)e.animate([{translate:"0 "+h+"px"},{translate:"0 0"}],{duration:160,easing:"ease-out"})},calm?0:OUT)}
const wait=o=>{clearTimeout(o.t);o.t=setTimeout(()=>out(o),LIFE)};
function pop(e){e.classList.remove("more");void e.offsetWidth;e.classList.add("more")}
// k: the item, n: how many, note: a short second line, warn: the note is something to mind
function add(k,n=1,note="",warn=false){if(!(n>0)||titled)return;box=box||$("gains");const had=live.find(o=>o.k===k&&(o.note===note||/^\d/.test(o.note)&&/^\d/.test(note)));
 if(had){had.n+=n;if(note!==had.note){had.note=note;had.e.querySelector("small").textContent=note}had.c.textContent="+"+had.n;had.c.hidden=false;pop(had.c);wait(had);return}
 while(live.length>=most())out(live[0]);
 const e=document.createElement("div"),p=document.createElement("i"),img=new Image(),t=document.createElement("span"),b=document.createElement("b"),c=document.createElement("em");e.style.setProperty("--c","#"+new T_(hueOf(k)??0x5ff5e0).getHexString());img.src=itemIcons()[k]||"";img.alt="";img.draggable=false;p.append(img);b.textContent=nameOf(k);t.append(b);if(note){const s=document.createElement("small");s.textContent=note;if(warn)s.className="warn";t.append(s)}c.textContent="+"+n;c.hidden=n<2&&isGear(k);e.append(p,t,c);box.append(e);
 const o={k,n,note,e,c};live.push(o);wait(o)}
const T_=THREE.Color;
function clear(){for(const o of live.splice(0)){clearTimeout(o.t);o.e.remove()}if(box)box.textContent=""}
return{add,clear,_:()=>live}})();
