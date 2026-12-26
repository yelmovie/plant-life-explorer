import test from 'node:test';import assert from 'node:assert/strict';
import {bindFingerTaps} from '../src/finger-taps.js';
// A palm (first finger) rests on the screen while finger 2 taps, slides or stays.
function harness(){
 const on=[],clicks=[],state={carrying:false};
 const win={document:{querySelector:()=>state.carrying||null},MouseEvent:class{constructor(type,o){Object.assign(this,o,{type});}},addEventListener:(type,f,o)=>on.push({type,f,first:o===true||!!o?.capture})};
 bindFingerTaps(win);
 const fire=(type,e)=>{let stopped=false;const ev={type,isTrusted:true,pointerType:'touch',preventDefault(){},stopImmediatePropagation(){stopped=true;},...e};
  for(const first of [true,false])for(const l of on)if(l.type===type&&l.first===first&&!stopped)l.f(ev);
  if(type==='click'&&!stopped)clicks.push(ev.detail);};
 const button=(more={})=>{const b={isConnected:true,closest:s=>s===':disabled'?(more.disabled?b:null):more.plain?null:b,dispatchEvent:e=>fire('click',{...e,isTrusted:false,timeStamp:0})};return b;};
 const tap=(target,{id=2,ms=80,path=[],cancel}={})=>{const at={target,pointerId:id,isPrimary:id===1,clientX:0,clientY:0,timeStamp:1000};fire('pointerdown',at);for(const x of path)fire('pointermove',{...at,clientX:x});fire(cancel?'pointercancel':'pointerup',{...at,clientX:path.at(-1)??0,timeStamp:1000+ms});};
 return {fire,clicks,state,button,tap};
}
test('a finger tapping beside a resting palm clicks the button exactly once',()=>{
 const h=harness();h.tap(h.button());assert.deepEqual(h.clicks,[1]);
 h.fire('click',{detail:1,timeStamp:1100});assert.deepEqual(h.clicks,[1],'a click the browser sends too is dropped');
 h.fire('click',{detail:0,timeStamp:1110});assert.deepEqual(h.clicks,[1,0],'the keyboard still works');
 h.tap(h.button(),{path:[6,12]});assert.deepEqual(h.clicks,[1,0,1],'a tap may slide a little');
});
test('the first finger, long presses, slides, drags and dead buttons send no extra click',()=>{
 const h=harness();h.tap(h.button(),{id:1});h.tap(h.button(),{ms:1300});h.tap(h.button(),{path:[40]});h.tap(h.button(),{path:[60,2]});h.tap(h.button(),{cancel:true});
 h.tap(h.button({disabled:true}));h.tap(h.button({plain:true}));h.state.carrying=true;h.tap(h.button());assert.deepEqual(h.clicks,[]);
});
