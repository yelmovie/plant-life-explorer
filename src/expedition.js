import {missionDone} from './model.js';
import {icon} from './art.js';
import {ASSETS,assetImage} from './asset-catalog.js';

// One story connects the manipulation, the scientific evidence and its reward.
export const EXPEDITIONS=[
 {title:'리피의 뒤섞인 잎 서랍',problem:'잎 이름표가 섞여서 온실 문이 열리지 않아!',goal:'잎을 살펴보고, 같은 특징끼리 모아 줘.',letter:'먼저 확대경으로 잎의 단서를 찾고 톱니 기준으로 나눠 봐. 연구실에서는 잎 모양을 비교해서 은행잎의 새 짝을 찾아 줘.',standard:'4과03-01',tool:'관찰 렌즈',toolKey:'expedition_tool_lens',toolIcon:'zoom',use:'다음 탐구에서 겨울에도 살아 있는 가지와 땅속 뿌리를 살펴봐.',badge:'잎 탐정',change:'온실의 표본 서랍과 안내등이 돌아와.',next:'잎이 보이지 않는 겨울에도 식물은 살아 있을까?',hints:['모양과 가장자리는 서로 다른 단서야.','기준이 바뀌면 같은 잎도 다른 자리에 놓일 수 있어.']},
 {title:'사라진 봄을 찾아서',problem:'겨울 사진 뒤의 기록이 끊겼어. 봄은 어디로 갔을까?',goal:'겨울에 남은 부분과 다음 봄의 모습을 이어 줘.',letter:'시간을 움직이며 식물을 관찰하고, 같은 식물이 어떻게 변하는지 이어 줘. 두 식물이 겨울을 어떻게 견디는지도 알려 줄래?',standard:'4과03-02',tool:'계절 관찰 수첩',toolKey:'expedition_tool_camera',toolIcon:'camera',use:'다음 실험에서 바꾸기 전과 뒤를 나란히 기록해.',badge:'계절 기록가',change:'꽃돔이 깨어나고 지도에 꽃길을 꾸밀 수 있어.',next:'물 위에 사는 식물에게는 어떤 비밀이 있을까?',hints:['겨울에 잎이 보이지 않아도 뿌리와 줄기가 남아 있을 수 있어.','같은 식물의 겨울과 다음 봄을 비교해야 해.']},
 {title:'물 위에 뜨는 잎자루의 비밀',problem:'리피의 물길 기록이 비었어. 부레옥잠은 어떻게 떠 있을까?',goal:'예상하고, 물속에서 눌러 보고, 비교해 봐.',letter:'공기 모형이 뜰지 먼저 예상해 보고, 같은 물에서 두 모형을 시험해 봐. 잎자루 속 공기로 그 까닭을 설명해 주면 돼.',standard:'4과03-02',tool:'물 주는 병',toolKey:'expedition_tool_water',toolIcon:'drop',use:'다음 정원에서 물가를 직접 만들어 식물을 심어.',badge:'물길 연구원',change:'깨끗한 물길이 돌아와 정원에 물을 보낼 수 있어.',next:'이제 식물마다 살기 좋은 자리를 만들어 줄까?',hints:['부푼 부분은 잎을 받치는 잎자루야.','공기 방울은 속에 공기가 있다는 관찰 근거야. 모형과 실제 식물은 달라.']},
 {title:'우리가 만드는 살아 있는 정원',problem:'물가 식물과 마른 땅 식물의 자리가 뒤바뀌었어!',goal:'비를 내려 땅을 살펴보고, 식물을 알맞은 땅에 심어 줘.',letter:'비가 오면 빗물이 고이는 땅, 스며드는 땅, 흘러가 마르는 땅이 생겨. 식물의 특징을 떠올려 알맞은 땅에 옮겨 심어 줘.',standard:'4과03-02',tool:'정원 도구 꾸러미',toolKey:'expedition_tool_fabric',toolIcon:'leaf',use:'정원에서 찾은 식물의 특징을 다음 공방의 설계 단서로 가져가.',badge:'정원 설계자',change:'네가 만든 모양과 배치가 정원에 그대로 남아.',next:'정원 탐험에 쓸 가방도 식물에게 배워서 만들자!',hints:['부레옥잠은 물에 떠서, 벚나무는 흙에 뿌리를 내려서, 알로에는 잎에 물을 저장해서 살아.','빗물이 고인 곳·스며든 곳·흘러간 곳 중 어디가 그 식물에게 맞을까?']},
 {title:'비에도 끄떡없는 탐험 가방',problem:'비가 오면 리피의 공책이 젖어 버려!',goal:'가방마다 비를 내려 보고, 공책을 지킨 가방을 찾아 줘.',letter:'보통 가방에 비를 내려 본 다음, 연잎 겉면만 단 가방, 덮개만 단 가방, 둘 다 단 가방을 골라 비를 내려 봐. 무엇이 공책을 지켰는지 찾으면 발명 완성이야.',standard:'4과03-03',tool:'나의 탐험 가방',toolKey:'expedition_tool_bag',toolIcon:'book',use:'시험 근거를 연구 노트에 담고 친구에게 설계 이유를 알려 줘.',badge:'자연 발명가',change:'발명 공방이 깨어나고 다섯 곳을 잇는 정원을 열어.',next:'네가 찾은 식물의 비밀로 초록정원을 깨우자!',hints:['연잎처럼 만든 겉면은 물방울이 굴러가는 데 도움을 줘.','입구로 들어오는 비는 덮개가 막아. 한 부품만 단 가방과 두 부품을 다 단 가방을 견주어 봐.']},
];
export const earnedTools=s=>EXPEDITIONS.filter((_,i)=>missionDone(s,i));
export const TOOL_ASSISTS=[
 '렌즈로 겨울 사진의 땅속까지 보자. 잎이 없어도 남아 있는 부분을 다음 봄 사진과 이어 봐.',
 '수첩에 물에 넣기 전 예상과 실제 결과를 나란히 남겨 봐. 예상과 달라도 실험에서 찾은 사실이 더 중요해.',
 '물 주는 병으로 비가 온 뒤를 상상해 보자. 물이 고이는 곳과 빠지는 곳을 먼저 만들고, 식물의 특징을 이어 봐.',
 '정원 도구로 살펴본 식물의 특징을 가져왔어. 겉면과 입구 덮개는 역할이 달라. 한 부품만 바꾸어 같은 비로 시험해 보자.',
 '완성한 가방을 학교 화단 탐험에 가져간다고 생각해 봐. 네가 바꾼 부품과 시험 결과를 친구에게 설명해 줘.',
];
export function toolPicture(plan){return ASSETS[plan.toolKey]?assetImage(plan.toolKey,'expedition-tool-image'):icon(plan.toolIcon,44);}
export function renderToolPack(s){return `<div class="expedition-pack"><p>모은 도구를 눌러 다음 탐구의 단서를 찾아봐.</p><div class="expedition-tool-grid">${EXPEDITIONS.map((p,i)=>`<section class="expedition-tool ${missionDone(s,i)?'earned':'waiting'}"><div>${missionDone(s,i)?toolPicture(p):icon('lock',34)}</div><h3>${p.tool}</h3><span>${missionDone(s,i)?p.badge:`탐구 ${i+1} 완료 후`}</span><p>${missionDone(s,i)?p.use:p.goal}</p>${missionDone(s,i)?`<button class="btn soft" data-action="expedition-use" data-id="${i}">단서 보기</button>`:''}</section>`).join('')}</div></div>`;}
// Three short lines (problem, goal, reward) and one 출발 button: the steps are told in the activity itself (2026-11-17).
export function renderMissionBrief(s,i){const p=EXPEDITIONS[i];return `<div class="expedition-brief">${assetImage('mood_leaf_think','brief-leafy')}<div><div class="lipi-letter"><span class="letter-tag">리피의 부탁 · 탐구 ${i+1}</span><p>${p.problem}</p><p>${p.goal}</p></div><div class="mission-loot">${toolPicture(p)}<span>해결하면 <strong>${p.tool}</strong> + 빛씨앗</span></div></div></div>`;}
export function renderLoot(s,i){const p=EXPEDITIONS[i];return `<div class="expedition-loot"><div class="loot-tool">${toolPicture(p)}</div><div><span class="eyebrow">${p.badge}의 발견</span><h3>${p.tool} 획득!</h3><p>${p.use}</p></div></div>`;}
