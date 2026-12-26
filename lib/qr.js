// A small QR code maker: capital letters and web addresses up to 106 characters, with medium error correction
"use strict";
window.QR=(()=>{// for versions 1 to 6: all code words in a block, how many of them are the message, and how many blocks
const V=[0,[26,16,1],[44,28,1],[70,44,1],[50,32,2],[67,43,2],[43,27,4]],EX=new Uint8Array(512),LG=new Uint8Array(256);{let x=1;for(let i=0;i<255;i++){EX[i]=x;LG[x]=i;x<<=1;if(x&256)x^=285}for(let i=255;i<512;i++)EX[i]=EX[i-255]}
const mul=(a,b)=>a&&b?EX[LG[a]+LG[b]]:0;
function check(data,n){let g=[1];for(let i=0;i<n;i++){const q=new Array(g.length+1).fill(0);g.forEach((c,j)=>{q[j]^=c;q[j+1]^=mul(c,EX[i])});g=q}const r=[...data,...new Array(n).fill(0)];for(let i=0;i<data.length;i++){const f=r[i];if(f)g.forEach((c,j)=>{r[i+j]^=mul(c,f)})}return r.slice(data.length)}
function make(text){const b=[...new TextEncoder().encode(text)];let v=1;while(v<7&&V[v][1]*V[v][2]<b.length+2)v++;if(v>6)return null;const[all,msg,n]=V[v],room=msg*n,N=17+4*v,bits=[];
 const put=(x,l)=>{for(let i=l-1;i>=0;i--)bits.push(x>>i&1)};put(4,4);put(b.length,8);for(const x of b)put(x,8);for(let i=0;i<4&&bits.length<room*8;i++)bits.push(0);while(bits.length%8)bits.push(0);const w=[];for(let i=0;i<bits.length;i+=8)w.push(parseInt(bits.slice(i,i+8).join(""),2));for(let i=0;w.length<room;i++)w.push(i%2?17:236);
 const D=[],E=[];for(let i=0;i<n;i++){const d=w.slice(i*msg,(i+1)*msg);D.push(d);E.push(check(d,all-msg))}const out=[];for(let i=0;i<msg;i++)for(const d of D)out.push(d[i]);for(let i=0;i<all-msg;i++)for(const e of E)out.push(e[i]);
 const M=Array.from({length:N},()=>new Array(N).fill(0)),F=Array.from({length:N},()=>new Array(N).fill(false)),set=(r,c,x)=>{if(r>=0&&c>=0&&r<N&&c<N){M[r][c]=x?1:0;F[r][c]=true}};
 for(const[r,c]of[[0,0],[0,N-7],[N-7,0]])for(let i=-1;i<8;i++)for(let j=-1;j<8;j++)set(r+i,c+j,i>=0&&i<7&&j>=0&&j<7&&(i%6===0||j%6===0||i>1&&i<5&&j>1&&j<5));for(let i=8;i<N-8;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 if(v>1){const a=N-7;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)set(a+i,a+j,Math.max(Math.abs(i),Math.abs(j))!==1)}
 const rule=[(r,c)=>(r+c)%2===0,r=>r%2===0,(r,c)=>c%3===0,(r,c)=>(r+c)%3===0,(r,c)=>((r>>1)+Math.floor(c/3))%2===0,(r,c)=>r*c%2+r*c%3===0,(r,c)=>(r*c%2+r*c%3)%2===0,(r,c)=>((r+c)%2+r*c%3)%2===0];
 // what it says about itself, twice
 const label=(T,m)=>{let d=m<<10;const x=0<<3|m;d=x<<10;for(let i=14;i>=10;i--)if(d>>i&1)d^=1335<<i-10;const f=(x<<10|d)^21522,bit=i=>f>>i&1;for(let i=0;i<6;i++)T(i,8,bit(i));T(7,8,bit(6));T(8,8,bit(7));T(8,7,bit(8));for(let i=9;i<15;i++)T(8,14-i,bit(i));for(let i=0;i<8;i++)T(8,N-1-i,bit(i));for(let i=8;i<15;i++)T(N-15+i,8,bit(i));T(N-8,8,1)};label(set,0);
 const seq=[];let up=true;for(let c=N-1;c>0;c-=2){if(c===6)c--;for(let i=0;i<N;i++){const r=up?N-1-i:i;for(const k of[c,c-1])if(!F[r][k])seq.push([r,k])}up=!up}seq.forEach(([r,c],i)=>{const x=out[i>>3];M[r][c]=x===undefined?0:x>>7-i%8&1});
 // the pattern laid over it that leaves the fewest large blots
 let best=null,low=1e9;for(let m=0;m<8;m++){const Q=M.map((l,r)=>l.map((x,c)=>F[r][c]?x:x^(rule[m](r,c)?1:0)));label((r,c,x)=>{Q[r][c]=x},m);let s=0,dark=0;for(let r=0;r<N;r++)for(const g of[c=>Q[r][c],c=>Q[c][r]]){let run=0,l=-1,line="";for(let c=0;c<N;c++){const x=g(c);line+=x;if(x===l){run++;if(run===5)s+=3;else if(run>5)s++}else{l=x;run=1}}for(const k of["10111010000","00001011101"])for(let i=line.indexOf(k);i>=0;i=line.indexOf(k,i+1))s+=40}for(let r=0;r<N;r++)for(let c=0;c<N;c++){dark+=Q[r][c];if(r&&c&&Q[r][c]===Q[r-1][c]&&Q[r][c]===Q[r][c-1]&&Q[r][c]===Q[r-1][c-1])s+=3}s+=Math.floor(Math.abs(dark/(N*N)*20-10))*10;if(s<low){low=s;best=Q}}return best}
// onto a canvas, with the quiet edge it needs
function draw(cv,text,size=8,ink="#1b1240",paper="#fff6de"){const q=make(text);if(!q)return false;const N=q.length,e=4;cv.width=cv.height=(N+2*e)*size;const g=cv.getContext("2d");g.fillStyle=paper;g.fillRect(0,0,cv.width,cv.height);g.fillStyle=ink;q.forEach((l,r)=>l.forEach((x,c)=>{if(x)g.fillRect((c+e)*size,(r+e)*size,size,size)}));return true}
return{make,draw}})();
