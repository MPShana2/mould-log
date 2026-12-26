/* 3D reach truck, built from simple shapes at real size in metres. The forks point to -X, the operator's end is +X, Y = up.
   Z = toward the side the seat faces. Shape and colours follow the truck itself. The battery, wheels under the body and the
   charger and water kit are a general layout. */
function makeMill(host,onPick){ return machineKit(host,onPick,K=>{
const {T,V,C,PI,S,root,parts,G,mv,pivot,part,mesh,box,cyl,hex,ball,ring,rod,tube,label,sign,prop,drop,at,put,show,N,ez,cyc,there,P1,rot,slide,props,lines,run}=K;
const RED=0xd6281d, BK=0x24272b, GR=0x3a3f45, PU=0xc58a4a, YE=0xffc81a, flat={r:0,ed:0,sh:0};
const gReach=mv(), gIn=mv(gReach), gCar=mv(gIn), gTilt=mv(gCar,-.27,.3,0), gSide=mv(gTilt,.27,-.3,0);

/* ---------- frame, legs, wheels ---------- */
part('legs'); for(const s of[-1,1]){box(1.05,.17,.15,-.3,.2,s*.53,RED,{r:.01});box(.3,.2,.2,-.7,.22,s*.53,RED,{r:.02})}
for(const s of[-1,1]){part('loadwheels',root,-.7,.14,s*.53);cyl(.14,.11,'z',0,0,0,PU,{n:40});cyl(.09,.115,'z',0,0,0,C.steel,{n:28});cyl(.03,.125,'z',0,0,0,C.dark)}
part('body'); box(.8,.24,1.24,.57,.2,0,RED,{r:.012}); for(const s of[-1,1])box(.56,.78,.05,.7,.7,s*.6,RED,{r:.012});
box(.05,.5,1.2,.44,.55,0,RED,{r:.004}); box(.03,.1,1.2,.965,.37,0,RED,{r:.004});
sign(.42,.09,'#d6281d','#ffd21a',['ENFORCER'],.7,.86,.6262); sign(.1,.08,'#d6281d','#ffffff',['16'],.88,1.0,.6262); sign(.42,.075,'#d6281d','#ffd21a',['ENFORCER'],.9812,.2,-.05,PI/2);
part('step'); box(.42,.012,.6,.72,.326,.28,C.rubber,{r:0});
part('drivewheel',root,.78,.16,.22); cyl(.16,.1,'z',0,0,0,PU,{n:40}); cyl(.1,.104,'z',0,0,0,C.steel,{n:24}); part('caster',root,.8,.09,-.35); cyl(.09,.07,'z',0,0,0,PU,{n:30}); cyl(.05,.074,'z',0,0,0,C.steel);
part('drivemotor'); cyl(.1,.26,'y',.78,.47,.3-.62,GR); 

/* ---------- operator's area ---------- */
part('seatbox'); box(.5,.42,.56,.71,.53,-.29,BK,{r:.02}); for(const z of[-.42,-.16])for(let i=0;i<5;i++)box(.004,.09,.008,.9625,.52+(i%2)*.01,z+i*.018,0x0c0e10,flat);
part('seat'); box(.44,.05,.42,.71,.79,-.24,C.rubber,{r:.01}); box(.44,.1,.44,.71,.87,-.22,GR,{r:.03}); { const b=box(.42,.5,.1,.71,1.14,-.47,GR,{r:.04}); b.rotation.x=-.16; const h=box(.26,.14,.08,.71,1.42,-.52,GR,{r:.03}); h.rotation.x=-.16; }
part('belt'); box(.03,.09,.035,.94,.93,-.3,C.dark,{r:.004}); box(.032,.025,.03,.94,.985,-.3,C.red,{r:.004}); part('beltstrap'); tube([[.49,.92,-.34],[.56,1.0,-.12],[.71,1.02,-.06],[.86,1.0,-.12],[.94,.96,-.28]],.013,0x101214);
part('dash'); box(.1,.36,1.14,.43,.92,0,BK,{r:.02}); box(.24,.3,.3,.56,.93,.43,BK,{r:.03}); { const g=mesh(new T.BoxGeometry(.01,.2,.5),0xbfd6e6,.4,1.2,-.05,{opacity:.35}); g.rotation.z=.2; }
part('display'); { const q=label(.13,.09,(g,w,h)=>{g.fillStyle='#0c1a14';g.fillRect(0,0,w,h);g.fillStyle='#8dff5a';g.font='bold '+h*.2+'px monospace';g.fillText('00421.5 h',w*.1,h*.28);for(let i=0;i<10;i++){g.fillStyle=i<8?'#46d36b':'#2a4034';g.fillRect(w*(.1+i*.08),h*.45,w*.06,h*.36)}},.6,1.084,.42,0,-PI/2); q.rotation.set(-PI/2,0,PI/2); box(.12,.012,.16,.6,1.076,.42,C.dark,{r:.003}); }
part('key',root,.51,1.085,.52); cyl(.014,.012,'y',0,0,0,C.steel); box(.006,.03,.02,0,.02,0,C.chrome,{r:.001});
part('estop',root,.43,1.105,.02); cyl(.024,.01,'y',0,0,0,C.yellow); cyl(.01,.03,'y',0,.012,0,C.dark); cyl(.024,.016,'y',0,.03,0,C.red);
part('levers',root,.6,1.08,.26); cyl(.06,.05,'y',0,-.02,0,BK); cyl(.035,.05,'y',0,.02,0,C.rubber,{r2:.018}); rod(V(0,.03,0),V(0,.12,0),.008,C.dark); box(.024,.07,.024,0,.15,0,C.dark,{r:.006});
part('horn',root,.66,1.09,.36); cyl(.014,.012,'y',0,0,0,C.steel); cyl(.011,.014,'y',0,.006,0,C.yellow);
part('steer',root,.76,.98,.5); cyl(.02,.1,'y',0,-.02,0,C.dark); cyl(.09,.022,'y',0,.04,0,C.rubber,{n:40}); cyl(.016,.05,'y',.055,.075,0,C.dark);
part('pedals'); for(const [z,c] of[[.44,C.rubber],[.28,C.rubber]]){const b=box(.1,.014,.09,.56,.36,z,c,{r:.003});b.rotation.z=-.4}
part('plate'); label(.24,.15,(g,w,h)=>{g.fillStyle='#15181a';g.fillRect(0,0,w,h);g.fillStyle='#d6281d';g.font='bold '+h*.15+'px Arial';g.fillText('LOAD',w*.06,h*.18);g.strokeStyle='#dfe3e6';g.lineWidth=2;for(let r=0;r<5;r++)for(let c=0;c<4;c++)g.strokeRect(w*(.06+c*.225),h*(.28+r*.13),w*.2,h*.1)},.4705,.47,.3,PI/2); box(.004,.16,.25,.466,.47,.3,C.steel,{r:0});

/* ---------- overhead guard ---------- */
part('guard'); { for(const z of[-.57,.57])box(.8,.07,.05,.58,2.13,z,RED,{r:.015}); for(const x of[.19,.97])box(.05,.07,1.18,x,2.13,0,RED,{r:.015}); for(let i=0;i<7;i++){const b=box(.02,.05,1.1,.28+i*.1,2.13,0,RED,{r:.002});b.rotation.z=.4} }
part('guardposts'); box(.11,1.05,.05,.84,1.58,.59,RED,{r:.01}); box(.08,1.05,.05,.4,1.6,-.58,BK,{r:.01}); box(.05,1.05,.05,.42,1.6,.58,BK,{r:.01}); box(.08,1.05,.05,.88,1.6,-.58,RED,{r:.01});
part('handle'); tube([[.93,1.25,.6],[.985,1.3,.6],[.985,1.7,.6],[.93,1.75,.6]],.014,RED);
part('wrap'); for(const [x,z] of[[.84,.625],[.88,-.615]]){const m=mesh(new T.BoxGeometry(.13,.5,.02),0xf4f6f7,x,1.75,z,{opacity:.55,ed:0});m.rotation.z=.06}
part('beacon'); cyl(.035,.06,'y',.3,2.2,.35,0xff8a1a); cyl(.04,.015,'y',.3,2.168,.35,C.dark); part('lamp'); box(.05,.07,.12,.17,2.05,.45,C.dark,{r:.01}); box(.006,.055,.1,.143,2.05,.45,0xfff2c0,{r:.002,ed:0});
part('mirror'); box(.02,.13,.2,.93,1.98,.42,C.dark,{r:.01}); box(.004,.11,.18,.9425,1.98,.42,0xcfe0ea,{r:.004,ed:0});

/* ---------- battery ---------- */
part('battery'); box(.32,.6,1.0,.235,.62,0,0x4a5157,{r:.006}); 
part('cells'); for(let i=0;i<4;i++)for(let k=0;k<6;k++)box(.07,.02,.15,.12+i*.077,.925,-.4+k*.16,0x2b3035,{r:.003});
part('caps'); const cp=(i,k)=>V(.12+i*.077,.95,-.4+k*.16); for(let i=0;i<4;i++)for(let k=0;k<6;k++){const p=cp(i,k);cyl(.018,.028,'y',p.x,p.y,p.z,YE,{n:20})}
{ const p=[]; for(let i=0;i<4;i++)for(let k=0;k<6;k++){const q=cp(i,i%2?k:5-k);p.push([q.x,.972,q.z])} const r=[[.03,.99,.5],[.04,.98,.44],...p.slice().sort(()=>0)]; const inn=[[.06,.93,.62],[.08,.985,.5],...p]; part('waterhose'); tube(inn,.0065,0x8fb4c8); lines.fill=new T.CatmullRomCurve3(inn.map(q=>V(...q))); }
part('indicator'); cyl(.02,.07,'z',.066,.955,.565,0xdff1fb,{opacity:.6}); part('balls',root,.066,.955,.565); for(let i=0;i<3;i++)ball(.007,S(i*2.1)*.009,Math.cos(i*2.1)*.009,(i-1)*.017,C.red);
part('coupler'); cyl(.013,.05,'z',.058,.925,.645,C.dark); cyl(.017,.014,'z',.057,.92,.67,C.steel);
part('batplug'); box(.09,.06,.05,.3,.99,.4,C.red,{r:.006}); tube([[.3,.99,.42],[.33,1.0,.48],[.36,.95,.5]],.011,C.dark); part('batleads'); tube([[.3,.99,.37],[.22,1.01,.2],[.16,.96,.05]],.011,C.red); tube([[.32,.99,.37],[.32,1.0,.1],[.3,.96,-.2]],.011,C.dark);
const [bo,bi]=pivot(root,.4,1.02,0); part('batcover',bi); box(.35,.022,1.12,.225,1.03,0,BK,{r:.006}); part('batside'); for(const s of[-1,1])box(.33,.66,.014,.235,.64,s*.52,BK,{r:.004});

/* ---------- mast ---------- */
part('reachbase',gReach); box(.3,.12,.86,-.13,.22,0,BK,{r:.006}); for(const s of[-1,1])for(const x of[-.22,-.04])cyl(.045,.05,'z',x,.22,s*.45,C.steel); part('reachcyl'); cyl(.025,.42,'x',.1,.16,-.2,C.steel); part('reachcyl',gReach); cyl(.014,.44,'x',.06,.16,-.2,C.chrome);
part('mast',gReach); for(const s of[-1,1]){box(.13,2.85,.05,-.13,1.6,s*.36,BK,{r:.004});box(.05,2.85,.04,-.17,1.6,s*.315,BK,{r:.002})} for(const y of[2.95,1.35])box(.06,.12,.76,-.05,y,0,BK,{r:.006}); sign(.06,.5,'#24272b','#ffd21a',['E','N','F','O','R','C','E','R'],-.13,1.75,.3862);
part('mastguard',gReach); box(.012,.9,.62,.02,2.0,0,0x9fb4bf,{opacity:.28,r:0});
part('liftcyls',gReach); for(const s of[-1,1]){cyl(.03,1.7,'y',-.05,1.1,s*.27,GR);} part('liftcyls',gIn); for(const s of[-1,1])cyl(.018,1.75,'y',-.05,1.85,s*.27,C.chrome);
part('mastin',gIn); for(const s of[-1,1])box(.1,2.75,.04,-.15,1.6,s*.265,GR,{r:.003}); for(const y of[2.92,.4])box(.05,.1,.5,-.12,y,0,GR,{r:.004}); cyl(.028,1.2,'y',-.12,1.0,0,GR);
part('chains',gIn); for(const s of[-1,1]){box(.012,2.35,.03,-.2,1.75,s*.12,C.steel,{r:0});for(let i=0;i<46;i++)box(.018,.02,.036,-.2,.62+i*.05,s*.12,0x7c8388,{r:0,ed:0});cyl(.055,.035,'z',-.17,2.9,s*.12,C.iron)}
part('hoses',gIn); for(const z of[-.05,-.02,.02,.05])tube([[-.21,.55,z],[-.215,1.6,z],[-.2,2.8,z],[-.14,2.9,z],[-.1,2.6,z],[-.09,1.4,z]],.008,C.rubber);

/* ---------- carriage and forks ---------- */
part('carriage',gCar); box(.04,.4,.5,-.24,.42,0,GR,{r:.004}); part('tiltcyls',gCar); for(const s of[-1,1])cyl(.02,.1,'x',-.24,.2,s*.18,C.steel);
part('sideshift',gSide); for(const y of[.55,.17])box(.05,.07,.74,-.285,y,0,BK,{r:.005});
part('backrest',gSide); for(const z of[-.36,-.18,0,.18,.36])box(.02,.62,.025,-.285,.88,z,BK,{r:.003}); box(.025,.03,.75,-.285,1.19,0,BK,{r:.003});
part('forks',gSide); for(const s of[-1,1]){const z=s*.2;box(.035,.56,.1,-.33,.34,z,GR,{r:.004});const g=new T.Shape();[[0,.095],[0,.045],[-1.07,.045],[-1.07,.055],[-.2,.09]].forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));const e=new T.ExtrudeGeometry(g,{depth:.1,bevelEnabled:false});e.translate(-.313,.0,z-.05);mesh(e,GR)}
part('heels',gSide); for(const s of[-1,1])box(.05,.055,.104,-.34,.075,s*.2,GR,{r:.008}); part('forkpins',gSide); for(const s of[-1,1]){cyl(.012,.05,'y',-.31,.61,s*.2,C.chrome);ball(.015,-.31,.64,s*.2,C.dark)}

/* ---------- things that stand beside the truck, shown only when a line needs them ---------- */
part('charger'); box(.36,.7,.3,1.0,.45,1.15,0x5a6570,{r:.015}); box(.4,.1,.34,1.0,.06,1.15,C.dark,{r:.01}); label(.22,.12,(g,w,h)=>{g.fillStyle='#10201a';g.fillRect(0,0,w,h);g.fillStyle='#8dff5a';g.font='bold '+h*.4+'px monospace';g.fillText('48 V',w*.2,h*.62)},.815,.64,1.15,-PI/2); part('chargelamp'); cyl(.018,.012,'x',.814,.5,1.15,C.green);
part('chargelead'); tube([[.82,.35,1.15],[.55,.1,1.05],[.35,.4,.85],[.28,.95,.62],[.29,1.02,.5]],.013,C.dark); box(.09,.06,.05,.29,1.02,.47,0x33383c,{r:.006});
part('watertank'); box(.34,.46,.3,.95,.28,1.15,0xe8eef2,{r:.03,opacity:.75}); box(.3,.26,.26,.95,.19,1.15,0x7fb6d6,flat); cyl(.05,.03,'y',.95,.525,1.15,C.blue); sign(.2,.1,'#ffffff','#1f5f96',['BATTERY','WATER'],.779,.36,1.15,-PI/2);
part('gun',root,.056,.915,.7); cyl(.016,.05,'z',0,0,0,C.steel); cyl(.02,.12,'z',0,0,.08,0x2f7fb8); { const b=box(.028,.12,.035,0,-.07,.12,C.dark,{r:.006}); b.rotation.x=-.3; } box(.012,.07,.012,0,-.045,.075,C.red,{r:.002});
part('gunhose'); const gh=[[.056,.8,.84],[.1,.45,.95],[.4,.08,1.1],[.75,.1,1.12],[.84,.2,1.12]]; tube(gh,.01,C.blue);
const zoneM=[], EXTRA=['charger','chargelamp','chargelead','watertank','gun','gunhose'];

/* ---------- extra tools ---------- */
prop('zone',()=>{const m=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:0xe02a1a,transparent:true,opacity:.35,depthWrite:false}));m.rotation.x=-PI/2;zoneM.push(m)});

prop('book',()=>{box(.2,.012,.28,0,0,0,0x2f6fb0,{r:.004});box(.18,.004,.26,0,.008,0,0xffffff,{r:0});for(let i=0;i<7;i++)box(.13,.002,.008,.01,.011,-.09+i*.03,0x33414c,flat)});
prop('tag',()=>{box(.09,.15,.004,0,-.09,0,C.red,{r:.006});sign(.08,.06,'#ffffff','#c9202a',['OUT OF','SERVICE'],0,-.09,.0025);rod(V(0,-.02,0),V(0,.03,0),.002,C.dark)});
prop('puddle',()=>{const m=mesh(new T.CircleGeometry(.12,30),0x3a2c10,0,.004,0,{ed:0,sh:0,roughness:.1});m.rotation.x=-PI/2});
prop('waves',()=>{for(let i=0;i<3;i++){const m=new T.Mesh(new T.TorusGeometry(.07+i*.05,.004,6,30,PI*.7),new T.MeshBasicMaterial({color:0xffb000,transparent:true,opacity:.85}));m.rotation.z=PI*.15;m.position.y=.02*i;zoneM.push([m,'waves'])}});
prop('noflame',()=>{ring(.09,.012,'z',0,0,0,C.red);const b=box(.17,.018,.006,0,0,0,C.red,{r:0});b.rotation.z=-.78;cyl(.0005,.09,'y',0,.0,-.004,0xff8a1a,{r2:.0005,n:12});ball(.028,0,-.015,-.004,0xff8a1a)});
zoneM.forEach(m=>Array.isArray(m)?props[m[1]].add(m[0]):props.zone.add(m));

/* ---------- movement ---------- */
const reach=k=>{gReach.position.x=-k*.5}, lift=h=>{gIn.position.y=Math.max(0,h-.9)*.6;gCar.position.y=h-gIn.position.y}, tilt=a=>{gTilt.rotation.z=a}, shift=k=>{gSide.position.z=k*.09}, cover=k=>{bo.rotation.z=-k*1.45};
const up=(t,p)=>(1-Math.cos(t*(p||.9)))/2, roll=v=>{parts.loadwheels.forEach(g=>g.rotation.z=v/.14);rot('drivewheel','z',v/.16);rot('caster','z',v/.09)};
const open=()=>{cover(1)}, plugOff=k=>{const p=P1('batplug');p.position.set(-.06*k,.07*k,.14*k)};
const balls=a=>{P1('balls').rotation.z=a};
const A={
 raise(t){lift(up(t)*1.2)}, reachout(t){reach(up(t))}, tilting(t){lift(.15);tilt(S(t*1.1)*.07)}, shifting(t){lift(.12);shift(S(t*1.2))},
 lever(t){P1('levers').rotation.x=S(t*1.6)*.25;P1('levers').rotation.z=S(t*.8)*.2}, pedal(t){parts.pedals[0].children[0].rotation.z=-.4+there(cyc(t,3))*.18},
 keyturn(t){P1('key').rotation.y=-there(cyc(t,4))*1.2}, keyout(t){P1('key').position.y=1.085+ez(cyc(t,3.5)*2)*.16},
 estoptest(t){P1('estop').position.y=1.105-there(cyc(t,3.5))*.012}, honk(t){P1('horn').position.y=1.09-(cyc(t,1.6)<.4?.006:0);if(cyc(t,1.6)<.6)show('waves',.66,1.16,.36).scale.setScalar(1+cyc(t,1.6)*.6)},
 flash(t){P1('beacon').scale.setScalar(1+.18*Math.max(0,S(t*6)))}, buckle(t){const k=there(cyc(t,5));P1('beltstrap').visible=k>.25;P1('belt').scale.setScalar(1+.12*k)},
 drivetest(t){const u=t%8,x=u<4?ez(u/4)*.35:.35-ez((u-4)/4)*.35;root.position.x=-x;lift(.15);roll(x)}, steering(t){const a=S(t*1.1);rot('steer','y',a*2);P1('drivewheel').rotation.y=a*.7},
 look(t,id){slide(t*.5,id,'torch',.16)}, leak(t){show('puddle',.1,0,.1).scale.setScalar(.6+.4*up(t));slide(t*.5,'reachbase','torch',.2)}, wheelturn(t){roll(S(t*.8)*.35)},
 heel(t){const p=show('torch',-.345,.13,.2+S(t*.7)*.02);p.rotation.z=.5;lift(.25)}, wrapoff(t){const k=ez(cyc(t,3.5)*1.6);parts.wrap[0].position.set(.1*k,-.4*k,.3*k)},
 zone(t){lift(1.1);const p=show('zone',-.75,.006,0);p.scale.set(.75,1,.62);p.visible=cyc(t,1.2)<.75}, book(t){const p=show('book',.72,1.2,.2);p.rotation.z=.9;p.scale.setScalar(1.2)},
 tagon(t){const k=ez(cyc(t,3.5)*2);const p=show('tag',.875,1.03+.12*(1-k),.5);p.rotation.y=PI/2;p.scale.setScalar(1.25);rot('key','y',0);P1('key').visible=k<.3},
 parking(t){const k=ez((t%6)/2.4);reach(1-k);lift(.5*(1-k));tilt(.05*(1-k))},
 batopen(t){cover(there(cyc(t,5)))}, bat(t,n,id){open();if(n)slide(t*.7,id,n,.05)}, unplug(t){open();plugOff(there(cyc(t,5)))}, noflame(t){open();show('noflame',.2,1.32,.25)},
 plugin(t){open();plugOff(1);const k=1-ez(cyc(t,4)*1.7);P1('chargelead').position.set(.0,.05*k,.22*k)}, charging(t){open();plugOff(1);P1('chargelead').position.z=.0;P1('chargelamp').scale.setScalar(1+.3*Math.max(0,S(t*3)));for(let k=0;k<5;k++){const u=(t*.4+k/5)%1;drop(V(.12+(k%4)*.077,.98+u*.22,-.4+k*.16),.7*(1-u))}},
 chargeoff(t){open();plugOff(1)}, chargedone(t){open();plugOff(1);const k=ez(cyc(t,4)*1.7);P1('chargelead').position.set(0,.05*k,.22*k)}, coupleon(t){open();const k=1-ez(cyc(t,3.5)*1.8);P1('gun').position.z=.7+.12*k;P1('gunhose').position.z=.12*k},
 filling(t){open();const u=t%12,w=u<8?u*7:56+7*2*(1-Math.exp(-(u-8)/2*2)); balls(w); if(u<9){run(lines.fill,t,16,.09,.75)}}, coupleoff(t){open();const k=ez(cyc(t,3.5)*1.8);P1('gun').position.z=.7+.12*k;P1('gunhose').position.z=.12*k},
 spill(t){open();show('puddle',-.15,0,.75);for(let k=0;k<4;k++){const u=(t*.8+k/4)%1;drop(V(.06,.9-u*u*.88,.6+u*.05),1)}}, wipebat(t){open();slide(t,'cells','rag',.1)}, sweep(t,id){slide(t,id,'brush',.12)}
};
return {A, home:{c:[-.1,1.15,0],d:6.6}, settle:new Set(['bat','charging','filling','parking']),
 INNER:['drivewheel','caster','drivemotor'],
 ghost(ids,a){ if(ids.length&&ids.every(i=>['drivewheel','caster'].includes(i)))return null; return false; },
 before(t,on,an){ root.position.x=0; EXTRA.forEach(i=>parts[i].forEach(g=>g.visible=on.has(i))); if(on.has('charger'))P1('chargelamp').visible=true; P1('beltstrap').visible=on.has('belt')||on.has('beltstrap'); if(['battery','cells','caps','waterhose','indicator','coupler','batplug','batleads'].some(i=>on.has(i)))open(); if(!on.has('wrap'))P1('wrap').visible=false; if(on.has('gun'))P1('gunhose').visible=true; },
 DIR:{FL:[-.75,.36,.85],FR:[.8,.42,.85],F:[0,.2,1],L:[-1,.28,.3],R:[1,.4,.12],RT:[.45,.95,.7],BT:[-.35,.8,.95],LO:[-.7,.12,.8],RB:[1,.75,.35],RC:[.9,.8,-.28]},
 SPOT:{legs:[-.4,.29,.53],loadwheels:[-.7,.2,.64,'z'],body:[.7,.7,.63,'z'],step:[.72,.34,.3],drivewheel:[.78,.32,.22],caster:[.8,.18,-.35],seatbox:[.965,.6,-.3,'x'],seat:[.71,.93,-.15],belt:[.94,1.0,-.3],dash:[.44,1.11,-.3],display:[.6,1.09,.42],key:[.51,1.13,.52],estop:[.43,1.15,.02],levers:[.6,1.27,.26],horn:[.66,1.105,.36],steer:[.76,1.04,.5],pedals:[.56,.38,.44],plate:[.475,.47,.3,'x'],guard:[.6,2.17,0],guardposts:[.84,1.6,.62,'z'],handle:[.985,1.5,.6],wrap:[.84,1.8,.64,'z'],beacon:[.3,2.23,.35],lamp:[.14,2.05,.45,'-x'],mirror:[.945,1.98,.42,'x'],battery:[.235,.7,.505,'z'],cells:[.2,.938,-.1],caps:[.2,.966,.08],waterhose:[.12,.98,.4],indicator:[.066,.98,.565],coupler:[.058,.925,.68,'z'],batplug:[.3,1.03,.4],batleads:[.2,1.0,.15],batcover:[.225,1.045,.2],batside:[.235,.7,.53,'z'],reachbase:[-.13,.29,.3],reachcyl:[.05,.18,-.2],mast:[-.13,1.9,.39,'z'],mastguard:[.03,2.2,.2],liftcyls:[-.05,1.2,.3],mastin:[-.15,1.4,.29],chains:[-.21,1.5,.12,'-x'],hoses:[-.215,1.7,.02,'-x'],carriage:[-.26,.6,.2],tiltcyls:[-.27,.2,.18],sideshift:[-.31,.56,.36],backrest:[-.3,1.1,.3],forks:[-.8,.09,.2],heels:[-.35,.11,.2],forkpins:[-.31,.655,.2],charger:[1.0,.81,1.15],chargelamp:[.808,.5,1.15,'-x'],chargelead:[.35,.5,.8],watertank:[.95,.54,1.15],gun:[.056,.94,.8],gunhose:[.4,.1,1.1]},
 DVIEW:{seat:'RB',belt:'RB',seatbox:'R',display:'RC',key:'RC',estop:'RC',levers:'RC',horn:'RC',steer:'RC',pedals:'RC',plate:'R',dash:'RC',mirror:'R',step:'RB',battery:'BT',cells:'BT',caps:'BT',waterhose:'BT',indicator:'BT',coupler:'BT',batplug:'BT',batleads:'BT',forks:'FL',heels:'FL',forkpins:'FL',chains:'FL',hoses:'FL',backrest:'FL',carriage:'FL',sideshift:'FL',mast:'FL',mastin:'FL',loadwheels:'FL',legs:'FL',gun:'BT',lamp:'FL'}};
}); }
