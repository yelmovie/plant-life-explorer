import {emptyChallenges,normalizeChallenges} from './field-challenge.js';
import {emptyLearningRecords,normalizeLearningRecords,learningStamp,normalizeNotebook} from './learning-records.js';
import {normalizeFieldEvidence,fieldMissionReady,fieldSteps,FIELD_BAG_VARIANTS} from './field-missions-state.js';
import {normalizeBuds} from './winter-buds.js';
import {josa} from './josa.js';
import {normalizeVillageEncounters} from './village-encounters.js';
export const STORAGE_KEY = 'green-garden-mvp-v2';
export const LEGACY_STORAGE_KEY = 'green-garden-mvp-v1';
export const PLANTS = [
  {id:'cherry',name:'벚나무',unit:'그루',edge:true,narrow:false,shape:'넓고 끝이 뾰족한 잎',edgeText:'가장자리에 톱니가 있어',habitat:'grass',reason:'땅에 뿌리를 내려 물을 빨아들여'},
  {id:'ginkgo',name:'은행잎',edge:false,narrow:false,shape:'부채처럼 넓게 펼쳐진 잎',edgeText:'가장자리에 톱니가 없어'},
  {id:'grass',name:'강아지풀',edge:false,narrow:true,shape:'가늘고 길쭉한 잎',edgeText:'가장자리에 톱니가 없어'},
];
export const HABITAT_PLANTS = [
  {id:'hyacinth',name:'부레옥잠',unit:'포기',habitat:'water',reason:'잎자루 속 공기가 물에 뜨는 데 도움을 줘'},
  {id:'aloe',name:'알로에',unit:'포기',habitat:'dry',reason:'두꺼운 잎에 물을 저장해'},
  PLANTS[0],
];
export const HABITAT_COMPARE_PLANT='aloe';
export const HABITATS = {water:'물가',grass:'들판',dry:'건조 구역'};
export const MISSIONS = [
  {name:'식물 기록 보관소',short:'관찰과 분류',npc:'leaf',evidence:'표본 관찰·분류 기록',desc:'잎 속에 숨은 단서를 찾아봐!',color:'#638948'},
  {name:'계절 관찰 돔',short:'계절과 생활',npc:'flower',evidence:'계절 생활 증거',desc:'시간을 움직여 겨울의 비밀을 찾아봐.',color:'#bd805b'},
  {name:'환경 실험실',short:'환경과 특징',npc:'water',evidence:'환경 연결 보고서',desc:'식물은 어떤 곳에서 살아갈까?',color:'#568f9a'},
  {name:'우리의 연구 정원',short:'정원 만들기',npc:'leaf',evidence:'나의 연구 정원 설계도',desc:'연구한 식물에게 알맞은 집을 만들어 줘.',color:'#7e9643'},
  {name:'식물 발명 공방',short:'발명과 개선',npc:'flower',evidence:'발명품 테스트 보고서',desc:'식물의 지혜로 생활 문제를 해결해 봐.',color:'#af8261'},
];
export const PAGES = [
  [
    "잎을 살펴봐요",
    "세 잎을 한꺼번에 크게 보고, 생김새를 비교해 봐."
  ],
  [
    "은행잎의 새 짝 찾기",
    "잎 모양으로 나누면 어떤 잎이 은행잎과 한 팀이 될까?"
  ],
  [
    "계절을 바꿔 봐요",
    "벚나무와 씀바귀의 겨울·다음 봄을 찍어 줘."
  ],
  [
    "겨울과 봄을 비교해요",
    "두 그림에서 달라진 모습을 찾아 줘."
  ],
  [
    "잎자루를 살펴봐요",
    "잎을 받치는 부분인 잎자루를 물속에서 눌러 봐."
  ],
  [
    "식물이 사는 곳",
    "세 식물이 사는 곳과 특징을 나란히 비교해 봐."
  ],
  [
    "정원 꾸미기",
    "땅을 쓸어 물가·들판·건조 구역을 만들어 줘."
  ],
  [
    "정원에 식물을 심어요",
    "식물을 고르고 땅을 누른 뒤, 그곳에 심은 까닭을 골라 줘."
  ],
  [
    "나의 탐험 가방 만들기",
    "연잎의 물방울을 살펴보고 가방에 쓸 특징을 골라 줘."
  ],
  [
    "비 뿌리고 비교해요",
    "부품 하나만 바꾸어 시험하고, 달라진 까닭을 골라 줘."
  ]
];
// Index 4 (초봄) is a view-only stop between winter and the next spring; records keep keys 0-3.
export const SEASONS=['봄','여름','가을','겨울','초봄'];
export function freshState() {
  return {version:2,mapEncounters:{},fieldChallenges:emptyChallenges(),learningRecords:emptyLearningRecords(),fieldBridges:Array(5).fill(false),notebook:normalizeNotebook(),fieldEvidence:normalizeFieldEvidence(null),journeyRequired:Array(5).fill(false),legacyCompleted:[],legacyFinished:false,leafComparisonSeen:false,leafPartner:'',leafEvidence:{},groupsByRule:{edge:{},narrow:{}},classificationEvidence:{},seasonPhotos:{},seasonExplanation:'',seasonExplained:[],habitatFeatures:{},habitatCompareAnswer:'',experimentAnswer:'',gardenReviewed:false,testExplanation:null,inventionRevision:2,inventionExplanations:{},testPrediction:'',bagReviewAnswer:'',activeTestKey:'',seasonPrediction:{},seasonReviewCherry:false,seasonCompareAnswer:'',undergroundSeen:[],budsFound:normalizeBuds(),misses:Array(5).fill(0),stamps:{direct:[],fixed:[],helped:[],unknown:[]},sharing:{status:'pending',question:'',response:''},highlight:0,screen:'home',page:0,completed:Array(10).fill(false),observation:{cherry:[],ginkgo:[],grass:[]},rule:'edge',groups:{},seasonPlant:'cherry',season:1,underground:false,seasonalRecords:[],linkedEvidence:[],experiment:{step:0,compared:false,prediction:''},habitats:{},reasons:{},terrain:Array(24).fill('empty'),garden:{},gardenExtras:[],gardenReasons:[],gardenPick:'',gardenFromField:false,gardenReview:null,gardenPhoto:null,design:{surface:'plain',cover:'open',linked:false},tests:[],reportSubmitted:[],finalChecks:{classification:false,habitat:false,garden:false,invention:false},finished:false,gardenTheme:'pink',largeText:false,soundEnabled:true,adminUnlocked:false};
}
export function presetTerrain(){return Array.from({length:24},(_,i)=>['water','grass','dry'][Math.floor((i%6)/2)]);}
export function evidenceCount(s){return MISSIONS.filter((_,i)=>s.completed[i*2]&&s.completed[i*2+1]).length;}
export function missionDone(s,i){return !!(s.completed[i*2]&&s.completed[i*2+1]);}
export const GARDEN_THEMES=['pink','yellow','blue'];
export function rewardCount(s){return MISSIONS.reduce((n,_,i)=>n+Number(missionDone(s,i)),0);}
export function canChooseGardenTheme(s){return missionDone(s,1);}
export function openMission(s,i){return Number.isInteger(i)&&i>=0&&i<MISSIONS.length&&(s.adminUnlocked===true||i===0||missionDone(s,i-1));}
// The last activity page survives returning home. Fieldwork writes evidence before page completion.
export function gardenResumePage(s){
  const page=s.page;
  if(!Number.isInteger(page)||page<0||page>=PAGES.length||!openMission({...s,adminUnlocked:false},Math.floor(page/2)))return null;
  const e=s.fieldEvidence;
  const present=v=>Array.isArray(v)?v.some(present):v&&typeof v==='object'?Object.values(v).some(present):Boolean(v);
  const fields=[e.leaves,e.seasons,e.float,e.garden,{prediction:e.bag.prediction,tests:e.bag.tests,assembled:e.bag.assembled,delivered:e.bag.delivered}];
  return present(s.completed)||s.leafComparisonSeen||present(s.observation)||s.legacyCompleted.length>0||s.legacyFinished||present(fields)?page:null;
}
export const PAGE_ROUTES=[{screen:'home',label:'메인'},{screen:'map',label:'스테이지 선택'},...PAGES.map(([label],page)=>({screen:'activity',page,label})),{screen:'report',label:'최종 연구 보고'},{screen:'final',label:'최종 시운전'},{screen:'ending',label:'엔딩 · 인증서'}];
export function routeIndex(s){return PAGE_ROUTES.findIndex(r=>r.screen===s.screen&&(r.screen!=='activity'||r.page===s.page));}
export function previousRoute(s){return PAGE_ROUTES[Math.max(0,routeIndex(s)-1)];}
export function designKey(d){return `${d.surface}:${d.cover}`;}
// Same rule as the field bag: the notebook stays dry only with the lotus surface and the cover together.
export function testDesign(d){return {key:designKey(d),surface:d.surface,cover:d.cover,clean:d.surface==='lotus',dry:d.surface==='lotus'&&d.cover==='flap'};}
export const TERRAIN_MIN=3;
export function terrainCount(s,t){return s.terrain.filter(x=>x===t).length;}
export function terrainReady(s){return ['water','grass','dry'].every(t=>terrainCount(s,t)>=TERRAIN_MIN);}
export const SEASON_REVIEW={
 cherry:{
  name:'벚나무',winter:'잎이 떨어졌어.',spring:'새잎과 꽃이 나왔어.',
  question:'새잎과 꽃은 어디에서 나왔을까?',
  choices:{bud:'가지 끝에 있던 겨울눈',leaf:'겨울에 남아 있던 잎'},answer:'bud',
  hint:'겨울 그림을 봐. 잎이 떨어진 뒤에도 무엇이 남아 있어?',
  clue:'가지 끝 겨울눈',result:'에서 새잎과 꽃이 나왔어.',
 },
 sowthistle:{
  name:'씀바귀',winter:'땅 위의 잎이 시들었어.',spring:'새싹이 땅 위로 올라왔어.',
  question:'무엇이 살아 있어서 새싹이 났을까?',
  choices:{leaf:'땅 위에서 시든 잎',root:'땅속에 있던 뿌리'},answer:'root',
  hint:'겨울 그림에서 땅 위와 땅속을 함께 살펴봐.',
  clue:'살아 있던 뿌리',result:'에서 새싹이 올라왔어.',
 },
};
export const seasonReviewDone=(s,plant)=>s.seasonCompareAnswer==='parts'||(plant==='cherry'&&s.seasonReviewCherry);
export function seasonReviewPlant(s,u){
 return seasonReviewDone(s,'cherry')?(u.seasonReviewPlant||'sowthistle'):'cherry';
}
// 12-25: after the leaf field mission, the separate one-press zoom page is skipped; picking a sort card enlarges it instead.
export const fieldLeafReview=s=>(!s.completed[0]||s.completed[1])&&fieldMissionReady(s,0);
export const fieldSeasonReview=s=>(!s.completed[3]||s.seasonCompareAnswer==='parts')&&fieldMissionReady(s,1);
export function seasonReviewAttempt(s,u,id){
 if(s.page!==3||!fieldSeasonReview(s))return null;
 const plant=seasonReviewPlant(s,u),step=SEASON_REVIEW[plant];
 if(seasonReviewDone(s,plant)||!Object.hasOwn(step.choices,id))return null;
 return {plant,step,correct:id===step.answer};
}
export const LEAF_PARTNER='cherry';
export const LEAF_SORT_RULES={
  edge:{title:'톱니 기준으로 나누어 보기',name:'톱니',yes:'톱니가 있어',no:'톱니가 없어'},
  narrow:{title:'모양 기준으로 나누어 보기',name:'모양',yes:'가늘고 길쭉해',no:'가늘고 길쭉하지 않아'},
};
export const leafSortLabel=(plant,rule)=>`${plant.name} · ${LEAF_SORT_RULES[rule].name} 기준 분류`;
const leafGroup=(plant,rule)=>plant[rule]?'yes':'no';
export function placedLeafGroup(s,rule,plant){
  const group=leafGroup(plant,rule);
  return s.groupsByRule[rule][plant.id]===group?group:'';
}
export const leafSortDone=(s,rule)=>PLANTS.every(plant=>placedLeafGroup(s,rule,plant));
export const activeLeafRule=s=>s.rule==='narrow'&&leafSortDone(s,'edge')?'narrow':'edge';
// The sort page is open once the zoom page is done, or right after the leaf field mission (no zoom page then).
const leafSortOpen=s=>pageReady(s,0)||fieldLeafReview(s);
export const canPickLeafPartner=s=>s.page===1&&leafSortOpen(s)&&!s.completed[1]&&!s.leafPartner&&leafSortDone(s,'edge')&&leafSortDone(s,'narrow');
export function leafSortAttempt(s,id){
  const [rule,plantId,group,extra]=String(id).split(':');
  if(s.page!==1||!leafSortOpen(s)||rule!==activeLeafRule(s)||!['yes','no'].includes(group)||extra!==undefined)return null;
  const plant=PLANTS.find(p=>p.id===plantId);
  if(!plant||placedLeafGroup(s,rule,plant))return null;
  return {rule,plant,group,correct:leafGroup(plant,rule)===group};
}

// Stamps (equal praise, not grades): 'direct' = found without a wrong pick, 'fixed' = fixed after wrong picks.
// Given once, on the mission's first completion. Completed results and rewards are never cleared.
export const STAMP_KINDS=['direct','fixed','helped','unknown'];
export function addMiss(s,i){if(!missionDone(s,i))s.misses[i]=(s.misses[i]||0)+1;}
export function missionStamps(s,i){if(!s.learningRecords?.[i]?.known)return missionDone(s,i)?['unknown']:[];const kinds=STAMP_KINDS.filter(k=>s.stamps[k]?.includes(i));return kinds.length?kinds:missionDone(s,i)?[learningStamp(s,i)]:[];}
export function awardStamp(s,i){
  if(missionDone(s,i)||missionStamps(s,i).length)return null;
  const kind=learningStamp(s,i);(s.stamps[kind]??=[]).push(i);return kind;
}
// The first plant of each kind is the one the lesson checks; more of the same kind can be added around it.
export function plantAt(s,cell){const id=HABITAT_PLANTS.find(p=>s.garden[p.id]===cell)?.id;if(id)return {id,extra:false};const x=s.gardenExtras.find(x=>x.cell===cell);return x?{id:x.id,extra:true}:null;}
export function gardenPlants(s){return [...HABITAT_PLANTS.filter(p=>Number.isInteger(s.garden[p.id])).map(p=>({id:p.id,cell:s.garden[p.id]})),...s.gardenExtras];}
export function gardenSnapshot(s){return {cells:s.terrain.map((t,i)=>[t,plantAt(s,i)?.id||''])};}
export function gardenPlaced(s){return HABITAT_PLANTS.every(p=>Number.isInteger(s.garden[p.id])&&s.terrain[s.garden[p.id]]===p.habitat)&&new Set(Object.values(s.garden)).size===3;}
// First plants standing on ground that does not suit them, and what to tell the student about one:
// where it is now, why it needs other ground, and that it can be dragged there.
const PLANT_NEEDS={hyacinth:'잎자루 속 공기로 물에 떠서 사니까',aloe:'두꺼운 잎에 물을 저장하니까',cherry:'땅에 뿌리를 내려 흙의 물을 빨아들이니까'};
export function misplacedPlants(s){return HABITAT_PLANTS.filter(p=>Number.isInteger(s.garden[p.id])&&s.terrain[s.garden[p.id]]!==p.habitat);}
export function misfitNote(s,p){return `${josa(p.name,'은/는')} 지금 ${HABITATS[s.terrain[s.garden[p.id]]]||'빈 땅'}에 있어. ${PLANT_NEEDS[p.id]} ${josa(HABITATS[p.habitat],'이/가')} 어울려. 끌어서 옮겨 줘.`;}
export function gardenValid(s){return gardenPlaced(s)&&HABITAT_PLANTS.every(p=>s.gardenReasons.includes(p.id));}
// The field garden stays separate from older gardens the student made from scratch.
export function gardenReviewPlant(s){
 const review=s.gardenReview;
 return HABITAT_PLANTS.find(p=>p.id===review?.plant&&review.cell===s.garden[p.id]&&s.terrain[review.cell]===p.habitat);
}
export function gardenReviewReady(s){
 return !!gardenReviewPlant(s)&&s.gardenReview.explained===true&&gardenPlaced(s);
}
// 12-25 bag review play: a rain cloud over one spot of a bag. Same wet rules as the field rain test: the lotus surface
// rolls the rain off the cloth but the open mouth lets it in; the cover closes the mouth but plain cloth soaks it up.
export const CLOUD_BAGS={lotus:{surface:'lotus',cover:'open',name:'연잎 겉면만'},cover:{surface:'plain',cover:'flap',name:'덮개만'},both:{surface:'lotus',cover:'flap',name:'두 부품 모두'}};
export const cloudWet=(bag,spot)=>bag==='lotus'?spot==='opening':bag==='cover'?spot==='cloth':false;
export const cloudFound=c=>!!(c?.seen?.['lotus:opening']&&c.seen['cover:cloth']);
// The both-parts bag is tried at the opening and on the cloth; only then the review ends.
export const cloudBothDone=c=>!!(c?.seen?.['both:opening']&&c.seen['both:cloth']);
// 12-26: once both weak spots are found, a tag for each (rain came in at the mouth / soaked the cloth) goes on its bag before the both-parts bag comes out.
export const BAG_TAGS={opening:'입구로 들어온 비',cloth:'천에 스민 비'};
export const cloudTagged=c=>c?.tags?.lotus==='opening'&&c.tags.cover==='cloth';
export const BAG_REVIEW_ANSWERS={
 surface:'겉면만 있으면 입구로도 비가 안 들어와.',
 cover:'덮개만 있으면 천에도 비가 안 스며들어.',
 both:'겉면은 빗물을 굴려 보내고, 덮개는 입구로 들어오는 비를 막아.'
};
export function fieldBagReview(s){
 if(s.completed[9]&&s.bagReviewAnswer!=='both')return null; // Older completed designs keep their original record.
 const e=normalizeFieldEvidence(s.fieldEvidence),b=e.bag;
 if(!fieldSteps(e,4).every(Boolean))return null;
 const trials=['plain:open',...FIELD_BAG_VARIANTS].map(key=>b.tests.findLast(t=>t.key===key));
 return trials.every(Boolean)?{prediction:b.prediction,trials}:null;
}
export function fieldRecordPage(s,p){
 if((p===0||p===1)&&fieldLeafReview(s))return 1;
 if((p===2||p===3)&&fieldSeasonReview(s))return 3;
 if((p===8||p===9)&&fieldBagReview(s))return 9;
 return p;
}
export const singleFieldRecord=(s,p)=>p===1&&fieldLeafReview(s)||p===3&&fieldSeasonReview(s)||p===7&&s.gardenFromField||p===9&&!!fieldBagReview(s);
export function currentTrial(s){const key=designKey(s.design);return s.activeTestKey===key?s.tests.findLast(t=>t.key===key):s.tests.at(-1)?.key===key?s.tests.at(-1):null;}
export function comparisonPair(s){
  const last=currentTrial(s);if(!last)return null;
  const before=s.tests.filter(t=>t!==last).slice().reverse().find(t=>Number(t.surface!==last.surface)+Number(t.cover!==last.cover)===1);
  return before?{before,last,part:before.surface!==last.surface?'surface':'cover'}:null;
}
export function inventionEvidence(s){
 const valid=part=>{const e=s.inventionExplanations?.[part];if(!e||e.part!==part)return false;const before=s.tests.find(t=>t.key===e.before),last=s.tests.find(t=>t.key===e.key);return !!before&&!!last&&before[part]!==last[part]&&before[part==='surface'?'cover':'surface']===last[part==='surface'?'cover':'surface'];};
 return {surface:valid('surface'),cover:valid('cover')};
}
export function testValid(s){
 if(fieldBagReview(s))return s.bagReviewAnswer==='both';
 const pair=comparisonPair(s),current=!!pair&&s.design.linked&&s.design.surface==='lotus'&&s.testExplanation?.key===pair.last.key&&s.testExplanation?.before===pair.before.key&&s.testExplanation?.part===pair.part;
 if(s.inventionRevision===1)return current;
 const evidence=inventionEvidence(s);return !!currentTrial(s)&&s.design.linked&&s.design.surface==='lotus'&&s.design.cover==='flap'&&evidence.surface&&evidence.cover;
}
export function recordFeature(s,plant,region,answer){
  const p=PLANTS.find(x=>x.id===plant);if(!p||!['shape','edge'].includes(region))return false;
  if(answer!==(region==='shape'?p.id:p.edge?'yes':'no'))return false;
  s.leafEvidence[plant]??={};s.leafEvidence[plant][region]={answer,asset:plant,region};
  if(!s.observation[plant].includes(region))s.observation[plant].push(region);return true;
}
export function pageReady(s,p){
  const mission=Math.floor(p/2);if(p%2&&!s.completed[p]&&s.journeyRequired?.[mission]&&!fieldMissionReady(s,mission))return false;
  switch(p){
    case 0:return s.completed[0]||s.leafComparisonSeen||PLANTS.every(x=>s.leafEvidence[x.id]?.shape&&s.leafEvidence[x.id]?.edge);
    case 1:return s.completed[1]||(leafSortOpen(s)&&s.leafPartner===LEAF_PARTNER);
    case 2:return ['cherry','sowthistle'].every(plant=>[0,3].every(n=>s.seasonalRecords.includes(`${plant}:${n}`)&&s.seasonPhotos[`${plant}:${n}`]));
    case 3:return fieldSeasonReview(s)?s.seasonCompareAnswer==='parts':pageReady(s,2)&&['cherry','sowthistle'].every(plant=>s.seasonExplained.includes(plant)&&[0,3].every(n=>s.seasonalRecords.includes(`${plant}:${n}`)));
    case 4:return s.experiment.step>=4&&s.experimentAnswer==='air';
    case 5:return s.completed[5]||pageReady(s,4)&&(s.habitatCompareAnswer===HABITAT_COMPARE_PLANT||HABITAT_PLANTS.every(p=>s.habitats[p.id]===p.habitat&&s.habitatFeatures[p.id]===p.id&&s.reasons[p.id]===p.id));
    // New rules (3-cell area, prediction) apply only to pages not yet completed; saved completions keep the old rule.
    case 6:return s.gardenReviewed&&(s.completed[6]?['water','grass','dry'].every(t=>s.terrain.includes(t)):terrainReady(s)&&gardenPlaced(s));
    // A garden carried over from the field records one plant-to-habitat explanation.
    case 7:return s.gardenFromField?gardenReviewReady(s):pageReady(s,6)&&gardenValid(s)&&(s.completed[7]||!!s.gardenPick);
    case 8:return s.design.linked&&(s.completed[8]||!!s.testPrediction);
    case 9:return testValid(s);
    default:return false;
  }
}
export function canFinish(s){return evidenceCount(s)===5&&pageReady(s,7)&&pageReady(s,9)&&(s.finalChecks.classification||s.finalChecks.habitat);}
export function restoreState(raw){
  const s=freshState();
  try {
    const v=JSON.parse(raw); if(!v||![1,2].includes(v.version))return s;
    s.mapEncounters=normalizeVillageEncounters(v.mapEncounters);
    s.fieldChallenges=normalizeChallenges(v.fieldChallenges);
    s.learningRecords=normalizeLearningRecords(v.learningRecords);
    // Rebuild only the generated headings of older leaf sorts. Keep the student's answers and attempts.
    for(const rule of Object.keys(LEAF_SORT_RULES))for(const plant of PLANTS){
      const record=s.learningRecords[0].responses[`core:leaf-sort:${rule}:${plant.id}`];
      if(record)record.label=leafSortLabel(plant,rule);
    }
    s.notebook=normalizeNotebook(v.notebook);
    s.fieldBridges=s.fieldBridges.map((_,i)=>v.fieldBridges?.[i]===true);
    const member=(x,a)=>a.includes(x);
    s.inventionRevision=v.inventionRevision===1?1:v.inventionRevision===2?2:v.completed?.[9]?1:2;
    s.fieldEvidence=normalizeFieldEvidence(v.fieldEvidence);
    s.journeyRequired=s.journeyRequired.map((_,i)=>v.journeyRequired?.[i]===true);
    if(member(v.screen,['home','map','activity','report','final','ending']))s.screen=v.screen;
    if(Number.isInteger(v.page)&&v.page>=0&&v.page<10)s.page=v.page;
    if(Array.isArray(v.completed)&&v.completed.length===10)s.completed=v.completed.map(x=>x===true);
    for(const p of PLANTS)if(Array.isArray(v.observation?.[p.id]))s.observation[p.id]=[...new Set(v.observation[p.id].filter(x=>member(x,['shape','edge'])))];
    if(member(v.rule,['edge','narrow']))s.rule=v.rule;
    for(const p of PLANTS)if(member(v.groups?.[p.id],['yes','no']))s.groups[p.id]=v.groups[p.id];
    if(member(v.seasonPlant,['cherry','sowthistle']))s.seasonPlant=v.seasonPlant;
    if(Number.isInteger(v.season)&&v.season>=0&&v.season<5)s.season=v.season;
    s.budsFound=normalizeBuds(v.budsFound);
    s.underground=v.underground===true;
    const recordKeys=['cherry','sowthistle'].flatMap(p=>[0,1,2,3].map(n=>`${p}:${n}`));
    for(const key of ['seasonalRecords','linkedEvidence'])if(Array.isArray(v[key]))s[key]=[...new Set(v[key].filter(x=>recordKeys.includes(x)))];
    s.linkedEvidence=s.linkedEvidence.filter(x=>s.seasonalRecords.includes(x));
    if(Number.isInteger(v.experiment?.step)&&v.experiment.step>=0&&v.experiment.step<=5)s.experiment.step=v.experiment.step;
    s.experiment.compared=v.experiment?.compared===true;if(member(v.experiment?.prediction,['bubbles','none']))s.experiment.prediction=v.experiment.prediction;
    for(const p of HABITAT_PLANTS){
      if(member(v.habitats?.[p.id],Object.keys(HABITATS)))s.habitats[p.id]=v.habitats[p.id];
      if(v.habitatFeatures?.[p.id]===p.id)s.habitatFeatures[p.id]=p.id;
      if(member(v.reasons?.[p.id],HABITAT_PLANTS.map(p=>p.id)))s.reasons[p.id]=v.reasons[p.id];
      if(Number.isInteger(v.garden?.[p.id])&&v.garden[p.id]>=0&&v.garden[p.id]<24)s.garden[p.id]=v.garden[p.id];
    }
    if(Array.isArray(v.terrain)&&v.terrain.length===24)s.terrain=v.terrain.map(t=>member(t,['water','grass','dry','empty'])?t:'empty');
    if(HABITAT_PLANTS.some(p=>p.id===v.gardenPick))s.gardenPick=v.gardenPick;
    s.gardenFromField=v.gardenFromField===true&&gardenPlaced(s);
    if(s.gardenFromField&&HABITAT_PLANTS.some(p=>p.id===v.gardenReview?.plant)){
      const {plant,from,cell,explained}=v.gardenReview;
      if(Number.isInteger(from)&&s.terrain[from]===s.terrain[s.garden[plant]]&&cell===s.garden[plant])s.gardenReview={plant,from,cell,explained:explained===true};
    }
    if(v.habitatCompareAnswer===HABITAT_COMPARE_PLANT)s.habitatCompareAnswer=v.habitatCompareAnswer;
    if(v.seasonCompareAnswer==='parts')s.seasonCompareAnswer='parts';
    s.seasonReviewCherry=v.seasonReviewCherry===true||s.seasonCompareAnswer==='parts';
    if(v.bagReviewAnswer==='both')s.bagReviewAnswer='both';
    // 내 정원 사진: 24 cells of [land, plant]; a malformed photo is dropped, never repaired into a different garden.
    const shot=v.gardenPhoto?.cells;if(Array.isArray(shot)&&shot.length===24&&shot.every(c=>Array.isArray(c)&&member(c[0],['water','grass','dry','empty'])&&(c[1]===''||HABITAT_PLANTS.some(p=>p.id===c[1]))))s.gardenPhoto={cells:shot.map(([t,id])=>[t,id])};
    if(Array.isArray(v.gardenReasons))s.gardenReasons=[...new Set(v.gardenReasons.filter(id=>HABITAT_PLANTS.some(p=>p.id===id)))];
    // Extra copies only decorate: each sits alone on land that suits it.
    if(Array.isArray(v.gardenExtras))for(const x of v.gardenExtras){const p=HABITAT_PLANTS.find(p=>p.id===x?.id);if(p&&Number.isInteger(x.cell)&&s.terrain[x.cell]===p.habitat&&!plantAt(s,x.cell))s.gardenExtras.push({id:p.id,cell:x.cell});}
    if(member(v.design?.surface,['plain','lotus']))s.design.surface=v.design.surface;
    if(member(v.design?.cover,['open','flap']))s.design.cover=v.design.cover;
    s.design.linked=v.design?.linked===true;
    if(v.design?.observed===true||s.design.linked)s.design.observed=true;
    if(Array.isArray(v.tests))s.tests=v.tests.filter(t=>t&&member(t.surface,['plain','lotus'])&&member(t.cover,['open','flap'])).slice(-30).map(testDesign);
    if(v.activeTestKey===designKey(s.design)&&s.tests.some(t=>t.key===v.activeTestKey))s.activeTestKey=v.activeTestKey;
    if(Array.isArray(v.reportSubmitted))s.reportSubmitted=[...new Set(v.reportSubmitted.filter(i=>Number.isInteger(i)&&i>=0&&i<MISSIONS.length&&missionDone(s,i)))];
    if(member(v.testPrediction,['surface','cover']))s.testPrediction=v.testPrediction;
    for(const p of ['cherry','sowthistle'])if(member(v.seasonPrediction?.[p],['roots','none']))s.seasonPrediction[p]=v.seasonPrediction[p];
    if(Array.isArray(v.undergroundSeen))s.undergroundSeen=[...new Set(v.undergroundSeen.filter(p=>s.seasonPrediction[p]))];
    if(Array.isArray(v.misses))s.misses=s.misses.map((_,i)=>Number.isInteger(v.misses[i])&&v.misses[i]>0?Math.min(v.misses[i],999):0);
    for(const k of STAMP_KINDS)if(Array.isArray(v.stamps?.[k]))s.stamps[k]=[...new Set(v.stamps[k].filter(i=>Number.isInteger(i)&&i>=0&&i<MISSIONS.length&&missionDone(s,i)))];
    for(const k of Object.keys(s.finalChecks))s.finalChecks[k]=v.finalChecks?.[k]===true;
    // Current confirmations are checked after all v2 evidence is restored below.
    s.gardenTheme=canChooseGardenTheme(s)&&GARDEN_THEMES.includes(v.gardenTheme)?v.gardenTheme:'pink';
    s.largeText=v.largeText===true;
    s.adminUnlocked=v.adminUnlocked===true;
    s.soundEnabled=v.soundEnabled!==false;
    // Legacy achievements are historical records, never invented evidence for the new activities.
    s.legacyCompleted=v.version===1?s.completed.map((done,i)=>done?i:-1).filter(i=>i>=0):Array.isArray(v.legacyCompleted)?v.legacyCompleted.filter(i=>Number.isInteger(i)&&i>=0&&i<10&&s.completed[i]):[];
    s.legacyFinished=(v.version===1?v.finished===true:v.legacyFinished===true)&&evidenceCount(s)===5;
    if(v.version===2){
      s.leafComparisonSeen=v.leafComparisonSeen===true;
      if(v.leafPartner===LEAF_PARTNER)s.leafPartner=v.leafPartner;
      for(const p of PLANTS)for(const region of ['shape','edge']){const e=v.leafEvidence?.[p.id]?.[region];if(e)recordFeature(s,p.id,region,e.answer);}
      for(const rule of ['edge','narrow']){
        for(const p of PLANTS)if(member(v.groupsByRule?.[rule]?.[p.id],['yes','no']))s.groupsByRule[rule][p.id]=v.groupsByRule[rule][p.id];
        if(PLANTS.some(p=>p.id===v.classificationEvidence?.[rule]))s.classificationEvidence[rule]=v.classificationEvidence[rule];
      }
      if(member(v.seasonExplanation,['cherry','sowthistle']))s.seasonExplanation=v.seasonExplanation;
      if(Array.isArray(v.seasonExplained))s.seasonExplained=[...new Set(v.seasonExplained.filter(p=>member(p,['cherry','sowthistle'])))];
      for(const key of s.seasonalRecords){const photo=v.seasonPhotos?.[key];if(photo)s.seasonPhotos[key]={underground:photo.underground===true};}
      if(v.experimentAnswer==='air'&&s.experiment.step>=4)s.experimentAnswer='air';
      s.gardenReviewed=v.gardenReviewed===true;
      const pair=comparisonPair(s),e=v.testExplanation;
      if(pair&&e?.key===pair.last.key&&e?.before===pair.before.key&&e?.part===pair.part)s.testExplanation={key:e.key,before:e.before,part:e.part};
      for(const part of ['surface','cover']){const proof=v.inventionExplanations?.[part];if(proof&&typeof proof.key==='string'&&typeof proof.before==='string')s.inventionExplanations[part]={key:proof.key,before:proof.before,part};if(!inventionEvidence(s)[part])delete s.inventionExplanations[part];}
      if(member(v.sharing?.status,['pending','later','shared']))s.sharing.status=v.sharing.status;
      if(member(v.sharing?.question,['surface','cover']))s.sharing.question=v.sharing.question;
      if(member(v.sharing?.response,['keep','revise']))s.sharing.response=v.sharing.response;
      if(s.sharing.status==='shared'&&(!s.sharing.question||!s.sharing.response))s.sharing.status='pending';
      if(Number.isInteger(v.highlight)&&v.highlight>=0&&v.highlight<5)s.highlight=v.highlight;
    }
    s.groupsByRule[s.rule]={...s.groups};
    if(!pageReady(s,7))s.finalChecks.garden=false;
    if(!pageReady(s,9))s.finalChecks.invention=false;
    s.finished=v.finished===true&&(s.legacyFinished||canFinish(s));
    if(s.screen==='activity'&&!openMission(s,Math.floor(s.page/2)))s.screen='map';
    if(!s.adminUnlocked&&['report','final','ending'].includes(s.screen)&&evidenceCount(s)<5)s.screen='map';
    if(!s.adminUnlocked&&s.screen==='ending'&&!s.finished)s.screen='final';
    return s;
  } catch {return s;}
}
