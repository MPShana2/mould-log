/* 3D mill, built from simple shapes at real size in metres. X = operator's right, Y = up, Z = toward the operator.
   Proportions follow the Hafco BM-53VE / 63VE specification table. */
function makeMill(host, onPick){
const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z), SZ=.26;
const css=n=>{const e=document.createElement("i");e.style.color=`var(${n})`;host.append(e);const c=getComputedStyle(e).color;e.remove();return c};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:false});
ren.setPixelRatio(Math.min(devicePixelRatio||1,2)); ren.shadowMap.enabled=true; ren.shadowMap.type=T.PCFSoftShadowMap; ren.outputEncoding=T.sRGBEncoding;
host.prepend(ren.domElement);
const scene=new T.Scene(), cam=new T.PerspectiveCamera(32,1,.05,30);
const ctl=new T.OrbitControls(cam,ren.domElement); ctl.enableDamping=true; ctl.maxPolarAngle=Math.PI*.62; ctl.minDistance=.35; ctl.maxDistance=8;
scene.add(new T.HemisphereLight(0xffffff,0x8a9aa8,1.0));
const sun=new T.DirectionalLight(0xffffff,1.05); sun.position.set(2.2,4.2,3); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-1.8,right:1.8,top:2.4,bottom:-1.2,near:.5,far:9}); sun.shadow.bias=-.0006; sun.shadow.normalBias=.01; scene.add(sun);
const fill=new T.DirectionalLight(0xdfeaff,.3); fill.position.set(-3,2,-2); scene.add(fill);

const C={blue:0x1f63a8,cast:0xd3d6d2,steel:0xaeb4b8,dark:0x2b3035,iron:0x6f767b,brass:0xc79a3d,rubber:0x24272a,white:0xeceeea,red:0xc9202a,green:0x2f8f4e,chrome:0xdfe3e6,oil:0xe0a52a,tray:0x1c558f,belt:0x202326};
const root=new T.Group(); scene.add(root);
const parts={}, HI=new T.Color(0xffa000).convertSRGBToLinear();
const G=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);g.userData.rp=g.position.clone();return g};
const groups=[]; const mv=(p)=>{const g=G(p);groups.push(g);return g};
const pivot=(p,x,y,z)=>{const o=G(p,x,y,z);groups.push(o);const i=new T.Group();i.position.set(-x,-y,-z);o.add(i);return [o,i]};
const gKnee=mv(root), gSad=mv(gKnee), gTab=mv(gSad);
const [oTur,gTur]=pivot(root,0,1.2,-.42), gRam=mv(gTur), [oNod,gNod]=pivot(gRam,0,1.46,0), [oHead,gHead]=pivot(gNod,0,1.46,.15), gQuill=mv(gHead), gSpin=mv(gQuill);
gSpin.position.set(0,0,SZ); gSpin.userData.rp=gSpin.position.clone();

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
function handle(axis,x,y,z,r=.07){ /* ball crank handle about axis, local to part pivot */ cyl(.02,.03,axis,x,y,z,C.chrome); const p=axis==='x'?[[0,-r*.55,0],[0,r,0]]:[[-r*.55,0,0],[r,0,0]]; rod(V(x+p[0][0],y+p[0][1],z+p[0][2]),V(x+p[1][0],y+p[1][1],z+p[1][2]),.008,C.chrome); ball(.017,x+p[0][0],y+p[0][1],z+p[0][2],C.chrome); ball(.014,x+p[1][0],y+p[1][1],z+p[1][2],C.chrome); const e=axis==='x'?V(.06,0,0):V(0,0,.06); if(axis==='x'&&x<0)e.x*=-1; const q=V(x+p[1][0],y+p[1][1],z+p[1][2]); rod(q,q.clone().add(e),.011,C.chrome); }
const lever=(x,y,z,dx,dy,dz,r=.006,b=.014)=>{rod(V(x,y,z),V(x+dx,y+dy,z+dz),r,C.steel);ball(b,x+dx,y+dy,z+dz)};

/* ---------- fixed castings ---------- */
part('base',root); box(.62,.14,1.05,0,.07,0,C.cast); box(.68,.03,1.1,0,.015,0,C.cast);
part('holdbolts',root); for(const x of[-.29,.29])for(const z of[-.48,.48]){hex(.017,.02,'y',x,.045,z);cyl(.026,.005,'y',x,.034,z,C.steel)}
part('sump',root); box(.44,.07,.5,0,.085,.18,0x4f8fa8,{opacity:.75,transparent:true}); cyl(.04,.13,'y',-.2,.2,-.36,C.dark); tube([[-.2,.27,-.36],[-.24,.6,-.44],[-.24,1.1,-.4],[-.16,1.24,-.02],[-.09,1.16,.2]],.008,0x2f6fae);
part('tray',root); box(.92,.018,1.24,0,.155,.13,C.tray,{r:.001}); for(const s of[-1,1])box(.018,.07,1.24,s*.46,.185,.13,C.tray,{r:.001,rz:-s*.25}); box(.94,.07,.018,0,.185,.76,C.tray,{r:.001,rx:.3}); box(.94,.07,.018,0,.185,-.49,C.tray,{r:.001,rx:-.3}); box(.12,.004,.12,-.22,.167,.5,C.dark,{r:.001});
part('column',root); { const g=new T.CylinderGeometry(.262,.325,1.02,4,1); g.rotateY(Math.PI/4); g.scale(1,1,1.08); mesh(g,C.cast,0,.66,-.42); box(.33,.92,.05,0,.69,-.205,C.cast,{r:.004}); box(.2,.3,.02,.0,.6,-.665,C.cast,{rx:.04}); }
part('zways',root); for(const s of[-1,1]) box(.07,.9,.035,s*.125,.7,-.165,C.steel,{r:.002});
part('cabinet',root); { box(.2,.62,.36,.38,.55,-.46,C.cast,{r:.006}); }
{ const [o,i]=pivot(root,.482,.55,-.64); parts._door=[o]; part('cabinet',i); box(.014,.58,.33,.489,.55,-.465,C.white,{r:.004}); label(.07,.07,(g,w,h)=>{g.fillStyle='#ffd21a';g.fillRect(0,0,w,h);g.fillStyle='#111';g.beginPath();g.moveTo(w*.56,h*.08);g.lineTo(w*.26,h*.56);g.lineTo(w*.48,h*.56);g.lineTo(w*.4,h*.92);g.lineTo(w*.74,h*.4);g.lineTo(w*.52,h*.4);g.closePath();g.fill()},.4975,.68,-.5,Math.PI/2);
  part('isolator',i,.497,.46,-.38); cyl(.035,.014,'x',.004,0,0,0xffcf1f); box(.022,.075,.018,.02,0,0,C.red,{r:.004}); }
part('cabinet',root); { for(let r=0;r<3;r++)for(let k=0;k<4;k++)box(.02,.07,.045,.468,.42+r*.12,-.58+k*.075,[0x3b4650,0x55626d,0x2f3a44][r],{r:.002,ed:0}); }

/* ---------- knee ---------- */
part('knee',gKnee); prof([[-.145,.36],[-.145,.69],[.52,.69],[.52,.55],[.3,.42],[.1,.36]],.31,C.cast);
part('yways',gKnee); for(const s of[-1,1]) box(.06,.022,.64,s*.12,.705,.19,C.steel,{r:.001});
part('pedestal',root); cyl(.085,.26,'y',0,.27,.16,C.cast,{r2:.058}); 
part('kneefit',root); cyl(.036,.03,'y',0,.41,.16,C.brass); rod(V(.03,.41,.17),V(.075,.42,.2),.005,C.brass); ball(.009,.078,.42,.202,C.brass);
part('kneescrew',gKnee,0,.4,.16); thread(.021,.46,'y',0,-.02,0);
{ const g=part('kneecrank',gKnee,-.12,.6,.53); g.rotation.y=-.55; g.userData.rr=g.rotation.clone(); cyl(.03,.09,'z',0,0,.03,C.iron); cyl(.038,.02,'z',0,0,.08,C.chrome); tube([[0,0,.1],[-.05,-.03,.13],[-.1,-.1,.15],[-.13,-.16,.15]],.011,C.cast); rod(V(-.13,-.16,.15),V(-.13,-.16,.25),.012,C.chrome); }
part('kneelock',gKnee); for(const y of[.62,.45]) lever(-.158,y,-.09,-.055,-.05,.03);
part('kneegib',gKnee,0,0,0); box(.014,.32,.045,-.083,.53,-.165,C.brass,{r:.001});
part('kneegibs',gKnee); for(const y of[.7,.36]) cyl(.013,.016,'y',-.083,y,-.165,C.dark,{n:6});
part('saddlegib',gSad); box(.012,.024,.27,.084,.712,.24,C.brass,{r:.001});
part('saddlegibs',gSad); for(const z of[.095,.385]) cyl(.011,.016,'z',.084,.714,z,C.dark,{n:6});
part('yscrew',gKnee,0,.645,.22); thread(.016,.62,'z',0,0,0);
part('ynut',gSad); cyl(.034,.06,'z',0,.645,.24,C.brass); box(.05,.06,.05,0,.685,.24,C.iron);
part('yfeed',gKnee); cyl(.045,.07,'z',.0,.645,.555,C.cast); box(.12,.16,.1,.02,.535,.585,C.white,{r:.014}); label(.09,.07,(g,w,h)=>{g.fillStyle='#1b2c5a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 90px Arial';g.fillText('Y feed',90,180);g.fillStyle='#e9b41c';g.fillRect(0,h-90,w,90)},.02,.535,.6365);
part('ygears',gKnee,0,.645,.6); cyl(.036,.018,'z',0,0,0,C.brass,{r2:.024,n:20}); cyl(.012,.03,'y',0,-.04,-.003,C.steel,{n:12});
part('yhandle',gKnee,0,.645,.63); cyl(.036,.022,'z',0,0,0,C.chrome); handle('z',0,0,.035,.075);
part('oiler',gKnee); box(.05,.05,.07,-.185,.6,.34,C.dark,{r:.004}); cyl(.032,.11,'y',-.187,.52,.34,C.oil,{opacity:.7,transparent:true,sh:0}); cyl(.034,.01,'y',-.187,.462,.34,C.dark);
part('oilhandle',gKnee,-.187,.625,.34); rod(V(0,0,0),V(0,.07,0),.007,C.chrome); ball(.016,0,.08,0); parts.oiler.push(parts.oilhandle[0]); parts.oilhandle[0].children.forEach(m=>{m.userData.id='oiler';m.material=mat('oiler',m.material.color.getHex(),{roughness:.4})});
part('dist',gKnee); box(.022,.022,.12,-.172,.668,.2,C.brass,{r:.002}); box(.022,.022,.07,-.172,.5,-.02,C.brass,{r:.002});
const OUT=[[.08,.79,.345],[-.08,.79,.13],[0,.775,.24],[-.12,.722,.24],[.12,.722,.24],[0,.68,.24],[-.125,.56,-.14],[.125,.56,-.14],[0,.42,.16]], LN=[];
part('oillines',gKnee); OUT.forEach((o,i)=>{ const low=i>5, s=low?[-.172,.5,-.045+(i-6)*.025]:[-.172,.675,.15+i*.02]; const mid=[(s[0]*.8+o[0]*.2),(s[1]+o[1])/2+(low?.0:.015),(s[2]+o[2])/2]; const pts=[[-.187,.6,.34],s,mid,o]; LN.push(new T.CatmullRomCurve3(pts.map(p=>V(...p)))); tube(pts,.0035,C.brass); ball(.007,...o,C.brass); });

/* ---------- saddle and table ---------- */
part('saddle',gSad); box(.38,.065,.31,0,.75,.24,C.blue,{r:.006}); for(const s of[-1,1]) box(.05,.05,.31,s*.165,.705,.24,C.blue,{r:.004});
part('ylock',gSad); lever(-.192,.745,.3,-.05,-.03,.04);
part('xlocks',gSad); for(const x of[-.12,.12]) lever(x,.775,.4,.03,-.045,.05);
part('tablegib',gSad); box(.36,.022,.012,0,.79,.352,C.brass,{r:.001});
part('tablegibs',gSad); for(const x of[-.192,.192]) cyl(.011,.016,'x',x,.79,.352,C.dark,{n:6});
part('xnut',gSad); cyl(.03,.07,'x',0,.775,.24,C.brass); 
part('wipers',gSad); for(const z of[.078,.402]) for(const s of[-1,1]) box(.085,.022,.012,s*.13,.727,z,C.rubber,{r:.001}); 
part('wipers',gKnee); for(const s of[-1,1]) box(.08,.012,.045,s*.125,.698,-.165,C.rubber,{r:.001});
part('waycover',gSad); { const mk=(z0,y0,z1,y1)=>{const n=26,p=[];for(let i=0;i<=n;i++){const t=i/n;p.push([z0+(z1-z0)*t,y0+(y1-y0)*t+Math.sin(Math.PI*t)*.012+(i%2?.004:0)])} const b=p.slice().reverse().map(q=>[q[0],q[1]-.004]); const s=new T.Shape(); p.concat(b).forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q)); const g=new T.ExtrudeGeometry(s,{depth:.33,bevelEnabled:false}); g.translate(0,0,-.165); g.rotateY(-Math.PI/2); mesh(g,C.rubber,0,0,0,{ed:0,side:T.DoubleSide,roughness:.8})}; mk(.41,.735,.6,.7); mk(.07,.735,-.12,.85); }
part('xscrew',gTab,0,.775,.24); thread(.015,1.34,'x',0,0,0);
part('table',gTab); box(1.37,.055,.254,0,.8425,.24,C.iron,{r:.003}); box(1.37,.03,.17,0,.803,.24,C.iron,{r:.003}); for(const s of[-1,1]) box(.03,.09,.2,s*.7,.79,.24,C.cast,{r:.006});
part('tslots',gTab); for(const z of[.175,.24,.305]) box(1.22,.004,.016,0,.8695,z,C.dark,{r:0,ed:0}); for(const s of[-1,1]) box(.03,.004,.2,s*.635,.8695,.24,C.dark,{r:0,ed:0}); box(1.36,.01,.004,0,.836,.3685,C.dark,{r:0,ed:0});
part('stops',gTab); for(const x of[-.36,.36]) {box(.05,.024,.025,x,.836,.379,C.steel,{r:.003}); hex(.007,.01,'z',x,.836,.396)}
part('stops',gSad); box(.06,.03,.03,0,.8,.405,C.dark,{r:.003});
part('xfeed',gTab); cyl(.045,.07,'x',.75,.775,.24,C.cast); box(.1,.17,.13,.765,.66,.25,C.white,{r:.014}); label(.09,.08,(g,w,h)=>{g.fillStyle='#1b2c5a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 90px Arial';g.fillText('X feed',100,190);g.fillStyle='#e9b41c';g.fillRect(0,h-90,w,90)},.765,.67,.3165); cyl(.014,.02,'z',.765,.605,.32,C.dark);
part('xgears',gTab,.795,.775,.24); cyl(.036,.018,'x',0,0,0,C.brass,{r2:.024,n:20}); cyl(.012,.03,'y',-.003,-.04,0,C.steel,{n:12});
part('xhandler',gTab,.825,.775,.24); cyl(.036,.022,'x',0,0,0,C.chrome); handle('x',.035,0,0,.075);
part('xhandlel',gTab,-.74,.775,.24); cyl(.036,.03,'x',0,0,0,C.chrome); handle('x',-.035,0,0,.075);
part('vice',gTab); { box(.17,.02,.2,0,.88,.24,C.iron); cyl(.085,.02,'y',0,.898,.24,C.iron); box(.14,.05,.3,0,.93,.24,0x4a4f53); box(.14,.045,.05,0,.975,.12,0x4a4f53); box(.14,.045,.05,0,.975,.27,0x4a4f53); thread(.012,.16,'z',0,.94,.43); rod(V(-.07,.94,.5),V(.07,.94,.5),.007,C.chrome); }
part('scales',gTab); box(1.15,.028,.022,0,.825,.1,0x3c4a57,{r:.003});
part('scales',gKnee); box(.022,.028,.52,.17,.665,.2,0x3c4a57,{r:.003});
part('scales',root); box(.03,.55,.022,.2,.68,-.2,0x3c4a57,{r:.003});
parts._block=[];

/* ---------- turret, ram, head ---------- */
part('turret',gTur); cyl(.205,.06,'y',0,1.2,-.42,C.steel); cyl(.2,.05,'y',0,1.25,-.42,C.cast); box(.31,.09,.44,0,1.315,-.42,C.cast);
part('turretbolts',gTur); for(const s of[-1,1])for(const z of[-.54,-.3]){hex(.014,.022,'y',s*.175,1.286,z)}
part('rambolts',gTur); for(const z of[-.54,-.3]){hex(.013,.03,'x',.168,1.335,z)}
part('rampinion',gTur,.17,1.31,-.42); hex(.019,.034,'x',0,0,0,C.steel);
part('ram',gRam); box(.22,.17,1.02,0,1.445,-.56,C.cast,{r:.02}); { const m=mesh(new T.TorusGeometry(.028,.008,10,24),C.dark,0,1.565,-.3,{ed:0}); }
part('adapter',gRam); box(.24,.24,.12,0,1.46,-.08,C.cast,{r:.02}); part('adapter',gNod); cyl(.12,.25,'x',0,1.46,0,C.cast); cyl(.1,.26,'x',0,1.46,0,C.steel,{ed:0}); cyl(.125,.08,'z',0,1.46,.1,C.cast);
part('tiltbolts',gNod); for(const a of[.9,2.6,4.4]) hex(.014,.028,'x',.135,1.46+Math.sin(a)*.085,Math.cos(a)*.085);
part('nodworm',gRam,0,1.605,-.05); hex(.015,.05,'y',0,0,0,C.steel);
part('head',gHead); cyl(.13,.05,'z',0,1.46,.165,C.blue); box(.2,.4,.19,0,1.44,SZ,C.blue,{r:.03}); box(.3,.24,.04,0,1.46,.2,C.blue,{r:.02}); cyl(.062,.06,'y',0,1.23,SZ,C.blue); cyl(.13,.1,'y',0,1.675,SZ,C.blue); label(.07,.045,(g,w,h)=>{g.fillStyle='#111';g.fillRect(0,0,w,h);g.fillStyle='#ddd';for(let i=0;i<5;i++)g.fillRect(40,40+i*52,w-80-(i%2)*120,18)},0,1.585,SZ+.0962);
part('headbolts',gHead); const HB=[[-.128,1.54],[.128,1.38],[.128,1.54],[-.128,1.38]]; HB.forEach(b=>hex(.015,.024,'z',b[0],b[1],.232));
part('headworm',gHead,.12,1.6,.2); hex(.014,.05,'x',.02,0,0,C.steel);
part('belthousing',gHead); box(.3,.24,.6,0,1.855,.12,C.blue,{r:.035}); 
part('display',gHead); box(.27,.13,.012,0,1.835,.424,C.white,{r:.004}); label(.25,.115,(g,w,h)=>{g.fillStyle='#eef0ee';g.fillRect(0,0,w,h);g.fillStyle='#111';g.font='bold 30px Arial';g.fillText('SPINDLE SPEED',30,46);g.fillRect(30,66,190,84);g.fillStyle='#ff5a3c';g.font='bold 66px monospace';g.fillText('0400',46,130);g.fillStyle='#111';g.font='26px Arial';g.fillText('LOW 50 to 400',270,95);g.fillText('HIGH 400 to 3550',270,135)},0,1.835,.4312);
part('belthousing',gHead); label(.24,.05,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#1a4f94';g.font='italic bold 46px Arial';g.fillText('HAFCO',20,70);g.fillStyle='#c22029';g.font='italic bold 38px Arial';g.fillText('METALMASTER',200,68)},0,1.935,.4205);
part('vents',gHead); for(const s of[-1,1])for(const z of[.0,.2]){box(.008,.07,.14,s*.153,1.87,z,C.dark,{r:.002});for(let i=0;i<4;i++)box(.012,.007,.12,s*.156,1.848+i*.015,z,0x4a525a,{r:0,ed:0})}
part('speedwheel',gHead,.165,1.86,.345); cyl(.045,.022,'x',.012,0,0,C.chrome); cyl(.018,.04,'x',.0,0,0,C.steel); rod(V(.02,.03,0),V(.07,.03,0),.008,C.chrome);
part('speedchain',gHead); tube([[.13,1.86,.345],[.05,1.9,.33],[.0,1.93,.3]],.005,C.steel); box(.12,.008,.2,0,1.945,SZ,C.steel,{r:.002});
part('motor',gHead); cyl(.125,.03,'y',0,1.985,-.04,C.blue); cyl(.112,.3,'y',0,2.14,-.04,C.blue); cyl(.118,.06,'y',0,2.31,-.04,C.blue,{r2:.1}); for(let i=0;i<20;i++){const a=i/20*6.283;box(.006,.24,.014,Math.cos(a)*.115,2.13,-.04+Math.sin(a)*.115,C.blue,{r:0,ed:0,ry:-a+Math.PI/2})} box(.07,.09,.05,.13,2.12,-.04,C.blue);
const cone=(rb,rt,h,y,c)=>cyl(rb,h,'y',0,y,0,c,{r2:rt,n:40});
part('vpmotor',gHead,0,1.86,-.04); cyl(.017,.2,'y',0,0,0,C.steel); const mL=cone(.108,.04,.03,-.02,C.steel), mU=cone(.04,.108,.03,.02,C.steel);
part('vpspindle',gHead,0,1.86,SZ); cyl(.022,.2,'y',0,0,0,C.steel); const sL=cone(.108,.04,.03,-.02,C.steel), sU=cone(.04,.108,.03,.02,C.steel);
part('belt',gHead,0,1.86,0); const BN=90, bg=new T.BufferGeometry(); bg.setAttribute('position',new T.BufferAttribute(new Float32Array((BN+1)*4*3),3)); bg.setAttribute('color',new T.BufferAttribute(new Float32Array((BN+1)*4*3),3)); { const ix=[];for(let i=0;i<BN;i++)for(let k=0;k<4;k++){const a=i*4+k,b=i*4+(k+1)%4;ix.push(a,b,a+4,b,b+4,a+4)} bg.setIndex(ix); }
const beltM=new T.Mesh(bg,mat('belt',0x3a3f44,{vertexColors:true,side:T.DoubleSide,roughness:.85})); beltM.userData.id='belt'; beltM.castShadow=true; beltM.frustumCulled=false; cur.add(beltM);
part('brakeshoe',gHead,0,1.745,SZ); for(const a of[.25,Math.PI+.25]) mesh(new T.TorusGeometry(.068,.011,8,24,Math.PI-.5),0x8a5a3a,0,0,0,{rx:Math.PI/2,rz:a,ed:0}); cyl(.054,.02,'y',0,0,0,C.steel);
part('timingbelt',gHead); { const s=new T.Shape(); const r1=.034,r2=.05,d=.075; s.absarc(0,0,r2,Math.PI/2,Math.PI*1.5); s.absarc(d,0,r1,-Math.PI/2,Math.PI/2); s.closePath(); const h=new T.Path(); h.absarc(0,0,r2-.005,Math.PI/2,Math.PI*1.5); h.absarc(d,0,r1-.005,-Math.PI/2,Math.PI/2); s.holes.push(h); const g=new T.ExtrudeGeometry(s,{depth:.014,bevelEnabled:false}); mesh(g,C.belt,0,1.712,SZ,{rx:Math.PI/2,ed:0,side:T.DoubleSide}); }
const gear=(r,h,n,y,c)=>{const s=new T.Shape();for(let i=0;i<n*4;i++){const a=i/(n*4)*6.2832,q=(i%4<2)?r:r*.9;i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(q,0)} const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});return mesh(g,c,0,y,0,{rx:-Math.PI/2,ed:0})};
part('backgear',gHead,0,1.655,SZ); gear(.066,.016,36,0,C.steel); const gBull=cur; part('backgear',gHead,.087,1.655,SZ); gear(.024,.016,13,0,C.brass); cyl(.007,.07,'y',0,.025,0,C.steel); cyl(.032,.012,'y',0,.052,0,C.steel); const gPin=cur;
part('brake',gHead,-.14,1.8,.35); rod(V(0,0,0),V(-.1,-.03,.06),.007,C.steel); ball(.017,-.1,-.03,.06); cyl(.016,.02,'x',0,0,0,C.dark);
part('hilo',gHead,.125,1.675,.31); cyl(.017,.025,'x',0,0,0,C.dark); lever(.015,0,0,.02,-.01,.09,.007,.016); for(const y of[-.008,.008]) cyl(.003,.004,'x',.0145,y,0,C.chrome,{ed:0});
part('spcup',gHead); cyl(.006,.07,'x',.145,1.69,.225,C.steel); cyl(.012,.026,'y',.18,1.7,.225,C.steel); cyl(.014,.007,'y',.18,1.716,.225,C.steel); 
part('bgcup',gHead); cyl(.006,.07,'x',.13,1.592,.285,C.steel); cyl(.012,.026,'y',.165,1.602,.285,C.steel); cyl(.014,.007,'y',.165,1.618,.285,C.steel);
part('feedrate',gHead,-.1,1.54,.25); box(.012,.07,.06,-.004,0,0,C.dark,{r:.003}); cyl(.016,.02,'x',-.018,0,0,C.steel); lever(-.026,0,0,-.03,.012,.045,.006,.014);
part('quilllever',gHead,.11,1.4,SZ); cyl(.028,.05,'x',0,0,0,C.dark); lever(.03,0,0,.03,-.13,.09,.008,.019);
part('returnspring',gHead,-.115,1.4,SZ); cyl(.048,.045,'x',0,0,0,C.iron); { const p=[];for(let i=0;i<=90;i++){const a=i/90*18.8,r=.012+.026*i/90;p.push(V(-.026,Math.cos(a)*r,Math.sin(a)*r))} mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),160,.0022,5),C.chrome,0,0,0,{ed:0}); }
part('finewheel',gHead,-.1,1.47,.385); mesh(new T.TorusGeometry(.052,.007,10,36),C.dark,0,0,.025,{ed:0}); for(let i=0;i<3;i++){const a=i*2.094;rod(V(0,0,.02),V(Math.cos(a)*.05,Math.sin(a)*.05,.025),.004,C.dark)} cyl(.013,.05,'z',0,0,.005,C.steel);
part('depthstop',gHead); thread(.008,.2,'y',.035,1.38,.378); box(.035,.03,.04,.035,1.475,.372,C.dark,{r:.003}); box(.016,.2,.004,.0,1.38,.36,C.white,{r:0});
part('depthnut',gHead,.035,1.4,.378); cyl(.016,.012,'y',0,0,0,C.chrome); cyl(.016,.008,'y',0,-.016,0,C.chrome); parts.depthstop.push(parts.depthnut[0]); parts.depthnut[0].children.forEach(m=>m.userData.id='depthstop');
part('feedtrip',gHead,-.07,1.35,.36); lever(0,0,0,-.012,-.07,.04,.006,.013); cyl(.012,.02,'z',0,0,0,C.dark);
part('quilllock',gHead,.05,1.275,.35); lever(0,0,0,.045,-.03,.03,.005,.011); cyl(.01,.02,'z',0,0,0,C.dark);
part('qfeed',gHead,.105,1.53,SZ); box(.014,.07,.06,0,0,0,C.dark,{r:.004}); lever(.01,0,0,.03,.005,.045,.006,.015);
part('quill',gQuill); cyl(.045,.3,'y',0,1.29,SZ,C.chrome); box(.03,.02,.07,.03,1.43,.33,C.iron,{r:.003});
part('spindle',gSpin); cyl(.034,.045,'y',0,1.125,0,C.steel); for(const s of[-1,1])box(.012,.012,.016,s*.026,1.099,0,C.dark,{r:.001}); cyl(.019,.72,'y',0,1.48,0,C.steel); for(const y of[1.17,1.2,1.4])cyl(.037,.016,'y',0,y,0,C.brass);
part('drawbar',gSpin); cyl(.008,.86,'y',0,1.6,0,C.dark,{ed:0}); hex(.011,.028,'y',0,2.02,0,C.chrome); cyl(.014,.01,'y',0,1.995,0,C.steel);
part('chuck',gSpin); cyl(.013,.03,'y',0,1.09,0,C.steel); cyl(.025,.035,'y',0,1.062,0,C.chrome); cyl(.012,.02,'y',0,1.034,0,C.steel,{r2:.022}); cyl(.004,.05,'y',0,1.002,0,C.dark,{ed:0});

/* ---------- controls, cables ---------- */
part('pendant',gRam); rod(V(.1,1.5,-.12),V(.46,1.5,-.02),.014,C.steel); box(.3,.24,.07,.55,1.38,0,C.white,{r:.012}); { const cols=[C.dark,C.dark,C.green,C.dark,C.green,C.red,C.dark,C.green]; cols.forEach((c,i)=>cyl(.013,.018,'z',.455+(i%4)*.058,1.45-Math.floor(i/4)*.07,.042,c)); mesh(new T.TorusGeometry(.055,.008,8,16,Math.PI),C.dark,.715,1.38,0,{rz:-Math.PI/2,ed:0}); }
part('estop',gRam,.63,1.31,.035); cyl(.026,.006,'z',0,0,.003,0xffd21a); cyl(.012,.03,'z',0,0,.015,C.dark); cyl(.023,.016,'z',0,0,.034,C.red);
part('dro',gRam); box(.34,.21,.06,.55,1.62,0,0x3a4148,{r:.012}); label(.31,.18,(g,w,h)=>{g.fillStyle='#1c2a63';g.fillRect(0,0,w,h);g.fillStyle='#0b0d10';for(let i=0;i<3;i++)g.fillRect(24,24+i*88,236,70);g.fillStyle='#e8f24a';g.font='bold 54px monospace';['X  0.000','Y  0.000','Z  0.000'].forEach((s,i)=>g.fillText(s,32,78+i*88));g.fillStyle='#dfe4ea';for(let r=0;r<4;r++)for(let k=0;k<5;k++)g.fillRect(285+k*42,28+r*64,34,48)},.55,1.62,.0312);
part('lamp',gHead); tube([[-.1,1.55,.3],[-.2,1.52,.34],[-.26,1.4,.36]],.007,C.dark); { cyl(.04,.07,'y',-.27,1.35,.36,C.cast,{r2:.028,rz:.5}); }
part('cables',root); tube([[.4,.3,-.32],[.36,.2,-.05],[.3,.19,.25],[.4,.3,.36],[.6,.45,.3],[.74,.58,.25]],.008,C.rubber); tube([[.38,.3,-.34],[.28,.19,.05],[.2,.18,.42],[.12,.26,.58],[.05,.46,.6]],.008,C.rubber); tube([[.4,.86,-.4],[.32,1.05,-.3],[.24,1.2,-.25],[.36,1.3,-.06],[.52,1.28,0]],.012,C.rubber); tube([[.34,.87,-.45],[.26,1.2,-.55],[.2,1.55,-.45],[.16,1.7,-.2],[.14,1.95,-.08]],.01,C.rubber);

/* ---------- floor ---------- */
const floor=new T.Mesh(new T.CircleGeometry(5,48),new T.MeshStandardMaterial({color:0x8794a0,roughness:.9})); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
const line=new T.Mesh(new T.PlaneGeometry(.08,8),new T.MeshStandardMaterial({color:0xd98a02,roughness:.8})); line.rotation.x=-Math.PI/2; line.rotation.z=.0; line.position.set(-1.15,.002,0); line.receiveShadow=true; scene.add(line);

/* ---------- belt geometry ---------- */
function setBelt(ratio,ph){ /* ratio 0 slow .. 1 fast */ const rs=.095-.04*ratio, rm=.055+.04*ratio, d=.3, z0=-.04, w=.014, hh=.013;
  const g=r=>.011+(.108-r)*.44; for(const [L,U,r] of[[mL,mU,rm],[sL,sU,rs]]){const q=.0+g(.108)*0+ .015+ (r-.05)*-.0+ (r>0?(.11-r)*-.0:0); const gap=.012+(.1-r)*.30; L.position.y=-gap-.004; U.position.y=gap+.004;}
  const al=Math.asin((rs-rm)/d), P=bg.attributes.position, Q=bg.attributes.color, a1=Math.PI-2*al, L1=rm*(Math.PI-2*al), L2=rs*(Math.PI+2*al), S=d*Math.cos(al), tot=L1+L2+2*S;
  for(let i=0;i<=BN;i++){ let s=i/BN*tot,x,z,nx,nz; 
    if(s<L1){const a=-Math.PI/2-(Math.PI/2-al)+s/rm; nx=Math.cos(a+0);nz=Math.sin(a); x=nx*rm;z=z0+nz*rm;}
    else if(s<L1+S){const a=-al; const t=(s-L1)/S; nx=Math.cos(a);nz=Math.sin(a); const A=[nx*rm,z0+nz*rm],B=[nx*rs,z0+d+nz*rs]; x=A[0]+(B[0]-A[0])*t; z=A[1]+(B[1]-A[1])*t;}
    else if(s<L1+S+L2){const a=-al+(s-L1-S)/rs; nx=Math.cos(a);nz=Math.sin(a); x=nx*rs;z=z0+d+nz*rs;}
    else {const a=Math.PI+al; const t=(s-L1-S-L2)/S; nx=Math.cos(a);nz=Math.sin(a); const A=[nx*rs,z0+d+nz*rs],B=[nx*rm,z0+nz*rm]; x=A[0]+(B[0]-A[0])*t; z=A[1]+(B[1]-A[1])*t;}
    const o=[[.004,hh],[.004,-hh],[-w+.004,-hh*.55],[-w+.004,hh*.55]], f=((i/BN*tot+ph*tot)%(tot/12))/(tot/12)<.3?1.9:.75;
    for(let k=0;k<4;k++){P.setXYZ(i*4+k,x+nx*o[k][0],o[k][1],z+nz*o[k][0]);Q.setXYZ(i*4+k,f,f,f)} }
  P.needsUpdate=Q.needsUpdate=true; bg.computeVertexNormals(); }
setBelt(.3,0);

/* ---------- tools (props) ---------- */
const props={}; function prop(n,f){const g=new T.Group();g.visible=false;scene.add(g);const save=cur;cur=g;g.userData.id='_'+n;f();cur=save;props[n]=g;return g}
prop('rag',()=>{box(.075,.014,.055,0,.007,0,0xf4f0e2,{r:.006})});
prop('vac',()=>{rod(V(0,.01,0),V(.07,.16,.05),.014,C.dark);cyl(.014,.03,'y',0,.012,0,C.dark,{r2:.012});tube([[.07,.16,.05],[.13,.26,.1],[.2,.27,.2],[.3,.2,.32]],.013,0x4a5a68)});
prop('can',()=>{cyl(.026,.055,'y',.09,.085,0,C.red);cyl(.026,.02,'y',.09,.122,0,C.red,{r2:.008});tube([[.09,.13,0],[.06,.14,0],[.02,.09,0],[0,.03,0]],.0035,C.chrome)});
prop('spanner',()=>{box(.028,.012,.026,0,0,0,C.chrome,{r:.004});box(.15,.009,.015,.085,0,0,C.chrome,{r:.004})});
prop('hexkey',()=>{rod(V(0,0,0),V(0,.05,0),.0035,C.dark);rod(V(0,.05,0),V(.09,.05,0),.0035,C.dark)});
prop('torque',()=>{cyl(.014,.03,'y',0,0,0,C.chrome);rod(V(0,.012,0),V(.22,.012,0),.007,C.chrome);rod(V(.15,.012,0),V(.25,.012,0),.012,C.red)});
prop('torch',()=>{cyl(.014,.09,'y',0,.12,0,C.dark);cyl(.014,.025,'y',0,.066,0,C.dark,{r2:.02,rx:Math.PI});const m=new T.Mesh(new T.ConeGeometry(.045,.07,24,1,true),new T.MeshBasicMaterial({color:0xfff2a8,transparent:true,opacity:.4,side:T.DoubleSide,depthWrite:false}));m.position.y=.025;cur.add(m)});
prop('dial',()=>{cyl(.026,.014,'z',0,.06,0,C.dark);cyl(.022,.016,'z',0,.06,0,C.white);rod(V(0,.035,0),V(0,0,0),.003,C.chrome);ball(.004,0,0,0,C.red);const n=new T.Group();n.position.set(0,.06,.0095);cur.add(n);const m=new T.Mesh(new T.BoxGeometry(.003,.018,.001),new T.MeshBasicMaterial({color:0xc9202a}));m.position.y=.008;n.add(m);cur.userData.needle=n});
prop('sweep',()=>{rod(V(0,.0,0),V(0,-.05,0),.006,C.steel);rod(V(0,-.05,0),V(.13,-.05,0),.004,C.steel);rod(V(.13,-.05,0),V(.13,-.105,0),.003,C.steel)});
prop('level',()=>{box(.2,.03,.03,0,.015,0,C.iron);box(.06,.012,.032,0,.027,0,0xcdf25a,{r:.003});const b=mesh(new T.SphereGeometry(.005,12,8),0xffffff,0,.034,0,{ed:0});cur.userData.b=b});
prop('padlock',()=>{box(.034,.034,.016,0,0,0,C.red,{r:.004});mesh(new T.TorusGeometry(.012,.0035,8,20,Math.PI),C.chrome,0,.017,0,{ed:0});box(.034,.05,.002,.0,-.055,.002,0xffffff,{r:.002});box(.034,.014,.0025,0,-.04,.003,C.red,{r:0,ed:0})});
prop('meter',()=>{box(.05,.085,.022,0,0,0,0xf0b91a,{r:.006});box(.036,.026,.002,0,.02,.0115,0x20303a,{r:0});tube([[0,-.04,0],[-.03,-.08,-.01],[-.08,-.06,-.04]],.002,C.red);tube([[.01,-.04,0],[-.01,-.1,-.01],[-.08,-.09,-.04]],.002,C.dark)});
prop('brush',()=>{rod(V(0,.03,0),V(.05,.12,.02),.005,0xb98548);cyl(.009,.03,'y',0,.012,0,0xe9e2cf,{r2:.007})});
prop('block',()=>{box(.075,.025,.03,0,.0125,0,C.chrome,{r:.001})});
prop('hammer',()=>{cyl(.014,.05,'x',0,0,0,C.brass);rod(V(0,0,0),V(0,0,.17),.007,0xb98548)});
prop('stock',()=>{box(.1,.05,.09,0,0,0,C.chrome,{r:.002})});
prop('mill',()=>{cyl(.03,.03,'y',0,0,0,C.dark);for(let i=0;i<5;i++){const a=i*1.257;box(.01,.008,.01,Math.cos(a)*.026,-.016,Math.sin(a)*.026,C.brass,{r:0})}});
const dropG=new T.SphereGeometry(.0055,10,8), dropM=new T.MeshStandardMaterial({color:C.oil,emissive:0xb06a00,emissiveIntensity:.5,roughness:.2});
const drops=[...Array(40)].map(()=>{const m=new T.Mesh(dropG,dropM);m.visible=false;scene.add(m);return m}); let dn=0;
const drop=(p,s=1)=>{const m=drops[dn++];if(m){m.visible=true;m.position.copy(p);m.scale.setScalar(s)}};

/* ---------- rest state, centres ---------- */
const all=[...new Set(Object.values(parts).flat())]; all.forEach(g=>{g.userData.rp=g.userData.rp||g.position.clone();g.userData.rr=g.userData.rr||g.rotation.clone()}); groups.forEach(g=>g.userData.rr=g.rotation.clone());
const bb=new T.Box3();
function bounds(ids){ const b=new T.Box3(); ids.forEach(id=>(parts[id]||[]).forEach(g=>{b.union(bb.setFromObject(g))})); return b; }
root.updateMatrixWorld(true);
const LC={}; Object.keys(parts).forEach(id=>{const g=parts[id][0]; if(!g)return; const b=new T.Box3().setFromObject(g); if(b.isEmpty())return; LC[id]={c:g.worldToLocal(b.getCenter(V(0,0,0))),t:g.worldToLocal(V((b.min.x+b.max.x)/2,b.max.y,(b.min.z+b.max.z)/2)),s:b.getSize(V(0,0,0))}});
/* handy spots where a tool should land, when the box centre is not useful */
const SPOT={column:[.17,.9,-.25,'x'],head:[0,1.5,.36,'z'],tray:[-.3,.17,.55],knee:[0,.6,.525,'z'],motor:[.05,2.345,0],vents:[.16,1.87,.2,'x'],zways:[-.125,.95,-.147,'z'],yways:[-.12,.716,.5],spindle:[.0,1.1,SZ,'-y'],quill:[0,1.17,SZ+.045,'z'],scales:[-.3,.825,.089,'-z'],table:[.35,.871,.24],tslots:[.35,.872,.24],kneescrew:[0,.5,.182,'z'],sump:[.0,.17,.45],cables:[.3,.2,.25],belt:[.12,1.87,.13,'x'],vpmotor:[.1,1.86,-.0,'x'],holdbolts:[.29,.055,.48],stops:[.36,.836,.402,'z'],rambolts:[.184,1.335,-.3,'x'],turretbolts:[.175,1.297,-.3],dist:[-.184,.668,.2,'-x'],wipers:[.13,.727,.41,'z'],xnut:[.036,.775,.24,'x'],xgears:[.805,.8,.24],ygears:[0,.675,.605],oiler:[-.187,.632,.34],saddlegibs:[.084,.714,.394,'z'],hilo:[.142,1.683,.31,'x'],kneefit:[.078,.43,.202],depthstop:[.035,1.49,.375],spcup:[.18,1.72,.225],bgcup:[.165,1.622,.285],cabinet:[.5,.6,-.45,'x'],speedwheel:[.2,1.86,.345,'x']};
const spotL={}; for(const id in SPOT){const g=parts[id][0];spotL[id]=g.worldToLocal(V(...SPOT[id].slice(0,3)))}
const N={x:V(1,0,0),'-x':V(-1,0,0),z:V(0,0,1),'-z':V(0,0,-1),'-y':V(0,-1,0),y:V(0,1,0)};
const at=id=>{const g=parts[id][0];g.updateWorldMatrix(true,false);return g.localToWorld((spotL[id]||LC[id].t).clone())};
const nrm=id=>N[(SPOT[id]||[])[3]||'y'];
function put(n,id,off,spin=0){const p=props[n];p.visible=true;p.position.copy(at(id));p.quaternion.setFromUnitVectors(N.y,nrm(id));if(spin)p.quaternion.multiply(new T.Quaternion().setFromAxisAngle(N.y,spin));if(off)p.position.add(off.clone().applyQuaternion(p.quaternion));return p}

/* ---------- animations ---------- */
const S=Math.sin, ez=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}, cyc=(t,p)=>(t%p)/p, there=(k)=>k<.35?ez(k/.35):k<.65?1:1-ez((k-.65)/.35);
const P1=id=>parts[id][0], rot=(id,a,v)=>parts[id].forEach(g=>{g.rotation[a]=g.userData.rr[a]+v});
const xTurn=v=>{gTab.position.x=v;const a=v*40;rot('xhandler','x',a);rot('xhandlel','x',a);rot('xscrew','x',a);P1('xgears').rotation.x=a};
const yTurn=v=>{gSad.position.z=v;const a=v*40;rot('yhandle','z',a);rot('yscrew','z',a);P1('ygears').rotation.z=a};
const zTurn=v=>{gKnee.position.y=v;const a=v*50;P1('kneecrank').rotation.z=P1('kneecrank').userData.rr.z+a;rot('kneescrew','y',a)};
const drv=(a,ratio=.3)=>{const rs=.095-.04*ratio,rm=.055+.04*ratio;gSpin.rotation.y=-a;P1('vpspindle').rotation.y=-a;P1('vpmotor').rotation.y=-a*rs/rm;gBull.rotation.y=-a;gPin.rotation.y=a*2.7;setBelt(ratio,a*rs/1.2)};
const flow=(t,ids)=>{ids.forEach((n,j)=>{for(let k=0;k<4;k++){const u=((t*.3+k/4)%1);const p=LN[n].getPoint(u);gKnee.localToWorld(p);drop(p,.9)}});};
const slide=(t,id,n='rag',amp=.09)=>{const w=S(t*2.4)*amp,q=S(t*1.1)*amp*.35;const o=nrm(id)===N.y||nrm(id)===N['-y']?V(w,0,q):V(w*.4,0,w*.9);return put(n,id,o)};
const bolts=(t,n,id,sp)=>{const k=cyc(t,1.6);put(n,id,V(0,.004,0),(k<.6?ez(k/.6)*sp:sp*(1-(k-.6)/.4)))};
const indic=(p,q,needle)=>{const d=props.dial;d.visible=true;d.position.copy(p);d.quaternion.copy(q||new T.Quaternion());d.userData.needle.rotation.z=needle};
const dialZ=new T.Quaternion().setFromAxisAngle(N.z,-Math.PI/2), dialZ2=new T.Quaternion().setFromAxisAngle(N.z,Math.PI/2);
const A={
 pulse(){}, 
 isolate(t){const k=there(cyc(t,4));P1('isolator').rotation.x=-k*Math.PI/2},
 isolateon(t){const k=there(cyc(t,4));P1('isolator').rotation.x=-(1-k)*Math.PI/2},
 padlock(t){P1('isolator').rotation.x=-Math.PI/2;const k=ez(cyc(t,3.5)*2.2);const p=props.padlock;p.visible=true;p.quaternion.setFromAxisAngle(N.y,Math.PI/2);p.position.copy(at('isolator')).add(V(.02+.18*(1-k),-.055,0))},
 trystart(t){},
 torch(t,id){slide(t*.5,id,'torch',.1)}, wipe(t,id){slide(t,id)}, vac(t,id){slide(t*.8,id,'vac',.12)},
 grease(t,id){const p=slide(t,id,'brush',.012)},
 oil(t,id){const p=put('can',id,V(0,.035,0));p.quaternion.identity();p.position.copy(at(id)).add(V(0,.03,0));const u=cyc(t,1);const a=at(id);drop(a.clone().add(V(0,.055*(1-u*u),0)),1)},
 spanner(t,id){bolts(t,'spanner',id,1.1)}, hex(t,id){bolts(t,'hexkey',id,1.6)},
 off(t,id,v){const k=there(cyc(t,4.5));const d=(v||'0,.2,0').split(',').map(Number);const cover=id==='belthousing';(cover?[id,'display','vents','speedwheel','speedchain']:[id]).forEach(n=>parts[n].forEach(g=>g.position.copy(g.userData.rp).add(V(d[0]*k,d[1]*k,d[2]*k))));if(cover)parts.motor.forEach(g=>g.visible=false)},
 brake(t){const k=there(cyc(t,3));P1('brake').rotation.z=k*.5;P1('brakeshoe').scale.setScalar(1-.06*k);drv(k>.1?Math.floor(t/3)*2+.4:Math.floor(t/3)*2+.4*k/.1)},
 brakestop(t){const u=t%5;let a=u<2?u*9:18+9*Math.min(u-2,1)-4.5*Math.min(u-2,1)**2;P1('brake').rotation.z=ez((u-2)/.4)*(1-ez((u-4.3)/.6))*.5;drv(a)},
 drawbar(t){const k=cyc(t,6);if(k<.35){const p=put('spanner','drawbar',V(0,-.016,0),k*14);}else if(k<.5){const p=props.hammer;p.visible=true;p.position.copy(at('drawbar')).add(V(0,.02+Math.abs(S(k*60))*.05,0));}const d=ez((k-.5)/.2)*(1-ez((k-.92)/.08));P1('chuck').position.y=-.07*d;P1('drawbar').position.y=.1*d},
 jogx(t){xTurn(S(t*.9)*.3)}, jogy(t){yTurn(S(t*.9)*.1)}, jogz(t){zTurn(-.04+S(t*.8)*.055)}, kneeup(t){zTurn(.02*ez(t/2))},
 jogall(t){const u=t%9;const w=x=>S(x/3*Math.PI*2);if(u<3)xTurn(w(u)*.25);else if(u<6)yTurn(w(u-3)*.09);else zTurn(w(u-6)*-.04)},
 feedx(t){const u=cyc(t,7)*4,v=u<1?u:u<3?2-u:u-4;xTurn(v*.34)},
 locks(t){const k=S(t*2.2)*.35;for(const id of['xlocks','ylock','kneelock'])if(on.has(id))parts[id].forEach(g=>{const c=LC[id].c;const a=id==='xlocks'?'z':'x';g.rotation[a]=k*.25;const p=c.clone();const r=p.clone().applyAxisAngle(a==='z'?N.z:N.x,k*.25);g.position.copy(g.userData.rp).add(p.sub(r))})},
 pump(t){const u=cyc(t,3);P1('oilhandle').position.y=P1('oilhandle').userData.rp.y+(u<.3?ez(u/.3):1-ez((u-.3)/.7))*.055;flow(t,[0,2,3,5,6,8])},
 flow(t,l){const u=cyc(t,3);P1('oilhandle').position.y=P1('oilhandle').userData.rp.y+(u<.3?ez(u/.3):1-ez((u-.3)/.7))*.055;flow(t,l.split(',').map(Number))},
 quill(t){const k=(1-Math.cos(t*1.3))/2;gQuill.position.y=-.1*k;P1('quilllever').rotation.x=-k*1.7},
 wipeq(t){gQuill.position.y=-.1;const p=slide(t,'quill','rag',.03);p.position.y-=-.03},
 handspin(t){drv(t*1.1)}, lowspin(t){drv(t*.7)}, 
 run(t,s){drv(t*Number(s||6)*1.3)},
 vary(t){const r=(1-Math.cos(t*.7))/2;P1('speedwheel').rotation.x=r*12;drv(t*3+(t-S(t*.7)/.7)*3,r)},
 wheel(t,id){P1(id).rotation.x=t*2;setBelt(Math.min(1,.3+t*.1),0)},
 rockdisc(t){for(const id of['vpspindle','vpmotor'])P1(id).rotation.z=S(t*6)*.05},
 hilo(t){const u=cyc(t,6);const k=u<.3?0:u<.4?ez((u-.3)/.1):u<.6?1:u<.7?1+ez((u-.6)/.1):u<.9?2:2-2*ez((u-.9)/.1);P1('hilo').rotation.x=-k*.55;drv(t*.8)},
 lever(t,id){const k=S(t*2)*.5;P1(id).rotation[id==='feedtrip'?'z':'x']=k},
 trip(t){const u=cyc(t,4.5);gQuill.position.y=-.07*ez(u/.6)*(1-ez((u-.8)/.2));P1('depthnut').rotation.y=u*9;P1('feedtrip').rotation.z=-ez((u-.6)/.05)*.6*(1-ez((u-.9)/.1));P1('finewheel').rotation.z=-Math.min(u,.6)*16},
 spring(t){P1('returnspring').rotation.x=ez(cyc(t,3)*1.5)*1.2},
 indspin(t){drv(t*1.4);indic(at('spindle').add(V(.035,.012,0)),dialZ,S(t*1.4)*.35)},
 rockspin(t){const k=S(t*5);gSpin.position.x=k*.002;indic(at('spindle').add(V(.036,.025,0)),dialZ,k*.8)},
 endplay(t){const k=S(t*2);for(const id of['xhandlel','xscrew']){rot(id,'x',k*.5);P1(id).position.x+=k*.004}const p=P1('xhandlel').getWorldPosition(V(0,0,0));indic(V(p.x-.09,p.y,p.z),dialZ2,k*.9)},
 rocktable(t){const k=S(t*4);gTab.position.z=k*.003;gTab.rotation.y=k*.002;const p=at('table');indic(V(-.45,.84,.37+k*.003),new T.Quaternion().setFromAxisAngle(N.x,Math.PI/2).multiply(new T.Quaternion()),k*.9)},
 level(t){const u=t%8;const p=props.level;p.visible=true;p.position.set(.0,.871,.24);p.rotation.set(0,u<4?0:Math.PI/2,0);p.userData.b.position.x=S(t*1.5)*.012*Math.exp(-(u%4)*.6)},
 gib(t,a){const k=S(t*1.3),m={x:['tablegib','tablegibs','x',.014],y:['saddlegib','saddlegibs','z',.014],z:['kneegib','kneegibs','y',-.014]}[a];P1(m[0]).position[m[2]]=k*m[3];P1(m[1]).position[m[2]]=k*m[3]*.6;const id=m[1];const e={x:[V(.2,.79,.352),N.x],y:[V(.084,.714,.394),N.z],z:[V(-.083,.708,-.165),N.y]}[a];const h=props.hexkey;h.visible=true;const par=a==='z'?gKnee:gSad;h.position.copy(par.localToWorld(e[0].clone()));h.position.addScaledVector(e[1],k*.008);h.quaternion.setFromUnitVectors(N.y,e[1]).multiply(new T.Quaternion().setFromAxisAngle(N.y,k*2))},
 backlash(t,a){const k=S(t*1.2),dead=.5,m=Math.max(0,Math.abs(k)-dead)*Math.sign(k)*.012;if(a==='x'){rot('xhandlel','x',k*1.2);rot('xhandler','x',k*1.2);rot('xscrew','x',k*1.2);gTab.position.x=m;indic(V(-.72+m,.82,.32),dialZ2,m*110)}else{rot('yhandle','z',k*1.2);rot('yscrew','z',k*1.2);gSad.position.z=m;indic(V(-.16,.75,.4+m),new T.Quaternion().setFromAxisAngle(N.x,Math.PI/2),m*110)}},
 ramslide(t){const k=S(t*.9);gRam.position.z=k*.13;P1('rampinion').rotation.x=k*3}, turret(t){oTur.rotation.y=S(t*.9)*.25},
 tilt(t){oHead.rotation.z=S(t*1.1)*.13;P1('headworm').rotation.x=S(t*1.1)*5}, nod(t){oNod.rotation.x=S(t*1.1)*.1;P1('nodworm').rotation.y=S(t*1.1)*5},
 trammount(t){sweep(0,0);const s=props.sweep,k=1-ez(cyc(t,3)*2);s.position.y-=k*.12;props.dial.position.y-=k*.12},
 tramx(t){const a=(1-Math.cos(t*.9))/2*Math.PI;sweep(a,S(a*2)*.1);gSpin.rotation.y=a},
 torque(t){const k=Math.floor(t/1.3)%4,u=(t/1.3)%1,b=HB[k];const p=props.torque;p.visible=true;const w=gHead.localToWorld(V(b[0],b[1],.25));p.position.copy(w);p.quaternion.setFromUnitVectors(N.y,N.z).multiply(new T.Quaternion().setFromAxisAngle(N.y,.9-ez(u*1.4)*.8+(b[0]<0?Math.PI*.8:0)));},
 dro(t){const u=cyc(t,5);xTurn(.075*there(u));const p=props.block;p.visible=true;p.position.set(.3,.871,.24);indic(V(.255,.885,.24),dialZ2,-there(u)*2.5)},
 door(t){P1('_door').rotation.y=ez(t/1.5)*1.9;const m=props.meter;m.visible=t>1.2;m.position.set(.62,.6+S(t*1.5)*.05,-.42);m.rotation.set(0,Math.PI/2,0)},
 estop(t){const u=cyc(t,5);drv(u<.5?u*40:20+4*(1-Math.exp(-(u-.5)*30)));P1('estop').children[2].position.z=.034-(u>.48&&u<.9?.008:0)},
 tramvice(t){xTurn(S(t*.9)*.06);const p=V(0,.985,.147);indic(p,new T.Quaternion().setFromAxisAngle(N.x,Math.PI/2),S(t)*.15)},
 cut(t){gTab.position.x=0;const u=S(t*.8)*.1;xTurn(u);const s=props.stock;s.visible=true;s.position.set(u,.985,.195);P1('vice').position.y=0;zTurn(0);const m=props.mill;m.visible=true;m.position.set(0,1.027,SZ-.05);m.rotation.y=-t*14;parts.chuck[0].visible=false;drv(t*14);gSad.position.z=0}
};
function sweep(a,n){const s=props.sweep;s.visible=true;const p=V(0,1.1-.1,SZ);s.position.set(0,.98+.05,SZ);s.position.y=1.026+.07;s.scale.y=1;s.rotation.y=a;const r=.13;indic(V(Math.cos(a)*r,.871,SZ-Math.sin(a)*r),new T.Quaternion(),n);props.dial.position.y=.871;}
/* sweep arm reaches from the spindle nose down to the dial */
props.sweep.children.forEach(()=>{}); props.sweep.clear(); { const sv=cur; cur=props.sweep; rod(V(0,.02,0),V(0,-.13,0),.006,C.steel); rod(V(0,-.13,0),V(.13,-.13,0),.004,C.steel); cur=sv; }

/* ---------- highlight ---------- */
const INNER=new Set('spindle drawbar vpmotor vpspindle belt speedchain timingbelt backgear brakeshoe returnspring kneescrew kneegib kneegibs kneefit pedestal saddlegib saddlegibs yscrew ynut ygears tablegib tablegibs xscrew xnut xgears oillines dist sump zways yways wipers scales'.split(' '));
let on=new Set(), ghost=false, xray=false, only=null;
function light(ids){ on=new Set(ids.filter(i=>parts[i])); ghost=ids.some(i=>INNER.has(i)); paint(); }
function paint(){ const g=ghost||xray; mats.forEach(m=>{ const id=m.userData.id; if(id[0]==='_')return; const h=on.has(id), solid=h||!g||(xray&&!ghost&&INNER.has(id)); const op=solid?m.userData.op:.15; m.transparent=op<1; m.opacity=op; m.depthWrite=solid; m.needsUpdate=true; if(h){m.color.copy(m.userData.col).lerp(HI,.62)}else{m.color.copy(m.userData.col);m.emissive.setHex(0)} });
  root.traverse(o=>{ if(o.isLineSegments){const id=o.parent.userData.id;o.visible=!g||on.has(id)} else if(o.isMesh&&o.userData.id){o.castShadow=!g;o.renderOrder=on.has(o.userData.id)?1:0} }); }

/* ---------- camera ---------- */
const DIR={F:[0,.22,1],FR:[.62,.34,.85],FL:[-.66,.34,.85],R:[1,.22,.32],L:[-1,.22,.35],T:[.12,1,.55],B:[.25,.45,-1],RR:[.8,.35,-.75],FU:[.25,-.42,1]};
let goalP=V(0,0,0), goalT=V(0,0,0), flying=false;
function view(spec,ids){ const [d,z]=(spec||'FR').split('@'); const b=ids&&ids.length?bounds(ids.filter(i=>parts[i])):new T.Box3().setFromObject(root); if(b.isEmpty()) b.setFromObject(root); let c=b.getCenter(V(0,0,0)), dist=(z?+z*1.55:Math.max(1.3,b.getSize(V(0,0,0)).length()*2.1)); if(!ids||!ids.length) dist=Math.max(dist,4.6);
  const w=Math.min(1,cam.aspect/1.15); dist/=Math.max(.5,w); if(dist>3.2) c.lerp(V(0,1.12,0),.75); else if(dist>2.2)c.lerp(V(0,1.05,.05),.3);
  goalT.copy(c); goalP.copy(c).add(V(...DIR[d]).normalize().multiplyScalar(dist)); if(goalP.y<.12)goalP.y=.12; flying=true; if(still){cam.position.copy(goalP);ctl.target.copy(goalT);flying=false} }
ctl.addEventListener('start',()=>flying=false);

/* ---------- labels ---------- */
const lab=document.createElement('div'); lab.className='tags'; host.append(lab); let tags=[], named=null;
function setTags(ids){ lab.textContent=''; tags=ids.filter(i=>parts[i]&&PARTS[i]).slice(0,4).map(id=>{const e=document.createElement('span');e.textContent=PARTS[id][0];lab.append(e);return {id,e}}); }
function placeTags(){ const w=host.clientWidth,h=host.clientHeight,used=[]; tags.forEach(t=>{ const p=(spotL[t.id]?at(t.id):P1(t.id).localToWorld(LC[t.id].c.clone())).project(cam); let x=(p.x+1)/2*w,y=(1-p.y)/2*h; const vis=p.z<1&&x>-40&&x<w+40&&y>-40&&y<h+40; t.e.style.display=vis?'':'none'; if(!vis)return; const ew=t.e.offsetWidth; let ly=y-46; used.forEach(u=>{if(Math.abs(u.x-x)<(u.w+ew)/2+6&&Math.abs(u.y-ly)<28)ly=u.y-30}); const lx=Math.max(ew/2+8,Math.min(w-ew/2-8,x)); ly=Math.max(8,Math.min(h-low-32,ly)); used.push({x:lx,y:ly,w:ew}); t.e.style.transform=`translate(${lx-ew/2}px,${ly}px)`; const dx=x-lx,dy=y-ly-26; t.e.style.setProperty('--len',Math.max(0,Math.hypot(dx,dy))+'px'); t.e.style.setProperty('--ang',Math.atan2(-dx,dy)+'rad'); t.e.style.setProperty('--ox',ew/2+'px'); }); }

/* ---------- loop ---------- */
let anim=['pulse'], t0=0, clock=new T.Clock(), T_=0, playing=true;
function rest(){ all.forEach(g=>{g.position.copy(g.userData.rp);g.rotation.copy(g.userData.rr);g.scale.setScalar(1);g.visible=true}); groups.forEach(g=>{g.position.copy(g.userData.rp);g.rotation.copy(g.userData.rr)}); for(const k in props)props[k].visible=false; drops.forEach(d=>d.visible=false); dn=0; root.updateMatrixWorld(true); }
let hide=new Set();
function pose(t){ rest(); hide.forEach(id=>(parts[id]||[]).forEach(g=>g.visible=false)); const f=A[anim[0]]||A.pulse; f(t,anim[1],anim[2]); root.updateMatrixWorld(true); }
function frame(dt){ if(playing&&!still) T_+=dt; pose(still?1.4:T_); const e=.28+.24*S(T_*4); mats.forEach(m=>{if(on.has(m.userData.id)){m.emissive.copy(HI);m.emissiveIntensity=e}}); if(flying){const k=1-Math.exp(-dt*4.2);cam.position.lerp(goalP,k);ctl.target.lerp(goalT,k);if(cam.position.distanceTo(goalP)<.004)flying=false} ctl.update(); ren.render(scene,cam); placeTags(); }
let seen=true; new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(host);
(function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);if(seen)frame(dt)})();
let low=0; const size=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);
  /* frame everything in the part of the picture above the buttons */
  const bar=host.querySelector('.tools');low=bar&&bar.offsetHeight?Math.min(h*.35,bar.offsetHeight+14):0;cam.aspect=w/(h-low);cam.setViewOffset(w,h-low,0,0,w,h)}; const roS=new ResizeObserver(size); roS.observe(host); size();
const theme=()=>{const c=new T.Color(css('--stage')||'#c9d6e0');scene.background=c;scene.fog=new T.Fog(c.clone(),5.5,10);floor.material.color.set(css('--floor')||'#8794a0').convertSRGBToLinear()}; theme(); matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme); new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
/* pick */
const ray=new T.Raycaster(), m2=new T.Vector2(); let dx=0,dy=0; ren.domElement.addEventListener('pointerdown',e=>{dx=e.clientX;dy=e.clientY});
ren.domElement.addEventListener('pointerup',e=>{ if(Math.hypot(e.clientX-dx,e.clientY-dy)>6)return; const r=ren.domElement.getBoundingClientRect(); m2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2); ray.setFromCamera(m2,cam); const hit=ray.intersectObject(root,true).find(h=>h.object.isMesh&&PARTS[h.object.userData.id]&&h.object.material.opacity>.3); if(hit)onPick(hit.object.userData.id); });
view('FR',[]); cam.position.copy(goalP); ctl.target.copy(goalT);
/* the parts a step has already removed stay off */
return { show(ids,an,v,off){ hide=new Set(off||[]); anim=(an||'pulse').split(':'); T_=0; rest(); light(ids); setTags(ids); view(v,ids); },
  part(id){ hide=new Set(); anim=['pulse']; T_=0; rest(); light([id]); setTags([id]); const s=LC[id].s.length(); view((DVIEW[id]||'FR')+'@'+Math.max(.75,Math.min(3,s*1.9)),[id]); },
  home(){ hide=new Set(); anim=['pulse']; rest(); light([]); setTags([]); view('FR',[]); },
  play(v){playing=v}, xray(v){xray=v;paint()}, view(v){view(v,[...on])}, has:id=>!!parts[id], anims:A, parts, frame, _t(v){T_=v} };
}
const DVIEW={oiler:'L',dist:'L',cabinet:'R',isolator:'R',vents:'R',xfeed:'FR',xgears:'R',xhandler:'R',xhandlel:'FL',returnspring:'L',feedrate:'L',brake:'FL',scales:'B',ylock:'FL',kneelock:'L',zways:'FL',rambolts:'R',rampinion:'R',tiltbolts:'R',turretbolts:'R',spindle:'F',chuck:'F',quill:'F',depthstop:'F',finewheel:'FL',feedtrip:'FL',xlocks:'F',tablegib:'F',tablegibs:'F',xnut:'F',xscrew:'F',tslots:'T',table:'FR',kneegib:'FL',kneegibs:'FL',estop:'F',dro:'F',pendant:'F',lamp:'FL',waycover:'FL'};
