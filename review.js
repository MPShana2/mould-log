// ---- Review: a look back over any stretch of dates (a year in review, last month…) ----
// Every figure is counted here, from the jobs, updates and hours already loaded. Your own AI (More › AI) can then write it
// up in words from those figures and your updates. This file only reads: it has no database or Drive calls at all, and a
// write-up is kept on this device only.
//
// What counts as work in the range, for each job (a sub-job counts on its own): an update or hours dated in it, or it was
// finished or started in it. A general job that only holds sub-jobs isn't counted again itself.
const rvDay=s=>/^\d{4}-\d{2}-\d{2}/.test(String(s||""))?String(s).slice(0,10):"";
const rvPl=(n,w,p)=>`${n.toLocaleString(LOC)} ${n===1?w:(p||w+"s")}`;
const rvMonths=(a,b)=>{const out=[];let [y,m]=a.split("-").map(Number);const e=b.slice(0,7);for(let i=0;i<600;i++){const k=`${y}-${String(m).padStart(2,"0")}`;if(k>e)break;out.push(k);if(++m>12){m=1;y++}}return out};
const rvMonName=(k,long)=>new Date(k+"-01T00:00:00").toLocaleDateString(LOC,long?{month:"long",year:"numeric"}:{month:"short"});
// An hours entry: the job it was logged to, the moulds it was for, and whether it was shared between several
function rvHourOf(h){const l=hrLog(h);if(!l)return {l:null,id:null,ids:[]};
  let id=h.mouldId||null;if(!id&&h.sub!=null&&h.sub!==""){const hit=Object.entries(l.subs||{}).find(([,s])=>s&&String(s.no)===String(h.sub));if(hit)id=hit[0]}
  if(id&&!hasMould(l,id))id=null;
  if(id&&groupOf(l,id)&&!jobIds(l).includes(id))return {l,id:groupOf(l,id),ids:[id]}; // logged to one mould of a group
  if(id){const mem=joinedOf(l,id),lead=moulds.find(m=>m.id===id);return {l,id,ids:mem.length&&isGen(lead)?[id]:[id,...mem],also:mem.length&&isGen(lead)?mem:[]}}
  const tabs=tabIdsFor(l.mouldId,l.extraMouldIds);
  return l.mouldId?{l,id:l.mouldId,ids:tabs.includes(l.mouldId)?tabs:[l.mouldId]}:{l,id:null,ids:[]}}
function rvStats(from,to){
  const inR=d=>{d=rvDay(d);return !!d&&d>=from&&d<=to},jobs=new Map(),tools=new Map();
  const tool=id=>{let t=tools.get(id);if(!t){const m=moulds.find(x=>x.id===id);tools.set(id,t={id,name:mName(id),gen:isGen(m),jobs:new Map(),days:new Set(),hours:0,shared:0,ups:0})}return t};
  const jobOf=(l,id)=>{const k=l.id+"|"+(id||"");let j=jobs.get(k);if(!j){const sm=id?subMeta(l,id):{type:l.type,status:l.status,date:l.date,dateCompleted:l.dateCompleted,description:""};
      jobs.set(k,j={l,id,sub:sm.no||null,ref:(l.wo||"–")+(sm.no?"-"+sm.no:""),type:sm.type||l.type||"Not set",status:sm.status||"Complete",start:rvDay(sm.date),end:rvDay(sm.dateCompleted),desc:String(sm.description||(sm.no?"":l.description)||"").trim(),
        ids:id?[id,...joinedOf(l,id)]:[],ups:[],hours:0,days:new Set()})}return j};
  // updates
  const touched=new Set();let photos=0;
  for(const l of logs){const tabs=tabIdsFor(l.mouldId,l.extraMouldIds);
    for(const id of l.mouldId?jobIds(l):[null]){const ups=updClean((id?pmVal(l,id):l).updates).filter(u=>inR(u.date)),sm=id?subMeta(l,id):l,hold=tabs.length&&!tabs.includes(id); // hold: a general job that holds sub-jobs
      if(ups.length){const j=jobOf(l,id);j.ups=ups;ups.forEach(u=>{j.days.add(u.date);photos+=(u.files||[]).length});touched.add(j);continue}
      if(hold||!id)continue;
      const fin=isDone(sm.status),d0=rvDay(sm.date);
      if(sm.status==="Cancelled")continue;
      if(fin&&inR(sm.dateCompleted)){touched.add(jobOf(l,id));continue}
      // started in the range. Not if it hasn't begun, and not if the "start" is only the day it was imported
      if(inR(d0)&&sm.status!=="Pending"&&!(fin&&!rvDay(sm.dateCompleted)&&l.createdAt&&dayOf(l.createdAt)===d0))touched.add(jobOf(l,id))}}
  // hours
  let hours=0,lost=0;const byTech=new Map(),hMon=new Map(),hDays=new Set();
  for(const h of hoursList){if(!inR(h.date))continue;const n=Number(h.hours)||0,x=rvHourOf(h),d=rvDay(h.date);hours+=n;hDays.add(d);
    byTech.set(h.tech||"No name",(byTech.get(h.tech||"No name")||0)+n);hMon.set(d.slice(0,7),(hMon.get(d.slice(0,7))||0)+n);
    if(!x.l){lost+=n;continue}
    const j=jobOf(x.l,x.id);j.hours+=n;j.days.add(d);touched.add(j);
    if(x.ids.length===1)tool(x.ids[0]).hours+=n;else x.ids.forEach(id=>tool(id).shared+=n);
    (x.also||[]).forEach(id=>tool(id).shared+=n)}
  // updates written on a mould's own page count for that mould
  const mUps=[];for(const m of moulds)for(const u of updClean(m.updates||[]))if(inR(u.date)){mUps.push({m,u});photos+=(u.files||[]).length;const t=tool(m.id);t.ups++;t.days.add(u.date)}
  const list=[...touched],days=new Set(hDays);mUps.forEach(x=>days.add(x.u.date));
  for(const j of list){j.days.forEach(d=>days.add(d));j.fin=j.status==="Complete"&&inR(j.end);
    j.ids.forEach(id=>{const t=tool(id);t.jobs.set(j.ref+"|"+j.l.id,j);t.ups+=j.ups.length;j.days.forEach(d=>t.days.add(d))})}
  const types=new Map();list.forEach(j=>types.set(j.type,(types.get(j.type)||0)+1));
  const fMon=new Map();list.filter(j=>j.fin).forEach(j=>fMon.set(j.end.slice(0,7),(fMon.get(j.end.slice(0,7))||0)+1));
  // left out: dated in the range but with nothing to say when the work was done (imported lists of numbers)
  const ids=new Set(list.map(j=>j.l.id)),skipped=logs.filter(l=>!ids.has(l.id)&&(inR(l.date)||inR(l.dateCompleted))&&l.status!=="Pending"&&l.status!=="Cancelled");
  const firstH=hoursList.reduce((a,h)=>{const d=rvDay(h.date);return d&&(!a||d<a)?d:a},"");
  const all=[...tools.values()].map(t=>({...t,jobs:[...t.jobs.values()].sort((a,b)=>String(b.start).localeCompare(String(a.start))||String(b.ref).localeCompare(String(a.ref),undefined,{numeric:true}))}));
  const span=list.filter(j=>j.fin&&j.start&&j.end>=j.start).map(j=>Math.round((new Date(j.end)-new Date(j.start))/864e5)+1).sort((a,b)=>a-b);
  return {from,to,jobs:list,done:list.filter(j=>j.fin).length,open:list.filter(j=>!isDone(j.status)).length,tools:all.filter(t=>!t.gen&&t.jobs.length),gens:all.filter(t=>t.gen&&t.jobs.length),noted:all.filter(t=>!t.jobs.length).sort((a,b)=>a.name.localeCompare(b.name)),hours,lost,byTech:[...byTech].sort((a,b)=>b[1]-a[1]),
    hMon,fMon,months:rvMonths(from,to),days:days.size,ups:list.reduce((a,j)=>a+j.ups.length,0)+mUps.length,mUps,photos,types:[...types].sort((a,b)=>b[1]-a[1]),skipped,firstH,
    span:span.length?span[Math.floor((span.length-1)/2)]:null}}

// ---- The page ----
let rvCur=null,rvSort="jobs",rvOpen=new Set(),rvMore={t:false,g:false},rvRun=null,rvTimer=null;
const rvVal=(t,k)=>k==="hours"?t.hours+t.shared:k==="days"?t.days.size:t.jobs.length;
const rvRank=(a,b)=>rvVal(b,rvSort)-rvVal(a,rvSort)||rvVal(b,"jobs")-rvVal(a,"jobs")||rvVal(b,"hours")-rvVal(a,"hours")||a.name.localeCompare(b.name);
const rvHrsTxt=t=>t.hours&&t.shared?`${fmtH(t.hours)} + ${fmtH(t.shared)} shared`:t.shared?`${fmtH(t.shared)} shared`:t.hours?fmtH(t.hours):"";
function rvPresets(){const t=today(),y=+t.slice(0,4),out=[];
  let first=y;for(const l of logs){const d=rvDay(l.dateCompleted)||"";if(l.mouldId&&d&&+d.slice(0,4)>2000)first=Math.min(first,+d.slice(0,4))}
  const mon=n=>{const d=new Date(y,+t.slice(5,7)-1+n,1),e=new Date(y,+t.slice(5,7)+n,0);return [isoDay(d),isoDay(e)]};
  out.push({v:"y"+y,t:`${y} so far`,r:[`${y}-01-01`,t]});for(let i=y-1;i>=first;i--)out.push({v:"y"+i,t:String(i),r:[`${i}-01-01`,`${i}-12-31`]});
  const a=mon(0),b=mon(-1);out.push({v:"m0",t:rvMonName(a[0].slice(0,7),true),r:[a[0],t]},{v:"m1",t:rvMonName(b[0].slice(0,7),true),r:b},{v:"12m",t:"Last 12 months",r:[dayAdd(dayAdd(t,-365),1),t]},{v:"c",t:"Pick dates…",r:null});return out}
function rvTitle(){const s=$("#rv-period"),o=s.selectedOptions[0];if(!rvCur)return "";return s.value!=="c"&&o?o.textContent:`${fmtDate(rvCur.from)} – ${fmtDate(rvCur.to)}`}
function rvShow(){const s=$("#rv-period");
  if(!loaded.l||!loaded.m||!loaded.hours){$("#rv-body").innerHTML=`<div class="empty small">Loading…</div>`;clearTimeout(rvTimer);rvTimer=setTimeout(()=>{if(!$("#v-review").hidden)rvShow()},400);return}
  const was=s.value,ps=rvPresets();s.innerHTML=ps.map(p=>`<option value="${p.v}">${esc(p.t)}</option>`).join("");
  // in January and February the year to look back on is last year
  s.value=was&&ps.some(p=>p.v===was)?was:"y"+(+today().slice(5,7)<=2&&ps.some(p=>p.v==="y"+(+today().slice(0,4)-1))?+today().slice(0,4)-1:+today().slice(0,4));
  rvPeriod()}
function rvPeriod(){const s=$("#rv-period"),p=rvPresets().find(x=>x.v===s.value),c=s.value==="c";$("#rv-dates").hidden=!c;
  if(c){if(!$("#rv-from").value||!$("#rv-to").value){const r=rvCur?[rvCur.from,rvCur.to]:[today().slice(0,4)+"-01-01",today()];$("#rv-from").value=r[0];$("#rv-to").value=r[1]}
    let a=$("#rv-from").value,b=$("#rv-to").value;if(a>b)[a,b]=[b,a];rvRender(a,b)}
  else if(p)rvRender(p.r[0],p.r[1])}
// new data arrived (another device, or the rest of it loading): counted again if the page is open
function rvData(){if($("#v-review").hidden||!rvCur)return;clearTimeout(rvTimer);rvTimer=setTimeout(()=>{if(!$("#v-review").hidden&&rvCur)rvRender(rvCur.from,rvCur.to)},400)}
function rvBars(title,rows,fmt,note){const max=Math.max(...rows.map(r=>r.v||0),0);if(!max)return "";
  return `<div class="rvch"><span class="label" style="margin:0">${esc(title)}</span>${note?`<small>${esc(note)}</small>`:""}<div class="rvcols" role="img" aria-label="${esc(title+": "+rows.filter(r=>r.v).map(r=>`${r.full} ${fmt(r.v)}`).join(", "))}">${rows.map(r=>`<div class="rvcol" title="${esc(`${r.full}: ${r.none?"not recorded":fmt(r.v||0)}`)}"><div class="rvplot"><b>${r.v?esc(fmt(r.v)):""}</b><i style="height:${r.v?`max(2px,calc((100% - 16px)*${(r.v/max).toFixed(4)}))`:0}"></i></div><span>${esc(r.k)}</span></div>`).join("")}</div></div>`}
function rvHoriz(rows,fmt){const max=Math.max(...rows.map(r=>r[1]),0);return `<div class="rvh">${rows.map(([k,v])=>`<div><span>${esc(k)}</span><i><u style="width:${max?Math.max(1,v/max*100):0}%"></u></i><b>${esc(fmt(v))}</b></div>`).join("")}</div>`}
function rvRow(t,max){const v=rvVal(t,rvSort),op=rvOpen.has(t.id),bits=[rvPl(t.jobs.length,"job"),t.days.size?rvPl(t.days.size,"day"):"",rvHrsTxt(t)].filter(Boolean);
  return `<div class="rvrow"><button type="button" class="rvtop" data-rvtool="${esc(t.id)}" aria-expanded="${op}"><span class="rvn">${esc(t.name)}</span><b class="mono">${esc(rvSort==="hours"?(v?fmtH(v):"–"):v.toLocaleString(LOC))}</b><i class="rvb"><u style="width:${max&&v?Math.max(1,v/max*100):0}%"></u></i><small>${esc(bits.join(" · "))}</small></button>${op?rvJobs(t):""}</div>`}
function rvJobs(t){return `<div class="rvjobs">${t.jobs.map(j=>`<button type="button" data-rvjob="${esc(j.l.id)}"${j.sub?` data-rvsub="${esc(j.id)}"`:""}><b class="mono">#${esc(j.ref)}</b><span>${esc(j.desc||j.type)}<small>${esc([j.desc?j.type:"",j.end&&j.end!==j.start?`${fmtDate(j.start)} – ${fmtDate(j.end)}`:j.start?fmtDate(j.start):"",isDone(j.status)?"":j.status,j.ups.length?rvPl(j.ups.length,"update"):"",j.hours?fmtH(j.hours)+(j.ids.length>1?" (all its moulds)":""):""].filter(Boolean).join(" · "))}</small></span></button>`).join("")}
    <button type="button" class="linkish" data-rvhist="${esc(t.id)}">Open ${esc(t.name)}'s history</button></div>`}
function rvTools(list,key,head,note,extra){if(!list.length)return "";const l=list.slice().sort(rvRank),max=Math.max(...l.map(t=>rvVal(t,rvSort)),0),n=rvMore[key]?l.length:12;
  return `<div class="panel stackcol rvtools"><div class="rvhead"><span class="label" style="margin:0">${esc(head)}</span><small>${esc(note)}</small></div><div>${l.slice(0,n).map(t=>rvRow(t,max)).join("")}</div>${l.length>12?`<button type="button" class="linkish" data-rvmore="${key}">${rvMore[key]?"Show fewer":`Show all ${l.length}`}</button>`:""}${extra||""}</div>`}
function rvRender(from,to){
  const same=rvCur&&rvCur.from===from&&rvCur.to===to;if(!same){rvOpen.clear();rvMore={t:false,g:false}}
  const s=rvCur=rvStats(from,to),el=$("#rv-body");
  if(!s.jobs.length&&!s.ups){el.innerHTML=`<div class="empty small">Nothing recorded between ${esc(fmtDate(from))} and ${esc(fmtDate(to))}.</div>`;$("#rv-pdf").disabled=true;rvAi();return}
  $("#rv-pdf").disabled=false;
  const late=s.hours&&s.firstH>from,tile=(k,v,n)=>`<div><span>${esc(k)}</span><b>${esc(v)}</b>${n?`<small>${esc(n)}</small>`:""}</div>`,ms=s.months,long=ms.length>24;
  const grp=long?[...new Set(ms.map(m=>m.slice(0,4)))]:ms,sum=(map,k)=>[...map].filter(([m])=>m.startsWith(k)).reduce((a,[,v])=>a+v,0);
  const rows=(map,first)=>grp.map(k=>({k:long?k:(ms.length>12?rvMonName(k).slice(0,1):rvMonName(k)),full:long?k:rvMonName(k,true),v:sum(map,k),none:first&&k<first.slice(0,k.length)}));
  el.innerHTML=`<div class="rvtiles">${tile("Jobs worked on",s.jobs.length.toLocaleString(LOC),`${s.done} finished${s.open?` · ${s.open} still open`:""}`)}${tile("Moulds worked on",String(s.tools.length),s.noted.length?`and ${s.noted.length} with only a note`:"")}${tile("Hours logged",s.hours?fmtH(s.hours):"None",late?`Logging started ${fmtDate(s.firstH)}`:"")}${tile("Days recorded",String(s.days),"With an update or hours")}${tile("Updates written",s.ups.toLocaleString(LOC),s.photos?`with ${rvPl(s.photos,"photo")}`:"")}${s.span!=null?tile("Typical job length",rvPl(s.span,"day"),"Start to finish. Half took longer"):""}</div>
    <div class="panel stackcol" id="rv-ai"></div>
    ${rvTools(s.tools,"t","Moulds worked on","Tap one for its jobs",s.noted.length?`<p class="rvnote" style="margin:0">Only a note on the mould's page, no job: ${s.noted.map(t=>`<button type="button" class="linkish" data-rvhist="${esc(t.id)}">${esc(t.name)}</button>`).join(", ")}</p>`:"")}
    ${rvTools(s.gens,"g","General and client jobs","")}
    ${ms.length>1?`<div class="panel stackcol rvmon">${rvBars("Jobs finished",rows(s.fMon),v=>String(v))}${rvBars("Hours",rows(s.hMon,s.firstH),v=>String(Math.round(v)),late?`None logged before ${fmtDate(s.firstH)}`:"")}</div>`:""}
    <div class="rvtwo"><div class="panel stackcol"><span class="label" style="margin:0">Job types</span>${rvHoriz(s.types,v=>String(v))}</div>
    ${s.byTech.length?`<div class="panel stackcol"><span class="label" style="margin:0">Hours by person</span>${rvHoriz(s.byTech,fmtH)}</div>`:""}</div>
    <details class="panel rvhow"><summary>How this is counted</summary><ul class="small">
      <li>A job counts if it has an update or hours dated in this period, or was started or finished in it. Each sub-job counts as its own job.</li>
      <li>A group job (like a weekly service) counts once for every mould in it. Its hours can't be split between them, so they show as shared.</li>
      <li>Days are the dates with an update or hours on them.</li>
      ${late?`<li>Hours only go back to ${esc(fmtDate(s.firstH))}, so they don't cover all of this period.</li>`:""}
      ${s.skipped.length?`<li>${esc(rvPl(s.skipped.length,"job"))} dated in this period ${s.skipped.length===1?"was":"were"} left out: no mould, or no finish date, and no updates or hours to say when the work was done. Imported lists of work order numbers look like this.</li>`:""}
      ${s.lost?`<li>${esc(fmtH(s.lost))} are logged to work orders that aren't in GT Hub. They're in the total but not under a mould.</li>`:""}</ul></details>`;
  rvAi()}

// ---- The write-up, by your own AI ----
const rvStore={all(){try{return JSON.parse(localStorage.getItem("gt_review")||"{}")||{}}catch(e){return {}}},get(k){return this.all()[k]||null},
  set(k,v){const a=this.all();if(v)a[k]=v;else delete a[k];const ks=Object.keys(a).sort((x,y)=>String(a[y].at).localeCompare(String(a[x].at)));ks.slice(8).forEach(x=>delete a[x]);try{localStorage.setItem("gt_review",JSON.stringify(a))}catch(e){}}};
const rvKey=()=>rvCur?rvCur.from+"_"+rvCur.to:"";
// The figures the AI is given, and the only ones it may use
function rvFacts(s){const top=s.tools.slice().sort((a,b)=>b.jobs.length-a.jobs.length||rvVal(b,"hours")-rvVal(a,"hours")).slice(0,12),byH=[...s.tools,...s.gens].filter(t=>t.hours+t.shared).sort((a,b)=>rvVal(b,"hours")-rvVal(a,"hours")).slice(0,10);
  const num=n=>String(Math.round(n*100)/100);
  return [`Period: ${fmtDate(s.from)} to ${fmtDate(s.to)}`,`Jobs worked on: ${s.jobs.length} (${s.done} finished, ${s.open} still open)`,`Moulds worked on: ${s.tools.length}`,`Updates written: ${s.ups}`,`Days with work recorded: ${s.days}`,
    s.hours?`Hours logged: ${num(s.hours)}${s.firstH>s.from?` (hours were only logged from ${fmtDate(s.firstH)}, so they don't cover the whole period)`:""}`:"Hours: none logged",
    `Job types: ${s.types.map(([k,v])=>`${k} ${v}`).join(", ")}`,`Moulds with the most jobs: ${top.map(t=>`${t.name} (${t.jobs.length})`).join("; ")}`,
    byH.length?`Most hours: ${byH.map(t=>`${t.name} (${num(t.hours+t.shared)}${t.shared?", some shared":""})`).join("; ")}`:""].filter(Boolean).join("\n")}
// The records, oldest first, in pieces small enough for the model's memory (about 4 characters a token, 16K by default)
function rvRecords(s,max){const items=[];
  for(const j of s.jobs){const head=`#${j.ref} ${j.ids.map(mName).join(" + ")||"no mould"} · ${j.type}${j.desc?" · "+j.desc.replace(/\s+/g," ").slice(0,200):""}`;
    if(j.ups.some(u=>u.text)){for(const u of j.ups)if(u.text)items.push({d:u.date,head,t:`[${fmtDate(u.date)}] ${u.text.replace(/\n{2,}/g,"\n").slice(0,1800)}`});}
    else{const v=j.id?pmVal(j.l,j.id):j.l,t=[v.faults&&"Found: "+v.faults,v.work&&"Done: "+v.work].filter(Boolean).join("\n").slice(0,1800);if(t||j.desc)items.push({d:j.end||j.start||s.from,head,t:`[${fmtDate(j.end||j.start)}] ${t||"(no details written)"}`})}
    if(!isDone(j.status))items.push({d:s.to,head,t:`(still ${j.status.toLowerCase()} at the time of writing)`})}
  for(const {m,u} of s.mUps)if(u.text)items.push({d:u.date,head:`${mlabel(m)} (note on the mould)`,t:`[${fmtDate(u.date)}] ${u.text.slice(0,1800)}`});
  items.sort((a,b)=>a.d.localeCompare(b.d)||a.head.localeCompare(b.head));
  const out=[];let cur=null;for(const it of items){let add=(cur&&cur.head===it.head?"":`\n${it.head}\n`)+it.t+"\n";if(!cur||cur.text.length+add.length>max){cur={text:"",a:it.d,b:it.d,head:""};out.push(cur);add=`\n${it.head}\n${it.t}\n`}cur.text+=add;cur.b=it.d;cur.head=it.head}
  return out}
const RV_BASE=`You help a toolmaker look back over their work maintaining plastic injection moulds. Use only what is in the records you're given. Never add, assume or guess. Keep work order numbers (like #2573-2), mould names, part names and measurements exactly as written. Australian spelling.`;
const RV_PART=RV_BASE+`
Pick out what matters from this stretch of records. Write at most 14 lines, each starting with "- " and the work order number it came from. Choose the bigger repairs and rebuilds, faults and how they were fixed, faults that came back, modifications, and anything left unfinished. Skip routine cleaning unless it turned something up. One short sentence a line. No totals, no introduction.`;
const RV_FINAL=RV_BASE+`
Write a review of the period in plain, direct language, from the figures and the notes.
Use exactly these headings, each on its own line:
### Overview
### Main jobs
### Problems that kept coming back
### Still to do
Rules:
- Overview: 2 or 3 sentences. Use the figures exactly as given. Don't work out any new numbers, percentages or averages.
- Main jobs: 5 to 8 lines starting with "- ". Name the mould, what was done, and the work order number.
- Problems that kept coming back: up to 5 lines starting with "- ", only faults that appear in the records more than once, with their work order numbers. If there are none, write "Nothing stood out."
- Still to do: up to 5 lines starting with "- ", only work the records say is unfinished. If a later note shows it was finished, leave it out. If there is none, write "Nothing recorded."
- No other headings, no closing remarks, no praise.`;
async function rvAsk(sys,user,max,on){const c=AI.get(),r=rvRun;
  const body={model:c.model||undefined,messages:[{role:"system",content:sys},{role:"user",content:user+(c.think?"":"\n\n/no_think")}],temperature:0.3,top_p:0.9,max_tokens:c.think?max+8000:max,stream:true};
  const res=await aiFetch("/chat/completions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:r.ac.signal,timeout:240000},c);
  let text="";
  if(!/event-stream/i.test(res.headers.get("content-type")||"")){const j=await res.json();text=((j.choices||[])[0]||{}).message?.content||""}
  else{const rd=res.body.getReader(),dec=new TextDecoder();let buf="",last=Date.now(),hung=false;const idle=setInterval(()=>{if(Date.now()-last>120000){hung=true;rd.cancel().catch(()=>{})}},3000),stop=()=>rd.cancel().catch(()=>{});r.ac.signal.addEventListener("abort",stop);
    try{for(;;){const {value,done}=await rd.read();if(done)break;last=Date.now();buf+=dec.decode(value,{stream:true});let i;
        while((i=buf.indexOf("\n"))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!line.startsWith("data:"))continue;const d=line.slice(5).trim();if(!d||d==="[DONE]")continue;let j;try{j=JSON.parse(d)}catch(e){continue}
          if(j.error)throw {code:"http",message:String(j.error.message||j.error)};const t=(((j.choices||[])[0]||{}).delta||{}).content;if(t){text+=t;if(on)on(rvClean(text))}}}}
    finally{clearInterval(idle);r.ac.signal.removeEventListener("abort",stop)}
    if(hung)throw {code:"net",message:"The AI stopped answering."}}
  if(r.ac.signal.aborted)throw {code:"stopped",message:"Stopped"};
  text=rvClean(text);if(!text)throw {message:"The AI didn't send back any text. Try again."};return text}
const rvClean=t=>t.replace(/<think>[\s\S]*?(<\/think>|$)/gi,"").replace(/^[\s\S]*<\/think>/i,"").replace(/```[a-z]*\n?/gi,"").trim();
async function rvWrite(){if(rvRun||!rvCur)return;if(!aiOn()){goPage("ai");return}
  const s=rvCur,key=rvKey(),run=rvRun={ac:new AbortController(),t0:Date.now(),msg:"Getting your records ready…",text:""},tick=setInterval(rvLive,1000);rvAi();
  try{const think=!!AI.get().think,parts=rvRecords(s,think?20000:30000);if(!parts.length)throw {message:"There are no updates in this period to write from."};
    let notes="";
    if(parts.length===1)notes=parts[0].text;
    else for(let i=0;i<parts.length;i++){const p=parts[i],a=rvMonName(p.a.slice(0,7),true),b=rvMonName(p.b.slice(0,7),true);run.msg=`Reading ${a===b?a:`${a} to ${b}`} (part ${i+1} of ${parts.length})…`;rvLive();
      notes+=`\n${a===b?a:`${a} to ${b}`}:\n`+(await rvAsk(RV_PART,"Records:\n"+p.text,900))+"\n"}
    run.msg="Writing it up…";rvLive();
    const text=await rvAsk(RV_FINAL,`Figures (counted by the app):\n${rvFacts(s)}\n\n${parts.length===1?"Records":"Notes from the records, oldest first"}:\n${notes.slice(0,think?24000:36000)}`,1500,t=>{run.text=t;rvLive()});
    rvStore.set(key,{text,at:new Date().toISOString(),model:AI.get().model||"",jobs:s.jobs.length,ups:s.ups,hours:s.hours})}
  catch(e){const m=(e&&e.message)||"Something went wrong";run.err=e&&e.code==="stopped"?"":/context|tokens to keep/i.test(m)?"That was too long for the model's memory. In LM Studio, load the model with a context length of 16,384 or more, then try again.":m}
  finally{clearInterval(tick);rvRun=null;rvAi(run.err)}}
function rvLive(){const r=rvRun,el=$("#rv-ai");if(!r||!el)return;const st=el.querySelector(".small"),pre=el.querySelector(".aistream"),n=Math.round((Date.now()-r.t0)/1000);if(st)st.textContent=`${r.msg} ${n} s`;if(pre){pre.hidden=!r.text;if(pre.textContent!==r.text){pre.textContent=r.text;pre.scrollTop=pre.scrollHeight}}}
// What it wrote, checked: a work order number that isn't in this period, or a count that isn't one of the figures, is marked
function rvChecked(text,s){const refs=new Map();s.jobs.forEach(j=>{refs.set(j.ref.toUpperCase(),j);if(!refs.has(String(j.l.wo).toUpperCase()))refs.set(String(j.l.wo).toUpperCase(),{l:j.l,sub:null})});
  const ok=new Set();const add=n=>{ok.add(String(Math.round(n*100)/100));ok.add(String(Math.round(n)))};[s.jobs.length,s.done,s.open,s.tools.length,s.gens.length,s.ups,s.photos,s.days,s.hours].forEach(add);[...s.tools,...s.gens].forEach(t=>{add(t.jobs.length);add(t.hours);add(t.shared);add(t.hours+t.shared);add(t.days.size);add(t.ups)});s.types.forEach(([,v])=>add(v));s.byTech.forEach(([,v])=>add(v));[...s.hMon.values(),...s.fMon.values()].forEach(add);s.jobs.forEach(j=>{add(j.hours);add(j.ups.length)});
  let bad=0;const html=esc(text).replace(/(?<!&)#(T?\d+(?:-\d+)?)/gi,(m,r)=>{const j=refs.get(r.toUpperCase());if(j)return `<button type="button" class="rvref" data-rvjob="${esc(j.l.id)}"${j.sub?` data-rvsub="${esc(j.id)}"`:""}>#${r}</button>`;bad++;return `<span class="rvbad" title="Not one of the jobs in this period">#${r} ?</span>`})
    .replace(/(\d[\d,]*(?:\.\d+)?)(\s+(?:(?:logged|total|separate|different|finished|completed)\s+)?(?:jobs?|work orders|moulds|tools|hours|updates|photos))\b/gi,(m,n,w)=>{if(ok.has(String(Number(n.replace(/,/g,"")))))return m;bad++;return `<span class="rvbad" title="Not one of GT Hub's figures. It may be from an update; check it">${n}${w} ?</span>`});
  const out=[];let ul=false;for(const raw of html.split("\n")){const ln=raw.replace(/\*\*/g,"").trim();if(!ln)continue;const li=/^[-•*]\s+/.test(ln),h=/^#{1,4}\s+/.test(ln);if(ul&&!li){out.push("</ul>");ul=false}
    if(h)out.push(`<h4>${ln.replace(/^#+\s+/,"")}</h4>`);else if(li){if(!ul){out.push("<ul>");ul=true}out.push(`<li>${ln.replace(/^[-•*]\s+/,"")}</li>`)}else out.push(`<p>${ln}</p>`)}
  if(ul)out.push("</ul>");return {html:out.join(""),bad}}
function rvAi(err){const el=$("#rv-ai");if(!el||!rvCur)return;const s=rvCur,w=rvStore.get(rvKey());
  if(rvRun){el.innerHTML=`<div class="aidhead"><b>✦ Write-up</b><span class="small" role="status"></span><button type="button" class="linkish" data-rvai="stop">Stop</button></div><pre class="aistream" hidden></pre>`;rvLive();return}
  const er=err?`<p class="small" style="margin:0;color:var(--bad)">${esc(err)}</p>`:"";
  if(!w){el.innerHTML=`<div class="aidhead"><b>✦ Write-up</b><span class="small">${aiOn()?"Your own AI reads the updates and writes up the period in words. The figures on this page don't come from it.":"Your own AI can write up the period in words. Set it up under More › AI first."}</span></div>${er}<div class="attbtns" style="margin:0"><button type="button" class="btn" data-rvai="${aiOn()?"go":"set"}">${aiOn()?(err?"Try again":"Write it up"):"Set up the AI"}</button></div>`;return}
  const c=rvChecked(w.text,s),old=w.jobs!==s.jobs.length||w.ups!==s.ups||w.hours!==s.hours;
  el.innerHTML=`<div class="aidhead"><b>✦ Write-up</b><span class="small">Written by your AI on ${esc(fmtDate(dayOf(w.at)))}. Check it before you rely on it.${old?" Your records have changed since.":""}</span></div>${er}<div class="rvtext">${c.html}</div>${c.bad?`<p class="small" style="margin:0"><span class="rvbad">Marked ?</span> isn't in this period's jobs or figures, so check ${c.bad===1?"it":"those"}.</p>`:""}
    <div class="attbtns" style="margin:0"><button type="button" class="btn ghost" data-rvai="copy">Copy</button>${aiOn()?`<button type="button" class="btn ghost" data-rvai="go">Write it again</button>`:""}<button type="button" class="linkish" data-rvai="del">Remove</button></div>`}

// ---- PDF: same layout as the work order reports ----
async function rvPdf(){const b=$("#rv-pdf"),s=rvCur;let bad=0;if(!s)return;b.disabled=true;
  try{await lazy("report");const w=rvStore.get(rvKey()),late=s.hours&&s.firstH>s.from,R={org:rptOrg(),created:new Date(),kind:"Review",title:"Review · "+rvTitle(),subtitle:`${fmtDate(s.from)} – ${fmtDate(s.to)}`,blocks:[]};
    R.blocks.push({t:"grid",items:[{k:"Jobs worked on",v:`${s.jobs.length} (${s.done} finished)`},{k:"Moulds worked on",v:String(s.tools.length)},{k:"Hours logged",v:s.hours?fmtH(s.hours):"None"},{k:"Days with work recorded",v:String(s.days)},{k:"Updates written",v:String(s.ups)},{k:"Photos",v:s.photos.toLocaleString(LOC)}]});
    if(late)R.blocks.push({t:"note",text:`Hours have only been logged since ${fmtDate(s.firstH)}.`});
    if(w){R.blocks.push({t:"h",text:"Write-up"});let h="";const buf=[],put=()=>{if(buf.length)R.blocks.push({t:"field",label:h,text:buf.join("\n")});buf.length=0};const ck=rvChecked(w.text,s);bad=ck.bad;const box=document.createElement("div");box.innerHTML=ck.html;box.querySelectorAll("h4").forEach(x=>x.prepend("### "));box.querySelectorAll("li").forEach(x=>x.prepend("- "));
      for(const ln of [...box.querySelectorAll("h4,p,li")].map(x=>x.textContent)){if(/^#{1,4}\s+/.test(ln)){put();h=ln.replace(/^#+\s+/,"").trim()}else if(ln.trim())buf.push(ln.trim())}
      put();R.blocks.push({t:"note",text:"Written by an AI model from the job updates. The figures and tables are counted by GT Hub."});if(bad)R.blocks.push({t:"note",text:"Anything marked ? in the write-up doesn't match them."})}
    const tab=(title,l)=>{if(!l.length)return;R.blocks.push({t:"h",text:title});R.blocks.push({t:"table",cols:["Mould / job","Jobs","Days","Hours","Shared hours"],widths:[.52,.1,.1,.13,.15],fs:9,right:[1,2,3,4],bold:[0],wrap:true,rows:l.slice().sort(rvRank).map(t=>[t.name,String(t.jobs.length),String(t.days.size||"–"),t.hours?fmtH(t.hours):"–",t.shared?fmtH(t.shared):"–"])})};
    tab("Moulds worked on",s.tools);if(s.noted.length)R.blocks.push({t:"field",text:"Only a note on the mould's page, no job: "+s.noted.map(t=>t.name).join(", ")});tab("General and client jobs",s.gens);
    if(s.months.length>1&&s.months.length<=36){R.blocks.push({t:"h",text:"By month"});R.blocks.push({t:"table",cols:["Month","Jobs finished","Hours"],widths:[.5,.25,.25],fs:9,right:[1,2],bold:[0],wrap:true,rows:s.months.map(m=>[rvMonName(m,true),String(s.fMon.get(m)||0),s.hMon.get(m)?fmtH(s.hMon.get(m)):s.firstH&&m<s.firstH.slice(0,7)?"not logged":"–"])})}
    R.blocks.push({t:"h",text:"Job types"});R.blocks.push({t:"table",cols:["Type","Jobs"],widths:[.75,.25],fs:9,right:[1],bold:[0],wrap:true,rows:s.types.map(([k,v])=>[k,String(v)])});
    R.blocks.push({t:"note",text:"A group job counts once for every mould in it, and its hours show as shared."});
    saveFile(`Review ${rvTitle().replace(/[\\/:*?"<>|–]/g,"-")}.pdf`,new Blob([buildPdf(R,null,await rptLogo())],{type:"application/pdf"}));if(bad)toast(`The write-up has ${rvPl(bad,"item")} marked ? to check before you share it`,5000)}
  catch(err){toast("Couldn't make the PDF: "+((err&&err.message)||err))}finally{b.disabled=false}}

$("#rv-period").addEventListener("change",rvPeriod);["#rv-from","#rv-to"].forEach(i=>$(i).addEventListener("change",()=>{if($("#rv-from").value&&$("#rv-to").value)rvPeriod()}));
$("#rv-sort").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;rvSort=b.dataset.v;segSet("#rv-sort",rvSort);if(rvCur)rvRender(rvCur.from,rvCur.to)});
$("#rv-pdf").onclick=rvPdf;
$("#v-review").addEventListener("click",async e=>{const t=e.target;
  const j=t.closest("[data-rvjob]");if(j){startEdit(j.dataset.rvjob,j.dataset.rvsub||undefined);return}
  const h=t.closest("[data-rvhist]");if(h){openMould(h.dataset.rvhist);return}
  const o=t.closest("[data-rvtool]");if(o){const id=o.dataset.rvtool,tl=[...rvCur.tools,...rvCur.gens].find(x=>x.id===id),row=o.closest(".rvrow"),op=!rvOpen.has(id);if(op)rvOpen.add(id);else rvOpen.delete(id);o.setAttribute("aria-expanded",String(op));const d=row.querySelector(".rvjobs");if(d)d.remove();if(op&&tl)row.insertAdjacentHTML("beforeend",rvJobs(tl));return}
  const m=t.closest("[data-rvmore]");if(m){rvMore[m.dataset.rvmore]=!rvMore[m.dataset.rvmore];rvRender(rvCur.from,rvCur.to);return}
  const a=t.closest("[data-rvai]");if(a){const k=a.dataset.rvai;
    if(k==="go")rvWrite();else if(k==="set")goPage("ai");else if(k==="stop"){if(rvRun)rvRun.ac.abort()}else if(k==="del"){rvStore.set(rvKey(),null);rvAi()}
    else if(k==="copy"){const w=rvStore.get(rvKey());if(w)try{await navigator.clipboard.writeText(w.text.replace(/^#+\s+/gm,"").replace(/\*\*/g,""));toast("Copied")}catch(err){toast("Couldn't copy it")}}}});
