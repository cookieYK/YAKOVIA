"use strict";
// The hardest dungeons' own gear: crystal armor from Frostfire Peak, ashen robes from the Howling Deep.
// ---------- crystal: every plate is one cut stone, so the faces are flat and the corners sharp ----------
const CUT={A:0x3fa3d2,D:0x2a64ab,K:0x43288c,L:0x9fe6f6,V:0xa873f5};
const facets=new Map();
function facetGeo(rings,grow,n){const key=JSON.stringify(rings)+grow+"/"+n;if(facets.has(key))return facets.get(key);const v=[],R=rings.map(([y,w,d,z=0,x=0],j)=>{const Y=y+(j===0?-grow:j===rings.length-1?grow:0),p=[];
  if(n===8){const a=w/2+grow,b=d/2+grow,c=Math.min(a,b)*.52;for(const[X,Z]of[[a,b-c],[a-c,b],[c-a,b],[-a,b-c],[-a,c-b],[c-a,-b],[a-c,-b],[a,c-b]])p.push([X+x,Y,Z+z])}else for(let i=0;i<n;i++){const t=i/n*6.2832+.3;p.push([Math.cos(t)*(w/2+grow)+x,Y,Math.sin(t)*(d/2+grow)+z])}return p}),tri=(a,b,c)=>v.push(...a,...b,...c);
 for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n,a=R[j][i],b=R[j][k],c=R[j+1][k],d=R[j+1][i];(i+j)%2?(tri(a,d,b),tri(b,d,c)):(tri(a,d,c),tri(a,c,b))}
 for(let i=1;i<n-1;i++){const B=R[0],T=R[R.length-1];tri(B[0],B[i],B[i+1]);tri(T[0],T[i+1],T[i])}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();facets.set(key,g);geos.set("facet"+key,g);return g}
const cutMat=c=>SOUL.stain(c)||mat("cut"+c,()=>LOOK.rim(new THREE.MeshStandardMaterial({color:c,roughness:.14,metalness:.3,envMap:env(),envMapIntensity:.75,emissive:c,emissiveIntensity:.1})));
function cutStone(to,rings,x,y,z,c,line=true,n=8){const m=part(to,.1,.1,.1,x,y,z,0xffffff,false);m.geometry=facetGeo(rings,0,n);m.material=cutMat(c);if(line)m.add(new THREE.Mesh(facetGeo(rings,.0085,n),ink));return m}
// a spike of crystal growing out of a plate. rx and rz lean it
const icicle=(to,h,w,x,y,z,c,rx=0,rz=0)=>{const m=cutStone(to,[[-.03,w*.8,w*.8],[h*.42,w,w],[h,.008,.008]],x,y,z,c,true,5);m.rotation.set(rx,0,rz);return m};
function crystalGear(o,body,head,arms,legs,glow){const E=o.E||0,{A,D,K,L,V}=CUT,S="crystal";
 if(o.achest===S&&SOUL.at("chest",o)){
  cutStone(body,[[.212,.49,.405],[.3,.415,.32],[.42,.46,.37,.006],[.5,.47,.36],[.575,.32,.27]],0,0,0,A);cutStone(body,[[.2,.504,.42],[.232,.492,.405]],0,0,0,K,false);cutStone(body,[[.558,.35,.3],[.588,.32,.27]],0,0,0,K,false);
  // a big cut gem on the chest, between two lighter plates
  for(const k of[-1,1]){const q=cutStone(body,[[-.075,.08,.03],[.02,.15,.05],[.075,.12,.03]],k*.115,.45,.18,D,false);q.rotation.z=k*.22}
  const g=cutStone(body,[[-.075,.01,.01],[0,.1,.07],[.055,.01,.01]],0,.415,.2,V,true,6);g.material=SOUL.stain(V)||mat("gemlit",()=>new THREE.MeshBasicMaterial({color:0xd3b0ff}));
  arms.forEach((a,i)=>{const k=i?1:-1;
   cutStone(a,[[-.208-E,.135,.168],[-.13-E,.15,.186],[-.05,.13,.16]],k*.024,0,0,A);cutStone(a,[[-.215-E,.146,.18],[-.19-E,.147,.181]],k*.024,0,0,K,false);
   const sm=!i&&FIT.hasShield(o),X=sm?.05:.1;cutStone(a,sm?[[-.075,.172,.235],[-.01,.19,.25],[.05,.14,.18],[.085,.06,.08]]:[[-.1,.232,.28],[-.02,.256,.31],[.055,.19,.236],[.105,.08,.1]],k*X,0,0,A);cutStone(a,sm?[[-.083,.182,.245],[-.058,.186,.249]]:[[-.111,.243,.291],[-.086,.25,.299]],k*X,0,0,K,false);
   // the spikes all lean away from the neck
   icicle(a,.19,.09,k*(X+.045),.05,0,L,0,-k*.75);icicle(a,.12,.066,k*(X+.03),.045,.085,V,.5,-k*.6);icicle(a,.12,.066,k*(X+.03),.045,-.085,D,-.5,-k*.6)})}
 if(o.apants===S&&SOUL.at("pants",o)){cutStone(body,[[.176,.42,.325],[.21,.44,.34],[.262,.41,.3]],0,0,0,D);if(!WORN[o.achest])FIT.belt(body,o,K,L);for(const l of legs){FIT.leg(l,o,A,K,cutStone);if(!WORN[o.aboots])cutStone(l,[[-.05,.02,.02],[0,.09,.05],[.045,.02,.02]],0,-.09,.1,L,false,6)}}
 if(o.aboots===S&&SOUL.at("boots",o))for(const l of legs){cutStone(l,[[-.218,.2,.29,.026],[-.17,.195,.27,.022],[-.13,.17,.2],[-.09,.19,.212,-.004]],0,0,0,A);cutStone(l,[[-.225,.21,.3,.026],[-.203,.211,.301,.026]],0,0,0,K,false);if(!o.skirt)icicle(l,.1,.06,0,-.165,.15,L,.95,0)}
 if(o.ahat===S&&SOUL.at("hat",o)){ // a helm cut from one block, dark behind the visor, with a crown of shards
  cutStone(head,[[.0,.44,.38],[.09,.56,.48],[.4,.62,.54],[.54,.46,.39],[.575,.3,.26]],0,0,-.005,A);cutStone(head,[[-.012,.455,.395],[.022,.49,.42]],0,0,-.005,K,false);
  part(head,.44,.115,.03,0,.215+V_,.254,K,false,.01);part(head,.41,.085,.03,0,.215+V_,.262,0x15111c,false,.006);
  for(const k of[-1,1]){const q=cutStone(head,[[-.085,.05,.03],[.0,.13,.05],[.07,.15,.03]],k*.13,.16,.243,D,false);q.rotation.z=k*.16}cutStone(head,[[-.1,.02,.02],[.0,.05,.05],[.13,.02,.02]],0,.44,.265,V,true,6);
  icicle(head,.3,.13,0,.55,-.02,L,-.12,0);for(const k of[-1,1]){icicle(head,.23,.11,k*.12,.53,-.02,A,-.12,-k*.32);icicle(head,.17,.095,k*.215,.47,-.03,V,-.12,-k*.68)}icicle(head,.2,.1,0,.51,-.17,D,-.75,0)}}
const V_=.115; // the visor sits as high as on the other helms
// ---------- ash: black cloth, burned at every hem, with white ash settled on it ----------
const ASH={A:0x25212b,B:0x35303d,K:0xece8ea,G:0xa9a3ad};
// torn points hanging all round a hem: rx and rz are half the width and depth, and every other one is dusted white
function tatters(to,n,rx,rz,y,h,z=0,lean=0,half=0){for(let i=0;i<n;i++){const a=(i+.5)/n*6.283;if(half&&Math.cos(a)*half<-.01)continue;const p=v=>Math.sign(v)*Math.pow(Math.abs(v),.62),w=rx*7.4/n,j=joint(to,p(Math.sin(a))*rx,y,z+p(Math.cos(a))*rz);j.rotation.set(0,Math.atan2(Math.sin(a)*rz,Math.cos(a)*rx),0);const q=joint(j,0,0,0),d=h*[1,.72,1.12,.8][i%4];q.rotation.x=-lean;
  carve(q,[[-w/2,.02],[w/2,.02],[w*.36,-d*.5],[w*.05,-d],[-w*.3,-d*.6]],.018,0,0,0,i%2?ASH.A:ASH.B,{plane:"xy"});carve(q,[[w*.36,-d*.5],[w*.05,-d-.006],[-w*.3,-d*.6],[-.02*w,-d*.72]],.022,0,0,0,ASH.K,{plane:"xy",line:false,bevel:.003})}}
const flecks=(to,list)=>{for(const[x,y,z,s,r]of list)part(to,s,s*.55,.01,x,y,z,s>.024?ASH.K:ASH.G,false).rotation.z=r};
function ashGear(o,body,head,arms,legs,glow){const E=o.E||0,{A,B,K,G}=ASH,S="ash";
 if(o.achest===S&&SOUL.at("chest",o)){
  sculpt(body,[[.18,.515,.42],[.26,.462,.365],[.335,.42,.32],[.42,.44,.335],[.49,.46,.35],[.54,.43,.33],[.58,.34,.29]],0,0,0,A);
  sculpt(body,[[.262,.476,.362],[.31,.45,.34]],0,0,0,K,false);part(body,.09,.075,.03,0,.286,.182,A).rotation.z=.785;part(body,.045,.045,.03,0,.286,.196,glow,false).rotation.z=.785;
  // crossed over in front, white along the fold
  for(const k of[-1,1]){const f=part(body,.024,.25,.014,k*.052,.435,.174,k>0?K:G,false);f.rotation.z=-k*.42}
  // a torn shoulder cape with a tall collar
  sculpt(body,[[.475,.62,.47],[.52,.56,.42],[.57,.4,.33],[.59,.36,.3]],0,0,0,B);tatters(body,14,.312,.238,.49,.115,0,.3);sculpt(body,[[.572,.4,.335],[.6,.4,.335]],0,0,-.004,K,false);
  flecks(body,[[-.12,.36,.166,.022,.4],[.13,.33,.168,.018,.9],[.15,.4,.165,.026,.2],[-.15,.42,.166,.018,1.2],[-.1,.36,-.166,.026,.6],[.09,.33,-.17,.02,.2],[.14,.4,-.164,.024,1]]);
  arms.forEach((a,i)=>{const k=i?1:-1;sculpt(a,[[-.2-E,.225,.28,.014],[-.12-E/2,.175,.215,.006],[-.04,.15,.18],[.03,.13,.15],[.055,.07,.08]],k*.034,0,0,A);sculpt(a,[[-.212-E,.238,.293,.014],[-.182-E,.233,.288,.014]],k*.034,0,0,K,false);sculpt(a,[[-.135-E/2,.186,.228,.007],[-.122-E/2,.183,.223,.007]],k*.034,0,0,G,false);flecks(a,[[k*.02,-.09-E/2,.108,.02,.5],[-k*.03,-.155-E,.128,.024,1]])})}
 if(o.apants===S&&SOUL.at("pants",o)){const f=FIT.skirt(body,o,[[[[.075,.695,.68,.006],[.1,.675,.66,.006],[.128,.62,.59,.006],[.155,.52,.465,.006],[.185,.435,.355],[.262,.4,.3]],A],[[[.096,.687,.671,.006],[.112,.663,.644,.006]],G,false]]);tatters(f,16,.345,.337,-.1,.09,.006,.1);
  carve(f,[[-.075,.0],[.075,.0],[.064,-.16],[0,-.2],[-.064,-.16]],.018,0,.025,.224,B,{plane:"xy"}).rotation.x=-.83;for(const t of[.105,.145])part(f,.09,.014,.02,0,.025-t*.675,.23+t*.738,K,false).rotation.x=-.83;if(!o.empty)for(const l of legs)FIT.leg(l,o,B)}
 if(o.aboots===S&&SOUL.at("boots",o))for(const l of legs){sculpt(l,[[-.218,.198,.284,.026],[-.175,.194,.276,.026],[-.14,.178,.204,0],[-.085,.184,.208,-.004]],0,0,0,A);sculpt(l,[[-.225,.206,.292,.026],[-.206,.207,.293,.026]],0,0,0,G,false);for(const y of[-.135,-.1])sculpt(l,[[y-.008,.192,.216,-.002],[y+.006,.193,.217,-.002]],0,0,0,K,false);part(l,.1,.03,.03,0,-.15,.135,K,false)}
 if(o.ahat===S&&SOUL.at("hat",o)){ // a deep cowl, white round the face, drawn out to a long bent point behind
  sculpt(head,[[-.62,.03,.03,-.2],[-.54,.13,.12,-.14],[-.44,.25,.24,-.09],[-.32,.44,.42,-.03],[-.2,.57,.52,-.006],[-.03,.64,.575],[.1,.635,.575],[.18,.6,.545]],0,.268,0,A).rotation.x=Math.PI/2;
  carve(head,roundRect(.62,.56,.2,.268,8),.07,0,0,.195,B,{plane:"xy",hole:roundRect(.485,.43,.15,.222,8),bevel:.026});carve(head,roundRect(.545,.49,.18,.243,8),.026,0,0,.236,K,{plane:"xy",hole:roundRect(.485,.43,.155,.224,8),bevel:.006,line:false});
  carve(head,[[-.08,.0],[0,-.1],[.08,.0],[.05,.045],[-.05,.045]],.04,0,.545,.215,B,{plane:"xy"});part(head,.04,.04,.03,0,.525,.243,glow,false).rotation.z=.785;
  sculpt(head,[[-.05,.56,.5],[.015,.61,.54],[.06,.5,.44]],0,0,-.012,B);sculpt(head,[[-.06,.57,.51],[-.036,.582,.522]],0,0,-.012,K,false);tatters(head,14,.292,.262,.025,.1,-.012,.22);flecks(head,[[-.17,.51,.236,.026,.3],[.2,.48,.236,.02,.9],[.24,.36,.236,.024,1.3]]);
  for(const[x,y,z,s]of[[-.33,.3,-.02,.028],[.325,.4,-.1,.022],[-.32,.2,-.14,.02],[.33,.22,-.06,.026]])part(head,.01,s*.6,s,x,y,z,K,false)}}
// ---------- the Howler: a bow of black bone from the Howling Deep ----------
const HOUND={bone:0x2c2228,edge:0x5a4348,fire:0xff8a3a,hot:0xffd27a};
function howler(w,limbs){const{bone,edge,fire,hot}=HOUND;
 for(const k of[-1,1]){const W=limbs[k>0?1:0];carve(W,strip([[.0,k*.03],[.004,k*.14],[-.05,k*.27],[-.14,k*.365],[-.165,k*.43],[-.115,k*.5]],.092,.026,18),.066,0,0,0,bone,{plane:"zy",bevel:.013});
  // embers showing through a crack, and three fangs down the front
  carve(W,strip([[.026,k*.09],[.02,k*.18],[-.04,k*.29],[-.11,k*.36]],.02,.008,12),.074,0,0,0,fire,{plane:"zy",line:false,bevel:.003});
  for(const[z,y,s]of[[.045,.12,.075],[.03,.21,.062],[-.02,.3,.05]])carve(W,[[z-.012,k*(y-.03)],[z+s,k*(y+.03)],[z-.022,k*(y+.032)]],.034,0,0,0,0xf0e2cc,{plane:"zy"});
  carve(W,strip([[-.158,k*.405],[-.15,k*.45],[-.112,k*.503]],.05,.034,6),.076,0,0,0,edge,{plane:"zy",line:false,bevel:.01})}
 // a hound's head at the grip, looking where you aim
 sculpt(w,[[-.1,.066,.08],[-.05,.074,.088],[.05,.074,.088],[.1,.066,.08]],0,0,0,0x5a2a22);part(w,.1,.09,.08,0,0,.065,bone);part(w,.064,.05,.07,0,-.014,.125,edge);part(w,.03,.018,.014,0,.002,.162,0x120c10,false);
 for(const k of[-1,1]){part(w,.03,.05,.03,k*.036,.06,.05,bone).rotation.z=-k*.25;w.add(cube(.02,.014,.012,k*.026,.02,.107,hot,1))}for(const y of[-.082,.082])sculpt(w,[[-.01,.086,.1],[.01,.086,.1]],0,y,0,0xffc857,false)}
// a hound made of fire, for the bow's spell. It faces +z
function fireHound(){const m=new THREE.Group(),g=new THREE.Group();m.add(g);const F=0xff7a2a,H=0xffc25a,b=(w,h,d,x,y,z,c)=>{const q=cube(w,h,d,x,y,z,c,1);g.add(q);return q};
 b(.2,.18,.34,0,0,-.08,F);b(.22,.2,.2,0,.12,.17,F);b(.12,.09,.13,0,.08,.31,H);b(.03,.03,.02,0,.11,.38,0x3a1410);for(const k of[-1,1]){b(.05,.1,.05,k*.075,.26,.13,H);b(.035,.03,.02,k*.055,.16,.275,0xffffff)}
 const legs=[[-.07,.06],[.07,.06],[-.07,-.2],[.07,-.2]].map(([x,z])=>b(.05,.17,.05,x,-.15,z,F));const t=b(.05,.05,.2,0,.09,-.32,H);t.rotation.x=.6;g.add(gem3(F,.24,.22,.5,0,.02,-.05,.3));m.userData={motes:0xff9a3c,legs,run:0};return m}
// ---------- what it takes to put something on: a level in the skill the piece belongs to ----------
const TIER_LEVEL=[0,1,15,30];
const tierIs=id=>id.startsWith("weapon:")?valOf(id)==="bow4"?2:Math.min(3,+(/[2-5]$/.exec(valOf(id))||[1])[0]):["cape","amulet"].includes(slotOf(id))?1:SETS[valOf(id)].tier||1;
// armor for every style goes by whichever of the three you are best at
const bestSkill=()=>["melee","range","magic"].reduce((a,k)=>xp[k]>xp[a]?k:a),anyStyle=id=>!id.startsWith("weapon:")&&(SETS[valOf(id)]||{}).style==="any",skillsFor=id=>anyStyle(id)?SKILL.melee+", "+SKILL.range+" or "+SKILL.magic:SKILL[skillIs(id)];
const skillIs=id=>id.startsWith("weapon:")?STYLE[valOf(id)]:["cape","amulet"].includes(slotOf(id))?null:SETS[valOf(id)].style==="any"?bestSkill():SETS[valOf(id)].style;
const levelFor=id=>isGear(id)?TIER_LEVEL[tierIs(id)]:1,canWear=id=>levelFor(id)<2||levelOf(xp[skillIs(id)])>=levelFor(id);
const wearNeeds=id=>canWear(id)?"":"Needs "+skillsFor(id)+" "+levelFor(id)+". You are "+levelOf(xp[skillIs(id)])+".";
const gearAbout=id=>{const n=wearNeeds(id),t=id.startsWith("weapon:")?trains(id).trim():statOf(slotOf(id),valOf(id))+(id==="gear:santa:hat"?" with any weapon":"")+"."+INFUSE.gearSay(id);return n?n+" "+t:t};
// said when something is too much for you. The page that is open shows it in place of its hint
let tooMuch=null;
function tooHard(id){tooMuch={id,at:Date.now()};SFX.play("no",{vol:.6});if($("bag").hidden&&$("vault").hidden)say(nameOf(id)+": "+wearNeeds(id));return false}
const justRefused=()=>tooMuch&&Date.now()-tooMuch.at<600?tooMuch.id:null;
const levelTag=(e,id)=>{if(id&&isGear(id)&&!canWear(id)){e.classList.add("locked");e.dataset.lv=levelFor(id)}};
