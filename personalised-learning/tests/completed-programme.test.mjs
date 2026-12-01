import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import { catalogue, stages } from '../js/catalogue.mjs';
import { moduleRegistry, isAvailable } from '../js/modules.mjs';
import { recordings } from '../js/extended.mjs';
import { bank, correct } from '../js/skill-lessons.mjs';
import { cleanProgress, checkpointStatus, studentSummary } from '../js/journey.mjs';

test('eleven modules, every variant, and fresh designated checkpoint banks',()=>{
  assert.equal(Object.keys(moduleRegistry).length,11);
  for(const [id,m] of Object.entries(catalogue)){
    assert.equal(isAvailable(id),true);
    if(id==='l01')continue;
    for(const variant of Object.keys(m.variants)){
      const reg=moduleRegistry[id];
      const rule=reg.settings(variant);
      const teach=new Set();
      for(const stage of stages.slice(0,4))for(let round=0;round<3;round++){
        const d=bank(id,variant,stage,round);
        assert.ok(d.items.length && d.items.every(q=>correct(q.answer,q) && q.why && q.es));
        d.audio?.forEach(x=>teach.add(x));
      }
      const sets=reg.setIds(variant);
      assert.ok(sets.length>=rule.required);
      const used=new Set();
      for(let n=0;n<sets.length;n++){
        const set=bank(id,variant,'Checkpoint',n);
        assert.equal(set.items.length,rule.total);
        set.audio?.forEach(x=>{assert.equal(teach.has(x),false);assert.equal(used.has(x),false);used.add(x);});
      }
    }
  }
});
test('all twenty-four original recordings have an MP3 asset',()=>{
  for(const [id,clip] of Object.entries(recordings)){
    const pack=JSON.parse(readFileSync(new URL('../assets/audio-'+clip.pack+'.json',import.meta.url)));
    assert.ok(Buffer.from(pack[id],'base64').length>10000);
    assert.ok(clip.script.length>100 && clip.qs.length===3);
  }
  assert.equal(Object.keys(recordings).length,24);
});
test('progress schema retains L01, tracks writing separately and reports only learner-entered identity',()=>{
  const old={set:'L01-W1',mode:'independent',correct:5,attempted:6};
  const draft={set:'draft-1',mode:'draft',correct:0,attempted:4,total:5,reviewed:true,date:'2026-12-01'};
  const results=cleanProgress({results:[old,draft]},['L01-W1','draft-1']).results;
  assert.deepEqual(results,[old,draft]);
  assert.equal(checkpointStatus([{...old,eligible:false}],4,1).achieved,false);
  const report=studentSummary([['f03','blog']],()=>({results:[draft],stages:['Apply'],finished:true,objectiveLabel:'Awaiting teacher review'}),()=>true,{name:'Learner test',generated:new Date('2026-12-01T10:00:00Z')});
  assert.match(report,/Learner test/);
  assert.match(report,/1 December 2026/);
  assert.match(report,/teacher review/);
});
