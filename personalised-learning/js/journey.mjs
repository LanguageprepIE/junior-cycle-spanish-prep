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
  return stages.find(stage => stage === 'Checkpoint' ? !progress.achieved : !progress.stages.includes(stage)) || 'Checkpoint';
}

export function checkpointStatus(results, target) {
  const qualifying = new Set(results.filter(r => r.mode === 'independent' && r.correct >= target).map(r => r.set));
  return { checks: qualifying.size, achieved: qualifying.size >= 2 };
}

export function cleanProgress(record, setIds) {
  if (!record || typeof record !== 'object') return { stages: [], results: [], rounds: {} };
  const cleanStages = Array.isArray(record.stages) ? stages.filter(s => record.stages.includes(s)) : [];
  const cleanResults = Array.isArray(record.results) ? record.results.filter(r => r && setIds.includes(r.set) &&
    ['independent', 'supported'].includes(r.mode) && Number.isInteger(r.correct) && Number.isInteger(r.attempted) &&
    r.correct >= 0 && r.correct <= r.attempted && r.attempted <= 6).map(({ set, mode, correct, attempted }) => ({ set, mode, correct, attempted })) : [];
  const rounds = {};
  for (const stage of ['Practise', 'Play', 'Apply']) {
    const value = record.rounds?.[stage];
    if (Number.isInteger(value) && value >= 0 && value <= 99) rounds[stage] = value;
  }
  return { stages: cleanStages, results: cleanResults, rounds };
}

export function studentSummary(plan, lookup, available = id => id === 'l01') {
  const lines = ['Junior Cycle Spanish', 'Learning progress', ''];
  for (const [id, variant] of plan) {
    const mod = catalogue[id];
    lines.push(mod.title + ' — ' + mod.variants[variant]);
    if (!available(id)) {
      lines.push('Planned module. Activities are not available in this release.', '');
      continue;
    }
    const progress = lookup(id,variant);
    const status = checkpointStatus(progress.results, supportFor(id, variant).target);
    lines.push('Stages completed: ' + (progress.stages.join(', ') || 'None yet'));
    lines.push('Objective: ' + (status.achieved ? 'Achieved' : 'In progress'));
    for (const result of progress.results) {
      lines.push('Set ' + result.set + ' (' + result.mode + ') — ' + result.correct + '/6 accurate, ' + result.attempted + '/6 attempted');
    }
    lines.push('');
  }
  return lines.join('\n');
}
