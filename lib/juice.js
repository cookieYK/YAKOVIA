// Yakovia: how the big moments feel. Falling in a dungeon, gaining a level, nearly out of health, a buzz in the hand,
// the small bars over hurt enemies, and things lying on the ground. Shares its names with the script in index.html, which runs after it

// ---------- vibration: the controller if it can shake, otherwise the phone ----------
let buzzOn=true,buzzEnd=0,buzzK=0,shakeWas=0;try{buzzOn=localStorage.getItem("dgbuzz")!=="0"}catch(e){}
const motorOf=g=>g&&g.vibrationActuator&&g.vibrationActuator.playEffect?g.vibrationActuator:null;
const phoneBuzz=()=>"vibrate"in navigator&&matchMedia("(pointer: coarse)").matches;
const canBuzz=()=>phoneBuzz()||!!motorOf(pickPad());
// ms: how long. k: how hard, 0 to 1. A weaker buzz never cuts a stronger one short
function buzz(ms,k=.5,pattern){const now=performance.now();if(!buzzOn||ghost||now<buzzEnd&&k<=buzzK)return;buzzEnd=now+ms;buzzK=k;const pad=hasPad()&&motorOf(pickPad());
 try{if(pad){const p=pad.playEffect("dual-rumble",{duration:ms,strongMagnitude:Math.min(1,k),weakMagnitude:Math.min(1,k*1.3)});if(p&&p.catch)p.catch(()=>{})}else if(phoneBuzz())navigator.vibrate(pattern||Math.round(ms))}catch(e){}}
// whatever jolts the picture hard is also felt: boss slams, landings, being hit
function buzzTick(){if(shake>shakeWas+.1)buzz(24+shake*110,Math.min(1,.2+shake*1.4));shakeWas=shake}
function setBuzz(on){buzzOn=on;try{localStorage.setItem("dgbuzz",on?"1":"0")}catch(e){}if(on)buzz(70,.7)}

// ---------- gaining a level ----------
let bursts=[],burstKit=null;
function burst(m,color){if(!m||!m.parent)return;
 if(!burstKit){const tube=new THREE.CylinderGeometry(.5,.78,3.4,18,6,true),n=tube.attributes.position,k=new Float32Array(n.count*3);tube.translate(0,1.7,0);for(let i=0;i<n.count;i++)k.fill(Math.pow(1-n.getY(i)/3.4,1.4),i*3,i*3+3);tube.setAttribute("color",new THREE.BufferAttribute(k,3));
  burstKit={tube,ring:new THREE.RingGeometry(.8,1,40),bit:new THREE.BoxGeometry(.1,.1,.1)}}
 const g=new THREE.Group(),lit=(q,c,o,both)=>{const x=new THREE.Mesh(q,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:both?THREE.DoubleSide:THREE.FrontSide,vertexColors:!!q.attributes.color}));g.add(x);return x};
 const tube=lit(burstKit.tube,color,.75,true),rings=[0,1].map(()=>{const r=lit(burstKit.ring,color,.9,true);r.rotation.x=-Math.PI/2;r.position.y=.07;return r}),bits=Array.from({length:18},(_,i)=>{const b=lit(burstKit.bit,i%3?color:0xffffff,1);b.a=i/18*6.283;b.d=i%6*.05;b.h=1.5+i%4*.35;return b});
 g.position.copy(m.position);world.add(g);bursts.push({g,m,tube,rings,bits,t:0});m.userData.act=null}
function burstTick(dt){for(const b of bursts){b.t+=dt;const t=b.t,k=Math.min(1,t/1.35),u=b.m.userData;b.g.position.copy(b.m.position);
  const up=Math.min(1,t/.16),out=1-Math.max(0,(t-.45)/.9);b.tube.scale.set(up*(.7+out*.3),.35+up*.65,up*(.7+out*.3));b.tube.material.opacity=.75*Math.max(0,out)*up;
  b.rings.forEach((r,i)=>{const q=Math.max(0,Math.min(1,(t-i*.14)/.6)),e=1-(1-q)*(1-q);r.scale.setScalar(.25+e*(1.7-i*.5));r.material.opacity=.9*(1-q)});
  for(const c of b.bits){const q=Math.max(0,Math.min(1,(t-c.d)/1.1)),a=c.a+q*3.4,r=.34+q*.5;c.position.set(Math.cos(a)*r,.1+q*c.h*1.25,Math.sin(a)*r);c.rotation.set(q*5,q*7,0);c.scale.setScalar(q>0?1.15-q:0.001);c.material.opacity=1-q*q}
  // both arms up and a little hop, unless they are busy fighting
  const mine=b.m===P.m,free=u.arms&&!u.air&&(!mine||!(P.swing>0||P.roll>0||P.sit||firing||win||dying));if(t<.95&&free){const h=Math.min(1,t/.13)*Math.min(1,(.95-t)/.2),a=1-(1-h)*(1-h);u.arms.forEach((m,i)=>{m.rotation.z+=((i?1:-1)*2.55-m.rotation.z)*a;m.rotation.x+=(-.25-m.rotation.x)*a});if(u.rig)u.rig.position.y=Math.abs(Math.sin(Math.min(1,t/.7)*Math.PI))*.26}
  if(k>=1||!b.m.parent){if(b.g.parent)b.g.parent.remove(b.g);for(const o of b.g.children)o.material.dispose();b.over=true}}
 bursts=bursts.filter(b=>!b.over)}
function levelUp(title,sub,color){toast(title,sub||"Level up!","#"+color.toString(16).padStart(6,"0"));SFX.play("level");if(P&&P.m&&!win&&!dying){burst(P.m,color);J.punch=Math.max(J.punch,.35)}buzz(200,.6,[35,45,60,45,90])}

// ---------- the last blow: time nearly stops, you go down, then the results ----------
let dying=null;
function fallDown(){dying={t:0,down:false};closeBag();$("bag").hidden=$("queue").hidden=true;ground_();firing=padFire=false;for(const k in keys)keys[k]=false;P.swing=0;P.roll=0;P.spin=0;P.hit=null;P.m.visible=true;J.stop=J.slow=0;J.flash=.75;J.punch=1;shake=.6;
 const r=P.m.userData.rig;r.rotation.set(0,0,0);r.scale.set(1,1,1);$("combo").hidden=$("tracker").hidden=true;$("msg").textContent="";$("stage").classList.add("won","dying");SFX.play("fell");buzz(420,1,[90,60,240])}
// how someone goes down: rocked back, over onto their back, a small bounce. t: seconds since the blow
function downPose(m,t){const u=m.userData,r=u.rig;if(!r||!u.arms)return;const a=Math.min(1,t/.3),lean=a*(2-a),f=Math.max(0,Math.min(1,(t-.55)/.5)),k=f*f,b=t>1.05?Math.abs(Math.sin((t-1.05)*8.5))*.13*Math.exp(-(t-1.05)*5):0,x=-.3*lean*(1-k)-Math.PI/2*k;
 r.rotation.set(x,0,.12*lean*(1-k));r.position.set(0,.2*k+b,.12*lean+.42*k);r.scale.set(1,1,1);u.arms.forEach((o,i)=>o.rotation.set(-1.1*lean*(1-k),0,(i?1:-1)*(.7*lean+1.1*k)));u.legs.forEach((o,i)=>o.rotation.set(-.25*lean*(1-k)-(i?.22:.02)*k,0,(i?1:-1)*.2*k));u.head.rotation.set(.35*lean*(1-k)-.1*k,0,.25*k);u.eyes.forEach(e=>e.scale.y=t>.6?.12:1);if(u.wisp)u.wisp.scale.setScalar(Math.max(.01,1-t))}
function dyingTick(dt){const D=dying;D.t+=dt;if(D.left!==undefined){lairTick(dt);if(playing&&dying&&!TEAM.hold(dt))finish(false);return}const t=D.t,slow=dt*(t<.5?.07:t<1.1?.3:.5);lairTick(slow);if(!playing||!dying)return;
 for(const s of shots){s.m.position.x+=s.dx*slow;s.m.position.z+=s.dz*slow}fxTick(slow);for(const f of foes)if(f.human)animate(f.m,slow,false,false,"walk");for(const a of allies)animate(a.m,slow,false,false,"walk");
 // everyone gives you room, so nothing stands on you
 for(const f of foes)if(f.type!=="boss"){const q=f.m.position,p=P.m.position,dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||.01;if(d<1.7){const v=Math.min(1.7-d,dt*2.6);move(f.m,(d>.05?dx/d:1)*v,(d>.05?dz/d:0)*v,f.r)}}
 if(P.m.position.y>0)P.m.position.y=Math.max(0,P.m.position.y-dt*2);downPose(P.m,t);if(pet)animate(pet.m,slow,false,false,"walk");
 if(!D.down&&t>1.03){D.down=true;SFX.play("land",{vol:1.4});SFX.play("die_body",{vol:.5});shake=Math.max(shake,.16);const p=P.m.position;for(let i=0;i<14;i++){const a=i/14*6.283,v=1.2+Math.random()*1.4,m=cube(.11,.09,.11,p.x+Math.cos(a)*.5,.1,p.z+Math.sin(a)*.5,[0xb7a3ec,0x8a7a9c,0x6a5a7a][i%3],1);world.add(m);fxs.push({m,vx:Math.cos(a)*v,vz:Math.sin(a)*v,life:.4})}}
 if(t>2.35&&!TEAM.hold(dt))finish(false)}
const upAgain=()=>{dying=null;$("stage").classList.remove("dying");if(P&&P.m.userData.wisp)P.m.userData.wisp.scale.setScalar(1)};

// ---------- nearly out of health ----------
let beatT=0,dangerK=0;
function dangerTick(dt){const el=$("danger"),on=playing&&!win&&!dying&&P&&P.hp>0&&P.hp/P.max<=.35&&!menu();dangerK+=((on?1:0)-dangerK)*(1-Math.exp(-dt*(on?5:3)));
 if(on){beatT+=dt;if(beatT>=1.05){beatT=0;SFX.play("beat",{vol:.8})}}else beatT=.8;
 const p=beatT<.42?Math.max(Math.exp(-beatT*9),beatT>.18?Math.exp(-(beatT-.18)*8)*.8:0):.03,v=dying?1:dangerK*(calm?.6:.42+.58*p);if(v<.01){if(!el.hidden)el.hidden=true}else{el.hidden=false;el.style.opacity=v.toFixed(3)}}

// ---------- a small bar over an enemy once it has been hurt ----------
let foeBars=[],barKit=null;
function foeBarTick(dt){if(!barKit){const fill=new THREE.PlaneGeometry(1,.085);fill.translate(.5,0,0);barKit={back:new THREE.PlaneGeometry(.72,.155),fill,ink:new THREE.MeshBasicMaterial({color:0x0b0a18,depthTest:false,fog:false,transparent:true}),red:new THREE.MeshBasicMaterial({color:0xff5d7a,depthTest:false,fog:false,transparent:true}),pale:new THREE.MeshBasicMaterial({color:0xfff0d0,depthTest:false,fog:false,transparent:true})}}
 if(playing)for(const f of foes)if(f.type!=="boss"&&!f.staged&&!f.champ&&!f.bar&&f.hp>0&&f.hp<f.max&&f.m.parent){const g=f.bar=new THREE.Group();[["back","ink"],["fill","pale"],["fill","red"]].forEach(([q,c],i)=>{const m=new THREE.Mesh(barKit[q],barKit[c]);m.renderOrder=20+i;if(i)m.position.set(-.32,0,i*.001);g.add(m)});g.was=g.now=1;f.m.parent.add(g);foeBars.push(f)}
 if(!foeBars.length)return;const cam_=activeCam();for(const f of foeBars)if(f.bar)f.bar.visible=!dying&&!win;foeBars=foeBars.filter(f=>{const g=f.bar;if(f.hp<=0||!f.m.parent||!g.parent){if(g.parent)g.parent.remove(g);f.bar=null;return false}
  const k=Math.max(.02,f.hp/f.max);g.now+=(k-g.now)*(1-Math.exp(-dt*22));g.was+=(k-g.was)*(1-Math.exp(-dt*4));g.children[2].scale.x=.64*g.now;g.children[1].scale.x=.64*Math.max(g.was,g.now);const q=f.m.position;g.position.set(q.x,q.y+(f.spec?f.spec.top*(f.champ?1.3:1):1.5)+.27,q.z);g.quaternion.copy(cam_.quaternion);return true})}

// ---------- things on the ground ----------
// What you drop outside a dungeon stays where you put it, also after you close the game. floor_: a list for each place; outdoors is one place, in wilds coordinates
let floor_={};try{floor_=JSON.parse(localStorage.getItem("dgfloor"))||{}}catch(e){}
const floorKey=()=>VISIT.on?"":lobby?OFF[lobby.place]?"land":lobby.place:"",MOST_LAID=40;
function saveFloor(){try{localStorage.setItem("dgfloor",JSON.stringify(floor_))}catch(e){}}
function showFloor(){const k=floorKey(),[ox,oz]=OFF[lobby.place]||[0,0];for(const it of floor_[k]||[]){if(!isGear(it.k)&&!ITEMS.some(i=>i[0]===it.k))continue;let X=it.x-ox,Z=it.z-oz;
  // a building may stand there by now
  if(TOWNS[lobby.place])for(let i=0,x=X,z=Z;i<400&&blocked(X,Z,.25);i++){const a=i*2.4,r=.3+i*.025;X=x+Math.cos(a)*r;Z=z+Math.sin(a)*r}
  drop(it.k,X,Z);Object.assign(drops[drops.length-1],{n:it.n,own:true,ref:it,id:it.id,got:!!it.g})}LOOT.arrive()}
const fitsBag=k=>isGear(k)&&!inSlot(slotOf(k))&&canWear(k)||room(k);
function bagFull(sub){toast("Your bag is full",sub,"#ff8d6a");SFX.play("no")}
// put it down a step in front of you, or as near as the walls allow
function layDown(id,n){const q={position:new THREE.Vector3(P.m.position.x,0,P.m.position.z)},a=P.m.rotation.y;for(let i=0;i<5;i++)move(q,Math.sin(a)*.2,Math.cos(a)*.2,.2);const{x,z}=q.position;drop(id,x,z);const d=drops[drops.length-1];Object.assign(d,{n,own:true,hold:true});
 if(lobby){const k=floorKey(),[ox,oz]=OFF[lobby.place]||[0,0],l=floor_[k]=floor_[k]||[];d.ref={k:id,n,x:Math.round((d.m.position.x+ox)*100)/100,z:Math.round((d.m.position.z+oz)*100)/100};l.push(d.ref);
  while(l.length>MOST_LAID){const old=l.shift(),i=drops.findIndex(o=>o.ref===old);if(i>=0){drops[i].m.parent.remove(drops[i].m);drops.splice(i,1)}}saveFloor()}
 LOOT.laid(d,n);MOVE.soon()}
// what a tree, a rock or a bush gives: it jumps out, lands beside you and is yours when you are near. Nobody else sees it
function yields(k,n,x,z,h=.5){const p=P.m.position,[ox,oz]=OFF[lobby.place]||[0,0],l=floor_[floorKey()]=floor_[floorKey()]||[],full=!room(k);
 if(full){const e=performance.now();if(e-(yields.t||-1e9)>6e3){yields.t=e;bagFull(nameOf(k)+" is on the ground")}const o=drops.find(d=>d.got&&d.kind===k&&hypot_(d.m.position.x-x,d.m.position.z-z)<4);if(o){o.n+=n;if(o.ref)o.ref.n=o.n;saveFloor();return}}
 const parts=Math.min(n,3),to=Math.atan2(p.x-x,p.z-z),far=hypot_(p.x-x,p.z-z);for(let i=0;i<parts;i++){const m=Math.floor(n/parts)+(i<n%parts?1:0),a=to+(Math.random()<.5?-1:1)*(.35+Math.random()*.55),r=Math.max(.75,far*.8)+Math.random()*.5,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;
  drop(k,X,Z);const d=drops[drops.length-1];Object.assign(d,{n:m,own:true,got:true,t:0,pop:{t:-i*.07,x,z,h,X,Z}});d.m.position.set(x,h,z);d.m.children[1].visible=false;if(d.pop.t<0)d.m.visible=false;
  d.ref={k,n:m,g:1,x:Math.round((X+ox)*100)/100,z:Math.round((Z+oz)*100)/100};l.push(d.ref)}
 // too much lying about: the oldest of it goes to your bank
 while(l.length>MOST_LAID){const j=l.findIndex(r=>r.g);if(j<0)break;const old=l.splice(j,1)[0],i=drops.findIndex(o=>o.ref===old);bank[old.k]=(bank[old.k]||0)+old.n;if(i>=0){drops[i].m.parent.remove(drops[i].m);drops.splice(i,1)}}saveFloor()}
const hypot_=(a,b)=>Math.sqrt(a*a+b*b),POP=.46;
// up in an arc, down, and one small bounce
function popTick(d,dt){const o=d.pop,m=d.m;o.t+=dt;if(o.t<0)return;m.visible=true;const k=Math.min(1,o.t/POP),b=Math.max(0,Math.min(1,(o.t-POP)/.24));m.position.x=o.x+(o.X-o.x)*k;m.position.z=o.z+(o.Z-o.z)*k;m.position.y=.35+(o.h-.35)*(1-k)+Math.sin(k*Math.PI)*.75+Math.sin(b*Math.PI)*.16;m.children[0].rotation.x=(1-k)*7;const s=.6+.45*Math.min(1,k*2.5);m.scale.setScalar(s);
 if(k===1&&!o.hit){o.hit=1;SFX.play("land",{vol:.3,rate:1.2+Math.random()*.3,gap:.03})}if(b===1){m.position.y=.35;m.children[0].rotation.x=0;m.children[1].visible=true;d.pop=null;d.t=-2}}
function dropFrom(id,n){if(titled||win||dying||queue||fallen||!pack[id])return;if(VISIT.on){say("You can't leave things at someone else's home");SFX.play("no");return}if(isGear(id)){if(!loose(id))return;if(INFUSE.inside(id)&&ownN(id)<2){say("It has a stone in it, so it stays with you");SFX.play("no");return}packOut(id);loseGear(id);n=1}else{n=Math.min(n,pack[id]);if(!(pack[id]-=n))delete pack[id]}
 layDown(id,n);SFX.play("cloth",{rate:.8});saveVault();if(playing)hud()}
function takeBack(d){const g=isGear(d.kind),all=d.n||1,n=g?1:Math.min(all,spare(d.kind));if(g){addGear(d.kind);packIn(d.kind)}else if(n)pack[d.kind]=(pack[d.kind]||0)+n;
 if(d.ref){const l=floor_[floorKey()]||[],i=l.indexOf(d.ref);if(i>=0)l.splice(i,1);saveFloor()}if(isGear(d.kind)||DRINKS[d.kind])autobind(d.kind);if(d.got){if(DRINKS[d.kind])drawBar();say("+"+n+" "+nameOf(d.kind)+", "+pack[d.kind]+" in your bag")}else say((n>1?n+" ":"")+nameOf(d.kind)+" back in your bag");
 // no room for all of it: the rest stays here
 if(!g&&n<all){layDown(d.kind,all-n);bagFull((all-n)+" "+nameOf(d.kind).toLowerCase()+" on the ground")}saveVault();return true}
// everything lying about turns and bobs, and is yours when you walk onto it
function pickTick(dt){const p=P.m.position,busy=!!(fallen||queue||dying);for(let i=drops.length-1;i>=0;i--){const d=drops[i];if(d.fly){HOARD.fly(d,dt);continue}if(d.pop){popTick(d,dt);continue}d.t+=dt*4;d.m.rotation.y+=dt*2.2;d.m.children[0].position.y=Math.sin(d.t)*.06;let far=Math.hypot(d.m.position.x-p.x,d.m.position.z-p.z,p.y);if(!busy&&!(d.kind==="heart"&&!d.own&&P.hp>=P.max)&&!((isGear(d.kind)||DRINKS[d.kind]||d.got)&&!fitsBag(d.kind)))far=COMFY.pull(d,far,dt);
  if(far>1.15)d.hold=d.told=false;if(busy||d.hold||far>=.65)continue;
  if((isGear(d.kind)||DRINKS[d.kind]||d.own)&&!(d.own?room(d.kind):fitsBag(d.kind))){if(!d.told){d.told=true;bagFull(nameOf(d.kind)+" stays on the ground")}continue}
  if(d.id&&d.own&&!LOOT.claim(d))continue;
  if(d.own?takeBack(d):take(d.kind,d.n)){LOOT.took(d);pickSound(d.kind);d.m.parent.remove(d.m);drops.splice(i,1)}}}
