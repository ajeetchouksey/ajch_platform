/* SkillUp app runtime — inlined into the page by build.mjs, which first defines window.SKILLUP = {catalog, exams:{[id]: data}}.
   All data is build output from PR-reviewed ajch_skillup content; notes HTML is rendered Markdown by design. */
(function(){
"use strict";
/* SkillUpApp.start(host, {embedded, scroller, exam, onRoute, tour}) renders SkillUp into `host`.
   Embedded (inside the AaryaAI site layout): no own brand bar/theme switch, scrolls `scroller`,
   reports exam changes through onRoute so the site URL can follow.
   tour, when given, is {seen(), done()} for the first-run tour, so the host can keep it. */
function start(HOST,OPTS){OPTS=OPTS||{};
const EMBED=!!OPTS.embedded,SC=OPTS.scroller||window;
/* Screen-fixed UI (tab bar, side sheet, toast) lives in a dock on <body> when embedded: the site's page
   wrapper keeps a transform after its fade-in, which would pin fixed children to the wrapper instead of
   the screen. Standalone, the dock is the host itself. */
HOST.innerHTML='<div class="wrap" id="app"></div>';
const DOCK=EMBED?document.body.appendChild(Object.assign(document.createElement("div"),{className:"skillup-host su-dock"})):HOST;
DOCK.insertAdjacentHTML("beforeend",'<div id="su-tabs"></div><div class="drawer" id="su-drawer" hidden></div><div class="toast" id="su-toast" role="status" aria-live="polite"></div>');
const $d=s=>DOCK.querySelector(s);
const sTop=()=>SC===window?window.scrollY:SC.scrollTop,toTop=y=>{if(SC===window)window.scrollTo(0,y||0);else SC.scrollTop=y||0};
const viewH=()=>SC===window?window.innerHeight:SC.clientHeight,fullH=()=>SC===window?document.documentElement.scrollHeight:SC.scrollHeight;
const CAT=window.SKILLUP.catalog;
const $=s=>HOST.querySelector(s),app=$("#app");
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=d=>{if(!d)return"";try{return new Date(d+"T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}catch(e){return d}};
const fmtS=d=>new Date(d+"T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short"});
function toast(t){const e=$d("#su-toast");e.textContent=t;e.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove("on"),2400)}
const I={target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',wrench:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',both:'<path d="M4 17l5-5 4 4 7-8"/><path d="M14 8h6v6"/>',seed:'<path d="M12 20v-8"/><path d="M12 12c0-4 3-7 8-7 0 5-3 7-8 7z"/><path d="M12 14c0-3-2-5-7-5 0 4 2 5 7 5z"/>',sprout:'<path d="M12 20V9"/><path d="M12 9c0-3 2-5 6-5 0 4-2 5-6 5z"/><path d="M12 13c0-2.5-2-4-5-4 0 3 2 4 5 4z"/><path d="M6 20h12"/>',tree:'<path d="M12 21v-6"/><path d="M12 3l6 8H6z"/><path d="M12 8l7 8H5z"/>',book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M9 7h6"/>',check:'<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',alert:'<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4"/><path d="M12 17.5v.01"/>',moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5v.01"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14a6.5 6.5 0 0 1 3.5 6"/>',layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',home:'<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/>',star:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>'};
const ic=(n,a='')=>`<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${a}>${I[n]}</svg>`;
const MARK=`<span class="mark"><svg viewBox="0 0 24 24" fill="none" stroke="var(--on-indigo)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20L12 4l7 16"/><path d="M8.5 13h7"/></svg></span>`;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const TODAY=new Date();TODAY.setHours(0,0,0,0);
/* local calendar day (not UTC), so dates and streaks turn over at the learner's midnight */
const lday=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;

/* ---------- global + per-exam state ---------- */
const G={view:"catalog",filter:"",q:"",exam:null};
let D=null,M=null,TOP=null,QS=null,ORDER=[],Q2T={},PXQ={},S=null;
const anyQ=id=>QS[id]||PXQ[id]; // lesson questions and practice-exam questions
const cache=new Map(); // Map, not an object: ids can come from the URL hash (no prototype keys)
function load(id){if(typeof id!=="string"||!Object.prototype.hasOwnProperty.call(window.SKILLUP.exams,id))return false;
 if(!cache.has(id))cache.set(id,window.SKILLUP.exams[id]);
 D=cache.get(id);M=D.meta;TOP=D.topics;QS=D.qs;ORDER=D.domains.flatMap(d=>d.tasks);Q2T={};ORDER.forEach(t=>(TOP[t].qids||[]).forEach(q=>{Q2T[q]=Q2T[q]||t}));PXQ=Object.create(null);(D.practiceExams||[]).forEach(x=>x.qs.forEach(q=>{PXQ[q.id]=q;if(TOP[q.t])Q2T[q.id]=q.t}));G.px=null;G.run=0;
 /* Progress is kept by lesson number. When an exam's index.json declares a new syllabus, the numbers mean different
    lessons, so lesson progress starts again; the plan and the question review pile stay. */
 const saved=store.get("skillup:"+id)||{},moved=(saved.syllabus||"")!==(M.syllabus||""),had=moved&&Object.keys(saved.progress||{}).length>0;
 if(moved){saved.progress={};saved.review={};delete saved.day;saved.syllabus=M.syllabus||""}
 S=Object.assign({step:0,goal:null,exp:null,date:lday(new Date(TODAY.getTime()+28*864e5)),mins:20,progress:{},review:{},rq:{},open:{},setupDone:false,missed:false},saved);if(!S.rq||typeof S.rq!=="object")S.rq={};
 S.topic=null;S.dom=null;S.test=null;S.mid=null;D.domains.forEach(d=>{if(S.open[d.id]==null)S.open[d.id]=d.id===D.domains[0].id});G.exam=id;if(had){save();setTimeout(()=>toast(`${M.code} has a new syllabus, so its lessons start again`),400)}return true}
/* Exam data is inline (standalone build) or one script per exam (embed build: catalog entry .src),
   fetched the first time the learner opens or hovers that exam, then kept for the visit. */
const fetching=new Map(),has=id=>Object.prototype.hasOwnProperty.call(window.SKILLUP.exams,id);
function fetchExam(id){if(has(id))return Promise.resolve(true);const e=CAT.exams.find(x=>x.id===id);
 if(!e||typeof e.src!=="string"||!/^\/[\w\-/]+\.js\?v=[0-9a-f]+$/.test(e.src))return Promise.resolve(false);
 if(!fetching.has(id))fetching.set(id,new Promise(res=>{const s=document.createElement("script");s.src=e.src;s.async=true;
  s.onload=()=>res(has(id));s.onerror=()=>{fetching.delete(id);s.remove();res(false)};document.head.appendChild(s)}));
 return fetching.get(id)}
function enter(id,route){if(!CAT.exams.some(x=>x.id===id))return false;if(load(id)){route();return}
 G.wait=id;G.view="loading";render();
 fetchExam(id).then(ok=>{if(G.wait!==id)return;G.wait=null;if(ok&&load(id)){route();return}
  G.view="catalog";render();toast("That exam didn't load. Check your connection and try again.")})}
function save(){if(!S)return;const{topic,dom,test,mid,...keep}=S;store.set("skillup:"+G.exam,keep)}
const progressOf=id=>{const s=store.get("skillup:"+id);if(!s||!s.progress||(s.syllabus||"")!==(CAT.exams.find(e=>e.id===id)?.syllabus||""))return null;const done=Object.values(s.progress).filter(v=>v==="done").length;return{done,started:Object.keys(s.progress).length>0}};

/* ---------- derived ---------- */
const daysTo=()=>Math.max(1,Math.round((new Date(S.date+"T00:00:00")-TODAY)/864e5));
const passed=()=>ORDER.filter(id=>S.progress[id]==="done").length;
function readiness(){let tot=0,w=0;D.domains.forEach(d=>{const wt=parseFloat(d.weight)||100/D.domains.length;const sc=d.tasks.reduce((a,id)=>a+({done:1,weak:.45,read:.2}[S.progress[id]]||0),0)/Math.max(1,d.tasks.length);tot+=sc*wt;w+=wt});return Math.round(100*tot/Math.max(1,w))}
function plan(){const speed={new:1,some:.8,hands:.6}[S.exp]||1,depth={exam:.85,skill:1.2,both:1}[S.goal]||1;const need=Math.round(ORDER.length*13*speed*depth+120);const days=Math.ceil(need/S.mins),avail=daysTo();return{days,avail,weeks:Math.max(1,Math.ceil(avail/7)),fit:days<=avail-4,ready:lday(new Date(TODAY.getTime()+days*864e5))}}
const nextTopic=()=>ORDER.find(id=>S.progress[id]!=="done")||ORDER[0];
const domOf=id=>D.domains.find(d=>d.tasks.includes(id));
/* colour code: each domain keeps one hue (d1–d6) everywhere; readiness uses a single-hue tier */
const dc=d=>` style="--dc:var(--d${D.domains.indexOf(d)%6+1})"`,tier=p=>p>=85?5:p>=65?4:p>=40?3:p>0?2:1;
const oc=t=>` style="--oc:var(--${t},var(--teal))"`;
const pv=p=>` style="--acc:var(--pv-${String(p||"").toLowerCase().replace(/[^a-z0-9]+/g,"")},var(--teal))"`;
const nm=id=>TOP[id].short||TOP[id].title;
const isTrack=()=>M.kind==="skill-track";
const unit=()=>isTrack()?"lesson":"topic";
const domWord=()=>isTrack()?"Module":"Domain";

/* ---------- chrome ---------- */
function bar(back,label){return `<div class="bar">${back?`<button class="back" data-a="go" data-v="${back}">‹ ${label||"Back"}</button>`:EMBED?(G.view==="catalog"?"<span></span>":`<span class="eyebrow">${esc(M.code)} · SkillUp</span>`):`<button class="lock" data-a="cat" aria-label="SkillUp catalog">${MARK}<span class="word">Skill<span>Up</span><small>${G.view==="catalog"?"by AaryaAI":esc(M.code)+" · by AaryaAI"}</small></span></button>`}
 <div class="tools">${G.view!=="catalog"?`${G.view!=="test"&&G.view!=="pexam"?`<button class="ibtn" data-a="search" aria-label="Search ${esc(M.code)} (press /)" title="Search (/)">${ic("search")}</button>`:""}<button class="ibtn" data-a="cat" aria-label="All exams">${ic("grid")}</button><button class="ibtn" data-a="info" aria-label="Page and version info">${ic("info")}</button>`:""}${EMBED?"":`<button class="ibtn" data-a="theme" aria-label="Switch light or dark">${ic("moon")}</button>`}</div></div>`}
function pageMeta(extra){return `<div class="pmeta"><span title="Content version">v${esc(M.version)}</span><span>Updated ${esc(fmt(M.updated))}</span>${M.asOf?`<span>Skills outline ${esc(M.asOf)}</span>`:""}${extra||""}<button class="plink" data-a="info">Page info</button></div>`}
const footer=()=>G.view==="catalog"?(EMBED?"":`<footer class="foot"><span>${MARK.replace('class="mark"','class="mark sm"')} SkillUp by AaryaAI</span><span>${CAT.exams.length} learning spaces · built ${esc(fmt(CAT.built))} from the SkillUp content repository</span></footer>`)
 :`<footer class="foot"><span>${MARK.replace('class="mark"','class="mark sm"')} SkillUp ${esc(M.code)} · ${esc(M.title)}</span><span>Content v${esc(M.version)} · updated ${esc(fmt(M.updated))}${M.asOf?" · aligned to the official skills outline of "+esc(M.asOf):""}</span></footer>`;
function infoSheet(){const t=G.view==="lesson"&&S.topic?TOP[S.topic]:null;
 return `<div class="sl">Page info</div><h2 style="font-size:24px">${t?esc(t.id+" "+nm(t.id)):esc(M.code+" · "+M.title)}</h2>
 <dl class="dl"><dt>Content version</dt><dd>v${esc(M.version)}</dd><dt>Last updated</dt><dd>${esc(fmt(M.updated))}</dd>${M.asOf?`<dt>Aligned to</dt><dd>Official skills outline, ${esc(M.asOf)}</dd>`:""}<dt>Format</dt><dd>${{lessons:"Skill lessons, one per official objective",classic:"Domain notes (lesson upgrade pending)",track:"Skill track: modules and lessons"}[M.mode]}</dd>
 ${t?`<dt>Read time</dt><dd>${t.mins||"—"} min</dd><dt>Practice questions</dt><dd>${(t.qids||[]).length}</dd>`:`<dt>${isTrack()?"Lessons":"Topics"}</dt><dd>${ORDER.length} across ${D.domains.length} ${isTrack()?"modules":"domains"}</dd><dt>Questions</dt><dd>${M.questions}</dd>${M.duration?`<dt>Exam</dt><dd>${esc(M.duration)} · pass ${esc(M.pass)}</dd>`:""}`}
 ${M.studyGuide?`<dt>Source</dt><dd><a href="${esc(M.studyGuide)}" target="_blank" rel="noopener">Official reference ↗</a></dd>`:""}<dt>Published by</dt><dd>AaryaAI SkillUp</dd></dl>
 ${M.changelog.length?`<div class="sl" style="margin-top:6px">Recent changes</div><ol class="clog">${M.changelog.map(c=>`<li><b>v${esc(c.version)}</b> <span class="mute">${esc(fmt(c.date))}</span><p>${esc((c.summary||"").length>220?c.summary.slice(0,217)+"…":c.summary)}</p></li>`).join("")}</ol>`:""}
 ${G.view!=="catalog"&&D&&M.mode!=="track"?'<button class="btn full" data-a="tour">Take the tour</button>':""}<button class="btn full" data-a="undrawer">Close</button>`}
function sheet(h){const d=$d("#su-drawer");d.innerHTML=`<div class="dpanel">${h}</div>`;d.hidden=false}

/* ---------- catalog ---------- */
function vCatalog(){const ex=CAT.exams,provs=[...new Set(ex.map(e=>e.provider).filter(Boolean))].sort();
 const q=G.q.toLowerCase(),list=ex.filter(e=>(!G.filter||(G.filter==="track"?e.kind==="skill-track":e.provider===G.filter))&&(!q||(e.code+" "+e.title+" "+e.description).toLowerCase().includes(q)));
 const feat=ex.find(e=>e.mode==="lessons")||ex[0];const fp=progressOf(feat.id);
 const card=e=>{const p=progressOf(e.id),pc=p?Math.round(100*p.done/Math.max(1,e.topics)):0;
  return `<button class="ccard" data-a="exam" data-v="${e.id}"${pv(e.provider)}><div class="spread"><span class="eyebrow">${esc(e.provider)}${e.level?" · L"+esc(e.level):""}</span><span class="badges">${p&&p.started?'<span class="pill">In progress</span>':""}${e.kind==="skill-track"?'<span class="pill">Skill track</span>':""}${e.mode==="lessons"?'<span class="pill green">New lessons</span>':""}</span></div>
  <span class="code">${esc(e.code)}</span><span class="ct">${esc(e.title)}</span><span class="cd">${esc(e.description)}</span>
  <span class="stats"><span><b>${e.topics}</b> ${e.kind==="skill-track"?"lessons":"topics"}</span><span><b>${e.questions}</b> questions</span>${e.cases?`<span><b>${e.cases}</b> cases</span>`:""}${e.diagrams?`<span><b>${e.diagrams}</b> diagrams</span>`:""}</span>
  <span class="cm">${p&&p.started?`<span class="spread tiny"><span>${p.done} of ${e.topics} passed</span><span>${pc}%</span></span><span class="prog" style="margin-top:6px"><i style="width:${pc}%"></i></span>`:`<span class="pmeta" style="font-size:12px"><span>v${esc(e.version)}</span><span>Updated ${esc(fmt(e.updated))}</span></span>`}</span></button>`};
 let h=bar()+`<div class="stack fade"><div class="cat-hero"><div class="eyebrow">AaryaAI SkillUp</div><h1>Learn it. Use it. <span>Pass it.</span></h1><p class="mute" style="max-width:60ch">Certification prep that also builds the skill: short lessons with diagrams, real use cases, practice that adapts to what you know, and a plan that fits your week.</p></div>
 <div class="feature"${pv(feat.provider)}><div class="stack" style="gap:10px"><span class="badges"><span class="pill feat-pv">${esc(feat.provider)}</span><span class="pill green">New lesson format</span><span class="pill brand">Featured</span></span><h2 style="font-size:34px">${esc(feat.code)} · ${esc(feat.title)}</h2><p class="mute">${esc(feat.description)}</p>${pageMetaCat(feat)}<div class="row"><button class="btn go" data-a="exam" data-v="${feat.id}">${fp&&fp.started?"Continue":"Start "+esc(feat.code)}</button></div></div>
 <div class="fstats"><div><b>${feat.topics}</b><span>skill lessons</span></div><div><b>${feat.questions}</b><span>questions</span></div><div><b>${feat.diagrams}</b><span>diagrams</span></div></div></div>
 <div class="stack" style="gap:10px;margin-top:10px"><input class="search" id="cq" type="search" placeholder="Search exams and skills" data-c="q" aria-label="Search exams and skills">
 <div class="chips"><button aria-pressed="${!G.filter}" data-a="filter" data-v="">All</button>${provs.map(p=>`<button aria-pressed="${G.filter===p}" data-a="filter" data-v="${esc(p)}"${pv(p)}>${esc(p)}</button>`).join("")}${ex.some(e=>e.kind==="skill-track")?`<button aria-pressed="${G.filter==="track"}" data-a="filter" data-v="track">Skill tracks</button>`:""}</div></div>`;
 return h+`<div id="cres">${catalogResults(list,card)}</div></div>${footer()}`}
function catalogResults(list,card){const groups={};list.forEach(e=>(groups[e.provider]=groups[e.provider]||[]).push(e));
 return Object.keys(groups).sort().map(p=>`<div class="provider">${esc(p)}</div><div class="cgrid">${groups[p].map(card).join("")}</div>`).join("")||`<p class="mute" style="margin-top:20px">No exams match your search.</p>`}
const pageMetaCat=e=>`<div class="pmeta"><span>v${esc(e.version)}</span><span>Updated ${esc(fmt(e.updated))}</span><span>${e.topics} ${e.kind==="skill-track"?"lessons":"topics"}</span></div>`;

/* ---------- setup + plan ---------- */
const STEPS=()=>[{k:"goal",q:`What do you want from ${M.code}?`,sub:"We use this to set the pace of your plan. Every topic stays open to you.",opts:[["exam","target",isTrack()?"Get productive fast":"Pass the exam",isTrack()?"The essentials, in order":"Focus on what the exam tests"],["skill","wrench","Build real skill","Use cases and hands-on steps first"],["both","both","Both",isTrack()?"Productive and deep":"Exam-ready and able to build with it"]]},
 {k:"exp",q:"Where are you starting from?",sub:"We use this to estimate how much time you need. A skill check can mark what you already know.",opts:[["new","seed","New to this","Start from the basics"],["some","sprout","I know the ideas","But not hands-on"],["hands","tree","I've built with it","I need less time per topic"]]},
 {k:"when",q:isTrack()?"When do you want to finish?":"When is your exam?",sub:"No date yet? Pick a target; you can move it any time."}];
function preview(){const p=plan(),n=Math.min(p.weeks,10),bars=Array.from({length:n},(_,i)=>`<i class="${i===n-1?"rv":i>=n*.45?"d2":""}" style="height:${i===n-1?55:35+((i*37)%45)}%"></i>`).join("");
 return `<aside class="preview fade" aria-live="polite"><div class="eyebrow">Your plan, so far</div><div><div class="bignum">${p.fit?fmtS(p.ready):"Tight"}</div><div class="mute small">${p.fit?"ready-by date, with time to spare before "+fmtS(S.date):"at "+S.mins+" min a day for "+fmtS(S.date)+". Add time or move the date."}</div></div>
 <div class="weeks" aria-hidden="true">${bars}</div><div class="legend"><span class="lg-c">Concepts</span><span class="lg-b">Build</span><span class="lg-r">★ Review</span></div>
 <div class="kv"><span class="mute">${isTrack()?"Lessons":"Topics"}</span><b>${ORDER.length}</b><span class="mute">Daily time</span><b>${S.mins} min</b><span class="mute">Goal</span><b>${{exam:isTrack()?"Get productive":"Pass the exam",skill:"Build skill",both:"Both"}[S.goal]||"—"}</b><span class="mute">Starting from</span><b>${{new:"New to this",some:"Know the ideas",hands:"Hands-on"}[S.exp]||"—"}</b></div></aside>`}
function vSetup(){const st=STEPS()[S.step];let h=bar(S.step?"_back":"_cat",S.step?"Back":"All exams");
 h+=`<div class="setup"><div class="stack fade"><div class="steps">${[0,1,2].map(i=>`<i class="${i<=S.step?"on":""}"></i>`).join("")}</div>
 <div class="stack" style="gap:6px"><div class="eyebrow">${esc(M.code)} · ${esc(M.title)}</div><h1>${st.q}</h1><p class="mute">${st.sub}</p></div>`;
 if(st.opts)h+=`<div class="stack" style="gap:10px">${st.opts.map(o=>`<button class="choice" aria-pressed="${S[st.k]===o[0]}" data-a="pick" data-k="${st.k}" data-v="${o[0]}"${oc({exam:"k-key",skill:"k-use",both:"k-choose",new:"m2",some:"m3",hands:"m4"}[o[0]])}><span class="ic">${ic(o[1])}</span><span><b>${o[2]}</b><span>${o[3]}</span></span></button>`).join("")}</div>`;
 else h+=`<label for="ed" class="eyebrow">${isTrack()?"Target date":"Exam date"}</label><input id="ed" type="date" value="${esc(S.date)}" min="${lday(new Date(TODAY.getTime()+864e5))}" data-c="date">
 <div class="eyebrow">Time a day</div><div class="mins">${[[10,"light"],[20,"steady"],[30,"focused"],[45,"intensive"]].map(m=>`<button aria-pressed="${S.mins===m[0]}" data-a="mins" data-v="${m[0]}">${m[0]}<small>min · ${m[1]}</small></button>`).join("")}</div>
 <button class="btn go full" data-a="build">Build my plan</button>`;
 return h+`</div>${preview()}</div>`}
function vReady(){const p=plan(),maxT=Math.max(...D.domains.map(x=>x.tasks.length));return bar()+`<div class="stack fade"><div class="eyebrow">Plan ready</div><h1>${p.fit?"You'll be ready by "+fmtS(p.ready)+".":"It's tight, but doable."}</h1>
 <p class="mute">${S.mins} minutes a day, ${ORDER.length} ${unit()}s, target ${fmtS(S.date)}. ${p.fit?"That leaves a few days to spare before it.":"Consider 10 more minutes a day."}</p>
 <div class="path"><div class="spread"><span class="eyebrow">Your route</span><span class="tiny mute">each dot is a ${unit()}</span></div>${D.domains.map((d,j)=>`<div class="stack" style="gap:6px;--dc:var(--d${j%6+1})"><div class="tiny mute">${esc(d.title)}</div><div class="lane" style="grid-template-columns:repeat(${Math.min(15,maxT)},1fr)">${d.tasks.map((id,i)=>`<i class="k" style="animation-delay:${(j*15+i)*25}ms" title="${esc(id+" "+nm(id))}"></i>`).join("")}</div></div>`).join("")}</div>
 <p class="h" style="font-size:22px;margin-top:6px">How would you like to start?</p>
 <button class="door lead" data-a="assess"${oc("k-key")}><span class="ic">${ic("check")}</span><span><b>Find out what I already know</b><span class="mute small">A quick check across the ${isTrack()?"modules":"domains"}. ${isTrack()?"Lessons":"Topics"} you know are marked done.</span></span><span class="arrow">›</span></button>
 <button class="door" data-a="go" data-v="notes"${oc("k-choose")}><span class="ic">${ic("book")}</span><span><b>Start studying</b><span class="mute small">Begin with ${esc(ORDER[0]+" "+nm(ORDER[0]))}.</span></span><span class="arrow">›</span></button></div>${footer()}`}

/* ---------- review pile: questions missed or guessed come back after 1, 4 and 10 days.
   A confident right answer moves a question on; a miss or a guess starts it again tomorrow. ---------- */
const dayOff=n=>{const x=new Date(TODAY);x.setDate(x.getDate()+n);return lday(x)},GAPS=[1,4,10];
function pile(q,ok,sure){const r=S.rq[q.id];if(ok&&sure){if(!r)return;if(r.s+1>=GAPS.length)delete S.rq[q.id];else S.rq[q.id]={s:r.s+1,due:dayOff(GAPS[r.s+1])};return}
 S.rq[q.id]={s:0,due:dayOff(GAPS[0])}}
const dueQs=()=>Object.keys(S.rq).filter(id=>anyQ(id)&&S.rq[id]&&String(S.rq[id].due)<=lday(TODAY)),pileSize=()=>Object.keys(S.rq).filter(id=>anyQ(id)).length;
function startReview(){const due=dueQs();if(due.length){start("review",shuffle(due).slice(0,10).map(id=>anyQ(id)));return}
 const next=Object.keys(S.rq).filter(id=>anyQ(id)).map(id=>String(S.rq[id].due)).sort()[0];
 toast(next?`Nothing due now. Next review ${fmtS(next)}`:"Nothing to review yet. Missed or guessed questions land here")}

/* ---------- streak: days with any study, shared by every exam in this browser ---------- */
const studied=()=>{const d=store.get("skillup:days");return Array.isArray(d)?d.filter(x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)):[]};
function streak(){const d=new Set(studied());let k=d.has(lday(TODAY))?0:1,n=0;while(d.has(dayOff(-(k+n))))n++;return n}
function mark(){const d=studied(),t=lday(TODAY);if(d.includes(t))return;d.push(t);store.set("skillup:days",d.slice(-120));const n=streak();if(n>1)toast(`✓ ${n}-day streak`)}
const awayDays=()=>{const last=studied().sort().pop();return last?Math.round((new Date(lday(TODAY))-new Date(last))/864e5):0};
function week(){const d=new Set(studied()),t=lday(TODAY),dow=(TODAY.getDay()+6)%7,n=streak();
 return `<div class="week"><div class="days">${["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map((w,i)=>{const k=dayOff(i-dow),s=d.has(k);
  return `<span class="${s?"on":k===t?"now":k>t?"later":""}" title="${w}${s?": studied":""}"><span aria-hidden="true">${s?"✓":w[0]}</span><span class="vh">${w}${s?", studied":k===t?", today, not yet":""}</span></span>`}).join("")}</div>
 <span class="tiny mute">${n?`${n}-day streak${d.has(t)?"":" · study today to keep it going"}`:"Study today to start a streak"}</span></div>`}

/* ---------- today's session: a short list built from the plan; ticks come only from what the learner did ---------- */
function today(){const d=lday(TODAY);if(!S.day||S.day.d!==d||!Array.isArray(S.day.tasks)){const n=nextTopic(),due=Object.keys(S.review).filter(id=>TOP[id]&&id!==n),tasks=[];
  if(M.mode!=="classic")tasks.push(["read",n]);if((TOP[n].qids||[]).length)tasks.push(["test",n]);if(dueQs().length)tasks.push(["review","pile"]);else if(due[0])tasks.push(["refresh",due[0]]);S.day={d,tasks,did:{}}}
 S.day.tasks=S.day.tasks.filter(x=>Array.isArray(x)&&(x[0]==="review"||TOP[x[1]]));S.day.did=S.day.did||{};return S.day}
function did(k,id){const t=today(),key=k+":"+id;if(t.did[key]||!t.tasks.some(x=>x[0]===k&&x[1]===id))return;t.did[key]=1;
 const n=t.tasks.filter(x=>t.did[x[0]+":"+x[1]]).length;toast(n===t.tasks.length?"✓ Today's session done":`✓ Today: ${n} of ${t.tasks.length} done`)}
function vToday(t){const lab={read:"Read",test:"Test",refresh:"Refresh"},done=x=>t.did[x[0]+":"+x[1]],n=t.tasks.filter(done).length,rv=Math.min(10,dueQs().length);
 const mins=x=>x[0]==="read"?(TOP[x[1]].mins||3):x[0]==="test"?Math.max(2,Math.round((TOP[x[1]].qids||[]).length*.8)):x[0]==="review"?Math.max(2,Math.round(rv*.7)):2;
 const row=x=>{const ok=done(x);if(x[0]==="review")return `<button class="task${ok?" done":""}" data-a="review" ${!ok&&!rv?"disabled":""}><span class="bx" aria-hidden="true">${ok?"✓":"★"}</span><span><b>Review ${ok?"your flagged questions":rv+" flagged question"+(rv===1?"":"s")}</b><span class="tiny mute">Missed or guessed before · about ${mins(x)} min</span></span><span class="vh">${ok?"Done":"To do"}</span></button>`;
  const d=domOf(x[1]);return `<button class="task${ok?" done":""}"${d?dc(d):""} data-a="${x[0]==="read"?"open":"test"}" data-v="${x[1]}"><span class="bx" aria-hidden="true">${ok?"✓":""}</span><span><b>${lab[x[0]]} ${esc(x[1]+" "+nm(x[1]))}</b><span class="tiny mute">${x[0]==="refresh"?"You were unsure last time · ":""}about ${mins(x)} min</span></span><span class="vh">${ok?"Done":"To do"}</span></button>`};
 return `<div class="today card"><div class="spread"><b>Today's session</b>${t.tasks.length?`<span class="tiny mute">${n===t.tasks.length?"All done. See you tomorrow.":`${n} of ${t.tasks.length} done · about ${t.tasks.filter(x=>!done(x)).reduce((a,x)=>a+mins(x),0)} min left`}</span>`:""}</div>
 ${t.tasks.map(row).join("")}${week()}</div>`}

/* ---------- exam home ---------- */
function vHome(){const n=nextTopic(),t=TOP[n],r=readiness(),day=today(),dq=dueQs().length,ps=pileSize(),away=S.missed||(awayDays()>=3&&S.back!==lday(TODAY));
 const from=S.lastR==null?0:S.lastR,gain=S.lastR!=null&&r>from?r-from:0;S.lastR=r;
 let h=bar();
 if(away)h+=`<div class="welcome fade"><b class="h" style="font-size:22px">Welcome back.</b><p>You were away for a few days. Nothing is lost, and nothing piles up: the review pile waits at the same size. Today is a lighter 15-minute session.</p><div class="row"><button class="btn sm go" data-a="unmiss">Sounds good</button><button class="btn sm" data-a="replan">Change my plan</button></div></div>`;
 h+=`<div class="stack fade" style="margin-top:${away?18:0}px"><div class="hero"><div class="spread"><span class="eyebrow">Next up${t.mins?" · about "+t.mins+" min":""}</span><span class="pill">${esc(n)}</span></div>
 <h1 style="font-size:36px">${esc(nm(n))}</h1><button class="btn go" data-a="open" data-v="${n}">Continue learning</button></div>
 ${vToday(day)}
 ${ps?`<div class="pile card"><span class="pn" aria-hidden="true">${dq?"★ "+dq:"✓"}</span><span style="flex:1;min-width:180px"><b>${dq?`${dq} question${dq>1?"s":""} to review`:"Review pile clear for today"}</b><span class="mute small">${dq?"You missed or guessed these before. A few minutes now makes them stick.":`${ps} question${ps>1?"s":""} come${ps>1?"":"s"} back on later days.`}</span></span>${dq?`<button class="btn sm" data-a="review">Review ${Math.min(10,dq)}</button>`:""}</div>`:""}
 <div class="row card"><div class="ring" data-t="${tier(r)}" style="--p:${from}" data-v="${from}%" data-from="${from}" data-to="${r}"></div><div style="flex:1;min-width:170px"><b>${isTrack()?"Track progress":"Exam readiness"}</b>${gain?` <span class="xp">+${gain}% since last time</span>`:""}<div class="mute small">${passed()} of ${ORDER.length} ${unit()}s passed · ${daysTo()} days to ${fmtS(S.date)} · ${S.mins} min a day</div></div><button class="btn sm" data-a="replan">Plan</button></div>
 <div class="grid3"><button class="tile t-notes" data-a="go" data-v="notes">${ic("book")}<b>Study notes</b><span>${ORDER.length} ${unit()}s</span></button><button class="tile t-prac" data-a="go" data-v="practice">${ic("check")}<b>Practice</b><span>${M.questions} questions</span></button><button class="tile t-cases" data-a="go" data-v="cases" ${D.cases.length?"":"disabled"}>${ic("users")}<b>Case studies</b><span>${D.cases.length||"None yet"}</span></button></div>
 ${pageMeta()}</div><div class="demo"><span>Prototype controls:</span><button data-a="miss">Simulate days away</button><button data-a="reset">Reset this exam</button></div>${footer()}`;
 return h}

/* ---------- study notes list ---------- */
const stLabel=id=>({done:'<div><span class="sp done">✓ Passed</span></div>',weak:'<div><span class="sp weak">◐ Refresh soon</span></div>',read:'<div><span class="sp read">○ Read, not tested</span></div>'})[S.progress[id]]||"";
function vNotes(){let h=bar("home",M.code)+`<div class="stack fade" style="gap:8px;margin-bottom:10px"><h1>Study notes</h1><p class="mute">Read a ${unit()}, or test yourself if you think you already know it.</p>${pageMeta(`<span>${ORDER.length} ${unit()}s</span>`)}${M.mode==="classic"?`<p class="classic-note">These notes are organised by domain. They're being rewritten into one short lesson per objective; tests and practice already work per ${unit()}.</p>`:""}</div>`;
 h+=D.domains.map(d=>{const dn=d.tasks.filter(id=>S.progress[id]==="done").length,pc=Math.round(100*dn/Math.max(1,d.tasks.length));
  const domRow=M.mode==="lessons"?`<div class="topic dov"><span class="tid">${ic("layers",'style="width:20px;height:20px;stroke:var(--teal)"')}</span><div class="tn">${domWord()} overview, deep dive and cheat sheet</div><div class="acts"><button class="btn sm" data-a="dpage" data-v="${d.id}">Open</button></div></div>`
   :M.mode==="classic"?`<div class="topic dov"><span class="tid">${ic("book",'style="width:20px;height:20px;stroke:var(--teal)"')}</span><div class="tn">Read the ${domWord().toLowerCase()} ${d.id} notes<div class="tiny mute">${(D.domainPages[d.id]||{}).mins||"—"} min · ${((D.domainPages[d.id]||{}).toc||[]).length} sections</div></div><div class="acts"><button class="btn sm" data-a="dpage" data-v="${d.id}">Read</button></div></div>`:"";
  return `<section class="dom"${dc(d)}><button aria-expanded="${!!S.open[d.id]}" data-a="fold" data-v="${d.id}"><span><span class="eyebrow">${domWord()} ${d.id}${d.weight?" · "+esc(d.weight)+" of the exam":""}</span><div class="dt">${esc(d.title)}</div><div class="mbar"><i style="width:${pc}%"></i></div><div class="tiny mute" style="margin-top:4px">${dn} of ${d.tasks.length} passed</div></span><span class="h" style="font-size:28px;color:var(--teal)">${S.open[d.id]?"−":"+"}</span></button>
  ${S.open[d.id]?domRow+d.tasks.map(id=>{const t=TOP[id];const canRead=M.mode!=="classic";return `<div class="topic"><span class="tid">${esc(id.replace(/^m(\d+)-l/,"$1."))}</span><div class="tn" title="${esc(t.title)}">${esc(nm(id))}<div class="tiny mute">${t.mins?t.mins+" min · ":""}${(t.qids||[]).length} questions</div>${stLabel(id)}</div><div class="acts">${canRead?`<button class="btn sm" data-a="open" data-v="${id}">Read</button>`:""}<button class="btn sm" data-a="test" data-v="${id}" ${(t.qids||[]).length?"":"disabled"}>Test</button></div></div>`}).join(""):""}</section>`}).join("");
 return h+footer()}

/* ---------- domain page: lessons-mode overview, or classic full notes ---------- */
const slug=s=>"h-"+s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
function vDomain(){const d=D.domains.find(x=>x.id===S.dom),p=D.domainPages[d.id]||{};
 if(M.mode==="classic"){const toc=p.toc||[];
  return `<div class="mob">${bar("notes","Study notes")}<div class="rprog"><i class="rp"></i></div></div><div class="desk"><aside class="side">${domainNav(d.id)}</aside>
  <article class="read fade"${dc(d)}><div class="lhead"><span class="eyebrow">${domWord()} ${d.id}${d.weight?" · "+esc(d.weight)+" of the exam":""}</span><h1>${esc(d.title)}</h1>${pageMeta(`<span>${p.mins||"—"} min read</span><span>${d.tasks.length} ${unit()}s</span>`)}</div>
  <div class="md classic" id="classic">${p.classicHtml||"<p>No notes yet.</p>"}</div>
  <div class="stack" style="padding-top:26px"><button class="btn go full" data-a="test" data-v="${d.tasks.find(id=>(TOP[id].qids||[]).length)||d.tasks[0]}">Test yourself on this ${domWord().toLowerCase()}</button></div>${footer()}</article>
  <aside class="side"><div class="sl">On this page</div><nav class="toc" aria-label="Sections">${toc.map((h,i)=>`<a href="#${slug(h)}" class="${i?"":"on"}" data-a="nav">${esc(h.replace(/[*_`]/g,""))}</a>`).join("")}</nav><div class="tiny mute" style="margin-top:6px">Reading progress</div><div class="rprog"><i class="rp"></i></div></aside></div>`}
 return bar("notes","Study notes")+`<article class="read fade dpg"${dc(d)}><div class="lhead"><span class="eyebrow">${domWord()} ${d.id}${d.weight?" · "+esc(d.weight)+" of the exam":""}</span><h1>${esc(d.title)}</h1>${pageMeta(`<span>${d.tasks.length} ${unit()}s</span>`)}</div>
 ${p.overview?`<section class="sec"><h3>Overview</h3><div class="md">${p.overview}</div></section>`:""}${p.deep?`<section class="sec"><h3>Deep dive${p.deepTitle?": "+esc(p.deepTitle):""}</h3><div class="md">${p.deep}</div></section>`:""}${p.cheat?`<section class="sec"><h3>Cheat sheet</h3><div class="md">${p.cheat}</div></section>`:""}
 <div class="stack" style="padding-top:22px"><button class="btn go full" data-a="open" data-v="${d.tasks[0]}">Start with ${esc(d.tasks[0]+" "+nm(d.tasks[0]))}</button></div>${footer()}</article>`}
function domainNav(cur){return `<div class="sl">${M.code}</div><div class="st">${domWord()}s</div><nav class="tlist">${D.domains.map(d=>`<button class="${d.id===cur?"cur":""}"${dc(d)} data-a="dpage" data-v="${d.id}"><span class="n">${d.id}</span><span>${esc(d.title)}</span><span></span></button>`).join("")}</nav><button class="back" data-a="go" data-v="notes" style="margin-top:8px">‹ All study notes</button>`}

/* ---------- lesson ---------- */
const SECNAME={use:"Real use",how:"How it works",choose:"Choose when",do:"How to do it",trap:"Exam trap",more:"Go deeper"};
function quickQ(t){const ids=t.qids||[];const e=ids.find(id=>QS[id]&&QS[id].d==="easy")||ids[0];return e?QS[e]:null}
function secList(t){if(t.classicHtml!=null)return[["s-key","Objectives"]].concat((t.toc||[]).map(h=>[slug(h),h.replace(/[*_`]/g,"")]));const l=[["s-key","Key idea"]];t.secs.forEach(s=>{l.push(["s-"+s.k,SECNAME[s.k]]);if(s.k==="choose"&&quickQ(t))l.push(["s-check","Quick check"])});if(!t.secs.some(s=>s.k==="choose")&&quickQ(t))l.push(["s-check","Quick check"]);return l}
function topicsNav(id){const d=domOf(id);return `<div class="sl">${domWord()} ${d.id}</div><div class="st">${esc(d.title)}</div><nav class="tlist"${dc(d)} aria-label="${unit()}s here">${d.tasks.map(x=>`<button class="${x===id?"cur":""}" ${x===id?'aria-current="page"':""} data-a="open" data-v="${x}"><span class="n">${esc(x.replace(/^m(\d+)-l/,"$1."))}</span><span title="${esc(TOP[x].title)}">${esc(nm(x))}</span><span class="dot ${S.progress[x]||""}"></span></button>`).join("")}</nav>`}
const tocNav=t=>`<div class="sl">On this page</div><nav class="toc" aria-label="Sections">${secList(t).map((s,i)=>`<a href="#${s[0]}" class="${i?"":"on"}" data-a="nav">${esc(s[1])}</a>`).join("")}</nav>`;
function midBlock(t){const q=quickQ(t);if(!q)return"";const ms=S.mid;
 return `<section class="sec qc" id="s-check"><h3>Quick check</h3><div class="check">${q.s?`<p class="mute small">${esc(q.s)}</p>`:""}<b>${esc(q.q)}</b>
 ${q.o.map((o,i)=>{let c="";if(ms!=null){if(i===q.c)c="right";else if(i===ms)c="wrong"}return `<button class="opt ${c}" ${ms!=null?"disabled":""} data-a="mid" data-v="${i}"><span class="l">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`}).join("")}
 ${ms!=null?`<p class="small"><b>${ms===q.c?"Yes.":"Close."}</b> ${esc(q.e)}</p>`:`<p class="tiny mute">Recalling it now, before you read on, helps it stick far better than re-reading.</p>`}</div></section>`}
function vLesson(){const id=S.topic,t=TOP[id],d=domOf(id),i=d.tasks.indexOf(id),nx=d.tasks[i+1]||((D.domains[D.domains.indexOf(d)+1]||{tasks:[]}).tasks[0]);
 let body;
 if(t.classicHtml!=null){body=`<section class="sec" id="s-key"><h3>What you'll be able to do</h3><ul class="objectives">${(t.objectives||[]).map(o=>`<li>${esc(o)}</li>`).join("")}</ul>${t.lab?`<p class="small mute">Hands-on lab: <b>${esc(t.lab)}</b></p>`:""}</section><div class="md classic">${t.classicHtml}</div>${midBlock(t)}`}
 else{body=`<section class="sec k-key" id="s-key"><h3>Key idea</h3>${t.claim?`<p class="claim">${esc(t.claim)}</p>`:""}<div class="md analogy-md">${t.keyHtml||""}</div>${(t.figs||[]).map(f=>`<figure class="fig img"><img src="${esc(f.src)}" alt="${esc(f.alt)}" loading="lazy"><figcaption>${esc(f.alt)}</figcaption></figure>`).join("")}</section>`;
  let placed=false;t.secs.forEach(s=>{body+=`<section class="sec k-${s.k}" id="s-${s.k}"><h3>${SECNAME[s.k]}</h3><div class="md md-${s.k}">${s.html}</div></section>`;if(s.k==="choose"){body+=midBlock(t);placed=true}});if(!placed)body+=midBlock(t)}
 return `<div class="mob">${bar("notes","Study notes")}<div class="spread"><span class="tiny mute">${esc(id)}${t.mins?" · "+t.mins+" min read":""}</span><button class="btn sm" data-a="drawer">${ic("menu",'style="width:18px;height:18px;stroke:currentColor"')} ${isTrack()?"Lessons":"Topics"}</button></div><div class="rprog"><i class="rp"></i></div></div>
 <div class="desk"><aside class="side">${topicsNav(id)}<button class="back" data-a="go" data-v="notes" style="margin-top:8px">‹ All study notes</button></aside>
 <article class="read fade"${dc(d)}><div class="lhead"><div class="spread"><span class="eyebrow">${domWord()} ${d.id} · ${isTrack()?"Lesson":"Topic"} ${esc(id.replace(/^m(\d+)-l/,"$1."))}</span>${S.progress[id]==="done"?'<span class="pill green">Passed</span>':S.progress[id]==="weak"?'<span class="pill amber">Refresh soon</span>':""}</div><h1>${esc(nm(id))}</h1>${nm(id)!==t.title?`<p class="objective"><span>${isTrack()?"Lesson":"Official objective"}</span>${esc(t.title)}</p>`:""}${pageMeta(`${t.mins?`<span>${t.mins} min read</span>`:""}<span>${(t.qids||[]).length} questions</span>`)}</div>
 ${body}
 <div class="stack" style="padding-top:26px">${(t.qids||[]).length?`<button class="btn go full" data-a="test" data-v="${id}">Test this ${unit()} · ${t.qids.length} questions</button>`:""}${nx?`<button class="btn full" data-a="open" data-v="${nx}">Next: ${esc(nm(nx))} ›</button>`:""}</div>${footer()}</article>
 <aside class="side">${tocNav(t)}<div class="tiny mute" style="margin-top:6px">Reading progress</div><div class="rprog"><i class="rp"></i></div></aside></div>`}
function track(){if(G.view!=="lesson"&&G.view!=="dpage")return;let ids;if(G.view==="lesson")ids=secList(TOP[S.topic]).map(s=>s[0]);else ids=[...document.querySelectorAll(".toc a")].map(a=>a.getAttribute("href").slice(1));
 let cur=0;ids.forEach((s,i)=>{const el=document.getElementById(s);if(el&&el.getBoundingClientRect().top<140)cur=i});
 document.querySelectorAll(".toc a").forEach((a,i)=>a.classList.toggle("on",i===cur));const pc=Math.min(100,100*sTop()/Math.max(1,fullH()-viewH()));document.querySelectorAll(".rp").forEach(e=>e.style.width=pc+"%")}
SC.addEventListener("scroll",track,{passive:true});
function anchorHeadings(){document.querySelectorAll(".md.classic h2").forEach(h=>{h.id=slug(h.textContent.trim())})}

/* ---------- practice, cases, tests ---------- */
function vPractice(){const weak=ORDER.filter(id=>S.progress[id]==="weak"),n=Math.min(40,M.questions),dq=dueQs().length;
 return bar("home",M.code)+`<div class="stack fade"><h1>Practice</h1><p class="mute">Every answer explains why each option is right or wrong.</p>${pageMeta(`<span>${M.questions} questions</span>`)}
 ${dq?`<button class="door" data-a="review"${oc("flag")}><span class="ic">${ic("star")}</span><span><b>Review pile · ${Math.min(10,dq)} question${dq>1?"s":""}</b><span class="mute small">${dq} due: questions you missed or guessed. Get one right with confidence and it moves on.</span></span><span class="arrow">›</span></button>`:""}
 <button class="door lead" data-a="assess"${oc("k-key")}><span class="ic">${ic("check")}</span><span><b>Skill check · up to 12 questions</b><span class="mute small">About 10 minutes across the ${isTrack()?"modules":"domains"}. Updates your progress.</span></span><span class="arrow">›</span></button>
 ${weak.length?`<button class="door" data-a="test" data-v="${weak[0]}"${oc("part")}><span class="ic">${ic("alert")}</span><span><b>Refresh weak ${unit()}s</b><span class="mute small">${weak.length} marked "refresh soon", starting with ${esc(weak[0]+" "+nm(weak[0]))}.</span></span><span class="arrow">›</span></button>`:""}
 ${pexams().length?pexams().map(pxDoor).join(""):n>=10?`<button class="door" data-a="xstart"${oc("m3")}><span class="ic">${ic("clock")}</span><span><b>Practice exam · ${n} questions · ${Math.round(n*1.1)} min</b><span class="mute small">Timed, no feedback until the end, scored against ${M.passThreshold}%.</span></span><span class="arrow">›</span></button>`:""}
 ${D.cases.length?`<button class="door" data-a="go" data-v="cases"${oc("k-use")}><span class="ic">${ic("users")}</span><span><b>Case studies</b><span class="mute small">${D.cases.length} real-world scenarios that span several ${unit()}s.</span></span><span class="arrow">›</span></button>`:""}</div>${footer()}`}
function vCases(){return bar("home",M.code)+`<div class="stack fade"><h1>Case studies</h1><p class="mute">One realistic situation, several decisions. This is how the knowledge gets used at work.</p>${pageMeta()}
 ${D.cases.map(c=>{const ds=c.taskIds.map(id=>TOP[id]?domOf(id):null).filter(Boolean);
 return `<article class="case-card"${ds[0]?dc(ds[0]):""}>${ds.length?`<div class="stripe" aria-hidden="true">${ds.map(d=>`<i${dc(d)}></i>`).join("")}</div>`:""}<span class="eyebrow">${c.mins||10} min · ${c.qs.length} decisions</span><h2>${esc(c.title)}</h2><p class="mute small">${esc(c.desc)}</p>
 ${tkChips(c.taskIds)}
 ${c.chars.length?`<div class="people">${c.chars.map(p=>`<div><span class="av" aria-hidden="true">${initials(p.name)}</span><b>${esc(p.name)}</b><span>${esc(p.role)}</span><p>${esc(p.concern||"")}</p></div>`).join("")}</div>`:""}<button class="btn go" data-a="case" data-v="${c.id}">Work through it</button></article>`}).join("")}</div>${footer()}`}
const initials=n=>esc(String(n||"").split(/\s+/).map(w=>w[0]||"").join("").slice(0,2).toUpperCase());
const tkChips=ids=>ids.length?`<div class="tks" aria-label="${isTrack()?"Lessons":"Topics"} covered">${ids.map(id=>{const d=TOP[id]?domOf(id):null;return `<span class="tk"${d?dc(d):""}${TOP[id]?` title="${esc(nm(id))}"`:""}>${esc(id)}</span>`}).join("")}</div>`:"";
/* the case stays in view while the learner decides: open on the first question, folded after */
function caseBox(c,open){const d=c.taskIds.map(id=>TOP[id]?domOf(id):null).find(Boolean);
 return `<details class="case"${d?dc(d):""}${open?" open":""}><summary><span class="ic">${ic("users")}</span><span><span class="who">The situation</span><b>${esc(c.title)}</b></span></summary>
 <div class="cbody">${c.bg?`<p>${esc(c.bg)}</p>`:""}${c.chars.length?`<div class="cpeople">${c.chars.map(p=>`<span><span class="av" aria-hidden="true">${initials(p.name)}</span><span><b>${esc(p.name)}</b><small>${esc(p.role)}</small></span></span>`).join("")}</div>`:""}${tkChips(c.taskIds)}</div></details>`}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function start(mode,items,extra){items=items.filter(Boolean);if(!items.length){toast("No questions for this yet");return}S.test=Object.assign({mode,items,i:0,pick:null,sure:null,res:[],answers:[]},extra||{});go("test")}
const startTopic=id=>start("topic",(TOP[id].qids||[]).map(q=>QS[q]),{topic:id});
function startAssess(){const per=Math.max(2,Math.ceil(12/D.domains.length)),items=[];D.domains.forEach(d=>{shuffle(d.tasks.filter(id=>(TOP[id].qids||[]).length)).slice(0,per).forEach(id=>{const ids=TOP[id].qids;items.push(QS[ids.find(q=>QS[q].d!=="hard")||ids[0]])})});start("check",items.slice(0,12))}
function startExam(){const n=Math.min(40,M.questions);start("exam",shuffle(Object.values(QS)).slice(0,n),{ends:Date.now()+Math.round(n*1.1)*60e3})}
const startCase=id=>start("case",D.cases.find(x=>x.id===id).qs,{caseId:id});
function head(t){const back=t.mode==="topic"?"notes":t.mode==="case"?"cases":t.mode==="review"||t.mode==="one"?"home":"practice",label={topic:(isTrack()?"Lesson ":"Topic ")+t.topic,check:"Skill check",exam:"Practice exam",case:"Case study",review:"Review pile",one:"From search"}[t.mode];
 return bar(back,"Leave")+`<div class="qprog">${t.items.map((_,i)=>`<i class="${i<t.res.length?(t.res[i].ok?"r":"w"):t.mode==="exam"&&t.answers[i]!=null?"c2":i===t.i?"c":""}"></i>`).join("")}</div>
 <div class="spread"><span class="eyebrow">${label} · question ${t.i+1} of ${t.items.length}</span>${t.mode==="exam"?`<span class="pill">${ic("clock",'style="width:14px;height:14px;stroke:currentColor"')} <span id="tleft">--:--</span></span>`:""}</div>`}
function vTest(){const t=S.test,q=t.items[t.i];if(!q)return vResult();
 if(t.mode==="exam"){const pk=t.answers[t.i];
  return `<div class="stack fade">${head(t)}${q.s?`<p class="mute">${esc(q.s)}</p>`:""}<h2>${esc(q.q)}</h2><div class="stack" style="gap:8px">${q.o.map((o,i)=>`<button class="opt ${pk===i?"picked":""}" data-a="xans" data-v="${i}"><span class="l">${"ABCDEF"[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>
 ${ck?`<div class="fb fade ${ok?"ok":"no"}" role="status"><b><span class="si" aria-hidden="true">${ok?"✓":"✕"}</span>${pk==null?"You didn't pick an answer. The right one is "+"ABCDEF"[q.c]+".":ok?"Correct.":"Not quite. The right answer is "+"ABCDEF"[q.c]+"."}</b><p class="why">${esc(q.e)}</p>${credit(q)}</div>`:""}
 <div class="row"><button class="btn" data-a="xprev" ${t.i?"":"disabled"}>‹ Previous</button><button class="btn go" style="flex:1" data-a="xnext">${t.i+1<t.items.length?"Next ›":"Finish and score"}</button></div></div>`}
 const answered=t.sure!=null,c=t.mode==="case"?D.cases.find(x=>x.id===t.caseId):null;
 let h=`<div class="stack fade">${head(t)}${c?caseBox(c,t.i===0):""}${q.s?`<p class="mute">${esc(q.s)}</p>`:""}<h2>${esc(q.q)}</h2>
 <div class="stack" style="gap:8px">${q.o.map((o,i)=>{let cl="";if(answered){if(i===q.c)cl="right";else if(i===t.pick)cl="wrong"}else if(i===t.pick)cl="picked";return `<button class="opt ${cl}" ${answered?"disabled":""} data-a="ans" data-v="${i}"><span class="l">${"ABCDEF"[i]}</span><span>${esc(o)}</span></button>`}).join("")}</div>`;
 if(t.pick!=null&&!answered)h+=`<div class="stack fade" style="gap:8px"><b>How sure are you?</b><div class="sure"><button class="btn" data-a="sure" data-v="1">I know it</button><button class="btn" data-a="sure" data-v="0">I'm guessing</button></div><p class="tiny mute">Rating your confidence shows us what to bring back for review.</p></div>`;
 if(answered){const ok=t.pick===q.c,msg=ok&&t.sure?"Correct, and you knew it.":ok?"Correct, but you were guessing. We'll bring this back to lock it in.":t.sure?"Not quite, and you felt sure. That's the most useful kind of mistake to catch now.":"Not quite. Good call flagging it as a guess.";
  const tid=Q2T[q.id];const st=ok&&t.sure?"ok":ok?"part":"no";h+=`<div class="fb fade ${st}" role="status"><b><span class="si" aria-hidden="true">${{ok:"✓",part:"◐",no:"✕"}[st]}</span>${msg}</b>${q.on&&q.on[t.pick]?`<p class="why">${esc(q.on[t.pick])}${ok?"":" "+esc(q.on[q.c]||"")}</p>`:""}<p class="why">${esc(q.e)}</p>${credit(q)}${!ok&&tid&&t.mode!=="topic"&&M.mode!=="classic"?`<button class="plink" data-a="open" data-v="${tid}">Read ${esc(tid+" "+nm(tid))} ›</button>`:""}</div><button class="btn go full" data-a="next">${t.i+1<t.items.length?"Next question":"See my result"}</button>`}
 return h+`</div>`}
function finish(){const t=S.test;if(t.mode==="exam"){t.res=t.items.map((q,i)=>({ok:t.answers[i]===q.c,sure:true}));t.items.forEach((q,i)=>pile(q,t.res[i].ok,true))}
 if(t.mode==="review")did("review","pile");
 const r=t.res.filter(x=>x.ok).length,n=t.items.length,shaky=t.res.filter(x=>x.ok&&!x.sure).length;
 if(t.mode==="topic"){const pass=r===n;S.progress[t.topic]=pass?"done":"weak";if(!pass||shaky)S.review[t.topic]=1;else delete S.review[t.topic];toast("✓ Progress saved");did("test",t.topic);did("refresh",t.topic)}
 else if(t.mode==="check")t.items.forEach((q,i)=>{const id=Q2T[q.id];if(!id)return;if(t.res[i].ok&&t.res[i].sure)S.progress[id]="done";else{S.progress[id]="weak";S.review[id]=1}});
 t.done={r,n,shaky};save()}
function vResult(){const t=S.test;if(!t.done)finish();const{r,n,shaky}=t.done,pc=Math.round(100*r/n),pass=r===n;
 if(t.mode==="exam"){const by={};t.items.forEach((q,i)=>{const b=by[q.dom]=by[q.dom]||{r:0,n:0};b.n++;if(t.res[i].ok)b.r++});const ok=pc>=M.passThreshold;
  return bar("practice","Practice")+`<div class="result fade"><div class="eyebrow">Practice exam complete</div><div class="ring big" data-t="${tier(pc)}" style="--p:0" data-v="0%" data-from="0" data-to="${pc}"></div><h1>${ok?"That's a pass.":"Not a pass yet."}</h1><p class="mute">You scored ${r} of ${n}. The pass mark is ${M.passThreshold}%.</p>
  <div class="sched">${D.domains.map(d=>{const b=by[d.id]||{r:0,n:0};return b.n?`<div${dc(d)}><b>${domWord()} ${d.id}</b><span>${b.r} of ${b.n} correct · ${esc(d.title)}</span></div>`:""}).join("")}</div>
  <div class="row" style="width:100%"><button class="btn go" style="flex:1" data-a="go" data-v="notes">Study notes</button><button class="btn" style="flex:1" data-a="go" data-v="practice">Practice</button></div>
  <div class="stack" style="width:100%;text-align:left;gap:10px"><h2>Review your answers</h2>${t.items.map((q,i)=>{const pk=t.answers[i],ok=pk===q.c;return `<div class="fb ${ok?"ok":"no"}"><b><span class="si" aria-hidden="true">${ok?"✓":"✕"}</span>${i+1}. ${esc(q.q)}</b><p class="why">${pk==null?"You skipped this one.":"You chose "+"ABCDEF"[pk]+": "+esc(q.o[pk])+"."}${ok?"":" The right answer is "+"ABCDEF"[q.c]+": "+esc(q.o[q.c])+"."}</p><p class="why">${esc(q.e)}</p>${credit(q)}</div>`}).join("")}</div></div>${footer()}`}
 const back=t.mode==="topic"?"notes":t.mode==="case"?"cases":"home",again=t.res.filter(x=>!(x.ok&&x.sure)).length,qw=k=>`${k} question${k===1?"":"s"}`;
 const headline=t.mode==="check"?"Here's where you stand.":t.mode==="review"?(again?"Pile shrinking.":"Cleared for today."):pass&&!shaky?"Locked in.":pass?"Right, but a little shaky.":"Nearly there.";
 const blurb=t.mode==="check"?`You got ${r} of ${n}. What you answered confidently is marked done; the rest is flagged to study first.`:t.mode==="review"?`${qw(n-again)} moved on; ${again?qw(again)+" come back tomorrow":"nothing comes back tomorrow"}. ${pileSize()} left in your pile.`:pass&&!shaky?"You got every one and you knew it.":pass?`You guessed ${shaky}. We'll bring ${shaky>1?"them":"it"} back in your review pile.`:"The explanations show the gap. A quick re-read usually fixes it.";
 return bar(back,"Done")+`<div class="result fade"><div class="eyebrow">${{topic:(isTrack()?"Lesson ":"Topic ")+t.topic,check:"Skill check",case:"Case study",review:"Review pile",one:"Question"}[t.mode]} complete</div><div class="ring big" data-t="${tier(pc)}" style="--p:0" data-v="0/${n}" data-from="0" data-to="${pc}" data-n="${r}" data-suf="/${n}"></div><h1>${headline}</h1><p class="mute">${blurb}</p>
 <div class="sched"><div><b>Tomorrow</b><span>${again?`${qw(again)} back in your review pile`:"Nothing from this comes back"}</span></div><div><b>Then</b><span>${again?"Again after 4 and 10 days, until you answer with confidence":"Answered with confidence, so they move on"}</span></div></div>
 <div class="row" style="width:100%">${t.mode==="topic"&&!pass&&M.mode!=="classic"?`<button class="btn go" style="flex:1" data-a="open" data-v="${t.topic}">Re-read ${esc(t.topic)}</button>`:""}<button class="btn ${t.mode==="topic"&&!pass&&M.mode!=="classic"?"":"go"}" style="flex:1" data-a="go" data-v="${t.mode==="check"?"home":back}">${t.mode==="check"?"See my plan":"Continue"}</button></div></div>${footer()}`}
/* ---------- fixed practice exams (index.json practiceExams): own questions, a clock that can be paused,
   a question grid, and no answers until the end. An attempt is saved, so a reload resumes it, paused. ---------- */
const REPO="https://github.com/ajeetchouksey/ajch_skillup/issues/new";
const pexams=()=>D.practiceExams||[],pxDef=()=>pexams().find(x=>x.id===G.px)||pexams()[0];
function pxState(id){if(!S.px||typeof S.px!=="object"||Array.isArray(S.px))S.px={};return S.px[id]=S.px[id]||{}}
const clock=s=>{s=Math.max(0,Math.round(s));return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`};
const nOf=(o,n)=>{let k=0;for(let i=0;i<n;i++)if(o[i]!=null)k++;return k};
const askUrl=()=>`${REPO}?template=suggest-question.yml&title=${encodeURIComponent(M.code+": question suggestion")}`;
const reportUrl=q=>`${REPO}?template=report-question.yml&title=${encodeURIComponent("Problem with "+q.id)}&question=${encodeURIComponent(q.id)}`;
const out=(u,label)=>/^https:\/\//.test(u||"")?`<a class="xlink" href="${esc(u)}" target="_blank" rel="noopener">${label} ↗</a>`:"";
function pxDoor(x){const st=pxState(x.id),c=st.cur,l=st.last,n=x.qs.length;
 return `<button class="door lead" data-a="pxopen" data-v="${esc(x.id)}"${oc("m3")}><span class="ic">${ic("clock")}</span><span><b>${esc(x.title)} · ${n} questions · ${x.minutes} min</b><span class="mute small">${c?`In progress: ${nOf(c.a,n)} of ${n} answered, ${clock(c.left)} left.`:l?`Last result: ${l.r} of ${n}, ${esc(fmt(l.at))}.`:"New questions that aren't in the lessons. Answers come at the end."}</span></span><span class="arrow">›</span></button>`}
const checkedLine=q=>`${q.src&&q.src.on?`Source read on ${esc(fmt(q.src.on))}. `:""}${q.by?`Checked by ${esc(q.by)}.`:"Not yet checked by a person."}${q.from?` Suggested by ${esc(q.from)}.`:""}`;
/* under an explanation, once the learner has answered; nothing for questions without a source */
const credit=q=>q.src?`<p class="qsrc">${out(q.src.u,"Source: "+esc(q.src.t))}${out(reportUrl(q),"Report a problem")}<span class="tiny mute">${checkedLine(q)}</span></p>`:"";
function vPx(){const x=pxDef(),st=pxState(x.id),n=x.qs.length,c=st.cur,ck=x.qs.filter(q=>q.by).length;
 return bar("practice","Practice")+`<div class="stack fade pxs"><div class="eyebrow">${esc(M.code)}</div><h1>${esc(x.title)}</h1><p class="mute">${n} questions in ${x.minutes} minutes, spread over the ${isTrack()?"modules":"domains"} like the real exam. None of them appear in the lessons.</p>
 <ul class="pxl"><li>You see the answers only after you finish.</li><li>You can pause the clock, skip a question, or mark it and come back.</li><li>Your answers are kept in this browser, so you can leave and carry on later.</li><li>Afterwards, every option is explained, with a link to the source.</li></ul>
 <div class="row">${c?`<button class="btn go" data-a="pxgo">Continue · ${nOf(c.a,n)} of ${n} answered</button><button class="btn" data-a="pxnew">Start again</button>`:`<button class="btn go" data-a="pxnew">${st.last?"Take it again":"Start the exam"}</button>`}${st.last&&!c?`<button class="btn" data-a="pxres">See my last result</button>`:""}</div>
 <div class="pxnote"><b>${ck===n?"Checked by people":ck?`${ck} of ${n} questions checked by a person`:"Not yet checked by a person"}</b><p class="small">These are original questions, written from public documentation. They aren't real exam questions. Each one links to its source. If something looks wrong, please report it from the results page.</p><p class="small">${out(askUrl(),"Suggest a question of your own")} You'll be credited by name when it's used.</p></div></div>${footer()}`}
function vPxRun(){const x=pxDef(),st=pxState(x.id),c=st.cur;if(!c)return st.last?vPxResult():vPx();
 const n=x.qs.length,q=x.qs[c.i],pk=c.a[c.i],open=n-nOf(c.a,n);
 const top=`<div class="pxbar"><span class="eyebrow">Question ${c.i+1} of ${n}</span><span class="pxclock"><span id="pxt" role="timer" aria-label="Time left">${clock(c.left)}</span><button class="btn sm" data-a="pxpause">${G.run?"Pause":"Resume"}</button></span></div>`;
 if(!G.run)return bar("px","Leave")+`<div class="stack fade">${top}<div class="pxpaused"><h1>Paused</h1><p class="mute">${clock(c.left)} left. ${n-open} of ${n} answered. The question is hidden while the clock is stopped.</p><button class="btn go" data-a="pxpause">Carry on</button></div></div>`;
 const turned=G.pq!==c.i;G.pq=c.i; // fade in a new question, not every tap on an answer
 return bar("px","Leave")+`<div class="pxrun"><div class="stack${turned?" fade":""}">${top}${q.s?`<p class="pxs-s">${esc(q.s)}</p>`:""}<h2>${esc(q.q)}</h2>
 <div class="stack" role="group" aria-label="Answers" style="gap:8px">${q.o.map((o,i)=>`<button class="opt ${pk===i?"picked":""}" aria-pressed="${pk===i}" data-a="pxans" data-v="${i}"><span class="l">${"ABCDEF"[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>
 <div class="row pxnav"><button class="btn" data-a="pxat" data-v="${c.i-1}" ${c.i?"":"disabled"}>‹ Previous</button><button class="btn" aria-pressed="${!!c.m[c.i]}" data-a="pxmark">${c.m[c.i]?"★ Marked":"☆ Mark"}</button>${c.i+1<n?`<button class="btn go" data-a="pxat" data-v="${c.i+1}">Next ›</button>`:`<button class="btn go" data-a="pxend">Finish</button>`}</div></div>
 <aside class="pxside" aria-label="All questions"><div class="sl">All questions</div><div class="pxgrid">${x.qs.map((_,i)=>{const a=c.a[i]!=null,m=!!c.m[i];return `<button class="${a?"a":""}${m?" m":""}${i===c.i?" cur":""}" ${i===c.i?'aria-current="true"':""} data-a="pxat" data-v="${i}" aria-label="Question ${i+1}, ${a?"answered":"not answered"}${m?", marked":""}">${i+1}</button>`}).join("")}</div>
 <p class="tiny mute">${n-open} answered · ${open} open · ${nOf(c.m,n)} marked ★</p><button class="btn full" data-a="pxend">Finish the exam</button></aside></div>`}
function pxEnd(){const x=pxDef(),c=pxState(x.id).cur;if(!c)return;const n=x.qs.length,open=n-nOf(c.a,n),m=nOf(c.m,n);
 sheet(`<h2 style="font-size:26px">Finish the exam?</h2><p>${open?`<b>${open} question${open===1?" has":"s have"} no answer</b> and will count as wrong.`:"You've answered every question."}${m?` You marked ${m} to look at again.`:""}</p><p class="mute small">After this you'll see your score and all the answers.</p><button class="btn go full" data-a="pxdone">Finish and see my result</button><button class="btn full" data-a="undrawer">Keep going</button>`)}
function pxFinish(){const x=pxDef(),st=pxState(x.id),c=st.cur;if(!c)return;const n=x.qs.length;let r=0;
 x.qs.forEach((q,i)=>{const ok=c.a[i]===q.c;if(ok)r++;pile(q,ok,true)});
 st.last={a:c.a,m:c.m,r,used:x.minutes*60-c.left,at:lday(TODAY)};delete st.cur;G.run=0;G.pf=r<n?"wrong":"all";G.fresh=1;$d("#su-drawer").hidden=true;mark();go("pexam")}
function vPxResult(){const x=pxDef(),l=pxState(x.id).last,n=x.qs.length,pc=Math.round(100*l.r/n),f=G.pf||"wrong",ok=i=>l.a[i]===x.qs[i].c,by={},fresh=G.fresh;G.fresh=0;
 x.qs.forEach((q,i)=>{const b=by[q.dom]=by[q.dom]||{r:0,n:0};b.n++;if(ok(i))b.r++});
 const sets={wrong:x.qs.map((_,i)=>i).filter(i=>!ok(i)),marked:x.qs.map((_,i)=>i).filter(i=>l.m[i]),all:x.qs.map((_,i)=>i)},list=sets[f]||sets.all;
 const weakest=D.domains.filter(d=>by[d.id]).sort((a,b)=>by[a.id].r/by[a.id].n-by[b.id].r/by[b.id].n)[0];
 const item=i=>{const q=x.qs[i],pk=l.a[i],good=ok(i),t=TOP[q.t]?q.t:null;
  return `<details class="pxq ${good?"ok":"no"}"${list[0]===i&&f!=="all"?" open":""}><summary><span class="si" aria-hidden="true">${good?"✓":"✕"}</span><span><span class="tiny mute">Question ${i+1} · ${good?"correct":pk==null?"no answer":"wrong"}${l.m[i]?" · ★ marked":""}</span>${q.s?`<span class="pxsit">${esc(q.s)}</span>`:""}<b>${esc(q.q)}</b></span></summary><div class="pxb">
  <ul class="pxo">${q.o.map((o,k)=>`<li class="${k===q.c?"right":k===pk?"wrong":""}"><b>${"ABCDEF"[k]}. ${esc(o)}</b>${k===q.c?`<span class="tag">${pk===k?"Your answer · correct":"Correct answer"}</span>`:k===pk?'<span class="tag">Your answer</span>':""}<p>${esc(q.on[k]||"")}</p></li>`).join("")}</ul>
  <p>${esc(q.e)}</p>
  <div class="pxlinks">${t&&M.mode==="lessons"?`<button class="plink" data-a="open" data-v="${esc(t)}">Read lesson ${esc(t+" "+nm(t))} ›</button>`:""}${q.src?out(q.src.u,"Source: "+esc(q.src.t)):""}${out(reportUrl(q),"Report a problem")}</div>
  <p class="tiny mute">${checkedLine(q)}</p></div></details>`};
 return bar("practice","Practice")+`<div class="result fade pxr"><div class="eyebrow">${esc(x.title)} · ${esc(fmt(l.at))}</div><div class="pxhead"><div class="ring big" data-t="${tier(pc)}" style="--p:${fresh?0:pc}" data-v="${fresh?0:l.r}/${n}" data-from="${fresh?0:pc}" data-to="${pc}" data-n="${l.r}" data-suf="/${n}"></div><div class="stack" style="gap:6px"><h1>You got ${l.r} of ${n} right.</h1><p class="mute">That's ${pc}%, in ${Math.max(1,Math.round(l.used/60))} min. ${l.r<n&&weakest?`${domWord()} ${weakest.id} is the best place to study next.`:""}</p></div></div>
 ${M.pass?`<p class="small mute">The real exam is passed with ${esc(String(M.pass).split("/")[0])} on a scale up to 1,000. That scale isn't a percentage, so use this result to find gaps, not to predict a pass.</p>`:""}
 <div class="pxdom">${D.domains.map(d=>{const b=by[d.id];return b?`<div${dc(d)}><span class="spread"><b>${domWord()} ${d.id}</b><span>${b.r} of ${b.n}</span></span><span class="small mute">${esc(d.title)}</span><span class="mbar"><i style="width:${Math.round(100*b.r/b.n)}%"></i></span></div>`:""}).join("")}</div>
 <div class="row"><button class="btn go" data-a="go" data-v="${M.mode==="lessons"?"notes":"practice"}">${M.mode==="lessons"?"Go to the lessons":"More practice"}</button><button class="btn" data-a="pxopen" data-v="${esc(x.id)}">Take it again</button></div>
 ${sets.wrong.length?`<p class="small mute">The questions you missed are in your review pile and come back tomorrow.</p>`:""}
 <h2>Look at the answers</h2><div class="chips">${[["wrong","Wrong"],["marked","Marked"],["all","All"]].map(([k,w])=>`<button aria-pressed="${f===k}" data-a="pxf" data-v="${k}">${w} · ${sets[k].length}</button>`).join("")}</div>
 <div class="stack" style="width:100%;gap:10px">${list.map(item).join("")||`<p class="mute">${f==="wrong"?"Nothing here. You got them all right.":"You didn't mark any questions."}</p>`}</div></div>${footer()}`}
/* the clock runs only while the exam is on screen; leaving the page pauses it */
let pxSaved=0;
function pxTick(){if(!G.run)return;const x=D&&pxDef(),c=x&&S.px&&S.px[x.id]&&S.px[x.id].cur;if(!c||G.view!=="pexam"){G.run=0;return}
 const now=Date.now();c.left=Math.max(0,c.left-(now-G.run)/1000);G.run=now;const el=$("#pxt");if(el){el.textContent=clock(c.left);el.classList.toggle("low",c.left<300)}
 if(!c.left){toast("Time's up");pxFinish();return}if(now-pxSaved>4000){pxSaved=now;save()}}
const TIMER=setInterval(()=>{pxTick();const el=$("#tleft");if(!el||!S||!S.test||!S.test.ends)return;const s=Math.max(0,Math.round((S.test.ends-Date.now())/1000));el.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;if(!s){S.test.i=S.test.items.length;render()}},1000);

/* ---------- search: topics, lesson text, domain notes and questions in the open exam ---------- */
const plain=h=>String(h||"").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
let IDX=null,IDXFOR=null;
function sindex(){if(IDXFOR===G.exam)return IDX;IDXFOR=G.exam;IDX=[];const add=(k,id,head,text)=>{text=plain(text);IDX.push({k,id,head:head.toLowerCase(),text,low:text.toLowerCase()})};
 ORDER.forEach(id=>{const t=TOP[id];add("topic",id,`${id} ${t.title} ${t.short||""}`,[t.claim,t.keyHtml,...(t.secs||[]).map(s=>s.html),t.classicHtml,(t.objectives||[]).join(" ")].join(" "))});
 if(M.mode==="classic")D.domains.forEach(d=>{const p=D.domainPages[d.id];if(p&&p.classicHtml)add("dom",String(d.id),`${domWord()} ${d.id} ${d.title}`,p.classicHtml)});
 Object.values(QS).forEach(q=>add("q",q.id,q.q,[q.s,...q.o].join(" ")));return IDX}
const words=q=>[...new Set(q.toLowerCase().split(/\s+/).filter(w=>w.length>1))].slice(0,6);
// A word matches only where a word starts ("ai" finds "AI" and "AI-901", not "mainly").
const wordAt=(lo,w,from)=>{for(let i=lo.indexOf(w,from||0);i>-1;i=lo.indexOf(w,i+1))if(!i||!/[a-z0-9]/.test(lo[i-1]))return i;return -1};
// Topics (and domain notes) first, then questions, each ranked by how many words hit the title.
function search(q){const ws=words(q);if(!ws.length)return{t:[],q:[]};const t=[],qq=[];
 for(const e of sindex()){if(!ws.every(w=>wordAt(e.head,w)>-1||wordAt(e.low,w)>-1))continue;(e.k==="q"?qq:t).push([ws.reduce((a,w)=>a+(wordAt(e.head,w)>-1?3:1),0),e])}
 const top=(l,n)=>l.sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]);return{t:top(t,8),q:top(qq,12)}}
// Highlight on the raw text, escaping each piece, so a match can never cut through an HTML entity.
function hl(s,ws){const lo=s.toLowerCase(),m=[];ws.forEach(w=>{for(let i=wordAt(lo,w);i>-1;i=wordAt(lo,w,i+w.length))m.push([i,i+w.length])});m.sort((a,b)=>a[0]-b[0]);
 let out="",p=0;for(const[a,b]of m){if(a<p)continue;out+=esc(s.slice(p,a))+"<mark>"+esc(s.slice(a,b))+"</mark>";p=b}return out+esc(s.slice(p))}
function snip(e,ws){const at=ws.map(w=>wordAt(e.low,w)).filter(i=>i>-1);if(!at.length)return e.text.slice(0,140)+(e.text.length>140?"…":"");const a=Math.max(0,Math.min(...at)-50);
 return (a?"…":"")+e.text.slice(a,a+150)+(a+150<e.text.length?"…":"")}
function sresults(q){if(!words(q).length)return `<p class="tiny mute">Search ${ORDER.length} ${unit()}s and ${Object.keys(QS).length} questions in ${esc(M.code)}. Try a service, an idea or an exam term.</p>`;
 const ws=words(q),r=search(q);if(!r.t.length&&!r.q.length)return `<p class="mute small">Nothing matches “${esc(q)}”. Try fewer or different words.</p>`;
 const group=(label,l)=>l.length?`<div class="sl" style="margin-top:6px">${label}</div>`+l.map(e=>srow(e,ws)).join(""):"";
 return group(isTrack()?"Lessons":"Topics",r.t)+group("Questions",r.q)}
function srow(e,ws){
  if(e.k==="q")return `<button class="sres" data-a="qone" data-v="${esc(e.id)}"><span class="tk sq" aria-hidden="true">Q</span><span><b>${hl(unmark(QS[e.id].q),ws)}</b><span class="tiny mute">Practise this question${Q2T[e.id]?" · "+esc(Q2T[e.id]):""}</span></span></button>`;
  if(e.k==="dom"){const d=D.domains.find(x=>String(x.id)===e.id);return `<button class="sres" data-a="dpage" data-v="${esc(e.id)}"><span class="tk"${dc(d)}>${domWord()[0]}${esc(e.id)}</span><span><b>${hl(d.title,ws)}</b><span class="tiny mute">${hl(snip(e,ws),ws)}</span></span></button>`}
  const d=domOf(e.id);return `<button class="sres" data-a="${M.mode==="classic"?"test":"open"}" data-v="${esc(e.id)}"><span class="tk"${dc(d)}>${esc(e.id.replace(/^m(\d+)-l/,"$1."))}</span><span><b>${hl(nm(e.id),ws)}</b><span class="tiny mute">${hl(snip(e,ws),ws)}</span></span></button>`}
function openSearch(){if(!D)return;sheet(`<div class="sl">Search ${esc(M.code)}</div><input class="search" id="sq" type="search" data-c="sq" placeholder="Topic, service or keyword" aria-label="Search ${esc(M.code)}" autocomplete="off" enterkeyhint="search"><div id="sres" aria-live="polite">${sresults(G.sq||"")}</div><button class="btn full" data-a="undrawer">Close</button>`);
 const i=$d("#sq");i.value=G.sq||"";i.focus();i.select()}

/* ---------- phone tab bar: the four places learners move between, plus search ---------- */
const TABV={home:["home"],notes:["notes","lesson","dpage"],practice:["practice","cases"]};
function tabbar(){if(!D||!["home","notes","practice","lesson","dpage","cases"].includes(G.view))return"";const dq=dueQs().length,cur=k=>TABV[k].includes(G.view)?' aria-current="page"':"";
 return `<nav class="tabbar" aria-label="${esc(M.code)} sections"><button data-a="go" data-v="home"${cur("home")}>${ic("home")}<span>Home</span></button><button data-a="go" data-v="notes"${cur("notes")}>${ic("book")}<span>Notes</span></button><button data-a="go" data-v="practice"${cur("practice")}>${ic("check")}<span>Practice</span></button>
 <button data-a="review" aria-label="Review${dq?`, ${dq} due`:""}">${ic("star")}<span>Review</span>${dq?`<i class="badge" aria-hidden="true">${dq>99?"99+":dq}</i>`:""}</button><button data-a="search">${ic("search")}<span>Search</span></button></nav>`}

/* ---------- loading an exam: a shimmer shaped like the exam home ---------- */
function vLoading(){const e=CAT.exams.find(x=>x.id===G.wait)||{},sk=h=>`<div class="skel" style="height:${h}px"></div>`;
 return `<div class="stack fade" role="status" aria-live="polite"><span class="eyebrow">Opening ${esc(e.code||"exam")}…</span>${sk(150)}${sk(120)}<div class="grid3">${sk(110)}${sk(110)}${sk(110)}</div></div>`}

/* ---------- formatting marks: questions, options and explanations are plain text that may carry **bold**,
   `code`, *emphasis* and "- " lists. render() turns them into elements here, in one place for every screen.
   Built from text nodes only, never from HTML strings. ---------- */
const MARKED=".opt>span:last-child,.why,.stack>h2,.stack>p,.fb>b,.check>b,.check>p,.cbody>p,.case-card>p";
// A mark opens after a space or bracket and closes before one, so file patterns like src/**/*.ts stay as written.
const MARK_RE=/`([^`\n]+)`|(?<![\w*/.`'"])\*\*(?=[\w"'“(`$<])((?:(?!\*\*)[^\n])*?[^\s/*])\*\*(?![\w*/.])|(?<![\w*/.`'"])\*(?=[\w"'“(])([^*\n]*[^\s/*])\*(?![\w*/.])/g;
const unmark=s=>String(s||"").replace(MARK_RE,(_,c,b,i)=>c||unmark(b||i));
function marked(s,into){let p=0;for(const m of s.matchAll(MARK_RE)){into.append(s.slice(p,m.index));p=m.index+m[0].length;
  const el=document.createElement(m[1]!=null?"code":m[2]!=null?"strong":"em");if(m[1]!=null)el.textContent=m[1];else marked(m[2]!=null?m[2]:m[3],el);into.append(el)}
 into.append(s.slice(p))}
function formatMarks(){app.querySelectorAll(MARKED).forEach(el=>{const opt=el.parentElement.classList.contains("opt");
 [...el.childNodes].forEach(n=>{if(n.nodeType!==3||!/[*`\n]/.test(n.data))return;const f=document.createDocumentFragment();
  if(opt&&n.data.includes("\n")){const c=document.createElement("code");c.className="lines";c.textContent=n.data;f.append(c)} // a file excerpt: keep its lines and indents
  else n.data.split("\n").forEach((l,i)=>{if(i)f.append(document.createElement("br"));marked(l.replace(/^(\s*)[-*] (?=\S)/,"$1• "),f)});
  n.replaceWith(f)})})}

/* ---------- router ---------- */
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
function go(v){const run=()=>{G.view=v;G.wait=null;if(OPTS.onRoute)OPTS.onRoute(v==="catalog"?null:G.exam);if(S)S.mid=null;$d("#su-drawer").hidden=true;render();toTop(0)};if(document.startViewTransition&&!calm)document.startViewTransition(run);else run()}
function render(){const tabs=tabbar();app.className="wrap"+(G.view==="pexam"&&G.run?" pxw":"")+(G.view==="lesson"||(G.view==="dpage"&&M&&M.mode==="classic")?" wide":G.view==="setup"?" setupw":G.view==="catalog"?" wide":"")+(tabs?" tabs":"");
 app.innerHTML=({catalog:vCatalog,loading:vLoading,setup:vSetup,ready:vReady,home:vHome,notes:vNotes,dpage:vDomain,lesson:vLesson,practice:vPractice,px:vPx,pexam:vPxRun,cases:vCases,test:vTest})[G.view]();
 $d("#su-tabs").innerHTML=tabs;DOCK.classList.toggle("has-tabs",!!tabs);
 if(G.view==="catalog"){const s=$("#cq");if(s)s.value=G.q}
 if(G.view==="dpage"||G.view==="lesson")anchorHeadings();formatMarks();track();save();rings();tourCheck()}
/* rings fill from where they were (home: last visit; results: zero) and count up with them */
function rings(){HOST.querySelectorAll(".ring[data-to]").forEach(el=>{const to=+el.dataset.to,from=+el.dataset.from||0,n=el.dataset.n!=null?+el.dataset.n:to,suf=el.dataset.suf||"%",n0=to?Math.round(from*n/to):0;
 const set=k=>{el.style.setProperty("--p",from+(to-from)*k);el.dataset.v=Math.round(n0+(n-n0)*k)+suf};if(calm||from===to){set(1);return}
 const t0=performance.now(),step=now=>{if(!el.isConnected)return;const k=Math.min(1,(now-t0)/900);set(1-Math.pow(1-k,3));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)})}
/* First-run tour: the first time a learner reaches an exam's home screen (right after setup) it spotlights
   the real parts of that screen, quoting their own numbers, then opens the first lesson with one tip.
   Seen/done is per account when the host passes OPTS.tour ({seen(), done()}); standalone keeps it locally.
   Replay from Page info. Tapping the highlighted element moves the tour on. */
const TOUR=OPTS.tour||{seen:()=>!!store.get("skillup:tour"),done:()=>store.set("skillup:tour",new Date().toISOString())};
const T={ui:null,i:-1,step:null,raf:0,side:"",ro:null,want:false,lesson:false,checked:false};
const narrowV=()=>document.documentElement.clientWidth<=640;
const shown=el=>{if(!el)return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0};
const txt=el=>el?el.innerText.replace(/\s+/g," ").trim():"";
function tourFacts(){const ring=$(".ring"),ready=ring&&ring.closest(".card"),t=txt($(".today")),r=txt(ready);
 return{tasks:HOST.querySelectorAll(".today .task").length,mins:(t.match(/about (\d+) min/)||[])[1]||"",passed:(r.match(/(\d+) of \d+ topics/)||[])[1]||"0",
  topics:ORDER.length,days:(r.match(/(\d+) days?/)||[])[1]||"",date:(r.match(/to ([A-Z][a-z]{2} \d{1,2})/)||[])[1]||"",perDay:(S&&S.mins)||"",
  questions:M.questions,cases:D.cases.length,code:M.code,
  lesson:txt($('.task[data-a="open"]')).replace(/^Read\s+[\d.]+\s*/,"").replace(/\s*about \d+ min.*$/,"")}}
const TSTEPS=[
 {el:()=>$(".today"),title:"Your plan for today",
  body:f=>`SkillUp turned your exam date and daily time into <b>${f.tasks} short tasks</b> for today${f.mins?`, about <b>${f.mins} minutes</b>`:""}. Finish them and today counts.`},
 {el:()=>$(".week"),title:"Build a streak",
  body:()=>"Every day you study lights up here. If you miss a few days, SkillUp starts you back with a short review instead of a pile of catch-up."},
 {el:()=>{const r=$(".ring");return r&&r.closest(".card")},title:"Watch readiness climb",
  body:f=>`It rises as you pass topic tests: <b>${f.passed} of ${f.topics}</b> so far${f.days?`, with <b>${f.days} days</b> to your exam${f.date?" on "+esc(f.date):""}`:""}. Exam date or daily time changed? Tap <b>Plan</b>.`},
 {el:()=>{const t=$(".t-notes");return t&&t.parentElement},title:"Or go your own way",
  body:f=>`<b>${f.topics} lessons</b> by exam objective, <b>${f.questions} practice questions</b> and <b>${f.cases} case studies</b>, whenever you'd rather explore than follow the plan.`},
 {el:()=>{const bar=$d(".tabbar");return narrowV()&&shown(bar)?bar:$('.ibtn[data-a="search"]')},title:()=>narrowV()?"Everything is one tap away":"Find anything",
  body:()=>narrowV()?"Home, notes, practice, your review pile and search live in this bar.":"Search every lesson and question in this exam. On a keyboard, press <b>/</b> from anywhere."},
 {el:()=>{const b=$('.btn.go[data-a="open"]');return b&&(b.closest(".card")||b)},title:"Start your first lesson",pass:true,go:"Start lesson",alt:"Not now",
  body:f=>`<b>${esc(f.lesson||"Your first topic")}</b> takes about 2 minutes: the key idea, a real example, then a quick check.`}];
const TWELCOME={title:"Your plan is ready",body:()=>`Here's how SkillUp works, in ${TSTEPS.length} quick stops. You can skip at any time.`,
 facts:f=>`<div class="su-tour-facts">${f.days?`<div><b>${f.days}</b><span>days to go</span></div>`:""}${f.perDay?`<div><b>${f.perDay}</b><span>min a day</span></div>`:""}<div><b>${f.topics}</b><span>topics</span></div></div>`};
const TLESSON={el:()=>!narrowV()&&shown($(".toc"))?$(".toc"):$(".claim")||$("#s-key"),title:"Every lesson has the same shape",last:true,go:"Got it",
 body:()=>"The key idea first, then a real use, when to choose it and how to do it. A quick check closes the lesson, and the test for this topic is next on today's plan."};
const tq=()=>{cancelAnimationFrame(T.raf);T.raf=requestAnimationFrame(tourPlace)};
function tourBuild(){const mk=c=>DOCK.appendChild(Object.assign(document.createElement("div"),{className:c}));
 const shade=mk("su-tour-shade"),blocks=[0,1,2,3].map(()=>mk("su-tour-block")),card=mk("su-tour-card enter");
 card.setAttribute("role","dialog");card.setAttribute("aria-modal","true");card.setAttribute("aria-labelledby","su-tour-title");
 T.ui={shade,blocks,card};SC.addEventListener("scroll",tq,{passive:true});addEventListener("resize",tq);
 if(window.ResizeObserver){T.ro=new ResizeObserver(tq);T.ro.observe(HOST)}}
function tourClose(){const u=T.ui;if(!u)return;cancelAnimationFrame(T.raf);SC.removeEventListener("scroll",tq);removeEventListener("resize",tq);
 if(T.ro){T.ro.disconnect();T.ro=null}u.shade.remove();u.card.remove();u.blocks.forEach(b=>b.remove());T.ui=null;T.step=null;T.i=-1}
/* Spotlight the target, block clicks around it, and keep the card on one side of it while scrolling. */
function tourPlace(){const u=T.ui;if(!u)return;const el=T.step&&T.step.el&&T.step.el(),card=u.card,W=document.documentElement.clientWidth,H=innerHeight,g=16,
 top0=SC===window?g:Math.max(g,SC.getBoundingClientRect().top+8);
 if(!el){u.shade.style.cssText=`top:${H/2}px;left:${W/2}px;width:0;height:0`;u.shade.classList.remove("su-glow");
  u.blocks.forEach((b,i)=>{b.style.cssText=i?"display:none":"inset:0"});
  card.style.left=Math.max(g,(W-card.offsetWidth)/2)+"px";card.style.top=Math.max(top0,(H-card.offsetHeight)/2)+"px";return}
 const r=el.getBoundingClientRect(),p=8,top=r.top-p,left=r.left-p,w=r.width+2*p,h=r.height+2*p,rad=(parseFloat(getComputedStyle(el).borderRadius)||12)+p;
 u.shade.style.cssText=`top:${top}px;left:${left}px;width:${w}px;height:${h}px;border-radius:${rad}px`;u.shade.classList.add("su-glow");
 const b=u.blocks;b[0].style.cssText=`left:0;top:0;width:100%;height:${Math.max(0,top)}px`;b[1].style.cssText=`left:0;top:${top+h}px;width:100%;bottom:0`;
 b[2].style.cssText=`left:0;top:${top}px;width:${Math.max(0,left)}px;height:${h}px`;b[3].style.cssText=`left:${left+w}px;top:${top}px;right:0;height:${h}px`;
 const cw=card.offsetWidth,ch=card.offsetHeight,below=top+h+14,above=top-14-ch,fitsB=below+ch<=H-g,fitsA=above>=top0;
 if(!T.side||(T.side==="below"&&!fitsB)||(T.side==="above"&&!fitsA))T.side=fitsB?"below":fitsA?"above":"dock";
 card.style.left=Math.min(Math.max(g,narrowV()?(W-cw)/2:left),W-cw-g)+"px";card.style.top=(T.side==="below"?below:T.side==="above"?above:H-ch-g)+"px"}
function tourShow(s,n,total){T.step=s;T.side="";if(!T.ui)tourBuild();const card=T.ui.card,f=tourFacts(),title=typeof s.title==="function"?s.title():s.title;
 let dots="";for(let i=0;i<total;i++)dots+=`<i class="${i<n?"done":i===n?"on":""}"></i>`;
 const eyebrow=s.el?(s.last?"Tip":`Tour · ${n+1} of ${total}`):"Welcome to "+esc(f.code),
  hint=s.el&&!s.last?`<div class="su-tour-hint">${s.pass?"Tap it to start":"Tap the highlighted area, or press Next"}</div>`:"",
  back=n>0&&!s.last?'<button type="button" class="su-tour-link" data-t="back">Back</button>':"",
  skip=s.last?"":`<button type="button" class="su-tour-link" data-t="skip">${esc(s.alt||(s.el?"Skip tour":"I'll explore"))}</button>`;
 card.classList.add("enter");card.classList.toggle("welcome",!s.el);
 card.innerHTML=`<div class="su-tour-top"><span class="su-tour-eyebrow">${eyebrow}</span>${s.last?"":`<span class="su-tour-dots" aria-hidden="true">${dots}</span>`}</div>`+
  `<h2 class="su-tour-title" id="su-tour-title">${esc(title)}</h2><p class="su-tour-body">${s.body(f)}</p>${s.facts?s.facts(f):""}${hint}`+
  `<div class="su-tour-row">${back}<span class="sp"></span>${skip}<button type="button" class="su-tour-btn go" data-t="next">${esc(s.go||(s.el?"Next":"Show me"))}</button></div>`;
 card.querySelectorAll("[data-t]").forEach(x=>x.addEventListener("click",e=>{e.stopPropagation();tourAct(x.dataset.t)}));
 const el=s.el&&s.el(),reveal=()=>{tourPlace();setTimeout(tq,600);requestAnimationFrame(()=>{card.classList.remove("enter");const nx=card.querySelector('[data-t="next"]');if(nx)nx.focus({preventScroll:true})})};
 if(!el){reveal();return}
 const r=el.getBoundingClientRect();
 if(el.closest(".tabbar")||(r.top>=80&&r.bottom<=innerHeight-card.offsetHeight-40)){reveal();return}
 el.scrollIntoView({block:"center",behavior:calm?"auto":"smooth"});setTimeout(reveal,calm?0:420)}
function tourGo(i){T.i=i;if(i<0){tourShow(TWELCOME,0,TSTEPS.length);return}const s=TSTEPS[i];
 if(!s.el()){if(i+1<TSTEPS.length)tourGo(i+1);else tourEnd();return}tourShow(s,i,TSTEPS.length)}
function tourAct(t){if(t==="skip"){tourEnd();return}if(t==="back"){tourGo(T.i-1);return}if(T.step===TLESSON){tourEnd();return}
 if(T.step&&T.step.pass){tourLesson();return}if(T.i+1<TSTEPS.length)tourGo(T.i+1);else tourEnd()}
function tourLesson(){const b=$('.btn.go[data-a="open"]');tourClose();T.lesson=true;if(b)b.click()}
function tourEnd(){T.lesson=false;tourClose();try{TOUR.done()}catch(e){}}
/* After every render: start on the first home visit (or a replay); after the first lesson opens, give one tip. */
function tourCheck(){if(T.ui)return;
 if(T.lesson&&G.view==="lesson"){T.lesson=false;setTimeout(()=>{if(!T.ui&&G.view==="lesson")tourShow(TLESSON,0,1)},calm?0:500);return}
 if(G.view!=="home"||!$(".today"))return;
 let want=T.want;if(!want&&!T.checked){T.checked=true;try{want=!TOUR.seen()}catch(e){want=false}}
 if(want){T.want=false;setTimeout(()=>{if(!T.ui&&G.view==="home")tourGo(-1)},calm?0:450)}}
function tourReplay(){$d("#su-drawer").hidden=true;T.want=true;if(G.view==="home")tourCheck();else go("home")}
const tourClick=e=>{if(!T.ui||!T.step||!T.step.el||!HOST.isConnected)return;const el=T.step.el();
 if(el&&el.contains(e.target)){e.preventDefault();e.stopPropagation();if(T.step.pass)tourLesson();else tourAct("next")}};
const tourKey=e=>{if(!T.ui)return;const k=e.key;
 if(k==="Escape"||k==="ArrowRight"||(k==="ArrowLeft"&&T.i>0&&T.step!==TLESSON)){e.preventDefault();e.stopPropagation();
  tourAct(k==="Escape"?(T.step===TLESSON?"next":"skip"):k==="ArrowRight"?"next":"back")}
 else if(k==="/")e.stopPropagation()};
document.addEventListener("click",tourClick,true);document.addEventListener("keydown",tourKey,true);
const ACT={
 go:v=>{if(v==="_back"){S.step--;render();return}if(v==="_cat"){go("catalog");return}go(v==="home"&&!S.setupDone?"setup":v)},
 cat:()=>go("catalog"),exam:v=>enter(v,()=>go(S.setupDone?"home":"setup")),
 filter:v=>{G.filter=v;render()},
 theme:()=>{const r=document.documentElement,d=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches;r.dataset.theme=d?"light":"dark"},
 info:()=>sheet(infoSheet()),undrawer:()=>{$d("#su-drawer").hidden=true},tour:()=>tourReplay(),
 pick:(v,el)=>{S[el.dataset.k]=v;render();setTimeout(()=>{S.step++;render()},240)},
 mins:v=>{S.mins=+v;render()},build:()=>{S.setupDone=true;go("ready")},replan:()=>{S.step=2;S.missed=false;go("setup")},
 assess:()=>startAssess(),xstart:()=>startExam(),case:v=>startCase(v),review:()=>startReview(),
 pxopen:v=>{G.px=v;go("px")},pxgo:()=>{G.run=Date.now();go("pexam")},pxres:()=>{G.pf="wrong";go("pexam")},
 pxnew:()=>{const x=pxDef();pxState(x.id).cur={i:0,a:{},m:{},left:x.minutes*60};G.run=Date.now();go("pexam")},
 pxpause:()=>{pxTick();G.pq=null;G.run=G.run?0:Date.now();render()},
 pxans:v=>{const c=pxState(pxDef().id).cur;if(!c)return;c.a[c.i]=+v;mark();render()},pxmark:()=>{const c=pxState(pxDef().id).cur;if(!c)return;if(c.m[c.i])delete c.m[c.i];else c.m[c.i]=1;render()},
 pxat:v=>{const x=pxDef(),c=pxState(x.id).cur;if(!c||!x.qs[+v])return;c.i=+v;render();toTop(0)},pxend:()=>pxEnd(),pxdone:()=>pxFinish(),pxf:v=>{G.pf=v;const y=sTop();render();toTop(y)},
 search:()=>openSearch(),qone:v=>start("one",[QS[v]]),
 open:v=>{S.topic=v;S.progress[v]=S.progress[v]||"read";mark();did("read",v);go("lesson")},dpage:v=>{S.dom=+v;go("dpage")},
 test:v=>startTopic(v),fold:v=>{S.open[v]=!S.open[v];render()},
 mid:v=>{S.mid=+v;mark();const y=sTop();render();toTop(y)},
 drawer:()=>sheet(topicsNav(S.topic)+tocNav(TOP[S.topic])+'<button class="btn full" data-a="undrawer">Close</button>'),nav:()=>{$d("#su-drawer").hidden=true},
 ans:v=>{S.test.pick=+v;render()},
 sure:v=>{const t=S.test,q=t.items[t.i];t.sure=v==="1";const ok=t.pick===q.c;t.res.push({ok,sure:t.sure});pile(q,ok,t.sure);mark();render()},
 next:()=>{const t=S.test;t.i++;t.pick=null;t.sure=null;render();toTop(0)},
 xans:v=>{S.test.answers[S.test.i]=+v;mark();render()},xprev:()=>{S.test.i--;render()},xnext:()=>{S.test.i++;render();toTop(0)},
 miss:()=>{S.missed=true;render()},unmiss:()=>{S.missed=false;S.back=lday(TODAY);toast("Today: a light 15 minutes");render()},
 reset:()=>{store.del("skillup:"+G.exam);load(G.exam);go("setup")}};
const OK={goal:["exam","skill","both"],exp:["new","some","hands"]};
function clean(a,v,el){if(v==null||v==="")return v;if(a==="pick")return (OK[el.dataset.k]||[]).includes(v)?v:null;if(a==="open"||a==="test")return TOP&&TOP[v]?v:null;if(a==="exam")return CAT.exams.some(x=>x.id===v)?v:null;if(a==="qone")return QS&&Object.prototype.hasOwnProperty.call(QS,v)?v:null;if(a==="pxopen")return D&&pexams().some(x=>x.id===v)?v:null;if(a==="case")return D&&D.cases.some(x=>x.id===v)?v:null;if(a==="dpage"||a==="fold")return D&&D.domains.some(d=>String(d.id)===v)?v:null;if(a==="go")return ["_back","_cat","catalog","setup","ready","home","notes","practice","cases","px"].includes(v)?v:null;if(a==="filter")return v==="track"||CAT.exams.some(x=>x.provider===v)?v:null;return /^[\w.-]{0,40}$/.test(v)?v:null}
const onClick=e=>{const el=e.target.closest("[data-a]");if(!el)return;const f=ACT[el.dataset.a];if(!f)return;if(el.tagName==="A"&&el.dataset.a!=="nav")e.preventDefault();const v=clean(el.dataset.a,el.dataset.v,el);if(v===null)return;f(v,el)};
HOST.addEventListener("click",onClick);if(DOCK!==HOST)DOCK.addEventListener("click",onClick);
$d("#su-drawer").addEventListener("click",e=>{if(e.target.id==="su-drawer")e.target.hidden=true});
// Start fetching an exam as soon as the pointer or focus reaches its card, so opening it feels instant.
const warm=e=>{const c=e.target.closest&&e.target.closest('[data-a="exam"]');if(c&&CAT.exams.some(x=>x.id===c.dataset.v))fetchExam(c.dataset.v)};
HOST.addEventListener("pointerover",warm);HOST.addEventListener("focusin",warm);
HOST.addEventListener("change",e=>{if(e.target.dataset.c==="date"){const v=String(e.target.value||"");if(/^\d{4}-\d{2}-\d{2}$/.test(v)){S.date=v;render()}}});
let sqT;DOCK.addEventListener("input",e=>{if(e.target.dataset.c!=="sq")return;G.sq=String(e.target.value||"").slice(0,60);clearTimeout(sqT);sqT=setTimeout(()=>{const r=$d("#sres");if(r)r.innerHTML=sresults(G.sq)},120)});
// "/" opens search inside an exam (not while typing); Escape closes the side sheet.
const onKey=e=>{if(!HOST.isConnected)return;const typing=/^(INPUT|TEXTAREA|SELECT)$/.test((e.target&&e.target.tagName)||"")||(e.target&&e.target.isContentEditable);
 if(e.key==="/"&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&D&&G.view!=="catalog"&&G.view!=="loading"&&G.view!=="test"&&G.view!=="pexam"){e.preventDefault();openSearch()}
 else if(e.key==="Escape"&&!$d("#su-drawer").hidden)$d("#su-drawer").hidden=true};
document.addEventListener("keydown",onKey);
HOST.addEventListener("input",e=>{if(e.target.dataset.c==="q"){G.q=String(e.target.value||"").slice(0,80);const tmp=document.createElement("div");tmp.innerHTML=vCatalog();const fresh=tmp.querySelector("#cres"),cur=$("#cres");if(fresh&&cur)cur.replaceChildren(...fresh.childNodes)}});
// deep link: /skillup/#ai901 opens that exam (old /skillup/:examId routes redirect here)
const deep=OPTS.exam||(location.hash||"").slice(1);
// An old notes, quiz or scenarios address opens that page straight away (OPTS.view), without the setup questions.
let first=["notes","practice","cases"].includes(OPTS.view)?OPTS.view:null;
const arrive=()=>{G.view=first==="cases"&&!D.cases.length?"practice":first||(S.setupDone?"home":"setup");first=null;render()};
if(enter(deep,arrive)===false)render();
return{destroy(){clearInterval(TIMER);tourClose();document.removeEventListener("click",tourClick,true);document.removeEventListener("keydown",tourKey,true);SC.removeEventListener("scroll",track);document.removeEventListener("keydown",onKey);HOST.innerHTML="";if(DOCK!==HOST)DOCK.remove()},
 openExam(id){if(id&&id!==G.exam&&id!==G.wait)enter(id,arrive);else if(!id&&G.view!=="catalog"){G.wait=null;G.view="catalog";render()}}};
}
window.SkillUpApp={start};
const standalone=document.getElementById("skillup-standalone");
if(standalone)start(standalone,{});
})();
