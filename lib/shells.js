// Seashells: they wash up all along the beach, and a full bag of them makes a set of armor that goes with every weapon
"use strict";
const SHELL={A:0xf19c84,D:0xcf6a5c,K:0xffefd8,T:0x1f6675,S:0x144754};
// a scallop, seen from the front: narrow at the hinge, with a round lobe at the end of every rib
const fanPts=(r,n)=>{const p=[[r*.16,-r*.5],[-r*.16,-r*.5],[-r*.2,-r*.34]],a0=-1.32,st=2.64/n;for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=a0+(i+j/3)*st,q=r*(.94+.1*Math.sin(j/3*Math.PI))*(1-.1*Math.abs(a));p.push([+(Math.sin(a)*q).toFixed(4),+(Math.cos(a)*q-r*.18).toFixed(4)])}p.push([r*.2,-r*.34]);return p};
// a rib is so thin that nobody sees its corners, so it is a plain box and not a rounded one: a ninth of the work to draw
const shellRibs={};function shellRib(to,w,h,d,x,y,z){const k=[w,h,d].map(v=>v.toFixed(4)).join(),m=part(to,.1,.1,.1,x,y,z,SHELL.K,false);if(!shellRibs[k]){shellRibs[k]=new THREE.BoxGeometry(w,h,d);shellRibs[k].deleteAttribute("uv")}m.geometry=shellRibs[k];return m}
function shellFan(to,r,x,y,z,c,o={}){const g=joint(to,x,y,z),n=o.n||7,t=o.t||.05;carve(g,fanPts(r,n),t,0,0,0,c,{plane:"xy"});carve(g,fanPts(r*.8,n),t,0,-r*.02,t*.3,o.c||SHELL.D,{plane:"xy",line:false});if(n>5)carve(g,fanPts(r*.62,n),t,0,-r*.05,t*.55,c,{plane:"xy",line:false});
 if(o.back)carve(g,fanPts(r*.8,n),t,0,-r*.02,-t*.3,o.c||SHELL.D,{plane:"xy",line:false});
 // ribs run out from the hinge
 for(let i=1;i<n;i++){const a=-1.32+i*2.64/n,l=r*(1.12-.1*Math.abs(a)),h=joint(g,0,-r*.34,t*.62);h.rotation.z=-a*.86;shellRib(h,r*.05,l*.86,t*.9,0,l*.5,0);if(o.back)shellRib(h,r*.05,l*.86,t*.9,0,l*.5,-t*1.24)}
 carve(g,[[-r*.24,-r*.52],[r*.24,-r*.52],[r*.17,-r*.3],[-r*.17,-r*.3]],t*1.5,0,0,t*.2,SHELL.K,{plane:"xy"});return g}
function shellGear(o,body,head,arms,legs,glow){const E=o.E||0,{A,D,K,T,S}=SHELL,Q="shell";
 if(o.achest===Q&&SOUL.at("chest",o)){
  sculpt(body,[[.178,.51,.42],[.24,.472,.375],[.325,.425,.32],[.41,.445,.335],[.485,.465,.35],[.54,.435,.325],[.575,.32,.27]],0,0,0,T);sculpt(body,[[.169,.522,.432],[.193,.516,.424]],0,0,0,K,false);sculpt(body,[[.302,.44,.336],[.336,.44,.336]],0,0,0,S,false);sculpt(body,[[.56,.35,.3],[.588,.32,.27]],0,0,0,K,false);
  // an amulet hangs where the big shell sits, so only one of the two is there
  if(!AMULET.has(o.aamulet)){shellFan(body,.165,0,.45,.17,A);const q=part(body,.05,.05,.04,0,.318,.18,0xfffaf2,false);q.rotation.z=.785}
  arms.forEach((a,i)=>{const k=i?1:-1;sculpt(a,[[-.205-E,.13,.16],[-.12-E/2,.142,.174],[-.03,.14,.17]],k*.02,0,0,T);sculpt(a,[[-.212-E,.142,.172],[-.186-E,.143,.173]],k*.02,0,0,K,false);FIT.pad(a,k,A,K,true);
   const f=shellFan(a,.135,k*.137,.0,0,A,{n:5,t:.04});f.rotation.order="YXZ";f.rotation.set(-.2,k*Math.PI/2,Math.PI)});}
 if(o.apants===Q&&SOUL.at("pants",o)){sculpt(body,[[.176,.42,.325],[.21,.44,.34],[.262,.42,.31]],0,0,0,T);for(const l of legs)FIT.leg(l,o,T,K);if(!WORN[o.achest])FIT.belt(body,o,S,K)}
 if(o.aboots===Q&&SOUL.at("boots",o))for(const l of legs){sculpt(l,[[-.218,.2,.286,.026],[-.175,.196,.276,.024],[-.14,.182,.21,0],[-.085,.188,.212,-.004]],0,0,0,T);sculpt(l,[[-.224,.208,.294,.026],[-.204,.209,.295,.026]],0,0,0,K,false);sculpt(l,[[-.1,.198,.222,-.004],[-.078,.2,.224,-.004]],0,0,0,K,false);sculpt(l,[[-.2,.19,.12,.115],[-.168,.182,.11,.112],[-.146,.12,.07,.1]],0,0,0,A)}
 if(o.ahat===Q&&SOUL.at("hat",o)){ // a round cap with a rim of pearls, and a big scallop that stands up behind it
  sculpt(head,[[.315,.63,.56,-.01],[.4,.66,.59,-.01],[.49,.62,.55,-.01],[.555,.47,.42,-.01],[.59,.24,.22,-.01]],0,0,0,T);sculpt(head,[[.305,.67,.6,-.01],[.352,.685,.615,-.01]],0,0,0,K);
  const f=shellFan(head,.31,0,.61,-.05,A,{n:9,t:.07,back:1});f.rotation.x=-.16;for(const k of[-1,1]){const e=shellFan(head,.115,k*.325,.25,-.01,A,{n:5,t:.04});e.rotation.order="YXZ";e.rotation.set(0,k*Math.PI/2,Math.PI)}
  part(head,.075,.075,.05,0,.345,.3,0xfffaf2).rotation.z=.785}}
// ---------- on the beach ----------
window.SHELLS=(()=>{const LOOKS=["fan","horn","fan"];
// where they lie: loose groups on the wet sand and a little way up. Its own dice, so that nothing else in the wilds moves
function strew(x0,z0,put){const R=seeded(Math.abs(Math.imul(Math.round(x0)+4099,48271)^Math.imul(Math.round(z0)+8209,69621))%2147483000+7);let n=0;for(let i=0;i<26&&n<4;i++){const x=x0+.6+R()*(SQ-1.2),z=z0+.6+R()*(SQ-1.2),c=SHORE.at(x,z),k=1.45+R()*.5,q=R();if(c<.2||c>6.5||q>(c<3.4?.5:.26))continue;if(put(x,z,k))n++}}
const lay=(x,z,k,R)=>NATURE.set("shell",LOOKS[R()*3|0],x,z,k,R()*6.283,R()*4|0,{y:.015});
return{strew,lay}})();
