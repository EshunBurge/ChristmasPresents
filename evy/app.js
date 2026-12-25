const $=(s,e=document)=>e.querySelector(s);
const el=(t,a={},...k)=>{const n=document.createElement(t);for(const i in a)i.startsWith('on')?n[i]=a[i]:n.setAttribute(i,a[i]);n.append(...k);return n};
const R=n=>Math.random()*n|0, shuf=a=>{for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const store={get(k){try{return localStorage.getItem(SITE.id+k)}catch(e){return null}},set(k,v){try{localStorage.setItem(SITE.id+k,v)}catch(e){}}};
const P=PHOTOS.map(p=>({...p,u:'photos/'+p.f}));
let bag=[];const pick=()=>{if(!bag.length)bag=shuf([...P]);return bag.pop()};
const src=(p)=>p.u;

/* seasons: follows the calendar, can be changed by tapping */
const SEASONS={winter:['#ffffff','#cfe8ff'],spring:['#ffb7d0','#ffe0ea'],summer:['#fff38a','#ffd23f'],autumn:['#ff9f45','#c9572b']};
const NAMES=Object.keys(SEASONS);
let season=store.get('season')||NAMES[Math.floor(((new Date().getMonth()+1)%12)/3)];
const fx=el('canvas',{id:'fx'}),fc=fx.getContext('2d');let flakes=[];
function sizeFx(){fx.width=innerWidth/3;fx.height=innerHeight/3;fx.style.width='100%';fx.style.height='100%';fx.style.imageRendering='pixelated';flakes=Array.from({length:45},()=>({x:R(fx.width),y:R(fx.height),s:1+R(2),v:.15+Math.random()*.4,c:R(2),t:R(99)}))}
function fall(){fc.clearRect(0,0,fx.width,fx.height);for(const f of flakes){f.t+=.02;f.y+=season=='summer'?-f.v/2:f.v;f.x+=Math.sin(f.t)*.3;if(f.y>fx.height)f.y=-3;if(f.y<-3)f.y=fx.height;fc.fillStyle=SEASONS[season][f.c];fc.fillRect(f.x|0,f.y|0,f.s,f.s)}requestAnimationFrame(fall)}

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
  if(t%34==0)items.push({x:20+R(260),y:0,k:R(5)==0?'🪨':(R(4)==0?'🎁':'❄️')});
  items=items.filter(i=>{i.y+=2+score/12;x.fillText(i.k,i.x,i.y);if(i.y>310&&i.y<345&&Math.abs(i.x-px)<32){if(i.k=='🪨')miss++;else score+=i.k=='🎁'?3:1;return false}return i.y<380});
  x.font='36px serif';x.fillText('🛷',px,338);x.font='18px monospace';x.fillStyle='#fff';x.textAlign='left';x.fillText(`score ${score}   ${'❤'.repeat(Math.max(0,3-miss))}`,10,22);
  if(miss>=3||score>=25){on=false;const best=Math.max(score,+store.get('best')||0);store.set('best',best);m.textContent=score>=25?'🏆 Prize unlocked!':`Game over. Best: ${best}`;if(score>=25){prize.src=src(pick());prize.hidden=false}return}requestAnimationFrame(frame)}
 x.fillStyle='#fff';x.font='16px monospace';x.textAlign='center';x.fillText('Drag to move the sled',150,170);x.fillText('Catch snow, dodge rocks',150,195);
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

/* little pixel scenes, one world each */
function scene(c){const x=c.getContext('2d');c.width=120;c.height=72;let t=0;const r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
 const tree=(a,b)=>{for(let i=0;i<5;i++)r(a-i*2-1,b+i*4,i*4+3,4,i%2?'#2f8f6b':'#3fa77c');r(a-1,b+20,3,4,'#7a4b2b')};
 const draw={
 greenhouse(){r(0,0,120,72,'#bfe3ff');r(0,58,120,14,'#fff');r(25,26,70,34,'#d9f7ec');for(let i=0;i<10;i++)r(30+i*3,26-i,60-i*6,1,'#d9f7ec');for(let i=25;i<=95;i+=14)r(i,26,2,34,'#5a8f86');r(25,42,72,2,'#5a8f86');for(let i=0;i<8;i++){const a=29+i*8,h=Math.round(Math.sin(t/20+i));r(a+2,50,1,8,'#2f8f6b');r(a+h,46,5,5,['#ff8fb1','#ffd23f','#b69cff','#ff7a7a'][i%4]);r(a+2+h,48,1,1,'#fff')}tree(12,36);tree(108,36)},
 cabin(){r(0,0,120,72,'#10173a');for(let i=0;i<30;i++)if((t/15+i|0)%7)r(i*37%120,i*17%34,1,1,'#fff');r(96,8,9,9,'#fff3b0');r(0,58,120,14,'#e8f1ff');r(38,36,44,24,'#8a5636');for(let i=38;i<60;i+=4)r(38,i,44,1,'#6d4029');for(let i=0;i<14;i++)r(34+i*2,36-i,52-i*4,1,'#fff');r(46,44,10,9,(t/30|0)%2?'#ffd23f':'#ffe680');r(66,45,9,15,'#4a2a1a');r(70,16,6,12,'#6d4029');for(let i=0;i<3;i++){const y=(t/4+i*6)%18;r(72+Math.sin(y/3)*2,15-y,3,3,'#9aa6c8')}tree(16,34);tree(104,32);tree(28,42)},
 desktop(){r(0,0,120,72,'#b9a7ff');r(0,44,120,28,'#fff');for(let i=0;i<60;i++)r(i*2,44-Math.abs(Math.sin(i/7))*10,2,12,'#eef');const w=(a,b,c2,d)=>{const y=b+Math.round(Math.sin(t/25+d)*2);r(a-1,y-1,42,30,'#2b2140');r(a,y,40,6,c2);r(a,y+6,40,22,'#fdf6ec');return y};let y=w(10,12,'#ff8fb1',0);for(let i=0;i<3;i++){r(22+i,y+12+i*3,16-i*2,3,'#ff5f8f')}r(19,y+10,8,6,'#ff5f8f');r(33,y+10,8,6,'#ff5f8f');y=w(68,26,'#8fe3c0',2);r(80,y+11,4,4,'#2b2140');r(93,y+11,4,4,'#2b2140');r(83,y+20,12,3,'#2b2140')},
 fireside(){r(0,0,120,72,'#6b2f3a');for(let i=0;i<120;i+=10)r(i,0,4,72,'#76363f');r(0,62,120,10,'#8a5636');r(34,24,52,38,'#c9745a');r(30,20,60,6,'#7a4b2b');r(44,34,32,28,'#22131a');for(let i=0;i<9;i++){const h=8+R(14);r(47+i*3,61-h,3,h,'#ff9f45');r(47+i*3,61-h/2,3,h/2,'#ffd23f')}r(46,60,28,3,'#5a3320');for(const a of[38,76]){r(a,26,6,10,'#d9534f');r(a,26,6,3,'#fff');r(a+(a<60?3:-2),34,5,4,'#d9534f')}r(8,8,20,22,'#2b3a6b');r(17,8,2,22,'#fdf6ec');r(8,18,20,2,'#fdf6ec');for(let i=0;i<8;i++)r(9+i*7%18,9+(t/6+i*5)%20,1,1,'#fff');r(96,10,14,14,'#fdf6ec');r(102,12,2,6,'#2b2140');r(102,16,5,2,'#2b2140')}
 }[SITE.scene];
 (function loop(){if(c.offsetParent||!t){if(t%4==0)draw();}t++;requestAnimationFrame(loop)})()}

/* build the page */
if(SITE.big)document.body.classList.add('big');
for(const[k,v]of Object.entries(SITE.colors))document.documentElement.style.setProperty('--'+k,v);
const main=$('main'),pages={},nav=el('nav');
function page(id,icon,label,...k){const p=el('div',{class:'page'},...k),b=el('button',{onclick:()=>go(id)},el('i',{},icon),label);pages[id]={p,b,k};main.append(p);nav.append(b);return p}
function go(id){for(const k in pages){pages[k].p.classList.toggle('on',k==id);pages[k].b.classList.toggle('on',k==id)}scrollTo(0,0)}
const sc=el('canvas',{id:'scene','aria-label':SITE.title});
const day=Math.floor(Date.now()/864e5),today=P[day%P.length];
const sbtn=el('button',{onclick:()=>{season=NAMES[(NAMES.indexOf(season)+1)%4];store.set('season',season);sbtn.textContent='Season: '+season}},'Season: '+season);
page('home','🏠','Home',el('h1',{},SITE.title),el('p',{class:'sub'},SITE.tag),sc,
 win('letter.txt',el('p',{},SITE.letter),el('p',{},el('br'),SITE.sign)),
 win('cover.png',el('img',{class:'photo cover',src:SITE.cover,alt:'us'})),
 win("today's memory",el('img',{class:'photo',src:src(today),alt:'memory of the day',onclick:()=>show(P.indexOf(today))}),el('div',{class:'msg'},'A new one every day')),
 el('div',{class:'row'},sbtn));
SITE.games.forEach(([g,icon,label,title],i)=>page('g'+i,icon,label,el('h1',{},title),GAMES[g](label)));
const grid=el('div',{class:'grid'});P.forEach((p,i)=>grid.append(el('img',{src:src(p),loading:'lazy',alt:'photo '+(i+1),onclick:()=>show(i)})));
const extra=SITE.video?[win('a little movie',el('video',{class:'photo',src:SITE.video,controls:'',playsinline:'',preload:'metadata'}))]:[];
page('album','📷','Album',el('h1',{},'Our Album'),...extra,win(P.length+' photos of us',grid));
document.body.append(fx,nav,light);sizeFx();addEventListener('resize',sizeFx);fall();scene(sc);go('home');
