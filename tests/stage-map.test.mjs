import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshState,missionDone,rewardCount,MISSIONS} from '../src/model.js';
import {nextMapMission,mapPrerequisite,worldMap,REWARDS} from '../src/rewards.js';
import {TRAIL,TRAIL_LENGTH,ENTRANCES,projectToTrail,trailPoint} from '../src/stage-map.js';
import {voiceSrc} from '../src/voice-lines.js';
import {ASSETS} from '../src/asset-catalog.js';
import {PLANT_CONCEPTS} from '../src/plant-concepts.js';

test('계절 꽃 온실 이름과 보상, 잠금 안내, 연잎 설명에 맞는 음성을 연결한다',()=>{
  const name='계절 꽃 온실';
  for(const entry of [MISSIONS[1].name,REWARDS[1].name,ASSETS.reward_seasons[0],ASSETS.bg_m2_1_seasons[0]]){
    assert.equal(entry,name);
  }
  assert.equal(voiceSrc(REWARDS[1].title),'/assets/audio/lipi-reward-1-title.mp3');
  assert.equal(voiceSrc(`먼저 ${name} 탐구를 마쳐 줘.`),'/assets/audio/lipi-locked-1.mp3');
  const caption=PLANT_CONCEPTS[4].frames[0][2];
  assert.equal(caption,'연잎 위에는 물방울이 둥글게 맺혀 굴러가.');
  assert.equal(voiceSrc(caption),'/assets/audio/lipi-concept-4-0.mp3');
});

test('다음 목적지는 완료 개수가 아니라 실제 선행 탐구로 결정한다',()=>{
  const s=freshState();s.completed[4]=s.completed[5]=true;
  assert.equal(nextMapMission(s),0);assert.equal(mapPrerequisite(s,4),0);
  s.completed[0]=s.completed[1]=true;
  assert.equal(nextMapMission(s),1);assert.equal(mapPrerequisite(s,4),1);
  assert.match(worldMap(s),/data-reason="계절 꽃 온실을 깨우면 열려/);
  assert.match(worldMap(s),/data-id="1" aria-current="step"/);
});
test('다섯 출입구는 순서대로 같은 길 위에 있으며 이동이 보상을 만들지 않는다',()=>{
  const s=freshState();let previous=-1;
  for(const e of ENTRANCES){assert.ok(e.distance>previous);assert.ok(e.gap<.001);const p=trailPoint(e.distance);assert.ok(Math.hypot(p.x-e.x,p.y-e.y)<.001);previous=e.distance;}
  for(let d=0;d<=TRAIL_LENGTH;d+=7){const p=trailPoint(d),projected=projectToTrail(p.x,p.y);assert.ok(projected.gap<.001);assert.ok(Math.abs(projected.distance-d)<.001);}
  assert.equal(rewardCount(s),0);assert.equal(missionDone(s,0),false);
});
test('강을 가로지르는 탭은 강 위 좌표로 순간이동하지 않는다',()=>{
  const p=projectToTrail(1030,670);assert.ok(p.gap>90);
  assert.deepEqual([trailPoint(-100).x,trailPoint(-100).y],TRAIL[0]);
  const end=trailPoint(TRAIL_LENGTH+100);assert.ok(Math.hypot(end.x-TRAIL.at(-1)[0],end.y-TRAIL.at(-1)[1])<.001);
});
