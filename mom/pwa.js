/* app behaviour: offline, install, open-when notes, simple tab bar */
(()=>{
document.documentElement.style.setProperty('--card',SITE.paper);
const list=el('div');SITE.notes.forEach(([w,t])=>{const box=el('div',{class:'note',hidden:''});const b=el('button',{class:'env',onclick:()=>{box.hidden=!box.hidden;b.textContent=(box.hidden?'✉️':'💌')+' Open when '+w;if(!box.hidden){const p=pick();box.replaceChildren(el('p',{},t),el('img',{class:'photo',src:src(p),alt:'us'}))}}},'✉️ Open when '+w);list.append(b,box)});
const p=pages.notes&&pages.notes.p;if(p)p.append(win('open_when',list));
/* bottom bar keeps just the three everyday places; games live in the menu */
for(const k in pages)if(!['home','booth','album'].includes(k))pages[k].b.hidden=true;

const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
if(!standalone){let ev;const tip=el('p',{class:'msg'});
 const b=el('button',{onclick:async()=>{if(ev){ev.prompt();await ev.userChoice;ev=null}else tip.textContent=/iPhone|iPad/.test(navigator.userAgent)?'In Safari, tap Share, then "Add to Home Screen".':'Open your browser menu and choose "Install app" or "Add to Home screen".'}},'📲 Add to my phone');
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e});addEventListener('appinstalled',()=>{tip.textContent='Added! Find it on your home screen.'});
 pages.home.p.append(win('install.app',el('p',{},'Keep this on your home screen. It works without internet too.'),el('div',{class:'row'},b),tip))}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
})();
