// Who you meet in the dungeons: how each enemy is built. What they do is in lib/mobs.js.
// Every model that is not a person carries its moving pieces in userData: rig is the whole body, the rest is named by what it is
"use strict";
window.CAST=(()=>{const{sin,cos,PI}=Math;
const rigged=make=>{const g=new THREE.Group(),r=new THREE.Group();g.add(r);g.userData.rig=r;make(r,g.userData);return g},
 P=(r,w,h,d,x,y,z,c,o=true,rx=0,ry=0,rz=0)=>{const m=part(r,w,h,d,x,y,z,c,o);m.rotation.set(rx,ry,rz);return m},
 L=(r,w,h,d,x,y,z,c)=>{const m=cube(w,h,d,x,y,z,c,1);r.add(m);return m},
 big=(rings,s)=>rings.map(q=>q.map(v=>+(v*s).toFixed(4))),
 S=(r,rings,s,x,y,z,c,o=true)=>sculpt(r,big(rings,s),x*s,y*s,z*s,c,o);
// jelly you can see into
const gel=(c,o=.72)=>mat("gel"+c+o,()=>LOOK.rim(new THREE.MeshStandardMaterial({color:c,roughness:.16,metalness:0,transparent:true,opacity:o,emissive:c,emissiveIntensity:.16})));
const eyes=(r,s,y,z,gap,o={})=>{for(const k of[-1,1]){const g=joint(r,k*gap*s,y*s,z*s);P(g,.12*s,.16*s,.03*s,0,0,0,0x17121f,false);L(g,.045*s,.06*s,.012*s,.018*s,.035*s,.018*s,o.glint||0xffffff);if(o.angry)P(g,.17*s,.045*s,.04*s,0,.095*s,.004*s,o.lid||0x17121f,false,0,0,k*.35)}};
const jelly=(s,c,o={})=>rigged((r,u)=>{const D=new THREE.Color(c).multiplyScalar(.55).getHex(),W=new THREE.Color(c).lerp(new THREE.Color(0xffffff),.55).getHex();
 const body=S(r,[[0,.7,.66],[.06,.84,.8],[.2,.84,.8],[.36,.66,.62],[.47,.4,.38],[.51,.16,.16]],s,0,0,0,c);body.material=gel(c);body.renderOrder=1;
 S(r,[[.05,.4,.38],[.16,.5,.46],[.28,.38,.36],[.35,.16,.16]],s,0,0,-.02,o.core||D,false);
 eyes(r,s,.24,.37,.15,{angry:o.angry,lid:D});P(r,.13*s,.03*s,.02*s,0,.13*s,.4*s,0x17121f,false);
 L(r,.12*s,.05*s,.04*s,-.17*s,.39*s,.17*s,W);L(r,.05*s,.05*s,.04*s,-.26*s,.32*s,.17*s,W);
 for(const[x,y,z]of[[.22,.12,.2],[-.26,.16,-.12],[.1,.34,-.16]])L(r,.045*s,.045*s,.045*s,x*s,y*s,z*s,W);
 if(o.more)o.more(r,u,s)});
const toad=(s,c,b,o={})=>rigged((r,u)=>{const D=new THREE.Color(c).multiplyScalar(.72).getHex();
 S(r,[[0,.5,.5],[.06,.66,.64],[.2,.7,.68,.02],[.32,.56,.5,.05],[.4,.36,.3,.06]],s,0,.03,0,c);
 u.throat=S(r,[[0,.3,.1],[.06,.44,.2],[.15,.42,.18],[.2,.26,.06]],s,0,.05,.26,b,false);
 P(r,.52*s,.035*s,.05*s,0,.285*s,.32*s,0x2c1a24,false);
 for(const k of[-1,1]){S(r,[[0,.17,.17],[.08,.21,.21],[.17,.15,.15]],s,k*.17,.35,.1,c);L(r,.13*s,.12*s,.03*s,k*.17*s,.45*s,.21*s,o.eye||0xffd84a);P(r,.045*s,.1*s,.02*s,k*.17*s,.45*s,.228*s,0x17121f,false);P(r,.2*s,.05*s,.2*s,k*.17*s,.53*s,.12*s,D,false,0,0,k*.16)}
 u.legs=[-1,1].map(k=>{const j=joint(r,k*.28*s,.16*s,-.12*s);S(j,[[-.13,.16,.36,.04],[-.02,.2,.34],[.08,.14,.2,-.03]],s,k*.05,0,0,c);P(j,.18*s,.04*s,.16*s,k*.07*s,-.14*s,.2*s,D);return j});
 for(const k of[-1,1])P(r,.11*s,.16*s,.12*s,k*.26*s,.08*s,.24*s,D);
 for(const[x,y,z]of[[-.18,.36,-.12],[.12,.4,-.18],[.24,.28,-.16],[-.05,.39,-.04]])P(r,.07*s,.04*s,.07*s,x*s,y*s,z*s,b,false);
 if(o.more)o.more(r,u,s)});
const hound=(s,heads)=>rigged((r,u)=>{const C=0x5c3c3c,D=0x3e2829,H=0xff8a3a;
 const body=S(r,[[0,.22,.2],[.14,.36,.34],[.34,.32,.3],[.5,.4,.36],[.6,.24,.22]],s,0,.34,-.32,C);body.rotation.x=PI/2;
 for(let i=0;i<4;i++)r.add(gem3(i%2?0xffc25a:H,.09*s,.2*s,.12*s,0,(.54+.03*(i>1))*s,(-.24+i*.14)*s));
 u.legs=[[-1,.2],[1,.2],[-1,-.24],[1,-.24]].map(([k,z])=>{const j=joint(r,k*.13*s,.28*s,z*s);P(j,.12*s,.26*s,.14*s,0,-.11*s,0,C);P(j,.13*s,.06*s,.18*s,0,-.25*s,.03*s,D);return j});
 u.tail=joint(r,0,.4*s,-.34*s);u.tail.add(gem3(H,.1*s,.3*s,.1*s,0,.14*s,-.06*s),gem3(0xffd27a,.05*s,.17*s,.05*s,0,.12*s,-.06*s));
 u.heads=(heads>2?[-1,0,1]:heads>1?[-1,1]:[0]).map(k=>{const q=joint(r,k*(heads>2?.25:.18)*s,(heads>2&&!k?.6:.5)*s,(heads>2&&!k?.24:.3)*s);q.rotation.y=k*.28;S(q,[[-.12,.22,.24],[-.02,.3,.3],[.1,.26,.24,-.02],[.15,.14,.12,-.03]],s,0,0,0,C);P(q,.18*s,.1*s,.2*s,0,-.02*s,.2*s,0x74504a);P(q,.07*s,.05*s,.04*s,0,.03*s,.31*s,0x17121f,false);
  const jaw=joint(q,0,-.07*s,.08*s);P(jaw,.15*s,.05*s,.2*s,0,-.02*s,.1*s,D);for(const e of[-1,1])P(jaw,.03*s,.06*s,.03*s,e*.055*s,.02*s,.18*s,0xf4e8d0,false);q.jaw=jaw;
  for(const e of[-1,1]){P(q,.08*s,.19*s,.06*s,e*.12*s,.18*s,-.05*s,C,true,-.25,0,-e*.25);L(q,.08*s,.05*s,.02*s,e*.08*s,.05*s,.155*s,0xffd27a);P(q,.1*s,.03*s,.03*s,e*.08*s,.088*s,.15*s,D,false,0,0,e*.3)}return q})});
const drone=s=>rigged((r,u)=>{const G=0x4f8f7a,D=0x2c4a44;S(r,[[0,.14,.14],[.1,.26,.26],[.24,.24,.24],[.32,.12,.12]],s,0,0,.1,G).rotation.x=PI/2;
 const t=joint(r,0,.02*s,.06*s);u.tail=t;for(let i=0;i<4;i++)P(t,(.15-i*.02)*s,(.15-i*.02)*s,.15*s,0,-i*i*.012*s,(-.1-i*.14)*s,i%2?D:0xd8c84a);const st=gem3(0xf4ffd0,.04*s,.18*s,.04*s,0,-.16*s,-.62*s);st.rotation.x=PI/2+.4;t.add(st);
 for(const k of[-1,1]){S(r,[[0,.1,.12],[.08,.17,.19],[.17,.1,.12]],s,k*.13,-.06,.42,0xc23a4a);L(r,.05*s,.05*s,.02*s,k*.15*s,.05*s,.52*s,0xffd0d0);for(let i=0;i<3;i++)P(r,.025*s,.2*s,.025*s,k*.12*s,-.16*s,(.1+i*.09)*s,D,false,0,0,k*.5)}P(r,.04*s,.04*s,.22*s,0,-.08*s,.58*s,D,false,.35);
 u.wings=[[-1,.18],[1,.18],[-1,.02],[1,.02]].map(([k,z])=>{const w=joint(r,k*.07*s,.12*s,z*s),m=new THREE.Mesh(soft(.56*s,.015*s,.17*s),mat("wing",()=>new THREE.MeshBasicMaterial({color:0xe6fff4,transparent:true,opacity:.42,depthWrite:false})));m.position.set(k*.3*s,0,-.02*s);m.rotation.y=k*(z>.1?-.2:.25);w.add(m);w.k=k;return w})});
const blade=s=>rigged((r,u)=>{const A=0x9aa3b8,D=0x3a3b46,V=0xc77dff,q=joint(r,0,.72*s,0);u.sword=q;
 carve(q,[[-.13,.06],[.13,.06],[.16,-.3],[.1,-.62],[0,-.92],[-.1,-.62],[-.16,-.3]].map(p=>p.map(v=>v*s)),.07*s,0,0,0,A,{plane:"xy"});carve(q,[[-.035,0],[.035,0],[.03,-.5],[0,-.68],[-.03,-.5]].map(p=>p.map(v=>v*s)),.09*s,0,0,0,V,{plane:"xy",line:false}).material=mat("vglow",()=>new THREE.MeshBasicMaterial({color:0xd9a0ff}));
 carve(q,[[-.36,.1],[-.3,.19],[.3,.19],[.36,.1],[.2,.04],[-.2,.04]].map(p=>p.map(v=>v*s)),.13*s,0,0,0,D,{plane:"xy"});P(q,.08*s,.28*s,.08*s,0,.32*s,0,0x7a6248);S(q,[[0,.08,.08],[.05,.15,.15],[.11,.08,.08]],s,0,.44,0,D);
 for(const z of[-1,1]){P(q,.17*s,.11*s,.03*s,0,.115*s,z*.07*s,0x120e1a,false);const e=L(q,.07*s,.09*s,.02*s,0,.115*s,z*.085*s,0xffe08a);(u.eyes_=u.eyes_||[]).push(e)}});
const worm=s=>rigged((r,u)=>{const C=0x4a3434,F=0xff7a2a;u.up=joint(r,0,0,0);u.seg=[];let to=u.up;for(let i=0;i<4;i++){const w=.56-i*.07,j=joint(to,0,i?.26*s:0,0);S(j,[[0,w*.8,w*.8],[.06,w,w],[.2,w,w],[.28,w*.74,w*.74]],s,0,0,0,i%2?C:0x5a403c);for(let k=0;k<4;k++){const a=k*PI/2+i*.4;P(j,.12*s,.17*s,.08*s,cos(a)*w*.5*s,.14*s,sin(a)*w*.5*s,0x2e2022,true,0,-a+PI/2,0)}L(j,w*.82*s,.035*s,w*.82*s,0,.015*s,0,F);u.seg.push(j);to=j}
 const h=joint(to,0,.27*s,0);u.head=h;S(h,[[0,.3,.3],[.08,.44,.44],[.22,.4,.4],[.27,.3,.3]],s,0,0,0,0x5a403c);L(h,.24*s,.03*s,.24*s,0,.275*s,0,0xffd27a);u.jaws=[0,1,2,3].map(k=>{const j=joint(h,0,.2*s,0);j.rotation.y=k*PI/2;const q=joint(j,0,0,.17*s);S(q,[[0,.17,.1],[.14,.12,.08,-.02],[.26,.03,.03,-.08]],s,0,0,0,0xe0d6c0);return q});for(const k of[-1,1])L(h,.07*s,.06*s,.03*s,k*.11*s,.14*s,.215*s,0xffe08a);
 // what shows above the floor while it digs
 u.dirt=joint(r,0,0,0);for(let i=0;i<7;i++){const a=i*.9;P(u.dirt,(.2+.05*(i%3))*s,.16*s,.2*s,cos(a)*.24*s,.04*s,sin(a)*.24*s,theme.stone[i%4],true,.4*sin(a),a,.4*cos(a))}L(u.dirt,.3*s,.06*s,.3*s,0,.08*s,0,F)});
const golem=s=>rigged((r,u)=>{const I=0x8fc4e6,D=0x6fa8d0,W=0xf4faff;S(r,[[0,.4,.34],[.14,.62,.5],[.34,.78,.58],[.46,.6,.44]],s,0,.24,0,I);S(r,[[0,.66,.5],[.07,.74,.56],[.13,.5,.38]],s,0,.62,0,W);const h=u.headj=joint(r,0,.76*s,.1*s);S(h,[[0,.3,.28],[.09,.4,.36],[.2,.34,.3],[.26,.2,.18]],s,0,-.02,0,0xb8dcf2);P(h,.36*s,.06*s,.1*s,0,.15*s,.15*s,D,false);for(const k of[-1,1])L(h,.09*s,.055*s,.02*s,k*.09*s,.095*s,.185*s,0x2f9bff);
 u.arms_=[-1,1].map(k=>{const j=joint(r,k*.44*s,.6*s,0);S(j,[[-.5,.26,.3],[-.36,.34,.36],[-.2,.24,.24],[-.05,.26,.28],[.06,.2,.2]],s,0,0,.02,D);for(let i=0;i<2;i++){const g=gem3(0xd6f4ff,.08*s,.3*s,.08*s,k*(.08+i*.08)*s,(.12-i*.03)*s,(-.06+i*.12)*s);g.rotation.z=-k*(.3+i*.4);j.add(g)}return j});
 u.legs=[-1,1].map(k=>{const j=joint(r,k*.17*s,.26*s,0);S(j,[[-.26,.26,.3,.02],[-.14,.22,.24],[.03,.2,.22]],s,0,0,0,D);return j});r.add(gem3(0x9fe4ff,.12*s,.2*s,.06*s,0,.46*s,.29*s))});
const wisp=(s,hot)=>rigged((r,u)=>{const c=hot?0xff7a4a:0x9fe4ff;u.hot=hot;const f=u.flame=joint(r,0,.42*s,0);f.add(gem3(c,.22*s,.46*s,.16*s,0,.08*s,-.13*s),gem3(hot?0xffc25a:0xe6faff,.13*s,.3*s,.1*s,0,.2*s,-.05*s),gem3(c,.1*s,.24*s,.08*s,-.17*s,.06*s,-.1*s),gem3(c,.1*s,.24*s,.08*s,.17*s,.06*s,-.1*s));S(r,[[0,.2,.18],[.08,.34,.3],[.22,.36,.32],[.32,.2,.18]],s,0,.22,.02,hot?0x3a2c34:0xe6f2ff);for(const k of[-1,1]){P(r,.075*s,.13*s,.02*s,k*.085*s,.37*s,.19*s,0x17121f,false);L(r,.05*s,.07*s,.012*s,k*.085*s,.37*s,.203*s,hot?0xffe08a:0x5fd0ff);P(r,.12*s,.035*s,.03*s,k*.085*s,.455*s,.19*s,hot?0x231a20:0xa8c8e4,false,0,0,k*.3)}
 u.ring=joint(r,0,.42*s,0);for(let i=0;i<3;i++){const a=i*PI*2/3,g=gem3(c,.045*s,.12*s,.045*s,cos(a)*.42*s,0,sin(a)*.42*s);u.ring.add(g)}});
// ---- people of the dungeons, with something in their hands ----
const person=(look,type,more)=>{const m=look?LAIR_FOES[look][type]():null;more(m.userData,m);return m};
const hold=(u,make,i=1)=>{const g=joint(u.arms[i],0,-.2-(u.E||0),.03);make(g);u.tool=g;return g};
const mace=(g,head)=>{P(g,.06,.06,.74,0,0,.24,0x5a4430);if(head==="hammer"){P(g,.3,.24,.2,0,0,.6,0x3a2c30);L(g,.31,.05,.21,0,.03,.6,0xff8a3a);L(g,.05,.25,.21,.06,0,.6,0xffc25a)}else if(head==="club"){S(g,[[0,.09,.09],[.16,.15,.15],[.34,.2,.2],[.42,.13,.13]],1,0,0,.24,0x7a5a3a).rotation.x=PI/2;for(let i=0;i<4;i++)P(g,.045,.045,.1,cos(i*1.57)*.1,sin(i*1.57)*.1,.52,0xd9d0bd,false,sin(i*1.57)*-.9,cos(i*1.57)*.9)}
 else if(head==="axe"){for(const k of[-1,1])carve(g,[[0,-.05],[k*.2,-.15],[k*.27,0],[k*.2,.15],[0,.05]],.05,0,0,.56,0x9fd4f0);P(g,.09,.09,.16,0,0,.56,0x4c5670)}else{P(g,.2,.09,.09,0,0,.1,0x33343d);carve(g,[[-.07,0],[.07,0],[.07,.52],[0,.66],[-.07,.52]],.05,0,0,.14,0x9aa3b8)}};
const BUILD={
 jelly:()=>jelly(.82,theme.slime[0]),
 bigjelly:()=>jelly(1.5,theme.slime[1],{more(r,u,s){const g=joint(r,-.14*s,.22*s,.12*s);P(g,.2,.05,.05,0,0,0,0xe8e2d2,false,0,0,.6);for(const k of[-1,1])P(g,.07,.07,.07,k*.09,k*.06,0,0xe8e2d2,false);P(r,.13,.13,.04,.2*s,.15*s,.16*s,0xffc857,false,.4,.5,.2);P(r,.05,.3,.05,.16*s,.3*s,-.1*s,0x8a664c,false,.4,0,.7)}}),
 bomb:()=>jelly(.92,0xff8a4a,{core:0xffd27a,angry:true,more(r,u,s){u.fuse=joint(r,0,.5*s,0);P(u.fuse,.05*s,.16*s,.05*s,0,.07*s,0,0x4a3428,true,0,0,.25);u.fuse.add(gem3(0xffe08a,.07*s,.13*s,.07*s,-.03*s,.2*s,0));P(r,.2*s,.07*s,.2*s,0,.49*s,0,0x4a3b33)}}),
 shambler:()=>{const m=theme.bones?skeleton({}):makeHuman({skin:theme.flesh,hair:0x3d4a32,shirt:0x6a5344,pants:0x39402f,shoe:0x2b2433,style:"short",glow:0xff5d7a}),u=m.userData;S(u.body,[[0,.2,.24],[.07,.26,.3],[.13,.14,.18]],1,-.22,.46,0,theme.moss);P(u.body,.3,.05,.31,0,.36,0,0x4a3428,true,0,0,.5);hold(u,g=>mace(g,"club"));return m},
 goblin:()=>{const m=theme.bones?skeleton({weapon:"bow",style:"hood",shirt:0x3a2f5c}):makeHuman({skin:theme.flesh,hair:0x2a3a22,shirt:0x2f4a30,pants:0x39402f,shoe:0x2b2433,style:"hood",glow:0x8dff7a,weapon:"bow"});if(!theme.bones)for(const k of[-1,1])carve(m.userData.head,[[0,-.06],[k*.2,.06],[k*.25,.12],[k*.05,.08],[0,.07]],.05,k*.23,.2,.02,theme.flesh,{plane:"xy"});return m},
 toad:()=>toad(.92,0x7aa84a,0xd8dca0),
 bigtoad:()=>toad(1.62,0x4f7a3a,0xc8c88a,{more(r,u,s){for(const[x,y,z,h]of[[-.12,.42,-.1,.12],[.1,.4,-.2,.09],[.2,.34,-.06,.07]]){P(r,.05*s,h*s,.05*s,x*s,(y+h/2)*s,z*s,0xe6dcc0);S(r,[[0,.17,.17],[.03,.18,.18],[.08,.08,.08]],s,x,y+h,z,0xc8503a)}
  u.tongue=joint(r,0,.27*s,.3*s);const t=P(u.tongue,.16,.07,1,0,0,.5,0xf07a94);S(u.tongue,[[0,.16,.16],[.08,.26,.26],[.16,.14,.14]],1,0,-.08,1.02,0xf07a94);u.tongue.visible=false}}),
 cap:()=>person("mire","zombie",u=>{u.head.children.slice(-6).forEach(o=>{if(o.position.y>.4)o.visible=false});const c=u.cap_=joint(u.head,0,.34,0);S(c,[[0,.76,.72],[.05,.84,.8],[.16,.74,.7],[.28,.46,.44],[.34,.18,.18]],1,0,0,0,0xc8503a);S(c,[[-.03,.5,.48],[.02,.72,.68]],1,0,0,0,0xe6dcc0,false);for(const[x,y,z,k]of[[-.2,.18,.22,.13],[.17,.22,.16,.1],[.02,.31,.05,.13],[-.24,.17,-.16,.12],[.24,.14,-.2,.12],[.03,.13,.37,.09]])P(c,k,.03,k,x,y,z,0xfbf2dc,false,z*1.2,0,-x*1.2)}),
 dart:()=>person("mire","archer",u=>{if(u.weapon)u.weapon.visible=false;hold(u,g=>{P(g,.07,.07,.62,0,.02,.26,0x8a7a4a);for(const z of[.1,.34])P(g,.09,.09,.04,0,.02,z,0x4a5a2a);P(g,.1,.1,.05,0,.02,.57,0xd8ff7a,false)});for(let i=0;i<5;i++)carve(u.body,[[-.07,0],[.07,0],[.05,-.2],[0,-.27],[-.05,-.2]],.02,-.2+i*.1,.46,-.17,i%2?0x5c8a3a:0x7aa04a,{plane:"xy"})}),
 fly:()=>drone(1.05),
 mask:()=>{const m=LAIR_FOES.small.mask(.86);m.userData.rig=m.children[0];return m},
 ward:()=>{const m=LAIR_FOES.small.mask(1.35,true),u=m.userData,r=u.rig=m.children[0];u.ring=joint(r,0,.62,0);for(let i=0;i<4;i++){const a=i*PI/2;u.ring.add(gem3(0xe0b0ff,.05,.14,.05,cos(a)*.62,0,sin(a)*.62))}return m},
 suit:()=>person("keep","zombie",u=>{u.arms[0].children.forEach(()=>0);const j=joint(u.arms[0],-.1,-.16-(u.E||0)*.5,.1);u.shieldj=j;carve(j,[[-.2,.24],[0,.29],[.2,.24],[.2,-.06],[.1,-.26],[0,-.34],[-.1,-.26],[-.2,-.06]],.06,0,0,.06,0x565862,{plane:"xy"});carve(j,[[-.13,.17],[.13,.17],[.13,-.04],[0,-.23],[-.13,-.04]],.03,0,0,.095,0x5a2378,{plane:"xy",line:false});for(const k of[-1,1])L(j,.08,.04,.02,k*.055,.06,.12,0xe0a0ff);hold(u,g=>mace(g,"sword"));for(const k of[-1,1])P(u.head,.08,.2,.08,k*.24,.44,0,0x33343d,true,0,0,-k*.5)}),
 xbow:()=>{const m=LAIR_FOES.keep.archer(),u=m.userData;if(u.weapon)u.weapon.visible=false;hold(u,g=>{P(g,.08,.08,.62,0,.02,.2,0x7a6248);P(g,.62,.05,.07,0,.03,.44,0x565862);for(const k of[-1,1])P(g,.05,.05,.14,k*.29,.03,.38,0x565862,false,0,k*.5);L(g,.03,.03,.5,0,.075,.26,0xd58bff)});return m},
 blade:()=>blade(1.05),
 hound:()=>hound(1,1),twohead:()=>hound(1.65,2),
 smith:()=>person("deep","zombie",u=>{hold(u,g=>mace(g,"hammer"));P(u.body,.36,.3,.05,0,.32,.15,0x3a2420);L(u.body,.1,.05,.02,0,.34,.185,0xff8a3a)}),
 fire:()=>LAIR_FOES.deep.archer(),
 worm:()=>worm(1.1),
 wisp:(o)=>wisp(.98,o&&o.hot!==undefined?o.hot:luck()<.5),
 golem:()=>golem(1.3),
 berserk:()=>person("peak","zombie",u=>{hold(u,g=>mace(g,"axe"));P(u.body,.46,.06,.3,0,.34,0,0x4c5670)}),
 volley:()=>LAIR_FOES.peak.archer(),
 witch:()=>{const m=makeHuman({skin:0xc8def2,hair:0xeaf4ff,shirt:0x4a78b8,pants:0x3a5a94,shoe:0x2c3448,style:"long",glow:0x9fe4ff,eye:0x5fd0ff}),u=m.userData;if(u.wisp)u.wisp.visible=false;for(let i=0;i<5;i++){const g=gem3(i%2?0xd6f4ff:0x9fe4ff,.09,.34-.06*Math.abs(i-2),.09,(i-2)*.11,.5,.08-.03*Math.abs(i-2));g.rotation.z=-(i-2)*.22;u.head.add(g)}S(u.body,[[0,.6,.54],[.14,.48,.42],[.3,.36,.3]],1,0,.02,0,0x5a8ccc);S(u.body,[[0,.62,.56],[.04,.6,.54]],1,0,.02,0,0xf2f8ff);u.legs.forEach(l=>l.visible=false);
  hold(u,g=>{P(g,.05,.05,.8,0,0,.1,0x5a6a8a);const o=joint(g,0,0,.56);o.add(gem3(0xc8f6ff,.15,.24,.15));for(let i=0;i<3;i++){const c=gem3(0x9fe4ff,.05,.2,.05,cos(i*2.1)*.13,sin(i*2.1)*.13,-.04);c.rotation.x=PI/2;o.add(c)}});return m},
 // where the small ones come from
 nest:()=>rigged((r,u)=>{const k=theme.look||"ruins",[A,B,C]={ruins:[0x3f6a4a,0x6fdc6a,0x2f5853],mire:[0x4a5a34,0xb8ff8a,0x5a4430],keep:[0x3a3b46,0xc77dff,0x565862],deep:[0x3a282a,0xff8a3a,0xe0d6c0],peak:[0x8290a6,0x9fe4ff,0xf2f8ff]}[k];S(r,[[0,1.2,1.1],[.12,1.3,1.2],[.34,1,.94],[.52,.62,.58]],1,0,0,0,A);
  u.core=joint(r,0,.52,0);S(u.core,[[0,.44,.42],[.1,.56,.54],[.3,.5,.48],[.44,.26,.24]],1,0,-.08,0,B).material=gel(B,.8);L(u.core,.2,.24,.2,0,.14,0,0xffffff);
  for(let i=0;i<7;i++){const a=i*.9+.3,x=cos(a)*.55,z=sin(a)*.5;if(k==="deep")P(r,.09,.6,.09,x,.4,z,C,true,-sin(a)*-.5,0,cos(a)*.5);else if(k==="peak"){const g=gem3(i%2?0xd6f4ff:B,.08,.34+.12*(i%3),.08,x,.42,z);g.rotation.set(sin(a)*.5,0,-cos(a)*.5);r.add(g)}else if(k==="keep")P(r,.3,.34,.08,x,.3,z,i%2?C:0x5a2378,true,sin(a)*.4,-a+PI/2,0);else{S(r,[[0,.2,.2],[.1,.28,.28],[.24,.16,.16]],1,x,.04,z,B).material=gel(B,.75);L(r,.08,.09,.08,x,.15,z,0xf4ffe0)}}})};
// a champion wears its rank
const crown=(m,y,s)=>{const g=joint(m,0,y,0);S(g,[[0,.34,.34],[.09,.38,.38]],s,0,0,0,0xffc857);for(let i=0;i<5;i++){const a=i*PI*2/5;const q=gem3(i?0xffc857:0xff5d7a,.07*s,.13*s,.06*s,cos(a)*.155*s,.15*s,sin(a)*.155*s);g.add(q)}m.userData.crown=g;return g};
return{BUILD,crown,gel,make:(k,o)=>BUILD[k](o),S,P,L}})();
