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

/* calm look: page colors and matching pixel icons */
(()=>{
const T={mom:['#f7e9e7','#7d2e4e'],dad:['#202a52','#fdf3d8'],evy:['#efe8f8','#4d2f80'],poppop:['#e3f0f2','#1f5468']}[SITE.id];
const root=document.documentElement.style;root.setProperty('--page',T[0]);root.setProperty('--head-ink',T[1]);
document.querySelector('meta[name=theme-color]').content=T[0];
const I={garden:['..xx..','xxxxxx','.xxxx.','..xx..','..x...','.xxx..'],swap:['xxx.xx','xxx.xx','......','xx.xxx','xx.xxx'],slide:['xx.xx','xx.xx','.....','xx...','xx...'],
memory:['xxxx...','xxxx...','xx.xxxx','xx.xxxx','...xxxx'],catcher:['...x...','..xxx..','xxxxxxx','.xxxxx.','..x.x..','.x...x.'],scratch:['x.x.x','.xxx.','xxxxx','.xxx.','x.x.x'],
stickers:['xx...xx','xxx.xxx','xxxxxxx','xxx.xxx','xx...xx'],globe:['.xxxx.','xx..xx','x....x','xx..xx','.xxxx.','xxxxxx'],guess:['.xxx..','x...x.','x...x.','.xxx..','....x.','.....x'],
paint:['....xx','...xx.','..xx..','.xx...','xx....','x.....'],booth:['..xx...','xxxxxxx','xx...xx','x..x..x','xx...xx','xxxxxxx'],notes:['xxxxxxx','xx...xx','x.x.x.x','x..x..x','x.....x','xxxxxxx'],
album:['xxxxxxx','x....xx','x.....x','x..x..x','x.xxx.x','xxxxxxx'],home:['...x...','..xxx..','.xxxxx.','xxxxxxx','.xx.xx.','.xx.xx.'],gift:['.xx.xx.','..xxx..','xxx.xxx','.......','xxx.xxx','xxx.xxx','xxx.xxx']};
function icon(k,px){const s=I[k],c=document.createElement('canvas');c.width=s[0].length*px;c.height=s.length*px;const x=c.getContext('2d');x.fillStyle=SITE.ink;s.forEach((r,j)=>[...r].forEach((p,i)=>{if(p=='x')x.fillRect(i*px,j*px,px,px)}));return c}
const kinds=SITE.games.map(g=>g[0]).concat(['booth','notes','album']);
document.querySelectorAll('.menu button b').forEach((b,i)=>b.replaceChildren(icon(kinds[i],5)));
[['home','home'],['booth','booth'],['album','album']].forEach(([id,k])=>pages[id].b.querySelector('i').replaceChildren(icon(k,3)));
const box=document.querySelector('#gift .box');if(box)box.replaceChildren(icon('gift',14));
/* fewer things on the home page */
for(const w of [...pages.home.p.querySelectorAll('.win')]){const t=w.querySelector('.bar').textContent;if(/hide_and_seek|cover/.test(t))w.remove()}
document.querySelectorAll('.hide').forEach(n=>n.parentNode.remove());
const how=document.querySelectorAll('.how');how.forEach(o=>[...o.children].slice(1,-1).forEach(n=>n.remove()));
})();
