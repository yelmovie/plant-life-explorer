// 12-26 「통째로」 막기: a wrong pick locks the choices until the evidence is looked at again. Nothing is saved or counted
// for the lock, there is no wait, and a right first try changes nothing.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshState,pageReady} from '../src/model.js';
import {carryFieldEvidence} from '../src/field-bridge.js';
import {renderActivity,renderFinal,learningAction} from '../src/learning.js';
import {normalizeFieldEvidence} from '../src/field-missions-state.js';
import {fieldMissionAction,renderFieldMission,fieldLockOf} from '../src/field-missions.js';
import {activityGuide} from '../src/next-step-guide.js';
import {LEAVES_LOOKED} from './leaf-sort-fixture.mjs';

test('현장 톱니 나누기: 틀리면 두 바구니가 잠기고 그 카드를 눌러 크게 다시 봐야 열린다',()=>{
 const s={page:0,fieldEvidence:normalizeFieldEvidence({leaves:LEAVES_LOOKED})},u={stage:1,mission:0,activityMode:'field'};renderFieldMission(s,u);
 assert.match(fieldMissionAction(s,u,'field-place','leaf:maple|sort:edge:yes'),/톱니 있음/,'처음에 맞히면 아무것도 잠기지 않는다');assert.equal(fieldLockOf(u),null);
 fieldMissionAction(s,u,'field-place','leaf:pine|sort:edge:yes');
 const html=renderFieldMission(s,u);
 assert.match(html,/data-swipe-locked/);assert.match(html,/swipe-bin bin-yes choice-dim/);
 assert.match(html,/swipe-card\s+look-here[^"]*" data-swipe-top data-swipe-card="pine"[^>]*data-action="field-look" data-id="leaf:pine"/,'틀린 카드가 맨 위에서 빛난다');
 assert.match(fieldMissionAction(s,u,'field-place','leaf:pine|sort:edge:no'),/빛나는 곳/);assert.equal(s.fieldEvidence.leaves.edge.pine,'yes');
 assert.equal(activityGuide({...s,screen:'activity'},u).target,'.field-mission .look-here','손가락도 빛나는 곳을 가리킨다');
 const bubble=renderActivity({...freshState(),...s,screen:'activity'},u,()=>'').match(/class="guide-bubble[^>]*>([\s\S]*?)<\/p>/)[1];
 assert.match(bubble,/빛나는/);assert.doesNotMatch(bubble,/바구니를 톡|튕기거나/,'잠긴 동안 리피는 빛나는 곳만 말한다');
 fieldMissionAction(s,u,'field-look','leaf:pine');assert.match(renderFieldMission(s,u),/class="swipe-card\s+looked"[^>]*data-swipe-card="pine"/,'크게 다시 본 카드');
 assert.match(fieldMissionAction(s,u,'field-place','leaf:pine|sort:edge:no'),/톱니 없음/);
 assert.equal(JSON.stringify(s.fieldEvidence).includes('lock'),false,'잠금은 저장하지 않는다');
});
test('은행잎 짝 물음의 맞는 답은 첫 자리에 있지 않다',()=>{
 const s=freshState(),u={};s.page=1;s.completed[0]=true;s.leafComparisonSeen=true;
 s.groupsByRule={edge:{cherry:'yes',ginkgo:'no',grass:'no'},narrow:{cherry:'no',ginkgo:'no',grass:'yes'}};s.rule='narrow';
 const ids=[...renderActivity(s,u,()=>'').matchAll(/data-action="leaf-partner" data-id="(\w+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,2);assert.notEqual(ids[0],'cherry');
});
test('선인장 물음: 잠기면 세 땅이 흐려지고 선인장 그림이 빛나는 단추가 된다',()=>{
 const s=freshState();s.screen='final';
 assert.doesNotMatch(renderFinal(s,{}),/final-look|choice-dim/);
 const u={finalLock:{locked:true},finalFeedback:'x'},html=renderFinal(s,u);
 assert.equal((html.match(/class="btn choice-dim soft" data-action="final-habitat"[^>]*aria-disabled="true"/g)||[]).length,3);
 assert.match(html,/class="final-cactus-look look-here" data-action="final-look"/);
 assert.doesNotMatch(html.replace(/<p>선인장은 두꺼운 줄기에 물을 저장해.<\/p>/,''),/물이 부족한/);
});
test('가방 기록: 이름표 없이 차례로 비만 내려서는 끝나지 않는다',()=>{
 const s=freshState(),f={},u={};s.page=8;
 for(const [a,id] of [['field-bag-predict','surface'],['field-bag-test'],['field-bag-upgrade','surface'],['field-bag-test'],['field-bag-upgrade','cover'],['field-bag-test'],['field-bag-upgrade','surface'],['field-bag-test']])fieldMissionAction(s,f,a,id);
 carryFieldEvidence(s,4);s.page=9;
 learningAction(s,u,'bag-cloud','lotus:opening');assert.match(u.activityFeedback,/젖었어/,'구름 놀이가 열려 있다');
 for(const id of ['lotus:cloth','cover:opening','cover:cloth','both:opening','both:cloth'])learningAction(s,u,'bag-cloud',id);
 assert.equal(s.bagReviewAnswer||'','','두 부품 가방은 이름표를 붙인 뒤에 나온다');assert.equal(pageReady(s,9),false);
});
