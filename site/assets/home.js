(()=>{
'use strict';
const $=id=>document.getElementById(id), all=(s,root=document)=>Array.from(root.querySelectorAll(s));
const data=JSON.parse($('homeData').textContent);
const anchors=all('#chapters .unit'),groups=all('#chapters details'),ids=anchors.map(a=>a.dataset.id);
const clean=s=>s.toLowerCase().replace(/[\s·\-_，。]/g,'');
const index=anchors.map((a,i)=>clean(a.textContent+data.search[ids[i]]));
function pressed(el,on){el.setAttribute('aria-pressed',String(!!on))}
function catalog(){
 const q=clean($('searchCourse').value);
 const target=q.toUpperCase().replace(/^#/,'').replace(/^([A-Z])0+(\d+)/,'$1$2');
 const exact=ids.includes(target);let tot=0;
 anchors.forEach((a,i)=>{a.hidden=exact?ids[i]!==target:!index[i].includes(q);if(!a.hidden)tot++});
 groups.forEach(g=>{g.hidden=!g.querySelector('a:not([hidden])');g.open=!!q&&!g.hidden});
 $('count').textContent=tot+' 课';$('notFound').hidden=tot!==0
}
$('searchCourse').oninput=catalog;
$('searchCourse').onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing)anchors.find(x=>!x.hidden)?.click()
};
catalog();
const refs=all('#librows li'),subjects=all('[data-topic]'),refIndex=refs.map(node=>clean(node.textContent+all('.jlink,cite[title]',node).map(e=>e.title).join(' ')));
let category='全部';
function sources(){
 let n=0,q=clean($('libsearch').value);
 refs.forEach((el,i)=>{el.hidden=!(category==='全部'||el.dataset.subject===category)||!refIndex[i].includes(q);if(!el.hidden)n++});
 $('libcount').textContent=n+' 条';$('libempty').hidden=n!==0;
 subjects.forEach(b=>pressed(b,b.dataset.topic===category))
}
subjects.forEach(b=>b.onclick=()=>{category=b.dataset.topic;sources()});
$('libsearch').oninput=sources;sources();
let state={},listMode='favs';
function renderList(){
 const root=$('myList');root.replaceChildren();
 for(const b of all('[data-list]'))pressed(b,b.dataset.list===listMode);
 for(const [i,id] of ids.entries()){
   const match=state[listMode]?.[id]||(listMode==='notes'&&Object.keys(state.work||{}).some(k=>k.startsWith(id+'-')&&state.work[k]));
   if(!match)continue;
   const a=anchors[i].cloneNode(true);a.hidden=false;
   if(listMode==='notes')a.href='read.html?idea#'+id;
   root.append(a);
 }
 if(!root.childElementCount)root.textContent=({favs:'点课程右上角的书签，就能把那一课放在这里。',notes:'在课程下方记一笔，或填写练习纸，就能从这里找到它。',done:'做完一课，记得在页末点「我练过了」。'})[listMode]
}
all('[data-list]').forEach(b=>b.onclick=()=>{listMode=b.dataset.list;renderList()});
function progress(){
 try{state=JSON.parse(localStorage.getItem('rnb-notebook.202612.v1')||'{}')||{}}
 catch{$('savedHint').textContent='当前浏览器未启用本地保存。请在离开课程前导出笔记。';state={}}
 const count=ids.filter(id=>state.done?.[id]).length;
 $('doneMeter').value=count;$('doneCount').textContent='已练 '+count+' / '+ids.length+' 课';
 const last=ids.indexOf(state.last),used=last>=0;
 anchors.forEach((a,i)=>a.classList.toggle('practiced',!!state.done?.[ids[i]]));
 for(const btn of [$('resume'),$('begin')]){
   btn.href=used?anchors[last].getAttribute('href'):'read.html#A1';
   btn.querySelector('span').textContent=used?'继续学习 '+state.last:'开始第一课'
 }
 $('recent').textContent=used?'上次读到 '+state.last+'　'+anchors[last].querySelector('span').textContent:'从第一课开始，只需要会数到四。';
 renderList()
}
window.addEventListener('pageshow',progress);
window.addEventListener('storage',progress);
progress();

function menu(open){
 $('links').classList.toggle('open',open);$('more').setAttribute('aria-expanded',String(open));$('more').setAttribute('aria-label',open?'收起导航':'展开导航')
}
$('more').onclick=()=>menu(!$('links').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#more'))menu(false)});
document.addEventListener('keydown',e=>{
 if($('install').open)return;
 if(e.key==='Escape'&&$('links').classList.contains('open')){menu(false);$('more').focus()}
 if(e.key==='/'&&!e.target.closest('input,textarea')&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
   e.preventDefault();if(location.hash==='#library')$('libsearch').focus();else $('quick').click()
 }
});
$('offline').onclick=()=>$('install').showModal();
$('dismiss').onclick=()=>$('install').close();
$('install').onclick=e=>{
 const el=$('install'),r=el.getBoundingClientRect();
 if(e.target===el&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))el.close()
};
function page(){
 const key=location.hash.slice(1), views=all('[data-view]');
 const active=views.find(s=>s.dataset.view===key)||views[0];
 views.forEach(s=>s.hidden=s!==active);
 for(const a of all('#links a'))a.hash==='#'+active.dataset.view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
 menu(false);
 if(active===views[0])document.title='灯还亮着 · Bedroom Soul | 零基础 R&B 制作课';
 else{finishEntrance();document.title=active.querySelector('h1').textContent+' · 灯还亮着 | Bedroom Soul';pause()}
 if(active.dataset.view==='me')progress();
 if(active.dataset.view==='courses'&&!$('searchCourse').value&&!groups.some(g=>g.open)){
  const id=ids.includes(state.last)?state.last[0]:'A';groups.find(g=>g.dataset.key===id).open=true
 }
 window.scrollTo(0,0)
}
$('quick').onclick=()=>{location.hash='courses';page();$('searchCourse').focus({preventScroll:true})};
window.addEventListener('hashchange',()=>{if(location.hash==='#main')return;page();if(document.activeElement!==$('searchCourse'))$('main').focus({preventScroll:true})});

// Pair two original arrangements on one audio clock. 24 seconds, 8 measures, 80 bpm.
let ctx,samples,src,amp,raf,loading=false,started=0,offset=0,side=0,playing=false,job=0;
const pos=$('position'),listen=$('listen'),label=$('playingInfo');
const time=t=>'0:'+String(Math.floor(t)).padStart(2,'0');
const now=()=>Math.min(24,Math.max(0,playing?ctx.currentTime-started:offset));
// Playback is the only clock for the lamp, the playhead and the bar numbers.
// The two arrangements share their transport even when switching midway.
const quietMotion=matchMedia('(prefers-reduced-motion: reduce)');
// The title stays ordinary text until enhanced. Run its entrance once;
 // changing the OS setting or returning from another view must not restart it.
const scene=document.querySelector('.scene'), title=$('title');
title.replaceChildren(...Array.from(title.textContent,character=>{
 const glyph=document.createElement('span');glyph.textContent=character;return glyph
}));
function finishEntrance(){scene.classList.remove('arriving')}
if(!quietMotion.matches&&['','#home','#main'].includes(location.hash)){
 scene.classList.add('arriving');
 scene.addEventListener('animationend',e=>{if(e.animationName==='ignite')finishEntrance()});
 setTimeout(finishEntrance,920)
}
const glass=$('rain'), bulb=document.querySelector('.painting picture');
const seek=pos.parentNode, needle=seek.querySelector('.needle'), bars=all('.bar-scale span');
let seekWidth=seek.clientWidth, visible=false, level=0, lastMeter=0, bar=-1;
let stopAt=scene.classList.contains("arriving")?performance.now()+3800:0, frame=0, lastRain=0;
const water=glass.getContext('2d');
const wetInk=getComputedStyle(document.documentElement).getPropertyValue('--falling-water');
// Coordinates follow the original 1983 x 793 illustration. Cut around the
// lamp, singer and microphone so that drops only move outside the window.
const panes=water&&window.Path2D?new Path2D(
 'M801 0H1035V151Q960 170 935 330H801Z '+
 'M1099 0H1524V134Q1430 150 1410 289L1232 293Q1210 174 1099 154Z '+
 'M1102 308H1210V430H1102Z '+
 'M1554 0H1820V208L1748 252Q1705 143 1554 133Z'
):null;
const drops=Array.from({length:88},(_,i)=>{
 const slow=i%8===0;
 return {x:800+Math.random()*1015,y:Math.random()*520-60,
   speed:slow?21+Math.random()*44:172+Math.random()*195,
   height:slow?4+Math.random()*14:9+Math.random()*23,
   alpha:.1+Math.random()*.2,slow}
});
function shower(time){
 frame=0;
 if(!visible||quietMotion.matches||document.hidden||(!playing&&time>stopAt)){
   if(water)water.clearRect(0,0,glass.width,glass.height);
   lastRain=0;return
 }
 frame=requestAnimationFrame(shower);
 if(time-lastRain<33)return;
 const seconds=lastRain?Math.min(.07,(time-lastRain)*.001):0;
 lastRain=time;
 water.clearRect(0,0,glass.width,glass.height);
 water.save();water.translate(-792,0);water.clip(panes);
 water.strokeStyle=water.fillStyle=wetInk;water.lineCap='round';
 const fade=playing?1:Math.min(1,(stopAt-time)/600);
 for(const drop of drops){
   drop.y+=seconds*drop.speed;
   if(drop.y>500){drop.y=-drop.height;drop.x=800+Math.random()*1015}
   const {x,y,height,alpha,slow}=drop;
   water.globalAlpha=alpha*fade;water.lineWidth=slow?1.8:1.25;
   water.beginPath();water.moveTo(x,y);
   water.lineTo(x+(slow ? .5 : height*.19),y-height);water.stroke();
   if(slow){water.globalAlpha=alpha*1.5*fade;water.beginPath();water.arc(x,y,1.9,0,Math.PI*2);water.fill()}
 }
 water.restore()
}
function roomState(){
 if(quietMotion.matches||document.hidden){finishEntrance();stopAt=0}
 if(!playing||!visible||quietMotion.matches||document.hidden){
   bulb.style.removeProperty('--glow');
   listen.style.removeProperty('--pulse');listen.style.removeProperty('--energy');
   lastMeter=0;level=0
 }
 if(panes&&!frame)frame=requestAnimationFrame(shower)
}
function moveHead(t){
 const current=Math.min(7,Math.floor(t/3));
 if(current!==bar){
  if(bar>=0)bars[bar].classList.remove('here');
  bar=current;bars[bar].classList.add('here')
 }
 seek.classList.toggle('engaged',playing||t>0);
 needle.style.transform='translateX('+Math.max(0,seekWidth-2)*t/24+'px)'
}
if(window.ResizeObserver)new ResizeObserver(([entry])=>{
 seekWidth=entry.contentRect.width;moveHead(now())
}).observe(seek);
else window.addEventListener('resize',()=>{seekWidth=seek.clientWidth;moveHead(now())});
function meter(t){
 if(!playing||!visible||quietMotion.matches||document.hidden)return;
 const stamp=performance.now();
 if(stamp-lastMeter<33)return;
 const elapsed=lastMeter?Math.min(150,stamp-lastMeter):32;
 lastMeter=stamp;
 const input=samples[side].getChannelData(0),begin=Math.floor(t*44100);
 let sum=0;
 for(let at=begin;at<Math.min(begin+1764,input.length);at+=6)sum+=input[at]*input[at];
 const intensity=Math.min(1,Math.sqrt(sum/294)*5.5);
 // A softer release than attack lets the lamp glow through the spaces.
 level+=(intensity-level)*(1-Math.exp(-elapsed/(level<intensity?96:320)));
 bulb.style.setProperty('--glow',(.2+level*.8).toFixed(3));
 listen.style.setProperty('--energy',(.25+level*.63).toFixed(3));
 listen.style.setProperty('--pulse',(1+level*.12).toFixed(3))
}
if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting;roomState()
}).observe(document.querySelector('.scene'));
else{visible=true;roomState()}
if(quietMotion.addEventListener)quietMotion.addEventListener('change',roomState);
else quietMotion.addListener(roomState);
const paths=all('.trails a');
function reveal(path){
 for(const entry of paths)entry.classList.toggle('current',entry===path)
}
for(const path of paths){
 path.addEventListener('focus',()=>reveal(path));
 path.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')reveal(path)})
}
reveal(paths[0]);

function graph(){
 const d=data.waves[side].map((h,i)=>'M'+(i*4+2)+' '+(23-h/2)+'v'+h).join('');
 $('waveform').innerHTML='<defs><clipPath id="played"><rect id="soFar" height="46" width="720" transform="scale(0 1)"/></clipPath></defs><path stroke="currentColor" d="'+d+'"/><path class="sung" clip-path="url(#played)" stroke="currentColor" d="'+d+'"/>'
}
function paint(){
 const t=now();
 $('soFar').setAttribute('transform','scale('+t/24+' 1)');
 moveHead(t);meter(t);
 pos.value=t;
 if($('elapsed').textContent!==time(t)||!pos.hasAttribute('aria-valuetext')){
  $('elapsed').textContent=time(t);pos.setAttribute('aria-valuetext',time(t)+' / 0:24')
 }
 if(!loading){
 const info=t===0&&!playing?'练习曲试听　80 BPM':(side===0?'鼓、琴、贝斯':t<6||t>=21?'电钢琴独奏':t<12?'琴与贝斯':'鼓、琴、贝斯')+'　'+Math.min(8,Math.floor(t/3)+1)+'/8';
 if(label.textContent!==info)label.textContent=info
 }
 listen.classList.toggle('playing',playing);listen.classList.toggle('loading',loading);
 const name=loading?'取消加载':playing?'暂停练习曲':'播放练习曲';
 if(listen.title!==name){listen.title=name;listen.setAttribute('aria-label',name)}
}
function tick(){
 paint();if(!playing)return;
 if(now()>=24){pause();return}
 raf=requestAnimationFrame(tick)
}
function silence(){
 if(!src)return;
 amp.gain.cancelScheduledValues(ctx.currentTime);
 amp.gain.setTargetAtTime(0,ctx.currentTime,.003);
 try{src.stop(ctx.currentTime+.016)}catch{}
 src=null
}
function pause(){
 ++job;offset=now();playing=loading=false;stopAt=0;roomState();silence();cancelAnimationFrame(raf);paint()
}
function start(){
 silence();cancelAnimationFrame(raf);
 if(offset>=24)offset=0;
 src=ctx.createBufferSource();src.buffer=samples[side];
 amp=ctx.createGain();amp.gain.setValueAtTime(0,ctx.currentTime);amp.gain.setTargetAtTime(.72,ctx.currentTime,.003);
 src.connect(amp);amp.connect(ctx.destination);started=ctx.currentTime-offset;
 src.start(ctx.currentTime,offset);
 loading=false;playing=true;finishEntrance();roomState();tick()
}
async function play(){
 if(playing||loading){pause();return}
 loading=true;const turn=++job;label.textContent='正在载入分轨…';paint();
 try{
  if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
  await ctx.resume();
  if(!samples){
   const wav=await window.studioTracks();
   if(job!==turn)return;
   const [d,k,b]=wav.map(file=>new DataView(file.buffer,44));
   samples=[0,1].map(version=>{
     const buf=ctx.createBuffer(1,24*44100,44100),ch=buf.getChannelData(0);
     for(let i=0;i<ch.length;i++){
       let t=i/44100,voice=k.getInt16(2*i,true);
       if(!version||t>=6&&t<21)voice+=b.getInt16(2*i,true);
       if(!version||t>=12&&t<21)voice+=d.getInt16(2*i,true);
       ch[i]=voice/32768
     }
     return buf
   })
  }
  if(job===turn)start()
 }catch{if(turn===job){pause();label.textContent='请按播放键重试';listen.title='重试试听';listen.setAttribute('aria-label',listen.title)}}
}
pos.oninput=()=>{offset=+pos.value;if(playing&&offset<24)start();else if(playing){pause();offset=24}paint()};
listen.onclick=play;
all('[data-side]').forEach((b,i)=>b.onclick=()=>{
 if(i===side)return;
 offset=now();side=i;graph();
 const wave=$('waveform');
 if(!quietMotion.matches&&wave.animate){
   wave.getAnimations().forEach(a=>a.cancel());
   wave.animate([{transform:'scaleY(.78)',opacity:.65},{transform:'scaleY(1)',opacity:1}],{duration:220,easing:'ease-out'})
 }
 all('[data-side]').forEach((el,n)=>pressed(el,i===n));
 if(playing)start();else paint()
});
window.addEventListener('pagehide',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
graph();paint();page()
})();
