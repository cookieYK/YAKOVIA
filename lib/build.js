// Building with a mouse or a finger: point at a thing itself, not at the floor behind it. What you point at lights up, what you choose gets its buttons right beside it,
// and it can be dragged to another square. Placing, moving and what it all costs is in index.html; this only says what you mean
"use strict";
window.BUILD=(()=>{const T=THREE,{max,min,hypot}=Math,boxes=new WeakMap(),at=new T.Vector3(),v2=new T.Vector2(),hit=new T.Vector3();
let el=null,frame=null,grab=null,right=null;
const mouse=()=>using==="keys";
// ---------- what is under the pointer ----------
// the room a thing takes up, as it is drawn
function boxOf(it){const key=[it.k,it.x,it.y,it.r,it.w||"",it.k==="crop"?stageOf(it):""].join(),old=boxes.get(it);if(old&&old.key===key)return old.b;const g=new T.Group(),m=pieceShape(it.k,it.r,it.x,it.y,it,it.c),[X,Z]=midOf(it.k,it.x,it.y,it.r),[w,d]=spanOf(it.k,it.r);g.add(m);g.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g);m.traverse(NATURE.drop);
 if(b.isEmpty())b.set(new T.Vector3(-w/2,0,-d/2),new T.Vector3(w/2,.1,d/2));if(layAt(it.k,it.x,it.y,it.r)!==2){b.min.x=min(b.min.x,-w*.42);b.max.x=max(b.max.x,w*.42);b.min.z=min(b.min.z,-d*.42);b.max.z=max(b.max.z,d*.42)}b.max.y=max(b.max.y,b.min.y+.08);b.translate(at.set(X,.01,Z));boxes.set(it,{key,b});return b}
function cast(x,y){const r=$("stage").getBoundingClientRect();ray.setFromCamera(v2.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),activeCam());return ray.ray}
function pick(x,y){const q=cast(x,y);let best=null,far=1e9;for(const it of home.items){if(!hereNow(it))continue;if(!q.intersectBox(boxOf(it),hit))continue;const d=hit.distanceTo(q.origin);if(d<far){far=d;best=it}}return best}
function floorAt(x,y){return cast(x,y).intersectPlane(floorPlane,hit)?[hit.x,hit.z]:null}
// ---------- choosing ----------
function choose(it){if(!build)return;if(it&&it!==build.sel)SFX.play("tap");build.sel=it||null;build.said=null}
function letGo(){build.hold=false;build.sel=null;build.key="";build.said=null;drawBuild()}
// one step back: what you carry goes back to where it was, then the piece in your hand, then the choice, then building itself
function back(){if(!build)return;if(build.lift)drop();else if(build.move)moveThis();else if(build.hold&&mouse()){SFX.play("tap");letGo()}else if(build.sel){build.sel=null;build.said=null;SFX.play("tap")}else endBuild()}
// turn a thing where it stands, to the next way round that fits
function turnThere(){const it=build.there;if(!it||PIECES[it.k].style)return;const was=build.move;let to=null;if(PIECES[it.k].lay!==2&&!TROPHY.of(it.k)){build.move=it;for(let i=1;i<4&&to===null;i++)if(!whyNot(it.k,it.x,it.y,(it.r+i)%4))to=(it.r+i)%4;build.move=was}if(to===null){SFX.play("no");say("There is no space to turn it here");return}it.r=to;saveHome();drawHome();build.said=null;SFX.play("tap")}
// ---------- pointer ----------
const over=e=>!!e.target.closest("#build,#bsel");
function down(e){if(e.pointerType!=="mouse")return false;build.mouse=[e.clientX,e.clientY];if(e.button===2){right=[e.clientX,e.clientY,Date.now()];return false}if(e.button!==0)return true;grab={x:e.clientX,y:e.clientY,it:build.move||build.lift?null:pick(e.clientX,e.clientY),drag:false};return true}
function move(e){if(e.pointerType!=="mouse")return;build.over=over(e);if(build.over){build.hover=null;return}build.mouse=[e.clientX,e.clientY];
 if(grab&&grab.it&&!grab.drag&&hypot(e.clientX-grab.x,e.clientY-grab.y)>9){grab.drag=true;if(home.items.includes(grab.it)){build.there=build.sel=grab.it;moveThis()}}}
function up(e){if(e.pointerType==="mouse"){if(e.button===2){const r=right;right=null;if(r&&hypot(e.clientX-r[0],e.clientY-r[1])<8&&Date.now()-r[2]<400&&(build.lift||build.move||build.hold||build.sel))back();return}
  const g=grab;grab=null;if(!g||over(e))return;build.mouse=[e.clientX,e.clientY];buildTick();if(g.drag){if(build.move&&!build.why)put();return}
  if(hypot(e.clientX-g.x,e.clientY-g.y)>12)return;if(build.lift||build.move||build.wild){put();return}if(build.hold&&!build.why){put();return}
  const it=pick(e.clientX,e.clientY);if(!it&&!build.hold&&onHouse(e.clientX,e.clientY)){lift();return}if(it){build.hold=false;build.key="";choose(it);drawBuild()}else if(build.hold)SFX.play("no");else choose(null);return}}
// a finger: on a thing it chooses that, on the floor (or a rug or path, which things can stand on) it aims there
function tap(x,y){const it=build.move||build.lift?null:pick(x,y);if(it&&layAt(it.k,it.x,it.y,it.r)!==0){choose(it);return}build.sel=null;const f=floorAt(x,y);if(f)build.aim=f}
// ---------- picking up the house itself ----------
// it goes with you, a quarter turn at a time, and stands again wherever there is space for it
const dropBox=new T.Box3();
function onHouse(x,y){if(indoors())return false;const q=cast(x,y);return HOUSE.plan().some(b=>{if(b[1]-b[0]<3)return false;const[x0,x1,z0,z1]=ISLAND.block(b);dropBox.min.set(x0,0,z0);dropBox.max.set(x1,3.4,z1);return!!q.intersectBox(dropBox,hit)})}
function lift(){if(!build||indoors()||build.move||HOUSE.busy())return;const s=ISLAND.spot(),p=P.m.position;build.lift={was:[...s],at:[...s],r:s[2]};build.sel=build.hover=null;build.hold=false;build.wild=0;build.there=null;build.said=null;if(build.ghost)world.remove(build.ghost);build.key="";lines(null);$("bsel").hidden=true;if(!mouse())build.aim=null;build.near=mouse()?null:[s[0]-p.x,s[1]-p.z];
 const g=build.ghost=new T.Group();g.userData.fixed=true;for(const[l,h]of[[HOUSE.plan(),.05],[[ISLAND.FRONT],.045]])for(const[x0,x1,z0,z1]of l){const m=new T.Mesh(new T.PlaneGeometry(x1-x0-.06,z1-z0-.06),ghostMats[0]);m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,h,(z0+z1)/2+8);g.add(m)}
 world.add(g);build.bad=build.lab=null;SFX.play("crate");SFX.play("rock_break",{vol:.5});$("bcancel").hidden=$("bturn").hidden=false;$("bcancel").textContent="Put back";$("bput").textContent="Set down";$("bdye").hidden=true;drawBuild();$("bturn").disabled=false}
const stand_=(q,up)=>{const g=HOUSE.state().yard.g,[x,z]=ISLAND.there(0,0,q);g.position.set(x,up,z);g.rotation.y=q[2]*Math.PI/2};
function carry(){const l=build.lift,p=P.m.position;let X,Z;if(build.aim)[X,Z]=build.aim;else if(mouse())[X,Z]=l.at;else{const a=P.m.rotation.y,w=walk();if(w)build.near=null;if(build.near)[X,Z]=[p.x+build.near[0],p.z+build.near[1]];else{X=p.x+Math.sin(a)*7;Z=p.z+Math.cos(a)*7}}
 const q=[max(-30,min(30,Math.round(X))),max(-34,min(16,Math.round(Z))),l.r];if(q.join()!==l.at.join()||build.bad===null){l.at=q;build.why=ISLAND.siteWhy(q)}else if((l.t=(l.t||0)+1)%12===0)build.why=ISLAND.siteWhy(q);const bad=!!build.why,k=l.k=(l.k||0)+(.28-(l.k||0))*.2;stand_(q,k);build.ghost.position.set(q[0],0,q[1]);build.ghost.rotation.y=q[2]*Math.PI/2;
 if(build.bad!==bad){build.bad=bad;build.ghost.traverse(o=>{if(o.isMesh)o.material=ghostMats[bad?1:0]})}if(build.said!==build.why){build.said=build.why;$("bwhy").textContent=build.why||(mouse()?"Click to set your house down here. Right click puts it back":using==="pad"?"Walk to choose a spot, then set it down":"Tap a spot, or walk, then set it down");$("bwhy").className=bad?"no":"";$("bput").disabled=bad;const i=$("binfo");i.innerHTML="<b></b><span></span>";i.firstChild.textContent="Your house"}}
const walk=()=>{const[a,b]=input();return hypot(a,b)>.12};
function turnHouse(){const l=build.lift;l.r=(l.r+1)%4;build.bad=null;SFX.play("tap")}
function drop(){if(!build.lift)return;stand_(build.lift.was,0);done();SFX.play("crate")}
function done(){build.lift=null;build.said=null;build.there=undefined;build.key="";build.wild=undefined;if(build.ghost){world.remove(build.ghost);build.ghost=null}drawBuild()}
function setDown(){const l=build.lift,q=l.at,why=ISLAND.siteWhy(q);if(why){build.why=why;SFX.play("no");return}if(q.join()===[0,-8,0].join())delete home.at;else home.at=q;saveHome();done();HOUSE.repaint();{const[x,z]=ISLAND.there(0,-4);fx.glow.position.set(x,2,z)}signs();shake=max(shake,.14);SFX.play("build");SFX.play("log",{vol:.8});
 for(const b of HOUSE.plan()){const[x0,x1,z0,z1]=ISLAND.block(b);for(let i=0;i<(calm?2:7);i++){const e=Math.random(),s=Math.random()<.5,x=s?x0+(x1-x0)*e:e<.5?x0:x1,z=s?(Math.random()<.5?z0:z1):z0+(z1-z0)*Math.random();FLECK.bit(0xcfc4b0,x,.15,z,.12+Math.random()*.12,(x-q[0])*.35,.8+Math.random(),(z-q[1])*.35,.55)}}}
// ---------- every frame ----------
function aim(walking){if(build.used!==using){build.used=using;if(mouse())build.hold=!!build.move;else{build.hold=true;build.mouse=build.hover=null;grab=null}build.key="";build.said=null;$("build").classList.toggle("bymouse",mouse());$("build").classList.toggle("bypad",using==="pad")}
 if(build.sel&&!home.items.includes(build.sel))build.sel=null;
 if(!mouse()){if(walking){build.sel=null;build.aim=null}return}if(!build.mouse){if(walking)build.aim=null;return}
 if(build.over)return;const f=floorAt(...build.mouse);if(f)build.aim=f;const h=build.lift||build.move||grab&&grab.drag?null:pick(...build.mouse);if(h!==build.hover){build.hover=h;build.said=null}}
// the thing the buttons and keys are about
const about=(x,y,why)=>{if(build.move)return null;if(build.sel)return build.sel;if(mouse()&&build.mouse)return build.hold&&!why?null:build.hover||null;return PIECES[build.k].style&&build.hold?null:itemAt(x,y,2)||itemAt(x,y,1)||itemAt(x,y,0)||null};
function rim(){if(frame)return frame;const g=frame=new T.Group(),bar=new T.MeshBasicMaterial({color:0xffc857,toneMapped:false}),fill=new T.MeshBasicMaterial({color:0xffc857,transparent:true,opacity:.16,depthWrite:false}),box=new T.BoxGeometry(1,1,1);g.bars=[];for(let a=0;a<3;a++)for(const p of[-1,1])for(const q of[-1,1]){const m=new T.Mesh(box,bar);m.userData={a,p,q};g.add(m);g.bars.push(m)}g.fill=new T.Mesh(box,fill);g.add(g.fill);return g}
function lines(it){const g=rim();if(!it){if(g.parent)g.parent.remove(g);return}if(g.parent!==world)world.add(g);const b=boxOf(it),s=b.getSize(at).addScalar(.06),w=it===build.sel?.045:.028,S=[s.x,s.y,s.z];b.getCenter(g.position);g.fill.scale.set(...S);g.fill.visible=it===build.sel;
 for(const m of g.bars){const{a,p,q}=m.userData,o=[0,0,0],k=[w,w,w];k[a]=S[a]+w;const[i,j]=[[1,2],[0,2],[0,1]][a];o[i]=p*S[i]/2;o[j]=q*S[j]/2;m.position.set(...o);m.scale.set(...k)}}
const NOTE={pad:{bmove:"LB",bspin:"X",bhue:"RB",bdel:"Y"},keys:{bmove:"F",bspin:"R",bhue:"C",bdel:"X"}};
function menuAt(it){el=el||$("bsel");if(el.hidden!==!it)el.hidden=!it;if(!it)return;const p=PIECES[it.k],n=p.name;if(el.firstChild.textContent!==n)el.firstChild.textContent=n;const hue=!!p.hues,q=NOTE[using];if($("bhue").hidden!==!hue)$("bhue").hidden=!hue;if(hue){const c=it.c===undefined?"linear-gradient(135deg,#fff 45%,#c9b8a0 55%)":"#"+PROPS.DYE[it.c][1].toString(16).padStart(6,"0");if(el.dye!==c){el.dye=c;$("bhue").style.setProperty("--dye",c)}}
 const fixed=p.lay===2||!!TROPHY.of(it.k);if($("bspin").hidden!==fixed)$("bspin").hidden=fixed;if(el.by!==using){el.by=using;for(const id of["bmove","bspin","bhue","bdel"])$(id).dataset.key=q?q[id]:""}
 const b=boxOf(it),st=$("stage"),W=st.clientWidth,H=st.clientHeight,c=activeCam(),z=parseFloat(getComputedStyle(st).getPropertyValue("--ui"))||1;at.set((b.min.x+b.max.x)/2,b.max.y+.12,(b.min.z+b.max.z)/2).project(c);const w=el.offsetWidth/2+8,h=el.offsetHeight+10,low=$("bpanel").getBoundingClientRect().top-st.getBoundingClientRect().top-62;
 el.style.left=max(w,min(W-w,(at.x+1)/2*W))+"px";el.style.top=max(h,min(low,(1-at.y)/2*H-6))+"px"}
function after(){const t=build.there,show=build.sel||t,busy=!!t&&(!!build.sel||!!build.why),free=build.move||build.hold&&!build.sel,i=$("binfo"),n=build.sel?PIECES[build.sel.k].name:free?"":"Build",b=i.firstChild;lines(show);if(build.ghost)build.ghost.visible=!busy;
 // the tray says what the picture is about: the thing you chose, or the piece in your hand with its price
 if(b){if(i.named===undefined||i.of!==b){i.of=b;i.named=b.textContent}const w=n||i.named;if(b.textContent!==w)b.textContent=w;if(i.lastChild.hidden!==!!n)i.lastChild.hidden=!!n}
menuAt(mouse()&&build.mouse?build.sel:t)}
function end(){grab=right=null;if(frame&&frame.parent)frame.parent.remove(frame);if($("bsel"))$("bsel").hidden=true}
// the line of help under the picture
function help(why,there,sty){const dye=build.hold&&build.k==="curtain"&&!why;const m=mouse()&&build.mouse;if(build.move)return why||(m?"Click a square to set it down. Right click puts it back":"Pick a new spot for it");
 if(m){if(build.sel)return"Drag it to move it, or use the buttons beside it";if(there)return PIECES[there.k].name+": click for its buttons, or drag it";if(!build.hold)return"Click anything to change it, or pick a piece below";return why||(dye?"Click for the next colour. It changes every curtain in the room":sty?"Click to change the whole room":"Click a square to place it. Right click lets go")}
 return there?PIECES[there.k].name+" is here":why||(dye?"Changes every curtain in this room":sty?"Changes the whole room":using==="pad"?"Walk to aim. Things you walk up to show their buttons":indoors()?"Tap a spot to aim, or walk":"Tap a square to aim, or walk")}
const keyOf=(b,k,on)=>{const q=on&&NOTE[using]?NOTE[using][k]:"";if(b.dataset.key!==q)b.dataset.key=q};
return{keyOf,lift,carry,turnHouse,drop,setDown,down,move,up,tap,aim,about,after,end,help,back,turnThere,pick,boxOf,mouse}})();
