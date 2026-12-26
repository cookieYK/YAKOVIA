// The hero card: one picture with your hero, name, title and levels, to keep or to send to a friend
"use strict";
window.HEROCARD=(()=>{const{sin,cos,min,max,PI,floor}=Math,W=1080,H=1440,GOLD="#ffc857",INK="#120a2a";let got=null,busy=false;
const mk=(tag,cls,text,to)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;to.append(e);return e};
// ---------- the hero, standing for the picture ----------
let rr=null;function figure(w,h){rr=rr||LOOK.finish(new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}));rr.setPixelRatio(1);rr.setSize(w,h);const sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(26,w/h,.1,30);c.position.set(.2,1.32,5.1);c.lookAt(0,.66,0);
 sc.add(new THREE.HemisphereLight(0xdfe4ff,0x3a2a5c,.9));const l=new THREE.DirectionalLight(0xfff0d8,.75);l.position.set(2.2,3.2,3);sc.add(l);const b=new THREE.DirectionalLight(0xb48cff,.6);b.position.set(-3,2,-2.5);sc.add(b);
 const m=makeHuman(hero());for(let i=0;i<20;i++)animate(m,.05,false,false,"walk");m.rotation.y=.32;m.userData.head.rotation.y=-.16;m.userData.wisp.visible=false;sc.add(m);
 const pk=PETS[pets.active]&&pets.owned[pets.active]?PETS[pets.active].make():null;if(pk){pk.scale.multiplyScalar(.78);pk.position.set(.84,0,-.12);pk.rotation.y=-.2;sc.add(pk)}
 // the round stone they stand on
 const ring=(r,h,y,q,s=32)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.02,h,s),new THREE.MeshStandardMaterial({color:q,roughness:.7}));o.position.y=y;sc.add(o)};ring(1.16,.05,-.03,0xd99a36);ring(1.1,.02,-.01,0x54429f);ring(1.22,.16,-.13,0x4a3a90);ring(1.34,.2,-.31,0x34286c);
 rr.render(sc,c);sc.traverse(o=>{if(o.geometry&&o!==pk)o.geometry.dispose()});return rr.domElement}
// ---------- drawing ----------
const pic=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
let wall=null;async function bricks(){if(wall)return wall;const m=/url\((["']?)(data:[\s\S]*?)\1\)\s*$/.exec(getComputedStyle(document.documentElement).getPropertyValue("--brick").trim());return wall=m?await pic(m[2]):null}
// the same frame the menus have: corners once, sides repeated
function frame(g,im,b){g.imageSmoothingEnabled=false;const s=24,q=48,n=(len,k)=>max(1,Math.round(len/k));const w=W-2*b,h=H-2*b,nx=n(w,q*b/s),ny=n(h,q*b/s),dw=w/nx,dh=h/ny;for(let i=0;i<nx;i++){g.drawImage(im,s,0,q,s,b+i*dw,0,dw,b);g.drawImage(im,s,s+q,q,s,b+i*dw,H-b,dw,b)}for(let i=0;i<ny;i++){g.drawImage(im,0,s,s,q,0,b+i*dh,b,dh);g.drawImage(im,s+q,s,s,q,W-b,b+i*dh,b,dh)}for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]])g.drawImage(im,x*(s+q),y*(s+q),s,s,x*(W-b),y*(H-b),b,b);g.imageSmoothingEnabled=true}
function text(g,t,x,y,size,fill,{align="center",edge=INK,w=.2,drop=.06,max:mw=0,style="italic 800"}={}){g.textAlign=align;g.textBaseline="alphabetic";g.lineJoin="round";g.font=style+" "+size+"px Kanit,sans-serif";while(mw&&size>16&&g.measureText(t).width>mw){size-=2;g.font=style+" "+size+"px Kanit,sans-serif"}if(edge){g.lineWidth=size*w;g.strokeStyle=edge;g.strokeText(t,x,y+size*drop);g.strokeText(t,x,y)}g.fillStyle=fill;g.fillText(t,x,y);return g.measureText(t).width}
const slab=(g,x,y,w,h,lean,fill)=>{g.beginPath();g.moveTo(x+lean,y);g.lineTo(x+w+lean,y);g.lineTo(x+w-lean,y+h);g.lineTo(x-lean,y+h);g.closePath();g.fillStyle=fill;g.fill()};
const box=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
function icon(g,n,x,y,s){const u=s/12;ART[n].forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=="."){g.fillStyle="rgba(10,5,30,.5)";g.fillRect(x+i*u+u*.35,y+j*u+u*.5,u+.6,u+.6)}}));ART[n].forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=="."){g.fillStyle=DYE[c];g.fillRect(x+i*u,y+j*u,u+.6,u+.6)}}))}
async function make(){await Promise.all(["italic 800 60px Kanit","800 40px Kanit"].map(f=>document.fonts?document.fonts.load(f):0)).catch(()=>{});const im=await bricks(),cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d"),B=48,me=TITLES.mine(),glow=me?TITLES.hue(me):GOLD;
 // evening behind them, with light coming from where they stand
 let q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,"#2a1a63");q.addColorStop(.55,"#4a2f96");q.addColorStop(1,"#1d1247");g.fillStyle=q;g.fillRect(0,0,W,H);g.save();g.translate(W/2,600);for(let i=0;i<18;i++){g.rotate(PI/9);g.beginPath();g.moveTo(0,0);g.lineTo(-62,-1000);g.lineTo(62,-1000);g.closePath();g.fillStyle=i%2?"rgba(255,255,255,.035)":"rgba(255,220,140,.05)";g.fill()}g.restore();
 q=g.createRadialGradient(W/2,600,40,W/2,600,560);q.addColorStop(0,"rgba(255,214,150,.55)");q.addColorStop(.45,"rgba(180,120,255,.28)");q.addColorStop(1,"rgba(120,80,220,0)");g.fillStyle=q;g.fillRect(0,0,W,H);
 let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;for(let i=0;i<46;i++){const x=80+R()*(W-160),y=230+R()*640,s=3+R()*7;g.save();g.translate(x,y);g.rotate(PI/4);g.fillStyle="rgba(255,240,200,"+(.12+R()*.4)+")";g.fillRect(-s/2,-s/2,s,s);g.restore()}
 // the hero
 g.drawImage(figure(984,820),B,196);
 // name on a gold banner, title under it
 const nm=userName();g.font="italic 800 84px Kanit,sans-serif";const nw=min(780,max(420,g.measureText(nm).width+130));slab(g,W/2-nw/2+7,B+38,nw,118,16,"rgba(10,5,30,.55)");slab(g,W/2-nw/2,B+28,nw,118,16,"#b9771f");slab(g,W/2-nw/2,B+28,nw,106,14,GOLD);slab(g,W/2-nw/2+4,B+28,nw,14,2,"#ffe6a6");text(g,nm,W/2,B+113,84,"#2a1204",{edge:null,max:nw-60});
 if(me)text(g,TITLES.name(me),W/2,B+206,50,TITLES.hue(me),{max:820});
 // total level, over the foot of the stone
 const ty=926;slab(g,W/2-215,ty+8,430,84,14,"rgba(10,5,30,.55)");slab(g,W/2-215,ty,430,84,14,"#6a4fc4");slab(g,W/2-208,ty+6,416,72,12,"#2a1a5e");text(g,"Total level "+total(),W/2,ty+58,46,"#fff6de",{edge:null,max:380});
 // every skill
 const L=FAME.SK.map(([n,k])=>[n,k==="craft"?craftXp:xp[k]||0,n==="Crafting"?"#ffc857":n==="Range"?"#5fd84f":"#"+TINT[k].toString(16).padStart(6,"0")]),x0=B+26,gw=(W-2*x0-3*16)/4,gh=124,y0=1036;L.forEach(([n,v,c],i)=>{const x=x0+(i%4)*(gw+16),y=y0+floor(i/4)*(gh+16);box(g,x,y+7,gw,gh,12);g.fillStyle=INK;g.fill();box(g,x,y,gw,gh,12);const f=g.createLinearGradient(x,y,x+gw,y+gh);f.addColorStop(0,"#5b45b2");f.addColorStop(1,"#33246f");g.fillStyle=f;g.fill();g.lineWidth=4;g.strokeStyle="#7d62dc";g.stroke();icon(g,n,x+16,y+14,72);text(g,String(levelOf(v)),x+gw-24,y+70,62,"#fff6de",{align:"right"});text(g,n,x+gw/2,y+106,23,"#dccfff",{edge:null,style:"800",max:gw-24});g.fillStyle="rgba(10,5,30,.6)";g.fillRect(x+10,y+gh-10,gw-20,5);g.fillStyle=c;g.fillRect(x+10,y+gh-10,(gw-20)*toNext(v)/100,5)});
 // what they have done, and where to find the game
 const cl=Object.values(FAME.clears()).reduce((a,b)=>a+b,0),facts=[[cl,cl===1?"dungeon clear":"dungeon clears"],[stat.bosses||0,stat.bosses===1?"boss beaten":"bosses beaten"],[TITLES.earned().length,TITLES.earned().length===1?"title":"titles"]];let x=x0+4;const fy=H-B-24;for(const[n,t]of facts){x+=text(g,n.toLocaleString("en"),x,fy,38,GOLD,{align:"left"})+9;g.font="800 24px Kanit,sans-serif";x+=text(g,t,x,fy,24,"#e6dcff",{align:"left",edge:null,style:"800"})+24}text(g,"YAKOVIA",W-x0-4,fy,48,GOLD,{align:"right"});
 if(im)frame(g,im,B);return cv}
// ---------- the page it is shown on ----------
async function open(){if(busy)return;busy=true;SFX.play("open");const e=$("hcard");$("hcpic").removeAttribute("src");$("hcmsg").textContent="";$("hcsave").disabled=true;e.hidden=false;try{const cv=await make(),b=await new Promise(r=>cv.toBlob(r,"image/jpeg",.94));if(!b)throw 0;close(true);got={b,name:"Yakovia-"+(userName().replace(/[^\w-]+/g,"-").replace(/^-+|-+$/g,"")||"hero")+".jpg",url:URL.createObjectURL(b)};$("hcpic").src=got.url;$("hcsave").textContent=PHOTO.share(got)?"Save or share":"Save picture";$("hcsave").disabled=false}catch(x){$("hcmsg").textContent="The picture could not be made."}busy=false}
function close(quiet){if(got)URL.revokeObjectURL(got.url);got=null;if(!quiet){$("hcard").hidden=true;SFX.play("tap")}}
async function save(){const p=got;if(!p)return;const b=$("hcsave");b.disabled=true;await PHOTO.store(p,(m,ok)=>{if(got===p){$("hcmsg").textContent=m;b.disabled=!!ok}})}
function wire(){$("hcshut").onclick=()=>close();$("hcsave").onclick=save;$("hcard").addEventListener("click",e=>{if(e.target===$("hcard"))close()})}
return{open,close:()=>close(),make,wire}})();
