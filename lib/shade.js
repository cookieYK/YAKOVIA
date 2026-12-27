// Shadows. Close by they are drawn sharp every frame; all around you, as far as the draw distance reaches, a wider and softer set takes over with no edge between the two
"use strict";
window.SHADE=(()=>{const{ceil,max,hypot,round}=Math,T=THREE,C=T.ShaderChunk,S="directionalLightShadow",NEAR=10,far_=new T.DirectionalLight(0,0);
let sun=null,wide=0,wait=0,where=null,cx=1e9,cz=1e9;const x_=new T.Vector3(),y_=new T.Vector3(),z_=new T.Vector3(),UP=new T.Vector3(0,1,0),kept=[new T.Vector3(),new T.Vector3()];
// the wide set hangs on a second light that gives no light of its own: where the sharp set ends, the first light looks there instead
C.shadowmap_pars_fragment+=`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2
float shadeEdge(vec4 c){vec2 q=abs(c.xy/c.w-.5)*2.;return max(q.x,q.y);}
float sunShade(){float e=shadeEdge(vDirectionalShadowCoord[0]),w=smoothstep(.82,.98,e),s=1.;
 if(w<1.)s=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
 if(w>0.){float o=smoothstep(.86,1.,shadeEdge(vDirectionalShadowCoord[1])),f=1.;if(o<1.)f=mix(getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]),1.,o);s=mix(s,f,w);}return s;}
#endif
`;
{const a=C.lights_fragment_begin,i=a.indexOf("DirectionalLight directionalLight;"),b=a.slice(i),use="getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )",line=b.split("\n").find(l=>l.includes(use)),go="directionalLight = directionalLights[ i ];",end="RE_Direct( directLight, geometry, material, reflectedLight );";
 C.lights_fragment_begin=a.slice(0,i)+b.replace(line,`#if NUM_DIR_LIGHT_SHADOWS == 2\n${line.replace(use,"sunShade()")}\n#else\n${line}\n#endif`).replace(go,"#if NUM_DIR_LIGHT_SHADOWS != 2 || UNROLLED_LOOP_INDEX != 1\n"+go).replace(end,end+"\n#endif")}
function size(l,r,px){const s=l.shadow,c=s.camera;if(s.mapSize.x!==px){s.mapSize.set(px,px);if(s.map){s.map.dispose();s.map=null}}c.left=c.bottom=-r;c.right=c.top=r;c.updateProjectionMatrix()}
function begin(scene,l){sun=l;l.castShadow=true;l.shadow.bias=-.0015;size(l,NEAR,1024);far_.castShadow=true;far_.shadow.autoUpdate=false;far_.shadow.camera.near=1;far_.shadow.camera.far=200;far_.shadow.bias=-.0038;scene.add(l,l.target,far_,far_.target)}
// a shadow map moves in whole dots, or every edge would crawl as you walk
function snap(l,p,d,r,back){const s=2*r/l.shadow.mapSize.x;z_.copy(d).normalize();x_.crossVectors(UP,z_).normalize();y_.crossVectors(z_,x_);const a=x_.dot(p),b=y_.dot(p),c=z_.dot(p);
 l.target.position.set(0,0,0).addScaledVector(x_,round(a/s)*s).addScaledVector(y_,round(b/s)*s).addScaledVector(z_,c);l.position.copy(l.target.position).addScaledVector(z_,back)}
const reach=()=>titled?30:lobby?lobby.lands?DRAW[draw]+9:20:24;
// ---------- the shade of clouds ----------
// It drifts over everything outdoors in the same pass as the shadows: no texture and no extra draw. Where the pattern is and how strong it is travels in two numbers the soft shadow filter leaves unused
const TILE=46;let cloud=0,cu=0,cv=0,ca=0,cb=0;const wrap=v=>v-Math.floor(v);
C.shadowmap_pars_fragment+=`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2
float cloudShade(){float a=directionalLightShadows[0].shadowRadius,b=directionalLightShadows[1].shadowRadius,k=floor(a);if(k<1.)return 1.;
 vec2 p=(vec2(a-k,fract(b))+(vDirectionalShadowCoord[1].xy-.5)*floor(b)/${TILE}.)*6.28318;
 float v=sin(p.x+1.5*sin(p.y+.6))+sin(2.*p.y+1.3*sin(p.x+2.))+.45*sin(3.*p.x-2.*p.y+1.4*sin(2.*p.y))+.2*sin(7.*p.y+4.*p.x);
 return 1.-k*.01*smoothstep(.35,1.25,v);}
#endif
`;
C.shadowmask_pars_fragment=C.shadowmask_pars_fragment.replace(/return shadow;(?![\s\S]*return shadow;)/,`
 #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2
 shadow*=cloudShade();
 #endif
 return shadow;`);
C.lights_fragment_begin=C.lights_fragment_begin.replace(/directLight\.color \*= .*sunShade\(\).*/,m=>m.replace("sunShade()","sunShade()*cloudShade()"));
function clouds(k,dt){cloud=k;cu=wrap(cu+dt*.9/TILE);cv=wrap(cv+dt*.35/TILE)}
function pack(){if(!sun)return;sun.shadow.radius=Math.round(cloud*46)+Math.min(.999,wrap(ca/TILE+cu));far_.shadow.radius=Math.round(2*wide)+Math.min(.999,wrap(cb/TILE+cv))}
const d_=new T.Vector3(),p_=new T.Vector3();
function aim(dt){if(!sun)return;kept[0].copy(sun.position);kept[1].copy(sun.target.position);p_.copy(sun.target.position);d_.subVectors(sun.position,p_);snap(sun,p_,d_,NEAR,d_.length());
 const r=reach(),at=lobby||cur;if(r!==wide){wide=r;size(far_,r,r>60?3072:r>30?2048:1024);where=null}
 if((wait-=dt)<0||at!==where||camSnap||hypot(p_.x-cx,p_.z-cz)>1.5){wait=.1;where=at;cx=p_.x;cz=p_.z;snap(far_,p_,d_,r,90);far_.shadow.needsUpdate=true;const s=2*r/far_.shadow.mapSize.x;ca=round(x_.dot(p_)/s)*s;cb=round(y_.dot(p_)/s)*s}pack()}
function done(){if(sun){sun.position.copy(kept[0]);sun.target.position.copy(kept[1])}}
return{begin,aim,done,clouds,again(){where=null},far:far_}})();
