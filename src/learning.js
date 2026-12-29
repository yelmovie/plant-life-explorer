import {createChoiceLock} from './choice-lock.js';
import {canIssueGardenCertificate} from './certificate.js';
import {coreResponse} from './response-tracking.js';
import {CLOUD_BAGS,cloudWet,cloudFound,cloudBothDone,BAG_TAGS,cloudTagged,PLANTS,HABITAT_PLANTS,HABITATS,HABITAT_COMPARE_PLANT,PAGES,SEASONS,pageReady,fieldSeasonReview,fieldBagReview,SEASON_REVIEW,seasonReviewPlant,seasonReviewDone,seasonReviewAttempt,singleFieldRecord,gardenReviewReady,gardenReviewPlant,BAG_REVIEW_ANSWERS,gardenSnapshot,gardenPlants,missionDone,gardenPlaced,gardenValid,comparisonPair,canFinish,presetTerrain,LEAF_PARTNER,addMiss,awardStamp,terrainReady,TERRAIN_MIN,misplacedPlants,misfitNote,LEAF_SORT_RULES,placedLeafGroup,leafSortDone,activeLeafRule,canPickLeafPartner,leafSortAttempt} from './model.js';
import {leafArt,seasonArt,icon} from './art.js';
import {assetImage} from './asset-catalog.js';

import {seasonEvidenceReady} from './inquiry.js';
import {renderDesign,renderTests} from './invention.js';
import {renderFieldMission,fieldObjective,fieldFeedback,fieldTodo,fieldNextButton,fieldLockReason,fieldLockOf} from './field-missions.js';
import {fieldMissionReady} from './field-missions-state.js';
import {EXPEDITIONS,earnedTools} from './expedition.js';
import {renderResearchNotebook} from './research-notebook.js';
import {josa} from './josa.js';
import {BUD_GOAL,BUD_TOTAL,lookForBud,nextBudSpot,budsFoundCount} from './winter-buds.js';
import {recordHint} from './learning-records.js';
import {nextAutoStep} from './auto-play.js';
import {activityGuide} from './next-step-guide.js';
import {experiment,habitats,fieldGardenReview,garden} from './learning-lab-garden.js';

export const button=(label,action,id='',selected=false,extra='')=>`<button class="btn ${selected?'selected':'soft'}" data-action="${action}" data-id="${id}" aria-pressed="${selected}" ${extra}>${label}</button>`;
export const esc=t=>String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
// Contract with app.js: locked controls stay clickable and app.js shows data-reason as a toast.
export const lock=reason=>`aria-disabled="true" data-reason="${esc(reason)}"`;
export const row=(ok,label)=>`<p class="record-row ${ok?'done':''}"><span>${ok?icon('check',16):'아직'}</span>${label}</p>`;
export const panel=(title,body)=>`<aside class="learning-note"><h2>${title}</h2>${body}</aside>`;
export const layout=(scene,note)=>`<div class="learning-layout"><section class="learning-scene">${scene}</section>${note}</div>`;
const plantTabs=(plants,action,selected)=>`<div class="learning-tabs">${plants.map(p=>button(p.name,action,p.id,p.id===selected)).join('')}</div>`;
const name=id=>id==='cherry'?'벚나무':'씀바귀';
const seasonName=n=>n===0?'다음 해 봄':SEASONS[n];
const seasonText=(p,n)=>n===4?(p==='cherry'?'겨울눈이 부풀고, 잎과 꽃이 나올 준비를 해.':'살아 있던 뿌리 머리에서 새싹이 돋기 시작해.'):n===3?(p==='cherry'?'잎은 떨어져도 줄기와 뿌리는 살아 있어.':'땅 위가 시들어도 땅속 뿌리가 살아 있어.'):n===0?(p==='cherry'?'같은 나무의 겨울눈에서 새잎과 꽃이 나왔어.':'뿌리가 살아 있어서 땅 위로 새싹이 나왔어.'):n===1?(p==='cherry'?'푸른 잎이 무성하게 자랐어.':'잎과 줄기가 자라고 노란 꽃이 피기도 해.'):(p==='cherry'?'잎이 붉고 노랗게 물들어 떨어지기 시작해.':'잎과 줄기의 모습이 달라져.');
const winterCaption=(p,n=3)=>n===4?'눈이 녹기 시작했어. 땅속은 어떨까?':p==='cherry'?'잎이 다 떨어졌어. 줄기와 가지는 살아 있을까?':'땅 위 잎이 시들었어. 땅속은 어떨까?';
const SEASON_STOPS=[1,2,3,4,0];
const BUD_PICTURE={cherry:'season_cherry_winter_bud',sowthistle:'season_sowthistle_crown_bud'};
// Lens over the winter quadrant (col 0, row 1) of the 200%×200% season atlas, magnified z times.
function lensView(x,y,w,h,z=2.4){const W=w>0?w:600,H=h>0?h:400,d=Math.round(Math.min(170,Math.max(110,W*.22)));return {w:W,h:H,d,bw:Math.round(2*W*z),bh:Math.round(2*H*z),bx:Math.round(d/2-x*W*z),by:Math.round(d/2-(H+y*H)*z)};}
function budLayer(s,u,plant){
 const marks=(s.budsFound[plant]||[]).map(([x,y])=>`<span class="bud-mark" style="--x:${x};--y:${y}" aria-hidden="true">${assetImage(BUD_PICTURE[plant],'',true)}</span>`).join('');
 const l=u.budLook?.plant===plant?u.budLook:null;
 if(!l)return marks;
 return marks+(l.hit?`<span class="bud-lens hit" style="--x:${l.x};--y:${l.y};--d:${l.d}px" aria-hidden="true">${assetImage(BUD_PICTURE[plant],'',true)}</span>`:`<span class="bud-lens" style="--x:${l.x};--y:${l.y};--d:${l.d}px;background-image:url('/assets/generated/${plant}_seasons_v2.webp');background-size:${l.bw}px ${l.bh}px;background-position:${l.bx}px ${l.by}px" aria-hidden="true"></span>`);
}
const seen=(s,p=s.seasonPlant)=>s.undergroundSeen.includes(p);
function leafPicture(p){
 return leafArt(p.id).replace(/alt="[^"]*"/,'alt=""');
}
function leaves(u){
 const zoomed=!!u.leafZoom;
 return layout(`<div class="work-board leaf-compare">
  <p class="leaf-board-intro">잎마다 폭과 길이, 가장자리의 생김새가 어떻게 다를까?</p>
  <div class="leaf-compare-grid ${zoomed?'is-zoomed':''}">${PLANTS.map(p=>`<figure class="leaf-specimen"><div class="leaf-specimen-picture">${leafPicture(p)}</div><figcaption><strong>${p.name}</strong><span>${p.shape}</span></figcaption></figure>`).join('')}</div>
  <div class="leaf-compare-tools">${button(icon('zoom',20)+' 크게 보기','leaf-zoom','large',zoomed)}${button('전체 보기','leaf-zoom','normal',!zoomed)}</div>
 </div>`,'');
}
const leafTile=p=>`<span class="leaf-tile ${p.id==='ginkgo'?'ginkgo-leaf':''}">${leafPicture(p)}<b>${p.name}</b></span>`;
function leafSortBin(s,rule,group,done){
 const label=LEAF_SORT_RULES[rule][group];
 const plants=PLANTS.filter(plant=>placedLeafGroup(s,rule,plant)===group);
 const body=`<strong>${label}</strong><span class="leaf-sort-placed">${plants.map(leafTile).join('')}</span>`;
 return done?`<div class="leaf-sort-bin">${body}</div>`:
  `<button type="button" class="leaf-sort-bin" data-drop="group" data-action="leaf-drop" data-id="${rule}:${group}" aria-label="${label}">${body}</button>`;
}
function classify(s,u){
 const rule=activeLeafRule(s),done=leafSortDone(s,rule),remaining=PLANTS.filter(plant=>!placedLeafGroup(s,rule,plant));
 const tray=done?'':`<div class="leaf-sort-tray" aria-label="아직 나누지 않은 잎">${remaining.map(plant=>
  button(leafTile(plant),'leaf-pick',plant.id,u.leafPick===plant.id,`data-drag="leaf:${plant.id}"`)).join('')}</div>`;
 let result='';
 if(done&&rule==='edge')result='<p class="leaf-sort-result">톱니가 없는 은행잎과 강아지풀 잎이 한 팀이야.</p>';
 if(done&&rule==='narrow'){
  result=s.leafPartner===LEAF_PARTNER||s.completed[1]
   ?`<p class="leaf-sort-result" tabindex="-1">은행잎은 톱니로 보면 <b>강아지풀</b>과, 모양으로 보면 <b>벚나무</b>와 한 팀이야.</p>`
   :`<div class="leaf-partner-choices"><p class="leaf-partner-question" tabindex="-1">모양으로 나누면 어떤 잎이 은행잎과 한 팀일까?</p><div>${PLANTS.filter(p=>p.id!=='ginkgo').sort((a,b)=>(a.id===LEAF_PARTNER)-(b.id===LEAF_PARTNER)).map(p=>button(p.name,'leaf-partner',p.id)).join('')}</div></div>`;
 }
 return layout(`<section class="work-board leaf-sort ${done?'is-sorted':''}" data-leaf-rule="${rule}" aria-labelledby="leaf-sort-title">
  <header class="leaf-sort-header"><h2 id="leaf-sort-title" tabindex="-1">${LEAF_SORT_RULES[rule].title}</h2>
  ${done&&rule==='narrow'?button('톱니 기준 다시 보기','leaf-rule','edge'):''}</header>
  ${tray}<div class="leaf-sort-bins">${['yes','no'].map(group=>leafSortBin(s,rule,group,done)).join('')}</div>
  ${result}</section>`,'');
}
function seasons(s,u={}){
 const plant=s.seasonPlant,n=s.season,winter=n===3,early=n===4,pred=s.seasonPrediction[plant],hidden=(winter||early)&&!seen(s),under=s.underground&&!((winter||early)&&!pred);
 const searching=winter&&seen(s)&&u.budLens===true,found=s.budsFound[plant]||[];
 const predict=!winter?'':!pred?`<div class="prediction"><p>겨울 땅속에는 무엇이 남아 있을까?</p>${button('뿌리가 남아 있을 것 같아','season-predict','roots')}${button('아무것도 없을 것 같아','season-predict','none')}</div>`:!seen(s)?`<p class="rule-result">내 예상: ${pred==='roots'?'뿌리가 남아 있어':'아무것도 없어'} · 땅속 보기로 확인해 봐.</p>`:`<p class="rule-result">${pred==='roots'?'예상처럼':'예상과 달리'} 땅속에 뿌리가 남아 있었어.</p>`;
 // 겨울눈 찾기: optional follow-up once the winter roots are confirmed; never required for completion.
 const budTools=winter&&seen(s)?`<div class="bud-tools"><p class="direct-hint">${found.length>=BUD_GOAL[plant]?(plant==='cherry'?'가지 끝 겨울눈을 모두 찾았어.':'뿌리 머리 새눈을 찾았어.'):plant==='cherry'?`뿌리뿐 아니라 줄기와 가지도 살아 있어. 렌즈로 가지 끝 겨울눈을 찾아봐. (${found.length}/${BUD_GOAL.cherry})`:'뿌리와 땅이 만나는 곳에 봄을 기다리는 눈이 있어. 렌즈로 눌러 봐.'}</p><div>${button(icon('zoom',18)+(searching?' 렌즈 내려놓기':' 관찰 렌즈로 겨울눈 찾기'),'bud-lens','',searching)}${searching&&found.length<BUD_GOAL[plant]?button('렌즈 도움','bud-hint'):''}</div></div>`:'';
 // The label says why: the photo is pinned in the research notebook, where winter and next spring are compared.
 const photo=early?'':button(`${icon('camera',18)} ${s.seasonalRecords.includes(`${plant}:${n}`)?'다시 찍어 노트에 붙이기':'찍어서 연구 노트에 붙이기'}`,'record-season','',false,hidden?lock('땅속 보기로 예상을 확인한 뒤 찍어 줘.'):'title="겨울과 봄 사진을 연구 노트에 나란히 붙여 비교해."');
 const budRows=['cherry','sowthistle'].map(p=>row((s.budsFound[p]||[]).length>=BUD_GOAL[p],`${name(p)} ${p==='cherry'?'가지 끝':'뿌리 머리'} ${(s.budsFound[p]||[]).length}/${BUD_GOAL[p]}`)).join('');
 return layout(`${plantTabs([{id:'cherry',name:'벚나무'},{id:'sowthistle',name:'씀바귀'}],'season-plant',plant)}<div class="season-scene ${searching?'bud-searching':''}"><div id="season-art" data-spatial="season" ${searching?'data-bud-field':''}>${seasonArt(plant,n,under,winter?budLayer(s,u,plant):'',searching?'bud-search':'')}</div><span id="season-label" class="scene-badge">${seasonName(n)}</span>${button(under?'땅속 닫기':missionDone(s,0)?'관찰 렌즈로 땅속 보기':'땅속 보기','underground','',under,(winter||early)&&!pred?lock(early?'먼저 겨울에서 땅속을 예상해 줘.':'먼저 땅속에 무엇이 있을지 예상해 줘.'):'')}</div><div class="timeline"><label for="season-range" class="direct-hint">시간 손잡이를 움직여 같은 식물을 따라가 봐.</label><input id="season-range" type="range" min="0" max="4" step="1" value="${SEASON_STOPS.indexOf(n)}"><div class="season-stops">${SEASON_STOPS.map(k=>button(k===0?'다음 봄':seasonName(k),'season',String(k),n===k,k===0?'aria-label="다음 해 봄"':'')).join('')}</div></div>${predict}<p class="season-caption" id="season-caption">${hidden?winterCaption(plant,n):seasonText(plant,n)}</p>${budTools}${photo}`,panel('끊긴 계절 기록',`${['cherry','sowthistle'].map(p=>`<section><strong>${name(p)}</strong>${[3,0].map(k=>row(!!s.seasonPhotos[`${p}:${k}`],seasonName(k))).join('')}</section>`).join('')}<p>두 식물의 겨울과 다음 봄을 남겨 줘. 겨울엔 땅속을 먼저 예상해 봐.</p><section class="bud-record"><strong>겨울눈 찾기 <small>더 해 보기</small></strong>${budRows}</section>`));
}
function fieldSeasonCompare(s,u){
 const plant=seasonReviewPlant(s,u),step=SEASON_REVIEW[plant],done=seasonReviewDone(s,plant);
 const progress=Object.entries(SEASON_REVIEW).map(([id,{name}])=>{
  const current=id===plant,checked=seasonReviewDone(s,id);
  const label=`${checked?icon('check',16):''}${name}${checked?'<span class="sr-only"> 확인 완료</span>':''}`;
  return `<li>${!current&&checked?button(label,'season-review-plant',id):`<span ${current?'aria-current="step"':''}>${label}</span>`}</li>`;
 }).join('');
 return layout(`<section class="field-review-board season-review-board" aria-labelledby="season-review-title" data-review-plant="${plant}">
  <header class="season-review-heading">
   <h2 id="season-review-title" tabindex="-1">${step.name}</h2>
   <ol aria-label="식물 관찰 순서">${progress}</ol>
  </header>
  <div class="season-review-pair">
   <figure>${seasonArt(plant,3,true)}<figcaption><b>겨울</b><span>${step.winter}</span></figcaption></figure>
   <span class="season-review-arrow" aria-hidden="true">${icon('arrow',24)}</span>
   <figure>${seasonArt(plant,0,true)}<figcaption><b>다음 봄</b><span>${step.spring}</span></figcaption></figure>
  </div>
  ${done?`<p class="field-review-result" role="status" tabindex="-1">${icon('check',22)} <span><strong>${step.clue}</strong>${step.result}</span></p>`:`
   <div class="season-review-task">
    <p id="season-review-question" class="season-review-question" tabindex="-1">${step.question}</p>
    <div class="season-review-choices" role="group" aria-labelledby="season-review-question">${Object.entries(step.choices).map(([id,label])=>`<button type="button" class="btn soft" data-action="season-review-answer" data-id="${id}">${label}</button>`).join('')}</div>
   </div>`}
 </section>`,'');
}
// Before/after pictures side by side, then one question about what happened between them.
const SEASON_CHOICES={cherry:[['new','죽은 나무 자리에 새 나무를 심었어요'],['growth','같은 나무의 가지에서 새잎과 꽃이 나왔어요'],['gone','겨울에 나무가 모두 죽어 사라졌어요']],sowthistle:[['gone','겨울에 풀이 뿌리까지 모두 사라졌어요'],['new','다른 곳에서 새 풀을 옮겨 심었어요'],['growth','땅속 뿌리가 살아 있어서 땅 위로 새싹이 나왔어요']]};
function seasonsCompare(s){
 const plant=s.seasonPlant,done=s.seasonExplained.includes(plant);
 return layout(`${plantTabs([{id:'cherry',name:'벚나무'},{id:'sowthistle',name:'씀바귀'}],'season-plant',plant)}${done?'<div class="evidence-bridge">겨울에 살아 있던 부분 → 다음 봄 새로 자란 부분</div>':'<p class="direct-hint">겨울과 다음 봄 그림을 견주어 보고, 아래 질문에 답해 줘.</p>'}<div class="season-pair">${[3,0].map(n=>{const key=`${plant}:${n}`,has=!!s.seasonPhotos[key];return `<figure class="evidence-photo"><strong>${seasonName(n)}</strong>${has?seasonArt(plant,n,s.seasonPhotos[key]?.underground===true):'<p>앞 활동에서 이 모습을 남겨 줘.</p>'}</figure>`;}).join('')}</div>${done?`<p class="season-discovery" role="status">${icon('check',20)} ${plant==='cherry'?'살아 있던 같은 나무의 겨울눈에서 새잎과 꽃이 나왔어.':'땅속 뿌리가 살아 있어서 땅 위로 새싹이 나왔어.'}</p><p class="direct-hint">네가 찾은 단서야. 아래 버튼으로 장소를 복구해 줘!</p>`:`<div class="reason-cards season-question"><p>겨울이 지나고 다음 봄, ${name(plant)}에게 무슨 일이 있었을까?</p>${SEASON_CHOICES[plant].map(([id,label])=>button(label,'season-explain',id,false)).join('')}</div>`}`,panel('계절을 이은 증거',`${['cherry','sowthistle'].map(p=>row(s.seasonExplained.includes(p),name(p)+'의 겨울과 다음 봄')).join('')}<p>겨울에 모두 없어진 걸까? 살아 있던 부분에서 다시 자라는지 살펴봐.</p>`));
}

export function nextHint(s,p){if(singleFieldRecord(s,p)&&p!==1)return pageReady(s,p)?'발견을 기록했어. 아래 버튼을 눌러 다음으로 가자.':p===3?'겨울에 살아 있던 부분과 봄에 새로 자란 부분을 견줘 봐.':p===7?gardenReviewPlant(s)?'고른 식물이 잘 살 수 있는 까닭을 이어 줘.':'정원의 식물 하나와 그 자리에서 잘 사는 까닭을 이어 봐.':'비구름을 가방의 입구나 천 위로 옮겨 봐. 공책이 젖는 곳을 찾자.';if((p===6||p===7)&&misplacedPlants(s).length)return misfitNote(s,misplacedPlants(s)[0]);if(p===6&&s.gardenReviewed&&!gardenPlaced(s))return '세 식물을 골라 어울리는 땅에 심어 줘.';if(p%2&&!s.completed[p]&&s.journeyRequired?.[Math.floor(p/2)]&&!fieldMissionReady(s,Math.floor(p/2)))return '현장 임무를 마치면 도구와 빛씨앗을 받을 수 있어. 위의 현장 임무로 가자!';if(pageReady(s,p))return '기록이 준비됐어. 다음으로 가도 좋아!';return [()=> '세 잎을 한꺼번에 크게 보고 모양을 견줘 봐.',()=> '잎 카드와 분류 칸을 차례로 눌러서 나눠 봐.',()=> '겨울엔 땅속을 예상하고 확인해. 두 식물의 겨울·다음 봄을 찍어 줘.',()=> seasonEvidenceReady(s)?'겨울과 다음 봄 그림을 견주어 보고 두 식물의 질문에 답해 줘.':'앞 활동에서 겨울과 다음 봄 모습을 먼저 남겨 줘.',()=> '잎자루를 눌러 보고 공기 방울의 까닭을 골라 줘.',()=> '세 식물이 사는 곳과 특징을 보고, 잎에 물을 모아 두는 식물을 골라 봐.',()=>s.gardenReviewed?'세 식물을 어울리는 땅에 골라 심어 줘.':`세 환경을 각각 ${TERRAIN_MIN}칸 이상 만들고 식물 심기로 넘어가자.`,()=> gardenValid(s)?'내 정원 확인에서 소개할 자리 하나를 골라 줘. 땅 모양을 바꿔도 돼.':'세 식물의 자리를 살펴보고 각각의 까닭을 골라 줘.',()=> s.design.linked?'시험 전에 어느 가방이 덜 젖을지 예상해 줘.':'연잎에서 가방에 쓸 수 있는 특징을 골라 줘.',()=> '연잎 겉면을 쓰고, 부품 하나를 바꾼 시험과 까닭을 연결해 줘.'][p]();}
let moodMemo={p:-1,m:0};
function guideMood(s,u,p,ready){const m=s.misses[Math.floor(p/2)]||0,same=moodMemo.p===p,mood=ready?'happy':u?.bubbling?'surprise':same&&m>moodMemo.m?'think':'idle';moodMemo={p,m};return mood;}
// 자동 진행 sits in the top bar under the sound/settings icons (app.js header).
// The field-results page has no bag test to run. Keep the original auto-play for every hands-on view.
export function activityAutoStep(s,u){
 return u.activityMode!=='field'&&s.page===9&&fieldBagReview(s)?null:nextAutoStep(s,u);
}
export const autoPlayButton=(s,u)=>`${button(icon(u.autoPlaying?'close':'spark')+(u.autoPlaying?' 자동 진행 멈추기':' 자동 진행'),'auto-play','',!!u.autoPlaying,u.autoPlaying||activityAutoStep(s,u)?'title="관찰하는 조작만 차례로 보여 줘. 나누기·예상·답은 직접 해 줘."':lock('이 단계는 학생이 직접 푸는 곳이야. 관찰하는 조작이 나오면 다시 눌러 줘.'))}`;
// The field scene's own instruction line is shown in Leafy's bubble instead, so the screen gives one instruction (2026-11-17).
const sceneHint=html=>(/<p class="(?:lens-hint|field-request|direct-hint)[^"]*"[^>]*>(?:<span>)?([\s\S]*?)<\/(?:span|p)>/.exec(html)?.[1]||'').trim();
export function renderActivity(s,u,grid){
 const p=s.page,i=Math.floor(p/2),plan=EXPEDITIONS[i],fieldReady=fieldMissionReady(s,i),ready=pageReady(s,p),single=singleFieldRecord(s,p);
 // Remember the mode once chosen (also after a reload) so finishing the field mission does not silently switch screens.
 const field=(u.activityMode??=(!missionDone(s,i)&&s.journeyRequired?.[i]&&!fieldReady?'field':'explore'))==='field';
 const views=[()=>leaves(u),()=>classify(s,u),()=>seasons(s,u),()=>fieldSeasonReview(s)?fieldSeasonCompare(s,u):seasonsCompare(s),()=>experiment(s,u),()=>habitats(s,u),()=>garden(s,u,grid,false),()=>s.gardenFromField?fieldGardenReview(s,u):garden(s,u,grid,true),()=>renderDesign(s,u),()=>renderTests(s,u)];
 const fieldScene=field?renderFieldMission(s,u,p):'';
 const scene=field?`<div class="learning-layout field-layout"><section class="learning-scene">${fieldScene}</section>${fieldNextButton(s,u,p)}</div>`:views[p]();
 const help=field?plan.goal:nextHint(s,p),title=single?(p===1?PAGES[1][0]:p===3?'겨울을 지나 봄으로':p===7?'정원 한 자리 살펴보기':'두 부품이 공책을 지킨 까닭'):PAGES[p][0];
 // In the field Leafy says what is left and where to tap, once the current step is finished.
 const todo=field?fieldTodo(s,u,p):null,guide=activityGuide(s,u);
 // Button names in Leafy's lines match the buttons on screen (fieldNextButton, footer primary).
 const nextLabel=todo?.currentDone?(todo.i===(u.fieldMission?.stage??0)+1?'다음 도전':`${todo.i+1}번 임무로 가기`):'';
 // 12-26: while a wrong pick has the choices waiting, Leafy says only where to look again (not the usual drag/tap line).
 const hint=field&&!fieldReady&&!todo?.currentDone&&!fieldLockOf(u)?sceneHint(fieldScene):'',said=field?fieldFeedback(u):null;
 const seasonLinkFeedback=i===1&&u.fieldMission?.stage===0&&said?.success?`${esc(said.text)} `:'';
 const nextLeafRule=!field&&p===1&&activeLeafRule(s)==='edge'&&leafSortDone(s,'edge');
 const seasonReview=!field&&p===3&&fieldSeasonReview(s);
 const nextSeasonReview=seasonReview&&!ready&&seasonReviewDone(s,seasonReviewPlant(s,u));
 const doneLabel=p%2?'장소 복구하고 보상 받기':p===6&&s.gardenFromField?'까닭 이어 보기':p===8?'가방 시험하러 가기':'다음 기록';
 // The leaf drawer says beside its save button what is still missing (looks, the comparison, the sort).
 const lockWhy=field&&!fieldReady?fieldLockReason(s,p):'';
 const fieldDoneLabel=i===3?'내 정원 살펴보기':i!==0&&i!==2?'현장 결과 확인하기':'발견을 연구 노트에 담기';
 // The hand on the stage is only a marker; what to tap next is said here, in the one bubble.
 // One line only (2026-11-18): the next tap when there is one, otherwise the task.
 const tip=!field&&!ready&&guide?.tip&&(guide.target||seasonReview)?`<span class="bubble-next">${esc(guide.tip)}</span>`:'';
 const reply=!field?{text:u.activityFeedback?esc(u.activityFeedback)+tip:ready?`${single?'발견을 기록했어.':'기록이 준비됐어.'} 아래의 <b>${josa(doneLabel,'을/를')}</b> 눌러 줘.`:tip||help,success:ready}
  :fieldReady?{text:u.challengeGoal?'도전 끝! 아래의 <b>도전 마치기</b>를 눌러 줘.':`현장 임무 성공! 아래의 <b>${fieldDoneLabel}</b>를 눌러 줘.`,success:true}
  :todo?.currentDone?{text:`${seasonLinkFeedback||'이 단계는 끝! '}오른쪽 아래 <b>${josa(nextLabel,'을/를')}</b> 눌러 줘.`,success:true}
  :u.fieldMission?.feedback?{text:hint&&hint!==said.text?`${said.text}<span class="bubble-next">${hint}</span>`:said.text,success:said.success}
  :hint?{text:hint,success:false}:said;
 const mood=ready||fieldReady||reply.success?'happy':field?'think':'idle';
 // 앞 활동 (2026-11-18 밤): the top-left back already opens the previous record, so the footer button shows only when the guide points there.
 // No side panel (2026-11-18): the scene gets the width; Leafy and the one instruction line sit in the footer row.
 const talk=`<div class="guide-talk"><button type="button" class="guide-avatar" data-action="journey-help" aria-label="리피를 눌러 힌트 보기"><span class="guide-portrait" data-mood="${mood}" data-guide-scene="${p}:${field?'field':'explore'}"><span class="guide-motion">${assetImage('mood_leaf_'+mood,'guide-mascot',true)}</span></span><span class="guide-partner">리피 · 정원 구조대</span></button><p class="guide-bubble ${field?'mission-feedback':''} ${reply.success?'success':''}" role="status">${reply.text}</p></div>`;
 return `<main class="activity tablet-activity exploration-activity activity-${p} ${field?'field-mission-view scene-hint-moved':single||p===5?'field-record-view':''}"><header class="activity-pill"><h1>${field?plan.title:title}</h1>${!field&&p===6&&s.gardenFromField?'<span class="challenge-chip">선택 놀이</span>':''}${field&&u.challengeGoal?`<span class="challenge-chip" title="${u.challengeGoal}">도전 중</span>`:''}<nav class="mission-journey-root" aria-label="이번 탐구의 여정"><button class="mission-step ${field?'active':''} ${fieldReady?'done':''}" data-action="journey-mode" data-id="field" aria-pressed="${field}"><b>${fieldReady?icon('check',16):'1'}</b><span>현장 임무</span></button><button class="mission-step ${!field?'active':''} ${missionDone(s,i)?'done':''}" data-action="journey-mode" data-id="explore" aria-pressed="${!field}"><b>2</b><span>탐구하며 기록</span></button>${missionDone(s,i)?`<button class="mission-step done" data-action="journey-reward"><b>${icon('check',16)}</b><span>받은 도구 보기</span></button>`:`<span class="mission-step"><b>3</b><span>${plan.tool} 받기</span></span>`}</nav></header>${scene}<footer class="learning-footer"><p class="next-condition sr-only">${field?(fieldReady?'현장 단서를 연구 기록에 이어 쓸 준비가 됐어.':'현장 임무를 마치면 다음으로 갈 수 있어.'):help}</p><div>${!field&&p===7&&s.gardenFromField?button(icon('back')+' 선택 놀이 · 입체 정원','previous'):!field&&!single&&p%2&&guide?.target==='[data-action="previous"]'?button(icon('back')+' 앞 활동','previous'):''}${field?fieldObjective(s,u,p):''}${talk}<span class="activity-route">${field?'현장 임무':single?'현장 기록 확인':p%2?'연구 기록 2 / 2':'연구 기록 1 / 2'} · 도구 ${earnedTools(s).length} / 5</span>${field?`${lockWhy?`<span class="lock-reason" id="field-lock-reason">${icon('lock',16)} ${lockWhy}</span>`:''}<button class="btn primary ${fieldReady?'go-now':''}" data-action="journey-mode" data-id="explore" ${fieldReady?'':lock(lockWhy?`${lockWhy}. 리피 말풍선을 따라 해 봐.`:todo?`${todo.i+1}번 ${josa(todo.label,'이/가')} 남았어. 리피 말풍선을 따라 해 봐.`:'현장 임무를 먼저 마쳐 줘.')} ${lockWhy?'aria-describedby="field-lock-reason"':''}>${u.challengeGoal?'도전 마치기':fieldReady?fieldDoneLabel:'발견을 연구 노트에 담기'} ${icon('arrow',18)}</button>`:nextLeafRule?`<button class="btn primary go-now" data-action="leaf-rule" data-id="narrow">모양 기준으로 나누기 ${icon('arrow',18)}</button>`:nextSeasonReview?`<button class="btn primary go-now" data-action="season-review-plant" data-id="sowthistle">씀바귀 살펴보기 ${icon('arrow',18)}</button>`:(p===1||seasonReview)&&!ready?'':`<button class="btn primary ${ready?'go-now':''}" data-action="complete" ${ready?'':lock(nextHint(s,p))}>${doneLabel} ${icon('arrow',18)}</button>`}</div></footer></main>`;
}

export function renderFinal(s,u={}){
 const connected=s.finalChecks.habitat, ready=canFinish(s);
 const checks=[
  [pageReady(s,7),'식물과 환경이 맞는 정원','정원 살펴보기','repair-garden'],
  [pageReady(s,9),'현재 가방의 시험과 설명','가방 살펴보기','repair-test'],
  [connected,'새 식물의 특징과 환경 연결']
 ];
 return `<main class="final-page tablet-final">
  <header class="page-heading"><div><h1>새 식물에도 써 볼까요?</h1><p>물 저장과 사는 곳을 연결해 봐.</p></div></header>
  <div class="final-workspace">
   <section class="final-quiz" aria-labelledby="final-question">
    <div class="final-specimen">
     ${u.finalLock?.locked?`<button type="button" class="final-cactus-look look-here" data-action="final-look" aria-label="선인장의 두꺼운 줄기 다시 보기">${assetImage('cactus_plant','final-cactus',true)}</button>`:assetImage('cactus_plant','final-cactus',true)}
     <div><p>선인장은 두꺼운 줄기에 물을 저장해.</p><h2 id="final-question">어느 곳에서 생활하는 데 도움이 될까?</h2></div>
    </div>
    <div class="final-habitat-choices" role="group" aria-labelledby="final-question">
     ${Object.entries(HABITATS).map(([id,label])=>{
      const selected=connected&&id==='dry';
      const picture=assetImage('habitat_'+id,'habitat-picture',true).replace(/ alt="[^"]*"/,' alt=""');
      // 12-26: a wrong place dims the three lands until the cactus (its thick stem) is pressed again.
      const b=button(`${picture}<span>${label}</span>${selected?`<span class="final-choice-check">${icon('check',18)}</span>`:''}`,'final-habitat',id,selected,u.finalLock?.locked?`aria-disabled="true" data-reason="${LOCK_NOTE}"`:'');
      return u.finalLock?.locked?b.replace('class="btn ','class="btn choice-dim '):b;
     }).join('')}
    </div>
    <div class="final-feedback ${connected?'is-correct':''}" role="status">${u.finalFeedback?`${connected?icon('check',22):''}<span>${esc(u.finalFeedback)}</span>`:''}</div>
   </section>
   <aside class="final-review" aria-labelledby="final-review-title">
    <h2 id="final-review-title">내 결과물도 확인했어</h2>
    <ul>
     ${checks.map(([ok,label,repair,action])=>`<li class="${ok?'is-done':''}">
      <span class="final-review-mark">${ok?icon('check',18)+'<span class="sr-only">완료: </span>':'아직'}</span>
      <span>${label}</span>
      ${!ok&&action?`<button class="btn soft" data-action="${action}">${repair}</button>`:''}
     </li>`).join('')}
    </ul>
    <button class="btn primary final-power" data-action="power-core" ${ready?'':lock('정원·가방·새 식물 확인을 모두 마쳐 줘.')}>초록정원 깨우기 ${icon(ready?'arrow':'lock',22)}</button>
   </aside>
  </div>
 </main>`;
}
export function renderEnding(s,grid){return `<main class="ending ending-celebration">${assetImage('expedition_restored_garden_20261020','ending-background',true)}<div class="ending-celebration-title"><span>다섯 번의 발견, 하나의 초록정원</span><h1>우리가 정원을 깨웠어!</h1></div><article class="ending-note" aria-labelledby="ending-diary-title" tabindex="0"><h2 id="ending-diary-title">오늘의 탐험 일기</h2><p>잎을 살피고 식물을 나눴다.</p><p>겨울을 지나 다시 자란 식물도 만났다.</p><p>식물에게 맞는 정원도 꾸몄다.</p><p>연잎의 비밀로 가방까지 만들었다!</p><p>작은 발견이 멋진 발명이 되었다.</p><p><strong>나는 초록정원의 식물 연구원!</strong></p></article><div class="ending-sparkles" aria-hidden="true">${Array.from({length:10},(_,i)=>`<i style="--i:${i}">✦</i>`).join('')}</div><div class="certificate sr-only"><p>탐험 완료 기록이야. 이해한 내용은 연구 노트의 선택과 관찰 근거를 보며 함께 이야기해 봐.</p></div><div class="ending-actions">${canIssueGardenCertificate(s)?button('인증서 받기','certificate'):''}${button('내 연구 노트 펼치기','report')}${button('엔딩 영상 다시 보기','outro-replay')}${button('정원으로 돌아가기','map')}</div></main>`;}

// Each answer records the student's choice, not an automatic completion click.
// Wrong picks add a 'miss' (헛다리) to the mission and return a clue, never a penalty.
// 12-25: a wrong reason dims the choices and lights only the place the hint names; looking there again opens them.
// No penalty, no wait. Each value: where to look ([selector, the action that counts as looking]) for that question.
const REASON_LOOK={
 'leaf-partner':()=>['.leaf-sort-placed .ginkgo-leaf','look-again'],
 'season-review-answer':()=>['.season-review-pair figure','look-again'],
 'experiment-answer':()=>['.specimen-focus','press-petiole'],
 'habitat-compare-answer':id=>[`.habitat-compare-card[data-id="${esc(id)}"]`,'look-again'],
 'garden-review-reason':()=>['.field-review-bed.is-picked','look-again'],
 // 12-26: a leaf put in the wrong group (tap or drag) lights the picked leaf card; the groups and other cards wait.
 // A tag put on the wrong bag lights that bag: raining on it once more opens the tags.
 'bag-tag':(id,u)=>[`.cloud-bag[data-cloud-bag="${esc(u.bagTagMiss)}"] .cloud-bag-pic`,'bag-cloud:'+u.bagTagMiss],
 'leaf-sort':(id,u)=>[`.leaf-sort [data-action="leaf-pick"][data-id="${esc(u.leafPick)}"]`,'look-again'],
};
// The choices that wait while a lock is on (the same question asked by tap, drag or link).
const LOCK_PICK={'garden-review-reason':['garden-review-reason','garden-review-link'],'leaf-sort':['leaf-sort','leaf-drop','leaf-pick'],'bag-tag':['bag-tag','bag-tag-pick']};
const LOCK_NOTE='먼저 빛나는 곳을 다시 봐.';
export const choiceLockOf=(s,u)=>u.choiceLock?.page===s.page&&u.choiceLock.kit.locked?u.choiceLock:null;
export function learningAction(s,u,a,id){
 const lock=choiceLockOf(s,u);
 if(lock){
  const r=lock.kit.press(a==='bag-cloud'?'bag-cloud:'+String(id).split(':')[0]:a);
  if(r==='block'){u.activityFeedback=LOCK_NOTE;return LOCK_NOTE;}
  if(r==='open'){u.choiceLock=null;u.activityFeedback='';}
 }
 if(a==='look-again')return '';
 const misses=s.misses.reduce((n,v)=>n+v,0);
 const result=learningActionRun(s,u,a,id);
 const reason=a==='garden-review-link'?'garden-review-reason':a==='leaf-drop'?'leaf-sort':a;
 if(REASON_LOOK[reason]&&s.misses.reduce((n,v)=>n+v,0)>misses){
  const pick=LOCK_PICK[reason]||[reason],[look,lookAction]=REASON_LOOK[reason](id,u),kit=createChoiceLock({pick,look:[lookAction]});kit.press(reason,{missed:true});
  u.choiceLock={page:s.page,pick,look,lookAction,kit};
 }
 return result;
}
// After render: dim the locked choices and make the lit place pressable. No lit place found means no lock, so it never strands.
export function markChoiceLock(main,lock){
 const t=lock&&main?.querySelector(lock.look);if(!t)return;
 // The lit place may itself be a choice (the card picked wrongly): it stays bright and pressable.
 for(const a of lock.pick)main.querySelectorAll(`[data-action="${a}"]`).forEach(b=>{if(b===t)return;b.setAttribute('aria-disabled','true');b.dataset.reason=LOCK_NOTE;b.classList.add('choice-dim');});
 // 12-26: a lit choice (the card or bed picked wrongly) would open again when that answer is pressed: it stays as a picture that answers nothing, and only its magnifier lights.
 if(t.dataset.action&&t.dataset.action!==lock.lookAction){
  const card=document.createElement('div'),name=t.querySelector('b,strong')?.textContent||'';
  for(const a of t.attributes)if(!/^(type|data-|aria-|role|tabindex)/.test(a.name))card.setAttribute(a.name,a.value);
  card.classList.add('look-card');card.innerHTML=t.innerHTML+`<button type="button" class="look-badge look-here" data-action="look-again" aria-label="${esc(name)} 다시 보기">${icon('zoom',26)}</button>`;
  t.replaceWith(card);return;
 }
 t.classList.add('look-here');if(lock.lookAction!=='look-again')return;
 t.dataset.action='look-again';t.removeAttribute('aria-disabled');
 if(t.tagName!=='BUTTON'){t.setAttribute('role','button');t.tabIndex=0;t.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t.click();}});}
}
function learningActionRun(s,u,a,id){
 // 12-25 bag review play: rain falls only under the cloud; the result line says only what was seen.
 if(a==='bag-cloud'){
  const [bag,spot]=String(id).split(':'),c=u.bagCloud??={seen:{},last:{}};
  if(s.page!==9||!fieldBagReview(s)||s.bagReviewAnswer||!CLOUD_BAGS[bag]||!['opening','cloth'].includes(spot)||bag==='both'&&!cloudTagged(c))return '';
  const wet=cloudWet(bag,spot),was=cloudFound(c);c.at=`${bag}:${spot}`;c.seen[c.at]=true;c.last[bag]={spot,wet};
  if(bag==='both'&&cloudBothDone(c))return learningActionRun(s,u,'bag-review-answer','both');
  if(bag==='both'){u.activityFeedback='공책이 뽀송해. '+(spot==='opening'?'천':'입구')+' 위에도 비를 내려 봐.';return u.activityFeedback;}
  u.activityFeedback=wet?'공책이 젖었어.':'공책이 뽀송해.';
  if(!was&&cloudFound(c))u.activityFeedback+=' 두 가방의 약한 곳을 다 찾았어.';
  return u.activityFeedback;
 }
 // 12-26: after both weak spots, each one-part bag gets the tag for how rain got in (tap a tag then its bag, or drag it).
 if(a==='bag-tag-pick'||a==='bag-tag'){
  const c=u.bagCloud;if(s.page!==9||!fieldBagReview(s)||s.bagReviewAnswer||!cloudFound(c)||cloudTagged(c))return '';
  if(a==='bag-tag-pick'){if(BAG_TAGS[id]&&!Object.values(c.tags||{}).includes(id))c.pick=c.pick===id?'':id;return '';}
  const [bag,dragged]=String(id).split(':'),tag=dragged||c.pick;
  if(!['lotus','cover'].includes(bag)||c.tags?.[bag])return '';
  if(!BAG_TAGS[tag]){u.activityFeedback='먼저 붙일 이름표를 하나 골라 줘.';return u.activityFeedback;}
  c.pick='';
  if(!cloudWet(bag,tag)){addMiss(s,4);u.bagTagMiss=bag;u.activityFeedback='그 가방에는 비가 어디로 들어왔을까? 빛나는 가방에 비를 한 번 더 내려 봐.';return u.activityFeedback;}
  (c.tags??={})[bag]=tag;u.activityFeedback=cloudTagged(c)?'이름표를 다 붙였어! 두 부품을 모두 단 가방의 입구 위와 천 위에 비를 내려 봐.':'맞게 붙였어! 남은 이름표도 붙여 봐.';
  return u.activityFeedback;
 }
 if(a==='leaf-drop'){
  if(!u.leafPick){u.activityFeedback='먼저 잎 카드를 하나 골라 줘.';return u.activityFeedback;}
  const [rule,group]=String(id).split(':');
  a='leaf-sort';id=`${rule}:${u.leafPick}:${group}`;
 }
 if(a==='garden-review-link'){
  const [plant,reason,extra]=String(id).split(':');
  if(extra!==undefined||!HABITAT_PLANTS.some(p=>p.id===reason))return '';
  learningActionCore(s,u,'garden-review-pick',plant);
  if(gardenReviewPlant(s)?.id!==plant)return '';
  a='garden-review-reason';id=reason;
 }
 const capture=coreResponse(s,u,a,id);
 const result=learningActionCore(s,u,a,id);
 capture?.();
 if(['season-plant','season'].includes(a))u.activityFeedback='';else if(typeof result==='string'&&result)u.activityFeedback=result;
 return result;
}
function learningActionCore(s,u,a,id){
  const p=HABITAT_PLANTS.find(p=>p.id===u.selected);
  switch(a){
    case 'season-review-plant':{
      if(s.page!==3||!fieldSeasonReview(s)||!seasonReviewDone(s,'cherry')||!Object.hasOwn(SEASON_REVIEW,id))return '';
      u.seasonReviewPlant=id;u.activityFeedback='';return '';
    }
    case 'season-review-answer':{
      const attempt=seasonReviewAttempt(s,u,id);if(!attempt)return '';
      const {plant,step,correct}=attempt;
      if(!correct){addMiss(s,1);return step.hint;}
      u.seasonReviewPlant=plant;u.activityFeedback='';
      if(plant==='cherry')s.seasonReviewCherry=true;
      else s.seasonCompareAnswer='parts';
      return '';
    }
    case 'garden-review-pick':{
      if(s.page!==7||!s.gardenFromField||gardenReviewReady(s))return '';
      const plant=HABITAT_PLANTS.find(p=>p.id===id),cell=s.garden[id];
      if(!plant||!Number.isInteger(cell)||s.terrain[cell]!==plant.habitat||gardenReviewPlant(s)?.id===id)return '';
      s.gardenReview={plant:id,from:cell,cell,explained:false};
      u.activityFeedback='';return '';
    }
    case 'garden-review-reason':{
      if(s.page!==7||!s.gardenFromField||gardenReviewReady(s)||!HABITAT_PLANTS.some(p=>p.id===id))return '';
      const plant=gardenReviewPlant(s);
      if(!plant)return '먼저 왼쪽에서 식물 하나를 골라 줘.';
      if(id!==plant.id){addMiss(s,3);return `${plant.name}의 특징이 ${HABITATS[plant.habitat]}에서 어떤 도움을 주는지 다시 봐.`;}
      s.gardenReview.explained=true;s.gardenPhoto=gardenSnapshot(s);u.activityFeedback='';return '';
    }
    case 'bag-review-answer':
      // Only the cloud play answers this: rain on the both-parts bag after both weak spots were found.
      if(s.page!==9||!fieldBagReview(s)||s.bagReviewAnswer||id!=='both'||!cloudFound(u.bagCloud)||!cloudBothDone(u.bagCloud))return '';
      s.bagReviewAnswer=id;u.activityFeedback='';return '';
    case 'leaf-zoom':
      if(s.page!==0||!['large','normal'].includes(id))return '';
      u.leafZoom=id==='large';if(u.leafZoom)s.leafComparisonSeen=true;return '';
    case 'leaf-pick':{
      const plant=PLANTS.find(p=>p.id===id);
      if(s.page!==1||!plant||placedLeafGroup(s,activeLeafRule(s),plant))return '';
      // A picked card is shown enlarged (the old 크게 보기 page), so this counts as looking at the leaves up close.
      u.leafPick=u.leafPick===id?'':id;if(u.leafPick)s.leafComparisonSeen=true;u.activityFeedback='';return '';
    }
    case 'leaf-sort':{
      const attempt=leafSortAttempt(s,id);
      if(!attempt)return '';
      const {rule,plant,group,correct}=attempt;
      if(!correct){
        addMiss(s,0);u.leafPick=plant.id;
        return rule==='edge'?'잎 가장자리의 톱니를 다시 살펴봐.':'잎의 폭과 길이를 다시 살펴봐.';
      }
      s.groupsByRule[rule][plant.id]=group;
      s.rule=rule;s.groups={...s.groupsByRule[rule]};
      u.leafPick='';u.activityFeedback='';return '';
    }
    case 'leaf-rule':
      if(s.page!==1||!leafSortDone(s,'edge')||!Object.hasOwn(LEAF_SORT_RULES,id))return '';
      s.rule=id;s.groups={...s.groupsByRule[id]};u.leafPick='';u.activityFeedback='';return '';
    case 'leaf-partner':
      if(!canPickLeafPartner(s)||activeLeafRule(s)!=='narrow'||!['cherry','grass'].includes(id))return '';
      if(id!==LEAF_PARTNER){addMiss(s,0);return '강아지풀처럼 가늘고 길쭉한지, 은행잎의 폭을 다시 살펴봐.';}
      s.leafPartner=id;u.activityFeedback='';return '';
    case 'season-plant':if(s.seasonPlant!==id)s.underground=false;s.seasonPlant=id;u.budLens=false;u.budLook=null;return '';
    case 'season':u.budLens=false;u.budLook=null;if([3,4].includes(Number(id))&&!s.seasonPrediction[s.seasonPlant])s.underground=false;return false;
    case 'bud-lens':if(s.season!==3||!seen(s))return '겨울 땅속을 확인한 뒤에 렌즈로 겨울눈을 찾을 수 있어.';u.budLens=!u.budLens;u.budLook=null;return u.budLens?(s.seasonPlant==='cherry'?'렌즈를 들었어. 겨울눈이 있을 것 같은 곳을 눌러 봐.':'렌즈를 들었어. 봄에 새잎이 나올 곳을 눌러 봐.'):'';
    case 'bud-look':{if(s.season!==3||!seen(s)||!u.budLens)return '';const [x,y,w,h]=String(id).split(',').map(Number),plant=s.seasonPlant,found=s.budsFound[plant],r=lookForBud(plant,x,y,found);if(!r.message)return '';if(r.hit)found.push([+x.toFixed(3),+y.toFixed(3)]);u.budLook={plant,x:+x.toFixed(3),y:+y.toFixed(3),hit:r.hit,...lensView(x,y,w,h)};return r.message+(r.hit&&budsFoundCount(s)===BUD_TOTAL?' 뿌리와 겨울눈, 겨울을 나는 부분을 모두 찾았어!':'');}
    case 'bud-hint':{if(s.season!==3||!seen(s))return '';const spot=nextBudSpot(s.seasonPlant,s.budsFound[s.seasonPlant]);if(!spot)return '이 식물의 겨울눈은 모두 찾았어.';u.budLens=true;recordHint(s,1);const [w,h]=String(id).split(',').map(Number);return learningActionCore(s,u,'bud-look',`${spot[0]},${spot[1]},${w},${h}`);}
    case 'season-predict':if(!['roots','none'].includes(id))return '';if(seen(s)||s.seasonPrediction[s.seasonPlant])return '처음 예상은 보관했어. 관찰한 결과를 사진으로 남기자.';s.seasonPrediction[s.seasonPlant]=id;return '예상을 남겼어. 땅속 보기로 확인해 봐.';
    case 'underground':if([3,4].includes(s.season)&&!s.seasonPrediction[s.seasonPlant])return s.season===4?'먼저 겨울에서 땅속을 예상해 줘.':'먼저 땅속에 무엇이 있을지 예상해 줘.';s.underground=!s.underground;if(s.underground&&[3,4].includes(s.season)&&!seen(s)){s.undergroundSeen.push(s.seasonPlant);return s.seasonPrediction[s.seasonPlant]==='roots'?'예상처럼 땅속에 뿌리가 남아 있어!':'예상과 달라! 땅속에 뿌리가 살아 있어.';}return '';
    case 'garden-photo':{if(!gardenPlants(s).length)return '먼저 식물을 심고 찍어 줘.';s.gardenPhoto=gardenSnapshot(s);return '내 정원을 찍어서 연구 노트에 붙였어!';}
    case 'record-season':{if(s.season===4)return '초봄은 살펴보는 단계야. 사진은 겨울과 다음 봄에 남겨 줘.';const key=`${s.seasonPlant}:${s.season}`;if(!s.seasonalRecords.includes(key))s.seasonalRecords.push(key);s.seasonPhotos[key]={underground:s.underground};return `${seasonName(s.season)} 모습을 찍어서 연구 노트에 붙였어!`;}
    case 'season-explain':if(!['growth','gone','new'].includes(id))return '';if(id!=='growth'){addMiss(s,1);return id==='new'?(s.seasonPlant==='cherry'?'두 그림의 줄기와 뿌리 모양을 견줘 봐. 같은 나무일까?':'두 그림의 땅속 뿌리를 견줘 봐. 같은 뿌리일까?'):s.seasonPlant==='cherry'?'다음 해 봄 사진을 봐. 같은 나무 가지에 무엇이 돋았어?':'겨울 땅속 사진을 다시 봐. 무엇이 남아 있었어?';}if(!seasonEvidenceReady(s))return '앞 활동에서 겨울과 다음 봄 모습을 먼저 남겨 줘.';s.seasonExplanation=s.seasonPlant;if(!s.seasonExplained.includes(s.seasonPlant))s.seasonExplained.push(s.seasonPlant);return '겨울을 지나 다시 자라는 모습을 연결했어.';
    case 'experiment-predict':if(s.experiment.prediction||s.experiment.step>=4)return '처음 예상은 보관했어. 실험 결과와 견줘 보자.';if(['bubbles','none'].includes(id))s.experiment.prediction=id;return '';
    case 'lab-next':if(id==='cut'&&s.experiment.step===0)s.experiment.step=1;else if(id==='water'&&s.experiment.step>=1)s.experiment.step=3;return '';
    case 'experiment-answer':if(s.experiment.step<4)return '먼저 물속 잎자루를 눌러 봐.';if(id!=='air'){addMiss(s,2);return fieldMissionReady(s,2)?'현장에서 두 모형을 물에 넣었을 때, 공기 방이 있던 모형은 어디에 있었지?':'흙은 물속에서 가라앉아. 위로 떠오른 방울은 무엇일까?';}s.experimentAnswer='air';s.experiment.step=5;return fieldMissionReady(s,2)?'잎자루 속 공기는 부레옥잠이 물에 뜨는 데 도움을 줘.':'속에 있던 공기가 방울이 되어 나왔어.';
    case 'habitat-compare-answer':
      if(s.page!==5||!pageReady(s,4)||pageReady(s,5)||!HABITAT_PLANTS.some(p=>p.id===id))return '';
      if(id!==HABITAT_COMPARE_PLANT){
        addMiss(s,2);
        return id==='hyacinth'
          ? '부레옥잠의 잎자루를 눌렀을 때 무엇이 나왔지? 두꺼운 잎에 물을 모아 두는 특징과 견줘 봐.'
          : '벚나무는 땅속으로 뻗은 뿌리로 물을 빨아들여. 물을 두꺼운 잎에 모아 두는 식물을 찾아봐.';
      }
      s.habitatCompareAnswer=id;u.activityFeedback='';return '';
    case 'garden-pick':{const q=HABITAT_PLANTS.find(x=>x.id===id);if(!q)return '';const eun=(q.name.charCodeAt(q.name.length-1)-0xAC00)%28?'은':'는';if(s.terrain[s.garden[q.id]]!==q.habitat)return `${q.name}${eun} 아직 어울리는 땅에 없어. 먼저 옮겨 심어 줘.`;s.gardenPick=id;return `내 정원 소개: ${q.name}${eun} ${HABITATS[q.habitat]}에 심었어. ${q.reason}.`;}
    case 'garden-answer':{if(!p)return '';if(!Number.isInteger(s.garden[p.id]))return '먼저 식물을 땅에 심어 줘.';const t=s.terrain[s.garden[p.id]];if(t!==p.habitat){addMiss(s,3);return `지금 심은 곳은 ${josa(HABITATS[t]||'빈 땅','이야/야')}. 앞에서 이은 사는 곳과 같은지 봐.`;}if(id!==p.id){const o=HABITAT_PLANTS.find(x=>x.id===id);addMiss(s,3);return `그건 ${josa(o?o.name:'다른 식물','을/를')} 심는 까닭이야. ${p.name}의 특징을 떠올려 봐.`;}if(!s.gardenReasons.includes(p.id))s.gardenReasons.push(p.id);return '이곳에 심은 까닭을 기록했어.';}
    case 'garden-ready':if(terrainReady(s)){s.gardenReviewed=true;u.gardenMode='plant';u.selected='hyacinth';return '이제 식물을 골라 어울리는 땅에 심어 줘.';}return `물가·들판·건조 구역을 각각 ${TERRAIN_MIN}칸 이상 만들어 줘.`;
    case 'terrain-preset':u.undo.push({terrain:[...s.terrain],garden:{...s.garden},extras:[...s.gardenExtras],reasons:[...s.gardenReasons]});s.terrain=id==='blank'?Array(24).fill('empty'):presetTerrain();s.garden={};s.gardenExtras=[];s.gardenReasons=[];s.gardenReviewed=false;return '';
    case 'design-answer':if(id!=='roll')addMiss(s,4);return false;
    case 'test-predict':if(!['surface','cover'].includes(id))return '';if(s.testPrediction)return '시험을 시작했으니 처음 예상을 그대로 둘게.';s.testPrediction=id;return '예상을 남겼어. 시험해서 확인해 봐.';
    case 'test-explain':{const pair=comparisonPair(s);if(!pair)return '부품 하나만 다른 두 시험이 필요해.';if(id!==pair.part){addMiss(s,4);return pair.part==='surface'?'이번엔 입구는 그대로였어. 바뀐 겉면 결과를 견줘 봐.':'이번엔 겉면은 그대로였어. 수첩이 젖었는지 견줘 봐.';}s.testExplanation={key:pair.last.key,before:pair.before.key,part:pair.part};s.inventionExplanations??={};s.inventionExplanations[pair.part]={...s.testExplanation};return '바꾼 부품이 하는 일을 설명했어.';}
    // Runs before app.js complete(): award the stamp on the mission's last page, then let app.js continue.
    case 'complete':{const p=s.page;if(s.screen==='activity'&&p%2&&pageReady(s,p)&&(s.completed[p-1]||singleFieldRecord(s,p)))awardStamp(s,Math.floor(p/2));return false;}
    case 'highlight':s.highlight=Number(id);return '';
    default:return false;
  }
}

export function renderReport(s,u={}){return renderResearchNotebook(s,u);}
