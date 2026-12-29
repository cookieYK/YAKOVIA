// Settings: six groups on the left, what is in the open one on the right. Every line says what it does in plain words.
// Also the frame limit: how many pictures a second the game draws at most
"use strict";
const PACE=(()=>{const{min,max,round,abs}=Math,LIST=[30,60,90,120,0],SCREEN=[30,48,50,60,72,75,90,100,120,144,165,180,200,240,360];let cap=0;try{const v=+localStorage.getItem("dgfps");if(LIST.includes(v))cap=v;
 // up to 0.4.29 a click or tap on No limit jumped to 30 and stayed there. That is put right once on every device (0.4.30 already did the Windows app); whoever wants 30 can pick it again
 const did=localStorage.getItem("dgfpsok");if(did!=="2"){localStorage.setItem("dgfpsok","2");if(cap===30&&!(did&&/Win/.test(navigator.platform)&&window.YakoviaApp)){cap=0;localStorage.setItem("dgfps","0")}}}catch(e){}
// gap: time between two chances to draw. The usual one of the last few is how fast the screen goes
const gaps=[];let was=0,gap=0,due=0,drew=0,n=0,since=0,now_=0,busy=0,drew_=0;
function look(now){const d=now-was;was=now;if(d>1&&d<60){gaps.push(d);if(gaps.length>=40){gaps.sort((a,b)=>a-b);gap=gaps[12];gaps.length=0}}}
// true when this chance should be let go by
function skip(now){look(now);let go=true;if(cap&&gap){const step=1000/cap;
  if(gap<step*.96){const k=round(step/gap);
   // the screen's speed divides evenly: every second, third or fourth chance, so pictures are all shown equally long
   if(abs(k*gap-step)<step*.04)go=now-drew>=(k-.5)*gap;
   else{go=now>=due-1.5;if(go)due=now-due>step?now+step:due+step}}}
 if(!go)return true;drew=now;drew_=performance.now();n++;if(now-since>=700){now_=round(n*1000/(now-since));n=0;since=now;tick()}return false}
// how long the game itself worked on a picture, evened out
function drawn(){const t=performance.now()-drew_;if(t>=0&&t<200)busy+=(t-busy)*.05}
const tell=()=>{try{if(window.YakoviaApp&&YakoviaApp.frames)YakoviaApp.frames(cap)}catch(e){}};
function set(v){cap=v;due=0;try{localStorage.setItem("dgfps",v)}catch(e){}tell()}
// the small counter in the corner, for whoever turned it on
let shown=false,box=null;try{shown=localStorage.getItem("dgfpsshow")==="1"}catch(e){}
function tick(){if(!shown&&!box)return;if(!box){box=document.createElement("div");box.id="fpsc";box.setAttribute("aria-hidden","true");document.getElementById("stage").append(box)}box.hidden=!shown;if(shown){const t=(now_||"--")+" FPS";if(box.textContent!==t)box.textContent=t}}
function count(v){shown=v;try{localStorage.setItem("dgfpsshow",v?1:0)}catch(e){}tick()}
tell();
return{LIST,skip,set,count,drawn,get gap(){return gap},get busy(){return busy},get shown(){return shown},get cap(){return cap},get rate(){return now_},get screen(){if(!gap)return 0;const r=1000/gap;return SCREEN.reduce((a,b)=>abs(b-r)<abs(a-r)?b:a)}}})();
const OPTIONS=(()=>{const E=id=>document.getElementById(id),I=(c,d)=>`<i style="--c:${c}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="#fff6dc">${d}</svg></i>`;
const pick=(id,name,about,o={})=>`<div class="set pickset"${o.row?` id="${o.row}"`:""}><b>${name}</b><div class="pick" data-for="${id}"><button data-skip tabindex="-1"${o.ids?` id="${o.ids[0]}"`:""} aria-label="${name}: back">&#8249;</button><button id="${id}"></button><button data-skip tabindex="-1"${o.ids?` id="${o.ids[1]}"`:""} aria-label="${name}: next">&#8250;</button><span class="pips" aria-hidden="true"></span></div><small${o.say?` id="${o.say}"`:""}>${about}</small></div>`,
 flip=(id,name,about,row)=>`<div class="set"${row?` id="${row}" hidden`:""}><b>${name}</b><button id="${id}" class="flip"></button><small>${about}</small></div>`,
 open=(id,name,about,label,row)=>`<div class="set"${row?` id="${row}" hidden`:""}><b>${name}</b><button id="${id}">${label}</button><small>${about}</small></div>`;
const GROUPS=[
 ["graphics","Graphics",I("#2f5c94",'<path d="M2 4h20v13H2zM8 19h8v2H8z"/><path d="M6 14l4-5 3 3 2-2 3 4z" fill="#2f5c94"/>'),
  pick("setfps","Frame limit","",{say:"fpsnow"})+flip("setcount","FPS counter","Shows your frames per second in the corner of the screen.")+pick("setgfx","Graphics","",{say:"gfxnow"})+pick("setdraw","View distance","How far you can see. Shorter is easier on your device.")+pick("setmotion","Motion effects","Gentle leaves out shakes, flashes and camera kicks.")+flip("setfog","Fog","Off clears the view outside, all the way to the sea. A bit more work for your device.")+flip("setsky","Day, night and weather","Off keeps it bright and dry outside.")],
 ["camera","Camera",I("#8f2f1c",'<path d="M2 7h5l2-3h6l2 3h5v13H2z"/><circle cx="12" cy="13" r="4.5" fill="#8f2f1c"/><circle cx="12" cy="13" r="2"/>'),
  pick("view","View","Wide shows more around you. Close stays near your hero.")+pick("zname","Zoom","You can also pinch, or turn the mouse wheel.",{ids:["zin","zout"]})+pick("setcam","Turning","Free lets you turn it yourself. Locked always faces the same way.")],
 ["controls","Controls",I("#2b7a4b",'<path d="M7 6h10c3 0 5 4 5 9 0 4-3 4-5 1l-1-1H8l-1 1c-2 3-5 3-5-1 0-5 2-9 5-9z"/><path d="M6 10h1.500V8.500H9V10h1.500v1.500H9V13H7.500v-1.500H6z" fill="#2b7a4b"/><circle cx="16" cy="10.700" r="1.600" fill="#2b7a4b"/>'),
  pick("setplay","Play with","Auto follows whatever you touched last.")+`<div class="set"><b>Controller</b><span id="padsee"></span></div>`+open("showbinds","Buttons and keys","Choose your own for keyboard and controller.","Change")+pick("upct","Button and menu size","Makes everything on the screen smaller or bigger.",{ids:["uless","umore"]})+flip("buzz","Vibration","Your phone or controller shakes when you hit or get hit.","setbuzz")],
 ["sound","Sound",I("#6a4fc4",'<path d="M2 9h5l6-5v16l-6-5H2z"/><path d="M16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14" fill="none" stroke="#fff6dc" stroke-width="2"/>'),
  pick("setmusic","Music","The songs in town, at home and in dungeons.")+pick("setsound","Sound effects","Hits, steps, weather, menus and everything else.")],
 ["hero","Hero",I("#a8326e",'<circle cx="12" cy="7.500" r="5"/><path d="M2 22c0-6 4-8.500 10-8.500S22 16 22 22z"/>'),
  open("setmove","Move or back up hero","Take this hero to another device, or keep a copy online.","Open")+pick("setguest","Visitors at your home","Who may walk in while you play online.")+open("setphoto","Photo mode","Hides the buttons so you can take a picture.","Open")],
 ["help","Help",I("#c98a24",'<path d="M7 8.500C7 5 9 3 12 3s5 2 5 5c0 4-4 4-4 7h-3c0-4 4-5 4-7 0-1.300-.8-2-2-2s-2 .8-2 2.500z"/><path d="M10 17h3v3.500h-3z"/>'),
  open("showhow","How to play","The short version, with pictures.","Show")+open("shownet","Players online","Who is in this world with you.","Players","setnet")+`<h3>What every button does</h3><dl id="keys"></dl><p>On a phone, drag the right side of the screen to turn the camera, drag the Attack button to aim and pinch to zoom.</p>`]];
E("pgsettings").innerHTML=`<div class="leaf"><h1>Settings</h1><div id="stabs" role="tablist" aria-label="Settings">${GROUPS.map(([k,n,i])=>`<button role="tab" data-s="${k}" id="st_${k}" aria-controls="sp_${k}">${i}<span>${n}</span></button>`).join("")}</div><div class="set" id="setexit" hidden><b>Main menu</b><button id="exit"></button></div></div><div class="leaf">${GROUPS.map(([k,n,,h])=>`<div role="tabpanel" data-g="${k}" id="sp_${k}" aria-labelledby="st_${k}" hidden><h2>${n}</h2>${h}</div>`).join("")}</div>`;
let at="graphics";
function show(k){at=k;for(const b of E("stabs").children)b.setAttribute("aria-selected",b.dataset.s===k);for(const p of document.querySelectorAll("#pgsettings [data-g]"))p.hidden=p.dataset.g!==k;fresh()}
// what each line can be set to, which it is now, and how to set it
const names=l=>l.map(q=>q[0]),LOW=["Off","40%","70%","Full"],vals=[0,.4,.7,1];
const loud=k=>({l:LOW,at:()=>vals.indexOf(vol[k]),set:i=>OPTIONS.loud(k,vals[i])});
const P_={setfps:{l:PACE.LIST.map(v=>v?v+" FPS":"No limit"),at:()=>PACE.LIST.indexOf(PACE.cap),set:i=>{PACE.set(PACE.LIST[i])},stop:true},
 setgfx:{l:GFX.LIST,at:()=>GFX.LIST.indexOf(GFX.pick),set:i=>GFX.set(GFX.LIST[i])},
 setdraw:{get l(){return Object.keys(DRAW)},at:()=>Object.keys(DRAW).indexOf(draw),set:i=>setDraw(Object.keys(DRAW)[i])},
 setmotion:{l:["Full","Gentle"],at:()=>calm?1:0,set:i=>setMotion(!!i)},
 view:{l:["Close","Wide"],at:()=>view==="close"?0:1,set:i=>setView(i?"wide":"close")},
 zname:{get l(){return names(ZOOMS)},at:()=>zoomAt(),set:i=>setZoom(ZOOMS[i][1])},
 setcam:{l:["Free","Locked"],at:()=>camFree?0:1,set:i=>setCam(!i)},
 setplay:{get l(){return Object.keys(PLAY)},at:()=>Object.keys(PLAY).indexOf(playAs),set:i=>setPlay(Object.keys(PLAY)[i])},
 upct:{l:Array.from({length:10},(_,i)=>60+i*10+"%"),at:()=>Math.round(uiPick*10)-6,set:i=>pickUi(.6+i/10-uiPick),bare:true,quiet:true},
 setmusic:loud("music"),setsound:loud("fx"),
 setguest:{l:VISIT_WHO(),at:()=>((VISIT.mine()||{}).vis|0),set:i=>VISIT.allow(i)}};
function VISIT_WHO(){return["Everyone","Friends","Nobody"]}
function step(id,d,round_){const q=P_[id],n=q.l.length;let i=q.at()+d;const next=E(id).parentNode.children[2];if(q.bare&&d>0&&next.disabled)i=round_?0:n;else if(round_&&!q.stop)i=(i+n)%n;if(i<0||i>=n)return;q.set(i);if(!q.quiet)SFX.play("tap");fresh()}
function fresh(){if(E("bag").hidden||E("pgsettings").hidden)return;for(const id in P_){const q=P_[id],b=E(id),box=b.parentNode,i=q.at(),l=q.l;if(!b.offsetParent)continue;if(b.textContent!==l[i])b.textContent=l[i];const[back,,next,pips]=box.children;if(!q.bare){back.disabled=i<=0;next.disabled=i>=l.length-1}b.removeAttribute("aria-pressed");b.setAttribute("aria-label",box.parentNode.firstChild.textContent+": "+l[i]);
  const say=l.length+","+i;if(pips.dataset.k!==say){pips.dataset.k=say;pips.innerHTML=l.length>6?"":l.map((_,j)=>j===i?"<u class=on></u>":"<u></u>").join("")}}rate()}
// why the game runs as fast as it does. Only the apps for Windows and Linux know the real speed of the screen; elsewhere it is a guess from the game's own frames
const ask_=(f,d)=>{try{const A=window.YakoviaApp;return A&&A[f]?A[f]():d}catch(e){return d}},APPLE=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1,DROID=!!window.YakoviaApp&&/Android/.test(navigator.userAgent);
const real=()=>{try{return window.YakoviaApp&&YakoviaApp.screenHz?round_(YakoviaApp.screenHz()):0}catch(e){return 0}},round_=v=>Math.round(+v||0);
let chip_=null;function chip(){if(chip_!==null)return chip_;try{const g=ren.getContext(),x=g.getExtension("WEBGL_debug_renderer_info"),s=x?String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)):"",m=/^ANGLE \([^,]*, *(.*?)(?: \(0x|\/| Direct3D|, )/.exec(s);chip_=/swiftshader|llvmpipe|basic render/i.test(s)?"none":(m?m[1]:s).slice(0,48)}catch(e){chip_=""}return chip_}
function why(){const r=PACE.rate,c=PACE.cap,z=real(),s=z||PACE.screen,low="A lower limit saves battery and keeps slower devices steady.";if(!r)return low;const now="Now "+r+" FPS. ";
 if(c&&r>c*.9)return now+"This limit holds it there. "+(c<60?"Pick a higher one for smoother play.":low);
 if(APPLE&&s>=50&&s<=62&&r>54)return now+"iPhones and iPads hold games like this one at 60. On a 120 Hz screen it may go higher: in the Settings app open Apps, Safari, Advanced, Feature Flags, turn off \"Prefer Page Rendering Updates near 60fps\" and start the game again.";
 if(APPLE&&r>26&&r<=31)return now+"Low Power Mode holds games at 30. If it is on, turning it off should double this.";
 if(DROID){const top=round_(ask_("fastestHz",0)),save=ask_("saving",false);if(top>z*1.15&&r>z*.85)return now+"Your phone can show "+top+", but is holding the screen at "+z+" right now. "+(save?"Battery saver is on, and that is the likely reason.":"Look for Smooth display or Motion smoothness in its display settings.")}
 if(turn&&r<66)return now+"Your desktop seems to hold the game there. Close the game and open it again: it will try another way to show it.";
 if(z&&r>z*.9)return now+"That is all this screen can show: it is set to "+z+" Hz."+(z<50?" You can raise that in your "+(DROID?"phone":"computer")+"'s display settings.":"");
 if(!z&&s>=50&&r>s*.9)return now+"That is all this screen can show.";
 if(chip()==="none")return now+"The game is running without your graphics card. Updating its driver should help.";
 if(z&&r<z*.8||!z&&r<50){const e=ren.domElement;return now+(z?"Your screen can show "+z+". ":"")+"The game is drawing "+e.width+" by "+e.height+(chip()?" on "+chip():"")+". Faster graphics or a shorter view distance helps."}return now+low}
let rT=0;const rate=()=>{const e=E("fpsnow");if(!e.offsetParent)return;const t=why();if(e.textContent!==t)e.textContent=t;const g=E("gfxnow"),q=GFX.pick,u=q==="Auto"?"Picks what your device keeps smooth. Now "+GFX.LIST[GFX.level+1]+".":["Everything as sharp as it gets.","A little less sharp, softer shadows.","For small devices: less sharp, shorter view, simpler shadows.","The least work for your device. The picture gets softer."][GFX.level];if(g.textContent!==u)g.textContent=u};
setInterval(()=>{const b=E("bag");if(b&&!b.hidden)rate()},700);
// Linux: some desktops hold an app at 60 whatever the screen can do. When that is what it looks like, the app is told, and starts in its other display mode the next time
let calm_=0,turn=false;setInterval(()=>{const A=window.YakoviaApp;if(!A||!A.pace||document.hidden||PACE.cap||!PACE.gap){calm_=0;return}if(++calm_===12)try{turn=!!A.pace(Math.round(1000/PACE.gap),PACE.busy)}catch(e){}},1000);
for(const b of E("stabs").children)b.onclick=()=>{show(b.dataset.s);SFX.play("tap")};
for(const id in P_){const b=E(id),[back,,next]=b.parentNode.children;b.turn=d=>step(id,d);b.onclick=()=>step(id,1,true);back.onclick=()=>step(id,-1);next.onclick=()=>step(id,1)}
show(at);
return{fresh,show,loud:null,get at(){return at}}})();
