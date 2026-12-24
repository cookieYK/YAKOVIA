"use strict";
// Yakovia: cracks in the ground with fire at the bottom. Each is grown as a jagged line that swells in the middle,
// thins to nothing at its ends and throws off smaller ones, then painted from scorched rim to white hot heart
const LAVA=(()=>{
 // one crack and its side cracks, as lists of [x, y, half width]
 function grow(R,x,y,a,len,w,out=[],depth=0,sides=4.5){const step=Math.max(5,w*.62),n=Math.max(5,Math.round(len/step)),P=[];let h=a,bend=(R()-.5)*.05;for(let i=0;i<=n;i++){const t=i/n,swell=depth?Math.pow(1-t,.75):Math.pow(Math.sin(Math.PI*Math.min(1,.04+t*.94)),.62);P.push([x,y,w*swell*(.62+R()*.62)]);
   h+=(R()-.5)*1.25+(a-h)*.42;a+=bend;const l=step*(.6+R()*.9);x+=Math.cos(h)*l;y+=Math.sin(h)*l;
   if(depth<2&&i>1&&i<n-1&&R()<(depth?.9:sides)/n){const s=R()<.5?-1:1;grow(R,x,y,h+s*(.6+R()*.75),len*(depth?.3:.2+R()*.26),P[i][2]*(.5+R()*.2),out,depth+1)}}
  P[P.length-1][2]=0;out.push(P);return out}
 // the outline of a crack, k: how much of its width, grow: added on each side
 function trace(g,P,k,grow){const L=[],Q=[];for(let i=0;i<P.length;i++){const[a,b]=P[Math.max(0,i-1)],[c,d]=P[Math.min(P.length-1,i+1)],l=Math.hypot(c-a,d-b)||1,nx=-(d-b)/l,ny=(c-a)/l,[x,y,w]=P[i],r=w*k+(w>0?grow:0);if(r<=0&&k<1){L.push([x,y]);continue}L.push([x+nx*r,y+ny*r]);Q.push([x-nx*r*.92,y-ny*r*.92])}
  g.beginPath();L.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));for(const[x,y]of Q.reverse())g.lineTo(x,y);g.closePath();g.fill()}
 // u: the size of a crack this wide in pixels, so rims keep in step
 function paint(g,cracks,u,R){g.lineJoin="round";g.lineCap="round";
  // ground baked dark, fading out, then a warm breath of light over it
  for(const[w,o]of[[2.6,.07],[1.9,.1],[1.3,.14],[.85,.2]]){g.strokeStyle=g.fillStyle=`rgba(16,7,12,${o})`;for(const P of cracks){g.lineWidth=u*w;g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}}
  for(const[k,q,c]of[[1.25,.16,"#120a10"],[1.04,.05,"#4d1210"],[.86,0,"#b52d0c"],[.62,0,"#f2681a"],[.36,0,"#ffb23e"],[.15,0,"#ffeaa8"]]){g.fillStyle=c;for(const P of cracks)trace(g,P,k,q*u)}
  // crust adrift on it, and slabs split off along the lips
  for(const P of cracks)for(let i=2;i<P.length-2;i++){const[x,y,w]=P[i];if(w>u*.3&&R()<.34){const r=w*(.3+R()*.3),t=R()*6;g.fillStyle=R()<.5?"#2a0f10":"#43150f";g.beginPath();for(let k=0;k<5;k++){const a=t+k*1.257,q=r*(.6+R()*.6);g[k?"lineTo":"moveTo"](x+Math.cos(a)*q*1.3+(R()-.5)*w*.6,y+Math.sin(a)*q*.8)}g.closePath();g.fill()}
   if(w>u*.16&&R()<.5){const[a,b]=P[i-1],l=Math.hypot(x-a,y-b)||1,s=R()<.5?-1:1,nx=-(y-b)/l*s,ny=(x-a)/l*s,d=w*1.3+u*.12;g.fillStyle=["#2e1c22","#3b242a","#241419"][R()*3|0];g.beginPath();g.moveTo(a+nx*d,b+ny*d);g.lineTo(x+nx*d,y+ny*d);g.lineTo(x+nx*(d+u*(.16+R()*.3)),y+ny*(d+u*(.16+R()*.3)));g.lineTo(a+nx*(d+u*R()*.24),b+ny*(d+u*R()*.24));g.closePath();g.fill()}}}
 // only the light of it, soft, laid over the top so that it can breathe
 function glow(g,cracks,u){g.save();g.lineJoin=g.lineCap="round";for(const[w,c]of[[2.2,"rgba(255,90,20,.05)"],[1.6,"rgba(255,96,24,.07)"],[1.1,"rgba(255,110,30,.1)"],[.7,"rgba(255,130,40,.13)"]]){g.strokeStyle=c;for(const P of cracks){g.lineWidth=u*w;g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}}for(const[k,c]of[[.8,"rgba(255,110,30,.4)"],[.4,"rgba(255,190,90,.5)"]]){g.fillStyle=c;for(const P of cracks)trace(g,P,k,0)}g.restore()}
 // six kinds on one sheet, drawn the first time any is seen
 const N=3,ROWS=2,C=512;let mats=null;
 function sheet(){if(mats)return mats;const mk=()=>{const c=document.createElement("canvas");c.width=N*C;c.height=ROWS*C;return[c,c.getContext("2d")]},[c1,g1]=mk(),[c2,g2]=mk(),R=seeded(4177);for(let i=0;i<4;i++)R();
  for(let k=0;k<N*ROWS;k++){const X=k%N*C,Y=(k/N|0)*C;let cracks;for(let tries=0;tries<30;tries++){const a=(R()-.5)*.5;cracks=grow(R,C*.09,C*(.5-Math.sin(a)*.4),a,C*(.6+R()*.12),17+R()*9);if(cracks.every(P=>P.every(([x,y])=>x>40&&y>40&&x<C-40&&y<C-40)))break}
   for(const g of[g1,g2]){g.save();g.beginPath();g.rect(X,Y,C,C);g.clip();g.translate(X,Y)}paint(g1,cracks,26,R);glow(g2,cracks,30);g1.restore();g2.restore()}
  const tex=c=>{const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t},base={transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4};
  return mats=[new THREE.MeshBasicMaterial({...base,map:tex(c1)}),new THREE.MeshBasicMaterial({...base,map:tex(c2),blending:THREE.AdditiveBlending,fog:false,polygonOffsetFactor:-3})]}
 // spots: [x, z, turn, size, which]. high(x,z): the ground there. One piece for all of them, moulded to the land
 function mesh(spots,high){const n=8,pos=[],uv=[],ix=[];for(const[x,z,turn,size,which]of spots){const c=Math.cos(turn),s=Math.sin(turn),k=which%(N*ROWS),o=pos.length/3;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const a=(i/n-.5)*size,b=(j/n-.5)*size,X=x+a*c-b*s,Z=z+a*s+b*c;pos.push(X,high(X,Z)+.03,Z);uv.push((k%N+i/n)/N,1-((k/N|0)+j/n)/ROWS)}
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){const p=o+j*(n+1)+i;ix.push(p,p+n+1,p+1,p+n+1,p+n+2,p+1)}}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeBoundingSphere();const g=new THREE.Group(),[a,b]=sheet(),m=new THREE.Mesh(geo,a),l=new THREE.Mesh(geo,b);m.renderOrder=1;l.renderOrder=2;
  l.onBeforeRender=()=>{b.opacity=calm?.8:.72+.2*Math.sin(clock*1.3)+.08*Math.sin(clock*3.7+1)};g.add(m,l);g.userData.lava=geo;return g}
 return{grow,paint,glow,mesh}})();
