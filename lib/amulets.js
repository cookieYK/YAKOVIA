// Amulets: an infusion stone on a string, worn round the neck. Made at any workbench by someone who knows both Crafting and Alchemy.
// Every fighting style has a simple one and a strong one that are worth the same, two are for staying alive, and the rarest does a little of everything
"use strict";
window.AMULET=(()=>{const{PI,round,min}=Math,T=THREE;
// for: what it helps. dmg: share of damage. hp: 1 is 20 health. guard: how much less a hit hurts. fast: walking speed.
// craft and alch: the levels it takes to make one. xp: for each of the two skills
const LIST={
 dust:{for:"guard",hp:1,guard:.05,craft:10,alch:5,xp:[260,80]},
 frost:{for:"magic",dmg:.06,craft:14,alch:9,xp:[420,120]},
 cinder:{for:"melee",dmg:.06,craft:14,alch:9,xp:[420,120]},
 obsid:{for:"range",dmg:.06,guard:.02,craft:18,alch:13,xp:[600,170]},
 drake:{for:"melee",dmg:.12,craft:20,alch:15,xp:[680,200]},
 nether:{for:"magic",dmg:.12,hp:1,craft:24,alch:19,xp:[950,300]},
 celest:{for:"guard",hp:3,guard:.12,craft:28,alch:23,xp:[1300,420]},
 chrono:{for:"range",dmg:.12,fast:.04,craft:32,alch:27,xp:[1900,650]},
 infin:{for:"all",dmg:.1,hp:2,guard:.05,craft:36,alch:31,xp:[3200,1100]}};
const has=k=>typeof k==="string"&&Object.hasOwn(LIST,k),of=w=>w&&has(w.amulet)?LIST[w.amulet]:null,on=()=>of(gear.worn)||{},name=k=>SOUL.STONES[k].name.replace(/ Stone$/,"")+" amulet",idOf=k=>"gear:"+k+":amulet";
const pc=v=>round(v*100)+"%",WAY={melee:"melee",range:"range",magic:"magic"},HUE={melee:0xff6a5a,range:0x7be66a,magic:0xb78bff,guard:0xa9c4e8,all:0xffc857};
function stat_(k){const a=LIST[k],l=[];if(a.dmg)l.push("+"+pc(a.dmg)+(WAY[a.for]?" "+WAY[a.for]:"")+" damage"+(a.for==="all"?" with any weapon":""));if(a.hp)l.push("+"+a.hp*20+" health");if(a.guard)l.push("hits hurt "+pc(a.guard)+" less");if(a.fast)l.push("+"+pc(a.fast)+" speed");const t=l.join(", ");return t[0].toUpperCase()+t.slice(1)}
const dmg=st=>{const a=on();return a.dmg&&(a.for==="all"||a.for===st)?a.dmg:0},more=()=>on().hp||0,guard=()=>on().guard||0,fast=()=>on().fast||0;
// ---------- making them ----------
const STRING=["string",1,10,{cloth:2}],costOf=k=>({string:1,[INFUSE.gem(k)]:1});
// only stones you have held show up at the bench
const known=()=>SOUL.IDS.filter(k=>(stat.gems||{})[k]||stock(INFUSE.gem(k))>0||ownAll(k+"_amulet")>0).sort((a,b)=>LIST[a].craft-LIST[b].craft);
const short=k=>{const a=LIST[k],l=[];if(cLvl()<a.craft)l.push("Crafting "+a.craft);if(ALCH.level()<a.alch)l.push("Alchemy "+a.alch);return l};
const about=k=>stat_(k)+". Takes Crafting "+LIST[k].craft+" and Alchemy "+LIST[k].alch+".";
// ---------- how they look ----------
const col=c=>mat("am"+c,()=>LOOK.rim(new T.MeshStandardMaterial({color:c,roughness:.7,metalness:0}))),metal=c=>mat("amm"+c,()=>new T.MeshStandardMaterial({color:c,roughness:.3,metalness:.45,envMap:env(),envMapIntensity:.6}));
const CORD=0xd9b983,RING=t=>t>3?0xffc857:t>1?0xc3cce0:0xc98a4a,cuts_={},geo=(k,f)=>cuts_[k]||(cuts_[k]=f(),geos.set("am"+k,cuts_[k]),cuts_[k]);
const tube=(k,pts,r,closed,n=40)=>geo(k,()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed),n,r,6,closed));
// the stone in its ring, r wide, facing +z
function drop(to,k,r,x,y,z){const g=new T.Group(),t=SOUL.STONES[k].tier,s=INFUSE.stone(k);g.position.set(x,y,z);s.scale.multiplyScalar(r/.21);s.position.z=r*.14;s.scale.z*=.72;g.add(s);
 const q=new T.Mesh(geo("ring",()=>new T.TorusGeometry(1,.17,7,22)),metal(RING(t))),o=new T.Mesh(geo("ringo",()=>new T.TorusGeometry(1,.27,7,22)),ink);q.scale.setScalar(r*1.12);q.add(o);g.add(q);const b=new T.Mesh(geo("bail",()=>new T.TorusGeometry(.3,.12,6,12)),metal(RING(t)));b.position.y=r*1.42;b.scale.setScalar(r);b.add(new T.Mesh(geo("bailo",()=>new T.TorusGeometry(.3,.21,6,12)),ink));g.add(b);to.add(g);return g}
const bead=(to,x,y,z,r,c)=>{const m=new T.Mesh(geo("bead",()=>new T.SphereGeometry(1,10,8)),col(c));m.scale.setScalar(r);m.position.set(x,y,z);m.add(new T.Mesh(geo("beado",()=>new T.SphereGeometry(1.22,10,8)),ink));to.add(m)};
// on its own, for pictures and for the floor
function model(k){const g=new T.Group(),P=[[0,-.02,0],[.1,.06,0],[.185,.17,0],[.155,.28,0],[0,.325,0],[-.155,.28,0],[-.185,.17,0],[-.1,.06,0]],s=new T.Mesh(tube("loop",P,.021,true,56),col(CORD));s.add(new T.Mesh(tube("loopo",P,.036,true,56),ink));g.add(s);
 const c=HUE[LIST[k].for];for(const e of[-1,1]){bead(g,e*.112,.07,.006,.044,c);bead(g,e*.168,.135,.006,.03,0xffe9b8)}drop(g,k,.165,0,-.2,.03);SOUL.wrap(g);g.traverse(m=>{if(m.isMesh)m.castShadow=m.material!==ink});g.scale.setScalar(1.04);g.position.y=.04;return g}
// round a neck. How far the chest sticks out is felt for once for every kind of armor and shirt, so it lies on top of whatever is worn
const feel=new Map(),ray=new T.Raycaster(),A=new T.Vector3(),B=new T.Vector3(0,0,-1),PTS=[[.125,.545],[.1,.49],[.058,.42],[0,.375],[0,.33],[.05,.35]];
function lie(body,key){let l=feel.get(key);if(l)return l;body.updateWorldMatrix(true,true);const inv=new T.Matrix4().copy(body.matrixWorld).invert(),d=B.set(0,0,-1).transformDirection(body.matrixWorld).clone();l=PTS.map(([x,y])=>{ray.set(A.set(x,y,1).applyMatrix4(body.matrixWorld),d);ray.far=.95;const h=ray.intersectObject(body,true).filter(q=>q.object.material!==ink)[0];return h?h.point.clone().applyMatrix4(inv).z:.15});feel.set(key,l);return l}
function wear(o,body){const k=o.aamulet;if(!has(k))return false;const key=(o.achest&&o.achest!=="none"?o.achest:"t"+o.top)+"/"+(o.empty?1:0),z=lie(body,key),up=.012,zz=min(.24,Math.max(z[3],z[4],z[5])+.012),p=(s,i,q=0)=>[s*PTS[i][0],PTS[i][1],z[i]+up+q],line=[p(-1,0,-.02),p(-1,1),p(-1,2,.004),[0,.392,zz+.012],p(1,2,.004),p(1,1),p(1,0,-.02)];
 const s=new T.Mesh(tube("w"+key,line,.0095,false,26),col(CORD));s.add(new T.Mesh(tube("wo"+key,line,.0165,false,26),ink));body.add(s);const c=HUE[LIST[k].for];for(const e of[-1,1])bead(body,e*.05,.424,z[2]+up+.008,.0165,c);drop(body,k,.054,0,.325,zz+.012);return true}
// a ball of twine with its end hanging out
function twine(g){const m=new T.Mesh(geo("ball",()=>new T.SphereGeometry(.165,18,14)),col(0xc39a5e));m.add(new T.Mesh(geo("ballo",()=>new T.SphereGeometry(.186,18,14)),ink));g.add(m);const L=[0xf0dcaa,0xe3c78d,0xd9b983];[[0,0,.0],[.5,.3,.0],[-.5,.5,.0],[1.1,.2,.4],[-1.1,.9,.2],[.2,1.3,.7],[1.57,0,0],[.9,1.2,1.1]].forEach(([a,b,c],i)=>{for(const o of[-.045,0,.045]){const r=Math.sqrt(.172*.172-o*o),q=new T.Mesh(geo("wind"+o,()=>new T.TorusGeometry(r,.013,5,30)),col(L[(i+(o>0?1:o<0?2:0))%3])),h=new T.Group();h.rotation.set(a,b,c);q.position.z=o;h.add(q);g.add(h)}});
 const P=[[.1,-.13,.08],[.2,-.17,.1],[.27,-.12,.09],[.33,-.17,.07]],e=new T.Mesh(tube("end",P,.014,false,16),col(0xf0dcaa));e.add(new T.Mesh(tube("endo",P,.026,false,16),ink));g.add(e);g.position.x-=.03}
return{LIST,has,of,name,idOf,stat:stat_,dmg,more,guard,fast,STRING,costOf,known,short,about,model,wear,twine,HUE}})();
