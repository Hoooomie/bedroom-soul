(()=>{
'use strict';
const $=id=>document.getElementById(id),all=(selector,scope=document)=>Array.from(scope.querySelectorAll(selector));
const D=JSON.parse($('practice').textContent),L=D.lessons,nav=all('.toclink'),groups=all('.group'),ids=L.map(x=>x[0]),icon=s=>'<svg class="icon" aria-hidden="true"><use href="#ic-'+s+'"/></svg>';
$('practice').remove();
const nformat=(x,d=1)=>String(+x.toFixed(d)),clamp=(v,a,b)=>Math.min(b,Math.max(v,a)),press=(b,v)=>b.setAttribute('aria-pressed',String(v)),msg=s=>$('labstatus').textContent=s;
function download(name,bytes,type){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([bytes],{type}));a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function unbase(str){if(str instanceof Uint8Array)return str.slice();let data=atob(str),bytes=new Uint8Array(data.length);for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i);return bytes}
const blankState={notes:{},favs:{},done:{},work:{},plan:{},size:0,last:'A1'};
let state=blankState,canSave=true,current='',navMode='all',workLabels={},uiSize=0;
const cacheKey='rnb-notebook.202612.v1';
function save(){
 try{localStorage.setItem(cacheKey,JSON.stringify(state))}
 catch(e){canSave=false;$('local').textContent='当前浏览器未保存本地数据。关闭页面前请点「导出全部笔记」。'}
}
try{
 let old=JSON.parse(localStorage.getItem(cacheKey)||'{}');
 if(old&&typeof old==='object')for(let k of Object.keys(blankState)){
   if(typeof old[k]===typeof blankState[k]&&old[k]!==null)state[k]=old[k]
 }
}catch(e){canSave=false}
function field(el,key,label,kind='text'){
 el.setAttribute('aria-label',label);workLabels[key]=label;el.dataset.field=key;
 if(kind==='text'){
  restoreUI.push(()=>{el.value=state.work[key]||''});el.value=state.work[key]||'';el.addEventListener('input',()=>{state.work[key]=el.value;save();markSide()})
 }else if(kind==='check'){
  restoreUI.push(()=>{el.checked=!!state.work[key]});el.checked=!!state.work[key];el.addEventListener('change',()=>{state.work[key]=el.checked;save();markSide()})
 }else{
  function set(){const f=state.work[key]||0;el.dataset.fill=f;el.textContent=['','◐','●','?'][f];el.setAttribute('aria-label',label+' '+['空','一半','有声','待确认'][f]);press(el,f>0)}
  restoreUI.push(set);el.onclick=()=>{state.work[key]=((state.work[key]||0)+1)%4;set();save();markSide()};set()
 }
}
function sheets(){
 for(let id of ['R8','R9']){
  const root=$(id);let blankId=0;
  for(let p of all('p.p,aside.try',root)){
   if(!p.textContent.includes('___'))continue;
   if(p.tagName==='P'){
    let pieces=p.textContent.trim().split(/\u3000{2,}/);p.textContent='';
    for(let item of pieces){
     let text=item.replace(/_+/g,'').trim();if(!text)continue;
     const lbl=document.createElement('label'),el=document.createElement('input');lbl.textContent=text;el.className='blank';
     el.maxLength=500;lbl.appendChild(el);p.appendChild(lbl);field(el,id+'-line'+(blankId++),text)
    }
   }else{
    let j=0;const labels=['喜欢的秒数','喜欢它的原因','下一次只改'];
    p.innerHTML=p.innerHTML.replace(/_{3,}/g,x=>'<input class="blank" maxlength="300" '+(x.length<8?'style="width:70px"':'')+'>');
    for(let input of all('input',p)){field(input,'R9-next'+j,labels[j]);j++}
   }
  }
  const head=all('thead th',root).map(e=>e.innerText);
  all('tbody tr',root).forEach((tr,i)=>{
   let prompt=tr.cells[0].textContent.replace(/_+:_+/,'').trim();
   if(id==='R8'){
    let inp=document.createElement('input');inp.type='text';inp.maxLength=32;inp.placeholder='分:秒';inp.className='blank';tr.cells[0].textContent=prompt;tr.cells[0].appendChild(inp);field(inp,'R8-time'+i,prompt+' 时间')
   }
   for(let c=1;c<tr.cells.length;c++){
    let el=document.createElement('textarea');el.rows=2;el.maxLength=500;tr.cells[c].replaceChildren(el);field(el,id+'-table'+i+'-'+c,prompt+' / '+head[c])
   }
  });
  all('.check input',root).forEach((el,i)=>field(el,id+'-check'+i,el.parentElement.textContent,'check'))
 }
 const root=$('R8'),fig=root.querySelector('[data-chart=worksheet]'),board=document.createElement('div');board.className='matrix';
 let numbers=Array.from({length:8},(_,i)=>i+1);const roles=['主唱','回应','低音与鼓','环境与尾音'];
 board.innerHTML='<table><colgroup><col style="width:21%"></colgroup><thead><tr><th>角色</th>'+numbers.map(i=>'<th>'+i+'</th>').join('')+'</tr></thead><tbody>'+roles.map(role=>'<tr><td>'+role+'</td>'+numbers.map(i=>'<td><button type="button"></button></td>').join('')+'</tr>').join('')+'</tbody></table>';
 all('button',board).forEach((el,i)=>field(el,'R8-grid'+i,roles[Math.floor(i/8)]+' 第'+(i%8+1)+'格','matrix'));
 fig.nextElementSibling.textContent='依次点格子，可以切换空白、半格、整格和问号。每格代表一句或一个小节，选一种坚持到底。';fig.replaceWith(board);
 let answer=$('R7').querySelector('.tabwrap'),det=document.createElement('details');
 det.innerHTML='<summary>展开答案，回到对应课程</summary>';answer.previousElementSibling.remove();answer.before(det);det.appendChild(answer);
 $('R7').querySelector('.lead').textContent='试试先独立回答，再展开下方答案。挑一个你还犹豫的问题，回到软件里验证。';
 const days=document.createElement('section');days.className='days';days.innerHTML='<b>练习日历</b>　<span></span><div>'+Array.from({length:30},(_,i)=>'<button aria-label="第 '+(i+1)+' 天">'+(i+1)+'</button>').join('')+'</div>';
 $('R4').querySelector('.tabwrap').after(days);const b=all('button',days);
 function count(){days.querySelector('span').textContent='完成 '+b.filter((el,i)=>state.work['R4-day'+i]).length+' / 30 天'}
 b.forEach((el,i)=>{let k='R4-day'+i;workLabels[k]='第 '+(i+1)+' 天';press(el,!!state.work[k]);el.onclick=()=>{state.work[k]=!state.work[k];press(el,state.work[k]);save();count();markSide()}});count();restoreUI.push(()=>{b.forEach((el,i)=>press(el,!!state.work['R4-day'+i]));count()})
}
function exportNotes(){
 let txt=['《把喜欢的 R&B 做出来》练习笔记',new Date().toLocaleString('zh-CN'),''];
 for(let [id,title] of L){
   let info=Object.keys(workLabels).filter(k=>k.startsWith(id+'-')&&state.work[k]);
   if(state.done[id]||state.favs[id]||state.notes[id]||info.length){
    txt.push('【'+id+'】'+title+(state.done[id]?'  ✓ 已练':'')+(state.favs[id]?'  ★ 已收藏':''));
    if(state.notes[id])txt.push(state.notes[id]);
    for(let k of info){let val=state.work[k];txt.push('  '+workLabels[k]+'　'+(k.startsWith('R8-grid')?['','半格','整格','？'][val]:val===true?'✓':val))}
    txt.push('')
   }
 }
 download('灯还亮着-我的笔记.txt','\uFEFF'+txt.join('\r\n'),'text/plain;charset=utf-8')
}
function visuals(){
 all('figure.diag').forEach(f=>{
   const zoom=document.createElement('button');
   zoom.className='zoomtip';zoom.type='button';
   zoom.setAttribute('aria-haspopup','dialog');
   zoom.setAttribute('aria-label','放大看图，'+f.getAttribute('aria-label'));
   zoom.innerHTML=icon('zoom')+'放大看图';f.append(zoom);
   const show=()=>{let dlg=$('zoom'),large=$('largeview');large.replaceChildren(f.querySelector('svg').cloneNode(true));dlg.querySelector('p').textContent=f.getAttribute('aria-label')+'　窄屏可左右滑动。';dlg.showModal();large.scrollLeft=0};
   f.onclick=()=>{zoom.focus({preventScroll:true});show()}
 });
 $('unzoom').onclick=()=>$('zoom').close();
 $('zoom').addEventListener('click',e=>{if(e.target.id==='zoom'&&e.clientX<$('zoom').getBoundingClientRect().left)$('zoom').close()});
 all('.tabwrap').forEach(w=>{
  let t=w.querySelector('table'),n=t.rows[0].cells.length;
  if(n>=3){
   t.classList.add(n>3?'wider':'wide');w.tabIndex=0;w.setAttribute('aria-label','可左右滑动的表格');
   const id=w.closest('article').id,head=Array.from(t.rows[0].cells).map(e=>e.textContent),defaultTable=['M1','M5','M6','M10','P3','R5','R10','F3'].includes(id);
   all('tbody tr',t).forEach(tr=>Array.from(tr.cells).forEach((td,i)=>{td.dataset.label=head[i];let cell=document.createElement('div');while(td.firstChild)cell.appendChild(td.firstChild);td.appendChild(cell)}));
   let tools=document.createElement('div');tools.className='tableMode';
   tools.innerHTML='<span></span><button>逐条读</button><button>整张表</button>';w.before(tools);
   function set(stacked){
     w.classList.toggle('stacked',stacked);
     tools.querySelector('span').textContent=stacked?'按行展开':'左右滑动看全表';
     let b=all('button',tools);press(b[0],stacked);press(b[1],!stacked)
   }
   set(!defaultTable);
   all('button',tools).forEach((b,i)=>b.onclick=()=>set(!i))
  }
 });
}
const hasNote=id=>state.notes[id]||Object.keys(state.work).some(k=>k.startsWith(id+'-')&&!!state.work[k]);
let norm=s=>s.toLowerCase().replace(/[\s,，。·_\-]/g,'');
const activities={A1:'在十六格里做一小节鼓',A2:'用自己的录音做 24 秒小样',A5:'盲听六组声音，选甲或乙',L3:'短促的琴和慢慢浮起的琴',M3:'轻重、摆动与靠后的军鼓',M4:'点琴键找中央 C',M6:'对比大小三和弦与加音',M7:'换一个低音，换一种色彩',M11:'拖动包络，改变起音和尾巴',M16:'比较一拍两下与一拍三下',M18:'试三种键盘节奏',P1:'听三条分轨，取出 WAV 与 MIDI',P7:'边听边换两种编排',P8:'自己安排开关，导出编排 MIDI',F1:'导入短录音，做效果和对齐轨',F2:'试房间混响的长短',F3:'算回声的间隔，听节拍',F4:'让下一句前有吸气感',F6:'给强音加一点饱和',F9:'气声降八度、时长加倍',X1:'推音量、移动声像与单声道对照',X2:'给电钢琴试一处钟形均衡',X3:'听压缩怎样改变鼓的起音',X4:'让贝斯短暂让出底鼓的位置',R4:'打勾记录三十天的进度',R7:'做七道制作自测题',R8:'填导听时间轴',R9:'填制作计划与交付清单',R10:'给练习 MIDI 移调',R11:'切换三种基本鼓型'};
const fulltext=L.map(([id,t])=>norm(id+t+D.names[id[0]]+(activities[id]||'')+$(id).textContent));
function markSide(){
 nav.forEach((a,i)=>{a.classList.toggle('done',!!state.done[ids[i]]);a.classList.toggle('sav',!!state.favs[ids[i]])});
 let n=ids.filter(id=>state.done[id]).length;$('howfar').textContent='已练 '+n+' / '+L.length;document.querySelector('.progress i').style.width=100*n/L.length+'%';
 press($('mark'),!!state.favs[current]);press($('done'),!!state.done[current]);$('done').querySelector('span').textContent=state.done[current]?'已练过':'我练过了';
 if(navMode!=='all')filterNav()
}
function filterNav(){
 let q=norm($('find').value),total=0,custom=q||navMode!=='all';
 const target=q.replace(/^#/,'').toUpperCase().replace(/^([ALMPBSVFXR])0+([1-9])/,'$1$2'),exact=ids.includes(target);
 nav.forEach((a,i)=>{const isOk=(navMode==='all'||(navMode==='labs'?activities[ids[i]]:navMode==='starred'?state.favs[ids[i]]:hasNote(ids[i])))&&(exact?ids[i]===target:fulltext[i].includes(q));a.hidden=!isOk;if(isOk)total++;
 let el=a.querySelector('span'),t=navMode==='labs'&&activities[ids[i]]?activities[ids[i]]:L[i][1];if(el.textContent!==t)el.textContent=t});
 for(let g of groups){
  g.hidden=!all('.toclink:not([hidden])',g).length;
  g.open=custom?!g.hidden:g.dataset.ch===current[0]
 }
 $('empty').hidden=!!total;$('empty').textContent=q?(navMode==='all'?'没有相符的课程。':'这个分类没有结果。点「全书」后重新搜课号或关键词。'):navMode==='written'?'写下第一条笔记，就能在这里找到它。':'点课文上方的书签，把喜欢的课留在这里。';
 all('.filters button').forEach(b=>press(b,b.id===navMode));
 $('chapters').scrollTop=0;
}
function alignNav(){
 let a=nav[ids.indexOf(current)];if(!a||a.hidden)return;
 const n=$('chapters'),r=a.getBoundingClientRect(),box=n.getBoundingClientRect();
 if(!r.height||!box.height)return;
 const edge=parseFloat(getComputedStyle(n).scrollPaddingBlockStart)||0;
 if(r.bottom>box.bottom-edge||r.top<box.top+edge)n.scrollTop+=r.top-box.top-box.height/3;
}
function openSide(show){
 const returnFocus=!show&&document.body.classList.contains('open')&&innerWidth<=950;
 document.body.classList.toggle('open',show);$('scrim').hidden=!show;$('menu').setAttribute('aria-expanded',String(show));
 $('stage').inert=show;
 if(show){alignNav();$('sideclose').focus({preventScroll:true})}
 else if(returnFocus)$('menu').focus({preventScroll:true});
}
function size(){let s=state.size%3;document.body.style.setProperty('--s',(window.innerWidth>720?18:17)+[0,2,4][s]+'px');$('fontup').textContent=['Aa','A+','A++'][s]}
function positionPage(i){
 let prev=L[(i-1+L.length)%L.length],next=L[(i+1)%L.length];
 for(let [id,rec,desc] of [['previous',prev,'上一课'],['following',next,'下一课']]){
  const el=$(id);el.href='#'+rec[0];el.title=desc+' · '+rec[1];el.querySelector('span').textContent=innerWidth>675?rec[0]+'  '+rec[1]:desc+' '+rec[0]
 }
 $('previous').style.visibility=i?'visible':'hidden';if(i===L.length-1)$('following').querySelector('span').textContent='回第一课'
}
const labFor={A1:0,M2:0,M3:0,M4:1,M6:1,M7:1,M11:3,M15:1,M17:1,V6:1,P1:2,P2:2,P3:2,F3:4,F5:3,R10:2,R11:0,L3:3};
// Each instrument waits for the same three WAVs. A slow request in one panel
// must not cancel the initialisation of another (e.g. the draft and mixer).
const waiting=new WeakMap();
let currentLoad=0;
function loadWaveforms(ready,fail){
 if(D.audio){ready();return}
 window.studioTracks().then(data=>{D.audio=data;ready()},fail)
}
function showRetry(note,retry){
 note.textContent='三条分轨还没有载入。检查网络后再试。';
 const btn=document.createElement('button');btn.textContent='重新载入';btn.className='soft';btn.onclick=retry;note.append(btn)
}
function needTracks(section,onReady=()=>{}){
 if(waiting.has(section))return;
 if(D.audio){section.inert=false;onReady();return}
 let notice=document.createElement('div');notice.setAttribute('role','status');notice.className='trackProgress';
 section.before(notice);section.inert=true;
 function attempt(){
   waiting.set(section,notice);
   notice.textContent='正在载入鼓、电钢琴和贝斯…';
   loadWaveforms(()=>{
    section.inert=false;notice.remove();waiting.delete(section);onReady()
   },()=>{showRetry(notice,attempt)})
 }
 attempt()
}
function selectExtra(id,deck){
 const notice=$('waitTracks'),turn=++currentLoad;
 notice.hidden=true;
 if(id==='P7')needTracks($('compareDemo'));
 else if(Object.prototype.hasOwnProperty.call(fxPages,id)||Object.prototype.hasOwnProperty.call(mixLessons,id)){
    if(!D.audio){
      deck.after(notice);notice.hidden=false;notice.textContent='正在准备两小节练习所需的分轨…';
      loadWaveforms(()=>{
       if(current===id&&turn===currentLoad){notice.hidden=true;showPlan(id,deck)}
      },()=>{if(current===id&&turn===currentLoad)showRetry(notice,()=>selectExtra(id,deck))})
    }else showPlan(id,deck)
 }else if(id==='A2'&&$('draftWrap').open&&!draftBacking)needTracks($('vocalDraft'),()=>draftSelect(draftArrangement));
 else showPlan(id,deck)
}

function showPage(id){
 if(!ids.includes(id))id='A1';
 stopAll();
 if(current)$(current).hidden=true;
 if($('carry'))$('carry').open=false;current=id;let i=ids.indexOf(id),el=$(id);
 document.title=id+' · '+L[i][1]+' ｜ 灯还亮着 · Bedroom Soul';
 $('crumb').innerHTML='<span>'+id+'</span>'+D.names[id[0]];
 el.hidden=false;$('noteLabel').textContent=id+' 本课笔记';$('idea').value=state.notes[id]||'';
 let lab=$('deck');el.querySelector('.lead').after(lab);
 if(id==='A2'&&(navMode==='labs'||location.search==='?play'))$('draftWrap').open=true;
 let sel=labFor[id];lab.hidden=sel===undefined;selectExtra(id,lab);
 if(sel!==undefined){selectLab(sel);$('saveAssets').open=id==='P1'||id==='R10';$('left').open=id==='M7'}
 nav.forEach((a,n)=>{if(n===i)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(!nav[i].hidden)nav[i].closest('details').open=true;
 if(!norm($('find').value)&&navMode==='all'){for(let g of groups)g.open=g.dataset.ch===id[0]}
 openSide(false);markSide();positionPage(i);alignNav();state.last=id;save();window.scrollTo(0,0)
}
function route(id){
 if(!ids.includes(id))return;
 if(location.hash!=='#'+id){try{history.pushState(null,'','#'+id)}catch(e){location.hash=id}}
 showPage(id)
}
function library(){
 const dlg=$('library'),rows=all('#librows li'),terms=rows.map(li=>norm(li.textContent+' '+all('.jlink,cite[title]',li).map(a=>a.title).join(' '))),buttons=all('[data-topic]');
 let selected='全部';
 function draw(){
  let q=norm($('libsearch').value),cnt=0;
  for(let [i,li] of rows.entries()){
   let show=(selected==='全部'||li.dataset.subject===selected)&&terms[i].includes(q);
   li.hidden=!show;if(show)cnt++
  }
  for(let b of buttons)press(b,b.dataset.topic===selected);
  $('libscroll').scrollTop=0;$('libcount').textContent=cnt+' 条';$('libempty').hidden=!!cnt
 }
 $('libsearch').oninput=draw;
 buttons.forEach(b=>b.onclick=()=>{selected=b.dataset.topic;draw()});
 $('libclose').onclick=()=>dlg.close();
 dlg.addEventListener('click',e=>{if(e.target.closest('.jlink'))dlg.close()});
 $('showlibrary').onclick=$('sourcejump').onclick=()=>{
   openSide(false);dlg.showModal();draw();if(innerWidth>640)$('libsearch').focus();else $('libclose').focus()
 };
 draw();
}
function initRead(){
 sheets();visuals();size();library();initNotebook();
 $('exportNotes').onclick=exportNotes;$('menu').onclick=()=>openSide(true);$('scrim').onclick=$('sideclose').onclick=()=>openSide(false);
 $('toNote').onclick=()=>{$('notes').scrollIntoView({block:'center'});$('idea').focus({preventScroll:true})};
 $('openLab').onclick=()=>{let lab=$('deck');if(lab.hidden){lab.hidden=false;selectLab(labFor[current]??activeTab)}lab.scrollIntoView({block:'start'})};
 $('collapse').onclick=()=>{stopAll();$('deck').hidden=true;$(current).scrollIntoView({block:'start'})};
 $('fontup').onclick=()=>{state.size=(state.size+1)%3;size();save()};
 $('idea').oninput=()=>{state.notes[current]=$('idea').value;save();markSide()};
 $('done').onclick=()=>{state.done[current]=!state.done[current];save();markSide()};
 $('mark').onclick=()=>{state.favs[current]=!state.favs[current];save();markSide()};
 $('find').oninput=filterNav;$('find').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){let a=nav.find(x=>!x.hidden);if(a)a.click()}};
 all('.filters button').forEach(b=>b.onclick=()=>{navMode=b.id;$('find').value='';filterNav();alignNav()});
 document.addEventListener('click',e=>{
  let a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
  if(ids.includes(a.hash.slice(1))){e.preventDefault();route(a.hash.slice(1))}
 });
 document.addEventListener('keydown',e=>{
  if($('zoom').open||$('library').open)return;
  if(e.key==='Escape'){if(document.body.classList.contains('open'))openSide(false);else stopAll()}
  if(e.target.closest('input,textarea,select,[contenteditable]')||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='/'){e.preventDefault();if(innerWidth<=950)openSide(true);$('find').focus()}
 });
 window.addEventListener('hashchange',()=>{if(location.hash.slice(1)!==current)showPage(location.hash.slice(1)||'A1')});
 window.addEventListener('resize',()=>{if(innerWidth>950&&document.body.classList.contains('open'))openSide(false);size();positionPage(ids.indexOf(current));adaptGrid()});
 window.addEventListener('pagehide',stopAll);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll()});
 showPage(location.hash.slice(1)||state.last||'A1');if(!canSave)save();if(location.search==='?idea')$('toNote').click();if(location.search==='?notes'){$('carry').open=true;$('toNote').click()}
}


// The practice engine plays only the educational material printed in the handbook.
let ac=null,master=null,group=null,rev=0,activeTab=0,mode='',timer=null,raf=0,endTimer=0,noiseBuffer=null,buffers=null;
let startAt=0,nextTime=0,nextStep=0,schedule=[],playingBar=0,stemOffset=0,stemGains=[],dragBpms=false;
const pitchName=n=>['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'][n%12]+(Math.floor(n/12)-1);
const vol=()=>+$('volume').value/100;
function outFor(el,x){$(el).parentElement.querySelector('output').textContent=x}
async function ready(){
 try{
  if(!ac){
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)throw new Error('No audio');
   ac=new Context({latencyHint:'interactive'});master=ac.createGain();master.gain.value=.78*vol();master.connect(ac.destination);
   noiseBuffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*.5),ac.sampleRate);
   let ch=noiseBuffer.getChannelData(0),seed=224315;
   for(let i=0;i<ch.length;i++){seed=(1664525*seed+1013904223)>>>0;ch[i]=.90*(seed/2147483648-1)}
  }
  if(ac.state!=='running')await ac.resume();
  if(ac.state!=='running')throw new Error('Suspended');
  return true
 }catch(e){msg('未开启试听。请用浏览器直接打开，允许声音，或播放本站 WAV。');return false}
}
function gain(v,target=group){let g=ac.createGain();g.gain.value=v;g.connect(target);return g}
function filter(type,hz,Q,target=group){let f=ac.createBiquadFilter();f.type=type;f.frequency.value=Math.min(hz,ac.sampleRate*.49);f.Q.value=Q;f.connect(target);return f}
function oscillator(freq,t,end,type,target){let o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(freq,t);o.connect(target);o.start(t);o.stop(end);return o}
function burst(t,amp,tail,hp,target=group){
 let n=ac.createBufferSource(),g=gain(0,filter('highpass',hp,.55,target));n.buffer=noiseBuffer;n.connect(g);
 g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.00004,t+tail);
 n.start(t);n.stop(t+tail+.01)
}
function tick(row,t,velocity,target=group){
 const a=velocity/100;
 if(row===0){
   let g=gain(0,target),o=oscillator(149,t,t+.42,'sine',g);
   o.frequency.exponentialRampToValueAtTime(53,t+.047);o.frequency.exponentialRampToValueAtTime(44,t+.34);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.60*a,t+.002);g.gain.exponentialRampToValueAtTime(.12*a,t+.16);g.gain.exponentialRampToValueAtTime(.00004,t+.41);
   burst(t,.09*a,.041,3600,target)
 }else if(row===1){
   let g=gain(0,target);oscillator(188,t,t+.19,'triangle',g);
   g.gain.setValueAtTime(.36*a,t);g.gain.exponentialRampToValueAtTime(.00004,t+.18);
   burst(t,.44*a,.28,1350,target);burst(t+.012,.14*a,.18,2700,target)
 }else burst(t,.32*a,.115,7100,target)
}
function tone(n,t,duration=1.3,amt=.13,target=group){
 const f=440*Math.pow(2,(n-69)/12);
 for(let [m,w,len] of [[1,1,duration],[2,.32,duration*.56],[3,.1,duration*.35],[4.005,.08,duration*.19]]){
  const g=gain(0,target);oscillator(m*f,t,t+len+.02,'sine',g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amt*w,t+.008);g.gain.exponentialRampToValueAtTime(.00004,t+len)
 }
}
function playingButton(el,running){
 const b=$(el);b.innerHTML=icon(running?'stop':'play')+(running?'停止':'播放');b.classList.toggle('live',running);press(b,running)
}
function stopAll(reset=true){
 stopExtras();
 rev++;mode='';clearInterval(timer);clearTimeout(endTimer);cancelAnimationFrame(raf);timer=null;raf=0;
 if(group&&ac){
   let g=group;g.gain.cancelScheduledValues(ac.currentTime);g.gain.setTargetAtTime(0,ac.currentTime,.005);
   let old=stemGains;for(let o of old)try{o.src.stop(ac.currentTime+.04)}catch(e){}
   setTimeout(()=>{try{g.disconnect()}catch(e){}},60);group=null
 }
 stemGains=[];schedule=[];playingButton('startbeat',false);playingButton('startstem',false);
 all('#pattern .active').forEach(b=>b.classList.remove('active'));
 if(reset){stemOffset=0;updateMixer(0)}
 msg('请先调低音量')
}
async function start(kind,reset=true){
 stopAll(reset);let ticket=rev;if(!await ready()||ticket!==rev)return false;
 group=gain(1,master);mode=kind;return true
}
function noteEnd(after){
 let ticket=rev;endTimer=setTimeout(()=>{if(rev===ticket)stopAll(false)},after*1000)
}
function selectLab(i){
 stopAll();activeTab=i;
 all('.panel',$('deck')).forEach((el,k)=>el.hidden=k!==i);
 all('[data-pick]',$('deck')).forEach((b,k)=>press(b,k===i));
 if(i===2)needTracks($('stems'));if(i===0)adaptGrid();
 if(i===1)$('pianoview').scrollLeft=Math.max(0,($('piano').offsetWidth-$('pianoview').clientWidth)/2)
}
function options(id,attr,fn){all('[data-'+attr+']',$(id)).forEach((b,i)=>b.onclick=()=>fn(i,b))}
function setOpt(id,attr,j){all('[data-'+attr+']',$(id)).forEach((b,i)=>press(b,i===j))}
const colors=['#ffce76','#ffa991','#94e0c8'];
const drums=['底鼓','军鼓','闭镲'],defaults=[
 [[1,9],[5,13],[1,5,9,13]],
 [[1,7,11],[5,13],[1,3,5,7,9,11,13,15]],
 [[1,7,11,16],[9],[1,3,5,7,9,11,13,15]]];
let preset=1,pattern=defaults[1].map(a=>a.slice()),muted=[false,false,false],accent=true,split=null;
function setPreset(i,clear=false){
 preset=i;pattern=defaults[i].map(a=>a.slice());if(clear)muted.fill(false);setOpt('styles','style',i);renderGrid();
}
function setFeel(i){
 accent=i!==0;$('swing').value=i===2?56:50;$('lag').value=i===3?15:0;
 setOpt('feels','feel',i);beatLabels();renderGrid()
}
const getBpm=()=>+$('bpm').value;
function beatLabels(){
 outFor('bpm',getBpm()+' BPM');outFor('lag',$('lag').value+' ms');outFor('swing',$('swing').value+'%');
}
function velocity(row,step){
 if(row===2)return accent?(step%4===0?76:44):68;
 return row===1?(step===12?91:95):step===0?100:step===6?78:step===10?90:84
}
function delayAt(row,step){
 return row===1?+$('lag').value/1000:(row===2&&step%4===2?60/getBpm()*(+$('swing').value/100-.5):0)
}
function adaptGrid(){
 let narrow=matchMedia('(max-width:555px)').matches;
 if(narrow===split)return;
 split=narrow;
 const n=narrow?8:16;let html='';
 for(let block=0;block<16;block+=n){
   html+='<span class="rowlabel" style="display:flex;font-size:11px;align-items:center;justify-content:center;color:#b8d2dc">'+(narrow?(block?'后两拍':'前两拍'):'十六分音符')+'</span>';
   for(let i=block;i<block+n;i++){
    html+='<span class="step '+(i%4===0?'start ':'')+(block?'lower':'')+'" data-step="'+i+'">'+(i+1)+'</span>'
   }
   for(let r=0;r<3;r++){
    html+='<button class="q" data-mute="'+r+'">'+drums[r]+'<small>静音</small></button>';
    for(let i=block;i<block+n;i++)html+='<button style="--tone:'+colors[r]+'" class="hit '+(i%4===0?'start':'')+'" data-r="'+r+'" data-step="'+i+'" aria-label="'+drums[r]+'第 '+(i+1)+' 格"></button>';
   }
 }
 $('pattern').innerHTML=html;
 all('[data-mute]',$('pattern')).forEach(b=>b.onclick=()=>{let r=+b.dataset.mute;muted[r]=!muted[r];renderGrid()});
 all('.hit',$('pattern')).forEach(b=>b.onclick=()=>{
   let r=+b.dataset.r,i=+b.dataset.step+1;
   if(pattern[r].includes(i))pattern[r]=pattern[r].filter(x=>x!==i);else pattern[r].push(i);
   setOpt('styles','style',-1);renderGrid();
   msg(drums[r]+'第 '+i+' 格'+(pattern[r].includes(i)?'已加入':'已移除')+(muted[r]?' · 本行已静音':''))
 });
 renderGrid()
}
function renderGrid(){
 all('[data-mute]',$('pattern')).forEach(b=>{
  let r=+b.dataset.mute;b.querySelector('small').textContent=muted[r]?'恢复':'静音';
  b.setAttribute('aria-label',drums[r]+(muted[r]?'恢复':'静音'));press(b,muted[r])
 });
 all('.hit',$('pattern')).forEach(b=>{
   let r=+b.dataset.r,i=+b.dataset.step;press(b,pattern[r].includes(i+1));b.classList.toggle('mute',muted[r]);b.classList.toggle('weak',r===2&&accent&&i%4!==0);
   b.title=drums[r]+'第 '+(i+1)+' 格 · '+(pattern[r].includes(i+1)?'力度 '+velocity(r,i):'休止')
 })
}
function runBeat(){
 while(mode==='beat'&&nextTime<ac.currentTime+.105){
  let s=nextStep;if(nextTime>=ac.currentTime-.025){
   for(let r=0;r<3;r++)if(!muted[r]&&pattern[r].includes(s+1))tick(r,nextTime+delayAt(r,s),velocity(r,s));
   schedule.push([nextTime,s])
  }
  nextStep=(nextStep+1)%16;nextTime+=15/getBpm()
 }
}
function beatFrame(){
 if(mode!=='beat')return;
 let i=null;while(schedule.length&&schedule[0][0]<=ac.currentTime)i=schedule.shift()[1];
 if(i!==null){all('#pattern .active').forEach(b=>b.classList.remove('active'));all('#pattern [data-step="'+i+'"]').forEach(b=>b.classList.add('active'))}
 raf=requestAnimationFrame(beatFrame)
}
async function startBeat(){
 if(mode==='beat'){stopAll();return}
 if(!await start('beat'))return;
 nextStep=0;nextTime=ac.currentTime+.048;runBeat();timer=setInterval(runBeat,23);beatFrame();
 playingButton('startbeat',true);msg('一小节循环 · 可边听边改')
}
function initBeat(){
 adaptGrid();beatLabels();$('startbeat').onclick=startBeat;
 options('styles','style',i=>setPreset(i));options('feels','feel',setFeel);
 $('bpm').oninput=beatLabels;
 for(let id of ['swing','lag'])$(id).oninput=()=>{beatLabels();setOpt('feels','feel',-1)};
 $('resetBeat').onclick=()=>{$('bpm').value=80;setPreset(1,true);setFeel(1);msg('已恢复 · 切分鼓型 · 80 BPM')};
 $('makeDrums').onclick=()=>{
  let notes=[];
  for(let r=0;r<3;r++)if(!muted[r])for(let s of pattern[r]){
   let start=(s-1)*120+Math.round(delayAt(r,s-1)*getBpm()*8);
   notes.push([start,Math.min([90,95,52][r],1920-start),[36,38,42][r],velocity(r,s-1)])
  }
  if(!notes.length){msg('没有发声的格子。请先点亮一格并恢复该行。');return}
  download('Drums-'+getBpm()+'bpm.mid',makeMidi([notes],getBpm(),1920),'audio/midi');msg('已准备一小节鼓的 MIDI')
 }
}


// Sound one chord or a single piano key at a time.
const chordData=[
 ['C',[60,64,67],'先听 C、E、G。跟着最高的 G 轻哼，换成 Cm 时继续哼同一个 G。'],
 ['Cm',[60,63,67],'只把 E 降半音到 Eb。留意中间这个声音怎样改变整组和弦的颜色。'],
 ['Cmaj7',[60,64,67,71],'把 B 放到 C 大三和弦上方。试着单独唱这个音，再回到 C。'],
 ['C7',[60,64,67,70],'七音从 B 降到 Bb，和 Cmaj7 相差一个半音。'],
 ['Cm7',[60,63,67,70],'保留 Bb，E 换成 Eb。先和 C7 比，再和 Cm 比。'],
 ['Cadd9',[60,64,67,74],'有 D，没有 B 或 Bb。把七音拿走后，空间有没有变大？'],
 ['Cmaj9',[60,64,67,71,74],'比 Cmaj7 多一个 D5。试着把注意力放在 B 和 D 的关系上。'],
 ['C9',[60,64,67,70,74],'九音 D 还在，七音改成了 Bb。和 Cmaj9 来回比较。'],
 ['Cm9',[60,63,67,70,74],'在 Cm7 上加 D。先仔细分辨 Eb 和高八度附近的 D。'],
 ['Csus4',[60,65,67],'用 F 暂时代替三音 E，再点 C，听 F 回到 E 的放松。'],
 ['C6/9',[60,64,67,69,74],'用 A 取代 Cmaj9 的 B。想把这两种感觉放在结尾的哪一种？'],
 ['Fmaj7',[53,57,60,64],'这是练习第一小节的键盘四音。展开下方的低音实验，加入 D2。'],
 ['F',[53,57,60],'先记住 A，再换成 Fm，最后回到 C。'],
 ['Fm',[53,56,60],'把 A 降到 Ab，再听 C 里的 G。对照 M8 的半音走向。'],
 ['G7',[55,59,62,65],'从 G 数起，七音是 F。试着听 B 向 C、F 向 E 的两条线。']
];
let chosen=0,low=-1,solo=-1;
function keysLit(notes){
 all('#piano button').forEach(k=>{const on=notes.includes(+k.dataset.pitch);k.classList.toggle('on',on);k.classList.toggle('sel',+k.dataset.pitch===solo);press(k,on||+k.dataset.pitch===solo)});
}
function chordUI(){
 let [name,notes,desc]=chordData[chosen],bass=low>=0?pitchName(low):'';
 $('cname').textContent=name+(low>=0?' + '+bass:'');
 $('pitches').textContent=(low>=0?bass+'·'+low+'  /  ':'')+notes.map(n=>pitchName(n)+'·'+n).join('  ');
 $('desc').textContent=chosen===11&&low===38?'D2 在最下面，F、A、C、E 在上面。五个音合成 Dm9。':desc;
 $('named').textContent=solo<0?'金色是和弦音。点一个键，单独听它。':'刚才单独听了 '+pitchName(solo)+'，MIDI '+solo+'。金色仍标着其余和弦音。';
 keysLit(notes);setOpt('chordlist','chord',chosen);setOpt('inversions','low',[-1,38,31,36,33].indexOf(low))
}
async function hearChord(n=-1){
 solo=n;chordUI();
 if(!await start('chord'))return;
 let t=ac.currentTime+.025;
 if(n>=0){tone(n,t,1.9,.24);msg('单键 '+pitchName(n)+' · MIDI '+n)}
 else {
  let notes=chordData[chosen][1];
  for(let p of notes)tone(p,t,2.45,.156*Math.sqrt(3/notes.length));
  if(low>=0)tone(low,t,2.3,.205);
  msg('同时按下 · '+$('cname').textContent)
 }
 noteEnd(2.7)
}
function initChord(){
 let keys=Array.from({length:29},(_,i)=>48+i),isWhite=n=>[0,2,4,5,7,9,11].includes(n%12);
 let white=keys.filter(isWhite).length,seen=0;
 for(let n of keys){
  let w=isWhite(n),k=document.createElement('button');k.className=w?'white':'black';
  k.style.width=(w?100:63)/white+'%';k.style.left=(w?seen:seen-.315)*100/white+'%';
  k.title=pitchName(n)+' · MIDI '+n;k.textContent=w?pitchName(n):pitchName(n).slice(0,-1);
  k.dataset.pitch=n;k.setAttribute('aria-label',k.title);k.onclick=()=>hearChord(n);$('piano').appendChild(k);if(w)seen++
 }
 $('chordlist').innerHTML=chordData.map((c,i)=>'<button data-chord="'+i+'">'+c[0]+'</button>').join('');
 $('inversions').innerHTML=[-1,38,31,36,33].map(n=>'<button data-low="'+n+'">'+(n<0?'只听右手':pitchName(n)+' · '+n)+'</button>').join('');
 options('chordlist','chord',i=>{chosen=i;hearChord()});options('inversions','low',(i,b)=>{low=+b.dataset.low;hearChord()});
 $('listenChord').onclick=()=>hearChord();$('biggerKeys').onclick=()=>{let big=$('piano').classList.toggle('big');press($('biggerKeys'),big);$('biggerKeys').textContent=big?'缩小琴键':'放大琴键';$('pianoview').scrollLeft=($('piano').offsetWidth-$('pianoview').clientWidth)/2};chordUI()
}
function makeMidi(tracks,bpm,ticks){
 function txt(s){return Array.from(s,c=>c.charCodeAt(0))}
 function bytes(n,c){return Array.from({length:c},(_,i)=>(n>>>(8*(c-1-i)))&255)}
 function vl(n){let out=[n&127];while((n>>>=7)>0)out.unshift((n&127)|128);return out}
 function chunk(label,data){return [...txt(label),...bytes(data.length,4),...data]}
 const header=chunk('MThd',[0,1,0,tracks.length+1,1,224]);
 const conductor=chunk('MTrk',[0,255,81,3,...bytes(Math.round(60000000/bpm),3),0,255,88,4,4,2,24,8,...vl(ticks),255,47,0]);
 let body=[];
 tracks.forEach((list,i)=>{
  let ch=[9,0,1][i],name=txt(['Drums','Keys','Bass'][i]),raw=[0,255,3,name.length,...name],end=0;
  let ev=list.flatMap(([at,dur,note,v])=>[[at,1,note,v],[at+dur,0,note,0]]);
  ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);
  for(let [at,on,note,v] of ev){raw.push(...vl(at-end),(on?144:128)+ch,note,v);end=at}
  raw.push(...vl(Math.max(0,ticks-end)),255,47,0);body.push(...chunk('MTrk',raw));
 });
 return new Uint8Array([...header,...conductor,...body])
}
let gates=[true,true,true],lastBar=-1,lastSec=-1;
function gatesUI(){
 all('#tracks button').forEach((btn,i)=>{press(btn,!gates[i]);btn.querySelector('small').textContent=gates[i]?'静音':'恢复';btn.setAttribute('aria-label',['鼓','键盘','贝斯'][i]+(gates[i]?'静音':'恢复'))});
 all('#muteSets button').forEach(b=>press(b,b.dataset.gates===gates.map(Number).join('')));
 if(mode==='stems')stemGains.forEach(({mix},i)=>mix.gain.setTargetAtTime(gates[i] ? .85 : 0,ac.currentTime,.008));
 if(mode==='stems')msg(gates.some(Boolean)?'分轨播放 · 80 BPM':'三轨均已静音，点轨名恢复')
}
function updateMixer(pos){
 let bar=clamp(Math.floor(pos/3),0,7),sec=Math.floor(pos);
 $('tracks').style.setProperty('--now',clamp(pos/24*100,0,100)+'%');
 if(bar!==lastBar){
  lastBar=bar;setOpt('bars','bar',bar);
  $('playingNotes').textContent='第 '+(bar+1)+' 小节　'+D.chords[bar]+'　/　琴 '+D.keys[bar].map(pitchName).join(' ')+'　/　贝斯 '+pitchName(D.bass[bar])
 }
 if(sec!==lastSec){lastSec=sec;$('counter').textContent='00:'+String(sec).padStart(2,'0')}
}
function stemFrame(){
 if(mode!=='stems')return;
 let t=Math.max(0,ac.currentTime-startAt)+stemOffset;
 if($('repeat').checked)t%=24;
 else if(t>=24){stopAll();updateMixer(24);msg('八小节结束 · 24 秒');return}
 updateMixer(t);raf=requestAnimationFrame(stemFrame)
}
async function beginStems(offset=0){
 if(!await start('stems',false))return;
 let ticket=rev;msg('正在准备三条 WAV…');
 try{
  if(!buffers)buffers=Promise.all(D.audio.map(a=>ac.decodeAudioData(unbase(a).buffer)));
  const tracks=await buffers;if(ticket!==rev)return;
  stemOffset=offset;startAt=ac.currentTime+.06;
  stemGains=tracks.map((track,i)=>{
   let src=ac.createBufferSource(),mix=gain(gates[i] ? .85 : 0);src.buffer=track;src.loop=$('repeat').checked;
   src.connect(mix);src.start(startAt,stemOffset);return {src,mix}
  });
  playingButton('startstem',true);gatesUI();stemFrame()
 }catch(e){if(ticket===rev){buffers=null;stopAll();msg('当前浏览器无法解码。请取出 WAV，用本机播放器打开。')}}
}
function initStems(){
 $('bars').innerHTML=D.chords.map((s,i)=>'<button data-bar="'+i+'" aria-label="从第 '+(i+1)+' 小节 '+s+' 播放"><span>0'+(i+1)+'</span>'+s+'</button>').join('');
 options('bars','bar',i=>beginStems(i*3));
 let html='';
 for(let i=0;i<3;i++){
  const d=D.waves[i].map((v,x)=>'M'+(2*x+1)+' '+nformat(20-v)+'v'+nformat(2*v)).join('');
  html+='<button style="--strip:'+colors[i]+'">'+['鼓','琴','贝斯'][i]+'<small>静音</small></button><div class="wave" style="--strip:'+colors[i]+'"><svg aria-hidden="true" viewBox="0 0 768 40" preserveAspectRatio="none"><path d="M0 20H768" stroke="currentColor" stroke-width=".35"/><path d="'+d+'" stroke="currentColor" stroke-width="1.8"/></svg></div>'
 }
 $('tracks').innerHTML=html;
 all('#tracks button').forEach((b,i)=>b.onclick=()=>{gates[i]=!gates[i];gatesUI()});
 options('muteSets','gates',(i,b)=>{gates=b.dataset.gates.split('').map(c=>c==='1');gatesUI()});
 $('startstem').onclick=()=>{if(mode==='stems')stopAll();else beginStems()};
 $('repeat').onchange=()=>{if(mode==='stems'&&stemGains.length)beginStems((Math.max(0,ac.currentTime-startAt)+stemOffset)%24)};
 gatesUI();updateMixer(0);
 for(let [i,f] of [...D.track,'00_All'].entries()){
  let row=document.createElement('div');row.innerHTML='<span>'+f+'</span>';
  for(let ext of (i===3?['mid']:['wav','mid'])){
   let b=document.createElement('button');b.className='soft';b.innerHTML=icon('download')+(ext==='mid'?'MIDI':'WAV');b.title='保存 '+f+'.'+ext;b.setAttribute('aria-label',b.title);
   b.onclick=()=>{let data=ext==='mid'?D.files[f]:D.audio[i];download(f+'.'+ext,unbase(data),ext==='mid'?'audio/midi':'audio/wav');msg('已准备 '+f+'.'+ext)};
   row.appendChild(b)
  }$('filelist').appendChild(row)
 }
 const trans=$('trans'),scale=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
 for(let n=-6;n<=6;n++){let op=document.createElement('option');op.value=n;op.textContent=(n>0?'+':'')+n+' 半音 · '+scale[(n+12)%12]+' 大调';trans.appendChild(op)}
 trans.value=-2;
 trans.onchange=()=>{let n=+trans.value;$('transposeNote').textContent='第一小节 · 键盘 MIDI '+D.keys[0].map(k=>k+n).join('、')+'　贝斯 '+(D.bass[0]+n)+'　鼓号不变'};
 trans.onchange();$('exportAll').onclick=()=>{
  let n=+trans.value,events=D.events.map((list,i)=>list.map(([t,d,note,v])=>[t,d,note+(i===0?0:n),v]));
  const bytes=makeMidi(events,80,15360);
  download('All-'+scale[(n+12)%12]+'-'+n+'st.mid',bytes,'audio/midi');msg('已准备移调 MIDI · 不含音色')
 }
}


// One chord with a variable amplitude envelope. One percussion hit with short delays.
const envIds=['att','dec','sus','rel','hipass','lopass'],envPresets=[[10,320,16,220,40,8700],[450,520,66,1480,60,3200],[15,245,52,170,300,3200]];
const getEnv=()=>envIds.map(id=>+$(id).value);
function paintEnv(){
 const [a,d,s,r,h,l]=getEnv();
 envIds.forEach((key,i)=>outFor(key,$(key).value+[' ms',' ms','%',' ms',' Hz',' Hz'][i]));
 const x=m=>18+m/3800*700,xy=[[0,79],[a,16],[a+d,79-.63*s],[1600,79-.63*s],[1600+r,79]].map(([ms,y])=>nformat(x(ms))+','+nformat(y)).join(' ');
 let art='<svg viewBox="0 0 736 114" role="img" aria-label="音量包络，按下后 1.6 秒松开"><path d="M18 79H718" stroke="#7392a8"/><path d="M'+x(1600)+' 9V84" stroke="#b9d1e1" stroke-dasharray="3 3"/>';
 art+='<polygon points="'+xy+'" fill="#8edaca" opacity=".2"/><polyline points="'+xy+'" fill="none" stroke="#ffcd76" stroke-width="3" stroke-linejoin="round"/><g font-size="17" fill="#d5e4ee"><text x="18" y="103">按下</text><text x="'+x(1600)+'" y="103" text-anchor="middle">松开 1.6 s</text><text x="717" y="103" text-anchor="end">结束 '+nformat((1600+r)/1000,2)+' s</text></g></svg>';
 $('envelope').innerHTML=art
}
function timbre(i){envIds.forEach((k,j)=>$(k).value=envPresets[i][j]);setOpt('timbres','synth',i);paintEnv()}
async function hearEnv(){
 if(!await start('env'))return;
 let [a,d,s,r,h,l]=getEnv(),t=ac.currentTime+.03;
 const chain=filter('highpass',h,.6,filter('lowpass',l,.65)),amp=gain(0,chain);
 amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(.102,t+a/1000);amp.gain.linearRampToValueAtTime(.102*s/100,t+(a+d)/1000);amp.gain.setValueAtTime(.102*s/100,t+1.6);amp.gain.linearRampToValueAtTime(.00001,t+1.6+r/1000);
 for(let p of [60,64,67,71])oscillator(440*2**((p-69)/12),t,t+1.61+r/1000,'sawtooth',amp);
 msg('Cmaj7 · 按下 1.6 秒后松开');noteEnd(1.72+r/1000)
}
let choice=3;const rateLabels=['短回声','十六分','八分三连音','八分','附点八分','四分'];
const ms=()=>choice?60000/(+$('tempo').value)*[0,.25,1/3,.5,.75,1][choice]:100;
function drawEcho(){
 setOpt('rates','rate',choice);
 let time=ms(),wet=+$('wet').value/100,fb=+$('feed').value/100;
 $('echoval').textContent=nformat(time,2)+' ms';outFor('tempo',$('tempo').value+' BPM');outFor('wet',$('wet').value+'%');outFor('feed',$('feed').value+'%');
 let label='原声',art='<svg role="img" aria-label="第一下回声间隔 '+nformat(time,2)+' 毫秒" viewBox="0 0 720 119"><path d="M18 83H702" stroke="#7d9bad"/>';
 for(let i=0;i<=6;i++){
  let y=i===0?1:wet*fb**(i-1),x=26+108*i;if(y<.001)break;
  art+='<path d="M'+x+' 82v-'+nformat(y*64)+'" stroke="'+(i?'#8cd8c6':'#ffcc75')+'" stroke-width="11" stroke-linecap="round"/>';
  if(i===1)label='+'+nformat(time,1);if(i>1)label=nformat(time*i,1);
  art+='<text x="'+(x-10)+'" y="108" font-size="16" fill="#d0e3e9">'+label+'</text>'
 }
 $('echographic').innerHTML=art+'<text x="700" y="22" text-anchor="end" font-size="16" fill="#a5c8d2">时间 / ms</text></svg>'
}
async function echoHear(dry){
 if(!await start('echo'))return;
 let t=ac.currentTime+.04,dt=ms()/1000,w=+$('wet').value/100,f=+$('feed').value/100;
 tick(1,t,85);let n=0;
 if(!dry)for(let i=1;i<23&&w>=.006;i++){tick(1,t+i*dt,85*w);w*=f;n=i}
 msg(dry?'只听原声':'第一下回声间隔 '+nformat(dt*1000,2)+' 毫秒');noteEnd(.42+dt*n)
}
function initAll(){
 all('[data-pick]').forEach((b,i)=>b.onclick=()=>selectLab(i));
 $('volume').oninput=()=>{outFor('volume',$('volume').value+'%');syncExtraVolume();if(ac&&master)master.gain.setTargetAtTime(.78*vol(),ac.currentTime,.012)};
 $('halt').onclick=()=>stopAll();initStems();initBeat();initChord();timbre(0);
 options('timbres','synth',timbre);envIds.forEach(k=>$(k).oninput=()=>{setOpt('timbres','synth',-1);paintEnv()});$('hearEnv').onclick=hearEnv;
 $('rates').innerHTML=rateLabels.map((s,i)=>'<button data-rate="'+i+'">'+s+'</button>').join('');
 options('rates','rate',i=>{choice=i;drawEcho()});
 for(let key of ['tempo','wet','feed'])$(key).oninput=drawEcho;
 $('tapDry').onclick=()=>echoHear(true);$('tapEcho').onclick=()=>echoHear(false);drawEcho();initExercises();initRead()
}

// A5 · small A/B ear tests. The two examples differ in one documented feature.
let trial=0,answers=[],revealed=false,order=[],heard=[false,false],correct=0;
const quiz=[
 ['哪段多了一下底鼓？','留意第一声“啪”之后的半拍。','多出的底鼓落在第 7 格。第 5 格军鼓之后，数“二、和”，在“和”上听到它。','M2'],
 ['哪段的闭镲有明显的轻重交替？','只追踪那串短促的“次”。','两边的落点完全一样。重的力度是 76，轻的是 44。均匀版每一下都是 60。','M3'],
 ['哪段和弦中间的音更低？','低音和最高音都没动。试着跟唱中间那一个。','C 大三和弦的 E 降一个半音到 Eb，变成 Cm。两端的 C、G 始终相同。','M6'],
 ['哪段在琴的下面加了低音？','高处的四个琴音完全相同。','右手是 F、A、C、E。加入低音 D2 后，整体听成 Dm9。试试用耳机再听。','M7'],
 ['哪段声音慢慢浮起来？','只比较按键后第一个半秒。','起音时间分别是 10 和 450 毫秒。较慢的版本花更多时间才到达相同的峰值。','M11'],
 ['哪段回声等得更久？','原声后面只有一次较轻的重复。','在 80 BPM 下，八分音符等 375 毫秒，四分音符等 750 毫秒。','F3']
];
const playerTail=()=>'<div class="exFoot"><label class="range">'+icon('audio')+'<input aria-label="示范音量" type="range" min="0" max="100" value="60"><output>60%</output></label><span class="exStatus" role="status"></span><button class="soft exStop">'+icon('stop')+'停止</button></div>';
function extra(parent,id,markup){
 let box=document.createElement('section');box.id=id;box.className='extra';box.innerHTML=markup+playerTail();$(parent).querySelector('.lead').after(box);
 box.querySelector('.exStop').onclick=()=>stopAll();
 box.querySelector('.exFoot input[type=range]').oninput=e=>{$('volume').value=e.target.value;$('volume').oninput()};
 return box
}
function syncExtraVolume(){all('.exFoot input').forEach(el=>{el.value=$('volume').value;el.nextElementSibling.textContent=el.value+'%'})}
function say(id,text){$(id).querySelector('.exStatus').textContent=text}
function stopExtras(){
 stopCompare();stopMix();
 if($('draftTimeline')){$('draftTimeline').classList.remove('live');$('draftClock').textContent='0 秒'}
 all('.exStatus').forEach(el=>el.textContent='');
 all('.extra .playing').forEach(el=>el.classList.remove('playing'));
 if($('playPlan'))$('playPlan').innerHTML=icon('play')+'听八小节'
}
function initQuiz(){
 const el=extra('A5','testAB','<div class="exTop"><b>六道听辨题</b><span id="quizCount"></span></div><div id="quizProgress"></div><h4 id="prompt"></h4><p class="micro" id="clue"></p><div class="pairs">'+[0,1].map(i=>'<div><button class="play hear">'+icon('play')+'听'+'甲乙'[i]+'</button><button class="soft answer">我选'+'甲乙'[i]+'</button></div>').join('')+'</div><div id="result" role="status"></div><div class="exTop" id="quizBottom"><button class="soft" id="prevTest">再来一轮</button><button id="nextTest" class="play">下一题 '+icon('next')+'</button></div>');
 all('.hear',el).forEach((b,i)=>b.onclick=()=>listenAB(i));all('.answer',el).forEach((b,i)=>b.onclick=()=>decide(i));
 $('prevTest').onclick=()=>{stopAll();resetQuiz()};$('nextTest').onclick=()=>{stopAll();if(trial===5)resetQuiz();else {trial++;refreshQuiz()}};
 resetQuiz()
}
function resetQuiz(){
 trial=0;answers=[];correct=0;order=quiz.map(()=>Math.random()<.5?0:1);refreshQuiz()
}
function quizProgress(){
 $('quizCount').textContent='第 '+(trial+1)+' / 6 题　已答对 '+correct+' 题';
 $('quizProgress').innerHTML=quiz.map((_,i)=>'<i class="'+(answers[i]===true?'pass':answers[i]===false?'retry':i===trial?'now':'')+'"></i>').join('')
}
function refreshQuiz(){
 revealed=false;heard=[false,false];quizProgress();
 $('prompt').textContent=quiz[trial][0];$('clue').textContent=quiz[trial][1];
 $('result').textContent='先听完两边，再作判断。';$('nextTest').disabled=true;$('nextTest').innerHTML=(trial===5?'再练一轮':'下一题')+icon('next');$('prevTest').style.visibility=trial===0||trial===5?'hidden':'visible';$('prevTest').textContent='从头再来';
 all('.answer',$('testAB')).forEach(b=>{b.disabled=true;b.classList.remove('wins','miss')});
 all('.hear',$('testAB')).forEach((b,i)=>b.innerHTML=icon('play')+'听'+'甲乙'[i])
}
function decide(i){
 if(!heard.every(Boolean)||revealed)return;
 stopAll();revealed=true;let target=order[trial],ok=i===target;answers[trial]=ok;if(ok)correct++;
 quizProgress();let btns=all('.answer',$('testAB'));btns.forEach(b=>b.disabled=true);btns[target].classList.add('wins');if(!ok)btns[i].classList.add('miss');
 $('nextTest').disabled=false;
 const [q,clue,detail,link]=quiz[trial];
 $('result').innerHTML='<b>'+(ok?'听出来了。':'再听一次。')+'是'+'甲乙'[target]+'。</b> '+detail+' <a href="#'+link+'">回 '+link+' 练习</a>';
 if(trial===5)$('result').insertAdjacentHTML('beforeend','<p>这一轮答对 '+correct+' / 6。'+(correct===6?'带着这些线索，去听一首喜欢的歌。':'可以先练 '+quiz.filter((_,j)=>!answers[j]).map(r=>'<a href="#'+r[3]+'">'+r[3]+'</a>').join('、')+'，再换顺序重听。')+'</p>')
}
async function listenAB(i){
 if(!await start('quiz')){say('testAB','请在浏览器中允许声音');return}
 let changed=i===order[trial],at=ac.currentTime+.05,duration=2,b=all('.hear',$('testAB'))[i],token=rev;
 b.classList.add('playing');say('testAB','正在听'+'甲乙'[i]);
 if(trial===0||trial===1){
  duration=3.05;
  for(let pos=0;pos<16;pos++){
   let t=at+pos*.1875;
   if(trial===0){
    if([0,10].includes(pos)||changed&&pos===6)tick(0,t,pos===6?87:95);
    if(pos===4||pos===12)tick(1,t,84)
   }else if(pos%2===0)tick(2,t,changed?(pos%4===0?76:44):60)
  }
 }else if(trial===2){
  for(let n of [60,changed?63:64,67])tone(n,at,2,.16)
 }else if(trial===3){
  for(let n of [53,57,60,64])tone(n,at,2,.124);if(changed)tone(38,at,2,.22)
 }else if(trial===4){
  let g=gain(0);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.14,at+(changed ? .45 : .01));g.gain.setValueAtTime(.14,at+.70);g.gain.linearRampToValueAtTime(.0001,at+1.6);
  for(let p of [60,64,67])oscillator(440*2**((p-69)/12),at,at+1.65,'triangle',g);
  duration=1.69
 }else{
  tick(1,at,83);tick(1,at+(changed ? .75 : .375),45);duration=1.2
 }
 endTimer=setTimeout(()=>{
  if(token!==rev)return;stopAll(false);heard[i]=true;b.innerHTML=icon('play')+'再听'+'甲乙'[i];
  if(!revealed){
    if(heard.every(Boolean)){all('.answer',$('testAB')).forEach(e=>e.disabled=false);$('result').textContent='两边都已听过。你选哪边？'}
    else $('result').textContent='听完'+'甲乙'[i]+'了。再听'+'乙甲'[i]+'。'
  }
 },(duration+.08)*1000)
}
function initMeter(){
 const el=extra('M16','subdivide','<div class="exTop"><b>一拍的三种分法</b><span>80 BPM　/　两小节</span></div><div id="subline"></div><div class="picks" id="divButtons">'+['只听大拍','均分两份','均分三份','只留首尾'].map((s,i)=>'<button data-div="'+i+'">'+icon('play')+s+'</button>').join('')+'</div><p class="micro">底鼓始终在拍头。点任意按钮开始试听两小节，比较闭镲在拍内的位置。</p>');
 options('divButtons','div',i=>playMeter(i));drawMeter(1)
}
const beatsplit=[[0],[0,.5],[0,1/3,2/3],[0,2/3]];
function drawMeter(i){
 setOpt('divButtons','div',i);
 let lines=['<svg viewBox="0 0 740 102" role="img" aria-label="四个大拍及细分">'];
 for(let j=0;j<4;j++){
  let x=25+j*177;
  lines.push('<rect x="'+x+'" y="9" width="171" height="84" rx="6" fill="#28465d"/>','<text x="'+(x+18)+'" y="36" font-size="19" text-anchor="middle" fill="#ffcf75">'+(j+1)+'</text>');
  for(let pt of beatsplit[i])lines.push('<circle cx="'+(x+18+pt*177)+'" cy="64" r="10" fill="'+(pt===0?'#ffcf75':'#99dfcb')+'"/>')
 }$('subline').innerHTML=lines.join('')+'</svg>'
}
async function playMeter(i){
 drawMeter(i);if(!await start('subdivide')){say('subdivide','请允许声音');return}
 const t0=ac.currentTime+.05;
 for(let j=0;j<8;j++){let t=t0+j*.75;tick(0,t,j%4===0?89:72);if(i>0)for(let q of beatsplit[i])tick(2,t+q*.75,q===0?92:71)}
 say('subdivide',['每拍 750 毫秒','每份 375 毫秒','每份 250 毫秒','长 500 毫秒，短 250 毫秒'][i]);noteEnd(6.07)
}


// P8 / M18 · edits apply to this eight-bar teaching exercise only.
let arrangement,styleIndex=0,firstbar=false;
const initMask=['00001110','11111111','00111110'];
const keyRhythms=[[[0,12]],[[0,4],[6,2],[14,2]],[[2,2],[10,2],[12,3]]];
function planEvents(){
 const out=[D.events[0].filter(([s])=>arrangement[0][Math.floor(s/1920)]),[],D.events[2].filter(([s])=>arrangement[2][Math.floor(s/1920)])];
 for(let bar=0;bar<8;bar++){
  if(!arrangement[1][bar])continue;
  for(let [offset,len] of keyRhythms[styleIndex]){
   D.keys[bar].forEach((n,j)=>out[1].push([bar*1920+offset*120,len*120,n,[63,55,56,67][j]-(styleIndex===1&&offset>0?10:0)]))
  }
 }
 return out
}
function saveMask(){state.plan={cells:arrangement.map(r=>r.map(Number).join('')),piano:styleIndex};save()}
function validatePlan(){
 const old=state.plan||{};
 if(Array.isArray(old.cells)&&old.cells.length===3&&old.cells.every(s=>typeof s==='string'&&/^[01]{8}$/.test(s))&&[0,1,2].includes(old.piano))return old;
 return {cells:initMask,piano:0}
}
function refreshPlan(){
 all('.planBeat').forEach(b=>{
  let row=+b.dataset.row,bar=+b.dataset.bar,active=arrangement[row][bar];press(b,active);
  b.textContent=active?'●':'–';b.setAttribute('aria-label',['鼓','琴','贝斯'][row]+'第 '+(bar+1)+' 小节，'+(active?'有声':'休止'))
 });
 setOpt('planPicks','keys',styleIndex);
 $('planMsg').textContent=['每小节第 1 格起音，持续 12 格。','每小节第 1、7、15 格起音。','每小节第 3、11、13 格起音。'][styleIndex]+' 改开关或琴法后，重新按播放。'
}
function restorePlan(allOn){
 stopAll();arrangement=initMask.map(s=>[...s].map(x=>allOn||x==='1'));styleIndex=0;refreshPlan();saveMask()
}
function initPlan(){
 const el=extra('P8','planner','<div class="exTop"><b>八小节编排练习</b><span>80 BPM　/　4 拍</span></div><div id="planRows"></div><div class="picks" id="planPicks"><span>琴法</span><button data-keys="0">A 托着走</button><button data-keys="1">B 回答</button><button data-keys="2">C 留白</button></div><p class="micro" id="planMsg"></p><div class="flex"><button class="play" id="playPlan">'+icon('play')+'听八小节</button><button id="playOne" class="soft">听第 1 小节</button><button class="soft" id="savePlan">'+icon('download')+'导出编排 MIDI</button></div><div class="flex"><button class="soft" id="resetPlan">示范开关</button><button class="soft" id="planFull">全部点亮</button><span class="micro">圆点表示有声，短线表示休止。</span></div>');
 let data=validatePlan();arrangement=data.cells.map(s=>[...s].map(x=>x==='1'));styleIndex=data.piano;
 let cells='<span>小节</span>'+D.chords.map((c,i)=>'<span data-col="'+i+'">'+(i+1)+'</span>').join('');
 for(let i=0;i<3;i++){cells+='<span>'+['鼓','琴','贝斯'][i]+'</span>';for(let j=0;j<8;j++)cells+='<button class="planBeat" data-row="'+i+'" data-bar="'+j+'" data-col="'+j+'" style="--tone:'+colors[i]+'"></button>'}
 $('planRows').innerHTML=cells;
 all('.planBeat').forEach(b=>b.onclick=()=>{
   stopAll();let r=+b.dataset.row,j=+b.dataset.bar;arrangement[r][j]=!arrangement[r][j];refreshPlan();saveMask()
 });
 options('planPicks','keys',i=>{stopAll();styleIndex=i;refreshPlan();saveMask()});
 $('resetPlan').onclick=()=>restorePlan(false);$('planFull').onclick=()=>restorePlan(true);
 $('playPlan').onclick=()=>playMask(false);$('playOne').onclick=()=>playMask(true);
 $('savePlan').onclick=()=>{
  let ev=planEvents();if(!ev.some(r=>r.length)){say('planner','先点亮至少一格');return}
  download('Eight-Bars-'+('ABC'[styleIndex])+'-80bpm.mid',makeMidi(ev,80,15360),'audio/midi');say('planner','已准备 8 小节 MIDI')
 };
 refreshPlan()
}
function heldNote(n,v,t,d,isBass){
 let hz=440*Math.pow(2,(n-69)/12),amp=(isBass ? .29 : .136)*v/90;
 for(let [k,portion,decay] of [[1,1,isBass ? .82 : .43],[2,isBass ? .52 : .30,.18],[3,.115,.095]]){
  let g=gain(0),m=Math.min(.016,d/3);
  oscillator(hz*k,t,t+d+.058,'sine',g);g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(amp*portion,t+m);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp*portion*decay),t+d);g.gain.linearRampToValueAtTime(.00005,t+d+.055)
 }
}
async function playMask(one){
 if(mode==='plan'&&one===firstbar){stopAll();return}
 if(!await start('plan')){say('planner','请允许声音');return}
 firstbar=one;
 const tracks=planEvents(),cap=one?1920:15360,t0=ac.currentTime+.065;
 if(!tracks.some(r=>r.some(e=>e[0]<cap))){stopAll();say('planner',one?'第一小节全部休止，请先点亮一个声部':'所有声部都休止了');return}
 let jobs=[];
 tracks.forEach((tr,r)=>tr.forEach(([s,d,n,v])=>{if(s<cap)jobs.push([s/640,r,n,v,d/640])}));
 jobs.sort((a,b)=>a[0]-b[0]);
 $('playPlan').innerHTML=one?icon('play')+'听八小节':icon('stop')+'停止播放';
 let prev=-1;
 function queue(){
  if(mode!=='plan')return;
  let now=ac.currentTime-t0;
  if(now>=cap/640+.02){stopAll(false);say('planner',one?'第一小节结束':'八小节结束 · 24 秒');return}
  if(now>=0&&now<cap/640&&Math.floor(now/3)!==prev){
   prev=Math.floor(now/3);all('#planRows [data-col]').forEach(b=>b.classList.toggle('playing',+b.dataset.col===prev));
   let what=arrangement.map((r,i)=>r[prev]?['鼓','琴','贝斯'][i]:'').filter(Boolean).join('、');say('planner','第 '+(prev+1)+' 小节 · 原编配 '+D.chords[prev]+' · '+(what||'全休止'))
  }
  while(jobs.length&&jobs[0][0]<now+.15){
   let [at,r,n,v,d]=jobs.shift();if(at<now-.04)continue;
   if(r===0)tick([36,38,42].indexOf(n),t0+at,v);else heldNote(n,v,t0+at,d,r===2)
  }
 }
 timer=setInterval(queue,25);queue()
}
function showPlan(id,deck){
 locateBench(id,deck);openMix(id,deck);
 if(id!=='M18'&&id!=='P8')return;
 deck.after($('planner'))
}
function initExercises(){initQuiz();initMeter();initPlan();initCompare();initFx();initDraft();initMix();syncExtraVolume()}



// P7 · the same three aligned files in two arrangements, switchable on a common clock.
let abChoice=0,abMark=-1,abClock=0;
const abActive=(i,bar)=>i===1||(i===0?bar>=4&&bar<=6:bar>=2&&bar<=6);
function abPosition(t,playing){
  let b=clamp(Math.floor(t/3),0,7);
  if(!playing&&t===0)b=-1;
  if(b!==abMark||!playing){
    abMark=b;
    all('#compareBars button').forEach((el,j)=>j===b?el.setAttribute('aria-current','step'):el.removeAttribute('aria-current'));
    if(playing)say('compareDemo','第 '+(b+1)+' 小节 · '+['鼓','琴','贝斯'].filter((lab,j)=>abChoice===0||abActive(j,b)).join('、'))
  }
  $('abTime').textContent=String(Math.floor(t)).padStart(2,'0')+' / 24 秒';
  $('abLine').style.width=clamp(100*t/24,0,100)+'%'
}
function chooseAB(i){
  abChoice=i;setOpt('compareModes','abpick',i);
  all('#compareBars button').forEach((el,j)=>{
    const on=[0,1,2].map(n=>!i||abActive(n,j));
    all('i',el).forEach((e,r)=>e.style.opacity=on[r]?'1':'.09');
    el.setAttribute('aria-label','从第 '+(j+1)+' 小节播放。'+['鼓','琴','贝斯'].filter((v,r)=>on[r]).join('、'))
  });
  if(mode==='abDemo'&&stemGains.length){
    let now=ac.currentTime,t=clamp(now-abClock,0,23.999);abMark=-1;
    for(let [n,{mix}] of stemGains.entries()){
      let g=mix.gain;g.cancelScheduledValues(now);
      g.setTargetAtTime(!i||abActive(n,Math.floor(t/3)) ? .78 : 0,now,.006);
      if(i)for(let j of [2,4,7])if(abClock+3*j>now)g.setValueAtTime(abActive(n,j) ? .78 : 0,abClock+3*j)
    }
  }
}
async function compareBegin(offset=0){
  if(!await start('abDemo')){if(!ac||ac.state!=='running')say('compareDemo','请在浏览器中打开页面，允许播放音频。');return}
  const ticket=rev;
  try{
    if(!buffers)buffers=Promise.all(D.audio.map(a=>ac.decodeAudioData(unbase(a).buffer)));
    const tracks=await buffers;if(ticket!==rev)return;
    let when=ac.currentTime+.045;abClock=when-offset;abMark=-1;
    stemGains=tracks.map((track,i)=>{
      let src=ac.createBufferSource(),mix=gain(!abChoice||abActive(i,Math.floor(offset/3)) ? .78 : 0);
      src.buffer=track;src.connect(mix);
      if(abChoice)for(let j of [2,4,7])if(j*3>offset)mix.gain.setValueAtTime(abActive(i,j) ? .78 : 0,abClock+3*j);
      src.start(when,offset);return {mix,src}
    });
    $('abPlay').innerHTML=icon('stop')+'停下';
    function paint(){
      if(rev!==ticket)return;
      let t=Math.max(offset,ac.currentTime-abClock);
      if(t>=24){stopAll(false);abPosition(24,false);say('compareDemo','这一遍结束了。换一版再听听。');return}
      abPosition(t,true);raf=requestAnimationFrame(paint)
    }
    paint()
  }catch(e){
    if(rev===ticket){buffers=null;stopAll();say('compareDemo','解码失败。请到 P1 逐轨下载 WAV 试听。')}
  }
}
function initCompare(){
  let root=extra('P7','compareDemo','<div class="exTop"><b>换一种出场顺序</b><span id="abTime">00 / 24 秒</span></div>'+
    '<p class="micro">播放时点 A 或 B，乐器会在同一个位置切换。前四小节和最后一小节最明显。琴一直在唱，你想什么时候让鼓进来？</p>'+
    '<div class="optionrow" id="compareModes"><button data-abpick="0">A　三轨齐奏</button><button data-abpick="1">B　分批出场</button></div>'+
    '<div class="abChart"><div class="abLegend"><span>鼓</span><span>琴</span><span>贝斯</span></div><div id="compareBars">'+
    Array.from({length:8},(_,j)=>'<button data-abfrom="'+j+'"><small>'+(j+1)+'</small><i></i><i></i><i></i></button>').join('')+
    '</div></div><div class="abGauge"><i id="abLine"></i></div><div class="abTail"><button class="play" id="abPlay">'+icon('play')+'从头听</button><span>点小节可跳听</span><a href="#P8">自己改编排 '+icon('next')+'</a></div>');
  options('compareModes','abpick',i=>chooseAB(i));
  options('compareBars','abfrom',i=>compareBegin(i*3));
  $('abPlay').onclick=()=>mode==='abDemo'?stopAll():compareBegin();
  chooseAB(0)
}
// F1 · use an original exercise clip or a short recording selected by the reader.
// No source, file name or audio is persisted, copied to notes, or sent to a server.
const fxHz=44100,fxPages={F1:0,F2:3,F4:4,F6:5,F9:6};
const fxKinds=[
 ['倒放','reverse','',[],0,'看最尖的那一下移到了哪里。让它在下一句字头前收住。'],
 ['电话','phone','低通频率',[1800,2400,3000,3400,4200,5200,6500],3,'高通固定在 300 Hz，另一端由你决定。先试 3.4 kHz，再听高处还剩多少。'],
 ['回声','echo','每次等待',[187.5,250,375,562.5,750],2,'按 80 BPM 算，八分音符等 375 毫秒，附点八分等 562.5 毫秒。听后面三声逐渐变轻。'],
 ['房间混响','room','尾音长度',[.4,.7,1,1.4,1.8,2.4,3.2],3,'原声后留 30 毫秒再进混响。等最后一丝反射消失，想一想接下来的一句会不会被挡住。'],
 ['反向混响','swell','尾音长度',[.4,.7,1,1.4,1.8,2.4,3.2],4,'先倒放，再加全湿混响，最后再倒放。这里单听处理后的前导，原声另外保留。'],
 ['轻饱和','drive','推动量',[1.2,2,3.5,5,8,12,18],3,'让强音略微变圆。多推几格，听起音边缘什么时候开始粗糙。这个过程会产生新的泛音。'],
 ['半速','slow','',[],0,'播放速度减半，时长加倍，音高降一个八度。只想降音又想保留时长时，请用 F9 的独立移调。']
];
let fxClip=null,fxDry=null,fxWet=null,fxKind=0,fxRequest=0,fxName='',fxSource=0,fxLoading=false,fxNonce=0,fxDelay=0,fxLastPage='';
function fxWav(y){
  const buf=new ArrayBuffer(44+2*y.length),v=new DataView(buf);
  let tag=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i))};
  tag(0,'RIFF');v.setUint32(4,buf.byteLength-8,true);tag(8,'WAVE');tag(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,fxHz,true);v.setUint32(28,2*fxHz,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,2*y.length,true);
  for(let i=0;i<y.length;i++)v.setInt16(44+2*i,clamp(Math.round(32768*y[i]),-32768,32767),true);
  return buf
}
function fxOffline(n){let C=window.OfflineAudioContext||window.webkitOfflineAudioContext;return new C(1,n,fxHz)}
function fxSample(i){
  const n=i===1?3*fxHz:Math.round(.37*fxHz),p=i===1?0:fxHz*.75;
  const b=unbase(D.audio[i]),pcm=new DataView(b.buffer),out=new Float32Array(n);
  for(let j=0;j<n;j++)out[j]=pcm.getInt16(44+2*(j+p),true)/32768;
  return out
}
function fxTrace(x){
  if(!x)return '';
  let out='',w=396;
  for(let j=0;j<w;j++){
    let start=Math.floor(j*x.length/w),end=Math.floor((j+1)*x.length/w),min=0,max=0;
    for(let k=start;k<end;k++){min=Math.min(min,x[k]);max=Math.max(max,x[k])}
    out+='M'+(2*j+1)+' '+(38-45*max).toFixed(1)+'V'+(38-45*min).toFixed(1)
  }
  return out
}
function fxAvailable(b){
  if($('fxStrip'))showFXPlacement();
  for(let id of ['fxDry','fxProcessed','fxDownload'])$(id).disabled=!b;
  $('fxReset').disabled=fxLoading;
  all('#fxModes button,#fxInputRow button,#fxFrom,#fxTo,#fxValue').forEach(el=>el.disabled=fxLoading)
}
function fxRange(){
  let from=+$('fxFrom').value,to=+$('fxTo').value,n=+$('fxTo').max;
  $('fxFromValue').textContent=(from/1000).toFixed(2)+' 秒';
  $('fxToValue').textContent=(to/1000).toFixed(2)+' 秒';
  $('fxAperture').setAttribute('x',792*from/n);
  $('fxAperture').setAttribute('width',792*(to-from)/n)
}
function fxStage(input,title,source){
  ++fxNonce;fxClip=input;fxName=title;fxSource=source;fxLoading=false;stopAll();
  let ms=Math.floor(1000*input.length/fxHz);
  $('fxName').textContent=title+' · '+(ms/1000).toFixed(2)+' 秒';
  $('fxFrom').max=Math.max(0,ms-50);$('fxTo').max=ms;
  $('fxFrom').value=0;$('fxTo').value=ms;
  $('fxWave').setAttribute('d',fxTrace(input));
  $('fxReset').hidden=source!==2;setOpt('fxInputRow','fxsrc',source);
  fxRange();scheduleFX()
}
async function fxImport(file){
  if(!file)return;
  stopAll();
  let token=++fxNonce;
  const fail=text=>{if(token===fxNonce){fxLoading=false;fxAvailable(!!fxWet);$('fxInfo').textContent=text+' 已保留原素材。'}};
  if(file.size>12*1024*1024||!file.size){fail('请选择 12 MB 以内的有效短录音。');return}
  fxLoading=true;fxAvailable(false);$('fxInfo').textContent='正在本机读取录音…';
  let url=URL.createObjectURL(file),ele=document.createElement('audio');
  try{
    let secs=await new Promise((ok,no)=>{
      let clock=setTimeout(()=>no(Error('timeout')),6000);
      ele.preload='metadata';ele.onloadedmetadata=()=>{clearTimeout(clock);ok(ele.duration)};
      ele.onerror=()=>{clearTimeout(clock);no(Error('unsupported'))};ele.src=url
    });
    if(secs>12.05||!Number.isFinite(secs)){fail('请在录音软件中将素材裁到 12 秒以内，优先保存为 WAV。');return}
    let ctx=fxOffline(1),buf=await ctx.decodeAudioData(await file.arrayBuffer());
    if(token!==fxNonce)return;
    if(buf.length>12*fxHz+2300||buf.duration<.05){fail('请选择 0.05 到 12 秒的声音。');return}
    let x=new Float32Array(Math.min(buf.length,12*fxHz)),m=buf.numberOfChannels;
    for(let i=0;i<m;i++){let a=buf.getChannelData(i);for(let j=0;j<x.length;j++)x[j]+=Number.isFinite(a[j])?clamp(a[j],-1,1)/m:0}
    fxStage(x,file.name,2)
  }catch(e){fail('这个浏览器未读出音频。试试普通的 PCM WAV 文件。')}
  finally{ele.removeAttribute('src');ele.load();URL.revokeObjectURL(url)}
}
function fxCut(){
  let first=Math.round(fxHz*+$('fxFrom').value/1000),last=Math.round(fxHz*+$('fxTo').value/1000);
  let out=fxClip.slice(first,Math.min(last,fxClip.length)),n=Math.min(Math.floor(out.length/5),132);
  for(let i=0;i<n;i++){let f=.5-.5*Math.cos(Math.PI*i/n);out[i]*=f;out[out.length-1-i]*=f}
  let pk=0;for(let i=0;i<out.length;i++)pk=Math.max(pk,Math.abs(out[i]));
  if(pk>.80)for(let i=0;i<out.length;i++)out[i]*=.8/pk;
  return out
}
function fxChoose(k){
  if(!placedByHand)placement=[2,0,1,0,2,0,1][k];fxKind=k;setOpt('fxModes','fxkind',k);
  let [,key,label,list,index,hint]=fxKinds[k];
  $('fxControl').hidden=list.length===0;$('fxParam').textContent=label;
  $('fxValue').max=Math.max(0,list.length-1);$('fxValue').value=index;
  $('fxTip').textContent=hint;
  scheduleFX()
}
function scheduleFX(){
  fxDry=null;
  if(mode==='foley'||mode==='place')stopAll();
  fxRange();let ticket=++fxRequest;
  let [,key,label,list]=fxKinds[fxKind],v=list[+$('fxValue').value];
  let unit=key==='phone'?' Hz':key==='echo'?' 毫秒':key==='drive'?' 倍':' 秒';
  $('fxVal').textContent=list.length?v+unit:'';
  fxWet=null;fxAvailable(false);$('fxInfo').textContent='准备波形…';$('fxResult').setAttribute('d','');
  clearTimeout(fxDelay);fxDelay=setTimeout(()=>renderFx(ticket,key,v),65)
}


// Web Audio offline processing keeps the preview and file on the same render path.
async function fxApply(x,key,v){
  if(key==='reverse')return x.slice().reverse();
  if(key==='slow'){
    let y=new Float32Array(x.length*2);
    for(let i=0;i<x.length;i++){y[2*i]=x[i];y[2*i+1]=(x[i]+(x[i+1]||0))*.5}
    return y
  }
  if(key==='drive'){
    let y=new Float32Array(x.length);
    for(let i=0;i<y.length;i++)y[i]=Math.tanh(v*x[i]);
    return y
  }
  if(key==='echo'){
    let n=Math.round(v*fxHz/1000),y=new Float32Array(x.length+3*n);
    for(let r=0;r<=3;r++){let amount=[1,.46,.24,.12][r];for(let i=0;i<x.length;i++)y[i+r*n]+=amount*x[i]}
    return y
  }
  let isRoom=key!=='phone',reverse=key==='swell',predelay=isRoom?Math.round(fxHz*.030):0,tail=isRoom?predelay+Math.round(fxHz*v):0;
  let ctx=fxOffline(x.length+tail),buf=ctx.createBuffer(1,x.length,fxHz),src=ctx.createBufferSource();
  buf.getChannelData(0).set(reverse?x.slice().reverse():x);src.buffer=buf;
  if(isRoom){
    let ir=ctx.createBuffer(1,tail,fxHz),a=ir.getChannelData(0),energy=0;
    let seed=202612;for(let j=predelay;j<tail;j++){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      let env=Math.exp(-6.91*(j-predelay)/(tail-predelay));
      a[j]=env*(seed/2147483648-1);energy+=a[j]*a[j]
    }
    for(let j=predelay;j<tail;j++)a[j]*=.82/Math.sqrt(energy);
    [[0,.46],[.011,-.27],[.026,.22],[.047,.15]].forEach(([dt,amp])=>{a[predelay+Math.round(fxHz*dt)]+=amp});
    let cv=ctx.createConvolver();cv.normalize=false;cv.buffer=ir;
    let wet=ctx.createGain();wet.gain.value=reverse?1:.54;
    let lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5900;lp.Q.value=0;
    src.connect(cv);cv.connect(lp);lp.connect(wet);wet.connect(ctx.destination);
    if(!reverse)src.connect(ctx.destination)
  }else{
    let a=ctx.createBiquadFilter(),b=ctx.createBiquadFilter();a.type='highpass';a.frequency.value=300;a.Q.value=-3;b.type='lowpass';b.frequency.value=v;b.Q.value=-3;
    src.connect(a);a.connect(b);b.connect(ctx.destination)
  }
  src.start(0);
  let y=Float32Array.from((await ctx.startRendering()).getChannelData(0));
  return reverse?y.reverse():y
}
async function renderFx(ticket,key,v){
  try{
    let x=fxCut(),y=await fxApply(x,key,v);if(ticket!==fxRequest)return;
    let ypk=0,xpk=0,sx=0,sy=0;
    for(let j=0;j<x.length;j++){sx+=x[j]*x[j];xpk=Math.max(xpk,Math.abs(x[j]))}
    for(let j=0;j<y.length;j++){sy+=y[j]*y[j];ypk=Math.max(ypk,Math.abs(y[j]))}
    if(!isFinite(sy)||xpk<.00003||ypk<.000001){$('fxInfo').textContent='选区内几乎没有声音。请挪动起点，或换一段更清楚的录音。';return}
    // Keep approximate event energy comparable. Never promise a perceptual loudness match.
    let factor=key==='slow'?1:Math.min(2.0,Math.sqrt(sx/sy));
    factor=Math.min(factor,.8/ypk);
    if(factor!==1)for(let j=0;j<y.length;j++)y[j]*=factor;
    fxDry=x;fxWet=y;fxAvailable(!fxLoading);
    $('fxResult').setAttribute('d',fxTrace(y));
    $('fxInfo').textContent='截取 '+(x.length/fxHz).toFixed(2)+' 秒　→　处理后 '+(y.length/fxHz).toFixed(2)+' 秒'+(xpk<.01?'。原声偏轻，请先检查录音距离。':'')
  }catch(e){if(ticket===fxRequest)$('fxInfo').textContent='当前浏览器无法渲染这项效果。可试倒放，或换用电脑上的 Chrome、Edge。'}
}
async function listenFx(wet){
  let content=wet?fxWet:fxDry;if(!content)return;
  if(!await start('foley')){if(!ac||ac.state!=='running')say('foleyLab','请允许播放音频，或直接导出 WAV。');return}
  let src=ac.createBufferSource(),b=ac.createBuffer(1,content.length,fxHz);b.getChannelData(0).set(content);src.buffer=b;
  src.connect(group);stemGains=[{src}];
  let job=rev;
  $(wet?'fxProcessed':'fxDry').classList.add('playing');
  say('foleyLab',wet?fxKinds[fxKind][0]+' · 处理后':'原声 · 已截取');
  src.onended=()=>{if(rev===job)stopAll(false)};src.start(ac.currentTime+.025)
}
function initFx(){
  extra('F1','foleyLab',
    '<div class="exTop"><b>把一声轻响做成素材</b><span>44.1 kHz　/　单声道</span></div>'+
    '<p class="micro" id="fxIntro">先用军鼓试倒放。也可以挑一小段自己录的钥匙声，拖动起点和终点，只留下最有意思的一响。</p>'+
    '<div id="fxInputRow" class="optionrow"><button data-fxsrc="0">军鼓片段</button><button data-fxsrc="1">电钢琴</button><button data-fxsrc="2">选自己的录音</button><button id="fxReset" hidden>清除录音</button></div>'+
    '<input type="file" id="fxFile" accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac" hidden><div class="fxFine">选用 0.05 至 12 秒、12 MB 内的文件。推荐 WAV。仅在本机处理，刷新即清除。</div>'+
    '<div class="fxHead"><strong>原声</strong><span id="fxName"></span></div>'+
    '<div class="fxView"><svg viewBox="0 0 792 76" width="100%" height="66" preserveAspectRatio="none" role="img" aria-label="原始波形，绿色背景是截取区域"><rect id="fxAperture" height="76" fill="#29605a"/><path d="M0 38H792" stroke="#54938b"/><path id="fxWave" stroke="#b2f4df" stroke-width="1.95" fill="none"/></svg></div>'+
    '<div id="fxTrim">'+['From','To'].map((s,i)=>'<label class="fxSlider"><span>'+(i?'终点':'起点')+'</span><input id="fx'+s+'" type="range" min="'+(i?50:0)+'" max="3000" step="1"><output id="fx'+s+'Value"></output></label>').join('')+'</div>'+
    '<div id="fxModes" class="optionrow">'+fxKinds.map((r,i)=>'<button data-fxkind="'+i+'">'+r[0]+'</button>').join('')+'</div>'+
    '<label class="fxSlider" id="fxControl"><span id="fxParam"></span><input type="range" step="1" min="0" id="fxValue"><output id="fxVal"></output></label>'+
    '<p id="fxTip" class="micro"></p>'+
    '<div class="fxHead"><strong>处理后</strong><span role="status" id="fxInfo"></span></div>'+
    '<div class="fxView"><svg viewBox="0 0 792 76" width="100%" height="66" preserveAspectRatio="none" role="img" aria-label="处理结果波形"><path d="M0 38H792" stroke="#805d32"/><path id="fxResult" stroke="#ffcf75" fill="none" stroke-width="1.95"/></svg></div>'+
    '<div id="fxActions"><button class="soft" id="fxDry">'+icon('play')+'听原声</button><button class="play" id="fxProcessed">'+icon('play')+'听处理后</button><button class="soft" id="fxDownload">'+icon('download')+'导出短片段 WAV</button></div>'+
    '<details class="fxHelp"><summary>单独导出短片段怎样用？</summary><p>两幅波形各按自己的时长铺满。选区边缘有约 3 毫秒淡化。比较时留心响度差。底部音量只调试听，素材电平只作用于对齐轨和跟伴奏的试听。</p><p>导出的是处理后的选区和尾音，16 位单声道 WAV。BandLab 网页看 <a href="#B3">B3</a>，手机看 <a href="#B8">B8</a>，Sonar 看 <a href="#S3">S3</a>，导到空音频轨。想进第 5 小节时听到吸气感，试着把倒放音的末端放在第 12 秒前一点。保存好自己的原始录音。</p></details>');
  initPlacement();options('fxModes','fxkind',fxChoose);
  options('fxInputRow','fxsrc',i=>{
    if(i===2){$('fxFile').click();return}
    fxStage(fxSample(i),i?'电钢琴第一小节':'第二拍的军鼓和踩镲',i)
  });
  $('fxFile').onchange=()=>{let f=$('fxFile').files[0];$('fxFile').value='';if(f)fxImport(f)};
  $('fxReset').onclick=()=>{fxStage(fxSample(0),'第二拍的军鼓和踩镲',0);say('foleyLab','已移除选入的录音')};
  $('fxFrom').oninput=()=>{let a=$('fxFrom'),b=$('fxTo');if(+a.value>+b.value-50)a.value=+b.value-50;scheduleFX()};
  $('fxTo').oninput=()=>{let a=$('fxFrom'),b=$('fxTo');if(+b.value< +a.value+50)b.value=+a.value+50;scheduleFX()};
  $('fxValue').oninput=scheduleFX;
  $('fxDry').onclick=()=>listenFx(false);$('fxProcessed').onclick=()=>listenFx(true);
  $('fxDownload').onclick=()=>{if(!fxWet||fxLoading)return;download('SoundLab-'+fxKinds[fxKind][1]+'.wav',fxWav(fxWet),'audio/wav');say('foleyLab','已请求下载 · 试听音量不影响文件')};
}
function locateBench(id,deck){
  if(!(id in fxPages))return;
  deck.after($('foleyLab'));
  $('fxIntro').textContent=({F1:'先用军鼓试倒放。也可以挑一段自己录的钥匙声，拖动起点和终点，只留下最有意思的一响。', F2:'先用军鼓比较两种房间。试试 0.4 秒和 2.4 秒的尾音，再把它放进两小节伴奏听。',F4:'试着把一声轻响变成反向混响。先听原声，再听前导，最后在下面的伴奏里试着接进第 5 小节。',F6:'选电钢琴，给它加一点轻饱和。从低到高试三档推动量，注意声音的强弱和音色怎样一起变化。',F9:'试着把自己的一声气音截到半秒，点“半速”。留意音高和时长是怎样一起变的。'})[id];
  if(!fxClip)fxStage(fxSample(0),'第二拍的军鼓和踩镲',0);
  if(id!==fxLastPage){fxLastPage=id;fxChoose(fxPages[id])}
}
function stopCompare(){
  if($('fxStrip'))$('fxStrip').classList.remove('live');
  if($('abPlay')){$('abPlay').innerHTML=icon('play')+'从头听';abPosition(0,false)}
}



// Provide a seamless additional track whose leading silence matches the supplied 8 bars.
const placeHTML='<details class="fxHelp" id="fxPlace"><summary>放回伴奏听 · 第 4 至 5 小节</summary>'+
 '<p>先选 <a href="#P7">A 或 B 版伴奏</a>，再听两小节。喜欢就“导出对齐轨”。到 <a href="#B3">BandLab 网页</a>、<a href="#B8">手机</a> 或 <a href="#S3">Sonar</a>，用空音频轨接收 04_FX，从第 1 小节第 1 拍开始，开头的静音要保留。</p>'+
 '<div class="optionrow" id="fxBack"><span>试听伴奏</span><button data-fxb="0" aria-pressed="true">A　三轨齐奏</button><button data-fxb="1" aria-pressed="false">B　分批出场</button></div><div class="optionrow" id="fxPosition"><button data-at="0">第 5 小节进</button><button data-at="1">提前半拍进</button><button data-at="2">第 5 小节前收</button></div>'+
 '<label class="fxSlider"><span>素材电平</span><input id="fxLevel" type="range" min="-24" max="0" step="1" value="-8"><output id="fxDb">−8 dB</output></label>'+
 '<div id="fxStrip" role="img" aria-label="八小节中的音效位置。中线是第 5 小节，试听从第 4 小节开始"><i id="fxSpan"></i><b></b><em></em></div>'+
 '<div class="fxMarks"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span></div>'+
 '<div id="fxAnchor" role="status"></div><div class="fxListen"><button class="soft" id="fxBed">'+icon('play')+'只听伴奏</button><button class="play" id="fxTogether">'+icon('play')+'加上素材</button><button id="fxTrack" class="soft">'+icon('download')+'导出对齐轨</button></div>'+
 '<p>这里的 6 秒只供比较。对齐轨保留从头到尾的 24 秒，仅含你放入的声音和其余位置的静音。上方“导出短片段 WAV”可另找位置。两个文件选一个使用。</p></details>';
let placement=2,placedByHand=false,fxBackingChoice=0;
function alignFX(){
  let n=fxWet?fxWet.length:0;
  let p0=placement===0?12*fxHz:placement===1?Math.round((12-.375)*fxHz):Math.round(11.96*fxHz)-n;
  return {n,p0,p1:p0+n,f:Math.pow(10,+$('fxLevel').value/20),ok:n>0&&p0>=0&&(p0+n<=24*fxHz)}
}
function showFXPlacement(){
  let {n,p0,p1,ok}=alignFX();
  const t=f=>(f/fxHz).toFixed(3).replace(/0+$/,'').replace(/\.$/,'');
  $('fxDb').textContent=$('fxLevel').value.replace('-','−')+' dB';
  $('fxSpan').hidden=!ok;
  if(ok){
    $('fxSpan').style.left=100*p0/(24*fxHz)+'%';
    $('fxSpan').style.width=100*n/(24*fxHz)+'%';
  }
  $('fxAnchor').textContent=!n?'先选一段清楚的声音。':!ok?'放不下完整尾音。缩短上方选区，再导出对齐轨。':'第 '+t(p0)+' 秒至 '+t(p1)+' 秒'+(p0<9*fxHz||p1>15*fxHz?'。试听只截取第 9 至 15 秒。':'。第 5 小节从第 12 秒开始。');
  $('fxTrack').disabled=$('fxTogether').disabled=!ok||fxLoading;
  $('fxBed').disabled=fxLoading;
  setOpt('fxPosition','at',placement)
}
async function listenPlaced(add){
  const y=fxWet,{n,p0,p1,f,ok}=alignFX();
  if(add&&!ok)return;
  if(!await start('place')){if(!ac||ac.state!=='running')say('foleyLab','请允许音频播放。');return}
  const ticket=rev;
  let begin=9*fxHz,finish=15*fxHz,a=new Float32Array(finish-begin);
  for(let [idx,bytes] of D.audio.entries()){
    let d=new DataView(unbase(bytes).buffer);for(let j=(idx===0&&fxBackingChoice===1?3*fxHz:0);j<a.length;j++)a[j]+=d.getInt16(44+2*(begin+j),true)/32768
  }
  if(add)for(let j=Math.max(begin,p0);j<Math.min(finish,p1);j++)a[j-begin]+=f*y[j-p0];
  // Matched fixed headroom on both sides of the switch, unaffected by content.
  for(let j=0;j<a.length;j++)a[j]*=.58;
  for(let j=0;j<132;j++){a[j]*=j/132;a[a.length-1-j]*=j/132}
  let src=ac.createBufferSource(),b=ac.createBuffer(1,a.length,fxHz);
  b.getChannelData(0).set(a);src.buffer=b;src.connect(group);stemGains=[{src}];
  const when=ac.currentTime+.04;
  $(add?'fxTogether':'fxBed').classList.add('playing');
  $('fxStrip').classList.add('live');
  function clock(){
    if(rev!==ticket)return;
    let dx=clamp(ac.currentTime-when,0,6);
    $('fxStrip').style.setProperty('--spot',(100*(9+dx)/24)+'%');
    raf=requestAnimationFrame(clock)
  }
  say('foleyLab',add?'伴奏与素材 · 播放 6 秒':'只有伴奏 · 播放 6 秒');
  src.onended=()=>{if(rev===ticket)stopAll(false)};
  src.start(when);clock()
}
function initPlacement(){
  $('fxActions').insertAdjacentHTML('afterend',placeHTML);
  $('fxLevel').oninput=()=>{if(mode==='place')stopAll();showFXPlacement()};
  options('fxPosition','at',i=>{if(mode==='place')stopAll();placedByHand=true;placement=i;showFXPlacement()});
  options('fxBack','fxb',i=>{if(mode==='place')stopAll();fxBackingChoice=i;setOpt('fxBack','fxb',i)});
  $('fxTogether').onclick=()=>listenPlaced(true);$('fxBed').onclick=()=>listenPlaced(false);
  $('fxTrack').onclick=()=>{
    let {n,p0,p1,f,ok}=alignFX();if(!ok||fxLoading)return;
    let x=new Float32Array(24*fxHz);
    for(let j=0;j<n;j++)x[p0+j]=fxWet[j]*f;
    download('04_FX-'+fxKinds[fxKind][1]+'-80bpm.wav',fxWav(x),'audio/wav');
    say('foleyLab','已请求下载 · 从工程第 1 拍对齐')
  };
  showFXPlacement()
}



// A2 · an optional way to complete the 24-second exercise without a DAW account.
// Reader-selected source audio stays in this tab. No device capture or network APIs.
const draftN=24*fxHz;
let draftInput=null,draftOut=null,draftLead=null,draftBacking=null,draftArrangement=1,draftBusy=false,draftSerial=0,draftOffset=0,draftScheduler=0;
function draftBase(k){
 let PCM=new Float32Array(draftN);
 for(let [i,dat] of D.audio.entries()){
  let v=new DataView(unbase(dat).buffer);
  let a=(k===0||i===1)?0:(i===0?12:6)*fxHz,b=(k===0||i===1)?draftN:21*fxHz;
  for(let j=a;j<b;j++)PCM[j]+=v.getInt16(44+2*j,true)/32768
 }
 return PCM
}
function putWav(bytes,name){download(name,fxWav(bytes),'audio/wav')}
function draftCount(){
 let pre=3*fxHz,pcm=new Float32Array(pre+draftN);pcm.set(draftBacking,pre);
 for(let j=0;j<4;j++){
  let p=Math.round(fxHz*.75*j),freq=j===0?1240:880;
  for(let n=0;n<Math.round(.072*fxHz);n++){
   let t=n/fxHz;pcm[p+n]=.23*Math.sin(2*Math.PI*freq*t)*Math.exp(-75*t)*Math.min(n/35,1)*Math.min(1,(Math.round(.072*fxHz)-n)/130)
  }
 }
 putWav(pcm,'Count-In-'+(draftArrangement?'B':'A')+'-80bpm-27s.wav');
 say('vocalDraft','已请求下载 · 3 秒预备拍和 24 秒伴奏')
}
function draftLine(id,arr){
 let d=$(id);d.setAttribute('d',arr?fxTrace(arr):'')
}
function draftStatus(s){$('draftText').textContent=s}
function draftDisable(){
 let empty=!draftInput,busy=draftBusy,valid=!!draftLead;
 $('draftClear').hidden=empty;$('draftEdit').hidden=empty;
 $('draftOpen').disabled=busy;$('draftClear').disabled=busy;
 all('#draftEdit input,#draftEdit button').forEach(e=>e.disabled=busy);
 for(let id of ['draftSolo','draftExport','draftAligned','draftFromHere'])$(id).disabled=busy||!valid;
 $('draftPlay').disabled=busy||empty||!valid;
 $('draftTransport').hidden=empty;
 $('draftPick').hidden=!empty;
}
const secLabel=v=>nformat(v,3)+' 秒';
function draftSettings(){
 if(!draftInput)return;
 let skip=Math.round(fxHz*+$('draftTrim').value/1000),at=Math.round(fxHz*+$('draftAt').value/1000),db=+$('draftGain').value;
 let n=Math.min(draftN-at,draftInput.length-skip);
 $('draftTrimValue').value=(skip/fxHz).toFixed(2);$('draftAtValue').value=(at/fxHz).toFixed(2);
 $('draftGainValue').textContent=(db>0?'+':'')+db+' dB';
 all('#draftSpots button').forEach(e=>press(e,+e.dataset.spot=== +$('draftAt').value));
 $('draftWindow').setAttribute('x',792*skip/draftInput.length);$('draftWindow').setAttribute('width',792*n/draftInput.length);
 let r=at/fxHz,b=Math.floor(r/3)+1,q=1+Math.floor((r%3)/.75);
 $('draftRange').textContent='放在第 '+b+' 小节第 '+q+' 拍'+(Math.abs((r%3)%.75)>.001?'内':'起点')+'，用到 '+secLabel((at+n)/fxHz)+'。'+(n<draftInput.length-skip?'超出 24 秒的尾部只在这版中截去。':'');
 return {skip,at,db,n}
}
function calcDraft(){
 draftOut=null;draftLead=null;
 let args=draftSettings();
 if(!args){draftLine('draftVoc',null);draftDisable();return}
 const {skip,at,db,n}=args,y=new Float32Array(draftN),z=new Float32Array(draftN),gain=Math.pow(10,db/20),edge=Math.min(220,Math.floor(n/2));
 let pk=0,peakLead=0,peakSrc=0;
 for(let j=0;j<n;j++){
   let a=draftInput[j+skip],f=Math.min(1,j/edge,(n-1-j)/edge);
   y[at+j]=a*gain*f;
   peakSrc=Math.max(peakSrc,Math.abs(a*f));peakLead=Math.max(peakLead,Math.abs(y[at+j]))
 }
 if(peakSrc<.00004){
   draftLine('draftVoc',y);draftDisable();draftStatus('这段几乎没有声音。请调小“跳过开头”，或换一段录音。');return
 }
 for(let j=0;j<draftN;j++){z[j]=draftBacking[j]+y[j];pk=Math.max(pk,Math.abs(z[j]))}
 let norm=Math.min(1,.80/pk);
 for(let j=0;j<draftN;j++){z[j]*=norm;y[j]/=gain}
 // The separate aligned track preserves the input level. Never bake the mix fader into that file.
 draftLead=y;draftOut=z;draftOffset=at;draftLine('draftVoc',y);
 draftStatus((norm<.999?'整段等比例降低 '+nformat(-20*Math.log10(norm),1)+' dB，给大声处留余量。':'混音峰值 '+nformat(20*Math.log10(pk),1)+' dBFS。')+
   (peakLead<.02?'录音较轻，先调高人声，再比较。':'先轻声听，确认每个字清楚。'));
 draftDisable()
}
function draftUpdate(){
 if(mode==='vocalDraft')stopAll();
 draftOut=null;draftLead=null;draftSettings();draftDisable();clearTimeout(draftScheduler);draftScheduler=setTimeout(calcDraft,65)
}
function draftSelect(k){
 if(mode==='vocalDraft')stopAll();draftArrangement=k;setOpt('draftModes','back',k);
 draftBacking=draftBase(k);draftLine('draftAccomp',draftBacking);
 if(draftInput)draftUpdate()
}
function setTake(data,name=''){
 clearTimeout(draftScheduler);stopAll();draftInput=data;draftBusy=false;draftOut=null;draftLead=null;
 $('draftTitle').textContent=data?name+' · '+secLabel(data.length/fxHz):'尚未选入录音';
 $('draftGain').value=0;$('draftAt').value=0;
 $('draftTrim').max=data?Math.max(0,Math.floor(100*data.length/fxHz)*10-50):0;$('draftTrim').value=0;
 $('draftTrimValue').max=+$('draftTrim').max/1000;
 $('draftOpen').textContent=data?'换一段录音':'选择我的录音';
 draftLine('draftWave',data);calcDraft();
 if(!data){draftStatus('');$('draftRange').textContent='';$('draftWindow').setAttribute('width',0)}
}
async function draftLoad(f){
 if(!f)return;
 stopAll();const ticket=++draftSerial;
 draftBusy=true;draftDisable();$('draftError').textContent='在这台设备上读取…';
 let fail=s=>{if(ticket!==draftSerial)return;draftBusy=false;draftDisable();$('draftError').textContent=s+(draftInput?' 原录音仍然保留。':'')};
 if(!f.size||f.size>20*1024*1024){fail('请选择 20 MB 以内的短录音。');return}
 let tag=document.createElement('audio'),url=URL.createObjectURL(f);
 try{
   let dur=await new Promise((ok,no)=>{
     let to=setTimeout(()=>no(Error('timeout')),8000);tag.preload='metadata';
     tag.onloadedmetadata=()=>{clearTimeout(to);ok(tag.duration)};tag.onerror=()=>{clearTimeout(to);no(Error('unsupported'))};tag.src=url
   });
   if(!Number.isFinite(dur)||dur>36.05||dur<.05){fail('请先将自己的录音剪到 0.05 至 36 秒。');return}
   let buf=await fxOffline(1).decodeAudioData(await f.arrayBuffer());
   if(ticket!==draftSerial)return;
   if(buf.duration>36.05||buf.duration<.05){fail('请先将自己的录音剪到 0.05 至 36 秒。');return}
   let n=Math.min(36*fxHz,buf.length),y=new Float32Array(n),pk=0;
   for(let c=0;c<buf.numberOfChannels;c++){
     let src=buf.getChannelData(c);
     for(let j=0;j<n;j++)if(Number.isFinite(src[j]))y[j]+=clamp(src[j],-1,1)/buf.numberOfChannels
   }
   for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(y[i]));
   if(pk<.00004){fail('合成单声道后几乎听不到声音。试试能听清楚的单声道录音。');return}
   $('draftError').textContent='';setTake(y,f.name)
 }catch(e){fail('当前浏览器无法读取。请试试标准 PCM WAV，或换用电脑上的 Chrome、Edge。')}
 finally{tag.removeAttribute('src');tag.load();URL.revokeObjectURL(url)}
}
async function hearDraft(which){
 let arr=which===0?draftBacking:which===1?draftLead:draftOut,at=which===1?draftOffset:which===3?Math.max(0,draftOffset-.75*fxHz):0;
 if(!arr)return;
 if(!await start('vocalDraft')){if(!ac||ac.state!=='running')say('vocalDraft','请允许浏览器播放声音。');return}
 const token=rev,src=ac.createBufferSource(),when=ac.currentTime+.032;
 let b=ac.createBuffer(1,arr.length,fxHz);b.getChannelData(0).set(arr);src.buffer=b;src.connect(group);stemGains=[{src}];
 $(['draftAccompPlay','draftSolo','draftPlay','draftFromHere'][which]).classList.add('playing');
 say('vocalDraft',['只听伴奏','只听对齐的录音','整段小样','从录音前一拍听'][which]);
 $('draftTimeline').classList.add('live');
 function clock(){
  if(token!==rev)return;
  let t=clamp(at/fxHz+ac.currentTime-when,0,24);
  $('draftTimeline').style.setProperty('--pos',100*t/24+'%');
  $('draftClock').textContent=nformat(t,1)+' 秒 · 第 '+Math.min(8,Math.floor(t/3)+1)+' 小节';
  raf=requestAnimationFrame(clock)
 }
 src.onended=()=>{if(rev===token)stopAll(false)};
 src.start(when,at/fxHz);clock()
}
function initDraft(){
  let el=extra('A2','vocalDraft',
  '<div class="exTop"><b>第一步　先选一版伴奏</b><span>4/4　·　80 BPM　·　24 秒</span></div>'+
  '<p class="micro">在电脑上用有线耳机听伴奏，手机录自己。先录一句也可以。只有一台设备时，先单独录一两句，再选文件试着对齐。</p>'+
  '<div class="optionrow" id="draftModes"><button data-back="0">A　三轨齐奏</button><button data-back="1">B　分批出场</button></div>'+
  '<div class="dActions"><button class="play" id="draftAccompPlay">'+icon('play')+'听伴奏</button><button class="soft" id="draftCount">'+icon('download')+'27 秒跟唱版</button><button class="soft" id="draftBackingFile">'+icon('download')+'24 秒纯伴奏</button></div>'+
  '<div class="fxFine">27 秒跟唱版前 3 秒有四声预备拍，方便另录清唱。24 秒纯伴奏直接进歌，可放进软件。</div>'+
  '<div class="exTop draftTitle"><b>第二步　把自己的录音放进来</b></div>'+
  '<div class="dActions"><input type="file" id="draftFile" accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac" hidden><button class="soft" id="draftOpen">选择我的录音</button><button class="soft" id="draftClear" hidden>移除</button><span id="draftTitle">尚未选入录音</span></div>'+
  '<div class="fxFine">仅选自己的短录音，最长 36 秒、20 MB 内，推荐 WAV。只在本机处理，刷新即清除。请保留原录音。</div><div id="draftError" role="status"></div>'+
  '<div id="draftEdit" hidden><div class="fxView"><svg viewBox="0 0 792 76" width="100%" height="70" preserveAspectRatio="none" role="img" aria-label="读入的录音全长，绿色是会用到的部分"><rect id="draftWindow" height="76" x="0" fill="#245d55"/><path d="M0 38H792" stroke="#528e84"/><path id="draftWave" stroke="#a3f1dd" stroke-width="1.9" fill="none"/></svg></div>'+
  '<div class="fxSlider"><label for="draftTrim">跳过开头</label><input id="draftTrim" type="range" min="0" max="0" value="0" step="10"><span class="timeEntry"><input type="number" inputmode="decimal" min="0" max="0" step="0.01" id="draftTrimValue" aria-label="跳过开头的秒数"> 秒</span></div>'+
  '<div class="fxFine">先删去开头的等待，再选这段声音放进伴奏的时间。两个秒数都可以直接填写。手机的录音起点因人而异，先看波形，别固定跳过 3 秒。</div>'+
  '<div class="optionrow" id="draftSpots">'+[['0','第一拍'],['750','等一拍'],['6000','第 3 小节'],['12000','第 5 小节']].map(([n,k])=>'<button data-spot="'+n+'">'+k+'</button>').join('')+'</div>'+
  '<div class="fxSlider"><label for="draftAt">放进伴奏</label><input id="draftAt" type="range" min="0" max="23950" step="10" value="0"><span class="timeEntry"><input type="number" inputmode="decimal" min="0" max="23.95" step="0.01" id="draftAtValue" aria-label="在伴奏中开始的秒数"> 秒</span></div>'+
  '<div class="optionrow" id="draftNudge"><button data-nudge="-10">早 10 毫秒</button><button data-nudge="10">晚 10 毫秒</button><button id="draftReset">回到第一拍</button></div>'+
  '<div class="fxFine" id="draftRange"></div><details class="fxHelp"><summary>试一次把第一个字唱到第 2 拍</summary><p>假设点开手机录音，第 4.20 秒才唱第一个字。跳过开头 4.10 秒，给它留 0.10 秒气口。80 BPM 的第 2 拍是 0.75 秒，把录音放在 0.65 秒，正好 0.65 ＋ 0.10 ＝ 0.75 秒。若声音仍然偏晚，点“早 10 毫秒”再听。</p></details>'+
  '<label class="fxSlider"><span>人声电平</span><input id="draftGain" type="range" min="-18" max="18" step="1" value="0"><output id="draftGainValue"></output></label>'+
  '<div class="exTop draftTitle"><b>第三步　回听与导出</b></div></div>'+
  '<div class="fxFine" id="draftPick">选入录音后可跳过开头、移动位置、调人声电平，导出一份 24 秒小样。</div>'+
  '<div class="dCaption"><span>黄　伴奏　　绿　人声</span><output id="draftClock">0 秒</output></div>'+
  '<div id="draftTimeline">'+['draftAccomp','draftVoc'].map((s,i)=>'<svg viewBox="0 0 792 76" width="100%" height="49" preserveAspectRatio="none" role="img" aria-label="'+(i?'人声':'伴奏')+'轨"><path d="M0 38H792" stroke="#496377"/><path id="'+s+'" stroke="'+(i?'#9dead7':'#ffcf75')+'" stroke-width="1.9" fill="none"/></svg>').join('')+'<i></i></div>'+
  '<div class="fxMarks">'+Array.from({length:8},(_,i)=>'<span>'+(i+1)+'</span>').join('')+'</div>'+
  '<div id="draftTransport" hidden><div class="fxFine" id="draftText"></div><div class="dActions"><button class="play" id="draftPlay">'+icon('play')+'整段听</button><button class="soft" id="draftFromHere">从人声附近听</button><button class="soft" id="draftSolo">只听人声</button></div><div class="dActions"><button class="play" id="draftExport">'+icon('download')+'导出小样 WAV</button><button class="soft" id="draftAligned">'+icon('download')+'导出对齐人声</button></div>'+
  '<p class="micro">这两份都是 24 秒、44.1 kHz、16 位单声道。小样含伴奏与调好音量的人声。对齐人声保留原电平和新位置。底部音量只调试听。</p><details class="fxHelp"><summary>接着到软件里剪，应该用哪两份？</summary><p>选同版的 24 秒纯伴奏 Backing 和对齐人声 Lead-Aligned，放两条音频轨，都从第 1 小节第 1 拍开始，保留开头静音。My-Demo 用来试听，Count-In 用来跟唱，别再叠进去。</p><p>想拆开鼓、琴、贝斯，就用三条原始 WAV 替代 Backing。它们直接合起来是 A 版。做 B 版时另存工程，琴保留八小节，贝斯只留第 3 至 7 小节，鼓只留第 5 至 7 小节。见 <a href="#P8">P8</a>。</p></details><p class="draftExtras">导入步骤　<a href="#B3">BandLab 网页</a>　<a href="#B8">手机</a>　<a href="#S3">Sonar</a></p></div>');
  const wrapper=document.createElement('details');wrapper.id='draftWrap';el.replaceWith(wrapper);
  wrapper.innerHTML='<summary><span>用自己的录音做一版 24 秒小样</span><small>无需账号 · 展开练习</small></summary>';wrapper.append(el);
  wrapper.ontoggle=()=>{if(wrapper.open&&!draftBacking)needTracks($('vocalDraft'),()=>{if(!draftBacking)draftSelect(draftArrangement)});if(!wrapper.open&&mode==='vocalDraft')stopAll()};
  $('draftOpen').onclick=()=>$('draftFile').click();
  $('draftFile').onchange=()=>{let f=$('draftFile').files[0];$('draftFile').value='';if(f)draftLoad(f)};
  $('draftClear').onclick=()=>{draftSerial++;$('draftError').textContent='';setTake(null)};
  for(let id of ['draftTrim','draftAt','draftGain'])$(id).oninput=draftUpdate;
  options('draftSpots','spot',(j,b)=>{$('draftAt').value=b.dataset.spot;draftUpdate()});
  options('draftNudge','nudge',(j,b)=>{$('draftAt').value=clamp(+b.dataset.nudge+ +$('draftAt').value,0,23950);draftUpdate()});
  $('draftReset').onclick=()=>{$('draftAt').value=0;draftUpdate()};
  options('draftModes','back',k=>draftSelect(k));
  $('draftCount').onclick=draftCount;
  $('draftBackingFile').onclick=()=>{putWav(draftBacking,'Backing-'+(draftArrangement?'B':'A')+'-80bpm.wav');say('vocalDraft','已请求下载 · 24 秒纯伴奏')};
  for(let id of ['draftTrim','draftAt']){
    let input=$(id+'Value');
    input.onchange=()=>{let v=input.valueAsNumber;if(Number.isFinite(v))$(id).value=clamp(Math.round(v*100)*10,0,+$(id).max);draftUpdate()};
    input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
  }
  for(let [i,id] of ['draftAccompPlay','draftSolo','draftPlay','draftFromHere'].entries())$(id).onclick=()=>hearDraft(i);
  $('draftExport').onclick=()=>{if(draftOut){putWav(draftOut,'My-Demo-'+(draftArrangement?'B':'A')+'-80bpm.wav');say('vocalDraft','已请求下载 · 24 秒小样')}};
  $('draftAligned').onclick=()=>{if(draftLead){putWav(draftLead,'Lead-Aligned-80bpm.wav');say('vocalDraft','已请求下载 · 24 秒独立人声')}};
  draftDisable()
}



// Optional, explicit progress transfer. No audio, file metadata or browser data are included.
const restoreUI=[],journalFormat='rnb-lessons/1';
let incomingBook=null,bookLoad=0;
function checkedNotebook(x){
 if(!x||x.format!==journalFormat)throw Error('format');
 let obj={notes:{},favs:{},done:{},work:{},plan:{}};
 const conforms=o=>o&&typeof o==='object'&&!Array.isArray(o);
 if(!['notes','done','favs','work','plan'].every(k=>conforms(x[k])))throw Error('fields');
 for(let k of ids){
   if(typeof x.notes[k]==='string'&&x.notes[k].length)obj.notes[k]=x.notes[k];
   for(let type of ['done','favs'])if(x[type][k]===true)obj[type][k]=true
 }
 for(let key of Object.keys(workLabels)){
  if(!Object.prototype.hasOwnProperty.call(x.work,key))continue;
  let v=x.work[key];
  if(key.startsWith('R8-grid')){if([1,2,3].includes(v))obj.work[key]=v}
  else if(key.startsWith('R4-day')||key.startsWith('R9-check')){if(v===true)obj.work[key]=true}
  else if(typeof v==='string'&&v.length&&v.length<=500)obj.work[key]=v
 }
 const old=x.plan;
 if(Array.isArray(old.cells)&&old.cells.length===3&&old.cells.every(s=>typeof s==='string'&&/^[01]{8}$/.test(s))&&[0,1,2].includes(old.piano))obj.plan={cells:[...old.cells],piano:old.piano};
 return obj
}
function bookInfo(o){
 return [['笔记',o.notes],['已练',o.done],['收藏',o.favs],['练习记录',o.work]].map(([t,x])=>t+' '+Object.keys(x).length).join(' · ')+(o.plan.cells?' · 含八小节编排':'')
}
function backUp(){
 const box=checkedNotebook({format:journalFormat,...state});
 const t=new Date(),stamp=[t.getFullYear(),t.getMonth()+1,t.getDate(),t.getHours(),t.getMinutes()].map(r=>String(r).padStart(2,'0')).join('');
 const json=JSON.stringify({format:journalFormat,created:t.toISOString(),...box},null,1);
 download('灯还亮着-学习记录-'+stamp+'.json',json,'application/json;charset=utf-8');
 $('carryStatus').textContent='已请求备份。'+bookInfo(box)
}
function cancelImport(){
 incomingBook=null;++bookLoad;$('carryApply').hidden=true;$('carryStatus').textContent=''
}
async function inspectBackup(f){
 if(!f)return;
 cancelImport();const token=bookLoad;
 if(f.size>10*1024*1024){$('carryStatus').textContent='请选择本手册生成的 10 MB 以内的 JSON 备份。';return}
 try{
   let raw=await f.text();if(token!==bookLoad)return;
   incomingBook=checkedNotebook(JSON.parse(raw.replace(/^\uFEFF/,'')));
   $('carryStatus').textContent='待合并　'+bookInfo(incomingBook);$('carryApply').hidden=false
 }catch(e){if(token===bookLoad)$('carryStatus').textContent='未识别出本手册的 JSON 备份，现有记录没有变化。请区分纯文字笔记和学习记录备份。'}
}
function mergeBook(){
 if(!incomingBook)return;
 let add=0,keep=0;
 for(let type of ['notes','favs','done','work'])for(let [k,v] of Object.entries(incomingBook[type])){
   if(!state[type][k]){state[type][k]=v;add++}else if(state[type][k]!==v)keep++
 }
 if(incomingBook.plan.cells){
   if(!state.plan.cells){state.plan=incomingBook.plan;add++}
   else if(state.plan.piano!==incomingBook.plan.piano||state.plan.cells.join('')!==incomingBook.plan.cells.join(''))keep++
 }
 stopAll();cancelImport();
 for(let f of restoreUI)f();
 const r=validatePlan();arrangement=r.cells.map(s=>[...s].map(x=>x==='1'));styleIndex=r.piano;refreshPlan();
 $('idea').value=state.notes[current]||'';markSide();save();
 $('carryStatus').textContent='新增 '+add+' 项。'+(keep?'有 '+keep+' 项不同，保留了当前设备的版本。':'')+(canSave?'':'浏览器未能持久保存，请另存一份备份。')
}
function initNotebook(){
 $('notes').insertAdjacentHTML('beforeend',
 '<details id="carry"><summary>换设备前，备份或恢复学习记录</summary>'+
 '<p>「导出全部笔记」生成能直接读的 TXT。下方的 JSON 备份可在另一份互动手册里合并，包含笔记、收藏、进度、工作纸、日历和 P8 编排。</p>'+
 '<p>个人录音、声音效果和节奏台的鼓型不在备份里。请单独导出 WAV 或 MIDI。备份含有你写下的内容，请自己保管。</p>'+
 '<div><button id="dumpBook">'+icon('download')+'备份记录</button><button id="readBook">选择备份文件</button><input id="upBook" hidden type="file" accept=".json,application/json"></div>'+
 '<p id="carryStatus" role="status"></p><section id="carryApply" hidden><p>合并时只填空白处。两边都有文字或编排时，保留当前设备的版本。完成标记和收藏合并保留。当前页选入的本地录音不受影响。</p><div><button id="mergeBook">合并记录</button><button id="cancelBook">取消</button></div></section></details>');
 $('dumpBook').onclick=()=>{cancelImport();backUp()};
 $('readBook').onclick=()=>$('upBook').click();
 $('upBook').onchange=()=>{let f=$('upBook').files[0];$('upBook').value='';if(f)inspectBackup(f)};
 $('mergeBook').onclick=mergeBook;$('cancelBook').onclick=cancelImport;
 $('carry').ontoggle=()=>{if(!$('carry').open)cancelImport()}
}



// X1–X4 · controlled, two-bar listening checks. All audio comes from the supplied three WAV files.
// The reference and comparison buffers share a clock. Playback can change sides mid-phrase.
const mixLessons={
 X1:{title:'把三件乐器放回各自的位置',entry:'先听原声，再稍微推低琴，向右挪一点。合成单声道后，能不能继续跟着贝斯唱？',mode:['耳机立体声','合成单声道'],fields:[['鼓',-24,3,1,0,' dB'],['琴',-24,3,1,-4,' dB'],['贝斯',-24,3,1,0,' dB'],['琴的声像',-100,100,5,30,'%']],label:'三轨混音',hint:'底鼓和低音居中。上下两条波形分别是调整前和调整后，每个采样点取左右声道里幅度较大的值。戴耳机更容易分清方向。'},
 X2:{title:'把均衡器只放在琴上',entry:'先把 300 Hz 附近减 2 dB。若很难听出，先减 8 dB，再慢慢回到 0。只听琴和放回伴奏，哪一次更容易判断？',mode:['只听琴','放回三轨'],fields:[['中心频率',0,13,1,5,' Hz'],['增减',-12,9,.5,-2,' dB'],['Q 值',.5,5,.1,1,'']],label:'电钢琴',hint:'一个钟形均衡器。Q 越高影响范围越窄。为便于比较，琴的平均能量已尽量对齐，听到的响度仍可能不同。'},
 X3:{title:'军鼓的开头还有冲击吗？',entry:'听第一小节的两声“啪”。把起动从 20 毫秒改成 1 毫秒，那一下变圆了还是变小了？关掉补偿再比较。',mode:['只听鼓','放回三轨'],fields:[['阈值',-42,-6,1,-18,' dBFS'],['比率',1,10,.5,3,' ∶ 1'],['起动',1,60,1,20,' ms'],['释放',25,600,5,100,' ms']],label:'鼓组',hint:'用硬拐点和峰值检测示范。算式假设输入一直保持 −9 dBFS。真实鼓点很短，实际最大衰减会不同。稳态输出和最大 GR（增益衰减量）都在补偿前读取。补偿参考整段平均能量。'},
 X4:{title:'把底鼓前面的一点空间让出来',entry:'每当底鼓落下，贝斯自动轻一点。先夸张到 9 dB，再回到 2 dB。和鼓合听时，低音是更清楚了，还是在断断续续？',mode:['鼓与贝斯','只听贝斯'],fields:[['最大衰减',0,12,.5,3,' dB'],['回到原位',40,360,10,130,' ms']],label:'贝斯',hint:'按已知底鼓位置画音量线，约 6 毫秒降到底，再按设定时间回升。军鼓和踩镲不会触发，适合模拟侧链让位。'}
};
const mixFreq=[70,100,150,200,250,300,400,500,700,1000,1500,2200,3500,5000],mixN=6*fxHz;
let mixSource,mixResult=null,mixLesson='',mixFocus=0,mixEdited=true,mixDelay=0,mixGains=[],mixMatch=true;
const asGain=d=>Math.pow(10,d/20);
function mixInputs(){
 if(!mixSource)mixSource=D.audio.map(raw=>{let v=new DataView(unbase(raw).buffer),a=new Float32Array(mixN);for(let i=0;i<mixN;i++)a[i]=v.getInt16(44+2*i,true)/32768;return a});
 return mixSource
}
function mixEQ(y,hz,change,q){
 let A=Math.pow(10,change/40),w=2*Math.PI*hz/fxHz,alpha=Math.sin(w)/(2*q),a=1+alpha/A;
 let b0=(1+alpha*A)/a,b1=-2*Math.cos(w)/a,b2=(1-alpha*A)/a,a1=b1,a2=(1-alpha/A)/a;
 let x1=0,x2=0,y1=0,y2=0;
 let z=new Float32Array(y.length);
 for(let i=0;i<y.length;i++){
  let s=y[i],out=b0*s+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=s;y2=y1;y1=out;z[i]=out
 }
 return z
}
function mixCompress(x,threshold,ratio,attack,release){
 let y=new Float32Array(x.length),peak=0,depth=0,det=0;
 const a=Math.exp(-1000/(fxHz*attack)),r=Math.exp(-1000/(fxHz*release)),d=Math.exp(-1/(.012*fxHz));
 for(let i=0;i<x.length;i++){
   det=Math.max(Math.abs(x[i]),det*d);
   let target=Math.max(0,20*Math.log10(det+1e-12)-threshold)*(1-1/ratio),k=target>depth?a:r;
   depth=target+(depth-target)*k;peak=Math.max(peak,depth);y[i]=x[i]*asGain(-depth)
 }
 let loss=Math.max(0,-9-threshold)*(1-1/ratio);
 return {signal:y,red:peak,steady:-9-loss}
}
function mixDuck(x,depth,ms){
 let out=x.slice(),on=Math.round(.006*fxHz),back=Math.round(ms*fxHz/1000);
 for(let j=0;j<2;j++)for(let p of [0,6,10]){
   let at=Math.round(fxHz*(3*j+.1875*p));
   for(let t=0;t<on+back;t++){
    let n=t<on?t/on:(1+Math.cos(Math.PI*(t-on)/back))/2;
    out[at+t]=x[at+t]*asGain(-n*depth)
   }
 }
 return out
}
function mixLabels(){
 let lesson=mixLessons[mixLesson],v=lesson.fields.map((row,i)=>+$('mixSlider'+i).value);
 if(mixLesson==='X2')v[0]=mixFreq[v[0]];
 for(let [i,row] of lesson.fields.entries()){
  let text=nformat(v[i],1)+row[5];
  if(mixLesson==='X1'&&i===3)text=v[i]===0?'中央':(v[i]<0?'左 ':'右 ')+Math.abs(v[i])+'%';
  $('mixRead'+i).textContent=text;$('mixSlider'+i).setAttribute('aria-valuetext',text)
 }
 return v
}
function mixLine(a,b){
 if(!b)return a;
 let pk=a.slice();for(let j=0;j<a.length;j++)if(Math.abs(b[j])>Math.abs(a[j]))pk[j]=b[j];return pk
}
function mixPrepare(){
 let cfg=mixLessons[mixLesson],params=mixLabels(),k=mixLesson;
 let [d,p,b]=mixInputs(),a=[new Float32Array(mixN),new Float32Array(mixN)],w=[new Float32Array(mixN),new Float32Array(mixN)];
 let sig='',traceA='',traceB='';
 if(k==='X1'){
  let [dg,pg,bg]=params.slice(0,3).map(asGain),theta=Math.PI*(1+params[3]/100)/4,lp=Math.cos(theta),rp=Math.sin(theta);
  for(let i=0;i<mixN;i++){
   a[0][i]=a[1][i]=(d[i]+p[i]+b[i])*Math.SQRT1_2;
   let c=(dg*d[i]+bg*b[i])*Math.SQRT1_2;
   w[0][i]=c+pg*lp*p[i];w[1][i]=c+pg*rp*p[i];
   if(mixFocus)w[0][i]=w[1][i]=(w[0][i]+w[1][i])*.5
  }
  traceA=mixLine(...a);traceB=mixLine(...w);
  sig=mixFocus?'现在把左右声道取平均。切回立体声，检查位置与音量。':'比较同样的两小节。想单独听声像，先把三个音量都推回 0 dB。'
 }else{
  let r,y;
  if(k==='X2'){r=p;y=mixEQ(r,...params);sig='钟形中心 '+params[0]+' Hz · '+(params[1]>0?'提升 ':params[1]<0?'衰减 ':'不变 ')+Math.abs(params[1])+' dB'}
  if(k==='X3'){r=d;let z=mixCompress(r,...params);y=z.signal;sig='假设输入 −9 dBFS → '+nformat(z.steady,1)+' dBFS　·　这段鼓最大 GR '+nformat(z.red,1)+' dB'}
  if(k==='X4'){r=b;y=mixDuck(r,...params);sig='每小节第 1、7、11 格下压 '+params[0]+' dB，随后用 '+params[1]+' 毫秒回升。'}
  if(k==='X2'||(k==='X3'&&mixMatch)){
   let ea=0,eb=0;for(let i=0;i<mixN;i++){ea+=r[i]**2;eb+=y[i]**2}
   let g=Math.sqrt(ea/Math.max(eb,1e-12));for(let i=0;i<mixN;i++)y[i]*=g;
   sig+='　·　补偿 '+(g>1?'+':'')+nformat(20*Math.log10(g),1)+' dB'
  }
  traceA=r;traceB=y;
  for(let i=0;i<mixN;i++){
    let bed=k==='X4'?(!mixFocus?d[i]:0):(mixFocus?(k==='X2'?d[i]+b[i]:p[i]+b[i]):0);
    a[0][i]=a[1][i]=r[i]+bed;w[0][i]=w[1][i]=y[i]+bed
  }
 }
 let max=0;for(let pair of [a,w])for(let ch of pair)for(let i=0;i<mixN;i++)max=Math.max(max,Math.abs(ch[i]));
 let atten=Math.min(1,.79/Math.max(max,1e-12));
 for(let pair of [a,w])for(let ch of pair)for(let i=0;i<mixN;i++)ch[i]*=atten;
 mixResult=[a,w];
 let pk=0;for(let a of [traceA,traceB])for(let x of a)pk=Math.max(pk,Math.abs(x));
 let curve=x=>fxTrace(pk>.80?x.map(s=>s*.80/pk):x);
 $('mixBaseWave').setAttribute('d',curve(traceA));$('mixNewWave').setAttribute('d',curve(traceB));
 $('mixSummary').textContent=sig.replace(/(\d) (dBFS|dB|Hz)/g,'$1\u00a0$2');$('mixStart').disabled=false
}
function mixChanged(){
 if(mode==='mixLesson')stopAll();
 mixLabels();mixResult=null;
 $('mixStart').disabled=true;clearTimeout(mixDelay);mixDelay=setTimeout(mixPrepare,65)
}
function toggleComparison(on){
 mixEdited=on;setOpt('mixAB','compare',on?1:0);
 for(let i=0;i<2;i++){
   let active=Number(on)===i;
   $('mixLane'+i).classList.toggle('selected',active);
   if(mode==='mixLesson'&&mixGains[i])mixGains[i].gain.setTargetAtTime(active?1:0,ac.currentTime,.008)
 }
 if(mode==='mixLesson')say('mixLab',on?'B · 调整后':'A · 原声')
}
async function mixStart(){
 if(mode==='mixLesson'){stopAll();return}
 if(!mixResult)return;const pair=mixResult;
 if(!await start('mixLesson')){if(!ac||ac.state!=='running')say('mixLab','请允许浏览器播放声音。');return}
 const job=rev,t0=ac.currentTime+.06;
 mixGains=[];
 stemGains=pair.map(([left,right],i)=>{
   let buf=ac.createBuffer(2,mixN,fxHz);
   buf.getChannelData(0).set(left);buf.getChannelData(1).set(right);
   let src=ac.createBufferSource(),g=gain(i===Number(mixEdited)?1:0);mixGains.push(g);
   src.buffer=buf;src.connect(g);src.start(t0);
   if(i===0)src.onended=()=>{if(job===rev)stopAll(false)};
   return {src,mix:g}
 });
 $('mixStart').innerHTML=icon('stop')+'停下';
 $('mixview').classList.add('live');
 say('mixLab',mixEdited?'B · 调整后':'A · 原声');
 function clock(){
  if(job!==rev)return;
  $('mixview').style.setProperty('--at',clamp((ac.currentTime-t0)/6*100,0,100)+'%');
  raf=requestAnimationFrame(clock)
 }
 clock()
}
function stopMix(){
 if(!$('mixview'))return;
 $('mixview').classList.remove('live');$('mixStart').innerHTML=icon('play')+'听六秒';mixGains=[]
}
function openMix(id,deck){
 if(!Object.prototype.hasOwnProperty.call(mixLessons,id))return;
 deck.after($('mixLab'));if(id===mixLesson)return;
 clearTimeout(mixDelay);mixLesson=id;mixFocus=0;mixMatch=true;
 const cfg=mixLessons[id];$('mixTitle').textContent=cfg.title;$('mixBrief').textContent=cfg.entry;
 $('mixModes').innerHTML=cfg.mode.map((s,i)=>'<button data-scope="'+i+'">'+s+'</button>').join('');
 setOpt('mixModes','scope',0);options('mixModes','scope',j=>{mixFocus=j;setOpt('mixModes','scope',j);mixChanged()});
 $('mixControls').innerHTML=cfg.fields.map(([n,min,max,step,v],i)=>'<label class="fxSlider"><span>'+n+'</span><input id="mixSlider'+i+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"><output id="mixRead'+i+'"></output></label>').join('');
 all('#mixControls input').forEach(e=>e.oninput=mixChanged);
 $('matchSwitch').hidden=id!=='X3';$('mixMatch').checked=true;
 $('mixHint').textContent=cfg.hint;
 $('mixDesc').textContent='图中只画'+cfg.label+'的前后变化。调好滑块再播放，播放中可按 A、B 切换。';
 toggleComparison(true);mixPrepare()
}
function initMix(){
 extra('X1','mixLab','<div class="exTop"><b id="mixTitle"></b><span>80 BPM　/　两小节</span></div><p class="micro" id="mixBrief"></p>'+
  '<div class="optionrow" id="mixModes"></div><div id="mixControls"></div>'+
  '<label id="matchSwitch" hidden><input type="checkbox" id="mixMatch" checked> 补偿鼓的音量</label>'+
  '<div id="mixSummary"></div><div id="mixview">'+['原声 A','调整 B'].map((lab,i)=>'<div class="mixLane" id="mixLane'+i+'"><b>'+lab+'</b><div><svg viewBox="0 0 792 76" width="100%" height="60" preserveAspectRatio="none" role="img" aria-label="'+lab+'波形"><path d="M0 38H792" stroke="#436578"/><path id="'+(i?'mixNewWave':'mixBaseWave')+'" stroke="'+(i?'#ffcd75':'#95e1cc')+'" stroke-width="1.95" fill="none"/></svg><i></i></div></div>').join('')+'</div>'+
  '<div class="fxFine" id="mixDesc"></div><div id="mixSwitch"><button id="mixStart" class="play">'+icon('play')+'听六秒</button>'+
  '<div id="mixAB" class="optionrow"><button data-compare="0">A 原声</button><button data-compare="1">B 调整后</button></div><button class="soft" id="mixDefault">重置</button></div>'+
  '<details class="fxHelp"><summary>怎样读这两条波形？</summary><p id="mixHint"></p><p>金色是调整后的声音。上下起伏表示信号幅度，横向都是六秒。混音里可能还有其他乐器。两版播放采用相同的总电平保护。这里只试听，想保存决定，请在下方写下参数。</p></details>');
 $('mixStart').onclick=mixStart;options('mixAB','compare',j=>toggleComparison(!!j));
 $('mixDefault').onclick=()=>{stopAll();let id=mixLesson;mixLesson='';openMix(id,$('deck'))};
 $('mixMatch').onchange=()=>{mixMatch=$('mixMatch').checked;mixChanged()}
}


initAll()
})()
