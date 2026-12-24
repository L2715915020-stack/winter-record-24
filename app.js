const $=id=>document.getElementById(id),song=$('song'),seek=$('seek'),wish=$('wish'),initial=wish.textContent;
const bars=levels.map(h=>{const i=document.createElement('i');i.style.height=h+'%';document.querySelector('.bars').append(i);return i});
function toggle(){if(song.paused){song.play().catch(()=>wish.textContent="加载中，请再点一次播放")}else song.pause()}
$('album').onclick=$('play').onclick=toggle;
song.onplay=song.onpause=()=>{document.body.classList.toggle('playing',!song.paused);for(const id of ['play','album'])$(id).setAttribute('aria-label',song.paused?'播放':'暂停')};
$('repeat').onclick=()=>{$('repeat').setAttribute('aria-pressed',song.loop=!song.loop)};
$('forward').onclick=()=>song.currentTime=Math.min(60,song.currentTime+10);
$('rewind').onclick=()=>song.currentTime=Math.max(0,song.currentTime-10);
seek.oninput=()=>song.currentTime=+seek.value;
let last=0;
song.ontimeupdate=()=>{const t=song.currentTime;seek.value=t;$('time').textContent=t>=59.96?'1:00':'0:'+String(Math.floor(t)).padStart(2,'0');bars.forEach((b,i)=>b.classList.toggle('on',i<=t/60*bars.length));const s=t>=24&&t<32?'第 24 秒，送你 24 颗星星。':t>58?'圣诞快乐，量子。记得拆信哦。':initial;if(wish.textContent!==s)wish.textContent=s;if(last<24&&t>=24&&t<26)burst();last=t};
$('openLetter').onclick=()=>{$('letter').showModal();$('openLetter').querySelector('span').hidden=true};
$('closeLetter').onclick=()=>$('letter').close();
$('letter').onclick=e=>{if(e.target===$('letter'))e.target.close()};
const sky=document.querySelector('.sky');
function star(x,y,size,type='twinkle'){sky.insertAdjacentHTML('beforeend','<svg style="left:'+x+'%;top:'+y+'%;width:'+size+'px;height:'+size+'px"><use href="#'+type+'"/></svg>');return sky.lastChild}
[[6,25,27],[13,16,11],[53,17,28],[89,16,15],[94,37,29],[5,71,17],[44,84,22],[90,82,27],[79,90,12],[23,88,15],[58,66,12]].forEach((p,i)=>star(...p,i%2?'shine':'twinkle'));
const c=$('flakes'),ctx=c.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let snow=!reduced;const dots=Array.from({length:100},()=>[Math.random(),Math.random(),Math.random()*1.6+.35]);
function draw(){if(!snow)return;if(c.width!==c.offsetWidth||c.height!==c.offsetHeight){c.width=c.offsetWidth;c.height=c.offsetHeight}ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#fff5dd99';dots.forEach(d=>{d[1]=(d[1]+d[2]*.00036)%1;ctx.beginPath();ctx.arc(d[0]*c.width+Math.sin(d[1]*8)*12,d[1]*c.height,d[2],0,Math.PI*2);ctx.fill()});requestAnimationFrame(draw)}
$('snow').setAttribute('aria-pressed',snow);$('snow').onclick=()=>{$('snow').setAttribute('aria-pressed',snow=!snow);if(snow)draw();else ctx.clearRect(0,0,c.width,c.height)};draw();
function burst(){for(let i=0;i<24;i++){const s=star(Math.random()*95,Math.random()*90,16+Math.random()*42);document.querySelector('.scene').append(s);s.style.cssText+=';position:absolute;color:#ffdf85;pointer-events:none';s.animate([{opacity:0},{opacity:1,offset:.3},{opacity:0,transform:reduced?'none':'translateY(-60px) rotate(90deg)'}],{duration:3900,delay:i*90,fill:'both'}).onfinish=()=>s.remove()}}
