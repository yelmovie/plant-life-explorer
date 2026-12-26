import {fieldResponse} from './response-tracking.js';
// New challenge evidence never replaces the original saved research records.
export const FIELD_LEAVES = [
 // The edge rule is only whether teeth are there (size does not matter); clues are per rule.
 {id:'maple',name:'단풍나무',edge:true,narrow:false,shape:'손바닥처럼 여러 갈래',edgeSeen:'톱니가 줄지어 있어',clue:{edge:'갈래마다 가장자리를 따라가 봐. 톱날 같은 톱니가 줄지어 있어.',narrow:'손바닥처럼 넓게 갈라져 있어. 가늘고 긴 잎은 아니야.'}},
 {id:'pine',name:'소나무',edge:false,narrow:true,shape:'바늘처럼 가늘고 길어',edgeSeen:'눈으로 보면 매끈해. 톱니가 보이지 않아',clue:{edge:'돋보기로 크게 봐도 가장자리가 매끈하게 이어져. 톱니가 없어.',narrow:'폭보다 길이가 훨씬 길어.'}},
 {id:'camellia',name:'동백나무',edge:true,narrow:false,shape:'넓고 타원에 가까워',edgeSeen:'작은 톱니가 줄지어 있어',clue:{edge:'반들반들한 잎도 가장자리를 크게 보면 작은 톱니가 줄지어 있어. 작아도 톱니야.',narrow:'넓고 타원에 가까워. 가늘고 긴 잎은 아니야.'}},
];
// Six looks in all: the middle and the edge of each of the three leaves.
export const leafScansLeft=e=>FIELD_LEAVES.flatMap(p=>['shape','edge'].filter(k=>!e.leaves.scans[p.id].includes(k)).map(k=>p.id+':'+k));
// The closing comparison: the student picks the rule (shape = thin and long or not, edge = teeth or not) and two leaves,
// then says how many of the two have that feature.
const COMPARE_FEATURE={shape:'narrow',edge:'edge'};
export const leafCompareTruth=(rule,pair)=>['none','one','both'][pair.filter(id=>FIELD_LEAVES.find(p=>p.id===id)?.[COMPARE_FEATURE[rule]]).length];
// What a finished comparison found, in one sentence (Leafy's reply and the panel show the same words).
export function leafCompareSummary(c){
 const edge=c.rule==='edge',has=c.pair.map(id=>FIELD_LEAVES.find(p=>p.id===id)).filter(p=>p?.[COMPARE_FEATURE[c.rule]]);
 return has.length===1?`${has[0].name}만 ${edge?'톱니가 있어':'가늘고 길쭉해'}. ${edge?'가장자리로':'모양으로'} 보면 서로 다른 무리야.`:`둘 다 ${edge?(has.length?'톱니가 있어':'톱니가 없어'):(has.length?'가늘고 길쭉해':'가늘고 길쭉하지 않아')}. ${edge?'가장자리로':'모양으로'} 보면 같은 무리야.`;
}
export const leafCompared=e=>{const c=e.leaves.compare;return !!c.rule&&c.pair.length===2&&c.answer===leafCompareTruth(c.rule,c.pair);};
const leavesSorted=e=>FIELD_LEAVES.every(p=>e.leaves.edge[p.id]===(p.edge?'yes':'no'));
export const FIELD_ORDER=['winter','bud','spring'];
export const FIELD_ZONES=['pond','meadow','ridge'];
export const FIELD_ENV={pond:'water',meadow:'grass',ridge:'dry'};
export const FIELD_PLANTS={hyacinth:'water',cherry:'grass',aloe:'dry'};
const FLOAT_RESULT={air:'float',solid:'sink'};
// 12-26: the clue names the plant's trait only, not the bed to pick (the field lock then lights the bed to look at again).
const GARDEN_CLUE={hyacinth:'부레옥잠은 잎자루 속 공기로 물에 떠서 살아.',cherry:'벚나무는 땅속 뿌리로 흙의 물을 빨아들여.',aloe:'알로에는 두꺼운 잎에 물을 저장해.'};
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const unique=(v,allowed)=>[...new Set(Array.isArray(v)?v.filter(x=>allowed.includes(x)):[])];
const map=(v,keys,values)=>Object.fromEntries(keys.filter(k=>values.includes(obj(v)[k])).map(k=>[k,v[k]]));
// The field bag has the same two parts as the core invention page, so its trials carry over as they are.
const BAG_PARTS=['surface','cover'],BAG_UPGRADE={surface:'lotus',cover:'flap'};
export const fieldBagKey=d=>`${d.surface}:${d.cover}`;
const designOK=d=>['plain','lotus'].includes(d?.surface)&&['open','flap'].includes(d?.cover);
const copy=d=>({surface:d.surface,cover:d.cover});
// Saves from the three-part bag keep their first two parts.
const bagKey=k=>typeof k==='string'?k.split(':').slice(0,2).join(':').slice(0,70):'';
function comparisonRecords(b){
 const tests=(Array.isArray(b.tests)?b.tests:[]).filter(designOK).map(fieldBagTrial);
 return Object.fromEntries(BAG_PARTS.flatMap(part=>{
  const c=obj(b.comparisons)[part],before=tests.find(t=>t.key===bagKey(c?.before)),after=tests.find(t=>t.key===bagKey(c?.after));
  return before&&after&&c.part===part&&before[part]!==after[part]&&BAG_PARTS.filter(k=>k!==part).every(k=>before[k]===after[k])?[[part,{before:before.key,after:after.key,part}]]:[];
 }));
}
// The notebook stays dry only with both parts: the lotus surface stops rain soaking through the cloth, the cover stops rain at the opening.
export const fieldBagTrial=d=>({...copy(d),key:fieldBagKey(d),rolls:d.surface==='lotus',notebookDry:d.surface==='lotus'&&d.cover==='flap'});
// The three bags the student must rain on in step 2: lotus only, cover only, both.
export const FIELD_BAG_VARIANTS=['lotus:open','plain:flap','lotus:flap'];
export const BAG_NAMES={'plain:open':'처음','lotus:open':'연잎 겉면만','plain:flap':'덮개만','lotus:flap':'연잎 겉면 + 덮개'};
const bagPairFor=(tests,part)=>{
 const other=BAG_PARTS.find(k=>k!==part);
 for(let i=tests.length-1;i>0;i--)for(let j=i-1;j>=0;j--){const x=tests[j],y=tests[i];if(x[part]!==y[part]&&x[other]===y[other])return {before:x.key,after:y.key,part};}
 return null;
};
// Older saves have no comparison; it starts empty and nothing else in the record moves.
function compareRecord(value){
 const c=obj(value),pair=unique(c.pair,FIELD_LEAVES.map(p=>p.id)).slice(0,2);
 return {rule:['shape','edge'].includes(c.rule)?c.rule:'',pair,answer:pair.length===2&&['both','one','none'].includes(c.answer)?c.answer:''};
}
export function normalizeFieldEvidence(value){
 const v=obj(value),l=obj(v.leaves),s=obj(v.seasons),f=obj(v.float),g=obj(v.garden),b=obj(v.bag),c=obj(b.compared);
 return {version:1,
  leaves:{scans:Object.fromEntries(FIELD_LEAVES.map(p=>[p.id,unique(obj(l.scans)[p.id],['shape','edge'])])),compare:compareRecord(l.compare),edge:map(l.edge,FIELD_LEAVES.map(p=>p.id),['yes','no']),narrow:map(l.narrow,FIELD_LEAVES.map(p=>p.id),['yes','no'])},
  seasons:{predictions:map(s.predictions,['tree','herb'],['roots','none']),clues:map(s.clues,['tree','herb'],['branches','rootbud','color']),links:map(s.links,['tree','herb'],['trunk','root','leaf']),tree:Array.from({length:3},(_,i)=>FIELD_ORDER.includes(s.tree?.[i])?s.tree[i]:''),herb:Array.from({length:3},(_,i)=>FIELD_ORDER.includes(s.herb?.[i])?s.herb[i]:'')},
  // A model's resting place is seen the moment it goes in the tank, so the observation is recorded with the test.
  float:{predictions:map(f.predictions,['air','solid'],['float','sink']),tested:unique(f.tested,['air','solid']),observed:Object.fromEntries(unique(f.tested,['air','solid']).map(m=>[m,FLOAT_RESULT[m]])),reason:f.reason==='air'?'air':''},
  // October saves kept wrong ground tags and plant spots; play now only sticks right ones, so wrong ones are emptied to be placed again.
  garden:{environments:Object.fromEntries(FIELD_ZONES.filter(z=>obj(g.environments)[z]===FIELD_ENV[z]).map(z=>[z,FIELD_ENV[z]])),plants:Object.fromEntries(Object.keys(FIELD_PLANTS).filter(p=>FIELD_ENV[obj(g.plants)[p]]===FIELD_PLANTS[p]).map(p=>[p,g.plants[p]])),testedKey:typeof g.testedKey==='string'?g.testedKey.slice(0,160):''},
  bag:{prediction:['surface','cover'].includes(b.prediction)?b.prediction:'',comparisons:comparisonRecords(b),design:designOK(b.design)?copy(b.design):{surface:'plain',cover:'open'},assembled:unique(b.assembled,BAG_PARTS),tests:(Array.isArray(b.tests)?b.tests:[]).filter(designOK).slice(-16).map(fieldBagTrial),compared:BAG_PARTS.includes(c.part)?{before:bagKey(c.before),after:bagKey(c.after),part:c.part}:{before:'',after:'',part:''},delivered:bagKey(b.delivered)},
 };
}
export const fieldEvidence=state=>state.fieldEvidence=normalizeFieldEvidence(state.fieldEvidence);
const ordered=a=>FIELD_ORDER.every((x,i)=>a[i]===x);
export const fieldGardenKey=g=>FIELD_ZONES.map(z=>g.environments[z]||'-').join(':')+'|'+Object.keys(FIELD_PLANTS).map(p=>g.plants[p]||'-').join(':');
export const fieldGardenValid=g=>FIELD_ZONES.every(z=>g.environments[z]===FIELD_ENV[z])&&Object.entries(FIELD_PLANTS).every(([p,env])=>FIELD_ENV[g.plants[p]]===env)&&new Set(Object.values(g.plants)).size===3;
export function fieldBagPair(b){
 const after=b.tests.at(-1);if(!after||after.key!==fieldBagKey(b.design))return null;
 const before=b.tests.slice(0,-1).reverse().find(t=>BAG_PARTS.filter(k=>t[k]!==after[k]).length===1);
 return before?{before,after,part:BAG_PARTS.find(k=>before[k]!==after[k])}:null;
}
export function fieldSteps(e,m){
 switch(m){
  // The tooth sort opens only after the six looks and the comparison, so a finished sort without them
  // is a save from the earlier flow (maple practice only) and stays finished.
  case 0:{const sorted=leavesSorted(e);return [sorted||!leafScansLeft(e).length&&leafCompared(e),sorted];}
  case 1:return [e.seasons.links.tree==='trunk'&&e.seasons.links.herb==='root',ordered(e.seasons.tree)&&e.seasons.clues.tree==='branches',ordered(e.seasons.herb)&&e.seasons.clues.herb==='rootbud'];
  case 2:return [Object.keys(e.float.predictions).length===2,['air','solid'].every(m=>e.float.tested.includes(m)),e.float.observed.air==='float'&&e.float.observed.solid==='sink'&&e.float.reason==='air'];
  case 3:return [FIELD_ZONES.every(z=>e.garden.environments[z]===FIELD_ENV[z]),Object.entries(FIELD_PLANTS).every(([p,env])=>FIELD_ENV[e.garden.plants[p]]===env),fieldGardenValid(e.garden)&&e.garden.testedKey===fieldGardenKey(e.garden)];
  // The field collects the rain evidence; the record page asks for one explanation.
  case 4:{const b=e.bag,old=!!b.delivered&&b.delivered===fieldBagKey(b.design),base=!!b.prediction&&b.tests.some(t=>t.key==='plain:open');return [old||base,old||base&&FIELD_BAG_VARIANTS.every(k=>b.tests.some(t=>t.key===k))];}
  default:return [false,false,false];
 }
}
// 12-25: step 2 of the bag opens with one water drop on plain cloth (soaks in) and on a lotus leaf (rolls off); the
// lotus bags wait for it. Screen state only, so the save format is unchanged; a save that rained on a lotus bag has seen it.
export const leafDropSeen=(e,u)=>!!(u?.leafDrop?.lotus&&u.leafDrop.cloth)||e.bag.tests.some(t=>t.surface==='lotus');
// The desk stays after both drops so the lotus drop can finish rolling; the student leaves it with 「가방 고르러 가기」.
export const leafDropDesk=(e,u)=>!leafDropSeen(e,u)||!!u?.leafDrop&&!u.leafDrop.go;
export const fieldMissionReady=(state,m)=>Number.isInteger(m)&&m>=0&&m<5&&fieldSteps(normalizeFieldEvidence(state.fieldEvidence),m).every(Boolean);
const feedback=(u,message,success=false)=>{u.feedback=message;u.success=success;return message;};
const removeValue=(m,value)=>{for(const k of Object.keys(m))if(m[k]===value)delete m[k];};
export function applyFieldAction(state,ui,action,id=''){
 // Actions a gate turns away (sorting before the comparison, answering a comparison that is over, the same answer tapped again) leave no response record.
 const e0=fieldEvidence(state),turnedAway=action==='field-sort'&&!fieldSteps(e0,0)[0]||action==='field-compare-answer'&&(leafScansLeft(e0).length>0||leafCompared(e0)||e0.leaves.compare.answer===id);
 const before=JSON.stringify(state.fieldEvidence);
 const capture=turnedAway?null:fieldResponse(state,action,id);
 const result=applyFieldActionCore(state,ui,action,id);
 if(capture&&(before!==JSON.stringify(state.fieldEvidence)||ui.fieldMission?.feedback))capture(ui.fieldMission?.success===true);
 return result;
}
function applyFieldActionCore(state,ui,action,id=''){
 if(!action.startsWith('field-'))return false;
 const e=fieldEvidence(state),u=ui.fieldMission??={},[a,b,c]=String(id).split(':');
 if(action==='field-stage'){const m=Math.floor(state.page/2);if(Number(a)>0&&((m===1&&!['tree','herb'].every(k=>e.seasons.predictions[k]))||(m===4&&!e.bag.prediction)))return feedback(u,'관찰 전에 첫 예상을 먼저 남겨 줘. 첫 단계에서 골라 보자.');const n=Number(a);if(Number.isInteger(n)&&n>=0&&n<fieldSteps(e,m).length){u.stage=n;u.mission=Math.floor(state.page/2);u.selected='';u.feedback='';}return '';}
 if(action==='field-select'){u.selected=id;return '';}
 if(action==='field-scan'){
  const p=FIELD_LEAVES.find(p=>p.id===a);if(!p||!['shape','edge'].includes(b))return '';
  if(!e.leaves.scans[a].includes(b))e.leaves.scans[a].push(b);
  // The spot just looked at stays marked on the picture, whether the lens or a button found it.
  u.lastFound=a+':'+b;
  // The clue itself pops up in the drawer beside the leaf; the bubble only names the spot, so it is not read twice.
  return feedback(u,`${p.name} ${b==='shape'?'잎 모양':'가장자리'} 찾았어!`,true);
 }
 if(action==='field-sort'){
  const p=FIELD_LEAVES.find(p=>p.id===b);if(!p||a!=='edge'||!['yes','no'].includes(c))return '';
  if(!fieldSteps(e,0)[0])return feedback(u,leafScansLeft(e).length?`먼저 남은 ${leafScansLeft(e).length}곳을 돋보기로 살펴봐.`:'먼저 기준을 골라 두 잎을 비교해 봐.');
  e.leaves.edge[b]=c;u.selected='';const ok=c===(p.edge?'yes':'no');
  if(!ok){u.leafMiss=b;return feedback(u,'리피: 그 잎의 가장자리를 바구니의 설명과 다시 비교해 봐.');}
  const left=FIELD_LEAVES.filter(q=>e.leaves.edge[q.id]!==(q.edge?'yes':'no')).length;
  return feedback(u,left?`✓ ${p.name} · ${c==='yes'?'톱니 있음':'톱니 없음'}. 남은 카드 ${left}장.`:'✓ 톱니 기준으로 다 나눴어! 이제 다른 잎들의 모양을 비교하러 가자.',true);
 }
 if(action.startsWith('field-compare-')){
  const cmp=e.leaves.compare,left=leafScansLeft(e).length;
  if(left)return feedback(u,`먼저 남은 ${left}곳을 돋보기로 살펴봐.`);
  // A comparison that is already right stays as the record; the step is over.
  if(leafCompared(e))return '';
  if(action==='field-compare-rule'){if(!COMPARE_FEATURE[a])return '';cmp.rule=a;cmp.answer='';u.feedback='';return '';}
  if(action==='field-compare-leaf'){
   if(!FIELD_LEAVES.some(p=>p.id===a))return '';
   // A third pick replaces the leaf chosen first; tapping a chosen leaf again changes nothing, so a double tap is harmless.
   if(!cmp.pair.includes(a)){cmp.pair=[...cmp.pair,a].slice(-2);cmp.answer='';u.feedback='';}return '';
  }
  if(action!=='field-compare-answer'||!['both','one','none'].includes(a))return '';
  if(!cmp.rule)return feedback(u,'먼저 비교할 기준을 하나 골라 줘.');
  if(cmp.pair.length<2)return feedback(u,'비교할 잎 두 장을 골라 줘.');
  cmp.answer=a;
  if(!leafCompared(e))return feedback(u,cmp.rule==='edge'?'리피: 크게 본 두 가장자리를 다시 봐. 톱니가 줄지어 있는지 하나씩 살펴봐.':'리피: 두 잎을 나란히 다시 봐. 폭과 길이를 하나씩 비교해 봐.');
  return feedback(u,'맞아! '+leafCompareSummary(cmp),true);
 }
 if(action==='field-season-predict'){
  if(!['tree','herb'].includes(a)||!['roots','none'].includes(b)||e.seasons.predictions[a])return '';
  e.seasons.predictions[a]=b;return feedback(u,'처음 예상을 남겼어. 이제 겨울 땅속과 다음 봄을 비교해 봐.',true);
 }
 if(action==='field-season-clue'){
  if(!['tree','herb'].includes(a)||!['branches','rootbud','color'].includes(b))return '';
  e.seasons.clues[a]=b;const ok=b===(a==='tree'?'branches':'rootbud');return feedback(u,ok?'그림에서 다시 자란 부분을 근거로 골랐어.':'색깔만 보지 말고, 새눈이나 새싹이 어디에서 돋았는지 살펴봐.',ok);
 }
 if(action==='field-season-link'){
  if(!['tree','herb'].includes(a)||!['trunk','root','leaf'].includes(b))return '';
  e.seasons.links[a]=b;u.selected='';const ok=b===(a==='tree'?'trunk':'root');return feedback(u,ok?'겨울에 살아 있던 부분과 다음 봄 모습을 이었어.':a==='tree'?'리피: 잎이 떨어져도 같은 나무의 줄기와 가지, 뿌리는 살아 있어. 봄에 겨울눈에서 새잎이 나와.':'리피: 땅 위가 시들어도 뿌리는 땅속에서 살아 있어서, 봄에 땅 위로 새싹이 올라와.',ok);
 }
 // The time dial deals photos in order; a full turn of the hand records the plant's own time.
 if(action==='field-season-turn'){
  if(!['tree','herb'].includes(a))return '';e.seasons[a]=[...FIELD_ORDER];return feedback(u,'겨울에 살아 있던 부분에서 다시 자라는 시간을 지켜봤어.',true);
 }
 if(action==='field-order'){
  const slot=Number(c);if(!['tree','herb'].includes(a)||!FIELD_ORDER.includes(b)||!Number.isInteger(slot)||slot<0||slot>2)return '';
  const order=[...e.seasons[a]],from=order.indexOf(b),occupant=order[slot];if(from>=0)order[from]=occupant||'';order[slot]=b;e.seasons[a]=order;u.selected='';
  return feedback(u,ordered(order)?'같은 식물이 겨울을 지나 다시 자라는 순서를 만들었어.':'살아 있던 부분 → 새로 돋는 모습 → 자란 모습을 사진으로 이어 봐.',ordered(order));
 }
 if(action==='field-predict'){
  if(!['air','solid'].includes(a)||!['float','sink'].includes(b))return '';if(e.float.tested.includes(a))return feedback(u,'이미 시험했어. 처음 예상과 실제 결과를 견줘 봐.');
  if(e.float.predictions[a])return feedback(u,'처음 예상은 보관했어. 관찰 결과에서 달라진 생각을 기록하자.');e.float.predictions[a]=b;u.selected='';return feedback(u,'예상을 놓았어. 이제 같은 물 수조에 두 모형을 넣어 보자.',true);
 }
 if(action==='field-test-model'){
  if(!['air','solid'].includes(a))return '';if(!e.float.predictions[a])return feedback(u,'물에 넣기 전에 이 모형이 어떻게 될지 예상 표시를 옮겨 줘.');
  const result=FLOAT_RESULT[a];if(!e.float.tested.includes(a))e.float.tested.push(a);e.float.observed[a]=result;u.selected='';return feedback(u,`${a==='air'?'공기 공간이 있는 모형은 수면에 떠 있어.':'공간 없이 무겁게 채운 비교 모형은 바닥으로 내려갔어.'} ${e.float.predictions[a]===result?'예상과 같아!':'예상과 달랐어. 본 결과로 생각을 고쳐 보자.'}`,true);
 }
 if(action==='field-model-reason'){
  if(!['air','solid'].every(m=>e.float.tested.includes(m)))return feedback(u,'두 모형을 같은 수조에서 시험한 뒤 비교하자.');if(a!=='air')return feedback(u,'겉 크기는 같아. 안에 공기가 차지하는 공간이 있는 모형을 찾아 줘.');
  e.float.reason='air';u.selected='';return feedback(u,'공기 공간과 뜨는 결과를 연결했어. 부레옥잠의 부푼 잎자루를 이해하는 원리 모형이야.',true);
 }
 if(action==='field-place-environment'){
  // 12-25: the student sticks a picture tag (pooled, soaked in, ran off) on each rained bed; a wrong bed keeps the tag.
  if(!['water','grass','dry'].includes(a)||!FIELD_ZONES.includes(b))return '';u.selected='';
  if(!u.gardenRainN&&!FIELD_ZONES.some(z=>e.garden.environments[z]))return feedback(u,'먼저 구름을 눌러 비를 내려 봐.');
  if(FIELD_ENV[b]!==a){u.gardenMiss=b;return feedback(u,'그 땅에 내린 빗물을 다시 봐. 고였어, 스며들었어, 아니면 흘러갔어?',false);}
  const previous=fieldGardenKey(e.garden);removeValue(e.garden.environments,a);e.garden.environments[b]=a;if(previous!==fieldGardenKey(e.garden))e.garden.testedKey='';
  return feedback(u,FIELD_ZONES.every(z=>e.garden.environments[z]===FIELD_ENV[z])?'그림표를 다 붙였어! 이제 땅마다 이름이 생겼어.':'맞게 붙였어! 남은 그림표도 붙여 봐.',true);
 }
 // A rain on the three bare beds shows where water pools, soaks in, or runs off. It can be rained again; the beds get their
 // ground (and name) only from the picture tags the student sticks on them (field-place-environment).
 if(action==='field-garden-ground'){
  u.gardenRainN=(u.gardenRainN||0)+1;return feedback(u,FIELD_ZONES.every(z=>e.garden.environments[z]===FIELD_ENV[z])?'벌써 땅마다 이름이 있어.':'비가 그쳤어.',true);
 }
 // A plant only goes into ground that suits it; a wrong bed keeps the card and says why.
 if(action==='field-place-plant'){
  if(!Object.hasOwn(FIELD_PLANTS,a)||!FIELD_ZONES.includes(b))return '';if(!FIELD_ZONES.every(z=>e.garden.environments[z]))return feedback(u,'먼저 구름을 눌러 비를 내리고 땅을 살펴봐.');
  u.selected='';if(FIELD_ENV[b]!==FIELD_PLANTS[a]){u.gardenMiss=b;return feedback(u,GARDEN_CLUE[a],false);}
  const previous=fieldGardenKey(e.garden);removeValue(e.garden.plants,b);e.garden.plants[a]=b;if(previous!==fieldGardenKey(e.garden))e.garden.testedKey='';return feedback(u,'딱 맞는 땅이야! 식물의 특징과 땅의 환경이 잘 맞아.',true);
 }
 if(action==='field-garden-rain'){
  if(!fieldGardenValid(e.garden))return feedback(u,'아직 맞지 않는 자리가 있어. 먼저 물이 오래 고이는지, 흙에 배어드는지, 빠르게 빠지는지 봐. 식물 한 개의 특징과 연결하고 다시 시험해 봐.');
  e.garden.testedKey=fieldGardenKey(e.garden);return feedback(u,'복구 성공! 물가·들판·건조한 곳에 각각 알맞은 식물을 심었어.',true);
 }
 if(action==='field-bag-predict'){
  if(!['surface','cover'].includes(a)||e.bag.prediction)return '';e.bag.prediction=a;return feedback(u,'예상을 남겼어. 먼저 보통 가방에 비를 내려 보자.',true);
 }
 // One change at a time: a part goes on or comes off only after the last change has been rained on.
 if(action==='field-bag-upgrade'){
  const b=e.bag,value=BAG_UPGRADE[a];if(!value)return '';const on=b.design[a]===value;
  if(!b.tests.length||b.tests.at(-1).key!==fieldBagKey(b.design))return feedback(u,'지금 가방에 먼저 비를 내려 봐. 하나씩 바꿔야 무엇 때문인지 알 수 있어.');
  b.design[a]=on?(a==='surface'?'plain':'open'):value;b.delivered='';return feedback(u,`${a==='surface'?'연잎 겉면을':'덮개를'} ${on?'떼었어':'달았어'}! 구름을 눌러 비를 내려 봐.`,true);
 }
 // A bag card puts that ready-made bag on the stand; its rain starts by itself (no attaching or removing parts).
 if(action==='field-leaf-drop'){
  if(a==='go'){if(!leafDropSeen(e,u))return '';(u.leafDrop??={}).go=true;return feedback(u,'',true);}
  if(!['lotus','cloth'].includes(a))return '';(u.leafDrop??={})[a]=true;
  const said=a==='lotus'?'연잎 위 물방울은 또르르 굴러떨어졌어.':'보통 천 위 물방울은 스며들었어.';
  return feedback(u,said+(leafDropSeen(e,u)?'':a==='lotus'?' 보통 천에도 떨어뜨려 봐.':' 연잎에도 떨어뜨려 봐.'),true);
 }
 if(action==='field-bag-try'){
  const bag=e.bag,[surface,cover]=String(id).split(':'),key=`${surface}:${cover}`;if(!FIELD_BAG_VARIANTS.includes(key))return '';
  if(!bag.prediction)return feedback(u,'비를 내리기 전에 무엇을 바꾸면 될지 먼저 예상해 줘.');
  if(!bag.tests.length)return feedback(u,'먼저 처음 가방에 비를 내려 봐. 그래야 무엇이 달라지는지 견줄 수 있어.');
  if(surface==='lotus'&&!leafDropSeen(e,u))return feedback(u,'먼저 연잎과 보통 천에 물방울을 떨어뜨려 봐.');
  bag.design={surface,cover};bag.delivered='';
  if(bag.tests.at(-1)?.key===key)return feedback(u,`${BAG_NAMES[key]} 가방은 방금 비를 맞았어. 다른 가방 카드를 눌러 봐.`);
  u.bagAutoRain=true;return feedback(u,`${BAG_NAMES[key]} 가방을 올렸어. 같은 비가 내려!`,true);
 }
 if(action==='field-bag-test'){
  const b=e.bag;if(!b.prediction)return feedback(u,'비를 내리기 전에 무엇을 바꾸면 될지 먼저 예상해 줘.');const t=fieldBagTrial(b.design),before=b.tests.at(-1);
  if(before?.key===t.key)return feedback(u,'이 가방은 벌써 시험했어. 다른 가방 카드를 눌러 봐.');
  b.tests.push(t);if(b.tests.length>16)b.tests.shift();b.delivered='';
  // Each part's comparison is any two rained bags that differ only in that part, newest first, whatever order they were tried in.
  for(const part of BAG_PARTS){const pair=bagPairFor(b.tests,part);if(pair)b.comparisons[part]=pair;}
  // Only what was seen: the reason is for the student to say in the review (12-25).
  return feedback(u,t.notebookDry?'공책이 뽀송해!':'공책이 젖었어.',true);
 }
 if(action==='field-bag-reset'){
  const b=e.bag;b.design={surface:'plain',cover:'open'};b.tests=[];b.comparisons={};b.compared={before:'',after:'',part:''};b.delivered='';u.stage=0;return feedback(u,'처음 가방으로 돌아왔어. 다시 비를 내려 보자.',true);
 }
 return false;
}

export const FIELD_BAG_ROLES={surface:'연잎 겉면은 빗물이 천에 스며들지 않게 굴려 보내.',cover:'입구 덮개는 안쪽 공책으로 들어오는 비를 막아.'};
