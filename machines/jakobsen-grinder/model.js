/* 3D Jakobsen surface grinder, built from simple shapes at real size in metres. X = operator's right, Y = up, Z = toward the operator.
   The front, table, guards and control boxes follow the machine itself. The oil unit, slides, head drive and cabinet are a general layout. */
function makeMill(host,onPick){ return machineKit(host,onPick,K=>{
const {T,V,C,PI,S,root,parts,G,mv,pivot,part,mesh,box,cyl,hex,ball,ring,rod,tube,thread,label,sign,bolt,gauge,motor,prop,props,drop,show,put,ez,cyc,there,P1,rot,slide,lines,run,at}=K;
const GY=0x8c9493, DK=0x565e60, BR=0x7d7468, SY=1.44, WZ=.1, R=.15, CT=1.0, CZ=.1;
const gSad=mv(), gTab=mv(gSad), gHead=mv();
const poly=(pts,d,c,x,y,z,ry=0,o)=>{const s=new T.Shape();pts.forEach((p,i)=>s[i?'lineTo':'moveTo'](...p));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);if(ry)g.rotateY(ry);return mesh(g,c,x,y,z,o)};

/* ---------- base (hollow at the front, where the oil unit sits), column ---------- */
part('base'); for(const s of[-1,1]){box(.06,.56,1.3,s*.45,.34,-.18,GY,{r:.004}); poly([[0,0],[.1,0],[.1,.42],[0,.1]],.05,GY,s*.4-.05,.08,.485);} box(.96,.04,1.34,0,.05,-.18,DK,{r:.004}); box(.96,.56,.05,0,.34,-.82,GY,{r:.004}); box(.96,.03,1.3,0,.635,-.18,GY,{r:.004}); box(.96,.56,.04,0,.34,-.32,GY,{r:.004});
part('levelbolts'); for(const [x,z] of[[-.53,.36],[.53,.36],[0,-.91]]){box(.11,.03,.11,x*.97,.055,z===-.91?-.89:z,DK,{r:.004});cyl(.04,.016,'y',x,.008,z,C.steel);hex(.02,.03,'y',x,.09,z)}
part('staybolts'); for(const x of[-.38,.38]){box(.09,.03,.11,x,.055,-.89,DK,{r:.004});cyl(.012,.09,'y',x,.06,-.91,C.steel);hex(.022,.024,'y',x,.09,-.91)}
part('frontcover'); box(.62,.5,.02,0,.33,.47,DK,{r:.004}); sign(.26,.07,'#565e60','#cfd4d2',['Jakobsen'],.12,.5,.4815); for(let i=0;i<9;i++)box(.44,.007,.012,0,.17+i*.028,.483,0x2f3537,{r:0,ed:0,rx:.5});
part('column'); box(.56,1.5,.42,0,1.35,-.72,GY,{r:.02}); box(.6,.04,.46,0,2.11,-.72,DK,{r:.006});
part('colways'); for(const s of[-1,1])box(.05,1.1,.05,s*.17,1.5,-.49,C.steel,{r:.002});
part('vertscrew',root,0,1.5,-.5); thread(.02,1.0,'y',0,0,0);
part('vertmotor'); motor(.075,.2,'y',0,2.24,-.62,DK);

/* ---------- saddle and front housing ---------- */
part('crossways'); for(const s of[-1,1])box(.07,.03,.96,s*.3,.665,-.05,C.steel,{r:.002});
part('saddle',gSad); box(1.5,.09,.42,0,.825,.08,DK,{r:.006}); box(.8,.05,.42,0,.72,.08,GY,{r:.004}); box(1.0,.2,.2,0,.8,.42,BR,{r:.01}); box(1.0,.012,.2,0,.904,.42,DK,{r:.003}); box(.16,.02,.07,.17,.918,.45,C.rubber,{r:.004});
part('tableways',gSad); box(1.45,.02,.06,0,.881,.03,C.steel,{r:.001}); { const m=mesh(new T.BoxGeometry(1.45,.036,.036),C.steel,0,.876,.19); m.rotation.x=PI/4; }
part('cylinder',gSad); cyl(.03,1.0,'x',0,.87,.11,C.iron); for(const s of[-1,1])cyl(.036,.03,'x',s*.5,.87,.11,C.steel);
part('cylinder',gTab); cyl(.012,1.86,'x',0,.87,.11,C.chrome,{ed:0}); for(const s of[-1,1])box(.02,.06,.05,s*.92,.9,.11,C.iron,{r:.003});
part('crosscyl',root); cyl(.026,.5,'z',.12,.7,-.05,C.iron); part('crosscyl',gSad); cyl(.01,.3,'z',.12,.7,.26,C.chrome,{ed:0});
part('valve',gSad); box(.24,.09,.12,.1,.84,.4,C.iron,{r:.005});
part('glass',gSad); cyl(.034,.05,'y',.02,.93,.42,C.steel); cyl(.024,.02,'y',.02,.95,.42,0xe8c069,{opacity:.8,transparent:true});
part('crossscrew',gSad,.3,.69,.1); thread(.012,.6,'z',0,0,0);
part('tablewheel',gSad,-.28,.8,.52); cyl(.05,.03,'z',0,0,.012,C.iron); ring(.1,.013,'z',0,0,.05,C.steel); cyl(.09,.006,'z',0,0,.04,0x7a4a3a); cyl(.026,.05,'z',0,0,.045,C.steel); rod(V(-.08,.055,.05),V(-.08,.055,.13),.013,C.steel);
part('rack',gSad,-.28,.892,.29); cyl(.026,.03,'z',0,0,0,C.brass,{n:14}); cyl(.01,.24,'z',0,-.03,.12,C.steel,{ed:0}); part('rack',gTab); box(1.2,.014,.024,0,.924,.29,C.steel,{r:.001});
part('knobs',gSad); for(const x of[.02,.17,.38]){cyl(.042,.05,'z',x,.8,.545,C.steel,{n:32});cyl(.034,.008,'z',x,.8,.574,C.chrome,{n:32})}
part('gearbox',gSad); box(.13,.12,.1,-.02,.69,.53,C.cast,{r:.012}); 
part('microknob',gSad,.085,.69,.55); cyl(.013,.06,'x',0,0,0,C.steel); cyl(.022,.03,'x',.045,0,0,C.chrome,{n:20});
part('downwheel',gSad,-.02,.6,.56); cyl(.056,.03,'z',0,0,.0,C.iron); ring(.095,.013,'z',0,0,.05,C.steel); cyl(.085,.006,'z',0,0,.04,0x7a4a3a); cyl(.026,.05,'z',0,0,.04,C.steel); rod(V(.0,-.09,.05),V(0,-.09,.14),.013,C.steel);
part('crosswheel',gSad,.3,.6,.56); cyl(.018,.08,'z',0,.0,-.01,C.steel); ring(.052,.014,'z',0,0,.06,C.steel); cyl(.046,.02,'z',0,0,.05,C.dark); 
part('crossengage',gSad); cyl(.036,.03,'z',.3,.72,.53,C.iron); cyl(.014,.05,'z',.3,.72,.56,C.steel); rod(V(.3,.72,.58),V(.27,.75,.59),.012,C.steel);
part('sidelever',gSad); rod(V(.52,.74,.4),V(.6,.79,.5),.007,C.steel); ball(.019,.605,.795,.51,C.dark);

/* ---------- table, dogs, guards ---------- */
part('table',gTab); box(1.7,.05,.3,0,.945,.1,GY,{r:.004}); box(1.66,.006,.28,0,.9715,.1,C.iron,{r:.001}); for(const s of[-1,1])box(.42,.06,.42,s*1.05,.92,.1,GY,{r:.006});
part('waycovers',gSad); for(const s of[-1,1])box(.3,.05,.4,s*.88,.83,.09,GY,{r:.006});
part('dogs',gTab); rod(V(-.62,.93,.285),V(.62,.93,.285),.007,C.steel); for(const x of[-.22,.2]){box(.09,.045,.04,x,.93,.295,C.iron,{r:.003});cyl(.008,.02,'z',x-.03,.94,.32,C.chrome)}
part('dirlever',gSad,-.01,.905,.33); box(.02,.06,.014,0,.02,0,C.iron,{r:.003});
part('splash',gTab); const SP=0x8a8378; box(1.9,.006,.52,0,.975,.12,SP,{r:0}); box(1.9,.13,.006,0,1.035,-.14,SP,{r:0}); for(const s of[-1,1]){const q=x=>s*x; poly([[q(.4),.975],[q(.95),.975],[q(1.06),1.3],[q(.98),1.3],[q(.84),1.06],[q(.5),1.03]],.006,SP,0,0,.38);box(.006,.34,.52,s*1.0,1.14,.12,SP,{r:0,rz:-s*.32});box(.18,.3,.006,s*.93,1.13,-.14,SP,{r:0})} box(.86,.05,.006,0,1.0,.38,SP,{r:0});
const g=grinderKit(K,{SY,WZ,R,CT,CZ,CW:.6,CD:.26,CH:.026,gSad,gTab,gHead,gc:BR,amp:.36,up:.2,w:.04,sl:.36,
 sign:z=>{box(.07,.06,.006,-.02,SY-.0,z,DK,{r:.002});cyl(.004,.02,'z',.03,SY,z+.005,C.steel)},arm:v=>{P1('dirlever').rotation.z=v*.35},chuckOn:k=>{if(parts.chucksw)P1('chucksw').rotation.z=-k*1.2}});
part('chuckcable',gTab); tube([[.31,.99,.1],[.45,1.0,.0],[.7,1.0,-.08],[.9,1.04,-.16],[.95,.9,-.3],[.8,.7,-.45],[.55,.6,-.6]],.008,C.rubber);

/* ---------- wheel head ---------- */
part('head',gHead); box(.46,.42,.1,0,SY,-.42,GY,{r:.01}); box(.26,.26,.36,0,SY,-.2,GY,{r:.02}); cyl(.09,.06,'z',0,SY,.0,DK);
part('headgib',gHead); box(.012,.4,.05,.2,SY,-.47,C.brass,{r:.001}); for(const y of[-.14,0,.14])hex(.01,.016,'x',.238,SY+y,-.42);
part('bearings',g.gSpin); for(const z of[-.02,-.24])cyl(.05,.04,'z',0,0,z,C.brass);
part('headmotor',gHead); motor(.115,.26,'z',0,SY,-1.08,DK); cyl(.03,.55,'z',0,SY,-.7,C.steel,{ed:0});
part('pipes',gHead); for(const s of[-1,1]){tube([[s*.035,SY+.17,.08],[s*.045,SY+.36,.02],[s*.06,SY+.62,-.2],[s*.07,SY+.6,-.6]],.026,0xa89c86);cyl(.032,.04,'y',s*.036,SY+.2,.08,C.steel)}
part('nozzle',gHead); tube([[.22,SY+.12,-.1],[.24,SY+.1,.06],[.22,SY-.04,.11]],.01,C.brass); cyl(.012,.04,'y',.22,SY-.06,.11,C.brass); hex(.014,.03,'y',.24,SY+.13,.04,C.brass);
tube([[.22,SY+.12,-.1],[.36,SY+.3,-.4],[.6,1.1,-.6],[.95,.7,-.5]],.011,C.blue);

/* ---------- control boxes ---------- */
const boxAt=(id,x,rz)=>{part(id,gSad);const q=part(id,gSad,x,.62,.52);q.rotation.x=-.35;q.rotation.z=rz;box(.2,.34,.1,0,0,-.05,BR,{r:.01});box(.17,.28,.005,0,0,.0025,C.white,{r:.002});parts[id].shift();return q};
const bt=(g,x,y,c,r=.016)=>{cyl(r+.005,.006,'z',x,y,.008,C.steel);cyl(r,.014,'z',x,y,.012,c)};
const lb=boxAt('leftbox',-.56,.05), rb=boxAt('rightbox',.56,-.05); for(const s of[-1,1]){part(s<0?'leftbox':'rightbox',gSad);box(.1,.16,.12,s*.5,.77,.42,BR,{r:.008})}
part('leftbox',lb); bt(0,-.04,.1,C.green);bt(0,.04,.1,C.dark);bt(0,.04,.02,0xe8a21c);bt(0,-.04,-.07,C.green);
part('rightbox',rb); bt(0,-.04,.1,C.green);bt(0,.04,.1,C.dark);bt(0,-.04,.02,0xe8a21c);bt(0,.04,.02,0xe8a21c);bt(0,-.04,-.07,C.green);
part('speedsw',rb); bt(0,-.04,.1,C.green);bt(0,.04,.1,C.dark); label(.13,.02,(q,w,h)=>{q.fillStyle='#f4f2ea';q.fillRect(0,0,w,h);q.fillStyle='#111';q.font='bold '+h*.8+'px Arial';q.fillText('1400    2800',w*.08,h*.8)},0,.128,.0062);
part('updown',rb); bt(0,-.04,.02,0xe8a21c);bt(0,.04,.02,0xe8a21c);
part('chucksw',lb,-.04,.02,.006); cyl(.024,.02,'z',0,0,.01,C.dark); box(.008,.042,.012,0,0,.024,C.steel,{r:.002});
part('estop',lb,.04,-.07,.006); cyl(.011,.02,'z',0,0,.01,C.dark); cyl(.022,.014,'z',0,0,.025,C.red); part('estop',rb,.04,-.07,.006); cyl(.011,.02,'z',0,0,.01,C.dark); cyl(.024,.014,'z',0,0,.025,C.red);

/* ---------- electrical cabinet, left of the column ---------- */
{ const X=-.62,Z=-.66; part('cabinet'); for(const [w,d,x,z] of[[.4,.02,0,-.16],[.02,.32,-.2,0],[.02,.32,.2,0]])box(w,1.0,d,X+x,1.15,Z+z,GY,{r:.003}); for(const y of[.65,1.65])box(.42,.02,.34,X,y,Z,GY,{r:.003}); box(.36,.9,.01,X,1.15,Z-.14,C.cream,{r:0}); for(let r=0;r<3;r++)for(let k=0;k<4;k++)box(.055,.09,.06,X-.12+k*.08,.86+r*.26,Z-.1,[0x3b4650,0x55626d,0x2f3a44][r],{r:.003,ed:0});
  const [o,i]=pivot(root,X-.2,1.15,Z+.17); parts._cab=[o]; part('cabinet',i); box(.4,.98,.016,X,1.15,Z+.175,GY,{r:.004}); bolt(.08,.08,X+.05,1.4,Z+.1845); part('isolator',i,X+.05,1.15,Z+.185); cyl(.034,.014,'z',0,0,.005,C.yellow); box(.018,.07,.018,0,0,.02,C.red,{r:.004}); }
part('rectifier'); box(.1,.14,.08,-.5,.86,-.76,0x2b5fa8,{r:.004});
part('cables'); tube([[-.5,.72,-.6],[-.55,.55,-.3],[-.58,.5,.2],[-.57,.55,.42]],.014,C.rubber); tube([[-.42,1.5,-.66],[-.3,1.9,-.9],[-.12,1.7,-1.05]],.013,C.rubber); tube([[-.45,.7,-.6],[-.1,.52,-.4],[.35,.5,.1],[.5,.56,.42]],.012,C.rubber);

/* ---------- oil unit behind the front cover: way oil on the left, hydraulic oil on the right ---------- */
part('hydtank'); for(const [w,d,x,z] of[[.72,.01,0,.36],[.72,.01,0,-.24],[.01,.6,-.36,.06],[.01,.6,.36,.06]])box(w,.22,d,x,.19,z,C.cream,{r:.001}); box(.72,.01,.6,0,.085,.06,C.cream,{r:.001}); box(.53,.004,.58,.09,.25,.06,C.oil,{r:0,ed:0,sh:0}); box(.55,.01,.6,.09,.305,.06,C.cast,{r:.002});
part('lubetank'); box(.155,.2,.58,-.275,.19,.06,0xc9a24a,{r:.002}); box(.165,.01,.6,-.275,.305,.06,C.cast,{r:.002});
part('hydsight'); box(.03,.1,.012,.26,.2,.372,C.dark,{r:.002}); box(.014,.07,.004,.26,.2,.38,C.oil,{r:0,ed:0}); part('lubesight'); box(.03,.1,.012,-.28,.2,.372,C.dark,{r:.002}); box(.014,.07,.004,-.28,.2,.38,0xe8c069,{r:0,ed:0});
part('hydfill'); cyl(.026,.03,'y',.27,.325,.26,C.chrome,{n:20}); part('lubefill'); cyl(.022,.03,'y',-.28,.325,.26,C.brass,{n:20});
part('hydmotor'); motor(.08,.17,'y',.2,.44,.02,DK); cyl(.05,.03,'y',.2,.33,.02,C.iron); 
part('suction'); cyl(.04,.08,'y',.2,.14,.02,0xc9b06a,{n:28}); cyl(.012,.14,'y',.2,.24,.02,C.steel,{ed:0});
part('lubepumps'); for(const z of[-.02,.1]){box(.05,.06,.07,-.275,.345,z,C.brass,{r:.003});cyl(.008,.05,'y',-.275,.39,z,C.steel)}
part('relief'); box(.1,.07,.08,-.14,.35,.26,C.iron,{r:.004}); cyl(.01,.03,'z',-.115,.35,.31,C.steel); hex(.013,.014,'z',-.115,.35,.33);
part('gauge'); cyl(.007,.05,'y',-.16,.41,.27,C.brass); gauge(.036,-.16,.46,.285,-.5); part('gaugevalve',root,-.16,.405,.3); cyl(.013,.024,'z',0,0,.0,C.dark);
part('drain'); hex(.015,.025,'z',.05,.11,.375,C.brass);
part('hoses'); const H1=[[-.1,.38,.24],[.1,.52,.24],[.12,.7,.34],[.1,.82,.4]],H2=[[.18,.84,.4],[.24,.66,.3],[.24,.5,.2],[.12,.31,.18]]; for(const q of[H1,H2]){tube(q,.012,C.rubber);for(const e of[q[0],q[3]])ball(.016,...e,C.steel)} lines.up=new T.CatmullRomCurve3(H1.map(p=>V(...p))); lines.back=new T.CatmullRomCurve3(H2.map(p=>V(...p)));
part('lubelines'); [[[-.275,.42,.1],[-.2,.6,.25],[-.05,.86,.4],[.02,.92,.42]],[[.02,.92,.42],[-.1,.89,.3],[-.35,.89,.19]],[[.02,.92,.42],[.1,.888,.2],[.3,.89,.03]],[[-.275,.42,-.02],[-.3,.55,-.05],[-.3,.655,-.1]],[[-.275,.42,-.02],[.0,.58,-.1],[.3,.655,-.1]]].forEach((p,i)=>{tube(p,.0045,C.brass);lines['w'+i]=new T.CatmullRomCurve3(p.map(q=>V(...q)))});

/* ---------- coolant ---------- */
part('coolant'); box(.5,.42,.7,.98,.23,-.5,0x4d5356,{r:.006}); box(.47,.004,.67,.98,.442,-.5,0x9fb7a8,{r:0,ed:0,sh:0}); part('coolpump'); box(.16,.012,.16,.98,.45,-.6,C.steel,{r:.002}); motor(.06,.14,'y',.98,.53,-.6,C.blue);

/* ---------- movement ---------- */
const cab=k=>{parts._cab[0].rotation.y=-k*1.8};
const oilUp=(t,s=.35)=>{run(lines.up,t,5,s);run(lines.back,t,5,s)}, ways=(t,l=[0,1,2,3,4])=>l.forEach(i=>run(lines['w'+i],t,3,.3,.8));
const coverOff=k=>{const c=P1('frontcover');c.position.set(-.75*k,0,.35*Math.min(1,k*2));c.visible=k<.97};
const A=Object.assign(g.A,{
 coveroff(t){coverOff(there(cyc(t,6)))}, inside(t,n,id){coverOff(1);if(n)slide(t*.8,id,n,.05)}, insidepour(t,id){coverOff(1);const a=at(id),p=show('can',a.x,a.y+.05,a.z);p.scale.setScalar(1.7);for(let k=0;k<4;k++){const u=(t*1.6+k/4)%1;drop(a.clone().add(V(0,.09*(1-u*u),0)),1.2)}}, insidedrain(t){coverOff(1);const a=at('drain');show('pan',a.x,0,a.z+.14);for(let k=0;k<6;k++){const u=(t*1.4+k/6)%1;drop(V(a.x,a.y-u*u*.06,a.z+u*.1),1.2)}},
 pressure(t){coverOff(1);oilUp(t);rot('gaugevalve','z',S(t)*.6)}, filterout(t){coverOff(1);const k=there(cyc(t,5));P1('suction').position.set(-.1*k,.12*k,.55*k)},
 hydrun(t){oilUp(t)}, glasspulse(t){g.stroke(t,5);const u=(t/2.5+.5)%1;if(u<.45)for(let k=0;k<3;k++)drop(V(.02+(k-1)*.008,.935+u*.05,.42),1.1);ways(t)}, wayoil(t){oilUp(t,.3);ways(t,[1,2])}, crossoil(t){ways(t,[3,4]);g.zMove(S(t*.6)*.06)},
 tablerun(t){oilUp(t,.5);g.stroke(t,4)}, tablecreep(t){oilUp(t,.2);g.stroke(t,10)}, bleed(t){oilUp(t,.2);g.stroke(t,9,.4)}, crossbleed(t){oilUp(t,.2);g.zMove(S(t*.6)*.08)}, handwheel(t){g.xMove(S(t*.8)*.3)},
 cab(t,n,id){cab(ez(t/1.5));if(n&&t>1.2)slide(t*.7,id,n,.05)}, cabmeter(t){cab(ez(t/1.5));if(t>1.2){const p=show('meter',-.62+S(t)*.06,1.0,-.66);p.visible=true}},
 estop(t){const u=cyc(t,5);g.spin(u<.45?u*60:27+5*(1-Math.exp(-(u-.45)*12)));parts.estop.forEach(q=>q.position.z=.006-(u>.43&&u<.9?.008:0))},

 gib(t){const k=S(t*1.3);P1('headgib').position.y=k*.005;put('hexkey','headgib',V(0,.002,0),k*2)},
 upbtn(t){g.yMove(.1+S(t*.8)*.1)}, slowrun(t){g.spin(t*5)}, fastrun(t){g.spin(t*11)},

 cool(t){for(let k=0;k<8;k++){const u=(t*1.8+k/8)%1;drop(V(.21-u*.12,1.37-u*u*.3,.11),1.1)}g.spin(t*12)}
});

return {A, home:{c:[0,1.0,-.05],d:4.3}, settle:new Set(['inside','insidepour','insidedrain','pressure','filterout','cab','cabmeter']),
 INNER:'tableways crossways crossscrew vertscrew colways cylinder crosscyl valve rack bearings hydtank lubetank hydsight lubesight hydfill lubefill hydmotor suction lubepumps relief gauge gaugevalve drain hoses lubelines headgib rectifier'.split(' '),
 ghost(ids,a){ if(/^(inside|pressure|filterout)/.test(a[0]))return ids.includes('suction')&&a[0]!=='filterout'; if(/^cab(meter)?$/.test(a[0]))return ids.some(i=>'hydmotor'===i); if(g.open(ids,a))return ids.includes('bearings')||ids.includes('headgib'); if(g.ghostNose(ids,a))return true; return null; },
 before:g.before,
 SPOT:Object.assign(g.SPOT,{base:[-.45,.5,.47,'z'],levelbolts:[.53,.11,.36],staybolts:[.38,.105,-.91],frontcover:[-.15,.42,.49,'z'],column:[.28,1.6,-.7,'x'],colways:[.17,1.85,-.465,'z'],vertscrew:[0,1.85,-.478,'z'],vertmotor:[0,2.35,-.62],crossways:[.3,.682,-.35],saddle:[-.4,.912,.42],tableways:[-.6,.895,.03],cylinder:[.8,.885,.11],crosscyl:[.12,.728,-.1],valve:[.18,.887,.4],glass:[.02,.962,.42],crossscrew:[.3,.71,.0],tablewheel:[-.28,.8,.58,'z'],rack:[-.4,.934,.29],knobs:[.17,.8,.58,'z'],gearbox:[-.02,.69,.582,'z'],microknob:[.14,.69,.55,'x'],downwheel:[-.02,.6,.63,'z'],crosswheel:[.3,.6,.63,'z'],crossengage:[.3,.72,.59,'z'],sidelever:[.605,.82,.51],table:[.7,.976,.1],waycovers:[-.88,.856,.2],dogs:[-.22,.955,.3],dirlever:[-.01,.955,.33],splash:[-.7,.98,.05],chuckcable:[.7,1.01,-.08],head:[0,SY+.13,-.2],headgib:[.247,SY,-.42,'x'],bearings:[0,SY+.05,-.02],headmotor:[0,SY+.12,-1.08],pipes:[.05,SY+.4,0],nozzle:[.24,SY+.15,.04],leftbox:[-.56,.74,.5,'z'],rightbox:[.56,.74,.5,'z'],cabinet:[-.7,1.3,-.47,'z'],isolator:[-.57,1.15,-.455,'z'],rectifier:[-.5,.93,-.76],cables:[-.58,.52,.2],hydtank:[.12,.31,.2],lubetank:[-.275,.31,.18],hydsight:[.26,.2,.385,'z'],lubesight:[-.28,.2,.385,'z'],hydfill:[.27,.34,.26],lubefill:[-.28,.34,.26],hydmotor:[.2,.53,.02],suction:[.2,.18,.02],lubepumps:[-.275,.415,.1],relief:[-.115,.35,.337,'z'],gauge:[-.16,.46,.3,'z'],gaugevalve:[-.16,.405,.312,'z'],drain:[.05,.11,.39,'z'],hoses:[.12,.68,.33],lubelines:[-.12,.75,.33],coolant:[1.05,.445,-.4],coolpump:[.98,.6,-.6]}),
 DVIEW:{frontcover:'F',levelbolts:'FR',staybolts:'B',colways:'F',vertscrew:'F',vertmotor:'FR',glass:'RT',knobs:'F',gearbox:'F',microknob:'FR',downwheel:'F',crosswheel:'F',crossengage:'F',tablewheel:'F',dogs:'F',dirlever:'F',head:'R',headgib:'R',headmotor:'RR',pipes:'F',leftbox:'F',rightbox:'F',speedsw:'F',updown:'F',chucksw:'F',estop:'F',cabinet:'FL',isolator:'F',rectifier:'F',hydtank:'F',lubetank:'F',hydsight:'F',lubesight:'F',hydfill:'F',lubefill:'F',hydmotor:'F',suction:'F',lubepumps:'F',relief:'F',gauge:'F',gaugevalve:'F',drain:'F',hoses:'F',lubelines:'F',coolant:'R',coolpump:'R',chuck:'T',wheel:'F',nut:'F',flange:'F',weights:'F',taper:'F',guard:'F',guarddoor:'F',spindle:'F',sidelever:'FR',column:'R',crosscyl:'R',crossscrew:'R',crossways:'FL',tableways:'FL',cables:'FL'}};
}); }
