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
const finish=(r,e=1.2)=>{r.toneMapping=T.CustomToneMapping;r.toneMappingExposure=e;return r};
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
    if(y>.015){float sunny=orbK*(1.-gloom);vec3 lit=mix(mix(hor,vec3(1.),.45),mix(warmC,vec3(1.,.9,.7),.45),warm*(.35+.65*side)),dim=mix(mix(top,hor,.6),warmC*.62,warm*.45*side);dim=mix(dim,hor*.62,gloom*.5);float night=clamp(stars,0.,1.);lit=mix(lit,mix(hor,top,.3)*1.35+.03,night);dim=mix(dim,mix(hor,top,.6),night);
     // high up: thin streaks combed by the wind
     vec2 q=v.xz/(y+.3);float hi=n2(q*vec2(1.3,5.)+vec2(time*.012,0.))*.6+n2(q*vec2(3.4,13.)-vec2(time*.016,3.))*.4;c=mix(c,lit,smoothstep(.55,.9,hi)*.38*smoothstep(.05,.28,y)*(1.-gloom*.6));
     // lower: heaps with a bright side towards the sun and a flat, darker belly
     vec2 p=v.xz/(y+.13)*.85+vec2(time*.009,time*.003);float fc=n2(p)*.56+n2(p*2.3+5.)*.29+n2(p*5.1-time*.01)*.15,e=n2(p+toSun*.34)*.56+n2((p+toSun*.34)*2.3+5.)*.29+.075,cut=1.-cover;float d=smoothstep(cut,cut+.055,fc);float body=clamp((fc-e)*3.4+.55-(fc-cut)*.9,0.,1.);vec3 k=mix(dim,lit,smoothstep(.25,.62,body));k+=orbC*sunny*.35*smoothstep(cut+.075,cut+.01,fc)*pow(max(dot(v,orb),0.),6.);c=mix(c,k,d*smoothstep(.015,.13,y)*(.92-.3*night));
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
// One draw for all the lamps of a place. Each lamp: a soft ball of light round it that faces the camera, and a pool of light on the ground below. [x, y, z, colour, size, ground height, strength]
const time={value:0},night={value:1};let quad=null,glowMat=null;
const glows=list=>{if(!quad){quad=new T.PlaneGeometry(2,2);
  glowMat=new T.ShaderMaterial({uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{}]),fog:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
   vertexShader:`uniform float time;varying vec2 q;varying vec3 col;varying float dep;varying float flat_;void main(){q=position.xy;vec3 at=vec3(instanceMatrix[3]);float r=instanceMatrix[0][0],fl=instanceMatrix[1][1]-1.;flat_=fl;
    float f=1.+.05*sin(time*7.+at.x*3.)+.04*sin(time*11.3+at.z*5.);col=instanceColor*f;vec4 p=modelViewMatrix*vec4(at+(fl>.5?vec3(position.x,0.,-position.y)*r:vec3(0.)),1.);if(fl<.5)p.xy+=position.xy*r;dep=-p.z;gl_Position=projectionMatrix*p;if(fl<.5)gl_Position.z-=.0006*gl_Position.w;}`,
   fragmentShader:`uniform float fogNear,fogFar,night;varying vec2 q;varying vec3 col;varying float dep;varying float flat_;void main(){float d=length(q);if(d>1.)discard;float k=1.-d;k=flat_>.5?k*k*(3.-2.*k)*.75:k*k*k+.35*pow(k,9.);gl_FragColor=vec4(col*night*k*(1.-smoothstep(fogNear,fogFar,dep)),1.);}`});glowMat.uniforms.time=time;glowMat.uniforms.night=night}
 const m=new T.InstancedMesh(quad,glowMat,list.length*2),c=new T.Color(),M=new T.Matrix4();list.forEach(([x,y,z,col,size=1,floor=0,k=1],i)=>{c.setHex(col);
  M.makeScale(size*1.15,1,1).setPosition(x,y,z);m.setMatrixAt(i*2,M);m.setColorAt(i*2,c.clone().multiplyScalar(.3*k));
  M.makeScale(size*3.1,2,1).setPosition(x,floor+.035,z);m.setMatrixAt(i*2+1,M);m.setColorAt(i*2+1,c.multiplyScalar(.2*k))});m.frustumCulled=false;m.renderOrder=2;m.userData.glow=true;return m};
return{finish,sky,rim,rimC,rimK,glows,time,night}})();
