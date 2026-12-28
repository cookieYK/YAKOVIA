// The quest that runs through the whole island: the five bosses each leave you a memory, and once you have all five the skull in the second town opens.
// It has its own entry in the boss log and comes first under "Next goal". Everything is kept with the hero (dgtale)
"use strict";
window.QUEST=(()=>{const list=()=>PAST.LIST,past=()=>WAKE.mine().past||{},have=k=>!!past()[k],found=()=>list().filter(have).length,all=()=>list().every(have),done=()=>!!past().crypt,NAME="Somebody else's memories",HUE="#9d7bff";
// what each of them showed you
const SAW={ruins:"A father in a sunny workshop. He built somebody, and it sat up.",mire:"He grew something in a tub, humming. It ate his watering can.",keep:"He carved a face, over and over. Every one of them looked angry.",deep:"He opened a door of light and called into it. Something else answered.",peak:"He threw in everything he had. Then he reached for the bones."};
const boss=k=>LOG.bossOf(k),the=k=>boss(k).replace(/^The /,"the "),ready=()=>HALL.open&&all(),again=k=>"Beat "+the(k)+(LOG.kills(k)?" again":"");
const mk=(tag,cls,text,to)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;to.append(e);return e};
// the skull: shut, open, or behind you
const SKULL='<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#e8dcc8" d="M2 1h8v1h1v5h-1v1H9v1H3V8H2V7H1V2h1z"/><path fill="#1a1030" d="M3 3h2v3H3zM7 3h2v3H7zM5.5 6h1v1h-1z"/><path fill="#c9bba8" d="M3 10h1v1H3zM5 10h1v1H5zM7 10h1v1H7z"/></svg>',LAMP='<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#5a4a66" d="M4 1h4v1H4zM3 2h1v1H3zM8 2h1v1H8zM3 3h6v1H3zM2 10h8v1H2zM2 4h1v6H2zM9 4h1v6H9z"/><path fill="#ffc857" d="M4 5h4v4H4z"/><path fill="#fff6de" d="M5 6h2v2H5z"/></svg>';
function last(){return done()?["The last one","You are the last of his rifts. He took his lamp and left. Far out at sea, where there was never anything, a light is burning.",1]:ready()?["The skull in Gravemoor","Its teeth have opened. Whoever he is, he is down there. Go in full crystal with stones in it, or in the best robes there are.",0]:all()?["The skull in Gravemoor","You remember all of it now, but its teeth are still shut. Something is moving down there.",0]:["The skull in Gravemoor","Its teeth are shut. You do not remember enough yet.",0]}
function draw(R){const head=mk("div","lhead",undefined,R),n=found();mk("h2","",NAME,head);mk("p","",n?n+" of "+list().length+" came back to you":"When a boss falls, something comes back to you. It isn't yours",head);
 for(const k of list()){const on=have(k),r=mk("div","deed mem"+(on?" done":""),undefined,R),i=mk("i","gpic",undefined,r);i.innerHTML=JOBS.draw(k);const w=mk("span","",undefined,r);mk("b","",on?boss(k):again(k),w);mk("small","",on?SAW[k]:DUNGEONS[k].name,w);if(on)mk("strong","","Done",r)}
 const[a,b,end]=last(),r=mk("div","deed mem"+(end?" done":""),undefined,R);mk("i","gpic",undefined,r).innerHTML=end?LAMP:SKULL;const w=mk("span","",undefined,r);mk("b","",a,w);mk("small","",b,w);if(end)mk("strong","","Done",r)}
// its button in the list of bosses
function entry(b){b.innerHTML=done()?LAMP:SKULL;const n=found()+(done()?1:0),m=list().length+(HALL.open?1:0),w=mk("span","ln",undefined,b);mk("b","",NAME,w);mk("small","","The quest",w);const u=mk("span","lbars",undefined,b),r=mk("i","it"+(n>=m?" full":""),undefined,u);mk("u","",undefined,r).style.width=n/m*100+"%";mk("em","",n+"/"+m,r);b.setAttribute("aria-label",NAME+", "+n+" of "+m)}
// the next step, for the list of goals on your first page
function goal(){if(done()||all()&&!HALL.open)return null;const k=list().find(k=>!have(k));return{kind:"quest",name:k?again(k):"Go down into the skull",sub:k?"Quest. Something comes back to you when it falls":"Quest. Its teeth have opened, in Gravemoor",p:2,pic:k||"crypt",go:()=>{LOG.to("quest");turnTo("log")},bar:found()+" / "+list().length}}
// what the board at the skull says while it is shut, and before you go in without the right things on
function door(){const l=list().filter(k=>!have(k));return!HALL.open?"Its teeth are shut tight. Nothing moves them, for now.":"Its teeth are shut. You have to remember more first: "+l.map((k,i)=>"beat "+the(k)+(LOG.kills(k)?" again":"")).join(", ").replace(/, ([^,]*)$/," and $1")+"."}
const SLOT=["hat","chest","pants","boots"],fit=()=>{const w=gear.worn,s=SOUL.wornSouls(gear)||{};return SLOT.every(k=>w[k]==="ash"||w[k]==="crystal"&&s[k])};
const warn=()=>fit()?"":" The skull looks you over and laughs. Come back in full crystal with stones in it, or in ashen robes.";
// the first time you are in a town with all five
function tick(){if(!lobby||playing||titled||fallen||trip||!ready()||done())return;const t=WAKE.mine();if(t.told)return;t.told=1;WAKE.keep();toast("The skull has opened","In Gravemoor, at the end of the west road",HUE);SFX.play("skull_laugh",{vol:.5})}
return{NAME,found,all,done,ready,draw,entry,goal,door,warn,fit,tick}})();
