// 12-26: a 다시 도전 runs on a copy of the record and keeps the real one aside. A record swapped in during it
// (기록 지우기, 마지막 정상 기록으로 복구) must end the challenge first, or leaving it brings the old record back.
// Run against a QA port (never the students' address): JOURNEY_URL, PLAYWRIGHT_MODULE_PATH, BROWSER_EXECUTABLE.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE_PATH);
const url=process.env.JOURNEY_URL,browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
const KEY='green-garden-mvp-v2',checks=[],errors=[];
// Seed on a non-app page of the QA origin: place 1 done (A); the backup (B) also has place 2 done.
async function open(withBackup){
 const context=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true}),page=await context.newPage();page.setDefaultTimeout(15000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url+'/assets/CREDITS.md');
 await page.evaluate(async([k,b])=>{const M=await import('/src/model.js'),s=M.freshState();s.completed[0]=s.completed[1]=true;s.screen='map';for(const x of ['green-garden-sound','green-garden-music','green-garden-voice'])localStorage.setItem(x,'off');localStorage.setItem(k,JSON.stringify(s));if(b){s.completed[2]=s.completed[3]=true;localStorage.setItem(k+'-last-good',JSON.stringify(s));}},[KEY,withBackup]);
 // Full storage from the first app save on (the backup B stays), until the test lets saves through.
 if(withBackup)await page.addInitScript(k=>{window.full=true;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key===k+'-last-good'&&window.full)throw new DOMException('full','QuotaExceededError');return set.call(this,key,value);};},KEY);
 await page.goto(url);await page.locator('main').waitFor();await page.waitForTimeout(500);return {context,page};
}
const tap=(page,sel)=>page.locator(sel).first().tap();
const saved=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).completed.slice(0,4),KEY);
async function challenge(page){
 const go=page.locator('[data-action="begin"],[data-action="resume"],[data-action="continue"]').first();if(await go.isVisible().catch(()=>false)){await go.tap();await page.waitForTimeout(800);}
 if(await page.locator('[data-story-action="exit"]').isVisible().catch(()=>false))await tap(page,'[data-story-action="exit"]');
 await tap(page,'[data-action="map-overview"]');await page.locator('.world-node[data-id="0"] .world-label').tap();
 await tap(page,'#dialog [data-action="challenge-start"]');await page.locator('.field-mission').waitFor();await page.waitForTimeout(500);
}
const askReset=async page=>{await tap(page,'[data-action="settings"]');await page.locator('#dialog[open]').waitFor();await tap(page,'#dialog [data-action="reset-prompt"]');await tap(page,'#dialog [data-action="reset"]');await page.waitForTimeout(800);};
try{
 {
  const {context,page}=await open(false);await challenge(page);await askReset(page);
  assert.deepEqual(await saved(page),[false,false,false,false],'기록 지우기 during a challenge empties the saved record');
  await page.locator('[data-action="begin"]').waitFor();assert.equal(await page.locator('[data-action="resume"],[data-action="continue"]').count(),0,'and the start screen offers no record to continue');
  checks.push('기록 지우기 during 다시 도전: the save is emptied and the start screen begins anew');await context.close();
 }
 {
  // A failed save opens the 기록 보관·복구 help; 기록 지우기 then stays in the challenge, and the backup it restores stays restored.
  const {context,page}=await open(true);
  await page.locator('[data-action="save-help"]').waitFor();await challenge(page);
  await tap(page,'[data-action="settings"]');await page.locator('#dialog[open]').waitFor();await tap(page,'#dialog [data-action="reset-prompt"]');await page.waitForTimeout(500);
  assert.equal(await page.locator('#dialog[open] [data-action="save-recover"]').count(),1,'with a failed save, 기록 지우기 shows the save help instead');
  assert.equal(await page.locator('.field-mission').count(),1,'and the challenge goes on behind it');
  await page.evaluate(()=>{window.full=false;});await tap(page,'#dialog[open] [data-action="save-recover"]');await page.waitForTimeout(900);
  assert.deepEqual(await saved(page),[true,true,true,true],'the restored backup is still the saved record after the challenge ends');
  checks.push('마지막 정상 기록으로 복구 during 다시 도전: the restored record is kept, and a failed save keeps 기록 지우기 from ending the challenge');await context.close();
 }
 assert.deepEqual(errors,[],'no page errors');
 console.log(JSON.stringify({checks,errors}));
}catch(error){console.error(JSON.stringify({checks,errors,failure:error.stack||error.message}));process.exitCode=1;}
finally{await browser.close();}
