// Stage 1 by hand: a magnifier that discovers clues by resting on them,
// then a deck of specimen cards flicked into one of two baskets.

// Where each clue sits on the leaf picture, as fractions of the drawn image. The first spot of each kind carries the
// tap target; the two targets of one leaf sit .48 of the picture height apart, so two 48px circles fit without
// touching even on the smallest leaf picture (110px).
export const LENS_SPOTS={maple:{shape:[[.5,.6]],edge:[[.46,.12],[.33,.33],[.68,.33],[.17,.55],[.83,.5]]},pine:{shape:[[.5,.6]],edge:[[.245,.12],[.3,.25],[.7,.25],[.74,.12]]},camellia:{shape:[[.5,.6]],edge:[[.38,.12],[.68,.17],[.14,.4],[.86,.42]]}};
const SPOT_NAME={shape:'가운데',edge:'가장자리'};
// The visible circles use the same diameter for taps and lens drops, including after 6/6 shrinks the pictures.
const spotDiameter=(id,h)=>Math.max(48,Math.min(72,Math.abs(LENS_SPOTS[id].shape[0][1]-LENS_SPOTS[id].edge[0][1])*h-4));
function markerAt(id,r,x,y){
 const radius=spotDiameter(id,r.height)/2;
 for(const kind of ['shape','edge']){
  const [a,b]=LENS_SPOTS[id][kind][0];
  if(Math.hypot(x-r.left-a*r.width,y-r.top-b*r.height)<=radius)return id+':'+kind;
 }
 return '';
}
// "남은 곳 3 · 단풍나무 1 · 소나무 2" from [name, spots left] rows; empty once every spot is seen.
export const scanLeftText=rows=>{const left=rows.filter(([,n])=>n>0),sum=left.reduce((a,[,n])=>a+n,0);return sum?`남은 곳 <b>${sum}</b><span> · ${left.map(([name,n])=>`${name} ${n}`).join(' · ')}</span>`:'';};
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// object-fit:contain leaves blank margins; clue spots are measured on the painted image only.
function drawnRect(img){const r=img.getBoundingClientRect(),nw=img.naturalWidth||1,nh=img.naturalHeight||1,k=(getComputedStyle(img).objectFit==='cover'?Math.max:Math.min)(r.width/nw,r.height/nh),w=nw*k,h=nh*k;return {left:r.left+(r.width-w)/2,top:r.top+(r.height-h)/2,width:w,height:h};}

// Drag the magnifier; resting on a clue spot for a moment records that observation.
// ×4 shows the leaf pictures at about their source resolution, so camellia's small teeth stay visible.
export function mountLens(bench,ui,onAction){
 const lens=bench.querySelector('[data-lens]'),glass=lens.querySelector('.field-lens-glass'),zoom=glass.querySelector('img'),u=ui.fieldMission??={},Z=4;
 const gauge=bench.querySelector('[data-clue-gauge]'),total=6,where=lens.querySelector('[data-lens-where]'),seen=key=>!!bench.querySelector(`[data-clue="${key}"]`)?.classList.contains('found');
 let drag=null,timer=0,spot='',queued=[],dragged=false,glide=0,watcher=null;
 const record=key=>{u.lastFound=key;watcher?.(true);watcher=null;onAction('field-place','lens|scan:'+key);};
 // The two tap targets of a leaf go on its picture; the circles grow with the picture but stay 4px apart (name tags sit beside them).
 const spots=()=>bench.querySelectorAll('[data-lens-leaf]').forEach(box=>{const img=box.querySelector('img');if(!img?.naturalWidth)return;const r=drawnRect(img),b=box.getBoundingClientRect(),id=box.dataset.lensLeaf;
  const at=kind=>{const [x,y]=LENS_SPOTS[id][kind][0];return [r.left-b.left+x*r.width,r.top-b.top+y*r.height];},pos={shape:at('shape'),edge:at('edge')},d=spotDiameter(id,r.height);
  for(const kind of ['shape','edge']){const m=box.querySelector(`[data-spot="${id}:${kind}"]`);if(!m)continue;m.style.left=pos[kind][0]-d/2+'px';m.style.top=pos[kind][1]-d/2+'px';m.style.setProperty('--d',d+'px');m.classList.add('placed');}});
 // The gauge and the list of spots still to see are counted from the picture, so they move the moment a clue is found.
 const count=tick=>{const n=bench.querySelectorAll('.leaf-spot.found').length,left=bench.querySelector('[data-scan-left]');
  if(left)left.innerHTML=scanLeftText([...bench.querySelectorAll('[data-lens-leaf]')].map(box=>[box.closest('article').querySelector('h3').textContent,box.querySelectorAll('.leaf-spot:not(.found)').length]));
  if(!gauge)return;gauge.dataset.clueGauge=n;gauge.setAttribute('aria-label',`관찰 ${n}/${total}`);gauge.querySelector('b').textContent=`관찰 ${n}/${total}`;gauge.querySelector('.clue-bar i').style.width=n/total*100+'%';if(tick){gauge.classList.remove('tick');void gauge.offsetWidth;gauge.classList.add('tick');}};
 // The lens says which spot it is on: still looking, or the spot just seen.
 const say=()=>{if(!where)return;const kind=spot?.split(':')[1];where.textContent=spot?`${seen(spot)?'지금 본 곳':'살펴보는 중'} · ${SPOT_NAME[kind]}`:'';lens.classList.toggle('where-below',kind==='edge');};
 const mark=key=>{bench.querySelectorAll('.leaf-spot.now').forEach(m=>m.classList.remove('now'));const m=bench.querySelector(`[data-spot="${key}"]`);if(!m)return;m.classList.add('found','now');m.querySelector('i').textContent='✓';};
 const discover=key=>{lens.classList.remove('charging');const chip=bench.querySelector(`[data-clue="${key}"]`);if(!chip||chip.classList.contains('found'))return;chip.classList.add('found','just-found');chip.textContent=chip.dataset.text;mark(key);count(true);say();lens.classList.add('found-flash');setTimeout(()=>lens.classList.remove('found-flash'),500);if(drag)queued.push(key);else record(key);};
 const look=keep=>{const g=glass.getBoundingClientRect(),cx=g.left+g.width/2,cy=g.top+g.height/2;let hit='',over=false;if(!keep)u.lensAt=null;
  for(const box of bench.querySelectorAll('[data-lens-leaf]')){const img=box.querySelector('img'),r=drawnRect(img);if(cx<r.left-30||cx>r.left+r.width+30||cy<r.top-30||cy>r.top+r.height+30)continue;over=true;
   if(zoom.dataset.src!==img.src){zoom.src=img.src;zoom.dataset.src=img.src;}
   Object.assign(zoom.style,{width:r.width*Z+'px',height:r.height*Z+'px',left:g.width/2-(cx-r.left)*Z+'px',top:g.height/2-(cy-r.top)*Z+'px'});
   // Give the marked circle priority. Elsewhere on the leaf keep the existing natural edge locations.
   const id=box.dataset.lensLeaf,x=(cx-r.left)/r.width,y=(cy-r.top)/r.height,reach=Math.max(24,r.height*.11);let near=reach;if(!keep)u.lensAt={id,x,y};
   hit=markerAt(id,r,cx,cy);if(hit)break;
   for(const kind of ['shape','edge'])for(const [a,b] of LENS_SPOTS[id][kind]){const d=Math.hypot((x-a)*r.width,(y-b)*r.height);if(d<near){near=d;hit=`${id}:${kind}`;}}
   break;}
  lens.classList.toggle('over',over);
  if(hit===spot)return;spot=hit;clearTimeout(timer);lens.classList.remove('charging');say();
  if(hit&&!seen(hit)){void lens.offsetWidth;lens.classList.add('charging');timer=setTimeout(()=>discover(hit),650);}
 };
 // A bench already taken off the screen has no size (its pictures may still finish loading): it must not drag the remembered lens into the corner.
 const place=(x,y,keep)=>{const b=bench.getBoundingClientRect();if(!b.width)return;u.lens={x:Math.max(40,Math.min(b.width-40,x)),y:Math.max(40,Math.min(b.height-40,y))};lens.style.left=u.lens.x+'px';lens.style.top=u.lens.y+'px';look(keep);};
 const down=e=>{if(drag||e.button>0)return;e.preventDefault();e.stopPropagation();const b=bench.getBoundingClientRect();dragged=false;drag={id:e.pointerId,start:u.lens,dx:e.clientX-b.left-u.lens.x,dy:e.clientY-b.top-u.lens.y};lens.setPointerCapture?.(e.pointerId);lens.classList.add('dragging');};
 const move=e=>{if(!drag||e.pointerId!==drag.id)return;e.preventDefault();const b=bench.getBoundingClientRect();dragged=true;place(e.clientX-b.left-drag.dx,e.clientY-b.top-drag.dy);};
 const up=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(e.type==='pointercancel'){
   // Abandon the pending look, but keep clues already earned during this drag.
   if(dragged)place(drag.start.x,drag.start.y);
  }else if(dragged){
   move(e); // The final release can be farther along than the last pointermove.
   // A child dragging by the rim may drop the finger on a circle while the glass misses it.
   if(!spot)for(const box of bench.querySelectorAll('[data-lens-leaf]')){
    const r=drawnRect(box.querySelector('img'));
    if(markerAt(box.dataset.lensLeaf,r,e.clientX,e.clientY)){goto(e.clientX,e.clientY);break;}
   }
   // Revisit just the final spot, like a tap. Never resubmit a clue queued by this same hold.
   if(spot&&seen(spot)&&spot!==(queued.at(-1)??u.lastFound))queued.push(spot);
  }
  drag=null;lens.classList.remove('dragging');const keys=queued;queued=[];keys.forEach(record);
 };
 // The pictures move when the screen turns or Leafy's bubble grows, so a lens resting on a leaf goes back to the same point of
 // that leaf (u.lensAt, kept while settling: a picture still loading must not wipe it).
 const settle=()=>{const a=u.lensAt,img=a&&bench.querySelector(`[data-lens-leaf="${a.id}"] img`);
  if(img?.naturalWidth){const r=drawnRect(img),b=bench.getBoundingClientRect();place(r.left-b.left+a.x*r.width,r.top-b.top+a.y*r.height,true);}else place(u.lens?.x??150,u.lens?.y??58,true);spots();};
 lens.addEventListener('pointerdown',down);lens.addEventListener('pointermove',move);lens.addEventListener('pointerup',up);lens.addEventListener('pointercancel',up);
 // Without dragging: tapping a spot on a leaf (or a scan button) carries the lens there, so the clue is still seen through the glass.
 const goto=(x,y)=>{const b=bench.getBoundingClientRect();place(x-b.left,y-b.top);};
 // A tap on the glass itself (it may be covering the leaf) also moves it; the click that ends a real drag does not.
 const tap=e=>{if(drag)return;if(e.target.closest('[data-lens]')){if(!dragged)goto(e.clientX,e.clientY);return;}
  // A spot button (on the picture or in the button panel) records at once; the lens only goes along to show the spot.
  const key=e.target.closest('[data-field-drop^="scan:"]')?.dataset.fieldDrop;
  if(key){const [,id,kind]=key.split(':'),img=bench.querySelector(`[data-lens-leaf="${id}"] img`),r=drawnRect(img),[x,y]=LENS_SPOTS[id][kind][0];return goto(r.left+x*r.width,r.top+y*r.height);}
  // Anywhere else on a leaf the lens goes exactly where the finger tapped.
  if(e.target.closest('[data-lens-leaf]'))goto(e.clientX,e.clientY);};
 // Scan buttons may sit in the button-mode panel outside the bench, so listen on the whole mission.
 const host=bench.closest('.field-mission')||bench;host.addEventListener('click',tap,true);
 // 자동 진행: the lens glides onto the clue and rests there, so the clue is found the same way a hand finds it.
 bench.autoScan=key=>new Promise(done=>{
  const [id,kind]=key.split(':'),img=bench.querySelector(`[data-lens-leaf="${id}"] img`);if(!img||!LENS_SPOTS[id]?.[kind])return done(false);
  const r=drawnRect(img),b=bench.getBoundingClientRect(),[x,y]=LENS_SPOTS[id][kind][0],to={x:r.left-b.left+x*r.width,y:r.top-b.top+y*r.height},from={...(u.lens??to)};
  const ms=reduced()?0:1100,t0=performance.now();watcher=done;cancelAnimationFrame(glide);
  const step=now=>{const k=ms?Math.min(1,(now-t0)/ms):1,e=k<.5?2*k*k:1-(-2*k+2)**2/2;place(from.x+(to.x-from.x)*e,from.y+(to.y-from.y)*e);if(k<1)glide=requestAnimationFrame(step);};
  glide=requestAnimationFrame(step);setTimeout(()=>{if(watcher===done){watcher=null;done(false);}},ms+2500);
 });
 // The bench is laid out again after it is drawn (the stage height follows the footer), with no window resize to tell.
 const relaid=typeof ResizeObserver==='function'?new ResizeObserver(()=>{if(!drag)settle();}):null;relaid?.observe(bench);
 bench.querySelectorAll('[data-lens-leaf] img').forEach(img=>img.complete||img.addEventListener('load',settle,{once:true}));addEventListener('resize',settle);settle();
 return ()=>{clearTimeout(timer);cancelAnimationFrame(glide);relaid?.disconnect();delete bench.autoScan;removeEventListener('resize',settle);host.removeEventListener('click',tap,true);};
}

// Flick the top card toward a basket. A fast flick or letting go over a basket throws it;
// a slow drag released elsewhere springs back. The action fires after the flight ends.
export function mountLeafSwipe(root,ui,onAction){
 const box=root.querySelector('[data-swipe-sort]'),card=box?.querySelector('[data-swipe-top]');if(!card)return ()=>{};
 // Locked after a wrong sort (field-missions.js): no throwing; the lit card is pressed (or Enter/Space) to look at its edge again.
 if(box.hasAttribute('data-swipe-locked')){const key=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click();}};card.addEventListener('keydown',key);return ()=>card.removeEventListener('keydown',key);}
 const u=ui.fieldMission??={},rule=box.dataset.swipeSort,vertical=box.dataset.axis==='y',bins=[...box.querySelectorAll('[data-swipe-bin]')],slow=reduced()?.3:1;
 let drag=null,timer=0,flying=false,animation=null,disposed=false;
 const offs=[],on=(el,type,fn)=>{el.addEventListener(type,fn);offs.push(()=>el.removeEventListener(type,fn));};
 const binAt=(x,y)=>bins.find(b=>{const r=b.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;});
 const lean=d=>Math.abs(d)<50?'':d<0?'yes':'no';
 const mark=answer=>bins.forEach(b=>b.classList.toggle('lean',b.dataset.swipeBin===answer));
 const pose=(dx,dy)=>`translate(${dx}px,${dy}px) rotate(${vertical?dy*.02:dx*.07}deg)`;
 const fly=(answer,dx,dy)=>{
  if(flying||disposed)return;
  flying=true;const bin=bins.find(b=>b.dataset.swipeBin===answer),c=card.getBoundingClientRect(),t=bin.getBoundingClientRect();
  const tx=dx+t.left+t.width/2-(c.left+c.width/2),ty=dy+t.top+t.height/2-(c.top+c.height/2);
  card.classList.add('thrown');mark(answer);
  animation=card.animate([{transform:pose(dx,dy)},{transform:`translate(${tx}px,${ty}px) rotate(${vertical?0:(answer==='yes'?-1:1)*25}deg) scale(.25)`,opacity:.35}],{duration:340*slow,easing:'cubic-bezier(.4,0,.9,.6)',fill:'forwards'});
  animation.onfinish=()=>{
   if(disposed)return;
   bin.classList.add('catch');u.leafThrown=card.dataset.swipeCard;
   timer=setTimeout(()=>onAction('field-place',`leaf:${card.dataset.swipeCard}|sort:${rule}:${answer}`),160*slow);
  };
 };
 // The same throw works with one tap or keyboard activation when a flick is awkward.
 for(const bin of bins){
  bin.setAttribute('role','button');bin.tabIndex=0;
  bin.setAttribute('aria-label',card.querySelector('strong').textContent+' · '+bin.querySelector('strong').textContent+' 바구니에 넣기');
  bin.style.cursor='pointer';bin.style.touchAction='manipulation';
  const choose=e=>{e.preventDefault();e.stopPropagation();if(!drag)fly(bin.dataset.swipeBin,0,0);};
  on(bin,'click',choose);
  on(bin,'keydown',e=>{if(e.key==='Enter'||e.key===' ')choose(e);});
 }
 const back=moved=>{card.classList.add('return');card.style.transform='';mark('');if(moved){box.classList.remove('too-slow');void box.offsetWidth;box.classList.add('too-slow');}else{card.classList.remove('nudge');void card.offsetWidth;card.classList.add('nudge');}};
 on(card,'pointerdown',e=>{if(e.button>0||flying)return;e.preventDefault();e.stopPropagation();card.setPointerCapture?.(e.pointerId);card.classList.remove('return','nudge');card.classList.add('grabbed');drag={id:e.pointerId,x:e.clientX,y:e.clientY,trail:[[e.timeStamp,e.clientX,e.clientY]]};});
 on(card,'pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;e.preventDefault();const dx=e.clientX-drag.x,dy=e.clientY-drag.y;card.style.transform=pose(dx,dy);drag.trail.push([e.timeStamp,e.clientX,e.clientY]);if(drag.trail.length>8)drag.trail.shift();mark(binAt(e.clientX,e.clientY)?.dataset.swipeBin||lean(vertical?dy:dx));});
 const end=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;card.classList.remove('grabbed');
  const dx=e.clientX-d.x,dy=e.clientY-d.y,dist=vertical?dy:dx;
  if(e.type==='pointercancel')return back(false);
  // Speed along the throw axis over roughly the last 100 ms.
  const old=d.trail.find(([t])=>e.timeStamp-t<=100)||d.trail[0],dt=Math.max(16,e.timeStamp-old[0]),v=((vertical?e.clientY-old[2]:e.clientX-old[1]))/dt;
  const answer=binAt(e.clientX,e.clientY)?.dataset.swipeBin||(Math.abs(v)>.5&&Math.abs(dist)>30&&Math.sign(v)===Math.sign(dist)?(v<0?'yes':'no'):'');
  if(answer)fly(answer,dx,dy);else back(Math.hypot(dx,dy)>12);};
 on(card,'pointerup',end);on(card,'pointercancel',end);
 return ()=>{disposed=true;clearTimeout(timer);animation?.cancel();offs.forEach(off=>off());};
}
