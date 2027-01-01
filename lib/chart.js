// The maps: the small one in the corner and the large one it opens, in dungeons, towns and the wilds.
// Outdoors they show lib/worldmap.webp, a picture taken of the real land from above (tools/worldmap.js makes it). In a dungeon every room
// has its picture taken the first time you stand in it. Whatever you have not walked past yet stays under the fog
"use strict";
window.CHART=(()=>{const{sin,cos,PI,max,min,hypot,round,floor,ceil,abs}=Math;
const LAND=LAY.SIDE,INK="#0b0818",FOG="#1c1440";
const canvas=(w,h=w)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
// ---------- the land, from above ----------
let pic=null,tried=0;
function land(){if(pic)return pic.complete&&pic.naturalWidth?pic:null;if(Date.now()<tried)return null;tried=Date.now()+4000;const i=new Image();i.onerror=()=>{if(pic===i)pic=null};i.src="lib/worldmap.webp";pic=i;return null}
// ---------- fog: what you have walked past, in squares of 4 steps ----------
const N=150,CELL=LAND/N,been=new Uint8Array(N*N);let fogMask=null,fogPic=null,fogOld=true,saveAt=0,ready=false;
const cellAt=(x,z)=>{const i=floor((x+LAND/2)/CELL),j=floor((z+LAND/2)/CELL);return i<0||j<0||i>=N||j>=N?-1:j*N+i},known=(x,z)=>{open_fog();const c=cellAt(x,z);return c>=0&&!!been[c]};
function clear_(x,z,r){let any=false;const a=floor((x-r+LAND/2)/CELL),b=ceil((x+r+LAND/2)/CELL),c=floor((z-r+LAND/2)/CELL),d=ceil((z+r+LAND/2)/CELL);for(let j=max(0,c);j<min(N,d);j++)for(let i=max(0,a);i<min(N,b);i++){const k=j*N+i;if(!been[k]&&hypot((i+.5)*CELL-LAND/2-x,(j+.5)*CELL-LAND/2-z)<r){been[k]=1;any=true}}if(any)fogOld=true;return any}
function open_fog(){if(ready)return;ready=true;let s=null;try{s=localStorage.getItem("dgfog2")}catch(e){}
 if(s)try{const b=atob(s);for(let i=0;i<N*N;i++)been[i]=b.charCodeAt(i>>3)>>(i&7)&1}catch(e){}
 // someone who played before there was fog keeps sight of the places they had found
 else for(const k of seenPlaces)if(ZONES[k])clear_(ZONES[k].x,ZONES[k].z,ZONES[k].r+4);else clear_(...placeXZ(k),24)}
function save(){const u=new Uint8Array(ceil(N*N/8));for(let i=0;i<N*N;i++)if(been[i])u[i>>3]|=1<<(i&7);try{localStorage.setItem("dgfog2",btoa(String.fromCharCode(...u)))}catch(e){}}
let clouds=null;
function fog(){open_fog();if(!fogOld&&fogPic)return fogPic;fogOld=false;
 if(!fogPic){fogPic=canvas(LAND*2);fogMask=canvas(N);clouds=canvas(LAND*2);const g=clouds.getContext("2d");let s=77;const R=()=>(s=s*16807%2147483647)/2147483647;g.fillStyle=FOG;g.fillRect(0,0,LAND*2,LAND*2);
  for(let i=0;i<420;i++){const x=R()*LAND*2,y=R()*LAND*2,r=18+R()*60,k=g.createRadialGradient(x,y,0,x,y,r),c=R()<.55?"110,86,190":"8,4,26";k.addColorStop(0,"rgba("+c+",.2)");k.addColorStop(1,"rgba("+c+",0)");g.fillStyle=k;g.fillRect(x-r,y-r,r*2,r*2)}}
 const m=fogMask.getContext("2d"),im=m.createImageData(N,N);for(let i=0;i<N*N;i++)im.data[i*4+3]=been[i]?0:255;m.putImageData(im,0,0);
 const g=fogPic.getContext("2d");g.globalCompositeOperation="copy";g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(fogMask,0,0,LAND*2,LAND*2);g.globalCompositeOperation="source-in";g.drawImage(clouds,0,0);g.globalCompositeOperation="source-over";return fogPic}
const explored=()=>{open_fog();let n=0,all=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(max(abs((i+.5)*CELL-LAND/2),abs((j+.5)*CELL-LAND/2))<EDGE){all++;n+=been[j*N+i]}return n/all};
// ---------- little pictures ----------
const DYE={w:"#fff6dc",y:"#ffc857",r:"#ff5d7a",t:"#5ff5e0",g:"#7fdc6a",G:"#3f9a50",b:"#b0703a",B:"#6b4326",s:"#c3bfdc",S:"#7f7a9c",p:"#c78bff",o:"#ff9a4a",k:"#1a1230",l:"#7ab8ff"};
const ART_={
 tent:["....y....","...ooo...","...oko...","..ookoo..","..okkko..",".ookkkoo."],
 cave:["...sss...","..sssss..",".sssSsss.",".ssSkSss.","sssSkkSss","ssSkkkSss","ssSkkkSss"],
 blade:["........w",".......ww","......ww.",".y...ww..",".yy.ww...","..yww....","..byy....",".b..yy...","b........"],
 tower:["s.s.s.s","sssssss",".SsssS.",".sskss.",".sskss.",".Ss.sS.","sssssss"],
 arch:[".sssssss.","sssssssss","ss.....ss","sS.....Ss","ss.....ss","sS.....Ss"],
 stones:["..s...s..","..S...S..","s.......s","S...t...S","....t....",".s.....s.",".S.....S."],
 star:["....t....","...ttt...","ttttwtttt",".ttwwwtt.","..ttwtt..",".tt...tt."],
 bone:[".w.....w.","www...www",".wwwwwww.",".wwwwwww.","www...www",".w.....w."],
 shroom:["..rrrrr..",".rwrrrwr.","rrrrwrrrr","...www...","...www...","..wwwww.."],
 house:["....o....","...ooo...","..ooooo..",".ooooooo.","..wwwww..","..wbbyw..","..wbbww.."],
 flame:["...r.....","...rr.r..","..rorrr..",".roooorr.",".royyoor.",".royyyor.","..ryyyr.."],
 wheel:["..bbbbb..",".b..b..b.","b...b...b","bbbbybbbb","b...b...b",".b..b..b.","..bbbbb.."],
 mill:["ww.....ww",".ww...ww.","..ww.ww..","....y....","..wwbww..",".ww.b.ww.","ww..b..ww"],
 pumpkin:["....G....","...GG....",".oooyooo.","oyoooooyo","oyoooooyo",".oooyooo."],
 fish:["........l","..llll..l",".lwllllll","llllllll.",".lllll.ll","..lll...l"],
 pick:[".sssss...","......ss.",".....b.s.","....b..s.","...b.....","..b......",".b......."],
 gem:["..ppppp..",".pwpppPp.".replace("P","p"),"ppppppppp",".ppwppp..","..ppppp..","...ppp...","....p...."],
 drop:["....l....","...lll...","..llwll..",".llwllll.",".lllllll.","..lllll.."],
 grave:["..sssss..",".sssssss.",".ssSSSss.",".sssSsss.",".sssSsss.",".sssssss.","GGGGGGGGG"],
 tree:["...ggg...",".gggGggg.","gGgggggGg",".ggGgggg.","...gbg...","....b....","...bbb..."],
 link:[".sss.....","s...s....","s..sSss..",".ssS...s.","...s...s.","....sss.."],
 coin:["..yyyyy..",".yywwwyy.","yyw...wyy".replace("...","yyy"),"yywyyyyyy","yyyyyyyyy",".yyyyyyy.","..yyyyy.."],
 bag:["...b.b...","....b....","...yyy...","..bbbbb..",".bbbybbb.",".bbyyybb.","..bbbbb.."],
 pot:[".........",".s.....s.","sssssssss",".swmmmws.",".sssssss.",".sssssss.","..sssss..",".b.bbb.b.","bb.bbb.bb"],
 forge:["....s....","...sss...","..sssss..",".sssssss.",".ssoooss.",".sooyoos.",".soyyyos.",".sssssss.","sssssssss"],
 infuse:["....w....","...wcc...","..wcccv..","..wccvv..","..ccvvv..","...cvv...","....v....","..c...v..",".........."],
 scroll:[".wwwwwww.","ww.....ww".replace(".....","wwwww"),".wSSSSSw.",".wwwwwww.",".wSSSwww.",".wwwwrrw.",".wwwwrrw."],
 portal:["..ppppp..",".p.....p.","p..ttt..p","p.t...t.p","p.t.t.t.p","p..t....p",".p.....p.","..ppppp.."],
 skull:[".rrrrrrr.","rrrrrrrrr","rkkrrrkkr","rkkrrrkkr","rrrrkrrrr",".rrrrrrr.","..rkrkr.."],
 door:[".bbbbbbb.",".bBbbbBb.",".bBbbbBb.",".bbbbbyb.",".bBbbbBb.",".bBbbbBb.",".bbbbbbb."],
 chest:[".bbbbbbb.","bbbbbbbbb","yyyyyyyyy","bbbywybbb","bbbbybbbb","bbbbbbbbb"],
 open:["bbbbbbbbb","b.......b","yyyyyyyyy","BBBBBBBBB","BBBBBBBBB","BBBBBBBBB"],
 up:["....w....","...www...","..wwwww..","....w....","....w...y","......yyy","....yyyyy","..yyyyyyy"],
 down:["....w....","....w....","..wwwww..","...www...","t...w....","ttt......","ttttt....","ttttttt.."],
 ladder:["y.....y","yyyyyyy","y.....y","yyyyyyy","y.....y","yyyyyyy","y.....y"],
 gift:["..yy.yy..",".y..y..y.","rrrryrrrr","rrrryrrrr",".rrryrrr.",".rrryrrr.",".rrryrrr."],santa:["...rrr...","..rrrrr..",".rrrrrrr.",".rrrrrr.w","wwwwwww..","wwwwwww.."],
 tick:["........g",".......gg","......gg.","g....gg..","gg..gg...",".gggg....","..gg....."],
 what:["..www..",".w...w.",".....w.","...ww..","...w...",".......","...w..."],
 crown:["y...y...y","yy.yyy.yy","yyyyyyyyy","yryyyyyry","yyyyyyyyy"],
 sword:["w.......w".replace("w.......w","w.......w"),".ww...ww.","..ww.ww..","...www...","..ww.ww..","by.....yb".replace("by.....yb",".yy...yy."),"b.......b"],
 fork:["..l.t.l..","..l.t.l..","...lll...","....l....","....l....","....l...."],
 sit:["...rr....","..rorr...","..royor..","...yyy...",".bbbbbbb.","..b...b.."]};
const KIND={...REALM.BADGE,camp:"tent",traders:"tent",tower:"tower",outpost:"tower",arch:"arch",circle:"stones",obelisk:"star",bones:"bone",grove:"shroom",cabin:"house",shrine:"flame",idol:"star",wagon:"wheel",mill:"mill",farm:"pumpkin",boat:"fish",mine:"pick",quarry:"pick",dig:"pick",geode:"gem",spring:"drop",well:"drop",graves:"grave",oldoak:"tree",scorch:"flame",chain:"link",jetty:"fish",wreck:"wheel"};
const inked=new Map();
function art(k){let c=inked.get(k);if(c)return c;const a=ART_[k]||ART_.what,w=max(...a.map(r=>r.length)),h=a.length,q=8;c=canvas((w+2)*q,(h+2)*q);const g=c.getContext("2d");g.fillStyle=INK;a.forEach((r,j)=>[...r].forEach((v,i)=>{if(v!==".")g.fillRect(i*q,j*q,q*3,q*3)}));a.forEach((r,j)=>[...r].forEach((v,i)=>{if(v!=="."){g.fillStyle=DYE[v]||"#fff";g.fillRect((i+1)*q,(j+1)*q,q+.5,q+.5)}}));inked.set(k,c);return c}
// s: how wide, in dots
function put(g,k,x,y,s){const c=art(k),n=s/max(c.width,c.height);g.drawImage(c,x-c.width*n/2,y-c.height*n/2,c.width*n,c.height*n)}
function badge(g,k,x,y,r,ring,off){g.save();if(off)g.globalAlpha=.75;g.beginPath();g.arc(x,y,r+r*.18,0,7);g.fillStyle=INK;g.fill();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=ring;g.fill();g.beginPath();g.arc(x,y,r*.82,0,7);g.fillStyle=off?"#241c40":"#2a1f52";g.fill();put(g,k,x,y,r*1.42);g.restore()}
function castle(g,x,y,s,c){g.save();g.translate(x,y);g.fillStyle=c;g.strokeStyle=INK;g.lineWidth=s*.35;g.lineJoin="round";g.beginPath();g.moveTo(-s,s);for(const[a,b]of[[-1,-1],[-.5,-1],[-.5,-.5],[-.25,-.5],[-.25,-1],[.25,-1],[.25,-.5],[.5,-.5],[.5,-1],[1,-1],[1,1]])g.lineTo(a*s,b*s);g.closePath();g.stroke();g.fill();g.fillStyle=INK;g.fillRect(-s*.26,s*.15,s*.52,s*.85);g.restore()}
function arrow(g,x,y,s,a,c="#fff"){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-s*1.25);g.lineTo(s*.95,s);g.lineTo(0,s*.5);g.lineTo(-s*.95,s);g.closePath();g.lineJoin="round";g.lineWidth=s*.6;g.strokeStyle=INK;g.stroke();g.fillStyle=c;g.fill();g.restore()}
// what lies ahead of you, as a soft fan
function cone(g,x,y,r,a){const k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,"rgba(255,246,220,.42)");k.addColorStop(1,"rgba(255,246,220,0)");g.fillStyle=k;g.beginPath();g.moveTo(x,y);g.arc(x,y,r,a-PI/2-.55,a-PI/2+.55);g.closePath();g.fill()}
const dot=(g,x,y,r,c)=>{g.beginPath();g.arc(x,y,r*1.42,0,7);g.fillStyle=INK;g.fill();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()};
function text(g,t,x,y,s,c,al="center"){g.font="800 "+s+"px Kanit,sans-serif";g.textAlign=al;g.textBaseline="middle";g.lineJoin="round";g.lineWidth=s*.34;g.strokeStyle=INK;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)}
// the corner of the map that is north, and a shade round the rim so that what is on it stands out
function rim(g,S,u){const k=g.createRadialGradient(S/2,S/2,S*.36,S/2,S/2,S*.72);k.addColorStop(0,"rgba(8,4,26,0)");k.addColorStop(1,"rgba(8,4,26,.62)");g.fillStyle=k;g.fillRect(0,0,S,S);const a=turnCam,r=S/2-8*u,m=max(abs(sin(a)),abs(cos(a))),x=S/2+sin(a)*r/m,y=S/2-cos(a)*r/m;text(g,"N",x,y+u,9*u,"#ffe9b0")}
// a canvas as sharp as the screen it is on
function fit(c,most=1500){const w=c.clientWidth,z=c.offsetWidth?c.getBoundingClientRect().width/c.offsetWidth:1,d=min(devicePixelRatio||1,3)*z;if(!w)return c.width/140;const W=min(most,max(60,round(w*d))),H=round(W*c.clientHeight/w);if(abs(c.width-W)>1||abs(c.height-H)>1){c.width=W;c.height=H}return c.width/w}
// ================= dungeons =================
const SHOT=12;
// where a room is open, and the line round it. Rooms are drawn in their own steps from the middle
function shapeOf(r){if(r.chart)return r.chart;const all=new Path2D(),wide=new Path2D(),line=new Path2D(),c=v=>max(-9,min(9,v));if(!r.cells){all.rect(-5.5,-5.5,11,11);wide.rect(-5.5,-5.5,11,11);line.rect(-5.5,-5.5,11,11);return r.chart={all,wide,line}}
 for(let x=-9;x<=9;x++)for(let z=-9;z<=9;z++){if(!cellOf(r,x,z))continue;const x0=c(x-.5),x1=c(x+.5),z0=c(z-.5),z1=c(z+.5);all.rect(x0-.02,z0-.02,x1-x0+.04,z1-z0+.04);const a=c(x-1.2),b=c(z-1.2);wide.rect(a,b,c(x+1.2)-a,c(z+1.2)-b);
  for(const[dx,dz]of DIRS){if(abs(x+dx)>9||abs(z+dz)>9||cellOf(r,x+dx,z+dz))continue;if(dx){const X=c(x+dx*.5);line.moveTo(X,z0);line.lineTo(X,z1)}else{const Z=c(z+dz*.5);line.moveTo(x0,Z);line.lineTo(x1,Z)}}}
 return r.chart={all,wide,line}}
let eyeUp=null;
// take the picture of the room you are in, with everything that moves out of the way. The next frame draws over it
function shoot_(r){const q=min(19*SHOT*2,ren.domElement.width,ren.domElement.height),d=ren.getPixelRatio();if(q<120||!r.g||!r.g.parent)return;
 if(!eyeUp){eyeUp=new THREE.OrthographicCamera(-9.5,9.5,9.5,-9.5,.1,60);eyeUp.up.set(0,0,-1)}
 const off=[],hide=o=>{if(o&&o.visible){o.visible=false;off.push(o)}};for(const o of scene.children)if(o!==world&&!o.isLight)hide(o);for(const o of world.children)if(o!==lair)hide(o);for(const o of lair.children)if(o!==r.g)hide(o);for(const f of r.foes||[])hide(f.m);for(const c of r.crates||[])if(c.k!=="wall")hide(c.m);for(const h of r.herd||[])h.parts.forEach(hide);for(const o of r.gates||[])hide(o);
 const F=scene.fog,was=[F.near,F.far,hemi.intensity,moon.intensity,ren.shadowMap.autoUpdate,ren.autoClear],size=ren.getSize(new THREE.Vector2()),at=r.g.getWorldPosition(new THREE.Vector3());F.near=500;F.far=600;hemi.intensity*=1.75;moon.intensity*=1.2;ren.shadowMap.autoUpdate=false;
 eyeUp.position.set(at.x,40,at.z);eyeUp.lookAt(at.x,0,at.z);ren.setViewport(0,0,q/d,q/d);ren.setScissor(0,0,q/d,q/d);ren.setScissorTest(true);
 try{ren.render(scene,eyeUp);const n=19*SHOT,c=canvas(n),g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(ren.domElement,0,ren.domElement.height-q,q,q,0,0,n,n);g.globalCompositeOperation="destination-in";g.setTransform(SHOT,0,0,SHOT,n/2,n/2);g.fill(shapeOf(r).wide);r.shot=c}
 finally{ren.setScissorTest(false);ren.setViewport(0,0,size.x,size.y);[F.near,F.far,hemi.intensity,moon.intensity,ren.shadowMap.autoUpdate,ren.autoClear]=was;for(const o of off)o.visible=true}}
const hexOf=c=>"#"+c.toString(16).padStart(6,"0");
// v: how the map is held. g, cx, cz: the spot in the middle, k: dots to a step, a: how far it is turned, W, H, u: dots to a screen dot
const spot_=(v,x,z)=>{x=(x-v.cx)*v.k;z=(z-v.cz)*v.k;const s=sin(v.a),c=cos(v.a);return[v.W/2+x*c-z*s,v.H/2+x*s+z*c]};
function rooms_(v,fl){const{g,k,u}=v,D=span(),list=rooms.filter(r=>r.seen&&r.floor===fl),here=r=>r===cur,on=(r,x,z)=>spot_(v,r.x*D+x,r.y*D+z),far=hypot(v.W,v.H)/2+10*k;
 const near=list.filter(r=>hypot(r.x*D-v.cx,r.y*D-v.cz)*k<far);
 for(const r of near){const s=shapeOf(r),live=here(r)&&r.live&&!r.done;g.save();const[x,y]=on(r,0,0);g.translate(x,y);g.rotate(v.a);g.scale(k,k);
  if(r.shot){g.imageSmoothingEnabled=true;g.drawImage(r.shot,-9.5,-9.5,19,19)}else{g.fillStyle=hexOf(theme.stone[1]);g.fill(s.wide);g.fillStyle=hexOf(theme.stone[2]);g.fill(s.all)}
  if(!here(r)){g.fillStyle="rgba(14,8,38,"+(v.big?.3:.46)+")";g.fill(s.wide)}
  const w=1.7*u/k;g.lineCap="round";g.lineWidth=w*2.1;g.strokeStyle="rgba(8,4,26,.8)";g.stroke(s.line);g.lineWidth=w;g.strokeStyle=live?"#ff5d7a":here(r)?"#5ff5e0":r.done||!(r.foes||[]).length?"#b3a2ee":"#ffab5a";if(live)g.globalAlpha=.7+.3*sin(clock*6);g.stroke(s.line);g.restore()}
 const b=(v.big?9.5:6.6)*u;
 for(const r of near){const me=here(r),live=me&&r.live&&!r.done;
  // doors that are shut while the fight lasts, and what lies behind the ones nobody has opened
  r.doors.forEach((n,i)=>{if(!n)return;const[dx,dz]=DIRS[i];if(live&&r.cells){const m=r.mouth[i]+.72,[x0,y0]=on(r,dx*m-(dz?1.5:0),dz*m-(dx?1.5:0)),[x1,y1]=on(r,dx*m+(dz?1.5:0),dz*m+(dx?1.5:0));g.lineCap="butt";for(const[w,c]of[[5,INK],[2.8,"#ff5d7a"]]){g.lineWidth=w*u;g.strokeStyle=c;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}}
   if(!n.seen){const[x,y]=on(r,dx*D/2,dz*D/2);n.type==="boss"?badge(g,"skull",x,y,b*1.25,"#ff5d7a"):badge(g,"what",x,y,b*.82,"#7a68b8")}});
  if(v.big||me)for(const t of r.traps||[])if(t.x!==undefined){const[x,y]=on(r,t.x,t.z),q=2.7*u;g.beginPath();g.moveTo(x,y-q);g.lineTo(x+q,y+q*.8);g.lineTo(x-q,y+q*.8);g.closePath();g.lineWidth=1.6*u;g.strokeStyle=INK;g.stroke();g.fillStyle="#ffab3d";g.fill()}
  if(r.stairs){const[x,y]=on(r,r.stairs.s*3.9,-3.6);badge(g,r.stairs.dir>0?"up":"down",x,y,b,"#ffc857")}
  if(ladderAt(r)){const[x,y]=on(r,ladderAt(r)*3.9,-4.2);badge(g,"ladder",x,y,b,"#ffc857")}
  if(r.type==="chest"){const[x,y]=on(r,0,0),G=HOARD.GRADE[r.grade||0];badge(g,r.opened?"open":"chest",x,y,b*1.1,r.opened?"#6a5f8c":G.hex,r.opened)}
  else if(r.type==="boss"){if(!me){const[x,y]=on(r,0,0);badge(g,"skull",x,y,b*1.35,"#ff5d7a")}}
  else if(!me){const[x,y]=on(r,0,0),n=(r.foes||[]).filter(f=>f.hp>0).length;if(!r.done&&n){for(let i=0;i<min(4,n);i++)dot(g,x+(i-(min(4,n)-1)/2)*7*u,y,2.3*u,"#ff5d7a")}else if(r.done&&/slime|zombie/.test(r.type)&&!r.stairs&&!ladderAt(r))put(g,"tick",x,y,9*u)}
  if(!me)for(const q of mates())if(q.room===r.i){const[x,y]=on(r,5,-5);badge(g,q.hp===0?"what":"sword",x,y,b*.8,q.hp===0?"#ff5d7a":"#5ff5e0")}}
 if(cur.floor!==fl)return;const L=(x,z)=>on(cur,x,z);
 for(const c of crates){if(c.k==="pot"||c.k==="big"||c.k==="wall")continue;const[x,y]=L(c.x,c.z),q=2.1*u;if(c.k){dot(g,x,y,2.3*u,c.k==="keg"?"#ff6a3a":"#ffd23c");continue}g.fillStyle=INK;g.fillRect(x-q-u,y-q-u,q*2+2*u,q*2+2*u);g.fillStyle="#d69a55";g.fillRect(x-q,y-q,q*2,q*2);g.fillStyle="#8a5a2c";g.fillRect(x-q,y-u*.5,q*2,u)}
 for(const d of drops){const[x,y]=L(d.m.position.x,d.m.position.z),q=(isGear(d.kind)?3.2:2.1)*u;g.save();g.translate(x,y);g.rotate(PI/4);g.fillStyle=INK;g.fillRect(-q-.8*u,-q-.8*u,q*2+1.6*u,q*2+1.6*u);g.fillStyle=hexOf(hueOf(d.kind)||0xffe08a);g.fillRect(-q,-q,q*2,q*2);g.restore()}
 for(const f of foes){if(f.hp<=0||f.hid)continue;const[x,y]=L(f.m.position.x,f.m.position.z);if(f.type==="boss"){badge(g,"skull",x,y,b*1.25,f.stun>0?"#ffc857":"#ff5d7a");continue}
  const s=(f.champ?4.6:f.kind==="nest"?4.4:3.1)*u;if(f.kind==="nest"){dot(g,x,y,s,"#d0407e");dot(g,x,y,s*.4,"#ffd0e4")}else{arrow(g,x,y,s,PI-f.m.rotation.y+v.a,f.champ?"#ffb03d":"#ff5d7a");if(f.champ)put(g,"crown",x,y-7*u,8*u)}}
 for(const a of allies){const[x,y]=L(a.m.position.x,a.m.position.z);arrow(g,x,y,3.6*u,PI-a.m.rotation.y+v.a,"#8aa0ff")}
 for(const q of mates())if(q.room===cur.i&&q.m){const[x,y]=L(q.m.position.x,q.m.position.z);if(q.hp===0){if(sin(clock*8)>-.3)badge(g,"what",x,y,b*.9,"#ff5d7a")}else arrow(g,x,y,4.2*u,PI-q.m.rotation.y+v.a,"#5ff5e0");if(v.big)text(g,q.name,x,y-13*u,11*u,"#bffcf2")}
 if(P){const[x,y]=L(P.m.position.x,P.m.position.z),a=PI-P.m.rotation.y+v.a;cone(g,x,y,26*u,a);arrow(g,x,y,5*u,a)}}
let fitT=0,U=1;
function small(c){if(fitT--<=0||c.scale_===undefined){fitT=24;c.scale_=fit(c,420)}return c.scale_}
function dungeon(){const c=$("map"),g=c.getContext("2d");if(!rooms||!cur||!cur.doors.length)return;const u=small(c),S=c.width;
 if(!cur.shot&&cur.g&&!(cur.fade>0)&&!J.intro&&!climb)shoot_(cur);
 g.setTransform(1,0,0,1,0,0);g.fillStyle="#120c28";g.fillRect(0,0,S,S);const D=span(),v={g,W:S,H:S,u,a:turnCam,k:S/28,cx:cur.x*D+(P?P.m.position.x:0),cz:cur.y*D+(P?P.m.position.z:0)};
 rooms_(v,cur.floor);rim(g,S,u)}
// ================= outdoors =================
const here=()=>{const o=OFF[lobby.place]||[0,0],p=P.m.position;return[p.x+o[0],p.z+o[1]]},knowsTown=k=>k==="hub"?known(0,-EDGE-14)||known(0,-EDGE-2):known(EDGE+20,0)||known(EDGE+2,0);
// what stands in a town, in the wilds' own steps
function townSpots(){const l=[];for(const k in TOWNS){const T=TOWNS[k],[X,Z]=OFF[k],add=(g,x,z,c,n)=>{if(known(X+x,Z+z))l.push([g,X+x,Z+z,c,n])};if(k==="hub")for(const m of YULE.marks())add(...m);for(const d of T.doors)add(d.k==="bank"?"coin":"bag",...spun(d,0,-1.6),d.k==="bank"?"#ffc857":"#ff9a6a",d.k==="bank"?"Bank":"Shop");add("scroll",T.board[0],T.board[1],"#ffe9b0","Bounties");if(T.stone)add("infuse",T.stone[0],T.stone[1],"#b9a2ff","Infuse");if(T.pot)add("pot",T.pot[0],T.pot[1],"#ff9ade","Brew");if(T.forge)add("forge",T.forge[0],T.forge[1],"#ff9a5a","Smelt");add("portal",T.portal.x,T.portal.z,"#c78bff","Home");add(open_(T.stop.k)?"skull":"door",T.stop.x,T.stop.z-1,open_(T.stop.k)?"#ff5d7a":"#7a7398",open_(T.stop.k)?DUNGEONS[T.stop.k].name:"Closed")}return l}
const people=()=>othersOut().filter(q=>q!==net);
function ground(v){const{g,k}=v,p=land();g.save();g.translate(v.W/2,v.H/2);g.rotate(v.a);g.scale(k,k);g.translate(-v.cx,-v.cz);g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";if(p)g.drawImage(p,-LAND/2,-LAND/2,LAND,LAND);else{g.fillStyle="#2f5c40";g.fillRect(-LAND/2,-LAND/2,LAND,LAND)}g.drawImage(fog(),-LAND/2,-LAND/2,LAND,LAND);g.restore()}
const marksOf=()=>[["Retreat",0,-EDGE-3,"#b78bff",castle,knowsTown("hub")],["Gravemoor",EDGE+3,0,"#8fe8ff",castle,knowsTown("bone")],...Object.keys(ZONES).map(k=>[ZONES[k].name,ZONES[k].stop.x,ZONES[k].stop.z,ZONES[k].hue,zoneMark,seenPlaces.has(k)])].filter(m=>m[5]);
function outdoors(){const c=$("wmap").firstChild,g=c.getContext("2d"),u=small(c),S=c.width,[X,Z]=here(),v={g,W:S,H:S,u,a:turnCam,k:S/50,cx:X,cz:Z},at=(x,z)=>spot_(v,x,z),in_=(x,y,m=8)=>x>-m*u&&y>-m*u&&x<S+m*u&&y<S+m*u;
 g.setTransform(1,0,0,1,0,0);g.fillStyle=FOG;g.fillRect(0,0,S,S);ground(v);
 if(lobby.wild)for(const n of findsNear())if(n.up&&n.kind==="cache"&&known(n.x,n.z)){const[x,y]=at(n.x,n.z);if(in_(x,y))put(g,"chest",x,y,9*u)}
 const[ox,oz]=OFF[lobby.place];for(const d of drops){const[x,y]=at(d.m.position.x+ox,d.m.position.z+oz);if(in_(x,y))dot(g,x,y,1.9*u,hexOf(hueOf(d.kind)||0xffe08a))}
 for(const q in PLACES){const[a,b]=placeXZ(q);if(!known(a,b))continue;const[x,y]=at(a,b);if(!in_(x,y))continue;seenPlaces.has(q)?badge(g,KIND[PLACES[q]]||"star",x,y,6.4*u,DIG_HUE[PLACES[q]]||"#ffc857"):badge(g,"what",x,y,5.2*u,"#7a68b8")}
 for(const[i,a,b,h]of townSpots()){const[x,y]=at(a,b);if(in_(x,y))badge(g,i,x,y,6.6*u,h)}
 if(lobby.wild){const hot=rare().length;for(const[a,b]of PONDS){const[x,y]=at(a,b);if(in_(x,y,4)&&known(a,b))badge(g,"fish",x,y,5.6*u,hot?"#ffd45e":"#5fb4e8")}}
 for(const q of people()){const[x,y]=at(q.px,q.pz),m=7*u;arrow(g,max(m,min(S-m,x)),max(m,min(S-m,y)),4*u,PI-(q.m?q.m.rotation.y:0)+v.a,"#5ff5e0")}
 rim(g,S,u);
 // whatever you have found stays on the rim, so there is always a way to head
 const M=S/2,l=marksOf(),far=m=>hypot(m[1]-X,m[2]-Z),areas=l.filter(m=>m[4]===zoneMark).sort((a,b)=>far(a)-far(b)).slice(0,1);
 for(const m of[...l.filter(m=>m[4]===castle&&!(TOWNS[lobby.place]&&(m[0]==="Retreat")===(lobby.place==="hub"))),...areas]){let[x,y]=at(m[1],m[2]);const dx=x-M,dy=y-M,f=min(1,(M-10*u)/max(abs(dx),abs(dy),1));x=M+dx*f;y=M+dy*f;m[4](g,x,y,5*u,m[3]);if(f<1)text(g,round(far(m)),x,y>M?y-10.5*u:y+11*u,8.5*u,"#fff")}
 const a=PI-P.m.rotation.y+v.a;cone(g,M,M,30*u,a);arrow(g,M,M,5.6*u,a)}
let landT=0,fogT=0;
// every frame outdoors: what you have come past, and the small map
function tick(dt){const hide=!!menu()||!!fallen||titled,w=$("wmap");if(w.hidden!==hide)w.hidden=hide;if(!P||titled||fallen)return;
 if((fogT-=dt)<0){fogT=.2;open_fog();const[x,z]=here();if(clear_(x,z,23))saveAt=saveAt||Date.now()+2500;if(saveAt&&Date.now()>saveAt){saveAt=0;save()}}
 if(!hide&&(landT-=dt)<0){landT=.045;outdoors()}}
// ================= the large map =================
let due=false,V=null,poke=new Map(),pinch=0,moved=false;
const can=()=>!menu()&&!win&&!dying&&!climb&&!(J.intro&&playing)&&(playing?!!cur:!!(lobby&&lobby.lands&&!fallen&&!titled));
const floors=()=>[...new Set(rooms.filter(r=>r.seen).map(r=>r.floor))].sort((a,b)=>b-a);
function open(){if(!can())return false;if(!playing)endGather();for(const k in keys)keys[k]=false;firing=false;V={dun:playing,fl:playing?cur.floor:0,z:1,x:0,y:0};aim_();$("bigmap").hidden=false;$("wmap").hidden=true;list();draw();SFX.play("page");return true}
function close(){if($("bigmap").hidden)return;$("bigmap").hidden=true;V=null;poke.clear();if(saveAt){saveAt=0;save()}}
// what fits on the page at first: the whole land, or every room you have found on this floor
function box(){if(!V.dun)return[-250,278,-296,250];const D=span(),l=rooms.filter(r=>r.seen&&r.floor===V.fl),x=l.map(r=>r.x*D),y=l.map(r=>r.y*D);return[min(...x)-13,max(...x)+13,min(...y)-13,max(...y)+13]}
function aim_(){const b=box();V.b=b;V.x=(b[0]+b[1])/2;V.y=(b[2]+b[3])/2;V.z=1}
const mine=()=>V.dun?[cur.x*span()+P.m.position.x,cur.y*span()+P.m.position.z]:here();
function zoom_(f,x,y){if(!V)return;const c=$("mcv"),z=max(1,min(V.dun?4:8,V.z*f)),k0=scale(c),r=c.getBoundingClientRect(),px=x===undefined?0:((x-r.left)/r.width-.5)*c.width,py=y===undefined?0:((y-r.top)/r.height-.5)*c.height;if(x===undefined&&V.z===1&&f>1)[V.x,V.y]=mine();const wx=V.x+px/k0,wy=V.y+py/k0;V.z=z;const k1=scale(c);if(x!==undefined){V.x=wx-px/k1;V.y=wy-py/k1}hold();due=true}
const scale=c=>{const b=V.b;return min(c.width/(b[1]-b[0]),c.height/(b[3]-b[2]),V.dun?26*(c.width/max(1,c.clientWidth)):1e9)*V.z};
// never let go of the edge: the middle of the page stays on the map
function hold(){const b=V.b,c=$("mcv"),k=scale(c),w=min((b[1]-b[0])/2,c.width/k/2),h=min((b[3]-b[2])/2,c.height/k/2),cl=(v,a,z)=>a>z?(a+z)/2:max(a,min(z,v));V.x=cl(V.x,b[0]+w,b[1]-w);V.y=cl(V.y,b[2]+h,b[3]-h)}
function draw(){if(!V)return;const c=$("mcv"),g=c.getContext("2d"),u=fit(c,1900);hold();const v={g,W:c.width,H:c.height,u,a:0,k:scale(c),cx:V.x,cz:V.y,big:true};g.setTransform(1,0,0,1,0,0);
 if(V.dun){g.fillStyle="#160e30";g.fillRect(0,0,v.W,v.H);const s=span()*v.k,[x0,y0]=spot_(v,-span()/2,-span()/2);g.strokeStyle="rgba(150,126,230,.09)";g.lineWidth=u;g.beginPath();for(let x=x0%s;x<v.W;x+=s){g.moveTo(x,0);g.lineTo(x,v.H)}for(let y=y0%s;y<v.H;y+=s){g.moveTo(0,y);g.lineTo(v.W,y)}g.stroke();rooms_(v,V.fl);return}
 g.fillStyle=FOG;g.fillRect(0,0,v.W,v.H);ground(v);const at=(x,z)=>spot_(v,x,z),taken=[],hold_=(x,y,r)=>taken.push([x-r,x+r,y-r,y+r]),on_=(x,y)=>x>-20*u&&y>-20*u&&x<v.W+20*u&&y<v.H+20*u,near=V.z>=2.4,late=[];
 // a name goes under what it belongs to. The big ones always stand, small ones only where nothing is in their way
 const name=(t,x,y,s,c,must)=>{g.font="800 "+s+"px Kanit,sans-serif";const w=g.measureText(t).width/2+3*u,X=max(w+3*u,min(v.W-w-3*u,x)),B=[X-w,X+w,y-s*.5,y+s*.5];if(!must&&taken.some(q=>B[0]<q[1]&&B[1]>q[0]&&B[2]<q[3]&&B[3]>q[2]))return;taken.push(B);late.push(()=>text(g,t,X,y,s,c))};
 // the names of the regions you have been to, large and pale under everything else
 if(V.z<2.6)for(const k in REALM.REG)if(!REALM.REG[k].zone){const[a,b]=REALM.atOf(k);if(!known(a,b))continue;const[x,y]=at(a,b);if(on_(x,y)){g.globalAlpha=.5;text(g,REALM.nameOf(k).toUpperCase(),x,y-24*u,13*u,REALM.hueOf(k));g.globalAlpha=1}}
 const main=marksOf().map(m=>[m,at(m[1],m[2])]).filter(([m,[x,y]])=>on_(x,y)&&!(near&&m[4]===castle)),small=[];
 for(const[m,[x,y]]of main){hold_(x,y,10*u);name(m[0],x,y+19*u,15*u,"#fff",true);const Z=Object.values(ZONES).find(z=>z.name===m[0]);if(Z)name(Z.boss,x,y+33*u,11.5*u,Z.hue,true)}
 // ponds you have found: gold round the edge while something rare is biting
 {const hot=rare().length;for(const[a,b]of ponds()){const[x,y]=at(a,b);if(!on_(x,y))continue;const r=(near?9:5.4)*u;badge(g,"fish",x,y,r,hot?"#ffd45e":"#5fb4e8");hold_(x,y,r);if(near)small.push([hot?"Rare fish":"Pond",x,y+17*u,12*u,hot?"#ffe08c":"#cfeaff"])}}
 for(const q in PLACES){const[a,b]=placeXZ(q);if(!known(a,b))continue;const[x,y]=at(a,b),on=seenPlaces.has(q);if(!on_(x,y))continue;const r=(on?near?9:6.6:near?7.4:5)*u;on?badge(g,KIND[PLACES[q]]||"star",x,y,r,DIG_HUE[PLACES[q]]||"#ffc857"):badge(g,"what",x,y,r,"#7a68b8");hold_(x,y,r);if(on&&V.z>=1.7)small.push([PLACE_NAME[PLACES[q]],x,y+(near?17:13)*u,(near?12:10)*u,"#ffe9b0"])}
 if(V.z>1.6)for(const[i,a,b,h,n]of townSpots()){const[x,y]=at(a,b);if(!on_(x,y))continue;badge(g,i,x,y,(near?9:5)*u,h);hold_(x,y,(near?9:5)*u);if(near)small.push([n,x,y+17*u,12*u,"#fff"])}
 for(const q of small)name(...q);for(const f of late)f();for(const[m,[x,y]]of main)m[4](g,x,y,9.5*u,m[3]);
 for(const q of people()){const[x,y]=at(q.px,q.pz);arrow(g,x,y,6*u,PI-(q.m?q.m.rotation.y:0),"#5ff5e0");text(g,q.name,x,y-15*u,12*u,"#bffcf2")}
 const[x,y]=at(...here()),a=PI-P.m.rotation.y;cone(g,x,y,40*u,a);arrow(g,x,y,8*u,a)}
// ---------- what is biting ----------
const FACE=new Map(),fishPic=(id,then)=>{let i=FACE.get(id);if(!i){FACE.set(id,i=new Image());i.src=itemIcons()[id]}if(!i.complete&&then)i.addEventListener("load",then,{once:true});return i};
const wait_=s=>{const m=round(s/60);return m<1?"in a moment":m===1?"in about a minute":m<90?"in about "+m+" minutes":"later"};
// the nearest water: a pond that has been found, or the sea if the shore is closer and has been seen
const waterNear=()=>{const[X,Z]=here(),p=pondNear(),c=max(0,SHORE.at(X,Z)),gx=SHORE.at(X+1,Z)-SHORE.at(X-1,Z),gz=SHORE.at(X,Z+1)-SHORE.at(X,Z-1),l=hypot(gx,gz)||1,x=X-gx/l*c,z=Z-gz/l*c;return c<(p?hypot(p[0]-X,p[1]-Z):60)&&known(x,z)&&abs(SHORE.at(x,z))<6?[x,z,1,round(c)]:p&&[p[0],p[1],0,round(hypot(p[0]-X,p[1]-Z))]};
// rare: whether something that seldom bites is biting now, for someone good enough to land it
const rare=()=>{const l=levelOf(xp.fish);return SHY.filter(f=>f[1]<=l&&f[3]())},ponds=()=>PONDS.filter(p=>known(p[0],p[1])),pondNear=()=>{const[X,Z]=here();return ponds().sort((a,b)=>hypot(a[0]-X,a[1]-Z)-hypot(b[0]-X,b[1]-Z))[0]};
function biting(go){const l=levelOf(xp.fish),can=FISH.filter(f=>f[1]<=l).reverse(),up=FISH.find(f=>f[1]>l),p=waterNear(),to=p?go(p[0],p[1],4):null,ic=id=>(g,x,y)=>{const r=16,i=fishPic(id,()=>g.drawImage(i,x-r,y-r,r*2,r*2));if(i.complete&&i.naturalWidth)g.drawImage(i,x-r,y-r,r*2,r*2)},low=s=>s.toLowerCase();
 const h=document.createElement("li");h.className="mhd";h.textContent="Biting now";$("mlist").append(h);
 const best=can[0],rest=can.slice(1,3).map(f=>low(nameOf(f[0])));row(ic(best[0]),"",nameOf(best[0]),(rest.length?"Also "+rest.join(" and ")+". ":"")+(p?(p[2]?p[3]<2?"The sea is right here":"The sea, "+p[3]+" steps":"Nearest pond "+p[3]+" steps"):"Find a pond or the shore to fish"),to,"bite");
 for(const[id,lv,,]of SHY){const w=id==="moonfin"?WEATHER.moon():WEATHER.rain(),on=w&&w.on&&lv<=l,when=lv>l?"Needs Fishing "+lv:!w?WEATHER.on()?id==="moonfin"?"Only at night":"Only in the rain, and none is on its way":"Needs day, night and weather turned on":on?(id==="moonfin"?"Until morning, ":"While it rains, ")+wait_(w.secs).replace("in a moment","a moment left").replace("in about a","about a").replace("in about","about").replace(/(minutes?)$/,"$1 left"):(id==="moonfin"?"Comes out at night, ":"Comes out in the rain, ")+wait_(w.secs);
  row(ic(id),"",nameOf(id),when,on?to:null,on?"rare bite":"off bite")}
 if(up)row(ic(up[0]),"",nameOf(up[0]),"Next one, at Fishing "+up[1],null,"off bite")}
const row=(ic,c,t,sub,go,cls)=>{const li=document.createElement("li"),b=document.createElement(go?"button":"span"),i=canvas(36),n=document.createElement("b"),s=document.createElement("small");i.className="ic";const g=i.getContext("2d");typeof ic==="function"?ic(g,18,18,11,c):badge(g,ic,18,18,14.5,c);n.textContent=t;s.textContent=sub;if(cls&&cls.includes("bite")){const x=document.createElement("span");x.className="bx";x.append(n,s);b.append(i,x)}else b.append(i,n,s);if(go)b.onclick=go;if(cls)li.className=cls;li.append(b);$("mlist").append(li)};
function list(){const el=$("mlist"),tabs=$("mfloors");el.innerHTML=tabs.innerHTML="";const go=(x,z,k=3)=>()=>{V.z=max(V.z,k);V.x=x;V.y=z;hold();due=true;SFX.play("tap")};
 if(V.dun){const D=span(),fl=floors();$("mhead").textContent=theme.name;$("mcv").setAttribute("aria-label","Map of "+theme.name);
  if(fl.length>1)for(const f of fl){const b=document.createElement("button");b.textContent=floorName(f);b.setAttribute("aria-pressed",f===V.fl);b.onclick=()=>{V.fl=f;aim_();list();due=true;SFX.play("page")};tabs.append(b)}
  const l=rooms.filter(r=>r.seen&&r.floor===V.fl),to=r=>go(r.x*D,r.y*D,1.6);
  for(const r of l)if(r.stairs)row(r.stairs.dir>0?"up":"down","#ffc857",r.stairs.dir>0?"Stairs up":"Stairs down","",to(r));for(const r of l)if(ladderAt(r))row("ladder","#ffc857","Ladder out","",to(r));
  for(const r of l)if(r.type==="chest")row(r.opened?"open":"chest",r.opened?"#6a5f8c":HOARD.GRADE[r.grade||0].hex,HOARD.GRADE[r.grade||0].name,r.opened?"Opened":"Not opened yet",to(r),r.opened?"off":"");
  const gate=l.find(r=>r.type==="boss")||l.find(r=>r.doors.some(n=>n&&n.type==="boss"));if(gate)row("skull","#ff5d7a",theme.boss||"The Big Fella",gate.type==="boss"?"Boss room":"The boss door",to(gate));
  const left=l.reduce((a,r)=>a+r.doors.filter(n=>n&&!n.seen&&n.type!=="boss").length,0);if(left)row("what","#7a68b8",left===1?"1 way not taken":left+" ways not taken","");
  $("mnote").textContent=l.length+(l.length===1?" room found":" rooms found");return}
 // standing at a star stone: where it can take you
 if(REALM.picking){const[X,Z]=here(),me=REALM.picking;$("mhead").textContent="Travel to";for(const q of REALM.stars().filter(q=>q!==me&&(REALM.awake(q)||known(...placeXZ(q))))){const[a,b]=placeXZ(q),on=REALM.awake(q);row("star",on?"#ffe08a":"#7a68b8",REALM.starName(q),on?round(hypot(a-X,b-Z))+" steps":"Asleep. Wake it by hand first",on?()=>REALM.go(q):null,on?"":"off")}$("mnote").textContent=REALM.stars().filter(REALM.awake).length+" of "+REALM.stars().length+" star stones awake";return}
 const[X,Z]=here(),far=(x,z)=>round(hypot(x-X,z-Z)),zone=lobby.wild&&lobby.wild.zone;$("mhead").textContent=TOWNS[lobby.place]?TOWNS[lobby.place].name:zone&&ZONES[zone]?ZONES[zone].name:REALM.here()?REALM.nameOf(REALM.here()):"The wilds";$("mcv").setAttribute("aria-label","Map of the land");
 for(const m of marksOf().sort((a,b)=>far(a[1],a[2])-far(b[1],b[2])))row(m[4],m[3],m[0],far(m[1],m[2])+" steps",go(m[1],m[2]));
 for(const q of Object.keys(PLACES).filter(q=>seenPlaces.has(q)).sort((a,b)=>far(...placeXZ(a))-far(...placeXZ(b))).slice(0,6))row(KIND[PLACES[q]]||"star",DIG_HUE[PLACES[q]]||"#ffc857",PLACE_NAME[PLACES[q]],far(...placeXZ(q))+" steps",go(...placeXZ(q),4));
 {const h=document.createElement("li");h.className="mhd";h.textContent="Regions";$("mlist").append(h);for(const k of Object.keys(REALM.REG).filter(k=>REALM.placesIn(k).some(q=>seenPlaces.has(q))).sort((a,b)=>REALM.share(b)-REALM.share(a))){const p=REALM.progress(k),full=REALM.done(k);row("star",REALM.hueOf(k),REALM.nameOf(k),full?"Complete":REALM.HOW[REALM.REG[k].how]+". "+p.filter(q=>q[1]<q[2]).map(q=>q[2]>1?q[0]+" "+q[1]+" of "+q[2]:q[0]).join(", "),go(...REALM.atOf(k),2),"bite")}}
 biting(go);
 $("mnote").textContent=round(explored()*100)+"% explored, "+[...seenPlaces].filter(q=>PLACES[q]).length+" of "+Object.keys(PLACES).length+" places found"}
let bigT=0;
function bigTick(dt){if(!playing&&lobby&&lobby.lands)tick(dt);if(!V)return;if(win||dying||V.dun!==playing||(playing&&!cur)){close();return}if((bigT-=dt)<0||due){bigT=.1;due=false;draw();RECALL.button()}}
// the right stick moves the page
function stick(x,y,dt){if(!V||hypot(x,y)<.25)return;const k=scale($("mcv"))/($("mcv").width||1);V.x+=x*dt*.9/k;V.y+=y*dt*.9/k;hold();due=true}
function wire(){const c=$("mcv");$("mapbox").onclick=()=>{$("mapbox").blur();open()};$("wmap").onclick=()=>{$("wmap").blur();open()};$("mclose").onclick=close;$("mbeam").onclick=()=>{close();RECALL.start()};$("bigmap").addEventListener("click",e=>{if(e.target===$("bigmap"))close()});
 $("mzin").onclick=()=>zoom_(1.6);$("mzout").onclick=()=>zoom_(1/1.6);$("mme").onclick=()=>{if(V.dun&&V.fl!==cur.floor){V.fl=cur.floor;aim_();list()}V.z=max(V.z,V.dun?1.8:3);[V.x,V.y]=mine();hold();due=true;SFX.play("tap")};
 c.addEventListener("wheel",e=>{e.preventDefault();zoom_(e.deltaY<0?1.2:1/1.2,e.clientX,e.clientY)},{passive:false});
 c.addEventListener("pointerdown",e=>{e.preventDefault();c.setPointerCapture(e.pointerId);poke.set(e.pointerId,[e.clientX,e.clientY])});
 c.addEventListener("pointermove",e=>{const w=poke.get(e.pointerId);if(!w||!V)return;const r=c.getBoundingClientRect(),k=scale(c)/c.width*r.width;if(poke.size===1){V.x-=(e.clientX-w[0])/k;V.y-=(e.clientY-w[1])/k;hold();due=true}poke.set(e.pointerId,[e.clientX,e.clientY]);if(poke.size===2){const[a,b]=[...poke.values()],d=hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom_(d/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);pinch=d}});
 const up=e=>{poke.delete(e.pointerId);pinch=0};c.addEventListener("pointerup",up);c.addEventListener("pointercancel",up)}
function keyDown(code){if(!V)return false;if(code==="Equal"||code==="NumpadAdd"){zoom_(1.4);return true}if(code==="Minus"||code==="NumpadSubtract"){zoom_(1/1.4);return true}const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]}[code];if(!d)return false;stick(d[0]*2.5,d[1]*2.5,.05);return true}
return{dungeon,bigTick,open,close,can,stick,wire,keyDown,known,explored,land,clear:clear_,view:()=>V,put,badge,art,fogged:()=>been}})();
