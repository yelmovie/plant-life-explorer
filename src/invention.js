import {assetImage} from './asset-catalog.js';
import {bagArt,icon} from './art.js';
import {designKey,testValid,comparisonPair,inventionEvidence,currentTrial,fieldBagReview,BAG_REVIEW_ANSWERS,CLOUD_BAGS,cloudFound,BAG_TAGS,cloudTagged} from './model.js';
const WAIT='aria-disabled="true" data-reason="비가 그친 뒤에 바꿀 수 있어."';
const button=(label,action,id='',selected=false,disabled=false)=>`<button class="btn ${selected?'selected':'soft'}" data-action="${action}" data-id="${id}" aria-pressed="${selected}" ${disabled?WAIT:''}>${label}</button>`;

export function inventionParts(s,disabled=false){
 return `<div class="picture-parts"><fieldset><legend>① 겉면</legend><div class="part-pair">${[['plain','보통 천','research_bag_body'],['lotus','연잎을 본뜬 겉면','bag_lotus_open']].map(([id,n,asset])=>`<button class="part-card ${s.design.surface===id?'selected':''}" data-action="surface" data-id="${id}" aria-pressed="${s.design.surface===id}" ${disabled?WAIT:''}>${assetImage(asset)}<strong>${n}</strong></button>`).join('')}</div></fieldset><fieldset><legend>② 입구</legend><div class="part-pair">${[['open','열린 입구','research_bag_body'],['flap','덮개 있음','research_bag_closed']].map(([id,n,asset])=>`<button class="part-card ${s.design.cover===id?'selected':''}" data-action="cover" data-id="${id}" aria-pressed="${s.design.cover===id}" ${disabled?WAIT:''}>${assetImage(asset)}<strong>${n}</strong></button>`).join('')}</div></fieldset></div>`;
}

export function renderDesign(s,u={}){
 const seen=s.design.observed||s.design.linked;
 const observation=`<div class="surface-comparison ${u.lotusDrop?'drop-tested':''}"><div class="surface-sample cloth-sample">${assetImage('cloth_swatch')}<span>보통 천</span><i class="sample-drop"></i><span class="surface-outcome">${seen?'물기가 퍼져 남았어':'같은 물방울'}</span></div><div class="surface-sample leaf-sample">${assetImage('lotus_leaf_whole')}<span>연잎</span><i class="sample-drop"></i><span class="surface-outcome">${seen?'둥글게 맺혀 굴러갔어':'같은 물방울'}</span></div></div><div class="discovery-actions">${button('물방울 떨어뜨리기','lotus-drop')}${button(u.lotusMicro?'확대 접기':'연잎 크게 보기','lotus-micro')}</div>${u.lotusMicro?`<div class="lotus-micro">${assetImage('lotus_surface_diagram')}<p>작은 돌기와 왁스층 때문에 물방울이 둥글게 맺혀 굴러가.</p></div>`:''}${seen?`<div class="reason-cards"><p>이 특징을 가방에 쓰면?</p>${button('겉면의 물방울이 잘 굴러가요','design-answer','roll',s.design.linked)}${button('열린 입구도 저절로 막혀요','design-answer','close')}</div>`:''}`;
 const prediction=`<div class="invention-brief"><h2>비가 와도 수첩을 지키려면?</h2><div class="prediction">${s.testPrediction?`<p>${predictionLine(s)}</p>`:button('연잎 겉면만 바꾸면 돼','test-predict','surface',s.testPrediction==='surface')+button('입구로 오는 비도 막아야 해','test-predict','cover',s.testPrediction==='cover')}</div><details><summary>연잎의 비밀 다시 보기</summary>${observation}</details></div>`;
 return `<div class="learning-layout design-layout"><section class="learning-scene"><div class="compact-bag" data-spatial="bag">${bagArt(s.design)}</div>${inventionParts(s)}</section><aside class="learning-note lotus-note ${s.design.linked?'idea-linked':''}">${s.design.linked?prediction:`<h2>연잎 관찰</h2>${observation}`}</aside></div>`;
}

const PREDICTIONS={surface:'연잎 겉면만 바꾸면 돼.',cover:'입구로 오는 비도 막아야 해.'};
const trialLabel=t=>t.surface==='plain'&&t.cover==='open'?'처음 가방':[t.surface==='lotus'?'연잎 겉면':'',t.cover==='flap'?'덮개':''].filter(Boolean).join('+');
// The cover's role counts as concluded only when a saved answer shows it: the field answer or the core comparison of the cover.
export function coverConcluded(s){
 if(fieldBagReview(s))return s.bagReviewAnswer==='both';
 const b=s.fieldEvidence?.bag;
 if(b?.delivered&&b.compared?.part==='cover')return true;
 return testValid(s)&&s.tests.some(t=>t.cover==='flap'&&t.dry)&&(inventionEvidence(s).cover||s.testExplanation?.part==='cover');
}
// First prediction, trial results and conclusion stay separate. Nothing the saved trials and answers do not show is written.
export function predictionRecord(s){
 if(!PREDICTIONS[s.testPrediction])return [];
 const rows=[{kind:'prediction',label:s.fieldEvidence?.bag?.prediction?'현장에서 남긴 첫 예상':'처음 예상',text:PREDICTIONS[s.testPrediction]}];
 const field=fieldBagReview(s);
 const trials=field?field.trials.map(t=>({...t,dry:t.notebookDry})):[...new Map(s.tests.map(t=>[t.key,t])).values()];
 if(trials.length)rows.push({kind:'result',label:'시험 결과',text:trials.map(t=>`${trialLabel(t)} 공책 ${t.dry?'뽀송':'젖음'}`).join(' → ')});
 if(coverConcluded(s)){
  rows.push({kind:'conclusion',label:'알아낸 것',text:'연잎 겉면과 덮개가 함께 공책을 지켰어. 하나만 달면 젖었어.'});
  rows.push({kind:'change',label:'',text:s.testPrediction==='cover'?'예상을 시험으로 확인했어.':'시험으로 생각을 고쳤어.'});
 }
 return rows;
}
export function predictionLine(s){
 return predictionRecord(s).map(r=>`<span class="prediction-step step-${r.kind}">${r.label?`<b>${r.label}</b> `:''}${r.text}</span>`).join('');
}

export function inventionHint(s){
 const last=currentTrial(s),pair=comparisonPair(s),proof=inventionEvidence(s);
 if(!last)return {title:'비를 뿌려 시험해 봐.',text:'시험한 적 있는 설계라면 그 기록을 다시 쓸 수 있어.'};
 if(last.key!==designKey(s.design))return {title:'바꾼 가방을 시험해 봐.',text:'부품은 하나만 바꾸고, 같은 비로 시험해 봐.'};
 if(!pair)return {title:'부품 하나만 바꾸어 볼까?',text:'겉면이나 입구 중 하나만 바꾸어야 그 부품의 역할을 알 수 있어.'};
 if(!proof.surface)return {title:'겉면이 하는 일을 찾아봐.',text:'입구는 그대로 두고 겉면만 바꾼 결과에서 물방울·먼지를 견줘 봐.'};
 if(!proof.cover)return {title:'이번에는 입구만 바꾸어 봐.',text:'겉면은 그대로 두고 입구를 열었을 때와 덮었을 때를 견줘 봐.'};
 if(!testValid(s))return {title:'두 발견으로 가방을 완성하자.',text:'겉면의 물방울도 보내고 입구의 비도 막을 설계를 골라 시험해 봐.'};
 return {title:'자연의 아이디어가 발명이 됐어!',text:'연잎을 본뜬 겉면과 입구 덮개를 함께 써서 생활 문제를 해결했어.'};
}
const resultText=t=>`<span class="result-chip ${t.clean?'good':''}">겉면 · ${t.clean?'물방울·먼지 떨어짐':'물기·먼지 남음'}</span><span class="result-chip ${t.dry?'good':''}">안쪽 · ${t.dry?'수첩 뽀송':'수첩 젖음'}</span>`;
const record=(t,label)=>`<article class="test-record"><strong>${label}</strong>${bagArt(t)}<span>${t.surface==='lotus'?'연잎 겉면':'보통 천'} · ${t.cover==='flap'?'덮개':'열린 입구'}</span><div>${resultText(t)}</div></article>`;

// After the field mission the bag is already built and tested; the record page only sums it up.
function testSummary(s,u){
 const name=t=>t.surface==='plain'&&t.cover==='open'?'처음 가방':[t.surface==='lotus'?'+ 연잎 겉면':'',t.cover==='flap'?'+ 덮개':''].filter(Boolean).join(' ');
 return `<div class="learning-layout test-layout invention-summary"><section class="learning-scene"><div class="summary-bag"><div class="compact-bag" data-spatial="bag">${bagArt(s.design)}</div><div class="notebook-result">${assetImage('notebook_dry')}<span>공책 뽀송!</span></div></div><div class="summary-records">${s.tests.slice(-3).map(t=>`<article class="summary-trial"><strong>${name(t)}</strong><span class="result-chip ${t.clean?'good':''}">물방울 ${t.clean?'굴러감':'남음'}</span><span class="result-chip ${t.dry?'good':''}">공책 ${t.dry?'뽀송':'젖음'}</span></article>`).join('')}</div></section><aside class="learning-note"><h2>발명 완성!</h2><div class="invention-proof summary-proof"><span class="done">✓ 연잎 겉면 · 물방울을 굴려 보내</span><span class="done">✓ 덮개 · 입구로 오는 비를 막아</span></div><details class="test-history"><summary>내 예상과 시험 기록</summary><p class="prediction-note">${predictionLine(s)}</p></details><div class="idea-application"><p>이 아이디어를 또 어디에 쓸까?</p>${button('비옷','idea-apply','coat',u.application==='coat')}${button('탐험 신발','idea-apply','shoes',u.application==='shoes')}<span>${u.application==='coat'?'겉은 물방울을 보내고, 후드로 틈을 가리면 어떨까?':u.application==='shoes'?'신발 겉면과 물이 들어오는 입구를 따로 살펴보자.':''}</span></div></aside></div>`;
}
// 12-25: the review is a play, not a text choice. The cloud is dragged (or a spot is pressed) over a bag's mouth or cloth and
// rain falls only there. Once both weak spots are found, the both-parts bag comes out; raining on it finishes the review.
function renderFieldBagReview(s,u,review){
 const done=s.bagReviewAnswer==='both',c=u.bagCloud||{seen:{},last:{}},found=done||cloudFound(c),tagged=done||cloudTagged(c),tagging=found&&!tagged;
 // The tag each one-part bag carries (all of them once the review is done, also after a reload).
 const tagOf=bag=>done?(bag==='lotus'?'opening':'cloth'):c.tags?.[bag];
 const cloud=`<span class="review-cloud" data-drag="cloud" aria-hidden="true"></span>`;
 // Once both weak spots are found, the two one-part bags keep showing the spot that wet the notebook;
 // the both-parts bag lists each spot it got rain on (both when the review is done, also after a reload).
 const card=bag=>{const b=CLOUD_BAGS[bag],notes=bag==='both'?['opening','cloth'].filter(sp=>done||c.seen?.['both:'+sp]).map(spot=>({spot,wet:false})):[found?{spot:bag==='lotus'?'opening':'cloth',wet:true}:c.last?.[bag]].filter(Boolean),last=notes[0],here=c.at?.startsWith(bag+':')?c.at.split(':')[1]:'';
  const spot=(id,label)=>`<button type="button" class="cloud-spot spot-${id} ${here===id?'is-raining':''} ${c.seen?.[bag+':'+id]?'tried':''}" data-action="bag-cloud" data-id="${bag}:${id}" data-drop="bag-spot">${label}</button>`;
  return `<article class="cloud-bag ${last?(last.wet?'wet':'dry'):''}" data-cloud-bag="${bag}"><div class="cloud-bag-head"><h2>${b.name}</h2>${found&&bag!=='both'?`<div class="bag-tag-slot">${tagOf(bag)?`<b class="bag-tag-placed">${BAG_TAGS[tagOf(bag)]}</b>`:`<button type="button" class="btn soft bag-tag-drop" data-action="bag-tag" data-id="${bag}" data-drop="bag-tag">이름표 붙이기</button>`}</div>`:''}</div>
   <div class="cloud-bag-pic">${bagArt(b)}${done?'':spot('opening','입구 위')+spot('cloth','천 위')}${here?`<span class="cloud-at at-${here}">${cloud}<i class="cloud-rain"></i></span>`:''}</div>
   <div class="cloud-note">${last?`${assetImage(last.wet?'notebook_wet':'notebook_dry','',true).replace(/alt="[^"]*"/,'alt=""')}<span class="cloud-note-lines">${notes.map(n=>`<b>${n.spot==='opening'?'입구':'천'} 위 비 → 공책 ${n.wet?'젖음':'뽀송'}</b>`).join('')}</span>`:'<b class="cloud-wait">아직 비가 안 왔어</b>'}</div></article>`;};
 const say=done?`${icon('check',20)} ${BAG_REVIEW_ANSWERS.both} <b>그래서 둘 다 필요해!</b>`:tagging?'두 가방의 약한 곳을 찾았어! 비가 어디로 들어왔는지 <b>이름표</b>를 알맞은 가방에 붙여 봐.':found?(c.seen?.['both:opening']||c.seen?.['both:cloth']?'두 부품 가방의 남은 곳에도 비를 내려 봐.':'두 가방의 약한 곳을 찾았어! 두 부품을 모두 단 가방의 입구 위와 천 위에 비를 내려 봐.'):'비구름을 끌어 가방의 입구나 천 위에 놓아 봐. 공책이 젖는 곳을 찾아!';
 return `<div class="learning-layout"><section class="learning-scene"><div class="work-board field-review-board bag-review-board cloud-review">
   <p class="${done?'field-review-result':'bag-review-question'}" ${done?'role="status" tabindex="-1"':''}>${say}</p>
   ${done?'':`<div class="cloud-home">${cloud}</div>`}
   ${tagging?`<div class="bag-tags" role="group" aria-label="붙일 이름표">${['cloth','opening'].filter(t=>!Object.values(c.tags||{}).includes(t)).map(t=>`<button type="button" class="btn ${c.pick===t?'selected':'soft'} bag-tag-chip" data-action="bag-tag-pick" data-id="${t}" data-drag="tag:${t}" aria-pressed="${c.pick===t}">${BAG_TAGS[t]}</button>`).join('')}</div>`:''}
   <div class="cloud-bags" style="--n:${tagged?3:2}">${['lotus','cover',...(tagged?['both']:[])].map(card).join('')}</div>
 </div></section></div>`;
}
export function renderTests(s,u){
 const review=fieldBagReview(s);if(review)return renderFieldBagReview(s,u,review);
 if(testValid(s)&&s.fieldBridges?.[4]&&!u.testing&&!u.replaying)return testSummary(s,u);
 const last=currentTrial(s),pair=comparisonPair(s),hint=inventionHint(s),moving=u.testing||u.replaying,proof=inventionEvidence(s);
 const routes=moving||last?`<svg class="water-paths" viewBox="0 0 500 300" role="img" aria-label="${s.design.cover==='open'?'입구로 물이 들어가요':'덮개를 따라 물이 바깥으로 흘러요'}"><path class="water-route" d="${s.design.cover==='open'?'M250 10V125L245 175':'M250 10L250 70L345 140L370 210'}"/><path class="water-route surface-route" d="${s.design.surface==='lotus'?'M160 125Q115 210 85 260':'M170 125L175 180'}"/></svg><div class="notebook-result">${assetImage((last?last.dry:s.design.cover==='flap')?'notebook_dry':'notebook_wet')}<span>가방 안 수첩</span></div>`:'';
 const compare=pair&&!u.testing?`<div class="test-comparison">${record(pair.before,'바꾸기 전')}${record(pair.last,'바꾼 뒤')}</div><div class="reason-cards comparison-question"><p>${pair.part==='surface'?'입구는 같고, 겉면만 바뀌었어.':'겉면은 같고, 입구만 바뀌었어.'} 무엇이 달라졌어?</p>${button('겉면이 물방울·먼지를 보내요','test-explain','surface',s.testExplanation?.part==='surface')}${button('덮개가 입구로 오는 비를 막아요','test-explain','cover',s.testExplanation?.part==='cover')}</div>`:last&&!u.testing?`<div class="latest-result" role="status">${resultText(last)}</div>`:'';
 return `<div class="learning-layout test-layout"><section class="learning-scene"><div class="water-demo ${moving?'moving':''} ${u.paused?'paused':''}"><div class="compact-bag" data-spatial="bag">${bagArt(s.design,moving,last)}</div>${routes}</div><div class="test-control-row"><span class="test-conditions">같은 비 · 같은 먼지 · 같은 시간</span><div class="learning-tabs"><button class="btn mission-tool run-test" data-action="run-test" ${u.testing?'aria-disabled="true" data-reason="비가 내리는 중이야. 잠깐 기다려 줘."':''}>${u.testing?'비가 내리는 중…':'비 뿌리기'}</button>${!last&&s.tests.some(t=>t.key===designKey(s.design))?button('이 설계의 시험 기록 사용하기','use-tested-design'):''}${u.testing?button(u.paused?'계속 보기':'잠깐 멈추기','pause-test'):last?button(u.replaying?'움직임 멈추기':'물길 다시 보기','replay-test'):''}</div></div>${compare}</section><aside class="learning-note"><h2>한 부품씩 바꾸어 시험</h2>${testValid(s)?`<details class="result-parts"><summary>다른 설계로 다시 시험하기</summary>${inventionParts(s,u.testing)}</details>`:inventionParts(s,u.testing)}<div class="invention-proof"><span class="${proof.surface?'done':''}">${proof.surface?'✓':'○'} 겉면 역할 발견</span><span class="${proof.cover?'done':''}">${proof.cover?'✓':'○'} 덮개 역할 발견</span></div><div class="invention-feedback" role="status"><h3>${hint.title}</h3></div>${testValid(s)?`<div class="idea-application"><p>이 아이디어를 또 어디에 쓸까?</p>${button('비옷','idea-apply','coat',u.application==='coat')}${button('탐험 신발','idea-apply','shoes',u.application==='shoes')}<span>${u.application==='coat'?'겉의 물방울을 보내고, 후드와 여밈으로 틈을 가리면 어떨까?':u.application==='shoes'?'신발 겉면과 물이 들어오는 입구를 따로 살펴보자.':''}</span></div>`:''}<details class="test-history"><summary>내 예상과 시험 기록 ${s.tests.length}회</summary><p>${predictionLine(s)}</p>${s.tests.map((t,i)=>record(t,`${i+1}번째`)).join('')}</details></aside></div>`;
}
