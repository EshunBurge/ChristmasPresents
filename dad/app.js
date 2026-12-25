/*v4*/
const $=(s,e=document)=>e.querySelector(s);
const el=(t,a={},...k)=>{const n=document.createElement(t);for(const i in a)i.startsWith('on')?n[i]=a[i]:n.setAttribute(i,a[i]);n.append(...k);return n};
const R=n=>Math.random()*n|0, shuf=a=>{for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const store={get(k){try{return localStorage.getItem(SITE.id+k)}catch(e){return null}},set(k,v){try{localStorage.setItem(SITE.id+k,v)}catch(e){}}};
const P=PHOTOS.map(p=>({...p,u:'photos/'+p.f}));
let bag=[];const pick=()=>{if(!bag.length)bag=shuf([...P]);return bag.pop()};
const src=(p)=>p.u;

/* seasons: visibly change the picture, the sky and what falls */
const SEASONS={winter:{c:['#ffffff','#cfe8ff'],s:['.x.x.','xxxxx','.xxx.','xxxxx','.x.x.'],tint:'transparent'},spring:{c:['#ff9ebb','#ffd3df'],s:['.xx..','xxxx.','.xxxx','..xx.'],tint:'rgba(255,150,190,.25)'},
 summer:{c:['#fff38a','#ffd23f'],s:['..x..','.xxx.','xxxxx','.xxx.','..x..'],tint:'rgba(255,200,40,.22)'},autumn:{c:['#f08a2e','#c9472b'],s:['...x.','.xxxx','xxxx.','xxx..','x....'],tint:'rgba(190,80,10,.35)'}};
const NAMES=Object.keys(SEASONS);
let season=store.get('season')||NAMES[Math.floor(((new Date().getMonth()+1)%12)/3)];if(!SEASONS[season])season='winter';
const fx=el('canvas',{id:'fx'}),fc=fx.getContext('2d');let flakes=[];
function sizeFx(){fx.width=Math.ceil(innerWidth/2);fx.height=Math.ceil(innerHeight/2);flakes=Array.from({length:16},()=>({x:R(fx.width),y:R(fx.height),s:R(5)?1:2,v:.25+Math.random()*.5,c:R(2),t:R(99)}))}
function fall(){fc.clearRect(0,0,fx.width,fx.height);const S=SEASONS[season],up=season=='summer';for(const f of flakes){f.t+=.02;f.y+=up?-f.v/2:f.v;f.x+=Math.sin(f.t)*.4;if(f.y>fx.height)f.y=-8;if(f.y<-8)f.y=fx.height;fc.fillStyle=S.c[f.c];fc.globalAlpha=up?.5+.5*Math.sin(f.t*4):.95;S.s.forEach((r,j)=>[...r].forEach((p,i)=>{if(p=='x')fc.fillRect((f.x|0)+i*f.s,(f.y|0)+j*f.s,f.s,f.s)}))}fc.globalAlpha=1;requestAnimationFrame(fall)}
function setSeason(n){season=n;store.set('season',n);document.documentElement.style.setProperty('--tint',SEASONS[n].tint);const h=$('#scene');if(h)h.src=`hero_${n}.png`;dispatchEvent(new Event('season'));scrollTo({top:0,behavior:'smooth'})}
document.documentElement.style.setProperty('--tint',SEASONS[season].tint);
async function saveFile(blob,name){const f=new File([blob],name,{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name=='AbortError')return}}const u=URL.createObjectURL(blob),a=el('a',{href:u,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}

/* lightbox with swipe */
let li=0,sx=0;
const limg=el('img',{alt:'photo of us'});
const light=el('div',{id:'light'},limg,el('div',{class:'row'},el('button',{onclick:()=>show(li-1)},'◀'),el('button',{onclick:()=>light.classList.remove('on')},'close'),el('button',{onclick:()=>show(li+1)},'▶')));
function show(i){li=(i+P.length)%P.length;limg.src=src(P[li]);light.classList.add('on')}
light.ontouchstart=e=>sx=e.touches[0].clientX;
light.ontouchend=e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)show(li+(d<0?1:-1))};

function win(title,...k){return el('section',{class:'win'},el('div',{class:'bar'},el('span',{},title),el('span',{},'✕')),el('div',{class:'pad'},...k))}
function levels(list,cur,fn){const r=el('div',{class:'row'});list.forEach(([v,l])=>r.append(el('button',{class:v==cur?'on':'',onclick:e=>{[...r.children].forEach(c=>c.classList.remove('on'));e.currentTarget.classList.add('on');fn(v)}},l)));return r}
function tileStyle(t,i,n,u){t.style.backgroundImage=`url("${u}")`;t.style.backgroundSize=`${n*100}% ${n*100}%`;t.style.backgroundPosition=`${(i%n)/(n-1)*100}% ${Math.floor(i/n)/(n-1)*100}%`}
/* square crop once, so puzzles are never stretched */
function square(u,cb){const im=new Image();im.onload=()=>{const s=Math.min(im.width,im.height),c=el('canvas');c.width=c.height=900;c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)*.3,s,s,0,0,900,900);cb(c.toDataURL('image/jpeg',.85))};im.src=u}

const GAMES={
guess(title){const c=el('canvas',{class:'game pix',width:300,height:300}),x=c.getContext('2d'),g=el('div',{class:'grid two'}),m=el('div',{class:'msg'});let ans,im,px,over,round=0;
 function draw(){const s=Math.min(im.width,im.height),t=el('canvas',{width:px,height:px});t.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)*.3,s,s,0,0,px,px);x.imageSmoothingEnabled=false;x.drawImage(t,0,0,300,300)}
 function start(){const me=++round;over=false;px=7;const set=shuf([...P]).slice(0,4);ans=set[R(set.length)];g.innerHTML='';m.textContent='Which photo is this?';im=new Image();im.onload=()=>{if(me==round)draw()};im.src=src(ans);
  set.forEach(p=>{const i=el('img',{src:src(p),alt:'choice'});i.onclick=()=>{if(over||!im.complete)return;if(p===ans){over=true;px=300;draw();i.classList.add('right');m.textContent='💛 You guessed it!'}else{i.classList.add('wrong');px=Math.min(40,px*2);draw();m.textContent='Not that one. The picture got sharper!'}};g.append(i)})}
 start();return win(title,c,m,g,el('div',{class:'row'},el('button',{onclick:start},'New mystery')))},
paint(title){const A=SITE.paint,h=A.length,w=A[0].length,cols=[...new Set(A.join('').replace(/\./g,''))],c=el('canvas',{class:'game pix',width:w*30,height:h*30}),x=c.getContext('2d'),tray=el('div',{class:'row'}),m=el('div',{class:'msg'});let done,cur,down=false;
 function cell(i,j){const k=A[j][i];x.fillStyle=k=='.'?SITE.paper:done[j][i]?PAL[k]:'#fff';x.fillRect(i*30,j*30,30,30);x.strokeStyle='#bbb';x.strokeRect(i*30+.5,j*30+.5,29,29);if(k!='.'&&!done[j][i]){const n=cols.indexOf(k);x.fillStyle=n==cur?'#000':'#999';x.font=(n==cur?'bold ':'')+'16px monospace';x.textAlign='center';x.fillText(n+1,i*30+15,j*30+21)}}
 const all=()=>A.forEach((r,j)=>[...r].forEach((_,i)=>cell(i,j)));
 function at(e){const r=c.getBoundingClientRect(),i=Math.floor((e.clientX-r.left)/r.width*w),j=Math.floor((e.clientY-r.top)/r.height*h);if(j<0||j>=h||i<0||i>=w||A[j][i]!=cols[cur]||done[j][i])return;done[j][i]=1;cell(i,j);const left=A.reduce((s,r,y)=>s+[...r].filter((k,x)=>k!='.'&&!done[y][x]).length,0);if(!left)m.textContent='🎨 Masterpiece!';else{const mine=A.some((r,y)=>[...r].some((k,x)=>k==cols[cur]&&!done[y][x]));if(!mine){cur=cols.findIndex((q,n)=>A.some((r,y)=>[...r].some((k,x)=>k==q&&!done[y][x])));pickc(cur)}m.textContent=`${left} squares to go`}}
 function pickc(n){cur=n;[...tray.children].forEach((b,i)=>b.classList.toggle('on',i==n));all()}
 cols.forEach((k,n)=>{const b=el('button',{class:'swatch',onclick:()=>pickc(n)},String(n+1));b.style.background=PAL[k];tray.append(b)});
 c.onpointerdown=e=>{down=true;at(e)};c.onpointermove=e=>{if(down)at(e)};c.onpointerup=c.onpointercancel=c.onpointerleave=()=>down=false;
 function start(){done=A.map(r=>Array(r.length).fill(0));m.textContent='Pick a color, then paint its number';pickc(0)}
 start();return win(title,c,tray,m,el('div',{class:'row'},el('button',{onclick:start},'Start over'),el('button',{onclick:()=>c.toBlob(b=>saveFile(b,'my-art.png'))},'Save art')))},

swap(title){let n=SITE.big?2:3,order,sel,u,done;const b=el('div',{class:'board'}),m=el('div',{class:'msg'}),peek=el('img',{class:'photo',alt:'the finished picture',hidden:''});
 function draw(){b.innerHTML='';b.style.gridTemplateColumns=`repeat(${n},1fr)`;order.forEach((v,i)=>{const t=el('div',{class:'tile'+(sel===i?' sel':''),onclick:()=>tap(i)});tileStyle(t,v,n,u);b.append(t)})}
 function tap(i){if(done)return;if(sel==null){sel=i}else{[order[sel],order[i]]=[order[i],order[sel]];sel=null}done=order.every((v,k)=>v==k);b.classList.toggle('solved',done);m.textContent=done?'✨ You put us back together! ✨':'Tap two pieces to swap them';draw()}
 function start(){done=false;sel=null;b.classList.remove('solved');square(src(pick()),d=>{u=d;peek.src=d;do order=shuf([...Array(n*n).keys()]);while(order.every((v,k)=>v==k));m.textContent='Tap two pieces to swap them';draw()})}
 start();return win(title,levels(SITE.big?[[2,'Easy'],[3,'Medium']]:[[3,'Easy'],[4,'Medium'],[5,'Hard']],n,v=>{n=v;start()}),b,m,el('div',{class:'row'},el('button',{onclick:start},'New picture'),el('button',{onclick:()=>peek.hidden=!peek.hidden},'Peek')),peek)},
slide(title){let n=3,order,u,done,moves;const b=el('div',{class:'board'}),m=el('div',{class:'msg'}),peek=el('img',{class:'photo',alt:'the finished picture',hidden:''});
 const near=(a,c)=>Math.abs(a%n-c%n)+Math.abs((a/n|0)-(c/n|0))==1;
 function draw(){b.innerHTML='';b.style.gridTemplateColumns=`repeat(${n},1fr)`;order.forEach((v,i)=>{const t=el('div',{class:'tile',onclick:()=>tap(i)});tileStyle(t,v,n,u);if(v==n*n-1&&!done)t.classList.add('hole');b.append(t)})}
 function tap(i){const h=order.indexOf(n*n-1);if(done||!near(i,h))return;[order[i],order[h]]=[order[h],order[i]];moves++;done=order.every((v,k)=>v==k);m.textContent=done?`🏆 Solved in ${moves} moves!`:`Moves: ${moves}`;b.classList.toggle('solved',done);draw()}
 function start(){done=false;moves=0;b.classList.remove('solved');square(src(pick()),d=>{u=d;peek.src=d;order=[...Array(n*n).keys()];let h=n*n-1,prev=-1;for(let k=0;k<n*n*14||order.every((v,j)=>v==j);k++){const o=order.map((_,i)=>i).filter(i=>near(i,h)&&i!=prev),i=o[R(o.length)];[order[i],order[h]]=[order[h],order[i]];prev=h;h=i}m.textContent='Tap a piece next to the gap';draw()})}
 start();return win(title,levels([[3,'Easy'],[4,'Hard']],n,v=>{n=v;start()}),b,m,el('div',{class:'row'},el('button',{onclick:start},'New picture'),el('button',{onclick:()=>peek.hidden=!peek.hidden},'Peek')),peek)},
memory(title){const b=el('div',{class:'mem'}),m=el('div',{class:'msg'});let open=[],left,tries,round=0;
 function start(){const me=++round;const k=Math.min(SITE.big?4:8,P.length),set=shuf([...P]).slice(0,k);left=k;tries=0;open=[];b.innerHTML='';m.textContent='Find the pairs';
  shuf([...set,...set]).forEach(p=>{const c=el('div',{class:'card'},SITE.icon);c.onclick=()=>{if(open.length>1||c.dataset.up)return;c.dataset.up=1;c.textContent='';c.style.backgroundImage=`url("${src(p)}")`;open.push([c,p]);if(open.length<2)return;tries++;if(open[0][1]===open[1][1]){open=[];m.textContent=--left?'A match! 💛':`🎉 All found in ${tries} tries!`}else setTimeout(()=>{if(me!=round)return;open.forEach(([x])=>{delete x.dataset.up;x.textContent=SITE.icon;x.style.backgroundImage=''});open=[]},1100)};b.append(c)})}
 start();return win(title,b,m,el('div',{class:'row'},el('button',{onclick:start},'Shuffle again')))},
garden(title){const g=el('div',{class:'garden'}),m=el('div',{class:'msg'});let n;
 function start(){g.innerHTML='';n=0;m.textContent='Water each pot 3 times 💧';for(let i=0;i<9;i++){let s=0,p;const c=el('div',{class:'pot'},'🪴');c.onclick=()=>{if(s>=3){show(P.indexOf(p));return}s++;c.textContent=['🌱','🌷',''][s-1];if(s==3){p=pick();c.style.backgroundImage=`url("${src(p)}")`;m.textContent=++n==9?'🌸 Your whole garden bloomed! 🌸':`${n} of 9 bloomed (tap one to see it big)`}};g.append(c)}}
 start();return win(title,g,m,el('div',{class:'row'},el('button',{onclick:start},'Plant again')))},
catcher(title){const c=el('canvas',{class:'game',width:300,height:360}),x=c.getContext('2d'),m=el('div',{class:'msg'}),prize=el('img',{class:'photo',alt:'your prize photo',hidden:''});let on=false,px=150,items=[],score,miss,t;
 const move=e=>{const r=c.getBoundingClientRect();px=Math.max(24,Math.min(276,(e.clientX-r.left)*300/r.width))};c.onpointerdown=c.onpointermove=move;
 function frame(){if(!on)return;if(!c.offsetParent){on=false;m.textContent='Paused. Press play to restart';return}t++;x.fillStyle='#141c4a';x.fillRect(0,0,300,360);x.fillStyle='#fff';x.fillRect(0,348,300,12);x.font='26px serif';x.textAlign='center';
  if(t%34==0)items.push({x:20+R(260),y:0,k:R(5)==0?'🪨':(R(4)==0?'🎁':SITE.scene=='city'?'⭐':'❄️')});
  items=items.filter(i=>{i.y+=2+score/12;x.fillText(i.k,i.x,i.y);if(i.y>310&&i.y<345&&Math.abs(i.x-px)<32){if(i.k=='🪨')miss++;else score+=i.k=='🎁'?3:1;return false}return i.y<380});
  x.font='36px serif';SITE.scene=='city'?stamp(x,SITE.deco[0],px-20,300,2):x.fillText('🛷',px,338);x.font='18px monospace';x.fillStyle='#fff';x.textAlign='left';x.fillText(`score ${score}   ${'❤'.repeat(Math.max(0,3-miss))}`,10,22);
  if(miss>=3||score>=25){on=false;const best=Math.max(score,+store.get('best')||0);store.set('best',best);m.textContent=score>=25?'🏆 Prize unlocked!':`Game over. Best: ${best}`;if(score>=25){prize.src=src(pick());prize.hidden=false}return}requestAnimationFrame(frame)}
 x.fillStyle='#fff';x.font='16px monospace';x.textAlign='center';x.fillText(SITE.scene=='city'?'Drag to fly the hero':'Drag to move the sled',150,170);x.fillText(SITE.scene=='city'?'Catch stars, dodge rocks':'Catch snow, dodge rocks',150,195);
 return win(title,c,m,el('div',{class:'row'},el('button',{onclick:()=>{const run=on;on=true;items=[];score=miss=t=0;prize.hidden=true;m.textContent='Reach 25 points to win a photo';if(!run)requestAnimationFrame(frame)}},'▶ Play')),prize)},
scratch(title){const img=el('img',{alt:'hidden photo'}),c=el('canvas'),s=el('div',{class:'stage'},img,c),m=el('div',{class:'msg'});let down=false;
 function cover(){c.width=img.clientWidth||300;c.height=img.clientHeight||300;const x=c.getContext('2d');x.globalCompositeOperation='source-over';for(let y=0;y<c.height;y+=12)for(let i=0;i<c.width;i+=12){x.fillStyle=['#cfe8ff','#e9f4ff','#b9d6f7'][R(3)];x.fillRect(i,y,12,12)}m.textContent='Scratch off the snow with your finger'}
 function rub(e){if(!down)return;const r=c.getBoundingClientRect(),x=c.getContext('2d');x.globalCompositeOperation='destination-out';x.beginPath();x.arc((e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height,26,0,7);x.fill()}
 c.onpointerdown=e=>{down=true;rub(e)};c.onpointermove=rub;c.onpointerup=c.onpointercancel=c.onpointerleave=()=>down=false;
 const next=()=>{img.onload=cover;img.src=src(pick())};next();
 new ResizeObserver(()=>{if(img.clientWidth&&Math.abs(img.clientWidth-c.width)>2)cover()}).observe(s);
 return win(title,s,m,el('div',{class:'row'},el('button',{onclick:next},'Next secret')))},
stickers(title){const img=el('img',{alt:'photo to decorate'}),s=el('div',{class:'stage'},img);const clear=()=>s.querySelectorAll('.stick').forEach(n=>n.remove());
 function add(ch){const n=el('div',{class:'stick'},ch);let x=30+R(40),y=30+R(40);const at=()=>{n.style.left=x+'%';n.style.top=y+'%'};at();n.onpointerdown=e=>{n.setPointerCapture(e.pointerId);n.onpointermove=v=>{const r=s.getBoundingClientRect();x=(v.clientX-r.left)/r.width*100;y=(v.clientY-r.top)/r.height*100;at()}};n.onpointerup=n.onpointercancel=()=>n.onpointermove=null;s.append(n)}
 function save(){const c=el('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d'),k=c.width/img.clientWidth;x.drawImage(img,0,0);x.font=`${44*k}px serif`;x.textAlign='center';x.textBaseline='middle';s.querySelectorAll('.stick').forEach(n=>x.fillText(n.textContent,parseFloat(n.style.left)/100*c.width,parseFloat(n.style.top)/100*c.height));el('a',{href:c.toDataURL('image/jpeg',.9),download:'sisters.jpg'}).click()}
 const next=()=>{clear();img.src=src(pick())};next();
 const tray=el('div',{class:'row'});['🎀','👑','🕶️','💖','⭐','❄️','🎅','🦌','🍓','✨'].forEach(ch=>tray.append(el('button',{onclick:()=>add(ch)},ch)));
 return win(title,s,tray,el('div',{class:'row'},el('button',{onclick:next},'New photo'),el('button',{onclick:clear},'Clear'),el('button',{onclick:save},'Save it')),el('div',{class:'msg'},'Drag stickers to move them'))},
globe(title){const img=el('img',{alt:'photo in the snow globe'}),c=el('canvas',{width:120,height:120}),g=el('div',{class:'globe'},img,c),x=c.getContext('2d');let f=[],run=false;img.src=src(pick());
 function step(){x.clearRect(0,0,120,120);x.fillStyle='#fff';f=f.filter(p=>p.y<122);f.forEach(p=>{p.y+=p.v;x.fillRect(p.x+Math.sin(p.y/9)*3,p.y,2,2)});if(f.length)requestAnimationFrame(step);else run=false}
 function shake(){g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake');img.src=src(pick());f=Array.from({length:160},()=>({x:R(120),y:-R(120),v:.6+Math.random()}));if(!run){run=true;step()}}
 g.onclick=shake;return win(title,g,el('div',{class:'row'},el('button',{onclick:shake},'❄ Shake the globe')))}
};

/* sprites */
const PAL={"k": "#241a2e", "w": "#ffffff", "p": "#ff8fb1", "d": "#d6456f", "l": "#ffd3df", "y": "#ffe14d", "o": "#f0a030", "b": "#8fc6f5", "B": "#3f78d8", "g": "#c9f08a", "G": "#5caf6c", "v": "#c9a6ff", "V": "#8a45d8", "m": "#f1c6f4", "M": "#cc4bd0", "n": "#c98a4b", "N": "#7a4b2b", "t": "#eec48f", "r": "#e23b3b", "R": "#9e1f2f", "u": "#2447b8", "a": "#ffe9a0", "h": "#b9b9c4", "s": "#f2c49b", "S": "#d99c72", "e": "#3fbf6f", "E": "#1f7a4a", "q": "#ffc93c", "x": "#5a2e22", "Z": "#8a4b34"};
function stamp(x,s,a,b,k=1){s.forEach((row,j)=>[...row].forEach((c,i)=>{if(c!='.'){x.fillStyle=PAL[c];x.fillRect(a+i*k,b+j*k,k,k)}}))}
function sprite(s,k=4){const c=el('canvas',{width:s[0].length*k,height:s.length*k});stamp(c.getContext('2d'),s,0,0,k);return c}
function scene(c){}
/* photobooth: three shots into a framed strip */
function booth(){const v=el('video',{playsinline:'',muted:'',class:'photo'}),count=el('div',{class:'count'}),flash=el('div',{class:'flash'}),stage=el('div',{class:'stage cam'},v,count,flash),m=el('div',{class:'msg'}),out=el('img',{class:'photo strip',alt:'your photobooth strip',hidden:''});
 let stream,busy=false,shots=[],frame=0,blob;const FR=[['#ff8fb1','#fff3f5'],['#2447b8','#ffe14d'],['#8a45d8','#e9ddff'],['#2b2140','#ffffff']];
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 function stop(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}v.srcObject=null}
 async function open(){if(stream)return true;try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:960}},audio:false});v.muted=true;v.srcObject=stream;await v.play();return true}catch(e){stop();m.textContent='Camera unavailable. Use "Add photos" instead.';return false}}
 function grab(src,w,h,mirror){const c=el('canvas',{width:800,height:600}),x=c.getContext('2d'),s=Math.max(800/w,600/h);if(mirror){x.translate(800,0);x.scale(-1,1)}x.drawImage(src,(800-w*s)/2,(600-h*s)/2,w*s,h*s);return c}
 function render(){if(!shots.length)return;const c=el('canvas',{width:900,height:220+shots.length*640}),x=c.getContext('2d'),[a,b]=FR[frame];x.fillStyle=a;x.fillRect(0,0,c.width,c.height);for(let i=0;i<c.width;i+=30){x.fillStyle=b;if(i%60==0){x.fillRect(i,0,30,20);x.fillRect(i,c.height-20,30,20)}}
  shots.forEach((s,i)=>{const y=50+i*640;x.fillStyle=b;x.fillRect(38,y-12,824,624);x.drawImage(s,50,y);const d=SITE.deco;stamp(x,d[i%d.length],i%2?760:20,y-30,d[0][0].length>8?9:13)});
  x.fillStyle=b;x.textAlign='center';x.font="600 58px 'Pixelify Sans',monospace";x.fillText(SITE.booth,450,c.height-105);x.font="40px 'Pixelify Sans',monospace";x.fillText(new Date().toLocaleDateString(),450,c.height-50);
  out.src=c.toDataURL('image/jpeg',.9);out.hidden=false;c.toBlob(q=>blob=q,'image/jpeg',.9)}
 async function run(){if(busy)return;busy=true;if(await open()){shots=[];out.hidden=true;for(let i=0;i<3;i++){for(let n=3;n;n--){m.textContent=`Photo ${i+1} of 3`;count.textContent=n;await wait(800)}count.textContent='';if(!v.videoWidth||!v.offsetParent)break;flash.classList.add('on');shots.push(grab(v,v.videoWidth,v.videoHeight,true));await wait(200);flash.classList.remove('on')}stop();if(shots.length){render();m.textContent='Your strip is ready ✨'}}count.textContent='';busy=false}
 const file=el('input',{type:'file',accept:'image/*',multiple:'',hidden:''});
 file.onchange=async()=>{const fs=[...file.files].slice(0,3);if(!fs.length)return;shots=[];for(const f of fs){const im=new Image();im.src=URL.createObjectURL(f);await im.decode();shots.push(grab(im,im.width,im.height));URL.revokeObjectURL(im.src)}render();m.textContent='Your strip is ready ✨';file.value=''};
 function save(){if(!blob){m.textContent='Take some photos first';return}saveFile(blob,'photobooth.jpg')}
 addEventListener('pagehide',stop);
 return{stop,node:win('photobooth.exe',stage,m,el('div',{class:'row'},el('button',{onclick:run},'📸 Start'),el('button',{onclick:()=>file.click()},'Add photos'),el('button',{onclick:()=>{frame=(frame+1)%FR.length;render();m.textContent='Frame color '+(frame+1)}},'Frame'),el('button',{onclick:save},'Save')),file,out)}}

/* build the page */
if(SITE.big)document.body.classList.add('big');
for(const[k,v]of Object.entries(SITE.colors))document.documentElement.style.setProperty('--'+k,v);
const main=$('main'),pages={},nav=el('nav');
function page(id,icon,label,...k){const p=el('div',{class:'page'},...k),b=el('button',{onclick:()=>go(id)},el('i',{},icon),label);pages[id]={p,b,k};main.append(p);nav.append(b);return p}
let cur;function go(id){if(cur=='booth'&&id!='booth'&&window.boothStop)boothStop();cur=id;for(const k in pages){pages[k].p.classList.toggle('on',k==id);pages[k].b.classList.toggle('on',k==id)}scrollTo(0,0)}
const sc=el('img',{id:'scene',alt:SITE.title,src:`hero_${season}.png`});
const day=Math.floor(Date.now()/864e5),today=P[day%P.length];
const sbtn=el('button',{onclick:()=>{setSeason(NAMES[(NAMES.indexOf(season)+1)%4]);sbtn.textContent='Season: '+season}},'Season: '+season);
document.body.append(fx,nav,light);
page('home','🏠','Home',el('h1',{},SITE.title),el('p',{class:'sub'},SITE.tag),sc,
 win('letter.txt',el('p',{},SITE.letter),el('p',{},el('br'),SITE.sign)),
 win('cover.png',el('img',{class:'photo cover',src:SITE.cover,alt:'us'})),
 win("today's memory",el('img',{class:'photo',src:src(today),alt:'memory of the day',onclick:()=>show(P.indexOf(today))}),el('div',{class:'msg'},'A new one every day')),
 el('div',{class:'row'},sbtn));
extras();
SITE.games.forEach(([g,icon,label,title],i)=>page('g'+i,icon,label,el('h1',{},title),GAMES[g](label)));
const grid=el('div',{class:'grid'});P.forEach((p,i)=>grid.append(el('img',{src:src(p),loading:'lazy',alt:'photo '+(i+1),onclick:()=>show(i)})));
page('notes','💌','Notes',el('h1',{},'Open When'));
const bo=booth();window.boothStop=bo.stop;page('booth','📸','Booth',el('h1',{},'Photobooth'),bo.node);
page('album','📷','Album',el('h1',{},'Our Album'),win(P.length+' photos of us',grid));
sizeFx();addEventListener('resize',sizeFx);fall();scene(sc);go('home');

function extras(){const home=pages.home.p;
 const reel=el('div',{class:'reel'},el('div',{},...[...shuf([...P]).slice(0,10)].flatMap(p=>[el('img',{src:src(p),alt:'',onclick:()=>show(P.indexOf(p))})])));
 if(P.length<8)[...reel.firstChild.children].forEach(n=>reel.firstChild.append(n.cloneNode()));
 [...reel.firstChild.children].forEach(n=>{const k=n.cloneNode();k.onclick=n.onclick;reel.firstChild.append(k)});
 sc.after(reel)}
/* hide-and-seek: one little friend hides on every other page */
function hunt(){const ids=Object.keys(pages).filter(k=>k!='home'),found=new Set(),txt=el('div',{class:'msg'}),prize=el('img',{class:'photo',alt:'secret prize photo',hidden:''});
 const say=()=>txt.textContent=`Found ${found.size} of ${ids.length}`;say();
 ids.forEach((id,i)=>{const b=el('button',{class:'hide','aria-label':'hidden friend'},sprite(SITE.deco[i%SITE.deco.length],3));b.style.alignSelf=['flex-start','flex-end','center'][i%3];
  b.onclick=()=>{found.add(id);b.remove();say();if(found.size==ids.length){txt.textContent='🎁 You found them all! Secret photo unlocked';prize.src=SITE.cover;prize.hidden=false;go('home');prize.scrollIntoView()}else b.blur()};pages[id].p.append(el('div',{class:'hidewrap'},b))});
 pages.home.p.insertBefore(win('hide_and_seek',el('p',{},SITE.hunt),txt,prize),pages.home.p.lastChild)}
function gift(){const g=el('div',{id:'gift'},el('h1',{},'A present for '+SITE.who),el('button',{class:'box','aria-label':'open your present'},'🎁'),el('p',{},'tap to open'));
 g.onclick=()=>{g.classList.add('open');for(let i=0;i<28;i++){const s=sprite(SITE.deco[i%SITE.deco.length],3);s.className='burst';s.style.setProperty('--x',(R(100)-50)+'vw');s.style.setProperty('--y',(R(100)-50)+'vh');document.body.append(s);setTimeout(()=>s.remove(),1300)}setTimeout(()=>g.remove(),500)};document.body.append(g)}
hunt();gift();
