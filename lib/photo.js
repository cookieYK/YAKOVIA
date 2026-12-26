// Photo mode: everything on the screen goes away, the camera is yours to move, your hero holds a pose, and the picture can be kept
"use strict";
const PHOTO=(()=>{const{sin,cos,min,max,atan2,hypot,PI,exp}=Math;
let on=false,logo=true,bare=false,shoot=false,got=null,t=0,again=0,pose="";
// yaw, pitch and distance of the camera around a spot near your hero. n: where it is heading, c: where it is
let n=null,c=null;const held=new Set(),pts=new Map();let gap=0;
const can=()=>SOCIAL.free()&&!menu()&&!queue&&!(playing&&(foes.length||cur&&cur.live))&&!(net&&net.drop);
function open(){if(!can()){say(playing?"Not while there are enemies about":"Not right now");SFX.play("no");return false}
 SOCIAL.shut();endGather();for(const k in keys)keys[k]=false;firing=false;on=true;bare=false;pose="";t=0;got=null;const f=P.m.rotation.y,p0=P.m.position,clear=a=>{let v=0;for(let d=.7;d<4.8;d+=.4)if(blocked(p0.x+sin(a)*d,p0.z+cos(a)*d,.35))v+=5-d;return v};
 // in front of you, or as near to that as nothing stands in the way
 let to=f+.35,low=1e9;for(const o of[.35,-.35,.8,-.8,1.3,-1.3,1.9,-1.9,2.6,3.1]){const v=clear(f+o)+Math.abs(o)*.4;if(v<low){low=v;to=f+o}}n={a:to,p:.2,d:4.6,x:0,y:.72,z:0};c={...n,d:9,p:.55,a:turnCam+turnBy(n.a-turnCam)*.2};
 $("photo").hidden=false;$("photo").className="";$("stage").classList.add("snapping");build();hint();SFX.play("open");return true}
function close(){if(!on)return;on=false;held.clear();pts.clear();drop();SOCIAL.stop();$("photo").hidden=true;$("stage").classList.remove("snapping");camSnap=true;SFX.play("tap")}
const hint=()=>{$("phhint").textContent=padPlay?"Right stick turns, left stick moves, LT and RT zoom":using==="keys"?"Drag to turn, right button to move, wheel to zoom":"Drag to turn, pinch to zoom, two fingers to move"};
// ---------- the buttons ----------
function build(){const row=$("phpose"),im=SOCIAL.faces();row.innerHTML="";for(const[k,name]of SOCIAL.LIST){const b=document.createElement("button"),g=new Image();g.src=im[k];g.alt="";b.append(g);b.setAttribute("aria-label",name);b.setAttribute("aria-pressed",pose===k);b.onclick=()=>{pose=pose===k?"":k;SOCIAL.pose(pose);again=0;for(const q of row.children)q.setAttribute("aria-pressed",q===b&&!!pose);SFX.play("tap")};row.append(b)}
 $("phlogo").setAttribute("aria-pressed",logo);$("phlogo").textContent=logo?"Logo on":"Logo off"}
const hide=v=>{bare=v;$("photo").classList.toggle("bare",v)};
// ---------- the camera ----------
const turn=(dx,dy)=>{n.a-=dx;n.p=max(-.12,min(1.35,n.p+dy))},zoom=f=>{n.d=max(1.5,min(15,n.d*f))};
function slide(dx,dy){const k=n.d;n.x+=(-dx*cos(n.a))*k;n.z+=(dx*sin(n.a))*k;n.y=max(.15,min(3.4,n.y+dy*k));const l=hypot(n.x,n.z);if(l>5){n.x*=5/l;n.z*=5/l}}
function cam_(cam,lamp){if(!on)return;const e=calm?1:1-exp(-dt_*11);for(const k in n)c[k]+=(n[k]-c[k])*e;const p=P.m.position,x=p.x+c.x,z=p.z+c.z,y=c.y;let h=y+sin(c.p)*c.d;const X=x+sin(c.a)*cos(c.p)*c.d,Z=z+cos(c.a)*cos(c.p)*c.d,low=lobby&&lobby.lands?hereY(X,Z)-hereY(p.x,p.z)+.35:.2;h=max(h,low);
 cam.fov=cam.aspect<1?46:36;cam.updateProjectionMatrix();cam.position.set(X,h,Z);cam.lookAt(x,y,z);
 // a little light from beside the camera, so that a face in the shade can be seen
 const l=hypot(X-p.x,Z-p.z)||1;lamp.position.set(p.x+(X-p.x)/l*1.7,1.5,p.z+(Z-p.z)/l*1.7);lamp.intensity=max(lamp.intensity,.8)}
let dt_=.016;
function tick(dt){dt_=dt;if(!on)return;t+=dt;
 if(!P||titled||fallen||trip||queue||dying||win||playing&&foes.length||["update","peek","crew","naming"].some(k=>!$(k).hidden)){close();return}
 if(t>5&&!$("photo").classList.contains("told"))$("photo").classList.add("told");
 const h=k=>held.has(k)?1:0,v=dt*1.5;if(held.size){turn((h("KeyD")-h("KeyA"))*-v,(h("KeyW")-h("KeyS"))*v*.7);slide((h("ArrowRight")-h("ArrowLeft"))*-v*.4,(h("ArrowUp")-h("ArrowDown"))*v*.4);zoom(exp(((h("KeyQ")||h("Minus"))-(h("KeyE")||h("Equal")))*dt*1.4))}
 // a wave or a cheer is over quickly, so it goes round again until you have your picture
 const u=P.m.userData;if(pose&&!u.act&&(again+=dt)>.5){again=0;SOCIAL.pose(pose)}}
function pad(g,ax,dt){const d=v=>Math.abs(v)<.18?0:v,q=i=>g.buttons[i]?g.buttons[i].value||+g.buttons[i].pressed:0;turn(-d(ax(2))*dt*2.6,d(ax(3))*dt*1.6);slide(-d(ax(0))*dt*.7,-d(ax(1))*dt*.7);zoom(exp((q(6)-q(7))*dt*1.6))}
function key(e){if(!on)return false;const k=e.code;if(k==="Escape"){if(got)drop();else if(bare)hide(false);else close();return true}if(got)return false;if(["KeyW","KeyA","KeyS","KeyD","KeyQ","KeyE","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Equal","Minus"].includes(k)){held.add(k);e.preventDefault();return true}
 if((k==="Space"||k==="Enter")&&!padFocus){e.preventDefault();if(!e.repeat)snap();return true}return false}
// ---------- taking it ----------
function snap(){if(got||shoot)return;shoot=true}
// called when the picture has just been drawn. Small screens draw it once more, larger
function after(lens){if(!on||!shoot)return;shoot=false;const s=$("stage"),W=s.clientWidth,H=s.clientHeight,was=ren.getPixelRatio(),r=max(was,min(3,2160/max(W,H)));const cv=document.createElement("canvas");
 try{if(r>was+.05){ren.setPixelRatio(r);paint(lens)}const q=ren.domElement;cv.width=q.width;cv.height=q.height;const g=cv.getContext("2d");g.drawImage(q,0,0);if(logo)sign(g,cv.width,cv.height)}finally{if(r>was+.05){ren.setPixelRatio(was);paint(lens)}}
 SFX.play("shutter");const f=$("phflash");if(!calm){f.className="";void f.offsetWidth;f.className="on"}
 cv.toBlob(b=>{if(!b||!on){return}const d=new Date(),z=v=>String(v).padStart(2,"0"),name="Yakovia-"+d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())+"-"+z(d.getHours())+z(d.getMinutes())+z(d.getSeconds())+".jpg";got={b,name,url:URL.createObjectURL(b)};$("phpic").src=got.url;$("phmsg").textContent="";$("phsave").textContent=share(got)?"Save or share":"Save picture";$("phsave").disabled=false;$("phcard").hidden=false;$("photo").classList.add("got")},"image/jpeg",.94)}
function sign(g,W,H){const s=min(W,H)*.062,x=W-s*.55,y=H-s*.6;g.save();g.textAlign="right";g.textBaseline="alphabetic";g.font="italic 800 "+s+"px Kanit,sans-serif";g.lineJoin="round";g.lineWidth=s*.2;g.strokeStyle="#0b0620";g.strokeText("YAKOVIA",x,y+s*.05);g.fillStyle="#a86a14";g.fillText("YAKOVIA",x,y+s*.055);g.fillStyle="#ffc857";g.fillText("YAKOVIA",x,y);g.restore()}
function drop(){if(got)URL.revokeObjectURL(got.url);got=null;$("phcard").hidden=true;$("photo").classList.remove("got");$("phpic").removeAttribute("src")}
// ---------- keeping it: the app writes it to your pictures, phones open the share sheet, computers download it ----------
const file=p=>{try{return new File([p.b],p.name,{type:"image/jpeg"})}catch(e){return null}},share=p=>{if(APP&&APP.savePicture||!matchMedia("(pointer:coarse)").matches||!navigator.canShare)return null;const f=file(p);return f&&navigator.canShare({files:[f]})?f:null};
async function keep_(){const p=got;if(!p)return;const b=$("phsave");b.disabled=true;await store(p,(m,ok)=>{if(got!==p)return;$("phmsg").textContent=m;b.disabled=!!ok})}
async function store(p,say_){
 if(APP&&APP.savePicture){const d=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(",")[1]);f.onerror=()=>r("");f.readAsDataURL(p.b)});let e="It could not be saved.";try{e=await APP.savePicture(d,p.name)}catch(x){}say_(e||"Saved to your pictures",!e);SFX.play(e?"no":"unlock");return}
 const f=share(p);if(f){try{await navigator.share({files:[f]});say_("Done",true)}catch(e){if(e&&e.name==="AbortError")say_("");else{down(p);say_("Saved to your downloads",true)}}return}
 down(p);say_("Saved to your downloads",true);SFX.play("unlock")}
function down(p){const a=document.createElement("a");a.href=p.url;a.download=p.name;document.body.append(a);a.click();a.remove()}
// ---------- wiring ----------
function wire(){$("phshot").onclick=snap;$("phdone").onclick=close;$("phhide").onclick=()=>{hide(true);SFX.play("tap")};$("phlogo").onclick=()=>{logo=!logo;build();SFX.play("tap")};$("phsave").onclick=keep_;$("phmore").onclick=()=>{drop();SFX.play("tap")};$("setphoto").onclick=()=>{closeBag();$("vault").hidden=true;open()};
 const el=$("phdrag");let down_=null;el.addEventListener("pointerdown",e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);gap=0;down_=pts.size===1?[e.clientX,e.clientY,Date.now()]:null});
 el.addEventListener("pointermove",e=>{const w=pts.get(e.pointerId);if(!w)return;const H=el.clientHeight,dx=(e.clientX-w[0])/H,dy=(e.clientY-w[1])/H,two=pts.size>1;w[0]=e.clientX;w[1]=e.clientY;if(two){slide(dx*.4,dy*.4);const[a,b]=[...pts.values()],d=hypot(a[0]-b[0],a[1]-b[1]);if(gap>10&&d>10)zoom(gap/d);gap=d}else if(e.pointerType==="mouse"&&e.buttons&6)slide(dx*.8,dy*.8);else turn(dx*3.4,dy*2.2)});
 const up=e=>{pts.delete(e.pointerId);gap=0;if(bare&&down_&&hypot(e.clientX-down_[0],e.clientY-down_[1])<10&&Date.now()-down_[2]<350)hide(false);down_=null};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
 el.addEventListener("wheel",e=>{e.preventDefault();zoom(exp(max(-60,min(60,e.deltaY))*.0025))},{passive:false});el.addEventListener("contextmenu",e=>e.preventDefault());addEventListener("keyup",e=>held.delete(e.code));addEventListener("blur",()=>held.clear())}
function back(){if(got)drop();else if(bare)hide(false);else close()}
return{store,share,open,close,can,tick,pad,key,cam:cam_,after,snap,wire,back,get on(){return on},_:{n:()=>n,c:()=>c,got:()=>got,turn,zoom,slide}}})();
