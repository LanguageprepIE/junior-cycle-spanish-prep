import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { catalogue, demoPlans, stages, supportFor } from '../js/catalogue.mjs';
import { checkpointSets, activityPool, clipInfo, clipQuestions, scoreResponse } from '../js/l01.mjs';
import { parsePlan, parseRoute, planRoute, checkpointStatus, cleanProgress, studentSummary } from '../js/journey.mjs';

test('sample journeys preserve module, variant and order only', () => {
  for (const {order} of demoPlans) {
    const route = parseRoute(planRoute(order));
    assert.deepEqual(route.plan, order);
  }
  for (const invalid of ['l01~weather,school-id-example', 'l01~unknown', '__proto__~weather', 'l01~weather,l01~stretch', 'l01~weather,<script>']) {
    assert.equal(parsePlan(invalid), null);
  }
  assert.equal(parseRoute('#/module/l01/weather/play').stage, 'Play');
  assert.equal(parseRoute('#/module/school-id-example/bad').page, 'missing');
  assert.equal(Object.keys(catalogue).length,11);
});

test('scores distinct independent sets and keeps blank, incorrect and correct distinct', () => {
  const [date,wx] = clipQuestions('beach','weather','Checkpoint');
  assert.equal(scoreResponse('July 13th',date),'correct');
  assert.equal(scoreResponse('13th Jul.',date),'correct');
  assert.equal(scoreResponse('13',date),'incorrect');
  assert.equal(scoreResponse('   ',date),'blank');
  assert.equal(scoreResponse('it will be sunny',wx),'incorrect');
  const times = clipQuestions('paseo','2023-weather-transport','Checkpoint');
  assert.equal(scoreResponse('10.30 a.m.',times[0]),'correct');
  const result = {set:'A',mode:'independent',correct:4,attempted:6};
  assert.deepEqual(checkpointStatus([result,result,{...result,set:'B',mode:'supported'}],4),{checks:1,achieved:false});
  assert.equal(checkpointStatus([result,{...result,set:'B'}],4).achieved,true);
  assert.equal(checkpointStatus([result,{...result,set:'B'}],5).achieved,false);
  assert.deepEqual(cleanProgress({stages:['bad'],results:[{...result,correct:8}],rounds:{Play:-1}},['A']),{stages:[],results:[],rounds:{}});
});
test('all variants have a usable route, separate balanced checkpoint sets and audio', () => {
  const audioIds = new Set();
  for (const variant of Object.keys(catalogue.l01.variants)) {
    assert.ok([4,5].includes(supportFor('l01',variant).target));
    const setIds = new Set();
    const usedClips = new Set();
    for (const set of checkpointSets(variant)) {
      setIds.add(set.id);
      for (const id of set.clips) {
        assert.ok(!usedClips.has(id),variant+' repeated '+id);
        usedClips.add(id);
        audioIds.add(id);
        assert.equal(clipQuestions(id,variant,'Checkpoint').length,3);
      }
    }
    assert.equal(setIds.size,4);
    for (const stage of stages.slice(0,4)) {
      for (const id of activityPool(variant,stage)) {
        assert.ok(!usedClips.has(id),variant+' teaches checkpoint clip '+id);
        audioIds.add(id);
        for (const q of clipQuestions(id,variant,stage)) {
          assert.ok(q.accepted && q.clue && q.clueEs && q.spanish && q.options.includes(q.answer));
        }
      }
    }
  }
  const packs = {};
  for (const id of audioIds) {
    const number = clipInfo(id).pack;
    packs[number] ??= JSON.parse(readFileSync(new URL('../assets/audio-'+number+'.json',import.meta.url)));
    const audio = Buffer.from(packs[number][id],'base64');
    assert.ok(audio.length > 5000,id);
    if (spawnSync('ffprobe',['-version']).status===0) {
      const probe = spawnSync('ffprobe',['-v','error','-select_streams','a:0','-show_entries','stream=codec_name','-of','csv=p=0','-i','pipe:0'],{input:audio,encoding:'utf8'});
      assert.equal(probe.stdout.trim(),'mp3',id);
    }
  }
  assert.equal(audioIds.size,31);
});
test('export contains generic progress information, including a planned module', () => {
  const text = studentSummary(demoPlans[0].order,() => ({stages:['Learn'],results:[{set:'L01-M1',mode:'independent',correct:4,attempted:5}]}));
  assert.match(text,/4\/6 accurate, 5\/6 attempted/);
  assert.match(text,/Planned module/);
  assert.doesNotMatch(text,/3Y-\d\d/);
});
