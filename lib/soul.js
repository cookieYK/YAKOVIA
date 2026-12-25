// Infusion stones: what they are, what they do, and how armor looks with one inside.
// A stone goes into one piece of armor and stays there (gear.soul, by the piece's own key). It is paid for with soul dust, which every enemy leaves behind
"use strict";
window.SOUL=(()=>{const{min,max,floor,sin,cos,PI}=Math;
const TIER=["Common","Uncommon","Rare","Epic","Legendary","Mythical","Eternal"],HUE=["#b9b4c4","#6fdc8a","#5aa8ff","#b887ff","#ffc13d","#ff7fd0","#8ff5ff"];
// main, edge and accent colours, how smooth and how metallic, which pattern runs through it, and how its aura moves
const STONES={
 dust:{name:"Duststone",tier:0,c:[0xa9a294,0x5e584e,0xe6dcc0],r:.95,m:0,kind:0,air:0,look:"Pale, weathered stone"},
 frost:{name:"Frostium",tier:1,c:[0x7cc4ee,0x2f6fae,0xe8fbff],r:.22,m:.15,kind:1,air:1,look:"Blue ice with frost on top"},
 cinder:{name:"Cindralite",tier:1,c:[0x35191a,0x170c10,0xff8a3a],r:.8,m:0,kind:2,air:2,look:"Charred red with embers in the cracks"},
 drake:{name:"Drakonite",tier:2,c:[0xa81f2c,0x4a0d18,0xffb04a],r:.34,m:.3,kind:3,air:2,look:"Crimson dragon scales"},
 obsid:{name:"Obscurite",tier:2,c:[0x1b1a24,0x07070c,0xc9d6ff],r:.08,m:.55,kind:4,air:3,look:"Black volcanic glass"},
 nether:{name:"Netherium",tier:3,c:[0x1c1230,0x0c0716,0xc06bff],r:.45,m:.2,kind:5,air:2,look:"Black with moving purple veins"},
 celest:{name:"Celestium",tier:4,c:[0xded6c6,0xd0962e,0xffe9a0],r:.28,m:.12,kind:6,air:3,look:"White and gold, glowing softly"},
 chrono:{name:"Chronovite",tier:5,c:[0xaab3c8,0x5c6180,0xf4f6ff],r:.16,m:.6,kind:7,air:4,look:"Silver with a rainbow sliding over it"},
 infin:{name:"Infinitite",tier:6,c:[0x120c34,0xe9d9ff,0xffffff],r:.3,m:.1,kind:8,air:5,look:"A night sky, stars slowly drifting"}};
const IDS=Object.keys(STONES);
// ---------- the look ----------
const MAIN={},EDGE=new Set([0x3a2a22]),KEEP=new Set([0x15111c]);let ready=false;
function palettes(){ready=true;for(const k in PLATE){MAIN[k]=PLATE[k].A;EDGE.add(PLATE[k].K)}MAIN.leather=HIDE.A;MAIN.wizard=CLOTH.A;MAIN.crystal=CUT.A;MAIN.ash=ASH.B;for(const c of[HIDE.K,CLOTH.K,CUT.K,ASH.K,ASH.G])EDGE.add(c)}
const NOISE=`float h31(vec3 p){p=fract(p*vec3(.1031,.1130,.1370));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n31(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float vein(vec3 p,float w){float a=abs(n31(p)*2.-1.),b=abs(n31(p*2.1+7.)*2.-1.);return smoothstep(w,0.,a)*.9+smoothstep(w*.8,0.,b)*.45;}`;
// each: col is the colour of the surface, emi what it gives off. p: place on the armor, n: which way it faces, fr: 1 at the outline, T: time
const FX=[
 `float g=n31(p*24.),q=n31(p*9.);col*=.72+.5*g;col=mix(col,ac*.8,smoothstep(.3,.95,n.y)*.55);col*=1.-.55*vein(p*8.,.09);`,
 `float f=smoothstep(.1,.85,n.y+(n31(p*16.)-.5)*1.1);col*=.75+.5*n31(p*6.);col=mix(col,ac,f*.9);col=mix(col,vec3(1.),vein(p*7.,.05)*.5);vec3 c=floor(p*46.);float s=step(.965,h31(c));emi+=ac*s*pow(.5+.5*sin(T*2.4+h31(c+3.)*40.),6.)*1.2+co*.12+ac*fr*.35;`,
 `float a=vein(p*7.5,.13),b=.55+.45*sin(T*1.7+n31(p*3.)*9.);col*=.6+.7*n31(p*20.);emi+=mix(ac*vec3(.9,.35,.2),ac*1.25,a)*a*b*1.5+ac*vec3(1.,.4,.2)*fr*.35;`,
 `vec2 u=abs(n.z)>abs(n.x)?p.xy:p.zy;u*=vec2(15.,17.);float row=floor(u.y);u.x+=mod(row,2.)*.5;vec2 f=fract(u)-vec2(.5,1.);float d=length(f*vec2(1.,.92)),e=smoothstep(.62,.5,abs(d-.02));float k=smoothstep(.16,.62,d);col*=mix(1.35,.38,k);col+=ac*.22*smoothstep(.3,.0,length(f+vec2(0.,.42)));emi+=ac*vec3(1.,.45,.25)*fr*.6;`,
 `float a=abs(sin((n31(p*4.)*7.+p.y*9.)));col+=ac*.2*smoothstep(.12,.0,a);vec3 sh=.5+.5*cos(6.283*(fr*1.1+n31(p*2.5)*.7+vec3(.62,.72,.95)));emi+=sh*vec3(.35,.3,.75)*(.05+.5*fr);col=mix(col,ac*.32,smoothstep(.62,.95,n31(p*5.+n*2.))*.5);emi+=ac*(pow(fr,1.6)*.28);`,
 `vec3 q=p+vec3(0.,-T*.05,0.);float a=vein(q*6.5+n31(p*5.+T*.1)*.9,.12);float b=.65+.35*sin(T*1.3+p.y*8.);emi+=ac*a*b*1.35+ac*fr*.55+ac*.07*n31(q*5.);`,
 `col*=.93+.12*n31(p*7.);col=mix(col,vec3(1.,.8,.36),vein(p*4.5,.045)*.85);emi+=ac*(.05+.05*sin(T*1.4+p.y*6.))+ac*fr*.55;`,
 `float a=dot(n,vec3(.5,.8,.3))*1.1+fr*1.3+n31(p*4.)*.8+T*.16;vec3 rb=.5+.5*cos(6.283*(a+vec3(0.,.33,.67)));float s=smoothstep(.25,.9,n31(p*3.+vec3(0.,T*.15,0.)));rb=mix(vec3(dot(rb,vec3(.33))),rb,.62);col=mix(col,rb*1.05,.16+.3*s);emi+=rb*(.03+.4*fr)+vec3(1.)*pow(max(0.,sin(p.y*5.+p.x*3.-T*1.5)),24.)*.35;`,
 `vec3 q=p+vec3(T*.012,T*.02,0.);float a=n31(q*4.5),b=n31(q*9.+4.);col=mix(col,vec3(.36,.12,.62),smoothstep(.35,.8,a)*.8);col=mix(col,vec3(.08,.42,.72),smoothstep(.5,.9,b)*.6);emi+=col*.55;
  for(int i=0;i<2;i++){float z=i==0?34.:58.;vec3 c=floor(q*z),f=fract(q*z)-.5;float h=h31(c+float(i)*9.);emi+=vec3(.95,.92,1.)*step(i==0?.93:.9,h)*smoothstep(.42,.05,length(f))*(.45+.55*sin(T*(1.+h*2.)+h*90.))*1.5;}emi+=vec3(.55,.8,1.)*pow(fr,1.3)*.9;`];
const col3=c=>new THREE.Color(c);
// role: 0 the plates, 1 the edges, 2 crests, gems and stitching
function skin(id,role,base,ref){const S=STONES[id],b=col3(base),a=col3(ref),lum=c=>c.r*.3+c.g*.59+c.b*.11,k=role?1:max(.72,min(1.4,Math.pow(lum(b)/max(.02,lum(a)),.55))),key="soul"+id+role+"/"+floor(k*10);
 return mat(key,()=>{const c=col3(S.c[role]).multiplyScalar(role?1:k),glow=role===2&&S.tier>0;const m=new THREE.MeshStandardMaterial({color:c,roughness:role===1?min(.7,S.r+.1):S.r,metalness:S.m,envMap:S.r<.5?env():null,envMapIntensity:S.r<.2?1.1:.7,emissive:glow?S.c[2]:0,emissiveIntensity:glow?.55:0});
  const u={T:LOOK.time,soulA:{value:col3(S.c[2])},rimC:LOOK.rimC,rimK:LOOK.rimK};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader="varying vec3 sP,sN;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n sP=position;sN=normal;");
   s.fragmentShader="varying vec3 sP,sN;uniform float T;uniform vec3 soulA,rimC;uniform float rimK;\n"+NOISE+"\n"+s.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
 {float up=dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz),fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.2);totalEmissiveRadiance+=rimC*rimK*(fr*(.2+.4*clamp(up+.5,0.,1.)));
  vec3 p=sP,n=normalize(sN),co=diffuseColor.rgb,col=co,ac=soulA,emi=vec3(0.);${role===2?"":FX[S.kind]}${role===1&&S.tier>2?"emi+=ac*(.12+.1*sin(T*1.6+p.y*7.));":""}
  diffuseColor.rgb=col;totalEmissiveRadiance+=emi*${role===1?".5":"1."};}`)};
  m.customProgramCacheKey=()=>"soul"+S.kind+"/"+role+(S.tier>2);return m})}
// While a piece is being built, dye says which stone is in it. part() and cutStone() ask here for their material
let dye=null,set="",hair=-1,glow=-1;
const at=(slot,o)=>{const id=o&&o.souls&&o.souls[slot];dye=id&&STONES[id]?id:null;if(dye){if(!ready)palettes();set=o["a"+slot];hair=o.hair;glow=o.glow}return true};
const stain=c=>{if(!dye||KEEP.has(c)||c===hair)return null;const A=MAIN[set]||0x808080,M=set==="crystal"?[CUT.A,CUT.D,CUT.L]:set==="ash"?[ASH.A,ASH.B]:set in PLATE?[PLATE[set].A,PLATE[set].L]:[A];return skin(dye,M.includes(c)?0:EDGE.has(c)?1:2,c,A)};
// ---------- four of a kind: the air round you joins in ----------
// one draw for the motes, one for the light on the ground. air: 0 dust drifting down, 1 snow, 2 embers rising, 3 slow sparks, 4 a ring of shards, 5 stars in orbit
let motes=null,pool=null;const auraM={};
function aura(g,id){const S=STONES[id];if(!motes){const n=26,v=new Float32Array(n*3),q=new Float32Array(n*4);let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<n*4;i++)q[i]=R();motes=new THREE.BufferGeometry();motes.setAttribute("position",new THREE.BufferAttribute(v,3));motes.setAttribute("q",new THREE.BufferAttribute(q,4));motes.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.7,0),1.6);pool=new THREE.PlaneGeometry(2,2)}
 const M=auraM[id]||(auraM[id]=(()=>{const c=col3(id==="dust"?0xd8ccb0:id==="infin"?0xa8c8ff:id==="obsid"?0x9fb0ff:S.c[2]),base={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false};
  const P=new THREE.ShaderMaterial({...base,uniforms:{T:LOOK.time,c:{value:c},air:{value:S.air},k:{value:.55+S.tier*.09}},vertexShader:`attribute vec4 q;uniform float T,air;varying float a;varying float w;void main(){float s=q.w*6.283,r=.34+q.x*.34,t=fract(T*(.16+q.z*.14)+q.y);vec3 p;w=q.z;a=sin(t*3.1416);
    if(air<.5)p=vec3(cos(s+t)*r,1.15*(1.-t),sin(s+t)*r);else if(air<1.5)p=vec3(cos(s+t*2.)*r+.06*sin(T+s),1.5*(1.-t),sin(s+t*2.)*r);else if(air<2.5)p=vec3(cos(s+t*2.6)*r*(1.-t*.35),1.55*t,sin(s+t*2.6)*r*(1.-t*.35));else if(air<3.5){p=vec3(cos(s)*r*1.15,.15+1.2*q.y+.06*sin(T*.9+s*3.),sin(s)*r*1.15);a=pow(.5+.5*sin(T*(1.+q.z)+s*5.),4.);}
    else{float h=air<4.5?.75+.05*sin(T+s*2.):.2+1.15*q.y,g=s+T*(air<4.5?.9:.35+.5*q.z);p=vec3(cos(g)*(air<4.5?.62:r*1.25),h,sin(g)*(air<4.5?.62:r*1.25));a=.55+.45*sin(T*2.+s*7.);}
    vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=projectionMatrix[1][1]*(14.+q.z*20.)*${"1."}/max(.5,-m.z)*(air>4.?1.15:1.);}`,
   fragmentShader:`uniform vec3 c;uniform float k,air,T;varying float a,w;void main(){vec2 u=gl_PointCoord-.5;float d=air<1.5?length(u):abs(u.x)+abs(u.y);float v=smoothstep(.5,.0,d);v=v*v*.7+smoothstep(.2,.1,d)*.6;vec3 h=air>3.5&&air<4.5?.55+.45*cos(6.283*(w+T*.1+vec3(0.,.33,.67))):c;gl_FragColor=vec4(h*v*a*k,1.);}`});
  const F=new THREE.ShaderMaterial({...base,uniforms:{T:LOOK.time,c:{value:c},k:{value:.13+S.tier*.035}},vertexShader:"varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform vec3 c;uniform float k,T;varying vec2 q;void main(){float d=length(q),v=max(0.,1.-d);v=v*v*(3.-2.*v)+.35*smoothstep(.06,.0,abs(d-.62-.03*sin(T*1.6)));gl_FragColor=vec4(c*v*k*(.9+.1*sin(T*2.1)),1.);}"});return[P,F]})());
 const m=new THREE.Points(motes,M[0]),f=new THREE.Mesh(pool,M[1]);m.frustumCulled=f.frustumCulled=false;m.renderOrder=f.renderOrder=3;f.rotation.x=-PI/2;f.position.y=.025;f.scale.setScalar(.78);const a=new THREE.Group();a.add(m,f);a.userData.aura=true;g.add(a);return a}
const four=o=>{const s=o.souls;if(!s)return null;const a=s.chest;return a&&["hat","chest","pants","boots"].every(k=>s[k]===a)?a:null};
// what someone is wearing, as makeHuman wants it
const wornSouls=g=>{const w=g.worn||{},s=g.soul;if(!s)return undefined;let o;for(const k of["hat","chest","pants","boots"]){const id=w[k]&&s[w[k]+"_"+k];if(id&&STONES[id])(o=o||{})[k]=id}return o};
// what the lists show: a piece with a stone in it gets a picture of its own
const plain={},drawn={};let last={};
function dress(ic,rig){const s=gear.soul||{},l=[];for(const k of new Set([...Object.keys(s),...Object.keys(last)]))if(s[k]!==last[k])l.push(k);if(!l.length)return ic;last={...s};let r=null;
 for(const k of l){const i=k.lastIndexOf("_"),a=k.slice(0,i),b=k.slice(i+1),id="gear:"+a+":"+b;if(!ic[id]||!SETS[a])continue;if(!plain[id])plain[id]=ic[id];const st=s[k];if(!st||!STONES[st]){ic[id]=plain[id];continue}const key=id+st;if(!drawn[key]){r=r||rig();drawn[key]=r.snap(gearModel(a,b,st))}ic[id]=drawn[key]}if(r)r.end();return ic}
return{TIER,HUE,STONES,IDS,at,stain,skin,dress,aura,four,wornSouls}})();
