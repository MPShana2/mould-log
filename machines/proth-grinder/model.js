/* 3D surface grinder, built from simple shapes at real size in metres. X = operator's right, Y = up, Z = toward the operator.
   Table size, travels and wheel follow the PSGS-3060AH specification. The rest is a general layout, not a factory drawing. */
function makeMill(host, onPick){
const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z), SZ=.26;
const css=n=>{const e=document.createElement("i");e.style.color=`var(${n})`;host.append(e);const c=getComputedStyle(e).color;e.remove();return c};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:false});
ren.setPixelRatio(Math.min(devicePixelRatio||1,2)); ren.shadowMap.enabled=true; ren.shadowMap.type=T.PCFSoftShadowMap; ren.outputEncoding=T.sRGBEncoding;
host.prepend(ren.domElement);
const scene=new T.Scene(), cam=new T.PerspectiveCamera(32,1,.05,40);
const ctl=new T.OrbitControls(cam,ren.domElement); ctl.enableDamping=true; ctl.maxPolarAngle=Math.PI*.62; ctl.minDistance=.35; ctl.maxDistance=9;
scene.add(new T.HemisphereLight(0xffffff,0x8a9aa8,1.0));
const sun=new T.DirectionalLight(0xffffff,1.05); sun.position.set(2.2,4.2,3); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-2,right:2,top:2.3,bottom:-1.3,near:.5,far:9}); sun.shadow.bias=-.0006; sun.shadow.normalBias=.01; scene.add(sun);
const fill=new T.DirectionalLight(0xdfeaff,.3); fill.position.set(-3,2,-2); scene.add(fill);

const C={cream:0xe4dfcb,cast:0xd9d4c0,steel:0xaeb4b8,dark:0x2b3035,iron:0x6f767b,brass:0xc79a3d,rubber:0x2c2f32,white:0xf0efe9,red:0xc9202a,green:0x2f8f4e,chrome:0xdfe3e6,oil:0xe0a52a,splash:0x4b5156,wheel:0xd3d0cc,blue:0x3d79a8};
const root=new T.Group(); scene.add(root);
const parts={}, HI=new T.Color(0xffa000).convertSRGBToLinear();
const G=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);g.userData.rp=g.position.clone();return g};
const groups=[]; const mv=(p)=>{const g=G(p);groups.push(g);return g};
const pivot=(p,x,y,z)=>{const o=G(p,x,y,z);groups.push(o);const i=new T.Group();i.position.set(-x,-y,-z);o.add(i);return [o,i]};
const SY=1.25, WZ=.1; /* spindle height at rest, wheel plane */
const gSad=mv(root), gTab=mv(gSad), gHead=mv(root), gLid=mv(root), gSpin=G(gHead,0,SY,0), gWheel=G(gSpin); groups.push(gSpin,gWheel);

let cur=null;
const edgeM=new T.LineBasicMaterial({color:0x0b1a26,transparent:true,opacity:.28});
function part(id,parent,px=0,py=0,pz=0){ const g=G(parent,px,py,pz); g.userData.id=id; (parts[id]=parts[id]||[]).push(g); cur=g; return g; }
const mats=[];
function mat(id,c,o={}){ const key=id+c+JSON.stringify(o); let m=mats.find(m=>m.userData.key===key); if(!m){ m=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:[C.steel,C.chrome,C.brass,C.iron].includes(c)?.35:.05},o)); m.userData={key,id,op:o.opacity||1,col:new T.Color(c).convertSRGBToLinear()}; m.color.copy(m.userData.col); mats.push(m);} return m; }
function mesh(geo,c,x,y,z,o={}){ const {ed,sh,rx,ry,rz,...mo}=o; const m=new T.Mesh(geo,mat(cur.userData.id,c,mo)); m.position.set(x,y,z); m.rotation.set(rx||0,ry||0,rz||0); m.castShadow=sh!==0; m.receiveShadow=true; m.userData.id=cur.userData.id; cur.add(m);
  if(ed!==0){const e=new T.LineSegments(new T.EdgesGeometry(geo,32),edgeM);e.raycast=()=>{};m.add(e)} return m; }
function box(w,h,d,x,y,z,c,o={}){ let r=o.r===undefined?Math.min(w,h,d)*.12:o.r; delete o.r; if(r<.002) return mesh(new T.BoxGeometry(w,h,d),c,x,y,z,o);
  const s=new T.Shape(),a=w/2-r,b=h/2-r; s.moveTo(-a,-b-r);s.lineTo(a,-b-r);s.absarc(a,-b,r,-Math.PI/2,0);s.lineTo(a+r,b);s.absarc(a,b,r,0,Math.PI/2);s.lineTo(-a,b+r);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.lineTo(-a-r,-b);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);
  const bv=Math.min(r*.6,d*.2), g=new T.ExtrudeGeometry(s,{depth:d-2*bv,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelOffset:-bv,bevelSegments:2,curveSegments:5}); g.translate(0,0,-d/2+bv); return mesh(g,c,x,y,z,o); }
const ax={x:{rz:Math.PI/2},y:{},z:{rx:Math.PI/2}};
function cyl(r,h,a,x,y,z,c,o={}){ const {r2=r,n=32,...q}=o; return mesh(new T.CylinderGeometry(r2,r,h,n),c,x,y,z,Object.assign({},ax[a],q)); }
const hex=(r,h,a,x,y,z,c=C.dark)=>cyl(r,h,a,x,y,z,c,{n:6});
const ball=(r,x,y,z,c=C.dark)=>mesh(new T.SphereGeometry(r,18,12),c,x,y,z,{ed:0});
function rod(a,b,r,c,o={}){ const d=b.clone().sub(a), m=mesh(new T.CylinderGeometry(r,r,d.length(),12),c,0,0,0,Object.assign({ed:0},o)); m.position.copy(a).addScaledVector(d,.5); m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize()); return m; }
function tube(pts,r,c,o={}){ return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),pts.length*10,r,8),c,0,0,0,Object.assign({ed:0},o)); }
function prof(pts,w,c,o={}){ /* profile in (z,y), width along x */ const s=new T.Shape(); pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1])); const g=new T.ExtrudeGeometry(s,{depth:w-.012,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:2}); g.translate(0,0,-w/2+.006); g.rotateY(-Math.PI/2); return mesh(g,c,0,0,0,o); }
function thread(r,len,a,x,y,z,c=C.steel){ cyl(r*.82,len,a,x,y,z,c,{ed:0}); const n=Math.round(len/.011), pts=[]; for(let i=0;i<=n*8;i++){const t=i/8*2*Math.PI;pts.push(V(Math.cos(t)*r*.93,-len/2+len*i/(n*8),Math.sin(t)*r*.93))} const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),n*8,r*.14,4); return mesh(g,c,x,y,z,Object.assign({ed:0},ax[a])); }
function label(w,h,draw,x,y,z,ry=0,rx=0){ const c=document.createElement('canvas'); c.width=512; c.height=Math.round(512*h/w); draw(c.getContext('2d'),c.width,c.height); const tx=new T.CanvasTexture(c); tx.encoding=T.sRGBEncoding; tx.anisotropy=4; const m=mesh(new T.PlaneGeometry(w,h),0xffffff,x,y,z,{ed:0,sh:0,ry,rx,map:tx}); return m; }
const lever=(x,y,z,dx,dy,dz,r=.006,b=.014)=>{rod(V(x,y,z),V(x+dx,y+dy,z+dz),r,C.steel);ball(b,x+dx,y+dy,z+dz)};
/* spoked handwheel facing the operator, rim in front of the part's own origin */
function hand(r,z){ mesh(new T.TorusGeometry(r,.011,12,48),C.dark,0,0,z,{ed:0}); for(let i=0;i<3;i++){const a=i*2.094-Math.PI/2;rod(V(0,0,z-.02),V(Math.cos(a)*r,Math.sin(a)*r,z),.007,C.dark)} cyl(.024,.05,'z',0,0,z-.015,C.dark); cyl(.012,z,'z',0,0,z/2,C.steel); rod(V(0,-r,z),V(0,-r,z+.085),.011,C.dark); }
const dialRing=(r,h,z)=>{cyl(r,h,'z',0,0,z,C.chrome,{n:48}); for(let i=0;i<40;i++){const a=i/40*6.2832;box(.0018,i%5?.0018:.0018,i%5?h*.35:h*.7,Math.cos(a)*r,Math.sin(a)*r,z+h*.1,C.dark,{r:0,ed:0,sh:0})}};
const half=(r,h,x,y,z,c)=>{const g=new T.CylinderGeometry(r,r,h,28,1,false,-Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);return mesh(g,c,x,y,z,{side:T.DoubleSide})};

/* ---------- base and column ---------- */
part('base',root); box(1.06,.06,1.14,0,.045,-.1,C.cast,{r:.004}); box(.92,.5,1.02,0,.32,-.1,C.cream,{r:.02}); box(.98,.05,1.06,0,.585,-.1,C.cream,{r:.006});
label(.3,.085,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);[['#c9202a',0],['#d4614a',46],['#2b3035',92]].forEach(([c,o])=>{g.fillStyle=c;g.beginPath();g.moveTo(30+o,h-28);g.lineTo(80+o,26);g.lineTo(112+o,26);g.lineTo(62+o,h-28);g.closePath();g.fill()});g.fillStyle='#1d2226';g.font='bold 78px Arial';g.fillText('PROTH',230,102)},-.12,.42,.4125);
part('levelbolts',root); for(const [x,z] of[[-.5,.4],[.5,.4],[-.5,-.6],[.5,-.6],[.5,-.1]]){cyl(.034,.014,'y',x,.007,z,C.steel);cyl(.011,.1,'y',x,.07,z,C.steel,{ed:0});hex(.02,.018,'y',x,.086,z);hex(.015,.016,'y',x,.12,z,C.steel)}
part('baseways',root); for(const s of[-1,1]) box(.05,.05,.92,s*.3,.622,-.02,C.steel,{r:.001,rz:Math.PI/4});
part('column',root); box(.46,1.36,.34,0,1.28,-.57,C.cream,{r:.02}); box(.5,.05,.38,0,1.975,-.57,C.cast,{r:.008}); box(.24,1.1,.01,0,1.33,-.398,C.dark,{r:.001});
part('colways',root); for(const s of[-1,1]) box(.065,1.2,.05,s*.17,1.32,-.385,C.steel,{r:.002});
part('vertscrew',root,.12,1.28,-.52); thread(.018,1.1,'y',0,0,0); 
part('vertscrew',gHead); box(.09,.06,.09,.12,SY,-.5,C.brass); box(.05,.05,.12,.12,SY,-.42,C.iron);
{ part('cabinet',root); box(.17,.72,.36,.325,1.2,-.58,C.cast,{r:.006}); for(let r=0;r<3;r++)for(let k=0;k<4;k++)box(.02,.08,.05,.405,1.02+r*.15,-.69+k*.075,[0x3b4650,0x55626d,0x2f3a44][r],{r:.002,ed:0});
  const [o,i]=pivot(root,.42,1.2,-.76); parts._door=[o]; part('cabinet',i); box(.014,.68,.34,.427,1.2,-.585,C.cream,{r:.004}); label(.07,.07,(g,w,h)=>{g.fillStyle='#ffd21a';g.fillRect(0,0,w,h);g.fillStyle='#111';g.beginPath();g.moveTo(w*.56,h*.08);g.lineTo(w*.26,h*.56);g.lineTo(w*.48,h*.56);g.lineTo(w*.4,h*.92);g.lineTo(w*.74,h*.4);g.lineTo(w*.52,h*.4);g.closePath();g.fill()},.4355,1.38,-.6,Math.PI/2);
  part('isolator',i,.435,1.18,-.5); cyl(.035,.014,'x',.004,0,0,0xffcf1f); box(.022,.075,.018,.02,0,0,C.red,{r:.004}); }
part('downbox',root); box(.2,.21,.2,.3,.47,.51,C.cream,{r:.01}); cyl(.008,.02,'x',.405,.41,.47,C.brass);
part('downdial',root,.3,.47,.61); cyl(.088,.02,'z',0,0,.012,C.iron); dialRing(.082,.055,.05);
part('downwheel',root,.3,.47,.69); hand(.115,.08);
part('microknob',root,.41,.5,.54); cyl(.024,.035,'x',.018,0,0,C.chrome,{n:20}); cyl(.012,.02,'x',.045,0,0,C.dark);

/* ---------- saddle ---------- */
part('saddle',gSad); box(1.15,.09,.5,0,.7,.15,C.cream,{r:.01}); for(const s of[-1,1]) box(.13,.04,.5,s*.3,.655,.15,C.cast,{r:.004});
part('waycovers',gSad); for(const s of[-1,1]){half(.09,.13,s*.3,.635,.47,C.cream); box(.2,.075,.012,s*.3,.69,.407,C.cast,{r:.003}); for(const q of[-1,1])cyl(.006,.008,'z',s*.3+q*.08,.705,.415,C.dark)}
part('mat',gSad); box(.68,.012,.17,.2,.752,.33,C.rubber,{r:.003}); box(.68,.05,.01,.2,.732,.412,C.rubber,{r:.003});
part('tableways',gSad); box(.034,.034,1.12,0,.752,.02,C.steel,{r:.001,ry:Math.PI/2,rx:0}); { const m=cur.children[0]; m.rotation.set(Math.PI/4,0,0); m.geometry=new T.BoxGeometry(1.12,.034,.034); m.children[0].geometry=new T.EdgesGeometry(m.geometry,32); } box(1.12,.026,.05,0,.757,.2,C.steel,{r:.001});
part('cylinder',gSad); cyl(.026,.86,'x',0,.762,.11,C.iron); for(const s of[-1,1])cyl(.032,.03,'x',s*.43,.762,.11,C.steel);
part('cylinder',gTab); cyl(.011,1.32,'x',0,.762,.11,C.chrome,{ed:0}); for(const s of[-1,1])box(.02,.05,.05,s*.655,.775,.11,C.iron,{r:.003});
part('hydvalve',gSad); box(.2,.075,.1,-.27,.7,.33,C.iron,{r:.006}); for(const s of[-1,1])cyl(.024,.03,'x',-.27+s*.112,.7,.33,C.steel);
part('speedlever',gSad,-.35,.75,.33); cyl(.024,.03,'y',0,.012,0,C.dark); rod(V(0,.03,0),V(-.1,.045,.05),.007,C.steel); rod(V(-.085,.042,.042),V(-.13,.05,.066),.012,C.chrome);
part('dirarm',gSad,-.2,.75,.31); cyl(.022,.03,'y',0,.012,0,C.dark); box(.022,.1,.016,0,.065,-.012,C.iron,{r:.003}); cyl(.013,.03,'z',0,.108,-.02,C.steel);
part('saddlelock',gSad,.5,.69,.402); cyl(.016,.03,'z',0,0,.012,C.dark); lever(0,0,.024,.05,-.05,.025);
part('crosswheel',gSad,-.05,.69,.4); dialRing(.045,.04,.035); hand(.115,.11);
part('tablewheel',gSad,-.5,.69,.4); cyl(.036,.04,'z',0,0,.02,C.cream); hand(.115,.11);
part('rack',gSad,-.5,.745,.262); cyl(.022,.03,'z',0,0,0,C.brass,{n:14}); cyl(.008,.15,'z',0,-.02,.075,C.steel,{ed:0});
part('rack',gTab); box(1.0,.014,.022,0,.777,.262,C.steel,{r:.001}); 
part('crossscrew',gSad,-.05,.642,.12); thread(.014,.56,'z',0,0,0);
part('crossscrew',root); box(.07,.05,.06,-.05,.635,-.05,C.brass,{r:.004});
part('crossmotor',gSad); cyl(.036,.13,'z',-.535,.62,.08,C.dark); box(.06,.06,.05,-.535,.62,.18,C.iron,{r:.005});
part('crossstops',gSad); box(.014,.02,.42,.545,.64,.15,C.steel,{r:.002}); for(const z of[.02,.27]){box(.034,.04,.03,.55,.63,z,C.iron,{r:.003});hex(.007,.008,'x',.571,.635,z)}
part('limits',root); for(const z of[-.02,.07,.16,.25]){box(.03,.055,.04,.505,.565,z,0x2f6fae,{r:.004});cyl(.008,.012,'x',.512,.6,z,C.chrome)}

/* ---------- table, chuck ---------- */
part('table',gTab); box(1.36,.055,.3,0,.8225,.1,C.cream,{r:.004}); box(1.36,.006,.29,0,.8505,.1,C.iron,{r:.001}); box(1.3,.01,.004,0,.828,.252,C.dark,{r:0,ed:0});
part('dogs',gTab); for(const x of[-.53,.13]){box(.05,.045,.03,x,.835,.268,C.steel,{r:.004});box(.02,.03,.03,x+(x<-.2?.025:-.025),.85,.29,C.iron,{r:.003});hex(.008,.01,'z',x,.83,.287)}
part('splash',gTab); for(const s of[-1,1]){box(.36,.008,.44,s*.53,.858,.1,C.splash,{r:.001});box(.012,.3,.44,s*.71,1.0,.1,C.splash,{r:.001});box(.16,.3,.01,s*.63,1.0,-.12,C.splash,{r:.001})} box(1.42,.09,.01,0,.9,-.12,C.splash,{r:.001}); box(1.42,.045,.01,0,.868,.32,C.splash,{r:.001,rx:.25}); box(.72,.006,.07,0,.856,.285,C.splash,{r:.001});
part('chuck',gTab); box(.6,.085,.3,0,.897,.1,0x8e9498,{r:.003}); label(.596,.296,(g,w,h)=>{g.fillStyle='#b9bfc3';g.fillRect(0,0,w,h);g.fillStyle='#a88445';for(let i=1;i<32;i++)g.fillRect(i*w/32-1.5,h*.05,3,h*.9)},0,.9401,.1,0,-Math.PI/2);
part('chuckclamps',gTab); for(const s of[-1,1])for(const z of[.02,.18]){box(.06,.018,.035,s*.325,.876,z,C.iron,{r:.003});hex(.011,.016,'y',s*.335,.893,z)}
part('chuckcable',gTab); box(.02,.035,.05,.31,.905,.1,C.dark,{r:.003}); tube([[.32,.905,.1],[.42,.9,.06],[.55,.87,-.04],[.66,.88,-.1],[.7,.8,-.17],[.62,.7,-.2],[.5,.72,-.22]],.008,C.rubber);
part('dresser',gTab); box(.08,.035,.06,-.2,.9575,.1,C.iron,{r:.003}); { const a=V(-.2,.975,.1),b=V(-.196,1.012,.1); rod(a,b,.007,C.steel); mesh(new T.ConeGeometry(.005,.01,8),0x9fe3f0,-.1955,1.016,.1,{ed:0}); }

/* ---------- wheel head ---------- */
part('head',gHead); box(.44,.4,.07,0,SY,-.33,C.cream,{r:.01}); box(.28,.28,.29,0,SY,-.16,C.cream,{r:.02}); cyl(.075,.05,'z',0,SY,.005,C.cast); for(const s of[-1,1])box(.04,.4,.04,s*.225,SY,-.385,C.cast,{r:.003});
part('headgib',gHead); box(.012,.36,.045,.2065,SY,-.385,C.brass,{r:.001}); for(const y of[-.13,0,.13])hex(.01,.016,'x',.25,SY+y,-.385);
part('headmotor',gHead); cyl(.115,.24,'z',0,SY,-.9,C.cast); cyl(.12,.05,'z',0,SY,-1.04,C.dark,{r2:.105}); cyl(.02,.44,'z',0,SY,-.6,C.steel,{ed:0}); for(let i=0;i<18;i++){const a=i/18*6.283;box(.012,.006,.2,Math.cos(a)*.118,SY+Math.sin(a)*.118,-.9,C.cast,{r:0,ed:0,rz:a})} box(.09,.07,.1,.0,SY+.14,-.88,C.cast);
part('coupling',gHead,0,SY,-.275); cyl(.052,.026,'z',0,0,.022,C.steel); cyl(.05,.014,'z',0,0,.0,0xb3402c); cyl(.052,.026,'z',0,0,-.022,C.steel); for(let i=0;i<4;i++){const a=i*1.5708+.4;cyl(.005,.012,'z',Math.cos(a)*.036,Math.sin(a)*.036,.038,C.dark,{ed:0})}
part('spindle',gSpin); cyl(.03,.27,'z',0,0,-.105,C.steel); for(const z of[-.2,-.17,-.03,0])cyl(.052,.022,'z',0,0,z,C.brass);
part('taper',gSpin); cyl(.034,.09,'z',0,0,.085,C.chrome,{r2:.024}); cyl(.016,.05,'z',0,0,.15,C.steel); thread(.017,.035,'z',0,0,.158);
part('wheel',gWheel); { const s=new T.Shape(); s.absarc(0,0,.1775,0,Math.PI*2); const h=new T.Path(); h.absarc(0,0,.0635,0,Math.PI*2,true); s.holes.push(h); const g=new T.ExtrudeGeometry(s,{depth:.034,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelOffset:-.002,curveSegments:48}); g.translate(0,0,WZ-.017); mesh(g,C.wheel,0,0,0,{roughness:.95,ed:0}); const lbl=label(.07,.05,(q,w,hh)=>{q.fillStyle='#2f6fae';q.fillRect(0,0,w,hh);q.fillStyle='#fff';q.font='bold 92px Arial';q.fillText('WA 46J',60,150);q.font='58px Arial';q.fillText('max speed',90,250)},0,.118,WZ+.0195); }
part('flange',gWheel); cyl(.082,.014,'z',0,0,WZ-.026,C.steel); cyl(.0625,.036,'z',0,0,WZ,C.steel);
part('flange',gWheel); cyl(.082,.014,'z',0,0,WZ+.026,C.steel); mesh(new T.TorusGeometry(.058,.005,8,40),C.dark,0,0,WZ+.034,{ed:0}); for(let i=0;i<4;i++){const a=i*1.5708;cyl(.005,.008,'z',Math.cos(a)*.074,Math.sin(a)*.074,WZ+.036,C.dark,{n:6})}
part('weights',gWheel); for(const a of[1.571,3.5,5.93])box(.022,.013,.012,Math.cos(a)*.058,Math.sin(a)*.058,WZ+.037,C.brass,{r:.002,rz:a+1.571});
part('nut',gWheel); hex(.026,.026,'z',0,0,WZ+.053,C.dark); cyl(.034,.008,'z',0,0,WZ+.038,C.steel);
const GT=SY+.235, GB=SY-.07; part('guard',gHead); box(.52,GT-GB,.012,0,(GT+GB)/2,.032,C.cream,{r:.002}); box(.52,.012,.15,0,GT,.105,C.cream,{r:.002}); for(const s of[-1,1])box(.012,GT-GB,.15,s*.257,(GT+GB)/2,.105,C.cream,{r:.002});
{ const gd=.187,[o,i]=pivot(gHead,.262,SY,gd); parts._gd=[o]; part('guarddoor',i); box(.52,GT-GB,.012,0,(GT+GB)/2,gd,C.cream,{r:.002}); for(const y of[SY+.02,SY+.17])cyl(.009,.05,'y',.262,y,gd+.004,C.steel); box(.03,.05,.02,-.23,SY+.08,gd+.014,C.dark,{r:.004});
  label(.16,.06,(g,w,h)=>{g.fillStyle='#e4dfcb';g.fillRect(0,0,w,h);g.strokeStyle=g.fillStyle='#c9202a';g.lineWidth=22;g.beginPath();g.moveTo(60,150);g.quadraticCurveTo(w/2,-20,w-110,110);g.stroke();g.beginPath();g.moveTo(w-40,170);g.lineTo(w-160,130);g.lineTo(w-70,60);g.closePath();g.fill()},-.02,SY+.17,gd+.0075); }
part('nozzle',gHead); tube([[-.27,SY+.18,.02],[-.31,SY+.1,.06],[-.3,SY-.08,.1],[-.24,SY-.12,.1]],.009,C.blue); { const m=cyl(.007,.05,'x',-.215,SY-.13,.1,C.brass,{r2:.012}); }

/* ---------- hydraulic tank ---------- */
const TX=1.02, TZ=-.2, TT=.42; part('tank',root); for(const [w,d,x,z] of[[.56,.012,0,.294],[.56,.012,0,-.294],[.012,.6,.274,0],[.012,.6,-.274,0]])box(w,.34,d,TX+x,TT-.17,TZ+z,C.cream,{r:.002}); box(.56,.012,.6,TX,.085,TZ,C.cream,{r:.002}); for(const s of[-1,1])box(.05,.08,.56,TX+s*.22,.04,TZ,C.cast,{r:.004}); box(.53,.006,.57,TX,.27,TZ,C.oil,{r:0,ed:0,sh:0});
part('tank',gLid); box(.58,.014,.62,TX,TT+.007,TZ,C.cast,{r:.003});
part('sight',root); box(.028,.13,.012,TX+.12,.28,TZ+.305,C.dark,{r:.003}); box(.012,.1,.004,TX+.12,.28,TZ+.312,C.white,{r:0,ed:0}); box(.012,.05,.005,TX+.12,.255,TZ+.3125,C.oil,{r:0,ed:0});
part('drain',root); hex(.017,.025,'z',TX-.2,.115,TZ+.31,C.brass);
part('hydmotor',gLid); { const x=TX-.07,z=TZ-.1; cyl(.075,.03,'y',x,TT+.03,z,C.dark); cyl(.09,.17,'y',x,TT+.13,z,C.cast); for(let i=0;i<18;i++){const a=i/18*6.283;box(.012,.15,.005,x+Math.cos(a)*.094,TT+.13,z+Math.sin(a)*.094,C.cast,{r:0,ed:0,ry:-a})} cyl(.096,.05,'y',x,TT+.24,z,C.dark,{r2:.09}); box(.05,.06,.06,x+.1,TT+.14,z,C.cast); cyl(.03,.12,'y',x,TT-.06,z,C.iron); part('hydmotor',gLid,x,TT+.267,z); cyl(.07,.004,'y',0,0,0,0x1d2023,{ed:0}); for(let i=0;i<6;i++){const a=i*1.047;box(.055,.003,.012,Math.cos(a)*.036,.004,Math.sin(a)*.036,C.steel,{r:0,ed:0,ry:-a})} }
const fan=parts.hydmotor[1];
part('filter',gLid); { const x=TX-.07,z=TZ-.1; tube([[x,TT-.12,z],[x,TT-.2,z],[x+.05,TT-.235,z+.02],[x+.1,TT-.24,z+.04]],.012,C.steel); } part('filter',gLid,TX+.07,TT-.24,TZ-.05); cyl(.036,.09,'x',0,0,0,0xc9b06a,{n:28}); for(const s of[-1,1])cyl(.039,.008,'x',s*.045,0,0,C.steel);
part('relief',gLid); box(.09,.07,.11,TX-.18,TT+.05,TZ+.17,C.iron,{r:.004}); cyl(.012,.05,'x',TX-.25,TT+.05,TZ+.17,C.steel); hex(.012,.012,'x',TX-.275,TT+.05,TZ+.17);
part('gauge',gLid); cyl(.007,.05,'y',TX-.18,TT+.105,TZ+.17,C.brass); cyl(.036,.022,'z',TX-.18,TT+.16,TZ+.17,C.dark); label(.062,.062,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='#111';g.lineWidth=12;g.beginPath();g.arc(w/2,h/2,w*.4,2.3,7.1);g.stroke();g.strokeStyle='#c9202a';g.lineWidth=16;g.beginPath();g.moveTo(w/2,h/2);g.lineTo(w*.36,h*.22);g.stroke()},TX-.18,TT+.16,TZ+.1815);
part('filler',gLid); cyl(.03,.03,'y',TX+.17,TT+.025,TZ+.18,C.steel); cyl(.038,.035,'y',TX+.17,TT+.055,TZ+.18,C.chrome,{n:20}); cyl(.024,.1,'y',TX+.17,TT-.045,TZ+.18,0xc9b06a);
part('hoses',root); const HL=[[[TX-.22,TT+.06,TZ+.2],[TX-.3,.6,.03],[TX-.42,.66,.1],[.56,.6,.2],[.4,.66,.3],[0,.68,.34],[-.17,.7,.33]],[[TX-.22,TT+.04,TZ+.14],[TX-.32,.52,-.04],[TX-.44,.56,.02],[.56,.54,.12],[.42,.63,.24],[0,.65,.3],[-.17,.69,.3]]].map(p=>{tube(p,.012,C.rubber);for(const q of[p[0],p[p.length-1]])ball(.017,...q,C.steel);return new T.CatmullRomCurve3(p.map(q=>V(...q)))});

/* ---------- automatic oiler ---------- */
part('lubeunit',root); box(.13,.15,.13,-.56,.22,-.1,C.oil,{opacity:.75,transparent:true,sh:0,r:.008}); box(.14,.02,.14,-.56,.305,-.1,C.dark,{r:.004}); box(.08,.07,.09,-.56,.35,-.1,C.white,{r:.006}); cyl(.016,.03,'y',-.6,.33,-.055,C.dark); box(.02,.16,.1,-.485,.22,-.1,C.iron,{r:.002});
part('manifold',root); box(.024,.03,.2,-.485,.48,-.1,C.brass,{r:.002}); for(let i=0;i<8;i++)hex(.006,.016,'y',-.487,.5,-.18+i*.023,C.steel);
const OUT=[[-.3,.655,.2],[.3,.655,.2],[-.17,1.05,-.355],[.17,1.05,-.355],[.12,.78,-.52],[-.05,.66,.1],[0,.775,.2],[0,.775,.02]], LN=[];
part('lubelines',root); tube([[-.56,.38,-.1],[-.56,.43,-.1],[-.5,.46,-.1]],.004,C.brass); OUT.forEach((o,i)=>{const s=[-.487,.51,-.18+i*.023], m1=i>1&&i<5?[-.4,.66,-.3]:[-.42,.6,-.08+i*.03], m2=i>1&&i<5?[(o[0]-.3)/2,(.7+o[1])/2,-.36]:[(o[0]-.42)/2,.64,(o[2]+.05)/2]; LN.push(new T.CatmullRomCurve3([s,m1,m2,o].map(p=>V(...p)))); tube([s,m1,m2,o],.0035,C.brass); ball(.008,...o,C.brass);});

/* ---------- coolant, panel, cables ---------- */
part('coolant',root); box(.42,.3,.42,-1.05,.18,-.45,C.cream,{r:.01}); box(.4,.01,.4,-1.05,.335,-.45,C.splash,{r:.001}); cyl(.045,.16,'y',-.95,.42,-.55,C.dark); tube([[-.95,.4,-.49],[-.8,.6,-.42],[-.55,.95,-.5],[-.36,1.5,-.45],[-.3,1.5,-.2],[-.27,1.43,.02]],.011,C.blue);
part('panel',root); rod(V(.44,.5,.3),V(.62,.52,.42),.018,C.steel); rod(V(.62,.52,.42),V(.78,.66,.47),.018,C.steel);
const gp=part('panel',root,.8,.72,.52); gp.rotation.x=-.62; gp.rotation.y=-.1; box(.46,.32,.09,0,0,-.05,C.cream,{r:.01}); box(.44,.3,.006,0,0,-.003,C.white,{r:.002});
for(const [x,y] of[[-.17,.1],[-.09,.1],[-.01,.1],[.07,.1],[-.17,.02],[-.09,.02],[-.01,.02]]){cyl(.016,.018,'z',x,y,.009,C.dark);box(.006,.028,.008,x,y,.02,C.white,{r:0,ed:0,rz:.5})} cyl(.013,.016,'z',-.1,-.07,.008,C.green); cyl(.011,.014,'z',-.02,-.055,.007,0xe8c21c); cyl(.011,.014,'z',.02,-.055,.007,C.red); cyl(.012,.014,'z',-.17,-.07,.007,C.steel);
part('voltmeter',gp,.055,.03,.003); box(.11,.022,.006,0,0,0,C.dark,{r:.001}); const bars=[...Array(10)].map((_,i)=>box(.007,.012,.004,-.045+i*.01,0,.003,C.red,{r:0,ed:0,sh:0}));
part('thumb',gp,.17,.06,.004); box(.08,.12,.01,0,0,0,C.dark,{r:.003}); label(.06,.03,(g,w,h)=>{g.fillStyle='#111';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 200px monospace';g.fillText('0.10',16,190)},0,.03,.0056); box(.06,.04,.006,0,-.03,.005,0x7f8a92,{r:.002});
part('estop',gp,.05,-.1,0); cyl(.04,.006,'z',0,0,.003,0xffd21a); cyl(.014,.03,'z',0,0,.015,C.dark); cyl(.026,.016,'z',0,0,.034,C.red);
part('cables',root); tube([[.8,.66,.44],[.74,.5,.3],[.6,.42,.0],[.52,.5,-.4],[.46,.8,-.55],[.38,.86,-.55]],.012,C.rubber); tube([[TX-.0,TT+.14,TZ-.1],[.8,.55,-.45],[.6,.6,-.6],[.45,.86,-.65],[.36,.86,-.65]],.009,C.rubber); tube([[.3,1.56,-.6],[.22,1.75,-.72],[.12,1.65,-.86],[.02,1.42,-.88]],.01,C.rubber); tube([[.5,.72,-.2],[.46,.68,-.32],[.4,.8,-.45],[.34,.87,-.5]],.008,C.rubber);

/* ---------- floor ---------- */
const floor=new T.Mesh(new T.CircleGeometry(5,48),new T.MeshStandardMaterial({color:0x8794a0,roughness:.9})); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
const line=new T.Mesh(new T.PlaneGeometry(.08,8),new T.MeshStandardMaterial({color:0xd98a02,roughness:.8})); line.rotation.x=-Math.PI/2; line.rotation.z=.0; line.position.set(-1.55,.002,0); line.receiveShadow=true; scene.add(line);

/* ---------- tools (props) ---------- */
const props={}; function prop(n,f){const g=new T.Group();g.visible=false;scene.add(g);const save=cur;cur=g;g.userData.id='_'+n;f();cur=save;props[n]=g;return g}
prop('rag',()=>{box(.075,.014,.055,0,.007,0,0xf4f0e2,{r:.006})});
prop('vac',()=>{rod(V(0,.01,0),V(.07,.16,.05),.014,C.dark);cyl(.014,.03,'y',0,.012,0,C.dark,{r2:.012});tube([[.07,.16,.05],[.13,.26,.1],[.2,.27,.2],[.3,.2,.32]],.013,0x4a5a68)});
prop('can',()=>{cyl(.026,.055,'y',.09,.085,0,C.red);cyl(.026,.02,'y',.09,.122,0,C.red,{r2:.008});tube([[.09,.13,0],[.06,.14,0],[.02,.09,0],[0,.03,0]],.0035,C.chrome)});
prop('spanner',()=>{box(.028,.012,.026,0,0,0,C.chrome,{r:.004});box(.15,.009,.015,.085,0,0,C.chrome,{r:.004})});
prop('hexkey',()=>{rod(V(0,0,0),V(0,.05,0),.0035,C.dark);rod(V(0,.05,0),V(.09,.05,0),.0035,C.dark)});
prop('torch',()=>{cyl(.014,.09,'y',0,.12,0,C.dark);cyl(.014,.025,'y',0,.066,0,C.dark,{r2:.02,rx:Math.PI});const m=new T.Mesh(new T.ConeGeometry(.045,.07,24,1,true),new T.MeshBasicMaterial({color:0xfff2a8,transparent:true,opacity:.4,side:T.DoubleSide,depthWrite:false}));m.position.y=.025;cur.add(m)});
prop('dial',()=>{cyl(.026,.014,'z',0,.06,0,C.dark);cyl(.022,.016,'z',0,.06,0,C.white);rod(V(0,.035,0),V(0,0,0),.003,C.chrome);ball(.004,0,0,0,C.red);const n=new T.Group();n.position.set(0,.06,.0095);cur.add(n);const m=new T.Mesh(new T.BoxGeometry(.003,.018,.001),new T.MeshBasicMaterial({color:0xc9202a}));m.position.y=.008;n.add(m);cur.userData.needle=n});
prop('level',()=>{box(.2,.03,.03,0,.015,0,C.iron);box(.06,.012,.032,0,.027,0,0xcdf25a,{r:.003});const b=mesh(new T.SphereGeometry(.005,12,8),0xffffff,0,.034,0,{ed:0});cur.userData.b=b});
prop('padlock',()=>{box(.034,.034,.016,0,0,0,C.red,{r:.004});mesh(new T.TorusGeometry(.012,.0035,8,20,Math.PI),C.chrome,0,.017,0,{ed:0});box(.034,.05,.002,.0,-.055,.002,0xffffff,{r:.002});box(.034,.014,.0025,0,-.04,.003,C.red,{r:0,ed:0})});
prop('meter',()=>{box(.05,.085,.022,0,0,0,0xf0b91a,{r:.006});box(.036,.026,.002,0,.02,.0115,0x20303a,{r:0});tube([[0,-.04,0],[-.03,-.08,-.01],[-.08,-.06,-.04]],.002,C.red);tube([[.01,-.04,0],[-.01,-.1,-.01],[-.08,-.09,-.04]],.002,C.dark)});
prop('brush',()=>{rod(V(0,.03,0),V(.05,.12,.02),.005,0xb98548);cyl(.009,.03,'y',0,.012,0,0xe9e2cf,{r2:.007})});
prop('mallet',()=>{cyl(.022,.075,'x',0,0,0,0xc79a62);rod(V(0,0,0),V(0,0,.22),.008,0xb98548)});
prop('stock',()=>{box(.2,.04,.09,0,.02,0,C.chrome,{r:.002})});
prop('extract',()=>{cyl(.03,.05,'z',0,0,0,C.steel,{n:6});thread(.009,.12,'z',0,0,.06);rod(V(-.075,0,.12),V(.075,0,.12),.006,C.chrome)});
prop('stand',()=>{for(const s of[-1,1]){box(.44,.012,.012,0,-.018,s*.09,C.chrome,{r:.001});for(const q of[-1,1])rod(V(q*.2,-.02,s*.09),V(q*.2,-.3,s*.09),.009,C.iron)} box(.48,.02,.24,0,-.31,0,C.iron,{r:.004});for(const q of[-1,1])box(.02,.012,.2,q*.2,-.2,0,C.iron,{r:.002})});
prop('arbor',()=>{cyl(.012,.28,'z',0,0,0,C.chrome)});
prop('chalk',()=>{box(.012,.03,.002,0,0,0,0xffe600,{r:0,ed:0})});
prop('pan',()=>{cyl(.14,.05,'y',0,.03,0,C.blue,{r2:.16});cyl(.145,.004,'y',0,.05,0,C.oil,{ed:0})});
prop('mic',()=>{mesh(new T.TorusGeometry(.045,.007,8,24,Math.PI),C.iron,0,0,0,{rz:Math.PI/2,ed:0});cyl(.008,.06,'y',0,.07,0,C.chrome);cyl(.004,.03,'y',0,.03,0,C.chrome);cyl(.004,.02,'y',0,-.035,0,C.chrome)});
prop('push',()=>{rod(V(-.16,0,0),V(-.045,0,0),.008,C.red);cyl(0.0001,.04,'x',-.022,0,0,C.red,{r2:.02,rz:Math.PI/2})});
prop('block',()=>{box(.14,.2,.12,0,.1,0,0xc79a62,{r:.004})});
prop('field',()=>{const m=new T.MeshBasicMaterial({color:0xffa000,transparent:true,opacity:.75});for(let i=-2;i<3;i++)for(const [r,z] of[[.05,.02],[.05,.18],[.085,.1]]){const q=new T.Mesh(new T.TorusGeometry(r,.0028,6,24,Math.PI),m);q.position.set(i*.115,0,z);cur.add(q)}});
const dropG=new T.SphereGeometry(.0055,10,8), dropM=new T.MeshStandardMaterial({color:C.oil,emissive:0xb06a00,emissiveIntensity:.5,roughness:.2});
const drops=[...Array(48)].map(()=>{const m=new T.Mesh(dropG,dropM);m.visible=false;scene.add(m);return m}); let dn=0;
const drop=(p,s=1)=>{const m=drops[dn++];if(m){m.visible=true;m.position.copy(p);m.scale.setScalar(s)}};

/* ---------- rest state, centres ---------- */
const all=[...new Set(Object.values(parts).flat())]; all.forEach(g=>{g.userData.rp=g.userData.rp||g.position.clone();g.userData.rr=g.userData.rr||g.rotation.clone()}); groups.forEach(g=>g.userData.rr=g.rotation.clone());
const bb=new T.Box3();
function bounds(ids){ const b=new T.Box3(); ids.forEach(id=>(parts[id]||[]).forEach(g=>{b.union(bb.setFromObject(g))})); return b; }
root.updateMatrixWorld(true);
const LC={}; Object.keys(parts).forEach(id=>{const g=parts[id][0]; if(!g)return; const b=new T.Box3().setFromObject(g); if(b.isEmpty())return; LC[id]={c:g.worldToLocal(b.getCenter(V(0,0,0))),t:g.worldToLocal(V((b.min.x+b.max.x)/2,b.max.y,(b.min.z+b.max.z)/2)),s:b.getSize(V(0,0,0))}});
/* handy spots where a tool should land, when the box centre is not useful */
const SPOT={base:[.2,.45,.415,'z'],column:[.2,1.85,-.395,'z'],baseways:[.3,.66,-.24],tableways:[.5,.775,.1],colways:[.17,1.72,-.355,'z'],saddle:[-.42,.75,.33],table:[.45,.87,.1],splash:[-.55,.865,.1],rack:[-.47,.785,.27],dogs:[-.53,.86,.285,'z'],dirarm:[-.2,.86,.31],speedlever:[-.44,.8,.375],hydvalve:[-.2,.74,.385,'z'],cylinder:[.62,.78,.12],chuck:[.05,.942,.1],chuckclamps:[.335,.903,.18],chuckcable:[.5,.89,-.02],crosswheel:[-.05,.8,.51],tablewheel:[-.5,.8,.51],downwheel:[.3,.585,.77],downdial:[.3,.555,.66],downbox:[.41,.41,.47,'x'],microknob:[.46,.5,.54,'x'],crossscrew:[-.05,.66,.12],crossstops:[.572,.635,.27,'x'],limits:[.52,.6,.16,'x'],head:[.0,1.39,-.16],headgib:[.258,1.38,-.385,'x'],headmotor:[0,1.3,-1.066,'-z'],coupling:[.05,1.26,-.27,'x'],spindle:[0,1.25,.175,'z'],taper:[.0,1.283,.09],nut:[0,1.25,.166,'z'],flange:[.074,1.25,.137,'z'],weights:[0,1.308,.143,'z'],wheel:[-.13,1.33,.118,'z'],guard:[-.12,1.4,.045,'z'],guarddoor:[-.12,1.33,.195,'z'],dresser:[-.196,1.02,.1],tank:[.9,.436,-.38],hydmotor:[.95,.7,-.3],filter:[1.09,.2,-.25,'x'],relief:[.84,.505,-.03],gauge:[.84,.58,-.018,'z'],filler:[1.19,.495,-.02],sight:[1.14,.28,.115,'z'],drain:[.82,.115,.125,'z'],hoses:[.56,.61,.21],lubeunit:[-.6,.35,-.055],manifold:[-.487,.51,-.1],coolant:[-1.1,.342,-.4],nozzle:[-.3,1.17,.1],cabinet:[.436,1.2,-.6,'x'],panel:[.7,.78,.51],cables:[.6,.43,0],levelbolts:[.5,.13,.4],waycovers:[.3,.73,.47],mat:[.3,.76,.34],lubelines:[-.42,.6,.0],vertscrew:[.12,1.7,-.5],thumb:[.97,.77,.51],voltmeter:[.86,.745,.535],estop:[.85,.66,.6]};
const spotL={}; for(const id in SPOT){const g=parts[id][0];spotL[id]=g.worldToLocal(V(...SPOT[id].slice(0,3)))}
const N={x:V(1,0,0),'-x':V(-1,0,0),z:V(0,0,1),'-z':V(0,0,-1),'-y':V(0,-1,0),y:V(0,1,0)};
const at=id=>{const g=parts[id][0];g.updateWorldMatrix(true,false);return g.localToWorld((spotL[id]||LC[id].t).clone())};
const nrm=id=>N[(SPOT[id]||[])[3]||'y'];
function put(n,id,off,spin=0){const p=props[n];p.visible=true;p.position.copy(at(id));p.quaternion.setFromUnitVectors(N.y,nrm(id));if(spin)p.quaternion.multiply(new T.Quaternion().setFromAxisAngle(N.y,spin));if(off)p.position.add(off.clone().applyQuaternion(p.quaternion));return p}

/* ---------- animations ---------- */
const S=Math.sin, PI=Math.PI, ez=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}, cyc=(t,p)=>(t%p)/p, there=(k)=>k<.35?ez(k/.35):k<.65?1:1-ez((k-.65)/.35);
const P1=id=>parts[id][0], rot=(id,a,v)=>{const g=P1(id);g.rotation[a]=g.userData.rr[a]+v};
const xMove=v=>{gTab.position.x=v;rot('tablewheel','z',-v*22);rot('rack','z',-v*45)};
const zMove=v=>{gSad.position.z=v;rot('crosswheel','z',v*45);rot('crossscrew','z',v*45)};
const yMove=v=>{gHead.position.y=v;rot('downwheel','z',v*45);rot('downdial','z',v*45);rot('vertscrew','y',v*90)};
const spin=a=>{gSpin.rotation.z=-a;rot('coupling','z',-a)};
const door=k=>{parts._gd[0].rotation.y=k*2.2};
const tri=u=>{u=((u%1)+1)%1;return u<.5?4*u-1:3-4*u};
/* table under power: a trip dog knocks the arm over at each end */
const stroke=(t,per,amp=.32)=>{const u=t/per,v=tri(u+.25);gTab.position.x=v*amp;const f=(((u+.25)%1)+1)%1;P1('dirarm').rotation.z=(f<.5?1:-1)*.28*Math.min(1,Math.min(f%.5,.5-f%.5)*30+.0)*(f%.5<.06?-1+Math.min(1,(f%.5)/.06)*2:1);return Math.floor(u*2+.5)};
const oilRun=(t,sp=.35)=>HL.forEach((c,j)=>{for(let k=0;k<5;k++){const u=(t*sp+k/5)%1;drop(c.getPoint(j?1-u:u).add(V(0,.014,0)),1.1)}});
const flow=(t,ids)=>ids.forEach(n=>{for(let k=0;k<4;k++)drop(LN[n].getPoint((t*.3+k/4)%1),.9)});
const sparks=(t,p)=>{for(let k=0;k<14;k++){const u=(t*2.3+k*.137)%1,a=S(k*7.1)*.35;drop(V(p.x-u*.34,p.y+.004+u*(.03+a*.09)-u*u*.05,p.z+a*u*.12),1.05*(1-u*.7))}};
const slide=(t,id,n='rag',amp=.08)=>{const w=S(t*2.4)*amp,q=S(t*1.1)*amp*.35;const up=Math.abs(nrm(id).y)>.5;return put(n,id,up?V(w,0,q):V(w*.5,0,w*.5))};
const bolts=(t,n,id,sp)=>{const k=cyc(t,1.6);put(n,id,V(0,.004,0),(k<.6?ez(k/.6)*sp:sp*(1-(k-.6)/.4)))};
const indic=(p,q,needle)=>{const d=props.dial;d.visible=true;d.position.copy(p);d.quaternion.copy(q||new T.Quaternion());d.userData.needle.rotation.z=needle};
const qx=s=>new T.Quaternion().setFromAxisAngle(N.z,s*PI/2), qBack=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(N.y,N.z,N.x)), qUp=new T.Quaternion().setFromAxisAngle(N.z,PI);
const show=(n,x,y,z)=>{const p=props[n];p.visible=true;p.rotation.set(0,0,0);p.scale.setScalar(1);p.position.set(x,y,z);return p};
const bar=k=>bars.forEach((b,i)=>b.visible=i<k*10);
const wheelOut=(z=.42,y=0)=>{gWheel.position.set(0,y,z);P1('nut').visible=false};
const fieldOn=k=>{const p=show('field',gTab.position.x,.942,gSad.position.z);p.visible=k>.03;p.scale.set(1,Math.max(.02,k),1)};
const CT=.94, touch=CT-(SY-.1775), onStock=touch+.04; /* head travel that puts the wheel on the chuck, and on the test piece */
const dressAt=()=>{gTab.position.x=.196;return 1.021-(SY-.1775)};
const noWheel=()=>['wheel','flange','weights','nut'].forEach(i=>parts[i].forEach(g=>g.visible=false));
const lift=id=>{if(id==='chuck')gHead.position.y=.24}; /* head up out of the way of the chuck */
const A={
 pulse(){},
 isolate(t){P1('isolator').rotation.x=-there(cyc(t,4))*PI/2}, isolateon(t){P1('isolator').rotation.x=-(1-there(cyc(t,4)))*PI/2;P1('estop').rotation.z=-ez(cyc(t,4)*2-1)*.8},
 padlock(t){P1('isolator').rotation.x=-PI/2;const k=ez(cyc(t,3.5)*2.2);const p=props.padlock;p.visible=true;p.quaternion.setFromAxisAngle(N.y,PI/2);p.position.copy(at('isolator')).add(V(.02+.18*(1-k),-.055,0))},
 trystart(t){bar(0)},
 torch(t,id){lift(id);slide(t*.5,id,'torch',.09)}, wipe(t,id){if(id==='taper')gWheel.position.set(-.34,-.12,.45);lift(id);slide(t,id,'rag',id==='taper'?.015:.08)}, vac(t,id){slide(t*.8,id,'vac',id==='filler'?.005:.1)}, grease(t,id){slide(t,id,'brush',.012)},
 oil(t,id){lift(id);const p=props.can;p.visible=true;p.quaternion.identity();const a=at(id);p.position.copy(a).add(V(0,.03,0));const u=cyc(t,1);drop(a.clone().add(V(0,.055*(1-u*u),0)),1)},
 spanner(t,id){bolts(t,'spanner',id,1.1)}, hex(t,id){if(id==='flange')wheelOut(.42);bolts(t,'hexkey',id,1.6)},
 off(t,id,v){const k=there(cyc(t,4.5)),d=(v||'0,.2,0').split(',').map(Number);parts[id].forEach(g=>g.position.copy(g.userData.rp).add(V(d[0]*k,d[1]*k,d[2]*k)));if(id==='lubeunit')props.can.visible=false},
 lever(t,id){const k=(1-Math.cos(t*1.8))/2,a=id==='saddlelock'?'z':'y';rot(id,a,(a==='y'?-1:1)*k*.9)},
 guard(t,o){door(there(cyc(t,5)));if(o==='bare')noWheel()}, guardshut(t){door(1-ez(cyc(t,4)*2))}, guardtest(t){door(1);bar(.6)},
 rundown(t){const u=t%7,w=16;let a=u<2?u*w:2*w+w*Math.min(u-2,4)-w/8*Math.min(u-2,4)**2;spin(a)},
 run(t,s){spin(t*Number(s||8)*1.3)},
 runtable(t){spin(t*12);stroke(t,7)},
 headup(t){yMove(.22*there(cyc(t,7)))}, jogz(t){yMove(.05+S(t*.8)*.14)}, jogx(t){xMove(S(t*.8)*.3)}, jogy(t){zMove(S(t*.9)*.09)},
 jogcorners(t){const u=t*.7;xMove(Math.max(-1,Math.min(1,S(u)*1.5))*.3);zMove(Math.max(-1,Math.min(1,Math.cos(u)*1.5))*.09)},
 nutoff(t){door(1);const k=ez(cyc(t,4.5)*1.35);const g=P1('nut');g.position.z=k*.09;g.rotation.z=-k*14;if(k<.35){const p=props.spanner;p.visible=true;p.quaternion.setFromUnitVectors(N.y,N.z).multiply(new T.Quaternion().setFromAxisAngle(N.y,2.4-k*14));p.position.set(0,SY,WZ+.07+k*.09)}},
 nuton(t){door(1);const k=1-ez(cyc(t,4.5)*1.35);const g=P1('nut');g.position.z=k*.09;g.rotation.z=-k*14;if(k<.35){const p=props.spanner;p.visible=true;p.quaternion.setFromUnitVectors(N.y,N.z).multiply(new T.Quaternion().setFromAxisAngle(N.y,2.4-k*14));p.position.set(0,SY,WZ+.07+k*.09)}},
 extract(t){door(1);P1('nut').visible=false;const u=cyc(t,5),k=ez(u*1.6),p=show('extract',0,SY,WZ+.075+(1-ez(u*4))*.1);p.rotation.z=-k*9;const r=ez((u-.66)/.2);gWheel.position.z=r*.05;p.position.z+=r*.05},
 wheelaway(t){door(1);const k=there(cyc(t,6));gWheel.position.set(0,-.05*k,.4*k);P1('nut').visible=false}, wheelon(t){door(1);const k=1-ez(cyc(t,4.5)*1.5);gWheel.position.set(0,-.04*k,.35*k);P1('nut').visible=false},
 wheelshow(t){door(1);wheelOut(.42);gWheel.rotation.y=S(t*.8)*.7;parts.flange.concat(parts.weights).forEach(g=>g.visible=false)},
 ring(t){door(1);wheelOut(.42);parts.flange.concat(parts.weights).forEach(g=>g.visible=false);gWheel.rotation.z=-Math.floor(t/4)*.7;const a=show('arbor',0,SY+.05,.52);const n=Math.floor(t)%4,s=n%2?1:-1,u=cyc(t,1),h=u<.3?1-u/.3:u<.4?0:(u-.4)/.6,r=.14;const p=show('mallet',s*S(PI/4)*r,SY+Math.cos(PI/4)*r*(n>1?-1:1),.545+.012+h*.06);p.rotation.set(-h*.35,PI/2,0);p.rotation.order='YXZ'},
 flangeapart(t){door(1);wheelOut(.45);const k=there(cyc(t,5));parts.flange[1].position.z=k*.12;parts.weights.forEach(g=>g.position.z=k*.12);parts.wheel.forEach(g=>g.position.z=k*.055)},
 balance(t){door(1);wheelOut(.5);const u=t%8,a=1.3*Math.exp(-u*.45)*Math.cos(u*1.9);gWheel.rotation.z=a;show('arbor',0,SY,.6);const s=show('stand',0,SY,.6);const c=show('chalk',Math.sin(a)*.165,SY-Math.cos(a)*.165,.622);c.rotation.z=a},
 handspin(t){door(1);spin(t*1.2)},
 indspin(t){door(1);spin(t*1.4);indic(V(0,SY+.031,.075),null,S(t*1.4)*.35)}, indaxial(t){door(1);spin(t*1.4);indic(V(0,SY+.008,.176),qBack,S(t*1.4)*.3)},
 rockspin(t){door(1);const k=S(t*4);gSpin.position.y=SY+Math.max(0,k)*.002;indic(V(0,SY+.031+Math.max(0,k)*.002,.075),null,Math.max(0,k)*.9)},
 rockcoupling(t){const k=S(t*5)*.05;gSpin.rotation.z=k;rot('coupling','z',k)},
 rockhead(t){const k=S(t*3.5);gHead.position.x=k*.003;indic(V(-.263+k*.003,SY+.05,.12),qx(-1),k*.9)},
 backlash(t,a){const k=S(t*1.2),m=Math.max(0,Math.abs(k)-.5)*Math.sign(k)*.012;if(a==='z'){gHead.position.y=m;rot('downwheel','z',k*1.2);rot('downdial','z',k*1.2);indic(V(-.2,GB+m-.001,.1),qUp,m*110)}else{gSad.position.z=m;rot('crosswheel','z',k*1.2);rot('crossscrew','z',k*1.2);indic(V(.15,.93,.251+m),qBack,m*110)}},
 headstep(t){const u=t%6,n=Math.min(4,Math.floor(u)),k=n+ez((u-n)*3),y=-k*.006;gHead.position.y=y;rot('downwheel','z',-k*.7);rot('downdial','z',-k*.7);indic(V(-.2,GB+y-.001,.1),qUp,-k*.45)},
 micro(t){const k=S(t*1.1);rot('microknob','x',k*3);gHead.position.y=k*.004;rot('downdial','z',k*.12);rot('downwheel','z',k*.12)},
 gib(t){const k=S(t*1.3);P1('headgib').position.y=k*.006;const p=put('hexkey','headgib',V(0,.002,0),k*2)},
 level(t){const u=t%8,p=show('level',0,CT,.1);p.rotation.y=u<4?0:PI/2;p.userData.b.position.x=S(t*1.5)*.012*Math.exp(-(u%4)*.6)},
 leveljog(t){const u=t%12,c=[[-.3,0],[.3,0],[0,.09],[0,-.09]],n=Math.floor(u/3),a=c[(n+3)%4],b=c[n],k=ez((u%3)/1.1);xMove(a[0]+(b[0]-a[0])*k);zMove(a[1]+(b[1]-a[1])*k);const p=show('level',gTab.position.x,CT,.1+gSad.position.z);p.userData.b.position.x=S(t*3)*.008*Math.exp(-(u%3))},
 dogs(t){xMove(S(t*.8)*.345);const v=S(t*.8);P1('dirarm').rotation.z=v>.88?-.28*(v-.88)/.12:v<-.88?.28*(-v-.88)/.12:0},
 armreset(t){const u=cyc(t,6),k=there(u),g=P1('dirarm');gTab.position.x=0;parts.dogs[0].children.forEach(m=>{m.userData.x0=m.userData.x0??m.position.x;m.position.x=m.userData.x0+(m.userData.x0<-.2?-.08:.2)});g.position.y=g.userData.rp.y+.07*k;g.rotation.y=k*1.1+S(t*4)*.2*(u>.8?1:0)},
 flow(t,l){flow(t,l.split(',').map(Number))},
 fanspin(t){fan.rotation.y=t*2.2},
 drain(t){show('pan',.82,0,.2);for(let k=0;k<6;k++){const u=(t*1.4+k/6)%1;drop(V(.82,.11-u*u*.06,.14+u*.05),1.2)}},
 fill(t){const p=props.can;p.visible=true;p.quaternion.identity();const a=at('filler');p.position.copy(a).add(V(0,.05,0));p.scale.setScalar(1.6);for(let k=0;k<4;k++){const u=(t*1.6+k/4)%1;drop(a.clone().add(V(0,.09*(1-u*u),0)),1.2)}},
 lid(t){gLid.position.y=.42*there(cyc(t,6))}, lidwipe(t){gLid.position.y=.46;const p=show('rag',TX+S(t*2.2)*.17,.28,TZ+.1+S(t*1.1)*.08);p.scale.setScalar(1.7)}, lidfilter(t){gLid.position.y=.46},
 filterwash(t){gLid.position.y=.46;const g=parts.filter[1],k=ez(t/1.2);g.position.x+=k*.1;g.position.z+=k*.22;const p=props.brush;p.visible=true;p.quaternion.identity();p.position.set(g.position.x+S(t*4)*.035*k,g.position.y+.46+.037,g.position.z);p.scale.setScalar(1.6)},
 estoppress(t){const u=cyc(t,3.5),g=P1('estop');g.children[2].position.z=.034-(u>.15&&u<.6?.009:0);g.rotation.z=-ez((u-.55)/.12)*(1-ez((u-.85)/.12))*.8},
 estop(t){const u=cyc(t,5);spin(u<.45?u*60:27+5*(1-Math.exp(-(u-.45)*12)));P1('estop').children[2].position.z=.034-(u>.43&&u<.9?.009:0)},
 door(t){P1('_door').rotation.y=ez(t/1.5)*1.7;const m=props.meter;m.visible=t>1.2;m.position.set(.5,1.2+S(t*1.5)*.06,-.55);m.rotation.set(0,PI/2,0)},
 hydrun(t){fan.rotation.y=t*18;oilRun(t)}, tableslow(t){fan.rotation.y=t*18;oilRun(t,.2);stroke(t,9);P1('speedlever').rotation.y=-.25}, tablefast(t){fan.rotation.y=t*18;oilRun(t,.6);stroke(t,3.6);P1('speedlever').rotation.y=-.9},
 crossfeed(t){const n=stroke(t,3),q=n%16,k=q<8?q:16-q;gSad.position.z=(k-4)*.018;rot('crossscrew','z',k*.8);rot('crosswheel','z',k*.8)},
 downfeed(t){const n=stroke(t,2.6,.26),k=Math.min(8,n%12);gHead.position.y=-k*.006;rot('downwheel','z',-k*.5);rot('downdial','z',-k*.5);indic(V(-.2,GB-k*.006-.001,.1),qUp,-k*.25)},
 dressset(t){const y=dressAt(),k=1-ez(cyc(t,5)*2);parts.dresser[0].position.y=k*.12;gHead.position.y=.06},
 dress(t){const y=dressAt();spin(t*14);gHead.position.y=y-.001;const z=S(t*1.2)*.03;zMove(z);sparks(t,V(-.004,1.02,.1+z*.0))},
 grind(t){const amp=.24;spin(t*14);gHead.position.y=onStock;stroke(t,4,amp);const x=gTab.position.x;show('stock',x,CT,.1);if(Math.abs(x)<.1)sparks(t,V(0,CT+.04,.1))},
 grindchuck(t){spin(t*14);gHead.position.y=touch;const n=stroke(t,4.4,.33),x=gTab.position.x,q=n%12;gSad.position.z=((q<6?q:12-q)-3)*.03;if(Math.abs(x)<.3)sparks(t,V(0,CT,.1))},
 indchuck(t){xMove(S(t*.7)*.26);zMove(S(t*.23)*.09);indic(V(-.02,CT+.001,.1),null,S(t*1.7)*.12);gHead.position.y=.16},
 chuckon(t){lift('chuck');const k=there(cyc(t,5));bar(k*.8);show('stock',0,CT,.1);fieldOn(k)},
 chuckpush(t){lift('chuck');bar(.8);show('stock',0,CT,.1);fieldOn(1);const p=show('push',-.1-Math.abs(S(t*1.6))*.05,CT+.02,.1);if(cyc(t,7.85)>.5){p.position.set(0,CT+.02,.15+Math.abs(S(t*1.6))*.05);p.rotation.y=PI/2}},
 demag(t){lift('chuck');const u=cyc(t,6),k=1-ez((u-.15)/.35);bar(k*.8);fieldOn(k);const s=show('stock',0,CT+ez((u-.55)/.2)*(1-ez((u-.9)/.1))*.12,.1)},
 chuckspots(t){lift('chuck');const c=[[0,0],[-.19,-.09],[.19,-.09],[.19,.09],[-.19,.09]],n=Math.floor(t/1.6)%5,a=c[(n+4)%5],b=c[n],k=ez((t/1.6%1)*2.5);bar(.8);show('stock',a[0]+(b[0]-a[0])*k,CT+S(k*PI)*.05,.1+a[1]+(b[1]-a[1])*k)},
 measure(t){lift('chuck');show('stock',0,CT+.0,.1).position.y=CT+.03;const n=Math.floor(t/1.5)%4,p=show('mic',[-.085,.085,.085,-.085][n],CT+.045,[.145,.145,.055,.055][n]);p.rotation.y=n>1?PI/2:-PI/2}
};

/* ---------- highlight ---------- */
const INNER=new Set('tableways cylinder hydvalve crossscrew vertscrew headgib coupling spindle colways baseways rack'.split(' '));
/* seen with the guard door open or the tank lid up, otherwise only through a see-through machine */
const NOSE=new Set('taper nut flange weights wheel spindle'.split(' ')), OPEN=new Set('torch wipe handspin indspin indaxial rockspin nutoff nuton extract wheelaway wheelon wheelshow ring flangeapart balance hex'.split(' ')), LIDUP=new Set('lid lidwipe lidfilter filterwash'.split(' '));
let on=new Set(), ghost=false, xray=false, noseOpen=false;
function light(ids,an){ on=new Set(ids.filter(i=>parts[i])); const a=an||['pulse']; noseOpen=ids.includes('guard')&&(a[0]==='vac'||a[0]==='torch')||ids.some(i=>NOSE.has(i))&&(OPEN.has(a[0])||(a[0]==='pulse'&&a[1]!=='shut'));
  ghost=ids.some(i=>INNER.has(i)&&!(noseOpen&&i==='spindle')||(NOSE.has(i)&&!noseOpen)||(i==='filter'&&!LIDUP.has(a[0]))); paint(); }
function paint(){ const g=ghost||xray; mats.forEach(m=>{ const id=m.userData.id; if(id[0]==='_')return; const h=on.has(id), solid=h||!g||(xray&&!ghost&&(INNER.has(id)||NOSE.has(id)||id==='filter')); const op=solid?m.userData.op:.15; m.transparent=op<1; m.opacity=op; m.depthWrite=solid; m.needsUpdate=true; if(h){m.color.copy(m.userData.col).lerp(HI,.62)}else{m.color.copy(m.userData.col);m.emissive.setHex(0)} });
  root.traverse(o=>{ if(o.isLineSegments){const id=o.parent.userData.id;o.visible=!g||on.has(id)} else if(o.isMesh&&o.userData.id){o.castShadow=!g;o.renderOrder=on.has(o.userData.id)?1:0} }); }

/* ---------- camera ---------- */
const DIR={F:[0,.22,1],FR:[.62,.38,.85],FL:[-.66,.36,.85],R:[1,.3,.4],L:[-1,.25,.35],T:[.12,1,.6],B:[.25,.45,-1],RR:[.85,.4,-.6],RT:[.55,.8,.7],LL:[-.8,.45,-.3]};
let goalP=V(0,0,0), goalT=V(0,0,0), flying=false;
function view(spec,ids){ const [d,z]=(spec||'FR').split('@'); const b=ids&&ids.length?bounds(ids.filter(i=>parts[i])):new T.Box3().setFromObject(root); if(b.isEmpty()) b.setFromObject(root); let c=b.getCenter(V(0,0,0)), dist=(z?+z*1.55:Math.max(1.3,b.getSize(V(0,0,0)).length()*2.1)); if(!ids||!ids.length) dist=Math.max(dist,5.2);
  const w=Math.min(1,cam.aspect/1.2); dist/=Math.max(.5,w); if(dist>3.2) c.lerp(V(.05,.92,0),.75); else if(dist>2.2)c.lerp(V(.05,.95,.05),.3);
  goalT.copy(c); goalP.copy(c).add(V(...DIR[d]).normalize().multiplyScalar(dist)); if(goalP.y<.12)goalP.y=.12; flying=true; if(still){cam.position.copy(goalP);ctl.target.copy(goalT);flying=false} }
ctl.addEventListener('start',()=>flying=false);

/* ---------- labels ---------- */
const lab=document.createElement('div'); lab.className='tags'; host.append(lab); let tags=[], named=null;
function setTags(ids){ lab.textContent=''; tags=ids.filter(i=>parts[i]&&PARTS[i]).slice(0,4).map(id=>{const e=document.createElement('span');e.textContent=PARTS[id][0];lab.append(e);return {id,e}}); }
function placeTags(){ const w=host.clientWidth,h=host.clientHeight,used=[]; tags.forEach(t=>{ const p=(spotL[t.id]?at(t.id):P1(t.id).localToWorld(LC[t.id].c.clone())).project(cam); let x=(p.x+1)/2*w,y=(1-p.y)/2*h; const vis=p.z<1&&x>-40&&x<w+40&&y>-40&&y<h+40; t.e.style.display=vis?'':'none'; if(!vis)return; const ew=t.e.offsetWidth; const lx=Math.max(ew/2+8,Math.min(w-ew/2-8,x)), fit=v=>Math.max(8,Math.min(h-low-32,v)), free=v=>used.every(u=>Math.abs(u.x-lx)>=(u.w+ew)/2+6||Math.abs(u.y-v)>=28); /* first free place above the part, then below */ const ly=[0,-30,-60,-90,30,60,90].map(o=>fit(y-46+o)).find(free)??fit(y-46); used.push({x:lx,y:ly,w:ew}); t.e.style.transform=`translate(${lx-ew/2}px,${ly}px)`; const dx=x-lx,dy=y-ly-26; t.e.style.setProperty('--len',Math.max(0,Math.hypot(dx,dy))+'px'); t.e.style.setProperty('--ang',Math.atan2(-dx,dy)+'rad'); t.e.style.setProperty('--ox',ew/2+'px'); }); }

/* ---------- loop ---------- */
let anim=['pulse'], t0=0, clock=new T.Clock(), T_=0, playing=true;
function rest(){ all.forEach(g=>{g.position.copy(g.userData.rp);g.rotation.copy(g.userData.rr);g.scale.setScalar(1);g.visible=true}); groups.forEach(g=>{g.position.copy(g.userData.rp);g.rotation.copy(g.userData.rr)}); for(const k in props)props[k].visible=false; drops.forEach(d=>d.visible=false); dn=0; root.updateMatrixWorld(true); }
let hide=new Set();
function pose(t){ rest(); hide.forEach(id=>(parts[id]||[]).forEach(g=>g.visible=false)); if(!on.has('dresser'))parts.dresser[0].visible=false; bar(.6); if(noseOpen)door(1); const f=A[anim[0]]||A.pulse; f(t,anim[1],anim[2]); root.updateMatrixWorld(true); }
function frame(dt){ if(playing&&!still) T_+=dt; pose(still?1.4:T_); const e=.28+.24*S(T_*4); mats.forEach(m=>{if(on.has(m.userData.id)){m.emissive.copy(HI);m.emissiveIntensity=e}}); if(flying){const k=1-Math.exp(-dt*4.2);cam.position.lerp(goalP,k);ctl.target.lerp(goalT,k);if(cam.position.distanceTo(goalP)<.004)flying=false} ctl.update(); ren.render(scene,cam); placeTags(); }
let seen=true; new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(host);
(function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);if(seen)frame(dt)})();
let low=0; const size=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);
  /* frame everything in the part of the picture above the buttons */
  const bar=host.querySelector('.tools');low=bar&&bar.offsetHeight?Math.min(h*.35,bar.offsetHeight+14):0;cam.aspect=w/(h-low);cam.setViewOffset(w,h-low,0,0,w,h)}; const roS=new ResizeObserver(size); roS.observe(host); size();
const theme=()=>{const c=new T.Color(css('--stage')||'#c9d6e0');scene.background=c;scene.fog=new T.Fog(c.clone(),6.5,13);floor.material.color.set(css('--floor')||'#8794a0').convertSRGBToLinear()}; theme(); matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme); new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
/* pick */
const ray=new T.Raycaster(), m2=new T.Vector2(); let dx=0,dy=0; ren.domElement.addEventListener('pointerdown',e=>{dx=e.clientX;dy=e.clientY});
ren.domElement.addEventListener('pointerup',e=>{ if(Math.hypot(e.clientX-dx,e.clientY-dy)>6)return; const r=ren.domElement.getBoundingClientRect(); m2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2); ray.setFromCamera(m2,cam); const hit=ray.intersectObject(root,true).find(h=>h.object.isMesh&&PARTS[h.object.userData.id]&&h.object.material.opacity>.3); if(hit)onPick(hit.object.userData.id); });
view('FR',[]); cam.position.copy(goalP); ctl.target.copy(goalT);
/* the parts a step has already removed stay off */
return { show(ids,an,v,off){ hide=new Set(off||[]); anim=(an||'pulse').split(':'); T_=0; rest(); light(ids,anim); setTags(ids); if(LIDUP.has(anim[0]))pose(1.6); view(v,ids); },
  part(id){ hide=new Set(); anim=['pulse']; T_=0; rest(); light([id]); setTags([id]); const s=LC[id].s.length(); view((DVIEW[id]||'FR')+'@'+Math.max(.75,Math.min(3,s*1.9)),[id]); },
  home(){ hide=new Set(); anim=['pulse']; rest(); light([]); setTags([]); view('FR',[]); },
  play(v){playing=v}, xray(v){xray=v;paint()}, view(v){view(v,[...on])}, has:id=>!!parts[id], anims:A, parts, frame, _t(v){T_=v} };
}
const DVIEW={base:'FR',levelbolts:'FR',baseways:'R',colways:'F',mat:'F',rack:'F',hydvalve:'F',crossstops:'R',limits:'R',microknob:'R',headgib:'R',headmotor:'B',coupling:'RR',spindle:'F',taper:'F',nut:'F',flange:'F',weights:'F',wheel:'F',guard:'F',guarddoor:'F',dresser:'F',tank:'FR',hydmotor:'R',filter:'R',relief:'R',lubeunit:'L',lubelines:'L',manifold:'L',coolant:'L',nozzle:'FL',cabinet:'R',isolator:'R',chuck:'T',speedlever:'F',dirarm:'F',dogs:'F',tablewheel:'FL',crosswheel:'F'};
