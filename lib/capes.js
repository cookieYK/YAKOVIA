"use strict";
// Capes: worn on the back, each dropped by the boss of one dungeon and made to look like it. Any weapon gets the damage.
// hearts: 1 is 20 health. chance: how often the boss drops it at difficulty 1
const CAPES={
 mire:{name:"Lilypad Cape",tier:1,hue:0x7fd66a,hearts:1,dmg:0,chance:.3,from:"Old Gullet in Gullet Mire"},
 keep:{name:"Scowl's Mantle",tier:2,hue:0xa06be0,hearts:1,dmg:.05,chance:.25,from:"The Scowl in Castle Scowl"},
 peak:{name:"Frostfire Wings",tier:3,hue:0x8fdcff,hearts:2,dmg:.1,chance:.2,from:"Rime and Ash on Frostfire Peak"}};
const capeOf=w=>w&&CAPES[w.cape]||null;
const capeStat=k=>{const c=CAPES[k];return"+"+c.hearts*20+" health"+(c.dmg?", +"+Math.round(c.dmg*100)+"% damage with any weapon":"")};
// the one this dungeon's boss drops, if luck is with you and you do not have it yet
function findCape(){const c=CAPES[dest];return c&&Math.random()<Math.min(.8,c.chance*.8*tierOdds(tierOn))?"gear:"+dest+":cape":null}
// two lengths of cloth, so the lower half follows a moment later. The back of the cape faces -z
function capeOn(o,body,flaps){const k=o.acape;if(!k||!CAPES[k])return;
 const top=joint(body,0,.545,-.2),low=joint(top,0,-.25,-.004);if(!o.whole){top.stiff=.85;low.stiff=.3;if(o.skirt){top.rest=.12;low.rest=.32}flaps.push(top,low)}
 const flat=(to,pts,thick,x,y,z,c,line)=>carve(to,pts,thick,x,y,z,c,{plane:"xy",line}),glow=(to,w,h,x,y,z,c,r=0)=>{const m=cube(w,h,.02,x,y,z,c,1);m.rotation.z=r;to.add(m);return m},
  F=WORN[o.achest]?PLATE[o.achest]?.085:.06:0,Y=F?.02:0; // clear of whatever is worn on the chest
 if(k==="mire"){const G=[0x2f7a45,0x43994f,0x5cb457,0x79cc62],pad=(to,x,y,z,r,c,turn)=>{const p=[[0,0]];for(let i=0;i<=10;i++){const a=turn+.32+i/10*(6.283-.64);p.push([Math.cos(a)*r,Math.sin(a)*r])}flat(to,p,.03,x,y,z,c);const v=part(to,r*1.1,.012,.012,x-Math.cos(turn)*r*.2,y-Math.sin(turn)*r*.2,z-.018,0xa6e07a,false);v.rotation.z=turn};
  part(top,.46,.27,.03,0,-.12,0,0x235c39);part(low,.5,.2,.03,0,-.09,0,0x235c39);
  // lowest first, each row lying over the one below like roof tiles
  for(const[x,y,r,c]of[[-.2,-.17,.105,0],[0,-.2,.115,1],[.2,-.17,.105,0]])pad(low,x,y,-.026,r,G[c],1.57+x);
  for(const[x,y,r,c]of[[-.11,-.05,.115,2],[.12,-.06,.115,1]])pad(low,x,y,-.05,r,G[c],1.57-x*2);
  for(const[x,y,r,c]of[[-.18,-.16,.11,1],[.02,-.17,.115,3],[.2,-.15,.105,2]])pad(top,x,y,-.052,r,G[c],1.57+x*2);
  for(const[x,y,r,c]of[[-.09,-.04,.11,2],[.11,-.045,.105,3]])pad(top,x,y,-.076,r,G[c],1.57-x*2);
  // a water lily in the middle, and moss round the neck
  for(let i=0;i<6;i++){const a=i*1.047,p=part(top,.05,.085,.022,Math.cos(a)*.048,-.1+Math.sin(a)*.048,-.108,i%2?0xff9ac8:0xffc2de,false);p.rotation.z=a-1.57}glow(top,.042,.042,0,-.1,-.122,0xffe27a,.785);
  for(const[x,y,z,s]of[[-.2,.53,-.13,.12],[-.09,.555,-.17,.13],[.05,.56,-.175,.14],[.18,.535,-.14,.12],[-.24,.53,.0,.1],[.24,.53,.0,.1]])part(body,s,s*.62,s*.8,x,y,z,x*50%2>0?0x4c9a4a:0x3a8044);
  part(body,.075,.075,.03,.13,.49,.16+F,0xffc2de).rotation.z=.785;part(body,.03,.03,.03,.13,.49,.178+F,0xffe27a,false)}
 else if(k==="keep"){const V=0x5e2f9e,D=0x43207a,Au=0xffc857;
  part(top,.5,.27,.034,0,-.12,0,V);part(low,.56,.235,.034,0,-.105,0,V);
  for(const s of[-1,1]){part(top,.055,.27,.046,s*.225,-.12,-.004,D,false);part(low,.055,.235,.046,s*.252,-.105,-.004,D,false);part(low,.022,.225,.05,s*.12,-.108,-.004,D,false)}
  part(low,.57,.04,.05,0,-.215,0,Au);for(let i=-2;i<3;i++){const t=part(low,.06,.06,.03,i*.112,-.24,0,Au,false);t.rotation.z=.785}
  // the Scowl himself, in gold thread
  for(const s of[-1,1]){flat(top,[[s*.03,-.02],[s*.14,.035],[s*.135,-.035],[s*.05,-.05]],.022,0,-.115,-.028,Au,false);glow(top,.03,.02,s*.085,-.13,-.044,0xffffff)}
  flat(low,[[-.13,-.04],[-.09,.02],[0,.045],[.09,.02],[.13,-.04],[.08,-.012],[0,.01],[-.08,-.012]],.022,0,-.03,-.028,Au,false);
  // white fur with dark flecks, all the way round to a gold clasp
  for(const[x,y,z,w]of[[0,.55,-.17,.3],[-.21,.545,-.12,.16],[.21,.545,-.12,.16],[-.255,.535,.02,.11],[.255,.535,.02,.11]])part(body,w,.1,w>.2?.12:.17,x,y,z,0xf6f0e6);
  for(const[x,y,z]of[[-.1,.56,-.236],[.02,.53,-.236],[.12,.565,-.236],[-.22,.55,-.212],[.23,.53,-.212]])part(body,.02,.042,.014,x,y,z,0x2a2238,false);
  part(body,.24,.022,.02,0,.505-Y,.158+F,Au,false);part(body,.07,.07,.03,0,.5-Y,.165+F,Au).rotation.z=.785;glow(body,.026,.026,0,.5-Y,.186+F,0xe0a0ff,.785)}
 else{ // one wing of ice, one of fire, folded down the back
  for(const s of[-1,1]){const ice=s<0,M=ice?0x3f8fd0:0xc2401f,N=ice?0x67b6ea:0xe8632a,B=ice?0xe6f6ff:0x3a1c1c,L=ice?0xaeefff:0xffc14a,m=p=>p.map(([x,y])=>[x*s,y]);
   flat(top,m([[0,.02],[.2,.05],[.265,-.25],[0,-.25]]),.026,0,0,0,M);
   // the hem hangs in points, like the edge of a bat's wing
   flat(low,m([[0,.01],[.262,.01],[.33,-.265],[.25,-.17],[.185,-.29],[.115,-.185],[.05,-.3],[0,-.2]]),.026,0,0,0,M);
   flat(top,m([[.05,-.02],[.13,-.02],[.15,-.25],[.06,-.25]]),.012,0,0,-.018,N,false);flat(low,m([[.062,.01],[.152,.01],[.18,-.2],[.115,-.15],[.06,-.2]]),.012,0,0,-.018,N,false);
   const bone=(to,a,b,w)=>{const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,d=Math.hypot(b[0]-a[0],b[1]-a[1]),q=part(to,w,d,.03,x*s,y,-.026,B);q.rotation.z=Math.atan2((a[0]-b[0])*s,b[1]-a[1])+Math.PI};
   bone(top,[.2,.05],[.262,-.25],.032);bone(top,[.1,.03],[.165,-.25],.024);bone(top,[.02,.02],[.05,-.25],.022);bone(low,[.262,0],[.325,-.25],.026);bone(low,[.165,0],[.185,-.27],.02);bone(low,[.05,0],[.05,-.28],.018);
   for(const[x,y]of[[.33,-.262],[.186,-.287],[.05,-.296]])glow(low,.024,.024,x*s,y,-.03,L,.785);
   // a claw on each shoulder, seen from the front too
   part(body,.13,.09,.17,s*.24,.545,-.04,M);const c=sculpt(body,[[-.02,.034,.034],[.05,.026,.026],[.13,.006,.006]],s*.265,.58,-.05,B);c.rotation.z=-s*.5;glow(body,.04,.04,s*.24,.55,.052,L,.785)}
  for(let i=0;i<3;i++)sculpt(top,[[-.02,.03,.03],[.05,.006,.006]],0,-.02-i*.085,-.03,0xf4e6c8).rotation.x=-1.9;
  part(body,.3,.05,.03,0,.515-Y,.155+F,0x2a2030);part(body,.08,.08,.035,0,.51-Y,.165+F,0xffc857).rotation.z=.785;glow(body,.03,.03,-.012,.51-Y,.188+F,0x9fe4ff,.785);glow(body,.03,.03,.014,.51-Y,.19+F,0xff8a3a,.785)}
 if(o.whole)DRAPE.cape(top,k,{len:k==="mire"?.52:.545,top:.012,low:.03,over_:o.skirt?[0,.1,.14,.25,.5,.62]:null,air:2.3,g:11,most:.92,fold:k==="peak"?.006:.011,cup:k==="peak"?-.35:-.22,wave:k==="peak"?.02:.03,held:true},o.drapes)}
