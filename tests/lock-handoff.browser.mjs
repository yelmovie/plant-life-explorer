// 12-26: a wrong-pick lock lives only on screen (ui), never in the save. It must not pass to another record:
// 기록 지우기 drops it, and the teacher preview sets the student's lock aside and gives it back on return.
// Run against a QA port (never the students' address): JOURNEY_URL, PLAYWRIGHT_MODULE_PATH, BROWSER_EXECUTABLE.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE_PATH);
const url=process.env.JOURNEY_URL,browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
const checks=[],errors=[];
// Seed on a non-app page of the QA origin so the app cannot write over it, then open the app.
const SEED=`const imp=u=>import(u);const M=await imp('/src/model.js');const s=M.freshState();for(const k of ['green-garden-sound','green-garden-music','green-garden-voice'])localStorage.setItem(k,'off');`;
async function open(body){
 const context=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true}),page=await context.newPage();page.setDefaultTimeout(15000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url+'/assets/CREDITS.md');await page.evaluate(new Function(`return (async()=>{${SEED}${body};localStorage.setItem('green-garden-mvp-v2',JSON.stringify(s));})()`));
 await page.goto(url);await page.locator('main').waitFor();await page.waitForTimeout(500);return {context,page};
}
const tap=(page,sel)=>page.locator(sel).first().tap();
const close=async page=>{await page.keyboard.press('Escape');await page.waitForTimeout(250);if(await page.locator('#dialog[open]').count())await tap(page,'#dialog[open] [data-action="close"]');};
const lit=page=>page.evaluate(()=>({look:document.querySelectorAll('.look-here').length,dim:document.querySelectorAll('.choice-dim,[data-swipe-locked]').length,card:document.querySelector('.look-card')?.textContent.trim()||''}));
const settings=async page=>{await tap(page,'[data-action="settings"]');await page.locator('#dialog[open]').waitFor();};
async function preview(page){await settings(page);await page.locator('details[data-key="teacher"]>summary').click();await page.locator('details[data-key="tools"]>summary').click();await tap(page,'[data-action="admin-unlock"]');await page.waitForTimeout(300);await close(page);await page.waitForTimeout(400);}
const MISSION1=`s.page=0;s.screen='activity';s.journeyRequired[0]=true;const F=await imp('/src/field-missions-state.js');s.fieldEvidence=F.normalizeFieldEvidence({leaves:{scans:{maple:['shape','edge'],pine:['shape','edge'],camellia:['shape','edge']},compare:{rule:'edge',pair:['maple','pine'],answer:'one'}}})`;
const PAGE1=`const {fieldMissionAction:f}=await imp('/src/field-missions.js');const {carryFieldEvidence}=await imp('/src/field-bridge.js');s.page=0;s.journeyRequired[0]=true;const u={};for(const id of ['maple','pine','camellia'])for(const k of ['shape','edge'])f(s,u,'field-scan',id+':'+k);for(const [a,id] of [['field-compare-rule','edge'],['field-compare-leaf','maple'],['field-compare-leaf','pine'],['field-compare-answer','one'],['field-sort','edge:maple:yes'],['field-sort','edge:pine:no'],['field-sort','edge:camellia:yes']])f(s,u,a,id);carryFieldEvidence(s,0);s.completed[0]=true;s.page=1;s.screen='activity'`;
try{
 {
  // 1구역 현장: a wrong basket locks the sort; 기록 지우기 and a new start of the same place find it open.
  const {context,page}=await open(MISSION1);
  await page.locator('[data-swipe-top]').waitFor();await page.waitForTimeout(400);await tap(page,'[data-swipe-bin="no"]');await page.locator('[data-swipe-top].look-here').waitFor();
  await settings(page);await tap(page,'#dialog [data-action="reset-prompt"]');await tap(page,'#dialog [data-action="reset"]');await page.locator('[data-action="begin"]').waitFor();
  await tap(page,'[data-action="begin"]');await tap(page,'[data-story-action="exit"]');
  await tap(page,'[data-action="map-overview"]');await page.locator('.world-node[data-id="0"] .world-label').tap();await tap(page,'#dialog [data-action="enter-mission"]');await page.locator('.field-mission').waitFor();await page.waitForTimeout(500);
  const after=await lit(page),say=await page.locator('.guide-bubble').innerText();
  assert.deepEqual([after.look,after.dim],[0,0],'a new record starts the field with nothing locked');assert.doesNotMatch(say,/빛나는/,'and Leafy does not ask to look again');
  checks.push('기록 지우기 after a field lock: the same field opens with nothing lit or dimmed');await context.close();
 }
 {
  // 1쪽 기록: the student's lock waits while the teacher previews, the preview's own lock stays in the preview.
  const {context,page}=await open(PAGE1);
  await page.locator('.leaf-sort').waitFor();await tap(page,'[data-action="leaf-pick"][data-id="ginkgo"]');await tap(page,'[data-action="leaf-drop"][data-id="edge:yes"]');await page.locator('.look-card').waitFor();
  assert.match((await lit(page)).card,/은행나무/);
  await preview(page);assert.deepEqual(await lit(page),{look:0,dim:0,card:''},'the preview does not open on the student\'s lock');
  await tap(page,'[data-action="leaf-pick"][data-id="grass"]');await tap(page,'[data-action="leaf-drop"][data-id="edge:yes"]');await page.locator('.look-card').waitFor();assert.match((await lit(page)).card,/강아지풀/);
  await preview(page);await page.locator('.look-card').waitFor();const back=await lit(page);
  assert.match(back.card,/은행나무/,'back from the preview the student finds their own lock, not the teacher\'s');assert.equal(back.look,1);
  checks.push('Teacher preview: the student lock is set aside and returned; the preview lock does not reach the student record');await context.close();
 }
 assert.deepEqual(errors,[]);
}catch(error){console.error(error.stack);process.exitCode=1;}
finally{await browser.close();}
console.log(JSON.stringify({checks,errors}));
