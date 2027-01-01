// The big drop moment. Something rare lands: a tall beam in the colour of how rare it is, and a sound you learn to listen for.
// On the ground it stands there for everyone in the run. What a boss gives you floats in its own beam, and friends see and hear about yours
"use strict";
window.SHINE=(()=>{const{min,max,sin,cos,PI,abs}=Math,TIER=SOUL.TIER,HUE=SOUL.HUE,num=h=>parseInt(h.slice(1),16);
// how rare a thing is, on the same ladder as the infusion stones. 0 and 1 are not worth a beam
function rank(k){if(typeof k!=="string")return 0;if(INFUSE.isGem(k)){const S=SOUL.STONES[k.slice(4)];return S?S.tier:0}
 if(k.startsWith("pet:"))return 4;if(k.startsWith("tr_"))return 3;
 if(k.startsWith("weapon:"))return["bow3","sword3","sword4","sword5","staff3","crossbow3","claw3"].includes(valOf(k))?4:valOf(k)==="fella2"||valOf(k)==="bow4"?3:ARMS2.includes(valOf(k))?2:0;
 if(k.startsWith("gear:")){if(slotOf(k)==="cape")return 3;if(slotOf(k)==="amulet")return SOUL.STONES[valOf(k)].tier;const S=SETS[valOf(k)];return S&&S.from?3:0}return 0}
const known=k=>typeof k==="string"&&k.length<30&&(k.startsWith("pet:")?Object.hasOwn(PETS,k.slice(4)):k.startsWith("tr_")?TROPHY.LIST.includes(k.slice(3)):k.startsWith("gem_")?Object.hasOwn(SOUL.STONES,k.slice(4)):LOOT.good(k));
const called=k=>k.startsWith("pet:")?PETS[k.slice(4)].name:nameOf(k),color=k=>HUE[rank(k)];
// ---------- the beam ----------
let kit=null;
function parts_(){if(kit)return kit;const shaft=(a,b,p)=>{const q=new THREE.CylinderGeometry(a,b,1,18,10,true),n=q.attributes.position,c=new Float32Array(n.count*3);q.translate(0,.5,0);for(let i=0;i<n.count;i++)c.fill(Math.pow(1-n.getY(i),p),i*3,i*3+3);q.setAttribute("color",new THREE.BufferAttribute(c,3));return q};
 return kit={wide:shaft(.34,.42,1.5),core:shaft(.05,.09,.8),ring:new THREE.RingGeometry(.86,1,32),pool:new THREE.CircleGeometry(1,28),bit:new THREE.BoxGeometry(.055,.055,.055)}}
const hypot_=(p,x,z)=>Math.hypot(p.x-x,p.z-z);
function beam(lv){const K=parts_(),c=num(HUE[lv]),g=new THREE.Group(),lit=(q,o,side=THREE.DoubleSide)=>{const m=new THREE.Mesh(q,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side,vertexColors:!!q.attributes.color}));m.full=o;g.add(m);return m};
 const flat=(q,o)=>{const m=lit(q,o);m.rotation.x=-PI/2;m.position.y=.03;return m};
 const wide=lit(K.wide,.3),core=lit(K.core,.42),pool=flat(K.pool,.2),rings=[flat(K.ring,.7),flat(K.ring,.7)],bits=[];const M=new THREE.MeshBasicMaterial({color:new THREE.Color(c).lerp(new THREE.Color(0xffffff),.45)});for(let i=0;i<5+lv*2;i++){const b=new THREE.Mesh(K.bit,M);bits.push(b);g.add(b)}
 core.material.color.lerp(new THREE.Color(0xffffff),.3);return{g,wide,core,pool,rings,bits,lv,t:0,tall:7+lv*2.2,big:.8+lv*.1}}
// it shoots up out of the ground, flares, and settles into a steady glow. calm: people who asked for less motion get the glow only
function grow(b,dt,calmly){b.t+=dt;const t=b.t,up=calmly?1:min(1,t/.28),e=1-(1-up)**3,flare=calmly?0:max(0,1-abs(t-.3)/.45),on=(.62+flare*.6)*min(1,t*8)*(b.fade===undefined?1:b.fade),w=b.big*(1+flare*.7);
 b.wide.scale.set(w,b.tall*e,w);b.core.scale.set(w,b.tall*1.1*e,w);const hum=.93+sin(t*4.2)*.07;b.wide.material.opacity=min(1,b.wide.full*on*hum);b.core.material.opacity=min(1,b.core.full*on*hum);b.pool.scale.setScalar(.62*w);b.pool.material.opacity=b.pool.full*on;
 b.rings.forEach((r,i)=>{const k=(t*(i?.42:.6)+i*.5)%1;r.scale.setScalar(.3+k*(t<1?1.9:.75)*b.big);r.material.opacity=r.full*on*(1-k)*(calmly?.4:1)});
 b.bits.forEach((m,i)=>{const k=(t*(.22+i*.011)+i*.618)%1,a=i*2.4+t*1.1,r=(.42-k*.24)*b.big;m.position.set(sin(a)*r,.1+k*(2.4+b.lv*.35),cos(a)*r);m.rotation.set(t+i,t*1.3,0);m.scale.setScalar(max(.01,on*(1-k)))})}
const drop=g=>{if(g.parent)g.parent.remove(g);g.traverse(o=>{if(o.material&&o.full)o.material.dispose()})};
// ---------- on the ground ----------
// called for every single thing that lies on the ground, so it must be quick to say no
function dress(d){const lv=rank(d.kind);if(lv<2)return;const b=beam(lv);b.g.position.y=-.35;b.t=9;d.m.add(b.g);d.shine=b}
// it has only just fallen: make something of it. Not for what was lying there when you walked in
function fresh(kind,x,z){const lv=rank(kind);if(lv<2)return;for(let i=drops.length-1;i>=0;i--){const d=drops[i];if(d.kind===kind&&d.shine&&abs(d.m.position.x-x)<2&&abs(d.m.position.z-z)<2){d.shine.t=0;break}}
 sound(lv,x,z);if(!ghost)J.punch=max(J.punch,.12+lv*.04);if(hypot_(P.m.position,x,z)<9)FACE.joy(P.m,1.8+lv*.3);if(lv>2)toast(called(kind),TIER[lv]+" drop",HUE[lv])}
function sound(lv,x,z){SFX.play(lv>3?"shine_big":lv>2?"shine":"shine_low",x===undefined?{}:{x,z,vol:1.1})}
// ---------- what a boss gave you ----------
let show=[];
function float(kind,who,x,z,wait){let m;if(kind.startsWith("pet:")){m=PETS[kind.slice(4)].make();m.scale.multiplyScalar(.8)}else{m=itemModel(kind);m.scale.setScalar(kind.startsWith("tr_")?1.45:2.1)}
 const b=beam(rank(kind));b.big*=.62;b.core.full*=.7;const g=new THREE.Group();g.position.set(x,0,z);m.position.y=.95;g.add(m,b.g);g.visible=false;show.push({g,m,b,x,z,wait,t:0,kind,who,in:world});world.add(g)}
// each gets a beam of its own, in an arc behind you, one after the other. Gives back how much longer you should stay for it
function boss(kinds){kinds=kinds.filter(k=>rank(k)>1).sort((a,b)=>rank(a)-rank(b)).slice(-4);if(!kinds.length)return 0;const p=P.m.position,n=kinds.length;
 kinds.forEach((k,i)=>{const[x,z]=[[1.15,-.35],[-1.15,-.35],[2.05,-1.1],[-2.05,-1.1]][n-1-i];float(k,null,p.x+x,p.z+z,.75+i*.55)});if(net&&net.id&&run)tell(net,JSON.stringify({t:"s",s:{big:kinds}}));return .7+n*.75}
function heard(q,list){const kinds=list.filter(known).filter(k=>rank(k)>1).slice(0,4);if(!kinds.length||!playing||!run||q.run!==run.id)return;const m=q.m&&q.m.visible&&q.space===run.id&&q.room===(cur&&cur.i)?q.m.position:null;
 kinds.forEach((k,i)=>{if(m)float(k,q,m.x+(i-(kinds.length-1)/2)*.8,m.z-.7,.3+i*.5)});(q.got=q.got||[]).push(...kinds.map(k=>[k,run.id]));const best=kinds[kinds.length-1];toast(q.name+" got "+called(best),TIER[rank(best)]+(kinds.length>1?", and "+(kinds.length-1)+" more":""),color(best))}
// for the end of the run: what your friends came away with
let last=null;const begin=()=>{last=run?run.id:null;show=[]},friends=()=>!net||!last?[]:[...net.peers.values()].flatMap(q=>(q.got||[]).filter(g=>g[1]===last).map(g=>[q.name,g[0]])).slice(0,4);
function tick(dt){for(const d of drops)if(d.shine)grow(d.shine,dt,calm);
 for(const s of show){if(s.g.parent!==world||(!playing&&!win)){drop(s.g);s.over=true;continue}if((s.wait-=dt)>0)continue;if(!s.g.visible){s.g.visible=true;const lv=rank(s.kind);sound(lv,s.who?s.x:undefined,s.z);burst_(s.x,s.z,num(HUE[lv]));FACE.joy(s.who?s.who.m:P.m,3);if(!s.who)shake=max(shake,calm?0:.1+lv*.03)}
  s.t+=dt;const up=min(1,s.t/.5),e=1+2.2*(up-1)**3+1.2*(up-1)**2;s.m.position.y=.2+.85*e+sin(s.t*2.4)*.05;s.m.rotation.y=s.kind.startsWith("tr_")?sin(s.t*1.1)*.45:s.t*1.6;if(s.kind.startsWith("pet:")){s.m.rotation.y=sin(s.t*1.2)*.5;animate(s.m,dt,false,false,"walk")}if(s.t>6)s.b.fade=max(0,1-(s.t-6)*2);grow(s.b,dt,calm);if(s.t>6.6){drop(s.g);s.over=true}}
 if(show.some(s=>s.over))show=show.filter(s=>!s.over)}
function burst_(x,z,c){if(calm)return;for(let i=0;i<14;i++){const a=i/14*PI*2,m=chip(.09,.09,.09,x,.4,z,i%3?c:0xffffff);fxs.push({m,vx:sin(a)*(2.4+i%3),vz:cos(a)*(2.4+i%3),life:.5})}}
return{begin,rank,known,called,color,dress,fresh,boss,heard,friends,tick,beam,grow,_:()=>show}})();
