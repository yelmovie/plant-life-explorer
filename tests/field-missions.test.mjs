import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderActivity} from '../src/learning.js';
import {freshState} from '../src/model.js';
import {normalizeFieldEvidence,fieldMissionReady,fieldBagPair,fieldSteps} from '../src/field-missions-state.js';
import {fieldMissionAction,renderFieldMission,fieldFeedback,fieldNextButton,fieldLockReason} from '../src/field-missions.js';
import {LENS_SPOTS} from '../src/field-hands-leaf.js';
import {lookAtLeaves} from './leaf-sort-fixture.mjs';
import {observationRecord} from '../src/research-notebook.js';
const setup=page=>{const s={page,fieldEvidence:normalizeFieldEvidence(null)},u={};return {s,u,act:(a,id)=>fieldMissionAction(s,u,a,id),drop:(item,target)=>fieldMissionAction(s,u,'field-place',`${item}|${target}`)};};
test('버튼 모드 안내를 바꾸고 분류가 끝난 표본 버튼을 제외한다',()=>{
 const {s,u,act,drop}=setup(0);
 renderFieldMission(s,u);
 lookAtLeaves(act);
 act('field-stage','1');
 assert.doesNotMatch(fieldFeedback(u).text,/버튼 보이기/,'버튼 방식 스위치는 설정에 있다');
 assert.doesNotMatch(renderFieldMission(s,u),/줄지어|매끈/,'나눌 카드에는 바구니 답이 될 글이 없다(확대 그림만)');
 assert.match(renderFieldMission(s,u),/card-zoom/);
 act('field-keys');
 assert.match(fieldFeedback(u).text,/버튼으로 해 보자/);
 assert.match(renderFieldMission(s,u),/분류 버튼/);
 drop('leaf:maple','sort:edge:yes');
 assert.doesNotMatch(renderFieldMission(s,u),/data-field-item="leaf:maple"/);
 assert.match(renderFieldMission(s,u),/data-field-item="leaf:pine"/);
 drop('leaf:pine','sort:edge:no');
 drop('leaf:camellia','sort:edge:yes');
 assert.doesNotMatch(renderFieldMission(s,u),/data-field-drop="sort:edge:/);
 act('field-keys');
 assert.match(fieldFeedback(u).text,/표본을 눌러 살펴봐/);
});
test('현장 기록은 손상값과 무관한 완료 플래그를 버리고 빈 연구를 통과시키지 않는다',()=>{
 const e=normalizeFieldEvidence({leaves:{scans:{maple:['shape','edge','x']}},bag:{tests:[{surface:'lotus',cover:'flap',pocket:'flap',rolls:false}]},ready:true});
 assert.deepEqual(e.leaves.scans.maple,['shape','edge']);assert.equal(e.bag.tests[0].rolls,true);
 for(let i=0;i<5;i++)assert.equal(fieldMissionReady({fieldEvidence:e},i),false);
 assert.deepEqual(normalizeFieldEvidence(JSON.parse(JSON.stringify(e))),e);
 assert.deepEqual(e.leaves.compare,{rule:'',pair:[],answer:''},'비교가 없던 기록은 빈 비교로 읽는다');
 assert.deepEqual(normalizeFieldEvidence({leaves:{compare:{rule:'color',pair:['maple','maple','oak','pine','camellia'],answer:'both'}}}).leaves.compare,{rule:'',pair:['maple','pine'],answer:'both'});
 assert.equal(normalizeFieldEvidence({leaves:{compare:{rule:'edge',pair:['maple'],answer:'one'}}}).leaves.compare.answer,'','잎 두 장이 없으면 답도 없다');
});
test('현장 잎 임무는 여섯 곳 관찰, 고른 기준의 두 잎 비교, 톱니 기준 나누기로 끝난다',()=>{
 const {s,u,act,drop}=setup(0);
 drop('leaf:maple','sort:edge:yes');assert.deepEqual(s.fieldEvidence.leaves.edge,{});
 for(const region of ['shape','edge'])drop('lens',`scan:maple:${region}`);
 assert.equal(fieldSteps(s.fieldEvidence,0)[0],false,'단풍나무만 봐서는 관찰이 끝나지 않는다');
 assert.equal(fieldLockReason(s),'관찰 4곳이 남았어');
 assert.match(act('field-sort','edge:maple:yes'),/남은 4곳/);assert.match(act('field-compare-rule','edge'),/남은 4곳/);
 assert.deepEqual(s.fieldEvidence.leaves.edge,{});assert.equal(s.fieldEvidence.leaves.compare.rule,'');
 for(const id of ['pine','camellia'])for(const region of ['shape','edge'])act('field-drop',`scan:${id}:${region}`);
 assert.equal(u.fieldMission.lastFound,'camellia:edge','버튼으로 본 곳도 지금 본 곳으로 남는다');
 assert.equal(fieldLockReason(s),'두 잎 비교가 남았어');assert.match(act('field-sort','edge:maple:yes'),/두 잎을 비교/);
 assert.equal(fieldSteps(s.fieldEvidence,0)[0],false);assert.match(fieldNextButton(s,u),/data-action="field-compare-open"[^>]*>두 잎 비교하기/);
 assert.match(act('field-compare-answer','one'),/기준을 하나/);act('field-compare-rule','shape');assert.match(act('field-compare-answer','one'),/잎 두 장/);
 for(const id of ['maple','camellia','pine'])act('field-compare-leaf',id);
 assert.deepEqual(s.fieldEvidence.leaves.compare.pair,['camellia','pine'],'세 번째로 고른 잎은 먼저 고른 잎을 대신한다');
 act('field-compare-leaf','pine');assert.deepEqual(s.fieldEvidence.leaves.compare.pair,['camellia','pine'],'고른 잎을 다시 눌러도 그대로다');
 for(let i=0;i<3;i++)assert.match(act('field-compare-answer','both'),/나란히 다시 봐/);assert.equal(u.fieldMission.success,false);assert.equal(fieldSteps(s.fieldEvidence,0)[0],false);
 assert.equal(s.learningRecords?.[0]?.responses['field:compare:shape:camellia+pine'].attempts,1,'같은 답을 연달아 눌러도 응답은 한 번이다');
 assert.match(act('field-compare-answer','one'),/맞아! 소나무만 가늘고 길쭉해\. 모양으로 보면 서로 다른 무리야\./);assert.equal(u.fieldMission.success,true);
 assert.equal(fieldSteps(s.fieldEvidence,0)[0],true);assert.equal(fieldLockReason(s),'톱니 기준 나누기가 남았어');
 const kept=JSON.stringify(s.fieldEvidence.leaves.compare);act('field-compare-rule','edge');act('field-compare-leaf','maple');act('field-compare-answer','none');
 assert.equal(JSON.stringify(s.fieldEvidence.leaves.compare),kept,'맞게 끝낸 비교는 기록으로 남고 바뀌지 않는다');
 for(const id of ['maple','pine'])drop('leaf:'+id,`sort:edge:${id==='pine'?'no':'yes'}`);
 assert.equal(fieldMissionReady(s,0),false);
 drop('leaf:camellia','sort:edge:yes');assert.deepEqual(s.fieldEvidence.leaves.narrow,{});
 assert.equal(fieldMissionReady(s,0),true);
 assert.equal(fieldLockReason(s),'');
 const full=Object.assign(freshState(),{screen:'activity',page:0,fieldEvidence:s.fieldEvidence});full.journeyRequired[0]=true;const page=renderActivity(full,{...u,activityMode:'field'},()=>'');
 assert.match(page,/현장 임무 성공.*발견을 연구 노트에 담기/,'리피가 다음에 누를 곳을 알려 준다');assert.doesNotMatch(page,/lock-reason/);
});
test('잎 그림에는 잎마다 겹치지 않는 가운데·가장자리 버튼이 있고 관찰 n/6과 남은 곳을 바로 보여 준다',()=>{
 // 두 버튼의 중심은 그림 높이의 .48만큼 떨어져, 가장 작은 그림(110px)에서도 48px 원 두 개가 겹치지 않는다.
 for(const [id,{shape,edge}] of Object.entries(LENS_SPOTS))assert.ok(Math.abs(shape[0][1]-edge[0][1])*110>=48+4,id);
 const s=Object.assign(freshState(),{screen:'activity',page:0});s.journeyRequired[0]=true;const u={activityMode:'field'},act=(a,id)=>fieldMissionAction(s,u,a,id),view=()=>renderActivity(s,u,()=>'');
 let html=view();
 assert.equal((html.match(/class="leaf-spot /g)||[]).length,6);assert.match(html,/aria-label="관찰 0\/6"/);assert.match(html,/남은 곳 <b>6<\/b><span> · 단풍나무 2 · 소나무 2 · 동백나무 2<\/span>/);
 assert.match(html,/<span class="lock-reason" id="field-lock-reason">[\s\S]*?관찰 6곳이 남았어<\/span><button class="btn primary "[^>]*aria-disabled="true" data-reason="관찰 6곳이 남았어\.[^"]*"[^>]*aria-describedby="field-lock-reason"/,'잠긴 까닭이 저장 버튼 옆에 보인다');
 act('field-drop','scan:pine:shape');act('field-drop','scan:pine:shape');html=view();
 assert.deepEqual(s.fieldEvidence.leaves.scans.pine,['shape'],'연달아 눌러도 한 번만 기록된다');
 assert.match(html,/aria-label="관찰 1\/6"/);assert.match(html,/남은 곳 <b>5<\/b><span> · 단풍나무 2 · 소나무 1 · 동백나무 2<\/span>/);
 assert.match(html,/class="leaf-spot found now" [^>]*data-spot="pine:shape" aria-label="소나무 가운데 다시 보기 · 살펴본 곳"><i aria-hidden="true">✓<\/i><span>가운데<\/span>/,'지금 본 곳이 그림 위에 표시된다');
 lookAtLeaves((a,id)=>a==='field-scan'&&act(a,id));html=view();
 assert.match(html,/aria-label="관찰 6\/6"/);assert.match(html,/data-scan-left role="status"><\/span>/);assert.match(html,/두 잎 비교가 남았어/);assert.match(html,/objective-next" data-action="field-compare-open"/);
 act('field-compare-open');act('field-compare-rule','edge');act('field-compare-leaf','maple');act('field-compare-leaf','camellia');html=view();
 assert.match(html,/class="leaf-compare [^"]*rule-edge"/);assert.equal((html.match(/class="compare-zoom"/g)||[]).length,2,'가장자리 기준은 두 가장자리를 크게 보여 준다');
 assert.doesNotMatch(html,/톱니가 줄지어/,'답을 고르기 전에는 관찰 문장으로 답을 알려 주지 않는다');
 act('field-compare-answer','both');html=view();
 assert.match(html,/class="compare-result" role="status">✓ 가장자리 기준 · 둘 다 톱니가 있어\. 가장자리로 보면 같은 무리야\./);assert.match(html,/톱니 기준 나누기가 남았어/);
 assert.equal(s.learningRecords[0].responses['field:compare:edge:camellia+maple'].last,'둘 다 톱니 있음');
 assert.ok(observationRecord(s,0).includes('단풍나무·동백나무 · 가장자리 기준 비교: 둘 다 톱니가 있어. 가장자리로 보면 같은 무리야.'),'비교한 결과는 연구 노트의 관찰 기록에 담긴다');
 act('field-compare-close');assert.match(view(),/data-lens-bench/,'돋보기로 다시 볼 수 있다');
});
test('예전 흐름(단풍나무 연습 뒤 톱니 나누기)으로 마친 기록은 그대로 완료다',()=>{
 const old={page:0,fieldEvidence:normalizeFieldEvidence({leaves:{scans:{maple:['shape','edge']},edge:{maple:'yes',pine:'no',camellia:'yes'}}})};
 assert.deepEqual(fieldSteps(old.fieldEvidence,0),[true,true]);assert.equal(fieldMissionReady(old,0),true);assert.equal(fieldLockReason(old),'');
 assert.equal(fieldNextButton(old,{}),'');assert.match(renderFieldMission(old,{}),/aria-label="관찰 2\/6"/,'남은 잎은 원하면 더 살펴볼 수 있다');
});
test('계절 사진의 잘못된 연결과 중복 사진 순서는 증거가 되지 않는다',()=>{
 const {s,drop,act}=setup(2);act('field-season-clue','tree:branches');act('field-season-clue','herb:rootbud');drop('season:tree','link:tree:leaf');drop('season:herb','link:herb:root');
 for(const k of ['tree','herb'])for(const [i,p] of ['winter','bud','spring'].entries())drop(`frame:${k}:${p}`,`order:${k}:${i}`);
 assert.equal(fieldMissionReady(s,1),false);drop('season:tree','link:tree:trunk');assert.equal(fieldMissionReady(s,1),true);
 drop('frame:herb:winter','order:herb:2');assert.equal(fieldMissionReady(s,1),false);
 drop('frame:herb:winter','order:herb:0');assert.equal(fieldMissionReady(s,1),true);
});
test('시간 다이얼은 계절 순서대로 놓이고 한 바퀴 돌리면 순서가 기록된다',()=>{
 const {s,u,act,drop}=setup(2);for(const k of ['tree','herb'])act('field-season-predict',k+':roots');
 act('field-stage','1');assert.deepEqual([...renderFieldMission(s,u,2).matchAll(/data-dial-card="(\w+)"/g)].map(m=>m[1]),['winter','bud','spring']);
 act('field-season-turn','plant');assert.deepEqual(s.fieldEvidence.seasons.tree,['','','']);
 drop('season:tree','link:tree:trunk');drop('season:herb','link:herb:root');act('field-season-clue','tree:branches');act('field-season-clue','herb:rootbud');
 act('field-season-turn','tree');assert.equal(fieldMissionReady(s,1),false);
 act('field-season-turn','herb');assert.equal(fieldMissionReady(s,1),true);
});
test('모형 실험은 예상, 두 실험, 관찰 결과와 공기 공간의 연결을 요구한다',()=>{
 const {s,drop}=setup(4);drop('model:air','tank');assert.deepEqual(s.fieldEvidence.float.tested,[]);
 drop('model:air','predict:sink');drop('model:solid','predict:float');
 for(const id of ['air','solid'])drop('model:'+id,'tank');
 // Dropping a model in the tank records where it came to rest; the link to air is still needed.
 assert.deepEqual(s.fieldEvidence.float.observed,{air:'float',solid:'sink'});assert.equal(fieldMissionReady(s,2),false);
 drop('reason:air-space','reason:solid');assert.equal(fieldMissionReady(s,2),false);
 drop('reason:air-space','reason:air');assert.equal(fieldMissionReady(s,2),true);
 assert.equal(s.fieldEvidence.float.predictions.air,'sink','틀린 예상도 관찰을 거쳐 성공할 수 있고 처음 예상은 보존된다');
});
test('정원의 그림표와 식물 카드는 땅과 어긋난 차례라 늘 첫 카드를 첫 빈 땅에 놓으면 하나도 맞지 않는다',()=>{
 const {s,u,act,drop}=setup(6),g=s.fieldEvidence.garden,env={pond:'water',meadow:'grass',ridge:'dry'},home={hyacinth:'pond',cherry:'meadow',aloe:'ridge'},zones=Object.keys(env);
 const items=kind=>[...renderFieldMission(s,u).matchAll(new RegExp(`data-field-item="${kind}:(\\w+)"`,'g'))].map(m=>m[1]);
 const empty=key=>[...renderFieldMission(s,u).matchAll(new RegExp(`data-zone="(\\w+)" data-env="(\\w*)" data-plant="(\\w*)"`,'g'))].filter(m=>!m[key]).map(m=>m[1]);
 act('field-garden-ground');
 // Whatever one bed already holds, the cards left never sit in the order of the beds left.
 for(const placed of [[],...zones.map(z=>[z])]){
  g.environments=Object.fromEntries(placed.map(z=>[z,env[z]]));const tags=items('environment'),beds=empty(2);
  assert.equal(tags.length,beds.length);tags.forEach((t,i)=>assert.notEqual(t,env[beds[i]],`그림표 ${placed.join()||'처음'}: ${i+1}번째`));
 }
 g.environments={};for(let i=0;i<6;i++){drop('environment:'+items('environment')[0],'environment:'+empty(2)[0]);assert.deepEqual(g.environments,{},'첫 그림표를 첫 빈 땅에 놓기만 하면 붙지 않는다');}
 const tagRow=items('environment').map(t=>t);
 g.environments={...env};act('field-stage','1');
 for(const placed of [[],...Object.keys(home).map(p=>[p])]){
  g.plants=Object.fromEntries(placed.map(p=>[p,home[p]]));const plants=items('plant'),beds=empty(3);
  assert.equal(plants.length,beds.length);plants.forEach((p,i)=>assert.notEqual(home[p],beds[i],`식물 ${placed.join()||'처음'}: ${i+1}번째`));
 }
 g.plants={};assert.notDeepEqual(items('plant').map(p=>env[home[p]]),tagRow,'식물 카드는 그림표와도 다른 차례다');
 for(let i=0;i<6;i++){drop('plant:'+items('plant')[0],'plant:'+empty(3)[0]);assert.deepEqual(g.plants,{},'첫 식물 카드를 첫 빈 땅에 놓기만 하면 심기지 않는다');}
});
test('정원은 비를 본 뒤 그림표를 붙여 땅을 만들고 맞는 땅에 심어 시험하며 같은 자리를 다시 눌러도 시험을 보존한다',()=>{
 const {s,act,drop,u}=setup(6);act('field-garden-rain');assert.equal(fieldMissionReady(s,3),false);
 drop('plant:hyacinth','plant:pond');assert.deepEqual(s.fieldEvidence.garden.plants,{},'비를 내려 땅이 생기기 전에는 심을 수 없다');
 drop('environment:water','environment:pond');assert.deepEqual(s.fieldEvidence.garden.environments,{},'비를 보기 전에는 그림표를 붙이지 않는다');
 act('field-garden-ground');assert.deepEqual(s.fieldEvidence.garden.environments,{},'비만으로는 땅 이름이 생기지 않는다');
 assert.doesNotMatch(renderFieldMission(s,u),/물가|들판|건조한 곳/,'그림표를 다 붙이기 전에는 땅 이름이 화면에 없다');
 drop('environment:water','environment:meadow');assert.deepEqual(s.fieldEvidence.garden.environments,{},'다른 땅에 붙인 그림표는 남지 않는다');assert.equal(u.fieldMission.gardenMiss,'meadow');
 // 12-26: the wrong tag locks the cards until it rains once more (the cloud lights up); no count, no wait.
 drop('environment:water','environment:pond');assert.deepEqual(s.fieldEvidence.garden.environments,{},'잠긴 동안에는 맞는 자리도 받지 않는다');
 assert.match(renderFieldMission(s,u),/garden-cloud-btn look-here/);assert.match(renderFieldMission(s,u),/aria-disabled="true"[^>]*data-action="field-select"/);
 act('field-garden-ground');assert.doesNotMatch(renderFieldMission(s,u),/look-here|choice-dim/,'비를 다시 보면 열린다');
 drop('environment:water','environment:pond');drop('environment:grass','environment:meadow');
 assert.doesNotMatch(renderFieldMission(s,u),/물가|들판|건조한 곳/,'하나라도 남으면 이름은 아직이다');
 drop('environment:dry','environment:ridge');assert.deepEqual(s.fieldEvidence.garden.environments,{pond:'water',meadow:'grass',ridge:'dry'});
 assert.match(renderFieldMission(s,u),/물가/);
 act('field-stage','1');drop('plant:aloe','plant:pond');assert.deepEqual(s.fieldEvidence.garden.plants,{},'맞지 않는 땅에는 심기지 않는다');assert.equal(u.fieldMission.gardenMiss,'pond');
 assert.doesNotMatch(fieldFeedback(u).text,/물이 고인|스며든 흙|흘러가 버려/,'틀린 뒤의 말이 답할 땅을 알려 주지 않는다');
 assert.match(renderFieldMission(s,u),/look-here" data-action="field-look" data-id="bed:pond"/,'잘못 심은 땅이 빛난다');
 drop('plant:hyacinth','plant:pond');assert.deepEqual(s.fieldEvidence.garden.plants,{},'잠긴 동안에는 맞는 자리도 받지 않는다');
 act('field-look','bed:pond');assert.match(fieldFeedback(u).text,/물가: 빗물이 고여 있어/);
 for(const [plant,z] of [['hyacinth','pond'],['cherry','meadow'],['aloe','ridge']])drop('plant:'+plant,'plant:'+z);
 assert.equal(fieldMissionReady(s,3),false);act('field-garden-rain');assert.equal(fieldMissionReady(s,3),true);
 drop('plant:aloe','plant:meadow');assert.equal(fieldMissionReady(s,3),true,'틀린 자리는 거절되어 시험 결과가 그대로다');
 drop('plant:cherry','plant:meadow');assert.equal(fieldMissionReady(s,3),true);
 drop('environment:grass','environment:meadow');assert.equal(fieldMissionReady(s,3),true);act('field-garden-ground');assert.equal(fieldMissionReady(s,3),true);
 act('field-place-environment','water:meadow');assert.equal(fieldMissionReady(s,3),true,'맞지 않는 그림표는 붙지 않아 시험 결과가 그대로다');
});
test('10월 판에 틀리게 붙인 땅 그림표와 틀린 자리 식물은 비워서 다시 붙여 끝낼 수 있다',()=>{
 // 10월 21~27일 판은 틀린 그림표(땅)와 틀린 자리(식물)도 저장했다.
 const wrongEnv=normalizeFieldEvidence({garden:{environments:{pond:'grass',meadow:'grass',ridge:'water'}}}).garden;
 assert.deepEqual(wrongEnv.environments,{meadow:'grass'},'맞는 땅만 남는다');
 const wrongPlant=normalizeFieldEvidence({garden:{environments:{pond:'water',meadow:'grass',ridge:'dry'},plants:{hyacinth:'pond',cherry:'ridge',aloe:'meadow'}}}).garden;
 assert.deepEqual(wrongPlant.plants,{hyacinth:'pond'},'맞는 자리 식물만 남는다');
 const {s,act}=setup(6);s.fieldEvidence.garden={environments:{pond:'grass',ridge:'water'},plants:{cherry:'ridge',aloe:'meadow'},testedKey:''};
 act('field-garden-ground');for(const [env,z] of [['water','pond'],['grass','meadow'],['dry','ridge']])act('field-place-environment',`${env}:${z}`);
 for(const [plant,z] of [['hyacinth','pond'],['cherry','meadow'],['aloe','ridge']])act('field-place-plant',`${plant}:${z}`);
 act('field-garden-rain');assert.equal(fieldMissionReady(s,3),true,'옛 저장도 끝까지 간다');
});
test('가방 현장은 보통·연잎만·덮개만·둘 다 비 시험으로 끝난다',()=>{
 const {s,act}=setup(8),bag=()=>s.fieldEvidence.bag;act('field-bag-test');assert.equal(bag().tests.length,0,'예상 전에는 비를 내리지 않는다');
 act('field-bag-predict','surface');act('field-bag-test');act('field-bag-test');assert.equal(bag().tests.length,1);assert.deepEqual(fieldSteps(s.fieldEvidence,4),[true,false]);
 act('field-bag-upgrade','surface');act('field-bag-test');assert.equal(bag().comparisons.surface.part,'surface');
 act('field-bag-upgrade','cover');act('field-bag-test');assert.equal(bag().comparisons.cover.before,'lotus:open');
 assert.equal(bag().tests.at(-1).notebookDry,true,'둘 다 달면 공책이 뽀송');assert.deepEqual(fieldSteps(s.fieldEvidence,4),[true,false],'덮개만 단 가방은 아직');
 act('field-bag-upgrade','surface');assert.deepEqual(bag().design,{surface:'plain',cover:'flap'},'연잎 겉면을 뗄 수 있다');act('field-bag-test');
 assert.equal(bag().tests.at(-1).notebookDry,false,'덮개만 달면 천에 빗물이 스며든다');assert.deepEqual(fieldSteps(s.fieldEvidence,4),[true,true]);
 assert.equal(fieldMissionReady(s,4),true);
 assert.equal(bag().tests.length,4);
 assert.equal(bag().delivered,'','비 시험은 학생이 까닭을 골랐다는 증거가 아니다');
});
test('가방 카드: 한 번 누르면 그 가방이 올라가고, 어떤 순서로 비를 내려도 세 가방을 마치면 비교가 채워진다',()=>{
 const {s,u:ui,act}=setup(8),bag=()=>s.fieldEvidence.bag;
 assert.match(act('field-bag-try','lotus:flap'),/먼저 무엇을 바꾸면|예상/,'예상 전에는 가방을 올리지 않는다');
 act('field-bag-predict','surface');assert.match(act('field-bag-try','lotus:flap'),/처음 가방에 비를/,'처음 가방 비가 먼저다');
 act('field-bag-test');
 // 12-25: the lotus bags wait for the water drop on plain cloth and on the lotus leaf; the cover-only bag does not.
 assert.match(act('field-bag-try','lotus:flap'),/물방울을 떨어뜨려/,'연잎을 보기 전에는 연잎 가방을 고를 수 없다');assert.deepEqual(bag().design,{surface:'plain',cover:'open'});
 assert.match(act('field-place','drop:water|surface:lotus'),/굴러떨어졌어.*보통 천에도/);assert.match(act('field-bag-try','lotus:open'),/물방울을 떨어뜨려/,'천도 봐야 열린다');
 assert.match(act('field-drop','surface:cloth'),/스며들었어/,'물방울 자리를 누르기만 해도 떨어뜨린다');
 assert.match(renderFieldMission(s,ui),/leaf-drop-go[\s\S]*|살펴보고 <b>가방 고르러 가기/,'두 물방울을 본 뒤에도 굴러떨어지는 것을 보도록 장면이 남는다');assert.match(renderFieldMission(s,ui),/leaf-drop-go/);assert.doesNotMatch(renderFieldMission(s,ui),/bag-pick/);
 act('field-leaf-drop','go');assert.match(renderFieldMission(s,ui),/bag-pick/,'「가방 고르러 가기」를 누르면 가방 카드가 나온다');
 assert.match(act('field-bag-try','lotus:flap'),/덮개 가방을 올렸어/);assert.deepEqual(bag().design,{surface:'lotus',cover:'flap'});assert.equal(ui.fieldMission.bagAutoRain,true,'카드를 누르면 비가 저절로 시작된다');
 act('field-bag-test');assert.equal(act('field-bag-try','plain:open'),'','처음 가방 카드는 없다');
 act('field-bag-try','plain:flap');act('field-bag-test');act('field-bag-try','lotus:open');act('field-bag-test');
 assert.deepEqual(fieldSteps(s.fieldEvidence,4),[true,true],'두 부품을 함께 바꾼 순서여도 비교가 채워진다');
 for(const part of ['surface','cover']){const c=bag().comparisons[part],k=c.before.split(':'),m=c.after.split(':');assert.equal(['surface','cover'].filter((p,i)=>k[i]!==m[i]).join(),part);}
 assert.match(act('field-bag-try','lotus:open'),/방금 비를 맞았어/,'방금 시험한 가방은 다시 비를 내리지 않는다');
 assert.equal(fieldMissionReady(s,4),true);
});
test('가방은 한 번에 한 부품만 달 수 있어 두 부품을 함께 바꾼 시험이 생기지 않는다',()=>{
 const {s,act}=setup(8);act('field-bag-predict','cover');act('field-bag-test');act('field-bag-upgrade','surface');
 assert.match(act('field-bag-upgrade','cover'),/먼저 비를 내려/);assert.equal(s.fieldEvidence.bag.design.cover,'open');
 act('field-bag-test');assert.equal(fieldBagPair(s.fieldEvidence.bag).part,'surface');assert.equal(fieldSteps(s.fieldEvidence,4)[1],false);
 assert.equal(fieldMissionReady(s,4),false);
});
test('선택 후 놓기와 드래그는 같은 결과를 만들고 무관한 조합은 상태를 바꾸지 않는다',()=>{
 const a=setup(0),b=setup(0);a.act('field-select','lens');a.act('field-drop','scan:maple:edge');b.drop('lens','scan:maple:edge');assert.deepEqual(a.s.fieldEvidence,b.s.fieldEvidence);
 const before=JSON.stringify(a.s.fieldEvidence);a.drop('model:air','part:cover');assert.equal(JSON.stringify(a.s.fieldEvidence),before);assert.equal(a.act('something',''),false);
 for(let i=0;i<5;i++)assert.match(renderFieldMission({page:i*2,fieldEvidence:normalizeFieldEvidence(null)},{},i*2),/mission-workspace/);
});
