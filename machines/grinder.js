/* Parts and movements that every surface grinder guide shares: wheel, hub, guard, chuck, and the setting, balancing, dressing and grinding animations.
   K is the kit from kit.js. o: SY spindle height, WZ wheel plane, R wheel radius, CT chuck top, CZ chuck centre, CW x CD chuck size,
   gSad gTab gHead moving groups, guard colour, amp table travel shown, up head travel shown. */
function grinderKit(K,o){
const {T,V,C,PI,S,parts,groups,G,pivot,part,mesh,box,cyl,hex,rod,thread,label,props,prop,drop,show,N,ez,cyc,there,P1,rot,slide,bolts,qx,qBack,qUp,indic,put}=K;
const {SY,WZ,R,CT,CZ,CW,CD,gSad,gTab,gHead}=o, B=o.bore||R*.36, F=R*.5, W=o.w||.03, amp=o.amp||.3, up=o.up||.2;
const gSpin=G(gHead,0,SY,0), gWheel=G(gSpin); groups.push(gSpin,gWheel);
const r=(id,a,v)=>{if(parts[id])rot(id,a,v)};

/* ---------- spindle nose, wheel and hub ---------- */
part('spindle',gSpin); cyl(.026,o.sl||.27,'z',0,0,WZ-.1-(o.sl||.27)/2+.03,C.steel);
part('taper',gSpin); cyl(.028,.075,'z',0,0,WZ-.02,C.chrome,{r2:.02}); cyl(.013,.045,'z',0,0,WZ+.035,C.steel); thread(.014,.03,'z',0,0,WZ+.045);
part('wheel',gWheel); { const s=new T.Shape(); s.absarc(0,0,R,0,PI*2); const h=new T.Path(); h.absarc(0,0,B,0,PI*2,true); s.holes.push(h); const g=new T.ExtrudeGeometry(s,{depth:W,bevelEnabled:true,bevelThickness:.0015,bevelSize:.0015,bevelOffset:-.0015,curveSegments:48}); g.translate(0,0,WZ-W/2); mesh(g,C.wheel,0,0,0,{roughness:.95,ed:0});
  label(R*.4,R*.26,(q,w,hh)=>{q.fillStyle='#2f6fae';q.fillRect(0,0,w,hh);q.fillStyle='#fff';q.font='bold '+hh*.36+'px Arial';q.fillText('WHEEL',w*.12,hh*.45);q.font=hh*.24+'px Arial';q.fillText('max speed',w*.14,hh*.8)},0,R*.73,WZ+W/2+.0025); }
part('flange',gWheel); cyl(F,.01,'z',0,0,WZ-W/2-.007,C.steel); cyl(B*.98,W,'z',0,0,WZ,C.steel);
part('flange',gWheel); cyl(F,.012,'z',0,0,WZ+W/2+.008,C.steel); mesh(new T.TorusGeometry(F*.74,.0035,8,40),C.dark,0,0,WZ+W/2+.0135,{ed:0}); for(let i=0;i<4;i++){const a=i*1.5708;cyl(.004,.006,'z',Math.cos(a)*F*.91,S(a)*F*.91,WZ+W/2+.016,C.dark,{n:6})}
part('weights',gWheel); for(const a of[1.571,3.5,5.93])box(.016,.01,.01,Math.cos(a)*F*.74,S(a)*F*.74,WZ+W/2+.017,C.brass,{r:.002,rz:a+1.571});
const NZ=WZ+W/2+.03; part('nut',gWheel); hex(.02,.022,'z',0,0,NZ,C.dark); cyl(.026,.006,'z',0,0,NZ-.012,C.steel);

/* ---------- guard with a cover that swings open ---------- */
const GR=R+(o.gap||.03), gb=-R*.42, zb=WZ-.06, zf=NZ+.03;
const arch=(d,z,x0=0)=>{const s=new T.Shape();s.moveTo(-GR,gb);s.lineTo(GR,gb);s.lineTo(GR,0);s.absarc(0,0,GR,0,PI,false);s.lineTo(-GR,gb);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:28});g.translate(x0,0,z);return g};
part('guard',gHead,0,SY,0); mesh(arch(.008,zb),o.gc||C.cast,0,0,0);
{ const s=new T.Shape();s.moveTo(-GR,gb);s.lineTo(-GR,0);s.absarc(0,0,GR,PI,0,true);s.lineTo(GR,gb);s.lineTo(GR-.007,gb);s.lineTo(GR-.007,0);s.absarc(0,0,GR-.007,0,PI,false);s.lineTo(-GR+.007,gb);const g=new T.ExtrudeGeometry(s,{depth:zf-zb,bevelEnabled:false,curveSegments:28});g.translate(0,0,zb);mesh(g,o.gc||C.cast,0,0,0); }
const [gd,id_]=pivot(gHead,GR,SY,zf); part('guarddoor',id_); { mesh(arch(.008,zf),o.gc||C.cast,0,SY,0); for(const y of[-.02,GR*.3])cyl(.007,.035,'y',GR,SY+y,zf+.004,C.steel); cyl(.009,.018,'z',-GR+.02,SY+.01,zf+.016,C.dark); if(o.sign)o.sign(zf+.0085); }
const door=k=>{gd.rotation.y=k*2.2};

/* ---------- chuck and dresser ---------- */
const CH=o.CH||.075; part('chuck',gTab); box(CW,CH,CD,0,CT-CH/2-.002,CZ,0x8e9498,{r:.003}); label(CW-.004,CD-.004,(g,w,h)=>{g.fillStyle='#b9bfc3';g.fillRect(0,0,w,h);g.fillStyle='#a88445';const n=Math.round(CW/.019);for(let i=1;i<n;i++)g.fillRect(i*w/n-1.5,h*.05,3,h*.9)},0,CT-.0018,CZ,0,-PI/2);
part('chuckclamps',gTab); for(const s of[-1,1]){box(.05,.014,.035,s*(CW/2+.02),CT-CH+.02,CZ,C.iron,{r:.003});hex(.009,.014,'y',s*(CW/2+.03),CT-CH+.034,CZ)}
if(o.dresser!==0){ part('dresser',gTab); const x=-CW*.36; box(.07,.03,.05,x,CT+.015,CZ,C.iron,{r:.003}); rod(V(x,CT+.03,CZ),V(x,CT+.062,CZ),.006,C.steel); mesh(new T.ConeGeometry(.0045,.009,8),0x9fe3f0,x,CT+.0665,CZ,{ed:0}); }

/* ---------- movement ---------- */
const xMove=v=>{gTab.position.x=v;r('tablewheel','z',-v*16);if(parts.rack)parts.rack[0].rotation.z=-v*40}, zMove=v=>{gSad.position.z=v;r('crosswheel','z',v*45);r('crossscrew','z',v*45)}, yMove=v=>{gHead.position.y=v;r('downwheel','z',v*45);r('downdial','z',v*45);r('vertscrew','y',v*90)};
const spin=a=>{gSpin.rotation.z=-a;if(o.spin)o.spin(a)};
const tri=u=>{u=((u%1)+1)%1;return u<.5?4*u-1:3-4*u}, arm=o.arm||(v=>{if(parts.dirarm)P1('dirarm').rotation.z=v*.28});
const stroke=(t,per,a=amp)=>{const u=t/per;gTab.position.x=tri(u+.25)*a;const f=(((u+.25)%1)+1)%1;arm((f<.5?1:-1)*(f%.5<.06?-1+(f%.5)/.03:1));return Math.floor(u*2+.5)};
const sparks=(t,p)=>{for(let k=0;k<14;k++){const u=(t*2.3+k*.137)%1,a=S(k*7.1)*.35;drop(V(p.x-u*.3,p.y+.004+u*(.03+a*.09)-u*u*.05,p.z+a*u*.12),1*(1-u*.7))}};
const touch=CT-(SY-R), onStock=touch+.04, GB=SY+gb, XZ=CZ, HX=GR*.6;
const wheelOut=(z=.3,y=0)=>{gWheel.position.set(0,y,z);P1('nut').visible=false}, bare=()=>parts.flange.concat(parts.weights).forEach(g=>g.visible=false);
const lift=id=>{if(!id||id==='chuck'||id==='dresser')gHead.position.y=up}, field=k=>{const p=show('field',gTab.position.x,CT+.002,CZ+gSad.position.z);p.visible=k>.03;p.scale.set(CW/.6,Math.max(.02,k),Math.min(1,CD/.25))};
const nut=(k)=>{const g=P1('nut'),s=o.lh===0?1:-1;g.position.z=k*.07;g.rotation.z=s*k*14;if(k<.35){const p=props.spanner;p.visible=true;p.scale.setScalar(1);p.quaternion.setFromUnitVectors(N.y,N.z).multiply(new T.Quaternion().setFromAxisAngle(N.y,2.4+s*k*14));p.position.set(0,SY+gHead.position.y,NZ+.016+k*.07)}};
const A={
 /* guard cover open so the tool can reach the hub */
 gwipe(t,id){door(1);slide(t,id,'rag',.015)}, gtorch(t,id){door(1);slide(t*.5,id,'torch',.03)}, gvac(t,id){door(1);slide(t*.8,id,'vac',.04)}, ghex(t,id){door(1);wheelOut();bolts(t,'hexkey',id,1.6)},
 cwipe(t,id){lift('chuck');slide(t,id,'rag',.09)}, ctorch(t,id){lift('chuck');slide(t*.5,id,'torch',.09)}, choff(t){lift('chuck');const k=there(cyc(t,5));P1('chuck').position.y=.16*k;P1('chuckclamps').position.y=.05*k},
 taperwipe(t){door(1);['wheel','flange','weights','nut'].forEach(i=>parts[i].forEach(g=>g.visible=false));slide(t,'taper','rag',.012)}, 
 guard(t){door(there(cyc(t,5)))}, guardshut(t){door(1-ez(cyc(t,4)*2))},
 rundown(t){const u=t%7,w=16;spin(u<2?u*w:2*w+w*Math.min(u-2,4)-w/8*Math.min(u-2,4)**2)}, run(t){spin(t*10)}, handspin(t){door(1);spin(t*1.2)},
 headup(t){yMove(up*there(cyc(t,7)))}, jogz(t){yMove(up*.3+S(t*.8)*up*.6)}, jogx(t){xMove(S(t*.8)*amp)}, jogy(t){zMove(S(t*.9)*.07)}, jogcorners(t){const u=t*.7,c=v=>Math.max(-1,Math.min(1,v*1.5));xMove(c(S(u))*amp);zMove(c(Math.cos(u))*.07)},
 nutoff(t){door(1);nut(ez(cyc(t,4.5)*1.35))}, nuton(t){door(1);nut(1-ez(cyc(t,4.5)*1.35))},
 extract(t){door(1);P1('nut').visible=false;const u=cyc(t,5),k=ez(u*1.6),p=show('extract',0,SY,NZ+.02+(1-ez(u*4))*.1),q=ez((u-.66)/.2);p.scale.setScalar(.8);p.rotation.z=-k*9;gWheel.position.z=q*.05;p.position.z+=q*.05},
 wheelaway(t){door(1);const k=there(cyc(t,6));wheelOut(.3*k,-.04*k)}, wheelon(t){door(1);const k=1-ez(cyc(t,4.5)*1.5);wheelOut(.3*k,-.03*k)}, wheelshow(t){door(1);wheelOut();gWheel.rotation.y=S(t*.8)*.7;bare()},
 ring(t){door(1);wheelOut();bare();gWheel.rotation.z=-Math.floor(t/4)*.7;show('arbor',0,SY+B-.012,WZ+.3);const n=Math.floor(t)%4,s=n%2?1:-1,u=cyc(t,1),h=u<.3?1-u/.3:u<.4?0:(u-.4)/.6,q=R*.79;const p=show('mallet',s*S(PI/4)*q,SY+Math.cos(PI/4)*q*(n>1?-1:1),WZ+.3+W/2+.022+h*.06);p.rotation.order='YXZ';p.rotation.set(-h*.35,PI/2,0)},
 flangeapart(t){door(1);wheelOut(.34);const k=there(cyc(t,5));parts.flange[1].position.z=k*.1;parts.weights.forEach(g=>g.position.z=k*.1);parts.wheel.forEach(g=>g.position.z=k*.045)},
 balance(t){door(1);wheelOut(.4);const u=t%8,a=1.3*Math.exp(-u*.45)*Math.cos(u*1.9);gWheel.rotation.z=a;show('arbor',0,SY,WZ+.4);show('stand',0,SY,WZ+.4);const c=show('chalk',S(a)*R*.93,SY-Math.cos(a)*R*.93,WZ+.4+W/2+.004);c.scale.setScalar(R/.1775);c.rotation.z=a},
 indspin(t){door(1);bareNose();spin(t*1.4);indic(V(0,SY+.025,WZ-.02),null,S(t*1.4)*.35)}, indaxial(t){door(1);bareNose();spin(t*1.4);indic(V(0,SY+.004,WZ+.06),qBack,S(t*1.4)*.3)}, rockspin(t){door(1);bareNose();const k=Math.max(0,S(t*4));gSpin.position.y=SY+k*.002;indic(V(0,SY+.025+k*.002,WZ-.02),null,k*.9)},
 rockhead(t){const k=S(t*3.5);gHead.position.x=k*.003;indic(V(-GR+k*.003,SY-.01,WZ),qx(-1),k*.9)},
 backlash(t,a){const k=S(t*1.2),m=Math.max(0,Math.abs(k)-.5)*Math.sign(k)*.012;if(a==='z'){gHead.position.y=m;r('downwheel','z',k*1.2);r('downdial','z',k*1.2);indic(V(-HX,GB+m,WZ),qUp,m*110)}else{gSad.position.z=m;r('crosswheel','z',k*1.2);r('crossscrew','z',k*1.2);indic(V(CW*.25,CT-CH*.4,CZ+CD/2+m),qBack,m*110)}},
 headstep(t){const u=t%6,n=Math.min(4,Math.floor(u)),k=n+ez((u-n)*3),y=-k*.006;gHead.position.y=y;r('downwheel','z',-k*.7);r('downdial','z',-k*.7);indic(V(-HX,GB+y,WZ),qUp,-k*.45)}, micro(t){const k=S(t*1.1);r('microknob','z',k*3);gHead.position.y=k*.004;r('downwheel','z',k*.12);r('downdial','z',k*.12)},
 level(t){lift('chuck');const u=t%8,p=show('level',0,CT,CZ);p.rotation.y=u<4?0:PI/2;p.userData.b.position.x=S(t*1.5)*.012*Math.exp(-(u%4)*.6)}, leveljog(t){lift('chuck');const u=t%12,c=[[-amp,0],[amp,0],[0,.07],[0,-.07]],n=Math.floor(u/3),a=c[(n+3)%4],b=c[n],k=ez((u%3)/1.1);xMove(a[0]+(b[0]-a[0])*k);zMove(a[1]+(b[1]-a[1])*k);const p=show('level',gTab.position.x,CT,CZ+gSad.position.z);p.userData.b.position.x=S(t*3)*.008*Math.exp(-(u%3))},
 dogs(t){const v=S(t*.8);xMove(v*amp);arm(v>.88?-(v-.88)/.12:v<-.88?(-v-.88)/.12:0)}, tableslow(t){stroke(t,9)}, tablefast(t){stroke(t,3.6)}, runtable(t){spin(t*12);stroke(t,7)},
 crossfeed(t){const n=stroke(t,3),q=n%12,k=q<6?q:12-q;gSad.position.z=(k-3)*.018;r('crossscrew','z',k*.8);r('crosswheel','z',k*.8)},
 dressset(t){lift('chuck');P1('dresser').position.y=(1-ez(cyc(t,5)*2))*.12}, dress(t){spin(t*14);gTab.position.x=CW*.36-.004;gHead.position.y=CT+.071-(SY-R);zMove(S(t*1.2)*.022);sparks(t,V(-.004,CT+.07,CZ))},
 grind(t){spin(t*14);gHead.position.y=onStock;stroke(t,4,amp*.8);const x=gTab.position.x;show('stock',x,CT,CZ);if(Math.abs(x)<.1)sparks(t,V(0,CT+.04,CZ))}, grindchuck(t){spin(t*14);gHead.position.y=touch;const n=stroke(t,4.4),q=n%12;gSad.position.z=((q<6?q:12-q)-3)*CD*.12;if(Math.abs(gTab.position.x)<CW/2)sparks(t,V(0,CT,CZ))},
 indchuck(t){xMove(S(t*.7)*CW*.42);zMove(S(t*.23)*CD*.32);gHead.position.y=up*.7;indic(V(0,CT+.001,CZ),null,S(t*1.7)*.12)},
 chuckon(t){lift();show('stock',0,CT,CZ);field(there(cyc(t,5)));if(o.chuckOn)o.chuckOn(there(cyc(t,5)))}, chuckpush(t){lift();if(o.chuckOn)o.chuckOn(1);show('stock',0,CT,CZ);field(1);const p=show('push',-.1-Math.abs(S(t*1.6))*.05,CT+.02,CZ);if(cyc(t,7.85)>.5){p.position.set(0,CT+.02,CZ+.05+Math.abs(S(t*1.6))*.05);p.rotation.y=PI/2}},
 demag(t){lift();const u=cyc(t,6),k=1-ez((u-.15)/.35);field(k);if(o.chuckOn)o.chuckOn(k);show('stock',0,CT+ez((u-.55)/.2)*(1-ez((u-.9)/.1))*.1,CZ)},
 chuckspots(t){lift();const x=CW*.3,z=CD*.25,c=[[0,0],[-x,-z],[x,-z],[x,z],[-x,z]],n=Math.floor(t/1.6)%5,a=c[(n+4)%5],b=c[n],k=ez((t/1.6%1)*2.5);show('stock',a[0]+(b[0]-a[0])*k,CT+S(k*PI)*.05,CZ+a[1]+(b[1]-a[1])*k)},
 measure(t){lift();show('stock',0,CT+.03,CZ);const n=Math.floor(t/1.5)%4,p=show('mic',[-.085,.085,.085,-.085][n],CT+.045,CZ+[.045,.045,-.045,-.045][n]);p.rotation.y=n>1?PI/2:-PI/2}
};
const bareNose=()=>['wheel','flange','weights','nut'].forEach(i=>parts[i].forEach(g=>g.visible=false));
/* what is hidden behind the guard cover, and when the cover should be open */
const NOSE='taper nut flange weights wheel spindle'.split(' '), OPENS=/^(g(wipe|torch|vac|hex)|handspin|indspin|indaxial|rockspin|nutoff|nuton|extract|wheelaway|wheelon|wheelshow|ring|flangeapart|balance|taperwipe)$/;
const open=(ids,a)=>OPENS.test(a[0])||(a[0]==='pulse'&&!a[1]&&ids.some(i=>NOSE.includes(i)));
const SPOT={spindle:[0,SY+.02,WZ-.09],taper:[0,SY+.026,WZ-.02],nut:[0,SY,NZ+.012,'z'],flange:[F*.9,SY,WZ+W/2+.016,'z'],weights:[0,SY+F*.74,WZ+W/2+.022,'z'],wheel:[-R*.75,SY+R*.3,WZ+W/2+.002,'z'],guard:[-GR*.7,SY+GR*.72,WZ],guarddoor:[-GR*.3,SY+GR*.45,zf+.01,'z'],chuck:[CW*.12,CT,CZ],chuckclamps:[CW/2+.03,CT-CH+.042,CZ]};
if(o.dresser!==0)SPOT.dresser=[-CW*.36,CT+.071,CZ];
return {A,SPOT,NOSE,open,door,gSpin,gWheel,spin,xMove,zMove,yMove,stroke,sparks,touch,GR,GB,NZ,zf,lift,
 INNER:NOSE, ghostNose:(ids,a)=>ids.some(i=>NOSE.includes(i))&&!open(ids,a),
 before(t,on,an){ if(open([...on],an))door(1); if(parts.dresser&&!on.has('dresser')&&!/^dress/.test(an[0]))P1('dresser').visible=false; }};
}
