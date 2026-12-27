// The look of the whole game in one place: how colours are finished, the sky, light round the edges of characters, and the glow of lamps.
"use strict";
window.LOOK=(()=>{const T=THREE,V=(...a)=>new T.Vector3(...a);
// ---------- the finish ----------
// Every surface goes through this last, so it costs almost nothing. Dull colours gain a little, loud ones are calmed, bright light rolls off softly instead of burning out,
// shadows lean cool and light leans warm. Glows are left out of the shadow lift, or their black edges would show
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }",`vec3 CustomToneMapping( vec3 c ) {
 c=max(c,vec3(0.))*toneMappingExposure;float l=dot(c,vec3(.299,.587,.114));
 c+=vec3(.012,.012,.034)*smoothstep(.0,.05,l)*(1.-smoothstep(.05,.4,l));
 c*=mix(vec3(.965,.99,1.07),vec3(1.05,1.,.94),smoothstep(.12,.8,l));
 vec3 h=max(c-.8,vec3(0.));c=min(c,vec3(.8))+.2*(1.-exp(-h/.2));
 c=mix(c,c*c*(3.-2.*c),.16);
 l=dot(c,vec3(.299,.587,.114));float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),s=(mx-mn)/max(mx,.001);
 return clamp(mix(vec3(l),c,1.+.3*(1.-s)*smoothstep(.04,.3,s)-.13*s*s*smoothstep(.35,.9,mx)),0.,1.);
}`);
// on a see-through picture a light adds colour and leaves the picture as see-through as it was. Otherwise its dark edges come out as black squares
const clearLights=r=>{const gl=r.getContext(),a=gl.getContextAttributes();if(!a||!a.alpha)return;const f=gl.blendFunc.bind(gl);gl.blendFunc=(s,d)=>d===gl.ONE?gl.blendFuncSeparate(s,d,gl.ZERO,gl.ONE):f(s,d)};
const finish=(r,e=1.2)=>{r.debug.checkShaderErrors=false; // asking after each one makes the game stop and wait for it
 clearLights(r);r.toneMapping=T.CustomToneMapping;r.toneMappingExposure=e;return r};
// ---------- the sky ----------
// A dome that never moves away. At eye level it is always the colour of the haze, so far ground melts into it wherever you are
const sky=()=>{const u={hor:{value:new T.Color()},top:{value:new T.Color()},glow:{value:new T.Color()},low:{value:new T.Color()},stars:{value:1},time:{value:0},sun:{value:V(-.55,0,-.84)},orb:{value:V(0,.4,-.9)},orbC:{value:new T.Color(1,1,1)},orbK:{value:0},orbS:{value:.05},warm:{value:0},warmC:{value:new T.Color(0xff8a4a)},cover:{value:.42},gloom:{value:0}};
 const m=new T.Mesh(new T.SphereGeometry(1,32,20),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,fog:false,toneMapped:false,
  vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}",
  fragmentShader:`uniform vec3 hor,top,glow,low,sun,orb,orbC;uniform float stars,time,orbK,orbS,warm,cover,gloom;uniform vec3 warmC;varying vec3 d;
   float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
   void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(hor,top,smoothstep(.02,.62,y));
    float s=max(dot(normalize(v.xz+1e-4),normalize(sun.xz)),0.);c+=glow*exp(-abs(y-.04)*4.)*(.3+.7*s*s)*smoothstep(-.06,.05,y);
    // low sun: warm bands lie along the horizon, strongest on its side, with a cool belt above them
    vec2 toSun=normalize(orb.xz+1e-4);float side=.5+.5*dot(normalize(v.xz+1e-4),toSun);if(warm>.01){float bend=.012*sin(atan(v.x,v.z)*5.)+.01*n2(vec2(atan(v.x,v.z)*4.,1.));float yy=y+bend;vec3 w1=mix(warmC,vec3(1.,.86,.55),.55),w2=warmC,w3=mix(warmC,vec3(.72,.36,.75),.6);
     vec3 b=mix(w1,w2,smoothstep(.02,.1,yy));b=mix(b,w3,smoothstep(.12,.26,yy));float k=(1.-smoothstep(.1,.46,yy))*smoothstep(-.05,.04,y)*(.25+.75*side*side);c=mix(c,b,k*warm*.72);}
    if(y>.015){float sunny=orbK*(1.-gloom);vec3 lit=mix(mix(hor,vec3(1.),.45),mix(warmC,vec3(1.,.9,.7),.45),warm*(.35+.65*side));float night=clamp(stars,0.,1.);lit=mix(lit,mix(hor,top,.3)*1.35+.03,night);
     // high up: thin streaks combed by the wind
     vec2 q=v.xz/(y+.3);float hi=n2(q*vec2(1.3,5.)+vec2(time*.012,0.))*.6+n2(q*vec2(3.4,13.)-vec2(time*.016,3.))*.4;c=mix(c,lit,smoothstep(.55,.9,hi)*.38*smoothstep(.05,.28,y)*(1.-gloom*.6));
     vec2 g=vec2(atan(v.x,v.z)*26.,y*44.),i=floor(g),f=fract(g)-.5;float r=h1(i);c+=vec3(.95,.92,1.)*stars*step(.86,r)*smoothstep(.16,.02,length(f-(vec2(h1(i+3.),h1(i+7.))-.5)*.6))*smoothstep(.12,.5,y)*(.55+.45*sin(time*(1.+r*3.)+r*40.));}
    // the sun or the moon, as square as everything else
    if(orbK>0.&&dot(v,orb)>.5){vec3 ox=normalize(cross(vec3(0.,1.,0.),orb)),oy=cross(orb,ox);vec2 p=vec2(dot(v,ox),dot(v,oy))/dot(v,orb);float m=max(abs(p.x),abs(p.y));vec2 b=floor(p/orbS*3.+.5);float dim=1.-.14*step(.72,h1(b+9.));c=mix(c,orbC*dim,orbK*(1.-smoothstep(orbS,orbS+.003,m)));c+=orbC*orbK*.2*exp(-max(0.,m-orbS)*11.);}
    if(y<0.){float k=smoothstep(.35,.98,-y);vec2 q=v.xz/(.3-y);float w=n2(q*3.+time*.03)*.6+n2(q*7.-time*.02)*.4;c=mix(c,low*(.72+.56*w),k);}
    gl_FragColor=vec4(c+(h1(gl_FragCoord.xy)-.5)/255.,1.);}`}));
 m.frustumCulled=false;m.renderOrder=9;m.userData.fixed=true;return{m,u}};
// ---------- light round the edge ----------
// characters and creatures catch the sky along their outline, so they stand clear of the ground behind them
const rimC={value:new T.Color(0xbfc8ff)},rimK={value:.62};
const rim=m=>{m.onBeforeCompile=s=>{s.uniforms.rimC=rimC;s.uniforms.rimK=rimK;s.fragmentShader="uniform vec3 rimC;uniform float rimK;\n"+s.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
 {float up=dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz),fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.2);totalEmissiveRadiance+=rimC*rimK*(fr*(.35+.65*clamp(up+.5,0.,1.))+.13*clamp(up,0.,1.));}`)};m.customProgramCacheKey=()=>"rim";return m};
// ---------- lamps ----------
// One draw for the soft balls of light round all the lamps of a place, and one for the light they throw on the ground, which brings out the colour of whatever it falls on.
// lamps: [x, y, z, colour, size, ground height, strength]. panes: lit windows, whose light falls on the ground in front of them: [x, z, which way they face, width, how high, colour, ground height]
// land(x, z): how high the ground is, where it is not flat
const time={value:0},night={value:1};let quad=null,glowMat=null,poolMat=null,sheet=null;const OUT="*(1.-smoothstep(fogNear,fogFar,dep))";
const glows=(list,panes=[],land=null)=>{if(!quad){quad=new T.PlaneGeometry(2,2);sheet=new T.PlaneGeometry(2,2);sheet.rotateX(-Math.PI/2);const u=()=>{const o=T.UniformsUtils.merge([T.UniformsLib.fog,{}]);o.time=time;o.night=night;return o},o={fog:true,transparent:true,depthWrite:false,toneMapped:false};
  glowMat=new T.ShaderMaterial({...o,uniforms:u(),blending:T.AdditiveBlending,
   vertexShader:`uniform float time;varying vec2 q;varying vec3 col;varying float dep;void main(){q=position.xy;vec3 at=vec3(instanceMatrix[3]);float r=instanceMatrix[0][0];
    float f=1.+.05*sin(time*7.+at.x*3.)+.04*sin(time*11.3+at.z*5.);col=instanceColor*f;vec4 p=modelViewMatrix*vec4(at,1.);p.xy+=position.xy*r;dep=-p.z;gl_Position=projectionMatrix*p;gl_Position.z-=.0006*gl_Position.w;}`,
   fragmentShader:`uniform float fogNear,fogFar,night;varying vec2 q;varying vec3 col;varying float dep;void main(){float d=length(q);if(d>1.)discard;float k=1.-d;k=k*k*k+.35*pow(k,9.);gl_FragColor=vec4(col*night*k${OUT},1.);}`});
  // twice the length of the upright side tells a window's patch from a lamp's pool
  // drawn just before the sky, so what falls past the edge of a floor is lost in the dark
  poolMat=new T.ShaderMaterial({...o,transparent:false,uniforms:u(),blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,
   vertexShader:`uniform float time,night;varying vec2 q;varying vec3 col;varying float dep,win;void main(){q=position.xz;vec3 at=vec3(instanceMatrix[3]);win=step(1.5,length(instanceMatrix[1].xyz));
    float f=win>.5?1.:1.+.05*sin(time*7.+at.x*3.)+.04*sin(time*11.3+at.z*5.);col=instanceColor*f*max(0.,night-.12);vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);dep=-p.z;gl_Position=night<.3?vec4(2.,2.,2.,1.):projectionMatrix*p;}`,
   fragmentShader:`uniform float fogNear,fogFar;varying vec2 q;varying vec3 col;varying float dep,win;void main(){float k;
    if(win>.5){float v=q.y*.5+.5,w=mix(.46,.98,v),x=abs(q.x);k=(1.-smoothstep(w-.2-.1*v,w,x))*pow(1.-v,1.25)*smoothstep(0.,.05,v)*1.25;float bar=.05+.05*v;k*=1.-.42*(1.-smoothstep(bar*.5,bar,x))*(1.-v);k*=1.-.4*(1.-smoothstep(.02,.05,abs(v-.34)));}
    else{float d=length(q);if(d>1.)discard;k=1.-d;k=k*k*(3.-2.*k);k=k*.8+.35*k*k*k;}
    if(k<.004)discard;gl_FragColor=vec4(col*k${OUT},1.);}`})}
 const m=new T.InstancedMesh(quad,glowMat,list.length),c=new T.Color(),M=new T.Matrix4(),low=list.map((l,i)=>[l,i]).filter(([l])=>(l[5]||0)>-20),pool=new T.InstancedMesh(sheet,poolMat,low.length+panes.length),Q=new T.Quaternion(),N=new T.Vector3(),UP=new T.Vector3(0,1,0),V=new T.Vector3(),S=new T.Vector3();
 // lights that fall on the same ground share it, so a row of lit windows is no brighter than a street lamp
 const spots=[...low.map(([[x,,z,,size=1,,k=1]])=>[x,z,size*2.7,k]),...panes.map(([x,z,a,,y])=>{const L=1.15+y*.5;return[x+Math.sin(a)*L,z+Math.cos(a)*L,L*1.1,.7]})],share=i=>{const[x,z,r]=spots[i];let s=1;for(let j=0;j<spots.length;j++)if(j!==i){const o=spots[j],d=Math.hypot(o[0]-x,o[1]-z)/((r+o[2])*.62);if(d<1)s+=(1-d)*o[3]}return 1/s};
 list.forEach(([x,y,z,col,size=1,,k=1],i)=>{m.setMatrixAt(i,M.makeScale(size*1.15,1,1).setPosition(x,y,z));m.setColorAt(i,c.setHex(col).multiplyScalar(.3*k))});
 low.forEach(([[x,y,z,col,size=1,floor=0,k=1],j],i)=>{let h=floor;Q.set(0,0,0,1);if(land){const e=.6;h=land(x,z);N.set(land(x-e,z)-land(x+e,z),2*e,land(x,z-e)-land(x,z+e)).normalize();Q.setFromUnitVectors(UP,N)}pool.setMatrixAt(i,M.compose(V.set(x,h+.045,z),Q,S.set(size*2.7,1,size*2.7)));pool.setColorAt(i,c.setHex(col).multiplyScalar((col===0x9dffc0?1.7:3.2)*k*share(i)))});
 panes.forEach(([x,z,a,w,y,col,floor=0],i)=>{const L=1.15+y*.5;Q.setFromAxisAngle(UP,a);pool.setMatrixAt(low.length+i,M.compose(V.set(x+Math.sin(a)*L,floor+.05,z+Math.cos(a)*L),Q,S.set(w*1.25,2,L)));pool.setColorAt(low.length+i,c.setHex(col).multiplyScalar(2.3*share(low.length+i)))});
 for(const o of[m,pool]){o.frustumCulled=false;o.renderOrder=2;o.userData.glow=true}pool.renderOrder=8;if(pool.count){m.add(pool);m.pool=pool;m.addEventListener("dispose",()=>pool.dispose())}return m};
return{finish,sky,rim,rimC,rimK,glows,time,night}})();
