// Complete a fresh record through visible controls. No progress or answer injection.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE_PATH||'C:/Users/bongb/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const output=new URL(process.env.JOURNEY_OUTPUT||'../docs/reviews/integrity-20261024/',import.meta.url);await mkdir(output,{recursive:true});
const url=process.env.JOURNEY_URL||'http://127.0.0.1:4328';
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-webgl']});
const context=await browser.newContext({viewport:{width:1180,height:820},hasTouch:true});
const page=await context.newPage();page.setDefaultTimeout(30000);
const report={started:new Date().toISOString(),url,mode:'WebGL disabled; isolated fresh browser; touch emulation and keyboard',missions:[],checks:[],errors:[],snapshots:[],layout:[]};
page.on('pageerror',e=>report.errors.push(e.message));
const selector=(name,id)=>`[data-action="${name}"]${id!==undefined?`[data-id="${id}"]`:''}`;
// Old card/slot buttons now sit in a visually hidden .lens-fallback (keyboard path); press those with focus+Enter.
const press=async loc=>{if(await loc.evaluate(el=>!!el.closest('.lens-fallback'))){await loc.focus();await page.keyboard.press('Enter');}else await loc.tap();};
const a=async(name,id,scope='')=>{await press(page.locator(scope+selector(name,id)).first());};
const close=()=>page.locator('#dialog[open] button[data-action="close"]:visible').first().tap();
const stage=n=>a('field-stage',String(n),'');
// Keyboard select-then-place. Some steps have no source card (magnifier, season string): the slot alone acts.
const place=async(item,target)=>{
 const source=page.locator(`[data-field-item="${item}"]`);
 if(await source.count()){await source.first().focus();await page.keyboard.press('Enter');}
 await page.locator(`[data-field-drop="${target}"]`).first().focus();await page.keyboard.press('Enter');
};
// Real pointer gestures (mouse pointer events drive the same handlers as a finger).
const center=async loc=>{await loc.evaluate(el=>el.scrollIntoView({block:"nearest"}));const b=await loc.boundingBox();return [b.x+b.width/2,b.y+b.height/2];};
async function stroke(points,beforeUp){await page.mouse.move(...points[0]);await page.mouse.down();for(const [x,y] of points.slice(1))await page.mouse.move(x,y,{steps:3});if(beforeUp)await beforeUp();await page.mouse.up();}
const line=([x0,y0],[x1,y1],n=12)=>Array.from({length:n+1},(_,i)=>[x0+(x1-x0)*i/n,y0+(y1-y0)*i/n]);
const ring=([cx,cy],r,turns=1,n=24)=>Array.from({length:n*turns+1},(_,i)=>[cx+r*Math.cos(i/n*2*Math.PI),cy+r*Math.sin(i/n*2*Math.PI)]);
const evidence=fn=>page.waitForFunction(fn);
// Drag the magnifier so its glass rests on a clue spot until the clue lights up.
async function lens(id,kind,[fx,fy]){
 // The bench re-renders after each clue: wait for this leaf picture (and the glass) to be laid out again, or the maths gives NaN.
 await page.waitForFunction(id=>{const i=document.querySelector(`[data-lens-leaf="${id}"] img`),g=document.querySelector('[data-lens] .field-lens-glass');return i&&g&&i.complete&&i.naturalWidth>0&&i.getBoundingClientRect().width>0&&g.getBoundingClientRect().width>0;},id);
 const [from,to]=await page.evaluate(([id,fx,fy])=>{
  const img=document.querySelector(`[data-lens-leaf="${id}"] img`),r=img.getBoundingClientRect(),nw=img.naturalWidth,nh=img.naturalHeight,k=Math.min(r.width/nw,r.height/nh),w=nw*k,h=nh*k;
  const g=document.querySelector('[data-lens] .field-lens-glass').getBoundingClientRect();
  return [[g.left+g.width/2,g.top+g.height/2],[r.left+(r.width-w)/2+fx*w,r.top+(r.height-h)/2+fy*h]];},[id,fx,fy]);
 await stroke(line(from,to,20),()=>page.locator(`[data-clue="${id}:${kind}"].found`).waitFor());
 await evidence(`JSON.parse(localStorage['green-garden-mvp-v2']).fieldEvidence.leaves.scans.${id}.includes('${kind}')`);
}
const saved=()=>page.evaluate(()=>navigator.locks.request('green-garden-mvp-v2',()=>JSON.parse(localStorage.getItem('green-garden-mvp-v2'))));
async function snap(name){await page.screenshot({path:fileURLToPath(new URL(name+'.png',output)),fullPage:true});report.snapshots.push(name);}
async function hint(){await a('journey-help');await close();}
async function enter(m){
 console.log(`enter mission ${m+1}`);
 if(await page.locator('#dialog[open]').count())await close();
 await a('map-overview');
 if(m===1)assert.equal(await page.locator('.world-node[data-id="1"] .world-label span').innerText(),'계절 꽃 온실');
 await page.locator(`.world-node[data-id="${m}"] .world-label`).tap();
 await a('enter-mission',undefined,'#dialog ');await page.locator('.field-mission').waitFor();
}
async function explore(){await a('journey-mode','explore','.learning-footer ');await page.locator('.field-mission').waitFor({state:'detached'});}
async function completePage(){const button=page.locator('.learning-footer [data-action="complete"]');assert.notEqual(await button.getAttribute('aria-disabled'),'true',await page.locator('.guide-bubble').innerText());await button.tap();}
async function missionDone(m,stamp='helped'){
 if(m===1)assert.equal(await page.locator('#dialog-title').innerText(),'계절 꽃 온실에 꽃이 다시 피어났어!');
 const state=await saved();assert.equal(state.completed[m*2],true);assert.equal(state.completed[m*2+1],true);
 assert.ok(state.stamps[stamp].includes(m),`corrected response should receive the ${stamp} stamp`);
 assert.ok(Object.values(state.learningRecords[m].responses).some(r=>r.wrong),'wrong response retained');
 for(const r of Object.values(state.learningRecords[m].responses).filter(r=>r.phase==='prediction'&&!r.firstCorrect)){
  assert.equal(r.correct,true,'observation-linked correction is retained');assert.notEqual(r.first,r.last,'first prediction remains distinct from corrected choice');
 }
 assert.match(await page.locator('#dialog').innerText(),stamp==='fixed'?/관찰하고 고쳤어/:/도움을 받아 찾았어/);
 report.missions.push({mission:m+1,completed:true,stamp,firstAndRevisionsRecorded:true});
 await snap(`mission-${m+1}-reward`);await a('reward-map',undefined,'#dialog ');
 const before=await saved();await page.reload();assert.deepEqual(await saved(),before);
 report.checks.push(`Mission ${m+1}: refresh retains progress and responses`);
}
try{
 await page.goto(url);assert.equal((await saved()).completed.some(Boolean),false);
 await a('sound');await a('begin');await page.locator('[data-story-action="exit"]').tap();
 await enter(0);
 // Hand: the magnifier rests on the maple's centre and edge; the rest use the keyboard slots.
 await page.waitForFunction(()=>[...document.querySelectorAll('[data-lens-leaf] img')].every(i=>i.complete&&i.naturalWidth));
 await lens('maple','shape',[.5,.6]);await lens('maple','edge',[.33,.33]);
 // The other four spots by their buttons on the pictures, then the comparison the student chooses (edge: maple and pine).
 for(const [id,kind] of [['pine','shape'],['pine','edge'],['camellia','shape'],['camellia','edge']]){await page.locator(`.leaf-spot[data-spot="${id}:${kind}"]`).tap();await evidence(`JSON.parse(localStorage['green-garden-mvp-v2']).fieldEvidence.leaves.scans.${id}.includes('${kind}')`);}
 await a('field-compare-open');await a('field-compare-rule','edge');await a('field-compare-leaf','maple');await a('field-compare-leaf','pine');await a('field-compare-answer','one');
 await evidence(`JSON.parse(localStorage['green-garden-mvp-v2']).fieldEvidence.leaves.compare.answer==='one'`);
 // Hand: throw the top card (maple) into the wrong basket first.
 await stage(1);assert.equal(await page.locator('[data-swipe-top]').getAttribute('data-swipe-card'),'maple');
 await stroke(line(await center(page.locator('[data-swipe-top]')),await center(page.locator('[data-swipe-bin="no"]')),8));
 await evidence(`JSON.parse(localStorage['green-garden-mvp-v2']).fieldEvidence.leaves.edge.maple==='no'`);await hint();
 // 12-26: the baskets wait; the wrong card lights up and one tap shows its edge bigger.
 await page.locator('[data-swipe-locked] .swipe-bin.choice-dim').first().waitFor();await page.locator('[data-swipe-top].look-here').tap();await page.locator('[data-swipe-top].looked').waitFor();
 for(const p of ['maple','pine','camellia']){await page.locator('[data-swipe-top][data-swipe-card="'+p+'"]').waitFor();await page.locator('[data-swipe-bin="'+(p==='pine'?'no':'yes')+'"]').tap();await evidence(`JSON.parse(localStorage['green-garden-mvp-v2']).fieldEvidence.leaves.edge.${p}==='${p==='pine'?'no':'yes'}'`);}
 // After the field the separate zoom page is skipped: a picked sort card is shown enlarged instead (12-25).
 await explore();await page.locator('main.activity-1').waitFor();assert.equal((await saved()).page,1);
 const cardWidth=()=>page.locator('[data-action="leaf-pick"][data-id="cherry"]').evaluate(el=>el.getBoundingClientRect().width);
 const overview=await cardWidth();
 await a('leaf-pick','cherry');await page.waitForTimeout(300);assert.ok(await cardWidth()>overview*1.1,'a picked card is shown enlarged');
 await a('leaf-pick','cherry');await page.waitForTimeout(300);assert.ok(Math.abs(await cardWidth()-overview)<1,'putting it back restores the card');
 const sortLeaf=async(rule,leaf,group)=>{await a('leaf-pick',leaf);await a('leaf-drop',`${rule}:${group}`);};
 assert.equal(await page.locator('[data-leaf-rule="narrow"]').count(),0);
 for(const [leaf,group] of [['cherry','yes'],['ginkgo','no'],['grass','no']])await sortLeaf('edge',leaf,group);
 await a('leaf-rule','narrow');
 assert.equal(await page.locator('[data-leaf-rule="edge"]').count(),0);
 for(const [leaf,group] of [['grass','yes'],['cherry','no'],['ginkgo','no']])await sortLeaf('narrow',leaf,group);
 assert.equal(await page.locator('.ginkgo-leaf b').innerText(),'은행잎');
 await page.evaluate(()=>document.fonts.ready);
 assert.ok(await page.locator('.leaf-partner-question').evaluate(question=>{
  const range=document.createRange();range.selectNodeContents(question);
  const hand=document.querySelector('.guide-finger svg').getBoundingClientRect();
  return [...range.getClientRects()].every(text=>hand.right<=text.left||hand.bottom<=text.top||hand.top>=text.bottom);
 }),'안내 손가락이 은행잎 질문을 가리지 않는다');
 await a('leaf-partner','cherry');assert.match(await page.locator('.leaf-sort-result').innerText(),/강아지풀.*벚나무/);
 assert.deepEqual((await saved()).leafEvidence,{},'comparison does not invent feature answers');
 await snap('leaves-classified');
 await completePage();await missionDone(0);

 await enter(1);await a('field-season-predict','tree:none');await a('field-season-predict','herb:none');
 await place('season:tree','link:tree:leaf');await hint();await place('season:tree','link:tree:trunk');
 // Hand: rub the winter soil off the herb, then pull its glowing point to the root half of next spring.
 const cover=await page.locator('[data-dig="herb"] .dig-cover').boundingBox(),rub=[];
 for(let row=0;row<4;row++)for(const x of row%2?[.95,.05]:[.05,.95])rub.push([cover.x+x*cover.width,cover.y+(row+.5)/4*cover.height]);
 await stroke(rub.flatMap((p,i)=>i?line(rub[i-1],p,10).slice(1):[p]));
 await page.locator('[data-link-handle="herb"]').waitFor();
 await stroke(line(await center(page.locator('[data-link-handle="herb"]')),await center(page.locator('[data-link-target="herb"] .link-zone.lower')),10));
 await evidence(`JSON.parse(localStorage['green-garden-mvp-v2']).fieldEvidence.seasons.links.herb==='root'`);
 for(const [n,kind] of [[1,'tree'],[2,'herb']]){
  await stage(n);
  await a('field-season-turn',kind);
  await page.locator('[data-regrow-observe]').tap();
  const observation=page.locator('#dialog[open].observation-dialog');
  await observation.locator('.asset-detail img').evaluate(img=>img.decode());
  assert.equal(await observation.locator('h2').innerText(),kind==='tree'?'벚나무 겨울눈':'씀바귀의 새눈');
  assert.doesNotMatch(await observation.innerText(),/관찰 그림|나타낸 모형|이해하기 쉽게/);
  assert.ok(await observation.evaluate(async d=>{
   await document.fonts.ready;
   const body=d.querySelector('.dialog-body'),img=d.querySelector('img'),caption=d.querySelector('figcaption');
   return [d,body].every(el=>el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1)
    &&img.clientHeight>=160&&getComputedStyle(img).objectFit==='contain'
    &&img.getBoundingClientRect().bottom<=caption.getBoundingClientRect().top+1
    &&caption.getBoundingClientRect().bottom<=d.querySelector('.dialog-actions').getBoundingClientRect().top+1;
  }),'그림과 설명, 확인 버튼이 겹치거나 넘치지 않는다');
  await snap('season-observation-'+kind);
  await a('close',undefined,kind==='tree'?'#dialog .dialog-actions ':'#dialog .dialog-top ');
 }
 await explore();assert.equal((await saved()).seasonPrediction.cherry,'none');
 assert.equal((await saved()).page,3);assert.equal((await saved()).seasonalRecords.length,0);
 await a('season-review-answer','bud');assert.equal((await saved()).seasonReviewCherry,true);await snap('season-cherry-discovery');
 await a('season-review-plant','sowthistle');
 await a('season-review-answer','root');assert.equal((await saved()).seasonCompareAnswer,'parts');await snap('season-discovery');
 await completePage();await missionDone(1);

 await enter(2);
 // Hand: push the air model's switch down (sink).
 const knob=await center(page.locator('[data-heft="air"] .sw-knob'));await stroke(line(knob,[knob[0],knob[1]+80],8));
 await evidence(`JSON.parse(localStorage['green-garden-mvp-v2']).fieldEvidence.float.predictions.air==='sink'`);await place('model:solid','predict:float');await stage(1);
 for(const model of ['air','solid']){await page.locator('[data-float-item="'+model+'"]').tap();await evidence(`JSON.parse(localStorage['green-garden-mvp-v2']).fieldEvidence.float.tested.includes('${model}')`);}await stage(2);
 await hint();const pet=await page.locator('[data-petiole]').boundingBox();
 await stroke(line([pet.x+pet.width*.21,pet.y+pet.height*.875],[pet.x+pet.width*.89,pet.y+pet.height*.125],36));
 await page.locator('.float-lab[data-phase="reason"]').waitFor();await page.locator('[data-tank-model="air"]').tap();
 await evidence(`JSON.parse(localStorage['green-garden-mvp-v2']).fieldEvidence.float.reason==='air'`);
 // The field cut already showed the petiole's air, so the repeated lab page is skipped.
 await explore();assert.equal((await saved()).page,4);await a('press-petiole',undefined,'.lab-dock ');await a('experiment-answer','air');await completePage();
 assert.equal(await page.locator('.habitat-compare-card').count(),3);await a('habitat-compare-answer','aloe');
 await snap('habitats-linked');await completePage();await missionDone(2);

 // One cloud tap rains on the bare beds; the three picture tags go on the beds they describe.
 // The picture tags stay hidden until the rain stops, so wait for them before dragging.
 await enter(3);await a('field-garden-ground');await page.locator('.garden-tags').waitFor();for(const [env,z] of [['water','pond'],['grass','meadow'],['dry','ridge']])await place('environment:'+env,'environment:'+z);
 await evidence(`(g=>g.pond==='water'&&g.meadow==='grass'&&g.ridge==='dry')(JSON.parse(localStorage['green-garden-mvp-v2']).fieldEvidence.garden.environments)`);
 // A wrong bed refuses the plant; Leafy's hint, then the right beds.
 await stage(1);await place('plant:hyacinth','plant:ridge');assert.deepEqual((await saved()).fieldEvidence.garden.plants,{});await hint();
 // 12-26: the plant cards wait until the lit bed is looked at again (keyboard here).
 assert.equal(await page.locator('[data-field-item^="plant:"][aria-disabled="true"]').count(),3);await page.locator('.field-mission .look-here[data-id="bed:ridge"]').focus();await page.keyboard.press('Enter');
 await page.locator('.field-mission .look-here').waitFor({state:'detached'});
 for(const [plant,zone] of [['hyacinth','pond'],['cherry','meadow'],['aloe','ridge']])await place('plant:'+plant,'plant:'+zone);
 await stage(2);await a('field-garden-rain');await explore();assert.equal((await saved()).page,6);
 await page.locator('.garden-frame[data-spatial="garden"]').waitFor();
 assert.match(await page.locator('.learning-footer [data-action="complete"]').innerText(),/까닭 이어 보기/);
 await completePage();await page.locator('[data-garden-link]').waitFor();
 await evidence("JSON.parse(localStorage['green-garden-mvp-v2']).page===7");
 assert.deepEqual((await saved()).garden,{hyacinth:6,cherry:8,aloe:10});
 await stroke(line(await center(page.locator('[data-action="garden-review-pick"][data-id="cherry"] .garden-link-point')),await center(page.locator('[data-action="garden-review-reason"][data-id="cherry"] .garden-link-point')),12));
 await evidence("JSON.parse(localStorage['green-garden-mvp-v2']).gardenReview?.explained");
 assert.equal((await saved()).garden.cherry,8);
 await snap('garden-reviewed');await completePage();await missionDone(3);

 await enter(4);await a('field-bag-predict','surface');
 // Hand: one cloud tap rains on the first bag.
 const rain=async n=>{const [cx,cy]=await center(page.locator('[data-bag-cloud]'));await page.mouse.click(cx,cy);await evidence(`JSON.parse(localStorage['green-garden-mvp-v2']).fieldEvidence.bag.tests.length===${n}`);};
 await rain(1);await snap('bag-plain-test');
 await stage(1);
 // 12-25: step 2 opens at the drop desk. The drop is dragged onto the lotus leaf; the cloth is pressed.
 await stroke(line(await center(page.locator('.leaf-drop-token')),await center(page.locator('[data-field-drop="surface:lotus"]')),10));
 await page.locator('.drop-lotus.seen').waitFor();await a('field-drop','surface:cloth');await a('field-leaf-drop','go');await page.locator('.bag-picks').waitFor();
 // One tap on a bag card puts that bag on the stand and rains on it by itself.
 for(const [k,n] of [['lotus:open',2],['plain:flap',3],['lotus:flap',4]]){await a('field-bag-try',k);await evidence(`JSON.parse(localStorage['green-garden-mvp-v2']).fieldEvidence.bag.tests.length===${n}`);}
 const trials=(await saved()).fieldEvidence.bag.tests;assert.deepEqual(trials.map(t=>t.notebookDry),[false,false,false,true]);assert.deepEqual(trials.map(t=>t.rolls),[false,true,false,true]);
 await explore();assert.equal((await saved()).page,9);assert.equal((await saved()).testPrediction,'surface');
 // 12-25: the review is the cloud play. One drag, then the spot buttons; both weak spots bring out the both-parts bag.
 assert.equal(await page.locator('.cloud-bag').count(),2);assert.equal(await page.locator('[data-action="bag-review-answer"]').count(),0);
 await stroke(line(await center(page.locator('.cloud-home .review-cloud')),await center(page.locator('[data-action="bag-cloud"][data-id="lotus:opening"]')),10));
 await page.locator('.cloud-bag[data-cloud-bag="lotus"].wet').waitFor();
 await a('bag-cloud','cover:opening');await a('bag-cloud','cover:cloth');
 // 12-26: a tag for each bag (dragged, then pressed) before the both-parts bag comes out.
 assert.equal(await page.locator('.cloud-bag[data-cloud-bag="both"]').count(),0);await page.waitForTimeout(400);
 await stroke(line(await center(page.locator('[data-drag="tag:opening"]')),await center(page.locator('[data-drop="bag-tag"][data-id="lotus"]')),10));
 await page.locator('.cloud-bag[data-cloud-bag="lotus"] .bag-tag-placed').waitFor();await page.waitForTimeout(400);
 await a('bag-tag-pick','cloth');await a('bag-tag','cover');await page.locator('.cloud-bag[data-cloud-bag="both"]').waitFor();
 // The cloud goes back home after each rain, so it can be dragged again; the both-parts bag needs both spots.
 await stroke(line(await center(page.locator('.cloud-home .review-cloud')),await center(page.locator('[data-action="bag-cloud"][data-id="both:opening"]')),10));
 assert.equal(await page.locator('.bag-review-board .field-review-result').count(),0,'한 곳만으로는 끝나지 않는다');
 // A tap within 350ms of a drag's end is taken as that drag's click (card-drag.js), so let it pass first.
 await page.locator('.cloud-bag[data-cloud-bag="both"].dry').waitFor();await page.waitForTimeout(400);await a('bag-cloud','both:cloth');await page.locator('.bag-review-board .field-review-result').waitFor();
 await snap('invention-compared');await completePage();await missionDone(4,'fixed');
 await a('report');await a('note-open','4');await a('note-sticker');await page.locator('.note-quiz summary').tap();await a('note-check','4:0');await a('note-check','4:1');await close();
 await a('note-open','4');assert.equal(await page.locator('[data-action="note-sticker"]').getAttribute('aria-pressed'),'true');await page.locator('.note-quiz summary').tap();assert.match(await page.locator('.note-quiz-feedback').innerText(),/맞아/);await snap('notebook-records');await close();
 const before=await saved();await page.reload();assert.deepEqual(await saved(),before);await a('note-open','4');assert.equal(await page.locator('.note-read-sticker.stuck').count(),1);await close();
 await a('start-final');await a('final-habitat','water');await page.locator('.final-cactus-look.look-here').waitFor();await a('final-look');await a('final-habitat','dry');await a('power-core');await page.locator('[data-story-action="exit"]').tap();
 assert.equal((await saved()).finished,true);await snap('ending');
 await a('home');await a('begin');await page.locator('main.activity-9').waitFor();await a('settings');await a('settings-journal',undefined,'#dialog[open] ');await a('note-open','4');assert.equal(await page.locator('.note-read-sticker.stuck').count(),1);await close();
 report.checks.push('Fresh completion: 5 field missions, carried observations, new plant application, ending and research notebook; home/re-entry retains notebook');
 report.finalState=await saved();
 await writeFile(new URL('completed-test-record.json',output),JSON.stringify(report.finalState,null,2));
 assert.deepEqual(report.errors,[]);
}catch(error){report.failure=error.stack;process.exitCode=1;try{await snap('failure');report.failureState=await saved();report.failureText=(await page.locator('body').innerText()).slice(-5000);}catch{}}
finally{report.finished=new Date().toISOString();await writeFile(new URL('journey.json',output),JSON.stringify(report,null,2));await browser.close();}
console.log(JSON.stringify({missions:report.missions.length,checks:report.checks,errors:report.errors,failure:report.failure}));
