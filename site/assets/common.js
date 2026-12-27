/* Bedroom Soul • shared by the course reader and the front page */
(()=>{
 'use strict';
 const root=document.documentElement,key='bedroom-soul.theme';
 function stored(){try{return localStorage.getItem(key)==='light'?'light':'dark'}catch{return 'dark'}}
 function paint(theme){
   root.dataset.theme=theme;
   const isDay=theme==='light';
   document.querySelector('meta[name="theme-color"]').content=isDay?'#faf9f4':'#0b1722';
   document.querySelectorAll('.modeBtn').forEach(b=>{b.title=isDay?'切换到深色模式':'切换到浅色模式';b.setAttribute('aria-label',b.title)});
 }
 paint(stored());
 window.addEventListener('pageshow',()=>paint(stored()));
 window.addEventListener('storage',e=>{if(e.key===key)paint(stored())});
 let pending;
 window.studioTracks=()=>{
   if(!pending)pending=Promise.all(['01_Drums','02_Keys','03_Bass'].map(async file=>{
     const r=await fetch('assets/'+file+'.wav');
     if(!r.ok)throw Error('audio');
     const bytes=new Uint8Array(await r.arrayBuffer());
     if(bytes.length!==2116844||new DataView(bytes.buffer).getUint32(0)!==0x52494646)throw Error('wav');
     return bytes
   })).catch(e=>{pending=null;throw e});
   return pending
 };
 document.addEventListener('DOMContentLoaded',()=>{
   paint(root.dataset.theme);
   document.querySelectorAll('.modeBtn').forEach(btn=>btn.addEventListener('click',()=>{
     const t=root.dataset.theme==='dark'?'light':'dark';paint(t);
     try{localStorage.setItem(key,t)}catch{}
   }));
   const save=document.getElementById('saveSite'),state=document.getElementById('offlineState');
   if(!save)return;
   if(!('serviceWorker' in navigator)||!window.isSecureContext){state.textContent='当前环境不支持离线保存，请用浏览器打开本站的 HTTPS 地址。';save.disabled=true;return}
   const sw=navigator.serviceWorker;
   function installed(){
     state.textContent='本机离线版已就绪。可断网重开此网址，外部参考资料仍需联网。';
     save.querySelector('span').textContent='检查离线更新';save.disabled=false
   }
   const scope=new URL('./',location.href).href;
   async function saved(reg){
     if(!reg||reg.scope!==scope||!reg.active||!window.caches)return false;
     const names=(await caches.keys()).filter(n=>n.startsWith('bedroom-soul-site-'));
     for(const n of names)if(await (await caches.open(n)).match(scope+'read.html'))return true;
     return false
   }
   sw.getRegistration(scope).then(async r=>{if(await saved(r))installed()}).catch(()=>{});
   save.onclick=async()=>{
     save.disabled=true;state.textContent='正在保存课程、插画和声音，请保持页面打开…';
     try{
       const old=await sw.getRegistration(scope);
       const reg=await sw.register('./sw.js',{scope:'./',updateViaCache:'none'});
       if(old&&reg.active&&!reg.installing)await reg.update();
       const w=reg.installing||reg.waiting||reg.active;
       if(!w)throw Error('worker');
       if(w.state!=='activated')await new Promise((resolve,reject)=>{
         let timer=setTimeout(()=>reject(Error('timeout')),120000);
         function change(){if(w.state==='activated'||w.state==='redundant'){clearTimeout(timer);w.removeEventListener('statechange',change);w.state==='activated'?resolve():reject(Error('download'))}}
         w.addEventListener('statechange',change);change()
       });
       if(!(await saved(reg)))throw Error('storage');
       installed()
     }catch{save.disabled=false;state.textContent='未能完成离线保存。请确认网络、存储空间和浏览器权限后重试。'}
   }
 })
})();
