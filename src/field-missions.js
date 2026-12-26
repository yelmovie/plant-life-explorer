import {assetImage} from './asset-catalog.js';
import {icon,plantArt,seasonArt,bagArt} from './art.js';
import {mountGardenHands} from './field-hands-garden.js';
import {createChoiceLock} from './choice-lock.js';
import {FIELD_LEAVES,FIELD_ZONES,FIELD_PLANTS,FIELD_ENV,normalizeFieldEvidence,fieldSteps,fieldMissionReady,fieldBagKey,applyFieldAction,FIELD_BAG_VARIANTS,leafScansLeft,leafCompared,leafCompareSummary,leafDropSeen,leafDropDesk} from './field-missions-state.js';
import {mountFloatHands} from './field-hands-float.js';
import {mountBagHands} from './field-hands-bag.js';
import {mountLens,mountLeafSwipe,LENS_SPOTS,scanLeftText} from './field-hands-leaf.js';
import {mountSeasonHands,timeDial,LINK_HANDLE,LINK_CUT,DIG_TOP,DIG_CELLS} from './field-hands-season.js';
export {normalizeFieldEvidence,fieldMissionReady};
const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const btn=(label,action,id='',cls='')=>`<button type="button" class="btn mission-tool ${cls}" data-action="${action}" data-id="${esc(id)}">${label}</button>`;
const source=(label,item,u,cls='',attrs='')=>`<button type="button" class="mission-tool field-token ${u.selected===item?'selected':''} ${cls}" ${attrs} data-action="field-select" data-id="${esc(item)}" data-field-item="${esc(item)}" aria-pressed="${u.selected===item}" draggable="false">${label}</button>`;
const target=(label,id,cls='',attrs='')=>`<button type="button" class="field-target ${cls}" ${attrs} data-action="field-drop" data-id="${esc(id)}" data-field-drop="${esc(id)}">${label}</button>`;
// 12-26: a wrong picture tag, plant or leaf sort dims the cards and lights one place to look at again: the cloud (rain once more),
// the bed (what its rain did) or the card (its edge, bigger). Looking there opens them. Screen only: nothing saved, nothing counted,
// no wait, and a right first try changes nothing.
const FIELD_LOCK_NOTE='먼저 빛나는 곳을 다시 봐.';
export const fieldLockOf=ui=>{const u=ui?.fieldMission,l=u?.lock;return l?.kit.locked&&l.mission===u.mission&&l.stage===u.stage?l:null;};
const DIM=`aria-disabled="true" data-reason="${FIELD_LOCK_NOTE}"`;
const LOOK_SAY={'field-place-environment':'빛나는 구름을 톡 눌러 비를 다시 내려 봐.','field-place-plant':'땅 위의 빛나는 돋보기를 톡 눌러 빗물이 어떻게 됐는지 다시 봐.','field-sort':'빛나는 카드를 톡 눌러 가장자리를 크게 다시 봐.'};
function lockAfterMiss(u,sem){
 const spot=u.success?'':sem==='field-sort'?u.leafMiss:sem in LOOK_SAY?u.gardenMiss:'';if(!spot)return;
 const look=sem==='field-place-environment'?'field-garden-ground':'field-look',kit=createChoiceLock({pick:['field-select',sem],look:[look]});kit.press(sem,{missed:true});
 u.lock={kit,mission:u.mission,stage:u.stage,spot,look};u.selected='';u.feedback=`${u.feedback} ${LOOK_SAY[sem]}`;
}
function lookAgain(u,arg){
 const [kind,x]=String(arg).split(':');u.success=false;
 if(kind==='leaf'){u.leafLooked=x;return u.feedback='가장자리를 크게 다시 봤어. 이제 알맞은 바구니에 넣어 봐.';}
 const env=FIELD_ENV[x];return u.feedback=env?`${envNames[env]}: ${RAINED[env]}. 이제 식물 카드를 다시 골라 봐.`:'';
}
const envNames={water:'물가',grass:'들판',dry:'건조한 곳'};
const plantNames={hyacinth:'부레옥잠',cherry:'벚나무',aloe:'알로에'};
// Both models copy a water hyacinth leaf stalk: same outside, only the inside differs.
const modelName=id=>id==='air'?'공기 방 모형':'꽉 찬 모형';
const modelInside=id=>id==='air'?'속에 공기 방이 여러 개':'속을 흙으로 꽉 채웠어';
const stages=[['여섯 곳 관찰하고 두 잎 비교','톱니 기준으로 나누기'],['살아 있는 부분 잇기','나무 시간 잇기','풀 시간 잇기'],['결과 예상하기','같은 수조에서 시험','관찰 결과 연결하기'],['비 내리고 그림표 붙이기','알맞은 땅에 심기','정원에 비 내리기'],['예상하고 첫 비','세 가방에 비 내리기']];
const objectives=[['세 잎의 가운데와 가장자리 여섯 곳을 돋보기로 살펴본 다음, 기준을 골라 두 잎을 비교해 봐.','표본 카드를 톱니가 있는 잎과 없는 잎으로 나눠 봐. 바구니를 눌러도 돼.'],['겨울에 살아 있는 부분을 다음 봄의 같은 부분에 이어 줘.','시간 다이얼을 돌려 같은 벚나무가 겨울을 지나 다시 자라는 모습을 지켜봐.','땅속 카메라로 씀바귀 뿌리를 보고, 봄에 새싹이 땅 위로 올라온 곳을 찾아 줘.'],['두 모형을 물에 넣으면 어떻게 될지 스위치로 예상해 줘.','두 모형을 같은 수조에 넣어 뜨는 모습을 비교해 봐.','잎자루를 잘라 공기 방을 보고, 떠 있던 모형과 이어 줘.'],['구름을 눌러 비를 내리고, 빗물이 어떻게 됐는지 그림표를 땅마다 붙여 줘.','세 식물을 각각 잘 살 수 있는 땅으로 옮겨 심어 줘.','정원에 비를 내려 세 식물이 잘 자라는지 확인해 봐.'],['구름을 눌러 보통 가방에 비를 내려 봐.','가방 카드를 톡 눌러 세 가방에 비를 내려 봐.']];

function leafPicture(id){
 return assetImage('field_leaf_'+id,'field-leaf-picture leaf-'+id,true);
}
const edgeNote=p=>p.edgeSeen;
function lensClue(p,kind,found,fresh){const text=kind==='shape'?`모양 · ${p.shape}`:`가장자리 · ${edgeNote(p)}`;return `<span class="lens-clue ${found?'found':''} ${fresh?'just-found':''}" data-clue="${p.id}:${kind}" data-text="✓ ${text}">${found?'✓ '+text:`? ${kind==='shape'?'잎 모양':'가장자리'}`}</span>`;}
const sortLabel=answer=>answer==='yes'?'톱니가 있어':'톱니가 없어';
// The drawer fills one notch per look (six in all) and slides open on the last one.
function clueDrawer(e,u){
 const n=6-leafScansLeft(e).length,all=n===6,opening=all&&!!u.lastFound&&!u.drawerOpened;if(all)u.drawerOpened=true;
 return `<span class="clue-drawer ${all?'open':''} ${opening?'opening':''}" data-clue-gauge="${n}" role="status" aria-label="관찰 ${n}/6"><span class="drawer-pop" aria-hidden="true">${FIELD_LEAVES.map(p=>leafPicture(p.id)).join('')}</span><span class="drawer-box" aria-hidden="true"><i></i></span><span class="drawer-meter" aria-hidden="true"><b>관찰 ${n}/6</b><span class="clue-bar"><i style="width:${n/6*100}%"></i></span></span></span>`;
}
// These buttons are only the keyboard / 버튼으로 조작 path; the spots on the picture are the usual way.
const scanKeys=e=>`<div class="lens-fallback">${FIELD_LEAVES.map(p=>['shape','edge'].map(k=>target(`${e.leaves.scans[p.id].includes(k)?'✓ ':''}${p.name} ${k==='shape'?'잎 가운데 살펴보기':'가장자리 살펴보기'}`,'scan:'+p.id+':'+k,'field-hotspot')).join('')).join('')}</div>`;
// Two tap targets on each leaf picture, named where they are. A spot still to look at pulses, a seen one keeps a check,
// and the one looked at last is marked as 지금 본 곳. mountLens places and sizes them so the two never overlap.
const SPOT_NAME={shape:'가운데',edge:'가장자리'};
const leafSpots=(p,s,u)=>['shape','edge'].map(k=>{const key=p.id+':'+k,found=s.includes(k);return `<button type="button" class="leaf-spot ${found?'found':''} ${u.lastFound===key?'now':''}" data-action="field-drop" data-id="scan:${key}" data-field-drop="scan:${key}" data-spot="${key}" aria-label="${p.name} ${SPOT_NAME[k]} ${found?'다시 보기 · 살펴본 곳':'살펴보기'}"><i aria-hidden="true">${found?'✓':''}</i><span>${SPOT_NAME[k]}</span></button>`;}).join('');
// The closing comparison: the student picks the rule and two leaves, sees them side by side, and says what the rule shows.
const COMPARE={shape:{name:'잎 모양',ask:'두 잎을 나란히 놓았어. <b>가늘고 길쭉한 잎</b>은 몇 장일까?',both:'둘 다 가늘고 길쭉해',one:'한 잎만 가늘고 길쭉해',none:'둘 다 가늘고 길쭉하지 않아'},edge:{name:'가장자리',ask:'두 가장자리를 크게 봤어. <b>톱니가 있는 잎</b>은 몇 장일까?',both:'둘 다 톱니가 있어',one:'한 잎만 톱니가 있어',none:'둘 다 톱니가 없어'}};
function compareView(e){
 const c=e.leaves.compare,done=leafCompared(e),rule=COMPARE[c.rule],pair=c.pair.map(id=>FIELD_LEAVES.find(p=>p.id===id)),ready=!!rule&&pair.length===2,off=done?'disabled':'';
 const hint=!rule?'무엇을 기준으로 비교할까? <b>잎 모양</b>이나 <b>가장자리</b> 중에서 골라 줘.':!ready?`비교할 <b>잎 두 장</b>을 골라 줘.${pair.length?' 한 장 더!':''}`:rule.ask;
 // 가장자리 shows each edge the way the magnifier did (enlarged around the edge spot, size in the CSS); 잎 모양 shows the whole leaves.
 const figure=p=>{const [x,y]=LENS_SPOTS[p.id].edge[0];return `<figure class="compare-fig">${c.rule==='edge'?`<span class="compare-zoom" style="--x:${x};--y:${y}">${leafPicture(p.id)}</span>`:leafPicture(p.id)}<figcaption>${p.name}${done?`<small>✓ ${c.rule==='edge'?p.edgeSeen:p.shape}</small>`:''}</figcaption></figure>`;};
 const pick=(action,id,on,label,cls='')=>`<button type="button" class="compare-chip ${cls} ${on?'on':''}" data-action="${action}" data-id="${id}" aria-pressed="${on}" ${off}>${label}</button>`;
 return `<div class="leaf-compare ${done?'done':''} rule-${c.rule||'none'}" data-leaf-compare><p class="lens-hint season-hint"><span>${hint}</span></p><div class="compare-bar"><div class="compare-group" role="group" aria-label="비교할 기준"><b>기준</b>${['shape','edge'].map(k=>pick('field-compare-rule',k,c.rule===k,COMPARE[k].name)).join('')}</div><div class="compare-group" role="group" aria-label="비교할 잎 두 장"><b>잎 두 장</b>${FIELD_LEAVES.map(p=>pick('field-compare-leaf',p.id,c.pair.includes(p.id),leafPicture(p.id)+`<span>${p.name}</span>`,'compare-leaf')).join('')}</div>${btn('돋보기로 다시 보기','field-compare-close','','compare-back')}</div><div class="compare-stage">${ready?pair.map(figure).join('<span class="compare-vs" aria-hidden="true">↔</span>'):'<p class="compare-empty">기준 하나와 잎 두 장을 고르면 여기에 나란히 보여.</p>'}</div>${done?`<p class="compare-result" role="status">✓ ${rule.name} 기준 · ${leafCompareSummary(c)}</p>`:ready?`<div class="compare-answers" role="group" aria-label="비교한 결과 고르기">${['both','one','none'].map(k=>`<button type="button" class="btn mission-tool compare-answer ${c.answer===k?'missed':''}" data-action="field-compare-answer" data-id="${k}">${rule[k]}</button>`).join('')}</div>`:''}</div>`;
}
function leaves(e,u,stage){
 if(stage===0){
  const left=leafScansLeft(e);if(!left.length&&u.compareOpen)return compareView(e);
  const hint=left.length?'잎마다 <b>가운데</b>와 <b>가장자리</b>를 톡 눌러 봐. 돋보기를 끌어도 돼.':leafCompared(e)?'여섯 곳을 살펴보고 두 잎도 비교했어.':'여섯 곳을 다 봤어! 오른쪽 아래 <b>두 잎 비교하기</b>를 눌러 줘.';
  return `<div class="lens-bench" data-lens-bench><p class="lens-hint"><span>${hint}</span><span class="scan-left" data-scan-left role="status">${scanLeftText(FIELD_LEAVES.map(p=>[p.name,2-e.leaves.scans[p.id].length]))}</span>${clueDrawer(e,u)}</p><div class="field-leaf-tray">${FIELD_LEAVES.map(p=>{const s=e.leaves.scans[p.id];return `<article class="field-specimen"><h3>${p.name}</h3><div class="lens-leaf" data-lens-leaf="${p.id}">${leafPicture(p.id)}${leafSpots(p,s,u)}</div><div class="lens-clues">${['shape','edge'].map(k=>lensClue(p,k,s.includes(k),u.lastFound===p.id+':'+k)).join('')}</div></article>`;}).join('')}</div><div class="field-lens" data-lens aria-hidden="true"><div class="field-lens-glass"><img alt=""></div><span class="field-lens-ring"></span><span class="field-lens-where" data-lens-where></span></div>${scanKeys(e)}</div>`;}
 const thrown=u.leafThrown;u.leafThrown='';
 const lock=lockOf(u),dc=lock?' choice-dim':'',placed=p=>e.leaves.edge[p.id]===(p.edge?'yes':'no'),deck=FIELD_LEAVES.filter(p=>!placed(p));
 // A wrong sort locks the baskets; the card it was about comes to the top and lights up, and pressing it shows its edge bigger.
 if(lock)deck.sort((a,b)=>(b.id===lock.spot)-(a.id===lock.spot));
 // The card shows the edge the lens looked at, enlarged in a circle; no words, so the basket name is not read off the card.
 const card=(p,i)=>{const [x,y]=LENS_SPOTS[p.id].edge[0];const lit=i===0&&!!lock,look=lit?`role="button" tabindex="0" data-action="field-look" data-id="leaf:${p.id}" aria-label="${p.name} 가장자리 크게 다시 보기"`:'aria-hidden="true"';
  return `<div class="swipe-card ${i===0&&thrown===p.id?'bounced':''} ${lit?'look-here':''} ${u.leafLooked===p.id?'looked':''}" ${i===0?'data-swipe-top':''} data-swipe-card="${p.id}" style="--i:${i}" ${look}>${leafPicture(p.id)}<span class="compare-zoom card-zoom" style="--x:${x};--y:${y}">${leafPicture(p.id)}</span><strong>${p.name}</strong></div>`;};
 const bin=answer=>`<div class="swipe-bin bin-${answer}${dc}" data-swipe-bin="${answer}"><span class="swipe-bin-heading"><span class="swipe-arrow" aria-hidden="true"></span><strong>${sortLabel(answer)}</strong></span><span class="swipe-bin-leaves">${FIELD_LEAVES.filter(p=>placed(p)&&e.leaves.edge[p.id]===answer).map(p=>`<span class="${thrown===p.id?'fresh':''}">${leafPicture(p.id)}${p.name}</span>`).join('')}</span></div>`;
 const instruction=u.keys?'아래에서 <b>아직 나누지 않은 잎</b>을 고른 다음, 알맞은 <b>분류 버튼</b>을 눌러 봐.':'카드를 <b>왼쪽이나 오른쪽</b>으로 튕기거나, 넣을 바구니를 <b>톡</b> 눌러 봐.';
 return `<p class="lens-hint season-hint"><span>${deck.length?instruction:'톱니를 기준으로 나눴어. 이제 다른 잎들과 만나 보자.'}</span></p><div class="swipe-sort axis-x ${deck.length?'':'has-results'}" data-swipe-sort="edge" data-axis="x" ${lock?'data-swipe-locked':''}>${bin('yes')}<div class="swipe-deck">${deck.length?deck.map(card).reverse().join('')+`<span class="swipe-count">남은 표본 <b>${deck.length}</b>장</span><span class="swipe-tip" aria-hidden="true">조금 더 빠르게 휙!</span>`:'<div class="swipe-done"><strong>세 표본을 모두 나눴어!</strong></div>'}</div>${bin('no')}</div><div class="lens-fallback">${lock?`<button type="button" class="mission-tool look-here" data-action="field-look" data-id="leaf:${lock.spot}">${FIELD_LEAVES.find(p=>p.id===lock.spot)?.name} 가장자리 크게 다시 보기</button>`:''}${deck.map(p=>source(p.name,'leaf:'+p.id,u,'field-leaf-token'+dc,lock?DIM:'')).join('')}${deck.length?['yes','no'].map(answer=>target(sortLabel(answer),`sort:edge:${answer}`,'field-sort-bin'+dc,lock?DIM:'')).join(''):''}</div>`;
}
function seasons(e,u,stage){
 if(stage===0&&!['tree','herb'].every(k=>e.seasons.predictions[k]))return `<div class="field-season-predictions"><p class="direct-hint">도움 없는 첫 예상 · 겨울에 잎이 보이지 않으면 땅속은 어떨까?</p>${['tree','herb'].map(k=>`<section><h3>${k==='tree'?'벚나무':'씀바귀'}</h3><div class="field-predict-picture">${seasonArt(k==='tree'?'cherry':'sowthistle',3,false)}</div>${e.seasons.predictions[k]?'<p>처음 예상을 보관했어.</p>':btn('뿌리가 남아 있을 것 같아','field-season-predict',k+':roots')+btn('아무것도 없을 것 같아','field-season-predict',k+':none')}</section>`).join('')}</div>`;
 if(stage===0)return `<p class="lens-hint season-hint"><span>${u.keys?'아래의 <b>잇기 버튼</b>으로 겨울에 살아 있는 부분과 다음 봄의 같은 부분을 이어 줘.':'겨울 그림의 <b>흙을 문질러</b> 봐. 빛나는 점이 나오면 <b>다음 봄 그림</b>의 같은 부분으로 끌어 줘.'}</span></p><div class="field-season-pairs">${['tree','herb'].map(kind=>{const plant=kind==='tree'?'cherry':'sowthistle',linked=e.seasons.links[kind],dug=linked||u.dug?.[kind],[hx,hy]=LINK_HANDLE[kind],right=linked===(kind==='tree'?'trunk':'root'),awaiting=dug&&!right;return `<article class="field-season-pair ${awaiting?'awaiting':''}" data-season-pair="${kind}"><h3>${kind==='tree'?'벚나무':'씀바귀'}</h3><div class="field-season-images"><div><div class="season-dig" data-dig="${kind}">${seasonArt(plant,3,true)}${dug?`<span class="link-handle ${linked?'linked':''}" data-link-handle="${kind}" style="left:${hx*100}%;top:${hy*100}%"></span>`:`<div class="dig-cover" style="top:${DIG_TOP*100}%">${'<i></i>'.repeat(DIG_CELLS)}</div>`}</div><p class="season-cap">겨울</p></div><div><div class="link-target" data-link-target="${kind}" style="--cut:${LINK_CUT[kind]*100}%">${seasonArt(plant,0,true)}<span class="link-zone upper ${linked==='leaf'?'picked':''}">새로 나온 잎</span><span class="link-zone lower ${linked&&linked!=='leaf'?'picked':''}">${kind==='tree'?'같은 줄기와 뿌리':'살아 있던 뿌리'}</span></div><p class="season-cap">다음 봄</p></div></div><svg class="link-line" aria-hidden="true"><line/></svg>${awaiting?'<span class="link-ghost" aria-hidden="true"></span>':''}<div class="lens-fallback">${(kind==='tree'?['trunk','leaf']:['root','leaf']).map(part=>target(`${part==='trunk'?'같은 줄기와 뿌리':part==='root'?'살아 있던 뿌리':'새로 나온 잎'}에 잇기`,`link:${kind}:${part}`)).join('')}</div></article>`;}).join('')}</div>`;
 const kind=stage===1?'tree':'herb';
 // Keyboard path: one full turn of the hand, then evidence buttons for where it regrew.
 const keys=btn('바늘 한 바퀴 돌리기','field-season-turn',kind)+btn('겨울눈에서 새잎과 꽃이 나왔어','field-season-clue',kind+':branches')+btn('뿌리가 살아 있어 땅 위로 새싹이 났어','field-season-clue',kind+':rootbud')+btn('꽃 색깔만 같아','field-season-clue',kind+':color');
 return timeDial(e,u,kind,keys);
}
function modelArt(id){return assetImage(id==='air'?'float_model_air':'float_model_solid','field-float-model',true);}
const recName={float:'수면',sink:'바닥'};
// Hands-on stage 1: the palm shows how heavy each model is; push its switch up (float) or down (sink).
function heftCard(id,f){
 const pred=f.predictions[id];
 const label=r=>`<span class="sw-label ${r}" data-heft-pick="${r}">${r==='float'?'뜰 것 같아':'가라앉을 것 같아'}</span>`;
 return `<div class="float-heft lifted" data-heft="${id}" ${pred?'data-done="1"':''}><div class="heft-palm" role="img" aria-label="${modelName(id)}을 든 손바닥"><span class="heft-model">${modelArt(id)}</span><span class="heft-hand" aria-hidden="true">${assetImage('heft_palm','',true).replace(/alt="[^"]*"/,'alt=""')}</span></div><div class="heft-side"><strong>${modelName(id)}</strong><small class="heft-inside">${modelInside(id)}</small><span class="heft-meter" aria-hidden="true"><i style="--w:${id==='air'?.32:.92}"></i></span><span class="heft-word">${pred?'처음 예상을 보관했어':id==='air'?'들어 보면 가뿐해':'들어 보면 묵직해'}</span></div><div class="heft-switch ${pred?'set-'+pred:''}" data-heft-switch>${label('float')}<span class="sw-track"><b class="sw-knob" aria-hidden="true"></b></span>${label('sink')}</div></div>`;
}
function floatTank(f,u,stage,extra=''){
 const tag=id=>stage!==2?'':f.reason===id?'<span class="float-tag">공기 방 ✓</span>':`<span class="float-tag rec">${recName[f.observed[id]]}</span>`;
 return `<div class="float-tank" data-float-tank role="group" aria-label="같은 물이 담긴 수조">${f.tested.map(id=>`<div class="float-model in-tank rest-${id}" data-tank-model="${id}" style="--x:${u.floatX?.[id]??(id==='air'?.32:.68)}" role="img" aria-label="${modelName(id)}: ${id==='air'?'수면에 떠 있어':'수조 바닥에 있어'}">${modelArt(id)}${tag(id)}</div>`).join('')}${extra}<span class="float-say" aria-live="polite"></span><span class="float-tank-label">같은 물 수조</span></div>`;
}
const PETIOLE_ROOMS=[[.735,.34],[.69,.43],[.6,.425],[.57,.57],[.66,.51],[.476,.585],[.465,.69]];
function petiole(phase){
 const open=phase!=='cut';
 return `<div class="float-petiole"><div class="petiole-cut ${open?'open':''}" data-petiole="${phase}">${assetImage('hyacinth_petiole_cutaway','petiole-in',true)}${assetImage('hyacinth_petiole_whole','petiole-skin',true).replace(/alt="[^"]*"/,'alt=""')}<svg class="cut-trail" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><polyline points=""/></svg>${PETIOLE_ROOMS.map(([x,y],i)=>`<span class="air-room" data-air-room="${i}" style="left:${x*100}%;top:${y*100}%" aria-hidden="true"></span>`).join('')}</div><p class="petiole-count" aria-live="polite">${open?'공기 방이 가득해! 톡 누르면 뽀글':'부레옥잠 잎자루'}</p></div>`;
}
// The cut opens the air rooms and lets their bubbles out by itself, then the floating model is linked.
const floatPhase=(f,u)=>f.reason?'done':u.floatCut?'reason':'cut';
const FLOAT_HINT={cut:'잎자루를 손가락으로 <b>쓱 그어</b> 잘라 봐. 양쪽 끝을 차례로 눌러도 돼.',reason:'잎자루 속과 닮은 모형은 어느 쪽일까? 수조에서 그 모형을 <b>톡</b> 눌러 줘.',done:'잎자루의 공기 방과 떠 있던 모형을 연결했어!'};
function floatLab(e,u,stage){
 const f=e.float;
 const hint=html=>`<p class="lens-hint season-hint float-hint"><span>${html}</span></p>`;
 const keys=(...items)=>`<div class="lens-fallback">${items.join('')}</div>`;
 if(stage===0)return `<div class="float-origin">${assetImage('hyacinth_petiole_cutaway','float-origin-pic',true)}<p><b>부레옥잠 잎자루</b>를 본뜬 모형 · 겉은 같고 <b>속만 달라</b></p></div>${hint(u.keys?'아래에서 <b>모형 버튼</b>을 고른 다음 <b>예상 버튼</b>을 눌러 줘.':'스위치를 <b>위·아래로 밀어</b> 예상을 남겨 봐.')}<div class="float-lab predict">${['air','solid'].map(id=>heftCard(id,f)).join('')}</div>${keys(...['air','solid'].filter(id=>!f.predictions[id]).map(id=>source(modelName(id),'model:'+id,u)),...['float','sink'].map(r=>target(r==='float'?'물 위에 뜰 것 같아':'물속으로 내려갈 것 같아',`predict:${r}`)))}`;
 if(stage===1)return `${hint(u.keys?'아래에서 <b>모형 버튼</b>을 고르고 <b>수조에 넣기</b>를 눌러 비교해 봐.':'두 모형을 <b>톡</b> 눌러 수조에 넣어 봐. 물속에서 꾹 눌러 봐도 돼.')}<div class="float-lab test"><div class="float-bench">${['air','solid'].filter(id=>!f.tested.includes(id)).map(id=>`<div class="float-model on-bench" data-float-item="${id}" data-ready="${!!f.predictions[id]}">${modelArt(id)}<span>${modelName(id)}</span></div>`).join('')||'<p class="float-empty">두 모형을 모두 시험했어. 다시 꾹 눌러 봐도 돼.</p>'}</div>${floatTank(f,u,stage,'<span class="float-press" data-press-gauge aria-hidden="true"><i></i><b>손가락 힘</b></span>')}</div>${keys(...['air','solid'].filter(id=>!f.tested.includes(id)).map(id=>source(modelName(id),'model:'+id,u)),target('수조에 넣기','tank'))}`;
 const phase=floatPhase(f,u);
 // The button path also opens the stalk first, so the air rooms are seen before a model is linked.
 return `${hint(u.keys&&phase==='cut'?'아래의 <b>잎자루 잘라 열기</b> 버튼을 눌러 공기 방을 살펴봐.':u.keys&&phase==='reason'?'두 모형이 물에서 보인 모습을 다시 봐. 아래의 까닭 카드와 비교해 붙일 곳을 골라 줘.':FLOAT_HINT[phase])}<div class="float-lab record" data-phase="${phase}">${floatTank(f,u,stage)}${petiole(phase)}</div>${phase==='cut'?keys(btn('잎자루 잘라 열기','field-cut')):keys(source('안에 공기가 차지하는 공간','reason:air-space',u),...['air','solid'].map(m=>target(`${f.reason===m?'✓ ':''}공기 공간 카드를 ${modelName(m)}에 붙이기`,`reason:${m}`)))}`;
}
// Mission 4: a cloud tap shows how rain behaves on three bare beds; the student sticks a picture tag (pooled, soaked in,
// ran off) on each bed and the ground names show once all three are on; plant cards go onto the matching ground
// (a wrong bed shakes the card back); one more cloud tap rains on the finished garden.
const BED={pond:'움푹 파인 낮은 땅',meadow:'평평한 흙땅',ridge:'높고 비탈진 땅'};
const BED_PICTURE={pond:['garden_bed_hollow','garden_bed_hollow_pool'],meadow:['garden_bed_flat','garden_bed_flat_soaked'],ridge:['garden_bed_slope','garden_bed_slope_runoff']};
const RAINED={water:'빗물이 고여 있어',grass:'빗물이 흙에 스며들었어',dry:'빗물이 흘러가 말라 있어'};
const TAG={water:['garden_tag_pool','고였어'],grass:['garden_tag_soak','스며들었어'],dry:['garden_tag_runoff','흘러갔어']};
const tagArt=env=>`${assetImage(TAG[env][0],'garden-tag-picture',true)}<span>${TAG[env][1]}</span>`;
const gardenHint=['구름을 <b>톡</b> 눌러 비를 내려 봐. 빗물이 어디에 <b>고이고</b>, <b>스며들고</b>, <b>흘러가는지</b> 살펴봐.','식물 카드를 알맞은 땅으로 <b>끌어다 놓아</b> 봐. 카드를 톡, 땅을 톡 눌러도 돼.','구름을 <b>톡</b> 눌러 정원에 비를 내려 봐. 세 식물이 잘 자랄까?'];
// The cards never line up with the beds (left to right), even after one is placed: the remaining ones, kept in bed order, turn by one
// (tags back, plants forward), so filling the first bed with the first card never works and the two rows differ.
const offOrder=(list,back)=>list.length<2?list:back?[list.at(-1),...list.slice(0,-1)]:[...list.slice(1),list[0]];
function garden(e,u,stage){
 const g=e.garden,[grounded,,rained]=fieldSteps(e,3),missed=u.gardenMiss,done=stage===0?grounded:rained,lock=lockOf(u),dim=lock?DIM:'',dc=lock?' choice-dim':'';u.gardenMiss='';
 // Stage 0 after a rain: the beds keep how the water behaved and take picture tags; their names show once all three are on.
 const tagging=stage===0&&!grounded&&(!!u.gardenRainN||FIELD_ZONES.some(z=>g.environments[z]));
 const cloud=stage===1?'':`<button type="button" class="garden-cloud-btn${lock?.look==='field-garden-ground'?' look-here':''}" data-action="${stage===0?'field-garden-ground':'field-garden-rain'}" ${done?'aria-disabled="true" data-reason="벌써 비를 내렸어."':''}><span class="garden-cloud-art" aria-hidden="true"></span><b>${done?'비가 내렸어':tagging?'구름 톡! 다시 비 내리기':stage===0?'구름 톡! 비 내리기':'구름 톡! 정원에 비 내리기'}</b></button>`;
 const placedEnv=new Set(Object.values(g.environments));
 const cards=stage===1?`<div class="garden-cards">${offOrder(Object.entries(plantNames).filter(([id])=>!g.plants[id])).map(([id,n])=>source(`${plantArt(id)}<span>${n}</span>`,'plant:'+id,u,'garden-card'+dc,dim)).join('')||'<p class="garden-done">세 식물을 모두 심었어!</p>'}</div>`
  :tagging?`<div class="garden-cards garden-tags">${offOrder(['water','grass','dry'].filter(env=>!placedEnv.has(env)),true).map(env=>source(tagArt(env),'environment:'+env,u,'garden-card garden-tag'+dc,dim)).join('')}</div>`:'';
 const zones=FIELD_ZONES.map(z=>{const env=g.environments[z],p=Object.keys(FIELD_PLANTS).find(p=>g.plants[p]===z),named=!!env&&grounded;
  // Each bed reads as its shape before its name (hollow, flat, slope); after a rain it keeps what the water did (pooled, soaked in, ran off), fading in during the rain.
  const wet=stage===0&&(!!u.gardenRainN||tagging),[dry,after]=BED_PICTURE[z],bed=!named?assetImage(dry,'zone-bed-picture',true)+(wet?assetImage(after,'zone-bed-picture bed-trace',true):''):'';
  const ground=named?assetImage('habitat_'+env,'zone-ground-picture',true):bed;
  const label=named?`<strong>${envNames[env]}</strong><small class="field-zone-name">${RAINED[env]}</small>`:`<strong>${BED[z]}</strong>${env?`<span class="zone-tag">${tagArt(env)}</span>`:`<small class="field-zone-name">${tagging?'그림표를 붙여 줘':'비를 기다리는 땅'}</small>`}`;
  const inner=`<i class="zone-state" data-zone="${z}" data-env="${env||''}" data-plant="${p||''}" hidden></i><span class="zone-ground" aria-hidden="true">${ground}</span><span class="zone-water" aria-hidden="true"></span>${label}${p?plantArt(p)+`<span>${plantNames[p]}</span>`:stage===1?'<span class="field-plant-space">여기에 심기</span>':''}`;
  const cls=`field-garden-zone zone-${z} ${named?'has-env':'bare'} ${tagging?'after-rain':''} ${rained?'rained':''} ${missed===z?'missed':''}`;
  // The bed a plant was wrongly put on stays a picture (planting there again opens nothing); its magnifier reads again what its rain did.
  if(stage===1&&lock?.spot===z)return `<div class="${cls} look-card"><button type="button" class="look-badge look-here" data-action="field-look" data-id="bed:${z}" aria-label="${named?envNames[env]:BED[z]} 다시 보기">${icon('zoom',26)}</button>${inner}</div>`;
  return stage===1?target(inner,'plant:'+z,cls):tagging&&!env?target(inner,'environment:'+z,cls):`<div class="${cls}">${inner}</div>`;}).join('');
 const tip=u.keys&&stage===1?'식물 카드의 <b>버튼</b>을 고른 다음 알맞은 <b>땅 버튼</b>을 눌러 심어 줘.':tagging?(u.keys?'그림표 <b>버튼</b>을 고른 다음 그 모습이었던 <b>땅 버튼</b>을 눌러 줘.':'빗물이 어떻게 됐는지 <b>그림표</b>를 그 땅에 <b>끌어다 놓아</b> 봐. 톡, 톡 눌러도 돼.'):gardenHint[stage];
 return `<p class="lens-hint season-hint" data-garden-tip><span>${tip}</span></p>${cloud}${cards}<div class="garden-field stage-${stage}" data-garden-field data-stage="${stage}" data-rained="${rained}" data-rain-n="${u.gardenRainN||0}"><div class="field-restoration">${zones}</div></div>`;
}
function trialCard(t,label,changed='',attrs=''){
 const rows=[['surface',`① ${t.surface==='lotus'?'연잎 겉면':'보통 천'}`,t.rolls?'물방울 굴러감':'물방울 남음',t.rolls],['cover',`② 입구 ${t.cover==='flap'?'닫힘':'열림'}`,t.notebookDry?'공책 마름':'공책 젖음',t.notebookDry]];
 return `<article class="field-trial-card" ${attrs}><h4>${label}</h4><p class="trial-rain" aria-label="같은 비 10방울">${'<i></i>'.repeat(10)}<span aria-hidden="true">같은 비 10방울</span></p><ul class="trial-body">${rows.map(([p,a,r,ok])=>`<li class="${changed===p?'changed':''} ${ok?'dry':'wet'}"><span>${a}</span><b>${r}</b></li>`).join('')}</ul></article>`;
}
const bagHint=html=>`<p class="lens-hint bag-hint"><span>${html}</span></p>`;
// Mission 5: rain on the plain bag, then on lotus only, cover only and both (one change per rain), then say what kept the notebook dry.
const trialName=t=>({'plain:open':'처음 가방','lotus:open':'연잎 겉면만','plain:flap':'덮개만','lotus:flap':'연잎 겉면 + 덮개'})[`${t.surface}:${t.cover}`];
function trials(b,fresh,n=3){
 if(!b.tests.length)return '';
 return `<div class="field-trials">${b.tests.slice(-n).map((t,i,a)=>{const prev=i?a[i-1]:null,changed=prev?['surface','cover'].find(k=>prev[k]!==t[k]):'';return trialCard(t,trialName(t),changed,i===a.length-1&&fresh?'data-fresh':'');}).join('')}</div>`;
}
function rainStage(b,ready,say){return `<div class="bag-stage with-sky" data-bag-stage data-rain="${ready?'go':'skip'}"><span class="bag-cloud" data-bag-cloud aria-hidden="true"><b>비 내리기!</b></span><span class="rain-count" data-rain-count aria-hidden="true"></span><div class="bag-canvas" data-bag-canvas>${bagArt(b.design)}</div><p class="bag-say" data-bag-say aria-live="polite">${say}</p></div>`;}
function invention(e,u,stage){
 const b=e.bag,last=b.tests.at(-1),untested=last?.key!==fieldBagKey(b.design),fresh=!!u.bagLast&&u.bagLast!==(last?.key||'')+b.tests.length;u.bagLast=(last?.key||'')+b.tests.length;
 if(stage===0&&!b.prediction)return `<div class="field-bag-predict bag-desk"><div class="field-predict-picture">${bagArt({surface:'plain',cover:'open'})}</div><div class="bag-desk-prompt"><p class="field-request">비가 오면 리피의 공책이 젖어! 무엇을 바꾸면 될까?</p><div class="field-predict-choices" role="group" aria-label="가방을 어떻게 바꿀지 예상하기">${btn('연잎 겉면만 바꾸면 돼','field-bag-predict','surface')}${btn('입구로 오는 비도 막아야 해','field-bag-predict','cover')}</div></div></div>`;
 const rainBtn=`<div class="lens-fallback">${btn(icon('drop')+' 비 내리기','field-bag-test','','')}</div>`;
 if(stage===0)return `<div class="bag-bench rain-bench bag-desk">${bagHint(last?'처음 가방은 공책이 젖었어. 이제 다른 가방 세 개에 비를 내려 보자!':u.keys?'아래의 <b>비 내리기</b> 버튼으로 보통 가방을 시험해 봐.':'구름을 <b>톡</b> 눌러 보통 가방에 비를 내려 봐.')}${rainStage(b,!last,last?'공책이 젖었어…':'')}<div class="bag-results">${trials(b,fresh)}</div>${rainBtn}</div>`;
 // Step 2: three ready-made bags. One tap puts a bag on the stand and rains on it; its card keeps the result.
 // Step 2 starts at the drop desk: plain cloth on the left (before), the lotus leaf on the right (after).
 if(stage===1&&leafDropDesk(e,u)){
  const d=u.leafDrop||{},spot=(id,img,name,result)=>target(`${assetImage(img,'',true)}<b>${name}</b><small>${d[id]?result:'여기에 톡!'}</small>${d[id]?'<i class="drop-bead" aria-hidden="true"></i>':''}`,'surface:'+id,`leaf-drop-spot drop-${id} ${d[id]?'seen':''}`);
  return `<div class="bag-bench leaf-drop-bench bag-desk">${bagHint(leafDropSeen(e,u)?'두 물방울이 어떻게 달랐는지 살펴보고 <b>가방 고르러 가기</b>를 눌러 봐.':u.keys?'<b>물방울</b> 버튼을 고른 다음 <b>보통 천</b>이나 <b>연잎</b> 버튼을 눌러 줘.':'물방울을 끌어 보통 천과 연잎 위에 떨어뜨려 봐. 무엇이 다를까?')}<div class="leaf-drop-row">${spot('cloth','cloth_swatch','보통 천','스며들었어')}${source('<i class="drop-bead" aria-hidden="true"></i><span>물방울</span>','drop:water',u,'leaf-drop-token')}${spot('lotus','lotus_leaf_whole','연잎','또르르 굴러갔어')}</div>${leafDropSeen(e,u)?'<button type="button" class="btn mission-tool leaf-drop-go" data-action="field-leaf-drop" data-id="go">가방 고르러 가기</button>':''}</div>`;
 }
 if(stage===1){
  const both=fieldSteps(e,4)[1],auto=!!u.bagAutoRain&&untested,left=FIELD_BAG_VARIANTS.filter(k=>!b.tests.some(t=>t.key===k)).length;
  const hint=both?'세 가방을 다 시험했어! 이제 네 가방의 결과를 나란히 볼 수 있어.':auto?'같은 비 10방울이 내려. 공책이 어떻게 될까?':untested?'구름을 <b>톡</b> 눌러 이 가방에 비를 내려 봐.':`가방 카드를 <b>톡</b> 누르면 그 가방에 비가 내려. 남은 가방 <b>${left}개</b>`;
  const cards=FIELD_BAG_VARIANTS.map(k=>{const [surface,cover]=k.split(':'),t=b.tests.findLast(x=>x.key===k),on=fieldBagKey(b.design)===k;
   return `<button type="button" class="bag-pick ${on?'on':''} ${t?(t.notebookDry?'dry':'wet'):'todo'}" data-action="field-bag-try" data-id="${k}" aria-pressed="${on}">${bagArt({surface,cover})}<strong>${trialName({surface,cover})}</strong><small>${t?(t.notebookDry?icon('check',14)+' 공책 뽀송':'공책 젖음'):'톡! 비 내리기'}</small></button>`;}).join('');
  return `<div class="bag-bench rain-bench pick-bench bag-desk">${bagHint(hint)}${rainStage(b,untested,auto?'비가 내려!':both?'세 가방을 다 시험했어!':'')}<div class="bag-results"><div class="bag-picks" role="group" aria-label="시험할 가방">${cards}</div></div>${untested&&!auto?rainBtn:''}</div>`;
 }

}
export const fieldStageLabels=m=>stages[m]||[];
const DEFAULT_FEEDBACK='표본을 눌러 살펴봐.';
const BUTTON_FEEDBACK='버튼으로 해 보자. 아래에서 표본이나 도구를 고른 다음, 원하는 곳의 버튼을 눌러 줘.';
// A first-guess screen comes before the step's main task; the objective names only what is on screen.
const objective=(e,m,stage,u)=>stage===0&&m===1&&!['tree','herb'].every(k=>e.seasons.predictions[k])?'먼저 예상 · 겨울에 잎이 보이지 않을 때 땅속은 어떨지 두 식물마다 골라 줘.'
 :stage===0&&m===4&&!e.bag.prediction?'먼저 예상 · 비가 와도 공책이 젖지 않으려면 무엇을 바꿔야 할지 골라 줘.'
 :stage===1&&m===4&&leafDropDesk(e,u)?(leafDropSeen(e,u)?'두 물방울을 다 봤으면 가방을 고르러 가자.':'물방울을 보통 천과 연잎 위에 떨어뜨려 봐.'):objectives[m][stage];
const stageOf=(u,mission)=>Number.isInteger(u?.stage)&&u.stage>=0&&u.stage<stages[mission].length?u.stage:0;
// The first field step still to do (any order), so the screen can point the student at it.
export function fieldTodo(state,ui,page=state.page){
 const mission=Math.floor(page/2);if(mission<0||mission>4)return null;
 const done=fieldSteps(normalizeFieldEvidence(state.fieldEvidence),mission),i=done.findIndex(v=>!v);
 return i<0?null:{i,label:stages[mission][i],currentDone:!!done[stageOf(ui.fieldMission,mission)]};
}
// 다음 도전 sits outside the scrolling workspace, pinned to the main panel's bottom-right corner on every stage.
export function fieldNextButton(state,ui,page=state.page){
 const t=fieldTodo(state,ui,page),m=Math.floor(page/2),u=ui.fieldMission;
 // With all six looks in, the comparison opens from the same corner 다음 도전 uses.
 if(t&&!t.currentDone)return m===0&&stageOf(u,0)===0&&!u?.compareOpen&&!leafScansLeft(normalizeFieldEvidence(state.fieldEvidence)).length?btn('두 잎 비교하기 '+icon('arrow',18),'field-compare-open','','primary objective-next'):'';
 if(!t?.currentDone)return '';
 return btn((t.i===stageOf(ui.fieldMission,Math.floor(page/2))+1?'다음 도전 ':`${t.i+1}번 임무로 가기 `)+icon('arrow',18),'field-stage',String(t.i),'primary objective-next');
}
export function renderFieldMission(state,ui,page=state.page){
 const mission=Math.floor(page/2);if(mission<0||mission>4)return '';
 const e=normalizeFieldEvidence(state.fieldEvidence),u=ui.fieldMission??={},done=fieldSteps(e,mission);
 if(u.mission!==mission){u.mission=mission;u.stage=Math.max(0,done.findIndex(v=>!v));u.selected='';u.feedback='';u.compareOpen=false;}
 const stage=stageOf(u,mission);
 if(u.keys===undefined)u.keys=!!ui.keysMode;
 const views=[leaves,seasons,floatLab,garden,invention];
 return `<section class="field-mission mission-${mission} ${u.keys?'keys-on':''}" aria-label="리피와 현장 탐구"><div class="mission-workspace">${views[mission](e,u,stage)}</div></section>`;
}
// Why the field's save button (발견을 연구 노트에 담기) is still locked, in words shown beside it. Leaf drawer only.
export function fieldLockReason(state,page=state.page){
 if(Math.floor(page/2)!==0)return '';
 const e=normalizeFieldEvidence(state.fieldEvidence),[looked,sorted]=fieldSteps(e,0),left=leafScansLeft(e).length;
 return sorted?'':looked?'톱니 기준 나누기가 남았어':left?`관찰 ${left}곳이 남았어`:'두 잎 비교가 남았어';
}
// The step list and Leafy's reply live in the activity's left "오늘의 연구" panel.
export function renderFieldSteps(state,ui,page=state.page){
 const mission=Math.floor(page/2);if(mission<0||mission>4)return '';
 const e=normalizeFieldEvidence(state.fieldEvidence),done=fieldSteps(e,mission),u=ui.fieldMission??{},stage=stageOf(u,mission);
 // The select-then-place (.lens-fallback) buttons for touch users are switched on here.
 const keysBtn=`<button type="button" class="btn mission-tool objective-keys" data-action="field-keys" aria-pressed="${!!u.keys}">${u.keys?'버튼 접기':'버튼 보이기'}</button>`;
 return `<div class="mission-journey today-steps">${stages[mission].map((label,i)=>`<button class="mission-step ${i===stage?'active':''} ${done[i]?'done':''} ${done[stage]&&i===done.findIndex(v=>!v)?'next-up':''}" data-action="field-stage" data-id="${i}" ${i===stage?'aria-current="step"':''}><b>${done[i]?icon('check',16):i+1}</b><span>${label}</span></button>`).join('')}</div><p class="field-objective sr-only">${objective(e,mission,stage,u)}</p><div class="field-step-tools">${mission===0&&stage===0?'':keysBtn}</div>`;
}
// The 버튼으로 조작 switch is in 설정 (2026-11-18); the footer keeps only the objective for screen readers.
export function fieldObjective(state,ui,page=state.page){
 const mission=Math.floor(page/2);if(mission<0||mission>4)return '';
 const e=normalizeFieldEvidence(state.fieldEvidence),u=ui.fieldMission??{},stage=stageOf(u,mission);
 return `<p class="field-objective sr-only">${objective(e,mission,stage,u)}</p>`;
}
export const fieldFeedback=ui=>({text:ui.fieldMission?.feedback||(ui.fieldMission?.keys?BUTTON_FEEDBACK:DEFAULT_FEEDBACK),success:!!ui.fieldMission?.success});

function dropAction(item,targetId){
 const [kind,a,b]=String(item).split(':'),[zone,x,y]=String(targetId).split(':');
 if(zone==='scan'&&kind==='lens')return ['field-scan',`${x}:${y}`];
 if(zone==='sort'&&kind==='leaf')return ['field-sort',`${x}:${a}:${y}`];
 if(zone==='link'&&kind==='season'&&a===x)return ['field-season-link',`${x}:${y}`];
 if(zone==='order'&&kind==='frame'&&a===x)return ['field-order',`${x}:${b}:${y}`];
 if(zone==='predict'&&kind==='model')return ['field-predict',`${a}:${x}`];
 if(zone==='tank'&&kind==='model')return ['field-test-model',a];
 if(zone==='reason'&&kind==='reason')return ['field-model-reason',x];
 if(zone==='environment'&&kind==='environment')return ['field-place-environment',`${a}:${x}`];
 if(zone==='plant'&&kind==='plant')return ['field-place-plant',`${a}:${x}`];
 if(zone==='surface'&&kind==='drop')return ['field-leaf-drop',x];
 return null;
}
export function fieldMissionAction(state,ui,action,id=''){
 if(action==='field-cancel'){if(ui.fieldMission)ui.fieldMission.selected='';return '';}
 if(action==='field-keys'){const u=ui.fieldMission??={};u.keys=!u.keys;u.feedback='';u.success=false;u.selected='';return '';}
 if(action==='field-compare-open'||action==='field-compare-close'){const u=ui.fieldMission??={};u.compareOpen=action==='field-compare-open';u.feedback='';u.success=false;return '';}
 if(action==='field-cut'){(ui.fieldMission??={}).floatCut=true;return '';}
 // Pushing the floating model under is optional play; it is remembered only so 자동 진행 shows it once.
 if(action==='field-push'){(ui.fieldMission??={}).floatPushed=true;return '';}
 if(action==='field-dig'){(ui.fieldMission??={}).dug={...ui.fieldMission.dug,[id]:true};return '';}
 let sem=action,arg=id;
 const u=ui.fieldMission??={},lock=fieldLockOf(ui);
 if(action==='field-drop'||action==='field-place'){
  const [picked,targetId]=action==='field-place'?String(id).split('|'):[u.selected||'',id];
  // The magnifier is the only tool in the scan step, so tapping a scan spot uses it directly.
  const t=String(targetId),item=picked||(t.startsWith('scan:')?'lens':t.startsWith('surface:')?'drop:water':t.startsWith('link:')?'season:'+t.split(':')[1]:'');
  const mapped=dropAction(item,targetId);
  if(!mapped){u.success=false;return u.feedback=lock?FIELD_LOCK_NOTE:item?'리피: 이 도구가 필요한 자리를 찾아 줘.':'먼저 옮길 도구나 표본을 하나 골라 줘.';}
  [sem,arg]=mapped;
 }
 if(lock){
  const r=lock.kit.press(sem);
  if(r==='block'){u.selected='';u.success=false;return u.feedback=FIELD_LOCK_NOTE;}
  if(r==='open'){u.lock=null;if(sem==='field-look')return lookAgain(u,arg);}
 }
 if(sem==='field-look')return '';
 u.gardenMiss='';u.leafMiss='';if(sem==='field-sort')u.leafLooked='';
 const result=applyFieldAction(state,ui,sem,arg);
 lockAfterMiss(u,sem);
 return lockOf(u)?u.feedback:result;
}
const lockOf=u=>fieldLockOf({fieldMission:u});

// One pointer implementation covers mouse, pen and touch; native buttons provide
// the equivalent select-then-place operation to touch and keyboard users.
// 12-26: Android Chrome sends no click once a touch slips past about 8dp, so a short release presses the card itself.
// The browser's own click that may still follow (same spot, within .35s) is dropped here, since a re-render replaces root.
let echo=null,echoWatched=false;
const swallowEcho=e=>{if(echo&&e.detail&&performance.now()<echo.until&&Math.hypot(e.clientX-echo.x,e.clientY-echo.y)<30){echo=null;e.preventDefault();e.stopImmediatePropagation();}};
export function mountFieldInteractions(root,state,ui,onAction){
 if(!root)return ()=>{};
 if(!echoWatched){echoWatched=true;root.ownerDocument.addEventListener('click',swallowEcho,true);}
 // Button mode: every select-then-place button on the screen goes into one visible panel, since touch users cannot Tab to them.
 if(root.classList.contains('keys-on')){const panel=document.createElement('div');panel.className='keys-panel';panel.setAttribute('role','group');panel.setAttribute('aria-label','버튼으로 하기');root.querySelectorAll('.lens-fallback').forEach(f=>panel.append(...f.childNodes));if(panel.childElementCount)(root.querySelector('.rain-bench > .bag-results')||root).append(panel);}
 let drag=null,ghost=null,blockedClick=false,blockTimer;
 const clear=()=>{ghost?.remove();ghost=null;root.querySelectorAll('.field-drag-over').forEach(el=>el.classList.remove('field-drag-over'));if(drag?.el?.hasPointerCapture?.(drag.pointer))drag.el.releasePointerCapture(drag.pointer);drag=null;};
 // 12-26 hand check: a later finger leaves the dragged card alone, and a tap may slip up to 14px.
 // A plant let go just outside a garden bed still goes into it; back on its own card means the student changed their mind.
 const dropAt=(x,y)=>{const over=document.elementFromPoint(x,y),exact=over?.closest('[data-field-drop]');if(exact||drag.el.contains(over))return exact;let best=null,near=28;for(const bed of root.querySelectorAll('.field-garden-zone[data-field-drop]')){const r=bed.getBoundingClientRect(),d=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));if(d<=near){near=d;best=bed;}}return best;};
 const down=event=>{if(drag)return;const el=event.target.closest('[data-field-item]');if(!el||!root.contains(el)||event.button>0||el.getAttribute('aria-disabled')==='true')return;drag={el,item:el.dataset.fieldItem,x:event.clientX,y:event.clientY,pointer:event.pointerId,moved:false};el.setPointerCapture?.(event.pointerId);};
 const move=event=>{if(!drag||event.pointerId!==drag.pointer)return;if(!drag.moved&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<15)return;event.preventDefault();drag.moved=true;if(!ghost){ghost=drag.el.cloneNode(true);ghost.removeAttribute('id');ghost.setAttribute('aria-hidden','true');ghost.classList.add('field-drag-ghost');ghost.style.cssText='position:fixed;pointer-events:none;z-index:40;width:120px;max-height:140px;overflow:hidden;opacity:.9;transform:translate(-50%,-50%);';document.body.append(ghost);}ghost.style.left=event.clientX+'px';ghost.style.top=event.clientY+'px';const over=dropAt(event.clientX,event.clientY);root.querySelectorAll('.field-drag-over').forEach(el=>el.classList.toggle('field-drag-over',el===over));if(over&&root.contains(over))over.classList.add('field-drag-over');};
 const up=event=>{if(!drag||event.pointerId!==drag.pointer)return;const {el,item}=drag,moved=drag.moved,target=dropAt(event.clientX,event.clientY);clear();if(!moved){if(el.isConnected){el.click();echo={until:performance.now()+350,x:event.clientX,y:event.clientY};}return;}event.preventDefault();blockedClick=true;clearTimeout(blockTimer);blockTimer=setTimeout(()=>{blockedClick=false;},400);if(target&&root.contains(target))onAction('field-place',`${item}|${target.dataset.fieldDrop}`);};
 const click=event=>{if(blockedClick){event.preventDefault();event.stopImmediatePropagation();blockedClick=false;}};
 const cancel=event=>{if(drag&&event.pointerId===drag.pointer)clear();};const key=event=>{if(event.key==='Escape'&&(drag||root.contains(event.target))){clear();onAction('field-cancel','');}};
 const bench=root.querySelector('[data-lens-bench]'),lensCleanup=bench?mountLens(bench,ui,onAction):null,seasonCleanup=mountSeasonHands(root,onAction),floatCleanup=mountFloatHands(root,ui,onAction),gardenCleanup=mountGardenHands(root,ui,onAction),bagCleanup=mountBagHands(root,ui,onAction);
 const swipeCleanup=mountLeafSwipe(root,ui,onAction);
 root.addEventListener('pointerdown',down);root.addEventListener('pointermove',move,{passive:false});root.addEventListener('pointerup',up);root.addEventListener('pointercancel',cancel);root.addEventListener('click',click,true);root.ownerDocument.addEventListener('keydown',key);
 return ()=>{lensCleanup?.();swipeCleanup();seasonCleanup();floatCleanup();gardenCleanup();bagCleanup();clear();clearTimeout(blockTimer);root.removeEventListener('pointerdown',down);root.removeEventListener('pointermove',move);root.removeEventListener('pointerup',up);root.removeEventListener('pointercancel',cancel);root.removeEventListener('click',click,true);root.ownerDocument.removeEventListener('keydown',key);};
}

