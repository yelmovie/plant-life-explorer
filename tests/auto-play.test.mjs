import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshState} from '../src/model.js';
import {fieldSteps} from '../src/field-missions-state.js';
import {fieldMissionAction} from '../src/field-missions.js';
import {activityAutoStep} from '../src/learning.js';
import {nextAutoStep} from '../src/auto-play.js';

// Choices that belong to the student; auto-play must never make them.
const STUDENT_ONLY=new Set(['field-sort','leaf-partner','field-season-turn','field-bag-upgrade','field-season-predict','field-season-link','field-season-clue','field-order','field-predict','field-model-reason','field-place-plant','field-place-environment','field-bag-predict','field-bag-turned','field-bag-finish']);
const fieldSetup=(mission,stage=0)=>{
 const s=freshState();s.screen='activity';s.page=mission*2;
 const u={activityMode:'field',fieldMission:{mission,stage}};
 return {s,u,act:(a,id='')=>fieldMissionAction(s,u,a,id)};
};
// Runs auto-play until it stops and returns every step it took.
function drive(s,u,limit=20){
 const steps=[];
 for(let i=0;i<limit;i++){
  const step=nextAutoStep(s,u);if(!step)return steps;
  assert.ok(!STUDENT_ONLY.has(step[0]),`auto-play made a student choice: ${step.join(' ')}`);
  steps.push(step);fieldMissionAction(s,u,...step);
 }
 assert.fail(`auto-play did not stop within ${limit} steps: ${JSON.stringify(steps)}`);
}

test('현장 0: 단풍나무·소나무·동백나무 잎을 돋보기로 살피는 것까지만 하고 카드 나누기는 학생에게 맡긴다',()=>{
 const {s,u}=fieldSetup(0);
 assert.deepEqual(drive(s,u),['maple','pine','camellia'].flatMap(id=>[['field-scan',id+':shape'],['field-scan',id+':edge']]));
 assert.equal(u.fieldMission.stage,0,'나누기 단계로 넘어가지 않는다');
 const sort=fieldSetup(0,1);assert.equal(nextAutoStep(sort.s,sort.u),null,'톱니 나누기는 학생 몫이다');
 assert.equal(nextAutoStep(s,{activityMode:'explore'}),null,'세 잎 확대는 학생이 직접 한다');
 s.page=1;assert.equal(nextAutoStep(s,{activityMode:'explore'}),null,'은행잎의 짝은 학생이 고른다');
});

test('현장 1: 예상 전에는 아무것도 하지 않고, 예상 뒤에는 파 보기만 한다',()=>{
 const blank=fieldSetup(1);assert.equal(nextAutoStep(blank.s,blank.u),null,'예상이 없으면 바로 멈춘다');
 const {s,u,act}=fieldSetup(1);for(const k of ['tree','herb'])act('field-season-predict',k+':roots');
 assert.deepEqual(drive(s,u),[['field-dig','tree'],['field-dig','herb']]);
 assert.deepEqual(s.fieldEvidence.seasons.links,{},'잇기는 학생 몫이다');assert.equal(u.fieldMission.stage,0);
 const later=fieldSetup(1,1);for(const k of ['tree','herb'])later.act('field-season-predict',k+':roots');
 assert.deepEqual(drive(later.s,later.u),[],'시간 순서 잇기는 학생 몫이다');
 assert.deepEqual(later.s.fieldEvidence.seasons.clues,{},'근거 고르기는 학생 몫이다');
});

test('현장 2: 예상 전에는 멈추고, 예상 뒤에는 두 모형 시험·떠 있는 모형 눌러 보기·잎자루 자르기까지만 한다',()=>{
 const blank=fieldSetup(2);assert.equal(nextAutoStep(blank.s,blank.u),null);
 const {s,u,act}=fieldSetup(2,1);act('field-predict','air:sink');act('field-predict','solid:float');
 assert.deepEqual(drive(s,u),[['field-test-model','air'],['field-test-model','solid'],['field-push','air'],['field-stage','2'],['field-cut','']]);
 const pushed=fieldSetup(2,1);pushed.act('field-predict','air:float');pushed.act('field-predict','solid:sink');pushed.u.fieldMission.floatPushed=true;
 assert.deepEqual(drive(pushed.s,pushed.u)[2],['field-stage','2'],'손으로 이미 눌러 봤으면 다시 누르지 않는다');
 assert.equal(u.fieldMission.stage,2);assert.equal(u.fieldMission.floatCut,true);
 assert.equal(s.fieldEvidence.float.reason,'','공기 공간 연결은 학생 몫이다');
 assert.deepEqual(s.fieldEvidence.float.predictions,{air:'sink',solid:'float'},'처음 예상은 그대로다');
});

test('현장 3: 비만 한 번 내리고 그림표 붙이기 전에서 멈추며, 맞게 심은 정원에는 비를 내린다',()=>{
 const {s,u}=fieldSetup(3);
 assert.deepEqual(drive(s,u),[['field-garden-ground','']]);
 assert.equal(u.fieldMission.stage,0,'심기 단계로 넘어가지 않는다');assert.deepEqual(s.fieldEvidence.garden.plants,{});
 const g=fieldSetup(3,2);g.act('field-garden-ground');for(const [env,zone] of [['water','pond'],['grass','meadow'],['dry','ridge']])g.act('field-place-environment',`${env}:${zone}`);
 for(const [plant,zone] of [['hyacinth','pond'],['cherry','meadow'],['aloe','ridge']])g.act('field-place-plant',`${plant}:${zone}`);
 assert.deepEqual(drive(g.s,g.u),[['field-garden-rain','']]);
 assert.deepEqual(fieldSteps(g.s.fieldEvidence,3),[true,true,true]);
});

test('현장 4: 예상 전에는 멈추고, 예상 뒤에는 처음 가방과 두 가방에 비를 내리고 마지막 가방은 학생에게 남긴다',()=>{
 const blank=fieldSetup(4);assert.equal(nextAutoStep(blank.s,blank.u),null);
 const {s,u,act}=fieldSetup(4);act('field-bag-predict','surface');
 assert.deepEqual(drive(s,u),[['field-bag-test',''],['field-stage','1'],['field-leaf-drop','cloth'],['field-leaf-drop','lotus'],['field-leaf-drop','go'],['field-bag-try','lotus:open'],['field-bag-test',''],['field-bag-try','plain:flap'],['field-bag-test','']]);
 // 12-26: 자동 진행 shows, it does not finish: the last bag's rain is the student's.
 assert.deepEqual(fieldSteps(s.fieldEvidence,4),[true,false],'자동 진행만으로는 현장 임무가 끝나지 않는다');assert.equal(u.fieldMission.stage,1,'답을 고르는 단계로는 넘어가지 않는다');
 act('field-bag-try','lotus:flap');act('field-bag-test');assert.deepEqual(fieldSteps(s.fieldEvidence,4),[true,true]);
 assert.equal(s.fieldEvidence.bag.delivered,'','자동으로 까닭을 기록하지 않는다');
 assert.deepEqual(s.fieldEvidence.bag.prediction,'surface','처음 예상은 그대로다');
 // A card the student tapped is rained on first, then the bags still left.
 const later=fieldSetup(4,1);later.act('field-bag-predict','cover');later.act('field-bag-test');later.act('field-bag-try','plain:flap');
 assert.deepEqual(drive(later.s,later.u),[['field-bag-test',''],['field-leaf-drop','cloth'],['field-leaf-drop','lotus'],['field-leaf-drop','go'],['field-bag-try','lotus:open'],['field-bag-test','']]);
});

test('활동 화면이 아니면 자동 진행은 아무것도 하지 않는다',()=>{
 const s=freshState();s.page=4;assert.equal(nextAutoStep(s,{activityMode:'explore'}),null);
});

const core=(page,patch={})=>Object.assign(freshState(),{screen:'activity',page},patch);
const explore={activityMode:'explore'};

test('본 탐구 4쪽: 자르고 물에 넣은 뒤 예상이 있어야 잎자루를 누른다',()=>{
 const s=core(4);
 assert.deepEqual(nextAutoStep(s,explore),['lab-next','cut']);
 s.experiment.step=1;assert.deepEqual(nextAutoStep(s,explore),['lab-next','water']);
 s.experiment.step=2;assert.deepEqual(nextAutoStep(s,explore),['lab-next','water']);
 s.experiment.step=3;
 s.fieldEvidence.float={predictions:{air:'float',solid:'sink'},tested:['air','solid'],reason:'air'};
 assert.equal(nextAutoStep(s,explore),null,'현장 임무를 마쳐도 직접 예상하지 않았으면 자동으로 누르지 않는다');
 s.experiment.prediction='bubbles';assert.deepEqual(nextAutoStep(s,explore),['press-petiole','']);
 s.experiment.step=4;assert.equal(nextAutoStep(s,explore),null,'방울의 정체는 학생이 답한다');
});

test('본 탐구 2쪽: 겨울로 넘긴 뒤 땅속 예상 전에서 멈춘다',()=>{
 const s=core(2);
 assert.deepEqual(nextAutoStep(s,explore),['season','3']);
 s.season=3;assert.equal(nextAutoStep(s,explore),null);
 s.seasonPrediction={cherry:'roots'};assert.deepEqual(nextAutoStep(s,explore),['underground','']);
});

test('본 탐구 8쪽: 연잎에 물방울을 한 번 떨어뜨리고 관찰한 뒤에는 멈춘다',()=>{
 const s=core(8);
 assert.deepEqual(nextAutoStep(s,explore),['lotus-drop','']);
 assert.equal(nextAutoStep(s,{...explore,lotusDrop:true}),null);
 s.design.observed=true;assert.equal(nextAutoStep(s,explore),null);
});

test('본 탐구 9쪽: 연잎 특징을 잇기 전에는 가방 시험을 하지 않는다',()=>{
 const s=core(9);assert.equal(s.design.linked,false);
 assert.equal(nextAutoStep(s,explore),null);
});

test('본 탐구 6쪽: 땅 칠하기는 학생이 직접 한다',()=>{
 const s=core(6,{terrain:Array(24).fill('empty')});
 assert.equal(nextAutoStep(s,explore),null);
});

test('예전 가방 시험은 자동 진행을 지원하고, 현장 결과 화면은 답과 시험을 건드리지 않는다',()=>{
 const s=core(9,{design:{surface:'lotus',cover:'flap',linked:true}});
 assert.deepEqual(activityAutoStep(s,explore),['run-test','']);
 s.fieldEvidence.bag.prediction='cover';
 s.fieldEvidence.bag.tests=[
  {surface:'plain',cover:'open'},{surface:'lotus',cover:'open'},
  {surface:'plain',cover:'flap'},{surface:'lotus',cover:'flap'},
 ];
 assert.deepEqual(nextAutoStep(s,explore),['run-test',''],'기존 자동 진행 규칙은 그대로다');
 assert.equal(activityAutoStep(s,explore),null,'비 시험 버튼이 없는 결과 화면에서는 멈춘다');
});
