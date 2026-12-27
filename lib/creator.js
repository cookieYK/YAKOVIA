// Yakovia: the hero screen on the main menu. Your hero stands on a plinth in the town square and everything you can change is on the panel beside it
const CREATOR=(()=>{"use strict";
const {sin,cos,PI,min,max,exp}=Math,NAMES={skin:["Light","Fair","Tan","Brown","Deep"],hair:["Black","Brown","Chestnut","Copper","Blond","White","Silver","Violet","Blue","Pink"],eye:["Teal","Blue","Green","Amber","Rose","Violet"],shirt:["Indigo","Wine","Forest","Navy","Brown","Pale","Red","Sky","Mustard","Black"],pants:["Navy","Plum","Olive","Brown","Grey","Black","Khaki","Maroon"],shoe:["White","Navy","Wine","Brown","Teal"],glow:["Teal","Rose","Green","Gold","Violet"]};
// label, what it changes, its choices, and the colour that goes with it
const ROWS=()=>[["Hair style","style",WARDROBE.HAIRS,"hair"],["Shirt","top",WARDROBE.TOPS,"shirt"],["Pants","leg",WARDROBE.LEGS,"pants"],["Skin","skin"],["Eye color","eye"],["Shoes","shoe"],["Accent","glow"],["Armor helmet","hideHat",{false:"Shown",true:"Hidden"}],["Cape","hideCape",{false:"Shown",true:"Hidden"}]];
let on=null,tried={},openRow=null,redraw=0;
const seen=()=>({...myLook,...tried,acc:"none",ahat:"none"});
function plinth(){const g=new THREE.Group(),stone=(r,h,y,c)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.05,h,28),new THREE.MeshStandardMaterial({color:c,roughness:.8,flatShading:true}));m.position.y=y;m.receiveShadow=m.castShadow=true;g.add(m);return m};
 stone(1.3,.14,.07,0x2b2452);stone(1.06,.16,.2,0x352c63);stone(.98,.03,.285,0x3d3470);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.065,.028,8,56),new THREE.MeshBasicMaterial({color:0xffd98a}));ring.rotation.x=PI/2;ring.position.y=.27;g.add(ring);
 const glow=new THREE.Mesh(new THREE.RingGeometry(.52,.6,48),new THREE.MeshBasicMaterial({color:0x5ff5e0,transparent:true,opacity:.75,side:THREE.DoubleSide}));glow.rotation.x=-PI/2;glow.position.y=.305;g.add(glow);g.userData.glow=glow;
 for(let i=0;i<8;i++){const a=i/8*PI*2+PI/8,m=new THREE.Mesh(new THREE.BoxGeometry(.13,.05,.07),new THREE.MeshStandardMaterial({color:0xffc857,metalness:.5,roughness:.4}));m.position.set(sin(a)*1.3,.08,cos(a)*1.3);m.rotation.y=a;g.add(m)}return g}
function dress(){if(!on)return;const was=on.m;on.m=makeHuman(seen());on.m.position.set(0,.3,0);on.m.rotation.y=was?was.rotation.y:0;on.g.add(on.m);if(was)on.g.remove(was);on.g.userData.glow.material.color.setHex(seen().glow)}
function pop(spin){if(!on)return;on.pop=0;if(spin)on.spin=1;burst()}
function burst(){if(!on||calm)return;const c=seen().glow;for(let i=0;i<12;i++){const a=Math.random()*PI*2,m=cube(.05,.05,.05,sin(a)*.6,.35,cos(a)*.6,i%3?c:0xffe9b0,1);m.vel=[sin(a)*.5,1.2+Math.random()*1.5,cos(a)*.5];m.life=.7+Math.random()*.4;on.g.add(m);on.bits.push(m)}}
// ---------- opening and closing ----------
// fresh: a hero who does not exist yet. They take the empty slot only once you press Create
function open(slot,from){const c=slots.list[slot],fresh=!c,was=slots.on;if(slot!==was||fresh){stash();slots.on=slot;if(fresh)try{localStorage.setItem("dgfresh","1")}catch(e){}loadAll(c);if(!fresh)saveSlots()}
 chosen=slot;tried={};openRow=null;refused="";pvTurn=0;$("uname").value=myLook.name||"";$("nmsg").textContent="";$("mkhead").textContent=fresh?"Create your hero":"Change your look";$("mdone").textContent=fresh?"Create":"Done";
 const g=plinth();g.position.set(0,0,2.5);world.add(g);on={g,m:null,fresh,was,from,pop:1,spin:0,bits:[],t:0};dress();P.m.visible=false;for(const o of lobby.others){const q=o.m.position;if(Math.abs(q.x)<4.2&&q.z>1.8&&q.z<12){o.m.visible=false;on.hid=(on.hid||[]).concat(o.m)}}if(pet)pet.m.visible=false;
 rows();ticked();$("mkrows").scrollTop=0}
function close(){if(!on)return;const o=on;on=null;world.remove(o.g);P.m.visible=true;for(const m of o.hid||[])m.visible=true;if(pet)pet.m.visible=true;cam.clearViewOffset();tried={}}
function done(leave){if(!on||asking)return;leave=leave===true;if(!nameOk(()=>done(leave),leave))return;const o=on;tried={};if(o.fresh){slots.list[slots.on]={...snapshot(),fresh:true};try{localStorage.removeItem("dgfresh")}catch(e){}SFX.play("unlock")}else SFX.play("tap");saveLook();if(!o.fresh)stash();saveSlots();close();refit();titleView(o.fresh?"mode":o.from)}
function back(){if(!on)return;const o=on;if(!o.fresh){done(true);return}close();try{localStorage.removeItem("dgfresh");for(const k of CHAR_KEYS)localStorage.removeItem(k)}catch(e){}
 const to=slots.list[o.was]?o.was:slots.list.findIndex(Boolean);if(to>=0){slots.on=to;loadAll(slots.list[to])}else loadAll(null);saveSlots();refit();titleView(o.from)}
// ---------- the panel ----------
const keysOf=(k,set)=>set?Object.keys(set).map(v=>/^hide/.test(k)?v==="true":v):SWATCH[k],now=k=>({...myLook,...tried})[k];
function pick(k,v,quiet){const ok=unlocked(v)||k!=="style"&&k!=="glow";if(ok){delete tried[k];myLook[k]=v;saveLook()}else tried[k]=v;dress();pop();if(!quiet)SFX.play(ok?"tap":"no");rows()}
let moved=null;
function turn(r,d){moved=[r[1],d];const[,k,set]=r,all=keysOf(k,set),i=all.indexOf(now(k));pick(k,all[(i+d+all.length)%all.length])}
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const PEN='<svg viewBox="-1 -1 14 14" width="18" height="18"><path d="M1 11l.7-3.400L8 1.500l2.600 2.600-6.300 6.300z" fill="#ffe9b0" stroke="#170b30" stroke-width="1.6" paint-order="stroke"/></svg>',LOCK='<svg viewBox="0 0 12 12" width="13" height="13"><path d="M3.5 5V3.6a2.5 2.5 0 015 0V5" fill="none" stroke="#ffc857" stroke-width="1.6"/><rect x="2" y="5" width="8" height="6" rx="1" fill="#ffc857"/></svg>';
function rows(){const box=$("mkrows"),had=padFocus&&box.contains(padFocus)?[padFocus.closest(".mkrow,.mkcols")?.dataset.k,padFocus.dataset.c]:null,top=box.scrollTop;box.replaceChildren();
 for(const r of ROWS()){const[label,k,set,tint]=r;if(/^hide/.test(k)&&on&&on.fresh)continue;const v=now(k),locked=k in tried,row=el("div","mkrow"+(openRow===k?" open":"")+(locked?" locked":"")),ck=set?tint:k,all=keysOf(k,set),name=set?set[v]:NAMES[k][SWATCH[k].indexOf(v)]||"Your own";row.dataset.k=k;
  const arrow=(d,t)=>{const b=el("button","mkarr "+t);b.tabIndex=-1;b.dataset.skip=1;b.setAttribute("aria-label",(d<0?"Previous ":"Next ")+label.toLowerCase());b.onclick=()=>turn(r,d);return b};
  const mid=el("button","mkval");mid.setAttribute("aria-label",label+": "+name+(locked?", locked: "+UNLOCK[v][0]:""));mid.turn=d=>turn(r,d);const dot=el("i","mkdot");if(ck){dot.style.setProperty("--c",css(now(ck)));dot.innerHTML=PEN}else dot.textContent=(all.indexOf(v)+1)+"/"+all.length;
  const txt=el("span");txt.append(el("small","",locked?"Locked":label),el("b","",name));if(locked){txt.append(el("em","",UNLOCK[v][0]));txt.firstChild.insertAdjacentHTML("afterbegin",LOCK)}mid.append(dot,txt);if(moved&&moved[0]===k){const d=moved[1];moved=null;queueMicrotask(()=>{MOTION.slide(txt.querySelector("b"),d);MOTION.pop(dot)})}mid.setAttribute("aria-expanded",!!ck&&openRow===k);
  mid.onclick=()=>{if(!ck){turn(r,1);return}openRow=openRow===k?null:k;SFX.play("tap");rows()};row.append(arrow(-1,"l"),mid,arrow(1,"r"));box.append(row);
  if(openRow===k&&ck){const cols=el("div","mkcols");cols.dataset.k=ck+"+";SWATCH[ck].forEach((c,i)=>{const b=el("button","mkcol"),lock=ck==="glow"&&!unlocked(c);b.style.setProperty("--c",css(c));b.style.setProperty("--i",i);b.dataset.c=i;b.setAttribute("aria-pressed",now(ck)===c);b.setAttribute("aria-label",NAMES[ck][i]+(lock?", locked: "+UNLOCK[c][0]:""));if(lock)b.innerHTML=LOCK;b.onclick=()=>pick(ck,c);cols.append(b)});box.append(cols);if(redraw!==k)cols.classList.add("in")}}
 redraw=openRow;box.scrollTop=top;if(had){const w=[...box.children].find(e=>e.dataset.k===had[0]),b=w&&(had[1]!==undefined?w.children[had[1]]:w.querySelector(".mkval"));if(b)focusOn(b)}}
function ticked(){const v=tidy($("uname").value),bad=RUDE.test(v.replace(/[\s._-]/g,""))||refused&&v===refused;$("mktick").className=!v?"":bad?"no":"ok";$("mdone").classList.toggle("wait",!v||bad)}
// ---------- every frame ----------
function tick(dt){if(!on)return;on.t+=dt;const m=on.m;animate(m,dt,false,false,"walk");on.pop=min(1,on.pop+dt*3.2);const k=calm?0:exp(-on.pop*4)*cos(on.pop*16)*.13*(1-on.pop);m.scale.set(1+k,1-k,1+k);if(on.spin>0)on.spin=max(0,on.spin-dt/2.4);const q=1-on.spin,e=q*q*(3-2*q),turnTo=pvTurn+(on.spin>0?e*PI*2:0)+.12+sin(on.t*.6)*.1;m.rotation.y+=(turnTo-m.rotation.y)*(on.spin>0?1:1-exp(-dt*14));
 on.g.userData.glow.material.opacity=.6+sin(on.t*2.2)*.18;on.bits=on.bits.filter(b=>{b.life-=dt;b.vel[1]-=3.2*dt;b.position.x+=b.vel[0]*dt;b.position.y+=b.vel[1]*dt;b.position.z+=b.vel[2]*dt;b.rotation.x+=dt*5;b.rotation.y+=dt*4;b.scale.setScalar(max(.01,min(1,b.life*2)));if(b.life<=0)on.g.remove(b);return b.life>0})}
// the camera leaves room for the panel, on the right or below
function shoot(sun,lamp){const st=$("stage"),W=st.clientWidth,H=st.clientHeight,pane=$("mkpane").getBoundingClientRect(),box=st.getBoundingClientRect(),tall=W<H*1.05,near=calm?1:1-exp(-on.t*3.4),far=(1-near)*2.6;
 cam.fov=tall?40:30;const need=tall?H/max(120,pane.top-box.top):1,d=(tall?3+1.35*need:4.9)+far;cam.position.set(tall?.2:.5+(1-near)*1.2,1.35+far*.3,2.5+d);cam.lookAt(0,tall?1.02:1.12,2.5);cam.updateProjectionMatrix();
 const dx=tall?0:(box.right-pane.left+12)/2,dy=tall?(box.bottom-pane.top)/2:0;cam.setViewOffset(W,H,dx,dy,W,H);
 sun.position.set(-3,9,9);sun.target.position.set(0,0,2.5);lamp.position.set(1.5,2.3,5);lamp.intensity=.95}
function setup(){$("mdone").onclick=()=>done();$("mkdie").onclick=()=>rollName($("uname"));$("gdie").onclick=()=>rollName($("gname"));$("mkback").onclick=back;$("uname").oninput=()=>{$("nmsg").textContent="";ticked()};$("mkpen").onclick=()=>{$("uname").focus();$("uname").select()};$("tlook").onclick=()=>{SFX.play("tap");chosen=slots.on;titleView("make","main")};$("tedit").onclick=()=>{SFX.play("tap");titleView("make","chars")};
 // drag beside the panel to turn round
 const st=$("tmake");let from=null;st.addEventListener("pointerdown",e=>{if(e.target===st){from=e.clientX;st.setPointerCapture(e.pointerId)}});st.addEventListener("pointermove",e=>{if(from!==null){pvTurn+=(e.clientX-from)*.012;from=e.clientX}});for(const n of["pointerup","pointercancel"])st.addEventListener(n,()=>from=null)}
return{open,close,done,back,rows,tick,shoot,setup,ticked,get on(){return on}}})();
