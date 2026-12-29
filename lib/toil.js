// Work you can see: the hammer and the needle at the bench, the ladle in the cauldron, the shovel and the bellows at the furnace.
// Everything takes its time and cannot be hurried. Each piece is paid for, handed over and saved the moment it is done, so stopping
// halfway, or closing the game, loses nothing. The furnaces that stand in the towns are here too
"use strict";
window.TOIL=(()=>{const{sin,cos,min,max,floor,random,PI,hypot,atan2,tan,atan,abs}=Math,T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z);
const k01=v=>max(0,min(1,v)),sm=t=>{t=k01(t);return t*t*(3-2*t)},mx=(a,b,k)=>a+(b-a)*k,out=t=>1-Math.pow(1-k01(t),3);
const col=c=>mat("to"+c,()=>LOOK.rim(new T.MeshStandardMaterial({color:c,roughness:.6,metalness:0}))),flat=c=>mat("tof"+c,()=>new T.MeshBasicMaterial({color:c}));
// ---------- what can be smelted: bar, level, XP, what goes in, seconds by hand ----------
const SMELTS=[["bbar",1,8,{copper:1,wood:1},3.4],["bar",2,10,{iron:1,wood:1},4]],barOf={copper:"bbar",iron:"bar"},oreIn=it=>it&&it.o||"iron";
// how hot metal is, as a colour
const HOT=[[0,0x59627e],[.3,0x9a3f34],[.6,0xff6a2a],[1,0xffe9a0]],C=new T.Color();
function heatTo(c,h){let i=1;while(i<HOT.length-1&&HOT[i][0]<h)i++;const[a,p]=HOT[i-1],[b,q]=HOT[i];return c.setHex(p).lerp(C.setHex(q),k01((h-a)/(b-a)))}
// ---------- the furnaces in the towns ----------
let kiln=[];
function build(g,k,solid){const[x,z]=TOWNS[k].forge,o=new T.Group();o.position.set(x,0,z);g.add(o);const bone=k==="bone",S=bone?[0x64757a,0x566669,0x75878a]:[0x9a5648,0x87493f,0xad6653],F=bone?0x3e4a50:0x4f4870,I=0x3a3f52;
 const spin=(pts,c,n=20,line=true)=>{const v=pts.map(([r,y])=>new T.Vector2(r,y)),m=new T.Mesh(new T.LatheGeometry(v,n),col(c));m.castShadow=m.receiveShadow=true;if(line)m.add(new T.Mesh(new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r?r+.016:0,y)),n),ink));o.add(m);return m};
 // a round belly of brick on a stone foot, drawn in to a chimney
 spin([[0,0],[.98,0],[.98,.12],[.9,.17],[0,.17]],F);spin([[.84,.15],[.86,.5],[.8,.95],[.64,1.3],[.42,1.56],[.32,1.72],[.3,2.38]],S[0]);spin([[.3,2.34],[.4,2.38],[.41,2.52],[.33,2.55],[.25,2.54],[.24,2.3]],F);
 for(const[r,y]of[[.866,.52],[.72,1.16],[.325,1.76]]){const m=new T.Mesh(new T.TorusGeometry(r,.03,6,26),col(I));m.rotation.x=PI/2;m.position.y=y;o.add(m)}
 // courses of brick standing a little proud
 for(const[y,r,n,t]of[[.3,.85,10,0],[.74,.838,10,-.09],[.98,.79,9,-.16],[1.33,.62,7,-.5],[2.0,.312,5,0],[2.2,.31,5,0]])for(let i=0;i<n;i++){const a=(i+(floor(y*5)%2)*.5)/n*6.283;if(cos(a)>.66&&y<1.05)continue;const h=new T.Group();h.position.set(sin(a)*r,y,cos(a)*r);h.rotation.y=a;const b=part(h,r*3.3/n,.13,.05,0,0,0,S[1+(i*7+floor(y*9))%2],false);b.rotation.x=t;o.add(h)}
 // the mouth: an arch of stone round the fire
 carve(o,roundRect(.92,.86,.24,.56),.34,0,0,.78,F,{plane:"xy",hole:roundRect(.56,.52,.2,.52),bevel:.03});part(o,.98,.09,.42,0,.2,.84,I);part(o,.2,.2,.08,0,1.0,.93,bone?0xd9d2c0:0xffc857,false);
 const back=new T.Mesh(new T.PlaneGeometry(.6,.56),new T.MeshBasicMaterial({color:0xff7a2a}));back.position.set(0,.52,.7);o.add(back);
 const coals=[];for(let i=0;i<7;i++){const m=new T.Mesh(new T.BoxGeometry(.13,.1,.13),new T.MeshBasicMaterial({color:0xff6a2a}));m.position.set(-.21+i*.07,.3+(i%2)*.035,.8+(i*5%3)*.04);m.rotation.y=i;o.add(m);coals.push(m)}
 const flames=[];{const m=FLECK.flames([[-.17,0,0,.5,0xff8a36],[-.05,0,.05,.66,0xff8a36],[.08,0,0,.6,0xff8a36],[.18,0,.04,.46,0xff8a36]]);m.position.set(0,.33,.78);o.add(m);flames.push(m)}
 const smoke=[];for(let i=0;i<4;i++){const m=new T.Mesh(new T.SphereGeometry(1,10,8),mat("tosmoke",()=>new T.MeshBasicMaterial({color:0xcfcbe0,transparent:true,opacity:.34,depthWrite:false})));m.position.y=2.6;o.add(m);smoke.push({m,t:i/4})}
 // a crate of ore on one side; bars, wood and a shovel on the other
 const cr=V(-1.22,0,.42);part(o,.62,.34,.5,cr.x,.19,cr.z,0x7a5238);part(o,.66,.07,.54,cr.x,.37,cr.z,0x8f6242);[[-.16,.08,0],[.12,.1,1],[.0,-.11,1],[-.18,-.12,0],[.19,-.08,0]].forEach(([a,b,q],i)=>{const m=part(o,.2,.17,.19,cr.x+a,.44+(i%2)*.03,cr.z+b,q?0x59627e:0x8a4e34);m.rotation.set(i,i*1.7,.3);part(m,.08,.08,.02,0,.01,.095,q?0xc4d2f2:0xffa870,false)});
 const br=V(1.24,0,.4);for(const[a,y,r,c]of[[0,.07,0,0xaab4c8],[.17,.07,0,0xaab4c8],[.085,.18,0,0xcf9355]]){const m=part(o,.15,.1,.42,br.x-.1+a,y,br.z,c);m.rotation.y=r}for(let i=0;i<3;i++)part(o,.11,.11,.6,br.x+.02+(i%2)*.13,.07+(i>1?.11:0),br.z-.52,[0x8a5a3a,0x7a4e34,0x9a6a44][i]);
 const sh=new T.Group();sh.position.set(.98,.06,.78);sh.rotation.set(-.16,-.3,-.2);part(sh,.05,.9,.05,0,.5,0,0x8a5a33);part(sh,.24,.28,.045,0,.1,.01,0x9aa6c0);part(sh,.17,.05,.06,0,.96,0,0x6b4128);o.add(sh);
 LEAN.solid(o,[back,...coals,...flames,...smoke.map(s=>s.m)],ink);const halo=LOOK.glows([[0,.62,1.0,0xff8a3a,.9,0,1]]);o.add(halo);
 solid(x,z,.84,.84,2.5);solid(x,z+.82,.46,.2,1);solid(x+cr.x,z+cr.z,.32,.27,.5);solid(x+br.x,z+br.z-.24,.2,.5,.3);kiln=kiln.filter(q=>q.k!==k);kiln.push({k,x,z,o,back,coals,flames,smoke,halo,heat:.4,at:.4,t:random()*9})}
const spot=()=>{if(!lobby||titled)return null;const q=TOWNS[lobby.place];if(!q||!q.forge||P.sit)return null;const p=P.m.position;return hypot(p.x-q.forge[0],p.z-q.forge[1]-.7)<1.6?q.forge:null};
function fires(dt){for(const q of kiln){if(!q.o.parent||!q.o.visible)continue;const mine=W&&W.kiln===q;q.t+=dt;q.at=mine?q.at:.42;q.heat+=(q.at-q.heat)*(1-Math.exp(-dt*4));if(mine)q.at=max(.45,q.at-dt*.35);const f=q.heat*(.95+.05*sin(q.t*9)*sin(q.t*5.3));
  heatTo(q.back.material.color,.34+f*.36);q.coals.forEach((m,i)=>heatTo(m.material.color,min(1,.42+f*.5+.08*sin(q.t*3+i*2))));q.flames.forEach(m=>m.scale.set(.85+f*.2,.55+f*.85,.8+f*.4));
  q.smoke.forEach((s,i)=>{s.t=(s.t+dt*(.14+f*.16))%1;const u=s.t,r=(.07+u*.2)*(u<.12?u/.12:1-sm((u-.6)/.4));s.m.scale.setScalar(max(.001,r));s.m.position.set(sin(q.t*.6+i*2)*.1*u+u*.25,2.5+u*1.35,cos(q.t*.5+i)*.06*u)})}}
// ---------- the work itself ----------
let W=null,blend=0,shot=null,ov=null;const fly=[];
const VERB={hit:"Forging",sew:"Sewing",carve:"Making",brew:"Brewing",cook:"Cooking",smelt:"Smelting"};
// which hands a thing needs
function kindOf(id){if(id==="string"||id.endsWith(":amulet"))return"sew";if(id.startsWith("gear:"))return PLATE[valOf(id)]?"hit":"sew";if(id.startsWith("weapon:"))return["bow","crossbow","staff"].includes(baseOf(valOf(id)))?"carve":"hit";return id==="stand"?"hit":id==="banner"?"sew":"carve"}
// seconds for one of them. Better things take longer
function secsOf(id,up){if(up)return 5;if(id.startsWith("weapon:"))return 8.5;if(id.endsWith(":amulet"))return 6+SOUL.STONES[valOf(id)].tier*.5;if(id.startsWith("gear:"))return[5,5,7,9][SETS[valOf(id)].tier||1];return 3.6}
function card(){if(ov)return ov;const d=document.createElement("div");d.id="toil";d.hidden=true;d.innerHTML='<div class="tcard"><img alt=""><div><b></b><span class="tbar"><i></i></span><small></small></div></div><button type="button" data-skip>Stop</button>';$("stage").append(d);d.lastChild.onclick=()=>stop();return ov=d}
const world_=(x,y,z)=>{const a=W.a;return[W.h[0]+x*cos(a)+z*sin(a),y,W.h[1]-x*sin(a)+z*cos(a)]};
const bit=(c,x,y,z,s,vx,vy,vz,l,g=9,b=0)=>{if(calm)return;const[X,Y,Z]=world_(x,y,z),a=W.a;FLECK.bit(c,X,Y,Z,s,vx*cos(a)+vz*sin(a),vy,-vx*sin(a)+vz*cos(a),l,g,b)};
const ready=()=>!!lobby&&!!P&&!!P.m&&!playing&&!titled&&!trip&&!queue&&!W;
// where to stand. Things at home have a front; walk round anything else from where you are
function stand(o){const p=P.m.position,it=stationAt&&stationAt.it,r0=(it&&it.r||0)*PI/2,at=o.at||(o.kind==="cook"&&it?[stationAt.at[0]-.16*cos(r0)-.04*sin(r0),stationAt.at[1]+.16*sin(r0)-.04*cos(r0)]:stationAt&&stationAt.at)||[p.x,p.z+.9],base_={hit:.74,sew:.74,carve:.74,brew:it?.8:1.12,cook:.82,smelt:it?1.98:2.02}[o.kind];let gap=base_;const round=o.kind==="brew";
 let a=atan2(p.x-at[0],p.z-at[1]);if(!round&&(it||o.kind==="smelt"))a=it?(it.r||0)*PI/2:0;
 const free=a=>{for(gap=base_;gap<base_+.5;gap+=.06)if(open_at(a))return true;gap=base_;return false},open_at=a=>!blocked(at[0]+sin(a)*gap,at[1]+cos(a)*gap,.2);if(!free(a)){const l=round?[.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]:[];const q=l.find(d=>free(a+d));if(q!==undefined)a+=q;else if(!round)return{h:[p.x,p.z],a:atan2(at[0]-p.x,at[1]-p.z),d:hypot(at[0]-p.x,at[1]-p.z)}}
 return{h:[at[0]+sin(a)*gap,at[1]+cos(a)*gap],a:a+PI,d:gap}}
// o: kind, id (what is being made), name, n (how many), secs (each), cost and xp (each), skill "craft" or "alch", make() hands one over, done(words) when it is all finished
function start(o){if(!ready()||!can(o.cost))return false;end(true);const s=stand(o),it=stationAt&&stationAt.it,u=P.m.userData,e=card(),g=new T.Group();P.roll=0;P.sit=null;ground_();u.act=null;u.out=0;levelWeapon(u);firing=false;
 W={...o,...s,born:performance.now(),it,g,t:0,all:0,u:0,i:0,got:0,up:false,from:[P.m.position.x,P.m.position.z,P.m.rotation.y],place:lobby,tools:[],cue:0,hits:0,heat:1,left:0,kiln:o.kind==="smelt"&&!it?kiln.find(q=>q.k===lobby.place):null};
 g.position.set(s.h[0],0,s.h[1]);g.rotation.y=s.a;world.add(g);(SET[o.kind]||SET.carve)(g,u);
 view();blend=blend||.001;
 const ic=itemIcons();e.querySelector("img").src=ic[o.id]||"";e.querySelector("b").textContent=(o.verb||(o.id==="string"?"Winding":o.id.endsWith(":amulet")?"Threading":VERB[o.kind]))+" "+low(o.name);e.lastChild.disabled=false;e.hidden=false;void e.offsetWidth;e.className="on";ov.classList.toggle("flip",W.side<0);$("stage").classList.add("toiling");$("vault").hidden=true;tell();return true}
const low=s=>s.charAt(0).toLowerCase()+s.slice(1);
function tell(){ov.querySelector("small").textContent=W.n>1?min(W.n,W.i+1)+" of "+W.n:"";ov.querySelector(".tcard").classList.toggle("many",W.n>1)}
function one(){if(!can(W.cost)){W.n=W.i;return leave()}pay(W.cost);W.make();const alch=W.skill==="alch",was=alch?ALCH.level():0;if(alch){gainXp("alch",W.xp);if(ALCH.level()>was)W.up=true}else if(W.xp&&gainCraft(W.xp))W.up=true;if(W.also){const l=ALCH.level();gainXp("alch",W.also);if(ALCH.level()>l)W.up=true}W.got++;saveVault();
 // the finished thing jumps up off the work and into your bag
 const m=itemModel(W.id),h=new T.Group(),bx=new T.Box3().setFromObject(m),c=bx.getCenter(V(0,0,0)),z=bx.getSize(V(0,0,0));m.position.sub(c);h.add(m);h.scale.setScalar(.001);m.traverse(q=>{if(q.isMesh)q.castShadow=false});W.g.add(h);fly.push({h,t:0,from:W.pop.clone(),k:.46/max(z.x,z.y,z.z),g:W.g});
 SFX.play({hit:"anvil",sew:"build",carve:"build",brew:"potion",cook:"potion",smelt:"quench"}[W.kind],{vol:.8});SFX.play("gem",{vol:.35,rate:1.15});const p=W.pop;for(let i=0;i<9;i++){const a=i*.7;bit(i%2?0xfff2c0:0xffc857,p.x,p.y+.1,p.z,.04+random()*.03,sin(a)*1.3,1.4+random()*1.4,cos(a)*1.3,.45,5)}
 W.i++;W.t=0;W.u=0;W.cue=0;W.hits=0;if(W.i>=W.n)leave();else tell()}
function leave(){W.left=.001;ov.lastChild.disabled=true}
function words(){const w=W;if(!w.got)return"";const q=(w.each||1)*w.got;return(w.said||"Made")+" "+low(w.name)+(q>1?" x"+q:"")+"."+(w.xp?" +"+w.got*w.xp+(w.skill==="alch"?" Alchemy XP":" Crafting XP")+(w.also?" and +"+w.got*w.also+" Alchemy XP":""):"")+(w.up?" Level up!":"")}
// stop: what is finished is yours, and what has not been made has not been paid for
function stop(){if(!W||W.left||performance.now()-W.born<350)return;SFX.play("crate",{vol:.6});end()}
function end(quiet){if(!W)return;const w=W,said=words(),u=P&&P.m&&P.m.userData;for(const t of w.tools)if(t.parent)t.parent.remove(t);if(u&&u.arms)restHands(u);if(u&&u.shade&&(quiet||playing))ground_();for(let i=fly.length;i--;)if(fly[i].g===w.g)fly.splice(i,1);if(w.g.parent)w.g.parent.remove(w.g);W=null;ov.className="";ov.hidden=true;$("stage").classList.remove("toiling");
 // step down where there is room to stand
 if(u&&lobby===w.place&&!playing&&w.lift){const[x,z]=[w.h[0]-sin(w.a)*.12,w.h[1]-cos(w.a)*.12];if(!blocked(x,z,.27)){P.m.position.x=x;P.m.position.z=z}}
 if(!quiet&&lobby===w.place&&!playing&&w.done)w.done(said,w.got)}
// ---------- what lies ready for each kind of work ----------
const hand=(u,i,f)=>{const t=new T.Group();t.position.set(.01,-.2-u.E,.05);f(t);u.arms[i].add(t);t.traverse(q=>{if(q.isMesh)q.castShadow=true});W.tools.push(t);return t};
const crate=(g,h)=>{if(h<.05)return;W.lift=h;part(g,.58,h-.05,.46,0,(h-.05)/2,0,0x7a5238);part(g,.64,.06,.52,0,h-.03,0,0x9a6a44)};
const bench=(g,u)=>{W.y=.68;crate(g,.17);W.pop=V(0,W.y+.12,W.d-.16);const w=new T.Group();w.position.set(0,W.y,W.d-.16);g.add(w);W.work=w;
 // the thing itself, which takes shape on the bench
 const m=itemModel(W.id),h=new T.Group(),bx=new T.Box3().setFromObject(m),c=bx.getCenter(V(0,0,0)),z=bx.getSize(V(0,0,0)),k=.4/max(z.x,z.y,z.z);m.position.sub(c);h.add(m);h.position.y=z.y*k/2+.02;h.visible=false;W.k=k;w.add(h);W.thing=h};
const SET={
 hit(g,u){bench(g,u);const w=W.work;part(w,.4,.07,.24,0,.0,0,0x3f465c);part(w,.46,.05,.26,0,.045,0,0x6a7490);W.thing.position.y+=.07;const m=new T.Mesh(new T.BoxGeometry(.3,.07,.12),new T.MeshBasicMaterial({color:0xffe08a}));m.position.y=.105;const e=new T.Mesh(new T.BoxGeometry(.32,.09,.14),ink);m.add(e);w.add(m);W.blank=m;W.halo=LOOK.glows([[0,W.y+.16,W.d-.16,0xff8a3a,.6,0,1]]);g.add(W.halo);
  hand(u,1,t=>{t.rotation.x=2.6;part(t,.05,.44,.05,0,.08,0,0x8a5a33);part(t,.15,.15,.27,0,.32,.02,0x59627e);part(t,.11,.11,.03,0,.32,.165,0xaab4c8,false)});hand(u,0,t=>{for(const s of[-1,1])part(t,.03,.03,.3,s*.022,0,.12,0x3a3f52)})},
 sew(g,u){bench(g,u);const c=W.id.startsWith("gear:leather")?HIDE.A:W.id==="banner"?0x6b3b8a:W.id==="string"?0xd8bd8c:W.id.endsWith(":amulet")?0x4a2f8a:CLOTH.A,w=W.work;const b=new T.Group();part(b,.42,.045,.3,0,.025,0,c);part(b,.38,.04,.26,.02,.065,.01,c);part(b,.2,.03,.24,-.09,.095,0,c);w.add(b);W.blank=b;
  // a reel of thread and a pair of shears
  part(w,.09,.1,.09,.33,.05,.06,0xe8cf9c);part(w,.11,.02,.11,.33,.105,.06,0x7a5238);part(w,.11,.02,.11,.33,.0,.06,0x7a5238);
  const th=new T.Mesh(new T.BoxGeometry(.011,.011,1),flat(0xfff0c8));g.add(th);W.thread=th;W.pin=hand(u,1,t=>{part(t,.018,.018,.2,0,-.02,.1,0xeef3ff)})},
 carve(g,u){bench(g,u);const w=W.work,b=new T.Group();part(b,.5,.1,.12,0,.05,0,0xa8743f);part(b,.51,.03,.07,0,.105,0,0xc99a5e,false);w.add(b);W.blank=b;hand(u,1,t=>{part(t,.09,.09,.24,0,-.01,.08,0x7a5238);part(t,.05,.09,.05,0,.06,.02,0x9a6a44);part(t,.1,.03,.05,0,-.06,.15,0xcfd6e6)})},
 brew(g,u){const home=!!W.it;const pan=W.kind==="cook";W.y=pan?1.1:home?.75:1.055;W.r=pan?.15:home?.27:.44;crate(g,pan?.4:home?.26:.66);const c=pan?0xffb65a:ALCH.HUES[W.id]||HUES[W.id]||0x8dff7a;W.c0=new T.Color(pan?0xffe0a0:home?0x8dff7a:0x7dc8ff);W.c1=new T.Color(c);const m=new T.Mesh(home?new T.PlaneGeometry(W.r*2.32,W.r*2.32):new T.CircleGeometry(W.r+.028,24),new T.MeshBasicMaterial({color:c}));m.rotation.x=-PI/2;m.position.set(0,W.y+.012,W.d);g.add(m);W.brew=m;
  const sw=[];for(let i=0;i<3;i++){const q=new T.Mesh(new T.TorusGeometry(W.r*(.3+i*.24),.011,4,20,3.6),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5}));q.rotation.x=-PI/2;q.position.set(0,W.y+.02,W.d);g.add(q);sw.push(q)}W.swirl=sw;W.halo=LOOK.glows([[0,W.y+.16,W.d,c,1,0,1]]);g.add(W.halo);W.pop=V(0,W.y+.2,W.d);
  const l=new T.Group();part(l,.05,.05,1,0,0,.5,0x8a5a33);part(l,.15,.13,.1,0,0,1,0x6b7594);part(l,.07,.07,.05,0,0,.01,0xffc857,false);g.add(l);W.ladle=l;W.bits=[];
  // what goes in, one after another
  const list=[];for(const k in W.cost)for(let i=0;i<min(3,W.cost[k]);i++)list.push(k);W.list=list.slice(0,5)},
 cook(g,u){SET.brew(g,u)},
 smelt(g,u){const top=W.it?.5:.52;W.mouth=V(0,top,W.d-(W.it?.86:.86));W.pop=V(.0,top+.04,W.d-1.02);W.halo=LOOK.glows([[0,top+.08,W.d-.96,0xff8a3a,.7,0,1]]);g.add(W.halo);
  // a cold fire at home is lit for the work
  if(W.it){const m=new T.Mesh(new T.PlaneGeometry(.6,.44),new T.MeshBasicMaterial({color:0xff7a2a}));m.position.set(0,.44,W.d-.862);m.rotation.y=PI;g.add(m);W.glow=m;W.fl=[];for(let i=0;i<4;i++){const f=new T.Mesh(new T.ConeGeometry(.08,.3,5),flat(i%2?0xffd060:0xff8a36));f.position.set(-.18+i*.12,.36,W.d-.9);g.add(f);W.fl.push(f)}}
  // bellows with a bar to lean on
  const b=new T.Group();b.position.set(0,0,.46);part(b,.46,.08,.4,0,.05,0,0x6b4128);W.bag=part(b,.38,.24,.32,0,.2,0,0x8a4034);W.lid=part(b,.46,.06,.4,0,.35,0,0x7a5238);const bar=new T.Group();part(bar,.055,.3,.055,0,-.13,0,0x59627e);part(bar,.56,.06,.06,0,.02,0,0x8a5a33);for(const s of[-1,1])part(bar,.07,.075,.075,s*.26,.02,0,0xffc857,false);b.add(bar);W.bar=bar;const no=part(b,.09,.09,.3,0,.13,.33,0x3a3f52);b.scale.setScalar(.001);g.add(b);W.pump=b;
  W.spade=hand(u,1,t=>{t.rotation.x=.55;part(t,.05,.05,.86,0,0,.22,0x8a5a33);part(t,.24,.04,.26,0,-.015,.74,0x9aa6c0);part(t,.16,.05,.05,0,0,-.2,0x6b4128)});const ore=W.cost.copper?0x8a4e34:0x59627e,vein=W.cost.copper?0xffa870:0xc4d2f2;W.lump=[];for(let i=0;i<3;i++){const m=part(g,.13,.11,.12,0,0,0,ore);part(m,.055,.05,.02,0,.01,.06,vein,false);m.visible=false;W.lump.push(m)}
  const m=new T.Mesh(new T.BoxGeometry(.17,.1,.36),new T.MeshBasicMaterial({color:0xffe08a}));m.add(new T.Mesh(new T.BoxGeometry(.19,.12,.38),ink));m.visible=false;g.add(m);W.blank=m}};
// ---------- how the hero moves. Laid over the ordinary pose, k: how far into it ----------
const arm=(a,x,y,z,k)=>{const r=a.rotation;r.x=mx(r.x,x,k);r.y=mx(r.y,y,k);r.z=mx(r.z,z,k)};
const lean=(u,x,y,k)=>{u.rig.rotation.x=mx(u.rig.rotation.x,x,k);u.rig.rotation.y=mx(u.rig.rotation.y,y,k)};
const q0=V(0,0,0),q1=V(0,0,0);
const DO={
 hit(u,t,k,dt){// two light taps, then three with everything behind them
  const B=.6,n=floor(t/B),big=n%5>1,c=t%B/B,E=-1.5,up=big?-3.05:-2.35,h=c<.56?mx(E+.08,up,sm(c/.56)):c<.68?mx(up,E,((c-.56)/.12)**2):E-.16*sin((c-.68)/.32*PI),l=c<.56?sm(c/.56):max(0,1-(c-.56)/.12);
  arm(u.arms[1],h,0,-.16-l*.12,k);arm(u.arms[0],-1.2,0,.2,k);lean(u,(big?-.14:-.05)*l+(c>.6?.17*(1-(c-.6)/.4):.02),(big?.26:.1)*l,k);u.head.rotation.x=mx(u.head.rotation.x,.3-l*.12,k);
  if(c>=.68&&W.hits<=n){W.hits=n+1;SFX.play("clank",{vol:big?.5:.28,rate:.94+random()*.14});if(big&&!calm)shake=max(shake,.035);W.hop=1;const s=W.heat*(big?1:.45);for(let i=0;i<13*s;i++){const a=random()*6.283,v=1+random()*2.2;bit(i%3?0xffb347:0xfff0b0,(random()-.5)*.2,W.y+.14,W.d-.16,.03+random()*.026,sin(a)*v,1.2+random()*2.3,cos(a)*v,.3+random()*.25,11)}}
  W.heat=max(.25,1-(W.u%.5)*1.25);shape(dt)},
 sew(u,t,k,dt){// in, and a long pull up and out
  const B=.92,n=floor(t/B),c=t%B/B,p=c<.3?sm(c/.3):c<.78?1-sm((c-.3)/.48):0;arm(u.arms[1],mx(-1.95,-1.08,p),0,mx(.5,-.2,p),k);arm(u.arms[0],-1.12+sin(t*2)*.03,0,.16,k);lean(u,.1+p*.05,(1-p)*-.1,k);u.head.rotation.x=mx(u.head.rotation.x,.3-(1-p)*.12,k);u.head.rotation.z=mx(u.head.rotation.z,sin(t*1.3)*.06,k);
  if(c>.3&&W.hits<=n){W.hits=n+1;SFX.play("cloth",{vol:.5,rate:1.1+random()*.3});W.hop=.6}
  u.arms[1].updateWorldMatrix(true,false);W.g.updateWorldMatrix(true,false);q0.set(0,-.02,.2);W.pin.updateWorldMatrix(true,false);W.pin.localToWorld(q0);W.g.worldToLocal(q0);q1.set(.03,W.y+.1,W.d-.16);const d=q0.distanceTo(q1);W.thread.position.copy(q0).add(q1).multiplyScalar(.5);W.thread.scale.z=max(.01,d);W.g.localToWorld(q0);W.thread.lookAt(q0);W.heat=0;shape(dt)},
 carve(u,t,k,dt){const B=.62,n=floor(t/B),c=t%B/B,p=c<.55?sm(c/.55):1-sm((c-.55)/.45);arm(u.arms[1],mx(-.95,-1.42,p),0,-.22,k);arm(u.arms[0],mx(-1.0,-1.36,p),0,.3,k);lean(u,.06+p*.16,.08-p*.16,k);u.head.rotation.x=mx(u.head.rotation.x,.26,k);
  if(c>.12&&W.hits<=n){W.hits=n+1;SFX.play(n%3?"step_wood":"chop",{vol:n%3?.6:.35,rate:1.3+random()*.3})}if(c>.12&&c<.5&&random()<dt*34)bit(random()<.5?0xe7bf86:0xc99a5e,(random()-.5)*.3,W.y+.12,W.d-.12,.035+random()*.03,(random()-.3)*1.2,1+random()*1.3,-.3-random()*.8,.5,8);W.heat=0;shape(dt)},
 brew(u,t,k,dt){const D=W.secs,tossing=.36*D,L=W.ladle,a=t*(4.6+1.6*W.u),r=W.r*.52,y=W.lift||0,X=cos(a)*r,Z=W.d+sin(a)*r;
  // toss it in, a piece at a time, then both hands on the ladle
  const s=t<tossing,m=s?0:sm((t-tossing)/.25),step=tossing/W.list.length,n=floor(t/step),c=t%step/step;
  if(s&&n<W.list.length&&W.hits<=n&&c>.42){W.hits=n+1;const i=itemModel(W.list[n]);i.scale.multiplyScalar(.62);W.g.add(i);W.bits.push({m:i,t:0});SFX.play("roll",{vol:.25,rate:1.5})}
  const th=c<.42?sm(c/.42):1-sm((c-.42)/.58);if(m<1){arm(u.arms[1],mx(mx(-.7,-2.35,th),-1.38+sin(a)*.17,m),0,mx(.05,cos(a)*.2-.18,m),k);arm(u.arms[0],mx(-.35,-1.38+sin(a)*.17,m),0,mx(-.12,cos(a)*.2+.18,m),k)}else{arm(u.arms[1],-1.38+sin(a)*.17,0,cos(a)*.2-.18,k);arm(u.arms[0],-1.38+sin(a)*.17,0,cos(a)*.2+.18,k)}
  lean(u,.05+.07*m*sin(a),m*cos(a)*.16+(1-m)*th*.14,k);u.head.rotation.x=mx(u.head.rotation.x,.22,k);u.head.rotation.y=mx(u.head.rotation.y,m*cos(a)*.2,k);
  L.visible=m>.02;if(L.visible){q0.set(X*.3,y+.62+.02*sin(a),.36+sin(a)*.05);q1.set(X,W.y-.06,Z);q0.addScaledVector(q0.clone().sub(q1),.55);L.position.copy(q0);L.scale.set(m,m,q0.distanceTo(q1));W.g.localToWorld(q1);L.lookAt(q1)}
  for(let i=W.bits.length;i--;){const b=W.bits[i];b.t+=dt;const f=min(1,b.t/.42);b.m.position.set(mx(.26,(i%2?.1:-.1),f),mx(y+.95,W.y,f)+sin(f*PI)*.42,mx(.2,W.d,f));b.m.rotation.set(b.t*9,b.t*7,0);if(f>=1){W.g.remove(b.m);W.bits.splice(i,1);W.dye=min(1,(W.dye||0)+1/W.list.length);W.splash=1;SFX.play("bubble",{vol:.9,rate:.8+random()*.3});const c="#"+W.c1.getHexString();for(let j=0;j<8;j++){const e=random()*6.28;bit(+("0x"+c.slice(1)),0,W.y+.05,W.d,.045+random()*.04,sin(e)*.8,1.5+random()*1.3,cos(e)*.8,.5,8)}}}
  if(m>.5&&(W.glug=(W.glug||0)-dt)<0){W.glug=.45+random()*.4;SFX.play("bubble",{vol:.55,rate:.7+random()*.5})}
  W.splash=max(0,(W.splash||0)-dt*3);W.brew.material.color.copy(W.c0).lerp(W.c1,max(W.dye||0,m)).lerp(C.setHex(0xffffff),W.splash*.25+.35*sm((W.u-.86)/.14));W.swirl.forEach((q,i)=>{q.rotation.z=-a*(1-i*.16)+i*2;q.material.opacity=.45*m});if(random()<dt*(5+16*m)){const e=random()*6.28,l=random()*W.r*.8;bit(random()<.4?0xffffff:W.c1.getHex(),sin(e)*l,W.y+.04,W.d+cos(e)*l,.04+random()*.05,0,.7+random()*.8,0,.5+random()*.3,-.4)}},
 cook(u,t,k,dt){DO.brew(u,t,k,dt)},
 smelt(u,t,k,dt){const D=W.secs,a=.36*D,f=.88*D,s=t<a,p=s?0:sm((t-a)/.22)*(1-sm((t-f)/.16));W.spade.visible=t<a+.08;W.pump.scale.setScalar(max(.001,s||t>f+.16?0:out((t-a)/.2)*(1-sm((t-f)/.16))));
  if(s){// scoop low, then a long throw into the fire
   const c=t/a,b=c<.45?sm(c/.45):c<.66?1-((c-.45)/.21)**2:0,g=c>.66?sin((c-.66)/.34*PI)*.18:0;arm(u.arms[1],mx(-1.5,-.38,b)+g,0,mx(-.1,-.3,b),k);arm(u.arms[0],mx(-1.55,-.75,b)+g,0,mx(.34,.62,b),k);lean(u,mx(.24,.3,b)-g*.8,mx(-.1,.5,b),k);u.head.rotation.x=mx(u.head.rotation.x,.12,k);u.head.rotation.y=mx(u.head.rotation.y,-.3*b,k);
   if(!W.hits){W.hits=1;SFX.play("dirt",{vol:.5});}
   const e=(c-.6)/.34;W.lump.forEach((m,i)=>{const q=k01(e-i*.07);if(e<0){W.spade.updateWorldMatrix(true,false);q0.set((i-1)*.07,.07,.72+(i%2)*.06);W.spade.localToWorld(q0);W.g.worldToLocal(q0);m.position.copy(q0);m.visible=true;m.from=q0.clone()}else{m.visible=q<1;const o=m.from||q0;m.position.set(mx(o.x,(i-1)*.1,q),mx(o.y,W.mouth.y,q)+sin(q*PI)*.24,mx(o.z,W.mouth.z+.1,q));m.rotation.set(q*6+i,q*4,i)}});
   if(e>.9&&W.hits<2){W.hits=2;SFX.play("fire",{vol:.7});fan(.85);for(let i=0;i<14;i++)bit(i%3?0xffb347:0xfff0b0,(random()-.5)*.3,W.mouth.y,W.mouth.z-.12,.03+random()*.03,(random()-.5)*1.6,1+random()*2,-1-random()*1.4,.4+random()*.3,7)}}
  else{W.lump.forEach(m=>m.visible=false);const B=.58,q=t-a,n=floor(q/B),c=q%B/B,d=c<.4?sm(c/.4):1-sm((c-.4)/.6);// down on the bar and up again
   if(p>0){arm(u.arms[1],mx(-1.62,-1.02,d),0,-.02,k*p);arm(u.arms[0],mx(-1.62,-1.02,d),0,.02,k*p);lean(u,mx(-.02,.26,d),0,k*p);u.rig.position.y=mx(u.rig.position.y,-.05*d,k*p);u.head.rotation.x=mx(u.head.rotation.x,.05-.1*d,k*p)}
   W.bar.position.y=mx(.7,.5,d);W.lid.position.y=mx(.4,.25,d);W.bag.scale.y=mx(1.1,.45,d);W.bag.position.y=mx(.23,.15,d);
   if(c>.2&&W.hits<n+3&&p>.5){W.hits=n+3;SFX.play("fire",{vol:.5,rate:.75});fan(1);for(let i=0;i<9;i++)bit(i%3?0xff9a3c:0xffe08a,(random()-.5)*.34,W.mouth.y+.05,W.mouth.z-.12,.028+random()*.026,(random()-.5)*.9,1.4+random()*1.8,-.4-random()*.9,.4+random()*.3,3)}
   // the bar slides out glowing and goes dull
   const e=(t-f+.1)/(D-f+.1);W.blank.visible=e>0;if(e>0){const o=out(e*1.4);W.blank.position.set(0,W.mouth.y-.12+.06*o,mx(W.mouth.z+.1,W.pop.z,o));heatTo(W.blank.material.color,1-e*.55)}}}};
function fan(h){W.fan=h;if(W.kiln)W.kiln.at=h}
// at the bench: a blank that is beaten, cut or folded until the real thing shows
function shape(dt){W.hop=max(0,(W.hop||0)-dt*7);const e=k01((W.u-.42)/.12),b=W.blank,h=W.thing;b.visible=e<1;b.scale.set(1+.25*W.u-e*.6,max(.05,1-.3*W.u-e*.8)*(1-W.hop*.25),1+.35*W.u-e*.6);h.visible=e>0;if(e>0){const g=.62+.38*sm((W.u-.42)/.5);h.scale.set(W.k*g*(1+W.hop*.06)*e,W.k*g*(1-W.hop*.12)*e,W.k*g*(1+W.hop*.06)*e);h.rotation.y=W.a?-.0:0}
 if(W.kind==="hit")heatTo(b.material.color,W.heat);if(e>0&&!W.shown){W.shown=true;SFX.play("ready",{vol:.4,rate:1.2})}if(!e)W.shown=false}
// ---------- every frame ----------
function tick(dt){fires(dt);for(let i=fly.length;i--;){const f=fly[i];f.t+=dt;const t=f.t,u=t<.34?out(t/.34):1,v=sm((t-.42)/.34);f.h.position.set(f.from.x*(1-v),mx(f.from.y+.5*u,(W&&W.lift||0)+.62,v),mx(f.from.z,.12,v));f.h.scale.setScalar(max(.001,f.k*mx(.3+.7*u,.12,v)));f.h.rotation.y=t*5;if(t>.78){f.g.remove(f.h);fly.splice(i,1);SFX.play("loot",{vol:.35})}}
 if(!W){if(blend>0){blend=max(0,blend-dt*2.8);if(!blend)shot=null}return}
 if(lobby!==W.place||playing||titled||queue||trip||!P||!P.m||!P.m.userData.arms){end(true);blend=0;shot=null;return}
 blend=min(1,blend+dt*2.4);W.all+=dt;const p=P.m.position,go=sm(W.all/.32);p.x=mx(W.from[0],W.h[0],go);p.z=mx(W.from[1],W.h[1],go);P.m.rotation.y=W.from[2]+turnBy(W.a-W.from[2])*go;P.face=[sin(W.a),cos(W.a)];
 // the pet waits where it does not stand in the picture
 if(pet&&pet.m.parent){const q=pet.m.position,[x,,z]=world_(-W.side*.95,0,-.35);const k=1-Math.exp(-dt*5);if(!blocked(x,z,.15)){q.x+=(x-q.x)*k;q.z+=(z-q.z)*k}}
 if(W.left){W.left+=dt;if(W.left>.8)end();return}
 if(W.all>.32){W.t+=dt;W.u=k01(W.t/W.secs);if(W.t>=W.secs)one()}
 if(W&&ov){const v=W.left?1:W.u;ov.querySelector("i").style.transform="scaleX("+v.toFixed(3)+")"}}
// the crate you stand on, for whoever works out where your feet are
const standOn=()=>{if(!W||!W.lift)return;const j=k01(W.all/.32);return W.lift*sm(j)+sin(j*PI)*.16};
let lt=0;function pose(){const now=performance.now(),dt=min(.1,(now-lt)/1000);lt=now;if(!W||!P||!P.m)return;const u=P.m.userData;if(!u.arms||u.critter)return;
 if(W.halo){W.fan=max(.35,(W.fan||.5)-dt*.8);W.halo.visible=!calm||W.kind==="smelt";if(W.glow){const f=W.fan;heatTo(W.glow.material.color,.36+f*.36);W.fl.forEach((m,i)=>{const s=.5+f*.8+.2*sin(W.all*11+i*2);m.scale.set(1,s,1);m.position.y=.24+.13*s;m.rotation.y=W.all*2+i})}}
 const k=W.left?1-sm(W.left/.3):sm((W.all-.18)/.25);if(k>0&&!W.left)DO[W.kind](u,W.t,k,dt);else if(W.left){if(W.ladle)W.ladle.visible=false;if(W.thing)W.thing.visible=false;if(W.blank)W.blank.visible=false;if(W.pump)W.pump.scale.setScalar(.001);const e=sin(k01(W.left/.6)*PI);arm(u.arms[0],-2.7,0,-.4,e);arm(u.arms[1],-2.7,0,.4,e);for(const t of W.tools)t.visible=false;if(W.thread)W.thread.visible=false}}
// ---------- the camera: over one shoulder, close enough to see the hands ----------
// look from the side that has room: walls, trees and tall things may stand in the way
function view(){const big=W.big=W.kind==="smelt"||W.kind==="brew"&&!W.it,R=big?3.5:2.75,m=W.m=big?W.d*.5:W.d*.42,A=big?1.05:1.32;let best=-9;for(const[a,s]of[[A,1],[A,-1],[A*.7,1],[A*.7,-1],[A*.4,1],[A*.4,-1],[A*1.3,1],[A*1.3,-1],[.1,1]]){let r=.5;for(;r<R+.3;r+=.15){const[x,,z]=world_(s*sin(a)*r,0,m-cos(a)*r);if(blocked(x,z,.14,1.05,.1))break}
  // a lamp or post right beside the lens would fill the picture
  for(let i=0;i<5&&r>1.9;i++){const[x,,z]=world_(s*sin(a)*(r-.3),0,m-cos(a)*(r-.3));if(!blocked(x,z,.75,1.05,.1))break;r-=.25}
  // from the side is best, even a little closer; from behind the hero hides the work
  const v=r-max(0,A-a)*1.6;
  if(v>best+.2){best=v;W.side=s;W.ang=a;W.far=min(R,max(1.5,r-.3))}if(best>=R+.2)break}ov.classList.toggle("flip",W.side<0)}
function cam_(c,lamp){if(W){const s=W.side,w=W.all*.22,big=W.big,r=W.far,a=W.ang+sin(w)*(r<2.3?.04:.1),y=(big?1.95:1.5)+(big?3.5:2.75)*.22-r*.22,m=W.m,ly=big?.82:.72+(W.lift||0)*.3;
  const[x,Y,z]=world_(s*sin(a)*r,y,m-cos(a)*r),[X,Q,Z]=world_(0,ly,m);shot={p:V(x,Y,z),l:V(X,Q,Z),f:big?40:37,wide:W.kind==="smelt"};if(lamp&&W.lit!==0){const[lx,,lz]=world_(s*1.15,0,W.d*.62),e=sm(blend);lamp.position.x=mx(lamp.position.x,lx,e);lamp.position.z=mx(lamp.position.z,lz,e);lamp.position.y=mx(lamp.position.y,1.9+(W.lift||0),e)}}if(!shot||!(blend>0))return;const w=sm(blend),tall=c.aspect,f=tall<1.1?atan(tan(shot.f/2*PI/180)*min(W&&W.kind==="smelt"||shot.wide?1.9:1.5,1.1/tall))*360/PI:shot.f;
 const e=c.quaternion.clone(),p=c.position.clone(),f0=c.fov,sx=(random()-.5)*shake*.4,sy=(random()-.5)*shake*.4;c.position.copy(shot.p);c.position.x+=sx;c.position.y+=sy;c.lookAt(shot.l.x+sx,shot.l.y+sy,shot.l.z);c.position.lerpVectors(p,c.position.clone(),w);c.quaternion.copy(e.slerp(c.quaternion.clone(),w));c.fov=mx(f0,f,w);c.updateProjectionMatrix()}
// ---------- at the furnace ----------
const again=()=>{$("vault").hidden=false;showVault()};
function work(o){if(!start({done:said=>{if(o.note)o.note(said);if(o.after)o.after();else again()},...o})){SFX.play("no")}}
let hush=0;const secsAt=(s,it)=>it&&it.k==="blast"?s*.62:s;
function furnace(el){if(craftNote)hush=performance.now()+4000;const it=stationAt&&stationAt.it,lvl=cLvl(),A=AUTO.at("smelt"),items=SMELTS.map(([id,lv,gain,cost,secs])=>{const ore=Object.keys(cost)[0],s=secsAt(secs,it),mine=it&&oreIn(it)===ore&&it.n>0,done=mine?smelted(it):0,[slow,most]=it&&!A?SMELT[it.k]:[],acts=A?AUTO.acts(A,{id,cost,e:[gain,0]}):[];
   if(done)acts.push({t:"Collect "+done,sub:"+"+done*gain+" XP",go:()=>{it.n-=done;it.t+=done*slow*1000;if(!it.n){delete it.n;delete it.t;delete it.o}gather_(id,done);saveHome();saveVault();drawHome();crafted(low(nameOf(id))+(done>1?" x"+done:""),done*gain);showVault()}});
   if(!A)for(const m of[1,5,10])acts.push({t:"Smelt "+m,sub:Math.round(s*m)+" seconds",off:!can({[ore]:m,wood:m}),go:()=>work({kind:"smelt",id,name:nameOf(id),n:m,secs:s,cost,xp:gain,said:"Smelted",make:()=>gather_(id,1),note:t=>craftNote=t})});
   if(it&&!A){const other=it.n>0&&!mine,space=most-(other?most:it.n||0);acts.push({t:"Leave 5",sub:other?"Other ore is in the fire":space<5?"The fire is full":slow+"s each, while you are away",off:other||space<5||!can({[ore]:5,wood:5}),go:()=>{const l=(it.n||0)-smelted(it);pay({[ore]:5,wood:5});if(!l)it.t=Date.now()-(it.n||0)*slow*1000;it.n=(it.n||0)+5;it.o=ore;SFX.play("fire_up");saveVault();saveHome();drawHome();showVault()}})}
   return{id,name:nameOf(id),n:done||"",tag:gain+" XP",low:lvl<lv?lv:0,desc:(id==="bar"?"Iron ore and wood. For iron and crystal armor, and better weapons.":"Copper ore and wood. For bronze armor.")+(mine&&!done?" The first bar is still in the fire.":"")+" You have "+stock(id)+".",cost,acts}});
 store(el,"smelt",{top:A?AUTO.top(A,levelBar):(e,mk)=>{levelBar(e,mk);const p=e.querySelector("p");if(it&&!p.classList.contains("made")){const d=it.n?smelted(it):0,l=(it.n||0)-d;p.textContent=l?l+" ore in the fire. Next bar in "+Math.ceil(SMELT[it.k][0]-((Date.now()-it.t)/1000-d*SMELT[it.k][0]))+"s.":d?"All done. Collect your bars.":"Smelt it yourself, or leave ore in the fire while you are away."}else if(!it&&!p.classList.contains("made"))p.textContent="Bring ore and wood. Rocks in the wilds hold both copper and iron."},items})}
return{SMELTS,hush:()=>performance.now()<hush,barOf,oreIn,kindOf,secsOf,build,at:spot,open:()=>openStation(null,"smelt",TOWNS[lobby.place].forge),furnace,start,work,stop,tick,pose,floor:standOn,cam:cam_,on:()=>!!W,near:()=>blend>.35,_:{get:()=>W,set:t=>{if(W){W.t=t;blend=1}}}}})();
