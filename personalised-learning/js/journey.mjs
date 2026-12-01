import { catalogue, stages, supportFor } from './catalogue.mjs';

export const planSlug = plan => plan.map(pair => pair.join('~')).join(',');
export const planRoute = plan => '#/journey?plan=' + planSlug(plan);
export const moduleRoute = (id, variant, stage = 'Learn') => '#/module/' + id + '/' + variant + '/' + stage.toLowerCase();
export const isValidAssignment = (id, variant) => Object.prototype.hasOwnProperty.call(catalogue, id) && Object.prototype.hasOwnProperty.call(catalogue[id].variants, variant);

export function parsePlan(raw) {
  if (!raw || raw.length > 200 || !/^[a-z0-9~,\-]+$/.test(raw)) return null;
  const pairs = raw.split(',').map(part => part.split('~'));
  if (!pairs.length || pairs.length > 11 || pairs.some(pair => pair.length !== 2 || !isValidAssignment(...pair))) return null;
  if (new Set(pairs.map(([id]) => id)).size !== pairs.length) return null;
  return pairs;
}

export function parseRoute(hash) {
  const [path, params] = hash.replace(/^#/, '').split('?');
  const raw = new URLSearchParams(params).get('plan');
  if (path === '/journey') return { page: 'journey', plan: parsePlan(raw), invalid: raw !== null && !parsePlan(raw) };
  if (path === '/library') return { page: 'library' };
  if (path.startsWith('/module/')) {
    const [, , id, variant = 'weather', stageName = 'learn', ...rest] = path.split('/');
    const stage = stages.find(name => name.toLowerCase() === stageName);
    if (!rest.length && stage && isValidAssignment(id, variant)) return { page: 'module', id, variant, stage };
    return { page: 'missing' };
  }
  if (path === '/' || !path || path === 'main') return { page: 'home' };
  return { page: 'missing' };
}

export function stageRecommendation(progress) {
  return stages.find(stage => stage === 'Checkpoint' ? !(progress.finished ?? progress.achieved) : !progress.stages.includes(stage)) || 'Checkpoint';
}

export function checkpointStatus(results, target, required = 2) {
  const qualifying = new Set(results.filter(r => r.mode === 'independent' && r.correct >= target && r.eligible !== false).map(r => r.set));
  return { checks: qualifying.size, achieved: qualifying.size >= required };
}

export function cleanProgress(record, setIds) {
  if (!record || typeof record !== 'object') return { stages: [], results: [], rounds: {} };
  const cleanStages = Array.isArray(record.stages) ? stages.filter(s => record.stages.includes(s)) : [];
  const cleanResults = Array.isArray(record.results) ? record.results.filter(r => r && setIds.includes(r.set) &&
    ['independent', 'supported', 'baseline', 'draft'].includes(r.mode) && Number.isInteger(r.correct) && Number.isInteger(r.attempted) &&
    r.correct >= 0 && r.correct <= r.attempted && r.attempted <= (Number.isInteger(r.total) && r.total >= 1 && r.total <= 12 ? r.total : 6)).map(r => {
      const {set, mode, correct, attempted, total, eligible, accuracy, reading, writing, clusters, date, reviewed} = r;
      return { set, mode, correct, attempted, ...(Number.isInteger(total)?{total}:{}),
        ...(typeof eligible==='boolean'?{eligible}:{}), ...(reviewed===true?{reviewed:true}:{}), ...(Number.isInteger(accuracy)?{accuracy}:{}),
        ...(Number.isInteger(reading)?{reading}:{}), ...(Number.isInteger(writing)?{writing}:{}),
        ...(Array.isArray(clusters)?{clusters:clusters.filter(Number.isInteger).slice(0,2)}:{}),
        ...(typeof date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(date)?{date}:{}) };
    }) : [];
  const rounds = {};
  for (const stage of ['Practise', 'Play', 'Apply']) {
    const value = record.rounds?.[stage];
    if (Number.isInteger(value) && value >= 0 && value <= 99) rounds[stage] = value;
  }
  return { stages: cleanStages, results: cleanResults, rounds };
}

export function studentSummary(plan, lookup, available = id => id === 'l01', options = {}) {
  const date = new Intl.DateTimeFormat('en-IE',{dateStyle:'long',timeZone:'Europe/Dublin'}).format(options.generated ?? new Date());
  const name = String(options.name??'').replace(/[\r\n]+/g,' ').slice(0,90).trim();
  const lines = ['Junior Cycle Spanish', 'Learning progress report', 'Generated: '+date, 'Student: '+(name || '________________'), ''];
  const assignedCount=options.assignedCount??plan.length;
  for (const [i,[id, variant]] of plan.entries()) {
    const mod = catalogue[id];
    lines.push((i<assignedCount?'Priority '+(i+1):'Optional practice')+' — '+id.toUpperCase()+' · '+mod.title+' — '+mod.variants[variant]);
    if (!available(id)) {
      lines.push('Planned module. Activities are not available in this release.', '');
      continue;
    }
    const p = lookup(id,variant);
    const status = p.objectiveLabel ?? (checkpointStatus(p.results,supportFor(id,variant).target).achieved?'Achieved':'In progress');
    lines.push('Stages completed: ' + (p.stages.join(', ') || 'None yet'));
    lines.push('Objective: '+status);
    if(!p.results.length)lines.push('Checkpoint attempts: none');
    for (const r of p.results) {
      const total=r.total??6;
      const score=r.mode==='draft'?(r.reviewed?'Teacher feedback recorded by learner':'Teacher review required'):r.reading!==undefined?r.correct+'/5 reading accurate':id==='e03'?r.correct+'/'+total+' attempted after returning, '+r.accuracy+' accuracy points':r.correct+'/'+total+' accurate';
      lines.push('Set '+r.set+' ('+r.mode+(r.date?', '+r.date:'')+') — '+score+', '+r.attempted+'/'+total+' attempted'
        +(r.clusters?' · '+r.clusters[0]+'/8 shops, '+r.clusters[1]+'/4 vocabulary':'')
        +(r.reading!==undefined?' · '+r.reading+'/5 reading attempted, '+r.writing+'/3 writing starters attempted':''));
    }
    const series=p.results.filter(r=>r.mode==='independent');
    if(series.length>1){
      const first=series[0],last=series[series.length-1];
      lines.push('Independent results, first → latest: '+first.correct+'/'+(first.total??6)+' → '+last.correct+'/'+(last.total??6));
    }
    lines.push('Next step: '+(p.finished?(p.achieved?'Continue to the next priority.':'Review the sample with your teacher.') : stageRecommendation(p)), '');
  }
  return lines.join('\n');
}
