// The tree plot at home: a seed from a tree in the wilds goes in, and what comes up can be chopped again and again. Every felled tree has a small chance to leave a seed
"use strict";
window.GROVE=(()=>{const{sin,cos,PI,min,max,floor,ceil,random}=Math,TAU=PI*2;
// secs: how long it takes to grow, looks: how it can look, k: size
const TREES={oak:{seed:"t_oak",name:"Acorn",secs:300,looks:["dusk","moss","teal"],as:"oak"},palm:{seed:"t_palm",name:"Palm nut",secs:360,looks:["sea"],as:"palm"},pine:{seed:"t_pine",name:"Pine cone",secs:480,looks:["cold"],as:"pine"},ember:{seed:"t_ember",name:"Emberleaf seed",secs:900,looks:["ember"],as:"ember"}};
const KINDS=Object.keys(TREES),ITEMS=KINDS.map(k=>[TREES[k].seed,TREES[k].name]),HUES={t_oak:0xc98a4a,t_palm:0x9a6a44,t_pine:0x8a5a3a,t_ember:0xff8a3c},PRICE={t_oak:[8],t_palm:[10],t_pine:[16],t_ember:[34]},ODDS=.12;
const has=k=>Object.hasOwn(TREES,k),ofSeed=id=>KINDS.find(k=>TREES[k].seed===id),wild=k=>FINDS[k],can_=k=>workLvl("wood")>=wild(k).lv;
const about=id=>{const k=ofSeed(id);return k?"Grows into a "+wild(k).name.toLowerCase()+" in "+TREES[k].secs/60+" minutes. Plant it in a tree plot at home.":""};
// a tree has come down: now and then there is a seed in it
function shed(kind,x,z){if(!has(kind)||random()>=ODDS)return false;yields(TREES[kind].seed,1,x,z,1.5);SFX.play("gem",{delay:.2,vol:.7});return true}
// ---------- the seeds themselves ----------
const part_=(g,f)=>{const k=PROPS.kit();f(k);const m=PROPS.fused(k);g.add(m);return m};
function model(g,id){const k=ofSeed(id);if(!k)return false;const T=PROPS.tint;part_(g,b=>{
 if(k==="oak"){b.t([[0,-.24],[.05,-.2],[.13,-.08],[.15,.03],[.14,.07]],0,0,0,0xd79a52,{n:12});b.t([[.17,.03],[.19,.07],[.17,.14],[.09,.2],[0,.21]],0,0,0,0x7a4b2c,{n:12});for(let i=0;i<8;i++){const a=i/8*TAU;b.o(.035,cos(a)*.165,.09,sin(a)*.165,0x8f5c36,{n:5})}b.l([[0,.2,0],[.03,.28,0]],.022,0x5f3a24);b.v(.12,.26,0,.1,{c:0x4f9a58,n:4})}
 else if(k==="pine")for(let i=0;i<6;i++){const r=[.07,.13,.155,.14,.105,.06][i],y=-.2+i*.075;b.t([[r*.6,y-.03],[r,y+.02],[r*.75,y+.05]],0,0,0,i%2?0x8a5a3a:0xa06c46,{n:9,ry:i*.35})}
 else if(k==="palm"){b.o(.2,0,-.02,0,0x7a4f32,{n:11,sy:.95});for(const[x,y]of[[-.05,.06],[.05,.06],[0,-.02]])b.o(.026,x,y,.185,0x3a2418,{n:6});for(let i=0;i<5;i++){const a=i*1.257;b.l([[cos(a)*.03,.18,sin(a)*.03],[cos(a)*.09,.25,sin(a)*.09]],.016,0xc79a62)}}
 else{b.t([[0,-.22],[.08,-.14],[.14,0],[.11,.1],[.03,.22],[0,.24]],0,0,0,0xe8662c,{n:10});b.t([[.142,-.02],[.146,0],[.13,.05]],0,0,0,0xffb04a,{n:10,cap:false,g:1});b.b(.1,.2,.02,.12,.16,0,0xffc65a,{rz:-.7,e:.01,g:1})}});return true}
// ---------- the plot ----------
{const W=[0x8a5a33,0x7a4b2c,0x9c6b3f],p=PROPS.P.treeplot={name:"Tree plot",cat:"farm",lv:1,xp:20,w:2,d:2,out:1,walk:true,lay:1,cost:{wood:8,stone:4},desc:"Plant a seed from a tree in the wilds. What grows can be chopped, and grows back.",make(k){
 k.b(1.7,.1,1.7,0,.06,0,0x4a3024,{e:.03});k.t([[.78,.08],[.6,.15],[.3,.19],[0,.2]],0,0,0,0x5c3d2c,{n:12});
 for(const s of[-1,1]){k.b(1.86,.17,.13,0,.085,s*.88,W[0],{e:.03});k.b(.13,.17,1.7,s*.88,.085,0,W[2],{e:.03});for(const q of[-1,1]){k.b(.19,.27,.19,s*.88,.135,q*.88,W[1],{e:.035});k.b(.21,.05,.21,s*.88,.28,q*.88,W[2],{e:.02})}}
 for(const[x,z,r]of[[-.5,.46,.08],[.54,.3,.06],[.34,-.56,.09],[-.6,-.28,.05],[.12,.62,.05]])k.o(r,x,.13,z,0x8a84b0,{sy:.6,n:6});for(const[x,z]of[[-.32,-.55],[.6,-.12],[-.6,.12]])k.v(x,.16,z,.09,{c:0x4f9a58,n:6})}};p.w=2;p.d=2}
const is=k=>k==="treeplot",planted=it=>is(it.k)&&has(it.g);
const fast=it=>aid(it,"well")?1.35:1,grown=it=>min(1,max(0,(Date.now()-it.t)/1000*fast(it)/TREES[it.g].secs)),left=it=>max(1,ceil((1-grown(it))*TREES[it.g].secs/fast(it))),stage=it=>{if(!planted(it))return"";const g=grown(it);return it.g[0]+(g>=1?3:g>=.6?2:g>=.2?1:0)};
const look=it=>{const l=TREES[it.g].looks;return l[(it.x*7+it.y*3)%l.length]},turn=it=>it.x*2.1+it.y,SIZE=[.2,.42,.68,.98];
const put=(kind,l,x,z,k,t,y)=>NATURE.set(kind,l,x,z,k,t,1,{half:.2*k,y});
// a stump stays until the new shoot is as high as your knee
function draw(it,X,Z,solids){if(!planted(it))return;const s=+stage(it)[1],T=TREES[it.g];if(s===0&&it.f){put("stump",it.g==="pine"?"cold":it.g==="ember"?"ember":"dusk",X,Z,1.05,turn(it),.1);put(T.as,look(it),X+.3,Z+.26,.17,turn(it),.12)}else put(T.as,look(it),X,Z,SIZE[s],turn(it),.12);if(s||it.f)solids.push([X-.36,X+.36,Z-.36,Z+.36])}
// ---------- what you do at it ----------
function uses(it,X,Z){if(!planted(it))return{at:[X,Z],text:"Plant a tree",go:()=>openStation(it,"grove",[X,Z])};if(grown(it)<1)return{off:true,text:clockText(left(it))};const d=wild(it.g);if(!can_(it.g))return{off:true,text:SKILL.wood+" "+d.lv};return{at:[X,Z],text:d.verb,go:()=>{task={t:0,hits:6,tree:it,n:{verb:d.verb,item:"wood"},x:X,z:Z,hit:0};P.m.rotation.y=Math.atan2(X-P.m.position.x,Z-P.m.position.z)}}}
function show(el){const it=stationAt&&stationAt.it;store(el,"grove",{top:(e,mk)=>{e.id="have";const n=workLvl("wood");mk("b","",SKILL.wood+" level "+n,e);const s=mk("span","","",e);mk("i","","",s).style.width=toNext(xp.wood||0)+"%";mk("p","","Trees in the wilds drop a seed now and then when you chop them down.",e)},items:KINDS.map(k=>{const d=wild(k),T=TREES[k],n=stock(T.seed);return{id:T.seed,name:T.name,n:n||0,tag:T.secs/60+" min",low:can_(k)?0:d.lv,lowText:"Needs "+SKILL.wood+" level "+d.lv,desc:"Grows into a "+d.name.toLowerCase()+" in "+T.secs/60+" minutes, and grows back each time you chop it. "+(n?"You have "+n+".":"You have none yet."),acts:[{t:"Plant",sub:"in this plot",off:!n||!it,go:()=>plant(it,k)}]}})})}
function plant(it,k){const T=TREES[k];if(!it||planted(it)||stock(T.seed)<1)return;spend(T.seed,1);it.g=k;it.t=Date.now();delete it.f;saveVault();saveHome();closeVault();drawHome();const[X,Z]=midOf(it.k,it.x,it.y,it.r);spark(X,Z,0x7dffa0,.4);SFX.play("step_dirt",{vol:1.5});say(T.name+" planted")}
function refund(it){if(planted(it))gather_(TREES[it.g].seed,1)}
// it comes down away from you, and what is in it lies on the ground
let fall=null;
function felled(it,X,Z){const d=wild(it.g),n=d.n[0]+rand(d.n[1]-d.n[0]+1),p=P.m.position,l=Math.hypot(X-p.x,Z-p.z)||1,was=heap,g=new THREE.Group();heap={grown:[]};const r=rise;rise=0;put(TREES[it.g].as,look(it),0,0,SIZE[3],turn(it),0);NATURE.pour(heap.grown,g);heap=was;rise=r;g.position.set(X,.12,Z);world.add(g);if(fall)drop_();fall={g,t:0,X,Z,place:lobby,ax:new THREE.Vector3((Z-p.z)/l,0,-(X-p.x)/l)};
 it.t=Date.now();it.f=1;yields("wood",n,X,Z,1.1);if(d.rare)for(let i=0;i<n;i++)if(random()<d.rare[1]*.5){yields(d.rare[0],1,X,Z,1.3);break}shed(it.g,X,Z);saveVault();saveHome();drawHome();SFX.play("tree_fall",{x:X,z:Z});gainXp("wood",d.xp*n);JOBS.did("wood",n);tally("tree")}
function drop_(){fall.g.parent&&fall.g.parent.remove(fall.g);fall.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();NATURE.drop(o)});fall=null}
function tick(dt){if(!fall)return;const f=fall;if(f.place!==lobby){drop_();return}f.t+=dt;const s=min(1,f.t/.95);f.g.quaternion.setFromAxisAngle(f.ax,1.5*s*s*s);if(s>=1&&!f.down){f.down=true;if(!calm)shake=max(shake,.1);DEEDS.leaves(f.X-f.ax.z*1.6,f.Z+f.ax.x*1.6,"leaf",14,.3,1.2,0)}if(s>=1)f.g.scale.setScalar(max(.01,1-(f.t-.95)/.4));if(f.t>1.35)drop_()}
return{TREES,KINDS,ITEMS,HUES,PRICE,has,is,about,shed,model,planted,stage,draw,uses,show,plant,refund,felled,tick,_:{grown,left,odds:ODDS}}})();
