import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshState,restoreState,testDesign,testValid,designKey} from '../src/model.js';
import {fieldMissionAction} from '../src/field-missions.js';
import {fieldMissionReady} from '../src/field-missions-state.js';
import {learningAction,renderActivity} from '../src/learning.js';
import {carryFieldEvidence} from '../src/field-bridge.js';
import {observationRecord,notebookEntry} from '../src/research-notebook.js';
import {mountBagHands} from '../src/field-hands-bag.js';

import {pageReady} from '../src/model.js';
function fullBag(){
 const s=freshState(),u={};s.page=8;
 const act=(action,id='')=>fieldMissionAction(s,u,action,id);
 act('field-bag-predict','surface');act('field-bag-test');act('field-bag-upgrade','surface');act('field-bag-test');act('field-bag-upgrade','cover');act('field-bag-test');act('field-bag-upgrade','surface');act('field-bag-test');
 return {s,u,act};
}

test('현장 시험 결과에 대한 한 응답으로 가방 기록을 마치고, 재시험을 만들지 않는다',()=>{
 const {s,act}=fullBag(),u={};
 assert.equal(fieldMissionReady(s,4),true);assert.equal(s.fieldEvidence.bag.tests.length,4);
 carryFieldEvidence(s,4);s.page=9;
 assert.equal(pageReady(s,9),false);
 learningAction(s,u,'bag-review-answer','both');assert.equal(pageReady(s,9),false,'고르기 단추로는 마칠 수 없다');assert.equal(s.learningRecords[4].responses['core:bag-review'],undefined,'구름 놀이 없이 부른 답은 기록되지 않는다');
 learningAction(s,u,'bag-cloud','both:opening');assert.equal(pageReady(s,9),false,'약한 곳 두 곳을 찾기 전에는 두 부품 가방이 없다');
 learningAction(s,u,'bag-cloud','lotus:cloth');assert.match(u.activityFeedback,/뽀송/);learningAction(s,u,'bag-cloud','lotus:opening');assert.match(u.activityFeedback,/젖었어/);
 learningAction(s,u,'bag-cloud','cover:opening');assert.match(u.activityFeedback,/뽀송/);learningAction(s,u,'bag-cloud','cover:cloth');assert.match(u.activityFeedback,/젖었어/);assert.equal(pageReady(s,9),false);
 learningAction(s,u,'bag-cloud','both:opening');assert.equal(u.bagCloud.seen['both:opening'],undefined,'이름표를 붙이기 전에는 두 부품 가방이 없다');
 // 12-26: the two tags sit crossed with the bags; a wrong one locks them until that bag gets rain again.
 const tags=[...renderActivity(s,u,()=>'').matchAll(/data-action="bag-tag-pick" data-id="(\w+)"/g)].map(m=>m[1]);assert.deepEqual(tags,['cloth','opening'],'첫 이름표는 첫 가방의 답이 아니다');
 learningAction(s,u,'bag-tag-pick','cloth');learningAction(s,u,'bag-tag','lotus');assert.match(u.activityFeedback,/빛나는 가방/);assert.doesNotMatch(u.activityFeedback,/입구|천/,'틀린 뒤의 말이 답을 알려 주지 않는다');
 assert.match(learningAction(s,u,'bag-tag','lotus:opening'),/빛나는 곳/,'잠긴 동안에는 맞는 이름표도 받지 않는다');assert.equal(u.bagCloud.tags,undefined);
 learningAction(s,u,'bag-cloud','cover:cloth');assert.match(learningAction(s,u,'bag-tag','lotus:opening'),/빛나는 곳/,'다른 가방에 비를 내려서는 열리지 않는다');
 learningAction(s,u,'bag-cloud','lotus:cloth');learningAction(s,u,'bag-tag','lotus:opening');learningAction(s,u,'bag-tag-pick','cloth');learningAction(s,u,'bag-tag','cover');
 assert.deepEqual(u.bagCloud.tags,{lotus:'opening',cover:'cloth'});
 learningAction(s,u,'bag-cloud','both:opening');assert.equal(pageReady(s,9),false,'두 부품 가방은 한 곳만으로 끝나지 않는다');assert.match(u.activityFeedback,/천 위에도/);
 learningAction(s,u,'bag-cloud','both:cloth');assert.equal(testValid(s),true);assert.equal(pageReady(s,9),true);
 assert.equal(pageReady(restoreState(JSON.stringify(s)),9),true);assert.deepEqual(s.tests,[]);assert.equal(s.testPrediction,'surface');
 assert.match(renderActivity(s,{activityMode:'explore'},()=>''),/그래서 둘 다 필요해!/);
 const back=renderActivity(restoreState(JSON.stringify(s)),{activityMode:'explore'},()=>'');assert.match(back,/그래서 둘 다 필요해!/);assert.doesNotMatch(back,/아직 비가 안 왔어/,'다시 열어도 끝낸 판은 세 가방 결과를 보인다');assert.match(back,/입구 위 비 → 공책 뽀송[\s\S]*천 위 비 → 공책 뽀송/,'두 부품 가방은 두 줄로 보인다');
 act('field-bag-reset');assert.equal(fieldMissionReady(s,4),false);assert.equal(pageReady(s,9),false);
});

test('연구노트는 이어받은 시험과 역할을 한 번만 보이고 실제 추가 시험은 보존한다',()=>{
 const {s}=fullBag();carryFieldEvidence(s,4);
 let rows=observationRecord(s,4);
 assert.equal(rows.filter(row=>/시험 \d/.test(row)).length,4,'처음·연잎만·둘 다·덮개만 네 번');assert.equal(rows.filter(row=>/비교한 역할/.test(row)).length,2);
 assert.match(rows.join(' / '),/입구 열림.*공책 젖음/);
 s.tests.push(testDesign(s.design));rows=observationRecord(s,4);
 assert.equal(rows.filter(row=>/시험 \d/.test(row)).length,5,'학생이 실제로 다시 한 시험을 복사 기록으로 지우지 않는다');
});

test('잎 관찰 문답을 반복하지 않은 기록도 실제 현장 관찰과 새 표본 분류를 노트에 표시한다',()=>{
 const s=freshState();s.fieldEvidence.leaves.scans.maple=['shape','edge'];
 s.fieldEvidence.leaves.edge={maple:'yes',pine:'no',camellia:'yes'};s.fieldEvidence.leaves.narrow={maple:'no',pine:'yes',camellia:'no'};
 s.rule='edge';s.groups={cherry:'yes',ginkgo:'no',grass:'no'};s.groupsByRule.edge={...s.groups};s.completed[0]=s.completed[1]=true;
 const rows=observationRecord(s,0);
 assert.equal(rows.filter(row=>/관찰 기록/.test(row)).length,2);assert.equal(rows.filter(row=>/분류:/.test(row)).length,9);
 assert.doesNotMatch(notebookEntry(s,0).body,/선생님용/);assert.match(rows.join('\n'),/벚나무 · 새 표본 분류/);
 assert.doesNotMatch(rows.join('\n'),/은행나무 · 모양 관찰 기록/,'하지 않은 관찰을 만들어 내지 않는다');
});

test('비 애니메이션 중 화면을 정리하면 늦게 끝난 빗방울도 시험 기록을 만들지 않는다',t=>{
 const pending=new Map(),animations=[],actions=[];let timerId=0;
 t.mock.method(globalThis,'setTimeout',fn=>{pending.set(++timerId,fn);return timerId;});
 t.mock.method(globalThis,'clearTimeout',id=>pending.delete(id));
 const stubGlobal=(name,value)=>{const old=Object.getOwnPropertyDescriptor(globalThis,name);Object.defineProperty(globalThis,name,{value,configurable:true,writable:true});t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name];});};
 const element=()=>({style:{},dataset:{},listeners:new Map(),classList:{add(){},remove(){},contains(){return false;}},append(){},remove(){},
  getBoundingClientRect:()=>({left:0,top:0,width:300,height:200}),
  addEventListener(type,fn){this.listeners.set(type,fn);},removeEventListener(type){this.listeners.delete(type);},
  animate(){const animation={onfinish:null,cancelled:false,cancel(){this.cancelled=true;}};animations.push(animation);return animation;}});
 const cloud=element(),canvas=element(),count=element(),art=element(),stage=element();stage.dataset.rain='go';
 canvas.querySelector=()=>art;stage.querySelector=selector=>({'[data-bag-cloud]':cloud,'[data-bag-canvas]':canvas,'[data-rain-count]':count})[selector];
 const root={querySelector:selector=>selector==='[data-bag-stage][data-rain]'?stage:null,querySelectorAll:()=>[]};
 stubGlobal('matchMedia',()=>({matches:false}));stubGlobal('document',{createElement:element});
 const cleanup=mountBagHands(root,{},(...args)=>actions.push(args));
 cloud.listeners.get('pointerdown')({button:0,preventDefault(){},stopPropagation(){}});
 for(const [id,fn] of [...pending]){pending.delete(id);fn();}
 assert.equal(animations.length,10);const lateFinish=animations.map(animation=>animation.onfinish);
 cleanup();assert.equal(pending.size,0);assert.ok(animations.every(animation=>animation.cancelled&&animation.onfinish===null));
 lateFinish.forEach(finish=>finish());
 assert.equal(pending.size,0,'정리 후 완료 콜백이 새 타이머를 만들지 않는다');assert.deepEqual(actions,[]);
});
