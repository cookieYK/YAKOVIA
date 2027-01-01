// What sets one weapon apart from the next: its shape, what it leaves in the air, and what you see when it lands. A better one always looks it.
// Everything here is a few pooled shapes and the shared bits of FLECK, so a fight costs no more than it did
"use strict";
window.ARSENAL=(()=>{const T=THREE,{sin,cos,PI,random,min,max,pow,abs}=Math;
const ICE=0x9fe6ff,ICED=0x4fb4e8,EMBER=0xff8a3c,VIOLET=0xc77dff;
const HUES={bow4:0x7ce06a,staff3:0xd8ff7a,sword5:0xff7a2a,crossbow3:0x8fe0ff,sword4:0xa24dff,fella2:0x9be05a,claw3:0xff9a2e,sword:0xffe0b0,sword2:0x6fc4ff,sword3:0xb06cff,bow:0xfff0cc,bow2:0x8fe8ff,bow3:0xff8a3c,crossbow:0xfff0cc,crossbow2:0xff9a3c,staff:0xb78bff,staff2:0x5ff5e0};
const tier=id=>id&&/[2-5]$/.test(id)?id==="bow4"?1:Math.min(2,+id.slice(-1)-1):0;
// ---------- swords ----------
// A short leaf of bronze. No light in it: that is for what comes after
function leaf(w,A,K,wrap){const h=(r,z,c,l)=>{sculpt(w,r,0,0,z,c,l).rotation.x=PI/2};h([[-.075,.052,.05],[-.045,.06,.056],[-.015,.05,.048],[.015,.06,.056],[.045,.05,.048],[.09,.056,.052]],0,wrap);h([[0,.04,.036],[.018,.105,.05],[.045,.105,.05],[.062,.05,.04]],-.128,A);
 carve(w,mirror([[0,.7],[.04,.62],[.078,.5],[.084,.42],[.066,.3],[.05,.2],[.056,.13],[0,.13]]),.044,0,0,0,A,{bevel:.015});carve(w,mirror([[0,.6],[.013,.5],[.018,.4],[.013,.15],[0,.14]]),.054,0,0,0,K,{line:false,bevel:.006});
 carve(w,strip([[-.12,.122],[0,.105],[.12,.122]],.052,.052,8),.07,0,0,0,K);for(const k of[-1,1])part(w,.056,.07,.056,k*.125,0,.124,A,false).rotation.y=.785}
// A long knight's blade: bright edges round a dark middle, runes down it, and a guard like a pair of wings
function knight(w,A,K,L,glow,wrap){const h=(r,z,c,l)=>{sculpt(w,r,0,0,z,c,l).rotation.x=PI/2};h([[-.09,.05,.048],[-.03,.062,.058],[.03,.052,.05],[.1,.058,.054]],0,wrap);h([[0,.05,.05],[.02,.098,.092],[.06,.08,.076],[.075,.04,.04]],-.155,K);h([[-.012,.07,.066],[.012,.07,.066]],-.085,0xffc857,false);part(w,.045,.045,.03,0,0,-.158,glow,false).rotation.z=.785;
 carve(w,mirror([[0,.93],[.042,.82],[.074,.71],[.078,.33],[.066,.28],[.102,.235],[.06,.185],[.05,.13],[0,.13]]),.044,0,0,0,L,{bevel:.017});carve(w,mirror([[0,.79],[.036,.69],[.04,.25],[0,.2]]),.05,0,0,0,K,{line:false,bevel:.005});
 carve(w,mirror([[0,.74],[.011,.68],[.011,.22],[0,.2]]),.056,0,0,0,glow,{line:false,bevel:.003});for(const z of[.36,.48,.6])carve(w,mirror([[0,z+.036],[.026,z],[0,z-.036]]),.056,0,0,0,glow,{line:false,bevel:.003});
 for(const k of[-1,1]){carve(w,strip([[0,.115],[k*.1,.1],[k*.18,.13],[k*.235,.235]],.082,.014),.068,0,0,0,A);carve(w,strip([[k*.03,.082],[k*.11,.062],[k*.175,.078]],.04,.01,8),.056,0,0,0,K)}
 part(w,.085,.082,.085,0,0,.118,0xffc857).rotation.y=.785;part(w,.048,.094,.048,0,0,.118,glow,false).rotation.y=.785}
// A slab of a blade that broke long ago: four dark pieces, and the light between them is all that holds it together
function broken(w){const D=0x17102a,E=0x352a58,G=0x9a3dff,B=0xe6ccff,h=(r,z,c,l)=>{sculpt(w,r,0,0,z,c,l).rotation.x=PI/2};h([[-.11,.05,.048],[-.04,.062,.058],[.03,.052,.05],[.1,.058,.054]],0,0x6a3a2c);h([[0,.05,.05],[.025,.09,.085],[.06,.07,.066]],-.17,E);
 carve(w,[[-.135,.14],[.145,.14],[.17,.6],[.185,.86],[.145,.95],[.18,1.03],[-.02,.98],[-.145,.88]],.056,0,0,0,G,{line:false,bevel:.006});
 for(const q of[[[-.12,.15],[.135,.15],[.145,.345],[.02,.4],[-.125,.36]],[[-.13,.39],[.02,.432],[.148,.378],[.153,.57],[0,.628],[-.135,.575]],[[-.136,.607],[0,.66],[.155,.602],[.162,.775],[.03,.825],[-.14,.78]],[[-.14,.812],[.03,.858],[.165,.808],[.128,.91],[.2,1.1],[-.02,1.02],[-.125,.92]]])carve(w,q.map(([x,z])=>[x*1.3,z]),.085,0,0,0,D,{bevel:.016});
 // signs cut into each piece
 for(const[x,z,k]of[[.01,.265,1],[.005,.51,-1],[.01,.73,1],[.005,.93,-1]]){carve(w,strip([[x-.07*k,z-.035],[x-.01*k,z+.03],[x+.02*k,z-.02],[x+.08*k,z+.035]],.032,.014,10),.1,0,0,0,G,{line:false,bevel:.003});carve(w,strip([[x+.03*k,z-.05],[x+.085*k,z-.03]],.024,.014,4),.1,0,0,0,B,{line:false,bevel:.003})}
 for(const k of[-1,1])carve(w,[[k*.05,.085],[k*.17,.075],[k*.215,.15],[k*.16,.165],[k*.05,.16]],.1,0,0,0,E);part(w,.075,.108,.075,0,0,.122,G,false).rotation.y=.785;
 drifts(w,[[D,[.034,.03,.07],.29,.02,.5],[G,[.018,.018,.045],-.25,-.01,.66,1.7],[D,[.026,.024,.055],-.26,.01,.9,3.1],[G,[.016,.016,.04],.3,0,.84,4.4]])}
// pieces that broke off long ago and never fell
const drifts=(w,list)=>{w.userData.drift=list.map(([c,s,x,y,z,k])=>{const m=gem3(c,...s,x,y,z);w.add(m);return{m,x,y,z,k:k||0}})};
// ---------- the rest of the better ones ----------
function frostBow(W,k){for(const[a,b,c,h,s]of[[.035,.1,.012,.2,.115],[-.012,.215,-.05,.31,.095],[-.075,.335,-.125,.4,.06]])carve(W,[[a,k*b],[a+s,k*(b+.085)],[c,k*h]],.036,0,0,0,ICE,{plane:"zy",bevel:.012});
 carve(W,strip([[.02,k*.1],[-.02,k*.2],[-.09,k*.32],[-.135,k*.39]],.018,.008,10),.068,0,0,0,0xe8fbff,{plane:"zy",line:false,bevel:.003})}
function siege(w,W,Z,A,K,L){for(const k of[-1,1])carve(w,strip([[k*.03,Z-.1],[k*W*.42,Z-.1],[k*W*.7,Z-.155]],.06,.024,10),.056,0,-.012,0,A);
 // a keg of powder slung under the stock, banded, with fire showing through
 const keg=(r,z,c,l)=>{sculpt(w,r,0,-.082,z,c,l).rotation.x=PI/2};keg([[-.085,.075,.075],[-.06,.1,.1],[.06,.1,.1],[.085,.075,.075]],.21,0x5a3424);for(const z of[.155,.265])keg([[-.012,.112,.112],[.012,.112,.112]],z,0xffc857,false);keg([[-.014,.106,.106],[.014,.106,.106]],.21,EMBER,false);
 for(const k of[-1,1])carve(w,[[.4,.045],[.45,.015],[.4,-.02],[.3,-.02],[.3,.045]],.024,k*.045,.006,0,L,{plane:"zy"})}
function crown(w,glow){for(let i=0;i<3;i++){const a=i*2.094+.5,p=carve(w,[[.07,.0],[.13,.075],[.145,.2],[.105,.13],[.055,.045]],.03,0,.57,0,0xffc857,{plane:"xy",bevel:.008});p.rotation.y=a}
 drifts(w,[[glow,[.035,.07,.035],.2,.66,0],[glow,[.028,.056,.028],-.18,.82,.05,2.1],[0xc77dff,[.03,.06,.03],0,.74,-.2,4.2]]);w.userData.orbit=1}
// a slow drift about where they hang
function idle(w,t){const u=w.userData;if(!u.drift)return;u.drift.forEach((d,i)=>{if(u.orbit){const a=t*.9+i*2.094,r=.215;d.m.position.set(sin(a)*r,d.y+sin(t*1.7+i*2)*.03,cos(a)*r)}else d.m.position.set(d.x+sin(t*1.3+d.k)*.012*Math.sign(d.x||1),d.y,d.z+sin(t*1.9+d.k*2)*.022);d.m.rotation.y=t*1.4+i})}
// ---------- a flash: four points and a heart, always facing you ----------
let starG=null,ringG=null;const spare={star:[],ring:[]},live=[];
const glowing=()=>new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false});
function star(x,y,z,hue,size=1,dur=.16,turn=random()*1.5){if(!starG){const v=[];for(let i=0;i<8;i++){const a=i*PI/4,l=i%2?.36:1,w=.1;v.push(0,0,0,sin(a-w*(i%2?2:1))*l*.3,cos(a-w*(i%2?2:1))*l*.3,0,sin(a)*l,cos(a)*l,0,0,0,0,sin(a)*l,cos(a)*l,0,sin(a+w*(i%2?2:1))*l*.3,cos(a+w*(i%2?2:1))*l*.3,0)}starG=new T.BufferGeometry();starG.setAttribute("position",new T.Float32BufferAttribute(v,3))}
 const o=spare.star.pop()||(()=>{const g=new T.Group(),a=new T.Mesh(starG,glowing()),b=new T.Mesh(starG,glowing());b.scale.setScalar(.55);b.position.z=.01;a.renderOrder=b.renderOrder=8;g.add(a,b);return{m:g,a,b}})();o.k="star";o.t=0;o.dur=dur;o.size=size;o.a.material.color.setHex(hue);o.m.position.set(x,y,z);o.turn=turn;world.add(o.m);live.push(o)}
// a thin hoop thrown forward out of the bow
function hoop(x,y,z,aim,hue,size=1,dur=.2){ringG=ringG||new T.RingGeometry(.8,1,24);const o=spare.ring.pop()||(()=>{const m=new T.Mesh(ringG,glowing());m.renderOrder=7;return{m}})();o.k="ring";o.t=0;o.dur=dur;o.size=size;o.aim=aim;o.m.material.color.setHex(hue);o.m.position.set(x,y,z);o.m.rotation.set(0,aim,0);world.add(o.m);live.push(o)}
function tick(dt){for(let i=live.length;i--;){const o=live[i];o.t+=dt;const k=o.t/o.dur;if(k>=1||o.m.parent!==world){if(o.m.parent)o.m.parent.remove(o.m);live.splice(i,1);spare[o.k].push(o);continue}
  if(o.k==="star"){const g=1-pow(1-min(1,k*3),2);o.m.quaternion.copy(cam.quaternion);o.m.rotateZ(o.turn+k*.5);o.m.scale.setScalar(o.size*(.3+.7*g)*(1-k*k*.55));o.a.material.opacity=.85*(1-k*k);o.b.material.opacity=1-k}
  else{const s=o.size*(.25+.75*(1-pow(1-k,3)));o.m.scale.set(s,s,s);o.m.position.x+=sin(o.aim)*dt*2.4;o.m.position.z+=cos(o.aim)*dt*2.4;o.m.material.opacity=.7*(1-k)*(1-k)}}}
function clear(){for(const o of live){if(o.m.parent)o.m.parent.remove(o.m);spare[o.k].push(o)}live.length=0}
const bits=(n,cs,x,y,z,s,v,up,life,aim,spread=6.3,g=15)=>{for(let i=0;i<n;i++){const a=(aim??0)+(random()-.5)*spread,q=v*(.5+random()*.8);FLECK.bit(cs[i%cs.length],x,y,z,s*(.7+random()*.6),sin(a)*q,up*(.3+random()),cos(a)*q,life*(.7+random()*.6),g)}};
// ---------- letting fly ----------
function loose(id,x,z,aim,big){const X=x+sin(aim)*.18,Z=z+cos(aim)*.18,Y=.56,s=big?1.5:1;
 if(id==="bow2"){hoop(X,Y,Z,aim,ICE,.36*s,.24);star(X,Y,Z,ICE,.34*s,.13);bits(5,[0xffffff,ICE,ICED],X,Y,Z,.05,1.6,1,.3,aim,2.2,6)}
 else if(id==="bow3"){hoop(X,Y,Z,aim,EMBER,.4*s,.2);star(X,Y,Z,0xffb050,.46*s,.14);bits(7,[0xffe08a,EMBER,0xd84a1a],X,Y,Z,.055,1.8,1.4,.36,aim,1.8,-2)}
 else if(id==="crossbow2"){star(X+sin(aim)*.15,Y,Z+cos(aim)*.15,0xffb050,.62*s,.13);for(let i=0;i<3;i++)FLECK.puff(0x6a6070,X,Y,Z,.13+random()*.08,sin(aim+(i-1)*.7)*1.1,.5,cos(aim+(i-1)*.7)*1.1,.38);bits(5,[0xffe08a,EMBER],X,Y,Z,.045,3,1,.25,aim,.9,8)}
 else if(id==="crossbow"){FLECK.puff(0xcfc4ae,X,Y,Z,.1*s,sin(aim)*.7,.3,cos(aim)*.7,.24)}
 else if(id==="bow"){FLECK.puff(0xf4ecd8,X,Y,Z,.07*s,sin(aim)*.9,.2,cos(aim)*.9,.18)}}
// ---------- landing ----------
function land(id,x,z,dx,dz){const a=Math.atan2(dx,dz),X=x-sin(a)*.2,Z=z-cos(a)*.2,Y=.58;
 if(id==="bow"||id==="crossbow"){star(X,Y,Z,0xfff0cc,id==="bow"?.3:.38,.1);bits(4,[0xe9d2a8,0x9c6b3f],X,Y,Z,.05,1.7,2,.36,a+PI,2.4)}
 else if(id==="bow2"){star(X,Y,Z,ICE,.6,.17,0);bits(6,[0xffffff,ICE,ICED],X,Y,Z,.075,2,2.4,.42,a+PI,3)}
 else if(id==="bow3"){star(X,Y,Z,0xffb050,.66,.17);bits(6,[0xffe08a,EMBER,0xd84a1a],X,Y,Z,.06,1.7,2,.45,a+PI,3.4,-1)}
 else if(id==="crossbow2"){star(X,Y,Z,0xffc070,.85,.17);for(let i=0;i<3;i++)FLECK.puff(i?0x574e5e:0x8a7c80,X,Y,Z,.16+random()*.1,(random()-.5)*1.4,.7+random()*.5,(random()-.5)*1.4,.5)}}
// a blade: the plain one only cuts, the second rings, the third tears
function cut(id,x,y,z,move,aim){const t=tier(id);if(!t){star(x,y,z,0xffe9c8,.36,.09);return}
 if(t===1){star(x,y,z,0x9fd8ff,move==="slam"?1.05:.72,.16);bits(3,[0xffffff,0xbfe4ff],x,y,z,.045,3.4,1.4,.24,aim,1.6,10)}
 else{star(x,y,z,id==="sword5"?HUES[id]:VIOLET,move==="slam"?1.3:.9,.2);for(let i=0;i<4;i++)FLECK.puff(id==="sword5"?i%2?0x5a3024:0xff8a3a:i%2?0x4a2a78:0x7d45c8,x+(random()-.5)*.3,y+(random()-.5)*.3,z+(random()-.5)*.3,.12+random()*.08,sin(aim)*.7+(random()-.5),.5+random()*.8,cos(aim)*.7+(random()-.5),.42)}}
return{HUES,tier,leaf,broken,knight,drifts,frostBow,siege,crown,idle,star,hoop,loose,land,cut,tick,clear,bits}})();
