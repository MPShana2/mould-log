/* 3D die-sinking EDM, built from simple shapes at real size in metres. X = operator's right, Y = up, Z = toward the operator.
   The tank, post, console and hand control follow the machine itself. The head, slides, oil unit and cabinet insides are a general layout. */
function makeMill(host,onPick){ return machineKit(host,onPick,K=>{
const {T,V,C,PI,S,root,parts,G,mv,pivot,part,mesh,box,cyl,hex,ball,ring,rod,tube,thread,label,sign,bolt,gauge,lever,motor,props,prop,drop,at,nrm,put,show,N,ez,cyc,there,P1,rot,slide,qx,qBack,indic,lines}=K;
const BL=0x2f7fc4, GY=0xd9d6cc, TK=0x8d9498, flat={r:0,ed:0,sh:0};
const gY=mv(), gX=mv(gY), gZ=mv(gX);

/* ---------- base, slides, column, head ---------- */
part('base'); box(1.5,.46,1.05,-.05,.33,.1,GY,{r:.012}); box(1.5,.5,1.15,-.05,.31,-1.02,GY,{r:.012}); box(1.3,.07,2.0,-.05,.065,-.45,C.dark,{r:.004});
part('levelbolts'); for(const [x,z] of[[-.72,.52],[.62,.52],[-.72,-1.5],[.62,-1.5]]){cyl(.045,.016,'y',x,.008,z,C.steel);cyl(.013,.1,'y',x,.06,z,C.steel,{ed:0});hex(.024,.02,'y',x,.1,z)}
part('xyways'); for(const s of[-1,1])box(.05,.045,1.0,-.05+s*.42,.582,-1.03,C.steel,{r:.002});
part('xyways',gY); for(const s of[-1,1])box(1.1,.04,.045,-.05,.72,-1.03+s*.26,C.steel,{r:.002});
part('xyscrews'); thread(.018,.95,'z',-.05,.585,-1.03);
part('xyscrews',gY); thread(.018,1.0,'x',-.05,.72,-1.03);
part('saddle',gY); box(1.12,.07,.72,-.05,.655,-1.03,GY,{r:.008});
part('column',gX); box(.62,1.72,.5,-.05,1.61,-1.05,GY,{r:.02}); box(.66,.05,.56,-.05,.765,-1.05,GY,{r:.006});
part('head',gX); box(.44,.66,.76,-.05,1.93,-.42,GY,{r:.02}); sign(.3,.06,'#d9d6cc','#2f7fc4',['STRATHCLYDE'],.1705,2.05,-.42,PI/2); box(.012,.56,.18,-.05,1.93,-.036,C.dark,{r:.001});
part('ramways',gX); for(const s of[-1,1])box(.03,.62,.03,-.05+s*.075,1.93,-.03,C.steel,{r:.002});
part('zscrew',gX,-.05,1.98,-.12); thread(.016,.62,'y',0,0,0);
part('zbelt',gX); cyl(.05,.022,'y',-.05,2.31,-.12,C.iron,{n:24}); cyl(.034,.022,'y',-.05,2.31,-.4,C.iron,{n:24}); for(const s of[-1,1])box(.004,.018,.28,-.05+s*.043,2.31,-.26,C.rubber,flat);
part('zmotor',gX); motor(.07,.2,'y',-.05,2.17,-.4); cyl(.074,.05,'y',-.05,2.05,-.4,C.dark);
part('beltcover',gX); box(.16,.07,.46,-.05,2.32,-.27,C.dark,{r:.01,opacity:.55,transparent:true});
part('ram',gZ); box(.2,1.0,.13,-.05,1.66,.05,C.cast,{r:.008}); box(.21,.03,.14,-.05,1.17,.05,C.steel,{r:.003});
part('insul',gZ); box(.2,.024,.15,-.05,1.142,.05,0xc9a24a,{r:.002});
part('chuck',gZ); box(.13,.05,.12,-.05,1.105,.05,C.iron,{r:.005}); cyl(.032,.06,'y',-.05,1.055,.05,C.steel); hex(.009,.014,'z',-.05,1.06,.088);
part('electrode',gZ); cyl(.012,.05,'y',-.05,1.01,.05,C.steel); box(.07,.16,.06,-.05,.905,.05,C.copper,{r:.002});

/* ---------- work tank ---------- */
const X0=-.74,X1=.62,Z0=-.36,Z1=.6,Y0=.58,Y1=1.14;
part('tank'); box(X1-X0,.02,Z1-Z0,(X0+X1)/2,Y0,(Z0+Z1)/2,TK,{r:.002}); box(X1-X0,Y1-Y0,.014,(X0+X1)/2,(Y0+Y1)/2,Z0,TK,{r:.002}); for(const x of[X0,X1])box(.014,Y1-Y0,Z1-Z0,x,(Y0+Y1)/2,(Z0+Z1)/2,TK,{r:.002}); box(X1-X0,.05,.03,(X0+X1)/2,Y0+.02,Z1,TK,{r:.002});
part('seal'); { const z=Z1+.006; for(const x of[X0+.02,X1-.02])rod(V(x,Y0+.04,z),V(x,Y1-.01,z),.009,C.rubber); rod(V(X0+.02,Y0+.04,z),V(X1-.02,Y0+.04,z),.009,C.rubber); }
const [gDoor,iDoor]=pivot(root,X1+.01,.86,Z1+.03);
part('door',iDoor); box(X1-X0+.02,Y1-Y0+.03,.03,(X0+X1)/2,(Y0+Y1)/2,Z1+.034,BL,{r:.006}); box(X1-X0+.03,.05,.05,(X0+X1)/2,Y1+.005,Z1+.036,BL,{r:.008}); box(X1-X0+.02,.035,.045,(X0+X1)/2,.74,Z1+.044,BL,{r:.006});
label(.5,.15,(g,w,h)=>{g.fillStyle='#2f7fc4';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=5;g.font='bold 88px Arial';g.strokeText('STH 70-50',30,78);g.fillStyle='#e2572b';g.font='bold 48px Georgia';g.fillText('STRATHCLYDE',34,134)},.16,1.0,Z1+.0505);
sign(.2,.085,'#ffd21a','#b3141c',['WARNING','HIGH VOLTAGE'],.19,.87,Z1+.0505);
part('latch',iDoor,-.12,.66,Z1+.06); cyl(.036,.05,'z',0,0,.02,C.dark); rod(V(-.02,0,.035),V(-.15,-.015,.035),.012,C.dark);
part('oil'); { const g=parts.oil[0]; g.position.set(0,Y0+.012,0); g.userData.rp=g.position.clone(); box(X1-X0-.03,.48,Z1-Z0-.03,(X0+X1)/2,.24,(Z0+Z1)/2,0xe8c069,{r:0,ed:0,sh:0,opacity:.34,transparent:true}); }
part('table'); box(.86,.07,.58,-.05,.685,.09,C.iron,{r:.004}); for(let i=-2;i<3;i++)box(.86,.004,.02,-.05,.7205,.09+i*.115,C.dark,flat); box(.7,.05,.42,-.05,.63,.09,C.cast,{r:.004});
part('work'); box(.16,.07,.13,-.05,.756,.05,C.steel,{r:.003}); for(const s of[-1,1]){box(.09,.014,.03,-.05+s*.12,.79,.05,C.iron,{r:.003});hex(.011,.016,'y',-.05+s*.125,.805,.05)}
part('flushports'); for(const x of[-.62,-.55,-.48]){cyl(.014,.03,'z',x,.8,Z0+.02,C.brass);} tube([[-.55,.8,Z0+.04],[-.5,.84,-.12],[-.3,.82,.02],[-.17,.785,.06]],.007,C.blue); cyl(.005,.04,'x',-.15,.783,.06,C.brass);
part('level',root,.5,1.0,-.29); box(.05,.05,.03,0,.07,0,C.dark,{r:.004}); cyl(.005,.14,'y',0,0,0,C.steel); cyl(.024,.04,'y',0,-.03,0,C.yellow);
part('oiltemp'); cyl(.007,.16,'y',.38,1.02,-.32,C.steel); box(.03,.035,.03,.38,1.115,-.32,C.dark,{r:.004});
part('weir'); box(.12,.22,.02,-.62,1.0,Z0+.03,C.steel,{r:.002}); rod(V(-.62,1.1,Z0+.03),V(-.62,1.22,Z0+.03),.007,C.steel); ball(.016,-.62,1.23,Z0+.03);
part('bellows'); for(const x of[-.55,-.22,.1,.43]){for(let i=0;i<9;i++)box(.034,.2,.022+(i%2)*.012,x-.14+i*.035,1.24,-.42,C.rubber,{r:0,rx:-.12})} box(1.4,.03,.07,-.06,1.13,-.42,TK,{r:.002});
part('fume'); box(.7,.09,.12,-.35,1.42,-.32,GY,{r:.004}); box(.64,.05,.004,-.35,1.41,-.258,C.dark,{r:0,ed:0}); tube([[-.68,1.45,-.34],[-.85,1.6,-.45],[-.95,1.95,-.75],[-1.0,2.45,-1.0]],.055,0xb7bdc1);

/* ---------- post, gauges, flushing, lamp ---------- */
part('post'); box(.26,.62,.3,.78,.86,.47,GY,{r:.008}); box(.28,.012,.32,.78,1.176,.47,C.steel,{r:.002}); box(.26,.5,.32,.78,.3,.46,GY,{r:.006});
part('gauges'); gauge(.052,.83,1.07,.63,-.9); gauge(.052,.83,.935,.63,.5);
part('flushlevers'); for(let i=0;i<3;i++){const x=.71+i*.055,z=.47-i*.05;cyl(.014,.03,'y',x,1.195,z,C.steel);rod(V(x,1.2,z),V(x+.01,1.33,z+.02),.007,C.steel);ball(.021,x+.01,1.345,z+.02)}
part('flushgun',root,.585,1.14,Z1+.075); rod(V(0,.0,0),V(.004,-.13,.01),.017,C.red); rod(V(0,0,0),V(-.045,.03,-.01),.011,C.red); rod(V(-.045,.03,-.01),V(-.08,.0,-.03),.005,C.steel); rod(V(.02,-.02,.01),V(.03,-.11,.02),.005,C.red);
part('gunhose'); tube([[.59,1.0,Z1+.085],[.6,.7,Z1+.09],[.58,.35,Z1+.08],[.62,.05,Z1+.05],[.7,.03,.55],[.9,.03,.2]],.013,BL);
part('worklamp'); rod(V(.72,1.18,.36),V(.66,1.42,.33),.012,C.dark); rod(V(.66,1.42,.33),V(.45,1.34,.36),.01,C.dark); cyl(.045,.1,'x',.38,1.32,.36,0x8f989d,{r2:.035,rz:PI/2-.3});
part('rtcables'); tube([[1.12,.7,-.7],[.85,1.5,-1.1],[.5,2.35,-.9],[.2,2.3,-.3],[.09,1.7,.1],[.06,1.2,.06],[.02,1.11,.05]],.013,C.rubber); tube([[1.12,.66,-.74],[.86,1.44,-1.14],[.52,2.31,-.94],[.23,2.25,-.3],[.12,1.7,.13],[.08,1.22,.09],[.02,1.1,.08]],.013,C.rubber);
tube([[1.1,.5,-.7],[.8,.52,-.62],[.68,.9,-.42],[.58,1.17,-.3],[.5,.95,-.12],[.38,.72,.05]],.013,C.rubber);
part('earth'); tube([[1.1,.3,-.72],[.85,.2,-.6],[.72,.3,-.5],[.7,.42,-.42]],.008,0x5aa02c); hex(.014,.014,'x',.705,.43,-.42,C.brass); tube([[.42,.7,.3],[.5,.66,.4],[.55,.615,.45]],.007,0x5aa02c); hex(.012,.012,'y',.42,.725,.3,C.brass);

/* ---------- fire safety ---------- */
part('firedet',root); box(.05,.05,.04,.56,1.24,-.33,C.red,{r:.006}); cyl(.013,.014,'z',.56,1.24,-.306,C.dark); tube([[.56,1.2,-.34],[.6,1.1,-.38],[.66,.9,-.45]],.005,C.rubber);
part('extinguisher'); cyl(.075,.44,'y',.72,.27+.52,-.72,C.red,{r2:.075}); cyl(.05,.04,'y',.72,1.03,-.72,C.red,{r2:.025}); box(.05,.03,.03,.72,1.065,-.72,C.dark,{r:.004}); cyl(.018,.014,'z',.72,1.09,-.69,C.white); box(.2,.03,.03,.68,.75,-.63,C.steel,{r:.002}); tube([[.72,1.08,-.74],[.66,1.35,-.6],[.45,1.42,-.42],[.3,1.36,-.3]],.007,C.red); cyl(.02,.05,'y',.29,1.33,-.28,C.brass,{r2:.008,rx:.5});

/* ---------- way oiler ---------- */
part('lube',root); box(.1,.13,.1,-.86,.42,-.95,C.oil,{opacity:.75,transparent:true,sh:0,r:.008}); box(.11,.05,.11,-.86,.51,-.95,C.dark,{r:.005}); rod(V(-.86,.53,-.95),V(-.86,.6,-.95),.006,C.chrome); ball(.016,-.86,.61,-.95); 
part('lubelines'); const OUT=[[-.47,.61,-.7],[.37,.61,-.7],[-.05,.6,-.75],[-.4,.745,-.77],[.3,.745,-.77],[-.05,.735,-.95],[-.13,1.65,-.03],[.03,1.65,-.03]]; OUT.forEach((o,i)=>{const p=[[-.86,.5,-.9],i<6?[-.8,.6+.012*i,-.72]:[-.72,1.2,-.72],i<6?[(o[0]-.8)/2,.63+.01*i,-.7]:[-.36,1.75,-.5],o];lines[i]=new T.CatmullRomCurve3(p.map(q=>V(...q)));tube(p,.0035,C.brass);ball(.009,...o,C.brass)});

/* ---------- dielectric unit ---------- */
const DX=-1.45,DZ=-.35; part('oiltank'); box(.72,.5,1.3,DX,.29,DZ,GY,{r:.012}); box(.74,.02,1.32,DX,.545,DZ,C.cast,{r:.004}); sign(.34,.08,'#d9d6cc','#333',['DIELECTRIC OIL'],DX,.33,DZ+.656);
part('dipstick'); cyl(.018,.02,'y',DX+.24,.565,DZ+.52,C.dark); rod(V(DX+.24,.3,DZ+.52),V(DX+.24,.62,DZ+.52),.004,C.steel); ring(.016,.003,'z',DX+.24,.64,DZ+.52,C.steel);
part('oildrain'); hex(.019,.03,'z',DX-.24,.09,DZ+.665,C.brass);
part('filters'); for(const z of[-.28,.12]){cyl(.13,.5,'y',DX-.14,.8,DZ+z,C.blue); cyl(.14,.02,'y',DX-.14,1.04,DZ+z,C.steel);}
part('filterlid'); for(const z of[-.28,.12]){cyl(.142,.026,'y',DX-.14,1.065,DZ+z,C.steel);for(let i=0;i<6;i++){const a=i*1.047;hex(.009,.014,'y',DX-.14+Math.cos(a)*.125,1.084,DZ+z+S(a)*.125)}}
part('cartridge'); for(const z of[-.28,.12]){cyl(.1,.4,'y',DX-.14,.8,DZ+z,0xe9e2c8,{n:28});for(let i=0;i<20;i++){const a=i/20*6.283;box(.004,.39,.012,DX-.14+Math.cos(a)*.1,.8,DZ+z+S(a)*.1,0xc9bd92,{r:0,ed:0,ry:-a})}}
part('filtergauge'); cyl(.007,.05,'y',DX-.14,1.09,DZ+.12,C.brass); gauge(.042,DX-.14,1.145,DZ+.12,.2);
part('pumps'); for(const z of[-.42,.02]){cyl(.075,.03,'y',DX+.2,.57,DZ+z,C.dark);motor(.068,.2,'y',DX+.2,.69,DZ+z,C.blue);cyl(.072,.05,'y',DX+.2,.81,DZ+z,C.dark,{r2:.066});box(.05,.05,.05,DX+.29,.7,DZ+z,C.cast)}
part('strainer'); cyl(.045,.12,'y',DX+.2,.16,DZ+.02,0xc9b06a,{n:24}); cyl(.045,.12,'y',DX+.2,.16,DZ-.42,0xc9b06a,{n:24}); for(const z of[.02,-.42])cyl(.014,.32,'y',DX+.2,.38,DZ+z,C.steel,{ed:0});
part('pipes'); tube([[DX+.12,.62,DZ+.02],[DX+.02,.66,DZ+.06],[DX-.02,.68,DZ+.1]],.018,C.rubber); tube([[DX-.14,.94,DZ+.25],[-1.2,.98,.12],[-.95,.9,.0],[-.75,.8,-.1]],.02,BL); tube([[DX+.2,.62,DZ-.5],[-1.1,.7,-.75],[-.9,.75,-.4],[-.75,.72,-.25]],.024,BL); tube([[-.74,.6,.2],[-.9,.5,.2],[-1.05,.56,.1],[-1.2,.56,.05]],.036,C.rubber);
lines.oil=new T.CatmullRomCurve3([[DX+.2,.6,DZ+.02],[DX-.02,.7,DZ+.12],[DX-.14,.95,DZ+.27],[-1.2,1.0,.14],[-.95,.92,.02],[-.75,.82,-.08],[-.5,.84,-.12],[-.3,.84,.02],[-.17,.8,.06]].map(p=>V(...p)));

/* ---------- generator cabinet ---------- */
const PX=1.46,PZ=-.95,PH=1.6; part('generator'); box(.7,PH,.03,PX,PH/2+.06,PZ-.33,BL,{r:.004}); for(const s of[-1,1])box(.03,PH,.68,PX+s*.35,PH/2+.06,PZ,BL,{r:.004}); box(.73,.03,.7,PX,PH+.07,PZ,BL,{r:.004}); box(.73,.06,.7,PX,.04,PZ,C.dark,{r:.004}); ring(.03,.007,'z',PX,PH+.115,PZ,C.steel); box(.7,.05,.03,PX,PH+.03,PZ+.33,BL,{r:.004});
part('genvent'); box(.62,.2,.012,PX,PH-.1,PZ+.336,C.dark,{r:.002}); for(let i=0;i<15;i++)box(.012,.18,.004,PX-.28+i*.04,PH-.1,PZ+.344,0x59636b,flat);
const [gGen,iGen]=pivot(root,PX+.33,.8,PZ+.34); part('gendoor',iGen); box(.66,1.28,.02,PX,.75,PZ+.342,C.white,{r:.004}); bolt(.09,.09,PX-.2,1.2,PZ+.3535); 
part('isolator',iGen,PX-.2,1.0,PZ+.353); cyl(.042,.016,'z',0,0,.006,C.yellow); box(.02,.085,.022,0,0,.024,C.red,{r:.004});
part('fans',root,PX,PH-.1,PZ+.1); const fanG=[-.16,.16].map(x=>{const g=part('fans',root,PX+x,PH-.1,PZ+.22);cyl(.02,.03,'z',0,0,0,C.dark);for(let i=0;i<6;i++){const a=i*1.047;box(.075,.026,.004,Math.cos(a)*.05,S(a)*.05,0,C.steel,{r:0,ed:0,rz:a})}return g}); parts.fans.shift();
part('boards'); for(let i=0;i<4;i++){box(.012,.36,.36,PX-.21+i*.09,1.12,PZ-.02,0x2c6e49,{r:.001});for(let k=0;k<5;k++)box(.02,.03,.02,PX-.2+i*.09,.99+k*.06,PZ+.12,C.dark,flat)}
part('caps'); for(let i=0;i<8;i++)cyl(.032,.1,'y',PX-.22+(i%4)*.085,.68,PZ+(i>3?-.05:.1),0x2b5fa8);
part('transformer'); box(.34,.26,.24,PX,.26,PZ-.02,C.iron,{r:.006}); for(let i=0;i<3;i++)cyl(.055,.18,'y',PX-.11+i*.11,.26,PZ+.1,0xb5652f);
part('polrelay'); for(let i=0;i<4;i++)box(.055,.08,.06,PX+.2,.98+(i>>1)*.1,PZ+(i%2?-.05:.06),C.dark,{r:.004});

/* ---------- control console ---------- */
const QX=1.32, QZ=.12; part('console'); box(.6,.94,.03,QX,.6,QZ-.24,GY,{r:.004}); for(const s of[-1,1])box(.02,.94,.5,QX+s*.3,.6,QZ,GY,{r:.004}); box(.6,.03,.5,QX,.14,QZ,GY,{r:.004}); box(.62,.6,.2,QX,1.35,QZ-.14,GY,{r:.012});
{ const s=new T.Shape(); [[.26,1.0],[.4,1.02],[.4,1.08],[.06,1.17],[-.05,1.66],[-.06,1.0]].forEach((p,i)=>s[i?'lineTo':'moveTo'](p[0],p[1])); const g=new T.ExtrudeGeometry(s,{depth:.62,bevelEnabled:false}); g.translate(0,0,-.31); g.rotateY(-PI/2); mesh(g,GY,QX,0,QZ); }
const slope=(a,b)=>{const g=G(root,QX,(a[1]+b[1])/2,QZ+(a[0]+b[0])/2);g.rotation.x=-Math.atan2(a[0]-b[0],b[1]-a[1]);return g};
const face=slope([.06,1.17],[-.05,1.66]), desk=slope([.4,1.08],[.06,1.17]);
part('console',face); box(.58,.47,.006,0,0,.002,C.grey,{r:.002}); sign(.3,.034,'#5b6670','#dfe3e6',['STRATHCLYDE'],0,.21,.0058);
part('screen',face); box(.37,.34,.022,-.09,.0,.012,0x4a535b,{r:.006}); label(.27,.21,(g,w,h)=>{g.fillStyle='#10222b';g.fillRect(0,0,w,h);g.fillStyle='#8fe0b0';g.font='34px monospace';['MANUAL OPERATION','','X  +125.430','Y   -40.215','Z   +18.900','C    +0.000'].forEach((l,i)=>g.fillText(l,30,54+i*54))},-.09,.03,.0236); for(let i=0;i<8;i++)box(.018,.014,.006,-.215+i*.036,-.13,.025,C.white,flat);
part('meters',face); for(const x of[.16,.235])label(.062,.05,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='#111';g.lineWidth=12;g.beginPath();g.arc(w/2,h*1.05,w*.44,3.7,5.72);g.stroke();g.beginPath();g.moveTo(w/2,h*.95);g.lineTo(w*(x<.2?.4:.62),h*.28);g.stroke()},x,.155,.0072);
part('peak',face); box(.06,.03,.008,.195,.1,.006,0x111418,{r:.002}); label(.05,.022,(g,w,h)=>{g.fillStyle='#111418';g.fillRect(0,0,w,h);g.fillStyle='#ff4b3a';g.font='bold 190px monospace';g.fillText('003',90,190)},.195,.1,.0108);
part('sens',face,.16,.045,.006); cyl(.017,.022,'z',0,0,.01,C.dark); box(.004,.014,.004,0,.008,.022,C.white,flat);
part('arcswitch',face,.22,.045,.006); cyl(.009,.012,'z',0,0,.004,C.steel); rod(V(0,0,.006),V(0,.014,.024),.004,C.chrome);
part('lamps',face); const LAMP=[0,1,2,3,4,5,6,7,8].map(i=>cyl(.006,.008,'z',.14+(i%5)*.027,-.02-(i>4?.03:0),.008,i===6?C.red:i<3?C.green:C.yellow,{ed:0}));
part('startbtn',face,.16,-.105,.004); cyl(.016,.016,'z',0,0,.008,C.white);
part('estop',face,.235,-.105,.004); cyl(.024,.006,'z',0,0,.003,C.yellow); cyl(.012,.026,'z',0,0,.014,C.dark); cyl(.021,.014,'z',0,0,.032,C.red);
part('keyboard',desk); box(.56,.31,.008,0,0,.004,C.grey,{r:.002}); for(let r=0;r<5;r++)for(let k=0;k<13;k++)box(.016,.014,.006,-.2+k*.026+(k>8?.06:0),.1-r*.035,.01,r%2&&k>8?0xe0813a:C.dark,flat);
part('overrides',desk); for(const x of[-.22,-.15]){cyl(.018,.022,'z',x,-.1,.016,C.dark);box(.004,.014,.004,x,-.092,.028,C.white,flat)}
const [gCon,iCon]=pivot(root,QX+.29,.6,QZ+.245); part('condoor',iCon); box(.57,.84,.018,QX,.58,QZ+.25,GY,{r:.004}); box(.02,.06,.01,QX-.24,.66,QZ+.262,C.red,{r:.002});
part('logic'); box(.4,.5,.2,QX+.02,.62,QZ-.1,0x9aa3a9,{r:.004}); for(let i=0;i<5;i++)box(.03,.4,.004,QX-.12+i*.055,.64,QZ+.003,0x6f7a82,flat);
part('battery'); cyl(.028,.02,'z',QX+.17,.44,QZ+.012,C.dark); for(let i=0;i<3;i++)cyl(.007,.05,'z',QX+.155+i*.015,.44,QZ+.045,i%2?C.brass:C.steel,{ed:0});
part('castors'); for(const x of[-.24,.24])for(const z of[-.18,.2]){cyl(.04,.026,'x',QX+x,.042,QZ+z,0xb3231f);box(.05,.04,.05,QX+x,.09,QZ+z,C.steel,{r:.004})}
part('pendant',root,QX-.33,1.35,QZ+.1); box(.05,.3,.085,-.02,0,0,C.dark,{r:.01}); cyl(.018,.02,'x',-.05,.12,0,C.yellow); cyl(.016,.012,'x',-.064,.12,0,C.red); cyl(.03,.016,'x',-.052,.055,0,0x15181b); for(let r=0;r<5;r++)for(const z of[-.02,.02])box(.004,.014,.02,-.047,.005-r*.028,z,r===2?C.red:0xe0813a,flat);
part('pendcable'); { const p=[]; for(let i=0;i<=120;i++){const u=i/120,a=u*2*PI*14;p.push([QX-.37+Math.cos(a)*.028-S(u*PI)*.02,1.12-u*.52,QZ+.12+S(a)*.028])} tube([[QX-.35,1.2,QZ+.1],...p.filter((_,i)=>i%1===0),[QX-.33,.75,QZ+.02],[QX-.31,1.0,QZ-.02]].slice(0,122),.006,C.rubber); }

/* ---------- extra tools ---------- */
prop('jar',()=>{cyl(.04,.1,'y',0,.05,0,0xffffff,{opacity:.35,transparent:true,sh:0});cyl(.037,.06,'y',0,.032,0,0xe8c069,{opacity:.8,transparent:true,sh:0,ed:0});cyl(.037,.008,'y',0,.006,0,0x54432b,{ed:0});cyl(.042,.014,'y',0,.106,0,C.steel)});
prop('cart',()=>{cyl(.1,.4,'y',0,.2,0,0xe9e2c8,{n:28})});
prop('square',()=>{box(.03,.3,.05,0,.15,0,C.chrome,{r:.001});box(.12,.025,.05,.045,.0125,0,C.chrome,{r:.001})});
prop('disk',()=>{box(.09,.09,.004,0,0,0,0x2b5fa8,{r:.003});box(.05,.03,.005,0,.028,0,C.steel,{r:0});box(.06,.035,.005,0,-.022,0,C.white,{r:0})});
const spM=new T.MeshBasicMaterial({color:0xbfe6ff}); { const g=prop("spark",()=>{}); for(let i=0;i<9;i++){const m=new T.Mesh(new T.SphereGeometry(.0045,8,6),spM);m.position.set(((i%3)-1)*.024,0,(Math.floor(i/3)-1)*.02);g.add(m)} }

/* ---------- movement ---------- */
const sinkY=-(.825-.7925); /* ram travel that brings the electrode to the work */
const oilTo=k=>{const g=P1('oil');g.visible=k>.01;g.scale.y=Math.max(.02,k)};
const door=k=>{gDoor.rotation.y=k*1.9};
const cutting=(t,depth=0)=>{const u=cyc(t,5),j=u>.82?S((u-.82)/.18*PI)*.05:0;gZ.position.y=sinkY-depth+S(t*23)*.0008+j;oilTo(1);const p=props.spark;p.visible=j<.004;p.position.set(-.05,.792-depth,.05);p.children.forEach((m,i)=>m.visible=S(t*37+i*2.4)>.35);};
const lampOn=(i,t,rate=0)=>{LAMP[i].visible=rate?S(t*rate)>0:true};
const A={
 door(t){door(there(cyc(t,5)))}, dooropen(t){door(ez(t/1.4))},
 doorwipe(t,id){door(1);slide(t,id,'rag',.2)}, doortorch(t,id){door(1);slide(t*.6,id,'torch',.2)}, doorvac(t,id){door(1);slide(t*.8,id,'vac',.16)},
 latch(t){rot('latch','z',there(cyc(t,3.5))*1.3)},
 fill(t){oilTo(ez(cyc(t,7)*1.4));for(let k=0;k<6;k++){const u=(t*1.5+k/6)%1;drop(V(-.55,.79-u*u*.15,-.32+u*.12),1.4)}}, empty(t){oilTo(1-ez(cyc(t,6)*1.4))}, full(){oilTo(1)},
 levellow(t){const k=there(cyc(t,5));oilTo(1-k*.45);P1('level').position.y-=k*.05;LAMP[6].visible=k>.5?S(t*9)>0:true},
 weir(t){const k=there(cyc(t,5));P1('weir').position.y=-k*.08;oilTo(1-k*.17)},
 gun(t){const g=P1('flushgun');door(1);g.position.set(.12,1.12,.42);g.rotation.y=.4;for(let k=0;k<10;k++){const u=(t*1.8+k/10)%1;drop(V(.05-u*.2,1.12-u*.05-u*u*.32,.38-u*.22),1)}},
 pumprun(t){K.run(lines.oil,t,12,.22,1.2)},
 levers(t){const k=there(cyc(t,3));parts.flushlevers[0].rotation.x=k*.12;K.run(lines.oil,t,8,.2,1.1)},
 jogx(t){gX.position.x=S(t*.8)*.2;0}, jogz(t){gZ.position.y=.1+S(t*.8)*.13;rot('zscrew','y',S(t*.8)*9)},
 corners(t){const u=t*.6,c=v=>Math.max(-1,Math.min(1,v*1.5));gX.position.x=c(S(u))*.2;gY.position.z=c(Math.cos(u))*.13},
 lubepull(t){const k=there(cyc(t,3));parts.lube[0].children.slice(-2).forEach((m,i)=>{m.userData.y0=m.userData.y0??m.position.y;m.position.y=m.userData.y0+k*.05});for(let i=0;i<8;i++)K.run(lines[i],t,2,.25,.8)},
 beltoff(t){const k=ez(t/1.2);parts.beltcover[0].position.y=k*.35}, belttwang(t){parts.beltcover[0].position.y=.35;const m=parts.zbelt[0].children[2];m.userData.x0=m.userData.x0??m.position.x;m.position.x=m.userData.x0+S(t*16)*.006*Math.exp(-(t%2)*2)},
 brake(t){indic(V(-.12,1.158,.05),K.qUp,S(t*.4)*.03)},
 slack(t,a){const k=S(t*1.2),m=Math.max(0,Math.abs(k)-.5)*Math.sign(k)*.012;if(a==='z'){gZ.position.y=m;indic(V(-.12,1.158+m,.05),K.qUp,m*110);props.dial.position.x=-.11}else if(a==='x'){gX.position.x=m;indic(V(.051+m,1.6,.05),qx(1),m*110)}else{gY.position.z=m;indic(V(-.05,1.55,.117+m),qBack,m*110)}},
 square(t){door(1);const y=.14+S(t*.8)*.1;gZ.position.y=y;P1('work').visible=false;P1('electrode').visible=false;show('square',.06,.721,.05);indic(V(.0405,.9+y*.8,.05),qx(-1),S(t*.8)*.12);},
 bed(t){door(1);gX.position.x=S(t*.6)*.18;gY.position.z=S(t*.37)*.1;P1('work').visible=false;P1('electrode').visible=false;indic(V(-.05+gX.position.x,.722,.05+gY.position.z),null,S(t*1.1)*.15)},
 electrodeoff(t){door(1);const k=there(cyc(t,5));P1('electrode').position.set(0,-.05*Math.min(1,k*2),.34*k)}, workoff(t){const k=there(cyc(t,5));P1('work').position.set(0,.2*k,.45*k);door(1)},
 filterswap(t){const k=ez(t/1.2);parts.filterlid[0].position.set(0,.55*k,0);parts.filtergauge[0].position.y=.55*k;const u=there(cyc(Math.max(0,t-1.2),5));parts.cartridge[0].position.y=u*.52}, filterlid(t){const k=there(cyc(t,5));parts.filterlid[0].position.y=.35*k;parts.filtergauge[0].position.y=.35*k},
 strainerout(t){const k=there(cyc(t,5));parts.strainer[0].position.set(0,k*.62,k*.5)},
 jar(t,id){const a=at(id),p=show("jar",a.x-.1,a.y+.0,a.z+.04);p.rotation.z=S(t*1.4)*.08;p.scale.setScalar(1.5)},
 dip(t){const k=there(cyc(t,4));P1('dipstick').position.y=k*.3},
 gendoor(t){gGen.rotation.y=ez(t/1.5)*1.9;const m=props.meter;if(t>1.2){m.visible=true;m.scale.setScalar(1);m.quaternion.identity();m.position.set(1.36+S(t*1.2)*.08,.78,-.68)}}, genopen(t,n,id){gGen.rotation.y=ez(t/1.5)*1.9;if(n&&t>1)slide(t*.7,id,n,.1)},
 fans(t){parts.fans.forEach(g=>g.rotation.z=t*9)},
 condoor(t){gCon.rotation.y=ez(t/1.5)*1.9}, battery(t){gCon.rotation.y=1.9;const k=there(cyc(t,5));P1('battery').position.z=k*.16},
 backup(t){const k=ez(cyc(t,4)*1.6);show('disk',1.6-.0*k,1.12,.62-.2*k).rotation.x=-1.0;props.disk.position.x=1.32+.34*(1-k)+.1},

 lampstest(t){LAMP.forEach((m,i)=>m.visible=Math.floor(t*3)%10>=i)}, blink(t,i){lampOn(+i,t,7)}, 
 estop(t){const u=cyc(t,5),k=Math.min(u,.45);gZ.position.y=.1+S(k*12)*.1;P1('estop').position.z=P1('estop').userData.rp.z-(u>.43&&u<.9?.008:0)},
 limit(t){const k=Math.min(1,cyc(t,5)*1.8);gX.position.x=.24*ez(k)},
 cut(t){cutting(t)}, arc(t){cutting(t);lampOn(8,t,14)}, sens(t){cutting(t);const k=(1-Math.cos(t*.9))/2;rot('sens','z',-1.6+k*1.9);lampOn(8,t,k>.6?1.1:14)},
 touch(t){oilTo(.6);gZ.position.y=sinkY+.05*(1-ez(cyc(t,4)*2))}, wear(t){P1('electrode').position.set(.24,.2,.35);const p=show('mic',.19,1.02,.4);p.rotation.y=PI/2;p.position.y=1.02+S(t)*.01},

 smoke(t){oilTo(1);for(let k=0;k<12;k++){const u=(t*.35+k/12)%1;drop(V(-.05-u*.3+S(k*9)*.1,1.12+u*.3,.05-u*.33),1.6)}}
};
const CON='console screen meters peak sens arcswitch lamps startbtn estop keyboard overrides condoor logic battery castors pendant pendcable'.split(' ');
return {A, home:{c:[-.05,.95,-.1],d:6.2},
 settle:new Set(['dooropen','doorwipe','doortorch','doorvac','filterswap','gendoor','genopen','condoor','battery','beltoff','belttwang']),
 INNER:'xyways xyscrews ramways zscrew zbelt cartridge strainer logic battery boards caps transformer polrelay fans'.split(' '),
 ghost(ids,a){ if(ids.includes('lubelines'))return true; if(/^(gendoor|genopen)$/.test(a[0]))return ids.some(i=>'xyways zscrew'.includes(i)); if(/^(condoor|battery|filterswap|beltoff|belttwang|strainerout)$/.test(a[0]))return false; return null; },
 before(t,on,an){ const cab=['isolator','genvent','gendoor','caps','boards','polrelay','transformer','fans'].some(i=>on.has(i))&&!['console','sens','estop','head'].some(i=>on.has(i)); for(const i of CON)parts[i].forEach(g=>g.visible=!cab); const wet=/^(fill|empty|full|levellow|weir|flush|cut|deepcut|arc|sens|touch|smoke)$/.test(an[0]); P1('oil').visible=wet||on.has('oil'); if(/^(square|bed|corners)$/.test(an[0]))P1('electrode').visible=false; gZ.position.y=wet&&!/cut|arc|sens|touch/.test(an[0])?.02:.12; },
 SPOT:{base:[.3,.4,.63,'z'],levelbolts:[.62,.12,.52],xyways:[.37,.61,-.62],xyscrews:[-.05,.61,-.6],saddle:[.35,.695,-.72],column:[.26,1.7,-1.05,'x'],head:[.171,1.9,-.42,'x'],ramways:[.03,2.1,-.01,'z'],zscrew:[-.05,2.2,-.12],zbelt:[-.05,2.33,-.26],zmotor:[.02,2.2,-.4,'x'],beltcover:[-.05,2.36,-.2],ram:[-.05,1.5,.117,'z'],insul:[.05,1.142,.08,'x'],chuck:[-.05,1.1,.112,'z'],electrode:[-.05,.93,.082,'z'],tank:[.3,.6,.35],seal:[.3,.63,.61],door:[-.35,.95,.652,'z'],latch:[-.12,.66,.71,'z'],oil:[-.4,1.07,.3],table:[-.3,.722,.25],work:[-.05,.793,.09],flushports:[-.55,.82,-.31],level:[.5,1.1,-.29],oiltemp:[.38,1.135,-.32],weir:[-.62,1.245,-.33],bellows:[.1,1.24,-.39,'z'],fume:[-.35,1.41,-.256,'z'],post:[.72,.8,.622,'z'],gauges:[.83,1.07,.645,'z'],flushlevers:[.77,1.36,.45],flushgun:[.59,1.15,.68],gunhose:[.6,.7,.71,'z'],worklamp:[.45,1.35,.36],rtcables:[.09,1.7,.11,'x'],earth:[.42,.735,.3],firedet:[.56,1.27,-.33],extinguisher:[.8,.85,-.72,'x'],lube:[-.86,.62,-.95],lubelines:[-.72,.65,-.71],oiltank:[-1.3,.557,.2],dipstick:[-1.21,.645,.17],oildrain:[-1.69,.09,.335,'z'],filters:[-1.59,.8,-.1,'z'],filterlid:[-1.59,1.08,-.15],cartridge:[-1.59,1.0,-.2],filtergauge:[-1.59,1.15,-.215,'z'],pumps:[-1.25,.84,-.33],strainer:[-1.25,.22,-.33],pipes:[-1.1,.96,.08],generator:[1.46,1.69,-.8],genvent:[1.46,1.5,-.605,'z'],gendoor:[1.6,.5,-.597,'z'],isolator:[1.26,1.0,-.565,'z'],fans:[1.3,1.5,-.71,'z'],boards:[1.39,1.31,-.9],caps:[1.33,.735,-.85],transformer:[1.46,.4,-.8],polrelay:[1.66,1.12,-.86],console:[1.1,.75,.36,'z'],screen:[1.23,1.45,.16,'z'],meters:[1.52,1.58,.13,'z'],peak:[1.515,1.52,.14,'z'],sens:[1.48,1.46,.16,'z'],arcswitch:[1.54,1.46,.16,'z'],lamps:[1.5,1.4,.16,'z'],startbtn:[1.48,1.31,.19,'z'],estop:[1.555,1.31,.21,'z'],keyboard:[1.3,1.14,.36],overrides:[1.13,1.11,.47],condoor:[1.4,.8,.38,'z'],logic:[1.3,.75,.125,'z'],battery:[1.49,.45,.18,'z'],castors:[1.56,.09,.35],pendant:[.93,1.4,.22,'-x'],pendcable:[.94,.85,.24,'-x'],lubelines:[-.72,.65,-.71]},
 DVIEW:{base:'F',door:'F',latch:'F',gauges:'F',post:'F',tank:'FR',seal:'FL',table:'FL',work:'F',oil:'FR',oiltank:'FL',dipstick:'FL',oildrain:'FL',filters:'FL',filterlid:'FL',cartridge:'FL',filtergauge:'FL',pumps:'FL',strainer:'FL',pipes:'FL',lube:'LL',lubelines:'LL',generator:'FR',gendoor:'F',caps:'F',boards:'F',isolator:'F',console:'FR',screen:'F',meters:'F',peak:'F',sens:'F',arcswitch:'F',lamps:'F',startbtn:'F',estop:'F',keyboard:'FR',overrides:'F',condoor:'F',logic:'F',battery:'F',pendant:'FL',pendcable:'FL',extinguisher:'R',column:'R',head:'R',xyways:'RR',xyscrews:'RR',saddle:'RR',ram:'F',chuck:'F',insul:'F',electrode:'F',bellows:'F',fume:'F',level:'F',oiltemp:'F',firedet:'F',weir:'FR'}};
}); }
