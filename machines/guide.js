/* Machine service guide: step panel, checklist, schedule and saving. Shared by every machine.
   Each machine has its own folder with index.html (page and "about" text), data.js (steps) and model.js (3D model).
   Inside GT Hub the page runs in a frame, and machines.js there supplies the saving (HUB). */
const MACHINE=Object.keys(MACHINE_DATA)[0], {PARTS,PHASES,STEPS,ROUTINE,LUBES,SHOP,FAULTS,SOURCES,MANUALS,HIDE}=MACHINE_DATA[MACHINE];
const HUB=(()=>{try{return parent!==window&&parent.machineHub?parent.machineHub(MACHINE):null}catch{return null}})();
if(HUB?.theme)document.documentElement.dataset.theme=HUB.theme;
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pad=n=>String(n).padStart(2,'0'), day=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const nice=s=>{const [y,m,d]=String(s).split('-').map(Number);return y?new Date(y,m-1,d).toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'}):''};
const src=c=>c==='GP'?'General practice':MANUALS[c[0]]+c.slice(1).replace('i',' (it gives no interval)');
const byId=Object.fromEntries(STEPS.map((s,i)=>[s.id,i]));
let mill=null, si=0, li=0, me='', db=null;
const D={steps:{},routine:{},services:{}};
try{me=localStorage.getItem('guide-me')||''}catch{}

/* ---------- saving: shared database when published, this browser otherwise ---------- */
const LS='guide-'+MACHINE;
const loadLocal=()=>{try{Object.assign(D,JSON.parse(localStorage.getItem(LS)||'{}'))}catch{}};
/* mode: 'wait' while the shared record loads, then 'shared' or 'local'. Edits made during 'wait' are
   queued and merged into the stored record once it arrives, so they neither vanish nor overwrite it. */
let mode='wait'; const chain={}, queue={}, ready={}, COLS=['steps','routine','services'];
const keep=()=>{try{localStorage.setItem(LS,JSON.stringify(D))}catch{}};
const merge=(old,x)=>{ const r=Object.assign({},old,x); if(x.vals){r.vals=Object.assign({},old?.vals,x.vals);r.note=x.note||old?.note||''} if(x.hist)r.hist=[...new Set([...(old?.hist||[]),...x.hist])].slice(-60); return r; };
function write(k,data){ return chain[k]=(chain[k]||Promise.resolve()).then(()=>data?db.doc(k).set(data):db.doc(k).delete()).catch(()=>{where('That change did not save. Check your connection.',1)}); }
function save(col,id,data){ if(data)D[col][id]=data; else delete D[col][id];
  if(mode==='local'){keep();return Promise.resolve()}
  if(!ready[col]){(queue[col]=queue[col]||{})[id]=data;return Promise.resolve()}
  return write(col+'/'+id,data); }
function where(t,bad){$('where').textContent=t;$('where').className='saved'+(bad?' late':'')}
async function connect(){ let got=null; where('Loading saved record…'); try{got=HUB?await HUB.db():null}catch{}
  if(!got){ mode='local'; loadLocal(); const any=Object.keys(queue).length; for(const col in queue)for(const id in queue[col]){const x=queue[col][id]; if(x)D[col][id]=merge(D[col][id],x); else delete D[col][id]} if(any)keep(); where(HUB?'GT Hub could not store this, so it is saved on this device only.':'Saved on this device only.',!!HUB); lists(); fields(); return }
  db=got; const slow=setTimeout(()=>where('Still loading the saved record. Your changes will save when it arrives.',1),10000);
  for(const col of COLS) db.collection(col).onSnapshot(s=>{ const o={}; s.docs.forEach(d=>o[d.id]=d.data());
    if(!ready[col]){ if(s.metadata?.fromCache)return; ready[col]=true; const q=queue[col]||{}; delete queue[col];
      for(const id in q){ if(q[id]){o[id]=merge(o[id],q[id]);write(col+'/'+id,o[id])} else if(o[id]){delete o[id];write(col+'/'+id,null)} } }
    D[col]=o; if(mode==='wait'&&COLS.every(c=>ready[c])){mode='shared';clearTimeout(slow);where('Saved in GT Hub.')}
    lists(); fields(); },()=>{clearTimeout(slow);where('The saved record could not be loaded.',1)}); }

/* ---------- step panel ---------- */
const off=i=>HIDE&&i>byId[HIDE.after]&&i<byId[HIDE.until]?HIDE.parts:[];
function showLine(n){ li=n; const s=STEPS[si],l=s.L[n]; document.querySelectorAll('.lines button').forEach((b,i)=>b.setAttribute('aria-current',i===n));
  $('pick').hidden=true; mill&&mill.show(l[1]?l[1].split(' '):[],l[2],l[3],off(si)); }
function rec(){const s=STEPS[si];return D.steps[s.id]||{}}
function open(i,n=0,jump){ si=Math.max(0,Math.min(STEPS.length-1,i)); const s=STEPS[si],p=PHASES.find(p=>p[0]===s.ph);
  $('panel').innerHTML=`<div><p class="meta"><span>Step ${si+1} of ${STEPS.length}</span><span>${esc(p[1])}</span><b>${esc(s.who)}</b></p><h2>${esc(s.t)}</h2></div>
  ${s.opt?`<p><b>${esc(s.opt)}.</b></p>`:''}<p>${esc(s.why)}</p>${s.warn?`<p class="warn">${esc(s.warn)}</p>`:''}
  <p class="need"><b>You need:</b> ${esc(s.need.join(', '))}</p>
  <ol class="lines">${s.L.map((l,k)=>`<li><button data-l="${k}"><span>${esc(l[0])}</span><span class="src">${esc(src(l[4]))}</span></button></li>`).join('')}</ol>
  <p class="pass"><b>Good when:</b> ${esc(s.ok)}</p>${s.note?`<p class="need">${esc(s.note)}</p>`:''}
  ${s.rec?`<div class="rec">${s.rec.map(r=>`<label for="v-${r[0]}">${esc(r[1])}${r[2]?` (${esc(r[2])})`:''}<input id="v-${r[0]}" data-r="${r[0]}" autocomplete="off"></label>`).join('')}</div>`:''}
  <label class="lab" for="note">Notes<textarea id="note"></textarea></label>
  <div class="done"><label class="lab" for="me">Initials<input id="me" maxlength="12" autocomplete="off"></label><button class="main" id="tick"></button></div><p class="saved" id="stamp"></p>
  <div class="go"><button id="prev">Previous</button><button id="next">Next step</button></div>`;
  $('me').value=me; fields(); $('panel').scrollTop=0; $('prev').disabled=!si; $('next').disabled=si===STEPS.length-1; showLine(Math.min(n,s.L.length-1));
  try{history.replaceState(null,'','#'+s.id)}catch{}
  if(jump) $('guide').scrollIntoView(); }
/* Show the saved values, but leave alone any box holding text that is not saved yet. */
function put(e,v){ if(e.value!==(e._v??''))return; if(e.value!==v)e.value=v; e._v=v; }
function fields(){ const r=rec(); if(!$('note'))return; put($('note'),r.note||''); document.querySelectorAll('#panel [data-r]').forEach(e=>put(e,r.vals?.[e.dataset.r]||'')); mark(); }
function mark(){ const r=rec(); $('tick').textContent=r.done?'Done. Undo':'Mark step done'; $('stamp').textContent=r.done?`Done ${nice(r.at)}${r.by?' by '+r.by:''}`:''; }
function grab(){ const vals={},n=$('note'); document.querySelectorAll('#panel [data-r]').forEach(e=>{e._v=e.value;if(e.value.trim())vals[e.dataset.r]=e.value.trim()}); n._v=n.value; return {vals,note:n.value.trim()}; }
/* Text still being typed when the guide closes or the phone is put away */
function flush(){ const a=document.activeElement; if(a&&$('panel').contains(a)&&(a.id==='note'||a.dataset.r)&&a.value!==(a._v??'')){const id=STEPS[si].id; save('steps',id,Object.assign({},D.steps[id],grab()))} }
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()}); addEventListener('pagehide',flush);
function setDone(id,v,extra){ const r=Object.assign({},D.steps[id],extra); r.done=v; r.at=v?day():''; r.by=v?me:''; save('steps',id,r); lists(); if(STEPS[si].id===id)mark(); }

$('panel').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; if(b.dataset.l)return showLine(+b.dataset.l);
  if(b.id==='tick'){const id=STEPS[si].id,d=!rec().done;setDone(id,d,grab())} if(b.id==='prev')open(si-1,0,innerWidth<900); if(b.id==='next')open(si+1,0,innerWidth<900); });
$('panel').addEventListener('change',e=>{ if(e.target.id==='me'){me=e.target.value.trim();try{localStorage.setItem('guide-me',me)}catch{}return}
  const id=STEPS[si].id; save('steps',id,Object.assign({},D.steps[id],grab())); });
addEventListener('keydown',e=>{ if(/INPUT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return; if($('guide').getBoundingClientRect().bottom<200)return; if(e.key==='ArrowRight')open(si+1); if(e.key==='ArrowLeft')open(si-1); });

/* ---------- lists ---------- */
function lists(){ const n=STEPS.filter(s=>D.steps[s.id]?.done).length; $('bar').style.width=n/STEPS.length*100+'%'; $('count').textContent=`${n} of ${STEPS.length} steps done`;
  $('phs').innerHTML=PHASES.map(p=>`<section><h3>${esc(p[1])}</h3><p>${esc(p[2])}</p>${STEPS.map((s,i)=>s.ph!==p[0]?'':(r=>`<div class="chk${r.done?' on':''}"><input type="checkbox" id="c-${s.id}" data-c="${s.id}" ${r.done?'checked':''} aria-label="${esc(s.t)}"><button data-s="${i}">${i+1}. ${esc(s.t)}<small>${esc(s.who)}${s.opt?'. '+esc(s.opt):''}${r.done?`. Done ${esc(nice(r.at))}${r.by?' by '+esc(r.by):''}`:''}</small></button></div>`)(D.steps[s.id]||{})).join('')}</section>`).join('');
  const t=day();
  $('sch').innerHTML=ROUTINE.map(g=>`<div><h3>${esc(g[1])}</h3><ul>${g[3].map(r=>{const x=D.routine[r[0]],l=x?.last;let s='Not recorded yet',c='';if(l&&g[2]){const [y,m,d]=l.split('-').map(Number),due=day(new Date(y,m-1,d+g[2]));const late=due<t;s=(late?'Overdue since ':due===t?'Due today, last done ':'Next due ')+nice(due===t?l:due);c=late?'late':'good'}else if(l){s='Last logged '+nice(l)} return `<li><div><button class="t" data-s="${byId[r[2]]}">${esc(r[1])}</button><small>${esc(src(r[3]))}</small><small class="${c}">${esc(s)}${x?.by?' ('+esc(x.by)+')':''}</small></div><button data-r="${r[0]}">Done</button></li>`}).join('')}</ul></div>`).join('');
  const old=Object.entries(D.services).sort((a,b)=>a[0]<b[0]?1:-1); $('old').innerHTML=old.length?`<h3>Past services</h3><ul>${old.map(([k,v])=>`<li>${esc(nice(v.finished))}: ${esc(v.count)} of ${STEPS.length} steps${v.by?', filed by '+esc(v.by):''}</li>`).join('')}</ul>`:''; }
document.addEventListener('click',e=>{ const b=e.target.closest('[data-s]'); if(b){open(+b.dataset.s,0,true);return}
  const r=e.target.closest('#sch [data-r]'); if(r){const id=r.dataset.r,x=D.routine[id]||{};save('routine',id,{last:day(),by:me,hist:[...(x.hist||[]),day()].slice(-60)});lists()} });
document.addEventListener('change',e=>{const c=e.target.dataset?.c;if(c)setDone(c,e.target.checked)});
$('fresh').onclick=()=>{if(mode==='wait'){where('Still loading the saved record. Try again in a moment.',1);return}const n=STEPS.filter(s=>D.steps[s.id]?.done).length;$('askt').textContent=`This files the current record (${n} of ${STEPS.length} steps done) under past services and clears the ticks, notes and measurements for a new one.`;$('ask').hidden=false;$('yes').focus()};
$('no').onclick=()=>$('ask').hidden=true;
$('yes').onclick=async()=>{ $('ask').hidden=true; const s=D.steps,now=new Date(),id=day(now)+'-'+pad(now.getHours())+pad(now.getMinutes())+pad(now.getSeconds());
  const doc={finished:day(now),by:me,count:STEPS.filter(x=>s[x.id]?.done).length,steps:s};
  if(db){try{await db.doc('services/'+id).set(doc)}catch{where('The record could not be filed, so nothing was cleared.',1);return} D.services[id]=doc}else await save('services',id,doc);
  for(const k of Object.keys(s))await save('steps',k,null); lists(); open(0); };

$('lub').innerHTML=LUBES.map(r=>`<tr>${r.map((c,i)=>`<td data-l="${['Place','Point','Use','How often','Source'][i]}">${esc(i===4?src(c):c)}</td>`).join('')}</tr>`).join('');
$('shop').innerHTML=SHOP.map(g=>`<div><h3>${esc(g[0])}</h3><ul>${g[1].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
$('flt').innerHTML=FAULTS.map(f=>`<tr><td data-l="Symptom">${esc(f[0])}</td><td data-l="Causes">${esc(f[1])}</td><td data-l="Start with"><button class="act" data-s="${byId[f[2]]}">${esc(STEPS[byId[f[2]]].t)}</button></td><td data-l="Source">${esc(src(f[3]))}</td></tr>`).join('');
$('srcs').innerHTML=SOURCES.map(s=>`<li><a href="${s[3]}">${esc(s[1])}</a>. ${esc(s[2])}.</li>`).join('');

/* ---------- 3D controls ---------- */
function picked(id){ mill.part(id); const p=PARTS[id],u=STEPS.map((s,i)=>s.L.some(l=>l[1].split(' ').includes(id))?i:-1).filter(i=>i>=0);
  $('pick').innerHTML=`<h3>${esc(p[0])}</h3><p>${esc(p[1])}</p>${u.slice(0,3).map(i=>`<button data-s="${i}">${i+1}. ${esc(STEPS[i].t)}</button>`).join('')}<button id="shut">Back to step</button>`; $('pick').hidden=false; $('shut').onclick=()=>showLine(li); }
function startModel(){ if(typeof THREE==='undefined'||!THREE.OrbitControls){$('wait').textContent='The 3D model could not load. The written steps and checklist still work.';$('tools').hidden=true;return}
  try{mill=makeMill($('stage'),picked)}catch(e){console.error(e);$('wait').textContent='This device could not start the 3D model. The written steps and checklist still work.';return}
  $('wait').remove(); showLine(li); }
$('tools').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!mill)return; if(b.dataset.v)mill.view(b.dataset.v+'@3');
  if(b.id==='home'){mill.home();$('pick').hidden=true}
  if(b.id==='play'){const p=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',p);b.textContent=p?'Pause':'Play';mill.play(p)}
  if(b.id==='xr'){const p=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',p);mill.xray(p)}});

/* ---------- start ---------- */
const start=d=>{ if(!HUB)loadLocal(); lists(); const h=location.hash.slice(1); open(d&&d.i!=null?d.i:byId[h]??0,d?.l||0); if(d?.f)for(const[k,v]of Object.entries(d.f))if($(k))$(k).value=v; connect();
  $('csv').hidden=false; };
$('csv').onclick=()=>{ const q=x=>{x=String(x??'');if(/^[=+\-@]/.test(x)&&isNaN(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"'};
  const rows=[['Step','Task','Done','Date','By','Measurements','Notes']].concat(STEPS.map((s,i)=>{const r=D.steps[s.id]||{};return [i+1,s.t,r.done?'Yes':'No',r.at,r.by,(s.rec||[]).filter(k=>r.vals?.[k[0]]).map(k=>`${k[1]}: ${r.vals[k[0]]}${k[2]?' '+k[2]:''}`).join('; '),r.note]}));
  const name=MACHINE+'-service-'+day()+'.csv', text='\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n');
  if(HUB)HUB.save(name,text); else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));a.download=name;a.click()} };
/* In GT Hub: a way back, and links that leave the phone's Back button to GT Hub */
if(HUB){ $('leave').hidden=false; $('leave').onclick=()=>HUB.back(); }
document.addEventListener('click',e=>{ const a=e.target.closest('a[href]'); if(!a)return; const h=a.getAttribute('href'); if(h[0]==='#'){e.preventDefault();$(h.slice(1))?.scrollIntoView()} else{a.target='_blank';a.rel='noopener'} });
addEventListener('hashchange',()=>{const i=byId[location.hash.slice(1)];if(i!=null&&i!==si)open(i,0,true)});
start();
