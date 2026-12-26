/* 3D centre lathe, built from simple shapes at real size in metres. X = operator's right, Y = up, Z = toward the operator.
   The front, chuck, carriage, toolpost and controls follow the machine itself. The tailstock, gear train, motor, brake, cabinet and pump are a general layout. */
function makeMill(host,onPick){ return machineKit(host,onPick,K=>{
const {T,V,C,PI,S,root,parts,groups,G,mv,pivot,part,mesh,box,cyl,hex,ball,ring,rod,tube,thread,label,sign,bolt,lever,motor,props,prop,drop,at,nrm,put,show,N,ez,cyc,there,P1,rot,slide,bolts,qx,qBack,qUp,indic,lines,run,noShade}=K;
const CR=0xe3ddc8, BL=0x1f6fa8, NV=0x22306f, BED=0x5d6568, SY=1.17, flat={r:0,ed:0,sh:0};
const poly=(pts,d,c,x,y,z,ry=0,o)=>{const s=new T.Shape();pts.forEach((p,i)=>s[i?'lineTo':'moveTo'](...p));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);if(ry)g.rotateY(ry);return mesh(g,c,x,y,z,o)};
const gCar=mv(), gCross=mv(gCar), gComp=mv(gCross), gTail=mv(), gQuill=mv(gTail), gSpin=mv(root,0,SY,0), gChuck=mv(gSpin);

/* ---------- stand and bed ---------- */
part('base'); for(const [w,h,d,x,y,z] of[[.64,.56,.01,-.76,.32,.245],[.64,.56,.01,-.76,.32,-.245],[.01,.56,.5,-.445,.32,0],[.64,.01,.5,-.76,.598,0],[.64,.02,.5,-.76,.05,0]])box(w,h,d,x,y,z,BL,{r:.002}); box(.46,.56,.5,.86,.32,0,BL,{r:.006}); box(1.1,.42,.36,.1,.36,-.04,BL,{r:.004});
part('levelbolts'); for(const x of[-1.0,-.52,.72,1.0])for(const z of[-.2,.2]){cyl(.035,.014,'y',x,.007,z,C.steel);cyl(.01,.05,'y',x,.03,z,C.steel,{ed:0});hex(.017,.014,'y',x,.034,z)}
part('tray'); box(1.55,.02,.62,.32,.61,.02,C.dark,{r:.002}); box(1.55,.05,.012,.32,.63,.33,C.dark,{r:.002}); box(.012,.05,.62,1.09,.63,.02,C.dark,{r:.002});
part('bed'); box(1.6,.2,.05,.32,.75,.13,BED,{r:.004}); box(1.6,.2,.05,.32,.75,-.13,BED,{r:.004}); for(const x of[-.2,.12,.44,.76])box(.04,.12,.22,x,.75,0,BED,{r:.002}); for(const x of[-.44,1.08])box(.08,.2,.31,x,.75,0,BED,{r:.003});
part('bedways'); for(const s of[-1,1]){box(1.6,.012,.045,.32,.856,s*.15,C.steel,{r:.001}); const m=mesh(new T.BoxGeometry(1.6,.022,.022),C.steel,.32,.86,s*.1); m.rotation.x=PI/4;}
part('rack'); box(1.3,.022,.016,.42,.81,.163,C.steel,{r:.001}); for(let i=0;i<60;i++)box(.006,.006,.018,-.2+i*.021,.796,.163,C.iron,{r:0,ed:0});
part('splash'); box(1.55,.62,.01,.34,.96,-.36,0x8a8d80,{r:.001}); box(1.55,.03,.03,.34,1.27,-.35,0x8a8d80,{r:.002});

/* ---------- headstock, levers, sight glasses ---------- */
part('headstock'); box(.54,.56,.5,-.71,1.14,0,CR,{r:.012}); sign(.26,.05,'#e8e8e4','#b3232b',['TOOLMASTER'],-.71,1.375,.2515); label(.44,.26,(g,w,h)=>{g.fillStyle='#22306f';g.fillRect(0,0,w,h);g.fillStyle='#dfe4ea';g.fillRect(w*.06,h*.06,w*.88,h*.8);g.fillStyle='#22306f';g.beginPath();g.arc(w*.42,h*.42,h*.36,PI*1.1,PI*1.95);g.arc(w*.42,h*.42,h*.18,PI*1.95,PI*1.1,true);g.fill();g.fillStyle='#fff';g.font='bold '+h*.07+'px Arial';g.fillText('30 - 2000',w*.33,h*.19);g.fillStyle='#22306f';g.fillText('STOP BEFORE',w*.66,h*.2);g.fillText('SPEED CHANGE',w*.66,h*.29)},-.72,1.2,.2512);
part('topmat'); box(.4,.008,.36,-.72,1.424,0,C.rubber,{r:.001});
const kn=(id,x,y,a,l=.07,r=.026,p=root)=>{part(id,p,x,y,.252);cyl(r,.04,'z',0,0,.02,C.steel);rod(V(0,0,.034),V(S(a)*l,Math.cos(a)*l,.05),.006,C.steel);rod(V(S(a)*l*.6,Math.cos(a)*l*.6,.043),V(S(a)*l*1.35,Math.cos(a)*l*1.35,.056),.01,C.dark)};
kn('speedlevers',-.84,1.24,-.35);kn('speedlevers',-.73,1.24,-.2);kn('speedlevers',-.58,1.22,2.9,.08,.03); kn('feedlevers',-.82,1.13,3.4,.045,.02);kn('feedlevers',-.68,1.13,2.9,.045,.02);
part('headsight'); cyl(.016,.012,'z',-.755,1.145,.254,C.steel); cyl(.011,.014,'z',-.755,1.145,.255,C.oil);
part('headfill'); cyl(.022,.022,'y',-.52,1.432,-.12,C.brass,{n:20}); part('headdrain'); hex(.014,.03,'x',-.995,.905,-.16,C.brass);
part('headoil'); box(.5,.09,.42,-.71,.93,0,C.oil,flat);
part('headgears'); for(const [x,r,y,z] of[[-.62,.1,SY,0],[-.72,.07,SY,0],[-.62,.06,SY-.12,.1],[-.72,.09,SY-.12,.1],[-.82,.05,SY-.12,.1]]){cyl(r,.03,'x',x,y,z,C.iron,{n:28});} cyl(.016,.44,'x',-.72,SY-.12,.1,C.steel,{ed:0});
part('gearbox'); box(.5,.27,.27,-.73,.72,.15,CR,{r:.01}); box(.5,.02,.28,-.73,.862,.15,NV,{r:.003});
kn('gearlevers',-.92,.8,-.9,.05,.022);kn('gearlevers',-.83,.79,-.1,.06,.024);kn('gearlevers',-.72,.78,.05,.06,.024); parts.gearlevers.forEach(g=>g.position.z=.286);
part('gearlevers',root,-.72,.665,.286); cyl(.05,.03,'z',0,0,.015,C.steel,{n:36}); for(let i=0;i<3;i++){const a=i*2.094+.5;rod(V(0,0,.03),V(S(a)*.05,Math.cos(a)*.05,.05),.005,C.steel);rod(V(S(a)*.04,Math.cos(a)*.04,.046),V(S(a)*.075,Math.cos(a)*.075,.06),.009,C.dark)}
part('gearsight'); cyl(.013,.01,'z',-.87,.72,.288,C.steel); cyl(.009,.012,'z',-.87,.72,.289,C.oil);
part('gearfill'); cyl(.016,.03,'y',-.86,.885,.272,C.brass,{n:20}); part('geardrain'); hex(.012,.024,'z',-.92,.61,.296,C.brass);

/* ---------- switches ---------- */
part('panel'); box(.055,.25,.012,-.512,.72,.29,0xcfd4d6,{r:.003}); const bt=(id,y,c)=>{part(id,root,-.512,y,.296);cyl(.014,.006,'z',0,0,.002,C.steel);cyl(.01,.014,'z',0,0,.008,c)};
bt('startbtn',.82,C.green); bt('jogbtn',.74,C.green); bt('lampsw',.69,C.cast); bt('coolsw',.64,C.green);
part('estop',root,-.512,.78,.296); cyl(.02,.004,'z',0,0,.002,C.yellow); cyl(.008,.016,'z',0,0,.01,C.dark); cyl(.016,.012,'z',0,0,.022,C.red);
{ const X=-.76,Z=-.27; part('cabinet'); box(.44,.4,.012,X,1.13,Z+.012,C.cream,{r:0}); for(const [w,h,x,y] of[[.44,.01,0,.2],[.44,.01,0,-.2],[.01,.4,-.22,0],[.01,.4,.22,0]])box(w,h,.1,X+x,1.13+y,Z-.05,CR,{r:.002}); for(let r=0;r<2;r++)for(let k=0;k<4;k++)box(.05,.08,.05,X-.14+k*.09,1.04+r*.17,Z-.03,[0x3b4650,0x55626d][r],{r:.003,ed:0});
  const [o,i]=pivot(root,X+.22,1.13,Z-.1); parts._cab=[o]; part('cabinet',i); box(.44,.4,.01,X,1.13,Z-.105,CR,{r:.003}); bolt(.06,.06,X+.1,1.25,Z-.1115,PI); part('isolator',i,X-.12,1.13,Z-.11); cyl(.028,.012,'z',0,0,-.004,C.yellow); box(.015,.058,.016,0,0,-.016,C.red,{r:.003}); }

/* ---------- end cover, change gears, belts, motor, brake ---------- */
const [cv,ci]=pivot(root,-.985,1,-.25); parts._cv=[cv];
part('endcover',ci); box(.012,.84,.5,-1.135,1.005,0,CR,{r:.004}); for(const z of[-.25,.25])box(.145,.84,.01,-1.06,1.005,z,CR,{r:.002}); box(.145,.01,.5,-1.06,1.42,0,CR,{r:.002});
const gear=(id,x,y,z,r,c=C.iron)=>{part(id,root,x,y,z);cyl(r,.022,'x',0,0,0,c,{n:36});const n=Math.round(r*330);for(let i=0;i<n;i++){const a=i/n*2*PI;box(.02,.007,.005,0,Math.cos(a)*r,S(a)*r,c,{r:0,ed:0,rx:-a+0})}cyl(.014,.03,'x',-.004,0,0,C.dark,{n:6})};
gear('endgears',-1.02,1.17,0,.052); gear('endgears',-1.02,1.035,.075,.098); gear('endgears',-1.02,.87,.145,.076); gear('endgears',-1.02,.73,.15,.06,C.steel);
part('quadrant'); box(.012,.34,.05,-1.0,.93,.12,C.cast,{r:.003,rx:-.25}); 
part('pulleys',root,-1.05,1.1,-.14); cyl(.085,.05,'x',0,0,0,C.iron,{n:40}); part('pulleys',root,-1.05,.3,-.14); cyl(.05,.05,'x',0,0,0,C.iron,{n:32});
part('belts'); for(const x of[-1.066,-1.05,-1.034])for(const s of[-1,1])rod(V(x,1.105,-.14+s*.084),V(x,.297,-.14+s*.05),.0055,C.rubber);
part('motor'); motor(.09,.24,'x',-.84,.3,-.14,0x4f5b63); cyl(.014,.2,'x',-1.0,.3,-.14,C.steel,{ed:0}); box(.24,.02,.2,-.84,.2,-.14,C.iron,{r:.003});
part('brake'); cyl(.062,.026,'x',-1.09,1.1,-.14,C.steel,{n:36}); ring(.066,.007,'x',-1.09,1.1,-.14,0x7a4a2a);
part('basecover'); box(.01,.5,.44,-1.085,.33,0,BL,{r:.003});

/* ---------- spindle, chuck, guard ---------- */
part('spindle',gSpin); cyl(.045,.5,'x',-.7,0,0,C.steel); cyl(.09,.03,'x',-.435,0,0,C.steel,{n:40});
part('spinbearings',gSpin); for(const x of[-.49,-.93])cyl(.066,.04,'x',x,0,0,C.brass);
part('camlocks',gChuck); for(let i=0;i<6;i++){const a=i*PI/3+.3;hex(.009,.012,'z',-.435,Math.cos(a)*.09,S(a)*.09,C.dark)} 
part('chuck',gChuck); cyl(.115,.05,'x',-.395,0,0,C.steel,{n:48}); cyl(.135,.09,'x',-.325,0,0,0x9ba1a5,{n:48});
part('chuckface',gChuck); cyl(.136,.004,'x',-.279,0,0,0xb4babd,{n:48}); cyl(.04,.006,'x',-.278,0,0,C.dark);
part('jaws',gChuck); for(let i=0;i<3;i++){const a=i*2.094; for(const [r,d,l] of[[.1,.04,.036],[.075,.06,.036]]){const m=box(d,l,.032,-.279+d/2,Math.cos(a)*r,S(a)*r,C.steel,{r:.002});m.rotation.x=a;}}

part('bar',gChuck); cyl(.035,.12,'x',-.24,0,0,C.chrome,{n:40});
const [gu,gi]=pivot(root,-.33,1.36,-.2); parts._gu=[gu]; part('chuckguard',gi); { const s=new T.Shape(),R=.185; s.absarc(0,0,R,-.15,PI*.98,false); s.absarc(0,0,R-.005,PI*.98,-.15,true); const g=new T.ExtrudeGeometry(s,{depth:.17,bevelEnabled:false,curveSegments:28}); g.rotateY(PI/2); g.translate(-.42,0,0); mesh(g,0x9a8f7c,0,SY,0); box(.1,.012,.02,-.33,SY+.19,.0,C.chrome,{r:.004}); }
part('chuckguard',root); cyl(.012,.24,'x',-.36,1.36,-.2,C.steel); cyl(.015,.14,'y',-.45,1.3,-.21,C.steel);

/* ---------- carriage and apron ---------- */
part('saddle',gCar); for(const z of[.21,-.2])box(.42,.05,.12,.06,.895,z,CR,{r:.006}); box(.2,.045,.52,.06,.9,0,CR,{r:.005});
part('saddlegib',gCar); for(const x of[-.08,.2]){box(.1,.02,.04,x,.832,-.17,C.iron,{r:.002});hex(.008,.012,'y',x,.818,-.17)}
part('wipers',gCar); for(const s of[-1,1])for(const z of[-.125,.125])box(.008,.03,.08,.06+s*.215,.872,z,C.rubber,{r:.001});
part('apron',gCar); box(.4,.24,.1,.06,.76,.28,CR,{r:.008}); box(.34,.17,.004,.05,.75,.332,NV,flat);
part('apronsight',gCar); cyl(.012,.01,'z',-.1,.71,.334,C.steel); cyl(.0085,.012,'z',-.1,.71,.335,C.oil);
part('apronfill',gCar); cyl(.016,.014,'y',.12,.925,.25,C.dark,{n:24}); part('aprondrain',gCar); hex(.011,.016,'y',-.04,.632,.28,C.brass);
part('aprongears',gCar); cyl(.05,.02,'z',.12,.75,.27,C.iron,{n:28}); cyl(.032,.02,'z',.05,.79,.26,C.iron,{n:22}); cyl(.026,.03,'z',.12,.808,.19,C.steel,{n:18});
part('sadwheel',gCar,.13,.735,.335); cyl(.03,.03,'z',0,0,.015,C.steel); cyl(.034,.03,'z',0,0,.04,C.dark); ring(.088,.011,'z',0,0,.055,C.steel); for(let i=0;i<3;i++){const a=i*2.094+.3;rod(V(0,0,.045),V(Math.cos(a)*.088,S(a)*.088,.055),.008,C.dark)} rod(V(.05,-.07,.055),V(.05,-.07,.13),.013,C.chrome);
part('feedlever',gCar,.02,.675,.336); cyl(.02,.035,'z',0,0,.016,C.steel); rod(V(0,0,.03),V(-.075,.0,.035),.006,C.chrome); rod(V(-.055,0,.034),V(-.105,0,.036),.01,C.dark);
part('halfnut',gCar,-.09,.77,.336); cyl(.018,.03,'z',0,0,.014,C.steel); rod(V(0,0,.024),V(-.06,.04,.05),.006,C.steel); rod(V(-.045,.03,.044),V(-.085,.055,.062),.01,C.dark);
part('halfnuts',gCar); for(const s of[-1,1])box(.05,.024,.045,-.09,.745+s*.022,.275,C.brass,{r:.002});
part('feedclutch',gCar); cyl(.024,.012,'z',.06,.79,.336,CR,{n:28}); hex(.007,.006,'z',.06,.79,.343);
part('oilpump',gCar); cyl(.024,.09,'y',.285,.73,.33,C.steel,{n:24}); cyl(.02,.02,'y',.285,.785,.33,CR,{n:24}); part('oilpull',gCar,.285,.81,.33); cyl(.006,.05,'y',0,0,0,C.steel); cyl(.013,.02,'y',0,.03,0,C.chrome);
part('lublever',gCar,.21,.815,.334); cyl(.01,.014,'z',0,0,.006,C.steel); rod(V(0,0,.01),V(.022,.018,.014),.004,C.dark);
part('oillines',gCar); [[[.26,.75,.31],[.2,.84,.25],[.06,.88,.15],[-.1,.862,.13]],[[.26,.75,.31],[.2,.84,.2],[.12,.87,-.05],[.0,.862,-.15]],[[.26,.75,.31],[.16,.85,.24],[.08,.92,.16],[.06,.93,-.02]]].forEach((p,i)=>{tube(p,.0035,C.brass);lines['w'+i]=new T.CatmullRomCurve3(p.map(q=>V(...q)))});
part('carlock',gCar); hex(.012,.02,'y',.22,.93,.2,C.steel);

/* ---------- cross slide, compound, toolpost ---------- */
part('crossdove',gCar); poly([[-.075,0],[.075,0],[.058,.025],[-.058,.025]],.5,C.steel,.06,.923,0);
part('crossslide',gCross); box(.17,.036,.32,.06,.965,-.06,0x9aa0a3,{r:.003}); part('crossgib',gCross); box(.008,.022,.3,.137,.938,-.06,C.brass,{r:.001}); hex(.006,.01,'z',.137,.938,.105); hex(.006,.01,'z',.137,.938,-.225);
part('crossscrew',gCar,.06,.905,0); thread(.009,.42,'z',0,0,.03); part('crossnut',gCross); box(.03,.03,.04,.06,.908,-.03,C.brass,{r:.002});
part('crosswheel',gCar,.0+.06-.09,.0+.855,.34); cyl(.044,.03,'z',0,0,.0,C.chrome,{n:44}); cyl(.05,.018,'z',0,0,.026,C.steel,{n:44}); rod(V(-.03,-.03,.03),V(-.03,-.03,.09),.009,C.chrome); part('apron',gCar); box(.07,.05,.07,-.03,.86,.3,CR,{r:.005});
part('swivel',gCross); cyl(.082,.03,'y',.06,.998,-.03,C.steel,{n:44});
part('compslide',gComp); box(.25,.05,.1,.09,1.04,-.03,0x8e9498,{r:.003}); part('compgib',gComp); box(.23,.018,.006,.09,1.024,.024,C.brass,{r:.001}); hex(.005,.01,'x',.218,1.024,.024); hex(.005,.01,'x',-.036,1.024,.024);
part('compwheel',gComp,.215,1.04,-.03); cyl(.036,.03,'x',.02,0,0,C.chrome,{n:40}); cyl(.04,.02,'x',.045,0,0,C.steel,{n:40}); rod(V(.05,-.02,.02),V(.1,-.02,.02),.008,C.chrome); part('compscrew',gComp,.1,1.035,-.03); thread(.007,.2,'x',0,0,0);
part('toolpost',gComp); box(.1,.018,.1,.01,1.076,-.03,C.steel,{r:.002}); box(.066,.05,.066,.01,1.11,-.03,C.iron,{r:.002}); box(.1,.018,.1,.01,1.142,-.03,C.steel,{r:.002}); for(const [a,b] of[[-.04,-.04],[0,-.04],[.04,-.04],[-.04,.04],[0,.04],[.04,.04],[-.04,0],[.04,0]]){hex(.006,.03,'y',.01+a,1.165,-.03+b);}
part('postlever',gComp,.01,1.17,-.03); cyl(.02,.04,'y',0,.02,0,C.chrome); rod(V(0,.035,0),V(.1,.05,.03),.008,C.chrome); 
part('tool',gComp); box(.1,.018,.018,-.06,1.108,.0,C.dark,{r:.002}); box(.014,.008,.016,-.112,1.114,.0,C.brass,{r:.001});

/* ---------- leadscrew, feed rod, start rod ---------- */
part('leadscrew',root,.27,.745,.275); thread(.014,1.44,'x',0,0,0,C.steel,.014); part('leadcover'); for(const [x0,x1] of[[-.46,-.17],[.3,1.0]]){box(x1-x0,.075,.006,(x0+x1)/2,.76,.325,C.rubber,{r:0});box(x1-x0,.006,.08,(x0+x1)/2,.8,.29,C.steel,{r:0});}
part('feedrod',root,.27,.69,.275); cyl(.01,1.46,'x',0,0,0,C.steel,{ed:0}); part('startrod',root,.27,.655,.3); cyl(.009,1.46,'x',0,0,0,C.steel,{ed:0});
part('startlever',gCar,.31,.655,.3); cyl(.016,.03,'x',0,0,0,C.dark); rod(V(0,0,0),V(.02,-.03,.07),.006,C.steel); rod(V(.015,-.022,.052),V(.03,-.045,.105),.012,C.red);
part('endbracket'); box(.05,.17,.09,1.04,.715,.27,CR,{r:.005}); part('leadfill'); cyl(.01,.014,'y',1.04,.807,.27,C.brass,{n:18});

/* ---------- tailstock ---------- */
part('tailstock',gTail); box(.2,.05,.27,.82,.895,0,CR,{r:.005}); box(.2,.12,.12,.82,.98,0,CR,{r:.01}); cyl(.055,.24,'x',.82,SY,0,CR); box(.18,.1,.09,.82,1.09,0,CR,{r:.008});
part('quill',gQuill); cyl(.03,.24,'x',.76,SY,0,C.chrome); part('centre',gQuill); cyl(.0008,.045,'x',.615,SY,0,C.steel,{r2:.016}); cyl(.016,.03,'x',.645,SY,0,C.steel);
part('tailwheel',gTail,.96,SY,0); cyl(.022,.05,'x',0,0,0,C.steel); ring(.07,.008,'x',.04,0,0,C.steel); for(let i=0;i<3;i++){const a=i*2.094;rod(V(.025,0,0),V(.04,Math.cos(a)*.07,S(a)*.07),.006,C.steel)} rod(V(.04,.05,.05),V(.1,.05,.05),.009,C.dark);
part('taillock',gTail); rod(V(.75,1.225,0),V(.75,1.29,.05),.006,C.steel);ball(.012,.75,1.295,.054); rod(V(.86,.98,.06),V(.86,1.08,.12),.008,C.steel);ball(.014,.86,1.085,.123);
part('tailoffset',gTail); for(const s of[-1,1])hex(.009,.02,'z',.82,.93,s*.142,C.dark); part('tailoil',gTail); for(const x of[.77,.87])cyl(.007,.008,'y',x,SY+.057,0,C.brass);
part('testbar'); cyl(.02,.88,'x',.165,SY,0,C.chrome,{n:36});

/* ---------- lamp, coolant, DRO ---------- */
part('dro'); { const q=box(.26,.17,.05,-.68,1.53,.02,0x3f79a8,{r:.006}); q.rotation.x=-.12; label(.24,.15,(g,w,h)=>{g.fillStyle='#24547c';g.fillRect(0,0,w,h);g.fillStyle='#0a130c';g.fillRect(w*.08,h*.1,w*.6,h*.42);g.fillStyle='#8dff5a';g.font='bold '+h*.17+'px monospace';g.fillText('X   0.01',w*.12,h*.28);g.fillText('Z 34.490',w*.12,h*.48);g.fillStyle='#e6e9e4';for(let r=0;r<3;r++)for(let c=0;c<5;c++)g.fillRect(w*(.5+c*.09),h*(.58+r*.12),w*.07,h*.09)},-.68,1.532,.047,0,-.12); }
part('scales'); box(1.2,.03,.02,.45,.83,-.2,0x9aa3a8,{r:.002}); part('scales',gCar); box(.02,.03,.34,.17,.95,-.06,0x9aa3a8,{r:.002}); part('droleads'); tube([[-.68,1.47,-.02],[-.6,1.44,-.2],[-.5,1.3,-.33],[-.3,.9,-.32],[-.1,.83,-.22]],.005,C.rubber);
part('coolpipe',gCar); box(.08,.05,.05,.2,.915,-.29,CR,{r:.004}); tube([[.2,.93,-.29],[.2,1.2,-.29],[.19,1.33,-.28]],.01,C.steel); box(.02,.016,.016,.19,1.34,-.28,C.brass,{r:.002}); tube([[.19,1.345,-.28],[.1,1.36,-.22],[0,1.31,-.12],[-.05,1.23,-.05]],.008,C.steel); 
part('coolant'); box(.42,.2,.36,.86,.17,-.02,0x4d5356,{r:.004}); box(.4,.004,.34,.86,.272,-.02,0x9fb7a8,{r:0,ed:0,sh:0}); part('coolpump'); motor(.045,.11,'y',.94,.36,-.1,C.blue); box(.12,.01,.12,.94,.285,-.1,C.steel,{r:.002});
part('lamp',gCar); rod(V(.26,.93,-.28),V(.33,1.25,-.28),.012,C.cast); rod(V(.33,1.25,-.28),V(.16,1.52,-.2),.008,C.cast); cyl(.045,.12,'y',.12,1.55,-.18,C.iron,{r2:.03,rz:.6});
part('cables'); tube([[-.6,1.0,-.34],[-.5,.7,-.36],[.2,.5,-.3],[.8,.45,-.28],[.94,.42,-.16]],.009,C.rubber); tube([[-.82,.93,-.34],[-.8,.6,-.34],[-.82,.42,-.2]],.011,C.rubber);

/* ---------- extra tools ---------- */
prop('tkey',()=>{cyl(.009,.1,'y',0,.05,0,C.dark);rod(V(-.06,.1,0),V(.06,.1,0),.006,C.dark)});
prop('cradle',()=>{box(.2,.05,.3,0,0,0,0xb98548,{r:.003});for(const s of[-1,1])poly([[0,0],[.07,0],[.07,.07]].map(p=>[p[0]*s,p[1]]),.18,0xb98548,s*.07,.02,0,PI/2)});
prop('blade',()=>{cyl(.03,.012,'y',0,.006,0,C.blue)});

/* ---------- movement ---------- */
const spin=a=>{gSpin.rotation.x=a;parts.endgears[0].rotation.x=a;parts.endgears[1].rotation.x=-a*.53;parts.endgears[2].rotation.x=a*.68;parts.endgears[3].rotation.x=-a*.87;parts.pulleys[0].rotation.x=a*2;parts.pulleys[1].rotation.x=a*3.4;P1('leadscrew').rotation.x=-a*.25;P1('feedrod').rotation.x=-a*.25};
const car=v=>{gCar.position.x=v;rot('sadwheel','z',-v*14)}, crossTo=v=>{gCross.position.z=v;rot('crossscrew','z',v*60);rot('crosswheel','z',v*60)}, compTo=v=>{gComp.position.x=v;rot('compscrew','x',v*60);rot('compwheel','x',v*60)}, tailTo=v=>{gQuill.position.x=-v;rot('tailwheel','x',v*40)};
const cover=k=>{cv.rotation.y=k*1.9}, cab=k=>{parts._cab[0].rotation.y=k*1.9}, guard=k=>{gu.rotation.x=-k*1.35}, bcov=k=>{const g=P1('basecover');g.position.z=k*.6;g.visible=k<.97};
const noChuck=()=>['chuck','chuckface','jaws','camlocks','bar'].forEach(i=>parts[i].forEach(g=>g.visible=false));
const ways=(t,l=[0,1,2])=>l.forEach(i=>run(lines['w'+i],t,4,.35,.9));
const A={
 /* end cover open */
 cover(t){cover(there(cyc(t,6)))}, covertool(t,n,id){cover(1);slide(t*.8,id,n,.04)}, geargrease(t){cover(1);spin(t*.8);const a=V(-1.03,1.11,.04);const p=show('brush',a.x-.01,a.y,a.z);p.rotation.z=1.2}, gearlash(t){cover(1);const k=S(t*4)*.03;parts.endgears[1].rotation.x=k;slide(t*.2,'endgears','torch',.02)}, geardrive(t){cover(1);spin(t*1.5)},
 beltpress(t){cover(1);bcov(1);P1('belts').position.z=-Math.abs(S(t*1.6))*.012;const p=show('push',-1.05,.7,-.02+S(t*1.6)*.01);p.rotation.y=PI/2}, beltrun(t){cover(1);bcov(1);spin(t*1.4)}, belttool(t,n,id){cover(1);bcov(1);slide(t*.8,id,n,.03)}, beltbolt(t){cover(1);bcov(1);P1('motor').position.y=-there(cyc(t,5))*.02;const p=show('spanner',-.84,.19,.0);p.rotation.y=-S(t*2)*.4},
 headdrain(t){cover(1);const a=at('headdrain');show('pan',a.x-.12,.62,a.z).scale.setScalar(.7);for(let k=0;k<6;k++){const u=(t*1.4+k/6)%1;drop(V(a.x-.02-u*.06,a.y-u*u*.22,a.z),1.1)}},
 cab(t,n,id){cab(ez(t/1.5));if(n&&t>1.2){const p=show(n,-.76+S(t)*.08,1.1,-.36);p.rotation.x=-PI/2}}, cabmeter(t){cab(ez(t/1.5));if(t>1.2)show('meter',-.76+S(t)*.05,1.1,-.38).rotation.y=PI},
 run(t){spin(t*9)}, slow(t){spin(t*2.5)}, handturn(t){spin(S(t*.8)*2)}, rundown(t){const u=t%6,w=14;spin(u<2?u*w:2*w+w*Math.min(u-2,3)-w/6*Math.min(u-2,3)**2)},
 speedchange(t){const u=cyc(t,5);rot('speedlevers','z',ez((u-.3)*4)*.8-ez((u-.8)*5)*.8);spin(u*1.2)}, startlever(t){const u=cyc(t,5),k=u>.1&&u<.6?1:0;rot('startlever','x',-k*.4);rot('startrod','x',-k*.4);spin(Math.min(u,.6)*12*(k||u>=.6?1:0))},
 estoptest(t){const u=cyc(t,5);P1('estop').position.z=.296-(u>.45&&u<.95?.007:0);spin(u<.45?u*45:20+4*(1-Math.exp(-(u-.45)*12)))},
 guardup(t){guard(there(cyc(t,5)))}, guardopen(t){guard(1)}, guardtest(t){guard(1);const u=cyc(t,3);rot('startlever','x',-(u>.3&&u<.7?1:0)*.4)},
 camlock(t){guard(1);gSpin.rotation.x=-.3;const k=ez(cyc(t,3)*1.6)*PI*.6;const a=at('camlocks');const p=show('tkey',-.435,SY+.095,0);p.rotation.y=k}, chuckoff(t){guard(1);const k=there(cyc(t,7));show('cradle',-.33+k*.25,SY-.19,0);gChuck.position.x=k*.25}, nosewipe(t){guard(1);noChuck();const p=show('rag',-.415,SY+.06+S(t*2)*.02,S(t*2.4)*.05);p.rotation.z=-PI/2},
 jawwind(t){guard(1);const k=(1-Math.cos(t*1.4))/2;['bar'].forEach(i=>P1(i).visible=false);show('tkey',-.33,SY+.13,0).rotation.y=t*1.5}, jawbrush(t){guard(1);P1('bar').visible=false;const p=show('brush',-.265,SY+S(t*3)*.05,.03);p.rotation.z=-PI/2}, chuckoil(t){guard(1);P1('bar').visible=false;const p=show('can',-.29,SY+.17,0);drop(V(-.29,SY+.17-cyc(t,1)**2*.03,0),1)},
 indspindle(t){guard(1);noChuck();spin(t*1.4);indic(V(-.435,SY+.09,0),null,S(t*1.4)*.3)}, indaxial(t){guard(1);noChuck();spin(t*1.4);indic(V(-.42,SY+.03,0),qx(-1),S(t*1.4)*.25)}, rockspin(t){guard(1);noChuck();const k=Math.max(0,S(t*4));gSpin.position.y=SY+k*.002;indic(V(-.435,SY+.09+k*.002,0),null,k*.8)},
 car(t){car((1-Math.cos(t*.7))*.2)}, carwipe(t){car((1-Math.cos(t*.7))*.2);slide(t,'bedways','rag',.12)}, cross(t){crossTo(-(1-Math.cos(t*.9))*.05)}, comp(t){compTo((1-Math.cos(t*.9))*.025)}, slides(t){crossTo(-(1-Math.cos(t*.9))*.05);compTo((1-Math.cos(t*.7))*.025)}, tail(t){tailTo((1-Math.cos(t*.9))*.04)}, tailmove(t){gTail.position.x=-(1-Math.cos(t*.8))*.1},
 lashcross(t){const k=S(t*1.2),m=Math.max(0,Math.abs(k)-.5)*Math.sign(k)*.012;rot('crosswheel','z',k*1.2);rot('crossscrew','z',k*1.2);gCross.position.z=m;indic(V(.06,.965,-.06-.16+m),new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(N.y,V(0,0,-1),V(-1,0,0))),m*110)}, lashcomp(t){const k=S(t*1.2),m=Math.max(0,Math.abs(k)-.5)*Math.sign(k)*.01;rot('compwheel','x',k*1.2);gComp.position.x=m;indic(V(-.035+m,1.045,-.03),qx(-1),m*110)},
 gibturn(t,id){const k=S(t*1.2);parts[id][0].position[id==='compgib'?'x':'z']=k*.003;const a=at(id);const p=show('hexkey',a.x,a.y,a.z);p.rotation[id==='compgib'?'z':'x']=id==='compgib'?-PI/2:PI/2;p.rotateY(k*1.4)}, rocksad(t){const k=S(t*3.5);gCar.position.y=Math.max(0,k)*.002;indic(V(-.02,.92+Math.max(0,k)*.002,.2),null,k*.8)}, rockpost(t){const k=S(t*3.5);P1('toolpost').rotation.z=k*.004;P1('tool').rotation.z=k*.004;show('push',-.13,1.115+k*.004,.02)},
 shot(t){const u=cyc(t,3),k=u<.35?ez(u/.35):1-ez((u-.35)/.5);P1('oilpull').position.y=.81+k*.035;rot('lublever','z',.9);ways(t)}, shotlever(t){rot('lublever','z',there(cyc(t,4))*.9)}, wayoil(t){ways(t);car((1-Math.cos(t*.7))*.12)},
 feedrun(t){spin(t*6);car(-((t*.02)%.18)+.1);rot('feedlever','z',.35)}, clutch(t){spin(t*6);const k=there(cyc(t,5));rot('feedlever','z',.35);P1('feedclutch').rotation.z=0;show('push',.26,.735,.42).rotation.y=PI}, halfnut(t){const k=there(cyc(t,4));rot('halfnut','z',-k*.8);parts.halfnuts[0].children[0].position.y=.745-.022-(1-k)*.012;parts.halfnuts[0].children[1].position.y=.745+.022+(1-k)*.012;P1('leadscrew').rotation.x=-t*2},
 rodspin(t){P1('leadscrew').rotation.x=-t*2;P1('feedrod').rotation.x=-t*2}, rodbrush(t){P1('leadscrew').rotation.x=-t*2;const p=show('brush',.45+S(t*.5)*.2,.76,.285);p.rotation.z=.4},
 level(t){const u=t%9,p=show('level',u<3?.35:u<6?.35:.85,u<3?.868:.868,u<3?.15:0);gTail.visible=true;p.rotation.y=u<3?0:PI/2;p.userData.b.position.x=S(t*1.5)*.012*Math.exp(-(u%3)*.6);if(u>=3)p.scale.set(1.6,1,1)},
 postturn(t){const k=there(cyc(t,5));rot('postlever','y',k*1.2)},
 testcut(t){spin(t*10);const u=cyc(t,8);gCross.position.z=.03;gCar.position.x=.045-u*.09;gComp.position.x=-.02;for(let k=0;k<6;k++){const q=(t*2.1+k*.17)%1;drop(V(-.1+gCar.position.x-.03+q*.04,SY-.02-q*q*.2,.06+q*.05),.7)}}, micbar(t){show('mic',-.21+Math.floor(t/2)%2*.03,SY+.0,0).rotation.set(0,PI/2,0)},
 barcheck(t){const u=(1-Math.cos(t*.6))/2;car(.05+u*.4);crossTo(0);indic(V(.05+u*.4+.05,SY,.02),new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(N.y,V(0,0,1),V(1,0,0))),(u-.5)*.5)}, offset(t){const k=S(t*1.2);gTail.position.z=k*.004;const p=show('hexkey',.82,.93,.15);p.rotation.x=PI/2;p.rotateY(k*1.6)},
 dropull(t){const u=(1-Math.cos(t*.8))*.1;car(u)}, cool(t){for(let k=0;k<8;k++){const u=(t*1.8+k/8)%1;drop(V(-.05-u*.03,1.225-u*u*.2,-.05),1.1)}}, pumpout(t){const k=there(cyc(t,5));P1('coolpump').position.set(0,.02*k,-.55*k)}, tankout(t,n){const k=ez(t/1.4);P1('coolant').position.z=-.5*k;P1('coolpump').position.z=-.5*k;if(n&&t>1.2){const p=show(n,.8+S(t)*.08,.29,-.52);}},
 brakelook(t){cover(1);spin(t*.8);slide(t*.4,'brake','torch',.02)}
};
const OPEN=/^(cover|gear(grease|lash|drive)|belt|headdrain|cab|brakelook|tankout|pumpout|guard|camlock|chuckoff|nosewipe|jaw|chuckoil|ind(spindle|axial)|rockspin)/;
return {A, home:{c:[0,.85,0],d:3.2}, settle:new Set(['cab','cabmeter','tankout']),
 INNER:'headoil headgears spinbearings spindle endgears quadrant pulleys belts motor brake aprongears halfnuts oillines crossscrew crossnut crossgib compscrew compgib saddlegib leadscrew rack headdrain coolant coolpump feedrod'.split(' '),
 ghost(ids,a){ if(OPEN.test(a[0]))return ids.some(i=>'headoil headgears spinbearings'.split(' ').includes(i)); if(a[0]==='gibturn'||a[0]==='rodbrush')return null; return null; },
 before(t,on,an){ P1('testbar').visible=on.has('testbar'); parts.testbar[0].visible=on.has('testbar'); if(on.has('testbar')){P1('bar').visible=false;P1('jaws').visible=true} if(['spindle','camlocks'].some(i=>on.has(i))&&!OPEN.test(an[0]))guard(1); },
 DIR:{B:[.3,.45,-1],LB:[-1,.35,.12],BL:[-.6,.4,-.9]},
 SPOT:{base:[-.76,.45,.251,'z'],levelbolts:[-.52,.042,.2],tray:[.45,.622,.24],bed:[.45,.75,.156,'z'],bedways:[.5,.866,.15],rack:[.5,.81,.172,'z'],splash:[.5,1.1,-.354,'z'],headstock:[-.5,1.38,.251,'z'],topmat:[-.72,1.43,.05],speedlevers:[-.73,1.31,.3,'z'],feedlevers:[-.68,1.1,.29,'z'],headsight:[-.755,1.145,.263,'z'],headfill:[-.52,1.444,-.12],headdrain:[-1.01,.905,-.16,'-x'],headoil:[-.6,.975,.15],headgears:[-.62,1.27,0],gearbox:[-.95,.66,.286,'z'],gearlevers:[-.72,.72,.33,'z'],gearsight:[-.87,.72,.296,'z'],gearfill:[-.86,.905,.272],geardrain:[-.92,.61,.309,'z'],panel:[-.512,.84,.297,'z'],startbtn:[-.512,.82,.312,'z'],jogbtn:[-.512,.74,.312,'z'],lampsw:[-.512,.69,.312,'z'],coolsw:[-.512,.64,.312,'z'],estop:[-.512,.78,.325,'z'],cabinet:[-.85,1.25,-.376,'-z'],isolator:[-.88,1.13,-.386,'-z'],endcover:[-1.142,1.15,.05,'-x'],endgears:[-1.034,1.09,.09,'-x'],quadrant:[-1.008,.98,.13,'-x'],pulleys:[-1.077,1.13,-.14,'-x'],belts:[-1.07,.72,-.14,'-x'],motor:[-.84,.395,-.14],brake:[-1.105,1.14,-.14],basecover:[-1.091,.4,0,'-x'],spindle:[-.435,SY+.09,0],spinbearings:[-.49,SY+.066,0],camlocks:[-.435,SY+.095,.03],chuck:[-.325,SY+.136,0],chuckface:[-.277,SY+.08,.06,'x'],jaws:[-.24,SY+.11,.0],bar:[-.18,SY,0,'x'],chuckguard:[-.33,SY+.2,.02],saddle:[-.1,.92,.21],saddlegib:[.2,.812,-.17],wipers:[.279,.875,.125,'x'],apron:[.22,.68,.332,'z'],apronsight:[-.1,.71,.341,'z'],apronfill:[.12,.933,.25],aprondrain:[-.04,.624,.28],aprongears:[.12,.8,.27],sadwheel:[.13,.735,.41,'z'],feedlever:[-.04,.675,.375,'z'],halfnut:[-.14,.8,.38,'z'],halfnuts:[-.09,.78,.275],feedclutch:[.06,.79,.347,'z'],oilpump:[.285,.797,.33],oilpull:[.285,.85,.33],lublever:[.225,.825,.345,'z'],oillines:[.18,.85,.22],carlock:[.22,.942,.2],crossdove:[.06,.95,.2],crossslide:[.12,.984,.06],crossgib:[.137,.938,.112,'z'],crossscrew:[.06,.914,.2],crossnut:[.06,.925,-.03],crosswheel:[-.03,.89,.36],swivel:[.06,1.015,.04],compslide:[.16,1.066,-.03],compgib:[.224,1.024,.024,'x'],compwheel:[.27,1.075,-.03],compscrew:[.1,1.042,-.03],toolpost:[.01,1.152,-.03],postlever:[.01,1.212,-.03],tool:[-.08,1.118,.0],leadscrew:[.45,.76,.285],leadcover:[.6,.76,.329,'z'],feedrod:[.6,.7,.285],startrod:[.7,.665,.31],startlever:[.335,.62,.39],endbracket:[1.04,.74,.316,'z'],leadfill:[1.04,.815,.27],tailstock:[.86,SY-.05,.056,'z'],quill:[.68,SY+.03,0],centre:[.63,SY+.015,0],tailwheel:[1.0,SY+.078,0],taillock:[.75,1.305,.054],tailoffset:[.82,.93,.155,'z'],tailoil:[.77,SY+.062,0],testbar:[.3,SY+.02,0],dro:[-.68,1.6,.05,'z'],scales:[.45,.848,-.2],droleads:[-.5,1.3,-.33],coolpipe:[.2,1.2,-.28],coolant:[.78,.275,-.05],coolpump:[.94,.42,-.1],lamp:[.12,1.6,-.18],cables:[.2,.51,-.3,'-z']},
 DVIEW:{levelbolts:'FR',headdrain:'LB',endcover:'LB',endgears:'LB',quadrant:'LB',pulleys:'LB',belts:'LB',motor:'LB',brake:'LB',basecover:'LB',cabinet:'BL',isolator:'BL',splash:'FR',headstock:'F',speedlevers:'F',feedlevers:'F',headsight:'F',gearbox:'F',gearlevers:'F',gearsight:'F',geardrain:'F',gearfill:'RT',headfill:'RT',topmat:'T',panel:'F',startbtn:'F',jogbtn:'F',lampsw:'F',coolsw:'F',estop:'F',apron:'F',apronsight:'F',aprongears:'F',feedlever:'F',halfnut:'F',feedclutch:'F',sadwheel:'F',crosswheel:'F',dro:'F',cables:'B',coolant:'B',coolpump:'B',scales:'B',saddlegib:'B'}};
}); }
