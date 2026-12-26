/* 3D Jones & Shipman 540 surface grinder, built from simple shapes at real size in metres. X = operator's right, Y = up, Z = toward the operator.
   The outside follows the machine itself. The hydraulic unit, belt drive and spindle inside are a general layout. */
function makeMill(host,onPick){ return machineKit(host,onPick,K=>{
const {T,V,C,PI,S,root,parts,G,mv,pivot,part,mesh,box,cyl,hex,ball,ring,rod,tube,prof,thread,label,sign,bolt,lever,hand,dialRing,motor,prop,props,drop,show,put,ez,cyc,there,P1,rot,slide,lines,run,at}=K;
const GY=0x5d666d, DK=0x464e55, SY=1.25, WZ=.1, R=.089, CT=.955, CZ=.1;
const gSad=mv(), gTab=mv(gSad), gHead=mv(), gTank=mv();
const poly=(pts,d,c,x,y,z,ry=0)=>{const s=new T.Shape();pts.forEach((p,i)=>s[i?'lineTo':'moveTo'](...p));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);if(ry)g.rotateY(ry);return mesh(g,c,x,y,z)};

/* ---------- base, column ---------- */
part('base'); poly([[-.39,.04],[.39,.04],[.39,.1],[.31,.2],[.27,.62],[-.27,.62],[-.31,.2],[-.39,.1]],.92,GY,0,0,-.1); box(.5,.05,.82,0,.635,-.1,DK,{r:.004});
label(.3,.085,(g,w,h)=>{g.fillStyle='#1f5f9e';g.fillRect(0,0,w,h);g.strokeStyle='#dfe7ee';g.lineWidth=8;g.strokeRect(10,10,w-20,h-20);g.fillStyle='#fff';g.font='bold '+h*.36+'px Arial';g.textAlign='center';g.fillText('JONES\u00b7SHIPMAN',w/2,h*.5);g.font=h*.2+'px Arial';g.fillText('LEICESTER ENGLAND',w/2,h*.8)},-.02,.23,.3615);
part('levelbolts'); for(const [x,z] of[[-.33,.3],[.33,.3],[0,-.52],[-.33,-.5],[.33,-.5]]){cyl(.035,.014,'y',x,.007,z,C.steel);cyl(.011,.12,'y',x,.06,z,C.steel,{ed:0});hex(.018,.018,'y',x,.115,z)}
part('coverR'); poly([[-.075,-.09],[.075,-.09],[.075,.04],[.04,.09],[-.04,.09],[-.075,.04]],.01,DK,.255,.27,.366); for(const [x,y] of[[.19,.19],[.32,.19],[.255,.35]])cyl(.006,.008,'z',x,y,.374,C.steel);
part('column'); poly([[-.21,.62],[.21,.62],[.21,.85],[.26,1.0],[.26,1.42],[.17,1.58],[-.17,1.58],[-.26,1.42],[-.26,1.0],[-.21,.85]],.1,GY,0,0,-.52); for(const s of[-1,1])box(.06,.95,.26,s*.18,1.1,-.36,GY,{r:.006}); box(.36,.02,.3,0,1.59,-.42,GY,{r:.006});
part('colways'); for(const s of[-1,1])box(.035,.8,.05,s*.13,1.12,-.225,C.steel,{r:.002});
part('vertscrew',root,0,1.1,-.3); thread(.014,.74,'y',0,0,0);
part('vertnut',gHead); box(.08,.06,.07,0,1.14,-.3,C.brass,{r:.003});

/* ---------- saddle and controls ---------- */
part('crossways'); for(const s of[-1,1])box(.05,.03,.66,s*.17,.675,-.04,C.steel,{r:.002});
part('saddle',gSad); box(.86,.07,.32,0,.735,.08,DK,{r:.006}); box(.56,.14,.13,.06,.735,.31,GY,{r:.014}); box(.54,.012,.13,.06,.812,.3,DK,{r:.003});
part('tableways',gSad); box(.84,.02,.045,0,.777,.02,C.steel,{r:.001}); { const m=mesh(new T.BoxGeometry(.84,.03,.03),C.steel,0,.774,.16); m.rotation.x=PI/4; }
part('crossscrew',gSad,.12,.69,.06); thread(.011,.5,'z',0,0,0);
part('cylinder',gSad); cyl(.022,.62,'x',0,.755,.09,C.iron); for(const s of[-1,1])cyl(.027,.025,'x',s*.31,.755,.09,C.steel);
part('cylinder',gTab); cyl(.009,.98,'x',0,.755,.09,C.chrome,{ed:0}); for(const s of[-1,1])box(.016,.05,.04,s*.485,.775,.09,C.iron,{r:.002});
part('valve',gSad); box(.16,.08,.09,.18,.765,.24,C.iron,{r:.005});
part('dirlever',gSad,.13,.82,.31); cyl(.02,.03,'y',0,.015,0,C.dark); box(.024,.02,.12,0,.035,.035,C.dark,{r:.007}); box(.016,.06,.016,0,.03,-.055,C.iron,{r:.003});
part('speedlever',gSad,.24,.82,.3); cyl(.022,.035,'y',0,.018,0,C.dark); box(.13,.02,.028,.045,.042,0,C.dark,{r:.007});
part('parkknob',gSad,-.03,.82,.32); cyl(.012,.035,'y',0,.018,0,C.steel); ball(.015,0,.044,0,C.dark);
part('crosswheel',gSad,.12,.71,.385); dialRing(.072,.04,.02); hand(.082,.05);
part('crossfeed',gSad,.29,.79,.36); cyl(.026,.05,'y',0,.0,0,C.steel); cyl(.03,.02,'y',0,.036,0,C.iron); rod(V(.0,.01,.0),V(.07,.02,.02),.008,C.dark);
part('tablewheel',gSad,-.24,.7,.39); cyl(.036,.06,'z',0,0,.0,GY); cyl(.13,.012,'z',0,0,.075,0x8fa0ab); ring(.128,.01,'z',0,0,.077,C.chrome); cyl(.018,.03,'z',0,0,.09,C.steel); rod(V(.08,-.085,.08),V(.08,-.085,.18),.013,C.dark);
part('rack',gSad,-.24,.772,.232); cyl(.02,.025,'z',0,0,0,C.brass,{n:14}); cyl(.008,.17,'z',0,-.02,.09,C.steel,{ed:0});
part('rack',gTab); box(.72,.012,.02,0,.797,.232,C.steel,{r:.001});
part('downshaft'); cyl(.024,.42,'z',.4,.66,.25,GY); box(.12,.09,.12,.32,.66,.1,GY,{r:.008});
part('downwheel',root,.4,.66,.5); cyl(.094,.016,'z',0,0,.0,C.iron); dialRing(.08,.04,.018); ring(.09,.009,'z',0,0,.05,C.chrome); box(.16,.02,.01,0,0,.05,C.iron,{r:.003}); rod(V(.075,.02,.05),V(.075,.02,.15),.012,C.dark);
part('microknob',root,.4,.735,.51); box(.03,.02,.05,0,.0,.02,C.steel,{r:.004}); cyl(.013,.03,'z',.0,.012,.055,C.chrome,{n:18});

/* ---------- table, guard, chuck ---------- */
part('table',gTab); box(1.05,.045,.2,0,.835,.1,GY,{r:.004}); box(1.02,.005,.16,0,.859,.1,C.iron,{r:.001}); for(const s of[-1,1])cyl(.018,.03,'x',s*.535,.83,.18,C.dark);
part('dogs',gTab); box(.9,.018,.008,0,.835,.205,C.steel,{r:.001}); for(const x of[-.12,.38]){box(.035,.034,.022,x,.835,.215,C.iron,{r:.003});cyl(.007,.025,'z',x,.835,.235,C.chrome)}
part('splash',gTab); box(1.1,.006,.34,0,.868,.09,0x6b757c,{r:0}); box(.006,.24,.34,-.55,.985,.09,0x6b757c,{r:0}); box(.5,.15,.006,-.3,.94,-.08,0x6b757c,{r:0}); poly([[-.55,.87],[-.2,.87],[-.2,.95],[-.35,1.09],[-.55,1.1]],.006,0x6b757c,0,0,.26); box(.72,.04,.006,.19,.888,.26,0x6b757c,{r:0}); box(.006,.1,.34,.55,.918,.09,0x6b757c,{r:0});
const g=grinderKit(K,{SY,WZ,R,CT,CZ,CW:.42,CD:.15,CH:.078,gSad,gTab,gHead,gc:GY,amp:.22,up:.15,w:.019,sl:.36,spin:a=>{if(parts.pulley)rot('pulley','z',-a);if(parts.motorpulley)rot('motorpulley','z',-a*1.5)},arm:v=>{P1('dirlever').rotation.y=v*.45},chuckOn:k=>{if(parts.chucklever)P1('chucklever').rotation.z=-k*2.4}});
part('chucklever',gTab,.225,.915,.1); cyl(.013,.03,'x',.012,0,0,C.steel); rod(V(.03,0,0),V(.03,.012,.12),.006,C.chrome); ball(.01,.03,.012,.125,C.dark);

/* ---------- wheel head ---------- */
part('head',gHead); poly([[-.1,1.02],[.1,1.02],[.17,1.12],[.17,1.36],[.09,1.46],[-.09,1.46],[-.17,1.36],[-.17,1.12]],.22,GY,0,0,-.09); cyl(.05,.05,'z',0,SY,.03,DK);
part('headgib',gHead); box(.01,.34,.04,.153,1.24,-.215,C.brass,{r:.001}); for(const y of[1.12,1.24,1.36])hex(.007,.014,'x',.176,y,-.17);
part('bearings',g.gSpin); for(const z of[-.02,-.15]){cyl(.042,.05,'z',0,0,z,C.brass);}
part('spindlesight',gHead); cyl(.018,.008,'x',.173,1.19,-.08,C.brass); cyl(.013,.01,'x',.174,1.19,-.08,C.oil);
part('spindlefill',gHead); cyl(.014,.02,'y',.03,1.468,-.08,C.brass); hex(.012,.014,'y',.03,1.484,-.08,C.brass);
part('spindledrain',gHead); hex(.01,.014,'y',.06,1.014,-.08,C.brass);
part('pulley',gHead,0,SY,-.66); cyl(.036,.05,'z',0,0,0,C.iron); cyl(.012,.44,'z',0,0,.2,C.steel,{ed:0});
part('beltmotor',gHead); motor(.085,.2,'z',0,.98,-.8,DK); part('motorpulley',gHead,0,.98,-.66); cyl(.055,.05,'z',0,0,0,C.iron); cyl(.012,.06,'z',0,0,-.03,C.steel,{ed:0});
part('dampers',gHead); box(.24,.02,.2,0,.885,-.8,C.iron,{r:.003}); for(const x of[-.09,.09])for(const z of[-.87,-.73]){cyl(.016,.03,'y',x,.86,z,C.rubber);hex(.008,.01,'y',x,.9,z)} box(.24,.02,.26,0,.835,-.76,GY,{r:.003});
part('belt',gHead); { const y1=.98,y2=SY,a=.055,b=.036; for(const s of[-1,1])rod(V(s*a,y1,-.66),V(s*b,y2,-.66),.0,C.rubber); for(const s of[-1,1]){const L=Math.hypot(a-b,y2-y1);const m=box(.004,L,.036,s*(a+b)/2,(y1+y2)/2,-.66,0x8a5a33,{r:0,ed:0});m.rotation.z=s*Math.atan2(a-b,y2-y1)} for(const [y,r,q] of[[y2,b,0],[y1,a,PI]]){const m=mesh(new T.CylinderGeometry(r+.002,r+.002,.036,24,1,true,0,PI),0x8a5a33,0,y,-.66,{ed:0});m.rotation.set(PI/2,q?-PI/2:PI/2,0);m.rotation.order='XYZ';} }
part('beltcover',gHead); box(.16,.44,.09,0,1.12,-.66,GY,{r:.012,opacity:1});
part('nozzle',gHead); tube([[.13,1.42,-.02],[.17,1.36,.06],[.15,1.22,.12],[.11,1.18,.1]],.007,C.steel); cyl(.006,.03,'x',.1,1.175,.1,C.brass); hex(.009,.02,'y',.155,1.3,.09,C.brass);
part('lamp',gHead); tube([[-.12,1.45,-.12],[-.2,1.66,.02],[-.2,1.6,.16],[-.17,1.47,.24]],.008,C.steel); cyl(.03,.07,'y',-.165,1.44,.25,C.dark); cyl(.055,.1,'y',-.165,1.36,.25,C.dark,{r2:.032}); 

/* ---------- electrics ---------- */
part('isobox'); box(.1,.13,.12,-.36,.56,.26,C.dark,{r:.006}); part('isolator',root,-.36,.56,.32); cyl(.022,.01,'z',0,0,.004,C.dark); box(.014,.045,.016,0,0,.014,C.red,{r:.003});
part('starter'); box(.12,.19,.1,-.37,.37,.27,0xd8cfae,{r:.004}); cyl(.012,.014,'z',-.39,.32,.326,C.red); cyl(.012,.014,'z',-.35,.32,.326,C.green); bolt(.035,.035,-.37,.42,.3208);
part('panel'); { const q=box(.3,.14,.012,.03,.52,.372,0xd9d0b0,{r:.002}); } part('buttons'); box(.14,.034,.022,.03,.51,.385,C.dark,{r:.003}); part('buttons',root,.03,.51,.396); for(const x of[-.042,0,.042])box(.032,.022,.012,x,0,.003,C.red,{r:.002}); 
part('cables'); tube([[-.36,.63,.24],[-.42,.8,.05],[-.36,1.0,-.45],[-.2,1.05,-.72],[-.09,1.02,-.8]],.012,0xa9aea8); tube([[-.42,.37,.27],[-.5,.1,.24],[-.7,.03,.2],[-.78,.25,.2],[-.82,.5,.2]],.012,0xa9aea8);

/* ---------- hydraulic unit in the base, slides out at the back ---------- */
part('hydtank',gTank); for(const [w,d,x,z] of[[.4,.008,0,-.5],[.4,.008,0,-.06],[.008,.44,-.2,-.28],[.008,.44,.2,-.28]])box(w,.2,d,x,.2,z,C.cream,{r:.001}); box(.4,.008,.44,0,.105,-.28,C.cream,{r:.001}); box(.385,.004,.425,0,.245,-.28,C.oil,{r:0,ed:0,sh:0});
part('hydmotor',gTank); motor(.065,.16,'x',-.06,.43,-.36,DK); box(.36,.012,.15,0,.33,-.41,C.cast,{r:.002});
part('pump',gTank); box(.07,.08,.08,.07,.27,-.22,C.iron,{r:.004}); cyl(.01,.1,'x',.12,.27,-.22,C.steel); cyl(.007,.09,'y',.05,.2,-.22,C.steel);
part('chain',gTank); cyl(.026,.012,'x',.14,.43,-.36,C.iron,{n:14}); cyl(.026,.012,'x',.14,.27,-.22,C.iron,{n:14}); cyl(.01,.1,'x',.08,.43,-.36,C.steel); { const a=Math.atan2(.16,-.14),nx=Math.sin(a)*.026,ny=-Math.cos(a)*.026; for(const s of[-1,1])rod(V(.14,.43+s*.026*Math.cos(a),-.36+s*.026*Math.sin(a)),V(.14,.27+s*.026*Math.cos(a),-.22+s*.026*Math.sin(a)),.005,C.brass); }
part('basket',gTank); cyl(.045,.09,'y',-.11,.25,-.15,0xc9b06a,{n:28}); ring(.046,.004,'y',-.11,.296,-.15,C.steel);
part('hydfilter',gTank); cyl(.03,.09,'y',.05,.155,-.22,0xc9b06a,{n:24}); for(const y of[.11,.2])cyl(.032,.006,'y',.05,y,-.22,C.steel);
part('hoses'); lines.p=null; const H1=[[.1,.3,-.2],[.17,.42,-.02],[.2,.6,.1],[.19,.74,.2]],H2=[[.14,.74,.22],[.05,.6,.08],[-.05,.45,-.06],[-.11,.31,-.15]]; for(const q of[H1,H2]){tube(q,.009,C.rubber);for(const e of[q[0],q[3]])ball(.012,...e,C.steel)} lines.up=new T.CatmullRomCurve3(H1.map(p=>V(...p))); lines.back=new T.CatmullRomCurve3(H2.map(p=>V(...p)));
part('oilsight'); cyl(.022,.01,'x',.295,.32,-.25,C.brass); cyl(.016,.012,'x',.296,.32,-.25,C.oil);
part('rearcover'); box(.44,.4,.012,0,.34,-.565,DK,{r:.003}); for(const x of[-.19,.19])for(const y of[.17,.51])hex(.008,.012,'z',x,y,-.575);
part('waylines'); [[[.19,.74,.2],[.1,.78,.16],[-.1,.785,.16]],[[.19,.74,.2],[.0,.775,.06],[.16,.785,.02]],[[.19,.72,.2],[.17,.7,.1],[.17,.695,-.05]],[[.19,.72,.2],[-.1,.7,.12],[-.17,.695,-.05]]].forEach((p,i)=>{tube(p,.004,C.brass);lines['w'+i]=new T.CatmullRomCurve3(p.map(q=>V(...q)))});

/* ---------- coolant ---------- */
part('coolant'); for(const [w,d,x,z] of[[.3,.006,0,-.2],[.3,.006,0,.2],[.006,.4,-.15,0],[.006,.4,.15,0]])box(w,.4,d,-.82+x,.21,.12+z,0x6d6a58,{r:0}); box(.3,.006,.4,-.82,.012,.12,0x6d6a58,{r:0}); box(.29,.004,.39,-.82,.27,.12,0x9fb7a8,{r:0,ed:0,sh:0});
part('coolpump'); box(.14,.012,.16,-.8,.415,.2,C.steel,{r:.002}); motor(.05,.1,'y',-.8,.48,.2,0x7d868c); cyl(.02,.24,'y',-.8,.28,.2,C.iron); tube([[-.8,.38,.14],[-.7,.6,-.05],[-.42,1.0,-.36],[-.1,1.52,-.3],[.05,1.5,-.12],[.13,1.42,-.02]],.009,C.rubber);

/* ---------- movement ---------- */
prop('trolley',()=>{box(.5,.03,.54,0,.32,0,0x3d79a8,{r:.004});for(const x of[-.21,.21])for(const z of[-.22,.22]){cyl(.012,.26,'y',x,.18,z,C.steel);cyl(.035,.025,'x',x,.035,z,C.rubber)}});
const drained=parts.hydtank[0].children.slice(-1)[0];
const {A:GA,yMove,gSpin}=g, tank=k=>{gTank.position.set(0,.24*k,-.62*k);if(k>.02)show('trolley',0,.24*k-.24,-.9);if(k>.9)drained.visible=false;P1('rearcover').visible=k<.02;parts.hoses.forEach(q=>q.visible=k<.02)};
const oilUp=(t,s=.35)=>{run(lines.up,t,5,s);run(lines.back,t,5,s)}, ways=t=>{for(let i=0;i<4;i++)run(lines['w'+i],t,3,.3,.8)};
const cover=k=>{P1('beltcover').position.set(0,.0,-.36*k);P1('beltcover').visible=k<.98};
const A=Object.assign(GA,{
 tankout(t){tank(there(cyc(t,7)))}, tanktool(t,n,id){tank(ez(t/1.4));if(t>1.2)if(id==='hydfilter')P1(id).position.set(.05,.26,0);slide(t*.8,id,n,.06)}, tankopen(t){tank(ez(t/1.4))}, basketout(t){tank(1);const k=there(cyc(t,5));P1('basket').position.set(-.04*k,k*.15,0)}, 
 chainflex(t){tank(1);const k=S(t*5)*.004;P1('chain').position.y=k;const p=show('push',.2,.36,-.3-.62);p.rotation.y=PI/2-.6;p.position.set(.14,.36+k+.24,-.27-.62+S(t*5)*.01)},
 tankpour(t){tank(1);drained.visible=true;const p=show('can',-.02,.6,-.75);p.scale.setScalar(1.8);for(let k=0;k<4;k++){const u=(t*1.6+k/4)%1;drop(V(-.02,.65-u*u*.16,-.75),1.2)}},
 beltoff(t){cover(ez(t/1.2))}, beltspin(t){cover(1);g.spin(t*1.5)}, belttool(t,n,id){cover(1);slide(t*.8,id,n,.03)}, belttwang(t){cover(1);const m=parts.belt[0];m.position.x=S(t*14)*.004*Math.exp(-(t%2)*2)},
 hydrun(t){oilUp(t);ways(t)}, wayoil(t){oilUp(t,.3);ways(t);slide(t*.4,'tableways','torch',.2);}, 
 tableoff(t){const k=there(cyc(t,6));const u=.28*k;['table','dogs','splash','chuck','chuckclamps','chucklever'].forEach(i=>parts[i].forEach(q=>q.position.y=q.userData.rp.y+u));parts.cylinder[1].position.y=0;gHead.position.y=.15;},
 tablerun(t){oilUp(t,.5);g.stroke(t,4)}, tablecreep(t){oilUp(t,.2);g.stroke(t,9)}, reverse(t){g.stroke(t,5);oilUp(t)},
 handwheel(t){g.xMove(S(t*.8)*.2)}, cool(t){for(let k=0;k<8;k++){const u=(t*1.8+k/8)%1;drop(V(.09-u*.06,1.17-u*u*.2,.1),1)}g.spin(t*12)},
 estopfake(t){const u=cyc(t,5);g.spin(u<.45?u*40:18+5*(1-Math.exp(-(u-.45)*8)));P1('buttons');parts.buttons[1].position.z=.396-(u>.43&&u<.6?.004:0)},
 startbtn(t){parts.buttons[1].position.z=.396-(cyc(t,2.6)>.2&&cyc(t,2.6)<.5?.004:0)},
 gib(t){const k=S(t*1.3);P1('headgib').position.y=k*.004;put('hexkey','headgib',V(0,.002,0),k*2)}
});
return {A, home:{c:[-.1,.82,0],d:3.7}, settle:new Set(['tanktool','tankopen','beltoff','belttool','belttwang','beltspin']),
 INNER:'tableways crossways crossscrew vertscrew vertnut colways cylinder valve rack bearings hydtank hydmotor pump chain basket hydfilter waylines hoses belt pulley motorpulley headgib'.split(' '),
 ghost(ids,a){ if(/^(tank|basket|chainflex)/.test(a[0])||/^belt/.test(a[0]))return false; if(g.open(ids,a))return ids.includes('bearings')||ids.includes('headgib'); if(g.ghostNose(ids,a))return true; return null; },
 before(t,on,an){drained.visible=true;g.before(t,on,an)},
 SPOT:Object.assign(g.SPOT,{base:[.1,.42,.37,'z'],levelbolts:[.33,.13,.3],coverR:[.255,.27,.373,'z'],column:[.26,1.2,-.52,'x'],colways:[.13,1.5,-.198,'z'],vertscrew:[0,1.4,-.285,'z'],crossways:[.17,.692,-.3],saddle:[-.1,.82,.32],tableways:[-.3,.79,.02],crossscrew:[.12,.7,.0],cylinder:[.46,.77,.09],valve:[.18,.81,.24],dirlever:[.13,.87,.36],speedlever:[.3,.875,.3],parkknob:[-.03,.88,.32],crosswheel:[.12,.71,.44,'z'],crossfeed:[.29,.84,.36],tablewheel:[-.24,.7,.49,'z'],rack:[-.3,.805,.232],downshaft:[.4,.69,.3],downwheel:[.4,.66,.56,'z'],microknob:[.4,.75,.58,'z'],table:[.46,.862,.14],dogs:[.38,.835,.25,'z'],splash:[-.35,.875,.1],chucklever:[.255,.93,.2],head:[0,1.46,-.05],headgib:[.183,1.24,-.17,'x'],bearings:[0,1.292,-.02],spindlesight:[.18,1.19,-.08,'x'],spindlefill:[.03,1.493,-.08],spindledrain:[.06,1.005,-.08,'-y'],pulley:[0,1.29,-.66],beltmotor:[.07,1.04,-.8,'x'],motorpulley:[0,1.04,-.66],dampers:[.09,.91,-.73],belt:[.048,1.12,-.66,'x'],beltcover:[.08,1.15,-.66,'x'],nozzle:[.155,1.32,.09],lamp:[-.165,1.36,.31,'z'],isobox:[-.36,.63,.26],isolator:[-.36,.56,.345,'z'],starter:[-.37,.37,.325,'z'],panel:[-.06,.55,.38,'z'],buttons:[.03,.51,.41,'z'],hydtank:[.12,.25,-.12],hydmotor:[-.06,.5,-.36],pump:[.07,.31,-.22],chain:[.147,.36,-.29,'x'],basket:[-.11,.3,-.15],hydfilter:[.05,.2,-.19],hoses:[.18,.5,.03],oilsight:[.303,.32,-.25,'x'],rearcover:[0,.35,-.572,'-z'],waylines:[.0,.785,.16],coolant:[-.85,.275,.02],coolpump:[-.8,.54,.2],cables:[-.42,.8,.05]}),
 DVIEW:{levelbolts:'FR',colways:'F',vertscrew:'F',head:'FR',headgib:'R',spindlesight:'R',spindlefill:'FR',spindledrain:'R',pulley:'RR',belt:'RR',beltmotor:'RR',motorpulley:'RR',dampers:'RR',beltcover:'RR',hydtank:'B',hydmotor:'B',pump:'RR',chain:'RR',basket:'B',hydfilter:'RR',rearcover:'B',oilsight:'R',hoses:'R',isolator:'FL',isobox:'FL',starter:'FL',panel:'F',buttons:'F',coolant:'FL',coolpump:'FL',chuck:'T',chucklever:'FR',wheel:'F',nut:'F',flange:'F',weights:'F',taper:'F',guard:'F',guarddoor:'F',spindle:'F',crosswheel:'F',tablewheel:'F',downwheel:'FR',microknob:'FR',dogs:'F',dirlever:'FR',speedlever:'FR',parkknob:'F',lamp:'F',column:'R',cables:'L',waylines:'FL',tableways:'FL',crossways:'FL',rack:'F',valve:'FR'}};
}); }
