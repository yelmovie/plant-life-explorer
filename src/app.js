import {createSaveStore} from './safe-storage.js';
import {openGardenCertificate,canIssueGardenCertificate} from './certificate.js';
import {characterDialogueMarkup,mountCharacterDialogue} from './character-dialogue.js';
import {installVoiceLines,speakActivityGuide,speakDialog,speakEnding,villainLineOn,stopVoice} from './voice-lines.js';
import {duckMusic,stopFeedback} from './audio.js';
import {recordHint,recordResponse} from './learning-records.js';
import {createChoiceLock} from './choice-lock.js';
import {carryFieldEvidence} from './field-bridge.js';
import {QUESTS} from './inquiry.js';
import {mountSpatialSafely,SPATIAL_FAIL} from './runtime-support.js';
import {ASSETS,THUMBS,assetImage,warmMission} from './asset-catalog.js';
import {STORAGE_KEY,HABITAT_PLANTS,HABITATS,MISSIONS,SEASONS,freshState,restoreState,plantAt,terrainReady,evidenceCount,missionDone,openMission,pageReady,fieldRecordPage,singleFieldRecord,designKey,testDesign,testValid,canFinish,PAGE_ROUTES,routeIndex,previousRoute,gardenResumePage,misfitNote} from './model.js';
import {icon,plantArt,seasonArt,heroArt} from './art.js';
import {REWARDS,seedProgress,themePicker,worldMap,evidenceSummary,THEMES,stampBadges,stampBoard,nextMapMission,mapPrerequisite} from './rewards.js';
import {mountStageMap,ENTRANCES} from './stage-map.js';
import {playMapEncounter,playFootstep,playStageOpen,playAnswer,preloadTrailSounds,preloadAnswerSounds} from './audio.js';
import {rewardSlotsHtml,awardRewardCards,rewardCardDue} from './achievement-cards.js';
import {fieldMissionAction,mountFieldInteractions,fieldTodo} from './field-missions.js';
import {fieldMissionReady,normalizeFieldEvidence} from './field-missions-state.js';
import {CHALLENGE_GOAL,challengeScore,recordChallenge} from './field-challenge.js';
import {activityGuide,mountGuideFinger,nudgeGuide} from './next-step-guide.js';
import {josa} from './josa.js';
import {mountGardenReviewLink} from './learning-lab-garden.js';
import {EXPEDITIONS,TOOL_ASSISTS,renderToolPack,renderMissionBrief,renderLoot,toolPicture} from './expedition.js';
import {renderActivity,renderReport,renderFinal,renderEnding,learningAction,markChoiceLock,choiceLockOf,nextHint,activityAutoStep,autoPlayButton} from './learning.js';
import {playClick,playReward,isSoundOn,setSound,soundStored,hasMusic,isMusicOn,setMusic,isEffectsOn,setEffects,isVoiceOn,setVoice,getMusicVolume,setMusicVolume,getSfxVolume,setSfxVolume,playMusic,unlockMusic,setMusicScene} from './audio.js';
import {plantConceptMarkup} from './plant-concepts.js';
import {TEXT,appInfoSection,studentSection,teacherSection,noticeSection} from './settings-content.js';
import {playStory} from './story.js';
import {installCardDrag} from './card-drag.js';
import {bindFingerTaps} from './finger-taps.js';
import {notebookEntry,NOTE_QUIZZES} from './research-notebook.js';

const app=document.querySelector('#app'),dialog=document.querySelector('#dialog');
let dialogueCleanup=()=>{},dialogueFocus=null;
installVoiceLines(dialog);
bindFingerTaps(window);
let challenge=null;
let state=freshState(),saveFailed=false,studentState=null,studentMapDistance,studentLocks,mapController,fieldCleanup,guideCleanup;
const saveStore=createSaveStore({getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)},navigator.locks,updateSaveStatus);
state=saveStore.load();
window.addEventListener('storage',event=>saveStore.changed(event.key));
if(state.screen==='activity'&&!missionDone(state,Math.floor(state.page/2)))state.journeyRequired[Math.floor(state.page/2)]=true;
if(!soundStored()&&state.soundEnabled===false)setSound(false);
let ui={leafZoom:false,selected:'cherry',map:Math.min(4,evidenceCount(state)),brush:'water',undo:[],finalTab:0,testing:false,paused:false,bubbling:false};
// 12-26: wrong-pick locks and their lines live only in ui, never in the save, so they belong to the record on screen.
// 기록 지우기 drops them; the teacher preview and a 도전 set the student's aside (takeLocks) and give them back on return.
function takeLocks(){const kept={choiceLock:ui.choiceLock,finalLock:ui.finalLock,fieldMission:ui.fieldMission,activityFeedback:ui.activityFeedback,finalFeedback:ui.finalFeedback};Object.assign(ui,{choiceLock:null,finalLock:null,fieldMission:undefined,activityFeedback:'',finalFeedback:''});return kept;}
let spatialModule,spatialEpoch=0,lastScreen;const spatialFailureShown=new Set();
let toastTimer,paintActive=false,paintLast=-1,testRun=0;
const $=(s)=>document.querySelector(s);
const btn=(label,action,cls='',attrs='')=>`<button class="btn ${cls}" data-action="${action}" ${attrs}>${label}</button>`;
const pill=(text)=>`<span class="pill">${text}</span>`;
const npcName={leaf:'리피',water:'방울',flower:'꽃이'};
const mascot=(who='leaf',large=false)=>`<div class="mascot-wrap ${large?'large':''}">${assetImage('mascot_'+who,'mascot-image',large)}</div>`;
function updateSaveStatus(status){
 saveFailed=status!=='ready';
 let banner=document.getElementById('save-status');
 if(!saveFailed){banner?.remove();document.body.classList.remove('save-warning');return;}
 if(!banner){banner=document.createElement('aside');banner.id='save-status';banner.className='save-status';banner.setAttribute('role','status');app.before(banner);}
 const messages={invalid:'저장 기록을 읽지 못했어. 원본을 그대로 보존하고 자동 저장을 멈췄어.',conflict:'다른 탭에서 기록이 바뀌었어. 오래된 내용으로 덮어쓰지 않도록 저장을 멈췄어.',failed:'아직 저장되지 않았어. 이 화면을 닫기 전에 기록을 보관하거나 다시 저장해 줘.',unavailable:'저장소에 접근할 수 없어. 현재 기록을 파일로 보관해 줘.',unsupported:'이 브라우저에서 안전한 저장 잠금을 사용할 수 없어. 기록을 파일로 보관해 줘.'};
 banner.innerHTML=`<span>${messages[status]||messages.failed}</span><button class="btn soft" data-action="save-help">기록 보관·복구</button>`;
 document.body.classList.add('save-warning');
}
function save(){if(state.finished&&!state.legacyFinished&&!canFinish(state))state.finished=false;if(studentState!==null||challenge!==null)return Promise.resolve(true);return saveStore.save(state);}
function downloadRecord(raw,name){const url=URL.createObjectURL(new Blob([raw],{type:'application/json;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function saveHelp(){modal('기록 보관과 복구',`<p>이 브라우저·주소의 기록이야. 원본 보관 파일은 읽지 못한 내용도 그대로 담으며, 파일 보관만으로 복구가 된 것은 아니야.</p><p>현재 활동 파일은 보관용이야. 앱에서 파일 가져오기는 제공하지 않아. 다른 탭의 최신 기록을 열면 이 탭에서 저장하지 못한 선택은 사라져. 먼저 파일로 보관해 줘.</p>`,btn('현재 활동 파일 보관','save-export','soft')+(saveStore.original!==null?btn('저장 원본 파일 보관','save-original','soft'):'')+(saveStore.status==='failed'?btn('다시 저장하기','save-retry','primary'):'')+(['invalid','failed'].includes(saveStore.status)&&saveStore.backup()?btn('마지막 정상 기록으로 복구','save-recover','soft'):'')+btn('저장된 최신 기록 열기','save-reload','soft')+btn('계속 살펴보기','close','soft'));}
// In an activity a short note appears over the scene; Leafy's bubble keeps the one instruction line (2026-11-17).
function toast(message){const stage=state.screen==='activity'?app.querySelector('.exploration-activity'):null;if(stage){clearTimeout(toastTimer);app.querySelector('.scene-toast')?.remove();const said=t=>t.replace(/\s+/g,' ').trim();if(said(stage.querySelector('.guide-bubble')?.textContent||'').includes(said(message))){$('#announcer').textContent=message;return;}const el=document.createElement('p');el.className='scene-toast';el.setAttribute('aria-hidden','true');el.textContent=message;stage.append(el);$('#announcer').textContent=message;toastTimer=setTimeout(()=>el.remove(),3200);return;}clearTimeout(toastTimer);$('.toast')?.remove();const el=document.createElement('div');el.className='toast';el.setAttribute('aria-hidden','true');el.textContent=message;document.body.append(el);$('#announcer').textContent=message;toastTimer=setTimeout(()=>el.remove(),2400);}
function modal(title,body,buttons='',cls=''){
 dialogueCleanup();dialogueCleanup=()=>{};mapController?.stop();
 const settings=cls==='settings';
 dialog.classList.toggle('npc-dialogue-stage',cls==='npc');
 dialog.classList.toggle('settings-dialog',settings);
 dialog.toggleAttribute('data-science-settings',settings);
 dialog.classList.toggle('tool-dialog',cls==='tools');
 for(const kind of ['notebook','brief','observation','reward'])dialog.classList.toggle(kind+'-dialog',cls===kind);
 const compact=cls==='observation'||cls==='reward';
 const heading=`<h2 id="dialog-title">${title}</h2>`;
 const top=settings?'':`<div class="dialog-top">${compact?heading:'<span class="eyebrow">초록정원 연구기지</span>'}${btn(icon('close'),'close','icon-btn','aria-label="닫기"')}</div>`;
 dialog.innerHTML=`${top}${compact?'':heading}${settings?body:`<div class="dialog-body">${body}</div>`}<div class="dialog-actions${settings?' science-settings-footer':''}">${buttons||btn('알겠어','close','primary')}</div>`;
 dialog.setAttribute('aria-labelledby','dialog-title');
 if(!dialog.open)dialog.showModal();
 speakDialog(dialog);
}
const lipiArt='/assets/npc-dialogue/lipi.webp';
const lipiTrack=id=>`/assets/audio/${id}.mp3`;
const lipiWelcome={label:'인사',text:'안녕! 나는 리피야. 우리 주변 식물의 잎과 줄기를 자세히 살펴보자. 서로 닮은 점과 다른 점을 찾으며 초록정원의 비밀을 알아보자!',src:lipiTrack('lipi-welcome')};
function lipiDialogue(index){
 const plan=Number.isInteger(index)?EXPEDITIONS[index]:null;
 const lines=plan?[
  {label:'탐구 목표',text:plan.goal,src:lipiTrack(`lipi-${index}-goal`)},
  ...plan.hints.map((text,i)=>({label:`단서 ${i+1}`,text,src:lipiTrack(`lipi-${index}-hint-${i}`)}))
 ]:[lipiWelcome];
 dialogueFocus=document.activeElement;
 modal('리피와 이야기',characterDialogueMarkup,btn('돌아가기','close','primary'),'npc');
 dialogueCleanup=mountCharacterDialogue(dialog,{characters:[{id:'lipi',name:'리피',image:lipiArt,lines}],enabled:isVoiceOn,hold:()=>{stopFeedback();stopVoice();return duckMusic();}});
}
dialog.addEventListener('close',()=>{
 if(dialog.open||!dialog.classList.contains('npc-dialogue-stage'))return;
 dialogueCleanup();dialogueCleanup=()=>{};
 if(dialogueFocus?.isConnected)dialogueFocus.focus({preventScroll:true});
 dialogueFocus=null;
});
function cancelTest(){testRun++;ui.testing=false;ui.paused=false;ui.bubbling=false;ui.replaying=false;}
function nav(screen){cancelTest();state.screen=screen;save();render();window.scrollTo(0,0);if(screen==='ending')showStory('outro');}
function startPage(p){cancelTest();const mission=Math.floor(p/2);if(!missionDone(state,mission))state.journeyRequired[mission]=true;if(Math.floor(state.page/2)!==mission)ui.fieldMission=undefined;ui.activityFeedback='';ui.activityMode=!missionDone(state,mission)&&state.journeyRequired[mission]&&!fieldMissionReady(state,mission)?'field':'explore';if(ui.activityMode==='explore'&&fieldMissionReady(state,mission))carryFieldEvidence(state,mission);if(ui.activityMode==='explore')p=fieldRecordPage(state,p);state.page=p;state.screen='activity';ui.selected=p===5||p===7?'hyacinth':'cherry';ui.leafZoom=false;ui.leafPick='';ui.undo=[];ui.gardenMode=p===7||state.gardenReviewed?'plant':'terrain';save();render();window.scrollTo(0,0);}
function header(){return `<header class="topbar"><nav class="page-navigation" aria-label="페이지 이동" ${state.screen==='home'?'hidden':''}>${btn(icon('home'),'home','icon-btn','aria-label="홈으로 가기" title="홈으로 가기"')}${btn(icon('back'),'back','icon-btn','aria-label="이전 페이지로 가기" title="이전 페이지로 가기"')}${state.screen==='map'?'':btn(icon('map'),'map','icon-btn','aria-label="지도로 가기" title="지도로 가기"')}</nav><nav class="header-tools" aria-label="공통 메뉴">${state.screen==='map'?rewardSlotsHtml(state.mapEncounters):''}${btn(icon(isSoundOn()?'sound':'muted'),'sound','icon-btn',`aria-label="${isSoundOn()?'소리 끄기':'소리 켜기'}" aria-pressed="${isSoundOn()}" title="${isSoundOn()?'소리 끄기':'소리 켜기'}"`)}${btn(icon('gear'),'settings','icon-btn','aria-label="설정" title="설정"')}${state.screen==='activity'&&showAutoControl?`<div class="auto-play-dock">${autoPlayButton(state,ui)}</div>`:''}</nav></header>`;}
// 브라우저 뒤로 가기(2026-11-21 결정): 앱 밖으로 나가지 않고 앱의 「이전」과 같게 움직인다(활동 → 지도 → 시작 화면).
// 시작 화면이 아닐 때만 방문 기록을 한 칸 쌓아 두므로, 시작 화면에서 한 번 더 누르면 평소처럼 나간다. 진행 저장은 건드리지 않는다.
let backPopSkip=false;
function syncBackGuard(){const want=state.screen!=='home'||dialog.open||!!document.querySelector('.story-screen'),has=history.state?.leafyBack===1;if(want&&!has)history.pushState({leafyBack:1},'');else if(!want&&has){backPopSkip=true;history.back();}}
new MutationObserver(()=>setTimeout(syncBackGuard,0)).observe(dialog,{attributes:true,attributeFilter:['open']});
addEventListener('popstate',async()=>{if(backPopSkip){backPopSkip=false;return;}const storyExit=document.querySelector('.story-screen [data-story-action="exit"]');if(storyExit)storyExit.click();else if(dialog.open)dialog.close();else if(state.screen!=='home')await action('back');setTimeout(syncBackGuard,0);});
// 재도전 목표(2026-11-21, A17): 끝낸 장의 현장 임무를 처음부터 다시 한다. 도전 중에는 원래 기록을 복사본으로 두고
// 저장하지 않는다(교사 미리 보기와 같은 방식). 끝나면 원래 기록으로 돌아가 결과(시도 수·성공)만 남긴다.
const FIELD_PART=['leaves','seasons','float','garden','bag'];
// A record swapped in during a challenge (기록 지우기, 복구) drops the challenge first: render() would otherwise end it and put the kept record back.
// The teacher preview ends a running challenge before it sets the student's record aside, so the preview never holds a challenge copy.
function startChallenge(m){if(!missionDone(state,m)||studentState!==null||challenge!==null)return;dialog.close();cancelTest();const real=state,s=structuredClone(state),part=FIELD_PART[m];s.fieldEvidence={...s.fieldEvidence,[part]:normalizeFieldEvidence(null)[part]};s.learningRecords[m]={known:true,hints:0,responses:{}};s.completed[m*2]=false;s.completed[m*2+1]=false;s.journeyRequired[m]=true;challenge={m,real,locks:takeLocks()};state=s;ui.challengeGoal=CHALLENGE_GOAL;startPage(m*2);toast(`도전: ${CHALLENGE_GOAL}!`);}
function endChallenge(finished){const {m,real,locks}=challenge,score=challengeScore(state.learningRecords[m]),leftTo=state.screen;challenge=null;state=real;takeLocks();Object.assign(ui,locks);delete ui.challengeGoal;
 if(!finished){state.screen=leftTo==='activity'?'map':leftTo;save();return;}
 const clean=score.clean,before=state.fieldChallenges[m].cleared;state.fieldChallenges=recordChallenge(state.fieldChallenges,m,clean);state.screen='map';ui.map=m;save();render();
 const r=REWARDS[m],tally=`<p class="challenge-tally">리피 힌트 <b>${score.hints}번</b> · 다시 고친 곳 <b>${score.wrong}곳</b></p>`;
 modal(clean?'도전 성공!':'도전 완료',`<div class="challenge-result ${clean?'is-clean':''}">${clean?assetImage('stamp_direct','challenge-stamp',true):''}<p>${r.name} 현장 임무를 다시 해냈어.</p>${tally}<p>${clean?(before?'이번에도 도움 없이 한 번에 해냈어.':'도움 없이 한 번에 해냈어. 이 장의 관찰 기준을 스스로 쓸 수 있어!'):'다음에는 리피 힌트 없이, 한 번에 맞혀 볼까?'}</p></div>`,btn('다시 도전','challenge-start','soft',`data-id="${m}"`)+btn('지도로','close','primary'));}
function challengeLine(i){if(!missionDone(state,i))return '';const c=state.fieldChallenges[i];return `<p class="challenge-goal"><b>도전 목표</b> ${CHALLENGE_GOAL} <span class="challenge-state ${c.cleared?'is-clean':''}">${c.cleared?'✓ 성공':c.tries?`${c.tries}번 해 봄`:'아직 안 해 봄'}</span></p>`;}
function openRoute(route){if(!route)return;if(route.screen==='activity')startPage(route.page);else nav(route.screen);}
function progress(){return `<div class="progress-track">${MISSIONS.map((m,i)=>`<button data-action="select-mission" data-id="${i}" ${openMission(state,i)?'':'disabled'} class="progress-stop ${missionDone(state,i)?'done':''} ${Math.floor(state.page/2)===i&&state.screen==='activity'?'current':''}"><span>${missionDone(state,i)?icon('check',16):String(i+1).padStart(2,'0')}</span>${m.short}</button>`).join('')}</div>`;}
// After every stage is done, home also offers a fresh start (it asks before erasing anything).
function home(){const hasProgress=gardenResumePage(state)!==null,allDone=state.finished||state.completed.every(Boolean);return `<main class="home"><section class="home-scene">${heroArt()}<div class="home-copy"><span class="home-kicker">리피와 함께 떠나는 식물 탐험</span><h1 class="home-title home-title-art"><img class="home-title-logo" src="/assets/title-logo.webp" alt="초록정원 연구기지" width="1200" height="851" decoding="async"></h1><p class="home-story">작은 잎에 숨은 비밀을 찾아<br><strong>잠든 초록정원을 깨워 줘!</strong></p><div class="home-actions"><div class="home-buttons">${btn((hasProgress?'탐험 이어 하기':'리피와 탐험 시작')+icon('arrow'),'begin','primary jumbo')}${allDone?btn(icon('reset')+'처음부터 다시 하기','reset-prompt','soft jumbo home-restart'):''}</div><span>네가 찾은 발견이 정원의 빛씨앗이 돼.</span>${btn('리피와 이야기','npc-lipi','soft npc-home-entry')}</div></div><div class="hero-friends"><span class="home-invite">나와 함께 찾아볼래?</span>${mascot('leaf',true)}</div>${saveFailed?'<span class="home-save-note">기록을 저장할 수 없어</span>':''}<span class="home-credit">기획·제작: 옐샘 &amp; ⓒ 아이스크림미디어</span></section></main>`;}

let clearIndex;
function mapPage(){
 const next=nextMapMission(state),current=next<0?Math.min(ui.map,MISSIONS.length-1):next;
 const restored=ui.restoreFocus;ui.restoreFocus=undefined;clearIndex=restored;
 return `<main class="expedition-map stage-map"><div class="stage-map-viewport" tabindex="0" role="region" aria-label="탐험 지도. 길을 누르거나 방향키로 이동하고 Enter로 탐구하기.">${worldMap(state,current,restored)}</div>${state.adminUnlocked?`<div class="map-preview-note" role="status">교사용 미리 보기 · 학생 기록에 반영되지 않아요${btn('미리 보기 종료','admin-unlock','soft')}</div>`:''}<div class="map-bottom"><div class="map-navigation"><div class="map-dpad" role="group" aria-label="길 따라 이동">${[['up','위로','↑'],['left','왼쪽으로','←'],['down','아래로','↓'],['right','오른쪽으로','→']].map(([direction,label,arrow])=>`<button class="map-direction ${direction}" data-map-direction="${direction}" aria-label="${label} 이동">${arrow}</button>`).join('')}</div></div><section class="map-next-card" aria-label="다음 탐구"><div class="map-navigation-copy">${btn('<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M8 8h8v8H8z"/></svg>','map-overview','quiet','aria-pressed="false" aria-label="지도 한눈에 보기" title="지도 한눈에 보기"')}${btn(icon('hand',24),'map-pan','quiet','aria-pressed="false" aria-label="지도 끌어 보기" title="지도 끌어 보기"')}</div>${next<0?btn('연구 노트 펼치기'+icon('arrow'),'report','primary'):btn(`${josa(REWARDS[next].name,'으로/로')} 가기`+icon('arrow'),'map-select','primary map-next-cue',`data-id="${next}"`)}${missionDone(state,1)||missionDone(state,3)||state.finished||state.legacyFinished?`<details class="map-more"><summary>정원 더 보기</summary><div class="map-extras">${missionDone(state,1)?btn('꽃길 꾸미기','map-theme','quiet'):''}${missionDone(state,3)?btn('내 정원','map-garden','quiet'):''}${state.finished||state.legacyFinished?btn('완성한 정원','view-ending','quiet'):''}</div></details>`:''}</section></div><p class="map-walk-status sr-only" role="status" aria-live="polite"></p></main>`;
}
function explainLockedMission(i){const prerequisite=mapPrerequisite(state,i),r=REWARDS[prerequisite];if(!r)return;modal('아직 잠든 곳이야 · '+REWARDS[i].name,`<div class="map-locked-message">${mascot('leaf')}<div><p>먼저 <strong>${r.name}</strong> 탐구를 마쳐 줘.</p><p>두 활동을 마치고 빛씨앗을 모으면 다음 장소가 열려!</p></div></div>`,btn(`${josa(r.name,'으로/로')} 가기`+icon('arrow'),'map-locked-next','primary',`data-id="${prerequisite}"`)+btn('지도로 돌아가기','close','soft'));}
const missionEntryPage=i=>i*2+(state.completed[i*2]&&!state.completed[i*2+1]?1:0);
function enterMission(i){if(!openMission(state,i)){explainLockedMission(i);return;}dialog.close();startPage(missionEntryPage(i));}
function missionCard(){const i=ui.map,r=REWARDS[i],done=missionDone(state,i);warmMission(missionEntryPage(i),()=>state.screen==='map'&&ui.map===i);modal(r.name,renderMissionBrief(state,i)+challengeLine(i),btn((done?'다시 탐험하기':'출발')+icon('arrow'),'enter-mission','primary')+(done?btn('다시 도전','challenge-start','soft',`data-id="${i}" aria-label="현장 임무 다시 도전"`)+btn('내 보상 보기','reward-detail','soft',`data-id="${i}"`):''),'brief');}
function notebook(title,body){return `<aside class="notebook"><div class="notebook-heading">${icon('book',22)}<h3>${title}</h3></div>${body}</aside>`;}
function checkRow(ok,text){return `<div class="check-row ${ok?'checked':''}"><span>${ok?icon('check',16):'·'}</span>${text}</div>`;}
function choice(label,action,id,selected=false,extra=''){return btn(label,action,`choice ${selected?'selected':''}`,`data-id="${id}" aria-pressed="${selected}" ${extra}`);}
function gardenGrid(readonly=false){return `<div class="garden-grid ${readonly?'readonly':''}" aria-label="6열 4행 정원">${state.terrain.map((t,i)=>{const plant=HABITAT_PLANTS.find(p=>p.id===plantAt(state,i)?.id);const label=`${Math.floor(i/6)+1}행 ${i%6+1}열 ${HABITATS[t]||'빈 땅'}${plant?' '+plant.name:''}`;return readonly?`<div class="garden-cell ${t} ${plant?'planted':''}" role="img" aria-label="${label}">${plant?plantArt(plant.id):'<span></span>'}</div>`:`<button class="garden-cell ${t} ${plant?'planted':''}" data-action="garden-cell" data-id="${i}" data-drop="garden" aria-label="${label}" title="${label}">${plant?plantArt(plant.id):'<span></span>'}</button>`;}).join('')}</div>`;}
function activity(){return renderActivity(state,ui,gardenGrid);}
function report(){return renderReport(state,ui);}
function finalPage(){return renderFinal(state,ui);}
function ending(){return renderEnding(state,gardenGrid);}
function showSpatialFallback(host){
 spatialModule?.unmountSpatial();
 host.querySelectorAll('.spatial-layer,.spatial-controls').forEach(node=>node.remove());
 host.classList.remove('spatial-ready');host.classList.add('spatial-flat');
 host.dataset.spatialUnavailable='true';
 const controls=document.createElement('div');controls.className='spatial-controls';
 controls.innerHTML='<button type="button" data-action="spatial-retry" data-view="flat" title="그림으로 탐구를 이어가거나 입체 자료를 다시 불러올 수 있어.">입체 재시도</button>';
 host.append(controls);
 // A failed import never ran spatial.js, so it is a network failure; the reason is kept on the host for checking.
 const reason=host.dataset.spatialReason||='network';console.warn('[입체 대체]',reason);
 controls.firstChild.title=SPATIAL_FAIL[reason]||SPATIAL_FAIL.network;
 // One notice per cause per session: later screens fall back quietly and never wait on 3D.
 if(!spatialFailureShown.has(reason)){spatialFailureShown.add(reason);toast(SPATIAL_FAIL[reason]||SPATIAL_FAIL.network);}
}
// Preserve a loaded portrait through activity rerenders; only a new emotion gets a new reaction.
function syncGuidePortrait(previous, epoch) {
  const next = app.querySelector('.guide-portrait');
  if (!next) return;
  const sameScene = previous?.dataset.guideScene === next.dataset.guideScene;
  if (sameScene && previous.dataset.mood === next.dataset.mood) {
    delete previous.dataset.motion;
    next.replaceWith(previous);
    return;
  }
  const image = next.querySelector('img');
  if (previous) next.replaceWith(previous);
  const ready = image.complete && image.naturalWidth > 0 ? Promise.resolve() : image.decode();
  ready.then(() => {
    if (epoch !== spatialEpoch) return;
    if (previous?.isConnected) previous.replaceWith(next);
    if (!document.hidden) next.dataset.motion = sameScene && next.dataset.mood === 'happy' ? 'nod' : 'enter';
  }).catch(() => {
    // A failed replacement keeps the last readable, loaded character on screen.
  });
}
function stopGuideMotion() {
  const portrait = app.querySelector('.guide-portrait');
  if (portrait) delete portrait.dataset.motion;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stopGuideMotion(); });
window.addEventListener('pagehide', stopGuideMotion);

// A place opening on the map sounds once: the first time the map shows it open. What the map last showed is kept in memory
// only, starting from the saved progress, so a reload or a second visit stays quiet. The teacher preview opens everything silently.
let shownOpen=MISSIONS.map((_,i)=>openMission(state,i));
function soundNewPlaces(){
 const open=MISSIONS.map((_,i)=>openMission(state,i));
 if(state.screen!=='map'){shownOpen=shownOpen.map((was,i)=>was&&open[i]);return;}
 if(!open.some((now,i)=>now&&!shownOpen[i])||state.adminUnlocked||studentState!==null){shownOpen=open;return;}
 if(dialog.open)return; // It waits for the map to be shown without a popup over it.
 shownOpen=open;playStageOpen();
}
// A judged choice sounds "that fits" or "look again" once, when its record changes. Predictions and plain observations are
// evidence rather than marks, so they stay silent. A swapped record (reset, teacher preview, recovery) only resets the count.
const judgedCount=()=>{let tries=0,wrong=0;for(const record of state.learningRecords??[])for(const [key,r] of Object.entries(record?.responses??{}))if(r.phase!=='prediction'&&!key.includes('observed')){tries+=r.attempts;wrong+=r.wrong;}return {tries,wrong};};
let judgedState=state,judged=judgedCount();
function soundJudged(){
 const before=judged;judged=judgedCount();
 if(judgedState!==state){judgedState=state;return;}
 if(judged.tries>before.tries)playAnswer(judged.wrong===before.wrong);
}
function render(){setMusicScene(state.screen);playMusic(state.screen==='ending'?'ending':'main');soundNewPlaces();soundJudged();if(challenge!==null&&!(state.screen==='activity'&&Math.floor(state.page/2)===challenge.m&&ui.activityMode==='field'))endChallenge(false);syncBackGuard();if(state.screen!=='home'){preloadTrailSounds();preloadAnswerSounds();}/* 첫 화면에서는 효과음을 미리 받지 않는다(2026-11-21 D) */const previousPortrait=app.querySelector('.guide-portrait');const previousGarden=app.querySelector('[data-spatial="garden"].spatial-ready');fieldCleanup?.();fieldCleanup=null;guideCleanup?.();guideCleanup=null;mapController?.destroy();mapController=null;if(!previousGarden)spatialModule?.unmountSpatial();const epoch=++spatialEpoch;document.body.dataset.screen=state.screen;document.body.classList.toggle('activity-open',state.screen==='activity');const focus=document.activeElement;const focusId=focus?.id;const focusAction=focus?.dataset?.action,focusData=focus?.dataset?.id;document.body.classList.toggle('large-text',state.largeText);app.innerHTML=header()+({home,map:mapPage,activity,report,final:finalPage,ending}[state.screen]||home)();syncGuidePortrait(previousPortrait,epoch);if(state.screen!==lastScreen){lastScreen=state.screen;const main=app.querySelector('main');if(main){main.classList.add('screen-enter');main.addEventListener('animationend',e=>{if(e.target===main)main.classList.remove('screen-enter');});}}const fieldHost=app.querySelector('.field-mission');fieldCleanup=fieldHost?mountFieldInteractions(fieldHost,state,ui,action):mountGardenReviewLink(app.querySelector('[data-garden-link]'),action);if(state.screen==='activity')guideCleanup=mountGuideFinger(app.querySelector('main.activity'),activityGuide(state,ui));if(state.screen==='activity')markChoiceLock(app.querySelector('main.activity'),choiceLockOf(state,ui));if(state.screen==='map'){mapController=mountStageMap(app.querySelector('.stage-map'),ui,(i,enter)=>{ui.map=i;if(enter)enterMission(i);else action('map-arrive',String(i));},{clearIndex,completed:MISSIONS.map((_,i)=>studentState===null&&missionDone(state,i)),progress:state.mapEncounters,onSave:next=>{const before=state.mapEncounters;state.mapEncounters={...before,...next};void save();awardRewardCards(before,state.mapEncounters,()=>state.screen==='map',()=>!!document.querySelector('dialog[open]'),villainLineOn);},hold:rewardCardDue,tone:playMapEncounter,step:playFootstep});const next=nextMapMission(state);if(next>=0)warmMission(missionEntryPage(next),()=>state.screen==='map'&&nextMapMission(state)===next);}const host=app.querySelector('[data-spatial]');const reused=previousGarden&&host?.dataset.spatial==='garden'&&spatialModule?.reuseGarden(host,state,ui);if(previousGarden&&!reused)spatialModule?.unmountSpatial();if(host&&!reused)mountSpatialSafely(()=>import('./spatial.js'),()=>epoch===spatialEpoch&&host.isConnected,module=>{spatialModule=module;module.mountSpatial(host,state,ui,action,cells=>{remember();for(const i of cells)paintCell(i,false);render();});if(host.dataset.spatialUnavailable==='true'&&!host.classList.contains('spatial-ready'))throw new Error('Spatial renderer unavailable');},()=>showSpatialFallback(host));const target=focusId?document.getElementById(focusId):focusAction?app.querySelector(`[data-action="${CSS.escape(focusAction)}"]${focusData!==undefined?`[data-id="${CSS.escape(focusData)}"]`:''}`):null;target?.focus({preventScroll:true});speakActivityGuide(app);}

function journal(){modal('나의 연구 노트',`${seedProgress(state)}${stampBoard(state)}<p>스탬프는 해 본 표시야. 내 생각은 아래 기록을 펼쳐 봐.</p><div class="journal-list">${MISSIONS.map((m,i)=>`<section><h3>${m.evidence}</h3>${btn('선택·관찰 기록 펼치기','note-open','soft',`data-id="${i}"`)}</section>`).join('')}</div>`);}

let showAutoControl=false;
function teacherTools(){
 return `${btn(`자동 진행 버튼 표시 · ${showAutoControl?'켜짐':'꺼짐'}`,'teacher-auto','soft wide',`role="switch" aria-checked="${showAutoControl}"`)}${btn(icon(state.adminUnlocked?'check':'lock')+(state.adminUnlocked?TEXT.unlockOn:TEXT.unlock),'admin-unlock',`soft wide ${state.adminUnlocked?'selected':''}`,`aria-pressed="${state.adminUnlocked}"`)}${btn(icon('download')+' '+(offlinePrep.done?TEXT.offlinePrepDone:TEXT.offlinePrep),'offline-prep',`soft wide ${offlinePrep.done?'selected':''}`,'id="offline-prep"')}<p class="microcopy" id="offline-prep-status" role="status">${offlinePrep.status}</p>`;
}
// Teacher-run, one file at a time so a class sharing Wi-Fi is not flooded. Videos stay network-only (range requests).
const offlinePrep={running:false,done:false,status:''};
const OFFLINE_FILES=()=>[...Object.keys(ASSETS).map(k=>`/assets/generated/${k}.webp`),...THUMBS.map(k=>`/assets/generated/${k}_thumb.webp`),'/assets/videos/intro-poster.webp','/assets/videos/outro-poster.webp',...['petiole_cut','petiole_whole','plant_aloe',...SEASON_MODELS].map(k=>`/assets/models/${k}.glb`),'/src/vendor/three/three.module.min.js','/src/vendor/three/three.core.min.js','/src/vendor/three/addons/loaders/GLTFLoader.js','/src/vendor/three/addons/utils/BufferGeometryUtils.js'];
async function prepareOffline(){
 if(offlinePrep.running)return;
 const show=text=>{offlinePrep.status=text;const el=document.getElementById('offline-prep-status');if(el)el.textContent=text;};
 const name=self.caches&&navigator.serviceWorker?.controller?(await caches.keys()).find(k=>k.startsWith('green-garden-')):null;
 if(!name){show(TEXT.offlinePrepUnavailable);return;}
 offlinePrep.running=true;const cache=await caches.open(name),files=OFFLINE_FILES();let failed=0;
 for(const [n,url] of files.entries()){
  show(`${n+1} / ${files.length} 저장 중…`);
  if(await cache.match(url))continue;
  try{const response=await fetch(url);if(response.ok)await cache.put(url,response);else failed++;}catch{failed++;}
 }
 offlinePrep.running=false;offlinePrep.done=!failed;show(failed?TEXT.offlinePrepFailed:`${TEXT.offlinePrepDone} · ${files.length}개 파일`);
 const button=document.getElementById('offline-prep');if(button&&!failed){button.classList.add('selected');button.lastChild.textContent=' '+TEXT.offlinePrepDone;}
}
function certificate(){if(!canIssueGardenCertificate(state))return;if(dialog.open)dialog.close();cancelTest();mapController?.stop();openGardenCertificate(state,{announce:toast,onClose:render});}
function settings(){
 const keep=dialog.open&&dialog.classList.contains('settings-dialog'),open=keep?[...dialog.querySelectorAll('details[open]')].map(d=>d.dataset.key):[],scroll=keep?dialog.querySelector('.settings-body')?.scrollTop:0;
 const done=state.finished||state.legacyFinished,sound=isEffectsOn(),voice=isVoiceOn(),music=hasMusic()&&isMusicOn();
 const body=`<div class="settings-body science-settings-body"><section class="settings-sound science-settings-audio" aria-label="소리 설정">${btn(`<span>${TEXT.music}</span><span class="switch-state">${music?TEXT.on:TEXT.off}</span>`,'music-toggle',`soft wide setting-switch ${music?'selected':''}`,`role="switch" aria-checked="${music}" ${hasMusic()?'':'disabled'}`)}<label class="settings-volume science-settings-volume" for="music-volume"><span>${TEXT.musicVolume}</span><output id="music-volume-value">${getMusicVolume()}%</output><input id="music-volume" type="range" min="0" max="100" step="5" value="${getMusicVolume()}" ${music?'':'disabled'}></label>${btn(`<span>${TEXT.sfx}</span><span class="switch-state">${sound?TEXT.on:TEXT.off}</span>`,'sfx-toggle',`soft wide setting-switch ${sound?'selected':''}`,`role="switch" aria-checked="${sound}"`)}<label class="settings-volume science-settings-volume" for="sfx-volume"><span>${TEXT.sfxVolume}</span><output id="sfx-volume-value">${getSfxVolume()}%</output><input id="sfx-volume" type="range" min="0" max="100" step="5" value="${getSfxVolume()}" ${sound?'':'disabled'}></label>${btn(`<span>${TEXT.voice}</span><span class="switch-state">${voice?TEXT.on:TEXT.off}</span>`,'voice-toggle',`soft wide setting-switch ${voice?'selected':''}`,`role="switch" aria-checked="${voice}"`)}${!hasMusic()?`<p class="microcopy">${TEXT.musicAbsent}</p>`:''}</section><section class="settings-story science-settings-actions">${btn(icon('book')+' '+TEXT.journal,'settings-journal','soft wide science-settings-full')}${btn(TEXT.intro,'intro-replay','soft wide')}${done?btn(TEXT.ending,'view-ending','soft wide'):btn(icon('lock',18)+' '+TEXT.ending,'view-ending','soft wide',`aria-disabled="true" data-reason="${TEXT.endingLocked}"`)}${btn('인증서 받기','certificate','soft wide',canIssueGardenCertificate(state)?'':'disabled aria-describedby="certificate-locked"')}${canIssueGardenCertificate(state)?'':'<p class="microcopy" id="certificate-locked">실제로 마지막 탐구까지 마치면 인증서가 열려요.</p>'}</section>${saveFailed?`<p class="settings-warning">${TEXT.saveFailed}</p>`:''}${appInfoSection(`<div class="settings-tools">${btn(icon('flag')+' '+TEXT.map,'settings-map','soft')}${btn(icon('leaf')+' '+TEXT.toolPack,'tool-pack','soft')}${btn((state.largeText?icon('check',18)+' ':'')+TEXT.largeText,'large-text',`soft ${state.largeText?'selected':''}`,`aria-pressed="${state.largeText}"`)}${btn(icon('expand')+' '+TEXT.fullscreen,'fullscreen','soft')}${btn((ui.keysMode?icon('check',18)+' ':'')+TEXT.keysMode,'keys-mode',`soft ${ui.keysMode?'selected':''}`,`aria-pressed="${!!ui.keysMode}"`)}</div>`)}${studentSection()}${teacherSection(teacherTools())}${noticeSection()}</div>`;
 modal(TEXT.title,body,btn(TEXT.reset,'reset-prompt','soft text-danger')+btn(TEXT.close,'close','primary'),'settings');
 for(const key of open)dialog.querySelector(`details[data-key="${key}"]`)?.setAttribute('open','');
 const pane=dialog.querySelector('.settings-body');if(pane&&scroll)pane.scrollTop=scroll;
}
function showStory(kind,replay=false){cancelTest();mapController?.stop();spatialModule?.unmountSpatial();playStory(kind,{replay,onFinish:()=>{if(kind==='intro'&&!replay)nav('map');else{render();if(replay)settings();else if(kind==='outro'&&state.screen==='ending')speakEnding(app);}}});}
function intro(replay=false){showStory('intro',replay);syncBackGuard();}
function showReward(i,first=false){
 if(first){playReward();ui.restoreFocus=i;}
 ui.rewardFocus=i;const r=REWARDS[i];
 modal(first?r.title:'내가 깨운 '+r.name,`<div class="reward-scene">${assetImage(r.asset,'reward-building',true)}${assetImage('stamp_complete','reward-complete-stamp'+(first?' stamp-in':''),true)}<span class="reward-seed">${icon('leaf',22)} ${first?'빛씨앗 +1':'획득한 빛씨앗'}</span><div class="npc-dialogue-portrait reward-lipi" role="img" aria-label="리피" style="--npc-dialogue-art:url('${lipiArt}')"></div></div><div class="reward-say"><b>리피</b><p class="reward-why">${r.why}</p><p class="reward-next">${EXPEDITIONS[i].next}</p></div><p class="reward-proof">${evidenceSummary(state,i)}</p>${QUESTS[i].life?`<p class="reward-life">${icon('leaf',16)} ${QUESTS[i].life}</p>`:''}${renderLoot(state,i)}<div class="reward-stamps">${stampBadges(state,i)}</div>${i===1?themePicker(state):''}${i===3?`<details class="reward-own-garden"><summary>내가 심은 정원 보기</summary>${gardenGrid(true)}</details>`:''}`,btn('지도에서 확인하기','reward-map','primary')+btn(i===4?'최종 연구 보고':'다음 탐구',i===4?'report':'next-mission','soft',`data-id="${i}"`),'reward');
}
function complete(){
 const p=state.page;
 if(!pageReady(state,p)){toast(nextHint(state,p));return;}
 if(p%2&&!state.completed[p-1]&&!singleFieldRecord(state,p)){toast('앞 활동의 연구 기록을 먼저 마쳐 줘.');return;}
 const i=Math.floor(p/2),first=!missionDone(state,i);if(singleFieldRecord(state,p))state.completed[p-1]=true;state.completed[p]=true;save();
 if(!(p%2)){startPage(p+1);return;}
 render();
 if(state.adminUnlocked){showReward(i,first);return;}
 modal('리피와 다시 보기',plantConceptMarkup(i),btn('건너뛰기','close','primary'),'observation');
 const player=dialog.querySelector('plant-concept-player');
 const finish=()=>{if(dialog.open&&player?.isConnected)dialog.close();};
 player?.addEventListener('concept-ended',finish,{once:true});
 dialog.addEventListener('close',()=>{
  player?.remove();stopVoice();
  if(!dialog.open&&state.screen==='activity'&&state.page===p)showReward(i,first);
 },{once:true});
 player?.querySelector('[data-plant-play]')?.click();
}
function remember(){ui.undo.push({terrain:[...state.terrain],garden:{...state.garden},extras:[...state.gardenExtras],reasons:[...state.gardenReasons]});if(ui.undo.length>30)ui.undo.shift();}
// Paint never buries a plant: a planted tile keeps its land until the plant is moved away.
function paintCell(i,first=true){if(state.terrain[i]===ui.brush||plantAt(state,i))return;if(first)remember();state.terrain[i]=ui.brush;if(terrainReady(state))state.gardenReviewed=true;state.finalChecks.garden=false;save();}
function onCell(i){if(state.page===6&&ui.gardenMode!=='plant'){paintCell(i);render();return;}const here=plantAt(state,i);if(here?.extra){removePlant(i);return;}const id=ui.selected;if(!HABITAT_PLANTS.some(p=>p.id===id))return;if(here?.id===id){toast('이미 이 자리에 잘 심었어. 빈 땅에 더 심어도 좋아.');return;}if(here&&here.id!==id){toast('이 칸에는 다른 식물이 있어. 빈칸을 골라 줘.');return;}if(state.terrain[i]==='empty'){toast('빈 땅이야. 먼저 땅을 칠해 줘.');return;}
 // Once the first one stands on fitting land, more of the same plant can go on land that suits it.
 const kind=HABITAT_PLANTS.find(p=>p.id===id),first=state.garden[id];if(Number.isInteger(first)&&first!==i&&state.terrain[first]===kind.habitat){if(state.terrain[i]!==kind.habitat){toast(`${kind.name}에게 어울리는 땅을 골라 줘.`);return;}remember();state.gardenExtras.push({id,cell:i});save();render();return;}remember();plantFirst(id,i);}
// The first plant of a kind is the one the lesson records and checks.
function plantFirst(id,i){const p=HABITAT_PLANTS.find(p=>p.id===id),fits=state.terrain[i]===p.habitat;recordResponse(state,3,'core:plant:'+id,HABITATS[state.terrain[i]],fits,josa(p.name,'을/를')+' 심을 자리','application');state.garden[id]=i;if(!fits)state.gardenReasons=state.gardenReasons.filter(k=>k!==id);else if(state.reasons[id]===id&&!state.gardenReasons.includes(id))state.gardenReasons.push(id);if(terrainReady(state))state.gardenReviewed=true;state.finalChecks.garden=false;save();render();if(!fits)toast(misfitNote(state,p));}
function movePlant(from,to){const here=plantAt(state,from);if(!here||from===to)return;const p=HABITAT_PLANTS.find(x=>x.id===here.id);if(plantAt(state,to)){toast('이 칸에는 다른 식물이 있어. 빈칸을 골라 줘.');return;}if(state.terrain[to]==='empty'){toast('빈 땅이야. 먼저 땅을 칠해 줘.');return;}ui.selected=p.id;ui.gardenMode='plant';
 if(here.extra){if(state.terrain[to]!==p.habitat){toast(`${p.name}에게 어울리는 땅을 골라 줘.`);return;}remember();state.gardenExtras.find(x=>x.cell===from).cell=to;save();render();return;}
 remember();plantFirst(p.id,to);}
// Pulling out the first plant hands its role to another of the same kind, if there is one.
function removePlant(from){const here=plantAt(state,from);if(!here)return;const p=HABITAT_PLANTS.find(x=>x.id===here.id);remember();if(here.extra)state.gardenExtras=state.gardenExtras.filter(x=>x.cell!==from);else{const next=state.gardenExtras.findIndex(x=>x.id===p.id);if(next>=0){state.garden[p.id]=state.gardenExtras[next].cell;state.gardenExtras.splice(next,1);}else{delete state.garden[p.id];state.gardenReasons=state.gardenReasons.filter(k=>k!==p.id);}}state.finalChecks.garden=false;save();render();toast(`${p.name} 한 ${p.unit}를 뽑았어.`);}

// 자동 진행 runs these observation steps through the student's own gesture, so its animation plays before the step is recorded.
const AUTO_HANDS={
 'field-scan':id=>$('[data-lens-bench]')?.autoScan?.(id),
 'field-dig':id=>$(`[data-dig="${id}"] .dig-cover`)?.autoRun?.(),
 'field-cut':()=>$('[data-petiole]')?.autoCut?.(),
 'field-test-model':id=>{const el=$(`[data-float-item="${id}"]`);el?.click();return !!el;},
 'field-push':id=>$(`[data-tank-model="${id}"]`)?.autoPush?.(),
 'field-bag-try':id=>{const el=$(`[data-action="field-bag-try"][data-id="${id}"]`);el?.click();return !!el;},
 'field-bag-test':()=>$('[data-bag-stage]')?.autoRain?.()
};
async function action(a,id,el){
 if(a.startsWith('field-')){const fieldResult=fieldMissionAction(state,ui,a,id);if(fieldResult!==false){save();render();if(fieldResult)toast(fieldResult);return;}}
 const result=learningAction(state,ui,a,id);
 if(result!==false){save();render();if(a==='leaf-rule')$('#leaf-sort-title')?.focus({preventScroll:true});if((a==='leaf-sort'||a==='leaf-drop')&&!result&&$('.leaf-sort.is-sorted'))($('.leaf-partner-question')||$('.learning-footer [data-action="leaf-rule"]')||$('.leaf-sort-result'))?.focus({preventScroll:true});if(a==='leaf-partner'&&state.leafPartner&&!result)$('.leaf-sort-result')?.focus({preventScroll:true});if(a==='season-review-plant')$('#season-review-title')?.focus({preventScroll:true});if(a==='season-review-answer'&&result)$('#season-review-question')?.focus({preventScroll:true});if(['season-review-answer','habitat-compare-answer','garden-review-reason','garden-review-link','bag-review-answer'].includes(a))$('.field-review-result')?.focus({preventScroll:true});if(result)toast(result);return;}
 switch(a){
 case 'press-petiole':{if(state.experiment.step<3)return;state.experiment.step=Math.max(4,state.experiment.step);ui.bubbling=true;save();render();
  // Bubbles pop where the drawn water ends, whatever the layout.
  const frame=$('.petiole-bubbles'),water=$('.lab-scene .water-level');if(frame&&water){const f=frame.getBoundingClientRect(),w=water.getBoundingClientRect();if(f.height)frame.style.setProperty('--surface',Math.max(.05,Math.min(.95,(w.top-f.top)/f.height)).toFixed(3));}
  const run=testRun;setTimeout(()=>{if(run===testRun&&state.screen==='activity'&&state.page===4){ui.bubbling=false;render();}},3200);return;}
 case 'pause-test':ui.paused=!ui.paused;render();return;
 case 'replay-test':ui.replaying=!ui.replaying;render();return;
 case 'close':dialog.close();return;
 case 'journey-mode':{const m=Math.floor(state.page/2);if(id==='explore'&&!missionDone(state,m)&&state.journeyRequired[m]&&!fieldMissionReady(state,m)){{const t=fieldTodo(state,ui);toast(t?`${t.i+1}번 ${josa(t.label,'이/가')} 남았어. 리피 말풍선을 따라 해 봐.`:'현장 임무를 마치면 다음으로 갈 수 있어.');}return;}if(challenge!==null&&id==='explore'){endChallenge(true);return;}ui.activityMode=id==='field'?'field':'explore';ui.activityFeedback='';if(id==='explore'){startPage(state.page);return;}save();render();return;}
 case 'npc-lipi':lipiDialogue();return;
 case 'journey-help':{const index=Math.floor(state.page/2);recordHint(state,index);save();lipiDialogue(index);return;}
 // 자동 진행: observation steps one at a time with a pause to watch each; stops before the student's own choices, when the screen changes, or on a second tap.
 // 버튼으로 조작하기 lives in 설정 (2026-11-18): it shows the select-then-place buttons of every field mission.
 case 'keys-mode':ui.keysMode=!ui.keysMode;if(ui.fieldMission){ui.fieldMission.keys=ui.keysMode;ui.fieldMission.feedback='';ui.fieldMission.success=false;ui.fieldMission.selected='';}render();settings();return;
 case 'teacher-auto':showAutoControl=!showAutoControl;if(!showAutoControl)ui.autoPlaying=false;render();settings();return;
 case 'auto-play':{if(!showAutoControl)return;if(dialog.open)dialog.close();if(ui.autoPlaying){ui.autoPlaying=false;render();return;}ui.autoPlaying=true;render();const where=()=>[state.screen,state.page,ui.activityMode].join(':'),start=where();let last='',repeat=0;for(let n=0;n<40&&ui.autoPlaying&&where()===start;n++){const step=activityAutoStep(state,ui);if(!step)break;const key=step.join('|');repeat=key===last?repeat+1:0;last=key;if(repeat>1)break;const hand=AUTO_HANDS[step[0]]?.(step[1]);if(hand){const t0=Date.now();while(ui.autoPlaying&&where()===start&&activityAutoStep(state,ui)?.join('|')===key&&Date.now()-t0<8000)await new Promise(resolve=>setTimeout(resolve,150));}else await action(...step);await new Promise(resolve=>setTimeout(resolve,1400));}if(ui.autoPlaying){ui.autoPlaying=false;if(state.screen==='activity')render();}return;}
 case 'tool-pack':modal('우리의 탐험 도구',renderToolPack(state),'','tools');return;
 case 'expedition-use':{const i=Number(id);recordHint(state,Math.floor(state.page/2));save();if(!Number.isInteger(i)||!missionDone(state,i))return;const plan=EXPEDITIONS[i];modal(plan.tool+'의 단서',`<div class="expedition-loot"><div class="loot-tool">${toolPicture(plan)}</div><div><p>${TOOL_ASSISTS[i]}</p></div></div>`,btn('이 단서로 탐구할게','close','primary'));return;}
 case 'journey-reward':if(missionDone(state,Math.floor(state.page/2)))showReward(Math.floor(state.page/2));return;
 case 'map-theme':modal('꽃길 꾸미기',themePicker(state));return;
 case 'map-garden':modal('내가 심은 정원',gardenGrid(true));return;
 case 'note-open':{const i=Math.max(0,Math.min(4,Number(id)||0));ui.notePage=i;const note=notebookEntry(state,i,{quizOpen:!!el?.closest('.note-quiz[open]')});modal(note.title,note.body,btn('← 앞 기록','note-open','soft',`data-id="${(i+4)%5}"`)+btn('다음 기록 →','note-open','soft',`data-id="${(i+1)%5}"`)+btn('노트 덮기','close','primary'),'notebook');return;}
 case 'note-check':{const [i,answer]=id.split(':').map(Number),question=NOTE_QUIZZES[i];if(!question||![0,1].includes(answer))return;const note=state.notebook[i];note.firstAnswer??=answer;note.answer=answer;note.attempts++;playAnswer(answer===question.answer);await save();if(!dialog.open||!el?.isConnected)return;await action('note-open',String(i),el);dialog.querySelector('[data-action="note-check"][aria-pressed="true"]')?.focus();return;}
 case 'note-sticker':{const i=ui.notePage??0;state.notebook[i].read=!state.notebook[i].read;save();await action('note-open',String(i));return;}
 case 'save-help':saveHelp();return;
 case 'save-export':downloadRecord(JSON.stringify(studentState??state,null,2),'초록정원-현재활동-보관.json');return;
 case 'save-original':if(saveStore.original!==null)downloadRecord(saveStore.original,'초록정원-저장원본-보관.json');return;
 case 'save-retry':await save();if(saveFailed)saveHelp();else{dialog.close();render();}return;
 case 'save-recover':{if(studentState!==null)return;const restored=await saveStore.recover();if(restored){cancelTest();challenge=null;delete ui.challengeGoal;takeLocks();state=restored;dialog.close();render();}else saveHelp();return;}
 case 'save-reload':location.reload();return;
 case 'asset-view':{
  const asset=ASSETS[id];if(!asset)return;
  modal(asset[0],`<figure class="asset-detail">${assetImage(id,'',true)}<figcaption>${asset[1]}</figcaption></figure>`,'','observation');
  return;
 }
 case 'lotus-observe':{
  modal('연잎에서 찾은 아이디어',`<div class="lotus-detail">
   <figure>${assetImage('lotus_leaf_whole','',true)}<figcaption>넓고 둥근 연잎</figcaption></figure>
   <figure>${assetImage('lotus_surface_diagram','',true)}<figcaption>둥글게 맺힌 물방울</figcaption></figure>
  </div><p>연잎 위에서 물방울이 굴러가. 가방 겉면도 이렇게 만들면 어떨까?</p>`,'','observation');
  return;
 }
 case 'view-ending':if(state.finished||state.legacyFinished){if(dialog.open)dialog.close();nav('ending');}return;
 case 'home':nav('home');return;
 case 'back':if(state.screen==='activity'&&state.page===7&&state.gardenFromField){startPage(6);return;}if(state.screen==='activity'&&(state.page%2===0||singleFieldRecord(state,state.page))){await action('map');return;}if(state.screen!=='home')openRoute(previousRoute(state));return;
 case 'sound':setSound(!isSoundOn());playClick();render();return;
 case 'music-toggle':if(hasMusic())setMusic(!isMusicOn());render();settings();return;
 case 'settings-map':dialog.close();nav('map');return;
 case 'settings-journal':journal();return;
 case 'sfx-toggle':setEffects(!isEffectsOn());playClick();render();settings();return;
 case 'voice-toggle':setVoice(!isVoiceOn());playClick();render();settings();return;
 case 'intro-replay':intro(true);return;
 case 'outro-replay':showStory('outro');return;
 case 'admin-unlock':state.adminUnlocked=!state.adminUnlocked;if(state.adminUnlocked){if(challenge!==null){endChallenge(false);state.adminUnlocked=true;}studentState=structuredClone({...state,adminUnlocked:false});studentMapDistance=ui.mapDistance;studentLocks=takeLocks();}else if(studentState!==null){state=restoreState(JSON.stringify(studentState));studentState=null;ui.mapDistance=studentMapDistance;takeLocks();Object.assign(ui,studentLocks);}save();render();if(dialog.open)settings();toast(state.adminUnlocked?'교사용 미리 보기 · 학생 기록에 반영되지 않아요.':'학생의 원래 진행으로 돌아왔어요.');return;
 case 'offline-prep':prepareOffline();return;
 case 'admin-next':if(state.adminUnlocked)openRoute(PAGE_ROUTES[routeIndex(state)+1]);return;
 case 'map':ui.map=Math.min(4,Math.floor(state.page/2));nav('map');return;
 case 'begin':{const page=gardenResumePage(state);if(page!==null){startPage(page);return;}intro();return;}
 case 'intro-start':dialog.close();nav('map');return;
 case 'journal':journal();return;
 case 'settings':settings();return;
 case 'certificate':certificate();return;
 case 'large-text':state.largeText=!state.largeText;save();render();settings();return;
 case 'fullscreen':try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('이 브라우저에서는 전체 화면 전환을 지원하지 않아.');}return;
 case 'reset-prompt':saveStore.changed(STORAGE_KEY);if(studentState===null&&saveFailed){saveHelp();return;}modal(TEXT.resetTitle,`<p>${TEXT.resetBody}</p>`,btn(TEXT.resetCancel,'close','soft','id="reset-cancel"')+btn(TEXT.resetConfirm,'reset','danger'));$('#reset-cancel')?.focus();return;
 case 'reset':saveStore.changed(STORAGE_KEY);if(studentState===null&&saveFailed){saveHelp();return;}cancelTest();challenge=null;delete ui.challengeGoal;state=freshState();takeLocks();state.adminUnlocked=studentState!==null;state.screen='home';ui.mapDistance=undefined;ui.undo=[];state.reportSubmitted=[];ui.map=0;save();dialog.close();render();window.scrollTo(0,0);return;
 case 'map-select':if(!openMission(state,Number(id))){explainLockedMission(Number(id));return;}mapController?.goTo(Number(id),{enter:!!el?.closest('.map-next-card')});return;
 case 'map-arrive':if(!openMission(state,Number(id))){explainLockedMission(Number(id));return;}ui.map=Number(id);missionCard();return;
 case 'map-locked-next':dialog.close();if(openMission(state,Number(id)))mapController?.goTo(Number(id),{enter:true});return;
 case 'map-overview':mapController?.toggleOverview();return;
 case 'map-pan':mapController?.toggleHand();return;
 case 'map-retry':render();return;
 case 'spatial-retry':spatialFailureShown.clear();render();return;
 case 'select-mission':if(openMission(state,Number(id))){ui.map=Number(id);nav('map');}return;
 case 'enter-mission':enterMission(ui.map);return;
 case 'challenge-start':startChallenge(Number(id));return;
 case 'guide-jump':{const it=activityGuide(state,ui)?.items.find(x=>x.key===id);if(it?.jump)await action(...it.jump);nudgeGuide(app.querySelector('main.activity'));return;}
 case 'select-plant':ui.activityFeedback='';ui.selected=id;if(HABITAT_PLANTS.some(p=>p.id===id))ui.gardenMode='plant';render();return;
 case 'season':if([0,1,2,3,4].includes(Number(id)))state.season=Number(id);break;
 case 'underground':state.underground=!state.underground;break;
 case 'garden-mode':if(id==='plant'&&!['water','grass','dry'].every(t=>state.terrain.filter(x=>x===t).length>=3)){toast('세 환경을 각각 3칸 이상 만들어 줘.');return;}ui.gardenMode=id==='plant'?'plant':'terrain';render();return;
 case 'brush':ui.brush=id;ui.gardenMode='terrain';render();return;
 case 'garden-cell':onCell(Number(id));return;
 case 'garden-move':{const [from,to]=id.split(':').map(Number);movePlant(from,to);return;}
 case 'garden-remove':removePlant(Number(id));return;
 case 'undo':{const previous=ui.undo.pop();if(previous){state.terrain=previous.terrain;state.garden=previous.garden;state.gardenExtras=previous.extras;state.gardenReasons=previous.reasons;state.finalChecks.garden=false;}break;}
 case 'edit-terrain':startPage(6);return;
 case 'surface':state.activeTestKey='';if(ui.testing||!['plain','lotus'].includes(id))return;state.design.surface=id;state.testExplanation=null;ui.replaying=false;state.finalChecks.invention=false;break;
 case 'cover':state.activeTestKey='';if(ui.testing||!['open','flap'].includes(id))return;state.design.cover=id;state.testExplanation=null;ui.replaying=false;state.finalChecks.invention=false;break;
 case 'lotus-drop':ui.lotusDrop=true;ui.lotusMicro=false;state.design.observed=true;save();render();return;
 case 'idea-apply':ui.application=id;render();return;
 case 'lotus-micro':ui.lotusMicro=!ui.lotusMicro;render();return;
 case 'design-answer':if(!state.design.observed&&!state.design.linked){toast('먼저 두 표면에 물방울을 떨어뜨려 봐.');return;}state.design.linked=id==='roll';if(id!=='roll')toast('연잎의 특징은 겉면의 물방울을 굴러가게 해. 입구는 덮개로 가릴 수 있어.');break;
 case 'baseline-design':state.design.surface='plain';state.design.cover='open';state.finalChecks.invention=false;break;
 case 'use-tested-design':if(state.tests.some(t=>t.key===designKey(state.design))){state.activeTestKey=designKey(state.design);ui.activityFeedback='같은 설계·같은 비·같은 시간의 시험 기록을 다시 사용했어. 반복 시험은 늘리지 않았어.';save();render();}return;
 case 'run-test':{if(ui.testing)return;state.activeTestKey='';const testedDesign={...state.design},run=++testRun;ui.testing=true;ui.paused=false;ui.replaying=false;state.testExplanation=null;render();let elapsed=0;while(elapsed<2100){await new Promise(resolve=>setTimeout(resolve,100));if(run!==testRun)return;if(!ui.paused)elapsed+=100;}if(run!==testRun)return;state.tests.push(testDesign(testedDesign));if(state.tests.length>30)state.tests.shift();ui.testing=false;toast(state.tests.at(-1).dry&&state.tests.at(-1).clean?'물방울이 굴러가고 수첩이 말랐어. 어떤 부품의 역할인지는 비교 결과로 확인하자.':'시험 결과가 나왔어. 부족한 기능을 보고 설계를 바꿔 봐.');break;}
 case 'edit-design':startPage(8);return;
 case 'previous':startPage(state.page-1);return;
 case 'complete':complete();return;
 case 'reward-map':dialog.close();ui.map=ui.rewardFocus??Math.floor(state.page/2);ui.mapDistance=ENTRANCES[ui.map]?.distance;nav('map');return;
 case 'next-mission':{const next=Number(id)+1;if(next>4||!openMission(state,next))return;dialog.close();ui.map=next;nav('map');return;}
 case 'reward-detail':if(missionDone(state,Number(id)))showReward(Number(id));return;
 case 'garden-theme':if(!missionDone(state,1)||!THEMES[id])return;state.gardenTheme=id;save();render();if(dialog.open){if(dialog.classList.contains('reward-dialog'))showReward(ui.rewardFocus);else modal('꽃길 꾸미기',themePicker(state));}return;
 case 'report':dialog.close();if(!state.adminUnlocked&&evidenceCount(state)!==5){toast('먼저 다섯 가지 연구 증거를 모아 줘.');return;}nav('report');return;
 case 'start-final':nav('final');return;
 case 'final-classify':state.finalChecks.classification=id==='yes';playAnswer(id==='yes');if(id!=='yes')toast('새 표본의 잎도 가늘고 길어. 우리가 정한 기준과 비교해 봐.');break;
 case 'final-habitat':if(ui.finalLock?.locked)return;ui.finalFeedback=id==='dry'?'물을 저장하는 줄기와 물이 부족한 환경을 연결했어.':'물을 저장하는 줄기는 어떤 곳에서 쓸모 있을까? 빛나는 선인장을 톡 눌러 줄기를 다시 봐.';recordResponse(state,3,'final:habitat',HABITATS[id]||id,id==='dry','새 상황 · 선인장이 사는 곳','application');state.finalChecks.habitat=id==='dry';
  // 12-26: a wrong place locks the three lands (no count, no wait); pressing the cactus again opens them.
  if(id!=='dry'&&HABITATS[id]){ui.finalLock=createChoiceLock({pick:['final-habitat'],look:['final-look']});ui.finalLock.press('final-habitat',{missed:true});}break;
 case 'final-look':if(ui.finalLock?.press('final-look')==='open'){ui.finalLock=null;ui.finalFeedback='선인장은 두꺼운 줄기에 물을 저장해 두고 오래 써. 이제 다시 골라 봐.';}break;
 case 'final-garden':state.finalChecks.garden=pageReady(state,7);if(!state.finalChecks.garden){modal('정원의 환경을 다시 확인하자','<p>바뀐 지형이나 식물 위치가 있어. 정원으로 돌아가 배치와 근거를 확인해 줘.</p>',btn('정원 확인하기','repair-garden','primary'));return;}toast('물가·들판·건조 구역의 식물 배치를 확인했어!');break;
 case 'repair-garden':dialog.close();startPage(state.gardenFromField?6:7);return;
 case 'final-invention':state.finalChecks.invention=id==='right'&&testValid(state);playAnswer(id==='right');if(id==='wrong')toast('가방의 열린 입구는 표면을 바꿔도 막히지 않아. 덮개가 필요해.');else if(!testValid(state)){modal('현재 설계를 다시 시험하자','<p>설계가 시험 뒤 바뀌었어. 지금 가방으로 시험을 완료해 줘.</p>',btn('가방 시험하러 가기','repair-test','primary'));return;}break;
 case 'repair-test':dialog.close();startPage(9);return;
 case 'power-core':if(!canFinish(state)){toast('새 식물의 환경과 내 결과물을 확인해 줘.');return;}state.finished=true;nav('ending');return;
 }
 save();render();
}
document.addEventListener('click',e=>{unlockMusic();const lockedStage=e.target.closest('.world-node[aria-disabled="true"]');if(lockedStage){e.preventDefault();explainLockedMission(Number(lockedStage.dataset.id));return;}const locked=e.target.closest('[aria-disabled="true"]');if(locked){e.preventDefault();if(locked.dataset.reason)toast(locked.dataset.reason);if(state.screen==='activity')nudgeGuide(app.querySelector('main.activity'));return;}const field=e.target.closest('[data-bud-field]');if(field&&!e.target.closest('button,.spatial-layer,.spatial-controls')){const r=field.getBoundingClientRect();playClick();action('bud-look',[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(v=>Math.min(1,Math.max(0,v)).toFixed(3)).concat([Math.round(r.width),Math.round(r.height)]).join(','));return;}const b=e.target.closest('[data-action]');if(!b||b.disabled)return;if(!['sound','sfx-toggle','music-toggle'].includes(b.dataset.action))playClick();const size=b.dataset.action==='bud-hint'?$('#season-art')?.getBoundingClientRect():null;action(b.dataset.action,size?`${Math.round(size.width)},${Math.round(size.height)}`:b.dataset.id,b);});
// The theme starts on the first press or key. Touch browsers allow audio only from the click that follows, which unlocks too.
document.addEventListener('pointerdown',unlockMusic,true);document.addEventListener('keydown',unlockMusic,true);
const SEASON_STOPS=[1,2,3,4,0];
document.addEventListener('change',e=>{if(e.target.id==='season-range')action('season',String(SEASON_STOPS[Number(e.target.value)]));});
document.addEventListener('input',e=>{if(e.target.id==='music-volume'){setMusicVolume(Number(e.target.value));$('#music-volume-value').textContent=`${getMusicVolume()}%`;}if(e.target.id==='sfx-volume'){setSfxVolume(Number(e.target.value));$('#sfx-volume-value').textContent=`${getSfxVolume()}%`;}if(e.target.id==='season-range'){state.season=SEASON_STOPS[Number(e.target.value)];$('#season-art').innerHTML=seasonArt(state.seasonPlant,state.season,state.underground&&(![3,4].includes(state.season)||!!state.seasonPrediction[state.seasonPlant]));$('#season-label').textContent=state.season===0?'다음 해 봄':SEASONS[state.season];$('#season-caption').textContent='시간을 움직이며 같은 식물의 변화를 살펴봐.';}});
// Mouse, pen and fingers share one card drag onto [data-drop] (native HTML drag ignores fingers on many tablets).
installCardDrag((id,el,at)=>{
 if(id==='cloud'){if(el.isConnected&&el.dataset.drop==='bag-spot')action('bag-cloud',el.dataset.id,el);return;}
 if(id.startsWith('tag:')){if(el.isConnected&&el.dataset.drop==='bag-tag')action('bag-tag',`${el.dataset.id}:${id.slice(4)}`,el);return;}
 if(id.startsWith('leaf:')){
  if(!el.isConnected||el.dataset.drop!=='group')return;
  const [rule,group]=el.dataset.id.split(':');
  action('leaf-sort',`${rule}:${id.slice(5)}:${group}`,el);
  return;
 }
 // Garden cards are land tiles ("terrain:water") or plants; dropping one also makes it the current tool.
 const land=id.startsWith('terrain:')?id.slice(8):null;if(land){ui.brush=land;ui.gardenMode='terrain';}else{ui.selected=id;if(HABITAT_PLANTS.some(p=>p.id===id))ui.gardenMode='plant';}
 if(el.dataset.drop==='garden-board'){spatialModule?.gardenDragEnd();const cell=spatialModule?.gardenCellAt(at.x,at.y)??document.elementFromPoint(at.x,at.y)?.closest('.garden-cell[data-id]')?.dataset.id;if(cell===undefined){render();toast('정원 땅 위에 놓아 줘.');return;}onCell(Number(cell));}
 else onCell(Number(el.dataset.id));
},{move:(id,x,y)=>spatialModule?.gardenDragOver(id,x,y),cancel:()=>spatialModule?.gardenDragEnd()});
// Pointer painting has a tap/keyboard alternative; one continuous stroke is one undo step.
document.addEventListener('pointerdown',e=>{const cell=e.target.closest('.garden-cell[data-id]');if(!cell||e.pointerType==='touch'||state.screen!=='activity'||state.page!==6||ui.gardenMode==='plant')return;paintActive=true;paintLast=Number(cell.dataset.id);remember();paintCell(paintLast,false);cell.className=`garden-cell ${ui.brush}`;e.preventDefault();});
document.addEventListener('pointermove',e=>{if(!paintActive)return;const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('.garden-cell[data-id]');if(!cell)return;const i=Number(cell.dataset.id);if(i!==paintLast){paintCell(i,false);cell.className=`garden-cell ${ui.brush}`;cell.innerHTML='<span></span>';paintLast=i;}});
document.addEventListener('pointerup',()=>{if(paintActive){paintActive=false;render();}});
document.addEventListener('pointercancel',()=>{if(paintActive){paintActive=false;render();}});
if(state.screen==='activity')startPage(state.page);else{save();render();}

// Failed assets keep an accessible description instead of a broken image icon.
document.addEventListener('error',e=>{const img=e.target;if(img instanceof HTMLImageElement&&img.dataset.asset){if(img.dataset.asset==='map_trail_v2'&&state.screen==='map'){mapController?.stop();img.remove();const failed=document.createElement('div');failed.className='map-load-error';failed.setAttribute('role','status');failed.innerHTML='<p>탐험 지도를 불러오지 못했어.<br>탐구 기록은 그대로 남아 있어.</p>'+btn('지도 다시 불러오기','map-retry','primary');app.querySelector('.stage-map')?.append(failed);return;}const replacement=document.createElement('span');replacement.className='asset-fallback';replacement.setAttribute('role','img');replacement.setAttribute('aria-label',img.alt);replacement.textContent=ASSETS[img.dataset.asset]?.[0]||'관찰 그림';img.replaceWith(replacement);}},true);

// Records stay local. Offline media still depend on previously cached resources.
const syncOnline=()=>{const badge=$('.offline-badge');if(badge)badge.hidden=navigator.onLine!==false;};
addEventListener('online',syncOnline);addEventListener('offline',syncOnline);
// Skipped on localhost so cache-first files never hide live edits; add ?sw to test it locally.
if('serviceWorker' in navigator&&location.protocol!=='file:'&&(!['localhost','127.0.0.1','[::1]'].includes(location.hostname)||new URLSearchParams(location.search).has('sw')))addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js').catch(()=>{});});
