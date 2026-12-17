// GT Hub: hot runner plug wiring diagrams. Loaded the first time a mould's hot runner section is shown.
// Each mould keeps its plugs in m.hr.plugs = [{name, lay:{c,r,lb}, pins:{"<pin>":{z,r}}}]
//   lay: c columns of r pins (or cr:[9,7,9], each column's own count; a shorter column sits centred, as on a 25-pin
//   power plug); lb "num" (1, 2, 3… down each column, then the next) or "abc" (A1…A8, B1…).
//   pins: zone number z and role r: "h" heater, "p" T/C +, "n" T/C −, "e" earth.
// Only the "hr.plugs" field is ever written here.
(function(){
const HTR="#c62828",TC="#1565c0",EAR="#2e7d32",INK="#1d1d1f",MUT="#6b6b70";
const ROLE={h:["HTR",HTR],p:["T/C +",TC],n:["T/C −",TC],e:["EARTH",EAR]};
const LAYS=[["5","5-pin (square)",{c:1,r:5,lb:"num"}],["16","16-pin (2 × 8)",{c:2,r:8,lb:"num"}],["24","24-pin (2 × 12)",{c:2,r:12,lb:"num"}],
  ["abc8","A / B / C × 8",{c:3,r:8,lb:"abc"}],["pow25","25-pin power (A 9 · B 7 · C 9)",{c:3,r:9,cr:[9,7,9],lb:"abc"}],["custom","Other",null]];
const FILLS=[["seq4","Each zone in turn: heater, heater, T/C +, T/C −"],["tcpair","T/C plug: zone n is + in the first column, − beside it"],
  ["htrpair","Heater plug: zone n is the pin in the first column and the one beside it"],["seqtc","Each zone in turn: T/C +, T/C −"],
  ["seqhtr","Each zone in turn: heater, heater"],
  ["pow25","25-pin power, 12 zones: pairs down A, B, C (A1-2 … C7-8), zone 12 on A9 + C9"],
  ["sq5","5-pin single zone: heater 1 & 4, T/C + 2, T/C − 3"],["clear","Clear all pins"]];
const xe=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const cl=(v,a,b,d)=>{v=Math.round(+v);return v>=a&&v<=b?v:d};

// the pin names, column by column
function wireCols(lay){const abc=lay&&lay.lb==="abc",cr=Array.isArray(lay&&lay.cr)&&lay.cr.length?lay.cr.map(n=>cl(n,1,40,1)).slice(0,6):null;
  const c=cr?cr.length:cl(lay&&lay.c,1,6,2),r=cl(lay&&lay.r,1,40,8),len=j=>cr?cr[j]:r;let n=0;
  return Array.from({length:c},(_,j)=>Array.from({length:len(j)},(_,i)=>abc?String.fromCharCode(65+j)+(i+1):String(++n)))}
const wireOrder=lay=>wireCols(lay).flat();

function wireFill(plug,how,z0){z0=cl(z0,1,99,1);const cols=wireCols(plug.lay),pins={};
  const put=(k,z,r)=>{if(k)pins[k]={z,r}};
  if(how==="clear"){plug.pins={};return}
  if(how==="sq5"){put("1",z0,"h");put("4",z0,"h");put("2",z0,"p");put("3",z0,"n");plug.pins=pins;return}
  if(how==="pow25"){const pairs=[["A1","A2"],["A3","A4"],["A5","A6"],["A7","A8"],["B1","B2"],["B3","B4"],["B5","B6"],["C1","C2"],["C3","C4"],["C5","C6"],["C7","C8"],["A9","C9"]];
    const have=new Set(wireOrder(plug.lay));pairs.forEach((pr,i)=>pr.forEach(k=>{if(have.has(k))put(k,z0+i,"h")}));plug.pins=pins;return}
  if(how==="seq4"||how==="seqtc"||how==="seqhtr"){const o=wireOrder(plug.lay),roles=how==="seq4"?["h","h","p","n"]:how==="seqtc"?["p","n"]:["h","h"];
    o.forEach((k,i)=>put(k,z0+Math.floor(i/roles.length),roles[i%roles.length]))}
  else{const tc=how==="tcpair";let z=z0; // columns in pairs: 1&2, 3&4…
    for(let j=0;j+1<cols.length;j+=2)for(let i=0;i<cols[j].length;i++,z++){put(cols[j][i],z,tc?"p":"h");put(cols[j+1][i],z,tc?"n":"h")}}
  plug.pins=pins}

// ---------- the drawing (SVG). zl(z): the zone's label from the mould's hot runner zones
function wireSvg(plug,zl,sub){const cols=wireCols(plug.lay),pins=plug.pins||{};
  return isSq5(plug.lay)?svgSq5(plug,pins,zl,sub):cols.length<=2?svgWires(plug,cols,pins,zl,sub):svgFace(plug,cols,pins,zl,sub)}
// a 5-pin plug's pins sit in a square, not a line: 1 top left, 4 top right, 2 bottom left, 3 bottom right, 5 above the middle
const isSq5=lay=>!!lay&&+lay.c===1&&+lay.r===5&&!(Array.isArray(lay.cr)&&lay.cr.length)&&lay.lb!=="abc";
function svgSq5(plug,pins,zl,sub){
  const W=1500,H=990,cx=W/2+110,cy=560,d=110,o=[],P={"1":[cx-d,cy-d],"4":[cx+d,cy-d],"2":[cx-d,cy+d],"3":[cx+d,cy+d],"5":[cx,cy-d-85]};
  const bx0=cx-200,bx1=cx+200,by0=cy-d-150,by1=cy+d+75;
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial, Helvetica, sans-serif">`);head(o,W,plug,sub);
  o.push(`<rect x="${bx0}" y="${by0}" width="${bx1-bx0}" height="${by1-by0}" rx="34" fill="#f4f4f6" stroke="${INK}" stroke-width="4"/><rect x="${bx0+10}" y="${by0+10}" width="${bx1-bx0-20}" height="${by1-by0-20}" rx="26" fill="none" stroke="${INK}" stroke-width="1.5"/>`);
  const pin=k=>pins[k]||null,pair=(a,b)=>{const x=pin(a),y=pin(b);if(!x||!y||!x.z||x.z!==y.z)return null;
    if(x.r==="h"&&y.r==="h")return "h";if((x.r==="p"&&y.r==="n")||(x.r==="n"&&y.r==="p"))return "t";return null};
  const done=new Set(),wl=(pts,c)=>o.push(`<polyline points="${pts.map(v=>v.join(",")).join(" ")}" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`);
  const txt=(x,y,t,c,a="middle",sz=22)=>o.push(`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${sz}" font-weight="700" fill="${c}">${xe(t)}</text>`);
  // a pair across the top or bottom: wires out to a lane above / below the plug, heater as a zigzag, T/C meeting at a junction
  const across=(a,b,kind,up)=>{const [x1,y1]=P[a],[x2]=P[b],lane=up?by0-70:by1+70,s=up?-1:1;done.add(a);done.add(b);
    if(kind==="h"){wl([[x1,y1-s*-0],[x1,lane],[cx-60,lane]],HTR);wl([[x2,y1],[x2,lane],[cx+60,lane]],HTR);
      const z=[[cx-60,lane]];for(let t=1;t<6;t++)z.push([cx-60+120*t/6,lane+(t%2?14:-14)]);z.push([cx+60,lane]);wl(z,HTR);txt(cx,lane+s*38+(up?0:8),"HTR",HTR)}
    else{const jy=lane+s*50;for(const k of [a,b]){const [x,y]=P[k],r=pin(k).r;wl([[x,y],[x,lane],[cx,jy]],TC);txt(x+(x<cx?-24:24),lane+(up?-6:24),r==="p"?"+":"−",TC,"middle",26)}
      o.push(`<circle cx="${cx}" cy="${jy}" r="7" fill="${TC}"/>`);txt(cx,jy+s*30+(up?0:8),"T/C",TC)}};
  // a pair down the left or right: out to a lane beside the plug
  const down=(a,b,kind,left)=>{const [x1,y1]=P[a],[,y2]=P[b],lane=left?bx0-70:bx1+70,s=left?-1:1;done.add(a);done.add(b);
    if(kind==="h"){wl([[x1,y1],[lane,y1],[lane,(y1+y2)/2-60]],HTR);wl([[x1,y2],[lane,y2],[lane,(y1+y2)/2+60]],HTR);
      const z=[[lane,(y1+y2)/2-60]];for(let t=1;t<6;t++)z.push([lane+(t%2?14:-14),(y1+y2)/2-60+120*t/6]);z.push([lane,(y1+y2)/2+60]);wl(z,HTR);txt(lane+s*30,(y1+y2)/2+8,"HTR",HTR,left?"end":"start")}
    else{const jx=lane+s*50,jy=(y1+y2)/2;for(const k of [a,b]){const [,y]=P[k],r=pin(k).r;wl([[x1,y],[lane,y],[jx,jy]],TC);txt(lane-s*28,y-10,r==="p"?"+":"−",TC,"middle",26)}
      o.push(`<circle cx="${jx}" cy="${jy}" r="7" fill="${TC}"/>`);txt(jx+s*18,jy+8,"T/C",TC,left?"end":"start")}};
  const t14=pair("1","4"),t23=pair("2","3");if(t14)across("1","4",t14,true);if(t23)across("2","3",t23,false);
  if(!done.has("1")&&!done.has("2")){const k=pair("1","2");if(k)down("1","2",k,true)}
  if(!done.has("4")&&!done.has("3")){const k=pair("4","3");if(k)down("4","3",k,false)}
  // anything else on its own: a short lead with what it is
  for(const k of ["1","2","3","4","5"]){const p=pin(k);if(done.has(k)||!p||!ROLE[p.r])continue;const [t,c]=ROLE[p.r],[x,y]=P[k];
    if(k==="5"){if(done.has("1")&&done.has("4")){o.push(`<rect x="${x-62}" y="${y+24}" width="124" height="34" rx="9" fill="${c}"/>`);txt(x,y+48,(p.z?"Z"+p.z+" ":"")+(p.r==="e"?"EARTH":t),"#fff","middle",19);continue} // under it, clear of the heater loop
      o.push(`<line x1="${x}" y1="${y-11}" x2="${x}" y2="${by0-40}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`);txt(x,by0-52,(p.z?"Z"+p.z+" ":"")+t,c);continue}
    const left=x<cx,ex=left?bx0-120:bx1+120;o.push(`<line x1="${x}" y1="${y}" x2="${ex}" y2="${y}" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="${ex}" cy="${y}" r="6" fill="${c}"/>`);
    txt(ex+(left?-14:14),y+8,(p.z?"Z"+p.z+" ":"")+t,c,left?"end":"start")}
  // the pins on top of the leads, numbered as on the plug
  for(const [k,[x,y]] of Object.entries(P)){o.push(`<circle cx="${x}" cy="${y}" r="14" fill="#fff" stroke="${INK}" stroke-width="3"/>`);
    const right=k==="4"||k==="3"||k==="5";txt(x+(right?24:-24),y-16,k,INK,right?"start":"end",24)} // (numbers sit up off the leads)
  // the zone(s) this plug carries
  const zs=[...new Set(Object.values(pins).filter(v=>v&&v.z).map(v=>v.z))].sort((a,b)=>a-b),zx=cx-560;
  zs.forEach((z,i)=>{const lab=zl(z)||"",zy=cy-((zs.length-1)*70)+i*140,bh=lab?124:70;
    o.push(`<rect x="${zx-95}" y="${zy-bh/2}" width="190" height="${bh}" rx="16" fill="#fff" stroke="${INK}" stroke-width="3"/>`);
    if(lab){txt(zx,zy-bh/2+40,"ZONE "+z,MUT,"middle",24);txt(zx,zy+bh/2-22,lab,INK,"middle",lab.length>7?32:42)}else txt(zx,zy+12,"ZONE "+z,INK,"middle",34)});
  key(o,W,H-48,pins);o.push(`</svg>`);return o.join("")}

function head(o,W,plug,sub){
  o.push(`<rect width="${W}" height="100%" fill="#fff"/>`);
  o.push(`<text x="${W/2}" y="70" text-anchor="middle" font-size="34" font-weight="700" fill="${INK}">${xe(plug.name||"Plug wiring")}</text>`);
  if(sub)o.push(`<text x="${W/2}" y="110" text-anchor="middle" font-size="20" fill="${MUT}">${xe(sub)}</text>`)}
function key(o,W,y,pins){const used=new Set(Object.values(pins).map(p=>p&&p.r));let x=W/2-((used.has("h")?1:0)+(used.has("p")||used.has("n")?1:0)+(used.has("e")?1:0))*150;
  const it=(c,t,w)=>{o.push(`<line x1="${x}" y1="${y}" x2="${x+50}" y2="${y}" stroke="${c}" stroke-width="5"/><text x="${x+62}" y="${y+7}" font-size="20" fill="${INK}">${t}</text>`);x+=w};
  if(used.has("h"))it(HTR,"HTR heater",260);if(used.has("p")||used.has("n"))it(TC,"T/C thermocouple (+ / −)",340);if(used.has("e"))it(EAR,"Earth",200)}

// one or two columns: the connector in the middle, each pin's wire leaving to its side (the drawing on a plate)
function svgWires(plug,cols,pins,zl,sub){
  const W=1500,ROW=54,Y0=190,R=Math.max(...cols.map(c=>c.length)),CX=W/2,one=cols.length===1,H=Y0+R*ROW+130,y=i=>Y0+i*ROW,o=[];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial, Helvetica, sans-serif">`);head(o,W,plug,sub);
  const cx=one?CX+250:CX,bx0=cx-(one?75:130),bx1=cx+(one?75:130),by0=y(0)-42,by1=y(R-1)+70;
  o.push(`<rect x="${bx0}" y="${by0}" width="${bx1-bx0}" height="${by1-by0}" rx="34" fill="#f4f4f6" stroke="${INK}" stroke-width="4"/><rect x="${bx0+10}" y="${by0+10}" width="${bx1-bx0-20}" height="${by1-by0-20}" rx="26" fill="none" stroke="${INK}" stroke-width="1.5"/>`);
  const pinX=[one?cx-20:cx-72,cx+72];
  cols.forEach((col,j)=>col.forEach((k,i)=>{const px=pinX[j];o.push(`<circle cx="${px}" cy="${y(i)}" r="11" fill="#fff" stroke="${INK}" stroke-width="3"/>`);
    o.push(`<text x="${j===0?px+20:px-20}" y="${y(i)+8}" text-anchor="${j===0?"start":"end"}" font-size="23" font-weight="700" fill="${INK}">${xe(k)}</text>`)}));
  cols.forEach((col,j)=>{const s=j===0?-1:1,pin=pinX[j],out=d=>cx+s*d;
    const P=i=>pins[col[i]]||null,zk=i=>{const p=P(i);return p&&p.r?(p.r==="e"&&!p.z?"e":p.z?String(p.z):null):null};
    // contiguous runs of one zone, then pairs inside them
    const RR=col.length;let i=0;while(i<RR){const k=zk(i);if(!k){i++;continue}let e=i;while(e+1<RR&&zk(e+1)===k)e++;
      let a=i;while(a<=e){const p=P(a),q=a<e?P(a+1):null;
        const line=(yy,c)=>o.push(`<line x1="${pin+s*11}" y1="${yy}" x2="${out(330)}" y2="${yy}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`);
        if(q&&p.r==="h"&&q.r==="h"){const h1=y(a),h2=y(a+1);line(h1,HTR);line(h2,HTR);const zx=out(330),pts=[[zx,h1]];
          for(let t=0;t<=6;t++)pts.push([0<t&&t<6?zx+(t%2?14:-14):zx,h1+8+(h2-h1-16)*t/6]);pts.push([zx,h2]);
          o.push(`<polyline points="${pts.map(v=>v[0].toFixed(1)+","+v[1].toFixed(1)).join(" ")}" fill="none" stroke="${HTR}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`);
          o.push(`<text x="${out(362)}" y="${(h1+h2)/2+8}" text-anchor="${s<0?"end":"start"}" font-size="22" font-weight="700" fill="${HTR}">HTR</text>`);a+=2;continue}
        if(q&&((p.r==="p"&&q.r==="n")||(p.r==="n"&&q.r==="p"))){const t1=y(a),t2=y(a+1),jx=out(345),jy=(t1+t2)/2;
          for(const [yy,r] of [[t1,p.r],[t2,q.r]]){o.push(`<polyline points="${pin+s*11},${yy} ${out(290)},${yy} ${jx},${jy}" fill="none" stroke="${TC}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`);
            o.push(`<text x="${out(235)}" y="${yy-9}" text-anchor="middle" font-size="24" font-weight="700" fill="${TC}">${r==="p"?"+":"−"}</text>`)}
          o.push(`<circle cx="${jx}" cy="${jy}" r="7" fill="${TC}"/><text x="${out(362)}" y="${jy+8}" text-anchor="${s<0?"end":"start"}" font-size="22" font-weight="700" fill="${TC}">T/C</text>`);a+=2;continue}
        // a pin on its own
        const [t,c]=ROLE[p.r]||["?",INK],yy=y(a);line(yy,c);o.push(`<circle cx="${out(330)}" cy="${yy}" r="6" fill="${c}"/>`);
        o.push(`<text x="${out(350)}" y="${yy+8}" text-anchor="${s<0?"end":"start"}" font-size="22" font-weight="700" fill="${c}">${t}</text>`);a++}
      // the zone's label
      const top=y(i),bot=y(e),mid=(top+bot)/2,lx=out(560);
      if(k!=="e"){const lab=zl(+k)||"";
        if(e-i>=2){const bxx=out(440);o.push(`<path d="M${bxx-s*14},${top-14} L${bxx},${top-14} L${bxx},${bot+14} L${bxx-s*14},${bot+14}" fill="none" stroke="${INK}" stroke-width="3"/>`);
          const bh=Math.min(124,bot-top+40);o.push(`<rect x="${lx-95}" y="${mid-bh/2}" width="190" height="${bh}" rx="16" fill="#fff" stroke="${INK}" stroke-width="3"/>`);
          o.push(lab?`<text x="${lx}" y="${mid-bh/2+40}" text-anchor="middle" font-size="24" font-weight="700" fill="${MUT}" letter-spacing="1">ZONE ${k}</text><text x="${lx}" y="${mid+bh/2-22}" text-anchor="middle" font-size="${lab.length>7?32:42}" font-weight="800" fill="${INK}">${xe(lab)}</text>`
            :`<text x="${lx}" y="${mid+12}" text-anchor="middle" font-size="34" font-weight="800" fill="${INK}">ZONE ${k}</text>`)}
        else{if(e>i){const bxx=out(440);o.push(`<path d="M${bxx-s*10},${top-8} L${bxx},${top-8} L${bxx},${bot+8} L${bxx-s*10},${bot+8}" fill="none" stroke="${INK}" stroke-width="2.5"/>`)}
          o.push(`<rect x="${lx-95}" y="${mid-22}" width="190" height="44" rx="12" fill="#fff" stroke="${INK}" stroke-width="2.5"/><text x="${lx}" y="${mid+9}" text-anchor="middle" font-size="24" font-weight="800" fill="${INK}">Z${k}${lab?` <tspan fill="${MUT}" font-weight="700">${xe(lab)}</tspan>`:""}</text>`)}}
      i=e+1}});
  key(o,W,H-48,pins);o.push(`</svg>`);return o.join("")}

// three or more columns: the connector's face, each pin tagged, and a table of the zones beside it
function svgFace(plug,cols,pins,zl,sub){
  const R=Math.max(...cols.map(c=>c.length)),ROW=54,Y0=200,CW=190,abc=plug.lay&&plug.lay.lb==="abc",bw=cols.length*CW+40,zs=[...new Set(Object.values(pins).filter(p=>p&&p.z).map(p=>p.z))].sort((a,b)=>a-b);
  const TW=620,W=Math.max(1500,bw+TW+160),bx0=(W-bw-TW-60)/2,tx0=bx0+bw+60,y=i=>Y0+i*ROW,H=Math.max(Y0+R*ROW+130,Y0+zs.length*46+190),o=[];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial, Helvetica, sans-serif">`);head(o,W,plug,sub);
  o.push(`<rect x="${bx0}" y="${y(0)-50}" width="${bw}" height="${R*ROW+60}" rx="30" fill="#f4f4f6" stroke="${INK}" stroke-width="4"/>`);
  cols.forEach((col,j)=>{const cx=bx0+40+j*CW;if(abc)o.push(`<text x="${cx+28}" y="${y(0)-62}" text-anchor="middle" font-size="24" font-weight="800" fill="${INK}">${String.fromCharCode(65+j)}</text>`);
    const off=(R-col.length)/2;col.forEach((k,i)=>{const p=pins[k],px=cx+28,yy=y(i+off);o.push(`<text x="${px-18}" y="${yy+7}" text-anchor="end" font-size="19" font-weight="700" fill="${INK}">${xe(k)}</text><circle cx="${px}" cy="${yy}" r="10" fill="#fff" stroke="${INK}" stroke-width="3"/>`);
      if(p&&p.r&&ROLE[p.r]){const [t,c]=ROLE[p.r],tag=(p.z?"Z"+p.z+" ":"")+(p.r==="h"?"HTR":p.r==="p"?"+":p.r==="n"?"−":"E");
        o.push(`<rect x="${px+18}" y="${yy-17}" width="${CW-66}" height="34" rx="9" fill="${c}"/><text x="${px+18+(CW-66)/2}" y="${yy+8}" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${xe(tag)}</text>`)}})});
  // the zones, with their pins
  const rows=zs.map(z=>{const of=r=>Object.keys(pins).filter(k=>pins[k]&&pins[k].z===z&&pins[k].r===r);return [z,zl(z)||"",of("h"),of("p"),of("n")]});
  const hasH=rows.some(r=>r[2].length),hasT=rows.some(r=>r[3].length||r[4].length),cs=[["Zone",90],["Label",150],...(hasH?[["Heater",150]]:[]),...(hasT?[["T/C +",110],["T/C −",110]]:[])];
  let x=tx0;const th=y(0)-50;o.push(`<rect x="${tx0}" y="${th}" width="${cs.reduce((a,c)=>a+c[1],0)}" height="44" rx="8" fill="${INK}"/>`);
  cs.forEach(([t,w])=>{o.push(`<text x="${x+12}" y="${th+29}" font-size="19" font-weight="700" fill="#fff">${t}</text>`);x+=w});
  rows.forEach((r,i)=>{const yy=th+44+i*46;x=tx0;if(i%2)o.push(`<rect x="${tx0}" y="${yy}" width="${cs.reduce((a,c)=>a+c[1],0)}" height="46" fill="#f4f4f6"/>`);
    const cells=[["Z"+r[0],INK],[r[1],INK],...(hasH?[[r[2].join(", "),HTR]]:[]),...(hasT?[[r[3].join(", "),TC],[r[4].join(", "),TC]]:[])];
    cells.forEach(([t,c],ci)=>{o.push(`<text x="${x+12}" y="${yy+30}" font-size="20" font-weight="${ci<2?800:700}" fill="${c}">${xe(t||"–")}</text>`);x+=cs[ci][1]})});
  key(o,W,H-48,pins);o.push(`</svg>`);return o.join("")}

// all of a mould's plugs on one sheet: two across (one if there's only one), each in its own frame
function wireSheet(m){const ps=plugsOf(m),zl=zlOf(m);if(!ps.length)return "";
  const svgs=ps.map(p=>{const q=shown(m,p);return wireSvg(q,zl,subOf(m,q))}),dims=svgs.map(t=>{const w=+(/width="([\d.]+)"/.exec(t)||[])[1],h=+(/height="([\d.]+)"/.exec(t)||[])[1];return [w,h]});
  if(ps.length===1)return svgs[0];
  const G=40,HEAD=130,cw=Math.max(...dims.map(d=>d[0])),cols=2,W=cols*cw+(cols+1)*G,o=[];let y=HEAD,parts=[];
  for(let i=0;i<ps.length;i+=cols){const row=dims.slice(i,i+cols),rh=Math.max(...row.map(d=>d[1]));
    row.forEach(([w,h],j)=>{const x=G+j*(cw+G);parts.push(`<rect x="${x-2}" y="${y-2}" width="${cw+4}" height="${rh+4}" rx="18" fill="#fff" stroke="#c9c9ce" stroke-width="3"/>`);
      parts.push(svgs[i+j].replace(/^<svg [^>]*>/,`<svg x="${x+(cw-w)/2}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`))});y+=rh+G}
  const H=y;o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial, Helvetica, sans-serif"><rect width="${W}" height="${H}" fill="#eef0f3"/>`);
  o.push(`<text x="${G}" y="76" font-size="46" font-weight="800" fill="${INK}">${xe(mlabel(m))} · plug wiring</text><text x="${W-G}" y="76" text-anchor="end" font-size="26" fill="${MUT}">${ps.length} plugs</text>`);
  o.push(parts.join(""),`</svg>`);return o.join("")}

// ---------- in the mould page's hot runner section
const zlOf=m=>{const zs=hrZones(m);return z=>((zs[z-1]||{}).label)||""};
const plugsOf=m=>(m.hr&&Array.isArray(m.hr.plugs))?m.hr.plugs:[];
// what's drawn: zones past the mould's own zone count (e.g. a 24-pin plug's last few on a 37-zone mould) are left off,
// so only what's connected shows. The pin set-up itself is kept as it is.
const nzOf=m=>hrZones(m).length;
function shown(m,p){const nz=nzOf(m);if(!nz)return p;const pins={};for(const [k,v] of Object.entries(p.pins||{}))if(!(v&&v.z&&v.z>nz))pins[k]=v;return {...p,pins}}
const subOf=(m,p)=>{const zs=[...new Set(Object.values(p.pins||{}).filter(x=>x&&x.z).map(x=>x.z))].sort((a,b)=>a-b),n=wireOrder(p.lay).length;
  return [mlabel(m),n+"-pin",zs.length?(zs.length===1?"zone "+zs[0]:`zones ${zs[0]}–${zs[zs.length-1]}`):""].filter(Boolean).join(" · ")};
// one picture of every plug (tap to zoom), then each plug's name to edit it
window.wireBlockHtml=function(m){const ps=plugsOf(m);
  return `<div class="field hrwire" style="margin:10px 0 0"><span class="label">Plug wiring</span>
    ${ps.length?`<div class="wrcard"><button type="button" class="wrpic" data-wrview="1" aria-label="Open the plug wiring large">${wireSheet(m)}</button>
      <div class="wrbtns"><b>${ps.length===1?"1 plug":ps.length+" plugs"} · tap to zoom</b><button type="button" class="linkish" data-wrpng="1">Save picture</button></div></div>
    <div class="wrlist">${ps.map((p,i)=>`<button type="button" class="wrli" data-wredit="${i}"><b>${xe(p.name||"Plug")}</b><span>${xe(subOf(m,shown(m,p)).split(" · ").slice(1).join(" · "))}</span><i>Edit</i></button>`).join("")}</div>`:""}
    <button type="button" class="btn ghost" data-wredit="new">+ Add plug wiring</button></div>`};

// editor (in place of the section while it's open)
let draft=null,dIdx=null;
const crKey=lay=>Array.isArray(lay.cr)&&lay.cr.length?lay.cr.join(","):"";
function presetOf(lay){const f=LAYS.find(l=>l[2]&&l[2].c===lay.c&&l[2].r===lay.r&&l[2].lb===lay.lb&&crKey(l[2])===crKey(lay));return f?f[0]:"custom"}
function editHtml(m){const p=draft,cols=wireCols(p.lay),pre=p.custom?"custom":presetOf(p.lay),nz=Math.max(hrZones(m).length,1);
  return `<div class="row"><span class="label" style="margin:0">${dIdx==="new"?"Add plug wiring":"Plug wiring"}</span></div>
    <div class="field"><label class="label" for="wr-name">Plug name</label><input id="wr-name" value="${xe(p.name||"")}" placeholder="e.g. T/C plug, Heater plug"></div>
    <div class="field"><span class="label">Pin layout</span><div class="seg wrlay" role="group" aria-label="Pin layout">${LAYS.map(([k,t])=>`<button type="button" data-wrlay="${k}" aria-pressed="${k===pre}">${t}</button>`).join("")}</div>
      ${pre==="custom"?`<div class="wrcust"><label>Columns <input id="wr-c" type="number" min="1" max="6" inputmode="numeric" value="${p.lay.c}"></label><label>Pins per column <input id="wr-r" inputmode="numeric" value="${crKey(p.lay)||p.lay.r}" title="One number, or each column's own, e.g. 9,7,9"></label>
        <label>Numbering <select id="wr-lb"><option value="num"${p.lay.lb!=="abc"?" selected":""}>1, 2, 3… down each column</option><option value="abc"${p.lay.lb==="abc"?" selected":""}>A1… B1… (lettered columns)</option></select></label></div>`:""}</div>
    <div class="field"><span class="label">Quick fill</span><div class="wrfill"><select id="wr-fill">${FILLS.map(([k,t])=>`<option value="${k}"${(isSq5(p.lay)?k==="sq5":pre==="pow25"?k==="pow25":false)?" selected":""}>${t}</option>`).join("")}</select>
      <label>first zone <input id="wr-z0" type="number" min="1" max="99" inputmode="numeric" value="1"></label><button type="button" class="btn ghost" data-wrfill="1">Fill</button></div>
      <div class="hint">Fills every pin; change any pin below after. This mould has ${nz} zone${nz===1?"":"s"}${hrZones(m).some(z=>z.label)?"; their labels are drawn in":""}.</div></div>
    <div class="field"><span class="label">Pins</span><div class="wrpins">${cols.map((col,j)=>`<div class="wrcol">${col.map(k=>{const v=(p.pins||{})[k]||{};
      return `<div class="wrpin" data-wrk="${xe(k)}"><b>${xe(k)}</b><input class="wr-z" type="number" min="1" max="99" inputmode="numeric" value="${v.z||""}" placeholder="zone" aria-label="Pin ${xe(k)} zone">
        <select class="wr-r" aria-label="Pin ${xe(k)} use"><option value="">–</option>${Object.entries(ROLE).map(([r,[t]])=>`<option value="${r}"${v.r===r?" selected":""}>${r==="e"?"Earth":t}</option>`).join("")}</select></div>`}).join("")}</div>`).join("")}</div></div>
    <div class="field"><span class="label">Preview</span>${offNote(m,p)}<div class="wrprev" id="wr-prev">${wireSvg(shown(m,p),zlOf(m),subOf(m,shown(m,p)))}</div></div>
    <div class="attbtns" style="margin:4px 0 0"><button type="button" class="btn" data-wrsave="1">Save</button><button type="button" class="btn ghost" data-wrcancel="1">Cancel</button>${dIdx!=="new"?`<button type="button" class="btn ghost danger" data-wrdel="1">Remove plug</button>`:""}</div>`}
function open(m,i){draft=i==="new"?{name:"",lay:{c:2,r:12,lb:"num"},pins:{}}:JSON.parse(JSON.stringify(plugsOf(m)[+i]||{}));dIdx=i;if(!draft.lay)draft.lay={c:2,r:12,lb:"num"};if(!draft.pins)draft.pins={};
  hrEdit={wire:i};const el=$("#h-hr");el.dataset.mode="edit";el.innerHTML=editHtml(m)}
function redraw(m,full){const el=$("#h-hr");if(full){const sy=window.scrollY;el.innerHTML=editHtml(m);window.scrollTo(0,sy);return}
  const pv=$("#wr-prev");if(pv){const q=shown(m,draft);pv.innerHTML=wireSvg(q,zlOf(m),subOf(m,q));const n=$("#wr-off");if(n)n.outerHTML=offNote(m,draft);else if(offNote(m,draft))pv.insertAdjacentHTML("beforebegin",offNote(m,draft))}}
// says which zones aren't drawn, and why
function offNote(m,p){const nz=nzOf(m),off=[...new Set(Object.values(p.pins||{}).filter(v=>v&&v.z&&nz&&v.z>nz).map(v=>v.z))].sort((a,b)=>a-b);
  return off.length?`<div class="hint" id="wr-off">Not drawn: zone${off.length===1?"":"s"} ${off.length>2?off[0]+"–"+off[off.length-1]:off.join(" and ")}, past this mould's ${nz} zones (add zones in its hot runner details to show them).</div>`:`<span id="wr-off" hidden></span>`}
function close(m){draft=null;dIdx=null;hrEdit=null;$("#h-hr").dataset.mode="";renderHistHr(m)}
async function save(m,list,msg){try{await db.collection("moulds").doc(m.id).update({"hr.plugs":list,updatedAt:new Date().toISOString()});toast(msg);close(m)}
  catch(err){toast("Couldn't save: "+((err&&err.message)||err))}}
// keeps only real pins (layout changes drop pins that no longer exist)
function tidy(p){const ok=new Set(wireOrder(p.lay)),pins={};for(const [k,v] of Object.entries(p.pins||{}))if(ok.has(k)&&v&&(v.r||v.z))pins[k]={z:v.z?+v.z:null,r:v.r||""};
  const cr=Array.isArray(p.lay.cr)&&p.lay.cr.length?p.lay.cr.map(n=>cl(n,1,40,1)).slice(0,6):null;
  return {name:String(p.name||"").trim()||"Plug",lay:{c:cr?cr.length:cl(p.lay.c,1,6,2),r:cr?Math.max(...cr):cl(p.lay.r,1,40,8),...(cr?{cr}:{}),lb:p.lay.lb==="abc"?"abc":"num"},pins}}

// a picture to keep, print or add to the info plate photos
async function png(svg,k){k=k||2;const img=new Image(),url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));
  await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=url});const c=document.createElement("canvas");c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);
  const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
  return await new Promise(r=>c.toBlob(r,"image/png"))}
// full screen: the drawing stays sharp at any zoom. Phones pinch; on a computer, the wheel or − / + (double-click: zoom in there)
function viewLarge(m){if(!plugsOf(m).length)return;const o=document.createElement("div");o.className="wrbig";let z=1;
  o.innerHTML=`<div class="wrbigin"><div class="wrzoom">${wireSheet(m)}</div></div><div class="wrbigbar"><span class="wrhint">Drag to move · Ctrl + wheel to zoom</span><button type="button" class="btn ghost" data-wrz="-1" aria-label="Zoom out">−</button><button type="button" class="btn ghost" data-wrz="0">Fit</button><button type="button" class="btn ghost" data-wrz="1" aria-label="Zoom in">+</button><button type="button" class="btn" data-wrpng="1">Save picture</button><button type="button" class="btn ghost" data-wrx="1">Close</button></div>`;
  // the phone's Back (swipe or button) closes it, like the photo viewer
  document.body.appendChild(o);document.documentElement.classList.add("lbopen");try{history.pushState({ml:"wrbig"},"")}catch(_){}
  const box=o.querySelector(".wrbigin"),zz=o.querySelector(".wrzoom");
  const zoom=(nz,cx,cy)=>{nz=Math.max(1,Math.min(6,nz));const r=box.getBoundingClientRect();cx=cx??r.left+r.width/2;cy=cy??r.top+r.height/2;
    const fx=(box.scrollLeft+cx-r.left)/(zz.offsetWidth||1),fy=(box.scrollTop+cy-r.top)/(zz.offsetHeight||1);z=nz;zz.style.width=(z*100)+"%";
    box.scrollLeft=fx*zz.offsetWidth-(cx-r.left);box.scrollTop=fy*zz.offsetHeight-(cy-r.top)};
  // mouse (a computer, or a phone on DeX): the wheel scrolls (Shift: sideways), Ctrl + wheel zooms, dragging moves the picture
  box.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom(z*Math.exp(-Math.sign(e.deltaY)*Math.min(Math.abs(e.deltaY),100)/250),e.clientX,e.clientY)},{passive:false});
  let drag=null;
  box.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"||e.button!==0)return;e.preventDefault();drag={x:e.clientX,y:e.clientY,l:box.scrollLeft,t:box.scrollTop,moved:false};box.classList.add("dragging");try{box.setPointerCapture(e.pointerId)}catch(_){}});
  box.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>3)drag.moved=true;box.scrollLeft=drag.l-dx;box.scrollTop=drag.t-dy});
  const endDrag=()=>{if(drag){drag=null;box.classList.remove("dragging")}};box.addEventListener("pointerup",endDrag);box.addEventListener("pointercancel",endDrag);
  box.addEventListener("dblclick",e=>{e.preventDefault();zoom(z>1.5?1:3,e.clientX,e.clientY)});
  const shut=fromBack=>{if(!o.isConnected)return;o.remove();document.removeEventListener("keydown",key);window.wireBigClose=null;
      if(!document.querySelector(".wrbig"))document.documentElement.classList.remove("lbopen");
      // closed with a button: take its history step back out too
      if(fromBack!==true){try{if(history.state&&history.state.ml==="wrbig"){skipPop++;history.back()}}catch(_){}}},
    key=e=>{if(e.key==="Escape")shut()};document.addEventListener("keydown",key);window.wireBigClose=shut;
  o.addEventListener("click",async e=>{const b=e.target.closest("[data-wrz]");if(b){const d=+b.dataset.wrz;zoom(d?z*(d>0?1.5:1/1.5):1);return}
    if(e.target.closest("[data-wrpng]")){await savePng(m);return}if(e.target.closest("[data-wrx]")||e.target===o)shut()})}
// the picture: every plug, sharp enough to zoom into (up to 3× the drawing, kept within what phones can make)
async function savePng(m){if(!plugsOf(m).length)return;try{const svg=wireSheet(m),w=+(/width="([\d.]+)"/.exec(svg)||[])[1]||1500,h=+(/height="([\d.]+)"/.exec(svg)||[])[1]||1000;
  const k=Math.max(1,Math.min(3,9000/w,9000/h,Math.sqrt(60e6/(w*h)))),b=await png(svg,k),a=document.createElement("a");
  a.href=URL.createObjectURL(b);a.download=`${mlabel(m)} - plug wiring.png`.replace(/[\\/:*?"<>|]/g,"-");document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
  catch(e){toast("Couldn't make the picture")}}

const el=$("#h-hr");
el.addEventListener("click",async e=>{const m=moulds.find(x=>x.id===current);if(!m)return;const t=e.target;
  const ed=t.closest("[data-wredit]");if(ed){e.stopPropagation();open(m,ed.dataset.wredit);return}
  if(t.closest("[data-wrview]")){viewLarge(m);return}
  if(t.closest("[data-wrpng]")){savePng(m);return}
  if(!draft)return;
  const ly=t.closest("[data-wrlay]");if(ly){const f=LAYS.find(l=>l[0]===ly.dataset.wrlay);if(f[2]){draft.lay={...f[2]};draft.custom=false}else draft.custom=true;
    redraw(m,true);if(!f[2]){const c=$("#wr-c");if(c)c.focus()}return}
  if(t.closest("[data-wrfill]")){wireFill(draft,$("#wr-fill").value,$("#wr-z0").value);redraw(m,true);return}
  if(t.closest("[data-wrcancel]")){close(m);return}
  if(t.closest("[data-wrdel]")){if(!confirm2(t.closest("[data-wrdel]")))return;const l=plugsOf(m).slice();l.splice(+dIdx,1);await save(m,l,"Plug wiring removed");return}
  if(t.closest("[data-wrsave]")){const l=plugsOf(m).slice(),p=tidy(draft);if(dIdx==="new")l.push(p);else l[+dIdx]=p;await save(m,l,"Plug wiring saved")}},true);
// a second tap confirms removing (no pop-up)
function confirm2(b){if(b.dataset.armed){return true}b.dataset.armed="1";b.textContent="Tap again to remove";setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent="Remove plug"}},3000);return false}
el.addEventListener("input",e=>{if(!draft)return;const m=moulds.find(x=>x.id===current);if(!m)return;const t=e.target;
  if(t.id==="wr-name"){draft.name=t.value;redraw(m);return}
  if(t.id==="wr-r"&&/,/.test(t.value)){const cr=t.value.split(",").map(x=>+x.trim()).filter(x=>x>=1).map(x=>cl(x,1,40,1)).slice(0,6);if(!cr.length)return;
    draft.lay={...draft.lay,cr,c:cr.length,r:Math.max(...cr)};clearTimeout(redraw.t);redraw.t=setTimeout(()=>{redraw(m,true);const n=$("#wr-r");if(n){n.focus();const L=n.value.length;try{n.setSelectionRange(L,L)}catch(_){}}},700);return}
  if(t.id==="wr-c"||t.id==="wr-r"){const v=+t.value;if(!(v>=1))return;const nl={...draft.lay,[t.id==="wr-c"?"c":"r"]:t.id==="wr-c"?cl(v,1,6,2):cl(v,1,40,8)};delete nl.cr;draft.lay=nl;
    clearTimeout(redraw.t);redraw.t=setTimeout(()=>{redraw(m,true);const n=$("#"+t.id);if(n){n.focus();const L=n.value.length;try{n.setSelectionRange(L,L)}catch(_){}}},500);return}
  const row=t.closest("[data-wrk]");if(row){const k=row.dataset.wrk,v=draft.pins[k]||(draft.pins[k]={});
    if(t.classList.contains("wr-z"))v.z=t.value?cl(t.value,1,99,null):null;if(t.classList.contains("wr-r"))v.r=t.value;
    clearTimeout(redraw.p);redraw.p=setTimeout(()=>redraw(m),200)}},true);
el.addEventListener("change",e=>{if(!draft)return;const m=moulds.find(x=>x.id===current);if(!m)return;
  if(e.target.id==="wr-lb"){draft.lay={...draft.lay,lb:e.target.value};redraw(m,true);return}
  const row=e.target.closest("[data-wrk]");if(row&&e.target.classList.contains("wr-r")){const v=draft.pins[row.dataset.wrk]||(draft.pins[row.dataset.wrk]={});v.r=e.target.value;redraw(m)}},true);

window.MouldWiring={wireSvg,wireFill,wireCols,tidy};
})();
