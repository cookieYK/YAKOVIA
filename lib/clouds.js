// Clouds built from the same chunky blocks as the trees, in three rows round the whole sky, the far ones low and pale. They turn slowly with the wind,
// gather when it rains and take the colour of the hour. All of them are one mesh, and the sky behind them is not drawn twice
"use strict";
window.CLOUDS=(()=>{const T=THREE,{sin,cos,PI,max,min}=Math;let M=null,U=null;
const ROWS=[[11,62,.075,.1,1.5,2.1],[9,58,.17,.13,2.1,2.9],[6,54,.36,.16,2.4,3.4]];
function build(){let n=7;const R=()=>(n=(n*16807)%2147483647)/2147483647,P=[],N=[],C=[],O=[],K=[],I=[];let id=0;for(const[many,far,el,spread,s0,s1]of ROWS)for(let i=0;i<many;i++){const g=NATURE._.get("cloud",String(id%3),id%4)[0],az=(i+.5+(R()-.5)*.6)/many*PI*2,e=el+(R()-.5)*spread,s=s0+R()*(s1-s0),y=sin(e)*far,r=cos(e)*far,X=sin(az)*r,Z=cos(az)*r,turn=az+PI+(R()-.5)*.5,c=cos(turn),q=sin(turn),o=P.length/3,flip=R()<.5?-1:1,rank=((id*.618)%1);id++;
  for(let j=0;j<g.p.length;j+=3){const x=g.p[j]*flip,z=g.p[j+2],a=g.n[j]*flip,b=g.n[j+2];P.push((x*c+z*q)*s,g.p[j+1]*s*.92,(z*c-x*q)*s);N.push(a*c+b*q,g.n[j+1],b*c-a*q);C.push(g.c[j]/255);O.push(X,y,Z);K.push(rank)}for(let j=0;j<g.ix.length;j+=3)flip>0?I.push(o+g.ix[j],o+g.ix[j+1],o+g.ix[j+2]):I.push(o+g.ix[j],o+g.ix[j+2],o+g.ix[j+1])}
 const G=new T.BufferGeometry();for(const[k,l,s]of[["position",P,3],["normal",N,3],["shade",C,1],["at",O,3],["rank",K,1]])G.setAttribute(k,new T.Float32BufferAttribute(l,s));G.setIndex(I);const u=dome.u;
 U={hor:u.hor,top:u.top,orb:u.orb,orbC:u.orbC,orbK:u.orbK,warm:u.warm,warmC:u.warmC,cover:u.cover,gloom:u.gloom,stars:u.stars,time:u.time};
 M=new T.Mesh(G,new T.ShaderMaterial({uniforms:U,toneMapped:false,fog:false,transparent:true,
  vertexShader:`attribute vec3 at;attribute float shade,rank;uniform float time,cover;varying vec3 n,dir;varying float sh,big;void main(){float a=time*(.0011+.0006*(1.-length(at.xz)/62.)),c=cos(a),s=sin(a);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);big=smoothstep(rank*.8,rank*.8+.22,cover);vec3 w=R*(at+position*(.12+.88*big));n=R*normal;sh=shade;dir=normalize(w);vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*w,1.);p.z=p.w*(.99955+.0003*(length(w)-45.)/40.);gl_Position=big<.02?vec4(2.,2.,2.,1.):p;}`,
  fragmentShader:`uniform vec3 hor,top,orb,orbC,warmC;uniform float orbK,warm,gloom,stars;varying vec3 n,dir;varying float sh,big;void main(){vec3 N=normalize(n);vec2 su=normalize(orb.xz+1e-4);float side=.5+.5*dot(normalize(dir.xz),su),night=clamp(stars,0.,1.);
   vec3 L=normalize(vec3(orb.x,max(.25,orb.y)+.35,orb.z));float l=.5+.5*dot(N,L);l=l*.4+max(N.y,0.)*.28+.2+(sh-.5)*.55;
   vec3 lit=mix(mix(hor,vec3(1.),.9),mix(warmC,vec3(1.,.93,.78),.5),warm*(.45+.55*side)),dim=mix(mix(mix(top,hor,.7),vec3(1.),.2),mix(warmC,hor,.45)*.72,warm*(.3+.4*side));
   lit=mix(lit,hor*1.02+.05,gloom*.75);dim=mix(dim,mix(hor,top,.3)*.72,gloom*.7);lit=mix(lit,mix(hor,top,.25)*1.5+vec3(.03,.035,.06),night);dim=mix(dim,mix(hor,top,.5)*.95,night);
   vec3 c=mix(dim,lit,smoothstep(.12,.82,l));
   // edges near the sun shine through
   float near=max(dot(dir,orb),0.);c+=orbC*orbK*(1.-gloom)*pow(near,14.)*.22*(1.-l*.4);
   float haze=1.-smoothstep(.03,.3,dir.y);c=mix(c,mix(hor,warmC,warm*.35*side),haze*.6+.1);gl_FragColor=vec4(c,smoothstep(.0,.12,big)*smoothstep(.005,.06,dir.y));}`}));M.frustumCulled=false;M.renderOrder=8;M.userData.fixed=true;scene.add(M)}
function tick(){if(!dome)return;const out=!playing&&!!lobby&&!lobby.room&&!(lobby.place==="home"&&indoors())&&WEATHER.on()&&!titled;if(!M){if(!out)return;build()}M.visible=out&&up()}
// looking down there is no sky in the picture, and nothing to work out
const v_=new T.Vector3();function up(){const c=view==="close"?pcam:cam;for(const x of[-1,1]){v_.set(x,1,.5).applyMatrix4(c.projectionMatrixInverse).transformDirection(c.matrixWorld);if(v_.y>-.12)return true}return false}
return{tick,mesh:()=>M}})();
