// What waits in each room: which squads live there, whether they come in waves, where a champion or a nest is, and the traps each dungeon is known for
"use strict";
window.ROOMS_=(()=>{const{sin,cos,abs,min,max,PI,hypot,floor}=Math;
// s small, b big, z fighter, a shooter, o the odd one, n nest. A bar means: and then these come
const SQUADS={
 ruins:{slime:["sss","sso","ss|sss","so|sss"],slime2:["ssb","bao","ssa|bo","sb|ssa"],zombie:["zza","zbo","za|zs","zs|oo"],zombie2:["zzab","zzoa","zza|zb","bo|zza"]},
 mire:{slime:["sss","soo","ss|so"],slime2:["bsa","bsso","sa|bo","oo|bs"],zombie:["zza","zso","za|bo"],zombie2:["zzba","zzoa","za|bzo","ba|zoo"]},
 keep:{slime:["sss","sso","ss|so"],slime2:["bss","bso","sa|bs","oa|bs"],zombie:["zas","zbo","za|zs"],zombie2:["zzab","zzoa","zb|zao","oo|zza"]},
 deep:{slime:["ssss","sso","ss|sss"],slime2:["bss","boa","sss|ba","so|bs"],zombie:["zas","zzo","za|ssz"],zombie2:["zzba","zboa","ssss|zza","oo|zzb"]},
 peak:{slime:["ssss","sso","ss|sss"],slime2:["bsa","bso","sso|ba"],zombie:["zas","zzo","zs|zo"],zombie2:["zzba","zboa","zz|boa","ssa|zzb"]}};
const LETTER={s:"slime",b:"big",z:"zombie",a:"archer",o:"odd",n:"nest"},fight=r=>/^(slime|zombie)/.test(r.type);
// one champion on every floor, as far in as it goes, and a nest somewhere on the way
function special(r){if(theme.plan)return r.guard?"champ":r.nest?"nest":"";const l=rooms.filter(q=>q.floor===r.floor&&fight(q)).sort((a,b)=>b.deep-a.deep||rooms.indexOf(a)-rooms.indexOf(b));return l.length>2&&l[0]===r?"champ":l.length>3&&l[l.length>>1]===r?"nest":""}
function fill(r){r.waves=[];r.last=r.planned=0;if(!fight(r))return;const list=SQUADS[theme.look||"ruins"][r.type],kind=r.flavor=special(r);
 let w=kind==="champ"?["zbo"[pick(theme.look?3:2)]+["ss","sa"][pick(2)]]:kind==="nest"?["n"+["sz","sa","sso"][pick(3)]]:list[pick(list.length)].split("|");
 const bear=kind==="champ"&&BEARERS.of()&&pick(2)?BEARERS.of():null;if(bear)w=[bear.c+w[0].slice(1)];w=w.slice();if(theme.extra)w[w.length-1]+=r.type==="slime"?"s":"sa"[pick(2)].repeat(1);for(let i=0;i<tierMore(tierOn);i++)w[i%w.length]+="zao"[i%3];
 r.waves=w;r.planned=w.join("").length;for(const c of w[0]){addFoe(LETTER[c],r);ARRIVE.wait(r.foes[r.foes.length-1])}r.last=w[0].length;r.foeId=r.last;if(kind==="champ"){MOBS.crown(r.foes[0],pick(4));if(bear)BEARERS.arm(r.foes[0])}}
// everyone here has fallen. Is that all of them? The rest come up out of the floor, away from you
function more(dt){const r=cur;if(!(r.planned>r.last))return false;if(!r.live||!leads()||dying)return true;if(r.waveT===undefined){r.waveT=1.1;say("More are coming");SFX.play("rumble",{vol:.8,rate:1.2});shake=max(shake,.12)}
 if((r.waveT-=dt)>0)return true;let n=0,i=0;while(n+r.waves[i].length<=r.last){n+=r.waves[i].length;i++}const p=P.m.position,spots=(r.spots&&r.spots.length?r.spots:[[-3,-3],[3,-3],[-3,3],[3,3],[0,-4]]).slice().sort(()=>Math.random()-.5).sort((a,b)=>(hypot(a[0]-p.x,a[1]-p.z)<3)-(hypot(b[0]-p.x,b[1]-p.z)<3)),used=[];
 for(const c of r.waves[i]){const at=spots.find(s=>!used.some(u=>hypot(u[0]-s[0],u[1]-s[1])<1.6)&&!crates.some(b=>b.x===s[0]&&b.z===s[1]))||spots[used.length%spots.length];used.push(at);const id=++r.last;addFoe(LETTER[c],r,id);const f=r.foes[r.foes.length-1];f.m.position.set(at[0],0,at[1]);f.x0=at[0];f.z0=at[1];f.cd=.7+Math.random()*1.3;ARRIVE.start(f,used.length-1);share("n",FOES.indexOf(f.type),id,at[0],at[1])}
 foes=r.foes;r.foeId=max(r.foeId,r.last);r.waveT=undefined;return true}
// ---------- traps ----------
const KIND={ruins:"spikes",mire:"geyser",keep:"saw",deep:"flame",peak:"icicle"};
function lay(r,add){if(theme.plan)return HALL.lay(r,add);r.traps=[];if(!r.cells||!(r.type==="path"||fight(r)&&r.flavor!=="champ")||r.deep<2)return;if(pick(100)>=(r.type==="path"?75:40))return;const k=KIND[theme.look||"ruins"];
 if(k==="icicle"){r.traps.push({k,t:1.5});return}
 const open=(x,z)=>r.cells&&cellOf(r,x,z)===1&&!inStairs(r,x,z)&&!r.crates.some(c=>abs(c.x-x)<1&&abs(c.z-z)<1),far=(x,z,d)=>r.traps.every(t=>hypot(t.x-x,t.z-z)>d)&&!r.foes.some(f=>f.kind==="nest"&&hypot(f.m.position.x-x,f.m.position.z-z)<2.2);
 const n=k==="saw"?1+pick(2):3+pick(2);for(let i=0;i<60&&r.traps.length<n;i++){const[x,z]=r.spots[pick(r.spots.length)]||[0,0];
  if(k==="saw"){const v=pick(2);let a=0,b=0;const at=o=>v?[x,z+o]:[x+o,z];while(a>-4&&open(...at(a-1)))a--;while(b<4&&open(...at(b+1)))b++;if(b-a<4||!far(x,z,2.6))continue;const mid=(a+b)/2,h=min(3,(b-a)/2);r.traps.push(make({k,x:x+(v?0:mid),z:z+(v?mid:0),v,h,p:pick(60)/10},r,add))}
  else{if(![[0,0],[1,0],[0,1],[1,1]].every(([a,b])=>k!=="spikes"?!a&&!b||open(x,z):open(x+a,z+b))||!far(x,z,k==="spikes"?2.9:2.4)||k==="spikes"&&r.crates.some(c=>abs(c.x-x-.5)<1.45&&abs(c.z-z-.5)<1.45))continue;r.traps.push(make({k,x:k==="spikes"?x+.5:x,z:k==="spikes"?z+.5:z,p:r.traps.length*1.1},r,add))}}}
function make(t,r,add){const g=t.m=add(new THREE.Group()),{P,L,S}=CAST,A=theme.stone;g.position.set(t.x,0,t.z);t.y=undefined;
 if(t.k==="spikes"){const K=n=>new THREE.Color(A[n]).multiplyScalar(.5).getHex();P(g,1.98,.03,1.98,0,.005,0,K(0),false);P(g,1.8,.06,1.8,0,.01,0,K(2),false);t.up=joint(g,0,0,0);for(let i=0;i<9;i++){const x=(i%3-1)*.56,z=(floor(i/3)-1)*.56;P(g,.24,.02,.24,x,.035,z,0x0a1014,false);S(t.up,[[-.02,.13,.13],[.36,.08,.08],[.6,.015,.015]],1,x,0,z,0x9aa3b8)}}
 if(t.k==="geyser"){S(g,[[0,1.2,1.1],[.07,1.1,1],[.16,.72,.66],[.2,.56,.52]],1,0,0,0,0x46573a);L(g,.36,.03,.34,0,.2,0,0xc8ff6a);for(let i=0;i<5;i++)P(g,.13,.1,.12,cos(i*1.3)*.5,.08,sin(i*1.3)*.46,A[i%4]);t.up=joint(g,0,.2,0);for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(.1,1),mat("bub",()=>new THREE.MeshBasicMaterial({color:0xd8ff8a,transparent:true,opacity:.7})));b.position.set((i-1)*.1,0,(i%2)*.1);t.up.add(b)}}
 if(t.k==="saw"){const L_=t.h*2+.5;P(g,t.v?.16:L_,.03,t.v?L_:.16,0,.012,0,0x120e1a,false);for(const s of[-1,1])P(g,.34,.1,.34,t.v?0:s*t.h,.03,t.v?s*t.h:0,0x565862);t.up=joint(g,0,.16,0);const w=t.wheel=joint(t.up,0,.1,0);const pts=[];for(let i=0;i<24;i++){const a=i/24*PI*2,q=i%2?.44:.56;pts.push([cos(a+(i%2?.06:0))*q,sin(a+(i%2?.06:0))*q])}carve(w,pts,.07,0,0,0,0x9aa3b8,{plane:"xy"});carve(w,pts.map(q=>q.map(v=>v*.42)),.12,0,0,0,0x5a2378,{plane:"xy",line:false});if(t.v)w.rotation.order="YXZ",w.rotation.y=PI/2}
 if(t.k==="flame"){P(g,1,.07,1,0,.015,0,0x2a1c1e);for(let i=0;i<4;i++)P(g,.82,.05,.09,0,.05,(i-1.5)*.22,0x565862);t.glow=L(g,.8,.03,.8,0,.045,0,0xff7a2a);t.up=joint(g,0,0,0);for(let i=0;i<7;i++){const a=i*.9,f=gem3(i%3?0xff7a2a:0xffd27a,.2,.85-.06*i,.2,i?cos(a)*.22:0,.75,i?sin(a)*.22:0);f.p=i;t.up.add(f)}t.up.visible=false}
 return t}
const strikeAll=(t,x,z,r,dmg)=>{if(role===2||!leads())return;for(const f of[...foes])if(f.hp>0&&!(f.spec&&f.spec.fly>.5)&&hypot(f.m.position.x-x,f.m.position.z-z)<r+f.r*.6&&!(t.last&&t.last.get(f)>clock-.9)){(t.last=t.last||new Map()).set(f,clock);strike(f,dmg*theme.hp,0,0,null,false)}},
 ouch=(x,z,r,y=.35)=>{const p=P.m.position;if(hypot(p.x-x,p.z-z)<r&&hover()<y)MOBS.bite(p.x-x,p.z-z)};
function tick(dt){const r=cur;if(!r||!r.traps||!r.traps.length)return;const on=r.live&&!win&&!dying&&(r.type==="path"||!r.done),q=P.m.position;
 for(const t of r.traps){const at=(n,l)=>{const c=(clock+t.p)%l,was=t.was??c;t.was=c;return[c,was<=n&&c>n]};
  if(t.k==="spikes"){const L_=3.4,[c]=[(clock+t.p)%L_],up=c>2.5&&c<3.2,warn=c>1.8&&c<=2.5,want=!on?-.62:up?0:warn?-.5+.03*sin(clock*60):-.62;t.up.position.y+=(want-t.up.position.y)*min(1,dt*(up?40:12));if(on&&warn&&!t.w){t.w=true;SFX.play("creak",{x:t.x,z:t.z,vol:.5,rate:1.5,gap:.2})}if(on&&up&&t.w){t.w=false;SFX.play("steel",{x:t.x,z:t.z,vol:.45,rate:1.3,gap:.1})}
   if(on&&c>2.55&&c<3){if(abs(q.x-t.x)<1&&abs(q.z-t.z)<1&&hover()<.45)MOBS.bite(q.x-t.x,q.z-t.z);strikeAll(t,t.x,t.z,.95,2.5)}}
  else if(t.k==="geyser"){const[c,go_]=at(1.1,5);t.up.children.forEach((b,i)=>{const k=on&&c<1.1?(c*2+i*.33)%1:0;b.scale.setScalar(.01+k*(1+.7*c));b.position.y=k*.35});if(on&&c<1.1&&!t.w){t.w=true;SFX.play("bubble",{x:t.x,z:t.z,vol:1,rate:.9,gap:.2});const w=role;role=0;marker(t.x,t.z,1.2,0xd8ff7a,1.1);role=w}if(c>1.1)t.w=false;if(on&&go_){SFX.play("splash",{x:t.x,z:t.z,vol:.5,rate:.7});MOBS.heard("z",2,t.x,t.z,1.2,1.9,0)}}
  else if(t.k==="saw"){const s=sin((clock+t.p)*1.5)*t.h,x=t.x+(t.v?0:s),z=t.z+(t.v?s:0);t.sink=(t.sink??0)+((on?0:-.8)-(t.sink??0))*min(1,dt*5);t.up.position.set(t.v?0:s,.16+t.sink,t.v?s:0);t.wheel.rotation.z+=dt*(on?22:2);if(on){if((t.sn=(t.sn||0)-dt)<0&&hypot(q.x-x,q.z-z)<4){t.sn=.7;SFX.play("steel",{x,z,vol:.16,rate:1.7,gap:.3})}ouch(x,z,.62,.6);strikeAll(t,x,z,.55,2)}}
  else if(t.k==="flame"){const[c]=at(0,4.2),warn=c>2,up=c>2.8&&c<3.9;t.glow.material=on&&warn?mat("gl2",()=>new THREE.MeshBasicMaterial({color:0xffd27a})):t.g0||(t.g0=t.glow.material);if(on&&warn&&!up&&Math.random()<dt*22)mote(t.x+(Math.random()-.5)*.7,.1,t.z+(Math.random()-.5)*.7,0xff9a3c,.09);t.up.visible=on&&up;if(up){const k=min(1,(c-2.8)/.12,(3.9-c)/.25);t.up.scale.set(k,k*(1+.12*sin(clock*31)),k);t.up.rotation.y+=dt*6;if(on){if(!t.w){t.w=true;SFX.play("fire",{x:t.x,z:t.z,vol:.8,gap:.1})}ouch(t.x,t.z,.72,1.6);strikeAll(t,t.x,t.z,.65,2.5)}}else t.w=false}
  else if(t.k==="icicle"){if(!on)continue;if((t.t-=dt)<0){t.t=1.7+Math.random()*1.5;const a=Math.random()*6.3,d=Math.random()*2.2,[x,z]=tuck(q.x+cos(a)*d,q.z+sin(a)*d,.2),w=role;role=0;MOBS.heard("y",3,0,0,x,z,1);role=w}}}}
return{fill,more,lay,tick,SQUADS,KIND}})();
