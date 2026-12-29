// All settings-page wording lives here (iscream-settings order). Screen text uses 해요체.
// APP_VERSION must equal package.json version — tests/settings.test.mjs and scripts/build.mjs check it.
export const APP_NAME='초록정원 연구기지';
export const APP_VERSION='0.5.4';
export const CREDIT_LINE=`${APP_NAME} v${APP_VERSION} · 기획·제작: 옐샘 & ⓒ 아이스크림미디어`;
// Classroom demo gate only. Visible in client source, so it never protects data.

export const CURRICULUM='2022 개정 과학과 교육과정(교육부 고시 제2022-33호) 「(3) 식물의 생활」';
// 원문 그대로. 바꿔 쓰지 않는다.
export const STANDARDS=[
 ['4과03-01','여러 가지 식물을 관찰하여 특징에 따라 식물을 분류할 수 있다.'],
 ['4과03-02','다양한 환경에 서식하는 식물을 조사하여 식물의 생김새와 생활 방식이 환경과 관련되어 있음을 설명할 수 있다.'],
 ['4과03-03','식물의 특징을 이용하여 일상생활에서 활용할 수 있는 생활용품을 설계하여 협력적으로 소통할 수 있다.'],
];

export const TEXT={
 title:'설정',
 music:'배경 음악',musicVolume:'배경 음악 크기',musicAbsent:'이 탐구에는 배경 음악이 없어요. 관찰에 집중하며 효과음만 들을 수 있어요.',
 map:'탐험 지도',journal:'연구 노트',toolPack:'탐험 도구',
 sfx:'효과음',sfxVolume:'효과음 크기',voice:'목소리',on:'켜짐',off:'꺼짐',
 largeText:'전자칠판용 큰 글자',fullscreen:'전체 화면 전환',keysMode:'현장 임무를 버튼으로 조작',
 intro:'이 탐험을 하는 이유 다시 보기',
 ending:'엔딩 다시 보기',endingLocked:'끝까지 마치면 볼 수 있어요.',
 saveFailed:'자동 저장을 사용할 수 없어요. 브라우저 저장 설정을 확인해 주세요.',
 reset:'탐험 기록 초기화',close:'닫기',
 resetTitle:'탐구 기록을 초기화할까요?',
 resetBody:'이 기기에 저장된 잎 관찰·분류 기록, 계절 사진 기록, 잎자루 실험 기록, 내가 만든 정원과 꽃길, 가방 설계와 시험 기록, 모은 빛씨앗, 큰 글자 설정이 모두 지워져요. 소리 설정은 그대로 남아요.',
 resetCancel:'취소',resetConfirm:'기록 지우기',
 unlock:'전체 단계 해금 · 한 번에 열기',unlockOn:'전체 단계 해금 종료',
 offlinePrep:'수업 전 오프라인 준비',offlinePrepDone:'오프라인 준비 완료',
 offlinePrepUnavailable:'이 주소에서는 오프라인 저장을 쓸 수 없어요. 수업용 배포 주소에서 한 번 연 뒤 다시 눌러 주세요.',
 offlinePrepFailed:'일부 파일을 받지 못했어요. 연결이 안정된 뒤 다시 누르면 남은 파일만 받아요.',
};

const APP_INFO=[
 ['탐험 목적','잎·계절·환경·정원·발명 다섯 탐구를 하고, 관찰한 특징을 근거로 식물을 설명하는 힘을 연습해요.'],
 ['미션 보상','현장 임무와 연구 기록을 마치면 도구와 빛씨앗을 받아요. 모은 도구로 다음 탐구의 단서를 꺼내고, 다섯 장소를 모두 깨우면 탐험 일기와 연구 노트로 나의 발견을 돌아봐요.'],
 ['남는 배움','잎을 관찰해 찾은 특징, 환경에 맞춰 만든 정원, 식물에서 생각해 낸 가방 설계와 시험 결과가 연구 노트에 남아요.'],
];
const STUDENT_GUIDE=[
 '시작 화면의 「리피와 탐험 시작」을 누르고 리피와 길을 따라 다음 연구 장소로 가요.',
 '리피의 부탁을 읽고 구역마다 두세 단계의 현장 임무를 해요. 끌어 옮기고, 순서를 잇고, 조립하고, 시험한 뒤 발견을 연구 노트에 담아요.',
 '탐구를 마치면 장소가 깨어나고 도구와 빛씨앗을 받아요. 탐험 도구를 열면 모은 도구로 다음 단서를 꺼낼 수 있어요. 기록은 이 기기에 자동 저장돼요.',
 '마지막 탐구를 마치면 엔딩과 설정의 인증서 받기에서 A4 가로로 인쇄하거나 PNG로 저장해요. 학교·학년·반·번호·이름은 출력한 뒤 손으로 적어요.',
 '터치로 대상을 고른 뒤 놓을 곳을 눌러요. 키보드는 Tab으로 옮기고 Enter로 골라요.',
 '단면과 확대 그림은 원리를 보여 주려고 단순하게 나타낸 모형이에요. 실제 크기와는 달라요.',
];
const TEACHER_GUIDE=[
 '활동 기록은 서버로 보내지 않고 이 브라우저에만 저장돼요.',
 '사이트 데이터를 지우면 기록도 사라져요.',
];
const NOTICE=[
 '캐릭터·배경·장식은 프로젝트 자체 AI 생성 이미지입니다.',
 '인증서 테두리는 2026-11-22 Codex(GPT 이미지)로 만든 프로젝트용 장식 그림입니다.',
 '장면 그림은 실제 현장 사진이 아닌 학습용 재현 이미지입니다. 단면과 확대 그림은 실제 크기·축척과 다릅니다.',
 '공유 미리 보기의 로고와 캐릭터 원안도 기획자가 생성형 AI로 만든 이미지입니다.',
 '메인·엔딩 배경 음악 2곡은 기획자가 Suno로 만든 프로젝트 자체 AI 생성 음원입니다. 효과음은 앱 코드에서 직접 만든 짧은 소리와, 저작권이 없는 CC0 공개 효과음 19개(지도 전투·성취 카드·발자국·장소 열림·정답 소리, freesound·Kenney, 출처는 assets/CREDITS.md)입니다. 목소리가 켜져 있으면 영상 재생 중에 배경 음악이 멈춥니다. 목소리를 끄면 영상은 소리 없이 나오고 배경 음악은 계속 나옵니다.',
 '일부 입체 식물은 Meshy AI로 생성한 뒤 가공한 모형입니다. 그림과 입체 모형은 원리를 이해하기 쉽게 단순화했습니다.',
 '출처와 라이선스 상세 내용은 assets/CREDITS.md에서 확인할 수 있습니다.',
];
const SOURCES=[
 ['교육 내용 참고',['미국 플로리다대학교 IFAS · ask.ifas.ufl.edu','미국 국립독성프로그램 NTP · ntp.niehs.nih.gov','연잎 표면 연구 · Planta, 1997']],
 ['프로그램과 글꼴',['Three.js r181 · MIT License','나눔스퀘어네오 · NAVER · SIL Open Font License 1.1']],
];
const RIGHTS=[
 '기획·제작: 옐샘 & ⓒ 아이스크림미디어',
 '앱 화면 캡처·자체 제작 일러스트·자체 제작 음원은 무단 복제·재배포·전용·상업적 이용을 금지합니다.',
 'Three.js(MIT)·글꼴(나눔스퀘어네오 — SIL OFL 1.1)과 참고 자료의 저작권은 각 원저작자와 소장 기관에 있으며, 각 자료의 이용 조건을 따릅니다.',
 '교육 내용 구성 참고: 미국 플로리다대학교 IFAS(ask.ifas.ufl.edu), 미국 국립독성프로그램 NTP(ntp.niehs.nih.gov), Planta(1997, 연잎 표면 연구).',
];

const fold=(key,title,body)=>`<details class="settings-fold" data-key="${key}"><summary>${title}</summary><div class="settings-fold-body">${body}</div></details>`;
const lines=list=>list.map(t=>`<p>${t}</p>`).join('');
// Hidden entirely while the list is empty.
export function standardsSection(list=STANDARDS){
 if(!list.length)return '';
 return fold('standards','성취기준',`<p>${CURRICULUM}과 연계한 탐구 보조 활동이에요.</p><ul class="standards-list">${list.map(([code,text])=>`<li><strong>[${code}]</strong> ${text}</li>`).join('')}</ul>`);
}
export const appInfoSection=(tools='')=>fold('info','앱 정보 · 배움과 보상',`<dl class="settings-info">${APP_INFO.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="settings-credit">${CREDIT_LINE}</p>${tools}`);
export const studentSection=()=>fold('student','학생용 가이드',lines(STUDENT_GUIDE));
// teacherTools: the one-tap unlock-all demo tool, built by app.js.
export const teacherSection=teacherTools=>fold('teacher','교사용 가이드',lines(TEACHER_GUIDE)+standardsSection()+fold('tools','교사용 도구',teacherTools));
export const noticeSection=()=>fold('notice','이미지·소리·저작권 고지',lines(NOTICE)+fold('sources','자료 출처 모아 보기',`<p>미션 화면에는 출처를 표시하지 않고 이곳에 모아 두었습니다.</p>${SOURCES.map(([group,items])=>`<h4>${group}</h4><ul>${items.map(i=>`<li>${i}</li>`).join('')}</ul>`).join('')}`)+`<div class="settings-rights">${lines(RIGHTS)}</div>`);
