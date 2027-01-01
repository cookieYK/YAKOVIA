// Yakovia: every sound that isn't music. Nothing is a recording: each sound is worked out sample by sample, a few versions of each,
// the first time it is needed or while the game is idle. SFX.play(name,{x,z,vol,rate,delay}) is all the rest of the game needs to know
function soundKit(){"use strict";
const SR=32000,TAU=Math.PI*2,rnd=Math.random,mix=(a,b,k)=>a+(b-a)*k,R=(a,b)=>a+rnd()*(b-a),pick=l=>l[rnd()*l.length|0];
// ---- building blocks, each adds itself to the sample o ----
// noise through a filter that can slide. f: one pitch or a list to slide through; kind: b band, l low, h high
function nz(o,t0,dur,f,vol,{q=1.2,kind="b",a=.004,curve=2}={}){const F=Array.isArray(f)?f:[f],n=dur*SR|0,s=t0*SR|0;let lo=0,bd=0;for(let i=0;i<n&&s+i<o.length;i++){const k=i/n;let c=F[0];if(F.length>1){const u=k*(F.length-1),j=Math.min(F.length-2,u|0);c=F[j]*Math.pow(F[j+1]/F[j],u-j)}
 const g=Math.min(1.1,2*Math.sin(Math.PI*Math.min(.2,c/SR))),x=rnd()*2-1,hi=x-lo-bd/q;bd+=g*hi;lo+=g*bd;const e=Math.min(1,i/(a*SR+1))*Math.pow(1-k,curve);o[s+i]+=(kind==="l"?lo:kind==="h"?hi*.6:bd)*e*vol}}
// a tone that can slide, wobble and be buzzed by another
function os(o,t0,dur,f,vol,{w="sin",a=.004,curve=2.2,fm=0,ratio=2,vib=0,vr=6}={}){const F=Array.isArray(f)?f:[f],n=dur*SR|0,s=t0*SR|0;let p=0,m=0;for(let i=0;i<n&&s+i<o.length;i++){const k=i/n;let c=F[0];if(F.length>1){const u=k*(F.length-1),j=Math.min(F.length-2,u|0);c=F[j]*Math.pow(F[j+1]/F[j],u-j)}
 c*=1+vib*Math.sin(TAU*vr*i/SR);m+=c*ratio/SR;p+=(c+fm*c*Math.sin(TAU*m)*(1-k))/SR;const x=p-Math.floor(p),v=w==="sin"?Math.sin(TAU*x):w==="tri"?1-4*Math.abs(x-.5):w==="saw"?1-2*x:x<.5?.8:-.8;o[s+i]+=v*Math.min(1,i/(a*SR+1))*Math.pow(1-k,curve)*vol}}
// something struck: a handful of pitches, each dying away in its own time. modes: [pitch, seconds, loudness]
function md(o,t0,modes,vol,a=.0008){const s=t0*SR|0;for(const[f,d,g]of modes){const n=Math.min(o.length-s,d*SR*1.2|0),ph=rnd()*.6;for(let i=0;i<n;i++)o[s+i]+=Math.sin(TAU*f*i/SR+ph)*Math.exp(-5*i/(d*SR))*Math.min(1,i/(a*SR+1))*g*vol}}
// lots of tiny bits: grit, splinters, bubbles
function bits(o,t0,dur,n,f0,f1,vol,{len=.012,tonal=0,late=1}={}){for(let i=0;i<n;i++){const t=t0+Math.pow(rnd(),late)*dur,f=R(f0,f1),v=vol*R(.3,1)*(1-(t-t0)/dur*.7);tonal?os(o,t,len*R(.7,1.5),[f,f*tonal],v,{a:.001}):nz(o,t,len*R(.6,1.6),f,v,{q:2,a:.0005})}}
const drive=(o,k)=>{for(let i=0;i<o.length;i++)o[i]=Math.tanh(o[i]*k)};
// one bell note, soft or bright
const bell=(o,t,f,vol,d=.5,b=.5)=>md(o,t,[[f,d,1],[f*2,d*.7,.4*b],[f*3.01,d*.45,.22*b],[f*5.4,d*.2,.12*b]],vol,.002);
// a throat: buzz through two moving vowels
function voice(o,t0,dur,f,va,vb,vol,{rough=.3,breath=.3,a=.05,curve=1.1}={}){const F=Array.isArray(f)?f:[f],n=dur*SR|0,s=t0*SR|0;let p=0,j=0,jt=0,l1=0,b1=0,l2=0,b2=0,l3=0,b3=0;for(let i=0;i<n&&s+i<o.length;i++){const k=i/n,u=k*(F.length-1),q=Math.min(F.length-2,u|0),c0=F.length>1?mix(F[q],F[q+1],u-q):F[0];if(i%90===0)jt=(rnd()*2-1)*rough;j+=(jt-j)*.02;p+=c0*(1+j)/SR;const x=p-Math.floor(p),src=(1-2*x)*(1-.5*rough*(Math.floor(p)%2))+(rnd()*2-1)*breath,
 V=[mix(va[0],vb[0],k),mix(va[1],vb[1],k),mix(va[2]||2400,vb[2]||2400,k)],g=V.map(v=>2*Math.sin(Math.PI*Math.min(.16,v/SR)));let h=src-l1-b1*.22;b1+=g[0]*h;l1+=g[0]*b1;h=src-l2-b2*.2;b2+=g[1]*h;l2+=g[1]*b2;h=src-l3-b3*.3;b3+=g[2]*h;l3+=g[2]*b3;
 o[s+i]+=(b1+b2*.6+b3*.25)*Math.min(1,i/(a*SR))*Math.pow(1-k,curve)*vol*.4}}
// ---- the recipes. name: [how many versions, seconds, loudness, how] ----
const thump=(o,t,f,vol,d=.12)=>os(o,t,d,[f*1.7,f,f*.6],vol,{a:.002,curve:2.5}),
 whoosh=(o,t,d,lo,hi,vol,q=1.6)=>{nz(o,t,d,[lo,hi,lo*.8],vol,{q,a:d*.45,curve:1.3});nz(o,t+d*.1,d*.8,[lo*1.9,hi*1.8,lo*1.5],vol*.35,{q:2.2,a:d*.4,curve:1.6})},
 clinks=(o,t,n,vol,lo=2600,hi=5200)=>{for(let i=0;i<n;i++){const f=R(lo,hi);md(o,t+i*R(.008,.03),[[f,.07,1],[f*1.47,.05,.6],[f*2.09,.03,.4]],vol*R(.5,1))}},
 splat=(o,t,vol,f=300)=>{nz(o,t,.13,[f*4,f*1.2,f*2.4],vol,{q:3,a:.004});os(o,t,.12,[f*1.6,f*.5,f*.9],vol*.8,{a:.003});bits(o,t+.02,.12,7,f*2,f*6,vol*.35,{len:.02,tonal:1.7})},
 wood=(o,t,f,vol)=>md(o,t,[[f,.09,1],[f*2.3,.05,.6],[f*4.1,.03,.4],[f*6.3,.018,.25]],vol),
 rock=(o,t,f,vol)=>{md(o,t,[[f,.04,1],[f*1.7,.03,.7],[f*2.9,.02,.5]],vol);nz(o,t,.05,[f*2.4,f],vol*.8,{q:.8})},
 // a foot coming down: the weight of it and a soft scuff. All noise and no notes: anything with a pitch turns into a tune when it plays at every step
 tread=(o,weight,scuff,vol)=>{nz(o,0,.09,[150,70],weight*1.5,{kind:"l",a:.004,curve:2.4});const k=R(.93,1.07);nz(o,0,.065,scuff.map(f=>f*k),vol,{q:.6,a:.004,curve:2.6});nz(o,R(.045,.06),.05,scuff.map(f=>f*k*1.15),vol*.3,{q:.6,a:.012})};
const S={
 // underfoot: heel, then toe
 step_grass:[6,.2,.3,o=>{tread(o,.55,[1500,700],.5);nz(o,.01,.12,[2600,1700],.3,{q:.6,a:.03});}],
 step_stone:[6,.16,.3,o=>{tread(o,.5,[620,300],.75);nz(o,0,.022,[2100,1400],.2,{q:.5,a:.002});nz(o,.03,.07,[2400,1500],.09,{q:.5,a:.02})}],
 step_wood:[6,.18,.34,o=>{tread(o,.6,[430,240],.7);nz(o,0,.1,[250,200],.8,{q:1,a:.003})}],
 step_dirt:[6,.18,.3,o=>{tread(o,.6,[800,380],.75);nz(o,.015,.09,[1500,900],.2,{q:.6,a:.02})}],
 step_sand:[6,.22,.26,o=>{tread(o,.34,[620,300],.5);nz(o,.01,.17,[2100,1300],.26,{q:.6,a:.045,curve:1.6})}],
 step_gravel:[6,.2,.28,o=>{tread(o,.45,[900,500],.5);bits(o,0,.14,24,1300,3400,.3,{len:.01})}],
 step_snow:[6,.22,.3,o=>{tread(o,.4,[700,420],.4);nz(o,.01,.15,[1200,1900],.4,{q:.8,a:.05,curve:1.4});bits(o,.02,.13,22,1400,3000,.2,{len:.008})}],
 step_mud:[6,.24,.32,o=>{tread(o,.6,[420,200],.8);nz(o,.07,.11,[350,900],.35,{q:1.4,a:.05,curve:1.2})}],
 step_water:[6,.32,.24,o=>{nz(o,0,.2,[700,1700,700],.6,{q:.7,a:.03});nz(o,.08,.2,[1300,2400],.22,{q:.7,a:.07});tread(o,.3,[400,200],.3)}],
 armor:[6,.12,.12,o=>{nz(o,0,.05,[3200,2500],.5,{q:.9,a:.006});nz(o,R(.03,.045),.05,[3900,2900],.32,{q:.9,a:.006});nz(o,0,.09,[700,500],.3,{q:.8,a:.02})}],
 step_bones:[5,.12,.2,o=>{for(let i=0;i<3;i++)nz(o,i*R(.014,.024),.022,[1700,1100],.6/(i+1),{q:1,a:.002});tread(o,.3,[600,350],.3)}],
 paw:[4,.3,0.8,o=>{thump(o,0,R(48,58),1,.24);nz(o,0,.12,[420,120],.7,{kind:"l"});bits(o,.02,.14,10,900,2600,.18)}],
 // getting about
 jump:[3,.22,.28,o=>{whoosh(o,0,.18,500,1500,.6);thump(o,0,110,.3,.06)}],
 roll:[3,.42,0.52,o=>{whoosh(o,0,.3,320,1100,.7,1.1);thump(o,.05,86,.7,.1);thump(o,.2,74,.6,.12);bits(o,.04,.26,16,900,3000,.2)}],
 land:[3,.22,0.62,o=>{thump(o,0,R(72,84),1,.13);nz(o,0,.1,[900,240],.5,{kind:"l"})}],
 slide:[2,.3,.3,o=>nz(o,0,.26,[700,300],.8,{q:.8,a:.03})],
 // swings
 swing:[5,.26,0.32,o=>{const h=R(1700,2300);whoosh(o,0,.2,420,h,.9);nz(o,.05,.1,[3500,6400],.12,{q:5,a:.04})}],
 swing_big:[3,.42,0.44,o=>{whoosh(o,0,.34,220,1300,1,1.3);nz(o,.1,.16,[2600,5200],.14,{q:5,a:.06});os(o,.04,.26,[70,140,60],.3,{a:.1,curve:1})}],
 swing_dash:[3,.3,0.38,o=>{whoosh(o,0,.24,700,3200,1,2);nz(o,0,.22,[5000,8000],.12,{q:4,a:.08})}],
 punch:[4,.16,.34,o=>whoosh(o,0,.12,380,1200,1,1)],
 steel:[4,.5,0.3,o=>{const f=R(2300,2900);md(o,0,[[f,.4,1],[f*1.51,.3,.6],[f*2.27,.2,.45],[f*3.2,.12,.3]],.5);nz(o,0,.05,6000,.3)}],
 draw:[3,.3,0.28,o=>{for(let i=0;i<14;i++)nz(o,i*.018+rnd()*.006,.012,R(500,900)+i*40,.6,{q:6});nz(o,0,.26,[300,900],.3,{a:.16,curve:.6})}],
 loose:[4,.3,0.54,o=>{const f=R(150,175);os(o,0,.16,[f*1.4,f],.7,{w:"tri",vib:.05,vr:42});nz(o,0,.04,2600,.6);whoosh(o,.01,.2,900,2800,.5,2)}],
 crossbow:[3,.3,0.68,o=>{wood(o,0,140,1);nz(o,0,.05,1900,.7);md(o,.004,[[900,.05,.5],[1460,.04,.4]],.7);whoosh(o,.02,.18,700,2200,.4,2)}],
 cast:[4,.42,0.27,o=>{const f=R(480,560);os(o,0,.34,[f,f*2.2],.35,{a:.04,fm:1.2,ratio:1.5});nz(o,0,.36,[600,3800],.4,{q:3,a:.12});bits(o,.06,.3,9,1800,4200,.22,{len:.06,tonal:1.1})}],
 // staffs: something struck from glass, over something low and round
 arc_hit:[4,.5,.42,o=>{thump(o,0,R(120,140),.8,.12);const f=R(620,740);md(o,0,[[f,.22,.7],[f*1.5,.3,.5],[f*2.52,.18,.35]],.5);nz(o,0,.16,[3800,700],.6,{q:.9});bits(o,.03,.3,8,2200,5200,.2,{len:.05,tonal:.85})}],
 arc_big:[2,1.3,.7,o=>{os(o,0,.9,[150,52,34],1.1,{a:.002,curve:2});nz(o,0,.7,[2600,180],.9,{kind:"l",q:.8});[392,587,784,1175].forEach((f,i)=>bell(o,.01+i*.035,f,.3,.9,.7));os(o,0,.7,[880,180],.25,{fm:2,ratio:1.5,curve:1.4});bits(o,.12,.9,22,1800,5400,.16,{len:.07,tonal:.9});drive(o,1.2)}],
 arc_call:[2,.75,.34,o=>{[523,784,1047].forEach((f,i)=>bell(o,i*.07,f,.4,.5,.6));nz(o,0,.6,[900,5200],.35,{q:2.4,a:.4,curve:.8})}],
 arc_charge:[2,.85,.5,o=>{os(o,0,.62,[110,440],.5,{a:.3,fm:1.6,ratio:.5,curve:.7});os(o,.04,.58,[220,1320],.2,{a:.4,curve:.6,vib:.02,vr:18});nz(o,0,.62,[300,4200],.55,{q:1.8,a:.5,curve:.6});for(let i=0;i<9;i++)bell(o,.06+i*.055,660*Math.pow(1.122,i),.13+i*.012,.18,.6)}],
 gem_hit:[4,.6,.4,o=>{for(let i=0;i<7;i++){const f=R(2300,5000);md(o,Math.pow(rnd(),1.6)*.2,[[f,.2,1],[f*1.51,.12,.5]],.34)}md(o,0,[[R(1180,1320),.25,.8]],.5);thump(o,0,150,.5,.07);nz(o,0,.07,[5200,2600],.5,{q:.8})}],
 gem_go:[3,.45,.36,o=>{const f=R(1250,1400);md(o,0,[[f,.32,.8],[f*1.5,.24,.5],[f*2.74,.12,.4]],.6);whoosh(o,0,.24,1200,4200,.5,2.4)}],
 gem_big:[2,1.4,.7,o=>{os(o,0,.7,[130,50,36],1,{a:.002,curve:2});nz(o,0,.4,[2800,300],.8,{kind:"l"});for(let i=0;i<20;i++){const f=R(1500,5200);md(o,Math.pow(rnd(),1.7)*.7,[[f,.24,1],[f*1.51,.14,.5]],.3)}[784,1175,1568].forEach((f,i)=>bell(o,i*.03,f,.28,.9,.8));drive(o,1.1)}],
 cast_big:[2,.8,.5,o=>{os(o,0,.7,[130,340],.5,{a:.2,fm:2,ratio:.5,curve:1.2});nz(o,0,.7,[250,2600],.6,{q:1.6,a:.35,curve:1.2});bits(o,.1,.6,18,1500,4600,.2,{len:.08,tonal:1.12})}],
 // what they land on
 hit_soft:[5,.22,0.85,o=>{thump(o,0,R(88,104),1,.1);nz(o,0,.05,[2600,900],.8);splat(o,.004,.5,R(240,320))}],
 hit_bone:[5,.2,0.8,o=>{thump(o,0,110,.7,.07);for(let i=0;i<3;i++)wood(o,i*R(.012,.03),R(520,900),.6/(i+1));nz(o,0,.03,4200,.5)}],
 hit_body:[5,.2,0.9,o=>{thump(o,0,R(92,110),1,.1);nz(o,0,.06,[3400,700],.9,{q:.8});nz(o,0,.02,5200,.4)}],
 hit_hide:[5,.3,0.9,o=>{thump(o,0,R(58,70),1,.18);nz(o,0,.09,[1700,300],.8,{q:.7});md(o,0,[[R(300,360),.06,.5]],.6)}],
 hit_mask:[4,.5,0.75,o=>{thump(o,0,84,.8,.1);const f=R(420,520);md(o,0,[[f,.4,.8],[f*2.41,.25,.5],[f*3.9,.14,.4],[f*5.6,.08,.3]],.7);nz(o,0,.03,3600,.6)}],
 crit:[3,.36,0.5,o=>{thump(o,0,64,1,.16);const f=R(1500,1700);md(o,0,[[f,.3,.7],[f*1.5,.22,.5],[f*2.7,.12,.3]],.5);nz(o,0,.06,[5200,1600],.6)}],
 arrow_hit:[4,.18,0.56,o=>{wood(o,0,R(260,340),.7);nz(o,0,.03,2800,.7);os(o,.01,.13,[96,90],.25,{vib:.2,vr:34})}],
 zap:[4,.26,.4,o=>{os(o,0,.2,[R(1100,1500),260],.45,{fm:3,ratio:1.41});nz(o,0,.14,[4200,900],.6);bits(o,.02,.18,6,2200,5000,.3,{len:.04,tonal:.8})}],
 die_soft:[4,.5,.56,o=>{splat(o,0,1,260);splat(o,.07,.7,190);nz(o,.02,.3,[1600,240],.4,{q:1.4});bits(o,.1,.32,12,400,1500,.35,{len:.03,tonal:1.8})}],
 die_bone:[4,.62,.5,o=>{nz(o,0,.08,[2400,500],.7);for(let i=0;i<11;i++){const t=Math.pow(i/11,1.3)*.46;wood(o,t,R(420,1100),.6*(1-i/14))}}],
 die_body:[3,.5,0.7,o=>{thump(o,0,80,.9,.12);thump(o,.16,60,.8,.16);nz(o,0,.3,[1400,200],.6,{q:.8});whoosh(o,.05,.34,700,260,.4)}],
 hurt:[4,.34,0.8,o=>{thump(o,0,R(62,72),1,.2);nz(o,0,.09,[2200,400],.9,{q:.7});voice(o,.01,.2,[R(210,240),150],[700,1150],[480,900],.8,{a:.012,rough:.2,breath:.35})}],
 beat:[1,.5,.5,o=>{thump(o,0,74,1,.13);nz(o,0,.07,[240,110],.5,{kind:"l",a:.006});thump(o,.19,64,.75,.15);nz(o,.19,.07,[200,90],.35,{kind:"l",a:.006})}],
 fell:[1,1.4,.7,o=>{thump(o,0,60,1,.3);nz(o,0,.3,[1200,160],.7,{kind:"l"});for(const[i,f]of[[0,392],[1,311],[2,233]])bell(o,.18+i*.22,f,.4,.9,.3)}],
 crumble:[3,.5,.5,o=>{for(let i=0;i<8;i++)rock(o,Math.pow(rnd(),1.4)*.34,R(260,640),.5);nz(o,0,.3,[900,200],.6,{kind:"l"})}],
 crate:[4,.2,0.66,o=>{wood(o,0,R(210,260),1);wood(o,.02,R(330,420),.5);nz(o,0,.05,1600,.5)}],
 crate_break:[3,.55,.62,o=>{thump(o,0,90,.9,.12);nz(o,0,.14,[3000,500],.8);for(let i=0;i<9;i++)wood(o,.01+Math.pow(rnd(),1.6)*.36,R(260,900),.55);bits(o,.02,.3,20,1800,5200,.3)}],
 pot:[5,.45,.6,o=>{thump(o,0,R(140,175),.5,.06);const f=R(820,1250);md(o,0,[[f,.08,1],[f*1.62,.055,.7],[f*2.71,.04,.5]],.6);nz(o,0,.09,[4200,1300],.8,{q:.8});for(let i=0;i<7;i++){const g=R(1300,3600);md(o,.012+Math.pow(rnd(),1.5)*.26,[[g,.05,1],[g*1.7,.03,.5]],.32)}bits(o,.02,.3,18,2200,6000,.3)}],
 fuse:[1,.95,.42,o=>{nz(o,0,.88,[3400,4600,6400],.45,{q:1.2,a:.04,curve:.25});bits(o,0,.86,70,2800,7000,.5)}],
 chain:[2,.6,.5,o=>{for(let i=0;i<12;i++)clinks(o,i*.036+rnd()*.01,1,.5*(1-i/16),1300,2600);nz(o,0,.4,[900,2400],.4,{q:1.4,a:.05})}],
 boom:[3,.9,0.64,o=>{os(o,0,.7,[120,46,30],1.1,{a:.002,curve:2});nz(o,0,.6,[1500,140],1,{kind:"l",q:.8});nz(o,0,.12,[4200,900],.5);bits(o,.1,.5,16,300,1600,.2);drive(o,1.4)}],
 fire:[3,.8,0.44,o=>{nz(o,0,.75,[300,1500,400],1,{q:.7,a:.12,curve:1.2});nz(o,0,.7,[120,220],.8,{kind:"l",a:.1});bits(o,.05,.6,22,1500,5200,.3,{len:.006})}],
 ice:[3,.6,.42,o=>{for(let i=0;i<10;i++){const f=R(2200,5200);md(o,Math.pow(rnd(),1.5)*.3,[[f,.16,1],[f*1.6,.1,.5]],.35)}nz(o,0,.2,[6000,2600],.5,{q:.9});thump(o,0,120,.4,.08)}],
 rain:[2,.7,.4,o=>{for(let i=0;i<10;i++)os(o,i*.04,.2,[2600+rnd()*600,1200],.18,{a:.05});nz(o,0,.6,[2600,1400],.4,{q:2,a:.2})}],
 fall:[2,.7,.5,o=>{nz(o,0,.62,[3000,300],.8,{q:1.8,a:.3,curve:.6});os(o,0,.6,[900,150],.3,{a:.3,curve:.6,fm:1})}],
 // creatures
 hop:[4,.24,.2,o=>{os(o,0,.16,[R(170,210),R(330,380),240],.6,{a:.02});nz(o,0,.12,[500,1300],.35,{q:4,a:.03})}],
 slurp:[3,.34,.4,o=>{nz(o,0,.3,[260,1500,500],.9,{q:5,a:.1,curve:1});os(o,0,.26,[120,300,170],.5,{a:.08})}],
 growl_low:[3,1.1,.62,o=>{voice(o,0,1.05,[62,74,54],[420,900],[340,760],1.4,{rough:.55,breath:.5,a:.16});drive(o,1.6)}],
 roar_dog:[2,1.5,0.46,o=>{voice(o,0,1.4,[92,150,118,70],[520,1150,2500],[420,850,2100],1.5,{rough:.5,breath:.6,a:.09});voice(o,.03,1.3,[139,226,170,104],[640,1300],[480,950],.8,{rough:.5,breath:.4,a:.12});nz(o,.05,1.1,[900,500],.35,{a:.15,curve:1});drive(o,1.9)}],
 howl:[2,1.5,0.5,o=>{voice(o,0,1.35,[190,330,352,340,215],[640,1150],[520,900],1.3,{rough:.12,breath:.35,a:.14});voice(o,.12,1.2,[235,415,440,420,270],[700,1300],[560,980],.6,{rough:.12,breath:.35,a:.2});drive(o,1.2)}],
 bark:[4,.3,0.5,o=>{voice(o,0,.24,[190,260,130],[760,1300],[480,900],1.6,{rough:.4,breath:.6,a:.012,curve:1.4});thump(o,0,100,.4,.08);drive(o,1.8)}],
 roar_ice:[2,1.7,0.38,o=>{voice(o,0,1.5,[210,420,360,170],[900,2100,3600],[620,1700,3000],1.3,{rough:.35,breath:.9,a:.12});nz(o,.1,1.4,[2600,5200,1800],.4,{q:2,a:.3,curve:1});os(o,0,1.4,[58,96,50],.35,{a:.2,curve:1,fm:1.5,ratio:.5});drive(o,1.6)}],
 roar_fire:[2,1.8,0.42,o=>{voice(o,0,1.6,[64,124,96,48],[480,1000,2300],[360,760,1900],1.6,{rough:.6,breath:.8,a:.12});os(o,0,1.6,[44,70,36],.55,{a:.2,curve:1,fm:2,ratio:.5});nz(o,.1,1.4,[500,1400,300],.45,{q:.8,a:.3,curve:1});drive(o,2.1)}],
 croak:[3,.9,0.55,o=>{for(let i=0;i<16;i++)voice(o,i*.042,.06,[88+i*1.5,74],[340,760],[280,620],1.7,{rough:.15,breath:.25,a:.006});os(o,0,.7,[58,70,50],.5,{a:.08,curve:1});drive(o,1.6)}],
 // teeth that knock together while something hollow laughs
 skull_laugh:[3,1.2,.6,o=>{for(let i=0;i<6;i++){const t=.02+i*.15,q=1-i*.08;voice(o,t,.12,[R(150,170)*q,118*q],[640,1250,2300],[420,900,1900],1.1*q,{a:.012,rough:.35,breath:.35});for(const k of[0,.05])wood(o,t+k+.02,R(900,1500),.5*q)}md(o,.02,[[196,1,.3],[331,.5,.25]],.35,.12)}],
 skull_wail:[3,1.9,.55,o=>{voice(o,0,1.7,[196,262,233,147],[420,820,2100],[330,640,1700],1.2,{rough:.12,breath:.5,a:.3,curve:.9});voice(o,.08,1.6,[98,131,117,73],[260,560],[240,500],.9,{rough:.1,breath:.3,a:.35,curve:.9});md(o,.05,[[294,.5,.7],[440,.4,.5]],.4,.25)}],
 mask_voice:[3,1.3,.62,o=>{voice(o,0,1.2,[84,78,60],[300,620,1500],[520,1000,1800],1.3,{rough:.1,breath:.2,a:.25,curve:.9});voice(o,.02,1.2,[126,118,91],[320,680],[540,1080],.7,{rough:.1,breath:.15,a:.3,curve:.9});md(o,0,[[168,1,.4],[251,.8,.3],[403,.6,.2]],.6,.2)}],
 flap:[3,.42,0.5,o=>{nz(o,0,.34,[180,620,160],1.2,{q:.7,a:.12,curve:1.1});thump(o,.08,58,.5,.16)}],
 open:[2,.5,0.28,o=>{bell(o,0,784,.4,.3,.8);bell(o,.07,1175,.5,.4,.8)}],
 // doors, chests, steps down
 gate:[2,.8,.66,o=>{for(let i=0;i<9;i++)md(o,i*.03,[[R(700,1000),.05,.6],[R(1500,2100),.03,.4]],.4);thump(o,.3,56,1.2,.3);nz(o,.3,.3,[1100,160],.9,{kind:"l"});md(o,.3,[[310,.4,.5],[472,.3,.4],[811,.2,.3]],.6);drive(o,1.3)}],
 gate_up:[2,.9,.5,o=>{for(let i=0;i<14;i++)md(o,i*.045,[[R(620,820)+i*22,.05,.6],[R(1400,1900),.03,.4]],.36);nz(o,0,.7,[260,520],.5,{a:.2,curve:1});thump(o,.66,90,.6,.12)}],
 door:[3,.6,0.6,o=>{for(let i=0;i<9;i++)nz(o,i*.028+rnd()*.01,.03,R(480,620)+i*26,.5,{q:9});wood(o,.32,150,.9);thump(o,.32,80,.6,.14)}],
 chest:[2,1.1,.5,o=>{md(o,0,[[1300,.06,.6],[2100,.05,.4]],.6);for(let i=0;i<10;i++)nz(o,.06+i*.026,.03,R(420,560)+i*30,.4,{q:9});wood(o,.36,170,.6);[784,988,1175,1568].forEach((f,i)=>bell(o,.4+i*.07,f,.3,.5,.7))}],
 ladder:[2,1,0.52,o=>{for(let i=0;i<5;i++){wood(o,i*.17,R(180,260),.7);nz(o,i*.17,.05,1300,.25)}}],
 portal:[2,1.1,.42,o=>{os(o,0,1,[196,392,294],.35,{a:.3,fm:1.5,ratio:1.5,curve:1});nz(o,0,1,[500,3200,900],.5,{q:3,a:.4,curve:1});bits(o,.2,.7,16,1200,3200,.2,{len:.1,tonal:1.06})}],
 // the beam that brings you home: a soft wavering hum as it lets you down
 beam:[2,2.5,.2,o=>{os(o,0,2.4,[430,300,215],.3,{a:.35,curve:.8,vib:.035,vr:5.5});os(o,0,2.4,[432,302,216],.14,{w:"tri",a:.35,curve:.8,vib:.05,vr:4.1});os(o,0,2.4,[108,76,54],.35,{a:.3,curve:.8});nz(o,0,2.4,[900,2200,1200],.22,{q:1.4,a:.6,curve:.8})}],
 sky:[1,1.6,0.42,o=>nz(o,0,1.5,[500,1700,400],1,{q:.8,a:.5,curve:1})],
 // things you pick up, each with its own sound
 coin:[5,.42,.34,o=>{const f=R(2050,2350);md(o,0,[[f,.12,.8],[f*1.52,.1,.5]],.6);md(o,.055,[[f*1.33,.34,1],[f*2.03,.26,.5],[f*3.6,.1,.3]],.7);nz(o,0,.012,7000,.3)}],
 gel:[4,.26,.42,o=>{os(o,0,.16,[180,R(480,560)],.8,{a:.008});os(o,.09,.14,[320,R(640,760)],.5,{a:.006});nz(o,0,.09,[700,2000],.3,{q:4})}],
 metal:[4,.4,0.42,o=>{const f=R(900,1100);md(o,0,[[f,.26,.9],[f*1.49,.2,.6],[f*2.62,.14,.5],[f*3.9,.08,.3]],.7);nz(o,0,.02,4600,.5);md(o,.09,[[f*1.1,.12,.4],[f*2.3,.08,.3]],.5)}],
 cloth:[4,.24,.34,o=>{nz(o,0,.12,[1700,3400],.6,{q:.8,a:.03});nz(o,.09,.12,[2600,1300],.5,{q:.8,a:.02})}],
 core:[1,1.3,0.42,o=>{os(o,0,1.1,[98,147],.5,{a:.06,fm:1,ratio:2});[392,587,784,1175].forEach((f,i)=>bell(o,.08+i*.1,f,.42,.9,.5))}],
 heart:[1,.7,0.34,o=>[523,659,784].forEach((f,i)=>bell(o,i*.09,f,.55,.45,.35))],
 gear:[1,1.3,0.4,o=>{nz(o,0,.4,[1200,5600],.25,{q:3,a:.2});md(o,0,[[1900,.4,.4],[2870,.3,.3]],.5);[523,659,784,1047,1319].forEach((f,i)=>bell(o,.06+i*.085,f,.46,i>3?.9:.35,.8))}],
 rare:[1,1.9,0.44,o=>[784,988,1175,1568,1976].forEach((f,i)=>{bell(o,i*.11,f,.45,1,.9);bell(o,i*.11+.02,f*1.5,.16,.8,.9)})],
 // something rare has dropped. Three sizes of the same tune, so you know before you look
 shine_low:[1,1.5,.4,o=>{os(o,0,.5,[220,440],.3,{a:.02,curve:1});[659,988,1319].forEach((f,i)=>bell(o,.05+i*.09,f,.42,.9,.7))}],
 shine:[1,2.4,.46,o=>{thump(o,0,70,.8,.4);os(o,0,.7,[196,587],.32,{a:.04,curve:1,fm:1.2,ratio:2});nz(o,0,.8,[600,5200],.2,{q:2.5,a:.35,curve:1});[587,880,1175,1480,1760].forEach((f,i)=>bell(o,.12+i*.095,f,.42,i>3?1.6:.8,.8));bits(o,.6,1.2,18,2200,5200,.16,{len:.08,tonal:1.04})}],
 shine_big:[1,3.4,.52,o=>{thump(o,0,52,1.1,.7);os(o,0,1,[98,392],.4,{a:.05,curve:1,fm:1.4,ratio:2});nz(o,0,1.1,[400,6400],.26,{q:2,a:.5,curve:1});[[0,523],[.11,659],[.22,784],[.33,1047],[.5,1319],[.5,1568],[.72,2093]].forEach(([t,f],i)=>bell(o,.14+t,f,.44,i>3?2.2:.9,.8));for(const f of[261.6,392,523.3])os(o,.6,2.2,f,.13,{w:"tri",a:.25,curve:1.2,vib:.006,vr:5});bits(o,.8,2,30,2400,6000,.15,{len:.09,tonal:1.04})}],
 // emotes
 emo_wave:[2,.4,.24,o=>{bell(o,0,880,.4,.22,.5);bell(o,.09,1175,.4,.3,.5)}],
 emo_cheer:[2,.8,.34,o=>{[523,659,784,1047].forEach((f,i)=>bell(o,i*.07,f,.42,.4,.6));nz(o,0,.35,[900,2600],.2,{q:1.5,a:.08})}],
 emo_dance:[2,.7,.3,o=>{[659,784,659,988].forEach((f,i)=>{bell(o,i*.13,f,.4,.2,.6);thump(o,i*.13,110,.3,.06)})}],
 emo_laugh:[3,.9,.3,o=>{for(let i=0;i<5;i++)voice(o,i*.14,.1,[R(290,320)-i*9,250-i*8],[720,1250],[640,1150],.8,{breath:.35,a:.012})}],
 potion:[3,.42,.4,o=>{md(o,0,[[1650,.12,.7],[2740,.1,.5],[4300,.06,.3]],.6);bits(o,.05,.3,8,420,900,.5,{len:.05,tonal:1.6})}],
 drink:[2,.9,.46,o=>{md(o,0,[[900,.05,.6]],.5);for(let i=0;i<3;i++){os(o,.12+i*.2,.11,[210,420+i*40,260],.7,{a:.02});nz(o,.12+i*.2,.1,[500,1200],.3,{q:4,a:.02})}bell(o,.72,988,.3,.18,.4)}],
 brew:[2,.6,.2,o=>{for(let i=0;i<7;i++){const f=R(190,420);os(o,i*.085+R(0,.03),.07,[f,f*1.9],.32,{a:.01})}nz(o,0,.7,[900,1500],.16,{a:.2})}],
 fade:[1,.5,.3,o=>{os(o,0,.45,[520,240],.3,{a:.06});os(o,.05,.45,[780,360],.12,{a:.08})}],
 buff:[1,.8,0.34,o=>{os(o,0,.5,[262,784],.4,{a:.1,fm:1.4});[784,1175].forEach((f,i)=>bell(o,.24+i*.09,f,.5,.4,.6))}],
 log:[4,.3,0.58,o=>{wood(o,0,R(190,230),1);wood(o,.07,R(260,310),.7);thump(o,0,90,.4,.08)}],
 stone:[4,.26,0.58,o=>{rock(o,0,R(440,560),1);rock(o,.06,R(620,760),.6);thump(o,0,110,.4,.06)}],
 herb:[4,.3,.32,o=>{nz(o,0,.1,[3200,1600],.5,{a:.02});nz(o,.06,.05,5000,.4);bell(o,.1,R(1100,1240),.3,.2,.3)}],
 gem:[3,.7,.36,o=>{const f=pick([1319,1480,1568]);bell(o,0,f,.6,.6,1);bell(o,.07,f*1.5,.4,.5,1)}],
 // work
 chop:[5,.26,0.8,o=>{wood(o,0,R(150,185),1.1);nz(o,0,.05,[2600,900],.9);thump(o,0,84,.7,.1);bits(o,.02,.14,9,1500,4200,.3)}],
 mine:[5,.42,0.66,o=>{const f=R(1750,2150);md(o,0,[[f,.24,.8],[f*1.58,.16,.5],[f*2.4,.1,.4]],.6);rock(o,0,R(480,620),.8);nz(o,0,.03,5200,.6);bits(o,.04,.24,10,900,2800,.3)}],
 tree_fall:[2,1.5,.7,o=>{for(let i=0;i<16;i++)nz(o,i*.045+rnd()*.015,.05,R(260,420)+i*14,.55,{q:8});nz(o,.3,.7,[400,1800],.5,{a:.5,curve:.7});thump(o,.92,56,1.3,.34);nz(o,.92,.4,[1800,300],.9,{q:.7});bits(o,.94,.4,30,1200,4600,.3)}],
 rock_break:[3,.7,.66,o=>{thump(o,0,72,1,.18);for(let i=0;i<10;i++)rock(o,Math.pow(rnd(),1.6)*.42,R(260,700),.6);nz(o,0,.3,[1500,240],.8,{kind:"l"})}],
 cast_line:[2,.6,.34,o=>{whoosh(o,0,.22,700,2600,.7,2);for(let i=0;i<12;i++)md(o,.1+i*.03,[[2600,.012,.5]],.4);}],
 shutter:[2,.12,.5,o=>{nz(o,0,.03,[5200,2600],.7,{q:1.1});nz(o,.075,.045,[3400,1500],.6,{q:1.1});os(o,.004,.03,[1900,900],.12,{a:.002})}],
 plop:[4,.36,.44,o=>{os(o,.01,.12,[260,R(620,760)],.8,{a:.004});nz(o,0,.16,[1800,700],.4,{q:.9});bits(o,.08,.2,5,600,1400,.3,{len:.03,tonal:1.7})}],
 flutter:[3,.5,.34,o=>{for(let i=0;i<9;i++)nz(o,i*.048+R(0,.012),.035,[2400-i*90,1500],.42*(1-i*.08),{q:.8,a:.006});for(let i=0;i<3;i++)bell(o,.05+i*.1,R(2900,3600),.06,.12,.25)}],
 splash:[3,.7,.5,o=>{nz(o,0,.5,[900,2600,700],.9,{q:.7,a:.015});bits(o,.06,.5,18,500,1800,.3,{len:.035,tonal:1.8});thump(o,0,90,.4,.1)}],
 bite:[1,.6,.55,o=>{os(o,0,.1,[300,820],.7);nz(o,0,.2,[1600,500],.5);bell(o,.05,1175,.5,.3,.6);bell(o,.17,1175,.5,.3,.6)}],
 anvil:[3,.8,.5,o=>{for(const[t,v]of[[0,.7],[.2,.8],[.42,1]]){const f=R(1180,1240);md(o,t,[[f,.34,.8],[f*1.53,.28,.6],[f*2.71,.18,.5],[f*4.1,.1,.3]],v*.55);thump(o,t,120,v*.4,.05)}}],
 clank:[4,.5,.5,o=>{const f=R(1240,1330);md(o,0,[[f,.24,.7],[f*1.53,.2,.5],[f*2.71,.13,.4],[f*4.1,.07,.2]],.5);thump(o,0,130,.35,.05)}],
 quench:[2,1.3,.5,o=>{nz(o,0,1.1,[5200,1800],.5,{q:.7,a:.03});thump(o,0,170,.25,.09);for(let i=0;i<9;i++)nz(o,.05+rnd()*.7,.05,[900,500],.22,{q:5})}],
 build:[4,.3,0.6,o=>{wood(o,0,170,1);wood(o,.1,210,.8);thump(o,0,80,.6,.1);nz(o,0,.04,1900,.4)}],
 fire_up:[2,.8,.44,o=>{nz(o,0,.7,[260,1500,600],1,{q:.8,a:.12,curve:1.2});bits(o,.1,.6,16,1800,5000,.3,{len:.006})}],
 // the menus
 tap:[3,.07,0.36,o=>{md(o,0,[[R(900,980),.03,.8],[1900,.015,.4]],.8);nz(o,0,.008,3600,.3)}],
 book:[2,.42,.36,o=>{nz(o,0,.2,[700,2600],.7,{q:.8,a:.08});thump(o,.14,120,.6,.08);nz(o,.16,.14,[2600,1200],.4,{a:.02})}],
 book_shut:[2,.3,0.46,o=>{nz(o,0,.12,[2400,800],.6,{q:.8,a:.03});thump(o,.09,104,.9,.1);nz(o,.09,.04,1500,.4)}],
 page:[4,.26,0.2,o=>{nz(o,0,.2,[1500,4200,2400],.7,{q:.9,a:.07,curve:1.3});bits(o,.02,.16,8,3000,7000,.15)}],
 wear_metal:[3,.4,.36,o=>{clinks(o,0,5,.6,1500,3600);nz(o,0,.14,[1500,3000],.3);thump(o,.12,130,.4,.07)}],
 wear_cloth:[3,.3,.36,o=>{nz(o,0,.14,[1500,3200],.6,{q:.8,a:.04});nz(o,.1,.14,[2800,1300],.6,{q:.8,a:.03})}],
 coins:[3,.7,.4,o=>{for(let i=0;i<7;i++){const f=R(1900,2700),t=Math.pow(i/7,1.2)*.4;md(o,t,[[f,.16,.8],[f*1.52,.12,.5],[f*2.6,.06,.3]],.42)}}],
 no:[1,.3,.34,o=>{os(o,0,.12,[196,185],.6,{w:"tri"});os(o,.12,.16,[156,147],.6,{w:"tri"})}],
 level:[1,1.7,0.42,o=>{[392,523,659,784,1047].forEach((f,i)=>{bell(o,i*.085,f,.42,i>3?1.2:.4,.7);if(i>3){bell(o,i*.085,f*1.26,.26,1.1,.5);bell(o,i*.085,f*1.5,.26,1.1,.5)}});nz(o,.3,.8,[3000,7000],.08,{q:3,a:.3})}],
 victory:[1,2.4,.55,o=>{const N=[[0,523],[.16,659],[.32,784],[.48,1047],[.72,880],[.88,1047]];for(const[t,f]of N){bell(o,t,f,.4,.5,.6);os(o,t,.2,f/2,.14,{w:"tri"})}for(const f of[523,784,1047,1319])bell(o,1.12,f,.32,1.3,.7);thump(o,0,70,.6,.2);thump(o,1.12,60,.8,.3)}],
 lock:[1,.1,0.4,o=>{md(o,0,[[1760,.05,.8],[2640,.03,.4]],.7)}],
 unlock:[1,.12,0.38,o=>md(o,0,[[660,.06,.8],[990,.04,.4]],.7)],
 ready:[1,.4,.26,o=>{bell(o,0,1319,.5,.2,.5);bell(o,.07,1760,.5,.3,.5)}],
 count:[1,.2,0.55,o=>{wood(o,0,320,.9);thump(o,0,140,.5,.07)}],
 // the Christmas event: a shake of sleigh bells, one bright bell, and a verse of an old carol
 sleigh:[3,.9,.3,o=>{for(let k=0;k<4;k++){const t=k*.17+rnd()*.012;for(let i=0;i<9;i++)md(o,t+rnd()*.03,[[R(3800,7600),R(.08,.2),1]],.12*(k%2?.7:1));nz(o,t,.07,[7000,9000],.12,{q:2})}}],
 yding:[1,1.1,.4,o=>{bell(o,0,784,.6,.9,.8);bell(o,.05,1568,.2,.6,.6)}],
 carol:[1,6.4,.36,o=>{const q=.255,N=[[0,659],[1,659],[2,659],[4,659],[5,659],[6,659],[8,659],[9,784],[10,523],[11.5,587],[12,659],[16,1047]];for(const[b,f]of N){bell(o,b*q,f,.5,b===12?1.6:.8,.7);bell(o,b*q,f*2,.16,.5,.5)}for(const[b,c]of[[0,[262,330,392]],[4,[262,330,392]],[8,[262,330,392]],[10,[262,330,392]],[12,[262,330,392]],[16,[262,392,523]]])for(const f of c)bell(o,b*q,f,.2,1.2,.3);for(let b=0;b<17;b+=1)for(let i=0;i<6;i++)md(o,b*q+rnd()*.02,[[R(3800,7600),.1,1]],.05*(b%2?.6:1))}],
 found:[1,1.3,0.38,o=>[523,784,1047,1319].forEach((f,i)=>bell(o,i*.11,f,.45,.8,.5))],
 enter:[1,1.4,.36,o=>{bell(o,0,392,.5,1.1,.3);bell(o,.13,523,.5,1.1,.3)}],
 friend:[1,.6,.36,o=>{bell(o,0,880,.5,.3,.4);bell(o,.1,1175,.5,.4,.4)}],
 // out and about
 cricket:[4,.5,.1,o=>{const f=R(4100,4700);for(let k=0;k<3;k++)for(let i=0;i<5;i++)os(o,k*.15+i*.019,.016,f,.6,{a:.004})}],
 owl:[2,1.5,.17,o=>{const f=R(330,370);for(const[t,d]of[[0,.2],[.34,.13],[.56,.6]]){os(o,t,d,[f*.95,f,f*.88],.7,{a:d*.3,curve:1});nz(o,t,d,f*1.5,.12,{q:6,a:d*.3})}}],
 frog:[5,.5,.24,o=>{const n=R(5,10)|0,f=R(150,260);for(let i=0;i<n;i++)voice(o,i*.036,.05,[f,f*.8],[600,1300],[500,1100],1.4,{rough:.1,breath:.15,a:.006})}],
 raven:[4,.5,.26,o=>{voice(o,0,.36,[R(330,400),300,250],[1100,1900,3000],[900,1500,2600],1.5,{rough:.6,breath:.7,a:.02});drive(o,1.8)}],
 gust:[3,3,.3,o=>nz(o,0,2.9,[260,R(520,760),240],1,{q:1.6,a:1.3,curve:1})],
 drip:[5,.5,.24,o=>{const f=R(900,1700);os(o,0,.07,[f*.7,f*1.5],.8,{a:.002});md(o,.05,[[f*1.2,.2,.2]],.5)}],
 crackle:[6,.1,.2,o=>bits(o,0,.07,R(2,6)|0,1500,5200,.8,{len:.006})],
 bubble:[4,.3,.2,o=>{for(let i=0;i<3;i++)os(o,i*R(.05,.09),.07,[R(200,320),R(480,760)],.6,{a:.008})}],
 wings:[3,.5,.16,o=>{for(let i=0;i<5;i++)nz(o,i*.085,.07,[500,1500],.7,{a:.02})}],
 creak:[3,.9,.16,o=>{for(let i=0;i<20;i++)nz(o,i*.036+rnd()*.01,.04,280+Math.sin(i*.4)*60,.6,{q:12})}],
 chat:[5,.5,.1,o=>{const f=R(210,250),n=2+(rnd()*3|0);for(let i=0;i<n;i++){const q=f*R(.86,1.18);os(o,i*.092,.075,[q,q*R(.9,1.15)],.7,{a:.012});os(o,i*.092,.06,[q*2.6,q*2.2],.16,{a:.012})}}],
 thunder:[2,3.6,.42,o=>{nz(o,0,3.4,[190,70],1.6,{kind:"l",a:.12,curve:1.6});for(let i=0;i<5;i++)nz(o,.2+i*.42+rnd()*.2,.7,[150,60],.7/(1+i*.4),{kind:"l",a:.12,curve:1.4});os(o,0,2.8,[46,34],.35,{a:.3,curve:1.4})}],
 bird:[5,.6,.11,o=>{const f=R(2300,3100),n=2+(rnd()*3|0);for(let i=0;i<n;i++)os(o,i*.13,.09,[f*R(.92,1),f*R(1.12,1.3),f*R(.95,1.1)],.6,{a:.014})}],
 gull:[4,1.3,.13,o=>{const f=R(1150,1450),n=2+(rnd()*2|0);for(let i=0;i<n;i++)os(o,i*.34+rnd()*.03,.27,[f*.82,f*1.28,f*R(.78,.9)],.42-.08*i,{a:.05})}],
 rumble:[2,2.6,0.62,o=>{nz(o,0,2.5,[70,130,60],2,{kind:"l",a:.9,curve:1});os(o,0,2.4,[38,46,34],.5,{a:.8,curve:1})}]};
// sounds that go on and on under everything else, joined end to end without a seam
// the sea: one long wave after another, each a rush that swells, breaks and runs out over the sand
const LOOPS={sea:[12,.5,o=>{let l=0,b=0,d=0;for(let i=0;i<o.length;i++){const t=i/o.length,h=rnd()*2-1;let w=0;for(const[p,k]of[[.08,1],[.41,.75],[.72,.9]]){let u=t-p;if(u<0)u+=1;w+=k*(u<.12?Math.pow(u/.12,2):Math.exp(-(u-.12)*13))}l+=(h-l)*(.05+.2*Math.min(1,w));b+=(l-b)*.012;d+=(h-d)*.02;o[i]=(l-b)*(.16+.75*w)+d*.35}}],
 wind:[6,.5,o=>{let l=0,b=0;for(let i=0;i<o.length;i++){const t=i/o.length*TAU,f=360+170*Math.sin(t)+90*Math.sin(t*3+1),g=2*Math.sin(Math.PI*f/SR),h=rnd()*2-1-l-b/1.4;b+=g*h;l+=g*b;o[i]=b*(.55+.3*Math.sin(t*2+2)+.15*Math.sin(t*5))}}],
 rainfall:[6,.42,o=>{let l=0,b=0;for(let i=0;i<o.length;i++){const h=rnd()*2-1;l+=(h-l)*.34;b+=(h-b)*.03;o[i]=(l-b)*.42}bits(o,0,5.9,420,900,3600,.2,{len:.008,late:1})}],
 water:[5,.4,o=>{let l=0;for(let i=0;i<o.length;i++){l+=((rnd()*2-1)-l)*.12;o[i]=l*.6}for(let i=0;i<90;i++)os(o,rnd()*4.6,.05+rnd()*.05,[R(380,900),R(700,1700)],.09,{a:.01})}],
 cave:[7,.5,o=>{let a=0,b=0;for(let i=0;i<o.length;i++){const t=i/o.length*TAU;a+=((rnd()*2-1)-a)*.018;b+=(a-b)*.05;o[i]=b*7*(.7+.3*Math.sin(t*2))+Math.sin(t*Math.round(55*7))*.02}}],
 fire:[4,.5,o=>{let l=0;for(let i=0;i<o.length;i++){l+=((rnd()*2-1)-l)*.05;o[i]=l*.8}bits(o,0,3.9,130,1400,5200,.5,{len:.006,late:1})}]};
const norm=(o,pk)=>{let m=.0001;for(const v of o)m=Math.max(m,Math.abs(v));const k=pk/m;for(let i=0;i<o.length;i++)o[i]*=k;const n=Math.min(200,o.length);for(let i=0;i<n;i++)o[o.length-1-i]*=i/n;return o};
const make=(name,i)=>{const[,secs,,how]=S[name],o=new Float32Array(secs*SR+400|0);how(o,i);return norm(o,.9)};
// a loop's end is faded into its start
const makeLoop=name=>{const[secs,,how]=LOOPS[name],o=new Float32Array(secs*SR);how(o);const k=Math.min(o.length/4,SR*.5|0),n=o.length-k,d=new Float32Array(n);for(let i=0;i<n;i++){const u=i<k?i/k:1;d[i]=o[i]*Math.sqrt(u)+(i<k?o[n+i]*Math.sqrt(1-u):0)}let m=.0001;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<n;i++)d[i]*=.8/m;return d};
return{SR,S,LOOPS,make,makeLoop}}
// ---- playing them ----
const SFX=(()=>{"use strict";const{SR,S,LOOPS,make,makeLoop}=soundKit(),raw={},made={},loops={},last={},turn={};let bus=null,wet=null,old=null,room=.1,level=1,count=0;
// all of it is worked out on another thread while the title is up, so nothing ever hitches. Where that is not allowed they are made here, one every so often
const jobs=[...Object.keys(S).flatMap(k=>Array.from({length:S[k][0]},(_,i)=>[i,k])).sort((a,b)=>a[0]-b[0]),...Object.keys(LOOPS).map(k=>[-1,k])];
function slowly(){const j=jobs.shift();if(!j)return;const[i,k]=j;if(!raw[k+i]&&!made[k+i])raw[k+i]=i<0?makeLoop(k):make(k,i);setTimeout(slowly,60)}
try{const url=URL.createObjectURL(new Blob(["const K=("+soundKit+")();onmessage=e=>{for(const[i,k]of e.data){const d=i<0?K.makeLoop(k):K.make(k,i);postMessage([i,k,d],[d.buffer])}postMessage(0)}"],{type:"text/javascript"})),w=new Worker(url);
 w.onmessage=e=>{if(!e.data){w.terminate();URL.revokeObjectURL(url);return}const[i,k,d]=e.data;raw[k+i]=d};w.onerror=()=>{w.terminate();slowly()};w.postMessage(jobs)}catch(e){slowly()}
function get(name,i){const k=name+i;let b=made[k];if(!b){const d=raw[k]||(i<0?makeLoop(name):make(name,i));delete raw[k];b=made[k]=ac.createBuffer(1,d.length,SR);b.getChannelData(0).set(d)}return b}
function wire(){if(bus)return true;if(!ac)return false;bus=ac.createGain();bus.gain.value=level;const lim=ac.createDynamicsCompressor();lim.threshold.value=-13;lim.ratio.value=5;lim.attack.value=.003;lim.release.value=.16;const half=ac.createGain(),soft=ac.createWaveShaper(),c=new Float32Array(1025);
 // the loudest moments are rounded off instead of crackling
 for(let i=0;i<1025;i++){const x=(i/512-1)*2,m=Math.abs(x);c[i]=Math.sign(x)*(m<.55?m:.55+.4*Math.tanh((m-.55)/.4))}half.gain.value=.5;soft.curve=c;bus.connect(lim).connect(half).connect(soft).connect(ac.destination);
 // the echo of a stone hall: strong underground, almost nothing outside
 const sr=ac.sampleRate,n=sr*1.3|0,ir=ac.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){const k=i/n;l+=((Math.random()*2-1)-l)*(.6-.48*k);d[i]=l*Math.pow(1-k,3.2)*(i<sr*.012?0:1)}}
 const cv=ac.createConvolver();cv.buffer=ir;wet=ac.createGain();wet.gain.value=room;wet.connect(cv).connect(bus);old=ac.createGain();old.gain.value=.8;old.connect(bus);old.connect(wet);return true}
const live=()=>level>0&&ac&&ac.state==="running"&&wire();
// how loud a thing over there is, and how far to one side
function place(x,z){const p=typeof P!=="undefined"&&P&&P.m?P.m.position:null;if(!p||x===undefined)return[1,0];const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d>24)return null;const s=dx*Math.cos(turnCam)-dz*Math.sin(turnCam);return[1/(1+Math.pow(d/6.5,2))*Math.min(1,(24-d)/5),Math.max(-.8,Math.min(.8,s/9))]}
// play one. x and z say where it is, or leave them out for right here. rate over 1 is higher and shorter; gap is how soon it may play again
function play(name,o={}){if(!live()||!S[name])return;const at=place(o.x,o.z);if(!at)return;const now=ac.currentTime+(o.delay||0),gap=o.gap===undefined?.03:o.gap;if(Math.abs(now-(last[name]===undefined?-9:last[name]))<gap||count>32)return;last[name]=now;
 const[n,,pk]=S[name];let i=Math.random()*n|0;if(n>1&&i===turn[name])i=(i+1)%n;turn[name]=i;const src=ac.createBufferSource(),g=ac.createGain();src.buffer=get(name,i);src.playbackRate.value=(o.rate||1)*(n>1?.95+Math.random()*.1:1);g.gain.value=pk*(o.vol===undefined?1:o.vol)*at[0];src.connect(g);let end=g;
 if(Math.abs(at[1])>.02&&ac.createStereoPanner){end=ac.createStereoPanner();end.pan.value=at[1];g.connect(end)}end.connect(bus);if(!o.dry)end.connect(wet);count++;src.onended=()=>{count--;src.disconnect();g.disconnect();end.disconnect()};src.start(now)}
// something that goes on and on: ask for how loud it should be now and it drifts there
function hum(name,vol){let l=loops[name]||(loops[name]={off:0});if(!live())return;if(vol>=.01&&!l.src){l.src=ac.createBufferSource();l.src.buffer=get(name,-1);l.src.loop=true;l.g=ac.createGain();l.g.gain.value=0;l.src.connect(l.g).connect(bus);l.src.start(0,Math.random()*2)}
 if(!l.src)return;l.g.gain.setTargetAtTime(vol*LOOPS[name][1],ac.currentTime,.7);l.off=vol<.01?l.off+1:0;if(l.off>20){l.src.stop();l.src.disconnect();l.g.disconnect();l.src=null}}
const setRoom=v=>{if(Math.abs(room-v)<.005)return;room=v;if(wet)wet.gain.setTargetAtTime(v,ac.currentTime,.3)},setLevel=v=>{level=v;if(bus)bus.gain.setTargetAtTime(v,ac.currentTime,.05)};
return{play,hum,setRoom,setLevel,out:()=>live()?old:null,names:Object.keys(S),S,LOOPS,made,raw}})();

// ================= what the game asks for =================
const MUD={mire:"mud",keep:"stone",deep:"gravel",peak:"snow"};
// what is under a pair of boots at this spot
function groundAt(x,z,y=0){if(playing||!lobby)return y>.4?"wood":MUD[theme.floor]||"stone";const at=lobby.place,on=(x0,z0,x1,z1,w)=>{const ux=x1-x0,uz=z1-z0,k=Math.max(0,Math.min(1,((x-x0)*ux+(z-z0)*uz)/(ux*ux+uz*uz)));return Math.hypot(x-x0-ux*k,z-z0-uz*k)<w/2};
 if(at==="shop")return"wood";if(at==="house")return HOUSE.surface(x);if(at==="bank")return"stone";
 if(at==="home"){const lay=home.items.find(i=>!i.in&&PIECES[i.k]&&PIECES[i.k].lay===0&&(m=>Math.abs(m[0]-x)<=.5&&Math.abs(m[1]-z)<=.5)(midOf(i.k,i.x,i.y,i.r||0)));if(lay)return lay.k==="floor"?"wood":PIECES[lay.k].snd||"stone";return ISLAND.foot(x,z)}
 if(at==="bone")return onBoards(x,z)?"wood":mereAt(x,z)>.07?"water":"dirt";
 if(at==="wild"){if(SHORE.onDeck(x,z))return"wood";if(wetAt(x,z)>.04)return"water";if(mainRoad(x,z))return"stone";if(SHORE.sandy(x,z))return"sand";const zone=zoneAt(x,z)[0];if(trailAt(x,z)<1.2)return zone==="mire"?"wood":"dirt";return zone==="mire"?"mud":zone==="peak"?landY(x,z)>4?"snow":"gravel":zone?"gravel":"grass"}
 if(at==="hub")return Object.values(PLAZAS).some(([a,b,r])=>Math.hypot(x-a,z-b)<r+.2)||WALKS.some(({a,b,w})=>on(a[0],a[1],b[0],b[1],w))||Math.abs(x)<1.5&&z>3||z<CASTLE?"stone":"grass";return"stone"}
// one foot comes down. Yours is clear; everyone else's is further off
function footfall(a){if(!P)return;const me=a===P.m,q=a.position,u=a.userData,o=a.parent&&a.parent!==world&&a.parent.position||{x:0,z:0},x=q.x+o.x,z=q.z+o.z;if(u.air||titled||win)return;if(!me&&Math.hypot(x-P.m.position.x,z-P.m.position.z)>13)return;
 const foe=!me&&playing&&foes.find(f=>f.m===a),pool=q.y<.05&&TRACKS.pool(x,z),k=me&&u.wet>.05||pool?"water":groundAt(x,z,q.y),go=Math.min(1,(u.sp||0)/4.4);if(pool)TRACKS.splash(a,x,z,go);if(!foe||!foe.fly)TRACKS.step(a,x,z,k);if(!foe&&!(pet&&a===pet.m)&&k!=="water")FLECK.step(a,go);
 if(foe&&foe.type==="boss"){SFX.play("paw",{x,z,vol:.8,rate:1.1});return}
 SFX.play("step_"+k,{...(me?{}:{x,z}),vol:me?.42+.4*go:pet&&a===pet.m?.22:foe?.55:.34,rate:foe&&theme.bones?1.35:pet&&a===pet.m?1.6:1,gap:me?0:.07});if(foe&&theme.bones)SFX.play("step_bones",{x,z,vol:.5,gap:.1});
 if(me&&(u.clink=!u.clink)&&["chest","pants","boots"].some(s=>isMetal(gear.worn[s])))SFX.play("armor",{vol:.3+.4*go})}
const isMetal=v=>/iron|crystal|bronze|sword|crossbow|plate|steel/.test(String(v||"")),wearSound=id=>SFX.play(isMetal(id)?"wear_metal":"wear_cloth");
// a blow lands: the sound comes from what was hit, and then from what it was hit with
function struck(f,dmg,style,strong,far){const q=f.m.position,o=f.staged?{}:{x:q.x,z:q.z},v=far?.45:1,down=f.hp<=0,k=f.staged?theme.floor==="keep"?"mask":"hide":theme.bones?"bone":f.spec&&f.spec.skin||"body";
 SFX.play("hit_"+k,{...o,vol:v*(f.type==="boss"?1:.85),gap:.045,rate:f.type==="big"?.82:1});if(style==="magic")SFX.play("zap",{...o,vol:.55*v,gap:.05});else if(style==="range")SFX.play("arrow_hit",{...o,vol:.7*v,gap:.05});if(strong)SFX.play("crit",{...o,vol:.6*v,gap:.08});
 if(down&&f.type!=="boss"&&!f.staged)SFX.play("die_"+({mask:"bone",hide:"body"}[k]||k),{...o,vol:v,gap:.05,delay:.03,rate:f.type==="big"?.75:1})}
// a swing or a shot leaving your hands, or a friend's
function swung(kind,step,o={}){const big=step==="slam"||step==="upper";SFX.play(kind==="fists"?"punch":big?"swing_big":step==="dash"?"swing_dash":"swing",{...o,rate:kind==="fists"&&big?.75:1})}
function loosed(kind,step,o={}){const big=step==="blast"||step==="meteor"||step==="rain";if(kind==="staff")SFX.play(big?"cast_big":"cast",o);else SFX.play(kind==="crossbow"?"crossbow":"loose",{...o,rate:big?.82:1})}
// the place you are in: how it echoes, what goes on under everything, and the odd thing you hear now and then
let hearT=0,oddT=3,owlT=14;const near2=(l,x,z)=>{let b=99;const v=new THREE.Vector3();for(const o of l){if(!o.parent)continue;o.getWorldPosition(v);b=Math.min(b,Math.hypot(v.x-x,v.z-z))}return b};
function soundscape(dt){oddT-=dt;owlT-=dt;if((hearT-=dt)>0||!P||!P.m)return;hearT=.25;const p=P.m.position,odd=(n,far,o)=>{const a=Math.random()*6.283,d=far*(.6+Math.random()*.5);SFX.play(n,{x:p.x+Math.sin(a)*d,z:p.z+Math.cos(a)*d,...o})},some=(a,b)=>{oddT=a+Math.random()*(b-a)};
 SFX.hum("rainfall",WEATHER.hum());if(playing||!lobby){SFX.hum("sea",0);const k=theme.floor;SFX.setRoom(k==="mire"?.2:k==="peak"?.14:.34);SFX.hum("cave",k==="peak"?.15:.5);SFX.hum("wind",k==="peak"?.7:0);SFX.hum("water",k==="mire"?.25:0);SFX.hum("fire",k==="deep"||k==="forge"?.35:0);
  if(oddT<0&&!win){if(k==="mire"){odd(Math.random()<.5?"bubble":"frog",8);some(2,6)}else if(k==="deep"||k==="forge"){odd(Math.random()<.3?"rumble":"crackle",7);some(1.5,6)}else if(k==="peak"){odd("gust",7);some(5,10)}else if(k==="keep"){odd(Math.random()<.5?"creak":"raven",9,{rate:.8});some(5,12)}else{odd("drip",6);some(1.6,6)}}return}
 const at=lobby.place;if(lobby.room){SFX.setRoom(.1);SFX.hum("sea",0);SFX.hum("wind",0);SFX.hum("cave",0);SFX.hum("water",0);SFX.hum("fire",at==="house"?.3*(lobby.warm||0):.12);return}
 const wild=at==="wild",zone=wild?zoneAt(p.x,p.z,3)[0]:null,high=wild?Math.max(0,Math.min(1,(p.y-2)/8)):0,wetness=wild?Math.max(0,1-Math.max(0,pondAt(p.x,p.z)[0]-1)/6):at==="bone"?Math.max(0,1-Math.max(0,Math.hypot((p.x-MERE.x)/MERE.wide,p.z-MERE.z)-5)/5):0,f=fx&&fx.flames?near2(fx.flames,p.x,p.z):99;
 SFX.setRoom(.04);SFX.hum("cave",zone==="deep"?.35:0);const reg=wild?REALM.here():null;SFX.hum("wind",titled?.2:.22+(zone==="peak"?.3:zone==="keep"?.15:reg==="moor"?.14:reg==="west"?.08:0)+high*.4);SFX.hum("sea",wild?SHORE.near(p.x,p.z)*.75:lobby.isle?ISLAND.near(p.x,p.z)*.6:0);SFX.hum("water",Math.max(zone==="mire"?.35:0,wetness*.7,wild?REALM.roar(p.x,p.z):0));SFX.hum("fire",f<5?(1-f/5)*.7:zone==="deep"?.2:0);
 if(owlT<0){owlT=24+Math.random()*34;if(!zone&&(titled||WEATHER.dark()>.4))odd("owl",12)}
 if(oddT<0){if(zone==="mire"){odd(Math.random()<.65?"frog":"bubble",8);some(.8,3)}else if(zone==="keep"){odd(Math.random()<.4?"raven":"creak",10);some(4,10)}else if(zone==="deep"){odd(Math.random()<.35?"rumble":"crackle",8);some(1,5)}else if(zone==="peak"){odd("gust",8);some(4,9)}else if(wild&&SHORE.at(p.x,p.z)<16&&WEATHER.dark()<.5){odd("gull",12);some(4,11)}else if(reg==="moor"&&Math.random()<.6){odd(Math.random()<.5?"raven":"gust",11,{vol:.7});some(4,9)}else if(reg==="west"&&Math.random()<.4){odd(Math.random()<.5?"creak":"flutter",11,{vol:.7});some(3,8)}else if(reg==="south"&&Math.random()<.4){odd(WEATHER.dark()<.5?"gull":"gust",14,{vol:.6});some(3,8)}else if(at==="bone"){odd(Math.random()<.6?"frog":"raven",9);some(2.5,8)}else if(!titled&&WEATHER.dark()<.3){if(!WEATHER.wet())odd("bird",10);some(1.6,6)}else{if(!WEATHER.wet())odd("cricket",8);some(.7,2.6)}}}
