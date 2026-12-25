/* clearer menus, how-to lines, sounds, celebrations */
(()=>{
const F={mom:{words:['bloom','✿','love you','pretty!'],wave:'sine',notes:[659,784,988],hello:'Tap the tree!'},
 dad:{words:['POW!','ZAP!','BAM!','WHOOSH!'],wave:'square',notes:[392,523,784],hello:'Tap the city!'},
 evy:{words:['quack!','QUACK','hehe','sisters!'],wave:'triangle',notes:[523,440,659],hello:'Tap the pond!'},
 poppop:{words:['woof!','arf!','hi!','love you'],wave:'sine',notes:[330,440,554],hello:'Tap the sky!'}}[SITE.id];
const HELP={guess:['Who, what, where?','Look at the blurry pixels.','Tap the matching photo.'],paint:['Pick a color.','Tap or drag over its number.'],notes:['Tap the envelope that fits today.'],swap:['Make the picture whole again.','Tap one piece, then another, to swap them.','Stuck? Tap Peek.'],slide:['Slide the pieces into place.','Tap a piece beside the empty space.','Stuck? Tap Peek.'],
 memory:['Find the matching photos.','Tap two cards. Remember where they are!'],garden:['Grow hidden photos.','Tap a pot 3 times.','Tap a bloom to see it big.'],
 catcher:['Tap Play.','Slide your finger to fly your hero.','Catch 25 points, skip the rocks.'],scratch:['Rub the snow with your finger.','A photo is hiding underneath!'],
 stickers:['Tap a sticker to add it.','Drag it where you like.','Tap Save it to keep the picture.'],globe:['Tap the globe or the button.','Each shake shows a memory.'],
 booth:['Tap Start, then Allow the camera.','Smile for 3 photos.','Pick a frame color and Save.']};
const BLURB={guess:'Name the pixel photo',paint:'Color the pixel art',notes:'Open when you need it',swap:'Put a photo back together',slide:'Slide the pieces into place',memory:'Find the pairs',garden:'Water pots, grow photos',catcher:SITE.scene=='city'?'Catch stars, win a photo':'Catch snow, win a photo',scratch:'Find the hidden photo',stickers:'Decorate our pictures',globe:'Shake up a memory',booth:'Take pictures right now',album:'See every photo'};

/* sound */
let ac,on=store.get('sound')!='off';
function beep(f,d=.09,at=0){if(!on)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=F.wave;o.frequency.value=f;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const jingle=()=>F.notes.concat(F.notes[2]*1.5).forEach((n,i)=>beep(n,.18,i*.12));
addEventListener('click',e=>{if(e.target.closest('button,.tile,.card,.pot'))beep(F.notes[0],.06)},true);
/* music: an <audio> element keeps playing even when an iPhone's ringer switch is off */
try{navigator.audioSession.type='playback'}catch(e){}
const bgm=window.bgm=new Audio();bgm.loop=true;bgm.preload='auto';
const TR=['music_winter.mp3','music_year.mp3'],blobs={};
TR.forEach(f=>fetch(f).then(r=>r.ok?r.blob():null).then(b=>{if(b)blobs[f]=URL.createObjectURL(b)}).catch(()=>{}));
function music(){const f=TR[season=='winter'?0:1];if(bgm.dataset.t!=f){bgm.dataset.t=f;bgm.src=blobs[f]||f}if(on&&!document.hidden)bgm.play().catch(()=>{});else bgm.pause()}
const label=()=>on?'♫ Music on':'♫ Music off';
const mute=el('button',{id:'mute','aria-pressed':String(on),onclick:()=>{on=!on;store.set('sound',on?'on':'off');mute.textContent=label();mute.setAttribute('aria-pressed',String(on));music()}},label());
addEventListener('click',e=>{if(!e.target.closest('#mute'))music()},true);
addEventListener('season',music);
document.addEventListener('visibilitychange',()=>{if(document.hidden)bgm.pause();else if(bgm.dataset.t)music()});
document.body.append(mute);

function spray(x,y,n){for(let i=0;i<n;i++){const s=sprite(SITE.deco[i%SITE.deco.length],3);s.className='burst';s.style.left=x+'px';s.style.top=y+'px';s.style.setProperty('--x',(R(260)-130)+'px');s.style.setProperty('--y',(R(260)-160)+'px');document.body.append(s);setTimeout(()=>s.remove(),1200)}}
function pop(x,y,t){const w=el('div',{class:'word'},t);w.style.left=Math.max(60,Math.min(innerWidth-60,x))+'px';w.style.top=y+'px';document.body.append(w);setTimeout(()=>w.remove(),900)}

/* tap the scene */
const sc=$('#scene');sc.onclick=e=>{pop(e.clientX,e.clientY,F.words[R(F.words.length)]);spray(e.clientX,e.clientY,6);beep(F.notes[R(3)],.15)};
sc.after(el('p',{class:'sub hint'},'👆 '+F.hello));

/* big menu on the home page */
const items=SITE.games.map((g,i)=>['g'+i,g[0],g[1],g[3]]).concat([['booth','booth','📸','Photobooth'],['notes','notes','💌','Open When'],['album','album','📷','Our Album']]);
const done=new Set((store.get('done')||'').split(',').filter(Boolean)),total=SITE.games.length;
const bar=el('div',{class:'meter'},el('i')),stat=el('div',{class:'msg'}),reward=el('img',{class:'photo',alt:'reward photo',hidden:''}),tiles={};
const menu=el('div',{class:'menu'});
items.forEach(([id,kind,icon,name])=>{tiles[id]=el('button',{onclick:()=>go(id)},el('b',{},icon),el('span',{},name),el('small',{},BLURB[kind]));menu.append(tiles[id])});
$('.hint').after(el('h2',{class:'what'},'What do you want to do?'),menu,win('trophies.exe',bar,stat,reward));
function progress(){let n=0;SITE.games.forEach((g,i)=>{const d=done.has('g'+i);tiles['g'+i].classList.toggle('done',d);n+=d});bar.firstChild.style.width=n/total*100+'%';
 stat.textContent=n==total?'🏆 You beat every game! Here is your trophy photo.':`Games beaten: ${n} of ${total}. Beat them all for a surprise.`;
 if(n==total&&reward.hidden){reward.src=SITE.cover;reward.hidden=false}}
progress();

/* how-to on each page, and a next button after winning */
const order=items.map(i=>i[0]);
function celebrate(id){jingle();spray(innerWidth/2,innerHeight/2,10);pop(innerWidth/2,innerHeight/3,'YOU DID IT!');
 if(id[0]!='g')return;done.add(id);store.set('done',[...done].join(','));progress();
 const p=pages[id].p;if(p.querySelector('.next'))return;const nx=items[(order.indexOf(id)+1)%items.length];
 const b=el('button',{class:'next',onclick:()=>{b.remove();go(nx[0])}},'Next: '+nx[3]+' ▶');p.querySelector('.win .pad').append(el('div',{class:'row'},b))}
items.forEach(([id,kind])=>{const p=pages[id].p,h=HELP[kind];if(h)p.querySelector('h1').after(el('ol',{class:'how'},...h.map(t=>el('li',{},t))));
 p.querySelector('h1').before(el('button',{class:'back',onclick:()=>go('home')},'◀ Menu'));
 if(kind=='album')p.querySelector('h1').after(el('p',{class:'sub'},'Tap a photo, then swipe for more'));
 const m=p.querySelector('.msg');let last='';
 if(m)new MutationObserver(()=>{const t=m.textContent;if(t!=last&&/put us back|Solved in|All found|whole garden bloomed|You guessed it|Masterpiece|Prize unlocked|strip is ready/.test(t))celebrate(id);last=t}).observe(m,{childList:true,characterData:true,subtree:true});
 if(kind=='scratch'){const c=p.querySelector('canvas');let won=false;c.addEventListener('pointerup',()=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,k=0;for(let i=3;i<d.length;i+=64){k++;if(!d[i])n++}if(n/k>.45&&!won){won=true;celebrate(id)}});p.querySelector('.row button').addEventListener('click',()=>won=false)}
 if(kind=='stickers')[...p.querySelectorAll('button')].find(b=>b.textContent=='Save it').addEventListener('click',()=>celebrate(id));
 if(kind=='globe'){let n=0;const shook=()=>{if(++n==5)celebrate(id)};p.querySelector('.globe').addEventListener('click',shook);p.querySelector('.row button').addEventListener('click',shook);p.querySelector('.how').append(el('li',{},'Shake 5 times to win!'))}
});

/* booth: only show Frame and Save once there is a strip */
const strip=$('.strip'),after=[...pages.booth.p.querySelectorAll('button')].filter(b=>b.textContent=='Frame'||b.textContent=='Save');
const sync=()=>after.forEach(b=>b.hidden=strip.hidden);new MutationObserver(sync).observe(strip,{attributes:true});sync();

/* typewriter letter once the present is opened */
const letter=[...pages.home.p.querySelectorAll('.win')].find(w=>w.textContent.startsWith('letter.txt')).querySelector('p');
const full=letter.textContent;letter.style.minHeight=letter.offsetHeight+'px';
const gift=$('#gift');if(gift)gift.addEventListener('click',()=>{jingle();letter.style.minHeight=letter.offsetHeight+'px';let i=0;letter.textContent='';const t=setInterval(()=>{letter.textContent=full.slice(0,i+=2);if(i>=full.length)clearInterval(t)},35)},{once:true});
})();
