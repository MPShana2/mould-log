/* Shared parts for the 3D models: scene, simple shapes, tools, common animations, highlight, camera and labels.
   A machine's model.js calls machineKit(host,onPick,build). build(K) makes the parts with K's helpers and returns
   {SPOT,A,INNER,DVIEW,home,ghost,before}. Used by every machine added after the mill and the Proth grinder.
   Real size in metres. X = operator's right, Y = up, Z = toward the operator. */
function machineKit(host,onPick,build){
const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z);
const css=n=>{const e=document.createElement("i");e.style.color=`var(${n})`;host.append(e);const c=getComputedStyle(e).color;e.remove();return c};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:false});
ren.setPixelRatio(Math.min(devicePixelRatio||1,2)); ren.shadowMap.enabled=true; ren.shadowMap.type=T.PCFSoftShadowMap; ren.outputEncoding=T.sRGBEncoding;
host.prepend(ren.domElement);
const scene=new T.Scene(), cam=new T.PerspectiveCamera(32,1,.05,40);
const ctl=new T.OrbitControls(cam,ren.domElement); ctl.enableDamping=true; ctl.maxPolarAngle=Math.PI*.62; ctl.minDistance=.35; ctl.maxDistance=11;
scene.add(new T.HemisphereLight(0xffffff,0x8a9aa8,1.0));
const sun=new T.DirectionalLight(0xffffff,1.05); sun.position.set(2.2,4.2,3); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-2.4,right:2.4,top:2.6,bottom:-1.6,near:.5,far:10}); sun.shadow.bias=-.0006; sun.shadow.normalBias=.01; scene.add(sun);
const fill=new T.DirectionalLight(0xdfeaff,.3); fill.position.set(-3,2,-2); scene.add(fill);

const C={cream:0xe4dfcb,cast:0xd9d4c0,steel:0xaeb4b8,dark:0x2b3035,iron:0x6f767b,brass:0xa8925c,copper:0xc0713f,rubber:0x2c2f32,white:0xf0efe9,red:0xc9202a,green:0x2f8f4e,yellow:0xffcf1f,chrome:0xdfe3e6,oil:0xe0a52a,splash:0x4b5156,wheel:0xd3d0cc,blue:0x3d79a8,grey:0x5b6670};
const METAL=[C.steel,C.chrome,C.brass,C.iron,C.copper], PI=Math.PI, S=Math.sin;
const root=new T.Group(); scene.add(root);
const parts={}, HI=new T.Color(0xffa000).convertSRGBToLinear();
const G=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);g.userData.rp=g.position.clone();return g};
const groups=[], mv=(p=root,x=0,y=0,z=0)=>{const g=G(p,x,y,z);groups.push(g);return g};
/* a hinge: returns [turning group, group to build in at world positions] */
const pivot=(p,x,y,z)=>{const o=mv(p,x,y,z),i=new T.Group();i.position.set(-x,-y,-z);o.add(i);return [o,i]};
let cur=null;
const edgeM=new T.LineBasicMaterial({color:0x0b1a26,transparent:true,opacity:.28});
function part(id,parent=root,px=0,py=0,pz=0){ const g=G(parent,px,py,pz); g.userData.id=id; (parts[id]=parts[id]||[]).push(g); cur=g; return g; }
const mats=[];
function mat(id,c,o={}){ const key=id+c+JSON.stringify(o,(k,v)=>v&&v.isTexture?v.uuid:v); let m=mats.find(m=>m.userData.key===key); if(!m){ m=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:METAL.includes(c)?.35:.05},o)); m.userData={key,id,op:o.opacity||1,col:new T.Color(c).convertSRGBToLinear()}; m.color.copy(m.userData.col); mats.push(m);} return m; }
function mesh(geo,c,x=0,y=0,z=0,o={}){ const {ed,sh,rx,ry,rz,...mo}=o; const m=new T.Mesh(geo,mat(cur.userData.id,c,mo)); m.position.set(x,y,z); m.rotation.set(rx||0,ry||0,rz||0); m.castShadow=sh!==0; m.receiveShadow=true; m.userData.id=cur.userData.id; cur.add(m);
  if(ed!==0){const e=new T.LineSegments(new T.EdgesGeometry(geo,32),edgeM);e.raycast=()=>{};m.add(e)} return m; }
function box(w,h,d,x,y,z,c,o={}){ let r=o.r===undefined?Math.min(w,h,d)*.12:o.r; o=Object.assign({},o); delete o.r; if(r<.002) return mesh(new T.BoxGeometry(w,h,d),c,x,y,z,o);
  const s=new T.Shape(),a=w/2-r,b=h/2-r; s.moveTo(-a,-b-r);s.lineTo(a,-b-r);s.absarc(a,-b,r,-PI/2,0);s.lineTo(a+r,b);s.absarc(a,b,r,0,PI/2);s.lineTo(-a,b+r);s.absarc(-a,b,r,PI/2,PI);s.lineTo(-a-r,-b);s.absarc(-a,-b,r,PI,PI*1.5);
  const bv=Math.min(r*.6,d*.2), g=new T.ExtrudeGeometry(s,{depth:d-2*bv,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelOffset:-bv,bevelSegments:2,curveSegments:5}); g.translate(0,0,-d/2+bv); return mesh(g,c,x,y,z,o); }
const ax={x:{rz:PI/2},y:{},z:{rx:PI/2}};
function cyl(r,h,a,x,y,z,c,o={}){ const {r2=r,n=32,...q}=o; return mesh(new T.CylinderGeometry(r2,r,h,n),c,x,y,z,Object.assign({},ax[a],q)); }
const hex=(r,h,a,x,y,z,c=C.dark)=>cyl(r,h,a,x,y,z,c,{n:6});
const ball=(r,x,y,z,c=C.dark)=>mesh(new T.SphereGeometry(r,18,12),c,x,y,z,{ed:0});
const ring=(r,w,a,x,y,z,c,o={})=>mesh(new T.TorusGeometry(r,w,10,48),c,x,y,z,Object.assign({ed:0},a==='x'?{ry:PI/2}:a==='y'?{rx:PI/2}:{},o));
function rod(a,b,r,c,o={}){ const d=b.clone().sub(a), m=mesh(new T.CylinderGeometry(r,r,d.length(),12),c,0,0,0,Object.assign({ed:0},o)); m.position.copy(a).addScaledVector(d,.5); m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize()); return m; }
function tube(pts,r,c,o={}){ return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),pts.length*10,r,8),c,0,0,0,Object.assign({ed:0},o)); }
function prof(pts,w,c,o={}){ /* profile in (z,y), width along x */ const s=new T.Shape(); pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1])); const g=new T.ExtrudeGeometry(s,{depth:w-.012,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:2}); g.translate(0,0,-w/2+.006); g.rotateY(-PI/2); return mesh(g,c,0,0,0,o); }
function thread(r,len,a,x,y,z,c=C.steel,pitch=.011){ cyl(r*.82,len,a,x,y,z,c,{ed:0}); const n=Math.round(len/pitch), pts=[]; for(let i=0;i<=n*8;i++){const t=i/8*2*PI;pts.push(V(Math.cos(t)*r*.93,-len/2+len*i/(n*8),S(t)*r*.93))} const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),n*8,r*.14,4); return mesh(g,c,x,y,z,Object.assign({ed:0},ax[a])); }
function label(w,h,draw,x,y,z,ry=0,rx=0){ const c=document.createElement('canvas'); c.width=512; c.height=Math.round(512*h/w); draw(c.getContext('2d'),c.width,c.height); const tx=new T.CanvasTexture(c); tx.encoding=T.sRGBEncoding; tx.anisotropy=4; return mesh(new T.PlaneGeometry(w,h),0xffffff,x,y,z,{ed:0,sh:0,ry,rx,map:tx}); }
/* a plain sign: background, text colour, lines of text */
const sign=(w,h,bg,fg,lines,x,y,z,ry=0,rx=0)=>label(w,h,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const n=lines.length;let s=H/n*.72;g.font=`bold ${s}px Arial`;const m=Math.max(...lines.map(l=>g.measureText(l).width));if(m>W*.92)s*=W*.92/m;g.font=`bold ${s}px Arial`;lines.forEach((l,i)=>g.fillText(l,W/2,H*(i+.5)/n))},x,y,z,ry,rx);
const bolt=(w,h,x,y,z,ry=0)=>label(w,h,(g,W,H)=>{g.fillStyle='#ffd21a';g.fillRect(0,0,W,H);g.fillStyle='#111';g.beginPath();[[.56,.08],[.26,.56],[.48,.56],[.4,.92],[.74,.4],[.52,.4]].forEach((p,i)=>g[i?'lineTo':'moveTo'](W*p[0],H*p[1]));g.closePath();g.fill()},x,y,z,ry);
const gauge=(r,x,y,z,ang=-.6)=>{cyl(r,.022,'z',x,y,z,C.dark);return label(r*1.72,r*1.72,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='#111';g.lineWidth=14;g.beginPath();g.arc(w/2,h/2,w*.4,2.3,7.1);g.stroke();g.strokeStyle='#c9202a';g.lineWidth=18;g.beginPath();g.moveTo(w/2,h/2);g.lineTo(w/2+S(ang)*w*.32,h/2-Math.cos(ang)*w*.32);g.stroke()},x,y,z+.0125)};
const lever=(x,y,z,dx,dy,dz,r=.006,b=.014,c=C.dark)=>{rod(V(x,y,z),V(x+dx,y+dy,z+dz),r,C.steel);ball(b,x+dx,y+dy,z+dz,c)};
/* spoked handwheel facing the operator, rim in front of the part's own origin */
function hand(r,z,c=C.dark){ ring(r,.011,'z',0,0,z,c); for(let i=0;i<3;i++){const a=i*2.094-PI/2;rod(V(0,0,z-.02),V(Math.cos(a)*r,S(a)*r,z),.007,c)} cyl(.024,.05,'z',0,0,z-.015,c); cyl(.012,z,'z',0,0,z/2,C.steel); rod(V(0,-r,z),V(0,-r,z+.085),.011,C.dark); }
const dialRing=(r,h,z)=>{cyl(r,h,'z',0,0,z,C.chrome,{n:48}); for(let i=0;i<40;i++){const a=i/40*6.2832;box(.0018,.0018,i%5?h*.35:h*.7,Math.cos(a)*r,S(a)*r,z+h*.1,C.dark,{r:0,ed:0,sh:0})}};
const motor=(r,l,a,x,y,z,c=C.cast)=>{cyl(r,l,a,x,y,z,c);const q=i=>i/16*2*PI;for(let i=0;i<16;i++){const u=Math.cos(q(i))*r*1.03,v=S(q(i))*r*1.03;if(a==='z')box(.012,.005,l*.8,x+u,y+v,z,c,{r:0,ed:0,rz:q(i)});else if(a==='y')box(.012,l*.8,.005,x+u,y,z+v,c,{r:0,ed:0,ry:-q(i)});else box(l*.8,.012,.005,x,y+u,z+v,c,{r:0,ed:0,rx:q(i)-0})}};

/* ---------- floor ---------- */
const floor=new T.Mesh(new T.CircleGeometry(6,48),new T.MeshStandardMaterial({color:0x8794a0,roughness:.9})); floor.rotation.x=-PI/2; floor.receiveShadow=true; scene.add(floor);

/* ---------- tools (props) ---------- */
const props={}; function prop(n,f){const g=new T.Group();g.visible=false;scene.add(g);const save=cur;cur=g;g.userData.id='_'+n;f();cur=save;props[n]=g;return g}
prop('rag',()=>{box(.075,.014,.055,0,.007,0,0xf4f0e2,{r:.006})});
prop('vac',()=>{rod(V(0,.01,0),V(.07,.16,.05),.014,C.dark);cyl(.014,.03,'y',0,.012,0,C.dark,{r2:.012});tube([[.07,.16,.05],[.13,.26,.1],[.2,.27,.2],[.3,.2,.32]],.013,0x4a5a68)});
prop('can',()=>{cyl(.026,.055,'y',.09,.085,0,C.red);cyl(.026,.02,'y',.09,.122,0,C.red,{r2:.008});tube([[.09,.13,0],[.06,.14,0],[.02,.09,0],[0,.03,0]],.0035,C.chrome)});
prop('gun',()=>{rod(V(0,.0,0),V(0,.05,0),.004,C.chrome);rod(V(0,.05,0),V(.07,.12,0),.005,C.dark);rod(V(.07,.12,0),V(.2,.2,0),.02,C.red);rod(V(.07,.12,0),V(.19,.1,0),.005,C.chrome)});
prop('spanner',()=>{box(.028,.012,.026,0,0,0,C.chrome,{r:.004});box(.15,.009,.015,.085,0,0,C.chrome,{r:.004})});
prop('hexkey',()=>{rod(V(0,0,0),V(0,.05,0),.0035,C.dark);rod(V(0,.05,0),V(.09,.05,0),.0035,C.dark)});
prop('torch',()=>{cyl(.014,.09,'y',0,.12,0,C.dark);cyl(.014,.025,'y',0,.066,0,C.dark,{r2:.02,rx:PI});const m=new T.Mesh(new T.ConeGeometry(.045,.07,24,1,true),new T.MeshBasicMaterial({color:0xfff2a8,transparent:true,opacity:.4,side:T.DoubleSide,depthWrite:false}));m.position.y=.025;cur.add(m)});
prop('dial',()=>{cyl(.026,.014,'z',0,.06,0,C.dark);cyl(.022,.016,'z',0,.06,0,C.white);rod(V(0,.035,0),V(0,0,0),.003,C.chrome);ball(.004,0,0,0,C.red);const n=new T.Group();n.position.set(0,.06,.0095);cur.add(n);const m=new T.Mesh(new T.BoxGeometry(.003,.018,.001),new T.MeshBasicMaterial({color:0xc9202a}));m.position.y=.008;n.add(m);cur.userData.needle=n});
prop('level',()=>{box(.2,.03,.03,0,.015,0,C.iron);box(.06,.012,.032,0,.027,0,0xcdf25a,{r:.003});const b=mesh(new T.SphereGeometry(.005,12,8),0xffffff,0,.034,0,{ed:0});cur.userData.b=b});
prop('padlock',()=>{box(.034,.034,.016,0,0,0,C.red,{r:.004});mesh(new T.TorusGeometry(.012,.0035,8,20,PI),C.chrome,0,.017,0,{ed:0});box(.034,.05,.002,.0,-.055,.002,0xffffff,{r:.002});box(.034,.014,.0025,0,-.04,.003,C.red,{r:0,ed:0})});
prop('meter',()=>{box(.05,.085,.022,0,0,0,0xf0b91a,{r:.006});box(.036,.026,.002,0,.02,.0115,0x20303a,{r:0});tube([[0,-.04,0],[-.03,-.08,-.01],[-.08,-.06,-.04]],.002,C.red);tube([[.01,-.04,0],[-.01,-.1,-.01],[-.08,-.09,-.04]],.002,C.dark)});
prop('brush',()=>{rod(V(0,.03,0),V(.05,.12,.02),.005,0xb98548);cyl(.009,.03,'y',0,.012,0,0xe9e2cf,{r2:.007})});
prop('mallet',()=>{cyl(.022,.075,'x',0,0,0,0xc79a62);rod(V(0,0,0),V(0,0,.22),.008,0xb98548)});
prop('stock',()=>{box(.2,.04,.09,0,.02,0,C.chrome,{r:.002})});
prop('extract',()=>{cyl(.03,.05,'z',0,0,0,C.steel,{n:6});thread(.009,.12,'z',0,0,.06);rod(V(-.075,0,.12),V(.075,0,.12),.006,C.chrome)});
prop('stand',()=>{for(const s of[-1,1]){box(.44,.012,.012,0,-.018,s*.09,C.chrome,{r:.001});for(const q of[-1,1])rod(V(q*.2,-.02,s*.09),V(q*.2,-.3,s*.09),.009,C.iron)} box(.48,.02,.24,0,-.31,0,C.iron,{r:.004});for(const q of[-1,1])box(.02,.012,.2,q*.2,-.2,0,C.iron,{r:.002})});
prop('arbor',()=>{cyl(.012,.28,'z',0,0,0,C.chrome)});
prop('chalk',()=>{box(.012,.03,.002,0,0,0,0xffe600,{r:0,ed:0})});
prop('pan',()=>{cyl(.14,.05,'y',0,.03,0,C.blue,{r2:.16});cyl(.145,.004,'y',0,.05,0,C.oil,{ed:0})});
prop('mic',()=>{mesh(new T.TorusGeometry(.045,.007,8,24,PI),C.iron,0,0,0,{rz:PI/2,ed:0});cyl(.008,.06,'y',0,.07,0,C.chrome);cyl(.004,.03,'y',0,.03,0,C.chrome);cyl(.004,.02,'y',0,-.035,0,C.chrome)});
prop('push',()=>{rod(V(-.16,0,0),V(-.045,0,0),.008,C.red);cyl(0.0001,.04,'x',-.022,0,0,C.red,{r2:.02,rz:PI/2})});
prop('field',()=>{const m=new T.MeshBasicMaterial({color:0xffa000,transparent:true,opacity:.75});for(let i=-2;i<3;i++)for(const [r,z] of[[.05,.02],[.05,.18],[.085,.1]]){const q=new T.Mesh(new T.TorusGeometry(r,.0028,6,24,PI),m);q.position.set(i*.115,0,z-.1);cur.add(q)}});
const dropG=new T.SphereGeometry(.0055,10,8), dropM=new T.MeshStandardMaterial({color:C.oil,emissive:0xb06a00,emissiveIntensity:.5,roughness:.2});
const drops=[...Array(60)].map(()=>{const m=new T.Mesh(dropG,dropM);m.visible=false;scene.add(m);return m}); let dn=0;
const drop=(p,s=1)=>{const m=drops[dn++];if(m){m.visible=true;m.position.copy(p);m.scale.setScalar(s)}};

/* ---------- finding a part ---------- */
let SPOT={}; const spotL={}, LC={};
const N={x:V(1,0,0),'-x':V(-1,0,0),z:V(0,0,1),'-z':V(0,0,-1),'-y':V(0,-1,0),y:V(0,1,0)};
const at=id=>{const g=parts[id][0];g.updateWorldMatrix(true,false);return g.localToWorld((spotL[id]||LC[id].t).clone())};
const nrm=id=>N[(SPOT[id]||[])[3]||'y'];
function put(n,id,off,spin=0){const p=props[n];p.visible=true;p.scale.setScalar(1);p.position.copy(at(id));p.quaternion.setFromUnitVectors(N.y,nrm(id));if(spin)p.quaternion.multiply(new T.Quaternion().setFromAxisAngle(N.y,spin));if(off)p.position.add(off.clone().applyQuaternion(p.quaternion));return p}
const show=(n,x,y,z)=>{const p=props[n];p.visible=true;p.rotation.order='XYZ';p.rotation.set(0,0,0);p.scale.setScalar(1);p.position.set(x,y,z);return p};

/* ---------- animations every machine can use ---------- */
const ez=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}, cyc=(t,p)=>(t%p)/p, there=k=>k<.35?ez(k/.35):k<.65?1:1-ez((k-.65)/.35);
const P1=id=>parts[id][0], rot=(id,a,v)=>{parts[id].forEach(g=>g.rotation[a]=g.userData.rr[a]+v)};
const slide=(t,id,n='rag',amp=.08)=>{const w=S(t*2.4)*amp,q=S(t*1.1)*amp*.35;const up=Math.abs(nrm(id).y)>.5;return put(n,id,up?V(w,0,q):V(w*.5,0,w*.5))};
const bolts=(t,n,id,sp)=>{const k=cyc(t,1.6);put(n,id,V(0,.004,0),(k<.6?ez(k/.6)*sp:sp*(1-(k-.6)/.4)))};
const qx=s=>new T.Quaternion().setFromAxisAngle(N.z,s*PI/2), qBack=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(N.y,N.z,N.x)), qUp=new T.Quaternion().setFromAxisAngle(N.z,PI);
/* dial indicator with its tip at p; q turns it: null = pointing down, qx(1) = tip pointing left to right, qBack = pointing into the machine */
const indic=(p,q,needle)=>{const d=props.dial;d.visible=true;d.position.copy(p);d.quaternion.copy(q||new T.Quaternion());d.userData.needle.rotation.z=needle};
const lines={}, num=s=>s.split(',').map(Number), ids=s=>s.split(',');
const run=(c,t,n=5,sp=.35,s=1.1)=>{for(let k=0;k<n;k++)drop(c.getPoint((t*sp+k/n)%1),s)};
const iso=(t,k)=>{const n=(SPOT.isolator||[])[3]||'z';rot('isolator',n.slice(-1),-k*PI/2)};
const A={
 pulse(){},
 isolate(t){iso(t,there(cyc(t,4)))}, isolateon(t){iso(t,1-there(cyc(t,4)));if(parts.estop)rot('estop',((SPOT.estop||[])[3]||'z').slice(-1),-ez(cyc(t,4)*2-1)*.8)},
 padlock(t){iso(t,1);const k=ez(cyc(t,3.5)*2.2),n=nrm('isolator'),p=props.padlock;p.visible=true;p.scale.setScalar(1);p.quaternion.setFromUnitVectors(N.z,n);p.position.copy(at('isolator')).add(V(0,-.055,0)).addScaledVector(n,.02+.18*(1-k))},
 torch(t,id){slide(t*.5,id,'torch',.09)}, wipe(t,id,a){slide(t,id,'rag',+a||.08)}, vac(t,id,a){slide(t*.8,id,'vac',+a||.1)}, brush(t,id,a){slide(t,id,'brush',+a||.012)}, meter(t,id){put('meter',id,V(0,.06,0)).quaternion.identity()},
 grease(t,id){const p=put('gun',id,V(0,.004,0));const k=S(t*3);p.scale.set(1,1+k*.02,1)},
 oil(t,id){const p=props.can;p.visible=true;p.scale.setScalar(1);p.quaternion.identity();const a=at(id);p.position.copy(a).add(V(0,.03,0));const u=cyc(t,1);drop(a.clone().add(V(0,.055*(1-u*u),0)),1)},
 pour(t,id){const p=props.can;p.visible=true;p.quaternion.identity();const a=at(id);p.position.copy(a).add(V(0,.05,0));p.scale.setScalar(1.7);for(let k=0;k<4;k++){const u=(t*1.6+k/4)%1;drop(a.clone().add(V(0,.09*(1-u*u),0)),1.2)}},
 drain(t,id){const a=at(id),n=nrm(id);show('pan',a.x+n.x*.06,0,a.z+n.z*.06);for(let k=0;k<6;k++){const u=(t*1.4+k/6)%1;drop(V(a.x+n.x*u*.05,a.y-u*u*Math.max(.03,a.y-.05),a.z+n.z*u*.05),1.2)}},
 spanner(t,id){bolts(t,'spanner',id,1.1)}, hex(t,id){bolts(t,'hexkey',id,1.6)},
 /* lift a part away and back; gone = keep it away */
 off(t,id,v){const k=there(cyc(t,4.5)),d=num(v||'0,.2,0');ids(id).forEach(i=>parts[i].forEach(g=>g.position.copy(g.userData.rp).add(V(d[0]*k,d[1]*k,d[2]*k))))},
 gone(t,id,v,an,arg){const d=num(v),k=ez(t/1.2);ids(id).forEach(i=>parts[i].forEach(g=>g.position.copy(g.userData.rp).add(V(d[0]*k,d[1]*k,d[2]*k))));if(an&&t>1)all_(an)(t,arg)},
 turn(t,id,a,v){const k=(1-Math.cos(t*1.8))/2;ids(id).forEach(i=>rot(i,a,+v*k))},
 spin(t,id,a,v){ids(id).forEach(i=>rot(i,a,t*+v))},
 press(t,id,a,v){const u=cyc(t,2.6),k=u>.2&&u<.55?1:0;parts[id].forEach(g=>g.position[a]=g.userData.rp[a]+k*+v)},
 flow(t,l,sp){ids(l).forEach(n=>run(lines[n],t,5,+sp||.35))}
};
const all_=n=>A[n];
const K={T,V,C,PI,S,root,parts,groups,G,mv,pivot,part,mesh,box,cyl,hex,ball,ring,rod,tube,prof,thread,label,sign,bolt,gauge,lever,hand,dialRing,motor,props,prop,drop,at,nrm,put,show,N,ez,cyc,there,P1,rot,slide,bolts,qx,qBack,qUp,indic,lines,num,run,A,noShade:{r:0,ed:0,sh:0}};
const M=build(K); Object.assign(A,M.A||{}); SPOT=M.SPOT||{};

/* ---------- rest state, centres ---------- */
const all=[...new Set(Object.values(parts).flat())]; [...all,...groups].forEach(g=>{g.userData.rp=g.userData.rp||g.position.clone();g.userData.rr=g.rotation.clone()});
const bb=new T.Box3();
function bounds(ids){ const b=new T.Box3(); ids.forEach(id=>(parts[id]||[]).forEach(g=>{b.union(bb.setFromObject(g))})); return b; }
root.updateMatrixWorld(true);
Object.keys(parts).forEach(id=>{const g=parts[id][0]; if(!g)return; const b=new T.Box3().setFromObject(g); if(b.isEmpty())return; LC[id]={c:g.worldToLocal(b.getCenter(V(0,0,0))),t:g.worldToLocal(V((b.min.x+b.max.x)/2,b.max.y,(b.min.z+b.max.z)/2)),s:b.getSize(V(0,0,0))}});
for(const id in SPOT){if(!parts[id]){console.warn('no part '+id);continue}spotL[id]=parts[id][0].worldToLocal(V(...SPOT[id].slice(0,3)))}

/* ---------- highlight ---------- */
const INNER=new Set(M.INNER||[]), HOME=Object.assign({c:[0,.9,0],d:5.2},M.home), DVIEW=M.DVIEW||{};
let on=new Set(), ghost=false, xray=false;
function light(ids,an){ on=new Set(ids.filter(i=>parts[i])); const a=an||['pulse']; const g=M.ghost&&M.ghost(ids,a); ghost=g==null?ids.some(i=>INNER.has(i)):!!g; paint(); }
function paint(){ const g=ghost||xray; mats.forEach(m=>{ const id=m.userData.id; if(id[0]==='_')return; const h=on.has(id), solid=h||!g||(xray&&!ghost&&INNER.has(id)); const op=solid?m.userData.op:.15*m.userData.op; m.transparent=op<1; m.opacity=op; m.depthWrite=solid&&m.userData.op===1; m.needsUpdate=true; if(h){m.color.copy(m.userData.col).lerp(HI,.62)}else{m.color.copy(m.userData.col);m.emissive.setHex(0)} });
  root.traverse(o=>{ if(o.isLineSegments){const id=o.parent.userData.id;o.visible=!g||on.has(id)} else if(o.isMesh&&o.userData.id){o.castShadow=!g;o.renderOrder=on.has(o.userData.id)?1:0} }); }

/* ---------- camera ---------- */
const DIR=Object.assign({F:[0,.22,1],FR:[.62,.38,.85],FL:[-.66,.36,.85],R:[1,.3,.4],L:[-1,.25,.35],T:[.12,1,.6],B:[.25,.45,-1],RR:[.85,.4,-.6],RT:[.55,.8,.7],LL:[-.8,.45,-.3]},M.DIR);
let goalP=V(0,0,0), goalT=V(0,0,0), flying=false;
function view(spec,ids){ const [d,z]=(spec||'FR').split('@'); const b=ids&&ids.length?bounds(ids.filter(i=>parts[i])):new T.Box3().setFromObject(root); if(b.isEmpty()) b.setFromObject(root); let c=b.getCenter(V(0,0,0)), dist=(z?+z*1.55:Math.max(1.3,b.getSize(V(0,0,0)).length()*2.1)); if(!ids||!ids.length) dist=Math.max(dist,HOME.d);
  const w=Math.min(1,cam.aspect/1.2); dist/=Math.max(.5,w); const h=V(...HOME.c); if(dist>HOME.d*.62) c.lerp(h,.75); else if(dist>HOME.d*.42)c.lerp(h,.3);
  goalT.copy(c); goalP.copy(c).add(V(...DIR[d]).normalize().multiplyScalar(dist)); if(goalP.y<.12)goalP.y=.12; flying=true; if(still){cam.position.copy(goalP);ctl.target.copy(goalT);flying=false} }
ctl.addEventListener('start',()=>flying=false);

/* ---------- labels ---------- */
const lab=document.createElement('div'); lab.className='tags'; host.append(lab); let tags=[], low=0;
function setTags(ids){ lab.textContent=''; tags=ids.filter(i=>parts[i]&&PARTS[i]).slice(0,4).map(id=>{const e=document.createElement('span');e.textContent=PARTS[id][0];lab.append(e);return {id,e}}); }
function placeTags(){ const w=host.clientWidth,h=host.clientHeight,used=[]; tags.forEach(t=>{ const p=(spotL[t.id]?at(t.id):P1(t.id).localToWorld(LC[t.id].c.clone())).project(cam); let x=(p.x+1)/2*w,y=(1-p.y)/2*h; const vis=p.z<1&&x>-40&&x<w+40&&y>-40&&y<h+40; t.e.style.display=vis?'':'none'; if(!vis)return; const ew=t.e.offsetWidth; const lx=Math.max(ew/2+8,Math.min(w-ew/2-8,x)), fit=v=>Math.max(8,Math.min(h-low-32,v)), free=v=>used.every(u=>Math.abs(u.x-lx)>=(u.w+ew)/2+6||Math.abs(u.y-v)>=28); /* first free place above the part, then below */ const ly=[0,-30,-60,-90,30,60,90].map(o=>fit(y-46+o)).find(free)??fit(y-46); used.push({x:lx,y:ly,w:ew}); t.e.style.transform=`translate(${lx-ew/2}px,${ly}px)`; const dx=x-lx,dy=y-ly-26; t.e.style.setProperty('--len',Math.max(0,Math.hypot(dx,dy))+'px'); t.e.style.setProperty('--ang',Math.atan2(-dx,dy)+'rad'); t.e.style.setProperty('--ox',ew/2+'px'); }); }

/* ---------- loop ---------- */
let anim=['pulse'], clock=new T.Clock(), T_=0, playing=true, hide=new Set();
function rest(){ all.forEach(g=>{g.position.copy(g.userData.rp);g.rotation.copy(g.userData.rr);g.scale.setScalar(1);g.visible=true}); groups.forEach(g=>{g.position.copy(g.userData.rp);g.rotation.copy(g.userData.rr);g.visible=true}); for(const k in props)props[k].visible=false; drops.forEach(d=>d.visible=false); dn=0; root.updateMatrixWorld(true); }
function pose(t){ rest(); hide.forEach(id=>(parts[id]||[]).forEach(g=>g.visible=false)); if(M.before)M.before(t,on,anim); root.updateMatrixWorld(true); (A[anim[0]]||A.pulse)(t,...anim.slice(1)); root.updateMatrixWorld(true); }
function frame(dt){ if(playing&&!still) T_+=dt; pose(still?1.4:T_); const e=.28+.24*S(T_*4); mats.forEach(m=>{if(on.has(m.userData.id)){m.emissive.copy(HI);m.emissiveIntensity=e}}); if(flying){const k=1-Math.exp(-dt*4.2);cam.position.lerp(goalP,k);ctl.target.lerp(goalT,k);if(cam.position.distanceTo(goalP)<.004)flying=false} ctl.update(); ren.render(scene,cam); placeTags(); }
let seen=true; new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(host);
(function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);if(seen)frame(dt)})();
const size=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);
  /* frame everything in the part of the picture above the buttons */
  const bar=host.querySelector('.tools');low=bar&&bar.offsetHeight?Math.min(h*.35,bar.offsetHeight+14):0;cam.aspect=w/(h-low);cam.setViewOffset(w,h-low,0,0,w,h)}; new ResizeObserver(size).observe(host); size();
const theme=()=>{const c=new T.Color(css('--stage')||'#c9d6e0');scene.background=c;scene.fog=new T.Fog(c.clone(),HOME.d*1.4,HOME.d*2.7);floor.material.color.set(css('--floor')||'#8794a0').convertSRGBToLinear()}; theme(); matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme); new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
/* pick */
const ray=new T.Raycaster(), m2=new T.Vector2(); let dx=0,dy=0; ren.domElement.addEventListener('pointerdown',e=>{dx=e.clientX;dy=e.clientY});
ren.domElement.addEventListener('pointerup',e=>{ if(Math.hypot(e.clientX-dx,e.clientY-dy)>6)return; const r=ren.domElement.getBoundingClientRect(); m2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2); ray.setFromCamera(m2,cam); const hit=ray.intersectObject(root,true).find(h=>h.object.isMesh&&PARTS[h.object.userData.id]&&h.object.material.opacity>.3); if(hit)onPick(hit.object.userData.id); });
rest(); view('FR',[]); cam.position.copy(goalP); ctl.target.copy(goalT);
/* off: the parts a step has already removed stay off */
return { show(ids,an,v,off){ hide=new Set(off||[]); anim=(an||'pulse').split(':'); T_=0; light(ids,anim); setTags(ids); pose(M.settle&&M.settle.has(anim[0])?1.6:0); view(v,ids); },
  part(id){ hide=new Set(); anim=['pulse']; T_=0; light([id]); setTags([id]); pose(0); const s=LC[id].s.length(); view((DVIEW[id]||'FR')+'@'+Math.max(.75,Math.min(3,s*1.9)),[id]); },
  home(){ hide=new Set(); anim=['pulse']; light([]); setTags([]); pose(0); view('FR',[]); },
  play(v){playing=v}, xray(v){xray=v;paint()}, view(v){view(v,[...on])}, has:id=>!!parts[id], anims:A, own:Object.keys(M.A||{}), parts, frame, _t(v){T_=v} };
}
