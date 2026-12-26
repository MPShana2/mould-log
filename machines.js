// ---- Machines: a service guide for each toolroom machine (steps, checklist, schedule and 3D model) ----
// The guides live in machines/<id>/ and run in a frame on the Machine page, so their names and styles stay apart from
// the app's. This file has the list of machines, opens the frame, and does the guides' saving.
// Stored in "machinelog", one document each: {machine, kind:"steps"|"routine"|"services", key, data, updatedAt}
// To add a machine: put its folder in machines/, add it to MACHINES here, and add its files to SHELL in sw.js.
const MACHINES=[
  {id:"hafco-mill",name:"Hafco turret mill",note:"BM series, exact model to be confirmed"},
  {id:"proth-grinder",name:"Proth surface grinder",note:"PSGS-3060AH, model to be confirmed"},
  {id:"strathclyde-edm",name:"Strathclyde EDM",note:"STH 70-50"},
  {id:"js-540-grinder",name:"Jones & Shipman 540 grinder",note:"Surface grinder, spindle type to be confirmed"},
  {id:"jakobsen-grinder",name:"Jakobsen surface grinder",note:"Model to be confirmed, looks like an SJ24"},
  {id:"toolmaster-lathe",name:"Toolmaster lathe",note:"Model to be confirmed"},
  {id:"enforcer-reach-truck",name:"Enforcer reach truck",note:"RTBMJE16-08PBVS, hired. Operator guide",tally:"Guide"}
];
let machLog=[],machState="wait",machCur=null; // wait: still loading · ready · off: the database refused it
const machSubs=new Set();
function machNow(id){if(id)machCur=id;return machCur} // which machine is open, for the page history
const machById=id=>MACHINES.find(m=>m.id===id);
const machRecs=(id,kind)=>machLog.filter(x=>x.machine===id&&x.kind===kind);
function machStart(){
  unsubs.push(db.collection("machinelog").onSnapshot(s=>{machLog=s.docs.map(d=>({id:d.id,...d.data()}));machState="ready";loaded.mach=true;machChanged()},
    // refused or failed: only the guides are affected. You stay signed in, and the weekly backup still runs without them
    e=>{loaded.mach=true;machState="off";console.warn("machinelog",e);machChanged()}));
}
function machStop(){machLog=[];machState="wait";machChanged()}
function machChanged(){machSubs.forEach(f=>f());renderMach()}
function machBackup(out){if(machState!=="ready")return;out.collections.machinelog={};machLog.forEach(({id,...d})=>out.collections.machinelog[id]=d)}
function machImport(cols){if(machState!=="ready")return []; // (never over records that haven't loaded)
  return Object.entries(cols.machinelog||{}).filter(([id])=>!machLog.some(x=>x.id===id)).map(([id,d])=>["machinelog",id,d])}
// Only what changed is written, so a tick on one device and a note on another (say, with no signal) both survive.
// A cleared measurement is stored as "", because fields left out of a merge stay as they were.
function machDiff(old,d){if(!old)return d;const out={},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  for(const k in d){if(k==="vals"){const v={},o=old.vals||{};for(const n in {...o,...d.vals})if((o[n]||"")!==(d.vals[n]||""))v[n]=d.vals[n]||"";if(Object.keys(v).length)out.vals=v}
    else if(!same(old[k],d[k]))out[k]=d[k]}
  return out}
// What a guide can use from its frame. Data is copied on the way in: the database only takes the app's own plain objects.
window.machineHub=id=>({
  theme:document.documentElement.dataset.theme||"",
  back:()=>navBackBtn(),
  save:(name,text)=>saveFile(name,new Blob([text],{type:"text/csv"})),
  db:async()=>{
    if(machState==="wait")await new Promise(r=>{const f=()=>{if(machState!=="wait"){machSubs.delete(f);r()}};machSubs.add(f)});
    if(machState!=="ready")return null;
    return {
      collection:kind=>({onSnapshot(f){const go=()=>{if(machState==="ready")f({metadata:{},docs:machRecs(id,kind).map(x=>({id:x.key,data:()=>x.data||{}}))})};machSubs.add(go);go()}}),
      doc:path=>{const i=path.indexOf("/"),kind=path.slice(0,i),key=path.slice(i+1),ref=db.collection("machinelog").doc(id+"~"+kind+"~"+key);
        return {set:d=>ref.set({machine:id,kind,key,data:machDiff((machRecs(id,kind).find(x=>x.key===key)||{}).data,JSON.parse(JSON.stringify(d))),updatedAt:new Date().toISOString()},{merge:true}),delete:()=>ref.delete()}}
    }}
});
// ---- The list ----
const machInfo={}; // each guide's own steps and schedule, read from its data.js
function machLoad(m){return machInfo[m.id]||(machInfo[m.id]=new Promise((res,rej)=>{const sc=document.createElement("script");sc.src=`machines/${m.id}/data.js`;
  sc.onload=()=>res(m.d=MACHINE_DATA[m.id]);sc.onerror=()=>{delete machInfo[m.id];sc.remove();rej(new Error("not loaded"))};document.head.appendChild(sc)}))}
function machDue(m){const rec=Object.fromEntries(machRecs(m.id,"routine").map(x=>[x.key,x.data||{}])),t=today(),late=[];let next="",none=0,n=0;
  for(const g of m.d.ROUTINE)for(const r of g[3]){if(!g[2])continue;n++;const last=(rec[r[0]]||{}).last;if(!last){none++;continue}
    const [y,mo,d]=last.split("-").map(Number),x=new Date(y,mo-1,d+g[2]),due=`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`;
    if(due<=t)late.push([due,r[1]]);else if(!next||due<next)next=due}
  return {late:late.sort((a,b)=>a[0]<b[0]?-1:1),next,none,n}}
const machDay=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString("en-AU",{day:"numeric",month:"short",year:"numeric"})};
function renderMach(){const el=$("#machlist");if(!el||$("#v-mach").hidden)return;
  el.innerHTML=MACHINES.map(m=>{
    if(!m.d)return `<button type="button" class="machrow" data-mach="${esc(m.id)}"><b>${esc(m.name)}</b><small>${esc(m.note)}</small></button>`;
    const done=machRecs(m.id,"steps").filter(x=>x.data&&x.data.done).length,tot=m.d.STEPS.length,u=machDue(m),past=machRecs(m.id,"services").map(x=>(x.data||{}).finished||"").sort().pop();
    const due=machState!=="ready"?`<span>${machState==="off"?"Records are kept on this device only for now":"Loading records…"}</span>`
      :u.late.length?`<span class="late">${u.late.length} job${u.late.length===1?"":"s"} due: ${esc(u.late.slice(0,3).map(x=>x[1]).join(", "))}${u.late.length>3?"…":""}</span>`
      :u.none===u.n?`<span>No jobs with a due date logged yet</span>`:`<span>Next job due ${esc(machDay(u.next))}</span>`;
    return `<button type="button" class="machrow" data-mach="${esc(m.id)}"><b>${esc(m.name)}</b><small>${esc(m.note)}</small>
      <span class="machbar"><i style="width:${done/tot*100}%"></i></span><span>${esc(m.tally||"Full service")}: ${done} of ${tot} steps done${past?` · last filed ${esc(machDay(past))}`:""}</span>${due}</button>`}).join("");
  MACHINES.filter(m=>!m.d).forEach(m=>machLoad(m).then(renderMach,()=>{}))}
$("#machlist").addEventListener("click",e=>{const b=e.target.closest("[data-mach]");if(!b)return;
  if(appStale){toast("GT Hub has a new version. Tap Reload at the top, then open the guide.");return}
  machCur=b.dataset.mach;goTab("machine")});
// ---- The guide's page: a fresh frame each time, so the phone's Back button still belongs to GT Hub ----
function machClose(){const f=$("#machbox iframe");if(!f)return;try{f.contentWindow.flush()}catch(e){}f.remove();machSubs.clear();document.documentElement.classList.remove("machopen")}
function machShow(view){ // called after every page change
  if(view==="mach"){machClose();renderMach();return}
  if(view!=="machine"){machClose();return}
  if($("#machbox iframe"))return;
  const m=machById(machCur)||MACHINES[0],f=document.createElement("iframe");machCur=m.id;
  document.documentElement.style.setProperty("--tab-h",$("nav.tabs").offsetHeight+"px");document.documentElement.classList.add("machopen");
  f.title=m.name+" service guide";f.src=`machines/${m.id}/index.html`;$("#machbox").replaceChildren(f)}
window.addEventListener("resize",()=>{if($("#machbox iframe"))document.documentElement.style.setProperty("--tab-h",$("nav.tabs").offsetHeight+"px")});
