// Drinking and eating you can see: a quick bottle to the mouth and a shimmer in the potion's colour that runs up the body.
// It never holds you up. You keep walking, and a roll, a jump or an attack takes the hand back at once while the shimmer goes on.
"use strict";
window.SIP=(()=>{const T=THREE,{sin,cos,PI,max,min,random,exp}=Math,k01=v=>max(0,min(1,v)),sm=t=>{t=k01(t);return t*t*(3-2*t)};
const DUR=.92,UP=.17,DOWN=.66,GLOW=.6,SHINE_=.95;
const V=new T.Vector3(),M=new T.Vector3(),D=new T.Vector3(),Y=new T.Vector3(0,1,0),Q=new T.Quaternion(),Q0=new T.Quaternion(),P0=new T.Vector3();
let live=[],pool=[],tube=null;
// ---------- the shimmer: a band of light that climbs from the feet to over the head ----------
function shell(){tube=tube||(()=>{const g=new T.CylinderGeometry(.4,.46,1.25,28,1,true);g.translate(0,.62,0);g.userData.keep=true;return g})();
 const m=new T.Mesh(tube,new T.ShaderMaterial({uniforms:{k:{value:0},hue:{value:new T.Color()}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 vertexShader:"varying vec2 q;varying vec3 n,v;void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}",
 fragmentShader:`uniform float k;uniform vec3 hue;varying vec2 q;varying vec3 n,v;void main(){float d=q.y-(k*1.5-.2),band=d>0.?1.-smoothstep(0.,.07,d):exp(d*5.),x=fract(q.x*14.),s=smoothstep(.5,0.,abs(x-.5))*(.5+.5*sin(floor(q.x*14.)*2.4+k*5.)),rim=.45+.55*(1.-abs(dot(normalize(n),normalize(v))));
 gl_FragColor=vec4(mix(hue,vec3(1.),.4*band*band)*band*(.34+.5*s)*rim*(1.-smoothstep(.7,1.,k))*smoothstep(0.,.06,q.y)*(1.-smoothstep(.85,1.,q.y)),1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`}));m.renderOrder=3;return m}
// ---------- a mouthful ----------
function start(m,id){if(!m||!m.userData.arms||m.userData.critter)return;const old=live.find(s=>s.m===m);if(old)end(old);
 const u=m.userData,food=!!DRINKS[id].food,g=itemModel(id);g.scale.setScalar(food?.62:.72);g.visible=false;u.rig.add(g);
 // the free hand: the left one, unless a shield is strapped to it and the right one is empty
 const hand=u.shield&&!(u.weapon&&u.weapon.parent===u.arms[1])?1:0;
 u.act=null;u.rest=null;u.idle=0;live.push({m,u,g,id,food,hand,t:0,w:0,bit:0,off:false,hue:hueOf(id)})}
function hands(s){const{m,u}=s;if(u.act||u.air||m!==P.m&&s.q&&(s.q.roll>0||s.q.swing>0))return false;return m!==P.m||!(P.roll>0||P.swing>0||P.hit||task||climb||dying||win||P.sit)}
// claws on that hand draw in while it holds something
function blades(s,k){const h=s.u.mitts&&s.u.mitts[s.hand],b=h&&h.userData.blades;if(b)b.scale.y=(s.u.ext||1)*(1-k)+.1*k}
function end(s){if(s.g){blades(s,0);if(s.g.parent)s.g.parent.remove(s.g);s.g=null}if(s.light){if(s.light.parent)s.light.parent.remove(s.light);pool.push(s.light);s.light=null}s.over=true}
function pose(s,dt){const{u,g,hand,food}=s,k=hand?1:-1,t=s.t;if(!s.off&&(!hands(s)||hand&&u.weapon&&u.weapon.parent!==u.body))s.off=true; // a hand that reaches for its weapon lets go
 const want=s.off||t>=DUR?0:1;s.w=s.off?max(0,s.w-dt*14):want?min(1,s.w+dt*9):max(0,s.w-dt*9);if(s.w<=0&&(s.off||t>=DUR)){blades(s,0);g.parent&&g.parent.remove(g);s.g=null;return}
 // up from the hip, at the mouth, and away again
 const up=sm(t/UP)*(1-sm((t-DOWN)/(DUR-DOWN))),gulp=food?max(0,sin((t-UP)*PI*4.6)):sin((t-UP)*PI*5)*.5+.5,at=t>UP&&t<DOWN?1:0,w=sm(s.w),h=u.head;
 const tip=food?0:up*(.55+.45*k01((t-UP)/.4));
 M.copy(u.mouth.position).setZ(u.mouth.position.z+.02);if(food)M.z+=.05-.03*gulp*at;M.applyQuaternion(h.quaternion).add(h.position);
 // the way from the bottom of the bottle to its neck
 D.set(-k*.5,food?.15:.5-tip*.75,-.8).normalize();const n=food?.1:.145;V.copy(M).addScaledVector(D,-n);if(!food)V.y+=.008*gulp*at;
 P0.set(k*.36,.3,.2);V.lerpVectors(P0,V,up);if(food)Q.setFromEuler(E.set(.2,k*.5,k*.25));else{Q.setFromUnitVectors(Y,D);Q.slerp(Q0.identity(),1-up)}
 g.visible=w>.15;g.position.copy(V);g.quaternion.copy(Q);const sc=(food?.62*(1-.35*k01((t-UP)/.45)):.72)*(t>DUR-.14?max(.01,(DUR-t)/.14):1)*sm(t/.09);g.scale.setScalar(max(.01,sc));
 // the hand holds it low and from its own side
 const a=u.arms[hand];Q0.copy(a.quaternion);P0.copy(a.position);const big=u.mitts?.11:0;blades(s,w);DEEDS.reach(u,hand,V.x+k*(.05+big*.7),V.y-.035-big,V.z+.02-big*.6);a.quaternion.slerp(Q0,1-w);a.position.lerp(P0,1-w);
 const l=up*w;h.rotation.x+=((food?.06*gulp*at:-.3*tip)-h.rotation.x)*l;h.rotation.y*=1-l*.8;h.rotation.z*=1-l*.6;
 if(food&&at&&s.bit<2&&t>UP+.1+s.bit*.2){s.bit++;V.copy(M).applyMatrix4(u.rig.matrixWorld);world.worldToLocal(V);for(let i=0;i<4;i++)FLECK.bit(i%2?s.hue:0xfff4e0,V.x,V.y,V.z,.03+random()*.02,(random()-.5)*1.2,.6+random()*.8,(random()-.5)*1.2,.35,9)}}
const E=new T.Euler();
function shimmer(s,dt){if(s.t<(s.food?.45:GLOW)){return}const k=(s.t-(s.food?.45:GLOW))/SHINE_;if(!s.light){if(s.food||calm)s.light=null;else{const l=s.light=pool.pop()||shell();l.material.uniforms.hue.value.setHex(s.hue);s.m.add(l)}if(!s.joy){s.joy=true;FACE.joy(s.m,.7)}}
 if(s.light){s.light.material.uniforms.k.value=k01(k);s.light.position.y=s.u.rig.position.y}
 if(!calm&&!s.food&&k<.7&&(s.fl=(s.fl||0)-dt)<0){s.fl=.045;const a=s.t*9+random(),p=s.m.position,r=.34+random()*.1;FLECK.bit(random()<.35?0xffffff:s.hue,p.x+sin(a)*r,p.y+.12+k*1.1,p.z+cos(a)*r,.028+random()*.026,sin(a+1.6)*.5,.7+random()*.6,cos(a+1.6)*.5,.5+random()*.25,0)}
 if(k>=1)s.over=true}
// after every pose of the frame is done
function tick(dt){if(net)for(const q of net.peers.values())if(q.sip&&performance.now()>=q.sip.at){const id=q.sip.id;q.sip=null;if(q.m&&q.m.visible){start(q.m,id);const s=live[live.length-1];if(s&&s.m===q.m)s.q=q;SFX.play("drink",{x:q.m.position.x,z:q.m.position.z,vol:.45})}}
 if(!live.length)return;for(const s of live){if(titled||!s.m.parent||!s.m.userData.rig){end(s);continue}s.t+=dt;if(s.g)pose(s,dt);shimmer(s,dt);if(s.over&&!s.g||s.t>3)end(s);else s.over=false}
 live=live.filter(s=>!s.over)}
// others nearby see it too. It travels like an emote, which a game from before this does not know and leaves alone
const tell_=id=>{if(net&&net.id)tell(net,JSON.stringify({t:"s",s:{em:"sip:"+id}}))};
function heard(q,k){const id=k.slice(4);if(!Object.hasOwn(DRINKS,id))return;q.sip={id,at:performance.now()+(q.lag||0)+70}}
return{go:id=>{start(P.m,id);tell_(id)},start,tick,heard,shell,busy:m=>live.some(s=>s.m===m&&s.g),_:()=>live}})();
