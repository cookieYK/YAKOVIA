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
// The setting: one solid piece of metal with the gem sunk into it, so it is closed all round and at the back. Each fighting style has a shape of its own:
// a shield to stay alive, a blade for melee, a drop for magic, a long hexagon for range and a sun for the one that does it all
const FORM={guard:[[-.8,.74],[0,.92],[.8,.74],[.8,-.12],[.44,-.7],[0,-1.08],[-.44,-.7],[-.8,-.12]],melee:[[0,1.12],[.46,.62],[.84,.12],[.42,-.62],[0,-1.18],[-.42,-.62],[-.84,.12],[-.46,.62]],magic:[[0,1.16],[.4,.5],[.78,-.14],[.7,-.68],[.3,-.98],[-.3,-.98],[-.7,-.68],[-.78,-.14],[-.4,.5]],range:[[-.4,1.02],[.4,1.02],[.8,.4],[.8,-.4],[.4,-1.02],[-.4,-1.02],[-.8,-.4],[-.8,.4]],all:Array.from({length:10},(_,i)=>{const a=PI/2-i*PI/5;return[Math.cos(a)*.88,Math.sin(a)*.88]})};
const cutc=l=>l.flatMap((p,i)=>{const q=l[(i+1)%l.length],m=k=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];return[m(.22),m(.78)]});
// walks round an outline once for every step of the profile: how far out from the edge, and how high. Even smooths it round the edge, otherwise every side is a facet
function sweep(line,prof,even,P,N){const L=line.map(([x,y])=>[x,-y].map((v,i)=>i?-v:v)),n=L.length,nor=L.map((p,i)=>{const a=L[(i+n-1)%n],b=L[(i+1)%n],x=-(b[1]-a[1]),y=b[0]-a[0],l=Math.hypot(x,y)||1;return[x/l,y/l]}),at=(i,[o,z,k])=>k!==undefined?[L[i][0]*k,L[i][1]*k,z]:[L[i][0]+nor[i][0]*o,L[i][1]+nor[i][1]*o,z];
 const v=(p,q)=>{P.push(...p);N.push(...q)},A=new T.Vector3(),B=new T.Vector3();
 for(let r=0;r<prof.length-1;r++)for(let i=0;i<n;i++){const j=(i+1)%n,a=at(i,prof[r]),b=at(j,prof[r]),c=at(j,prof[r+1]),d=at(i,prof[r+1]);A.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);B.set(d[0]-b[0],d[1]-b[1],d[2]-b[2]);const f=B.cross(A).normalize().toArray();let na=f,nb=f;
  if(even){const w=Math.hypot(f[0],f[1])*Math.sign(f[0]*(nor[i][0]+nor[j][0])+f[1]*(nor[i][1]+nor[j][1])||1);na=[nor[i][0]*w,nor[i][1]*w,f[2]];nb=[nor[j][0]*w,nor[j][1]*w,f[2]]}
  v(a,na);v(c,nb);v(b,nb);v(a,na);v(d,na);v(c,nb)}}
function put(g,P,N,x,y,z,sx=1,sy=sx,sz=sx,ry=0){const q=g.toNonIndexed(),m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(sx,sy,sz));q.applyMatrix4(m);P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array)}
const solid=(P,N)=>{const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));return g};
const high=f=>Math.max(...FORM[f].map(p=>p[1]));
// o: how much bigger all round, for the dark line
function setting(form,rank,o){const P=[],N=[],E=cutc(cutc(FORM[form])),top=high(form),low=Math.min(...FORM[form].map(p=>p[1]));
 sweep(E,o?[[0,-.12-o,0],[.2+o,-.12-o],[.3+o,.02],[.24+o,.3+o],[0,.3+o,0]]:[[0,-.12,0],[.2,-.12],[.3,0],[.29,.16],[.19,.3],[.07,.3],[-.05,.17],[0,.17,0]],true,P,N);
 const ball=new T.SphereGeometry(1,10,8),stud=(x,y,z,r)=>put(ball,P,N,x,y,o?z-.16:z,r+o);
 put(new T.TorusGeometry(.21,.085+o,8,16),P,N,0,top+.44,.07,1,1.1,1.5,PI/2);
 if(rank>0)for(const[x,y]of form==="guard"?[[-.8,.72],[.8,.72],[0,-1.02]]:form==="melee"?[[-.8,.12],[.8,.12],[0,-1.08]]:form==="magic"?[[-.72,-.4],[.72,-.4],[0,-.98]]:form==="range"?[[-.76,0],[.76,0],[0,-1.02]]:[]){const l=Math.hypot(x,y);stud(x+x/l*.17,y+y/l*.17,.22,rank>1?.15:.13)}
 if(form==="all")for(let i=0;i<10;i++){const a=PI/2-i*PI/5;if(i)put(new T.ConeGeometry(.15+o,.34+o*2,4),P,N,0,0,0);if(i){const n=P.length,k=n-new T.ConeGeometry(1,1,4).toNonIndexed().attributes.position.array.length,c=Math.cos(a),s=Math.sin(a);for(let j=k;j<n;j+=3)for(const Q of[P,N]){const x=Q[j],y=Q[j+1]+(Q===P?1.25:0);Q[j]=x*s+y*c;Q[j+1]=y*s-x*c;if(Q===P)Q[j+2]+=.08}}}
 if(rank>1){put(ball,P,N,0,low-.5,.1,.13+o,.2+o,.12+o)}
 return solid(P,N)}
// the gem fills the setting right to the edge: a slope, a second slope and a flat top. Big says how large its pattern runs
const BIG={dust:.36,drake:.27,cinder:.3,nether:.28,celest:.5,infin:.5};
function gem(k,form){const P=[],N=[],b=BIG[k]||.4;sweep(FORM[form],[[.02,.1],[-.03,.2],[-.17,.36],[-.4,.44],[0,.53,0]],false,P,N);
 // the sides are lit as if they were a little steeper, so every facet shows. Moss grows where a stone faces up, so that one leans back
 for(let i=0;i<N.length;i+=3){N[i]*=1.7;N[i+1]=N[i+1]*1.7+(k==="dust"?.85:0);const l=Math.hypot(N[i],N[i+1],N[i+2]);N[i]/=l;N[i+1]/=l;N[i+2]/=l}const g=solid(P,N);g.scale(b,b,b);return g}
// the pendant, r wide, facing +z
function drop(to,k,r,x,y,z){const g=new T.Group(),t=SOUL.STONES[k].tier,rank=t>3?2:t>1?1:0,F=LIST[k].for,b=BIG[k]||.4;g.position.set(x,y,z);g.scale.setScalar(r);
 const q=new T.Mesh(geo("set"+F+rank,()=>setting(F,rank,0)),metal(RING(t)));q.add(new T.Mesh(geo("seto"+F+rank,()=>setting(F,rank,.09)),ink));g.add(q);const s=new T.Mesh(geo("gem"+k,()=>gem(k,F)),SOUL.skin(k,0));s.scale.setScalar(1/b);g.add(s);to.add(g);return g}
const bead=(to,x,y,z,r,c)=>{const m=new T.Mesh(geo("bead",()=>new T.SphereGeometry(1,10,8)),col(c));m.scale.setScalar(r);m.position.set(x,y,z);m.add(new T.Mesh(geo("beado",()=>new T.SphereGeometry(1.22,10,8)),ink));to.add(m)};
// on its own, for pictures and for the floor
function model(k){const g=new T.Group(),P=[[0,-.02,0],[.1,.06,0],[.175,.145,0],[.14,.215,0],[0,.245,0],[-.14,.215,0],[-.175,.145,0],[-.1,.06,0]],s=new T.Mesh(tube("loop",P,.021,true,56),col(CORD));s.add(new T.Mesh(tube("loopo",P,.036,true,56),ink));g.add(s);
 const c=HUE[LIST[k].for];for(const e of[-1,1]){bead(g,e*.112,.07,.006,.044,c);bead(g,e*.166,.122,.006,.03,0xffe9b8)}drop(g,k,.165,0,-.025-.165*(high(LIST[k].for)+.42),-.01);SOUL.wrap(g);g.traverse(m=>{if(m.isMesh)m.castShadow=m.material!==ink});g.scale.setScalar(1.12);g.position.y=.15;return g}
// round a neck. How far the chest sticks out is felt for once for every kind of armor and shirt, so it lies on top of whatever is worn
const feel=new Map(),ray=new T.Raycaster(),A=new T.Vector3(),B=new T.Vector3(0,0,-1),PTS=[[.125,.545],[.1,.49],[.058,.42],[0,.375],[0,.33],[.05,.35]];
function lie(body,key){let l=feel.get(key);if(l)return l;body.updateWorldMatrix(true,true);const inv=new T.Matrix4().copy(body.matrixWorld).invert(),d=B.set(0,0,-1).transformDirection(body.matrixWorld).clone();l=PTS.map(([x,y])=>{ray.set(A.set(x,y,1).applyMatrix4(body.matrixWorld),d);ray.far=.95;const h=ray.intersectObject(body,true).filter(q=>q.object.material!==ink)[0];return h?h.point.clone().applyMatrix4(inv).z:.15});feel.set(key,l);return l}
function wear(o,body){const k=o.aamulet;if(!has(k))return false;const key=(o.achest&&o.achest!=="none"?o.achest:"t"+o.top)+"/"+(o.empty?1:0),z=lie(body,key),up=.012,zz=min(.24,Math.max(z[3],z[4],z[5])+.012),p=(s,i,q=0)=>[s*PTS[i][0],PTS[i][1],z[i]+up+q],line=[p(-1,0,-.02),p(-1,1),p(-1,2,.004),[0,.392,zz+.012],p(1,2,.004),p(1,1),p(1,0,-.02)];
 const s=new T.Mesh(tube("w"+key,line,.0095,false,26),col(CORD));s.add(new T.Mesh(tube("wo"+key,line,.0165,false,26),ink));body.add(s);const c=HUE[LIST[k].for];for(const e of[-1,1])bead(body,e*.05,.424,z[2]+up+.008,.0165,c);drop(body,k,.054,0,.39-.054*(high(LIST[k].for)+.42),zz+.012);return true}
// a ball of twine with its end hanging out
function twine(g){const m=new T.Mesh(geo("ball",()=>new T.SphereGeometry(.165,18,14)),col(0xc39a5e));m.add(new T.Mesh(geo("ballo",()=>new T.SphereGeometry(.186,18,14)),ink));g.add(m);const L=[0xf0dcaa,0xe3c78d,0xd9b983];[[0,0,.0],[.5,.3,.0],[-.5,.5,.0],[1.1,.2,.4],[-1.1,.9,.2],[.2,1.3,.7],[1.57,0,0],[.9,1.2,1.1]].forEach(([a,b,c],i)=>{for(const o of[-.045,0,.045]){const r=Math.sqrt(.172*.172-o*o),q=new T.Mesh(geo("wind"+o,()=>new T.TorusGeometry(r,.013,5,30)),col(L[(i+(o>0?1:o<0?2:0))%3])),h=new T.Group();h.rotation.set(a,b,c);q.position.z=o;h.add(q);g.add(h)}});
 const P=[[.1,-.13,.08],[.2,-.17,.1],[.27,-.12,.09],[.33,-.17,.07]],e=new T.Mesh(tube("end",P,.014,false,16),col(0xf0dcaa));e.add(new T.Mesh(tube("endo",P,.026,false,16),ink));g.add(e);g.position.x-=.03}
return{LIST,has,of,name,idOf,stat:stat_,dmg,more,guard,fast,STRING,costOf,known,short,about,model,wear,twine,HUE}})();
