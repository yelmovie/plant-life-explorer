import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STORAGE_KEY,gardenResumePage} from '../src/model.js';
import {createSaveStore,RECOVERY_KEY,LAST_GOOD_KEY} from '../src/safe-storage.js';
import {mountLens} from '../src/field-hands-leaf.js';
import {fieldMissionAction,fieldNextButton,renderFieldMission} from '../src/field-missions.js';
import {normalizeFieldEvidence,leafScansLeft} from '../src/field-missions-state.js';

// Exercise the actual pointer handlers and mission state with synthetic rectangles.
// No browser, device, pointer-capture implementation or user storage is involved.
const leaves={maple:483,pine:165,camellia:368}; // natural image widths, all 640 high
const keys=Object.keys(leaves).flatMap(id=>[id+':shape',id+':edge']);
const rect=(left,top,width,height)=>({left,top,width,height});
function element(props={}){
 const classes=new Set();
 return Object.assign(new EventTarget(),{
  classList:{add:(...xs)=>xs.forEach(x=>classes.add(x)),remove:(...xs)=>xs.forEach(x=>classes.delete(x)),
   contains:x=>classes.has(x),toggle:(x,on)=>on?classes.add(x):classes.delete(x)},
  dataset:{},style:{setProperty(k,v){this[k]=v;}},querySelector:()=>null
 },props);
}
function setup(width,prior=[],store){
 const height=width===1280?800:768;
 const state=store?.load()??{page:0,fieldEvidence:normalizeFieldEvidence(null)},ui={};
 if(store){state.screen='activity';state.journeyRequired[0]=true;}
 const act=(action,id)=>{
  const result=fieldMissionAction(state,ui,action,id);
  if(result!==false)store?.save(state);
  return result;
 };
 renderFieldMission(state,ui);
 for(const key of prior)act('field-drop','scan:'+key);
 const h=(height-190)*(prior.length===6 ? .42 : .5); // landscape frame.css
 const boxes=Object.entries(leaves).map(([id,naturalWidth],i)=>{
  const cx=(width===1280?[222,634,1047]:[180,506,833])[i],r=rect(cx-140,220,280,h);
  const img=element({src:id,complete:true,naturalWidth,naturalHeight:640,getBoundingClientRect:()=>r});
  return element({dataset:{lensLeaf:id},img,getBoundingClientRect:()=>r,
   closest:()=>({querySelector:()=>({textContent:id})}),querySelector:q=>q==='img'?img:select(q)});
 });
 const spots={},chips={};
 for(const key of keys){
  spots[key]=element({querySelector:()=>({})});
  chips[key]=element();
  if(prior.includes(key)){spots[key].classList.add('found');chips[key].classList.add('found');}
 }
 const lens=element(),zoom=element(),where=element();
 const glass=element({querySelector:()=>zoom,getBoundingClientRect:()=>rect(parseFloat(lens.style.left)-68,parseFloat(lens.style.top)-68,136,136)});
 lens.querySelector=q=>q==='.field-lens-glass'?glass:where;
 function select(q){
  if(q==='[data-lens]')return lens;
  const key=q.split('"')[1];
  if(q.startsWith('[data-spot='))return spots[key];
  if(q.startsWith('[data-clue='))return chips[key];
  if(q.startsWith('[data-lens-leaf='))return boxes.find(b=>b.dataset.lensLeaf===key).img;
 }
 const bench=element({getBoundingClientRect:()=>rect(0,0,width,height-94),closest:()=>null,querySelector:select,
  querySelectorAll:q=>q==='[data-lens-leaf]'?boxes:q==='[data-lens-leaf] img'?boxes.map(b=>b.img):
   Object.values(spots).filter(s=>s.classList.contains(q.endsWith('.now')?'now':'found'))});
 const events=[];
 const cleanup=mountLens(bench,ui,(a,id)=>{events.push(id);act(a,id);});

 const point=key=>{
  const {style}=spots[key],r=parseFloat(style['--d'])/2;
  const b=boxes.find(b=>key.startsWith(b.dataset.lensLeaf)).getBoundingClientRect();
  return [b.left+parseFloat(style.left)+r,b.top+parseFloat(style.top)+r];
 };
 const send=(type,[clientX,clientY],pointerId=1)=>lens.dispatchEvent(Object.assign(new Event(type),
  {clientX,clientY,pointerId,button:0,pointerType:'touch'}));
 const down=(dx=0,dy=0,id=1)=>send('pointerdown',[ui.fieldMission.lens.x+dx,ui.fieldMission.lens.y+dy],id);
 const drag=p=>{down();send('pointermove',p);send('pointerup',p);};
 return {cleanup,events,point,send,drag,down,state,ui,act,where,left:()=>leafScansLeft(state.fieldEvidence)};
}
for(const width of [1280,1024]){
 const size=width===1280?'1280×800':'1024×768';
 function run(name,fn,prior,store){
  test(size+' synthetic lens — '+name,async t=>{
   t.mock.timers.enable({apis:['setTimeout']});
   const previous=new Map();
   for(const [k,v] of Object.entries({getComputedStyle:()=>({objectFit:'contain'}),addEventListener:()=>{},removeEventListener:()=>{},cancelAnimationFrame:()=>{}})){
    previous.set(k,Object.getOwnPropertyDescriptor(globalThis,k));globalThis[k]=v;
   }
   t.after(()=>{for(const [k,d] of previous)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];});
   const fixture=setup(width,prior,store);
   try{await fn(fixture,ms=>t.mock.timers.tick(ms));}finally{fixture.cleanup();}
  });
 }
 // Keep all saved bytes in this fixture. Reload creates a new store on the same map.
 const data=new Map(),writes=[];
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>{data.set(k,v);writes.push(k);}};
 const openStore=()=>createSaveStore(storage,{request:async(_,work)=>work()});
 const store=openStore();
 run('revisit, reload and resume preserve the five-scan recovery point',async({point,drag,act,ui,state},tick)=>{
  await store.flush();
  const five=data.get(STORAGE_KEY);
  assert.deepEqual(leafScansLeft(state.fieldEvidence),['camellia:edge']);
  drag(point('camellia:edge'));tick(700);await store.flush();
  const six=data.get(STORAGE_KEY);
  assert.deepEqual(leafScansLeft(JSON.parse(six).fieldEvidence),[]);
  assert.equal(store.backup(),five);
  writes.length=0;
  drag(point('pine:edge'));tick(700);await store.flush();
  assert.equal(ui.fieldMission.lastFound,'pine:edge');
  act('field-drop','scan:maple:shape');await store.flush();
  assert.equal(ui.fieldMission.lastFound,'maple:shape');
  assert.deepEqual(writes,[]);
  assert.equal(data.get(STORAGE_KEY),six);
  assert.equal(data.get(LAST_GOOD_KEY),five);

  const reloaded=openStore(),activity=reloaded.load();
  assert.equal(activity.screen,'activity');
  assert.equal(await reloaded.save(activity),true);
  assert.deepEqual(writes,[]);
  activity.screen='home';await reloaded.save(activity);
  const resumed=openStore(),s=resumed.load();
  assert.equal(s.screen,'home');
  await resumed.save(s);
  assert.equal(gardenResumePage(s),0);
  s.page=gardenResumePage(s);s.screen='activity';await resumed.save(s);
  assert.deepEqual(writes,[STORAGE_KEY,STORAGE_KEY]);
  assert.equal(data.get(STORAGE_KEY),six);
  assert.equal(resumed.backup(),five);
  const recovered=await resumed.recover();
  assert.deepEqual(leafScansLeft(recovered.fieldEvidence),['camellia:edge']);
  assert.equal(data.get(STORAGE_KEY),five);
  assert.equal(data.get(RECOVERY_KEY),six);
 },keys.slice(0,5),store);
 run('a drop 35px above the centre is still inside the 72px edge target',({point,drag,left},tick)=>{
  const [x,y]=point('maple:edge');drag([x,y-35]);tick(649);assert.equal(left().length,6);
  tick(1);assert.deepEqual(left(),keys.filter(k=>k!=='maple:edge'));
 });
 run('revisiting after six moves the same highlight as a tap without adding evidence',({drag,point,state,ui,act},tick)=>{
  const before=structuredClone(state);drag(point('pine:edge'));tick(700);
  assert.equal(ui.fieldMission.lastFound,'pine:edge');
  assert.match(renderFieldMission(state,ui),/leaf-spot found now" [^>]*data-spot="pine:edge"/);
  assert.deepEqual(state,before);assert.match(fieldNextButton(state,ui),/field-compare-open/);
  act('field-compare-open');assert.match(renderFieldMission(state,ui),/data-leaf-compare/);
  act('field-compare-close');assert.match(renderFieldMission(state,ui),/data-clue-gauge="6"/);
  assert.deepEqual(state,before);
 },keys);
 run('off-centre grip released on a marker moves the glass to the target',({point,send,down,left},tick)=>{
  down(0,48);send('pointermove',point('pine:edge'));send('pointerup',point('pine:edge'));tick(700);
  assert.deepEqual(left(),keys.filter(k=>k!=='pine:edge'));
 });
 run('a miss 48px above the edge stays unmarked',({point,drag,left},tick)=>{
  const [x,y]=point('maple:edge');drag([x,y-48]);tick(700);assert.equal(left().length,6);
 });
 run('hold past one clue then release on another, count each only once',({down,point,send,left,events},tick)=>{
  down();send('pointermove',point('maple:shape'));tick(700);
  send('pointermove',point('pine:edge'));tick(700);send('pointerup',point('pine:edge'));tick(700);
  assert.equal(left().length,4);assert.equal(events.length,2);
 });
 run('the last pointerup coordinates win even when the last move was coalesced',({down,point,send,left},tick)=>{
  down();send('pointermove',[400,125]);send('pointerup',point('pine:shape'));tick(700);
  assert.ok(!left().includes('pine:shape'));
 });
 run('a second finger cannot steal the lens',({down,send,point,left},tick)=>{
  down();down(20,0,2);send('pointermove',point('camellia:edge'));send('pointerup',point('camellia:edge'));tick(700);
  assert.ok(!left().includes('camellia:edge'));
 });
 run('passing over a clue or cancelling before dwell does not award it',({point,send,down,drag,left},tick)=>{
  down();send('pointermove',point('pine:shape'));tick(500);send('pointermove',[450,90]);tick(700);
  assert.equal(left().length,6);send('pointermove',point('maple:edge'));tick(300);send('pointercancel',[0,0]);tick(700);
  assert.equal(left().length,6);drag(point('maple:edge'));tick(700);assert.equal(left().length,5);
 });
 run('all six lens observations and tap observations agree',({point,drag,left,act,state},tick)=>{
  for(const key of keys){drag(point(key));tick(660);}
  assert.deepEqual(left(),[]);const before=structuredClone(state);
  for(const key of keys)act('field-drop','scan:'+key);
  assert.deepEqual(state,before);
 });
}
