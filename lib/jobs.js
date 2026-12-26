// The bounty board in both towns: three jobs at a time, one from the dungeons, one from outdoors and one big one. They count as you play, wherever you are,
// and you collect the reward at the board. Every fifth one brings something extra
"use strict";
window.JOBS=(()=>{const{sin,cos,max,min,PI}=Math;
// ---------- small pictures, drawn the way the skill tiles are ----------
const PAL={w:"#eef2f5",s:"#a4adb5",y:"#ffc93d",b:"#8a5630",o:"#c98a4e",g:"#3fae3a",G:"#6fd257",p:"#4aa3ff",v:"#2f6fd0",k:"#33373c",d:"#6d757d",a:"#7dffb0",A:"#2fae72",m:"#8fce4c",M:"#5f9a2c",e:"#17121f",r:"#ff5a4a",R:"#b02a2a",u:"#d9a0ff",U:"#6a3fb0",c:"#bfeaff",C:"#5fb4e8",f:"#ece4f8",h:"#8a4a34",H:"#5a2c20",n:"#ffd45e",N:"#b8842a",q:"#ff8a3c"};
const PIC={
 ruins:["............","............","....aaaa....","..aawwaaaa..",".aawaaaaaaa.",".aaaaaaaaaa.","aaaeeaaeeaaa","aaaeeaaeeaaa","aaaaaaaaaaaA","aaaaaeeaaaAA","AaaaaaaaaAAA",".AAAAAAAAAA."],
 mire:["..mm....mm..",".mwwm..mwwm.",".mwem..mewm.",".mmmmmmmmmm.","mmmmmmmmmmmm","mMeeeeeeeeMm","mmMMMMMMMMmm",".mmyyyyyymm.",".mmyyyyyymm.","mmMyyyyyyMmm","mMmmmmmmmmMm","MMM.MMMM.MMM"],
 keep:["n..........n","nn........nn",".nffffffffn.","..ffffffff..",".feeffffeef.",".ffeeffeeff.",".fuueffeuuf.",".ffffffffff.","..ffeeeeff..","..feefffee..","...ffffff...","....ffff...."],
 deep:["h..........h","hh........hh","hhh.hhhh.hhh","hhhhhhhhhhhh","hhqqhhhhqqhh","hhqyhhhhyqhh",".hhhhhhhhhh.","..hhhHHhhh..","..hHeeeeHh..","..hweeeewh..","...hrrrrh...","....hrrh...."],
 peak:[".....ww.....",".....www....","....wwwc....","....wwcc....","...wwwccc...","..cwwccCcc..","..cccCccCC..",".cccCCcCCCc.",".ccCCCCCCCC.","ccCCCdCCCddC","cCCCddCCdddd","CCCddddddddd"],
 crypt:["............","...ffffff...","..ffffffff..",".ffffffffff.",".feeffffeef.",".feeffffeef.",".ffffeeffff.","..ffffffff..","...ffffff...","...fsfsff...","....ssss....","............"],
 forge:[".....q......","....qq......","....qqq..q..","..q.qqqq.qq.",".qqqqyqqqqq.",".qqqyyyqqqq.",".qqyyyyyqqq.",".qyywwyyyqq.",".qyywwwyyq..","..qywwwyq...","...qyyyq....","............"],
 foes:["..........ww",".........wsw","........wsw.",".......wsw..","......wsw...",".....wsw....","y...wsw.....","yy.wsw......",".yysw.......","..yy........",".b.yy.......","b...yy......"],
 champ:["............","............","n....nn....n","nn..nnnn..nn","nnn.nnnn.nnn","nnnnnnnnnnnn","nwnnnwnnnwnn","nnnnnnnnnnnn","NNNNNNNNNNNN","nrrnppnnrrnn","nnnnnnnnnnnn","NNNNNNNNNNNN"],
 nest:["............",".....ff.....","....ffff....","....fUff....","...ffffUs...","...fUffff...","...ffffUf...","b..ffUffs..b","bb.sffffs.bb",".bbbssssbbb.","..obbbbbbo..","...oooooo..."],
 chest:["............",".oooooooooo.","obbbbbbbbbbo","obboooooobbo","nnnnnnnnnnnn","obbbnNNnbbbo","obbbnNenbbbo","obbbnnnnbbbo","obbbbbbbbbbo","obbbbbbbbbbo","oooooooooooo","............"],
 crate:["oooooooooooo","oobbbbbbbboo","obobbbbbbobo","obbobbbbobbo","obbbobbobbbo","obbbboobbbbo","obbbboobbbbo","obbbobbobbbo","obbobbbbobbo","obobbbbbbobo","oobbbbbbbboo","oooooooooooo"],
 boss:["............","rr........rr","rrr.rrrr.rrr",".rrrrrrrrrr.",".rrrrrrrrrr.","rryyrrrryyrr","rryerrrreyrr","rrrrrrrrrrrr",".rrReeeeRrr.",".rrwewwewrr.","..rrrrrrrr..","...RRRRRR..."],
 wood:["....ggg.....","..gggggg....",".ggGggggg...",".gggggGgg...","ggGgggggggg.","gggggGggggg.",".ggggggggg..","...gbbg.....","....bb......","....bb......","....bbb.....","..bbbbbb...."],
 mine:["..sssssss...",".swwwwwwss..","ss.....bwss.",".......bbws.","......bb.ws.",".....bb..ws.","....bb...ws.","...bb....s..","..bb.....s..",".bb.........","bb..........","b..........."],
 fish:["............",".....oooo...","...oyyyyyo.o","..oyyyyyyyoo",".okoyyyyyyoo",".oyyyyyyyyoo","..oyyyyyyyoo","...oyyyyyo.o",".....oooo...","............","pp..ppp..ppp","..pp...pp..."],
 herb:[".....y......","....yry.....",".....y...y..",".....g..yry.",".gg..g...y..","..gg.g...g..","...ggg.ggg..",".....ggg....","..g..gg.....","..ggggg.....","....gg......","....gg......"],
 help:["............","..rrr..rrr..",".rwrrrrrrrr.","rwrrrrrrrrrr","rrrrrrrrrrrr","rrrrrrrrrrrr",".rrrrrrrrrr.","..rrrrrrrr..","...rrrrrr...","....rrrr....",".....rr.....","............"]};
const draw=n=>'<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">'+(PIC[n]||PIC.foes).map((r,y)=>[...r].map((c,x)=>c==="."?"":`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${PAL[c]}"/>`).join("")).join("")+"</svg>";
// ---------- the jobs ----------
// kind: where it belongs, the words, what counts, then [how many, coins, something extra] from small to large
const some=(n,one,many)=>n>1?n+" "+many:one;
const KIND={
 foes:[0,n=>"Defeat "+n+" enemies",[[25,20],[45,34],[70,50,"potion",2]]],
 champ:[0,n=>"Defeat "+some(n,"a champion","champions"),[[2,24],[3,36],[5,55,"greater",1]]],
 nest:[0,n=>"Destroy "+some(n,"a nest","nests"),[[1,22],[2,40],[3,58,"greater",1]]],
 crate:[0,n=>"Smash "+n+" crates",[[12,16],[20,26],[30,38,"potion",2]]],
 wood:[1,n=>"Chop "+n+" wood",[[8,16],[15,28],[25,44,"amber",1]]],
 mine:[1,n=>"Mine "+n+" stone or ore",[[8,18],[15,32],[25,50,"crystal",1]]],
 fish:[1,n=>"Catch "+n+" fish",[[3,18],[6,34],[10,54,"koi",1]]],
 herb:[1,n=>"Gather "+n+" herbs",[[4,18],[8,32],[12,48,"greater",1]]],
 chest:[2,n=>"Open "+some(n,"a treasure chest","treasure chests"),[[2,30],[3,46],[5,72,"core",1]]],
 secret:[2,n=>"Find "+some(n,"a secret room","secret rooms"),[[1,40],[2,64,"core",1]]],
 fine:[2,n=>"Open "+some(n,"a Golden or Ancient chest","Golden or Ancient chests"),[[1,48],[2,84,"core",1]]],
 clear:[2,(n,at)=>"Clear "+DUNGEONS[at].name,[[1,50,"core",1]]],
 hard:[2,(n,at)=>"Clear a dungeon on difficulty "+at+" or higher",[[1,70,"core",1]]],
 boss:[2,n=>"Beat "+some(n,"a boss","bosses"),[[2,60],[3,90,"core",2]]]};
const SPOTS=["Dungeon job","Outdoor job","Big job"],EVERY=5,SWAP=5,open=()=>Object.keys(DUNGEONS).filter(k=>open_(k));
const kindsAt=s=>Object.keys(KIND).filter(k=>KIND[k][0]===s&&(k!=="hard"||open().some(d=>topTier(d)>1)));
function write(slot,not){const pick=l=>l[Math.random()*l.length|0],k=pick(kindsAt(slot).filter(k=>k!==not)),size=min(KIND[k][2].length-1,Math.random()<.45?0:Math.random()<.65?1:2),j={k,size,have:0};if(k==="clear")j.at=pick(open());if(k==="hard")j.at=max(2,min(MAXTIER,max(...open().map(topTier))-(Math.random()<.5?1:0)));return j}
const okJob=(j,s)=>j&&typeof j==="object"&&Object.hasOwn(KIND,j.k)&&KIND[j.k][0]===s&&KIND[j.k][2][j.size]&&Number.isFinite(j.have)&&(j.k!=="clear"||typeof j.at==="string"&&Object.hasOwn(DUNGEONS,j.at)&&open_(j.at))&&(j.k!=="hard"||Number.isInteger(j.at));
const save=()=>{try{localStorage.setItem("dgstat",JSON.stringify(stat))}catch(e){}};
function list(){let b=stat.board;if(!Array.isArray(b))b=stat.board=[];for(let s=0;s<3;s++)if(!okJob(b[s],s))b[s]=write(s);return b}
const sizeOf=j=>KIND[j.k][2][j.size],need_=j=>sizeOf(j)[0],done=j=>j.have>=need_(j),text=j=>KIND[j.k][1](need_(j),j.at),pic=j=>j.k==="clear"?j.at:j.k==="hard"?"boss":j.k==="fine"||j.k==="secret"?"chest":j.k;
const ready=()=>list().filter(done).length;
// something happened that may count
function did(k,n=1,more){if(titled)return;let any=false;const step=(j,n)=>{if(done(j))return;const was=j.have;j.have=min(need_(j),j.have+n);any=true;if(done(j)){toast("Bounty done",text(j)+". Collect it at a bounty board","#ffd45e");SFX.play("found")}else if(was<need_(j)/2&&j.have>=need_(j)/2&&need_(j)>3)say("Bounty: "+text(j)+", "+j.have+" done")};
 for(const j of list()){if(j.k===k&&k!=="clear")step(j,n);if(k==="chest"&&j.k==="fine"&&more>1)step(j,1);if(k==="clear"){if(j.k==="clear"&&j.at===more.at)step(j,1);if(j.k==="hard"&&more.tier>=j.at)step(j,1)}}
 if(any)save()}
// ---------- at the board ----------
const BONUS=[["coin",60],["core",1],["greater",2]];
function give(k,n){if(k==="coin"){bank.coin=(bank.coin||0)+n;return}bagIt(k,n)}
function collect(s){const b=list(),j=b[s];if(!done(j))return;const[,coins,k,n]=sizeOf(j);give("coin",coins);if(k)give(k,n);keep("jobs");const full=stat.jobs%EVERY===0;if(full)for(const[k,n]of BONUS)give(k,n);b[s]=write(s,j.k);save();saveVault();drawBar();
 SFX.play("coins");if(full){SFX.play("found",{delay:.2});toast("Card full","60 coins, a boss core and 2 greater potions","#ffd45e")}note="Collected: "+coins+" coins"+(k?" and "+(n>1?n+" ":"")+nameOf(k).toLowerCase():"");showVault();FAME.later()}
function swap(s){if(stock("coin")<SWAP){note="Another job costs "+SWAP+" coins";showVault();return}spend("coin",SWAP);const b=list();b[s]=write(s,b[s].k);save();saveVault();SFX.play("page");showVault()}
let note="";
function show(el){const ic=itemIcons(),mk=(tag,cls,text,to)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;to.append(e);return e},img=(k,to)=>{const i=new Image();i.src=ic[k];i.alt=nameOf(k);to.append(i);return i};el.innerHTML="";el.className="jobs";
 const top=mk("div","jtop",undefined,el),n=(stat.jobs||0)%EVERY;mk("p","",note||"These count as you play. Come back here to collect.",top).setAttribute("role","status");note="";const card=mk("div","stamps",undefined,top);card.setAttribute("aria-label",n+" of "+EVERY+" done on this card");for(let i=0;i<EVERY;i++){const e=mk("i",i<n?"on":i===EVERY-1?"last":"",undefined,card);if(i<n)e.innerHTML=draw("champ");else if(i===EVERY-1)img("core",e)}mk("small","","Every fifth one: 60 coins, a core and 2 greater potions",card);
 const row=mk("div","jrow",undefined,el);list().forEach((j,s)=>{const d=mk("div","job"+(done(j)?" done":""),undefined,row),[need__,coins,k,n]=sizeOf(j);mk("small","",SPOTS[s],d);d.append(GOALS.button(s,()=>show(el)));mk("span","jpic",undefined,d).innerHTML=draw(pic(j));mk("b","",text(j),d);
  const bar=mk("div","jbar",undefined,d);mk("i","",undefined,bar).style.width=j.have/need__*100+"%";mk("u","",j.have+" / "+need__,bar);const pay=mk("div","jpay",undefined,d);img("coin",pay);mk("span","",coins,pay);if(k){img(k,pay);mk("span","",n>1?n+" "+nameOf(k):nameOf(k),pay)}
  if(done(j)){const b=mk("button","go","Collect",d);b.onclick=()=>collect(s)}else{const b=mk("button","","Swap",d);mk("small","",SWAP+" coins",b);b.disabled=stock("coin")<SWAP;b.setAttribute("aria-label","Swap this job for another, "+SWAP+" coins");b.onclick=()=>swap(s)}});INFUSE.hunt(el,()=>show(el))}
function openBoard(){stationAt=null;tab="jobs";$("vault").hidden=false;SFX.play("page");showVault()}
// in your book: how the jobs are going
function book(el){el.innerHTML="<h2>Bounties</h2>";YULE.book(el);let s=0;for(const j of list()){const d=document.createElement("div"),t=document.createElement("span"),u=document.createElement("small");d.innerHTML=draw(pic(j));t.textContent=text(j);u.textContent=done(j)?"Collect at a board":j.have+" / "+need_(j);d.className=done(j)?"done":"";d.append(t,u);d.append(GOALS.button(s++,()=>book(el)));el.append(d)}}
// ---------- the board itself, standing in town ----------
let marks=[];
function build(g,x,z,solid,bone){const w=bone?0xd8ceb4:0x6b4630,w2=bone?0xbdb08e:0x553522,roof=bone?0x5a4a8a:0x8a3f5e,roof2=bone?0x463970:0x6e2f4a,B=(a,b,c,X,Y,Z,col,rx=0,ry=0,rz=0)=>bulk(a,b,c,x+X,Y,z+Z,col,rx,ry,rz);
 for(const s of[-1,1]){B(.16,1.95,.16,s*.98,.97,0,w);B(.3,.14,.3,s*.98,.07,0,0x6a6280);B(.09,.5,.09,s*.8,1.68,0,w2,0,0,s*.72)}
 B(1.86,1.12,.08,0,1.12,0,bone?0x8f8468:0x8a5f40);for(let i=0;i<4;i++)B(1.84,.018,.02,0,.76+i*.26,.045,bone?0x6f6650:0x64422c);B(2.0,.09,.14,0,.56,0,w);B(2.0,.09,.14,0,1.7,0,w);
 for(const s of[-1,1]){B(2.36,.07,.42,0,2.03,s*.16,s>0?roof:roof2,s*.5);for(let i=0;i<5;i++)B(.4,.05,.12,-.92+i*.46,1.93,s*.36,i%2?roof2:roof,s*.5)}B(2.42,.08,.1,0,2.13,0,w2);
 for(const[X,Y,a,b,r,c]of[[-.58,1.3,.42,.5,.06,0xfff1cc],[-.02,1.16,.46,.56,-.05,0xf6e3b0],[.56,1.32,.4,.46,.09,0xfff6dc],[-.62,.83,.34,.26,-.1,0xe9d6a5],[.55,.86,.4,.3,.05,0xf6e3b0]]){B(a,b,.02,X,Y,.056,c,0,0,r);B(.05,.05,.04,X,Y+b/2-.05,.08,0xff5a4a);for(let i=0;i<2;i++)B(a*.62,.025,.01,X,Y+.02-i*.08,.07,0x9a7a50,0,0,r)}
 B(.16,.16,.02,-.02,1.28,.072,0xd23b5e,0,0,.78);
 solid(x,z,1.08,.16,2.2);
 const m=new THREE.Group();const c1=cube(.13,.34,.13,0,.22,0,0xffd45e,1),c2=cube(.13,.13,.13,0,-.08,0,0xffd45e,1);m.add(c1,c2);m.position.set(x,2.65,z);m.visible=false;g.add(m);m.at=2.65;marks=[...marks,m].slice(-2)}
let markT=0;
function tick(dt){if(!marks.length)return;markT+=dt;const on=ready()>0||INFUSE.owed();for(const m of marks){m.visible=on;if(on){m.position.y=m.at+abs_(sin(markT*2.6))*.14;m.rotation.y=markT*1.6}}}const abs_=Math.abs;
return{did,list,need:need_,text,pic,ready,show,open:openBoard,book,build,tick,draw,PIC,done,write}})();
