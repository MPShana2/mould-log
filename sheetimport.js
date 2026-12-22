// GT Hub: import work orders from a spreadsheet (Excel .xlsx, CSV, or rows pasted from Excel). Loaded only when used.
// Reads the sheet here in the browser (no outside service), matches its columns to work order fields, shows what will be made,
// and adds only new work orders: a number already in GT Hub (or repeated in the sheet) is skipped, nothing is overwritten.
(function(){
const FIELDS=[["wo","Work order no.",/^(w\.?\s*o\.?|w\/o|wo\s*(no|num|number|#)|work\s*order|job\s*(no|num|number|#)|job$)/i],
  ["mould","Mould / job",/mould|mold|tool|machine|part|job\s*name|asset/i],
  ["desc","Description",/desc|detail|task|work\s*(done|required)|comment|note|issue|fault|reason/i],
  ["start","Date started",/start|open|raised|received|created|date\s*in|^date$/i],
  ["end","Date finished",/finish|complet|end|closed|done|date\s*out/i],
  ["status","Status",/status|state|stage/i],
  ["type","Job type",/type|category|kind/i],
  ["order","Client order no.",/\bp\.?o\.?\b|purchase|order\s*(no|num|number|#)|client\s*ref/i]];
let st=null; // {rows:[[...]], head:index, map:{field:col}, sheets, defType, file}
const box=()=>$("#wi-box");
const norm=s=>String(s??"").toLowerCase().replace(/[^a-z0-9]/g,"");

// ---------- reading files
async function readFile(f){const name=f.name.toLowerCase();
  if(/\.xlsx$|\.xlsm$/.test(name))return readXlsx(await f.arrayBuffer());
  if(/\.xls$/.test(name))throw new Error("That's an old-style .xls file. In Excel, use File › Save As › Excel Workbook (.xlsx) or CSV, then import that.");
  return [{name:f.name,rows:parseDelim(await f.text())}]}
function parseDelim(t){t=String(t).replace(/^\ufeff/,"");const first=t.split(/\r?\n/)[0]||"",d=first.includes("\t")?"\t":(first.split(";").length>first.split(",").length?";":",");
  const rows=[];let row=[],cell="",q=false;
  for(let i=0;i<t.length;i++){const c=t[i];
    if(q){if(c==='"'){if(t[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c;continue}
    if(c==='"'&&cell===""){q=true;continue}
    if(c===d){row.push(cell);cell="";continue}
    if(c==="\n"||c==="\r"){if(c==="\r"&&t[i+1]==="\n")i++;row.push(cell);rows.push(row);row=[];cell="";continue}
    cell+=c}
  if(cell!==""||row.length){row.push(cell);rows.push(row)}
  return rows.filter(r=>r.some(x=>String(x).trim()))}
// .xlsx is a zip of XML files: find the sheets, unpack them with the browser's own inflate, read the cells
async function readXlsx(buf){const u=new Uint8Array(buf),dv=new DataView(buf);let e=-1;
  for(let i=u.length-22;i>=Math.max(0,u.length-65600);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw new Error("This doesn't look like an Excel file");
  const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const files={};
  for(let k=0;k<n;k++){if(dv.getUint32(p,true)!==0x02014b50)break;const meth=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
    const nm=new TextDecoder().decode(u.subarray(p+46,p+46+nl));files[nm]={meth,cs,lo};p+=46+nl+el+cl}
  const get=async nm=>{const f=files[nm];if(!f)return null;const ln=dv.getUint16(f.lo+26,true),le=dv.getUint16(f.lo+28,true),s=f.lo+30+ln+le,data=u.subarray(s,s+f.cs);
    if(f.meth===0)return new TextDecoder().decode(data);
    return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text()};
  const X=t=>new DOMParser().parseFromString(t,"application/xml"),tags=(d,t)=>[...d.getElementsByTagNameNS("*",t)];
  const shared=[];{const t=await get("xl/sharedStrings.xml");if(t)tags(X(t),"si").forEach(si=>shared.push(tags(si,"t").map(x=>x.textContent).join("")))}
  const wb=X(await get("xl/workbook.xml")),rels=X((await get("xl/_rels/workbook.xml.rels"))||"<r/>"),rel={};
  tags(rels,"Relationship").forEach(r=>rel[r.getAttribute("Id")]=r.getAttribute("Target"));
  const out=[];for(const sh of tags(wb,"sheet")){const rid=sh.getAttribute("r:id")||sh.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id");
    let tg=rel[rid]||"";tg=tg.replace(/^\/?xl\//,"").replace(/^\//,"");const t=await get("xl/"+tg);if(!t)continue;
    const rows=[];for(const r of tags(X(t),"row")){const row=[];for(const c of tags(r,"c")){const ref=c.getAttribute("r")||"",col=ref.replace(/\d+/g,"");
        const ci=col?[...col].reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0)-1:row.length,ty=c.getAttribute("t"),v=tags(c,"v")[0];
        let val=ty==="s"?shared[+(v&&v.textContent)]??"":ty==="inlineStr"?tags(c,"t").map(x=>x.textContent).join(""):v?v.textContent:"";
        while(row.length<ci)row.push("");row[ci]=val}
      if(row.some(x=>String(x).trim()))rows.push(row)}
    out.push({name:sh.getAttribute("name")||"Sheet",rows})}
  if(!out.length)throw new Error("No sheets with anything in them");return out}

// ---------- understanding the sheet
function findHead(rows){for(let i=0;i<Math.min(rows.length,12);i++)if(rows[i].some(c=>FIELDS[0][2].test(String(c).trim())))return i;return -1}
function guessMap(rows,head){const H=head>=0?rows[head].map(c=>String(c).trim()):[],map={},used=new Set();
  for(const [k,,re] of FIELDS){const i=H.findIndex((h,j)=>!used.has(j)&&h&&re.test(h)&&!(k!=="wo"&&FIELDS[0][2].test(h)));if(i>=0){map[k]=i;used.add(i)}}
  if(map.wo==null){const w=Math.max(...rows.map(r=>r.length));for(let j=0;j<w;j++){if(used.has(j))continue;const v=rows.slice(head+1,head+20).map(r=>String(r[j]??"").trim()).filter(Boolean);
    if(v.length&&v.filter(x=>/^#?[A-Z]{0,3}\d{2,}[-\d]*$/i.test(x)).length>=v.length*.7){map.wo=j;break}}}
  return map}
// dates: Excel day numbers, 16/12/2026 (Australian order), 2026-12-16, "16 Dec 2026"
function parseDay(v){const s=String(v??"").trim();if(!s)return "";
  if(/^\d{4,5}(\.\d+)?$/.test(s)&&+s>20000&&+s<80000){const d=new Date(Date.UTC(1899,11,30)+Math.floor(+s)*864e5);return d.toISOString().slice(0,10)}
  let m=/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(s);if(m)return ok(+m[1],+m[2],+m[3]);
  m=/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/.exec(s);if(m)return ok(+m[3]<100?2000+ +m[3]:+m[3],+m[2],+m[1]);
  const d=new Date(s);return isNaN(d)?null:ok(d.getFullYear(),d.getMonth()+1,d.getDate());
  function ok(y,mo,da){if(mo<1||mo>12||da<1||da>31||y<1980||y>2100)return null;return `${y}-${String(mo).padStart(2,"0")}-${String(da).padStart(2,"0")}`}}
function parseStatus(v,end){const s=String(v??"").toLowerCase();
  if(/cancel|void|scrap/.test(s))return "Cancelled";if(/hold|wait|parts/.test(s))return "On hold";if(/complet|done|finish|closed|invoic/.test(s))return "Complete";
  if(/progress|start|open|active|current|wip/.test(s))return "In progress";if(/pend|not\s*start|todo|to do|new|quote/.test(s))return "Pending";
  return end?"Complete":"Pending"}
function parseType(v,def){const s=norm(v);return JOBTYPES.find(t=>norm(t)===s)||JOBTYPES.find(t=>s&&norm(t).startsWith(s.slice(0,4)))||def}
// Finding the mould in a cell (which may be just the mould's name, or a mould name plus a description, spelled however):
//  sure   - one of the mould's names (or other names, maker's number) appears whole in the text
//  guess  - most of the words/numbers in one of its names appear, and clearly more than for any other mould
// Nothing else is guessed, and a mould is never made: the row's mould is left to pick in the preview (or set later).
const STOP=new Set(["mould","mold","tool","the","and","of","for","new","full","gen","mk"]);
const words=s=>String(s??"").toLowerCase().replace(/(\d)[-/](\d)/g,"$1 $2").split(/[^a-z0-9]+/).filter(w=>w&&(w.length>1||/\d/.test(w))&&!STOP.has(w));
let mIdx=null;
let wOwn=null; // word -> how many moulds have it in a name
function mouldIndex(){if(mIdx)return mIdx;mIdx=moulds.map(m=>({m,names:[mlabel(m),m.name,m.number,m.mouldNo,...(m.aliases||[]),...(m.wasNames||[])].filter(Boolean).map(n=>({k:norm(n),w:words(n)})).filter(n=>n.k.length>=3)}));
  wOwn=new Map();for(const e of mIdx)for(const w of new Set(e.names.flatMap(n=>n.w)))wOwn.set(w,(wOwn.get(w)||0)+1);return mIdx}
// a word only one mould has, long enough to mean something ("geohex", "brace", "2606619")
const rare=w=>wOwn.get(w)===1&&(/\d/.test(w)?w.length>=3:w.length>=4);
function mouldGuess(v){const k=norm(v),tw=new Set(words(v));if(!k)return null;
  // whole names found in the text: the longest wins (so "Biax 145 Full Pod Gen 2" beats "Biax 145 Full Pod")
  let best=null;for(const e of mouldIndex())for(const n of e.names)if(k.includes(n.k)&&(!best||n.k.length>best.len))best={m:e.m,len:n.k.length};
  if(best&&!mouldIndex().some(e=>e.m!==best.m&&e.names.some(n=>n.k.length===best.len&&k.includes(n.k))))return {m:best.m,sure:true};
  // otherwise words in common: numbers count double (145, 215, 2606619 say more than "pod")
  const sc=mouldIndex().map(e=>({m:e.m,s:Math.max(0,...e.names.map(n=>{if(!n.w.length)return 0;let got=0,all=0;let uniq=false;for(const w of n.w){const wt=/\d/.test(w)?2:1;all+=wt;if(tw.has(w)){got+=wt;if(rare(w))uniq=true}}return Math.max(got>=2?got/all:0,uniq?.7:0)}))})).sort((a,b)=>b.s-a.s);
  return sc[0]&&sc[0].s>=.6&&sc[0].s-((sc[1]||{}).s||0)>=.2?{m:sc[0].m,sure:false}:null}

function plan(){const {rows,head,map}=st,have=new Set(logs.map(l=>normWo(l.wo)).filter(Boolean)),seen=new Set(),out=[];
  const cell=(r,k)=>map[k]==null?"":String(r[map[k]]??"").trim(),both=map.mould!=null&&map.mould===map.desc;
  rows.slice(head+1).forEach((r,ri)=>{const raw=cell(r,"wo").replace(/^#/,"").toUpperCase();if(!raw&&!r.some(x=>String(x).trim()))return;
    const w=normWo(raw),endRaw=cell(r,"end"),startRaw=cell(r,"start"),end=parseDay(endRaw),start=parseDay(startRaw),mn=cell(r,"mould");
    const g=mouldGuess(mn),pick=st.pick[ri],m=pick!==undefined?moulds.find(q=>q.id===pick)||null:g&&g.m;
    const how=pick!==undefined?(pick?"picked":"none"):g?(g.sure?"sure":"guess"):mn?"none":"empty";
    // the mould's own name when one is chosen; with no mould, a mould-only column's text is kept as the job's name (not a combined one)
    const x={ri,how,cellText:mn,wo:raw,mouldName:m?mlabel(m):(both?"":mn),mouldId:m?m.id:"",matched:!!m,desc:cell(r,"desc"),start:start||today(),noStart:!start,badStart:start===null,end:end||"",badEnd:end===null,
      status:parseStatus(cell(r,"status"),end),type:parseType(cell(r,"type"),st.defType),order:cell(r,"order")};
    if(x.end&&x.end<x.start)x.start=x.end;
    x.skip=!raw?"No work order number":have.has(w)?"Already in GT Hub":seen.has(w)?"Repeated in the sheet":"";if(!x.skip)seen.add(w);out.push(x)});
  return out}

// ---------- the page
function render(){const b=box();if(!st){b.innerHTML=`
    <p class="small" style="margin:0">Add many work orders at once from an Excel sheet. The sheet needs a column of work order numbers; it can also have the mould, description (or one column with both), start and finish dates, status, job type and client order no. Work order numbers already in GT Hub are skipped, so nothing is overwritten.</p>
    <div class="attbtns" style="margin:0"><label class="btn" for="wi-file">Choose Excel or CSV file</label><input id="wi-file" class="vh" type="file" accept=".xlsx,.xlsm,.csv,.tsv,.txt,.xls,text/csv"><button type="button" class="btn ghost" data-wipaste="1">Paste rows from Excel</button></div>
    <div id="wi-pastebox" hidden class="stackcol"><textarea id="wi-paste" rows="6" placeholder="In Excel, select the rows (with their heading row) and copy, then paste here"></textarea><div><button type="button" class="btn" data-wiread="1">Read pasted rows</button></div></div>`;return}
  const p=plan(),add=p.filter(x=>!x.skip),cols=Math.max(...st.rows.map(r=>r.length)),H=st.head>=0?st.rows[st.head]:[];
  const colName=j=>{const L=j<26?String.fromCharCode(65+j):"C"+(j+1),h=String(H[j]??"").trim();return h?`${L}: ${h}`:`Column ${L}`};
  const nSure=add.filter(x=>x.how==="sure"||x.how==="picked").length,nGuess=add.filter(x=>x.how==="guess").length,nNone=add.filter(x=>!x.mouldId).length;
  const opts=moulds.slice().sort((a,b)=>mlabel(a).localeCompare(mlabel(b),undefined,{numeric:true}));
  b.innerHTML=`<div class="row" style="margin:0"><b>${esc(st.file)}</b><button type="button" class="linkish" data-wiagain="1">Use a different file</button></div>
    ${st.sheets.length>1?`<div class="field" style="margin:0"><label class="label" for="wi-sheet">Sheet</label><select id="wi-sheet">${st.sheets.map((s,i)=>`<option value="${i}"${i===st.si?" selected":""}>${esc(s.name)} (${s.rows.length} rows)</option>`).join("")}</select></div>`:""}
    <div class="field" style="margin:0"><span class="label">Which column is which</span><div class="wimap">${FIELDS.map(([k,t])=>`<label><span>${t}${k==="wo"?" *":""}</span><select data-wimap="${k}"><option value="">—</option>${Array.from({length:cols},(_,j)=>`<option value="${j}"${st.map[k]===j?" selected":""}>${esc(colName(j))}</option>`).join("")}</select></label>`).join("")}
      <label><span>Job type when the sheet has none</span><select id="wi-deftype">${JOBTYPES.map(t=>`<option${t===st.defType?" selected":""}>${esc(t)}</option>`).join("")}</select></label></div>
      <div class="hint">Mould and Description can be the same column: GT Hub looks for one of your moulds' names in the text and keeps the whole text as the description. Dates are read as day/month/year. A row with no start date starts today; a row with a finish date and no status is marked Complete, otherwise Pending.</div></div>
    ${st.map.wo==null?`<div class="hint" style="color:var(--bad,#c62828)">Pick the column with the work order numbers.</div>`:`
    <div class="small"><b>${add.length}</b> new work order${add.length===1?"":"s"} to add${p.length-add.length?` · ${p.length-add.length} skipped`:""}.
      Moulds: <b>${nSure}</b> found${nGuess?` · <b class="wiguess">${nGuess}</b> best guess${nGuess===1?"":"es"} to check (used unless you change them)`:""}${nNone?` · <b>${nNone}</b> not set`:""}. Change any row's mould below. GT Hub never makes a new mould here: a row with no mould goes under “Mould not set yet” for you to set later.</div>
    ${nGuess?`<div class="attbtns" style="margin:0"><button type="button" class="btn ghost" data-winoall="1">Leave the guesses unset</button></div>`:""}
    <div class="witable"><table><thead><tr><th>WO</th><th>Mould</th><th>Description</th><th>Started</th><th>Finished</th><th>Status</th><th>Type</th><th></th></tr></thead><tbody>
      ${p.slice(0,300).map(x=>`<tr class="${x.skip?"skip":""}"><td class="mono">${esc(x.wo||"–")}</td><td class="wim ${x.how}">${x.skip?esc(x.mouldName||"–"):`<select data-wirow="${x.ri}" aria-label="Mould for ${esc(x.wo)}"><option value="">— not set —</option>${opts.map(m=>`<option value="${esc(m.id)}"${m.id===x.mouldId?" selected":""}>${esc(mlabel(m))}</option>`).join("")}</select>${x.how==="guess"?`<small class="wiguess">best guess</small>`:x.how==="none"&&x.cellText&&!(st.map.mould===st.map.desc)?`<small>“${esc(x.cellText)}” not found</small>`:""}`}</td><td>${esc(x.desc||"")}</td>
        <td>${x.badStart?`<span class="warn">?</span> `:""}${esc(fmtDate(x.start))}${x.noStart&&!x.skip?` <small>today</small>`:""}</td><td>${x.badEnd?`<span class="warn">?</span>`:esc(x.end?fmtDate(x.end):"")}</td><td>${esc(x.status)}</td><td>${esc(x.type)}</td><td><small>${esc(x.skip)}</small></td></tr>`).join("")}
      </tbody></table>${p.length>300?`<div class="small">…and ${p.length-300} more rows</div>`:""}</div>
    <div class="attbtns" style="margin:0"><button type="button" class="btn" data-wigo="1"${add.length?"":" disabled"}>Add ${add.length} work order${add.length===1?"":"s"}</button></div>`}`}
function load(sheets,file){const si=sheets.findIndex(s=>findHead(s.rows)>=0),i=si<0?0:si,rows=sheets[i].rows,head=findHead(rows);
  st={sheets,si:i,file,rows,head,map:bothCol(guessMap(rows,head)),pick:{},defType:(st&&st.defType)||"Misc."};mIdx=null;render()}
// a sheet with only one of mould / description: that column is both (a mould name is looked for in the text)
const bothCol=m=>{if(m.mould==null&&m.desc!=null)m.mould=m.desc;else if(m.desc==null&&m.mould!=null)m.desc=m.mould;return m};
async function go(btn){const add=plan().filter(x=>!x.skip);if(!add.length)return;btn.disabled=true;let n=0;
  const now=new Date().toISOString();
  try{for(const x of add){
      await db.collection("logs").add({wo:x.wo,status:x.status,mouldId:x.mouldId,mouldName:x.mouldName,extraMouldIds:[],extraMouldNames:[],date:x.start,dateCompleted:x.end,due:"",
        type:x.type,description:x.desc,orderNo:x.order,createdAt:now,updatedAt:now,importedFrom:"spreadsheet"});
      n++;if(n%5===0)btn.textContent=`Adding… ${n} of ${add.length}`}
    toast(`Added ${n} work order${n===1?"":"s"}`);st=null;render();$("#wi-box").insertAdjacentHTML("afterbegin",`<div class="small" style="color:var(--ok,#2e7d32)"><b>Added ${n} work order${n===1?"":"s"}.</b> They're in All work orders${add.some(x=>!x.mouldId)?"; ones without a mould in GT Hub are under “Mould not set yet” on the Dashboard":""}.</div>`)}
  catch(e){toast(`Stopped after ${n}: `+((e&&e.message)||e));btn.disabled=false;btn.textContent=`Add the rest`;render()}}

const b0=box();
b0.addEventListener("change",async e=>{const t=e.target;
  if(t.id==="wi-file"){const f=t.files[0];t.value="";if(!f)return;try{load(await readFile(f),f.name)}catch(err){toast((err&&err.message)||"Couldn't read that file")}return}
  if(t.id==="wi-sheet"){const s=st.sheets[+t.value];st.si=+t.value;st.rows=s.rows;st.head=findHead(s.rows);st.map=bothCol(guessMap(s.rows,st.head));st.pick={};render();return}
  if(t.dataset.wirow!=null){st.pick[+t.dataset.wirow]=t.value;render();return}
  if(t.id==="wi-deftype"){st.defType=t.value;render();return}
  // a column belongs to one field, except mould and description, which can share one (a combined "mould and job" column)
  if(t.dataset.wimap){const k=t.dataset.wimap;if(t.value==="")delete st.map[k];else{const j=+t.value,pair=["mould","desc"];
    for(const q in st.map)if(st.map[q]===j&&!(pair.includes(q)&&pair.includes(k)))delete st.map[q];st.map[k]=j}st.pick={};render()}});
b0.addEventListener("click",e=>{const t=e.target;
  if(t.closest("[data-wipaste]")){const p=$("#wi-pastebox");p.hidden=!p.hidden;if(!p.hidden)$("#wi-paste").focus();return}
  if(t.closest("[data-wiread]")){const rows=parseDelim($("#wi-paste").value);if(!rows.length){toast("Paste some rows first");return}load([{name:"Pasted rows",rows}],"Pasted rows");return}
  if(t.closest("[data-wiagain]")){st=null;render();return}
  if(t.closest("[data-wiokall]")||t.closest("[data-winoall]")){const ok=!!t.closest("[data-wiokall]");for(const x of plan())if(x.how==="guess")st.pick[x.ri]=ok?x.mouldId:"";render();return}
  const g=t.closest("[data-wigo]");if(g)go(g)});
window.sheetImportOpen=()=>{st=null;mIdx=null;render()};
window.SheetImport={parseDelim,parseDay,parseStatus,findHead,guessMap,readXlsx,mouldGuess};
})();
