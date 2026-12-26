import {sortLeaves} from './leaf-sort-fixture.mjs';
import {recordResponse} from '../src/learning-records.js';
import {completeInvention} from './invention-fixture.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {comparisonPair,freshState,restoreState,pageReady,evidenceCount,openMission,testDesign,testValid,gardenValid,canFinish,PAGE_ROUTES,previousRoute,plantAt} from '../src/model.js';
test('새 연구는 첫 미션만 열리고 빈 활동은 통과하지 못한다',()=>{
 const s=freshState(); assert.equal(evidenceCount(s),0);assert.equal(openMission(s,0),true);assert.equal(openMission(s,1),false);
 for(let i=0;i<10;i++)assert.equal(pageReady(s,i),false);
});
test('관리자 전체 해금은 성과를 바꾸지 않고 모든 페이지 접근을 저장한다',()=>{
 const s=freshState();s.adminUnlocked=true;s.soundEnabled=false;
 for(let i=0;i<5;i++)assert.equal(openMission(s,i),true);
 assert.equal(openMission(s,5),false);assert.equal(evidenceCount(s),0);assert.equal(canFinish(s),false);
 for(const route of PAGE_ROUTES){s.screen=route.screen;s.page=route.page??0;const restored=restoreState(JSON.stringify(s));assert.equal(restored.screen,route.screen);assert.equal(restored.adminUnlocked,true);assert.equal(restored.soundEnabled,false);assert.equal(evidenceCount(restored),0);}
 s.adminUnlocked=false;s.screen='activity';s.page=9;assert.equal(restoreState(JSON.stringify(s)).screen,'map');
});
test('이전 페이지는 전체 화면 순서를 따르고 메인에서는 범위를 벗어나지 않는다',()=>{
 for(let i=0;i<PAGE_ROUTES.length;i++)assert.deepEqual(previousRoute(PAGE_ROUTES[i]),PAGE_ROUTES[Math.max(0,i-1)]);
 const old=restoreState(JSON.stringify({version:1}));assert.equal(old.soundEnabled,true);assert.equal(old.adminUnlocked,false);
});
test('확대 관찰과 두 분류를 차례대로 해야 은행잎의 새 짝을 기록할 수 있다',()=>{
 const s=freshState(),u={};s.page=1;
 learningAction(s,u,'leaf-partner','cherry');assert.equal(pageReady(s,1),false);assert.equal(s.leafPartner,'');
 s.page=0;learningAction(s,u,'leaf-zoom','large');learningAction(s,u,'leaf-zoom','normal');
 assert.equal(pageReady(s,0),true);assert.deepEqual(s.leafEvidence,{});
 s.page=1;assert.equal(pageReady(s,1),false);
 learningAction(s,u,'leaf-rule','narrow');assert.equal(s.rule,'edge');
 learningAction(s,u,'leaf-sort','narrow:grass:yes');assert.deepEqual(s.groupsByRule.narrow,{});
 learningAction(s,u,'leaf-partner','cherry');assert.equal(s.leafPartner,'');
 learningAction(s,u,'leaf-sort','edge:cherry:no');assert.deepEqual(s.groupsByRule.edge,{});
 assert.match(learningAction(s,u,'leaf-sort','edge:cherry:yes'),/빛나는 곳/,'틀린 뒤에는 고른 잎을 다시 봐야 나눌 수 있다');learningAction(s,u,'look-again');
 sortLeaves(s,u,'edge');
 learningAction(s,u,'leaf-partner','cherry');assert.equal(s.leafPartner,'');
 sortLeaves(s,u,'narrow');
 assert.match(learningAction(s,u,'leaf-partner','grass'),/은행잎의 폭/);assert.equal(pageReady(s,1),false);
 assert.match(learningAction(s,u,'leaf-partner','cherry'),/빛나는 곳/,'보기를 차례로 눌러서는 넘어가지 않는다');assert.equal(pageReady(s,1),false);
 learningAction(s,u,'look-again');learningAction(s,u,'leaf-partner','cherry');assert.equal(pageReady(s,1),true);
 const restored=restoreState(JSON.stringify(s));assert.equal(pageReady(restored,1),true);assert.equal(restored.leafPartner,'cherry');
 assert.deepEqual(restored.groupsByRule,{edge:{cherry:'yes',ginkgo:'no',grass:'no'},narrow:{cherry:'no',ginkgo:'no',grass:'yes'}});
});
test('계절 관찰과 증거 연결은 실제 기록을 요구한다',()=>{
 const s=freshState();s.linkedEvidence=['cherry:0','cherry:3'];assert.equal(pageReady(s,3),false);
 s.seasonalRecords=['cherry:3','cherry:0'];s.seasonPhotos={'cherry:3':{underground:false},'cherry:0':{underground:false}};s.seasonExplained=['cherry'];assert.equal(pageReady(s,3),false);s.seasonalRecords.push('sowthistle:3','sowthistle:0');s.seasonPhotos['sowthistle:3']={underground:true};s.seasonPhotos['sowthistle:0']={underground:true};s.linkedEvidence.push('sowthistle:3','sowthistle:0');s.seasonExplained.push('sowthistle');assert.equal(pageReady(s,3),true);
});
test('정원은 확인, 환경, 서로 다른 위치, 근거를 모두 검사한다',()=>{
 const s=freshState();s.terrain=['water','water','water','grass','grass','grass','dry','dry','dry',...Array(15).fill('empty')];
 s.gardenReviewed=true;assert.equal(pageReady(s,6),false);s.garden={hyacinth:0,cherry:3,aloe:6};assert.equal(pageReady(s,6),true);assert.equal(gardenValid(s),false);
 s.gardenReasons=['hyacinth','cherry','aloe'];assert.equal(gardenValid(s),true);s.terrain[0]='dry';assert.equal(gardenValid(s),false);
});
test('같은 제품 반복 시험은 개선으로 세지 않으며 최신 설계가 시험과 일치해야 한다',()=>{
 const s=freshState();s.design={surface:'lotus',cover:'flap',linked:true};s.tests=[testDesign(s.design),testDesign(s.design)];assert.equal(testValid(s),false);
 s.tests.unshift(testDesign({surface:'plain',cover:'open'}));assert.equal(testValid(s),false);s.tests.unshift(testDesign({surface:'plain',cover:'flap'}));s.testExplanation={key:'lotus:flap',before:'plain:flap',part:'surface'};assert.equal(testValid(s),false);completeInvention(s);assert.equal(testValid(s),true);
 s.design.cover='open';assert.equal(testValid(s),false);
});
test('손상된 저장과 외부 문자열은 안전하게 복원한다',()=>{
 assert.deepEqual(restoreState('{bad'),freshState());assert.deepEqual(restoreState('null'),freshState());
 const s=restoreState(JSON.stringify({version:1,screen:'ending',page:99,terrain:Array(24).fill('<script>'),tests:[null],observation:{cherry:['shape','<img>']}}));
 assert.equal(s.screen,'map');assert.equal(s.page,0);assert.deepEqual(s.observation.cherry,['shape']);assert.ok(s.terrain.every(x=>x==='empty'));
});
test('저장 왕복은 활동과 정원 데이터를 보존한다',()=>{
 const s=freshState();s.completed[0]=true;s.observation.cherry=['shape'];s.terrain[4]='water';s.garden.hyacinth=4;
 assert.deepEqual(restoreState(JSON.stringify(s)),s);
});
test('더 심은 식물은 어울리는 빈 땅에 있을 때만 복원되고 학습 확인을 바꾸지 않는다',()=>{
 const s=freshState();s.terrain=['water','water','water','grass','grass','grass','dry','dry','dry',...Array(15).fill('empty')];s.garden={hyacinth:0,cherry:3,aloe:6};s.gardenReasons=['hyacinth','cherry','aloe'];
 s.gardenExtras=[{id:'hyacinth',cell:1},{id:'aloe',cell:7},{id:'aloe',cell:2},{id:'cherry',cell:3},{id:'cherry',cell:4},{id:'cherry',cell:4},{id:'tulip',cell:5}];
 const restored=restoreState(JSON.stringify(s));
 assert.deepEqual(restored.gardenExtras,[{id:'hyacinth',cell:1},{id:'aloe',cell:7},{id:'cherry',cell:4}]);
 assert.deepEqual(plantAt(restored,7),{id:'aloe',extra:true});assert.deepEqual(plantAt(restored,6),{id:'aloe',extra:false});assert.equal(plantAt(restored,9),null);
 assert.equal(gardenValid(restored),true);
});
test('증거는 미션 두 장을 마쳐야 획득하며 엔딩은 현재 산출물을 검증한다',()=>{
 const s=freshState();s.completed[0]=true;assert.equal(evidenceCount(s),0);s.completed[1]=true;assert.equal(evidenceCount(s),1);
 s.completed.fill(true);Object.keys(s.finalChecks).forEach(k=>s.finalChecks[k]=true);assert.equal(canFinish(s),false);
 s.terrain=['water','grass','dry','water','grass','dry','water','grass','dry',...Array(15).fill('empty')];s.garden={hyacinth:0,cherry:1,aloe:2};s.gardenReasons=['hyacinth','cherry','aloe'];
 s.design={surface:'lotus',cover:'flap',linked:true};s.tests=[testDesign({surface:'plain',cover:'flap'}),testDesign(s.design)];s.testExplanation={key:'lotus:flap',before:'plain:flap',part:'surface'};s.gardenReviewed=true;completeInvention(s);assert.equal(canFinish(s),true,'가방 소개 기록 없이도 엔딩을 연다');s.terrain[0]='empty';assert.equal(canFinish(s),false);
});
test('보고서 연결은 새로고침해도 보존하고 완료한 미션만 복원한다',()=>{
 const s=freshState();s.completed[0]=true;s.completed[1]=true;s.completed[4]=true;s.completed[5]=true;
 s.reportSubmitted=[0,2];assert.deepEqual(restoreState(JSON.stringify(s)).reportSubmitted,[0,2]);
 s.reportSubmitted=[0,0,2,1,5,-1,'2',null];assert.deepEqual(restoreState(JSON.stringify(s)).reportSubmitted,[0,2]);
 assert.deepEqual(restoreState(JSON.stringify({version:1})).reportSubmitted,[]);
});
test('복원된 최종 확인은 현재 정원과 발명 시험이 유효할 때만 유지한다',()=>{
 const s=freshState();s.completed.fill(true);s.finalChecks={classification:true,habitat:true,garden:true,invention:true};s.finished=true;s.screen='ending';
 s.terrain=['water','grass','dry','water','grass','dry','water','grass','dry',...Array(15).fill('empty')];s.garden={hyacinth:0,cherry:1,aloe:2};s.gardenReasons=['hyacinth','cherry','aloe'];
 s.design={surface:'lotus',cover:'flap',linked:true};s.tests=[testDesign({surface:'plain',cover:'flap'}),testDesign(s.design)];s.testExplanation={key:'lotus:flap',before:'plain:flap',part:'surface'};s.gardenReviewed=true;s.sharing.status='later';completeInvention(s);
 assert.equal(restoreState(JSON.stringify(s)).finished,true);
 s.terrain[0]='empty';s.design.cover='open';const restored=restoreState(JSON.stringify(s));
 assert.equal(restored.finalChecks.garden,false);assert.equal(restored.finalChecks.invention,false);assert.equal(restored.finalChecks.classification,true);
 assert.equal(restored.finished,false);assert.equal(restored.screen,'final');
});

// --- 헛다리·스탬프·근거 판정·예측·저장 호환 ---
import {awardStamp,addMiss,missionStamps,terrainReady} from '../src/model.js';
import {learningAction} from '../src/learning.js';
const ui2=()=>({plant:'cherry',region:'shape',selected:'cherry',undo:[]});
test('예상은 틀려도 헛다리가 아니고 겨울 땅속은 예상 뒤에 열린다',()=>{
 const s=freshState(),u=ui2();s.season=3;
 learningAction(s,u,'underground');assert.equal(s.underground,false);
 learningAction(s,u,'season-predict','none');assert.match(learningAction(s,u,'underground'),/예상과 달라/);assert.deepEqual(s.undergroundSeen,['cherry']);
 learningAction(s,u,'test-predict','surface');assert.equal(s.testPrediction,'surface');assert.deepEqual(s.misses,[0,0,0,0,0]);
 s.design.linked=true;assert.equal(pageReady(s,8),true);s.testPrediction='';assert.equal(pageReady(s,8),false);
});
test('스탬프 두 종은 첫 완료 때 한 번만 찍히고 완료한 미션의 헛다리는 늘지 않는다',()=>{
 const s=freshState();recordResponse(s,0,'test','맞음',true,'관찰');recordResponse(s,1,'test','수정',true,'관찰');assert.equal(awardStamp(s,0),'direct');addMiss(s,1);assert.equal(awardStamp(s,1),'fixed');
 s.completed[0]=s.completed[1]=true;assert.equal(awardStamp(s,0),null);addMiss(s,0);assert.equal(s.misses[0],0);assert.deepEqual(missionStamps(s,0),['direct']);
});
test('예전 저장(새 필드 없음)은 기본값으로, 새 기록은 왕복 보존한다',()=>{
 const old=freshState();for(const k of ['misses','stamps','testPrediction','seasonPrediction','undergroundSeen'])delete old[k];old.completed[0]=old.completed[1]=true;
 const r=restoreState(JSON.stringify(old));assert.deepEqual(r.misses,[0,0,0,0,0]);assert.deepEqual(r.stamps,{direct:[],fixed:[],helped:[],unknown:[]});assert.equal(r.testPrediction,'');
 r.stamps.direct=[0,3];r.misses[2]=2;r.seasonPrediction.cherry='roots';r.undergroundSeen=['cherry','sowthistle'];
 const back=restoreState(JSON.stringify(r));assert.deepEqual(back.stamps.direct,[0]);assert.equal(back.misses[2],2);assert.deepEqual(back.undergroundSeen,['cherry']);
});
test('정원 지형은 세 환경이 각각 3칸 이상이어야 한다',()=>{
 const s=freshState();s.gardenReviewed=true;s.terrain=['water','grass','dry','water','grass','dry',...Array(18).fill('empty')];assert.equal(terrainReady(s),false);assert.equal(pageReady(s,6),false);
 s.terrain[6]='water';s.terrain[7]='grass';s.terrain[8]='dry';assert.equal(pageReady(s,6),false);s.garden={hyacinth:0,cherry:1,aloe:2};assert.equal(pageReady(s,6),true);
});
test('예전 저장의 완료 기록은 새 규칙(정원 3칸·가방 예상) 때문에 미완료로 돌아가지 않는다',()=>{
 const old=freshState();for(const k of ['misses','stamps','testPrediction','seasonPrediction','undergroundSeen'])delete old[k];
 old.completed=Array(10).fill(true);old.finalChecks={classification:true,habitat:true,garden:true,invention:true};
 old.terrain=['water','grass','dry',...Array(21).fill('empty')];old.gardenReviewed=true;old.garden={hyacinth:0,cherry:1,aloe:2};old.gardenReasons=['hyacinth','cherry','aloe'];
 old.design={surface:'lotus',cover:'flap',linked:true};old.tests=[testDesign({surface:'plain',cover:'flap'}),testDesign(old.design)];old.testExplanation={key:'lotus:flap',before:'plain:flap',part:'surface'};
 const r=restoreState(JSON.stringify(old));
 assert.ok(r.completed.every(Boolean));assert.equal(pageReady(r,6),true);assert.equal(pageReady(r,7),true);assert.equal(pageReady(r,8),true);assert.equal(r.finalChecks.garden,true);
 r.completed[6]=false;assert.equal(pageReady(r,6),false);r.completed[8]=false;assert.equal(pageReady(r,8),false);
});
