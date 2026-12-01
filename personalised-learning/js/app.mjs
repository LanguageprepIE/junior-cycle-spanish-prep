import { catalogue, stages, supportFor, demoPlans, defaultPlan } from './catalogue.mjs';
import { parseRoute, parsePlan, planRoute, planSlug, moduleRoute, checkpointStatus, cleanProgress, stageRecommendation, studentSummary } from './journey.mjs?v=full-20261201';
import { blankState, openStorage } from './storage.mjs';
import { moduleRegistry, isAvailable } from './modules.mjs?v=exam-english-20261201';
import { stopAudio } from './audio.mjs?v=full-20261201';

const root = document.getElementById('main');
const storage = openStorage();
let state = storage.initial;
state.plan = typeof state.plan === 'string' && parsePlan(state.plan) ? state.plan : null;
let persistence = storage.save(state);
const save = () => { persistence = storage.save(state); };
const plan = () => parsePlan(state.plan);
const key = (id,variant) => id + '~' + variant;
function lookup(id,variant) {
  const progress = cleanProgress(state.progress[key(id,variant)], moduleRegistry[id].setIds(variant));
  const rule=moduleRegistry[id].settings?.(variant) ?? {target:supportFor(id,variant).target,total:6,required:2};
  const allStatus=checkpointStatus(progress.results.filter(r=>!r.set.startsWith('E01-ENG-')),rule.target,rule.required);
  const englishStatus=checkpointStatus(progress.results.filter(r=>r.set.startsWith('E01-ENG-')),4);
  const status=englishStatus.achieved?englishStatus:allStatus;
  const samples=new Set(progress.results.filter(r=>r.mode===(rule.baseline?'baseline':'draft')).map(r=>r.set)).size;
  const finished=rule.review||rule.baseline?samples>=rule.required:status.achieved;
  const stretch=id==='l02'&&checkpointStatus(progress.results,5).achieved;
  const confirmed=rule.review&&progress.results.filter(r=>r.mode==='draft'&&r.reviewed).length>=rule.required;
  const objectiveLabel=rule.review?(confirmed?'Achieved · teacher feedback recorded by learner':samples?samples+' writing sample(s) recorded · teacher review':'Writing sample pending'):
    rule.baseline?(samples?'Baseline recorded · teacher review':'Baseline pending'):stretch?'Achieved · Stretch (5/6)':status.achieved?'Achieved':'In progress';
  return {...progress,...status,achieved:status.achieved||confirmed,finished,rule,samples,objectiveLabel};
}
const action = (url, label, style = '') => `<a class="button ${style}" href="${url}">${label}</a>`;
const moduleLink = (id, variant, label = 'Open module', stage = 'Learn') => action(moduleRoute(id,variant,stage),label);
const statusCopy = () => persistence === 'local' ? 'Saved on this browser.' :
  persistence === 'session' ? 'Saved in this tab. Choose remember on a device you use yourself.' :
  'This browser is blocking storage. Your progress lasts while the page is open.';
const objective = (id, variant) => id === 'l01' ?
  catalogue.l01.objective + ' Focus on ' + catalogue.l01.variants[variant].toLowerCase() + '.' : catalogue[id].objective;

function home() {
  const ready = plan()?.some(([id]) => isAvailable(id));
  root.innerHTML = `<section class="hero"><div>
    <p class="eyebrow">Junior Cycle Spanish</p>
    <h1>Small steps.<br>Stronger Spanish.</h1>
    <p>Follow your learning journey, practise with original Spanish audio and see what you can do on your own.</p>
    <div class="actions">${action('#/journey', 'My Learning Journey', 'lime')}</div>
    </div><div class="hero-art" aria-hidden="true"><div class="coin"><span>✦</span></div><i class="orbit-dot"></i></div></section>
    <section class="section"><h2>Start listening</h2><div class="card available">
    <p class="eyebrow">Listening support · L01</p><h3>Short audio for precise details</h3>
    <p>Learn to hear the date, the forecast, an order and more. Try a worked example, an audio game and a fresh check.</p>
    <div class="actions">${ready ? action('#/journey','Continue my journey') : moduleLink('l01','weather','Start L01')}${action('#/library','Browse all modules','secondary')}</div>
    </div></section>`;
}
function library() {
  root.innerHTML = '<header class="lesson-top"><h1>Module library</h1><p>Explore the eleven modules by skill.</p></header>' +
    `<div class="catalogue">${Object.entries(catalogue).map(([id,mod]) => {
      const ready = isAvailable(id);
      const first = Object.keys(mod.variants)[0];
      return `<article class="card ${ready ? 'available' : ''}"><p class="eyebrow">${id.toUpperCase()} · ${mod.route}</p>
        <span class="status ${ready ? 'good' : ''}">${ready ? 'Available' : 'Planned'}</span><h2>${mod.title}</h2><p>${mod.objective}</p>
        <div class="actions">${id==='e01'?moduleLink(id,'english','English for Spanish Exams'):''}${ready ? moduleLink(id,first,'Open module') : action(moduleRoute(id,first),'View objective','secondary')}</div></article>`;
    }).join('')}</div>`;
}
function journey(invalid) {
  const assignments = plan();
  const ready = assignments?.filter(([id]) => isAvailable(id)) ?? [];
  const recommended = ready.find(([id,v]) => !lookup(id,v).finished);
  const completed = ready.filter(([id,v]) => lookup(id,v).finished).length;
  const nextStage = recommended && stageRecommendation(lookup(...recommended));
  root.innerHTML = `<header class="lesson-top"><h1>My Learning Journey</h1>
     <p>Work through your priorities and see which objectives you’ve achieved.</p><div class="actions"><button type="button" id="export">Generate progress report</button></div><div id="export-pane"></div></header>
     ${invalid ? '<p class="feedback error" role="alert">This journey link could not be opened. Check the original link.</p>' : ''}
     ${assignments ? `<section class="panel"><h2>Up next</h2>
       ${recommended ? `<p>${catalogue[recommended[0]].variants[recommended[1]]} · ${nextStage}</p>
          <p>${moduleRegistry[recommended[0]].activities(recommended[1])[nextStage]}</p>
          ${moduleLink(...recommended,'Continue activity',nextStage)}` :
       completed ? '<p>You’ve completed the available steps. Check the objective status for each priority.</p>' : '<p>Your assigned modules are planned. You can try L01 as extra practice in the meantime.</p>'}
       ${ready.length ? '' : moduleLink('l01','weather','Try optional L01 practice')}
       </section><section class="section"><h2>Your priorities</h2>
       <ol class="plan stack">${assignments.map(([id,v],i) => {
         const mod = catalogue[id];
         const support = supportFor(id,v);
         const ready = isAvailable(id);
         const p = ready ? lookup(id,v) : null;
         const value = p?.stages.length ?? 0;
         return `<li class="step-card"><span class="priority" aria-label="Priority ${i+1}">${i+1}</span><div>
           <span class="status ${p?.achieved ? 'good' : ''}">${p?.finished ? p.objectiveLabel : ready ? 'Available' : 'Planned'}</span>
           <h3>${mod.title}</h3><p class="meta">${mod.variants[v]} · ${support.level}</p><p>${objective(id,v)}</p>
           <p class="meta">${support.explanation}</p>
           ${ready ? `<progress value="${value}" max="5" aria-label="Stages completed"></progress><p class="meta">${value}/5 stages · ${p.rule.review||p.rule.baseline?p.samples+'/'+p.rule.required+' samples recorded':p.checks+'/'+p.rule.required+' independent checks passed'}</p>
               <details><summary>My activities</summary><ul>${stages.map(s => `<li><a href="${moduleRoute(id,v,s)}">${s} · ${moduleRegistry[id].activities(v)[s]}</a>${p.stages.includes(s) ? ' · Complete' : ''}</li>`).join('')}</ul></details>
               ${moduleLink(id,v,'Open lesson',stageRecommendation(p))}${id==='e01'&&['dual','english'].includes(v)?' '+moduleLink(id,v,'English for Spanish Exams','Learn'):''}` : '<p class="meta">Activities will appear when this module opens.</p>'}
          </div></li>`;
       }).join('')}</ol></section>` :
       `<section class="panel"><h2>Open your journey link</h2><p>Use your personal link to load your priorities. You can also start the pilot or try a sample journey.</p>
       <div class="actions">${action(planRoute(defaultPlan),'Start L01 journey')}${action('#/library','Explore modules','secondary')}</div></section>
       <section class="section"><h2>Sample journeys</h2><div class="catalogue">${demoPlans.map(d=>`<article class="card"><h3>${d.title}</h3>${action(planRoute(d.order),'Open sample','secondary')}</article>`).join('')}</div></section>`}
     <section class="section panel settings"><h2>Progress on this device</h2>
       <label><input id="remember" type="checkbox" ${state.remember ? 'checked' : ''}> Remember my journey in this browser</label>
       <p id="storage-note" class="meta" role="status">${statusCopy()} Leave this off on a shared device.</p>

     </section>`;
  root.querySelector('#remember').addEventListener('change', event => {
    state.remember = event.currentTarget.checked;
    save();
    root.querySelector('#storage-note').textContent = statusCopy() + ' Leave this off on a shared device.';
  });
  root.querySelector('#export').addEventListener('click', () => {
    const extras = Object.keys(state.progress).flatMap(slug => parsePlan(slug) ?? [])
      .filter(([id,v]) => isAvailable(id) && !assignments?.some(([a,b]) => a===id && b===v));
    const reportPlan=[...(assignments ?? []), ...extras];
    const pane = root.querySelector('#export-pane');
    pane.innerHTML = `<div class="panel section"><label for="report-name">Student name or school identifier (optional)</label><input id="report-name" maxlength="90" autocomplete="off"><p class="meta">Added only to this copy of the report.</p><label class="section" for="summary">Copy this summary into your private Teams assignment</label>
      <textarea id="summary" readonly></textarea><div class="actions"><button id="copy" type="button">Copy summary</button>
      <a class="button secondary" id="file" download="learning-progress.txt">Download .txt for Teams</a></div><p id="copy-status" role="status"></p></div>`;
    const field = pane.querySelector('#summary');
    const name=pane.querySelector('#report-name');
    name.focus();
    let url;
    function updateReport(){
      field.value=studentSummary(reportPlan,lookup,isAvailable,{name:name.value,assignedCount:assignments?.length??0});
      if(url)URL.revokeObjectURL(url);
      url=URL.createObjectURL(new Blob([field.value],{type:'text/plain;charset=utf-8'}));
      pane.querySelector('#file').href=url;
    }
    name.addEventListener('input',updateReport);
    updateReport();
    pane.querySelector('#copy').addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(field.value);pane.querySelector('#copy-status').textContent='Report copied.';}
      catch{field.focus();field.select();pane.querySelector('#copy-status').textContent='Select and copy the report manually.';}
    });
  });
}
function modulePage({id,variant,stage}) {
  const m = catalogue[id];
  const support = supportFor(id,variant);
  if (!isAvailable(id)) {
    root.innerHTML = `<section class="panel"><span class="status">Planned</span><h1>${m.title}</h1>
      <p>${m.variants[variant]} · ${support.level}</p><p>${m.objective}</p>${action('#/journey','Back to my journey')}</section>`;
    return;
  }
  const p = lookup(id,variant);
  root.innerHTML = `<header class="lesson-top"><p class="eyebrow">${m.route} · ${id.toUpperCase()}</p><h1>${m.variants[variant]}</h1>
    <p>${m.objective} ${id==='l01'?'<strong class="es-line" lang="es">Localiza el dato exacto que pide la pregunta.</strong>':''}</p></header>
    <nav class="stage-tabs" aria-label="Lesson stages">${stages.map(s => `<a ${s===stage ? 'aria-current="step"' : ''} class="${p.stages.includes(s)?'done':''}" href="${moduleRoute(id,variant,s)}">${s}</a>`).join('')}</nav>
    <div class="lesson-grid"><article class="lesson-card" data-lesson></article><aside class="panel aside">
    <p class="eyebrow">${support.level}</p><h3>Your learning goal</h3><p>${support.explanation}.</p>
    <p class="meta">${p.rule.review?'Teacher-reviewed writing samples':p.rule.baseline?'Independent starting sample':`Checkpoint target · ${p.rule.target}/${p.rule.total} in ${p.rule.required} fresh sets`}</p>
    ${action('#/journey','My journey','secondary')}
    </aside></div>`;
  moduleRegistry[id].mount(root,{variant,stage,progress:p,save(updated){
    state.progress[key(id,variant)] = cleanProgress(updated,moduleRegistry[id].setIds(variant));
    save();
  }});
}
function render(focus = false) {
  stopAudio();
  const route = parseRoute(location.hash);
  for (const a of document.querySelectorAll('[data-nav]')) {
    if (a.dataset.nav === route.page) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  }
  if (route.page === 'journey' && route.plan) {
    const signature = planSlug(route.plan);
    if (state.plan && state.plan !== signature) state = blankState();
    state.plan = signature;
    save();
    history.replaceState(null,'','#/journey');
  }
  if (route.page === 'journey') journey(route.invalid);
  else if (route.page === 'library') library();
  else if (route.page === 'module') modulePage(route);
  else if (route.page === 'home') home();
  else root.innerHTML = '<h1>Page not available</h1>' + action('#/library','Go to the module library');
  if (focus) { root.focus({preventScroll:true}); window.scrollTo(0,0); }
}
document.getElementById('reset').addEventListener('click', () => {
  if (!window.confirm('Clear this journey and its saved activity on this browser?')) return;
  storage.clear();
  state = blankState();
  persistence = storage.save(state);
  history.replaceState(null,'','#/');
  render(true);
});
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  root.focus();
});
window.addEventListener('hashchange',()=>render(true));
render();
