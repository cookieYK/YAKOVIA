// Pictures of items are drawn from their models, which takes a while for all of them. Each is drawn once, when it is first needed
// or in a quiet moment, and then kept on the device until the next version of the game
"use strict";
window.KEEP=(()=>{const kept=new Map(),fresh=new Map(),todo=[];let db=null,timer=0,mark="",wait=2;
const done=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
// Read as early as possible, while the rest of the game is still loading. use() says which version is running: pictures from
// another one are thrown away, since a model may have changed
let raw=null;const box=()=>db.transaction("p","readwrite").objectStore("p");
(async()=>{try{const q=indexedDB.open("yakovia-pictures",1);q.onupgradeneeded=()=>q.result.createObjectStore("p");const d=await done(q),s=d.transaction("p").objectStore("p"),[k,v]=await Promise.all([done(s.getAllKeys()),done(s.getAll())]);d.onversionchange=()=>{d.close();db=null};raw=new Map(k.map((n,i)=>[n,v[i]]));db=d;match()}catch(e){db=null}})();
function match(){if(!raw||!mark)return;try{if(raw.get("version")===mark){raw.delete("version");for(const[k,v]of raw)if(!fresh.has(k))kept.set(k,v)}else{const s=box();s.clear();s.put(mark,"version")}raw=null;save()}catch(e){db=null}}
function use(version){mark=version;match()}
function save(){timer=0;if(!db||raw||!fresh.size)return;try{const s=box();for(const[k,v]of fresh)s.put(v,k);fresh.clear()}catch(e){db=null}}
const get=k=>kept.get(k);
function put(k,v){kept.set(k,v);fresh.set(k,v);if(!timer)timer=setTimeout(save,1500)}
// what nobody has asked for yet is drawn one at a time while nothing is going on
function later(k,f){todo.push([k,f])}
function tick(dt,quiet){if(!todo.length)return;if(!quiet){wait=1;return}if((wait-=dt)>0)return;while(todo.length&&kept.has(todo[0][0]))todo.shift();const q=todo.shift();if(q){wait=.12;q[1]()}}
return{use,get,put,later,tick,save,get left(){return todo.length},get size(){return kept.size}}})();
