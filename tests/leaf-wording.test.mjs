import test from 'node:test';
import assert from 'node:assert/strict';
import {freshState,restoreState,PLANTS} from '../src/model.js';
import {renderActivity,learningAction} from '../src/learning.js';
import {observationRecord,notebookEntry} from '../src/research-notebook.js';
import {assetImage} from '../src/asset-catalog.js';
import {PLANT_CONCEPTS} from '../src/plant-concepts.js';
import {voiceSrc} from '../src/voice-lines.js';
import {sortLeaves} from './leaf-sort-fixture.mjs';

const oldName=/은행\s*나무|은행\s+잎|은행잎\s*잎/;

test('은행잎은 관찰, 두 기준 분류, 짝 찾기, 그림 설명과 연구 노트에서 이름이 같다',()=>{
  const s=freshState(),u={};
  assert.equal(PLANTS.find(p=>p.id==='ginkgo').name,'은행잎');
  assert.match(assetImage('ginkgo_leaf'),/alt="은행잎/);
  const page=()=>renderActivity(s,u,()=>'');
  assert.match(page(),/<strong>은행잎<\/strong>/);
  learningAction(s,u,'leaf-zoom','large');
  s.page=1;
  for(const rule of ['edge','narrow']){
    sortLeaves(s,u,rule);
    const html=page();
    assert.match(html,/ginkgo-leaf[^]*?<b>은행잎<\/b>/);
    assert.doesNotMatch(html,oldName);
    assert.match(s.learningRecords[0].responses['core:leaf-sort:'+rule+':ginkgo'].label,/^은행잎 · /);
  }
  assert.match(page(),/은행잎과/);
  learningAction(s,u,'leaf-partner','cherry');
  s.completed[0]=s.completed[1]=true;
  const rows=observationRecord(s,0).join('\n');
  assert.match(rows,/은행잎 · 새 표본 분류/);
  assert.match(notebookEntry(s,0).body,/은행잎/);
  assert.doesNotMatch(rows+notebookEntry(s,0).body,oldName);
  const caption=PLANT_CONCEPTS[0].frames.find(([key])=>key==='ginkgo_leaf')[2];
  assert.equal(caption,'은행잎과 벚나무 잎은 모양과 가장자리가 달라.');
  assert.ok(voiceSrc(caption));
  assert.doesNotMatch(JSON.stringify(PLANT_CONCEPTS),oldName);
});

test('이전 분류 기록의 제목만 바로잡고 첫 선택과 정정 기록은 보존한다',()=>{
  const s=freshState(),u={};
  learningAction(s,u,'leaf-zoom','large');s.page=1;
  learningAction(s,u,'leaf-sort','edge:ginkgo:yes');learningAction(s,u,'look-again');
  sortLeaves(s,u,'edge');sortLeaves(s,u,'narrow');
  const expected=structuredClone(s.learningRecords);
  for(const rule of ['edge','narrow']){
    const key='core:leaf-sort:'+rule+':ginkgo';
    const label=rule==='edge'?'톱니':'모양';
    expected[0].responses[key].label='은행잎 · '+label+' 기준 분류';
    s.learningRecords[0].responses[key].label='은행나무 · '+label+' 기준 분류';
  }
  assert.deepEqual(restoreState(JSON.stringify(s)).learningRecords,expected);
});
