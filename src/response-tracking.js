import {recordResponse} from './learning-records.js';
import {pageReady,PLANTS,leafSortLabel,LEAF_PARTNER,LEAF_SORT_RULES,activeLeafRule,canPickLeafPartner,leafSortAttempt,HABITAT_COMPARE_PLANT,seasonReviewAttempt,fieldBagReview,gardenReviewReady,gardenReviewPlant,HABITAT_PLANTS,BAG_REVIEW_ANSWERS,cloudFound,cloudBothDone} from './model.js';
import {josa} from './josa.js';
const plantNames={hyacinth:'부레옥잠',aloe:'알로에',sowthistle:'씀바귀',maple:'단풍나무',pine:'소나무',camellia:'동백나무'};
const labels={yes:'톱니 있음',no:'톱니 없음',roots:'뿌리가 남음',none:'아무것도 없음',bubbles:'공기 방울이 나옴',air:'공기',soil:'흙',water:'물가',grass:'들판',dry:'건조 구역',growth:'살아 있던 부분에서 다시 자람',gone:'모두 사라짐',roll:'겉면의 물방울이 굴러감',close:'입구도 저절로 막힘',surface:'겉면',cover:'입구 덮개',float:'뜸',sink:'가라앉음',trunk:'줄기와 뿌리',root:'뿌리',leaf:'새로 나온 잎',branches:'겨울눈에서 새잎과 꽃이 나옴',rootbud:'뿌리가 살아 있어 땅 위로 새싹이 남',color:'꽃 색깔만 같음',pond:'물이 고이는 자리',meadow:'물이 배어드는 자리',ridge:'물이 빠지는 자리'};
const named=id=>PLANTS.find(p=>p.id===id)?.name||plantNames[id]||labels[id]||id;
const add=(s,m,key,id,ok,label,phase)=>recordResponse(s,m,key,named(id),ok,label,phase);
function revise(s,m,keys,value){
  const key=keys.find(k=>s.learningRecords?.[m]?.responses[k]);
  if(key){const r=s.learningRecords[m].responses[key];recordResponse(s,m,key,value,true,r.label,r.phase);}
}
export function coreResponse(s,u,a,id) {
  const m=Math.floor(s.page/2),selected=u.selected;
  const spec=(key,ok,label,phase='observation',value=id)=>()=>add(s,m,'core:'+key,value,ok,label,phase);
  switch(a){
    case 'leaf-sort':{
      const attempt=leafSortAttempt(s,id);if(!attempt)return;
      const {rule,plant,group,correct}=attempt,guide=LEAF_SORT_RULES[rule];
      return spec(`leaf-sort:${rule}:${plant.id}`,correct,leafSortLabel(plant,rule),'application',guide[group]);
    }
    case 'leaf-partner':if(!canPickLeafPartner(s)||activeLeafRule(s)!=='narrow'||!['cherry','grass'].includes(id))return;return spec('leaf-partner',id===LEAF_PARTNER,'은행잎의 새 짝','application');
    case 'season-predict':if(s.undergroundSeen.includes(s.seasonPlant)||s.seasonPrediction[s.seasonPlant])return;return spec('season:'+s.seasonPlant,id==='roots',`${named(s.seasonPlant)} 겨울 땅속`,'prediction');
    case 'season-review-answer':{
      const attempt=seasonReviewAttempt(s,u,id);if(!attempt)return;
      const {plant,step,correct}=attempt;
      return spec('season-review:'+plant,correct,`${josa(step.name,'이/가')} 다시 자란 부분`,'application',step.choices[id]);
    }
    case 'season-explain':{if(![0,3].every(n=>s.seasonalRecords.includes(`${s.seasonPlant}:${n}`)))return;const record=spec('season-reason:'+s.seasonPlant,id==='growth',`${named(s.seasonPlant)} 겨울과 봄 연결`),plant=s.seasonPlant;return ()=>{record();if(id==='growth')revise(s,m,['field:season-predict:'+(plant==='cherry'?'tree':'herb'),'core:season:'+plant],named('roots'));};}
    case 'experiment-predict':if(s.experiment.prediction||s.experiment.step>=4)return;return spec('experiment-predict',id==='bubbles','물속 잎자루 예상','prediction');
    case 'experiment-answer':{if(s.experiment.step<4)return;const record=spec('experiment-answer',id==='air','누른 잎자루에서 나온 방울');return ()=>{record();if(id==='air')revise(s,m,['core:experiment-predict'],named('bubbles'));};}
    case 'habitat-compare-answer':
      if(s.page!==5||!pageReady(s,4)||pageReady(s,5)||!HABITAT_PLANTS.some(p=>p.id===id))return;
      return spec('habitat-compare',id===HABITAT_COMPARE_PLANT,'잎에 물을 모아 두는 식물','application');
    case 'garden-review-reason':{
      const planted=gardenReviewPlant(s),answer=HABITAT_PLANTS.find(p=>p.id===id);
      if(s.page!==7||!s.gardenFromField||!planted||gardenReviewReady(s)||!answer)return;
      return spec('garden-site:'+planted.id,id===planted.id,'정원에서 고른 자리의 까닭','application',answer.reason);
    }
    case 'bag-review-answer':
      // Only the cloud play answers (both weak spots, then rain on the both-parts bag); a bare call records nothing.
      if(s.page!==9||!fieldBagReview(s)||s.bagReviewAnswer||id!=='both'||!cloudFound(u?.bagCloud)||!cloudBothDone(u?.bagCloud))return;
      {const record=spec('bag-review',id==='both','두 가방 부품이 필요한 까닭','application',BAG_REVIEW_ANSWERS[id]);return ()=>{record();if(id==='both')revise(s,4,['field:bag-prediction','core:bag-prediction'],'입구로 오는 비도 막아야 함');};}
    case 'garden-answer':if(!Number.isInteger(s.garden[selected]))return;return spec('garden:'+selected,id===selected&&s.terrain[s.garden[selected]]===({hyacinth:'water',aloe:'dry',cherry:'grass'})[selected],`${josa(named(selected),'을/를')} 심은 까닭`,'application');
    case 'design-answer':if(!s.design.observed&&!s.design.linked)return;return spec('design-answer',id==='roll','연잎의 특징을 쓰는 방법');
    case 'test-predict':if(s.testPrediction)return;return spec('bag-prediction',id==='cover','비 오는 가방 예상','prediction',id==='surface'?'겉면만 바꾸면 됨':'입구로 오는 비도 막아야 함');
    case 'test-explain':{const last=s.tests.at(-1),before=s.tests.slice(0,-1).reverse().find(t=>Number(t.surface!==s.design.surface)+Number(t.cover!==s.design.cover)===1);if(!last||!before||last.key!==`${s.design.surface}:${s.design.cover}`)return;const part=before.surface!==s.design.surface?'surface':'cover',record=spec('test:'+last.key,id===part,'비교한 가방의 바뀐 부품');return ()=>{record();if(id==='cover'&&part==='cover')revise(s,m,['field:bag-prediction','core:bag-prediction'],'입구로 오는 비도 막아야 함');};}
  }
}
export function fieldResponse(s,a,id) {
  const [x,y,z]=id.split(':'),e=s.fieldEvidence,m=Math.floor(s.page/2);
  const spec=(key,ok,label,phase='observation',value=y)=>(observedCorrect)=>add(s,m,'field:'+key,value,ok??observedCorrect,label,phase);
  switch(a){
    case 'field-sort':if(x!=='edge'||!['maple','pine','camellia'].includes(y)||!['yes','no'].includes(z)||!['shape','edge'].every(k=>e.leaves.scans.maple?.includes(k)))return;return spec(`sort:${x}:${y}`,z===(y!=='pine'?'yes':'no'),`${named(y)} · 톱니 분류`,'application',z==='yes'?'톱니 있음':'톱니 없음');
    // The student's own comparison: the rule and the two leaves are theirs, so the record names them.
    case 'field-compare-answer':{const c=e.leaves?.compare;if(!c?.rule||c.pair?.length!==2||!['both','one','none'].includes(x))return;const edge=c.rule==='edge';return spec(`compare:${c.rule}:${[...c.pair].sort().join('+')}`,undefined,`${c.pair.map(named).join('·')} · ${edge?'가장자리':'모양'} 기준 비교`,'application',({both:edge?'둘 다 톱니 있음':'둘 다 가늘고 길쭉함',one:edge?'한 잎만 톱니 있음':'한 잎만 가늘고 길쭉함',none:edge?'둘 다 톱니 없음':'둘 다 가늘고 길쭉하지 않음'})[x]);}
    case 'field-season-predict':if(e.seasons.predictions[x])return;return spec('season-predict:'+x,y==='roots',`${x==='tree'?'벚나무':'씀바귀'} 겨울 예상`,'prediction');
    case 'field-season-link':{const ok=y===(x==='tree'?'trunk':'root'),record=spec('season-link:'+x,ok,`${x==='tree'?'벚나무':'씀바귀'} 살아 있던 부분`);return ()=>{record();if(ok)revise(s,m,['field:season-predict:'+x],named('roots'));};}
    case 'field-season-clue':return spec('season-clue:'+x,y===(x==='tree'?'branches':'rootbud'),`${x==='tree'?'벚나무':'씀바귀'} 그림에서 고른 근거`);
    case 'field-order':return spec('season-order:'+x+':'+z,y===['winter','bud','spring'][Number(z)],`${x==='tree'?'나무':'풀'} 사진 ${Number(z)+1}번째 자리`,'observation',({winter:'잎이 없는 모습',bud:'새눈·새싹 모습',spring:'잎과 꽃이 자란 모습'})[y]);
    case 'field-predict':if(e.float.tested.includes(x)||e.float.predictions[x])return;return spec('float-predict:'+x,y===(x==='air'?'float':'sink'),`${x==='air'?'공기 방':'꽉 찬'} 모형 예상`,'prediction');
    // Dropping a model in the tank is the observation; it also revises a first prediction that missed.
    case 'field-test-model':{if(!e.float.predictions[x]||e.float.tested.includes(x))return;const seen=x==='air'?'float':'sink',record=spec('float-observed:'+x,true,`${x==='air'?'공기 방':'꽉 찬'} 모형 관찰`,'observation',seen);return ()=>{record();if(e.float.predictions[x]!==seen)revise(s,m,['field:float-predict:'+x],named(seen));};}
    case 'field-model-reason':if(e.float.tested.length<2)return;return spec('float-reason',x==='air','뜨는 결과와 공기 공간 연결','observation',x==='air'?'공기 방 모형':'꽉 찬 모형');
    case 'field-place-environment':return spec('environment:'+y,x===({pond:'water',meadow:'grass',ridge:'dry'})[y],`${named(y)}의 환경`,'application',x);
    case 'field-place-plant':return spec('plant:'+x,y===({hyacinth:'pond',cherry:'meadow',aloe:'ridge'})[x],`${josa(named(x),'을/를')} 심을 자리`,'application');
    case 'field-bag-predict':if(e.bag.prediction)return;return spec('bag-prediction',x==='cover','비 오는 가방 예상','prediction',x==='surface'?'겉면만 바꾸면 됨':'입구로 오는 비도 막아야 함');
  }
}
