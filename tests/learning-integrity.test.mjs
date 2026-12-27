import {sortLeaves,lookAtLeaves} from './leaf-sort-fixture.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshState,restoreState,awardStamp,missionStamps,testValid,pageReady,fieldRecordPage} from '../src/model.js';
import {recordHint,recordResponse} from '../src/learning-records.js';
import {fieldMissionAction,renderFieldMission,renderFieldSteps} from '../src/field-missions.js';
import {fieldBagPair,fieldBagTrial} from '../src/field-missions-state.js';
import {carryFieldEvidence} from '../src/field-bridge.js';
import {notebookEntry} from '../src/research-notebook.js';
import {bagArt} from '../src/art.js';
import {learningAction,renderActivity} from '../src/learning.js';
import {createSaveStore,LAST_GOOD_KEY,RECOVERY_KEY} from '../src/safe-storage.js';
import {STORAGE_KEY,LEGACY_STORAGE_KEY} from '../src/model.js';

test('현장 오답과 본 탐구의 첫 응답이 함께 칭찬·노트에 남고 재도전은 완료를 막지 않는다',()=>{
 const s=freshState(),u={plant:'cherry',region:'shape'};
 lookAtLeaves((a,id)=>fieldMissionAction(s,u,a,id));
 fieldMissionAction(s,u,'field-sort','edge:maple:no');fieldMissionAction(s,u,'field-look','leaf:maple');
 fieldMissionAction(s,u,'field-sort','edge:maple:yes');
 learningAction(s,u,'leaf-zoom','large');s.page=1;sortLeaves(s,u,'edge');sortLeaves(s,u,'narrow');learningAction(s,u,'leaf-partner','cherry');
 assert.equal(s.learningRecords[0].responses['core:leaf-partner'].last,'벚나무');
 const record=s.learningRecords[0].responses['field:sort:edge:maple'];
 assert.equal(record.first,'톱니 없음');assert.equal(record.last,'톱니 있음');assert.equal(record.wrong,1);assert.equal(record.attempts,2);
 assert.equal(awardStamp(s,0),'fixed');
 s.completed[0]=s.completed[1]=true;
 const r=restoreState(JSON.stringify(s));assert.deepEqual(missionStamps(r,0),['fixed']);assert.deepEqual(r.learningRecords,s.learningRecords);
 assert.doesNotMatch(notebookEntry(r,0).body,/선생님용/);
});
test('정답 기록이 있어야 스스로 칭찬하고 요청한 힌트는 도움 칭찬으로 구분한다',()=>{
 const s=freshState();assert.equal(awardStamp(s,0),'unknown');
 recordResponse(s,1,'prediction','뿌리가 남음',true,'첫 예상','prediction');assert.equal(awardStamp(s,1),'direct');
 recordResponse(s,2,'answer','흙',false,'방울');recordHint(s,2);recordResponse(s,2,'answer','공기',true,'방울');assert.equal(awardStamp(s,2),'helped');
});
test('이전 저장의 direct 스탬프와 없는 응답은 첫 정답의 증거로 추정하지 않는다',()=>{
 const old=freshState();delete old.learningRecords;old.completed[0]=old.completed[1]=true;old.stamps.direct=[0];
 const r=restoreState(JSON.stringify(old));assert.equal(r.completed[0],true);assert.deepEqual(missionStamps(r,0),['unknown']);assert.doesNotMatch(notebookEntry(r,0).body,/선생님용/);
});
test('입구 덮개만 바꾼 두 시험은 덮개 그림·설명·공책 젖음과 정확히 대응한다',()=>{
 const before=fieldBagTrial({surface:'lotus',cover:'open'}),after=fieldBagTrial({...before,cover:'flap'});
 const pair=fieldBagPair({design:after,tests:[before,after]});assert.equal(pair.part,'cover');
 assert.equal(before.rolls,after.rolls);assert.equal(before.notebookDry,false);assert.equal(after.notebookDry,true);
 assert.match(bagArt(before),/입구 덮개: 열림/);assert.match(bagArt(after),/입구 덮개: 닫힘/);
});
test('겉면만 달아 본 가방은 마무리할 수 없고 본 탐구로 넘기지 않는다',()=>{
 const s=freshState(),u={};s.page=8;
 const act=(a,id='')=>fieldMissionAction(s,u,a,id);
 act('field-bag-predict','surface');act('field-bag-test');act('field-bag-upgrade','surface');act('field-bag-test');
 carryFieldEvidence(s,4);assert.equal(s.tests.length,0);assert.equal(testValid(s),false);
 u.fieldMission.mission=4;u.fieldMission.stage=2;
 assert.doesNotMatch(renderFieldMission(s,u),/조립|동그라미/);assert.match(renderFieldSteps(s,u),/data-action="field-stage" data-id="0"/);
});
test('첫 예상은 관찰 이후 바뀌지 않고 노트 퀴즈와 읽음은 왕복 보존된다',()=>{
 const s=freshState(),u={};s.page=4;
 fieldMissionAction(s,u,'field-predict','air:sink');fieldMissionAction(s,u,'field-predict','air:float');assert.equal(s.fieldEvidence.float.predictions.air,'sink');
 s.notebook[2]={read:true,answer:0,firstAnswer:1,attempts:2};const r=restoreState(JSON.stringify(s));assert.deepEqual(r.notebook,s.notebook);assert.match(notebookEntry(r,2).body,/note-read-sticker stuck/);assert.match(notebookEntry(r,2).body,/<details class="note-quiz">/);assert.match(notebookEntry(r,2,{quizOpen:true}).body,/<details class="note-quiz" open>/);assert.match(notebookEntry(r,2).body,/note-quiz-feedback correct/);
});
function memory(initial={}){const data=new Map(Object.entries(initial));return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),data};}
function locks(){let queue=Promise.resolve();return {request:(_key,fn)=>{const next=queue.then(fn);queue=next.catch(()=>{});return next;}};}
test('손상 JSON·null·구조 오류·미지원 버전의 원본을 반복 저장으로 덮어쓰지 않는다',async()=>{
 for(const raw of ['{broken','null','{"version":2}','{"version":2,"completed":[]}',JSON.stringify({...freshState(),version:99})]){
  const storage=memory({[STORAGE_KEY]:raw}),store=createSaveStore(storage,locks());store.load();
  assert.equal(store.status,'invalid');for(let i=0;i<3;i++)assert.equal(await store.save(freshState()),false);
  assert.equal(storage.getItem(STORAGE_KEY),raw);
 }
});
test('쓰기 실패 후 마지막 정상 기록을 보존하고 성공하면 실패 상태가 해제된다',async()=>{
 const original=JSON.stringify(freshState()),storage=memory({[STORAGE_KEY]:original}),store=createSaveStore(storage,locks()),s=store.load();
 const write=storage.setItem;storage.setItem=(k,v)=>{if(k===STORAGE_KEY)throw Error('quota');write(k,v);};s.screen='map';
 assert.equal(await store.save(s),false);assert.equal(store.status,'failed');assert.equal(storage.getItem(STORAGE_KEY),original);assert.equal(storage.getItem(LAST_GOOD_KEY),original);
 storage.setItem=write;assert.equal(await store.save(s),true);assert.equal(store.status,'ready');
});
test('두 탭의 동시 저장은 잠금 아래 하나만 저장하고 오래된 탭·초기화는 충돌한다',async()=>{
 const storage=memory(),lock=locks(),a=createSaveStore(storage,lock),b=createSaveStore(storage,lock),first=a.load(),stale=b.load();
 first.screen='map';stale.page=4;
 assert.deepEqual(await Promise.all([a.save(first),b.save(stale)]),[true,false]);assert.equal(b.status,'conflict');assert.equal(JSON.parse(storage.getItem(STORAGE_KEY)).screen,'map');
 assert.equal(await b.save(freshState()),false);assert.equal(JSON.parse(storage.getItem(STORAGE_KEY)).screen,'map');
});
test('지원하는 구버전과 마지막 정상 복구는 원본과 실제 기록을 보존한다',async()=>{
 const legacy=JSON.stringify({...freshState(),version:1,completed:[true,true,...Array(8).fill(false)]}),storage=memory({[LEGACY_STORAGE_KEY]:legacy}),store=createSaveStore(storage,locks()),s=store.load();
 assert.equal(s.completed[0],true);assert.equal(await store.save(s),true);assert.equal(storage.getItem(LEGACY_STORAGE_KEY),legacy);
 storage.setItem(STORAGE_KEY,'broken');const broken=createSaveStore(storage,locks());broken.load();const restored=await broken.recover();
 assert.equal(restored.completed[0],true);assert.equal(storage.getItem(RECOVERY_KEY),'broken');
});
test('잠금이 없는 환경에서는 보호되지 않은 저장을 수행하지 않는다',async()=>{
 const storage=memory(),store=createSaveStore(storage,null);store.load();assert.equal(await store.save(freshState()),false);assert.equal(store.status,'unsupported');assert.equal(storage.getItem(STORAGE_KEY),null);
});
test('틀린 첫 예상과 관찰 뒤 고친 선택을 연결하되 원래 예상은 지우지 않는다',()=>{
 const s=freshState(),u={};s.page=4;
 fieldMissionAction(s,u,'field-predict','air:sink');fieldMissionAction(s,u,'field-test-model','air');
 assert.equal(s.fieldEvidence.float.predictions.air,'sink');
 const response=s.learningRecords[2].responses['field:float-predict:air'];assert.equal(response.first,'가라앉음');assert.equal(response.last,'뜸');assert.equal(response.correct,true);
 assert.doesNotMatch(notebookEntry(restoreState(JSON.stringify(s)),2).body,/선생님용/);
});
test('동일 조건의 시험 기록을 다시 선택하면 반복 시험 없이 완성 설계를 확인한다',()=>{
 const s=freshState();s.page=9;s.design={surface:'lotus',cover:'flap',linked:true};
 s.tests=[{key:'lotus:flap',surface:'lotus',cover:'flap',clean:true,dry:true},{key:'lotus:open',surface:'lotus',cover:'open',clean:true,dry:false},{key:'plain:open',surface:'plain',cover:'open',clean:false,dry:false}];
 s.inventionExplanations={surface:{key:'plain:open',before:'lotus:open',part:'surface'},cover:{key:'lotus:open',before:'lotus:flap',part:'cover'}};
 assert.equal(testValid(s),false);s.activeTestKey='lotus:flap';assert.equal(testValid(s),true);
 const r=restoreState(JSON.stringify(s));assert.equal(r.tests.length,3);assert.equal(testValid(r),true);
});

test('계절 현장 연결이 완성돼도 본 탐구에는 첫 예상만 이어 쓰고 관찰 기록은 학생이 직접 남긴다',()=>{
 const s=freshState(),u={};s.page=2;
 const act=(a,id)=>fieldMissionAction(s,u,a,id);
 act('field-season-predict','tree:none');act('field-season-predict','herb:roots');
 for(const [k,part,clue] of [['tree','trunk','branches'],['herb','root','rootbud']]){
  act('field-season-link',`${k}:${part}`);
  for(const [i,phase] of ['winter','bud','spring'].entries())act('field-order',`${k}:${phase}:${i}`);
  act('field-season-clue',`${k}:${clue}`);
 }
 carryFieldEvidence(s,1);
 assert.equal(s.seasonPrediction.cherry,'none');assert.equal(s.seasonPrediction.sowthistle,'roots');
 assert.deepEqual(s.seasonalRecords,[]);assert.deepEqual(s.linkedEvidence,[]);assert.deepEqual(s.seasonPhotos,{});assert.equal(s.completed[2],false);
 const unfinished=freshState();carryFieldEvidence(unfinished,1);assert.deepEqual(unfinished.seasonPrediction,freshState().seasonPrediction);
});

test('현장 정원의 식물과 까닭을 잇고 원래 자리를 그대로 기록한다',()=>{
 function complete(s){s.page=6;const u={};fieldMissionAction(s,u,'field-garden-ground','');for(const [env,zone] of [['water','pond'],['grass','meadow'],['dry','ridge']])fieldMissionAction(s,u,'field-place-environment',`${env}:${zone}`);for(const [plant,z] of [['hyacinth','pond'],['cherry','meadow'],['aloe','ridge']])fieldMissionAction(s,u,'field-place-plant',`${plant}:${z}`);fieldMissionAction(s,u,'field-garden-rain','');}
 const s=freshState();complete(s);carryFieldEvidence(s,3);s.page=7;const u={};
 assert.equal(fieldRecordPage(s,6),6);assert.equal(pageReady(s,6),true);assert.equal(fieldRecordPage(s,7),7);
 const original={...s.garden};assert.deepEqual(original,{hyacinth:6,cherry:8,aloe:10});assert.equal(s.completed[6],false);
 assert.match(learningAction(s,u,'garden-review-reason','aloe'),/식물 하나/);
 learningAction(s,u,'garden-review-pick','hyacinth');
 learningAction(s,u,'garden-review-pick','aloe');assert.deepEqual(s.garden,original);
 assert.equal(pageReady(s,7),false);assert.deepEqual(s.gardenReasons,[]);
 learningAction(s,u,'garden-review-link','aloe:cherry');assert.equal(pageReady(s,7),false);
 assert.match(learningAction(s,u,'garden-review-link','aloe:aloe'),/빛나는 곳/,'틀린 뒤에는 고른 식물을 다시 봐야 보기가 열린다');assert.equal(pageReady(s,7),false);
 learningAction(s,u,'look-again');learningAction(s,u,'garden-review-link','aloe:aloe');assert.equal(pageReady(s,7),true);
 carryFieldEvidence(s,3);assert.deepEqual(s.garden,original);
 assert.deepEqual(s.gardenPhoto.cells[10],['dry','aloe']);
 const back=restoreState(JSON.stringify(s));assert.equal(pageReady(back,7),true);assert.equal(back.garden.aloe,10);
 assert.equal(back.learningRecords[3].responses['core:garden-site:aloe'].wrong,1);
 learningAction(back,u,'garden-review-pick','cherry');assert.equal(back.gardenReview.plant,'aloe');
 // A completed garden review made by the old movement control keeps the actual tile and result.
 const old=structuredClone(s);old.garden.aloe=11;old.gardenReview.cell=11;
 const oldRestored=restoreState(JSON.stringify(old));assert.equal(pageReady(oldRestored,7),true);assert.equal(oldRestored.garden.aloe,11);
 const edited=structuredClone(s);edited.garden.aloe=11;assert.equal(pageReady(edited,7),false);
 learningAction(edited,u,'garden-review-link','aloe:aloe');assert.equal(pageReady(edited,7),true);
 assert.deepEqual(edited.gardenReview,{plant:'aloe',from:11,cell:11,explained:true});
 const own=freshState();complete(own);own.terrain[0]='dry';carryFieldEvidence(own,3);assert.equal(own.terrain[0],'dry','학생이 만든 땅은 그대로 둔다');assert.deepEqual(own.garden,{});

});

test('잎 현장을 마친 새 학생은 크게 보기 쪽 없이 분류 쪽에서 두 쪽 기록을 함께 채우고, 옛 기록은 그대로다',()=>{
 const ready=()=>{const s=freshState();s.journeyRequired[0]=true;const u={};lookAtLeaves((a,id)=>fieldMissionAction(s,u,a,id));
  s.page=0;fieldMissionAction(s,u,'field-stage','1');for(const [id,g] of [['maple','yes'],['pine','no'],['camellia','yes']])fieldMissionAction(s,u,'field-place',`leaf:${id}|sort:edge:${g}`);return s;};
 const s=ready();
 assert.equal(fieldRecordPage(s,0),1,'잎 크게 보기 쪽을 건너뛴다');
 s.page=1;s.screen='activity';const top=renderActivity(s,{activityMode:'explore'},()=>'').match(/<header class="activity-pill"[\s\S]*?<\/header>/)[0];
 assert.match(top,/은행잎의 새 짝 찾기/);assert.doesNotMatch(top,/공책/,'잎 쪽 제목은 가방 제목으로 바뀌지 않는다');
 s.page=1;const u={};learningAction(s,u,'leaf-pick','cherry');assert.equal(s.leafComparisonSeen,true,'고른 카드가 크게 보이면 확대해 본 것이다');
 learningAction(s,u,'leaf-pick','cherry');
 sortLeaves(s,u,'edge');sortLeaves(s,u,'narrow');assert.equal(pageReady(s,1),false);learningAction(s,u,'leaf-partner','cherry');assert.equal(pageReady(s,1),true);
 const fresh=ready();fresh.page=1;const v={};sortLeaves(fresh,v,'edge');sortLeaves(fresh,v,'narrow');learningAction(fresh,v,'leaf-partner','cherry');
 assert.equal(pageReady(fresh,1),true,'카드를 끌어 놓기만 해도 분류 쪽을 마칠 수 있다');
 const old=ready();old.completed[0]=true;assert.equal(fieldRecordPage(old,0),0,'크게 보기 쪽만 마친 옛 기록은 예전 순서대로 간다');assert.equal(fieldRecordPage(old,1),1);
});
test('같은 내용의 저장도 다른 탭 변경을 감지하고 실제 진전 때만 복구 지점이 이동한다',async()=>{
 const storage=memory(),lock=locks(),a=createSaveStore(storage,lock),s=a.load();
 await a.save(s);
 const first=storage.getItem(STORAGE_KEY),b=createSaveStore(storage,lock),old=b.load();
 s.journeyRequired[0]=true;
 const second=JSON.stringify(s);
 const ops=[a.save(s),a.save(s)];
 s.screen='activity';ops.push(a.save(s));
 assert.deepEqual(await Promise.all(ops),[true,true,true]);
 assert.equal(a.backup(),first);
 assert.equal(await b.save(old),false);
 assert.equal(b.status,'conflict');
 const active=storage.getItem(STORAGE_KEY);
 assert.deepEqual(JSON.parse(active),{...JSON.parse(second),screen:'activity'});
 s.fieldEvidence.leaves.scans.maple=['shape'];
 assert.equal(await a.save(s),true);
 assert.equal(a.backup(),active);
});
